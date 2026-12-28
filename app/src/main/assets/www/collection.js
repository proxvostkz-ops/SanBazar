'use strict';



const goods=[
  ['apple',75,'Апорт','Апорт','Aport apple','M32 22C10 6 5 33 18 51Q22 58 32 54Q46 61 52 40Q59 9 32 22Z','M31 20Q27 6 17 9Q17 21 31 20M32 21L37 7'],
  ['tea',130,'Чайник','Шәйнек','Teapot','M12 29L4 22H12L20 30Q30 19 45 28Q59 52 34 54Q16 55 12 29Z','M18 26Q32 12 46 26ZM32 17V12M46 30C67 18 60 50 48 44'],
  ['kurt',95,'Курт','Құрт','Kurt','M5 35Q32 20 59 35Q56 55 32 55Q8 55 5 35Z','M12 34a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M29 34a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M20 21a8 8 0 1 0 16 0a8 8 0 1 0 -16 0'],
  ['milk',160,'Кумыс','Қымыз','Kumys','M22 9H42V17L49 27V52Q32 59 15 52V27L22 17Z','M18 33H46V44H18ZM23 15H41'],
  ['bread',185,'Лепёшка','Таба нан','Flatbread','M6 32a26 23 0 1 0 52 0a26 23 0 1 0 -52 0','M18 32a14 12 0 1 0 28 0a14 12 0 1 0 -28 0M26 29L38 35M26 35L38 29'],
  ['honey',235,'Горный мёд','Тау балы','Honey','M18 17H46L51 26V50Q32 58 13 50V26Z','M16 10H48V17H16ZM32 25L42 32V42L32 48L22 42V32Z'],
  ['yurt',520,'Юрта','Киіз үй','Yurt'],
  ['rug',260,'Текемет','Текемет','Felt rug','M13 9H51V55H13Z','M32 13L47 32L32 51L17 32ZM32 25L38 32L32 39L26 32ZM18 4V9M32 4V9M46 4V9M18 55V60M32 55V60M46 55V60'],
  ['box',340,'Сундук','Сандық','Chest','M7 26Q7 12 19 12H45Q57 12 57 26V52H7Z','M7 26H57V32H7ZM27 25H37V39H27ZM16 13V52M48 13V52'],
  ['lamp',180,'Светильник','Шам','Lantern','M18 23L32 10L46 23L41 49H23Z','M16 23H48V28H16ZM19 49H45V55H19ZM31 45Q22 38 33 30Q43 42 31 45Z'],
  ['vase',310,'Кувшин','Құмыра','Pitcher','M23 8H41Q33 23 45 29Q60 46 40 55H24Q4 46 19 29Q31 22 23 8Z','M15 36H49V44H15ZM23 12H41M40 21C61 13 58 39 48 38'],
  ['kobyz',460,'Кобыз','Қобыз','Kobyz'],
  ['peak',320,'Алатау','Алатау','Alatau','M3 51L24 14L33 28L41 9L61 51Z','M16 29L24 14L33 28L26 25L23 31ZM34 25L41 9L50 30L42 24L38 29Z'],
  ['tulip',125,'Тюльпан','Қызғалдақ','Tulip','M16 12L26 21L32 8L38 21L48 12Q48 36 32 37Q16 36 16 12Z','M32 37V57Q14 54 13 42Q26 42 32 57Q35 40 51 38Q50 52 32 57'],
  ['eagle',610,'Беркут','Бүркіт','Eagle'],
  ['flute',240,'Сыбызгы','Сыбызғы','Sybyzgy','M11 48L45 7L55 16L20 57Z','M18 45L25 51M42 14L50 21M26 39L27 40M32 32L33 33M38 25L39 26'],
  ['moon',365,'Полумесяц','Ай','Crescent','M40 7A25 25 0 1 0 55 43Q21 45 40 7Z','M48 11L51 20L60 23L51 26L48 35L45 26L36 23L45 20Z'],
  ['tower',650,'Байтерек','Бәйтерек','Baiterek','M14 20H50L38 40L40 54H24L26 40Z','M19 17a13 13 0 1 0 26 0a13 13 0 1 0 -26 0M20 55H44M23 26L32 44L41 26'],
  ['crown',900,'Корона','Тәж','Crown','M7 16L21 30L32 9L43 30L57 16L51 50H13Z','M12 40H52V46H12ZM32 22L39 31L32 38L25 31Z'],
  ['amulet',710,'Тумар','Тұмар','Amulet','M32 8L55 43H9Z','M32 20L42 36H22ZM16 44L15 54M26 44L25 57M38 44L39 57M48 44L49 54'],
  ['bracelet',650,'Браслет','Білезік','Bracelet','M7 32a25 23 0 1 0 50 0a25 23 0 1 0 -50 0M17 32a15 13 0 1 0 30 0a15 13 0 1 0 -30 0','M32 37L43 46L32 57L21 46Z'],
  ['ring',800,'Перстень','Жүзік','Ring','M13 36a19 20 0 1 0 38 0a19 20 0 1 0 -38 0M20 36a12 13 0 1 0 24 0a12 13 0 1 0 -24 0','M15 14L23 6H41L49 14L32 29ZM15 14H49M24 7L32 28L40 7'],
  ['coin',1100,'Золотой теңге','Алтын теңге','Gold tenge','M6 32a26 26 0 1 0 52 0a26 26 0 1 0 -52 0','M18 18H46V22H18ZM18 26H46V30H35V47H29V30H18Z'],
  ['sun',1500,'Солнце степи','Дала күні','Steppe sun','M32 3L39 17L53 11L48 25L62 32L48 39L53 53L39 47L32 61L25 47L11 53L16 39L2 32L16 25L11 11L25 17Z','M19 32a13 13 0 1 0 26 0a13 13 0 1 0 -26 0'],
  ['torsyk',200,'Торсық','Торсық','Torsyk'],
  ['kamcha',300,'Камча','Қамшы','Kamcha'],
  ['samovar',380,'Самовар','Самауыр','Samovar'],
  ['saddle',550,'Ер-тоқым','Ер-тоқым','Saddle'],
  ['saukele',980,'Саукеле','Сәукеле','Saukele'],
  ['altyn',2000,'Алтын адам','Алтын адам','Golden Man']
];
function allItems(){
  return TROPHIES.concat(goods.map(([id,price,ru,kk,en])=>({id,price,name:{ru,kk,en}})))
}
function art(id){
  const row=goods.find(x=>x[0]===id);
  const classic=TROPHY_ART[id];
  if(classic)return enamel(classic,id);
  if(!row)return '';
  const [,,,,,shape,detail]=row;
  const color=['#f28b4b','#25a6a0','#ffcb56','#dc6241'][goods.indexOf(row)%4];
  const paths=heritageArt[id]||`<path fill="${color}" d="${shape}"/><path fill="#ffe197" d="${detail}"/>`;
  return enamel(`<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="56" rx="24" ry="4" fill="#82411f24"/>
    <g stroke="#67381d" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${paths}</g></svg>`,id);
}
// Give each enamel a highlight, a saturated middle and a warm lower edge.
let artSerial=0;
function enamel(svg,id){
  const prefix='item-'+id+'-'+(++artSerial)+'-';
  let defs='';
  const fills=new Map();
  const result=svg.replace(/fill="(#[a-fA-F0-9]{6})"/g,(attr,color)=>{
    if(!fills.has(color)){
      const key=prefix+fills.size;
      fills.set(color,key);
      const tint=(v)=>'#'+color.slice(1).match(/../g).map(c=>{
        const n=parseInt(c,16);
        return Math.round(v>0?n+(255-n)*v:n*(1+v)).toString(16).padStart(2,'0')
      }).join('');
      defs+=`<linearGradient id="${key}" x2="0" y2="1"><stop stop-color="${tint(.42)}"/><stop offset=".47" stop-color="${color}"/><stop offset="1" stop-color="${tint(-.19)}"/></linearGradient>`;
    }
    return `fill="url(#${fills.get(color)})"`
  });
  return result.replace('</svg>','<defs>'+defs+'</defs></svg>')
}

