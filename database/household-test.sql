begin;
insert into auth.users(id) select md5('k4-'||i)::uuid from generate_series(1,3) i;
insert into auth.identities(user_id,provider,provider_id,identity_data)
 select md5('k4-'||i)::uuid,'google','synthetic-k4-'||i,jsonb_build_object('email','k4-'||i||'@example.invalid','email_verified',true)
 from generate_series(1,3) i;
insert into kapi.test_parents select 'k4-'||i||'@example.invalid' from generate_series(1,3) i;
insert into auth.sessions(id,user_id,created_at)
 select md5('k4-session-'||i)::uuid,md5('k4-'||least(i,3))::uuid,now() from generate_series(1,3) i;
create function pg_temp.as_parent(i int, session_number int) returns void language sql as $$
 select set_config('request.jwt.claims',json_build_object('sub',md5('k4-'||i)::uuid,
 'session_id',md5('k4-session-'||session_number)::uuid,'app_metadata',json_build_object('provider','google'))::text,true)
$$;
create function pg_temp.run_step(op text,payload jsonb,expected text) returns jsonb language plpgsql as $$
declare r jsonb;
begin
 r:=public.family_pilot(op,payload);
 if (r->>'status') is distinct from expected then raise exception '%: % instead of %',op,r->>'status',expected; end if;
 return r;
end $$;
set local role authenticated;
do $$
declare a jsonb:='{"pin":"4182"}'; b jsonb:='{"pin":"9013"}'; child jsonb; pair jsonb; device jsonb; shared jsonb; invite jsonb; recovery jsonb;
begin
 perform pg_temp.as_parent(1,1);
 perform pg_temp.run_step('create',a,'denied');
 perform public.parent_notice('accept','pilot-2');
 perform pg_temp.run_step('create',a,'created');
 child:=pg_temp.run_step('add',a||'{"name":"Kivi","icon":"berry"}'::jsonb,'menu')->'children'->0;
 perform pg_temp.run_step('add',a||'{"name":"Alma","icon":"sun"}'::jsonb,'menu');
 shared:=pg_temp.run_step('share',a,'paired');
 pair:=pg_temp.run_step('pair',child||a,'code');
 invite:=pg_temp.run_step('guardian',child||a,'code');
 perform set_config('request.jwt.claims','{}',true);
 set local role anon;
 perform pg_temp.run_step('redeem',invite,'denied');
 device:=pg_temp.run_step('redeem',pair,'paired');
 perform pg_temp.run_step('redeem',pair,'denied');
 if (pg_temp.run_step('resume',device,'own')->'child'->>'name')<>'Kivi' then raise exception 'rossz profil'; end if;
 perform pg_temp.run_step('select',device||child||a,'denied');
 perform pg_temp.run_step('reset',device||b,'denied');
 perform pg_temp.run_step('manage',device||a,'denied');
 perform pg_temp.run_step('select',shared||child||a,'playing');
 reset role;
 set local role authenticated;
 perform pg_temp.as_parent(2,2);
 perform public.parent_notice('accept','pilot-2');
 perform pg_temp.run_step('join',pair||a,'denied');
 if jsonb_array_length(pg_temp.run_step('join',invite||a,'menu')->'children')<>2 then raise exception 'hiányzó testvér'; end if;
 perform pg_temp.as_parent(3,3);
 perform public.parent_notice('accept','pilot-2');
 perform pg_temp.run_step('join',invite||a,'denied');
 perform pg_temp.run_step('manage',a,'denied');
 perform pg_temp.as_parent(2,2);
 for j in 1..4 loop perform pg_temp.run_step('manage',b,'wrong'); end loop;
 perform pg_temp.run_step('manage',b,'locked');
 perform pg_temp.as_parent(1,1);
 perform pg_temp.run_step('manage',a,'locked');
 recovery:=pg_temp.run_step('recover','{}','challenge');
 perform pg_temp.run_step('reset',b||recovery,'denied');
 reset role;
 insert into auth.sessions(id,user_id,created_at) values(md5('k4-session-4')::uuid,md5('k4-1')::uuid,clock_timestamp()+interval '1 second');
 set local role authenticated;
 perform pg_temp.as_parent(1,4);
 perform pg_temp.run_step('reset',b||recovery,'changed');
 perform pg_temp.run_step('reset',a||recovery,'denied');
 perform pg_temp.run_step('select',shared||child||a,'wrong');
 perform pg_temp.as_parent(2,2);
 perform pg_temp.run_step('manage',a,'wrong');
 perform pg_temp.run_step('manage',b,'menu');
 perform pg_temp.run_step('unlink',b,'menu');
 perform pg_temp.run_step('resume',device,'denied');
 perform pg_temp.run_step('resume',shared,'denied');
end $$;
rollback;
