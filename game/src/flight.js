//AP_FLIGHT bank=tilt rings/stall/weather/systems/proveAll 2,880
(function(root){'use strict';var{max:mx,min:mn,abs:ab,sqrt:sq,atan:at,atan2:at2,sin:sn,cos:cs,PI,round:rd,tan,pow,floor:fl}=Math,IA=Array.isArray,G=9.81,RING_TOL=.21,RING_PERFECT=.10,TURN_BOOST=1.7,MAX_DT=.25;
 var C=(v,lo,hi)=>!(v>=lo)?lo:v>hi?hi:v,TY=(v,t)=>typeof v==t,N=v=>TY(v,'number')&&isFinite(v),df=(v,d)=>N(v)?v:d,
 wrapAngle=a=>{if(!N(a))return 0;a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a},
 pick=(o,names,def)=>{if(o)for(var n of names)if(N(o[n]))return o[n];return def},
 dist3=(ax,ay,az,bx,by,bz)=>Math.hypot(ax-bx,ay-by,az-bz);function NA(a){if(a&&a._n) return a;
 a=a||{};var kmh=N(a.cruiseKmh),mr=(kmh?(a.maxKmh||a.cruiseKmh*1.25)/3.6:pick(a,['maxSpeed','topSpeed'],104))*1.32,
 raw=(kmh?a.cruiseKmh/3.6:pick(a,['cruiseSpeed','cruise'],70))*1.35;
 var out={_n:true,name:a.name||a.title||'Aurora Standard',color:a.color,engines:a.engines,wingspanM:a.wingspanM,maxSpeed:mx(68,mr<=118?mr:118+sq(mr-118)*2.2),cruiseSpeed:C(raw<=112?raw:112+sq(raw-112)*1.2,54,145),stallSpeed:C(N(a.stallKmh)?a.stallKmh/3.6:pick(a,['stallSpeed','stall'],23),8,60),accel:C(N(a.accel)?a.accel:N(a.powerKw)&&N(a.mtowKg)?7.2+4*a.powerKw/a.mtowKg:7.5,2,20),climbRate:C(pick(a,['climbRate','climbMs'],16)+.5,3,40),agility:C(N(a.handling)?a.handling/6.5:pick(a,['agility'],1),.4,2.2),maxBank:C(N(a.bankLimitDeg)?a.bankLimitDeg*PI/180:pick(a,['maxBank'],1.05),.5,1.45),maxPitch:C(pick(a,['maxPitch','pitchLimit'],.62),.3,1.1),fuelCapacity:mx(5,pick(a,['fuelCapacity','fuelL'],100)),burn:N(a.burnLph)?mx(0,a.burnLph)/150:0,ceiling:pick(a,['ceilingM'],6000),hull:mx(10,pick(a,['hull','armor'],100)),drag:C(pick(a,['drag'],1),.8,2),stability:C(N(a.stability)&&a.stability>2?a.stability/7:pick(a,['stability'],1),.4,2)};
 if(out.stallSpeed>=out.cruiseSpeed) out.stallSpeed=out.cruiseSpeed*.45;return out}var WEATHER_TABLE=[
 [/storm|thunder/,5.5,.8,1.12],[/gale|squall|blizzard/,5,.75,1],
 [/rain|snow|drizzle|rime/,2.6,.45,1.06],[/fog|mist|haze/,.8,.12,1],
 [/aurora|current|river/,1.6,.3,1],[/breeze|wind|katabatic|dust|smoke|cirrus/,2,.35,1],
 [/calm|clear|fair/,.4,.08,1]];function WP(weather){var kind='clear',gust=null,turb=null;
 if(TY(weather,'string')) kind=weather.toLowerCase();else if(weather&&TY(weather,'object')){
   var rawKind=weather.kind||weather.name||weather.type||'clear';
   kind=(TY(rawKind,'string')?rawKind:'clear').toLowerCase();if(N(weather.gust)) gust=C(weather.gust,0,12);if(N(weather.turbulence)) turb=C(weather.turbulence,0,2)
   }var p={kind,gust:.6,turbulence:.15,dragMul:1};for(var i=0;i<WEATHER_TABLE.length;i++){var r=WEATHER_TABLE[i];
   if(r[0].test(kind)){p.gust=r[1];p.turbulence=r[2];p.dragMul=r[3];break}}
 var ex={'crystal-calm':.05,'aurora-clear':.12,'high-cirrus':.2,drizzle:.22,
 'rime-fog':.15,katabatic:.65,'dust-haze':.4,'solar-storm':.3}[kind];
 if(ex!==void 0)p.turbulence=ex;
 if(gust!==null) p.gust=gust;if(turb!==null) p.turbulence=turb; return p}
 function NW(wind,profile){var x=0,z=0;if(N(wind)) x=wind;else if(wind&&TY(wind,'object')){
   if(N(wind.x)||N(wind.z)){x=N(wind.x)?wind.x:0;z=N(wind.z)?wind.z:0}
   else{var sp=C(pick(wind,['speed','strength'],0),0,60);
    var dir=pick(wind,['dir','direction'],0);if(ab(dir)>6.29) dir*=PI/180;
    x=sn(dir)*sp;z=cs(dir)*sp}}x=C(x,-60,60);z=C(z,-60,60);
  return{x,z,speed:sq(x*x+z*z)}}function GA(s,profile,out){var t=s.time,a=profile.gust;
 out.x=a*sn(t*1.1+s.pos.x*.004);out.z=a*cs(t*.9+s.pos.z*.005);out.y=a*.35*sn(t*1.7+(s.pos.x+s.pos.z)*.006);
 out.roll=profile.turbulence*.3*sn(t*2.9+s.pos.x*.013)*sn(t*1.3+s.pos.z*.007);return out}
 var RT=ring=>!ring?0:N(ring.tiltRad)?ring.tiltRad:N(ring.tilt)?(ab(ring.tilt)>1.6?ring.tilt*PI/180:ring.tilt):0,
 RR=ring=>ring&&N(ring.r)&&ring.r>0?ring.r:56,BE=(s,ring)=>ab(wrapAngle(s.bank-RT(ring))),
 RS=(d,r)=>C(.24*pow(170/mx(d,170),.62)*C((r||56)/56,.8,1.25),.03,.26),
 isRingOpen=(s,ring)=>!!ring&&BE(s,ring)<=RING_TOL*([1.5,1.35,1.2][s.ringIndex||0]||1);
function cellAt(leg,t,sev){if(!leg||!sev||!leg.rings||!leg.rings.length)return null;var h=0,id=String(leg.id||'x');for(var i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))>>>0;var mid=leg.rings[fl(leg.rings.length/2)],ang=h%628/100,off=600+h%900,wx=leg.wind?df(leg.wind.x,0):0,wz=leg.wind?df(leg.wind.z,0):0,vx=wx*.55+sn(ang)*2.5,vz=wz*.55+cs(ang)*2.5,vm=sq(vx*vx+vz*vz);if(vm>9){vx*=9/vm;vz*=9/vm}var dt2=t-(leg.par||200)/2;return{x:mid.x+sn(ang)*off+vx*dt2,z:mid.z+cs(ang)*off+vz*dt2,r:850+170*sev,sev,vx,vz}}
function create(aircraft,opts){
 opts=opts||{};var ac=NA(aircraft);var rings=opts.rings||(opts.leg&&opts.leg.rings)||null,pos=opts.pos||{};var s={pos:{x:df(pos.x,0),y:df(pos.y,220),z:df(pos.z,0)},heading:wrapAngle(df(opts.heading,0)),pitch:C(df(opts.pitch,0),-1,1),bank:C(df(opts.bank,0),-1.5,1.5),speed:df(opts.speed,ac.cruiseSpeed),altitude:0,vspeed:0,throttle:C(df(opts.throttle,.62),0,1),currentTilt:0,ringIndex:0,score:0,hull:df(opts.hull,ac.hull),fuel:df(opts.fuel,ac.fuelCapacity),time:0,weather:opts.weather||(opts.leg&&opts.leg.weather)||'clear',wind:opts.wind!==undefined?opts.wind:(opts.leg?opts.leg.wind:0),aircraft:ac,rings,stalled:false,ringOpen:false,loadFactor:1,rpm:0,gust:{x:0,y:0,z:0},windVec:{x:0,z:0},landed:false,crashed:false,events:[],heat:0,peakHeat:0,boostSec:0,flap:0,flapTgt:0,trim:0,gear:0,gearTgt:0,ice:0,cell:null,cellSec:0,_ss:0,_tt:null,_ot:0,_fw:false,_bst:false,_bt:null,_hot:false,_oh:false,_ek:null,_pr:null,_wv:null,_gu:{x:0,y:0,z:0,roll:0}};s.altitude=s.pos.y;
 if(rings&&rings.length) s.currentTilt=RT(rings[0]);return s}function dmg(s,amount,cause){
 if(!N(amount)||amount<=0||s.crashed) return;s.hull=mx(0,s.hull-amount);s.events.push({type:'damage',amount,cause,hull:s.hull});
 if(s.hull<=0){s.crashed=true;s.events.push({type:'crashed',cause})}}
 function step(s,inp,dt,env){if(!s) return s;inp=inp||{};env=env||{};dt=C(df(dt,1/60),0,MAX_DT);
if(!N(s.pos.x)||!N(s.pos.y)||!N(s.pos.z))s.pos={x:0,y:220,z:0};if(!N(s.heading))s.heading=0;if(!N(s.bank))s.bank=0;if(!N(s.pitch))s.pitch=0;if(!N(s.speed))s.speed=s.aircraft?s.aircraft.cruiseSpeed:60;if(!N(s.fuel))s.fuel=0;if(!N(s.hull))s.hull=1;if(!N(s.time))s.time=0;if(!N(s.heat))s.heat=0;if(!N(s.peakHeat))s.peakHeat=s.heat;if(!N(s.throttle))s.throttle=.62;if(!N(s.flap+s.flapTgt+s.trim+s.gear+s.gearTgt+s.ice))s.flap=s.flapTgt=s.trim=s.gear=s.gearTgt=s.ice=0;s.events.length=0;if(dt===0) return s;var n=mx(1,Math.ceil(dt/.1)),h=dt/n;for(var i=0;i<n;i++) SO(s,inp,h,env,i===0);return s}
function SO(s,inp,dt,env,first){var ac=s.aircraft||(s.aircraft=NA(null)),leg=env.leg||null;if(env.rings) s.rings=env.rings;else if(leg&&leg.rings) s.rings=leg.rings;var we=env.weather!==undefined?env.weather:(leg&&leg.weather!==undefined?leg.weather:s.weather),wi=env.wind!==undefined?env.wind:(leg&&leg.wind!==undefined?leg.wind:s.wind);s.weather=we;s.wind=wi;var key=(TY(we,'string')?we:'obj')+'|'+(N(wi)?wi:(wi&&(wi.x+','+wi.z+','+wi.speed+','+wi.dir)));if(!s._pr||s._ek!==key||(we&&TY(we,'object'))){s._ek=key;s._pr=WP(we);s._wv=NW(wi,s._pr)}var pr=s._pr,wind=s._wv;s.windVec=wind;var pitchIn=C(df(inp.pitch,0),-1,1),rollIn=C(df(inp.roll,df(inp.bank,0)),-1,1),yawIn=C(df(inp.yaw,df(inp.rudder,0)),-1,1);if(inp.up) pitchIn+=1;if(inp.down) pitchIn-=1;if(inp.left) rollIn-=1;if(inp.right) rollIn+=1;pitchIn=C(pitchIn,-1,1);rollIn=C(rollIn,-1,1);if(first&&N(inp.flapStep)){if(inp.flapStep>0&&s.speed>ac.maxSpeed*.62)s.events.push({type:'flapInhibit'});else s.flapTgt=C(s.flapTgt+inp.flapStep,0,2)}if(first&&inp.gearToggle){if(!s.gearTgt&&s.speed>ac.maxSpeed*.72)s.events.push({type:'gearInhibit'});else s.gearTgt=s.gearTgt?0:1}var mv=(a,b,r)=>a+C(b-a,-r*dt,r*dt);s.flap=mv(s.flap,s.flapTgt,.5);s.gear=mv(s.gear,s.gearTgt,.4);if(N(inp.trimDelta))s.trim=C(s.trim+inp.trimDelta*.35*dt,-1,1);if(inp.trimReset)s.trim=0;if(env.sys)s.ice=C(s.ice+(df(env.icing,0)*.018-(inp.deice?.05:0))*dt,0,1);if(N(inp.throttleSet)) s._tt=C(inp.throttleSet,0,1);else if(N(inp.throttle)&&inp.throttle>=0) s._tt=C(inp.throttle,0,1);else if(N(inp.throttle)) inp.throttleDelta=inp.throttle*.55;if(N(inp.throttleDelta)) s._tt=C((s._tt!==null?s._tt:s.throttle)+inp.throttleDelta*dt,0,1);var bst=!!inp.boost&&!s._hot&&s.fuel>0;if(bst){if(!s._bst){s._bst=true;s._bt=s._tt!==null?s._tt:s.throttle}s._tt=1}else if(s._bst){s._bst=false;if(s._bt!==null) s._tt=s._bt;s._bt=null}if(s._tt!==null){var spool=.9*dt;s.throttle+=C(s._tt-s.throttle,-spool,spool)}s.throttle=C(s.throttle,0,1);s.loadFactor=1/mx(.35,cs(s.bank));var ss=mn(ac.maxSpeed*.92,ac.stallSpeed*1.12*sq(s.loadFactor)*(1+mx(0,s.pitch)*.3)*(1-.11*s.flap)*(1+.35*s.ice));s._ss=ss;var was=s.stalled;s.stalled=!s.landed&&s.speed<ss*(was?1.08:1);if(s.stalled!==was){s.events.push(s.stalled?{type:'stall',speed:s.speed,stallSpeed:ss}:{type:'stallRecover',speed:s.speed})}var au=C(s.speed/(ac.stallSpeed*1.6),.25,1)*(s.stalled?.45:1)*(1-.25*s.ice);var gust=GA(s,pr,s._gu);s.gust.x=gust.x;s.gust.y=gust.y;s.gust.z=gust.z;var sev=df(env.cellSev,leg&&leg.weather==='storm'?3:0),cell=sev?cellAt(leg,s.time,sev):null;s.cell=cell;if(cell){var cdx=s.pos.x-cell.x,cdz=s.pos.z-cell.z,cd=sq(cdx*cdx+cdz*cdz),ci=sev/5*Math.exp(-(cd/cell.r)*(cd/cell.r));cell.d=cd;cell.i=ci;s.cellSec+=ci*dt;var cm=6.3*ci/mx(cd,1);s.windVec={x:wind.x+(-cdz+cdx*.5)*cm,z:wind.z+(cdx+cdz*.5)*cm};s.gust.y-=3.5*ci;gust.roll+=.22*ci*sn(3.1*s.time)}else s.windVec=wind;var bt=inp.level?0:inp.bankAbs&&N(inp.bank)?rollIn*ac.maxBank:ab(rollIn)>.04?rollIn*ac.maxBank:s.bank,pt=C(pitchIn+s.trim*.4,-1,1)*ac.maxPitch;if(N(inp.apHdg)&&ab(rollIn)<=.04)bt=C(wrapAngle(inp.apHdg-s.heading)*1.1,-.45,.45);if(N(inp.apAlt)&&ab(pitchIn)<=.04&&!s.stalled)pt=C((inp.apAlt-s.pos.y)*.0035-s.vspeed*.018,-.24,.24);if(s.stalled) pt=mn(pt,-.45);s._pb=s.bank;s.bank+=(bt-s.bank)*mn(1,(1.6+1.5*ac.agility)*au/ac.stability*dt);s.bank=C(s.bank+gust.roll*dt*(s.stalled?1.6:1),-1.5,1.5);s.pitch+=(pt-s.pitch)*mn(1,(1.3+1.2*ac.agility)*au*dt);s.pitch=C(s.pitch,-1.05,1.05);var kk=G/mx(s.speed,ac.stallSpeed)*TURN_BOOST*ac.agility,tr=C(kk*tan(s.bank),-.9,.9);if(!N(inp.yaw)&&!N(inp.rudder)&&s.rings&&s.ringIndex<s.rings.length){var ex=s.bank-s.currentTilt,w=.35*C(1.35-ab(ex)/.45,0,1)*C(ab(s.currentTilt)*30,0,1);tr=C((1-w)*tr+w*kk*tan(ex*.7),-.9,.9)}if(s.stalled) tr*=.55;s.heading=wrapAngle(s.heading+(tr+yawIn*.22*au)*dt);var hf=s.fuel>0,overLim=mn(ac.maxSpeed*1.14,s.flap>.05?ac.maxSpeed*.62:9e9,s.gear>.05?ac.maxSpeed*.72:9e9),boostCap=ac.maxSpeed*1.12,boostMul=bst?1+.75*C((boostCap-s.speed)/(boostCap-ac.maxSpeed),0,1)*(1-.6*s.heat):1,thrust=hf?ac.accel*s.throttle*boostMul*(inp.deice?.88:1)*mn(1,(overLim/mx(s.speed,1))**2):0,dragK=ac.accel/(ac.maxSpeed*ac.maxSpeed)*ac.drag*pr.dragMul*(1+.16*s.flap+.38*s.gear+.55*s.ice),accel=thrust-dragK*s.speed*s.speed*(.55+.45*s.loadFactor+mx(0,s.pitch)*.55)-(s.landed?0:G*sn(s.pitch)*.88)-mx(0,ss*1.5-s.speed)*.06;if(inp.brake) accel-=4.5;if(s.speed>overLim) accel-=(s.speed-overLim)*.1;if(s.landed) accel-=s.speed*2.5+2;s.speed=C(s.speed+accel*dt,0,ac.maxSpeed*1.35);s.rpm=hf?.18+s.throttle*.82:mx(0,s.rpm-dt*.4);if(hf&&!s.landed){var vr=s.speed/ac.cruiseSpeed;s.fuel=mx(0,s.fuel-(ac.burn||ac.fuelCapacity/460)*(.22+s.throttle*sq(s.throttle))*mn(1.7,.55+.45*vr*vr)*(bst?3.2:1)*dt);if(s.fuel===0&&!s._fw){s._fw=true;s.events.push({type:'fuelEmpty'})}}if(bst&&!s.landed){s.heat=mn(1,s.heat+dt*.1);s.boostSec=(s.boostSec||0)+dt}else s.heat=mx(0,s.heat-dt*.11);s.peakHeat=mx(s.peakHeat||0,s.heat);if(s.heat>=1&&!s._hot){s._hot=true;if(first)s.events.push({type:'boostCut'})}if(s._hot&&s.heat<=.5)s._hot=false;
 if(s.heat>.72&&!s.landed){if(!s._oh){s._oh=true;if(first)s.events.push({type:'overheat',heat:s.heat})}
   dmg(s,(s.heat-.72)*ac.hull*.028*dt,'overheat')}else if(s.heat<.6)s._oh=false;
 if(s.speed>overLim&&!s.landed){var ot0=s._ot;s._ot+=dt;
   if(first&&(ot0===0||fl(s._ot)>fl(ot0)))
    s.events.push({type:'overspeed',speed:s.speed,limit:overLim});
   if(s._ot>.8) dmg(s,mn(8,(s.speed-overLim)*.6)*C((s._ot-.8)/2.5,0,1)*dt,'overspeed')}
 else s._ot=0;var horiz=s.speed*cs(s.pitch);var sink=(s.stalled?(ss-s.speed)*.55+5:
   mx(0,ac.stallSpeed*1.15-s.speed)*.22)*(1-.18*s.flap)+2.4*s.ice;var cc=ac.climbRate*(.9+s.throttle*1.4)*(hf?1:.25)*(1-.08*s.flap-.25*s.ice);
 s.vspeed=C(s.speed*sn(s.pitch)-sink,-42,mx(6,cc))+gust.y*.3;var vx=sn(s.heading)*horiz+s.windVec.x+gust.x*.75;var vz=cs(s.heading)*horiz+s.windVec.z+gust.z*.75;
 if(s.landed){vx=sn(s.heading)*horiz;vz=cs(s.heading)*horiz}
 s._px=s.pos.x;s._py=s.pos.y;s._pz=s.pos.z;
 if(!s.crashed){s.pos.x+=vx*dt;s.pos.z+=vz*dt;s.pos.y+=s.vspeed*dt}
 var ceiling=df(env.ceiling,ac.ceiling||6000);if(s.pos.y>ceiling){s.pos.y=ceiling;s.vspeed=mn(s.vspeed,0)}s.time+=dt;
 var rings=s.rings,next=rings&&s.ringIndex<rings.length?rings[s.ringIndex]:null,
 tt=df(env.currentTilt,next?RT(next):s.currentTilt);
 s.currentTilt+=(tt-s.currentTilt)*mn(1,1.6*dt);
 s.ringOpen=isRingOpen(s,next);if(next&&!s.crashed) CR(s,next);CG(s,env);s.altitude=s.pos.y;s.headingDeg=((s.heading*180/PI)%360+360)%360}
function CR(s,ring){var ry=ring.y||0;var dx=s.pos.x-ring.x,dy=s.pos.y-ry,dz=s.pos.z-ring.z;var dist=sq(dx*dx+dy*dy+dz*dz),r=RR(ring);s.ringDist=dist;s.ringScale=RS(dist,r);var hd=N(ring.heading)?ring.heading*PI/180:s.heading,nx=sn(hd),nz=cs(hd);var px=(s._px===undefined?s.pos.x:s._px)-ring.x,py=(s._py===undefined?s.pos.y:s._py)-ry,pz=(s._pz===undefined?s.pos.z:s._pz)-ring.z,pa=px*nx+pz*nz,al=dx*nx+dz*nz;if(!((pa<0&&al>=0)||(pa>0&&al<=0)))return;var f=pa/(pa-al),cx=px+(dx-px)*f,cy=py+(dy-py)*f,cz=pz+(dz-pz)*f;if(sq(cx*cx+cy*cy+cz*cz)>r*(s.ringIndex===0?1.45:1.15)){if(sq(cx*cx+cy*cy+cz*cz)<r*6){s._miss=1;s._missN=(s._missN||0)+1}return}var err=ab((s._pb===undefined?s.bank:s._pb+(s.bank-s._pb)*f)-RT(ring));if(err<=RING_TOL*([1.5,1.35,1.2][s.ringIndex]||1)){var perfect=err<=RING_PERFECT;var gained=rd(100+60*(1-err/RING_TOL)+(perfect?40:0)+mn(30,s.speed*.3));s.score+=gained;s.ringIndex+=1;s.events.push({type:'ring',index:s.ringIndex-1,gained,perfect,BE:err,tilt:RT(ring),ringsLeft:(s.rings?s.rings.length:0)-s.ringIndex})}else{var impact=s.time<(s._cool||0)?0:5+s.speed*.09;s._cool=s.time+3.5;dmg(s,impact,'closedRing');s.speed*=.7;s.pos.x=ring.x+cx-nx*r*2.5*(pa<0?1:-1);s.pos.y=ry+cy;s.pos.z=ring.z+cz-nz*r*2.5*(pa<0?1:-1);s._px=s.pos.x;s._py=s.pos.y;s._pz=s.pos.z;s.events.push({type:'ringClosed',index:s.ringIndex,BE:err,tilt:RT(ring),damage:impact})}}
function CG(s,env){var groundY=df(env.groundY,0);if(TY(env.terrainHeight,'function')){var th=env.terrainHeight(s.pos.x,s.pos.z);if(N(th)) groundY=mx(groundY,th)}if(N(env.waterHeight))groundY=mx(groundY,env.waterHeight);else if(s.pos.y<200&&root.AP_WORLD&&root.AP_WORLD.regionAt){var rg=root.AP_WORLD.regionAt(s.pos.x,s.pos.z);if(rg&&rg.def&&N(rg.def.water))groundY=mx(groundY,rg.def.water)}if(s.pos.y>groundY+.5){if(s.speed>4) s.landed=false;return}s.pos.y=groundY;var ac=s.aircraft;var gentle=s.vspeed>(env.sys&&s.gear>.8?-8:-6.5)&&ab(s.bank)<.4&&s.speed<ac.stallSpeed*1.9;if(!s.landed&&!s.crashed){if(env.sys&&s.gear<.8&&s.speed>4)dmg(s,16,'belly');if(gentle){s.landed=true;s.events.push({type:'landed',speed:s.speed,vspeed:s.vspeed})}else{dmg(s,C((-s.vspeed-4)*3.2+mx(0,s.speed-ac.cruiseSpeed)*.35,4,45),'ground');s.speed*=.45;s.pitch=mx(s.pitch,-.05);if(s.hull>0) s.landed=true}}s.vspeed=mx(s.vspeed,0)}
 function pilotInput(s,ring,ac,inp,prev,ctx){var tilt=RT(ring);var ox=ctx?ctx.x:0,oy=ctx?ctx.y:0,oz=ctx?ctx.z:0;
 var dx=ring.x+ox-s.pos.x,dy=(ring.y||0)+oy-s.pos.y;var dz=ring.z+oz-s.pos.z;
 var horiz=mx(1,sq(dx*dx+dz*dz));var her=wrapAngle(at2(dx,dz)-s.heading);var ax,az;if(ctx&&ctx._ring===ring){ax=ctx._ax;az=ctx._az}
 else{ax=prev?ring.x-prev.x:sn(s.heading);az=prev?ring.z-prev.z:cs(s.heading);var al=sq(ax*ax+az*az)||1;ax/=al;az/=al;
   if(ctx){ctx._ring=ring;ctx._ax=ax;ctx._az=az;ctx._ah=at2(ax,az)}}var rx=az,rz=-ax;var along=dx*ax+dz*az;
 var lat=-dx*rx-dz*rz;var D=C(2.1*s.speed,95,175);var tF=D/mx(s.speed,20);
 var aLat=G*tan(C(tilt,-.9,.9))*TURN_BOOST*ac.agility;var wr=s.windVec.x*rx+s.windVec.z*rz;var dev=.5*aLat*tF*tF*.9+wr*tF*.85;
 var ld=along>=D?-dev:-dev*pow(mx(along,0)/D,2);var hd,blend=0;
 var heavy=ac.agility<.85||(ac.agility<.95&&ab(wr)>20);
 if(along<-12){var bk=heavy?mx(D*2.3,mn(2400,2.4*s.speed*s.speed/(G*TURN_BOOST*ac.agility*tan(ac.maxBank)))):D*2.3;
   var gx=ring.x+ox-ax*bk-rx*dev;var gz=ring.z+oz-az*bk-rz*dev;hd=at2(gx-s.pos.x,gz-s.pos.z)}else{
   hd=(ctx&&ctx._ah!==undefined?ctx._ah:at2(ax,az))-at(C((lat-ld)/C(along*.35,55,120),-1.2,1.2));
   if(ab(her)>1.1) hd=s.heading+her;var dr=sq(dx*dx+dz*dz);blend=C((D*.9-dr)/(D*.4),0,1);
   if(dr<D*.5&&ab(her)<1.05) blend=1}
 if(heavy&&ab(wr)>12) hd-=Math.asin(C(wr/mx(s.speed,20),-.65,.65));
 var he=wrapAngle(hd-s.heading);var sb=C(he*3,-ac.maxBank,ac.maxBank);
 var bd=sb+(C(tilt,-ac.maxBank,ac.maxBank)-sb)*blend;
var gain=mn(5.2,mx(2.3,4/ac.maxBank));
inp.roll=C((bd-s.bank)*gain,-1,1);delete inp.yaw;var pd=C(at2(dy,mx(horiz,45)),-.42,.42);
 if(s.speed<ac.stallSpeed*1.35) pd=mn(pd,-.05);inp.pitch=C((pd-s.pitch)*2.1-s.vspeed*.004,-1,1);
 var sf=ab(her)>1.1?.7:(ab(her)>.6?.84:1);if(ab(lat-ld)>130) sf=mn(sf,.86);
 sf=mn(sf,C(1.25-ab(dy)/mx(horiz,60),.6,1));var sc=mn(ac.cruiseSpeed,78)*C(ac.agility,.52,1)*
   (ctx&&ctx.speedScale?ctx.speedScale:1);if(ctx&&ctx.speedCap) sc=mn(sc,ctx.speedCap);var sd=C(sc*sf,ac.stallSpeed*1.65,ac.maxSpeed*.92);
 var wsp=sq(s.windVec.x*s.windVec.x+s.windVec.z*s.windVec.z);
 if(heavy&&(along<0||ab(her)>.6)) sd=mn(sd,mx(ac.stallSpeed*1.8,54));
 else if(wsp>11) sd=mx(sd,C(wsp*2.6,0,ac.maxSpeed*.88));
 inp.throttle=C(.55+(sd-s.speed)*.035+mx(0,pd)*.5,.08,1);return inp}
 function cruiseChunk(s,ring,prev,ac){var ax=ring.x-prev.x,az=ring.z-prev.z,al=sq(ax*ax+az*az)||1;ax/=al;az/=al;
 var dx=ring.x-s.pos.x,dz=ring.z-s.pos.z,along=dx*ax+dz*az;var lat=-dx*az+dz*ax,dy=(ring.y||0)-s.pos.y;
 if(s.fuel<=0||along<1500||ab(lat)>450||ab(dy)>450) return false;if(ab(wrapAngle(at2(dx,dz)-s.heading))>.55) return false;
 var chunk=mn(along-1250,6000),spd=mn(ac.cruiseSpeed,78);var dt=chunk/mx(18,spd+s.windVec.x*ax+s.windVec.z*az);
 s.pos.x+=ax*chunk;s.pos.z+=az*chunk;s.pos.y+=dy*chunk/along;s.heading=at2(ax,az);s.bank=RT(ring)*.6;s.pitch=C(at2(dy,along),-.3,.3);
 s.speed=spd;s.throttle=.62;s.time+=dt;s.altitude=s.pos.y;var vr=spd/ac.cruiseSpeed;
 s.fuel=mx(0,s.fuel-(ac.burn||ac.fuelCapacity/460)*.71*(.55+.45*vr*vr)*dt);
 s.currentTilt=RT(ring);s.events.length=0;return true}function flyLeg(leg,aircraft,opts){opts=opts||{};var ac=NA(aircraft);
 var rings=leg&&IA(leg.rings)?leg.rings:[];if(!rings.length) return{ok:true,time:0,score:0,ringsPassed:0,rings:0,hull:ac.hull,
    fuel:ac.fuelCapacity,reason:'no-rings',legId:leg&&leg.id};var first=rings[0],second=rings[1]||first;
 var dx=first.x-second.x,dz=first.z-second.z,dl=sq(dx*dx+dz*dz);if(dl<1){dx=0;dz=-1;dl=1}var startDist=mx(340,RR(first)*10);
 var start={x:first.x+dx/dl*startDist,y:first.y||220,z:first.z+dz/dl*startDist};
 var s=create(ac,{pos:start,heading:at2(-dx,-dz),speed:mn(ac.cruiseSpeed,112),rings,wind:leg.wind,weather:leg.weather});
 var env={rings,leg,wind:leg.wind,weather:leg.weather,groundY:0,sys:1,icing:leg.weather==='snow'?.5:leg.weather==='storm'?.35:0,cellSev:leg.weather==='storm'?3:0,terrainHeight:root.AP_WORLD?.heightAt};var pathLen=startDist;
 for(var i=1;i<rings.length;i++) pathLen+=dist3(rings[i].x,rings[i].y||0,rings[i].z,
    rings[i-1].x,rings[i-1].y||0,rings[i-1].z);var maxTime=pathLen/mx(13,mn(ac.cruiseSpeed,78)*.34)+150;
 var inp={pitch:0,roll:0,throttle:.65},closedHits=0;var corr={x:0,y:0,z:0,speedScale:opts.speedScale||1,
   speedCap:C(pathLen/rings.length/9,42,78)};var track=-1,md=1e9,mp=null;var dtFar=opts.dtFar||1/12,dtNear=opts.dtNear||1/30;
 while(s.time<maxTime&&s.ringIndex<rings.length&&!s.crashed){var ring=rings[s.ringIndex];
   var prev=s.ringIndex===0?start:rings[s.ringIndex-1];var dist=dist3(ring.x,ring.y||0,ring.z,s.pos.x,s.pos.y,s.pos.z);
   if(s.ringIndex!==track){track=s.ringIndex;md=1e9;mp=null;corr.x=corr.y=corr.z=0}
   if(dist<md){md=dist;mp={x:s.pos.x,y:s.pos.y,z:s.pos.z}}else if(mp&&dist>md+45&&md<mx(55,RR(ring)*2.6)){
    corr.x=C(corr.x-(mp.x-ring.x)*.7,-60,60);corr.y=C(corr.y-(mp.y-(ring.y||0))*.6,-40,40);
    corr.z=C(corr.z-(mp.z-ring.z)*.7,-60,60);md=1e9;mp=null}if(dist>1500&&cruiseChunk(s,ring,prev,ac)) continue;
   pilotInput(s,ring,ac,inp,prev,corr);var dt=dist>900?dtFar*2:dist>240?dtFar:dtNear;s.events.length=0;SO(s,inp,dt,env,true);
   for(var e=0;e<s.events.length;e++) if(s.events[e].type==='ringClosed') closedHits++;
   if(s.landed&&s.speed<3) break}var ok=s.ringIndex>=rings.length&&!s.crashed&&s.hull>0;return{ok,time:s.time,score:s.score,ringsPassed:s.ringIndex,
   rings:rings.length,hull:s.hull,fuel:s.fuel,closedHits,par:N(leg.par)?leg.par:null, reason:ok?'complete':(s.crashed?'crashed':
    (s.time>=maxTime?'timeout':'stopped')),legId:leg.id}}
 var ATT=[[.13,1/18],[1/12,1/30],[1/12,1/30,.82],[1/12,1/30,1.18],
  [1/16,1/60,.65],[1/16,1/60,1.35],[1/12,1/30,.55]]
  .map(a=>({dtFar:a[0],dtNear:a[1],speedScale:a[2]}));
 function proveAttempt(leg,i){return i<ATT.length?flyLeg(leg,null,ATT[i]):null}
 function FLP(leg,aircraft,coarse,noFb){var r2=null;
 for(var i=coarse?0:1;i<ATT.length;i++){r2=flyLeg(leg,aircraft,ATT[i]);if(r2.ok) return r2}
 if(noFb) return r2;
 var fleet=(root.AP_DATA&&root.AP_DATA.aircraft)||[];
 for(var i=0;i<fleet.length;i++){r2=flyLeg(leg,fleet[i],{dtFar:1/12,dtNear:1/30});
   if(r2.ok){r2.ok=false;r2.fallbackAircraft=fleet[i].name;r2.reason='fallback-only';return r2}}
 return r2}
 function collectLegs(world,noGenerate){var out=[],seen={};function add(leg){if(!leg||!IA(leg.rings)) return;
   if(leg.id!==void 0){if(seen[leg.id]) return;seen[leg.id]=1}out.push(leg)}if(!world) return out;
 if(IA(world.legs)) world.legs.forEach(add);var routes=IA(world.routes)?world.routes:[];
 if(!routes.length&&!noGenerate&&TY(world.generate,'function')){try{world.generate(world.seed)}catch(e){try{world.generate()}catch(e2){}}
   routes=IA(world.routes)?world.routes:[];if(IA(world.legs)) world.legs.forEach(add)}
 routes.forEach(route=>{if(!route) return;if(IA(route.rings)){add(route);return}
   (route.legs||[]).forEach(entry=>{if(entry&&IA(entry.rings)) add(entry);else if(TY(world.legById,'function')){
     var l=world.legById(entry&&TY(entry,'object')?entry.id:entry);if(l) add(l)}})});
 return out}function RL(obj,world){if(!obj) return null;if(IA(obj.rings)) return obj;
 var id=TY(obj,'object')?obj.id:obj;if(world&&id!==void 0){if(TY(world.legById,'function')){var l=world.legById(id);if(l) return l}
   var legs=collectLegs(world,true);for(var i=0;i<legs.length;i++) if(legs[i].id===id) return legs[i]}
 return null}function LR(route,world){if(!route) return[];if(IA(route))
   return route.map(e=>RL(e,world)).filter(Boolean);if(IA(route.rings)) return[route];if(IA(route.legs))
   return route.legs.map(e=>RL(e,world)).filter(Boolean);
 var single=RL(route,world);if(single) return[single];if(world&&TY(world.routeById,'function')){
   var r=world.routeById(TY(route,'object')?route.id:route);if(r&&r!==route) return LR(r,world)}return[]}
 function autopilot(route,aircraft,world){world=world||root.AP_WORLD||null;var legs=LR(route,world);
 if(!legs.length) return{ok:false,time:0,score:0,legs:0,reason:'no-legs'};
 var total={ok:true,time:0,score:0,legs:legs.length,ringsPassed:0,rings:0,results:[]};
 for(var i=0;i<legs.length;i++){var res=FLP(legs[i],aircraft,false);total.results.push(res);
   total.time+=res.time;total.score+=res.score;total.ringsPassed+=res.ringsPassed;total.rings+=res.rings;
   if(!res.ok) total.ok=false}total.reason=total.ok?'complete':'leg-failed';return total}
 function proveAll(world,aircraft){if(world&&!world.routes&&!world.legs&&!world.generate&&!aircraft&&
   (world.maxSpeed||world.cruiseSpeed||world.name)){aircraft=world;world=null}world=world||root.AP_WORLD||null;
 var now=()=>(typeof performance!='undefined'&&performance.now)?performance.now():Date.now();
 var t0=now(),legs=collectLegs(world);var passed=0,failures=[],totalRings=0,totalScore=0,totalTime=0;for(var i=0;i<legs.length;i++){var res=FLP(legs[i],aircraft,true,true);
   totalRings+=res.rings;totalScore+=res.score;totalTime+=res.time;if(res.ok) passed++;
   else if(failures.length<24) failures.push({id:legs[i].id,reason:res.reason,ringsPassed:res.ringsPassed,
     rings:res.rings,hull:rd(res.hull),fallbackAircraft:res.fallbackAircraft||null})}return{legs:legs.length,passed,failed:legs.length-passed,
   ms:rd((now()-t0)*10)/10,rings:totalRings,score:totalScore,flightTime:rd(totalTime),failures}}
 root.AP_FLIGHT={create,step,autopilot,proveAll,
 flyLeg,proveLeg:leg=>FLP(leg,null,true,true),proveAttempt,proveAttempts:ATT.length,
 pilotInput,normalizeAircraft:NA,weatherProfile:WP,normalizeWind:NW,
 bankError:BE,ringScale:RS,cellAt,RING_TOL};
 if(typeof module!='undefined'&&module.exports) module.exports=root.AP_FLIGHT})(globalThis);