const shelfArt=new Map();
function shelfIcon(id){
  if(!shelfArt.has(id))shelfArt.set(id,art(id));
  return shelfArt.get(id);
}
function showcase(){
  return `<div class="catalog-head"><strong>${say('Моя витрина','Менің сөрем','My display')}</strong><button type="button" id="portal">${say('Профиль','Бейін','Profile')}</button><span>✓ ${state.trophies.length} / ${allItems().length}</span></div>
    <div class="catalog">${allItems().sort((a,b)=>a.price-b.price).map(({id,name,price})=>{
      const owned=state.trophies.includes(id);
      const label=name[state.uiLang]+' · '+(owned?t('owned'):price+' 🪙');
      return `<button class="collectible ${state.goal===id?'saving ':''}${owned?'collected':''}" data-item="${id}" aria-label="${label}" title="${label}">
        ${shelfIcon(id)}<b>${owned?'✓':price}</b></button>`
    }).join('')}</div>`;
}

function inspectItem(id){
  const item=allItems().find(x=>x.id===id);
  if(!item)return;
  const owned=state.trophies.includes(id),cost=item.price;
  const title=item.name[state.uiLang];
  const tracking=state.goal===id;
  const goal=act(tracking?say('Убрать цель','Мақсатты алып тастау','Clear goal'):say('Копить на трофей','Жинауды бастау','Set savings goal'),()=>{
    state.goal=tracking?null:id;saveState();renderMyShopView();inspectItem(id)
  });
  const caption=owned?t('owned'):state.coins<cost?say('Не хватает','Жетіспейді','Needed')+' '+(cost-state.coins)+' 🪙':say('После покупки','Сатып алғаннан кейін','After purchase')+' · '+(state.coins-cost)+' 🪙';
  sheet(title,`<div class="item-preview">${art(id)}</div>`+banner(owned?'✓ '+caption:caption,owned?'':say('Баланс','Баланс','Balance')+' · '+state.coins+' 🪙')+(tracking?goalBar(item):''),
    [act(say('К витрине','Сөреге','Display'),closePanel),...owned?[]:[act(t('buy')+' · '+cost+' 🪙',()=>{
      if(state.trophies.includes(id)||state.coins<cost)return;
      if(tracking)state.goal=null;
      state.coins-=cost;state.trophies.push(id);
      saveState();updateHUD();playTone('coin');renderMyShopView();inspectItem(id);rewardPulse()
    },'gold'),goal]],closePanel);
  if(!owned&&state.coins<cost)el('journey').querySelector('.gold').disabled=true;
}
function goalBar(item){
  const n=Math.min(state.coins,item.price);
  return '<div>★ '+item.name[state.uiLang]+' · '+n+' / '+item.price+' 🪙<progress class="goal-progress" max="'+item.price+'" value="'+n+'"></progress></div>';
}
function collectionMenu(){
  const goal=allItems().find(x=>x.id===state.goal);
  const level=Math.ceil(state.trophies.length/6);
  sheet(say('Профиль','Бейін','Profile'),banner(say('Уровень','Деңгей','Level')+' '+level+' · '+(state.xp||0)+' XP',state.trophies.length+' / '+allItems().length+' · '+state.coins+' 🪙','art/display.jpg')+(goal?goalBar(goal):''),[
    act(say('Витрина','Сөре','Display'),displayCase,'green'),
    act(say('Достижения','Жетістіктер','Badges'),badges),
    act('★ '+practiceTime(),practiceInfo)
  ])
}
function displayCase(){navigate('shop')}




















