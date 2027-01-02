const {test}=require('node:test');
const assert=require('node:assert/strict');
const {PGlite}=require('@electric-sql/pglite');
const read=name=>require('node:fs').readFileSync(__dirname+'/'+name,'utf8');
test('Két háztartás, gyerek, kívülálló, vendég, visszavonás, névtelen kérés',async()=>{
 const db=new PGlite({extensions:{pgcrypto:require('@electric-sql/pglite/contrib/pgcrypto').pgcrypto}});
 try{
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create schema extensions; create extension pgcrypto schema extensions;
    create table auth.sessions(id uuid primary key,user_id uuid,created_at timestamptz);
    create table auth.users(id uuid primary key);
    create table auth.identities(user_id uuid,provider text,provider_id text,identity_data jsonb);
    create function auth.jwt() returns jsonb language sql stable as $$
     select current_setting('request.jwt.claims',true)::jsonb $$;
    create function auth.uid() returns uuid language sql stable as $$
     select (auth.jwt()->>'sub')::uuid $$;`);
  await db.exec(read('01-family.sql'));
  await db.exec(read('02-sharing.sql'));
  await db.exec(read("03-notice.sql"));
  await db.exec(read("notice-test.sql"));
  await db.exec(read('access.sql'));
  await db.exec(read('04-household.sql'));
  await db.exec(read('household-test.sql'));
  assert.equal((await db.query('select * from kapi.profiles')).rows.length,0);
  assert.deepEqual((await db.query(`select tablename from pg_tables where schemaname='kapi' and not rowsecurity`)).rows,[]);
  assert.deepEqual((await db.query(`select * from information_schema.table_privileges
   where table_schema in ('kapi','public') and grantee in ('anon','authenticated','PUBLIC')
    and (privilege_type<>'SELECT' or grantee<>'authenticated')`)).rows,[]);
 }finally{await db.close()}
});
