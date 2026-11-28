const {C} = require("./render.js");
const SILK_E = ["xizhou","yizhou","yumen","shazhou","ganzhou","liangzhou"]; // 西州→凉州
const T_ALL = [["PAMIRS"],["TIAN SHAN"],["KUNLUN MOUNTAINS"],["QUILIAN MOUNTAINS"],["ALTUN MTS."],["HINDU KUSH"],["KARAKORAM RA."],["ZAGROS MOUNTAINS"],["ELBURZ MTS."],["Kopet Dag Mts ."],["Qinling Mountains"],["Taihang Mts."],["Yin Mts."],["Lüliang Mts."],["ALTAY MOUNTAINS"],["Hangayn Mts."],["HIMALAYAS"],["Paropamisus Ra."],["Borohoro Mts."],["Alataw Mts."],["Tarbagatay Ra."],["Hentiyn Mts."],["TAKLIMAKAN DESERT"],["GOBI DESERT"],["GARAGUM DESERT"],["QIZILQUM DESERT"],["Kavir Desert"],["LUT DESERT"],["SYRIAN DESERT"],["Mu Us Desert"],["CAUCASUS MTS."],["PLATEAU OF TIBET"],["Loess Plateau"],["MONGOLIAN PLATEAU"],["An Nafud Desert"],["Sulaiman Ra."],["Vindhya Range"],["THAR DESERT"]];
const RIV_ALL = ["Huang","Wei","Jing","Fen","Amu  Darya","Syr  Darya","Panj","Pamir","Tarim","Yarkant","Aksu","Konqi","Tigris","Dicle","Euphrates","Al Furat","Firat","Shatt al Arab","Zarafshon","Orhon","Selenga","Herlen","Ertis","Ertix","Chang Jiang","Yangtze","Huai","Indus","Ganges","Xi","Helmand","Naryn","Ideriyn"];

const maps = [];
const P_STEPPE = require("./places.js").steppe;

// 1 总图
maps.push({id:"m1", title:"全书总图", box:[39,21,124,50.5], W:1240, H:600, par:[30,44],
  terrain:T_ALL, rivers:RIV_ALL, lakeRank:4,
  col:p=>({1:C.p1,2:C.p2,3:C.p3})[p.p[0]],
  places:["changan","luoyang","lingzhou","taiyuan","changshan","fanyang","xiangzhou","fengxiang","liangzhou","ganzhou","shazhou","yumen","yizhou","xizhou","beiting","yanqi","qiuci","shule","yutian","shitou","suiye","talas","kangguo","anguo","fuhe","mulu","nishapur","baghdad","ctesiphon","basra","mosul","guangzhou","sizhou","huaixi","chengdu","jingzhou","huizhou","tiande","zhenwu","ordu","kerait","steppe","tongguan"],
  rename:{ctesiphon:"泰西封",baghdad:"巴格达",steppe:"天山北草原",kerait:"克烈部",lingzhou:"灵州",xiangzhou:"相州",shazhou:"沙州",xizhou:"西州",fuhe:"缚喝"},
  force:{ctesiphon:[9,14,"start"],baghdad:[-9,-4,"end"],changan:[-9,16,"end"],luoyang:[9,6,"start"],yizhou:[9,14,"start"],beiting:[0,-10,"middle"],yanqi:[0,16,"middle"],steppe:[-9,-4,"end"]},
  routes:[
    {pts:["lingzhou","liangzhou","ganzhou","shazhou","yumen","yizhou","xizhou","yanqi","qiuci","shule","shitou","fuhe","mulu","nishapur",[52.5,35.6],[48.3,34.4],"ctesiphon"], c:C.p1, w:2.4, off:-3},
    {pts:["lingzhou",[109,40.3],"yunzhong","taiyuan","jingxing","changshan"], c:C.p1, w:2.4},
    {pts:["fengxiang","changan","luoyang"], c:C.p1, w:2.4},
    {pts:["mulu","fuhe","shitou","shule","qiuci","yanqi",...SILK_E,"changan"], c:C.p2, w:2, dash:"6 4", off:3},
    {pts:["changan",[108.2,35.2],"jingzhou","huizhou","liangzhou","ganzhou","shazhou","yumen","yizhou","xizhou","yanqi","qiuci","shule","shitou","fuhe","mulu","nishapur",[52.5,35.6],[48.3,34.4],"baghdad"], c:C.p3, w:2.6, off:7},
    {pts:["xizhou",[89.2,43.6],"steppe"], c:C.p3, w:2.6},
    {pts:["changan",[112.1,31.6],[113.9,27.6],"guangzhou",[111.8,18.6],[109.7,12.6],[106.3,8.6],[103.9,2.6],[100.5,4.6],[97.5,6.4],[91,6.6],[82.4,5.6]], c:C.p3, w:2, dash:"2 5", arrow:true},
  ],
  labels:[["大 食",50.5,31.6,"region",22],["吐 蕃",88,33.6,"region",22],["唐",106.5,31.6,"region",26],["回纥（回鹘）",101.5,45.4,"region",17],["吐火罗",66.4,35.3,"region",14],["呼罗珊",59.5,34.7,"region",14],["粟 特",65.6,41.4,"region",14],["河 西",99.6,40.3,"region",13],
    ["葱 岭",73.8,38.8,"terr",14],["天 山",83.5,43.0,"terr",14],["昆 仑 山",85.5,36.3,"terr",13],["塔克拉玛干",82.8,39.0,"terr",13],["大 漠",104.5,43.2,"terr",14],["莫贺延碛",94.0,42.1,"terr",12],["兴都库什",70.9,35.2,"terr",12,-18],
    ["里 海",51,41.6,"water",15],["咸 海",59.6,45.1,"water",13],["波斯湾",51.8,27.0,"water",13],["黄 河",109.4,41.0,"water",13],["长 江",111.8,30.2,"water",12],["南 海",116.5,21.8,"water",13],["底格里斯河",43.2,37.6,"water",11,0]],
});

