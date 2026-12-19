-- Run once: Supabase dashboard -> SQL Editor -> New query -> paste -> Run
create table if not exists public.feedback (
  id text primary key,
  created_at timestamptz not null default now(),
  rating smallint not null check (rating between 1 and 5),
  ease smallint check (ease between 0 and 5),
  rel smallint check (rel between 0 and 5),
  clr smallint check (clr between 0 and 5),
  tags text[] not null default '{}' check (cardinality(tags) <= 12),
  message text check (char_length(message) <= 600),
  name text check (char_length(name) <= 60),
  contact text check (char_length(contact) <= 100),
  app_version text
);
alter table public.feedback enable row level security;
-- Public app users may ONLY add rows. They cannot read, edit or delete anyone's feedback (emails stay private).
drop policy if exists "anyone can submit" on public.feedback;
create policy "anyone can submit" on public.feedback for insert to anon with check (true);
-- Anonymous totals for the Insights tab (no names, emails or messages).
create or replace function public.feedback_stats() returns json
language sql security definer set search_path = public as $$
  select json_build_object(
    'n', count(*),
    'avg', coalesce(avg(rating), 0),
    'dist', json_build_array(
      count(*) filter (where rating=1), count(*) filter (where rating=2), count(*) filter (where rating=3),
      count(*) filter (where rating=4), count(*) filter (where rating=5)),
    'ease', avg(nullif(ease,0)), 'rel', avg(nullif(rel,0)), 'clr', avg(nullif(clr,0)),
    'tags', (select coalesce(json_object_agg(t, c), '{}'::json) from (
       select t, count(*) c from public.feedback, unnest(tags) t group by t order by c desc limit 8) x))
  from public.feedback;
$$;
grant execute on function public.feedback_stats() to anon;
-- You read the raw feedback (messages, emails) in Supabase -> Table Editor -> feedback.
