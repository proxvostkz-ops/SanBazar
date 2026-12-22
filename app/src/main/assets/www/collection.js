'use strict';
let shelf=0;
function shelves(){return [say('Классика','Классика','Classics'),say('Дастархан','Дастарқан','Feast'),say('Дом','Үй','Home'),say('Степь','Дала','Steppe'),say('Сокровища','Қазына','Treasure')]}
const shelfTitle=()=>shelves()[shelf];
const goods=[
  ['apple',75,'Апорт','Апорт','Aport apple','M32 22C10 6 5 33 18 51Q22 58 32 54Q46 61 52 40Q59 9 32 22Z','M31 20Q27 6 17 9Q17 21 31 20M32 21L37 7'],
  ['tea',130,'Чайник','Шәйнек','Teapot','M12 29L4 22H12L20 30Q30 19 45 28Q59 52 34 54Q16 55 12 29Z','M18 26Q32 12 46 26ZM32 17V12M46 30C67 18 60 50 48 44'],
  ['kurt',95,'Курт','Құрт','Kurt','M5 35Q32 20 59 35Q56 55 32 55Q8 55 5 35Z','M12 34a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M29 34a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M20 21a8 8 0 1 0 16 0a8 8 0 1 0 -16 0'],
  ['milk',160,'Кумыс','Қымыз','Kumys','M22 9H42V17L49 27V52Q32 59 15 52V27L22 17Z','M18 33H46V44H18ZM23 15H41'],
  ['bread',185,'Лепёшка','Таба нан','Flatbread','M6 32a26 23 0 1 0 52 0a26 23 0 1 0 -52 0','M18 32a14 12 0 1 0 28 0a14 12 0 1 0 -28 0M26 29L38 35M26 35L38 29'],
  ['honey',235,'Горный мёд','Тау балы','Honey','M18 17H46L51 26V50Q32 58 13 50V26Z','M16 10H48V17H16ZM32 25L42 32V42L32 48L22 42V32Z'],
  ['yurt',520,'Юрта','Киіз үй','Yurt','M6 29Q15 16 25 15V10H39V15Q52 18 58 29V52H6Z','M6 29H58V35H6ZM25 52V36H39V52ZM18 29L29 15M46 29L35 15'],
  ['rug',260,'Текемет','Текемет','Felt rug','M13 9H51V55H13Z','M32 13L47 32L32 51L17 32ZM32 25L38 32L32 39L26 32ZM18 4V9M32 4V9M46 4V9M18 55V60M32 55V60M46 55V60'],
  ['box',340,'Сундук','Сандық','Chest','M7 26Q7 12 19 12H45Q57 12 57 26V52H7Z','M7 26H57V32H7ZM27 25H37V39H27ZM16 13V52M48 13V52'],
  ['lamp',180,'Светильник','Шам','Lantern','M18 23L32 10L46 23L41 49H23Z','M16 23H48V28H16ZM19 49H45V55H19ZM31 45Q22 38 33 30Q43 42 31 45Z'],
  ['vase',310,'Кувшин','Құмыра','Pitcher','M23 8H41Q33 23 45 29Q60 46 40 55H24Q4 46 19 29Q31 22 23 8Z','M15 36H49V44H15ZM23 12H41M40 21C61 13 58 39 48 38'],
  ['kobyz',460,'Кобыз','Қобыз','Kobyz','M28 8H36L35 32Q56 22 44 46Q32 62 20 46Q8 22 29 32Z','M23 13H41M30 9V50M34 9V50M15 44H49'],
  ['peak',320,'Алатау','Алатау','Alatau','M3 51L24 14L33 28L41 9L61 51Z','M16 29L24 14L33 28L26 25L23 31ZM34 25L41 9L50 30L42 24L38 29Z'],
  ['tulip',125,'Тюльпан','Қызғалдақ','Tulip','M16 12L26 21L32 8L38 21L48 12Q48 36 32 37Q16 36 16 12Z','M32 37V57Q14 54 13 42Q26 42 32 57Q35 40 51 38Q50 52 32 57'],
  ['eagle',610,'Беркут','Бүркіт','Eagle','M3 12L28 25L32 17L40 22L37 26L61 12L51 33L39 37L45 51L32 46L19 51L25 37L13 33Z','M10 22L26 31L17 30M54 22L38 31L47 30M29 26L35 26L32 36Z'],
  ['flute',240,'Сыбызгы','Сыбызғы','Sybyzgy','M11 48L45 7L55 16L20 57Z','M18 45L25 51M42 14L50 21M26 39L27 40M32 32L33 33M38 25L39 26'],
  ['moon',365,'Полумесяц','Ай','Crescent','M40 7A25 25 0 1 0 55 43Q21 45 40 7Z','M48 11L51 20L60 23L51 26L48 35L45 26L36 23L45 20Z'],
  ['tower',650,'Байтерек','Бәйтерек','Baiterek','M14 20H50L38 40L40 54H24L26 40Z','M19 17a13 13 0 1 0 26 0a13 13 0 1 0 -26 0M20 55H44M23 26L32 44L41 26'],
  ['crown',900,'Корона','Тәж','Crown','M7 16L21 30L32 9L43 30L57 16L51 50H13Z','M12 40H52V46H12ZM32 22L39 31L32 38L25 31Z'],
  ['amulet',710,'Тумар','Тұмар','Amulet','M32 8L55 43H9Z','M32 20L42 36H22ZM16 44L15 54M26 44L25 57M38 44L39 57M48 44L49 54'],
  ['bracelet',650,'Браслет','Білезік','Bracelet','M7 32a25 23 0 1 0 50 0a25 23 0 1 0 -50 0M17 32a15 13 0 1 0 30 0a15 13 0 1 0 -30 0','M32 37L43 46L32 57L21 46Z'],
  ['ring',800,'Перстень','Жүзік','Ring','M13 36a19 20 0 1 0 38 0a19 20 0 1 0 -38 0M20 36a12 13 0 1 0 24 0a12 13 0 1 0 -24 0','M15 14L23 6H41L49 14L32 29ZM15 14H49M24 7L32 28L40 7'],
  ['coin',1100,'Золотой теңге','Алтын теңге','Gold tenge','M6 32a26 26 0 1 0 52 0a26 26 0 1 0 -52 0','M18 18H46V22H18ZM18 26H46V30H35V47H29V30H18Z'],
  ['sun',1500,'Солнце степи','Дала күні','Steppe sun','M32 3L39 17L53 11L48 25L62 32L48 39L53 53L39 47L32 61L25 47L11 53L16 39L2 32L16 25L11 11L25 17Z','M19 32a13 13 0 1 0 26 0a13 13 0 1 0 -26 0']
];
function allItems(){
  return TROPHIES.concat(goods.map(([id,price,ru,kk,en])=>({id,price,name:{ru,kk,en}})))
}
const shelfItems=()=>allItems().slice(shelf*6,shelf*6+6);
function art(id){
  if(TROPHY_ART[id])return TROPHY_ART[id];
  const i=goods.findIndex(x=>x[0]===id);if(i<0)return '';
  const [,,,,,path,detail]=goods[i],color=i>=18?'#ffbd3f':['#ee7245','#279a94','#de9955','#ebae63'][i%4];
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="56" rx="24" ry="4" fill="#75431726"/><g stroke="#653b20" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="${path}" fill="${color}" fill-rule="evenodd"/><path d="${detail}" fill="${i===0||i===13?'#67ae65':i>=18?'#39b2a9':'#ffe8a5'}"/><path d="M7 9v8M3 13h8" stroke="#e59829" stroke-width="2"/></g></svg>`
}
function collectionMenu(){
  const level=1+Math.floor(Math.min(29,state.trophies.length-1)/6);
  sheet(say('Моя лавка','Дүкенім','My shop'),banner(say('Уровень','Деңгей','Level')+' '+level+' · '+(state.xp||0)+' XP',state.trophies.length+' / 30 · '+state.coins+' 🪙','art/display.jpg'),[
    act(say('Витрина','Сөре','Display'),displayCase,'green'),
    act(say('Коллекции','Жинақтар','Collections'),()=>pagesOf(say('Коллекции','Жинақтар','Collections'),shelves(),(s,i)=>act(s,()=>{shelf=i;closePanel();navigate('shop')}),collectionMenu),'gold'),
    act(say('Достижения','Жетістіктер','Badges'),()=>badges()),
    act(t('shop_mastery'),chooseStats),act(reviewTitle(),reviewMenu),act(say('Альбом','Альбом','Album'),album)
  ])
}
function displayCase(){
  const level=Math.min(5,1+Math.floor((state.trophies.length-1)/6));
  const names=[say('Прилавок','Сөре','Stand'),say('Навес','Қалқа','Awning'),say('Лавка','Дүкен','Shop'),say('Павильон','Павильон','Pavilion'),say('Праздник','Мереке','Festival')];
  sheet(names[level-1]+' · '+level+'/5',`<div class="awning level${level}">${'✦ '.repeat(level)}</div><div class="display-case">${range(Math.max(6,level*6)).map(i=>'<span>'+art(state.trophies[i])+'</span>').join('')}</div>`,[act(say('Коллекции','Жинақтар','Collections'),collectionMenu)],collectionMenu)
}
function badges(){
  const d=profile(),pairs=Object.values(state.directions),count=Object.values(statsFor('')).reduce((n,s)=>n+s.first,0);
  const badges=[
    [say('Опыт','Тәжірибе','XP'),state.xp||0,[10,50,150,500,1000]],
    [lessonsTitle()+' '+target(),d.passed.length,[1,3,6,9,12]],
    [say('Коллекционер','Жинаушы','Collector'),state.trophies.length,[2,6,12,24,30]],
    [say('Серия дней','Күндер','Daily streak'),state.streak,[2,3,7,14,30]],
    [say('Без помощи','Көмексіз','Unassisted'),count,[1,10,50,100,500]],
    [say('Полиглот','Полиглот','Polyglot'),new Set(Object.entries(state.directions).filter(([,v])=>v.passed.length).map(([k])=>k.split('_')[1])).size,[3]]
  ].flatMap(([name,n,goals])=>goals.map(goal=>({name,n,goal})));
  pagesOf('★ '+badges.filter(b=>b.n>=b.goal).length+' / '+badges.length,badges,({name,n,goal})=>act((n>=goal?'★ ':'☆ ')+name+' · '+Math.min(n,goal)+'/'+goal,()=>showToast(name+' · '+n+'/'+goal),n>=goal?'gold':''),collectionMenu,0,6,banner(say('Достижения','Жетістіктер','Achievements'),(state.xp||0)+' XP','art/badges.jpg'));
}
