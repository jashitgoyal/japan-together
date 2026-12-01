"use client";

import React, { useState } from "react";
import { CloudSun, Flower2, ExternalLink, RefreshCw } from "lucide-react";
import { useTrip } from "@/features/trips/trip-context";
import {
  PageHeader,
  SurfaceCard,
  SectionLabel,
  Button,
} from "@/components/shared/ui-primitives";
import { VerificationBadge } from "@/components/shared/verification-badge";

const MARCH_CLIMATE_NORMALS = [
  {
    city: "Tokyo",
    lat: 35.68,
    lon: 139.77,
    dayAvg: "13°C – 15°C",
    nightAvg: "5°C – 7°C",
    rain: "Moderate early-spring rain (~100–120 mm)",
    clothing: "Layered T-shirt, light sweater/hoodie, windproof jacket",
  },
  {
    city: "Kyoto",
    lat: 35.01,
    lon: 135.77,
    dayAvg: "12°C – 14°C",
    nightAvg: "3°C – 6°C",
    rain: "Cooler mornings in basin; occasional rain",
    clothing: "Warm mid-layer for early-morning shrine visits + outer jacket",
  },
  {
    city: "Osaka",
    lat: 34.69,
    lon: 135.5,
    dayAvg: "13°C – 15°C",
    nightAvg: "5°C – 7°C",
    rain: "Similar to Kyoto, slightly milder evenings",
    clothing: "Light layers, comfortable walking shoes, compact umbrella",
  },
  {
    city: "Nara",
    lat: 34.68,
    lon: 135.8,
    dayAvg: "12°C – 14°C",
    nightAvg: "3°C – 5°C",
    rain: "Breezy open parklands",
    clothing: "Light scarf or windbreaker for park walks",
  },
];

export default function WeatherPage() {
  const { state } = useTrip();
  const [liveWeather, setLiveWeather] = useState<Record<string, { temp: number; time: string }>>({});
  const [loadingWeather, setLoadingWeather] = useState(false);

  const fetchCurrentConditions = async () => {
    setLoadingWeather(true);
    try {
      const base = process.env.NEXT_PUBLIC_WEATHER_API_URL || "https://api.open-meteo.com/v1";
      const updates: Record<string, { temp: number; time: string }> = {};
      for (const c of MARCH_CLIMATE_NORMALS) {
        const res = await fetch(`${base}/forecast?latitude=${c.lat}&longitude=${c.lon}&current_weather=true`);
        if (res.ok) {
          const data = await res.json();
          if (data.current_weather) {
            updates[c.city] = {
              temp: data.current_weather.temperature,
              time: data.current_weather.time,
            };
          }
        }
      }
      setLiveWeather(updates);
    } finally {
      setLoadingWeather(false);
    }
  };

  const sakuraSpots = state.places.filter((p) => p.is_cherry_blossom_spot || p.category === "Cherry blossoms");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Climate & Sakura Research"
        title="Weather & Cherry Blossom Centre"
        subtitle="Clearly separates historical JMA March climate normals from live forecasts and unverified 2027 sakura predictions."
        actions={
          <Button variant="outline" onClick={fetchCurrentConditions} disabled={loadingWeather}>
            <RefreshCw className="w-4 h-4" /> {loadingWeather ? "Checking..." : "Check Current Conditions"}
          </Button>
        }
      />

      {/* Historical March Climate Normals */}
      <SurfaceCard className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CloudSun className="w-4 h-4 text-[var(--indigo-deep)]" />
            <SectionLabel>Historical March Climate Expectations (Not a 2027 Forecast)</SectionLabel>
          </div>
          <VerificationBadge status="seasonal_estimate" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 border-t border-[var(--border-soft)] pt-4">
          {MARCH_CLIMATE_NORMALS.map((c) => (
            <div key={c.city} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xl">{c.city}</h3>
                {liveWeather[c.city] && (
                  <span className="text-xs font-medium tnum px-2 py-0.5 rounded bg-[var(--indigo-deep)] text-white">
                    Now: {liveWeather[c.city].temp}°C
                  </span>
                )}
              </div>
              {/* Visual Temperature Band */}
              <div className="space-y-1 tnum">
                <div className="flex justify-between text-[11px] text-[var(--ink-muted)]">
                  <span>Night {c.nightAvg}</span>
                  <span>Day {c.dayAvg}</span>
                </div>
                <div className="h-2 rounded-full bg-[var(--surface-muted)] overflow-hidden relative">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[var(--indigo-deep)] via-[var(--moss)] to-[var(--vermilion)]"
                    style={{ width: "68%", marginLeft: "14%" }}
                  />
                </div>
              </div>
              <p className="text-xs text-[var(--ink-muted)]">{c.rain}</p>
              <p className="text-xs text-[var(--ink-muted)]">
                <strong className="text-[var(--ink-black)]">Pack:</strong> {c.clothing}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 text-xs text-[var(--ink-muted)] pt-2 border-t border-[var(--border-soft)]">
          <span>Authoritative sources:</span>
          <a
            href="https://www.data.jma.go.jp/stats/data/en/normal/normal.html"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--indigo-deep)] hover:underline inline-flex items-center gap-1"
          >
            Japan Meteorological Agency Normals <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href="https://www.japan.travel/en/guide/march/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--indigo-deep)] hover:underline inline-flex items-center gap-1"
          >
            JNTO March Guide <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </SurfaceCard>

      {/* Cherry Blossom Tracker & Fallback Planner */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SurfaceCard className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flower2 className="w-4 h-4 text-[var(--vermilion)]" />
              <SectionLabel>2027 Sakura Forecast Status</SectionLabel>
            </div>
            <VerificationBadge status="forecast_unavailable" />
          </div>
          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
            Official 2027 cherry blossom first-bloom and full-bloom forecasts are typically published from
            January–March 2027 by Japanese meteorological agencies. Late March (15–30 March) historically overlaps
            with early-to-peak bloom windows in Tokyo, Kyoto, and Osaka, but timing varies every year.
          </p>
          <SectionLabel className="pt-2">Saved Blossom Viewing Spots ({sakuraSpots.length})</SectionLabel>
          <div className="space-y-2">
            {sakuraSpots.map((spot) => (
              <div key={spot.id} className="p-2.5 rounded bg-[var(--bg-ivory)] border border-[var(--border-soft)] text-xs">
                <div className="font-medium">{spot.name} ({spot.city})</div>
                <div className="text-[var(--ink-muted)]">{spot.description}</div>
              </div>
            ))}
          </div>
        </SurfaceCard>

        <SurfaceCard className="p-5 space-y-3">
          <SectionLabel>Sakura Fallback Planner (If Bloom Is Early or Late)</SectionLabel>
          <ul className="space-y-2 text-xs text-[var(--ink-muted)] list-disc pl-4">
            <li>
              <strong className="text-[var(--ink-black)]">Early-blooming varieties:</strong> Kawazu-zakura or Shinjuku Gyoen early cultivars if main Somei-Yoshino trees are not yet open.
            </li>
            <li>
              <strong className="text-[var(--ink-black)]">Plum blossoms & camellias:</strong> Traditional Kyoto temple gardens (Kitano Tenmangu, Imperial Palace Park) often feature late-winter/early-spring blooms.
            </li>
            <li>
              <strong className="text-[var(--ink-black)]">Rainy-day / indoor alternatives:</strong> Tokyo museums in Ueno Park, Akihabara/Den Den Town arcades, Nishiki & Kuromon covered markets, Ginza department stores.
            </li>
          </ul>
        </SurfaceCard>
      </div>
    </div>
  );
}
