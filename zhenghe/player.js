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


  el.src=path
  el.setAttribute('playsinline','')
  el.setAttribute('webkit-playsinline','')
  el.muted=true
  el.defaultMuted=true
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
 if(frame){
  el.contentWindow.addEventListener('keydown',keys)
  const doc=el.contentDocument
  if(key==='map'){
   const style=doc.createElement('style')
   style.textContent='.sheet p,.sheet li{font-size:1.95cqw;line-height:1.48}.atlas .maptools button{font-size:1.52cqw;padding:.45em .55em}.maphead p{font-size:1.32cqw}.maphead{top:1%}.maphead h2{font-size:3.55cqw}.compare-table td{font-size:1.6cqw}'
   doc.head.append(style)
  }
  const watched=doc.querySelector(key==='fleet'?'main':'dialog')
  doc.addEventListener('click',e=>{const para=e.target.closest('p');if(para&&para.closest(key==='fleet'?'aside':'dialog')){const title=doc.querySelector(key==='fleet'?'aside h2':'dialog h2')?.textContent||'航海圖';magnify(title,para.textContent)}})
  if(watched)new MutationObserver(()=>{
   if(current().bg!==key||loading)return
   const focused=key==='fleet'?watched.classList.contains('focus'):watched.open
   $('nav').hidden=focused
   if(key==='fleet')content.hidden=focused
  }).observe(watched,{attributes:true,attributeFilter:['class','open']})
 }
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
let index=0, group=null, page=0, playing=null, loading=false, copyOpen=false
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
function choose(i,j=0){group=i;page=j;draw()}
const textDialog=document.createElement('dialog')
textDialog.className='text-dialog'
textDialog.setAttribute('aria-label','放大文字')
$('main').append(textDialog)
function magnify(title,body){
 textDialog.replaceChildren()
 button('close','×',()=>textDialog.close(),textDialog).setAttribute('aria-label','關閉放大文字')
 add('h2','',title,textDialog)
 add('p','',body,textDialog)
 textDialog.showModal()
}
textDialog.onclick=e=>{if(e.target===textDialog)textDialog.close()}
function zoomable(el,title,body){
 el.classList.add('zoomable');el.tabIndex=0;el.role='button'
 el.setAttribute('aria-label','放大文字：'+title)
 el.onclick=()=>magnify(title,body)
 el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();magnify(title,body)}}
}

