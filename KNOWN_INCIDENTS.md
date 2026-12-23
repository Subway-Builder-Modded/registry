# Known Data Incidents

Registry-affecting data incidents, their causes, the corrections applied (or
deliberately not applied), and the residual effects to keep in mind when
interpreting download counts and analytics. Append new incidents at the top.

---

## 2026-09-30 → ongoing — genoa single-listing faulty client (corrected daily)

**What happened:** from 2026-09-30, `genoa` (Maximilian284's Italy pack) jumped
from ~0.9 downloads/day to ~13.6/day, all on 1.1.0, and has held that rate for
12 weeks (weekly coefficient of variation 0.17, the steadiest in the registry)
while the rest of the pack declined (milan 4.6 → 1.5/day, rome 5.2 → 1.6/day).
There was no release and no asset re-upload: `GEN.zip` is unchanged since
2026-07-18 and its GitHub digest matches the sha256 in the pack's `GEN.json`.
The operator noticed it as a likely metronome. It is not one: fetches are
spread through the day (217 of 744 hours from 2026-11-22, peaks 15–16Z and
19–20Z, 17% at 01–07 Italian time) and no other listing rides its hours (best
overlap lift 1.4×, explained by the shared European daytime), so the
lockstep detector never saw it. It matches the charleston-huntington-wv
faulty-client signature: a rate far out of line with the audience, flat
day-over-day, partly in dead local hours.

**Correction:** `history/loop-repair-specs/2026_12_23_genoa_faulty_client.json`
(`auto_apply: true`, `incident_end` open) uses the base model: allowance = the
2026-08-01..09-28 baseline (0.92/day) rounded up to 1/day, and every fetch above
it from 2026-09-30 is attributed. First apply: **+1,062 fetches** across 84
day-deltas (adjusted 1.1.0 1,268 → 207). The metronome guard judges this
single-listing spec by its excess days instead of lockstep hours (#17963).

**Residual effects:**

- The allowance errs toward attributing less: the pack's organic trend fell
  after the baseline window.
- The registry-wide sweeps (next entry) add 1 to genoa on sweep days; those are
  inside the attributed excess.
- Close the spec (`incident_end`) when the guard reports it `stopped`.

---

## 2026-07 → ongoing — Registry-wide one-copy-per-listing sweeps (recorded, not corrected)

**What happened:** in single hours, nearly every listing in the registry
receives one download: 387 listings (418 downloads) at 2026-12-10T19Z and 340 at
22Z, 277 at 2026-11-30T08Z, 215 at 2026-12-18T00Z, against ~16 low-traffic
listings active in a normal hour. There were 13 hours with ≥ 100 listings from
2026-10-01 to 2026-12-22 (~2,800 downloads) and 34 with ≥ 150 in July–September,
some spread over two adjacent hours. They are not the registry's own fetches
(the attribution ledger records 6 pipeline fetches on 2026-12-10), no registry
workflow but the routine hourly runs ran in those hours, and the Railyard app
has no download-all feature.

**Why not corrected:** they are infrequent and irregular, one copy per listing,
and sometimes offset across adjacent hours, which fits enthusiastic users
downloading the whole library (the operator has seen a few do this), so they
may be genuine downloads. The effect is close to uniform (+1 per listing per
sweep), which barely moves popular listings but is a large share of a quiet
listing's recent downloads (e.g. `pianura-emiliana`, ~17 downloads in
October–December). Revisit if they become regular or frequent.

---

## 2026-11-17 → ongoing — Metronome v3: the holdouts client follows the France pack's update manifest (36 listings)

**What happened:** on 2026-11-17 pierreggt's France pack released new versions
across its custom per-map update JSONs (`pierreggt/subwaybuilder-maps-france`,
`updates/*-update.json`): 2.0.1 for most maps, 2.0.2 for lyon and
paris-ile-de-france, 2.1.0 for marseille, 2.0.0 for toulouse. From that day
every one of the 30 core FR listings is fetched in the same 2–7 UTC hours on
every snapshot day (first counted 2026-11-18). The cohort runs flat at ~160–345
fetches/day for 12 days with no release-wave decay. In the nine days before the
release it had no full-pack lockstep hour at all. The watch issue (#13861)
flagged the cohort on 2026-11-27.

**Not an adoption wave:** maps installed only by full-pack users gained more
in 12 days than in their whole prior lifetime: troyes 29 → +65, limoges
30 → +65, pau 39 → +68, guyane 44 → +73, about 5.5/day per listing. An update of
the existing install base cannot exceed that base. Every FR version passes
integrity, including `config_version_matches_tag`, so no registry-side version
mismatch explains the re-fetches.

**Same client as the holdouts:** `mfn-lasvegas@2.0.0`, the holdouts loop's
re-listed version (#15041), rides the FR clock at +0.92 per loop hour. That
answers the open question in #15487: the holdouts loop did move to 2.0.0.
jerusalem stays frozen under the holdouts spec. The mechanism matches v2: the
client follows the pack's update manifest, so a release moves the loop rather
than ending it. The UA cohort went quiet on 2026-10-29, and this client resumed
on the next pack release it held.

**Correction:** `history/loop-repair-specs/2026_11_29_metronome_fetch_fr_v3.json`
(`auto_apply: true`, `incident_end` open) uses the v2 adoption model with the
same three clean yukina pack-refresh peers. It has 30 core adoption targets
from 2026-11-18, all with `install_base: "adjusted"` because the prior versions
of lyon, marseille and paris-ile-de-france carry the 2026-08
french-city-code-loop attribution. `daily_spurious_cap: 4` is the measured
per-listing loop rate rounded down (lockstep-hour fetches per snapshot day
across the core: median 4.92, p25 3.67). The spec also has six rider targets on
the core loop's clock: paris-ile-de-france 1.2, eurodistrict-bale 1.7,
lille 1.5, arc-mediterraneen 1.4, grand-geneve 1.8 and mfn-lasvegas@2.0.0 0.9
per cycle. The preview before the first apply was **+1,396 fetches** across 374
day-deltas: ~40 per pack-only map, 13–30 for the flagships, and 25–60 per
rider.

**Residual effects:**

- The cap of 4 leaves loop fetches above it credited on days with many slots
  (2026-11-21 fired 7 times), so it errs toward attributing less.
- As in v2, the latest 1–2 days are uncorrected until the next guard re-apply.
- The next pack release will likely move the loop onto the new versions.
  Extend the targets when the guard reports the new versions as
  `untargeted-version`.

**Running log** (append one line per re-apply or status change):

- 2026-11-17 — onset (France pack release day; first counted snapshot 2026-11-18).
- 2026-11-27 — watch issue flags 35 FR listings as an uncovered candidate.
- 2026-11-29 — v3 spec added (adoption ×30, riders ×6, cap 4); preview +1,396.

---

## 2026-09-06 → 2026-10-29 — Metronome v2: UA cohort follows the eu-maps update manifest (22 listings) + two holdouts (UA spec closed 2026-11-05; holdouts still fetched, frozen)

**What happened:** the metronome re-fetcher (v1 entry below) resumed on
2026-09-06, the eu-maps 0.7.3 release day, against the seven pre-existing UA
listings' 0.7.3 re-uploads (`yukina-ua-kyiv/-kharkiv/-lviv/-odesa/-dnipro/
-zaporizhzhia/-kryvyi-rih`, version 0.2.0): ~6.8 fetches/day per listing in
fixed hourly slots shared across every member, regardless of listing
popularity. jerusalem and mfn-lasvegas (the catalog's last pre-1.4 listings)
carried a ~3/day residual in the same slots from 2026-09-10.

**The client follows upstream update sources, not the registry.** Two
observations separate v2 from v1:

- **eu-maps 0.8.1 (published 2026-10-04 21:56Z) did not stop it.** After a
  ~29h silence (10-04 00Z → 10-05 05Z, before the release) the client resumed
  at 10-05 06Z on the NEW versions — 0.2.1 for the seven and 0.1.1 for the
  fifteen 0.7.3-cohort UA listings, which had never looped on their first
  install — all 22 in lockstep at ~7/day each, while 0.2.0 traffic fell to
  ~0. It reads the pack's update JSON (`KBP.json` etc.), so a release moves
  the loop rather than breaking it. Hypothesis (unconfirmed): one client's
  update path, not its install path, is broken — each future eu-maps release
  may enrol whatever it updates.
- **Deprecation did not kill the holdouts.** Deprecating jerusalem and
  mfn-lasvegas (#12195, 2026-10-03) — the kill-switch that extinguished list B
  — left their GitHub counters climbing ~4/day each (JER.zip 453 → 469,
  LAS.zip 836 → 851, 10-03 05Z → 10-07 02Z). Registry counts are unaffected
  while they stay deprecated (frozen grandfathered values), but the loop
  traffic counts again if either is undeprecated for its 1.4 rebuild, so the
  holdouts spec must stay open rather than close on a counter flatline.

**Correction:** `history/loop-repair-specs/2026_10_03_metronome_fetch_ua_v2.json`
(adoption model: organic traffic = peer pack-refresh adoption of the prior
install base) and `2026_10_03_metronome_fetch_holdouts.json`, applied
2026-10-03 (#12198, 1,830 fetches). The UA spec carries
`daily_spurious_cap: 7` — the measured uniform loop rate; the peer-adoption
allowance undershoots flagship organic demand, so excess beyond the loop rate
stays credited (maintainer ruling, #12201: 434 re-credited, kyiv +150).
Hourly lockstep slots measure the loop at ~7.5–8/day outside release-day
waves, so 7 errs toward attributing less. The 0.8.1 extension targets 0.2.1
and 0.1.1 from their first counted snapshot (2026-10-06) with
`install_base: "adjusted"` (raw install bases would count the ~185 loop
fetches each 0.2.0 carries as installs and widen the allowance meant to
remove them), and ends the 0.2.0 targets at 2026-10-04 (target-level
`incident_end`) — later 0.2.0 traffic is organic stragglers on a superseded
version.

**#12201 cap defect (repaired):** the cap was first applied by an uncommitted
script that lowered the ledger's `daily`/`assets` views but not `timeline`,
which snapshot generation and rebuilds read first. The 2026-09-07..10-02
snapshots kept the pre-cap clamp, so the whole re-credit surfaced as one
2026-10-03 jump in the by-day series (kyiv 0.2.0: 151), and every snapshot
generated since stored raw above the real GitHub counter by the re-credit
(kyiv 664 vs 514). `scripts/ops/repair-metronome-ua-cap-consistency.ts`
(one-shot, idempotent; applied in #12557, removed after — see git history)
capped the timeline, restored raw to the live counters,
and moved each day's re-credit onto its own snapshot (kyiv 10-03 by-day
151 → 7). The cap now lives in the spec, so re-applies — including after an
attribution-ledger rebuild — are capped natively; never cap by editing the
ledger directly.

**Residual effects:**

- Loop days are corrected only once observed in a snapshot, so the latest
  1–2 days of UA traffic are uncorrected until the next re-apply.
- On a version's release day the peer-adoption allowance (6.7% of base) can
  exceed the whole delta, absorbing that day's loop share (0.2.1 day 0:
  only zaporizhzhia attributed).
- The engine's snapshot clamp counts the registry's own pipeline fetches as
  organic, so clamped UA snapshots sit ~2 above `raw − attributed`; the next
  live snapshot can read ~2 lower (an `adjusted_decreased` audit warning).
  Same behavior as every earlier loop spec, as is the clamp lowering snapshot
  totals without touching `net_downloads` (net fields of clamped days go stale).

**Running log** (append one line per re-apply or status change):

- 2026-09-06 — onset (eu-maps 0.7.3 release day).
- 2026-10-03 — #12195 holdouts deprecated; #12198 v2 corrections (+1,830);
  #12201 cap at 7/day/listing (−434 re-credited; UA total ~1,282).
- 2026-10-04 21:56Z — eu-maps 0.8.1 published; client silent 10-04 00Z → 10-05 05Z.
- 2026-10-05 06Z — loop resumes on 0.2.1 ×7 + 0.1.1 ×15, all 22 UA listings.
- 2026-10-07 — holdouts confirmed still fetching after deprecation (~4/day
  each on the live counters; not counted while frozen).
- 2026-10-08 — loop still running on all 22 UA listings: lockstep slots at
  roughly 00–01, 03–04, 07, 16 and 22Z on 10-07; snapshot raw deltas 8–10
  (10-07) and 6–8 (10-08) per 0.1.1 listing, 0.2.0 flat at 0. Repair and
  0.8.1 extension prepared (#12557) but not merged.
- 2026-10-25 — loop unchanged: 2–6 lockstep slots every day 10-08 → 10-25,
  ~7.9/day per 0.1.1 listing; no eu-maps release since 0.8.1. Holdouts still
  ~3.8/day each (JER.zip 537, LAS.zip 920; frozen, not counted).
  Cap-consistency repair applied (timeline −434; 161 raw entries restored to
  the live counters across 10-03..10-25; 182 adjusted entries re-credited
  across 09-07..10-02 — kyiv 0.2.0 by-day 10-03: 151 → 7). UA spec extended
  to the 0.8.1 versions and re-applied: **+2,725 fetches** across 430
  day-deltas (0.2.0 day 10-04: 49; 0.2.1 ×7: 716; 0.1.1 ×15: 1,960). The cap
  bound 138 of those days (measured loop ~7.9/day vs cap 7). UA incident
  total 4,007. Holdouts spec not re-applied: its only pending day is 2
  fetches on jerusalem 2026-10-04 (the freeze window), which would also need
  its grandfathered entry lowered.
- 2026-10-25 — riders corrected (`rider_targets` in the UA spec, on the seven
  originals' lockstep clock): sydney 1.2.0/2.1.0, la-metro-trainpack
  1.0.3/1.0.4, noah-great-society 1.0.3/1.0.4, dantrains-abridged v1.4.0,
  basedgoat-trains v0.6.3, amba v0.3.3/v0.3.4. **+657 fetches**; open windows
  (la-metro, noah 1.0.4; amba v0.3.4) accrue daily via the guard. Every
  rider joined right after the client updated it, and most dropped out at the
  client's 10-04 restart. Medium-confidence riders (unrusted-cities-pack,
  taiwan-trains, mtr-trains) and transit-overlay are under review;
  japanese-trains (+3.9/cycle, beyond one fetch) needs a closer look.
- 2026-10-26 — remaining riders corrected (October joiners, transit-overlay,
  japanese-trains — see Riders below); guard's first scheduled run re-applied
  +164 and self-merged (#13909); history re-clamped with the ledger bound.
- 2026-10-27 — **client silent since 2026-10-25 23:00Z** (last loop hour; only
  single-listing organic activity through 10-27 01:00Z), no eu-maps release —
  a restart (10-04's lasted ~30 h) or a stop. The guard now gates loop-clock
  attribution on silent days (nothing booked for a snapshot day with no loop
  hour), notifies `paused:` after 48 h and `stopped:` after 7 days, and
  watches the holdouts' live release counters. If `stopped:` fires, set
  `incident_end` to the last loop day (2026-10-26) and `end` on open riders.
- 2026-11-05 — **UA spec closed**: `incident_end` 2026-10-29 and `end`
  2026-10-29 on the eight open riders. The loop fired once more after 10-25,
  at 2026-10-28T16:00Z on the seven originals only (none of the fifteen 0.1.1
  listings, so possibly one person installing the seven big cities), booked
  +6 on snapshot day 10-29 (#14121), then nothing; the guard reported
  `stopped:` on 11-05. UA cohort 143–271/day before 10-26, 1–15/day since.
  Re-applying the closed spec changes nothing (+0, no snapshot clamped). The
  guard no longer re-applies it, reports it `closed` until 10-29 leaves its
  window, and raises `resumed:` on a lockstep hour after the close. Holdouts
  still fetched ~3/day each on the live counters (JER.zip 571, LAS.zip 955;
  frozen, not counted), so they stay deprecated.

**Riders:** the client also re-fetches listings outside the UA packs.
detect-metronome flags any listing tracking the loop's hours beyond its own
hour-of-day baseline (amba and transit-overlay at ~+1/cycle; mods at
+0.3–0.8), each one starting right after the client updated it. Rider targets
attribute per_cycle × the loop's lockstep hours per snapshot day (measured
rate, rounded down) instead of an allowance model, because a popular rider's
organic traffic would drown one. October joiners (added 2026-10-26, open
targets): unrusted-cities-pack 1.0.3 from its 10-10 update (0.7/cycle, t 9.8),
and taiwan-trains v1.0.4 (10-14) and mtr-trains v1.0.5 (10-15) with no update
— the same 10-12 → 10-15 re-enrolment wave as la-metro-trainpack,
noah-great-society and amba (0.7 / 0.65, t 11.1 / 9.3; placebo flat, nothing
before). **+115 fetches** through 10-26, then ~8–10/day via the guard. Open
rider targets keep attributing per_cycle × slots until `end` is set, so the
guard also reports any whose last-7-day excess falls below 40% of its rate.
transit-overlay v1.5.6 (added 2026-10-26, open) joined with its 10-07 update:
0.89 ± 0.16 per loop hour (t 5.6, placebo flat; 0.00 ± 0.10 over 09-08 →
10-04), 0.85/cycle — 3–6/day of its 19–71 daily downloads. **+76** through
10-26.

**japanese-trains — the client re-fetches every version it has seen**
(added 2026-10-26; the earlier "anomalous +3.9/cycle"): from 09-18 to 10-04
every version v3.0.0 → v4.2.0 grew by the same 3–5 on the same day (even
versions superseded for weeks), all dropped to exactly 0 at the client's
10-04 restart, and after it re-enrolled the listing with v5.0.0 (10-19) only
versions released since then grow (4–5/day each). Superseded versions grow
0.79–1.16 per loop slot (median 0.94) with ≤0.3/day organic → 0.9/cycle per
version. Cross-check: the version model attributes 810 for 09-08 → 10-04,
the listing-level hourly loop excess sums to 814.5 (+6.03 per loop hour,
t 12.9; +0.02 during the pause). 13 closed targets (09-08 → 10-04) and one
open `version: "*"` target (`versions_from` 10-18, from 10-19) that covers
each new release as it appears. **+958** through 10-26, ~0.9 × slots ×
versions/day after (≈35/day, growing with each release until the client
restarts).

**Re-application rules:** re-apply both specs every few days while open
(`repair-loop-inflated-downloads --spec … --apply`, then
`reconcile-attributed-downloads -- --no-refresh-history` in the same change —
refreshing today's snapshot right after an apply would stamp it before that
day's T12:00Z deltas and understate its raw) and after any attribution-ledger
rebuild. Close the UA spec only once all 22 UA versions show no lockstep
slots for a week; there is no registry-side kill-switch for healthy listings
whose updates come from the author's manifest. The UA spec is opted into the daily
metronome guard (`auto_apply: true`; metronome-guard workflow), which re-applies
it and reports listings riding the loop that it does not target. The holdouts
spec is not: its targets are deprecated and grandfathered. Once a spec's
`incident_end` has passed the guard stops re-applying it; if the client comes
back (`resumed:` on the watch issue), move `incident_end` and the riders'
`end` to reopen it.

---

## 2026-07-27 → 2026-09-09 — Metronomic library re-fetcher: two fixed lists at ~6/day (both lists corrected and closed; v2 above)

**What happened:** a single automated client fetches a fixed library of
listings roughly every 4 hours (~6/day per listing), with day-level wobbles
synchronized across every list member — the charleston faulty-client
signature, at 8x the scale. Two lists, same 2026-07-27/28 onset:

- **List A (closed):** kaicardenas0618's nine Peru maps + waterloo. Ran to
  2026-08-19, all ten stopping in lockstep. **1,052 spurious fetches**
  attributed.
- **List B (closed):** 25 listings — small US metros (dayton-oh, daytonatti,
  akron-oh, toledo-oh, louisville, nashville, providence, sacramento, albany,
  buffalo-ny, syracuse-ny, anchorage-ak, charleston-sc, wilmington-nc,
  piedmont-triad, connecticut-usa, colorado-ski-country, willamette-valley,
  mfn-northwestar/-madisonwi/-rdu/-msy) plus johor-bahru, pulau-pinang, and
  jerusalem. **CLOSED 2026-09-10** (`incident_end` 2026-09-09): the loop was
  extinguished by deprecating its library in waves — 13 stale members on
  2026-09-06 (#10064; their fetches stopped within one day), mfn-rdu/mfn-msy
  (#10319) and PSWBSF's four (#10358) on 2026-09-09, and
  akron-oh/toledo-oh/johor-bahru/pulau-pinang/willamette-valley with the
  closure PR. **4,746 spurious fetches** attributed to list B in total
  (5,798 across both lists). jerusalem remains live pending its announced
  upgrade — if a ~3/day synchronized residual persists there after the rest
  of the library died, reopen with a jerusalem-only spec.

The list shapes (one author's national set + one small-metro collection)
suggest broken client subscription libraries re-downloading on an update-check
cycle rather than a scraper; the registry's own pipeline is ruled out
(integrity and demand caches untouched for every affected listing; our
4-hourly cadence is coincidental).

**Correction:** two committed specs sharing the loop-repair engine —
`history/loop-repair-specs/2026_08_31_metronome_fetch_list_a.json` (closed,
`incident_end` 2026-08-19) and `2026_08_31_metronome_fetch_list_b.json`
(closed, `incident_end` 2026-09-09). Allowance is the pre-incident baseline
rate (2026-06-25 → 2026-07-26; near zero for most members). Idempotent
per-day deltas, version-bucket ceilings lowered, snapshots clamped per spec.

**Both specs closed.** After any attribution-ledger rebuild, re-apply both
specs like the other manual-attribution specs. The deferred residual decision
(the `Math.ceil` 1/day allowance floor left ~1,300 loop downloads counted as
organic across both lists) is documented here as accepted — the engine's
`daily-ceil` allowance mode is unchanged.

**Detection:** found by a registry-wide correlation sweep (day-delta vectors
with ≥90% ±1 agreement across listings) — the run-length screen alone missed
16 of the 35 members. Yukina pack-update waves false-positive on correlation
sweeps (event-shaped, synchronized by republish) — check the series shape
before concluding.

**Riders (found and corrected 2026-10-25):** the day-delta sweep could only
see small listings. A rider review (detect-metronome, then per-listing
evidence) found 27 more listing-versions the same client re-fetched in list
B's lockstep hours, hidden by their organic traffic or joining only after an
update. Each rider showed a significant excess per loop hour over the same-day
neighbouring hours, nothing under ±2–5h placebo shifts, and one version whose
daily growth tracked the loop's slot count. Validated on known members (list
A t≈17, stopping on its recorded 08-18; mfn-lasvegas t≈44).

- **Whole loop, ~1 fetch/cycle:** charleston-huntington-wv, warsaw-val, sydney
  (t 49–58). charleston and warsaw-val were since deprecated, so their frozen
  grandfathered counts were lowered too.
- **~1/cycle for three weeks:** greatertwincities, greater-chicagoland, beijing,
  guangzhou, chongqing, shenzhen, shanghai. Each moved to its new version for
  2–9 days after an update (v2.0.1 08-04; v1.4.1 08-10; sb-chinese-maps v1.8.0
  08-15), then stopped (08-13 → 08-16).
- **After the eu-maps 0.6.6 update (08-24):** 10 yukina-cz maps at ~1.9/cycle
  until v1 wound down (09-04). brno and praha (added 2026-10-26) did the same
  (loop-hour excess ~0 before 08-24, +10–22/day after, falling with the slot
  count): brno 2.0/cycle (t 12.0), praha 1.95/cycle (measured 2.35 ± 0.36,
  t 6.6, set at mean − SE for its noisier baseline). **+156 fetches.**
- **yukina-lt ×5 (added 2026-10-26):** joined right after each update and
  dropped out on the client's restart — 0.2.1 for ~9 cycles (08-19 → 08-20
  17Z; small maps got 2–4 in every loop hour and ~0 between), and 0.3.0 from
  08-27 until v1 wound down (09-04). 1.2–1.5/cycle (t 3.3–14, placebo flat;
  none before 08-15). The ~4-cycle 0.2.0 join (08-15) is left out (t < 2.5,
  ~3/map). 0.2.1 assets via `asset_source` (eu-maps 0.6.5). **+220 fetches.**
- **v1-era mods (added 2026-10-26):** each joined after its own update until
  v1 wound down — basedgoat-trains v0.6.1 (08-19 → 08-20) and v0.6.2
  (08-23 → 09-04; t 16.3, excess vs slots r 0.96); dantrains-abridged
  v1.3.0/v1.3.1 (08-23 → 09-04; 1.9/cycle listing-level, t 11.7, split 0.7 /
  1.2 since the superseded v1.3.0 kept tracking the slots); penguin-approved-
  rolling-stock v1.1.0 (08-19, new listing) and v1.2.0 (08-24; t 4.0 / 6.9).
  basedgoat and dantrains rode v2 the same way (UA spec). **+161 fetches.**
- **One jp-maps release cycle (08-06 → 08-13, added 2026-10-26):** 32 yukina
  JP maps at 0.9–2.15/cycle (local t 5.6–13.3) on the version the 08-05/06
  release shipped, until the 08-14 release superseded it. Small maps went from
  0–2/day to 11–15/day for exactly those 8 days. yukina-tokyo excluded (t 2.0).
  The versions were since retired (only-latest), so the targets name their
  release assets via `asset_source` (integrity as of 08-08). **+2,011
  fetches** (38–92 per map).

Corrected by `2026_10_25_metronome_fetch_v1_riders.json` with rider targets:
per snapshot day, per_cycle × list B's lockstep hours, rounded down and capped
by the version's raw growth. **+1,955 fetches** (+2,011 with the JP maps,
+156 with brno/praha, +220 with LT, +161 with the mods). All medium-tier v1
riders are now corrected. **History fix (2026-10-26):** the rider clamps grew
their corrected trajectory from raw growth less the rider's own estimate, so
on versions already carrying list-B attribution (shanghai, beijing, shenzhen,
guangzhou, chongqing ~−87; greater-chicagoland −69) the trajectory sat above
the recorded history and the min-guard left it uncorrected — the
2026-10-26 snapshot (derived from the ledger) then showed an artificial
one-day drop. The engine now also bounds every clamp by the ledger-consistent
value (raw − recorded attribution − the target's deltas that snapshot had not
counted); re-applying all specs lowered 146 versions across 93 snapshots,
most by 1–3 (in-window pipeline fetches, the former ±2 gap). Known gap: the loop began 2026-07-25 15Z, two days
before list A/B's `incident_start`, so their first ~9 slots stay uncorrected.

---

## 2026-08-12 — jp-maps only-latest asset retirement wiped 183 version counts (corrected, prevention shipped)

**What happened:** jp-data's `publish_map_pack.py --only-latest-download`
(PoR §12.2) deletes superseded release assets from
`ahkimn/subwaybuilder-jp-maps` so stale/differently-watermarked artifacts 404.
The 2026-08-12T23:40Z hourly run (#7693) saw those versions stop resolving and
dropped them from `maps/downloads.json` entirely: **183 versions across 50
yukina listings, 16,297 recorded downloads**, 49 listings left with empty
download maps. `applyVersionBucketMonotonicCounts` only emitted versions
present in the fresh resolution; the version-bucket ledger retained every
retired version's counts, but nothing carried them into the output.

**Correction:** the 183 versions were restored into `maps/downloads.json` at
their exact pre-wipe committed values (`f29481065`, the analytics run minutes
before the wipe). Ledger versions that had already fallen out of
`downloads.json` **before** this wipe (21 versions across 16 other listings,
mostly `legacy:`-seeded entries last seen 2026-04-05 or drops during the
2026-07-08 429-cascade window) were deliberately **not** restored — their
provenance is uncertain and several overlap earlier incident eras.

**Prevention:** `applyVersionBucketMonotonicCounts` now carries forward any
version present in the previously committed `downloads.json` that the fresh
run did not produce, at its last committed value (both the hourly/full
pipeline and `reconcile-attributed-downloads`). Keyed on the committed output
— not the ledger — so pre-guard drops stay dropped and hand-removing an entry
from `downloads.json` still sticks. This also closes the residual
transient-failure path where a resolution outage could zero recorded counts.
The tw-maps and eu-maps packs will adopt the same only-latest retirement
policy; no registry-side action is needed when they do.

**Residual effect:** retired versions' counts are frozen at their final
observed values and no longer track upstream (the assets 404). busan-3/cairo
style re-tag history (`vX.Y.Z` rows alongside `X.Y.Z`) remains as-is.

---

## 2026-08-07 → 2026-08-26 — French-map re-download loop after city-code re-releases (CLOSED; corrections applied throughout)

**What happened:** the base game's 2026-08 update shipped vanilla Lyon/Marseille/Paris
whose city codes collided with pierreggt's modded listings, so all three re-released
under new codes (`LYS`→`LSY`, `MRS`→`MAR`, `PAR`→`PRS`; registry metadata
PRs #7142/#7144/#7146, merged 2026-08-09). The Railyard app resolves an installed map's
expected disk location from the *manifest's* (latest) city code, but a pinned old
version's files live under the *old* code — so on every launch the app silently
dropped the map from installed state and subscription sync re-downloaded the pinned
old version, in a loop (fixed by monorepo PR #615). Old-version counters inflated
from 2026-08-07/08: `paris-ile-de-france` v1.0.0 jumped from a ~29/day baseline to
63/146/119/113/87/75 per day (Aug 7–12); lyon/marseille v1.0.0 saw only marginal
excess (small install bases).

**Correction:** spec-driven, re-runnable repair via
`scripts/ops/repair-loop-inflated-downloads.ts` with spec
`history/loop-repair-specs/2026_08_13_french_city_code_loop.json`. The organic
allowance is two-phase, keyed on each target's `superseded_start` (the first
snapshot day its successor version was available, 2026-08-08 for all three):
before it (old version still the latest) the pre-incident baseline rate applies
(2026-07-24 → 2026-08-06 raw day-deltas); from it on, only the **superseded-peer
rate** — pooled post-supersession old-version traffic of the four yukina JP maps
whose old versions were superseded the same week (0.69/day pooled; every
comparable, including 800-1500-install maps like amsterdam/berlin-val, drops to
~0-2/day once a successor exists, so pre-incident demand must NOT be carried into
the superseded window). All allowance means are rounded UP so estimation errs
toward attributing less. Excess is attributed as one manual-attribution delta per
(listing, version, day) with stable delta ids
(`manual-loop-repair:french-city-code-loop-2026-08:<id>@<version>:<date>`), so
re-runs are idempotent and only newly observed days apply. The same run clamps the
affected snapshot trajectories to the organic estimate (min-guarded, mirroring the
charleston clamp — prevents `history-max:` reseeding), lowers the version-bucket
ceilings, and lowers `downloads.json` (self-heals upward on the next hourly
reconcile for downloads that arrived after the last snapshot).

**NEW-version traffic is also affected for lyon/marseille:** early updaters whose
clients still held a pre-merge manifest (old city code) looped on the *new* asset,
and client manifest-cache staleness smeared this past the 2026-08-09 merge —
lyon v1.0.2 pulled 0.74× its install base in 5 days and marseille v1.0.2 1.28×
(more copies than installs), against a 0.10–0.35× organic envelope measured across
peer updates. These are corrected via `adoption_targets` in the same spec: the
allowance is the **peer-adoption curve** — for each day since release, the most
generous per-day adoption fraction of install base observed across the same-week
yukina updates (`adoption_peers`), scaled to the target's cumulative pre-release
base and rounded UP. paris v1.0.5 sits inside the peer envelope (0.31×, curve
matching yukina-sendai) and is deliberately NOT targeted.

**Applied 2026-08-13** (peer-based estimates, superseding an initial 427-fetch
baseline-only estimate that was reverted before publication): **820 fetches**
attributed for days 2026-08-07 → 2026-08-12 — old versions 595
(paris-ile-de-france v1.0.0: 568 → display 1434 → 866; lyon v1.0.0: 14;
marseille v1.0.0: 13) and new versions 225 (lyon v1.0.2: 83 → display 127 → 44;
marseille v1.0.2: 142 → display 177 → 35), 6 snapshots clamped.

**Closure (2026-08-26):** the repair was re-applied on cadence through the
incident (Aug 13–18: 437 fetches; Aug 19–24: 216; final Aug 25–26 window: 34 —
**~1,540 total spurious fetches attributed** across the incident). Each leg
stopped when its structural cause was removed, not by client-update decay
alone: lyon settled at allowance ~08-20 (app v0.2.10, released 08-17,
covering its case); marseille's churn hit zero on 08-23, two days after its
`MAR`→`MRS` revert + v2 release landed (the vanilla collision had made
v1.0.2 uninstallable, so v0.2.10 alone could not stop it); paris v1.0.0
looped at ~28-45/day until its V2 metadata cutover (`PAR`→`PRS`, pack update
URL) merged 2026-08-25 — the old-manifest resolution the loop depended on
disappeared and the counter went 31 → 0 overnight. A registry-side pipeline
bug (V8 argument-limit stack overflow on the ~144k-point paris V2 map) had
blocked that cutover for three days and was fixed in the same arc.
`incident_end: 2026-08-26` is set in the spec and a final `--apply` ran.
After any attribution-ledger rebuild, re-apply this spec like the
manual-attribution specs (ops/README.md). With the incident closed, the
migration-reserved `LYS` code was released (`RESERVED_CITY_CODES` is empty
again); `LSY` remains lyon's code.

**Prevention (registry side):** `VANILLA_CITY_CODES` in
`scripts/lib/map-constants.ts` was missing the entire 2026-08 game update (per the
live `ctiles.subwaybuilder.com/cities/latest-cities.yml`: `PAR`/`LYO`/`MAR` for the
French cities — NOT the `LYS`/`MRS` this incident was first written up against —
plus `NO`, `RAL`, `SAC`, `KC`, `NAS`, `DUB`, `NEW`) and several older game code
spellings (`SF`, `DC`, `LA`, `BIR`, `COL`). All added, and the list is now synced
**automatically**: `sync-vanilla-city-codes` (4-hourly analytics workflow) fetches
the live game list into `maps/vanilla-city-codes.json` (monotonic union — codes are
never dropped), and intake validation unions that file with the hardcoded floor via
`loadVanillaCityCodeSet`.

**Vanilla-collision epilogue (both resolved):**

- **`marseille`** — the 2026-08-09 re-release had renamed `MRS` directly onto
  the vanilla `MAR`, making v1.0.2 uninstallable on updated games. Resolved
  2026-08-20 by reverting to `MRS` (which was never vanilla; it had only been
  maintainer-reserved during the migration and was released back to its
  original holder) plus the v2 release.
- **`dublin`** — collided with vanilla `DUB`; the listing was deprecated by
  its author 2026-08-17, and the conflict scanner now skips deprecated
  listings, so no rename is needed unless it is ever undeprecated.

---

## 2026-08-04 → 2026-08-05 — Private-repo wipe of three mod listings (fully recovered, listings deprecated)

**What happened:** two authors made their source repos private, and the
download pipeline treated "repository not found" as *fresh emptiness* rather
than *unknown state*. GitHub's GraphQL reports a private/deleted repo as a
non-transient "Could not resolve to a Repository" error, which landed the
repo in **neither** `repoIndexes` **nor** `unavailableRepos` — so the
preserve-previous-counts fallback (which only fires for `unavailableRepos`,
i.e. transient 429/5xx errors) was never reached, and the freshly-initialized
`{}` was written out. Affected listings and losses:

- `danield1909-dantrains` (repo private ~Aug 4 20:30–21:05 UTC): hourly run
  `c592e548d` (#6961) wiped 12 versions, 2,300 → 57 (the 57 survived only via
  a pre-existing `mods/grandfathered-downloads.json` entry).
- `imb11-moveit` (1,255) and `imb11-subwaycine` (33) (repos private Aug 5
  ~21:03–22:07 UTC): hourly run `4df45a6e2` (#7048) wiped both to `{}`.

The wipes surfaced as **negative net-delta** figures in the hourly Discord
report (e.g. `mods.net_downloads: -1158` in `snapshot_2026_08_05.json`).

**Why the two authors' listings diverged:** the same gap existed in **full**
mode (`regenerate-registry-analytics`, 4-hourly), where the `!repoIndex`
branch additionally clobbered the listing's integrity entry with a fresh
empty one. dantrains went private ~4 hours before a full run, so the Aug 5
00:15 full run (`97705a745`) collapsed its integrity
(`has_complete_version: false`) — which the Railyard app treats as
purge-on-launch. The imb11 repos went private ~90 minutes *after* the Aug 5
20:29 full run (`a90d48590`), and only hourly download-only runs (which never
write integrity) saw the 404 — so their integrity entries remained intact.
Pure cadence timing, not different handling.

**Fix:** the `!repoIndex` (repository-not-found) branches now preserve
previous state exactly like the `unavailableRepos` (transient) branches, in
all four sites: listing-level and per-version paths in both
`scripts/lib/downloads-download-only.ts` and `scripts/lib/downloads-full.ts`
(full mode preserves integrity + cache + downloads together). Regression
tests cover the private/deleted-repo case in both modes
(`downloads.integration.test.ts`).

**Recovery:** last-known per-version counts were intact in
`mods/download-version-buckets.json` (monotonic ledger; the wipe couldn't
touch it because `applyVersionBucketMonotonicCounts` only iterates versions
present in the fresh result). All three listings' counts were restored from
the ledger into `mods/downloads.json` **and** frozen into
`mods/grandfathered-downloads.json` (dantrains 2,433 / moveit 1,255 /
subwaycine 33 — bucket maxes, slightly above the last snapshot values by
design). **No lasting data loss.**

**Snapshot correction:** `history/snapshot_2026_08_05.json` (generated 04:01,
between the two wipes) had recorded dantrains post-wipe (57) and
`mods.net_downloads: -1158`. Corrected to the exact last observation before
the repo vanished (21:05 Aug 4 run, `c592e548d^`): adjusted 2,300 per-version,
raw = adjusted + the per-version attribution map (275, static since Aug 1),
`mods.net_downloads: +1085`. This is a reconstruction from committed data,
not an estimate — the repo was unreachable for the entire window between the
last observation and the snapshot, so no downloads could have been recorded.
The imb11 wipe (22:07 Aug 5) never reached a daily snapshot; Aug 1–4
snapshots are clean.

**Deprecation:** all three listings were deprecated in the same change
(maintainer-initiated, `by_github_id: 268817724`) since no installable
versions remain. The grandfathered entries are what keep their download
totals visible: the deprecation overlay wipes deprecated listings from the
pipeline's own output, and the grandfathered merge re-fills every version
afterwards. The app-side purge of installed copies on deprecation is a known,
accepted side effect (revisit possibly in 0.2.10); dantrains installs had
already been purging since Aug 5 00:15 via the integrity collapse.

**Detection playbook for recurrence:** a listing dropping non-zero → `{}` in
`downloads.json` alongside a "skipped all github-release versions
(repository not found or inaccessible)" warning means the repo vanished
upstream. With the fix, counts and integrity are preserved automatically and
the warning reads "preserved previous … (repository not found or
inaccessible)" instead; the remaining action is deciding whether to
deprecate the listing (grandfather its counts first if so).

---

## 2026-04 → 2026-07 — charleston-huntington-wv faulty-client inflation (corrected 2026-07-29)

**What happened:** an automated client repeatedly re-downloaded the map's
**re-uploaded** `CHA.zip` asset (the re-upload gave the asset a new node id
and reset GitHub's counter; the original asset's count was frozen at 5 on
2026-04-11 as part of the April grandfathering). The listing climbed 5 → 800
at a metronomic **~8–10 downloads/day from mid-April through June**, with
increments spread around the clock — including ~03:00 US Eastern for a small
West Virginia–audience map — then cliffed to ~2/day in early July with no
release event. Registry-wide screens (metronomic-growth and July-cliff
signatures across all maps and mods) found no other listing with this
pattern; every other candidate resolved to organic popularity or version
supersession.

**Correction:** peer-scaled organic estimate of **65** (versus small-metro
peers at 18–206 lifetime); **735 downloads attributed to the faulty client**.
Applied across every path that could resurrect the inflated value:

- `+735` manual attribution on the asset's base key (prefix matching covers
  all node-id re-uploads) via `create-manual-download-attribution --apply`;
  the spec is committed at
  `history/manual-attribution-specs/2026_07_28_charleston_huntington_faulty_client.json`
  and re-application is idempotent (`applied_delta_ids`).
- Version-bucket max/last lowered to 65 (both download writers are
  monotonic and would otherwise hold 800 forever).
- `maps/downloads.json` set to 65.
- 106 `history/snapshot_*.json` files re-interpolated (linear 5 → 65 over
  the bot window, never exceeding the recorded value) via
  `scripts/ops/backfill-charleston-snapshot-clamp.ts`, so bucket rebuilds
  from history no longer seed an inflated `history-max:` floor.

**Re-application rules** (see `scripts/ops/README.md`): after any
attribution-ledger rebuild, re-apply the committed manual-attribution specs;
after any snapshot rebuild from git, re-run the charleston clamp script.

**Residual effect:** the listing's historical trajectory Apr–Jul is a
corrected estimate. Going forward the count grows organically once the
asset's raw counter exceeds 800 (`adjusted = raw − 735`).

**Detection notes:** the tell was the combination of (1) rate wildly
disproportionate to the map's audience, (2) metronomic day-over-day
constancy, (3) increments in dead local-time hours, (4) an abrupt rate
cliff untied to any release, and (5) an asset re-upload restarting the
counter right as the pattern began.

---

## 2026-07-28 — GitHub release download-counter stall (no correction applied)

**Window:** ~08:00–19:20 UTC (≈11.5 hours).

**What happened:** GitHub's release-asset `download_count` metric stopped
incrementing platform-wide. Downloads themselves continued to be served; only
the counters froze. Verified against three independent sources: registry map
counts, the Railyard app's own release repo
(`Subway-Builder-Modded/railyard` — hourly snapshots in
`history/railyard_app_downloads.json` show `0.2.9` pinned at 1295 from 16:00
through 19:00 UTC), and an external control repo (`yt-dlp/yt-dlp`, normally
~70 downloads/minute, byte-identical across samples at 19:12–19:17 UTC).

**Registry symptom:** hourly `regenerate-downloads` PRs carried identical
diffs for hours, then pure "+0" cycles after the frozen snapshot merged
(#6275). The pipeline itself was verified healthy — fetches succeeded and
stored values matched `live_raw − attributed` exactly throughout.

**Impact:** the stall window recorded **+37** net downloads versus a
**~1,774–1,878** baseline for the same window on the two preceding days.
When counters resumed (~19:20 UTC), GitHub replayed only a small fraction of
the backlog (≲100 across the registry; post-recovery hourly cycles landed
inside the normal same-hour baseline band). **≈1,700 downloads registry-wide
are permanently unrecorded.**

**Decision:** accepted without correction. The cause is external and
verifiable, the loss is a single-window dip well inside week-scale variance,
and any backfill would have required fabricating per-version estimates —
contrary to the conservative-corrections policy. Interpret the Jul 28
daily totals accordingly.

**Detection playbook for recurrence:** hourly PRs going "+0/+0" (or repeating
identical diffs) while run logs show successful fetches → spot-check
`stored == live_raw − attributed` for a busy listing, then sample a
high-traffic external repo's `download_count` twice a few minutes apart. If
the control is frozen, it is a platform incident: change nothing, let the
cumulative-counter pipeline pick up whatever GitHub reports after recovery,
and record the measured gap here.

---

## 2026-07-08 → 2026-07-09 — Integrity cache wipe + 429 cascade (fully recovered)

**What happened:** a sequence of integrity-pipeline bugs wiped download
counts and integrity data for 20+ map listings across analytics runs
#4418–#4449 (~3,000 downloads temporarily zeroed). Three stacked root
causes:

1. **`INTEGRITY_RULES_VERSION` bump (v6 → v7)** invalidated every existing
   cache entry; the next analytics run re-inspected all versions under the
   new phantom-points check and retroactively failed grandfathered versions
   (`is_complete: false` → undownloadable). Reverted to `v6`; integrity
   files restored from `ae1322f5d`. **Standing rule: never bump
   `INTEGRITY_RULES_VERSION`** — new versions always get fresh inspection
   with all current checks anyway (new fingerprints), while existing cache
   entries must stay valid.
2. **429 cascade:** `fetchCustomVersions` hit `raw.githubusercontent.com`
   unauthenticated with no pacing; burst requests triggered secondary rate
   limits, and transiently-errored listings had empty integrity entries
   written over their previous state. Fixed in `dcb0b9cbe`
   (transient-error listings preserve previous integrity/cache/stats) and
   `a74d7ea7c` (200ms inter-fetch pacing).
3. **Phantom-points check on cache-empty listings:** with the cache wiped
   by (2), re-inspections fired the new `demand_phantom_points` /
   `demand_residents_match` checks against pre-existing versions, silently
   dropping their counts to 0 on every run until the cache was repopulated.

**Recovery:** integrity + cache + download counts restored from last
known-good commits in `a88f8e81b`, `1746fb8a8`, and `17fb22550`/`f501f7518`
(2026-07-09). **No lasting data loss** — counts and integrity state were
fully recovered from git history.

**Detection/recovery playbook:** listings dropping non-zero → 0 in
`downloads.json`, or appearing in `incomplete_versions` with
`demand_phantom_points: false` after previously being complete. Restore
integrity entries **and cache entries and download counts together in one
commit** from the last known-good analytics commit — without the cache
restore, the next run re-inspects and the cycle repeats.

---

## 2026-03-14 → 2026-06-29 — GitHub cron throttling left hourly download runs sparse (fixed by Cloudflare Worker scheduler)

**What happened:** `regenerate-downloads-hourly.yml` relied on GitHub Actions'
native `schedule` trigger, which GitHub throttles under load: only ~6–10 of
the 24 hourly runs actually fired per day (e.g. 2026-06-25 saw commits in just
8 distinct hours). `downloads.json` still converged — every run reads the live
release counters — but sub-daily movement collapsed into whichever hours
happened to run.

**Fix:** the Cloudflare Worker scheduler (`workers/scheduler`, deployed
2026-06-29 firing on the hour; retuned 2026-07-07 to fire twice hourly with
top-of-hour gating) now dispatches the scheduled workflows directly; the GH
`schedule` triggers remain only as a late, idempotent fallback. From
**2026-06-30** every UTC hour has a committed hourly run.

**Residual effect:** git history holds at most ~6–10 counter snapshots per day
before 2026-06-30, so any backfill of the hourly download series
(`analytics/hourly/downloads.csv`) from committed `downloads.json` states is
faithful at hour grain only from **2026-06-30** onward — treat that as the
hard cutoff when extending the series' retention or backfilling it. Earlier
movement is recoverable only at the sparse run times (daily grain is
unaffected).

---

## 2026-04-07 → 2026-04-10 — App-side download inflation + integrity invalidation (corrected)

Two related problems, corrected as of 2026-04-11.

### Part 1: inflated download spike (corrected by proportional haircut)

**What happened:** Apr 7–10 download counts spiked artificially from
app-side request behavior, inflating registry counts far above organic
levels.

**Correction:** Apr 6 was the last verifiably clean snapshot and served as
the baseline (deliberately *not* the first spiked date — hard-capping at
Apr 7 would have discarded legitimate organic growth). Each spiked snapshot
was scaled as:

```
corrected = max(apr6Baseline, floor(original × DELTA_HAIRCUT_RATIO))
DELTA_HAIRCUT_RATIO = 0.2864   # weighted avg clamped/pre-clamp across 8 affected mods (1173/4095)
```

Applied by `scripts/backfill-map-version-clamp.ts`.

### Part 2: 14 map versions invalidated by integrity checks (grandfathered)

**What happened:** 14 map versions failed the `config_version_matches_tag`
integrity check (the version in `config.json` did not match the GitHub
release tag). The pipeline marks such versions incomplete and excludes them,
which would have silently dropped their historical download totals —
violating the monotonic non-decrease requirement.

**Correction:** their counts were frozen in
`maps/grandfathered-downloads.json` (the authoritative list of affected
versions and frozen values); `mergeGrandfatheredDownloads()` in
`scripts/lib/grandfathered-downloads.ts` merges the frozen counts back into
pipeline output for incomplete versions only.

**If new versions are invalidated in the future:** add them to
`maps/grandfathered-downloads.json` using the last clean snapshot value from
git history, and check the ceilings in `maps/download-version-buckets.json`.

**Residual effect:** Apr 7–10 totals are corrected estimates, not raw
measurements; the 14 grandfathered versions carry frozen counts that no
longer track upstream.
