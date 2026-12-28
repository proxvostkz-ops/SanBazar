'use strict';
function markDay(){
  const today=localDay();if(today===state.lastPlayDate)return;
  state.streak=(Date.parse(today)-Date.parse(state.lastPlayDate)===86400000?state.streak:0)+1;
  state.lastPlayDate=today;
}
function priceHelp(){
  const r=marketBook().run,item=r?.items[r.index];
  if(!item)return reviewMenu();
  if(item.pick!=null)return sheet(mc(9),banner(price(item.n),fmt(item.n)),[listen(fmt(item.n)),act(mc(3),closePanel)]);
  sheet(mc(0),banner(fmt(1250),'1 000 + 200 + 50'),group(
    act(dictTitle(),()=>dictionary(6,0,priceHelp)),
    !item.removed&&act(say('Убрать вариант','Біреуін алып тастау','Remove choice')+' · '+(state.hints?'💡':'10 🪙'),()=>{
      if(state.hints)state.hints--;else if(state.coins>=10)state.coins-=10;else return showToast(t('not_enough'),'error');
      item.removed=item.options.find(n=>n!==item.n);item.aided=true;saveState();updateHUD();closePanel();renderPrices()
    }),
    act(say('Ответ · без награды','Жауап · сыйлықсыз','Answer · no reward'),()=>{
      item.shown=true;saveState();sheet(mc(0),banner(price(item.n),fmt(item.n)),[listen(fmt(item.n)),act(mc(3),closePanel)],priceHelp)
    })
  ));
}
// Always offer lower and higher distractors when the range permits.
function nearby(n,step=1){
  const choices=new Set();
  const add=x=>{if(x>=0&&x<=999999&&x!==n)choices.add(x)};
  if(n>0)add(n-Math.min(n,step*(1+Math.floor(Math.random()*3))));
  if(n<999999)add(n+Math.min(999999-n,step*(1+Math.floor(Math.random()*3))));
  for(const s of [step,1]){
    for(const delta of shuffle([1,2,3,4,5])){
      for(const sign of shuffle([-1,1]))add(n+sign*delta*s);
      if(choices.size>=3)return [...choices].slice(0,3)
    }
  }
  return [...choices]
}
function shiftSlot(now=new Date()){
  const date=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000;
  return date*2+Number(now.getHours()>=12)
}
function shiftClock(){
  const now=new Date(),end=new Date(now);end.setHours(now.getHours()<12?12:24,0,0,0);
  const minutes=Math.ceil((end-now)/60000);
  return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
}
function shiftTitle(kind){
  return [mc(0),say('Собери число','Сан құрастыр','Build a number'),t('cat_phones'),t('cat_years'),say('На слух','Тыңдау','Listen'),say('Как пишется?','Қалай жазылады?','Spelling'),say('Продолжи ряд','Жалғастыр','Sequence'),say('Большая сумма','Ірі сома','Big amounts'),reviewTitle(),say('Микс','Аралас','Mixed quiz')][kind]
}
function shiftInfo(){
  const d=profile(),slot=shiftSlot(),run=d.shift?.slot===slot?d.shift:null;
  const kind=run?.kind??(slot%14===13?9:slot%9);
  return {slot,kind,title:shiftTitle(kind),done:run?.index??(d.shifts[slot]?5:0)}
}
let clockSlot;
setInterval(()=>{
  if(document.hidden||!el('shift-clock')||currentView!=='map')return;
  if(clockSlot!==undefined&&clockSlot!==shiftSlot())renderMapView();
  clockSlot=shiftSlot();el('shift-clock').textContent=shiftClock()
},15000);
function challengeMenu(){closePanel()}
function startPractice(){closePanel();startPrices()}
function startShift(previous=false){
  const profileData=profile();
  if(profileData.shift&&profileData.shift.slot!==shiftSlot()){
    profileData.previous=profileData.shift;delete profileData.shift;saveState()
  }
  if(previous&&!profileData.previous)return;
  if(!previous&&profileData.shifts[shiftSlot()]){
    return sheet(dailyName(),banner('✓ 5 / 5',say('Следующий квест через ','Келесі тапсырмаға дейін ','Next quest in ')+shiftClock()),[act(t('back_map'),closePanel)])
  }
  const d=profile(),{slot,kind}=shiftInfo();
  if(!previous&&!d.shift){

    const due=trouble(true).filter(w=>w.mode==='cardinal').map(w=>w.n);
    const last=d.recent||[];
    const items=[];
    for(let j=0;j<5;j++){
      const k=kind===9?[0,2,4,1,6][j]:kind;
      const [min,width]=[[10,190],[11,89],[700,100],[1960,67],[10,990],[1,98],[2,80],[10000,985000],[11,980]][k];
      let n;
      for(let trial=0;trial<40;trial++){
        n=min+Math.floor(Math.random()*width);
        if(k===0)n*=5;
        if(!last.includes(n)&&!items.some(v=>v.n===n))break;
      }
      if(k===8&&due.length)n=due.shift();
      if(k===1&&j===0)n=due.find(v=>v>=min&&v<min+width&&d.words['cardinal_'+v]?.fail)||n;
      items.push({k,n});
    }
    d.recent=[...last,...items.map(x=>x.n)].slice(-30);
    d.shift={slot,kind,index:0,items};saveState();
  }
  const key=previous?'previous':'shift';
  const r=d[key],step=r.index;
  const next=()=>{
    if(d[key]!==r||r.index!==step)return;
    r.index++;gainXP(10);markDay();
    if(r.index<5){saveState();updateHUD();return startShift(previous||r.slot!==shiftSlot())}
    const amount=d.shifts[r.slot]?0:dailyQuestReward(r.slot);
    state.coins+=amount;if(amount)requestAnimationFrame(rewardPulse);d.shifts[r.slot]=true;delete d[key];
    saveState();updateHUD();renderView();playTone('coin');
    sheet(shiftTitle(r.kind),banner('✓ 5 / 5'+(amount?' · +'+amount+' 🪙':''),shiftClock(),ASSETS.marmot),[act(t('back_map'),()=>navigate('map'),'green')],closePanel);
  };
  const {k,n}=r.items[step],title=shiftTitle(k)+' · '+(step+1)+'/5';
  if(k===1)return buildWords(title,fmt(n),next,challengeMenu);
  if(k===5)return spelling(title,n,next,challengeMenu);
  const pool=nearby(n,k===7?100:k===0?5:1);
  if(k===6)return chooseOne(title,n-2+' · '+(n-1)+' · …',fmt(n),pool.map(x=>fmt(x)),next,challengeMenu);
  quiz(title,n,pool,k===4||k===2?'listen':k===7?'reverse':'read',next,challengeMenu,k===2?9:k===3?10:k===0?8:-1);
}
function chooseOne(title,prompt,answer,others,next,back,hint=''){
  const choices=shuffle([...new Set([answer,...others])].slice(0,4));
  practiceSheet(title,banner(prompt,hint),choices.map(label=>act(label,()=>{
    const ok=label===answer;playTone(ok?'ok':'err');
    sheet(title,banner(ok?mc(8):again(),answer),[listen(answer),act(ok?nextText():again(),ok?next:()=>chooseOne(title,prompt,answer,others,next,back,hint),'green')],back)
  })),back)
}
function spelling(title,n,next,exit){
  const w=fmt(n).toLowerCase(),letters=[...w],i=Math.max(0,letters.findIndex((x,j)=>j>0&&x!==' '));
  const chars={kk:'ұүіыақкңн',ru:'оиаеяь',en:'eaiyou'}[state.dstLang];
  const wrong=shuffle([...chars].filter(c=>c!==letters[i])).slice(0,3).map(c=>letters.map((x,j)=>i===j?c:x).join(''));
  chooseOne(title,String(n),w,wrong,next,exit,say('Выберите написание','Дұрыс жазылуы','Choose the spelling'))
}
function typing(title,n,next,exit){
  const w=fmt(n).toLowerCase();
  const form=`<input id="written" lang="${state.dstLang}" aria-label="${n}" maxlength="90" autocomplete="off" spellcheck="false" autocorrect="off" autocapitalize="off"><div class="letters">${state.dstLang==='kk'?[...'әғқңөұүһі'].map(c=>'<button>'+c+'</button>').join(''):''}</div>`;
  const check=()=>{
    const val=el('written').value.trim().toLowerCase().replace(/\s+/g,' ');
    if(!val)return;
    const normal=s=>state.dstLang==='en'?s.replace(/[-‐‑]/g,' '):s;
    const ok=normal(w)===normal(val);remember(n,ok);saveState();
    const diff=[...w].findIndex((c,i)=>c!==val[i]);
    sheet(title,banner(ok?'✓ '+w:again(),ok?n:escapeText(val)+' → '+w+' · № '+(diff===-1?w.length+1:diff+1)),[listen(w),act(ok?nextText():again(),ok?next:()=>typing(title,n,next,exit),'green')],exit)
  };
  practiceSheet(say('Напишите число','Санды жазыңыз','Write the number'),banner(n+' · '+target(),say('Введите число словами','Санды сөзбен жазыңыз','Type the number in words'),'art/writing.jpg')+form,[listen(w),act('✓ '+say('Проверить','Тексеру','Check'),check,'gold')],exit);
  const input=el('written');input.onkeydown=e=>{if(e.key==='Enter')check()};
  el('journey').querySelectorAll('.letters button').forEach(b=>{
    b.onmousedown=e=>e.preventDefault();
    b.onclick=()=>{input.setRangeText(b.textContent,input.selectionStart,input.selectionEnd,'end');input.focus()}
  })
}
const expressions={
  kk:['Жеті рет өлшеп, бір рет кес','Бір тал кессең, он тал ек','Жүз теңгең болғанша, жүз досың болсын','Бірлік болмай, тірлік болмас','Екі қошқардың басы бір қазанға сыймас','Жеті атасын білген ер','Бір қарын майды бір құмалақ шірітеді','Алтау ала болса, ауыздағы кетеді','Ер жігітке жеті өнер де аз','Бір жеңнен қол, бір жағадан бас шығар'],
  ru:['Семь раз отмерь, один раз отрежь','Один в поле не воин','Не имей сто рублей, а имей сто друзей','Два сапога пара','За двумя зайцами погонишься, ни одного не поймаешь','Семь бед, один ответ','Одна голова хорошо, а две лучше','Семеро одного не ждут','Старый друг лучше новых двух','У семи нянек дитя без глазу'],
  en:['Two heads are better than one','A picture is worth a thousand words','One step at a time','Kill two birds with one stone','Back to square one','It takes two to tango','Nine lives','On cloud nine','One in a million','A stitch in time saves nine']
};
function bonusMenu(){
  const d=profile();
  sheet(say('Сокровища степи','Дала қазынасы','Steppe treasures'),banner(say('Сундуки','Сандықтар','Chests')+' · '+(state.chests||0)+' · '+target(),say('До сундука','Келесі сандыққа','Until next chest')+' · '+((state.nextChest||5)-(state.tasks||0)),'art/bonus.jpg'),[
    act(say('Выражения','Тіркестер','Expressions'),()=>bonus(0)),act(say('Письмо','Жазу','Writing'),()=>bonus(1)),act(shiftTitle(5),()=>bonus(2)),act(shiftTitle(6),()=>bonus(3)),act(shiftTitle(4),()=>bonus(4)),act(say('Альбом','Альбом','Album')+' · '+d.album.length,album)
  ],challengeMenu)
}
function album(){
  if(!profile().album.length)return sheet(say('Альбом','Альбом','Album'),banner(say('Собирайте выражения','Тіркестерді жинаңыз','Collect expressions'),say('Вставьте число во фразу, чтобы сохранить её здесь.','Санды қойып, тіркесті осында сақтаңыз.','Complete a phrase to save it here.'),'art/album.jpg'),[act(say('Начать','Бастау','Start'),()=>bonus(0),'gold')]);
  pagesOf(say('Альбом','Альбом','Album'),profile().album,x=>act(x,()=>speakText(x,state.dstLang,'fast')),bonusMenu,0,4,banner('★ '+profile().album.length,target(),'art/album.jpg'))
}
function bonus(k){
  const title=target()+' · '+(state.chests?chestLabel(nextPrize()):mc(5)),d=profile();
  const n=1+Math.floor(Math.random()*100);
  let expression;
  const finish=()=>{
    const prize=claimPrize();
    if(expression&&!d.album.includes(expression))d.album.push(expression);
    saveState();updateHUD();playTone('ok');
    sheet(title,banner('✓ '+(prize?'+'+prize+' 🪙':mc(8)),expression||target()),[act(again(),()=>bonus(k)),act('🎁',bonusMenu)],bonusMenu)
  };
  if(k===0){
    const pool=expressions[state.dstLang].filter(x=>!x.startsWith('Бірлік')).concat(practicePhrases.map(r=>r[{kk:0,ru:1,en:2}[state.dstLang]].replaceAll('*','')));
    expression=shuffle(pool.filter(x=>!d.album.includes(x)))[0]||shuffle([...pool])[0];
    const keys={kk:'Жеті|Бір|Жүз|Екі|Алтау|жеті',ru:'Семь|Один|сто|Два|двумя|Одна|Семеро|двух|семи',en:'Two|thousand|One|two|one|Nine|nine'}[state.dstLang];
    const row=practicePhrases.find(r=>r.some(s=>s.replaceAll('*','')===expression));
    const word=row?row[{kk:0,ru:1,en:2}[state.dstLang]].split('*')[1]:expression.match(new RegExp(keys))[0];
    const other=shuffle([1,2,3,4,5,6,7,8,9,10].map(x=>fmt(x).toLowerCase()).filter(x=>x!==word.toLowerCase())).slice(0,3);
    const clue=row?row[{kk:0,ru:1,en:2}[state.srcLang]].replaceAll('*',''):'';
    return chooseOne(title,expression.replace(word,'___'),word.toLowerCase(),other,finish,bonusMenu,clue)
  }
  if(k===1)return typing(title,n,finish,bonusMenu);
  if(k===2)return spelling(title,n,finish,bonusMenu);
  if(k===3){const start=1+Math.floor(Math.random()*10),delta=1+Math.floor(Math.random()*3);
    return chooseOne(title,[start,start+delta,start+2*delta].map(x=>fmt(x)).join(' · ')+' · …',fmt(start+3*delta),nearby(start+3*delta).map(v=>fmt(v)),finish,bonusMenu)}
  quiz(title,n,nearby(n),'listen',finish,bonusMenu)
}
// All story dialogue is local. Numbers in these scenarios are fictional.
function scenes(){
  return [
    [say('Базар','Базар','Bazaar'),'art/bazaar.jpg',[[750,'Алма □ теңге','Яблоки стоят □ теңге','Apples cost □ tenge'],[2,'□ келі алма беріңіз','Дайте □ килограмма яблок','I need □ kilos of apples'],[1500,'Барлығы □ теңге','Всего □ теңге','That is □ tenge']]],
    [say('Такси','Такси','Taxi'),'art/taxi.jpg',[[15,'□-үй','Дом номер □','House number □'],[7,'□ минут күтіңіз','Подождите □ минут','Wait □ minutes'],[1600,'Жол ақысы □ теңге','С вас □ теңге','The fare is □ tenge']]],
    [say('Кафе','Дәмхана','Café'),'art/cafe.jpg',[[3,'□ кесе шай','□ чашки чая','□ cups of tea'],[6,'□ бауырсақ','□ баурсаков','□ baursaks'],[2600,'Барлығы □ теңге','К оплате □ теңге','Please pay □ tenge']]],
    [say('Вокзал','Вокзал','Station'),'art/station.jpg',[[27,'№ □ пойыз','Поезд номер □','Train number □'],[14,'Пойыз сағат □-те жүреді','Отправление в □ часов','Departure at □ hundred hours'],[5,'№ □ вагон','Вагон номер □','Carriage number □']]],
    [say('Знакомство','Танысу','Meeting'),'art/meeting.jpg',[[705,'Кодым □','Мой код □','My code is □'],[34,'Келесі сандар □','Следующая пара цифр — □','Next pair of digits, □'],[82,'Соңғы сандар □','Последняя пара цифр — □','Last pair of digits, □']]]
  ]
}
function storyList(){
  closePanel();if(currentView!=='stories')navigate('stories')
}
function story(i,j,reveal=false){
  const [title,img,rows]=scenes()[i],row=rows[j],n=row[0],line=row[{kk:1,ru:2,en:3}[state.dstLang]].replace('□',fmt(n).toLowerCase());
  const draft=profile().quests;
  const choose=v=>{
    if(n!==v){remember(n,false);saveState();playTone('err');return story(i,j,true)}
    remember(n,true);
  const earned=draft[i]!==3&&j===2;
    if(draft[i]!==3){draft[i]=j+1;gainXP(10);if(j===2)state.coins+=30}
    saveState();updateHUD();playTone('ok');
    sheet(title,banner('✓ '+n+(j===2?' · 3/3':'')+(earned?' · +30 🪙':''),line,img),[listen(line),act(j===2?storyName():nextText(),j===2?storyList:()=>story(i,j+1),'green')],storyList)
  };
  const hidden=j>0&&state.soundOn&&!reveal;
  practiceSheet(title+' · '+(j+1)+'/3',banner(hidden?'♫  🔊':line,target(),img),shuffle([n,...nearby(n)]).map(v=>act(String(v),()=>choose(v))).concat(group(listen(line),hidden&&act(say('Текст','Мәтін','Text'),()=>story(i,j,true)))),storyList);
  if(hidden)speakText(line,state.dstLang,'fast')
}

