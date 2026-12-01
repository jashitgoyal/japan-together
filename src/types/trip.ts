export type VerificationStatus =
  | "verified_recently"
  | "needs_verification"
  | "seasonal_estimate"
  | "forecast_unavailable"
  | "user_supplied"
  | "outdated";

export type ActivityCategory =
  | "Sightseeing"
  | "Food"
  | "Shopping"
  | "Nightlife"
  | "Gaming"
  | "Technology"
  | "Anime and manga"
  | "Theme parks"
  | "Nature"
  | "Cherry blossoms"
  | "Museums"
  | "Cultural experiences"
  | "Transportation"
  | "Accommodation"
  | "Rest time";

export type ItineraryVersion = "main" | "rainy_day" | "budget" | "optional" | "draft";

export type DocumentStatus =
  | "not_started"
  | "in_progress"
  | "ready_for_review"
  | "completed"
  | "needs_replacement"
  | "not_applicable";

export type BookingStatus =
  | "researching"
  | "price_tracking"
  | "ready_to_book"
  | "booked"
  | "payment_pending"
  | "confirmed"
  | "cancelled"
  | "refunded"
  | "completed";

export interface Traveller {
  id: string;
  trip_id: string;
  display_name: string;
  color_token: string;
  passport_expiry?: string | null;
  phone_model?: string | null;
  esim_supported?: boolean | null;
  carrier_unlocked?: boolean | null;
  physical_sim_note?: string | null;
}

export interface Trip {
  id: string;
  title: string;
  destination_country: string;
  starting_city: string;
  departure_airport: string;
  arrival_airport: string;
  departure_date?: string | null;
  return_date?: string | null;
  dates_finalised: boolean;
  flexible_date_range: string;
  target_duration_days: number;
  trip_currency: string;
  home_currency: string;
  budget_per_person: number;
  accommodation_preferences: string[];
  transport_preferences: string[];
  preferred_activities: string[];
  cities: string[];
  status: "planning" | "active" | "completed" | "archived";
  travel_mode_enabled: boolean;
}

export interface Place {
  id: string;
  trip_id: string;
  name: string;
  japanese_name?: string | null;
  address: string;
  city: string;
  category: string;
  latitude: number;
  longitude: number;
  osm_url?: string | null;
  description?: string | null;
  personal_notes?: string | null;
  website?: string | null;
  booking_url?: string | null;
  opening_hours?: string | null;
  opening_hours_source?: string | null;
  expected_duration_mins?: number | null;
  estimated_cost?: number | null;
  currency: string;
  source_url?: string | null;
  verification_status: VerificationStatus;
  last_verified_at?: string | null;
  is_cherry_blossom_spot?: boolean;
  associated_day_id?: string | null;
  scheduled_visit_time?: string | null;
}

export interface DailyChecklistItem {
  id: string;
  label: string;
  completed_by: Record<string, boolean>;
}

export interface TripDay {
  id: string;
  trip_id: string;
  day_number: number;
  day_date?: string | null;
  city: string;
  title: string;
  version_name: ItineraryVersion;
  notes?: string | null;
  weather_summary?: string | null;
  nearest_station?: string | null;
  daily_checklist: DailyChecklistItem[];
  is_completed: boolean;
}

export interface ItineraryItem {
  id: string;
  trip_id: string;
  day_id: string;
  place_id?: string | null;
  booking_id?: string | null;
  title: string;
  place_name?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  osm_url?: string | null;
  description?: string | null;
  category: ActivityCategory | string;
  start_time?: string | null;
  end_time?: string | null;
  expected_duration_mins?: number | null;
  estimated_cost?: number | null;
  currency: string;
  booking_required: boolean;
  booking_status: string;
  reservation_reference?: string | null;
  transport_method?: string | null;
  travel_duration_mins?: number | null;
  notes?: string | null;
  website_url?: string | null;
  opening_hours?: string | null;
  opening_hours_source?: string | null;
  importance: "must_do" | "high" | "medium" | "optional";
  sort_order: number;
  personal_reminders?: string | null;
  weather_considerations?: string | null;
  what_to_carry?: string | null;
  what_to_wear?: string | null;
  nearby_alternatives?: string | null;
  status: "planned" | "completed" | "skipped" | "archived";
}

export interface TransportLeg {
  id: string;
  trip_id: string;
  day_id?: string | null;
  mode: "flight" | "shinkansen" | "local_train" | "metro" | "bus" | "airport_transfer";
  from_location: string;
  to_location: string;
  departure_station?: string | null;
  arrival_station?: string | null;
  line_name?: string | null;
  train_name?: string | null;
  train_number?: string | null;
  station_code?: string | null;
  departure_time?: string | null;
  arrival_time?: string | null;
  duration_mins?: number | null;
  transfers: number;
  fare: number;
  currency: string;
  platform_info?: string | null;
  seat_info?: string | null;
  reservation_status: string;
  reservation_reference?: string | null;
  booking_url?: string | null;
  transfer_notes?: string | null;
  source_url?: string | null;
  verification_status: VerificationStatus;
}

export interface DocumentChecklistItem {
  id: string;
  trip_id: string;
  category_name: string;
  traveller_id: string;
  title: string;
  requirement_level: "required" | "recommended" | "optional";
  status: DocumentStatus;
  due_date?: string | null;
  expiry_date?: string | null;
  source_url?: string | null;
  notes?: string | null;
  file_name?: string | null;
  file_size?: number | null;
  file_mime?: string | null;
  file_data_url?: string | null;
  storage_path?: string | null;
  updated_at: string;
}

