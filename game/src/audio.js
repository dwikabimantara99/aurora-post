/* AURORA POST audio: adaptive pad/melody music driven by engine+wind,
radio squelch and ring/alarm/UI/victory SFX; procedural WebAudio, no files. */
(function(){'use strict'
var AC=window.AudioContext||window.webkitAudioContext,x=null,A,CP,VB,VI,NF,EN=null,
MU=false,RS=0,WS=0,ML=-1,IN=.25,STr=null,NB=0,BI=0,PS=0,BAR=3.6,
CB=0,LR=0,LA=0,AO=null,SI='sine',TR='triangle',LP='lowpass',SQ='square',BP='bandpass',
CH=[[73.42,110,146.83,185,220,277.18],[61.74,92.5,123.47,146.83,185,246.94],
[49,98,123.47,146.83,185,220],[55,110,123.47,164.81,220,246.94]],
PE=[293.66,329.63,369.99,440,493.88,587.33,659.25,739.99,880,987.77,1174.66],RD=1234567
var X=()=>{RD=(RD*1103515245+12345)&0x7fffffff;return RD/0x7fffffff},
K=(v,a,b)=>v<a?a:v>b?b:v,J=(a,b)=>a.connect(b),j=(a,b,c)=>{J(a,b);J(b,c)},
F=n=>n.frequency,W=()=>x?x.currentTime:0,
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
BV=()=>{VI=Y(1)
var d1=x.createDelay(1);d1.delayTime.value=.31
var d2=x.createDelay(1);d2.delayTime.value=.47
var fb=Y(.42),wet=Y(.5),dark=L(LP,2400)
J(VI,d1);J(VI,d2);J(d1,dark);J(d2,dark)
j(dark,fb,d1);J(fb,d2);j(dark,wet,A);VB=VI},
S=(node,amt)=>{var g=Y(amt);j(node,g,VB)},
BE=()=>{var out=Y(0);J(out,A)
var lp=L(LP,320,1.1);J(lp,out)
var droneA=O('sawtooth',55),droneB=O('sawtooth',55.4),sub=O(SI,27.5),fifth=O(TR,82.5),
gA=Y(.16),gB=Y(.13),gSub=Y(.5),gF=Y(.1),
chop=Y(.72),chopLfo=O(SI,22),chopDepth=Y(.28)
j(chopLfo,chopDepth,chop.gain)
J(droneA,gA);J(droneB,gB);J(sub,gSub);J(fifth,gF)
J(gA,chop);J(gB,chop);J(gSub,chop);J(gF,chop);J(chop,lp)
var wash=N(),washBp=L(BP,700,.6),washG=Y(0)
j(wash,washBp,washG);J(washG,out)
var wind=N(),windLp=L(LP,500,.4),windG=Y(0),gust=O(SI,.13),gustDepth=Y(160)
j(gust,gustDepth,F(windLp));j(wind,windLp,windG);J(windG,A)
var whistle=N(),whBp=L(BP,1400,9),whG=Y(0)
j(whistle,whBp,whG);J(whG,A);
[droneA,droneB,sub,fifth,chopLfo,wash,wind,whistle,gust].forEach(n=>n.start())
EN={out,lp,droneA,droneB,sub,fifth,chopLfo,chopDepth,washBp,washG,windLp,windG,whBp,whG}},
setEngine=(rpm,wind)=>{var r=K(rpm>1.5?rpm/3000:(rpm||0),0,1),
w=K(wind>1.5?wind/30:(wind||0),0,1),k=r+w?.5:1
RS+=(r-RS)*k;WS+=(w-WS)*k
if(!x||!EN)return
var t=W(),tc=.09,f=34+RS*86
function ramp(p,v){p.setTargetAtTime(v,t,tc)}
ramp(F(EN.droneA),f);ramp(F(EN.droneB),f*1.007+.6)
ramp(F(EN.sub),f/2);ramp(F(EN.fifth),f*1.5)
ramp(F(EN.chopLfo),9+RS*41);ramp(EN.chopDepth.gain,.12+RS*.3)
ramp(F(EN.lp),240+RS*1500);ramp(EN.out.gain,RS<.02?0:.05+RS*.34)
ramp(F(EN.washBp),420+RS*1600);ramp(EN.washG.gain,RS*RS*.16)
var air=K(WS*.75+RS*.35,0,1)
ramp(EN.windG.gain,air*air*.3);ramp(F(EN.windLp),320+air*1900)
ramp(EN.whG.gain,Math.max(0,air-.55)*.05);ramp(F(EN.whBp),1100+air*900)},
PC=(freqs,t,dur,bright)=>{var lp=L(LP,500+bright*1600,.4),
g=Y(0),G=g.gain;j(lp,g,A);S(g,.7)
G.setValueAtTime(0,t)
G.linearRampToValueAtTime(.055+bright*.03,t+dur*.35)
G.setValueAtTime(.055+bright*.03,t+dur*.7)
G.linearRampToValueAtTime(0,t+dur*1.25)
freqs.forEach((f,i)=>{[-4,4].forEach(cents=>{var o=O(i<2?SI:TR,f)
o.detune.value=cents+(X()*4-2)
var og=Y(i<2?.5:.22);j(o,og,lp);o.start(t);o.stop(t+dur*1.3)})})},
P=(freq,t,vol,decay)=>{var o=O(TR,freq),o2=O(SI,freq*2),
g=Y(0),g2=Y(vol/4),G=g.gain,d=decay||1.6
J(o,g);j(o2,g2,g);J(g,A);S(g,.9)
E(G,t,vol,.008,d)
o.start(t);o2.start(t);o.stop(t+d+.1);o2.stop(t+.6)},
SB=t=>{var target=ML>=0?ML:K(.18+RS*.55+WS*.3,0,1)
IN+=(target-IN)*.45
PC(CH[BI%4],t,BAR,IN)
var steps=8,density=.12+IN*.55
for(var i=0;i<steps;i++){if(X()>density)continue
PS=K(PS+(X()<.5?-1:1)*(X()<.22?2:1),0,10)
var hi=IN>.65&&X()<.3?2:1
P(PE[PS]*hi,t+(i/steps)*BAR+X()*.05,.05+IN*.07,1.4+X())}
if(IN>.45)P(CH[BI%4][1]*2,t,.06,2.2)
BI++},
SM=()=>{if(STr||!x)return
NB=W()+.1
STr=setInterval(()=>{if(!x)return;NB=Math.max(NB,W()+.05);if(MU)return
while(NB<W()+.6){SB(NB);NB+=BAR}},180)},
setMusic=level=>{ML=(level==null||level<0)?-1:K(level,0,1)},
T=(freq,t,dur,vol,type,slideTo)=>{var o=O(type||SI,freq),g=Y(0),G=g.gain
j(o,g,A);S(g,.55)
if(slideTo)F(o).exponentialRampToValueAtTime(slideTo,t+dur)
E(G,t,vol,.01,dur)
o.start(t);o.stop(t+dur+.05)},
ring=()=>{if(!x)return
var t=W();CB=(t-LR<4)?Math.min(CB+1,7):0;LR=t
var base=3+CB;
[0,2,4,6].forEach((n,i)=>{var f=PE[K(base+n,0,10)]
T(f,t+i*.07,1.1,.16);T(f*3,t+i*.07,.35,.035)})
T(PE[K(base+6,0,10)]*2,t+.3,1.4,.07)},
alarm=active=>{if(!x)return
var t=W()
if(active===false){if(AO){try{AO.stop(t+.05)}catch(e){}AO=null}return}
if(active===true){if(AO)return
var o=O(SQ,880),g=Y(0),lfo=O(SQ,4.5),lg=Y(.045)
j(lfo,lg,g.gain)
var lp=L(LP,2600);j(o,lp,g);J(g,A)
g.gain.setTargetAtTime(.05,t,.03)
o.start();lfo.start();AO=o
o.onended=()=>{try{lfo.stop()}catch(e){}};return}
if(t-LA<.9)return
LA=t
for(var i=0;i<3;i++)T(i%2?740:988,t+i*.16,.13,.11,SQ)},
ui=kind=>{if(!x)return
var t=W()
if(kind==='back')T(660,t,.14,.09,TR,440)
else if(kind==='hover')T(1180,t,.06,.035)
else if(kind==='error'){T(196,t,.22,.1,SQ);T(185,t+.1,.26,.1,SQ)}
else{T(880,t,.12,.09,TR);T(1318.5,t+.06,.18,.08,TR)}},
radio=()=>{if(!x)return
var t=W(),s=N(),bp=L(BP,1800,.8),g=Y(0),G=g.gain
j(s,bp,g);J(g,A)
G.setValueAtTime(0,t);G.linearRampToValueAtTime(.14,t+.015)
G.setValueAtTime(.07,t+.09);G.exponentialRampToValueAtTime(.0001,t+.32)
s.start(t);s.stop(t+.4)
T(1568,t+.02,.09,.06);T(1175,t+.3,.08,.05)},
victory=()=>{if(!x)return
var t=W()+.03;alarm(false);
[293.66,369.99,440,587.33,739.99,880].forEach((f,i)=>{
T(f,t+i*.13,1.5,.15,TR);T(f/2,t+i*.13,1.2,.07)})
PC([73.42,110,146.83,185,220,293.66],t+.78,3.4,1);
[587.33,739.99,880,1174.66].forEach(f=>T(f,t+.82,2.6,.1,TR))
for(var i=0;i<6;i++)P(PE[5+(i%5)]*2,t+1.1+i*.22,.05,1.8)},
unlock=()=>{if(!AC)return false
if(!x){x=new AC();CP=x.createDynamicsCompressor()
CP.threshold.value=-16;CP.ratio.value=6;J(CP,x.destination)
A=Y(MU?0:.9);J(A,CP);NF=MN()
BV();BE();SM()}
if(x.state!=='running')x.resume()
setEngine(RS,WS);return true},
toggleMute=()=>{MU=!MU
if(x&&A)A.gain.setTargetAtTime(MU?0:.9,W(),.04)
return MU}
window.AP_AUDIO={unlock,setEngine,ring,alarm,ui,victory,toggleMute,radio,setMusic,
isMuted(){return MU},isUnlocked(){return !!x&&x.state==='running'}}})();
