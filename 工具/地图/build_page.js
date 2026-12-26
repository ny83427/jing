const fs = require("fs");
const P = require("./places.js");
const chap = JSON.parse(fs.readFileSync(__dirname + "/chap.json"));
chap.steppe = [80,85,86]; chap.kerait = [85,86];
const svg = id => fs.readFileSync(`${__dirname}/out/${id}.svg`, "utf8");
const css = fs.readFileSync(__dirname + "/mapcss.css", "utf8");
const esc = t => String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const COL = {1:"#b3261e",2:"#1f4f9c",3:"#a86b00"};

const chName = n => n===0?"序章":(n===90?"尾声":String(n));
function fmtCh(a){
  if(!a || !a.length) return "—";
  if(a.length > 14) return a[0]===0 ? `序章起，共 ${a.length} 章` : `第 ${chName(a[0])} 章起，共 ${a.length} 章`;
  const r = []; let s = a[0], p = a[0];
  for(let i=1;i<=a.length;i++){ const v=a[i]; if(v===p+1){p=v;continue;} r.push(s===p?chName(s):`${chName(s)}–${chName(p)}`); s=p=v; }
  return r.join("、");
}

const sw = (c, dash, w=3) => `<svg class="sw" viewBox="0 0 34 10" aria-hidden="true"><path d="M2 5H32" stroke="${c}" stroke-width="${w}" ${dash?`stroke-dasharray="${dash}"`:""} stroke-linecap="round" fill="none"/></svg>`;
const keyRow = items => `<ul class="key">${items.map(([c,d,t,w])=>`<li>${sw(c,d,w)}<span>${t}</span></li>`).join("")}</ul>`;
const evList = evs => `<ol class="ev">${evs.map(([n,when,what,ch])=>`<li><b class="bn">${n}</b><div><span class="when">${when}</span>${what}${ch?`<span class="ch">${ch}</span>`:""}</div></li>`).join("")}</ol>`;
const mapBox = (id, minw, label) => `<div class="mapctl" role="group" aria-label="${label}缩放"><button type="button" data-z="in" data-t="${id}" aria-label="放大">＋</button><button type="button" data-z="out" data-t="${id}" aria-label="缩小">－</button><button type="button" data-z="reset" data-t="${id}">还原</button></div><div class="mw" id="w-${id}" style="--minw:${minw}px">${svg(id)}</div>`;

const sections = [];

sections.push(`<section class="band" id="zongtu">
<div class="head2"><h2>全书是一条东西长轴：东端长安，西端泰西封与巴格达</h2>
<p>第一部的战事集中在灵州、河北和关中，第二部几乎都在长安城里，第三部把这条轴线从东到西重走了一遍，最后在天山北面的草原上岔出去。点的颜色表示这个地点<em>首次</em>出现在哪一部。</p></div>
${mapBox("m1",980,"全书总图")}
<div class="cols3">
${keyRow([[COL[1],"",`第一部（卷一至卷六，755–765）：景净首次西行，朔方军东出井陉`],[COL[2],"6 4",`第二部（卷七至卷九，765–818）：大卫自木鹿来长安`,2.4],[COL[3],"",`第三部（卷十至尾声，821–852）：会昌出走、西州分路`],[COL[3],"2 5",`第三部：光正 823 年附舶出海`,2.4]])}
</div></section>`);

