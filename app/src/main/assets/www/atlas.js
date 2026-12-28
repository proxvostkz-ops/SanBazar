'use strict';

const sectionIds=['school','trainers','stories','review','treasure','results'];
const schoolName=()=>say('Школа','Мектеп','School');
const trainerName=()=>say('Тренажёры','Жаттығулар','Practice');
const storyName=()=>say('Сюжетные квесты','Оқиғалы квесттер','Story quests');
const treasureName=()=>say('Сокровища степи','Дала қазынасы','Steppe treasures');
const resultsName=()=>say('Мои результаты','Нәтижелерім','My results');
const sections=[schoolName,trainerName,storyName,reviewTitle,treasureName,resultsName];
const dailyName=()=>say('Ежедневный квест','Күнделікті квест','Daily quest');

function renderMapView(){
  const d=profile(),info=shiftInfo();
  clockSlot=info.slot;
  const summaries=[
    lessonsTitle()+' · '+d.passed.length+'/12',
    '★ '+Object.values(state.stars).reduce((n,x)=>n+x,0)+'/12',
    say('Истории','Оқиғалар','Stories')+' · '+Object.values(d.quests).filter(x=>x===3).length+'/5',
    say('На сегодня','Бүгін','Due today')+' · '+trouble(true).length,
    say('Сундуки','Сандықтар','Chests')+' · '+(state.chests||0),
    (state.xp||0)+' XP'
  ];

  const root=el('main-content');
  root.innerHTML=`<div class="atlas">
    <button id="prices-start" class="daily" style="--scene:url('${ASSETS.map}')">
      <span class="daily-line"><time id="shift-clock">${shiftClock()}</time> · ${dailyName()}</span>
      <strong>${info.title}</strong>
      <span class="daily-score"><span>${info.done===5?'✓ ':''}${info.done}/5 ›</span>${practiceMeter()}</span>
      <span class="track"><i style="width:${20*info.done}%"></i></span>
    </button>
    <div class="atlas-grid">${sectionIds.map((id,i)=>`
      <button class="atlas-tile" data-section="${id}">
          <span class="scene" aria-hidden="true"><img alt=""></span>
        <span class="tile-copy"><strong>${sections[i]()}</strong><small>${summaries[i]}</small></span>
      </button>`).join('')}
    </div></div>`;
  Heroes.tiles(root,sectionIds);
  el('prices-start').onclick=()=>startShift();
  root.querySelectorAll('[data-section]').forEach(btn=>btn.onclick=()=>navigate(btn.dataset.section));
}
function trainingEntries(){
  const list=[
    ['shop_game',t('loc_shop_title'),'art/scales.jpg',mc(16)],
    ['dalapay',t('loc_phone_title'),'art/phone.jpg',mc(17)],
    ['receipt',t('loc_receipt_title'),'art/receipt.jpg',mc(18)],
    ['safe',t('loc_safe_title'),'art/safe.jpg',mc(19)]
  ].map(([id,title,img,subtitle])=>{
    const saved=savedGame(id);
    return {id,title,img,subtitle:saved&&!doneGame(id,saved)?'▶ '+mc(3):subtitle,
      open:()=>{resumeGame(id);navigate(id)}};
  });
  list.push({id:'prices',title:mc(0),img:'art/prices.jpg',subtitle:marketBook().run?'▶ '+mc(3):mc(6),open:startPractice});


  if(marketBook().missed.length&&!marketBook().run)list.push({title:mc(13),img:'art/missed.jpg',subtitle:String(marketBook().missed.length),open:()=>startPrices(true)});
  return list;
}
function sectionEntries(view){
  const d=profile();
  const old=d.shift&&d.shift.slot!==shiftSlot()?d.shift:d.previous;
  switch(view){
    case 'school':return [
      {title:lessonsTitle(),subtitle:target()+' · '+d.passed.length+'/12',img:'art/lessons.jpg',open:()=>lessonList()},
      {title:say('Карточки','Карталар','Flashcards'),subtitle:target()+' · 0–10',img:'art/cards.jpg',open:()=>cards(range(11))},
      {title:say('Избранное','Таңдаулы','Favourites'),subtitle:'★ '+d.stars.length,img:'art/favourites.jpg',open:()=>d.stars.length?cards(d.stars):emptyFavourites()},
      {title:reviewTitle(),subtitle:say('На сегодня','Бүгін','Due today')+' · '+trouble(true).length,img:'art/repeat.jpg',open:()=>navigate('review')}
    ];
    case 'trainers':return trainingEntries();
    case 'stories':return scenes().map(([title,img],i)=>({title,img,subtitle:(d.quests[i]||0)+'/3',open:()=>story(i,(d.quests[i]||0)%3)}));
    case 'review':return [
      ...(old?[{title:say('Прошлый квест','Өткен тапсырма','Previous quest'),img:'art/writing.jpg',subtitle:shiftTitle(old.kind)+' · '+old.index+'/5',open:()=>startShift(true)}]:[]),
      {title:say('На сегодня','Бүгін','Due today'),subtitle:String(trouble(true).length),img:'art/due.jpg',open:()=>reviewDrill(trouble(true))},
      {title:say('Работа над ошибками','Қатемен жұмыс','My mistakes'),subtitle:String(trouble().length),img:'art/detective.jpg',open:reviewMenu},
      {title:dictTitle(),subtitle:target(),img:'art/dictionary.jpg',open:()=>dictionary(0,0,closePanel)}
    ];
    case 'treasure':return [
      {title:say('Бонусные задания','Бонустық тапсырмалар','Bonus games'),subtitle:say('Сундуки','Сандықтар','Chests')+' · '+(state.chests||0),img:'art/bonus.jpg',open:bonusMenu},
      {title:say('Альбом выражений','Тіркестер жинағы','Phrase album'),subtitle:target()+' · '+d.album.length,img:'art/album.jpg',open:album},
      {title:say('Моя витрина','Менің сөрем','My display'),subtitle:state.trophies.length+'/'+allItems().length,img:'art/display.jpg',open:displayCase}
    ];
    case 'results':return [
      {title:t('shop_mastery'),subtitle:'KZ · RU · EN',img:'art/hen.svg',open:()=>openStats(statFilter)},
      {title:say('Достижения','Жетістіктер','Achievements'),subtitle:(state.xp||0)+' XP',img:'art/badges.jpg',open:badges},
      {title:say('Выбрать язык статистики','Статистика тілін таңдаңыз','Results by language'),subtitle:filterLabel(),img:'art/languages.jpg',open:chooseStats}
    ];
  }
}
function renderSection(view){
  const rows=sectionEntries(view),root=el('main-content');
  root.innerHTML=`<div class="atlas inside">
    <div class="atlas-heading"><button id="atlas-back">${t('back_map')}</button><h2>${sections[sectionIds.indexOf(view)]()}</h2></div>
    <div class="section-list" data-view="${view}" data-size="${rows.length}">${rows.map(r=>`<button ${r.id?'data-open-game="'+r.id+'"':''}>
          <span class="row-art" aria-hidden="true"><img alt=""></span>
      <span><strong>${r.title}</strong><small>${r.subtitle}</small></span><b>›</b></button>`).join('')}</div>
  </div>`;
  const topics=rows.map(r=>Heroes.topicOf(r.img));
  Heroes.tiles(root,topics);
  el('atlas-back').onclick=()=>navigate('map');
  root.querySelectorAll('.section-list button').forEach((btn,i)=>btn.onclick=()=>{Heroes.select(topics[i]);rows[i].open()});
}

