const fs = require("fs");
const d3 = require("d3-geo");
const {line, curveCatmullRom} = require("d3-shape");
const topo = require("topojson-client");
const P = require("./places.js");

const path_ = require("path");
const rd = f => JSON.parse(fs.readFileSync(path_.join(__dirname, f)));
const landTopo = require("world-atlas/land-50m.json");
const LAND = topo.feature(landTopo, landTopo.objects.land);
const RIV = rd("ne/ne_10m_rivers_lake_centerlines.geojson");
const LAKES = rd("ne/ne_10m_lakes.geojson");
const LAKESH = rd("ne/ne_10m_lakes_historic.geojson");
const REG = rd("ne/ne_10m_geography_regions_polys.geojson");

const C = {p1:"#b3261e", p2:"#1f4f9c", p3:"#a86b00", grey:"#6d6a64", enemy:"#4a4a4a"};
const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");

function bbox(t){return t.length;}

function render(M){
  const {W,H} = M;
  const [x0,y0,x1,y1] = M.box;
  const outline = {type:"LineString", coordinates:[]};
  for(let i=0;i<=20;i++) outline.coordinates.push([x0+(x1-x0)*i/20, y0]);
  for(let i=0;i<=20;i++) outline.coordinates.push([x1, y0+(y1-y0)*i/20]);
  for(let i=0;i<=20;i++) outline.coordinates.push([x1-(x1-x0)*i/20, y1]);
  for(let i=0;i<=20;i++) outline.coordinates.push([x0, y1-(y1-y0)*i/20]);
  const mid = (x0+x1)/2;
  const proj = d3.geoConicConformal().parallels(M.par||[y0+(y1-y0)*0.25, y0+(y1-y0)*0.75]).rotate([-mid,0])
    .fitExtent([[M.pad||14, M.pad||14],[W-(M.pad||14), H-(M.pad||14)]], outline);
  proj.clipExtent([[0,0],[W,H]]);
  const path = d3.geoPath(proj).digits(1);
  const out = [];
  const inBox = (f, m=4) => { const [[a,b],[c,d]] = d3.geoBounds(f); return !(c < x0-m || a > x1+m || d < y0-m || b > y1+m); };

  out.push(`<rect class="sea" width="${W}" height="${H}"/>`);
  // graticule
  const g = d3.geoGraticule().step([5,5]).extent([[x0-5,y0-5],[x1+5,y1+5]]);
  out.push(`<path class="grat" d="${path(g())}"/>`);
  out.push(`<path class="land" d="${path(LAND)}"/>`);
  // terrain
  const terr = M.terrain || [];
  for(const f of REG.features){
    const p = f.properties; const t = terr.find(t => t[0] === p.NAME); if(!t) continue;
    const cls = p.FEATURECLA === "Desert" ? "desert" : (p.FEATURECLA === "Basin" ? "basin" : (p.FEATURECLA === "Plateau" ? "plateau" : "mtn"));
    out.push(`<path class="${cls}" d="${path(f)}"/>`);
  }
  // lakes
  const lakeF = [...LAKES.features.filter(f => (f.properties.scalerank??9) <= (M.lakeRank||3)), ...LAKESH.features.filter(f => /Aral|Lop/i.test(f.properties.name||""))];
  for(const f of lakeF){ if(!inBox(f)) continue; const d = path(f); if(d) out.push(`<path class="lake" d="${d}"/>`); }
  // rivers
  const rn = new Set(M.rivers||[]);
  for(const f of RIV.features){
    const nm = f.properties.name; if(!rn.has(nm)) continue; if(!inBox(f)) continue;
    const d = path(f); if(!d) continue;
    const sr = f.properties.scalerank;
    out.push(`<path class="river${sr<=5?" big":""}" d="${d}"/>`);
  }
  // obstacles for labels
  const boxes = [];
  const pt = id => Array.isArray(id) ? proj(id) : proj(P[id].ll);
  const soft = [];
  const overSoft = (b) => soft.some(o => !(b[2]<o[0]||b[0]>o[2]||b[3]<o[1]||b[1]>o[3]));
  const over = (b) => b[0]<2 || b[1]<2 || b[2]>W-2 || b[3]>H-2 || boxes.some(o => !(b[2]<o[0]||b[0]>o[2]||b[3]<o[1]||b[1]>o[3]));
  // region / terrain text (manual)
  const txt = [];
  for(const L of (M.labels||[])){
    const [x,y] = proj([L[1],L[2]]); const fs = L[4]||16; const cls = L[3]||"region";
    const s = L[0]; const sp = cls==="region"? fs*0.35 : fs*0.15;
    const w = s.length*(fs+sp);
    const rot = L[5]||0;
    txt.push(`<text class="${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${fs}" letter-spacing="${sp.toFixed(1)}" text-anchor="middle"${rot?` transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})"`:""}>${esc(s)}</text>`);
    if(!rot) boxes.push([x-w/2-2, y-fs, x+w/2+2, y+4]);
  }
  // routes
  const defs = new Set();
  const rlines = [];
  const lf = line().curve(curveCatmullRom.alpha(0.5));
  for(const R of (M.routes||[])){
    let pts = R.pts.map(pt);
    if(R.off){ const o=R.off; pts = pts.map((q,i)=>{ const a=pts[Math.max(0,i-1)], b=pts[Math.min(pts.length-1,i+1)]; let dx=b[0]-a[0], dy=b[1]-a[1]; const L=Math.hypot(dx,dy)||1; return [q[0]-dy/L*o, q[1]+dx/L*o]; }); }
    const col = R.c; const mid = "a"+col.slice(1);
    defs.add(col);
    for(let i=1;i<pts.length;i++){ const [ax,ay]=pts[i-1],[bx,by]=pts[i]; const n=Math.ceil(Math.hypot(bx-ax,by-ay)/5); for(let k=0;k<=n;k++){ const x=ax+(bx-ax)*k/n, y=ay+(by-ay)*k/n; soft.push([x-1.5,y-1.5,x+1.5,y+1.5]); } }
    rlines.push(`<path class="route" d="${lf(pts)}" stroke="${col}" stroke-width="${R.w||3}"${R.dash?` stroke-dasharray="${R.dash}"`:""}${R.arrow===false?"":` marker-end="url(#${M.id}-${mid})"`} opacity="${R.op||0.9}"/>`);
  }
  const tagOut = [];
  for(const B of (M.badges||[])){
    const [x,y] = pt(B.at); const bx=x+(B.dx||0), by=y+(B.dy||0);
    boxes.push([bx-10,by-10,bx+10,by+10]);
    tagOut.push(`<g class="badge"><circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="9.5"/><text x="${bx.toFixed(1)}" y="${(by+4.3).toFixed(1)}" text-anchor="middle" font-size="12">${B.n}</text></g>`);
  }
  // places
  const ids = M.places;
  for(const id of ids){ const [x,y] = pt(id); boxes.push([x-5,y-5,x+5,y+5]); }
  const ptsOut = [], labOut = [];
  const order = [...ids].sort((a,b)=>P[a].r-P[b].r);
  for(const id of order){
    const p = P[id]; const [x,y] = pt(id);
    const fs = p.r===1?17:(p.r===2?15:13.5);
    const name = (M.rename&&M.rename[id]) || p.n;
    const w = [...name].length*fs*0.98;
    const pc = M.col ? M.col(p) : C["p"+p.p[p.p.length-1]];
    const rr = p.r===1?5.5:(p.r===2?4.5:3.5);
    ptsOut.push(`<circle class="pt" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr}" fill="${pc}"/>`);
    const cand = [[9,fs*0.36,"start"],[-9,fs*0.36,"end"],[0,-9,"middle"],[0,fs+6,"middle"],[8,-7,"start"],[-8,-7,"end"],[8,fs*0.9+4,"start"],[-8,fs*0.9+4,"end"],[16,fs*0.36,"start"],[-16,fs*0.36,"end"],[0,-18,"middle"],[0,fs+15,"middle"]];
    let chosen = null;
    if(M.force && M.force[id]){ const [dx,dy,an]=M.force[id]; const lx=x+dx, ly=y+dy; const bx0 = an==="start"?lx:(an==="end"?lx-w:lx-w/2); chosen=[lx,ly,an,[bx0, ly-fs*0.86, bx0+w, ly+fs*0.2]]; }
    for(const pass of [0,1]) { if(chosen) break; for(const c of cand){
      const [dx,dy,an] = c; const lx = x+dx, ly = y+dy;
      const bx0 = an==="start"?lx:(an==="end"?lx-w:lx-w/2);
      const b = [bx0, ly-fs*0.86, bx0+w, ly+fs*0.2];
      if(!over(b) && (pass===1 || !overSoft(b))){ chosen = [lx,ly,an,b]; break; }
    }}
    if(!chosen){ const c = cand[0]; const bx0 = x+c[0]; chosen = [x+c[0], y+c[1], c[2], [bx0,y-fs,bx0+w,y]]; }
    boxes.push(chosen[3]);
    labOut.push(`<text class="pl r${p.r}" x="${chosen[0].toFixed(1)}" y="${chosen[1].toFixed(1)}" font-size="${fs}" text-anchor="${chosen[2]}">${esc(name)}</text>`);
  }
  // tags (dates etc)
  for(const T of (M.tags||[])){
    const [x,y] = pt(T.at); const fs = 12.5;
    tagOut.push(`<text class="tag" x="${(x+(T.dx||0)).toFixed(1)}" y="${(y+(T.dy||0)).toFixed(1)}" font-size="${fs}" fill="${T.c||"#333"}" text-anchor="${T.an||"start"}">${esc(T.t)}</text>`);
  }
  // scale bar
  const [cx,cy] = [W*0.06, H-24];
  const ll = proj.invert([cx,cy]);
  const kmPerPx = d3.geoDistance(ll, proj.invert([cx+100,cy]))*6371/100;
  const nice = [10,20,25,50,100,200,250,500,1000];
  const km = nice.find(k => k/kmPerPx > 90) || 1000; const px = km/kmPerPx;
  const scale = `<g class="scale"><rect x="${cx-8}" y="${cy-20}" width="${px+60}" height="32" rx="3"/><path d="M${cx} ${cy}h${px.toFixed(1)}M${cx} ${cy-5}v5M${(cx+px).toFixed(1)} ${cy-5}v5"/><text x="${(cx+px+6).toFixed(1)}" y="${cy+4}" font-size="12.5">${km} 公里</text></g>`;

  const mk = [...defs].map(col => `<marker id="${M.id}-a${col.slice(1)}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${col}"/></marker>`).join("");
  return `<svg class="map" id="svg-${M.id}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(M.title)}"><defs>${mk}</defs>${out.join("")}${txt.join("")}${rlines.join("")}${ptsOut.join("")}${labOut.join("")}${tagOut.join("")}${scale}</svg>`;
}
function projFor(M){
  const [x0,y0,x1,y1]=M.box; const outline={type:"LineString",coordinates:[]};
  for(let i=0;i<=20;i++) outline.coordinates.push([x0+(x1-x0)*i/20, y0]);
  for(let i=0;i<=20;i++) outline.coordinates.push([x1, y0+(y1-y0)*i/20]);
  for(let i=0;i<=20;i++) outline.coordinates.push([x1-(x1-x0)*i/20, y1]);
  for(let i=0;i<=20;i++) outline.coordinates.push([x0, y1-(y1-y0)*i/20]);
  return d3.geoConicConformal().parallels(M.par||[y0+(y1-y0)*0.25, y0+(y1-y0)*0.75]).rotate([-(x0+x1)/2,0]).fitExtent([[M.pad||14, M.pad||14],[M.W-(M.pad||14), M.H-(M.pad||14)]], outline);
}
module.exports = {render, C, P, projFor};
