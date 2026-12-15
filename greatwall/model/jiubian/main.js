import {make} from './board.js'
const $=s=>document.querySelector(s), map=$('#map'),panel=$('aside')
const defaults=await fetch('points.json').then(r=>r.json())
const key='greatwall-board-v1',clone=a=>JSON.parse(JSON.stringify(a))
function validate(data){
 if(!Array.isArray(data)||data.length!==14)throw Error()
 return defaults.map((a,i)=>{
 let b=data[i],o={...a}
 if(b.title!==a.title)throw Error()
 for(let k of ['x','y','l','t','size']){
 if(!Number.isFinite(b[k])||b[k]<(k==='size'?50:0)||b[k]>(k==='size'?160:100))throw Error()
 o[k]=b[k]}
 for(let k of ['nx','ny'])o[k]=Number.isFinite(b[k])?Math.min(95,Math.max(-95,b[k])):0
 for(let k of ['icon','name','num'])o[k]=b[k]!==false
 return o})
}
let points=clone(defaults)
try{points=validate(JSON.parse(localStorage.getItem(key)))}catch{}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(points))}catch{ $('#xy').textContent='請匯出 JSON 保存設定'}}
let current=-1,edit=false,timers=[],running=false,progress=0,highlight=false,drag
const state={gate:false,palace:false,troop:false,names:true,nums:true}
const els=points.map((p,i)=>{
 let unit=document.createElement('button'),tag=document.createElement('button')
 unit.innerHTML='<img draggable="false" alt="" src="'+(p.count?'../../assets/man.png':p.type+'.svg')+'">'
 unit.setAttribute('aria-label',p.title+(p.count?'鎮':''))
 $('#marks').append(unit,tag)
 for(let el of [unit,tag]){
 el.onclick=()=>{if(!edit){brief.hidden=true;current=i;highlight=false;render()}}
 el.onpointerdown=e=>{
 if(!edit)return
 e.preventDefault();current=i;el.setPointerCapture(e.pointerId)
 const [x,y]=e.target.tagName==='EM'?['nx','ny']:el===unit?['x','y']:['l','t']
 drag={x,y,px:e.clientX,py:e.clientY,a:points[i][x],b:points[i][y]}
 render()}
 el.onpointermove=e=>{
 if(!drag||!el.hasPointerCapture(e.pointerId))return
 let rect=map.getBoundingClientRect(),d=drag
 const constrain=d.x==='nx'?v=>Math.min(96-points[i].l,Math.max(4-points[i].l,v)):limit
 const vertical=d.x==='nx'?v=>Math.min(95-points[i].t,Math.max(2-points[i].t,v)):limit
 points[i][d.x]=constrain(d.a+100*(e.clientX-d.px)/rect.width)
 points[i][d.y]=vertical(d.b+100*(e.clientY-d.py)/rect.height)
 render()}
 el.onlostpointercapture=()=>{drag=null;if(edit)save()}
 }
 $('#pick').add(new Option(p.title,i))
 return {unit,tag}
})
const limit=x=>Math.max(0,Math.min(100,x))
function render(){
 $('.sea').hidden=!state.names||edit
 $('#land').hidden=!state.names||edit
 document.querySelectorAll('#places input').forEach((el,i)=>document.querySelectorAll('#land span,.sea')[i].style.visibility=el.checked?'visible':'hidden')
 let lines=''
 for(let k in state)$('#'+k).classList.toggle('on',state[k])
 $('#legend').hidden=!state.nums||progress<9
 $('#focus').hidden=!highlight
 $('#call').hidden=edit||current<0&&!highlight
 $('#call').textContent=highlight?'薊州鎮鄰近京師，兵員為九鎮之冠。':current<0?'':points[current].title+(points[current].count?'鎮　'+points[current].count.toLocaleString('en-US')+' 人'+(['　今甘肅張掖','　今寧夏銀川','','','','','','　今河北遷西西北','　今遼寧遼陽'][current]||''):current===13?'　北京':'')
 points.forEach((p,i)=>{
 const {unit,tag}=els[i],on=edit||state[p.type]&&(!p.count||i<progress),sel=current===i||highlight&&(i===7||i===13)
 unit.hidden=!on||!p.icon&&!edit
 const cls=p.type+(sel?' selected':'')
 unit.className='unit '+cls+(unit.classList.contains('rise')?' rise':'')
 unit.style.left=p.x+'%';unit.style.top=p.y+'%';unit.style.setProperty('--h',(p.count?5.7:p.type==='gate'?2.44:2.86)*p.size/100+'cqw')
 unit.style.opacity=edit&&!p.icon?'.4':'1'
 tag.className='tag '+cls
 tag.innerHTML=((edit||p.name&&state.names)?'<span>'+p.title+(p.count?'鎮':'')+'</span>':'')+(p.count&&p.num&&(state.nums||edit)?'<em>'+p.count.toLocaleString('en-US')+'</em>':'')
 const em=tag.querySelector('em')
 if(em&&(p.nx||p.ny)){
 em.style.transform='translate('+p.nx+'cqw,'+(p.ny*.533333)+'cqw)'
 em.className='detached';tag.classList.add('split')
 }
 tag.hidden=!on||!tag.innerHTML
 tag.style.left=p.l+'%';tag.style.top=p.t+'%'
 if(!tag.hidden&&!unit.hidden&&Math.hypot((p.l-p.x)*9,(p.t-p.y)*4.8)>18){
 let y=p.y*4.8-(p.t<p.y?(p.count?46:22)*p.size/100:0)
 lines+='<path stroke="#674223" stroke-width="1.4" d="M'+p.x*9+' '+y+' L'+p.l*9+' '+p.t*4.8+'"/>'}
 })
 if(highlight){
 const a=points[7],b=points[13],x=Math.min(a.x,b.x),y=Math.min(a.y,b.y)
 $('#focus').style.cssText='left:'+(x-4.9)+'%;top:'+(y-12.5)+'%;width:'+(Math.abs(a.x-b.x)+9.8)+'%;height:'+(Math.abs(a.y-b.y)+19)+'%'
 }
 $('#leaders').innerHTML=lines
 if(edit){let p=points[current];$('#pick').value=current;$('#xy').textContent=p.x.toFixed(3)+'%　'+p.y.toFixed(3)+'%';$('#size').value=p.size
 for(let k of ['icon','name','num'])$('#'+k).checked=p[k]
 $('#num').disabled=!p.count}
}
function stop(){timers.forEach(clearTimeout);timers=[];running=false;$('#play').textContent='開始演示'}
function later(fn,t){timers.push(setTimeout(fn,t))}
function reset(){
 stop();current=-1;progress=0;highlight=false
 Object.assign(state,{gate:false,palace:false,troop:false,names:true,nums:true})
 els.forEach(e=>e.unit.classList.remove('rise'));render()
}
function relation(){highlight=true;current=-1;render()}
function march(auto){
 state.troop=true;progress=0;render()
 for(let i=0;i<9;i++)later(()=>{progress=i+1;render();els[i].unit.classList.add('rise')},i*300)
 later(()=>{stop();if(auto&&current<0)relation()},3300)
}
$('#play').onclick=()=>{
 if(running){reset();return}
 reset();running=true;$('#play').textContent='停止演示'
 later(()=>{state.gate=state.palace=true;render()},600)
 later(()=>march(true),1850)
}
for(let k in state)$('#'+k).onclick=()=>{
 if(['names','nums'].includes(k)){state[k]=!state[k];current=-1;highlight=false;render();return}
 if(running||timers.length){stop();if(state.troop)progress=9}highlight=false;current=-1
 if(k==='troop'){
 if(!state.troop){els.forEach(e=>e.unit.classList.remove('rise'));march(false);return}
 progress=0}
 state[k]=!state[k];render()}
