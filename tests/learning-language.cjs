const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:360,height:640}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(require('url').pathToFileURL(__dirname+'/../app/src/main/assets/www/index.html').href);
  await page.click('[data-language=ru]');await page.click('#btn-tour-close');await page.click('[data-route=trainers]');
  await page.evaluate(()=>{
    state.soundOn=state.vibrationOn=false;
    function locked(){
      const before=pairKey(),ui=state.uiLang;
      el('btn-lang-pair').click();
      if(!el('modal-pair').classList.contains('hidden'))throw Error('pair unlocked '+currentView);
      openSettingsModal();
      if(!el('ui-language').disabled)throw Error('interface unlocked '+currentView);
      el('ui-language').value='en';el('ui-language').dispatchEvent(new Event('change'));
      if(state.uiLang!==ui||pairKey()!==before)throw Error('changed');
      el('modal-settings').classList.add('hidden')
    }
    for(const game of games){
      document.querySelector('[data-open-game="'+game+'"]').click();locked();navigate('trainers')
    }
    navigate('map');el('prices-start').click();
    if(!el('app').inert||!languageLocked())throw Error('quest unlocked');
    closePanel();navigate('trainers');
    for(const [pair,n] of [['ru_kk',1],['kk_ru',1],['ru_en',3],['en_kk',1]]){
      el('btn-lang-pair').click();
      document.querySelector('[data-set-pair="'+pair+'"]').click();
      document.querySelector('[data-open-game=prices]').click();locked();
      for(let i=0;i<n;i++){
        const run=marketBook().run;
        document.querySelector('[data-price="'+run.items[run.index].n+'"]').click();
        el('price-next').click()
      }
      el('price-back').click()
    }
    saveState();
  });
  await page.reload();
  const results=await page.evaluate(()=>{
    navigate('results');sectionEntries('results')[0].open();
    return ['kk','ru','en',''].map((lang,i)=>{
      el('stat-filter').click();el('journey').querySelector('[data-act="'+[1,2,3,0][i]+'"]').click();
      return [statFilter,completedFor(lang),document.querySelector('.mastery > div').innerText.includes('✓ '+completedFor(lang))];
    })
  });
  assert.deepEqual(results,[['kk',2,true],['ru',1,true],['en',3,true],['',6,true]]);
  assert.deepEqual(errors,[]);console.log('Trainer language lock and per-language answers passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