function badges(){
  const d=profile(),pairs=Object.values(state.directions),count=Object.values(statsFor('')).reduce((n,s)=>n+s.first,0);
  const badges=[
    [say('Опыт','Тәжірибе','XP'),state.xp||0,[10,50,150,500,1000]],
    [lessonsTitle()+' '+target(),d.passed.length,[1,3,6,9,12]],
    [say('Коллекционер','Жинаушы','Collector'),state.trophies.length,[2,6,12,24,30,36]],
    [say('Дни практики от 5 мин','5 минуттан ұзақ күндер','Days with 5+ min'),state.wallet?.days||0,[7,14,30,60,90]],
    [say('Серия дней','Күндер','Daily streak'),state.streak,[2,3,7,14,30]],
    [say('Без помощи','Көмексіз','Unassisted'),count,[1,10,50,100,500]],
    [say('Полиглот','Полиглот','Polyglot'),new Set(Object.entries(state.directions).filter(([,v])=>v.passed.length).map(([k])=>k.split('_')[1])).size,[3]]
  ].flatMap(([name,n,goals])=>goals.map(goal=>({name,n,goal})));
  pagesOf('★ '+badges.filter(b=>b.n>=b.goal).length+' / '+badges.length,badges,({name,n,goal})=>act((n>=goal?'★ ':'☆ ')+name+' · '+Math.min(n,goal)+'/'+goal,()=>showToast(name+' · '+n+'/'+goal),n>=goal?'gold':''),currentView==='shop'?collectionMenu:closePanel,0,6,banner(say('Достижения','Жетістіктер','Achievements'),(state.xp||0)+' XP','art/badges.jpg'));
}
