/* data: aircraft/weather/medals/sims. */
(()=>{'use strict';
var root=typeof window!=='undefined'?window:globalThis,
{abs,ceil,exp,floor,imul,max,min,pow,round,sqrt}=Math,
WORLD={regions:12,airfields:48,routesPerRegion:24,legsPerRoute:10,routes:288,legs:2880},
hashSeed=seed=>{var s=String(seed==null?'aurora-post':seed),h=2166136261>>>0,i;
for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=imul(h,16777619)}return h>>>0},
rng=seed=>{var a=hashSeed(seed);return()=>{a|=0;a=(a+0x6D2B79F5)|0;
var t=imul(a^(a>>>15),1|a);t=(t+imul(t^(t>>>7),61|t))^t;
return((t^(t>>>14))>>>0)/4294967296}},
pickW=(r,w)=>{var total=0,i,x;for(i=0;i<w.length;i++)total+=w[i];x=r()*total;
for(i=0;i<w.length;i++){x-=w[i];if(x<0)return i}return w.length-1},
checksum=s=>('0000000'+hashSeed(s).toString(16)).slice(-8),
r1=x=>round(x*10)/10,r2=x=>round(x*100)/100,
sum=(arr,f)=>arr.reduce((s,x)=>s+(f?f(x):x),0),
zip=(f,rows)=>{f=f.split(' ');return rows.map(row=>{
var o={};f.forEach((k,i)=>o[k]=row[i]);return o})};
var AIRCRAFT=zip('id name maker role seats cargoKg engines engineType powerKw wingspanM lengthM emptyKg mtowKg cruiseKmh maxKmh stallKmh rangeKm ceilingM climbMs turnRateDegS rollRateDegS bankLimitDeg gLimit fuelL burnLph takeoffM landingM hull handling stability priceCredits unlockMedals color desc',[
 ['lumen-moth','Lumen Moth LM-1','Kitehill','Trainer ultralight',2,40,1,'piston',55,9.2,6.1,380,600,145,185,62,620,3800,4.2,18,90,60,4,70,14,220,180,60,8,7,0,0,'#ffd166','School plane: slow, forgiving, honest.'],
 ['thicket-runner','Thicket Runner TR-2','Halvern Works','Bush plane',4,320,1,'piston',160,11,7.4,820,1450,175,215,68,890,4200,5.5,16,75,65,4.5,180,32,160,140,75,8,8,450,12,'#8ac926','Big tyres/flaps; lands on gravel and ice.'],
 ['posthorn','Posthorn PH-3','Ostara Aviation','Mail biplane',2,450,1,'radial piston',240,10.5,7.8,950,1600,195,245,78,980,5000,6,20,110,75,5.5,260,48,240,210,70,9,6,900,30,'#ef476f','Two-wing carrier that rolls to show off.'],
 ['skerry-skimmer','Skerry Skimmer SS-4','Brineworks','Seaplane',6,500,1,'piston',300,13,9.6,1500,2400,210,255,82,1200,4500,5,14,60,55,4,340,55,380,320,85,6,9,1600,55,'#118ab2','Boat hull, postman heart; fjords are runways.'],
 ['veilglider','Veilglider VG-5','Solenne','Motor glider',2,80,1,'piston',60,18,7.2,420,650,155,210,55,1400,6500,3.5,12,45,50,4,90,9,300,260,55,7,10,1400,70,'#cdb4db','Sips fuel, rides ridge lift all night.'],
 ['twin-harrow','Twin Harrow TH-6','Halvern Works','Light twin',6,650,2,'piston',360,13.5,9.8,1750,2850,285,335,95,1650,7000,7,15,80,60,4.5,520,78,480,430,80,7,8,3200,110,'#f4a261','Mail arrives even if one engine sulks.'],
 ['fjord-runner','Fjord Runner FR-7','Driftline','Turboprop commuter',19,1400,2,'turboprop',1100,19,15.5,4200,6800,365,420,105,2100,8000,9,13,65,55,4,1600,240,650,580,90,6,9,6800,170,'#2a9d8f','Workhorse of the twelve regions.'],
 ['night-parcel','Night Parcel NP-8','Emberfall Freight','Cargo turboprop',2,3800,2,'turboprop',1600,22,18,6500,11500,340,395,100,2400,7500,8,11,50,50,3.5,2600,350,780,700,110,5,9,9500,240,'#6d6875','Flying warehouse, no interest in grace.'],
 ['cinder-swift','Cinder Swift CS-9','Vostrel','Light jet',6,600,2,'turbofan',1300,13,12.5,3800,6200,620,720,150,2750,12000,18,17,120,70,5,2400,520,900,820,75,9,7,15000,330,'#e76f51','Urgent letters; rings like thrown coins.'],
 ['aurora-lance','Aurora Lance AL-10','Northlight Atelier','Fast courier jet',2,250,2,'turbofan',2200,11,14,5200,8600,780,920,165,3100,13500,26,22,160,80,7,3400,760,1050,940,70,10,6,24000,450,'#00f5d4','Chases the aurora current itself.'],
 ['vaultwing','Vaultwing Freighter VF-11','Vault & Vine','Heavy freighter',4,18000,4,'turboprop',5600,34,29,21000,38000,430,490,125,4200,9000,10,9,40,45,3,13500,1250,1250,1100,140,4,10,38000,600,'#b08968','A village of post; turns like a cathedral.'],
['ringrider','Ringrider RR-12','Northlight Atelier','Experimental tiltwing',2,180,2,'electric tiltwing',840,12.5,10.5,1900,2900,460,560,70,1800,10000,20,24,180,85,8,900,210,120,110,65,10,8,55000,800,'#fee440','Wing tilts with the current.']]);
var maxCruise=max(...AIRCRAFT.map(a=>a.cruiseKmh)),maxCargo=max(...AIRCRAFT.map(a=>a.cargoKg));
AIRCRAFT.forEach(a=>{a.enduranceH=r2(a.fuelL/a.burnLph);a.fuelPer100Km=r1(a.burnLph/a.cruiseKmh*100);
a.payloadKg=a.mtowKg-a.emptyKg;a.powerLoadingKgKw=r1(a.mtowKg/a.powerKw);
a.wingLoadingKgM=r1(a.mtowKg/a.wingspanM);a.speedRating=round(a.cruiseKmh/maxCruise*100);
a.cargoRating=round(sqrt(a.cargoKg/maxCargo)*100);
a.agilityRating=round((a.turnRateDegS/24+a.rollRateDegS/180)*50);
a.economyRating=max(1,round(100-a.fuelPer100Km*.55));
var ms=min(132,max(68,a.maxKmh/3.6*1.32));a.flownMaxKmh=round(ms*3.6);
a.flownCruiseKmh=round(min(112,max(54,min(a.cruiseKmh/3.6*1.35,ms*.95)))*3.6);
a.speed=a.cruise=a.flownCruiseKmh;a.range=a.rangeKm;a.cargo=a.cargoKg;a.payload=a.payloadKg});
var WEATHER=zip('id name glyph freqPct tempC windKmh gustKmh visibilityKm precipMmH turbulence icing aurora ringStability hazard scoreMult hullDps desc',[
 ['crystal-calm','Crystal Calm','○',8,[-14,-2],[0,8],12,60,0,.05,0,.9,.98,0,1,0,'Still and perfect; rings hang like coins.'],
 ['aurora-clear','Aurora Clear','✦',14,[-18,-6],[5,18],24,50,0,.12,0,1,.95,1,1.1,0,'Strong aurora, tilt easy to read.'],
 ['high-cirrus','High Cirrus','≋',10,[-22,-10],[15,35],42,40,0,.2,.05,.7,.9,1,1.1,0,'Ice-feather clouds, crosswind aloft.'],
 ['sea-breeze','Sea Breeze','≈',9,[-2,8],[12,28],36,35,0,.25,0,.45,.85,2,1.15,0,'Bumps you on final to coastal strips.'],
 ['valley-fog','Valley Fog','☁',6,[-6,2],[0,10],14,1.2,0,.08,.15,.1,.8,5,1.4,0,'Airfield vanishes; rings glow through.'],
 ['drizzle','Cold Drizzle','☂',7,[0,7],[8,22],30,9,1.5,.22,.1,.2,.82,3,1.25,0,'Grey rain; windscreen never clears.'],
 ['rain-shower','Rain Shower','☔',8,[2,11],[15,38],52,6,8,.45,0,.15,.7,5,1.5,.05,'Hard rain cells, hidden downdraughts.'],
 ['thunderstorm','Thunderstorm','⚡',4,[6,16],[25,60],95,4,25,.9,.2,.05,.45,9,2.2,.6,'Lightning; rings swing like lanterns.'],
 ['hail-squall','Hail Squall','❄',2,[-2,6],[30,65],100,3,18,.85,.35,.05,.4,10,2.5,1.2,'Ice shot; hull and pride suffer.'],
 ['snow-flurry','Snow Flurry','✻',6,[-12,-3],[10,30],44,5,3,.35,.25,.35,.72,4,1.4,.02,'Snow streaks, horizon goes soft.'],
 ['blizzard','Blizzard','❆',3,[-24,-12],[45,85],120,.6,12,.8,.5,.02,.35,10,2.5,.4,'Whiteout; directions negotiable.'],
 ['rime-fog','Rime Fog','✧',4,[-16,-7],[4,16],22,1.8,.4,.15,.9,.15,.75,7,1.8,.15,'Fog feathers wings, steals lift.'],
 ['katabatic','Katabatic Wind','➤',6,[-20,-8],[40,80],105,30,0,.65,.05,.6,.55,7,1.8,.1,'Cold air pours off the ice cap.'],
 ['dust-haze','Dust Haze','▒',4,[8,20],[18,42],58,3.5,0,.4,0,.08,.68,5,1.5,.08,'Grit turns noon to dusk.'],
 ['smoke-drift','Smoke Drift','♨',3,[10,24],[6,24],34,2.5,0,.38,0,.05,.65,6,1.6,.05,'Smoke layers valleys, thermals punch.'],
['solar-storm','Solar Storm','☀',6,[-26,-14],[10,30],45,45,0,.3,0,1,.5,6,2,0,'Aurora boils, ring tilt dances.']]);
var weatherWeights=WEATHER.map(w=>w.freqPct),TILT_BANDS=[-40,-30,-20,-10,0,10,20,30,40],
MEDAL_CATEGORIES=zip('id name factors pointsEach basis desc',[
['route-postmark','Route Postmark',[288,1],10,'288 routes × 1 completion','Complete a route.'],
['route-perfect','Route Perfection',[288,1],25,'288 routes × 1 flawless run','Every ring opened.'],
['weather-region','Weather over Regions',[93,1],15,'93 flown weather×region combos present in 2,880 legs (8 flown kinds × 12 regions = 96 possible; 3 absent in flown legs)','Flown weather, each region it occurs in.'],
['weather-aircraft','Weather over Aircraft',[8,12],15,'8 flown kinds × 12 aircraft','Flown weather, each aircraft.'],
['tilt-region','Tilt Bands',[68,1],20,'68 tilt-band×region combos present in 25,057 rings (award key round(tilt/10)*10+region, bands -40°..40° step 10°, ring tilt clamped ±42°)','Each occurring tilt band/region.'],
['aircraft-region','Fleet over Regions',[12,12],12,'12 aircraft × 12 regions','Each aircraft/region.'],
['airfield-stamps','Airfield Stamps',[48,3],8,'48 airfields × 3 stamps (arrive/depart/perfect)','Three stamps everywhere.']]);
MEDAL_CATEGORIES.forEach((c,i)=>{c.count=c.factors[0]*c.factors[1];c.points=c.count*c.pointsEach;
c.tier=['bronze','gold','silver','aurora','gold','silver','bronze'][i]});
var MEDAL_TOTAL=sum(MEDAL_CATEGORIES,c=>c.count),MEDAL_POINTS=sum(MEDAL_CATEGORIES,c=>c.points),
MEDAL_TIERS=[['bronze','Bronze Postmark',.1],['silver','Silver Postmark',.3],
['gold','Gold Postmark',.55],['aurora','Aurora Postmark',.8],['postmaster','Postmaster',1]]
.map(t=>({id:t[0],name:t[1],at:t[2],medals:ceil(t[2]*MEDAL_TOTAL)})),medals=MEDAL_CATEGORIES;
medals.total=MEDAL_TOTAL;medals.pointsTotal=MEDAL_POINTS;medals.categories=MEDAL_CATEGORIES;
medals.tiers=MEDAL_TIERS;medals.tiltBands=TILT_BANDS;
var medalProgress=earned=>{earned=max(0,min(MEDAL_TOTAL,floor(earned||0)));
var tier=null,next=null;MEDAL_TIERS.forEach(t=>{if(earned>=t.medals)tier=t;else if(!next)next=t});
return{earned,total:MEDAL_TOTAL,pct:r1(earned/MEDAL_TOTAL*100),
tier:tier?tier.name:'Unranked',nextTier:next?next.name:null,toNext:next?next.medals-earned:0}},
CARRIERS=zip('id name callsign sharePct',[
['aurora-post','Aurora Post','AURORA',34],['halvern-air','Halvern Air','HALVERN',16],
['brine-line','Brine Line','BRINE',12],['ostara-cargo','Ostara Cargo','OSTARA',11],
['kitehill-charter','Kitehill Charter','KITEHILL',8],['solenne-air','Solenne Air','SOLENNE',8],
['driftline','Driftline','DRIFT',6],['emberfall-freight','Emberfall Freight','EMBER',5]]),
traffic={carriers:CARRIERS,regions:12,airfields:48,slotCapacityPer10Min:2,ringsPerLeg:8,
dayMinutes:1440,peakWindows:[['dawn post rush',360,540,3],['midday',600,900,2],
['aurora night run',1140,1440,3],['quiet hours',0,360,1]]
.map(p=>({name:p[0],fromMin:p[1],toMin:p[2],weight:p[3]}))},
fleetWeights=AIRCRAFT.map(a=>1/(1+a.priceCredits/4000)),fleetSum=sum(fleetWeights);
traffic.fleetMix=AIRCRAFT.map((a,i)=>({aircraft:a.id,sharePct:r1(fleetWeights[i]/fleetSum*100)}));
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
var result={seed,flights:n,totalDistanceKm:round(T.distanceKm),totalHours:r1(T.hours),
avgFlightKm:r1(T.distanceKm/n),avgFlightMin:r1(T.hours*60/n),avgGroundKmh:round(T.distanceKm/T.hours),
totalFuelL:round(T.fuelL),fuelPerFlightL:r1(T.fuelL/n),passengers:T.passengers,cargoKg:T.cargoKg,
onTimePct:r1(T.onTime/n*100),avgDelayMin:r1(T.delayMin/n),heldFlights:T.held,
ringsOpened:T.ringsOpened,ringsTried:T.ringsTried,ringOpenPct:r1(T.ringsOpened/T.ringsTried*100),
totalScore:T.score,avgScore:round(T.score/n),hullWearTotal:r1(T.hullWear),
peakConcurrent:peak,avgConcurrent:r1(area/1440),
busiestAirfield:{index:busiest,movements:departures[busiest]+arrivals[busiest],
departures:departures[busiest],arrivals:arrivals[busiest]},
byAircraft,byRegion,byWeather,byCarrier,departures,arrivals};
result.checks={aircraftSum:sumObj(byAircraft)===n,regionSum:sum(byRegion)===n,
weatherSum:sumObj(byWeather)===n,carrierSum:sumObj(byCarrier)===n,
movementsSum:sum(departures)===n&&sum(arrivals)===n,
peakWithinFlights:peak<=n,ringsWithinTried:T.ringsOpened<=T.ringsTried};
result.checksum=checksum([seed,n,result.totalDistanceKm,result.totalFuelL,result.passengers,
result.cargoKg,result.ringsOpened,result.totalScore,peak,busiest].join('|'));
return result},
transitionRows=WEATHER.map(f=>WEATHER.map(t=>{
var w=t.freqPct*exp(-abs(t.hazard-f.hazard)/3);return f===t?w*2.2:w})),
simulateWeather=(seed,n)=>{n=max(1,floor(n||10000));
var r=rng('weather:'+seed),i,idx=pickW(r,weatherWeights),w,counts={},transitions=0,
stormRun=0,longestStorm=0,s={wind:0,temp:0,vis:0,turb:0,hazard:0,aurora:0,flyable:0,auroraSeen:0};
WEATHER.forEach(x=>counts[x.id]=0);
for(i=0;i<n;i++){if(i>0){var nxt=pickW(r,transitionRows[idx]);
if(nxt!==idx)transitions++;idx=nxt}
w=WEATHER[idx];counts[w.id]++;
s.wind+=w.windKmh[0]+r()*(w.windKmh[1]-w.windKmh[0]);
s.temp+=w.tempC[0]+r()*(w.tempC[1]-w.tempC[0]);
s.vis+=w.visibilityKm;s.turb+=w.turbulence;s.hazard+=w.hazard;s.aurora+=w.aurora;
if(w.hazard<=7)s.flyable++;if(w.aurora>=.6)s.auroraSeen++;
if(w.hazard>=9){stormRun++;if(stormRun>longestStorm)longestStorm=stormRun}else stormRun=0}
var pct={};WEATHER.forEach(x=>pct[x.id]=r1(counts[x.id]/n*100));
var dominant=WEATHER.reduce((m,x)=>counts[x.id]>counts[m.id]?x:m,WEATHER[0]),
result={seed,samples:n,counts,pct,avgWindKmh:r1(s.wind/n),avgTempC:r1(s.temp/n),
avgVisibilityKm:r1(s.vis/n),avgTurbulence:r2(s.turb/n),avgHazard:r2(s.hazard/n),avgAurora:r2(s.aurora/n),
flyablePct:r1(s.flyable/n*100),auroraVisiblePct:r1(s.auroraSeen/n*100),transitions,longestStormRun:longestStorm,
dominant:{id:dominant.id,name:dominant.name,pct:pct[dominant.id]}};
result.checks={countsSum:sum(WEATHER,x=>counts[x.id])===n};
result.checksum=checksum([seed,n,result.avgWindKmh,result.avgTempC,result.flyablePct,
transitions,longestStorm,dominant.id].join('|'));return result};
var SEASONS=[['Deep Winter',-16,1.6],['Thaw Spring',-2,1],['High Summer',14,.35],['Ember Autumn',2,.8]],
seasonalCalendar=()=>{var out=[];
SEASONS.forEach(s=>{for(var ri=0;ri<12;ri++){var tg=s[1]+(ri*5)%9-4,tot=0,T=0,A=0,dom,dp=0;
WEATHER.forEach(w=>{var m=(w.tempC[0]+w.tempC[1])/2,x=w.freqPct*exp(-abs(m-tg)/10)*(1+s[2]*w.aurora);
tot+=x;T+=x*m;if(w.aurora>=.6)A+=x;if(x>dp){dp=x;dom=w}});
out.push({season:s[0],region:ri,avgTempC:r1(T/tot),auroraPct:r1(A/tot*100),dominant:dom.name})}});
return out},
validate=()=>{var ids={},cal=seasonalCalendar(),
checks=[['aircraft count',AIRCRAFT.length===12,'12 aircraft'],
['almanac weather',WEATHER.length===16,'16 almanac kinds'],
['weather freq = 100',sum(WEATHER,w=>w.freqPct)===100,'sum=100'],
['carrier share = 100',sum(CARRIERS,c=>c.sharePct)===100,'sum=100'],
['medal combinations',MEDAL_TOTAL===1121,
MEDAL_CATEGORIES.map(c=>c.basis+' = '+c.count).join('; ')+' → 1121'],
['tilt bands',TILT_BANDS.length===9,'-40°..40° step 10°'],
['world legs',WORLD.legs===2880,'12×24 routes ×10 legs'],
['aircraft stats sane',AIRCRAFT.every(a=>a.stallKmh<a.cruiseKmh&&a.cruiseKmh<a.maxKmh&&
a.emptyKg<a.mtowKg&&a.rangeKm<=a.cruiseKmh*a.fuelL/a.burnLph&&a.unlockMedals<MEDAL_TOTAL),
'stall<cruise<max, range<=endurance'],
['flown starter',AIRCRAFT[0].flownCruiseKmh===196&&AIRCRAFT[0].flownMaxKmh===245,'196/245 km/h'],
['unique ids',AIRCRAFT.concat(WEATHER).every(x=>{if(ids[x.id])return false;ids[x.id]=1;return true}),'ids unique'],
['seasonal calendar',cal.length===48&&cal.slice(0,12).every((x,i)=>
x.auroraPct>cal[i+24].auroraPct&&x.avgTempC<cal[i+24].avgTempC),
'768 weights; winter aurora>summer, colder']]
.map(c=>({name:c[0],ok:!!c[1],detail:c[2]}));
return{ok:checks.every(c=>c.ok),checks}},_alm=null,
almanac=()=>{if(_alm)return _alm;
var world={regions:12,airfields:48,routes:288,legs:2880,source:'contract'};
if(root.AP_WORLD&&typeof root.AP_WORLD.counts==='function'){try{var c=root.AP_WORLD.counts();
if(c&&c.regions)world={regions:c.regions,airfields:c.airfields,routes:c.routes,legs:c.legs,source:'AP_WORLD.counts()'}}catch(e){}}
var best=(key,label)=>{var a=AIRCRAFT.reduce((m,x)=>x[key]>m[key]?x:m,AIRCRAFT[0]);
return{label,aircraft:a.name,value:a[key]}},L=x=>x.toLocaleString('en-US');
var t=simulateTraffic('almanac',4096),w=simulateWeather('almanac',4096);
world.counts=()=>({regions:world.regions,airfields:world.airfields,routes:world.routes,legs:world.legs});
var data={title:'Aurora Post Almanac',world,aircraft:AIRCRAFT,medals,weatherKinds:WEATHER,traffic,
counts:{aircraft:12,weatherKinds:16,
flownWeatherKinds:(root.AP_WORLD||{}).weatherKinds?.length||8,medals:MEDAL_TOTAL,medalPoints:MEDAL_POINTS,
carriers:8,regions:world.regions,airfields:world.airfields,routes:world.routes,legs:world.legs,
seasonalForecasts:768},
summary:{fleet:{count:12,
makers:Object.keys(AIRCRAFT.reduce((s,a)=>{s[a.maker]=1;return s},{})).length,
fastest:best('maxKmh','Fastest (km/h)'),longestRange:best('rangeKm','Longest range (km)'),
heaviest:best('mtowKg','Heaviest MTOW (kg)'),mostCargo:best('cargoKg','Most cargo (kg)'),
highestCeiling:best('ceilingM','Highest ceiling (m)'),
totalPriceCredits:sum(AIRCRAFT,a=>a.priceCredits)},
medals:{total:MEDAL_TOTAL,pointsTotal:MEDAL_POINTS,
categories:MEDAL_CATEGORIES.map(c=>({id:c.id,name:c.name,basis:c.basis,count:c.count,points:c.points})),
tiers:MEDAL_TIERS.map(x=>({name:x.name,medals:x.medals}))},
weather:{kinds:16,
mostCommon:WEATHER.reduce((m,x)=>x.freqPct>m.freqPct?x:m,WEATHER[0]).name,
mostHazardous:WEATHER.filter(x=>x.hazard===10).map(x=>x.name),
simulation:{samples:w.samples,avgWindKmh:w.avgWindKmh,avgTempC:w.avgTempC,flyablePct:w.flyablePct,
auroraVisiblePct:w.auroraVisiblePct,dominant:w.dominant,checksum:w.checksum}},
traffic:{carriers:8,airfields:48,
simulation:{flights:t.flights,totalDistanceKm:t.totalDistanceKm,totalHours:t.totalHours,
passengers:t.passengers,cargoKg:t.cargoKg,onTimePct:t.onTimePct,peakConcurrent:t.peakConcurrent,
ringOpenPct:t.ringOpenPct,busiestAirfield:t.busiestAirfield,checksum:t.checksum}}},
validation:validate()};
var cal=seasonalCalendar(),wA=r1(sum(cal.slice(0,12),x=>x.auroraPct)/12),
sA=r1(sum(cal.slice(24,36),x=>x.auroraPct)/12),rc=root.AP_SYSTEMS.records();
data.entries=['● REC: best run/leg = your ghost · board by score',
L(rc.ghosts)+' seeded rival times (2,880x8) · '+L(rc.certs)+' cert slots',
L(t.flights)+' traffic flights · '+L(t.totalDistanceKm)+' km · '+t.onTimePct+'% on time',
'8 flown/16 almanac weathers · 768 weights · 1,121 medals',
L(w.samples)+' weather samples · flyable '+w.flyablePct+'% · aurora '+wA+'% vs '+sA+'%',
'Fastest: '+data.summary.fleet.fastest.aircraft+' '+data.summary.fleet.fastest.value+' km/h',
'Ring opens only when bank matches current.'];
return _alm=data};
var byId=(list,id)=>list.find(x=>x.id===id)||null;
root.AP_DATA={aircraft:AIRCRAFT,medals,weatherKinds:WEATHER,traffic,seasons:SEASONS,
seasonalCalendar,almanac,simulateTraffic,simulateWeather,world:WORLD,tiltBands:TILT_BANDS,
medalProgress,validate,aircraftById:id=>byId(AIRCRAFT,id),weatherById:id=>byId(WEATHER,id),
pickWeather:r=>WEATHER[pickW(r||Math.random,weatherWeights)],rng}})();
