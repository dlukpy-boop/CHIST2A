const $=s=>document.querySelector(s), media={}, pending={}
async function prepare(key){
 const frame=key in originals, path=frame?originals[key]:'assets/'+files[key]
 try{

 const video=path.endsWith('.mp4')
 const el=document.createElement(frame?'iframe':video?'video':'img')
 el.id=key
 if(video){el.playsInline=true;el.preload='auto';el.loop=key==='ocean'||key==='seaLoop';el.muted=true}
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
   style.textContent=`.sheet{border-radius:1.2cqw;width:80cqw!important;min-height:32cqw;max-height:45cqw;}.sheet p,.sheet li{font-size:2.35cqw!important;line-height:1.45}.sheet h2{font-size:3.3cqw}.sheet .credit{display:none!important}.sheet img{height:28cqw;cursor:zoom-in}.atlas .maptools button{font-size:1.52cqw;padding:.45em .55em}.maphead p{font-size:1.32cqw}`
   doc.head.append(style)
  }
  if(key==='fleet'){
   const close=doc.querySelector('aside button'),nativeClose=close.onclick
   close.addEventListener('click',async e=>{
    e.preventDefault();e.stopImmediatePropagation()
    if(close.disabled)return
    close.disabled=true
    await doc.querySelector('aside').animate([{transform:'scale(1,1)'},{transform:'scale(1,.008)',offset:.55},{transform:'translate(0,12cqw) scale(.025,.003)'}],{duration:exitDuration,easing:'ease-in',fill:'forwards'}).finished.catch(()=>{})
    nativeClose();doc.querySelector('aside').getAnimations().forEach(a=>a.cancel());close.disabled=false
   },true)
  }
  if(key==='map'){
   const d=doc.querySelector('dialog');let folding=false
   const fold=async()=>{
    if(folding)return;folding=true
    const panel=doc.querySelector('.sheet')
    await panel.animate([{transform:'scale(1,1)'},{transform:'scale(1,.008)',offset:.55},{transform:'scale(.025,.003)'}],{duration:exitDuration,easing:'ease-in',fill:'forwards'}).finished.catch(()=>{})
    doc.defaultView.closeDetail();panel.getAnimations().forEach(a=>a.cancel());folding=false
   }
   doc.addEventListener('click',e=>{if(e.target.closest('#close')){e.preventDefault();e.stopImmediatePropagation();fold()}},true)
   d.addEventListener('cancel',e=>{e.preventDefault();fold()})
  }
  const watched=doc.querySelector(key==='fleet'?'main':'dialog')
  doc.addEventListener('click',e=>{if(key==='map'&&e.target.matches('.sheet img')){const pic=$('dialog img');pic.src=e.target.src;pic.alt=e.target.alt;$('dialog p').textContent=e.target.alt;modal.showModal();return}const para=e.target.closest('p');if(para&&para.closest(key==='fleet'?'aside':'dialog')){const title=doc.querySelector(key==='fleet'?'aside h2':'dialog h2')?.textContent||'航海圖';magnify(title,para.textContent)}})
  if(watched)new MutationObserver(()=>{
   if(current().bg!==key||loading)return
   const focused=key==='fleet'?watched.classList.contains('focus'):watched.open
   if(focused){
    const panel=doc.querySelector(key==='fleet'?'aside':'.sheet')
    panel.inert=true;panel.dataset.motion='opening'
    panel.animate([{transform:'translateY(12cqw) scale(.025,.003)'},{transform:'scale(1,.008)',offset:.45},{transform:'scale(1,1)'}],{duration:enterDuration,easing:'cubic-bezier(.22,.7,.2,1)'}).finished.catch(()=>{}).then(()=>{
     panel.dataset.motion='ready'
     panel.inert=key==='fleet'&&!watched.classList.contains('focus')
    })
   }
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
  c.id=key;c.setAttribute('aria-label','鄭和下西洋：點按開始');c.setAttribute('role','button');c.tabIndex=0;c.onclick=()=>{if(index===0)forward()};c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();if(index===0)forward()}};el.replaceWith(c)
  media[key]=c;return c
 }
 media[key]=el
 return el
 }catch{return}
}
function load(key){return pending[key]??=prepare(key)}
const content=$('#content'), modal=$('dialog')
let index=0, group=null, page=0, playing=null, loading=false, copyOpen=false, closing=false
let anchor={x:50,y:50}, sheetAnchor={x:50,y:50}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const enterDuration=reduced?0:620
const exitDuration=reduced?0:480
function rememberAnchor(el){
 const b=el.getBoundingClientRect(),m=$('main').getBoundingClientRect()
 anchor={x:(b.left+b.width/2-m.left)/m.width*100,y:(b.top+b.height/2-m.top)/m.height*100}
}
function animateSheet(panel,reverse=false){
 const b=panel.getBoundingClientRect(),m=$('main').getBoundingClientRect()
 const dx=m.left+sheetAnchor.x*m.width/100-(b.left+b.width/2)
 const dy=m.top+sheetAnchor.y*m.height/100-(b.top+b.height/2)
 const frames=[{transform:`translate(${dx}px,${dy}px) scale(.025,.003)`,opacity:.25,offset:0},{transform:'translate(0,0) scale(1,.008)',opacity:1,offset:.46},{transform:'translate(0,0) scale(1,1)',opacity:1,offset:1}]
 return panel.animate(reverse?[...frames].reverse().map(({offset,...f})=>({...f,offset:1-offset})):frames,{duration:reverse?exitDuration:enterDuration,easing:'cubic-bezier(.22,.7,.2,1)',fill:'both'}).finished.catch(()=>{})
}
function revealSheet(panel){
 if(!panel.dataset.enter)return
 panel.inert=true;panel.dataset.motion='opening'
 animateSheet(panel).then(()=>{panel.getAnimations().forEach(a=>a.cancel());panel.inert=false;panel.dataset.motion='ready'})
}
const current=()=>lesson[index]
const source=id=>pictures[id]||'assets/'+files[id]
function enlarge(id){
 if(typeof showPhoto==='function'&&(id===76||String(id)==='76'||String(id).startsWith('z')&&photoData.some(p=>p.key===id))){showPhoto(String(id)==='76'?'z01':id);return}
 const picture=$('dialog img')
 picture.src=source(id)
 picture.alt=captions[id]
 $('dialog p').textContent=captions[id]||''
 modal.showModal()
}
modal.onclick=()=>modal.close()
modal.setAttribute('aria-label','圖片放大')
function add(tag,cls,html,parent=content){
 const el=document.createElement(tag)
 el.className=cls
 el.innerHTML=html
 parent.append(el)
 return el
}
function button(cls,label,action,parent){
 const b=add('button',cls,label,parent)
 b.onclick=e=>{if(!b.closest('.study,dialog'))rememberAnchor(b);action(e)}
 return b
}
function choose(i,j=0){
 if(closing)return
 const fresh=group===null&&i!==null
 if(fresh)sheetAnchor={...anchor}
 group=i;page=j;draw(fresh)
}
const textDialog=document.createElement('dialog')
textDialog.className='text-dialog paper'
textDialog.setAttribute('aria-label','放大文字')
$('main').append(textDialog)
function magnify(title,body){
 textDialog.replaceChildren()
 button('close','×',closeText,textDialog).setAttribute('aria-label','關閉放大文字')
 add('h2','',title,textDialog)
 add('p','',body,textDialog)
 sheetAnchor={...anchor}
 textDialog.inert=true;textDialog.dataset.motion='opening'
 textDialog.showModal()
 animateSheet(textDialog).then(()=>{textDialog.getAnimations().forEach(a=>a.cancel());textDialog.inert=false;textDialog.dataset.motion='ready'})
}
async function closeText(){
 if(textDialog.dataset.closing)return
 textDialog.dataset.closing='true'
 await animateSheet(textDialog,true)
 textDialog.close();textDialog.getAnimations().forEach(a=>a.cancel());delete textDialog.dataset.closing
}
textDialog.onclick=e=>{if(e.target===textDialog)closeText()}
textDialog.addEventListener('cancel',e=>{e.preventDefault();closeText()})
function zoomable(el,title,body){
 el.classList.add('zoomable');el.tabIndex=0;el.role='button'
 el.setAttribute('aria-label','放大文字：'+title)
 el.onclick=()=>magnify(title,body)
 el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();magnify(title,body)}}
}

