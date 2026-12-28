'use strict';
const range=(n,start=0,step=1)=>Array.from({length:n},(_,i)=>start+i*step);
const lessonsTitle=()=>say('Уроки','Сабақтар','Lessons');
const dictTitle=()=>say('Словарь','Сөздік','Dictionary');
const reviewTitle=()=>say('Повторение','Қайталау','Review');
function studyMenu(){
  closePanel();
  if(currentView!=='school')navigate('school');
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
  pagesOf(lessonsTitle()+' · '+target()+' · '+profile().passed.length+'/12',lessons(),(item,i)=>act((profile().passed.includes(i)?'✓ ':i+1+'. ')+item.name,()=>lesson(i,profile().lesson?.[i]||0),profile().passed.includes(i)?'green':''),studyMenu,page);
}
function lesson(i,step=0){
  const d=profile(),l=lessons()[i],exit=()=>lessonList(Math.floor(i/6));
  d.lesson||={};d.lesson[i]=step;saveState();
  const title=(i+1)+'. '+l.name+' · '+target();
  const advance=()=>lesson(i,step+1);
  const footer=`<b>${step+1} / 6</b> <progress max="6" value="${step+1}"></progress>`;
  if(step===0)return practiceSheet(title,banner(l.example,l.rule,'art/lessons.jpg'),group(l.word.includes(' ')&&listen(l.word,'slow'),listen(l.word),act(nextText(),advance,'gold')),exit,footer);
  const samples=[ [3,7,8,5],[13,17,18,16],[30,70,60,90],[23,27,58,62],[200,300,500,600],[123,325,410,907],[1150,2150,4235,1010],[111111,335525,140255,231005],[650,1250,3450,560],[700,705,777,747],[1991,2024,2000,2012],[89,5684,12950,335525] ][i];
  if(i===0&&step===1){
    function basics(page){
      const nums=page===0?range(6):range(5,6);
      practiceSheet(title,'',nums.map(n=>act(n+' · '+fmt(n)+' 🔊',()=>speakText(fmt(n),state.dstLang))).concat(
        act(page===0?'6 – 10 →':nextText(),page===0?()=>basics(1):advance,'gold')
      ),page===0?exit:()=>basics(0),footer)
    }
    return basics(0)
  }
  if(step===1)return practiceSheet(title,`<div class="jlist">${samples.map(n=>`<button data-sample="${n}"><b>${n}${i===9?' 007':''}</b> ${studyWord(n,i)} 🔊</button>`).join('')}</div>`,[act(nextText(),advance,'green')],exit,footer),
    el('journey').querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>speakText(studyWord(+b.dataset.sample,i),state.dstLang,'fast'));
  if(step===2||step===3){
    const n=samples[step===2?2:0];
    return quiz(title,n,nearby(n),step===3?'listen':'read',advance,exit,i,footer);
  }
  if(step===4)return buildWords(title,studyWord(samples[3],i),advance,exit);
  const earned=!d.passed.includes(i);
  if(earned){d.passed.push(i);state.coins+=20;gainXP(25);requestAnimationFrame(rewardPulse)}
  d.lesson[i]=0;saveState();updateHUD();
  sheet(title,banner('★ '+say('Урок пройден','Сабақ аяқталды','Lesson complete')+(earned?' · +20 🪙':''),l.example,'art/lessons.jpg'),group(
    i<11&&act(nextText(),()=>lesson(i+1),'gold'),act(lessonsTitle(),exit),act(mc(5),()=>navigate('trainers'))
  ),exit);
}
function buildWords(title,phrase,next,exit,picked=[],tiles){
  const parts=phrase.toLowerCase().split(' ');
  tiles||=shuffle(parts.map((text,id)=>({text,id})));
  const ready=picked.length===parts.length;
  practiceSheet(title,banner(ready?'✓ '+phrase:say('Соберите фразу','Сөйлем құраңыз','Build the phrase'),ready?'':picked.map(p=>p.text).join(' ')||'…'),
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
  practiceSheet(title,banner(audio?'♫  🔊':kind==='reverse'?digits(n):word,context||target()),choices.map(v=>act(kind==='reverse'?studyWord(v,i):digits(v),()=>choose(v))).concat(listen(word)),exit,footer);
  if(audio)speakText(word,lang,'fast');
}

function placement(i=0,score=0){
  const probes=[7,27,325,2150,335525],title=say('Проверить себя','Өзіңді тексер','Check your level');
  if(i===probes.length){
    const start=[0,1,4,6,7,11][score];
    return sheet(title,banner(score+' / '+probes.length,lessons()[start].name,'art/lessons.jpg'),[
      act(say('Начать урок','Сабақты бастау','Start lesson')+' '+(start+1),()=>lesson(start),'gold'),act(lessonsTitle(),()=>lessonList())
    ])
  }
  const n=probes[i];
  practiceSheet(title+' · '+(i+1)+'/5',banner(fmt(n),target()),shuffle([n,...nearby(n)]).map(x=>act(String(x),()=>placement(i+1,score+Number(x===n)))))
}
function emptyFavourites(){
  sheet(say('Избранное','Таңдаулы','Favourites'),banner('☆',say('Откройте число в словаре и нажмите ☆','Сөздіктен санды ашып, ☆ басыңыз','Open a dictionary entry and tap ☆'),'art/favourites.jpg'),[act(dictTitle(),()=>dictionary(),'green')])
}
// Old profiles contain bare numbers. Preserve them as cardinal entries.
const favNumber=x=>typeof x==='object'?x.n:x;
const favGroup=(x,g)=>typeof x==='object'?x.g:g===8?0:g;

function dictionary(groupIndex=0,page=0,exit=studyMenu){
  const d=profile();
  const groups=[['0–10',range(11)],['11–19',range(9,11)],['20–90',range(8,20,10)],['100–900',range(9,100,100)],['1 000+', [1000,2000,5000,10000,50000,100000,500000,900000]],['1 M+', [1e6,1e9]],['₸',[150,250,560,1150,12500,335525]],[t('cat_years'),[1965,1991,2000,2005,2024,2026]],['★',d.stars]];
  const [name,nums]=groups[groupIndex],size=4;
  const go=(g,p=0)=>dictionary(g,p,exit),reset=()=>go(groupIndex,page);
  const list=nums.slice(page*size,page*size+size);
  const rows=list.map((x,i)=>`<button data-num="${i}"><b>${favNumber(x).toLocaleString('ru')}</b>${dictWord(favNumber(x),favGroup(x,groupIndex))} 🔊</button>`).join('');
  practiceSheet(dictTitle()+' · '+target(),`<div class="jrow"><button id="dcat">${name} ▾</button></div><div class="jlist">${rows||say('Пока пусто','Әзірше бос','No favourites yet')}</div>`,group(
    list.length&&act(say('Карточки','Карталар','Cards'),()=>cards(nums,0,reset,groupIndex),'green'),
    list.length&&act(say('Проверить себя','Өзіңді тексер','Check yourself'),()=>dictDrill(nums,groupIndex,reset),'gold')
  ),exit,`<button id="dp" ${page?'':'disabled'}>‹</button><b>${page+1} / ${Math.max(1,Math.ceil(nums.length/size))}</b><button id="dn" ${nums.length>(page+1)*size?'':'disabled'}>›</button>`);

  el('dcat').onclick=()=>pagesOf(dictTitle(),groups,([label],i)=>act(label,()=>go(i)),reset,0,9);
  el('dp').onclick=()=>go(groupIndex,page-1);el('dn').onclick=()=>go(groupIndex,page+1);
  el('journey').querySelectorAll('[data-num]').forEach(b=>b.onclick=()=>{
    const x=list[+b.dataset.num],n=favNumber(x),g=favGroup(x,groupIndex),word=dictWord(n,g);
    const type=[6,7].includes(g)?g:0;
    const matches=v=>favNumber(v)===n&&favGroup(v,0)===type;
    speakEntry();
    function speakEntry(){
      practiceSheet(dictTitle(),banner(n.toLocaleString('ru'),word,'art/dictionary.jpg'),[listen(word,'slow'),listen(word),act((d.stars.some(matches)?'★ ':'☆ ')+say('Избранное','Таңдаулы','Favourites'),()=>{
      d.stars=d.stars.some(matches)?d.stars.filter(v=>!matches(v)):[...d.stars,{n,g:type}];saveState();speakEntry()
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
  if(g===8||nums.some(x=>x>=1e6)||nums.length<2)return cards(nums,0,exit,g);
  quiz(dictTitle(),n,shuffle([...nums]),'read',exit,exit,g===7?10:g===6?8:-1);
}
function cards(nums,i=0,exit=studyMenu,g=0,reveal=false,grades={}){
  const advance=(j,shown=false)=>cards(nums,j,exit,g,shown,grades);
  const skip=()=>advance(i+1);
  if(i>=nums.length){
    const assessed=Object.keys(grades).length;
    return sheet(say('Карточки','Карталар','Cards'),banner('✓ '+assessed+' / '+nums.length,say('Пропущено','Өткізілді','Skipped')+' · '+(nums.length-assessed),'art/cards.jpg'),[
      act(again(),()=>cards(nums,0,exit,g)),act(exit===studyMenu?schoolName():dictTitle(),exit)
    ],exit)
  }
  const n=favNumber(nums[i]),groupId=favGroup(nums[i],g),word=dictWord(n,groupId);
  const grade=ok=>{if(!(i in grades)){remember(n,ok,groupId===7?'year':'cardinal');grades[i]=ok;saveState()}skip()};
  practiceSheet('★ '+(i+1)+' / '+nums.length,banner(n.toLocaleString('ru'),reveal?word:'…','art/cards.jpg'),reveal?[act(say('В повторение','Кейін қайталау','Review later'),()=>grade(false)),act(say('Знаю','Білемін','Got it'),()=>grade(true),'green'),listen(word)]:[act(say('Открыть перевод','Аударманы ашу','Reveal'),()=>advance(i,true),'gold'),act(say('Пропустить →','Өткізу →','Skip →'),skip)],exit);
  let x;
  el('journey').ontouchstart=e=>x=e.touches[0].clientX;
  el('journey').ontouchend=e=>{const dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>75)advance(Math.max(0,i+(dx<0?1:-1)))};
}
function reviewDrill(list,i=0){
  if(!list.length)return sheet(reviewTitle(),banner(say('На сегодня всё','Бүгінге жеткілікті','All caught up'),say('Для практики откройте словарь.','Жаттығу үшін сөздікті ашыңыз.','Open the dictionary to practise.'),'art/due.jpg'),[act(dictTitle(),()=>dictionary(0,0,closePanel))]);

    if(i>=list.length)return reviewMenu();
    const w=list[i],n=w.n;
    quiz(reviewTitle()+' · '+(i+1)+' / '+list.length,n,nearby(n),'read',()=>reviewDrill(list,i+1),reviewMenu,w.mode==='year'?10:-1);
}
function reviewMenu(){
  const due=trouble(true),weak=trouble();
  if(!weak.length&&!due.length)return sheet(reviewTitle(),banner(say('Ошибок пока нет','Әзірге қате жоқ','No mistakes yet'),target(),'art/due.jpg'),[act(dictTitle(),()=>dictionary(0,0,closePanel))]);
  pagesOf(reviewTitle()+' · '+target(),weak,w=>act(fmt(w.n,state.dstLang,w.mode)+' ×'+w.fail,()=>reviewDrill([w])),closePanel,0,4,
    banner(say('На сегодня','Бүгін','Due today')+' · '+due.length,'1 → 3 → 7 → 14 → 30 '+say('дней','күн','days'),'art/repeat.jpg'),[
      act(due.length?mc(2):dictTitle(),()=>due.length?reviewDrill(due.slice(0,10)):dictionary(0,0,reviewMenu),'green')
    ]);
}
