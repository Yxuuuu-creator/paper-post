const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict');
const out=path.resolve('../../temp/paper-post');
(async()=>{
const br=await chromium.launch({channel:'chrome',headless:true,args:process.argv[3]==='software'?['--disable-webgl']:[]});
try{
for(const mobile of [true,false]){
 const ctx=await br.newContext({isMobile:mobile,hasTouch:mobile,viewport:{width:390,height:844},offline:true});
 const page=await ctx.newPage();
 const url=pathToFileURL(process.argv[2]?path.resolve(process.argv[2]):path.join(out,'sample.html')).href;
 await page.goto(url);page.setDefaultTimeout(3500);
 const pos=()=>page.evaluate(()=>['html','body','.viewer','.gift-stage','.gift-buttons','.mail','.world','.base-page'].map(sel=>{let el=document.querySelector(sel),r=el.getBoundingClientRect();return [sel,...[r.x,r.y,r.width,r.height,el.scrollLeft,el.scrollTop].map(Math.round)]}));
 const sn=async k=>{if(mobile)await page.screenshot({path:path.join(out,'m'+k+'.png')})};
 const b=page.locator('.unwrap');
 await sn('env');await (mobile?b.tap():b.click());await page.waitForTimeout(605);await sn(0);await page.waitForTimeout(430);await sn(1);
 await page.waitForFunction(()=>document.querySelector('.unwrap').textContent.includes('打开贺卡'));
 assert.ok(await page.locator('.front').isVisible());await sn(2);
 await (mobile?page.touchscreen.tap(196,423):b.click());
 for(const k of [3,4,5,6]){await page.waitForTimeout(175);await sn(k)}
 await page.locator('.again').waitFor();await page.waitForTimeout(350);await sn(7);
 const count=await page.locator('.sculptures').evaluate(c=>{
   let a=c.getContext('2d').getImageData(0,0,c.width,c.height).data,n=0;
   for(let i=3;i<a.length;i+=4)if(a[i]>0)n++;
   return n;
 });
 assert.ok(count>6000,'3D content did not render');
 const front=async()=>page.locator('.base-page').evaluate(el=>el.getBoundingClientRect().bottom);
 const start=await front();
 await page.mouse.move(193,327);await page.mouse.wheel(0,-100);
 await page.waitForFunction(y=>document.querySelector('.base-page').getBoundingClientRect().bottom>y+5,start);
 await page.mouse.wheel(0,100);
 await page.waitForFunction(y=>Math.abs(document.querySelector('.base-page').getBoundingClientRect().bottom-y)<1,start);
 await page.mouse.move(90,325);await page.mouse.down();await page.mouse.move(90,445,{steps:6});await page.mouse.up();
 const down=await front();
 assert.ok(down>start+1,'vertical drag should move edge down');
 await page.mouse.move(22,320);await page.mouse.down();await page.mouse.move(366,320,{steps:9});await page.mouse.up();
 await page.waitForTimeout(300);await sn('angle');
 console.log({mobile,count,start,down});
 await page.locator('.again').click();await page.waitForTimeout(120);
 const flap=page.locator('.flap');
 assert.ok(await flap.isVisible());assert.equal(await flap.evaluate(f=>f.style.zIndex),'5');
 assert.equal(await page.locator('.seal').evaluate(f=>getComputedStyle(f).opacity),'1');
 await ctx.close()
}
}finally{await br.close()}
})()
