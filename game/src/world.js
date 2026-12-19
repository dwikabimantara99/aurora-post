/* AURORA POST - world generator (plain script, no modules/assets/network).
 * Mechanic: aurora rings only open when your wings are level with the aurora
 * current, so each ring carries that current's tilt at its position, sampled
 * from a smooth spatial field (auroraTiltAt) the pilot can learn.
 * Structure (proven by counts()/validate()): 12 regions x 4 airfields = 48,
 * 12 x 24 routes = 288, 288 x 10 legs = 2,880. A route is a closed mail
 * circuit (leg[i].to === leg[i+1].from, last leg home, all 4 fields);
 * routeById(id) resolves a route or leg id, legById(id) only legs.
 * Units: x = m east, z = m north, y = m above sea level; headings/wind dir
 * = deg clockwise from north; ring.tilt = deg of bank that opens the ring
 * (tiltRad too), ring.r = radius m; distance = m, par = seconds;
 * wind.speed = m/s (wind.kt too), wind.dir = direction wind blows FROM;
 * weather = kind string, full conditions in weatherDetail.
 * generate(seed): deterministic, mutates exported arrays in place. */
(function () {
'use strict';
var root = typeof window !== 'undefined' ? window : globalThis;
var DEG = Math.PI / 180;
function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
function round1(v) { return Math.round(v * 10) / 10; }
function pad2(n) { return (n < 10 ? '0' : '') + n; }
function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-'); }
function headingVec(deg) { var r = deg * DEG; return { x: Math.sin(r), z: Math.cos(r) }; }
function bearingOf(dx, dz) { return (Math.atan2(dx, dz) / DEG + 360) % 360; }
/* Seeded RNG: xmur3 hash + mulberry32, sub-streams per region/route. */
function hashSeed(str) {
  var h = 1779033703 ^ str.length, i;
  for (i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}
function makeRng(seed) {
  var a = (typeof seed === 'number' ? seed >>> 0 : hashSeed(String(seed))) || 1;
  function next() {
    a = (a + 0x6D2B79F5) >>> 0;
    var t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return { next: next,
    range: function (lo, hi) { return lo + next() * (hi - lo); },
    int: function (lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); },
    pick: function (arr) { return arr[Math.floor(next() * arr.length)]; },
    chance: function (p) { return next() < p; },
    shuffle: function (arr) {
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(next() * (i + 1)), t = arr[i]; arr[i] = arr[j]; arr[j] = t;
      }
      return arr;
    },
    weighted: function (weights) {
      var total = 0, i, roll;
      for (i = 0; i < weights.length; i++) total += weights[i];
      roll = next() * total;
      for (i = 0; i < weights.length; i++) { roll -= weights[i]; if (roll <= 0) return i; }
      return weights.length - 1;
    },
    sample: function (arr, n) {
      var idx = arr.map(function (_, i) { return i; }); this.shuffle(idx);
      return idx.slice(0, Math.min(n, arr.length)).sort(function (x, y) { return x - y; })
        .map(function (i) { return arr[i]; });
    }
  };
}
function subRng(seed, tag) { return makeRng(hashSeed(String(seed) + ':' + tag)); }
/* Value noise + fbm: seeded ground for region height fields. */
function lattice(ix, iz, seed) {
  var h = Math.imul(ix, 374761393) ^ Math.imul(iz, 668265263) ^ seed;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function smooth(t) { return t * t * (3 - 2 * t); }
function valueNoise(x, z, seed) {
  var ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
  var a = lattice(ix, iz, seed), b = lattice(ix + 1, iz, seed);
  var c = lattice(ix, iz + 1, seed), d = lattice(ix + 1, iz + 1, seed), u = smooth(fx), v = smooth(fz);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, z, seed, octaves) {
  var sum = 0, amp = 0.5, norm = 0, i;
  for (i = 0; i < octaves; i++) {
    sum += amp * valueNoise(x, z, seed + i * 1013904223);
    norm += amp; amp *= 0.5; x *= 2.03; z *= 1.97;
  }
  return sum / norm;
}
/* Weather kinds (wx weight order): label, vis km, turbulence, precip,
 * icing, ring factor, cloud base m. Bad weather widens rings. */
var WEATHER_KINDS = ['clear','fair','overcast','rain','snow','fog','storm','aurora'];
var WEATHER = {};
[['clear', 'Clear', 45, 0.04, 0, 0, 1.00, 2800, 3600],
 ['fair','Fair',32,0.12,0,0,1.02,2000,2800],
 ['overcast','Overcast',18,0.18,0.1,0.10,1.05,900,1500],
 ['rain','Rain',9,0.30,0.7,0,1.08,500,900],
 ['snow','Snow',6,0.28,0.8,0.35,1.10,400,800],
 ['fog','Fog',2.2,0.10,0.2,0.15,1.15,90,260],
 ['storm','Storm',5,0.85,1,0.25,1.18,300,600],
 ['aurora','Aurora surge',38,0.15,0,0,1.22,2600,3400]
].forEach(function (w) {
  WEATHER[w[0]] = { label: w[1], visKm: w[2], turbulence: w[3], precip: w[4],
    icing: w[5], ringFactor: w[6], cloudBase: [w[7], w[8]] };
});
/* 12 original regions: name, biome, climate, base/relief m, ridge, dune,
 * wavelength m, water m, tilt bias, wind dir/kt, temp, surface, wx
 * weights, palette [ground,accent,sky], hazards, motto. */
var REGION_DEFS = [
  ['Vesperine Tundra','tundra','subpolar',180,260,0.15,0.10,30000,-20,-14,315,14,-6,'packed gravel',[18,22,20,6,18,10,3,3],['#8fa3a8','#7ef0c9','#16283d'],['whiteout drift','caribou on strip','frost heave'],'Fly when light leans.'],
  ['Kallovar Fjords','fjord coast','maritime',60,780,0.75,0,22000,0,10,250,18,3,'shore gravel',[10,18,24,22,8,12,5,1],['#4d6b74','#ffd479','#101f2e'],['fjord downdraft','sea fog bank','gull flock'],'Letters cross cold water.'],
  ['Emberglass Wastes','volcanic ash','arid hot',420,520,0.45,0.50,26000,-40,22,120,12,27,'black cinders',[42,28,10,3,0,4,9,4],['#5a4638','#ff9a5c','#241a20'],['ash plume','hard thermals','heat mirage'],'The glass remembers fire.'],
  ['Threnody Pines','taiga','boreal',240,380,0.30,0.05,28000,-10,-8,290,11,-2,'grass/gravel',[14,24,22,10,16,10,2,2],['#33513f','#a8e6a1','#12241c'],['rime icing','moose on strip','low cloud deck'],'Pines keep the timetable.'],
  ['Salvaris Flats','salt pan','desert',90,70,0,0.35,34000,-30,6,80,16,24,'hard salt',[48,26,8,2,0,3,10,3],['#d8cfb8','#ffb35c','#2b2135'],['dust devil','salt glare','soft salt crust'],'White ground, honest wind.'],
  ['Mirelle Delta','marsh delta','humid',25,90,0.05,0,24000,2,-20,190,9,15,'raised planks',[12,22,24,20,2,16,3,1],['#4a6741','#c9f27e','#14261f'],['dawn bird flock','standing water','reed fog'],'The river signs parcels.'],
  ['Cryovane Glacier','ice cap','polar',900,640,0.55,0.20,32000,-60,-26,340,22,-18,'blue ice',[16,18,18,2,24,8,8,6],['#bcd6e2','#8ef2ff','#0b1a2e'],['katabatic gust','crevasse glare','whiteout'],'Cold is just slow light.'],
  ['Veldmere Steppe','steppe','continental',520,300,0.10,0.20,30000,-25,14,270,17,11,'short grass',[26,30,16,8,6,5,7,2],['#9a8f5a','#ffe08a','#1d2438'],['crosswind shear','dust wall','wild horses'],'Grass bends, post arrives.'],
  ['Serrin Archipelago','island chain','oceanic',40,420,0.50,0,20000,0,18,230,20,9,'crushed shell',[10,20,22,20,4,12,10,2],['#3e6b6e','#7ee8d8','#0e2233'],['sea spray','gull flock','short strip'],'Islands are stamps waiting.'],
  ['Cindermere Canyon','canyon','arid high',760,860,0.85,0.15,21000,-50,-16,160,13,19,'red gravel',[40,30,12,6,2,3,5,2],['#8a5a44','#ffc46b','#261826'],['rotor turbulence','rockfall','thermal sink'],'Canyon reads mail first.'],
  ['Lumenlake Basin','lake country','boreal wet',210,340,0.25,0,25000,150,4,300,10,4,'gravel',[16,24,22,12,12,10,2,2],['#46655e','#b8f2c9','#122636'],['lake fog','loon flock','rime icing'],'Thousand mirrors, one route.'],
  ['Nocturne Highlands','high moor','alpine',980,920,0.80,0.05,23000,-35,26,320,19,-4,'stone slabs',[12,20,22,10,18,10,4,4],['#5d5a72','#c9a8ff','#141126'],['mountain wave','rime icing','sudden fog'],'Night sorts the mail.']
].map(function (d) {
  return { name: d[0], biome: d[1], climate: d[2], base: d[3], relief: d[4], ridge: d[5],
    dune: d[6], scale: d[7], water: d[8], tiltBias: d[9], windDir: d[10], windKt: d[11],
    temp: d[12], surface: d[13], wx: d[14], palette: d[15], hazards: d[16], motto: d[17] };
});
var SERVICES = ['fuel','hangar','repair shop','mail depot','weather station',
  'beacon','lodging','cargo crane','de-icing rig','radio room'];
var CARGO = ['letters','medicine','film reels','seed grain','machine parts',
  'newspapers','serum vials','survey maps','lamp oil','school books'];
var NAME_ONSET = ['Al','Bel','Cor','Dal','El','Fen','Gal','Hal','Kel','Lor',
  'Mar','Nel','Pel','Rin','Sel','Tal','Vel','Wil','Yar','Zel'];
var NAME_CODA = ['brook','crest','dale','fell','gard','haven','holm','kirk',
  'mere','ness','port','reach','shaw','stead','wick','wyn'];
var FIELD_SUFFIX = ['Field','Strip','Landing','Post','Haven','Aerodrome'];
var ROUTE_WORD = ['Aurora','Lantern','Post','Meridian','Comet','Solstice'];
var ROUTE_KIND = ['Circuit','Run','Loop','Line'];
/* Terrain & aurora: radius 46 km, 4x3 grid, par at 88 m/s. */
var REGION_RADIUS = 46000, GRID_DX = 98000, GRID_DZ = 92000, PAR_CRUISE_MS = 88;
function rawHeight(region, x, z) {
  var d = region.def, s = region.terrainSeed, nx = x / d.scale, nz = z / d.scale;
  var rolling = fbm(nx, nz, s, 4);
  var ridgeN = 1 - Math.abs(2 * fbm(nx * 0.7 + 13.1, nz * 0.7 - 7.3, s ^ 0x9e3779b9, 3) - 1);
  var dune = Math.sin((x * 0.62 + z * 0.78) / (d.scale * 0.16) + rolling * 5);
  var h = d.base + (rolling - 0.5) * d.relief * 1.1
    + d.ridge * d.relief * 0.85 * ridgeN * ridgeN + d.dune * d.relief * 0.22 * dune;
  var dx = x - region.center.x, dz = z - region.center.z;
  var edge = clamp((Math.sqrt(dx * dx + dz * dz) - REGION_RADIUS * 0.82) / (REGION_RADIUS * 0.55), 0, 1);
  var rim = d.water > -15 ? d.water - 28 : d.base * 0.45;
  return clamp(h + (rim - h) * smooth(edge), -80, 2800);
}
// Pad blended in per airfield: terrainHeight(field) === elevation.
function makeTerrainHeight(region, pads) {
  return function (x, z) {
    var h = rawHeight(region, x, z), i, dx, dz, dist;
    for (i = 0; i < pads.length; i++) {
      dx = x - pads[i].x; dz = z - pads[i].z; dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < 1500) h += (pads[i].elevation - h) * smooth(clamp((1500 - dist) / 1150, 0, 1));
    }
    return h;
  };
}
// Current: smooth tilt field (deg bank), a property of place.
function auroraTiltAt(region, x, z) {
  var p = region.auroraPhase;
  return clamp(region.def.tiltBias + 12 * Math.sin(x / 38000 + p)
    + 8 * Math.cos(z / 31000 - p * 1.7) + 5 * Math.sin((x + z) / 17000 + p * 0.6), -40, 40);
}
function placeName(rng) {
  var name = rng.pick(NAME_ONSET) + rng.pick(['a', 'e', 'i', 'o', 'u']);
  if (rng.chance(0.5)) name += rng.pick(['l', 'r', 'n', 's', 'v', 'th']) + rng.pick(['a', 'e', 'i', 'o']);
  return name + (rng.chance(0.75) ? rng.pick(NAME_CODA) : rng.pick(['n', 'r', 's', 'th', 'lm']));
}
function airfieldCode(rng, place, region, used) {
  var base = (region.name[0] + place.replace(/[^A-Za-z]/g, '').toUpperCase()).slice(0, 4);
  while (base.length < 4) base += 'X';
  var code = base, guard = 0;
  while (used[code] && guard++ < 60) code = base.slice(0, 3) + String.fromCharCode(65 + rng.int(0, 25));
  used[code] = true;
  return code;
}
function buildAirfields(region, seed, usedNames, usedCodes) {
  var rng = subRng(seed, 'fields:' + region.id), fields = [], pads = [], slotAngle = rng.range(0, 360), k;
  for (k = 0; k < 4; k++) {
    var ang = (slotAngle + k * 90 + rng.range(-20, 20)) * DEG, dist = rng.range(17000, 33000);
    var x = Math.round(region.center.x + Math.sin(ang) * dist);
    var z = Math.round(region.center.z + Math.cos(ang) * dist);
    var place = placeName(rng), guard = 0;
    while (usedNames[place] && guard++ < 80) place = placeName(rng);
    usedNames[place] = true; var code = airfieldCode(rng, place, region, usedCodes);
    var tier = k === 0 ? 'hub' : (k === 3 ? 'strip' : 'field');
    var elevation = Math.round(Math.max(rawHeight(region, x, z), region.def.water + 16, 10));
    pads.push({ x: x, z: z, elevation: elevation });
    var rwy = ((Math.round((region.def.windDir + rng.range(-25, 25)) / 10) * 10) % 360 + 360) % 360;
    var services = rng.sample(SERVICES, tier === 'hub' ? 9 : tier === 'field' ? 6 : 3);
    if (services.indexOf('mail depot') < 0) services.push('mail depot');
    if (tier !== 'strip' && services.indexOf('fuel') < 0) services.push('fuel');
    fields.push({
      id: region.id + '-' + code.toLowerCase(), code: code, place: place,
      name: place + ' ' + rng.pick(FIELD_SUFFIX), region: region.id, tier: tier,
      x: x, z: z, y: elevation, elevation: elevation,
      runway: { heading: rwy, width: tier === 'hub' ? 30 : 22, surface: region.def.surface,
        length: tier === 'hub' ? rng.int(1150, 1500) : tier === 'field' ? rng.int(800, 1150) : rng.int(520, 800),
        designation: pad2(Math.round(rwy / 10) % 36 || 36) + '/' + pad2((Math.round(rwy / 10) + 18) % 36 || 36) },
      services: services, hazards: rng.sample(region.def.hazards, rng.int(1, 2)),
      population: tier === 'hub' ? rng.int(900, 4200) : tier === 'field' ? rng.int(180, 900) : rng.int(25, 180),
      towerFreq: Math.round((118 + rng.int(0, 72) * 0.25) * 100) / 100,
      mailPerDay: tier === 'hub' ? rng.int(140, 420) : rng.int(15, 140)
    });
  }
  region.terrainHeight = makeTerrainHeight(region, pads);
  region.airfieldIds = fields.map(function (f) { return f.id; }); region.capital = fields[0].id;
  return fields;
}
/* Leg: bowed path, rings clear of terrain, tilted by current. */
function buildLeg(region, route, index, from, to, rng) {
  var dx = to.x - from.x, dz = to.z - from.z;
  var straight = Math.sqrt(dx * dx + dz * dz), heading = bearingOf(dx, dz);
  var perp = headingVec(heading + 90), bow = rng.range(-0.13, 0.13) * straight;
  var ctrl = { x: (from.x + to.x) / 2 + perp.x * bow, z: (from.z + to.z) / 2 + perp.z * bow };
  function pathAt(t) {
    var u = 1 - t;
    return { x: u * u * from.x + 2 * u * t * ctrl.x + t * t * to.x,
      z: u * u * from.z + 2 * u * t * ctrl.z + t * t * to.z };
  }
  var pathLength = 0, prev = pathAt(0), i, p;
  for (i = 1; i <= 24; i++) { p = pathAt(i / 24);
    pathLength += Math.sqrt((p.x - prev.x) * (p.x - prev.x) + (p.z - prev.z) * (p.z - prev.z)); prev = p; }
  var weatherKind = WEATHER_KINDS[rng.weighted(region.def.wx)], wx = WEATHER[weatherKind];
  var windDir = ((region.def.windDir + rng.range(-38, 38)) % 360 + 360) % 360;
  var windKt = Math.max(2, region.def.windKt * rng.range(0.45, 1.65) * (weatherKind === 'storm' ? 1.7 : 1));
  var windMs = windKt * 0.514444, toward = headingVec(windDir + 180);
  var windVec = { x: toward.x * windMs, z: toward.z * windMs }, along = headingVec(heading);
  var headwind = -(windVec.x * along.x + windVec.z * along.z);
  var crosswind = windVec.x * perp.x + windVec.z * perp.z;
  var ringCount = clamp(Math.round(pathLength / 7000), 5, 9);
  var cruise = rng.range(420, 780), rings = [], tiltSum = 0, tiltSwing = 0, lastTilt = null;
  for (i = 0; i < ringCount; i++) {
    var t = (i + 1) / (ringCount + 1); p = pathAt(t);
    var ground = Math.max(region.terrainHeight(p.x, p.z), region.def.water);
    var profile = from.elevation + (to.elevation - from.elevation) * t + Math.sin(Math.PI * t) * cruise;
    var y = Math.round(clamp(Math.max(profile, ground + 160), 60, 3400));
    var tilt = round1(clamp(auroraTiltAt(region, p.x, p.z) * (weatherKind === 'aurora' ? 1.15 : 1), -42, 42));
    if (lastTilt !== null) tiltSwing += Math.abs(tilt - lastTilt);
    lastTilt = tilt; tiltSum += Math.abs(tilt);
    var ahead = pathAt(Math.min(1, t + 0.02));
    rings.push({ x: Math.round(p.x), y: y, z: Math.round(p.z),
      r: Math.round(clamp(rng.range(27, 38) * wx.ringFactor, 20, 48)),
      tilt: tilt, tiltRad: Math.round(tilt * DEG * 10000) / 10000,
      heading: Math.round(bearingOf(ahead.x - p.x, ahead.z - p.z)), clearance: y - Math.round(ground) });
  }
  // Par: path at cruise corrected for this leg's headwind + allowances.
  var par = Math.round(pathLength / clamp(PAR_CRUISE_MS - headwind, 52, 118)
    * (1 + wx.turbulence * 0.10 + wx.precip * 0.05) + ringCount * 6
    + Math.abs(to.elevation - from.elevation) / 9);
  var difficulty = clamp(Math.round(1 + (tiltSum / ringCount) / 22 + tiltSwing / 80
    + windKt / 30 + wx.turbulence * 1.2 + region.def.ridge * 0.5), 1, 5);
  var hazards = rng.sample(region.def.hazards, rng.int(1, 2));
  if (wx.icing > 0.2 && hazards.indexOf('rime icing') < 0) hazards.push('rime icing');
  if (Math.abs(crosswind) > 7) hazards.push('strong crosswind');
  return {
    id: route.id + '-l' + pad2(index + 1), route: route.id, index: index, region: region.id,
    from: from.id, to: to.id, fromName: from.name, toName: to.name,
    rings: rings, heading: Math.round(heading),
    distance: Math.round(pathLength), distanceKm: round1(pathLength / 1000),
    wind: { dir: Math.round(windDir), speed: round1(windMs), kt: round1(windKt),
      gustKt: round1(windKt * rng.range(1.25, 1.7)), x: round1(windVec.x), z: round1(windVec.z),
      headwind: round1(headwind), crosswind: round1(crosswind) }, weather: weatherKind,
    weatherDetail: { label: wx.label, visibilityKm: wx.visKm,
      turbulence: wx.turbulence, precip: wx.precip, icing: wx.icing,
      cloudBase: Math.round(rng.range(wx.cloudBase[0], wx.cloudBase[1])),
      tempC: Math.round(region.def.temp + rng.range(-5, 5) - Math.max(from.elevation, to.elevation) / 220) },
    par: par, difficulty: difficulty, hazards: hazards,
    reward: Math.round(60 + difficulty * 45 + ringCount * 12 + pathLength / 900)
  };
}
/* Closed circuit: no self-leg/backtrack, every field served. */
function circuitStops(rng, start) {
  var attempt, step, v;
  for (attempt = 0; attempt < 60; attempt++) {
    var stops = [start], visits = [0, 0, 0, 0];
    visits[start] = 1;
    for (step = 1; step <= 9; step++) {
      var cur = stops[step - 1], prevStop = step > 1 ? stops[step - 2] : -1;
      var options = [0, 1, 2, 3].filter(function (n) {
        return n !== cur && n !== prevStop && !(step === 9 && n === start); });
      options.sort(function (a, b) { return (visits[a] - visits[b]) || (rng.next() - 0.5); });
      stops.push(options[0]); visits[options[0]]++;
    }
    stops.push(start); var ok = true;
    for (v = 0; v < 4; v++) if (visits[v] === 0) ok = false;
    if (ok) return stops;
  }
  return [0, 1, 2, 3, 0, 2, 1, 3, 2, 1, 0].map(function (n) { return (n + start) % 4; });
}
function buildRoutes(region, fields, seed) {
  var routes = [], r, i;
  for (r = 0; r < 24; r++) {
    var rng = subRng(seed, 'route:' + region.id + ':' + r);
    var route = { id: region.id + '-' + pad2(r + 1),
      name: region.name.split(' ')[0] + ' ' + rng.pick(ROUTE_WORD) + ' ' + rng.pick(ROUTE_KIND) + ' ' + pad2(r + 1),
      region: region.id, legs: [], stops: [], cargo: rng.pick(CARGO),
      distance: 0, par: 0, difficulty: 1, reward: 0 };
    var start = r % 2 === 0 ? 0 : r % 4;
    var stops = circuitStops(rng, start), diffSum = 0;
    route.home = fields[start].id; route.stops = stops.map(function (s) { return fields[s].id; });
    for (i = 0; i < 10; i++) {
      var leg = buildLeg(region, route, i, fields[stops[i]], fields[stops[i + 1]], rng);
      route.legs.push(leg); route.distance += leg.distance;
      route.par += leg.par; route.reward += leg.reward; diffSum += leg.difficulty;
    }
    route.distanceKm = round1(route.distance / 1000);
    route.difficulty = clamp(Math.round(diffSum / 10), 1, 5); routes.push(route);
  }
  region.routeIds = routes.map(function (rt) { return rt.id; });
  return routes;
}
var regions = [], airfields = [], routes = [], legs = [];
var regionMap = {}, fieldMap = {}, routeMap = {}, legMap = {};
var DEFAULT_SEED = 'AURORA-POST-1';
function generate(seed) {
  if (seed == null) seed = DEFAULT_SEED;
  regions.length = airfields.length = routes.length = legs.length = 0;
  regionMap = {}; fieldMap = {}; routeMap = {}; legMap = {};
  var usedNames = {}, usedCodes = {};
  REGION_DEFS.forEach(function (def, i) {
    var rng = subRng(seed, 'region:' + i);
    var region = { id: slug(def.name), name: def.name, biome: def.biome, motto: def.motto, palette: def.palette, hazards: def.hazards,
      tiltBias: def.tiltBias, prevailingWind: { dir: def.windDir, kt: def.windKt },
      center: { x: (i % 4 - 1.5) * GRID_DX, z: (Math.floor(i / 4) - 1) * GRID_DZ },
      radius: REGION_RADIUS, def: def, terrainSeed: hashSeed(String(seed) + ':terrain:' + i),
      auroraPhase: rng.range(0, Math.PI * 2), airfieldIds: [], routeIds: [],
      capital: null, terrainHeight: null };
    regions.push(region); regionMap[region.id] = region;
    var fields = buildAirfields(region, seed, usedNames, usedCodes);
    fields.forEach(function (f) { airfields.push(f); fieldMap[f.id] = f; });
    buildRoutes(region, fields, seed).forEach(function (route) {
      routes.push(route); routeMap[route.id] = route;
      route.legs.forEach(function (leg) { legs.push(leg); legMap[leg.id] = leg; });
    });
  });
  AP_WORLD.seed = seed;
  AP_WORLD.bounds = { minX: -1.5 * GRID_DX - REGION_RADIUS, maxX: 1.5 * GRID_DX + REGION_RADIUS,
    minZ: -GRID_DZ - REGION_RADIUS, maxZ: GRID_DZ + REGION_RADIUS };
  return AP_WORLD;
}
function resolveRegion(ref) {
  if (ref && typeof ref === 'object') return ref;
  return typeof ref === 'number' ? regions[ref] || null : regionMap[ref] || null;
}
function counts() {
  var rings = 0; legs.forEach(function (leg) { rings += leg.rings.length; });
  return { regions: regions.length, airfields: airfields.length, routes: routes.length,
    legs: legs.length, rings: rings, routesPerRegion: 24,
    legsPerRoute: 10, structure: '12x24 routes x10 legs = 2880 legs', seed: AP_WORLD.seed };
}
// Proof: recounts + invariant checks. Never throws.
function validate() {
  var problems = [], seen = {};
  function check(cond, msg) { if (!cond) problems.push(msg); }
  check(regions.length === 12 && airfields.length === 48, 'regions/fields');
  check(routes.length === 288 && legs.length === 2880, 'routes/legs');
  regions.forEach(function (region) {
    check(region.airfieldIds.length === 4 && region.routeIds.length === 24, region.id + ' counts');
    check(typeof region.terrainHeight === 'function', region.id + ' terrain');
  });
  airfields.forEach(function (f) {
    check(!seen[f.id] && !seen['c:' + f.code] && !seen['n:' + f.name], 'dup ' + f.id);
    seen[f.id] = seen['c:' + f.code] = seen['n:' + f.name] = true;
    check(Math.abs(regionMap[f.region].terrainHeight(f.x, f.z) - f.elevation) < 1, f.id + ' pad');
    check(f.runway.heading >= 0 && f.runway.heading < 360, f.id + ' rwy');
  });
  routes.forEach(function (route) {
    check(route.legs.length === 10, route.id + ' legs');
    check(route.stops.length === 11 && route.stops[0] === route.stops[10], route.id + ' closed');
    var visited = {};
    route.legs.forEach(function (leg, i) {
      visited[leg.from] = true;
      check(leg.region === route.region && leg.from !== leg.to, leg.id + ' endpoints');
      if (i > 0) check(route.legs[i - 1].to === leg.from, leg.id + ' continuity');
      check(leg.rings.length >= 5 && leg.rings.length <= 9, leg.id + ' rings');
      check(leg.distance > 0 && leg.par > 0 && WEATHER_KINDS.indexOf(leg.weather) >= 0, leg.id + ' data');
      leg.rings.forEach(function (ring) {
        check(Math.abs(ring.tilt) <= 42 && ring.r >= 20 && ring.r <= 48, leg.id + ' ring bounds');
        check(ring.clearance >= 100, leg.id + ' clearance ' + ring.clearance);
      });
    });
    check(Object.keys(visited).length === 4, route.id + ' visits all fields');
  });
  return { ok: problems.length === 0, counts: counts(), problems: problems.slice(0, 20) };
}
var AP_WORLD = {
  regions: regions, airfields: airfields, routes: routes, legs: legs,
  seed: DEFAULT_SEED, bounds: null, parCruiseMs: PAR_CRUISE_MS,
  weatherKinds: WEATHER_KINDS.slice(), generate: generate, counts: counts, validate: validate,
  routeById: function (id) { return routeMap[id] || legMap[id] || null; },
  legById: function (id) { return legMap[id] || null; },
  airfieldById: function (id) { return fieldMap[id] || null; },
  regionById: function (id) { return resolveRegion(id); },
  regionAt: function (x, z) {
    var best = null, bestD = Infinity;
    regions.forEach(function (region) {
      var dx = x - region.center.x, dz = z - region.center.z, d = dx * dx + dz * dz;
      if (d < bestD) { bestD = d; best = region; } });
    return best;
  },
  terrainHeight: function (ref, x, z) { var r = resolveRegion(ref); return r ? r.terrainHeight(x, z) : 0; },
  heightAt: function (x, z) { var r = AP_WORLD.regionAt(x, z); return r ? r.terrainHeight(x, z) : 0; },
  auroraTiltAt: function (ref, x, z) { var r = resolveRegion(ref); return r ? round1(auroraTiltAt(r, x, z)) : 0; }
};
root.AP_WORLD = AP_WORLD;
generate(DEFAULT_SEED); // valid on load
})();
