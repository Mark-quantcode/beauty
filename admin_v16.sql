-- Brinvoq v16: ADMIN for Glowlane + Hub. Adds read functions and 3 moderation actions. Nothing is deleted.
-- Run AFTER admin_v3.sql (it uses the same admin list and 2-step check). Safe to run again.
-- Works even if some Glowlane/Hub tables are not created yet: those numbers just show 0.
-- Supabase > SQL Editor > New query > paste all > Run.

-- counts a table safely: if the table does not exist yet, returns 0 instead of failing
create or replace function public._cnt(q text) returns bigint
language plpgsql security definer set search_path = public as $f$
declare n bigint;
begin
  execute q into n; return coalesce(n, 0);
exception when others then return 0;
end $f$;
revoke all on function public._cnt(text) from public, anon, authenticated;

create or replace function public.admin_glow_stats() returns json
language plpgsql stable security definer set search_path = public as $f$
begin
  if not public.admin_ok() then raise exception 'not allowed'; end if;
  return json_build_object(
    'accounts',        public._cnt('select count(*) from auth.users'),
    'accounts_7d',     public._cnt($$select count(*) from auth.users where created_at > now() - interval '7 days'$$),
    'studios',         public._cnt('select count(*) from public.bty_providers'),
    'studios_live',    public._cnt('select count(*) from public.bty_providers where active'),
    'services',        public._cnt('select count(*) from public.bty_services'),
    'slots_open',      public._cnt($$select count(*) from public.bty_slots where not booked and starts_at > now()$$),
    'bookings',        public._cnt('select count(*) from public.bty_bookings'),
    'bookings_7d',     public._cnt($$select count(*) from public.bty_bookings where created_at > now() - interval '7 days'$$),
    'bookings_pending',public._cnt($$select count(*) from public.bty_bookings where status = 'Pending'$$),
    'bookings_done',   public._cnt($$select count(*) from public.bty_bookings where status = 'Completed'$$),
    'looks',           public._cnt('select count(*) from public.bty_looks'),
    'looks_7d',        public._cnt($$select count(*) from public.bty_looks where created_at > now() - interval '7 days'$$),
    'look_saves',      public._cnt('select count(*) from public.bty_look_saves'),
    'reviews',         public._cnt('select count(*) from public.bty_reviews'),
    'reports',         public._cnt('select count(*) from public.bty_reports'),
    'chamas',          public._cnt('select count(*) from public.chamas'),
    'chama_members',   public._cnt('select count(*) from public.chama_members'),
    'gigs',            public._cnt($$select count(*) from public.hub_posts where kind = 'gig'$$),
    'notices',         public._cnt($$select count(*) from public.hub_posts where kind <> 'gig'$$),
    'hub_posts_7d',    public._cnt($$select count(*) from public.hub_posts where created_at > now() - interval '7 days'$$),
    'hub_hidden',      public._cnt('select count(*) from public.hub_posts where hidden')
  );
end $f$;

-- latest things happening, newest first
create or replace function public.admin_glow_activity() returns table (ts timestamptz, kind text, detail text)
language plpgsql stable security definer set search_path = public as $f$
begin
  if not public.admin_ok() then raise exception 'not allowed'; end if;
  return query
  select x.ts, x.kind, x.detail from (
    select u.created_at as ts, 'signup'::text as kind, coalesce(u.email, '')::text as detail from auth.users u
    union all select p.created_at, 'studio', (p.name || ' (' || p.category || ', ' || coalesce(p.campus, '?') || ')')::text from public.bty_providers p
    union all select b.created_at, 'booking', (b.service_name || ' · ' || b.status)::text from public.bty_bookings b
    union all select l.created_at, 'look', (l.style || ' by ' || coalesce(p.name, '?'))::text from public.bty_looks l left join public.bty_providers p on p.id = l.provider_id
    union all select r.created_at, 'review', (r.rating || ' stars')::text from public.bty_reviews r
    union all select c.created_at, 'chama', c.name::text from public.chamas c
    union all select h.created_at, 'hub ' || h.kind, h.title::text from public.hub_posts h
  ) x order by x.ts desc limit 60;
