// Everything the recipient needs lives in this function, the common CSS and the selected assets.
function paperStudio(bank,icon){
 const pic=k=>k?.startsWith('data:image/')?k:bank[k]||'';
 const escape=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
 const img=(k,cls='')=>`<img class="${cls}" draggable="false" src="${pic(k)}" alt="">`;
 const cap=(x,a,b)=>Math.min(b,Math.max(a,x));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const byName={LXGWWenKai:'信笺',MaShan:'毛笔',LongCang:'手写',Caveat:'Brush'};
 let fonts=document.createElement('style');
 fonts.textContent=Object.entries(byName).filter(([name])=>bank[name]).map(([name,family])=>`@font-face{font-family:"${family}";src:url('${bank[name]}');${name==='Caveat'?'font-weight:400 700':''};font-display:swap}`).join('');
 document.head.append(fonts);
 document.documentElement.style.setProperty('--paper','url('+bank.paper+')');
 function envelope(s,small=false){
  const env=s.env,photo=env.startsWith('data:');
  const paper=photo?'#e3c399':env;
  const detail=s.seal==='wax'?'<span class="wax">♥</span>':img(s.seal,'seal-art');
  return `<div class="mail ${photo?'photo':''}" style="--env:${paper};--print:${photo?'url('+env+')':'none'}">
   <div class="envback"></div>
   <div class="flap">
    <div class="flap-out"><svg class="sewn" viewBox="0 0 840 548"><path d="M0 -7 398 282Q420 298 442 282L840 -7"/></svg></div>
    <div class="flap-in"><svg class="sewn" viewBox="0 0 840 548"><path d="M0 -8 398 282Q420 298 442 282L840 -8 M20 4H820"/></svg></div>
    <div class="seal">${detail}</div>
   </div>
   ${small?'':'<div class="tucked">'+img(s.cover,s.cover.startsWith('data:')?'':'printed')+'</div>'}
   <div class="side l"></div><div class="side r"></div><div class="pocket">
    <svg class="sewn" viewBox="0 0 840 548"><path d="M-5 566 420 230 845 566 M22 528h796"/></svg>
   </div>
   ${small||photo?'':img(s.corner,'env-mark')}
   <div class="hinge"></div>
   ${small?'':`<div class="address">To &nbsp; ${escape(s.to||'特别的你')}</div>`}
  </div>`
 }
 const sparks='<svg viewBox="0 0 80 80" fill="#d8ad65"><path d="M37 14Q40 38 52 40Q40 43 37 63Q34 43 21 40Q34 37 37 14M15 14Q16 23 23 24Q16 26 15 34Q14 26 7 24Q14 23 15 14"/></svg>';
 const surfaceOf=t=>t.mode==='wall'||t.mode==='base'?t.mode:'pop';
 function placeOnPage(t){
  const radiusX=t.h*t.r/2,radiusY=t.h/2;
  const a=t.a*Math.PI/180,c=Math.abs(Math.cos(a)),d=Math.abs(Math.sin(a));
  const u=Math.min(398,radiusX*c+radiusY*d+6),v=Math.min(244,radiusY*c+radiusX*d+6);
  t.left=cap(t.left??(400+t.x),u,800-u);t.top=cap(t.top??(t.mode==='base'?150:260),v,490-v)
 }
 function pageTheme(target,index){
  target.dataset.fabric=['sage','blue','pink','sky','peach','violet','sage','violet'][index]||'sage'
 }
 const charm='<svg viewBox="0 0 80 70" stroke="#ce5143" stroke-width="4" fill="#ed7763" stroke-linecap="round"><path d="M37 57C-18 16 28-2 35 27 50-5 91 18 37 57Z"/><path d="m61 47 10-3M58 55l7 6"/></svg>';
 function message(s){
  return `<div class="note-content" style="color:${s.ink};font-family:${byName[s.font]},Kaiti,STKaiti,serif">
  ${s.to?`<div class="dear">亲爱的${escape(s.to)}：</div>`:''}
  <div class="words">${escape(s.message)}</div>
  ${s.from?`<div class="sign">—— ${escape(s.from)}</div>`:''}</div>`
 }
 function fit(root,s){
  const area=root.querySelector('.note-content'), title=root.querySelector('.headline b');
  if(!area)return;
  const text=area.querySelector('.words');
  let size=Number(s.size);
  area.style.fontSize=size+'px';
  text.style.webkitLineClamp='unset';
  while(size>15&&(area.offsetHeight>153||text.scrollWidth>text.clientWidth)){
   size--; area.style.fontSize=size+'px';
  }
  if(area.offsetHeight>153)text.style.webkitLineClamp='4';
  let heading=/[^\x00-\x7F]/.test(s.title)?77:80;
  title.style.fontSize=heading+'px';
  while(title.offsetWidth>692&&heading>16)title.style.fontSize=(--heading)+'px';
 }
 const miniatures=volumeRenderer(makeFigure);
 function scene(root,s,view,handlers={}){
  const el=(cl)=>root.querySelector(cl);
  const read=!!handlers.recipient;
  const state={yaw:-9,pitch:27,zoom:1,panX:0,panY:0,p:view==='inside'?1:0,view};
  let factor=1,active=null,frame=0,alive=true;
  let stage=`<div class="stage" data-scene="${s.bg.startsWith('data:')?'own':s.bg}">
    <div class="sizer">
     <div class="parcel">${envelope(s)}</div>
     <div class="world">
      <div class="ground"></div>
      <div class="base-page sheet">
       <div class="stitch"></div>
       <span class="charm">${charm}</span>
       <div class="note" role="button" tabindex="0" aria-label="${read?'阅读祝福':'编辑祝福'}">${message(s)}</div>
      </div>
      <div class="lid">
       <div class="sheet front">${img(s.cover,'illustration'+(s.cover.startsWith('data:')?'':' printed'))}</div>
       <div class="sheet interior">
        ${img(s.bg,'illustration')}
        <div class="headline" style="color:${s.hue}">${s.title?sparks:''}<b>${escape(s.title)}</b>${s.title?sparks:''}</div>
        <div class="crease"></div>
       </div>
      </div>
      <div class="pieces"></div>
     </div>
    </div>
    <canvas class="sculptures" aria-hidden="true"></canvas>
   </div>`;
  root.innerHTML=stage;
  const world=el('.world'),sizer=el('.sizer'),lid=el('.lid'),pieces=el('.pieces'), parcel=el('.parcel'), note=el('.note');
  const canvas=el('.sculptures');
  let camera=null,images=[],resolution=1,originWidth=0,originHeight=0,raf=0;
  const render=()=>{
   if(!alive||!camera||canvas.hidden)return;
   miniatures.render(canvas,s.items,images,camera)
  };
  function schedule(){
   if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()})
  }
  const flats=new Map();
  function select(index){
   for(const [i,tag] of flats)tag.classList.toggle('selected',i===index);
   pieces.querySelectorAll('.paper-piece').forEach((p,i)=>p.classList.toggle('selected',i===index))
  }
  function move(i){
   const t=s.items[i],wrap=pieces.querySelector('[data-piece="'+i+'"]');
   if(!wrap)return;
   const h=t.h,w=h*t.r;
   if(surfaceOf(t)!=='pop'){
    placeOnPage(t);
    const tag=flats.get(i);
    Object.assign(tag.style,{left:t.left+'px',top:t.top+'px',width:w+'px',height:h+'px',transform:'translate(-50%,-50%) rotate('+t.a+'deg)'});
    return
   }
   wrap.style.transform=`translate3d(${t.x}px,${-t.y}px,${t.z}px)`;
   wrap.style.setProperty('--pw',w+'px');wrap.style.setProperty('--ph',h+'px');
   wrap.querySelector('.paper-piece').style.transform=`rotateZ(${t.a}deg) rotateY(${t.spin||0}deg)`;
   wrap.querySelector('.contact').style.opacity=t.y>10?0:.8;
   if(camera)schedule()
  }
  pieces.innerHTML=s.items.map((t,i)=>`<div class="piece-slot" data-piece="${i}"><div class="contact"></div><div class="raiser"><div class="paper-piece">${img(t.id)}</div></div></div>`).join('');
  images=Array.from(pieces.querySelectorAll('img'));
  miniatures.trim(s.items);
  images.forEach((im,i)=>{
   const t=s.items[i];
   if(surfaceOf(t)==='pop'){im.onload=schedule;return}
   const tag=document.createElement('div');
   tag.className='flat-sticker';tag.dataset.flat=i;
   im.closest('.piece-slot').hidden=true;
   tag.append(im);
   el(t.mode==='wall'?'.interior':'.base-page').append(tag);
   flats.set(i,tag)
  });
  s.items.forEach((_,i)=>move(i));
  select(handlers.selected);
  function pose(){
   const {yaw,pitch,zoom,p,view}=state,mail=view==='env',open=p>.98;
   const tilt=-90+p*(90-pitch),turn=yaw*p;
   const theta=turn*Math.PI/180;
   const x=-Math.sin(theta)*p*(314-156*Math.min(1,Math.abs(theta)));
   const y=-245+340*p-p*(Math.max(0,pitch-27)*2.15+Math.max(0,Math.abs(yaw)-14)*.54);
   let scale=factor;
   if(p>.5){
    const angle=tilt*Math.PI/180;
    for(const a of [-400,400])for(const [b,c] of [[0,0],[0,490],[-473,-127]]){
     const r=c*Math.cos(theta)-a*Math.sin(theta),persp=1-(r*Math.cos(angle)+b*Math.sin(angle))/2370;
     const X=a*Math.cos(theta)+c*Math.sin(theta)+x,Y=b*Math.cos(angle)-r*Math.sin(angle)+y;
     const limit=Y>0?.49+.036*cap((pitch-27)/16,0,1):.495;
     scale=Math.min(scale,originWidth*.479*persp/(Math.abs(X)+3),originHeight*limit*persp/(Math.abs(Y)+2))
    }
   }
   scale*=zoom;
   const dx=state.panX*originWidth,dy=state.panY*originHeight;
   camera={scale:scale*resolution,x,y,p,yaw:turn,tilt,dx:dx*resolution,dy:dy*resolution};
   canvas.hidden=mail||p<=.51;
   if(!canvas.hidden)schedule();
   sizer.style.transform=`translate(${dx}px,${dy}px) scale(${scale})`;
   parcel.style.display=mail?'block':'none';
   world.style.display=mail?'none':'block';
   parcel.style.transform=`rotateX(${(27-pitch)*.8}deg) rotateY(${yaw+9}deg) rotateZ(-4deg)`;
   world.style.transform=`translate3d(${x}px,${y}px,0) rotateX(${tilt}deg) rotateY(${turn}deg)`;
   lid.style.transform=`rotateX(${-90+105*p}deg)`;
   pieces.style.setProperty('--pop',(-90+96*p)+'deg');
   pieces.style.visibility=p<.53?'hidden':'visible';
   note.tabIndex=open&&!mail?0:-1;
   note.style.pointerEvents=open&&!mail?'auto':'none';
   pieces.style.pointerEvents=open?'':'none';
  }
  function resize(){
   let box=root.getBoundingClientRect();
   originWidth=box.width;originHeight=box.height;
   resolution=Math.min(miniatures.accelerated()?Math.max(1,Math.min(2,devicePixelRatio)):1,1900/Math.max(box.width,box.height));
   canvas.width=Math.round(box.width*resolution);canvas.height=Math.round(box.height*1.28*resolution);
   factor=Math.min(box.width/1090,box.height/(read?901:916));
   if(box.width<620)factor=Math.min(box.width/1050,box.height/882);
   pose();
  }
  function updateMessage(data){
   s=data;
   note.innerHTML=message(s);
   el('.headline').innerHTML=(s.title?sparks:'')+'<b>'+escape(s.title)+'</b>'+(s.title?sparks:'');
   el('.headline').style.color=s.hue;
   el('.address').innerHTML='To &nbsp; '+escape(s.to||'特别的你');
   fit(root,s);
  }
  const ro=new ResizeObserver(resize);ro.observe(root);resize();
  fit(root,s);document.fonts.ready.then(()=>{if(alive)fit(root,s)});
  function flip(to){
   cancelAnimationFrame(frame);
   let start=performance.now(),from=state.p;
   state.view=to?'inside':'cover';
   return new Promise(done=>{
    function tick(now){
     if(!alive)return;
     const t=cap((now-start)/(reduced?1:1100),0,1);
     state.p=from+(to-from)*(.5-Math.cos(Math.PI*t)*.5);
     pose();
     if(t<1)frame=requestAnimationFrame(tick);
     else{fit(root,s);done()}
    }
    frame=requestAnimationFrame(tick)
   })
  }
  // Intersect a screen ray with the chosen sheet, even when the book is tilted.
  function sheetPoint(pointer,mode){
   const box=root.getBoundingClientRect(),f=camera.scale/resolution;
   const inv=new DOMMatrix().translate(camera.x,camera.y,0)
    .rotateAxisAngle(1,0,0,camera.tilt).rotateAxisAngle(0,1,0,camera.yaw)
    .rotateAxisAngle(1,0,0,mode==='base'?90:15).inverse();
   const a=inv.transformPoint(new DOMPoint(0,0,2370));
   const b=inv.transformPoint(new DOMPoint((pointer.clientX-box.left-box.width/2-camera.dx/resolution)/f,(pointer.clientY-box.top-box.height/2-camera.dy/resolution)/f,0));
   const k=a.z/(a.z-b.z);
   return [a.x+k*(b.x-a.x)+400,a.y+k*(b.y-a.y)+(mode==='wall'?490:0)]
  }
  function setScale(value,pointer){
   const from=state.zoom,to=cap(Math.round(value*1000)/1000,.6,1.6);
   const box=root.getBoundingClientRect();
   function shift(current,focus){
    if(to<=1)return 0;
    if(to<from)return current*(to-1)/(from-1);
    const ratio=to/Math.max(1,from);
    return current*ratio+(1-ratio)*cap(focus,-.5,.5)
   }
   state.panX=shift(state.panX,pointer?(pointer.clientX-box.left)/box.width-.5:0);
   state.panY=shift(state.panY,pointer?(pointer.clientY-box.top)/box.height-.5:0);
   state.zoom=to;pose()
  }
  function wheel(e){
   if(e.ctrlKey||e.metaKey||e.target.closest('dialog')||active||handlers.busy?.()||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
   e.preventDefault();
   const pixels=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?120:1);
   const step=cap(pixels/100,-1,1)*.1;
   (handlers.zoom||setScale)(state.zoom-step,e)
  }
  const wheelArea=root.parentElement;
  wheelArea.addEventListener('wheel',wheel,{passive:false});
  function aim(pointer){
   if(pointer.button!==0||active||handlers.busy?.())return;
   const rect=canvas.getBoundingClientRect();
   const point=[(pointer.clientX-rect.left)/rect.width,(pointer.clientY-rect.top)/rect.height];
   const editable=!read&&state.view==='inside'&&state.p>.97;
   let id=editable?miniatures.render(canvas,s.items,images,camera,point):-1;
   const tag=pointer.target.closest('.flat-sticker');
   if(editable&&id<0&&tag)id=Number(tag.dataset.flat);
   if(!(id>=0&&id<s.items.length))id=-1;
   active={id,start:pointer.clientX,top:pointer.clientY,yaw:state.yaw,pitch:state.pitch,pointer:pointer.pointerId,
    old:id>=0?{...s.items[id]}:null,drag:false,note:!!pointer.target.closest('.note')};
   if(flats.has(id))active.anchor=sheetPoint(pointer,s.items[id].mode);
   if(id>=0){select(id);handlers.select?.(id)}
   root.setPointerCapture(pointer.pointerId);
  }
  function drag(e){
   if(!active||active.pointer!==e.pointerId)return;
   const a=active, dx=e.clientX-a.start, dy=e.clientY-a.top;
   if(!a.drag&&Math.hypot(dx,dy)<4)return;
   if(!a.drag&&a.id>=0)handlers.beforeMove?.();
   a.drag=true;
   if(a.anchor){
    const t=s.items[a.id],pos=sheetPoint(e,t.mode);
    t.left=a.old.left+pos[0]-a.anchor[0];t.top=a.old.top+pos[1]-a.anchor[1];
    move(a.id)
   }else if(a.id>=0){
    const t=s.items[a.id],ratio=camera.scale/resolution, yaw=state.yaw*Math.PI/180;
    const x=dx/ratio/Math.cos(yaw);
    t.x=cap(a.old.x+x,-370,370);
    const y=(dy/ratio+Math.sin(yaw)*x*Math.sin(state.pitch*Math.PI/180));
    const distance=a.old.y-y/Math.cos(state.pitch*Math.PI/180);
    t.y=cap(distance,0,Math.max(0,500-t.h));
    t.z=cap(a.old.z-Math.min(0,distance)*1.6,18,425);
    move(a.id);handlers.moving?.(a.id);
   }else if(state.view!=='cover'){
    state.yaw=cap(a.yaw+dx*.18,-62,62);state.pitch=cap(a.pitch+dy*.13,10,56);pose();
   }
  }
  function end(e){
   if(!active||active.pointer!==e.pointerId)return;
   const a=active;active=null;
   if(a.drag&&a.id>=0)handlers.moved?.();
   if(!a.drag&&a.id<0&&e.type==='pointerup'){
    if(a.note)handlers.note?.();
    else handlers.tap?.()
   }
  }
  root.onpointerdown=aim;root.onpointermove=drag;root.onpointerup=end;root.onpointercancel=end;root.onlostpointercapture=end;
  note.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();handlers.note?.()}};
  // The seal is bonded to the outer face. Both sides share the physical top hinge.
  const flap=el('.flap'),tucked=el('.tucked'),fold=el('.hinge'),mail=el('.mail');
  function envelopeAt(t,exit){
   const u=(start,end)=>cap((t-start)/(end-start),0,1);
   const ease=(a,b)=>.5-.5*Math.cos(Math.PI*u(a,b));
   const lift=ease(0,.43),pull=ease(.385,.795),land=ease(.79,1),leave=ease(.75,1);
   const turn=ease(.09,.45);
   const angle=179*turn+4*Math.sin(Math.PI*2*u(.45,.57))*(1-u(.45,.57));
   flap.style.transform='rotateX('+angle+'deg)';
   flap.style.zIndex=angle<=90?5:1;
   flap.style.setProperty('--cast',(5+24*Math.sin(turn*Math.PI))+'px');
   fold.style.opacity=turn*.65;
   const sc=1-.21*lift+.21*land;
   const dy=102*lift+200*pull+exit*leave;
   const spin=-4+3*lift+1*pull;
   const press=Math.sin(Math.PI*u(0,.15));
   mail.style.transform=`translateY(${dy}px) rotate(${spin+4}deg) scale(${sc-.022*press})`;
   const centerY=102*lift-252*pull+150*land;
   tucked.style.transform=`translateY(${(centerY-dy)/sc}px) rotate(${-2.6*Math.sin(pull*Math.PI)}deg)`;
   tucked.style.zIndex=pull>.97?6:2;
  }
  function unpack(){
   Object.assign(state,{pitch:27,yaw:-9,zoom:1,panX:0,panY:0});pose();
   const start=performance.now(),exit=window.innerHeight/Math.max(.04,factor)+850;
   return new Promise(done=>{
    function step(now){
     if(!alive)return;
     const u=cap((now-start)/(reduced?1:2370),0,1);
     envelopeAt(u,exit);
     if(u<1)frame=requestAnimationFrame(step);
     else{state.view='cover';pose();envelopeAt(0,exit);fit(root,s);done()}
    }
    frame=requestAnimationFrame(step)
   })
  }
  return {state,pose,setScale,select,move,updateMessage,flip,parcel,world,unpack,
   destroy(){wheelArea.removeEventListener('wheel',wheel);alive=false;cancelAnimationFrame(frame);cancelAnimationFrame(raf);ro.disconnect();
   root.onpointerdown=root.onpointermove=root.onpointerup=root.onpointercancel=root.onlostpointercapture=null}}
 }
 let ctx;
 function chime(chord){
  try{
   ctx ||=new AudioContext();
   ctx.resume();
   chord.forEach((freq,i)=>{
    const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.145;
    o.frequency.value=freq;o.type='sine';o.connect(g);g.connect(ctx.destination);
    g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.09,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+1.38);
    o.start(t);o.stop(t+1.4)
   })
  }catch{}
 }
 function viewGift(container,s,exit){
  container.className='viewer';container.hidden=false;
  pageTheme(container,s.theme);
  container.innerHTML=`<div class="drift" aria-hidden="true"></div><div class="gift-top">
  ${exit?'<button class="btn back">'+icon('close',18)+' 返回编辑</button>':''}
  <button class="btn sound" title="开关音效" aria-label="开关音效">${icon('music')}</button></div>
  <div class="gift-stage"></div><div class="gift-buttons"><button class="btn red unwrap"></button><button class="btn again" hidden>${icon('replay')}重新拆信</button></div>
  <dialog class="reading"><button aria-label="关闭">${icon('close')}</button><h2>${escape(s.title)}</h2>${message(s)}${img(s.corner)}</dialog>`;
  const q=k=>container.querySelector(k),b=q('.unwrap'),again=q('.again'),sound=q('.sound'),reading=q('.reading');
  let phase=0,busy=false,music=true,live=true;
  const sceneRoot=q('.gift-stage');
  const card=scene(sceneRoot,s,'env',{recipient:true,busy:()=>busy,tap:()=>{if(phase<2)next()},note:()=>{if(phase===2)reading.showModal()}});
  
  const tone=notes=>{if(music)chime(notes)};
  if(!reduced)for(let i=0;i<34;i++){
   const f=document.createElement('span');
   f.style.cssText=`left:${Math.random()*100}%;animation-delay:${-Math.random()*14}s;animation-duration:${6+Math.random()*9}s;font-size:${11+Math.random()*14}px`;
   f.textContent=s.theme<2?'❄':'✦';q('.drift').append(f)
  }
  function label(){
   b.innerHTML=[icon('envelope')+' 拆开信封',icon('open')+' 打开贺卡',icon('card')+' 阅读祝福'][phase];
   b.disabled=busy;again.hidden=phase!==2;
   sceneRoot.style.cursor=phase===2?'grab':'pointer';
  }
  async function next(){
   if(busy)return;
   if(phase===2){reading.showModal();return}
   busy=true;label();
   if(phase===0){
    tone([659,880,988]);await card.unpack();if(!live)return;phase=1;
   }else{
    tone([523,659,784,1047,988,784,1175,1047]);await card.flip(1);phase=2;
   }
   busy=false;label()
  }
  label();b.onclick=next;
  again.onclick=()=>{
   Object.assign(card.state,{p:0,view:'env',yaw:-9,pitch:27,zoom:1,panX:0,panY:0});
   card.pose();phase=0;label()
  };
  sound.onclick=()=>{music=!music;sound.innerHTML=icon(music?'music':'mute');if(music)tone([784,988]);else ctx?.suspend()};
  reading.querySelector('button').onclick=()=>reading.close();
  reading.onclick=e=>{if(e.target===reading)reading.close()};
  function close(){
   live=false;card.destroy();document.removeEventListener('keydown',key);container.hidden=true;container.replaceChildren();exit?.()
  }
  function key(e){if(e.key==='Escape'&&exit&&!reading.open)close()}
  document.addEventListener('keydown',key);
  if(exit)q('.back').onclick=close;
  b.focus({preventScroll:true});
 }
 return {scene,viewGift,envelope,escape,img,cap,miniatures,pageTheme,placeOnPage,surfaceOf}
}
