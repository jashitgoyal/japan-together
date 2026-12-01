-- ==============================================================================
-- Japan Together — Row Level Security (RLS) & Private Storage Policies
-- ==============================================================================

create or replace function public.is_trip_member(target_trip_id uuid)
returns boolean as $$
begin
  return exists (
    select 1
    from public.trip_members tm
    where tm.trip_id = target_trip_id
      and tm.user_id = auth.uid()
  );
end;
$$ language plpgsql security definer stable;

create or replace function public.is_trip_editor(target_trip_id uuid)
returns boolean as $$
begin
  return exists (
    select 1
    from public.trip_members tm
    where tm.trip_id = target_trip_id
      and tm.user_id = auth.uid()
      and tm.role in ('owner', 'collaborator')
  );
end;
$$ language plpgsql security definer stable;

create or replace function public.is_trip_owner(target_trip_id uuid)
returns boolean as $$
begin
  return exists (
    select 1
    from public.trip_members tm
    where tm.trip_id = target_trip_id
      and tm.user_id = auth.uid()
      and tm.role = 'owner'
  );
end;
$$ language plpgsql security definer stable;

-- Enable RLS across all tables
do $$
declare
  tbl text;
begin
  for tbl in
    select unnest(array[
      'profiles', 'trips', 'trip_members', 'trip_invitations', 'travellers',
      'sources', 'data_verification_records', 'places', 'geocoding_cache',
      'trip_days', 'bookings', 'booking_attachments', 'itinerary_items',
      'transport_legs', 'document_categories', 'document_checklist_items',
      'uploaded_documents', 'document_versions', 'budgets', 'expenses',
      'expense_splits', 'exchange_rates', 'preparation_tasks', 'packing_lists',
      'packing_items', 'shopping_items', 'connectivity_plans',
      'app_installation_items', 'notes', 'note_attachments', 'comments',
      'saved_research', 'guide_articles', 'decisions', 'notifications',
      'activity_logs', 'user_preferences'
    ])
  loop
    execute format('alter table public.%I enable row level security;', tbl);
  end loop;
end $$;

-- Profiles & User Preferences
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

create policy "Users manage own preferences" on public.user_preferences
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Trips
create policy "Trip members can view trips" on public.trips
  for select using (public.is_trip_member(id) or created_by = auth.uid());
create policy "Authenticated users can create trips" on public.trips
  for insert with check (auth.uid() = created_by);
create policy "Trip editors can update trips" on public.trips
  for update using (public.is_trip_editor(id));
create policy "Trip owners can delete trips" on public.trips
  for delete using (public.is_trip_owner(id));

-- Trip Members & Invitations
create policy "Members can view trip members" on public.trip_members
  for select using (public.is_trip_member(trip_id));
create policy "Owners can manage trip members" on public.trip_members
  for all using (public.is_trip_owner(trip_id)) with check (public.is_trip_owner(trip_id));

create policy "Members can view invitations" on public.trip_invitations
  for select using (public.is_trip_member(trip_id));
create policy "Owners can manage invitations" on public.trip_invitations
  for all using (public.is_trip_owner(trip_id)) with check (public.is_trip_owner(trip_id));

-- Standard Trip-Scoped Tables (Select for members, Write for editors)
do $$
declare
  tbl text;
begin
  for tbl in
    select unnest(array[
      'travellers', 'data_verification_records', 'places', 'trip_days',
      'bookings', 'booking_attachments', 'itinerary_items', 'transport_legs',
      'document_categories', 'document_checklist_items', 'uploaded_documents',
      'budgets', 'expenses', 'preparation_tasks', 'packing_lists',
      'packing_items', 'shopping_items', 'connectivity_plans',
      'app_installation_items', 'notes', 'note_attachments', 'comments',
      'saved_research', 'decisions', 'notifications', 'activity_logs'
    ])
  loop
    execute format('create policy "Trip members read %I" on public.%I for select using (public.is_trip_member(trip_id));', tbl, tbl);
    execute format('create policy "Trip editors write %I" on public.%I for all using (public.is_trip_editor(trip_id)) with check (public.is_trip_editor(trip_id));', tbl, tbl);
  end loop;
end $$;

-- Expense Splits (via parent expense)
create policy "Trip members read expense_splits" on public.expense_splits
  for select using (
    exists (
      select 1 from public.expenses e
      where e.id = expense_id and public.is_trip_member(e.trip_id)
    )
  );
create policy "Trip editors write expense_splits" on public.expense_splits
  for all using (
    exists (
      select 1 from public.expenses e
      where e.id = expense_id and public.is_trip_editor(e.trip_id)
    )
  );

-- Document Versions (via parent uploaded_documents)
create policy "Trip members read document_versions" on public.document_versions
  for select using (
    exists (
      select 1 from public.uploaded_documents d
      where d.id = document_id and public.is_trip_member(d.trip_id)
    )
  );
create policy "Trip editors write document_versions" on public.document_versions
  for all using (
    exists (
      select 1 from public.uploaded_documents d
      where d.id = document_id and public.is_trip_editor(d.trip_id)
    )
  );

-- Shared Reference / Cache Tables
create policy "Authenticated users read geocoding_cache" on public.geocoding_cache
  for select using (auth.role() = 'authenticated');
create policy "Authenticated users insert geocoding_cache" on public.geocoding_cache
  for insert with check (auth.role() = 'authenticated');

create policy "Authenticated users read sources" on public.sources
  for select using (trip_id is null or public.is_trip_member(trip_id));
create policy "Trip editors write sources" on public.sources
  for all using (trip_id is not null and public.is_trip_editor(trip_id));

create policy "Authenticated users read exchange_rates" on public.exchange_rates
  for select using (trip_id is null or public.is_trip_member(trip_id));
create policy "Trip editors write exchange_rates" on public.exchange_rates
  for all using (trip_id is not null and public.is_trip_editor(trip_id));

create policy "Authenticated users read guide_articles" on public.guide_articles
  for select using (trip_id is null or public.is_trip_member(trip_id));
create policy "Trip editors write guide_articles" on public.guide_articles
  for all using (trip_id is not null and public.is_trip_editor(trip_id));

-- ==============================================================================
-- Private Storage Buckets (Never public)
-- ==============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('trip-documents', 'trip-documents', false, 15728640, array['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']),
  ('trip-bookings', 'trip-bookings', false, 15728640, array['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']),
  ('trip-receipts', 'trip-receipts', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'])
on conflict (id) do nothing;

-- Storage RLS: folder prefix must be <trip_id>/...
create policy "Trip members read private files" on storage.objects
  for select using (
    bucket_id in ('trip-documents', 'trip-bookings', 'trip-receipts')
    and public.is_trip_member((storage.foldername(name))[1]::uuid)
  );

create policy "Trip editors upload private files" on storage.objects
  for insert with check (
    bucket_id in ('trip-documents', 'trip-bookings', 'trip-receipts')
    and public.is_trip_editor((storage.foldername(name))[1]::uuid)
  );

create policy "Trip editors update private files" on storage.objects
  for update using (
    bucket_id in ('trip-documents', 'trip-bookings', 'trip-receipts')
    and public.is_trip_editor((storage.foldername(name))[1]::uuid)
  );

create policy "Trip editors delete private files" on storage.objects
  for delete using (
    bucket_id in ('trip-documents', 'trip-bookings', 'trip-receipts')
    and public.is_trip_editor((storage.foldername(name))[1]::uuid)
  );
