/* Draws the app icons (web app, Android launcher, mode cards and shortcuts) with the game's own art.
   Run: node tools/icons.js   (needs Playwright) */
const {chromium}=require(process.env.PW||'playwright');
const path=require('path'),fs=require('fs');
const root=path.join(__dirname,'..'),res=path.join(root,'android/app/src/main/res');
(async()=>{
  const b=await chromium.launch(),pg=await b.newPage({deviceScaleFactor:1});
  await pg.setContent('<html><body></body></html>');
  for(const f of['engine.js','levels.js','draw.js'])await pg.addScriptTag({content:fs.readFileSync(path.join(root,'js',f),'utf8')});
  await pg.evaluate(()=>{
    window.icon=(name,S,{bg=true,pad=0,round=false}={})=>{
      const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),u=S*(1-2*pad),o=S*pad,P=v=>o+v*u;x.imageSmoothingQuality='high';
      if(round){x.beginPath();x.arc(S/2,S/2,S/2,0,7);x.clip()}
      const place={app:0,journey:4,daily:0,classic:2,avalanche:4,volley:3,calm:5}[name];
      if(bg){DRAW.SCENES[place].paint(x,S,S,S/ (name==='app'?88:100),DRAW.seedRnd(place*77+5));
        const f=DRAW.frostSheet(Math.max(64,S),Math.max(64,S),'snow',place+2),y=f.getContext('2d'),F=f.width;y.globalCompositeOperation='destination-out';
        const hole=(a,b,r)=>{const g=y.createRadialGradient(a*F,b*F,0,a*F,b*F,r*F);g.addColorStop(0,'#000');g.addColorStop(.6,'rgba(0,0,0,.9)');g.addColorStop(1,'rgba(0,0,0,0)');y.fillStyle=g;y.fillRect(0,0,F,F)};
        if(name==='app')hole(.5,.86,.5);else if(name==='calm'||name==='journey')hole(.5,.5,.9);else hole(.5,.95,.5);x.globalAlpha=name==='avalanche'?.96:.9;x.drawImage(f,0,0,S,S);x.globalAlpha=1}
      const brick=(a,b,w,q)=>{const W=Math.round(w*u),H=Math.round(w*u*.5),m=q.max||1;x.fillStyle='rgba(20,45,75,.2)';x.beginPath();x.roundRect(P(a)-W/2+S*.006,P(b)-H/2+S*.014,W,H,H*.24);x.fill();const s=DRAW.canvas(W,H);DRAW.paintBrick(s.getContext('2d'),W,H,{k:q.k||'ice',c:q.c||0,hp:q.hp||m,max:m},'snow',q.v||0);x.drawImage(s,Math.round(P(a)-W/2),Math.round(P(b)-H/2))};
      const pad_=(a,b,w)=>DRAW.paddle(x,P(a),P(b),w*u,w*u*.17,{t:{}},'snow'),sp=(a,b,r)=>DRAW.spark(x,P(a),P(b),r*u,false,'snow');
      const tail=(pts,r)=>pts.forEach(([a,b],i)=>{x.globalAlpha=.16+.5*i/pts.length;x.fillStyle='#ffa02e';DRAW.ell(x,P(a),P(b),r*u*(i+1)/pts.length,r*u*(i+1)/pts.length)})||(x.globalAlpha=1);
      if(name==='app'){const w=.31;brick(.19,.2,w,{c:0});brick(.5,.2,w,{c:3,v:1});brick(.81,.2,w,{c:2,v:2});brick(.19,.355,w,{c:4,v:3});brick(.81,.355,w,{c:1,v:1});tail([[.36,.73],[.4,.67],[.44,.61],[.47,.56]],.075);sp(.5,.5,.09);pad_(.42,.84,.5)}
      else if(name==='journey'){for(const[a,b,k]of[[.2,.8,0],[.42,.63,4],[.62,.44,3],[.8,.24,1]])brick(a,b,.34,{c:k,v:k%4})}
      else if(name==='daily'){x.fillStyle='#fff';x.beginPath();x.roundRect(P(.14),P(.16),u*.72,u*.7,u*.1);x.fill();x.fillStyle='#d9531e';x.beginPath();x.roundRect(P(.14),P(.16),u*.72,u*.18,[u*.1,u*.1,0,0]);x.fill();x.fillStyle='#fff';for(const k of[.32,.68]){x.beginPath();x.roundRect(P(k)-u*.035,P(.09),u*.07,u*.14,u*.035);x.fill()}brick(.35,.48,.28,{c:0});brick(.65,.48,.28,{c:3,v:1});brick(.35,.64,.28,{c:4,v:2});sp(.66,.67,.07)}
      else if(name==='classic'){brick(.26,.2,.42,{c:0});brick(.72,.2,.42,{c:2,v:1});tail([[.32,.7],[.38,.62],[.43,.55]],.07);sp(.5,.46,.09);pad_(.45,.8,.58)}
      else if(name==='avalanche'){for(let r=0;r<4;r++)for(let k=0;k<3;k++)if(!(r===3&&k===1))brick(.19+k*.31,.11+r*.155,.3,{c:(r+k)%6,max:r<1?3:r<2?2:1,v:k});x.strokeStyle='#c23b22';x.lineWidth=u*.03;x.setLineDash([u*.09,u*.06]);x.beginPath();x.moveTo(P(.04),P(.74));x.lineTo(P(.96),P(.74));x.stroke();x.setLineDash([]);pad_(.5,.83,.5)}
      else if(name==='volley'){brick(.7,.22,.44,{c:3});x.font=`700 ${u*.17}px sans-serif`;for(const[a,b]of[[.3,.79],[.36,.68],[.42,.57],[.48,.46],[.54,.36]]){x.fillStyle='rgba(120,34,0,.7)';DRAW.ell(x,P(a),P(b),u*.042,u*.042);x.fillStyle='#ffb23e';DRAW.ell(x,P(a),P(b),u*.031,u*.031)}sp(.24,.89,.075)}
      else if(name==='calm'){sp(.5,.42,.12);x.fillStyle='#fff';x.beginPath();x.moveTo(0,S);x.lineTo(0,P(.8));for(let i=0;i<4;i++)x.quadraticCurveTo(S*(i+.5)/4,P(.68+(i%2)*.04),S*(i+1)/4,P(.8));x.lineTo(S,S);x.fill();x.strokeStyle='#a9c4d8';x.lineWidth=u*.015;x.stroke()}
      return c.toDataURL('image/png')}});
  const shot=async(n,s,f,o={})=>{const url=await pg.evaluate(([n,s,o])=>icon(n,s,o),[n,s,o]);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,Buffer.from(url.split(',')[1],'base64'))};
  await shot('app',512,path.join(root,'icon-512.png'));await shot('app',192,path.join(root,'icon-192.png'));await shot('app',180,path.join(root,'apple-touch-icon.png'));await shot('app',512,path.join(root,'icon-maskable-512.png'),{pad:.14});
  for(const m of['journey','daily','classic','avalanche','volley','calm'])await shot(m,168,path.join(root,'icons',m+'.png'));
  if(fs.existsSync(path.join(root,'android'))){
    for(const[d,s]of Object.entries({mdpi:48,hdpi:72,xhdpi:96,xxhdpi:144,xxxhdpi:192}))await shot('app',s,path.join(res,'mipmap-'+d,'ic_launcher.png'));
    await shot('app',432,path.join(res,'drawable-nodpi','ic_fg.png'),{pad:.21});
    for(const m of['daily','journey','classic','calm'])await shot(m,96,path.join(res,'drawable-nodpi','sc_'+m+'.png'),{round:true});
  }
  await b.close();console.log('icons drawn');
})();
