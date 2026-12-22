const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu']});
 try{
  const p=await browser.newPage({viewport:{width:390,height:780}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(require('url').pathToFileURL(__dirname+'/../app/src/main/assets/www/index.html').href);
  await p.click('[data-language=ru]');await p.click('#btn-tour-close');await p.click('[data-route=test]');
  await p.evaluate(()=>{
    const check=(v,msg)=>{if(!v)throw Error(msg)};
    const click=s=>document.querySelector(s).click();
    const act=i=>click('#journey [data-act="'+i+'"]');
    state.soundOn=false;
    for(let i=0;i<5;i++)act(0);
    check(!profile().passed.length&&!state.xp,'placement awards');
    closePanel();openTourModal();handleNativeBack();
    check(el('modal-tour').classList.contains('hidden'),'replay back');
    navigate('trainers');click('[data-open-game=dalapay]');
    check(el('chk-dp-audio').disabled&&!el('btn-dp-listen-big'),'muted');
    handleNativeBack();click('[data-open-game=shop_game]');click('[data-shop-range=years]');click('#portal');
    check(shopState.mode==='year','lost range');
    click('#btn-back-map');check(currentView==='trainers','back');
    click('[data-open-game=safe]');
    for(const n of [safeState.secret===safeState.minVal?safeState.maxVal:safeState.minVal,safeState.secret]){
      safeState.input=String(n);click('[data-sf-key=ok]')
    }
    check(profile().stats.safe.first===0,'first guess');
    navigate('guide');el('inp-guide').value='924';el('inp-guide').dispatchEvent(new Event('input'));
    for(const id of ['num','year','num'])click('[data-g-mode='+id+']');
    check(el('inp-guide').value==='924','draft');
    dictionary(7,1);click('[data-num]');act(2);
    const fav=profile().stars[0];check(fav.g===7&&fav.n===2024,'year');
    cards(profile().stars);act(0);check(el('journey').innerText.includes('жыл'),'favourite context');
    navigate('results');chooseStats();act(1);check(currentView==='shop'&&showStats&&statFilter==='kk','stats');
    handleNativeBack();check(currentView==='results','stats origin');
    navigate('map');const d=profile();
    d.shift={slot:shiftSlot()-1,kind:2,index:4,items:[0,0,0,0,{k:2,n:705}]};
    check(shiftInfo().done===0,'stale slot');startShift();closePanel();
    check(d.previous.index===4&&d.shift.index===0,'previous');
    navigate('review');sectionEntries('review')[0].open();
    [...document.querySelectorAll('#journey [data-act]')].find(b=>b.textContent==='705 007').click();act(2);
    check(!d.previous&&d.shifts[shiftSlot()-1]&&d.shift.index===0,'previous reward');
    navigate('map');delete d.shift;d.shifts[shiftSlot()]=true;click('#prices-start');
    check(currentView==='map'&&el('journey').innerText.includes('5 / 5'),'quest complete');
    closePanel();state.dstLang='en';
    check(fmt(27)==='Twenty-seven','hyphen');
    for(const word of ['twenty-seven','twenty seven']){
      typing('test',27,closePanel,closePanel);el('written').value=word;el('written').onkeydown({key:'Enter'});
      check(el('journey').innerText.includes('✓'),'typing')
    }
    for(let n=1;n<100;n++){
      const a=nearby(n);check(a.length===3&&new Set(a).size===3&&a.some(x=>x<n)&&a.some(x=>x>n),'choices')
    }
    navigate('shop');
    const prices=[...document.querySelectorAll('[data-item]')].map(b=>allItems().find(x=>x.id===b.dataset.item).price);
    check(prices.length===36&&prices.every((v,j)=>!j||v>=prices[j-1]),'trophy order');
    check(document.querySelectorAll('header button').length===2&&!document.querySelector('header #portal'),'fixed header');
    click('[data-nav=dictionary]');check(el('dcat')&&el('journey'),'dictionary shortcut');closePanel();
    click('#top-settings');check(!el('modal-settings').classList.contains('hidden'),'settings');handleNativeBack();
    navigate('guide');el('inp-guide').value='1335525';el('inp-guide').dispatchEvent(new Event('input'));
    check(guideState.value==='1335525'&&document.querySelector('[data-output=kk]').textContent.includes('миллион'),'translator millions');
    navigate('shop');
    navigate('shop');state.coins=1999;click('[data-item=altyn]');act(1);
    check(state.coins===1999&&!state.trophies.includes('altyn'),'overspend');closePanel();
    state.coins=2000;click('[data-item=altyn]');const buy=el('journey').querySelector('.gold');buy.click();buy.click();closePanel();
    check(state.coins===0&&state.trophies.filter(x=>x==='altyn').length===1,'duplicate')
  });
  await p.reload();await p.evaluate(()=>navigate('shop'));
  assert.equal(await p.locator('[data-item=altyn].collected').count(),1);
  for(const [width,height] of [[320,520],[360,640],[390,780],[640,320],[740,360],[800,500],[960,600],[800,1280],[1024,768],[1280,800]]){
    await p.setViewportSize({width,height});
    assert.equal(await p.evaluate(()=>{
      layoutScreen();const box=el('main-content').getBoundingClientRect();
      return [...document.querySelectorAll('[data-item]')].filter(b=>{
        const r=b.getBoundingClientRect();
        return r.bottom<=box.bottom+1&&r.top>=box.top&&r.left>=box.left&&r.right<=box.right+1&&b.querySelector('svg').getBoundingClientRect().height>=16
      }).length
    }),36,width+'x'+height)
  }
  assert.deepEqual(errors,[]);console.log('Usability and 36-item showcase passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
