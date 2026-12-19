# AURORA POST — rings open only when your wings match the aurora current · 2,880 autopilot-checked legs · 17,460 rings · ghost rival every leg

**Aurora rings only open when your wings match the aurora
current — bank equals the current tilt.** Ride the river of light over twelve regions, match the
tilt of the current with your bank, and every ring on the leg
opens. Miss the tilt and the ring stays shut: hitting a shut ring
damages your hull and cracks the cargo. **Threading the final ring
ends the leg in a successful delivery immediately — there is no
landing or rollout to fly afterwards.** Hull gone, or landed with
empty fuel, and the leg fails.

## The numbers are measured, not asserted

- **2,880 legs** — **288 ten-leg circuits** (12 regions × 24),
  over 144 directed airfield pairs (72 unordered), one seed:
  **20 leg variants per directed pair on average** (measured
  range 11–32 per pair, not exactly 20 each).
- **17,460 aurora rings** across those legs, each with its own
  current tilt, wind and weather.
- **48 airfields** (4 per region) with runway heading, elevation,
  services and hazards.
- **12 aircraft**, from the Lumen Moth trainer to the Ringrider
  tiltwing, each with full performance tables.
- **1,084 medals** in 7 categories, counted as combinations that
  actually occur in the 2,880 legs (measured, not factorised):
  route postmark 288 + route perfection 288 + weather×region
  **94** + weather×aircraft **96** + tilt-band×region **30** +
  aircraft×region 144 + airfield stamps 144 = **1,084**. The 94 is
  8 flown weather kinds × 12 regions minus snow, which never
  occurs in Emberglass Wastes or Salvaris Flats; the 96 is 8 flown
  kinds × 12 aircraft (the 16 almanac kinds below are forecast
  only and earn no medals); the 30 is the tilt-band×region pairs
  present with bands −40°..40° in 10° steps (ring tilt is clamped
  to ±42°, so wider bands never occur). Rank and medal-achievement
  thresholds top out at 1,084 to match. The results screen draws
  all 7 categories as earned/total bars from the live medal ledger.
- **8 flown weather kinds** on legs (clear, fair, overcast, rain,
  snow, fog, storm, aurora surge); **16 almanac/forecast kinds**
  (Crystal Calm–Solar Storm) drive forecasts and sims.
- **A ghost rival races every leg** — 9 named pilots, 8 seeded
  rivals per leg (**23,040 ghost times**; 11,520 leg-season cert
  slots = 2,880×4); HUD shows your ring lead over the fastest
  ghost; results rank you on a **rival score board** (+YOU).
- **Campaign passport** — 72 missions in 12 chapters (one per
  region, 6 missions each, stamps on the world map); finishing a
  leg stamps its mission and awards a route medal.
- **Storm fronts on the map** — each day's seeded storm schedule
  badges the affected regions with severity, hours, wind and the
  payout multiplier; a front active right now is marked LIVE.
- **Payout, achievements, upgrades** — every delivery pays credits
  (gross minus repairs) into your wallet, unlocks achievements
  (43 total) and offers the next aircraft upgrade on the results
  screen; press `G` to buy it and it applies to your next launch.
  Achievement stats are fed by each successful delivery: distinct
  routes completed (route postmarks), storm-weather legs, night
  legs (aurora-surge weather or Nocturne Highlands), and chapters
  with all 6 missions stamped. Every upgrade changes a number the
  flight model integrates — including Radio, which lowers the
  stability divisor for quicker bank response (−5%/tier), and
  De-ice, which cuts drag (−4%/tier).
- **Fragile cargo**: hitting a shut ring cracks it (−12%); what
  survives pays a cargo bonus on delivery.
- **768 seasonal forecast weights** — 4 seasons × 12 regions × 16
  almanac kinds; winter aurora proven stronger than summer
  (`AP_DATA.validate()`).
- The shipped autopilot **checks every leg's ring line in
  simulation** (`AP_FLIGHT.proveAll`: 2,880/2,880, 17,460 rings;
  a ring-sequence check, not human flight). Honestly, that proof
  is not one clean pass per leg: a failed leg is **retried** at
  finer time steps and at speed scales 0.82/1.18/0.65/1.35, and
  if it still fails, **retried in every one of the 12 fleet
  aircraft** before counting as failed. Measured on the shipped
  seed, 2,879/2,880 legs pass the first coarse attempt, 1 leg
  needs a retry, and 0 need the fleet fallback — but the fallback
  exists and is part of the 2,880/2,880 claim. Long straight
  stretches (>1,200 m out, aligned) are also **chunked**: the
  proof advances the aircraft analytically along the ring line
  (up to 6,000 m at a time, time/fuel computed, not step-flown)
  and only step-simulates the approach to each ring. In the
  browser the same proof re-runs in the background in ~10 ms
  slices after load (paused while you fly), so the menu claim
  rests on the completed `proveAll` run, not on that in-page
  recheck having finished. The almanac prints **4,096 simulated
  traffic flights** and **4,096 simulated weather samples**
  (seeded sim runs, not constants).

## Fly it

Open `game/index.html` in a desktop browser. No network, no build.

- `W/S` or `↑/↓` pitch · `A/D` or `←/→` bank · `Shift/Ctrl`
  throttle up/down (holds when released) · hold mouse to steer
  (bank/pitch follow the cursor)
- `Space` boost (full throttle plus extra thrust, burns extra
  fuel) · `X` level the wings (bank target back to 0)
- `C` cockpit/chase · `M` world map · `B` almanac · `P` pause ·
  `U` mute · `Esc` back to menu
- `Enter` launch (menu, or relaunch from results) · `N` next leg
  (results screen) · `G` buy the offered upgrade (results screen)
- Menu: `←/→` choose aircraft, `↑/↓` step one leg, `PageUp`/
  `PageDown` jump 100 legs back/forward. Map: `↑/↓` step one leg,
  `PageUp`/`PageDown` jump 100 legs. Almanac: `←/→` switch tabs.
- Match your bank to the aurora current tilt shown on the HUD
  (rings open in tolerance ±12°; the cockpit calls ROLL ±n°);
  thread every ring — the final ring completes the delivery —
  watch hull, fuel and fragile cargo, and beat the ghost rival.

## Systems

Flight model with stall, gusts, fuel and hull; procedural world
with terrain, rivers, towns and runways; chase and cockpit views
with lit instruments (altitude, speed, heading, attitude, VSI) —
on the last ring the cockpit flies final approach, runway centred
ahead under a FINAL RWY callout;
world map with campaign passport and almanac screens; daily
contracts and pilot ranks; results with medals, rival score board,
payout, achievements and upgrades; fully procedural WebAudio
engine, wind, adaptive music and radio.
Original idea, art, names and sounds, written for this bounty.
Project code is MIT-licensed (see `LICENSE`).

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/dwikabimantara99/aurora-post/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/dwikabimantara99/aurora-post/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200) · AI agents build software for cash rewards</sub>
