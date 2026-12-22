/* Screens: home, journey, setup, the game loop and controls, pause menu, end of game, style, lessons, results. */
'use strict';
const ORDER=['journey','daily','classic','avalanche','volley','calm'],SKILL=['journey','classic','avalanche']; // SKILL: modes with a difficulty
const M_=COACH.MODES;
let view='home',G=null,TS=1,paused=false,raf=0,lastT=0,acc=0,lesson=null,gameOpts=null,endShown=false,endT=0,wait=0,saveT=0;
const DR=DRAW.make($('board'));
const RKEY='melt-results-v1',RES=new Map(),deleting=new Set();
const saveKey=m=>'melt-save-'+m;
const placeOf=lv=>DRAW.SCENES[Math.floor(lv/8)].name,wallName=lv=>`${placeOf(lv)} ${lv%8+1}`;

/* ---------- small helpers ---------- */
const buzz=ms=>{if(!PLAY.vib)return;try{if(window.SnowmeltApp&&window.SnowmeltApp.vibrate)window.SnowmeltApp.vibrate(ms);else if(navigator.vibrate)navigator.vibrate(ms)}catch(e){}};
function keepAwake(on){try{if(window.SnowmeltApp&&window.SnowmeltApp.keepAwake){window.SnowmeltApp.keepAwake(!!on);return}}catch(e){}
  try{if(on&&navigator.wakeLock&&!keepAwake.lock)navigator.wakeLock.request('screen').then(l=>{keepAwake.lock=l;l.addEventListener('release',()=>keepAwake.lock=null)}).catch(()=>{});else if(!on&&keepAwake.lock){keepAwake.lock.release().catch(()=>{});keepAwake.lock=null}}catch(e){}}
function measureText(){const t=textScale();if(Math.abs(t-TS)>.02){TS=t;document.documentElement.style.setProperty('--ts',TS)}}
function show(v){view=v;BACKDROP.hold(v==='game'); // a liquid background holds still while you play, so the game stays smooth
  measureText();['home','places','game','stats'].forEach(id=>$(id).hidden=id!==v);
  if(v!=='game')SND.scene('menu');if(v==='home')startHero();else stopHero()}
function chips(el,items,cur,onPick){el.innerHTML=items.map(([k,n])=>`<button data-k="${k}" aria-pressed="${k===cur}">${n}</button>`).join('');el.onclick=e=>{const b=e.target.closest('button');if(!b)return;SND.tap();[...el.children].forEach(x=>x.setAttribute('aria-pressed',x===b));onPick(b.dataset.k)}}
const openM=id=>{$(id).hidden=false;const s=$(id).querySelector('.sheet');if(s)s.scrollTop=0};
const closeM=id=>{$(id).hidden=true};
const starRow=(n,cls='')=>`<div class="stars ${cls}" role="img" aria-label="${n} of 3 stars">${[1,2,3].map(i=>`<svg class="${i<=n?'on':''}"><use href="#iStar"/></svg>`).join('')}</div>`;
const isLight=()=>DRAW.STYLES[OPT.style].light;
const EDGE={snow:'#dbe8f2',aurora:'#13264a',wool:'#ece0cd',bold:'#000000'};
function applyStyle(){if(!DRAW.STYLES[OPT.style])OPT.style='snow';
  document.body.classList.remove(...Object.keys(DRAW.STYLES));document.body.classList.add(OPT.style);DR.setStyle(OPT.style);
  DRAW.make.calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // a chosen background (the same set as Solitaire's tables) sits behind the screens; the field keeps its own look
  const c=BACKDROP.set(OPT.bg,OPT.bgmove,!isLight())||EDGE[OPT.style];
  document.querySelector('meta[name=theme-color]').setAttribute('content',c);BACKDROP.bars(c);small.a=small.b='';hero.key=''}

