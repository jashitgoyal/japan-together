# JAPAN TOGETHER — ADVANCED UI/UX RESEARCH, ART DIRECTION & REDESIGN BRIEF

## Objective

Redesign the existing Japan Together application into an exceptionally polished, visually distinctive and highly usable travel-planning product.

The current interface has a functional Japanese editorial design system, but it still resembles a conventional SaaS dashboard.

The goal is to move beyond generic dashboard design.

Create a product that combines:

1. Award-level editorial web design.
2. Premium Japanese visual identity.
3. Beautiful travel photography.
4. Exceptional information architecture.
5. Thoughtful interaction design.
6. Modern motion design.
7. Highly usable productivity interfaces.
8. Excellent mobile travel experiences.

Do not simply change the colour palette, add animations or install a component library.

This is a complete UX and visual-design rethink.

The result should look intentionally art-directed, rather than assembled from pre-existing UI templates.

---

# PHASE 1 — RESEARCH BEFORE IMPLEMENTATION

## 1.1 Study award-winning websites

Research visual patterns and interaction design from:

- Awwwards: https://www.awwwards.com/
- Godly: https://godly.website/
- Refero: https://refero.design/
- SiteInspire: https://www.siteinspire.com/
- Land-book: https://land-book.com/
- Behance: https://www.behance.net/

Search specifically for:
- Premium travel websites.
- Japanese editorial websites.
- Luxury hotel websites.
- Photography-led experiences.
- Immersive storytelling websites.
- Interactive map experiences.
- High-quality productivity applications.
- Modern editorial dashboards.

Do not copy any single website.

Study their:
- Layout composition.
- Typography.
- Hero treatments.
- Photography.
- Spacing.
- Navigation.
- Page transitions.
- Micro-interactions.
- Scrolling experiences.
- Responsive layouts.

Create a small visual research board documenting the best references and what should be learned from each.

## 1.2 Research design libraries

Evaluate these tools before selecting components.

### Foundation
- https://ui.shadcn.com/
- https://www.radix-ui.com/
- https://base-ui.com/
- https://react-spectrum.adobe.com/react-aria/

### Animation
- https://motion.dev/
- https://gsap.com/
- https://reactbits.dev/

### Interaction components
- https://www.embla-carousel.com/
- https://dndkit.com/
- https://cmdk.paco.me/
- https://sonner.emilkowal.ski/

### Charts and data
- https://recharts.org/
- https://tanstack.com/table

Review component quality, accessibility, customisation, compatibility, licensing and bundle impact.

Do not install libraries merely because they look impressive.

## 1.3 Research UX principles

Study and apply:

- Nielsen's 10 usability heuristics.
- Progressive disclosure.
- Recognition over recall.
- Cognitive load reduction.
- Visual hierarchy.
- Gestalt principles.
- Information scent.
- Consistency and feedback.
- Error prevention.
- Hick-Hyman law and choice complexity.
- Fitts's law and touch-target sizing.
- Mobile-first interaction design.
- Accessibility and inclusive design.
- Ethical notification design.

References:
- https://www.nngroup.com/articles/ten-usability-heuristics/
- https://www.nngroup.com/articles/progressive-disclosure/
- https://www.nngroup.com/articles/recognition-and-recall/
- https://www.w3.org/TR/WCAG22/

Do not use psychological principles to manipulate engagement.

Use them to make the application easier to understand and operate.

---

# PHASE 2 — NEW ART DIRECTION

## 2.1 Creative concept

Adopt the concept:

**JAPANESE TRAVEL ATLAS — A LIVING JOURNEY JOURNAL**

The application should feel like a premium Japanese travel publication transformed into an interactive digital workspace.

It should combine:

- Contemporary Japanese graphic design.
- Premium travel editorial.
- Modern digital product design.
- Travel journal aesthetics.
- Subtle Japanese cultural references.
- Beautiful cartographic visualisation.

Avoid generic SaaS layouts and excessive use of decorative Japanese motifs.

## 2.2 Visual identity

Retain the existing warm paper, charcoal, indigo and vermilion palette as a starting point.

Improve its depth and application.

