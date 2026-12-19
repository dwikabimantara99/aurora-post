/* audio: procedural WebAudio, no samples; starts on unlock() gesture. */
(function(){
 'use strict';
 var AC=window.AudioContext||window.webkitAudioContext;
 var ctx=null,master,comp,verb,verbIn,noiseBuf,eng=null;
 var muted=false,rpmS=0,windS=0,musicLevel=-1,intensity=.25;
 var schedTimer=null,nextBar=0,barIdx=0,pluckStep=0,BAR=3.6;
 var combo=0,lastRing=0,lastAlarm=0,alarmOsc=null;
 var SI='sine',TR='triangle',LP='lowpass',SQ='square',BP='bandpass';
 var CHORDS=[[73.42,110,146.83,185,220,277.18],[61.74,92.5,123.47,146.83,185,246.94],
  [49,98,123.47,146.83,185,220],[55,110,123.47,164.81,220,246.94]];
 var PENTA=[293.66,329.63,369.99,440,493.88,587.33,659.25,739.99,880,987.77,1174.66];
 var rnd=1234567;
 function rand(){rnd=(rnd*1103515245+12345)&0x7fffffff;return rnd/0x7fffffff}
 function clamp(v,a,b){return v<a?a:v>b?b:v}
 function cn(a,b){a.connect(b)}
 function cn3(a,b,c){cn(a,b);cn(b,c)}
 function frq(n){return n.frequency}
 function now(){return ctx?ctx.currentTime:0}
 function makeNoise(){
  var len=ctx.sampleRate*2,buf=ctx.createBuffer(1,len,ctx.sampleRate);
  var d=buf.getChannelData(0),last=0;
  for(var i=0;i<len;i++){
   var w=Math.random()*2-1;
   last=last*.94+w*.06;
   d[i]=(last*3.2+w/4)*.8
  }
  return buf
 }
 function noiseSrc(){
  var s=ctx.createBufferSource();
  s.buffer=noiseBuf;s.loop=true;
  s.loopStart=Math.random()*1.5;return s
 }
 function gain(v){var g=ctx.createGain();g.gain.value=v;return g}
 function filt(type,f,q){var b=ctx.createBiquadFilter();b.type=type;
  frq(b).value=f;b.Q.value=q||.7;return b}
 function osc(type,f){var o=ctx.createOscillator();o.type=type;frq(o).value=f;return o}
 function buildVerb(){
  verbIn=gain(1);
  var d1=ctx.createDelay(1);d1.delayTime.value=.31;
  var d2=ctx.createDelay(1);d2.delayTime.value=.47;
  var fb=gain(.42),wet=gain(.5),dark=filt(LP,2400);
  cn(verbIn,d1);cn(verbIn,d2);
  cn(d1,dark);cn(d2,dark);
  cn3(dark,fb,d1);cn(fb,d2);
  cn3(dark,wet,master);
  verb=verbIn
 }
 function send(node,amt){var g=gain(amt);cn3(node,g,verb)}
 function buildEngine(){
  var out=gain(0);cn(out,master);
  var lp=filt(LP,320,1.1);cn(lp,out);
  var droneA=osc('sawtooth',55),droneB=osc('sawtooth',55.4);
  var sub=osc(SI,27.5),fifth=osc(TR,82.5);
  var gA=gain(.16),gB=gain(.13),gSub=gain(.5),gF=gain(.1);
  var chop=gain(.72),chopLfo=osc(SI,22),chopDepth=gain(.28);
  cn3(chopLfo,chopDepth,chop.gain);
  cn(droneA,gA);cn(droneB,gB);cn(sub,gSub);cn(fifth,gF);
  cn(gA,chop);cn(gB,chop);cn(gSub,chop);cn(gF,chop);
  cn(chop,lp);
  var wash=noiseSrc(),washBp=filt(BP,700,.6),washG=gain(0);
  cn3(wash,washBp,washG);cn(washG,out);
  var wind=noiseSrc(),windLp=filt(LP,500,.4),windG=gain(0);
  var gust=osc(SI,.13),gustDepth=gain(160);
  cn3(gust,gustDepth,frq(windLp));
  cn3(wind,windLp,windG);cn(windG,master);
  var whistle=noiseSrc(),whBp=filt(BP,1400,9),whG=gain(0);
  cn3(whistle,whBp,whG);cn(whG,master);
  [droneA,droneB,sub,fifth,chopLfo,wash,wind,whistle,gust]
   .forEach(n=>n.start());
  eng={out,lp,droneA,droneB,sub,fifth,chopLfo,
   chopDepth,washBp,washG,windLp,windG,whBp,whG}
 }
 function setEngine(rpm,wind){
  var r=clamp(rpm>1.5?rpm/3000:(rpm||0),0,1);
  var w=clamp(wind>1.5?wind/30:(wind||0),0,1);
  var k=r+w?.5:1;rpmS+=(r-rpmS)*k;windS+=(w-windS)*k;
  if(!ctx||!eng) return;
  var t=now(),tc=.09,f=34+rpmS*86;
  function ramp(p,v){p.setTargetAtTime(v,t,tc)}
  ramp(frq(eng.droneA),f);ramp(frq(eng.droneB),f*1.007+.6);
  ramp(frq(eng.sub),f/2);ramp(frq(eng.fifth),f*1.5);
  ramp(frq(eng.chopLfo),9+rpmS*41);ramp(eng.chopDepth.gain,.12+rpmS*.3);
  ramp(frq(eng.lp),240+rpmS*1500);
  ramp(eng.out.gain,rpmS<.02?0:.05+rpmS*.34);
  ramp(frq(eng.washBp),420+rpmS*1600);ramp(eng.washG.gain,rpmS*rpmS*.16);
  var air=clamp(windS*.75+rpmS*.35,0,1);
  ramp(eng.windG.gain,air*air*.3);ramp(frq(eng.windLp),320+air*1900);
  ramp(eng.whG.gain,Math.max(0,air-.55)*.05);ramp(frq(eng.whBp),1100+air*900)
 }
 function padChord(freqs,t,dur,bright){
  var lp=filt(LP,500+bright*1600,.4);
  var g=gain(0),G=g.gain;cn3(lp,g,master);send(g,.7);
  G.setValueAtTime(0,t);
  G.linearRampToValueAtTime(.055+bright*.03,t+dur*.35);
  G.setValueAtTime(.055+bright*.03,t+dur*.7);
  G.linearRampToValueAtTime(0,t+dur*1.25);
  freqs.forEach((f,i)=>{
   [-4,4].forEach(cents=>{
    var o=osc(i<2?SI:TR,f);
    o.detune.value=cents+(rand()*4-2);
    var og=gain(i<2? .5:.22);
    cn3(o,og,lp);
    o.start(t);o.stop(t+dur*1.3)
   })
  })
 }
 function pluck(freq,t,vol,decay){
  var o=osc(TR,freq),o2=osc(SI,freq*2);
  var g=gain(0),g2=gain(vol/4),G=g.gain;
  cn(o,g);cn3(o2,g2,g);
  cn(g,master);send(g,.9);
  G.setValueAtTime(0,t);
  G.linearRampToValueAtTime(vol,t+.008);
  G.exponentialRampToValueAtTime(.0001,t+(decay||1.6));
  o.start(t);o2.start(t);o.stop(t+(decay||1.6)+.1);o2.stop(t+.6)
 }
 function scheduleBar(t){
  var target=musicLevel>=0?musicLevel
   :clamp(.18+rpmS*.55+windS*.3,0,1);
  intensity+=(target-intensity)*.45;
  padChord(CHORDS[barIdx%CHORDS.length],t,BAR,intensity);
  var steps=8,density=.12+intensity*.55;
  for(var i=0;i<steps;i++){
   if(rand()>density) continue;
   pluckStep=clamp(pluckStep+(rand()<.5?-1:1)*
    (rand()<.22?2:1),0,PENTA.length-1);
   var hi=intensity>.65&&rand()<.3?2:1;
   pluck(PENTA[pluckStep]*hi,t+(i/steps)*BAR+rand()*.05,
      .05+intensity*.07,1.4+rand())
  }
  if(intensity>.45)
   pluck(CHORDS[barIdx%CHORDS.length][1]*2,t,.06,2.2);
  barIdx++
 }
 function startMusic(){
  if(schedTimer||!ctx) return;
  nextBar=now()+.1;
  schedTimer=setInterval(()=>{
   if(!ctx)return;nextBar=Math.max(nextBar,now()+.05);if(muted)return;
   while(nextBar<now()+.6){scheduleBar(nextBar);nextBar+=BAR}
  },180)
 }
 function setMusic(level){
  musicLevel=(level===null||level===undefined||level<0)
   ?-1:clamp(level,0,1)
 }
 function tone(freq,t,dur,vol,type,slideTo){
  var o=osc(type||SI,freq),g=gain(0),G=g.gain;
  cn3(o,g,master);send(g,.55);
  if(slideTo) frq(o).exponentialRampToValueAtTime(slideTo,t+dur);
  G.setValueAtTime(0,t);
  G.linearRampToValueAtTime(vol,t+.01);
  G.exponentialRampToValueAtTime(.0001,t+dur);
  o.start(t);o.stop(t+dur+.05)
 }
 function ring(){
  if(!ctx) return;
  var t=now();
  combo=(t-lastRing<4)?Math.min(combo+1,7):0;
  lastRing=t;
  var base=3+combo,notes=[0,2,4,6];
  notes.forEach((n,i)=>{
   var f=PENTA[clamp(base+n,0,PENTA.length-1)];
   tone(f,t+i*.07,1.1,.16);
   tone(f*3,t+i*.07,.35,.035)
  });
  tone(PENTA[clamp(base+6,0,PENTA.length-1)]*2,t+.3,1.4,.07)
 }
 function alarm(active){
  if(!ctx) return;
  var t=now();
  if(active===false){
   if(alarmOsc){try{alarmOsc.stop(t+.05)}catch(e){}alarmOsc=null}
   return
  }
  if(active===true){
   if(alarmOsc) return;
   var o=osc(SQ,880),g=gain(0),lfo=osc(SQ,4.5);
   var lg=gain(.045);
   cn3(lfo,lg,g.gain);
   var lp=filt(LP,2600);cn3(o,lp,g);cn(g,master);
   g.gain.setTargetAtTime(.05,t,.03);
   o.start();lfo.start();alarmOsc=o;
   o.onended=()=>{try{lfo.stop()}catch(e){}};
   return
  }
  if(t-lastAlarm<.9) return;
  lastAlarm=t;
  for(var i=0;i<3;i++)
   tone(i%2?740:988,t+i*.16,.13,.11,SQ)
 }
 function ui(kind){
  if(!ctx) return;
  var t=now();
  if(kind==='back') tone(660,t,.14,.09,TR,440);
  else if(kind==='hover') tone(1180,t,.06,.035);
  else if(kind==='error'){tone(196,t,.22,.1,SQ);tone(185,t+.1,.26,.1,SQ)}
  else{tone(880,t,.12,.09,TR);tone(1318.5,t+.06,.18,.08,TR)}
 }
 function radio(){
  if(!ctx) return;
  var t=now(),s=noiseSrc(),bp=filt(BP,1800,.8),g=gain(0),G=g.gain;
  cn3(s,bp,g);cn(g,master);
  G.setValueAtTime(0,t);
  G.linearRampToValueAtTime(.14,t+.015);
  G.setValueAtTime(.07,t+.09);
  G.exponentialRampToValueAtTime(.0001,t+.32);
  s.start(t);s.stop(t+.4);
  tone(1568,t+.02,.09,.06);
  tone(1175,t+.3,.08,.05)
 }
 function victory(){
  if(!ctx) return;
  var t=now()+.03;
  alarm(false);
  [293.66,369.99,440,587.33,739.99,880].forEach((f,i)=>{
   tone(f,t+i*.13,1.5,.15,TR);
   tone(f/2,t+i*.13,1.2,.07)
  });
  padChord([73.42,110,146.83,185,220,293.66],t+.78,3.4,1);
  [587.33,739.99,880,1174.66].forEach(f=>{
   tone(f,t+.82,2.6,.1,TR)
  });
  for(var i=0;i<6;i++)
   pluck(PENTA[5+(i%5)]*2,t+1.1+i*.22,.05,1.8)
 }
 function unlock(){
  if(!AC) return false;
  if(!ctx){
   ctx=new AC();
   comp=ctx.createDynamicsCompressor();
   comp.threshold.value=-16;comp.ratio.value=6;
   cn(comp,ctx.destination);
   master=gain(muted?0:.9);cn(master,comp);
   noiseBuf=makeNoise();
   buildVerb();buildEngine();startMusic()
  }
  if(ctx.state!=='running') ctx.resume();
  setEngine(rpmS,windS);
  return true
 }
 function toggleMute(){
  muted=!muted;
  if(ctx&&master)
   master.gain.setTargetAtTime(muted?0:.9,now(),.04);
  return muted
 }
 window.AP_AUDIO={unlock,setEngine,ring,alarm,ui,
  victory,toggleMute,radio,setMusic,
  isMuted(){return muted},isUnlocked(){return !!ctx&&ctx.state==='running'}}
})();
