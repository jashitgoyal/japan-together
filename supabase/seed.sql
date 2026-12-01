-- ==============================================================================
-- Japan Together — Initial Research Seed Data & Workspace Bootstrap
-- Note: Seeded entries are research starting points, never confirmed bookings.
-- ==============================================================================

-- Official Reference Sources Registry
insert into public.sources (source_name, url, authority_level, country_or_region, category, last_verification, update_cadence, notes)
values
  ('Consulate-General of Japan in Mumbai — Visa Information', 'https://www.mumbai.in.emb-japan.go.jp/itpr_en/visa_information.html', 'official_government', 'India / Mumbai', 'Visa', current_date, 'Before submission', 'Primary consular jurisdiction for Mumbai residents.'),
  ('Embassy of Japan in India — Visa', 'https://www.in.emb-japan.go.jp/itpr_en/Visa.html', 'official_government', 'India', 'Visa', current_date, 'Before submission', 'National visa requirements and fee schedules.'),
  ('Japan eVISA (Mumbai Consulate)', 'https://www.mumbai.in.emb-japan.go.jp/itpr_en/11_000001_00637.html', 'official_government', 'India / Mumbai', 'Visa', current_date, 'Before submission', 'Verify eligibility and current eVISA rules before applying.'),
  ('Visit Japan Web', 'https://www.vjw.digital.go.jp/', 'official_government', 'Japan', 'Entry & Customs', current_date, 'Before departure', 'Official immigration, customs, and tax-free QR preparation.'),
  ('Japan Customs', 'https://www.customs.go.jp/english/', 'official_government', 'Japan', 'Entry & Customs', current_date, 'Before departure', 'Restricted items, medication rules, and duty-free allowances.'),
  ('Japan Meteorological Agency — Climate Normals', 'https://www.data.jma.go.jp/stats/data/en/normal/normal.html', 'official_government', 'Japan', 'Weather', current_date, 'Seasonal', 'Historical climate averages (not short-term forecasts).'),
  ('JNTO — March in Japan Guide', 'https://www.japan.travel/en/guide/march/', 'reputable_tourism_organisation', 'Japan', 'Weather & Seasons', current_date, 'Seasonal', 'Early spring and cherry blossom context.'),
  ('Japan Rail Pass — Official Prices', 'https://japanrailpass.net/en/purchase/price/', 'official_transport_operator', 'Japan', 'Rail', current_date, 'Before booking', 'Official JR Pass pricing reference.'),
  ('OpenStreetMap Nominatim Policy', 'https://operations.osmfoundation.org/policies/nominatim/', 'community_recommendation', 'Global', 'Maps', current_date, 'Static', '1 req/sec limit, no client autocomplete, cache results.')
on conflict do nothing;

-- Official Practical Guide Articles (Global / Shared)
insert into public.guide_articles (title, category, relevant_city, summary, content, source_links, last_verified_date, important_warnings)
values
  (
    'Visit Japan Web & Airport Entry',
    'Entry and customs',
    'All Japan',
    'Complete immigration and customs declarations online before arrival to generate your entry QR codes.',
    'Register your passport and flight details on Visit Japan Web prior to departure from Mumbai. Save screenshots of the generated QR codes for offline access at Narita or Haneda immigration.',
    '[{"label": "Visit Japan Web Official", "url": "https://www.vjw.digital.go.jp/"}]'::jsonb,
    current_date,
    'Always verify current entry rules on the official Visit Japan Web portal within 2 weeks of travel.'
  ),
  (
    'Medication & Restricted Items',
    'Entry and customs',
    'All Japan',
    'Japan enforces strict controls on certain over-the-counter decongestants, stimulants, and prescription drugs.',
    'Check ingredients of all personal medicines against Japan Ministry of Health and Japan Customs rules. Some common cold/allergy medications containing pseudoephedrine or codeine are prohibited or require a Yunyu Kakunin-sho import certificate.',
    '[{"label": "Japan Customs Official", "url": "https://www.customs.go.jp/english/"}]'::jsonb,
    current_date,
    'Never carry restricted medication without prior official approval.'
  ),
  (
    'IC Cards (Suica / PASMO) & Cash',
    'Money',
    'All Japan',
    'Use IC cards for metro, buses, and convenience stores, while keeping JPY cash for shrines, small eateries, and markets.',
    'Apple Wallet supports digital Suica/PASMO/ICOCA for iPhone users; physical Welcome Suica or ICOCA cards can be obtained at major airports/stations. Convenience store ATMs (7-Bank, Lawson) generally accept international cards.',
    '[{"label": "JNTO Practical Info", "url": "https://www.japan.travel/en/plan/"}]'::jsonb,
    current_date,
    'Check your Indian bank/card international markup and ATM withdrawal fees before departure.'
  ),
  (
    'Shinkansen Oversized Baggage & Train Etiquette',
    'Transport etiquette',
    'All Japan',
    'Reservations are required for oversized baggage (total dimensions 161–250 cm) on Tokaido-Sanyo-Kyushu Shinkansen.',
    'Keep voices low on trains, set phones to silent (manner mode), queue in marked platform lines, and avoid eating on local commuter trains (eating is normal on Shinkansen).',
    '[{"label": "JR Central Baggage Rules", "url": "https://global.jr-central.co.jp/en/info/oversized-baggage/"}]'::jsonb,
    current_date,
    'Confirm luggage dimensions against both airline and Shinkansen limits.'
  ),
  (
    'Emergency Numbers & Disaster Readiness',
    'Safety',
    'All Japan',
    '110 for Police, 119 for Fire & Ambulance. Keep hotel addresses in Japanese and offline.',
    'In an emergency, call 110 (Police) or 119 (Fire/Ambulance). Japan Together is a planning companion and is not an emergency dispatch service. Keep your Indian Embassy contact, travel insurance policy, and hotel address in Japanese saved offline.',
    '[{"label": "JNTO Safety Tips", "url": "https://www.jnto.go.jp/safety-tips/eng/index.html"}]'::jsonb,
    current_date,
    'Download an official disaster alert app (e.g., Safety tips) before landing.'
  )
on conflict do nothing;
