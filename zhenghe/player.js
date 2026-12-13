const $=s=>document.querySelector(s), media={}, pending={}
async function prepare(key){
 const frame=key in originals, path=frame?originals[key]:'assets/'+files[key]
 try{

 const video=path.endsWith('.mp4')
 const el=document.createElement(frame?'iframe':video?'video':'img')
 el.id=key
 if(video){el.playsInline=true;el.preload='auto';el.loop=key==='ocean';el.muted=true}
 if(frame)el.inert=true
 if(frame)el.title=key==='fleet'?'船隊陣容':'航海地圖'
 if(video){
  // A local blob keeps the return seek accurate even without HTTP range support.
  if(key==='voyage'){
   try{
    const response=await fetch(path)
    if(!response.ok)throw Error(response.status)
    el.src=URL.createObjectURL(await response.blob())
   }catch{el.src=path}
  }else el.src=path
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
const content=$('#content'), modal=$('dialog')
let index=0, group=null, page=0, playing=null, loading=false
const current=()=>lesson[index]
const source=id=>pictures[id]||'assets/'+files[id]
function enlarge(id){
 const picture=$('dialog img')
 picture.src=source(id)
 picture.alt=captions[id]
 $('dialog p').textContent=captions[id]+(pictures[id]?'　｜　齡記《亮點中國史2》第二版 · 圖版 '+Number(pictures[id].slice(14,16))+'':'')
 modal.showModal()
}
modal.onclick=()=>modal.close()
function add(tag,cls,html,parent=content){
 const el=document.createElement(tag)
 el.className=cls
 el.innerHTML=html
 parent.append(el)
 return el
}
function button(cls,label,action,parent){
 const b=add('button',cls,label,parent)
 b.onclick=action
 return b
}
function card([title,body,items],pos){
 const panel=add('aside',pos,'<h2>'+title+'</h2><p>'+body+'</p>')
 if(group!==null){
 const close=button('close','×',reset,panel)
 close.setAttribute('aria-label','收起')
 }
 if(typeof items==='string')add('small','',items,panel)
 else for(const id of items||[]){
 const b=button('thumb','<img src="'+source(id)+'" alt="'+captions[id]+'">',()=>enlarge(id),panel)
 b.title=captions[id]
 }
}
function draw(){
 const s=current()
 content.replaceChildren()
 content.dataset.scene=s.bg
 content.dataset.detail=group===null?'closed':'open'
 $('#back').hidden=!index
 $('#next').hidden=!index||s.bg==='arrival'||index===lesson.length-1
 if(!index)button('start','開始',forward)
 const chapterLogo=s.logo??(s.bg==='court'?4:s.bg==='ocean'&&!s.count?3:s.bg==='tribute'?1:undefined)
 if(chapterLogo!==undefined){
 const logo=add('img','logo','')
 logo.src='assets/n'+chapterLogo+'.png'
 logo.alt=['鄭和與哥倫布','下西洋的影響','','下西洋的概況','下西洋的背景'][chapterLogo]
 }
 if(s.bg==='pair'&&!s.table)button('compare','比較航行事蹟',forward)
 if(s.table){
 const table=add('article','table','<table>'+comparison.map((row,i)=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table><small>「發現」沿用歐洲航海史視角。比較歷史貢獻時，不能單憑船隊規模判斷。<br>資料來源　齡記《亮點中國史2》第二版</small>')
 button('close','×',back,table)
 }
 if(s.count){
 const panel=add('article','summary','<h2>鄭和下西洋</h2><div class="summary-flow">背景　→　概況　→　影響</div>')
 for(const [key,value] of summary.slice(0,s.count))add('div','row','<b>'+key+'</b><span>'+value+'</span>',panel)
 if(s.count===3)button('home','↺　封面',()=>go(0),panel)
 }
 for(const [x,y,i,name] of s.spots||[]){
 const b=button('spot','',()=>{
 if(s.bg==='arrival')return go(index+1,true)
 group=i;page=0;draw()
 })
 b.setAttribute('aria-label',name)
 b.style.left=x+'%';b.style.top=y+'%'
 }
 if(group!==null){
 const position=s.bg==='court'?'left':group===2?'lower':'right'
 card(s.groups[group][page],position)
 }else if(s.copy){
 const reigns=['明成祖　1402 — 1424','明仁宗　1424 — 1425','明宣宗　1425 — 1435'];
 const stage=reigns.indexOf(s.copy[0]);
 if(s.bg==='ocean'&&stage>=0){
 const panel=add('article','timeline','<h2>三朝遠航</h2><div class="timeline-track">'+['1405–1424｜首六次遠航','1424–1425｜暫停遠航','1431–1433｜第七次遠航'].map((v,i)=>'<div class="era '+(i<=stage?'revealed':'waiting')+'"><b>'+['明成祖','明仁宗','明宣宗'][i]+'</b><span>'+ (i<=stage?v:'')+'</span></div>').join('')+'</div><p>'+s.copy[1]+'</p>');
 }else card(s.copy,s.position)
 }
}
function reset(){group=null;page=0;draw()}
function show(key){
 for(const [name,el] of Object.entries(media)){
 const active=name===key||key==='cover'&&name==='title'
 el.classList.toggle('active',active)
 el.inert=!active
 if(!active&&el.tagName==='VIDEO')el.pause()
 }
}
function movie(name){
 const clip=media[name==='return'?'voyage':name]
 playing=clip
 content.hidden=$('nav').hidden=true
 $('#skip').hidden=false
 clip.classList.toggle('mirror',name==='return')
 return new Promise(resolve=>{
 function finish(){
 if(!playing)return
 clip.pause()
 clip.onended=clip.onerror=clip.onplaying=clip.ontimeupdate=null
 playing=null
 $('#skip').hidden=true
 resolve()
 }
 $('#skip').onclick=finish
 clip.onended=clip.onerror=finish
 clip.onplaying=()=>{
  if(name==='return'&&clip.currentTime<3.45){
   clip.ontimeupdate=()=>{
    if(clip.currentTime>=3.5){clip.ontimeupdate=null;show(clip.id)}
   }
  }else show(clip.id)
 }
 clip.muted=name==='return'
 clip.currentTime=name==='return'?3.5:0
 clip.play().catch(err=>{
  if(playing!==clip)return
  if(err.name!=='NotAllowedError')return finish()
  clip.muted=true
  clip.play().catch(finish)
 })
 })
}
async function go(to,animate=false){
 if(loading||!lesson[to])return
 loading=true
 const s=lesson[to]
 const ready=Promise.all([load(s.bg),...(to?[]:[load('title')])])
 if(animate&&s.film){
 await load(s.film==='return'?'voyage':s.film)
 await movie(s.film)
 }
 const results=await ready
 content.hidden=$('nav').hidden=false
 loading=false
 if(results.some(x=>!x)){
 delete pending[s.bg]
 if(!to)delete pending.title
 button('retry','重新載入',()=>go(to))
 return
 }
 index=to
 show(s.bg)
 if(s.bg==='ocean')media.ocean.play().catch(()=>{})
 if(s.bg==='map')media.map.contentWindow.showRoute(s.level)
 if(s.bg==='tribute'&&animate){group=0;page=0;draw()}else reset()
 const next=lesson[index+1]
 if(s.bg==='court')load('voyage')
 if(next){
 load(next.bg)
 if(next.film)load(next.film==='return'?'voyage':next.film)
 if(next.logo!==undefined)new Image().src='assets/n'+next.logo+'.png'
 }
}
function leaveFleet(){
 if(current().bg!=='fleet')return false
 const doc=media.fleet.contentDocument
 if(doc.querySelector('aside').inert)return false
 doc.querySelector('button').click()
 return true
}
function forward(){
 if(loading||current().bg==='arrival'||leaveFleet())return
 if(group!==null){
 if(++page>=current().groups[group].length)return reset()
 return draw()
 }
 go(index+1,true)
}
function back(){
 if(loading||leaveFleet())return
 if(group!==null){
 if(!page)return reset()
 page--;return draw()
 }
 go(index-1)
}
function keys(e){
 if(e.repeat||modal.open)return
 if(e.key==='Escape'&&group!==null)return reset()
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
 e.preventDefault()
 if(playing)return $('#skip').click()
 if(e.key==='ArrowLeft')back()
 else forward()
 }
}
$('#back').onclick=back
$('#next').onclick=forward
document.addEventListener('keydown',keys)
go(0)
