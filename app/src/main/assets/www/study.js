'use strict';
const range=(n,start=0,step=1)=>Array.from({length:n},(_,i)=>start+i*step);
const lessonsTitle=()=>say('Уроки','Сабақтар','Lessons');
const dictTitle=()=>say('Словарь','Сөздік','Dictionary');
const reviewTitle=()=>say('Повторение','Қайталау','Review');
function welcome(){
  state.onboarded=true;saveState();refreshPortal();
  sheet('SanBazar',banner(say('С чего начнём?','Неден бастаймыз?','Where to start?'),target(),ASSETS.marmot),[
    act(say('С нуля','Басынан','From zero'),()=>lesson(0),'green'),
    act(say('Знаю основы','Негізін білемін','I know the basics'),()=>lessonList()),
    act(say('Проверить себя','Өзімді тексеру','Test my skills'),()=>lesson(11,2)),
    act(mc(5),closePanel)
  ])
}
function studyMenu(){
  const d=profile();
  sheet(say('Академия','Академия','Academy'),banner(target()+' · '+d.passed.length+' / 12',say('Учитесь в своём темпе','Өз қарқыныңызбен оқыңыз','Learn at your pace'),ASSETS.marmot),[
    act('🎓 '+lessonsTitle(),()=>lessonList(),'green'),act('📚 '+dictTitle(),()=>dictionary(),'gold'),
    act('★ '+say('Карточки','Карталар','Cards'),()=>cards(d.stars.length?d.stars:range(11))),
    act('↻ '+reviewTitle()+' · '+trouble(true).length,reviewMenu),
    act(say('Переводчик','Аудармашы','Translator'),()=>openGuideTab('calc')),
    act(say('Аудиоурок','Аудиосабақ','Audio lesson'),()=>openGuideTab(state.dstLang)),
    act(say('Выбрать уровень','Деңгей таңдау','Choose level'),welcome)
  ])
}
function openGuideTab(tab){closePanel();guideState.tab=tab;navigate('guide')}
function lessons(){
  const rows=[
    ['0 – 10',7,say('Послушайте каждое слово и повторите вслух.','Әр сөзді тыңдап, дауыстап қайталаңыз.','Listen to each word and repeat it aloud.')],
    ['11 – 19',17,say('Сравните 10 и 17.','10 мен 17-ні салыстырыңыз.','Compare 10 and 17.')],
    [say('Десятки','Ондықтар','Tens'),70,say('Выучите названия круглых десятков.','Ондықтардың атын жаттаңыз.','Learn the names of the tens.')],
    ['21 – 99',27,say('Десятки перед единицами.','Алдымен ондық, кейін бірлік.','Tens come before units.')],
    [say('Сотни','Жүздіктер','Hundreds'),300,say('Три сотни составляют 300.','Үш жүздік 300 болады.','Three hundreds make 300.')],
    ['101 – 999',325,say('Сотни, десятки, единицы. Нулевые разряды пропускаем.','Жүздік, ондық, бірлік. Нөлді аттап өтіңіз.','Hundreds, tens, units. Skip empty places.')],
    [say('Тысячи','Мыңдықтар','Thousands'),2150,say('Сначала назовите число тысяч.','Алдымен мыңдықты айтыңыз.','Start with the number of thousands.')],
    ['10 000 – 999 999',335525,say('Разделите сумму на группы по три цифры.','Санды үш цифрдан бөліңіз.','Split the number into groups of three.')],
    [mc(0),1250,say('Прочитайте сумму и добавьте валюту.','Соманы оқып, валютаны атаңыз.','Read the amount, then the currency.')],
    [t('cat_phones'),705,say('В номере сохраняем нули в начале блока.','Нөмірдің басындағы нөлді сақтаңыз.','Keep leading zeroes in phone blocks.')],
    [t('cat_years'),2024,say('Сравните форму числа и года.','Сан мен жылды салыстырыңыз.','Compare the number and the year.')],
    [say('Итоговый тест','Сынақ','Final quiz'),5684,say('Разберите число на разряды.','Санды разрядтарға бөліңіз.','Break the number into place values.')]
  ];
  const tips={
    kk:[say('10 + 7 → он жеті','10 + 7 → он жеті','10 + 7 → он жеті'),'60 · алпыс / 70 · жетпіс','2 × 100 → екі жүз','2 × 1000 → екі мың','2024 → төртінші жыл'],
    ru:['17 · семнадцать','40 · сорок / 90 · девяносто','200 · двести / 500 · пятьсот','1 · тысяча / 2 · тысячи / 5 · тысяч','2024 → четвёртый год'],
    en:['17 · seventeen','17 · seventeen / 70 · seventy','200 · two hundred','2000 · two thousand','2024 · twenty twenty-four']
  }[state.dstLang];
  return rows.map(([name,n,rule],i)=>{
    const word=studyWord(n,i);
    const extra=tips[({1:0,2:1,4:2,6:3,10:4})[i]];
    return {name,n,rule:rule+(extra?' '+extra:''),word,example:(i===9?'705 · 007':n.toLocaleString('ru'))+' — '+word}
  })
}
function studyWord(n,i){
  if(i===9)return NumeralFormatter.formatPhoneBlock(String(n),state.dstLang)+', '+NumeralFormatter.formatPhoneBlock('007',state.dstLang);
  return fmt(n,state.dstLang,i===10?'year':'cardinal')+(i===8?' '+({kk:'теңге',ru:'теңге',en:'tenge'})[state.dstLang]:'');
}
function lessonList(page=0){
  pagesOf(lessonsTitle()+' · '+target(),lessons(),(item,i)=>act((profile().passed.includes(i)?'✓ ':i+1+'. ')+item.name,()=>lesson(i,profile().lesson?.[i]||0),profile().passed.includes(i)?'green':''),studyMenu,page);
}
function lesson(i,step=0){
  const d=profile(),l=lessons()[i],exit=()=>lessonList(Math.floor(i/6));
  d.lesson||={};d.lesson[i]=step;saveState();
  const title=(i+1)+'. '+l.name+' · '+target();
  const advance=()=>lesson(i,step+1);
  const footer=`<b>${step+1} / 6</b> <progress max="6" value="${step+1}"></progress>`;
  if(step===0)return sheet(title,banner(l.example,l.rule,ASSETS.marmot),[listen(l.word,'slow'),listen(l.word),act(nextText(),advance,'gold')],exit,footer);
  const samples=[ [3,7,8,5],[13,17,18,16],[30,70,60,90],[23,27,58,62],[200,300,500,600],[123,325,410,907],[1150,2150,4235,1010],[111111,335525,140255,231005],[650,1250,3450,560],[700,705,777,747],[1991,2024,2000,2012],[89,5684,12950,335525] ][i];
  if(step===1)return sheet(title,`<div class="jlist">${samples.map(n=>`<button data-sample="${n}"><b>${n}${i===9?' 007':''}</b> ${studyWord(n,i)} 🔊</button>`).join('')}</div>`,[act(nextText(),advance,'green')],exit,footer),
    el('journey').querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>speakText(studyWord(+b.dataset.sample,i),state.dstLang,'fast'));
  if(step===2||step===3){
    const n=samples[step===2?2:0];
    return quiz(title,n,samples,step===3?'listen':'read',advance,exit,i,footer);
  }
  if(step===4)return buildWords(title,studyWord(samples[3],i),advance,exit);
  const earned=!d.passed.includes(i);
  if(earned){d.passed.push(i);state.coins+=20;gainXP(25)}
  d.lesson[i]=0;saveState();updateHUD();
  sheet(title,banner('★ '+say('Урок пройден','Сабақ аяқталды','Lesson complete')+(earned?' · +20 🪙':''),l.example,ASSETS.marmot),group(
    i<11&&act(nextText(),()=>lesson(i+1),'gold'),act(lessonsTitle(),exit),act(mc(5),()=>{closePanel();navigate('map')})
  ),exit);
}
function buildWords(title,phrase,next,exit,picked=[],tiles){
  const parts=phrase.toLowerCase().split(' ');
  tiles||=shuffle(parts.map((text,id)=>({text,id})));
  const ready=picked.length===parts.length;
  sheet(title,banner(ready?'✓ '+phrase:say('Соберите фразу','Сөйлем құраңыз','Build the phrase'),ready?'':picked.map(p=>p.text).join(' ')||'…'),
    ready?[act(nextText(),next,'green')]:tiles.filter(x=>!picked.includes(x)).map(x=>act(x.text,()=>{
      if(parts[picked.length]!==x.text){showToast(say('Попробуйте другое слово','Басқа сөз таңдаңыз','Try a different word'),'error');return}
      buildWords(title,phrase,next,exit,picked.concat(x),tiles)
    })).concat(listen(phrase,'slow')),exit);
}
function quiz(title,n,pool,kind,next,exit,i=-1,footer='',onResult=()=>{},context=''){
  const lang=state.dstLang,word=studyWord(n,i),audio=kind==='listen'&&state.soundOn;
  const choices=shuffle([...new Set([n,...pool.filter(v=>v<=999999)])].slice(0,4));
  const digits=v=>String(v)+(i===9?' 007':i===8?' ₸':'');
  const choose=value=>{
    const ok=value===n;
    remember(n,ok,i===10?'year':'cardinal');onResult(ok);saveState();playTone(ok?'ok':'err');
    sheet(title,banner(ok?mc(8):say('Правильный ответ','Дұрыс жауап','Correct answer'),digits(n)+' — '+word),[
      listen(word,'slow'),listen(word),act(ok?nextText():again(),ok?next:()=>quiz(title,n,pool,kind,next,exit,i,footer,onResult,context),'gold')
    ],exit,footer)
  };
  sheet(title,banner(audio?'♫  🔊':kind==='reverse'?digits(n):word,context||target()),choices.map(v=>act(kind==='reverse'?studyWord(v,i):digits(v),()=>choose(v))).concat(listen(word)),exit,footer);
  if(audio)speakText(word,lang,'fast');
}
function dictionary(groupIndex=0,page=0,exit=studyMenu){
  const d=profile();
  const groups=[['0–10',range(11)],['11–19',range(9,11)],['20–90',range(8,20,10)],['100–900',range(9,100,100)],['1 000+', [1000,2000,5000,10000,50000,100000,500000,900000]],['1 M+', [1e6,1e9]],['₸',[150,250,560,1150,12500,335525]],[t('cat_years'),[1965,1991,2000,2005,2024,2026]],['★',d.stars]];
  const [name,nums]=groups[groupIndex],size=4;
  const go=(g,p=0)=>dictionary(g,p,exit),reset=()=>go(groupIndex,page);
  const list=nums.slice(page*size,page*size+size);
  const rows=list.map(n=>`<button data-num="${n}"><b>${n.toLocaleString('ru')}</b>${dictWord(n,groupIndex)} 🔊</button>`).join('');
  sheet(dictTitle()+' · '+target(),`<div class="jrow"><button id="dleft">‹</button><button id="dcat">${name} ▾</button><button id="dright">›</button></div><div class="jlist">${rows||say('Пока пусто','Әзірше бос','No favourites yet')}</div>`,group(
    list.length&&act(say('Карточки','Карталар','Cards'),()=>cards(nums,0,reset,groupIndex),'green'),
    list.length&&act(mc(5),()=>dictDrill(nums,groupIndex,reset),'gold')
  ),exit,`<button id="dp" ${page?'':'disabled'}>‹</button><b>${page+1} / ${Math.max(1,Math.ceil(nums.length/size))}</b><button id="dn" ${nums.length>(page+1)*size?'':'disabled'}>›</button>`);
  el('dleft').onclick=()=>go((groupIndex+8)%9);el('dright').onclick=()=>go((groupIndex+1)%9);
  el('dcat').onclick=()=>pagesOf(dictTitle(),groups,([label],i)=>act(label,()=>go(i)),reset,0,9);
  el('dp').onclick=()=>go(groupIndex,page-1);el('dn').onclick=()=>go(groupIndex,page+1);
  el('journey').querySelectorAll('[data-num]').forEach(b=>b.onclick=()=>{
    const n=+b.dataset.num,word=dictWord(n,groupIndex);
    speakEntry();
    function speakEntry(){
      sheet(dictTitle(),banner(n.toLocaleString('ru'),word),[listen(word,'slow'),listen(word),act((d.stars.includes(n)?'★ ':'☆ ')+say('Избранное','Таңдаулы','Favourites'),()=>{
        d.stars=d.stars.includes(n)?d.stars.filter(x=>x!==n):[...d.stars,n];saveState();speakEntry()
      }),act(dictTitle(),reset)],reset);
      speakText(word,state.dstLang,'fast')
    }
  })
}
function dictWord(n,g){
  if(n>=1e6)return ({ru:['Миллион','Миллиард'],kk:['Миллион','Миллиард'],en:['One million','One billion']})[state.dstLang][n===1e6?0:1];
  return studyWord(n,g===7?10:g===6?8:-1)
}
function dictDrill(nums,g,exit){
  const n=shuffle([...nums])[0];
  if(nums.some(x=>x>=1e6)||nums.length<2)return cards(nums,0,exit,g);
  quiz(dictTitle(),n,shuffle([...nums]),'read',exit,exit,g===7?10:g===6?8:-1);
}
function cards(nums,i=0,exit=studyMenu,g=0,reveal=false){
  if(i>=nums.length)return sheet(dictTitle(),banner('✓ '+nums.length,target()),[act(again(),()=>cards(nums,0,exit,g)),act(dictTitle(),exit)],exit);
  const n=nums[i],word=dictWord(n,g);
  const grade=ok=>{remember(n,ok,g===7?'year':'cardinal');saveState();cards(nums,i+1,exit,g)};
  sheet('★ '+(i+1)+' / '+nums.length,banner(n.toLocaleString('ru'),reveal?word:'…'),reveal?[act(say('Повторить позже','Кейін қайталау','Review later'),()=>grade(false)),act(say('Знаю','Білемін','Got it'),()=>grade(true),'green'),listen(word)]:[act(say('Открыть перевод','Аударманы ашу','Reveal'),()=>cards(nums,i,exit,g,true),'gold')],exit);
  let x;
  el('journey').ontouchstart=e=>x=e.touches[0].clientX;
  el('journey').ontouchend=e=>{const dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>75)cards(nums,Math.max(0,i+(dx<0?1:-1)),exit,g)};
}
function reviewMenu(){
  const due=trouble(true),weak=trouble();
  const drill=(list,i=0)=>{
    if(i>=list.length)return reviewMenu();
    const w=list[i],n=w.n;
    quiz(reviewTitle()+' · '+(i+1)+' / '+list.length,n,[n+1,n+10,n+2,n+5].map(v=>v>999999?v-100:v),'read',()=>drill(list,i+1),reviewMenu,w.mode==='year'?10:-1);
  };
  pagesOf(reviewTitle()+' · '+target(),weak,w=>act(fmt(w.n,state.dstLang,w.mode)+' ×'+w.fail,()=>drill([w])),studyMenu,0,4,
    banner(say('На сегодня','Бүгін','Due today')+' · '+due.length,'1 → 3 → 7 → 14 → 30 '+say('дней','күн','days')),[
      act(due.length?mc(2):dictTitle(),()=>due.length?drill(due.slice(0,10)):dictionary(),'green')
    ]);
}
