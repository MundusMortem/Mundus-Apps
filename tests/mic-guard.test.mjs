import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const js=readFileSync(new URL('../apps/microphone/guard.js',import.meta.url),'utf8');
function trial(delay,rate=48000,enabled=true){
 let Guard;
 vm.runInNewContext(js,{sampleRate:rate,AudioWorkletProcessor:class{port={postMessage(){}}},registerProcessor:(_,g)=>Guard=g});
 const g=new Guard();g.port.onmessage({data:enabled});
 let seed=5431,last=0;
 const input=new Float32Array(128),mix=new Float32Array(128),output=new Float32Array(rate);
 let voice=0,echo=0;
 for(let t=0;t+128<rate;t+=128){
  for(let j=0;j<128;j++){
   const k=t+j;
   seed=(Math.imul(1664525,seed)+1013904223)>>>0;
   last=.86*last+.12*(seed/4294967296-.5);
   input[j]=k<rate*.13?last:0;
   if(k>=delay)input[j]+=output[k-delay]*.85;
   mix[j]=input[j]*.6;
  }
  g.process([[input],[mix]],[[output.subarray(t,t+128)]]);
  for(let j=0;j<128;j++){
   if(t+j<rate*.13)voice+=output[t+j]**2;
   if(t+j>=delay+.05*rate && t+j<delay+.13*rate)echo+=output[t+j]**2;
  }
 }
 assert.ok(voice>1);
 return echo/voice;
}
for(const rate of [44100,48000])for(const ms of [175,350,620]){
 test('Delayed returns at '+ms+' ms and '+rate+' Hz',()=>{
 const delay=Math.round(rate*ms/1000);
 const ratio=trial(delay,rate)/trial(delay,rate,false);
 assert.ok(ratio<.12,'remaining energy '+ratio);
 });
}
