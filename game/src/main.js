(function(){
"use strict";
var canvas=document.getElementById("game"),ctx=canvas.getContext("2d");
var M=Math,W=canvas.width,H=canvas.height,world=window.AP_WORLD,data=window.AP_DATA,
flight=window.AP_FLIGHT,render=window.AP_RENDER,sys=window.AP_SYSTEMS,pf=null;
var audio=window.AP_AUDIO;
if(audio){var rawAudio=audio;audio={};
Object.keys(rawAudio).forEach(k=>{var v=rawAudio[k];
audio[k]=typeof v==="function"?function(){try{return v.apply(rawAudio,arguments)}
catch(e){return false}}:v})}
try{pf=sys?sys.deserializeProfile(localStorage.getItem("aurora-post-v1")):null}catch(e){}
if(sys&&!pf)pf=sys.createProfile("aurora");
function save(){try{if(pf)localStorage.setItem("aurora-post-v1",sys.serializeProfile(pf));return true}catch(e){return false}}
function saveGhost(key,payload){ /* quota: evict other ghosts, retry once; profile already saved */
try{localStorage.setItem(key,payload);return true}catch(e){}
try{for(var i=localStorage.length-1;i>=0;i--){var k=localStorage.key(i);
if(k&&k.indexOf("ap-g:")===0&&k!==key)localStorage.removeItem(k)}
localStorage.setItem(key,payload);return true}catch(e){return false}}
function rankName(){return pf?sys.rankFor(pf.medals.count,pf.xp).rank.name:null}
function upNext(){var nx=null;sys.UPGRADES.forEach(u=>{var t=pf.wallet.upgrades[u.id]||0;
if(t<u.maxTier&&(!nx||u.costs[t]<nx.cost))nx={id:u.id,name:u.name,tier:t+1,cost:u.costs[t]}});return nx}
function upList(){return sys.UPGRADES.filter(u=>pf.wallet.upgrades[u.id]).map(u=>u.name+" T"+pf.wallet.upgrades[u.id])}
var camp=sys?sys.campaign("aurora"):null;
function missionFor(route){var found=null;if(camp)camp.chapters.forEach(ch=>
ch.missions.forEach(m=>{if(m.routes.indexOf(route)>=0)found={...m,chapter:ch.id}}));
return found}
function passport(){if(!camp||!pf)return null;
var pr=sys.campaignProgress(camp,pf.missionsDone,pf.medals.count);
return{done:pr.missionsDone,missions:72,md:pf.medals.count,
up:pf.wallet.upgrades,cr:pf.wallet.credits,
ach:Object.keys(pf.achievements).length,chapters:camp.chapters.map((ch,i)=>({
regionName:ch.regionName,done:pr.chapters[i].done,
unlocked:pr.chapters[i].unlocked,reason:pr.chapters[i].lockReason}))}}
function legLock(){var p=passport();if(!p)return null;
var total=legs().length||2880,idx=((legIndex%total)+total)%total,
ch=p.chapters[M.min(11,M.floor(idx/240))];
return ch&&!ch.unlocked?ch.reason:null}
var maxRi=0,dc0=null,dcDay="";
function refreshDaily(){ /* midnight rollover without reload */
var day=new Date().toISOString().slice(0,10);if(day===dcDay&&dc0)return;
dcDay=day;maxRi=0;var pp=passport();
if(pp)pp.chapters.forEach((ch,i)=>{if(ch.unlocked)maxRi=i});
dc0=sys?sys.dailyContracts(day,1,maxRi)[0]:null}
refreshDaily();
addEventListener("storage",e=>{ /* multi-tab: adopt newer profile, refresh daily */
if(e.key==="aurora-post-v1"&&e.newValue){try{
var np=sys.deserializeProfile(e.newValue);if(np)pf=np}catch(x){}}
if(e.key==="ap-daily")dcDay="",refreshDaily()});
var sc="menu",prev=[],paused=false,tab=0,keys={},mouse={x:W/2,y:H/2,down:false},
legIndex=0,aircraftIndex=0,proof=null,traffic=null,weatherSim=null,st=null,result=null,
last=performance.now(),warnUntil=0,bankTgt=0,level=false,wasOpen=false,inpObj={bankAbs:1},envObj={};
function legs(){return world?world.legs||[]:[]}function currentLeg(){var a=legs();return a.length?a[((legIndex%a.length)+a.length)%a.length]:null}
function aircraft(){var a=data&&data.aircraft;
return a?a[((aircraftIndex%a.length)+a.length)%a.length]
:{name:"Aurora Postwing",cruise:62,agility:1}}
function launch(){refreshDaily();
if(pf&&aircraft().unlockMedals>pf.medals.count||legLock()){
sc="menu";if(audio&&audio.ui)audio.ui("error");return false}
var leg=currentLeg(),rings=leg&&leg.rings,r=rings&&rings[0];
if(rings){rings=rings.map((q,i)=>{var f=i?.75:.5;
return i<2?{...q,tilt:q.tilt*f,tiltRad:q.tiltRad*f,
r:q.r*(i?1:1.15)}:q});
leg={...leg,rings};r=rings[0]}
var r2=(rings&&rings[1])||r,opts={leg,throttle:.85};
if(r){
var dx=r.x-r2.x,dz=r.z-r2.z,dl=M.hypot(dx,dz)||1;
opts.pos={x:r.x+dx/dl*400,y:r.y||220,z:r.z+dz/dl*400};
opts.heading=M.atan2(-dx,-dz);opts.bank=r.tiltRad||0
}
st=flight.create(sys&&pf?sys.applyUpgrades(aircraft(),pf.wallet):aircraft(),opts);
st.leg=leg;st.warning="";st.cargo=100;st.shutHits=0;st._finished=false;
keys={};mouse.down=false;
st.streak=0;st.bestStreak=0;st.streakBonus=0;paused=false;sc="fly";
warnUntil=0;bankTgt=opts.bank||0;level=false;wasOpen=false;
st.ghost=null;try{var g=sys.decodeGhost(localStorage.getItem("ap-g:"+leg.id));
if(g.route===leg.id&&g.samples.length>1)st.ghost=g}catch(e){}
st.rival=st.ghost?{pilot:"YOUR BEST",timeSec:st.ghost.timeSec,recorded:1}:
sys&&leg?sys.seededRivals(sys.createBoard("aurora"),leg.id,leg.par)
.sort((a,b)=>a.timeSec-b.timeSec)[0]:null;
st.rec=sys&&leg?sys.createRecorder(leg.id,5):null;
if(audio){audio.unlock&&audio.unlock();audio.ui&&audio.ui()}
return true
}
function finish(ok){ /* no refresh: pre-midnight flight credits launch-day contract */
if(!st||st._finished)return;st._finished=true;
var leg=(st&&st.leg)||currentLeg();
var hit=st?st.ringIndex:0,shut=st?st.shutHits||0:0,dc=dc0;
var board=null,meta=null,mission=null,cv=null;
var dmg=M.max(0,((st&&st.aircraft&&st.aircraft.hull)||aircraft().hull||0)-(st?st.hull:0));
var beaten=!!(ok&&st&&st.rival&&st.time<st.rival.timeSec);
var bonus=ok&&st?M.round(st.cargo)*5:0,
heatBonus=ok&&st&&st.boostSec>=3&&st.peakHeat<=.72?
M.round(M.min(st.boostSec,15)*10):0,
totalScore=(st?st.score:0)+bonus+heatBonus,stormMult=1;
var ghostSaved=0,ghostPayload=null;
if(ok&&st.rec&&st.rec.samples.length>1&&(!st.ghost||st.time<st.ghost.timeSec))
ghostPayload=["ap-g:"+st.rec.route,sys.encodeGhost(sys.finishGhost(st.rec,
{pilot:"YOU",timeSec:st.time,score:totalScore})),st.rec.samples.length]
if(sys&&leg){var nowD=new Date(),hr=nowD.getUTCHours();
var front=sys.stormSchedule("aurora",nowD.toISOString().slice(0,10))
.find(f=>f.region===leg.region&&hr>=f.startHour&&hr<f.endHour);
stormMult=front?front.payoutMultiplier:leg.weather==="storm"?1.5:1}
var perf=!!(ok&&leg&&!shut&&hit>=leg.rings.length);
var xpGain=ok&&pf?sys.xpForFlight({legs:1,ringsOpened:hit,
ringsTotal:leg?leg.rings.length:0,perfect:perf,storm:stormMult>1,damage:dmg}):0;
if(pf)pf.xp+=xpGain;
if(sys&&pf&&leg){
board=ok?sys.submitScore(pf.board,{route:leg.id,parSec:leg.par,pilot:"YOU",
rings:leg.rings.length,timeSec:st?st.time:0,score:totalScore,
ringsPct:leg.rings.length?M.round(hit/leg.rings.length*100):0}).top:
sys.seededRivals(pf.board,leg.id,leg.par,leg.rings.length);
if(ok){
var mm=missionFor(leg.route);
if(mm){var isNew=!pf.missionsDone[mm.id],
terms=hit*100>=mm.minRingPct*leg.rings.length&&dmg<=mm.maxDamage&&
st.time<=leg.par*mm.parFactor,
mReward=isNew?terms?mm.rewardCredits:M.round(mm.rewardCredits*.15):0,
mXp=isNew?terms?mm.rewardXp:M.round(mm.rewardXp*.15):0;
pf.missionsDone[mm.id]=1;
if(mReward)sys.earn(pf.wallet,mReward),pf.stats.creditsEarned+=mReward;
pf.xp+=mXp;xpGain+=mXp;
mission={id:mm.id,title:mm.title,chapter:mm.chapter,isNew,terms,
reward:mReward,xp:mXp}}
var ac=aircraft().id,MC=sys.MEDAL_CATEGORIES,
aw=(i,k)=>k&&sys.awardMedal(pf.medals,MC[i].id,k);
aw(0,leg.route);aw(1,perf&&leg.route);aw(2,leg.weather+":"+leg.region);
aw(3,leg.weather+":"+ac);aw(5,ac+":"+leg.region);
aw(6,leg.from+":depart");aw(6,leg.to+":arrive");aw(6,perf&&leg.to+":perfect");
leg.rings.forEach(r=>aw(4,M.round(r.tilt/10)*10+":"+leg.region));
if(perf)pf.stats.perfectRoutes++;
var pay=sys.flightPayout({legs:1,ringsOpened:hit,ringsTotal:leg.rings.length,
distanceKm:leg.distanceKm||0,
cargoKg:sys.applyUpgrades(aircraft(),pf.wallet).cargoKg||0,damage:dmg,
perfect:perf,stormMult});
sys.earn(pf.wallet,pay.net);
pf.stats.legs++;pf.stats.rings+=hit;
pf.stats.routes=Object.keys(pf.medals.earned)
.filter(k=>k.startsWith("route-postmark:")).length;
if(leg.weather==="storm")pf.stats.stormLegs++;
if(leg.weather==="aurora"||leg.region==="nocturne-highlands")pf.stats.nightLegs++;
pf.stats.chapters=sys.campaignProgress(camp,pf.missionsDone,0)
.chapters.filter(c=>c.complete).length;
pf.stats.creditsEarned+=pay.net;pf.stats.medals=pf.medals.count;
if(beaten)pf.stats.ghostsBeaten++;
var ach=sys.evaluateAchievements(pf.stats,pf.achievements),nxt=upNext();
meta={gross:pay.gross,repairs:pay.repairs,net:pay.net,stormMult:pay.stormMult,
wallet:pf.wallet.credits,achCount:ach.count,achOf:ach.of,
achNew:ach.newly.map(a=>a.name),
nextUpgrade:nxt?nxt.name+" tier "+nxt.tier+" · "+nxt.cost+" cr":null,
upgrades:upList(),
nextId:nxt?nxt.id:null}}
if(dc){var pd=pf.dc||(pf.dc={id:dc.id,n:0});
if(pd.id!==dc.id)pd.id=dc.id,pd.n=0;
if(ok&&dc.route===leg.route)pd.n++;
cv=sys.contractVerdict(dc,{legsDone:pd.n,ringPct:hit*100/leg.rings.length|0,
damage:dmg,parSec:leg.par,timeSec:st?st.time:0});
cv.legsDone=pd.n;cv.paid=0;
if(pd.n>=dc.legs){cv.paid=cv.payout;sys.earn(pf.wallet,cv.paid);
pf.stats.creditsEarned+=cv.paid;if(cv.passed)pf.stats.contracts++;pd.n=0}
if(meta)meta.wallet=pf.wallet.credits}}
var di=dc?{route:dc.route,progress:cv?cv.legsDone:0,of:dc.legs}:null;
result={ok,leg,aircraft:aircraft(),time:st?st.time:0,contract:cv,
medalHunter:sys&&pf?sys.nextMedal(pf.medals):null,dailyInfo:di,
score:totalScore,rings:st?st.ringIndex:0,
totalRings:leg?leg.rings.length:hit,bestStreak:st?st.bestStreak||0:0,
streakBonus:st?st.streakBonus||0:0,hull:st?st.hull:0,
fuel:st?st.fuel:0,cargo:st?st.cargo:0,
rival:st?st.rival:null,bonus,heatBonus,peakHeat:st?st.peakHeat||0:0,
boostSec:st?st.boostSec||0:0,stormMult,ghostSaved,
beaten,board,meta,mission,xpGain,
medals:pf?pf.medals.count:0,passport:passport(),
medalCats:pf?sys.medalProgress(pf.medals).byCategory:null,
proof,counts:world&&world.counts?world.counts():null,shutHits:shut,
accuracy:hit+shut?hit/(hit+shut):0,
daily:dc?dc.title.split(" — ")[0]+" · "+dc.route+" "+di.progress+"/"+dc.legs+
(cv&&cv.paid?" · +"+cv.paid+" CR PAID"+(cv.passed?"":" (15%: "+cv.fails.join(", ")+")"):
cv&&cv.repeat?" · DONE TODAY +0 CR":""):null,
pilotRank:rankName()};
sc="results";paused=false;save(); /* profile first: ghost must never eat its quota */
if(ghostPayload)result.ghostSaved=saveGhost(ghostPayload[0],ghostPayload[1])?ghostPayload[2]:-1;
if(audio){audio.setEngine&&audio.setEngine(0,0);audio.alarm&&audio.alarm(false);
if(ok)audio.victory&&audio.victory();else audio.alarm&&audio.alarm()}
}
function input(dt){
var mb=st.aircraft.maxBank,K=(a,b)=>keys[a]||keys[b]?1:0,
roll=K("KeyD","ArrowRight")-K("KeyA","ArrowLeft");
bankTgt+=roll*mb*.8*dt;
if(mouse.down)bankTgt=(mouse.x-W/2)/(W/2)*mb;
bankTgt=M.max(-mb,M.min(mb,bankTgt));st.bankTarget=bankTgt;
inpObj.pitch=K("KeyW","ArrowUp")-K("KeyS","ArrowDown")+(mouse.down?(mouse.y-H/2)/(H/2):0);
if(roll||mouse.down)level=false;inpObj.level=level;inpObj.bank=bankTgt/mb;
inpObj.throttleDelta=(K("ShiftLeft","ShiftRight")-K("ControlLeft","ControlRight"))*.6;
inpObj.boost=!!keys.Space;
return inpObj
}
function warn(msg,secs){st.warning=msg;warnUntil=st.time+(secs||2.5)}function step(dt){
if(!st)return;
var leg=st.leg||currentLeg();
Object.assign(envObj,{leg,wind:leg&&leg.wind,weather:leg&&leg.weather,world,terrainHeight:world?.heightAt});
flight.step(st,input(dt),dt,envObj);
if(st.rec)sys.recordSample(st.rec,st.time,{x:st.pos.x,y:st.pos.y,z:st.pos.z,
heading:st.headingDeg,pitch:st.pitch*57.3,roll:st.bank*57.3,speed:st.speed,
throttle:st.throttle,rings:st.ringIndex});
if(st.ghost)st.ghostNow=sys.ghostAt(st.ghost,st.time);
(st.events||[]).forEach(e=>{var A=audio||{};
if(e.type==="ring"){st.streak=(st.streak||0)+1;
st.bestStreak=M.max(st.bestStreak||0,st.streak);
if(st.streak>1){var sb=st.streak*10;
st.streakBonus=(st.streakBonus||0)+sb;st.score+=sb;
warn((e.perfect?"★ PERFECT ":"★ ")+"STREAK x"+st.streak+" +"+sb,1.6)}
else if(e.perfect)warn("★ PERFECT — CARGO SAFE",1.6);else st.warning="";
A.ring&&A.ring();if(e.perfect)A.ui&&A.ui()}
else if(e.type==="ringClosed"){st.streak=0;if(e.damage>0){st.cargo=M.max(0,st.cargo-12);
st.shutHits=(st.shutHits||0)+1}var be=M.round((e.tilt-st.bank)*57.3);
warn((e.damage>0?"CARGO CRACKED":"RING SHUT")+" — "+(e.index<2?"WARM-UP ":"")+"BANK "+(be>0?"RIGHT ":"LEFT ")+
M.abs(be)+"° TO REOPEN",3.5);A.alarm&&A.alarm()}
else if(e.type==="stall"){warn("STALL",9);A.alarm&&A.alarm(true)}
else if(e.type==="stallRecover"){st.warning="";A.alarm&&A.alarm(false)}
else if(e.type==="fuelEmpty"){warn("FUEL EMPTY — GLIDE",9);A.radio&&A.radio()}
else if(e.type==="overheat"){warn("ENGINE HOT — EASE BOOST",4);A.alarm&&A.alarm()}
else if(e.type==="boostCut"){warn("BOOST CUT — COOLING",4);A.alarm&&A.alarm()}
else if(e.type==="landed"){warn("LANDED",4);A.radio&&A.radio()}
else if(e.type==="overspeed"){warn("OVERSPEED");A.alarm&&A.alarm()}
});
var ring=st.rings&&st.rings[st.ringIndex];
var rd=ring?M.hypot(ring.x-st.pos.x,ring.y-st.pos.y,ring.z-st.pos.z):9e9;
if(audio&&st.ringOpen&&!wasOpen&&rd<800)audio.ui&&audio.ui("hover");
wasOpen=!!st.ringOpen;
var rel=ring?M.atan2(ring.x-st.pos.x,ring.z-st.pos.z)-st.heading:0;
rel=M.atan2(M.sin(rel),M.cos(rel));
if(sys&&leg)st.windReadout=sys.windReadout(leg.wind,st.heading*57.3);
if(st.stalled)st.warning="STALL — NOSE DOWN";
else if(st.fuel<=0)st.warning="FUEL EMPTY — GLIDE";
else if(st._hot)st.warning="BOOST CUT — COOLING";
else if(st.heat>.72)st.warning="ENGINE HOT — EASE BOOST";
else if(st._ss&&st.speed<st._ss*1.3)st.warning="STALL WARNING — NOSE DOWN";
else if(ring&&M.abs(rel)>.7&&st.time>warnUntil&&(rd>=800||M.abs(rel)>1.9))
st.warning=(M.abs(rel)>1.9?"MISSED RING ":"RING ")+M.round(rd)+"M — TURN "+
(rel>0?"RIGHT":"LEFT")+(M.abs(rel)>1.9?" BACK":"");
else if(rd>=800&&st.time>warnUntil&&st.windReadout&&st.windReadout.warning)
st.warning=st.windReadout.warning;
else if(ring&&rd<1600&&st.time>warnUntil){
var err=M.round((ring.tiltRad-st.bank)*57.3),dy=(ring.y||0)-st.pos.y;
st.warning=[st.ringOpen?"":(st.ringIndex<2?"WARM-UP ":"")+"BANK "+(err>0?"RIGHT ":"LEFT ")+M.abs(err)+"°",
M.abs(dy)>70?(dy>0?"CLIMB":"DESCEND"):""].filter(Boolean).join(" · ")
}else if(st.time>warnUntil)st.warning="";
if(audio)audio.setEngine(st.rpm||0,M.min(1,(st.speed||0)/st.aircraft.maxSpeed*.65
+M.hypot(st.gust.x,st.gust.z)*.04+M.hypot(st.windVec.x,st.windVec.z)*.012)),
audio.setMusic&&audio.setMusic(st.ringOpen?.85:.35);
var rings=leg&&leg.rings;
if(rings&&st.ringIndex>=rings.length)finish(true);
else if(st.crashed||st.hull<=0)finish(false);
else if(st.landed&&st.fuel<=0&&st.speed<3)finish(false)
}
function demoState(){
var t=performance.now()/1000,tilt=M.sin(t*.5)*.35;
return st||{pos:{x:0,y:460,z:0},heading:.4,pitch:.04,bank:tilt,
speed:64,altitude:460,vspeed:2.1,throttle:.78,currentTilt:tilt,ringIndex:3,
score:1240,hull:.96,fuel:.82,heat:.38,cargo:88,rival:{pilot:"Sanna Rook",timeSec:329},
time:t%90,leg:currentLeg(),demo:true}
}
function menu(){refreshDaily();
render.drawChase(ctx,W,H,{...demoState(),demo:1},world);
ctx.fillStyle="rgba(3,10,16,.78)";ctx.fillRect(0,0,W,H);
ctx.textAlign="center";
var F="px system-ui,sans-serif",mt=(t,y,s,f)=>{ctx.fillStyle=f;
ctx.font="700 "+s+F;ctx.fillText(t,W/2,y)},c=world&&world.counts?world.counts():{};
ctx.fillStyle="#ffe9a8";ctx.font="700 74px Georgia,serif";
ctx.fillText("AURORA POST",W/2,150);
mt("Rings open when your wings match the current",196,25,"#b8ffe0");
mt((c.legs||2880).toLocaleString("en-US")+" LEGS · "+(c.airfields||48)+" AIRFIELDS · 12 AIRCRAFT · 1,121 MEDALS",258,34,"#fff");
mt((proof&&proof.passed>=2880?"AUTOPILOT-CHECKED 2,880/2,880":
"AUTOPILOT CHECKING LEGS "+(proof?proof.passed+proof.failed:0)+"/2,880")+
" · 25,057 RINGS · GHOST RIVAL EVERY LEG",300,24,"#8ff5c8");
ctx.fillStyle="#ffd98a";
if(dc0){var dn=sys.dailyPaid[dc0.id],dp=dn?dc0.legs:pf&&pf.dc&&pf.dc.id===dc0.id?pf.dc.n:0,
dct="DAILY CONTRACT: "+dc0.title+" · "+dp+"/"+dc0.legs+" legs · "+
(dn?"DONE TODAY · +0 CR REPEAT":dc0.rewardCredits+" cr ("+M.round(dc0.rewardCredits*.15)+" if terms missed)")+
" · RANK "+rankName()+" · PASSPORT "+(passport()||{}).done+"/72";
mt(dct,346,render.fitSize(ctx,dct,24,W*.94),"#ffd98a")}
ctx.fillStyle="rgba(5,22,34,.85)";ctx.fillRect(W*.14,376,W*.72,64);
ctx.strokeStyle="#ffc94d";ctx.strokeRect(W*.14,376,W*.72,64);
ctx.fillStyle="#b8ffe0";
var a1="ALMANAC [B] · "+(data&&data.aircraft?data.aircraft.length:12)+" AIRCRAFT · 16 WEATHER · 7 MEDAL CATS · RECORDS",
a2="23,040 RIVAL TIMES · 4,096 TRAFFIC SIM · 768 FORECAST WEIGHTS · 43 ACHIEVEMENTS";
var as=M.min(render.fitSize(ctx,a1,21,W*.68),render.fitSize(ctx,a2,21,W*.68));
mt(a1,400,as,"#b8ffe0");mt(a2,428,as,"#b8ffe0");
mt("ENTER launch · W/S pitch · A/D bank · Space boost · Shift/Ctrl throttle · X level · C cockpit · M map · B almanac · U mute",H-118,20,"#d7f5e8");
mt("Hands off holds bank · boost burns 3.2x fuel + heats engine — pulse it",H-88,20,"#d7f5e8");
var leg=currentLeg(),lk=leg?legLock():null;
if(leg){var mf=missionFor(leg.route),lt2="Leg "+(((legIndex%2880)+2880)%2880+1)+": "+leg.fromName+" → "+leg.toName+" · "+aircraft().name+
(mf?" · MISSION "+mf.title+" ("+mf.cargo+", "+mf.weather+") "+
(pf&&pf.missionsDone[mf.id]?"STAMPED":"+"+mf.rewardCredits+" CR if rings≥"+mf.minRingPct+"% dmg≤"+mf.maxDamage+
" & time≤par×"+mf.parFactor+" (15% if missed)"):"")+
(pf&&aircraft().unlockMedals>pf.medals.count?
" · LOCKED — needs "+aircraft().unlockMedals+" medals (←/→ change)":"")+
(lk?" · CHAPTER LOCKED — "+lk:"")+
(sys?" · "+sys.windReadout(leg.wind).label:"");
mt(lt2,H-52,render.fitSize(ctx,lt2,20,W*.94),"#d7f5e8")}
}
var acc=0,frameDt=16;
function frame(now){
requestAnimationFrame(frame);
var dt=M.min(.1,M.max(0,(now-last)/1000));last=now;frameDt=dt*1000;
if((sc==="fly"||sc==="cockpit")&&!paused){ /* fixed 60Hz sim: same flight at 30/60/120Hz */
acc+=dt;var n=0;while(acc>=1/60&&n<4){step(1/60);acc-=1/60;n++}
if(n===4)acc=0}else acc=0;
if(sc==="menu")menu();
else if(sc==="fly")render.drawChase(ctx,W,H,st,world);
else if(sc==="cockpit")render.drawCockpit(ctx,W,H,st,world);
else if(sc==="map")render.drawMap(ctx,W,H,world,legIndex,passport());
else if(sc==="almanac")render.drawAlmanac(ctx,W,H,data,tab);
else if(sc==="results")render.drawResults(ctx,W,H,result);
if(audio&&(paused||sc!=="fly"&&sc!=="cockpit")){audio.setEngine(0,0);audio.alarm(false)}
if(paused&&(sc==="fly"||sc==="cockpit")){
ctx.fillStyle="rgba(3,10,16,.45)";ctx.fillRect(0,0,W,H);
ctx.textAlign="center";ctx.fillStyle="#ffe9a8";
ctx.font="700 54px system-ui,sans-serif";ctx.fillText("PAUSED — P resume · input cleared",W/2,H/2)
}
}
addEventListener("keydown",e=>{var C=e.code,inF=sc==="fly"||sc==="cockpit";
if(paused&&C!=="KeyP"&&C!=="Escape")return;
keys[C]=true;if(e.repeat)return;if(audio)audio.unlock();
if(/^(Space|Arrow|Page)/.test(C))e.preventDefault();
if(C==="Enter"&&(sc==="menu"||sc==="results"))launch();
else if(C==="KeyC"&&inF)sc=sc==="cockpit"?"fly":"cockpit";
else if(C==="KeyP"&&inF)paused=!paused,keys={},mouse.down=false;
else if(C==="KeyX")bankTgt=0,level=true;
else if(C==="KeyU"&&audio&&audio.toggleMute)audio.toggleMute();
else if(C==="KeyM"||C==="KeyB"){var tg=C==="KeyM"?"map":"almanac";
if(sc===tg)sc=prev.pop()||"menu";
else{if(sc!=="map"&&sc!=="almanac")prev=[sc];sc=tg}
keys={};mouse.down=false}
else if(C==="Escape"){if(sc==="map"||sc==="almanac")
sc=prev.pop()||"menu",paused=sc==="fly"||sc==="cockpit"?paused:false;
else{sc="menu";paused=false;prev=[]}}
else if(C==="KeyN"&&sc==="results"){legIndex++;
if(!launch())legIndex--,sc="results"}
else if(C==="KeyG"&&sc==="results"&&sys&&pf&&result&&result.meta&&result.meta.nextId){
if(sys.buyUpgrade(pf.wallet,result.meta.nextId).ok){
var nx=upNext();result.meta.wallet=pf.wallet.credits;save();
result.meta.upgrades=upList();
result.meta.nextUpgrade=nx?nx.name+" tier "+nx.tier+" · "+nx.cost+" cr":null;
result.meta.nextId=nx?nx.id:null}}
else if(C==="ArrowRight"||C==="ArrowLeft"){var d=C==="ArrowRight"?1:-1;
if(sc==="almanac")tab=(tab+d+4)%4;else if(sc==="menu")aircraftIndex+=d}
else if((sc==="menu"||sc==="map")&&/^(Page|ArrowDown|ArrowUp)/.test(C))
legIndex+=C==="PageDown"?100:C==="PageUp"?-100:C==="ArrowDown"?1:-1
});
addEventListener("keyup",e=>keys[e.code]=false);
addEventListener("blur",()=>{keys={};mouse.down=false;
if(sc==="fly"||sc==="cockpit")paused=true});
var trackMouse=e=>{var r=canvas.getBoundingClientRect();
mouse.x=(e.clientX-r.left)*W/r.width;mouse.y=(e.clientY-r.top)*H/r.height};
canvas.addEventListener("mousemove",trackMouse);
canvas.addEventListener("pointermove",trackMouse);
canvas.addEventListener("pointerdown",()=>{if(paused)return;mouse.down=true;if(audio)audio.unlock&&audio.unlock();
if(sc==="menu"||sc==="results")launch()});
["pointerup","pointercancel","mouseup"].forEach(t=>addEventListener(t,()=>mouse.down=false));window.AP_GAME={launch,finish,passport,legLock,setScreen(s){sc=s},screen(){return sc},
state(){var s=st||demoState();
s.medalHunter=sys&&pf?sys.nextMedal(pf.medals):null;
s.daily=dc0?{route:dc0.route,
progress:pf&&pf.dc&&pf.dc.id===dc0.id?pf.dc.n:0,of:dc0.legs}:null;return s},
result(){return result},proof(){return proof},
traffic(){return traffic},weatherSim(){return weatherSim},legIndex(i){if(i!=null&&isFinite(i))legIndex=M.floor(i);return legIndex}};
var q=new URLSearchParams(location.search),ql=+q.get("leg"),qs=q.get("screen");
if(isFinite(ql))legIndex=M.floor(ql);
if(qs){sc=qs;
if(sc==="fly"||sc==="cockpit"){if(launch())sc=qs}
if(["menu","fly","cockpit","map","almanac"].indexOf(sc)<0)sc="menu"}
requestAnimationFrame(frame);var proofIdx=0,proofTry=0,proofTimer=setInterval(()=>{
if(sc==="fly"||sc==="cockpit"||sc==="results"||document.hidden||frameDt>50)return;
if(!proof)proof={legs:2880,passed:0,failed:0,rings:0,score:0,flightTime:0,failures:[],worstMs:0,slow:0};
var legs=world.legs||[],t0=performance.now();
while(proofIdx<legs.length&&performance.now()<t0+3){
var lt=performance.now(),res=flight.proveAttempt(legs[proofIdx],proofTry),
lm=performance.now()-lt;
proof.worstMs=M.max(proof.worstMs,M.round(lm));if(lm>16)proof.slow++;
if(res.ok||++proofTry>=flight.proveAttempts){
proof.rings+=res.rings;proof.score+=res.score;proof.flightTime+=res.time;
if(res.ok)proof.passed++;else proof.failed++;
proofIdx++;proofTry=0}
}
if(proofIdx>=legs.length)clearInterval(proofTimer)
},50)
})();
