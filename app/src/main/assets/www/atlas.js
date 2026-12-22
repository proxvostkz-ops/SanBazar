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
  const images=[ASSETS.marmot,ASSETS.leopard,ASSETS.saiga,ASSETS.fox,'art/treasure.jpg','art/results.jpg'];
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
          <span class="scene" aria-hidden="true"><img src="${images[i]}" alt=""></span>
        <span class="tile-copy"><strong>${sections[i]()}</strong><small>${summaries[i]}</small></span>
      </button>`).join('')}
    </div></div>`;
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
      {title:t('shop_mastery'),subtitle:'KZ · RU · EN',img:'art/hen.svg',open:()=>openStats('')},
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
          <span class="row-art" aria-hidden="true"><img src="${r.img}" alt=""></span>
      <span><strong>${r.title}</strong><small>${r.subtitle}</small></span><b>›</b></button>`).join('')}</div>
  </div>`;
  el('atlas-back').onclick=()=>navigate('map');
  root.querySelectorAll('.section-list button').forEach((btn,i)=>btn.onclick=rows[i].open);
}

// The language gate is independent of the exercise direction. Only save completion
// after a route has been chosen. A replay never resets the learner's progress.
let tourSlideIdx=0,firstTour=false;
function tourSlides(){
  return [
    [ASSETS.marmot,schoolName(),say(
      'Начните с урока или карточек. Вверху выберите пару языков. Стрелка показывает, какой язык вы изучаете.',
      'Сабақтан немесе карточкалардан бастаңыз. Жоғарыдан тіл жұбын таңдаңыз. Көрсеткі үйренетін тілді көрсетеді.',
      'Start with lessons or flashcards. Choose a language pair at the top. The arrow points to the language you’re learning.')],
    [ASSETS.leopard,trainerName(),say(
      'Собирайте числа, слушайте цены и записывайте номера. Застряли? Нажмите 💡. Правила доступны бесплатно.',
      'Сандарды құраңыз, бағаларды тыңдаңыз, нөмірлерді теріңіз. Қиналсаңыз, 💡 түймесін басыңыз. Ережелер тегін.',
      'Build numbers, listen to prices and enter phone numbers. Tap 💡 to read the rules for free.')],
    [ASSETS.fox,t('nav_guide'),say(
      'Здесь есть переводчик, словарь и аудиоуроки. Вернитесь в «Тренажёры» и нажмите «Продолжить» на карточке своей игры.',
      'Мұнда аудармашы, сөздік және аудиосабақтар бар. «Жаттығуларға» оралып, ойын карточкасындағы «Жалғастыру» түймесін басыңыз.',
      'Find the translator, dictionary and audio lessons here. Return to Practice and tap Continue on your game to resume.')],
    [ASSETS.saiga,dailyName(),say(
      'Новая смена начинается в полдень и в полночь. Нажмите на таймер на карте или выберите сюжетный квест с диалогами.',
      'Жаңа ауысым түсте және түн ортасында басталады. Картадағы таймерді басыңыз немесе диалогтары бар квестті таңдаңыз.',
      'A new quest starts at noon and midnight. Tap the timer on the map or try a story quest with dialogues.')],
    ['art/results.jpg',resultsName(),say(
      'Сравнивайте успехи по языкам и повторяйте сложные числа. За задания вы получаете игровые монеты и сундуки с бонусами.',
      'Әр тілдегі нәтижеңізді салыстырып, қиын сандарды қайталаңыз. Тапсырмалар үшін ойын тиындары мен сандықтар аласыз.',
      'Compare progress by language and revisit tricky numbers. Complete tasks to earn game coins and bonus chests.')]
  ];
}
function openTourModal(automatic=false){
  closePanel();stopAllSpeech();clearIdleHintTimer();
  firstTour=automatic===true&&!state.tourComplete;
  tourSlideIdx=firstTour&&state.tourLanguage?Math.min(6,state.tourStep||1):firstTour?0:1;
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
function tourBack(){
  if(!firstTour&&tourSlideIdx<=1)return finishTour();
  if(tourSlideIdx>0){tourSlideIdx--;renderTourSlide()}
  else if(!firstTour)finishTour();
}
function renderTourSlide(){
  const body=el('tour-body'),slides=tourSlides(),last=tourSlideIdx===slides.length;
  if(firstTour){state.tourStep=tourSlideIdx;saveState()}
  if(!tourSlideIdx){
    body.innerHTML=`<div class="intro-art"><img src="${ASSETS.gameLogo}" alt="SanBazar"></div>
      <div class="intro-copy"><h2 id="tour-heading">Қазақша · Русский · English</h2>
      <div class="tour-choices">${[['kk','Қазақша'],['ru','Русский'],['en','English']].map(([lang,name])=>`<button lang="${lang}" data-language="${lang}"><b>${code(lang)}</b>${name}<span>›</span></button>`).join('')}</div></div>`;
    body.querySelectorAll('[data-language]').forEach(btn=>btn.onclick=()=>{
      const lang=btn.dataset.language;
      if(firstTour&&state.newLearner){
        state.srcLang=lang;state.dstLang=lang==='kk'?'ru':'kk';guideState.output=state.dstLang;
      }
      state.uiLang=lang;state.tourLanguage=lang;saveState();updateHUD();
      tourSlideIdx=1;renderTourSlide()
    });
  }else if(tourSlideIdx>slides.length){
    body.innerHTML=`<div class="intro-art"><img alt="" src="${ASSETS.marmot}"></div><div class="intro-copy">
    <h2 id="tour-heading">${say('С чего начнём?','Неден бастаймыз?','Where shall we start?')}</h2>
    <div class="tour-choices">${[['start',say('С нуля','Басынан','From zero')],['basics',say('Знаю основы','Негізін білемін','I know the basics')],['test',say('Проверить себя','Өзімді тексеру','Test my skills')],['trainers',trainerName()]].map(([key,label])=>`<button data-route="${key}">${label}<span>›</span></button>`).join('')}</div></div>`;
    body.querySelectorAll('[data-route]').forEach(btn=>btn.onclick=()=>finishTour(btn.dataset.route))
  }else{
    const [img,title,desc]=slides[tourSlideIdx-1];
    body.innerHTML=`<div class="intro-art"><img alt="" src="${img}"></div>
    <div class="intro-copy"><div class="tour-progress"><b>SanBazar · ${tourSlideIdx} / ${slides.length}</b>
      <button id="btn-tour-close">${firstTour?say('Пропустить','Өткізу','Skip'):say('Закрыть','Жабу','Close')}</button></div>
      <h2 id="tour-heading">${title}</h2><p>${desc}</p>
      <div class="tour-links"><button id="btn-tour-prev" aria-label="${say('Назад','Артқа','Back')}">‹</button>
      <button id="btn-tour-next">${last?(firstTour?say('Выбрать старт','Бастау','Get started'):say('Готово','Дайын','Done')):t('tour_next')}</button></div></div>`;
    el('btn-tour-prev').onclick=tourBack;
    el('btn-tour-close').onclick=()=>{if(!firstTour)return finishTour();tourSlideIdx=slides.length+1;renderTourSlide()};
    el('btn-tour-next').onclick=()=>{if(last&&!firstTour)return finishTour();tourSlideIdx++;renderTourSlide()};
  }
  el('tour-heading').tabIndex=-1;el('tour-heading').focus({preventScroll:true});
  layoutScreen();
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!el('modal-tour').classList.contains('hidden')){
    e.preventDefault();e.stopImmediatePropagation();tourBack()
  }
},true);
