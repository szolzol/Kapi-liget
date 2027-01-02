begin;
insert into auth.users(id) values(md5('pilot')::uuid);
insert into auth.identities(user_id,provider,provider_id,identity_data)
 values(md5('pilot')::uuid,'google','synthetic-test','{"email":"pilot@example.invalid","email_verified":true}');
select set_config('request.jwt.claims',json_build_object('sub',md5('pilot')::uuid,'app_metadata',json_build_object('provider','google'))::text,true);
set local role authenticated;
do $$ begin
 if public.parent_notice('accept','pilot-1') <> 'denied' then raise exception 'kívülálló'; end if;
end $$;
reset role;
insert into kapi.test_parents values ('pilot@example.invalid');
set local role authenticated;
do $$ begin
 if public.parent_notice('accept','old') <> 'denied' then raise exception 'verzió'; end if;
 if public.parent_notice('status','pilot-1') <> 'pending' then raise exception 'kezdet'; end if;
 if public.parent_notice('accept','pilot-1') <> 'accepted' then raise exception 'elfogadás'; end if;
 if public.parent_notice('status','pilot-1') <> 'accepted' then raise exception 'állapot'; end if;
 if public.parent_notice('revoke','pilot-1') <> 'pending' then raise exception 'visszavonás'; end if;
 perform set_config('request.jwt.claims','{}',true);
 if public.parent_notice('accept','pilot-1') <> 'denied' then raise exception 'azonosítás'; end if;
end $$;
reset role;
do $$ begin
 if exists(select from kapi.devices) or exists(select from kapi.members) or exists(select from kapi.profiles)
 then raise exception 'korai hozzáférés'; end if;
end $$;
rollback;
