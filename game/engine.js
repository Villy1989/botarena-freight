function random(seed){
 let n=seed>>>0
 return max=>((n=(Math.imul(n,1664525)+1013904223)>>>0)>>>8)%max
}
function hash(data){
 let h=2166136261
 for(const c of JSON.stringify(data)) h=Math.imul(h^c.charCodeAt(0),16777619)
 return (h>>>0).toString(16).padStart(8,'0')
}
const bots={
 Sprint:s=>s.cost+1,
 Marge:s=>Math.max(s.cost+1,s.limit-1),
 Taktik:s=>Math.min(s.limit,s.cost+Math.ceil(s.size*(s.left>s.capacity?3:1.5))),
 'Zufall-fix':s=>s.cost+1+random(s.seed+7919*s.order)(Math.max(1,s.limit-s.cost)),
 'Taktik v2':s=>Math.min(s.limit,s.cost+Math.ceil(s.size*(s.left>s.capacity?2:1)))
}
function adjudicate(order,capacity,bid){
 const cost=order.size*3
 return capacity<order.size?'Capacity short':bid==null?'Passed':!Number.isInteger(bid)?'Invalid bid':bid<=cost?'Below margin':bid>order.limit?'Above ceiling':'Valid'
}
function duel(a,b,seed){
 const rng=random(seed), names=[a,b], scores=[0,0], frames=[]
 const orders=Array.from({length:30},(_,i)=>({order:i+1,size:rng(5)+1,limit:rng(21)+8}))
 for(const seat of [0,1]){
  const cap=[24,24]
  for(const o of orders){
   const cost=o.size*3
   const bids=names.map((name,i)=>{
    if(cap[i]<o.size||cost>=o.limit)return null
    const state=Object.freeze({...o,cost,capacity:cap[i],left:31-o.order,seed,score:scores[i]})
    const bid=bots[name](state)
    if(bid!==bots[name](state))throw Error('Non-repeatable bid')
    return Number.isInteger(bid)?bid:null
   })
   const reasons=bids.map((v,i)=>adjudicate(o,cap[i],v))
   const [x,y]=reasons.map((r,i)=>r==='Valid'?bids[i]:Infinity)
   const winner=x===y?(x===Infinity?-1:seat):x<y?0:1
   const gain=winner<0?0:bids[winner]-cost
   if(winner>=0){
    scores[winner]+=gain;cap[winner]-=o.size
    reasons[winner]=x===y?'Seat priority':'Lowest valid'
    if(reasons[1-winner]==='Valid')reasons[1-winner]=x===y?'Lost tie':'Higher bid'
   }
   frames.push({...o,seat,bids,reasons,winner,gain,cap:[...cap],scores:[...scores]})
  }
 }
 const data={names,seed,frames,scores}
 return {...data,hash:hash(data)}
}
if(typeof module!=='undefined')module.exports={duel,adjudicate,bots}

