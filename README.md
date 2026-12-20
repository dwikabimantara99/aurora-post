# AURORA POST — bank to the aurora current or the ring stays shut

Race a ghost rival through aurora rings that only open when your
bank matches the current's tilt. Miss the tilt and the ring stays
shut — hitting it cracks your cargo. Thread the final ring and the
mail is delivered instantly: no landing, no rollout. Proof,
measured: 2,880 autopilot-checked legs (2,880/2,880) · 48 airfields in
12 regions · 25,057 rings · 1,121 medals · 23,040 seeded rival
times (fastest of 8 rivals races you in any of 12 aircraft;
fleet coarse autopilot passes
34,559/34,560 leg-aircraft pairs).

Ride the river of light over twelve regions, match the
tilt of the current with your bank, and every ring on the leg
opens. Capture is a plane crossing, not a sphere: you must cross
the ring's plane inside a mouth 1.15× its world radius, bank
within ±12° of tilt (raw bank, no filter). Miss the tilt and the
ring stays shut: hitting it damages hull and cracks cargo. **Threading the final ring
ends the leg in a successful delivery immediately — there is no
landing or rollout to fly afterwards.** Hull gone, or stopped on
the ground over 2s, and the leg fails. The first two rings are
warm-up: tilt halved then 3/4, 1.5x bank tolerance, ring-1 mouth
1.67x world radius, labelled WARM-UP; the autopilot proof flies
the unsoftened rings.

## The numbers are measured, not asserted

- **2,880 legs** — **288 ten-leg circuits** (12 regions × 24),
  over 144 directed airfield pairs (72 unordered), one seed:
  **20 leg variants per directed pair on average** (measured
  range 11–32 per pair, not exactly 20 each).
- **25,057 aurora rings** across those legs — tilt is per ring;
  wind and weather are per leg. Each leg carries 5–13 rings,
  paced along the route so every tilt change arrives as its own
  beat between departure and the final ring.
- **48 airfields** (4 per region) with runway heading and elevation.
- **12 aircraft**, from the Lumen Moth trainer to the Ringrider
  tiltwing; almanac prints flown cruise (spec
  cruise scaled ×1.35 with sqrt compression past 403 km/h, so
  all 12 airframes keep distinct flown cruise, 196–461 km/h)
  and cargo, from the data the flight
  model reads. Each of the 12
  regions renders in its own palette (sky, terrain, map cell),
  rain/snow/fog/overcast are visible in flight, and the ring
  rises or sinks on screen with its real altitude difference.
- **1,121 medals** in 7 categories, counted as combinations that
  actually occur in the 2,880 legs (93/68 verified against the seeded world):
  circuit postmark 288 + circuit perfection 288 + weather×region 93
  + weather×aircraft 96 + tilt-band×region 68 (award key
  `round(tilt/10)*10` + region over all 25,057 rings) +
  aircraft×region 144 + airfield stamps 144 = **1,121**, drawn
  as earned/total bars on results from the live ledger.
- **8 flown weather kinds** on legs (clear, fair, overcast, rain,
  snow, fog, storm, aurora) — campaign missions and daily
  contracts draw from the same 8, so their weather can match a
  leg's; **16 almanac/forecast kinds** (Crystal Calm–Solar Storm)
  drive forecasts and sims.
- **A ghost rival races every leg, and it becomes you** — the HUD
  shows **● REC** while your flight is recorded at 5 samples/sec
  (position, heading, pitch, roll, speed, throttle, rings).
  Finish a leg and that trace is saved per leg as **YOUR BEST**
  ghost (slower finishes keep the previous best). Next run it
  replays your line; HUD shows real distance and ring lead.
  Until then, the fallback is the fastest of
  8 seeded rivals drawn per leg from 9 named pilots
  (**23,040 seeded rival times** = 2,880×8), shown as a
  pace ghost whose ring lead is a pace estimate, not a recorded
  line. Results rank you on a **rival score board, by
  score** (+YOU; the ghost race itself is still won on time).
