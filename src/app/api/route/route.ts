import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const from = req.nextUrl.searchParams.get("from");
  const to = req.nextUrl.searchParams.get("to");
  const profile = req.nextUrl.searchParams.get("profile") || "foot";

  if (!from || !to) {
    return NextResponse.json({ available: false, fallbackMessage: "Missing origin or destination." }, { status: 400 });
  }

  const osrmBase = process.env.NEXT_PUBLIC_OSRM_URL || "https://router.project-osrm.org";
  const validProfile = profile === "driving" ? "driving" : profile === "cycling" ? "cycling" : "foot";

  try {
    const url = `${osrmBase}/route/v1/${validProfile}/${from};${to}?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) {
      return NextResponse.json({
        available: false,
        fallbackMessage: "OSRM routing service did not respond. Showing straight-line reference and external OSM link.",
      });
    }
    const data = await res.json();
    const route = data.routes?.[0];
    if (!route) {
      return NextResponse.json({
        available: false,
        fallbackMessage: "No route returned by OSRM. Use manual route notes or external transit planner.",
      });
    }
    const coords = (route.geometry?.coordinates || []).map(([lon, lat]: [number, number]) => [lat, lon]);
    return NextResponse.json({
      available: true,
      distanceMeters: route.distance,
      durationSeconds: route.duration,
      geometry: coords,
    });
  } catch {
    return NextResponse.json({
      available: false,
      fallbackMessage: "OSRM routing unavailable offline or timed out. Use external OpenStreetMap directions.",
    });
  }
}