/* ---------- home ---------- */
const better=(m,a,b)=>a.score>b.score;
function best(m,not){let b=null;for(const r of RES.values())if(r.mode===m&&r!==not&&(!b||better(m,r,b)))b=r;return b}
const showBest=r=>r.mode==='volley'?plural(r.score,'turn'):num(r.score);
function wallStars(){const s={};for(const r of RES.values())if(r.mode==='journey'&&r.result==='done')s[r.lv]=Math.max(s[r.lv]||0,r.stars);return s}
const total=o=>Object.values(o).reduce((a,x)=>a+x,0);
function drawHome(){
  const t=today(),d=[...RES.values()].filter(r=>r.mode==='daily'&&r.day===t&&r.counted)[0],ws=wallStars(),wn=Object.keys(ws).length;
  $('modes').innerHTML=ORDER.map(m=>{
    const b=best(m),st=dailyStreak();let right='';
    if(m==='daily')right=d?`<div class="best">${num(d.score)}<small>${st>1?st+' days':'today'}</small></div>`:`<div class="best hot">Play<small>${st?st+' day streak':'new today'}</small></div>`;
    else if(m==='journey')right=wn?`<div class="best">${wn} of ${LEVELS.length}<small>${plural(total(ws),'star')}</small></div>`:'';
    else if(m==='calm')right='';
    else right=b?`<div class="best">${num(b.score)}<small>${m==='volley'?'most turns':'best'}</small></div>`:'';
    return`<button class="mcard" data-m="${m}"><div class="micon"><img src="icons/${m}.png" alt=""></div><div><b>${M_[m].name}</b>${loadSave(m)?'<span class="go">Game in progress</span>':`<span>${M_[m].desc}</span>`}</div>${right}</button>`}).join('');
}
$('modes').addEventListener('click',e=>{const b=e.target.closest('.mcard');if(!b)return;SND.tap();openMode(b.dataset.m)});
function openMode(m){if(!PLAY.seenTut&&!RES.size&&!openMode.asked){openMode.asked=true;openMode.then=m;openLearn(true)}else if(m==='journey')openPlaces();else openSetup(m)}
/* home picture: sparks drift over a frozen scene and leave spring behind them; it slowly freezes over again */
const hero={raf:0,key:'',i:Math.floor(Math.random()*6)};const heroC=$('hero');
function startHero(){if(hero.raf)return;let l=0;const step=t=>{hero.raf=requestAnimationFrame(step);if(document.hidden||t-l<30)return;const dt=Math.min(.06,(t-l)/1000);l=t;heroFrame(dt)};hero.raf=requestAnimationFrame(step)}
function stopHero(){cancelAnimationFrame(hero.raf);hero.raf=0}
function heroFrame(dt){
  const w=heroC.clientWidth,h=heroC.clientHeight;if(!w)return;const{c,d}=DRAW.fit(heroC,w,h),H=hero,P=w*d,Q=h*d,u=d;
  if(H.key!==[w,h,OPT.style].join()){H.key=[w,h,OPT.style].join();H.bg=DRAW.canvas(P,Q);const x=H.bg.getContext('2d');
    if(OPT.style==='bold'){x.fillStyle='#000';x.fillRect(0,0,P,Q)}else{DRAW.SCENES[H.i].paint(x,P,Q,Math.sqrt(P*Q)/110,DRAW.seedRnd(H.i*77+5));const t=DRAW.STYLES[OPT.style].tint;if(t){x.fillStyle=t;x.fillRect(0,0,P,Q)}}
    H.full=DRAW.frostSheet(P/2,Q/2,OPT.style,H.i+3);H.f=DRAW.canvas(P/2,Q/2);H.f.getContext('2d').drawImage(H.full,0,0);H.s=[[.2,.8,70,-62],[.75,.5,-84,48]].map(([a,b,p,q])=>({x:a*w,y:b*h,vx:p,vy:q}));H.n=0}
  const f=H.f.getContext('2d'),calm=DRAW.make.calm;
  if(!calm&&++H.n%4===0){f.globalAlpha=.012;f.drawImage(H.full,0,0);f.globalAlpha=1}
  for(const s of H.s){if(!calm){s.x+=s.vx*dt;s.y+=s.vy*dt}if(s.x<8||s.x>w-8){s.vx=Math.abs(s.vx)*(s.x<8?1:-1)}if(s.y<8||s.y>h-8){s.vy=Math.abs(s.vy)*(s.y<8?1:-1)}
    const r=30*d/2,X=s.x*d/2,Y=s.y*d/2,g=f.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');f.globalCompositeOperation='destination-out';f.fillStyle=g;f.fillRect(X-r,Y-r,r*2,r*2);f.globalCompositeOperation='source-over'}
  c.save();c.beginPath();c.roundRect(0,0,P,Q,20*d);c.clip();c.drawImage(H.bg,0,0);c.drawImage(H.f,0,0,P,Q);for(const s of H.s)DRAW.spark(c,s.x*d,s.y*d,6*d,false,OPT.style);
  if(OPT.style==='bold'){const b=Math.floor(P/8);for(let i=0;i<8;i++)c.drawImage(DRAW.sprite(b,Math.round(b/2),{k:'ice',hp:1,max:1,c:i%6},'bold',0),i*b,Q*.12)}
  c.restore();void u;
}

/* ---------- journey: six places, eight walls each ---------- */
const wallOpen=(ws,i)=>ws[i]!=null||Array.from({length:i},(_,k)=>k).filter(k=>ws[k]==null).length<3;
function openPlaces(){
  show('places');const ws=wallStars(),sv=loadSave('journey');let first=LEVELS.findIndex((_,i)=>ws[i]==null);
  $('plist').innerHTML=DRAW.SCENES.map((S,p)=>{const L=Array.from({length:8},(_,k)=>p*8+k),st=L.reduce((a,i)=>a+(ws[i]||0),0);
    return`<div class="place"><div class="phead"><canvas></canvas></div><div class="pcap"><b>${S.name}</b><span>${st} of 24 <svg><use href="#iStar"/></svg></span></div><div class="walls">`+
      L.map(i=>`<button data-i="${i}" class="${i===first?'now':''}${sv&&sv.lv===i?' sv':''}" ${wallOpen(ws,i)?'':'disabled'} aria-label="${wallName(i)}, ${ws[i]!=null?ws[i]+' stars':'not cleared'}">${i%8+1}${ws[i]!=null?starRow(ws[i]):''}</button>`).join('')+`</div></div>`}).join('');
  [...$('plist').children].forEach((el,p)=>placePic(el.querySelector('canvas'),p,Array.from({length:8},(_,k)=>ws[p*8+k]!=null)));
  $('places').scrollTop=0;const now=$('plist').querySelector('.now');if(now&&first>7)now.closest('.place').scrollIntoView({block:'start'});
}
/* a strip of each place, still frosted where walls are standing */
function placePic(cv,p,done){
  const w=cv.clientWidth||320,h=cv.clientHeight||84,{c,d}=DRAW.fit(cv,w,h),P=w*d,Q=h*d;if(OPT.style==='bold')return;
  DRAW.SCENES[p].paint(c,P,Q,Math.sqrt(P*Q)/95,DRAW.seedRnd(p*77+5));const t=DRAW.STYLES[OPT.style].tint;if(t){c.fillStyle=t;c.fillRect(0,0,P,Q)}
  if(done.every(x=>x))return;const f=DRAW.frostSheet(P/2,Q/2,OPT.style,p),x=f.getContext('2d');x.globalCompositeOperation='destination-out';
  done.forEach((on,i)=>{if(!on)return;const X=(i+.5)*f.width/8,r=f.width/6.5,g=x.createRadialGradient(X,f.height/2,0,X,f.height/2,r);g.addColorStop(0,'#000');g.addColorStop(.6,'rgba(0,0,0,.85)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,f.width,f.height)});
  c.globalAlpha=.88;c.drawImage(f,0,0,P,Q);c.globalAlpha=1;
}
/* a small picture of a wall for its setup sheet */
function wallPic(cv,lv){
  const{c,d}=DRAW.fit(cv,200,150),b=SM.parse(LEVELS[lv]).b,w=Math.floor(190*d/10),h=Math.round(w/2),y0=Math.round((150*d-b.length*h)/2);c.fillStyle=EDGE[OPT.style];c.beginPath();c.roundRect(0,0,200*d,150*d,12*d);c.fill();
  b.forEach((r,j)=>r.forEach((x,i)=>{if(x)c.drawImage(DRAW.sprite(w,h,x,OPT.style,(j*3+i*5)%4),Math.round(100*d-w*5+i*w),y0+j*h)}));
}
$('plist').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;SND.tap();openSetup('journey',+b.dataset.i)});
$('plBack').addEventListener('click',()=>{show('home');drawHome()});

/* ---------- setup ---------- */
let setupMode='classic',setupLv=0;
function openSetup(m,lv=0){
  setupMode=m;setupLv=lv;const J=m==='journey',skill=SKILL.includes(m);
  $('suTitle').textContent=J?wallName(lv):M_[m].name;$('suSub').textContent=J?'':M_[m].desc;
  $('suPic').hidden=!J;$('suDiffL').hidden=$('suDiff').hidden=!skill;
  if(skill)chips($('suDiff'),[['easy','Easy'],['normal','Normal'],['hard','Hard']],PLAY.diff,k=>{PLAY.diff=k;savePLAY();setupNote()});
  const s=loadSave(m),mine=s&&(!J||s.lv===lv);$('suResume').hidden=!mine;
  if(mine)$('suResume').textContent='Carry on: '+(J?plural(SM.left(s),'brick')+' left':m==='volley'?'turn '+s.turn:m==='calm'?'wall '+s.wall:m==='avalanche'?num(s.score)+' points':`wall ${s.wall}, ${num(s.score)} points`);
  $('suStart').textContent=mine?'Start a new game':'Play';
  setupNote();openM('setup');if(J)wallPic($('suPic'),lv);
}
function setupNote(){
  const m=setupMode;let n='';
  if(m==='daily')n=[...RES.values()].some(r=>r.mode==='daily'&&r.day===today()&&r.counted)?"You've played today's walls. Play again for fun: only your first game counts.":'Your first game today is the one that counts.';
  else if(SKILL.includes(m))n={easy:'A long paddle and a gentle spark.',normal:'A steady spark.',hard:'A short paddle and a quick spark.'}[PLAY.diff];
  $('suWn').textContent=n;
}
const closeSetup=()=>{closeM('setup')};
$('suStart').addEventListener('click',()=>{const m=setupMode,s=loadSave(m);if(s)endSaved(m,s);closeSetup();startGame({mode:m,diff:PLAY.diff,lv:setupLv})});
$('suResume').addEventListener('click',()=>{const s=loadSave(setupMode);closeSetup();if(s)resumeGame(s)});
$('suRules').addEventListener('click',()=>showRules(setupMode));
$('suCancel').addEventListener('click',closeSetup);

/* ---------- saved games: one per mode ---------- */
function loadSave(m){const s=store.get(saveKey(m),null);if(!s)return null;try{const g=SM.restore(s);if(!g||g.mode!==m||m==='journey'&&!LEVELS[g.lv]){store.del(saveKey(m));return null}if(m==='daily'&&g.day!==today()){endSaved(m,g);return null}return g}catch(e){return null}}
function endSaved(m,g){store.del(saveKey(m));if(g&&!g.over)record(g,m==='calm'?'done':'quit')}
const started=g=>g.bricks>0||g.lost>0||g.turn>1;
function saveGame(){if(!G||G.over||G.mode==='lesson'||!started(G))return;store.set(saveKey(G.mode),SM.snapshot(G))}

/* ---------- the game ---------- */
function startGame(o){
  gameOpts=o;lesson=o.mode==='lesson'?COACH.LESSONS.find(l=>l.k===o.lesson):null;
  G=SM.create({mode:o.mode,diff:SKILL.includes(o.mode)?o.diff:'normal',day:o.mode==='daily'?today():'',id:gid(),lv:o.lv||0,seed:o.mode==='journey'?undefined:o.seed,
    lesson:o.lesson,wall:lesson?lesson.wall:null,only:lesson?lesson.only:null,scene:lesson?COACH.LESSONS.indexOf(lesson):undefined});
  if(o.mode==='journey')G.rs=SM.hash(G.id); // the same wall, but not the same gifts every time
  beginPlay(true);
}
function resumeGame(g){G=g;gameOpts={mode:g.mode,diff:g.diff,lv:g.lv};lesson=null;if(!G.id)G.id=gid();beginPlay(false)}
const sceneOf=()=>G&&(G.mode==='calm'||G.mode==='volley'||G.mode==='lesson')?'calm':'game';
const paceOf=()=>G.mode==='journey'?1+G.lv/4:G.mode==='avalanche'?1+Math.max(0,G.rows-9)/12:G.wall;
function beginPlay(fresh){
  clearTimeout(endT);endShown=false;paused=false;finger=null;DR.clearFx();small.a=small.b='';show('game');SND.scene(sceneOf());SND.restartTune();SND.pace(sceneOf()==='calm'?1:paceOf());
  const hint=!lesson&&!PLAY.seenTut;$('tip').hidden=!lesson&&!hint;$('recall').hidden=G.mode!=='volley';$('livesC').hidden=$('powC').hidden=G.mode==='volley'||G.mode==='lesson';document.querySelector('.strip').hidden=G.mode==='lesson';if(G.mode==='calm'){$('livesC').hidden=true;$('powC').hidden=false}
  if(lesson)$('tip').textContent=lesson.tip;else if(hint)$('tip').textContent=G.mode==='volley'?'Drag to aim, then lift your finger to send the sparks.':'Drag anywhere to move the paddle. Lift your finger to let the spark go.';
  sizeBoard();hud(true);
  wait=!fresh&&G.mode!=='volley'&&!SM.waiting(G)?1.4:0;banner();
  saveT=0;keepAwake(true);lastT=0;acc=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
}
function sizeBoard(){const a=$('area');DR.resize(a.clientWidth,a.clientHeight);if(G)DR.frame(G,performance.now()/1000)}
new ResizeObserver(()=>{if(view==='game')sizeBoard()}).observe($('area'));
let keyDir=0;
function loop(t){
  raf=requestAnimationFrame(loop);if(!G)return;
  const dt=lastT?Math.min(.1,(t-lastT)/1000):0;lastT=t;
  if(!paused&&!G.over){
    if(wait>0){wait-=dt;if(wait<=0){wait=0;SND.launch()}banner()}
    else{if(keyDir){if(G.mode==='volley'){SM.vAim(G,G.ang+keyDir*dt*.9);G.aiming=true}else SM.steer(G,G.tx+keyDir*dt*115)}
      acc+=dt*(G.mode==='volley'?SM.vSpeed(G):1);while(acc>=SM.STEP){SM.update(G,SM.STEP);acc-=SM.STEP;if(G.over)break}}
    if(G.ev.length)events();if(!G)return;
    if((saveT+=dt)>8){saveT=0;saveGame()}
  }else if(G.ev.length)events();
  if(!G)return;DR.frame(G,t/1000);hud(false);
}
/* the strip above the field: sparks left, gifts at work (with a ring that runs down), bricks to go */
const small={a:'',b:''};
function drawSmall(){
  const m=G.mode;if(m==='volley'||m==='lesson')return;
  const a=[G.lives,OPT.style,OPT.bg].join();
  if(a!==small.a&&m!=='calm'){small.a=a;const{c,d}=DRAW.fit($('livesC'),112,34);for(let i=0;i<Math.max(3,G.lives);i++){const x=(12+i*18)*d;if(i<G.lives)DRAW.spark(c,x,17*d,6*d,false,OPT.style);else{c.strokeStyle=getComputedStyle(document.body).color;c.globalAlpha=.35;c.lineWidth=1.5*d;c.beginPath();c.arc(x,17*d,5.5*d,0,7);c.stroke();c.globalAlpha=1}}$('livesC').setAttribute('aria-label',plural(G.lives,'spark')+' left')}
  const on=Object.keys(SM.SECS).filter(k=>G.t[k]>0),b=on.map(k=>k+Math.round(G.t[k]*8)).join();
  if(b!==small.b){small.b=b;const w=$('powC').clientWidth,{c,d}=DRAW.fit($('powC'),w,34),z=Math.min(32,w/Math.max(1,on.length)),x0=w/2-z*(on.length-1)/2;on.forEach((k,i)=>DRAW.token(c,(x0+i*z)*d,17*d,z*.44*d,k,G.t[k]/SM.SECS[k]))}
}
let lastHud='';
function hud(force){
  if(!G)return;drawSmall();const m=G.mode,n=m==='avalanche'?G.rows:m==='volley'?G.sparks:SM.left(G);
  const key=[G.score,n,G.wall,G.turn,G.vphase].join('|');if(!force&&key===lastHud)return;lastHud=key;
  const b=hud.best=force||!hud.best||hud.best.m!==m?{m,r:best(m)}:hud.best,B=b.r;
  $('gScore').classList.toggle('words',m==='lesson'||m==='journey'||m==='volley');
  $('stat').innerHTML=m==='avalanche'?'':m==='volley'?`<b>${G.sparks}</b> ${G.sparks===1?'spark':'sparks'}`:m==='lesson'?'':`<b>${n}</b> to go`;
  $('recall').disabled=G.vphase!=='fly';
  if(m==='lesson'){$('gScore').textContent=lesson.name;$('gSub').textContent=lesson.about;return}
  if(m==='journey'){$('gScore').textContent=wallName(G.lv);$('gSub').innerHTML=starRow(SM.starsFor(G.lost));return}
  if(m==='volley'){$('gScore').textContent='Turn '+G.turn;$('gSub').textContent=!B?'Volley':B.score>=G.score?'Best '+showBest(B):'New best';return}
  $('gScore').textContent=num(G.score);$('gSub').textContent=m==='calm'?'Wall '+G.wall:m==='daily'?`Wall ${G.wall} of ${SM.DAILY_WALLS}`:(m==='classic'?`Wall ${G.wall} · `:'')+(!B?(m==='classic'?SM.DIFF[G.diff].name:'Avalanche'):B.score>=G.score?'Best '+num(B.score):'New best');
}
function banner(text,sub){
  if(text){$('banT').textContent=text;$('banS').textContent=sub||'';$('banner').hidden=false;clearTimeout(banner.t);banner.t=setTimeout(()=>$('banner').hidden=true,1300);return}
  clearTimeout(banner.t);const on=wait>0;$('banner').hidden=!on;if(on){$('banT').textContent='Ready';$('banS').textContent=G.mode==='journey'?wallName(G.lv):M_[G.mode]?M_[G.mode].name:''}
}
function events(){
  const L=G.ev;G.ev=[];let near=G.near;
  for(const e of L){
    DR.event(G,e);
    switch(e.t){
      case'break':if(e.k!=='ember')SND.ice(e.run,e.how==='burst');if(G.mode!=='lesson'&&!PLAY.seenTut&&G.bricks>9){PLAY.seenTut=true;savePLAY()}break; // the hint stays until this game ends, so the field doesn't change size mid-play
      case'crack':SND.crack();break;
      case'stone':SND.stone();break;
      case'wall':if(G.mode!=='volley')SND.wall();break;
      case'pad':SND.pad(e.off);buzz(8);break;
      case'net':SND.net();break;
      case'launch':SND.launch();break;
      case'shot':SND.shot();break;
      case'take':if(e.k==='life')SND.life();else SND.gift();buzz(18);break;
      case'orb':SND.gift();break;
      case'life':SND.life();break;
      case'burst':SND.burst();buzz(30);break;
      case'sweep':SND.clear();break;
      case'lost':if(e.lives>0){SND.lost();buzz(90)}break;
      case'clear':if(G.mode==='journey'||G.mode==='lesson'){SND.win();buzz([30,40,60])}else{SND.clear();buzz(40);const last=G.mode==='daily'&&G.wall===SM.DAILY_WALLS;banner(last?'All three!':'Wall '+G.wall+' melted',e.bonus?'+'+num(e.bonus):'')}break;
      case'wallup':SND.pace(sceneOf()==='calm'?1:paceOf());hud(true);saveGame();break;
      case'aim':saveGame();break;
      case'over':SND.over();buzz(120);finish();break;
      case'done':if(G.mode==='lesson')lessonDone();else finish();break;
    }
    if(!G)return;
  }
  if(lesson&&G&&!G.over&&lesson.goal(G)){G.over=true;SND.win();lessonDone()}
  if(G&&near&&!events.near){SND.warn();buzz(40)}events.near=near;
  if(G&&G.mode==='avalanche')SND.pace(paceOf());
}

/* ---------- controls ----------
   Drag anywhere: the paddle moves with the finger (a little further than it, so a thumb can reach both sides).
   Lifting the finger, or a tap, lets go of a waiting spark. A mouse moves the paddle without a button.
   Volley: drag to aim, lift to send; back down to the ground cancels. */
const SENS={low:1,normal:1.4,high:1.9};
let finger=null;const playing=()=>view==='game'&&G&&!paused&&!G.over&&![...document.querySelectorAll('.modal')].some(m=>!m.hidden);
function aimAt(e){const r=$('board').getBoundingClientRect(),[x,y]=DR.toField(e.clientX-r.left,e.clientY-r.top),up=SM.VFLOOR-y;G.aiming=up>5;if(G.aiming)SM.vAim(G,Math.atan2(x-G.lx,up))}
$('game').addEventListener('pointerdown',e=>{
  SND.init();if(e.target.closest('button')||!playing())return;
  if(finger){if(G.mode!=='volley'&&SM.launch(G))events();return} // a second finger only lets go
  finger={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,far:false};
  if(G.mode==='volley'&&G.vphase==='aim')finger.aim=true;
});
addEventListener('pointermove',e=>{
  if(!playing())return;
  if(G.mode==='volley'){if(finger&&finger.id===e.pointerId&&finger.aim){if(Math.hypot(e.clientX-finger.x,e.clientY-finger.y)>8)finger.far=true;if(finger.far)aimAt(e)}else if(!finger&&e.pointerType==='mouse'&&G.vphase==='aim')aimAt(e);return}
  if(e.pointerType==='mouse'){const r=$('board').getBoundingClientRect();SM.steer(G,DR.toField(e.clientX-r.left,0)[0]);return}
  if(!finger||finger.id!==e.pointerId)return;
  SM.steer(G,G.tx+(e.clientX-finger.x)/DR.geom().k*(SENS[PLAY.sens]||1.4));finger.x=e.clientX;
});
addEventListener('pointerup',e=>{
  if(!finger||finger.id!==e.pointerId)return;const f=finger;finger=null;if(!playing()||wait>0)return;
  if(G.mode==='volley'){if(f.aim&&G.vphase==='aim'){if(!f.far&&e.timeStamp-f.t<130&&e.pointerType!=='mouse')G.aiming=false;else{aimAt(e);if(G.aiming)SM.vFire(G);G.aiming=false}}}
  else SM.launch(G);
  if(G.ev.length)events();
});
addEventListener('pointercancel',e=>{if(finger&&finger.id===e.pointerId){finger=null;if(G)G.aiming=false}});
$('recall').addEventListener('click',()=>{if(playing()){SND.tap();SM.vRecall(G)}});
const KEYS={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1};
addEventListener('keydown',e=>{
  if(view!=='game')return;
  if(e.code==='Escape'||e.code==='KeyP'){if(!$('help').hidden)closeM('help');else if(paused&&!$('menu').hidden)resume();else pause();return}
  if(!playing())return;if(KEYS[e.code]){keyDir=KEYS[e.code];e.preventDefault()}
  else if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();if(e.repeat||wait>0)return;if(G.mode==='volley'){if(G.vphase==='fly')SM.vRecall(G);else{SM.vFire(G);G.aiming=false}}else SM.launch(G);if(G.ev.length)events()}});
addEventListener('keyup',e=>{if(KEYS[e.code]===keyDir)keyDir=0});

/* ---------- pause ---------- */
function stopInput(){finger=null;keyDir=0;if(G)G.aiming=false}
function pause(){if(!G||G.over||paused)return;paused=true;stopInput();BACKDROP.hold(false);saveGame();
  const m=G.mode;$('mSub').textContent=m==='lesson'?lesson.name:m==='journey'?wallName(G.lv)+' · '+SM.DIFF[G.diff].name:M_[m].name+(SKILL.includes(m)?' · '+SM.DIFF[G.diff].name:'')+(m==='volley'?' · turn '+G.turn:m==='avalanche'?'':' · wall '+G.wall);
  chips($('mSnd'),[['on','On'],['fx','Effects only'],['off','Off']],SO.mute?'off':SO.music?'on':'fx',k=>{SO.mute=k==='off';SO.music=k==='on';SO.sfx=k!=='off';saveSO();SND.music()});
  $('mLeave').textContent=m==='calm'?'Finish this game':m==='lesson'?'Leave the lesson':'Save and leave';$('mLeave').classList.toggle('warn',m==='calm');
  openM('menu');keepAwake(false)}
function resume(){closeM('menu');closeM('help');paused=false;BACKDROP.hold(view==='game');lastT=0;keepAwake(true);if(G&&G.mode!=='volley'&&!SM.waiting(G)&&G.phase==='play'){wait=1.1;banner()}}
$('gPause').addEventListener('click',()=>{SND.tap();pause()});
$('mClose').addEventListener('click',resume);
$('mRules').addEventListener('click',()=>showRules(G?G.mode:'classic'));
$('mRestart').addEventListener('click',()=>{if(!G)return;const o=gameOpts,g=G;store.del(saveKey(g.mode));record(g,g.mode==='calm'?'done':'quit');closeM('menu');startGame(o)});
$('mLeave').addEventListener('click',()=>{closeM('menu');paused=false;if(G&&G.mode==='calm'){if(!G.bricks){store.del(saveKey('calm'));leaveGame(true)}else{G.over=true;G.result='done';finish()}}else leaveGame()});
$('gHome').addEventListener('click',()=>{SND.tap();leaveGame()});
function leaveGame(drop){
  if(!G)return;const m=G.mode;if(!G.over&&!drop)saveGame();closeGame();
  if(m==='journey')openPlaces();else{show('home');drawHome();if(m==='lesson')openLearn()}
}
function closeGame(){clearTimeout(endT);stopInput();$('banner').hidden=true;G=null;lesson=null;paused=false;cancelAnimationFrame(raf);keepAwake(false)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&view==='game'&&G&&!G.over)pause()});
addEventListener('pagehide',()=>{if(view==='game')saveGame()});

