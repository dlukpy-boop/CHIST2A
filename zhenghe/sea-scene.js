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
let seaStage=0,seaVoyage=-1,seaVisited=0,seaQueuedStage=0
let seaRouteDialog,seaRouteFrame,seaRouteTrigger
function resetSea(){seaStage=seaQueuedStage;seaVisited=seaStage;seaQueuedStage=0;seaVoyage=-1;seaRouteDialog?.close()}
function setSeaStage(stage){
 if(loading||closing)return
 const fresh=seaStage===0
 sheetAnchor={...anchor};seaStage=Math.max(0,Math.min(4,stage));seaVisited=seaStage;drawSea(fresh)
}
function seaForward(){
 if(seaRouteDialog?.open)return
 const stage=seaStage||seaVisited
 if(stage<4)return setSeaStage(stage+1)
 go(lesson.findIndex(s=>s.bg==='fleet'),true)
}
function seaBack(){
 if(seaRouteDialog?.open)return closeSeaRoute()
 if(seaStage>1)return setSeaStage(seaStage-1)
 if(seaStage)return closeSeaPanel()
 go(index-1)
}
let routeTimer
function replaySeaRoute(){
 clearTimeout(routeTimer)
 const frame=seaRouteFrame.contentWindow
 if(!frame.showRoute||!seaRouteDialog.open)return
 let level=0
 function advance(){
  if(!seaRouteDialog.open||seaRouteFrame.contentDocument.querySelector('dialog[open]'))return
  frame.showRoute(++level)
  if(level<4)routeTimer=setTimeout(advance,2150)
 }
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)frame.showRoute(4)
 else advance()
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
  seaRouteFrame.src=originals.map.split('?')[0]+'?v=42'
  seaRouteFrame.onload=()=>{
   seaRouteFrame.contentDocument.querySelector('.maptools')?.style.setProperty('display','none')
   replay.disabled=false
   replaySeaRoute()
   seaRouteFrame.contentDocument.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!seaRouteFrame.contentDocument.querySelector('dialog[open]')){e.preventDefault();e.stopPropagation();closeSeaRoute()}
   })
  }
  const next=button('route-next','下一頁 →',()=>{closeSeaRoute();seaForward()},seaRouteDialog)
  const replay=button('route-next route-replay','↻ 重播航線',replaySeaRoute,seaRouteDialog)
  replay.style.right='15cqw'
  replay.disabled=true
  seaRouteDialog.addEventListener('close',()=>clearTimeout(routeTimer))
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
 replaySeaRoute()
}
function seaHeading(parent){
 return add('header','sea-heading','<img src="assets/n3.png" alt="下西洋的概況">',parent)
}
function previewSea(parent){
 if(parent.querySelector('.sea-preview'))return
 const preview=add('div','sea-scope sea-preview','',parent)
 seaHeading(preview)
 const person=button('sea-person','<span>鄭和</span>',()=>{
  seaQueuedStage=1;rememberAnchor(person);$('#skip').onclick()
 },preview)
 person.setAttribute('aria-label','船頭的鄭和')
}
async function closeSeaPanel(){
 if(closing)return
 const panel=content.querySelector('.sea-study')
 if(panel){closing=true;panel.inert=true;await animateSheet(panel,true);closing=false}
 seaStage=0;drawSea()
}
function drawSea(enter=false){
 if(current().bg!=='ocean')return
 content.replaceChildren();content.dataset.scene='ocean';content.classList.add('sea-scope')
 $('#back').hidden=false;$('#next').hidden=false
 $('#next').textContent=(seaStage||seaVisited)===4?'船隊分工 →':'下一項 →'
 $('#next').setAttribute('aria-label',(seaStage||seaVisited)===4?'船隊分工':'繼續')
 seaHeading(content)
 const steps=add('div','sea-steps','')
 steps.setAttribute('aria-label','海上船隊教學內容')
 ;['鄭和其人','七次下西洋','船隊規模','航程範圍'].forEach((label,i)=>{
  const b=button(seaStage===i+1?'active':'','<span>'+String(i+1).padStart(2,'0')+'</span>'+label,()=>setSeaStage(i+1),steps)
  b.setAttribute('aria-pressed',seaStage===i+1);b.setAttribute('aria-label',label)
 })
 const person=button('sea-person','<span>鄭和</span>',()=>setSeaStage(1))
 person.setAttribute('aria-label','船頭的鄭和')
 if(!seaStage)return
 const rows=[
  ['鄭和其人','鄭和原名馬和，雲南昆陽人。明成祖賜他姓鄭，任用他為太監。他深受明成祖信任，奉命統率船隊出使西洋。',['zhengStatue',27]],
  ['七次下西洋（1405–1433年）','1405至1433年間，鄭和先後七次率領船隊遠航，歷時28年。首六次在明成祖時期進行，第七次在明宣宗時期進行。'],
  ['船隊規模',''],
  ['航程範圍','鄭和的船隊由劉家港出發，南下東南亞，往西到達印度洋、波斯灣，最遠至非洲東岸，走訪三十餘國。<br><br>總航程七萬多里，是當時世界上規模最大的遠洋航海行動！航程距離、航行時間與組織規模都是當時世界航海史的頂峰紀錄。',[43,'z03','z04']]
 ]
 const [title,body,ids]=rows[seaStage-1]
 const panel=sheet(title,body,ids,enter)
 panel.classList.add('sea-study','sea-stage-'+seaStage)
 panel.querySelector('.close').onclick=closeSeaPanel
 const prose=panel.querySelector('.prose')
 if(seaStage===2){
  const scale=year=>(Number(year)-1405)/28*100
  const chart=add('div','scaled-voyages','',panel)
  chart.setAttribute('aria-label','按實際年份比例排列的七次下西洋時間線')
  const rulers=add('div','ruler-portraits','',chart)
  const reigns=[['明成祖','1402–1424','chengzuSticker',1405,1424,34],['明仁宗','1424–1425','renzongSticker',1424,1425,69.64],['明宣宗','1425–1435','xuanzongSticker',1425,1433,86]]
  for(const [name,years,id,start,end,x] of reigns){
   const b=button('ruler-portrait','<img src="'+source(id)+'" alt="'+name+'"><b>'+name+'</b><small>'+years+'</small>',()=>enlarge(id),rulers)
   b.style.left=x+'%';b.setAttribute('aria-label','放大'+name+'頭像')
  }
  const reignBand=add('div','reign-band','',chart)
  reigns.forEach(([name,years,id,start,end],i)=>{
   const bar=add('div','reign-segment reign-'+i,'',reignBand)
   bar.style.left=scale(start)+'%';bar.style.width=(scale(end)-scale(start))+'%';bar.title=name+' '+years
  })
  const axis=add('div','voyage-axis','',chart)
  const selection=add('div','sea-selected-voyage',seaVoyage<0?'點按航次查看年份':('第'+(seaVoyage+1)+'次遠航　<strong>'+seaVoyages[seaVoyage].join(' — ')+'年</strong>'),panel)
  seaVoyages.forEach(([start,end],i)=>{
   const b=button('voyage-bar'+(seaVoyage===i?' selected':''),'第'+(i+1)+'次',()=>{
    seaVoyage=i
    selection.innerHTML='第'+(i+1)+'次遠航　<strong>'+start+' — '+end+'年</strong>'
    for(const [j,item] of [...axis.querySelectorAll('.voyage-bar')].entries()){item.classList.toggle('selected',j===i);item.setAttribute('aria-pressed',j===i)}
   },axis)
   b.style.left=scale(start)+'%';b.style.width=(scale(end)-scale(start))+'%';b.setAttribute('aria-pressed',seaVoyage===i)
   b.setAttribute('aria-label','第'+(i+1)+'次下西洋，'+start+'至'+end+'年');b.title=start+'–'+end
  })
  const pause=add('span','voyage-pause','遠航暫停',axis)
  pause.style.left=scale(1422)+'%';pause.style.width=(scale(1431)-scale(1422))+'%'
  const ticks=add('div','voyage-ticks','',chart)
  for(const year of [1405,1410,1415,1420,1425,1430,1433]){
   const tick=add('span','',String(year),ticks);tick.style.left=scale(year)+'%'
  }
 }
 if(seaStage===3){
  prose.replaceChildren()
  add('p','size-total','各次船隊有六十餘至二百餘艘船。',prose)
  const stats=add('div','sea-stats','',prose)
  for(const [number,label] of [['40至60艘','寶船'],['百多艘','其他船隻'],['近三萬人','隨行軍民']])add('div','','<strong>'+number+'</strong><span>'+label+'</span>',stats)
 }
 if(seaStage===4){
  const actions=add('div','voyage-actions','',prose)
  button('sea-open-map','航海路線圖',openSeaRoute,actions)
  button('sea-to-fleet','船隊分工 →',()=>go(lesson.findIndex(s=>s.bg==='fleet'),true),actions)
 }
 revealSheet(panel)
}
