alter table public.profiles
  add column major text check (char_length(major) between 1 and 80),
  add column grad_year smallint check (grad_year between 1950 and 2100);
