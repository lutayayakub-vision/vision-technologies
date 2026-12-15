create type public.app_role as enum ('admin', 'moderator', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);

grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;

create table public.products (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid not null,
  name text not null check (char_length(name) between 2 and 100),
  description text not null default '' check (char_length(description) <= 1000),
  category text not null default 'Other' check (char_length(category) between 2 and 60),
  price_cents integer not null check (price_cents >= 0),
  currency text not null default 'USD' check (currency in ('USD', 'EUR', 'GBP', 'CAD', 'AUD', 'AED', 'NGN', 'KES')),
  image_path text not null,
  in_stock boolean not null default true,
  published boolean not null default true
);

create index products_public_catalog_idx on public.products (published, created_at desc, id);
create index products_created_by_idx on public.products (created_by);

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;

create policy "Anyone can view published products"
on public.products for select to anon, authenticated
using (published = true);

create table public.product_enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  name text not null,
  email text not null,
  message text not null default ''
);

create index product_enquiries_product_id_idx on public.product_enquiries (product_id);
create index product_enquiries_created_at_idx on product_enquiries (created_at desc);

grant all on public.product_enquiries to service_role;
alter table public.product_enquiries enable row level security;

do $$
begin
  if exists (select 1 from pg_policies where roles && array['public', 'anon']::name[] and concat(qual, ' ', with_check) ~ '(^|[^A-Za-z0-9_.]|public\.)has_role\(') then
    raise exception 'a policy that calls has_role still applies to anon: add to authenticated before this revoke';
  end if;
end $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Admins can view all products"
on public.products for select to authenticated
using (public.has_role(auth.uid(), 'admin'));

create policy "Admins can add products"
on public.products for insert to authenticated
with check (public.has_role(auth.uid(), 'admin') and created_by = auth.uid());

create policy "Admins can update products"
on public.products for update to authenticated
using (public.has_role(auth.uid(), 'admin'))
with check (public.has_role(auth.uid(), 'admin'));

create policy "Admins can remove products"
on public.products for delete to authenticated
using (public.has_role(auth.uid(), 'admin'));

create policy "Admins can view their own role"
on public.user_roles for select to authenticated
using (user_id = auth.uid());

create policy "Anyone can view product photos"
on storage.objects for select to anon, authenticated
using (bucket_id = 'product-images');

create policy "Admins can upload product photos"
on storage.objects for insert to authenticated
with check (bucket_id = 'product-images' and public.has_role(auth.uid(), 'admin'));

create policy "Admins can update product photos"
on storage.objects for update to authenticated
using (bucket_id = 'product-images' and public.has_role(auth.uid(), 'admin'))
with check (bucket_id = 'product-images' and public.has_role(auth.uid(), 'admin'));

create policy "Admins can remove product photos"
on storage.objects for delete to authenticated
using (bucket_id = 'product-images' and public.has_role(auth.uid(), 'admin'));