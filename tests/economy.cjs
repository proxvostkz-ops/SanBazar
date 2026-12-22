const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({viewport:{width:360,height:640}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(require('url').pathToFileURL(__dirname+'/../app/src/main/assets/www/index.html').href);
 await p.click('[data-language=ru]');await p.click('#btn-tour-close');await p.click('[data-route=trainers]');
 const result=await p.evaluate(()=>{
  state.soundOn=state.vibrationOn=false;
  const base=state.coins;
  resumeGame('shop_game');navigate('shop_game');
  lastPractice.time-=46000;practiceInput();
  const idle=dailyWallet().ms;
  lastPractice.time-=15000;practiceInput();
  const active=dailyWallet().ms;
  navigate('map');
  creditPractice(300000-active);
  const awards=[state.coins-base];
  for(let i=0;i<4;i++){creditPractice(300000);awards.push(state.coins-base)}
  const points=[trainerReward(595),trainerReward(10),trainerReward(45),trainerReward(5)];
  const first=dailyQuestReward();
  state.dstLang='en';
  const repeat=dailyQuestReward();
  navigate('shop');inspectItem('altyn');el('journey').querySelector('[data-act="2"]').click();
  closePanel();navigate('map');saveState();
  return {idle,active,awards,points,first,repeat,days:state.wallet.days}
 });
 assert.ok(result.active>=15000&&result.active<20000);delete result.active;
 assert.deepEqual(result,{idle:0,awards:[30,65,105,160,160],points:[59,1,1,0],first:20,repeat:0,days:1});
 await p.reload();await p.waitForSelector('#prices-start');
 assert.deepEqual(await p.evaluate(()=>{
   const res=[state.goal,trainerReward(45),dailyQuestReward(),dailyWallet().ms];
   state.wallet.today.day='2020-01-01';
   return res.concat(dailyWallet().ms,trainerReward(10),dailyQuestReward(),state.wallet.days);
 }),['altyn',1,0,1200000,0,1,20,1]);
 await p.evaluate(()=>{creditPractice(600000);navigate('map')});
 await p.waitForTimeout(2500);
 if(process.env.PREVIEW)await p.screenshot({path:process.env.PREVIEW});
 await p.evaluate(()=>{navigate('shop');collectionMenu();practiceInfo();closePanel();inspectItem('altyn');state.coins=2000;inspectItem('altyn');el('journey').querySelector('.gold').click()});
 assert.equal(await p.evaluate(()=>!state.goal&&state.trophies.includes('altyn')),true);
 assert.deepEqual(errors,[]);console.log('Economy, active practice, savings and rollover passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