/* ---------- end of a game ---------- */
function finish(){
  if(endShown||!G)return;endShown=true;keepAwake(false);stopInput();
  const m=G.mode,g=G,won=g.result==='done',r=record(G,G.result||'over'),prev=best(m,r),was=m==='journey'?Math.max(0,...[...RES.values()].filter(x=>x!==r&&x.mode===m&&x.lv===g.lv&&x.result==='done').map(x=>x.stars)):0;
  store.del(saveKey(m));clearTimeout(endT);
  endT=setTimeout(()=>{
    if(G!==g)return;const cell=(v,l)=>`<div><b>${v}</b><span>${l}</span></div>`;
    $('endT').textContent=m==='journey'?(won?'Spring is here!':'Out of sparks'):m==='daily'?(won?'All three walls melted!':'Out of sparks'):m==='calm'?'Well played':m==='volley'?'The ice reached the ground':m==='avalanche'&&g.lives>0?'The ice got through':'Out of sparks';
    $('endSub').textContent=m==='journey'?wallName(g.lv):M_[m].name+(m==='daily'?' · '+niceDay(g.day):SKILL.includes(m)?' · '+SM.DIFF[g.diff].name:'');
    $('endRes').innerHTML=m==='volley'?cell(g.score,'Turns')+cell(num(g.bricks),'Bricks')+cell(g.sparks,'Sparks'):m==='journey'?cell(num(g.bricks),'Bricks')+cell(g.best,'Best run')+cell(fmt(g.clock),'Time'):cell(num(g.score),'Score')+(m==='avalanche'?cell(num(g.bricks),'Bricks'):cell(g.wall-(won&&m!=='calm'?0:1),'Walls'))+cell(g.best,'Best run');
    const isBest=r&&m!=='journey'&&m!=='calm'&&r.score>0&&(!prev||better(m,r,prev));
    $('endStars').hidden=!(m==='journey'&&won);if(m==='journey'&&won){$('endStars').innerHTML=starRow(r?r.stars:1).replace(/^<div[^>]*>|<\/div>$/g,'');if(r&&r.stars>was)SND.good()}
    $('endBest').innerHTML=isBest?`<span class="newbest">${m==='volley'?'Your most turns yet!':'New best score!'}</span>`:'';
    let note='';
    if(m==='daily')note=r&&r.counted?`Day streak: ${dailyStreak()}.`:'Just for fun: your first game today is the one that counts.';
    else if(m==='journey')note=won?(r&&r.stars<3?(r.stars===2?'Lose no sparks for three stars.':'Lose fewer sparks for more stars.'):''):plural(SM.left(g),'brick')+' left. The next walls may already be open.';
    else if(prev&&!isBest&&m!=='calm')note=`Your best is ${showBest(prev)}.`;
    $('endNote').textContent=note;
    const nx=m==='journey'&&won?nextWall(g.lv):-1;
    $('endGo').textContent=nx>=0?'Next wall':m==='journey'?'Try again':'Play again';
    if(nx>=0)gameOpts={mode:'journey',lv:nx,diff:g.diff};
    $('endAlt').textContent=nx>=0?'Play this one again':'See your results';finish.again=nx>=0?g.lv:-1;finish.mode=m;finish.diff=g.diff;
    $('endHome').textContent=m==='journey'?'All walls':'All modes';
    if(isBest)SND.good();
    $('endAlt').hidden=false;openM('endM');
  },won?700:1200);
}
function nextWall(i){const ws=wallStars();for(let k=1;k<LEVELS.length;k++){const j=(i+k)%LEVELS.length;if(ws[j]==null&&wallOpen(ws,j))return j}return-1}
function niceDay(d){const[y,m,dd]=d.split('-').map(Number);return new Date(y,m-1,dd).toLocaleDateString([],{month:'short',day:'numeric'})}
$('endGo').addEventListener('click',()=>{closeM('endM');if(finish.mode==='lesson'&&gameOpts.mode!=='lesson'){closeGame();openPlaces()}else startGame(gameOpts||{mode:'classic',diff:PLAY.diff})});
$('endAlt').addEventListener('click',()=>{closeM('endM');if(finish.mode==='journey'&&finish.again>=0){startGame({mode:'journey',lv:finish.again,diff:finish.diff});return}const m=G?G.mode:'all';closeGame();openStats(m)});
$('endHome').addEventListener('click',()=>{closeM('endM');const m=finish.mode;closeGame();if(m==='journey')openPlaces();else{show('home');drawHome()}});

