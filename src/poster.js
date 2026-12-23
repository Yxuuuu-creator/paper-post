async function keepsake(model){
 const s=copy(model),images=new Map();
 await Promise.all([...new Set([s.bg,s.corner,...s.items.map(p=>p.id)])].map(async k=>{
  const image=new Image();image.src=assets[k]||k;
  await image.decode();images.set(k,image)
 }));
 await document.fonts.ready;
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
 const inkFont={MaShan:'毛笔',LongCang:'手写',LXGWWenKai:'信笺'}[s.font];
 const type=size=>size+'px '+inkFont+',KaiTi,serif';
 const lines=[];
 const size=s.size*.86;
 g.font=type(size);
 const chars=v=>typeof Intl.Segmenter!=='undefined'?[...new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(v)].map(seg=>seg.segment):Array.from(v);
 for(const row of s.message.replace(/\n{3,}/g,'\n\n').split('\n')){
  let text='';
  for(const char of chars(row)){
   if(g.measureText(text+char).width>638){lines.push(text);text=''}
   text+=char
  }
  lines.push(text)
 }
 const heading=s.to?'亲爱的'+s.to+'：':'',name=s.from?'—— '+s.from:'';
 const leading=size*1.5,wordH=(heading?49:0)+lines.length*leading+(name?49:0);
 const h=666+Math.max(140,wordH)+135;
 canvas.width=1800;canvas.height=Math.ceil(h*2);g.scale(2,2);
 function box(x,y,w,height,r,fill){
  g.fillStyle=fill;g.beginPath();g.roundRect(x,y,w,height,r);g.fill()
 }
 const fabric=document.createElement('div');pageTheme(fabric,s.theme);document.body.append(fabric);
 const take=key=>getComputedStyle(fabric).getPropertyValue('--'+key);
 g.fillStyle=take('cloth');g.fillRect(0,0,900,h);g.fillStyle=take('check');
 for(let x=0;x<900;x+=42)g.fillRect(x,0,21,h);
 for(let y=0;y<h;y+=42)g.fillRect(0,y,900,21);
 const edge=take('binding');fabric.remove()
 g.save();g.shadowColor='#55362246';g.shadowOffsetY=17;g.shadowBlur=42;
 box(45,43,810,h-86,19,edge);g.restore();
 box(50,46,800,h-96,16,'#fffdf7');
 g.save();
 g.beginPath();g.roundRect(50,46,800,489,[16,16,0,0]);g.clip();
 const bg=images.get(s.bg),z=Math.max(800/bg.width,489/bg.height);
 if(!s.bg.startsWith("data:"))g.drawImage(bg,50,46,800,489);
 else g.drawImage(bg,450-bg.width*z/2,290-bg.height*z/2,bg.width*z,bg.height*z);
 g.restore();
 const tint=g.createLinearGradient(0,520,0,596);tint.addColorStop(0,'#74522926');tint.addColorStop(1,'#fff7ed00');
 g.fillStyle=tint;g.fillRect(50,521,800,85);
 g.save();g.setLineDash([7,7]);g.strokeStyle='#c59883ac';g.lineWidth=1.45;g.beginPath();g.roundRect(67,64,766,h-132,10);g.stroke();g.restore();
 g.save();g.translate(450,s.bg==="b0"?177:128);g.rotate(-.025);
 g.textBaseline='middle';g.textAlign='center';g.fillStyle=s.hue;
 g.font='600 72px Brush,毛笔,KaiTi,serif';g.shadowColor='#fff7e6bb';g.shadowOffsetY=4;
 g.strokeStyle="#fffdf7cc";g.lineWidth=5;g.strokeText(s.title,0,0,691);g.fillText(s.title,0,0,691);g.restore();
 g.save();g.beginPath();g.roundRect(50,46,800,h-96,16);g.clip();
 for(const t of s.items){
  if(surfaceOf(t)==='pop')continue;
  placeOnPage(t);
  const w=t.h*t.r,top=t.mode==='wall'?46+t.top:535+t.top*(h-585)/490;
  g.save();g.translate(50+t.left,top);g.rotate(t.a*Math.PI/180);
  g.drawImage(images.get(t.id),-w/2,-t.h/2,w,t.h);g.restore()
 }
 for(const t of s.items){
  if(surfaceOf(t)!=='pop')continue;
  const f=.91/(1-t.z*.951/2370),x=450+t.x*f,y=520+(t.z*.309-t.y)*f,w=t.h*t.r;
  g.save();g.translate(x,y);
  if(!t.y){
   g.save();g.scale(1,.12);
   const shadow=g.createRadialGradient(0,0,0,0,0,w*.49);
   shadow.addColorStop(0,'#643f2560');shadow.addColorStop(1,'#321b0600');
   g.fillStyle=shadow;g.fillRect(-w/2,-w/2,w,w);g.restore()
  }
  g.restore()
 }
 const models=document.createElement('canvas');models.width=1800;models.height=1800;
 miniatures.render(models,s.items,s.items.map(t=>images.get(t.id)),{x:0,y:0,scale:1.82,tilt:-18,yaw:0,p:1});
 g.shadowColor='#45291049';g.shadowBlur=10;g.shadowOffsetY=9;g.shadowOffsetX=6;
 g.drawImage(models,0,70,900,900);g.restore();
 let y=666+(Math.max(140,wordH)-wordH)/2;
 g.fillStyle=s.ink;g.textBaseline='middle';g.font=type(28);
 if(heading){g.fillText(heading,123,y+20,630);y+=49}
 g.font=type(size);g.textAlign='center';
 for(const line of lines){g.fillText(line,450,y+leading*.5,652);y+=leading}
 if(name){g.font=type(28);g.textAlign='right';g.fillText(name,770,y+25,605)}
 g.fillStyle='#ca7c72';g.font='42px serif';g.textAlign='right';g.fillText('♥',800,h-106);
 const grain=new Image();grain.src=assets.paper;await grain.decode();
 g.globalCompositeOperation='multiply';g.globalAlpha=.055;g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,900,h);
 const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
 if(!png)throw Error('Image unavailable');
 return new File([png],'纸间邮局·'+styles[s.theme][0]+'.png',{type:'image/png'})
}
