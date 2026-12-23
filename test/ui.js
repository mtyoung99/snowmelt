/* Plays the app in a phone-sized headless browser: every mode with the robot, real touches, pause, lessons, saved games,
   results, Copy CSV and Import, every look, and takes screenshots. Serve the folder on :8840 first.
   node test/ui.js [width] [height] [text size %]   (needs Playwright) */
const {chromium}=require(process.env.PW||'playwright');
const fs=require('fs'),path=require('path');
const W=+(process.argv[2]||360),H=+(process.argv[3]||740),TS=+(process.argv[4]||100),OUT=process.env.OUT||'/tmp/shots',URL='http://localhost:8840/index.html';
fs.mkdirSync(OUT,{recursive:true});
const bot=fs.readFileSync(path.join(__dirname,'bot.js'),'utf8');
(async()=>{
  const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,hasTouch:true,isMobile:true});
  await ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin:'http://localhost:8840'});
  const pg=await ctx.newPage(),errs=[];pg.setDefaultTimeout(5000);let fails=0,checks=0;const ok=(c,m)=>{checks++;if(!c){fails++;console.log('FAIL',m)}};
  pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/404|Failed to load/.test(m.text()))errs.push(m.text())});
  if(TS!==100)await pg.addInitScript(ts=>{document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent=`html{-webkit-text-size-adjust:${ts}%;text-size-adjust:${ts}%}`;document.head.appendChild(s)})},TS);
  await pg.goto(URL);await pg.waitForTimeout(700);await pg.addScriptTag({content:bot});
  const tag=`${W}x${H}-${TS}`,shot=n=>pg.screenshot({path:`${OUT}/${tag}-${n}.png`}),wait=ms=>pg.waitForTimeout(ms);
  const tap=async sel=>{const el=await pg.$(sel);if(!el)throw Error('no '+sel);await el.scrollIntoViewIfNeeded();const r=await el.boundingBox();if(!r)throw Error('hidden '+sel);await pg.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await wait(120)};
  const fits=async where=>{const bad=await pg.evaluate(()=>{const bad=[];
    document.querySelectorAll('section:not([hidden]) *, .modal:not([hidden]) *').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||e.closest('.tabs,.ccard,textarea,svg'))return;if(r.right>innerWidth+1||r.left<-1)bad.push('offscreen: '+(e.id||e.className||e.tagName)+' '+Math.round(r.left)+'..'+Math.round(r.right))});
    document.querySelectorAll('.mcard b,.mcard .best,.hud b,.stat,.chipset button,.big,.tile b,.res3 b,.pcap b,#recall').forEach(e=>{if(e.offsetParent&&e.scrollWidth>e.clientWidth+2)bad.push('clipped: '+e.textContent.slice(0,30)+' '+e.scrollWidth+'/'+e.clientWidth)});
    return[...new Set(bad)].slice(0,8)});ok(!bad.length,where+' layout: '+bad.join(' | '))};
  const st=()=>pg.evaluate(()=>{const G=__melt.G;return G&&{x:G.px,tx:G.tx,on:SM.waiting(G),lives:G.lives,score:G.score,bricks:G.bricks,wall:G.wall,over:G.over,turn:G.turn,vphase:G.vphase,ang:G.ang,left:SM.left(G)}});
  const cdp=await ctx.newCDPSession(pg);
  /* a finger: points are [dx,dy,ms] from the start; up=false keeps it down */
  const finger=async(pts,x0=W/2,y0=H*.6,up=true)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x0,y:y0}]});for(const[dx,dy,ms]of pts){await wait(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x0+dx,y:y0+dy}]})}if(up)await lift()};
  const lift=async()=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(50)};
  /* the robot plays s seconds of game time in one go */
  const play=(s,skill=1)=>pg.evaluate(([s,skill])=>{const G=__melt.G;for(let i=0;i<s*240&&!G.over;i++){SM.update(G,SM.STEP);if(i%4===0)smBot(SM,G,skill);if(i%400===0)G.ev=G.ev.filter(e=>/over|done|clear|wallup/.test(e.t))}G.ev=G.ev.filter(e=>/over|done/.test(e.t));return{over:G.over,result:G.result,score:G.score,wall:G.wall}},[s,skill]);
  const start=async(m,look)=>{if(look)await pg.evaluate(s=>{OPT.style=s;saveOPT();applyStyle();drawHome()},look);await tap(`.mcard[data-m=${m}]`);await tap('#suStart');await wait(300)};

  await shot('home');await fits('home');
  await tap('.mcard[data-m=journey]');ok(await pg.isVisible('#learn'),'lessons offered first');await shot('learn');await fits('learn');
  // ---- lessons, played by the robot but started and let go by touch ----
  await tap('.lesson[data-k=bounce]');await wait(300);await shot('lesson');await fits('lesson');
  for(const k of['bounce','aim','gift','ember']){await finger([[4,0,40]]);await wait(100);ok(!(await st()).on,'lesson '+k+': spark let go');
    await pg.evaluate(k=>{const G=__melt.G,L=COACH.LESSONS.find(l=>l.k===k);for(let i=0;i<240*200&&!L.goal(G);i++){SM.update(G,SM.STEP);if(i%4===0){smBot(SM,G);if(G.drops.length&&G.balls.every(b=>b.vy<0||b.y<90))SM.steer(G,G.drops[0].x)}G.ev=[]}},k);
    await pg.waitForSelector('#endM:not([hidden])',{timeout:5000}).catch(()=>{});ok(await pg.isVisible('#endM')&&/Well done/.test(await pg.textContent('#endT')),'lesson '+k+' done');if(k==='bounce')await shot('lesson-end');if(k!=='ember'){await tap('#endGo');await wait(300)}}
  await tap('#endGo');ok(await pg.isVisible('#places'),'lessons lead to the Journey');await shot('journey');await fits('journey');
  ok(await pg.evaluate(()=>document.querySelectorAll('.walls button:not(:disabled)').length)===3,'three walls open at first');
  await tap('.walls button[data-i="0"]');await shot('setup');await fits('setup');await tap('#suStart');await wait(400);await fits('game');
  // ---- touches ----
  const k=await pg.evaluate(()=>__melt.DR.geom().k);console.log(tag,'brick size',(k*10).toFixed(1)+' x '+(k*5).toFixed(1)+'px');ok(k*10>=25,'bricks big enough');
  const under=await pg.evaluate(()=>{const g=__melt.DR.geom(),r=document.getElementById('board').getBoundingClientRect();return innerHeight-(r.top+g.y+g.k*(SM.PY+SM.PH))});console.log('  room under the paddle',under.toFixed()+'px');ok(under>=100,'room for a thumb under the paddle '+under);
  let a=await st();ok(a.on,'spark waits on the paddle');await finger([[-20,0,30],[-40,0,30]],W/2,H*.8,false);await wait(150);let c=await st();ok(Math.abs(c.x-(a.x-40/k*1.4))<1.5&&c.on,'paddle follows the finger, a bit further: '+a.x.toFixed(1)+' to '+c.x.toFixed(1));
  await lift();c=await st();ok(!c.on,'lifting lets the spark go');
  await finger([[-300,0,30],[-280,0,60]],W-10,H*.8,false);await wait(200);c=await st();ok(c.x>12&&c.x<30,'turns back at once at the wall: '+c.x.toFixed(1));await lift();
  await wait(700);await shot('play');
  const fps=await pg.evaluate(()=>new Promise(r=>{let n=0;const t0=performance.now(),f=t=>{n++;t-t0<1500?requestAnimationFrame(f):r(n/((t-t0)/1000))};requestAnimationFrame(f)}));
  const ms=await pg.evaluate(()=>{const t=performance.now();for(let i=0;i<60;i++)__melt.DR.frame(__melt.G,t/1000+i/60);return(performance.now()-t)/60});console.log('  frames a second',fps.toFixed(0),' drawing one frame',ms.toFixed(2)+'ms');
  // pause, leave, carry on
  await pg.evaluate(()=>{const G=__melt.G;if(SM.waiting(G))SM.launch(G)});await play(6);await tap('#gPause');ok(await pg.evaluate(()=>__melt.paused),'paused');await shot('pause');await fits('pause');
  a=await st();await tap('#mClose');ok(a.on||await pg.isVisible('#banner'),'a moment to get ready');await wait(300);await pg.evaluate(()=>window.__back());ok(await pg.isVisible('#menu'),'phone back button pauses');await tap('#mLeave');ok(await pg.isVisible('#places')&&await pg.isVisible('.walls .sv'),'back to the places, wall marked');
  await tap('.walls button[data-i="0"]');ok(/left/.test(await pg.textContent('#suResume')),'carry on offered');await tap('#suResume');await wait(200);c=await st();ok(c.bricks===a.bricks&&c.lives===a.lives,'carried on where it was');
  await pg.evaluate(()=>{const G=__melt.G;for(let r=0;r<G.b.length;r++)for(let q=0;q<10;q++)if(r||q!==5)G.b[r][q]=0;G.b[0][5]={k:'ice',hp:1,max:1,c:2}});await play(60);await wait(100);
  ok(await pg.evaluate(()=>__melt.G.over),'wall cleared');await wait(1000);ok(/Spring/.test(await pg.textContent('#endT')),'journey end');await shot('journey-end');await fits('journey end');
  await tap('#endGo');await wait(200);ok(/Meadow 2/.test(await pg.textContent('#gScore')),'next wall');
  // clearing a wall for real, filmed at the bloom
  await pg.evaluate(()=>{const G=__melt.G;G.b=G.b.map((r,i)=>r.map((x,q)=>i===2&&q>3&&q<6?x:0));const B=G.balls[0];SM.launch(G);B.x=50;B.y=60;B.vx=5;B.vy=-80});await wait(500);await pg.evaluate(()=>{const G=__melt.G;G.b=G.b.map(r=>r.map(()=>0))});await wait(1300);await shot('bloom');await wait(1300);await tap('#endHome');await tap('#plBack');
  // ---- the other modes, each in another look ----
  for(const[m,look,s]of[['daily','wool',25],['classic','aurora',25],['avalanche','bold',25],['calm','snow',45]]){
    await start(m,look);await play(s);await wait(500);await shot(m+'-'+look);await fits(m);
    if(m==='calm'){a=await st();ok(a.lives===3,'calm keeps its sparks');await tap('#gPause');await tap('#mLeave')}
    else{for(let i=0;i<40&&!(await play(60,.1)).over;i++);}
    if(m==='classic'){/* restart keeps the setup */}
    await wait(1700);ok(await pg.isVisible('#endM'),m+' ends');await shot(m+'-end');await fits(m+' end');if(m==='daily')ok(/streak: 1/.test(await pg.textContent('#endNote')),'streak');await tap('#endHome');
  }
  // ---- volley with real touches ----
  await start('volley','snow');await finger([[30,-60,40],[60,-180,60]],W/2,H*.75,false);await wait(120);await shot('volley-aim');a=await st();ok(a.vphase==='aim'&&Math.abs(a.ang)>.05,'aiming '+a.ang);await lift();ok((await st()).vphase==='fly','lifting sends the sparks');
  await wait(300);await tap('#recall');await wait(900);c=await st();ok(c.turn===2&&c.vphase==='aim','bring back ends the turn');
  await finger([[0,-60,40],[0,H*.3,60]],W/2,H*.6);ok((await st()).vphase==='aim','back down to the ground cancels');await finger([]);ok((await st()).vphase==='aim','a quick tap does nothing');
  await pg.evaluate(()=>{const G=__melt.G;let n=0;while(!G.over&&G.turn<26&&n++<2e6){SM.update(G,SM.STEP);if(n%4===0)smBot(SM,G);G.ev=[]}});await wait(300);await shot('volley');await fits('volley');
  await tap('#gHome');ok(/progress/.test(await pg.textContent('.mcard[data-m=volley]')),'volley saved');await tap('.mcard[data-m=volley]');await tap('#suResume');ok((await st()).turn>=20,'volley carried on');
  await pg.evaluate(()=>{const G=__melt.G;let n=0;while(!G.over&&n++<4e6){SM.update(G,SM.STEP);if(G.vphase==='aim'){SM.vAim(G,1.3);SM.vFire(G)}else if(G.fly>1)SM.vRecall(G);if(!G.over)G.ev=[]}});await wait(1700);ok(await pg.isVisible('#endM')&&/ground/.test(await pg.textContent('#endT')),'volley ends');await shot('volley-end');await tap('#endHome');
  // rules, results, CSV, import
  await tap('#hLearn');await tap('#lnRules');await shot('rules');await fits('rules');await tap('#hlClose');await tap('#lnClose');
  await tap('#hStats');await shot('results');await fits('results');for(const f of['journey','daily','classic','avalanche','volley','calm']){await tap(`.tabs button[data-f=${f}]`);await fits('results '+f)}await tap('.tabs button[data-f=classic]');await shot('results-classic');
  const n0=await pg.evaluate(()=>__melt.RES.size);await tap('#copyBtn');await wait(200);const csv=await pg.evaluate(()=>navigator.clipboard.readText());ok(csv.trim().split('\n').length===n0+1&&n0>=6,'CSV has every game: '+n0);
  const all=()=>pg.evaluate(()=>[...__melt.RES.values()].map(r=>[r.mode,r.score,r.bricks,r.secs,r.lv,r.stars,r.walls,r.run,r.counted].join()).sort().join(';')),before=await all();
  await pg.evaluate(()=>{__melt.RES.clear();localStorage.setItem('melt-results-v1','[]')});await tap('#impBtn');await pg.fill('#impTxt',csv);await tap('#impGo');
  ok(before===await all(),'import brings back every game');
  await tap('#impGo');ok(/Nothing new/.test(await pg.textContent('#impMsg')),'importing twice adds nothing');await tap('#closeStats');
  // style, a liquid background
  await tap('#hStyle');await shot('style');await fits('style');await tap('[data-bdx=lagoon]');await tap('#styles [data-k=wool]');await tap('#styDone');await wait(300);await shot('home-lagoon-wool');
  await tap('.mcard[data-m=journey]');await wait(200);await shot('journey-lagoon-wool');await tap('#plBack');
  await pg.reload();await wait(500);ok(await pg.evaluate(()=>OPT.style==='wool'&&OPT.bg==='lagoon'&&__melt.RES.size>5),'settings and results survive a reload');
  // a mode straight from a link (the app's shortcuts)
  await pg.goto(URL+'#daily');await pg.reload();await wait(400);ok(/Daily/.test(await pg.textContent('#suTitle'))&&await pg.isVisible('#setup'),'link opens a mode');ok(/already|only your first/.test(await pg.textContent('#suWn')),"knows today's is played");
  ok(!errs.length,'no errors: '+errs.join(' | '));
  console.log(tag,fails?fails+' of '+checks+' FAILED':'all '+checks+' checks passed');await b.close();process.exit(fails?1:0);
})().catch(e=>{console.log('CRASH',e);process.exit(2)});
