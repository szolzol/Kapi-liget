-- Új adatkezelési célok. A régi elfogadás nem elég.
create or replace function kapi.notice(action text, notice_version text) returns text
language plpgsql security definer set search_path='' as $$
declare parent_id uuid:=auth.uid();
begin
 if notice_version is distinct from 'pilot-2' or
    (auth.jwt()#>>'{app_metadata,provider}') is distinct from 'google' or
    not exists(select from auth.identities i join kapi.test_parents t
      on t.email=lower(i.identity_data->>'email')
      where i.user_id=parent_id and i.provider='google'
      and i.identity_data->>'email_verified'='true')
 then return 'denied'; end if;
 if action in ('accept','revoke') then
   perform pg_advisory_xact_lock(hashtextextended(parent_id::text,0));
 end if;
 if action='accept' then
   insert into kapi.decisions(adult_id,purpose,version) values(parent_id,'privacy',notice_version)
   on conflict(adult_id,purpose,version) do update set revoked_at=null,recorded_at=now()
    where kapi.decisions.revoked_at is not null;
 elsif action='revoke' then
   delete from kapi.phones where sponsor=parent_id;
   update kapi.parents set recovery_hash=null,recovery_session=null,recovery_at=null where adult=parent_id;
   update kapi.invites set revoked_at=now() where issuer=parent_id and redeemed_at is null and revoked_at is null;
   update kapi.decisions set revoked_at=now() where adult_id=parent_id and purpose='privacy'
     and version in ('pilot-1',notice_version) and revoked_at is null;
 elsif action is distinct from 'status' then return 'denied';
 end if;
 return case when exists(select from kapi.decisions where adult_id=parent_id
   and purpose='privacy' and version=notice_version and revoked_at is null)
   then 'accepted' else 'pending' end;
end $$;

create table kapi.parents(
 adult uuid primary key references auth.users,
 home uuid not null references kapi.households,
 recovery_hash text, recovery_at timestamptz, recovery_session uuid
);
create index parents_home on kapi.parents(home);
create table kapi.phones(
 token_hash text primary key, sponsor uuid not null references kapi.parents,
 child uuid references kapi.profiles, expires_at timestamptz not null default now()+interval '30 days'
);
create index phones_parent on kapi.phones(sponsor);
create index phones_child on kapi.phones(child);
alter table kapi.parents enable row level security;
alter table kapi.phones enable row level security;
revoke all on kapi.parents,kapi.phones from public,anon,authenticated;

create function kapi.fingerprint(value text) returns text language sql immutable strict set search_path='' as $$
 select encode(extensions.digest(value,'sha256'),'hex')
$$;
create function kapi.authorized(person uuid) returns boolean language sql stable set search_path='' as $$
 select exists(select from auth.identities i join kapi.test_parents t on t.email=lower(i.identity_data->>'email')
 join kapi.decisions d on d.adult_id=i.user_id and d.purpose='privacy' and d.version='pilot-2' and d.revoked_at is null
 where i.user_id=person and i.provider='google' and i.identity_data->>'email_verified'='true')
$$;
create function kapi.check_pin(hid uuid, candidate text) returns text language plpgsql set search_path='' as $$
declare h kapi.households;
begin
 select * into strict h from kapi.households where id=hid for update;
 if h.locked_until>clock_timestamp() then return 'locked'; end if;
 if candidate ~ '^[0-9]{4,6}$' and extensions.crypt(candidate,h.pin_verifier)=h.pin_verifier then
  update kapi.households set attempts=0,locked_until=null where id=hid;
  return 'ok';
 end if;
 if h.attempts>=4 then
  update kapi.households set attempts=0,locked_until=clock_timestamp()+interval '30 seconds' where id=hid;
  return 'locked';
 end if;
 update kapi.households set attempts=attempts+1 where id=hid;
 return 'wrong';
end $$;

-- A telefon csak egy véletlen, visszavonható azonosítót kap. A szülői műveletekhez Google is kell.
create function kapi.family(action text, args jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); sid uuid:=(auth.jwt()->>'session_id')::uuid;
 p uuid; hid uuid; sponsor uuid; chosen uuid; issued text; status text; started timestamptz;
 pin text:=args->>'pin'; nick text:=btrim(args->>'name'); picture text:=args->>'icon';
 digest text:=kapi.fingerprint(args->>'token'); item kapi.invites; h kapi.households;
 denied constant jsonb:='{"status":"denied"}';
begin
 if action is null or args is null or length(args::text)>2048 then return denied; end if;
 if action='redeem' then
  select * into item from kapi.invites where kind='pair' and code_digest=kapi.fingerprint(args->>'code')
   and redeemed_at is null and revoked_at is null and expires_at>now() for update;
  if not found or not kapi.authorized(item.issuer) then return denied; end if;
  update kapi.invites set redeemed_at=now() where id=item.id;
  issued:=encode(extensions.gen_random_bytes(32),'hex');
  insert into kapi.phones(token_hash,sponsor,child) values(kapi.fingerprint(issued),item.issuer,item.profile_id);
  return jsonb_build_object('status','paired','token',issued);
 elsif action in ('resume','select','forget') then
  select f.sponsor,f.child,a.home into sponsor,chosen,hid from kapi.phones f
    join kapi.parents a on a.adult=f.sponsor where f.token_hash=digest and f.expires_at>now();
  if not found or not kapi.authorized(sponsor) then return denied; end if;
  if action='forget' then delete from kapi.phones where token_hash=digest; return '{"status":"removed"}'; end if;
  if chosen is not null then
   if action<>'resume' then return denied; end if;
   return (select jsonb_build_object('status','own','child',private_state)
    from kapi.profiles where id=chosen and household_id=hid);
  end if;
 else
  select created_at into started from auth.sessions where id=sid and user_id=u;
  if started is null or kapi.notice('status','pilot-2')<>'accepted' then return denied; end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text,0));
  select home into hid from kapi.parents where adult=u;
  if kapi.notice('status','pilot-2')<>'accepted' then return denied; end if;
  if action='status' then
   return jsonb_build_object('status',case when hid is null then 'new' else 'known' end);
  elsif action='create' and hid is null and pin ~ '^[0-9]{4,6}$' then
   insert into kapi.households(pin_verifier,pin_version) values(extensions.crypt(pin,extensions.gen_salt('bf',10)),1) returning id into hid;
   insert into kapi.parents(adult,home) values(u,hid);
   return '{"status":"created"}';
  elsif action='join' and hid is null then
   select * into item from kapi.invites where kind='guardian' and code_digest=kapi.fingerprint(args->>'code')
    and redeemed_at is null and revoked_at is null and expires_at>now();
   if not found or not kapi.authorized(item.issuer) then return denied; end if;
   select home into hid from kapi.parents where adult=item.issuer;
  end if;
  if hid is null then return denied; end if;
 end if;
 select * into strict h from kapi.households where id=hid for update;
 if action='recover' then
  issued:=encode(extensions.gen_random_bytes(32),'hex');
  update kapi.parents set recovery_hash=kapi.fingerprint(issued), recovery_at=clock_timestamp(),recovery_session=sid where adult=u;
  return jsonb_build_object('status','challenge','challenge',issued);
 elsif action='reset' then
  if pin is null or pin !~ '^[0-9]{4,6}$' or not exists(select from kapi.parents where adult=u
    and recovery_session<>sid and started>recovery_at and recovery_at>now()-interval '5 minutes'
    and recovery_hash=kapi.fingerprint(args->>'challenge')) then return denied; end if;
  if extensions.crypt(pin,h.pin_verifier)=h.pin_verifier then return denied; end if;
  update kapi.households set pin_verifier=extensions.crypt(pin,extensions.gen_salt('bf',10)),
   pin_version=pin_version+1,attempts=0,locked_until=null where id=hid;
  update kapi.parents set recovery_hash=null,recovery_at=null,recovery_session=null where home=hid;
  update kapi.devices set parent_until=null,profile_id=null where household_id=hid and mode='parent';
  update kapi.invites set revoked_at=now() where issuer in (select adult from kapi.parents where home=hid)
   and redeemed_at is null and kind in ('pair','guardian');
  return '{"status":"changed"}';
 elsif action='resume' then
  return jsonb_build_object('status','shared','version',h.pin_version,'children',
    (select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',private_state->>'name','icon',private_state->>'icon') order by id),'[]')
     from kapi.profiles where household_id=hid));
 end if;
 status:=kapi.check_pin(hid,pin);
 if status<>'ok' then return jsonb_build_object('status',status); end if;
 if action='join' then
  if item.id is null or (select count(*) from kapi.parents where home=hid)>=2 then return denied; end if;
  update kapi.invites set redeemed_at=now() where id=item.id and redeemed_at is null and revoked_at is null;
  if not found then return denied; end if;
  insert into kapi.parents(adult,home) values(u,hid);
  insert into kapi.guardians select id,u from kapi.profiles where household_id=hid;
 elsif action='add' then
  if nick is null or length(nick) not between 1 and 14 or picture is null or picture not in ('berry','flower','cloud','sun')
   or (select count(*) from kapi.profiles where household_id=hid)>=8 then return denied; end if;
  insert into kapi.profiles(household_id,private_state) values(hid,jsonb_build_object('name',nick,'icon',picture)) returning id into p;
  insert into kapi.guardians select p,adult from kapi.parents where home=hid;
 elsif action='share' then
  issued:=encode(extensions.gen_random_bytes(32),'hex');
  insert into kapi.phones(token_hash,sponsor) values(kapi.fingerprint(issued),u);
  return jsonb_build_object('status','paired','token',issued);
 elsif action='unlink' then
  delete from kapi.phones f where f.sponsor in (select adult from kapi.parents where home=hid);
  update kapi.invites set revoked_at=now() where issuer in (select adult from kapi.parents where home=hid)
   and kind in ('guardian','pair') and redeemed_at is null;
 elsif action in ('pair','guardian','select') then
  select id into p from kapi.profiles where household_id=hid and id::text=args->>'id';
  if p is null then return denied; end if;
  if action='select' then
   return (select jsonb_build_object('status','playing','child',private_state,'version',h.pin_version) from kapi.profiles where id=p);
  end if;
  if action='guardian' and (select count(*) from kapi.parents where home=hid)>=2 then return denied; end if;
  issued:=encode(extensions.gen_random_bytes(12),'hex');
  update kapi.invites set revoked_at=now() where issuer=u and kind=action and redeemed_at is null;
  insert into kapi.invites(issuer,kind,profile_id,code_digest,expires_at)
   values(u,action,p,kapi.fingerprint(issued),now()+interval '10 minutes');
  return jsonb_build_object('status','code','code',issued);
 elsif action<>'manage' then return denied;
 end if;
 return jsonb_build_object('status','menu','version',h.pin_version,
  'parents',(select count(*) from kapi.parents where home=hid),
  'children',(select coalesce(jsonb_agg(private_state||jsonb_build_object('id',id) order by id),'[]') from kapi.profiles where household_id=hid));
end $$;
revoke all on function kapi.fingerprint(text),kapi.authorized(uuid),kapi.check_pin(uuid,text),kapi.family(text,jsonb) from public,anon,authenticated;
grant usage on schema kapi to anon;
grant execute on function kapi.family(text,jsonb) to anon,authenticated;
create function public.family_pilot(action text,args jsonb) returns jsonb language sql security invoker set search_path='' as $$
 select kapi.family(action,args)
$$;
revoke all on function public.family_pilot(text,jsonb) from public;
grant execute on function public.family_pilot(text,jsonb) to anon,authenticated;