// 2 第一部战场
maps.push({id:"m2", title:"第一部 安史之乱战场", box:[103.6,33.4,117.4,41.0], W:1100, H:700,
  terrain:[["Qinling Mountains"],["Taihang Mts."],["Lüliang Mts."],["Yin Mts."],["GOBI DESERT"]], rivers:["Huang","Wei","Jing","Fen","Huai"], lakeRank:9,
  col:()=>C.p1,
  places:["changan","luoyang","lingzhou","mingsha","yunzhong","taiyuan","fenzhou","jingxing","changshan","jiumen","jiashan","boling","raoyang","zhaojun","fanyang","tongguan","shanzhou","heyang","hezhong","xiangzhou","weizhou","fengxiang","fengtian","binzhou","xiangjisi"],
  force:{xiangjisi:[0,18,"middle"],changan:[9,6,"start"],fengtian:[-8,-6,"end"]},
  routes:[
    {pts:["fanyang",[115.4,39.0],"boling",[114.6,37.6],"xiangzhou",[114.6,35.3],[113.5,34.85],"luoyang","shanzhou","tongguan","changan"], c:C.enemy, w:2.2, dash:"7 5", op:.75},
    {pts:["lingzhou",[106.9,39.2],[108.6,40.3],[110.6,40.3],"yunzhong","taiyuan","jingxing","changshan","jiumen","boling","jiashan"], c:C.p1, w:3},
    {pts:["taiyuan",[109.8,38.5],"lingzhou"], c:C.p1, w:2.2, dash:"6 4"},
    {pts:["lingzhou",[106.6,36.4],[107.0,35.2],"fengxiang"], c:C.p1, w:3},
        {pts:["fengxiang",[108.2,34.22],"xiangjisi","changan","shanzhou","luoyang"], c:C.p1, w:3.4},
    {pts:["luoyang","heyang","xiangzhou"], c:C.p1, w:2.2, dash:"6 4"},
    {pts:["mingsha",[106.5,36.0],"binzhou","fengtian"], c:C.enemy, w:2, dash:"7 5", op:.75},
  ],
  badges:[{at:"lingzhou",n:1,dx:-16,dy:-14},{at:"fanyang",n:2,dx:16,dy:-14},{at:"jingxing",n:3,dx:-6,dy:22},{at:"jiashan",n:4,dx:18,dy:-10},{at:"tongguan",n:5,dx:0,dy:22},{at:"fengxiang",n:6,dx:-4,dy:-22},{at:"changan",n:7,dx:4,dy:-24},{at:"luoyang",n:8,dx:0,dy:24},{at:"xiangzhou",n:9,dx:18,dy:-12},{at:"mingsha",n:10,dx:-18,dy:-12}],
  tags:[{at:[115.6,38.95],t:"安禄山叛军南下",an:"start",c:"#4a4a4a",dx:6},{at:[106.6,36.7],t:"765 年吐蕃、回纥入寇",an:"start",c:"#4a4a4a",dx:-2}],
  labels:[["朔 方",106.6,39.4,"region",16],["河 东",111.9,36.4,"region",16],["河 北",116.1,37.3,"region",16],["关 中",107.6,34.95,"region",14],["河 南",114.6,34.0,"region",14],["回 纥",107.8,40.9,"region",14],
    ["太 行 山",113.75,36.9,"terr",13,-62],["吕 梁 山",111.15,38.3,"terr",13,-68],["秦 岭",109.6,33.75,"terr",13],["贺兰山",105.85,38.75,"terr",12,-72],["陇 山",106.3,35.25,"terr",12,-78],["阴 山",110.2,41.0,"terr",12],
    ["黄 河",110.5,37.5,"water",13,90],["渭 水",107.75,34.2,"water",11],["汾 水",111.9,36.0,"water",11,-60],["黄 河",113.4,35.25,"water",12]],
});