function plates(ids,parent){
 // Source metadata stays in config and the teaching reference, outside the display.
 if(!Array.isArray(ids))return
 const mapOnly=ids.includes(37)&&ids.includes(38)
 ids=ids.filter(id=>id!=='thorn'&&!(mapOnly&&id===38))
 if(!ids.length)return
 const gallery=add('div','gallery','',parent)
 const hero=button('plate','',()=>enlarge(ids[selected]),gallery)
 const caption=add('div','plate-caption','',gallery)
 let selected=0
 function paint(){
  const title=captions[ids[selected]]||''
  hero.innerHTML='<img src="'+source(ids[selected])+'" alt="'+title+'">'
  hero.setAttribute('aria-label','放大圖片：'+title)
  caption.textContent=title
  caption.hidden=!title
 }
 paint()
 if(ids.length>1||mapOnly){
  const picks=add('div','image-picks','',gallery)
  ids.forEach((id,i)=>{
   const b=button('',captions[id],()=>{if(mapOnly)return enlarge(id);selected=i;paint();[...picks.children].forEach((el,j)=>el.setAttribute('aria-pressed',j===i))},picks)
   b.setAttribute('aria-pressed',i===0)
  })
 }
}
function sheet(title,body,ids,enter=false){
 const panel=add('article','study paper','')
 panel.setAttribute('aria-label',title)
 if(enter)panel.dataset.enter='true'
 button('close','×',reset,panel).setAttribute('aria-label','收起')
 add('h2','',title,panel)
 const layout=add('div','sheet-layout','',panel)
 const prose=add('div','prose','',layout)
 const p=add('p','lesson-text',body,prose)
 zoomable(p,title,body)
 plates(ids,layout)
 panel.classList.toggle('has-picture',!!layout.querySelector('.gallery'))
 return panel
}
function detail(s,enter=false){
 if(s.bg==='pair')return drawComparison(enter)
 const rows=s.groups[group], [title,body,ids]=rows[page]
 const panel=sheet(title,s.bg==='pair'?'':body,s.bg==='pair'?null:ids,enter)
 const tabs=add('div','tabs','',panel)
 const timeline=s.bg==='ocean'&&!group
 rows.forEach(([label],i)=>{
  if(rows.length===1)return
  if(timeline)label=label.slice(0,3)
  if(s.bg==='court'&&group<3)label=[['海禁政策','海禁含義','朝貢貿易','冊封與賞賜','個人威望'],['宋元海貿','陸路受阻','海上商機'],['造船','隔艙','揭示結果','導航']][group][i]
  if(s.bg==='fleet')label=['船隊規模','組成','寶船尺寸'][i]
  button(i===page?'selected':'',label,()=>choose(group,i),tabs).setAttribute('aria-pressed',i===page)
 })
 if(timeline){
  const line=add('div','line','',panel.querySelector('.prose'))
  panel.querySelector('.prose').prepend(line)
  for(let i=0;i<=page;i++)add('div','',rows[i][0].slice(0,3)+'<br>'+['1405 起 · 首六航','1424 起 · 暫停','1431–1433 · 第七航'][i],line)
 }
 revealSheet(panel)
}
function drawComparison(enter=false){
 const rows=comparison.slice(1)
 const overlay=add('article','comparison-overlay','')
 overlay.setAttribute('aria-label','鄭和與哥倫布比較')
 if(enter)overlay.dataset.enter='true'
 button('close','×',reset,overlay).setAttribute('aria-label','收起比較')
 add('div','comparison-title','<img src="assets/n0.png" alt="鄭和與哥倫布">',overlay)
 const wrap=add('div','comparison-scroll','',overlay)
 const table=add('table','voyage-comparison','',wrap)
 table.innerHTML='<colgroup><col class="compare-person-col"><col class="compare-topic-col"><col class="compare-person-col"></colgroup><thead><tr><th scope="col">鄭和</th><th scope="col">比較項目</th><th scope="col">哥倫布</th></tr></thead>'
 const body=add('tbody','','',table)
 rows.slice(0,page+1).forEach(([title,left,right],i)=>{
  const row=add('tr',i===page?'new-row':'','',body)
  const leftCell=add('td','compare-left',left,row)
  zoomable(leftCell,title+' · 鄭和',left)
  add('th','compare-topic',title,row).scope='row'
  const rightCell=add('td','compare-right',right,row)
  zoomable(rightCell,title+' · 哥倫布',right)
 })
 add('div','comparison-progress','已顯示 '+(page+1)+' / '+rows.length+' 項',overlay)
 wrap.scrollTop=wrap.scrollHeight
}
function chapter(s){
 if(s.logo===undefined)return
 const name=['鄭和與哥倫布','下西洋的影響','','下西洋的概況','下西洋的背景'][s.logo]
 const logo=button('logo','<img src="assets/n'+s.logo+'.png" alt="'+name+'">',()=>{
  if(s.bg==='arrival')return
  if(group!==null)return reset()
  if(s.bg==='court')return openIndex(s)
  choose(0)
 })
}
function openIndex(s){
 const existing=content.querySelector('.topic-index');if(existing){existing.remove();return}
 const menu=add('div','topic-index','')
 if(s.bg==='court'){
  ['宣揚國威','拓展貿易','航海技術先進'].forEach((t,i)=>button('',t,()=>choose(i),menu))
 }
}
function draw(enter=false){
 const s=current(),bg=s.bg
 if(bg==='ocean')return drawSea(enter)
 content.classList.remove('sea-scope')
 content.replaceChildren()
 content.dataset.scene=bg
 $('#back').hidden=!index
 $('#next').hidden=!index||['gate','arrival','review'].includes(bg)
 $('#next').textContent=bg==='pair'&&group!==null?(page<comparison.length-2?'下一項 →':'總結 →'):'下一頁 →'
 $('#next').setAttribute('aria-label',group!==null?(bg==='pair'?(page<comparison.length-2?'下一項':'總結'):'下一頁'):({court:'出海',ocean:'展開航海圖',fleet:'飛燕式陣形',conflict:'返航',tribute:'鄭和與哥倫布',pair:'總結'})[bg]||'繼續')
 if(bg==='fleet')media.fleet.inert=group!==null
 if(bg==='court'){
 const thorn=button('thorn','<img src="assets/'+files.thorn+'" alt="心中之刺">',()=>choose(0,4))
 thorn.setAttribute('aria-label','心中之刺')
 }
 if(group!==null){detail(s,enter);chapter(s);return}
 if(!index)return
 if(bg==='gate')return button('gate','進入朝堂',forward)
 chapter(s)
 for(const [x,y,i,name,w,h] of s.spots||[]){
 const b=button('object','<span>'+name+'</span>',()=>bg==='arrival'?go(index+1,true):choose(i))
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
 if(bg==='pair')button('compare-open','比較航行事蹟',()=>choose(0))
 if(bg==='near'&&!copyOpen){
  const tags=add('div','formation-position-tags','')
  tags.innerHTML='<svg viewBox="0 0 1000 562.5" preserveAspectRatio="none" aria-hidden="true"><path d="M470 175 L460 240 M750 300 L580 350 M790 400 L670 410 M340 470 L370 395 M190 160 L215 205"/></svg>'
  for(const [name,x,y] of [['寶船',47,28],['座船',75,51],['糧船',79,70],['馬船',34,84],['戰船',19,25]]){
   const tag=add('span','formation-position-tag',name,tags)
   tag.style.left=x+'%';tag.style.top=y+'%'
  }
 }
 if(s.copy){
 const [title,body,ids]=s.copy
 button('scene-label',title,()=>{if(copyOpen)return reset();sheetAnchor={...anchor};copyOpen=true;draw(true)})
 if(copyOpen){
 const panel=sheet(title,body,ids,enter)
 if(bg==='conflict'){
  const events=add('div','conflict-events','',panel)
  events.style.cssText='display:flex;flex-wrap:wrap;gap:1cqw'
  button('event-link','掃平海盜，維護航道',()=>choose(0,0),events)
  button('event-link','錫蘭山國事件',()=>choose(0,1),events)
 }
 revealSheet(panel)
 }
 }
 if(bg==='review'){
 const end=add('article','review paper','<h2>鄭和下西洋</h2>')
 summary.forEach(([k,v],i)=>button('row','<b>'+k+'</b><span>'+v+'</span>',()=>go(lesson.findIndex(s=>s.bg===['court','ocean','tribute'][i]),true),end))
 button('home-link','返回封面',()=>go(0),end)
 }
}
async function reset(){
 if(closing)return
 const panel=content.querySelector('.study')
 if(panel){closing=true;panel.inert=true;panel.classList.add('closing');await animateSheet(panel,true);closing=false}
 copyOpen=false;group=null;draw()
}
// Hold the outgoing layer until the destination is ready, including iframe scenes.
async function dissolve(key){
 const outgoing=[...document.querySelectorAll('#layers>.active')].filter(el=>el!==media[key])
 if(!outgoing.length||reduced)return show(key)
 const incoming=media[key]
 if(incoming.tagName==='VIDEO'){
  incoming.play().catch(()=>{})
  if(incoming.readyState<2)await Promise.race([
   new Promise(resolve=>incoming.addEventListener('loadeddata',resolve,{once:true})),
   new Promise(resolve=>setTimeout(resolve,3000))
  ])
 }
 outgoing.forEach(el=>{el.inert=true;el.classList.add('outgoing')})
 show(key)
 const opts={duration:current().bg==='conflict'?1100:680,easing:'ease-in-out'}
 const fades=outgoing.map(el=>el.animate([{opacity:1},{opacity:0}],opts))
 fades.push(content.animate([{opacity:0},{opacity:1}],opts))
 await Promise.allSettled(fades.map(a=>a.finished))
 outgoing.forEach(el=>el.classList.remove('outgoing'))
}
function show(key){
 for(const [name,el] of Object.entries(media)){
 const active=name===key||key==='cover'&&name==='title'
 el.classList.toggle('active',active)
 el.inert=!active
 if(name==='title')el.tabIndex=active?0:-1
 if(!active&&el.tagName==='VIDEO')el.pause()
 }
}
const filmLayer=document.createElement('div')
filmLayer.className='film-layer';filmLayer.hidden=true
filmLayer.setAttribute('aria-label','過場影片')
const filmPlayer=document.createElement('video')
filmPlayer.id='transition-video';filmPlayer.className='film-video'
filmPlayer.playsInline=true;filmPlayer.muted=true;filmPlayer.defaultMuted=true
filmPlayer.setAttribute('playsinline','');filmPlayer.setAttribute('webkit-playsinline','');filmPlayer.setAttribute('muted','')
filmPlayer.preload='auto'
filmLayer.append(filmPlayer);$('main').append(filmLayer)
let movieTicket=0
function hideFilm(){filmLayer.querySelector('.sea-preview')?.remove();delete filmLayer.dataset.phase;filmPlayer.pause();filmLayer.hidden=true;filmLayer.style.opacity='';filmLayer.querySelector('.play-film')?.remove();$('#skip').hidden=true}
// A seekable local copy avoids replaying the opening zoom on servers without byte ranges.
let returnSource
function preloadReturn(){
 return returnSource??=fetch('assets/'+files.voyage).then(async response=>{
  if(!response.ok)throw Error(response.status)
  return URL.createObjectURL(await response.blob())
 }).catch(()=>null)
}
async function movie(name){
 if(name==='seaTransition')new Image().src='assets/n3.png'
 const prepared=name==='return'?await preloadReturn():null
 const ticket=++movieTicket,clip=filmPlayer
 const key=name==='return'?'voyage':name
 content.hidden=$('nav').hidden=true;content.inert=true
 filmLayer.hidden=false;filmLayer.style.opacity='0'
 $('#skip').hidden=false;playing=clip
 clip.classList.toggle('mirror',name==='return')
 clip.muted=true;clip.defaultMuted=true
 const poster=media[current().bg]
 clip.poster=poster?.tagName==='IMG'?poster.src:''
 const newSrc=prepared||new URL('assets/'+files[key],location.href).href
 return new Promise(resolve=>{
  let control,done=false,timer,frameSeen=false
  function finish(cancel=false){
   if(done||ticket!==movieTicket)return
   done=true;clearTimeout(timer);clip.pause()
   clip.onended=clip.onerror=clip.onplaying=clip.onwaiting=clip.onstalled=clip.onloadedmetadata=clip.ontimeupdate=null
   control?.remove();playing=null;$('#skip').hidden=true
   if(cancel===true)seaQueuedStage=0
   resolve(cancel===true)
  }
  function offer(label='播放影片'){
   if(done||control)return
   filmLayer.style.opacity='1'
   control=button('play-film',label,()=>{control.remove();control=null;clip.muted=true;if(clip.error)clip.load();clip.play().catch(()=>offer())},filmLayer)
  }
  function start(){clip.muted=true;clip.play().catch(()=>offer())}
  $('#skip').onclick=finish
  clip.ontimeupdate=()=>{if(name==='seaTransition'&&clip.duration&&clip.currentTime>=clip.duration-2)previewSea(filmLayer)}
  clip.onended=()=>finish()
  clip.onerror=()=>offer('影片載入失敗，點按重試')
  clip.onplaying=()=>{
   clearTimeout(timer);control?.remove();control=null
   if(frameSeen)return
   frameSeen=true
   filmLayer.style.opacity='1'
   if(!reduced)filmLayer.animate([{opacity:0},{opacity:1}],{duration:320})
  }
  clip.onwaiting=clip.onstalled=()=>{clearTimeout(timer);timer=setTimeout(()=>offer(),5000)}
  if(clip.src!==newSrc){clip.src=newSrc;clip.load()}
  const position=name==='return'?3.5:0
  timer=setTimeout(()=>offer(),5000)
  if(position){
   const seek=()=>{clip.currentTime=position;start()}
   if(clip.readyState>=1)seek()
   else clip.onloadedmetadata=seek
  }else{
   if(clip.readyState>=1)clip.currentTime=0
   start()
  }
 })
}
async function go(to,animate=false){
 if(loading||closing||!lesson[to])return
 loading=true;content.inert=true
 // The intro now lands directly in the court. Its final frame dissolves into that scene.
 if(lesson[to].bg==='gate')to=2
 const s=lesson[to],layer=s.bg==='ocean'?'seaLoop':s.bg==='review'?'ocean':s.bg
 let film=animate?(to===2?'intro':s.film):null
 const ready=Promise.all([load(layer),...(to?[]:[load('title')])])
 if(film){
  const cancelled=await movie(film)
  if(filmLayer.style.opacity==='0'){hideFilm();film=null}
  if(cancelled){hideFilm();loading=false;content.inert=false;content.hidden=$('nav').hidden=false;draw();return}
 }
 const results=await ready
 if(results.some(x=>!x)){
  hideFilm();content.hidden=$('nav').hidden=false;loading=false;content.inert=false;delete pending[layer]
  content.querySelector('.retry')?.remove()
  button('retry','重新載入場景',()=>go(to,animate));return
 }
 const immediateSea=s.bg==='ocean'&&seaQueuedStage>0
 const changing=index!==to
 index=to
 if(film||!changing)show(layer)
 group=null;copyOpen=['edict','conflict'].includes(s.bg)
 if(copyOpen)sheetAnchor={x:50,y:50}
 if(s.bg==='ocean')resetSea()
 content.hidden=$('nav').hidden=false
 draw(immediateSea)
 if(!film&&changing)await dissolve(layer)
 if(media[layer].tagName==='VIDEO'&&media[layer].paused)media[layer].play().catch(()=>{})
 if(s.bg==='map')media.map.contentWindow.showRoute(s.level)
 if(film){
  filmLayer.dataset.phase='dissolve'
  await filmLayer.animate([{opacity:1},{opacity:0}],{duration:reduced||immediateSea?0:1050,easing:'ease-in-out',fill:'forwards'}).finished.catch(()=>{})
  filmLayer.getAnimations().forEach(a=>a.cancel());hideFilm()
 }
 loading=false;content.inert=false

 for(const row of s.groups?.flat()||[]){for(const id of Array.isArray(row[2])?row[2]:[])if(id!=='thorn')new Image().src=source(id)}
 const next=lesson[index+1]
 if(s.bg==='edict'||s.bg==='conflict')preloadReturn()
 if(s.bg==='ocean')load('fleet')
 else if(next)load(next.bg==='ocean'?'seaLoop':next.bg==='review'?'ocean':next.bg)
}
function leaveFleet(){
 if(current().bg!=='fleet')return false
 const doc=media.fleet.contentDocument
 if(!doc.querySelector('#overview').hidden){doc.querySelector('#overview button').click();return true}
 if(doc.querySelector('aside').inert)return false
 doc.querySelector('aside button').click()
 return true
}
function forward(){
 if(loading||closing||current().bg==='arrival')return
 leaveFleet()
 if(current().bg==='ocean')return seaForward()
 if(group!==null){
 if(page+1>=current().groups[group].length){if(current().bg==='pair')return go(index+1,true);return reset()}
 page++
 return draw()
 }
 go(index+1,true)
}
function back(){
 if(loading||closing||leaveFleet())return
 if(current().bg==='ocean')return seaBack()
 if(group!==null){
 if(!page)return reset()
 page--;return draw()
 }
 if(current().bg==='fleet'){
  return go(lesson.findIndex(s=>s.bg==='ocean')).then(()=>setSeaStage(4))
 }
 go(index===2?0:index-1)
}
function keys(e){
 if(seaRouteDialog?.open)return
 if(e.repeat||closing||modal.open||textDialog.open)return
 if(current().bg==='ocean'&&e.key==='Escape'&&seaStage){e.preventDefault();return closeSeaPanel()}
 if(current().bg==='map'&&media.map.contentDocument.querySelector('dialog[open]'))return
 if(e.key==='Escape'&&group===null&&current().bg==='fleet')return leaveFleet()
 if(!loading&&current().bg==='court'&&/^[123]$/.test(e.key))return choose(+e.key-1)
 if(e.key==='Escape'&&(group!==null||copyOpen))return reset()
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
 e.preventDefault()
 if(playing){if(e.key==='ArrowLeft')$('#skip').onclick(true);return}
 if(e.key==='ArrowLeft')back()
 else forward()
 }
}
$('#back').onclick=back
$('#next').onclick=forward
document.addEventListener('keydown',keys)
function openChapter(){
 const hash=location.hash.slice(1),target=hash==='far'?'edict':hash
 const start=lesson.findIndex(s=>s.bg===target)
 go(Math.max(0,start))
}
window.addEventListener('hashchange',openChapter)
openChapter()