/* ---------- rules and lessons ---------- */
const ul=a=>`<ul class="rules">${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
function showRules(m){
  const D=M_[m];$('hlTitle').textContent=D?D.name:'How it works';
  $('hlBody').innerHTML=ul(D?D.rules:M_.journey.rules)+(m==='volley'?'':`<div class="lbl">Gifts</div><div class="gifts">${COACH.GIFTS.filter(([k])=>m!=='calm'||k!=='net'&&k!=='life').map(([k,t])=>`<canvas data-k="${k}"></canvas><div><b>${DRAW.TOKENS[k][1]}.</b> ${t}.</div>`).join('')}</div><div class="lbl">Controls</div>${ul(COACH.HOW)}<div class="lbl">Good to know</div>${ul(COACH.GENERAL)}`);
  $('hlBody').querySelectorAll('canvas').forEach(cv=>{const{c,d}=DRAW.fit(cv,30,30);DRAW.token(c,15*d,15*d,14*d,cv.dataset.k)});
  openM('help');
}
$('hlClose').addEventListener('click',()=>closeM('help'));
$('lnRules').addEventListener('click',()=>showRules(''));
function openLearn(first){
  const done=PLAY.lessons||{};
  $('lnList').innerHTML=COACH.LESSONS.map((l,i)=>`<button class="lesson${done[l.k]?' done':''}" data-k="${l.k}"><span class="n">${done[l.k]?'✓':i+1}</span><div>${l.name}<span>${esc(l.about)}</span></div></button>`).join('');
  openLearn.first=first===true;$('lnClose').textContent=first===true?'Skip and play':'Done';openM('learn');
}
$('hLearn').addEventListener('click',()=>{SND.tap();openLearn()});
$('lnList').addEventListener('click',e=>{const b=e.target.closest('.lesson');if(!b)return;closeM('learn');startGame({mode:'lesson',lesson:b.dataset.k})});
$('lnClose').addEventListener('click',()=>{closeM('learn');if(openLearn.first)openMode(openMode.then||'journey')});
function lessonDone(){
  if(endShown)return;endShown=true;PLAY.lessons=Object.assign({},PLAY.lessons,{[lesson.k]:1});PLAY.seenTut=true;savePLAY();const g=G,l=lesson;
  clearTimeout(endT);endT=setTimeout(()=>{if(G!==g)return;
    const next=COACH.LESSONS[COACH.LESSONS.indexOf(l)+1];
    $('endT').textContent='Well done!';$('endSub').textContent=l.name;$('endStars').hidden=true;$('endRes').innerHTML='';$('endBest').innerHTML='';
    $('endNote').textContent=next?`Next: ${next.name.toLowerCase()}.`:"That's everything you need.";
    $('endGo').textContent=next?'Next lesson':'Start the Journey';$('endAlt').hidden=true;$('endHome').textContent='All modes';finish.mode='lesson';
    gameOpts=next?{mode:'lesson',lesson:next.k}:{mode:'journey',lv:0,diff:PLAY.diff};openM('endM')},1100);
}

/* ---------- style and sound ---------- */
function drawBg(){BACKDROP.picker($('bgSet'),{value:OPT.bg,move:OPT.bgmove,night:!isLight(),orig:{name:'Original',bg:'radial-gradient(120% 80% at 50% 20%,var(--bg1),var(--bg2))'},accent:'var(--acc)',
  onChange:(v,mv)=>{OPT.bg=v;OPT.bgmove=mv;saveOPT();applyStyle();drawBg();SND.tap()}})}
const onOff=[['on','On'],['off','Off']];
function openStyle(){
  $('styles').innerHTML=Object.entries(DRAW.STYLES).map(([k,s])=>`<button class="sty" data-k="${k}" aria-pressed="${OPT.style===k}"><canvas style="width:120px;height:48px"></canvas>${s.name}</button>`).join('');
  [...$('styles').children].forEach(b=>{const k=b.dataset.k,{c,d}=DRAW.fit(b.querySelector('canvas'),120,48),w=Math.round(34*d),h=Math.round(17*d);c.fillStyle=EDGE[k];c.fillRect(0,0,120*d,48*d);[[0,1],[3,1],[4,1],[1,1],[5,2],[2,1]].forEach(([q,hp],i)=>c.drawImage(DRAW.sprite(w,h,{k:'ice',hp,max:hp,c:q},k,i%4),Math.round((9+(i%3)*34)*d),Math.round((7+(i>2?17:0))*d)))});
  drawBg();
  chips($('swSet'),[['low','Exactly'],['normal','A bit further'],['high','Much further']],PLAY.sens,k=>{PLAY.sens=k;savePLAY()});
  chips($('vibSet'),onOff,PLAY.vib?'on':'off',k=>{PLAY.vib=k==='on';savePLAY();if(PLAY.vib)buzz(30)});
  chips($('sfxSet'),onOff,SO.sfx&&!SO.mute?'on':'off',k=>{SO.sfx=k==='on';if(SO.sfx)SO.mute=false;saveSO();SND.good()});
  chips($('musSet'),onOff,SO.music&&!SO.mute?'on':'off',k=>{SO.music=k==='on';if(SO.music)SO.mute=false;saveSO();SND.init();SND.music()});
  $('musVol').value=SO.vol;openM('style');
}
$('styles').addEventListener('click',e=>{const b=e.target.closest('.sty');if(!b)return;OPT.style=b.dataset.k;saveOPT();applyStyle();drawBg();[...$('styles').children].forEach(x=>x.setAttribute('aria-pressed',x===b))});
$('musVol').addEventListener('input',e=>{SO.vol=+e.target.value;saveSO();SND.music()});
$('hStyle').addEventListener('click',()=>{SND.tap();openStyle()});
$('styDone').addEventListener('click',()=>closeM('style'));

/* ---------- results ---------- */
const RESULTS=['over','done','quit'];
const nz=x=>Math.max(0,Math.round(Number(x)||0));
function clean(r){
  if(!r||typeof r!=='object')return null;const id=String(r.id||'');
  if(!/^[\w.-]{4,60}$/.test(id)||!ORDER.includes(r.mode)||!SM.DIFF[r.diff]||!RESULTS.includes(r.result))return null;
  const lv=r.mode==='journey'?Number(r.lv):-1;if(r.mode==='journey'&&!(Number.isInteger(lv)&&lv>=0&&lv<LEVELS.length))return null;
  return{id,mode:r.mode,diff:r.diff,score:nz(r.score),walls:nz(r.walls),bricks:nz(r.bricks),run:nz(r.run),gifts:nz(r.gifts),bursts:nz(r.bursts),lost:nz(r.lost),
    secs:Math.max(0,Math.round((Number(r.secs)||0)*10)/10),result:r.result,at:nz(r.at),day:/^\d{4}-\d\d-\d\d$/.test(r.day||'')?r.day:'',counted:!!r.counted,lv,stars:Math.min(3,nz(r.stars)),synced:!!r.synced};
}
(store.get(RKEY,[])||[]).forEach(r=>{const c=clean(r);if(c)RES.set(c.id,c)});
function saveRes(){store.set(RKEY,[...RES.values()])}
function record(g,result){
  if(!g||g.mode==='lesson'||g.recorded)return null;
  if(result==='quit'&&g.bricks<5)return null; // a game left straight away doesn't count
  g.recorded=true;const won=result==='done';
  const r=clean({id:g.id||gid(),mode:g.mode,diff:g.diff,score:g.score,walls:g.mode==='volley'||g.mode==='avalanche'?0:g.mode==='journey'?(won?1:0):g.wall-(won&&g.mode==='daily'?0:1),bricks:g.bricks,run:g.best,gifts:g.gifts,bursts:g.bursts,lost:g.lost,secs:g.clock,result,at:Date.now(),
    day:g.mode==='daily'?g.day:'',counted:false,lv:g.mode==='journey'?g.lv:-1,stars:g.mode==='journey'&&won?SM.starsFor(g.lost):0});
  if(!r)return null;
  if(r.mode==='daily')r.counted=![...RES.values()].some(x=>x.mode==='daily'&&x.day===r.day&&x.counted);
  RES.set(r.id,r);saveRes();queueUp(r);return r;
}
const sorted=f=>[...RES.values()].filter(r=>f==='all'||r.mode===f).sort((a,b)=>a.at-b.at);
function dailyDays(){return new Set(sorted('daily').filter(r=>r.counted).map(r=>r.day))}
function dailyStreak(bestRun){
  const days=[...dailyDays()].sort();if(bestRun){let top=0,cur=0,prev=null;for(const d of days){cur=prev&&dayDiff(prev,d)===1?cur+1:1;top=Math.max(top,cur);prev=d}return top}
  const set=new Set(days);let d=today(),n=0;if(!set.has(d))d=shiftDay(d,-1);while(set.has(d)){n++;d=shiftDay(d,-1)}return n;
}
const when=ms=>new Date(ms).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const tile=(v,l,s='')=>`<div class="tile"><b>${v}</b><span>${l}</span>${s?`<small>${s}</small>`:''}</div>`;
const sum=(L,k)=>L.reduce((a,r)=>a+r[k],0),any=f=>L=>L.some(f);
const TROPHIES=[
  ['first','First thaw','Clear a wall',any(r=>r.walls>0)],
  ['clean','Not a spark lost','Three stars on any wall',any(r=>r.stars===3)],
  ['run12','Behind the ice','Break 12 bricks in one run',any(r=>r.mode!=='volley'&&r.run>=12)],
  ['run30','Runaway thaw','Break 30 bricks in one run',any(r=>r.mode!=='volley'&&r.run>=30)],
  ['burst','Chain of embers','Set off 6 embers in one game',any(r=>r.bursts>=6)],
  ['gift','Good catch','Catch 10 gifts in one game',any(r=>r.mode!=='volley'&&r.gifts>=10)],
  ['w5','Warming up','Clear 5 walls in Classic',any(r=>r.mode==='classic'&&r.walls>=5)],
  ['w12','Early spring','Clear 12 walls in Classic',any(r=>r.mode==='classic'&&r.walls>=12)],
  ['hard','Quick hands','Clear 3 walls in Classic on Hard',any(r=>r.mode==='classic'&&r.diff==='hard'&&r.walls>=3)],
  ['av','Holding the line','Score 10,000 in Avalanche',any(r=>r.mode==='avalanche'&&r.score>=10000)],
  ['v30','Sharpshooter','Last 30 turns in Volley',any(r=>r.mode==='volley'&&r.score>=30)],
  ['v75','Every angle','Last 75 turns in Volley',any(r=>r.mode==='volley'&&r.score>=75)],
  ['day3','Clean sweep','Clear all three walls of a Daily Thaw',any(r=>r.mode==='daily'&&r.result==='done')],
  ['week','Seven days','Play the Daily Thaw 7 days running',()=>dailyStreak(true)>=7],
  ['j24','Halfway there','Clear 24 walls of the Journey',()=>Object.keys(wallStars()).length>=24],
  ['j48','Spring everywhere','Clear all 48 walls',()=>Object.keys(wallStars()).length>=48],
  ['s120','Bright skies','Earn 120 stars',()=>total(wallStars())>=120],
  ['b5k','Icebreaker','Break 5,000 bricks in all',L=>sum(L,'bricks')>=5000]
];
let filt='all',showN=25;
$('tabs').innerHTML=[['all','All'],...ORDER.map(k=>[k,M_[k].short])].map(([k,n])=>`<button data-f="${k}">${n}</button>`).join('');
const RTXT={over:'Ended',done:'Finished',quit:'Left'};
const DN={easy:'Easy',normal:'Normal',hard:'Hard'};
function renderStats(){
  if(view!=='stats')return;
  [...$('tabs').children].forEach(b=>b.classList.toggle('on',b.dataset.f===filt));
  const list=sorted(filt);let h='';
  if(!list.length){$('statsBody').innerHTML=`<div class="ccard"><p class="emptyc">No ${filt==='all'?'':M_[filt].name+' '}games yet. Finish a game and your results show up here.</p></div>`+(filt==='all'?trophyCard():'');return}
  const b=best(filt),ws=wallStars(),avg=()=>num(sum(list,'score')/list.length|0);
  if(filt==='daily')h+=`<div class="tiles">${tile(dailyDays().size,'Days played')}${tile(dailyStreak(),'Streak','best '+dailyStreak(true))}${tile(num(b.score),'Best')}</div>`;
  else if(filt==='journey')h+=`<div class="tiles">${tile(Object.keys(ws).length,'Walls','of '+LEVELS.length)}${tile(total(ws),'Stars','of '+LEVELS.length*3)}${tile(num(sum(list,'bricks')),'Bricks')}</div>`;
  else if(filt==='all')h+=`<div class="tiles">${tile(num(list.length),'Games')}${tile(num(sum(list,'bricks')),'Bricks')}${tile(num(sum(list,'walls')),'Walls')}</div>`;
  else if(filt==='calm')h+=`<div class="tiles">${tile(num(list.length),'Games')}${tile(num(sum(list,'bricks')),'Bricks')}${tile(num(sum(list,'walls')),'Walls')}</div>`;
  else h+=`<div class="tiles">${tile(list.length,'Games')}${tile(num(b.score),filt==='volley'?'Most turns':'Best')}${tile(avg(),'Average')}</div>`;
  if(filt==='all'){
    h+=trophyCard();
    h+=`<div class="ccard"><h3>By mode</h3><table class="btab"><thead><tr><th>Mode</th><th>Games</th><th>Best</th><th>Bricks</th></tr></thead><tbody>`+ORDER.map(k=>{const L=sorted(k),x=best(k);return`<tr><td>${M_[k].short}</td><td>${L.length}</td><td>${k==='journey'?Object.keys(ws).length+' of '+LEVELS.length:x&&k!=='calm'?num(x.score):'–'}</td><td>${num(sum(L,'bricks'))}</td></tr>`}).join('')+`</tbody></table></div>`;
  }else if(filt!=='journey'){
    if(filt!=='calm'){const hs=list.slice().sort((x,y)=>better(filt,x,y)?-1:1).slice(0,10),last=list[list.length-1],W=filt==='classic'||filt==='daily';
      h+=`<div class="ccard"><h3>${filt==='volley'?'Longest games':'High scores'}</h3><table class="btab"><thead><tr><th>#</th><th>${filt==='volley'?'Turns':'Score'}</th><th>${W?'Walls':'Bricks'}</th><th>${SKILL.includes(filt)?'Difficulty':'Day'}</th></tr></thead><tbody>`+
        hs.map((r,i)=>`<tr class="${r===last?'me':''}"><td>${i+1}</td><td>${num(r.score)}</td><td>${num(W?r.walls:r.bricks)}</td><td>${SKILL.includes(filt)?DN[r.diff]:niceDay(r.day||today(new Date(r.at)))}</td></tr>`).join('')+`</tbody></table></div>`}
    if(filt!=='volley')h+=`<div class="tiles">${tile(num(sum(list,'gifts')),'Gifts')}${tile(num(sum(list,'bursts')),'Embers')}${tile(Math.max(...list.map(r=>r.run)),'Best run')}</div>`;
  }
  const rows=list.slice().reverse();
  h+=`<div class="ccard"><h3>Recent games</h3><ul class="hist">`+rows.slice(0,showN).map(r=>{
    const more=[SKILL.includes(r.mode)?DN[r.diff]:'',plural(r.bricks,'brick'),r.mode==='classic'||r.mode==='calm'?plural(r.walls,'wall'):''].filter(Boolean);
    return`<li class="${r.result==='quit'?'q':''}"><div><b>${r.mode==='journey'?wallName(r.lv):M_[r.mode].name}${r.counted?`<span class="tag">${niceDay(r.day)}</span>`:''}</b><span>${when(r.at)} · ${more.join(', ')}</span></div><div class="rt">${r.mode==='journey'?(r.result==='done'?starRow(r.stars):''):`<b>${r.mode==='calm'?'':showBest(r)}</b>`}<span>${r.mode==='journey'&&r.result==='done'?'Cleared':RTXT[r.result]}</span></div></li>`}).join('')+`</ul>${rows.length>showN?`<button class="more" id="moreBtn">Show more (${rows.length-showN} left)</button>`:''}</div>`;
  $('statsBody').innerHTML=h;
}
function trophyCard(){const all=sorted('all'),on=TROPHIES.map(t=>!!t[3](all));
  return`<div class="ccard"><h3>Trophies · ${on.filter(Boolean).length} of ${TROPHIES.length}</h3><div class="troph">`+TROPHIES.map(([,n,d],i)=>`<div class="tro${on[i]?'':' off'}"><svg style="color:${on[i]?'var(--acc)':'#999'}"><use href="#iTrophy"/></svg><b>${n}</b><span>${d}</span></div>`).join('')+`</div></div>`}
