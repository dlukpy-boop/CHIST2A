;(()=>{
 const box=document.querySelector('.image-dialog'),img=box.querySelector('img'),caption=box.querySelector('p')
 const area=document.createElement('div'),tools=document.createElement('div')
 area.className='lens';tools.className='lens-tools'
 img.before(area);area.append(img);img.draggable=false
 box.append(tools)
 let z=1,x=0,y=0,last,points=new Map()
 const clamp=(a,b)=>Math.max(-b,Math.min(b,a))
 function render(){
  const w=area.clientWidth,h=area.clientHeight
  const ratio=Math.min(w/(img.naturalWidth||w),h/(img.naturalHeight||h))
  x=clamp(x,Math.max(0,(ratio*img.naturalWidth*z-w)/2))
  y=clamp(y,Math.max(0,(ratio*img.naturalHeight*z-h)/2))
  img.style.transform='translate('+x+'px,'+y+'px) scale('+z+')'
  area.style.cursor=z>1?'grab':'zoom-in'
  tools.children[1].textContent=Math.round(z*100)+'%'
 }
 function zoom(scale,u=0,v=0){
  const next=Math.max(1,Math.min(6,scale))
  x=u+(x-u)*next/z;y=v+(y-v)*next/z;z=next;render()
 }
 for(const [label,action] of [['−',()=>zoom(z/1.5)],['復位',()=>zoom(1)],['＋',()=>zoom(z*1.5)]]){
  const btn=document.createElement('button');btn.textContent=label
  btn.setAttribute('aria-label',label==='−'?'縮小':label==='＋'?'放大':'復位')
  btn.onclick=action;tools.append(btn)
 }
 const credit=document.createElement('a');credit.target='_blank';credit.rel='noopener';credit.textContent='圖源';tools.append(credit)
 function reset(){
  z=1;x=y=0;points.clear();render()
  const photo=photoData.find(a=>img.src.endsWith('/'+a.url))
  credit.hidden=!photo
  if(photo){credit.textContent=photo.key==='z02'?'Kanatonian · CC BY-SA 3.0':'圖源';credit.href=photo.source;credit.title=photo.credit;credit.setAttribute('aria-label',photo.credit)}
 }
 img.onload=reset
 box.addEventListener('close',reset)
 new ResizeObserver(render).observe(area)
 const local=e=>{const r=area.getBoundingClientRect();return [e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2]}
 function state(){
  const [a,b]=points.values()
  return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]:a
 }
 area.onwheel=e=>{e.preventDefault();zoom(z*(e.deltaY>0?.83:1.2),...local(e))}
 area.ondblclick=e=>zoom(z===1?2.5:1,...local(e))
 area.onpointerdown=e=>{area.setPointerCapture(e.pointerId);points.set(e.pointerId,local(e));last=state()}
 area.onpointermove=e=>{
  if(!points.has(e.pointerId))return
  points.set(e.pointerId,local(e))
  const now=state()
  x+=now[0]-last[0];y+=now[1]-last[1]
  if(now[2]&&last[2])zoom(z*now[2]/last[2],now[0],now[1]);else render()
  last=now
 }
 area.onlostpointercapture=e=>{points.delete(e.pointerId);last=state()}
 box.onkeydown=e=>{
  const k=e.key
  if(['+','=','-','0','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k)){
   e.preventDefault();e.stopPropagation()
   if(k.startsWith('Arrow')){x+=60*((k==='ArrowLeft')-(k==='ArrowRight'));y+=60*((k==='ArrowUp')-(k==='ArrowDown'));render()}
   else zoom(k==='0'?1:k==='-'?z/1.5:z*1.5)
  }
 }
 window.showPhoto=key=>{
  const p=photoData.find(a=>a.key===key)
  if(!p)return
  img.src=new URL(p.url,photoBase).href;img.alt=caption.textContent=p.title
  box.showModal();reset()
 }
})()
