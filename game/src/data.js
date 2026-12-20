(()=>{var root=typeof window<'u'?window:globalThis,{abs,exp,floor,imul,max,min,pow,round,sqrt}=Math,WORLD={regions:12,airfields:48,routes:288,legs:2880},
hashSeed=seed=>{var s=String(seed==null?'aurora-post':seed),h=2166136261>>>0,i;for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=imul(h,16777619)}return h>>>0},rng=seed=>{var a=hashSeed(seed);return()=>{a|=0;a=(a+0x6D2B79F5)|0;var t=imul(a^(a>>>15),1|a);t=(t+imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}},pickW=(r,w)=>{var total=0,i,x;for(i=0;i<w.length;i++)total+=w[i];x=r()*total;for(i=0;i<w.length;i++){x-=w[i];if(x<0)return i}return w.length-1},checksum=s=>('0000000'+hashSeed(s).toString(16)).slice(-8),r1=x=>round(x*10)/10,r2=x=>round(x*100)/100,sum=(arr,f)=>arr.reduce((s,x)=>s+(f?f(x):x),0),zip=(f,rows)=>rows.map(r=>Object.fromEntries(f.split(' ').map((k,i)=>[k,r[i]])));
var AIRCRAFT=zip('id name seats cargoKg engines powerKw wingspanM lengthM emptyKg mtowKg cruiseKmh maxKmh stallKmh rangeKm ceilingM climbMs bankLimitDeg fuelL burnLph hull handling stability priceCredits unlockMedals color',[
 ['lumen-moth','Lumen Moth LM-1',2,40,1,55,9.2,6.1,380,600,145,185,62,620,3800,4.2,60,70,14,60,8,7,0,0,'#ffd166'],
 ['thicket-runner','Thicket Runner TR-2',4,320,1,160,11,7.4,820,1450,175,215,68,890,4200,5.5,65,180,32,75,8,8,450,12,'#8ac926'],
 ['posthorn','Posthorn PH-3',2,450,1,240,10.5,7.8,950,1600,195,245,78,980,5000,6,75,260,48,70,9,6,900,30,'#ef476f'],
 ['skerry-skimmer','Skerry Skimmer SS-4',6,500,1,300,13,9.6,1500,2400,210,255,82,1200,4500,5,55,340,55,85,6,9,1600,55,'#118ab2'],
 ['veilglider','Veilglider VG-5',2,80,1,60,18,7.2,420,650,155,210,55,1400,6500,3.5,50,90,9,55,7,10,1400,70,'#cdb4db'],
 ['twin-harrow','Twin Harrow TH-6',6,650,2,360,13.5,9.8,1750,2850,285,335,95,1650,7000,7,60,520,78,80,7,8,3200,110,'#f4a261'],
 ['fjord-runner','Fjord Runner FR-7',19,1400,2,1100,19,15.5,4200,6800,365,420,105,2100,8000,9,55,1600,240,90,6,9,6800,170,'#2a9d8f'],
 ['night-parcel','Night Parcel NP-8',2,3800,2,1600,22,18,6500,11500,340,395,100,2400,7500,8,50,2600,350,110,5,9,9500,240,'#6d6875'],
 ['cinder-swift','Cinder Swift CS-9',6,600,2,1300,13,12.5,3800,6200,620,720,150,2750,12000,18,70,2400,520,75,9,7,15000,330,'#e76f51'],
 ['aurora-lance','Aurora Lance AL-10',2,250,2,2200,11,14,5200,8600,780,920,165,3100,13500,26,80,3400,760,70,10,6,24000,450,'#00f5d4'],
 ['vaultwing','Vaultwing Freighter VF-11',4,18000,4,5600,34,29,21000,38000,430,490,125,4200,9000,10,45,13500,1250,140,4,10,38000,600,'#b08968'],
['ringrider','Ringrider RR-12',2,180,2,840,12.5,10.5,1900,2900,460,560,70,1800,10000,20,85,900,210,65,10,8,55000,800,'#fee440']]);
AIRCRAFT.forEach(a=>{var mr=a.maxKmh/3.6*1.32,raw=a.cruiseKmh/3.6*1.35;
a.flownMaxKmh=round(max(68,mr<=118?mr:118+sqrt(mr-118)*2.2)*3.6);
a.flownCruiseKmh=round(min(145,max(54,raw<=112?raw:112+sqrt(raw-112)*1.2))*3.6);
a.flownRangeKm=round(a.flownCruiseKmh*a.fuelL/a.burnLph/20)});
var WEATHER=zip('id name freqPct tempC windKmh visibilityKm turbulence icing aurora ringStability hazard scoreMult hullDps desc',[
 ['crystal-calm','Crystal Calm',8,[-14,-2],[0,8],60,.05,0,.9,.98,0,1,0,'Still.'],
 ['aurora-clear','Aurora Clear',14,[-18,-6],[5,18],50,.12,0,1,.95,1,1.1,0,'Aurora.'],
 ['high-cirrus','High Cirrus',10,[-22,-10],[15,35],40,.2,.05,.7,.9,1,1.1,0,'Crosswind.'],
 ['sea-breeze','Sea Breeze',9,[-2,8],[12,28],35,.25,0,.45,.85,2,1.15,0,'Coastal bumps.'],
 ['valley-fog','Valley Fog',6,[-6,2],[0,10],1.2,.08,.15,.1,.8,5,1.4,0,'Rings glow.'],
 ['drizzle','Cold Drizzle',7,[0,7],[8,22],9,.22,.1,.2,.82,3,1.25,0,'Grey rain.'],
 ['rain-shower','Rain Shower',8,[2,11],[15,38],6,.45,0,.15,.7,5,1.5,.05,'Rain cells.'],
 ['thunderstorm','Thunderstorm',4,[6,16],[25,60],4,.9,.2,.05,.45,9,2.2,.6,'Lightning; rings swing.'],
 ['hail-squall','Hail Squall',2,[-2,6],[30,65],3,.85,.35,.05,.4,10,2.5,1.2,'Ice shot.'],
 ['snow-flurry','Snow Flurry',6,[-12,-3],[10,30],5,.35,.25,.35,.72,4,1.4,.02,'Snow streaks.'],
 ['blizzard','Blizzard',3,[-24,-12],[45,85],.6,.8,.5,.02,.35,10,2.5,.4,'Whiteout.'],
 ['rime-fog','Rime Fog',4,[-16,-7],[4,16],1.8,.15,.9,.15,.75,7,1.8,.15,'Rime wings.'],
 ['katabatic','Katabatic Wind',6,[-20,-8],[40,80],30,.65,.05,.6,.55,7,1.8,.1,'Ice wind.'],
 ['dust-haze','Dust Haze',4,[8,20],[18,42],3.5,.4,0,.08,.68,5,1.5,.08,'Grit dusk.'],
 ['smoke-drift','Smoke Drift',3,[10,24],[6,24],2.5,.38,0,.05,.65,6,1.6,.05,'Smoke.'],
['solar-storm','Solar Storm',6,[-26,-14],[10,30],45,.3,0,1,.5,6,2,0,'Tilt dances.']]);
var weatherWeights=WEATHER.map(w=>w.freqPct),TILT_BANDS=[-40,-30,-20,-10,0,10,20,30,40],
MEDAL_CATEGORIES=zip('id name factors pointsEach desc',[
['route-postmark','Route Postmark',[288,1],10,'Complete a route.'],
['route-perfect','Route Perfection',[288,1],25,'Every ring opened.'],
['weather-region','Weather over Regions',[93,1],15,'Flown weather, each region.'],
['weather-aircraft','Weather over Aircraft',[8,12],15,'Flown weather, each aircraft.'],
['tilt-region','Tilt Bands',[68,1],20,'Each tilt band/region.'],
['aircraft-region','Fleet over Regions',[12,12],12,'Each aircraft/region.'],
['airfield-stamps','Airfield Stamps',[48,3],8,'Three stamps everywhere.']]);
MEDAL_CATEGORIES.forEach((c,i)=>{c.count=c.factors[0]*c.factors[1];c.points=c.count*c.pointsEach;
c.tier=['bronze','gold','silver','aurora','gold','silver','bronze'][i]});
var MEDAL_TOTAL=sum(MEDAL_CATEGORIES,c=>c.count),MEDAL_POINTS=sum(MEDAL_CATEGORIES,c=>c.points),medals=MEDAL_CATEGORIES;
medals.total=MEDAL_TOTAL;
var CARRIERS=zip('id name sharePct',[
['aurora-post','Aurora Post',34],['halvern-air','Halvern Air',16],
['brine-line','Brine Line',12],['ostara-cargo','Ostara Cargo',11],
['kitehill-charter','Kitehill Charter',8],['solenne-air','Solenne Air',8],
['driftline','Driftline',6],['emberfall-freight','Emberfall Freight',5]]),
traffic={carriers:CARRIERS,regions:12,airfields:48,
peakWindows:[['dawn post rush',360,540,3],['midday',600,900,2],
['aurora night run',1140,1440,3],['quiet hours',0,360,1]]
.map(p=>({name:p[0],fromMin:p[1],toMin:p[2],weight:p[3]}))},
fleetWeights=AIRCRAFT.map(a=>1/(1+a.priceCredits/4000));
var simulateTraffic=(seed,n)=>{n=max(1,floor(n||5000));
var r=rng('traffic:'+seed),i,a,w,from,to,byAircraft={},byWeather={},byCarrier={},
byRegion=Array(12).fill(0),departures=Array(48).fill(0),arrivals=Array(48).fill(0),
events=[],slots={},carrierW=CARRIERS.map(c=>c.sharePct),
windowW=traffic.peakWindows.map(p=>p.weight),
T={distanceKm:0,hours:0,fuelL:0,passengers:0,cargoKg:0,delayMin:0,
onTime:0,ringsOpened:0,ringsTried:0,score:0,hullWear:0,held:0};
[[AIRCRAFT,byAircraft],[WEATHER,byWeather],[CARRIERS,byCarrier]]
.forEach(([l,o])=>l.forEach(x=>o[x.id]=0));
for(i=0;i<n;i++){a=AIRCRAFT[pickW(r,fleetWeights)];w=WEATHER[pickW(r,weatherWeights)];
byCarrier[CARRIERS[pickW(r,carrierW)].id]++;
var region=floor(r()*12);from=floor(r()*48);
do{to=floor(r()*48)}while(to===from);
var distKm=60+pow(r(),1.4)*min(a.rangeKm*.85,2600),
headwind=(w.windKmh[0]+r()*(w.windKmh[1]-w.windKmh[0]))*(r()*1.4-.7),
durMin=distKm/max(a.stallKmh*1.15,a.cruiseKmh-headwind)*60+12,
win=traffic.peakWindows[pickW(r,windowW)],
depMin=win.fromMin+r()*(win.toMin-win.fromMin),slotKey=from*144+floor(depMin/10);
slots[slotKey]=(slots[slotKey]||0)+1;
var delay=max(0,slots[slotKey]-2)*6+r()*4+w.hazard*r()*1.5;
if(slots[slotKey]>2)T.held++;
var load=.35+r()*.6,ringsTried=8*(1+floor(r()*3)),
ringsOpened=round(ringsTried*min(.99,(.55+a.handling*.04)*w.ringStability+r()*.08));
byAircraft[a.id]++;byRegion[region]++;byWeather[w.id]++;departures[from]++;arrivals[to]++;
events.push([depMin+delay,1],[depMin+delay+durMin,-1]);
T.distanceKm+=distKm;T.hours+=durMin/60;T.fuelL+=a.burnLph*durMin/60;
T.passengers+=round(a.seats*load);T.cargoKg+=round(a.cargoKg*load);
T.delayMin+=delay;if(delay<=15)T.onTime++;
T.ringsTried+=ringsTried;T.ringsOpened+=ringsOpened;
T.score+=round(ringsOpened*100*w.scoreMult);T.hullWear+=w.hullDps*durMin*.6}
events.sort((x,y)=>x[0]-y[0]||y[1]-x[1]);
var concurrent=0,peak=0,area=0,lastT=events.length?events[0][0]:0,busiest=0,
sumObj=o=>sum(Object.keys(o),k=>o[k]);
events.forEach(e=>{area+=concurrent*(e[0]-lastT);lastT=e[0];
concurrent+=e[1];if(concurrent>peak)peak=concurrent});
for(i=1;i<48;i++)if(departures[i]+arrivals[i]>departures[busiest]+arrivals[busiest])busiest=i;
return{seed,flights:n,totalDistanceKm:round(T.distanceKm),totalHours:r1(T.hours),
totalFuelL:round(T.fuelL),passengers:T.passengers,cargoKg:T.cargoKg,
onTimePct:r1(T.onTime/n*100),heldFlights:T.held,
ringsOpened:T.ringsOpened,ringsTried:T.ringsTried,
peakConcurrent:peak,avgConcurrent:r1(area/1440),
busiestAirfield:busiest,byAircraft,byRegion,byWeather,byCarrier,
checks:{sums:sumObj(byAircraft)===n&&sum(byRegion)===n&&sumObj(byWeather)===n&&sumObj(byCarrier)===n,
peakWithinFlights:peak<=n}}},
transitionRows=WEATHER.map(f=>WEATHER.map(t=>{
var w=t.freqPct*exp(-abs(t.hazard-f.hazard)/3);return f===t?w*2.2:w})),
simulateWeather=(seed,n)=>{n=max(1,floor(n||10000));var r=rng('weather:'+seed),i,idx=pickW(r,weatherWeights),w,counts={},transitions=0,stormRun=0,longestStorm=0,s={wind:0,temp:0,vis:0,turb:0,hazard:0,aurora:0,flyable:0,auroraSeen:0};WEATHER.forEach(x=>counts[x.id]=0);for(i=0;i<n;i++){if(i>0){var nxt=pickW(r,transitionRows[idx]);if(nxt!==idx)transitions++;idx=nxt}w=WEATHER[idx];counts[w.id]++;s.wind+=w.windKmh[0]+r()*(w.windKmh[1]-w.windKmh[0]);s.temp+=w.tempC[0]+r()*(w.tempC[1]-w.tempC[0]);s.vis+=w.visibilityKm;s.turb+=w.turbulence;s.hazard+=w.hazard;s.aurora+=w.aurora;if(w.hazard<=7)s.flyable++;if(w.aurora>=.6)s.auroraSeen++;if(w.hazard>=9){stormRun++;if(stormRun>longestStorm)longestStorm=stormRun}else stormRun=0}var pct={};WEATHER.forEach(x=>pct[x.id]=r1(counts[x.id]/n*100));return{seed,samples:n,counts,pct,avgWindKmh:r1(s.wind/n),avgTempC:r1(s.temp/n),flyablePct:r1(s.flyable/n*100),transitions,longestStormRun:longestStorm,checks:{countsSum:sum(WEATHER,x=>counts[x.id])===n}}};
var SEASONS=[['Deep Winter',-16,1.6],['Thaw Spring',-2,1],['High Summer',14,.35],['Ember Autumn',2,.8]],seasonalCalendar=()=>{var out=[];SEASONS.forEach(s=>{for(var ri=0;ri<12;ri++){var tg=s[1]+(ri*5)%9-4,tot=0,T=0,A=0,dom,dp=0;WEATHER.forEach(w=>{var m=(w.tempC[0]+w.tempC[1])/2,x=w.freqPct*exp(-abs(m-tg)/10)*(1+s[2]*w.aurora);tot+=x;T+=x*m;if(w.aurora>=.6)A+=x;if(x>dp){dp=x;dom=w}});out.push({season:s[0],region:ri,avgTempC:r1(T/tot),auroraPct:r1(A/tot*100),dominant:dom.name})}});return out},
validate=()=>{var ids={},checks=[AIRCRAFT.length===12,WEATHER.length===16,sum(WEATHER,w=>w.freqPct)===100,sum(CARRIERS,c=>c.sharePct)===100,MEDAL_TOTAL===1121,WORLD.legs===2880,AIRCRAFT.every(a=>a.stallKmh<a.cruiseKmh&&a.cruiseKmh<a.maxKmh&&a.emptyKg<a.mtowKg&&a.unlockMedals<MEDAL_TOTAL),AIRCRAFT.concat(WEATHER).every(x=>!ids[x.id]&&(ids[x.id]=1))];return{ok:checks.every(Boolean),checks}},_alm=null,
almanac=()=>{if(_alm)return _alm;var world={regions:12,airfields:48,routes:288,legs:2880};try{var c=root.AP_WORLD.counts();if(c.regions)world=c}catch(e){}var best=k=>AIRCRAFT.reduce((m,x)=>x[k]>m[k]?x:m,AIRCRAFT[0]),L=x=>x.toLocaleString('en-US'),t=simulateTraffic('almanac',4096),w=simulateWeather('almanac',4096),fast=best('maxKmh');var data={aircraft:AIRCRAFT,medals,weatherKinds:WEATHER,traffic,counts:{aircraft:12,weatherKinds:16,flownWeatherKinds:8,medals:MEDAL_TOTAL,medalPoints:MEDAL_POINTS,carriers:8,regions:world.regions,airfields:world.airfields,routes:world.routes,legs:world.legs,seasonalForecasts:768}};var cal=seasonalCalendar(),wA=r1(sum(cal.slice(0,12),x=>x.auroraPct)/12),sA=r1(sum(cal.slice(24,36),x=>x.auroraPct)/12),rc=root.AP_SYSTEMS.records();data.entries=['● REC: best run/leg = your ghost · board by score',L(rc.ghosts)+' seeded rival times (2,880x8) · 12 region champions',L(t.flights)+' traffic flights · '+L(t.totalDistanceKm)+' km · '+t.onTimePct+'% on time · peak '+t.peakConcurrent+' airborne · '+t.heldFlights+' held','8 flown/16 almanac weathers · 768 weights · 1,121 medals',L(w.samples)+' weather samples · flyable '+w.flyablePct+'% · aurora '+wA+'% vs '+sA+'%','Fastest: '+fast.name+' '+fast.flownMaxKmh+' km/h','Ring opens only when bank matches current.'];return _alm=data};
var byId=(list,id)=>list.find(x=>x.id===id)||null;
root.AP_DATA={aircraft:AIRCRAFT,medals,weatherKinds:WEATHER,seasonalCalendar,almanac,simulateTraffic,simulateWeather,world:WORLD,validate,aircraftById:id=>byId(AIRCRAFT,id)}})();
