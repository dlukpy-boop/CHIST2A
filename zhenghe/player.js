const $=s=>document.querySelector(s), media={}, pending={}
let index=0,busy=false
const backgrounds=['cover','gate','court','ocean','fleet']
const assets=[['cover','title','intro'],['gate'],['court','thorn','voyage','hull','compass'],['ocean','map'],['fleet']]
async function prepare(key){
 const frame=key in originals, path=frame?originals[key]:'assets/'+files[key]
 try{

 const video=path.endsWith('.mp4')
 const el=document.createElement(frame?'iframe':video?'video':'img')
 el.id=key
 if(video){el.playsInline=true;el.preload='auto';el.loop=el.muted=key==='ocean'}
 el.title=key==='fleet'?scenes[4]:key==='map'?'航海地圖':files[key]
 if(video){
  el.src=path+'?stream=2'
  $('#layers').append(el)
  media[key]=el
  return el
 }
 const ok=new Promise(resolve=>{
 el[video?'onloadeddata':'onload']=()=>resolve(true)
 el.onerror=()=>resolve(false)
 setTimeout(()=>resolve(false),60000)
 })
 el.src=path
 $('#layers').append(el)
 if(!await ok){el.remove();return}
 if(frame)el.contentWindow.addEventListener('keydown',keys)
 if(key==='title'){
  const c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=el.naturalWidth;c.height=el.naturalHeight
  g.drawImage(el,0,0)
  const pixels=g.getImageData(0,0,c.width,c.height),d=pixels.data
  for(let i=0;i<d.length;i+=4){
   const white=Math.min(d[i],d[i+1],d[i+2])
   d[i+3]=Math.min(255,Math.max(0,(249-white)*10))
  }
  g.putImageData(pixels,0,0)
  c.id=key;c.setAttribute('aria-label','鄭和下西洋');el.replaceWith(c)
  media[key]=c;return c
 }
 media[key]=el
 return el
 }catch{return}
}
function load(key){return pending[key]??=prepare(key)}
function preload(n){assets[n]?.forEach(load)}
function render(){
 const [n,detail,copy]=steps[index],bg=backgrounds[n]
 preload(n+1)
 const missing=!media[bg]||detail&&!media[detail]||n===0&&!media.title
 document.body.classList.toggle('draft',!!missing)
 for(const [key,el] of Object.entries(media)){
 el.classList.toggle('active',key===bg||key===detail||key==='title'&&!n)
 el.inert=!el.classList.contains('active')
 }
 $('#replay').hidden=!(index===1||index===sea)
 $('#ocean')?.classList.toggle('dim',detail==='map')
 $('aside').hidden=!copy
 document.body.dataset.scene=n
 $('aside').replaceChildren()
 $('aside').getAnimations().forEach(a=>{a.cancel();a.play()})
 copy?.forEach((line,i)=>{
  const t=document.createElement(i?'div':'b');t.textContent=line;$('aside').append(t)
 })
 if(detail==='map')media.map?.contentWindow.showRoute(steps[index][4])

 $('#number').textContent='第 0'+(n+1)+' 幕　／　'+scenes[n]
 $('h1').textContent=detail==='thorn'?'心中之刺':detail==='map'?'航海地圖':n?scenes[n]:'鄭和下西洋'
 $('p').textContent=missing?['待接入確認版封面、標題及過場影片','待接入宮門定格畫面',detail?'待接入標題及原教材講解':'待接入朝堂背景及過場影片',detail?'待接入第一版地圖及航線互動':'待接入海面循環影片','待接入已確認的第五幕原始專案'][n]:''
 $('#advance').textContent=(steps[index][3]||'')+'　→'
 controls()
 $('#back').disabled=!index
 $('#next').disabled=index===steps.length-1
 ;[...$('#track').children].forEach((b,i)=>b.setAttribute('aria-current',i===n))
}
const played=new Set()
const statusButton=$('#status')
let retry=null
async function start(v){
 if(v.error)v.load()
 try{await v.play()}catch(err){
  if(err.name!=='NotAllowedError')throw err
  v.muted=true
  await v.play()
 }
}
async function transition(v,clip){
 v.currentTime=0
 const ended=new Promise((resolve,reject)=>{
  v.onended=resolve
  v.onerror=()=>reject(Error('video'))
  v.onwaiting=()=>{statusButton.hidden=false}
  v.onplaying=()=>{statusButton.hidden=true;v.classList.add('playing')}
  v.onpause=()=>{if(!v.ended)reject(Error('paused'))}
 })
 try{
  await Promise.all([start(v),ended])
  played.add(clip)
 }finally{
  v.onended=v.onpause=v.onwaiting=v.onplaying=v.onerror=null
 }
}
async function go(to,linear=false,replay=false){
 if(busy||to<0||to>=steps.length)return
 busy=true
 retry=null
 document.body.classList.add('loading')
 const n=steps[to][0], clip=replay||linear&&to===index+1&&n!==steps[index][0]?({1:'intro',3:'voyage'})[n]:null
 const needs=[backgrounds[n],steps[to][1],n===0?'title':null].filter(Boolean)
 const ready=Promise.all(needs.map(load))
 const v=clip&&(replay||!played.has(clip))?await load(clip):null
 statusButton.textContent=v?'過場載入中…':'畫面載入中…'
 statusButton.hidden=true
 const timer=setTimeout(()=>{if(!v||v.paused||v.readyState<3)statusButton.hidden=false},450)
 try{
  if(v){
   if(clip==='voyage'){
    document.body.classList.add('departing')
    await new Promise(resolve=>setTimeout(resolve,500))
   }
   await transition(v,clip)
  }
  if(v)statusButton.textContent='畫面載入中…'
  const loaded=await ready
  if(loaded.some(x=>!x)){
   needs.forEach(k=>{if(!media[k])delete pending[k]})
   throw Error('asset')
  }
  if(n===3&&media.ocean.paused)await start(media.ocean)
  document.body.classList.toggle('landing',!!v)
  document.body.classList.toggle('entering',index===1&&to===2)
  index=to
  render()
  statusButton.hidden=true
 }catch(err){
  console.warn(err)
  retry=()=>go(to,linear,replay)
  statusButton.textContent='載入未完成，點此重試'
  statusButton.hidden=false
 }finally{
  document.body.classList.remove('departing')
  clearTimeout(timer)
  if(v)requestAnimationFrame(()=>requestAnimationFrame(()=>v.classList.remove('playing')))
  document.body.classList.toggle('loading',!!retry)
  busy=false
 }
}
statusButton.onclick=()=>retry?.()
$('#replay').onclick=()=>go(index,false,true)
const complete=new Set(),trail=[]
const objects=[...document.querySelectorAll('#objects button')]
const extra=$('#supplement')
let scaleStep=-1
const scaleNotes=[
 ['船隊陣容','各次船隊最少60餘艘，最多200餘艘。每次二至三萬人，隨行軍民近三萬人。'],
 ['主艦與護航','主艦寶船約四十至六十艘，另有戰船、運輸船、糧船等百多艘，配備精良。'],
 ['飛燕式陣形　·　出版社示意','中央為大型紅帆寶船，外圍由不同大小的船隻分層護航，另有小型船隊列。陣形移動靈活，各船協作保護主艦。此為重構示意，並非確證的歷史配置。']
]
function describe(lines){
 const a=$('aside')
 a.replaceChildren()
 a.hidden=!lines
 lines?.forEach((line,i)=>{
  const t=document.createElement(i?'div':'b');t.textContent=line;a.append(t)
 })
}
function showScale(i){
 scaleStep=i
 describe(scaleNotes[i])
 $('#scale').textContent=['船隊規模','查看編組','飛燕式','返回船隊'][i+1]
}
function bindFleet(){
 const w=media.fleet.contentWindow,d=w.document
 const update=()=>{
  const focused=d.querySelector('main').classList.contains('focus')
  $('#scale').hidden=$('#fleetBack').hidden=focused||index!==fleetIndex
  if(focused&&index===fleetIndex){
   showScale(-1)
   if(d.querySelector('h2').textContent==='寶船')
    d.querySelector('aside p').textContent='主艦，作戰能力強，主要供明朝官員及外國使節乘坐。據課堂簡報，長約146米、寬約50米。'
  }
 }
 new MutationObserver(update).observe(d.querySelector('main'),{attributes:true,attributeFilter:['class']})
}
function choose(i){visit(starts[i])}
objects.forEach((b,i)=>b.onclick=()=>choose(i))
function visit(to){
 if(busy)return
 trail.push(index)
 go(to,true)
}
function advance(){
 if(busy)return
 if(index===hall){
  const first=objects.findIndex((_,i)=>!complete.has(i))
  return first===-1?visit(mandate):choose(first)
 }
 const end=topics.findIndex(t=>t.at(-1)===steps[index])
 if(end>=0){complete.add(end);return visit(hall)}
 if(index===fleetIndex)return showScale(scaleStep===2?-1:scaleStep+1)
 visit(index+1)
}
function back(){
 if(busy)return
 if(index===fleetIndex&&scaleStep>=0)return showScale(scaleStep-1)
 if(trail.length)go(trail.pop())
}
$('#fleetBack').onclick=back
$('#scale').onclick=advance
function controls(){
 const inHall=index===hall
 $('#objects').hidden=!inHall
 objects.forEach((b,i)=>b.classList.toggle('done',complete.has(i)))
 $('#objects span').textContent=complete.size===3?'三項背景已講解完畢　·　可點選物件重溫':'點選明成祖、地圖或寶船模型　　'+complete.size+' / 3'
 $('#advance').hidden=inHall&&complete.size!==3
 if(inHall)$('#advance').textContent='聽旨　→'
 document.body.classList.toggle('cutaway',index===starts[2]+2)
 if(media.hull)media.hull.onclick=advance
 extra.hidden=index!==starts[1]
 extra.textContent='宋代海外交通圖例'
 extra.onclick=()=>{
  const open=extra.textContent==='返回講解'
  describe(open?steps[index][2]:['宋代海外交通路線略圖','圖例　都城、市舶司、海外貿易路線。港口貿易貨物有絲、茶等。','南宋、臨安、明州、泉州、廣州、高麗、日本、占城、真臘、蒲甘、三佛齊、爪哇島、渤泥、天竺、大食、非洲、亞洲、大洋洲、南海、東海、渤海、黃河、長江。'])
  extra.textContent=open?'宋代海外交通圖例':'返回講解'
 }
 $('#fleetBack').hidden=$('#scale').hidden=index!==fleetIndex
 if(index===fleetIndex){
  showScale(-1)
  if(!media.fleet.dataset.bound){bindFleet();media.fleet.dataset.bound=1}
 }
}

function keys(e){
 if(e.defaultPrevented||e.repeat||busy)return
 if(retry&&e.key==='ArrowRight'){retry();return}
 if(index===fleetIndex&&media.fleet.contentDocument.querySelector('main.focus')){
  if(['ArrowLeft','Escape'].includes(e.key))media.fleet.contentDocument.querySelector('button').click()
  return
 }
 if(index===hall&&['1','2','3'].includes(e.key))return choose(+e.key-1)
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.key==='ArrowRight'?advance():back()}
}
document.addEventListener('keydown',keys)
$('#back').onclick=back
$('#advance').onclick=advance
preload(0)
go(0)