Introduce:
- Richer photographic compositions.
- More sophisticated neutral surfaces.
- Aged-paper details where appropriate.
- Better colour contrast.
- Carefully selected secondary accents.
- More expressive typography.

Do not make every component look like a paper card.

Introduce distinct visual treatments for:
- Editorial hero sections.
- Data-heavy interfaces.
- Timelines.
- Maps.
- Document management.
- Travel checklists.
- Booking tickets.
- Travel mode.

## 2.3 Typography

Retain DM Sans, DM Serif Display and Noto Sans JP if appropriate.

But use a more deliberate typographic system.

Define:
- Display typography.
- Page headings.
- Section headings.
- Body text.
- Metadata.
- Numbers.
- Japanese labels.

Use oversized display typography only where it creates a clear visual focal point.

Use tabular numerals for money, dates, weights and counters.

Do not turn every small label into uppercase tracked text.

## 2.4 Photography and imagery

Photography should be a core part of the visual identity.

Use high-quality, authentic imagery for:
- Tokyo.
- Kyoto.
- Osaka.
- Mount Fuji.
- Cherry blossoms.
- Japanese food.
- Train journeys.
- Traditional architecture.
- Modern Japanese city life.

Create an image art direction:
- Natural lighting.
- Cinematic compositions.
- Authentic locations.
- Consistent image grading.
- Minimal overlays.
- High-quality crops.

Avoid:
- Random stock photography.
- Cartoon Japan illustrations.
- Excessive cherry blossom graphics.
- Repeated identical images.
- Unrelated AI-generated scenery.
- Low-quality thumbnails.

Store image credits and sources where appropriate.

Images must never obstruct critical application information.

---

# PHASE 3 — NEW DESIGN SYSTEM

## 3.1 Design tokens

Create a comprehensive design system.

Include:
- Colour tokens.
- Typography tokens.
- Spacing scale.
- Layout grid.
- Breakpoints.
- Border radii.
- Shadows.
- Elevation.
- Motion tokens.
- Focus states.
- Component states.

Support light and dark themes.

## 3.2 Component architecture

Use:

- shadcn/ui for the base component architecture.
- Radix UI or Base UI for accessible interaction primitives.
- Motion for React for product animations.
- GSAP for selected editorial storytelling sequences.
- React Bits selectively for distinctive visual effects.
- Lucide for icons.
- Embla for image and destination carousels.
- dnd-kit for drag-and-drop.
- Sonner for feedback.
- cmdk for command search.
- Recharts for charts.

Check all current versions and licences.

Keep the design system consistent.

Do not mix five different visual styles from different component libraries.

Every imported component must be adapted to the Japan Together design tokens.

---

# PHASE 4 — INFORMATION ARCHITECTURE

## 4.1 Reorganise navigation

Do not display 16 equally weighted navigation items.

Group functionality around user goals.

Suggested navigation:

### Overview
- Trip dashboard.

### Plan
- Itinerary.
- Interactive map.
- Transport.
- Accommodation.
- Bookings.

### Prepare
- Documents.
- Visa.
- Packing.
- Shopping.
- Connectivity.
- Apps.

### Manage
- Budget.
- Notes.
- Research.
- Japan guide.

### Travel
- Travel Mode.
- Daily checklist.
- Ticket wallet.
- Emergency information.

Use a compact navigation system with clear grouping.

## 4.2 Contextual navigation

Related information should be available from the current task.

Examples:

From an itinerary activity, allow access to:
- Map location.
- Booking.
- Related ticket.
- Travel instructions.
- Notes.
- Cost.

From a booking, allow access to:
- Itinerary day.
- Hotel or station location.
- Payment information.
- Ticket attachment.

From a packing list, allow access to:
- Shopping item.
- Purchased status.
- Daily packing requirement.

Avoid forcing users to navigate between five pages to complete one action.

---

# PHASE 5 — PAGE-SPECIFIC ART DIRECTION

## 5.1 Overview

Create a visually impressive, editorial home page.

The top section should include:
- A beautiful Japan photograph.
- Large trip title.
- Dates.
- Two traveller identities.
- Trip progress.
- A clear primary next action.

