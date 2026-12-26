const $=s=>document.querySelector(s), pages=['Arena','Replay','Leaderboard','Compare','Developer']
let page=0,idx=4,timer,seed=4286,a='Sprint',b='Taktik',log=duel(a,b,seed)
let code='s => s.cost + Math.ceil(s.size * 1.8)',x='Taktik',y='Taktik v2'
const select=(key,val)=>'<select aria-label="'+key+'" id="'+key+'">'+Object.keys(bots).map(n=>'<option '+(val===n?'selected':'')+'>'+n+'</option>').join('')+'</select>'
const table=(head,rows)=>'<div class=panel><table><tr>'+head.split('|').map(v=>'<th>'+v+'</th>').join('')+'</tr>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table></div>'
function stop(){clearInterval(timer);timer=null}
function openPage(p){
 stop();page=p
 $('nav').innerHTML=pages.map((n,i)=>'<button class="'+(i===p?'active':'')+'" onclick="openPage('+i+')">'+n+'</button>').join('')
 $('#config').innerHTML=(p<2?select('one',a)+' vs '+select('two',b):p===3?select('one',x)+' → '+select('two',y):'')+
 '<label>Seed <input type=number id=seed min=0 max=4294967295 value='+seed+'></label><button onclick="run()">Apply ↗</button>'+(p<2?'<code>LOG #'+log.hash+'</code>':'')
 draw()
}
function run(){
 try{
 const n=Number($('#seed').value)
 if(!Number.isInteger(n)||n<0||n>4294967295)throw Error('Use a 32-bit unsigned seed')
 if(page<2){
 log=duel($('#one').value,$('#two').value,n)
 ;[a,b]=log.names;idx=0
 }
 if(page===3){x=$('#one').value;y=$('#two').value}
 if(page>=2)log=duel(a,b,n);seed=n;openPage(page)
 }catch(e){alert(e.message)}
}
function seekFrame(n){
 stop()
 idx=Math.min(log.frames.length-1,Math.max(0,n))
 draw()
}
document.addEventListener('keydown',event=>{
 if(page>1 || event.altKey || event.ctrlKey || event.metaKey)return
 if(event.target.matches('input,textarea,select,button'))return
 const jump=event.shiftKey?10:1
 switch(event.key){
  case 'ArrowLeft':seekFrame(idx-jump);break
  case 'ArrowRight':seekFrame(idx+jump);break
  case 'Home':seekFrame(0);break
  case 'End':seekFrame(log.frames.length-1);break
  case ' ':play();break
  default:return
 }
 event.preventDefault()
})
function play(){
 if(timer)stop()
 else{
 if(idx===59)idx=0
 timer=setInterval(()=>{idx++;if(idx===59)stop();draw()},1050)
 }
 draw()
}
function draw(){
 const out=$('article')
 if(page===2)return league(out)
 if(page===3)return compare(out)
 if(page===4)return dev(out)
 const f=log.frames[idx]
 function card(i){
 const c=i?'var(--blue)':'var(--lime)'
 return `<aside style="--c:${c}"><small>Seat ${i===f.seat?'01 • Priority':'02'}</small>
 <h2>${log.names[i]}</h2><div class=row><small>Total points</small><b>${f.scores[i]}</b></div>
 <div class=row>Capacity <span>${f.cap[i]} / 24</span></div><div class=bar><i style="width:${100*f.cap[i]/24}%"></i></div>
 <div class=row><small>Bid</small><h2>${f.bids[i]??'Pass'}</h2></div>${f.reasons[i]} ${f.winner===i?'<em>+ '+f.gain+' pts</em>':''}</aside>`
 }
 const result=f.winner<0?'No award':log.names[f.winner]+' wins • +'+f.gain
 out.innerHTML=`<div class=row><h1>${page?'Duel replay':'Live duel'}</h1><small>Leg 0${f.seat+1} / 02　 Order ${f.order} / 30</small></div>
 <div class=grid>${card(0)}<div class=ticket><small>Delivery ticket • ${f.order}</small><h1>${f.size} units</h1>
 <div class=row>Price ceiling <strong style="color:inherit">${f.limit} pts</strong></div><p class=row>Cost <span>${3*f.size} pts</span></p><hr><h2>${result}</h2></div>${card(1)}</div>
 <footer><button onclick="seekFrame(idx-1)">←</button><button class=active onclick="play()">${timer?'Ⅱ Pause':'▶ Play'}</button><button onclick="seekFrame(idx+1)">→</button>
 <input aria-label="Timeline" type=range min=0 max=59 value=${idx} onchange="seekFrame(+this.value)"><code>${idx+1} / 60</code><button onclick="seekFrame(59)">End</button></footer>
 ${idx===59?'<h2>'+ (f.scores[0]===f.scores[1]?'Draw':log.names[+(f.scores[1]>f.scores[0])]+' wins the duel')+'</h2>':''}`+
 table('Step|Order|'+a+' bid|'+b+' bid|Award|Score',log.frames.slice(page?0:Math.max(0,idx-2),idx+1).map((r,k)=>[page?k+1:Math.max(0,idx-2)+k+1,r.order,...r.bids.map((v,i)=>(v??'Pass')+' · '+r.reasons[i]),r.winner<0?'—':log.names[r.winner]+' +'+r.gain,r.scores.join(' : ')]).reverse())
}

