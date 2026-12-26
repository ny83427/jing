const fs=require("fs"),P=require("./places.js");
const dir=require("path").join(__dirname,"../../正文/")+"/";
const files=fs.readdirSync(dir).filter(f=>/^(0[0-8]\d|090)-/.test(f)).sort();
const txt=files.map(f=>[parseInt(f.slice(0,3)),fs.readFileSync(dir+f,"utf8")]);
const out={};
for(const [id,p] of Object.entries(P)){const ch=[];for(const [n,t] of txt){ if(p.q.some(q=>t.includes(q))) ch.push(n);} out[id]=ch;}
fs.writeFileSync(__dirname+"/chap.json",JSON.stringify(out));
for(const [k,v] of Object.entries(out)) if(!v.length) console.log("none",k);
console.log(Object.keys(out).length);
