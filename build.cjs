const fs=require("node:fs"), sharp=require("sharp");
const read=p=>fs.readFileSync(p,"utf8");
const uri=(type,b)=>"data:"+type+";base64,"+b.toString("base64");
const asset=(name)=>"assets/"+name;
const files={}, sizes={};
async function sheet(name, cols,rows,keys,sticker=false){
 const file=asset(name+'.png');
 if(!fs.existsSync(file))throw Error('Missing art sheet '+file);
 const {width,height}=await sharp(file).metadata();
 for(let i=0;i<keys.length;i++){
  const c=i%cols,r=Math.floor(i/cols),margin=sticker?0:3;
  const lines=name==='painted-winter'?[0,457,854,height]:name==='painted-friends'?[0,333,639,956,height]:Array.from({length:rows+1},(_,j)=>Math.round(height*j/rows));
  const x=Math.round(width*c/cols),y=lines[r];
  const x2=Math.round(width*(c+1)/cols),y2=lines[r+1];
  let im=sharp(file).extract({left:x+margin,top:y+margin,width:x2-x-margin*2,height:y2-y-margin*2});
  if(sticker){
   const {data,info}=await im.ensureAlpha().raw().toBuffer({resolveWithObject:true});
   let l=info.width,t=info.height,rr=0,bb=0;
   for(let j=0;j<data.length;j+=4){
    const a=data[j+3],xx=(j/4)%info.width,yy=Math.floor(j/4/info.width);
    if(a<60)data[j+3]=0;
    if(a>150){l=Math.min(xx,l);t=Math.min(yy,t);rr=Math.max(xx,rr);bb=Math.max(yy,bb)}
   }
   im=sharp(data,{raw:info}).extract({left:l,top:t,width:rr-l+1,height:bb-t+1});
  }
  const {data,info}=await im.webp({quality:93,alphaQuality:92}).toBuffer({resolveWithObject:true});
  files[keys[i]]=uri("image/webp",data);
  sizes[keys[i]]=info.width/info.height;
 }
}
(async()=>{
 const ids=Array.from({length:8},(_,i)=>i);
 await sheet('painted-scenes',2,4,ids.map(i=>'b'+i));
 await sheet('painted-covers',2,4,ids.map(i=>'c'+i));
 await sheet('painted-winter',3,3,['tree','snow','deer','gifts','house','bear','cane','holly','firs'],true);
 await sheet('painted-friends',4,4,['cake','bunny','teddy','balloons','lion','cat','orange','lantern','bouquet','dog','heart','flower','moon','cloud','star','parcel'],true);
 for (const name of ['LongCang','MaShan','LXGWWenKai','short']) files[name]=uri('font/woff2',fs.readFileSync(asset('font/'+name+'.woff2')));
 files.Caveat=uri('font/ttf',fs.readFileSync(asset('Caveat.ttf')));
 const grain=Buffer.alloc(300*300);
 for(let i=0;i<grain.length;i++)grain[i]=Math.round(Math.random()*185+Math.random()*70);
 files.paper=uri('image/jpeg',await sharp(grain,{raw:{width:300,height:300,channels:1}}).jpeg({quality:74}).toBuffer());
 const fontLicenses=fs.readdirSync(asset('licenses')).filter(k=>k!=='Leckerli.txt').map(k=>read(asset('licenses/'+k)));
 const licenses=[read('LICENSE'),...fontLicenses].join('\n\n');
 const page=read('src/index.html').replace('/*COMMON*/',()=>read('src/common.css')).replace('/*EDITOR*/',()=>read('src/editor.css'))
 .replace('/*PROGRAM*/',()=>`'use strict';\nconst assets=${JSON.stringify(files)},ratios=${JSON.stringify(sizes)};\n`+['icons','miniatures','volume','scene','poster','editor'].map(n=>read('src/'+n+'.js')).join('\n'))
 .replace('/*LICENSES*/',()=>licenses);
 fs.mkdirSync('dist',{recursive:true});
 fs.writeFileSync('dist/index.html',page);
 console.log('Built offline editor',Math.round(Buffer.byteLength(page)/1024),'KiB',Object.keys(files).length,'assets');
})();
