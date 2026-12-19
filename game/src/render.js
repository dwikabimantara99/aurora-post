// AURORA POST renderer: bank=current ±12°, passport, board, 2,880 legs.
(function(){'use strict';var root=typeof window!=='undefined'?window:globalThis;
var C={ink:'#07131f',teal:'#0e4d5c',teal2:'#12707e',aqua:'#2ee6c8',gold:'#ffc94d',
gold2:'#ff9d2e',cream:'#fff3d6',magenta:'#ff3d8a',magenta2:'#c2187a',red:'#ff4b4b',
green:'#52ff8a',muted:'#9fd8d2',panel:'rgba(5,22,34,.84)',edge:'rgba(46,230,200,.55)',g8:'rgba(255,201,77,.85)',m9:'rgba(255,61,138,.9)',n9:'rgba(82,255,170,.9)',w7:'rgba(255,255,255,.75)'};
var M=Math,FONT='"Arial Black",Arial,Helvetica,sans-serif',TAU=6.2832,
FOOT='12 AIRCRAFT · 16 WEATHER · 768 FORECASTS · 43 ACHIEVEMENTS · TRAFFIC 4,096';
var sc=(s,k,f,i)=>(c,W,H,...a)=>{var e=_K[s],K=W+'|'+H+'|'+k(...a);
if(!e||e.k!==K||e.r!==a[i])try{var v=e||c.canvas.cloneNode();v.width=W;v.height=H;
f(v.getContext('2d'),W,H,...a);v.k=K;v.r=a[i];e=_K[s]=v}catch(x){return f(c,W,H,...a)}
c.drawImage(e,0,0)},_K=[],sky=sc(3,(t,hor,wx)=>hor+wx+(t*8|0),
(x,W,H,t,...r)=>skyR(x,W,H,(t*8|0)/8,...r));
function clamp(v,a,b){return v<a?a:v>b?b:v}function lerp(a,b,t){return a+(b-a)*t}
function num(v,d){var n=Number(v);return isFinite(n)?n:(d||0)}
function pick(o,ks,d){if(!o)return d;for(var i=0;i<ks.length;i++)
if(o[ks[i]]!==undefined&&o[ks[i]]!==null)return o[ks[i]];return d}
function fmt(n){n=num(n,0);var s=String(M.round(M.abs(n)));
return(n<0?'-':'')+s.replace(/\B(?=(\d{3})+(?!\d))/g,',')}
function pad(n,w){var s=String(M.round(M.abs(num(n,0))));while(s.length<w)s='0'+s;return s}
function fTime(sec){sec=M.max(0,num(sec,0));return M.floor(sec/60)+':'+pad(sec%60,2)}
function hash(i){var x=M.sin(i*127.1+311.7)*43758.5453;return x-M.floor(x)}
function rr(c,x,y,w,h,r){r=M.min(r,w/2,h/2);bp(c);c.moveTo(x+r,y);
c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function txt(c,s,x,y,size,col,align){c.font='900 '+size+'px '+FONT;
fs(c,col);c.textAlign=align||'center';c.textBaseline='middle';c.fillText(String(s),x,y)}
function txtS(c,s,x,y,size,col,align){c.save();c.shadowColor='rgba(0,0,0,.75)';
c.shadowBlur=size*.18;c.shadowOffsetY=size*.06;txt(c,s,x,y,size,col,align);c.restore()}
function panel(c,x,y,w,h,r,fill,edge){rr(c,x,y,w,h,r||14);fs(c,fill||C.panel);c.fill();c.lineWidth=2;
ss(c,edge||C.edge);c.stroke()}
function bar(c,x,y,w,h,frac,col,back){frac=clamp(num(frac,0),0,1);
rr(c,x,y,w,h,h/2);fs(c,back||'rgba(255,255,255,.16)');c.fill();
if(frac>.01){rr(c,x,y,M.max(h,w*frac),h,h/2);fs(c,col);c.fill()}
rr(c,x,y,w,h,h/2);c.lineWidth=1.5;ss(c,'rgba(255,255,255,.35)');c.stroke()}
function bp(c){c.beginPath()}function fs(c,v){c.fillStyle=v}
function ss(c,v){c.strokeStyle=v}
function disc(c,x,y,r,col){fs(c,col);bp(c);c.arc(x,y,r,0,TAU);c.fill()}
function line(c,x1,y1,x2,y2,col,w){ss(c,col);c.lineWidth=w||2;
bp(c);c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function poly(c,pts,col,edge,w){bp(c);c.moveTo(pts[0][0],pts[0][1]);
for(var i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();if(col){fs(c,col);c.fill()}
if(edge){c.lineWidth=w||2.5;ss(c,edge);c.stroke()}}
function grad(c,x0,y0,x1,y1,stops){var g=c.createLinearGradient(x0,y0,x1,y1);
stops.forEach(s=>{g.addColorStop(s[0],s[1])});return g}
function toDeg(v){v=num(v,0);return M.abs(v)<=3.3?v*180/M.PI:v}
function fr01(v,d){if(v===undefined||v===null)return d;v=num(v,d);return clamp(v>1.5?v/100:v,0,1)}
function capFrac(v,cap,d){if(v===undefined||v===null)return d;v=num(v,d);
cap=num(cap,0);if(cap>0)return clamp(v/cap,0,1);
return clamp(v>1.5?v/100:v,0,1)}
function fitSize(c,str,size,maxW){c.font='900 '+size+'px '+FONT;
var w=c.measureText(String(str)).width;return w>maxW?size*maxW/w:size}
function sView(st){st=st||{};var pos=st.pos||{},leg=st.leg||{};
var rings=st.rings||leg.rings||[],ri=M.round(num(pick(st,['ringIndex','ring'],0),0));
var ring=rings[ri],nav=null,nextTilt=rings[ri+1]?
toDeg(pick(rings[ri+1],['tiltRad','tilt'],0)):null;
if(ring&&pos.x!==undefined){var ndx=ring.x-pos.x,ndz=ring.z-pos.z;
nav={d:M.sqrt(ndx*ndx+ndz*ndz+(ring.y-pos.y)*(ring.y-pos.y)),
b:(M.atan2(ndx,ndz)*180/M.PI+360)%360}}
var wind=st.wind||leg.wind||{};
var alt=num(pick(st,['altitude','alt'],pos.y),0);
var spd=num(pick(st,['speed','airspeed'],0),0);
var hdg=num(pick(st,['heading','hdg','yaw'],0),0);
if(M.abs(hdg)<=12.57)hdg=hdg*180/M.PI;
return{altitude:alt*3.281,speed:spd*1.944,
heading:((hdg%360)+360)%360,
pitch:toDeg(pick(st,['pitch'],0)),bank:toDeg(pick(st,['bank','roll'],0)),
vspeed:num(pick(st,['vspeed','verticalSpeed'],0),0),
throttle:fr01(pick(st,['throttle','power'],.65),.65),
tilt:toDeg(pick(st,['currentTilt','tilt','auroraTilt'],0)),
ringIndex:M.round(num(pick(st,['ringIndex','ring'],0),0)),
ringsTotal:M.round(num(pick(st,['ringsTotal','totalRings'],leg.rings?leg.rings.length:0),0)),
score:num(pick(st,['score','points'],0),0),
hull:capFrac(pick(st,['hull','health'],1),st.aircraft&&st.aircraft.hull,1),
fuel:capFrac(pick(st,['fuel'],1),st.aircraft&&(st.aircraft.fuelCapacity||st.aircraft.fuelL),1),
time:num(pick(st,['time','elapsed'],0),0),
weather:pick(st,['weather','weatherKind'],leg.weather||''),
windSpeed:num(pick(st,['windSpeed'],wind.kt||wind.speed||0),0),
windDir:num(pick(st,['windDir'],wind.dir||0),0),aligned:st.ringOpen!==undefined?st.ringOpen:st.aligned,
from:pick(st,['fromName','from','origin'],leg.fromName||leg.from||''),to:pick(st,['toName','to','destination','dest'],leg.toName||leg.to||''),
routeName:pick(st,['routeName','legName'],''),
rpm:num(pick(st,['rpm'],0),0),warning:pick(st,['warning','alarm'],''),
nav,nextTilt,cargo:fr01(st.cargo===undefined?1:st.cargo/100,1),rival:st.rival||null,
stallKt:(st.aircraft&&st.aircraft.stallSpeed)?st.aircraft.stallSpeed*1.944:
(st.aircraft&&st.aircraft.stallKmh)?st.aircraft.stallKmh*.54:45,stalled:!!st.stalled}}
function alignedOf(s){return s.aligned!==undefined?!!s.aligned:
M.abs(s.bank-s.tilt)<=11.8}function wLabel(w){if(!w)return'';
return(typeof w==='string'?w:String(pick(w,['name','kind','label','id'],''))).replace(/[-_]/g,' ').toUpperCase()}
function aurora(c,W,H,t,wx){
var bands=[[.05,.045,.16,'46,230,200',.5,.24,0],[.13,.055,.2,'82,255,170',.42,.17,2.1],
[.02,.035,.11,'255,61,138',.34,.31,4.4],[.2,.04,.13,'123,77,255',.26,.13,1.2]];
c.save();c.globalCompositeOperation='lighter';bands.forEach((bd,b)=>{
function topY(fx){return H*(bd[0]+M.sin(fx*5.2+t*bd[5]+bd[6])*bd[1]+
M.sin(fx*11.7-t*bd[5]*.7+bd[6])*bd[1]*.35)}bp(c);for(var i=0;i<=48;i++){var fx=i/48;
if(i===0)c.moveTo(fx*W,topY(fx));else c.lineTo(fx*W,topY(fx))}for(var j=48;j>=0;j--){var fx2=j/48;
c.lineTo(fx2*W,topY(fx2)+H*bd[2]*(.75+.45*M.sin(fx2*7.3+bd[6]+t*.2)))}c.closePath();
fs(c,grad(c,0,H*bd[0],0,H*(bd[0]+bd[2]+.08),
[[0,'rgba('+bd[3]+',0)'],[.25,'rgba('+bd[3]+','+bd[4]+')'],
[.75,'rgba('+bd[3]+','+(bd[4]*.35)+')'],[1,'rgba('+bd[3]+',0)']]));c.fill();c.lineWidth=M.max(1.5,W*.0016);
for(var k=0;k<(/fair|clear/.test(wx||'')?0:16);k++){var fxr=k/15,xr=fxr*W+M.sin(t*.4+k)*3;
var yr=topY(fxr)+H*.012,len=H*bd[2]*(.55+.6*hash(b*100+k));
var ra=bd[4]*(.25+.5*M.abs(M.sin(t*.9+k*.8+bd[6])));ss(c,'rgba('+bd[3]+','+(ra*.6).toFixed(3)+')');
bp(c);c.moveTo(xr,yr);c.lineTo(xr+H*.012,yr+len);c.stroke()}});c.restore()}
function skyR(c,W,H,t,hor,wx){var S=wx=='storm';fs(c,grad(c,0,0,0,hor*1.25,[[0,'#04101f'],[.34,'#0a2f47'],[.62,'#1b5a6b'],
[.82,'#e65c7a'],[1,'#ffb35c']]));c.fillRect(0,0,W,H);for(var i=0;i<(S?0:180);i++){var sx=hash(i*3+1)*W,
sy=M.pow(hash(i*3+2),1.5)*hor*.92;var a=(1-sy/(hor*1.05))*(.45+.55*M.abs(M.sin(t*1.7+i*1.3)));
if(a<=.03)continue;disc(c,sx,sy,hash(i*3+3)<.12?2.2:1.25,'rgba(255,246,220,'+(a*.95).toFixed(3)+')')}
var sunX=W*.16,sunY=hor*.94,sunR=H*(S?.02:.075);
var halo=c.createRadialGradient(sunX,sunY,sunR*.2,sunX,sunY,sunR*5.2);
halo.addColorStop(0,'rgba(255,190,90,.75)');halo.addColorStop(.35,'rgba(255,110,140,.28)');
halo.addColorStop(1,'rgba(255,110,140,0)');fs(c,halo);
c.fillRect(sunX-sunR*5.2,sunY-sunR*5.2,sunR*10.4,sunR*10.4);
disc(c,sunX,sunY,sunR,'#ffd98a');disc(c,sunX,sunY,sunR*.72,'rgba(255,255,255,.85)');
aurora(c,W,H,t,wx);
for(var ci=0;ci<(S?30:12);ci++){var cx=((hash(ci*7+5)*1.3+t*.004*(1+hash(ci)))%1.3-.15)*W,
cy=hor*(.34+hash(ci*7+6)*.58+S*.16),cw=W*(.1+hash(ci*7+7)*.17)*(1+S*.7);
fs(c,S?'rgba(10,17,26,.85)':cy>hor*.72?'rgba(255,150,130,.34)':'rgba(20,70,95,.5)');[-.24,0,.24].forEach(o=>{bp(c);
c.ellipse(cx+o*cw,cy,cw*.19,cw*.07,0,0,TAU);c.fill()});fs(c,'rgba(255,210,150,.35)');bp(c);
c.ellipse(cx,cy+cw*.05,cw*.42,cw*.045,0,0,TAU);c.fill()}if(S){fs(c,grad(c,0,0,0,hor,[[0,'rgba(5,9,15,.66)'],[1,'rgba(150,170,185,.6)']]));c.fillRect(0,0,W,hor);ss(c,'rgba(190,220,235,.5)');c.lineWidth=1.6;bp(c);for(i=0;i<110;i++){var rx=(hash(i*3.7)+t*.3)%1*W,ry=(hash(i*9.1)+t*.55)%1*H*.66;c.moveTo(rx,ry);c.lineTo(rx-8,ry+24)}c.stroke();var fl=(t*8|0)%24<2;ss(c,fl?'#f4f9ff':'rgba(230,242,255,.45)');c.lineWidth=fl?4:2.5;bp(c);c.moveTo(W*.7,hor*.16);c.lineTo(W*.685,hor*.42);c.lineTo(W*.705,hor*.44);c.lineTo(W*.675,hor*.74);c.stroke()}}function mnts(c,W,baseY,amp,seed,col){
var pts=[];bp(c);c.moveTo(-W*.02,baseY);for(var i=0;i<=26;i++){var x=i/26*W*1.04-W*.02;
var ridge=M.abs(M.sin(i*1.93+seed))*.62+M.abs(M.sin(i*.71+seed*2.7))*.38;
pts.push([x,baseY-ridge*amp,ridge]);c.lineTo(x,baseY-ridge*amp)}
c.lineTo(W*1.02,baseY);c.closePath();fs(c,col);c.fill();fs(c,'rgba(255,240,225,.92)');
for(var j=1;j<pts.length-1;j++){if(pts[j][2]<.72)continue;var px=pts[j][0],py=pts[j][1],s=amp*.13;
poly(c,[[px-s,py+s*1.25],[px,py],[px+s,py+s*1.25],[px+s*.35,py+s*.95],
[px,py+s*1.35],[px-s*.4,py+s*.9]],'rgba(255,240,225,.92)')}}function city(c,cx,cy,w,h,t,seed){
var glow=c.createRadialGradient(cx,cy,4,cx,cy,w*.75);
glow.addColorStop(0,'rgba(255,180,80,.34)');glow.addColorStop(1,'rgba(255,180,80,0)');
fs(c,glow);c.fillRect(cx-w*.75,cy-h,w*1.5,h*2);for(var i=0;i<44;i++){
var bx=cx+(hash(seed+i*5)-.5)*w,depth=hash(seed+i*5+1);
var by=cy+(depth-.35)*h,bw=w*(.035+hash(seed+i*5+2)*.05)*(.6+depth);
var bh=h*(.16+hash(seed+i*5+3)*.42)*(.55+depth*.7);
fs(c,depth>.55?'#0a2432':'#12384a');c.fillRect(bx-bw/2,by-bh,bw,bh);
poly(c,[[bx-bw*.58,by-bh],[bx,by-bh-bw*.42],[bx+bw*.58,by-bh]],'#1d4e5e');
for(var wn=0;wn<14;wn++){if(hash(seed+i*31+wn*7)<.35)continue;
fs(c,'rgba(255,205,110,'+(.55+.4*hash(wn+i)).toFixed(2)+')');
c.fillRect(bx-bw/2+2+hash(seed+i*13+wn)*(bw-5),by-bh+3+hash(seed+i*17+wn)*(bh-7),2.6,3.4)}}
fs(c,'#0a2432');c.fillRect(cx-w*.016,cy-h*.62,w*.032,h*.62);
poly(c,[[cx-w*.03,cy-h*.62],[cx,cy-h*.95],[cx+w*.03,cy-h*.62]],'#0a2432');
disc(c,cx,cy-h*.97,3.4,'rgba(255,75,75,'+(M.sin(t*2.6)>.35?1:.12)+')')}function runway(c,W,H,hor,hdg){
var vx=W*.68,vy=hor+H*.03,bl=W*.56,br=W*.93,by=H*1.01;
poly(c,[[vx-W*.008,vy],[vx+W*.008,vy],[br,by],[bl,by]],
grad(c,0,vy,0,by,[[0,'#31505e'],[1,'#101e2a']]),'rgba(255,243,214,.75)',2.5);fs(c,C.cream);
for(var i=0;i<9;i++){var d=M.pow(i/9,1.55);
c.fillRect(lerp(vx,(bl+br)/2,d)-lerp(1.5,W*.011,d)/2,lerp(vy+H*.02,by,d),
lerp(1.5,W*.011,d),lerp(2,H*.045,d))}for(var k=0;k<6;k++)c.fillRect(lerp(bl+W*.018,br-W*.018,k/5)-W*.006,
H*.93,W*.012,H*.055);txt(c,'RWY '+pad((M.round(hdg/10)%36)||36,2),(bl+br)/2-W*.01,H*.80,H*.045,'rgba(255,243,214,.92)');
for(var e=0;e<=10;e++){var dd=M.pow(e/10,1.5),ey=lerp(vy,H*.985,dd);
disc(c,lerp(vx-W*.01,bl-W*.006,dd),ey,lerp(1.2,4.2,dd),'#ffe9a8');
disc(c,lerp(vx+W*.01,br+W*.006,dd),ey,lerp(1.2,4.2,dd),'#ffe9a8')}}function river(c,W,H,t,hor){
function path(ws){var pts=[];for(var i=0;i<=24;i++){var d=i/24;pts.push([W*(.5+M.sin(d*4.6+.6)*.13*d),
hor+M.pow(d,1.65)*(H-hor)*1.02,W*(.004+M.pow(d,1.8)*.075)*ws])}bp(c);
pts.forEach((p,i)=>{if(i===0)c.moveTo(p[0]-p[2],p[1]);else c.lineTo(p[0]-p[2],p[1])});
for(var j=pts.length-1;j>=0;j--)c.lineTo(pts[j][0]+pts[j][2],pts[j][1]);c.closePath()}
path(1.5);fs(c,'rgba(255,220,160,.2)');c.fill();
path(1);fs(c,grad(c,0,hor,0,H,[[0,'#ffb35c'],[.3,'#2ec8b8'],
[.65,'#12707e'],[1,'#0a3d55']]));c.fill();c.save();path(1);c.clip();c.globalCompositeOperation='lighter';
for(var i=0;i<56;i++){var d=M.pow(hash(i*17+2),.8);var y=hor+M.pow(d,1.65)*(H-hor);
var x=W*(.5+M.sin(d*4.6+.6)*.13*d)+(hash(i*17+3)-.5)*W*.09*d;var len=W*(.012+d*.07)*(.6+hash(i)*.8);
line(c,x-len/2,y,x+len/2,y,'rgba('+['46,230,200','255,201,77','255,61,138'][i%3]+
','+(.25+.45*M.abs(M.sin(t*2+i))).toFixed(3)+')',1+d*3.2)}c.restore()}function terrain(c,W,H,t,hor,hdg){
mnts(c,W,hor+H*.015,H*.21,1.7,'#274b63');mnts(c,W,hor+H*.045,H*.15,5.2,'#173d4d');
bp(c);c.moveTo(0,hor+H*.02);c.quadraticCurveTo(W*.5,hor-H*.012,W,hor+H*.02);
c.lineTo(W,H);c.lineTo(0,H);c.closePath();
fs(c,grad(c,0,hor,0,H,[[0,'#2a6b63'],[.35,'#14504e'],[.75,'#0a333d'],
[1,'#06222e']]));c.fill();river(c,W,H,t,hor);city(c,W*.155,hor+H*.13,W*.21,H*.17,t,41);
city(c,W*.845,hor+H*.075,W*.13,H*.1,t,97);if(hdg!=null)runway(c,W,H,hor,hdg);
for(var i=0;i<88;i++){var side=i%2,depth=M.pow(hash(i*11+3),1.4);
var px=side?W*(.86+hash(i*11+4)*.15):W*(hash(i*11+4)*.15-.01);
var py=hor+H*.05+depth*(H-hor)*.92,ps=H*(.018+depth*.085);
poly(c,[[px,py-ps],[px+ps*.34,py-ps*.35],[px+ps*.16,py-ps*.35],
[px+ps*.42,py],[px-ps*.42,py],[px-ps*.16,py-ps*.35],[px-ps*.34,py-ps*.35]],
depth>.6?'#04222b':'#0a3a3c')}}function plane(c,cx,cy,W,H,s,t,g){var u=M.min(W,H*1.78),span=W*.27,ch=H*.115;
c.save();c.translate(cx,cy+clamp(-s.pitch,-14,14)*H*.0016);c.rotate(clamp(s.bank,-55,55)*M.PI/180*.92);
[-1,1].forEach(sgn=>{poly(c,[[sgn*u*.018,-ch*.95],[sgn*span,-ch*.28],[sgn*span*.965,ch*.4],
[sgn*u*.03,ch*.78]],
g?'rgba(46,230,200,.26)':grad(c,0,-ch,sgn*span,ch,[[0,'#1b7f8c'],[.55,'#0f5568'],[1,'#0a3648']]),
C.g8,3);poly(c,[[sgn*u*.018,-ch*.95],[sgn*span,-ch*.28],[sgn*span*.985,-ch*.1],
[sgn*u*.02,-ch*.68]],g?C.aqua:C.gold);poly(c,[[sgn*span*.3,-ch*.62],[sgn*span*.52,-ch*.47],[sgn*span*.52,ch*.52],
[sgn*span*.3,ch*.66]],g?'rgba(46,230,200,.55)':C.m9);ss(c,'rgba(4,26,38,.55)');c.lineWidth=2;
[.42,.62,.8].forEach(f=>{bp(c);c.moveTo(sgn*span*f,lerp(-ch*.95,-ch*.28,f)+ch*.1);
c.lineTo(sgn*span*f,lerp(ch*.78,ch*.4,f)-ch*.06);c.stroke()});
line(c,sgn*span*.58,ch*.3,sgn*span*.955,ch*.16,'rgba(4,26,38,.55)',2);
[[g?C.aqua:C.magenta,1],[C.cream,.68],[C.teal2,.4]].forEach(rg=>{fs(c,rg[0]);bp(c);
c.ellipse(sgn*span*.64,-ch*.04,ch*.36*rg[1],ch*.36*rg[1]*.62,0,0,TAU);c.fill()});
var ex=sgn*span*.42,ey=-ch*.52;// nacelle + blurred prop
c.save();c.globalCompositeOperation='lighter';var pg=c.createRadialGradient(ex,ey,2,ex,ey,ch*.95);
pg.addColorStop(0,'rgba(255,240,210,.05)');pg.addColorStop(.8,'rgba(255,240,210,.16)');
pg.addColorStop(1,'rgba(255,240,210,0)');fs(c,pg);bp(c);c.arc(ex,ey,ch*.95,0,TAU);c.fill();
for(var bl=0;bl<3;bl++){var ba=t*42+bl*2.094+sgn;line(c,ex,ey,ex+M.cos(ba)*ch*.92,ey+M.sin(ba)*ch*.92,
'rgba(255,243,214,.4)',3)}c.restore();bp(c);c.ellipse(ex,ey+ch*.42,ch*.3,ch*.62,0,0,TAU);
fs(c,grad(c,ex-ch*.3,ey,ex+ch*.3,ey+ch,[[0,'#2a93a4'],[1,'#08303f']]));
c.fill();c.lineWidth=2.5;ss(c,'rgba(255,201,77,.8)');c.stroke();
fs(c,C.gold);bp(c);c.ellipse(ex,ey,ch*.13,ch*.2,0,0,TAU);c.fill();
var nav=sgn<0?'255,60,60':'60,255,140';
var ng=c.createRadialGradient(sgn*span,-ch*.05,1,sgn*span,-ch*.05,ch*.55);
ng.addColorStop(0,'rgba('+nav+',.95)');ng.addColorStop(1,'rgba('+nav+',0)');
fs(c,ng);bp(c);c.arc(sgn*span,-ch*.05,ch*.55,0,TAU);c.fill()});
bp(c);c.moveTo(0,-H*.235);// fuselage, tail near/big, nose far
c.bezierCurveTo(u*.045,-H*.2,u*.058,-H*.08,u*.052,H*.02);
c.bezierCurveTo(u*.046,H*.1,u*.034,H*.17,u*.02,H*.215);c.lineTo(-u*.02,H*.215);
c.bezierCurveTo(-u*.034,H*.17,-u*.046,H*.1,-u*.052,H*.02);
c.bezierCurveTo(-u*.058,-H*.08,-u*.045,-H*.2,0,-H*.235);c.closePath();
fs(c,g?'rgba(159,216,210,.42)':grad(c,-u*.055,0,u*.055,0,[[0,'#0a3a4a'],[.38,'#1e8a99'],
[.55,'#37b6c4'],[1,'#082f3f']]));c.fill();c.lineWidth=3;ss(c,'rgba(255,201,77,.9)');c.stroke();
poly(c,[[-u*.02,-H*.19],[u*.02,-H*.19],[u*.014,H*.2],[-u*.014,H*.2]],g?C.aqua:C.magenta);
bp(c);c.ellipse(0,-H*.155,u*.033,H*.055,0,0,TAU);
fs(c,grad(c,0,-H*.21,0,-H*.1,[[0,'#bdf7ec'],[.5,'#1d7f96'],[1,'#0a3548']]));
c.fill();c.lineWidth=3;ss(c,C.gold);c.stroke();
line(c,0,-H*.208,0,-H*.102,C.w7,2.5);
line(c,-u*.031,-H*.155,u*.031,-H*.155,C.w7,2.5);[-1,1].forEach(sgn=>{
poly(c,[[sgn*u*.012,H*.155],[sgn*span*.42,H*.19],[sgn*span*.4,H*.235],
[sgn*u*.014,H*.215]],'#0f5568',C.g8,2.5)});bp(c);c.moveTo(-u*.006,H*.09);
c.quadraticCurveTo(u*.004,H*.005,u*.03,-H*.005);
c.quadraticCurveTo(u*.036,H*.1,u*.02,H*.21);c.lineTo(-u*.012,H*.21);c.closePath();
fs(c,g?'rgba(46,230,200,.5)':grad(c,0,0,0,H*.21,[[0,C.magenta],[.6,'#8a2a7a'],[1,'#0f5568']]));
c.fill();c.lineWidth=2.5;ss(c,C.gold);c.stroke();
ss(c,C.aqua);c.lineWidth=4;bp(c);c.moveTo(u*.002,H*.16);
c.quadraticCurveTo(u*.02,H*.09,u*.024,H*.03);c.stroke();
if(M.sin(t*5.2)>.72)disc(c,0,H*.212,5,'rgba(255,255,255,.95)');c.restore()}
function ring(c,cx,cy,r,tilt,aligned,t,label,alpha,labelDy){c.save();c.globalAlpha=alpha===undefined?1:alpha;
c.translate(cx,cy);c.rotate(clamp(tilt,-60,60)*M.PI/180);var core=aligned?'82,255,170':'255,61,138';
c.globalCompositeOperation='lighter';var halo=c.createRadialGradient(0,0,r*.55,0,0,r*1.45);
halo.addColorStop(0,'rgba('+core+',0)');halo.addColorStop(.72,'rgba('+core+',.34)');
halo.addColorStop(1,'rgba('+core+',0)');fs(c,halo);bp(c);c.arc(0,0,r*1.45,0,TAU);c.fill();
c.globalCompositeOperation='source-over';
function band(rad,w,col,dash,off){bp(c);c.arc(0,0,rad,0,TAU);
c.lineWidth=w;ss(c,col);c.setLineDash(dash);c.lineDashOffset=off;c.stroke();c.setLineDash([])}
band(r,r*.075,'rgba('+core+',.35)',[],0);band(r,r*.038,aligned?C.green:C.magenta,[r*.34,r*.07],-t*r*.55);
band(r*.9,r*.022,C.gold,[r*.13,r*.1],t*r*.4);line(c,-r*.92,0,r*.92,0,aligned?C.green:C.magenta,r*.045);
[-1,1].forEach(sgn=>{for(var i=0;i<3;i++){var yy=sgn*(r*1.16+i*r*.11),ww=r*(.2-i*.04);
c.globalAlpha=(alpha===undefined?1:alpha)*(.95-i*.28);
poly(c,[[-ww,yy],[0,yy-sgn*r*.09],[ww,yy],[ww,yy+sgn*r*.045],
[0,yy-sgn*r*.045],[-ww,yy+sgn*r*.045]],aligned?C.green:C.gold)}});c.globalAlpha=alpha===undefined?1:alpha;
for(var k=0;k<22;k++){var a=k/22*TAU+t*.7;
disc(c,M.cos(a)*r,M.sin(a)*r,1.6+2.4*M.abs(M.sin(t*3+k*1.9)),C.cream)}c.restore();
if(label){var ls=M.max(17,r*.17),lw;
c.font='900 '+ls+'px '+FONT;lw=c.measureText(String(label)).width;
var ly2=cy+r*(labelDy===undefined?.82:labelDy);
panel(c,cx-lw/2-14,ly2-ls*.78,lw+28,ls*1.56,10,'rgba(5,22,34,.78)',
aligned?'rgba(82,255,170,.85)':C.g8);
txt(c,label,cx,ly2,ls,aligned?C.green:C.gold)}}
function tape(c,cx,y,w,h,heading){panel(c,cx-w/2,y-h/2,w,h,12);c.save();rr(c,cx-w/2,y-h/2,w,h,12);c.clip();
var names={0:'N',45:'NE',90:'E',135:'SE',180:'S',225:'SW',270:'W',315:'NW'};for(var d=-60;d<=60;d+=5){
var hd=((M.round(heading/5)*5+d)%360+360)%360;
var diff=hd-heading;if(diff>180)diff-=360;if(diff<-180)diff+=360;
var x=cx+diff*w/110;if(x<cx-w/2||x>cx+w/2)continue;var major=hd%45===0;
line(c,x,y-h/2+4,x,y-h/2+(major?h*.34:h*.2),
major?C.gold:'rgba(255,243,214,.55)',major?3:1.6);
if(x<cx-w/2+18||x>cx+w/2-18)continue;
if(major)txt(c,names[hd],x,y+h*.2,h*.42,hd===0?C.magenta:C.cream);
else if(hd%30===0)txt(c,String(hd/10),x,y+h*.2,h*.3,C.muted)}c.restore();
poly(c,[[cx-9,y-h/2-2],[cx+9,y-h/2-2],[cx,y-h/2+12]],C.gold)}
function readout(c,x,y,w,h,label,value,unit,accent){
panel(c,x,y,w,h,14);fs(c,accent);c.fillRect(x,y+10,5,h-20);
txt(c,label,x+16,y+h*.24,h*.24,C.muted,'left');txt(c,value,x+16,y+h*.66,h*.52,C.cream,'left');
c.font='900 '+(h*.52)+'px '+FONT;
txt(c,unit,x+22+c.measureText(String(value)).width,y+h*.72,h*.26,accent,'left')}
function drawChase(c,W,H,state,world){var s=sView(state),t=s.time,hor=H*.545,aligned=alignedOf(s);
sky(c,W,H,t,hor,s.weather);c.save();c.translate(clamp(s.bank,-50,50)*W*.0016,clamp(s.pitch,-20,20)*H*.0022);
terrain(c,W,H,t,hor,s.heading);c.restore();for(var ti=0;ti<3;ti++){c.save();c.globalAlpha=.55;plane(c,W*((hash(ti*7+1)+t*.008*(ti+1))%1),H*(.3+ti*.07),W*.07,H*.09,{bank:ti*9-9,pitch:0},t,1);c.restore()}c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
for(var p=0;p<3;p++){// river of light
ss(c,'rgba('+(aligned?'82,255,170':'46,230,200')+','+(.16-p*.045)+')');
c.lineWidth=H*(.075-p*.02);bp(c);c.moveTo(W*.5,H*.86);
c.bezierCurveTo(W*.47,H*.62,W*.55,H*.48,W*.5,H*.345);
c.bezierCurveTo(W*.46,H*.26,W*.53,H*.2,W*.52,H*.13);c.stroke()}c.restore();
var nt=s.nextTilt===null?-s.tilt:s.nextTilt;
ring(c,W*.525,H*.145,H*.055,-nt,aligned,t,'',.75);
ring(c,W*.54,H*.225,H*.09,nt,aligned,t,'',.9);
if(s.rival){for(var gt=0;gt<3;gt++)line(c,W*(.56-gt*.025),H*(.785+gt*.008),
W*(.63-gt*.01),H*(.74+gt*.01),'rgba(46,230,200,'+(.55-gt*.15)+')',4-gt);
c.save();c.globalAlpha=.5;var gs={bank:s.tilt,pitch:0};
plane(c,W*.67,H*.7,W*.17,H*.23,gs,t,1);c.restore();
var gl='GHOST '+String(s.rival.pilot).toUpperCase();
panel(c,W*.635,H*.598,W*.17,H*.042,9,'rgba(5,22,34,.82)','rgba(46,230,200,.8)');
txt(c,gl,W*.72,H*.62,H*.022,C.aqua)}
plane(c,W*.5,H*.665,W*.58,H*.58,s,t);
ring(c,W*.5,H*.35,H*.185,s.tilt,aligned,t,'',1);
if(state&&state.demo)return;var px=28;
readout(c,px,22,W*.205,H*.118,'ALTITUDE',fmt(s.altitude),'FT',C.aqua);
readout(c,W-px-W*.205,22,W*.205,H*.118,'AIRSPEED',fmt(s.speed),'KT',C.gold);
tape(c,W*.5,H*.062,W*.34,H*.082,s.heading);
var hdgTxt='HDG '+pad(s.heading,3)+'°'+(s.ringsTotal>0?
'  •  NEXT RING '+M.min(s.ringIndex+1,s.ringsTotal)+'/'+s.ringsTotal:'')+
(s.nav?'  •  '+(s.nav.d>=1000?(s.nav.d/1000).toFixed(1)+'KM':M.round(s.nav.d)+'M')+
' @'+pad(s.nav.b,3)+'°':'');
c.font='900 '+(H*.042)+'px '+FONT;var hdgW=c.measureText(hdgTxt).width+40;
panel(c,W*.5-hdgW/2,H*.112,hdgW,H*.062,10);
txt(c,hdgTxt,W*.5,H*.144,H*.042,C.cream);var chip=[];
if(s.from||s.to)chip.push('MAIL '+String(s.from||'?')+' → '+String(s.to||'?'));
else if(s.routeName)chip.push(String(s.routeName).toUpperCase());
var wl=wLabel(s.weather);if(wl)chip.push(wl);
if(s.windSpeed)chip.push('WIND '+pad(s.windDir,3)+'°/'+fmt(s.windSpeed)+'KT');
if(s.rival){var gd=s.ringIndex-s.ringsTotal*M.min(1,s.time/(s.rival.timeSec||1));
chip.push('GHOST '+String(s.rival.pilot).toUpperCase()+' '+M.abs(gd).toFixed(1)+' RINGS '+(gd>=0?'BEHIND':'AHEAD'))}
if(chip.length){var ct=chip.join('   •   ');c.font='900 '+(H*.026)+'px '+FONT;
var cw=c.measureText(ct).width+36;panel(c,W*.5-cw/2,H*.185,cw,H*.045,10,'rgba(5,22,34,.66)');
txt(c,ct,W*.5,H*.208,H*.026,C.muted)}
var sys=root.AP_SYSTEMS;
if(sys&&!s.demo){var msg='📻 '+sys.chatter('aurora',s.weather==='storm'?'storm':aligned?'ring':'aurora',{wind:M.round(s.windSpeed),rings:s.ringIndex,tilt:M.round(s.tilt)});
c.font='900 '+(H*.022)+'px '+FONT;var mw=c.measureText(msg).width+32;
panel(c,W*.5-mw/2,H*.238,mw,H*.038,9);txt(c,msg,W*.5,H*.258,H*.022,C.cream)}
var bw=W*.205,by=H*.79;panel(c,px,by,bw,H*.185,14);
[['FUEL',s.fuel,s.fuel<.22?C.red:C.aqua],['HULL',s.hull,s.hull<.35?C.red:C.green],
['CARGO',s.cargo,s.cargo<.5?C.red:C.magenta],['THROTTLE',s.throttle,C.gold]]
.forEach((row,i)=>{var ry=by+H*(.026+i*.043);
txt(c,row[0],px+14,ry,H*.024,C.muted,'left');
txt(c,M.round(row[1]*100)+'%',px+bw-14,ry,H*.028,C.cream,'right');
bar(c,px+14,ry+H*.016,bw-28,H*.016,row[1],row[2]);
if(i===2)for(var q=0;q<5;q++){var cx2=px+bw*.4+q*17,cy2=ry-H*.014,ok=q+1<=row[1]*5;
fs(c,ok?C.gold:'rgba(255,61,138,.3)');c.fillRect(cx2,cy2,14,14);
c.lineWidth=1.6;ss(c,ok?'#7a4a00':C.magenta);c.strokeRect(cx2,cy2,14,14);
txt(c,ok?'✓':'×',cx2+7,cy2+7,12,ok?'#7a4a00':C.magenta)}});var rx=W-px-bw;panel(c,rx,by,bw,H*.185,14);
txt(c,'SCORE',rx+14,by+H*.034,H*.024,C.muted,'left');
txt(c,fmt(s.score),rx+bw-14,by+H*.042,H*.052,C.gold,'right');
txt(c,'RINGS',rx+14,by+H*.1,H*.024,C.muted,'left');
txt(c,s.ringsTotal>0?M.min(s.ringIndex,s.ringsTotal)+' / '+s.ringsTotal
:String(s.ringIndex),rx+bw-14,by+H*.108,H*.045,aligned?C.green:C.cream,'right');
txt(c,'TIME',rx+14,by+H*.155,H*.024,C.muted,'left');
txt(c,fTime(s.time),rx+bw-14,by+H*.158,H*.036,C.cream,'right');
var gw=W*.4,gx=W*.5-gw/2,gy=H*.845,gh=H*.115;panel(c,gx,gy,gw,gh,16,'rgba(5,22,34,.88)',
aligned?C.n9:'rgba(255,61,138,.8)');
txt(c,aligned?'✓ IN TOLERANCE ±12° — RING OPEN':'OUT OF TOLERANCE ±12° — RING SHUT',
W*.5,gy+gh*.17,H*.033,aligned?C.green:C.gold);
txt(c,'BANK '+(s.bank>0?'+':'')+M.round(s.bank)+'°',gx+16,gy+gh*.42,H*.023,C.gold,'left');
txt(c,'CURRENT '+(s.tilt>0?'+':'')+M.round(s.tilt)+'°',gx+gw-16,gy+gh*.42,
H*.023,C.magenta,'right');var ty=gy+gh*.68,tx0=gx+gw*.09,tw=gw*.82;
function toX(deg){return tx0+(clamp(deg,-45,45)+45)/90*tw}
rr(c,toX(s.tilt-11.8),ty-gh*.13,toX(s.tilt+11.8)-toX(s.tilt-11.8),gh*.26,6);
fs(c,aligned?'rgba(82,255,170,.4)':'rgba(255,61,138,.35)');c.fill();
rr(c,toX(s.tilt-5.7),ty-gh*.13,toX(s.tilt+5.7)-toX(s.tilt-5.7),gh*.26,6);
fs(c,'rgba(82,255,170,.65)');c.fill();
line(c,tx0,ty,tx0+tw,ty,'rgba(255,243,214,.6)',3);[-45,-30,-15,0,15,30,45].forEach(d=>{
line(c,toX(d),ty-gh*.09,toX(d),ty+gh*.09,'rgba(255,243,214,.6)',2);
txt(c,(d>0?'+':'')+d+'°',toX(d),gy+gh*.88,H*.02,C.muted)});var txp=toX(s.tilt);
poly(c,[[txp,ty-gh*.2],[txp+9,ty],[txp,ty+gh*.2],[txp-9,ty]],C.magenta);
c.save();c.translate(toX(s.bank),ty);c.rotate(clamp(s.bank,-45,45)*M.PI/180);
poly(c,[[-gw*.055,0],[0,-gh*.1],[gw*.055,0],[0,gh*.07]],
aligned?C.green:C.gold);c.restore();if(s.warning&&M.sin(t*7)>-.95){
panel(c,W*.5-W*.14,H*.288,W*.28,H*.055,10,'rgba(120,10,20,.88)',C.red);
txt(c,"⚠ "+String(s.warning).toUpperCase(),W*.5,H*.316,H*.034,'#fff')}
if(state&&state.cover){panel(c,W*.29,H*.808,W*.42,H*.04,10,'rgba(5,22,34,.82)',C.g8);
txt(c,'AURORA POST · A/D BANK · W/S PITCH · SHIFT THROTTLE · C COCKPIT',W*.5,H*.828,H*.024,C.cream)}}function dial(c,x,y,r,title){
var g=c.createRadialGradient(x-r*.3,y-r*.35,r*.1,x,y,r*1.12);
g.addColorStop(0,'#2b4a5a');g.addColorStop(.75,'#10262f');g.addColorStop(1,'#050f16');
disc(c,x,y,r*1.09,g);c.lineWidth=M.max(2,r*.045);ss(c,C.gold);c.stroke();
disc(c,x,y,r*.94,'#081a26');ss(c,'rgba(46,230,200,.5)');c.lineWidth=1.6;c.stroke();
for(var i=0;i<4;i++){var a=i*1.5708+.7854;disc(c,x+M.cos(a)*r*1.02,y+M.sin(a)*r*1.02,r*.035,'#cfe8e2')}
if(title)dialTitle(c,x,y,r,title);c.save();bp(c);c.arc(x,y,r*.94,0,TAU);c.clip();
fs(c,'rgba(255,255,255,.09)');bp(c);
c.ellipse(x-r*.38,y-r*.5,r*.55,r*.26,-.6,0,TAU);c.fill();c.restore()}function dialTitle(c,x,y,r,title){var ts=fitSize(c,title,r*.18,r*1.42);
c.font='900 '+ts+'px '+FONT;var tw=c.measureText(String(title)).width;
panel(c,x-tw/2-9,y+r*.7-r*.14,tw+18,r*.28,7,'rgba(6,20,30,.88)',
'rgba(46,230,200,.35)');txt(c,title,x,y+r*.7,ts,C.muted)}
function needle(c,x,y,r,ang,col,w){
c.save();c.translate(x,y);c.rotate(ang);fs(c,col||C.gold);
bp(c);c.moveTo(-r*.14,w||r*.05);c.lineTo(r*.82,0);
c.lineTo(-r*.14,-(w||r*.05));c.closePath();c.fill();c.restore();
disc(c,x,y,r*.09,C.cream);disc(c,x,y,r*.045,C.ink)}function ticks(c,x,y,r,a0,a1,n,labelFn,every){
for(var i=0;i<=n;i++){var a=a0+(a1-a0)*i/n,maj=i%(every||5)===0;
line(c,x+M.cos(a)*r*.8,y+M.sin(a)*r*.8,x+M.cos(a)*r*.92,
y+M.sin(a)*r*.92,maj?C.cream:'rgba(255,243,214,.5)',maj?3:1.6);
if(maj&&labelFn)txt(c,labelFn(i/n),x+M.cos(a)*r*.63,
y+M.sin(a)*r*.63,r*.2,C.cream)}}function drawCockpit(c,W,H,state){
var s=sView(state),t=s.time,hor=H*.5,aligned=alignedOf(s);c.save();c.translate(W/2,H*.42);c.rotate(-clamp(s.bank,-50,50)*.0114);c.scale(1.16,1.16);c.translate(-W/2,-H*.42);sky(c,W,H,t,hor,s.weather);c.translate(clamp(s.bank,-50,50)*W*.0016,clamp(s.pitch,-20,20)*H*.0022);terrain(c,W,H,t,hor,s.heading);c.restore();ring(c,W*.5,H*.3,H*.17,s.tilt,aligned,t,
s.ringsTotal>0?'NEXT RING '+M.min(s.ringIndex+1,s.ringsTotal)+'/'+s.ringsTotal+
(s.nav?' '+(s.nav.d>=1000?(s.nav.d/1000).toFixed(1)+'KM':M.round(s.nav.d)+'M')+
' @'+pad(s.nav.b,3)+'°':'')
:'AURORA RING',1,.82);// windshield frame
poly(c,[[0,0],[W*.045,0],[W*.075,H*.62],[0,H*.62]],'#0a1c28');
poly(c,[[W,0],[W*.955,0],[W*.925,H*.62],[W,H*.62]],'#0a1c28');
c.fillRect(0,0,W,H*.055);c.fillRect(W*.494,0,W*.012,H*.055);
line(c,W*.045,H*.055,W*.075,H*.62,'rgba(255,201,77,.75)',3);
line(c,W*.955,H*.055,W*.925,H*.62,'rgba(255,201,77,.75)',3);fs(c,'rgba(10,28,40,.92)');
rr(c,W*.09,H*.065,W*.15,H*.075,10);c.fill();rr(c,W*.76,H*.065,W*.15,H*.075,10);c.fill();txt(c,'BANK '+(s.bank>=0?'+':'')+M.round(s.bank)+'°',W*.165,H*.103,H*.034,aligned?C.green:C.magenta);txt(c,'CURRENT '+(s.tilt>=0?'+':'')+M.round(s.tilt)+'°',W*.835,H*.103,H*.034,C.aqua);
txt(c,'AURORA POST',W*.5,H*.028,H*.03,C.gold);
var routeTxt=(s.from&&s.to)?String(s.from)+' → '+String(s.to):'MAIL RUN';
c.font='900 '+(H*.024)+'px '+FONT;var routeW=c.measureText(routeTxt).width+32;
panel(c,W*.5-routeW/2,H*.082-H*.021,routeW,H*.042,9,'rgba(5,22,34,.72)');
txt(c,routeTxt,W*.5,H*.082,fitSize(c,routeTxt,H*.024,W*.4),C.muted);
var err=M.round(s.tilt-s.bank),guide='ROLL Δ '+(err>=0?'+':'')+err+'° '+(aligned?
'— IN TOLERANCE ±12°, HOLD BANK':(err>0?'RIGHT':'LEFT')+' — MATCH THE CURRENT');
c.font='900 '+(H*.03)+'px '+FONT;var gw2=c.measureText(guide).width+40;
panel(c,W*.5-gw2/2,H*.132,gw2,H*.052,10,'rgba(5,22,34,.88)',
aligned?C.n9:C.m9);
txt(c,guide,W*.5,H*.158,H*.03,aligned?C.green:C.gold);
// nose + prop silhouette; dashboard covers its base
poly(c,[[W*.44,H*.63],[W*.475,H*.535],[W*.5,H*.512],[W*.525,H*.535],[W*.56,H*.63]],
'#0d2836','rgba(255,201,77,.8)',2.5);c.save();c.globalAlpha=.5;
ss(c,C.cream);c.lineWidth=3;bp(c);
c.ellipse(W*.5,H*.522,W*.05,H*.062,0,0,TAU);c.stroke();var pa=t*42;
line(c,W*.5-M.cos(pa)*W*.048,H*.522-M.sin(pa)*H*.06,
W*.5+M.cos(pa)*W*.048,H*.522+M.sin(pa)*H*.06,C.cream,4);c.restore();
disc(c,W*.5,H*.522,H*.017,C.gold);var dy=H*.585;// dashboard
bp(c);c.moveTo(0,H);c.lineTo(0,dy+H*.05);
c.quadraticCurveTo(W*.5,dy-H*.045,W,dy+H*.05);c.lineTo(W,H);c.closePath();
fs(c,grad(c,0,dy,0,H,[[0,'#17394a'],[.12,'#0d2836'],[1,'#050f18']]));
c.fill();ss(c,C.gold);c.lineWidth=3.5;c.stroke();var r=H*.104,gy=H*.745;
var gx=[.115,.295,.475,.655,.835].map(f=>W*f);
dial(c,gx[0],gy,r,'');// ASI with coloured bands
[[0,.28,C.red],[.28,.42,C.cream],[.42,.78,C.green],[.78,.9,C.gold],
[.9,1,C.red]].forEach(b=>{bp(c);c.arc(gx[0],gy,r*.86,2.356+b[0]*4.712,2.356+b[1]*4.712);
c.lineWidth=r*.09;ss(c,b[2]);c.stroke()});ticks(c,gx[0],gy,r,2.356,2.356+4.712,20,
function(f){return String(M.round(f*20))},2);
needle(c,gx[0],gy,r,2.356+clamp(s.speed,0,200)/200*4.712,C.gold);
txt(c,fmt(s.speed),gx[0],gy+r*.36,r*.32,C.cream);dialTitle(c,gx[0],gy,r,'AIRSPEED ×10 KT');dial(c,gx[1],gy,r,'');// attitude
c.save();bp(c);c.arc(gx[1],gy,r*.92,0,TAU);c.clip();
c.translate(gx[1],gy);c.rotate(-clamp(s.bank,-60,60)*M.PI/180);var po=clamp(s.pitch,-25,25)*r*.022;
fs(c,grad(c,0,-r,0,r,[[0,'#1d7f96'],[.5,'#7fd8cf'],[.52,'#8a5a2e'],
[1,'#4a2f18']]));c.fillRect(-r*1.4,-r*1.4+po,r*2.8,r*2.8);
fs(c,C.cream);c.fillRect(-r*1.4,po-1.5,r*2.8,3);
[-20,-10,10,20].forEach(d=>{var w2=M.abs(d)===10?r*.34:r*.2;c.fillRect(-w2/2,po-d*r*.022-1.2,w2,2.4)});
c.restore();ss(c,C.gold);c.lineWidth=r*.07;c.lineCap='round';
bp(c);c.moveTo(gx[1]-r*.58,gy);c.lineTo(gx[1]-r*.18,gy);
c.lineTo(gx[1]-r*.18,gy+r*.13);c.moveTo(gx[1]+r*.58,gy);
c.lineTo(gx[1]+r*.18,gy);c.lineTo(gx[1]+r*.18,gy+r*.13);c.stroke();disc(c,gx[1],gy,r*.07,C.gold);
poly(c,[[gx[1]-r*.09,gy-r*.98],[gx[1]+r*.09,gy-r*.98],[gx[1],gy-r*.8]],C.gold);
dialTitle(c,gx[1],gy,r,'ATTITUDE');dial(c,gx[2],gy,r,'');// altimeter
ticks(c,gx[2],gy,r,-1.5708,4.7124,10,
function(f){return String(M.round(f*10)%10)},1);
needle(c,gx[2],gy,r*.62,-1.5708+(s.altitude%10000)/10000*TAU,C.aqua,r*.07);
needle(c,gx[2],gy,r,-1.5708+(s.altitude%1000)/1000*TAU,C.gold);
panel(c,gx[2]-r*.48,gy+r*.18,r*.96,r*.38,6,'rgba(0,0,0,.75)','rgba(255,201,77,.7)');
txt(c,fmt(s.altitude),gx[2],gy+r*.38,r*.36,C.gold);dialTitle(c,gx[2],gy,r,'ALTITUDE FT');dial(c,gx[3],gy,r,'');// compass card
var names=['N','3','6','E','12','15','S','21','24','W','30','33'];
for(var k=0;k<36;k++){var a=(k*10-s.heading)*M.PI/180,maj=k%3===0;
line(c,gx[3]+M.sin(a)*r*.8,gy-M.cos(a)*r*.8,gx[3]+M.sin(a)*r*.92,gy-M.cos(a)*r*.92,
maj?C.cream:'rgba(255,243,214,.45)',maj?3:1.5);if(maj)txt(c,names[k/3],gx[3]+M.sin(a)*r*.62,gy-M.cos(a)*r*.62,r*.24,
k===0?C.magenta:C.cream)}
poly(c,[[gx[3]-r*.09,gy-r*.99],[gx[3]+r*.09,gy-r*.99],[gx[3],gy-r*.8]],C.gold);
panel(c,gx[3]-r*.44,gy-r*.19,r*.88,r*.38,6,'rgba(0,0,0,.78)','rgba(255,201,77,.7)');
txt(c,pad(s.heading,3)+'°',gx[3],gy,r*.36,C.gold);dialTitle(c,gx[3],gy,r,'HEADING');
var fpm=M.abs(s.vspeed)<=35?s.vspeed*196.85:s.vspeed;
dial(c,gx[4],gy,r,'');ticks(c,gx[4],gy,r,2.356,2.356+4.712,16,function(f){
var v=M.round((f*4000-2000)/1000);return(v>0?'+':'')+v},4);
needle(c,gx[4],gy,r,2.356+(clamp(fpm,-2000,2000)+2000)/4000*4.712,
fpm>=0?C.green:C.gold);txt(c,(fpm>0?'+':'')+fmt(fpm),gx[4],gy+r*.3,r*.31,C.cream);
dialTitle(c,gx[4],gy,r,'VERT SPEED ×1000 FPM');var ly=H*.912,lr=H*.052;// fuel gauge
dial(c,W*.115,ly,lr,'');txt(c,'FUEL',W*.115,ly+lr*1.32,H*.02,C.muted);ticks(c,W*.115,ly,lr,2.618,2.618+4.189,8,function(f){
return['E','','1/4','','1/2','','3/4','F'][M.round(f*7)]||''},1);
needle(c,W*.115,ly,lr,2.618+s.fuel*4.189,s.fuel<.22?C.red:C.gold);
txt(c,M.round(s.fuel*100)+'%',W*.115,ly+lr*.34,lr*.42,C.cream);
var wx=W*.215,wy=H*.862,ww=W*.3,wh=H*.122;// warning annunciator
panel(c,wx,wy,ww,wh,12,'rgba(4,16,26,.92)','rgba(255,201,77,.65)');
[['STALL',s.stalled||(s.speed>0&&s.speed<s.stallKt),C.red],['FUEL LOW',s.fuel<.22,C.red],
['HULL',s.hull<.4,C.gold2],[aligned?'RING OPEN':'RING SHUT',true,aligned?C.green:C.magenta],
['TILT '+(s.tilt>0?'+':'')+M.round(s.tilt)+'°',!aligned,C.magenta],
['WIND',s.windSpeed>=18,C.gold]].forEach((L,i)=>{
var lx=wx+ww*(.045+(i%3)*.325),lyy=wy+wh*(.14+M.floor(i/3)*.46);var on=L[1]&&(L[2]!==C.red||M.sin(t*7)>-.95);
rr(c,lx,lyy,ww*.3,wh*.36,7);fs(c,on?L[2]:'rgba(255,255,255,.08)');c.fill();
ss(c,'rgba(255,255,255,.35)');c.lineWidth=1.4;c.stroke();
txt(c,L[0],lx+ww*.15,lyy+wh*.185,M.min(H*.024,ww*.052),
on?'#10131a':'rgba(207,232,226,.5)')});
if(s.warning)txt(c,'⚠ '+String(s.warning).toUpperCase(),wx+ww/2,wy-H*.02,H*.026,C.red);
var qx=W*.545,qy=H*.862,qw=W*.13,qh=H*.122;// throttle quadrant
panel(c,qx,qy,qw,qh,12,'rgba(4,16,26,.92)','rgba(255,201,77,.65)');
txt(c,'THROTTLE',qx+qw-8,qy+qh*.14,H*.022,C.muted,'right');
line(c,qx+qw*.3,qy+qh*.88,qx+qw*.3,qy+qh*.36,'rgba(255,243,214,.5)',3);var levY=qy+qh*(.88-s.throttle*.5);
line(c,qx+qw*.3,qy+qh*.88,qx+qw*.3,levY,C.cream,5);disc(c,qx+qw*.3,levY,H*.014,C.gold);
txt(c,M.round(s.throttle*100)+'%',qx+qw*.68,qy+qh*.55,H*.038,C.gold);
txt(c,'RPM '+fmt(s.rpm>1.5?s.rpm:600+(s.rpm||s.throttle*.82)*2400),
qx+qw*.68,qy+qh*.82,H*.021,C.muted);var sx=W*.695,sy=H*.862,sw=W*.185,sh=H*.122;// score stack
panel(c,sx,sy,sw,sh,12,'rgba(4,16,26,.92)','rgba(46,230,200,.6)');[['SCORE',fmt(s.score),C.gold,.22],
['RINGS',s.ringsTotal>0?M.min(s.ringIndex,s.ringsTotal)+' / '+s.ringsTotal
:String(s.ringIndex),aligned?C.green:C.cream,.55],
['TIME',fTime(s.time),C.cream,.85]].forEach(row=>{txt(c,row[0],sx+14,sy+sh*row[3],H*.021,C.muted,'left');
txt(c,row[1],sx+sw-14,sy+sh*(row[3]+.02),H*.034,row[2],'right')});
txt(c,'CARGO '+M.round(s.cargo*100)+'%',W*.985,H*.885,H*.019,C.magenta,'right');bar(c,W*.9,H*.905,W*.09,H*.02,s.cargo,s.cargo<.5?C.red:C.magenta);
txt(c,'HULL '+M.round(s.hull*100)+'%',W*.945,H*.955,H*.028,C.cream)}
var FALLBACK=['Aurora Reach','Ember Coast','Violet Steppe','Teal Fjords',
'Gold Harvest','Magenta Dunes','Pine Kingdom','River Crown','Storm Islands',
'Crystal Tundra','Lantern Delta','Sunset Highlands'];function wView(world){world=world||{};var counts={};
try{if(typeof world.counts==='function')counts=world.counts()||{}}catch(e){}
var regions=world.regions||[],fields=world.airfields||[],routes=world.routes||[];
return{regions,fields,routes,legs:world.legs||[],
nR:num(pick(counts,['regions','regionCount'],regions.length||12),12),
nF:num(pick(counts,['airfields','airfieldCount'],fields.length||48),48),
nL:num(pick(counts,['legs','legCount','routes','routeCount'],
routes.length>60?routes.length:2880),2880),
rings:counts.rings||17460}}function rName(r,i){if(!r)return FALLBACK[i%12];
return typeof r==='string'?r:String(pick(r,['name','title','label','id'],FALLBACK[i%12]))}
function drawMap(c,W,H,world,sel,passport){var v=wView(world);
fs(c,grad(c,0,0,0,H,[[0,'#06202f'],[.55,'#0a3542'],[1,'#071826']]));
c.fillRect(0,0,W,H);aurora(c,W,H*.55,2.4);txtS(c,'AURORA POST',W*.035,H*.062,H*.052,C.gold,'left');
txt(c,'THE CHECKED MAIL NETWORK',W*.037,H*.112,H*.024,C.muted,'left');
[[fmt(v.nR),'REGIONS',C.aqua],[fmt(v.nF),'AIRFIELDS',C.gold],
[fmt(v.nL),'CHECKED LEGS',C.magenta]].forEach((st,i)=>{
var x=W*(.47+i*.175);panel(c,x,H*.018,W*.16,H*.115,14,'rgba(4,20,32,.88)');
txt(c,st[0],x+W*.08,H*.066,H*.062,st[2]);txt(c,st[1],x+W*.08,H*.112,H*.022,C.cream)});
var mx=W*.035,my=H*.155,mw=W*.93,mh=H*.54;
panel(c,mx-8,my-8,mw+16,mh+16,18,'rgba(10,44,56,.92)','rgba(255,201,77,.8)');
c.save();rr(c,mx,my,mw,mh,12);c.clip();fs(c,grad(c,mx,my,mx,my+mh,[[0,'#0d4a5c'],[1,'#082f42']]));
c.fillRect(mx,my,mw,mh);ss(c,'rgba(159,216,210,.18)');c.lineWidth=1.4;
for(var i=0;i<=12;i++){bp(c);c.moveTo(mx+mw*i/12,my);c.lineTo(mx+mw*i/12,my+mh);c.stroke()}
for(var j=0;j<=8;j++){bp(c);c.moveTo(mx,my+mh*j/8);c.lineTo(mx+mw,my+mh*j/8);c.stroke()}
var selR=-1,selF=-1,selTo=-1,selLeg=null;
if(typeof sel==='number'&&v.legs.length){selLeg=v.legs[((sel%v.legs.length)+v.legs.length)%v.legs.length];
v.fields.forEach((f,q)=>{if(f&&selLeg&&f.id===selLeg.from)selF=q;
if(f&&selLeg&&f.id===selLeg.to)selTo=q})}
else if(typeof sel==='number')selF=sel;else if(sel&&typeof sel==='object'){
selR=num(pick(sel,['region','regionIndex'],-1),-1);
selF=num(pick(sel,['airfield','airfieldIndex','index'],-1),-1);
if(sel.id!==undefined)v.fields.forEach((f,q)=>{if(f&&f.id===sel.id)selF=q})
}else if(sel!==undefined&&sel!==null)
v.fields.forEach((f,q)=>{if(f&&(f.id===sel||f.code===sel))selF=q});
var cols=['#14606e','#7a4a2e','#5b3a7a','#0f6b5c','#8a6a1e','#7a2a5c',
'#1e5c46','#2a5c7a','#4a3a8a','#3a6b7a','#6b4a2a','#7a3a3a'];for(var ri=0;ri<12;ri++){
var col=ri%4,row=2-M.floor(ri/4),x0=mx+col*mw/4,y0=my+row*mh/3,
cw=mw/4,ch=mh/3;bp(c);for(var e=0;e<4;e++)for(var st2=0;st2<7;st2++){
var f=st2/7,wob=(hash(ri*40+e*9+st2)-.5)*M.min(cw,ch)*.09,px,py;
if(e===0){px=x0+f*cw;py=y0+wob}else if(e===1){px=x0+cw+wob;py=y0+f*ch}
else if(e===2){px=x0+cw-f*cw;py=y0+ch+wob}else{px=x0+wob;py=y0+ch-f*ch}
if(e===0&&st2===0)c.moveTo(px,py);else c.lineTo(px,py)}c.closePath();c.globalAlpha=ri===selR?.95:.78;
fs(c,cols[ri]);c.fill();c.globalAlpha=1;c.lineWidth=ri===selR?4:2;
ss(c,ri===selR?C.gold:'rgba(255,243,214,.45)');c.stroke();
var rnm=rName(v.regions[ri],ri).toUpperCase();
txtS(c,rnm,x0+cw/2+cw*.045,y0+ch*.13,
fitSize(c,rnm,M.min(H*.027,cw*.085),cw*.8),C.cream);
txt(c,v.regions[ri]&&v.regions[ri].code?String(v.regions[ri].code):pad(ri+1,2),
x0+12,y0+ch*.13,H*.018,C.gold,'left')}c.save();c.globalCompositeOperation='lighter';// great river
ss(c,'rgba(46,230,200,.35)');c.lineWidth=H*.006;c.lineCap='round';
bp(c);c.moveTo(mx+mw*.06,my+mh*.92);
c.bezierCurveTo(mx+mw*.3,my+mh*.55,mx+mw*.55,my+mh*.78,mx+mw*.72,my+mh*.4);
c.bezierCurveTo(mx+mw*.83,my+mh*.16,mx+mw*.92,my+mh*.2,mx+mw*.97,my+mh*.05);c.stroke();c.restore();
var pts=[],bounds=null;
v.fields.forEach(f=>{if(f&&isFinite(f.x)&&isFinite(f.z)){
if(!bounds)bounds=[f.x,f.x,f.z,f.z];
bounds[0]=M.min(bounds[0],f.x);bounds[1]=M.max(bounds[1],f.x);
bounds[2]=M.min(bounds[2],f.z);bounds[3]=M.max(bounds[3],f.z)}});
for(var fi=0;fi<48;fi++){var fld=v.fields[fi];
if(bounds&&fld&&isFinite(fld.x)&&isFinite(fld.z)){
var padX=(bounds[1]-bounds[0])*.06+1,padZ=(bounds[3]-bounds[2])*.06+1;
pts.push([mx+(fld.x-bounds[0]+padX)/(bounds[1]-bounds[0]+2*padX)*mw,
my+(1-(fld.z-bounds[2]+padZ)/(bounds[3]-bounds[2]+2*padZ))*mh])
}else if(fld&&isFinite(fld.x)&&isFinite(fld.y)&&M.abs(fld.x)<=1.2&&M.abs(fld.y)<=1.2){
pts.push([mx+fld.x*mw,my+fld.y*mh])
}else{var reg=M.floor(fi/4)%12,slot=fi%4;
pts.push([mx+(reg%4+.22+(slot%2)*.52+hash(fi*7+1)*.1)*mw/4,
my+(2-M.floor(reg/4)+.3+M.floor(slot/2)*.42+hash(fi*7+2)*.08)*mh/3])}}pts=pts.map(p=>[clamp(p[0],mx+38,mx+mw-38),clamp(p[1],my+38,my+mh-38)]);c.lineWidth=1.8;
function arc(a,b,colr,alpha,bd){if(!pts[a]||!pts[b])return;
ss(c,colr);c.globalAlpha=alpha;bp(c);c.moveTo(pts[a][0],pts[a][1]);
c.quadraticCurveTo((pts[a][0]+pts[b][0])/2,
(pts[a][1]+pts[b][1])/2-M.hypot(pts[b][0]-pts[a][0],pts[b][1]-pts[a][1])*(bd||.16),
pts[b][0],pts[b][1]);c.stroke();c.globalAlpha=1}c.lineWidth=1.5;for(var gi=0;gi<48;gi++)for(var gj=gi+1;gj<gi+4-(gi%4);gj++){
arc(gi,gj,C.g8,.5,.03);arc(gi,gj,'rgba(46,230,200,.85)',.38,.21)}
if(selF>=0&&selTo>=0){c.lineWidth=4;arc(selF,selTo,C.magenta,.95);c.lineWidth=1.8}
for(var ai=0;ai<48;ai++){var p=pts[ai],f2=v.fields[ai],isSel=ai===selF||ai===selTo;
if(isSel){c.lineWidth=3.5;ss(c,C.gold);bp(c);c.arc(p[0],p[1],H*.024,0,TAU);c.stroke();
ss(c,'rgba(255,61,138,.85)');bp(c);c.arc(p[0],p[1],H*.034,0,TAU);c.stroke()}
c.save();c.translate(p[0],p[1]);c.rotate(hash(ai*13)*M.PI);fs(c,isSel?C.magenta:C.cream);
c.fillRect(-H*.016,-H*.004,H*.032,H*.008);c.restore();disc(c,p[0],p[1],isSel?6:4.2,isSel?C.magenta:C.gold);
c.lineWidth=1.6;ss(c,C.ink);c.stroke();
var code=f2?String(pick(f2,['code','id','name'],'A'+pad(ai+1,2))):'A'+pad(ai+1,2);
var codeY=p[1]-H*.02,bandY=my+(M.floor((p[1]-my)/(mh/3))+.13)*mh/3;
if(isSel)codeY=M.abs(p[1]-H*.058-bandY)<H*.02?p[1]+H*.062:p[1]-H*.058;
else if(M.abs(codeY-bandY)<H*.02)codeY=p[1]+H*.03;
txtS(c,code.slice(0,5).toUpperCase(),p[0],codeY,H*.017,
isSel?C.gold:'rgba(255,243,214,.95)')}c.restore();var crx=W*.408,cry=H*.082,crr=H*.04;// compass rose
ss(c,C.gold);c.lineWidth=2.2;bp(c);c.arc(crx,cry,crr,0,TAU);c.stroke();
for(var ci=0;ci<8;ci++){var ca=ci*M.PI/4,cl=ci%2?crr*.55:crr*.95;
poly(c,[[crx+M.sin(ca)*cl,cry-M.cos(ca)*cl],
[crx+M.sin(ca+1.5708)*crr*.14,cry-M.cos(ca+1.5708)*crr*.14],
[crx+M.sin(ca-1.5708)*crr*.14,cry-M.cos(ca-1.5708)*crr*.14]],
ci===0?C.magenta:C.cream)}txt(c,'N',crx,cry-crr*.58,H*.02,C.magenta);
var pp=passport||{done:0,chapters:[]};
// campaign passport: 72 missions/12 chapters, stamps = missions done
panel(c,mx,H*.71,mw,H*.16,14,'rgba(4,20,32,.92)','rgba(255,201,77,.8)');
txt(c,'CAMPAIGN PASSPORT — 72 MISSIONS · 12 CHAPTERS',mx+22,H*.738,H*.03,C.gold,'left');
txt(c,(pp.done||0)+'/72 STAMPED',mx+mw-22,H*.738,H*.03,C.aqua,'right');
pp.chapters.slice(0,12).forEach((ch,i)=>{var cx=mx+(i%6)*mw/6,
cy=H*(.762+M.floor(i/6)*.055),cw=mw/6-14,
nm=('CH'+(i+1)+' '+String(ch.regionName||'').split(' ')[0]).toUpperCase()+(ch.unlocked?'':' · LOCK');
txt(c,nm,cx+8,cy,fitSize(c,nm,H*.02,cw-40),ch.unlocked?C.cream:C.muted,'left');
txt(c,ch.done+'/6',cx+cw,cy,H*.02,ch.done>=6?C.green:C.gold,'right');
for(var q=0;q<6;q++){var sx=cx+14+q*22;disc(c,sx,cy+H*.026,7,
q<ch.done?C.gold:'rgba(255,255,255,.14)');c.lineWidth=1.6;
ss(c,ch.unlocked?C.g8:'rgba(159,216,210,.4)');
bp(c);c.arc(sx,cy+H*.026,7,0,TAU);c.stroke()}});
panel(c,mx,H*.885,mw,H*.095,14,'rgba(4,20,32,.9)');
var selTxt='SELECT AN AIRFIELD — EVERY LEG AUTOPILOT-CHECKED';
if(selLeg)selTxt=('LEG '+(sel+1)+': '+(selLeg.fromName||selLeg.from)+' → '+
(selLeg.toName||selLeg.to)+(selLeg.distanceKm?'  •  '+selLeg.distanceKm+' KM':'')+
(selLeg.par?'  •  PAR '+fTime(selLeg.par):'')).toUpperCase();else if(selF>=0&&selF<48){var sf=v.fields[selF];
selTxt=(sf?String(pick(sf,['name','code','id'],'Airfield '+(selF+1)))
:'Airfield '+(selF+1)).toUpperCase()+'  •  '+
rName(v.regions[M.floor(selF/4)%12],M.floor(selF/4)%12).toUpperCase()
}else if(selR>=0)selTxt=rName(v.regions[selR],selR).toUpperCase()+
'  •  4 AIRFIELDS';txt(c,selTxt,mx+22,H*.916,fitSize(c,selTxt,H*.034,mw-44),C.gold,'left');
txt(c,FOOT,mx+22,H*.955,H*.026,C.muted,'left')}function dView(data){var d=data||{};
if(typeof d.almanac==='function'){try{var a=d.almanac()||{},m={};
for(var k in d)m[k]=d[k];for(var k2 in a)m[k2]=a[k2];d=m}catch(e){}}
return{aircraft:d.aircraft||d.planes||[],medals:d.medals||[],
weather:d.weatherKinds||d.weather||[],entries:d.entries||d.pages||d.lines||[],
raw:d}}function medalD(c,x,y,r,tier,label,sub){
var cols={gold:['#ffe9a8','#ffb52e','#a86a00'],silver:['#fff','#c9d6dd','#6b7d88'],
bronze:['#ffd2a0','#c97e3f','#6e3f16'],aurora:['#bdf7ec','#2ee6c8','#0e6b5c']};
var col=cols[String(tier||'gold').toLowerCase()]||cols.gold;[-1,1].forEach(sgn=>{
poly(c,[[x+sgn*r*.18,y-r*.55],[x+sgn*r*.62,y-r*1.35],[x+sgn*r*.95,y-r*1.2],
[x+sgn*r*.45,y-r*.4]],sgn<0?C.magenta:C.teal2);
poly(c,[[x+sgn*r*.4,y-r*.95],[x+sgn*r*.72,y-r*1.28],[x+sgn*r*.82,y-r*1.18],
[x+sgn*r*.52,y-r*.85]],C.gold)});var g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);
g.addColorStop(0,col[0]);g.addColorStop(.6,col[1]);g.addColorStop(1,col[2]);
disc(c,x,y,r,g);c.lineWidth=r*.07;ss(c,col[2]);c.stroke();
bp(c);c.arc(x,y,r*.78,0,TAU);c.lineWidth=r*.035;ss(c,C.w7);c.stroke();
fs(c,'rgba(255,255,255,.92)');bp(c);
for(var i=0;i<10;i++){var a=-1.5708+i*.6283,rad=i%2?r*.24:r*.52;
if(i===0)c.moveTo(x+M.cos(a)*rad,y+M.sin(a)*rad);else c.lineTo(x+M.cos(a)*rad,y+M.sin(a)*rad)}
c.closePath();c.fill();if(label)txtS(c,label,x,y+r*1.28,r*.42,C.cream);
if(sub){c.font='900 '+(r*.3)+'px '+FONT;var sw=c.measureText(String(sub)).width;
panel(c,x-sw/2-12,y+r*1.66-r*.24,sw+24,r*.48,8,'rgba(5,22,34,.78)');
txt(c,sub,x,y+r*1.66,r*.3,C.cream)}}
function ink(c,s,x,y,size,align,col){txt(c,s,x,y,size,col||'#24303a',align||'left')}
function drawAlmanac(c,W,H,data,tab){var d=dView(data),tabs=['AIRCRAFT','WEATHER','MEDALS','RECORDS'],ti=0;
var selAc=-1;if(typeof tab==='number'){if(tab>3){ti=0;selAc=M.round(tab)}else ti=clamp(M.round(tab),0,3);if(ti===0)selAc=M.round(tab)}else if(typeof tab==='string')for(var i=0;i<4;i++)
if(tab.toUpperCase().indexOf(tabs[i].slice(0,4))===0)ti=i;
fs(c,grad(c,0,0,0,H,[[0,'#081c2c'],[1,'#0d3040']]));c.fillRect(0,0,W,H);aurora(c,W,H*.5,4.2);
txtS(c,'PILOT ALMANAC',W*.04,H*.06,H*.05,C.gold,'left');
txt(c,'AURORA POST  •  WINGS MATCH THE CURRENT, EVERY RING OPENS',
W*.042,H*.104,H*.022,C.muted,'left');var bx=W*.04,by=H*.168,bw=W*.92,bh=H*.775;
panel(c,bx-10,by-10,bw+20,bh+20,20,'#3a2418',C.g8);
[0,1].forEach(side=>{var px=bx+side*bw/2;fs(c,grad(c,px,by,px+bw/2,by,side===0?
[[0,'#e8d3a0'],[1,'#f7e8c3']]:[[0,'#f7e8c3'],[1,'#e2c98f']]));c.fillRect(px,by,bw/2,bh)});
fs(c,grad(c,W*.485,0,W*.515,0,[[0,'rgba(90,60,30,0)'],
[.5,'rgba(90,60,30,.45)'],[1,'rgba(90,60,30,0)']]));c.fillRect(W*.485,by,W*.03,bh);
ss(c,'rgba(120,85,40,.5)');c.lineWidth=2;c.strokeRect(bx+14,by+14,bw-28,bh-28);
tabs.forEach((name,i)=>{var tw=W*.17,tx=W*.04+i*(tw+W*.012);rr(c,tx,by-H*.045,tw,H*.05,9);
fs(c,i===ti?C.gold:'rgba(13,48,64,.92)');c.fill();
ss(c,'rgba(255,201,77,.8)');c.lineWidth=2;c.stroke();
txt(c,name,tx+tw/2,by-H*.019,H*.026,i===ti?'#20160a':C.cream)});
var x=bx+W*.035,y=by+H*.045,w=bw-W*.07,h=bh-H*.08;function card(cx,cy,cw,ch){rr(c,cx,cy,cw,ch,10);
fs(c,'rgba(20,96,110,.12)');c.fill();ss(c,'rgba(90,60,30,.45)');c.lineWidth=1.6;c.stroke()}
if(ti===0){ink(c,'THE FLEET — '+fmt(d.aircraft.length||12)+' MAIL PLANES',x,y,H*.036);
ink(c,'Speed, range and cargo decide which legs you can prove.',
x,y+H*.045,H*.022,'left','#5a6a72');var list=d.aircraft.length?d.aircraft:
Array.from({length:12},(_,i)=>({name:'Mail Plane '+(i+1)}));list.slice(0,12).forEach((ac,i)=>{
var cw=w/3-W*.014,ch=h*.215,cx=x+(i%3)*(w/3),
cy=y+H*.085+M.floor(i/3)*(ch+H*.018);card(cx,cy,cw,ch);if(i===selAc){rr(c,cx,cy,cw,ch,10);c.lineWidth=3.5;ss(c,C.magenta2);c.stroke()}
c.save();c.translate(cx+cw*.13,cy+ch*.25);c.rotate(-.12);
poly(c,[[-cw*.09,0],[cw*.1,-ch*.07],[cw*.12,0],[cw*.02,ch*.16],
[-cw*.02,ch*.16],[-cw*.04,0]],C.teal);
fs(c,C.magenta);c.fillRect(-cw*.09,-ch*.035,cw*.035,ch*.1);c.restore();
var acName=String(pick(ac,['name','title','id'],'Plane '+(i+1))).toUpperCase();
ink(c,acName,cx+cw*.26,cy+ch*.24,
fitSize(c,acName,M.min(H*.026,cw*.085),cw*.7));var spd=num(pick(ac,['cruiseKmh','speed','cruise','maxSpeed'],0),0);
var rng=num(pick(ac,['rangeKm','range','endurance'],0),0);
var cargo=num(pick(ac,['cargoKg','cargo','payload','capacity'],0),0);
[['SPD',spd?fmt(spd)+' KM/H':'—',clamp(spd/800,0,1),C.teal2],
['RNG',rng?fmt(rng)+' KM':'—',clamp(rng/4200,0,1),C.magenta2],
['CARGO',cargo?fmt(cargo)+' KG':'—',clamp(M.sqrt(cargo/18000),0,1),'#a86a00']
].forEach((sp,k)=>{var sy=cy+ch*(.48+k*.17);ink(c,sp[0],cx+cw*.05,sy,H*.018);
bar(c,cx+cw*.3,sy-H*.009,cw*.42,H*.018,sp[2],sp[3],'rgba(36,48,58,.18)');
ink(c,sp[1],cx+cw*.95,sy,H*.019,'right')})})}else if(ti===1){
ink(c,'WEATHER OF THE AURORA ROUTES',x,y,H*.036);
ink(c,'Wind tilts the current. Read it, match it, fly through.',
x,y+H*.045,H*.022,'left','#5a6a72');
var kinds=d.weather.length?d.weather:[{name:'Clear Dusk'},{name:'Aurora Surge'},
{name:'Crosswind'},{name:'Snow Squall'},{name:'Sea Fog'},{name:'Storm Cell'}];
kinds.slice(0,8).forEach((wk,i)=>{var cw=w/2-W*.016,ch=h*.19,cx=x+(i%2)*(w/2),
cy=y+H*.085+M.floor(i/2)*(ch+H*.02);card(cx,cy,cw,ch);
var name=typeof wk==='string'?wk:String(pick(wk,['name','kind','label','id'],'Weather'));
var ix=cx+cw*.13,iy=cy+ch*.42,ir=ch*.3,low=name.toLowerCase();disc(c,ix-ir*.3,iy-ir*.35,ir*.42,C.gold2);
fs(c,'#33586b');[-.35,0,.35].forEach(off=>{bp(c);
c.ellipse(ix+off*ir,iy,ir*.42,ir*.3,0,0,TAU);c.fill()});
ss(c,C.teal2);c.lineWidth=3;c.lineCap='round';
if(/snow|rain|storm/.test(low))for(var dr=-1;dr<=1;dr++){bp(c);c.moveTo(ix+dr*ir*.45,iy+ir*.45);
c.lineTo(ix+dr*ir*.45-ir*.18,iy+ir*.85);c.stroke()}
else if(/wind|surge/.test(low))[-.1,.35].forEach(off=>{bp(c);c.moveTo(ix-ir*.6,iy+ir*off);
c.quadraticCurveTo(ix,iy+ir*(off-.3),ix+ir*.65,iy+ir*off);c.stroke()});
ink(c,name.toUpperCase(),cx+cw*.27,cy+ch*.3,M.min(H*.028,cw*.07));var desc=typeof wk==='object'?
String(pick(wk,['desc','description','effect','note'],'')||''):'';
var wind=num(pick(wk,['wind','windSpeed','tilt'],0),0);
ink(c,desc||(wind?'Current tilt up to '+fmt(wind)+'°':
'Match the ring tilt to pass.'),cx+cw*.27,cy+ch*.62,H*.021,'left','#5a6a72')})}else if(ti===2){
ink(c,'MEDALS OF THE MAIL RUN',x,y,H*.036);
ink(c,'Earned on checked legs — clean rings, hull intact, mail on time.',
x,y+H*.045,H*.022,'left','#5a6a72');var medals=d.medals.length?d.medals:[{name:'Aurora Gold',tier:'gold'},
{name:'Dusk Silver',tier:'silver'},{name:'Ember Bronze',tier:'bronze'},
{name:'Current Rider',tier:'aurora'}];medals.slice(0,8).forEach((m,i)=>{
var cx=x+w*(.125+(i%4)*.25),cy=y+h*(.3+M.floor(i/4)*.46);
var name=typeof m==='string'?m:String(pick(m,['name','title','id'],'Medal'));medalD(c,cx,cy,H*.075,
typeof m==='object'?pick(m,['tier','kind','metal'],['gold','silver','bronze','aurora'][i%4]):'gold','','');
ink(c,name.toUpperCase(),cx,cy+H*.125,H*.024,'center');var req=typeof m==='object'?
String(pick(m,['requirement','desc','description','note'],m.medals?fmt(m.medals)+' MEDALS':m.count?fmt(m.count)+' MEDALS':'')||''):'';
if(req)ink(c,req,cx,cy+H*.16,H*.019,'center','#5a6a72')})}else{ink(c,'RECORDS & ROUTE NOTES',x,y,H*.036);
var v=wView(root.AP_WORLD);
[[fmt(v.nL)+'/'+fmt(v.nL),'LEGS CHECKED'],[fmt(v.rings),'RINGS'],
[fmt((d.raw.counts||{}).medals||1440),'MEDALS'],
[fmt(v.nF),'AIRFIELDS']].forEach((b,i)=>{var cx=x+w*(.125+i*.25);
ink(c,b[0],cx,y+h*.17,fitSize(c,b[0],H*.075,w*.23),'center',i%2?'#c2187a':'#0e6b5c');
ink(c,b[1],cx,y+h*.245,H*.022,'center','#5a6a72')});
var lines=d.entries.length?d.entries.map(e=>typeof e==='string'?
e:String(pick(e,['text','title','name','line'],'')||''))
:['Every leg is autopilot-checked before it is offered to you.',
'A ring opens only when your bank matches the aurora current.',
'Watch the magenta diamond: that is the tilt to match.',
'A ghost rival races every leg; shut rings crack the fragile cargo.',
'The river of light marks the current. Ride it.'];lines.slice(0,7).forEach((ln,i)=>{var ly=y+h*(.36+i*.105);
disc(c,x+10,ly,4.5,C.magenta);ink(c,ln,x+28,ly,M.min(H*.03,w*.036));
line(c,x,ly+H*.032,x+w,ly+H*.032,'rgba(120,85,40,.3)',1.4)})}
txt(c,'AURORA POST ALMANAC  •  '+(ti+1)+' / 4',W*.5,H*.972,H*.02,C.muted)}
function drawResults(c,W,H,result){var r=result||{},s=sView(r.state||r);
var score=num(pick(r,['score','points'],s.score),0);
var time=num(pick(r,['time','elapsed','duration'],s.time),0);var legObj=(r.leg&&typeof r.leg==='object')?r.leg:{};var par=num(pick(r,['par','parTime'],legObj.par||0),0);
var ringsHit=M.round(num(pick(r,['ringsHit','rings','ringsPassed'],s.ringIndex),0));
var ringsTotal=M.round(num(pick(r,['ringsTotal','totalRings'],s.ringsTotal),0));
var rac=r.aircraft||(r.state&&r.state.aircraft)||{};
var hull=capFrac(pick(r,['hull','health'],s.hull),rac.hull,1);
var fuel=capFrac(pick(r,['fuel'],s.fuel),rac.fuelCapacity||rac.fuelL,1);
var bonus=num(pick(r,['bonus','ringBonus'],0),0),rc=r.counts||{};var accA=pick(r,['accuracy'],null);
var shutHits=r.shutHits!=null?r.shutHits:M.round((1-s.cargo)*100/12);
var acc=accA!==null?fr01(accA,0):(ringsHit+shutHits>0?ringsHit/(ringsHit+shutHits):0);
var passed=pick(r,['passed','ok','success','complete'],true)!==false;var medal=pick(r,['medal','tier'],
passed?(acc>=.95&&hull>=.8?'gold':acc>=.75?'silver':'bronze'):'bronze');
var medalName=typeof medal==='object'?String(pick(medal,['name','title'],'Medal'))
:String(medal).replace(/^\w/,function(ch){return ch.toUpperCase()})+' Medal';
var grade=String(pick(r,['grade','rank'],
passed?(acc>=.95?'S':acc>=.85?'A':acc>=.7?'B':'C'):'—'));
var legName=String(pick(r,['legName','routeName','title'],(legObj.fromName||legObj.toName)?(legObj.fromName||'')+' → '+(legObj.toName||''):(s.from&&s.to)?s.from+' → '+s.to:'MAIL LEG'));skyR(c,W,H,3.1,H*.56,s.weather||legObj.weather);terrain(c,W,H,3.1,H*.56);
for(var i=0;i<130;i++){fs(c,['rgba(255,201,77,.9)','rgba(46,230,200,.9)',
C.m9][i%3]);c.save();c.translate(hash(i*3+1)*W,hash(i*3+2)*H*.75);
c.rotate(hash(i)*3.14);c.fillRect(-4,-1.6,8,3.2);c.restore()}
txtS(c,passed?'LEG COMPLETE':'LEG FAILED',W*.5,H*.085,H*.068,
passed?C.gold:C.red);var rk=(r.board||[]).findIndex(e=>e.pilot==='YOU')+1;
txt(c,legName.toUpperCase()+'  •  '+(passed?'MAIL DELIVERED':'MAIL LOST')+(rk>0?'  •  BOARD #'+rk:''),W*.5,H*.142,H*.028,C.cream);
if(r.rival){var gt2=(r.beaten?'GHOST TIME BEATEN':'GHOST TIME WINS')+' — '+String(r.rival.pilot).toUpperCase()+' '+fTime(r.rival.timeSec)+'  •  CARGO '+M.round(s.cargo*100)+'%';
c.font='900 '+(H*.03)+'px '+FONT;var gtw=c.measureText(gt2).width+40;
panel(c,W*.5-gtw/2,H*.152,gtw,H*.052,10,'rgba(5,22,34,.88)',r.beaten?C.n9:C.m9);
txt(c,gt2,W*.5,H*.179,H*.03,r.beaten?C.green:C.magenta)}
var ms=[r.mission&&'MISSION '+String(r.mission.title||r.mission).toUpperCase(),
r.xpGain&&'+'+r.xpGain+' XP',r.medals!=null&&'MEDALS TOTAL '+r.medals].filter(Boolean).join(' · ');
if(ms)txt(c,ms,W*.5,H*.218,fitSize(c,ms,H*.024,W*.9),C.aqua);
medalD(c,W*.36,H*.36,H*.095,
typeof medal==='object'?pick(medal,['tier','kind','metal'],'gold'):medal,
medalName.toUpperCase(),'GRADE '+grade);var stars=passed?(acc>=.9?3:acc>=.65?2:1):0;
for(var si=0;si<3;si++){var sx=W*.36+(si-1)*W*.055,sy=H*.545,sr=H*.03;
fs(c,si<stars?C.gold:'rgba(255,255,255,.22)');bp(c);
for(var k=0;k<10;k++){var a=-1.5708+k*.6283,rad=k%2?sr*.45:sr;
if(k===0)c.moveTo(sx+M.cos(a)*rad,sy+M.sin(a)*rad);else c.lineTo(sx+M.cos(a)*rad,sy+M.sin(a)*rad)}
c.closePath();c.fill()}
if(r.board&&r.board.length){var bx2=W*.675,by2=H*.24,bw2=W*.29;
panel(c,bx2,by2,bw2,H*.345,14,'rgba(4,20,32,.92)','rgba(46,230,200,.75)');
txt(c,'RIVAL SCORE BOARD',bx2+bw2/2,by2+H*.032,H*.028,C.aqua);
r.board.slice(0,9).forEach((e,i)=>{var ry=by2+H*(.07+i*.03),you=e.pilot==='YOU';
if(you)panel(c,bx2+8,ry-H*.015,bw2-16,H*.03,7,'rgba(255,201,77,.22)',C.g8);
txt(c,(i+1)+'  '+String(e.pilot).toUpperCase(),bx2+18,ry,H*.022,you?C.gold:C.cream,'left');
txt(c,fmt(e.score),bx2+bw2-18,ry,H*.022,you?C.gold:C.muted,'right')})}
if(r.meta){var mt=r.meta,mtxt='PAYOUT +'+fmt(mt.net)+' CR (GROSS '+fmt(mt.gross)+
' − REPAIRS '+fmt(mt.repairs)+') · WALLET '+fmt(mt.wallet)+' CR · ACHIEVEMENTS '+
mt.achCount+'/'+mt.achOf+(mt.achNew&&mt.achNew.length?
' ★ '+mt.achNew.join(', ').toUpperCase().replace(/1 (LEG|GHOST)S/g,'1 $1'):'')+
(mt.nextUpgrade?' · PRESS G: '+mt.nextUpgrade.toUpperCase():'');
panel(c,W*.065,H*.585,W*.87,H*.04,10,'rgba(4,20,32,.92)','rgba(255,201,77,.7)');
txt(c,mtxt,W*.5,H*.605,fitSize(c,mtxt,H*.023,W*.84),C.cream)}
var cards=[['SCORE',fmt(score),C.gold],
['TIME',fTime(time)+(par?' / '+fTime(par):''),C.aqua],
['RINGS',ringsTotal>0?ringsHit+' / '+ringsTotal:String(ringsHit),C.green],
['ACCURACY',M.round(acc*100)+'%',C.magenta],
['HULL',M.round(hull*100)+'%',hull<.35?C.red:C.cream],
bonus?['CARGO BONUS','+'+fmt(bonus),C.gold]
:['FUEL LEFT',M.round(fuel*100)+'%',fuel<.22?C.red:C.cream]];
cards.forEach((card,i)=>{var cw=W*.27,ch=H*.088;
var cx=W*.065+(i%3)*(cw+W*.03),cy=H*.64+M.floor(i/3)*(ch+H*.014);panel(c,cx,cy,cw,ch,14,'rgba(4,20,32,.9)');
txt(c,card[0],cx+cw/2,cy+ch*.26,H*.023,C.muted);txt(c,card[1],cx+cw/2,cy+ch*.68,H*.052,card[2])});
panel(c,W*.065,H*.852,W*.87,H*.088,14,'rgba(4,20,32,.98)',C.g8);
[[fmt(rc.legs||2880),'LEGS CHECKED',C.aqua],[fmt(rc.rings||17460),'RINGS',C.magenta],
[fmt(rc.medals||1440),'MEDALS TOTAL',C.gold]]
.forEach((b,i)=>{var bx=W*(.21+i*.29);txt(c,b[0],bx,H*.88,H*.046,b[2]);
txt(c,b[1],bx,H*.91,H*.02,C.cream)});
var fleet=root.AP_DATA?root.AP_DATA.aircraft.slice()
.sort((a,b)=>b.cruiseKmh-a.cruiseKmh).slice(0,3)
.map(a=>a.name+' '+a.cruiseKmh).join(' · '):'';
var strip=('TOP FLEET '+fleet+' KM/H · LEG WEATHER '+
wLabel(s.weather||legObj.weather)+' · UPGRADES '+
((r.meta&&r.meta.upgrades&&r.meta.upgrades.length)?
r.meta.upgrades.join(' · '):'NONE YET')+' · TRAFFIC 4,096').toUpperCase();
txt(c,strip,W*.5,H*.928,fitSize(c,strip,H*.019,W*.84),C.muted);
fs(c,'rgba(4,20,32,.94)');c.fillRect(0,H*.94,W,H*.06);
if(r.daily)txt(c,'DAILY: '+r.daily.toUpperCase(),W*.035,H*.97,H*.021,C.aqua,'left');
if(r.pilotRank)txt(c,'RANK '+r.pilotRank.toUpperCase(),W*.965,H*.97,H*.021,C.gold,'right');
txtS(c,passed?'▶  NEXT LEG':'▶  FLY IT AGAIN',W*.5,H*.97,H*.032,C.cream)}
root.AP_RENDER={drawChase,drawCockpit,
drawMap:sc(0,(w,s,p)=>JSON.stringify([s,p]),drawMap),
drawAlmanac:sc(1,(d,t)=>t,drawAlmanac),
drawResults:sc(2,r=>(r&&r.meta?r.meta.wallet+r.meta.nextId+(r.meta.upgrades||''):'')+'/'+(r&&r.board?r.board.map(e=>e.score):'')+(r&&r.leg?r.leg.weather:''),drawResults,0)}})();
