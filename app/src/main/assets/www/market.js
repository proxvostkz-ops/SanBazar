// A five-price listening and reading session. Keep a separate deck per language pair.
const marketCopy = {
 ru:['Цены в теңге','Тренировка дня','Начать','Продолжить','Ещё 5 цен','Тренажёры','Какая это сумма?','Послушать','Верно!','Правильная сумма','Дальше','Результат','Верных ответов','Повторить ошибки','Все цены верно!','Звук выключен','Собирайте числа и годы из слов','Запишите номер по частям','Разберите крупную сумму','Угадайте число по подсказкам','Сейф','Цены','Показать слова','На слух','Сегодня','Читать'],
 kk:['Теңгедегі бағалар','Бүгінгі жаттығу','Бастау','Жалғастыру','Тағы 5 баға','Жаттығулар','Бұл қандай сома?','Тыңдау','Дұрыс!','Дұрыс сома','Келесі','Нәтиже','Дұрыс жауаптар','Қателерді қайталау','Бәрі дұрыс!','Дыбыс өшірулі','Сөздерден сандар мен жылдарды құраңыз','Нөмірді бөліп жазыңыз','Үлкен соманы бөліктерге бөліңіз','Кеңестер арқылы санды табыңыз','Сейф','Бағалар','Сөздерді көрсету','Тыңдалым','Бүгін','Оқу'],
 en:['Prices in tenge','Daily practice','Start','Continue','5 more prices','Practice','Which amount is it?','Listen','Correct!','Correct amount','Next','Results','Correct answers','Review mistakes','All prices correct!','Sound is off','Build numbers and years from words','Enter a phone number in parts','Break down a large amount','Guess a number using clues','Safe','Prices','Show words','Listening','Today','Read']
};
const mc = i => marketCopy[state.uiLang][i];
function localDay() {
 const now = new Date();
 return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
}
function marketBook() {
 const key=state.srcLang+'_'+state.dstLang;
 state.priceBooks ||= {};
 return state.priceBooks[key] ||= {missed:[],day:'',count:0,run:null};
}
const price = n => n.toLocaleString('ru-RU')+' ₸';
function startPrices(review=false) {
 const book=marketBook();
 if (!book.run || review) {
   const prices=review ? book.missed.slice(0,5) : [ [150,250,350,450,550,650,750,850,950], [120,210,340,430,560,680,790,890], [1050,1200,1450,1750,2300,3400,4900], [2150,3260,4670,5840,6390,7580,8920], [12500,15750,18200,21450,34600,45800] ].map(group=>shuffle(group)[0]);
   if (!prices.length) return;
   book.run={items:prices.map(n=>{
     const choices=new Set([n]);
     for(const delta of shuffle([10,-10,100,-100,50,-50, n>=2000?1000:200])){
       if(n+delta>0)choices.add(n+delta);
       if(choices.size===4)break;
     }
     return {n,options:shuffle([...choices])};
   }),index:0,review};
   saveState();
 }
 navigate('prices');
 const active=book.run?.items[book.run.index];
 if(active && !active.pick && state.listenPrices && !active.revealed)speakText(NumeralFormatter.format(active.n,state.dstLang),state.dstLang);
}
function marketBanner(){
 const b=marketBook(),done=b.day===localDay()?Math.min(5,b.count):0;
 const run=b.run, finished=run && run.index===run.items.length;
 const action=finished?11:run?3:done===5?4:2;
 return `<section class="market-hero" style="background-image:linear-gradient(90deg,#103e40 0%,rgba(16,62,64,.93) 31%,rgba(16,62,64,.08) 88%),url('${ASSETS.map}')">
 <small>SanBazar &nbsp; / &nbsp; ${mc(1)}</small>
 <h1>${mc(0)}</h1>
 <div class="meter">${[0,1,2,3,4].map(i=>'<i class="'+(i<done?'filled':'')+'"></i>').join('')} ${done} / 5</div>
 <button id="prices-start">${mc(action)} &nbsp; →</button></section>
 <div class="market-title"><h2>${mc(5)}</h2><span>★ ${Object.values(state.stars).reduce((x,y)=>x+y,0)} / 12</span></div>`;
}
function renderPrices(){
 const root=document.getElementById('main-content'),b=marketBook(),r=b.run || marketResult;
 if(!r)return navigate('map');
 const item=r.items[r.index],answered=item && item.pick!=null;
 const words=n=>NumeralFormatter.format(n,state.dstLang);
 const hidden=state.listenPrices && state.soundOn && !answered && !item?.revealed;
 const score=r.items.filter(x=>x.pick===x.n).length;
 const back=`<div class="price-top"><button id="price-back">${t('back_map')}</button><strong>${mc(0)}</strong><span>${Math.min(r.index+1,r.items.length)} / ${r.items.length}</span></div>`;
 root.innerHTML=`<div class="prices" style="--rounds:${r.items.length}">${back}<div class="steps">${r.items.map(x=>'<i class="'+(x.pick==null?'':x.pick===x.n?'yes':'no')+'"></i>').join('')}</div>`+
 (item?`<section class="ticket" style="--scene:url('${ASSETS.map}')">
 <div>${mc(6)} · ${LANG_NAMES[state.dstLang].code}</div>
 <h1>${hidden?'♫　♪　♫':words(item.n)}</h1>
 <button id="listen" ${state.soundOn?'':'disabled'}><svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/></svg> &nbsp; ${mc(state.soundOn?7:15)}</button>
 ${!answered && state.soundOn?`<button id="ears">${mc(hidden?22:state.listenPrices?25:23)}</button>`:''}
 </section>
 <div class="choices">${item.options.map(n=>`<button data-price="${n}" ${answered?'disabled':''} class="${!answered?'':item.n===n?'yes':item.pick===n?'no':''}">${!answered?'':n===item.n?'✓ ':item.pick===n?'× ':''}${price(n)}</button>`).join('')}</div>
 ${answered?`<div role="status" class="explain"><b>${item.pick===item.n?mc(8):mc(9)} · ${price(item.n)}</b><p>${NumeralFormatter.format(item.n,state.srcLang)}</p>${item.pick!==item.n?`<p>× ${price(item.pick)} · ${words(item.pick)}</p>`:''}</div>
 <button class="primary" id="price-next">${mc(r.index===r.items.length-1?11:10)} →</button>`:''}`
 :`<section class="ticket"><div>${mc(12)}</div><h1>${score} / ${r.items.length}</h1>${score===r.items.length?mc(14):''}</section>
 ${r.items.map(x=>`<button class="summary" data-read="${x.n}"><b>${x.n===x.pick?'✓':'×'} ${price(x.n)}</b> <span>${words(x.n)}</span></button>`).join('')}
 <button class="primary" id="price-again">${b.missed.length?mc(13)+' ('+Math.min(5,b.missed.length)+')':mc(4)} →</button>`)+'</div>';
 const bind=(id,fn)=>document.getElementById(id)?.addEventListener('click',fn);
 bind('price-back',()=>navigate('map'));
 bind('listen',()=>speakText(words(item.n),state.dstLang));
 bind('ears',()=>{
   if(hidden)item.revealed=true;
   else {state.listenPrices=!state.listenPrices;item.revealed=false;}
   saveState();renderPrices();
   if(state.listenPrices && !item.revealed)speakText(words(item.n),state.dstLang);
 });
 root.querySelectorAll('[data-price]').forEach(el=>el.onclick=()=>{
   if(item.pick!=null)return;
   stopAllSpeech();item.pick=Number(el.dataset.price);
   const ok=item.pick===item.n;
   b.missed=b.missed.filter(n=>n!==item.n);
   if(!ok)b.missed.push(item.n);
   if(b.day!==localDay()){b.day=localDay();b.count=0;}
   b.count++;
   if(ok){roundUsedHint=false;addReward(5,'prices',null);}
   else recordMistake('prices');
   playTone(ok?'ok':'err');renderPrices();
   root.scrollTop=root.scrollHeight;
 });
 bind('price-next',()=>{
   stopAllSpeech();r.index++;saveState();renderPrices();root.scrollTop=0;
   if(state.listenPrices && r.items[r.index])speakText(words(r.items[r.index].n),state.dstLang);
 });
 root.querySelectorAll('[data-read]').forEach(el=>el.onclick=()=>state.soundOn?speakText(words(+el.dataset.read),state.dstLang):showToast(mc(15)));
 bind('price-again',()=>{b.run=null;startPrices(b.missed.length>0);});
 if(!item){marketResult=r;b.run=null;saveState();}
}
let marketResult=null;

