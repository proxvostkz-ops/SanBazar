const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu']});
 try{
 const p=await browser.newPage({viewport:{width:390,height:780}});
 const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 const ev=s=>p.evaluate(s);
 await p.goto(require('url').pathToFileURL(__dirname+'/../app/src/main/assets/www/index.html').href);
 await ev("localStorage.setItem(STORAGE_KEY_LOCAL,JSON.stringify({coins:812,stats:{basic:{ok:2,err:1}},trophies:['piala','asyk'],soundOn:false,vibrationOn:false}))");
 await ev('loadLocalState();saveState()');
 await p.reload();
 await p.click('[data-language=ru]');await p.click('#btn-tour-close');await p.click('[data-route=trainers]');
 assert.equal(await ev("state.coins===812&&state.stats.basic.ok===2&&state.trophies.length===2"),true);
 const play=id=>ev(`navigate('map');document.querySelector('[data-section=trainers]').click();document.querySelector('[data-open-game=${id}]').click()`);
 await play('receipt');
 await ev(`initReceiptRound(335525);renderReceiptGame();
 const first=receiptState.options.find(x=>x.text==='үш');
 document.querySelector('[data-rc-pick="'+first.id+'"]').click();navigate('guide')`);
 await p.reload();await play('receipt');
 assert.equal(await ev("receiptState.picked[0].text"),'үш');
 await ev("el('btn-game-hint').click();el('journey').querySelector('[data-act=\"1\"]').click();el('journey').querySelector('[data-act]').click()");
 assert.equal(await ev('state.coins'),807);
 await ev(`for(let j=0;j<2;j++){
 for(const part of receiptState.targetParts.slice(receiptState.picked.length)){
 const id=receiptState.options.find(o=>o.text===part.text&&!receiptState.picked.some(t=>t.id===o.id)).id;
 document.querySelector('[data-rc-pick="'+id+'"]').click()
 }
 el('btn-rc-check').click()
 }`);
 assert.equal(await ev('receiptState.step'),3);
 assert.equal(await ev("addReward(35,'tenge','receipt')"),0);
 assert.equal(await ev('state.coins'),809); // 17 points after help, 2 coins and 1 point carried
 await p.reload();await play('receipt');
 assert.equal(await ev('receiptState.step===1&&!receiptState.counted'),true);
 await play('shop_game');
 await ev("document.querySelector('[data-pick-opt]').click();navigate('guide')");
 const first=await ev("profile().games.shop_game.picked[0].id");
 await p.reload();await play('shop_game');
 assert.equal(await ev('shopState.picked[0].id'),first);
 await play('dalapay');await ev("initDalaPayRound(['701','888','44','22']);renderDalaPayGame();navigate('map')");
 assert.equal(await ev("JSON.stringify(localStorage).includes('888')&&!!profile().games.dalapay"),false);
 await play('safe');await ev("safeState.input='3';renderSafeGame();navigate('shop')");
 await p.reload();await play('safe');assert.equal(await ev('safeState.input'),'3');
 await ev("navigate('map');startShift();closePanel()");
 const run=await ev("profile().shift.items");await p.reload();
 assert.deepEqual(await ev("profile().shift.items"),run);
 await ev("state.coins=100000;navigate('shop');for(const b of [...document.querySelectorAll('[data-item]:not(.collected)')]){inspectItem(b.dataset.item);el('journey').querySelector('.gold').click();closePanel()}");
 assert.equal(await ev('state.trophies.length'),36);
 const bad=[];
 for(const [width,height] of [[320,520],[360,640],[390,780],[640,320],[800,1280],[1280,800],[960,528]]){
 await p.setViewportSize({width,height});
 const result=await p.evaluate(()=>{
 const failures=[];
 for(const {src,dst} of PAIRS){
 state.uiLang=state.srcLang=src;state.dstLang=dst;profile();
 const check=label=>{
 fitSheet();
 const layer=el('journey'),box=layer.firstElementChild;
 const r=box.getBoundingClientRect();
 if(r.bottom>innerHeight+2||r.top<0||box.scrollWidth>box.clientWidth+3)failures.push([label,src,dst,Math.round(r.bottom),box.scrollWidth-box.clientWidth]);
 };
 for(const fn of [lessonList,dictionary,reviewMenu,bonusMenu,collectionMenu,badges,chooseStats]){
 fn();check(fn.name)
 }
 for(let i=0;i<12;i++){lesson(i);check('lesson'+i);lesson(i,1);check('words'+i);lesson(i,4);check('build'+i)}
 for(let g=0;g<9;g++){dictionary(g);check('dict'+g)}
 for(let k=0;k<5;k++){bonus(k);check('bonus'+k);story(k,0);check('story'+k)}
 closePanel();
 }
 return failures;
 });
 if(result.length)bad.push([width,height,result.length,result.slice(0,3)]);
 if(width===390||width===1280){
 await ev("state.uiLang=state.srcLang='ru';state.dstLang='kk';navigate('map')");
 for(const [name,fn] of Object.entries({map:'',academy:'navigate("school")',dictionary:'dictionary()',quest:'navigate("stories")',lesson:'lesson(7)',display:'displayCase()',profile:'collectionMenu()',writing:'bonus(1)'})){
 if(fn)await ev(fn);
 await p.waitForTimeout(180);await p.screenshot({path:__dirname+'/v2-'+name+width+'.png'});
 }
 await ev('closePanel()')
 }
 }
 console.log('Layout issues',bad);assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
 console.log('Integrated journey checks passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
