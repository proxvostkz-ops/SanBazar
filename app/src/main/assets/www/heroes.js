'use strict';
// Portraits are presentation state only. Never persist artwork in a learner's save.
const Heroes = (() => {
  const palettes = {
    amber: ['#874619','#ffedc9','#e2b975'],
    jade: ['#126353','#dcf4e8','#88c8b8'],
    lake: ['#105d72','#daf4fa','#85c5d7'],
    night: ['#294884','#e2ecff','#98b7ea'],
    plum: ['#573987','#eee6ff','#b5a1dc'],
    berry: ['#8e334b','#ffe6e4','#e6a3a3']
  };
  const colors = {};
  for(const [palette,ids] of Object.entries({
    amber:'marmot scales prices receipt bazaar display lessons writing treasure missed cards taxi',
    jade:'fox due badges album hen detective cafe results',
    lake:'owl phone dictionary meeting languages saiga',
    night:'snowcat leopard safe station',
    plum:'foal repeat',
    berry:'squirrel bonus favourites'
  })) for(const id of ids.split(' '))colors[id]=palette;
  const pools = {
    school:'owl lessons writing album cards dictionary',
    trainers:'foal leopard safe scales detective phone',
    stories:'saiga foal album bonus languages',
    review:'fox repeat due favourites writing owl',
    treasure:'squirrel snowcat treasure display bonus prices',
    results:'results badges receipt favourites hen foal',
    lessons:'lessons owl writing album',
    cards:'cards dictionary owl languages',
    favourites:'favourites bonus squirrel hen',
    repeat:'repeat foal due fox',
    scales:'scales marmot prices hen squirrel',
    phone:'phone saiga languages',
    receipt:'receipt squirrel detective treasure writing',
    safe:'safe snowcat leopard',
    prices:'prices scales marmot detective squirrel hen',
    missed:'missed writing fox owl',
    due:'due foal cards favourites',
    detective:'detective missed repeat fox',
    dictionary:'dictionary languages owl lessons',
    writing:'writing owl album foal',
    bonus:'bonus treasure squirrel snowcat',
    album:'album owl lessons writing',
    display:'display badges receipt results',
    badges:'badges results bonus foal',
    languages:'languages dictionary cards owl',
    hen:'hen results badges foal favourites',
    daily:'marmot foal owl snowcat squirrel due'
  };
  const games={shop_game:'scales',dalapay:'phone',receipt:'receipt',safe:'safe'};
  const key='sanbazar.portraits.v1';
  let recent=[];
  try {
    const saved=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(saved))recent=saved.filter(id=>Object.hasOwn(colors,id)).slice(-16);
  } catch {}
  const species=id=>({snowcat:'leopard',owl:'lessons',squirrel:'treasure',foal:'badges',
    marmot:'scales',receipt:'scales',prices:'scales',fox:'writing',saiga:'safe',
    missed:'lessons',cards:'detective',results:'due'})[id]||id;
  // Match all destinations together, including the optional retry and previous
  // quest. Reserve the five literal story scenes for their own locations.
  let cast=new Map();
  try {
    const last=JSON.parse(localStorage.getItem(key+'.cast'));
    if(Array.isArray(last))cast=new Map(last.filter(([k,id])=>Object.hasOwn(pools,k)&&pools[k].split(' ').includes(id)));
  } catch {}
  const lastSeen=new Map();
  let turn=0;
  function recast(){
    const pinned=new Map();
    for(const [game,topic] of Object.entries(games)){
      const saved=savedGame(game);
      if(saved&&!doneGame(game,saved)&&pools[topic].split(' ').includes(saved.portrait))pinned.set(topic,saved.portrait);
    }
    const slots=Object.keys(pools).filter(k=>k!=='daily');
    const groups=[
      ['school','trainers','stories','review','treasure','results'],
      ['lessons','cards','favourites','repeat'],
      ['scales','phone','receipt','safe','prices','missed'],
      ['writing','due','detective','dictionary'],
      ['bonus','album','display'],['hen','badges','languages']
    ];
    let best=Infinity, winner;
    for(let attempt=0;attempt<24 && best>0;attempt++){
      const owner=new Map(), choices=new Map();
      for(const k of slots){
        if(pinned.has(k)){choices.set(k,[pinned.get(k)]);continue}
        const ids=shuffle(pools[k].split(' ')).filter(id=>attempt>=20||id!==cast.get(k));
        const age=id=>lastSeen.get(k+'/'+id)||0;
        choices.set(k,ids.sort((a,b)=>age(a)-age(b)));
      }
      function assign(k,seen){
        for(const id of choices.get(k)){
          if(seen.has(id))continue;
          seen.add(id);
          if(!owner.has(id)||assign(owner.get(id),seen)){
            owner.set(id,k);
            return true;
          }
        }
        return false;
      }
      if(!slots.every(k=>assign(k,new Set())))continue;
      const next=new Map([...owner].map(([id,k])=>[k,id]));
      let score=slots.filter(k=>!pinned.has(k)&&next.get(k)===cast.get(k)).length*100;
      if(!owner.has('hen'))score+=1000;
      for(const group of groups)score+=30*(group.length-new Set(group.map(k=>species(next.get(k)))).size);
      if(score<best){best=score;winner=next}
    }
    if(winner){
      cast=winner;
      turn++;
      for(const [topic,id] of cast)lastSeen.set(topic+'/'+id,turn);
      try{localStorage.setItem(key+'.cast',JSON.stringify([...cast]))}catch{}
    }
  }
  function choose(topic,cache){
    if(cache.has(topic))return cache.get(topic);
    const options=(pools[topic]||topic).split(' ');
    const used=[...cache.values()].map(species);
    const available=options.filter(id=>!used.includes(species(id)));
    const candidates=available.length?available:options.filter(id=>![...cache.values()].includes(id));
    const list=candidates.length?candidates:options;
    const oldest=Math.min(...list.map(id=>recent.indexOf(id)));
    const fresh=list.filter(id=>recent.indexOf(id)===oldest);
    const id=fresh[Math.floor(Math.random()*fresh.length)];
    cache.set(topic,id);
    recent=recent.filter(item=>item!==id).concat(id).slice(-16);
    return id;
  }
  let savedRecent;
  function save(){
    const json=JSON.stringify(recent);
    if(json!==savedRecent)try{localStorage.setItem(key,json);savedRecent=json}catch{}
  }
  function src(id){
    return ['fox','saiga','leopard','marmot'].includes(id)?ASSETS[id]:'art/'+id+(id==='hen'?'.svg':'.jpg');
  }
  function paint(node,id){
    if(!id){delete node.dataset.hero;return}
    node.dataset.hero=id;
    const [ink,wash,line]=palettes[colors[id]||'amber'];
    node.style.setProperty('--hero',ink);
    node.style.setProperty('--wash',wash);
    node.style.setProperty('--rim',line);
  }
  let view, focus, resumed;
  const grid=new Map(), panel=new Map(), tour=new Map();
  function enter(next){
    if(view===next)return;
    view=next;
    const topic=games[next]||next;
    if(next==='map'||!cast.size)recast();
    focus=(resumed?.game===next&&resumed.id)||grid.get(topic)||cast.get(topic)||(next==='shop'?panelFocus:null);
    resumed=null;
    grid.clear();
    panel.clear();
    if(!focus&&pools[topic]){focus=choose(topic,new Map());save()}
    paint(document.getElementById('app'),focus);
  }
  function topicOf(path){return path.replace(/^art\//,'').split('.')[0]}
  function tiles(root,topics){
    const nodes=root.querySelectorAll('.atlas-tile,.section-list button');
    nodes.forEach((node,i)=>{
      const topic=topics[i];
      const game=Object.keys(games).find(k=>games[k]===topic);
      const pending=game&&savedGame(game);
      const id=(pending&&!doneGame(game,pending)&&pools[topic].split(' ').includes(pending.portrait)&&pending.portrait)||cast.get(topic)||choose(topic,grid);
      grid.set(topic,id);
      node.querySelector('img').src=src(id);
      paint(node,id);
    });
    if(view==='map')paint(document.getElementById('app'),grid.get('school'));
    save();
  }
  function decorate(layer){
    const img=layer.querySelector('.jbanner img');
    let id;
    if(img){
      const path=img.getAttribute('src');
      const topic=path===ASSETS.marmot?'daily':topicOf(path);
      if(colors[topic]||pools[topic]){
        id=grid.get(topic)||panel.get(topic)||cast.get(topic)||choose(topic,panel);
        panel.set(topic,id);
        panelFocus=id;
        img.src=src(id);
        save();
      }
    }
    paint(layer,id||panelFocus||focus);
  }
  let panelFocus;
  function clearPanel(){panel.clear();panelFocus=null}
  function slide(body,index){
    if(!index){paint(body,null);return}
    const topic=['school','trainers','dictionary','daily','results','stories'][index-1];
    const id=choose(topic,tour);
    body.querySelector('.intro-art img').src=src(id);
    paint(body,id);
    save();
  }
  return {enter,tiles,decorate,clearPanel,slide,topicOf,
    resume(game,id){
      resumed=pools[games[game]]?.split(' ').includes(id)?{game,id}:null;
    },
    stat:topic=>src(cast.get(topic)||topic),
    startTour:()=>tour.clear(),select:topic=>{panelFocus=grid.get(topic)},
    portrait:game=>src(view===game&&focus?focus:games[game])};
})();
