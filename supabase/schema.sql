-- ─────────────────────────────────────────────────────────────
-- Peridot by LWE — database setup
-- Paste this whole file into Supabase → SQL Editor → Run.
-- Safe to run more than once.
-- ─────────────────────────────────────────────────────────────

-- ── Admins ───────────────────────────────────────────────────
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

drop policy if exists "admins see themselves" on public.admins;
create policy "admins see themselves" on public.admins
  for select to authenticated using (user_id = auth.uid());

-- ── Products ─────────────────────────────────────────────────
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
           and slug not in ('admin', 'about', 'contact', 'home')),
  name text not null check (char_length(name) between 1 and 80),
  tagline text not null default '',
  subtitle text not null default '',
  vibe_notes text not null default '',
  desc1 text not null default '',
  desc2 text not null default '',
  desc3 text not null default '',
  bottle_note text not null default '',
  packaging_note text not null default '',
  top_notes text not null default '',
  heart_notes text not null default '',
  base_notes text not null default '',
  heritage_note text not null default '',
  main_img text not null default '',
  detail_img1 text not null default '',
  detail_img2 text not null default '',
  thumb_top text not null default '',
  thumb_bottom text not null default '',
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

alter table public.products enable row level security;

drop policy if exists "public reads visible products" on public.products;
create policy "public reads visible products" on public.products
  for select using (is_visible or public.is_admin());

drop policy if exists "admins manage products" on public.products;
create policy "admins manage products" on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ── Site settings (one row) ──────────────────────────────────
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  whatsapp_number text not null default '' check (whatsapp_number ~ '^[0-9]*$'),
  email text not null default '',
  instagram_url text not null default '',
  facebook_url text not null default '',
  tiktok_url text not null default '',
  location_title text not null default '',
  address text not null default '',
  hours text not null default '',
  updated_at timestamptz not null default now()
);

drop trigger if exists settings_touch on public.site_settings;
create trigger settings_touch before update on public.site_settings
  for each row execute function public.touch_updated_at();

alter table public.site_settings enable row level security;

drop policy if exists "public reads settings" on public.site_settings;
create policy "public reads settings" on public.site_settings
  for select using (true);

drop policy if exists "admins update settings" on public.site_settings;
create policy "admins update settings" on public.site_settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- ── Enquiries ────────────────────────────────────────────────
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  phone text not null check (char_length(phone) between 5 and 30),
  email text not null default '' check (char_length(email) <= 200),
  product_interest text not null default '' check (char_length(product_interest) <= 120),
  message text not null default '' check (char_length(message) <= 3000),
  status text not null default 'new' check (status in ('new', 'handled')),
  created_at timestamptz not null default now()
);

alter table public.enquiries enable row level security;

drop policy if exists "anyone sends an enquiry" on public.enquiries;
create policy "anyone sends an enquiry" on public.enquiries
  for insert to anon, authenticated with check (status = 'new');

drop policy if exists "admins read enquiries" on public.enquiries;
create policy "admins read enquiries" on public.enquiries
  for select to authenticated using (public.is_admin());

drop policy if exists "admins update enquiries" on public.enquiries;
create policy "admins update enquiries" on public.enquiries
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins delete enquiries" on public.enquiries;
create policy "admins delete enquiries" on public.enquiries
  for delete to authenticated using (public.is_admin());

-- ── Product photo storage ────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "admins upload product images" on storage.objects;
create policy "admins upload product images" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "admins change product images" on storage.objects;
create policy "admins change product images" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "admins delete product images" on storage.objects;
create policy "admins delete product images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

-- ── Starting data (only added if missing) ────────────────────
insert into public.site_settings (id, whatsapp_number, email, instagram_url, facebook_url,
  tiktok_url, location_title, address, hours)
values (1, '9779708050674', 'peridotbylwe.work@gmail.com',
  'https://www.instagram.com/peridot.np/',
  'https://www.facebook.com/peridotbylwe',
  'https://www.tiktok.com/@peridot.np',
  'Lalitpur, Nepal',
  'Pulchowk, Lalitpur, Kathmandu Valley, Nepal',
  'Sunday – Friday: 10:00 AM – 7:00 PM NPT')
on conflict (id) do nothing;

insert into public.products (slug, name, tagline, subtitle, vibe_notes, desc1, desc2, desc3,
  bottle_note, packaging_note, top_notes, heart_notes, base_notes, heritage_note,
  main_img, detail_img1, detail_img2, thumb_top, thumb_bottom, sort_order)
