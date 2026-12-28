'use strict';
// Direction-specific state. Custom phone sessions must never enter persistent storage.
const pairKey=()=>state.srcLang+'_'+state.dstLang;
const say=(ru,kk,en)=>({ru,kk,en}[state.uiLang]||ru);
const games=['shop_game','receipt','dalapay','safe'];
const gameState=()=>({shop_game:shopState,receipt:receiptState,dalapay:dalaState,safe:safeState})[currentView];
const doneGame=(id,g)=>!g||({shop_game:g.solved,receipt:g.step===3,dalapay:g.completed,safe:g.status!=='playing'})[id];
const privateSessions={};
// Freeze the learning direction for the lifetime of a trainer, irrespective of UI locale.
let trainerDirection=null;
const inTrainer=()=>games.includes(currentView)||currentView==='prices';
function languageLocked(){
  return inTrainer()||!!el('journey')||!el('modal-tour').classList.contains('hidden');
}
function languageLockLabel(){
  return say('Для смены языка выйдите из задания','Тілді өзгерту үшін тапсырмадан шығыңыз','Leave the task to change languages');
}
function profile(direction=pairKey()){
  state.schema=3;
  state.directions ||= {};
  return state.directions[direction] ||= {games:{},stats:{},words:{},passed:[],stars:[],album:[],quests:{},shifts:{}};
}
function snapshot(){
  const game=gameState();
  if(!game)return;
  const data=profile().games;
  const record={...game,helped:roundUsedHint,portrait:el('app').dataset.hero};
  if(currentView==='dalapay'){
    if(game.privateNumber){
      privateSessions[pairKey()]=record;
      delete data.dalapay;
      return;
    }
    delete privateSessions[pairKey()];
  }
  data[currentView]=record;
}
function checkpoint(){snapshot();saveState()}
function savedGame(id){
  const g=(id==='dalapay'&&privateSessions[pairKey()])||profile().games[id];
  if(!g)return null;
  if(id==='dalapay')return g.blocks?.length===4?g:null;
  if(id==='safe')return Array.isArray(g.history)?g:null;
  return Array.isArray(g.options)&&g.options.length&&Array.isArray(g.picked)&&Array.isArray(g.targetParts)?g:null;
}
function resumeGame(id,renew=false){
  const saved=savedGame(id),g=!renew&&saved;
  if(g&&!doneGame(id,g)){
    Heroes.resume(id,g.portrait);
    g.since=Date.now();
    if(id==='shop_game')shopState=g;
    if(id==='receipt')receiptState=g;
    if(id==='safe'){safeState=g;historyPage=0}
    if(id==='dalapay')dalaState=g;
    roundUsedHint=!!g.helped;
  }else{
    if(id==='shop_game'){shopState.range=saved?.range||'100';initShopRound()}
    if(id==='receipt'){receiptState.mode=saved?.mode||'build';initReceiptRound(renew||saved?null:state.lastReceipt||335525)}
    if(id==='safe')initSafeRound();
    if(id==='dalapay')initDalaPayRound();
  }
}
function fresh(g){
  g.errors=0;g.shown=false;g.reveals={};g.counted=false;g.since=Date.now();g.elapsed=0;
  roundUsedHint=false;
}
function activeTime(){
  const g=gameState();
  if(g&&g.since){g.elapsed+=Math.min(90000,Math.max(0,Date.now()-g.since));g.since=Date.now()}
}
function restoreJSON(){
  for(const key of [STORAGE_KEY_LOCAL,STORAGE_KEY_LOCAL+'.bak','sanbazar_profile_v1_guest']){
    try{
      const data=JSON.parse(safeGet(key));
      if(data&&typeof data==='object'&&!Array.isArray(data)&&(!data.schema||data.schema===3)&&
         (!data.directions||Object.values(data.directions).every(d=>d&&d.games&&d.stats&&d.words&&Array.isArray(d.passed))))return JSON.stringify(data);
    }catch{}
  }
}
let lastWritten;
function persist(){
  const value=JSON.stringify({...state,customPhone:''});
  const before=safeGet(STORAGE_KEY_LOCAL);
  if(value===before)return;
  try{
    if(before&&(before===lastWritten||before===restoreJSON()))safeSet(STORAGE_KEY_LOCAL+'.bak',before);
    localStorage.setItem(STORAGE_KEY_LOCAL,value);
    lastWritten=value;
  }catch{showToast(say('Нет места для сохранения','Сақтауға орын жоқ','Storage full'),'error')}
}
const fmt=(n,lang=state.dstLang,mode='cardinal')=>NumeralFormatter.format(n,lang,mode);
function remember(n,ok,mode='cardinal'){
  if(!Number.isInteger(n)||n<0||n>999999)return;
  const db=profile().words,key=mode+'_'+n;
  const w=db[key]||={n,mode,fail:0,level:0,due:0};
  if(!ok){w.fail++;w.level=0;w.due=Date.now()}
  else if(w.due<=Date.now()){
    w.level=Math.min(5,w.level+1);
    w.due=Date.now()+[1,3,7,14,30][w.level-1]*86400000;
  }
}
function trouble(onlyDue=false){
  return Object.values(profile().words).filter(w=>onlyDue?w.due<=Date.now():w.fail&&w.level<5)
    .sort((a,b)=>a.level-b.level||b.fail-a.fail||a.due-b.due);
}
function noticeAttempt(cat,ok){
  const g=gameState();
  const entry=profile(inTrainer()&&trainerDirection?trainerDirection:pairKey()).stats[cat]||={ok:0,err:0,first:0,help:0,ms:0};
  entry[ok?'ok':'err']++;
  if(!ok){state.cleanStreak=0;if(g)g.errors++}
  const item=currentView==='prices'?marketBook().run?.items[marketBook().run.index]:null;
  const n=item?.n??g?.targetNum??g?.amount??g?.secret;
  if(!g?.shown&&!item?.shown&&(!ok||!roundUsedHint))remember(n,ok,g?.mode==='year'?'year':'cardinal');
  if(g?.targetParts&&g.mode!=='year'&&!g.shown&&!ok){
    const part=g.targetParts[g.picked.findIndex((x,i)=>x.text!==g.targetParts[i]?.text)]||g.targetParts[g.picked.length];
    if(part){const value=wordValue(part.text);if(Number.isInteger(value)&&value!==n)remember(value,false)}
  }
  if(ok){
    if(roundUsedHint)entry.help++;
    else if(!g?.errors&&!item?.revealed)entry.first++;
    activeTime();if(g){entry.ms+=g.elapsed||0;entry.timed=(entry.timed||0)+1}
    if(!g?.shown)gainXP(roundUsedHint?5:10);
  }
  snapshot();
}
function gainXP(x){
  state.xp=(state.xp||0)+x;
  state.tasks=(state.tasks||0)+1;
  if(state.tasks>=(state.nextChest||5)){
    state.prizes||=Array(state.chests||0).fill(5);
    const value=chestValue();
    state.prizes.push(value);
    state.chests=(state.chests||0)+1;
    state.nextChest=state.tasks+5+Math.floor(Math.random()*6);
    const message=say('Получен сундук','Сандық алдыңыз','Chest earned')+' · '+chestLabel(value);
    requestAnimationFrame(()=>{
      const host=el('journey')?.querySelector('main');
      if(!host)return showToast(message);
      const badge=document.createElement('strong');badge.className='new-chest';badge.textContent='🎁 '+message;host.append(badge);fitSheet()
    });
  }
}
function statsFor(lang){
  const a={};
  for(const [pair,d] of Object.entries(state.directions||{})){
    if(lang&&pair.split('_')[1]!==lang)continue;
    for(const [cat,s] of Object.entries(d.stats)){
      const row=a[cat]||={};
      for(const [k,v] of Object.entries(s))row[k]=(row[k]||0)+v;
    }
  }
  return a;
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){activeTime();checkpoint()}else if(gameState())gameState().since=Date.now()});
window.addEventListener('pagehide',checkpoint);
