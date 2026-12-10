// Small freight lots travel separately from food, gear and contract cargo.
export const freight = {
  cloth:{name:'Oilcloth rolls',pack:2,value:4,source:0,demand:2},
  nails:{name:'Iron nails',pack:4,value:3,source:0,demand:1},
  cups:{name:'Glazed cups',pack:3,value:3,source:1,demand:2},
  wax:{name:'Beeswax',pack:3,value:3,source:1,demand:2},
  tea:{name:'Brick tea',pack:3,value:4,source:0,demand:2},
  bells:{name:'Brass bells',pack:3,value:4,source:2,demand:0},
  toys:{name:'Carved toys',pack:3,value:3,source:2,demand:1},
  ink:{name:'Ink bottles',pack:3,value:4,source:1,demand:0},
};

export function newCommerce(){
  return {cargo:{}, book:{}, markets:{}, margin:0, notices:{}, development:{}};
}

export function freightLoad(s){
  return Object.entries(s.commerce?.cargo??{}).reduce((n,[id,count])=>n+Math.ceil(count/freight[id].pack),0);
}

export function freightManifest(s){
  return Object.entries(s.commerce?.cargo??{}).filter(([,n])=>n>0).map(([id,n])=>`${freight[id].name} × ${n}`);
}

export function marketDevelopment(s,post){
  return s.commerce?.development?.[post]??0;
}

export function marketNews(s,post){
  const notice=s.commerce?.notices[post];
  return notice&&notice.until>=s.day?notice.text:'';
}

export function marketNotice(s,post,id,delta,text){
  s.commerce.notices[post]={id,delta,text,until:s.day+12};
}

export function quoteFreight(s,id,post,district){
  const kind=freight[id];
  const state=s.commerce.markets[post]?.[id];
  const notice=s.commerce.notices[post];
  const shift=notice?.id===id&&notice.until>=s.day?notice.delta:0;
  const volume=state&&state.until>=s.day?state.volume:0;
  const extra=marketDevelopment(s,post)>=12?kind.pack:0;
  const stock=Math.max(0,(kind.source===district?kind.pack*3:kind.pack)+extra-Math.max(0,volume));
  const buyer=Math.max(1,kind.value+(kind.demand===district?2:0)+(kind.source===district?-2:0)+shift+Math.trunc(volume/kind.pack));
  return {buy:buyer+1,sell:buyer,stock};
}

function setVolume(s,post,id,delta){
  const market=(s.commerce.markets[post]??={});
  const last=market[id];
  market[id]={volume:(last&&last.until>=s.day?last.volume:0)+delta,until:s.day+6};
}

export function loseFreight(s,id,n){
  const count=s.commerce.cargo[id]??0;
  const taken=Math.min(count,n);
  if(!taken)return 0;
  s.commerce.cargo[id]=count-taken;
  const book=s.commerce.book[id]??[];
  let cost=0;
  for(let i=0;i<taken;i++)cost+=book.shift()??0;
  return cost;
}

export function gainFreight(s,id,n,price=0){
  s.commerce.cargo[id]=(s.commerce.cargo[id]??0)+n;
  (s.commerce.book[id]??=[]).push(...Array(n).fill(price));
}

export function freightActions(s,post,district,log){
  if(!s.commerce)return [];
  return Object.entries(freight).flatMap(([id,item])=>{
    const quote=quoteFreight(s,id,post,district);
    const held=s.commerce.cargo[id]??0;
    const units=Math.min(item.pack,quote.stock);
    const sold=Math.min(item.pack,held);
    const amount=units*quote.buy;
    const revenue=sold*quote.sell;
    return [
      ...(units?[{id:'freight-buy:'+id,label:`Buy ${units} ${item.name} · ${amount} crowns`, enabled:s.crowns>=amount,
        detail:`${quote.buy} each · ${quote.stock} in stock · ${item.pack} per cargo slot.`,
        apply:()=>{s.crowns-=amount;gainFreight(s,id,units,quote.buy);setVolume(s,post,id,units);log(`Bought ${units} ${item.name} for ${amount} crowns.`);}}]:[]),
      ...(sold?[{id:'freight-sell:'+id,label:`Sell ${sold} ${item.name} · ${revenue} crowns`, enabled:true,detail:`${quote.sell} each. Recent sales lower the local price.`,
        apply:()=>{const cost=loseFreight(s,id,sold);s.crowns+=revenue;s.commerce.margin+=revenue-cost;setVolume(s,post,id,-sold);
          log(`Sold ${sold} ${item.name} for ${revenue} crowns.`);
          const before=marketDevelopment(s,post);
          const development=(s.commerce.development??={});
          development[post]=before+sold;
          if(before<12&&development[post]>=12)log('Local traders opened a second stall. This market now stocks larger freight lots.');}}]:[]),
    ];
  });
}

export function freightDiscards(s,log){
  if(!s.commerce)return [];
  return Object.entries(s.commerce.cargo).filter(([,n])=>n>0).map(([id,n])=>{
    // Leave just enough to free one occupied slot.
    const item=freight[id],drop=(n-1)%item.pack+1;
    return {id:'freight-drop:'+id,label:`Leave ${drop} ${item.name}`,detail:'Frees one cargo slot.',enabled:true,
      apply:()=>{loseFreight(s,id,drop);log(`Left ${drop} ${item.name} by the trail.`);}};
  });
}