function league(out){
 const teams=Object.keys(bots).map(name=>({name,w:0,d:0,l:0,p:0,total:0})),pairs=[]
 teams.forEach((u,i)=>teams.slice(i+1).forEach(v=>{
 const [m,n]=duel(u.name,v.name,seed).scores
 pairs.push([u.name,m,n,v.name])
 u.total+=m;v.total+=n
 if(m===n){u.d++;v.d++;u.p++;v.p++}
 else{const [win,lose]=m>n?[u,v]:[v,u];win.w++;win.p+=3;lose.l++}
 }))
 out.innerHTML='<h1>Leaderboard</h1>Round robin • Both seats • 3 points per win, 1 per draw'+table('Rank|Bot|Wins|Draws|Losses|Avg score|Points',teams.sort((u,v)=>v.p-u.p||v.total-u.total).map((t,i)=>[i+1,t.name,t.w,t.d,t.l,(t.total/(teams.length-1)).toFixed(1),'<em>'+t.p+'</em>']))+table('Bot A|Score A|Score B|Bot B',pairs)
}
function compare(out){
 const rows=[],diff=[]
 for(const opp of Object.keys(bots).filter(n=>n!==x&&n!==y).slice(0,3)){
 let m=0,n=0
 for(let k=0;k<3;k++){
 const s=(seed+k)>>>0,u=duel(x,opp,s),v=duel(y,opp,s)
 m+=u.scores[0];n+=v.scores[0]
 u.frames.forEach((f,i)=>{
 const g=v.frames[i]
 const desc=r=>r.winner<0?'Pass':(r.winner?opp:'Bot')+' +'+r.gain
 if(desc(f)!==desc(g))diff.push([opp,s,f.seat+1,f.order,desc(f),desc(g)])
 })
 }
 rows.push([opp,m,n,n-m])
 }
 out.innerHTML='<h1>Version comparison</h1>3 consecutive seeds • Both seats • Total scores'+table('Opponent|'+x+'|'+y+'|Delta',rows)+'<h2>'+diff.length+' changed orders</h2>'+table('Opponent|Seed|Leg|Order|Before|After',diff)
}
function dev(out){
 out.innerHTML=`<h1>Developer</h1><div class=panel><h2>Custom strategy</h2>Use trusted JavaScript only. Runs locally in this page. Return an integer above cost and at most limit, or null to pass. State contains size, cost, limit, capacity, score, seed, order and left (including this order). Use pure functions only.
 <textarea rows=4></textarea><button class=active onclick="install()">Add Custom</button></div>
 <h2>Duel log</h2><p>Seed ${log.seed} • ${a} vs ${b} • #${log.hash}</p><button onclick="save()">Export JSON</button> <label>Import JSON <input type=file accept=".json" onchange="restore(this.files[0])"></label>`
 $('textarea').value=code
}
function install(){
 const old=bots.Custom
 try{
 const source=$('textarea').value
 bots.Custom=Function('"use strict";return ('+source+')')()
 const d=duel('Custom','Sprint',seed)
 if(JSON.stringify(d)!==JSON.stringify(duel('Custom','Sprint',seed)))throw Error('Not deterministic')
 code=source;log=d;a='Custom';b='Sprint';idx=0;openPage(0)
 }catch(e){if(old)bots.Custom=old;else delete bots.Custom;alert(e.message)}
}
function save(){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(log)],{type:'application/json'}))
 link.download='duel-'+log.hash+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
async function restore(file){
 if(!file)return
 try{
 if(file.size>500000)throw Error()
 const d=JSON.parse(await file.text())
 if(!Number.isInteger(d.seed)||d.seed>>>0!==d.seed||!d.names.every(n=>Object.hasOwn(bots,n)))throw Error()
 const verified=duel(...d.names,d.seed)
 if(JSON.stringify(d)!==JSON.stringify(verified))throw Error()
 log=verified;[a,b]=log.names;seed=log.seed;idx=0;openPage(1)
 }catch{alert('Invalid log or missing strategy. Load the original bot first.')}
}
openPage(0)


