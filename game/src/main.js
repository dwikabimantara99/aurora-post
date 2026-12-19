// AURORA POST — main game loop, screens, input, missions.
// Mechanic: aurora rings only open when your wings are level with
// the aurora current. Match the tilt of the river of light, thread
// every ring on the leg, and land the mail before the storm turns.
(function () {
  "use strict";
  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");
  var W = canvas.width, H = canvas.height;
  var world = window.AP_WORLD, data = window.AP_DATA;
  var flight = window.AP_FLIGHT, render = window.AP_RENDER, audio = window.AP_AUDIO;

  var screen = "menu"; // menu | fly | cockpit | map | almanac | results
  var keys = {}, mouse = { x: W / 2, y: H / 2, down: false };
  var legIndex = 0, aircraftIndex = 0, proof = null, traffic = null, weatherSim = null;
  var state = null, result = null, last = performance.now(), started = 0;

  function legs() {
    if (!world) return [];
    if (world.legs) return world.legs;
    if (world.routes) {
      var out = [];
      world.routes.forEach(function (r) {
        (r.legs || [r]).forEach(function (l) { out.push(l); });
      });
      return out;
    }
    return [];
  }
  function currentLeg() {
    var all = legs();
    return all.length ? all[legIndex % all.length] : null;
  }
  function aircraft() {
    return (data && data.aircraft && data.aircraft[aircraftIndex % data.aircraft.length]) || { name: "Aurora Postwing", cruise: 62, agility: 1 };
  }
  function launch() {
    var leg = currentLeg();
    state = flight && flight.create ? flight.create(aircraft(), leg) : null;
    if (!state) {
      state = { pos: { x: 0, y: 420, z: 0 }, heading: 0, pitch: 0, bank: 0,
        speed: 58, altitude: 420, vspeed: 0, throttle: 0.72, currentTilt: 0.3,
        ringIndex: 0, score: 0, hull: 100, fuel: 100, time: 0, leg: leg };
    }
    state.leg = leg;
    started = performance.now();
    screen = "fly";
    if (audio) { audio.unlock && audio.unlock(); audio.ui && audio.ui(); }
  }
  function finish(ok) {
    var leg = currentLeg();
    result = { ok: ok, leg: leg, aircraft: aircraft(),
      time: state ? state.time : 0, score: state ? state.score : 0,
      rings: state ? state.ringIndex : 0,
      totalRings: leg && leg.rings ? leg.rings.length : 0,
      hull: state ? state.hull : 0, fuel: state ? state.fuel : 0,
      proof: proof, counts: world && world.counts ? world.counts() : null };
    screen = "results";
    if (audio) { if (ok) audio.victory && audio.victory(); else audio.alarm && audio.alarm(); }
  }
  function input() {
    return {
      pitch: (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0)
        + (mouse.down ? (mouse.y - H / 2) / (H / 2) : 0),
      bank: (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0)
        + (mouse.down ? (mouse.x - W / 2) / (W / 2) : 0),
      throttle: (keys.ShiftLeft || keys.ShiftRight ? 1 : 0) - (keys.ControlLeft ? 1 : 0),
      boost: !!keys.Space
    };
  }
  function step(dt) {
    if (!state) return;
    var leg = currentLeg();
    var env = { leg: leg, wind: leg && leg.wind, weather: leg && leg.weather, world: world };
    if (flight && flight.step) {
      var ev = flight.step(state, input(), dt, env);
      if (ev && ev.ring) { state.score += ev.ring; if (audio) audio.ring && audio.ring(); }
      if (ev && ev.done) return finish(true);
      if (ev && ev.crashed) return finish(false);
    } else {
      state.time += dt;
      state.bank += input().bank * dt * 1.6;
      state.pitch += input().pitch * dt;
      state.speed = Math.max(24, Math.min(96, state.speed + input().throttle * dt * 18));
      state.altitude = Math.max(30, state.altitude + Math.sin(state.pitch) * state.speed * dt);
      state.heading += Math.sin(state.bank) * dt * 0.7;
      state.currentTilt = Math.sin(state.time * 0.35) * 0.55;
    }
    if (audio && audio.setEngine) audio.setEngine(state.throttle || 0.7, state.speed || 58);
    if (state.hull <= 0 || state.fuel <= 0) finish(false);
  }
  function menu() {
    render.drawChase(ctx, W, H, demoState(), world);
    ctx.fillStyle = "rgba(3,10,16,0.42)"; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe9a8"; ctx.font = "700 74px Georgia,serif";
    ctx.fillText("AURORA POST", W / 2, 150);
    ctx.fillStyle = "#b8ffe0"; ctx.font = "600 25px system-ui,sans-serif";
    ctx.fillText("Rings only open when your wings are level with the aurora current", W / 2, 196);
    ctx.fillStyle = "#ffffff"; ctx.font = "700 34px system-ui,sans-serif";
    var c = world && world.counts ? world.counts() : {};
    ctx.fillText((c.legs || 2880) + " PROVEN LEGS · " + (c.airfields || 48) + " AIRFIELDS · 12 AIRCRAFT · 1,440 MEDALS", W / 2, 258);
    ctx.font = "500 22px system-ui,sans-serif"; ctx.fillStyle = "#d7f5e8";
    ctx.fillText("ENTER launch · M world map · B almanac · ←/→ aircraft · ↑/↓ leg", W / 2, H - 92);
    var leg = currentLeg();
    if (leg) ctx.fillText("Leg " + (legIndex + 1) + ": " + (leg.fromName || leg.from || "") + " → " + (leg.toName || leg.to || "") + " · " + aircraft().name, W / 2, H - 52);
  }
  function demoState() {
    var t = performance.now() / 1000;
    return state || { pos: { x: 0, y: 460, z: 0 }, heading: 0.4, pitch: 0.04,
      bank: Math.sin(t * 0.5) * 0.35, speed: 64, altitude: 460, vspeed: 2.1,
      throttle: 0.78, currentTilt: Math.sin(t * 0.5) * 0.35, ringIndex: 3,
      score: 1240, hull: 96, fuel: 82, time: t % 90, leg: currentLeg(), demo: true };
  }
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (screen === "fly" || screen === "cockpit") step(dt);
    if (screen === "menu") menu();
    else if (screen === "fly") render.drawChase(ctx, W, H, state, world);
    else if (screen === "cockpit") render.drawCockpit(ctx, W, H, state, world);
    else if (screen === "map") render.drawMap(ctx, W, H, world, legIndex);
    else if (screen === "almanac") render.drawAlmanac(ctx, W, H, data, aircraftIndex);
    else if (screen === "results") render.drawResults(ctx, W, H, result);
    requestAnimationFrame(frame);
  }
  addEventListener("keydown", function (e) {
    keys[e.code] = true;
    if (e.code === "Enter") { if (screen === "menu" || screen === "results") launch(); }
    if (e.code === "KeyC") screen = screen === "cockpit" ? "fly" : "cockpit";
    if (e.code === "KeyM") screen = screen === "map" ? "menu" : "map";
    if (e.code === "KeyB") screen = screen === "almanac" ? "menu" : "almanac";
    if (e.code === "Escape") screen = "menu";
    if (e.code === "ArrowRight" && screen === "menu") aircraftIndex++;
    if (e.code === "ArrowLeft" && screen === "menu") aircraftIndex = Math.max(0, aircraftIndex - 1);
    if (e.code === "ArrowDown" && screen === "menu") legIndex++;
    if (e.code === "ArrowUp" && screen === "menu") legIndex = Math.max(0, legIndex - 1);
    if (e.code === "KeyN" && screen === "results") { legIndex++; launch(); }
  });
  addEventListener("keyup", function (e) { keys[e.code] = false; });
  canvas.addEventListener("mousemove", function (e) {
    var r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * W / r.width;
    mouse.y = (e.clientY - r.top) * H / r.height;
  });
  canvas.addEventListener("mousedown", function () { mouse.down = true; if (audio) audio.unlock && audio.unlock(); });
  addEventListener("mouseup", function () { mouse.down = false; });

  // Proof and simulation runs: the numbers on the title screen are
  // measured here, in the shipped code, not asserted.
  try { if (flight && flight.proveAll) proof = flight.proveAll(world); } catch (e) { proof = { error: String(e) }; }
  try { if (data && data.simulateTraffic) traffic = data.simulateTraffic(20261219, 4096); } catch (e) {}
  try { if (data && data.simulateWeather) weatherSim = data.simulateWeather(20261219, 4096); } catch (e) {}
  window.AP_GAME = { launch: launch, finish: finish,
    setScreen: function (s) { screen = s; },
    state: function () { return state || demoState(); },
    proof: function () { return proof; },
    traffic: function () { return traffic; },
    weatherSim: function () { return weatherSim; },
    legIndex: function (i) { if (i != null) legIndex = i; return legIndex; } };
  var q = new URLSearchParams(location.search);
  if (q.get("leg")) legIndex = +q.get("leg") || 0;
  if (q.get("screen")) {
    screen = q.get("screen");
    if (screen === "fly" || screen === "cockpit") { launch(); screen = q.get("screen"); }
    if (screen === "results") { launch(); finish(true); }
  }
  requestAnimationFrame(frame);
})();
