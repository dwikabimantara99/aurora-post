//AP_RENDER chase/cockpit/map/almanac/results
(function(){var root=globalThis,A=(s,a)=>'rgba('+s+','+a+')',a5=a=>A('5,22,34',a),a4=a=>A('4,20,32',a),aw=a=>A('255,255,255',a),ak=a=>A('255,243,214',a),am=a=>A('255,61,138',a),C={ink:'#07131f',teal:'#0e4d5c',teal2:'#12707e',aqua:'#2ee6c8',gold:'#ffc94d',gold2:'#ff9d2e',cr:'#fff3d6',mg:'#ff3d8a',magenta2:'#c2187a',red:'#ff4b4b',green:'#52ff8a',mu:'#9fd8d2',g8:A('255,201,77',.85),m9:am(.9),n9:A('82,255,170',.9),w7:aw(.75)},{gold,cr,mg,mu,aqua,green,red,g8,m9,teal2,w7,n9}=C,M=Math,{sin,cos,abs,min,floor,PI,pow,max,hypot:hy}=M,FONT='"Arial Black",Arial,sans-serif',TAU=6.2832,
R=M.round,ST=String,UC=s=>ST(s).toUpperCase(),Z=(g,a,b)=>g.addColorStop(a,b),fr=(c,...a)=>c.fillRect(...a),
w9=(c,s,z)=>{c.font='900 '+s+'px '+FONT;return c.measureText(ST(z)).width},
sc=(s,k,f,i)=>(c,W,H,...a)=>{if(!(W>=1&&H>=1))return;var e=_K[s],K=W+'|'+H+'|'+k(...a)
if(!e||e.k!==K||e.r!==a[i])try{var v=e||c.canvas.cloneNode();if(v.width!==W||v.height!==H){v.width=W;v.height=H}
f(v.getContext('2d'),W,H,...a);v.k=K;v.r=a[i];e=_K[s]=v}catch(x){return f(c,W,H,...a)}
c.drawImage(e,0,0)},_K=[],sky=sc(3,(t,hor,wx,p)=>hor+wx+(p?p[0]:'')+(t*2|0),
(x,W,H,t,...r)=>skyR(x,W,H,(t*2|0)/2,...r)),
clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,
num=(v,d)=>{var n=Number(v);return isFinite(n)?n:d||0},
fmt=n=>{n=num(n,0);return(n<0?'-':'')+ST(R(abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g,',')},
pad=(n,w)=>ST(R(abs(num(n,0)))).padStart(w,'0'),
fTime=sec=>{sec=R(max(0,num(sec,0)));return floor(sec/60)+':'+pad(sec%60,2)},
hash=i=>{var x=sin(i*127.1+311.7)*43758.5453;return x-floor(x)},
bp=c=>c.beginPath(),fs=(c,v)=>c.fillStyle=v,ss=(c,v)=>c.strokeStyle=v,LW=(c,v)=>c.lineWidth=v,SK=c=>c.stroke(),FL=c=>c.fill(),RS=c=>c.restore(),SV=c=>c.save(),MT=(c,x,y)=>c.moveTo(x,y),LT=(c,x,y)=>c.lineTo(x,y),CP=c=>c.closePath(),TR=(c,x,y)=>c.translate(x,y),GA=(c,v)=>c.globalAlpha=v,QT=(c,...a)=>c.quadraticCurveTo(...a),BZ=(c,...a)=>c.bezierCurveTo(...a),GC=(c,v)=>c.globalCompositeOperation=v,RG=(c,...a)=>c.createRadialGradient(...a),EL=(c,x,y,a,b,r)=>c.ellipse(x,y,a,b,r||0,0,TAU),RO=(c,v)=>c.rotate(v),LF='left',RT='right',sl='#5a6a72',AR=(c,x,y,r)=>{bp(c);c.arc(x,y,r,0,TAU)},au=a=>A('255,201,77',a),aq=a=>A('46,230,200',a),ag=a=>A('82,255,170',a),
rr=(c,x,y,w,h,r)=>{r=max(0,min(r,abs(w)/2,abs(h)/2));bp(c);MT(c,x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);CP(c)},txt=(c,s,x,y,size,col,align)=>{c.font='900 '+size+'px '+FONT;fs(c,col);c.textAlign=align||'center';c.textBaseline='middle';c.fillText(ST(s),x,y)},txtS=(c,s,x,y,size,col,align)=>{SV(c);c.shadowColor=A('0,0,0',.75);c.shadowBlur=size*.18;c.shadowOffsetY=size*.06;txt(c,s,x,y,size,col,align);RS(c)},pn=(c,x,y,w,h,r,fill,edge)=>{rr(c,x,y,w,h,r||14);fs(c,fill||a5(.84));FL(c);LW(c,2);ss(c,edge||aq(.55));SK(c)},bar=(c,x,y,w,h,frac,col,back)=>{frac=clamp(num(frac,0),0,1);rr(c,x,y,w,h,h/2);fs(c,back||aw(.16));FL(c);if(frac>.01){rr(c,x,y,max(h,w*frac),h,h/2);fs(c,col);FL(c)}rr(c,x,y,w,h,h/2);LW(c,1.5);ss(c,aw(.35));SK(c)},disc=(c,x,y,r,col)=>{fs(c,col);AR(c,x,y,r);FL(c)},line=(c,x1,y1,x2,y2,col,w)=>{ss(c,col);LW(c,w||2);bp(c);MT(c,x1,y1);LT(c,x2,y2);SK(c)},poly=(c,pts,col,edge,w)=>{bp(c);MT(c,pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)LT(c,pts[i][0],pts[i][1]);CP(c);if(col){fs(c,col);FL(c)}if(edge){LW(c,w||2.5);ss(c,edge);SK(c)}},grad=(c,x0,y0,x1,y1,stops)=>{var g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(s=>Z(g,s[0],s[1]));return g},toDeg=v=>{v=num(v,0);return abs(v)<=3.3?v*180/PI:v},fr01=(v,d)=>v==null?d:clamp((v=num(v,d))>1.5?v/100:v,0,1),capFrac=(v,cap,d)=>v==null?d:(cap=num(cap,0))>0?clamp(num(v,d)/cap,0,1):fr01(v,d),fitSize=(c,str,size,maxW)=>{var w=w9(c,size,str);
return w>0&&maxW>0&&w>maxW?max(14,size*maxW/w):size},
navTxt=(s,sep)=>s.nav?sep+'▲▶◀'[((s.nav.b-s.heading+540)%360)-180>15?1:((s.nav.b-s.heading+540)%360)-180<-15?2:0]+' '+(s.nav.d>=1e3?(s.nav.d/1e3).toFixed(1)+'KM':
R(s.nav.d)+'M')+' @'+pad(s.nav.b,3)+'°':'',
sg=v=>(v>0?'+':'')+R(v)+'°',pc=v=>R(v*100)+'%',both=f=>[-1,1].forEach(f),
tf=(c,s,x,y,z,m,col,al)=>txt(c,s,x,y,fitSize(c,s,z,m),col,al),
nr=s=>'NEXT RING '+min(s.ringIndex+1,s.ringsTotal)+'/'+s.ringsTotal,
rv=s=>s.ringsTotal>0?min(s.ringIndex,s.ringsTotal)+' / '+s.ringsTotal:ST(s.ringIndex),
cp=(c,H,x,w,edge)=>pn(c,x,H*.895,w,H*.088,12,A('4,16,26',.92),edge);
function sView(st){st=st||{};var pos=st.pos||{},leg=st.leg||{},ac=st.aircraft||{},
rings=Array.isArray(st.rings)?st.rings:leg.rings||[],ri=st.ringIndex|0,ring=rings[ri],nav=null,
wind=leg.wind||{},hdg=num(st.heading,0);
if(ring&&pos.x!==void 0){var dx=ring.x-pos.x,dz=ring.z-pos.z;
nav={d:hy(dx,ring.y-pos.y,dz),b:(M.atan2(dx,dz)*180/PI+360)%360}}
if(abs(hdg)<=12.57)hdg*=180/PI;
var rg0=leg.region&&root.AP_WORLD.regionById(leg.region),
pal=rg0?rg0.palette.concat(rg0.def&&rg0.def.water>=0?1:0):['#2a6b63',aqua,'#06222e',0],
td=q=>toDeg(q.tiltRad??q.tilt??0),
cd=st.cell&&pos.x!==void 0?hy(st.cell.x-pos.x,st.cell.z-pos.z):0,
cb=cd?((M.atan2(st.cell.x-pos.x,st.cell.z-pos.z)*180/PI-hdg+540)%360)-180:0,
dest=leg.to?root.AP_WORLD.airfieldById(leg.to):null,
des=dest&&dest.runway?dest.runway.designation.split('/'):[],rwy=des[0];
if(des[1]){var dd=a=>abs(((a-(leg.heading||0))%360+540)%360-180);
if(dd(+des[1]*10)<dd(+des[0]*10))rwy=des[1]}
return{pal,cell:cd?{sev:st.cell.sev||3,r:st.cell.r||1000,d:cd,b:cb}:null,
dy:ring?(ring.y||0)-(pos.y||0):0,
altitude:num(st.altitude,pos.y||0)*3.281,speed:num(st.speed,0)*1.944,
heading:floor(((hdg%360)+360)%360)%360,rwy:rwy||pad((R((leg.heading||0)/10)%36)||36,2),
pitch:toDeg(st.pitch||0),bank:toDeg(st.bank||0),
bankTarget:st.bankTarget==null?null:toDeg(st.bankTarget),vspeed:st.vspeed||0,
throttle:fr01(st.throttle??.65,.65),
tilt:ring?td(ring):toDeg(st.currentTilt||0),ringIndex:ri,
ringsTotal:leg.rings?leg.rings.length:0,score:st.score||0,
hull:capFrac(st.hull??1,ac.hull,1),fuel:capFrac(st.fuel??1,ac.fuelCapacity||ac.fuelL,1),
heat:fr01(st.heat||0,0),time:st.time||0,weather:st.weather||leg.weather||'',
windSpeed:wind.kt||0,windDir:wind.dir||0,aligned:st.ringOpen,
from:leg.fromName||'',to:leg.toName||'',acCol:ac.color,acEng:ac.engines,acSpan:ac.wingspanM,
rpm:st.rpm===void 0?(st.throttle??.65)*.82:st.rpm,
warning:st.warning||'',radio:st.radioMsg||'',nav,twr:dest?dest.towerFreq:0,nextTilt:rings[ri+1]?td(rings[ri+1]):null,
tilts:rings.slice(ri,ri+4).map(td),
cargo:fr01(st.cargo===void 0?1:st.cargo/100,1),rival:st.rival||null,
ringScale:st.ringScale?min(st.ringScale,.24):void 0,
ghostNow:st.ghostNow||null,pos,
stallKt:ac.stallSpeed?ac.stallSpeed*1.944:45,
gLoad:st.loadFactor||1,stalled:!!st.stalled,
sys:'FLAP '+num(st.flap,0).toFixed(1)+' GEAR '+(st.gear>.8?'DOWN':st.gear>.05?'MOVING':'UP')+' TRIM '+(st.trim>0?'+':'')+R(num(st.trim,0)*100)+'% ICE '+R(num(st.ice,0)*100)+'%'+(st.tier?' TIER '+st.tier.tier+'·'+st.tier.score:'')+(st.cell?' CELL S'+st.cell.sev+' '+(st.cell.d/1000).toFixed(1)+'KM':'')+(st.apHdg!=null?' AP HDG '+pad((st.apHdg*57.3+360)%360,3)+'°':'')+(st.apAlt!=null?' AP ALT '+fmt(st.apAlt*3.281)+'FT':'')+(leg.hazards?' ⚠ '+UC(leg.hazards[0]):'')}}
function alignedOf(s){return s.aligned!==void 0?!!s.aligned:
abs(s.bank-s.tilt)<=([17.7,16.2,14.4][s.ringIndex]||11.8)}
function ringOff(s,W){if(!s.nav)return 0
var e=((s.nav.b-s.heading+540)%360)-180
return clamp(M.tan(e*PI/180),-.42,.42)*W*.72}
function wLabel(w){return w?UC(ST(w).replace(/[-_]/g,' ')):''}
function aurora(c,W,H,t,wx){
var bands=[[.05,.045,.16,'46,230,200',.5,.24,0],[.13,.055,.2,'82,255,170',.42,.17,2.1],
[.02,.035,.11,'255,61,138',.34,.31,4.4],[.2,.04,.13,'123,77,255',.26,.13,1.2]]
SV(c);GC(c,'lighter');bands.forEach((bd,b)=>{
function topY(fx){return H*(bd[0]+sin(fx*5.2+t*bd[5]+bd[6])*bd[1]+
sin(fx*11.7-t*bd[5]*.7+bd[6])*bd[1]*.35)}bp(c);for(var i=0;i<=48;i++){var fx=i/48
if(i===0)MT(c,fx*W,topY(fx));else LT(c,fx*W,topY(fx))}for(var j=48;j>=0;j--){var fx2=j/48
LT(c,fx2*W,topY(fx2)+H*bd[2]*(.75+.45*sin(fx2*7.3+bd[6]+t*.2)))}CP(c)
fs(c,grad(c,0,H*bd[0],0,H*(bd[0]+bd[2]+.08),
[[0,A(bd[3],0)],[.25,A(bd[3],bd[4])],
[.75,A(bd[3],bd[4]*.35)],[1,A(bd[3],0)]]));FL(c);LW(c,max(1.5,W*.0016))
for(var k=0;k<(/fair|clear/.test(wx||'')?0:16);k++){var fxr=k/15,xr=fxr*W+sin(t*.4+k)*3,
yr=topY(fxr)+H*.012,len=H*bd[2]*(.55+.6*hash(b*100+k)),
ra=bd[4]*(.25+.5*abs(sin(t*.9+k*.8+bd[6])));ss(c,A(bd[3],(ra*.6).toFixed(3)))
bp(c);MT(c,xr,yr);LT(c,xr+H*.012,yr+len);SK(c)}});RS(c)}
function skyR(c,W,H,t,hor,wx,pal){pal=pal||['#2a6b63','#e65c7a','#06222e'];
var S=wx=='storm',O=S||wx=='overcast'||wx=='fog';
fs(c,grad(c,0,0,0,hor*1.25,[[0,'#1a1440'],[.42,'#b84a6e'],
[.75,'#ff8a5c'],[1,'#ffc46b']]));fr(c,0,0,W,H);for(var i=0;i<(O?0:180);i++){var sx=hash(i*3+1)*W,
sy=pow(hash(i*3+2),1.5)*hor*.92,a=(1-sy/(hor*1.05))*(.45+.55*abs(sin(t*1.7+i*1.3)))
if(a<=.03)continue;disc(c,sx,sy,hash(i*3+3)<.12?2.2:1.25,A('255,246,220',(a*.95).toFixed(3)))}
var sunX=W*.5,sunY=hor*.78,sunR=H*(O?.02:.175),
halo=RG(c,sunX,sunY,sunR*.2,sunX,sunY,sunR*5.2)
Z(halo,0,A('255,190,90',.88));Z(halo,.35,A('255,110,140',.36))
Z(halo,1,A('255,110,140',0));fs(c,halo)
fr(c,sunX-sunR*5.2,sunY-sunR*5.2,sunR*10.4,sunR*10.4)
disc(c,sunX,sunY,sunR,'#ffd98a');disc(c,sunX,sunY,sunR*.72,aw(.85))
aurora(c,W,H,t,wx)
for(var ci=0;ci<(O?30:12);ci++){var cx=((hash(ci*7+5)*1.3+t*.004*(1+hash(ci)))%1.3-.15)*W,
cy=hor*(.34+hash(ci*7+6)*.58+O*.16),cw=W*(.1+hash(ci*7+7)*.17)*(1+O*.7)
fs(c,O?A('10,17,26',.85):cy>hor*.72?A('255,150,130',.34):A('20,70,95',.5));[-.24,0,.24].forEach(o=>{bp(c)
EL(c,cx+o*cw,cy,cw*.19,cw*.07);FL(c)});fs(c,A('255,210,150',.35));bp(c)
EL(c,cx,cy+cw*.05,cw*.42,cw*.045);FL(c)}if(S){fs(c,grad(c,0,0,0,hor,[[0,A('5,9,15',.66)],[1,A('150,170,185',.6)]]));fr(c,0,0,W,hor);ss(c,A('190,220,235',.5));LW(c,1.6);bp(c);for(i=0;i<110;i++){var rx=(hash(i*3.7)+t*.3)%1*W,ry=(hash(i*9.1)+t*.55)%1*H*.66;MT(c,rx,ry);LT(c,rx-8,ry+24)}SK(c);var fl=(t*8|0)%24<2;ss(c,fl?'#f4f9ff':A('230,242,255',.45));LW(c,fl?4:2.5);bp(c);MT(c,W*.7,hor*.16);LT(c,W*.685,hor*.42);LT(c,W*.705,hor*.44);LT(c,W*.675,hor*.74);SK(c);aurora(c,W,H*.72,t,wx)}}function mnts(c,W,baseY,amp,seed,col){
var pts=[];bp(c);MT(c,-W*.02,baseY);for(var i=0;i<=26;i++){var x=i/26*W*1.04-W*.02;
var ridge=abs(sin(i*1.93+seed))*.62+abs(sin(i*.71+seed*2.7))*.38;
pts.push([x,baseY-ridge*amp,ridge]);LT(c,x,baseY-ridge*amp)}
LT(c,W*1.02,baseY);CP(c);fs(c,col);FL(c);fs(c,A('255,240,225',.4));
for(var j=1;j<pts.length-1;j++){if(pts[j][2]<.72)continue;var px=pts[j][0],py=pts[j][1],s=amp*.13;
poly(c,[[px-s,py+s*1.25],[px,py],[px+s,py+s*1.25],[px+s*.35,py+s*.95],
[px,py+s*1.35],[px-s*.4,py+s*.9]],A('255,240,225',.4))}}function city(c,cx,cy,w,h,t,seed){
var glow=RG(c,cx,cy,4,cx,cy,w*.75);
Z(glow,0,A('255,180,80',.34));Z(glow,1,A('255,180,80',0));
fs(c,glow);fr(c,cx-w*.75,cy-h,w*1.5,h*2);for(var i=0;i<44;i++){
var bx=cx+(hash(seed+i*5)-.5)*w,depth=hash(seed+i*5+1);
var by=cy+(depth-.35)*h,bw=w*(.035+hash(seed+i*5+2)*.05)*(.6+depth);
var bh=h*(.16+hash(seed+i*5+3)*.42)*(.55+depth*.7);
fs(c,depth>.55?'#0a2432':'#12384a');fr(c,bx-bw/2,by-bh,bw,bh);
poly(c,[[bx-bw*.58,by-bh],[bx,by-bh-bw*.42],[bx+bw*.58,by-bh]],'#1d4e5e');
for(var wn=0;wn<14;wn++){if(hash(seed+i*31+wn*7)<.35)continue;
fs(c,A('255,205,110',(.55+.4*hash(wn+i)).toFixed(2)));
fr(c,bx-bw/2+2+hash(seed+i*13+wn)*(bw-5),by-bh+3+hash(seed+i*17+wn)*(bh-7),2.6,3.4)}}
fs(c,'#0a2432');fr(c,cx-w*.016,cy-h*.62,w*.032,h*.62);
poly(c,[[cx-w*.03,cy-h*.62],[cx,cy-h*.95],[cx+w*.03,cy-h*.62]],'#0a2432');
disc(c,cx,cy-h*.97,3.4,A('255,75,75',sin(t*2.6)>.35?1:.12))}function runway(c,W,H,hor,hdg,ap,rwy){ap=ap||0;
var vx=W*lerp(.68,.5,ap),vy=hor+H*lerp(.03,-.055,ap),bl=W*lerp(.56,.24,ap),br=W*lerp(.93,.76,ap),by=H*lerp(1.01,.68,ap);
poly(c,[[vx-W*.008,vy],[vx+W*.008,vy],[br,by],[bl,by]],
grad(c,0,vy,0,by,[[0,'#3d6474'],[1,'#16283a']]),ak(.75),2.5);fs(c,cr);
for(var i=0;i<9;i++){var d=pow(i/9,1.55);
fr(c,lerp(vx,(bl+br)/2,d)-lerp(1.5,W*.011*(1+ap),d)/2,lerp(vy+H*.02,by,d),
lerp(1.5,W*.011*(1+ap),d),lerp(2,H*.045*(1+ap/2),d))}for(var k=0;k<6;k++)fr(c,lerp(lerp(bl,vx,.42),lerp(br,vx,.42),k/5)-W*.006,
H*lerp(.93,.56,ap),W*.012,H*lerp(.055,.032,ap));txt(c,'RWY '+(rwy||pad((R(hdg/10)%36)||36,2)),(bl+br)/2-W*.085,H*lerp(.775,.535,ap),H*.04,ak(.92));
for(var e=0;e<=10;e++){var dd=pow(e/10,1.5),ey=lerp(vy,by,dd);
disc(c,lerp(vx-W*.01,bl-W*.006,dd),ey,lerp(1.2,4.2,dd),'#ffe9a8');
disc(c,lerp(vx+W*.01,br+W*.006,dd),ey,lerp(1.2,4.2,dd),'#ffe9a8')}}function river(c,W,H,t,hor){
function path(ws){var pts=[];for(var i=0;i<=24;i++){var d=i/24;pts.push([W*(.5+sin(d*4.6+.6)*.13*d),
hor+pow(d,1.65)*(H-hor)*1.02,W*(.004+pow(d,1.8)*.075)*ws])}bp(c);
pts.forEach((p,i)=>{if(i===0)MT(c,p[0]-p[2],p[1]);else LT(c,p[0]-p[2],p[1])});
for(var j=pts.length-1;j>=0;j--)LT(c,pts[j][0]+pts[j][2],pts[j][1]);CP(c)}
path(1.5);fs(c,A('255,220,160',.2));FL(c);
path(1);fs(c,grad(c,0,hor,0,H,[[0,'#ffc46b'],[.5,'#ff8a5c'],[1,'#12707e']]));FL(c);SV(c);path(1);c.clip();GC(c,'lighter');
for(var i=0;i<56;i++){var d=pow(hash(i*17+2),.8);var y=hor+pow(d,1.65)*(H-hor);
var x=W*(.5+sin(d*4.6+.6)*.13*d)+(hash(i*17+3)-.5)*W*.09*d;var len=W*(.012+d*.07)*(.6+hash(i)*.8);
line(c,x-len/2,y,x+len/2,y,A(['46,230,200','255,201,77','255,61,138'][i%3],(.25+.45*abs(sin(t*2+i))).toFixed(3)),1+d*3.2)}RS(c)}function wxFx(c,W,H,t,wx){
if(wx=='fog'){fs(c,grad(c,0,H*.25,0,H,[[0,A('190,215,220',0)],
[1,A('190,215,220',.45)]]));fr(c,0,0,W,H)}
else if(wx=='rain'||wx=='snow'){var sn=wx=='snow';
ss(c,sn?aw(.8):A('190,220,235',.45));LW(c,sn?2.5:1.4);bp(c);
for(var i=0;i<80;i++){var x=(hash(i*3.7)+t*(sn?.025:.28))%1*W,
y=(hash(i*9.1)+t*(sn?.07:.5))%1*H;MT(c,x,y);
LT(c,x+(sn?2:-7),y+(sn?2:22))}SK(c)}}
function terrain(c,W,H,t,hor,hdg,ap,pal,rwy){
pal=pal||['#2a6b63',aqua,'#06222e'];
mnts(c,W,hor+H*.015,H*.21,1.7+(hdg||0)*.013,pal[0]);
mnts(c,W,hor+H*.045,H*.15,5.2+(hdg||0)*.017,pal[2]);
bp(c);MT(c,0,hor+H*.02);QT(c,W/2,hor-H*.012,W,hor+H*.02);
LT(c,W,H);LT(c,0,H);CP(c);
fs(c,grad(c,0,hor,0,H,[[0,'#ff8a5c'],[.3,pal[0]],[1,pal[2]]]));FL(c);
if(pal[3]){poly(c,[[0,H],[0,hor+H*.18],[W*.38,hor+H*.3],[W*.55,H]],
grad(c,0,hor,0,H,[[0,'#2ec8b8'],[.35,'#12707e'],[1,'#0a3d55']]));
line(c,0,hor+H*.18,W*.38,hor+H*.3,'#e8d3a0',5);
line(c,W*.38,hor+H*.3,W*.55,H,'#e8d3a0',5);
for(var wi=0;wi<26;wi++){var wx2=hash(wi*7+(hdg||0))*W*.45,
wy2=hor+H*(.24+hash(wi*13)*.6);line(c,wx2,wy2,wx2+W*.025,wy2,ak(.35),2)}}
river(c,W,H,t,hor);city(c,W*.155,hor+H*.13,W*.21,H*.17,t,41+(hdg||0));
city(c,W*.845,hor+H*.075,W*.13,H*.1,t,97+(hdg||0));if(hdg!=null&&ap>=0)runway(c,W,H,hor,hdg,ap,rwy);
for(var i=0;i<88;i++){var side=i%2,depth=pow(hash(i*11+3),1.4);
var px=side?W*(.86+hash(i*11+4)*.15):W*(hash(i*11+4)*.15-.01);
var py=hor+H*.05+depth*(H-hor)*.92,ps=H*(.018+depth*.085);
poly(c,[[px,py-ps],[px+ps*.34,py-ps*.35],[px+ps*.16,py-ps*.35],
[px+ps*.42,py],[px-ps*.42,py],[px-ps*.16,py-ps*.35],[px-ps*.34,py-ps*.35]],
depth>.6?pal[2]:pal[0])}}function plane(c,cx,cy,W,H,s,t,g,ky){var u=min(W,H*1.78),span=W*.33*clamp((s.acSpan||14)/14,.72,1.5),ch=H*.10,acc=s.acCol||gold;
SV(c);TR(c,cx,cy+clamp(-s.pitch||0,-14,14)*H*.0016);RO(c,clamp(s.bank||0,-55,55)*PI/180);c.scale(1,ky||1);
both(sgn=>{poly(c,[[sgn*u*.018,-ch*.95],[sgn*span,-ch*.28],[sgn*span*.965,ch*.4],
[sgn*u*.03,ch*.78]],
g?aq(.40):grad(c,0,-ch,sgn*span,ch,[[0,'#1b7f8c'],[.55,'#0f5568'],[1,'#0a3648']]),
'#04141f',5);poly(c,[[sgn*u*.018,-ch*.95],[sgn*span,-ch*.28],[sgn*span*.985,-ch*.1],
[sgn*u*.02,-ch*.68]],g?aqua:acc);poly(c,[[sgn*span*.38,-ch*.55],[sgn*span*.5,-ch*.48],[sgn*span*.5,ch*.5],
[sgn*span*.38,ch*.6]],g?aq(.55):m9);ss(c,A('4,26,38',.55));LW(c,2);
[.42,.62,.8].forEach(f=>{bp(c);MT(c,sgn*span*f,lerp(-ch*.95,-ch*.28,f)+ch*.1);
LT(c,sgn*span*f,lerp(ch*.78,ch*.4,f)-ch*.06);SK(c)});
line(c,sgn*span*.58,ch*.3,sgn*span*.955,ch*.16,A('4,26,38',.55),2);
[[g?aqua:mg,1],[cr,.68],[teal2,.4]].forEach(rg=>{fs(c,rg[0]);bp(c);
EL(c,sgn*span*.64,-ch*.04,ch*.36*rg[1],ch*.36*rg[1]*.62);FL(c)});
var ex=s.acEng===1?0:sgn*span*(s.acEng>=4?.62:.42),ey=s.acEng===1?-H*.19:-ch*.52;
if(s.acEng!==1||sgn>0){SV(c);GC(c,'lighter');var pg=RG(c,ex,ey,2,ex,ey,ch*.95);
Z(pg,0,A('255,240,210',.12));Z(pg,.8,A('255,240,210',.30));
Z(pg,1,A('255,240,210',0));fs(c,pg);AR(c,ex,ey,ch*.95);FL(c);
for(var bl=0;bl<3;bl++){var ba=t*42+bl*2.094+sgn;line(c,ex,ey,ex+cos(ba)*ch*.92,ey+sin(ba)*ch*.92,
ak(.65),4)}RS(c);bp(c);EL(c,ex,ey+ch*.42,ch*.3,ch*.62);
fs(c,grad(c,ex-ch*.3,ey,ex+ch*.3,ey+ch,[[0,'#2a93a4'],[1,'#08303f']]));
FL(c);LW(c,2.5);ss(c,au(.8));SK(c);
fs(c,acc);bp(c);EL(c,ex,ey,ch*.13,ch*.2);FL(c)}
var nav=sgn<0?'255,60,60':'60,255,140';
var ng=RG(c,sgn*span,-ch*.05,1,sgn*span,-ch*.05,ch*.55);
Z(ng,0,A(nav,.95));Z(ng,1,A(nav,0));
fs(c,ng);AR(c,sgn*span,-ch*.05,ch*.55);FL(c)});
bp(c);MT(c,0,-H*.19);
BZ(c,u*.06,-H*.16,u*.075,-H*.06,u*.066,H*.02);
BZ(c,u*.058,H*.1,u*.04,H*.17,u*.02,H*.2);LT(c,-u*.02,H*.2);
BZ(c,-u*.04,H*.17,-u*.058,H*.1,-u*.066,H*.02);
BZ(c,-u*.075,-H*.06,-u*.06,-H*.16,0,-H*.19);CP(c);
fs(c,g?A('159,216,210',.42):grad(c,-u*.055,0,u*.055,0,[[0,'#0a3a4a'],[.38,'#1e8a99'],
[.55,'#37b6c4'],[1,'#082f3f']]));FL(c);LW(c,3);ss(c,au(.9));SK(c);
poly(c,[[-u*.011,-H*.17],[u*.011,-H*.17],[u*.008,H*.19],[-u*.008,H*.19]],g?aqua:mg);
bp(c);EL(c,0,-H*.06,u*.04,H*.06);
fs(c,grad(c,0,-H*.12,0,0,[[0,'#bdf7ec'],[.5,'#1d7f96'],[1,'#0a3548']]));
FL(c);LW(c,3);ss(c,gold);SK(c);
line(c,0,-H*.115,0,-H*.005,w7,2.5);
line(c,-u*.038,-H*.06,u*.038,-H*.06,w7,2.5);both(sgn=>{
poly(c,[[sgn*u*.012,H*.155],[sgn*span*.5,H*.19],[sgn*span*.48,H*.235],
[sgn*u*.014,H*.215]],g?aqua:acc,g8,2.5)});
poly(c,[[-u*.01,H*.21],[0,H*.03],[u*.01,H*.21]],g?aq(.6):mg,gold,2.5);
if(sin(t*5.2)>.72)disc(c,0,H*.212,5,aw(.95));RS(c)}
function ring(c,cx,cy,r,tilt,al,t,label,alpha,labelDy,ky){SV(c);GA(c,alpha??1);
TR(c,cx,cy);c.scale(1,ky||1);RO(c,clamp(tilt,-60,60)*PI/180);var cf=al?ag:am;
GC(c,'lighter');var halo=RG(c,0,0,r*.55,0,0,r*1.45);
Z(halo,0,cf(0));Z(halo,.72,cf(.34));
Z(halo,1,cf(0));fs(c,halo);AR(c,0,0,r*1.45);FL(c);
GC(c,'source-over');
function band(rad,w,col,dash,off){AR(c,0,0,rad);
LW(c,w);ss(c,col);c.setLineDash(dash);c.lineDashOffset=off;SK(c);c.setLineDash([])}
fs(c,A('3,14,22',.18));AR(c,0,0,r*.92);FL(c);
band(r,r*.16,'rgba(3,14,22,.55)',[],0);band(r,r*.075,al?green:mg,al?[]:[r*.17,r*.11],al?0:t*r*.25);
band(r*.9,r*.045,gold,[r*.13,r*.1],0);
line(c,-r*1.02,0,-r*.82,0,al?ag(.8):am(.8),r*.05);line(c,r*.82,0,r*1.02,0,al?ag(.8):am(.8),r*.05);
disc(c,0,0,r*.035,al?green:gold);
both(sgn=>{for(var i=0;i<3;i++){var yy=sgn*(r*.78+i*r*.09),ww=r*(.34-i*.07);
GA(c,(alpha??1)*(.95-i*.28));
poly(c,[[-ww,yy],[0,yy-sgn*r*.13],[ww,yy],[ww,yy+sgn*r*.065],
[0,yy-sgn*r*.065],[-ww,yy+sgn*r*.065]],al?green:null,al?null:gold,3)}});GA(c,alpha??1);
for(var k=0;k<22;k++){var a=k/22*TAU+t*.7;
disc(c,cos(a)*r,sin(a)*r,1.6+2.4*abs(sin(t*3+k*1.9)),cr)}RS(c);
if(label){var ls=max(17,r*.19),lw;
lw=w9(c,ls,label);
var ly2=cy+r*(labelDy??.82);
pn(c,cx-lw/2-14,ly2-ls*.78,lw+28,ls*1.56,10,a5(.78),
al?ag(.85):g8);
txt(c,label,cx,ly2,ls,al?green:gold)}}
function readout(c,x,y,w,h,label,value,unit,accent){
pn(c,x,y,w,h,14);fs(c,accent);fr(c,x,y+10,5,h-20);
txt(c,label,x+16,y+h*.24,h*.24,mu,LF);txt(c,value,x+16,y+h*.66,h*.52,cr,LF);
txt(c,unit,x+22+w9(c,h*.52,value),y+h*.72,h*.26,accent,LF)}
function recPill(c,W,H,s,t,y){pn(c,18,y,W*.19,H*.045,8);
txt(c,'● REC'+(s.twr?' · TWR '+s.twr.toFixed(2):''),28,y+H*.025,H*.03,sin(t*4)>-.6?red:cr,LF)}
function sysStrip(c,W,H,s,y){if(s.sys&&!/^FLAP 0\.0 GEAR UP TRIM 0% ICE 0%$/.test(s.sys)){var w=min(w9(c,H*.024,s.sys)+36,W*.8);pn(c,W/2-w/2,y,w,H*.042,9);tf(c,s.sys,W/2,y+H*.021,H*.024,w,aqua)}}
function cellFx(c,W,H,s,hor){var q=s.cell;if(!q||abs(q.b)>105)return;
var x=W/2+clamp(M.tan(q.b*PI/180),-.95,.95)*W*.44,
w=clamp(W*.36*q.r/max(q.d,1),W*.09,W*.44),y=hor-H*.17;SV(c);GA(c,.92);
[[-.32,0,.34,.11],[0,-.07,.42,.14],[.32,0,.34,.11],[0,.05,.48,.1]].forEach(o=>{
bp(c);EL(c,x+o[0]*w,y+o[1]*H,w*o[2],H*o[3]);fs(c,'#263645');FL(c)});
poly(c,[[x-w*.34,y+H*.06],[x+w*.34,y+H*.06],[x+w*.2,hor+H*.14],
[x-w*.2,hor+H*.14]],A('150,190,210',.28));
for(var i=0;i<14;i++){var rx=x+(hash(i*3+7)-.5)*w*.62,
ry=y+H*(.08+hash(i*5+1)*.2);line(c,rx,ry,rx-7,ry+H*.045,A('190,220,235',.55),2)}
if(q.sev>=3&&sin(s.time*9)>-.2){ss(c,'#f4f9ff');LW(c,3);bp(c);
MT(c,x+w*.08,y+H*.05);LT(c,x-w*.03,y+H*.16);LT(c,x+w*.05,y+H*.17);
LT(c,x-w*.08,hor+H*.1);SK(c)}
txtS(c,'CELL S'+q.sev,x,y-H*.13,H*.026,'#cfe8e2');RS(c)}
function drawChase(c,W,H,state,world){if(!(W>=1&&H>=1))return;var s=sView(state),t=s.time,hor=H*.545,al=alignedOf(s);
SV(c);TR(c,W/2,hor);RO(c,-clamp(s.bank,-50,50)*.0065);c.scale(1.12,1.12);TR(c,-W/2,-hor);
sky(c,W,H,t,hor,s.weather,s.pal);TR(c,clamp(s.bank,-50,50)*W*.0016,clamp(s.pitch,-20,20)*H*.0022);
terrC(c,W,H,t,hor,s.heading,s.ringsTotal>0&&s.ringIndex>=s.ringsTotal-1?0:-1,s.pal,s.rwy);RS(c);
wxFx(c,W,H,t,s.weather);cellFx(c,W,H,s,hor);for(var ti=0;ti<3;ti++){SV(c);GA(c,.16);plane(c,W*((hash(ti*7+1)+t*.008*(ti+1))%1),H*(.3+ti*.07),W*.07,H*.09,{bank:ti*9-9,pitch:0},t,1,.58);RS(c)}SV(c);GC(c,'lighter');c.lineCap='round';
var ro=ringOff(s,W),ry=H*clamp(.46-clamp(s.dy,-220,220)*.0004,.4,.52);
for(var p=0;p<3;p++){
ss(c,(al?ag:aq)(.16-p*.045));
LW(c,H*(.075-p*.02));bp(c);MT(c,W/2,H*.57);
BZ(c,W*.47+ro*.3,H*.62,W*.55+ro*.6,ry+H*.102,W/2+ro,ry-H*.033);
BZ(c,W*.46+ro*.8,H*.26,W*.53+ro*.6,H*.2,W*.52+ro*.45,H*.13);SK(c)}RS(c);
var rs=s.ringScale||.056;
if(s.tilts[2]!==void 0)ring(c,W/2+ro*.45,ry-H*.233,min(H*.03,H*rs*.35),s.tilts[2],
abs(s.bank-s.tilts[2])<=11.8,t,'',.45,0,.88);
if(s.tilts[1]!==void 0)ring(c,W/2+ro*.65,ry-H*.153,min(H*.045,H*rs*.55),s.tilts[1],
abs(s.bank-s.tilts[1])<=11.8,t,'',.65,0,.88);
if(s.rival){var gn=s.ghostNow,gd=gn?s.ringIndex-gn.rings:
s.ringIndex-s.ringsTotal*min(1,s.time/(s.rival.timeSec||1)),gb=gd>=0,gx=W*(gb?.24:.78),gy=H*(gb?.62:.42);
if(gn){var dx=gn.x-s.pos.x,dz=gn.z-s.pos.z,hd=s.heading*PI/180,
fw=dx*sin(hd)+dz*cos(hd);
gx=W/2+clamp(dx*cos(hd)-dz*sin(hd),-500,500)*W*.00064;
gy=H*.6-clamp(fw,-500,500)*H*.0005-clamp(gn.y-s.pos.y,-120,120)*H*.0006}
for(var gt=0;gt<3;gt++)line(c,gx-W*(.11-gt*.025),gy+H*(.085-gt*.008),
gx-W*(.04-gt*.01),gy+H*(.04-gt*.01),aq(.55-gt*.15),4-gt);
SV(c);GA(c,.4);
plane(c,clamp(gx,W*.16,W*.84),clamp(gy,H*.34,H*.62),W*.24,H*.3,{bank:gn?gn.roll:s.tilt,pitch:gn?gn.pitch:0},t,1,.58);RS(c);
var gl=(gn?'GHOST ':'RIVAL ')+UC(s.rival.pilot)+' '+abs(gd).toFixed(1)+'R'+(abs(gd)<.05?' LEVEL':gb?' ▼ BEHIND':' ▲ AHEAD')}
bp(c);EL(c,W/2+28,H*.6,W*.24,H*.035);fs(c,A('0,0,0',.25));FL(c);
ring(c,W/2+ro,ry,H*min(.26,(s.ringScale||.056)*1.18),s.tilt,al,t,'',1,0,.88);
plane(c,W/2,H*.46,W*.682,H*.62,s,t,0,.58);
if(state&&state.demo)return;var px=28;
readout(c,px,22,W*.205,H*.118,'ALTITUDE',fmt(s.altitude),'FT',aqua);
readout(c,W-px-W*.205,22,W*.205,H*.118,'AIRSPEED',fmt(s.speed),'KT',gold);
pn(c,W/2-W*.27,H*.008,W*.54,H*.112,10,a5(.82),g8);
txtS(c,'AURORA POST · BANK = CURRENT',W/2,H*.034,H*.046,green);
var hdgTxt='HDG '+pad(s.heading,3)+'°'+(s.ringsTotal>0?
'  •  '+nr(s):'')+
navTxt(s,'  •  ')+(typeof gl!=='undefined'&&gl?'  •  '+gl:'');
tf(c,hdgTxt,W/2,H*.088,H*.034,W*.52,cr);
var bw=W*.205,by=H*.79;
pn(c,px,by,bw,H*.185,14);
[['FUEL',s.fuel,s.fuel<.22?red:aqua],['HULL',s.hull,s.hull<.35?red:green],
['CARGO',s.cargo,s.cargo<.5?red:mg],['HEAT',s.heat,s.heat>.72?red:gold]]
.forEach((row,i)=>{var ry=by+H*(.024+i*.042);
txt(c,row[0],px+14,ry,H*.03,mu,LF);
txt(c,pc(row[1]),px+bw-14,ry,H*.036,cr,RT);
bar(c,px+14,ry+H*.031,bw-28,H*.012,row[1],row[2])});var rx=W-px-bw;pn(c,rx,by,bw,H*.185,14);
txt(c,'SCORE',rx+14,by+H*.034,H*.024,mu,LF);
txt(c,fmt(s.score),rx+bw-14,by+H*.042,H*.052,gold,RT);
txt(c,'RINGS',rx+14,by+H*.1,H*.024,mu,LF);
txt(c,rv(s),rx+bw-14,by+H*.108,H*.045,al?green:cr,RT);
txt(c,'TIME',rx+14,by+H*.155,H*.024,mu,LF);
txt(c,fTime(s.time),rx+bw-14,by+H*.158,H*.036,cr,RT);
var gw=W*.4,gx=W/2-gw/2,gy=H*.845,gh=H*.115;pn(c,gx,gy,gw,gh,16,a5(.97),
al?n9:am(.8));
tf(c,al?(abs(s.bank-s.tilt)<=5.7?'✓ OPEN · ★ PERFECT +40':'✓ RING OPEN'):'✕ RING SHUT',
W/2,gy+gh*.17,H*.04,gw-24,al?green:gold);
txt(c,'BANK '+sg(s.bank),gx+16,gy+gh*.46,H*.034,gold,LF);
txt(c,(s.ringIndex<2?'WARM-UP ':'CURRENT ')+sg(s.tilt),gx+gw-16,gy+gh*.46,
H*.034,mg,RT);
var ty=gy+gh*.68,tx0=gx+gw*.09,tw=gw*.82;
function toX(deg){return tx0+(clamp(deg,-45,45)+45)/90*tw}
[[[17.7,16.2,14.4][s.ringIndex]||11.8,al?ag(.4):am(.35)],[5.7,ag(.65)]].forEach(z=>{
rr(c,toX(s.tilt-z[0]),ty-gh*.13,toX(s.tilt+z[0])-toX(s.tilt-z[0]),gh*.26,6);
fs(c,z[1]);FL(c)});
line(c,tx0,ty,tx0+tw,ty,ak(.6),3);[-45,-30,-15,0,15,30,45].forEach(d=>{
line(c,toX(d),ty-gh*.09,toX(d),ty+gh*.09,ak(.6),2)});var txp=toX(s.tilt);
poly(c,[[txp,ty-gh*.13],[txp+9,ty],[txp,ty+gh*.13],[txp-9,ty]],mg);
SV(c);TR(c,toX(s.bank),ty);RO(c,clamp(s.bank,-45,45)*PI/180);
poly(c,[[-gw*.055,0],[0,-gh*.1],[gw*.055,0],[0,gh*.07]],
al?green:gold);RS(c);if(s.bankTarget!=null)txt(c,'▼',toX(s.bankTarget),ty-H*.022,H*.032,aqua);
var ls=[['● REC'+(s.twr?' · TWR '+s.twr.toFixed(2):''),red]];
if(s.radio)ls.push(['TWR: '+UC(s.radio),aqua]);
if(s.warning&&sin(t*7)>-.95)ls.push([(/STREAK|PERFECT/.test(s.warning)?'★ ':'⚠ ')+UC(s.warning),/STREAK|PERFECT/.test(s.warning)?green:red]);
if(s.ringIndex<3)ls.push(['W CLIMB · S DIVE · A/D BANK HOLDS · HOLD MOUSE STEER · P PAUSE · X LEVEL · V BRAKE',cr]);
pn(c,18,H*.16,W*.3,H*(.02+ls.length*.04),9,a5(.88),aq(.8));
ls.forEach((L,i)=>tf(c,L[0],28,H*(.185+i*.04),H*.027,W*.28,L[1],LF))}function dial(c,x,y,r){
AR(c,x,y,r*1.015);LW(c,r*.15);ss(c,'#17333f');SK(c);
AR(c,x,y,r*1.09);LW(c,max(2,r*.045));ss(c,gold);SK(c);
disc(c,x,y,r*.94,'#081a26');ss(c,aq(.5));LW(c,1.6);SK(c);
[.7854,2.3562,3.927,5.4978].forEach(a=>disc(c,x+cos(a)*r*1.02,y+sin(a)*r*1.02,r*.035,'#cfe8e2'));
SV(c);AR(c,x,y,r*.94);c.clip();
fs(c,aw(.09));bp(c);
EL(c,x-r*.38,y-r/2,r*.55,r*.26,-.6);FL(c);RS(c)}function dialTitle(c,x,y,r,title){var ts=r*.18;var tw=w9(c,ts,title),k=min(1,r*1.42/tw);ts*=k;tw*=k;
pn(c,x-tw/2-9,y+r*.7-r*.14,tw+18,r*.28,7,A('6,20,30',.88),
aq(.35));txt(c,title,x,y+r*.7,ts,mu)}
function needle(c,x,y,r,ang,col,w){
SV(c);TR(c,x,y);RO(c,ang);fs(c,col||gold);
bp(c);MT(c,-r*.14,w||r*.05);LT(c,r*.82,0);
LT(c,-r*.14,-(w||r*.05));CP(c);FL(c);RS(c);
disc(c,x,y,r*.09,cr);disc(c,x,y,r*.045,C.ink)}function ticks(c,x,y,r,a0,a1,n,labelFn,every){
for(var i=0;i<=n;i++){var a=a0+(a1-a0)*i/n,maj=i%(every||5)===0;
line(c,x+cos(a)*r*.8,y+sin(a)*r*.8,x+cos(a)*r*.92,
y+sin(a)*r*.92,maj?cr:ak(.5),maj?3:1.6);
if(maj&&labelFn)txt(c,labelFn(i/n),x+cos(a)*r*.63,
y+sin(a)*r*.63,max(r*.2,13),cr)}}function dialBase(c,W,H,gx,r,gy){gx.forEach(x=>dial(c,x,gy,r));
[[0,.28,red],[.28,.42,cr],[.42,.78,green],[.78,.9,gold],
[.9,1,red]].forEach(b=>{bp(c);c.arc(gx[0],gy,r*.86,2.356+b[0]*4.712,2.356+b[1]*4.712);
LW(c,r*.09);ss(c,b[2]);SK(c)});ticks(c,gx[0],gy,r,2.356,2.356+4.712,20,
function(f){return ST(R(f*260))},4);
ticks(c,gx[2],gy,r,-1.5708,4.7124,10,function(f){return f?'':'0'},1);
ticks(c,gx[4],gy,r,2.356,2.356+4.712,16,function(f){
var v=R((f*4000-2000)/1000);return(v>0?'+':'')+v},4);
var ly=H*.912,lr=H*.052;dial(c,gx[0],ly,lr);
ticks(c,gx[0],ly,lr,2.618,2.618+4.189,8,function(f){
return['E','','','','F'][R(f*4)]},2)}
function dialTitles(c,W,H,gx,r,gy){
['SPEED KT','ATTITUDE','ALT FT','HEADING',
'VSI FPM'].forEach((s,i)=>dialTitle(c,gx[i],gy,r,s));
txt(c,'FUEL',gx[0],H*.912+H*.052*1.32,H*.02,mu)}
var terrC=sc(4,(t,hor,hdg,ap,p,rw)=>(t*2|0)+'|'+R(hdg/6)+'|'+R(ap*50)+'|'+(p?p[0]:'')+rw,
(x,W,H,t,hor,hdg,ap,p,rw)=>terrain(x,W,H,(t*2|0)/2,hor,R(hdg/6)*6%360,R(ap*50)/50,p,rw)),
dialBaseC=sc(5,()=>'',dialBase),dialTitleC=sc(6,()=>'',dialTitles),
shadeC=sc(7,()=>'',(x,W,H)=>{[[W*.3,0,W,0,W*.3,0,W*.7,H*.65,.56],
[0,H*.4,0,H*.65,0,H*.4,W,H*.25,.3]].forEach(q=>{fs(x,grad(x,q[0],q[1],q[2],q[3],
[[0,A('6,18,30',0)],[1,A('6,18,30',q[8])]]));fr(x,q[4],q[5],q[6],q[7])})});
function drawCockpit(c,W,H,state){if(!(W>=1&&H>=1))return;
var s=sView(state),t=s.time,hor=H/2,al=alignedOf(s);SV(c);bp(c);c.rect(0,0,W,H*.65);c.clip();TR(c,W/2,H*.42);RO(c,-clamp(s.bank,-50,50)*.0065);c.scale(1.16,1.16);TR(c,-W/2,-H*.42);sky(c,W,H,t,hor,s.weather,s.pal);TR(c,clamp(s.bank,-50,50)*W*.0016,clamp(s.pitch,-20,20)*H*.0022);terrC(c,W,H,t,hor,s.heading,s.ringsTotal>1&&s.ringIndex>=s.ringsTotal-2?(s.ringIndex>=s.ringsTotal-1?1:.45):-1,s.pal,s.rwy);RS(c);wxFx(c,W,H,t,s.weather);
cellFx(c,W,H,s,hor);shadeC(c,W,H);
var rc=H*clamp(.39-clamp(s.dy,-220,220)*.00035,.34,.41),rx2=W/2+ringOff(s,W);
SV(c);GC(c,'lighter');var sg2=RG(c,rx2,rc,10,rx2,rc,H*.42);
Z(sg2,0,A('255,150,60',.75));Z(sg2,.55,A('255,90,120',.36));
Z(sg2,1,A('255,90,120',0));fs(c,sg2);AR(c,rx2,rc,H*.42);FL(c);RS(c);
disc(c,rx2,rc,H*.065,'#ff9a3c');disc(c,rx2,rc,H*.045,aw(.85));
ring(c,rx2,rc,H*min(.26,(s.ringScale||.056)*1.7),s.tilt,al,t,
s.ringIndex>=s.ringsTotal-1&&!s.rival?'LAST RING · RWY '+s.rwy:'',1,.32);
poly(c,[[0,0],[W*.045,0],[W*.075,H*.62],[0,H*.62]],'#0a1c28');
poly(c,[[W,0],[W*.955,0],[W*.925,H*.62],[W,H*.62]],'#0a1c28');
fr(c,0,0,W,H*.055);
line(c,W*.045,H*.055,W*.075,H*.62,au(.75),3);
line(c,W*.955,H*.055,W*.925,H*.62,au(.75),3);fs(c,A('10,28,40',.92));
rr(c,W*.09,H*.065,W*.15,H*.075,10);FL(c);rr(c,W*.745,H*.065,W*.18,H*.075,10);FL(c);
var bkT='BANK '+sg(s.bank),cuT='CURRENT '+sg(s.tilt),
bd=R(s.tilt-s.bank);
tf(c,bkT,W*.165,H*.103,H*.034,W*.135,al?green:mg);
tf(c,cuT,W*.835,H*.103,H*.034,W*.16,al?green:aqua);
txtS(c,'AURORA POST',W/2,H*.032,H*.042,gold);recPill(c,W,H,s,t,H*.012);
pn(c,W*.39,H*.07,W*.22,H*.056,14,a5(.9),al?n9:m9);
tf(c,al?'✓ MATCH '+sg(s.tilt):'✕ BANK '+(bd>0?'RIGHT ':'LEFT ')+abs(bd)+'°',
W/2,H*.099,H*.037,W*.2,al?green:mg);
if(s.rival){var gn2=s.ghostNow,gd2=gn2?s.ringIndex-gn2.rings:
s.ringIndex-s.ringsTotal*min(1,s.time/(s.rival.timeSec||1));
var gt3=(s.ringIndex>=s.ringsTotal-1?'LAST RING · RWY '+s.rwy+' · ':'')+
(gn2?'GHOST ':'RIVAL ')+UC(s.rival.pilot)+' · '+abs(gd2).toFixed(1)+'R '+
(abs(gd2)<.05?'LEVEL':gd2>0?'RIVAL BEHIND':'RIVAL AHEAD'),gw3=min(w9(c,H*.04,gt3)+36,W*.9);
var px2=W*(gd2>=0?.23:.77),py2=H*.38;
if(gn2){var dx2=gn2.x-s.pos.x,dz2=gn2.z-s.pos.z,hd2=s.heading*PI/180,
fw2=dx2*sin(hd2)+dz2*cos(hd2);
px2=clamp(W/2+clamp(dx2*cos(hd2)-dz2*sin(hd2),-500,500)*W*.00064,W*.16,W*.84);
py2=clamp(H*.52-clamp(fw2,-500,500)*H*.00042-clamp(gn2.y-s.pos.y,-120,120)*H*.0005,H*.2,H*.46)}
SV(c);GA(c,.65);plane(c,px2,py2,W*.24,H*.28,{bank:gn2?gn2.roll:s.tilt,pitch:gn2?gn2.pitch:0},t,1);RS(c);
pn(c,W/2-gw3/2,H*.468,gw3,H*.052,9,a5(.88),aq(.7));
tf(c,gt3,W/2,H*.494,H*.04,gw3-28,aqua)}
poly(c,[[W*.44,H*.63],[W*.475,H*.535],[W/2,H*.512],[W*.525,H*.535],[W*.56,H*.63]],
'#0d2836',au(.8),2.5);SV(c);GA(c,.5);
ss(c,cr);LW(c,3);bp(c);
EL(c,W/2,H*.522,W*.05,H*.062);SK(c);var pa=t*42;
line(c,W/2-cos(pa)*W*.048,H*.522-sin(pa)*H*.06,
W/2+cos(pa)*W*.048,H*.522+sin(pa)*H*.06,cr,4);RS(c);
disc(c,W/2,H*.522,H*.017,gold);var dy=H*.698;
bp(c);MT(c,0,H);LT(c,0,dy+H*.01);
QT(c,W/2,dy-H*.01,W,dy+H*.01);LT(c,W,H);CP(c);
fs(c,grad(c,0,dy,0,H,[[0,'#17394a'],[.12,'#0d2836'],[1,'#050f18']]));
FL(c);ss(c,gold);LW(c,3.5);SK(c);sysStrip(c,W,H,s,H*.655);var r=H*.07,gy=H*.815;
var gx=[.115,.295,.475,.655,.835].map(f=>W*f);
dialBaseC(c,W,H,gx,r,gy);
needle(c,gx[0],gy,r,2.356+clamp(s.speed,0,260)/260*4.712,gold);
txt(c,fmt(s.speed),gx[0],gy+r*.36,r*.32,cr);
SV(c);AR(c,gx[1],gy,r*.92);c.clip();
TR(c,gx[1],gy);RO(c,-clamp(s.bank,-60,60)*PI/180);var po=clamp(s.pitch,-25,25)*r*.022;
fs(c,grad(c,0,-r,0,r,[[0,'#1d7f96'],[.5,'#7fd8cf'],[.52,'#8a5a2e'],
[1,'#4a2f18']]));fr(c,-r*1.4,-r*1.4+po,r*2.8,r*2.8);
fs(c,cr);fr(c,-r*1.4,po-1.5,r*2.8,3);
[-20,-10,10,20].forEach(d=>{var w2=abs(d)===10?r*.34:r*.2;fr(c,-w2/2,po-d*r*.022-1.2,w2,2.4)});
if(s.bankTarget!=null){RO(c,(s.bank-s.bankTarget)*PI/180);line(c,-r*.72,po,r*.72,po,aqua,3);
txt(c,'TGT',r*.5,po-r*.15,r*.15,aqua)}RS(c);ss(c,gold);LW(c,r*.07);c.lineCap='round';
bp(c);MT(c,gx[1]-r*.58,gy);LT(c,gx[1]-r*.18,gy);
LT(c,gx[1]-r*.18,gy+r*.13);MT(c,gx[1]+r*.58,gy);
LT(c,gx[1]+r*.18,gy);LT(c,gx[1]+r*.18,gy+r*.13);SK(c);disc(c,gx[1],gy,r*.07,gold);
poly(c,[[gx[1]-r*.09,gy-r*.98],[gx[1]+r*.09,gy-r*.98],[gx[1],gy-r*.8]],gold);
txtS(c,'G '+s.gLoad.toFixed(1)+' AoA '+(s.stalled?'STALL':s.speed<s.stallKt*1.3?'HIGH':'OK'),gx[1],gy-r*.68,H*.02,s.stalled?red:green);
if(/rain|snow|storm|fog/.test(s.weather)){var wa=-.9+abs(sin(t*1.7))*1.8;line(c,W/2,H*.63,W/2+sin(wa)*W*.34,H*.63-cos(wa)*H*.42,ak(.35),3)}
needle(c,gx[2],gy,r*.62,-1.5708+(s.altitude%10000)/10000*TAU,aqua,r*.07);
needle(c,gx[2],gy,r,-1.5708+(s.altitude%1000)/1000*TAU,gold);
pn(c,gx[2]-r*.48,gy+r*.18,r*.96,r*.38,6,A('0,0,0',.75),au(.7));
txt(c,fmt(s.altitude),gx[2],gy+r*.38,r*.36,gold);
var names='N   E   S   W  '.split(' ');
for(var k=0;k<36;k++){var a=(k*10-s.heading)*PI/180,maj=k%3===0;
line(c,gx[3]+sin(a)*r*.8,gy-cos(a)*r*.8,gx[3]+sin(a)*r*.92,gy-cos(a)*r*.92,
maj?cr:ak(.45),maj?3:1.5);if(maj)txt(c,names[k/3],gx[3]+sin(a)*r*.62,gy-cos(a)*r*.62,r*.24,
k===0?mg:cr)}
poly(c,[[gx[3]-r*.09,gy-r*.99],[gx[3]+r*.09,gy-r*.99],[gx[3],gy-r*.8]],gold);
pn(c,gx[3]-r*.44,gy-r*.19,r*.88,r*.38,6,A('0,0,0',.78),au(.7));
txt(c,pad(s.heading,3)+'°',gx[3],gy,r*.36,gold);
var fpm=s.vspeed*196.85;
needle(c,gx[4],gy,r,2.356+(clamp(fpm,-2000,2000)+2000)/4000*4.712,
fpm>=0?green:gold);txt(c,(fpm>0?'+':'')+fmt(fpm),gx[4],gy+r*.3,r*.31,cr);
dialTitleC(c,W,H,gx,r,gy);
txt(c,'FUEL '+pc(s.fuel),gx[0],H*.93,H*.024,s.fuel<.22?red:aqua);
var wx=W*.215,wy=H*.895,ww=W*.3,wh=H*.088;
cp(c,H,wx,ww,au(.65));
[['STALL',s.stalled||(s.speed>0&&s.speed<s.stallKt),red],['FUEL LOW',s.fuel<.22,red],
['HULL',s.hull<.4,C.gold2],[al?'RING OPEN':'RING SHUT',true,al?green:mg],
['HEAT',s.heat>.72,red],
['WIND',s.windSpeed>=18,gold]].forEach((L,i)=>{
var lx=wx+ww*(.045+(i%3)*.325),lyy=wy+wh*(.14+floor(i/3)*.46);var on=L[1]&&(L[2]!==red||sin(t*7)>-.95);
rr(c,lx,lyy,ww*.3,wh*.36,7);fs(c,on?L[2]:aw(.08));FL(c);
ss(c,aw(.35));LW(c,1.4);SK(c);
txt(c,L[0],lx+ww*.15,lyy+wh*.185,min(H*.024,ww*.052),
on?'#10131a':A('207,232,226',.8))});
if(s.warning&&!/^BANK/.test(s.warning)){var gd2=/STREAK|PERFECT|LANDED/.test(s.warning),
wt2=(gd2?'★ ':'⚠ ')+UC(s.warning),
ww2=min(w9(c,H*.026,wt2)+30,W*.3),wcx=clamp(W*.165,ww2/2+8,W-ww2/2-8);
pn(c,wcx-ww2/2,H*.192,ww2,H*.038,9,gd2?A('6,60,34',.94):A('60,6,14',.94),gd2?n9:red);
tf(c,wt2,wcx,H*.211,H*.026,ww2-24,'#fff')}
var qx=W*.545,qy=H*.895,qw=W*.13,qh=H*.088;
cp(c,H,qx,qw,au(.65));
txt(c,'THROTTLE',qx+qw-8,qy+qh*.14,H*.022,mu,RT);
line(c,qx+qw*.3,qy+qh*.88,qx+qw*.3,qy+qh*.36,ak(.5),3);var levY=qy+qh*(.88-s.throttle/2);
line(c,qx+qw*.3,qy+qh*.88,qx+qw*.3,levY,cr,5);disc(c,qx+qw*.3,levY,H*.014,gold);
txt(c,pc(s.throttle),qx+qw*.68,qy+qh*.55,H*.038,gold);
txt(c,'RPM '+fmt(s.rpm>1.5?s.rpm:s.rpm<=0?0:600+s.rpm*2400),
qx+qw*.68,qy+qh*.82,H*.021,mu);var sx=W*.695,sy=H*.895,sw=W*.185,sh=H*.088;
cp(c,H,sx,sw,aq(.6));[['SCORE',fmt(s.score),gold,.22],
['RINGS',rv(s),al?green:cr,.55],
['TIME',fTime(s.time),cr,.85]].forEach(row=>{txt(c,row[0],sx+14,sy+sh*row[3],H*.021,mu,LF);
txt(c,row[1],sx+sw-14,sy+sh*(row[3]+.02),H*.034,row[2],RT)});
cp(c,H,W*.882,W*.108,m9);
txt(c,'CARGO '+pc(s.cargo),W*.936,H*.89,H*.02,mg);
txt(c,'+'+R(s.cargo*500)+' PTS',W*.936,H*.915,H*.018,gold);
bar(c,W*.892,H*.93,W*.088,H*.014,s.cargo,s.cargo<.5?red:mg);
txt(c,'HULL '+pc(s.hull),W*.936,H*.962,H*.022,s.hull<.35?red:cr)}
function wView(world){var counts=world.counts();
return{regions:world.regions,fields:world.airfields,
legs:world.legs,nR:counts.regions,nF:counts.airfields,nL:counts.legs,
rings:counts.rings}}
function drawMap(c,W,H,world,sel,passport){var v=wView(world),
pp=passport||{done:0,chapters:[]};
fs(c,grad(c,0,0,0,H,[[0,'#06202f'],[.55,'#0a3542'],[1,'#071826']]));
fr(c,0,0,W,H);aurora(c,W,H*.55,2.4);txtS(c,'AURORA POST',W*.035,H*.062,H*.052,gold,LF);
txt(c,fmt(v.rings)+' RINGS · 1,121 MEDALS',
W*.037,H*.112,H*.029,mu,LF);
[[fmt(v.nR),'REGIONS',aqua],[fmt(v.nF),'AIRFIELDS',gold],
[fmt(v.nL),'LEGS',mg]].forEach((st,i)=>{
var x=W*(.47+i*.175);pn(c,x,H*.018,W*.16,H*.115,14,a4(.88));
txt(c,st[0],x+W*.08,H*.066,H*.062,st[2]);txt(c,st[1],x+W*.08,H*.112,H*.027,cr)});
var mx=W*.035,my=H*.155,mw=W*.93,mh=H*.545;
pn(c,mx-8,my-8,mw+16,mh+16,18,A('10,44,56',.92),au(.8));
SV(c);rr(c,mx,my,mw,mh,12);c.clip();fs(c,grad(c,mx,my,mx,my+mh,[[0,'#0d4a5c'],[1,'#082f42']]));
fr(c,mx,my,mw,mh);ss(c,A('159,216,210',.07));LW(c,1.2);
for(var i=0;i<=12;i++){bp(c);MT(c,mx+mw*i/12,my);LT(c,mx+mw*i/12,my+mh);SK(c)}
for(var j=0;j<=8;j++){bp(c);MT(c,mx,my+mh*j/8);LT(c,mx+mw,my+mh*j/8);SK(c)}
var selF=-1,selTo=-1,selLeg=null,selI=0;
selLeg=v.legs[selI=((sel%v.legs.length)+v.legs.length)%v.legs.length];
v.fields.forEach((f,q)=>{if(f.id===selLeg.from)selF=q;
if(f.id===selLeg.to)selTo=q});
var lks=[];for(var ri=0;ri<12;ri++){
var col=ri%4,row=2-floor(ri/4),x0=mx+col*mw/4,y0=my+row*mh/3,
cw=mw/4,ch=mh/3;bp(c);for(var e=0;e<4;e++)for(var st2=0;st2<7;st2++){
var f=st2/7,wob=(hash(ri*40+e*9+st2)-.5)*min(cw,ch)*.11,px,py;
if(e===0){px=x0+f*cw;py=y0+wob}else if(e===1){px=x0+cw+wob;py=y0+f*ch}
else if(e===2){px=x0+cw-f*cw;py=y0+ch+wob}else{px=x0+wob;py=y0+ch-f*ch}
if(e===0&&st2===0)MT(c,px,py);else LT(c,px,py)}CP(c);
var pch=pp.chapters[ri],lk=pch&&!pch.unlocked,rs=lk&&pch.reason;
var rp=(v.regions[ri]||{}).palette||['#14606e',aqua,'#06222e'],
selR=v.regions[ri]&&selLeg&&v.regions[ri].id===selLeg.region;
GA(c,lk?.35:.95);fs(c,grad(c,x0,y0,x0,y0+ch,[[0,rp[0]],[1,rp[2]]]));FL(c);LW(c,selR?6:2);
ss(c,selR?gold:rp[1]);SK(c);GA(c,1);
var rnm=pad(ri+1,2)+' '+UC(v.regions[ri].name.split(' ')[0]),
lw2=min(w9(c,H*.034,rnm)+30,cw-20);
pn(c,x0+14,y0+ch*.05,lw2,ch*.2,8,A('3,14,22',lk?.35:.82));
txtS(c,rnm,x0+14+lw2/2,y0+ch*.15,
fitSize(c,rnm,H*.034,lw2-10),lk?mu:cr);
if(lk)lks.push([x0,y0,'🔒 '+(rs&&/^needs/.test(rs)&&rs.match(/\d+/)?
rs.match(/\d+/)[0]:rs&&/prev/.test(rs)?'4 PREV':'LOCKED')]);
}SV(c);GC(c,'lighter');
ss(c,aq(.12));LW(c,H*.003);c.lineCap='round';
bp(c);MT(c,mx+mw*.06,my+mh*.92);
BZ(c,mx+mw*.3,my+mh*.55,mx+mw*.55,my+mh*.78,mx+mw*.72,my+mh*.4);
BZ(c,mx+mw*.83,my+mh*.16,mx+mw*.92,my+mh*.2,mx+mw*.97,my+mh*.05);SK(c);RS(c);
var pts=[],selLab=null;
for(var fi=0;fi<48;fi++){var fld=v.fields[fi],reg=floor(fi/4)%12,slot=fi%4,
ctr=v.regions[reg]&&v.regions[reg].center;
if(fld&&ctr&&isFinite(fld.x)&&isFinite(fld.z))pts.push([
mx+(reg%4+.5+clamp((fld.x-ctr.x)/30000,-.34,.34))*mw/4,
my+(2-floor(reg/4)+.5-clamp((fld.z-ctr.z)/34000,-.22,.22))*mh/3]);
else pts.push([mx+(reg%4+.22+(slot%2)*.52+hash(fi*7+1)*.1)*mw/4,
my+(2-floor(reg/4)+.3+floor(slot/2)*.42+hash(fi*7+2)*.08)*mh/3])}LW(c,1.8);
function arc(a,b,colr,alpha,bd){if(!pts[a]||!pts[b])return;
ss(c,colr);GA(c,alpha);bp(c);MT(c,pts[a][0],pts[a][1]);
QT(c,(pts[a][0]+pts[b][0])/2,
(pts[a][1]+pts[b][1])/2-hy(pts[b][0]-pts[a][0],pts[b][1]-pts[a][1])*(bd||.16),
pts[b][0],pts[b][1]);SK(c);GA(c,1)}LW(c,1.6);for(var gi=0;gi<48;gi++)for(var gj=gi+1;gj<gi+4-(gi%4);gj++){
arc(gi,gj,aq(.8),.13,.12)}
if(selF>=0&&selTo>=0){var p1=pts[selF],p2=pts[selTo],
dd=hy(p2[0]-p1[0],p2[1]-p1[1])||1,bd=max(.18,H*.045/dd),
px2=clamp((p1[0]+p2[0])/2+((p1[0]+p2[0])/2<W/2?W*.085:-W*.085),mx+W*.055,mx+mw-W*.055),
py2=clamp((p1[1]+p2[1])/2-bd*dd*.5-H*.012,my+H*.04,my+mh-H*.04);
LW(c,14);arc(selF,selTo,g8,.45,bd);LW(c,9);arc(selF,selTo,mg,.95,bd);
LW(c,3.6);arc(selF,selTo,cr,.9,bd);LW(c,1.8);
selLab=[px2,py2,p1,p2]}
for(var ai=0;ai<48;ai++){var p=pts[ai],isSel=ai===selF||ai===selTo;
if(isSel){LW(c,3.5);ss(c,gold);AR(c,p[0],p[1],H*.02);SK(c);
ss(c,am(.85));AR(c,p[0],p[1],H*.028);SK(c)}
SV(c);TR(c,p[0],p[1]);RO(c,hash(ai*13)*PI);fs(c,isSel?mg:cr);
fr(c,-H*.02,-H*.005,H*.04,H*.01);RS(c);disc(c,p[0],p[1],isSel?6:5,isSel?mg:gold);
LW(c,1.6);ss(c,C.ink);SK(c)}lks.forEach(b=>{pn(c,b[0]+mw*.148,b[1]+mh*.09,mw*.092,H*.042,8,a5(.35),g8);
tf(c,b[2],b[0]+mw*.194,b[1]+mh*.09+H*.021,H*.029,mw*.088,cr)});
var SYS=root.AP_SYSTEMS,now=new Date(),day=now.toISOString().slice(0,10);
if(SYS)SYS.stormSchedule('aurora',day).forEach(sf=>{var ri=v.regions.findIndex(q=>q&&q.id===sf.region);
if(ri<0)return;var bx=mx+(ri%4)*mw/4+10,by=my+(2-floor(ri/4))*mh/3+mh/3-H*.052,bw3=mw*.23,
live=SYS.stormAt('aurora',day,ri,now.getUTCHours()),
lab='⚡ '+(live?'LIVE ':'')+'S'+sf.severity+' '+sf.windKt+'KT ×'+sf.payoutMultiplier;
pn(c,bx,by,bw3,H*.04,9,live?A('122,8,58',.95):null,live?gold:mu);
tf(c,lab,bx+bw3/2,by+H*.02,H*.033,bw3-12,live?cr:aqua)});
if(selLab){if(selLeg)[[selLeg.fromName,selLab[2],gold,selF],[selLeg.toName,selLab[3],cr,selTo]].forEach((L,li)=>{
var nm=UC(ST(L[0]||'').split(' ')[0]),lw=w9(c,H*.027,nm)+24,
rg2=floor(max(0,L[3])/4)%12,cx0=mx+(rg2%4)*mw/4,cy0=my+(2-floor(rg2/4))*mh/3,
lx=clamp(L[1][0]+(li?W*.045:-W*.045),cx0+lw/2+4,cx0+mw/4-lw/2-4),
ly=clamp(L[1][1]+H*(li?.1:-.1),cy0+H*.085,cy0+mh/3-H*.034);
pn(c,lx-lw/2,ly-H*.024,lw,H*.048,8,a5(.94),g8);txt(c,nm,lx,ly,H*.027,L[2])});
ring(c,selLab[0],selLab[1],H*.06,selLeg.rings[0].tiltRad*57.3,true,2.4,'',1,0,.88);
plane(c,selLab[0],selLab[1],W*.14,H*.14,{bank:selLeg.rings[0].tiltRad*57.3,pitch:0},2.4,0)}RS(c);var crx=W*.408,cry=H*.082,crr=H*.04;
ss(c,gold);LW(c,2.2);AR(c,crx,cry,crr);SK(c);
for(var ci=0;ci<8;ci++){var ca=ci*PI/4,cl=ci%2?crr*.55:crr*.95;
poly(c,[[crx+sin(ca)*cl,cry-cos(ca)*cl],
[crx+sin(ca+1.5708)*crr*.14,cry-cos(ca+1.5708)*crr*.14],
[crx+sin(ca-1.5708)*crr*.14,cry-cos(ca-1.5708)*crr*.14]],
ci===0?mg:cr)}txt(c,'N',crx,cry-crr*.58,H*.02,mg);
pn(c,mx,H*.74,mw,H*.075,14,a4(.92),au(.8));
txt(c,'PASSPORT '+(pp.done||0)+'/72',mx+22,H*.777,H*.03,gold,LF);
pp.chapters.slice(0,12).forEach((ch,i)=>{var cx=mx+W*.165+i*W*.065;
txt(c,'CH'+(i+1)+' '+ch.done+'/6',cx,H*.77,H*.024,ch.done>=6?green:ch.unlocked?cr:mu);
bar(c,cx-W*.032,H*.792,W*.064,H*.009,ch.done/6,gold)});
pn(c,mx,H*.835,mw,H*.15,14,a4(.9));
var selTxt=UC('LEG '+(selI+1)+' '+selLeg.fromName.split(' ')[0]+'→'+
selLeg.toName.split(' ')[0]+' · PAR '+fTime(selLeg.par)+' · '+
wLabel(selLeg.weather)+' · '+(selLeg.rings?selLeg.rings.length:0)+' RINGS · '+fmt(selLeg.distanceKm||0)+' KM');
tf(c,selTxt,mx+22,H*.862,H*.042,mw-44,gold,LF);
root.AP_DATA.aircraft.forEach((a,i)=>{var x=mx+(i+.5)*mw/12,lk=a.unlockMedals>(pp.md||0);
plane(c,x,H*.898,min(52+a.wingspanM*2.6,mw/12*.92),30+min(a.lengthM,18)*2,{acCol:a.color,acEng:a.engines,acSpan:a.wingspanM},0,lk);
var nm2=a.name.split(' ').pop();
tf(c,nm2,x,H*.936,25,mw/12-6,lk?mu:gold)});
}function dView(data){var d=data?data.almanac():{};
return{aircraft:d.aircraft||[],medals:d.medals||[],
weather:d.weatherKinds||[],entries:d.entries||[],raw:d}}function medalD(c,x,y,r,tier,label,sub){
var cols={gold:['#ffe9a8','#ffb52e','#a86a00'],silver:['#fff','#c9d6dd','#6b7d88'],
bronze:['#ffd2a0','#c97e3f','#6e3f16'],aurora:['#bdf7ec',aqua,'#0e6b5c']};
var col=cols[ST(tier||'gold').toLowerCase()]||cols.gold;both(sgn=>{
poly(c,[[x+sgn*r*.18,y-r*.55],[x+sgn*r*.62,y-r*1.35],[x+sgn*r*.95,y-r*1.2],
[x+sgn*r*.45,y-r*.4]],sgn<0?mg:teal2);
poly(c,[[x+sgn*r*.4,y-r*.95],[x+sgn*r*.72,y-r*1.28],[x+sgn*r*.82,y-r*1.18],
[x+sgn*r*.52,y-r*.85]],gold)});var g=RG(c,x-r*.35,y-r*.4,r*.1,x,y,r);
Z(g,0,col[0]);Z(g,.6,col[1]);Z(g,1,col[2]);
disc(c,x,y,r,g);LW(c,r*.07);ss(c,col[2]);SK(c);
AR(c,x,y,r*.78);LW(c,r*.035);ss(c,w7);SK(c);
fs(c,C.ink);star(c,x,y,r*.52,r*.24);
if(label){var lw2=w9(c,r*.42,label);pn(c,x-lw2/2-14,y+r*1.28-r*.3,lw2+28,r*.6,9,a5(.9),au(.8));txtS(c,label,x,y+r*1.28,r*.42,cr)}
if(sub){var sw=w9(c,r*.3,sub);
pn(c,x-sw/2-12,y+r*1.66-r*.24,sw+24,r*.48,8,a5(.78));
txt(c,sub,x,y+r*1.66,r*.3,cr)}}
function star(c,x,y,o,i2){bp(c);for(var i=0;i<10;i++){var a=-1.5708+i*.6283,rad=i%2?i2:o;
if(i===0)MT(c,x+cos(a)*rad,y+sin(a)*rad);else LT(c,x+cos(a)*rad,y+sin(a)*rad)}CP(c);FL(c)}
function ink(c,s,x,y,size,align,col){txt(c,s,x,y,size,col||'#24303a',align||LF)}
var ik=(c,s,x,y,z,m,al,col)=>ink(c,s,x,y,fitSize(c,s,z,m),al,col);
function drawAlmanac(c,W,H,data,tab){var d=dView(data),tabs=['AIRCRAFT','WEATHER','MEDALS','RECORDS'],ti=0;
var selAc=-1;if(typeof tab=='number'){if(tab>3){ti=0;selAc=R(tab)}else ti=clamp(R(tab),0,3);if(ti===0)selAc=R(tab)}else if(typeof tab=='string')for(var i=0;i<4;i++)
if(UC(tab).indexOf(tabs[i].slice(0,4))===0)ti=i;
fs(c,grad(c,0,0,0,H,[[0,'#081c2c'],[1,'#0d3040']]));fr(c,0,0,W,H);aurora(c,W,H/2,4.2);
txtS(c,'PILOT ALMANAC',W*.04,H*.06,H*.05,gold,LF);
txt(c,'WINGS MATCH THE CURRENT, EVERY RING OPENS',
W*.042,H*.104,H*.022,mu,LF);var bx=W*.04,by=H*.168,bw=W*.92,bh=H*.775;
pn(c,bx-10,by-10,bw+20,bh+20,20,'#3a2418',g8);
[0,1].forEach(side=>{var px=bx+side*bw/2;fs(c,grad(c,px,by,px+bw/2,by,side===0?
[[0,'#e8d3a0'],[1,'#f7e8c3']]:[[0,'#f7e8c3'],[1,'#e2c98f']]));fr(c,px,by,bw/2,bh)});
fs(c,grad(c,W*.485,0,W*.515,0,[[0,A('90,60,30',0)],
[.5,A('90,60,30',.45)],[1,A('90,60,30',0)]]));fr(c,W*.485,by,W*.03,bh);
ss(c,A('120,85,40',.5));LW(c,2);c.strokeRect(bx+14,by+14,bw-28,bh-28);
tabs.forEach((name,i)=>{var tw=W*.17,tx=W*.04+i*(tw+W*.012);
pn(c,tx,by-H*.045,tw,H*.05,9,i===ti?gold:A('13,48,64',.92),au(.8));
txt(c,name,tx+tw/2,by-H*.019,H*.026,i===ti?'#20160a':cr)});
var x=bx+W*.035,y=by+H*.045,w=bw-W*.07,h=bh-H*.08;function card(cx,cy,cw,ch){rr(c,cx,cy,cw,ch,10);
fs(c,A('20,96,110',.12));FL(c);ss(c,A('90,60,30',.45));LW(c,1.6);SK(c)}
function hd(a,b){ink(c,a,x,y,H*.036);ink(c,b,x,y+H*.045,H*.022,LF,sl)}
if(ti===0){hd('THE FLEET — '+fmt(d.aircraft.length||12)+' MAIL PLANES',
'Cruise, cargo, handling decide legs.');
var list=d.aircraft,capK=k=>max(1,...list.map(a=>a[k]||0)),
cSp=capK('flownCruiseKmh'),cRg=capK('flownRangeKm'),cCg=capK('cargoKg');
list.slice(0,12).forEach((ac,i)=>{
var cw=w/3-W*.014,ch=h*.215,cx=x+(i%3)*(w/3),
cy=y+H*.085+floor(i/3)*(ch+H*.018);card(cx,cy,cw,ch);
if(i===selAc){rr(c,cx,cy,cw,ch,10);LW(c,3.5);ss(c,C.magenta2);SK(c)}
SV(c);TR(c,cx+cw*.13,cy+ch/4);RO(c,-.12);
poly(c,[[-cw*.09,0],[cw*.1,-ch*.07],[cw*.12,0],[cw*.02,ch*.16],
[-cw*.02,ch*.16],[-cw*.04,0]],C.teal);
fs(c,mg);fr(c,-cw*.09,-ch*.035,cw*.035,ch*.1);RS(c);
var acName=UC(ac.name);
ik(c,acName,cx+cw*.26,cy+ch*.24,min(H*.026,cw*.085),cw*.7);
[['SPD',fmt(ac.flownCruiseKmh)+' KM/H',ac.flownCruiseKmh/cSp,teal2],
['FLOWN RNG',fmt(ac.flownRangeKm)+' KM',ac.flownRangeKm/cRg,C.magenta2],
['CARGO',fmt(ac.cargoKg)+' KG',M.sqrt(ac.cargoKg/cCg),'#a86a00']
].forEach((sp,k)=>{var sy=cy+ch*(.48+k*.17);ink(c,sp[0],cx+cw*.05,sy,H*.018);
bar(c,cx+cw*.3,sy-H*.009,cw*.42,H*.018,sp[2],sp[3],A('36,48,58',.18));
ink(c,sp[1],cx+cw*.95,sy,H*.019,RT)})})}else if(ti===1){
hd('WEATHER — '+(d.weather.length||16)+' FORECAST KINDS · 8 FLOWN',
'8 flown weathers. Match tilt.');
d.weather.slice(0,16).forEach((wk,i)=>{var cw=w/4-W*.012,ch=h*.19,cx=x+(i%4)*(w/4),
cy=y+H*.085+floor(i/4)*(ch+H*.02);card(cx,cy,cw,ch);
var name=wk.name;
var ix=cx+cw*.15,iy=cy+ch*.42,ir=ch*.27,low=name.toLowerCase();disc(c,ix-ir*.3,iy-ir*.35,ir*.42,C.gold2);
fs(c,'#33586b');[-.35,0,.35].forEach(off=>{bp(c);
EL(c,ix+off*ir,iy,ir*.42,ir*.3);FL(c)});
ss(c,teal2);LW(c,3);c.lineCap='round';
if(/snow|rain|storm/.test(low))for(var dr=-1;dr<=1;dr++){bp(c);MT(c,ix+dr*ir*.45,iy+ir*.45);
LT(c,ix+dr*ir*.45-ir*.18,iy+ir*.85);SK(c)}
else if(/wind|surge/.test(low))[-.1,.35].forEach(off=>{bp(c);MT(c,ix-ir*.6,iy+ir*off);
QT(c,ix,iy+ir*(off-.3),ix+ir*.65,iy+ir*off);SK(c)});
ik(c,UC(name),cx+cw*.3,cy+ch*.26,H*.024,cw*.66);
var ds=wk.desc||'Match the ring tilt to pass.',
cut=max(1,ds.lastIndexOf(' ',ds.length/2+4));
[ds.slice(0,cut),ds.slice(cut+1)].forEach((ln,k)=>
ik(c,ln,cx+cw*.3,cy+ch*(.55+k*.27),H*.019,cw*.66,LF,sl))})}else if(ti===2){
hd('MAIL MEDALS',
'Checked legs, clean rings, mail on time.');
var medals=d.medals;
medals.slice(0,8).forEach((m,i)=>{
var cx=x+w*(.125+(i%4)/4),cy=y+h*(.3+floor(i/4)*.46);
medalD(c,cx,cy,H*.075,m.tier||['gold','silver','bronze','aurora'][i%4],'','');
ik(c,UC(m.name),cx,cy+H/8,H*.024,w/4-16,'center');
var req=m.desc||(m.count?fmt(m.count)+' MEDALS':'');
if(req)ik(c,req,cx,cy+H*.16,H*.019,w/4-16,'center',sl)})}else{ink(c,'RECORDS',x,y,H*.036);
var v=wView(root.AP_WORLD);
[[fmt(v.nL),'LEGS'],[fmt(v.rings),'RINGS'],
[fmt((d.raw.counts||{}).medals),'MEDALS'],
[fmt(v.nF),'AIRFIELDS']].forEach((b,i)=>{var cx=x+w*(.125+i/4);
ik(c,b[0],cx,y+h*.17,H*.075,w*.23,'center',i%2?'#c2187a':'#0e6b5c');
ink(c,b[1],cx,y+h*.245,H*.022,'center',sl)});
d.entries.slice(0,7).forEach((ln,i)=>{var ly=y+h*(.36+i*.105);
disc(c,x+10,ly,4.5,mg);ink(c,ln,x+28,ly,min(H*.03,w*.036));
line(c,x,ly+H*.032,x+w,ly+H*.032,A('120,85,40',.3),1.4)})}
var ast='ALMANAC '+(ti+1)+'/4 · 12 AIRCRAFT · 16 WEATHER · 1,121 MEDALS · 23,040 RIVAL TIMES · 4,096 TRAFFIC · 768 WEIGHTS';
tf(c,ast,W/2,H*.972,H*.02,W*.94,mu)}
function drawResults(c,W,H,result){var r=result||{},s=sView(r),
score=r.score||0,time=r.time||0,legObj=r.leg||{},par=legObj.par||0,
ringsHit=r.rings||0,rac=r.aircraft||{},
hull=capFrac(r.hull??s.hull,rac.hull,1),
fuel=capFrac(r.fuel??s.fuel,rac.fuelCapacity||rac.fuelL,1),
bonus=r.bonus||0,rc=r.counts||{},shutHits=r.shutHits||0,
acc=r.accuracy??(ringsHit+shutHits?ringsHit/(ringsHit+shutHits):0),
passed=r.ok!==false,
medal=passed?(acc>=.95&&hull>=.8?'gold':acc>=.75?'silver':'bronze'):null,
medalName=ST(medal).replace(/^\w/,UC)+' Medal',
grade=passed?(acc>=.95?'S':acc>=.85?'A':acc>=.7?'B':'C'):'—',
legName=(legObj.fromName||'')+' → '+(legObj.toName||'');
skyR(c,W,H,3.1,H*.56,s.weather||legObj.weather,s.pal);
terrain(c,W,H,3.1,H*.56,legObj.heading||0,-1,s.pal);
pn(c,W*.13,H*.028,W*.74,H*.212,16,a5(.82),au(.55));
for(var i=0;passed&&i<36;i++){fs(c,[au(.9),aq(.9),
m9][i%3]);SV(c);TR(c,hash(i*3+1)*W,H*(.25+hash(i*3+2)*.5));
RO(c,hash(i)*3.14);fr(c,-4,-1.6,8,3.2);RS(c)}
txtS(c,passed?'LEG COMPLETE':'LEG FAILED',W/2,H*.085,H*.068,
passed?gold:red);var bd=(r.board&&r.board.top)||r.board||[];
if(passed&&!bd.some(e=>e.pilot==='YOU'))bd=bd.concat({pilot:'YOU',score}).sort((a,b)=>b.score-a.score);
var rk=passed?bd.findIndex(e=>e.pilot==='YOU')+1:0;
var sub=UC(legName)+'  •  '+(passed?'MAIL DELIVERED':'MAIL LOST — '+(hull<=0?'HULL GONE · TIP BANK TO CURRENT':fuel<=0?'FUEL EMPTY · TIP EASE BOOST':'STOPPED · TIP KEEP SPEED'))+(rk>0?'  •  BOARD #'+rk:'');
tf(c,sub,W/2,H*.126,H*.028,W*.94,cr);
if(r.rival){var gw2=r.rival.recorded?'GHOST':'PACE',
gt2=(!passed?'DNF — '+gw2+' NOT BEATEN':r.beaten?gw2+' BEATEN':gw2+' TIME WINS')+' — '+UC(r.rival.pilot)+' '+fTime(r.rival.timeSec),
gs=r.ghostSaved>0?'● GHOST SAVED — '+r.ghostSaved+' SAMPLES':
r.ghostSaved<0?'GHOST SAVE FAILED (STORAGE)':
r.rival.recorded?'YOUR BEST GHOST KEPT — BEAT IT TO REPLACE IT':'';
var gtw=min(max(w9(c,H*.03,gt2),w9(c,H*.027,gs))+44,W*.96);
pn(c,W/2-gtw/2,H*.14,gtw,gs?H*.066:H*.05,10,a5(.9),
r.ghostSaved>0?g8:r.beaten?n9:m9);
tf(c,gt2,W/2,gs?H*.158:H*.165,H*.03,W*.94,r.beaten?green:mg);
if(gs)tf(c,gs,W/2,H*.188,H*.027,W*.94,r.ghostSaved>0?gold:mu)}
var ms=[r.mission&&UC(r.mission.title||r.mission)+
(r.mission.isNew?' STAMPED +'+r.mission.reward+' CR +'+r.mission.xp+' XP'+
(r.mission.terms?'':' (TERMS MISSED 15% LOCKED)'):' ALREADY STAMPED'),
r.saveFail&&'SAVE FAILED - PROGRESS NOT KEPT',
r.evicted&&'STORAGE FULL - '+r.evicted+' OLD SAVE/GHOST EVICTED',
r.meta&&r.meta.earn&&'EARNED +'+fmt(r.meta.earn)+' CR',
r.xpGain&&'XP +'+r.xpGain+' TOTAL',
r.bestStreak>1&&'★ STREAK x'+r.bestStreak+' +'+(r.streakBonus||0)+' PTS'].filter(Boolean).join(' · ');
if(ms)tf(c,ms,W/2,gs?H*.222:H*.21,H*.029,W*.94,aqua);
var lastTilt=legObj.rings&&legObj.rings.length?
legObj.rings[legObj.rings.length-1].tiltRad*57.2958:0;
ring(c,W*.47,H*.405,H*.165,lastTilt,passed&&!shutHits,3.1);
if(r.rival){SV(c);GA(c,.55);plane(c,W*.585,H*.315,W*.11,H*.14,
{bank:lastTilt,pitch:0},3.1,1);RS(c)}
plane(c,W*.47,H*.42,W*.38,H*.38,{bank:lastTilt,pitch:0,
acCol:rac.color,acEng:rac.engines,acSpan:rac.wingspanM},3.1,0);
if(passed)medalD(c,W*.365,H*.43,H*.075,medal,
UC(medalName.split(' ')[0])+' · GRADE '+grade,'');
else{txt(c,'✕',W*.325,H*.43,H*.13,red);
txt(c,'NO MEDAL · GRADE —',W*.325,H*.53,H*.03,cr)}
pn(c,W*.27,H*.548,W*.38,H*.05,10,a5(.94),passed&&!shutHits?g8:au(.7));
tf(c,'MATCH BANK = CURRENT · '+ringsHit+'/'+(r.totalRings||ringsHit)+
' OPEN · '+(lastTilt>=0?'+':'')+R(lastTilt)+'°',
W*.46,H*.573,H*.034,W*.37,passed&&!shutHits?green:cr)
if(bd.length){var bx2=W*.675,by2=H*.24,bw2=W*.29;
pn(c,bx2,by2,bw2,H*.345,14,a4(.92),aq(.75));
txt(c,'BOARD-SCORE',bx2+bw2/2,by2+H*.032,H*.028,aqua);
(rk>6?bd.slice(0,5).concat(bd[rk-1]):bd.slice(0,6)).forEach((e,i)=>{
var ry=by2+H*(.085+i*.045),you=e.pilot==='YOU';
if(you)pn(c,bx2+8,ry-H*.022,bw2-16,H*.045,7,au(.22),g8);
txt(c,(rk>6&&i>4?rk:i+1)+'  '+UC(e.pilot),bx2+18,ry,H*.034,you?gold:cr,LF);
txt(c,fmt(e.score),bx2+bw2-18,ry,H*.034,you?gold:mu,RT)})}
var mc=r.medalCats||root.AP_SYSTEMS.medalProgress(r.medals||0).byCategory;
if(mc.length){var px=W*.02,py=H*.24,pw=W*.24,
tot=mc.reduce((a,cat)=>a+cat.earned,0),cap=mc.reduce((a,cat)=>a+cat.of,0);
pn(c,px,py,pw,H*.345,14,a4(.92),au(.75));
txt(c,'MEDALS',px+pw/2,py+H*.04,H*.032,gold);
txt(c,tot+' / '+fmt(cap),px+pw/2,py+H*.085,H*.04,aqua);
mc.slice().sort((a,b)=>b.earned/b.of-a.earned/a.of).slice(0,4).forEach((cat,i)=>{var cy=py+H*(.14+i*.045),
nm=UC(cat.id.replace(/-/g,' '));
tf(c,nm,px+12,cy,H*.029,pw*.6,cr,LF);
txt(c,cat.earned+'/'+cat.of,px+pw-12,cy,H*.026,gold,RT);
bar(c,px+12,cy+H*.016,pw-24,H*.009,cat.earned/cat.of,i%2?mg:aqua)});
if(r.hunt&&!r.hunt.complete)tf(c,'HUNT '+UC(r.hunt.category.replace(/-/g,' '))+' '+r.hunt.left+' LEFT'+(r.hunt.target?' · '+UC(r.hunt.target):''),px+pw/2,py+H*.322,H*.025,pw-16,gold)}
if(r.meta){var mt=r.meta,sm=mt.stormMult||r.stormMult||1,
mtxt='PAYOUT +'+fmt(mt.net)+' CR'+(mt.rep?' REPEAT 50%':'')+
(mt.repairs?' (REPAIRS −'+fmt(mt.repairs)+')':'')+
(sm>1?' incl. STORM ×'+sm:'')+(mt.wallet!=null?' · WALLET '+fmt(mt.wallet)+' CR':'')+' · ACH '+mt.achCount+'/'+mt.achOf+
(mt.achNew&&mt.achNew.length?' ★ NEW':'')+
(mt.nextUpgrade?' · G: '+UC(mt.nextUpgrade):'');
pn(c,W*.065,H*.596,W*.87,H*.04,10,a4(.92),au(.7));
tf(c,mtxt,W/2,H*.616,H*.03,W*.84,cr)}
var cards=[['TIME',fTime(time)+(par?' / '+fTime(par):''),aqua],
['RINGS HIT / TOTAL',ringsHit+' / '+(r.totalRings||ringsHit+shutHits),
passed?green:gold],
['ACCURACY',pc(acc),mg],
['HULL',pc(hull),hull<.35?red:cr],
bonus?['CARGO BONUS','+'+fmt(bonus)+' PTS',gold]
:['FUEL LEFT',pc(fuel),fuel<.22?red:cr]];
cards.forEach((card,i)=>{var cw=W*.27,ch=H*.11;
var cx=W*.065+(i%3)*(cw+W*.03)+(i>2?W*.15:0),cy=H*.64+floor(i/3)*(ch+H*.016);pn(c,cx,cy,cw,ch,14,a4(.9));
txt(c,card[0],cx+cw/2,cy+ch*.26,H*.028,mu);txt(c,card[1],cx+cw/2,cy+ch*.68,H*.052,card[2])});
var strip='PAYOFF · CARGO '+R(s.cargo*100)+'% → +'+fmt(bonus||0)+' PTS'+
(shutHits&&passed?' ('+shutHits+' CRACK'+(shutHits>1?'S':'')+' −'+fmt(500-(bonus||0))+')':'')+
' · PEAK HEAT '+R((r.peakHeat||0)*100)+'% · BOOST '+(r.boostSec||0).toFixed(1)+'S'+
(r.heatBonus?' → COOL BOOST +'+fmt(r.heatBonus)+' PTS':
(r.peakHeat||0)>.72?' OVER 72% → COOL BONUS LOST':
' — PULSE 3S+ UNDER 72% FOR +10/S')+
' · '+wLabel(s.weather||legObj.weather);
fs(c,a4(.94));fr(c,0,H*.888,W,H*.062);
tf(c,strip,W/2,H*.912,H*.029,W*.96,gold);
if(r.daily){var dy='DAILY: '+UC(r.daily);
tf(c,dy,W*.035,H*.97,H*.021,W*.27,aqua,LF)}
if(r.pilotRank)txt(c,'RANK '+UC(r.pilotRank),W*.965,H*.97,H*.021,gold,RT);
txtS(c,'▶  N NEXT LEG · ENTER RETRY',W/2,H*.97,H*.032,cr)}
root.AP_RENDER={drawChase,drawCockpit,fitSize,
drawMap:sc(0,(w,s,p)=>JSON.stringify([s,p,new Date().toISOString().slice(0,13)]),drawMap),
drawAlmanac:sc(1,(d,t)=>t,drawAlmanac),
drawResults:sc(2,r=>JSON.stringify(r||{}),drawResults,0)}})();
