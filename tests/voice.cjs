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
   const nodes=activeKKNodes.length;
     if(activeKKNodes.length!==1)throw Error('335525 must use a single recording');
     stopAllSpeech();
     await playKKStudioPhrase(fmt(335525,'kk')+' теңге','fast');
     if(activeKKNodes.length!==1)throw Error('currency recording');
     stopAllSpeech();
   const calls=[];
   window.NativeBridge={
     speakWithMode:(...args)=>calls.push(args),
     speakOfflineKazakh:(...args)=>calls.push(args)
   };
   navigate('guide');guideState.output='kk';
   for(const n of [27,9999,10000,12345,335525,999999,1000000,1335525,12345678,49999999,50000000]){
     guideState.value=String(n);renderGuideView();
     for(const pace of ['fast','slow']){
       document.querySelector('[data-g-speak="kk"][data-g-pace="'+pace+'"]').click();
       await new Promise(resolve=>setTimeout(resolve,15));
       if(!activeKKNodes.length||calls.length)throw Error('unexpected speaker '+n+' '+pace);
       if(pace==='fast'&&n>=1000000&&activeKKNodes.some(node=>node.buffer!==kkAudioBuffers[3]))throw Error('mixed voice');
       stopAllSpeech();
     }
   }
   for(const lang of ['kk','ru','en']){
     state.uiLang=lang;renderGuideView();
     const input=el('inp-guide');
     for(const n of ['50000001','1000000000','50000000']){
       input.value=n;input.dispatchEvent(new Event('input'));
       const invalid=Number(n)>50000000;
       if(el('guide-limit').hidden===invalid||!el('guide-limit').textContent.includes({ru:'Введите',kk:'енгізіңіз',en:'Enter'}[lang]))throw Error(lang+' limit');
       if([...document.querySelectorAll('[data-output]')].some(x=>!!x.textContent===invalid))throw Error('translation limit');
       if([...document.querySelectorAll('[data-g-speak]')].some(x=>x.disabled!==invalid))throw Error('speech limit');
     }
   }
   return [list.length,nodes,[...missing],activeKKNodes.length];
 });
 console.log('Kazakh speech',result);
 assert.ok(result[1]>0&&result[1]<9);
 assert.deepEqual(result[2],[]);
 assert.equal(result[3],0);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