// The language gate is independent of the exercise direction. Only save completion
// after a route has been chosen. A replay never resets the learner's progress.
let tourSlideIdx=0,firstTour=false;
function tourSlides(){
  return [
    [ASSETS.marmot,schoolName(),say(
      'Начните с урока или карточек. Выберите пару языков вверху карты. Стрелка указывает на язык, который вы изучаете.',
      'Сабақтан немесе карточкалардан бастаңыз. Картаның жоғарғы жағынан екі тілді таңдаңыз. Көрсеткі сіз үйренетін тілді көрсетеді.',
      'Start with a lesson or flashcards. Choose two languages at the top of the map. The arrow points to the language you’re learning.')],
    [ASSETS.leopard,trainerName(),say(
      'Собирайте числа из слов, слушайте цены и вводите номера телефонов. Нажмите 💡, чтобы посмотреть правило или взять подсказку.',
      'Сандарды сөздерден құраңыз, бағаларды тыңдаңыз, телефон нөмірлерін теріңіз. Ережені көру немесе көмек алу үшін 💡 түймесін басыңыз.',
      'Build numbers from words, listen to prices and enter phone numbers. Tap 💡 to see the rule or get a hint.')],
    [ASSETS.fox,t('nav_guide'),say(
      'В «Шпаргалке» есть переводчик и аудиоуроки. «Словарь» открывается из нижнего меню. Задание в тренажёре сохранится.',
      '«Анықтамада» аудармашы мен аудиосабақтар бар. «Сөздікті» төменгі мәзірден ашыңыз. Жаттығуды тоқтаған жеріңізден жалғастыра аласыз.',
      'Open Guide for the translator and audio lessons. Tap Dictionary in the bottom menu to look up a number without losing your place.')],
    [ASSETS.saiga,dailyName(),say(
      'Квесты открываются в полночь и в полдень. За первый квест дня получите 20 монет, за второй — 15. На карте видно время до награды.',
      'Квесттер түн ортасында және түсте ашылады. Күннің алғашқы квестіне 20, екіншісіне 15 монета аласыз. Уақыт картада көрсетіледі.',
      'Quests open at midnight and noon. Earn 20 coins for the first and 15 for the second each day. The map shows time to your next reward.')],
    ['art/results.jpg',resultsName(),say(
      'Сравнивайте результаты по языкам и повторяйте сложные числа. За 5, 10, 15 и 20 минут занятий вы получаете монеты на трофеи.',
      'Әр тілдегі нәтижеңізді салыстырып, қиын сандарды қайталаңыз. 5, 10, 15 және 20 минут жаттыққанда монета аласыз. Оған сыйлық сатып алыңыз.',
      'Compare your progress across languages and review tricky numbers. Earn coins for trophies at 5, 10, 15 and 20 minutes of daily practice.')]
  ];
}
function openTourModal(automatic=false){
  closePanel();stopAllSpeech();clearIdleHintTimer();
  firstTour=automatic===true&&!state.tourComplete;
  // The tour follows the interface language, independently of the learning pair.
  Heroes.startTour();
  const selected=['ru','kk','en'].includes(state.tourLanguage);
  if(firstTour&&selected&&state.uiLang!==state.tourLanguage){
    state.uiLang=state.tourLanguage;updateHUD();renderView();
  }
  tourSlideIdx=firstTour?(selected?Math.min(tourSlides().length+1,state.tourStep??1):0):1;
  for(const sibling of el('app').children)if(sibling.id!=='modal-tour')sibling.inert=true;
  el('modal-tour').classList.remove('hidden');
  renderTourSlide();
}
function finishTour(route){
  if(firstTour){
    if(!state.tourLanguage||!route)return;
    state.tourComplete=true;delete state.tourStep;delete state.onboarded;delete state.newLearner;
  }
  saveState();el('modal-tour').classList.add('hidden');
  for(const sibling of el('app').children)sibling.inert=false;
  firstTour=false;updateHUD();renderView();
  if(!route)return;
  navigate(route==='trainers'?'trainers':'school');
  if(route==='start')lesson(0);
  if(route==='basics')lessonList();
  if(route==='test')placement();
}
function tourBack(from=tourSlideIdx){
  if(from!==tourSlideIdx)return;
  if(!firstTour&&tourSlideIdx<=1)return finishTour();
  if(tourSlideIdx>0){tourSlideIdx=from-1;renderTourSlide()}
  else if(!firstTour)finishTour();
}
function renderTourSlide(){
  const body=el('tour-body'),slides=tourSlides(),last=tourSlideIdx===slides.length;
  body.lang=state.uiLang;
  if(firstTour){state.tourStep=tourSlideIdx;saveState()}
  if(!tourSlideIdx){
    body.innerHTML=`<div class="intro-art"><img src="${ASSETS.gameLogo}" alt="SanBazar"></div>
      <div class="intro-copy"><h2 id="tour-heading">Қазақша · Русский · English</h2>
      <div class="tour-choices">${[['kk','Қазақша'],['ru','Русский'],['en','English']].map(([lang,name])=>`<button lang="${lang}" data-language="${lang}"><b>${code(lang)}</b>${name}<span>›</span></button>`).join('')}</div></div>`;
    body.querySelectorAll('[data-language]').forEach(btn=>btn.onclick=()=>{
      const lang=btn.dataset.language;
      if(firstTour&&state.newLearner){
        state.srcLang=lang;state.dstLang=lang==='kk'?'ru':'kk';guideState.output=state.dstLang;statFilter=state.dstLang;
      }
      state.uiLang=lang;state.tourLanguage=lang;updateHUD();renderView();
      tourSlideIdx=1;renderTourSlide()
    });
  }else if(tourSlideIdx>slides.length){
    body.innerHTML=`<div class="intro-art"><img alt="" src="${ASSETS.marmot}"></div><div class="intro-copy">
    <h2 id="tour-heading">${say('С чего начнём?','Неден бастаймыз?','Where shall we start?')}</h2>
    <div class="tour-choices">${[['start',say('С нуля','Басынан бастау','Start from scratch')],['basics',say('Знаю основы','Негіздерін білемін','I know the basics')],['test',say('Проверить себя','Өзімді тексеру','Test my skills')],['trainers',trainerName()]].map(([key,label])=>`<button data-route="${key}">${label}<span>›</span></button>`).join('')}</div></div>`;
    body.querySelectorAll('[data-route]').forEach(btn=>btn.onclick=()=>finishTour(btn.dataset.route))
  }else{
    const [img,title,desc]=slides[tourSlideIdx-1];
    body.innerHTML=`<div class="intro-art"><img alt="" src="${img}"></div>
    <div class="intro-copy"><div class="tour-progress"><b>SanBazar · ${tourSlideIdx} / ${slides.length}</b>
      <button id="btn-tour-close">${firstTour?say('Пропустить','Өткізу','Skip'):say('Закрыть','Жабу','Close')}</button></div>
      <h2 id="tour-heading">${title}</h2><p>${desc}</p>
      <div class="tour-links"><button type="button" id="btn-tour-prev" aria-label="${say('Назад','Артқа','Back')}">‹ ${say('Назад','Артқа','Back')}</button>
      <button type="button" id="btn-tour-next">${last?(firstTour?say('Выбрать старт','Бастау','Get started'):say('Готово','Дайын','Done')):t('tour_next')}</button></div></div>`;
    const from=tourSlideIdx;
    const bindStep=(id,action)=>{
      const button=el(id);
      button.onclick=event=>{
        event.preventDefault();event.stopPropagation();
        if(button.isConnected&&tourSlideIdx===from)action();
      };
    };
    bindStep('btn-tour-prev',()=>tourBack(from));
    el('btn-tour-close').onclick=()=>{if(!firstTour)return finishTour();tourSlideIdx=slides.length+1;renderTourSlide()};
    bindStep('btn-tour-next',()=>{if(last&&!firstTour)return finishTour();tourSlideIdx=from+1;renderTourSlide()});
  }
  Heroes.slide(body,tourSlideIdx);
  el('tour-heading').tabIndex=-1;el('tour-heading').focus({preventScroll:true});
  layoutScreen();
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!el('modal-tour').classList.contains('hidden')){
    e.preventDefault();e.stopImmediatePropagation();tourBack()
  }
},true);