// 3 长安与本部之间（陆路）
const WEST=[[52.5,35.6],[48.3,34.4]];
maps.push({id:"m3", title:"长安与本部之间", box:[40.5,29.5,111.5,46], W:1240, H:560, par:[33,43],
  terrain:T_ALL, rivers:RIV_ALL, lakeRank:4,
  col:p=>({1:C.p1,2:C.p2,3:C.p3})[p.p[0]],
  places:["changan","lingzhou","fengxiang","liangzhou","ganzhou","shazhou","yumen","yizhou","xizhou","yanqi","qiuci","shule","shitou","suiye","talas","kangguo","fuhe","mulu","nishapur","ctesiphon","baghdad","kufa","basra","mosul","beiting"],
  rename:{ctesiphon:"泰西封（本部）",baghdad:"巴格达",shazhou:"沙州",xizhou:"西州",lingzhou:"灵州",fuhe:"缚喝"},
  force:{ctesiphon:[10,18,"start"],baghdad:[-9,-4,"end"],changan:[9,14,"start"],kufa:[-9,5,"end"],yizhou:[9,-6,"start"],xizhou:[0,-12,"middle"],lingzhou:[9,-6,"start"],mulu:[0,18,"middle"]},
  routes:[
    {pts:["ctesiphon",...[...WEST].reverse(),"nishapur","mulu","fuhe","shitou","shule","qiuci","yanqi","xizhou","yizhou","yumen","shazhou","ganzhou","liangzhou",[104.6,35.6],"fengxiang","changan"], c:"#4b3d30", w:3.4, arrow:false},
    {pts:["liangzhou",[104.6,37.6],"lingzhou"], c:"#4b3d30", w:3.4, arrow:false},
  ],
  badges:[{at:"fuhe",n:1,dx:18,dy:20},{at:"lingzhou",n:2,dx:18,dy:14},{at:"ctesiphon",n:3,dx:24,dy:-14},{at:"fuhe",n:4,dx:-20,dy:-16},{at:"xizhou",n:5,dx:2,dy:24},{at:"ctesiphon",n:6,dx:132,dy:13},{at:"changan",n:7,dx:-6,dy:-22},{at:"mulu",n:8,dx:20,dy:-18}],
  labels:[["大 食",50.5,31.4,"region",22],["吐 蕃",88,33.6,"region",22],["唐",106.5,31.8,"region",24],["吐火罗",66.6,35.3,"region",14],["呼罗珊",59.5,34.5,"region",14],["粟 特",65.6,41.4,"region",14],["河 西",99.6,40.4,"region",13],
    ["葱 岭",73.6,38.9,"terr",14],["天 山",83.5,43.1,"terr",14],["塔克拉玛干",82.8,39.0,"terr",13],["莫贺延碛",94.0,41.9,"terr",12],["大 漠",104.5,42.8,"terr",14],["兴都库什",70.6,35.0,"terr",12,-18],
    ["里 海",51,41.6,"water",15],["咸 海",59.6,45.1,"water",13],["波斯湾",50.6,29.0,"water",13],["阿姆河",63.2,39.6,"water",12,-38],["黄 河",105.6,40.3,"water",12]],
});