// Original practice sentences. Asterisks mark the missing word in each locale.
const practicePhrases=[
 ['Себетте *үш* алма бар','В корзине *три* яблока','There are *three* apples in the basket'],
 ['Маған *екі* кесе шай беріңіз','Дайте мне *две* чашки чая','May I have *two* cups of tea'],
 ['Бүгін *бес* қонақ келеді','Сегодня придут *пять* гостей','We expect *five* guests today'],
 ['Бізде *төрт* билет бар','У нас *четыре* билета','We have *four* tickets'],
 ['Бір аптада *жеті* күн бар','В неделе *семь* дней','There are *seven* days in a week'],
 ['Жолға *алты* сағат кетті','Дорога заняла *шесть* часов','The trip took *six* hours'],
 ['Бір жылда *он екі* ай бар','В году *двенадцать* месяцев','A year has *twelve* months'],
 ['Бір сағатта *алпыс* минут бар','В часе *шестьдесят* минут','An hour has *sixty* minutes'],
 ['Мұнда *сегіз* орын бар','Здесь *восемь* мест','There are *eight* seats here'],
 ['Мен *тоғыз* сурет салдым','Я нарисовал *девять* картин','I painted *nine* pictures'],
 ['Тағы *он* минут күтейік','Подождём ещё *десять* минут','Let us wait *ten* more minutes'],
 ['Мен *бір* кітап алдым','Я взял *одну* книгу','I took *one* book'],
 ['Бір тәулікте *жиырма төрт* сағат бар','В сутках *двадцать четыре* часа','A day has *twenty-four* hours'],
 ['Үстелде *бес* бауырсақ бар','На столе *пять* баурсаков','There are *five* baursaks on the table'],
 ['Қорапта *алты* асық бар','В коробке *шесть* асыков','There are *six* knucklebones in the box'],
 ['Көшеде *үш* дүкен бар','На улице *три* магазина','There are *three* shops on the street'],
 ['Мен *он бес* минут жүгірдім','Я бежал *пятнадцать* минут','I ran for *fifteen* minutes'],
 ['Кітапта *жүз* бет бар','В книге *сто* страниц','The book has *one hundred* pages'],
 ['Бір метрде *жүз* сантиметр бар','В метре *сто* сантиметров','A metre is *one hundred* centimetres'],
 ['Бір километрде *мың* метр бар','В километре *тысяча* метров','A kilometre is *one thousand* metres'],
 ['Сыныпта *жиырма* оқушы бар','В классе *двадцать* учеников','Our class has *twenty* students']
];