sections.push(`<section class="band alt" id="zhanchang">
<div class="head2"><h2>第一部：朔方军从灵州出发，绕了一个大圈才回到长安</h2>
<p>755 年冬到 757 年冬，伊斯随郭子仪先东出河北，潼关失守后折回灵武，再从凤翔东进，经香积寺收复两京。长安附近几处地点挤在一起，放大版见下面的京畿图。</p></div>
${mapBox("m2",900,"第一部战场")}
<div class="split">
${evList([
 ["1","755 年腊月 · 灵州","伊斯在黄河边小镇救商队，被郭子仪收在帐下。756 年七月肃宗即位于灵武，八月敕伊斯随军。","第 2、8 章"],
 ["2","755 年十一月 · 范阳","安禄山起兵。灰色虚线是叛军南下的路线，756 年六月入长安。","第 2 章"],
 ["3","756 年二至四月 · 井陉、常山、九门","朔方军出井陉，转战常山一带；杜德断后。","第 5–8 章"],
 ["4","756 年五月 · 嘉山","嘉山之战。","第 8 章"],
 ["5","756 年六月 · 潼关","潼关失守，玄宗入蜀。朔方军从太原折回灵武（红色虚线）。","第 7、8 章"],
 ["6","757 年二月起 · 凤翔","行在凤翔；四月清渠之败。","第 12–14 章"],
 ["7","757 年九月 · 长安","香积寺之战，次日收复长安。","第 17–21 章"],
 ["8","757 年十月 · 洛阳","收复洛阳。","第 20 章"],
 ["9","759 年三月 · 相州","九节度兵溃相州，段老七战死。","第 27 章"],
 ["10","764–765 年 · 灵州、鸣沙","仆固怀恩部将杀浑释之于灵州；怀恩引吐蕃、回纥入寇，九月死于鸣沙。","第 34–35 章"],
])}
${keyRow([[COL[1],"","唐军（朔方军）进军"],[COL[1],"6 4","撤退、转进",2.2],["#4a4a4a","7 5","叛军、吐蕃与回纥的进兵",2.2]])}
</div></section>`);

sections.push(`<section class="band" id="benbu">
<div class="head2"><h2>长安与本部之间只有一条陆路，书中每个人往返走的都是它</h2>
<p>从泰西封（780 年后是巴格达）经呼罗珊、木鹿到缚喝，翻葱岭下疏勒，沿天山南麓到西州，过莫贺延碛入河西，再经凉州到长安。景净两次往返都从灵州一侧接入。</p></div>
${mapBox("m3",980,"本部之路")}
<div class="split">
${evList([
 ["1","742 年 · 缚喝","伊斯十七岁，随商队离开缚喝东来长安。","第 3、52 章"],
 ["2","756 年二月 · 灵州","景净从灵州西行赴本部。","第 3–4、9 章"],
 ["3","756 年九月 · 泰西封","景净到泰西封。","第 9–10 章"],
 ["4","756 年腊月 · 缚喝","景净在缚喝别过阿哈德，随后翻越葱岭。","第 11–12 章"],
 ["5","757 年四月 · 西州","景净随七长老东来，途中在西州修城北寺。","第 12–13 章"],
 ["6","761 年冬 · 底格里斯河渡口","景净再赴本部，在泰西封附近的大河渡口遇见杜环。","第 30 章"],
 ["7","763 年五月 · 长安","景净与三位传经长老入长安。","第 32 章"],
 ["8","809–810 年 · 木鹿","大卫从木鹿来，约瑟、以利亚随行。","第 60 章"],
])}
<div class="inset"><h3>另一条路：海道</h3><p>书信也走海路（第 40、44、60 章）。823 年九月，光正从广州附舶去本部求主教，832 年在末罗候船时病殁。</p>
${mapBox("m3b",640,"海道")}
${evList([["1","823 年九月 · 广州","光正附舶出海。","第 65 章"],["2","832 年 · 末罗","光正候船病殁。","第 87 章追述"],["3","狮子国","海道上的中转地。","第 65、84 章"]])}</div>
</div></section>`);

sections.push(`<section class="band alt" id="chuzou">
<div class="head2"><h2>会昌出走（上）：从开远门到西州，走了将近三年</h2>
<p>845 年十月，景福一行以外国僧人身份被"送还本处"。河西陇右当时在吐蕃治下，直到 848 年张议潮在沙州起兵。</p></div>
${mapBox("m4a",960,"会昌出走上")}
<div class="split">
${evList([
 ["1","845 年十月 · 长安","出开远门。","第 79 章"],
 ["2","845 年冬 · 泾州","十一月到泾州，过降诞，腊月二十出城。","第 80、81 章"],
 ["3","846–847 年冬 · 会州","冰上渡过黄河。","第 82 章"],
 ["4","凉州、甘州","经过吐蕃治下的河西诸州。","第 82 章"],
 ["5","847 年 · 沙州","约瑟卒，经卷十一卷寄存在莫高窟下寺。","第 82 章"],
 ["6","848 年 · 玉门关","何七来会，一行出玉门关。","第 83 章"],
 ["7","莫贺延碛 · 伊州","穿过莫贺延碛到伊州。","第 83 章"],
 ["8","848 年 · 西州","两队在寺门口分路。","第 84 章"],
])}
${keyRow([[COL[3],"","出走路线"],["#4a4a4a","7 5","回鹘南下（840–843，第 71–73 章）",2.2]])}
</div></section>`);

