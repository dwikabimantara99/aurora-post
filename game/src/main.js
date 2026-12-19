// AURORA POST main: loop, input, launch/finish; campaign chapter locks
// (240 legs/chapter), daily contract, passport, ghost rival, medals/payout,
// proof sweep — 2,880 legs · 25,057 rings · 1,121 medals on menu/results.
(function(){
"use strict";
var canvas=document.getElementById("game"),ctx=canvas.getContext("2d");
var M=Math,W=canvas.width,H=canvas.height,world=window.AP_WORLD,data=window.AP_DATA,
flight=window.AP_FLIGHT,render=window.AP_RENDER,audio=window.AP_AUDIO,sys=window.AP_SYSTEMS,profile=null;
try{profile=sys?sys.deserializeProfile(localStorage.getItem("aurora-post-v1")):null}catch(e){}
if(sys&&!profile)profile=sys.createProfile("aurora");function save(){try{if(profile)localStorage.setItem("aurora-post-v1",sys.serializeProfile(profile))}catch(e){}}
function rankName(){return profile?sys.rankFor(profile.medals.count,profile.xp).rank.name:null}
var camp=sys?sys.campaign("aurora"):null;function passport(){if(!camp||!profile)return null;
var pr=sys.campaignProgress(camp,profile.missionsDone,profile.medals.count);
return{done:pr.missionsDone,missions:72,chapters:camp.chapters.map((ch,i)=>({
regionName:ch.regionName,done:pr.chapters[i].done,of:6,
unlocked:pr.chapters[i].unlocked,reason:pr.chapters[i].lockReason,
lockReason:pr.chapters[i].lockReason}))}}
/* Legs are region-major: 240 legs per chapter, in campaign order. */
function legLock(){var p=passport();if(!p)return null;
var total=legs().length||2880,idx=((legIndex%total)+total)%total,
ch=p.chapters[M.min(11,M.floor(idx/240))];
return ch&&!ch.unlocked?(ch.reason||"chapter locked"):null}
/* Daily contract after camp: cap region at highest unlocked chapter. */
var maxRi=0,pp0=passport();
if(pp0)pp0.chapters.forEach((ch,i)=>{if(ch.unlocked)maxRi=i});
var dc0=sys?sys.dailyContracts(new Date().toISOString().slice(0,10),1,maxRi)[0]:null;
var screen="menu",prev="menu",paused=false,tab=0,keys={},mouse={x:W/2,y:H/2,down:false},
legIndex=0,aircraftIndex=0,proof=null,traffic=null,weatherSim=null,state=null,result=null,
last=performance.now(),warnUntil=0,bankTgt=0,level=false,wasOpen=false,inpObj={},envObj={};
function legs(){return world&&world.legs?world.legs:[]}function currentLeg(){var a=legs();return a.length?a[((legIndex%a.length)+a.length)%a.length]:null}
function aircraft(){var a=data&&data.aircraft;
return a?a[((aircraftIndex%a.length)+a.length)%a.length]
:{name:"Aurora Postwing",cruise:62,agility:1}}
function launch(){
/* Locked aircraft stay locked until their medal gate is met. */
if(profile&&aircraft().unlockMedals>profile.medals.count){
screen="menu";return false}
/* Locked chapters stay locked until medal/prev-mission gate is met. */
if(legLock()){screen="menu";return false}
var leg=currentLeg(),rings=leg&&leg.rings,r=rings&&rings[0];
if(rings){rings=rings.map((q,i)=>{var f=i?.75:.5;
return i<2?{...q,tilt:q.tilt*f,tiltRad:q.tiltRad*f,
r:q.r*(i?1:1.15)}:q});
leg={...leg,rings};r=rings[0]}
var r2=(rings&&rings[1])||r,opts={leg,throttle:1.0};
if(r){
var dx=r.x-r2.x,dz=r.z-r2.z,dl=M.hypot(dx,dz)||1;
opts.pos={x:r.x+dx/dl*400,y:r.y||220,z:r.z+dz/dl*400};
opts.heading=M.atan2(-dx,-dz);opts.bank=r.tiltRad||0
}
state=flight.create(sys&&profile?sys.applyUpgrades(aircraft(),profile.wallet):aircraft(),opts);
state.leg=leg;state.warning="";state.cargo=100;state.shutHits=0;
state.streak=0;state.bestStreak=0;state.streakBonus=0;paused=false;screen="fly";
bankTgt=opts.bank||0;level=false;wasOpen=false;
state.rival=sys&&leg?sys.seededRivals(sys.createBoard("aurora"),leg.id,leg.par)
.sort((a,b)=>a.timeSec-b.timeSec)[0]:null;
if(audio){audio.unlock&&audio.unlock();audio.ui&&audio.ui()}
return true
}
function finish(ok){
var leg=(state&&state.leg)||currentLeg();
var hit=state?state.ringIndex:0,shut=state?state.shutHits||0:0,dc=dc0;
var xpGain=ok&&profile?sys.xpForFlight({legs:1,ringsOpened:hit,ringsTotal:leg?leg.rings.length:0}):0;
if(profile)profile.xp+=xpGain;
var board=null,meta=null,mission=null,cv=null;
var dmg=M.max(0,(aircraft().hull||0)-(state?state.hull:0));
var beaten=!!(ok&&state&&state.rival&&state.time<state.rival.timeSec);
/* Cargo +5 pts/% into score/board. LIVE storm front pays its map
   multiplier; storm-weather leg alone pays x1.5. */
var bonus=ok&&state?M.round(state.cargo)*5:0,totalScore=(state?state.score:0)+bonus,stormMult=1;
if(sys&&leg){var nowD=new Date(),hr=nowD.getUTCHours();
var front=sys.stormSchedule("aurora",nowD.toISOString().slice(0,10))
.find(f=>f.region===leg.region&&hr>=f.startHour&&hr<f.endHour);
stormMult=front?front.payoutMultiplier:leg.weather==="storm"?1.5:1}
if(sys&&profile&&leg){
board=sys.submitScore(profile.board,{route:leg.id,parSec:leg.par,pilot:"YOU",
rings:leg.rings.length,timeSec:state?state.time:0,score:totalScore,
ringsPct:leg.rings.length?M.round(hit/leg.rings.length*100):0}).top;
if(ok){
camp.chapters.forEach(ch=>{ch.missions.forEach(m=>{
if(m.routes.indexOf(leg.route)>=0)mission={id:m.id,title:m.title,chapter:ch.id}})});
if(mission)profile.missionsDone[mission.id]=1;
var ac=aircraft().id,perf=!shut&&hit>=leg.rings.length,MC=sys.MEDAL_CATEGORIES,
aw=(i,k)=>k&&sys.awardMedal(profile.medals,MC[i].id,k);
aw(0,leg.route);aw(1,perf&&leg.route);aw(2,leg.weather+":"+leg.region);
aw(3,leg.weather+":"+ac);aw(5,ac+":"+leg.region);
aw(6,leg.from+":depart");aw(6,leg.to+":arrive");aw(6,perf&&leg.to+":perfect");
leg.rings.forEach(r=>aw(4,M.round(r.tilt/10)*10+":"+leg.region));
if(perf)profile.stats.perfectRoutes++;
var pay=sys.flightPayout({legs:1,ringsOpened:hit,ringsTotal:leg.rings.length,
distanceKm:leg.distanceKm||0,cargoKg:aircraft().cargoKg||0,damage:dmg,
perfect:perf,stormMult});
sys.earn(profile.wallet,pay.net);
profile.stats.legs++;profile.stats.rings+=hit;
profile.stats.routes=Object.keys(profile.medals.earned)
.filter(k=>k.startsWith("route-postmark:")).length;
if(leg.weather==="storm")profile.stats.stormLegs++;
if(leg.weather==="aurora"||leg.region==="nocturne-highlands")profile.stats.nightLegs++;
profile.stats.chapters=sys.campaignProgress(camp,profile.missionsDone,0)
.chapters.filter(c=>c.complete).length;
profile.stats.creditsEarned+=pay.net;profile.stats.medals=profile.medals.count;
if(beaten)profile.stats.ghostsBeaten++;
var ach=sys.evaluateAchievements(profile.stats,profile.achievements),nxt=null;
sys.UPGRADES.forEach(u=>{var tier=profile.wallet.upgrades[u.id]||0;
if(tier<u.maxTier&&(!nxt||u.costs[tier]<nxt.cost))
nxt={id:u.id,name:u.name,tier:tier+1,cost:u.costs[tier]}});
meta={gross:pay.gross,repairs:pay.repairs,net:pay.net,stormMult:pay.stormMult,
wallet:profile.wallet.credits,achCount:ach.count,achOf:ach.of,
achNew:ach.newly.map(a=>a.name),
nextUpgrade:nxt?nxt.name+" tier "+nxt.tier+" · "+nxt.cost+" cr":null,
upgrades:sys.UPGRADES.filter(u=>profile.wallet.upgrades[u.id])
.map(u=>u.name+" T"+profile.wallet.upgrades[u.id]),
nextId:nxt?nxt.id:null}}
if(dc){var pd=profile.dc||(profile.dc={id:dc.id,n:0});
if(pd.id!==dc.id)pd.id=dc.id,pd.n=0;
if(ok&&dc.route===leg.route)pd.n++;
cv=sys.contractVerdict(dc,{legsDone:pd.n,ringPct:hit*100/leg.rings.length|0,
damage:dmg,parSec:leg.par,timeSec:state?state.time:0});
cv.legsDone=pd.n;cv.paid=0;
if(pd.n>=dc.legs){cv.paid=cv.payout;sys.earn(profile.wallet,cv.paid);
profile.stats.creditsEarned+=cv.paid;if(cv.passed)profile.stats.contracts++;pd.n=0}
if(meta){meta.contract=cv;meta.wallet=profile.wallet.credits}}}
result={ok,leg,aircraft:aircraft(),time:state?state.time:0,contract:cv,
score:totalScore,rings:state?state.ringIndex:0,
totalRings:leg?leg.rings.length:hit,bestStreak:state?state.bestStreak||0:0,
streakBonus:state?state.streakBonus||0:0,hull:state?state.hull:0,
fuel:state?state.fuel:0,cargo:state?state.cargo:0,
rival:state?state.rival:null,bonus,stormMult,
beaten,board,meta,mission,xpGain,
medals:profile?profile.medals.count:0,passport:passport(),
medalCats:profile?sys.medalProgress(profile.medals).byCategory:null,
proof,counts:world&&world.counts?world.counts():null,shutHits:shut,
accuracy:hit+shut?hit/(hit+shut):0,daily:dc?dc.title:null,pilotRank:rankName()};
screen="results";paused=false;save();
if(audio){audio.setEngine&&audio.setEngine(0,0);audio.alarm&&audio.alarm(false);
if(ok)audio.victory&&audio.victory();else audio.alarm&&audio.alarm()}
}
function input(dt){
var mb=state.aircraft.maxBank;
var roll=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
bankTgt+=roll*mb*1.1*dt;
if(mouse.down)bankTgt=(mouse.x-W/2)/(W/2)*mb;
/* Hands off holds last bank; no decay/auto-match. X alone levels. */
bankTgt=M.max(-mb,M.min(mb,bankTgt));
inpObj.pitch=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)
+(mouse.down?(mouse.y-H/2)/(H/2):0);
if(roll||mouse.down)level=false;inpObj.level=level;inpObj.bank=bankTgt/mb;
inpObj.throttleDelta=((keys.ShiftLeft||keys.ShiftRight?1:0)
-(keys.ControlLeft||keys.ControlRight?1:0))*.6;
inpObj.boost=!!keys.Space;
return inpObj
}
function warn(msg,secs){state.warning=msg;warnUntil=state.time+(secs||2.5)}function step(dt){
if(!state)return;
var leg=state.leg||currentLeg();
Object.assign(envObj,{leg,wind:leg&&leg.wind,weather:leg&&leg.weather,world});
flight.step(state,input(dt),dt,envObj);
(state.events||[]).forEach(e=>{
/* Streak xN pays +10*N into score from x2; shut resets. */
if(e.type==="ring"){state.streak=(state.streak||0)+1;
state.bestStreak=M.max(state.bestStreak||0,state.streak);
if(state.streak>1){var sb=state.streak*10;
state.streakBonus=(state.streakBonus||0)+sb;state.score+=sb;
warn((e.perfect?"PERFECT ":"")+"STREAK x"+state.streak+" +"+sb,1.6)}
else if(e.perfect)warn("PERFECT — CARGO SAFE",1.6)}
if(e.type==="ringClosed")state.streak=0;
if(!audio)return;
if(e.type==="ring"){audio.ring&&audio.ring();
if(e.perfect)audio.ui&&audio.ui();
else if(state.streak<2)state.warning=""}
else if(e.type==="ringClosed"){state.cargo=M.max(0,state.cargo-12);state.shutHits=(state.shutHits||0)+1;warn("RING SHUT — CARGO CRACKED");audio.alarm&&audio.alarm()}
else if(e.type==="stall"){warn("STALL",9);audio.alarm&&audio.alarm(true)}
else if(e.type==="stallRecover"){state.warning="";audio.alarm&&audio.alarm(false)}
else if(e.type==="fuelEmpty"){warn("FUEL EMPTY — GLIDE",9);audio.radio&&audio.radio()}
else if(e.type==="landed"){warn("LANDED",4);audio.radio&&audio.radio()}
else if(e.type==="overspeed"){warn("OVERSPEED");audio.alarm&&audio.alarm()}
});
var ring=state.rings&&state.rings[state.ringIndex];
var rd=ring?M.hypot(ring.x-state.pos.x,ring.y-state.pos.y,ring.z-state.pos.z):9e9;
if(audio&&state.ringOpen&&!wasOpen&&rd<800)audio.ui&&audio.ui("hover");
wasOpen=!!state.ringOpen;
var rel=ring?M.atan2(ring.x-state.pos.x,ring.z-state.pos.z)-state.heading:0;
rel=M.atan2(M.sin(rel),M.cos(rel));
if(sys&&leg)state.windReadout=sys.windReadout(leg.wind,state.heading*57.3);
if(state.stalled)state.warning="STALL";
else if(state.fuel<=0)state.warning="FUEL EMPTY — GLIDE";
else if(ring&&M.abs(rel)>1.9)
state.warning="RING BEHIND — TURN "+(rel>0?"RIGHT":"LEFT");
else if(rd>=800&&state.time>warnUntil&&state.windReadout&&state.windReadout.warning)
state.warning=state.windReadout.warning;
else if(ring&&rd<800&&!state.ringOpen&&state.time>warnUntil){
var err=M.round((ring.tiltRad-state.bank)*57.3);
state.warning="BANK "+(err>0?"RIGHT ":"LEFT ")+M.abs(err)+"°"
}else if(state.time>warnUntil)state.warning="";
if(audio)audio.setEngine(state.rpm||0,M.min(1,(state.speed||0)/state.aircraft.maxSpeed*.65
+M.hypot(state.gust.x,state.gust.z)*.04+M.hypot(state.windVec.x,state.windVec.z)*.012));
var rings=leg&&leg.rings;
if(rings&&state.ringIndex>=rings.length)finish(true);
else if(state.crashed||state.hull<=0)finish(false);
else if(state.landed&&state.fuel<=0&&state.speed<3)finish(false)
}
function demoState(){
var t=performance.now()/1000,tilt=M.sin(t*.5)*.35;
return state||{pos:{x:0,y:460,z:0},heading:.4,pitch:.04,bank:tilt,
speed:64,altitude:460,vspeed:2.1,throttle:.78,currentTilt:tilt,ringIndex:3,
score:1240,hull:.96,fuel:.82,cargo:88,rival:{pilot:"Sanna Rook",timeSec:329},
time:t%90,leg:currentLeg(),demo:true}
}
function menu(){
render.drawChase(ctx,W,H,{...demoState(),demo:1},world);
ctx.fillStyle="rgba(3,10,16,.78)";ctx.fillRect(0,0,W,H);
ctx.textAlign="center";ctx.fillStyle="#ffe9a8";ctx.font="700 74px Georgia,serif";
ctx.fillText("AURORA POST",W/2,150);
ctx.fillStyle="#b8ffe0";ctx.font="600 25px system-ui,sans-serif";
ctx.fillText("Rings only open when your wings match the aurora current",W/2,196);
ctx.fillStyle="#ffffff";ctx.font="700 34px system-ui,sans-serif";
var c=world&&world.counts?world.counts():{};
ctx.fillText((c.legs||2880).toLocaleString("en-US")+" CHECKED LEGS · "+(c.airfields||48)+" AIRFIELDS · 12 AIRCRAFT · 1,121 MEDALS",W/2,258);
ctx.font="700 24px system-ui,sans-serif";ctx.fillStyle="#8ff5c8";
/* 2,880/2,880 claimed only after proof finishes. */
ctx.fillText(proof&&proof.passed>=2880?
"AUTOPILOT-CHECKED 2,880/2,880 · 25,057 RINGS · GHOST RIVAL EVERY LEG":
"AUTOPILOT CHECKING LEGS "+(proof?proof.passed+proof.failed:0)+
"/2,880 · 25,057 RINGS · GHOST RIVAL EVERY LEG",W/2,300);
ctx.fillStyle="#ffd98a";
if(dc0)ctx.fillText("DAILY CONTRACT: "+dc0.title+" · "+dc0.legs+" legs · "+dc0.rewardCredits+" cr · RANK "+rankName()+" · PASSPORT "+(passport()||{}).done+"/72",W/2,346);
ctx.font="500 20px system-ui,sans-serif";ctx.fillStyle="#d7f5e8";
ctx.fillText("ENTER launch · W/S pitch · A/D bank · Space boost · Shift/Ctrl throttle · X level · C cockpit · M map · B almanac · U mute",W/2,H-118);
ctx.fillText("Hands off holds last bank · X levels · match ring tilt yourself · boost burns fuel",W/2,H-88);
var leg=currentLeg(),lk=leg?legLock():null;
if(leg)ctx.fillText("Leg "+(((legIndex%2880)+2880)%2880+1)+": "+leg.fromName+" → "+leg.toName+" · "+aircraft().name+
(profile&&aircraft().unlockMedals>profile.medals.count?
" · LOCKED — needs "+aircraft().unlockMedals+" medals (←/→ change)":"")+
(lk?" · CHAPTER LOCKED — "+lk:"")+
(sys?" · "+sys.windReadout(leg.wind).label:""),W/2,H-52)
}
function frame(now){
var dt=M.min(.05,(now-last)/1000);last=now;
if((screen==="fly"||screen==="cockpit")&&!paused)step(dt);
if(screen==="menu")menu();
else if(screen==="fly")render.drawChase(ctx,W,H,state,world);
else if(screen==="cockpit")render.drawCockpit(ctx,W,H,state,world);
else if(screen==="map")render.drawMap(ctx,W,H,world,legIndex,passport());
else if(screen==="almanac")render.drawAlmanac(ctx,W,H,data,tab);
else if(screen==="results")render.drawResults(ctx,W,H,result);
if(audio&&(screen==="menu"||screen==="results"||paused)){audio.setEngine(0,0);audio.alarm(false)}
if(paused&&(screen==="fly"||screen==="cockpit")){
ctx.fillStyle="rgba(3,10,16,.45)";ctx.fillRect(0,0,W,H);
ctx.textAlign="center";ctx.fillStyle="#ffe9a8";
ctx.font="700 54px system-ui,sans-serif";ctx.fillText("PAUSED — P resume",W/2,H/2)
}
requestAnimationFrame(frame)
}
addEventListener("keydown",function(e){
keys[e.code]=true;if(e.repeat)return;if(audio)audio.unlock();
if(/^(Space|Arrow|Page)/.test(e.code))e.preventDefault();
if(e.code==="Enter"&&(screen==="menu"||screen==="results"))launch();
else if(e.code==="KeyC"&&(screen==="fly"||screen==="cockpit"))
screen=screen==="cockpit"?"fly":"cockpit";
else if(e.code==="KeyP"&&(screen==="fly"||screen==="cockpit"))paused=!paused;
else if(e.code==="KeyX")bankTgt=0,level=true;
else if(e.code==="KeyU"&&audio&&audio.toggleMute)audio.toggleMute();
else if(e.code==="KeyM"){if(screen==="map")screen=prev;else{prev=screen;screen="map"}}
else if(e.code==="KeyB"){if(screen==="almanac")screen=prev;else{prev=screen;screen="almanac"}}
else if(e.code==="Escape"){screen="menu";paused=false}
else if(e.code==="KeyN"&&screen==="results"){legIndex++;launch()}
else if(e.code==="KeyG"&&sys&&profile&&result&&result.meta&&result.meta.nextId){
if(sys.buyUpgrade(profile.wallet,result.meta.nextId).ok){
result.meta.wallet=profile.wallet.credits;result.meta.nextUpgrade=null;save();
result.meta.nextId=null}}
else if(screen==="almanac"&&e.code==="ArrowRight")tab=(tab+1)%4;
else if(screen==="almanac"&&e.code==="ArrowLeft")tab=(tab+3)%4;
else if(screen==="menu"&&e.code==="ArrowRight")aircraftIndex++;
else if(screen==="menu"&&e.code==="ArrowLeft")aircraftIndex--;
else if((screen==="menu"||screen==="map")&&/^Page/.test(e.code))
legIndex+=e.code==="PageDown"?100:-100;
else if((screen==="menu"||screen==="map")&&e.code==="ArrowDown")legIndex++;
else if((screen==="menu"||screen==="map")&&e.code==="ArrowUp")legIndex--
});
addEventListener("keyup",function(e){keys[e.code]=false});
/* Blur mid-flight auto-pauses. */
addEventListener("blur",function(){keys={};mouse.down=false;
if(screen==="fly"||screen==="cockpit")paused=true});canvas.addEventListener("mousemove",function(e){var r=canvas.getBoundingClientRect();
mouse.x=(e.clientX-r.left)*W/r.width;mouse.y=(e.clientY-r.top)*H/r.height});
canvas.addEventListener("pointerdown",function(){mouse.down=true;if(audio)audio.unlock&&audio.unlock();
if(screen==="menu"||screen==="results")launch()});
addEventListener("mouseup",function(){mouse.down=false});window.AP_GAME={launch,finish,passport,legLock,setScreen(s){screen=s},screen(){return screen},
state(){return state||demoState()},result(){return result},proof(){return proof},
traffic(){return traffic},weatherSim(){return weatherSim},legIndex(i){if(i!=null)legIndex=i;return legIndex}};
var q=new URLSearchParams(location.search);if(q.get("leg"))legIndex=+q.get("leg")||0;
if(q.get("screen")){
screen=q.get("screen");
/* A rejected launch (locked aircraft/chapter) stays on menu:
   the query must not overwrite the refusal with fly/cockpit. */
if(screen==="fly"||screen==="cockpit"){if(launch())screen=q.get("screen")}
if(["menu","fly","cockpit","map","almanac"].indexOf(screen)<0)screen="menu"
}
requestAnimationFrame(frame);var proofIdx=0,proofTimer=setInterval(function(){
/* No proof chunks while flying/results. */
if(screen==="fly"||screen==="cockpit"||screen==="results")return;
if(!proof)proof={legs:2880,passed:0,failed:0,rings:0,score:0,flightTime:0,failures:[]};
var legs=world.legs||[],tEnd=performance.now()+4;
while(proofIdx<legs.length&&performance.now()<tEnd){
var res=flight.proveLeg(legs[proofIdx++]);
proof.rings+=res.rings;proof.score+=res.score;proof.flightTime+=res.time;
if(res.ok)proof.passed++;else proof.failed++
}
if(proofIdx>=legs.length)clearInterval(proofTimer)
},50)
})();
