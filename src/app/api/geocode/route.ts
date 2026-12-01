import { NextRequest, NextResponse } from "next/server";

// Enforces Nominatim's 1 request/second policy across the server process
let lastRequestTime = 0;
const memoryCache = new Map<string, { data: unknown; expiresAt: number }>();

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q || q.length < 2) {
    return NextResponse.json({ error: "Provide a search query of at least 2 characters." }, { status: 400 });
  }

  const cacheKey = q.toLowerCase();
  const cached = memoryCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json({ results: cached.data, cached: true, attribution: "© OpenStreetMap contributors" });
  }

  const now = Date.now();
  const waitMs = Math.max(0, 1050 - (now - lastRequestTime));
  if (waitMs > 0) {
    await new Promise((r) => setTimeout(r, waitMs));
  }
  lastRequestTime = Date.now();

  const nominatimBase = process.env.NEXT_PUBLIC_NOMINATIM_URL || "https://nominatim.openstreetmap.org";
  const userAgent = process.env.NOMINATIM_USER_AGENT || "JapanTogether/1.0";

  try {
    const url = `${nominatimBase}/search?format=jsonv2&q=${encodeURIComponent(q)}&countrycodes=jp&accept-language=en&limit=6`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": userAgent,
        Accept: "application/json",
      },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Geocoding service temporarily unavailable. Use manual coordinate entry.", results: [] },
        { status: 502 }
      );
    }

    const raw = (await res.json()) as Array<{
      display_name: string;
      lat: string;
      lon: string;
      osm_type?: string;
      osm_id?: number;
    }>;

    const results = raw.map((r) => {
      const lat = parseFloat(r.lat);
      const lon = parseFloat(r.lon);
      return {
        display_name: r.display_name,
        lat,
        lon,
        osm_type: r.osm_type,
        osm_id: r.osm_id ? String(r.osm_id) : undefined,
        osm_url: `https://www.openstreetmap.org/?mlat=${lat.toFixed(6)}&mlon=${lon.toFixed(6)}#map=16/${lat.toFixed(6)}/${lon.toFixed(6)}`,
      };
    });

    memoryCache.set(cacheKey, { data: results, expiresAt: Date.now() + 1000 * 60 * 60 * 24 });
    return NextResponse.json({ results, cached: false, attribution: "© OpenStreetMap contributors" });
  } catch {
    return NextResponse.json(
      { error: "Network unavailable for Nominatim search. Use manual coordinate entry.", results: [] },
      { status: 503 }
    );
  }
}