sections.push(`<section class="band" id="shutu">
<div class="head2"><h2>会昌出走（下）：一队往西到巴格达，一队往北进草原</h2>
<p>灵宝一路翻葱岭回到祖父米利斯的缚喝，再去巴格达，最后死在缚喝；景福一路跟回鹘商队过天山。书中没有点明草原的确切位置，图上只画大致方向。</p></div>
${mapBox("m4b",980,"会昌出走下")}
<div class="split">
${evList([
 ["1","848 年 · 西州","灵宝、萨朗、以利亚往西；景福、阿依、柳儿往北。","第 84 章"],
 ["2","849 年四月十九 · 石头城","何四娘在葱岭石头城病逝。","第 85 章"],
 ["3","849 年 · 缚喝","灵宝到缚喝，把四娘葬在米利斯坟旁。","第 86 章"],
 ["4","850 年 · 木鹿","牧首回书相召，灵宝西行，途经木鹿。","第 86 章"],
 ["5","850 年 · 巴格达、萨迈拉","牧首在病榻上召见；侯奈因为灵宝拨障；灵宝在萨迈拉见哈里发。","第 87 章"],
 ["6","851 年 · 尼沙普尔","回程中萨朗在尼沙普尔城外的火祠交灰；到木鹿，以利亚留下。","第 88 章"],
 ["7","851 年七月 · 缚喝","灵宝卒于缚喝，葬在四娘旁边。萨朗当年秋天独自西行，852 年开春回到巴格达，留在本部守门。","第 88 章"],
 ["8","848–849 年 · 天山北草原","景福随回鹘商队过天山；849 年八月十七在河边点起第一碟灯，讲碑。","第 89 章"],
])}
${keyRow([[COL[3],"","灵宝西行"],[COL[3],"6 4","回程",2.2],[COL[2],"","景福北上"],["#6d6a64","2 5","约 150 年后：克烈部（尾声）",2.2],["#4a4a4a","7 5","回鹘西迁（840）",2.2]])}
</div></section>`);

sections.push(`<section class="band alt" id="changan">
<div class="head2"><h2>长安城：大秦寺在城西北角，进开远门往南一拐就到</h2>
<p>全书一半以上的场景发生在这座城里。浅红色是书中写到的坊，坊名、坊序参照《唐两京城坊考》，尺寸取考古实测的大数，只作示意；延平门、延兴门的位置是估计。</p></div>
<div class="citygrid">
<div>${mapBox("m6",760,"长安城")}</div>
<div>${evList([
 ["1","义宁坊 · 大秦寺","贞观十二年敕建，全书的主场。","第 2 章起，共 62 章"],
 ["2","开远门","西去东来都走这道门；门外是寺里的坟地。","第 21 章起，共 37 章"],
 ["3","西市","约南在西市后巷救下阿莲；木匠卖十字。","第 37、39、40、43、55 章"],
 ["4","醴泉坊","老信徒聚居；粟特人的祆祠在醴泉、布政两坊。","第 27 章起，共 16 章"],
 ["5","亲仁坊 · 郭子仪宅","伊斯多次到郭府；郭子仪病中召伊斯、送还铜盂。","第 28、33、35、46–48、50、52 章"],
 ["6","曲江池","乾元元年施粥，五十人一组。","第 22 章起，共 19 章"],
 ["7","延康坊 · 西明寺","裴十一娘的旧居；广德元年吐蕃入城时烧了半条街。","第 37、43 章"],
 ["8","金光门","运碑石从金光门推到义宁坊。","第 34、49、70、71、79 章"],
 ["9","春明门","东出的城门。","第 22 章起，共 10 章"],
 ["10","兴庆宫","太上皇玄宗晚年的居所。","第 23、37、40 章"],
 ["11","皇城","鸿胪寺、礼部祠部所在；柳珩问案。","第 17、20、29、30 章等"],
 ["12","明德门","正南门；出城往香积寺方向。","第 20、21、24、46、48 章"],
])}</div></div>
<div class="inset wide"><h3>京畿：香积寺、清渠和泾阳都在长安附近，在大图上挤成一团</h3>
<div class="jj">${mapBox("m5",560,"京畿")}
${evList([["1","757 年四月 · 清渠","清渠之败。确切位置待考，图上只标在长安城西。","第 14 章"],["2","757 年九月 · 香积寺","唐军在香积寺北、沣水东列阵，次日入长安。","第 17–19 章"],["3","765 年十月 · 泾阳","郭子仪单骑见回纥。","第 36 章"],["4","845 年十月 · 开远门","景福一行出城西去。","第 79 章"],["5","845 年冬 · 泾州","过降诞。","第 80、81 章"]])}</div></div>
</section>`);

