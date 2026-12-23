const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const out=path.resolve('../../temp/paper-post');
fs.mkdirSync(out,{recursive:true});
const file=path.resolve(process.argv[3]||'dist/index.html'),mode=process.argv[2]||'all';
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const ctx=await browser.newContext({viewport:{width:1440,height:960},offline:true,acceptDownloads:true});
const errors=[];ctx.on('page',p=>{p.on('pageerror',e=>{console.error(e.message.slice(0,200));errors.push(e.message.slice(0,200))});p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url().slice(0,80))})});
const page=await ctx.newPage();
page.setDefaultTimeout(4500);
async function snap(name,p=page){
 await p.evaluate(()=>document.fonts.ready);
 await p.waitForTimeout(250);
 await p.screenshot({path:path.join(out,name+'.png')});
}
const click=sel=>page.locator(sel).click();
const size=(width,height)=>page.setViewportSize({width,height});
await page.goto(pathToFileURL(file).href);
await snap('desk');
console.log('Page loaded',await page.title(),await page.locator('[data-theme]').count());
assert.equal(await page.locator('[data-theme]').count(),8);
await size(1280,720);await snap('laptop');
await size(390,844);await snap('phone');
await size(1440,960);
if(mode==='quick')return;
await click('[data-tab=mail]');await snap('envelope');
await click('[data-tab=text]');await snap('write');
await click('[data-tab=pieces]');await snap('stickers');
await click('[data-tab=cards]');
for(const i of [1,2,3,4,5,6,7]){
 await click('[data-theme="'+i+'"]');await snap('theme'+i);
 assert.deepEqual(await page.evaluate(()=>Array.from(document.images).filter(i=>!i.complete||!i.naturalWidth).map(i=>i.className)),[]);
}
await click('[data-theme="0"]');
await click('#preview');await snap('start');await click('.unwrap');await page.waitForFunction(()=>document.querySelector('.unwrap').textContent.includes('打开贺卡'));await snap('cover');
await click('.unwrap');await page.waitForTimeout(1220);await snap('finished');await click('.back');
assert.deepEqual(errors,[]);
if(mode==='visual')return;
await require('./flow.cjs')({ctx,page,snap,click,errors,out,size});
}finally{await browser.close()}
})().catch(e=>{console.error(String(e).slice(0,900),e.stack?.slice(-420));process.exitCode=1})
