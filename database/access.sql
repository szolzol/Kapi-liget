-- A teljes próba egy tranzakció. A végén minden próbasor eltűnik.
begin;
insert into auth.users(id) select md5('kapi-user-'||i)::uuid from generate_series(1,4) i;
insert into kapi.households(id) values(md5('a')::uuid),(md5('b')::uuid);
insert into kapi.profiles(id,household_id,private_state)
 select md5('p'||i)::uuid,md5(case when i=3 then 'b' else 'a' end)::uuid,'{"test":true}' from generate_series(1,3) i;
insert into kapi.entries(profile_id,day,meal,food_id,snapshot,unit_mode)
 select id,current_date,0,'test','{}','count' from kapi.profiles where private_state='{"test":true}';
insert into kapi.guardians select md5('p'||i)::uuid,md5('kapi-user-'||case when i=3 then 2 else 1 end)::uuid from generate_series(1,3) i;
insert into kapi.decisions(adult_id,purpose,version) select md5('kapi-user-'||i)::uuid,'privacy','1' from generate_series(1,2) i;
insert into kapi.devices(session_id,user_id,household_id,mode,profile_id,sponsor_id,parent_until,expires_at,notice_version)
 select md5('s'||i)::uuid,md5('kapi-user-'||i)::uuid,md5(case when i=2 then 'b' else 'a' end)::uuid,
 case when i=3 then 'child' else 'parent' end,case when i=3 then md5('p1')::uuid end,
 md5('kapi-user-'||case when i=2 then 2 else 1 end)::uuid,
 case when i<>3 then now()+interval '2 min' end,now()+interval '1 day','1' from generate_series(1,3) i;
insert into kapi.groves values(md5('grove')::uuid,md5('kapi-user-1')::uuid);
insert into kapi.members(grove_id,profile_id,shared,shared_by,notice_version)
 select md5('grove')::uuid,md5('p'||i)::uuid,i<>2,
 md5('kapi-user-'||case when i=3 then 2 else 1 end)::uuid,'1' from generate_series(1,3) i;
insert into kapi.home_cards(profile_id,display_name,icon,pet,fur,wear,mood,stars,streak,pending,current_meal,meal_marks,remaining)
 select profile_id,'Minta','berry','Kapi',0,'{}','happy',10,0,0,1,'{false,false,false}',3 from kapi.members where grove_id=md5('grove')::uuid;

set local role authenticated;
do $$
declare i int; expected uuid[]; actual uuid[]; guest uuid;
begin
 for i in 1..4 loop
  perform set_config('request.jwt.claims',json_build_object('sub',md5('kapi-user-'||i)::uuid,'session_id',md5('s'||i)::uuid)::text,true);
  expected:=case i when 1 then array[md5('p1')::uuid,md5('p2')::uuid] when 2 then array[md5('p3')::uuid] when 3 then array[md5('p1')::uuid] else '{}'::uuid[] end;
  actual:=array(select id from public.kapi_profiles_v1);
  if not (actual @> expected and expected @> actual) then raise exception 'Hibás profiljog %',i; end if;
  actual:=array(select profile_id from public.kapi_entries_v1);
  if not (actual @> expected and expected @> actual) then raise exception 'Hibás naplójog %',i; end if;
  guest:=case when i=2 then md5('p1')::uuid when i<>4 then md5('p3')::uuid end;
  if array(select profile_id from public.kapi_visits_v1)<>array_remove(array[guest],null) then raise exception 'Hibás látogatás %',i; end if;
  begin
   update public.kapi_visits_v1 set pet='Más';
   raise exception 'Engedélyezett vendégírás';
  exception when insufficient_privilege then null; end;
  begin
   perform * from kapi.households;
   raise exception 'Elérhető szülői adatok';
  exception when insufficient_privilege then null; end;
 end loop;
 perform set_config('request.jwt.claims',json_build_object('sub',md5('kapi-user-1')::uuid,'session_id',md5('s2')::uuid)::text,true);
 if exists(select from public.kapi_profiles_v1) then raise exception 'Idegen eszköz'; end if;
end $$;
reset role;
update kapi.members set shared=false where grove_id=md5('grove')::uuid;
set local role authenticated;
do $$ begin
 perform set_config('request.jwt.claims',json_build_object('sub',md5('kapi-user-3')::uuid,'session_id',md5('s3')::uuid)::text,true);
 if exists(select from public.kapi_visits_v1) or not exists(select from public.kapi_profiles_v1) then raise exception 'Megosztás visszavonása'; end if;
end $$;
reset role;
update kapi.members set shared=true where profile_id=md5('p3')::uuid;
update kapi.decisions set revoked_at=now() where adult_id=md5('kapi-user-2')::uuid;
set local role authenticated;
do $$ begin
 if exists(select from public.kapi_visits_v1) then raise exception 'Visszavont döntés'; end if;
end $$;
reset role;
update kapi.devices set revoked_at=now() where session_id=md5('s3')::uuid;
set local role authenticated;
do $$ begin
 if exists(select from public.kapi_entries_v1) then raise exception 'Leválasztott eszköz'; end if;
end $$;
reset role;
set local role anon;
do $$ begin
 begin
  perform * from public.kapi_visits_v1;
  raise exception 'Névtelen olvasás';
 exception when insufficient_privilege then null; end;
end $$;
rollback;
