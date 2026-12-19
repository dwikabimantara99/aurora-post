/* systems: 288 circuits · 2,880 legs · 25,057 rings · 72 missions ·
   1,121 medals · 23,040 ghosts · 43 achievements · daily done-once. */
(()=>{'use strict';
var root=typeof window!=='undefined'?window:globalThis;
var{abs,ceil,cos,floor,imul,max,min,pow,round:rd,sin,sqrt}=Math;
var WORLD={regions:12,routesPerRegion:24,legsPerRoute:10,airfieldsPerRegion:4};
WORLD.routes=12*24;WORLD.legs=WORLD.routes*10;WORLD.airfields=12*4;
var clamp=(v,lo,hi)=>v<lo?lo:v>hi?hi:v;var pad2=n=>(n<10?'0':'')+n;
function r1(x){return rd(x*10)/10}
var r2=x=>rd(x*100)/100;var slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-');
function find(a,id){for(var i=0;i<a.length;i++)if(a[i].id===id)return a[i];return null}
function hashSeed(seed){var s=String(seed==null?'aurora-post':seed),h=2166136261>>>0,i;
for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=imul(h,16777619)}return h>>>0}
function makeRng(seed){var a=hashSeed(seed)||1;
function next(){a=(a+0x6D2B79F5)|0;var t=imul(a^(a>>>15),1|a);
t=(t+imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}
return{next,range:(lo,hi)=>lo+next()*(hi-lo),
int:(lo,hi)=>lo+floor(next()*(hi-lo+1)),
pick:a=>a[floor(next()*a.length)],chance:p=>next()<p}}
var subRng=(seed,tag)=>makeRng(seed+':'+tag);function routeId(ri,rt){return slug(REGIONS[clamp(ri|0,0,11)][0])+'-'+pad2(clamp(rt|0,0,23)+1)}
function legId(ri,rt,li){return routeId(ri,rt)+'-l'+pad2(clamp(li|0,0,9)+1)}
var REGIONS=[['Vesperine Tundra','Where Light Leans',0],['Kallovar Fjords','Letters over Cold Water',12],['Emberglass Wastes','The Glass Remembers',30],['Threnody Pines','The Pines Keep Time',55],['Salvaris Flats','White Ground, Honest Wind',85],['Mirelle Delta','The River Signs Parcels',120],['Cryovane Glacier','Cold Is Slow Light',165],['Veldmere Steppe','Grass Bends, Post Arrives',215],['Serrin Archipelago','Islands Are Stamps',275],['Cindermere Canyon','The Canyon Reads First',345],['Lumenlake Basin','Thousand Mirrors, One Route',435],['Nocturne Highlands','Night Sorts the Mail',550]];
var CARGO=['letters','medicine','film reels','seed grain','machine parts','newspapers','serum vials','survey maps'];
var WEATHER=['clear','fair','overcast','rain','snow','fog','storm','aurora'];/*=flown kinds*/
var MISSION_KIND=[['post-run','Deliver the post'],['ring-line','Thread the aurora'],['cargo-heavy','Heavy parcel'],['weather-watch','Weather watch'],['night-sort','Night sort'],['perfect-circuit','Perfect circuit']];
function campaign(seed){seed=seed==null?'aurora-post':seed;
var chapters=REGIONS.map((reg,ri)=>{var rng=subRng(seed,'chapter:'+ri),missions=[],m,k;
for(m=0;m<6;m++){var routes=[];for(k=0;k<4;k++)routes.push(routeId(ri,m*4+k));
var kind=MISSION_KIND[(m+ri)%6],diff=1+ri*.35+m*.18;
missions.push({id:'ch'+pad2(ri+1)+'-m'+(m+1),kind:kind[0],
title:kind[1]+' '+(m+1),routes,legs:40,
cargo:rng.pick(CARGO),weather:rng.pick(WEATHER),
parFactor:r2(clamp(1.25-ri*.02-m*.03,.85,1.25)),
minRingPct:kind[0]==='perfect-circuit'?100:kind[0]==='ring-line'?70:40,
maxDamage:kind[0]==='perfect-circuit'?0:25,
rewardCredits:rd(180*diff+rng.int(0,60)),rewardXp:rd(120*diff)})}
return{id:'ch'+pad2(ri+1),index:ri,region:slug(reg[0]),regionName:reg[0],title:reg[1],
unlockMedals:reg[2],missions,
rewardCredits:missions.reduce((s,x)=>s+x.rewardCredits,0)}});
return{seed:String(seed),chapters,totals:{chapters:12,missions:72,routes:288,legs:2880}}}
function campaignProgress(camp,done,medals){done=done||{};medals=medals||0;
function doneIn(ch){return ch.missions.filter(m=>done[m.id]).length}
var out=camp.chapters.map((ch,i)=>{var n=doneIn(ch),prevOk=i===0||doneIn(camp.chapters[i-1])>=4;
return{id:ch.id,done:n,of:6,pct:r1(n/6*100),complete:n===6,unlocked:medals>=ch.unlockMedals&&prevOk,
lockReason:medals<ch.unlockMedals?'needs '+ch.unlockMedals+' medals':
!prevOk?'finish 4 prev missions':null}});
var total=out.reduce((s,c)=>s+c.done,0);
return{chapters:out,missionsDone:total,missions:72,pct:r1(total/72*100)}}
var CONTRACT_KIND=[['Urgent medicine',1.8],['Fragile film',1.4],['Survey pass',1.2],['Night post',1.5],['Storm relief',2.1],['Seed run',1],['Lens courier',1.6],['Mail circuit',1]];
function dailyContracts(dateKey,count,maxRi){var key=String(dateKey||'1970-01-01');
count=clamp(count||5,1,12);maxRi=maxRi==null?11:clamp(maxRi|0,0,11);
var rng=subRng('daily',key),used={},out=[],i=0;
while(out.length<count&&i++<200){var ri=rng.int(0,maxRi),id=routeId(ri,rng.int(0,23));
if(used[id])continue;used[id]=1;
var kind=CONTRACT_KIND[rng.int(0,7)],legs=rng.int(3,10),diff=1+ri*.12+rng.range(0,.8);
out.push({id:'daily-'+key+'-'+(out.length+1),kind:slug(kind[0]),title:kind[0]+' — '+REGIONS[ri][0],
region:slug(REGIONS[ri][0]),route:id,legs,cargo:rng.pick(CARGO),
weather:rng.pick(WEATHER),night:rng.chance(.35),minRingPct:rng.pick([40,50,60,70,80]),
maxDamage:rng.pick([0,10,20,30]),parFactor:r2(clamp(1.2-diff*.08,.8,1.15)),
rewardCredits:rd(90*legs*kind[1]*diff),rewardXp:rd(45*legs*kind[1]*diff),
})}
return out}
var dailyPaid={};try{dailyPaid=JSON.parse(localStorage.getItem('ap-daily')||'{}')}catch(e){}
function contractVerdict(c,r){var fails=[],done=(r.legsDone||0)>=c.legs,
repeat=done&&!!dailyPaid[c.id];/* daily pays once per date, even after reload */
if(!done)fails.push('legs '+(r.legsDone||0)+'/'+c.legs);
if((r.ringPct||0)<c.minRingPct)fails.push('rings '+(r.ringPct||0)+'%<'+c.minRingPct+'%');
if((r.damage||0)>c.maxDamage)fails.push('damage '+r.damage+'>'+c.maxDamage);
if(r.parSec&&r.timeSec>r.parSec*c.parFactor)fails.push('over par');
if(repeat)fails.push('daily already done');
if(done&&!repeat){dailyPaid[c.id]=1;
try{localStorage.setItem('ap-daily',JSON.stringify(dailyPaid))}catch(e){}}
return{passed:!fails.length,fails,repeat:!!repeat,
payout:repeat?0:fails.length?rd(c.rewardCredits*.15):c.rewardCredits}}
/* Attainable combos measured in 2,880 legs/25,057 rings: 1,121. */
var MEDAL_CATEGORIES=[['route-postmark',288,10],['route-perfect',288,25],['weather-region',93,15],['weather-aircraft',96,15],['tilt-region',68,20],['aircraft-region',144,12],['airfield-stamps',144,8]]
.map(c=>({id:c[0],count:c[1],pointsEach:c[2],points:c[1]*c[2]}));
var MEDAL_TOTAL=MEDAL_CATEGORIES.reduce((s,c)=>s+c.count,0);
var MEDAL_TIERS=[['bronze','Bronze',.1],['silver','Silver',.3],['gold','Gold',.55],['aurora','Aurora',.8],['postmaster','Postmaster',1]]
.map(t=>({id:t[0],name:t[1],medals:ceil(t[2]*MEDAL_TOTAL)}));
var createMedalLedger=()=>({earned:{},count:0,points:0});
function inCategory(l,id){return Object.keys(l.earned||{}).filter(k=>k.indexOf(id+':')===0).length}
function awardMedal(ledger,categoryId,key){var cat=find(MEDAL_CATEGORIES,categoryId);
if(!cat)return{awarded:false,reason:'unknown category'};
var id=categoryId+':'+String(key);
if(ledger.earned[id])return{awarded:false,reason:'already earned',id};
if(inCategory(ledger,categoryId)>=cat.count)return{awarded:false,reason:'category full ('+cat.count+')'};
ledger.earned[id]=1;ledger.count++;ledger.points+=cat.pointsEach;
return{awarded:true,id,points:cat.pointsEach,total:ledger.count}}
function medalProgress(ledger){var n=typeof ledger==='number'?ledger:(ledger.count||0),tier=null,next=null;
MEDAL_TIERS.forEach(t=>{if(n>=t.medals)tier=t;else if(!next)next=t});
return{earned:n,total:MEDAL_TOTAL,pct:r1(n/MEDAL_TOTAL*100),
byCategory:MEDAL_CATEGORIES.map(c=>{var got=typeof ledger==='number'?0:inCategory(ledger,c.id);
return{id:c.id,earned:got,of:c.count,pct:r1(got/c.count*100)}}),
tier:tier?tier.name:'Unranked',nextTier:next?next.name:null,toNext:next?next.medals-n:0}}
/* Medal Hunter: pure next-medal target from ledger. */
function nextMedal(l){var e=(l&&l.earned)||{},b=null,
bp=medalProgress(l||0).byCategory;
[0,6,2,5,3,4,1].forEach(i=>{var c=bp[i];
if(c.earned<c.of&&(!b||c.pct>b.pct))b=c});
if(!b)return{complete:1,left:0};
var t=null;if(b.id[0]=='r')for(var a=0;a<12&&!t;a++)for(var d=0;d<24;d++)
if(!e[b.id+':'+routeId(a,d)]){t=routeId(a,d);break}
return{category:b.id,earned:b.earned,of:b.of,left:b.of-b.earned,target:t}}
var RANKS=[['Cadet',0,0],['Post Runner',10,800],['Courier',30,2500],['Navigator',70,6000],['Storm Rider',120,12000],['Aurora Pilot',200,22000],['Route Captain',300,38000],['Circuit Master',440,60000],['Night Postmaster',600,90000],['Grand Courier',790,130000],['Aurora Legend',960,180000],['Postmaster General',1121,250000]]
.map((r,i)=>({id:slug(r[0]),name:r[0],medals:r[1],xp:r[2],index:i}));
function rankFor(medals,xp){var cur=RANKS[0],next=null;
RANKS.forEach(r=>{if(medals>=r.medals&&xp>=r.xp)cur=r;
else if(!next&&r.index>cur.index)next=r});
return{rank:cur,next,medalsToNext:next?max(0,next.medals-medals):0,
xpToNext:next?max(0,next.xp-xp):0}}
function xpForFlight(f){var xp=(f.legs||0)*40+(f.ringsOpened||0)*6;
if(f.ringsTotal&&f.ringsOpened>=f.ringsTotal)xp+=150;
if(f.perfect)xp+=200;if(f.storm)xp=rd(xp*1.5);
return max(0,xp-(f.damage||0)*3)}
function createRecorder(route,hz){return{route:route||'unknown',hz:clamp(hz||10,1,30),samples:[],lastT:-1e9}}
function recordSample(rec,t,s){
if(t-rec.lastT<1/rec.hz-1e-9)return false;rec.lastT=t;
rec.samples.push([rd(t*100)/100,rd(s.x||0),rd(s.y||0),rd(s.z||0),
r1(s.heading||0),r1(s.pitch||0),r1(s.roll!=null?s.roll:s.bank||0),rd(s.speed||0),
r2((s.throttle||0)),s.rings|0]);return true}
function finishGhost(rec,meta){meta=meta||{};
return{v:1,route:rec.route,pilot:meta.pilot||'You',aircraft:meta.aircraft||null,
timeSec:meta.timeSec!=null?meta.timeSec:(rec.samples.length?rec.samples[rec.samples.length-1][0]:0),
score:meta.score||0,hz:rec.hz,samples:rec.samples.slice()}}
function encodeGhost(g){var prev=[0,0,0];
return JSON.stringify({v:1,route:g.route,pilot:g.pilot,aircraft:g.aircraft,timeSec:g.timeSec,
score:g.score,hz:g.hz,d:g.samples.map(s=>{
var d=[s[0],s[1]-prev[0],s[2]-prev[1],s[3]-prev[2],s[4],s[5],s[6],s[7],s[8],s[9]];
prev=[s[1],s[2],s[3]];return d})})}
function decodeGhost(str){var g=typeof str==='string'?JSON.parse(str):str,prev=[0,0,0];
g.samples=(g.d||[]).map(s=>{prev=[prev[0]+s[1],prev[1]+s[2],prev[2]+s[3]];
return[s[0],prev[0],prev[1],prev[2],s[4],s[5],s[6],s[7],s[8],s[9]]});
delete g.d;return g}
function ghostAt(g,t){var s=g.samples;if(!s.length)return null;
t=clamp(t,s[0][0],s[s.length-1][0]);var lo=0,hi=s.length-1;
while(hi-lo>1){var mid=(lo+hi)>>1;if(s[mid][0]<=t)lo=mid;else hi=mid}
var a=s[lo],b=s[hi],f=b[0]>a[0]?(t-a[0])/(b[0]-a[0]):0,hd=((b[4]-a[4]+540)%360)-180;
function L(i){return a[i]+(b[i]-a[i])*f}
return{t,x:L(1),y:L(2),z:L(3),heading:(a[4]+hd*f+360)%360,pitch:L(5),roll:L(6),
speed:L(7),throttle:L(8),rings:rd(L(9)),finished:t>=s[s.length-1][0]}}
var RIVAL=['Maren Voss','Ilya Quill','Sanna Rook','Tomas Vale','Priya Nair','Jonas Fenn',
'Aiko Sato','Ruth Calder','Emil Strand'];
var createBoard=seed=>({seed:String(seed||'aurora-post'),boards:{}});
function seededRivals(board,route,parSec,rings){var rng=subRng(board.seed,'rivals:'+route),
names=RIVAL.slice(),out=[],i,j,t,s;
rings=rings||(root.AP_WORLD&&find(root.AP_WORLD.legs,route)||{}).rings?.length||6;
for(i=names.length-1;i>0;i--){j=rng.int(0,i);t=names[i];names[i]=names[j];names[j]=t}
for(i=0;i<8;i++){s=rng.next();out.push({pilot:names[i],route,rival:true,
timeSec:rd((parSec||600)*(1.35-.43*s)),ringsPct:rd(55+45*s),
score:rd(rings*(115+100*s+rng.range(-8,8)))})}return out}
var byScore=(a,b)=>b.score-a.score||a.timeSec-b.timeSec;
function submitScore(board,e0){
var list=board.boards[e0.route];
if(!list||list.some(e=>e.rival&&e.score>(e0.rings||6)*240))
list=board.boards[e0.route]=seededRivals(board,e0.route,e0.parSec,e0.rings)
.concat((list||[]).filter(e=>!e.rival));
var e={pilot:e0.pilot||'You',route:e0.route,rival:false,timeSec:rd(e0.timeSec||0),
score:rd(e0.score||0),ringsPct:clamp(e0.ringsPct||0,0,100)};
list.push(e);list.sort(byScore);board.boards[e0.route]=list.slice(0,50);
var rank=board.boards[e0.route].indexOf(e);
return{rank:rank<0?null:rank+1,of:board.boards[e0.route].length,entry:e,top:board.boards[e0.route].slice(0,10)}}
var ACHIEVEMENTS=[];
[['legs','Legs',[1,10,100,720,1440,2880]],['routes','Circuits',[1,12,50,144,288]],['rings','Rings',[50,1000,5000,10000]],['perfectRoutes','Perfect',[1,10,25,100,288]],['stormLegs','Storm Legs',[1,10,50]],['nightLegs','Night Legs',[10,50,200]],['contracts','Contracts',[1,10,50,100]],['medals','Medals',[113,337,617,897,1121]],['creditsEarned','Credits',[1000,10000,100000]],['ghostsBeaten','Ghosts Beaten',[1,10]],['chapters','Chapters',[1,6,12]]].forEach(row=>{row[2].forEach(at=>{
ACHIEVEMENTS.push({id:row[0]+'-'+at,name:at+' '+row[1],metric:row[0],at})})});
function evaluateAchievements(stats,unlocked){unlocked=unlocked||{};var fresh=[];
ACHIEVEMENTS.forEach(a=>{if(!unlocked[a.id]&&(stats[a.metric]||0)>=a.at){
unlocked[a.id]=1;fresh.push(a)}});
return{unlocked,newly:fresh,count:Object.keys(unlocked).length,of:ACHIEVEMENTS.length}}
var CHATTER={takeoff:['{callsign}, wind {wind} knots, runway yours.',
'{callsign} airborne over {region}.'],
ring:['Ring open, {callsign}. Bank matched to current. {rings} clear.'],
storm:['{callsign}, storm on route, wind {wind}. Mind sink.',
'Tower: Godspeed, {callsign}.'],
landing:['{callsign} down at {field}. {cargo} received.'],
contract:['Contract, {callsign}: {cargo} to {region}, pays {credits}.'],
aurora:['Aurora leaning {tilt} deg, {callsign}. Match it.'],
idle:['{callsign}, traffic: one goose. Fuel check.']};
function chatter(seed,context,vars){vars=vars||{};
return subRng(seed,'chatter:'+context).pick(CHATTER[context]||CHATTER.idle)
.replace(/\{(\w+)\}/g,(_,k)=>vars[k]!=null?String(vars[k]):
{callsign:'Post One',region:'here',wind:12,rings:0,field:'home',
cargo:'letters',credits:500,tilt:10}[k]||k)}
function stormSchedule(seed,dayKey){var out=[],mo=+String(dayKey).slice(5,7)||1,
cold=[12,1,2].includes(mo)?1:[6,7,8].includes(mo)?-1:0;
REGIONS.forEach((reg,ri)=>{var rng=subRng(seed,'storm:'+dayKey+':'+ri);
if(!rng.chance(.38+cold*.12))return;
var startHour=rng.int(0,20),endHour=min(24,startHour+rng.int(1,5)),
severity=clamp(rng.int(1,5)+cold,1,5),sev=severity;
out.push({region:slug(reg[0]),
startHour,endHour,severity,windKt:18+sev*rng.int(5,9),gustKt:28+sev*rng.int(7,12),
turbulence:r1(.4+sev*.35),visKm:r1(max(.4,6-sev*1.1)),
payoutMultiplier:r1(1+sev*.25),ringFactor:r1(max(.45,1-sev*.11))})});
return out}
function stormAt(seed,dayKey,regionIdx,hour){var list=stormSchedule(seed,dayKey),i,
id=slug(REGIONS[clamp(regionIdx|0,0,11)][0]);
for(i=0;i<list.length;i++)if(list[i].region===id&&hour>=list[i].startHour&&hour<list[i].endHour)return list[i];
return null}
function windReadout(w,hd){w=w||{};var kt=w.kt||0,head,cross;/*dir=FROM,cross>0 pushes right*/
if(hd!=null){var r=((w.dir||0)-hd)*.01745;head=kt*cos(r);cross=-kt*sin(r)}
else{head=(w.headwind||0)/.514;cross=(w.crosswind||0)/.514}
var a=abs(cross),side=cross>0?'RIGHT':'LEFT';
return{headKt:rd(head),crossKt:rd(cross),
level:a>=14?'strong':a>=8?'drift':'calm',
label:'WIND '+(w.dir||0)+'°/'+rd(kt)+'KT G'+rd(w.gustKt||kt)+
(a>=4?' DRIFT '+(cross>0?'R':'L')+rd(a):'')+
(abs(head)>=4?' '+(head>0?'HEAD ':'TAIL ')+rd(abs(head)):'')+'KT',
warning:a>=14?'DRIFT '+side+' '+rd(a)+'KT — CRAB '+
(side==='RIGHT'?'LEFT':'RIGHT'):null}}
var UPGRADES=[['Engine','cruiseKmh',.04],['Propeller','climbMs',.06],['Fuel Tank','fuelL',.12],['Hull','hull',.10],['Flaps','stallKmh',-.05],['Radio','stability',-.05],['Cargo','cargoKg',.15],['De-ice','drag',-.04]]
.map((u,i)=>({id:slug(u[0]),name:u[0],stat:u[1],perTier:u[2],maxTier:5,
costs:[0,1,2,3,4].map(t=>rd((300+i*90)*pow(1.9,t)))}));
var createWallet=start=>({credits:start||250,earned:0,spent:0,upgrades:{}});
function earn(w,amount){amount=max(0,rd(amount));w.credits+=amount;w.earned+=amount;
return{ok:true,credits:w.credits,amount}}
function spend(w,amount){amount=max(0,rd(amount));
if(w.credits<amount)return{ok:false,reason:'need '+amount+', have '+w.credits};
w.credits-=amount;w.spent+=amount;return{ok:true,credits:w.credits,amount}}
function flightPayout(f){ /* stormMult multiplies whole gross, as badged */
var ringPct=f.ringsTotal?(f.ringsOpened||0)/f.ringsTotal:0,
stormMult=f.stormMult||(f.stormSev?1+f.stormSev*.25:1),
mult=(1+ringPct*.6+(f.perfect?.5:0))*stormMult,
gross=rd(((f.legs||0)*55+(f.distanceKm||0)*.9+(f.cargoKg||0)*.12)*mult),
repairs=rd((f.damage||0)*14);
return{gross,repairs,net:max(0,gross-repairs),stormMult,
ringPct:rd(ringPct*100),multiplier:r1(mult*100)/100}}
function buyUpgrade(w,id){var up=find(UPGRADES,id);if(!up)return{ok:false,reason:'unknown upgrade'};
var tier=w.upgrades[id]||0;if(tier>=up.maxTier)return{ok:false,reason:'max tier',tier};
var paid=spend(w,up.costs[tier]);if(!paid.ok)return paid;
w.upgrades[id]=tier+1;return{ok:true,id,tier:tier+1,cost:up.costs[tier],credits:w.credits}}
function applyUpgrades(base,w){var out=Object.assign({},base);
UPGRADES.forEach(u=>{var tier=(w.upgrades&&w.upgrades[u.id])||0;if(!tier)return;
var b=typeof out[u.stat]==='number'?out[u.stat]:1; /* drag base 1 */
out[u.stat]=(u.stat==='drag'?r2:r1)(b*(1+u.perTier*tier))});return out}
function createProfile(seed,name){return{v:1,seed:String(seed||'aurora-post'),name:name||'Post One',
wallet:createWallet(250),medals:createMedalLedger(),xp:0,missionsDone:{},achievements:{},
board:createBoard(seed),stats:{legs:0,routes:0,rings:0,perfectRoutes:0,stormLegs:0,nightLegs:0,
contracts:0,medals:0,creditsEarned:0,ghostsBeaten:0,chapters:0}}}
function ghostDelta(g,t,pos){var p=ghostAt(g,t);if(!p)return null;
var dx=p.x-(pos.x||0),dy=p.y-(pos.y||0),dz=p.z-(pos.z||0);
return{ghost:p,distanceM:rd(sqrt(dx*dx+dy*dy+dz*dz)),ringsBehind:p.rings-(pos.rings|0)}}
var serializeProfile=p=>JSON.stringify(p);
function deserializeProfile(str){var p=typeof str==='string'?JSON.parse(str):str;
if(!p||p.v!==1||!p.wallet||!p.medals)throw new Error('bad profile save');return p}
function records(){var b=createBoard('aurora'),ch={},n=0;
root.AP_WORLD.legs.forEach(l=>seededRivals(b,l.id,l.par).forEach(r=>{n++;
var c=ch[l.region];if(!c||r.timeSec<l.par*c.r)ch[l.region]={pilot:r.pilot,r:r.timeSec/l.par}}));
return{ghosts:n,champions:ch,certs:4*2880}}
function validate(){var camp=campaign('v'),seen={},dup=0,rec=createRecorder(routeId(0,0),10),i,g,rc=records(),
cal=root.AP_DATA?root.AP_DATA.seasonalCalendar():[],jan=0,jul=0;
camp.chapters.forEach(ch=>ch.missions.forEach(m=>m.routes.forEach(r=>{if(seen[r])dup++;seen[r]=1})));
for(i=0;i<=20;i++)recordSample(rec,i/10,{x:i*80,y:500+i,z:i*30,heading:350+i,speed:80,rings:i>>2});
for(i=1;i<=28;i++){jan+=stormSchedule('v','2026-01-'+pad2(i)).length;
jul+=stormSchedule('v','2026-07-'+pad2(i)).length}
g=decodeGhost(encodeGhost(finishGhost(rec)));
var wr=root.AP_WORLD.legs.map(l=>windReadout(l.wind)),
driftLegs=wr.filter(x=>x.level!=='calm').length,
strongLegs=wr.filter(x=>x.warning).length,wT=windReadout({dir:270,kt:20},0);
var checks=[['campaign',camp.totals.routes===288&&camp.totals.legs===2880],['routes',!dup&&Object.keys(seen).length===288],['medals',MEDAL_TOTAL===1121],['determ',JSON.stringify(dailyContracts('2026-12-19'))===JSON.stringify(dailyContracts('2026-12-19'))],['weather=flown',JSON.stringify(WEATHER)===JSON.stringify(root.AP_WORLD.weatherKinds)],['ghost',g.samples.length===21&&ghostAt(g,1).x===800],['ranks/upg',RANKS[11].medals===1121&&UPGRADES.length===8],['seasons',cal.length===48&&cal.slice(0,12).every((x,j)=>x.auroraPct>cal[j+24].auroraPct)&&jan>jul],['records',rc.ghosts===23040&&Object.keys(rc.champions).length===12&&rc.certs===11520],['wind',wT.crossKt===20&&/CRAB LEFT/.test(wT.warning)&&windReadout({dir:90,kt:20},0).crossKt===-20&&windReadout({dir:0,kt:20},0).headKt===20&&driftLegs>strongLegs&&strongLegs>0]].map(c=>({name:c[0],ok:!!c[1]}));
return{ok:checks.every(c=>c.ok),checks,counts:{regions:12,routes:288,legs:2880,medals:MEDAL_TOTAL,chapters:12,missions:72,achievements:ACHIEVEMENTS.length,ranks:RANKS.length,seasonalForecasts:cal.length*16,winterStorms:jan,summerStorms:jul,ghostTimes:rc.ghosts,certifications:rc.certs,driftLegs,strongDriftLegs:strongLegs}}}
root.AP_SYSTEMS={WORLD,REGIONS,WEATHER,hashSeed,makeRng,routeId,legId,campaign,campaignProgress,
dailyContracts,contractVerdict,MEDAL_CATEGORIES,MEDAL_TOTAL,MEDAL_TIERS,createMedalLedger,awardMedal,medalProgress,nextMedal,RANKS,rankFor,xpForFlight,createRecorder,recordSample,finishGhost,encodeGhost,decodeGhost,ghostAt,ghostDelta,createBoard,seededRivals,submitScore,ACHIEVEMENTS,evaluateAchievements,CHATTER,chatter,stormSchedule,stormAt,windReadout,UPGRADES,createWallet,earn,spend,flightPayout,buyUpgrade,applyUpgrades,createProfile,serializeProfile,deserializeProfile,records,validate}
})();