Below the hero:
- Route overview.
- Upcoming milestones.
- Booking progress.
- Document readiness.
- Budget overview.
- Recent collaborator activity.

Use varied layouts rather than repeating identical cards.

The first viewport should communicate the trip's identity and current status immediately.

## 5.2 Itinerary

Make this an image-led, interactive travel journal.

Include:
- Horizontal day navigation.
- City-based visual identity.
- Chronological timeline.
- Activity photographs.
- Travel connections.
- Estimated costs.
- Expandable details.
- Daily checklist.
- Map preview.

Support timeline, calendar and compact-list views.

Keep drag-and-drop optional; provide accessible alternative controls.

## 5.3 Map

Use Leaflet and OpenStreetMap.

Create a premium interactive atlas.

Include:
- Full-screen map.
- Category markers.
- City filters.
- Selected location preview.
- Itinerary connections.
- Place search.
- Expandable details.
- Offline location cards.

Do not overdecorate the map.

## 5.4 Documents

Use a professional document-management layout.

Prioritise:
- Clear ownership.
- Document status.
- Due dates.
- Upload.
- Secure preview.
- Missing-document alerts.

Keep sensitive document information protected.

## 5.5 Budget

Create a strong data-visualisation experience.

The first viewport should answer:
- How much are we spending?
- How much is left?
- What has been paid?
- Who owes whom?

Use charts only when they provide genuine insight.

## 5.6 Packing

Build a highly interactive checklist.

Include:
- Two traveller boards.
- Bag ownership.
- Weight tracking.
- Packing progress.
- Category grouping.
- Day-specific carry lists.
- Shopping integration.

Use satisfying but subtle completion feedback.

## 5.7 Travel Mode

Create a separate mobile-first design.

Use:
- Large typography for times.
- Clear next destination.
- One-tap directions.
- Easy ticket access.
- Large checklist controls.
- Offline status.
- Emergency access.

Do not use elaborate scroll animations or oversized photographs here.

Functionality and speed are more important.

---

# PHASE 6 — MOTION AND INTERACTION DESIGN

## 6.1 Motion stack

Use Motion for React as the primary animation library.

Use GSAP and ScrollTrigger only for carefully selected editorial sections.

Use React Bits only for specific effects that fit the visual identity.

## 6.2 Required interactions

Implement:

- Smooth navigation transitions.
- Image reveal transitions.
- Expandable activity panels.
- Itinerary reorder animations.
- Shared progress updates.
- Subtle hover states.
- Search command palette.
- Modal and drawer transitions.
- Checklist completion.
- Number transitions.
- Destination carousels.
- Map marker selection.
- Contextual panels.

## 6.3 Animation rules

Every animation must have a reason.

Prioritise:
- State communication.
- Spatial relationships.
- Feedback.
- Orientation.
- Visual continuity.

Avoid:
- Constant moving backgrounds.
- Excessive cursor effects.
- Animation on every element.
- Long delays before interaction.
- Scroll hijacking.
- Unnecessary parallax.
- Animations that slow down mobile.

Respect reduced-motion preferences.

---

# PHASE 7 — ATTENTION, COGNITIVE LOAD AND USABILITY

## 7.1 Information hierarchy

Each page must establish:

1. The primary task.
2. The information required for that task.
3. Optional secondary information.

Do not show every available data point simultaneously.

## 7.2 Progressive disclosure

Use expandable sections, detail panels, tabs and contextual dialogs.

Hide advanced information until it becomes relevant.

Never hide essential status information.

## 7.3 Recognition rather than recall

Show related information where users need it.

Avoid requiring users to remember:
- Booking references.
- Document locations.
- Travel times.
- Related activities.
- Expense ownership.

## 7.4 Reduce decision fatigue

Provide sensible defaults.

Offer contextual suggestions.

Automatically calculate values where appropriate.

Allow manual editing and overrides.

## 7.5 Meaningful feedback

Every major action should have clear feedback.

Support:
- Loading.
- Saving.
- Success.
- Failure.
- Offline.
- Pending sync.
- Conflict resolution.
- Undo.