// 3b 海道
maps.push({id:"m3b", title:"海道", box:[42,0,117,34.5], W:900, H:470, par:[8,28],
  terrain:[], rivers:["Huang","Chang Jiang","Yangtze","Xi","Indus","Ganges","Tigris","Dicle","Euphrates","Al Furat","Shatt al Arab"], lakeRank:2,
  col:()=>C.p3,
  places:["changan","guangzhou","shizi","basra","baghdad"],
  rename:{baghdad:"巴格达（本部，780 年后）"},
  force:{baghdad:[9,-6,"start"],basra:[-9,10,"end"]},
  routes:[
    {pts:["changan",[112.1,31.6],[113.9,27.6],"guangzhou",[111.8,18.6],[109.7,12.6],[106.3,8.6],[104.6,1.6],[103.2,1.5],[101.3,2.6],[99.7,3.9],[97.8,5.6],[94.6,6.3],[88,6.2],[82.6,5.6],"shizi",[77.6,7.2],[75.0,11.2],[72.7,17.4],[68.6,21.4],[66.2,24.3],[61.0,25.0],[57.4,25.4],[56.5,26.5],[53.5,26.9],[50.4,28.4],[48.9,29.6],"basra"], c:C.p3, w:2.6, dash:"2 5"},
    {pts:["basra",[46.6,31.2],"baghdad"], c:C.p3, w:1.6, dash:"2 5", op:.6},
  ],
  badges:[{at:"guangzhou",n:1,dx:18,dy:10},{at:"basra",n:2,dx:18,dy:12},{at:"shizi",n:3,dx:16,dy:14}],
  labels:[["唐",105.5,28.5,"region",22],["天 竺",78.5,21.0,"region",18],["大 食",45.5,25,"region",18],["阿拉伯海",63,14,"water",15],["孟加拉湾",89,14,"water",14],["南 海",114,13,"water",15],["印 度 洋",77,2.5,"water",15]],
});

// 4a 会昌出走（上）
maps.push({id:"m4a", title:"会昌出走（上）", box:[91.6,33.7,112.4,44.2], W:1200, H:620, par:[36,42],
  terrain:[["QUILIAN MOUNTAINS"],["ALTUN MTS."],["GOBI DESERT"],["Qinling Mountains"],["TIAN SHAN"],["Yin Mts."],["KUNLUN MOUNTAINS"],["Lüliang Mts."]], rivers:RIV_ALL, lakeRank:9,
  col:p=>C.p3,
  places:["changan","binzhou","jingzhou","yuanzhou","huizhou","liangzhou","ganzhou","shanzhou2","shazhou","mogao","yangguan","yumen","yizhou","xizhou","lingzhou","tiande","zhenwu","fengxiang","beiting"],
  rename:{shazhou:"沙州",lingzhou:"灵州",xizhou:"西州"},
  force:{mogao:[8,12,"start"],shazhou:[-9,-4,"end"],yangguan:[-8,10,"end"],changan:[9,12,"start"],binzhou:[9,-5,"start"]},
  routes:[
    {pts:[[106.5,44.2],[107.6,42.6],"tiande"], c:C.enemy, w:2, dash:"7 5", op:.7},
    {pts:["changan",[108.4,34.7],"binzhou","jingzhou","yuanzhou","huizhou","liangzhou","ganzhou",[98.5,39.75],[96.0,40.3],"shazhou","yumen",[94.6,41.6],"yizhou","xizhou"], c:C.p3, w:3.6},
  ],
  tags:[{at:[106.9,43.4],t:"回鹘南下（840–843）",an:"start",c:"#5b5852",dx:8}],
  badges:[{at:"changan",n:1,dx:-20,dy:12},{at:"jingzhou",n:2,dx:-22,dy:-10},{at:"huizhou",n:3,dx:-4,dy:-22},{at:"liangzhou",n:4,dx:-14,dy:20},{at:"shazhou",n:5,dx:-4,dy:24},{at:"yumen",n:6,dx:16,dy:-16},{at:"yizhou",n:7,dx:-22,dy:-14},{at:"xizhou",n:8,dx:-20,dy:20}],
  labels:[["吐蕃治下的河西陇右（781–848）",100.2,35.2,"region",14],["唐",109.3,35.6,"region",24],["回 鹘",101.5,43.4,"region",16],["吐 蕃",95.0,35.6,"region",18],
    ["祁 连 山",98.6,38.1,"terr",14,-25],["莫贺延碛",93.8,41.4,"terr",14],["大 漠",104.0,41.6,"terr",15],["天 山",90.8,43.2,"terr",13],["六盘山（陇山）",105.85,35.6,"terr",12,-75],["贺兰山",105.9,38.8,"terr",12,-72],
    ["黄 河",103.4,36.15,"water",13],["青 海",100.2,36.6,"water",12],["渭 水",107.9,34.38,"water",11]],
});