function plates(ids,parent){
 if(typeof ids==='string')return add('small','',ids,parent)
 const gallery=add('div','gallery','',parent)
 for(const id of ids||[])button('plate','<img src="'+source(id)+'" alt="'+captions[id]+'"><span>'+captions[id]+'</span>',()=>enlarge(id),gallery)
}
function detail(s){
 const rows=s.groups[group], [title,body,ids]=rows[page]
 const panel=add('article','study '+(s.bg==='tribute'&&[1,3].includes(group)?'east':''),'')
 button('close','×',reset,panel).setAttribute('aria-label','收起')
 const tabs=add('div','tabs','',panel)
 const timeline=s.bg==='ocean'&&!group
 rows.forEach(([label],i)=>{
 if(rows.length===1)return
 if(timeline)label=label.slice(0,3)
 if(s.bg==='court'&&group<3)label=[['海禁政策','海禁含義','朝貢貿易','冊封與賞賜','個人威望'],['宋元海貿','陸路受阻','海上商機'],['造船','隔艙','揭示結果','導航']][group][i]
 if(s.bg==='conflict')label=['錫蘭山國','處置','推論'][i]
 if(s.bg==='fleet')label=['船隊規模','組成','寶船尺寸'][i]
 button(i===page?'selected':'',label,()=>choose(group,i),tabs).setAttribute('aria-pressed',i===page)
 })
 if(s.bg==='pair'){
 add('h2','',title,panel)
 for(let i=1;i<=2;i++){const col=add('div','column','<b>'+comparison[0][i]+'</b><p>'+rows[page][i]+'</p>',panel);zoomable(col.querySelector('p'),title+' · '+comparison[0][i],rows[page][i])}
 add('small','','「發現」沿用歐洲航海史視角。比較歷史貢獻時，不能單憑船隊規模判斷。<br>齡記《亮點中國史2》第二版',panel)
 return
 }
 if(timeline){
 const line=add('div','line','',panel)
 for(let i=0;i<=page;i++)add('div','',rows[i][0].slice(0,3)+'<br>'+['1405 起 · 首六航','1424 起 · 暫停','1431–1433 · 第七航'][i],line)
 }
 add('h2','',title,panel)
 const paragraph=add('p','lesson-text',body,panel)
 zoomable(paragraph,title,body)
 plates(ids,panel)
}
function chapter(s){
 if(s.logo===undefined)return
 const name=['鄭和與哥倫布','下西洋的影響','','下西洋的概況','下西洋的背景'][s.logo]
 const logo=button('logo','<img src="assets/n'+s.logo+'.png" alt="'+name+'">',()=>{
  if(s.bg==='arrival')return forward()
  if(group!==null)return reset()
  if(s.bg==='court')return openIndex(s)
  choose(0)
 })
}
function openIndex(s){
 const existing=content.querySelector('.topic-index');if(existing){existing.remove();return}
 const menu=add('div','topic-index','')
 if(s.bg==='court'){
  ['宣揚國威','拓展貿易','航海技術先進','鄭和受命'].forEach((t,i)=>button('',t,()=>choose(i),menu))
 }
}
function draw(){
 const s=current(),bg=s.bg
 content.replaceChildren()
 content.dataset.scene=bg
 $('#back').hidden=!index||group!==null
 $('#next').hidden=!index||group!==null||['gate','arrival','review','ocean'].includes(bg)
 $('#next').setAttribute('aria-label',({court:'出海',ocean:'展開航海圖',fleet:'飛燕式陣形',conflict:'返航',tribute:'鄭和與哥倫布',pair:'總結'})[bg]||'繼續')
 if(bg==='fleet')media.fleet.inert=group!==null
 if(group!==null){detail(s);chapter(s);return}
 if(!index)return button('start','開始',forward)
 if(bg==='gate')return button('gate','進入朝堂',forward)
 chapter(s)
 for(const [x,y,i,name,w,h] of s.spots||[]){
 const b=button('object','<span>'+name+'</span>',()=>bg==='arrival'?forward():choose(i))
 Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'})
 b.setAttribute('aria-label',name)
 }
 if(bg==='ocean'){
 const seaPanel=add('div','horizon','<h2>1405 — 1433</h2><p>'+sea[0][1]+'</p>')
 zoomable(seaPanel.querySelector('p'),'七下西洋',sea[0][1])
 button('','三朝遠航',()=>choose(0),seaPanel)
 button('','西洋與航程',()=>choose(1),seaPanel)
 button('','展開航海圖',forward,seaPanel)
 }
 if(bg==='fleet')button('manifest','船隊規模與組成',()=>choose(0))
 if(s.copy){
 const [title,body,ids]=s.copy
 button('scene-label',title,()=>{copyOpen=!copyOpen;draw()})
 if(copyOpen){
 const strip=add('div','caption','<h2>'+title+'</h2><p>'+body+'</p>')
 button('close','×',()=>{copyOpen=false;draw()},strip).setAttribute('aria-label','收起說明')
 zoomable(strip.querySelector('p'),title,body)
 if(ids)for(const id of ids)button('',captions[id],()=>enlarge(id),strip)
 if(bg==='conflict')button('','錫蘭山國事件',()=>choose(0),strip)
 }
 }
 if(bg==='review'){
 const end=add('article','review','<h2>鄭和下西洋</h2>')
 summary.forEach(([k,v],i)=>button('row','<b>'+k+'</b><span>'+v+'</span>',()=>go([2,3,15][i],true),end))
 button('','返回封面',()=>go(0),end)
 }
}
function reset(){copyOpen=false;choose(null)}
function show(key){
 for(const [name,el] of Object.entries(media)){
 const active=name===key||key==='cover'&&name==='title'
 el.classList.toggle('active',active)
 el.inert=!active
 if(!active&&el.tagName==='VIDEO')el.pause()
 }
}
let gateTimer
function movie(name){
 const clip=media[name==='return'?'voyage':name]
 const filmLayer=document.createElement('div')
 filmLayer.className='film-layer'
 filmLayer.setAttribute('aria-label','過場影片')
 const previousParent=clip.parentElement
 filmLayer.append(clip)
 $('main').append(filmLayer)
 clip.classList.add('film-video')
 clip.inert=false
 clip.classList.toggle('mirror',name==='return')
 clip.muted=true;clip.defaultMuted=true
 playing=clip
 content.hidden=$('nav').hidden=true
 $('#skip').hidden=false
 return new Promise(resolve=>{
  let control,done=false,waitingTimer
  function cleanup(cancel=false){
   if(done)return
   done=true;clearTimeout(waitingTimer)
   clip.pause()
   clip.onended=clip.onerror=clip.onplaying=clip.onwaiting=clip.onstalled=null
   clip.classList.remove('film-video')
   previousParent.append(clip)
   filmLayer.remove();control?.remove()
   playing=null;$('#skip').hidden=true
   resolve(cancel===true)
  }
  function offerPlayback(){
   if(done||control)return
   control=button('play-film','播放影片',()=>{control.remove();control=null;start()},filmLayer)
  }
  function start(){
   clip.muted=true
   clip.play().catch(offerPlayback)
  }
  $('#skip').onclick=cleanup
  clip.onended=()=>cleanup()
  clip.onerror=()=>{
   if(done)return
   control?.remove()
   control=button('play-film','重新載入影片',()=>{control.remove();control=null;clip.load();start()},filmLayer)
  }
  clip.onplaying=()=>{clearTimeout(waitingTimer);control?.remove();control=null}
  clip.onwaiting=clip.onstalled=()=>{clearTimeout(waitingTimer);waitingTimer=setTimeout(offerPlayback,6000)}
  clip.currentTime=name==='return'?3.5:0
  waitingTimer=setTimeout(offerPlayback,6000)
  start()
 })
}
async function go(to,animate=false){
 if(loading||!lesson[to])return
 clearTimeout(gateTimer)
 loading=true
 const s=lesson[to]
 const layer=s.bg==='review'?'ocean':s.bg
 const ready=Promise.all([load(layer),...(to?[]:[load('title')])])
 if(animate&&s.film){
 await load(s.film==='return'?'voyage':s.film)
 if(await movie(s.film)){loading=false;content.hidden=$('nav').hidden=false;return go(index)}
 }
 const results=await ready
 content.hidden=$('nav').hidden=false
 loading=false
 if(results.some(x=>!x)){
 delete pending[layer]
 if(!to)delete pending.title
 button('retry','重新載入',()=>go(to))
 return
 }
 index=to
 show(layer)
 if(layer==='ocean')media.ocean.play().catch(()=>{})
 if(s.bg==='map')media.map.contentWindow.showRoute(s.level)
 reset()
 if(s.bg==='gate'&&animate)gateTimer=setTimeout(forward,1450)
 if(s.bg==='court'&&animate)media.court.animate([{transform:'scale(1.045)'},{transform:'scale(1)'}],{duration:1200})
 if(s.bg==='far'&&animate)media.far.animate([{transform:'scale(1.32)'},{transform:'scale(1)'}],{duration:2500,easing:'ease-out'})
 const next=lesson[index+1]
 if(s.bg==='court')load('voyage')
 if(s.bg==='ocean')load('fleet')
 if(next){
 load(next.bg==='review'?'ocean':next.bg)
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
 if(loading||leaveFleet())return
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
 go(index===2?0:index-1)
}
function keys(e){
 if(e.repeat||modal.open||textDialog.open)return
 if(current().bg==='map'&&media.map.contentDocument.querySelector('dialog[open]'))return
 if(e.key==='Escape'&&group===null&&current().bg==='fleet')return leaveFleet()
 if(!loading&&current().bg==='court'&&/^[123]$/.test(e.key))return choose(+e.key-1)
 if(e.key==='Escape'&&(group!==null||copyOpen))return reset()
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
 e.preventDefault()
 if(playing)return e.key==='ArrowLeft'?$('#skip').onclick(true):$('#skip').click()
 if(e.key==='ArrowLeft')back()
 else forward()
 }
}
$('#back').onclick=back
$('#next').onclick=forward
document.addEventListener('keydown',keys)
go(0)
