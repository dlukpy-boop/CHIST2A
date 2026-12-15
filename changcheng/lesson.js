const $=q=>document.querySelector(q)
const names=['國防建設・明長城','明長城的興修','長城的軍事設施','九邊重鎮','明長城的影響']
const steps=[null,
 ['明初　｜　1368 年立國','明太祖修葺長城','明太祖把蒙古人逐出中原後，北方仍受蒙古威脅。他下令修補長城，興建嘉峪關和有「天下第一關」之稱的山海關。',56,33,15,57,1.14],
 ['明中期　｜　1449 年・正統十四年','土木堡之變','瓦剌南下，宦官王振勸明英宗親征。明軍在土木堡大敗，英宗被俘，京師陷入危機。',4,56,50,45,1.18],
 ['明中期　｜　英宗至世宗','明朝轉守，大修長城','國力漸衰，明朝難以再大舉遠征。居庸關在保衞京師時發揮作用。此後百多年間，朝廷修築長城十餘次。',56,25,50,45,1.13],
 ['明後期　｜　1616 年後金建立','女真崛起，加固東段','東北女真勢力崛起，努爾哈赤建立後金。明朝為應對邊境威脅，增修東段長城，改用青磚、加厚牆身，並建造空心敵台。',4,28,93,54,1.13],
 null,null,
 ['影響　一','促進經濟恢復','明初百廢待興。明太祖修築長城和關隘，減少邊境侵擾，讓農民安心耕作，朝廷也能集中力量恢復生產。',55,17,10,80,1.12,[[14,77],[30,62]]],
 ['影響　二','鞏固國防','明中期以後，朝廷大修長城。即使邊族一度越過長城，戰火也較少蔓延到內地。景帝時，大同守將郭登便曾擊敗瓦剌軍。',4,20,56,68,1.14,[[46,73]]],
 ['影響　三','作為反攻基地','明朝在長城一帶駐有重兵。明軍除了守衞邊境，也能以長城為基地，在適當時機出征。',4,25,96,69,1.13,[[93,68]]],
 ['回望明長城　｜　1368 至 1644 年','長城能否保證國防穩固？','明朝二百多年間持續修築長城，保衞京師，安定民生。但蒙古和女真都曾突破長城，直逼京師。唐初沒有修葺長城，卻憑強大軍力維持邊境穩定。',31,4,50,50,1]]
const starts=[0,1,5,6,7],dialog=$('dialog'),scene=$('#scene'),layer=$('#layer')
let page=0
function title(c,cls='title'){return '<img class="'+cls+'" src="assets/t'+c+'.png" alt="'+names[c]+'">'}
starts.forEach((n,c)=>{
 const button=document.createElement('button')
 button.innerHTML=title(c,'')
 button.onclick=()=>{dialog.close();show(n)}
 dialog.append(button)
})
$('#menu').onclick=()=>dialog.showModal()
$('#close').onclick=()=>dialog.close()
async function full(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('#full').title='請使用瀏覽器的全螢幕模式'}
}
$('#full').onclick=full
$('#back').onclick=()=>show(page-1)
$('#next').onclick=()=>show(page===10?0:page+1)
function keys(e){
 if(dialog.open||e.defaultPrevented||e.altKey||e.ctrlKey)return
 if(e.key==='ArrowRight'||e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();$('#next').click()}
 if(e.key==='ArrowLeft')$('#back').click()
 if(e.key==='Home')show(0)
}
document.addEventListener('keydown',keys)
function moduleView(map){
 const frame=document.createElement('iframe')
 frame.allowFullscreen=true;frame.title=names[map?3:2]
 frame.src=map?'model/jiubian/':'model/'
 frame.onload=()=>{
  const d=frame.contentDocument,q=s=>d.querySelector(s)
  q('#full').onclick=full
  const back=q(map?'nav a':'#previous'),next=q(map?'#forward':'#nineNext')
  back.onclick=e=>{e.preventDefault();show(page-1)}
  next.onclick=e=>{e.preventDefault();show(page+1)}
  frame.contentWindow.addEventListener('keydown',e=>{
   if(!d.body.classList.contains('edit')&&!d.body.classList.contains('detail')&&!e.key.startsWith(' '))keys(e)
  })
  wallModulePhotos(frame,map)
  frame.contentWindow.focus()
 }
 layer.append(frame)
}
function show(n){
 if(n<0||n>=steps.length)return
 page=n
 const c=starts.findLastIndex(s=>s<=page),module=c===2||c===3
 $('main').classList.toggle('module',module)
 layer.replaceChildren()
 scene.hidden=module
 if(module)return moduleView(c===3)
 const src=['cover.webp','history.png',,, 'impact.png'][c]
 if(!scene.src.endsWith(src))scene.src='assets/'+src
 scene.className=c?'':'cover'
 $('#back').hidden=!n
 $('#next').textContent=({0:'開始探索',4:'長城的軍事設施',9:'回看全景',10:'返回封面'}[n]||'下一頁')+'　→'
 if(!n){scene.style.transform='none';layer.innerHTML=title(0,'hero');return}
 const [period,heading,body,x,y,ox,oy,z,targets]=steps[n]
 scene.style.transformOrigin=ox+'% '+oy+'%'
 scene.style.transform='scale('+z+')'
 const lines=(targets||[]).map(([a,b])=>'<path d="M'+(x+19)*10+' '+(y+19)*5.625+' L'+a*10+' '+b*5.625+'"/><circle cx="'+a*10+'" cy="'+b*5.625+'" r="34"/>').join('')
 layer.innerHTML=title(c)+(lines?'<svg viewBox="0 0 1000 562.5" stroke="#fff3ad" stroke-width="3" fill="none">'+lines+'</svg>':'')+
 '<article style="left:'+x+'%;top:'+y+'%"><small>'+period+'</small><h2>'+heading+'</h2>'+body+'</article>'
 wallScenePhotos(n)
}
show(0)
// Warm the next illustration without competing with the cover or WebGL model.
window.addEventListener('load',()=>{
 for(const file of ['history.png','impact.png']){
  const img=new Image()
  img.fetchPriority='low'
  img.src='assets/'+file
 }
})
