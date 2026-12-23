'use strict';
// Prefer recorded phrases inside larger amounts, retaining slow word-by-word playback.
function voiceUnits(words,fast){
  // Use one tempo for the entire amount. Never splice an unbroken first
  // phrase onto isolated dictionary words at the end of a large number.
  if(fast&&words.length>1&&words.every(w=>KK_AMOUNT_MAP[w])){
    return words.map(w=>({w,clip:KK_AMOUNT_MAP[w],boundary:w==='мың'||w==='миллион'}));
  }
  const units=[];
  for(let i=0;i<words.length;){
    let count=1,w=words[i],clip=fast&&KK_FAST_WORD_MAP[w]||KK_SPRITE_MAP[w];
    if(fast&&kkAudioBuffers[2]){
      for(let j=words.length;j>i+1;j--){
        const phrase=words.slice(i,j).join(' ');
        if(KK_FLUENT_MAP[phrase]){clip=[2,...KK_FLUENT_MAP[phrase]];count=j-i;break}
      }
    }
    i+=count;
    units.push({w,clip,boundary:['мың','миллион'].includes(words[i-1])});
  }
  return units;
}


// Match perceived volume between the two word banks without amplifying peaks.
const gainCache=new Map();
function clipVolume(buffer,[bank,start,duration]){
  const key=bank+'_'+start;
  if(gainCache.has(key))return gainCache.get(key);
  const samples=buffer.getChannelData(0),from=Math.floor(start*buffer.sampleRate);
  const end=Math.min(samples.length,from+Math.floor(duration*buffer.sampleRate));
  let energy=0,peak=0,count=0;
  for(let i=from;i<end;i++){
    const amp=Math.abs(samples[i]);peak=Math.max(peak,amp);
    if(amp>.015){energy+=amp*amp;count++}
  }
  const rms=count?Math.sqrt(energy/count):0;
  const volume=rms?Math.min(.94/peak,1.24,Math.max(.78,.15/rms)):1;
  gainCache.set(key,volume);return volume;
}