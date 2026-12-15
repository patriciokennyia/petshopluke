-- Seed de datos iniciales — PetShop Luke
-- Categorías base + productos demostrativos (3 niveles por especie).
-- Idempotente: se puede ejecutar varias veces sin duplicar.

-- ---------------------------------------------------------------------------
-- Categorías
-- ---------------------------------------------------------------------------
insert into public.categories (id, name, slug, description, species, sort_order)
values
  ('11111111-1111-1111-1111-111111111111', 'Perros', 'perros', 'Alimentos y productos para perros.', 'dog', 1),
  ('22222222-2222-2222-2222-222222222222', 'Gatos', 'gatos', 'Alimentos y productos para gatos.', 'cat', 2)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Marca demostrativa
-- ---------------------------------------------------------------------------
insert into public.brands (id, name, slug, description)
values
  ('33333333-3333-3333-3333-333333333333', 'Marca Demo', 'marca-demo', 'Marca de ejemplo para el catálogo inicial.')
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Productos (económico / medio / premium por especie)
-- ---------------------------------------------------------------------------
insert into public.products (
  id, name, slug, short_description, category_id, brand_id, species,
  presentation, weight_kg, tier, availability, default_price, is_price_visible,
  is_featured, sort_order
)
values
  (
    '44444444-4444-4444-4444-444444440001',
    'Alimento Perro Económico 10 kg', 'alimento-perro-economico-10kg',
    'Nutrición completa y accesible para el día a día.',
    '11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', 'dog',
    '10 kg', 10.00, 'economy', 'on_request', 12000.00, true, false, 1
  ),
  (
    '44444444-4444-4444-4444-444444440002',
    'Alimento Perro Medio 12 kg', 'alimento-perro-medio-12kg',
    'Equilibrio entre calidad y precio para tu perro.',
    '11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', 'dog',
    '12 kg', 12.00, 'mid', 'on_request', 20000.00, true, true, 2
  ),
  (
    '44444444-4444-4444-4444-444444440003',
    'Alimento Perro Premium 15 kg', 'alimento-perro-premium-15kg',
    'Alta gama con ingredientes de calidad superior.',
    '11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', 'dog',
    '15 kg', 15.00, 'premium', 'on_request', 35000.00, true, true, 3
  ),
  (
    '44444444-4444-4444-4444-444444440004',
    'Alimento Gato Económico 3 kg', 'alimento-gato-economico-3kg',
    'La opción accesible para el cuidado diario de tu gato.',
    '22222222-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333', 'cat',
    '3 kg', 3.00, 'economy', 'on_request', 8000.00, true, false, 4
  ),
  (
    '44444444-4444-4444-4444-444444440005',
    'Alimento Gato Medio 7.5 kg', 'alimento-gato-medio-7-5kg',
    'Balance ideal de nutrición y valor para tu gato.',
    '22222222-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333', 'cat',
    '7.5 kg', 7.50, 'mid', 'on_request', 18000.00, true, true, 5
  ),
  (
    '44444444-4444-4444-4444-444444440006',
    'Alimento Gato Premium 10 kg', 'alimento-gato-premium-10kg',
    'Nutrición premium para gatos exigentes.',
    '22222222-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333', 'cat',
    '10 kg', 10.00, 'premium', 'on_request', 32000.00, true, true, 6
  )
on conflict (slug) do nothing;
