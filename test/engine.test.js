/* Checks the rules and all 48 walls, and lets a robot play every mode. Run: node test/engine.test.js */
const SM=require('../js/engine.js'),LEVELS=require('../js/levels.js'),bot=require('./bot.js');SM.setLevels(LEVELS);
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('FAIL',m)}};
const step=(G,k=4)=>{for(let i=0;i<k;i++)SM.update(G,SM.STEP)};
/* plays until the end or max seconds, checking the sparks all the way */
function play(o,{skill=1,max=600,check=true}={}){
  const G=typeof o.b==='object'&&o.v?o:SM.create(o);let t=0,out=0,inside=0,off=0,flat=0;const ev={};
  while(!G.over&&t<max){step(G);bot(SM,G,skill);t+=SM.STEP*4;
    for(const e of G.ev)ev[e.t+(e.k&&e.t==='take'?':'+e.k:'')]=(ev[e.t+(e.k&&e.t==='take'?':'+e.k:'')]||0)+1;G.ev=[];
    if(check&&G.phase==='play')for(const b of G.balls){if(b.on!=null||b.back)continue;if(!(b.x>1&&b.x<99&&b.y>1&&b.y<166))out++;const h=SM.touch(G,b.x,b.y,G.mode==='volley'?1.2:1.2);if(h&&!G.t.heat&&G.b[h.r][h.c].k!=='stone'&&G.mode!=='avalanche'&&!G.mv[h.r])inside++;
      const s=Math.hypot(b.vx,b.vy);if(Math.abs(s-SM.speed(G))>SM.speed(G)*.5)off++;if(Math.abs(b.vy)<s*.05)flat++}}
  return{G,t,ev,out,inside,off,flat};
}
// ---- walls ----
ok(LEVELS.length===48,'48 walls');
LEVELS.forEach((L,i)=>{
  ok(L.every(r=>/^~?[a-f23?*#.]+$/.test(r)&&[5,10].includes(r.replace('~','').length)),`wall ${i+1} is written right`);
  const{b,mv}=SM.parse(L),c=b.flat().filter(SM.breakable).length;ok(c>=30&&c<=80,`wall ${i+1} size ${c}`);ok(b.length<=13,`wall ${i+1} height ${b.length}`);
  // every brick can be reached from below without going through stone
  const R=b.length,seen=new Set(),q=[];for(let x=0;x<10;x++)q.push([R,x]);while(q.length){const[r,x]=q.pop(),k=r+','+x;if(x<0||x>9||r<-1||r>R||seen.has(k)||b[r]&&b[r][x]&&b[r][x].k==='stone')continue;seen.add(k);q.push([r+1,x],[r-1,x],[r,x+1],[r,x-1])}
  b.forEach((row,r)=>row.forEach((k,x)=>{if(SM.breakable(k))ok(seen.has(r+','+x)||[[r+1,x],[r-1,x],[r,x+1],[r,x-1]].some(p=>seen.has(p.join())),`wall ${i+1} brick ${r},${x} can be reached`)}));
  // sliding rows stay inside the field
  b.forEach((row,r)=>{if(!mv[r])return;ok(mv[r].a>5,`wall ${i+1} row ${r} really slides`);const l=row.findIndex(x=>x),e=9-row.map(x=>!!x).lastIndexOf(true);ok(mv[r].a<=Math.min(l,e)*10,`wall ${i+1} row ${r} stays inside`)});
});
// ---- the robot clears every wall on every difficulty ----
let worst=0,worstAt='';for(let lv=0;lv<48;lv++)for(const diff of['easy','normal','hard']){const p=play({mode:'journey',lv,diff,seed:'t'+lv+diff});if(p.t>worst){worst=p.t;worstAt=' on wall '+(lv+1)+' '+diff}
  ok(p.G.result==='done',`wall ${lv+1} ${diff} cleared (${p.G.result} after ${p.t.toFixed()}s, ${SM.left(p.G)} left)`);ok(!p.out&&!p.inside&&!p.flat&&!p.off,`wall ${lv+1} ${diff}: spark stays legal out ${p.out} inside ${p.inside} flat ${p.flat} speed ${p.off}`)}
console.log('longest wall for the robot',worst.toFixed()+'s'+worstAt);
// ---- made-up walls ----
{const G=SM.create({mode:'classic',seed:'x'});for(let i=0;i<300;i++){const w=SM.makeWall(G,i/300),b=SM.parse(w).b,c=b.flat().filter(SM.breakable).length;ok(c>=18&&c<=130&&b.length<=13,'made-up wall '+i+' size '+c)}}
// ---- same seed, same game; saving in the middle changes nothing ----
{const a=play({mode:'daily',day:'2026-12-22'},{max:40}),b=play({mode:'daily',day:'2026-12-22'},{max:40}),c=SM.create({mode:'daily',day:'2026-12-23'});ok(JSON.stringify(SM.snapshot(a.G))===JSON.stringify(SM.snapshot(b.G)),'same day, same game');ok(JSON.stringify(c.b)!==JSON.stringify(SM.create({mode:'daily',day:'2026-12-22'}).b),'another day, another wall');
  for(const mode of['journey','classic','avalanche','volley','calm']){const g=play({mode,lv:20,seed:'s'+mode},{max:25}).G,h=SM.restore(JSON.parse(JSON.stringify(SM.snapshot(g))));ok(!!h,mode+' restores');for(const x of[g,h])for(let i=0;i<3000;i++){SM.update(x,SM.STEP);bot(SM,x)}ok(JSON.stringify(SM.snapshot(g))===JSON.stringify(SM.snapshot(h)),mode+' carries on the same after saving')}}
ok(SM.restore(null)===null&&SM.restore({v:1})===null,'broken saves are ignored');
// ---- rules ----
const quiet=(o={})=>{const G=SM.create({mode:'journey',lv:0,seed:'r',...o});G.ev=[];return G};
{const G=quiet();G.b=[Array(10).fill(0)];G.b[0][0]={k:'ice',hp:1,max:1,c:0};SM.launch(G);SM.steer(G,0);G.balls[0].x=95;G.balls[0].y=150;G.balls[0].vy=90;G.balls[0].vx=0;step(G,200);ok(G.lives===2&&SM.waiting(G),'a lost spark costs one and the next one waits');ok(SM.starsFor(0)===3&&SM.starsFor(1)===2&&SM.starsFor(2)===1,'stars')}
{const G=quiet();G.b=SM.parse(['.....','.aaa.','.a*a.','.aaa.','.....','a....']).b;const before=SM.left(G);G.ev=[];const b=G.balls[0];b.on=null;b.x=35;b.y=60;b.vx=0;b.vy=-90;let burst=0;for(let i=0;i<900&&!burst;i++){SM.update(G,SM.STEP);if(G.bursts)burst=1}step(G,60);ok(G.bricks>=1&&before>SM.left(G),'bricks break')}
{const G=quiet();G.b=SM.parse(['aaaaa','aa*aa','aaaaa']).b;G.b[2]=G.b[2].map((x,c)=>c===2?0:x);const b=G.balls[0];b.on=null;b.x=25;b.y=40;b.vx=0;b.vy=-90;for(let i=0;i<150;i++)SM.update(G,SM.STEP);ok(G.bursts>=1&&!G.b[0][1]&&!G.b[0][3]&&!G.b[1][1],'an ember melts what is around it')}
for(const k of Object.keys(SM.POWERS)){const G=quiet();SM.launch(G);G.drops=[{id:99,k,x:G.px,y:SM.PY-4,t:0}];step(G,40);const w=G.pw;ok(k==='multi'?G.balls.length===3:k==='life'?G.lives===4:G.t[k]>0,'gift '+k);if(k==='wide'){step(G,100);ok(G.pw>w-1&&G.pw>28,'wide paddle')}}
{const G=quiet();SM.launch(G);G.t.net=5;const b=G.balls[0];b.x=90;b.y=150;b.vx=0;b.vy=90;SM.steer(G,0);step(G,60);ok(G.lives===3&&b.vy<0,'a snowbank saves the spark')}
{const G=quiet();G.t.catch=5;G.b=SM.parse(['.....','a....']).b;SM.launch(G);const b=G.balls[0];b.x=G.px;b.y=140;b.vy=90;b.vx=0;step(G,40);ok(b.on!=null,'catch holds the spark');G.t.catch=5;SM.launch(G);ok(b.on==null&&b.vy<0,'and lets it go')}
{const G=quiet();G.b=SM.parse(['.....','a....']).b;G.b[1][9]=0;SM.launch(G);G.idle=99;const b=G.balls[0];b.x=60;b.y=100;b.vx=0;b.vy=90;step(G,4);ok(G.phase==='clear'&&!SM.left(G),'the last brick melts by itself')}
// ---- calm can't be lost; classic, avalanche and volley end ----
{const p=play({mode:'calm',seed:'c'},{skill:0,max:300});ok(!p.G.over&&p.G.lives===3&&p.G.wall>=2,'calm goes on: wall '+p.G.wall);ok(!p.out,'calm spark stays in')}
for(const diff of['easy','normal','hard']){const p=play({mode:'classic',diff,seed:'k'+diff},{skill:.9,max:4000});ok(p.G.over&&p.G.score>50,`classic ${diff} ends: ${p.G.score}`);const q=play({mode:'avalanche',diff,seed:'a'+diff},{skill:.97,max:3000});ok(q.G.over&&q.G.score>500,`avalanche ${diff} ends: ${q.G.score} rows ${q.G.rows} after ${q.t.toFixed()}s`);ok(!q.out,'avalanche spark stays in')}
{const p=play({mode:'avalanche',seed:'perfect'},{max:3000});ok(p.G.over,`even a perfect player loses to the avalanche: ${p.t.toFixed()}s, ${p.G.score}`);console.log('avalanche, perfect robot',p.t.toFixed()+'s',p.G.score)}
{const G=SM.create({mode:'avalanche',seed:'z'});SM.launch(G);let t=0;while(!G.over&&t<200000){G.balls[0]&&(G.balls[0].x=50,G.balls[0].y=140,G.balls[0].vy=-90);SM.update(G,SM.STEP);G.ev=[];t++}ok(G.over&&G.lives>0,'the ice reaching the line ends the game')}
for(const seed of['v1','v2','v3']){const p=play({mode:'volley',seed},{max:4000});ok(p.G.over&&p.G.score>15,`volley ends: ${p.G.score} turns, ${p.G.sparks} sparks`);ok(!p.out&&!p.inside,'volley sparks stay legal '+p.out+' '+p.inside);console.log('volley',p.G.score,'turns')}
{const G=SM.create({mode:'volley',seed:'w'});SM.vAim(G,.4);SM.vFire(G);let t=0;while(G.vphase!=='aim'&&t++<1e5)SM.update(G,SM.STEP);ok(G.turn===2&&!G.balls.length,'a turn ends');G.sparks=30;SM.vFire(G);step(G,60);SM.vRecall(G);t=0;while(G.vphase!=='aim'&&t++<2000)SM.update(G,SM.STEP);ok(G.vphase==='aim','bring back ends the turn quickly')}
console.log(bad?`${bad} of ${n} FAILED`:`all ${n} checks passed`);process.exit(bad?1:0);
