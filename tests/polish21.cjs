const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--disable-gpu','--mute-audio']});
 try{
 const p=await b.newPage({viewport:{width:640,height:320}});
 p.setDefaultTimeout(5000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(require('url').pathToFileURL(__dirname+'/../app/src/main/assets/www/index.html').href);
 await p.click('[data-language=ru]');await p.click('#btn-tour-close');await p.click('[data-route=trainers]');
 const result=await p.evaluate(()=>{
  state.soundOn=false;state.vibrationOn=false;
  resumeGame('safe');navigate('safe');
  for(let i=0;i<31;i++){lastPractice.time-=40000;document.querySelector('.question img').click()}
  const before=dailyWallet().ms;
  practiceStart();lastPractice.time-=15000;document.querySelector('[data-sf-key="2"]').click();
  const active=dailyWallet().ms;
  const morning=shiftSlot()-(shiftSlot()%2);
  const coins=[dailyQuestReward(morning),dailyQuestReward(morning),dailyQuestReward(morning+1),dailyQuestReward(morning+1)];
  const word=wordValue('бір мың');
  const prizes=[0,.74,.75,.94,.95,.99].map(chestValue);
  navigate('map');openSettingsModal();
  return {before,active,coins,word,prizes}
 });
 assert.equal(result.before,0);assert.ok(result.active>=15000);
 assert.deepEqual(result.coins,[20,0,15,0]);assert.equal(result.word,1000);
 assert.deepEqual(result.prizes,[5,5,10,10,15,15]);
 for(const [width,height] of [[640,320],[740,360],[800,500],[1024,460],[320,480],[390,780]]){
  await p.setViewportSize({width,height});
  for(const lang of ['ru','kk','en']){
   const metric=await p.evaluate(lang=>{
    state.uiLang=lang;openSettingsModal();layoutScreen();
    const r=el('btn-close-settings').getBoundingClientRect();
    const tab=el('settings-modal-body').querySelector('.page-bar button:last-child').getBoundingClientRect();
    return [r.left,r.bottom,tab.right,tab.top,document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.id];
   },lang);
   assert.equal(metric[4],'btn-close-settings',JSON.stringify([width,lang,metric]));
   assert.ok(metric[0]>=metric[2]-1||metric[1]<=metric[3]+1);
  }
 }
 assert.deepEqual(errors,[]);console.log('Practice, quests, hints, chest tiers and settings passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
