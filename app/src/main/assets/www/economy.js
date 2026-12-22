'use strict';
// One wallet across all language pairs. A credit is 1/50 of a coin.
const practiceAwards=[30,35,40,55];
const practiceStep=300000;
function dailyWallet(){
  const day=localDay();
  const wallet=state.wallet||={carry:0,days:0};
  if(wallet.today?.day!==day)wallet.today={day,ms:0,points:0,quest:false};
  return wallet.today;
}
function trainerReward(points){
  const today=dailyWallet();
  const regular=Math.min(points,Math.max(0,600-today.points));
  today.points+=points;
  const credits=state.wallet.carry+regular*5+(points-regular);
  state.wallet.carry=credits%50;
  return Math.floor(credits/50);
}
function dailyQuestReward(){
  const today=dailyWallet();
  if(today.quest)return 0;
  today.quest=true;
  return 20;
}
function practiceTime(){
  return Math.floor(dailyWallet().ms/60000)+'/20 '+say('мин','мин','min');
}
function practiceInfo(){
  const today=dailyWallet();
  const rows=practiceAwards.map((award,i)=>
    '<div>'+((i+1)*practiceStep<=today.ms?'✓ ':'☆ ')+5*(i+1)+' '+say('мин','мин','min')+' · +'+award+' 🪙</div>').join('');
  sheet(practiceTime(),banner(say('Практика сегодня','Бүгінгі жаттығу','Practice today'),
    say('Перерывы не считаются.','Үзіліс есептелмейді.','Breaks are excluded.'))+rows+
    '<p>'+say('Первый квест за день','Күннің алғашқы тапсырмасы','First daily quest')+' · 20 🪙 '+(today.quest?'✓':'')+'</p>'+
    '<p>'+say('Тренажёры · 1 монета за 10 очков, после 600 — за 50.','Жаттығу · 10 ұпайға 1 монета, 600-ден кейін 50 ұпайға.','Training · 1 coin per 10 points, then per 50 after 600.')+'</p>',
    [act(say('Профиль','Бейін','Profile'),collectionMenu)],collectionMenu);
}
function practiceSheet(...args){
  sheet(...args);
  el('journey').firstElementChild.dataset.practice='true';
  practiceStart();
}
function practiceContext(){
  if(document.hidden||document.querySelector('#modal-settings:not(.hidden),#modal-pair:not(.hidden),#modal-privacy:not(.hidden)'))return '';
  const panel=el('journey');
  if(panel)return panel.querySelector('[data-practice]')?'practice':'';
  if(games.includes(currentView)&&!doneGame(currentView,gameState()))return currentView;
  if(currentView==='prices'&&marketBook().run)return 'prices';
  return '';
}
let lastPractice;
function practiceStart(){
  const view=practiceContext();
  lastPractice=view?{view,time:performance.now(),day:localDay()}:null;
}
function practiceInput(){
  const before=lastPractice;
  practiceStart();
  if(!before||!lastPractice||before.day!==lastPractice.day||before.view!==lastPractice.view)return;
  const elapsed=lastPractice.time-before.time;
  // Count intervals between actions, never an idle or background timer.
  if(elapsed>45000||elapsed<=0)return;
  creditPractice(elapsed);
}
function creditPractice(ms){
  const today=dailyWallet();
  if(today.ms>=4*practiceStep)return;
  const from=Math.floor(today.ms/practiceStep);
  today.ms=Math.min(today.ms+ms,4*practiceStep);
  const to=Math.floor(today.ms/practiceStep);
  if(to>from){
    const award=practiceAwards.slice(from,to).reduce((a,b)=>a+b,0);
    state.coins+=award;
    if(!from)state.wallet.days++;
    markDay();updateHUD();
    const note=document.createElement('div');
    note.className='practice-award';note.role='status';
    note.textContent='★ '+practiceTime()+'  +'+award+' 🪙';
    document.body.append(note);setTimeout(()=>note.remove(),2300);
    saveState();
  }else if(Math.floor(today.ms/10000)!==Math.floor((today.ms-ms)/10000))saveState();
}
document.addEventListener('click',practiceInput,true);
document.addEventListener('input',practiceInput,true);
document.addEventListener('visibilitychange',()=>{lastPractice=null});
window.addEventListener('blur',()=>{lastPractice=null});
function practiceMeter(){
  const ms=dailyWallet().ms;
  return '<span class="practice-meter">'+practiceTime()+'<span>'+
    practiceAwards.map((_,i)=>'<i style="--done:'+Math.min(100,Math.max(0,(ms/practiceStep-i)*100))+'%"></i>').join('')+'</span></span>';
}
