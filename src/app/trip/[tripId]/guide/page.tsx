"use client";

import React, { useState } from "react";
import { Search, ExternalLink, AlertTriangle, X, ArrowRight } from "lucide-react";
import { useTrip } from "@/features/trips/trip-context";
import {
  PageHeader,
  SectionLabel,
  Input,
  Button,
} from "@/components/shared/ui-primitives";
import { JAPAN_IMAGERY } from "@/lib/imagery";
import type { GuideArticle } from "@/types/trip";

export default function GuidePage() {
  const { state } = useTrip();
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [readerArticle, setReaderArticle] = useState<GuideArticle | null>(null);

  const categories = ["All", ...Array.from(new Set(state.guideArticles.map((a) => a.category)))];

  const filtered = state.guideArticles.filter((a) => {
    if (categoryFilter !== "All" && a.category !== categoryFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      a.title.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q) ||
      a.content.toLowerCase().includes(q)
    );
  });

  const leadArticle = filtered[0];
  const secondaryArticles = filtered.slice(1, 3);
  const restArticles = filtered.slice(3);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Travel Handbook"
        title="Japan Practical Guide"
        subtitle="Editorial handbook pairing practical travel essentials with verified official Japanese government and rail sources."
      />

      {/* Featured Editorial Story */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pb-6 border-b border-[var(--border-soft)]">
        <div className="lg:col-span-7 aspect-[16/9] rounded-md overflow-hidden border border-[var(--border-soft)]">
          <img
            src={JAPAN_IMAGERY.Kyoto.src}
            alt={JAPAN_IMAGERY.Kyoto.alt}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-5 space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--vermilion)]">
            THE FIRST-TIMER&apos;S GUIDE
          </p>
          <h2 className="font-serif text-3xl leading-tight">
            Getting around Japan without getting lost
          </h2>
          <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
            From Visit Japan Web airport QR codes and IC cards to Shinkansen oversized luggage reservations, keep every essential rule verified before departure.
          </p>
          {leadArticle && (
            <Button variant="primary" onClick={() => setReaderArticle(leadArticle)}>
              Read guide <ArrowRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </section>

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-3" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search handbook..."
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <Button
              key={cat}
              size="sm"
              variant={categoryFilter === cat ? "primary" : "ghost"}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      {/* Asymmetric Editorial Index */}
      {leadArticle && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div
            onClick={() => setReaderArticle(leadArticle)}
            className="lg:col-span-7 p-6 rounded-md washi-band border border-[var(--border-soft)] cursor-pointer hover:border-[var(--indigo-deep)] transition-colors space-y-3"
          >
            <SectionLabel>{leadArticle.category} · {leadArticle.relevant_city}</SectionLabel>
            <h3 className="font-serif text-2xl sm:text-3xl">{leadArticle.title}</h3>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">{leadArticle.summary}</p>
            <div className="text-xs font-medium text-[var(--indigo-deep)] pt-2">Read full article →</div>
          </div>

          <div className="lg:col-span-5 divide-y divide-[var(--border-soft)] border-t border-b border-[var(--border-soft)]">
            {secondaryArticles.map((art) => (
              <div
                key={art.id}
                onClick={() => setReaderArticle(art)}
                className="py-4 cursor-pointer hover:bg-[var(--surface-washi)]/50 px-2 transition-colors space-y-1"
              >
                <SectionLabel>{art.category}</SectionLabel>
                <h3 className="font-serif text-xl">{art.title}</h3>
                <p className="text-xs text-[var(--ink-muted)]">{art.summary}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {restArticles.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          {restArticles.map((art) => (
            <div
              key={art.id}
              onClick={() => setReaderArticle(art)}
              className="py-4 border-t border-[var(--border-soft)] cursor-pointer hover:border-[var(--indigo-deep)] space-y-1.5"
            >
              <SectionLabel>{art.category}</SectionLabel>
              <h3 className="font-serif text-xl">{art.title}</h3>
              <p className="text-xs text-[var(--ink-muted)]">{art.summary}</p>
            </div>
          ))}
        </div>
      )}

      {/* Article Reader Drawer */}
      {readerArticle && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-end">
          <div className="w-full max-w-xl bg-[var(--surface-paper)] h-full p-6 sm:p-8 overflow-y-auto space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--border-soft)]">
              <div>
                <SectionLabel>{readerArticle.category} · {readerArticle.relevant_city}</SectionLabel>
                <h2 className="font-serif text-3xl mt-1">{readerArticle.title}</h2>
              </div>
              <button onClick={() => setReaderArticle(null)} className="cursor-pointer p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-base text-[var(--ink-muted)] leading-relaxed">{readerArticle.summary}</p>
            <div className="text-sm leading-relaxed space-y-3">{readerArticle.content}</div>
            {readerArticle.important_warnings && (
              <div className="p-3.5 rounded bg-amber-500/10 border border-amber-500/30 flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{readerArticle.important_warnings}</span>
              </div>
            )}
            <div className="pt-4 border-t border-[var(--border-soft)] space-y-2 text-xs text-[var(--ink-muted)]">
              <div>Last verified: {readerArticle.last_verified_date}</div>
              <div className="flex flex-wrap gap-3">
                {readerArticle.source_links.map((s) => (
                  <a
                    key={s.url}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--indigo-deep)] hover:underline inline-flex items-center gap-1"
                  >
                    {s.label} <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
