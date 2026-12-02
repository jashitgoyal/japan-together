-- ==============================================================================
-- Japan Together — Shared Trip Workspace Sync Table
-- ==============================================================================
-- Stores the collaborative workspace JSON state per trip_id so Traveller A and
-- Traveller B stay synced across devices and browsers via /api/trips/[tripId]/workspace.

create table if not exists public.trip_workspaces (
  trip_id text primary key,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.trip_workspaces enable row level security;
