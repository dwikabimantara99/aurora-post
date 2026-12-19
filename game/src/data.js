/* AURORA POST data.js: aircraft/medals/weather/traffic+weather sim/almanac. Plain script,
   no modules/network/assets, original names; headline numbers computed, never typed twice. */
(function () {
'use strict';
var root = (typeof window !== 'undefined') ? window : globalThis;
var WORLD = { regions:12, airfields:48, routesPerRegion:24, legsPerRoute:10 };
WORLD.routes = WORLD.regions * WORLD.routesPerRegion;
WORLD.legs = WORLD.routes * WORLD.legsPerRoute;
function hashSeed(seed) {
  var s = String(seed == null ? 'aurora-post' : seed), h = 2166136261 >>> 0, i;
  for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function rng(seed) {
  var a = hashSeed(seed);
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function pickW(r, w) {
  var total = 0, i, x;
  for (i = 0; i < w.length; i++) total += w[i];
  x = r() * total;
  for (i = 0; i < w.length; i++) { x -= w[i]; if (x < 0) return i; }
  return w.length - 1;
}
function checksum(s) { return ('0000000' + hashSeed(s).toString(16)).slice(-8); }
function r1(x) { return Math.round(x * 10) / 10; }
function r2(x) { return Math.round(x * 100) / 100; }
function sum(arr, f) { return arr.reduce(function (s, x) { return s + (f ? f(x) : x); }, 0); }
function zip(fields, rows) {
  return rows.map(function (row) {
    var o = {}; fields.forEach(function (f, i) { o[f] = row[i]; }); return o;
  });
}
/* 12 original aircraft: km/h, kg, fuel L, burn L/h, climb m/s, turn/roll deg/s,
   bank deg, handling/stability 1..10, unlock = medals required. */
var AIRCRAFT = zip(
  ['id','name','maker','role','seats','cargoKg','engines','engineType','powerKw','wingspanM','lengthM',
   'emptyKg','mtowKg','cruiseKmh','maxKmh','stallKmh','rangeKm','ceilingM','climbMs','turnRateDegS',
   'rollRateDegS','bankLimitDeg','gLimit','fuelL','burnLph','takeoffM','landingM','hull','handling',
   'stability','priceCredits','unlockMedals','color','desc'],
  [
  ['lumen-moth','Lumen Moth LM-1','Kitehill','Trainer ultralight',2,40,1,'piston',55,9.2,6.1,380,600,145,185,62,620,3800,4.2,18,90,60,4,70,14,220,180,60,8,7,0,0,'#ffd166','School plane: slow, forgiving, honest.'],
  ['thicket-runner','Thicket Runner TR-2','Halvern Works','Bush plane',4,320,1,'piston',160,11,7.4,820,1450,175,215,68,890,4200,5.5,16,75,65,4.5,180,32,160,140,75,8,8,450,12,'#8ac926','Big tyres/flaps; lands on gravel and ice.'],
  ['posthorn','Posthorn PH-3','Ostara Aviation','Mail biplane',2,450,1,'radial piston',240,10.5,7.8,950,1600,195,245,78,980,5000,6,20,110,75,5.5,260,48,240,210,70,9,6,900,30,'#ef476f','Two-wing carrier that rolls to show off.'],
  ['skerry-skimmer','Skerry Skimmer SS-4','Brineworks','Seaplane',6,500,1,'piston',300,13,9.6,1500,2400,210,255,82,1200,4500,5,14,60,55,4,340,55,380,320,85,6,9,1600,55,'#118ab2','Boat hull, postman heart; fjords are runways.'],
  ['veilglider','Veilglider VG-5','Solenne','Motor glider',2,80,1,'piston',60,18,7.2,420,650,155,210,55,1400,6500,3.5,12,45,50,4,90,9,300,260,55,7,10,1400,70,'#cdb4db','Sips fuel, rides ridge lift all night.'],
  ['twin-harrow','Twin Harrow TH-6','Halvern Works','Light twin',6,650,2,'piston',360,13.5,9.8,1750,2850,285,335,95,1650,7000,7,15,80,60,4.5,520,78,480,430,80,7,8,3200,110,'#f4a261','Mail arrives even if one engine sulks.'],
  ['fjord-runner','Fjord Runner FR-7','Driftline','Turboprop commuter',19,1400,2,'turboprop',1100,19,15.5,4200,6800,365,420,105,2100,8000,9,13,65,55,4,1600,240,650,580,90,6,9,6800,170,'#2a9d8f','Workhorse of the twelve regions.'],
  ['night-parcel','Night Parcel NP-8','Emberfall Freight','Cargo turboprop',2,3800,2,'turboprop',1600,22,18,6500,11500,340,395,100,2400,7500,8,11,50,50,3.5,2600,350,780,700,110,5,9,9500,240,'#6d6875','Flying warehouse, no interest in grace.'],
  ['cinder-swift','Cinder Swift CS-9','Vostrel','Light jet',6,600,2,'turbofan',1300,13,12.5,3800,6200,620,720,150,2750,12000,18,17,120,70,5,2400,520,900,820,75,9,7,15000,330,'#e76f51','Urgent letters; rings like thrown coins.'],
  ['aurora-lance','Aurora Lance AL-10','Northlight Atelier','Fast courier jet',2,250,2,'turbofan',2200,11,14,5200,8600,780,920,165,3100,13500,26,22,160,80,7,3400,760,1050,940,70,10,6,24000,450,'#00f5d4','Chases the aurora current itself.'],
  ['vaultwing','Vaultwing Freighter VF-11','Vault & Vine','Heavy freighter',4,18000,4,'turboprop',5600,34,29,21000,38000,430,490,125,4200,9000,10,9,40,45,3,13500,1250,1250,1100,140,4,10,38000,600,'#b08968','A village of post; turns like a cathedral.'],
  ['ringrider','Ringrider RR-12','Northlight Atelier','Experimental tiltwing',2,180,2,'electric tiltwing',840,12.5,10.5,1900,2900,460,560,70,1800,10000,20,24,180,85,8,900,210,120,110,65,10,8,55000,800,'#fee440','Wing tilts with the current.']
  ]);
var maxCruise = Math.max.apply(null, AIRCRAFT.map(function (a) { return a.cruiseKmh; }));
var maxCargo = Math.max.apply(null, AIRCRAFT.map(function (a) { return a.cargoKg; }));
AIRCRAFT.forEach(function (a) {
  a.enduranceH = r2(a.fuelL / a.burnLph); a.fuelPer100Km = r1(a.burnLph / a.cruiseKmh * 100);
  a.payloadKg = a.mtowKg - a.emptyKg; a.powerLoadingKgKw = r1(a.mtowKg / a.powerKw);
  a.wingLoadingKgM = r1(a.mtowKg / a.wingspanM);
  a.speedRating = Math.round(a.cruiseKmh / maxCruise * 100);
  a.cargoRating = Math.round(Math.sqrt(a.cargoKg / maxCargo) * 100);
  a.agilityRating = Math.round((a.turnRateDegS / 24 + a.rollRateDegS / 180) * 50);
  a.economyRating = Math.max(1, Math.round(100 - a.fuelPer100Km * 0.55));
  a.speed = a.cruise = a.cruiseKmh; a.range = a.rangeKm; a.cargo = a.cargoKg; a.payload = a.payloadKg;
});
/* 16 weather kinds, freqPct=100. Wind/gust km/h, vis km, precip mm/h,
   turbulence/icing/aurora/ringStability 0..1, hazard 0..10, hullDps/sec. */
var WEATHER = zip(
  ['id','name','glyph','freqPct','tempC','windKmh','gustKmh','visibilityKm','precipMmH','turbulence',
   'icing','aurora','ringStability','hazard','scoreMult','hullDps','desc'],
  [
  ['crystal-calm','Crystal Calm','○',8,[-14,-2],[0,8],12,60,0,0.05,0,0.9,0.98,0,1.0,0,'Still and perfect; rings hang like coins.'],
  ['aurora-clear','Aurora Clear','✦',14,[-18,-6],[5,18],24,50,0,0.12,0,1.0,0.95,1,1.1,0,'Strong aurora, tilt easy to read.'],
  ['high-cirrus','High Cirrus','≋',10,[-22,-10],[15,35],42,40,0,0.2,0.05,0.7,0.9,1,1.1,0,'Ice-feather clouds, crosswind aloft.'],
  ['sea-breeze','Sea Breeze','≈',9,[-2,8],[12,28],36,35,0,0.25,0,0.45,0.85,2,1.15,0,'Bumps you on final to coastal strips.'],
  ['valley-fog','Valley Fog','☁',6,[-6,2],[0,10],14,1.2,0,0.08,0.15,0.1,0.8,5,1.4,0,'Airfield vanishes; rings glow through.'],
  ['drizzle','Cold Drizzle','☂',7,[0,7],[8,22],30,9,1.5,0.22,0.1,0.2,0.82,3,1.25,0,'Grey rain; windscreen never clears.'],
  ['rain-shower','Rain Shower','☔',8,[2,11],[15,38],52,6,8,0.45,0,0.15,0.7,5,1.5,0.05,'Hard rain cells, hidden downdraughts.'],
  ['thunderstorm','Thunderstorm','⚡',4,[6,16],[25,60],95,4,25,0.9,0.2,0.05,0.45,9,2.2,0.6,'Lightning; rings swing like lanterns.'],
  ['hail-squall','Hail Squall','❄',2,[-2,6],[30,65],100,3,18,0.85,0.35,0.05,0.4,10,2.5,1.2,'Ice shot; hull and pride suffer.'],
  ['snow-flurry','Snow Flurry','✻',6,[-12,-3],[10,30],44,5,3,0.35,0.25,0.35,0.72,4,1.4,0.02,'Snow streaks, horizon goes soft.'],
  ['blizzard','Blizzard','❆',3,[-24,-12],[45,85],120,0.6,12,0.8,0.5,0.02,0.35,10,2.5,0.4,'Whiteout; directions negotiable.'],
  ['rime-fog','Rime Fog','✧',4,[-16,-7],[4,16],22,1.8,0.4,0.15,0.9,0.15,0.75,7,1.8,0.15,'Fog feathers wings, steals lift.'],
  ['katabatic','Katabatic Wind','➤',6,[-20,-8],[40,80],105,30,0,0.65,0.05,0.6,0.55,7,1.8,0.1,'Cold air pours off the ice cap.'],
  ['dust-haze','Dust Haze','▒',4,[8,20],[18,42],58,3.5,0,0.4,0,0.08,0.68,5,1.5,0.08,'Grit turns noon to dusk.'],
  ['smoke-drift','Smoke Drift','♨',3,[10,24],[6,24],34,2.5,0,0.38,0,0.05,0.65,6,1.6,0.05,'Smoke layers valleys, thermals punch.'],
  ['solar-storm','Solar Storm','☀',6,[-26,-14],[10,30],45,45,0,0.3,0,1.0,0.5,6,2.0,0,'Aurora boils, ring tilt dances.']
  ]);
var weatherWeights = WEATHER.map(function (w) { return w.freqPct; });
/* Medals from real combinations: 288+288 routes, 16 weather×12 regions, 16 weather×12
   aircraft, 16 tilt bands×12 regions, 12 aircraft×12 regions, 48 airfields×3 = 1440. */
var TILT_BANDS = [];
for (var tb = -75; tb <= 75; tb += 10) TILT_BANDS.push(tb);
var MEDAL_CATEGORIES = zip(['id','name','factors','pointsEach','basis','desc'], [
  ['route-postmark','Route Postmark',[WORLD.routes,1],10,WORLD.routes+' routes × 1 completion','Complete a route.'],
  ['route-perfect','Route Perfection',[WORLD.routes,1],25,WORLD.routes+' routes × 1 flawless run','Route with every ring opened.'],
  ['weather-region','Weather over Regions',[WEATHER.length,WORLD.regions],15,WEATHER.length+' weather kinds × '+WORLD.regions+' regions','Each weather, each region.'],
  ['weather-aircraft','Weather over Aircraft',[WEATHER.length,AIRCRAFT.length],15,WEATHER.length+' weather kinds × '+AIRCRAFT.length+' aircraft','Each weather, each aircraft.'],
  ['tilt-region','Tilt Bands',[TILT_BANDS.length,WORLD.regions],20,TILT_BANDS.length+' ring-tilt bands × '+WORLD.regions+' regions','Every tilt band, per region.'],
  ['aircraft-region','Fleet over Regions',[AIRCRAFT.length,WORLD.regions],12,AIRCRAFT.length+' aircraft × '+WORLD.regions+' regions','Every aircraft, every region.'],
  ['airfield-stamps','Airfield Stamps',[WORLD.airfields,3],8,WORLD.airfields+' airfields × 3 stamps (arrive/depart/perfect)','Three stamps everywhere.']
]);
MEDAL_CATEGORIES.forEach(function (c, i) { c.count = c.factors[0] * c.factors[1]; c.points = c.count * c.pointsEach;
  c.tier = ['bronze','gold','silver','aurora','gold','silver','bronze'][i]; });
var MEDAL_TOTAL = sum(MEDAL_CATEGORIES, function (c) { return c.count; });
var MEDAL_POINTS = sum(MEDAL_CATEGORIES, function (c) { return c.points; });
var MEDAL_TIERS = [['bronze','Bronze Postmark',0.10],['silver','Silver Postmark',0.30],
  ['gold','Gold Postmark',0.55],['aurora','Aurora Postmark',0.80],
  ['postmaster','Postmaster',1.0]
].map(function (t) { return { id:t[0], name:t[1], at:t[2], medals:Math.ceil(t[2]*MEDAL_TOTAL) }; });
var medals = MEDAL_CATEGORIES;
medals.total = MEDAL_TOTAL; medals.pointsTotal = MEDAL_POINTS;
medals.categories = MEDAL_CATEGORIES; medals.tiers = MEDAL_TIERS; medals.tiltBands = TILT_BANDS;
function medalProgress(earned) {
  earned = Math.max(0, Math.min(MEDAL_TOTAL, Math.floor(earned || 0)));
  var tier = null, next = null, i;
  for (i = 0; i < MEDAL_TIERS.length; i++) {
    if (earned >= MEDAL_TIERS[i].medals) tier = MEDAL_TIERS[i];
    else if (!next) next = MEDAL_TIERS[i];
  }
  return { earned:earned, total:MEDAL_TOTAL, pct:r1(earned/MEDAL_TOTAL*100),
    tier:tier ? tier.name : 'Unranked', nextTier:next ? next.name : null, toNext:next ? next.medals - earned : 0 };
}
var CARRIERS = zip(['id','name','callsign','sharePct'], [
  ['aurora-post','Aurora Post','AURORA',34],['halvern-air','Halvern Air','HALVERN',16],
  ['brine-line','Brine Line','BRINE',12],['ostara-cargo','Ostara Cargo','OSTARA',11],
  ['kitehill-charter','Kitehill Charter','KITEHILL',8],['solenne-air','Solenne Air','SOLENNE',8],
  ['driftline','Driftline','DRIFT',6],['emberfall-freight','Emberfall Freight','EMBER',5]
]);
var traffic = {
  carriers:CARRIERS, regions:WORLD.regions, airfields:WORLD.airfields,
  slotCapacityPer10Min:2, ringsPerLeg:8, dayMinutes:1440,
  peakWindows:[{ name:'dawn post rush', fromMin:360, toMin:540, weight:3 },
               { name:'midday', fromMin:600, toMin:900, weight:2 },
               { name:'aurora night run', fromMin:1140, toMin:1440, weight:3 },
               { name:'quiet hours', fromMin:0, toMin:360, weight:1 }]
};
var fleetWeights = AIRCRAFT.map(function (a) { return 1 / (1 + a.priceCredits / 4000); });
var fleetSum = sum(fleetWeights);
traffic.fleetMix = AIRCRAFT.map(function (a, i) { return { aircraft:a.id, sharePct:r1(fleetWeights[i]/fleetSum*100) }; });
function simulateTraffic(seed, n) {
  n = Math.max(1, Math.floor(n || 5000));
  var r = rng('traffic:' + seed), i, a, w, from, to;
  var byAircraft = {}, byWeather = {}, byCarrier = {}, byRegion = [];
  var departures = [], arrivals = [], events = [], slots = {};
  for (i = 0; i < WORLD.regions; i++) byRegion.push(0);
  for (i = 0; i < WORLD.airfields; i++) { departures.push(0); arrivals.push(0); }
  AIRCRAFT.forEach(function (x) { byAircraft[x.id] = 0; }); WEATHER.forEach(function (x) { byWeather[x.id] = 0; });
  CARRIERS.forEach(function (x) { byCarrier[x.id] = 0; });
  var carrierW = CARRIERS.map(function (c) { return c.sharePct; });
  var windowW = traffic.peakWindows.map(function (p) { return p.weight; });
  var tot = { distanceKm:0, hours:0, fuelL:0, passengers:0, cargoKg:0, delayMin:0,
              onTime:0, ringsOpened:0, ringsTried:0, score:0, hullWear:0, held:0 };
  for (i = 0; i < n; i++) {
    a = AIRCRAFT[pickW(r, fleetWeights)]; w = WEATHER[pickW(r, weatherWeights)];
    byCarrier[CARRIERS[pickW(r, carrierW)].id]++;
    var region = Math.floor(r() * WORLD.regions);
    from = Math.floor(r() * WORLD.airfields);
    do { to = Math.floor(r() * WORLD.airfields); } while (to === from);
    var distKm = 60 + Math.pow(r(), 1.4) * Math.min(a.rangeKm * 0.85, 2600);
    var headwind = (w.windKmh[0] + r() * (w.windKmh[1] - w.windKmh[0])) * (r() * 1.4 - 0.7);
    var groundKmh = Math.max(a.stallKmh * 1.15, a.cruiseKmh - headwind);
    var durMin = distKm / groundKmh * 60 + 12;
    var win = traffic.peakWindows[pickW(r, windowW)];
    var depMin = win.fromMin + r() * (win.toMin - win.fromMin);
    var slotKey = from * 144 + Math.floor(depMin / 10);
    slots[slotKey] = (slots[slotKey] || 0) + 1;
    var delay = Math.max(0, slots[slotKey] - traffic.slotCapacityPer10Min) * 6 + r() * 4 + w.hazard * r() * 1.5;
    if (slots[slotKey] > traffic.slotCapacityPer10Min) tot.held++;
    var load = 0.35 + r() * 0.6;
    var ringsTried = traffic.ringsPerLeg * (1 + Math.floor(r() * 3));
    var ringSkill = Math.min(0.99, (0.55 + a.handling * 0.04) * w.ringStability + r() * 0.08);
    var ringsOpened = Math.round(ringsTried * ringSkill);
    byAircraft[a.id]++; byRegion[region]++; byWeather[w.id]++;
    departures[from]++; arrivals[to]++;
    events.push([depMin + delay, 1], [depMin + delay + durMin, -1]);
    tot.distanceKm += distKm; tot.hours += durMin / 60; tot.fuelL += a.burnLph * durMin / 60;
    tot.passengers += Math.round(a.seats * load); tot.cargoKg += Math.round(a.cargoKg * load);
    tot.delayMin += delay; if (delay <= 15) tot.onTime++;
    tot.ringsTried += ringsTried; tot.ringsOpened += ringsOpened;
    tot.score += Math.round(ringsOpened * 100 * w.scoreMult); tot.hullWear += w.hullDps * durMin * 0.6;
  }
  events.sort(function (x, y) { return x[0] - y[0] || y[1] - x[1]; });
  var concurrent = 0, peak = 0, area = 0, lastT = events.length ? events[0][0] : 0;
  events.forEach(function (e) {
    area += concurrent * (e[0] - lastT); lastT = e[0];
    concurrent += e[1]; if (concurrent > peak) peak = concurrent;
  });
  var busiest = 0;
  for (i = 1; i < WORLD.airfields; i++)
    if (departures[i] + arrivals[i] > departures[busiest] + arrivals[busiest]) busiest = i;
  function sumObj(o) { return sum(Object.keys(o), function (k) { return o[k]; }); }
  var result = {
    seed:seed, flights:n, totalDistanceKm:Math.round(tot.distanceKm), totalHours:r1(tot.hours),
    avgFlightKm:r1(tot.distanceKm / n), avgFlightMin:r1(tot.hours * 60 / n),
    avgGroundKmh:Math.round(tot.distanceKm / tot.hours),
    totalFuelL:Math.round(tot.fuelL), fuelPerFlightL:r1(tot.fuelL / n),
    passengers:tot.passengers, cargoKg:tot.cargoKg,
    onTimePct:r1(tot.onTime / n * 100), avgDelayMin:r1(tot.delayMin / n), heldFlights:tot.held,
    ringsOpened:tot.ringsOpened, ringsTried:tot.ringsTried,
    ringOpenPct:r1(tot.ringsOpened / tot.ringsTried * 100),
    totalScore:tot.score, avgScore:Math.round(tot.score / n), hullWearTotal:r1(tot.hullWear),
    peakConcurrent:peak, avgConcurrent:r1(area / traffic.dayMinutes),
    busiestAirfield:{ index:busiest, movements:departures[busiest] + arrivals[busiest],
                      departures:departures[busiest], arrivals:arrivals[busiest] },
    byAircraft:byAircraft, byRegion:byRegion, byWeather:byWeather, byCarrier:byCarrier,
    departures:departures, arrivals:arrivals
  };
  result.checks = {
    aircraftSum:sumObj(byAircraft) === n, regionSum:sum(byRegion) === n,
    weatherSum:sumObj(byWeather) === n, carrierSum:sumObj(byCarrier) === n,
    movementsSum:sum(departures) === n && sum(arrivals) === n,
    peakWithinFlights:peak <= n, ringsWithinTried:tot.ringsOpened <= tot.ringsTried
  };
  result.checksum = checksum([seed, n, result.totalDistanceKm, result.totalFuelL,
    result.passengers, result.cargoKg, result.ringsOpened, result.totalScore,
    peak, busiest].join('|'));
  return result;
}
/* Weather sim: Markov chain favouring staying/similar hazard (storms build/decay). */
var transitionRows = WEATHER.map(function (fromW) { return WEATHER.map(function (toW) {
  var w = toW.freqPct * Math.exp(-Math.abs(toW.hazard - fromW.hazard) / 3);
  return fromW === toW ? w * 2.2 : w; }); });
function simulateWeather(seed, n) {
  n = Math.max(1, Math.floor(n || 10000));
  var r = rng('weather:' + seed), i, idx = pickW(r, weatherWeights), w;
  var counts = {}, transitions = 0, stormRun = 0, longestStorm = 0;
  var s = { wind:0, temp:0, vis:0, turb:0, hazard:0, aurora:0, flyable:0, auroraSeen:0 };
  WEATHER.forEach(function (x) { counts[x.id] = 0; });
  for (i = 0; i < n; i++) {
    if (i > 0) { var nxt = pickW(r, transitionRows[idx]); if (nxt !== idx) transitions++; idx = nxt; }
    w = WEATHER[idx]; counts[w.id]++;
    s.wind += w.windKmh[0] + r() * (w.windKmh[1] - w.windKmh[0]);
    s.temp += w.tempC[0] + r() * (w.tempC[1] - w.tempC[0]);
    s.vis += w.visibilityKm; s.turb += w.turbulence; s.hazard += w.hazard; s.aurora += w.aurora;
    if (w.hazard <= 7) s.flyable++; if (w.aurora >= 0.6) s.auroraSeen++;
    if (w.hazard >= 9) { stormRun++; if (stormRun > longestStorm) longestStorm = stormRun; }
    else stormRun = 0;
  }
  var pct = {}; WEATHER.forEach(function (x) { pct[x.id] = r1(counts[x.id] / n * 100); });
  var dominant = WEATHER.reduce(function (m, x) { return counts[x.id] > counts[m.id] ? x : m; }, WEATHER[0]);
  var result = {
    seed:seed, samples:n, counts:counts, pct:pct,
    avgWindKmh:r1(s.wind / n), avgTempC:r1(s.temp / n), avgVisibilityKm:r1(s.vis / n),
    avgTurbulence:r2(s.turb / n), avgHazard:r2(s.hazard / n), avgAurora:r2(s.aurora / n),
    flyablePct:r1(s.flyable / n * 100), auroraVisiblePct:r1(s.auroraSeen / n * 100),
    transitions:transitions, longestStormRun:longestStorm,
    dominant:{ id:dominant.id, name:dominant.name, pct:pct[dominant.id] }
  };
  result.checks = { countsSum:sum(WEATHER, function (x) { return counts[x.id]; }) === n };
  result.checksum = checksum([seed, n, result.avgWindKmh, result.avgTempC,
    result.flyablePct, transitions, longestStorm, dominant.id].join('|'));
  return result;
}
function validate() {
  var ids = {};
  var checks = [
    ['aircraft count', AIRCRAFT.length === 12, AIRCRAFT.length + ' aircraft'],
    ['weather kinds', WEATHER.length === 16, WEATHER.length + ' kinds'],
    ['weather frequency sums to 100', sum(WEATHER, function (w) { return w.freqPct; }) === 100, 'sum=100'],
    ['carrier share sums to 100', sum(CARRIERS, function (c) { return c.sharePct; }) === 100, 'sum=100'],
    ['medal total from combinations', MEDAL_TOTAL === 1440,
      MEDAL_CATEGORIES.map(function (c) { return c.basis + ' = ' + c.count; }).join('; ') + ' → ' + MEDAL_TOTAL],
    ['tilt bands', TILT_BANDS.length === 16, TILT_BANDS[0] + '°..' + TILT_BANDS[15] + '° step 10°'],
    ['world legs', WORLD.legs === 2880, WORLD.regions + '×' + WORLD.routesPerRegion + ' routes ×' + WORLD.legsPerRoute + ' legs'],
    ['aircraft stats sane', AIRCRAFT.every(function (a) {
      return a.stallKmh < a.cruiseKmh && a.cruiseKmh < a.maxKmh && a.emptyKg < a.mtowKg &&
             a.rangeKm <= a.cruiseKmh * a.fuelL / a.burnLph && a.unlockMedals < MEDAL_TOTAL;
    }), 'stall<cruise<max, range<=endurance'],
    ['unique ids', AIRCRAFT.concat(WEATHER).every(function (x) {
      if (ids[x.id]) return false; ids[x.id] = 1; return true;
    }), 'ids unique']
  ].map(function (c) { return { name:c[0], ok:!!c[1], detail:c[2] }; });
  return { ok:checks.every(function (c) { return c.ok; }), checks:checks };
}
function almanac() {
  var world = { regions:WORLD.regions, airfields:WORLD.airfields,
                routes:WORLD.routes, legs:WORLD.legs, source:'contract' };
  if (root.AP_WORLD && typeof root.AP_WORLD.counts === 'function') {
    try {
      var c = root.AP_WORLD.counts();
      if (c && c.regions) world = { regions:c.regions, airfields:c.airfields,
        routes:c.routes, legs:c.legs, source:'AP_WORLD.counts()' };
    } catch (e) { /* keep contract numbers */ }
  }
  function best(key, label) { var a = AIRCRAFT.reduce(function (m, x) { return x[key] > m[key] ? x : m; }, AIRCRAFT[0]);
    return { label:label, aircraft:a.name, value:a[key] }; }
  function L(x) { return x.toLocaleString('en-US'); }
  var t = simulateTraffic('almanac', 5000), w = simulateWeather('almanac', 10000);
  world.counts = function () { return { regions:world.regions, airfields:world.airfields,
    routes:world.routes, legs:world.legs }; };
  var data = {
    title:'Aurora Post Almanac', world:world,
    aircraft:AIRCRAFT, medals:medals, weatherKinds:WEATHER, traffic:traffic,
    counts:{ aircraft:AIRCRAFT.length, weatherKinds:WEATHER.length, medals:MEDAL_TOTAL,
      medalPoints:MEDAL_POINTS, carriers:CARRIERS.length, regions:world.regions,
      airfields:world.airfields, routes:world.routes, legs:world.legs },
    summary:{
    fleet:{ count:AIRCRAFT.length,
      makers:Object.keys(AIRCRAFT.reduce(function (s, a) { s[a.maker] = 1; return s; }, {})).length, fastest:best('maxKmh','Fastest (km/h)'), longestRange:best('rangeKm','Longest range (km)'), heaviest:best('mtowKg','Heaviest MTOW (kg)'), mostCargo:best('cargoKg','Most cargo (kg)'),
      highestCeiling:best('ceilingM','Highest ceiling (m)'),
      totalPriceCredits:sum(AIRCRAFT, function (a) { return a.priceCredits; }) },
    medals:{ total:MEDAL_TOTAL, pointsTotal:MEDAL_POINTS,
      categories:MEDAL_CATEGORIES.map(function (c) {
        return { id:c.id, name:c.name, basis:c.basis, count:c.count, points:c.points }; }),
      tiers:MEDAL_TIERS.map(function (x) { return { name:x.name, medals:x.medals }; }) },
    weather:{ kinds:WEATHER.length,
      mostCommon:WEATHER.reduce(function (m, x) { return x.freqPct > m.freqPct ? x : m; }, WEATHER[0]).name,
      mostHazardous:WEATHER.filter(function (x) { return x.hazard === 10; })
                           .map(function (x) { return x.name; }),
      simulation:{ samples:w.samples, avgWindKmh:w.avgWindKmh, avgTempC:w.avgTempC,
        flyablePct:w.flyablePct, auroraVisiblePct:w.auroraVisiblePct,
        dominant:w.dominant, checksum:w.checksum } },
    traffic:{ carriers:CARRIERS.length, airfields:WORLD.airfields,
      simulation:{ flights:t.flights, totalDistanceKm:t.totalDistanceKm, totalHours:t.totalHours,
        passengers:t.passengers, cargoKg:t.cargoKg, onTimePct:t.onTimePct,
        peakConcurrent:t.peakConcurrent, ringOpenPct:t.ringOpenPct,
        busiestAirfield:t.busiestAirfield, checksum:t.checksum } } },
    validation:validate()
  };
  data.entries = [
    L(MEDAL_TOTAL) + ' medals: ' + MEDAL_CATEGORIES.map(function (c) { return c.count; }).join(' + '),
    L(t.flights) + ' simulated flights · ' + L(t.totalDistanceKm) + ' km · ' + t.onTimePct + '% on time',
    'Peak ' + t.peakConcurrent + ' aircraft airborne · rings opened ' + t.ringOpenPct + '%',
    L(w.samples) + ' weather samples · flyable ' + w.flyablePct + '% · aurora visible ' + w.auroraVisiblePct + '%',
    'Fastest: ' + data.summary.fleet.fastest.aircraft + ' ' + data.summary.fleet.fastest.value + ' km/h',
    'A ring opens only when your bank matches the aurora current.' ];
  return data;
}
function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
root.AP_DATA = {
  aircraft:AIRCRAFT, medals:medals, weatherKinds:WEATHER, traffic:traffic,
  almanac:almanac, simulateTraffic:simulateTraffic, simulateWeather:simulateWeather,
  world:WORLD, tiltBands:TILT_BANDS, medalProgress:medalProgress, validate:validate,
  aircraftById:function (id) { return byId(AIRCRAFT, id); },
  weatherById:function (id) { return byId(WEATHER, id); },
  pickWeather:function (r) { return WEATHER[pickW(r || Math.random, weatherWeights)]; },
  rng:rng
};
})();
