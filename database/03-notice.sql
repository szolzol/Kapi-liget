-- Csak az üzemeltető vehet fel tesztelőt. A Google által igazolt címhez kötjük.
create table kapi.test_parents(email text primary key check(email=lower(email)));
alter table kapi.test_parents enable row level security;
revoke all on kapi.test_parents from public, anon, authenticated;

create function kapi.notice(action text, notice_version text) returns text
language plpgsql security definer set search_path='' as $$
declare parent_id uuid:=auth.uid();
begin
 if notice_version is distinct from 'pilot-1' or
    (auth.jwt()#>>'{app_metadata,provider}') is distinct from 'google' or
    not exists(select from auth.identities i join kapi.test_parents t
      on t.email=lower(i.identity_data->>'email')
      where i.user_id=parent_id and i.provider='google'
      and i.identity_data->>'email_verified'='true')
 then return 'denied'; end if;
 if action='accept' then
   insert into kapi.decisions(adult_id,purpose,version) values(parent_id,'privacy',notice_version)
   on conflict(adult_id,purpose,version) do update set revoked_at=null,recorded_at=now()
    where kapi.decisions.revoked_at is not null;
 elsif action='revoke' then
   update kapi.decisions set revoked_at=now() where adult_id=parent_id and purpose='privacy'
     and version=notice_version and revoked_at is null;
 elsif action is distinct from 'status' then return 'denied';
 end if;
 return case when exists(select from kapi.decisions where adult_id=parent_id
   and purpose='privacy' and version=notice_version and revoked_at is null)
   then 'accepted' else 'pending' end;
end $$;
create function public.parent_notice(action text, notice_version text) returns text
language sql security invoker set search_path='' as $$
 select kapi.notice(action,notice_version)
$$;
revoke all on function kapi.notice(text,text),public.parent_notice(text,text) from public,anon;
grant execute on function kapi.notice(text,text),public.parent_notice(text,text) to authenticated;
