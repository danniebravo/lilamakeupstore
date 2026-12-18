-- LILA Makeup Store — esquema. Ejecutar en Supabase > SQL Editor.
-- Admin = cualquier usuario autenticado. Crear UN usuario y desactivar "Allow new users to sign up" (Auth > Providers > Email).

create table categories (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  slug text not null unique,
  imagen text,
  orden int not null default 0,
  padre_id uuid references categories(id) on delete set null
);

create table products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  nombre text not null,
  marca text not null,
  category_id uuid references categories(id) on delete set null,
  pitch text,
  descripcion text,
  modo_uso text,
  precio int not null check (precio >= 0),          -- COP
  precio_antes int check (precio_antes >= 0),
  imagenes text[] not null default '{}',             -- [0] principal, [1] hover
  disponible boolean not null default true,
  stock int not null default 0 check (stock >= 0),
  destacado boolean not null default false,
  nuevo boolean not null default false,
  publicado boolean not null default true,
  creado timestamptz not null default now()
);
create index on products (category_id);

create table variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  nombre text not null,
  color_hex text check (color_hex ~ '^#[0-9a-fA-F]{6}$'),
  stock int not null default 0 check (stock >= 0),
  imagen text,
  orden int not null default 0
);
create index on variants (product_id);

create table showcase (                              -- cajitas del hero
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  palabra text not null,                             -- palabra gigante de fondo
  subtitulo text,
  descripcion text,
  precio int check (precio >= 0),
  stock int not null default 0 check (stock >= 0),
  tema text not null default 'rosa' check (tema in ('rosa','malva','empolvado','vino','blush')),
  hoja_url text,                                     -- hoja 2x2 con transparencia
  bboxes jsonb,                                      -- 4 x {x,y,w,h}, detectado al subir
  incluye jsonb not null default '[]',               -- [{nombre,tono,itemIndex}]
  product_id uuid references products(id) on delete set null,
  orden int not null default 0,
  activo boolean not null default true
);

create table settings (
  id int primary key default 1 check (id = 1),       -- fila única
  whatsapp text not null default '573124477123',
  nequi text not null default '3124477123',
  anuncio text,
  entregas text,
  horario text,
  nosotros jsonb not null default '{}'
);
insert into settings (id) values (1);

-- RLS: público lee lo publicado; solo autenticados escriben
alter table categories enable row level security;
alter table products   enable row level security;
alter table variants   enable row level security;
alter table showcase   enable row level security;
alter table settings   enable row level security;

create policy "lee categorias" on categories for select using (true);
create policy "lee productos"  on products   for select using (publicado or auth.role() = 'authenticated');
create policy "lee variantes"  on variants   for select using (
  exists (select 1 from products p where p.id = product_id and (p.publicado or auth.role() = 'authenticated')));
create policy "lee showcase"   on showcase   for select using (activo or auth.role() = 'authenticated');
create policy "lee settings"   on settings   for select using (true);

create policy "admin categorias" on categories for all to authenticated using (true) with check (true);
create policy "admin productos"  on products   for all to authenticated using (true) with check (true);
create policy "admin variantes"  on variants   for all to authenticated using (true) with check (true);
create policy "admin showcase"   on showcase   for all to authenticated using (true) with check (true);
create policy "admin settings"   on settings   for update to authenticated using (true) with check (true);

-- Permisos de tabla: Supabase ya no los da por defecto; RLS (arriba) decide qué filas ven y tocan.
grant select on categories, products, variants, showcase, settings to anon;
grant select, insert, update, delete on categories, products, variants, showcase to authenticated;
grant select, update on settings to authenticated;

-- Storage: bucket público de lectura, escritura solo autenticados
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', true);
create policy "fotos lectura" on storage.objects for select using (bucket_id = 'fotos');
create policy "fotos admin"   on storage.objects for all to authenticated
  using (bucket_id = 'fotos') with check (bucket_id = 'fotos');
