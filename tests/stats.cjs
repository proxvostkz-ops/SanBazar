const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const p=await browser.newPage({viewport:{width:390,height:780}});
 p.setDefaultTimeout(3500);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(require('url').pathToFileURL(__dirname+'/../app/src/main/assets/www/index.html').href);
 await p.click('[data-language=ru]');await p.click('#btn-tour-close');await p.click('[data-route=trainers]');
 await p.evaluate(()=>{
   state.soundOn=state.vibrationOn=false;
   navigate('map');
   for(const [source,target,right,wrong] of [['ru','kk',2,0],['en','kk',1,1],['kk','ru',1,2],['ru','en',0,4]]){
     state.srcLang=source;state.dstLang=target;
     for(let i=0;i<right;i++)addReward(15,'basic','shop');
     for(let i=0;i<wrong;i++)recordMistake('basic');
   }
   saveState();openStats('');
 });
 async function check(label,right,wrong){
   const text=await p.locator('.mastery > div').nth(2).innerText();
   assert.ok(text.includes('✓ '+right)&&text.includes('✗ '+wrong),label+' '+text);
   assert.equal(await p.locator('#stat-filter').innerText(),label+' ▾');
   if(process.env.STATS_PREVIEW){
     await p.waitForTimeout(350);
     await p.screenshot({path:process.env.STATS_PREVIEW+'-'+label+'.png'});
   }
 }
 async function filter(i){
   await p.click('#stat-filter');await p.click('#journey [data-act="'+i+'"]');
 }
 await check('Все',4,7);
 for(let pass=0;pass<2;pass++){
   await filter(1);await check('KZ',3,1);
   await filter(2);await check('RU',1,2);
   await filter(3);await check('EN',0,4);
   await filter(0);await check('Все',4,7);
   if(!pass){
     await p.setViewportSize({width:1024,height:768});
     await p.reload();await p.click('[data-section=results]');
     await p.evaluate(()=>sectionEntries('results')[0].open());
     await check('EN',0,4);
   }
 }
 await p.click('#btn-lang-pair');await p.click('[data-set-pair=ru_kk]');
 await check('KZ',3,1);
 await filter(4);assert.match(await p.locator('#journey').innerText(),/75% · 3 \/ 4/);
 assert.deepEqual(errors,[]);console.log('Language stats and totals passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
