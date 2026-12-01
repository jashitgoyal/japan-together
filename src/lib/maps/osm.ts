export const OSM_TILE_URL =
  process.env.NEXT_PUBLIC_OSM_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

export const OSM_ATTRIBUTION =
  process.env.NEXT_PUBLIC_OSM_ATTRIBUTION || "© OpenStreetMap contributors";

export function buildOpenStreetMapUrl(lat: number, lon: number, zoom = 16): string {
  return `https://www.openstreetmap.org/?mlat=${lat.toFixed(6)}&mlon=${lon.toFixed(6)}#map=${zoom}/${lat.toFixed(6)}/${lon.toFixed(6)}`;
}

export function buildOpenStreetMapDirectionsUrl(
  fromLat: number,
  fromLon: number,
  toLat: number,
  toLon: number,
  engine: "fossgis_osrm_foot" | "fossgis_osrm_car" = "fossgis_osrm_foot"
): string {
  return `https://www.openstreetmap.org/directions?engine=${engine}&route=${fromLat.toFixed(5)}%2C${fromLon.toFixed(5)}%3B${toLat.toFixed(5)}%2C${toLon.toFixed(5)}`;
}

export interface GeocodedPlaceResult {
  display_name: string;
  lat: number;
  lon: number;
  osm_type?: string;
  osm_id?: string;
  osm_url: string;
}

export interface RouteCalculationResult {
  available: boolean;
  distanceMeters?: number;
  durationSeconds?: number;
  geometry?: [number, number][];
  fallbackMessage?: string;
}
