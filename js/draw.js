/* Drawing: the ice bricks (each kind painted once and reused), the spring scenes and the frost that melts off them,
   the spark, the paddle, falling gifts and the effects. Four looks: Winter light, Northern lights, Wool, High contrast. */
const DRAW=(()=>{
  const TAU=Math.PI*2,{W,H,PY,PH,BR}=SM;
  const STYLES={
    snow:{name:'Winter light',light:true,c:['#4fa6e0','#35b8a4','#8f79e0','#ec7fa8','#efae35','#78b84f'],page:'#dbe8f2',frost:['#eaf2f8','#cfe0ec'],fern:'rgba(255,255,255,.75)',frame:'#ffffff',frame2:'#a9c4d8',tint:null,text:'#17384f',halo:'rgba(255,255,255,.95)',line:'#c23b22'},
    aurora:{name:'Northern lights',light:false,c:['#3f93dd','#2fc9a8','#9a7bf2','#e86aa6','#f0b13c','#8ccf55'],page:'#0c1a33',frost:['#14294d','#0c1a36'],fern:'rgba(150,200,255,.2)',frame:'#2b4a7a',frame2:'#5b86c4',tint:'rgba(12,22,66,.5)',text:'#eaf4ff',halo:'rgba(5,12,30,.9)',line:'#ff7a66'},
    wool:{name:'Wool',light:true,c:['#3f7f9c','#4f9a7c','#80629a','#cc5f6d','#dc9a35','#7f9440'],page:'#ece0cd',frost:['#f4ebdc','#e3d4bd'],fern:'rgba(255,255,255,.6)',frame:'#fffaf0',frame2:'#b89c78',tint:'rgba(244,232,210,.22)',text:'#4a2c20',halo:'rgba(255,250,240,.95)',line:'#a82c2c'},
    bold:{name:'High contrast',light:false,c:['#4fb4ff','#00e0b0','#c39bff','#ff8fc6','#ffd400','#7dea4a'],page:'#000000',frost:['#000000','#000000'],fern:'rgba(0,0,0,0)',frame:'#ffffff',frame2:'#ffffff',tint:null,text:'#ffffff',halo:'#000000',line:'#ff4b3e'}
  };
  const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=p(a),y=p(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
  const seedRnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
  function fit(cv,w,h){const d=Math.min(3,window.devicePixelRatio||1),a=Math.round(w*d),b=Math.round(h*d);if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,a,b);return{c,d}}

  /* ---------- the spring scenes ---------- */
  const lin=(c,x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g};
  const ell=(c,x,y,a,b,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fill()};
  function hill(c,w,h,y,amp,ph,top,bot){c.beginPath();c.moveTo(0,h);for(let i=0;i<=40;i++){const x=i/40;c.lineTo(x*w,y+Math.sin(x*4.2+ph)*amp+Math.sin(x*9.7+ph*2.3)*amp*.3)}c.lineTo(w,h);c.closePath();c.fillStyle=lin(c,0,y-amp,0,y+amp*4+h*.12,top,bot);c.fill()}
  const hillY=(x,y,amp,ph)=>y+Math.sin(x*4.2+ph)*amp+Math.sin(x*9.7+ph*2.3)*amp*.3;
  function cloud(c,x,y,s,col){c.fillStyle=col;for(const[a,b,r]of[[-1.5,.15,.6],[-.7,-.25,.85],[.3,-.45,1],[1.2,-.05,.75],[1.9,.2,.5]])ell(c,x+a*s,y+b*s,r*s,r*s*.72);c.fillRect(x-1.6*s,y+.1*s,3.6*s,.5*s)}
  function flower(c,x,y,r,col,mid,n=5,a=0){c.fillStyle=col;for(let i=0;i<n;i++){const t=a+i*TAU/n;ell(c,x+Math.cos(t)*r*.62,y+Math.sin(t)*r*.62,r*.52,r*.36,t)}c.fillStyle=mid;ell(c,x,y,r*.3,r*.3)}
  function tuft(c,x,y,s,col,q){c.strokeStyle=col;c.lineWidth=s*.16;c.lineCap='round';for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(x+i*s*.12,y);c.quadraticCurveTo(x+i*s*.2,y-s*.6,x+i*s*(.38+q()*.2),y-s*(.8+q()*.5));c.stroke()}}
  function tulip(c,x,y,s,col,q){const l=(q()-.5)*s*.5;c.strokeStyle='#4f8f45';c.lineWidth=s*.14;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.3,y-s,x+l,y-s*1.7);c.stroke();c.fillStyle='#5fa04e';ell(c,x+s*.22,y-s*.5,s*.12,s*.5,.4);
    const X=x+l,Y=y-s*2;c.fillStyle=col;c.beginPath();c.moveTo(X-s*.42,Y-s*.35);c.lineTo(X-s*.2,Y-s*.05);c.lineTo(X,Y-s*.48);c.lineTo(X+s*.2,Y-s*.05);c.lineTo(X+s*.42,Y-s*.35);c.quadraticCurveTo(X+s*.45,Y+s*.42,X,Y+s*.45);c.quadraticCurveTo(X-s*.45,Y+s*.42,X-s*.42,Y-s*.35);c.fill();c.fillStyle='rgba(255,255,255,.2)';ell(c,X-s*.18,Y+s*.08,s*.1,s*.26)}
  function crown(c,x,y,r,cols,q,n=26){for(let k=0;k<cols.length;k++){c.fillStyle=cols[k];for(let i=0;i<n;i++){const a=q()*TAU,d=Math.sqrt(q())*r;ell(c,x+Math.cos(a)*d-r*.1*k,y+Math.sin(a)*d*.8-r*.14*k,r*(.3-.06*k),r*(.25-.05*k))}}}
  function pine(c,x,y,h,col,snow){c.fillStyle=mix(col,'#3a2a1c',.6);c.fillRect(x-h*.03,y-h*.1,h*.06,h*.12);for(let i=0;i<4;i++){const b=y-h*(.08+i*.21),w=h*(.27-.055*i);c.fillStyle=mix(col,'#ffffff',i*.05);c.beginPath();c.moveTo(x-w,b);c.quadraticCurveTo(x,b-h*.05,x+w,b);c.lineTo(x,b-h*.33);c.closePath();c.fill();if(snow){c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.moveTo(x-w*.42,b-h*.19);c.lineTo(x,b-h*.33);c.lineTo(x+w*.42,b-h*.19);c.quadraticCurveTo(x,b-h*.15,x-w*.42,b-h*.19);c.fill()}}}
  function mount(c,x,y,w,h,col,q){c.fillStyle=lin(c,0,y-h,0,y,col,mix(col,'#dfe9ef',.55));c.beginPath();c.moveTo(x-w/2,y);c.lineTo(x-w*.16,y-h*.7);c.lineTo(x,y-h);c.lineTo(x+w*.14,y-h*.74);c.lineTo(x+w/2,y);c.fill();c.fillStyle='#ffffff';c.beginPath();c.moveTo(x-w*.16,y-h*.7);c.lineTo(x,y-h);c.lineTo(x+w*.14,y-h*.74);for(let i=0;i<6;i++)c.lineTo(x+w*(.1-.045*i),y-h*(i%2?.72:.56+q()*.06));c.closePath();c.fill();c.fillStyle='rgba(40,60,100,.13)';c.beginPath();c.moveTo(x,y-h);c.lineTo(x+w*.14,y-h*.74);c.lineTo(x+w/2,y);c.lineTo(x+w*.08,y);c.closePath();c.fill()}
  function sun(c,x,y,r,s){const g=c.createRadialGradient(x,y,r*.4,x,y,r*6);g.addColorStop(0,'rgba(255,244,205,.95)');g.addColorStop(.25,'rgba(255,232,170,.45)');g.addColorStop(1,'rgba(255,232,170,0)');c.fillStyle=g;c.fillRect(x-r*6,y-r*6,r*12,r*12);c.fillStyle='#fff6d8';ell(c,x,y,r,r);void s}
  const SCENES=[
    {name:'Meadow',paint(c,w,h,s,q){c.fillStyle=lin(c,0,0,0,h*.62,'#7cc0ea','#c5e6f3','#fdf1d2');c.fillRect(0,0,w,h);sun(c,w*.76,h*.17,s*6,s);cloud(c,w*.24,h*.13,s*6,'rgba(255,255,255,.88)');cloud(c,w*.62,h*.31,s*4,'rgba(255,255,255,.7)');
      hill(c,w,h,h*.5,h*.028,.6,'#a9cfa6','#8fc28d');hill(c,w,h,h*.58,h*.035,2.4,'#92c56f','#74b058');for(let i=0;i<7;i++){const x=q();crown(c,x*w,hillY(x,h*.58,h*.035,2.4)-s*2,s*(2.6+q()*2),['#4f8f4a','#69a854'],q,12)}
      hill(c,w,h,h*.7,h*.03,4.4,'#86c155','#4f9440');for(let i=0;i<120;i++){const y=.74+q()*.27,k=(y-.68)*3;flower(c,q()*w,y*h,s*(.7+k*1.5),['#ffffff','#ffd54a','#ff8fb4','#b99bf2'][i%4],i%4===1?'#e08a1e':'#f6b52e',5,q()*6)}
      for(let i=0;i<26;i++)tuft(c,q()*w,h*(.82+q()*.18),s*4,'rgba(56,118,48,.8)',q);for(let i=0;i<15;i++)tulip(c,(i+.2+q()*.6)/15*w,h*(.96+q()*.05),s*(3+q()*1.4),['#ea4d5c','#ffb52e','#f27fb0','#fff3e0'][i%4],q)}},
    {name:'Orchard',paint(c,w,h,s,q){c.fillStyle=lin(c,0,0,0,h*.6,'#8fc4ee','#d6e6f7','#fde4e4');c.fillRect(0,0,w,h);cloud(c,w*.7,h*.1,s*5.5,'rgba(255,255,255,.85)');hill(c,w,h,h*.47,h*.03,1.2,'#b4cfb4','#a2c79c');hill(c,w,h,h*.56,h*.02,3.3,'#9acb75','#6cae53');
      const tree=(x,y,r)=>{c.strokeStyle='#6b4633';c.lineCap='round';c.lineWidth=r*.2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-r*.1,y-r*.8,x,y-r*1.4);c.stroke();c.lineWidth=r*.11;for(const a of[-.7,.65]){c.beginPath();c.moveTo(x,y-r*.8);c.quadraticCurveTo(x+a*r*.5,y-r*1.1,x+a*r,y-r*1.7);c.stroke()}crown(c,x,y-r*1.85,r*1.02,['#e586aa','#f5a9c4','#ffd3e0','#fff0f4'],q,30)};
      for(let i=0;i<6;i++)tree((i+.5)/6*w,h*(.565+q()*.015),s*5);for(let i=0;i<4;i++)tree((i+.1+q()*.3)/3.4*w,h*(.66+q()*.02),s*9);hill(c,w,h,h*.72,h*.02,5.1,'#8ac65e','#4c9343');tree(w*.16,h*.83,s*17);tree(w*.86,h*.87,s*19);
      c.fillStyle='rgba(255,214,226,.95)';for(let i=0;i<150;i++)ell(c,q()*w,h*(.76+q()*.24),s*(.5+q()*.6),s*.36,q()*3);for(let i=0;i<24;i++)tuft(c,q()*w,h*(.85+q()*.15),s*3.6,'rgba(52,112,50,.8)',q);for(let i=0;i<30;i++)flower(c,q()*w,h*(.88+q()*.12),s*1.5,'#fffdf2','#f2b532',6,q()*6)}},
    {name:'Pond',paint(c,w,h,s,q){c.fillStyle=lin(c,0,0,0,h*.5,'#86cbe6','#cdeaf0','#fbf3da');c.fillRect(0,0,w,h);sun(c,w*.25,h*.15,s*5,s);hill(c,w,h,h*.4,h*.025,.2,'#a6d0b8','#8cc0a2');for(let i=0;i<9;i++)crown(c,(i+q())/9*w,h*.44,s*(5+q()*4),['#4c9168','#69ad70','#8cc67e'],q,16);
      c.fillStyle=lin(c,0,h*.47,0,h,'#bfe6ea','#6dbdd2','#2f86a8');c.fillRect(0,h*.47,w,h);c.globalAlpha=.25;for(let i=0;i<8;i++){c.fillStyle='#3f7f68';ell(c,(i+q())/8*w,h*.505,s*(5+q()*4),s*(4+q()*3))}c.globalAlpha=1;
      c.strokeStyle='rgba(255,255,255,.45)';c.lineCap='round';for(let i=0;i<34;i++){const y=.5+q()*.45,x=q()*w,l=s*(3+q()*8)*y;c.lineWidth=s*.35;c.beginPath();c.moveTo(x,y*h);c.quadraticCurveTo(x+l/2,y*h-s*.6,x+l,y*h);c.stroke()}
      for(let i=0;i<20;i++){const y=.58+q()*.34,x=q()*w,r=s*(2.2+y*3.6);c.fillStyle='#2f7a4f';ell(c,x,y*h+r*.09,r,r*.42);c.fillStyle=i%2?'#58ad60':'#6fbe64';c.beginPath();c.moveTo(x,y*h);c.ellipse(x,y*h,r,r*.4,0,.5,TAU-.15);c.fill();if(i%3===0)for(const[n,cc,m]of[[8,'#f08fb8',.62],[6,'#ffe0ec',.42]]){c.fillStyle=cc;for(let k=0;k<n;k++){const a=k*TAU/n;ell(c,x+Math.cos(a)*r*m*.6,y*h-r*.2+Math.sin(a)*r*m*.3,r*.28,r*.13,a)}c.fillStyle='#ffd34d';ell(c,x,y*h-r*.22,r*.13,r*.1)}}
      for(const sd of[0,1])for(let i=0;i<13;i++){const x=sd?w-q()*w*.24:q()*w*.24,b=h*(.97+q()*.06),t=h*(.14+q()*.16),l=(q()-.5)*s*7;c.strokeStyle=i%2?'#4c8a3f':'#78ab4b';c.lineWidth=s*.8;c.beginPath();c.moveTo(x,b);c.quadraticCurveTo(x,b-t*.6,x+l,b-t);c.stroke();if(i%3===0){c.strokeStyle='#7b4a2a';c.lineWidth=s*2;c.beginPath();c.moveTo(x+l,b-t);c.lineTo(x+l*1.08,b-t-s*5);c.stroke()}}}},
    {name:'Birch wood',paint(c,w,h,s,q){c.fillStyle=lin(c,0,0,0,h*.8,'#d9eec0','#f6f6cf','#cfe6a4');c.fillRect(0,0,w,h);sun(c,w*.55,h*.24,s*7,s);for(let i=0;i<16;i++){c.fillStyle=`rgba(150,190,130,${.3+q()*.25})`;const x=q()*w;c.fillRect(x,0,s*(1+q()*1.6),h*.66)}for(let i=0;i<12;i++)crown(c,q()*w,q()*h*.3,s*9,['rgba(150,200,100,.5)','rgba(190,222,120,.5)'],q,12);
      hill(c,w,h,h*.64,h*.012,2.2,'#a9d06c','#5b9a42');const birch=(x,y,t)=>{c.fillStyle=lin(c,x-t/2,0,x+t/2,0,'#ffffff','#f3f0e6','#bcb7a8');c.beginPath();c.moveTo(x-t*.62,y);c.quadraticCurveTo(x-t*.42,y-t*2,x-t*.4,0);c.lineTo(x+t*.4,0);c.quadraticCurveTo(x+t*.42,y-t*2,x+t*.62,y);c.fill();c.strokeStyle='#3b3a3a';c.lineCap='round';for(let k=0;k<y/(t*1.1);k++){const yy=q()*y,l=t*(.15+q()*.4),e=q()<.5;c.lineWidth=t*(.05+q()*.09);c.beginPath();c.moveTo(e?x-t*.42:x+t*.42,yy);c.lineTo(e?x-t*.42+l:x+t*.42-l,yy+t*.05);c.stroke()}};
      for(let i=0;i<7;i++)birch((i+.2+q()*.6)/7*w,h*(.65+q()*.02),s*3);for(const[x,y,t]of[[.13,.8,7.5],[.41,.74,5.4],[.68,.77,6.4],[.93,.87,9]])birch(x*w,y*h,s*t);
      for(let i=0;i<16;i++)crown(c,q()*w,q()*h*.13,s*8,['#6fae45','#9bcd58','#c4e57c'],q,14);for(let i=0;i<150;i++){const y=.71+q()*.29,x=q()*w,r=s*(.8+(y-.7)*5);c.strokeStyle='#4f8f42';c.lineWidth=r*.25;c.beginPath();c.moveTo(x,y*h+r*2);c.lineTo(x,y*h);c.stroke();c.fillStyle=i%5?'#6f7fe6':'#a78cf0';for(const a of[-.6,0,.6])ell(c,x+a*r,y*h+Math.abs(a)*r*.5,r*.4,r*.62,a*.6)}for(let i=0;i<16;i++)tuft(c,q()*w,h*(.9+q()*.1),s*4.6,'rgba(52,120,48,.9)',q)}},
    {name:'High pass',paint(c,w,h,s,q){c.fillStyle=lin(c,0,0,0,h*.55,'#5fa8e2','#a9d5f0','#f5ecdc');c.fillRect(0,0,w,h);cloud(c,w*.2,h*.09,s*5,'rgba(255,255,255,.85)');cloud(c,w*.84,h*.2,s*4,'rgba(255,255,255,.75)');mount(c,w*.2,h*.56,w*.95,h*.36,'#7d9cc4',q);mount(c,w*.92,h*.57,w*.9,h*.32,'#8aa8ca',q);mount(c,w*.58,h*.6,w*.8,h*.4,'#6786b0',q);
      hill(c,w,h,h*.6,h*.02,1.4,'#7fae84','#5f9a62');for(let i=0;i<15;i++){const x=q();pine(c,x*w,hillY(x,h*.6,h*.02,1.4)+s*3,s*(9+q()*6),'#2f6b57',q()<.3)}hill(c,w,h,h*.7,h*.028,3.9,'#94c46a','#4c8f48');
      c.fillStyle=lin(c,0,h*.68,0,h,'#d8f2fa','#7cc4e4');c.beginPath();c.moveTo(w*.6,h*.7);c.bezierCurveTo(w*.38,h*.78,w*.78,h*.83,w*.4,h);c.lineTo(w*.72,h);c.bezierCurveTo(w*.95,h*.84,w*.5,h*.79,w*.64,h*.7);c.fill();for(let i=0;i<9;i++){const x=w*(.4+q()*.4),y=h*(.8+q()*.19);c.fillStyle='#8f9aa3';ell(c,x,y,s*3,s*1.9);c.fillStyle='#c3ccd2';ell(c,x-s*.5,y-s*.6,s*2.1,s*1)}
      pine(c,w*.1,h*.88,s*40,'#2a614c',false);pine(c,w*.94,h*.83,s*32,'#33705a',false);for(let i=0;i<70;i++){const l=q()<.5,x=l?q()*w*.42:w*(.72+q()*.28),y=.78+q()*.22;flower(c,x,y*h,s*(1+(y-.75)*5),['#5b7fe8','#ffffff','#ffcf40'][i%3],i%3===2?'#c9791a':'#ffe27a',5,q()*6)}}},
    {name:'Shore',paint(c,w,h,s,q){c.fillStyle=lin(c,0,0,0,h*.45,'#74b9ea','#bfe2f2','#ffe9cf');c.fillRect(0,0,w,h);sun(c,w*.7,h*.26,s*6,s);cloud(c,w*.22,h*.12,s*5.5,'rgba(255,255,255,.85)');c.fillStyle='#a5bccb';ell(c,w*.12,h*.455,w*.3,h*.05);ell(c,w*.95,h*.46,w*.2,h*.035);c.fillStyle=lin(c,0,h*.45,0,h*.76,'#5fb4d6','#3b9cc4','#7fd3d6');c.fillRect(0,h*.45,w,h);
      c.fillStyle='rgba(255,240,200,.5)';for(let i=0;i<40;i++){const y=.455+q()*.2;ell(c,w*.7+(q()-.5)*w*(y-.42)*1.6,y*h,s*(1+q()*4),s*.35)}for(const[x,y,z]of[[.3,.5,5],[.52,.475,3]]){const X=x*w,Y=y*h,a=z*s;c.fillStyle='#8a4a34';c.beginPath();c.moveTo(X-a,Y);c.lineTo(X+a,Y);c.lineTo(X+a*.7,Y+a*.4);c.lineTo(X-a*.7,Y+a*.4);c.fill();c.fillStyle='#fff8ea';c.beginPath();c.moveTo(X,Y-a*2.4);c.lineTo(X+a*1.1,Y-a*.2);c.lineTo(X,Y-a*.2);c.fill();c.fillStyle='#f0a4a0';c.beginPath();c.moveTo(X-a*.1,Y-a*2);c.lineTo(X-a*.9,Y-a*.2);c.lineTo(X-a*.1,Y-a*.2);c.fill()}
      const wave=(y,a,ph,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,h);for(let i=0;i<=50;i++)c.lineTo(i/50*w,y*h+Math.sin(i/50*8+ph)*a*s+Math.sin(i/50*21+ph)*a*.3*s);c.lineTo(w,h);c.fill()};wave(.66,1,1,'rgba(255,255,255,.4)');wave(.668,1,1,'#4fb0c8');wave(.715,1.5,3,'rgba(255,255,255,.9)');wave(.728,1.5,3,'#f2dcb0');wave(.77,1.6,4,'#f7e7c4');
      for(let i=0;i<70;i++){c.fillStyle=['#e3c78f','#ffffff','#d9b27a'][i%3];ell(c,q()*w,h*(.79+q()*.2),s*(.3+q()*.5),s*.3)}for(const x of[.03,.17,.8,.97])for(let k=0;k<3;k++)tuft(c,(x+(q()-.5)*.1)*w,h*(.99+q()*.03),s*(9+q()*5),['#7fa05a','#9db868','#6a8f50'][k],q);
      for(let i=0;i<22;i++)flower(c,(i%2?q()*.3:.7+q()*.3)*w,h*(.88+q()*.12),s*(1.8+q()),i%3?'#f58aa8':'#fff','#f6b52e',5,q()*6);c.save();c.translate(w*.46,h*.9);c.fillStyle='#f0987a';c.beginPath();for(let i=0;i<10;i++){const a=i*TAU/10-.3,r=s*(i%2?1.9:4.4);c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();c.restore()}}
  ];
  const sceneCache={};
  function scene(i,w,h,style){
    const k=[i,w,h,style].join();if(sceneCache.k===k)return sceneCache.c;const cv=canvas(w,h),c=cv.getContext('2d'),S=STYLES[style];
    if(style==='bold'){c.fillStyle='#000';c.fillRect(0,0,w,h)}else{SCENES[i].paint(c,w,h,Math.sqrt(w*h)/126,seedRnd(i*77+5));
      if(S.tint){c.fillStyle=S.tint;c.fillRect(0,0,w,h)}if(style==='aurora')aurora(c,w,h,0);if(style==='snow'){c.fillStyle='rgba(255,255,255,.1)';c.fillRect(0,0,w,h)}}
    sceneCache.k=k;sceneCache.c=cv;return cv;
  }
  function aurora(c,w,h,t){c.save();c.globalCompositeOperation='screen';for(let j=0;j<3;j++){const g=lin(c,0,h*.02,0,h*(.34+j*.05),'rgba(60,255,190,0)',['rgba(70,240,190,.42)','rgba(120,160,255,.34)','rgba(220,120,255,.26)'][j],'rgba(60,255,190,0)');c.fillStyle=g;c.beginPath();for(let i=0;i<=30;i++)c.lineTo(i/30*w,h*(.02+j*.06)+Math.sin(i/30*5+j*2+t)*h*.04);for(let i=30;i>=0;i--)c.lineTo(i/30*w,h*(.27+j*.06)+Math.sin(i/30*5+j*2+.6+t)*h*.05);c.fill()}c.restore()}
  /* frost: a pale sheet with fern patterns, scratched away as the ice breaks */
  function frostSheet(w,h,style,seed){
    const S=STYLES[style],cv=canvas(w,h),c=cv.getContext('2d'),q=seedRnd(seed+9),s=Math.sqrt(w*h)/126;
    c.globalAlpha=style==='bold'?1:.95;c.fillStyle=lin(c,0,0,w*.3,h,...S.frost);c.fillRect(0,0,w,h);c.globalAlpha=1;if(style==='bold')return cv;
    if(style==='wool'){c.strokeStyle='rgba(150,120,80,.1)';c.lineWidth=s*.5;for(let y=0;y<h;y+=s*3)for(let x=0;x<w;x+=s*3){c.beginPath();c.moveTo(x,y);c.lineTo(x+s*1.5,y+s*1.8);c.lineTo(x+s*3,y);c.stroke()}return cv}
    c.strokeStyle=S.fern;c.lineCap='round';const fern=(x,y,a,l,d)=>{if(l<s*1.6||d>3)return;let px=x,py=y;const n=9;for(let i=1;i<=n;i++){const aa=a+Math.sin(i*.5)*.12,nx=px+Math.cos(aa)*l/n,ny=py+Math.sin(aa)*l/n;c.globalAlpha=.55-d*.12;c.lineWidth=s*(.5-.12*d)*(1-i/n*.6);c.beginPath();c.moveTo(px,py);c.lineTo(nx,ny);c.stroke();px=nx;py=ny;if(i>1&&d<2)for(const sd of[-1,1])fern(px,py,aa+sd*1,l*.3*(1.1-i/n),d+1)}};
    for(let i=0;i<15;i++){const e=Math.floor(q()*4),x=e===0?0:e===1?w:q()*w,y=e===2?0:e===3?h:q()*h;fern(x,y,Math.atan2(h/2-y,w/2-x)+(q()-.5)*1.4,s*(24+q()*30),0)}
    c.globalAlpha=1;c.fillStyle=S.fern;for(let i=0;i<120;i++){c.globalAlpha=q()*.7;ell(c,q()*w,q()*h,s*(.15+q()*.4),s*(.15+q()*.4))}c.globalAlpha=1;return cv;
  }

  /* ---------- bricks ---------- */
  const MARK=[(c,s)=>{c.fillRect(-s*.07,-s*.3,s*.14,s*.6)},(c,s)=>{c.beginPath();c.arc(0,0,s*.22,0,TAU);c.stroke()},(c,s)=>{c.beginPath();c.moveTo(-s*.25,s*.22);c.lineTo(0,-s*.25);c.lineTo(s*.25,s*.22);c.closePath();c.stroke()},(c,s)=>{c.beginPath();c.moveTo(-s*.22,-s*.22);c.lineTo(s*.22,s*.22);c.moveTo(s*.22,-s*.22);c.lineTo(-s*.22,s*.22);c.stroke()},(c,s)=>{c.fillRect(-s*.22,-s*.2,s*.44,s*.4)},(c,s)=>{c.fillRect(-s*.32,-s*.07,s*.64,s*.14)}];
  const PETAL=[['#ffffff','#ffd75a',5],['#fff2b8','#f08a3c',6],['#ffffff','#f4b53a',8],['#fff0f5','#e2517f',5],['#fffbe8','#d2691e',7],['#ffffff','#f2c33d',4]];
  function paintBrick(c,w,h,b,style,v){
    const S=STYLES[style],i=Math.max(.8,w*.022),r=h*.24,q=seedRnd(v*131+b.c*17+3),k=b.k,box=(e,rr)=>{c.beginPath();c.roundRect(e,e,w-e*2,h-e*2,rr)};
    c.save();
    if(k==='stone'){
      const a=style==='aurora'?'#5b6b80':style==='wool'?'#8d857a':style==='bold'?'#8a8a8a':'#8795a1';box(i,r);c.fillStyle=lin(c,0,0,0,h,mix(a,'#ffffff',.22),mix(a,'#1a2430',.32));c.fill();c.save();c.clip();
      if(style==='bold'){c.strokeStyle='#000';c.lineWidth=h*.12;for(let x=-h;x<w+h;x+=h*.5){c.beginPath();c.moveTo(x,h);c.lineTo(x+h,0);c.stroke()}}
      else{for(let n=0;n<7;n++){c.fillStyle=n%2?'rgba(255,255,255,.1)':'rgba(20,30,45,.13)';ell(c,q()*w,q()*h,w*(.05+q()*.1),h*(.08+q()*.12))}c.fillStyle=style==='wool'?'rgba(255,252,240,.6)':'rgba(255,255,255,.85)';c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,h*.2);for(let n=5;n>=0;n--)c.quadraticCurveTo(w*(n+.5)/6,h*(.22+q()*.22),w*n/6,h*.2);c.fill()}
      c.restore();c.strokeStyle=style==='bold'?'#fff':'rgba(20,32,48,.5)';c.lineWidth=Math.max(1,h*.05);box(i,r);c.stroke();c.restore();return;
    }
    if(k==='gift'){
      box(i,r);c.fillStyle=lin(c,0,0,0,h,'#ef5648','#b82636');c.fill();c.save();c.clip();const y='#ffd668';c.fillStyle=y;c.fillRect(w*.44,0,w*.12,h);c.fillRect(0,h*.43,w,h*.15);c.restore();
      c.fillStyle='#ffe9a8';for(const s of[-1,1]){ell(c,w/2+s*w*.095,h*.36,w*.095,h*.16,s*-.45)}c.fillStyle='#f6b22e';ell(c,w/2,h*.42,h*.1,h*.1);c.strokeStyle=style==='bold'?'#fff':'rgba(90,10,20,.55)';c.lineWidth=Math.max(1,h*(style==='bold'?.09:.05));box(i,r);c.stroke();c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=Math.max(1,h*.05);c.beginPath();c.moveTo(i+r,i+h*.07);c.lineTo(w-i-r,i+h*.07);c.stroke();c.restore();return;
    }
    if(k==='ember'){
      box(i,r);c.fillStyle=lin(c,0,0,0,h,'#5b2030','#2c0f1e');c.fill();c.save();c.clip();const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.44);g.addColorStop(0,'#fff3b8');g.addColorStop(.28,'#ffb02e');g.addColorStop(.62,'rgba(255,84,30,.8)');g.addColorStop(1,'rgba(255,60,20,0)');c.fillStyle=g;c.fillRect(0,0,w,h);
      c.strokeStyle='rgba(60,10,20,.75)';c.lineWidth=h*.07;for(const[a,b,d,e]of[[.1,0,.34,.42],[.34,.42,.16,1],[.9,0,.68,.5],[.68,.5,.88,1],[.34,.42,.44,1],[.68,.5,.58,0]]){c.beginPath();c.moveTo(a*w,b*h);c.lineTo(d*w,e*h);c.stroke()}
      c.restore();c.strokeStyle=style==='bold'?'#fff':'#ff9a45';c.lineWidth=Math.max(1,h*(style==='bold'?.09:.06));box(i,r);c.stroke();if(style==='bold'){c.fillStyle='#fff';c.beginPath();for(let n=0;n<16;n++){const a=n*TAU/16,d=h*(n%2?.16:.36);c.lineTo(w/2+Math.cos(a)*d,h/2+Math.sin(a)*d)}c.fill()}c.restore();return;
    }
    const base=S.c[b.c%6],thick=b.max>1;
    if(style==='bold'){box(i,r*.6);c.fillStyle=b.hp>1?'#000':base;c.fill();c.strokeStyle=b.hp>1?base:'#000';c.lineWidth=h*(b.hp>2?.3:.17);c.save();c.clip();if(b.hp>1)c.stroke();c.restore();c.translate(w/2,h/2);c.fillStyle=c.strokeStyle=b.hp>1?base:'#000';c.lineWidth=h*.1;MARK[b.c%6](c,h);c.restore();return}
    if(style==='wool'){
      box(i,r*1.3);c.fillStyle=lin(c,0,0,0,h,mix(base,'#ffffff',.1),mix(base,'#22120a',.12));c.fill();c.save();c.clip();c.strokeStyle=mix(base,'#fff4e0',.34);c.lineWidth=h*.07;const n=8,sw=w/n;for(let y=h*.06;y<h;y+=h*.27)for(let x=0;x<n;x++){c.beginPath();c.moveTo(x*sw+sw*.12,y);c.lineTo(x*sw+sw*.5,y+h*.17);c.lineTo(x*sw+sw*.88,y);c.stroke()}
      if(thick){c.strokeStyle='#fff6e4';c.lineWidth=h*.09;c.setLineDash([h*.18,h*.13]);box(h*.13,r);c.stroke();if(b.max>2&&b.hp>2){c.beginPath();c.moveTo(w*.12,h/2);c.lineTo(w*.88,h/2);c.stroke()}c.setLineDash([])}
      if(b.hp<b.max)cracks(c,w,h,b,q,'rgba(60,25,15,.75)');c.restore();c.strokeStyle=mix(base,'#22120a',.4);c.lineWidth=Math.max(1,h*.05);box(i,r*1.3);c.stroke();c.restore();return;
    }
    // ice: see-through colour, bright top edge, a flower frozen inside
    box(i,r);c.fillStyle=lin(c,0,0,w*.3,h,mix(base,'#ffffff',.42),mix(base,'#ffffff',.08),mix(base,'#0b2a55',.14));c.fill();c.save();c.clip();
    c.fillStyle='rgba(255,255,255,.2)';c.beginPath();const a=q()*.4+.1;c.moveTo(w*a,0);c.lineTo(w*(a+.17),0);c.lineTo(w*(a+.02),h);c.lineTo(w*(a-.15),h);c.fill();c.fillStyle='rgba(255,255,255,.14)';c.beginPath();c.moveTo(w*(a+.4),0);c.lineTo(w*(a+.47),0);c.lineTo(w*(a+.3),h);c.lineTo(w*(a+.23),h);c.fill();
    if(!thick&&h<w*.6){const p=PETAL[b.c%6];c.globalAlpha=.92;flower(c,w*(.42+q()*.16),h*.52,h*.33,p[0],p[1],p[2],q()*6);c.globalAlpha=1}
    c.fillStyle='rgba(255,255,255,.6)';for(let n=0;n<4;n++){const z=h*(.02+q()*.035);ell(c,q()*w,h*(.2+q()*.6),z,z)}
    if(thick){c.fillStyle=`rgba(255,255,255,${b.hp>2?.5:b.hp>1?.34:.14})`;c.fillRect(0,0,w,h);c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=h*(b.max>2?.2:.13);box(i+c.lineWidth*.4,r*.8);c.stroke();if(b.max>2){c.lineWidth=h*.09;box(h*.3,r*.5);c.stroke()}if(b.hp<b.max)cracks(c,w,h,b,q,mix(base,'#0b2a55',.6))}
    else{c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=Math.max(1,h*.09);c.beginPath();c.moveTo(i+h*.1,h-i-h*.2);c.lineTo(i+h*.1,i+h*.16);c.quadraticCurveTo(i+h*.1,i+h*.1,i+h*.2,i+h*.1);c.lineTo(w-i-h*.2,i+h*.1);c.stroke()}
    c.restore();c.strokeStyle=mix(base,'#0b2a55',style==='aurora'?.15:.42);c.lineWidth=Math.max(1,h*.055);box(i,r);c.stroke();c.restore();
  }
  function cracks(c,w,h,b,q,col){c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';const n=(b.max-b.hp)/(b.max-1||1),k=2+Math.round(n*4);c.lineWidth=Math.max(1.1,h*.07);const x=w*(.35+q()*.3),y=h*.5;for(let i=0;i<k;i++){const a=i*TAU/k+q()*.6;let px=x,py=y;c.beginPath();c.moveTo(px,py);for(let j=1;j<4;j++){px+=Math.cos(a+(q()-.5)*1.1)*w*.15;py+=Math.sin(a+(q()-.5)*1.1)*h*.24;c.lineTo(px,py)}c.stroke()}}
  let sprites=new Map();
  function sprite(w,h,b,style,v){const hp=b.max>9?1:b.hp,mx=b.max>9?1:b.max,k=[w,h,b.k,b.c,hp,mx,style,v].join();let s=sprites.get(k);if(!s){if(sprites.size>500)sprites=new Map();s=canvas(w,h);paintBrick(s.getContext('2d'),w,h,{k:b.k,c:b.c,hp,max:mx},style,v);sprites.set(k,s)}return s}

  /* ---------- gifts: a round token for each ---------- */
  const TOKENS={multi:['#e8543f','Three sparks'],wide:['#2f8f6b','Wide paddle'],slow:['#3f78c9','Slow'],heat:['#f08a1d','Melting heat'],catch:['#8a5cc7','Catch'],net:['#3aa6b9','Snowbank'],beam:['#d9a514','Sunbeams'],life:['#e0497a','Extra spark']};
  function token(c,x,y,r,k,ring=1){
    const col=TOKENS[k][0];c.save();c.translate(x,y);c.fillStyle='#fff';ell(c,0,0,r,r);c.fillStyle=col;ell(c,0,0,r*.84,r*.84);c.fillStyle=c.strokeStyle='#fff';c.lineWidth=r*.17;c.lineCap='round';c.lineJoin='round';const u=r;
    if(k==='multi')for(const[a,b]of[[0,-.33],[-.36,.25],[.36,.25]])ell(c,a*u,b*u,u*.22,u*.22);
    else if(k==='wide'){c.beginPath();c.moveTo(-u*.52,0);c.lineTo(u*.52,0);c.moveTo(-u*.3,-u*.24);c.lineTo(-u*.54,0);c.lineTo(-u*.3,u*.24);c.moveTo(u*.3,-u*.24);c.lineTo(u*.54,0);c.lineTo(u*.3,u*.24);c.stroke()}
    else if(k==='slow'){c.beginPath();c.arc(0,0,u*.46,0,TAU);c.moveTo(0,-u*.26);c.lineTo(0,0);c.lineTo(u*.2,u*.12);c.stroke()}
    else if(k==='heat'){c.beginPath();c.moveTo(0,-u*.6);c.bezierCurveTo(u*.12,-u*.2,u*.5,-u*.1,u*.4,u*.26);c.bezierCurveTo(u*.3,u*.62,-u*.3,u*.62,-u*.4,u*.26);c.bezierCurveTo(-u*.46,0,-u*.18,-u*.1,0,-u*.6);c.fill();c.fillStyle=col;ell(c,0,u*.26,u*.15,u*.2)}
    else if(k==='catch'){c.beginPath();c.arc(0,-u*.02,u*.36,0,Math.PI);c.stroke();ell(c,0,-u*.28,u*.2,u*.2)}
    else if(k==='net'){c.beginPath();c.moveTo(-u*.56,u*.36);for(let i=0;i<3;i++)c.arc(-u*.37+i*u*.37,u*.2,u*.2,Math.PI,0);c.lineTo(u*.56,u*.36);c.closePath();c.fill();c.beginPath();c.moveTo(-u*.2,-u*.42);c.lineTo(0,-u*.16);c.lineTo(u*.2,-u*.42);c.stroke()}
    else if(k==='beam'){for(const a of[-.26,.26]){c.beginPath();c.moveTo(a*u,u*.5);c.lineTo(a*u,-u*.1);c.moveTo(a*u,-u*.34);c.lineTo(a*u,-u*.5);c.stroke()}}
    else{c.beginPath();c.moveTo(0,u*.5);c.bezierCurveTo(-u*.8,-u*.02,-u*.42,-u*.6,0,-u*.24);c.bezierCurveTo(u*.42,-u*.6,u*.8,-u*.02,0,u*.5);c.fill()}
    if(ring<1){c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=r*.18;c.beginPath();c.arc(0,0,r*.9,-Math.PI/2+ring*TAU,Math.PI*1.5);c.stroke()}
    c.restore();
  }
  function spark(c,x,y,r,hot,style){
    if(style==='bold'){c.fillStyle='#000';ell(c,x,y,r*1.5,r*1.5);c.fillStyle=hot?'#ff6a4b':'#fff';ell(c,x,y,r*1.15,r*1.15);return}
    const R=r*(hot?4.2:3),g=c.createRadialGradient(x,y,r*.5,x,y,R);g.addColorStop(0,hot?'rgba(255,90,20,.85)':'rgba(255,160,40,.75)');g.addColorStop(1,'rgba(255,140,30,0)');c.fillStyle=g;c.fillRect(x-R,y-R,R*2,R*2);
    c.fillStyle='rgba(120,34,0,.75)';ell(c,x,y,r*1.16,r*1.16);const b=c.createRadialGradient(x-r*.3,y-r*.3,0,x,y,r);b.addColorStop(0,'#fffdf0');b.addColorStop(.45,hot?'#ffd76a':'#ffdc7a');b.addColorStop(1,hot?'#ff4a16':'#ff8a1e');c.fillStyle=b;ell(c,x,y,r,r);
  }
  /* the paddle: a driftwood log with a mossy end and rope binding */
  function paddle(c,x,y,w,h,G,style){
    const S=STYLES[style],l=x-w/2,k=h/PH;c.save();
    if(style==='bold'){c.fillStyle='#fff';c.beginPath();c.roundRect(l,y,w,h,h/2);c.fill();if(G.t.catch>0){c.fillStyle='#c39bff';c.fillRect(l+h,y,w-h*2,h*.35)}}
    else{
      c.fillStyle='rgba(10,25,45,.22)';c.beginPath();c.roundRect(l+k*.3,y+k*.9,w,h,h/2);c.fill();
      const wd=style==='wool'?['#c98f62','#7a4a30']:['#b98055','#67402a'];c.beginPath();c.roundRect(l,y,w,h,h/2);c.fillStyle=lin(c,0,y,0,y+h,wd[0],mix(wd[0],wd[1],.55),wd[1]);c.fill();c.save();c.clip();
      c.strokeStyle='rgba(60,30,14,.35)';c.lineWidth=k*.22;for(let i=1;i<4;i++){c.beginPath();c.moveTo(l,y+h*i/4);c.bezierCurveTo(l+w*.3,y+h*i/4+k*.5*(i%2?1:-1),l+w*.6,y+h*i/4-k*.4,l+w,y+h*i/4);c.stroke()}
      c.fillStyle='rgba(255,236,205,.5)';c.fillRect(l,y,w,h*.15);
      c.fillStyle='#e9d5ac';for(const p of[.2,.8]){const X=l+w*p;for(let i=-1;i<=1;i++){c.beginPath();c.roundRect(X+i*k*.95-k*.4,y-k*.1,k*.8,h+k*.2,k*.3);c.fill()}}
      c.restore();c.strokeStyle='rgba(58,28,12,.8)';c.lineWidth=Math.max(1,k*.3);c.beginPath();c.roundRect(l,y,w,h,h/2);c.stroke();
      c.fillStyle='#ffffff';c.beginPath();c.roundRect(l+w*.32,y-k*.5,w*.36,k*1,k*.5);c.fill();
      if(G.t.catch>0){c.fillStyle='rgba(138,92,199,.95)';c.beginPath();c.roundRect(l+h*.4,y-k*.6,w-h*.8,k*1.2,k*.6);c.fill()}
    }
    if(G.t.beam>0){c.fillStyle=style==='bold'?'#ffd400':'#e0a81c';for(const s of[-1,1]){const X=x+s*(w/2-k*1.6);c.beginPath();c.roundRect(X-k*.75,y-k*1.7,k*1.5,k*2.6,k*.5);c.fill()}}
    c.restore();void S;
  }

  /* ---------- the view ---------- */
  function make(cv){
    let vw=0,vh=0,d=1,k=3,ox=0,oy=0,style='snow',fx=[],shake=0,frost=null,fkey='',bg=null,melts=[],open=0,labels=[],trail=new Map(),last=0;
    const X=x=>ox+x*k,Y=y=>oy+y*k;
    function resize(w,h){vw=w;vh=h;d=Math.min(2.5,window.devicePixelRatio||1);cv.style.width=w+'px';cv.style.height=h+'px';const a=Math.round(w*d),b=Math.round(h*d);if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}
      // always leave room under the field for a thumb, so it never covers the paddle
      const thumb=Math.max(76,Math.min(110,h*.15)),n=Math.max(1,Math.min(w*d/W,(h-thumb)*d/H));if(n!==k||!frost){k=n;fkey=''}ox=Math.round((w*d-W*k)/2);oy=Math.round(3*d)}
    const cellAt=(G,r,c)=>[(c+.5)*G.bw,G.top+(r+.5)*G.bh];
    function wipe(x,y,r,a=1){const c=frost.getContext('2d'),f=frost.width/W;c.globalCompositeOperation='destination-out';const g=c.createRadialGradient(x*f,y*f,0,x*f,y*f,r*f);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(.55,`rgba(0,0,0,${a*.8})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect((x-r)*f,(y-r)*f,r*2*f,r*2*f);c.globalCompositeOperation='source-over'}
    // each brick keeps two patches of the scene covered: the one behind it, and one lower down
    const patches=(G,r,c)=>{const[x,y]=cellAt(G,r,c),n=Math.max(6,G.b.length);return[[x,y,12],[W-x+Math.sin(r*3+c)*4,84+((r*5+c*3)%n)/n*74,16]]};
    function ready(G){
      const key=[k,style,G.id,G.mode,G.wall,G.scene,vw].join();if(key===fkey)return;fkey=key;const w=Math.round(W*k),h=Math.round(H*k);
      bg=scene(G.scene%6,w,h,style);frost=frostSheet(Math.round(w/2),Math.round(h/2),style,G.scene*31+G.wall);melts=[];open=0;fx=[];labels=[];
      if(G.start&&G.mode!=='volley'&&G.mode!=='avalanche')G.start.forEach((row,r)=>row.forEach((on,c)=>{if(on&&!(G.b[r]&&G.b[r][c]))for(const[x,y,z]of patches(G,r,c))wipe(x,y,z)}));
      else if(G.mode==='avalanche'||G.mode==='volley'){const n=Math.min(40,G.bricks);for(let i=0;i<n;i++)wipe((i*37)%100,30+(i*53)%130,14,.5)}
    }
    function event(G,e){
      if(!frost)return;const q=Math.random;
      if(e.t==='break'){const col=e.k==='gift'?'#e2473f':e.k==='ember'?'#ff9a3a':STYLES[style].c[e.col%6];const n=fx.length>160?3:e.how==='burst'?5:8;for(let i=0;i<n;i++)fx.push({k:'shard',x:e.x+(q()-.5)*G.bw*.8,y:e.y+(q()-.5)*G.bh*.7,vx:(q()-.5)*46,vy:-q()*34-4,g:92,a:q()*6,w:(q()-.5)*14,s:.7+q()*1.3,t:0,l:.55+q()*.35,c:q()<.35?'#ffffff':col});
        fx.push({k:'flash',x:e.x,y:e.y,w:G.bw,h:G.bh,t:0,l:.16});
        if(G.mode==='avalanche'||G.mode==='volley'){melts.push([e.x,e.y,12,0,.5]);if(q()<.5)melts.push([q()*100,85+q()*70,13,0,.45])}else for(const[x,y,z]of patches(G,e.r,e.c))melts.push([x,y,z,0,1]);
        if(e.run>=6&&e.run%3===0&&G.mode!=='volley')label(e.x,e.y,e.run+' in a row',1)}
      else if(e.t==='crack')for(let i=0;i<4;i++)fx.push({k:'shard',x:e.x+(q()-.5)*G.bw*.6,y:e.y,vx:(q()-.5)*30,vy:-q()*20,g:90,a:q()*6,w:8,s:.6+q()*.5,t:0,l:.4,c:'#ffffff'});
      else if(e.t==='stone')for(let i=0;i<3;i++)fx.push({k:'dot',x:e.x+(q()-.5)*8,y:e.y,vx:(q()-.5)*24,vy:-q()*18,g:60,s:.45,t:0,l:.3,c:'#ffffff'});
      else if(e.t==='burst'){fx.push({k:'ring',x:e.x,y:e.y,s:16,t:0,l:.4});shake=Math.min(1,shake+.5);for(let i=0;i<12;i++){const a=q()*TAU,v=20+q()*40;fx.push({k:'dot',x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:20,s:.5+q()*.7,t:0,l:.5,c:q()<.5?'#ffd24a':'#ff7a2a'})}}
      else if(e.t==='pad'||e.t==='net')for(let i=0;i<4;i++)fx.push({k:'dot',x:e.x,y:e.t==='net'?157:PY,vx:(q()-.5)*26,vy:-q()*20,g:60,s:.5,t:0,l:.32,c:'#ffffff'});
      else if(e.t==='take')label(Math.max(16,Math.min(84,e.x)),PY-9,TOKENS[e.k][1],1.2,TOKENS[e.k][0]);
      else if(e.t==='life')label(50,PY-16,'Extra spark',1.4,TOKENS.life[0]);
      else if(e.t==='orb'){fx.push({k:'ring',x:e.x,y:e.y,s:7,t:0,l:.35});label(e.x,e.y-4,'+1',.8)}
      else if(e.t==='sweep')label(50,70,G.mode==='volley'?'All clear':'All clear  +500',1.6);
      else if(e.t==='clear'){open=.01;const cs=['#ffffff','#ffd9e6','#ffe27a','#c9f0b0'];for(let i=0;i<70;i++)fx.push({k:'petal',x:q()*W,y:-5-q()*70,vx:(q()-.5)*10,vy:34+q()*26,g:0,a:q()*6,w:(q()-.5)*5,s:1+q()*1.2,t:0,l:3.4,c:cs[i%4]})}
      else if(e.t==='lost'){shake=.6}
    }
    const label=(x,y,text,l,col)=>{if(labels.length>3)labels.shift();labels.push({x,y,text,t:0,l,col})};
    function text(c,s,x,y,size,col,halo,al='center'){c.font=`700 ${size}px Outfit,system-ui,sans-serif`;c.textAlign=al;c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=halo;c.lineWidth=size*.26;c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)}
    function frame(G,t){
      const c=cv.getContext('2d'),S=STYLES[style],dt=last?Math.min(.05,t-last):0;last=t;ready(G);
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
      const calm=make.calm,sx=shake>0&&!calm?Math.sin(t*70)*shake*k*.7:0;shake=Math.max(0,shake-dt*3);if(sx)c.translate(sx,0);
      const w=W*k,h=H*k,rad=k*3;
      c.save();c.beginPath();c.roundRect(ox-k*.6,oy-k*.6,w+k*1.2,h+k*1.2,rad*1.15);c.fillStyle=S.frame;c.fill();c.strokeStyle=S.frame2;c.lineWidth=Math.max(1,k*.3);c.stroke();c.beginPath();c.roundRect(ox,oy,w,h,rad);c.clip();
      c.drawImage(bg,ox,oy);
      for(let i=melts.length-1;i>=0;i--){const m=melts[i];m[3]+=dt/.5;const u=Math.min(1,m[3]);wipe(m[0],m[1],m[2]*(.35+.65*u),m[4]*(u<1?.35:1));if(u>=1)melts.splice(i,1)}
      if(open>0)open=Math.min(1,open+dt/1.1);if(open<1){c.globalAlpha=1-open;c.imageSmoothingQuality='medium';c.drawImage(frost,ox,oy,w,h);c.globalAlpha=1}
      if(G.mode==='avalanche'){const y=Y(SM.AV_LINE);c.strokeStyle=S.line;c.globalAlpha=G.near?.65+.35*Math.sin(t*8):.4;c.lineWidth=k*.7;c.setLineDash([k*3,k*2]);c.beginPath();c.moveTo(ox,y);c.lineTo(ox+w,y);c.stroke();c.setLineDash([]);c.globalAlpha=1}
      // bricks
      const bw=Math.round(G.bw*k),bh=Math.round(G.bh*k),vol=G.mode==='volley',pulse=.5+.5*Math.sin(t*4);
      if(style!=='bold'){c.fillStyle='rgba(20,45,75,.16)';for(let r=0;r<G.b.length;r++){const y=Y(SM.cellY(G,r))+k*.8;for(let q=0;q<G.cols;q++)if(G.b[r][q]&&G.b[r][q].k!=='orb')c.fillRect(X(SM.cellX(G,r,q))+k*.6,y,bw-k*.4,bh)}}
      for(let r=0;r<G.b.length;r++){const y=Math.round(Y(SM.cellY(G,r)));if(y>oy+h)continue;for(let q=0;q<G.cols;q++){const b=G.b[r][q];if(!b)continue;const x=Math.round(X(SM.cellX(G,r,q)));
        if(b.k==='orb'){const R=k*(3.1+.25*pulse);c.fillStyle='#fff';ell(c,x+bw/2,y+bh/2,R,R);c.fillStyle='#2f8f6b';ell(c,x+bw/2,y+bh/2,R*.82,R*.82);c.fillStyle='#fff';const z=R*.95;c.fillRect(x+bw/2-z/2,y+bh/2-z*.13,z,z*.26);c.fillRect(x+bw/2-z*.13,y+bh/2-z/2,z*.26,z);continue}
        c.drawImage(sprite(bw,bh,vol?{k:b.k,c:b.c,hp:1,max:1}:b,style,(r*3+q*5)%4),x,y);
        if(b.k==='ember'&&style!=='bold'){c.globalAlpha=.32*pulse;const g=c.createRadialGradient(x+bw/2,y+bh/2,0,x+bw/2,y+bh/2,bw*.6);g.addColorStop(0,'#ffd36b');g.addColorStop(1,'rgba(255,120,30,0)');c.fillStyle=g;c.fillRect(x-bw*.1,y-bh*.3,bw*1.2,bh*1.6);c.globalAlpha=1}
        if(vol&&b.hp){const s=String(b.hp),z=bh*(s.length>2?.42:.52);text(c,s,x+bw/2,y+bh*.53,z,style==='bold'?'#fff':'#10283c',style==='bold'?'#000':'rgba(255,255,255,.92)')}}}
      // the floor
      if(vol){c.fillStyle=S.light?'rgba(255,255,255,.92)':style==='bold'?'#333':'#c9dcf2';c.fillRect(ox,Y(SM.VFLOOR),w,k*9)}
      else if(G.mode==='calm'||G.t.net>0){const a=G.mode==='calm'?1:Math.min(1,G.t.net/2);c.globalAlpha=a<1?.45+.4*Math.sin(t*9):1;c.fillStyle=style==='bold'?'#fff':'#ffffff';c.beginPath();c.moveTo(ox,Y(160));for(let i=0;i<10;i++)c.quadraticCurveTo(X(i*10+5),Y(156+(i%3)*.5),X(i*10+10),Y(158));c.lineTo(X(100),Y(161));c.lineTo(ox,Y(161));c.fill();c.strokeStyle=S.frame2;c.lineWidth=k*.4;c.beginPath();c.moveTo(ox,Y(158));for(let i=0;i<10;i++)c.quadraticCurveTo(X(i*10+5),Y(156+(i%3)*.5),X(i*10+10),Y(158));c.stroke();c.globalAlpha=1}
      // beams, gifts
      for(const b of G.beams){c.fillStyle='rgba(150,80,0,.55)';c.beginPath();c.roundRect(X(b.x)-k*.75,Y(b.y)-k*.3,k*1.5,k*5.6,k*.7);c.fill();c.fillStyle='#ffe066';c.beginPath();c.roundRect(X(b.x)-k*.45,Y(b.y),k*.9,k*5,k*.45);c.fill()}
      for(const q of G.drops){c.fillStyle='rgba(10,25,45,.25)';ell(c,X(q.x)+k*.3,Y(q.y)+k*.6,k*3.7,k*3.7);token(c,X(q.x),Y(q.y),k*3.7,q.k)}
      if(!vol)paddle(c,X(G.px),Y(PY),G.pw*k,PH*k,G,style);
      // aiming
      if(vol){const ax=X(G.vphase==='fly'&&G.nlx>=0?G.nlx:G.lx),ay=Y(SM.VFLOOR-1.5);
        if(G.vphase==='aim'&&G.aiming){const p=SM.vPath(G);p.forEach(([x,y],i)=>{const z=k*Math.max(.45,.95-i*.012);c.fillStyle='rgba(120,34,0,.55)';ell(c,X(x),Y(y),z*1.35,z*1.35);c.fillStyle='#ffb23e';ell(c,X(x),Y(y),z,z)})}
        if(G.vphase!=='fly'||G.nlx>=0||G.shoot)spark(c,G.vphase==='fly'&&G.nlx<0?X(G.lx):ax,ay,k*1.7,false,style);
        const left=G.vphase==='fly'?G.shoot:G.sparks;if(left)text(c,'×'+left,Math.max(ox+k*7,Math.min(ox+w-k*7,X(G.lx))),ay+k*6.1,k*4.6,style==='bold'?'#fff':'#7a2a06',style==='bold'?'#000':'rgba(255,255,255,.9)')}
      // sparks with a short tail
      const hot=G.t.heat>0,seen=new Set(),many=G.balls.length>12,R=vol?1.5:BR;
      for(const b of G.balls){if(!many){seen.add(b.id);let q=trail.get(b.id);if(!q)trail.set(b.id,q=[]);if(b.on!=null)q.length=0;q.push([b.x,b.y]);if(q.length>9)q.shift();if(style!=='bold'&&q.length>2&&!calm)for(let i=0;i<q.length-1;i++){c.globalAlpha=(i+1)/q.length*.42;c.fillStyle=hot?'#ff5a1e':'#ffa02e';const z=k*R*(i+1)/q.length;ell(c,X(q[i][0]),Y(q[i][1]),z,z)}c.globalAlpha=1}
        if(many){c.fillStyle='rgba(120,34,0,.75)';ell(c,X(b.x),Y(b.y),k*R*1.2,k*R*1.2);c.fillStyle=style==='bold'?'#fff':'#ffb52e';ell(c,X(b.x),Y(b.y),k*R*.9,k*R*.9)}else spark(c,X(b.x),Y(b.y),k*R,hot,style)}
      if(trail.size>seen.size)for(const id of trail.keys())if(!seen.has(id))trail.delete(id);
      // effects
      for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.t+=dt;if(f.t>=f.l){fx.splice(i,1);continue}const u=f.t/f.l;
        if(f.k==='flash'){c.globalAlpha=.7*(1-u);c.fillStyle='#fff';c.fillRect(X(f.x-f.w/2),Y(f.y-f.h/2),f.w*k,f.h*k)}
        else if(f.k==='ring'){c.globalAlpha=1-u;c.strokeStyle='#ffb02e';c.lineWidth=k*(2.4-2*u);c.beginPath();c.arc(X(f.x),Y(f.y),k*f.s*(.3+.7*u),0,TAU);c.stroke()}
        else{f.vy+=f.g*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;c.globalAlpha=f.k==='petal'?Math.min(1,(1-u)*3):1-u*u;c.fillStyle=f.c;if(f.k==='dot')ell(c,X(f.x),Y(f.y),f.s*k,f.s*k);else{f.a+=f.w*dt;c.save();c.translate(X(f.x)+(f.k==='petal'?Math.sin(f.t*2+f.a)*k*2:0),Y(f.y));c.rotate(f.a);if(f.k==='petal')ell(c,0,0,f.s*k,f.s*k*.55);else{const z=f.s*k;c.beginPath();c.moveTo(-z,z*.6);c.lineTo(z*.2,-z);c.lineTo(z,z*.5);c.fill();c.strokeStyle='rgba(20,50,90,.35)';c.lineWidth=k*.15;c.stroke()}c.restore()}}
        c.globalAlpha=1}
      for(let i=labels.length-1;i>=0;i--){const l=labels[i];l.t+=dt;if(l.t>=l.l){labels.splice(i,1);continue}const u=l.t/l.l;c.globalAlpha=Math.min(1,(1-u)*2.5);const z=k*5;c.font=`700 ${z}px Outfit,system-ui,sans-serif`;const m=c.measureText(l.text).width/2+k*2;text(c,l.text,Math.max(ox+m,Math.min(ox+w-m,X(l.x))),Y(l.y-u*7),z,style==='bold'?'#fff':l.col||S.text,S.halo);c.globalAlpha=1}
      c.restore();
    }
    return{resize,frame,event,setStyle(s){style=s;fkey='';sprites=new Map();sceneCache.k=''},clearFx(){fx=[];labels=[];melts=[];trail.clear();shake=0;open=0;fkey=''},geom:()=>({k:k/d,x:ox/d,y:oy/d}),toField:(px,py)=>[(px*d-ox)/k,(py*d-oy)/k]};
  }
  make.calm=false;
  return{STYLES,SCENES,TOKENS,make,fit,scene,frostSheet,sprite,paintBrick,token,spark,paddle,seedRnd,canvas,mix,ell,flower};
})();
