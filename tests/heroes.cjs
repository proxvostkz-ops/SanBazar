const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const url=require('url').pathToFileURL(__dirname+'/../app/src/main/assets/www/index.html').href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu']});
 try{
  const p=await browser.newPage({viewport:{width:390,height:780}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url);
  await p.click('[data-language=ru]');
  await p.click('#btn-tour-close');
  await p.click('[data-route=trainers]');
  const seen=await p.evaluate(()=>{
    state.soundOn=false;
    const all=new Set();
    for(let i=0;i<40;i++){
      navigate('map');
      const cast=new Map(JSON.parse(localStorage.getItem('sanbazar.portraits.v1.cast')));
      if(cast.size!==26||new Set(cast.values()).size!==26)throw Error('duplicate portrait');
      for(const id of cast.values())all.add(id);
      navigate('trainers');
    }
    return [...all];
  });
  for(const id of ['owl','foal','squirrel','snowcat'])assert.ok(seen.includes(id),id);
  for(const [width,height] of [[390,780],[1280,800],[320,540]]){
    await p.setViewportSize({width,height});
    for(const game of ['shop_game','dalapay','receipt','safe']){
      const ok=await p.evaluate(async game=>{
        navigate('trainers');
        const button=document.querySelector('[data-open-game='+game+']');
        const path=button.querySelector('img').src;
        const color=getComputedStyle(button).getPropertyValue('--hero');
        button.click();
        const check=()=>document.querySelector('.question img').src===path &&
          getComputedStyle(el('app')).getPropertyValue('--hero')===color;
        if(!check())return false;
        renderView();
        await document.querySelector('.question img').decode();
        return check();
      },game);
      assert.ok(ok,game);
      if(process.env.HERO_PREVIEW && width===390)await p.screenshot({path:process.env.HERO_PREVIEW+'/'+game+'.png'});
    }
  }
  assert.deepEqual(errors,[]);
  console.log('Portraits:',seen.length,'- rotation, continuity and colour OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
