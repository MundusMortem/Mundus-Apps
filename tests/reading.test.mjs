import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {words,phrases}=JSON.parse(await readFile(new URL('../apps/reading/deck.json',import.meta.url)));
test('Reading has unique ranks, whole-word pairs and two examples per focus at every level',()=>{
  assert.equal(words.length,1000);
  assert.equal(new Set(words).size,1000);
  assert.equal(new Set(phrases).size,phrases.length);
  const examples=phrases.map(p=>p.split(' ').map(w=>words.indexOf(w)));
  assert(examples.every(ids=>ids.length>=2 && ids.every(i=>i>=0)));
  for(const level of [25,50,100,200,300,500,800,1000]){
    const count=Array(level).fill(0);
    for(const ids of examples)if(Math.max(...ids)<level)for(const id of new Set(ids))count[id]++;
    count.forEach((n,i)=>assert(n>=2,words[i]));
  }
});
