const {chromium}=require('playwright'),assert=require('assert');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--disable-gpu']});try{
const p=await b.newPage({viewport:{width:390,height:844}}),errors=[];
p.setDefaultTimeout(2800);p.on('pageerror',e=>errors.push(e.message));await p.goto(require('url').pathToFileURL(__dirname+'/../app/src/main/assets/www/index.html').href);
await p.evaluate(()=>{el('tour-body').querySelector('[data-language=ru]').click();el('btn-tour-close').click();document.querySelector('[data-route=trainers]').click();navigate('map')});
let shot=async name=>{await p.waitForTimeout(320);await p.screenshot({path:__dirname+'/'+name+'.png'})},click=s=>p.locator(s).first().click(),ev=s=>p.evaluate(s);
p.setDefaultTimeout(12000);
console.log(await p.evaluate(()=>{
 state.soundOn=false;state.vibrationOn=false;
 const cases=[335525,142850,215400,480920,125350,560740,279615,618290,111111,555555,301105,707007,999999,210000,121121,404040,505505,100101,909090,101100,210021,300011,100000];
 const trace=[];
 for(const lang of ['kk','ru','en']){
   state.dstLang=lang;
   for(const n of cases){
     initReceiptRound(n);navigate('receipt');
     let line=[];
     for(let step=1;step<=2 && receiptState.step!==3;step++){
       if(receiptState.step!==step)throw Error('stage');
       const wrong=[...document.querySelectorAll('[data-rc-pick]:not(:disabled)')].find(el=>el.textContent.trim()!==receiptState.targetParts[0].text);
       if(wrong){wrong.click();if(receiptState.picked.length)throw Error('wrong tile accepted '+n+' '+lang)}
       if(n===335525&&lang==='kk'&&step===1){
         for(const word of ['үш','жүз','отыз']){
           [...document.querySelectorAll('[data-rc-pick]')].find(el=>el.textContent.trim()===word).click();
         }
         document.querySelector('[data-rc-rem="1"]').click();
         if(receiptState.picked.map(x=>x.text).join(' ')!=='үш')throw Error('cannot resume from middle');
         document.querySelector('#btn-rc-clear').click();
       }
       for(const x of receiptState.targetParts){
         let btn=[...document.querySelectorAll('[data-rc-pick]:not(:disabled)')].find(el=>el.textContent.trim()===x.text);
         if(!btn)throw Error('missing '+n+' '+x.text);
         line.push(x.text);btn.click();
       }
       document.querySelector('#btn-rc-check').click();
     }
     if(receiptState.step!==3 || line.join(' ')!==NumeralFormatter.format(n,lang).toLowerCase())throw Error(n+' '+line.join(' '));
     if(lang==='kk' && n===335525)trace.push(line.join(' '));
   }
 }
 return trace;
}));
const phones=[[320,520],[360,640],[360,720],[390,780],[412,860],[640,320],[740,360]];
const tablets=[[600,800],[600,960],[768,1024],[800,1280],[1024,1366],[800,500],[960,528],[960,600],[1024,640],[1024,768],[1280,800],[1366,1024]];
const windows=[[480,800],[600,600],[600,759],[700,640],[800,600],[840,700],[1024,460]];
for(const [width,height] of [...phones,...tablets,...windows]){
 await p.setViewportSize({width,height});
 const report=await p.evaluate(()=>{
 const $=s=>document.querySelector(s),main=$('main'),min={},bad=new Set(),sizes={};
 const tablet=(innerWidth>=600&&innerHeight>=581)||(innerWidth>=800&&innerHeight>=500);
 function test(name,host=main){
   layoutScreen();let el=host.firstElementChild,r=host.getBoundingClientRect(),a=el.getBoundingClientRect();
   let z=+el.style.zoom||1;min[name]=Math.min(min[name]||1,z);
   if(a.bottom>r.bottom+1||a.right>r.right+1||host.scrollHeight>host.clientHeight+1||host.scrollWidth>host.clientWidth+1)bad.add(name+'-extent');
   const tray=host.querySelector('#shop-tray');
   if(tray?.offsetHeight){
     const bounds=tray.getBoundingClientRect();
     for(const node of tray.querySelectorAll('.stall-source,.stall-response,button')){
       const item=node.getBoundingClientRect();
       if(item.top<bounds.top-1||item.bottom>bounds.bottom+1||item.left<bounds.left-1||item.right>bounds.right+1)bad.add(name+'-outside-tray')
     }
   }
   if(tablet&&host===main){
     if([...document.querySelectorAll('nav,aside')].filter(el=>el.offsetWidth).length!==1)bad.add('navigation');
     const rect=s=>host.querySelector(s)?.getBoundingClientRect();
     const blocks=host.querySelectorAll('#dp-card .font-mono');
     if(blocks.length&&blocks[0].offsetTop!==blocks[3].offsetTop)bad.add('wrapped-number');
     const calc=rect('.calc-wrap'),entry=rect('.calc-wrap>div:first-child');
     if(calc&&innerHeight>=760&&innerHeight>=innerWidth&&entry.width<calc.width-1)bad.add('narrow-translator');
     const question=rect('.question'),art=rect('.question img'),ticket=rect('.ticket'),steps=rect('.steps');
     if(art&&art.width<Math.min(96,innerHeight*.12))bad.add(name+'-tiny-image');
     if(ticket&&Math.abs(ticket.top-steps.bottom)>30)bad.add(name+'-misplaced-ticket');
     for(const key of host.querySelectorAll('.keypad button,.word-tile')){
       const h=key.getBoundingClientRect().height;
       if(h&&(h<39||h>97))bad.add(name+'-button-height-'+Math.round(h));
     }
     if(innerWidth>innerHeight){
       const right=rect('.keypad,.rc-grid,.tile-bank,.choices');
       const left=question||ticket;
       if(right?.width&&left&&left.right>=right.left)bad.add(name+'-overlap');
     }
     for(const btn of host.querySelectorAll('button:not([hidden])')){
       if(btn.offsetWidth&&btn.scrollWidth>btn.clientWidth+2)bad.add(name+'-cut-off-'+(btn.id||btn.classList[0]));
     }
   }
   if(innerWidth<=430&&innerHeight>=640){
     const measure=(selector,role,lo,hi)=>{
       for(const btn of host.querySelectorAll(selector)){
         const rect=btn.getBoundingClientRect();
         if(!rect.height)continue;
         const h=Math.round(rect.height);
         if(h<lo||h>hi)bad.add(name+'-'+role+'-'+h);
         (sizes[role]||=[]).push(h);
       }
     };
     measure('.keypad button','key',40,76);
     measure('.word-tile','tile',40,69);
     measure('[data-rc-mode],[data-shop-range]','mode',37,45);
     measure('.answer-actions button','action',40,52);
     measure('#btn-game-hint,[id*="-speak-"],[data-buy-trophy],#btn-stats-help,[id^=btn-pace]','control',35,46);
     const parts=host.querySelectorAll('#dp-card .font-mono');
     if(parts.length&&parts[0].offsetTop!==parts[3].offsetTop)bad.add('wrapped-number');
   }
   const lum=s=>{const rgb=s.match(/^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/);if(!rgb||rgb[4]&&+rgb[4]<1)return null;const v=rgb.slice(1,4).map(x=>{const c=+x/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
   for(const button of host.querySelectorAll('button:not(:disabled)')){
     if(!button.offsetWidth||!button.textContent.trim())continue;
     const style=getComputedStyle(button);if(style.backgroundImage!=='none')continue;
     const fg=lum(style.color),bg=lum(style.backgroundColor);if(fg===null||bg===null)continue;
     const ratio=(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05);
     if(ratio<3)bad.add(name+'-contrast-'+(button.id||button.dataset.nav||button.textContent.trim().slice(0,12)));
   }
   for(const x of host.querySelectorAll('button,input,img,span,p,h2,.wood-panel')){
    if(!x.offsetWidth)continue;
    let q=x.getBoundingClientRect();
    if(q.right>r.right+2||q.left<r.left-2||q.bottom>r.bottom+2||q.top<r.top-2)bad.add(name+'-'+(x.id||x.tagName));
   }
 }
 for(const pair of PAIRS){
  state.uiLang=state.srcLang=pair.src;state.dstLang=pair.dst;
  marketBook().run=null;marketBook().missed=[250];navigate('map');test('map');
  startPrices();test('prices');
  const pricePositions=()=>[...main.querySelectorAll('[data-price]')].map(b=>b.offsetLeft);
  const positions=pricePositions();
  $('[data-price]').click();test('answered');
  if(tablet){
    if(pricePositions().some((left,i)=>left!==positions[i]))bad.add('moved-prices');
    const run=marketBook().run;
    for(const item of run.items)item.pick=item.n;
    run.index=run.items.length;renderPrices();test('summary');
    run.items=run.items.slice(0,1);run.index=1;renderPrices();test('single-summary');
  }
  for(const id of ['shop_game','dalapay','receipt','safe']){navigate('map');$('[data-section=trainers]').click();test('trainers');$('[data-open-game='+id+']').click();test(id)}
  safeState.history=Array(9).fill({guess:77,dir:'higher'});safeState.tensHintShown=true;renderSafeGame();test('history');
  $('.history-turn:last-child').click();test('history-older');
  if(historyPage!==1)bad.add('history-navigation');
  $('.history-turn:first-child').click();
  if(tablet){
    safeState.status='won';renderSafeGame();test('safe-won');
    safeState.status='lost';renderSafeGame();test('safe-lost');
    initDalaPayRound();navigate('dalapay');dalaState.completed=true;renderDalaPayGame();test('dalapay-done');
  }
  shopState.range='years';initShopRound();navigate('shop_game');shopState.picked=shopState.targetParts;renderShopGame();test('years');
  shopState.solved=true;renderShopGame();test('yearsDone');
  if(tablet&&pair.dst==='ru'){
    const parts=NumeralFormatter.formatParts(2000,'ru','year');
    const options=[...parts,...NumeralFormatter.makeDistractors(parts,'ru',6-parts.length,'year')];
    Object.assign(shopState,{targetNum:2000,targetParts:parts,options,picked:[],solved:false});
    renderShopGame();test('year-2000');
  }
  initReceiptRound(335525);navigate('receipt');receiptState.picked=receiptState.targetParts;renderReceiptGame();test('picked');
  receiptState.step=3;renderReceiptGame();test('receipt-done');initReceiptRound(335525);
  receiptState.mode='pos';renderReceiptGame();test('pos');
  if(tablet){receiptState.step=3;receiptState.posInput='335525';renderReceiptGame();test('pos-done')}
  receiptState.mode='build';
  for(const tab of ['calc','kk','ru','en']){
    guideState.tab=tab;navigate('guide');
    if(tab==='calc'){for(const mode of ['num','year','phone']){guideState.mode=mode;guideState.value=mode==='num'?'999999':mode==='phone'?'7777777777':'1979';renderGuideView();test(mode)}}
    else {test('lesson');while(!$('.page-bar button:last-child').disabled){$('.page-bar button:last-child').click();test('lesson')}}
  }
  navigate('shop');test('shop');$('.profile-pages .page-bar button:last-child').click();test('stats');
  $('#btn-stats-help').click();test('stats-help',$('#modal-stats-help'));
  if(!$('#stats-help-body').textContent.includes('100%'))bad.add('stats-help-formula');
  $('#btn-close-stats-help').click();
  for(const [fn,id] of [[openSettingsModal,'settings'],[openPairModal,'pair'],[openTourModal,'tour'],[openPrivacyModal,'privacy']]){
    fn();const modal=$('#modal-'+id);test(id,modal);
    if(id==='settings'){
      $('#btn-pace-fast').click();test('fast',modal);
      $('#btn-pace-slow').click();test('slow',modal);
      modal.querySelector('.page-bar button:last-child').click();test('about',modal);
      if(!$('#btn-copy-card')||!$('.coffee-bank').textContent.includes('Freedom Bank'))bad.add('coffee-action');
    }
    if(id==='tour'){if(tourSlideIdx!==1)bad.add('repeat-tour');finishTour()}else modal.classList.add('hidden');
  }
 }
 for(const [role,heights] of Object.entries(sizes)){
   if(Math.max(...heights)-Math.min(...heights)>4)bad.add(role+'-height-varies-'+Math.min(...heights)+'..'+Math.max(...heights));
 }
 return [[...bad],Object.fromEntries(Object.entries(min).filter(x=>x[1]<.9))];
 });console.log(width,height,report);if(width===390){await ev("state.uiLang=state.srcLang='ru';state.dstLang='kk';navigate('map')");await shot('map390');await ev("guideState.tab='calc';guideState.mode='num';guideState.value='335525';navigate('guide')");await shot('translator390');await ev("guideState.tab='kk';navigate('guide')");await shot('lesson390')}assert.deepEqual(report[0],[]);
 if(width===390){
   await ev("state.uiLang=state.srcLang='ru';state.dstLang='kk';navigate('shop')");await shot('trophies390');
   await ev("document.querySelector('.profile-pages .page-bar button:last-child').click()");await shot('stats390');
   await ev("document.querySelector('#btn-stats-help').click()");await shot('stats-help390');
   await ev("document.querySelector('#btn-close-stats-help').click();openSettingsModal();document.querySelector('#modal-settings .page-bar button:last-child').click();window.__nativeBridge=window.NativeBridge;window.NativeBridge={copySupportCard:()=>window.__copied=true};document.querySelector('#btn-copy-card').click()");
   assert.equal(await ev('window.__copied'),true);await shot('about390');await ev('window.NativeBridge=window.__nativeBridge');
   await ev("document.querySelector('#modal-settings').classList.add('hidden');openSettingsModal()");await shot('settings390');await ev("document.querySelector('#modal-settings').classList.add('hidden')");
   for(const [id,name] of [['shop_game','trainer-shop390'],['dalapay','trainer-dalapay390'],['receipt','trainer-receipt390'],['safe','trainer-safe390']]){
     await ev(`navigate('map');document.querySelector('[data-section=trainers]').click();document.querySelector('[data-open-game=${id}]').click()`);await shot(name);
   }
 }
 if(width===320||width===640){await ev("state.uiLang=state.srcLang='ru';state.dstLang='kk';initReceiptRound(335525);navigate('receipt')");await shot('rc'+width);await ev("guideState.tab='kk';navigate('guide')");await shot('lesson'+width);await ev("navigate('map')");await shot('map'+width)}
}
// Check transient layout and empty/partial scores without persisting progress.
for(const [width,height] of [[320,520],[390,780],[640,320],[960,528],[1280,800]]){
 await p.setViewportSize({width,height});
 const report=await p.evaluate(()=>{
   const $=s=>document.querySelector(s);
   state.uiLang=state.srcLang='ru';state.dstLang='kk';
   initReceiptRound(335525);navigate('receipt');
   showToast('Выберите слова по порядку','error');layoutScreen();
   const toast=$('#toast').getBoundingClientRect();
   const header=$('header').getBoundingClientRect();
   const safe=toast.bottom<=$('main').getBoundingClientRect().top+1 &&
      (toast.top>=header.bottom-1||toast.left>=header.right-1);
   const previous=state.stats;
   state.stats={prices:{ok:4,err:1}};
   navigate('shop');$('.profile-pages .page-bar button:last-child').click();layoutScreen();
   const empty=document.querySelectorAll('.no-attempts').length;
   const score=$('.accuracy').textContent;
   state.stats=previous;
   return {safe,empty,score,hidden:$('#toast').classList.contains('hidden')};
 });
 assert.deepStrictEqual(report,{safe:true,empty:5,score:'80%',hidden:true},width+'x'+height+JSON.stringify(report));
}
// Rotate a live round in both directions, then resize the open lesson.
await p.setViewportSize({width:800,height:1280});
await ev("state.srcLang=state.uiLang='ru';state.dstLang='kk';receiptState.mode='build';initReceiptRound(335525);navigate('receipt')");
const pick=async word=>p.locator('[data-rc-pick]:enabled').filter({hasText:new RegExp('^\\s*'+word+'\\s*$')}).first().click();
for(const word of ['үш','жүз'])await pick(word);
await p.setViewportSize({width:1280,height:800});
assert.equal(await ev("receiptState.picked.map(x=>x.text).join(' ')"),'үш жүз');
for(const word of ['отыз','бес','мың'])await pick(word);
await click('#btn-rc-check');
await p.setViewportSize({width:800,height:1280});
for(const word of ['бес','жүз','жиырма','бес'])await pick(word);
await click('#btn-rc-check');
assert.equal(await ev('receiptState.step'),3);
await ev("guideState.tab='kk';navigate('guide')");
await click('.lesson-pages .page-bar button:last-child');
const pageTitle=()=>p.locator('.lesson-pages h3:visible').innerText();
const title=await pageTitle();
for(const [width,height] of [[1024,768],[600,800],[480,800],[800,1280]]){
  await p.setViewportSize({width,height});
  assert.equal(await pageTitle(),title);
  assert.equal(await p.locator('#btn-lp-play:visible').count(),1);
  assert.equal(await p.locator('.lesson-cover:visible').count(),width>height||height>=1160?1:0);
}
// Simulate the reduced viewport above the Android keyboard. Typing must
// preserve focus and the selected output, including repeated digits.
await p.setViewportSize({width:360,height:720});
await ev("state.srcLang=state.uiLang='ru';state.dstLang='kk';guideState.tab='calc';guideState.mode='num';guideState.output='kk';navigate('guide')");
const input=p.locator('#inp-guide');
await input.fill('');
await p.setViewportSize({width:360,height:350});
await input.pressSequentially('335525');
assert.equal(await ev("document.activeElement.id"),'inp-guide');
assert.equal(await input.inputValue(),'335525');
assert.equal((await p.locator('[data-output=kk]').innerText()).replace(/\s+/g,''),'Үшжүзотызбесмыңбесжүзжиырмабес');
assert.ok(await ev("document.querySelector('[data-output=kk]').getBoundingClientRect().bottom<=innerHeight"));
await p.setViewportSize({width:360,height:720});
await ev("initDalaPayRound();navigate('dalapay')");
await p.locator('#inp-custom-phone').fill('7771230509');
await p.setViewportSize({width:360,height:350});
await click('#btn-set-custom-phone');
assert.equal(await ev("dalaState.blocks.join('')"),'7771230509');
// Tablet IME and multi-window resizing must leave the input usable.
await p.setViewportSize({width:1280,height:800});
await ev("initDalaPayRound();navigate('dalapay')");
await p.locator('#inp-custom-phone').fill('7771230508');
await p.setViewportSize({width:1280,height:460});
await click('#btn-set-custom-phone');
assert.equal(await ev("dalaState.blocks.join('')"),'7771230508');
await p.setViewportSize({width:800,height:1280});
await ev("guideState.tab='calc';guideState.mode='num';guideState.output='kk';navigate('guide')");
await input.fill('');
await p.setViewportSize({width:800,height:600});
await input.pressSequentially('335525');
assert.equal(await ev("document.activeElement.id"),'inp-guide');
assert.equal(await input.inputValue(),'335525');
assert.ok(await ev("document.querySelector('[data-output=kk]').getBoundingClientRect().bottom<=innerHeight"));
// Verify bridge requests independently of sound. Motor output requires a real device.
await p.setViewportSize({width:390,height:780});
await ev(`window.hapticCalls=[];window.savedBridge=window.NativeBridge;
 window.NativeBridge={haptic:t=>hapticCalls.push(t),hasVibrator:()=>true};
 state.soundOn=false; state.vibrationOn=true; state.srcLang=state.uiLang='ru';
 openSettingsModal();hapticCalls.length=0`);
const pulses=()=>ev('hapticCalls.splice(0)');
await click('#btn-test-vibe');
await p.waitForTimeout(40);
assert.deepStrictEqual(await pulses(),['test']);
await click('#set-chk-vibe');
assert.ok(await p.locator('#btn-test-vibe').isDisabled());
await ev("playTone('click');playTone('ok');playTone('err')");
assert.deepStrictEqual(await pulses(),[]);
await click('#set-chk-vibe');
assert.deepStrictEqual(await pulses(),['test']);
await ev('window.NativeBridge.hasVibrator=()=>false');
await click('#btn-test-vibe');
assert.deepStrictEqual(await pulses(),[]);
assert.ok((await p.locator('#toast').innerText()).includes('Вибромотор'));
for (const [width,height] of [[800,1280],[1280,800],[960,528],[390,780]]) {
  await p.setViewportSize({width,height});
  for (const language of ['ru','kk','en']) {
    await p.evaluate(lang=>{state.uiLang=lang;openSettingsModal();layoutScreen();playTone('ok')},language);
    assert.equal(await p.locator('#vibe-unavailable:visible').count(),1);
    assert.equal(await p.locator('#btn-test-vibe,#set-chk-vibe').count(),0);
    assert.equal(await ev('state.vibrationOn'),true);
    assert.deepStrictEqual(await pulses(),[]);
    assert.ok(await ev("document.querySelector('#modal-settings>div').getBoundingClientRect().bottom<=innerHeight"));
  }
}
await p.setViewportSize({width:390,height:780});
await ev("state.uiLang='ru';window.NativeBridge.hasVibrator=()=>true;openSettingsModal()");
assert.ok(await p.locator('#btn-test-vibe').isEnabled());
await ev("document.querySelector('#modal-settings').classList.add('hidden'); window.NativeBridge.hasVibrator=()=>true; state.dstLang='kk';initReceiptRound(335525);navigate('receipt');hapticCalls.length=0");
await pick('үш');
await p.waitForTimeout(40);
assert.deepStrictEqual(await pulses(),['click']);
await pick('мың');
await p.waitForTimeout(40);
assert.deepStrictEqual(await pulses(),['err']);
await ev("window.NativeBridge=window.savedBridge");
console.log(errors);assert.equal(errors.length,0)

}finally{await b.close()}})()
