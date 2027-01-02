-- A kapi séma nem része a Data API-nak. Az írást csak a későbbi szerver végzi.
create schema kapi;
revoke all on schema kapi from public, anon, authenticated;
grant usage on schema kapi to authenticated;

create table kapi.households (
 id uuid primary key default gen_random_uuid(),
 settings jsonb not null default '{}',
 pin_verifier text,
 pin_version bigint not null default 0,
 attempts integer not null default 0 check (attempts >= 0),
 locked_until timestamptz
);
create table kapi.profiles (
 id uuid primary key default gen_random_uuid(),
 household_id uuid not null references kapi.households,
 private_state jsonb not null check (jsonb_typeof(private_state)='object'),
 revision bigint not null default 0 check (revision>=0),
 unique(household_id,id)
);
create table kapi.guardians (
 profile_id uuid references kapi.profiles,
 adult_id uuid references auth.users,
 primary key(profile_id,adult_id)
);
create table kapi.decisions (
 adult_id uuid references auth.users, purpose text, version text,
 recorded_at timestamptz not null default now(), revoked_at timestamptz,
 primary key(adult_id,purpose,version)
);
create table kapi.devices (
 session_id uuid primary key,
 user_id uuid not null references auth.users,
 household_id uuid not null references kapi.households,
 mode text not null check(mode in ('parent','child')),
 profile_id uuid,
 sponsor_id uuid not null references auth.users,
 parent_until timestamptz,
 expires_at timestamptz not null,
 revoked_at timestamptz,
 pin_version bigint not null default 0,
 notice_version text not null,
 foreign key(household_id,profile_id) references kapi.profiles(household_id,id),
 check ((mode='parent' and user_id=sponsor_id) or (mode='child' and profile_id is not null and parent_until is null)),
 check (parent_until is null or profile_id is null)
);
create table kapi.entries (
 id uuid primary key default gen_random_uuid(),
 profile_id uuid not null references kapi.profiles,
 day date not null, meal smallint not null check(meal between -1 and 2),
 food_id text not null, snapshot jsonb not null, amount numeric check(amount>0),
 unit_mode text not null check(unit_mode in ('base','count')),
 approved boolean not null default false, revision bigint not null default 0
);
create index entries_by_day on kapi.entries(profile_id,day);
create table kapi.foods (
 household_id uuid references kapi.households, food_id text, definition jsonb not null,
 primary key(household_id,food_id)
);
create table kapi.groves (
 id uuid primary key default gen_random_uuid(), manager_id uuid not null references auth.users
);
create table kapi.members (
 grove_id uuid references kapi.groves, profile_id uuid references kapi.profiles,
 shared boolean not null default false, primary key(grove_id,profile_id)
);
create index members_by_profile on kapi.members(profile_id);
create table kapi.invites (
 id uuid primary key default gen_random_uuid(), issuer uuid not null references auth.users,
 kind text not null check(kind in ('visit','guardian','pair')),
 grove_id uuid references kapi.groves, profile_id uuid references kapi.profiles,
 code_digest text unique not null, expires_at timestamptz not null,
 redeemed_at timestamptz, revoked_at timestamptz,
 check ((kind='visit')=(grove_id is not null) and (kind='visit')=(profile_id is null))
);
create table kapi.operations (
 profile_id uuid references kapi.profiles, operation_id uuid, base_revision bigint not null,
 result jsonb not null, primary key(profile_id,operation_id)
);
-- Kizárólag megjelenítési mezők. Nincs privát állapot, étellista vagy szabad JSON.
create table kapi.home_cards (
 profile_id uuid primary key references kapi.profiles,
 display_name text not null, icon text not null, pet text not null, fur smallint not null,
 wear integer[] not null, activity text, mood text not null,
 stars integer not null, streak integer not null, pending integer not null,
 current_meal smallint not null, meal_marks boolean[] not null check(cardinality(meal_marks)=3),
 remaining integer not null, thought text, lesson text, progress integer, lesson_interrupted boolean
);

do $$
declare t text;
begin
 for t in select tablename from pg_tables where schemaname='kapi' loop
  execute format('alter table kapi.%I enable row level security',t);
  execute format('revoke all on table kapi.%I from public,anon,authenticated',t);
 end loop;
end $$;

-- Csak a saját hitelesített munkamenethez tartozó jogokat számoljuk.
create function kapi.allowed_profiles() returns table(pid uuid)
language sql stable security definer set search_path='' as $$
 select p.id
 from kapi.devices d
 join kapi.households h on h.id=d.household_id
 join kapi.profiles p on p.household_id=h.id
 where d.user_id=auth.uid() and d.session_id=(auth.jwt()->>'session_id')::uuid
 and d.revoked_at is null and d.expires_at>now()
 and exists (
  select 1 from kapi.guardians g join kapi.decisions c on c.adult_id=g.adult_id
  where g.profile_id=p.id and c.purpose='privacy' and c.version=d.notice_version
    and c.revoked_at is null and g.adult_id=d.sponsor_id
 )
 and (
   (d.mode='child' and p.id=d.profile_id)
   or (d.mode='parent' and d.pin_version=h.pin_version and
      (p.id=d.profile_id or d.parent_until>now()))
 )
$$;
create function kapi.visible_cards() returns setof uuid
language sql stable security definer set search_path='' as $$
 select target.profile_id from kapi.members viewer
 join kapi.members target using(grove_id)
 where viewer.profile_id in (select pid from kapi.allowed_profiles())
 and target.shared and target.profile_id not in (select pid from kapi.allowed_profiles())
$$;
revoke all on function kapi.allowed_profiles(),kapi.visible_cards() from public,anon,authenticated;
grant execute on function kapi.allowed_profiles(),kapi.visible_cards() to authenticated;
grant select on kapi.profiles,kapi.entries,kapi.home_cards to authenticated;
create policy own_profiles on kapi.profiles for select to authenticated
 using (id in (select pid from kapi.allowed_profiles()));
create policy own_entries on kapi.entries for select to authenticated
 using (profile_id in (select pid from kapi.allowed_profiles()));
create policy shared_cards on kapi.home_cards for select to authenticated
 using (profile_id in (select kapi.visible_cards()));

create view public.kapi_profiles_v1 with (security_invoker=true) as
 select id,private_state,revision from kapi.profiles;
create view public.kapi_entries_v1 with (security_invoker=true) as
 select id,profile_id,day,meal,food_id,snapshot,amount,unit_mode,approved,revision from kapi.entries;
create view public.kapi_visits_v1 with (security_invoker=true) as
 select profile_id,display_name,icon,pet,fur,wear,activity,mood,stars,streak,pending,
 current_meal,meal_marks,remaining,thought,lesson,progress,lesson_interrupted from kapi.home_cards;
revoke all on public.kapi_profiles_v1,public.kapi_entries_v1,public.kapi_visits_v1 from public,anon,authenticated;
grant select on public.kapi_profiles_v1,public.kapi_entries_v1,public.kapi_visits_v1 to authenticated;
