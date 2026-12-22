// Both stages always derive from the same phrase. Repeated words need distinct tile IDs.
function splitAmount(n,language){
  const blocks=[[],[]];
  for(const part of NumeralFormatter.formatParts(n,language)){
    const words=language==='kk'?part.text.split(' '):[part.text];
    for(const text of words)blocks[part.part==='th'?0:1].push({text,part:part.part});
  }
  return blocks;
}
function emptySlots(game){
  return '<div class="slots" aria-hidden="true">'+game.targetParts.map(()=>'<i></i>').join('')+'</div>';
}
function rcPrompt(){
  const n=receiptState.step===1?receiptState.triad1*1000:receiptState.triad2;
  const action={ru:'Соберите по порядку',kk:'Ретімен құраңыз',en:'Build in order'}[state.uiLang];
  return action+' · '+formatTenge(n);
}
function trimAnswer(game){
  const i=game.picked.findIndex((x,i)=>game.targetParts[i]?.text!==x.text);
  if(i<0)return false;
  game.picked.splice(i);
  game.hintTileId=null;
  showToast({ru:'Исправьте слово № ',kk:'Сөзді түзетіңіз № ',en:'Try again at word ' }[state.uiLang]+(i+1), 'error');
  return true;
}
let historyPage=0;
function pages(host,names){
  const cards=[...host.children];
  if(cards.length<2)return;
  const bar=document.createElement('div');
  bar.className='page-bar';
  const buttons=names||['‹','›'];
  let index=0;
  function select(i){
    index=i;
    cards.forEach((el,j)=>el.hidden=i!==j);
    Array.from(bar.querySelectorAll('button')).forEach((el,j)=>{
      if(names)el.setAttribute('aria-pressed',String(i===j));
      else el.disabled=j===0?i===0:i===cards.length-1;
    });
    if(!names)bar.querySelector('b').textContent=(i+1)+' / '+cards.length;
  }
  buttons.forEach((name,j)=>{
    const btn=document.createElement('button');
    btn.textContent=name;
    btn.onclick=()=>select(names?j:index+(j===0?-1:1));
    bar.append(btn);
    if(!names && !j)bar.append(document.createElement('b'));
  });
  host.prepend(bar);
  select(0);
}
function updateHistory(){
  const history=document.querySelector('.history');
  if(!history || history.querySelector('.history-turn') || safeState.history.length<=1)return;
  const newer=document.createElement('button'),older=document.createElement('button');
  newer.className=older.className='history-turn';
  newer.textContent='‹';older.textContent='›';
  newer.disabled=!historyPage;
  older.disabled=historyPage===safeState.history.length-1;
  newer.ariaLabel={ru:'Новее',kk:'Жаңасы',en:'Newer'}[state.uiLang];
  older.ariaLabel={ru:'Раньше',kk:'Бұрынғысы',en:'Older'}[state.uiLang];
  newer.onclick=()=>{historyPage--;renderSafeGame()};
  older.onclick=()=>{historyPage++;renderSafeGame()};
  history.prepend(newer);
  history.append(older);
}
// Measure the actual WebView after Android insets, text wrapping and keyboard changes.
function fitPanel(host,child,padding){
  if(!child || !host.clientHeight)return;
  const space=Math.max(1,host.clientHeight-padding);
  if(child.style.zoom)child.style.removeProperty('zoom');
  if(child.classList.contains('tight'))child.classList.remove('tight');
  let height=child.getBoundingClientRect().height;
  if(height>space+1){
    child.classList.add('tight');
    height=child.getBoundingClientRect().height;
  }
  if(height>space+1){
    let scale=Math.max(.45,Math.min(1,(space-2)/height));
    for(let i=0;i<5;i++){
      child.style.zoom=scale.toFixed(4);
      const used=child.getBoundingClientRect().height;
      if(used<=space+1)break;
      scale=Math.max(.45,scale*(space-2)/used);
    }
  }
  host.scrollTop=0;
}
// The assembly area keeps its original flex allocation even on long year prompts.
function fitStall(){
  const tray=document.getElementById('shop-tray');
  if(!tray?.offsetHeight)return;
  const task=tray.querySelector('.stall-task');
  const room=tray.clientHeight-8;
  task.style.zoom='';
  delete task.dataset.fit;
  for(const mode of ['inline','dense']){
    if(task.offsetHeight<=room)break;
    task.dataset.fit=mode;
  }
  const maxHeight=tray.getBoundingClientRect().height*room/tray.offsetHeight;
  for(let scale=.96;task.getBoundingClientRect().height>maxHeight&&scale>.55;scale-=.04){
    task.style.zoom=scale.toFixed(2);
  }
  const used=task.getBoundingClientRect().height/tray.getBoundingClientRect().height;
  task.style.top=Math.max(0,(1-used)*34)+'%';
}
function layoutScreen(){
  const main=document.getElementById('main-content');
  const app=document.getElementById('app');
  const visible=Math.round(window.visualViewport?.height||innerHeight);
  const editing=visible<490 && (visible<innerHeight-90 || innerWidth<540 || visible<250)
    && document.activeElement.matches('#inp-guide,#inp-custom-phone,#btn-set-custom-phone');
  app.toggleAttribute('data-editing',editing);
  app.style.height=editing?visible+'px':'';
  if(main.dataset.view!==currentView)main.dataset.view=currentView;
  updateHistory();
  const style=getComputedStyle(main);
  fitPanel(main,main.firstElementChild,parseFloat(style.paddingTop)+parseFloat(style.paddingBottom));
  if(currentView==='shop_game')fitStall();
  for(const modal of document.querySelectorAll('[id^=modal-]:not(.hidden)'))fitPanel(modal,modal.firstElementChild,24);
}
document.addEventListener('DOMContentLoaded',()=>{
  const observer=new MutationObserver(layoutScreen);
  observer.observe(document.getElementById('main-content'),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  for(const modal of document.querySelectorAll('[id^=modal-]')){
    observer.observe(modal,{attributes:true,attributeFilter:['class']});
    if(modal.firstElementChild)observer.observe(modal.firstElementChild,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  }
  new ResizeObserver(layoutScreen).observe(document.getElementById('main-content'));
  window.addEventListener('resize',layoutScreen);
  window.visualViewport?.addEventListener('resize',layoutScreen);
  document.addEventListener('focusin',layoutScreen);
  document.addEventListener('focusout',()=>requestAnimationFrame(layoutScreen));
  document.fonts?.ready.then(layoutScreen);
  document.addEventListener('load',layoutScreen,true);
  layoutScreen();
});

function lessonPages(host){
  const intro=host.previousElementSibling;
  for(const [index,rule] of [...host.children].entries()){
    const lead=rule.firstElementChild;
    const cleanLead=lead.cloneNode(true);
    const examples=rule.lastElementChild;
    const maxExamples=index===0?1:2;
    const extras=[...examples.children].slice(maxExamples);
    let previous=rule;
    for(let offset=0;offset<extras.length;offset+=2){
      const page=rule.cloneNode(false);
      page.append(cleanLead.cloneNode(true));
      const list=examples.cloneNode(false);
      extras.slice(offset,offset+2).forEach(example=>list.append(example));
      page.append(list);
      previous.after(page);
      previous=page;
    }
    if(index===0){
      // Keep one audio player and the current page when the window rotates.
      const cover=document.createElement('section');
      cover.className='lesson-cover';
      cover.style.setProperty('--scene',"url('"+ASSETS.map+"')");
      for(const node of [...intro.children].slice(0,-1)){
        cover.append(node.cloneNode(true));
        node.classList.add('lesson-intro');
      }
      lead.prepend(...[...intro.children].slice(0,-1));
      intro.prepend(cover);
    }
  }
  pages(host);
}
function translations(){
  const host=document.querySelector('.calc-wrap>div:last-child');
  if(!host)return;
  const langs=['kk','ru','en'];
  pages(host,['KZ','RU','EN']);
  const bar=host.querySelector('.page-bar');
  bar.children[langs.indexOf(guideState.output||state.dstLang)].click();
  bar.addEventListener('click',e=>{
    const i=Array.from(bar.children).indexOf(e.target);
    if(i>=0)guideState.output=langs[i];
  });
}