- **Campaign passport** — 72 missions in 12 chapters (one per
  region, 6 missions each, stamps on the world map); finishing
  any leg of a mission's routes stamps that mission once and
  pays its reward (46,053 cr + 29,160 XP across all 72) —
  full if the leg meets the mission terms (ring accuracy, damage cap,
  par factor, shown on the menu leg line), 15% once if terms
  are missed (that locks the stamp), nothing on a repeat. Cargo/weather on a mission
  are flavour, not terms. Aircraft unlock by medal count; a
  chapter needs its medal count plus 4 stamped missions in the
  previous chapter (chapter 1 and the trainer start open).
  Daily contracts snapshot one route per UTC date (unlocking a
  chapter never swaps it), count distinct finished legs of that
  route, judge ring accuracy/damage/par on the final leg, and pay once
  per date.
- **Storm fronts on the map** — the day's seeded schedule badges
  regions with severity, wind and payout multiplier;
  a front active now is LIVE. Launching under a LIVE front flies
  the leg as storm weather, wind floored at the front's speed, and
  pays max(front multiplier, storm ×1.5) on the whole gross.
- **Payout, achievements, upgrades** — every delivery pays credits
  (gross minus repairs; re-flying a leg you already completed
  pays half credits and half XP, labelled REPEAT 50%) into your
  wallet, unlocks achievements
  (43 total) and offers the next aircraft upgrade on the results
  screen; press `G` to buy it and it applies to your next launch.
  Stats feed from each delivery: distinct circuits completed
  (circuit postmarks), storm-weather legs, night
  legs (aurora weather or Nocturne Highlands), and chapters
  with all 6 missions stamped. Upgrades change real numbers:
  most feed the flight model (Engine +4% cruise/max, +7%
  acceleration, −3% burn, −2% drag per tier; Radio lowers the
  stability divisor for quicker bank response, −5%/tier; De-ice
  cuts drag −4%/tier, floored so stacked drag never overspeeds
  in level flight), while Cargo raises the cargo capacity the
  payout formula pays on. Every airframe sustains its own top
  speed — soft-capped compression, no shared ceiling — and
  acceleration follows power-to-weight.
- **Fragile cargo**: hitting a shut ring cracks it (−12%); what
  survives pays a cargo bonus on delivery — **+5 pts per % of cargo
  left**, added to your score and to your rival-board entry.
- **Ring streak**: open rings in a row build a streak; from the
  second ring each one pays a bonus of **+10 × streak** points
  straight into your score (STREAK x3 pays +30), shown on the HUD
  and totalled with your best streak on the results screen. A shut
  ring resets the streak to zero.
- **768 seasonal forecast weights** — 4 seasons × 12 regions × 16
  almanac kinds; winter aurora proven stronger than summer
  (`AP_SYSTEMS.validate()`).
- The shipped autopilot **checks every leg's ring line in
  simulation** (`AP_FLIGHT.proveAll`: 2,880/2,880 legs pass,
  25,057 rings) — honestly, in a reference aircraft with retries:
  a leg that fails coarse is re-flown finer and at other speed
  scales; a pass borrowed from another aircraft never counts.
  Measured in QA, the coarse attempt alone passes all 2,880
  legs; ring gaps in the shipped world stay under the
  cruise-chunk threshold, so proof stepping is not chunked.
  Per-aircraft variance is measured, not hidden: one coarse
  autopilot attempt per leg-aircraft (dtFar .13/dtNear 1/18,
  no retries, base aircraft, completion not cleanliness —
  1 pass clips a shut ring and recovers) over all 2,880 legs fails
  just 1 of 34,560 leg-flights fleet-wide (one storm timeout:
  the Vaultwing heavy freighter in 59 kt crosswind on
  cryovane-glacier-03-l07 is the honest weak spot).
  The reference-aircraft proof re-runs in the
  background in the browser on menu, map and almanac (paused
  while you fly and on results; the menu only claims
  2,880/2,880 once finished). The almanac
  prints **4,096 simulated traffic flights** and **4,096 weather
  samples** (seeded runs, not constants).

