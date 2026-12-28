const fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(__dirname+'/../app/src/main/assets/www/'+f+'.js','utf8');
const economy=read('economy'),challenges=read('challenges');
let seed=210;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const model=new Function('rand',`
let state,day,slot;
const localDay=()=>day,shiftSlot=()=>slot;
`+economy.slice(economy.indexOf('const practiceAwards'),economy.indexOf('function nextMilestone'))+`
return (answers,error,hint,second,open)=>{
 state={coins:80,chests:0,prizes:[]};
 let tasks=0,next=5,carry=0;
 for(day=1;day<=150;day++){
  slot=day*2;
  state.coins+=practiceAwards.reduce((a,b)=>a+b,0)+dailyQuestReward();
  if(rand()<second){slot++;state.coins+=dailyQuestReward()}
  let points=0,solved=0;
  for(let n=0;n<answers;n++){
    if(rand()<error)continue;
    const aided=rand()<hint;
    const p=[5,15,20,25,30,35][Math.floor(rand()*6)];
    if(aided&&rand()<.25)state.coins-=5;
    points+=aided?Math.floor(p/2):p;
    solved++;
  }
  state.coins+=trainerReward(points);
  tasks+=solved+5+(slot%2)*5;
  while(tasks>=next){next+=5+Math.floor(rand()*6);state.chests++;state.prizes.push(chestValue(rand()))}
  while(state.chests&&rand()<open)claimPrize();
  if(state.coins>=16480)return day;
 }
 return 151
}`)(random);
for(const [key,args] of Object.entries({beginner:[20,.32,.2,.2,.4],regular:[32,.14,.08,.55,.7],active:[55,.06,.03,.9,.94]})){
 const runs=Array.from({length:3000},()=>model(...args)).sort((a,b)=>a-b);
 console.log(key,'days p10/50/90',runs[300],runs[1500],runs[2700],'within 90',runs.filter(x=>x<=90).length);
 assert.ok(runs[1500]>=45&&runs[1500]<=105);
}
