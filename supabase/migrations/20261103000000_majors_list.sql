alter table public.profiles add column majors text[] check (cardinality(majors) between 1 and 2);
update public.profiles set majors = array[major] where major is not null;
alter table public.profiles drop column major;