values
('manaslu', 'Manaslu', 'A Scent of Quiet Strength.', 'Fresh Alpine Extrait de Parfum',
 'Fresh • Fruity • Smoky • Woody',
 'Opens with a vibrant burst of fresh citrus and juicy fruits, unfolding into a smooth aromatic heart before settling into a sophisticated base of smoky woods, musk, and warmth.',
 'A fragrance that moves from freshness to depth, capturing a sense of quiet strength and refined presence.',
 'Fresh in its opening. Deep at its core. Grounded in its finish.',
 'The bottle is made from heavy frosted Italian glass that looks and feels like mountain ice. The metal cap is shaped like the snowy peak of Mount Manaslu.',
 'Every order comes packed safely in a handmade gift box with a free 2ml sample spray. You can try the small sample first. If you don''t love it, you can return the unopened full bottle within 7 days for a full refund. We ship worldwide for free.',
 'Bergamot, Pineapple, Blackcurrant, Apple', 'Birch, Jasmine, Rose', 'Musk, Oakmoss, Amber, Woods',
 'INSPIRED BY MOUNT MANASLU (8,163M)',
 '/images/products/manaslu.jpg', '/images/products/detail1.jpg', '/images/products/detail2.jpg',
 '/images/products/detail4.jpg', '/images/products/detail5.jpg', 1),
('mayur', 'Mayur', 'A Scent of Expression.', 'Regal Floral Extrait de Parfum',
 'Floral • Fresh • Sensual • Amber',
 'An intoxicating blend capturing the vibrant spirit of the Himalayan peacock. Unfolds with radiant exotic florals and dewy citrus, leading to a magnetic and velvety heart.',
 'A fragrance created for bold confidence and artistic charisma, dancing between delicate floral sweetness and rich sensual warmth.',
 'Luminous in its opening. Graceful at its core. Unforgettable in its trail.',
 'Crafted with an iridescent dark finish reflecting the royal feathers of the Mayur. The gold-accented cap echoes timeless Nepali craftsmanship.',
 'Every order comes packed safely in a handmade gift box with a free 2ml sample spray. You can try the small sample first. If you don''t love it, you can return the unopened full bottle within 7 days for a full refund. We ship worldwide for free.',
 'Mandarin, Neroli, Pink Pepper', 'Peacock Orchid, Jasmine Sambac, Iris',
 'Golden Amber, Sandalwood, Cashmeran, Vanilla',
 'INSPIRED BY THE SACRED PEACOCK OF NEPAL',
 '/images/products/mayur.jpg', '/images/products/detail1.jpg', '/images/products/detail2.jpg',
 '/images/products/detail4.jpg', '/images/products/detail5.jpg', 2),
('durbar', 'Durbar', 'The Scent of Heritage & Embers.', 'Royal Heritage Extrait de Parfum',
 'Spicy • Leathery • Smoky • Regal',
 'Evoking ancient royal courtyards, sacred cedarwood carvings, and lingering festival embers. Rich spices and aged resin command a majestic presence.',
 'A fragrance that honors nobility and heritage, wrapping you in the distinguished aura of vintage leather, sacred woods, and golden saffron.',
 'Commanding in its opening. Noble at its core. Timeless in its wake.',
 'Housed in our signature architectural bottle inspired by the pagoda silhouettes of Kathmandu Valley courtyards, topped with an antique bronze cap.',
 'Every order comes packed safely in a handmade gift box with a free 2ml sample spray. You can try the small sample first. If you don''t love it, you can return the unopened full bottle within 7 days for a full refund. We ship worldwide for free.',
 'Saffron, Cardamom, Bergamot', 'Cedarwood, Oud, Incense, Leather',
 'Amber, Vetiver, Smoked Tobacco, Patchouli',
 'INSPIRED BY ANCIENT ROYAL SQUARES OF NEPAL',
 '/images/products/durbar.jpg', '/images/products/detail1.jpg', '/images/products/detail2.jpg',
 '/images/products/detail4.jpg', '/images/products/detail5.jpg', 3)
on conflict (slug) do nothing;

-- ── Make the client an admin ─────────────────────────────────
-- 1. Create the login in Authentication → Users first.
-- 2. Put that email below and run just this statement:
--
-- insert into public.admins (user_id)
-- select id from auth.users where email = 'CLIENT-EMAIL-HERE'
-- on conflict do nothing;
