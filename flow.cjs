const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
module.exports=async function({ctx,page,snap,click,errors,out,size}){
 const download=async(btn,name)=>{
  const did=page.waitForEvent('download',{timeout:12000});
  await click(btn);const d=await did;
  const target=path.join(out,name);await d.saveAs(target);console.log('Downloaded',d.suggestedFilename(),fs.statSync(target).size);return target
 };
 await download('#export','sample.html');
 await download('#picture','poster.png');
 await click('#downloaded button:first-child');
 const migrated=await page.evaluate(()=>{
  const old={...fresh(0),paperEdition:0,hue:'#bc4437',env:'#f1cea0',items:[
   ['tree',0,97,385],['snow',-243,119,246],['deer',236,134,250],['gifts',-117,193,106],['cane',116,186,122,0,9]
  ].map(piece),message:'给老朋友',from:'宁宁'};
  const next=restoreDraft(copy(old));
  old.items[1].x=-179;old.items.push({...piece(['heart',116,186,122]),mine:true});
  const edited=restoreDraft(old);
  return [next.items[0].h,next.items.at(-1).mode,next.message,edited.items[1].x,edited.items[5].id,edited.from,edited.items.at(-1).mode]
 });
 assert.deepEqual(migrated,[326,'base','给老朋友',-179,'heart','宁宁','base']);
 console.log('Stock and edited draft migration passed');
 const wheel=async (amount,expect)=>{
  await page.mouse.wheel(0,amount);
  await page.waitForFunction(expected=>document.querySelector('#ratio').innerText===expected+'%',expect)
 };
 const leaf=page.locator('[data-flat="4"]');
 const center=async target=>{const b=await target.boundingBox();return [b.x+b.width/2,b.y+b.height/2]};
 const origin=await center(leaf);
 await page.mouse.move(...origin);await wheel(-100,110);
 const zoomed=await center(leaf);
 assert.ok(Math.hypot(zoomed[0]-origin[0],zoomed[1]-origin[1])<2,'Zoom should keep the selected point fixed');
 await page.mouse.move(1280,520);await page.mouse.wheel(0,334);
 await page.waitForFunction(()=>document.querySelector('#panel').scrollTop>0);
 assert.equal(await page.locator('#ratio').innerText(),'110%');
 await page.mouse.move(...origin);
 for(const pct of [120,130,140,150,160])await wheel(-100,pct);
 assert.ok(await page.locator('#plus').isDisabled());
 await wheel(-100,160);await click('#reset');
 await page.mouse.move(172,344);
 for(const pct of [90,80,70,60])await wheel(100,pct);
 assert.ok(await page.locator('#minus').isDisabled());await click('#reset');
 const dragFlat=async (loc,dx,dy)=>{
  const [x,y]=await center(loc);
  await page.mouse.move(x,y);await page.mouse.down();
  await page.mouse.move(x+dx,y+dy,{steps:5});await page.mouse.up();await page.waitForTimeout(100);
  const [endX,endY]=await center(loc);
  assert.ok(Math.hypot(endX-x-dx,endY-y-dy)<4,'Sticker needs to follow cursor, moved '+[endX-x,endY-y]);
  assert.equal(await page.locator('.flat-sticker.selected').count(),1);
 };
 await page.mouse.move(...origin);await wheel(-100,110);
 await dragFlat(leaf,54,11);
 await snap('zoomed-base');
 await page.mouse.move(84,323);await page.mouse.down();await page.mouse.move(240,369,{steps:5});await page.mouse.up();
 await dragFlat(leaf,20,-13);
 await click('[data-mode=wall]');await dragFlat(leaf,-36,29);
 await page.locator('#item-h').press('ArrowRight');await page.locator('#item-a').press('ArrowLeft');
 assert.equal(await page.locator('#item-z').count(),0);
 await click('[data-duplicate]');assert.equal(await page.locator('.interior .flat-sticker').count(),2);
 await click('[data-remove]');await click('[data-select="4"]');
 await click('[data-mode=pop]');assert.equal(await page.locator('.flat-sticker').count(),0);
 await click('[data-mode=base]');assert.equal(await page.locator('.base-page .flat-sticker').count(),1);
 await click('#undo');assert.equal(await page.locator('.flat-sticker').count(),0);
 await click('#redo');assert.equal(await page.locator('.flat-sticker').count(),1);
 await click('[data-tab=cards]');await click('[data-theme="0"]');
 console.log('Wheel focus, limits, reset, sidebar scrolling, both sticker surfaces, conversion, undo passed');
 await click('[data-filter=生日]');
 assert.equal(await page.locator('[data-theme]').count(),2);
 await click('[data-theme="2"]');
 await click('[data-tab=text]');
 // Chrome can deliver even the final Chinese characters as a composing input.
 const ime=await ctx.newCDPSession(page);
 const compose=text=>ime.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length});
 const message=page.locator('[data-field=message]');
 await message.fill('愿你');
 await compose('pingan');
 assert.equal(await page.locator('.words').textContent(),'愿你pingan');
 assert.equal(await page.locator('#count').textContent(),'8 / 160');
 assert.equal(await page.evaluate(()=>s.message),'愿你');
 await ime.send('Input.insertText',{text:'平安'});
 assert.equal(await page.locator('.words').textContent(),'愿你平安');
 assert.equal(await page.evaluate(()=>s.message),'愿你平安');
 await compose('kuai');await compose('');
 assert.equal(await page.locator('.words').textContent(),'愿你平安');
 await message.press('Enter');
 assert.equal(await page.locator('.words').textContent(),'愿你平安\n');
 await ime.detach();
 console.log('Live Chinese composition, commit, cancellation and newline passed');
 const raw='今天的云像棉花糖。\\n记得许愿！<甜甜> & 开心 </script>'.replace('\\n','\n');
 await page.fill('[data-field=to]','小雪');
 await page.fill('[data-field=from]','老朋友');
 await page.fill('[data-field=message]',raw);
 await page.locator('#stylefont').selectOption('LongCang');
 await click('[data-tab=cards]');await click('[data-filter=新年]');await click('[data-theme="4"]');
 await click('[data-tab=text]');
 assert.equal(await page.locator('[data-field=message]').inputValue(),raw);
 await snap('custom');
 await click('[data-tab=mail]');await click('[data-paper="3"]');await click('[data-seal=flower]');
 await page.waitForTimeout(130);
 await page.reload();await page.waitForFunction(()=>document.querySelector('#saved').innerText.includes('草稿已保存'));
 assert.equal(await page.locator('.words').textContent(),raw);
 await click('[data-tab=pieces]');await click('[data-piece="bunny"]');
 assert.equal(await page.locator('.piece-slot').count(),6);
 await click('[data-duplicate]');await click('[data-remove]');await click('#undo');
 assert.equal(await page.locator('.piece-slot').count(),7);await click('#redo');
 assert.equal(await page.locator('.piece-slot').count(),6);
 const item=page.locator('.piece-slot').nth(0).locator('.paper-piece');
 const rect=await item.boundingBox(),x=rect.x+rect.width*.45,y=rect.y+rect.height*.3;
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+70,y-24,{steps:4});await page.mouse.up();
 assert.ok(await page.locator('.paper-piece.selected').count());
 assert.equal(await page.locator('.piece-slot').nth(0).evaluate(el=>el.style.transform.includes('-51px')),false);
 await page.locator('#item-a').press('ArrowRight');await page.locator('#item-z').press('ArrowRight');
 await click('#plus');assert.equal(await page.locator('#ratio').innerText(),'110%');
 await click('#minus');await click('#reset');
 console.log('Editing, history, draft and drag passed');
 const testImage=path.join(out,'small.png');
 await require('sharp')('assets/backs.png').extract({left:3,top:4,width:535,height:352}).resize(320).png().toFile(testImage);
 for(const [tab,key] of [['cards','cover'],['mail','env'],['mail','seal'],['background','bg'],['pieces','piece']]){
  await click('[data-tab='+tab+']');
  const [chooser]=await Promise.all([page.waitForEvent('filechooser'),click('[data-upload='+key+']')]);
  await chooser.setFiles(testImage);
  await page.waitForFunction(key=>key==='piece'?s.items.at(-1).id.startsWith('data:image/'):s[key].startsWith('data:image/'),key);
 }
 await click('[data-mode=wall]');
 assert.ok(await page.locator('.interior .flat-sticker').count());
 await snap('uploads');
 const gift=await download('#export','gift.html');
 const newPage=await ctx.newPage();
 newPage.setDefaultTimeout(5200);
 await newPage.setViewportSize({width:390,height:844});
 await newPage.goto(pathToFileURL(gift).href);
 await snap('received',newPage);
 assert.equal(await newPage.locator('aside').count(),0);
 assert.ok((await newPage.locator('.address').textContent()).includes('小雪'));
 await newPage.locator('.unwrap').click();await newPage.locator('.unwrap').click();
 await newPage.locator('.again').waitFor();await snap('received-card',newPage);
 const cardRect=await newPage.locator('.base-page').boundingBox();
 assert.ok(cardRect.x>=0&&cardRect.x+cardRect.width<=390,'Recipient layout is shifted off screen');
 assert.ok(await newPage.locator('.interior .flat-sticker').count());
 assert.ok(await newPage.locator('.base-page .flat-sticker').count());
 await newPage.mouse.move(190,425);await newPage.mouse.wheel(0,-100);
 await newPage.waitForFunction(w=>document.querySelector('.base-page').getBoundingClientRect().width>w*1.09,cardRect.width);
 await newPage.locator('.unwrap').click();
 const words=newPage.locator('.reading .words');
 assert.equal(await words.textContent(),raw);
 await newPage.locator('.reading button').click();await newPage.locator('.again').click();
 assert.ok(await newPage.locator('.mail').isVisible());
 assert.ok(await newPage.evaluate(()=>[state.cover,state.bg,state.seal,state.env,state.items.at(-1).id].every(a=>a.startsWith('data:image/'))));
 assert.deepEqual(await newPage.evaluate(()=>Array.from(document.images).filter(i=>!i.complete||!i.naturalWidth).map(i=>i.className)),[]);
 await newPage.close();
 await click('#downloaded button:first-child');
 await click('[data-tab=cards]');await click('[data-filter=全部]');
 for(const [width,height] of [[320,640],[390,844],[768,1024],[1024,768],[1366,768]]){
  await size(width,height);
  await page.locator('[data-theme="7"]').scrollIntoViewIfNeeded();
  const final=await page.locator('[data-theme="7"]').boundingBox();
  assert.ok(final.y+final.height<=height+1&&final.x+final.width<=width+1,'Last item is cut off at '+width);
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
 }
 await click('[data-new]');assert.notEqual(await page.locator('.words').textContent(),raw);
 await click('#undo');assert.equal(await page.locator('.words').textContent(),raw);
 console.log('Five imports, offline recipient, text, replay, new card with undo and 5 viewport checks passed');
 assert.deepEqual(errors,[]);
}
