const fs=require("fs");const {render}=require("./render.js");const maps=require("./maps.js");
const O=__dirname+"/out"; fs.mkdirSync(O,{recursive:true});
for(const M of maps){const s=render(M);fs.writeFileSync(`${O}/${M.id}.svg`,s);console.log(M.id,(s.length/1024).toFixed(0)+"KB");}
