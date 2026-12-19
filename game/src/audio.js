/* AURORA POST audio.js — medal/results victory fanfare, ring-combo chimes, cargo-crack + stall alarms.
 Procedural WebAudio, no samples. setEngine rpm/wind: 0..1 or raw (rpm/3000, wind m/s/30). Adaptive music + radio. */
(function () {
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx=null,master,comp,verb,verbIn,noiseBuf,eng=null;
  var muted=false,unlocked=false,rpmS=0,windS=0,musicLevel=-1,intensity=.25;
  var schedTimer=null,nextBar=0,barIdx=0,pluckStep=0,BAR=3.6;
  var combo=0,lastRing=0,lastAlarm=0,alarmOsc=null;
  var CHORDS=[[73.42,110,146.83,185,220,277.18],[61.74,92.5,123.47,146.83,185,246.94],
    [49,98,123.47,146.83,185,220],[55,110,123.47,164.81,220,246.94]];
  var PENTA=[293.66,329.63,369.99,440,493.88,587.33,659.25,739.99,880,987.77,1174.66];
  var rnd = 1234567;
  function rand() { rnd = (rnd * 1103515245 + 12345) & 0x7fffffff; return rnd / 0x7fffffff; }
  function clamp(v,a,b){return v<a?a:v>b?b:v;}
  function now(){return ctx?ctx.currentTime:0;}
  function makeNoise() {
    var len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) {
      var w = Math.random() * 2 - 1;
      last = last * .94 + w * .06;
      d[i] = (last * 3.2 + w * .25) * .8;
    }
    return buf;
  }
  function noiseSrc() {
    var s = ctx.createBufferSource();
    s.buffer = noiseBuf; s.loop = true;
    s.loopStart = Math.random() * 1.5; return s;
  }
  function gain(v){var g=ctx.createGain();g.gain.value=v;return g;}
  function filt(type,f,q){var b=ctx.createBiquadFilter();b.type=type;
    b.frequency.value=f;b.Q.value=q||.7;return b;}
  function osc(type,f){var o=ctx.createOscillator();o.type=type;o.frequency.value=f;return o;}
  function buildVerb() {
    verbIn = gain(1);
    var d1 = ctx.createDelay(1); d1.delayTime.value = .31;
    var d2 = ctx.createDelay(1); d2.delayTime.value = .47;
    var fb = gain(.42), wet = gain(.5), dark = filt('lowpass', 2400);
    verbIn.connect(d1); verbIn.connect(d2);
    d1.connect(dark); d2.connect(dark);
    dark.connect(fb); fb.connect(d1); fb.connect(d2);
    dark.connect(wet); wet.connect(master);
    verb = verbIn;
  }
  function send(node,amt){var g=gain(amt);node.connect(g);g.connect(verb);}
  function buildEngine() {
    var out = gain(0); out.connect(master);
    var lp = filt('lowpass', 320, 1.1); lp.connect(out);
    var droneA = osc('sawtooth', 55), droneB = osc('sawtooth', 55.4);
    var sub = osc('sine', 27.5), fifth = osc('triangle', 82.5);
    var gA = gain(.16), gB = gain(.13), gSub = gain(.5), gF = gain(.1);
    var chop = gain(.72), chopLfo = osc('sine', 22), chopDepth = gain(.28);
    chopLfo.connect(chopDepth); chopDepth.connect(chop.gain);
    droneA.connect(gA); droneB.connect(gB); sub.connect(gSub); fifth.connect(gF);
    gA.connect(chop); gB.connect(chop); gSub.connect(chop); gF.connect(chop);
    chop.connect(lp);
    var wash = noiseSrc(), washBp = filt('bandpass', 700, .6), washG = gain(.0);
    wash.connect(washBp); washBp.connect(washG); washG.connect(out);
    var wind = noiseSrc(), windLp = filt('lowpass', 500, .4), windG = gain(.0);
    var gust = osc('sine', .13), gustDepth = gain(160);
    gust.connect(gustDepth); gustDepth.connect(windLp.frequency);
    wind.connect(windLp); windLp.connect(windG); windG.connect(master);
    var whistle = noiseSrc(), whBp = filt('bandpass', 1400, 9), whG = gain(.0);
    whistle.connect(whBp); whBp.connect(whG); whG.connect(master);
    [droneA, droneB, sub, fifth, chopLfo, wash, wind, whistle, gust]
      .forEach(function (n) { n.start(); });
    eng={out:out,lp:lp,droneA:droneA,droneB:droneB,sub:sub,fifth:fifth,chopLfo:chopLfo,
      chopDepth:chopDepth,washBp:washBp,washG:washG,windLp:windLp,windG:windG,whBp:whBp,whG:whG};
  }
  function setEngine(rpm, wind) {
    var r = clamp(rpm > 1.5 ? rpm / 3000 : (rpm || 0), 0, 1);
    var w = clamp(wind > 1.5 ? wind / 30 : (wind || 0), 0, 1);
    var k=r+w?.5:1;rpmS+=(r-rpmS)*k;windS+=(w-windS)*k;
    if (!ctx || !eng) return;
    var t = now(), tc = .09, f = 34 + rpmS * 86;
    function ramp(p, v) { p.setTargetAtTime(v, t, tc); }
    ramp(eng.droneA.frequency,f); ramp(eng.droneB.frequency,f*1.007+.6);
    ramp(eng.sub.frequency,f/2); ramp(eng.fifth.frequency,f*1.5);
    ramp(eng.chopLfo.frequency,9+rpmS*41); ramp(eng.chopDepth.gain,.12+rpmS*.3);
    ramp(eng.lp.frequency,240+rpmS*1500);
    ramp(eng.out.gain,rpmS<.02?0:.05+rpmS*.34);
    ramp(eng.washBp.frequency,420+rpmS*1600); ramp(eng.washG.gain,rpmS*rpmS*.16);
    var air = clamp(windS * .75 + rpmS * .35, 0, 1);
    ramp(eng.windG.gain,air*air*.3); ramp(eng.windLp.frequency,320+air*1900);
    ramp(eng.whG.gain,Math.max(0,air-.55)*.05); ramp(eng.whBp.frequency,1100+air*900);
  }
  function padChord(freqs, t, dur, bright) {
    var lp = filt('lowpass', 500 + bright * 1600, .4);
    var g = gain(0); lp.connect(g); g.connect(master); send(g, .7);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.055 + bright * .03, t + dur * .35);
    g.gain.setValueAtTime(.055 + bright * .03, t + dur * .7);
    g.gain.linearRampToValueAtTime(0, t + dur * 1.25);
    freqs.forEach(function (f, i) {
      [-4, 4].forEach(function (cents) {
        var o = osc(i < 2 ? 'sine' : 'triangle', f);
        o.detune.value = cents + (rand() * 4 - 2);
        var og = gain(i < 2 ? .5 : .22);
        o.connect(og); og.connect(lp);
        o.start(t); o.stop(t + dur * 1.3);
      });
    });
  }
  function pluck(freq, t, vol, decay) {
    var o = osc('triangle', freq), o2 = osc('sine', freq * 2);
    var g = gain(0), g2 = gain(vol * .25);
    o.connect(g); o2.connect(g2); g2.connect(g);
    g.connect(master); send(g, .9);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + .008);
    g.gain.exponentialRampToValueAtTime(.0001, t + (decay || 1.6));
    o.start(t); o2.start(t); o.stop(t + (decay || 1.6) + .1); o2.stop(t + .6);
  }
  function scheduleBar(t) {
    var target = musicLevel >= 0 ? musicLevel
      : clamp(.18 + rpmS * .55 + windS * .3, 0, 1);
    intensity += (target - intensity) * .45;
    padChord(CHORDS[barIdx % CHORDS.length], t, BAR, intensity);
    var steps = 8, density = .12 + intensity * .55;
    for (var i = 0; i < steps; i++) {
      if (rand() > density) continue;
      pluckStep = clamp(pluckStep + (rand() < .5 ? -1 : 1) *
        (rand() < .22 ? 2 : 1), 0, PENTA.length - 1);
      var hi = intensity > .65 && rand() < .3 ? 2 : 1;
      pluck(PENTA[pluckStep] * hi, t + (i / steps) * BAR + rand() * .05,
            .05 + intensity * .07, 1.4 + rand());
    }
    if (intensity > .45)
      pluck(CHORDS[barIdx % CHORDS.length][1] * 2, t, .06, 2.2);
    barIdx++;
  }
  function startMusic() {
    if (schedTimer || !ctx) return;
    nextBar = now() + .1;
    schedTimer = setInterval(function () {
      if(!ctx)return;nextBar=Math.max(nextBar,now()+.05);if(muted)return;
      while (nextBar < now() + .6) { scheduleBar(nextBar); nextBar += BAR; }
    }, 180);
  }
  function setMusic(level) {
    musicLevel = (level === null || level === undefined || level < 0)
      ? -1 : clamp(level, 0, 1);
  }
  function tone(freq, t, dur, vol, type, slideTo) {
    var o = osc(type || 'sine', freq), g = gain(0);
    o.connect(g); g.connect(master); send(g, .55);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + .01);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.start(t); o.stop(t + dur + .05);
  }
  function ring() {
    if (!ctx) return;
    var t = now();
    combo = (t - lastRing < 4) ? Math.min(combo + 1, 7) : 0;
    lastRing = t;
    var base = 3 + combo, notes = [0, 2, 4, 6];
    notes.forEach(function (n, i) {
      var f = PENTA[clamp(base + n, 0, PENTA.length - 1)];
      tone(f, t + i * .07, 1.1, .16, 'sine');
      tone(f * 3, t + i * .07, .35, .035, 'sine');
    });
    tone(PENTA[clamp(base + 6, 0, PENTA.length - 1)] * 2, t + .3, 1.4, .07);
  }
  function alarm(active) {
    if (!ctx) return;
    var t = now();
    if (active === false) {
      if (alarmOsc) { try { alarmOsc.stop(t + .05); } catch (e) {} alarmOsc = null; }
      return;
    }
    if (active === true) {
      if (alarmOsc) return;
      var o = osc('square', 880), g = gain(.0), lfo = osc('square', 4.5);
      var lg = gain(.045);
      lfo.connect(lg); lg.connect(g.gain);
      var lp = filt('lowpass', 2600); o.connect(lp); lp.connect(g); g.connect(master);
      g.gain.setTargetAtTime(.05, t, .03);
      o.start(); lfo.start(); alarmOsc = o;
      o.onended = function () { try { lfo.stop(); } catch (e) {} };
      return;
    }
    if (t - lastAlarm < .9) return;
    lastAlarm = t;
    for (var i = 0; i < 3; i++)
      tone(i % 2 ? 740 : 988, t + i * .16, .13, .11, 'square');
  }
  function ui(kind) { // 'select' default, 'back', 'hover', 'error'
    if (!ctx) return;
    var t = now();
    if (kind === 'back') tone(660, t, .14, .09, 'triangle', 440);
    else if (kind === 'hover') tone(1180, t, .06, .035, 'sine');
    else if (kind === 'error') { tone(196, t, .22, .1, 'square'); tone(185, t + .1, .26, .1, 'square'); }
    else { tone(880, t, .12, .09, 'triangle'); tone(1318.5, t + .06, .18, .08, 'triangle'); }
  }
  function radio() {
    if (!ctx) return;
    var t = now(), s = noiseSrc(), bp = filt('bandpass', 1800, .8), g = gain(0);
    s.connect(bp); bp.connect(g); g.connect(master);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.14, t + .015);
    g.gain.setValueAtTime(.07, t + .09);
    g.gain.exponentialRampToValueAtTime(.0001, t + .32);
    s.start(t); s.stop(t + .4);
    tone(1568, t + .02, .09, .06, 'sine');
    tone(1175, t + .3, .08, .05, 'sine');
  }
  function victory() {
    if (!ctx) return;
    var t = now() + .03;
    alarm(false);
    [293.66, 369.99, 440.0, 587.33, 739.99, 880.0].forEach(function (f, i) {
      tone(f, t + i * .13, 1.5, .15, 'triangle');
      tone(f / 2, t + i * .13, 1.2, .07, 'sine');
    });
    padChord([73.42, 110.0, 146.83, 185.0, 220.0, 293.66], t + .78, 3.4, 1);
    [587.33, 739.99, 880.0, 1174.66].forEach(function (f) {
      tone(f, t + .82, 2.6, .1, 'triangle');
    });
    for (var i = 0; i < 6; i++)
      pluck(PENTA[5 + (i % 5)] * 2, t + 1.1 + i * .22, .05, 1.8);
  }
  function unlock() {
    if (!AC) return false;
    if (!ctx) {
      ctx = new AC();
      comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.ratio.value = 6;
      comp.connect(ctx.destination);
      master = gain(muted ? 0 : .9); master.connect(comp);
      noiseBuf = makeNoise();
      buildVerb(); buildEngine(); startMusic();
    }
    if (ctx.state !== 'running') ctx.resume();
    unlocked = true;
    setEngine(rpmS, windS);
    return true;
  }
  function toggleMute() {
    muted = !muted;
    if (ctx && master)
      master.gain.setTargetAtTime(muted ? 0 : .9, now(), .04);
    return muted;
  }
  window.AP_AUDIO={unlock:unlock,setEngine:setEngine,ring:ring,alarm:alarm,ui:ui,
    victory:victory,toggleMute:toggleMute,radio:radio,setMusic:setMusic,
    isMuted:function(){return muted;},isUnlocked:function(){return !!ctx&&ctx.state==='running';}};
})();
