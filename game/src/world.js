/* world: seeded tilted-ring routes. */
(function(){
'use strict';
var root=typeof window<'u'?window:globalThis,
{round:rd,imul:im,abs:ab,sin:sn,floor:fl,max:mx,sqrt:sq,cos,PI,min,atan2:a2}=Math,DEG=PI/180,
cl=(v,lo,hi)=>v<lo?lo:v>hi?hi:v,r1=v=>rd(v*10)/10,
p2=n=>(n<10?'0':'')+n,sl=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-'),
hv=deg=>{var r=deg*DEG;return{x:sn(r),z:cos(r)}},
bo=(dx,dz)=>(a2(dx,dz)/DEG+360)%360;
function hs(str){
var h=1779033703^str.length,i;
for(i=0;i<str.length;i++){
h=im(h^str.charCodeAt(i),3432918353);h=(h<<13)|(h>>>19)
}
h=im(h^(h>>>16),2246822507);h=im(h^(h>>>13),3266489909);
return(h^(h>>>16))>>>0
}
function mr(sd){
var a=(typeof sd=='number'?sd>>>0:hs(String(sd)))||1;
function next(){
a=(a+0x6D2B79F5)>>>0;
var t=im(a^(a>>>15),a|1);t^=t+im(t^(t>>>7),t|61);
return((t^(t>>>14))>>>0)/4294967296
}
return{next,
range:(lo,hi)=>lo+next()*(hi-lo),
int:(lo,hi)=>lo+fl(next()*(hi-lo+1)),
pick:arr=>arr[fl(next()*arr.length)],
chance:p=>next()<p,
shuffle(arr){
for(var i=arr.length-1;i>0;i--){
var j=fl(next()*(i+1)),t=arr[i];arr[i]=arr[j];arr[j]=t
}
return arr
},
weighted(w){
var total=0,i,roll;
for(i=0;i<w.length;i++) total+=w[i];
roll=next()*total;
for(i=0;i<w.length;i++){roll-=w[i];if(roll<=0) return i}
return w.length-1
},
sample(arr,n){
var idx=arr.map((_,i)=>i);this.shuffle(idx);
return idx.slice(0,min(n,arr.length)).sort((x,y)=>x-y)
.map(i=>arr[i])
}
}
}
var sr=(sd,tag)=>mr(hs(String(sd)+':'+tag));
function la(ix,iz,sd){
var h=im(ix,374761393)^im(iz,668265263)^sd;
h=im(h^(h>>>13),1274126177);
return((h^(h>>>16))>>>0)/4294967295
}
var sm=t=>t*t*(3-2*t);
function vn(x,z,sd){
var ix=fl(x),iz=fl(z),fx=x-ix,fz=z-iz;
var a=la(ix,iz,sd),b=la(ix+1,iz,sd);
var c=la(ix,iz+1,sd),d=la(ix+1,iz+1,sd),u=sm(fx),v=sm(fz);
return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v
}
function fbm(x,z,sd,oct){
var sum=0,amp=.5,norm=0,i;
for(i=0;i<oct;i++){
sum+=amp*vn(x,z,sd+i*1013904223);
norm+=amp;amp*=.5;x*=2.03;z*=1.97
}
return sum/norm
}
var WK=['clear','fair','overcast','rain','snow','fog','storm','aurora'],WX={};
[['clear','Clear',45,.04,0,0,1,2800,3600],
['fair','Fair',32,.12,0,0,1.02,2000,2800],
['overcast','Overcast',18,.18,.1,.1,1.05,900,1500],
['rain','Rain',9,.3,.7,0,1.08,500,900],
['snow','Snow',6,.28,.8,.35,1.1,400,800],
['fog','Fog',2.2,.1,.2,.15,1.15,90,260],
['storm','Storm',5,.85,1,.25,1.18,300,600],
['aurora','Aurora surge',38,.15,0,0,1.22,2600,3400]
].forEach(w=>WX[w[0]]={label:w[1],visKm:w[2],turbulence:w[3],precip:w[4],
icing:w[5],ringFactor:w[6],cloudBase:[w[7],w[8]]});
var DF=[
 ['Vesperine Tundra','tundra','subpolar',180,260,.15,.10,30000,-20,-14,315,14,-6,'packed gravel',[18,22,20,6,18,10,3,3],['#8fa3a8','#7ef0c9','#16283d'],['whiteout drift','caribou on strip','frost heave'],'Fly when light leans.'],
 ['Kallovar Fjords','fjord coast','maritime',60,780,.75,0,22000,0,10,250,18,3,'shore gravel',[10,18,24,22,8,12,5,1],['#4d6b74','#ffd479','#101f2e'],['fjord downdraft','sea fog bank','gull flock'],'Letters cross cold water.'],
 ['Emberglass Wastes','volcanic ash','arid hot',420,520,.45,.50,26000,-40,22,120,12,27,'black cinders',[42,28,10,3,0,4,9,4],['#5a4638','#ff9a5c','#241a20'],['ash plume','hard thermals','heat mirage'],'The glass remembers fire.'],
 ['Threnody Pines','taiga','boreal',240,380,.30,.05,28000,-10,-8,290,11,-2,'grass/gravel',[14,24,22,10,16,10,2,2],['#33513f','#a8e6a1','#12241c'],['rime icing','moose on strip','low cloud deck'],'Pines keep the timetable.'],
 ['Salvaris Flats','salt pan','desert',90,70,0,.35,34000,-30,6,80,16,24,'hard salt',[48,26,8,2,0,3,10,3],['#d8cfb8','#ffb35c','#2b2135'],['dust devil','salt glare','soft salt crust'],'White ground, honest wind.'],
 ['Mirelle Delta','marsh delta','humid',25,90,.05,0,24000,2,-20,190,9,15,'raised planks',[12,22,24,20,2,16,3,1],['#4a6741','#c9f27e','#14261f'],['dawn bird flock','standing water','reed fog'],'The river signs parcels.'],
 ['Cryovane Glacier','ice cap','polar',900,640,.55,.20,32000,-60,-26,340,22,-18,'blue ice',[16,18,18,2,24,8,8,6],['#bcd6e2','#8ef2ff','#0b1a2e'],['katabatic gust','crevasse glare','whiteout'],'Cold is just slow light.'],
 ['Veldmere Steppe','steppe','continental',520,300,.10,.20,30000,-25,14,270,17,11,'short grass',[26,30,16,8,6,5,7,2],['#9a8f5a','#ffe08a','#1d2438'],['crosswind shear','dust wall','wild horses'],'Grass bends, post arrives.'],
 ['Serrin Archipelago','island chain','oceanic',40,420,.50,0,20000,0,18,230,20,9,'crushed shell',[10,20,22,20,4,12,10,2],['#3e6b6e','#7ee8d8','#0e2233'],['sea spray','gull flock','short strip'],'Islands are stamps waiting.'],
 ['Cindermere Canyon','canyon','arid high',760,860,.85,.15,21000,-50,-16,160,13,19,'red gravel',[40,30,12,6,2,3,5,2],['#8a5a44','#ffc46b','#261826'],['rotor turbulence','rockfall','thermal sink'],'Canyon reads mail first.'],
 ['Lumenlake Basin','lake country','boreal wet',210,340,.25,0,25000,150,4,300,10,4,'gravel',[16,24,22,12,12,10,2,2],['#46655e','#b8f2c9','#122636'],['lake fog','loon flock','rime icing'],'Thousand mirrors, one route.'],
 ['Nocturne Highlands','high moor','alpine',980,920,.80,.05,23000,-35,26,320,19,-4,'stone slabs',[12,20,22,10,18,10,4,4],['#5d5a72','#c9a8ff','#141126'],['mountain wave','rime icing','sudden fog'],'Night sorts the mail.']
].map(d=>({name:d[0],biome:d[1],climate:d[2],base:d[3],relief:d[4],ridge:d[5],
dune:d[6],scale:d[7],water:d[8],tiltBias:d[9],windDir:d[10],windKt:d[11],
temp:d[12],surface:d[13],wx:d[14],palette:d[15],hazards:d[16],motto:d[17]}));
var SV=['fuel','hangar','repair shop','mail depot','weather station',
'beacon','lodging','cargo crane','de-icing rig','radio room'],
CG=['letters','medicine','film reels','seed grain','machine parts',
'newspapers','serum vials','survey maps','lamp oil','school books'],
NO=['Al','Bel','Cor','Dal','El','Fen','Gal','Hal','Kel','Lor',
'Mar','Nel','Pel','Rin','Sel','Tal','Vel','Wil','Yar','Zel'],
NC=['brook','crest','dale','fell','gard','haven','holm','kirk',
'mere','ness','port','reach','shaw','stead','wick','wyn'],
FS=['Field','Strip','Landing','Post','Haven','Aerodrome'],
RW=['Aurora','Lantern','Post','Meridian','Comet','Solstice'],
RK=['Circuit','Run','Loop','Line'],
RR=46000,GX=98000,GZ=92000,PC=100;
function rh(rg,x,z){
var d=rg.def,s=rg.terrainSeed,nx=x/d.scale,nz=z/d.scale;
var ro=fbm(nx,nz,s,4);
var rn=1-ab(2*fbm(nx*.7+13.1,nz*.7-7.3,s^0x9e3779b9,3)-1);
var du=sn((x*.62+z*.78)/(d.scale*.16)+ro*5);
var h=d.base+(ro-.5)*d.relief*1.1
+d.ridge*d.relief*.85*rn*rn+d.dune*d.relief*.22*du;
var dx=x-rg.center.x,dz=z-rg.center.z;
var eg=cl((sq(dx*dx+dz*dz)-RR*.82)/(RR*.55),0,1);
var rim=d.water>-15?d.water-28:d.base*.45;
return cl(h+(rim-h)*sm(eg),-80,2800)
}
function mh(rg,pads){
return function(x,z){
var h=rh(rg,x,z),i,dx,dz,dist;
for(i=0;i<pads.length;i++){
dx=x-pads[i].x;dz=z-pads[i].z;dist=sq(dx*dx+dz*dz);
if(dist<1500) h+=(pads[i].elevation-h)*sm(cl((1500-dist)/1150,0,1))
}
return h
}
}
function at(rg,x,z){
var p=rg.auroraPhase;
return cl(rg.def.tiltBias+12*sn(x/1500+p)
+8*cos(z/1200-p*1.7)+5*sn((x+z)/700+p*.6),-40,40)
}
function pn(g){
var nm=g.pick(NO)+g.pick(['a','e','i','o','u']);
if(g.chance(.5)) nm+=g.pick(['l','r','n','s','v','th'])+g.pick(['a','e','i','o']);
return nm+(g.chance(.75)?g.pick(NC):g.pick(['n','r','s','th','lm']))
}
function acd(g,pl,rg,used){
var base=(rg.name[0]+pl.replace(/[^A-Za-z]/g,'').toUpperCase()).slice(0,4);
while(base.length<4) base+='X';
var cd=base,gd=0;
while(used[cd]&&gd++<60) cd=base.slice(0,3)+String.fromCharCode(65+g.int(0,25));
used[cd]=!0;
return cd
}
function ba(rg,sd,un,uc){
var g=sr(sd,'fields:'+rg.id),fd=[],pads=[],sa=g.range(0,360),k,d=rg.def;
for(k=0;k<4;k++){
var ang=(sa+k*90+g.range(-20,20))*DEG,dist=g.range(5100,9900);
var x=rd(rg.center.x+sn(ang)*dist);
var z=rd(rg.center.z+cos(ang)*dist);
var pl=pn(g),gd=0;
while(un[pl]&&gd++<80) pl=pn(g);
un[pl]=!0;var cd=acd(g,pl,rg,uc);
var ti=k===0?'hub':(k===3?'strip':'field');
var el=rd(mx(rh(rg,x,z),d.water+16,10));
pads.push({x,z,elevation:el});
var rwy=((rd((d.windDir+g.range(-25,25))/10)*10)%360+360)%360;
var sv=g.sample(SV,ti==='hub'?9:ti==='field'?6:3);
if(sv.indexOf('mail depot')<0) sv.push('mail depot');
if(ti!=='strip'&&sv.indexOf('fuel')<0) sv.push('fuel');
fd.push({
id:rg.id+'-'+cd.toLowerCase(),code:cd,place:pl,
name:pl+' '+g.pick(FS),region:rg.id,tier:ti,
x,z,y:el,elevation:el,
runway:{heading:rwy,width:ti==='hub'?30:22,surface:d.surface,
length:ti==='hub'?g.int(1150,1500):ti==='field'?g.int(800,1150):g.int(520,800),
designation:p2(rd(rwy/10)%36||36)+'/'+p2((rd(rwy/10)+18)%36||36)},
services:sv,hazards:g.sample(d.hazards,g.int(1,2)),
population:ti==='hub'?g.int(900,4200):ti==='field'?g.int(180,900):g.int(25,180),
towerFreq:rd((118+g.int(0,72)*.25)*100)/100,
mailPerDay:ti==='hub'?g.int(140,420):g.int(15,140)
})
}
rg.terrainHeight=mh(rg,pads);
rg.airfieldIds=fd.map(f=>f.id);rg.capital=fd[0].id;
return fd
}
function bl(rg,rt,index,from,to,g){
var d=rg.def,dx=to.x-from.x,dz=to.z-from.z;
var len=sq(dx*dx+dz*dz),hd=bo(dx,dz);
var pp=hv(hd+90),bow=g.range(-.2,.2)*len;
var ct={x:(from.x+to.x)/2+pp.x*bow,z:(from.z+to.z)/2+pp.z*bow};
function pa(t){
var u=1-t;
return{x:u*u*from.x+2*u*t*ct.x+t*t*to.x,
z:u*u*from.z+2*u*t*ct.z+t*t*to.z}
}
var pl=0,prev=pa(0),i,p;
for(i=1;i<=24;i++){p=pa(i/24);
pl+=sq((p.x-prev.x)*(p.x-prev.x)+(p.z-prev.z)*(p.z-prev.z));prev=p}
var wk=WK[g.weighted(d.wx)],wx=WX[wk];
var wd=((d.windDir+g.range(-38,38))%360+360)%360;
var wkt=mx(2,d.windKt*g.range(.45,1.65)*(wk==='storm'?1.7:1));
var wms=wkt*.514444,tw=hv(wd+180);
var wv={x:tw.x*wms,z:tw.z*wms},al=hv(hd);
var hw=-(wv.x*al.x+wv.z*al.z);
var cw=wv.x*pp.x+wv.z*pp.z;
var rc=cl(rd(pl/1400),5,13);
var cr=g.range(240,440),rings=[],ts=0,tw2=0,lt=null;
for(i=0;i<rc;i++){
var t=(i+1)/(rc+1);p=pa(t);
var gr=mx(rg.terrainHeight(p.x,p.z),d.water);
var pr=from.elevation+(to.elevation-from.elevation)*t+sn(PI*t)*cr;
var y=rd(cl(mx(pr,gr+160),60,3400));
var tilt=r1(cl(at(rg,p.x,p.z)*(wk==='aurora'?1.15:1),-42,42));
if(lt!==null) tw2+=ab(tilt-lt);
lt=tilt;ts+=ab(tilt);
var ah=pa(min(1,t+.02));
rings.push({x:rd(p.x),y,z:rd(p.z),
r:rd(cl(g.range(48,64)*wx.ringFactor,40,78)),
tilt,tiltRad:rd(tilt*DEG*1e4)/1e4,
heading:rd(bo(ah.x-p.x,ah.z-p.z)),clearance:y-rd(gr)})
}
var par=rd(pl/cl(PC-hw,52,130)
*(1+wx.turbulence*.1+wx.precip*.05)+rc*6
+ab(to.elevation-from.elevation)/9);
var df=cl(rd(1+(ts/rc)/22+tw2/80
+wkt/30+wx.turbulence*1.2+d.ridge*.5),1,5);
var hz=g.sample(d.hazards,g.int(1,2));
if(wx.icing>.2&&hz.indexOf('rime icing')<0) hz.push('rime icing');
if(ab(cw)>7) hz.push('strong crosswind');
return{
id:rt.id+'-l'+p2(index+1),route:rt.id,index,region:rg.id,
from:from.id,to:to.id,fromName:from.name,toName:to.name,
rings,heading:rd(hd),
distance:rd(pl),distanceKm:r1(pl/1000),
wind:{dir:rd(wd),speed:r1(wms),kt:r1(wkt),
gustKt:r1(wkt*g.range(1.25,1.7)),x:r1(wv.x),z:r1(wv.z),
headwind:r1(hw),crosswind:r1(cw)},weather:wk,
weatherDetail:{label:wx.label,visibilityKm:wx.visKm,
turbulence:wx.turbulence,precip:wx.precip,icing:wx.icing,
cloudBase:rd(g.range(wx.cloudBase[0],wx.cloudBase[1])),
tempC:rd(d.temp+g.range(-5,5)-mx(from.elevation,to.elevation)/220)},
par,difficulty:df,hazards:hz,
reward:rd(60+df*45+rc*12+pl/270)
}
}
function cs(g,st){
var ap,sp,v;
for(ap=0;ap<60;ap++){
var stops=[st],vs=[0,0,0,0];
vs[st]=1;
for(sp=1;sp<=9;sp++){
var cur=stops[sp-1],ps=sp>1?stops[sp-2]:-1;
var op=[0,1,2,3].filter(n=>
n!==cur&&n!==ps&&!(sp===9&&n===st));
op=op.map(n=>[vs[n],g.next(),n]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]);
stops.push(op[0]);vs[op[0]]++
}
stops.push(st);var ok=!0;
for(v=0;v<4;v++) if(vs[v]===0) ok=!1;
if(ok) return stops
}
return[0,1,2,3,0,2,1,3,2,1,0].map(n=>(n+st)%4)
}
function br(rg,fd,sd){
var rs=[],r,i;
for(r=0;r<24;r++){
var g=sr(sd,'route:'+rg.id+':'+r);
var rt={id:rg.id+'-'+p2(r+1),
name:rg.name.split(' ')[0]+' '+g.pick(RW)+' '+g.pick(RK)+' '+p2(r+1),
region:rg.id,legs:[],stops:[],cargo:g.pick(CG),
distance:0,par:0,difficulty:1,reward:0};
var st=r%2===0?0:r%4;
var stops=cs(g,st),ds=0;
rt.home=fd[st].id;rt.stops=stops.map(s=>fd[s].id);
for(i=0;i<10;i++){
var l=bl(rg,rt,i,fd[stops[i]],fd[stops[i+1]],g);
rt.legs.push(l);rt.distance+=l.distance;
rt.par+=l.par;rt.reward+=l.reward;ds+=l.difficulty
}
rt.distanceKm=r1(rt.distance/1000);
rt.difficulty=cl(rd(ds/10),1,5);rs.push(rt)
}
rg.routeIds=rs.map(rt=>rt.id);
return rs
}
var RGS=[],AF=[],RTS=[],LGS=[],RM={},FM={},TM={},LM={},DS='AURORA-POST-1';
function generate(sd){
if(sd==null) sd=DS;
RGS.length=AF.length=RTS.length=LGS.length=0;
RM={};FM={};TM={};LM={};
var un={},uc={};
DF.forEach((d,i)=>{
var g=sr(sd,'region:'+i);
var rg={id:sl(d.name),name:d.name,biome:d.biome,motto:d.motto,palette:d.palette,hazards:d.hazards,
tiltBias:d.tiltBias,prevailingWind:{dir:d.windDir,kt:d.windKt},
center:{x:(i%4-1.5)*GX,z:(fl(i/4)-1)*GZ},
radius:RR,def:d,terrainSeed:hs(String(sd)+':terrain:'+i),
auroraPhase:g.range(0,PI*2),airfieldIds:[],routeIds:[],
capital:null,terrainHeight:null};
RGS.push(rg);RM[rg.id]=rg;
var fd=ba(rg,sd,un,uc);
fd.forEach(f=>{AF.push(f);FM[f.id]=f});
br(rg,fd,sd).forEach(rt=>{
RTS.push(rt);TM[rt.id]=rt;
rt.legs.forEach(l=>{LGS.push(l);LM[l.id]=l})
})
});
AP_WORLD.seed=sd;
AP_WORLD.bounds={minX:-1.5*GX-RR,maxX:1.5*GX+RR,
minZ:-GZ-RR,maxZ:GZ+RR};
return AP_WORLD
}
var rv=ref=>ref&&typeof ref=='object'?ref:
typeof ref=='number'?RGS[ref]||null:RM[ref]||null;
function counts(){
var rn=0;LGS.forEach(l=>rn+=l.rings.length);
return{regions:RGS.length,airfields:AF.length,routes:RTS.length,
legs:LGS.length,rings:rn,routesPerRegion:24,
legsPerRoute:10,structure:'12x24 routes x10 legs = 2880 legs',seed:AP_WORLD.seed}
}
function validate(){
var pb=[],se={};
function ck(cond,msg){if(!cond) pb.push(msg)}
ck(RGS.length===12&&AF.length===48,'regions/fields');
ck(RTS.length===288&&LGS.length===2880,'routes/legs');
RGS.forEach(rg=>{
ck(rg.airfieldIds.length===4&&rg.routeIds.length===24,rg.id+' counts');
ck(typeof rg.terrainHeight=='function',rg.id+' terrain')
});
AF.forEach(f=>{
ck(!se[f.id]&&!se['c:'+f.code]&&!se['n:'+f.name],'dup '+f.id);
se[f.id]=se['c:'+f.code]=se['n:'+f.name]=!0;
ck(ab(RM[f.region].terrainHeight(f.x,f.z)-f.elevation)<1,f.id+' pad');
ck(f.runway.heading>=0&&f.runway.heading<360,f.id+' rwy')
});
RTS.forEach(rt=>{
ck(rt.legs.length===10,rt.id+' legs');
ck(rt.stops.length===11&&rt.stops[0]===rt.stops[10],rt.id+' closed');
var vs={};
rt.legs.forEach((l,i)=>{
vs[l.from]=!0;
ck(l.region===rt.region&&l.from!==l.to,l.id+' endpoints');
if(i>0) ck(rt.legs[i-1].to===l.from,l.id+' continuity');
ck(l.rings.length>=5&&l.rings.length<=13,l.id+' rings');
ck(l.distance>0&&l.par>0&&WK.indexOf(l.weather)>=0,l.id+' data');
l.rings.forEach(ri=>{
ck(ab(ri.tilt)<=42&&ri.r>=40&&ri.r<=80,l.id+' ring bounds');
ck(ri.clearance>=100,l.id+' clearance '+ri.clearance)
})
});
ck(Object.keys(vs).length===4,rt.id+' visits all fields')
});
return{ok:pb.length===0,counts:counts(),problems:pb.slice(0,20)}
}
var AP_WORLD={
regions:RGS,airfields:AF,routes:RTS,legs:LGS,
seed:DS,bounds:null,parCruiseMs:PC,
weatherKinds:WK.slice(),generate,counts,validate,
routeById:id=>TM[id]||LM[id]||null,
legById:id=>LM[id]||null,
airfieldById:id=>FM[id]||null,
regionById:id=>rv(id),
regionAt(x,z){
var best=null,bd=Infinity;
RGS.forEach(rg=>{
var dx=x-rg.center.x,dz=z-rg.center.z,d=dx*dx+dz*dz;
if(d<bd){bd=d;best=rg}});
return best
},
terrainHeight(ref,x,z){var r=rv(ref);return r?r.terrainHeight(x,z):0},
heightAt(x,z){var r=AP_WORLD.regionAt(x,z);return r?r.terrainHeight(x,z):0},
auroraTiltAt(ref,x,z){var r=rv(ref);return r?r1(at(r,x,z)):0}
};
root.AP_WORLD=AP_WORLD;
generate(DS)
})();
