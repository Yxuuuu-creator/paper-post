const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const out=path.resolve('../../temp/paper-post');
 const br=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await br.newPage({viewport:{width:1360,height:900},offline:true});
 p.on('pageerror',e=>console.error(e.message.slice(0,350)));
 p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,250))});
 await p.goto(pathToFileURL(path.resolve('dist/index.html')).href);
 await p.evaluate(()=>document.fonts.ready);
 const prefix=process.argv[2]||'before';
 const shot=async (n)=>{await p.screenshot({path:path.join(out,prefix+'-'+n+'.png')})};
 console.log('WebGL',await p.evaluate(()=>[!!document.createElement('canvas').getContext('webgl2'),!!document.createElement('canvas').getContext('webgl')]));
 const read=()=>p.evaluate(()=>[board.state.pitch,board.state.yaw,document.querySelector('.base-page').getBoundingClientRect().bottom,document.querySelector('.headline').getBoundingClientRect().top].map(Math.round));
 const turn=async (x,y)=>{await p.mouse.move(93,320);await p.mouse.down();await p.mouse.move(93+x,320+y,{steps:9});await p.mouse.up();await p.waitForTimeout(160)};
 const pos=await read();await turn(0,110);const moved=await read();console.log('start/down [pitch,yaw,front,heading]',pos,moved);
 await shot('down');await p.click('#reset');await turn(335,0);await shot('side');
 await p.click('#preview');await p.waitForTimeout(200);await shot('closed');
 await p.click('.unwrap');
 for(const [i,n] of [200,230,165,190,215,235,220,160,210].entries()){await p.waitForTimeout(n);await shot(i)}
 }finally{await br.close()}
})().catch(e=>{console.log(String(e).slice(0,500));process.exitCode=1})
