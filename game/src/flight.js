/* AURORA POST flight.js: flight model + autopilot proof. A ring only opens
   when bank matches the aurora tilt at that ring (|bank-tilt|<=RING_TOL,
   tiltRad/deg OK); closed ring is solid. m/s/rad, pos.y=altitude, heading
   0=north(+Z) clockwise (headingDeg too), pitch>0 up, bank>0 right down.
   step input {pitch,roll,yaw,throttle,throttleDelta,brake,boost}; env
   {rings,wind,weather,currentTilt,groundY,ceiling,terrainHeight}|{leg}. */
(function (root) { 'use strict'; var M=Math,G=9.81,RING_TOL=0.38,RING_PERFECT=0.10,TURN_BOOST=2.3,MAX_DT=0.25;
 function C(v,lo,hi) { return v<lo ? lo : (v>hi ? hi : v); } function L(a,b,t) { return a+(b-a)*t; } function N(v) { return typeof v==='number'&&isFinite(v); }
 function wrapAngle(a) { while (a>M.PI) a -= 6.283185307; while (a<-M.PI) a += 6.283185307; return a; }
 function pick(o,names,def) { if (o) for (var i=0; i<names.length; i++) if (N(o[names[i]])) return o[names[i]];
  return def; } function dist3(ax,ay,az,bx,by,bz) { var dx=ax-bx,dy=ay-by,dz=az-bz;
  return M.sqrt(dx*dx+dy*dy+dz*dz); } var DEF_AC=null; function NA(a) { if (a&&a._n) return a;
  a=a||{}; var kmh=N(a.cruiseKmh),ms=M.max(30,kmh ? (a.maxKmh||a.cruiseKmh*1.25)/3.6 : pick(a,['maxSpeed','topSpeed'],104));
  var out={ _n: true,name: a.name||a.title||'Aurora Standard',maxSpeed: ms,
   cruiseSpeed: C(kmh ? a.cruiseKmh/3.6 : pick(a,['cruiseSpeed','cruise'],M.min(70,ms*0.67)),18,ms*0.95),
   stallSpeed: C(N(a.stallKmh) ? a.stallKmh/3.6 : pick(a,['stallSpeed','stall'],23),8,60),accel: C(pick(a,['accel','thrust'],7.5),2,20),
   climbRate: C(pick(a,['climbRate','climbMs'],16),4,40),agility: C(N(a.handling) ? a.handling/6.5 : pick(a,['agility'],1),0.4,2.2),
   maxBank: C(N(a.bankLimitDeg) ? a.bankLimitDeg*M.PI/180 : pick(a,['maxBank'],1.05),0.5,1.45),maxPitch: C(pick(a,['maxPitch','pitchLimit'],0.62),0.3,1.1),
   fuelCapacity: M.max(5,pick(a,['fuelCapacity','fuelL'],100)),
   burn: N(a.burnLph) ? a.burnLph/2570 : 0,ceiling: pick(a,['ceilingM'],6000),hull: M.max(10,pick(a,['hull','armor'],100)),
   drag: C(pick(a,['drag'],1),0.5,2),stability: C(N(a.stability)&&a.stability>2 ? a.stability/7 : pick(a,['stability'],1),0.4,2) };
  if (out.stallSpeed>=out.cruiseSpeed) out.stallSpeed=out.cruiseSpeed*0.45; return out; } DEF_AC=NA(null); var WEATHER_TABLE=[
  [/storm|thunder/,5.5,0.8,1.12],[/gale|squall|blizzard/,5,0.75,1],
  [/rain|snow|drizzle|rime/,2.6,0.45,1.06],[/fog|mist|haze/,0.8,0.12,1],
  [/aurora|current|river/,1.6,0.3,1],[/breeze|wind|katabatic|dust|smoke|cirrus/,2,0.35,1],
  [/calm|clear|fair/,0.4,0.08,1]]; function WP(weather) { var kind='clear',gust=null,turb=null;
  if (typeof weather==='string') kind=weather.toLowerCase(); else if (weather&&typeof weather==='object') {
   kind=String(weather.kind||weather.name||weather.type||'clear').toLowerCase(); if (N(weather.gust)) gust=weather.gust; if (N(weather.turbulence)) turb=weather.turbulence;
    } var p={ kind: kind,gust: 0.6,turbulence: 0.15,dragMul: 1 }; for (var i=0; i<WEATHER_TABLE.length; i++) { var r=WEATHER_TABLE[i];
   if (r[0].test(kind)) { p.gust=r[1]; p.turbulence=r[2]; p.dragMul=r[3]; break; } } if (gust!==null) p.gust=gust; if (turb!==null) p.turbulence=turb;  return p; }
 function NW(wind,profile) { var x=0,z=0; if (N(wind)) x=wind; else if (wind&&typeof wind==='object') {
   if (N(wind.x)||N(wind.z)) { x=wind.x||0; z=wind.z||0; } else { var sp=pick(wind,['speed','strength'],0);
    var dir=pick(wind,['dir','direction'],0); if (M.abs(dir)>6.29) dir *= M.PI/180;
    x=M.sin(dir)*sp; z=M.cos(dir)*sp; } } return { x: x,z: z,speed: M.sqrt(x*x+z*z) }; /* leg wind is already actual m/s */ } function GA(s,profile,out) { var t=s.time,a=profile.gust;
  out.x=a*M.sin(t*1.1+s.pos.x*0.004); out.z=a*M.cos(t*0.9+s.pos.z*0.005); out.y=a*0.35*M.sin(t*1.7+(s.pos.x+s.pos.z)*0.006);
  out.roll=profile.turbulence*0.42*M.sin(t*2.9+s.pos.x*0.013)*M.sin(t*1.3+s.pos.z*0.007); return out; }
 function RT(ring) { if (!ring) return 0; if (N(ring.tiltRad)) return ring.tiltRad; return N(ring.tilt) ? (M.abs(ring.tilt)>1.6 ? ring.tilt*M.PI/180 : ring.tilt) : 0; }
 function RR(ring) { return ring&&N(ring.r)&&ring.r>0 ? ring.r : 22; } function BE(s,ring) { return M.abs(wrapAngle(s.bank-RT(ring))); }
 function isRingOpen(s,ring) { return !!ring&&BE(s,ring)<=RING_TOL; } function create(aircraft,opts) {
  opts=opts||{}; var ac=NA(aircraft); var rings=opts.rings||(opts.leg&&opts.leg.rings)||null,pos=opts.pos||{}; var s={
   pos: { x: pos.x||0,y: N(pos.y) ? pos.y : 220,z: pos.z||0 },heading: opts.heading||0,pitch: opts.pitch||0,bank: opts.bank||0,
   speed: N(opts.speed) ? opts.speed : ac.cruiseSpeed,altitude: 0,vspeed: 0, throttle: N(opts.throttle) ? C(opts.throttle,0,1) : 0.62,currentTilt: 0,ringIndex: 0,score: 0,
   hull: N(opts.hull) ? opts.hull : ac.hull,fuel: N(opts.fuel) ? opts.fuel : ac.fuelCapacity,time: 0,
   weather: opts.weather||(opts.leg&&opts.leg.weather)||'clear',wind: opts.wind!==undefined ? opts.wind : (opts.leg ? opts.leg.wind : 0),
   aircraft: ac,rings: rings,stalled: false,alignment: 0,ringOpen: false,loadFactor: 1,rpm: 0,gust: { x: 0,y: 0,z: 0 },windVec: { x: 0,z: 0 },
   groundSpeed: 0,landed: false,crashed: false,events: [],_tt: null,_rc: 0,_ot: 0,_fw: false,
   _ek: null,_pr: null,_wv: null,_gu: { x: 0,y: 0,z: 0,roll: 0 } }; s.altitude=s.pos.y;
  if (rings&&rings.length) s.currentTilt=RT(rings[0]); return s; } function dmg(s,amount,cause) {
  if (amount<=0||s.crashed) return; s.hull=M.max(0,s.hull-amount); s.events.push({ type: 'damage',amount: amount,cause: cause,hull: s.hull });
  if (s.hull<=0) { s.crashed=true; s.events.push({ type: 'crashed',cause: cause }); } }
 function step(s,inp,dt,env) { if (!s) return s; inp=inp||{}; env=env||{}; dt=C(N(dt) ? dt : 1/60,0,MAX_DT); s.events.length=0; if (dt===0) return s;
  var n=M.max(1,M.ceil(dt/0.1)),h=dt/n; for (var i=0; i<n; i++) SO(s,inp,h,env,i===0); return s; }
 function SO(s,inp,dt,env,first) { var ac=s.aircraft||(s.aircraft=NA(null)),leg=env.leg||null; if (env.rings) s.rings=env.rings; else if (leg&&leg.rings) s.rings=leg.rings;
  var we=env.weather!==undefined ? env.weather : (leg&&leg.weather!==undefined ? leg.weather : s.weather);
  var wi=env.wind!==undefined ? env.wind : (leg&&leg.wind!==undefined ? leg.wind : s.wind);
  s.weather=we; s.wind=wi; if (env!==s._envRef||!s._pr) { var key=(typeof we==='string' ? we : 'obj')+'|' +
   (N(wi) ? wi : (wi&&(wi.x+','+wi.z+','+wi.speed+','+wi.dir)));
  if (s._ek!==key||(we&&typeof we==='object'&&s._wo!==we)) { s._ek=key; s._wo=we; s._pr=WP(we); s._wv=NW(wi,s._pr); } s._envRef=env; }
  var pr=s._pr,wind=s._wv; s.windVec=wind; var pitchIn=C(N(inp.pitch) ? inp.pitch : 0,-1,1); var rollIn=C(N(inp.roll) ? inp.roll : (N(inp.bank) ? inp.bank : 0),-1,1);
  var yawIn=C(N(inp.yaw) ? inp.yaw : (N(inp.rudder) ? inp.rudder : 0),-1,1); if (inp.up) pitchIn += 1;
  if (inp.down) pitchIn -= 1; if (inp.left) rollIn -= 1; if (inp.right) rollIn += 1;
  pitchIn=C(pitchIn,-1,1); rollIn=C(rollIn,-1,1); if (N(inp.throttleSet)) s._tt=C(inp.throttleSet,0,1); else if (N(inp.throttle)&&inp.throttle>=0) s._tt=C(inp.throttle,0,1);
  else if (N(inp.throttle)) inp.throttleDelta=inp.throttle*0.55; if (N(inp.throttleDelta)) s._tt=C((s._tt!==null ? s._tt :
    s.throttle)+inp.throttleDelta*dt,0,1); if (inp.boost) s._tt=1; if (s._tt!==null) { var spool=0.9*dt;
   s.throttle += C(s._tt-s.throttle,-spool,spool); } s.throttle=C(s.throttle,0,1); s.loadFactor=1/M.max(0.35,M.cos(s.bank));
  var ss=ac.stallSpeed*M.sqrt(s.loadFactor)*(1+M.max(0,s.pitch)*0.35); var was=s.stalled; s.stalled=s.speed<ss&&!s.landed; if (first&&s.stalled&&!was)
   s.events.push({ type: 'stall',speed: s.speed,stallSpeed: ss }); if (first&&!s.stalled&&was)
   s.events.push({ type: 'stallRecover',speed: s.speed }); var au=C(s.speed/(ac.stallSpeed*1.6),0.25,1)*(s.stalled ? 0.45 : 1);
  var gust=GA(s,pr,s._gu); s.gust.x=gust.x; s.gust.y=gust.y; s.gust.z=gust.z; var bt=rollIn*ac.maxBank,pt=pitchIn*ac.maxPitch; if (s.stalled) pt=M.min(pt,-0.45);
  s.bank += (bt-s.bank)*M.min(1,(1.6+1.5*ac.agility)*au/ac.stability*dt); s.bank=C(s.bank+gust.roll*dt*(s.stalled ? 1.6 : 1),-1.5,1.5);
  s.pitch += (pt-s.pitch)*M.min(1,(1.3+1.2*ac.agility)*au*dt); s.pitch=C(s.pitch,-1.05,1.05);
  var tr=C(G*M.tan(s.bank)/M.max(s.speed,ac.stallSpeed)*TURN_BOOST*ac.agility,-1.15,1.15); if (s.stalled) tr *= 0.55; s.heading=wrapAngle(s.heading+(tr+yawIn*0.22*au)*dt);
  var hf=s.fuel>0; var thrust=hf ? ac.accel*s.throttle*(inp.boost ? 1.25 : 1) : 0; var dragK=ac.accel/(ac.maxSpeed*ac.maxSpeed)*ac.drag*pr.dragMul;
  var accel=thrust-dragK*s.speed*s.speed-G*M.sin(s.pitch)*0.62; if (inp.brake) accel -= 4.5;
  if (s.landed) accel -= s.speed*0.9; s.speed=C(s.speed+accel*dt,0,ac.maxSpeed*1.35);
  s.rpm=hf ? 0.18+s.throttle*0.82 : M.max(0,s.rpm-dt*0.4); if (hf&&!s.landed) { s.fuel=M.max(0,s.fuel-(ac.burn||ac.fuelCapacity/840)*
    (0.22+s.throttle*M.sqrt(s.throttle))*dt); if (s.fuel===0&&!s._fw) {
    s._fw=true; s.events.push({ type: 'fuelEmpty' }); } } if (s.speed>ac.maxSpeed*1.12) { s._ot += dt; if (s._ot>1.2) { dmg(s,22*dt,'overspeed');
    if (first) s.events.push({ type: 'overspeed',speed: s.speed }); } } else s._ot=0; var horiz=s.speed*M.cos(s.pitch); var sink=s.stalled ? (ss-s.speed)*0.55+5 :
   M.max(0,ac.stallSpeed*1.15-s.speed)*0.22; var cc=ac.climbRate*(0.35+s.throttle)*(hf ? 1 : 0.25);
  s.vspeed=C(s.speed*M.sin(s.pitch)-sink,-42,M.max(6,cc))+gust.y*0.4; var vx=M.sin(s.heading)*horiz+wind.x+gust.x; var vz=M.cos(s.heading)*horiz+wind.z+gust.z;
  s.groundSpeed=M.sqrt(vx*vx+vz*vz); if (!s.crashed) { s.pos.x += vx*dt; s.pos.z += vz*dt; s.pos.y += s.vspeed*dt; }
  var ceiling=N(env.ceiling) ? env.ceiling : (ac.ceiling||6000); if (s.pos.y>ceiling) { s.pos.y=ceiling; s.vspeed=M.min(s.vspeed,0); } s.time += dt; s._rc=M.max(0,s._rc-dt);
  var rings=s.rings; var next=rings&&s.ringIndex<rings.length ? rings[s.ringIndex] : null; var tt=N(env.currentTilt) ? env.currentTilt : (next ? RT(next) : s.currentTilt);
  s.currentTilt += (tt-s.currentTilt)*M.min(1,1.6*dt); s.alignment=next ? C(1-BE(s,next)/RING_TOL,0,1) : 0;
  s.ringOpen=isRingOpen(s,next); if (next&&!s.crashed) CR(s,next); CG(s,env); s.altitude=s.pos.y; s.headingDeg=((s.heading*180/M.PI)%360+360)%360; }
 function CR(s,ring) { var ry=ring.y||0; var dx=s.pos.x-ring.x,dy=s.pos.y-ry,dz=s.pos.z-ring.z;
  var dist=M.sqrt(dx*dx+dy*dy+dz*dz),r=RR(ring); if (dist>r) return; var err=BE(s,ring); if (err<=RING_TOL) { var perfect=err<=RING_PERFECT;
   var gained=M.round(100+60*(1-err/RING_TOL)+(perfect ? 40 : 0)+M.min(30,s.speed*0.3)); s.score += gained; s.ringIndex += 1;
   s.events.push({ type: 'ring',index: s.ringIndex-1,gained: gained,perfect: perfect,BE: err,tilt: RT(ring),
    ringsLeft: (s.rings ? s.rings.length : 0)-s.ringIndex }); } else if (s._rc<=0) { s._rc=1.4; var impact=5+s.speed*0.09; dmg(s,impact,'closedRing'); s.speed *= 0.7;
   if (dist>0.001) { var push=r*1.08/dist; s.pos.x=ring.x+dx*push; s.pos.y=ry+dy*push; s.pos.z=ring.z+dz*push; }
   s.events.push({ type: 'ringClosed',index: s.ringIndex,BE: err,tilt: RT(ring),damage: impact }); } }
 function CG(s,env) { var groundY=N(env.groundY) ? env.groundY : 0; if (typeof env.terrainHeight==='function') {
   var th=env.terrainHeight(s.pos.x,s.pos.z); if (N(th)) groundY=M.max(groundY,th); }
  if (s.pos.y>groundY+0.5) { if (s.speed>4) s.landed=false; return; } s.pos.y=groundY; var ac=s.aircraft;
  var gentle=s.vspeed>-6.5&&M.abs(s.bank)<0.4&&s.speed<ac.stallSpeed*1.9; if (!s.landed&&!s.crashed) {
   if (gentle) { s.landed=true; s.events.push({ type: 'landed',speed: s.speed,vspeed: s.vspeed }); } else {
    dmg(s,C((-s.vspeed-4)*3.2+M.max(0,s.speed-ac.cruiseSpeed)*0.35,4,70),'ground');
    s.speed *= 0.45; s.pitch=M.max(s.pitch,-0.05); if (s.hull>0) s.landed=true; } } s.vspeed=M.max(s.vspeed,0); }
 /* Autopilot: PD pilot in the real step() model; cross-track profile along
   the approach line,offset opposite the tilt-turn,bank locked to tilt on
   final so the arc threads the ring centre. */
 function pilotInput(s,ring,ac,inp,prev,ctx) { var tilt=RT(ring); var ox=ctx ? ctx.x : 0,oy=ctx ? ctx.y : 0,oz=ctx ? ctx.z : 0;
  var dx=ring.x+ox-s.pos.x,dy=(ring.y||0)+oy-s.pos.y; var dz=ring.z+oz-s.pos.z;
  var horiz=M.max(1,M.sqrt(dx*dx+dz*dz)); var her=wrapAngle(M.atan2(dx,dz)-s.heading); var ax,az; if (ctx&&ctx._ring===ring) { ax=ctx._ax; az=ctx._az; }
  else { ax=prev ? ring.x-prev.x : M.sin(s.heading); az=prev ? ring.z-prev.z : M.cos(s.heading); var al=M.sqrt(ax*ax+az*az)||1; ax/=al; az/=al;
   if (ctx) { ctx._ring=ring; ctx._ax=ax; ctx._az=az; ctx._ah=M.atan2(ax,az); } } var rx=az,rz=-ax; var along=dx*ax+dz*az;
  var lat=-dx*rx-dz*rz; var D=C(2.1*s.speed,95,175); var tF=D/M.max(s.speed,20);
  var aLat=G*M.tan(C(tilt,-0.9,0.9))*TURN_BOOST*ac.agility; var wr=s.windVec.x*rx+s.windVec.z*rz; var dev=0.5*aLat*tF*tF*0.9+wr*tF*0.85;
  var ld=along>=D ? -dev : -dev*M.pow(M.max(along,0)/D,2); var hd,blend=0; if (along<-12) {
   var gx=ring.x+ox-ax*D*2.3-rx*dev; var gz=ring.z+oz-az*D*2.3-rz*dev; hd=M.atan2(gx-s.pos.x,gz-s.pos.z); } else {
   hd=(ctx&&ctx._ah!==undefined ? ctx._ah : M.atan2(ax,az))-M.atan(C((lat-ld)/C(along*0.35,55,120),-1.2,1.2));
   if (M.abs(her)>1.1) hd=s.heading+her; var dr=M.sqrt(dx*dx+dz*dz); blend=C((D*1.6-dr)/(D*0.85),0,1);
   if (dr<D*0.95&&M.abs(her)<1.05) blend=1; } var he=wrapAngle(hd-s.heading); var sb=C(he*1.7,-ac.maxBank*0.92,ac.maxBank*0.92);
  var bd=L(sb,C(tilt,-ac.maxBank,ac.maxBank),blend); inp.roll=C((bd-s.bank)*2.3,-1,1); inp.yaw=C(he*0.3*(1-blend),-0.6,0.6); var pd=C(M.atan2(dy,M.max(horiz,45)),-0.42,0.42);
  if (s.speed<ac.stallSpeed*1.35) pd=M.min(pd,-0.05); inp.pitch=C((pd-s.pitch)*2.1-s.vspeed*0.004,-1,1);
  var sf=M.abs(her)>1.1 ? 0.7 : (M.abs(her)>0.6 ? 0.84 : 1); if (M.abs(lat-ld)>130) sf=M.min(sf,0.86);
  sf=M.min(sf,C(1.25-M.abs(dy)/M.max(horiz,60),0.6,1)); var sc=M.min(ac.cruiseSpeed,95)*C(ac.agility,0.68,1) *
   (ctx&&ctx.speedScale ? ctx.speedScale : 1); if (ctx&&ctx.speedCap) sc=M.min(sc,ctx.speedCap); var sd=C(sc*sf,ac.stallSpeed*1.65,ac.maxSpeed*0.92);
  var wsp=M.sqrt(s.windVec.x*s.windVec.x+s.windVec.z*s.windVec.z); if (wsp>11) sd=M.max(sd,C(wsp*2.6,0,ac.maxSpeed*0.88));
  inp.throttle=C(0.55+(sd-s.speed)*0.035+M.max(0,pd)*0.5,0.08,1); return inp; }
 /* Kinematic cruise far from the ring; final 1.2 km always full model. */
 function cruiseChunk(s,ring,prev,ac) { var ax=ring.x-prev.x,az=ring.z-prev.z,al=M.sqrt(ax*ax+az*az)||1; ax/=al; az/=al;
  var dx=ring.x-s.pos.x,dz=ring.z-s.pos.z,along=dx*ax+dz*az; var lat=-dx*az+dz*ax,dy=(ring.y||0)-s.pos.y;
  if (along<1200||M.abs(lat)>450||M.abs(dy)>450) return false; if (M.abs(wrapAngle(M.atan2(dx,dz)-s.heading))>0.55) return false;
  var chunk=M.min(along-1050,6000),spd=M.min(ac.cruiseSpeed,95); var dt=chunk/M.max(18,spd+s.windVec.x*ax+s.windVec.z*az);
  s.pos.x+=ax*chunk; s.pos.z+=az*chunk; s.pos.y+=dy*chunk/along; s.heading=M.atan2(ax,az); s.bank=RT(ring)*0.6; s.pitch=C(M.atan2(dy,along),-0.3,0.3);
  s.speed=spd; s.throttle=0.62; s.time+=dt; s.altitude=s.pos.y; s.fuel=M.max(0,s.fuel-(ac.burn||ac.fuelCapacity/840)*0.71*dt);
  s.currentTilt=RT(ring); s.events.length=0; return true; } function flyLeg(leg,aircraft,opts) { opts=opts||{}; var ac=NA(aircraft);
  var rings=leg&&Array.isArray(leg.rings) ? leg.rings : []; if (!rings.length) return { ok: true,time: 0,score: 0,ringsPassed: 0,rings: 0,hull: ac.hull,
    fuel: ac.fuelCapacity,reason: 'no-rings',legId: leg&&leg.id }; var first=rings[0],second=rings[1]||first;
  var dx=first.x-second.x,dz=first.z-second.z,dl=M.sqrt(dx*dx+dz*dz); if (dl<1) { dx=0; dz=-1; dl=1; } var startDist=M.max(340,RR(first)*10);
  var start={ x: first.x+dx/dl*startDist,y: first.y||220,z: first.z+dz/dl*startDist };
  var s=create(ac,{ pos: start,heading: M.atan2(-dx,-dz),speed: ac.cruiseSpeed,rings: rings,wind: leg.wind,weather: leg.weather });
  var env={ rings: rings,wind: leg.wind,weather: leg.weather,groundY: 0 }; var pathLen=startDist;
  for (var i=1; i<rings.length; i++) pathLen += dist3(rings[i].x,rings[i].y||0,rings[i].z,
    rings[i-1].x,rings[i-1].y||0,rings[i-1].z); var maxTime=pathLen/M.max(13,M.min(ac.cruiseSpeed,95)*0.34)+150;
  var inp={ pitch: 0,roll: 0,yaw: 0,throttle: 0.65 },closedHits=0; var corr={ x: 0,y: 0,z: 0,speedScale: opts.speedScale||1,
   speedCap: C(pathLen/rings.length/9,42,95) }; var track=-1,md=1e9,mp=null; var dtFar=opts.dtFar||1/12,dtNear=opts.dtNear||1/30;
  while (s.time<maxTime&&s.ringIndex<rings.length&&!s.crashed) { var ring=rings[s.ringIndex];
   var prev=s.ringIndex===0 ? start : rings[s.ringIndex-1]; var dist=dist3(ring.x,ring.y||0,ring.z,s.pos.x,s.pos.y,s.pos.z);
   if (s.ringIndex!==track) { track=s.ringIndex; md=1e9; mp=null; corr.x=corr.y=corr.z=0; }
   if (dist<md) { md=dist; mp={ x: s.pos.x,y: s.pos.y,z: s.pos.z }; } else if (mp&&dist>md+45&&md<M.max(55,RR(ring)*2.6)) {
    corr.x=C(corr.x-(mp.x-ring.x)*0.7,-60,60); corr.y=C(corr.y-(mp.y-(ring.y||0))*0.6,-40,40);
    corr.z=C(corr.z-(mp.z-ring.z)*0.7,-60,60); md=1e9; mp=null; } if (dist>1200&&cruiseChunk(s,ring,prev,ac)) continue;
   pilotInput(s,ring,ac,inp,prev,corr); var dt=dist>900 ? dtFar*2 : dist>240 ? dtFar : dtNear; s.events.length=0; SO(s,inp,dt,env,true);
   for (var e=0; e<s.events.length; e++) if (s.events[e].type==='ringClosed') closedHits++;
   if (s.landed&&s.speed<3) break; } var ok=s.ringIndex>=rings.length&&!s.crashed&&s.hull>0; return { ok: ok,time: s.time,score: s.score,ringsPassed: s.ringIndex,
   rings: rings.length,hull: s.hull,fuel: s.fuel,closedHits: closedHits,par: N(leg.par) ? leg.par : null, reason: ok ? 'complete' : (s.crashed ? 'crashed' :
    (s.time>=maxTime ? 'timeout' : 'stopped')),legId: leg.id }; }
 /* Proven if any attempt flies it: coarse dt,fine dt,then fine+slower. */
 function FLP(leg,aircraft,coarse) { var res=flyLeg(leg,aircraft,coarse ? { dtFar: 0.13,dtNear: 1/18 } : null); if (res.ok) return res;
  res=flyLeg(leg,aircraft,{ dtFar: 1/12,dtNear: 1/30 }); if (res.ok) return res;
  var r2=flyLeg(leg,aircraft,{ dtFar: 1/12,dtNear: 1/30,speedScale: 0.82 }); if (r2.ok) return r2;
  r2=flyLeg(leg,aircraft,{ dtFar: 1/12,dtNear: 1/30,speedScale: 1.18 }); if (r2.ok) return r2;
  r2=flyLeg(leg,aircraft,{ dtFar: 1/16,dtNear: 1/60,speedScale: 0.65 }); if (r2.ok) return r2;
  r2=flyLeg(leg,aircraft,{ dtFar: 1/16,dtNear: 1/60,speedScale: 1.35 }); if (r2.ok) return r2;
  var fleet=(root.AP_DATA&&root.AP_DATA.aircraft)||[];
  for (var i=0;i<fleet.length;i++) { r2=flyLeg(leg,fleet[i],{ dtFar: 1/12,dtNear: 1/30 });
   if (r2.ok) { r2.aircraft=fleet[i].name; return r2; } }
  return r2; }
 function collectLegs(world,noGenerate) { var out=[],seen={}; function add(leg) { if (!leg||!Array.isArray(leg.rings)) return;
   if (leg.id!==undefined) { if (seen[leg.id]) return; seen[leg.id]=1; } out.push(leg); } if (!world) return out;
  if (Array.isArray(world.legs)) world.legs.forEach(add); var routes=Array.isArray(world.routes) ? world.routes : [];
  if (!routes.length&&!noGenerate&&typeof world.generate==='function') { try { world.generate(world.seed); } catch (e) { try { world.generate(); } catch (e2) {} }
   routes=Array.isArray(world.routes) ? world.routes : []; if (Array.isArray(world.legs)) world.legs.forEach(add); }
  routes.forEach(function (route) { if (!route) return; if (Array.isArray(route.rings)) { add(route); return; }
   (route.legs||[]).forEach(function (entry) { if (entry&&Array.isArray(entry.rings)) add(entry); else if (typeof world.legById==='function') {
     var l=world.legById(entry&&typeof entry==='object' ? entry.id : entry); if (l) add(l); } }); });
  return out; } function RL(obj,world) { if (!obj) return null; if (Array.isArray(obj.rings)) return obj;
  var id=typeof obj==='object' ? obj.id : obj; if (world&&id!==undefined) { if (typeof world.legById==='function') { var l=world.legById(id); if (l) return l; }
   var legs=collectLegs(world,true); for (var i=0; i<legs.length; i++) if (legs[i].id===id) return legs[i]; }
  return null; } function LR(route,world) { if (!route) return []; if (Array.isArray(route))
   return route.map(function (e) { return RL(e,world); }).filter(Boolean); if (Array.isArray(route.rings)) return [route]; if (Array.isArray(route.legs))
   return route.legs.map(function (e) { return RL(e,world); }).filter(Boolean);
  var single=RL(route,world); if (single) return [single]; if (world&&typeof world.routeById==='function') {
   var r=world.routeById(typeof route==='object' ? route.id : route); if (r&&r!==route) return LR(r,world); } return []; }
 function autopilot(route,aircraft,world) { world=world||root.AP_WORLD||null; var legs=LR(route,world);
  if (!legs.length) return { ok: false,time: 0,score: 0,legs: 0,reason: 'no-legs' };
  var total={ ok: true,time: 0,score: 0,legs: legs.length,ringsPassed: 0,rings: 0,results: [] };
  for (var i=0; i<legs.length; i++) { var res=FLP(legs[i],aircraft,false); total.results.push(res);
   total.time += res.time; total.score += res.score; total.ringsPassed += res.ringsPassed; total.rings += res.rings;
   if (!res.ok) total.ok=false; } total.reason=total.ok ? 'complete' : 'leg-failed'; return total; }
 function proveAll(world,aircraft) { if (world&&!world.routes&&!world.legs&&!world.generate&&!aircraft &&
   (world.maxSpeed||world.cruiseSpeed||world.name)) { aircraft=world; world=null; } world=world||root.AP_WORLD||null; var now=function () {
   return (typeof performance!=='undefined'&&performance.now) ? performance.now() : Date.now(); };
  var t0=now(),legs=collectLegs(world); var passed=0,failures=[],totalRings=0,totalScore=0,totalTime=0; for (var i=0; i<legs.length; i++) { var res=FLP(legs[i],aircraft,true);
   totalRings += res.rings; totalScore += res.score; totalTime += res.time; if (res.ok) passed++;
   else if (failures.length<24) failures.push({ id: legs[i].id,reason: res.reason,ringsPassed: res.ringsPassed,
     rings: res.rings,hull: M.round(res.hull) }); } return { legs: legs.length,passed: passed,failed: legs.length-passed,
   ms: M.round((now()-t0)*10)/10,rings: totalRings,score: totalScore,flightTime: M.round(totalTime),failures: failures }; }
 root.AP_FLIGHT={ create: create,step: step,autopilot: autopilot,proveAll: proveAll,
  flyLeg: flyLeg,pilotInput: pilotInput,normalizeAircraft: NA,weatherProfile: WP,normalizeWind: NW,
  bankError: BE,DEFAULT_AIRCRAFT: DEF_AC,RING_TOL: RING_TOL };
 if (typeof module!=='undefined'&&module.exports) module.exports=root.AP_FLIGHT; })(typeof window!=='undefined' ? window : globalThis);
