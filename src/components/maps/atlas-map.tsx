"use client";

import React, { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Place } from "@/types/trip";

export type PlaceStatusKind = "planned" | "completed" | "saved";

function getCategoryColor(category: string, statusKind: PlaceStatusKind): string {
  if (statusKind === "completed") return "#6E7F5C"; // Moss
  const c = category.toLowerCase();
  if (c.includes("food") || c.includes("restaurant")) return "#D34632"; // Vermilion
  if (c.includes("cherry") || c.includes("sakura")) return "#D47D8B"; // Sakura
  if (c.includes("hotel") || c.includes("accommodation")) return "#243856"; // Deep Indigo
  if (c.includes("train") || c.includes("station") || c.includes("transport")) return "#1D201E"; // Ink
  if (c.includes("shopping") || c.includes("gaming")) return "#8A6D3B"; // Ochre
  if (c.includes("emergency")) return "#B91C1C";
  return statusKind === "planned" ? "#243856" : "#6E7F5C";
}

export default function AtlasMap({
  places,
  plannedPlaceIds,
  completedPlaceIds,
  selectedPlaceId,
  onSelectPlace,
  center,
  zoom,
  routeGeometry,
}: {
  places: Place[];
  plannedPlaceIds: Set<string>;
  completedPlaceIds: Set<string>;
  selectedPlaceId: string | null;
  onSelectPlace: (place: Place) => void;
  center: [number, number];
  zoom: number;
  routeGeometry?: [number, number][] | null;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  // Initialize MapLibre GL with English-first OpenFreeMap style
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs");

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: "/api/map-style",
      center: [center[1], center[0]], // [lon, lat]
      zoom,
      attributionControl: false,
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
    map.addControl(
      new maplibregl.AttributionControl({
        compact: true,
        customAttribution: "© OpenStreetMap contributors · OpenFreeMap",
      }),
      "bottom-left"
    );

    mapRef.current = map;
    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fly to center/zoom changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo({ center: [center[1], center[0]], zoom, duration: 650 });
  }, [center, zoom]);

  // Sync markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    for (const place of places) {
      const statusKind: PlaceStatusKind = completedPlaceIds.has(place.id)
        ? "completed"
        : plannedPlaceIds.has(place.id)
        ? "planned"
        : "saved";

      const isSelected = place.id === selectedPlaceId;
      const color = getCategoryColor(place.category, statusKind);

      const el = document.createElement("button");
      el.type = "button";
      el.setAttribute("aria-label", `${place.name} (${place.city})`);
      el.style.width = isSelected ? "22px" : "16px";
      el.style.height = isSelected ? "22px" : "16px";
      el.style.borderRadius = "9999px";
      el.style.backgroundColor = color;
      el.style.border = statusKind === "planned" ? "2.5px solid #FCFBF8" : "2px dashed #FCFBF8";
      el.style.boxShadow = isSelected
        ? "0 0 0 3px rgba(211, 70, 50, 0.35), 0 3px 10px rgba(0,0,0,0.35)"
        : "0 2px 6px rgba(0,0,0,0.3)";
      el.style.cursor = "pointer";
      el.style.transition = "transform 0.15s ease";

      el.addEventListener("click", (e) => {
        e.stopPropagation();
        onSelectPlace(place);
      });

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([place.longitude, place.latitude])
        .addTo(map);

      markersRef.current.push(marker);
    }
  }, [places, plannedPlaceIds, completedPlaceIds, selectedPlaceId, onSelectPlace]);

  // Sync OSRM route line
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const updateRouteLayer = () => {
      if (map.getLayer("jt-route-line")) map.removeLayer("jt-route-line");
      if (map.getSource("jt-route")) map.removeSource("jt-route");

      if (!routeGeometry || routeGeometry.length < 2) return;

      map.addSource("jt-route", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: {
            type: "LineString",
            coordinates: routeGeometry.map(([lat, lon]) => [lon, lat]),
          },
        },
      });

      map.addLayer({
        id: "jt-route-line",
        type: "line",
        source: "jt-route",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#243856",
          "line-width": 3.5,
          "line-opacity": 0.85,
        },
      });
    };

    if (map.isStyleLoaded()) {
      updateRouteLayer();
    } else {
      map.once("load", updateRouteLayer);
    }
  }, [routeGeometry]);

  return <div ref={containerRef} className="w-full h-full min-h-[540px]" />;
}
