import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
const {words,phrases,decks}=JSON.parse(gunzipSync(await readFile(new URL('../apps/reading/reading.bin',import.meta.url))));
const ranks=new Map(words.map((w,i)=>[w,i+1]));
const rows=phrases.map(p=>p.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g));
test('Reading vocabulary and sentence case',()=>{
  assert.equal(words.length,10000);
  assert.equal(ranks.size,10000);
  assert.equal(new Set(rows.map(row=>row.join(' '))).size,phrases.length);
  for(const p of phrases){
    assert.doesNotMatch(p,/\bi\b/,p);
    if(/[.!?]$/.test(p))assert.match(p,/^[A-Z]/,p);
    if(/^(?:Who |What |Where |Why |When |How |Which |Is |Are |Do (?:you|I|they|we) |Does |Did |Can |Will |Should |Would |Could |Was |Were )\b/.test(p))assert.match(p,/[?!]$/,p);
  }
});
for(const n of [25,50,100,200,300,500,800,1000,2000,3000,4000,5000,6000,7000,8000,9000,10000]){
  test('Reading level '+n+' has unique, in-level pairs for every copy',()=>{
    const ids=decks[n];
    assert.equal(new Set(ids).size,ids.length);
    let j=0;
    for(let i=0;i<n;i++){
      const copies=i<25?12:i<50?10:i<100?8:i<200?6:i<300?5:i<500?4:i<800?3:2;
      for(let k=0;k<copies;k++){
        const row=rows[ids[j++]];
        assert(row.includes(words[i]),words[i]);
        assert(row.every(w=>ranks.get(w)<=n),row.join(' '));
      }
    }
    assert.equal(j,ids.length);
  });
}