// 地名表
const groups = [
 ["关中与京畿",["changan","fengxiang","wugong","fengtian","binzhou","jingyang","qingqu","xiangjisi","zhouzhi","jingzhou","tongguan"]],
 ["中原、河东、河北及南方",["luoyang","shanzhou","heyang","hezhong","xiangzhou","weizhou","taiyuan","fenzhou","yunzhong","jingxing","changshan","jiumen","jiashan","boling","raoyang","zhaojun","fanyang","huaixi","sizhou","yangzhou","chengdu","guangzhou"]],
 ["朔方与北边",["lingzhou","mingsha","yuanzhou","tiande","zhenwu"]],
 ["陇右与河西",["huizhou","liangzhou","ganzhou","shanzhou2","shazhou","mogao","yangguan","yumen"]],
 ["西域",["yizhou","xizhou","beiting","yanqi","qiuci","shule","yutian","shitou","suiye","talas"]],
 ["粟特、吐火罗与呼罗珊",["kangguo","anguo","fuhe","mulu","nishapur"]],
 ["大食（本部）",["ctesiphon","baghdad","samarra","mosul","kufa","basra"]],
 ["海道与草原",["shizi","ordu","steppe","kerait"]],
];
const modOverride = {luoyang:"河南洛阳（书中景寺在修善坊）"};
let rows = "";
for(const [g, ids] of groups){
  rows += `<tr class="grp"><th colspan="4">${g}</th></tr>`;
  for(const id of ids){ const p = P[id];
    rows += `<tr><td class="nm">${esc(p.n.replace("（示意）",""))}</td><td>${esc(modOverride[id]||p.mod)}</td><td class="pp">${p.p.map(k=>`<i style="background:${COL[k]}" title="第${"一二三"[k-1]}部"></i>`).join("")}<span>${p.p.map(k=>"一二三"[k-1]).join("、")}</span></td><td class="cc">${fmtCh(chap[id])}</td></tr>`; }
}
sections.push(`<section class="band" id="dimingbiao">
<div class="head2"><h2>地名表：${Object.keys(P).length} 处，按地区排</h2>
<p>"部"一栏是这个地点出现在哪几部；章节号由正文全文检索得出，只统计地名本身，不含"东都""敦煌"以外的别称。</p></div>
<div class="scroll"><table class="gz stack"><thead><tr><th>地名</th><th>今地</th><th>部</th><th>出现章节</th></tr></thead><tbody>${rows}</tbody></table></div>
<div class="notes"><h3>说明</h3>
<p>海岸线、河流、湖泊和山脉轮廓取自 Natural Earth（公有领域），是今天的地理。唐代的黄河下游、波斯湾顶端、咸海和罗布泊与今天不同，大尺度图上可以忽略。</p>
<p>城市坐标是唐代治所或遗址的大致位置，误差在 5 到 20 公里之间。清渠、天山北草原、克烈部只标了大致方位，前两处书中本来就没有确指。</p>
<p>路线是按正文章节的先后连起来的示意线，不是逐站考证的驿路。如果要做出版用的地图，河西、西域段建议对照严耕望《唐代交通图考》和谭其骧《中国历史地图集》第五册逐站核对。</p></div>
</section>`);

const nav = [["zongtu","总图"],["zhanchang","第一部战场"],["benbu","本部之路"],["chuzou","会昌出走（上）"],["shutu","会昌出走（下）"],["changan","长安城与京畿"],["dimingbiao","地名表"]];

