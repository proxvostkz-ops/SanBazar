const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const url=require('url').pathToFileURL(__dirname+'/../app/src/main/assets/www/index.html').href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu']});
 const errors=[];
 try{
  const p=await browser.newPage({viewport:{width:390,height:780},hasTouch:true});
  p.setDefaultTimeout(3000);
  p.on('pageerror',e=>errors.push(e.message));
  const ev=code=>p.evaluate(code);
  const shot=async name=>{await p.waitForTimeout(230);await p.screenshot({path:__dirname+'/atlas-'+name+'.png'})};
  await p.goto(url);
  for(const lang of ['ru','kk','en']){
    await ev('localStorage.clear();state=defaultState();currentView="map"');
    await p.reload();
    if(lang==='ru')await shot('language');
    await p.mouse.click(4,4);await p.keyboard.press('Escape');
    assert.equal(await ev('window.handleNativeBack()'),true);
    assert.equal(await ev('document.querySelectorAll("#tour-body button").length'),3);
    assert.ok(await ev('el("main-content").closest("[inert]")!==null'));
    await p.reload();
    assert.equal(await ev('tourSlideIdx'),0);
    await p.click('[data-language='+lang+']');
    const headings={
      ru:['Школа','Тренажёры','Шпаргалка','Ежедневный квест','Мои результаты','С чего начнём?'],
      kk:['Мектеп','Жаттығулар','Анықтама','Күнделікті квест','Нәтижелерім','Неден бастаймыз?'],
      en:['School','Practice','Guide','Daily quest','My results','Where shall we start?']
    }[lang];
    assert.equal(await p.locator('[data-section=school] strong').innerText(),headings[0]);
    const checkCopy=async i=>{
      assert.equal(await p.locator('#tour-heading').innerText(),headings[i-1]);
      assert.equal(await p.locator('#tour-body').getAttribute('lang'),lang);
      const copy=await p.locator('#tour-body').innerText();
      if(lang==='en')assert.doesNotMatch(copy,/\p{Script=Cyrillic}/u);
      if(lang==='kk')assert.doesNotMatch(copy,/Далее|Закрыть|Выбрать старт|Пропустить|Знаю основы/);
    };
    await ev('state.soundOn=false;saveState()');
    if(lang==='ru')await shot('tour');
    for(let i=1;i<=5;i++){
      assert.equal(await ev('tourSlideIdx'),i);
      assert.equal(await ev('state.uiLang'),lang);
      if(i===3){
        await ev('state.uiLang="ru";saveState()');
        await p.reload();
      }
      await checkCopy(i);
      if(i>1){
        await p.tap('#btn-tour-prev');
        await checkCopy(i-1);
        await p.tap('#btn-tour-next');
        await checkCopy(i);
      }
      await p.click('#btn-tour-next')
    }
    if(lang==='ru')await shot('routes');
    assert.equal(await p.locator('[data-route]').count(),4);
    await checkCopy(6);
    await p.reload();
    await p.click('[data-route=trainers]');
    assert.equal(await ev('currentView'),'trainers');
    await p.reload();
    assert.ok(await ev('currentView==="map"&&el("modal-tour").classList.contains("hidden")&&!el("portal")&&!!el("top-settings")'));
    assert.equal(await ev('state.uiLang'),lang);
    const tiles=await p.locator('[data-section]').evaluateAll(list=>list.map(b=>b.dataset.section));
    assert.deepEqual(tiles,['school','trainers','stories','review','treasure','results']);
    for(const id of tiles){
      await p.click('[data-section='+id+']');
      assert.equal(await ev('currentView'),id);
      await p.click('#atlas-back');
    }
    await p.click('#btn-lang-pair');
    await p.click('[data-set-pair=en_ru]');
    assert.equal(await ev('state.uiLang'),lang);
    await ev('openSettingsModal()');await p.click('#btn-set-replay-tour');assert.equal(await ev('tourSlideIdx'),1);
    for(let i=1;i<=5;i++){await checkCopy(i);await p.click('#btn-tour-next')}
    assert.equal(await p.locator('[data-route]').count(),0);
    assert.ok(await ev('el("modal-tour").classList.contains("hidden")'));
  }
  const sizes=[[320,520],[360,640],[390,780],[412,860],[640,320],[740,360],[600,800],[600,960],[768,1024],[800,1280],[1024,1366],[800,500],[960,528],[960,600],[1024,640],[1024,768],[1280,800],[1366,1024],[480,800],[600,600],[600,759],[700,640],[800,600],[840,700],[1024,460]];
  // Check every illustrated destination, including the optional price retry.
  const icons=await p.evaluate(async()=>{
    const seen=[];
    for(const view of ['map',...sectionIds]){
      navigate(view);
      if(view==='trainers'){marketBook().missed=[250];renderSection(view)}
      const pictures=[...document.querySelectorAll('.atlas-grid .scene img,.section-list .row-art img')];
      await Promise.all(pictures.map(img=>img.decode()));
      seen.push(...pictures.map(img=>img.getAttribute('src')));
    }
    marketBook().missed=[];
    return [seen.length,new Set(seen).size,seen.includes('art/hen.svg')];
  });
  assert.deepEqual(icons,[30,30,true]);
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height});
    const bad=await p.evaluate(()=>{
      const out=new Set();
      function check(host,key){
        layoutScreen();
        const box=host.getBoundingClientRect();
        for(const child of host.querySelectorAll('button,h2,strong,small,p,time,.intro-art,.scene,.row-art')){
          const r=child.getBoundingClientRect();
          if(!r.width||!r.height||r.left<box.left-1||r.right>box.right+1||r.top<box.top-1||r.bottom>box.bottom+1||child.scrollHeight>child.clientHeight+3||child.scrollWidth>child.clientWidth+3){
            out.add(key+' '+child.tagName+' '+(child.className||child.textContent.slice(0,18))+' '+(child.scrollHeight-child.clientHeight)+' '+(child.scrollWidth-child.clientWidth))
          }
        }
      }
      for(const lang of ['kk','en','ru']){
        state.uiLang=lang;
        openTourModal(true);firstTour=true;
        for(let i=0;i<=6;i++){tourSlideIdx=i;renderTourSlide();check(el('modal-tour'),'tour'+i)}
        firstTour=false;finishTour();
        for(const id of ['map',...sectionIds]){
          navigate(id);check(el('main-content'),id);
          if(id==='trainers'){marketBook().missed=[250];renderSection(id);check(el('main-content'),id);marketBook().missed=[]}
        }
      }
      navigate('map');return [...out]
    });
    if(bad.length)errors.push([width,height,bad.slice(0,6)]);
    if([390,640,1280,800].includes(width)&&[780,320,800,1280].includes(height)){
      await shot('map'+width);await p.click('[data-section=trainers]');await shot('trainers'+width);await p.click('#atlas-back')
    }
  }
  console.log('Atlas layouts',sizes.length,JSON.stringify(errors.slice(0,10)));
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
