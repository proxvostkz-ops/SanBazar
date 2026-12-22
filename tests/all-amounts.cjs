const fs=require('fs'),vm=require('vm'),root='app/src/main/assets/www/',s=fs.readFileSync(root+'index.html','utf8'),js=fs.readFileSync(root+'screen.js','utf8');
const program=s.slice(s.indexOf('const NumeralFormatter ='),s.indexOf('const I18N ='))+js.slice(js.indexOf('function splitAmount'),js.indexOf('function rcPrompt'))+s.slice(s.indexOf('function shuffle'),s.indexOf('function initShopRound'))+s.slice(s.indexOf('let receiptState ='),s.indexOf('function renderReceiptGame'))+`
let roundUsedHint=false,state={dstLang:'kk'};
function resetIdleHintTimer(){}
for(const lang of ['kk','ru','en']){
 state.dstLang=lang;
 let steps=0,amounts=0;
 for(let n=1000;n<=999999;n+=lang==='kk'?1:61){
   initReceiptRound(n);
   if(receiptState.groups.flat().map(x=>x.text).join(' ')!==NumeralFormatter.format(n,lang).toLowerCase())throw Error(n);
   if(!receiptState.groups[0].length||!!(n%1000)!==!!receiptState.groups[1].length)throw Error(n);
   for(let i=0;i<2;i++){
     if(!receiptState.groups[i].length)continue;
     if(i)setupReceiptStep(2);
     const pool=receiptState.options.slice();
     if(pool.length>6||new Set(pool.map(x=>x.id)).size!==pool.length)throw Error(n);
     for(const x of receiptState.targetParts){
       const j=pool.findIndex(y=>y.text===x.text);
       if(j<0||!x.text||x.text.includes('undefined'))throw Error(n+' '+x.text);
       pool.splice(j,1);
     }
     steps++;
   }
   amounts++;
 }
 console.log(lang,amounts,steps);
}`;
const progress=fs.readFileSync(root+'progress.js','utf8');
new Function(progress.slice(progress.indexOf('function fresh('),progress.indexOf('function activeTime('))+program)();
