/* A robot player: works out where the lowest spark will land and puts the paddle there, a little off centre
   so the sparks go everywhere. skill 0-1: how often it gets there. Used by the tests. */
function smBot(SM,G,skill=1){
  if(G.mode==='volley'){if(G.vphase==='aim'){let best=0,top=-1;for(let a=-1.25;a<=1.25;a+=.09){SM.vAim(G,a);const p=SM.vPath(G,240),e=p[p.length-1],s=G.b.reduce((m,r,i)=>r.some(SM.breakable)&&e[1]<SM.cellY(G,i)+G.bh+6?i:m,0)+ (e[1]/40)+Math.abs(a)*.4;if(s>top){top=s;best=a}}SM.vAim(G,best);SM.vFire(G)}return}
  const B=G.bot||(G.bot={id:-1,off:0,r:12345,wait:0});const rr=()=>{B.r=Math.imul(B.r^B.r>>>15,B.r|1)+0x6D2B79F5|0;return((B.r^B.r>>>13)>>>0)/4294967296};
  if(SM.waiting(G)||G.balls.some(b=>b.on!=null)){B.wait+=SM.STEP*4;if(B.wait>.4){SM.launch(G);B.wait=0}if(SM.waiting(G))return}
  let low=null,T=9;for(const b of G.balls)if(b.on==null&&b.vy>0){const t=(SM.PY-b.y)/b.vy;if(t<T&&t>-.02){T=t;low=b}}
  if(!low){return}
  const key=low.id+':'+G.hits;if(B.key!==key){B.key=key;B.off=(rr()-.5)*G.pw*.86;B.miss=rr()>skill?(rr()<.5?-1:1)*G.pw*.95:0}
  let x=low.x+low.vx*T;const R=SM.BR,w=SM.W-2*R;x=(x-R)%(2*w);if(x<0)x+=2*w;x=R+(x>w?2*w-x:x);
  SM.steer(G,x-B.off+B.miss);
}
if(typeof module!=='undefined')module.exports=smBot;
