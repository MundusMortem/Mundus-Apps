// Compare the mic against the actual post-mixer signal. Keep less than one
// second of mono samples in memory, downsampled to about 4 kHz.
class ReturnGuard extends AudioWorkletProcessor {
 constructor(){
  super();
  this.step=Math.max(1,Math.round(sampleRate/4000));
  this.rate=sampleRate/this.step;
  this.input=new Float32Array(4096);
  this.sent=new Float32Array(4096);
  this.n=this.sum=this.ref=this.count=this.until=0;
  this.level=1;
  this.min=Math.round(.018*this.rate);
  this.max=Math.round(.78*this.rate);
  this.window=Math.round(.026*this.rate);
  this.enabled=true;
  this.port.onmessage=e=>{this.enabled=e.data;this.until=0};
 }
 scan(){
  const x=this.input,y=this.sent,w=this.window;
  // Spread a full delay search across several render blocks.
  if(!this.lag){
   this.end=this.n;
   this.lag=this.min;
   this.best=0;
   this.energy=0;
   for(let i=1;i<=w;i++)this.energy+=x[(this.end-i)&4095]**2;
   if(this.energy<w*0.000002){this.lag=0;return}
  }
  const stop=Math.min(this.max,this.lag+520);
  for(;this.lag<stop;this.lag++){
   let dot=0,p=0;
   for(let i=this.end-w;i<this.end;i++){
    const s=y[(i-this.lag)&4095];
    dot+=x[i&4095]*s;p+=s*s;
   }
   if(p<w*1e-8)continue;
   const score=dot*dot/(p*this.energy);
   if(score>this.best){this.best=score;this.delay=this.lag}
  }
  if(this.lag<this.max)return;
  this.lag=0;
  const repeat=Math.abs(this.delay-this.previous)<6;
  if(this.best>.50 || (repeat && this.best>.26)){
   if(this.until<=this.n)this.port.postMessage('echo');
   this.until=this.n+Math.round(this.rate*.115);
  }
  this.previous=this.best>.24?this.delay:-100;
 }
 process(inputs,outputs){
  const raw=inputs[0][0],mixed=inputs[1][0],out=outputs[0][0];
  for(let i=0;i<out.length;i++){
   const target=this.enabled&&this.n<this.until ? .018:1;
   this.level+=(target-this.level)*(target<this.level ? .045:.0007);
   out[i]=(mixed?.[i]||0)*this.level;
   this.sum+=raw?.[i]||0;
   this.ref+=out[i];
   if(++this.count===this.step){
    this.input[this.n&4095]=this.sum/this.step;
    this.sent[this.n&4095]=this.ref/this.step;
    this.n++;this.sum=this.ref=this.count=0;
   }
  }
  if(this.enabled)this.scan();
  return true;
 }
}
registerProcessor('return-guard',ReturnGuard);
