create extension if not exists moddatetime schema extensions;

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  name text not null check (char_length(name) between 1 and 120),
  bio text not null check (char_length(bio) between 1 and 280),
  tracks text[] not null check (
    cardinality(tracks) >= 1
    and tracks <@ array['VC/Finance', 'Analytics/AI', 'Engineering', 'Product/Ops']
  ),
  consent_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute procedure extensions.moddatetime(updated_at);

alter table public.profiles enable row level security;

-- Students read their own row. All writes go through server code that validates first.
create policy "students read their own profile" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('cvs', 'cvs', false, 5242880, array['application/pdf']),
  ('exports', 'exports', false, null, array['application/pdf']);

-- Students upload to pending/. The server validates, then copies to profiles/.
create policy "students upload a pending cv" on storage.objects
  for all to authenticated
  using (bucket_id = 'cvs' and name = 'pending/' || (select auth.uid()) || '.pdf')
  with check (bucket_id = 'cvs' and name = 'pending/' || (select auth.uid()) || '.pdf');

create policy "students read their own cv" on storage.objects
  for select to authenticated
  using (bucket_id = 'cvs' and name = 'profiles/' || (select auth.uid()) || '.pdf');

create function public.hook_mcgill_only(event jsonb)
returns jsonb
language sql
stable
as $$
  select case
    when lower(split_part(event -> 'user' ->> 'email', '@', 2)) in ('mail.mcgill.ca', 'mcgill.ca')
      then '{}'::jsonb
    else jsonb_build_object(
      'error', jsonb_build_object('message', 'Use your McGill email.', 'http_code', 403)
    )
  end
$$;

grant execute on function public.hook_mcgill_only to supabase_auth_admin;
revoke execute on function public.hook_mcgill_only from authenticated, anon, public;