## 7.6 Empty states

Design excellent empty states.

For example, an empty itinerary should encourage users to add their first destination.

An empty document section should explain what belongs there.

An empty budget should offer a way to establish a budget.

Do not leave blank tables or generic empty rectangles.

---

# PHASE 8 — RESPONSIVE AND ACCESSIBLE DESIGN

## 8.1 Desktop

Use an editorial application shell with:
- Balanced navigation.
- Spacious content.
- Distinctive page compositions.
- Efficient information density.

## 8.2 Mobile

Do not simply compress the desktop interface.

Create dedicated mobile layouts.

Prioritise:
- Bottom navigation.
- One-handed actions.
- Touch-friendly controls.
- Full-screen ticket views.
- Easy maps.
- Short checklists.
- Fast navigation.

## 8.3 Accessibility

Target WCAG 2.2 AA.

Test:
- Contrast.
- Keyboard navigation.
- Screen readers.
- Focus visibility.
- Form labels.
- Error messages.
- Touch targets.
- Reduced motion.
- Drag alternatives.

---

# PHASE 9 — PERFORMANCE

Set measurable performance goals.

Target:
- LCP <= 2.5 seconds.
- INP <= 200 milliseconds.
- CLS <= 0.1.

Implement:
- Responsive images.
- Lazy loading.
- Code splitting.
- Optimised fonts.
- Efficient animation.
- Lightweight route transitions.
- Sensible component rendering.
- Proper map loading.
- No unnecessary client-side JavaScript.

Do not trade application responsiveness for decorative effects.

---

# PHASE 10 — DESIGN REVIEW AND ITERATION

## 10.1 Inspect before rebuilding

First inspect the existing project.

Understand:
- Current application architecture.
- Existing pages.
- Existing components.
- Current design tokens.
- Existing functional features.
- Existing data models.

Preserve working functionality.

Do not destroy working application logic while changing the presentation.

## 10.2 Create a visual audit

Document:
- Weak pages.
- Repetitive layouts.
- Poor hierarchy.
- Inconsistent spacing.
- Unnecessary navigation.
- Excessive information density.
- Missing interaction feedback.
- Mobile problems.

## 10.3 Build high-fidelity screen concepts

Create and review the following screens before implementing the full redesign:

1. Overview.
2. Itinerary.
3. Map.
4. Documents.
5. Budget.
6. Packing.
7. Travel Mode.

Review desktop and mobile variants.

## 10.4 Screenshot-based design QA

Run the application and inspect screenshots at:

- 1440px desktop.
- 1280px laptop.
- 768px tablet.
- 390px mobile.
- 360px small mobile.

Check:
- Visual hierarchy.
- Spacing.
- Typography.
- Image quality.
- Alignment.
- Overflow.
- Responsiveness.
- Contrast.
- Interaction states.

Use Playwright for screenshot and interaction testing.

Do not declare the design finished merely because the code compiles.

## 10.5 Final acceptance criteria

The redesigned application must:

- Look distinctly different from a generic SaaS dashboard.
- Have a consistent visual identity.
- Use photography intentionally.
- Have strong visual hierarchy.
- Have distinct page compositions.
- Maintain efficient information access.
- Have excellent mobile layouts.
- Use purposeful motion.
- Respect accessibility.
- Remain fast.
- Preserve all existing functional capabilities.
- Work with the existing OpenStreetMap architecture.
- Support real collaboration and data persistence.

---

# FINAL CREATIVE DIRECTION

Build Japan Together as if it were designed by a top-tier digital product studio specialising in luxury travel, editorial websites and interactive experiences.

Do not aim for the appearance of a conventional productivity dashboard.

Aim for the experience of exploring a beautifully crafted digital atlas of Japan while having a complete operational travel system underneath it.

The application must be visually memorable without sacrificing usability.

The result should be sophisticated, immersive, precise, functional and genuinely enjoyable to use.

Research first. Art-direct second. Prototype third. Implement fourth. Test and refine continuously.

Do not stop after changing the CSS or installing UI libraries.

**The goal is a complete redesign of the experience, not a reskin.**