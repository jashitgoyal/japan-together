"use client";

import React, { useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { JAPAN_IMAGERY } from "@/lib/imagery";

export function DestinationCarousel({
  onSelectCity,
}: {
  onSelectCity?: (city: string) => void;
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: "start", loop: false });

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const destinations = Object.values(JAPAN_IMAGERY);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--vermilion)]">
            Route Plates
          </p>
          <h2 className="font-serif text-xl sm:text-2xl">Destinations on Your Atlas</h2>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={scrollPrev}
            aria-label="Previous destination"
            className="p-2 rounded border border-[var(--border-soft)] bg-[var(--surface-paper)] hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={scrollNext}
            aria-label="Next destination"
            className="p-2 rounded border border-[var(--border-soft)] bg-[var(--surface-paper)] hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex gap-4">
          {destinations.map((dest) => (
            <div
              key={dest.city}
              onClick={() => onSelectCity?.(dest.city)}
              className="flex-[0_0_82%] sm:flex-[0_0_46%] lg:flex-[0_0_31%] min-w-0 group cursor-pointer"
            >
              <div className="relative aspect-[16/10] rounded-md overflow-hidden border border-[var(--border-soft)] bg-[var(--surface-muted)]">
                <img
                  src={dest.src}
                  alt={dest.alt}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                  <div className="flex items-center gap-1 text-[11px] uppercase tracking-wider opacity-85">
                    <MapPin className="w-3 h-3" /> Japan
                  </div>
                  <div className="font-serif text-xl leading-tight">{dest.city}</div>
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-[var(--ink-muted)]">
                <span className="truncate">{dest.caption}</span>
                <a
                  href={dest.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-[10px] underline shrink-0 ml-2"
                >
                  {dest.credit}
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