exception when undefined_table or undefined_column then
  return;
end $f$;

-- things that need you: reported studios, reported looks, hidden hub posts
create or replace function public.admin_glow_reports() returns table (kind text, target_id uuid, title text, reports int, reasons text, hidden boolean, last_at timestamptz)
language plpgsql stable security definer set search_path = public as $f$
begin
  if not public.admin_ok() then raise exception 'not allowed'; end if;
  return query
  select 'studio'::text, r.target_id, coalesce(p.name, '(deleted)')::text, count(*)::int, string_agg(distinct r.reason, ', ')::text, coalesce(not p.active, false), max(r.created_at)
    from public.bty_reports r left join public.bty_providers p on p.id = r.target_id where r.kind = 'studio' group by r.target_id, p.name, p.active
  union all
  select 'look'::text, r.target_id, coalesce(l.style || ' by ' || p.name, '(deleted)')::text, count(*)::int, string_agg(distinct r.reason, ', ')::text, coalesce(l.hidden, false), max(r.created_at)
    from public.bty_reports r left join public.bty_looks l on l.id = r.target_id left join public.bty_providers p on p.id = l.provider_id where r.kind = 'look' group by r.target_id, l.style, p.name, l.hidden
  order by 7 desc;
exception when undefined_table or undefined_column then
  return;
end $f$;

create or replace function public.admin_glow_hub_reported() returns table (id uuid, kind text, title text, poster text, reports int, hidden boolean, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $f$
begin
  if not public.admin_ok() then raise exception 'not allowed'; end if;
  return query
  select h.id, h.kind::text, h.title::text, h.poster_name::text, (select count(*) from public.hub_reports r where r.post_id = h.id)::int, h.hidden, h.created_at
    from public.hub_posts h where h.hidden or exists (select 1 from public.hub_reports r where r.post_id = h.id)
    order by h.created_at desc limit 50;
exception when undefined_table or undefined_column then
  return;
end $f$;

-- moderation actions (all are logged in admin_log)
create or replace function public.admin_set_studio(p_id uuid, p_active boolean) returns void
language plpgsql security definer set search_path = public as $f$
begin
  if not public.admin_ok() then raise exception 'not allowed'; end if;
  update public.bty_providers set active = p_active where id = p_id;
  insert into public.admin_log(admin, action, detail) values (auth.uid(), 'studio_active', p_id::text || ' = ' || p_active::text);
end $f$;
create or replace function public.admin_set_look(p_id uuid, p_hidden boolean) returns void
language plpgsql security definer set search_path = public as $f$
begin
  if not public.admin_ok() then raise exception 'not allowed'; end if;
  update public.bty_looks set hidden = p_hidden where id = p_id;
  insert into public.admin_log(admin, action, detail) values (auth.uid(), 'look_hidden', p_id::text || ' = ' || p_hidden::text);
end $f$;
create or replace function public.admin_set_hub_post(p_id uuid, p_hidden boolean) returns void
language plpgsql security definer set search_path = public as $f$
begin
  if not public.admin_ok() then raise exception 'not allowed'; end if;
  update public.hub_posts set hidden = p_hidden where id = p_id;
  insert into public.admin_log(admin, action, detail) values (auth.uid(), 'hub_post_hidden', p_id::text || ' = ' || p_hidden::text);
end $f$;

revoke all on function public.admin_glow_stats(), public.admin_glow_activity(), public.admin_glow_reports(), public.admin_glow_hub_reported(),
  public.admin_set_studio(uuid,boolean), public.admin_set_look(uuid,boolean), public.admin_set_hub_post(uuid,boolean) from public, anon;
grant execute on function public.admin_glow_stats(), public.admin_glow_activity(), public.admin_glow_reports(), public.admin_glow_hub_reported(),
  public.admin_set_studio(uuid,boolean), public.admin_set_look(uuid,boolean), public.admin_set_hub_post(uuid,boolean) to authenticated;
