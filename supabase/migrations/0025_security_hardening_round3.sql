-- Security hardening, round 3 (Dec 2026 audit).
--
-- 1. Contact form: rows are inserted by the server only (src/app/(site)/
--    lien-he/actions.ts uses the service-role client after its honeypot,
--    rate-limit and length checks). The old "with check (true)" policy let
--    anyone insert directly through PostgREST with the publishable key and
--    skip all of those checks.
drop policy if exists "contact_public_insert" on public.contact_submissions;

-- Length limits as a second line behind the action's own checks. NOT VALID:
-- existing rows are not re-checked, only new and updated ones.
alter table public.contact_submissions
  add constraint contact_name_length check (char_length(name) between 1 and 120) not valid,
  add constraint contact_phone_length check (phone is null or char_length(phone) <= 30) not valid,
  add constraint contact_email_length check (email is null or char_length(email) <= 200) not valid,
  add constraint contact_region_length check (region is null or char_length(region) <= 120) not valid,
  add constraint contact_message_length check (message is null or char_length(message) <= 4000) not valid;

-- 2. New roles no longer get Lark access by default: a role created for an
--    unrelated job (a reviewer, a content writer) must be given it on purpose.
--    Existing roles keep the value they have.
alter table public.roles alter column can_access_lark set default false;

-- 3. Lark refresh signal on a PRIVATE Realtime channel (src/lib/lark/
--    broadcast.ts, LarkRealtimeSync.tsx). Staff with can_access_lark may
--    receive "lark-sync:*" broadcasts; no client may send them (no insert
--    policy: only the service role, which bypasses RLS, sends).
-- get_my_role_caps() predates can_access_lark (0020), so a small helper reads
-- it. security definer for the same reason as get_my_role_caps().
create or replace function public.my_can_access_lark()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select coalesce(
    (select r.can_access_lark from public.roles r join public.profiles p on p.role = r.code where p.id = auth.uid()),
    false
  );
$$;
revoke all on function public.my_can_access_lark() from public, anon;
grant execute on function public.my_can_access_lark() to authenticated;

alter table realtime.messages enable row level security;

drop policy if exists "lark_sync_receive" on realtime.messages;
create policy "lark_sync_receive" on realtime.messages
  for select to authenticated
  using (
    realtime.topic() like 'lark-sync:%'
    and realtime.messages.extension = 'broadcast'
    and public.my_can_access_lark()
  );
