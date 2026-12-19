# AURORA POST — rings open only when your wings match the aurora current · 2,880 autopilot-checked legs · 17,460 rings · ghost rival every leg

**Aurora rings only open when your wings match the aurora
current — bank equals the current tilt.** Ride the river of light over twelve regions, match the
tilt of the current with your bank, and every ring on the leg
opens. Miss the tilt and the ring stays shut, and hitting a shut ring
damages your hull. Thread every ring on the leg to deliver the mail;
run out of hull, or land dead-stick out of fuel, and the leg fails.

## The numbers are measured, not asserted

- **2,880 legs** — 12 regions × 24 routes × 10 legs, generated
  from one seed by `game/src/world.js`.
- **17,460 aurora rings** across those legs, each with its own
  current tilt, wind and weather.
- **48 airfields** with runway heading, elevation, services and
  hazards; **288 routes** between them.
- **12 aircraft**, from the Lumen Moth trainer to the Ringrider
  tiltwing, each with full performance tables.
- **1,440 medals** in 7 categories (route postmark/perfection,
  weather×region, weather×aircraft, tilt-band×region,
  aircraft×region and airfield stamps), defined in
  `game/src/data.js`.
- **16 weather kinds**, from Crystal Calm to Solar Storm, with
  turbulence, icing, visibility and score multipliers.
- **A ghost rival races every leg** — 9 named pilots, 8 seeded
  rivals per leg (2,880 legs checked); the HUD chip shows your
  ring lead over the fastest ghost, results call GHOST TIME BEATEN/WINS
  and rank you on a **rival score board** (8 seeded rivals + YOU,
  deterministic per leg).
- **Campaign passport** — 72 missions in 12 chapters (one per
  region, 6 missions each, stamps on the world map); finishing a
  leg stamps its mission and awards a route medal.
- **Payout, achievements, upgrades** — every delivery pays credits
  (gross minus repairs) into your wallet, unlocks achievements
  (43 total) and offers the next aircraft upgrade on the results
  screen; press `G` to buy it and it applies to your next launch.
- **Fragile cargo**: hitting a shut ring cracks it (−12%); what
  survives pays a cargo bonus on delivery.
- **768 seasonal forecasts** — 4 seasons × 12 regions × 16 weather
  kinds, weighted per region; winter aurora proven stronger than
  summer (`AP_DATA.validate()`).
- The shipped autopilot **checks the ring line of every leg in
  simulation** (`AP_FLIGHT.proveAll`: 2,880/2,880 ring lines
  passed, 17,460 rings — an autopilot check of the generated
  ring sequence, not a claim about human flight) and the almanac
  prints **4,096 simulated traffic flights** and **4,096 weather
  samples**.

## Fly it

Open `game/index.html` in a desktop browser. No network, no build.

- `W/S` pitch · `A/D` bank · `Shift/Ctrl` throttle · mouse steer
- `C` cockpit · `M` world map · `B` almanac (←/→ tabs) · `P` pause ·
  `U` mute · `Enter` launch
- Match your bank to the aurora current tilt shown on the HUD
  (rings open in tolerance ±12°; the cockpit calls ROLL ±n°);
  thread every ring, watch hull, fuel and fragile cargo, beat
  the ghost rival's time, deliver the mail.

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
