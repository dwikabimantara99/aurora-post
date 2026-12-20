//AP_GAME state/input/save/launch/finish/proof
(function(){
"use strict";
var canvas=document.getElementById("game"),ctx=canvas.getContext("2d"),
M=Math,W=canvas.width,H=canvas.height,world=window.AP_WORLD,data=window.AP_DATA,
flight=window.AP_FLIGHT,render=window.AP_RENDER,sys=window.AP_SYSTEMS,pf=null,
audio=window.AP_AUDIO||{},LS=(()=>{try{return window.localStorage}catch(e){var m={},K=Object.keys;return{getItem:k=>m[k]??null,setItem:(k,v)=>m[k]=String(v),removeItem:k=>delete m[k],key:i=>K(m)[i]||null,get length(){return K(m).length}}}})(),K1="aurora-post-v1";
var rawAudio=audio;audio={};
["unlock","ui","ring","alarm","victory","radio","toggleMute","setEngine","setMusic","suspend"]
.forEach(k=>{var v=rawAudio[k];
audio[k]=typeof v==="function"?function(){try{return v.apply(rawAudio,arguments)}
catch(e){return false}}:()=>false});
try{var rawSave=LS.getItem(K1),okSave=s=>{try{return s&&s.length<=1048576&&JSON.parse(s).v===1}catch(e){return false}};
if(okSave(rawSave)){try{pf=sys.deserializeProfile(rawSave)}catch(e){pf=null}}
if(!pf){var bakSave=LS.getItem(K1+".bak");
if(okSave(bakSave))pf=sys.deserializeProfile(bakSave)}}catch(e){}
if(!pf)pf=sys.createProfile("aurora");
var evictN=0;
function trySet(key,pay,keepBak){
var q=e=>e&&(e.name==="QuotaExceededError"||e.code===22||e.code===1014),ev=[];
var back=()=>ev.forEach(x=>{try{LS.setItem(x[0],x[1])}catch(e){}});
try{LS.setItem(key,pay);return true}catch(e){if(!q(e))return false}
try{var gs=[],bak=LS.getItem(K1+".bak"),victims=[];
for(var i=0;i<LS.length;i++){var k=LS.key(i);
if(k&&k.indexOf("ap-g:")===0&&k!==key){var v=LS.getItem(k)||"",
m=/"savedAt":(\d+)/.exec(v);gs.push([m?+m[1]:0,k,v])}}
gs.sort((a,b)=>a[0]-b[0]);
gs.forEach(g=>victims.push([g[1],g[2]]));
if(bak&&!keepBak)victims.push([K1+".bak",bak]);
for(var j=0;j<victims.length;j++){ev.push(victims[j]);
LS.removeItem(victims[j][0]);
try{LS.setItem(key,pay);evictN+=ev.length;return true}
catch(e){if(!q(e)){back();return false}}}
back();return false}catch(e){back();return false}}
function save(){var pay=sys.serializeProfile(pf),deg=pay.length>6e5;
if(deg){var q=sys.deserializeProfile(pay);q.board.boards={};pay=sys.serializeProfile(q)}
if(pay.length>6e5)return false;
if(!deg)try{var old=LS.getItem(K1);
if(old&&old!==pay&&old.length<=1048576&&JSON.parse(old).v===1)
LS.setItem(K1+".bak",sys.serializeProfile(sys.deserializeProfile(old)))}catch(e){}
return trySet(K1,pay,1)}
function syncPf(){try{var np=sys.deserializeProfile(LS.getItem(K1));
if(!np)return;var mx=(a,b)=>Object.keys(b).forEach(k=>a[k]=M.max(a[k]||0,b[k]));
Object.assign(pf.missionsDone,np.missionsDone);
Object.assign(pf.achievements,np.achievements);
Object.assign(pf.medals.earned,np.medals.earned);
pf.xp=M.max(pf.xp,np.xp);
pf.wallet.credits+=M.max(0,np.wallet.earned-pf.wallet.earned)-M.max(0,np.wallet.spent-pf.wallet.spent);
["earned","spent"].forEach(k=>pf.wallet[k]=M.max(pf.wallet[k],np.wallet[k]));
pf.wallet.credits=M.min(1e7,M.max(0,250+pf.wallet.earned-pf.wallet.spent));
mx(pf.wallet.upgrades,np.wallet.upgrades);mx(pf.stats,np.stats);
Object.keys(np.board.boards).forEach(k=>{var a=pf.board.boards[k],b=np.board.boards[k];
if(b&&b[0]&&(!a||!a[0]||b[0].score>a[0].score))pf.board.boards[k]=b});
if(np.dc&&pf.dc&&np.dc.day===pf.dc.day&&np.dc.id===pf.dc.id){
var dn=pf.dc.done||np.dc.done;
if(np.dc.legs.length>(pf.dc.legs||[]).length)pf.dc=np.dc;
if(dn)pf.dc.done=dn}
else if(np.dc&&(!pf.dc||np.dc.day>pf.dc.day))pf.dc=np.dc;
pf=sys.deserializeProfile(sys.serializeProfile(pf))}catch(e){}}
function rankName(){return sys.rankFor(pf.medals.count,pf.xp).rank.name}
function upNext(){var nx=null;sys.UPGRADES.forEach(u=>{var t=pf.wallet.upgrades[u.id]||0;
if(t<u.maxTier&&(!nx||u.costs[t]<nx.cost))nx={id:u.id,name:u.name,tier:t+1,cost:u.costs[t]}});return nx}
function upList(){return sys.UPGRADES.filter(u=>pf.wallet.upgrades[u.id]).map(u=>u.name+" T"+pf.wallet.upgrades[u.id])}
var upTxt=nx=>nx?nx.name+" tier "+nx.tier+" · "+nx.cost+" cr":null;
var camp=sys.campaign("aurora");
function missionFor(route){var found=null;camp.chapters.forEach(ch=>ch.missions.forEach(m=>{if(m.routes.indexOf(route)>=0)found={...m,chapter:ch.id}}));return found}
function passport(){var pr=sys.campaignProgress(camp,pf.missionsDone,pf.medals.count);return{done:pr.missionsDone,missions:72,md:pf.medals.count,up:pf.wallet.upgrades,cr:pf.wallet.credits,chapters:camp.chapters.map((ch,i)=>({regionName:ch.regionName,done:pr.chapters[i].done,unlocked:pr.chapters[i].unlocked,reason:pr.chapters[i].lockReason}))}}
function legLock(){var p=passport();if(!p)return null;var total=legs().length||2880,idx=((legIndex%total)+total)%total,ch=p.chapters[M.min(11,M.floor(idx/240))];return ch&&!ch.unlocked?ch.reason:null}
var maxRi=0,dc0=null;
function refreshDaily(){var day=new Date().toISOString().slice(0,10);if(sys.loadDaily)sys.loadDaily();if(pf.dc&&pf.dc.day===day&&pf.dc.c){dc0=pf.dc.c;return}maxRi=0;var pp=passport();if(pp)pp.chapters.forEach((ch,i)=>{if(ch.unlocked)maxRi=i});dc0=sys.dailyContracts(day,1,maxRi)[0];pf.dc={day,id:dc0.id,n:0,legs:[],c:dc0}}
refreshDaily();
addEventListener("storage",e=>{
if(e.key===K1&&e.newValue&&sc!=="fly"&&sc!=="cockpit"&&sc!=="results"){try{
if(e.newValue.length<=1048576&&JSON.parse(e.newValue).v===1)pf=sys.deserializeProfile(e.newValue)}catch(x){}}
if(e.key==="ap-daily")refreshDaily()});
var sc="menu",prev=[],paused=false,tab=0,keys={},mouse={x:W/2,y:H/2,down:false},
legIndex=0,aircraftIndex=0,proof=null,st=null,result=null,PK="aurora-post-proof-v3",
proofCache=(()=>{try{var raw=LS.getItem(PK);if(raw&&raw.length<160){var p=JSON.parse(raw),c=world.counts();
if(p&&p.v===3&&p.seed===c.seed&&p.legs===c.legs&&p.rings===c.rings&&p.passed===c.legs&&p.failed===0)
return{legs:c.legs,passed:c.legs,failed:0,cached:1}}}catch(e){}return null})(),
last=performance.now(),warnUntil=0,bankTgt=0,level=false,wasOpen=false,engOff=false,inpObj={bankAbs:1},envObj={},apH=null,apA=null,pend={},
fly=()=>sc==="fly"||sc==="cockpit",clr=()=>{keys={};mouse.down=false},
on=addEventListener,tm=()=>performance.now();
function legs(){return world.legs}function currentLeg(){var a=legs();return a[((legIndex%a.length)+a.length)%a.length]}
function aircraft(){var a=data.aircraft;
return a[((aircraftIndex%a.length)+a.length)%a.length]}
function launch(){syncPf();refreshDaily();
if(aircraft().unlockMedals>pf.medals.count||legLock()){
sc="menu";audio.ui("error");return false}
var leg=currentLeg(),rings=leg&&leg.rings,r=rings&&rings[0];
if(rings){rings=rings.map((q,i)=>{var f=i?.75:.5;
return i<2?{...q,tilt:q.tilt*f,tiltRad:q.tiltRad*f,
r:q.r*(i?1:1.15)}:q});
leg={...leg,rings};r=rings[0]}
var nowD=new Date(),liveFront=sys.stormSchedule("aurora",
nowD.toISOString().slice(0,10)).find(f=>f.region===leg.region&&
nowD.getUTCHours()>=f.startHour&&nowD.getUTCHours()<f.endHour);
if(liveFront){var sp=M.max(leg.wind.speed,liveFront.windKt*.514444),
wr=(leg.wind.dir+180)*M.PI/180;
leg={...leg,weather:"storm",wind:{...leg.wind,speed:sp,
kt:M.max(leg.wind.kt,liveFront.windKt),
gustKt:M.max(leg.wind.gustKt,liveFront.gustKt),
x:M.sin(wr)*sp,z:M.cos(wr)*sp}}}
var r2=(rings&&rings[1])||r,opts={leg,throttle:.85};
if(r){
var dx=r.x-r2.x,dz=r.z-r2.z,dl=M.hypot(dx,dz)||1;
opts.pos={x:r.x+dx/dl*400,y:r.y||220,z:r.z+dz/dl*400};
opts.heading=M.atan2(-dx,-dz);opts.bank=r.tiltRad||0
}
st=flight.create(sys.applyUpgrades(aircraft(),pf.wallet),opts);
st.leg=leg;st.liveStorm=liveFront||null;st.cellSev=liveFront?liveFront.severity:leg.weather==="storm"?3:0;st.tier=sys.tierOf(leg,aircraft(),st.cellSev);apH=apA=null;pend={};st.warning="";st.cargo=100;st.shutHits=0;st._miss=0;st._missN=0;st._finished=false;
clr();
st.streak=0;st.bestStreak=0;st.streakBonus=0;paused=false;sc="fly";
warnUntil=0;bankTgt=opts.bank||0;level=false;wasOpen=false;
st.ghost=null;try{var g=sys.decodeGhost(LS.getItem("ap-g:"+leg.id));
if(g.route===leg.id&&g.samples.length>1)st.ghost=g}catch(e){}
st.rival=st.ghost?{pilot:"YOUR BEST",timeSec:st.ghost.timeSec,recorded:1}:
sys.seededRivals(sys.createBoard("aurora"),leg.id,leg.par)
.sort((a,b)=>a.timeSec-b.timeSec)[0];
st.rec=sys.createRecorder(leg.id,5);
audio.unlock();audio.ui();
return true
}
function finish(ok){
if(!st||st._finished)return;st._finished=true;syncPf();
var leg=st.leg||currentLeg();
var hit=st.ringIndex,shut=(st.shutHits||0)+(st._missN||0),dc=dc0;
var board=null,meta=null,mission=null,cv=null;
var dmg=M.max(0,st.aircraft.hull-st.hull);
var beaten=!!(ok&&st.rival&&st.time<st.rival.timeSec);
var rep=!!(ok&&pf.board.boards[leg.id]&&
pf.board.boards[leg.id].some(e=>!e.rival));
var bonus=ok?M.round(st.cargo)*5:0,
heatBonus=ok&&st.boostSec>=3&&st.peakHeat<=.72?
M.round(M.min(st.boostSec,15)*10):0,
totalScore=st.score+bonus+heatBonus,stormMult=1;
var ghostSaved=0,ghostPayload=null;
var freshGhost=null;try{freshGhost=sys.decodeGhost(LS.getItem("ap-g:"+leg.id));
if(freshGhost.route!==leg.id)freshGhost=null}catch(e){}
if(ok&&st.rec&&st.rec.samples.length>1&&st.time-st.rec.samples[st.rec.samples.length-1][0]<=1&&(!freshGhost||st.time<freshGhost.timeSec)&&(!st.ghost||st.time<st.ghost.timeSec))
ghostPayload=["ap-g:"+st.rec.route,sys.encodeGhost(sys.finishGhost(st.rec,
{pilot:"YOU",timeSec:st.time,score:totalScore})),st.rec.samples.length>900?M.min(901,M.ceil(st.rec.samples.length/M.ceil(st.rec.samples.length/900))+1):st.rec.samples.length]
stormMult=M.max(st.liveStorm?st.liveStorm.payoutMultiplier:1,
leg.weather==="storm"?1.5:1);
var perf=!!(ok&&!shut&&!st._miss&&hit>=leg.rings.length);
var xpGain=ok?sys.xpForFlight({legs:1,ringsOpened:hit,
ringsTotal:leg.rings.length,perfect:perf,storm:stormMult>1,damage:dmg}):0;
if(rep)xpGain>>=1;
pf.xp+=xpGain;
board=ok?sys.submitScore(pf.board,{route:leg.id,parSec:leg.par,pilot:"YOU",
rings:leg.rings.length,timeSec:st.time,score:totalScore,
ringsPct:leg.rings.length?M.round(hit/leg.rings.length*100):0}).top:
sys.seededRivals(pf.board,leg.id,leg.par,leg.rings.length)
.sort((a,b)=>b.score-a.score);
if(ok){
var mm=missionFor(leg.route);
if(mm){var isNew=!pf.missionsDone[mm.id],
terms=(hit+shut?hit*100/(hit+shut):100)>=mm.minRingPct&&dmg<=mm.maxDamage&&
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
cargoKg:(sys.applyUpgrades(aircraft(),pf.wallet).cargoKg||0)*M.max(0,M.min(1,st.cargo/100)),damage:dmg,
perfect:perf,stormMult});
if(rep)pay.net>>=1;
sys.earn(pf.wallet,pay.net);
pf.stats.legs++;pf.stats.rings+=hit;
pf.stats.routes=Object.keys(pf.medals.earned)
.filter(k=>k.startsWith("route-postmark:")).length;
if(leg.weather==="storm")pf.stats.stormLegs++;
if(leg.weather==="aurora"||leg.region==="nocturne-highlands")pf.stats.nightLegs++;
pf.stats.chapters=sys.campaignProgress(camp,pf.missionsDone,0)
.chapters.filter(c=>c.complete).length;
pf.stats.creditsEarned+=pay.net;pf.stats.medals=pf.medals.count;
if(beaten)pf.stats.ghostsBeaten++}
if(dc){var pd=pf.dc||(pf.dc={id:dc.id,n:0,legs:[]});
if(pd.id!==dc.id)pd.id=dc.id,pd.n=0,pd.legs=[];
if(!Array.isArray(pd.legs))pd.legs=[];
if(ok&&dc.route===leg.route&&pd.legs.indexOf(leg.id)<0)pd.legs.push(leg.id);
pd.n=pd.legs.length;
cv=ok&&dc.route===leg.route&&pd.done!==dc.id.slice(6,16)?sys.contractVerdict(dc,{legsDone:pd.n,
ringPct:hit+shut?hit*100/(hit+shut)|0:0,
damage:dmg,parSec:leg.par,timeSec:st.time},1):{passed:false,fails:[],repeat:pd.done===dc.id.slice(6,16)||!!sys.dailyPaid[dc.id.slice(6,16)],payout:0};
cv.legsDone=pd.n;cv.paid=0;
if(ok&&dc.route===leg.route&&pd.n>=dc.legs){cv.paid=cv.payout;sys.earn(pf.wallet,cv.paid);
pf.stats.creditsEarned+=cv.paid;if(cv.passed)pf.stats.contracts++;
var dxp=cv.payout>0?M.round((dc.rewardXp||0)*(cv.passed?1:.15)):0;pf.xp+=dxp;xpGain+=dxp;if(cv.paid>0||cv.repeat)pd.done=dc.id.slice(6,16)}}
var ach=sys.evaluateAchievements(pf.stats,pf.achievements),nxt=upNext();
meta={gross:ok?pay.gross:0,repairs:ok?pay.repairs:0,net:ok?pay.net:0,
earn:(ok?pay.net:0)+(mission?mission.reward:0)+(cv?cv.paid||0:0),
...(ok?{rep}:{}),stormMult:ok?pay.stormMult:1,wallet:pf.wallet.credits,
achCount:ach.count,achOf:ach.of,achNew:ach.newly.map(a=>a.name),
nextUpgrade:upTxt(nxt),upgrades:upList(),nextId:nxt?nxt.id:null}
var di=dc?{route:dc.route,progress:cv?cv.legsDone:0,of:dc.legs}:null;
result={ok,leg,aircraft:aircraft(),time:st.time,
score:totalScore,rings:st.ringIndex,
totalRings:leg.rings.length,bestStreak:st.bestStreak||0,
streakBonus:st.streakBonus||0,hull:st.hull,
fuel:st.fuel,cargo:st.cargo,
rival:st.rival,bonus,heatBonus,peakHeat:st.peakHeat||0,
boostSec:st.boostSec||0,stormMult,ghostSaved,
beaten,board,meta,mission,xpGain,
medals:pf.medals.count,passport:passport(),
medalCats:sys.medalProgress(pf.medals).byCategory,medalPts:pf.medals.points,hunt:sys.nextMedal(pf.medals),
proof,counts:world.counts(),shutHits:shut,
accuracy:hit+shut?hit/(hit+shut):0,
daily:dc?dc.title.split(" — ")[0]+" · "+dc.route+" "+di.progress+"/"+dc.legs+
(cv&&cv.paid?" · +"+cv.paid+" CR PAID"+(cv.passed?"":" (15% locked: "+cv.fails.join(", ")+")"):
cv&&cv.repeat?" · DONE TODAY +0 CR":""):null,
pilotRank:rankName()};
sc="results";paused=false;var ev0=evictN,saved=save()||save();
if(saved)trySet("ap-daily",JSON.stringify(sys.dailyPaid),1);
if(saved&&ghostPayload)result.ghostSaved=trySet(ghostPayload[0],ghostPayload[1],1)?ghostPayload[2]:-1;
if(!saved)result.saveFail=1;
if(evictN>ev0)result.evicted=evictN-ev0;
audio.setEngine(0,0);audio.alarm(false);
if(ok)audio.victory();else audio.alarm()
}
function input(dt){
var mb=st.aircraft.maxBank,K=(a,b)=>keys[a]||keys[b||a]?1:0,
roll=K("KeyD","ArrowRight")-K("KeyA","ArrowLeft");
if(!isFinite(bankTgt))bankTgt=0;
bankTgt+=roll*mb*.8*dt;
if(mouse.down)bankTgt=(mouse.x-W/2)/(W/2)*mb;
bankTgt=M.max(-mb,M.min(mb,bankTgt));st.bankTarget=bankTgt;
inpObj.pitch=K("KeyW","ArrowUp")-K("KeyS","ArrowDown")-(mouse.down?(mouse.y-H/2)/(H/2):0);
if(roll||mouse.down)level=false;inpObj.level=level;inpObj.bank=apH!==null&&!roll&&!mouse.down?0:bankTgt/mb;
inpObj.throttleDelta=(K("ShiftLeft","ShiftRight")-K("KeyZ"))*.6;
inpObj.boost=!!keys.Space;
inpObj.flapStep=pend.flap||0;inpObj.gearToggle=!!pend.gear;pend={};
inpObj.trimDelta=K("Period")-K("Comma");
inpObj.deice=!!keys.KeyI;inpObj.brake=!!keys.KeyV;
if(roll||mouse.down)apH=null;if(M.abs(inpObj.pitch)>.04)apA=null;
st.apHdg=inpObj.apHdg=apH;st.apAlt=inpObj.apAlt=apA;
if(apH!==null&&!roll&&!mouse.down)bankTgt=st.bank;
return inpObj
}
function warn(msg,secs){st.warning=msg;warnUntil=st.time+(secs||2.5)}function step(dt){
if(!st)return;
var leg=st.leg||currentLeg();
Object.assign(envObj,{leg,wind:leg.wind,weather:leg.weather,world,terrainHeight:world.heightAt,sys:1,icing:leg.weatherDetail?leg.weatherDetail.icing:0,cellSev:st.cellSev||0});
flight.step(st,input(dt),dt,envObj);
if(st.rec)sys.recordSample(st.rec,st.time,{x:st.pos.x,y:st.pos.y,z:st.pos.z,
heading:st.headingDeg,pitch:st.pitch*57.3,roll:st.bank*57.3,speed:st.speed,
throttle:st.throttle,rings:st.ringIndex});
if(st.ghost)st.ghostNow=sys.ghostAt(st.ghost,st.time);
(st.events||[]).forEach(e=>{var A=audio;
if(e.type==="ring"){st.streak=(st.streak||0)+1;
st.bestStreak=M.max(st.bestStreak||0,st.streak);
if(st.streak>1){var sb=st.streak*10;
st.streakBonus=(st.streakBonus||0)+sb;st.score+=sb;
warn((e.perfect?"★ PERFECT ":"★ ")+"STREAK x"+st.streak+" +"+sb,1.6)}
else if(e.perfect)warn("★ PERFECT — CARGO SAFE",1.6);else st.warning="";
st.radioMsg=sys.chatter(leg.id+st.ringIndex,leg.weather==="storm"?"storm":"ring",{rings:st.ringIndex,wind:leg.wind.kt});
A.ring();A.radio();if(e.perfect)A.ui()}
else if(e.type==="ringClosed"){st.streak=0;if(e.damage>0){st.cargo=M.max(0,st.cargo-12);
st.shutHits=(st.shutHits||0)+1}var be=M.round((e.tilt-st.bank)*57.3);
warn((e.damage>0?"CARGO CRACKED":"RING SHUT")+" — "+(e.index<2?"WARM-UP ":"")+"BANK "+(be>0?"RIGHT ":"LEFT ")+
M.abs(be)+"° TO REOPEN",3.5);A.alarm()}
else if(e.type==="stall"){warn("STALL",9);A.alarm(true)}
else if(e.type==="stallRecover"){st.warning="";A.alarm(false)}
else if(e.type==="fuelEmpty"){warn("FUEL EMPTY — GLIDE",9);A.radio()}
else if(e.type==="overheat"){warn("ENGINE HOT — EASE BOOST",4);A.alarm()}
else if(e.type==="boostCut"){warn("BOOST CUT — COOLING",4);A.alarm()}
else if(e.type==="landed"){warn("LANDED",4);st.radioMsg=sys.chatter(leg.id,"idle",{});A.radio()}
else if(e.type==="overspeed"){warn("OVERSPEED");A.alarm()}
else if(e.type==="flapInhibit"){warn("TOO FAST FOR FLAPS — Z SLOW DOWN",3);A.alarm()}
else if(e.type==="gearInhibit"){warn("TOO FAST FOR GEAR — Z SLOW DOWN",3);A.alarm()}
});
var ring=st.rings&&st.rings[st.ringIndex];
var rd=ring?M.hypot(ring.x-st.pos.x,ring.y-st.pos.y,ring.z-st.pos.z):9e9;
if(st.ringOpen&&!wasOpen&&rd<800)audio.ui("hover");
wasOpen=!!st.ringOpen;
var rel=ring?M.atan2(ring.x-st.pos.x,ring.z-st.pos.z)-st.heading:0;
rel=M.atan2(M.sin(rel),M.cos(rel));
st.windReadout=sys.windReadout(leg.wind,st.heading*57.3);
if(st.stalled)st.warning="STALL — NOSE DOWN";
else if(st.fuel<=0)st.warning="FUEL EMPTY — GLIDE";
else if(st.ice>.35)st.warning="ICING — HOLD I DE-ICE";
else if(st.fuel<st.aircraft.fuelCapacity*.15)st.warning="LOW FUEL";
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
audio.setEngine(st.rpm||0,M.min(1,(st.speed||0)/st.aircraft.maxSpeed*.65
+M.hypot(st.gust.x,st.gust.z)*.04+M.hypot(st.windVec.x,st.windVec.z)*.012));
audio.setMusic(st.ringOpen?.85:.35);
var rings=leg&&leg.rings;
if(st.crashed||st.hull<=0)finish(false);
else if(rings&&st.ringIndex>=rings.length)finish(true);
else if(st.landed&&st.speed<3&&(st.fuel<=0||st.time>(st._landT||(st._landT=st.time))+2))finish(false);
if(!st.landed||st.speed>=3)st._landT=0
}
function demoState(){
var t=tm()/1000,tilt=M.sin(t*.5)*.35;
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
ctx.fillStyle="#ffe9a8";ctx.font="900 74px 'Arial Black',Arial,sans-serif";
ctx.fillText("AURORA POST",W/2,150);
mt("Rings open when your wings match the current",196,25,"#b8ffe0");
mt((c.legs||2880).toLocaleString("en-US")+" LEGS · "+(c.airfields||48)+" AIRFIELDS · 12 AIRCRAFT · 1,121 MEDALS",258,34,"#fff");
mt((proof&&proof.passed>=2880?"AUTOPILOT-CHECKED 2,880/2,880":
"AUTOPILOT CHECKING LEGS "+(proof?proof.passed+proof.failed:0)+"/2,880")+
" · PACE RIVAL EVERY LEG · THEN YOUR GHOST",300,24,"#8ff5c8");
if(dc0){var dn=sys.dailyPaid[dc0.id.slice(6,16)]||(pf.dc&&pf.dc.done===dc0.id.slice(6,16)),dp=dn?dc0.legs:pf.dc&&pf.dc.id===dc0.id?pf.dc.n:0,
dct="DAILY CONTRACT: "+dc0.title+" · "+dp+"/"+dc0.legs+" legs · "+
(dn?"DONE TODAY · +0 CR REPEAT":dc0.rewardCredits+" cr ("+M.round(dc0.rewardCredits*.15)+" once if terms missed, locks today)")+
" · RANK "+rankName()+" · PASSPORT "+(passport()||{}).done+"/72";
mt(dct,346,render.fitSize(ctx,dct,24,W*.94),"#ffd98a")}
ctx.fillStyle="rgba(5,22,34,.85)";ctx.fillRect(W*.14,376,W*.72,64);
ctx.strokeStyle="#ffc94d";ctx.strokeRect(W*.14,376,W*.72,64);
var a1="ALMANAC [B] · 12 AIRCRAFT · 8 FLOWN WEATHER · MEDALS · RECORDS",
a2="23,040 RIVAL TIMES · 4,096 TRAFFIC · 768 WEIGHTS · 43 ACHIEVEMENTS";
var as=M.min(render.fitSize(ctx,a1,21,W*.68),render.fitSize(ctx,a2,21,W*.68));
mt(a1,400,as,"#b8ffe0");mt(a2,428,as,"#b8ffe0");
mt("ENTER launch · W climb/S dive · A/D bank holds (X level) · hold mouse steer · P pause",H-118,20,"#d7f5e8");
mt("Space boost · Shift/Z throttle · C cockpit · M map · B almanac · U mute · F/G flap/gear · ,/. trim · I de-ice · H/J AP",H-88,20,"#d7f5e8");
var leg=currentLeg(),lk=leg?legLock():null;
if(leg){var mf=missionFor(leg.route),lt2="Leg "+(((legIndex%2880)+2880)%2880+1)+": "+leg.fromName+" → "+leg.toName+" · "+aircraft().name+
(mf?" · MISSION "+mf.title+" ("+mf.cargo+", "+mf.weather+") "+
(pf.missionsDone[mf.id]?"STAMPED":"+"+mf.rewardCredits+" CR if rings≥"+mf.minRingPct+"% dmg≤"+mf.maxDamage+
" & time≤par×"+mf.parFactor+" (15% ONCE if missed-locks)"):"")+
(aircraft().unlockMedals>pf.medals.count?
" · LOCKED — needs "+aircraft().unlockMedals+" medals (←/→ change)":"")+
(lk?" · CHAPTER LOCKED — "+lk:"")+
" · "+sys.windReadout(leg.wind).label;
mt(lt2,H-52,render.fitSize(ctx,lt2,20,W*.94),"#d7f5e8")}
}
var acc=0,frameDt=16;
function frame(now){
requestAnimationFrame(frame);
var dt=M.min(.1,M.max(0,(now-last)/1000));last=now;frameDt=dt*1000;
if(fly()&&!paused){
acc+=dt;var n=0;while(acc>=1/60&&n<8&&fly()){step(1/60);acc-=1/60;n++}
if(n===8)acc=0}else acc=0;
if(sc==="menu")menu();
else if(sc==="fly")render.drawChase(ctx,W,H,st,world);
else if(sc==="cockpit")render.drawCockpit(ctx,W,H,st,world);
else if(sc==="map")render.drawMap(ctx,W,H,world,legIndex,passport());
else if(sc==="almanac")render.drawAlmanac(ctx,W,H,data,tab);
else if(sc==="results")render.drawResults(ctx,W,H,result);
if(paused||!fly()){if(!engOff){engOff=true;
audio.setEngine(0,0);audio.alarm(false)}}else{if(engOff&&st&&st.stalled)audio.alarm(true);engOff=false}
if(paused&&fly()){
ctx.fillStyle="rgba(3,10,16,.45)";ctx.fillRect(0,0,W,H);
ctx.textAlign="center";ctx.fillStyle="#ffe9a8";
ctx.font="700 54px system-ui,sans-serif";ctx.fillText("PAUSED — P resume · ESC abort · input cleared",W/2,H/2)
}
}
on("keydown",e=>{var C=e.code,inF=fly();
if(e.ctrlKey||e.metaKey||e.altKey)return;
if(paused&&C!=="KeyP"&&C!=="Escape")return;
keys[C]=true;if(e.repeat)return;audio.unlock();
if(/^(Space|Arrow|Page)/.test(C))e.preventDefault();
if(C==="Enter"&&(sc==="menu"||sc==="results"))launch();
else if(C==="KeyC"&&inF)sc=sc==="cockpit"?"fly":"cockpit";
else if(C==="KeyP"&&inF)paused=!paused,keys={},mouse.down=false;
else if(C==="KeyX"&&inF)bankTgt=0,level=true,apH=null,apA=null,st.trim=0;
else if(C==="KeyF"&&inF)pend.flap=e.shiftKey?-1:1;
else if(C==="KeyG"&&inF)pend.gear=1;
else if(C==="KeyH"&&inF)apH=apH===null&&st?st.heading:null;
else if(C==="KeyJ"&&inF)apA=apA===null&&st?st.pos.y:null;
else if(C==="KeyU")audio.toggleMute();
else if(C==="KeyM"||C==="KeyB"){var tg=C==="KeyM"?"map":"almanac";
if(sc===tg)sc=prev.pop()||"menu";
else{if(sc!=="map"&&sc!=="almanac")prev=[sc];sc=tg}
clr()}
else if(C==="Escape"){if(sc==="map"||sc==="almanac")
sc=prev.pop()||"menu",paused=fly()?paused:false;
else{sc="menu";paused=false;prev=[];st=null}}
else if(C==="KeyN"&&sc==="results"){legIndex++;
if(!launch())legIndex--,sc="results"}
else if(C==="KeyG"&&sc==="results"&&result&&result.meta&&result.meta.nextId){
syncPf();if(sys.buyUpgrade(pf.wallet,result.meta.nextId).ok){
var nx=upNext(),ev1=evictN;result.meta.wallet=pf.wallet.credits;
if(!save())result.saveFail=1;
if(evictN>ev1)result.evicted=(result.evicted||0)+evictN-ev1;
result.meta.upgrades=upList();
result.meta.nextUpgrade=upTxt(nx);
result.meta.nextId=nx?nx.id:null}}
else if(C==="ArrowRight"||C==="ArrowLeft"){var d=C==="ArrowRight"?1:-1;
if(sc==="almanac")tab=(tab+d+4)%4;else if(sc==="menu")aircraftIndex+=d}
else if((sc==="menu"||sc==="map")&&/^(Page|ArrowDown|ArrowUp)/.test(C))
legIndex+=C==="PageDown"?100:C==="PageUp"?-100:C==="ArrowDown"?1:-1
});
on("keyup",e=>keys[e.code]=false);
var away=()=>{clr();
if(st&&(fly()||prev[0]==="fly"||prev[0]==="cockpit"))paused=true};
on("visibilitychange",()=>{if(document.hidden){away();audio.suspend&&audio.suspend()}});
on("blur",away);
var trackMouse=e=>{if(!e)return;var r=canvas.getBoundingClientRect();
if(!(r.width>0&&r.height>0))return;
mouse.x=(e.clientX-r.left)*W/r.width;mouse.y=(e.clientY-r.top)*H/r.height;
if(!isFinite(mouse.x))mouse.x=W/2;if(!isFinite(mouse.y))mouse.y=H/2};
["mousemove","pointermove"].forEach(t=>canvas.addEventListener(t,trackMouse));
canvas.addEventListener("pointerdown",e=>{if(e&&e.button)return;
trackMouse(e);try{canvas.setPointerCapture(e.pointerId)}catch(x){}
if(paused){paused=false;audio.unlock();if(st&&st.stalled)audio.alarm(true);return}
audio.unlock();
var wasFly=fly();
if(sc==="menu"||sc==="results"){mouse.x=W/2;mouse.y=H/2;launch()}
mouse.down=fly()&&(wasFly||!e||e.pointerType!=="touch")});
["pointerup","pointercancel","mouseup"].forEach(t=>on(t,()=>mouse.down=false));window.AP_GAME={launch,finish,passport,legLock,setScreen(s){sc=s},screen(){return sc},
state(){var s=st||demoState();
s.daily=dc0?{route:dc0.route,
progress:pf.dc&&pf.dc.id===dc0.id?pf.dc.n:0,of:dc0.legs}:null;return s},
result(){return result},proof(){return proof},
legIndex(i){if(i!=null&&isFinite(i))legIndex=((M.floor(i)%2880)+2880)%2880;return legIndex}};
var q=new URLSearchParams(location.search),ql=+q.get("leg"),qs=q.get("screen");
if(q.get("leg")!=null&&isFinite(ql))legIndex=((M.floor(ql)%2880)+2880)%2880;
if(qs){sc=qs;
if(fly()){if(launch())sc=qs}
if(["menu","fly","cockpit","map","almanac"].indexOf(sc)<0)sc="menu"}
requestAnimationFrame(frame);var proofIdx=0,proofTry=0,almWarm=false,
proofTimer=setInterval(()=>{
if(fly()||sc==="results"||document.hidden||frameDt>50)return;
if(proofCache){proof=proofCache;clearInterval(proofTimer);return}
if(!almWarm){almWarm=true;data.almanac();return}
if(!proof)proof={legs:2880,passed:0,failed:0};
var legs=world.legs||[],t0=tm();
while(proofIdx<legs.length&&tm()<t0+(frameDt>25?3:6)){
var res;try{res=flight.proveAttempt(legs[proofIdx],proofTry)}catch(e){res={ok:false};proofTry=flight.proveAttempts}
if(res.ok||++proofTry>=flight.proveAttempts){
if(res.ok)proof.passed++;else proof.failed++;
proofIdx++;proofTry=0}
}
if(proofIdx>=legs.length){clearInterval(proofTimer);
if(!proof.failed)try{var c2=world.counts();LS.setItem(PK,JSON.stringify({v:3,seed:c2.seed,
legs:proof.legs,rings:c2.rings,passed:proof.passed,failed:0}))}catch(e){}}
},16)
})();