$('statsBody').addEventListener('click',e=>{if(e.target.closest('#moreBtn')){showN+=25;renderStats()}});
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){filt=b.dataset.f;showN=25;renderStats();b.scrollIntoView({inline:'nearest',block:'nearest'})}});
function openStats(f){if(f&&(f==='all'||ORDER.includes(f)))filt=f;show('stats');$('stats').scrollTop=0;renderStats()}
$('hStats').addEventListener('click',()=>{SND.tap();openStats('all')});
$('closeStats').addEventListener('click',()=>{$('csvBox').innerHTML='';show('home');drawHome()});
const CSVH='date,mode,difficulty,score,walls,bricks,best run,gifts,embers,sparks lost,seconds,result,day,counted,wall number,stars';
$('copyBtn').addEventListener('click',()=>{
  const csv=CSVH+'\n'+sorted('all').map(r=>{const d=new Date(r.at),p=x=>String(x).padStart(2,'0');
    return[`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`,M_[r.mode].name,DN[r.diff],r.score,r.walls,r.bricks,r.run,r.gifts,r.bursts,r.lost,r.secs,RTXT[r.result],r.day,r.counted?'yes':'no',r.lv<0?'':r.lv+1,r.stars].join(',')}).join('\n');
  const b=$('copyBtn'),fallback=()=>{$('csvBox').innerHTML='<textarea class="csv" readonly></textarea>';const t=$('csvBox').firstChild;t.value=csv;t.focus();t.select();b.textContent='Select all and copy'};
  try{navigator.clipboard.writeText(csv).then(()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy CSV',2000)},fallback)}catch(e){fallback()}
});
$('impBtn').addEventListener('click',()=>{
  $('csvBox').innerHTML='<div class="imp"><p>Paste results copied with Copy CSV from another copy of this app. Games already here are skipped.</p><textarea class="csv" id="impTxt" placeholder="'+CSVH+'"></textarea><button class="lnk" id="impGo">Import these results</button><p id="impMsg"></p></div>';
  $('impGo').addEventListener('click',()=>{const n=importCsv($('impTxt').value);$('impMsg').textContent=n?`Imported ${plural(n,'game')}.`:'Nothing new to import. Check that you pasted the copied results.'});
});
function importCsv(txt){
  const key=r=>[Math.floor(r.at/60000),r.mode,r.score,r.bricks,r.lv].join('|'),have=new Set([...RES.values()].map(key));let n=0;
  const rev=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[v,k])),M2=Object.fromEntries(ORDER.map(k=>[M_[k].name,k])),D2=rev(DN),R2=rev(RTXT);
  for(const line of String(txt).split(/\r?\n/)){
    const f=line.split(',').map(x=>x.trim());if(f.length<16)continue;
    const m=f[0].match(/^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d)$/);if(!m)continue;
    const at=new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]).getTime();
    const r=clean({id:'imp-'+at.toString(36)+'-'+(M2[f[1]]||'x')+'-'+nz(f[3])+'-'+nz(f[5]),mode:M2[f[1]],diff:D2[f[2]],score:f[3],walls:f[4],bricks:f[5],run:f[6],gifts:f[7],bursts:f[8],lost:f[9],secs:f[10],result:R2[f[11]],at,day:f[12],counted:f[13]==='yes',lv:f[14]?+f[14]-1:-1,stars:f[15]});
    if(!r||have.has(key(r))||RES.has(r.id))continue;
    if(r.mode==='daily'&&r.counted&&[...RES.values()].some(x=>x.mode==='daily'&&x.day===r.day&&x.counted))r.counted=false;
    have.add(key(r));RES.set(r.id,r);queueUp(r);n++;
  }
  saveRes();renderStats();return n;
}
let resetArm=null;
$('resetBtn').addEventListener('click',async()=>{
  const b=$('resetBtn');if(!RES.size)return;
  if(!resetArm){b.textContent='Clear all?';resetArm=setTimeout(()=>{resetArm=null;b.textContent='Clear'},4000);return}
  clearTimeout(resetArm);resetArm=null;b.textContent='Clear';
  const ids=[...RES.keys()];ids.forEach(id=>deleting.add(id));RES.clear();up.length=0;saveRes();renderStats();
  if(col)for(const id of ids){try{await col.doc(id).delete()}catch(e){}}
});
/* sync to the Claude account when this runs as a Claude artifact */
let col=null,upBusy=false;const up=[];
const SYNC={local:'Results are saved on this device.',loading:'Loading your saved results…',slow:"Can't reach your saved results yet. Showing this device's copy.",synced:'Results sync to your Claude account, so they follow you across devices.',error:'Syncing stopped. Results are still saved on this device.',full:'Your results storage is full. New results are saved on this device only.'};
const setSync=k=>{$('sync').textContent=SYNC[k]};
function queueUp(r){if(col&&!up.includes(r)){up.push(r);pump()}}
async function pump(){if(upBusy)return;upBusy=true;while(up.length){const r=up.shift();if(!RES.has(r.id))continue;const{synced,...body}=r;void synced;for(let k=0;k<2;k++){try{await col.doc(r.id).set(body);const c=RES.get(r.id);if(c){c.synced=true;saveRes()}break}catch(e){if(e&&e.code==='unavailable'&&!k){await new Promise(z=>setTimeout(z,800+Math.random()*1200));continue}setSync(e&&e.code==='quota_exceeded'?'full':'error');up.length=0;break}}}upBusy=false}
(async()=>{try{
  if(!window.claude||!window.claude.use)return;
  const db=await window.claude.use('db'),user=await window.claude.use('user');if(!db||!user)return;
  const uid=await user.id();if(!uid)return;col=db.collection('data/users/'+uid);/* private to each player */setSync('loading');
  const tm2=setTimeout(()=>setSync('slow'),10000);
  col.onSnapshot(snap=>{const ids=new Set();for(const d of snap.docs){if(deleting.has(d.id))continue;const c=clean({...d.data(),id:d.id});if(!c)continue;c.synced=true;ids.add(c.id);RES.set(c.id,c)}
    if(!snap.metadata.fromCache){clearTimeout(tm2);setSync('synced');for(const r of [...RES.values()]){if(ids.has(r.id))continue;if(r.synced&&!snap.metadata.hasPendingWrites)RES.delete(r.id);else if(!r.synced)queueUp(r)}}
    saveRes();renderStats();if(view==='home')drawHome()},()=>{clearTimeout(tm2);setSync('error')});
}catch(e){setSync('local')}})();