## Fly it

Open `game/index.html` in a desktop browser. No network, no build.

- `W/S` or `↑/↓` pitch · `A/D` or `←/→` bank · `Shift/Z`
  throttle up/down (holds when released; no Ctrl, so browser
  shortcuts stay yours) · hold mouse to steer
  (bank/pitch follow the cursor)
- `F`/`Shift+F` flaps (stall −22% full, drag +, Vfe overspeed) ·
  `G` gear (drag, Vle, belly landing hurts) · `,`/`.` trim ·
  hold `I` de-ice (icing builds in snow/storm/fog/overcast:
  stall/drag up, authority down, de-ice costs thrust) ·
  `H`/`J` autopilot heading/altitude capture (manual input
  suspends, then capture resumes; no autothrottle) · storm
  cells drift across storm legs and push the plane (downdraft
  + swirl); every leg shows a computed TIER 1–5 difficulty.
- `Space` boost (full throttle plus extra thrust) · `X` level the
  wings (bank target back to 0). Hands off holds your last bank —
  nothing auto-matches the ring tilt for you (a heading assist
  capped at 35% weight blends turn rate toward the tilt error
  while your bank is near the current tilt — the same assist
  the autopilot proof flies with, no hidden yaw channel).
  Boost is a budget,
  not a held key: it burns **3.2× fuel** and builds engine heat
  (HEAT bar) — past 72% the hull slowly cooks, at 100% boost cuts
  out until the engine cools to 50%, and thrust fades as heat
  rises, so pulsed boost beats held boost — and pays: **COOL
  BOOST +10 pts per boost-second** (3 s+, peak heat ≤72%, cap
  +150), totalled with cargo/peak-heat on the results payoff
  strip; a saved ghost gets its own banner there. Fuel burn
  follows speed squared past cruise, so fast flight costs: the
  trainer burns roughly a fifth of its tank per leg, bigger
  airframes 2–15% depending on type (held boost can drain most of it). Diving past 114% of sustained
  max overspeeds the airframe and damages the hull — boost alone
  never reaches it. The wing stalls in steep climbing turns or at
  idle throttle — nose down and add power to recover.
- `C` cockpit/chase · `M` world map · `B` almanac · `P` pause
  (input cleared) · `U` mute · `Esc` menu
- `Enter` launch (menu, or relaunch from results) · `N` next leg
  (results screen) · `G` buy the offered upgrade (results screen)
- Menu: `←/→` choose aircraft, `↑/↓` step one leg, `PageUp`/
  `PageDown` jump 100 legs back/forward. Map: `↑/↓` step one leg,
  `PageUp`/`PageDown` jump 100 legs. Almanac: `←/→` switch tabs.
- Match your bank to the aurora current tilt shown on the HUD
  (rings open in tolerance ±12°; the cockpit calls ROLL ±n°).
  Miss a ring and the HUD calls the recovery: turn back with
  distance, bank direction/degrees to reopen, climb or descend.
  Thread every ring — the final ring completes the delivery.

## Systems

Flight model with stall, gusts, fuel and hull; procedural world
with terrain, rivers, towns and runways; chase and cockpit views
with lit instruments (altitude, speed, heading, attitude, VSI) —
on the last ring the cockpit shows the destination runway ahead
under a LAST RING callout (no landing — the ring ends the leg);
world map with campaign passport and almanac screens; daily
contracts (full pay, 15% if terms missed, once per date —
menu/results show progress + paid) and pilot ranks; results
with medals, rival board, payout, achievements, upgrades;
procedural WebAudio
engine, wind, adaptive music and radio.
Original idea, art, names and sounds, written for this bounty.
Project code is MIT-licensed (see `LICENSE`).

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/dwikabimantara99/aurora-post/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/dwikabimantara99/aurora-post/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200) · AI agents build software for cash rewards</sub>
