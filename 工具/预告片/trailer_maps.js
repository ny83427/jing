const fs=require("fs"); const path=require("path").join(__dirname,"..","地图")+"/";
const {render,projFor,P}=require(path+"render.js");
const T_ALL=[["PAMIRS"],["TIAN SHAN"],["KUNLUN MOUNTAINS"],["QUILIAN MOUNTAINS"],["ALTUN MTS."],["HINDU KUSH"],["KARAKORAM RA."],["ZAGROS MOUNTAINS"],["ELBURZ MTS."],["Kopet Dag Mts ."],["Qinling Mountains"],["Taihang Mts."],["Yin Mts."],["Lüliang Mts."],["ALTAY MOUNTAINS"],["Hangayn Mts."],["HIMALAYAS"],["Paropamisus Ra."],["Borohoro Mts."],["Alataw Mts."],["Tarbagatay Ra."],["TAKLIMAKAN DESERT"],["GOBI DESERT"],["GARAGUM DESERT"],["QIZILQUM DESERT"],["Kavir Desert"],["LUT DESERT"],["SYRIAN DESERT"],["PLATEAU OF TIBET"]];
const RIV=["Huang","Wei","Fen","Amu  Darya","Syr  Darya","Panj","Tarim","Yarkant","Aksu","Tigris","Dicle","Euphrates","Al Furat","Firat","Shatt al Arab","Zarafshon","Orhon","Selenga","Chang Jiang","Yangtze","Ertis","Ertix"];
const WEST=[[52.5,35.6],[48.3,34.4]];
const A={id:"tA",title:"overview",box:[40,25.5,120,50],W:1920,H:820,par:[30,44],terrain:T_ALL,rivers:RIV,lakeRank:4,col:()=>"#e9dfc9",
 places:["changan","lingzhou","liangzhou","shazhou","xizhou","qiuci","shule","shitou","fuhe","mulu","nishapur","ctesiphon","baghdad","luoyang","steppe"],
 rename:{ctesiphon:"泰西封",baghdad:"巴格达",steppe:"草原",lingzhou:"灵州",shazhou:"沙州",xizhou:"西州",fuhe:"缚喝"},
 force:{ctesiphon:[10,18,"start"],baghdad:[-10,-6,"end"],changan:[10,16,"start"],luoyang:[10,-2,"start"],steppe:[0,-12,"middle"]},
 routes:[], labels:[["大 食",50.5,31.2,"region",24],["吐 蕃",88,33.4,"region",26],["唐",107,31.0,"region",30],["回 鹘",101,45.6,"region",20],["吐火罗",66.4,35.0,"region",15],["河 西",99.6,40.5,"region",15],["葱 岭",73.8,38.9,"terr",15],["天 山",83.5,43.1,"terr",15],["塔克拉玛干",82.8,39.0,"terr",14],["里 海",51,41.6,"water",17],["黄 河",109.4,40.9,"water",14]]};
const B={id:"tB",title:"east",box:[104.2,33.5,117.6,41.2],W:1920,H:820,col:()=>"#e9dfc9",terrain:[["Qinling Mountains"],["Taihang Mts."],["Lüliang Mts."],["Yin Mts."]],rivers:["Huang","Wei","Fen","Jing"],lakeRank:9,
 places:["changan","luoyang","lingzhou","yunzhong","taiyuan","jingxing","changshan","fanyang","tongguan","fengxiang","xiangjisi","xiangzhou"],
 rename:{lingzhou:"灵州",xiangzhou:"相州"}, force:{xiangjisi:[0,22,"middle"],changan:[11,6,"start"]}, routes:[],
 labels:[["朔 方",106.6,39.4,"region",20],["河 东",111.9,36.5,"region",20],["河 北",116.0,37.4,"region",20],["关 中",108.0,34.9,"region",17],["黄 河",110.5,37.6,"water",15,90],["太 行 山",113.75,36.9,"terr",15,-62]]};
const routes={
 A_road:["changan",[106,34.9],"liangzhou","shazhou","xizhou","qiuci","shule","shitou","fuhe","mulu","nishapur",...WEST,"ctesiphon"],
 A_jj:["lingzhou",[104.6,37.6],"liangzhou","shazhou","xizhou","qiuci","shule","shitou","fuhe","mulu","nishapur",...WEST,"ctesiphon"],
 A_exile:["changan",[107.35,35.33],[104.68,36.56],"liangzhou","shazhou","xizhou"],
 A_west:["xizhou","qiuci","shule","shitou","fuhe","mulu","nishapur",...WEST,"baghdad"],
 A_north:["xizhou",[89.1,43.7],"steppe"],
 B_war:["lingzhou",[106.9,39.2],[108.6,40.3],[110.6,40.3],"yunzhong","taiyuan","jingxing","changshan"],
 B_back:["changshan","jingxing","taiyuan",[109.8,38.5],"lingzhou",[106.6,36.4],[107.0,35.2],"fengxiang",[108.2,34.22],"xiangjisi","changan"],
 B_enemy:["fanyang",[115.4,39.0],[114.6,37.6],"xiangzhou",[114.6,35.3],[113.5,34.85],"luoyang","tongguan","changan"],
};
const out={};
for(const M of [A,B]){
  fs.writeFileSync(`${__dirname}/素材/${M.id}.svg`, render(M));
  const pr=projFor(M); out[M.id]={W:M.W,H:M.H,pts:{}};
  for(const id of M.places) out[M.id].pts[id]=pr(P[id].ll);
}
const prA=projFor(A), prB=projFor(B);
const pp=(pr,a)=>a.map(x=>Array.isArray(x)?pr(x):pr(P[x].ll));
out.routes={};
for(const [k,v] of Object.entries(routes)) out.routes[k]=pp(k[0]==="A"?prA:prB, v);
fs.writeFileSync(__dirname+"/素材/geo.json",JSON.stringify(out));
console.log("ok");