export interface Booking {
  id: string;
  trip_id: string;
  title: string;
  category: string;
  provider?: string | null;
  booking_url?: string | null;
  booking_reference?: string | null;
  traveller_ids: string[];
  booking_date?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  location?: string | null;
  amount: number;
  currency: string;
  payment_status: "unpaid" | "partial" | "paid" | "refunded";
  cancellation_deadline?: string | null;
  refundability?: string | null;
  confirmation_status: BookingStatus;
  notes?: string | null;
  related_day_id?: string | null;
  attachment_name?: string | null;
  attachment_data_url?: string | null;
  offline_saved?: boolean;
}

export interface BudgetAllocation {
  id: string;
  trip_id: string;
  category: string;
  planned_amount: number;
  currency: string;
}

export interface ExpenseSplit {
  traveller_id: string;
  share_amount: number;
  is_settled: boolean;
}

export interface Expense {
  id: string;
  trip_id: string;
  description: string;
  category: string;
  amount: number;
  currency: string;
  inr_equivalent?: number | null;
  paid_by_traveller_id: string;
  split_type: "equal" | "custom" | "individual" | "unequal";
  splits?: ExpenseSplit[];
  expense_date: string;
  city?: string | null;
  itinerary_item_id?: string | null;
  is_confirmed_booking?: boolean;
  notes?: string | null;
}

export interface PackingList {
  id: string;
  trip_id: string;
  traveller_id?: string | null;
  bag_name: string;
  bag_type: "checked_suitcase" | "cabin_suitcase" | "personal_item" | "day_backpack" | "camera_bag" | "other";
  dimensions?: string | null;
  weight_limit_kg?: number | null;
  linked_booking_id?: string | null;
  notes?: string | null;
}

export interface PackingItem {
  id: string;
  trip_id: string;
  packing_list_id: string;
  traveller_id?: string | null;
  name: string;
  category: string;
  quantity: number;
  weight_grams: number;
  is_shared: boolean;
  is_packed: boolean;
  is_purchased: boolean;
  cost?: number | null;
  currency?: string;
  purchase_url?: string | null;
  notes?: string | null;
}

export interface ShoppingItem {
  id: string;
  trip_id: string;
  item_name: string;
  timing: "before_japan" | "in_japan";
  category: string;
  traveller_id?: string | null;
  priority: "high" | "medium" | "low";
  price_estimate: number;
  currency: string;
  purchase_location?: string | null;
  product_url?: string | null;
  shop_name?: string | null;
  place_id?: string | null;
  is_purchased: boolean;
  notes?: string | null;
}

export interface ConnectivityPlan {
  id: string;
  trip_id: string;
  provider: string;
  data_allowance: string;
  validity_days: number;
  price_inr?: number | null;
  price_jpy?: number | null;
  network_carrier?: string | null;
  hotspot_supported: boolean;
  coverage_info?: string | null;
  activation_method?: string | null;
  installation_method?: string | null;
  refund_conditions?: string | null;
  purchase_url?: string | null;
  supported_devices?: string | null;
  customer_support?: string | null;
  is_selected: boolean;
  last_verified_date?: string | null;
}

export interface AppInstallationItem {
  id: string;
  trip_id: string;
  app_name: string;
  category: string;
  ios_url?: string | null;
  android_url?: string | null;
  purpose: string;
  why_needed?: string | null;
  is_essential: boolean;
  account_setup_required: boolean;
  setup_notes?: string | null;
  traveller_progress: Record<string, "not_installed" | "installed" | "account_created" | "setup_completed" | "tested" | "not_needed">;
  last_verified_date?: string | null;
}

export interface NoteItem {
  id: string;
  trip_id: string;
  notebook: string;
  title: string;
  content: string;
  tags: string[];
  place_id?: string | null;
  updated_at: string;
}

export interface DiscussionComment {
  id: string;
  trip_id: string;
  author_name: string;
  body: string;
  created_at: string;
  linked_label?: string | null;
}

export interface DecisionItem {
  id: string;
  trip_id: string;
  decision_title: string;
  options: string;
  selected_option: string;
  status: "open" | "decided" | "reopened";
  notes?: string | null;
}

export interface PreparationTask {
  id: string;
  trip_id: string;
  title: string;
  phase_group: string;
  days_before_departure: number;
  assigned_traveller_id?: string | null;
  is_completed: boolean;
  is_repeatable?: boolean;
  notes?: string | null;
}

export interface GuideArticle {
  id: string;
  title: string;
  category: string;
  relevant_city: string;
  summary: string;
  content: string;
  source_links: { label: string; url: string }[];
  last_verified_date: string;
  important_warnings?: string | null;
}

export interface ActivityLog {
  id: string;
  actor_name: string;
  action: string;
  entity_type: string;
  entity_title: string;
  created_at: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  category: string;
  is_read: boolean;
  is_dismissed: boolean;
  action_url?: string;
  created_at: string;
}

export interface TripWorkspaceState {
  trip: Trip;
  travellers: Traveller[];
  places: Place[];
  days: TripDay[];
  itineraryItems: ItineraryItem[];
  transportLegs: TransportLeg[];
  documents: DocumentChecklistItem[];
  bookings: Booking[];
  budgets: BudgetAllocation[];
  expenses: Expense[];
  jpyToInrRate: number;
  jpyToInrSource: string;
  jpyToInrManual: boolean;
  jpyToInrUpdatedAt: string;
  packingLists: PackingList[];
  packingItems: PackingItem[];
  shoppingItems: ShoppingItem[];
  connectivityPlans: ConnectivityPlan[];
  apps: AppInstallationItem[];
  notes: NoteItem[];
  comments: DiscussionComment[];
  decisions: DecisionItem[];
  preparationTasks: PreparationTask[];
  guideArticles: GuideArticle[];
  activityLogs: ActivityLog[];
  notifications: AppNotification[];
  lastSyncedAt: string;
}
