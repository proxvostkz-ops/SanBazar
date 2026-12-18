const {chromium}=require('playwright'),assert=require('assert');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--disable-gpu']});try{
const p=await b.newPage({viewport:{width:390,height:844}}),errors=[];
p.setDefaultTimeout(2800);p.on('pageerror',e=>errors.push(e.message));await p.goto(require('url').pathToFileURL(__dirname+'/../app/src/main/assets/www/index.html').href);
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
for(const [width,height] of [[320,520],[360,640],[390,780],[640,320],[740,360],[768,1024],[1024,640]]){
 await p.setViewportSize({width,height});
 const report=await p.evaluate(()=>{
 const $=s=>document.querySelector(s),main=$('main'),min={},bad=new Set();
 function test(name,host=main){
   layoutScreen();let el=host.firstElementChild,r=host.getBoundingClientRect(),a=el.getBoundingClientRect();
   let z=+el.style.zoom||1;min[name]=Math.min(min[name]||1,z);
   if(a.bottom>r.bottom+1||a.right>r.right+1||host.scrollHeight>host.clientHeight+1||host.scrollWidth>host.clientWidth+1)bad.add(name+'-extent');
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
  startPrices();test('prices');document.querySelector('[data-price]').click();test('answered');
  for(const id of ['shop_game','dalapay','receipt','safe']){navigate('map');$('[data-open-game='+id+']').click();test(id)}
  safeState.history=Array(9).fill({guess:77,dir:'higher'});safeState.tensHintShown=true;renderSafeGame();test('history');
  shopState.range='years';initShopRound();navigate('shop_game');shopState.picked=shopState.targetParts;renderShopGame();test('years');
  shopState.solved=true;renderShopGame();test('yearsDone');
  initReceiptRound(335525);navigate('receipt');receiptState.picked=receiptState.targetParts;renderReceiptGame();test('picked');
  receiptState.mode='pos';renderReceiptGame();test('pos');receiptState.mode='build';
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
      modal.querySelector('.page-bar button:last-child').click();test('about',modal);
      if(!$('#btn-copy-card')||!$('.coffee-bank').textContent.includes('Freedom Bank'))bad.add('coffee-action');
    }
    modal.classList.add('hidden');
  }
 }
 return [[...bad],Object.fromEntries(Object.entries(min).filter(x=>x[1]<.9))];
 });console.log(width,report);if(width===390){await ev("state.uiLang=state.srcLang='ru';state.dstLang='kk';navigate('map')");await shot('map390');await ev("guideState.tab='calc';guideState.mode='num';guideState.value='335525';navigate('guide')");await shot('translator390');await ev("guideState.tab='kk';navigate('guide')");await shot('lesson390')}assert.deepEqual(report[0],[]);
 if(width===390){
   await ev("state.uiLang=state.srcLang='ru';state.dstLang='kk';navigate('shop')");await shot('trophies390');
   await ev("document.querySelector('.profile-pages .page-bar button:last-child').click()");await shot('stats390');
   await ev("document.querySelector('#btn-stats-help').click()");await shot('stats-help390');
   await ev("document.querySelector('#btn-close-stats-help').click();openSettingsModal();document.querySelector('#modal-settings .page-bar button:last-child').click();window.__nativeBridge=window.NativeBridge;window.NativeBridge={copySupportCard:()=>window.__copied=true};document.querySelector('#btn-copy-card').click()");
   assert.equal(await ev('window.__copied'),true);await shot('about390');await ev('window.NativeBridge=window.__nativeBridge');
   await ev("document.querySelector('#modal-settings').classList.add('hidden');openSettingsModal()");await shot('settings390');await ev("document.querySelector('#modal-settings').classList.add('hidden')");
   for(const [id,name] of [['shop_game','trainer-shop390'],['dalapay','trainer-dalapay390'],['receipt','trainer-receipt390'],['safe','trainer-safe390']]){
     await ev(`navigate('map');document.querySelector('[data-open-game=${id}]').click()`);await shot(name);
   }
 }
 if(width===320||width===640){await ev("state.uiLang=state.srcLang='ru';state.dstLang='kk';initReceiptRound(335525);navigate('receipt')");await shot('rc'+width);await ev("guideState.tab='kk';navigate('guide')");await shot('lesson'+width);await ev("navigate('map')");await shot('map'+width)}
}
console.log(errors);assert.equal(errors.length,0)

}finally{await b.close()}})()
