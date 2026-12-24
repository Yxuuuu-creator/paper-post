const {img,escape:esc,cap,scene,viewGift,envelope,miniatures,pageTheme,placeOnPage,surfaceOf}=paperStudio(assets,icon);
const $=id=>document.getElementById(id);
const styles=[
 ['雪落圣诞','圣诞节','Merry Christmas','愿你平安喜乐，\n每一天都有小小的惊喜！','#a65450','holly',
 [['tree',0,80,326],['snow',-210,129,194],['deer',209,131,207],['gifts',-88,173,100],['holly',-271,172,86,0,-9,'base',85,318]]],
 ['冬夜小屋','圣诞节','Merry Christmas','把冬天的第一场雪，\n和我的想念一起寄给你。','#476789','cane',
 [['house',-66,90,285],['bear',187,164,193],['firs',-241,40,186,0,0,'wall',146,361],['cane',-245,185,97,0,-16,'base',85,318]]],
 ['草莓生日','生日','Happy Birthday','新的一岁，\n愿你许的愿望都开花！','#ae5a65','heart',
 [['cake',-15,130,267],['bunny',-231,125,198],['teddy',214,117,207],['heart',207,80,81,0,13,'wall',635,199],['parcel',-239,152,87,0,-12,'base',85,318]]],
 ['气球派对','生日','Happy Birthday','愿你一直有好奇心，\n也一直有做梦的勇气。','#496f92','parcel',
 [['balloons',-183,86,254,49,-9],['cloud',210,67,116,0,0,'wall',640,229],['teddy',10,122,262],['parcel',207,152,128],['star',-231,151,92,0,-13,'base',85,318]]],
 ['瑞狮迎春','新年','新年快乐','愿新岁有欢喜，\n所盼皆圆满，所行皆坦途。','#b55548','orange',
 [['lantern',-265,40,156,165,-7],['lion',-47,109,276],['cat',194,136,181],['orange',-228,141,108],['orange',-220,164,79,0,-12,'base',85,318]]],
 ['新年花火','新年','Happy New Year','又一起绕了太阳一圈，\n新的一年也请多多关照！','#795e89','star',
 [['star',-222,82,95,0,-13,'wall',152,201],['cat',0,89,281],['star',213,96,90,0,14,'base',85,318],['parcel',-200,132,142],['gifts',198,149,132]]],
 ['花束来信','日常','For You','路过花店，想起了你。\n好久不见，见字如面。','#a15c57','flower',
 [['flower',-225,66,151,0,-14,'wall',157,283],['bouquet',-72,73,295],['dog',151,136,203],['heart',-230,178,87,0,-13,'base',85,318]]],
 ['晚安星月','日常','Sweet Dreams','月亮替我跟你说晚安，\n祝你今夜有个甜甜的梦。','#715780','moon',
 [['star',220,42,104,0,12,'wall',654,184],['moon',5,85,292],['star',-210,61,92,0,-13,'base',85,318],['cloud',-204,127,117],['cloud',198,157,127]]]
];
const papers=[['奶油杏','#f1d9b9'],['草莓粉','#efc7c2'],['鼠尾草绿','#bdceb4'],['雾霾蓝','#bed5e1'],['薰衣草紫','#d3c8e5'],['暖阳黄','#f1d99f']];
const papersBG=['雪松拱窗','雪夜山谷','粉色彩旗','云朵晴空','红梅祥云','烟火之夜','春日花园','星河入梦'];
const sealList=['wax','holly','heart','star','flower','lantern','cane','bunny','moon','gifts'];
const names={tree:'圣诞树',snow:'雪人',deer:'小鹿',gifts:'礼物堆',house:'姜饼屋',bear:'北极熊',cane:'拐杖糖',holly:'冬青',firs:'雪松',cake:'蛋糕',bunny:'兔子',teddy:'小熊',balloons:'气球',lion:'醒狮',cat:'招财猫',orange:'橘子',lantern:'灯笼',bouquet:'花束',dog:'小狗',heart:'爱心',flower:'花朵',moon:'月亮',cloud:'云朵',star:'星星',parcel:'礼物盒',wax:'爱心火漆'};
function piece([id,x,z,h,y=0,a=0,mode='pop',left,top]){return {id,x,z,h,y,a,mode,left,top,r:ratios[id]||1}}
function theme(i){
 const [name,cat,title,message,hue,corner,items]=styles[i];
 return {paperEdition:1,theme:i,cover:'c'+i,bg:'b'+i,title,message,hue,corner,items:items.map(piece)}
}
function fresh(i=0){return {...theme(i),env:papers[0][1],seal:'wax',ink:'#604738',size:43,font:'LXGWWenKai',from:'',to:''}}
let s=fresh();
let addMode='pop';
let tab='cards',view='inside',filter='全部',picked=-1,board,focusKey='',changed=false;
const tabs=[['cards','card','卡面'],['mail','envelope','信封'],['text','pen','祝福'],['pieces','star','装饰'],['background','image','背景']];
const views=[['env','envelope','信封'],['cover','card','封面'],['inside','open','立体内页']];
const $p=$('panel'),historyBack=[],historyForward=[];
let db,noticeTimer;
function toast(text){
 $('notice').hidden=false;$('notice').textContent=text;
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,3100)
}
function saved(msg){$('saved').innerHTML=icon('save',18)+msg}
// Match complete stock layouts only. User-arranged cards keep their individual positions.
function restoreDraft(draft){
 if(draft.paperEdition)return draft;
 const previous=[
  [['tree',0,97,385],['snow',-243,119,246],['deer',236,134,250],['gifts',-117,193,106],['cane',116,186,122,0,9]],
  [['firs',-211,40,242],['house',18,84,342],['bear',227,148,236],['gifts',-199,172,127]],
  [['cake',0,117,325],['bunny',-245,106,246],['teddy',246,123,238],['parcel',-153,192,94],['heart',145,180,90]],
  [['balloons',-181,66,315,45,-9],['cloud',230,60,152,118],['teddy',10,123,300],['parcel',207,160,139],['star',-210,172,103]],
  [['lantern',-265,40,156,198,-7],['lion',-51,109,324],['cat',219,125,216],['orange',-260,151,142],['orange',78,184,120]],
  [['star',-232,82,124,120,-12],['cat',0,78,325],['star',210,96,146,155,14],['parcel',-218,132,160],['gifts',200,151,132]],
  [['flower',-248,66,222,0,-20],['bouquet',-36,58,358],['dog',203,126,221],['heart',-191,178,116,-1,-12]],
  [['star',238,42,103,234,14],['moon',8,65,365],['star',-208,61,134,124,-15],['cloud',-222,148,139],['cloud',208,175,168]]
 ];
 const hue=['#bc4437','#fff2c9','#bd4356','#386898','#ffdb8d','#ffeab4','#c45051','#fff3cb'];
 const paper=['#f1cea0','#f1b5b0','#afc4a6','#a7cde1','#c5b5de','#f2d583'].indexOf(draft.env);
 const bg=Number(draft.bg.slice(1));
 if(styles[bg]&&hue[bg]===draft.hue)draft.hue=styles[bg][4];
 if(paper>=0)draft.env=papers[paper][1];
 const original=previous[draft.theme]?.map(piece);
 const same=original&&original.length===draft.items.length&&original.every((t,i)=>{
  const saved=draft.items[i];
  return !saved.mine&&!saved.spin&&['id','x','z','y','a','h'].every(key=>saved[key]===t[key])
 });
 if(same)draft.items=theme(draft.theme).items;
 else{
  for(const t of draft.items)if(ratios[t.id])t.r=ratios[t.id];
  if(draft.items.length<32&&ratios[draft.corner])draft.items.push(piece([draft.corner,-265,180,85,0,-12,'base',85,318]))
 }
 draft.paperEdition=1;
 return draft
}
function openDraft(){
 try{
 const req=indexedDB.open('paper-post-v1',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('design');
 req.onerror=()=>saved('本次未保存');
 req.onsuccess=()=>{
  db=req.result;
  const read=db.transaction('design').objectStore('design').get('card');
  read.onsuccess=()=>{
   if(!changed&&read.result){s=restoreDraft(read.result);draw();panel()}
   if(changed)save();else saved(read.result?'草稿已保存':'自动保存已开启')
  }
 }
 }catch{saved('本次未保存')}
}
function save(){
 changed=true;
 if(!db)return;
 try{
 const tx=db.transaction('design','readwrite');
 tx.objectStore('design').put(s,'card');
 tx.oncomplete=()=>saved('草稿已保存');
 tx.onabort=()=>saved('未保存，请导出')
 }catch{saved('未保存，请导出')}
}
const copy=a=>({...a,items:a.items.map(t=>({...t}))});
function buttons(){$('undo').disabled=!historyBack.length;$('redo').disabled=!historyForward.length}
function before(group=''){
 if(!group||focusKey!==group){
  historyBack.push({state:copy(s),view,tab});
  if(historyBack.length>45)historyBack.shift()
 }
 focusKey=group;historyForward.length=0;buttons()
}
function historyMove(back=true){
 const [from,to]=back?[historyBack,historyForward]:[historyForward,historyBack];
 if(!from.length)return;
 to.push({state:copy(s),view,tab});
 const previous=from.pop();s=previous.state;view=previous.view;tab=previous.tab;
 focusKey='';picked=-1;buttons();filter='全部';draw();panel();save()
}
function setZoom(value,pointer){
 board.setScale(value,pointer);
 $('ratio').textContent=Math.round(board.state.zoom*100)+'%';$('plus').disabled=board.state.zoom>=1.6;$('minus').disabled=board.state.zoom<=.6
}
function updateViews(){
 $('views').innerHTML=views.map(([id,k,name])=>`<button data-view="${id}" class="${view===id?'active':''}" aria-pressed="${view===id}">${icon(k,19)}${name}</button>`).join('');
 $('dragTip').innerHTML=view==='cover'?icon('open')+'点击封面展开':icon('hand')+'拖动旋转 · 滚轮缩放';
 pageTheme(document.documentElement,s.theme)
}
function draw(keep=false){
 const old=board?.state;
 board?.destroy();
 board=scene($('canvas'),s,view,{selected:picked,zoom:setZoom,
 select:i=>{picked=i;tab='pieces';panel();$p.scrollTop=0},
 beforeMove:()=>before(),moved:()=>{save();panel()},
 moving:i=>{for(const p of ['y','z']){const slider=$('item-'+p);if(slider){slider.value=s.items[i][p];updateRange(slider);slider.nextElementSibling.textContent=slider.value}}},
 note:()=>switchTab('text'),
 tap:()=>{if(view==='cover')changeView('inside');else if(picked>=0){picked=-1;board.select(-1);panel()}}
 });
 if(keep&&old&&old.view===view)Object.assign(board.state,{pitch:old.pitch,yaw:old.yaw,zoom:old.zoom,panX:old.panX,panY:old.panY});
 setZoom(board.state.zoom);updateViews()
}
function changeView(v){
 if(v===view)return;
 const flip=v!=='env'&&view!=='env';
 view=v;picked=-1;board.select(-1);
 if(flip){board.flip(v==='inside'?1:0);updateViews()}
 else draw();
 if(tab==='pieces')panel()
}
function switchTab(t){
 focusKey='';tab=t;
 if(t!=='pieces'){picked=-1;board.select(-1)}
 changeView(t==='mail'?'env':'inside');panel();$p.scrollTop=0
}
function chooseTheme(i){
 before();const old=styles[s.theme],keep=s.items.filter(t=>t.mine);
 const next=theme(i);addMode='pop';
 if(s.customText||s.message!==old[3])next.message=s.message;
 if(s.customTitle||s.title!==old[2])next.title=s.title;
 if(s.bg.startsWith('data:'))next.bg=s.bg;
 s={...s,...next,items:next.items.concat(keep)};
 picked=-1;if(view==='env')view='inside';draw();panel();save()
}
const heading=(title,upload,label)=>`<div class="panel-heading"><h2>${title}</h2>${upload?`<button class="import" data-upload="${upload}">${icon('upload',16)}${label}</button>`:''}</div>`;
const tile=(type,i,label,image,selected)=>`<button data-${type}="${i}" class="choice ${selected?'active':''}" aria-pressed="${selected}"><span class="picture">${image}${selected?'<span class="tag">'+icon('check',16)+'</span>':''}</span><span class="choice-caption">${label}</span></button>`;
const mini=(attr,id,active=false)=>`<button class="mini ${active?'active':''}" aria-label="${names[id]||'自定义装饰'}" title="${names[id]||'自定义装饰'}" data-${attr}="${id}">${id==='wax'?'<span class="wax">♥</span>':img(id)}</button>`;
const slider=(id,label,val,min,max)=>`<label class="slider">${label}<input aria-label="${label}" id="${id}" type="range" style="--progress:${(val-min)/Math.max(1,max-min)*100}%" min="${min}" max="${max}" value="${Math.round(val)}"><output>${Math.round(val)}</output></label>`;
const field=(key,title,hint,len)=>`<label><span class="field-label">${title}</span><input type="text" placeholder="${hint}" data-field="${key}" value="${esc(s[key])}" maxlength="${len}"></label>`;
function updateRange(input){input.style.setProperty('--progress',(input.value-input.min)/Math.max(1,input.max-input.min)*100+'%')}
function panel(){
 const pos=$p.scrollTop;
 $('tabs').innerHTML=tabs.map(([id,k,name])=>`<button class="${id===tab?'active':''}" aria-pressed="${id===tab}" data-tab="${id}">${badge(k)}${name}</button>`).join('');
 let out='';
 if(tab==='cards'){
 out=heading('选择卡面','cover','上传封面')+`<div class="filters">${['全部','圣诞节','生日','新年','日常'].map(f=>`<button data-filter="${f}" class="${filter===f?'active':''}">${f}</button>`).join('')}</div>`;
 out+='<div class="choices">'+(s.cover.startsWith('data:')?tile('custom','cover','我的封面',img(s.cover),true):'')+
 styles.map(([name,cat],i)=>filter==='全部'||cat===filter?tile('theme',i,name,img('c'+i),s.cover==='c'+i):'').join('')+'</div>';
 out+='<p class="info">选择款式会搭配立体内页。上传图片可单独更换封面，推荐横图。</p><div class="sub-actions"><button data-new="true">'+icon('plus',17)+'用当前款式新建一张</button></div>'
 }else if(tab==='mail'){
 out=heading('信封纸张','env','上传信封')+'<div class="choices">'+papers.map(([name,color],i)=>tile('paper',i,name,'<div class="envelope-preview">'+envelope({...s,env:color},true)+'</div>',color===s.env)).join('')+'</div>';
 out+='<div class="divider"></div>'+heading('封口贴','seal','上传封口贴')+'<div class="mini-grid seals">'+sealList.map(id=>mini('seal',id,id===s.seal)).join('')+'</div>'+field('to','收件人','特别的你',12)+'<p class="info">上传的图片会铺满信封，信封的折痕和开合动画会保留。</p>'
 }else if(tab==='background'){
 out=heading('内页背景','bg','上传背景')+'<div class="choices">'+papersBG.map((name,i)=>tile('bg',i,name,img('b'+i),s.bg==='b'+i)).join('')+'</div>';
 out+=`<h3>标题颜色</h3>${colors('hue')}<p class="info">背景铺满内页上半部分，推荐使用横版图片。</p>`
 }else if(tab==='text'){
 out=heading('写下祝福')+`<div class="split">${field('to','收件人','特别的你',12)}${field('from','署名','你的名字',12)}</div>${field('title','内页标题','写一句问候',26)}
 <label><span class="field-label">祝福语<span id="count">${s.message.length} / 160</span></span>
 <textarea data-field="message" maxlength="160" placeholder="写下想对 TA 说的话">${esc(s.message)}</textarea></label>
 <div class="sub-actions"><button data-default="true">${icon('reset',15)}恢复本款文案</button></div>
 <label><span class="field-label">祝福字体</span><select id="stylefont">
 ${[['LXGWWenKai','清秀 · 文楷'],['MaShan','软笔 · 毛笔字'],['LongCang','随笔 · 手写体']].map(([id,name])=>`<option value="${id}" ${s.font===id?'selected':''}>${name}</option>`).join('')}</select></label>
 ${slider('font-size','字号',s.size,24,60)}
 <h3>墨水颜色</h3>${colors('ink')}
 <p class="info">长文会自动缩小，拆信后点「阅读祝福」可放大查看。</p>`
 }else if(tab==='pieces'){
 const mode=currentMode();
 out=heading('贴画','piece','上传贴画')+`<div class="placement">${[['pop','立体'],['wall','平贴上页'],['base','平贴下页']].map(([key,name])=>`<button data-mode="${key}" aria-pressed="${mode===key}">${name}</button>`).join('')}</div>`;
 if(picked>=0&&s.items[picked]){
  const p=s.items[picked];
  out+=`<div class="tools"><div class="sub-actions"><strong>${names[p.id]||'我的装饰'}</strong><button data-duplicate="yes">${icon('copy',15)}复制</button><button data-remove="yes">${icon('trash',15)}删除</button></div>
  ${slider('item-h','大小',p.h,38,Math.min(420,Math.round(650/p.r)))}${slider('item-a','旋转',p.a,-180,180)}${mode==='pop'?slider('item-spin','朝向',p.spin||0,-180,180)+slider('item-z','前后',p.z,18,425)+slider('item-y','高度',p.y,0,Math.max(0,500-p.h)):''}</div>`
 }else out+='<p class="info">轻点添加，拖动摆放。</p>';
 out+='<h3>内页上的装饰</h3><div class="mini-grid seals">'+s.items.map((t,i)=>`<button class="mini ${i===picked?'active':''}" data-select="${i}" aria-label="选择${names[t.id]||'我的装饰'}">${img(t.id)}</button>`).join('')+'</div><h3>添加装饰</h3><div class="mini-grid">'+Object.keys(names).filter(id=>id!=='wax').map(id=>mini('piece',id)).join('')+'</div>'
 }
 $p.innerHTML=out;$p.scrollTop=pos;
 if(tab==='mail')resizeSamples()
}
function colors(field){
 const palette=['#604738','#bf4638','#2a735d','#335d96','#985380','#302928'];
 if(field==='hue')palette.push('#fff2c9');
 if(!palette.includes(s[field]))palette.unshift(s[field]);
 return '<div class="row">'+palette.map(color=>`<button title="${color}" aria-label="${color}" class="swatch ${s[field]===color?'active':''}" data-color="${field}" data-value="${color}" style="background:${color}">${s[field]===color?icon('check',18):''}</button>`).join('')+'</div>'
}
function resizeSamples(){const mini=$p.querySelector('.envelope-preview');if(mini)$p.style.setProperty('--sample',mini.clientWidth/840)}
new ResizeObserver(resizeSamples).observe($p);
function currentMode(){return picked>=0&&s.items[picked]?surfaceOf(s.items[picked]):addMode}
function setPlacement(mode){
 const t=s.items[picked];
 if(!t){addMode=mode;panel();return}
 if(surfaceOf(t)===mode)return;
 before();
 if(mode==='pop'){
  t.x=cap(t.left-400,-350,350);
  t.h=t.popHeight??t.h;delete t.popHeight;
  t.y=cap(t.y,0,500-t.h)
 }else{
  if(surfaceOf(t)==='pop'){
   t.popHeight=t.h;t.h=Math.min(t.h,164,Math.max(38,225/t.r));
   t.left=400+t.x
  }
  t.top=mode==='base'?197:206;
  placeOnPage(t)
 }
 t.mode=mode;draw(true);panel();save()
}
function addPiece(next,duplicate=false){
 if(!duplicate){
  next.mode=currentMode();
  if(next.mode!=='pop'){
   next.left=s.items.length%2?196:611;next.top=next.mode==='base'?232:190;
   placeOnPage(next)
  }
 }
 if(s.items.length>=32)return toast('内页已放满 32 张装饰，可以先删除几张');
 before();s.items.push({...next,mine:true});picked=s.items.length-1;view='inside';draw(true);panel();$p.scrollTop=0;save()
}
function removePiece(){
 if(picked<0)return;before();s.items.splice(picked,1);picked=-1;draw(true);panel();save()
}
let uploadTo;
$p.onclick=e=>{
 const btn=e.target.closest('button');if(!btn)return;
 const d=btn.dataset;
 if(d.filter){filter=d.filter;panel();$p.scrollTop=0;return}
 if(d.upload){uploadTo=d.upload;$('upload').click();return}
 if(d.theme!==undefined)return chooseTheme(+d.theme);
 if(d.custom)return changeView('cover');
 if(d.select!==undefined){picked=+d.select;changeView('inside');picked=+d.select;board.select(picked);panel();$p.scrollTop=0;return}
 if(d.mode)return setPlacement(d.mode);
 if(d.piece)return addPiece(piece([d.piece,-125+((s.items.length*57)%260),222,144]));
 if(d.duplicate){const p=s.items[picked];return addPiece({...p,x:p.x>190?p.x-95:p.x+95,z:cap(p.z+22,18,425),left:p.left==null?undefined:p.left+(p.left>540?-103:103)},true)}
 if(d.remove)return removePiece();
 before();
 if(d.new){s=fresh(s.theme);picked=-1;view='inside';filter='全部';$p.scrollTop=0;toast('已新建贺卡，点击撤销可找回上一张')}
 if(d.bg!==undefined){s.bg='b'+d.bg;s.hue=styles[+d.bg][4];view='inside'}
 if(d.paper!==undefined){s.env=papers[+d.paper][1];view='env'}
 if(d.seal){s.seal=d.seal;view='env'}
 if(d.color){s[d.color]=d.value;view='inside'}
 if(d.default){s.message=styles[s.theme][3];s.title=styles[s.theme][2];s.customText=s.customTitle=false;view='inside'}
 draw(true);panel();save()
};
function editField(input,composing){
 const field=input.dataset.field,value=input.value;
 if(field==='message')$('count').textContent=value.length+' / 160';
 // Preview the IME's current text without saving unconfirmed spelling or undo steps.
 if(!composing&&s[field]!==value){
  before(field);
  s[field]=value;
  if(field==='message')s.customText=true;
  if(field==='title')s.customTitle=true;
  save()
 }
 if(tab==='text'&&view!=='inside'){view='inside';draw()}
 if(tab==='mail'&&view!=='env'){view='env';draw()}
 board.updateMessage(composing?{...s,[field]:value}:s)
}
$p.addEventListener('compositionend',e=>{
 if(e.target.dataset.field)editField(e.target,false)
});
$p.oninput=e=>{
 const input=e.target;
 if(input.dataset.field)return editField(input,e.isComposing);
 if(input.id==='stylefont'){
  before();s.font=input.value;changeView('inside');board.updateMessage(s);document.fonts.ready.then(()=>board.updateMessage(s))
 }else if(input.type==='range'){
  before(input.id);updateRange(input);input.nextElementSibling.textContent=input.value;
  if(input.id==='font-size'){s.size=+input.value;changeView('inside');board.updateMessage(s)}
  else{
   const p=s.items[picked];p[input.id.slice(5)]=+input.value;p.y=cap(p.y,0,500-p.h);
   if($('item-y')){$('item-y').max=500-p.h;updateRange($('item-y'));$('item-y').nextElementSibling.textContent=Math.round(p.y)}
   board.move(picked)
  }
 }
 save()
};
$p.onfocusout=()=>{focusKey=''};
$p.onchange=()=>{focusKey=''};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)switchTab(b.dataset.tab)};
$('views').onclick=e=>{const b=e.target.closest('button');if(b)changeView(b.dataset.view)};
$('upload').onchange=async e=>{
 const file=e.target.files[0],type=uploadTo;e.target.value='';if(!file)return;
 if(!/^image\/(png|jpeg|webp|gif|avif)$/i.test(file.type)||file.size>30*1024*1024)return toast('请选择小于 30 MB 的 PNG、JPG、WebP、GIF 或 AVIF 图片');
 const path=URL.createObjectURL(file);
 try{
  const source=new Image();source.src=path;await source.decode();
  const decal=['piece','seal'].includes(type),r=source.naturalWidth/source.naturalHeight;
  if(r>10||r<.1)throw Error();
  const ratio=Math.min(1,(decal?950:1560)/Math.max(source.naturalWidth,source.naturalHeight));
  const cvs=document.createElement('canvas');cvs.width=Math.max(1,source.naturalWidth*ratio);cvs.height=Math.max(1,source.naturalHeight*ratio);
  const context=cvs.getContext('2d');context.drawImage(source,0,0,cvs.width,cvs.height);
  const url=cvs.toDataURL('image/webp',.92);
  if(type==='piece')addPiece({...piece([url,0,205,Math.min(190,Math.max(38,324/r))]),r});
  else{
   before();s[type]=url;
   if(type==='bg'){
    const pixels=context.getImageData(Math.floor(cvs.width*.1),Math.floor(cvs.height*.1),Math.max(1,Math.floor(cvs.width*.8)),Math.max(1,Math.floor(cvs.height*.22))).data;
    let light=0;
    for(let k=0;k<pixels.length;k+=4){
     const alpha=pixels[k+3]/255;
     light+=alpha*(pixels[k]*.21+pixels[k+1]*.72+pixels[k+2]*.07)+(1-alpha)*250
    }
    s.hue=light*4/pixels.length>150?'#693e33':'#fff3d7'
   }
   view=type==='cover'?'cover':type==='bg'?'inside':'env';
   draw();panel();save();toast('图片已添加到贺卡')
  }
 }catch{toast('图片无法读取，请换一张常规比例的图片')}
 finally{URL.revokeObjectURL(path)}
};
function showPreview(){
 $('bar').inert=document.querySelector('main').inert=true;
 viewGift($('overlay'),copy(s),()=>{$('bar').inert=document.querySelector('main').inert=false;$('preview').focus()})
}
function giftFile(){
 const subset={};
 for(const key of ['paper',s.font,'Caveat',s.cover,s.bg,s.corner,s.seal,...s.items.map(t=>t.id)])if(assets[key])subset[key]=assets[key];
 subset.MaShan=s.font==='MaShan'||/[^特别的你新年快乐\x00-\x7f]/.test(s.to+s.title)?assets.MaShan:assets.short;
 const payload=JSON.stringify([subset,s]).replace(/</g,'\\u003c');
 const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>${esc(s.to?'给'+s.to+'的贺卡':'有一封信，请查收')}</title><style>${$('base').textContent}</style></head>
 <body><div id="gift"></div><noscript>请保存这个文件后，用 Google Chrome 打开以拆开贺卡。</noscript>
 <script type="text/plain">${$('license').textContent}<\/script>
 <script>${makeFigure.toString()}\n${volumeRenderer.toString()}\nconst [art,state]=${payload};(${paperStudio.toString()})(art,${icon.toString()}).viewGift(document.getElementById('gift'),state);<\/script></body></html>`;
 const filename=(s.to?'给'+s.to+'的贺卡':styles[s.theme][0]+'·请拆信').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_')+'.html';
 return new File([html],filename,{type:'text/html;charset=utf-8'})
}
function download(file){
 const a=document.createElement('a');a.download=file.name;a.href=URL.createObjectURL(file);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),45000)
}
function exportGift(){
 const file=giftFile();download(file);
 const dialog=$('downloaded'),share=!!navigator.canShare?.({files:[file]});
 dialog.innerHTML=`<button aria-label="关闭">${icon('close')}</button>${img(s.corner)}<h2>贺卡已打包</h2><p>「${esc(file.name)}」已开始下载。<br>把这一个文件作为附件发给朋友，保存后用 Chrome 打开就能拆信，无需联网。</p>
 <button class="btn" id="picture">${icon('image')}另存为图片</button>
 <button class="btn red" id="again">${icon(share?'share':'eye')}${share?'分享文件':'预览拆信'}</button>`;
 const snapshot=copy(s);
 $('picture').onclick=async e=>{
  const btn=e.currentTarget;btn.disabled=true;btn.textContent='正在绘制…';
  try{const png=await keepsake(snapshot);download(png);btn.innerHTML=icon('check')+'已下载图片'}
  catch{btn.textContent='重试保存图片'}
  finally{btn.disabled=false}
 };
 dialog.querySelector('button').onclick=()=>dialog.close();
 $('again').onclick=async()=>{
  if(!share){dialog.close();showPreview();return}
  try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError'){dialog.close();toast('当前应用不支持分享网页文件，请从下载目录发送')}}
 };
 dialog.showModal()
}
for(const [id,k] of [['undo','undo'],['redo','redo'],['minus','minus'],['plus','plus'],['reset','reset']])$(id).innerHTML=icon(k,id==='reset'?18:21);
$('preview').innerHTML=icon('eye')+'<b>预览<span>贺卡</span></b>';
$('export').innerHTML=icon('send')+'<b>导出<span>贺卡</span></b>';
$('preview').onclick=showPreview;$('export').onclick=exportGift;
$('undo').onclick=()=>historyMove();$('redo').onclick=()=>historyMove(false);
$('plus').onclick=()=>setZoom(board.state.zoom+.1);$('minus').onclick=()=>setZoom(board.state.zoom-.1);
$('reset').onclick=()=>{board.state.yaw=-9;board.state.pitch=27;setZoom(1)};
document.addEventListener('keydown',e=>{
 if(!$('overlay').hidden||$('downloaded').open||e.target.closest('input,textarea,select'))return;
 if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
  e.preventDefault();historyMove(e.key.toLowerCase()==='z'&&!e.shiftKey)
 }else if(e.key==='Delete')removePiece()
 else if(e.key==='Escape'&&picked>=0){picked=-1;board.select(picked);panel()}
});
draw();panel();openDraft();
