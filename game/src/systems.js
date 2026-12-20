//AP_SYSTEMS 72 missions/daily/medals/23,040 paces/ghost/board/wallet/save
(()=>{var root=globalThis,{abs,cos,floor,imul,max,min,pow,round:rd,sin,sqrt}=Math,clamp=(v,lo,hi)=>v<lo?lo:v>hi?hi:v,pad2=n=>(n<10?'0':'')+n,r1=x=>rd(x*10)/10,r2=x=>rd(x*100)/100,slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-'),find=(a,id)=>a.find(x=>x.id===id),K=Object.keys,J=JSON.stringify,A=Array.isArray,P=JSON.parse,S=String,TY=(v,t)=>typeof v==t,D='aurora-post',W=root.AP_WORLD,
hashSeed=seed=>{var s=S(seed??D),h=2166136261,i;
for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=imul(h,16777619)}return h>>>0},
makeRng=seed=>{var a=hashSeed(seed)||1,
next=()=>{a=(a+0x6D2B79F5)|0;var t=imul(a^(a>>>15),1|a);
t=(t+imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
return{next,range:(lo,hi)=>lo+next()*(hi-lo),int:(lo,hi)=>lo+floor(next()*(hi-lo+1)),
pick:a=>a[floor(next()*a.length)],chance:p=>next()<p}},
subRng=(seed,tag)=>makeRng(seed+':'+tag),
routeId=(ri,rt)=>slug(REGIONS[clamp(ri|0,0,11)][0])+'-'+pad2(clamp(rt|0,0,23)+1),_dv=null;
var REGIONS=[['Where Light Leans',0],['Letters over Cold Water',12],['The Glass Remembers',30],['The Pines Keep Time',55],['White Ground, Honest Wind',85],['The River Signs Parcels',120],['Cold Is Slow Light',165],['Grass Bends, Post Arrives',215],['Islands Are Stamps',275],['The Canyon Reads First',345],['Thousand Mirrors, One Route',435],['Night Sorts the Mail',550]]
.map((r,i)=>[W.regions[i].name,r[0],r[1]]);
var CARGO=W.cargoKinds.slice(0,8),
WEATHER=W.weatherKinds.slice(),
MISSION_KIND=[['post-run','Deliver the post'],['ring-line','Thread the aurora'],['cargo-heavy','Heavy parcel'],['weather-watch','Weather watch'],['night-sort','Night sort'],['perfect-circuit','Perfect circuit']],
campaign=seed=>{seed=seed??D;
var chapters=REGIONS.map((reg,ri)=>{var rng=subRng(seed,'chapter:'+ri),missions=[],m;
for(m=0;m<6;m++){var routes=[0,1,2,3].map(k=>routeId(ri,m*4+k)),
kind=MISSION_KIND[(m+ri)%6],diff=1+ri*.35+m*.18,pc=kind[0]==='perfect-circuit';
missions.push({id:'ch'+pad2(ri+1)+'-m'+(m+1),kind:kind[0],title:kind[1]+' '+(m+1),routes,cargo:rng.pick(CARGO),weather:rng.pick(WEATHER),parFactor:r2(clamp(1.25-ri*.02-m*.03,.85,1.25)),minRingPct:pc?100:kind[0]==='ring-line'?70:40,maxDamage:pc?0:25,rewardCredits:rd(180*diff+rng.int(0,60)),rewardXp:rd(120*diff)})}
return{id:'ch'+pad2(ri+1),index:ri,region:slug(reg[0]),regionName:reg[0],title:reg[1],unlockMedals:reg[2],missions,rewardCredits:missions.reduce((s,x)=>s+x.rewardCredits,0)}});return{seed:S(seed),chapters,totals:{chapters:12,missions:72,routes:288,legs:2880}}},campaignProgress=(camp,done,medals)=>{done=done||{};medals=medals||0;var doneIn=ch=>ch.missions.filter(m=>done[m.id]).length,out=camp.chapters.map((ch,i)=>{var n=doneIn(ch),prevOk=i===0||doneIn(camp.chapters[i-1])>=4;return{id:ch.id,done:n,of:6,pct:r1(n/6*100),complete:n===6,unlocked:medals>=ch.unlockMedals&&prevOk,lockReason:medals<ch.unlockMedals?'needs '+ch.unlockMedals+' medals':!prevOk?'finish 4 prev missions':null}}),total=out.reduce((s,c)=>s+c.done,0);return{chapters:out,missionsDone:total,missions:72,pct:r1(total/72*100)}},
CONTRACT_KIND=[['Urgent medicine',1.8],['Fragile film',1.4],['Survey pass',1.2],['Night post',1.5],['Storm relief',2.1],['Seed run',1],['Lens courier',1.6],['Mail circuit',1]],
dailyContracts=(dateKey,count,maxRi)=>{var key=S(dateKey||'1970-01-01');
count=clamp(count||5,1,12);maxRi=clamp((maxRi??11)|0,0,11);
var rng=subRng('daily',key),used={},out=[],i=0;
while(out.length<count&&i++<200){var ri=rng.int(0,maxRi),id=routeId(ri,rng.int(0,23));
if(used[id])continue;used[id]=1;
var kind=CONTRACT_KIND[rng.int(0,7)],legs=rng.int(3,10),diff=1+ri*.12+rng.range(0,.8);
out.push({id:'daily-'+key+'-'+id,kind:slug(kind[0]),title:kind[0]+' — '+REGIONS[ri][0],
region:slug(REGIONS[ri][0]),route:id,legs,cargo:rng.pick(CARGO),
weather:rng.pick(WEATHER),night:rng.chance(.35),minRingPct:rng.pick([40,50,60,70,80]),
maxDamage:rng.pick([0,10,20,30]),parFactor:r2(clamp(1.2-diff*.08,.8,1.15)),
rewardCredits:rd(90*legs*kind[1]*diff),rewardXp:rd(45*legs*kind[1]*diff)})}
return out},dailyPaid={},_dlRaw=null,loadDaily=()=>{try{var raw=localStorage.getItem('ap-daily');
if(raw===_dlRaw)return;_dlRaw=raw;var d=P(raw),td=new Date().toISOString().slice(0,10);
K(dailyPaid).forEach(k=>{if(k!==td)delete dailyPaid[k]});
if(d&&TY(d,'object')&&!A(d))K(d).forEach(k=>{if(d[k]===1&&(k===td||k.indexOf('daily-'+td+'-')===0))dailyPaid[td]=1})}catch(e){}};loadDaily();
var contractVerdict=(c,r,cm)=>{loadDaily();
var day=S(c.id).slice(6,16),fails=[],ld=r.legsDone||0,rp=r.ringPct||0,done=ld>=c.legs,repeat=done&&!!dailyPaid[day];if(!done)fails.push('legs '+ld+'/'+c.legs);if(rp<c.minRingPct)fails.push('rings '+rp+'%<'+c.minRingPct+'%');if((r.damage||0)>c.maxDamage)fails.push('damage '+r.damage+'>'+c.maxDamage);if(r.parSec&&r.timeSec>r.parSec*c.parFactor)fails.push('over par');if(repeat)fails.push('daily done');if(done&&!repeat&&cm)dailyPaid[day]=1;return{passed:!fails.length,fails,repeat,payout:!done||repeat?0:fails.length?rd(c.rewardCredits*.15):c.rewardCredits}}
var MC=root.AP_DATA.medals,
MT=MC.reduce((s,c)=>s+c.count,0),
createMedalLedger=()=>({earned:{},count:0,points:0}),
inCategory=(l,id)=>K(l.earned||{}).filter(k=>k.startsWith(id+':')).length,
awardMedal=(ledger,categoryId,key)=>{var cat=find(MC,categoryId);
if(!cat||!ledger||!ledger.earned||!TY(key,'string')||!/^[a-z0-9-]+(:[a-z0-9-]+)?$/.test(key))return{awarded:false,reason:'unknown'};var id=categoryId+':'+key;if(ledger.earned[id])return{awarded:false,reason:'earned',id};if(inCategory(ledger,categoryId)>=cat.count)return{awarded:false,reason:'full'};ledger.earned[id]=1;ledger.count++;ledger.points+=cat.pointsEach;return{awarded:true,id,points:cat.pointsEach,total:ledger.count}},
medalProgress=ledger=>{var num=TY(ledger,'number'),n=num?ledger:(ledger.count||0);
return{earned:n,total:MT,pct:r1(n/MT*100),
byCategory:MC.map(c=>{var got=num?0:inCategory(ledger,c.id);
return{id:c.id,earned:got,of:c.count,pct:r1(got/c.count*100)}})}},
nextMedal=l=>{var e=(l&&l.earned)||{},b=null,bp=medalProgress(l||0).byCategory;
[0,6,2,5,3,4,1].forEach(i=>{var c=bp[i];if(c.earned<c.of&&(!b||c.pct>b.pct))b=c});
if(!b)return{complete:1,left:0};
var t=null;if(b.id[0]=='r')for(var a=0;a<12&&!t;a++)for(var d=0;d<24;d++)
if(!e[b.id+':'+routeId(a,d)]){t=routeId(a,d);break}
return{category:b.id,earned:b.earned,of:b.of,left:b.of-b.earned,target:t}},
RANKS=[['Cadet',0,0],['Post Runner',10,800],['Courier',30,2500],['Navigator',70,6000],['Storm Rider',120,12000],['Aurora Pilot',200,22000],['Route Captain',300,38000],['Circuit Master',440,60000],['Night Postmaster',600,90000],['Grand Courier',790,130000],['Aurora Legend',960,180000],['Postmaster General',1121,250000]]
.map((r,i)=>({id:slug(r[0]),name:r[0],medals:r[1],xp:r[2],index:i})),
rankFor=(medals,xp)=>{var cur=RANKS[0];
RANKS.forEach(r=>{if(medals>=r.medals&&xp>=r.xp)cur=r});return{rank:cur}},
xpForFlight=f=>{var xp=(f.legs||0)*40+(f.ringsOpened||0)*6;
if(f.ringsTotal&&f.ringsOpened>=f.ringsTotal)xp+=150;
if(f.perfect)xp+=200;if(f.storm)xp=rd(xp*1.5);return max(0,xp-(f.damage||0)*3)},
createRecorder=(route,hz)=>({route:route||'unknown',hz:clamp(hz||10,1,30),samples:[],lastT:-1e9}),
recordSample=(rec,t,s)=>{
if(!isFinite(t)||t<0||rec.samples.length>=7200||t-rec.lastT<1/rec.hz-1e-9)return false;
var f=v=>isFinite(v)?v:0;rec.lastT=t;s=s||{};
rec.samples.push([r2(t),rd(f(s.x)),rd(f(s.y)),rd(f(s.z)),
r1(f(s.heading)),r1(f(s.pitch)),r1(f(s.roll??s.bank)),rd(f(s.speed)),
r2(clamp(f(s.throttle),0,1)),max(0,s.rings|0)]);return true},
finishGhost=(rec,meta)=>{meta=meta||{};
return{v:1,route:rec.route,pilot:meta.pilot||'You',aircraft:meta.aircraft||null,
timeSec:meta.timeSec??(rec.samples.length?rec.samples[rec.samples.length-1][0]:0),
score:meta.score||0,hz:rec.hz,samples:rec.samples.slice()}},
encodeGhost=g=>{var prev=[0,0,0],src=g.samples;
if(src.length>900){var stp=Math.ceil(src.length/900);src=src.filter((s,i)=>i%stp===0||i===src.length-1)}
return J({v:1,route:g.route,pilot:S(g.pilot||'You').slice(0,24),savedAt:Date.now(),timeSec:g.timeSec,
score:g.score,hz:g.hz,d:src.map(s=>{
var d=[s[0],s[1]-prev[0],s[2]-prev[1],s[3]-prev[2],...s.slice(4)];
prev=[s[1],s[2],s[3]];return d})})},
decodeGhost=str=>{if(TY(str,'string')&&str.length>160000)throw Error('ghost');
var g=TY(str,'string')?P(str):str,prev=[0,0,0];
if(!g||!TY(g.route,'string')||g.route.length>64||!A(g.d)||!g.d.length||g.d.length>7200||
!TY(g.timeSec,'number')||!isFinite(g.timeSec)||g.timeSec<0||g.timeSec>3600)throw Error('ghost');
g.samples=g.d.map(s=>{if(!A(s)||s.length<10||s.some(v=>!TY(v,'number')||!isFinite(v))||
s[0]<0||s[0]>3600||abs(s[4])>720||abs(s[5])>180||abs(s[6])>180||
s[7]<0||s[7]>400||s[8]<0||s[8]>1||s[9]<0||s[9]>99)throw Error('ghost');
prev=[prev[0]+s[1],prev[1]+s[2],prev[2]+s[3]];
if(prev.some(v=>abs(v)>1e6))throw Error('ghost');
return[s[0],...prev,...s.slice(4,10)]});
for(var i=1;i<g.samples.length;i++)if(g.samples[i][0]<g.samples[i-1][0])throw Error('ghost');
if(g.samples.length>1&&(g.timeSec<=0||abs(g.timeSec-g.samples[g.samples.length-1][0])>1))throw Error('ghost');
var gl=W&&find(W.legs,g.route);if(gl&&g.timeSec<gl.par*.22)throw Error('ghost');
g.pilot=S(g.pilot||'You').slice(0,24);g.score=min(20000,max(0,+g.score||0));
delete g.aircraft;delete g.d;return g},
ghostAt=(g,t)=>{var s=g&&g.samples;if(!s||!s.length||!isFinite(t))return null;
t=clamp(t,s[0][0],s[s.length-1][0]);var lo=0,hi=s.length-1;
while(hi-lo>1){var mid=(lo+hi)>>1;if(s[mid][0]<=t)lo=mid;else hi=mid}
var a=s[lo],b=s[hi],f=b[0]>a[0]?(t-a[0])/(b[0]-a[0]):0,hd=((b[4]-a[4]+540)%360)-180,
L=i=>a[i]+(b[i]-a[i])*f;
return{t,x:L(1),y:L(2),z:L(3),heading:(a[4]+hd*f+360)%360,pitch:L(5),roll:L(6),
speed:L(7),throttle:L(8),rings:rd(L(9)),finished:t>=s[s.length-1][0]}};
var RIVAL=['Maren Voss','Ilya Quill','Sanna Rook','Tomas Vale','Priya Nair','Jonas Fenn',
'Aiko Sato','Ruth Calder','Emil Strand'],
createBoard=seed=>({seed:S(seed||D),boards:{}}),
seededRivals=(board,route,parSec,rings)=>{var rng=subRng(board.seed,'rivals:'+route),
names=RIVAL.slice(),out=[],i,j,t,s;
rings=rings||(W&&find(W.legs,route)||{}).rings?.length||6;
for(i=names.length-1;i>0;i--){j=rng.int(0,i);t=names[i];names[i]=names[j];names[j]=t}
for(i=0;i<8;i++){s=rng.next();out.push({pilot:names[i],route,rival:true,
timeSec:rd((parSec||600)*(1.35-.43*s)),ringsPct:rd(55+45*s),
score:rd(rings*(215+100*s+rng.range(-8,8)))})}return out},
byScore=(a,b)=>b.score-a.score||a.timeSec-b.timeSec,
submitScore=(board,e0)=>{var B=board.boards,
list=Object.hasOwn(B,e0.route)&&A(B[e0.route])?B[e0.route]:null;
if(!list||!list.some(e=>e.rival)||list.some(e=>e.rival&&e.score>(e0.rings||6)*340))
list=B[e0.route]=seededRivals(board,e0.route,e0.parSec,e0.rings)
.concat((list||[]).filter(e=>!e.rival));
var e={pilot:e0.pilot||'You',route:e0.route,rival:false,timeSec:rd(e0.timeSec||0),
score:rd(e0.score||0),ringsPct:clamp(e0.ringsPct||0,0,100)};
var best=list.filter(x=>!x.rival).sort(byScore)[0];
list=list.filter(x=>x.rival);
var kept=best&&best.score>e.score?best:e;list.push(kept);list.sort(byScore);B[e0.route]=list=list.slice(0,50);
var rank=list.indexOf(kept);
return{rank:rank<0?null:rank+1,of:list.length,entry:e,top:list.slice(0,10)}},
AC=[['legs','Legs',[1,10,100,720,1440,2880]],['routes','Circuits',[1,12,50,144,288]],['rings','Rings',[50,1000,5000,10000]],['perfectRoutes','Perfect',[1,10,25,100,288]],['stormLegs','Storm Legs',[1,10,50]],['nightLegs','Night Legs',[10,50,200]],['contracts','Contracts',[1,10,50,100]],['medals','Medals',[113,337,617,897,1121]],['creditsEarned','Credits',[1000,10000,100000]],['ghostsBeaten','Ghosts Beaten',[1,10]],['chapters','Chapters',[1,6,12]]]
.flatMap(row=>row[2].map(at=>({id:row[0]+'-'+at,name:at+' '+row[1],metric:row[0],at}))),
evaluateAchievements=(stats,unlocked)=>{unlocked=unlocked||{};var fresh=[];
AC.forEach(a=>{if(!unlocked[a.id]&&(stats[a.metric]||0)>=a.at){
unlocked[a.id]=1;fresh.push(a)}});
return{unlocked,newly:fresh,count:K(unlocked).length,of:AC.length}};
var CHATTER={ring:['Ring open, {callsign}. {rings} clear.'],storm:['{callsign}, storm, wind {wind}. Mind sink.','Tower: Godspeed, {callsign}.'],aurora:['Aurora leaning {tilt}°, {callsign}. Match it.'],idle:['{callsign}, traffic: one goose.']},
chatter=(seed,context,vars)=>{vars=vars||{};return subRng(seed,'chatter:'+context).pick(Object.hasOwn(CHATTER,context)?CHATTER[context]:CHATTER.idle).replace(/\{(\w+)\}/g,(_,k)=>S(vars[k]??{callsign:'Post One',wind:12,rings:0,tilt:10}[k]??k))},
tierOf=(leg,ac,sev)=>{if(!leg||!leg.rings)return{tier:1,score:0,parts:[0,0,0,0,0]};var n=leg.rings.length,mt=0,tt=0,mr=99;leg.rings.forEach((r,i)=>{mt+=abs(r.tilt||0);mr=min(mr,r.r||56);if(i)tt+=abs((r.tilt||0)-(leg.rings[i-1].tilt||0))});var wx={clear:0,fair:.12,aurora:.3,overcast:.35,fog:.55,snow:.65,rain:.7,storm:1}[leg.weather]||0,cw=abs((leg.wind&&leg.wind.crosswind)||0),fit=0;if(ac){var mb=(ac.bankLimitDeg||60);fit=8*clamp((50-mb)/25,0,1)+5*clamp((8-(ac.handling||7))/4,0,1)+5*clamp(((leg.wind&&leg.wind.gustKt)||0)/((ac.stallKmh||70)*.62)-.4,0,1)+3*clamp(1-(ac.cruiseKmh||200)/300,0,1)+6*clamp(((ac.stallKmh||70)-60)/60,0,1)}var live=sev?20*(1-wx)+1.5*max(0,sev-3):0,parts=[25*clamp(mt/n/28,0,1)+15*clamp(tt/max(1,n-1)/14,0,1),20*clamp(cw/24,0,1),20*wx,10*clamp((n-5)/8,0,1)+10*clamp((64-mr)/16,0,1),fit+live],score=parts.reduce((s,x)=>s+x,0);return{tier:score<34?1:score<48?2:score<62?3:score<76?4:5,score:rd(score),parts:parts.map(x=>rd(x))}},
stormSchedule=(seed,dayKey)=>{var out=[],mo=+S(dayKey).slice(5,7)||1,cold=mo%12<3?1:mo>5&&mo<9?-1:0;REGIONS.forEach((reg,ri)=>{var rng=subRng(seed,'storm:'+dayKey+':'+ri);if(!rng.chance(.38+cold*.12))return;var startHour=rng.int(0,20),endHour=min(24,startHour+rng.int(1,5)),severity=clamp(rng.int(1,5)+cold,1,5),sev=severity;out.push({region:slug(reg[0]),startHour,endHour,severity,windKt:18+sev*rng.int(5,9),gustKt:28+sev*rng.int(7,12),payoutMultiplier:r1(1+sev*.25)})});return out},
stormAt=(seed,dayKey,regionIdx,hour)=>{var id=slug(REGIONS[clamp(regionIdx|0,0,11)][0]);return stormSchedule(seed,dayKey).find(x=>x.region===id&&hour>=x.startHour&&hour<x.endHour)||null},
windReadout=(w,hd)=>{w=w||{};var kt=w.kt||0,head,cross;if(hd!=null){var r=((w.dir||0)-hd)*.01745;head=kt*cos(r);cross=-kt*sin(r)}else{head=(w.headwind||0)/.514;cross=(w.crosswind||0)/.514}var a=abs(cross),side=cross>0?'RIGHT':'LEFT';return{headKt:rd(head),crossKt:rd(cross),level:a>=14?'strong':a>=8?'drift':'calm',label:'WIND '+(w.dir||0)+'°/'+rd(kt)+'KT G'+rd(w.gustKt||kt)+(a>=4?' DRIFT '+(cross>0?'R':'L')+rd(a):'')+(abs(head)>=4?' '+(head>0?'HEAD ':'TAIL ')+rd(abs(head)):'')+'KT',warning:a>=14?'DRIFT '+side+' '+rd(a)+'KT — CRAB '+(side==='RIGHT'?'LEFT':'RIGHT'):null}},
UG=[['Engine','cruiseKmh',.04],['Propeller','climbMs',.06],['Fuel Tank','fuelL',.12],['Hull','hull',.1],['Flaps','stallKmh',-.05],['Radio','stability',-.05],['Cargo','cargoKg',.15],['De-ice','drag',-.04]].map((u,i)=>({id:slug(u[0]),name:u[0],stat:u[1],perTier:u[2],maxTier:5,costs:[0,1,2,3,4].map(t=>rd((300+i*90)*pow(1.9,t)))})),
createWallet=start=>({credits:start||250,earned:0,spent:0,upgrades:{}}),
amt=a=>isFinite(a)?max(0,rd(a)):0,
earn=(w,amount)=>{amount=amt(amount);
w.credits+=amount;w.earned+=amount;
return{ok:true,credits:w.credits,amount}},
spend=(w,amount)=>{amount=amt(amount);
if(w.credits<amount)return{ok:false,reason:'need '+amount+', have '+w.credits};
w.credits-=amount;w.spent+=amount;return{ok:true,credits:w.credits,amount}},
flightPayout=f=>{var ringPct=clamp(f.ringsTotal?(f.ringsOpened||0)/f.ringsTotal:0,0,1),
stormMult=clamp(f.stormMult||(f.stormSev?1+f.stormSev*.25:1),0,3),
mult=(1+ringPct*.6+(f.perfect?.5:0))*stormMult,
gross=rd(((f.legs||0)*55+(f.distanceKm||0)*.9+min(f.cargoKg||0,900)*.12+sqrt(max(0,(f.cargoKg||0)-900))*2)*mult),
repairs=rd((f.damage||0)*14);
return{gross,repairs,net:max(0,gross-repairs),stormMult}},
buyUpgrade=(w,id)=>{var up=find(UG,id);if(!up)return{ok:false,reason:'unknown upgrade'};
var tier=w.upgrades[id]||0,cost=up.costs[tier];if(tier>=up.maxTier)return{ok:false,reason:'max tier',tier};
var paid=spend(w,cost);if(!paid.ok)return paid;
w.upgrades[id]=tier+1;return{ok:true,id,tier:tier+1,cost,credits:w.credits}},
applyUpgrades=(base,w)=>{var out={...base};
UG.forEach(u=>{var tier=(w.upgrades&&w.upgrades[u.id])||0;if(!tier)return;
var b=TY(out[u.stat],'number')?out[u.stat]:1;
out[u.stat]=(u.stat==='drag'?r2:r1)(b*(1+u.perTier*tier));
if(u.id==='engine'){
if(TY(out.maxKmh,'number'))out.maxKmh=r1(out.maxKmh*(1+.04*tier));
out.accel=r2((TY(out.accel,'number')?out.accel:
7.2+4*(out.powerKw||0)/(out.mtowKg||1))*(1+.07*tier));
if(TY(out.burnLph,'number'))out.burnLph=r1(out.burnLph*(1-.03*tier));
out.drag=r2((TY(out.drag,'number')?out.drag:1)*(1-.02*tier))}});return out},
createProfile=(seed,name)=>({v:1,seed:S(seed||D),name:name||'Post One',
wallet:createWallet(250),medals:createMedalLedger(),xp:0,missionsDone:{},achievements:{},
board:createBoard(seed),stats:{legs:0,routes:0,rings:0,perfectRoutes:0,stormLegs:0,nightLegs:0,
contracts:0,medals:0,creditsEarned:0,ghostsBeaten:0,chapters:0}}),
serializeProfile=p=>J(p,(k,v)=>k=='boards'&&v&&TY(v,'object')?
Object.fromEntries(K(v).filter(r=>A(v[r])&&v[r].some(e=>e&&!e.rival)).map(r=>[r,
v[r].filter(e=>e&&!e.rival)])):v),
deserializeProfile=str=>{if(TY(str,'string')&&str.length>1048576)throw Error('save');var p=TY(str,'string')?P(str):str,
O=x=>x&&TY(x,'object')&&!A(x)?x:{},
N=(x,d)=>TY(x,'number')&&isFinite(x)?min(1e7,max(0,x)):d,
F=(a,b)=>{if(O(a)===a){if(O(b)!==b)return a;
K(a).forEach(k=>b[k]=F(a[k],b[k]));return b}
return TY(a,'number')?N(b,a):TY(b,'string')&&b?b:a};
if(O(p)!==p||p.v!==1)return createProfile('aurora');
var q0=createProfile(p.seed,TY(p.name,'string')?p.name:0),q=F(q0,p),u=q.wallet.upgrades,bd=q.board.boards,m=q.medals;
q0.dc=1;
q.name=S(q.name).slice(0,40);q.seed=S(q.seed).slice(0,32);
q.board.seed='aurora';q.xp=floor(N(q.xp,0));
[q.wallet.credits,q.wallet.earned,q.wallet.spent].forEach((v,i)=>
q.wallet[['credits','earned','spent'][i]]=floor(N(v,0)));
K(q.stats).forEach(k=>q.stats[k]=floor(N(q.stats[k],0)));
K(q).forEach(k=>{if(!Object.hasOwn(q0,k))delete q[k]});
[q.wallet,q.stats,q.board,q.medals].forEach((o,i)=>{var t=[q0.wallet,q0.stats,q0.board,q0.medals][i];
if(o&&TY(o,'object'))K(o).forEach(k=>{if(!Object.hasOwn(t,k))delete o[k]})});
K(q.achievements).forEach(k=>{if(!q.achievements[k])delete q.achievements[k]});
if(!_dv){var li=Object.create(null),w2=Object.create(null),t2=Object.create(null),f2=Object.create(null),x2=Object.create(null);
W.legs.forEach(l=>{li[l.id]=l;w2[l.weather+':'+l.region]=1;x2[l.weather]=1;
l.rings.forEach(r=>t2[rd(r.tilt/10)*10+':'+l.region]=1)});
W.airfields.forEach(f=>f2[f.id]=1);_dv=[li,w2,t2,f2,x2]}
var legIds=_dv[0],wr=_dv[1],tr=_dv[2],flds=_dv[3],wxs=_dv[4];
q.dc=(()=>{var d=q.dc,c=d&&d.c;
if(O(d)!==d||O(c)!==c||!TY(d.day,'string')||!/^\d{4}-\d{2}-\d{2}$/.test(d.day)||
c.id!=='daily-'+d.day+'-'+c.route||!TY(c.route,'string'))return void 0;
var canon=0;for(var ri2=0;ri2<12&&!canon;ri2++){var cc=dailyContracts(d.day,1,ri2)[0];
canon=cc.id===c.id&&cc.legs===c.legs&&cc.rewardCredits===c.rewardCredits&&
cc.rewardXp===c.rewardXp&&cc.minRingPct===c.minRingPct&&cc.maxDamage===c.maxDamage&&
cc.parFactor===c.parFactor}if(!canon)return void 0;
var legs=A(d.legs)?[...new Set(d.legs.filter(x=>legIds[x]&&x.indexOf(c.route+'-')===0))].slice(0,10):[];
return{day:d.day,id:c.id,n:legs.length,legs,
done:d.done===d.day?d.done:void 0,c:{id:c.id,kind:S(c.kind).slice(0,24),
title:S(c.title).slice(0,64),region:S(c.region).slice(0,32),route:c.route,
legs:min(10,max(1,floor(N(c.legs,3)))),cargo:S(c.cargo).slice(0,24),
weather:S(c.weather).slice(0,24),night:!!c.night,
minRingPct:min(100,N(c.minRingPct,40)),maxDamage:min(100,N(c.maxDamage,0)),
parFactor:min(2,max(.5,N(c.parFactor,1))),rewardCredits:min(1e5,floor(N(c.rewardCredits,0))),
rewardXp:min(1e5,floor(N(c.rewardXp,0)))}}})();
K(u).forEach(k=>{if(UG.some(g=>g.id===k))u[k]=min(5,floor(N(u[k],0)));else delete u[k]});
K(bd).forEach(k=>{var a=bd[k];if(!A(a)||!legIds[k]){delete bd[k];return}
bd[k]=a.filter(x=>O(x)===x&&!x.rival).slice(0,1).map(x=>({pilot:S(x.pilot||'YOU').slice(0,24),
score:min(legIds[k].rings.length*300+650,N(x.score,0)),
timeSec:min(3600,max(legIds[k].par*.22,N(x.timeSec,0))),
ringsPct:min(100,max(0,N(x.ringsPct,0)))}))});
var perCat={},routes=Object.create(null);for(var a=288;a--;)routes[routeId(a/24|0,a%24)]=1;
m.points=0;
var regs=Object.create(null),acs=Object.create(null);REGIONS.forEach(r=>regs[slug(r[0])]=1);
root.AP_DATA.aircraft.forEach(x=>acs[x.id]=1);
K(m.earned).forEach(k=>{var cat=MC.find(c=>k.startsWith(c.id+':')),sf=cat?k.slice(cat.id.length+1):'',pt=sf.split(':'),
okM=cat&&(cat.id[0]=='r'?routes[sf]:cat.id=='weather-region'?wr[sf]:
cat.id=='weather-aircraft'?wxs[pt[0]]&&acs[pt[1]]:
cat.id=='tilt-region'?tr[sf]:cat.id=='aircraft-region'?acs[pt[0]]&&regs[pt[1]]:
flds[pt[0]]&&['depart','arrive','perfect'].includes(pt[1]));
if(!m.earned[k]||!okM||k.length>72||
(perCat[cat.id]=(perCat[cat.id]||0)+1)>cat.count)
delete m.earned[k];else{m.earned[k]=1;m.points+=cat.pointsEach}});
K(q.achievements).forEach(k=>{if(!AC.some(a=>a.id===k))delete q.achievements[k];else q.achievements[k]=1});
K(q.missionsDone).forEach(k=>{if(!q.missionsDone[k]||
!/^ch(0[1-9]|1[0-2])-m[1-6]$/.test(k))delete q.missionsDone[k];else q.missionsDone[k]=1});
m.count=min(MT,K(m.earned).length);
q.stats.medals=m.count;
q.stats.routes=K(m.earned).filter(k=>k.startsWith('route-postmark:')).length;
q.stats.chapters=campaignProgress(campaign('aurora'),q.missionsDone,0)
.chapters.filter(c=>c.complete).length;
return q},
records=()=>{var b=createBoard('aurora'),ch={},n=0;
W.legs.forEach(l=>seededRivals(b,l.id,l.par,l.rings.length).forEach(r=>{n++;
var c=ch[l.region];if(!c||r.timeSec<l.par*c.r)ch[l.region]={pilot:r.pilot,r:r.timeSec/l.par}}));
return{ghosts:n,champions:ch}},
validate=()=>{var camp=campaign('v'),seen={},dup=0,rec=createRecorder(routeId(0,0),10),i,g,rc=records(),
cal=root.AP_DATA?root.AP_DATA.seasonalCalendar():[],jan=0,jul=0;
camp.chapters.forEach(ch=>ch.missions.forEach(m=>m.routes.forEach(r=>{if(seen[r])dup++;seen[r]=1})));
for(i=0;i<=20;i++)recordSample(rec,i/10,{x:i*80,y:500+i,z:i*30,heading:350+i,speed:80,rings:i>>2});
for(i=1;i<=28;i++){jan+=stormSchedule('v','2026-01-'+pad2(i)).length;
jul+=stormSchedule('v','2026-07-'+pad2(i)).length}
g=decodeGhost(encodeGhost(finishGhost(rec)));
var wr=W.legs.map(l=>windReadout(l.wind)),
driftLegs=wr.filter(x=>x.level!=='calm').length,
strongLegs=wr.filter(x=>x.warning).length,wT=windReadout({dir:270,kt:20},0);
var checks=[['campaign',camp.totals.routes===288&&camp.totals.legs===2880&&
camp.chapters.every(ch=>ch.missions.every(m=>m.rewardCredits>0&&m.rewardXp>0))],['routes',!dup&&K(seen).length===288],['medals',MT===1121],['determ',J(dailyContracts('2026-12-19'))===J(dailyContracts('2026-12-19'))],['weather=flown',J(WEATHER)===J(W.weatherKinds)],['ghost',g.samples.length===21&&ghostAt(g,1).x===800],['ranks/upg',RANKS[11].medals===1121&&UG.length===8],['seasons',cal.length===48&&cal.slice(0,12).every((x,j)=>x.auroraPct>cal[j+24].auroraPct)&&jan>jul],['records',rc.ghosts===23040&&K(rc.champions).length===12],['wind',wT.crossKt===20&&/CRAB LEFT/.test(wT.warning)&&windReadout({dir:90,kt:20},0).crossKt===-20&&windReadout({dir:0,kt:20},0).headKt===20&&driftLegs>strongLegs&&strongLegs>0]].map(c=>({name:c[0],ok:!!c[1]}));
return{ok:checks.every(c=>c.ok),checks,counts:{regions:12,routes:288,legs:2880,medals:MT,chapters:12,missions:72,achievements:AC.length,ranks:12,seasonalForecasts:cal.length*16,winterStorms:jan,summerStorms:jul,ghostTimes:rc.ghosts,driftLegs,strongDriftLegs:strongLegs}}}
root.AP_SYSTEMS={REGIONS,WEATHER,campaign,campaignProgress,
dailyContracts,contractVerdict,dailyPaid,loadDaily,MEDAL_CATEGORIES:MC,MEDAL_TOTAL:MT,createMedalLedger,awardMedal,medalProgress,nextMedal,RANKS,rankFor,xpForFlight,createRecorder,recordSample,finishGhost,encodeGhost,decodeGhost,ghostAt,createBoard,seededRivals,submitScore,evaluateAchievements,chatter,tierOf,stormSchedule,stormAt,windReadout,UPGRADES:UG,createWallet,earn,spend,flightPayout,buyUpgrade,applyUpgrades,createProfile,serializeProfile,deserializeProfile,records,validate}
})();
