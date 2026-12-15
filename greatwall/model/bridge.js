const el=s=>document.querySelector(s)
function back(){
 if(document.body.classList.contains('detail'))el('#home').click()
 else parent.lessonMove(-1)
}
el('#return').onclick=back
el('#nineNext').onclick=e=>{e.preventDefault();parent.lessonMove(1)}
el('#full').onclick=parent.expand
document.addEventListener('keydown',e=>{
 if(e.repeat)return
 if(e.key==='ArrowLeft'||e.key==='Escape')back()
 if(e.key==='ArrowRight'){
  if(document.body.classList.contains('detail'))el('#home').click()
  else if(document.body.classList.contains('wide'))el('#enter').click()
  else parent.lessonMove(1)
 }
 if(e.key.toLowerCase()==='f')parent.expand()
})
const moreInfo=document.createElement('details')
moreInfo.innerHTML='<summary>長城史話</summary><p></p>'
el('aside').append(moreInfo)
const stories=[
 '明初主要以夯土築牆。戚繼光改用青磚加固牆身，磚上印有燒造地點及負責人的名字，方便查核質量。慕田峪、八達嶺、司馬台均有明長城遺跡。',
 '烽火台又稱煙墩。守軍在長城周邊的台上瞭望，發現敵情便通知己方軍隊。',
 '嘉峪關關城由磚砌成，外城有護城河。明朝在許多重要關口內修築甕城。明景帝時，大同鎮將郭登曾利用甕城擊敗瓦剌軍。',
 '軍堡規模較小，數量眾多。長城、關隘和軍堡共同構成防禦體系。',
 '戚繼光（1528–1588）早年抵禦倭寇，後任薊州總兵。他督修長城，增設關隘至百餘處，建造一千三百多座空心敵台。每座可容納數十至一百人。'
]
function updateStory(){
 const i=parseInt(el('h2').textContent,10)-1
 moreInfo.hidden=!stories[i]
 moreInfo.open=false
 moreInfo.querySelector('p').textContent=stories[i]||''
}
new MutationObserver(updateStory).observe(el('h2'),{childList:true})
updateStory()
