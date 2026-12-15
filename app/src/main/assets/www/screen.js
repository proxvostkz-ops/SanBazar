// Both stages always derive from the same phrase. Repeated words need distinct tile IDs.
function splitAmount(n,language){
  const blocks=[[],[]];
  for(const part of NumeralFormatter.formatParts(n,language)){
    const words=language==='kk'?part.text.split(' '):[part.text];
    for(const text of words)blocks[part.part==='th'?0:1].push({text,part:part.part});
  }
  return blocks;
}
function rcPrompt(){
  const n=receiptState.step===1?receiptState.triad1*1000:receiptState.triad2;
  const action={ru:'Соберите',kk:'Құраңыз',en:'Build'}[state.uiLang];
  return action+' · '+formatTenge(n);
}
function trimAnswer(game){
  const i=game.picked.findIndex((x,i)=>game.targetParts[i]?.text!==x.text);
  if(i<0)return false;
  game.picked.splice(i);
  game.hintTileId=null;
  showToast({ru:'Исправьте слово № ',kk:'Сөзді түзетіңіз № ',en:'Try again at word ' }[state.uiLang]+(i+1));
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
  if(!history || history.querySelector('.turns') || safeState.history.length<=2)return;
  const bar=document.createElement('div');
  bar.className='turns';
  const count=Math.ceil(safeState.history.length/2);
  bar.innerHTML='<button>‹</button><b>'+(historyPage+1)+' / '+count+'</b><button>›</button>';
  bar.firstChild.disabled=!historyPage;
  bar.lastChild.disabled=historyPage===count-1;
  bar.firstChild.onclick=()=>{historyPage--;renderSafeGame()};
  bar.lastChild.onclick=()=>{historyPage++;renderSafeGame()};
  history.prepend(bar);
}
// Measure the actual WebView after Android insets, text wrapping and keyboard changes.
function fitPanel(host,child,padding){
  if(!child || !host.clientHeight)return;
  const space=Math.max(1,host.clientHeight-padding);
  child.style.zoom='1';
  const height=child.getBoundingClientRect().height;
  if(height>space){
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
function layoutScreen(){
  const main=document.getElementById('main-content');
  main.dataset.view=currentView;
  updateHistory();
  const style=getComputedStyle(main);
  fitPanel(main,main.firstElementChild,parseFloat(style.paddingTop)+parseFloat(style.paddingBottom)+5);
  for(const modal of document.querySelectorAll('[id^=modal-]:not(.hidden)'))fitPanel(modal,modal.firstElementChild,24);
}
document.addEventListener('DOMContentLoaded',()=>{
  const observer=new MutationObserver(layoutScreen);
  observer.observe(document.getElementById('main-content'),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  for(const modal of document.querySelectorAll('[id^=modal-]'))observer.observe(modal,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class']});
  new ResizeObserver(layoutScreen).observe(document.getElementById('main-content'));
  window.addEventListener('resize',layoutScreen);
  document.fonts?.ready.then(layoutScreen);
  document.addEventListener('load',layoutScreen,true);
  layoutScreen();
});

function lessonPages(host){
  const intro=host.previousElementSibling;
  const card=document.createElement('div');
  card.className='wood-panel p-3 space-y-2';
  while(intro.children.length>1)card.append(intro.firstElementChild);
  
  // Split long example lists without losing their original audio indexes.
  for(const rule of [...host.children]){
    const examples=rule.lastElementChild;
    let previous=rule;
    for(const example of Array.from(examples.children).slice(1)){
      const page=rule.cloneNode(false);
      page.append(rule.firstElementChild.cloneNode(true));
      const list=examples.cloneNode(false);
      list.append(example);page.append(list);previous.after(page);previous=page;
    }
  }
  host.prepend(card);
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

