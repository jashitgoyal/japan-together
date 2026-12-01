-- ==============================================================================
-- Japan Together — Initial Relational Database Schema
-- PostgreSQL / Supabase Migration 0001
-- ==============================================================================

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- Helper trigger for updated_at
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$ language plpgsql;

-- ==============================================================================
-- 1. AUTHENTICATION & MEMBERSHIP
-- ==============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null,
  avatar_url text,
  preferred_currency text not null default 'INR',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'Japan Together — March 2027',
  destination_country text not null default 'Japan',
  starting_city text not null default 'Mumbai',
  departure_airport text not null default 'BOM',
  arrival_airport text not null default 'NRT / HND',
  departure_date date,
  return_date date,
  dates_finalised boolean not null default false,
  flexible_date_range text not null default '15–30 March 2027 (approx. 15 days, flexible)',
  target_duration_days integer not null default 15,
  trip_currency text not null default 'JPY',
  home_currency text not null default 'INR',
  budget_per_person numeric(12, 2) not null default 225000,
  accommodation_preferences text[] not null default array['Capsule hotels', 'Hostels', 'Budget hotels'],
  transport_preferences text[] not null default array['Shinkansen', 'IC Card (Suica/PASMO)', 'Metro'],
  preferred_activities text[] not null default array['Sightseeing', 'Food', 'Gaming', 'Cherry blossoms', 'Shopping'],
  cities text[] not null default array['Tokyo', 'Kyoto', 'Osaka', 'Nara'],
  status text not null default 'planning' check (status in ('planning', 'active', 'completed', 'archived')),
  travel_mode_enabled boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

create table if not exists public.trip_members (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'collaborator' check (role in ('owner', 'collaborator', 'viewer')),
  joined_at timestamptz not null default timezone('utc', now()),
  unique (trip_id, user_id)
);

