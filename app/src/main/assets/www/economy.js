'use strict';
// One wallet across all language pairs. A credit is 1/200 of a coin.
const practiceAwards=[20,25,30,45];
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
  const wallet=state.wallet;
  if(!wallet.v2){wallet.carry=(wallet.carry||0)*4;wallet.v2=true}
  const credits=wallet.carry+regular*25+(points-regular)*4;
  state.wallet.carry=credits%200;
  return Math.floor(credits/200);
}
function questRewards(){
  const today=dailyWallet();
  // A v2.0 quest may already have paid out today.
  return today.slots||=(today.quest?['legacy']:[]);
}
function dailyQuestReward(slot=shiftSlot()){
  const slots=questRewards();
  if(slots.length>=2||slots.includes(slot)||Math.floor(slot/2)!==Math.floor(shiftSlot()/2))return 0;
  if(slots[0]==='legacy'){
    const now=shiftSlot();
    const completed=Object.values(state.directions||{}).some(d=>d.shifts?.[now]);
    slots[0]=completed?now:now-(now%2);
    if(slots.includes(slot))return 0;
  }
  slots.push(slot);
  dailyWallet().quest=true;
  return slots.length===1?20:15;
}
function chestValue(roll=Math.random()){return roll<.75?5:roll<.95?10:15}
function chestLabel(value){
  return (value===15?say('Золотой','Алтын','Gold'):value===10?say('Серебряный','Күміс','Silver'):say('Обычный','Кәдімгі','Regular'))+' · '+value+' 🪙';
}
function nextPrize(){
  if(!state.chests)return 0;
  return state.prizes?.[0]||5;
}
function claimPrize(){
  const n=nextPrize();
  if(n){state.chests--;state.prizes?.shift();state.coins+=n;state.xp=(state.xp||0)+15}
  return n;
}
function nextMilestone(){
  const ms=dailyWallet().ms,i=Math.floor(ms/practiceStep);
  if(i>=4)return '✓ 20/20';
  const s=Math.ceil(((i+1)*practiceStep-ms)/1000);
  return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' → +'+practiceAwards[i]+' 🪙';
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
    '<p>'+say('Квесты за день','Күндік квесттер','Daily quests')+' · +20 / +15 🪙 '+questRewards().length+'/2'+'</p>'+
    '<p>'+say('Тренажёры · 1 монета за 8 очков, после 600 — за 50.','Жаттығу · 8 ұпайға 1 монета, 600-ден кейін 50 ұпайға.','Training · 1 coin per 8 points, then per 50 after 600.')+'</p>',
    [act(say('Профиль','Бейін','Profile'),collectionMenu)],collectionMenu);
}
function practiceSheet(...args){
  sheet(...args);
  el('journey').firstElementChild.dataset.practice='true';
  practiceStart();
}
// Credit only continuous foreground playback. Seeking never earns time.
function trackLecture(player){
  let previous;
  const reset=()=>{previous=null};
  for(const event of ['pause','playing','seeking','waiting','emptied'])player.addEventListener(event,reset);
  player.addEventListener('timeupdate',()=>{
    if(document.hidden||player.paused||player.seeking||currentView!=='guide'||el('journey'))return reset();
    const now=performance.now(),at=player.currentTime;
    if(previous){
      const wall=now-previous.now,played=1000*(at-previous.at);
      if(wall>0&&wall<2500&&played>0&&played<2500)creditPractice(Math.min(wall,played));
    }
    previous={now,at};
  });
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
function rewardPulse(){
  const node=document.querySelector('#journey .item-preview, #journey .jbanner, #hud-coins');
  if(node&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    node.animate?.([{transform:'scale(.96)'},{transform:'scale(1.035)'},{transform:'scale(1)'}],{duration:340,easing:'ease-out'});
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
    markDay();updateHUD();rewardPulse();
    const note=document.createElement('div');
    note.className='practice-award';note.role='status';
    note.textContent='★ '+practiceTime()+'  +'+award+' 🪙';
    document.body.append(note);setTimeout(()=>note.remove(),2300);
    saveState();
  }else if(Math.floor(today.ms/10000)!==Math.floor((today.ms-ms)/10000))saveState();
}
// Only meaningful interactions end a credited interval. Ignore chrome, artwork and navigation.
const learningActions=[
  '[data-practice] [data-act]','[data-practice] .letters button',
  '[data-pick-opt]','[data-remove-picked]','[data-shop-range]',
  '[data-dp-key]','[data-sf-key]','[data-sf-speak]','[data-pos-key]',
  '[data-rc-pick]','[data-rc-rem]','[data-price]','#listen','#ears','#price-next',
  '#btn-rc-check','#btn-rc-speak','#btn-shop-check','#btn-dp-listen-big',
  '#btn-shop-speak-slow','#btn-shop-speak-fast','#btn-dp-speak-slow','#btn-dp-speak-fast'
].join(',');
document.addEventListener('click',e=>{
  if(e.target.closest(learningActions))practiceInput();
},true);
document.addEventListener('input',e=>{if(e.target.matches('#written,#inp-custom-phone'))practiceInput()},true);
document.addEventListener('visibilitychange',()=>{lastPractice=null});
window.addEventListener('blur',()=>{lastPractice=null});
function practiceMeter(){
  const ms=dailyWallet().ms;
  return '<span class="practice-meter">'+practiceTime()+'<span>'+
    practiceAwards.map((_,i)=>'<i style="--done:'+Math.min(100,Math.max(0,(ms/practiceStep-i)*100))+'%"></i>').join('')+'</span><small>'+nextMilestone()+'</small></span>';
}
