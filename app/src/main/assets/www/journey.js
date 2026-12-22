'use strict';
// One adaptive sheet for all secondary flows. Controls are rebound on every page.
const el=id=>document.getElementById(id);
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const code=lang=>LANG_NAMES[lang].code;
const target=()=>code(state.dstLang);
const act=(label,run,kind='')=>({label,run,kind});
const group=(...a)=>a.filter(Boolean);
let panelBack=()=>{}, returnFocus;
function closePanel(){
  if(!el('journey'))return;
  stopAllSpeech();el('journey').remove();el('app').removeAttribute('inert');
  returnFocus?.focus?.({preventScroll:true});refreshPortal();
}
function sheet(title,body,actions=[],back=closePanel,footer='',layout=''){
  let layer=el('journey');
  if(!layer){
    returnFocus=document.activeElement;
    layer=document.createElement('div');layer.id='journey';
    document.body.append(layer);el('app').setAttribute('inert','');
  }
  stopAllSpeech();panelBack=back;
  layer.ontouchstart=null;layer.ontouchend=null;
  layer.innerHTML=`<section role="dialog" aria-modal="true" aria-labelledby="journey-title" class="${layout}">
    <header><button id="jback" aria-label="${t('back_map')}">‹</button><h2 id="journey-title">${title}</h2><button id="jclose" aria-label="${say('Закрыть','Жабу','Close')}">×</button></header>
    <main>${body}</main>
    ${actions.length?'<div class="jactions">'+actions.map((a,i)=>`<button data-act="${i}" class="${a.kind||''}">${a.label}</button>`).join('')+'</div>':''}
    ${footer?'<footer>'+footer+'</footer>':''}</section>`;
  el('jclose').onclick=closePanel;el('jback').onclick=back;
  layer.onclick=e=>{if(e.target===layer)closePanel()};
  layer.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{if(b.isConnected)actions[+b.dataset.act].run()});
  layer.querySelector('section').tabIndex=-1;layer.querySelector('section').focus({preventScroll:true});
  layer.style.height=(visualViewport?.height||innerHeight)+'px';
  layer.style.top=(visualViewport?.offsetTop||0)+'px';
  fitSheet();
}
function fitSheet(){
  const layer=el('journey');if(!layer)return;
  const box=layer.firstElementChild;
  box.style.zoom='1';
  const room=layer.clientHeight-20;
  if(box.scrollHeight>room)box.style.zoom=String(Math.min(1,room/(box.scrollHeight+6)));
}
function banner(title,subtitle='',img=''){
  return `<div class="jbanner">${img?`<img src="${img}" alt="">`:''}<div><h3>${title}</h3><p>${subtitle}</p></div></div>`;
}
function pagesOf(title,items,make,back,page=0,size=6,intro='',extra=[]){
  const max=Math.max(1,Math.ceil(items.length/size));
  const go=p=>pagesOf(title,items,make,back,p,size,intro,extra);
  const actions=items.slice(size*page,size*(page+1)).map((x,i)=>make(x,i+page*size,()=>go(page)));
  sheet(title,intro||'',actions.concat(extra),back,max>1?`<button id="jprev" ${page?'':'disabled'}>‹</button><b>${page+1} / ${max}</b><button id="jnext" ${page+1<max?'':'disabled'}>›</button>`:'','cards');
  if(max>1){el('jprev').onclick=()=>go(page-1);el('jnext').onclick=()=>go(page+1)}
}
const listen=(phrase,mode='fast',lang=state.dstLang)=>act('🔊 '+(mode==='slow'?say('По словам','Сөзбен','Slow'):say('Послушать','Тыңдау','Listen')),()=>speakText(phrase,lang,mode));
const again=()=>say('Ещё раз','Қайталау','Retry');
const nextText=()=>say('Дальше →','Келесі →','Next →');
function refreshPortal(){
  const b=el('portal');if(!b)return;
  const game=gameState();
  b.hidden=!!game&&doneGame(currentView,game);
  b.textContent=currentView==='map'&&!state.onboarded&&!state.lastPlayDate?say('Старт','Бастау','Start'):currentView==='guide'?say('Академия','Академия','Academy'):
    currentView==='shop'?say('Профиль','Бейін','Profile'):
    currentView==='map'?(state.chests?'🎁 '+state.chests:say('Квесты','Квесттер','Quests')):
    say('Помощь','Көмек','Help');
  b.onclick=currentView==='map'&&!state.onboarded&&!state.lastPlayDate?welcome:currentView==='guide'?studyMenu:currentView==='shop'?collectionMenu:currentView==='map'?challengeMenu:currentView==='prices'?priceHelp:helpMenu;
}
function initPortal(){
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&el('journey'))panelBack()});
  document.addEventListener('click',e=>{
    if(e.isTrusted||!directHint){
      if(e.target.closest('#btn-game-hint')){
        e.preventDefault();e.stopImmediatePropagation();helpMenu();return;
      }
    }
  },true);
  new MutationObserver(()=>{refreshPortal()}).observe(el('main-content'),{childList:true});
  window.visualViewport?.addEventListener('resize',()=>{
    const layer=el('journey');if(!layer)return;
    layer.style.height=visualViewport.height+'px';layer.style.top=visualViewport.offsetTop+'px';fitSheet()
  });
  if(!state.onboarded&&!state.lastPlayDate&&!safeGet('sanbazar_profile_v1_guest')){
    // Keep first access non-blocking, including during the original app tour.
    el('portal').textContent=say('Старт','Бастау','Start');el('portal').onclick=welcome;
  }
}
let directHint=false;
function helpMenu(){
  const g=gameState();
  if(!g||doneGame(currentView,g))return;
  const tiles=currentView==='shop_game'||(currentView==='receipt'&&g.mode==='build');
  const phone=currentView==='dalapay';
  const cost=state.hints?'💡 '+state.hints:'10 🪙';
  sheet(say('Помощь','Көмек','Help'),banner(target()+' · '+state.coins+' 🪙',say('С правилом награда полная. С подсказкой — половина.','Ереже үшін толық, көмекпен жарты сыйлық.','Full reward with a rule, half with a hint.')),group(
    act(say('Вспомнить правило','Ережені еске түсіру','Show rule'),()=>rulePage(g)),
    tiles&&act(say('Значение слова','Сөз мағынасы','Word value')+' · 5 🪙',()=>wordPicker(g)),
    act((tiles?say('Следующее слово','Келесі сөз','Next word'):phone?say('Первая цифра','Бірінші цифр','First digit'):currentView==='safe'?say('Сузить диапазон','Аралықты азайту','Narrow range'):say('Две цифры','Екі цифр','Two digits'))+' · '+cost,()=>{
      closePanel();directHint=true;try{el('btn-game-hint')?.click()}finally{directHint=false;checkpoint()}
    },'gold'),
    act(say('Решение · без награды','Шешімі · сыйлықсыз','Solution · no reward'),()=>solution(g)),
    act(say('Новое задание','Жаңа тапсырма','New round'),()=>{closePanel();resumeGame(currentView,true);renderView()}),
    act(t('nav_guide'),()=>dictionary(0,0,helpMenu))
  ));
}
function rulePage(g){
  const kind=currentView==='dalapay'?9:currentView==='safe'?2:g.mode==='year'?10:currentView==='receipt'?6:g.targetNum>=100?4:3;
  const l=lessons()[kind];
  sheet(l.name,banner(l.example,l.rule,ASSETS.marmot),[listen(l.word,'slow'),listen(l.word),act(t('nav_guide'),()=>dictionary(0,0,helpMenu)),act(mc(3),closePanel,'green')],helpMenu);
}
function solution(g){
  g.shown=true;roundUsedHint=true;state.cleanStreak=0;checkpoint();
  const answer=g.blocks?g.blocks.map(b=>NumeralFormatter.formatPhoneBlock(b,state.dstLang)).join(', '):
    g.groups?g.groups.flat().map(w=>w.text).join(' '):g.targetParts?g.targetParts.map(w=>w.text).join(' '):fmt(g.secret);
  const num=g.blocks?g.blocks.join(' '):g.amount||g.secret||g.targetNum;
  sheet(say('Разбор','Шешім','Solution'),banner(num,answer),[listen(answer,'slow'),listen(answer),act(mc(3),closePanel,'green')],helpMenu)
}
function wordValue(text){
  const normalize=s=>s.toLowerCase().replace(/[ -]/g,'');
  const match=normalize(text);
  const basic=[...Array.from({length:100},(_,i)=>i),...Array.from({length:9},(_,i)=>(i+1)*100),1000];
  const alt={'жүз':100,'мың':1000,'тысяча':1000,'тысячи':1000,'тысяч':1000,'hundred':100,'thousand':1000,'одна':1,'две':2,'жыл':say('год','жыл','year'),'год':say('год','жыл','year')};
  if(alt[match])return alt[match];
  for(const n of [1000,2000,3000,4000,5000,6000,7000,8000,9000]){
    for(const mode of ['cardinal','year'])if(NumeralFormatter.formatParts(n,state.dstLang,mode)[0]?.text.toLowerCase().replaceAll(' ','')===match)return n;
  }
  for(const n of basic){
    if(normalize(fmt(n))===match)return n;
    for(const p of NumeralFormatter.formatParts(n,state.dstLang,'year'))if(normalize(p.text)===match)return n;
  }
  return null;
}
function tileLabel(g,opt){
  return (g.reveals?.[opt.id]!=null?'<b>'+escapeText(g.reveals[opt.id])+' · </b>':'')+opt.text;
}
function wordPicker(g){
  const options=g.options.filter(o=>!g.picked.some(p=>p.id===o.id)&&!g.eliminatedIds.includes(o.id));
  if(!options.length)return showToast(say('Проверьте ответ','Жауапты тексеріңіз','Check your answer'));
  pagesOf(say('Выберите слово','Сөз таңдаңыз','Choose a word'),options,o=>act(tileLabel(g,o),()=>{
    const val=wordValue(o.text);
    if(val===null)return showToast(say('См. правило','Ережені қараңыз','See rule'));
    if(g.reveals[o.id]==null){
      if(state.coins<5)return showToast(t('not_enough'),'error');
      state.coins-=5;roundUsedHint=true;state.cleanStreak=0;g.reveals[o.id]=val;checkpoint();updateHUD();
    }
    closePanel();renderView();speakText(o.text,state.dstLang,'fast')
  }),helpMenu,0,6,banner('5 🪙',say('За одно слово','Бір сөз үшін','Per word')));
}
let statFilter='';
const filterLabel=()=>statFilter?code(statFilter):say('Все','Бәрі','All');
function chooseStats(){
  const view=lang=>{statFilter=lang;closePanel();renderMyShopView();document.querySelector('.profile-pages .page-bar button:last-child').click()};
  sheet(t('shop_mastery'),banner(filterLabel(),say('Ранние попытки входят только в общий итог.','Бұрынғы жауаптар жалпы есепте.','Earlier attempts are in All only.')),
    ['', 'kk','ru','en'].map(l=>act(l?LANG_NAMES[l][state.uiLang]:say('Все','Бәрі','All'),()=>view(l),l===statFilter?'green':'' ))
      .concat(act(say('Подробно','Толығырақ','More'),()=>details(statFilter))));
}
function details(lang){
  const rows=Object.values(statsFor(lang)),sum=k=>rows.reduce((n,s)=>n+(s[k]||0),0);
  const elapsed=sum('ms'),seconds=sum('timed')?Math.round(elapsed/sum('timed')/1000):0;
  const ok=sum('ok'),total=ok+sum('err'),first=sum('first');
  const words=Object.entries(state.directions).filter(([k])=>!lang||k.endsWith('_'+lang)).flatMap(([,v])=>Object.values(v.words));
  const pct=(n,d)=>d?Math.round(n*100/d)+'%':'—';
  sheet(filterLabel(),banner(pct(ok,total)+' · '+ok+' / '+total,say('Точность с версии 2.0','2.0 нұсқасынан бері','Accuracy since 2.0'))+
    `<p>${say('С первой попытки без помощи','Көмексіз бірден','First try without help')} · ${pct(first,ok)} (${first}/${ok})</p>
    <p>${say('С подсказкой','Көмекпен','With help')} · ${sum('help')}</p>
    <p>${say('Среднее время','Орташа уақыт','Average time')} · ${seconds?seconds+' '+say('сек','сек','sec'):'—'}</p><p>${say('Освоено примеров','Меңгерілгені','Mastered examples')} · ${words.filter(x=>x.level===5).length}</p>`,
    [act(say('Мои ошибки','Қателерім','My mistakes')+' · '+target(),()=>reviewMenu()),act('ⓘ '+t('shop_mastery'),()=>{closePanel();openStatsHelpModal()})],chooseStats);
}
