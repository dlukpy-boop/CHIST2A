const files = {
 cover:'COVER01_鄭和與大明船隊_確認版.png',
 title:'LOGO_鄭和下西洋_原版確認.jpeg',
 intro:'V01_封面至皇宮_過場.mp4',
 gate:'V01_End_鄭和步入宮門.png',
 court:'永樂朝堂_明成祖召見鄭和_確認版.png',
 thorn:'LOGO_心中之刺.png',
 voyage:'V03_朝堂至大海.mp4',
 ocean:'BG01_大明船隊_海面循環.mp4'
}
Object.assign(files,{chengzuSticker:'emperor-chengzu.png',renzongSticker:'emperor-renzong.png',xuanzongSticker:'emperor-xuanzong.png?portrait=467be39',chenZuyi:'chen-zuyi.webp'})
const originals={map:'map/index.html?v=42',fleet:'fleet/index.html?v=42'}
const scenes=['封面','步入皇宮','永樂朝堂','大海及航海地圖','大明船隊']
files.hull='13.webp'
files.compass='14.webp'
files.court='court-paper-20261214.png'
files.zhengStatue='zheng-he-statue-cutout.png'
const topics=[
 [
 ['宣揚國威','明太祖實行海禁，不准國人私自出海通商。'],
 ['海禁','政府嚴禁民間船隻私自出海，只許官方控制對外交往和貿易。'],
 ['宣揚國威','明成祖希望招攬海外諸國進行朝貢貿易，宣揚明朝國威。'],
 ['冊封　進貢　賞賜','周邊國家接受中國冊封，成為藩屬國，定期進貢。中國則對藩屬國作出賞賜。'],
 ['心中之刺','明成祖希望藉此提高個人威望，抵消得位不正的非議。']
 ],
 [
 ['拓展貿易','宋元以來，海上交通發達，海外貿易蓬勃。'],
 ['陸路受阻','明朝初期，北面的中西陸路交通受到蒙古阻礙。'],
 ['從海上尋找商機','明成祖派鄭和出使西洋，發展海上對外交通，尋求貿易機遇。']
 ],
 [
 ['航海技術先進','宋代海貿蓬勃，推動造船技術發展。明初繼承及發展宋元以來的航海技術，能製造大型遠航船。'],
 ['水密隔艙','船艙之間有隔板。假如其中一艙進水，會怎樣？'],
 ['水密隔艙','隔板限制海水流入其他船艙。即使一艙進水，船隻仍可航行，提升安全性。'],
 ['航海圖與羅盤','船隊配置航海圖、羅盤等先進設備，又有大量富航海經驗的人員，為大規模遠航提供充足條件。']
 ]
]
const pictures={"76":"https://upload.wikimedia.org/wikipedia/commons/7/78/ShenDuGiraffePainting.jpg","39": "history/slide-14-image39.png", "31": "history/slide-08-image31.png", "63": "history/slide-33-image63-web.png", "32": "history/slide-10-image32.png", "40": "history/slide-14-image40.png", "80": "history/slide-41-image80-web.png", "35": "history/slide-12-image35.jpeg", "43": "history/slide-17-image43.png", "64": "history/slide-33-image64.png", "34": "history/slide-11-image34.png", "65": "history/slide-34-image65.jpeg", "27": "history/slide-06-image27.png", "61": "history/slide-32-image61.png", "42": "history/slide-15-image42.png", "79": "history/slide-41-image79.png", "69": "history/slide-36-image69.png", "38": "history/slide-13-image38.png", "62": "history/slide-33-image62.jpeg", "28": "history/slide-06-image28.png", "51": "history/slide-22-image51-web.png", "41": "history/slide-15-image41.jpeg", "37": "history/slide-13-image37.png", "78": "history/slide-40-image78.png", "49": "history/slide-21-image49.jpeg", "70": "history/slide-36-image70.png", "50": "history/slide-21-image50.png"}
const comparison=[["項目", "鄭和", "哥倫布"], ["首航年份", "1405", "1492"], ["航行次數", "七次", "四次"], ["船隊規模", "最少60餘艘，最多200餘艘", "最少3艘，最多17艘"], ["船隊人數", "每次二至三萬人", "最少約90人，最多千餘人"], ["航線", "中國至東南亞、西亞、非洲東岸", "西班牙至中南美洲"], ["影響", "宣揚明朝國威；建立朝貢貿易制度；積極拓展天朝朝貢體系", "「發現」中南美洲新大陸；開拓歐洲的殖民事業"]]
Object.assign(files,{edict:'edict-renewed.webp',conflict:'n7.webp',arrival:'n10.webp',tribute:'n9.webp',pair:'n5.png',near:'formation-landing.jpg',far:'bow-landing.jpg',fleetFormation:'fleet-to-formation.mp4',formationBow:'formation-to-bow.mp4',envoys:'n11.mp4',dispute:'edict-to-conflict-confirmed.mp4'})
const captions={
 zhengStatue:'鄭和石像',chenZuyi:'鄭和擒獲陳祖義',chengzuSticker:'明成祖',renzongSticker:'明仁宗',xuanzongSticker:'明宣宗',
 76:'明代麒麟圖（全幅）',
 27:'鄭和像',28:'明成祖像',31:'西洋的範圍',32:'明太祖像',34:'明成祖像',35:'宋代海外交通路線略圖',37:'明朝形勢圖（1433年）',38:'明朝形勢圖圖例',39:'遠航船隻復原示意',40:'水密隔艙示意',41:'航海圖',42:'羅盤',43:'鄭和航海路線略圖',49:'飛燕式陣形示意',50:'飛燕',51:'鄭和下西洋浮雕',61:'蘇祿國王墓',62:'各國來朝圖',63:'「萬國來朝」印文',64:'「萬國來朝」印',65:'泉州市舶司遺址',69:'絲織品',70:'青花瓷',78:'鄭和航海圖',79:'東南亞',80:'印尼爪哇島三寶廟',
 hull:'水密隔艙剖面',compass:'水羅盤',thorn:'心中之刺'
}
const illustrations=[[[32],[32],[34],[34],['thorn']],[[35],[37,38],[]],[[39],['hull',40],['hull'],['compass',41,42]]]
topics.forEach((group,i)=>group.forEach((entry,j)=>entry.push(illustrations[i][j])))
const effects=[
 [
 ['國威遠播','各國領袖見明朝富強，紛紛派使者朝貢，甚至親自朝見皇帝。明成祖在位22年間，因遠航而來華的亞非使節達318次。',[62]],
 ['蘇祿國王來華','東南亞的蘇祿國王訪華，後來病逝於中國。',[61]],
 ['「萬國來朝」','明朝「天朝上國」的聲威遠播海外，達到宣揚國威的目的。',[64,63]]
 ],[
 ['促進貿易','明成祖在廣州、泉州、寧波重設市舶司，管理外國使團貿易，向朝貢貨物徵收關稅。',[65]],
 ['從朝貢到買賣','西洋使者來華朝貢，獲准在中國買賣。海外貿易興旺，帶動製瓷、絲織等手工業發展。',[70,69]]
 ],[
 ['文化交流','船隊把中國的物產、生產技術和風俗帶到各國，又帶回各地特產。榜葛剌進貢的長頸鹿，被稱為「麒麟」。',[76]],
 ['制度與文化','各國王子隨使節來華，學習中華制度文化，促進中外交流。'],
 ['鄭和航海圖','船隊人員的著述和航海圖豐富了國人的航海知識，便利中外往來。此圖可能繪於第六次遠航後，記錄沿途各國方位，供海員導航。',[78]]
 ],[
 ['開發南洋','遠航加深國人對東南亞的認識，到南洋謀生的中國人逐漸增加。',[79]],
 ['華僑的貢獻','華僑帶去中國的農具、製糖及採礦工具，協助開發南洋。印尼人與當地華人修建爪哇島三寶廟，紀念鄭和到訪。',[80]]
 ]
]
const sea=[
 ['七下西洋','1405 至 1433 年間，鄭和先後七次率領船隊出使西洋，歷時28年。'],
 ['明成祖　1402 — 1424','明成祖派鄭和出海，首六次遠航在他在位期間進行。',[34]],
 ['明仁宗　1424 — 1425','明仁宗在位期間，遠航暫停。'],
 ['明宣宗　1425 — 1435','明宣宗復航。鄭和在第七次下西洋途中病逝。'],
 ['西洋','當時的「西洋」是指南海、印度洋、波斯灣一帶。',[31]],
 ['航程範圍','船隊從劉家港南下東南亞，西經印度洋，分航波斯灣，最遠到達非洲東岸，走訪三十餘國。總航程七萬多里。',[43]]
]
const conflict=[
 ['平息糾紛','遇有不順從的，鄭和會以武力降服。他也曾協助各國掃除盜賊、平息內亂。'],
 ['掃平海盜，維護航道','鄭和第一次下西洋期間，在舊港擊敗海盜首領陳祖義，將他擒獲並押回中國，有助維護東南亞航道安全。',['chenZuyi']],
 ["錫蘭山國事件｜圍攻", "錫蘭山國是南亞強國，經常欺負鄰國。鄭和船隊到訪時，國王亞烈苦奈兒派兵圍攻。", ["z02"]],
 ["錫蘭山國事件｜反擊", "鄭和發起反擊，俘獲國王及其家屬，並將他們押回中國。", ["z02"]],
 ["錫蘭山國事件｜處置", "明成祖釋放亞烈苦奈兒及其家屬，另選賢者為新王。", ["z02"]],
 ["錫蘭山國事件｜影響", "事件為鄰國帶來和平。各國明白明朝並非為侵略而遠航，也佩服其軍力，明朝因而聲威遠播。", ["z02"]]
]
const lesson=[
 {bg:'cover'},
 {bg:'gate',film:'intro'},
 {bg:'court',logo:4,groups:topics,spots:[[50,23,0,'明成祖',17,21],[71,38,1,'地圖',15,18],[50,41,2,'寶船模型',18,14]]},
 {bg:'ocean',film:'voyage',logo:3,groups:[sea.slice(1,4),sea.slice(4)]},
 ...Array.from({length:5},(_,level)=>({bg:'map',level})),
 {bg:'fleet'},
 {bg:'near',film:'fleetFormation',copy:['飛燕式陣形','中央為紅帆寶船，各類船隻分層護航，移動靈活，外圍另有小型船隊列。',[49,50]]},
 {bg:'edict',film:'formationBow',copy:['詔諭各國','鄭和每到一國，便向君主宣讀明帝詔諭，贈送禮物，邀請各國使節隨船隊訪華。']},
 {bg:'conflict',film:'dispute',groups:[conflict.slice(1)],copy:conflict[0]},
 {bg:'arrival',film:'return',logo:1,spots:[[42,51,0,'鄭和',12,54]]},
 {bg:'tribute',logo:1,film:'envoys',groups:effects,spots:[[19,39,0,'明成祖',16,38],[72,59,0,'外國使節',37,44],[22,84,1,'貿易貨物',40,27],[80,25,2,'長頸鹿',24,16],[33,38,3,'地圖',10,16]]},
 {bg:'pair',logo:0,groups:[comparison.slice(1)]},
 {bg:'review'}
]
const summary=[
 ['背景','宣揚國威、拓展貿易、航海技術先進'],
 ['概況','1405 至 1433 年七下西洋，船隊遠達非洲東岸，走訪三十餘國。沿途詔諭各國、平息糾紛。'],
 ['影響','國威遠播、促進貿易、文化交流、開發南洋']
]

Object.assign(pictures,{"z01":"https://upload.wikimedia.org/wikipedia/commons/7/78/ShenDuGiraffePainting.jpg","z02":"https://upload.wikimedia.org/wikipedia/commons/5/5e/Gall_Trilingual_Inscription.jpg","z03":"photos/z03.jpg","z04":"photos/z04.jpg","z05":"photos/z05.jpg","z06":"photos/z06.jpg","z07":"photos/z07.jpg","z08":"photos/z08.jpg"});
Object.assign(captions,{"z01":"明代麒麟圖（全幅）","z02":"錫蘭山三語布施碑","z03":"鄭和航海圖：印度及非洲","z04":"鄭和航海圖：蘇門答臘及暹羅","z05":"馬六甲海峽衛星圖","z06":"霍爾木茲海峽衛星圖","z07":"加勒古城（現代實景）","z08":"馬林迪海岸（現代實景，非抵達史證）"});

Object.assign(pictures,{76:'photos/z01.jpg',z01:'photos/z01.jpg',z02:'photos/z02.jpg'})
pictures[32]='assets/taizu-sticker.png'
