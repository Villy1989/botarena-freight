const {duel,adjudicate,bots}=require('./game/engine')
const assert=require('node:assert/strict')
for(const x of [null,0,3,3.1,9])assert.notEqual(adjudicate({size:1,limit:8},1,x),'Valid')
assert.equal(adjudicate({size:1,limit:8},1,8),'Valid')
assert.equal(adjudicate({size:1,limit:8},0,8),'Capacity short')
for(let seed=0;seed<100;seed++)for(const name of Object.keys(bots)){
 const d=duel('Sprint',name,seed)
 assert.deepEqual(d,duel('Sprint',name,seed))
 assert.equal(d.frames.length,60)
 let score=[0,0],cap
 d.frames.forEach((f,i)=>{
  if(i%30===0)cap=[24,24]
  assert.equal(f.size,d.frames[i%30].size)
  assert.equal(f.limit,d.frames[i%30].limit)
  assert(f.size>=1&&f.size<=5&&f.limit>=8&&f.limit<=28)
  const valid=f.bids.map((v,k)=>v>3*f.size&&v<=f.limit&&cap[k]>=f.size?v:Infinity)
  let min=Math.min(...valid),w=min===Infinity?-1:valid[0]===valid[1]?Math.floor(i/30):valid.indexOf(min)
  assert.equal(w,f.winner)
  if(w>=0){cap[w]-=f.size;score[w]+=min-3*f.size}
  assert.deepEqual(cap,f.cap);assert.deepEqual(score,f.scores)
 })
}
console.log('500 duels passed')
