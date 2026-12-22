/* Sound effects and music, made with Web Audio (no sound files). All tunes are written for Snowmelt.
   Needs a global SO = {sfx,music,vol,mute}. */
const SND=(()=>{
  let ac=null,master,sfx,mus,noiseBuf,timer=null,nextT=0,step=0,scene='menu',pace=1,lastMove=0,lastWall=0;
  const m2f=m=>440*Math.pow(2,(m-69)/12);
  const fxOn=()=>ac&&!SO.mute&&SO.sfx!==false;
  function init(){
    if(ac){if(ac.state==='suspended'&&!document.hidden)ac.resume().catch(()=>{});return}
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    try{ac=new AC()}catch(e){return}
    master=ac.createGain();master.gain.value=.9;
    const lim=ac.createDynamicsCompressor();lim.threshold.value=-12;lim.ratio.value=10;lim.attack.value=.003;lim.release.value=.2;
    master.connect(lim);lim.connect(ac.destination);
    sfx=ac.createGain();sfx.gain.value=.75;sfx.connect(master);
    const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4200;lp.connect(master);
    mus=ac.createGain();mus.gain.value=0;mus.connect(lp);
    noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    music();
  }
  function tone(f,t,dur,type,vol,dest,att=.005,f2,glide){
    const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+(glide||Math.min(dur,.08)));
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);g.connect(dest||sfx);o.start(t);o.stop(t+dur+.05);return o;
  }
  function noise(t,dur,f,q,vol,dest,type='bandpass',f2){
    const n=ac.createBufferSource(),bq=ac.createBiquadFilter(),g=ac.createGain();n.buffer=noiseBuf;bq.type=type;bq.frequency.setValueAtTime(f,t);if(f2)bq.frequency.exponentialRampToValueAtTime(f2,t+dur);bq.Q.value=q;
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);n.connect(bq);bq.connect(g);g.connect(dest||sfx);n.start(t,Math.random()*.5);n.stop(t+dur+.02);
  }
  const bell=(f,t,v=.2,dest)=>{tone(f,t,.8,'sine',v,dest||sfx,.003);tone(f*2.76,t,.25,'sine',v*.18,dest||sfx,.003)};
  const marimba=(f,t,v,dest)=>{tone(f,t,.28,'sine',v,dest,.002);tone(f*4,t,.06,'sine',v*.25,dest,.001)};
  const pluck=(f,t,v,dest,len=.5)=>{tone(f,t,len,'triangle',v,dest,.003);tone(f*2,t,len*.4,'sine',v*.3,dest,.003)};
  const now=()=>ac.currentTime;
  const api={
    init,
    tap(){if(!fxOn())return;tone(900,now(),.05,'sine',.06)},
    // ice: a crisp snap and a glassy note that climbs with every brick in a row
    ice(run,burst){if(!fxOn())return;const t=now();if(t-lastMove<.025)return;lastMove=t;const S=[0,2,4,7,9],n=Math.min(14,(run||1)-1),m=79+S[n%5]+12*Math.floor(n/5);noise(t,.07,5200,1.4,burst?.1:.15,sfx,'bandpass',2600);bell(m2f(m),t,.085)},
    crack(){if(!fxOn())return;const t=now();if(t-lastMove<.02)return;lastMove=t;noise(t,.05,3600,2,.13);tone(1150,t,.06,'triangle',.05,sfx,.002,820)},
    stone(){if(!fxOn())return;const t=now();if(t-lastMove<.03)return;lastMove=t;tone(310,t,.07,'triangle',.1,sfx,.002,240);noise(t,.03,1500,2,.07)},
    wall(){if(!fxOn())return;const t=now();if(t-lastWall<.05)return;lastWall=t;tone(620,t,.035,'sine',.03,sfx,.002)},
    pad(off){if(!fxOn())return;const t=now();tone(m2f(57+Math.round((off||0)*3)),t,.13,'triangle',.17,sfx,.002);noise(t,.03,900,1.5,.08,sfx,'lowpass')},
    net(){if(!fxOn())return;const t=now();noise(t,.16,700,.8,.14,sfx,'lowpass');tone(220,t,.12,'sine',.1,sfx,.003,330,.1)},
    launch(){if(!fxOn())return;const t=now();tone(m2f(69),t,.12,'triangle',.08,sfx,.003,m2f(81),.1)},
    shot(){if(!fxOn())return;const t=now();if(t-lastWall<.06)return;lastWall=t;tone(1500,t,.05,'sine',.03,sfx,.002,2100,.04)},
    gift(){if(!fxOn())return;const t=now();[76,83,88].forEach((m,i)=>pluck(m2f(m),t+i*.06,.11,sfx,.35))},
    burst(){if(!fxOn())return;const t=now();noise(t,.4,1400,.6,.24,sfx,'lowpass',160);tone(120,t,.25,'sine',.22,sfx,.002,46,.2)},
    lost(){if(!fxOn())return;const t=now();[69,65,62].forEach((m,i)=>pluck(m2f(m),t+i*.13,.12,sfx,.5));noise(t,.3,500,.8,.12,sfx,'lowpass')},
    life(){if(!fxOn())return;const t=now();[77,81,84,89].forEach((m,i)=>bell(m2f(m),t+i*.08,.12))},
    clear(){if(!fxOn())return;const t=now()+.05;[[65,0],[69,.09],[72,.18],[77,.27],[81,.36],[84,.45],[89,.6]].forEach(([m,d])=>{bell(m2f(m+12),t+d,.1);pluck(m2f(m),t+d,.07,sfx,1.1)})},
    warn(){if(!fxOn())return;const t=now();tone(392,t,.16,'triangle',.09);tone(330,t+.18,.2,'triangle',.09)},
    win(){if(!fxOn())return;const t=now()+.1;[[77,0],[81,.12],[84,.24],[89,.36],[88,.54],[91,.66],[96,.82]].forEach(([m,d])=>{bell(m2f(m),t+d,.13);pluck(m2f(m-24),t+d,.06,sfx,.5)})},
    over(){if(!fxOn())return;const t=now()+.1;[[72,0],[70,.2],[69,.4],[65,.62],[60,.95]].forEach(([m,d])=>pluck(m2f(m),t+d,.1,sfx,.8))},
    good(){if(!fxOn())return;const t=now();[77,81,84].forEach((m,i)=>bell(m2f(m),t+i*.07,.13))},
    music,
    scene(s){scene=s;},
    pace(level){pace=1+Math.min(.45,(level-1)*.02)}, // the tune quickens with the levels
    duck(on){if(!ac)return;const t=ac.currentTime,want=!SO.mute&&SO.music!==false,vol=.55*(SO.vol==null?.4:SO.vol)*(on?.3:1);mus.gain.cancelScheduledValues(t);mus.gain.setValueAtTime(mus.gain.value,t);mus.gain.linearRampToValueAtTime(want?vol:0,t+.25)}
  };
  /* ---------- music ----------
     Menu and Calm: slow harp notes in F, like drips off a roof in the sun.
     Game: a light-footed walk in F and D minor with a plucked bass; it quickens as the walls go by. */
  const SLOW=[[53,60,65,69],[50,57,62,65],[46,53,58,62],[48,55,60,64]];           // F Dm Bb C
  const PROG=[[53,57,60],[57,60,64],[58,62,65],[60,64,67],[62,65,69],[58,62,65],[55,58,62],[60,64,67]]; // F Am Bb C Dm Bb Gm C
  const BASS=[[41,48],[45,52],[46,53],[36,43],[38,45],[46,53],[43,50],[36,43]];
  // 8th notes over 8 bars (0 = rest), written for this game
  const MEL=[77,0,81,0,84,0,81,77, 76,0,0,79,76,0,72,0, 74,0,77,0,82,0,81,79, 79,0,0,76,72,0,0,0,
             81,0,77,0,74,0,77,81, 82,0,81,0,77,0,74,0, 70,0,74,77,79,0,77,74, 76,0,79,0,72,0,0,0];
  function stepAt(s,t,beat){
    const pos=s%8;
    if(scene==='menu'||scene==='calm'){
      const ch=SLOW[Math.floor(s/16)%4],q=s%16;
      if(q===0)tone(m2f(ch[0]),t,beat*8,'sine',.05,mus,.8);
      const pat=[0,1,2,3,-1,2,3,1,2,-1,3,2,-1,1,2,-1][q];
      if(pat>=0)pluck(m2f(ch[pat]+12),t,.03+(q===0?.012:0),mus,1.8);
      if(q===10&&Math.random()<.6)bell(m2f(ch[Math.random()<.5?1:3]+24),t,.022,mus);
      return;
    }
    const bar=Math.floor(s/8)%8,ch=PROG[bar],bs=BASS[bar];
    if(pos===0||pos===3||pos===6)pluck(m2f(bs[pos===3?1:0]),t,.09,mus,beat*.9);
    if(pos===2||pos===5)ch.forEach((n,k)=>tone(m2f(n),t+k*.007,beat*.5,'triangle',.02,mus,.004));
    if(pos===0)tone(110,t,.12,'sine',.1,mus,.002,48,.1);
    if(pos===4)noise(t,.07,2200,.8,.035,mus,'bandpass');
    if(pos%2===1)noise(t,.025,8000,1,.018,mus,'highpass');
    const m=MEL[s%MEL.length];if(m&&!(Math.floor(s/64)%3===2&&pos%4===0))pluck(m2f(m),t,.05,mus,beat*1.1);
    if(Math.floor(s/64)%2===1&&pos%2===0)tone(m2f(ch[(pos/2)%3]+24),t,beat*.5,'sine',.012,mus,.003);
  }
  function music(){
    if(!ac)return;const want=!SO.mute&&SO.music!==false,t=ac.currentTime,vol=.55*(SO.vol==null?.4:SO.vol);
    mus.gain.cancelScheduledValues(t);mus.gain.setValueAtTime(mus.gain.value,t);mus.gain.linearRampToValueAtTime(want?vol:0,t+.6);
    if(want&&!timer){nextT=ac.currentTime+.1;timer=setInterval(()=>{if(!ac)return;const beat=60/(scene==='menu'||scene==='calm'?66:108*pace);while(nextT<ac.currentTime+.3){stepAt(step++,nextT,beat);nextT+=beat/2}},100)}
    if(!want&&timer){clearInterval(timer);timer=null}
  }
  api.restartTune=()=>{step=0};
  document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend().catch(()=>{});else if(!SO.mute)ac.resume().catch(()=>{})});
  document.addEventListener('pointerdown',()=>init(),true);
  document.addEventListener('keydown',()=>init(),true);
  return api;
})();
