const $=s=>document.querySelector(s)
const film=$('#film'),fort=$('#fort'),board=$('#board'),view=$('#scene'),heading=$('#heading'),paper=$('article')
const backdrops=['00.webp','01.png',null,null,'08.png']
const titles=['國防建設・明長城','明長城的興修','長城的軍事設施','九邊重鎮','明長城的影響']
// chapter, caption, headline, text, camera x / y / scale, paper x / y, focus in original image
const beats=[
 [0],
 [1,'明代　｜　二百多年','為何不斷修築長城？','明朝為了<b>抵禦邊族、保衞京師</b>，二百多年間幾乎沒有停止修築長城。',50,50,1,57,15],
 [1,'明初　｜　明太祖','蒙古威脅仍在','明太祖把蒙古人逐出中原後，蒙古仍然威脅北方邊境。他下令修葺長城，維修和加固破損的牆段。',0,50,1.23,58,16,15,54],
 [1,'明初　｜　修葺長城','修築關隘','明太祖修築<b>山海關、嘉峪關</b>等軍事據點。徐達在榆關故址設山海關，又在山海關至居庸關間設三十二處要隘。山海關有「天下第一關」之稱。',12,64,1.19,57,36,23,76],
 [1,'正統十四年　｜　1449 年','土木堡之變','明朝中葉國力漸衰。蒙古瓦剌部南下，宦官<b>王振</b>誘使<b>明英宗</b>親征。明軍在土木堡戰敗，數十萬將士死亡過半，英宗被俘，京師陷入困境。',50,45,1.18,4,30,54,46],
 [1,'明中期　｜　由攻轉守','倚仗長城之險','土木之變削弱了明朝北方的軍事力量，明朝再難大舉遠征。<b>居庸關</b>在抵禦瓦剌進攻京師時發揮重要作用，朝廷從此採取守勢。',50,50,1.19,58,23,46,54],
 [1,'明英宗至明世宗　｜　百多年間','大修十餘次','明朝先後修築長城<b>十餘次</b>，並建造不同的軍事建築，加強防禦。',54,64,1.14,4,34,52,71],
 [1,'明後期　｜　東北邊境','女真勢力崛起','東北女真族崛起，威脅邊境安全。明朝於是加固和增修<b>東段長城</b>。',100,52,1.23,4,34,90,54],
 [1,'明後期　｜　加固東段','從牆身到敵台','明朝改用<b>青磚築砌</b>，加厚牆身，並建造空心敵台。名將<b>戚繼光</b>任薊州總兵時，督修長城。',93,63,1.16,4,34,74,63],
 [2],[3],
 [4,'一　｜　明初','促進經濟恢復','明初百廢待舉，又受蒙古威脅。明太祖修建長城和關隘，防範邊族，讓農民安心耕作。',0,100,1.23,57,15,19,80],
 [4,'一　｜　從農田到市集','恢復生產','邊境較為安定，政府可以集中力量發展生產，振興經濟。',18,78,1.23,57,21,32,63],
 [4,'二　｜　明朝中期以後','鞏固國防','明朝大力興修全線長城。即使邊族攻入長城，也往往很快被殲滅或被迫撤退，戰火較少蔓延至內地。',56,47,1.17,4,28,58,61],
 [4,'二　｜　太祖至熹宗','二百五十九年間','長城沿線共發生<b>1,498 宗</b>戰事，明軍未能抵禦的有 564 宗，佔 37.7%。藉長城成功抵禦進犯的比率約為<b>62%</b>。',64,47,1.13,4,32,75,79],
 [4,'三　｜　可攻可守','作為反攻基地','長城也是明軍出擊的基地。朝廷沿線駐有重兵，時機成熟時可主動出擊，維護邊境安全。',100,75,1.25,4,29,91,67],
 [4,'三　｜　明神宗時','戚繼光與董家口','蒙古首領長禿率軍五萬進犯董家口。戚繼光以長城為依託，率八千明軍迎擊，擊敗蒙古軍，生擒長禿。',100,70,1.16,4,33,93,64],
 [4,'總結　｜　國防與國力','長城穩固，還須強兵','長城讓明朝恢復生產、鞏固國防，也能支援反攻。蒙古、女真曾突破長城，直趨京師。唐初雖未修葺長城，卻憑強大軍力穩定邊境。<b>國防工程不能取代軍事實力。</b>',50,50,1,53,14]
]
let index=-1
function motion(el,frames,duration=550){
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)el.animate(frames,{duration,easing:'cubic-bezier(.16,.76,.19,1)',fill:'none'})
}
function show(to){
 if(!beats[to]||index===to)return
 let old=beats[index]?.[0]
 index=to
 const [c,era,title,copy,x,y,z,l,t,ax,ay]=beats[to]
 film.hidden=c===2||c===3
 for(const [frame,n,url] of [[fort,2,'model/'],[board,3,'model/jiubian/']]){
  frame.hidden=c!==n
  if(c===n){
   if(!frame.hasAttribute('src'))frame.src=url
   frame.focus()
   motion(frame,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],660)
  }
 }
 if(film.hidden)return
 window.focus(); $('#go').focus({preventScroll:true})
 film.className=c===0?'cover':''
 if(old!==c){
  if(old!==undefined)motion(film,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],460)
  view.src='assets/'+backdrops[c]
  heading.src='assets/title'+c+'.png'
  heading.alt=titles[c]
  motion(heading,[{transform:'translateY(-120%) rotate(-3deg)',clipPath:'inset(0 95% 0 0)'},{transform:'none',clipPath:'inset(0)'}],780)
 }
 view.style.transform=c?'translate('+(-x*(z-1))+'%,'+(-y*(z-1))+'%) scale('+z+')':'none'
 view.style.transformOrigin='0 0'
 paper.hidden=!copy
 if(copy){
  $('small').textContent=era;$('h2').textContent=title;$('p').innerHTML=copy
  Object.assign(paper.style,{left:l+'%',top:t+'%'})
  motion(paper,[{transform:'translateX('+(l>50?'125%':'-125%')+')'},{transform:'none'}])
 }
 $('svg').style.display=ax?'block':'none'
 if(ax){
  const u=16*(ax*z-x*(z-1)),v=9*(ay*z-y*(z-1)),a=(l+(l>50?2:35))*16,b=t*9+paper.offsetHeight*800/film.clientWidth
  const path=$('path')
  path.setAttribute('d','M'+a+' '+b+' H'+(u+a)/2+' L'+u+' '+v)
  $('circle').setAttribute('cx',u);$('circle').setAttribute('cy',v)
  motion(path,[{strokeDasharray:'0 2000'},{strokeDasharray:'2000 0'}],1150)
 }
 $('#prev').hidden=!to
 $('#go').textContent=({0:'開始',8:'走近長城',17:'返回封面'})[to]||'下一頁'
 $('#go').textContent+='　→'
}
function move(d){
 if(index===17&&d>0){for(let f of [fort,board]){f.removeAttribute('src')}show(0);return}
 show(index+d)
}
function openVideoModal(embedUrl,watchUrl,title){
 let dlg=$('#videoDialog')
 if(!dlg){
  dlg=document.createElement('dialog')
  dlg.id='videoDialog'
  dlg.innerHTML='<header><h3></h3><button type="button" id="closeVideo">關閉 ×</button></header><div class="frame-host"></div><footer><a target="_blank" rel="noopener">在 YouTube 開啟原片</a></footer>'
  document.body.append(dlg)
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})
  dlg.addEventListener('close',()=>{$('#videoDialog .frame-host').replaceChildren()})
  $('#closeVideo').onclick=()=>dlg.close()
 }
 dlg.querySelector('h3').textContent=title
 dlg.querySelector('footer a').href=watchUrl
 const frame=document.createElement('iframe')
 frame.title=title
 frame.src=embedUrl
 frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
 frame.referrerPolicy='strict-origin-when-cross-origin'
 frame.allowFullscreen=true
 dlg.querySelector('.frame-host').replaceChildren(frame)
 if(!dlg.open)dlg.showModal()
}
function updateVideoButton(to){
 const old=paper.querySelector('.media-actions')
 if(old)old.remove()
 if(to!==4)return
 const wrap=document.createElement('div')
 wrap.className='media-actions'
 const btn=document.createElement('button')
 btn.type='button'
 btn.textContent='影片：土木堡之變（6:12）'
 btn.onclick=()=>openVideoModal('https://www.youtube.com/embed/-OHPN72Hzkc?rel=0','https://youtu.be/-OHPN72Hzkc','土木堡之變')
 wrap.append(btn)
 paper.append(wrap)
}
const origShow=show
show=function(to){
 origShow(to)
 if(index===to)updateVideoButton(to)
}
window.lessonMove=move
window.expand=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})
$('#prev').onclick=()=>move(-1)
$('#go').onclick=()=>move(1)
$('#screen').onclick=expand
document.onkeydown=e=>{
 if(e.repeat||$('#videoDialog')?.open)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
 if(e.key.toLowerCase()==='f')expand()
}
show(0)
for(const src of [...backdrops.filter(Boolean).slice(1),...[1,2,3,4].map(i=>'title'+i+'.png')]){const img=new Image();img.src='assets/'+src}