$('#link').onclick=()=>{stop();state.palace=state.troop=true;progress=9;relation()}
$('#clear').onclick=reset
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{document.body.classList.toggle('maximize')}}
map.onclick=e=>{if(!edit&&e.target===map){highlight=false;current=-1;render()}}
function calibrate(){
 stop();edit=!edit;current=edit?0:-1;highlight=false;panel.hidden=!edit
 document.body.classList.toggle('edit',edit);$('nav').inert=edit
 $('#photo').style.opacity=edit?$('#alpha').value/100:0
 if(!edit){progress=9;Object.assign(state,{gate:true,troop:true,palace:true});save()}
 render()
}
let press
$('#seal').onpointerdown=e=>{e.preventDefault();press=setTimeout(calibrate,1600)}
for(let k of ['pointerup','pointerleave','pointercancel'])$('#seal')['on'+k]=()=>clearTimeout(press)
$('#seal').oncontextmenu=e=>e.preventDefault()
onkeydown=e=>{
 if(e.altKey&&e.shiftKey&&e.code==='KeyC'){calibrate();return}
 if(!edit)return
 if(e.key==='Escape'){calibrate();return}
 if(!e.key.startsWith('Arrow')||['INPUT','SELECT'].includes(e.target.tagName))return
 e.preventDefault();let p=points[current],n=e.shiftKey?1:.1
 p.x=limit(p.x+n*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))/9)
 p.y=limit(p.y+n*((e.key==='ArrowDown')-(e.key==='ArrowUp'))/4.8);save();render()
}
$('#exit').onclick=calibrate
$('#move').onclick=()=>panel.classList.toggle('left')
$('#alpha').oninput=e=>$('#photo').style.opacity=e.target.value/100
$('#pick').onchange=e=>{current=+e.target.value;render()}
for(let k of ['size','name','num','icon'])$('#'+k).oninput=e=>{points[current][k]=k==='size'?+e.target.value:e.target.checked;save();render()}
$('#undo').onclick=()=>{points[current]={...defaults[current]};save();render()}
$('#out').onclick=()=>{const a=document.createElement('a');a.download='九邊重鎮.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(points,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
$('#file').onchange=async e=>{try{points=validate(JSON.parse(await e.target.files[0].text()));save();render()}catch{alert('座標資料不完整，保留原有設定。')}e.target.value=''}
$('#places').onchange=render
reset()
try{await Promise.all([make(),els[0].unit.firstChild.decode()]);$('#loading').hidden=true}catch(e){$('#loading').textContent='請重新載入沙盤';console.error(e)}
const brief=$('#brief')
const facts=[
 '<b>九邊重鎮</b>　明朝將東起鴨綠江、西至嘉峪關，綿延萬里的長城劃為九個防區。明成祖撤銷北邊藩王後，這些地區仍具防禦價值。<br>每鎮駐兵少則數萬，多則十餘萬。　→',
 '<b>沿線輪防</b>　九鎮長城全長六千六百七十多公里，關口達一千個，約有一百萬兵力輪番防守。　→',
 '<b>崇禎年間</b>　圖中九鎮的兵員合計 591,000 人。這是該時期的分鎮統計，與沿線輪防總數分開計算。　展開沙盤 →'
]
let page=0
function explain(i){
 page=i;brief.hidden=i>=facts.length
 if(!brief.hidden){brief.innerHTML=facts[i];brief.getAnimations().forEach(a=>{a.cancel();a.play()})}
}
explain(0)
brief.onclick=()=>explain(page+1)
$('#intro').onclick=()=>explain(0)
$('nav').addEventListener('click',e=>{if(!['intro','full'].includes(e.target.id))explain(3)},true)
$('#before').onclick=()=>parent.lessonMove(-1)
$('#after').onclick=()=>parent.lessonMove(1)
$('#full').onclick=parent.expand
window.addEventListener('keydown',e=>{
 if(edit||e.defaultPrevented||e.repeat)return
 if(e.key==='ArrowLeft'){
  if(!brief.hidden&&page>0)explain(page-1)
  else parent.lessonMove(-1)
 }
 if(e.key==='ArrowRight'){
  if(!brief.hidden)brief.click()
  else if(!state.gate)$('#gate').click()
  else if(!state.palace)$('#palace').click()
  else if(!state.troop)$('#troop').click()
  else if(!highlight)$('#link').click()
  else parent.lessonMove(1)
 }
 if(e.key.toLowerCase()==='f')parent.expand()
})
