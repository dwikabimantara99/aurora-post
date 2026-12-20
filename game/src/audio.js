//audio AP_AUDIO: procedural WebAudio engine/wind/adaptive music/radio/alarms, zero audio assets
(()=>{var AC=window.AudioContext||window.webkitAudioContext,x=0,A,CP,VB,VI,NF,EN=0,MU=false,RS=0,WS=0,ML=-1,IN=.25,STr=0,NB=0,BI=0,PS=0,BAR=3.6,CB=0,LR=-9,LA=-1,AO=0,AF=0,SI='sine',TR='triangle',LP='lowpass',SQ='square',BP='bandpass',
CH=[[73,110,147,185,220,277],[62,93,123,147,185,247],
[49,98,123,147,185,220],[55,110,123,165,220,247]],
PE=[294,330,370,440,494,587,659,740,880,988,1175],RD=1234567,
X=()=>{RD=(RD*1103515245+12345)&0x7fffffff;return RD/0x7fffffff},
K=(v,a,b)=>v<a?a:v>b?b:v||a,J=(a,b)=>a.connect(b),j=(a,b,c)=>{J(a,b);J(b,c)},
F=n=>n.frequency,W=()=>x?x.currentTime:0,Q=()=>!MU&&x.state==='running',
E=(G,t,v,dt,end)=>{G.setValueAtTime(0,t);G.linearRampToValueAtTime(v,t+dt)
G.exponentialRampToValueAtTime(.0001,t+end)},
MN=()=>{var len=x.sampleRate*2,buf=x.createBuffer(1,len,x.sampleRate),
d=buf.getChannelData(0),last=0
for(var i=0;i<len;i++){var w=Math.random()*2-1;last=last*.94+w*.06;d[i]=(last*3.2+w/4)*.8}
return buf},
N=()=>{var s=x.createBufferSource();s.buffer=NF;s.loop=true
s.loopStart=Math.random()*1.5;return s},
Y=v=>{var g=x.createGain();g.gain.value=v;return g},
L=(type,f,q)=>{var b=x.createBiquadFilter();b.type=type;F(b).value=f;b.Q.value=q||.7;return b},
O=(type,f)=>{var o=x.createOscillator();o.type=type;F(o).value=f;return o},
BV=()=>{var d1=x.createDelay(1),d2=x.createDelay(1),
fb=Y(.42),dark=L(LP,2400);d1.delayTime.value=.31;d2.delayTime.value=.47;VB=VI=Y(1);
J(VI,d1);J(VI,d2);J(d1,dark);J(d2,dark);j(dark,fb,d1);J(fb,d2);j(dark,Y(.5),A)},
S=(node,amt)=>j(node,Y(amt),VB),
BE=()=>{var out=Y(0),lp=L(LP,320,1.1);J(out,A);J(lp,out);
var droneA=O('sawtooth',55),droneB=O('sawtooth',55.4),sub=O(SI,27.5),fifth=O(TR,82.5),
chop=Y(.72),chopLfo=O(SI,22),chopDepth=Y(.28);
j(chopLfo,chopDepth,chop.gain);J(chop,lp);
[[droneA,.16],[droneB,.13],[sub,.5],[fifth,.1]].forEach(p=>j(p[0],Y(p[1]),chop));
var nc=(type,f,q,dest)=>{var s=N(),b=L(type,f,q),g=Y(0);j(s,b,g);J(g,dest);return[s,b,g]},
wash,washBp,washG,wind,windLp,windG,whistle,whBp,whG,gust=O(SI,.13);
[wash,washBp,washG]=nc(BP,700,.6,out);
[wind,windLp,windG]=nc(LP,500,.4,A);
j(gust,Y(160),F(windLp));
[whistle,whBp,whG]=nc(BP,1400,9,A);
[droneA,droneB,sub,fifth,chopLfo,wash,wind,whistle,gust].forEach(n=>n.start())
EN={out,lp,droneA,droneB,sub,fifth,chopLfo,chopDepth,washBp,washG,windLp,windG,whBp,whG}},
setEngine=(rpm,wind)=>{var r=K((rpm=+rpm)>1.5?rpm/3000:(rpm||0),0,1),
w=K((wind=+wind)>1.5?wind/30:(wind||0),0,1),k=r+w?.5:1
RS+=(r-RS)*k;WS+=(w-WS)*k
if(!x||!EN||!Q())return
var t=W(),f=34+RS*86,ramp=(p,v)=>p.setTargetAtTime(v,t,.09),air=K(WS*.75+RS*.35,0,1),E2=EN;
ramp(F(E2.droneA),f);ramp(F(E2.droneB),f*1.007+.6);ramp(F(E2.sub),f/2);ramp(F(E2.fifth),f*1.5);
ramp(F(E2.chopLfo),9+RS*41);ramp(E2.chopDepth.gain,.12+RS*.3);ramp(F(E2.lp),240+RS*1500);
ramp(E2.out.gain,RS<.02?0:.05+RS*.34);ramp(F(E2.washBp),420+RS*1600);ramp(E2.washG.gain,RS*RS*.16);
ramp(E2.windG.gain,air*air*.3);ramp(F(E2.windLp),320+air*1900);
ramp(E2.whG.gain,K(air-.55,0,9)*.05);ramp(F(E2.whBp),1100+air*900)},
PC=(freqs,t,dur,bright)=>{if(!Q())return;var lp=L(LP,500+bright*1600,.4),
g=Y(0),G=g.gain,v=.055+bright*.03;j(lp,g,A);S(g,.7);
G.setValueAtTime(0,t);G.linearRampToValueAtTime(v,t+dur*.35);
G.setValueAtTime(v,t+dur*.7);G.linearRampToValueAtTime(0,t+dur*1.25);
freqs.forEach((f,i)=>{[-4,4].forEach(cents=>{var o=O(i<2?SI:TR,f);
o.detune.value=cents+(X()*4-2);
j(o,Y(i<2?.5:.22),lp);o.start(t);o.stop(t+dur*1.3)})})},
P=(freq,t,vol,decay)=>{if(!Q())return;var o=O(TR,freq),o2=O(SI,freq*2),
g=Y(0),d=decay||1.6;
J(o,g);j(o2,Y(vol/4),g);J(g,A);S(g,.9);E(g.gain,t,vol,.008,d);
o.start(t);o2.start(t);o.stop(t+d+.1);o2.stop(t+.6)},
SB=t=>{IN+=((ML>=0?ML:K(.18+RS*.55+WS*.3,0,1))-IN)*.45;PC(CH[BI%4],t,BAR,IN);
for(var i=0;i<8;i++){if(X()>.12+IN*.55)continue
PS=K(PS+(X()<.5?-1:1)*(X()<.22?2:1),0,10);
P(PE[PS]*(IN>.65&&X()<.3?2:1),t+(i/8)*BAR+X()*.05,.05+IN*.07,1.4+X())}
if(IN>.45)P(CH[BI%4][1]*2,t,.06,2.2);BI++},
SM=()=>{if(STr||!x)return;NB=W()+.1;
STr=setInterval(()=>{if(!x)return;NB=Math.max(NB,W()+.05);if(!Q())return;
while(NB<W()+.6){SB(NB);NB+=BAR}},180)},
setMusic=level=>{ML=level==null||!(level>=0)?-1:K(level,0,1)},
T=(freq,t,dur,vol,type,slideTo)=>{if(!Q())return;var o=O(type||SI,freq),g=Y(0);
j(o,g,A);S(g,.55);
if(slideTo)F(o).exponentialRampToValueAtTime(slideTo,t+dur);
E(g.gain,t,vol,.01,dur);o.start(t);o.stop(t+dur+.05)},
ring=()=>{if(!x||!Q())return;var t=W();CB=t-LR<4?Math.min(CB+1,7):0;LR=t;
var base=3+CB;
[0,2,4,6].forEach((n,i)=>{var f=PE[K(base+n,0,10)];
T(f,t+i*.07,1.1,.16);T(f*3,t+i*.07,.35,.035)});
T(PE[K(base+6,0,10)]*2,t+.3,1.4,.07)},
alarm=active=>{if(active!=null)AF=active;if(!x)return;var t=W();
if(active===false){if(AO){try{AO.stop(t+.05)}catch(e){}}AO=0;return}
if(active===true){if(AO||!Q())return;
var o=O(SQ,880),g=Y(0),lfo=O(SQ,4.5);j(lfo,Y(.045),g.gain);
j(o,L(LP,2600),g);J(g,A);g.gain.setTargetAtTime(.05,t,.03);
o.start();lfo.start();AO=o;
o.onended=()=>lfo.stop();return}
if(t-LA<.9)return;LA=t;
for(var i=0;i<3;i++)T(i%2?740:988,t+i*.16,.13,.11,SQ)},
ui=kind=>{if(!x)return;var t=W();
if(kind==='back')T(660,t,.14,.09,TR,440);
else if(kind==='hover')T(1180,t,.06,.035);
else if(kind==='error'){T(196,t,.22,.1,SQ);T(185,t+.1,.26,.1,SQ)}
else{T(880,t,.12,.09,TR);T(1318.5,t+.06,.18,.08,TR)}},
radio=()=>{if(!x||!Q())return;var t=W(),s=N(),g=Y(0),G=g.gain;
j(s,L(BP,1800,.8),g);J(g,A);
G.setValueAtTime(0,t);G.linearRampToValueAtTime(.14,t+.015);
G.setValueAtTime(.07,t+.09);G.exponentialRampToValueAtTime(.0001,t+.32);
s.start(t);s.stop(t+.4);T(1568,t+.02,.09,.06);T(1175,t+.3,.08,.05)},
victory=()=>{if(!x)return;var t=W()+.03;alarm(false);
[293.66,369.99,440,587.33,739.99,880].forEach((f,i)=>{
T(f,t+i*.13,1.5,.15,TR);T(f/2,t+i*.13,1.2,.07)});
PC([73.42,110,146.83,185,220,293.66],t+.78,3.4,1);
[587.33,739.99,880,1174.66].forEach(f=>T(f,t+.82,2.6,.1,TR));
for(var i=0;i<6;i++)P(PE[5+(i%5)]*2,t+1.1+i*.22,.05,1.8)},
unlock=()=>{if(!AC)return false;
if(!x){x=new AC();CP=x.createDynamicsCompressor();
CP.threshold.value=-16;CP.ratio.value=6;J(CP,x.destination);
A=Y(MU?0:.9);J(A,CP);NF=MN();BV();BE();SM();if(AF)alarm(true)}
if(x.state!=='running')x.resume()?.then(()=>{if(AF)alarm(true)}).catch(()=>{});
setEngine(RS,WS);return true},
toggleMute=()=>{MU=!MU;
if(x&&A)A.gain.setTargetAtTime(MU?0:.9,W(),.04);
if(!MU&&AF)alarm(true);return MU};
window.AP_AUDIO={unlock,setEngine,ring,alarm,ui,victory,toggleMute,radio,setMusic,
suspend:()=>{if(x&&x.suspend)x.suspend()},
isMuted:()=>MU,isUnlocked:()=>!!x&&x.state==='running'}})();
