import { NextResponse } from "next/server";

const OPENFREEMAP_POSITRON_STYLE = "https://tiles.openfreemap.org/styles/positron";

let cachedStyle: unknown = null;
let cachedAt = 0;

export async function GET() {
  if (cachedStyle && Date.now() - cachedAt < 1000 * 60 * 60 * 12) {
    return NextResponse.json(cachedStyle);
  }

  try {
    const res = await fetch(OPENFREEMAP_POSITRON_STYLE, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      throw new Error(`OpenFreeMap style HTTP ${res.status}`);
    }

    const style = (await res.json()) as {
      layers?: Array<{
        id: string;
        type: string;
        layout?: Record<string, unknown>;
        paint?: Record<string, unknown>;
      }>;
      [key: string]: unknown;
    };

    if (Array.isArray(style.layers)) {
      for (const layer of style.layers) {
        // Strict English-first policy: ONLY name:en or name:latin. Never fall back to raw local `name` or deprecated `name_en`.
        if (layer.type === "symbol" && layer.layout && layer.layout["text-field"]) {
          layer.layout["text-field"] = [
            "coalesce",
            ["get", "name:en"],
            ["get", "name:latin"],
          ];
        }

        // Restrained Japanese atlas palette
        if (layer.id === "background" && layer.paint) {
          layer.paint["background-color"] = "#F6F3EC";
        }
        if (layer.id === "water" && layer.paint) {
          layer.paint["fill-color"] = "#DCE4EC";
        }
        if (layer.id === "park" && layer.paint) {
          layer.paint["fill-color"] = "#E6ECE2";
        }
      }
    }

    cachedStyle = style;
    cachedAt = Date.now();
    return NextResponse.json(style);
  } catch {
    return NextResponse.json(
      { error: "Unable to load OpenFreeMap style" },
      { status: 503 }
    );
  }
}
