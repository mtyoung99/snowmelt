/* The game itself, with no screen code: a warm spark bounces off a paddle and breaks a wall of ice.
   The field is 100 wide and 160 tall whatever the phone. Runs in fixed steps with seeded random numbers,
   so the same inputs always give the same game. Used by the app, the robot tests (node) and the tools. */
const SM=(()=>{
  const W=100,H=160,PY=147,PH=3.4,BR=1.75,STEP=1/240,COLS=10,VCOLS=7,VFLOOR=152;
  const DIFF={easy:{name:'Easy',v:74,pad:25},normal:{name:'Normal',v:90,pad:21},hard:{name:'Hard',v:110,pad:18}};
  const DAILY_WALLS=3,AV_LINE=137;
  /* what falls out of the ice, with how often each one turns up */
  const POWERS={multi:3,wide:3,slow:2,heat:2,catch:2,net:2,beam:2,life:.35};
  const SECS={wide:16,slow:10,heat:6,catch:14,net:14,beam:7};

  /* ---------- seeded random numbers ---------- */
  const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
  const rnd=G=>{G.rs=G.rs+0x6D2B79F5|0;let t=Math.imul(G.rs^G.rs>>>15,1|G.rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const pick=(G,a)=>a[Math.floor(rnd(G)*a.length)];

  /* ---------- bricks ----------
     A brick is {k,hp,max,c}: k = ice, gift (always drops something), ember (bursts and melts what's around it),
     stone (never breaks), orb (Volley: one more spark). c = colour 0-5. */
  const ice=(c,hp=1)=>({k:'ice',hp,max:hp,c});
  const special=(k,hp=1)=>({k,hp,max:hp,c:0});
  /* A wall is written as rows of 5 letters (mirrored) or 10. a-f ice, 2 and 3 thicker ice, ? gift, * ember,
     # stone, . nothing. A row starting with ~ slides from side to side. */
  function parse(rows){
    const b=[],mv=[];
    rows.forEach((s,r)=>{let m=null;if(s[0]==='~'){m=1;s=s.slice(1)}if(s.length===5)s+=[...s].reverse().join('');
      b.push([...s].map((ch,c)=>{const i='abcdef'.indexOf(ch);return i>=0?ice(i):ch==='2'||ch==='3'?ice((r+(c<5?c:9-c))%6,+ch):ch==='?'?special('gift'):ch==='*'?special('ember'):ch==='#'?special('stone'):0}));
      if(m){const l=b[r].findIndex(x=>x),rr=9-b[r].map(x=>!!x).lastIndexOf(true),a=Math.min(l,rr)*10-.5;mv[r]={a:Math.max(0,a),w:1/(1+a/22),p:r*.9}}else mv[r]=null});
    return{b,mv};
  }
  const breakable=x=>x&&x.k!=='stone'&&x.k!=='orb';
  function left(G){let n=0;for(const r of G.b)for(const x of r)if(breakable(x))n++;return n}

  /* A made-up wall for the Daily and for play past the last level: always the same on both sides.
     hard 0-1 sets how thick the ice is. */
  function makeWall(G,hard){
    const rows=9+Math.floor(rnd(G)*4),out=[],kind=Math.floor(rnd(G)*5),base=Math.floor(rnd(G)*6),stones=rnd(G)<.25+hard*.4,slide=rnd(G)<.2+hard*.4;
    const f=1+Math.floor(rnd(G)*3),g=1+Math.floor(rnd(G)*3),cut=Math.floor(rnd(G)*4);
    for(let r=0;r<rows;r++){let s='';
      for(let c=0;c<5;c++){let on;
        if(kind===0)on=(c*f+r*g)%(4+cut%2)!==0;else if(kind===1)on=(r+c)%4!==cut;else if(kind===2)on=Math.abs(r-rows/2)+(4-c)*1.1<6.2&&(r%4!==cut||c%2);
        else if(kind===3)on=r%3!==2||c===cut;else on=c%(2+cut%2)!==0||r%4===cut;
        let ch='.';if(on){const q=rnd(G);ch='abcdef'[(base+(kind%2?c:r))%6];if(q<.07+hard*.2)ch='2';if(q<hard*.09)ch='3';if(q>.955)ch='*';else if(q>.915)ch='?'}
        s+=ch}
      out.push(s)}
    if(stones){const r=2+Math.floor(rnd(G)*(rows-4)),c=1+Math.floor(rnd(G)*3);out[r]=out[r].slice(0,c)+'#'+out[r].slice(c+1)}
    if(slide){const r=Math.floor(rnd(G)*rows);out[r]='~..'+out[r].slice(2).replace(/\./g,'a').replace(/#/g,'2')}
    if(out.join('').replace(/[.~#]/g,'').length<18)return makeWall(G,hard);
    return out;
  }
  /* rows for Avalanche */
  function avRow(G){
    const lv=G.rows/ (G.diff==='hard'?14:G.diff==='easy'?26:20),half=rnd(G)<.6,row=Array(COLS).fill(0),c0=Math.floor(G.rows/3)%6,dens=.62+Math.min(.22,lv*.03);
    for(let c=0;c<COLS;c++){if(half&&c>4){const m=row[9-c];row[c]=m?{...m}:0;continue}if(rnd(G)>dens)continue;const q=rnd(G);
      row[c]=q<.05?special('ember'):q<.095?special('gift'):ice((c0+(half?0:c>>1))%6,rnd(G)<Math.min(.45,lv*.07)?(rnd(G)<Math.min(.4,lv*.05)?3:2):1)}
    if(!row.some(x=>x))row[4]=row[5]=ice(c0);
    G.rows++;return row;
  }

  /* ---------- a new game ---------- */
  function create(o){
    const mode=o.mode,G={v:1,id:o.id||'',mode,diff:DIFF[o.diff]?o.diff:'normal',day:o.day||'',lv:o.lv||0,lesson:o.lesson||'',
      cols:COLS,bw:10,bh:5,top:12,off:0,b:[],mv:[],start:null,wall:1,scene:0,
      px:W/2,pw:21,tx:W/2,balls:[],drops:[],beams:[],q:[],t:{},lives:3,lost:0,
      clock:0,score:0,bricks:0,run:0,best:0,gifts:0,bursts:0,hits:0,idle:0,rows:0,turn:1,sparks:3,lx:W/2,nlx:-1,shoot:0,shootT:0,fly:0,vphase:'aim',ang:0,phase:'play',phaseT:0,nid:1,
      over:false,result:'',ev:[],lifeAt:3000};
    G.rs=hash(o.seed||(mode==='daily'?'daily-'+G.day:mode==='journey'?'journey-'+G.lv:String(Math.random())+Date.now()));
    G.only=o.only||null;             // lessons: the one thing that falls
    if(mode==='volley'){G.cols=VCOLS;G.bw=W/VCOLS;G.bh=11;G.top=6;G.b=Array.from({length:12},()=>Array(VCOLS).fill(0));vRow(G);return G}
    if(mode==='avalanche'){G.top=-5;G.scene=hash(String(G.rs))%6;for(let i=0;i<9;i++)G.b.unshift(avRow(G))}
    else setWall(G,o.wall||wallFor(G));
    G.scene=o.scene!=null?o.scene:G.scene;
    G.lives=mode==='lesson'?99:3;serve(G);return G;
  }
  let LEVELS=[];                       // set by levels.js
  const setLevels=l=>{LEVELS=l};
  function wallFor(G){
    if(G.mode==='journey'){G.scene=Math.floor(G.lv/8);return LEVELS[G.lv]}
    if(G.mode==='daily'){G.scene=(hash('scene'+G.day)+G.wall-1)%6;return makeWall(G,[.1,.4,.75][G.wall-1])}
    if(G.mode==='calm'){G.scene=(G.wall-1)%6;return G.wall%2?makeWall(G,.05):LEVELS[Math.floor(rnd(G)*16)]}
    // Classic walks through the levels, two from each place, then makes up harder and harder ones
    G.scene=(G.wall-1)%6;const n=G.wall-1;
    return n<24?LEVELS[(n%6)*8+Math.floor(n/6)*2+(Math.floor(n/6)%2)]:makeWall(G,Math.min(1,.5+(n-24)*.03));
  }
  function setWall(G,rows){const p=parse(rows);G.b=p.b;G.mv=p.mv;G.start=p.b.map(r=>r.map(x=>x?1:0));G.idle=0;G.q=[]}

  /* ---------- how fast, how wide ---------- */
  function baseSpeed(G){
    const d=DIFF[G.diff].v;
    if(G.mode==='calm')return 70;if(G.mode==='lesson')return 66;
    if(G.mode==='journey')return d*(.92+.16*G.lv/47);
    if(G.mode==='daily')return 84+(G.wall-1)*6;
    if(G.mode==='classic')return d*Math.min(1.45,1+(G.wall-1)*.02);
    return d;
  }
  const speed=G=>G.mode==='volley'?150:baseSpeed(G)*(1+Math.min(G.mode==='calm'||G.mode==='lesson'?.1:.28,G.hits*.008))*(G.t.slow>0?.68:1);
  function basePad(G){return G.mode==='calm'||G.mode==='lesson'?26:G.mode==='daily'?21:G.mode==='classic'?Math.max(DIFF[G.diff].pad-3,DIFF[G.diff].pad-(G.wall-1)*.15):DIFF[G.diff].pad}
  const padW=G=>basePad(G)+(G.t.wide>0?10:0);

  /* ---------- serving ---------- */
  function serve(G){G.balls=[{id:G.nid++,x:G.px,y:PY-BR,vx:0,vy:0,on:(rnd(G)<.5?-1:1)*2.2,n:0}];G.hits=0;G.run=0;G.t={};G.beams=[];G.ev.push({t:'serve'})}
  const waiting=G=>G.balls.length>0&&G.balls.every(b=>b.on!=null);
  function aim(b,sp,a){b.vx=Math.sin(a)*sp;b.vy=-Math.cos(a)*sp}
  const bounceAngle=(G,off)=>Math.max(-1,Math.min(1,off/(G.pw/2+BR)))*1.12;
  function launch(G){
    if(G.over||G.phase!=='play'||G.mode==='volley')return false;let n=0;
    for(const b of G.balls)if(b.on!=null){let a=bounceAngle(G,b.on);if(Math.abs(a)<.12)a=a<0?-.12:.12;aim(b,speed(G),a);b.on=null;n++}
    if(n)G.ev.push({t:'launch'});return n>0;
  }
  const steer=(G,x)=>{G.tx=Math.max(G.pw/2,Math.min(W-G.pw/2,x))};

  /* ---------- hitting bricks ---------- */
  const rowDx=(G,r)=>{const m=G.mv[r];return m?m.a*Math.sin(G.clock*m.w+m.p):0};
  const cellX=(G,r,c)=>c*G.bw+rowDx(G,r),cellY=(G,r)=>G.top+r*G.bh+G.off;
  /* the solid brick a spark at x,y touches (nearest first), or null */
  function touch(G,x,y,rad){
    let best=null;const r0=Math.max(0,Math.floor((y-rad-G.top-G.off)/G.bh)),r1=Math.min(G.b.length-1,Math.floor((y+rad-G.top-G.off)/G.bh));
    for(let r=r0;r<=r1;r++){const row=G.b[r],dx=rowDx(G,r),c0=Math.max(0,Math.floor((x-rad-dx)/G.bw)),c1=Math.min(G.cols-1,Math.floor((x+rad-dx)/G.bw));
      for(let c=c0;c<=c1;c++){const k=row[c];if(!k||k.k==='orb')continue;
        const l=c*G.bw+dx,t=G.top+r*G.bh+G.off,nx=Math.max(l,Math.min(l+G.bw,x)),ny=Math.max(t,Math.min(t+G.bh,y)),d=(x-nx)*(x-nx)+(y-ny)*(y-ny);
        if(d<rad*rad){const e=Math.hypot(x-l-G.bw/2,y-t-G.bh/2);if(!best||d<best.d-1e-9||Math.abs(d-best.d)<1e-9&&e<best.e)best={r,c,d,e,l,t}}}}
    return best;
  }
  function drop(G,x,y,k){
    if(!k){const only=G.only;if(only)k=only;else{let tot=0;for(const p in POWERS)if(ok(G,p))tot+=POWERS[p];let q=rnd(G)*tot;for(const p in POWERS)if(ok(G,p)){q-=POWERS[p];if(q<=0){k=p;break}}k=k||'wide'}}
    G.drops.push({id:G.nid++,k,x:Math.max(4,Math.min(W-4,x)),y,t:0});
  }
  function ok(G,p){if(G.mode==='calm'&&(p==='net'||p==='life'))return false;if(G.mode==='journey'&&G.lv<3&&(p==='beam'||p==='heat'))return false;return!G.drops.some(d=>d.k===p)}
  function strike(G,r,c,how){ // how: 'ball', 'heat', 'burst', 'beam', 'melt'
    const x=G.b[r]&&G.b[r][c];if(!x||x.k==='orb')return;
    const cx=cellX(G,r,c)+G.bw/2,cy=cellY(G,r)+G.bh/2;
    if(x.k==='stone'){if(how==='ball'||how==='heat')G.ev.push({t:'stone',x:cx,y:cy});return}
    G.idle=0;
    x.hp-=how==='heat'||how==='burst'||how==='melt'?(G.mode==='volley'?Math.max(1,Math.ceil(x.max/2)):x.hp):1;
    if(x.hp>0){G.ev.push({t:'crack',r,c,x:cx,y:cy,hp:x.hp,col:x.c});return}
    G.b[r][c]=0;G.bricks++;
    if(how!=='melt'){G.run++;G.best=Math.max(G.best,G.run);G.score+=x.max*10*(G.mode==='volley'?0:1)+5*Math.min(12,G.run-1)}
    G.ev.push({t:'break',r,c,x:cx,y:cy,col:x.c,k:x.k,run:G.run,how});
    if(x.k==='ember'){G.bursts++;G.q.push({t:.07,r,c,row:G.rows});}
    else if(G.mode!=='volley'){if(x.k==='gift')drop(G,cx,cy);else if(G.drops.length<3&&how!=='melt'&&rnd(G)<(G.mode==='avalanche'?.1:G.mode==='lesson'?0:.12))drop(G,cx,cy)}
  }
  function keepLively(G,b,sp){ // never quite flat and never quite straight up and down
    const mv=G.mode==='volley'?.09:.24;let vx=b.vx/sp,vy=b.vy/sp;
    if(Math.abs(vy)<mv){vy=(vy<0||vy===0&&b.y>90?-1:1)*mv;vx=(vx<0?-1:1)*Math.sqrt(1-mv*mv)}
    if(Math.abs(vx)<.05&&G.mode!=='volley'){vx=(vx<0?-1:1)*.05;vy=(vy<0?-1:1)*Math.sqrt(1-.0025)}
    const m=Math.hypot(vx,vy)||1;b.vx=vx/m*sp;b.vy=vy/m*sp;
  }
  function rebound(G,b){ // caught in a loop between walls and stone: turn it a little
    b.n++;if(b.n>(G.mode==='volley'?14:22)){b.n-=5;const a=(rnd(G)<.5?-1:1)*(.12+rnd(G)*.2),c=Math.cos(a),s=Math.sin(a);[b.vx,b.vy]=[b.vx*c-b.vy*s,b.vx*s+b.vy*c];if(G.mode==='volley')b.vy+=20}
  }
  function hitBrick(G,b,t){const x=G.b[t.r][t.c],hot=G.t.heat>0&&x.k!=='stone';if(x.k!=='stone')b.n=0;strike(G,t.r,t.c,G.t.heat>0?'heat':'ball');return!hot}
  function moveBall(G,b,dt){
    const sp=speed(G);{const m=Math.hypot(b.vx,b.vy)||1;b.vx*=sp/m;b.vy*=sp/m}
    const R=G.mode==='volley'?1.5:BR;
    // a sliding or falling brick has moved onto the spark: step out the nearest way
    let t=touch(G,b.x,b.y,R);
    if(t&&hitBrick(G,b,t)){const o=[[b.x+R-t.l,-1,0],[t.l+G.bw+R-b.x,1,0],[b.y+R-t.t,0,-1],[t.t+G.bh+R-b.y,0,1]].filter(q=>{const x=b.x+q[1]*q[0],y=b.y+q[2]*q[0];return x>=R&&x<=W-R&&y>=R&&!touch(G,x+q[1]*.02,y+q[2]*.02,R)}).sort((p,q)=>p[0]-q[0])[0]||[t.t+G.bh+R-b.y,0,1];
      b.x+=o[1]*(o[0]+.01);b.y+=o[2]*(o[0]+.01);if(o[1])b.vx=Math.abs(b.vx)*o[1];else b.vy=Math.abs(b.vy)*o[2];rebound(G,b)}
    let hit=false,x=b.x+b.vx*dt;
    if(x<R){x=R;b.vx=Math.abs(b.vx);hit=true}else if(x>W-R){x=W-R;b.vx=-Math.abs(b.vx);hit=true}
    t=touch(G,x,b.y,R);if(t&&hitBrick(G,b,t)){b.vx=-b.vx;x=b.x;rebound(G,b);keepLively(G,b,sp)}
    b.x=x;let y=b.y+b.vy*dt;
    if(y<R){y=R;b.vy=Math.abs(b.vy);hit=true}
    t=touch(G,b.x,y,R);if(t&&hitBrick(G,b,t)){b.vy=-b.vy;y=b.y;rebound(G,b);keepLively(G,b,sp)}
    b.y=y;
    if(hit){rebound(G,b);keepLively(G,b,sp);G.ev.push({t:'wall',x:b.x,y:b.y})}
  }

  /* ---------- one step ---------- */
  function update(G,dt){
    if(G.over)return;
    if(G.phase==='clear'){G.phaseT-=dt;if(G.phaseT<=0)nextWall(G);return}
    if(G.mode==='volley')return vStep(G,dt);
    G.clock+=dt;
    G.pw+=(padW(G)-G.pw)*Math.min(1,dt*12);
    steer(G,G.tx);{const d=G.tx-G.px,m=620*dt;G.px+=Math.abs(d)<m?d:Math.sign(d)*m} // fast, but never a jump
    G.px=Math.max(G.pw/2,Math.min(W-G.pw/2,G.px));
    const live=!waiting(G);
    if(live)for(const k in G.t)if(G.t[k]>0){G.t[k]=Math.max(0,G.t[k]-dt);if(!G.t[k]){G.ev.push({t:'end',k});if(k==='catch'){for(const b of G.balls)if(b.on!=null){aim(b,speed(G),bounceAngle(G,b.on)||.12);b.on=null}}}}
    const safe=G.mode==='calm'||G.t.net>0;
    for(let i=G.balls.length-1;i>=0;i--){const b=G.balls[i];
      if(b.on!=null){const m=G.pw/2-1;b.on=Math.max(-m,Math.min(m,b.on));b.x=Math.max(BR,Math.min(W-BR,G.px+b.on));b.y=PY-BR;continue}
      moveBall(G,b,dt);
      if(b.vy>0&&b.y+BR>=PY&&b.y<PY+PH*.7&&Math.abs(b.x-G.px)<G.pw/2+BR*.9){
        const off=b.x-G.px;G.hits++;b.n=0;G.run=0;b.y=PY-BR;
        G.ev.push({t:'pad',x:b.x,off:off/(G.pw/2)});
        if(G.t.catch>0){b.on=off;G.ev.push({t:'caught'})}else aim(b,speed(G),bounceAngle(G,off));
      }else if(safe&&b.vy>0&&b.y+BR>=158){b.y=158-BR;b.vy=-Math.abs(b.vy);G.run=0;b.n=0;G.ev.push({t:'net',x:b.x})}
      else if(b.y>H+4){G.balls.splice(i,1);G.ev.push({t:'gone',x:b.x})}
    }
    // things falling from the ice
    for(let i=G.drops.length-1;i>=0;i--){const d=G.drops[i];d.t+=dt;d.y+=(G.mode==='calm'||G.mode==='lesson'?24:29)*dt;
      if(d.y>PY-3&&d.y<PY+PH+2&&Math.abs(d.x-G.px)<G.pw/2+3){G.drops.splice(i,1);take(G,d)}else if(d.y>H+5)G.drops.splice(i,1)}
    // warm beams from the paddle
    if(G.t.beam>0&&live){G.beamT=(G.beamT||0)-dt;if(G.beamT<=0){G.beamT=.42;for(const s of[-1,1])G.beams.push({x:G.px+s*(G.pw/2-1.6),y:PY-1});G.ev.push({t:'shot'})}}
    for(let i=G.beams.length-1;i>=0;i--){const s=G.beams[i];s.y-=125*dt;const t=touch(G,s.x,s.y,.5);if(t){strike(G,t.r,t.c,'beam');G.beams.splice(i,1)}else if(s.y<0)G.beams.splice(i,1)}
    bursts(G,dt);
    if(live&&G.mode==='avalanche')slide(G,dt);
    if(G.over)return;
    if(live){G.idle+=dt;
      // nobody likes chasing the last brick: when only a few are left and out of reach, they melt by themselves
      if(G.idle>11&&G.mode!=='avalanche'&&G.mode!=='lesson'){const n=left(G);if(n>0&&n<=3){for(let r=G.b.length-1,done=0;r>=0&&!done;r--)for(let c=0;c<G.cols;c++)if(breakable(G.b[r][c])){strike(G,r,c,'melt');G.idle=7;done=1;break}}}}
    if(!G.balls.length)lose(G);
    else if(G.mode!=='avalanche'&&!G.q.length&&!left(G))cleared(G);
    if((G.mode==='classic'||G.mode==='avalanche')&&G.score>=G.lifeAt){G.lifeAt+=G.lifeAt<9000?6000:12000;if(G.lives<6){G.lives++;G.ev.push({t:'life'})}}
  }
  function bursts(G,dt){for(let i=G.q.length-1;i>=0;i--){const e=G.q[i];e.t-=dt;if(e.t>0)continue;G.q.splice(i,1);const r0=e.r+(G.mode==='avalanche'?G.rows-e.row:0);
    G.ev.push({t:'burst',x:cellX(G,Math.min(r0,G.b.length-1),e.c)+G.bw/2,y:cellY(G,r0)+G.bh/2});
    for(let r=r0-1;r<=r0+1;r++)for(let c=e.c-1;c<=e.c+1;c++)if(G.b[r]&&G.b[r][c])strike(G,r,c,'burst')}}
  function take(G,d){
    const k=d.k;G.gifts++;G.score+=25;G.ev.push({t:'take',k,x:d.x});
    if(k==='life'){if(G.lives<6)G.lives++;return}
    if(k==='multi'){for(const b of G.balls.slice())for(const a of[-.35,.35]){if(G.balls.length>=9)break;
      const n={...b,id:G.nid++,n:0};if(b.on!=null)n.on=Math.max(-G.pw/2,Math.min(G.pw/2,b.on+a*8));else{const c=Math.cos(a),s=Math.sin(a);n.vx=b.vx*c-b.vy*s;n.vy=b.vx*s+b.vy*c;keepLively(G,n,speed(G))}G.balls.push(n)}return}
    G.t[k]=SECS[k];
  }
  function lose(G){
    G.lives--;G.lost++;G.drops=[];G.beams=[];G.ev.push({t:'lost',lives:G.lives});
    if(G.lives<=0){G.lives=0;finish(G,'over')}else serve(G);
  }
  function finish(G,result){G.over=true;G.result=result;G.ev.push({t:result==='done'?'done':'over'})}
  function cleared(G){
    G.phase='clear';G.phaseT=G.mode==='journey'||G.mode==='lesson'?1.7:2.1;G.drops=[];G.beams=[];
    let bonus=0;if(G.mode==='classic')bonus=200+50*Math.min(20,G.wall);if(G.mode==='daily')bonus=300+(G.wall===DAILY_WALLS?500*G.lives:0);if(G.mode==='journey')bonus=200*Math.max(0,3-G.lost);
    G.score+=bonus;G.ev.push({t:'clear',bonus});
  }
  function nextWall(G){
    if(G.mode==='journey'||G.mode==='lesson'||G.mode==='daily'&&G.wall>=DAILY_WALLS){finish(G,'done');return}
    G.wall++;G.phase='play';setWall(G,wallFor(G));serve(G);G.ev.push({t:'wallup'});
  }
  const starsFor=lost=>lost<=0?3:lost===1?2:1;

  /* ---------- Avalanche ---------- */
  const slideSpeed=G=>({easy:.62,normal:.85,hard:1.15})[G.diff]*(1+Math.max(0,G.rows-9)*.013);
  function slide(G,dt){
    const low=()=>{for(let r=G.b.length-1;r>=0;r--)if(G.b[r].some(breakable))return cellY(G,r)+G.bh;return 0};
    const L=low(),rush=L<34?9:1; // hardly any ice left: more comes down quickly
    G.off+=slideSpeed(G)*rush*dt;
    while(G.off>=G.bh){G.off-=G.bh;G.b.unshift(avRow(G));while(G.b.length&&!G.b[G.b.length-1].some(x=>x))G.b.pop()}
    if(!L&&!G.swept){G.swept=true;G.score+=500;G.ev.push({t:'sweep'})}else if(L>20)G.swept=false;
    const n=low();G.near=n>AV_LINE-22;if(n>=AV_LINE)finish(G,'over');
  }

  /* ---------- Volley: aim, let a stream of sparks go, then the ice comes one row closer ---------- */
  const VROWS=12;
  function vRow(G){
    const n=G.turn,row=Array(VCOLS).fill(0),slots=[0,1,2,3,4,5,6];for(let i=6;i>0;i--){const j=Math.floor(rnd(G)*(i+1));[slots[i],slots[j]]=[slots[j],slots[i]]}
    row[slots[0]]=special('orb');const k=2+Math.floor(rnd(G)*(n<4?2:n<12?3:4));
    for(let i=1;i<=k;i++){const hp=rnd(G)<Math.min(.3,.08+n*.004)&&n>5?n*2:n;row[slots[i]]=n>3&&rnd(G)<.07?special('ember',Math.max(1,Math.ceil(n/2))):ice((n+i)%6,hp)}
    G.b.unshift(row);while(G.b.length>VROWS+1)G.b.pop();G.mv=[];
  }
  const VMAX=1.36;
  function vAim(G,a){G.ang=Math.max(-VMAX,Math.min(VMAX,a))}
  function vFire(G){if(G.over||G.vphase!=='aim')return false;G.vphase='fly';G.shoot=G.sparks;G.shootT=0;G.fly=0;G.nlx=-1;G.run=0;G.ev.push({t:'launch'});return true}
  function vRecall(G){if(G.vphase!=='fly')return;G.shoot=0;for(const b of G.balls)b.back=true}
  function vStep(G,dt){
    if(G.vphase==='aim')return;
    if(G.vphase==='step'){G.phaseT-=dt;G.off=-G.bh*Math.max(0,G.phaseT/.28);if(G.phaseT<=0){G.off=0;G.vphase='aim';G.ev.push({t:'aim'})}return}
    G.fly+=dt;G.clock+=dt;
    if(G.shoot>0){G.shootT-=dt;if(G.shootT<=0){G.shootT=.07;G.shoot--;const b={id:G.nid++,x:G.lx,y:VFLOOR-1.5,vx:0,vy:0,n:0};aim(b,150,G.ang);G.balls.push(b);G.ev.push({t:'shot'})}}
    for(let i=G.balls.length-1;i>=0;i--){const b=G.balls[i];
      if(b.back){b.y+=260*dt}else moveBall(G,b,dt);
      const r=Math.floor((b.y-G.top)/G.bh),c=Math.floor(b.x/G.bw),o=G.b[r]&&G.b[r][c];
      if(o&&o.k==='orb'&&!b.back&&Math.hypot(b.x-(c+.5)*G.bw,b.y-cellY(G,r)-G.bh/2)<5.2){G.b[r][c]=0;G.sparks++;G.gifts++;G.ev.push({t:'orb',x:(c+.5)*G.bw,y:cellY(G,r)+G.bh/2})}
      if((b.vy>0||b.back)&&b.y>=VFLOOR-1.5){if(G.nlx<0)G.nlx=Math.max(3,Math.min(97,b.x));G.balls.splice(i,1)}}
    bursts(G,dt);
    if(!G.shoot&&!G.balls.length&&!G.q.length){
      const clear=!left(G);if(clear)G.ev.push({t:'sweep'});
      if(G.nlx>=0)G.lx=G.nlx;G.turn++;G.score=G.turn-1;vRow(G);
      for(const x of G.b[VROWS]||[])if(x&&x.k==='orb')G.sparks++; // a missed orb still counts when it reaches the ground
      if(G.b[VROWS]&&G.b[VROWS].some(breakable)){finish(G,'over');return}
      if(G.b[VROWS])G.b[VROWS]=G.b[VROWS].map(()=>0);
      G.vphase='step';G.phaseT=.28;G.off=-G.bh}
  }
  const vSpeed=G=>G.vphase!=='fly'?1:G.fly>14?3:G.fly>6?2:1; // long flights play faster
  /* where a spark would go: points for the dotted line */
  function vPath(G,max=170){
    const g={...G,balls:[],ev:[],q:[],t:{},b:G.b},pts=[];let x=G.lx,y=VFLOOR-1.5,vx=Math.sin(G.ang),vy=-Math.cos(G.ang),n=0,turns=0;
    while(n<max){let q=x+vx;if(q<1.5||q>W-1.5){vx=-vx;turns++;q=x}else{const t=touch(g,q,y,1.5);if(t){pts.push([x,y]);break}}x=q;q=y+vy;if(q<1.5){vy=-vy;turns++;q=y}else if(touch(g,x,q,1.5)){pts.push([x,y]);break}y=q;if(n%5===0)pts.push([x,y]);n++;if(turns>1||y>VFLOOR)break}
    return pts;
  }

  /* ---------- saving ---------- */
  const snapshot=G=>JSON.parse(JSON.stringify({...G,ev:[]}));
  function restore(s){if(!s||s.v!==1||!Array.isArray(s.b)||!s.b.length||s.over||!s.t)return null;const G=JSON.parse(JSON.stringify(s));G.ev=[];if(!Array.isArray(G.mv))G.mv=[];return G}

  return{W,H,PY,PH,BR,STEP,VFLOOR,VROWS,AV_LINE,DIFF,DAILY_WALLS,POWERS,SECS,create,update,launch,steer,waiting,snapshot,restore,starsFor,speed,left,parse,makeWall,setLevels,rowDx,cellX,cellY,breakable,vAim,vFire,vRecall,vSpeed,vPath,touch,hash,get LEVELS(){return LEVELS}};
})();
if(typeof module!=='undefined')module.exports=SM;
