"use client";

import React, { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import {
  Search,
  MapPin,
  ExternalLink,
  Navigation,
  Plus,
  Route,
  WifiOff,
  CalendarPlus,
  X,
} from "lucide-react";
import { useTrip } from "@/features/trips/trip-context";
import {
  PageHeader,
  SurfaceCard,
  SectionLabel,
  Button,
  Input,
  Select,
  Textarea,
} from "@/components/shared/ui-primitives";
import { VerificationBadge } from "@/components/shared/verification-badge";
import {
  buildOpenStreetMapUrl,
  buildOpenStreetMapDirectionsUrl,
  type GeocodedPlaceResult,
} from "@/lib/maps/osm";
import type { Place } from "@/types/trip";

const AtlasMap = dynamic(() => import("@/components/maps/atlas-map"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[540px] bg-[var(--surface-washi)] flex items-center justify-center text-xs text-[var(--ink-muted)]">
      Loading English-first OpenFreeMap vector atlas...
    </div>
  ),
});

const CITY_CENTERS: Record<string, { center: [number, number]; zoom: number }> = {
  All: { center: [35.3, 137.5], zoom: 5.5 },
  Tokyo: { center: [35.6812, 139.7671], zoom: 11.5 },
  Kyoto: { center: [35.0116, 135.7681], zoom: 12 },
  Osaka: { center: [34.6937, 135.5023], zoom: 12 },
  Nara: { center: [34.6851, 135.8048], zoom: 13 },
};