// 4b 会昌出走（下）
maps.push({id:"m4b", title:"会昌出走（下）", box:[41,30.5,100,49.5], W:1240, H:600, par:[34,46],
  terrain:T_ALL, rivers:RIV_ALL, lakeRank:4,
  col:p=>C.p3,
  places:["xizhou","yizhou","beiting","yanqi","qiuci","shule","shitou","fuhe","mulu","nishapur","baghdad","samarra","mosul","basra","kangguo","anguo","steppe"],
  rename:{xizhou:"西州",fuhe:"缚喝",steppe:"天山北草原（示意）",ctesiphon:"泰西封"},
  col:p=>p===P_STEPPE?C.p2:C.p3,
  force:{samarra:[-8,-6,"end"],baghdad:[-9,8,"end"],mosul:[-8,-4,"end"],steppe:[-9,5,"end"]},
  routes:[
    {pts:[[99.9,46.6],[95.5,45.6],[92.0,44.8],"beiting"], c:C.enemy, w:2, dash:"7 5", op:.7},
    {pts:["xizhou","yanqi","qiuci",[79.3,41.0],"shule","shitou",[72.6,37.0],[69.4,37.1],"fuhe","mulu","nishapur",...WEST,"baghdad","samarra"], c:C.p3, w:3.4},
    {pts:["baghdad",...[...WEST].reverse(),"nishapur","mulu","fuhe"], c:C.p3, w:2.2, dash:"6 4", off:8},
    {pts:["xizhou",[89.1,43.7],"steppe"], c:C.p2, w:3.4},
    {pts:["steppe",[94,46.6],[99.6,47.4]], c:C.grey, w:2, dash:"2 5"},
  ],
  badges:[{at:"xizhou",n:1,dx:-4,dy:22},{at:"shitou",n:2,dx:-20,dy:16},{at:"fuhe",n:3,dx:2,dy:24},{at:"mulu",n:4,dx:18,dy:-20},{at:"samarra",n:5,dx:24,dy:-8},{at:"nishapur",n:6,dx:0,dy:22},{at:"fuhe",n:7,dx:-24,dy:-14},{at:"steppe",n:8,dx:-14,dy:-20}],
  tags:[{at:[99.5,47.95],t:"往克烈部（尾声，约 1007 年）→",an:"end",c:"#5b5852",dy:0},{at:[95.6,45.0],t:"回鹘西迁（840）",an:"start",c:"#5b5852",dy:14}],
  labels:[["大 食",48.5,31.6,"region",20],["吐 蕃",86,34.6,"region",20],["回鹘余部",95.5,47.6,"region",14],["吐火罗",64.6,35.2,"region",13],["呼罗珊",58.0,34.4,"region",13],["粟 特",65.6,41.4,"region",13],
    ["葱 岭",73.6,38.9,"terr",14],["天 山",83.5,43.0,"terr",14],["塔克拉玛干",82.8,39.0,"terr",13],["兴都库什",70.6,35.0,"terr",12,-18],
    ["里 海",51,41.6,"water",15],["咸 海",59.6,45.1,"water",13],["阿姆河",63.2,39.6,"water",12,-38],["波斯湾",50.4,29.2,"water",12]],
});

// 5 京畿
maps.push({id:"m5", title:"京畿", box:[107.15,33.9,109.3,35.42], W:640, H:520, pad:10, par:[34,35],
  terrain:[], rivers:["Huang","Wei","Jing"], lakeRank:9,
  col:p=>p.p.includes(1)?C.p1:C.p3,
  places:["changan","xiangjisi","qingqu","fengxiang","wugong","fengtian","binzhou","jingyang","jingzhou","zhouzhi"],
  force:{changan:[9,5,"start"],xiangjisi:[9,14,"start"],qingqu:[-8,-4,"end"]},
  routes:[
    {pts:["fengxiang",[107.75,34.38],"wugong",[108.55,34.17],"xiangjisi","changan"], c:C.p1, w:3},
    {pts:["fengxiang",[108.0,34.42],"qingqu"], c:C.p1, w:2, dash:"5 4", off:-6},
    {pts:["changan",[108.71,34.36],[108.42,34.66],"binzhou","jingzhou"], c:C.p3, w:3},
  ],
  badges:[{at:"qingqu",n:1,dx:-22,dy:16},{at:"xiangjisi",n:2,dx:-20,dy:10},{at:"jingyang",n:3,dx:18,dy:-14},{at:"changan",n:4,dx:20,dy:-16},{at:"jingzhou",n:5,dx:18,dy:12}],
  labels:[["秦 岭",108.3,33.98,"terr",14],["终南山",108.95,34.0,"terr",11],["渭 水",107.95,34.36,"water",12],["泾 水",108.55,34.86,"water",11,-50],["陇 山 方 向",107.3,35.15,"terr",11]],
});
module.exports = maps;
