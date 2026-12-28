// Weights are stored in the units stamped on the equipment. Round only displayed totals.
const bars={bb:'Barbell / Olympic bar',ez:'EZ curl bar',trap:'Trap bar'}
const plateDefaults={lb:[45,35,25,10,5,2.5,1.25],kg:[25,20,15,10,5,2.5,1.25,.5]}
const plateUnit=(n,from,to)=>from===to?n:from==='kg'?n/0.45359237:n*0.45359237
const plateRound=n=>+n.toFixed(2)
const barKey=x=>x&&Object.hasOwn(bars,weightKey(x))?weightKey(x):null
function platePairs(stock){
 if(typeof stock!=='string'||stock.length>500)throw Error('Check the plate list.')
 if(!stock.trim())return []
 let sizes=new Map()
 for(let v of stock.split(',')){
 let m=v.trim().match(/^(\d*\.?\d{1,2}|\d+)\s*[x×]\s*(\d+)$/i)
 if(!m)throw Error('Enter pairs like 45x2, 25x1.')
 let w=+m[1],n=+m[2]+(sizes.get(w)||0)
 if(w<.01||w>1000||n>30||+m[2]<1||sizes.size>=20)throw Error('Use 1–30 pairs per size, up to 20 sizes.')
 sizes.set(w,n)
 }
 return [...sizes].sort((a,b)=>b[0]-a[0])
}
function cleanRig(data){
 if(!data||!['lb','kg'].includes(data.unit))throw Error('Check plate unit')
 let out={unit:data.unit,stock:platePairs(data.stock).map(a=>a.join('x')).join(',')}
 for(let k in bars)if(data[k]){
 let {w,unit}=data[k]
 if(!Number.isFinite(w)||w<=0||w>1000||!['kg','lb'].includes(unit))throw Error('Check empty weight for '+bars[k])
 out[k]={w,unit}
 }
 return out
}
function plateEditor(p){
 let rig=p?.rig,unit=rig?.unit||p?.unit||d.unit
 return `<article id="barSetup" hidden>
 <label><input type="checkbox" id="usePlates" onchange="countGear()" ${rig?'checked':''}> Set up bars &amp; plates</label>
 <small>Your Olympic bar works for regular barbell lifts. Select benches and racks separately.</small>
 <div id="plateInputs" oninput="countGear()">
 <p>Enter the empty weight stamped on each bar. Include collars here if you always count them.</p>
 ${Object.entries(bars).map(([k,name])=>`<div id="emptyRow_${k}" class="row">${fields([['empty_'+k,name,rig?.[k]?.w??'']])}${pick('emptyUnit_'+k,'Bar unit',['lb','kg'],(rig?.[k]?.unit||unit)==='kg'?1:0)}</div>`).join('')}
 <small>Use only bars that accept these plates. This replaces the list of total weights for each selected bar.</small>
 ${pick('plateUnit','Unit printed on plates',['lb','kg'],unit==='kg'?1:0,'drawPairs()')}
 <b>Available pairs</b><small>One pair means two plates. Four 45 lb plates = 2 pairs. Leave unused sizes at zero.</small>
 <div id="pairGrid"></div>
 <label>Other sizes · weight × pairs<input id="customPairs" type="text" placeholder="e.g. 0.25x1, 15x2"></label>
 <small>Change the plate unit to enter a new list. Leave all counts at zero for an empty bar only.</small>
 </div></article>`
}
function drawPairs(stock=''){
 let unit=num('plateUnit')?'kg':'lb',sizes=plateDefaults[unit],a=platePairs(stock)
 $('pairGrid').innerHTML=sizes.map((w,i)=>'<label>'+w+' '+unit+'<input type="number" inputmode="numeric" min="0" max="30" step="1" id="pairs_'+i+'" value="'+(a.find(t=>t[0]===w)?.[1]||0)+'" onfocus="this.select()"></label>').join('')
 $('customPairs').value=a.filter(t=>!sizes.includes(t[0])).map(t=>t.join('x')).join(', ')
}
function plateSelection(ids){
 let enabled=ids.some(k=>Object.hasOwn(bars,k))
 $('barSetup').hidden=!enabled
 $('plateInputs').hidden=!checked('usePlates')
 for(let k in bars){
 $('emptyRow_'+k).hidden=!ids.includes(k)
 if(checked('usePlates')&&value('empty_'+k))$('loadRow_'+k).hidden=true
 }
}
function readRig(ids){
 if(!checked('usePlates')||!ids.some(k=>Object.hasOwn(bars,k)))return
 let unit=num('plateUnit')?'kg':'lb',rig={unit},a=[]
 for(let k in bars)if(ids.includes(k)&&value('empty_'+k)!=='')rig[k]={w:num('empty_'+k),unit:num('emptyUnit_'+k)?'kg':'lb'}
 if(!Object.keys(bars).some(k=>rig[k]))throw Error('Enter the empty weight of at least one selected bar.')
 plateDefaults[unit].forEach((w,i)=>{
 let n=num('pairs_'+i)
 if(!Number.isInteger(n)||n<0||n>30)throw Error('Use 0–30 whole pairs.')
 if(n)a.push(w+'x'+n)
 })
 if(value('customPairs').trim())a.push(value('customPairs'))
 rig.stock=a.join(',')
 return cleanRig(rig)
}
function rigText(r){
 return Object.entries(bars).filter(([k])=>r[k]).map(([k,name])=>name+' '+r[k].w+' '+r[k].unit).join(' · ')+' · '+(r.stock?'Pairs ('+r.unit+') '+r.stock:'Empty bar only')
}
function configuredBar(x){
 let k=barKey(x),rig=locationProfile()?.rig
 return k&&rig?.[k]?rig:null
}
// Bounded subset sum in hundredths of a plate unit. Retain the shortest exact path.
// Binary bundles avoid iterating one copy at a time for large inventories.
const plateCache=new Map()
function solvePlates(stock,oneEnd,limit){
 let key=stock+'|'+oneEnd,old=plateCache.get(key)
 if(old&&old.limit>=limit)return old
 limit=Math.max(100000,limit)
 let sizes=platePairs(stock),steps=[],divisor=0
 function gcd(a,b){return b?gcd(b,a%b):a}
 for(let [w,n] of sizes){
 let cents=Math.round(w*100)
 divisor=gcd(divisor,cents)
 if(oneEnd)n*=2
 for(let step=1;n;step*=2){
 let q=Math.min(n,step);n-=q;steps.push({w,q,cents:cents*q})
 }
 }
 divisor=divisor||1
 let cap=Math.floor(Math.min(limit,steps.reduce((s,t)=>s+t.cents,0))/divisor)
 let cost=new Uint16Array(cap+1).fill(65535),links=[]
 cost[0]=0
 for(let {cents,q} of steps){
 let added=cents/divisor,used=new Uint8Array(Math.ceil((cap+1)/8))
 for(let i=cap;i>=added;i--)if(cost[i-added]+q<cost[i]){
 cost[i]=cost[i-added]+q;used[i>>3]|=1<<(i&7)
 }
 links.push(used)
 }
 let result={limit,cap,cost,divisor,links,steps}
 if(plateCache.size>=6)plateCache.clear()
 plateCache.set(key,result)
 return result
}
function plateResult(rig,k,target,oneEnd=false,unit=d.unit){
 let bar=rig[k],base=plateUnit(bar.w,bar.unit,unit),factor=plateUnit(oneEnd?1:2,rig.unit,unit)
 if(!Number.isFinite(target)||target<=0||target>10000)return null
 let empty=plateRound(base)
 if(target<empty-.00001)return {empty,total:0,exact:false,stack:''}
 let limit=Math.floor((target+.0049999-base)*100/factor)
 let {cap,cost,divisor,links,steps}=solvePlates(rig.stock,oneEnd,Math.max(0,limit))
 let idx=Math.min(cap,Math.max(0,Math.floor(limit/divisor)))
 while(idx&&cost[idx]===65535)idx--
 let total=plateRound(base+factor*idx*divisor/100),counts=new Map()
 for(let j=steps.length-1;j>=0&&idx;j--)if(links[j][idx>>3]&(1<<(idx&7))){
 let {cents,w,q}=steps[j];counts.set(w,(counts.get(w)||0)+q);idx-=cents/divisor
 }
 let stack=[...counts].reverse().map(([w,n])=>n>1?n+' × '+w:String(w)).join(' + ')
 return {empty,total,exact:total===plateRound(target),stack:stack?stack+' '+rig.unit:'Empty bar'}
}
function plateFit(x,w){
 let rig=configuredBar(x)
 if(!rig)return null
 return plateResult(rig,barKey(x),w,required(x).includes('land'))?.total||0
}
function plateHint(x,s,i,j){
 let k=barKey(x)
 if(!k)return ''
 let rig=configuredBar(x)
 if(!rig){
 let setup=j===0?btn('Set up bar & plates',"gearEditor(!!locationProfile(),true,'"+k+"')",'link'):''
 let gym=locationProfile()||d,old=gym.plates?.[d.unit]
 if(!old||!gym.emptyBars?.[k]||gym.emptyBars[k].unit!==d.unit)return setup
 rig={unit:d.unit,stock:old,[k]:gym.emptyBars[k]}
 }
 let single=required(x).includes('land'),r=plateResult(rig,k,s.w,single)
 let bar=rig[k].w+' '+rig[k].unit+' bar'
 if(!r)return '<small>'+bar+' · enter total including bar</small>'
 if(!r.total)return '<small class="warning">Below empty bar · '+r.empty+' '+d.unit+'</small>'
 let label=r.stack==='Empty bar'?bar+' only':bar+' · '+(single?'Free end':'Each side')+' · <b>'+r.stack+'</b>'
 if(r.exact)return '<small>'+label+'</small>'
 return '<small class="warning">Closest below · '+r.total+' '+d.unit+' · '+label+'</small>'+(s.done?'':btn('Use '+r.total+' '+d.unit,'usePlateFit('+i+','+j+','+r.total+')','link'))
}
function usePlateFit(i,j,w){
 let s=d.active.items[i].sets[j]
 if(s.done)return
 s.w=w;s.weightEdited=true;s.chooseLoad=false;delete s.trial;delete s.borrowed;save();render()
}
function paintPlates(i,j){
 let x=d.active.items[i],out=$('plate_'+i+'_'+j)
 if(out&&barKey(x))out.innerHTML=plateHint(x,x.sets[j],i,j)
}
function toolBar(){
 let x=d.active?.items[toolLift],k=barKey(x)||'bb',rig=locationProfile()?.rig
 if(!rig?.[k])rig=null
 return {k,rig,single:x&&required(x).includes('land'),empty:rig?plateRound(plateUnit(rig[k].w,rig[k].unit,d.unit)):null}
}
