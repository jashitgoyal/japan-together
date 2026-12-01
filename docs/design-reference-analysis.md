# Japan Together — Design Reference Analysis & Implementation Map

This document records concrete layout, typographic, and interaction patterns extracted from the reference websites and maps them directly to **Japan Together** modules.

## 1. Visual & Product Reference Matrix

| Reference | Page Inspected | Specific Pattern | Application Page | What We Implement |
|---|---|---|---|---|
| **JNTO (japan.travel/en)** | Home & Destinations | Destination sections group places by how travellers reach and experience them rather than raw database tables. | Overview, Atlas, Guide | Route-ordered destination index (`Tokyo → Kyoto → Nara → Osaka`) with concise visitor reasons and direct Atlas links. |
| **JNTO (japan.travel/en)** | Practical Travel Info | Clear separation between inspirational destination photography and high-utility transit/entry guidance. | Overview, Japan Guide | Editorial hero/destination plates separated from ruled operational ledgers and verified source links. |
| **JNTO (japan.travel/en)** | Mobile Navigation | Compact mobile category chips and readable vertical rhythm without squeezing desktop grids. | Itinerary, Guide | Horizontally scrollable day/category rails on mobile with single-column editorial stacks. |
| **Trippin (trippin.world)** | City Guides | Featured city lead story paired with category-grouped recommendations (Food, Culture, Nightlife). | Japan Guide | Featured `THE FIRST-TIMER'S GUIDE` lead story with asymmetric 1-lead + 2-stacked editorial article composition. |
| **Trippin (trippin.world)** | Editorial Index | Variable image aspect ratios and clean captioning below photos instead of heavy text overlays. | Overview, Guide | Mix of 4:3 hero plate, 16:5 itinerary context banner, and varied destination index plates. |
| **Trippin (trippin.world)** | Story Reader | Readable narrow prose column with clear section headings and highlighted callouts. | Japan Guide | Dedicated article reader drawer/panel with constrained prose width, caution callout, and `Last verified` footer. |
| **Hôtel Weekend** | Property Showcase | Generous whitespace around photography; adjacent text column rather than full-bleed overlaid cards. | Overview, Bookings | Split 50/50 Trip Cover (text left, 4:3 Tokyo plate right) and uncluttered ticket/stay records. |
| **Hôtel Weekend** | Curated Stays | Each property/stay displays location context (nearest station, check-in/out) cleanly without SaaS borders. | Bookings | Ticket-inspired reservation records with clear check-in/out, cancellation deadline, and masked ref. |
| **Hôtel Weekend** | Typography | Restraint in metadata—small labels only where they clarify hierarchy, never noisy pill clutter. | Global System | Clean `DM Serif Display` + `DM Sans` + `tabular-nums` scale with 5 intentional surface treatments. |
| **Black Tomato** | Destination Intro | Full-width/split image transitions into supporting editorial context and route progression. | Overview | Asymmetric Trip Cover flowing directly into the `Mumbai → Tokyo → Kyoto → Nara → Osaka → Tokyo → Mumbai` rail. |
| **Black Tomato** | Multi-ratio Grid | One large lead destination image paired with medium and smaller secondary plates. | Overview | Varied Destination Index (1 lead Tokyo plate, 2 medium Kyoto/Osaka plates, 1 compact Nara plate). |
| **Black Tomato** | Journey Framing | Clear trip identity ("When, Where, How long") anchored above the fold before operational detail. | Overview | Immediate above-the-fold clarity: `15–30 March 2027 · Flexible dates · ~15 days · 2 travellers`. |
| **Belmond** | Rail & Stays | Distinct visual identity for train journeys (station-to-station connector) vs hotels vs activities. | Transport, Itinerary | Station-to-station rail connector cards and inline travel segments between itinerary activities. |
| **Belmond** | Editorial Restraint | Warm paper neutrals and fine hairline rules replacing heavy shadows and rounded SaaS boxes. | Budget, Documents | Ruled financial ledger and document vault rows directly on `#F6F3EC` / `#FCFBF8` surfaces. |
| **Belmond** | Detail Clarity | Dense operational details (baggage, seat, platform) tucked cleanly into expandable/structured rows. | Itinerary, Transport | Activity Detail Drawer and expandable advanced booking fields (progressive disclosure). |
| **Flighty** | Flight Status | High-contrast operational view prioritising time, next leg, and urgent status over decoration. | Travel Mode, Bookings | Deep indigo (`#263957`) mobile-first Travel Mode with oversized time (`18:30`), `UP NEXT`, and 44px+ actions. |
| **Airbnb** | Map + List Split | Persistent markers synced with list selection; clicking a marker or list item highlights and centres cleanly. | Interactive Atlas | 65/35 MapLibre GL + Place Dossier split with Planned/Saved/Visited markers and synced directory. |
| **Linear** | App Shell & Calm UI | Muted sidebar background, understated group labels, single active indigo highlight, quiet top bar. | Application Shell | 248px sidebar with 5 goal groups, honest device/cloud sync status, and `⌘K` command palette. |

## 2. Core Architectural Changes Derived from This Analysis

1. **Eliminate Generic `SurfaceCard` Repetition**: Replace stacked rounded white boxes with 5 intentional treatments (Editorial, Ruled, Inset Washi, Elevated Drawer/Dialog, Operational Record).
2. **Strict English-First Map & DOM**: Strip `name_en` fallback to `name` in `/api/map-style` so MapLibre renders **only** `["coalesce", ["get", "name:en"], ["get", "name:latin"]]`; hide local Japanese script behind an off-by-default `"Show Japanese name"` toggle.
3. **Honest Trust & Sync States**: Replace `"Online · Synced"` with `"Saved on this device"` when Supabase is unconfigured, and tag seeded items with `SUGGESTED` / `ESTIMATE` provenance badges.