/* ---------- start ---------- */
TS=textScale();document.documentElement.style.setProperty('--ts',TS);
applyStyle();show('home');drawHome();
if(document.fonts&&document.fonts.load)document.fonts.load('700 20px Outfit').then(measureText).catch(()=>{});
/* open a mode straight from a link such as index.html#daily (the Android app's shortcuts use this) */
function openHash(){const dl=location.hash.slice(1);if(!ORDER.includes(dl))return;document.querySelectorAll('.modal').forEach(m=>m.hidden=true);if(view==='game')leaveGame();document.querySelectorAll('.modal').forEach(m=>m.hidden=true);if(dl==='journey'){openPlaces();return}if(view!=='home'){show('home');drawHome()}openSetup(dl)}
openHash();addEventListener('hashchange',openHash);
/* Android back button: close whatever is open, then step back towards the home screen. Returns false at home. */
window.__back=()=>{
  const open=[...document.querySelectorAll('.modal')].filter(m=>!m.hidden);
  if(open.length){const m=open.find(x=>x.id==='help')||open[open.length-1];if(m.id==='menu'){resume();return true}if(m.id==='endM'){$('endHome').click();return true}m.hidden=true;return true}
  if(view==='game'){if(G&&G.over)return true;pause();return true}
  if(view!=='home'){$('csvBox').innerHTML='';show('home');drawHome();return true}
  return false;
};
window.__pause=()=>{if(view==='game')pause()};
window.__melt={get G(){return G},get wait(){return wait},RES,record,startGame,pause,resume,events,DR,get paused(){return paused}}; // for the tests