create table if not exists public.trip_invitations (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  email text not null,
  role text not null default 'collaborator' check (role in ('collaborator', 'viewer')),
  token text not null unique default encode(gen_random_bytes(24), 'hex'),
  invited_by uuid references public.profiles(id) on delete set null,
  accepted_at timestamptz,
  expires_at timestamptz not null default (timezone('utc', now()) + interval '14 days'),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.travellers (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete set null,
  display_name text not null,
  color_token text not null default '#263957',
  passport_expiry date,
  phone_model text,
  esim_supported boolean,
  carrier_unlocked boolean,
  physical_sim_note text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- ==============================================================================
-- 2. SOURCES & VERIFICATION REGISTRY (Source of Truth)
-- ==============================================================================

create table if not exists public.sources (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references public.trips(id) on delete cascade,
  source_name text not null,
  url text not null,
  authority_level text not null default 'unverified' check (
    authority_level in (
      'official_government',
      'official_transport_operator',
      'official_attraction',
      'reputable_tourism_organisation',
      'commercial_provider',
      'community_recommendation',
      'unverified'
    )
  ),
  country_or_region text not null default 'Japan',
  category text not null,
  retrieval_date date not null default current_date,
  last_verification date,
  update_cadence text,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.data_verification_records (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  entity_type text not null,
  entity_id uuid not null,
  source_id uuid references public.sources(id) on delete set null,
  source_url text,
  last_checked timestamptz,
  valid_from date,
  valid_until date,
  confidence text not null default 'needs_verification' check (
    confidence in (
      'verified_recently',
      'needs_verification',
      'seasonal_estimate',
      'forecast_unavailable',
      'user_supplied',
      'outdated'
    )
  ),
  verified_by uuid references public.profiles(id) on delete set null,
  manual_override boolean not null default false,
  verification_notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- ==============================================================================
-- 3. PLACES, GEOCODING CACHE & ITINERARY
-- ==============================================================================

create table if not exists public.places (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  name text not null,
  japanese_name text,
  address text not null,
  city text not null,
  category text not null,
  latitude double precision not null,
  longitude double precision not null,
  osm_url text,
  osm_type text,
  osm_id text,
  description text,
  personal_notes text,
  website text,
  booking_url text,
  opening_hours text,
  opening_hours_source text,
  expected_duration_mins integer,
  estimated_cost numeric(12, 2) default 0,
  currency text not null default 'JPY',
  photos jsonb not null default '[]'::jsonb,
  source_url text,
  verification_status text not null default 'needs_verification',
  last_verified_at timestamptz,
  is_cherry_blossom_spot boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

create table if not exists public.geocoding_cache (
  id uuid primary key default gen_random_uuid(),
  query text not null unique,
  results jsonb not null,
  provider text not null default 'nominatim',
  created_at timestamptz not null default timezone('utc', now()),
  expires_at timestamptz not null default (timezone('utc', now()) + interval '30 days')
);

create table if not exists public.trip_days (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  day_number integer not null,
  day_date date,
  city text not null,
  title text not null,
  version_name text not null default 'main' check (version_name in ('main', 'rainy_day', 'budget', 'optional', 'draft')),
  notes text,
  weather_summary text,
  nearest_station text,
  daily_checklist jsonb not null default '[]'::jsonb,
  is_completed boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  title text not null,
  category text not null,
  provider text,
  booking_url text,
  booking_reference text,
  traveller_ids uuid[] not null default array[]::uuid[],
  booking_date date,
  start_time text,
  end_time text,
  location text,
  amount numeric(12, 2) not null default 0,
  currency text not null default 'INR',
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'partial', 'paid', 'refunded')),
  cancellation_deadline date,
  refundability text,
  confirmation_status text not null default 'researching' check (
    confirmation_status in (
      'researching',
      'price_tracking',
      'ready_to_book',
      'booked',
      'payment_pending',
      'confirmed',
      'cancelled',
      'refunded',
      'completed'
    )
  ),
  notes text,
  related_day_id uuid references public.trip_days(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

create table if not exists public.booking_attachments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  trip_id uuid not null references public.trips(id) on delete cascade,
  file_name text not null,
  storage_path text not null,
  mime_type text not null,
  file_size bigint not null,
  offline_cached boolean not null default false,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.itinerary_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  day_id uuid not null references public.trip_days(id) on delete cascade,
  place_id uuid references public.places(id) on delete set null,
  booking_id uuid references public.bookings(id) on delete set null,
  title text not null,
  place_name text,
  address text,
  latitude double precision,
  longitude double precision,
  osm_url text,
  description text,
  category text not null default 'Sightseeing',
  start_time text,
  end_time text,
  expected_duration_mins integer default 60,
  estimated_cost numeric(12, 2) default 0,
  currency text not null default 'JPY',
  booking_required boolean not null default false,
  booking_status text not null default 'not_required',
  reservation_reference text,
  transport_method text,
  travel_duration_mins integer,
  notes text,
  website_url text,
  opening_hours text,
  opening_hours_source text,
  importance text not null default 'medium' check (importance in ('must_do', 'high', 'medium', 'optional')),
  priority integer not null default 0,
  sort_order integer not null default 0,
  personal_reminders text,
  weather_considerations text,
  what_to_carry text,
  what_to_wear text,
  nearby_alternatives text,
  status text not null default 'planned' check (status in ('planned', 'completed', 'skipped', 'archived')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

create table if not exists public.transport_legs (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  day_id uuid references public.trip_days(id) on delete set null,
  mode text not null default 'shinkansen',
  from_location text not null,
  to_location text not null,
  departure_station text,
  arrival_station text,
  line_name text,
  train_name text,
  train_number text,
  station_code text,
  departure_time text,
  arrival_time text,
  duration_mins integer,
  transfers integer default 0,
  fare numeric(12, 2) default 0,
  currency text not null default 'JPY',
  platform_info text,
  seat_info text,
  reservation_status text not null default 'unreserved',
  reservation_reference text,
  booking_url text,
  transfer_notes text,
  source_url text,
  verification_status text not null default 'needs_verification',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- ==============================================================================
-- 4. DOCUMENTS & VISA VAULT
-- ==============================================================================

create table if not exists public.document_categories (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  name text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.document_checklist_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  category_id uuid references public.document_categories(id) on delete set null,
  category_name text not null,
  traveller_id uuid not null references public.travellers(id) on delete cascade,
  title text not null,
  requirement_level text not null default 'required' check (requirement_level in ('required', 'recommended', 'optional')),
  status text not null default 'not_started' check (
    status in ('not_started', 'in_progress', 'ready_for_review', 'completed', 'needs_replacement', 'not_applicable')
  ),
  due_date date,
  expiry_date date,
  source_url text,
  notes text,
  is_private boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.uploaded_documents (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  checklist_item_id uuid references public.document_checklist_items(id) on delete cascade,
  traveller_id uuid not null references public.travellers(id) on delete cascade,
  file_name text not null,
  category_name text not null,
  storage_path text not null,
  mime_type text not null,
  file_size bigint not null,
  notes text,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.document_versions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.uploaded_documents(id) on delete cascade,
  version_number integer not null,
  storage_path text not null,
  file_name text not null,
  file_size bigint not null,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

-- ==============================================================================
-- 5. FINANCE, BUDGET & EXPENSE SPLITTING
-- ==============================================================================

create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  category text not null,
  planned_amount numeric(12, 2) not null default 0,
  currency text not null default 'INR',
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (trip_id, category)
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  description text not null,
  category text not null,
  amount numeric(12, 2) not null,
  currency text not null default 'JPY',
  inr_equivalent numeric(12, 2),
  paid_by_traveller_id uuid not null references public.travellers(id) on delete cascade,
  split_type text not null default 'equal' check (split_type in ('equal', 'custom', 'individual', 'unequal')),
  expense_date date not null default current_date,
  city text,
  itinerary_item_id uuid references public.itinerary_items(id) on delete set null,
  receipt_path text,
  is_confirmed_booking boolean not null default false,
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

create table if not exists public.expense_splits (
  id uuid primary key default gen_random_uuid(),
  expense_id uuid not null references public.expenses(id) on delete cascade,
  traveller_id uuid not null references public.travellers(id) on delete cascade,
  share_amount numeric(12, 2) not null,
  is_settled boolean not null default false,
  unique (expense_id, traveller_id)
);

create table if not exists public.exchange_rates (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references public.trips(id) on delete cascade,
  base_currency text not null default 'JPY',
  target_currency text not null default 'INR',
  rate numeric(12, 6) not null,
  source text not null,
  is_manual boolean not null default false,
  fetched_at timestamptz not null default timezone('utc', now())
);

-- ==============================================================================
-- 6. PREPARATION, PACKING, SHOPPING, CONNECTIVITY & APPS
-- ==============================================================================

create table if not exists public.preparation_tasks (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  title text not null,
  phase_group text not null,
  days_before_departure integer,
  due_date date,
  assigned_traveller_id uuid references public.travellers(id) on delete set null,
  is_completed boolean not null default false,
  is_repeatable boolean not null default false,
  category text,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.packing_lists (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  traveller_id uuid references public.travellers(id) on delete set null,
  bag_name text not null,
  bag_type text not null default 'checked_suitcase',
  dimensions text,
  weight_limit_kg numeric(6, 2),
  linked_booking_id uuid references public.bookings(id) on delete set null,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.packing_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  packing_list_id uuid not null references public.packing_lists(id) on delete cascade,
  traveller_id uuid references public.travellers(id) on delete set null,
  name text not null,
  category text not null,
  quantity integer not null default 1,
  weight_grams integer default 0,
  is_shared boolean not null default false,
  is_packed boolean not null default false,
  is_purchased boolean not null default true,
  cost numeric(12, 2),
  currency text default 'INR',
  purchase_url text,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.shopping_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  item_name text not null,
  timing text not null default 'in_japan' check (timing in ('before_japan', 'in_japan')),
  category text not null,
  traveller_id uuid references public.travellers(id) on delete set null,
  priority text not null default 'medium' check (priority in ('high', 'medium', 'low')),
  price_estimate numeric(12, 2) default 0,
  currency text not null default 'JPY',
  purchase_location text,
  product_url text,
  shop_name text,
  place_id uuid references public.places(id) on delete set null,
  is_purchased boolean not null default false,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.connectivity_plans (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  provider text not null,
  data_allowance text not null,
  validity_days integer not null,
  price_inr numeric(12, 2),
  price_jpy numeric(12, 2),
  network_carrier text,
  hotspot_supported boolean default true,
  coverage_info text,
  activation_method text,
  installation_method text,
  refund_conditions text,
  purchase_url text,
  supported_devices text,
  customer_support text,
  is_selected boolean not null default false,
  last_verified_date date,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.app_installation_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  app_name text not null,
  category text not null,
  ios_url text,
  android_url text,
  purpose text not null,
  why_needed text,
  is_essential boolean not null default true,
  account_setup_required boolean not null default false,
  setup_notes text,
  traveller_progress jsonb not null default '{}'::jsonb,
  last_verified_date date,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- ==============================================================================
-- 7. KNOWLEDGE, NOTES, DISCUSSIONS, DECISIONS & LOGS
-- ==============================================================================

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  notebook text not null default 'General Japan research',
  title text not null,
  content text not null default '',
  tags text[] not null default array[]::text[],
  place_id uuid references public.places(id) on delete set null,
  itinerary_item_id uuid references public.itinerary_items(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.note_attachments (
  id uuid primary key default gen_random_uuid(),
  note_id uuid not null references public.notes(id) on delete cascade,
  trip_id uuid not null references public.trips(id) on delete cascade,
  file_name text not null,
  storage_path text not null,
  mime_type text not null,
  file_size bigint not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  author_name text not null,
  body text not null,
  parent_id uuid references public.comments(id) on delete cascade,
  linked_itinerary_item_id uuid references public.itinerary_items(id) on delete set null,
  linked_booking_id uuid references public.bookings(id) on delete set null,
  reactions jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.saved_research (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  title text not null,
  url text,
  summary text,
  city text,
  category text not null,
  source_name text,
  notes text,
  date_saved date not null default current_date,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.guide_articles (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references public.trips(id) on delete cascade,
  title text not null,
  category text not null,
  relevant_city text default 'All Japan',
  summary text not null,
  content text not null,
  source_links jsonb not null default '[]'::jsonb,
  last_verified_date date,
  important_warnings text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.decisions (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  decision_title text not null,
  options text not null,
  selected_option text default 'Pending',
  status text not null default 'open' check (status in ('open', 'decided', 'reopened')),
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  recipient_user_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  category text not null default 'reminder',
  is_read boolean not null default false,
  is_dismissed boolean not null default false,
  action_url text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  actor_name text not null,
  action text not null,
  entity_type text not null,
  entity_title text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  theme text not null default 'light' check (theme in ('light', 'dark', 'system')),
  reduced_motion boolean not null default false,
  push_notifications_enabled boolean not null default false,
  default_currency text not null default 'INR',
  updated_at timestamptz not null default timezone('utc', now())
);

-- ==============================================================================
-- 8. INDEXES & UPDATED_AT TRIGGERS
-- ==============================================================================

create index if not exists idx_trip_members_user on public.trip_members(user_id);
create index if not exists idx_trip_days_trip on public.trip_days(trip_id, day_number);
create index if not exists idx_itinerary_items_day on public.itinerary_items(day_id, sort_order);
create index if not exists idx_places_trip_city on public.places(trip_id, city);
create index if not exists idx_bookings_trip_date on public.bookings(trip_id, booking_date);
create index if not exists idx_expenses_trip_date on public.expenses(trip_id, expense_date);
create index if not exists idx_doc_items_trip_traveller on public.document_checklist_items(trip_id, traveller_id);
create index if not exists idx_activity_logs_trip on public.activity_logs(trip_id, created_at desc);

do $$
declare
  tbl text;
begin
  for tbl in
    select unnest(array[
      'profiles', 'trips', 'travellers', 'sources', 'data_verification_records',
      'places', 'trip_days', 'bookings', 'itinerary_items', 'transport_legs',
      'document_checklist_items', 'uploaded_documents', 'budgets', 'expenses',
      'preparation_tasks', 'packing_lists', 'packing_items', 'shopping_items',
      'connectivity_plans', 'app_installation_items', 'notes', 'comments',
      'guide_articles', 'decisions', 'user_preferences'
    ])
  loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I;', tbl, tbl);
    execute format('create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at();', tbl, tbl);
  end loop;
end $$;
