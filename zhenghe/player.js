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
 $('#replay').hidden=!(index===1||index===13)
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
  if(v)await transition(v,clip)
  if(v)statusButton.textContent='畫面載入中…'
  const loaded=await ready
  if(loaded.some(x=>!x)){
   needs.forEach(k=>{if(!media[k])delete pending[k]})
   throw Error('asset')
  }
  if(n===3&&media.ocean.paused)await start(media.ocean)
  document.body.classList.toggle('landing',!!v)
  index=to
  render()
  statusButton.hidden=true
 }catch(err){
  console.warn(err)
  retry=()=>go(to,linear,replay)
  statusButton.textContent='載入未完成，點此重試'
  statusButton.hidden=false
 }finally{
  clearTimeout(timer)
  if(v)requestAnimationFrame(()=>requestAnimationFrame(()=>v.classList.remove('playing')))
  document.body.classList.toggle('loading',!!retry)
  busy=false
 }
}
statusButton.onclick=()=>retry?.()
$('#replay').onclick=()=>go(index,false,true)
function keys(e){
 if(e.defaultPrevented||e.repeat)return
 if(retry&&e.key==='ArrowRight'){retry();return}
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1),true)}
}
document.addEventListener('keydown',keys)
scenes.forEach((s,i)=>{
 const b=document.createElement('button')
 b.textContent='0'+(i+1)+'　'+s
 b.onclick=()=>go(steps.findIndex(([n])=>n===i))
 $('#track').append(b)
})
$('#back').onclick=()=>go(index-1)
$('#next').onclick=()=>go(index+1,true)
$('#advance').onclick=()=>index===steps.length-1?go(0):go(index+1,true)
preload(0)
go(0)
