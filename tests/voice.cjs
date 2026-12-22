const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--disable-gpu','--mute-audio']});
 try{
 const page=await b.newPage();
 await page.goto(require('url').pathToFileURL(__dirname+'/../app/src/main/assets/www/index.html').href);
 await page.click('[data-language=ru]');await page.click('#btn-tour-close');await page.click('[data-route=trainers]');
 await page.click('#btn-lang-pair');
 const result=await page.evaluate(async()=>{
   ensureAudio();
   await ensureKKBuffers();
   const list=[...range(1000).map(n=>fmt(n,'kk')),...range(30,0,33001).map(n=>fmt(12345+n,'kk')+' теңге'),...range(20,1990).map(n=>fmt(n,'kk','year')),...range(20).map(n=>NumeralFormatter.formatPhoneBlock(String(n).padStart(2,'0'),'kk'))];
   const missing=new Set();
   for(const text of list){
     for(const fast of [false,true]){
       const words=text.toLowerCase().split(' ');
       for(const word of words)if(!KK_SPRITE_MAP[word])missing.add(word);
       for(const unit of voiceUnits(words,fast)){
         if(!unit.clip)continue;
         const [bank,start,len]=unit.clip,buffer=kkAudioBuffers[bank];
         if(!buffer||start<0||start+len>buffer.duration+.05||!Number.isFinite(clipVolume(buffer,unit.clip)))throw Error(text+' '+unit.clip+' / '+buffer?.duration);
       }
     }
   }
   await playKKStudioPhrase('үш жүз отыз бес мың бес жүз жиырма бес','fast');
   const nodes=activeKKNodes.length;stopAllSpeech();
   return [list.length,nodes,[...missing],activeKKNodes.length];
 });
 console.log('Kazakh speech',result);
 assert.ok(result[1]>0&&result[1]<9);
 assert.deepEqual(result[2],[]);
 assert.equal(result[3],0);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
