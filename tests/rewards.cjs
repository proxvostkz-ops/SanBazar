const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--disable-gpu']});
 try{
 const p=await b.newPage();
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(require('url').pathToFileURL(__dirname+'/../app/src/main/assets/www/index.html').href);
 await p.click('[data-language=ru]');await p.click('#btn-tour-close');await p.click('[data-route=trainers]');await p.evaluate(()=>navigate('map'));
 const res=await p.evaluate(()=>{
 state.soundOn=state.vibrationOn=false;
 const find=label=>{
   const button=[...document.querySelectorAll('#journey [data-act]')].find(b=>b.textContent.trim().toLowerCase()===String(label).toLowerCase());
   if(!button)throw Error(label+' missing '+el('journey')?.innerText);button.click()
 };
 const d=profile(),coins=state.coins;
 for(let k=0;k<10;k++){
   delete d.shifts[shiftSlot()];
   d.shift={slot:shiftSlot(),kind:k,index:4,items:[0,0,0,0,{k,n:27}]};
   startShift();
   if(k===1){for(const w of fmt(27).split(' '))find(w)}
   else{find(k===0?'27 ₸':k===2?'27 007':[5,6,7].includes(k)?fmt(27):'27')}
   find(nextText());if(d.shift)throw Error('shift not finished '+k);
 }
 const after=state.coins;startShift();closePanel();navigate('map');
 for(let i=0;i<12;i++){
   for(let repeat=0;repeat<2;repeat++){
     lesson(i,5);
   }
 }
 for(let i=0;i<5;i++){
   for(let j=0;j<3;j++){
     story(i,j);find(scenes()[i][2][j][0]);
   }
 }
 const total=state.coins;
 for(let i=0;i<5;i++){story(i,2);find(scenes()[i][2][2][0])}
 const replay=state.coins;
 state.chests=1;typing('test',55,()=>{state.chests--},bonusMenu);el('written').value=fmt(55);find('✓ Проверить');find(nextText());
 const repeat={};for(const lang of ['ru','kk','en']){
   state.dstLang=lang;
   for(const phrase of expressions[lang]){
     if(!phrase)throw Error('missing expression')
   }
   for(let j=0;j<30;j++)bonus(0);
   repeat[lang]=lessons().length;
 }
 return {earned:after-coins,total:total-after,replay:replay-total,chests:state.chests,repeat};
 });
 console.log(res,errors);assert.deepEqual(errors,[]);
 assert.equal(res.earned,500);assert.equal(res.total,390);assert.equal(res.replay,0);assert.equal(res.chests,0);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