export default function InteractiveMapPage() {
  const { state, isOnline, addPlace, addItineraryItem } = useTrip();

  const [cityFilter, setCityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(state.places[0] ?? null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([35.6812, 139.7671]);
  const [mapZoom, setMapZoom] = useState<number>(11.5);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<GeocodedPlaceResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [showManualForm, setShowManualForm] = useState(false);
  const [manualName, setManualName] = useState("");
  const [manualCity, setManualCity] = useState("Tokyo");
  const [manualCategory, setManualCategory] = useState("Sightseeing");
  const [manualAddress, setManualAddress] = useState("");
  const [manualLat, setManualLat] = useState("");
  const [manualLon, setManualLon] = useState("");
  const [manualNotes, setManualNotes] = useState("");

  const [routeOriginId, setRouteOriginId] = useState<string>(state.places[0]?.id ?? "");
  const [routeDestId, setRouteDestId] = useState<string>(state.places[1]?.id ?? "");
  const [routeProfile, setRouteProfile] = useState<"foot" | "cycling" | "driving">("foot");
  const [routeGeometry, setRouteGeometry] = useState<[number, number][] | null>(null);
  const [routeInfo, setRouteInfo] = useState<{ distanceKm?: string; durationMin?: number; message?: string } | null>(null);

  const [targetDayId, setTargetDayId] = useState<string>(state.days[0]?.id ?? "day-1");
  const [showJapaneseName, setShowJapaneseName] = useState(false);

  const plannedPlaceIds = useMemo(
    () => new Set(state.itineraryItems.filter((i) => i.place_id && i.status === "planned").map((i) => i.place_id!)),
    [state.itineraryItems]
  );
  const completedPlaceIds = useMemo(
    () => new Set(state.itineraryItems.filter((i) => i.place_id && i.status === "completed").map((i) => i.place_id!)),
    [state.itineraryItems]
  );

  const filteredPlaces = useMemo(() => {
    return state.places.filter((p) => {
      if (cityFilter !== "All" && p.city !== cityFilter) return false;
      if (categoryFilter === "Cherry blossoms" && !p.is_cherry_blossom_spot && p.category !== "Cherry blossoms")
        return false;
      if (
        categoryFilter !== "All" &&
        categoryFilter !== "Cherry blossoms" &&
        !p.category.toLowerCase().includes(categoryFilter.toLowerCase())
      )
        return false;
      return true;
    });
  }, [state.places, cityFilter, categoryFilter]);

  const handleCitySelect = (city: string) => {
    setCityFilter(city);
    const preset = CITY_CENTERS[city] ?? CITY_CENTERS.All;
    setMapCenter(preset.center);
    setMapZoom(preset.zoom);
  };

  const handleExplicitSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setSearchError(null);
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(searchQuery.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setSearchError(data.error || "Search unavailable. Use manual coordinates.");
        setSearchResults([]);
      } else {
        setSearchResults(data.results || []);
      }
    } catch {
      setSearchError("Offline or network error. Enter coordinates manually.");
    } finally {
      setSearching(false);
    }
  };

  const handleSaveGeocodedPlace = (res: GeocodedPlaceResult) => {
    const shortName = res.display_name.split(",")[0].trim();
    const created = addPlace({
      name: shortName,
      address: res.display_name,
      city: cityFilter === "All" ? "Tokyo" : cityFilter,
      category: "Sightseeing",
      latitude: res.lat,
      longitude: res.lon,
      osm_url: res.osm_url,
      currency: "JPY",
      verification_status: "user_supplied",
    });
    setSelectedPlace(created);
    setMapCenter([created.latitude, created.longitude]);
    setMapZoom(14.5);
    setSearchResults([]);
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(manualLat);
    const lon = parseFloat(manualLon);
    if (!manualName.trim() || Number.isNaN(lat) || Number.isNaN(lon)) return;
    const created = addPlace({
      name: manualName.trim(),
      address: manualAddress.trim() || `${manualCity}, Japan`,
      city: manualCity,
      category: manualCategory,
      latitude: lat,
      longitude: lon,
      osm_url: buildOpenStreetMapUrl(lat, lon),
      personal_notes: manualNotes.trim() || undefined,
      currency: "JPY",
      verification_status: "user_supplied",
    });
    setSelectedPlace(created);
    setMapCenter([created.latitude, created.longitude]);
    setMapZoom(14.5);
    setManualName("");
    setManualAddress("");
    setManualLat("");
    setManualLon("");
    setManualNotes("");
    setShowManualForm(false);
  };

  const handleCalculateRoute = async () => {
    const origin = state.places.find((p) => p.id === routeOriginId);
    const dest = state.places.find((p) => p.id === routeDestId);
    if (!origin || !dest) return;

    try {
      const from = `${origin.longitude},${origin.latitude}`;
      const to = `${dest.longitude},${dest.latitude}`;
      const res = await fetch(`/api/route?from=${from}&to=${to}&profile=${routeProfile}`);
      const data = await res.json();
      if (data.available && data.geometry) {
        setRouteGeometry(data.geometry);
        setRouteInfo({
          distanceKm: (data.distanceMeters / 1000).toFixed(2),
          durationMin: Math.round(data.durationSeconds / 60),
        });
      } else {
        setRouteGeometry([
          [origin.latitude, origin.longitude],
          [dest.latitude, dest.longitude],
        ]);
        setRouteInfo({ message: data.fallbackMessage || "Showing straight-line reference." });
      }
      setMapCenter([origin.latitude, origin.longitude]);
      setMapZoom(13);
    } catch {
      setRouteGeometry([
        [origin.latitude, origin.longitude],
        [dest.latitude, dest.longitude],
      ]);
      setRouteInfo({ message: "Routing unavailable offline. Showing straight-line reference." });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="English-First Vector Atlas · OpenFreeMap"
        title="Interactive Japan Atlas"
        subtitle="Custom MapLibre GL vector atlas prioritising English labels, saved destinations, planned itinerary stops, and optional OSRM routing."
        actions={
          <Button variant="vermilion" onClick={() => setShowManualForm((p) => !p)}>
            <Plus className="w-4 h-4" /> Add Place Manually
          </Button>
        }
      />

      {/* Manual Place Entry Form */}
      {showManualForm && (
        <SurfaceCard className="p-5">
          <div className="flex items-center justify-between mb-3">
            <SectionLabel>Manual Location Entry (Works Offline)</SectionLabel>
            <button onClick={() => setShowManualForm(false)} className="cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <form onSubmit={handleManualAdd} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <Input
              required
              placeholder="Place name"
              value={manualName}
              onChange={(e) => setManualName(e.target.value)}
            />
            <Select value={manualCity} onChange={(e) => setManualCity(e.target.value)}>
              <option value="Tokyo">Tokyo</option>
              <option value="Kyoto">Kyoto</option>
              <option value="Osaka">Osaka</option>
              <option value="Nara">Nara</option>
              <option value="Other">Other</option>
            </Select>
            <Select value={manualCategory} onChange={(e) => setManualCategory(e.target.value)}>
              <option value="Sightseeing">Sightseeing</option>
              <option value="Food">Food</option>
              <option value="Accommodation">Accommodation / Hotel</option>
              <option value="Train station">Train / Metro Station</option>
              <option value="Shopping">Shopping</option>
              <option value="Cherry blossoms">Cherry Blossoms</option>
              <option value="Emergency">Emergency Services</option>
            </Select>
            <Input
              placeholder="Address"
              value={manualAddress}
              onChange={(e) => setManualAddress(e.target.value)}
            />
            <Input
              required
              type="number"
              step="any"
              placeholder="Latitude (e.g., 35.6812)"
              value={manualLat}
              onChange={(e) => setManualLat(e.target.value)}
            />
            <Input
              required
              type="number"
              step="any"
              placeholder="Longitude (e.g., 139.7671)"
              value={manualLon}
              onChange={(e) => setManualLon(e.target.value)}
            />
            <Textarea
              className="sm:col-span-2 lg:col-span-3"
              rows={2}
              placeholder="Personal notes..."
              value={manualNotes}
              onChange={(e) => setManualNotes(e.target.value)}
            />
            <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowManualForm(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Save Location
              </Button>
            </div>
          </form>
        </SurfaceCard>
      )}

      {/* Full-Bleed Atlas Canvas + Floating Controls + Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 relative rounded-md overflow-hidden border border-[var(--border-soft)] bg-[var(--surface-washi)] min-h-[540px]">
          {/* Floating Editorial Filter & Search Bar */}
          <div className="absolute top-3 left-3 right-3 z-10 flex flex-col gap-2 pointer-events-none">
            <div className="flex flex-wrap items-center justify-between gap-2 pointer-events-auto bg-[var(--surface-paper)]/92 backdrop-blur border border-[var(--border-soft)] rounded-md p-2 shadow-sm">
              <div className="flex flex-wrap gap-1">
                {["All", "Tokyo", "Kyoto", "Osaka", "Nara"].map((c) => (
                  <Button
                    key={c}
                    size="sm"
                    variant={cityFilter === c ? "primary" : "ghost"}
                    onClick={() => handleCitySelect(c)}
                    className="min-h-[30px] px-2.5"
                  >
                    {c}
                  </Button>
                ))}
              </div>
              <Select
                aria-label="Category filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-40 min-h-[30px] py-1 text-xs"
              >
                <option value="All">All Categories</option>
                <option value="Sightseeing">Sightseeing</option>
                <option value="Food">Food</option>
                <option value="Gaming">Gaming & Tech</option>
                <option value="Shopping">Shopping</option>
                <option value="Cherry blossoms">Cherry Blossoms</option>
                <option value="Theme parks">Theme Parks</option>
                <option value="Cultural">Cultural</option>
              </Select>
            </div>

            <form
              onSubmit={handleExplicitSearch}
              className="pointer-events-auto flex gap-1.5 bg-[var(--surface-paper)]/92 backdrop-blur border border-[var(--border-soft)] rounded-md p-1.5 shadow-sm"
            >
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Japan place in English (Nominatim explicit search)..."
                className="border-0 bg-transparent min-h-[32px] py-1 text-xs"
              />
              <Button type="submit" size="sm" disabled={searching || !isOnline} className="shrink-0 min-h-[32px]">
                <Search className="w-3.5 h-3.5" /> {searching ? "..." : "Search"}
              </Button>
            </form>

            {searchError && (
              <div className="pointer-events-auto p-2 rounded bg-[var(--surface-paper)] border border-[var(--vermilion)] text-xs text-[var(--vermilion)]">
                {searchError}
              </div>
            )}

            {searchResults.length > 0 && (
              <div className="pointer-events-auto bg-[var(--surface-paper)] border border-[var(--border-soft)] rounded-md p-2 space-y-1.5 shadow-lg max-h-56 overflow-y-auto">
                <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)] px-1">
                  <span>Nominatim Results (English-first)</span>
                  <button onClick={() => setSearchResults([])} className="underline cursor-pointer">
                    Clear
                  </button>
                </div>
                {searchResults.map((r, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-2 p-2 rounded bg-[var(--bg-ivory)] text-xs"
                  >
                    <span className="truncate">{r.display_name}</span>
                    <Button size="sm" variant="vermilion" onClick={() => handleSaveGeocodedPlace(r)}>
                      Save
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {!isOnline ? (
            <div className="h-full min-h-[540px] flex flex-col items-center justify-center p-6 text-center space-y-2">
              <WifiOff className="w-6 h-6 text-[var(--vermilion)]" />
              <div className="font-medium text-sm">Offline Atlas Mode</div>
              <p className="text-xs text-[var(--ink-muted)] max-w-md">
                Vector map tiles require an internet connection. All saved location names, addresses, and
                coordinates remain available in the index below.
              </p>
            </div>
          ) : (
            <AtlasMap
              places={filteredPlaces}
              plannedPlaceIds={plannedPlaceIds}
              completedPlaceIds={completedPlaceIds}
              selectedPlaceId={selectedPlace?.id ?? null}
              onSelectPlace={(p) => {
                setSelectedPlace(p);
                setMapCenter([p.latitude, p.longitude]);
                setMapZoom(14);
              }}
              center={mapCenter}
              zoom={mapZoom}
              routeGeometry={routeGeometry}
            />
          )}

          {/* Floating Legend */}
          <div className="hidden sm:flex items-center gap-3 absolute bottom-9 left-3 z-10 px-3 py-1.5 rounded bg-[var(--surface-paper)]/90 backdrop-blur border border-[var(--border-soft)] text-[11px]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--indigo-deep)]" /> Planned
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--moss)]" /> Visited
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full border border-dashed border-[var(--ink-black)] bg-[var(--vermilion)]" /> Saved
            </span>
          </div>
        </div>

        {/* Right Dossier Panel */}
        <div className="lg:col-span-4 space-y-4">
          <SurfaceCard className="p-5">
            <SectionLabel className="mb-2">Place Dossier</SectionLabel>
            {selectedPlace ? (
              <div className="space-y-3">
                <div>
                  <h2 className="font-serif text-2xl leading-tight">{selectedPlace.name}</h2>
                  {selectedPlace.japanese_name && (
                    <div className="mt-1">
                      <button
                        type="button"
                        onClick={() => setShowJapaneseName((p) => !p)}
                        className="text-[11px] text-[var(--indigo-deep)] hover:underline cursor-pointer"
                      >
                        {showJapaneseName ? "Hide Japanese name" : "Show Japanese name"}
                      </button>
                      {showJapaneseName && (
                        <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                          {selectedPlace.japanese_name}
                        </p>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 text-[11px] rounded bg-[var(--surface-muted)]">
                    {selectedPlace.city} · {selectedPlace.category}
                  </span>
                  <VerificationBadge status={selectedPlace.verification_status} />
                </div>
                <p className="text-xs text-[var(--ink-muted)]">{selectedPlace.address}</p>
                <p className="text-xs font-mono tnum text-[var(--ink-muted)]">
                  {selectedPlace.latitude.toFixed(5)}, {selectedPlace.longitude.toFixed(5)}
                </p>
                {selectedPlace.description && (
                  <p className="text-xs leading-relaxed">{selectedPlace.description}</p>
                )}

                <div className="pt-3 border-t border-[var(--border-soft)] space-y-2.5">
                  <div className="flex gap-2">
                    <Select
                      value={targetDayId}
                      onChange={(e) => setTargetDayId(e.target.value)}
                      className="text-xs min-h-[36px]"
                    >
                      {state.days.map((d) => (
                        <option key={d.id} value={d.id}>
                          Day {d.day_number}: {d.city}
                        </option>
                      ))}
                    </Select>
                    <Button
                      size="sm"
                      variant="vermilion"
                      onClick={() => {
                        addItineraryItem({
                          day_id: targetDayId,
                          place_id: selectedPlace.id,
                          title: selectedPlace.name,
                          place_name: selectedPlace.name,
                          address: selectedPlace.address,
                          latitude: selectedPlace.latitude,
                          longitude: selectedPlace.longitude,
                          osm_url:
                            selectedPlace.osm_url ||
                            buildOpenStreetMapUrl(selectedPlace.latitude, selectedPlace.longitude),
                          category: selectedPlace.category,
                          expected_duration_mins: selectedPlace.expected_duration_mins ?? 90,
                          estimated_cost: selectedPlace.estimated_cost ?? 0,
                          currency: "JPY",
                          booking_required: false,
                          booking_status: "not_required",
                          importance: "medium",
                          sort_order: 99,
                          status: "planned",
                        });
                      }}
                    >
                      <CalendarPlus className="w-3.5 h-3.5" /> Add
                    </Button>
                  </div>

                  <a
                    href={
                      selectedPlace.osm_url ||
                      buildOpenStreetMapUrl(selectedPlace.latitude, selectedPlace.longitude)
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--indigo-deep)] hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> View on OpenStreetMap
                  </a>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[var(--ink-muted)]">Select a marker on the atlas to inspect details.</p>
            )}
          </SurfaceCard>

          <SurfaceCard className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <SectionLabel>Route & Distance (OSRM)</SectionLabel>
              <Route className="w-4 h-4 text-[var(--indigo-deep)]" />
            </div>
            <Select value={routeOriginId} onChange={(e) => setRouteOriginId(e.target.value)} className="text-xs">
              {state.places.map((p) => (
                <option key={p.id} value={p.id}>
                  From: {p.name}
                </option>
              ))}
            </Select>
            <Select value={routeDestId} onChange={(e) => setRouteDestId(e.target.value)} className="text-xs">
              {state.places.map((p) => (
                <option key={p.id} value={p.id}>
                  To: {p.name}
                </option>
              ))}
            </Select>
            <div className="flex gap-2">
              <Select
                value={routeProfile}
                onChange={(e) => setRouteProfile(e.target.value as typeof routeProfile)}
                className="text-xs"
              >
                <option value="foot">Walking</option>
                <option value="cycling">Cycling</option>
                <option value="driving">Driving</option>
              </Select>
              <Button size="sm" onClick={handleCalculateRoute} className="shrink-0">
                <Navigation className="w-3.5 h-3.5" /> Route
              </Button>
            </div>
            {routeInfo && (
              <div className="p-2.5 rounded bg-[var(--bg-ivory)] border border-[var(--border-soft)] text-xs tnum">
                {routeInfo.distanceKm ? (
                  <div>
                    Approx. <strong>{routeInfo.distanceKm} km</strong> ·{" "}
                    <strong>{routeInfo.durationMin} min</strong> ({routeProfile})
                  </div>
                ) : (
                  <div className="text-[var(--ink-muted)]">{routeInfo.message}</div>
                )}
                {(() => {
                  const o = state.places.find((p) => p.id === routeOriginId);
                  const d = state.places.find((p) => p.id === routeDestId);
                  if (!o || !d) return null;
                  return (
                    <a
                      href={buildOpenStreetMapDirectionsUrl(o.latitude, o.longitude, d.latitude, d.longitude)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block mt-1 text-[var(--indigo-deep)] underline"
                    >
                      Open external OSM directions ↗
                    </a>
                  );
                })()}
              </div>
            )}
          </SurfaceCard>
        </div>
      </div>

      {/* Ruled Atlas Directory (Offline Ready) */}
      <div className="pt-2">
        <SectionLabel className="mb-3">
          Saved Atlas Directory ({filteredPlaces.length}) — Offline Coordinates
        </SectionLabel>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 divide-y sm:divide-y-0 border-t border-[var(--border-soft)]">
          {filteredPlaces.map((place) => (
            <button
              key={place.id}
              onClick={() => {
                setSelectedPlace(place);
                setMapCenter([place.latitude, place.longitude]);
                setMapZoom(14.5);
              }}
              className="text-left py-3 border-b border-[var(--border-soft)] hover:bg-[var(--surface-washi)]/60 px-2 transition-colors cursor-pointer flex items-start justify-between gap-2"
            >
              <div>
                <div className="font-medium text-sm">{place.name}</div>
                <div className="text-xs text-[var(--ink-muted)] mt-0.5">
                  {place.city} · {place.category}
                </div>
                <div className="text-[11px] font-mono tnum text-[var(--ink-muted)] mt-0.5">
                  {place.latitude.toFixed(4)}, {place.longitude.toFixed(4)}
                </div>
              </div>
              <MapPin className="w-3.5 h-3.5 text-[var(--vermilion)] shrink-0 mt-1" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
