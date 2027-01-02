-- A megosztás visszavonható, és csak érvényes gondviselői döntéssel él.
alter table kapi.members add column shared_by uuid references auth.users;
alter table kapi.members add column notice_version text;
alter table kapi.members add constraint sharing_decision check
 (not shared or (shared_by is not null and notice_version is not null));
create or replace function kapi.visible_cards() returns setof uuid
language sql stable security definer set search_path='' as $$
 select distinct target.profile_id from kapi.members viewer
 join kapi.members target using(grove_id)
 join kapi.guardians g on g.profile_id=target.profile_id and g.adult_id=target.shared_by
 join kapi.decisions c on c.adult_id=g.adult_id and c.purpose='privacy'
  and c.version=target.notice_version and c.revoked_at is null
 where viewer.profile_id in (select pid from kapi.allowed_profiles())
 and target.shared and target.profile_id not in (select pid from kapi.allowed_profiles())
$$;
create index guardian_adult on kapi.guardians(adult_id);
create index device_household on kapi.devices(household_id,profile_id);
create index device_user on kapi.devices(user_id);
create index device_sponsor on kapi.devices(sponsor_id);
create index grove_manager on kapi.groves(manager_id);
create index member_sponsor on kapi.members(shared_by);
create index invite_adult on kapi.invites(issuer);
create index invite_profile on kapi.invites(profile_id);
create index invite_grove on kapi.invites(grove_id);
