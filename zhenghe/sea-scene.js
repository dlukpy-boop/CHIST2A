/* This module changes only the ocean scene. Existing scenes retain their media and content. */
Object.assign(files,{seaTransition:'sea-transition.mp4',seaLoop:'sea-loop.mp4'})
lesson.find(s=>s.bg==='ocean').film='seaTransition'
const seaVoyages=[['1405','1407'],['1407','1409'],['1409','1411'],['1413','1415'],['1417','1419'],['1421','1422'],['1431','1433']]
// Voyages 1–6 follow the China Maritime Museum chronology reproduced by the Zheng He Society.
// Voyage 7 uses the 1431 Nanjing departure, through 1433, as in the Palace Museum study.
// https://www.npm.gov.tw/NewChineseArtDownload.ashx?bid=4386
// https://www.wti.ac.cn/wti/zhls/7351.jhtml
// Biography checked against the Hong Kong Education Bureau's historical figures resource.
// https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/pshe/references-and-resources/chinese-history/exploring_chinese_historical_figures_in_short_stories/Article_S5.pdf
let seaStage=0,seaVoyage=-1
let seaRouteDialog,seaRouteFrame,seaRouteTrigger
function resetSea(){seaStage=0;seaVoyage=-1;seaRouteDialog?.close()}
function setSeaStage(stage){
 if(loading||closing)return
 seaStage=Math.max(0,Math.min(4,stage));drawSea()
}
function seaForward(){
 if(seaRouteDialog?.open)return
 if(seaStage<4)return setSeaStage(seaStage+1)
 go(lesson.findIndex(s=>s.bg==='fleet'),true)
}
function seaBack(){
 if(seaRouteDialog?.open)return closeSeaRoute()
 if(seaStage>0)return setSeaStage(seaStage-1)
 go(index-1)
}
function closeSeaRoute(){seaRouteDialog?.close();seaRouteTrigger?.focus()}
function openSeaRoute(event){
 seaRouteTrigger=event?.currentTarget
 if(!seaRouteDialog){
  seaRouteDialog=document.createElement('dialog')
  seaRouteDialog.className='sea-route-dialog'
  seaRouteDialog.setAttribute('aria-label','航海路線圖')
  const close=document.createElement('button');close.className='sea-route-close';close.textContent='×';close.setAttribute('aria-label','關閉航海路線圖');close.onclick=closeSeaRoute
  seaRouteFrame=document.createElement('iframe');seaRouteFrame.title='原有鄭和航海路線圖'
  seaRouteFrame.src=originals.map
  seaRouteFrame.onload=()=>{
   seaRouteFrame.contentWindow.showRoute(4)
   seaRouteFrame.contentDocument.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!seaRouteFrame.contentDocument.querySelector('dialog[open]')){e.preventDefault();e.stopPropagation();closeSeaRoute()}
   })
  }
  const next=button('route-next','下一頁 →',()=>{closeSeaRoute();seaForward()},seaRouteDialog)
  const mapKeys=e=>{
   if(seaRouteFrame.contentDocument.querySelector('dialog[open]'))return
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.stopPropagation();e.preventDefault()
    if(e.key==='ArrowRight')next.click()
    else closeSeaRoute()
   }
  }
  seaRouteDialog.addEventListener('keydown',mapKeys)
  seaRouteFrame.addEventListener('load',()=>seaRouteFrame.contentDocument.addEventListener('keydown',mapKeys))
  seaRouteDialog.append(seaRouteFrame,close);$('main').append(seaRouteDialog)
  seaRouteDialog.addEventListener('cancel',e=>{e.preventDefault();closeSeaRoute()})
  seaRouteDialog.addEventListener('click',e=>{if(e.target===seaRouteDialog)closeSeaRoute()})
 }
 seaRouteDialog.showModal()
}
function drawSea(){
 if(current().bg!=='ocean')return
 content.replaceChildren();content.dataset.scene='ocean';content.classList.add('sea-scope')
 $('#back').hidden=false;$('#next').hidden=false;$('#next').setAttribute('aria-label',seaStage===4?'船隊分工':'繼續')
 const heading=add('header','sea-heading','<img src="assets/n3.png" alt="下西洋的概況">')
 const steps=add('div','sea-steps','')
 steps.setAttribute('aria-label','海上船隊教學內容')
 ;['鄭和其人','七次下西洋','船隊規模','航程範圍'].forEach((label,i)=>{
  const b=button(seaStage===i+1?'active':'','<span>'+String(i+1).padStart(2,'0')+'</span>'+label,()=>setSeaStage(i+1),steps)
  b.setAttribute('aria-pressed',seaStage===i+1)
  b.setAttribute('aria-label',label)
 })
 const person=button('sea-person','<span>鄭和</span>',()=>setSeaStage(1))
 person.setAttribute('aria-label','船頭的鄭和')
 const panel=add('div','sea-panel','')
 panel.setAttribute('aria-live','polite')
 if(seaStage===0){
  add('h2','','奉命遠航',panel)
  add('p','','1405年，鄭和奉明成祖之命，率領船隊出使西洋。',panel)
 }
 if(seaStage===1){
  add('h2','','鄭和其人',panel)
  add('p','','鄭和原名馬和，雲南昆陽人。明成祖賜他姓鄭，任用他為太監。他深受明成祖信任，奉命統率船隊出使西洋。',panel)
 }
 if(seaStage===2){
  add('h2','','七次下西洋',panel)
  add('p','','1405至1433年間，鄭和先後七次率領船隊遠航，歷時28年。首六次在明成祖時期進行，第七次在明宣宗時期進行。',panel)
  if(seaVoyage>=0){const range=seaVoyages[seaVoyage];add('div','sea-selected-voyage','第'+(seaVoyage+1)+'次遠航　<strong>'+range[0]+' — '+range[1]+'年</strong>',panel)}
  const timeline=add('div','sea-timeline','')
  timeline.setAttribute('aria-label','七次下西洋起訖年份時間軸')
  seaVoyages.forEach(([start,end],i)=>{
   const b=button(seaVoyage===i?'selected':'','<b>第'+(i+1)+'次</b><span>'+start+' — '+end+'</span>',()=>{seaVoyage=i;drawSea()},timeline)
   b.setAttribute('aria-pressed',seaVoyage===i)
   b.setAttribute('aria-label','第'+(i+1)+'次下西洋，'+start+'至'+end+'年')
  })
 }
 if(seaStage===3){
  add('h2','','船隊規模',panel)
  const stats=add('div','sea-stats','',panel)
  for(const [number,label] of [['40至60艘','寶船'],['百多艘','其他船隻'],['近三萬人','隨行軍民']])add('div','','<strong>'+number+'</strong><span>'+label+'</span>',stats)
 }
 if(seaStage===4){
  add('h2','','航程範圍',panel)
  add('ul','sea-range','<li>走訪<strong>三十餘國</strong></li><li>總航程<strong>七萬多里</strong></li><li>最遠到達<strong>非洲東岸</strong></li>',panel)
  button('sea-open-map','航海路線圖',openSeaRoute,panel)
  button('sea-to-fleet','船隊分工 →',()=>go(lesson.findIndex(s=>s.bg==='fleet'),true),panel)
 }
}