const html = `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>《景》地图集</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700&family=Noto+Serif+SC:wght@500;700&display=swap" rel="stylesheet">
<style>
/* VOICE everyday reference: a reader's atlas bound into the back of a historical novel
   IDEA a printed atlas plate, mineral pigments of Dunhuang murals: cinnabar, azurite, ochre
   PICTURE the whole-book map across the first screen, then one plate per route, each with its numbered key
   COLOUR paper white ground, ink, azurite band for the masthead; cinnabar / azurite / ochre for the three parts
   TYPE Noto Serif SC for titles and map lettering, Noto Sans SC for text
   LAYOUT masthead band, map full width, key in columns below; phone: map scrolls sideways, key stacks */
:root{color-scheme:light;--bg:#fbfaf6;--alt:#f3efe4;--ink:#1d1c1a;--mute:#5f5a52;--line:#d9d1c0;--band:#17345c;--p1:#b3261e;--p2:#1f4f9c;--p3:#a86b00}
*{box-sizing:border-box;min-width:0}
html{scroll-padding-top:64px}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 "Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif;overflow-x:clip}
h1,h2,h3{font-family:"Noto Serif SC","Songti SC",serif;line-height:1.2;letter-spacing:-.01em;margin:0;text-wrap:balance}
.band{padding:clamp(28px,4vw,56px) max(4vw,16px)}
.band>*{max-width:1240px;margin-inline:auto}
.alt{background:var(--alt)}
.mast{background:var(--band);color:#fff;padding:clamp(28px,4vw,48px) max(4vw,16px) 0}
.mast>.in{max-width:1240px;margin:0 auto;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:16px 40px;align-items:end}
.mast h1{font-size:clamp(34px,5vw,52px)}
.mast p{margin:10px 0 0;color:#d6e0ee;max-width:60ch}
.parts{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:14px;color:#e8eef6}
.parts span{display:flex;align-items:center;gap:7px;white-space:nowrap}
.parts i{width:12px;height:12px;border-radius:50%;border:2px solid #fff}
nav{position:sticky;top:0;z-index:5;background:var(--band);border-top:1px solid #ffffff26;margin-top:24px}
nav .in{max-width:1240px;margin:0 auto;display:flex;gap:4px;overflow-x:auto;scrollbar-width:none}
nav a{flex:none;color:#fff;text-decoration:none;padding:12px 12px;font-size:15px;border-bottom:3px solid transparent}
nav a:hover,nav a:focus-visible{border-bottom-color:#e2a29d;outline:none}
.head2{display:grid;gap:8px;margin-bottom:18px}
.head2 h2{font-size:clamp(24px,3vw,32px)}
.head2 p{margin:0;color:var(--mute);max-width:72ch}
.head2 em{font-style:normal;font-weight:700;color:var(--ink)}
.mapctl{display:flex;gap:6px;justify-content:flex-end;margin-bottom:6px}
.mapctl button{font:500 15px/1 "Noto Sans SC",sans-serif;min-width:44px;height:36px;padding:0 12px;border:1px solid var(--line);background:#fff;color:var(--ink);border-radius:6px;cursor:pointer}
.mapctl button:hover{background:#f1ece0}
.mapctl button:focus-visible{outline:2px solid var(--band);outline-offset:2px}
.mw{overflow:auto;border:1px solid var(--line);border-radius:6px;background:#cddbe4;--z:1;-webkit-overflow-scrolling:touch}
.mw svg{display:block;width:calc(var(--z)*100%);min-width:calc(var(--z)*var(--minw));height:auto}
.split{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:20px 40px;margin-top:22px;align-items:start}
.cols3{margin-top:18px}
.key{list-style:none;margin:0;padding:0;display:grid;gap:8px;font-size:14.5px;color:var(--mute)}
.cols3 .key{grid-template-columns:repeat(auto-fit,minmax(16em,1fr));gap:10px 28px}
.key li{display:flex;gap:10px;align-items:center}
.sw{width:34px;height:10px;flex:none}
.ev{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(17em,1fr));gap:12px 26px}
.ev li{display:flex;gap:10px;align-items:flex-start;font-size:15px;line-height:1.55}
.bn{flex:none;width:24px;height:24px;border-radius:50%;border:1.5px solid var(--ink);display:grid;place-items:center;font:700 12px/1 "Noto Sans SC",sans-serif;background:#fff;margin-top:1px}
.when{display:block;font-weight:700;font-family:"Noto Serif SC",serif}
.ch{display:block;color:var(--mute);font-size:13.5px}
.inset{margin-top:8px;padding:18px;border:1px solid var(--line);border-radius:8px;background:#fff;display:grid;gap:12px}
.inset h3{font-size:20px}
.inset p{margin:0;color:var(--mute);font-size:15px}
.inset .ev{grid-template-columns:1fr}
.inset.wide{margin-top:28px}
.jj{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:20px;align-items:start}
.citygrid{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:24px;align-items:start}
.citygrid .ev{grid-template-columns:1fr;gap:10px}
.scroll{overflow-x:auto}
table.gz{width:100%;border-collapse:collapse;font-size:15px}
.gz th,.gz td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}
.gz thead th{font-family:"Noto Serif SC",serif;font-size:15px;border-bottom:2px solid var(--ink)}
.gz tr.grp th{background:var(--alt);font-family:"Noto Serif SC",serif;font-size:16px;padding-top:12px}
.gz .nm{font-weight:700;white-space:nowrap}
.gz .pp{white-space:nowrap}
.gz .pp i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:3px;vertical-align:1px}
.gz .pp span{margin-left:4px;color:var(--mute);font-size:13.5px}
.gz .cc{color:var(--mute);font-size:14px}
.notes{margin-top:28px;display:grid;gap:10px;max-width:80ch;margin-inline:0}
.notes h3{font-size:20px}
.notes p{margin:0;color:var(--mute);font-size:15px}
footer{padding:24px max(4vw,16px);color:var(--mute);font-size:13.5px;border-top:1px solid var(--line)}
footer a{color:var(--band)}
footer div{max-width:1240px;margin:0 auto}
@media(max-width:900px){.split,.citygrid,.jj{grid-template-columns:1fr}.mast>.in{grid-template-columns:1fr}}
@media(max-width:600px){.gz{font-size:14px}.stack thead{display:none}.stack tr{display:grid;padding-block:8px;border-bottom:1px solid var(--line)}.stack tr.grp{border:0}.stack td{border:0;padding:2px 0}.gz .cc{font-size:13px}nav a{padding:12px 9px;font-size:14px}}
@media(prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}
${css}
</style></head><body>
<header class="mast"><div class="in"><div><h1>《景》地图集</h1><p>全书 ${Object.keys(P).length} 处地名、三部的主要路线，按正文章节排定。每张图下面的编号对应图上的圆圈。</p></div>
<div class="parts"><span><i style="background:var(--p1)"></i>第一部 755–765</span><span><i style="background:var(--p2)"></i>第二部 765–818</span><span><i style="background:var(--p3)"></i>第三部 821–852</span></div></div>
<nav aria-label="分图导航"><div class="in">${nav.map(([h,t])=>`<a href="#${h}">${t}</a>`).join("")}</div></nav></header>
<main>${sections.join("\n")}</main>
<footer><div>本页是《景》<a href="https://ny83427.github.io/jing/103.html">附录十二　地图</a>的交互版，据正文（2026 年 11 月 27 日版）整理。<a href="https://ny83427.github.io/jing/">回到《景》在线阅读</a>。底图数据：Natural Earth。</div></footer>
<script>
{
  const st = {};
  document.addEventListener("click", e => {
    const b = e.target.closest("button[data-z]"); if(!b) return;
    const w = document.getElementById("w-" + b.dataset.t); if(!w) return;
    let z = st[b.dataset.t] || 1;
    const fx = (w.scrollLeft + w.clientWidth/2) / w.scrollWidth, fy = (w.scrollTop + w.clientHeight/2) / w.scrollHeight;
    if(b.dataset.z === "in") z = Math.min(3, z*1.4); else if(b.dataset.z === "out") z = Math.max(1, z/1.4); else z = 1;
    st[b.dataset.t] = z; w.style.setProperty("--z", z);
    w.scrollLeft = fx*w.scrollWidth - w.clientWidth/2; w.scrollTop = fy*w.scrollHeight - w.clientHeight/2;
  });
}
</script>
</body></html>`;
fs.writeFileSync(process.argv[2] || (__dirname + "/out/景_地图集.html"), html);
console.log((html.length/1024).toFixed(0) + "KB");
