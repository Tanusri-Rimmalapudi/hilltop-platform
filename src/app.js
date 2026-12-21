/* HillTOP District — Market Intelligence & Development Strategy Platform, v1 prototype. */
(function(){
"use strict";
const B = window.HT_BASE, SRC = window.HT_SOURCES;
const KEY = "hilltop_platform_v1";
const SF_PER_AC = 43560;
/* Paste your Google OAuth Client ID here so Google sign-in is on for every visitor (ends in .apps.googleusercontent.com). */
const GOOGLE_CLIENT_ID = "844911126151-8r2fo03b8k564gdf54bsio5106kd0pcm.apps.googleusercontent.com";
/* Sign-in is off (Dec 21 2026, Legacy asked for no authentication). Set to false to bring the sign-in screen back. */
const OPEN_ACCESS = true;
const OPEN_USER = {email:"Open access (no sign-in)", role:"admin"};
const ROLES = {
  admin:{label:"Administrator"}, analyst:{label:"Analyst / Editor"}, consultant:{label:"Consultant"},
  partner:{label:"Viewer — Partner/Investor"}, city:{label:"Viewer — City"}
};
const CAN = {
  publish: r => r==="admin",
  users: r => r==="admin",
  edit: r => r==="admin"||r==="analyst",
  upload: r => r==="admin"||r==="analyst"||r==="consultant",
  pricing: r => r!=="city",
  export: (r,s) => r==="partner" ? s.settings.partnerExport : true,
  comment: r => r!=="city"
};
const STATUS_CLASS = {
  "VERIFIED PROJECT FACT":"ok","CURRENT OWNERSHIP INPUT":"own","CONSULTANT INPUT":"cons","ESRI / ARCGIS DATA":"cons",
  "OWNERSHIP ASSUMPTION":"own","MARKET ASSUMPTION":"mkt","CALCULATED":"calc","REQUIRES VALIDATION":"warn","HISTORICAL / SUPERSEDED":"old","TEST DATA":"warn"
};
const STATUSES = Object.keys(STATUS_CLASS);

/* ---------- state ---------- */
function fresh(){
  return {
    users:[], audit:[], revisions:[], comments:[], docs:[], gis:[], scenarioVersions:[],
    assumptions: B.assumptions.map(a=>({id:a[0],label:a[1],value:a[2],unit:a[3],source_doc:a[4],model:a[5],as_of:a[6],status:a[7],owner:a[8]})),
    imports:{ProgramLine:[],MarketMetric:[],Competitor:[],Parcel:[],Assumption:[],Deliverable:[]},
    settings:{partnerExport:true,threshold:0.10,timeoutMin:30,googleClientId:""},
    published:{scenario:"Base",at:null,by:null},
    draft:{scenario:"Base",brokerage:0.035,closing:0.0075,transfer:0.0011,target:"42",strategy:"balanced"},
    session:null
  };
}
let S;
try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY)||"null")||{}); } catch(e){ S = fresh(); }
/* Add any baseline figures that are newer than the saved data (e.g. the Dec 19 Drive download), without touching edited ones. */
function migrate(){
  const have = new Set((S.assumptions||[]).map(a=>a.id));
  if(!S._rev20261221){ ["A-003","A-070","A-071"].forEach(id=>{ const b=B.assumptions.find(x=>x[0]===id), s=(S.assumptions||[]).find(x=>x.id===id); if(b&&s){ s.label=b[1]; s.status=b[7]; } }); S._rev20261221=true; }
  B.assumptions.forEach(a=>{ if(!have.has(a[0])) S.assumptions.push({id:a[0],label:a[1],value:a[2],unit:a[3],source_doc:a[4],model:a[5],as_of:a[6],status:a[7],owner:a[8]}); });
}
migrate();
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }
function log(action, detail){
  S.audit.unshift({at:new Date().toISOString(), user:S.session?S.session.email:"(anonymous)", action, detail:detail||""});
  if(S.audit.length>2000) S.audit.length=2000;
  save();
}
const role = () => S.session ? S.session.role : null;

/* ---------- helpers ---------- */
const $ = (s,el=document)=>el.querySelector(s);
const esc = v => String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const n0 = v => Number(v).toLocaleString("en-US",{maximumFractionDigits:0});
const n1 = v => Number(v).toLocaleString("en-US",{minimumFractionDigits:1,maximumFractionDigits:1});
const n2 = v => Number(v).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const usd = v => "$"+n0(v);
const usdM = v => "$"+n2(v/1e6)+"M";
const pct = v => (v*100).toLocaleString("en-US",{maximumFractionDigits:2})+"%";
const A = id => S.assumptions.find(a=>a.id===id);
const av = id => { const a=A(id); return a?Number(a.value):NaN; };
function tag(ids, extra){
  const list = [].concat(ids).filter(Boolean);
  return `<span class="tags">${list.map(id=>{const a=A(id); return a?`<a class="tag ${STATUS_CLASS[a.status]||""}" href="#assumptions/${id}" title="${esc(a.label)} — ${esc(SRC[a.source_doc]||a.source_doc)}">${esc(id)} · ${esc(a.status)}</a>`:""}).join("")}${extra?`<span class="tag src">${esc(extra)}</span>`:""}</span>`;
}
function stag(status){ return `<span class="tag ${STATUS_CLASS[status]||""}">${esc(status)}</span>`; }
function table(cols, rows, opts={}){
  const id = opts.id||("t"+Math.random().toString(36).slice(2,8));
  const exp = opts.export!==false && CAN.export(role(),S) ? `<button class="btn sm ghost" data-csv="${id}">Export CSV</button>` : "";
  return `<div class="tbl-wrap">${opts.title?`<div class="tbl-head"><h3>${esc(opts.title)}</h3>${exp}</div>`:(exp?`<div class="tbl-head"><span></span>${exp}</div>`:"")}
  <table id="${id}" class="${opts.cls||""}"><thead><tr>${cols.map(c=>`<th class="${c.num?"num":""}">${esc(c.h)}</th>`).join("")}</tr></thead>
  <tbody>${rows.map(r=>`<tr class="${r._cls||""}">${cols.map(c=>`<td class="${c.num?"num":""}">${c.raw? r[c.k] : esc(r[c.k])}</td>`).join("")}</tr>`).join("")}</tbody>
  ${opts.foot?`<tfoot><tr>${cols.map(c=>`<td class="${c.num?"num":""}">${opts.foot[c.k]!=null?opts.foot[c.k]:""}</td>`).join("")}</tr></tfoot>`:""}</table></div>`;
}
function bars(items, opts={}){
  // horizontal bar chart in SVG; items: [{label,value,color?,note?}]
  if(!items.length) return `<div class="empty">No data to chart.</div>`;
  const max = Math.max(...items.map(i=>Math.abs(i.value)),1);
  const rowH=26, lw=opts.labelW||230, W=680, bw=W-lw-90;
  const h = items.length*rowH+8;
  return `<svg class="chart" viewBox="0 0 ${W} ${h}" style="max-width:${W}px" role="img" aria-label="${esc(opts.title||"bar chart")}">
  ${items.map((it,i)=>{const w=Math.max(1,Math.abs(it.value)/max*bw), y=i*rowH+4;
    return `<text x="${lw-8}" y="${y+16}" text-anchor="end" class="cl">${esc(String(it.label).length>34?String(it.label).slice(0,33)+"…":it.label)}</text>
    <rect x="${lw}" y="${y+3}" width="${w}" height="${rowH-9}" rx="3" fill="${it.color||"var(--accent)"}"><title>${esc(it.label)}: ${esc(opts.fmt?opts.fmt(it.value):it.value)}</title></rect>
    <text x="${lw+w+6}" y="${y+16}" class="cv">${esc(opts.fmt?opts.fmt(it.value):it.value)}</text>`}).join("")}
  ${opts.ref!=null?`<line x1="${lw+opts.ref/max*bw}" x2="${lw+opts.ref/max*bw}" y1="0" y2="${h}" class="ref"/><text x="${lw+opts.ref/max*bw+4}" y="${h-4}" class="cl">${esc(opts.refLabel||"")}</text>`:""}
  </svg>`;
}
function kpi(label, value, desc, ids, extra){
  return `<div class="kpi"><div class="kpi-l">${esc(label)}</div><div class="kpi-v">${value}</div>${desc?`<div class="kpi-d">${desc}</div>`:""}${tag(ids, extra)}</div>`;
}
function toast(msg, bad){ const t=$("#toast"); t.textContent=msg; t.className="show"+(bad?" bad":""); clearTimeout(toast.t); toast.t=setTimeout(()=>t.className="",3200); }

const FRAMED = (()=>{ try{ return window.self!==window.top; }catch(e){ return true; } })();
function modal(html, onOk, okLabel){
  document.querySelectorAll(".modal").forEach(x=>x.remove()); const m=document.createElement("div"); m.className="modal";
  m.innerHTML=`<div class="mbox">${html}<div class="mbtns"><button class="btn ghost" data-x>Cancel</button>${onOk?`<button class="btn" data-ok>${okLabel||"OK"}</button>`:""}</div></div>`;
  document.body.appendChild(m); const close=()=>m.remove();
  m.querySelector("[data-x]").onclick=close; m.onclick=e=>{ if(e.target===m) close(); };
  const ok=m.querySelector("[data-ok]"); if(ok) ok.onclick=()=>{ if(onOk(m)!==false) close(); };
  const f=m.querySelector("input,textarea"); if(f) setTimeout(()=>f.focus(),30);
  return m;
}
function ask(label, cb, def){ modal(`<label class="mlab">${esc(label)}<input class="minp" value="${esc(def||"")}"></label>`, m=>cb(m.querySelector(".minp").value.trim())); }
function askConfirm(label, cb){ modal(`<p>${esc(label)}</p>`, ()=>cb(), "Yes, continue"); }
function download(name, text, type){
  if(FRAMED){ const m=modal(`<h3>${esc(name)}</h3><p class="fine">Downloads are blocked inside this page viewer. Copy the contents below and paste them into a file or spreadsheet.</p><textarea class="mta" readonly>${esc(text)}</textarea>`, m=>{ const t=m.querySelector("textarea"); (navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).then(()=>toast("Copied")).catch(()=>{ t.select(); toast("Press Ctrl/Cmd+C to copy"); }); return false; }, "Copy"); return; }
  const b=new Blob([text],{type:type||"text/csv"}); const u=URL.createObjectURL(b); const a=document.createElement("a"); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),1000); }

function toCSV(rows){ return rows.map(r=>r.map(c=>{const s=String(c==null?"":c); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;}).join(",")).join("\n"); }
function parseCSV(text){
  const rows=[]; let row=[], cur="", q=false;
  for(let i=0;i<text.length;i++){ const c=text[i];
    if(q){ if(c=='"'){ if(text[i+1]=='"'){cur+='"';i++;} else q=false; } else cur+=c; }
    else if(c=='"') q=true; else if(c==","){row.push(cur);cur="";} else if(c=="\n"||c=="\r"){ if(c=="\r"&&text[i+1]=="\n") i++; row.push(cur); rows.push(row); row=[]; cur=""; } else cur+=c; }
  if(cur!==""||row.length){ row.push(cur); rows.push(row); }
  return rows.filter(r=>r.some(c=>c.trim()!==""));
}

/* ---------- finance engine ---------- */
function feePct(d){ return Number(d.brokerage)+Number(d.closing)+Number(d.transfer); }
const BASE_FEE = 0.035+0.0075+0.0011;
function blockCalc(scenarioName, d){
  const sc = B.scenarios[scenarioName], m = sc.psf/B.scenarios.Base.psf, fp = feePct(d);
  return B.blocks.map(b=>{
    const specGross = b.ac*SF_PER_AC*b.psf;
    const stubs = b.core ? 0 : Math.max(0, specGross - b.netSpec*1e6 - specGross*BASE_FEE); // implied parcel stubs / note release
    const psf = b.psf*m, gross = b.ac*SF_PER_AC*psf;
    const fees = b.core ? 0 : gross*fp;
    const net = gross - fees - stubs;
    return Object.assign({}, b, {psfS:psf, gross, fees, stubs, net, netPerAc: net/b.ac});
  });
}
function solve(rows, target, strategy){
  let pool;
  if(strategy==="maxcash") pool = rows.slice().sort((a,b)=>b.net-a.net);
  else if(strategy==="retention") pool = rows.filter(r=>!r.core).sort((a,b)=>b.netPerAc-a.netPerAc);
  else pool = rows.filter(r=>!r.core); // balanced = recommended phasing order
  const sold=[]; let cash=0, ac=0;
  for(const r of pool){ if(cash>=target) break; sold.push(r); cash+=r.net; ac+=r.ac; }
  const totalAc = rows.reduce((s,r)=>s+r.ac,0);
  return {sold, cash, ac, met: cash>=target, retainedAc: totalAc-ac, retained: rows.filter(r=>!sold.includes(r))};
}

/* ---------- auth / landing (FR-01..06) ---------- */
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;
const gcid = () => S.settings.googleClientId || GOOGLE_CLIENT_ID;
const GOOGLE_READY = () => !!(gcid() && /^https?:$/.test(location.protocol));
function hex(buf){ return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,"0")).join(""); }
async function hashPw(pw, salt){
  if(window.crypto && crypto.subtle){
    const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]);
    return hex(await crypto.subtle.deriveBits({name:"PBKDF2", hash:"SHA-256", salt:new TextEncoder().encode(salt), iterations:150000}, k, 256));
  }
  throw new Error("This browser can't hash passwords here. Open the file in a current Chrome, Edge, Safari or Firefox.");
}
const newSalt = () => hex(crypto.getRandomValues(new Uint8Array(16)));
function landShell(msg, inner, okMsg){
  document.body.className="landing";
  $("#app").innerHTML = `<div class="land">
   <div class="land-card">
     <div class="eyebrow">Menifee, California — Hilltop Master Plan</div>
     <h1>HILLTOP DISTRICT</h1>
     <div class="sub">Market Intelligence &amp; Development Strategy</div>
     <div class="badges"><span class="badge">Private Management Platform</span><span class="badge warn">Authorized Access Only</span></div>
     ${msg?`<div class="alert bad">${esc(msg)}</div>`:""}${okMsg?`<div class="alert ok">${esc(okMsg)}</div>`:""}
     ${inner}
     <p class="fine">${S.users.length?"Access is limited to accounts in the authorized user directory. Unauthorized attempts are logged.":"The user directory is empty: the first account to sign in becomes the Administrator (first-admin bootstrap)."}</p>
     <p class="fine proto">Prototype note: accounts and passwords are stored (hashed) only in this browser. Production must use Firebase Authentication with server-side rules (SEC-01, FR-04).</p>
   </div>
   <footer>© ${new Date().getFullYear()} Legacy Asset Developers LLC · Confidential Underwriting Platform · Role-Based Access Control</footer></div>`;
}
function renderLanding(msg, okMsg){
  const g = GOOGLE_READY();
  landShell(msg, `
     <form id="signin" novalidate>
       <label>Email address<input id="em" type="email" required placeholder="name@company.com" autocomplete="email"></label>
       <div class="ferr" id="emErr"></div>
       <button class="btn" type="submit">Continue with email</button>
     </form>
     <div class="or"><span>or</span></div>
     ${g?`<div id="gbtn" class="gwrap"></div>`:`<button class="btn google" type="button" id="gOff"><span class="g">G</span> Continue with Google</button>`}
     <div class="ferr" id="gErr"></div>`, okMsg);
  $("#em").focus();
  $("#signin").onsubmit = e=>{ e.preventDefault();
    const em = $("#em").value.trim().toLowerCase();
    if(!EMAIL_RE.test(em)){ $("#emErr").textContent="Enter a valid email address, like name@company.com."; return; }
    emailStep(em);
  };
  if(g) initGoogle(); else $("#gOff").onclick=()=>{ $("#gErr").textContent = gcid()
      ? "Google sign-in only works when the platform is hosted on a website (https://), not opened as a file. Use email sign-in instead."
      : "Google sign-in isn't set up yet. An Administrator can turn it on under Users & Audit Log → Settings by adding a Google OAuth Client ID. For now, continue with email."; };
}
function emailStep(email){
  const u = S.users.find(x=>x.email===email);
  if(S.users.length && (!u || !u.active)){ log("ACCESS_DENIED", email+(u?" (inactive)":" (not in directory)")); save(); return renderLanding("This email is not authorized for the HillTOP platform. The attempt has been logged. Contact a managing member for access."); }
  const creating = !u || !u.pw;
  landShell("", `
     <form id="pwform" novalidate>
       <div class="fine">Signing in as <b>${esc(email)}</b> · <a href="#" id="back">change</a></div>
       ${creating?`<div class="alert">${u?"First sign-in: create a password for your account.":"You're setting up the first Administrator account. Create a password."}</div>`:""}
       <label>${creating?"Create password":"Password"}<input id="pw" type="password" required autocomplete="${creating?"new-password":"current-password"}" ${creating?'minlength="8"':""}></label>
       ${creating?`<label>Confirm password<input id="pw2" type="password" required autocomplete="new-password"></label><div class="fine">At least 8 characters, with a letter and a number.</div>`:""}
       <div class="ferr" id="pwErr"></div>
       <button class="btn" type="submit">${creating?"Create password and sign in":"Sign in"}</button>
       ${creating?"":`<div class="fine">Forgot your password? Ask an Administrator to reset it.</div>`}
     </form>`);
  $("#pw").focus();
  $("#back").onclick=e=>{ e.preventDefault(); renderLanding(); };
  $("#pwform").onsubmit = async e=>{ e.preventDefault();
    const pw=$("#pw").value, err=$("#pwErr"), btn=e.target.querySelector("button[type=submit]");
    err.textContent="";
    if(creating){
      if(pw.length<8 || !/[a-z]/i.test(pw) || !/\d/.test(pw)) return err.textContent="Use at least 8 characters, including a letter and a number.";
      if(pw!==$("#pw2").value) return err.textContent="The two passwords don't match.";
    } else if(!pw) return err.textContent="Enter your password.";
    btn.disabled=true;
    try{
      if(creating){
        const salt=newSalt(), h=await hashPw(pw,salt);
        let user=u;
        if(!user){ user={email, name:email.split("@")[0], role:"admin", active:true, added:new Date().toISOString(), nda:false}; S.users.push(user); log("USER_BOOTSTRAP", email+" became first Administrator"); }
        user.pw={salt,h}; log("PASSWORD_SET", email); save();
        return startSession(user, "email");
      }
      const h=await hashPw(pw,u.pw.salt);
      if(h!==u.pw.h){ log("SIGN_IN_FAILED", email+" (wrong password)"); save(); btn.disabled=false; return err.textContent="That password isn't right. Try again, or ask an Administrator to reset it."; }
      startSession(u, "email");
    }catch(x){ btn.disabled=false; err.textContent=x.message||String(x); }
  };
}
function initGoogle(){
  const go=()=>{ try{
      google.accounts.id.initialize({client_id:gcid(), callback:r=>{
        let p; try{ p=JSON.parse(decodeURIComponent(escape(atob(r.credential.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))))); }catch(x){ return renderLanding("Google sign-in returned an unreadable response. Try again or use email."); }
        if(!p.email || p.email_verified===false) return renderLanding("Your Google account has no verified email address.");
        googleSignIn(String(p.email).toLowerCase());
      }});
      google.accounts.id.renderButton($("#gbtn"), {theme:"outline", size:"large", text:"continue_with", width:368});
    }catch(x){ $("#gErr").textContent="Google sign-in couldn't start: "+x.message; } };
  if(window.google && google.accounts) return go();
  const s=document.createElement("script"); s.src="https://accounts.google.com/gsi/client"; s.async=true; s.onload=go;
  s.onerror=()=>{ $("#gErr").textContent="Couldn't reach Google. Check your connection, or continue with email."; };
  document.head.appendChild(s);
}
function googleSignIn(email){
  if(!S.users.length){ S.users.push({email, name:email.split("@")[0], role:"admin", active:true, added:new Date().toISOString(), nda:false}); log("USER_BOOTSTRAP", email+" became first Administrator (Google)"); }
  const u = S.users.find(x=>x.email===email);
  if(!u || !u.active){ log("ACCESS_DENIED", email+" via Google"+(u?" (inactive)":" (not in directory)")); save(); return renderLanding("This Google account is not authorized for the HillTOP platform. The attempt has been logged. Contact a managing member for access."); }
  startSession(u, "google");
}
function startSession(u, via){
  S.session = {email:u.email, role:u.role, at:Date.now(), last:Date.now(), via};
  log("SIGN_IN", ROLES[u.role].label+" via "+via);
  if(!u.nda){ return renderNDA(u); }
  boot();
}
function renderNDA(u){
  $("#app").innerHTML = `<div class="land"><div class="land-card"><h2>Confidentiality acknowledgment</h2>
  <p>This platform contains non-public underwriting, pricing and ownership strategy for Hilltop District. By continuing you agree not to share figures outside your authorized role and to follow your NDA with Legacy Asset Developers.</p>
  <button class="btn" id="agree">I acknowledge</button> <button class="btn ghost" id="decline">Sign out</button></div></div>`;
  $("#agree").onclick=()=>{ u.nda=new Date().toISOString(); log("NDA_ACK",u.email); boot(); };
  $("#decline").onclick=signOut;
}
function signOut(reason){ if(OPEN_ACCESS){ openSession(); return boot(); } log("SIGN_OUT", reason||""); S.session=null; save(); location.hash=""; renderLanding(reason==="timeout"?"Your session timed out after inactivity.":""); }
function openSession(){ S.session = {email:OPEN_USER.email, role:OPEN_USER.role, at:Date.now(), last:Date.now(), via:"open"}; save(); }
setInterval(()=>{ if(!OPEN_ACCESS && S.session && Date.now()-S.session.last > S.settings.timeoutMin*60000) signOut("timeout"); }, 30000);
["click","keydown"].forEach(ev=>document.addEventListener(ev,()=>{ if(S.session){ S.session.last=Date.now(); } }, true));

/* ---------- shell ---------- */
const NAV = [
  ["Overview",[["dashboard","Executive Dashboard"],["commercial","Commercial Intelligence"],["issues","Open Items & Conflicts"]]],
  ["Site & Program",[["parcels","Parcel Master"],["scenarios","Phase Scenario Explorer"],["disposition","Disposition Engine",1],["infrastructure","Infrastructure Register"]]],
  ["Market Study",[["evidence","Market Evidence vs. Spec"],["market","Consultant Modules"],["compare","Baseline vs. Consultant"]]],
  ["Data",[["assumptions","Assumptions Register"],["data","Data Import"],["documents","Document Library"]]],
  ["Admin",[["admin","Users & Audit Log",2]]]
];
const ANSWERS_PDF="https://tanusri-rimmalapudi.github.io/hilltop-platform/docs/HillTOP_Legacy_Strategy_Answers.pdf";
function boot(){
  document.body.className="";
  const r = role();
  $("#app").innerHTML = `<aside id="side"><div class="brand"><b>HILLTOP</b> DISTRICT<small>Market Intelligence &amp; Development Strategy</small></div>
  <nav>${NAV.map(([g,items])=>{ const vis=items.filter(i=>!(i[2]===1&&!CAN.pricing(r))&&!(i[2]===2&&!CAN.users(r)));
    return vis.length?`<div class="ng">${g}</div>`+vis.map(i=>`<a href="#${i[0]}" data-r="${i[0]}">${i[1]}</a>`).join(""):"" }).join("")}
  <div class="ng">Downloads</div><a href="${ANSWERS_PDF}" target="_blank" rel="noopener" download>Legacy strategy answers (PDF)</a></nav>
  <div class="who"><div>${esc(S.session.email)}</div><span class="badge">${ROLES[r].label}</span>
  ${r==="admin"?`<label class="sm">View as <select id="viewas">${Object.keys(ROLES).map(k=>`<option value="${k}" ${k===r?"selected":""}>${ROLES[k].label}</option>`).join("")}</select></label>`:""}
  ${OPEN_ACCESS?`<div class="fine">Open access: no sign-in needed</div>`:`<button class="btn sm ghost" id="out">Sign out</button>`}</div></aside>
  <main id="main"></main>
  <footer class="foot">© ${new Date().getFullYear()} Legacy Asset Developers LLC · Confidential Underwriting Platform · Role-Based Access Control · Ground Review Commercial Master Model • Underwriting Baseline</footer>`;
  if($("#out")) $("#out").onclick=()=>signOut();
  const va=$("#viewas"); if(va) va.onchange=()=>{ S.session.viewAs = va.value; S.session.role = va.value; S.session.realRole="admin"; log("VIEW_AS",va.value); boot(); };
  if(S.session.realRole==="admin" && r!=="admin"){ $("#side .who").insertAdjacentHTML("beforeend",`<button class="btn sm" id="back">Return to Administrator</button>`); $("#back").onclick=()=>{S.session.role="admin"; delete S.session.realRole; boot();}; }
  route();
}
window.addEventListener("hashchange", ()=>{ if(S.session) route(); });
function route(){
  const [r0, arg] = (location.hash.slice(1)||"dashboard").split("/");
  const r = role();
  let page = r0;
  if(page==="disposition" && !CAN.pricing(r)) page="dashboard";
  if(page==="admin" && !CAN.users(r)) page="dashboard";
  document.querySelectorAll("#side nav a").forEach(a=>a.classList.toggle("on", a.dataset.r===page));
  const fn = PAGES[page]||PAGES.dashboard;
  $("#main").innerHTML = `<div class="watermark">CONFIDENTIAL</div>` + fn(arg) + printFooter();
  wire(page, arg);
  window.scrollTo(0,0);
}
function printFooter(){
  const r=role();
  const disc = r==="partner" ? "For accredited investors only. This material is not an offer to sell or a solicitation of an offer to buy securities; any offering will be made only under Regulation D by definitive offering documents. Projections are estimates, not guarantees." :
               r==="city" ? "City-facing view. Underwriting returns, residual land value by parcel and disposition pricing are withheld." :
               "Internal underwriting material. Residual land value is an economic calculation, not a licensed appraisal. Forecasts are not assurances.";
  return `<div class="printfoot">CONFIDENTIAL · As of ${new Date().toLocaleDateString("en-US")} · Audience: ${ROLES[r].label} · ${disc}</div>`;
}
function head(title, desc, actions){
  const canExp = CAN.export(role(),S);
  return `<header class="ph"><div><h1>${title}</h1>${desc?`<p>${desc}</p>`:""}</div><div class="acts">${actions||""}${canExp?`<button class="btn ghost" data-print>Export PDF</button>`:""}</div></header>`;
}
function ruleBanner(){
  return `<div class="rule"><b>Scope rule.</b> Never treat 267k, 350k and 500k SF as the same figure: they are the near-term retail program, the broader market opportunity and the long-term entitlement ceiling. Market-supported retail today is ${n0(av("A-110"))} SF (Hoffman base, ${n0(av("A-111"))}–${n0(av("A-112"))} SF range), well below the 267k program. Phasing is tied to residential delivery (${n0(av("A-103"))}-unit working program per the Dec 6 Scope of Work, ${tag(["A-103","A-110"])}), tenant pre-leasing and absorption.</div>`;
}

/* ---------- pages ---------- */
const PAGES = {};

PAGES.dashboard = function(){
  const r = role(), d = S.draft, pub = S.published.scenario;
  const rows = blockCalc(pub, d);
  const s22 = solve(rows, av("A-012"), "balanced"), s42 = solve(rows, av("A-013"), "balanced");
  const p1 = rows.filter(x=>x.phase==="1A").reduce((s,x)=>s+x.net,0), p2 = rows.filter(x=>x.phase==="2").reduce((s,x)=>s+x.net,0);
  const sc = B.scenarios[pub];
  const consultantRows = Object.values(S.imports).reduce((s,a)=>s+a.length,0);
  const fin = CAN.pricing(r) ? `
   <section><h2>Capital targets — published scenario: ${esc(pub)}</h2>
   <div class="kpis">
    ${kpi("Total pre-development basis", usdM(av("A-010")+av("A-011")), "Land "+usdM(av("A-010"))+" + entitlement "+usdM(av("A-011")), ["A-010","A-011"])}
    ${kpi("Phase 1A net proceeds (Mo 1-18)", usdM(p1), `Target ${usdM(av("A-012"))} · <b class="${p1>=av("A-012")?"good":"badc"}">${p1>=av("A-012")?"meets":"short by "+usdM(av("A-012")-p1)}</b>`, ["A-012"], "CALCULATED")}
    ${kpi("Cumulative net by Mo 36", usdM(p1+p2), `Target ${usdM(av("A-013"))} · <b class="${p1+p2>=av("A-013")?"good":"badc"}">${p1+p2>=av("A-013")?"meets":"short by "+usdM(av("A-013")-p1-p2)}</b>`, ["A-013"], "CALCULATED")}
    ${kpi("Retained core", n1(rows.filter(x=>x.core).reduce((s,x)=>s+x.ac,0))+" net ac", `Table 3.1 retained value: ${"$"+sc.yr5}M yr 5 · $${sc.yr10}M yr 10 · $${sc.yr15}M yr 15`, ["A-006"], "MASTER Table 3.1")}
   </div>
   <div class="grid2">
    <div class="card"><h3>Net proceeds by block (${esc(pub)})</h3>${bars(rows.filter(x=>!x.core).map(x=>({label:x.id+" · "+x.group,value:x.net/1e6,color:x.phase==="1A"?"var(--accent)":"var(--accent2)"})),{fmt:v=>"$"+n2(v)+"M"})}<p class="fine">Dark = Phase 1A, light = Phase 2. Net = gross − transaction costs − implied parcel stubs.</p></div>
    <div class="card"><h3>Scenario comparison (Table 3.1)</h3>${table([{h:"Scenario",k:"n"},{h:"Blended $/net SF",k:"p",num:1},{h:"59-ac net",k:"net",num:1},{h:"Ac for $22M",k:"a22",num:1},{h:"Ac for $42M",k:"a42",num:1},{h:"Retained ac",k:"ra",num:1},{h:"Yr 15 value",k:"y15",num:1}],
      Object.entries(B.scenarios).map(([k,v])=>({n:k,p:"$"+n2(v.psf),net:"$"+n2(v.net)+"M",a22:n1(v.acFor22),a42:n1(v.acFor42),ra:n1(v.retainedAc),y15:"$"+n1(v.yr15)+"M",_cls:k===pub?"hl":""})),{export:false})}
      ${tag(["A-060","A-061","A-062"])}</div>
   </div></section>` : `<div class="alert">City-facing view: underwriting returns, residual land value by parcel and disposition pricing are not shown.</div>`;
  return head("Executive Decision Dashboard","One controlled source of truth for HillTOP market, program and underwriting figures. Every figure links to its assumptions-register entry.") + ruleBanner() + `
   <section><h2>Site & program</h2><div class="kpis">
    ${kpi("Surveyed gross site", n2(av("A-001"))+" ac", "Civil net up to "+n1(av("A-005"))+" ac · net saleable "+n1(av("A-006"))+" ac", ["A-001","A-005","A-006"])}
    ${kpi("Market-supported retail today", n0(av("A-110"))+" SF", `Hoffman base (${n0(av("A-111"))}–${n0(av("A-112"))} SF range) · spec program ${n0(av("A-020"))} SF is <b class="badc">${n0(av("A-020")-av("A-110"))} SF above</b>`, ["A-110","A-111","A-112","A-020"])}
    ${kpi("Residential working program", n0(av("A-103"))+" units", `Dec 6 Scope of Work · earlier platform baseline ${n0(av("A-040"))}; CEQA envelope ${n0(av("A-042"))}`, ["A-103","A-040","A-042"])}
    ${kpi("Market study figures", n0(EVIDENCE_COUNT())+" evidence figures", consultantRows? n0(consultantRows)+" consultant rows also loaded":"Esri, Hoffman, Kosmont, HVS · consultant Tasks 1-3 still to come", [], consultantRows?"CONSULTANT INPUT":"EARLY EVIDENCE")}
   </div></section>
   <section><h2>Market intelligence (Dec 19 Drive data) · <a href="#evidence" class="sm">details</a></h2><div class="kpis">
    ${kpi("10-min retail & F&B spending", usdM(av("A-117"))+"/yr", `Esri, 9 categories · spec says ${usdM(av("A-031"))} (<b class="badc">${n0((av("A-031")-av("A-117"))/av("A-117")*100)}% higher</b>)`, ["A-117","A-031"])}
    ${kpi("Existing hotel rooms in Menifee", n0(av("A-151")), `Kosmont 2020 incl. Fairfield Inn · spec says ${n0(av("A-032"))}`, ["A-151","A-032"])}
    ${kpi("Hotel rooms Menifee can add", "125–"+n0(av("A-150")), "Kosmont 2020, near term · spec 120 keys <b class=\"good\">consistent</b>", ["A-150"])}
    ${kpi("Highest nearby arterial ADT", n0(av("A-141")), `Spec assumes ${n0(av("A-035"))}-38,000 · counts mostly 2002-2009`, ["A-141","A-035"])}
   </div><div class="kpis">
    ${kpi("Population, 5 / 10 / 20-min drive", n0(av("A-120"))+" / "+n0(av("A-121")/1000)+"k / "+n0(av("A-122")/1000)+"k", "Esri 2026 · matches spec", ["A-120","A-121","A-122"])}
    ${kpi("Median HH income, 10-min", usd(av("A-124")), `5-min ${usd(av("A-123"))} · 20-min ${usd(av("A-125"))}`, ["A-123","A-124","A-125"])}
    ${kpi("Grocery supportable (Hoffman base)", n0(retailCalc("Base")[0].sf)+" SF", "Spec superpad 35-38k SF needs the High case", ["A-110"], "CALCULATED")}
    ${kpi("Hotel ADR at stabilization (HVS comps)", "$"+n0((av("A-153")+av("A-155"))/2), `Spec target $${n0(av("A-034"))} · occupancy ${pct(av("A-154"))}–${pct(av("A-152"))}`, ["A-153","A-155","A-034"])}
   </div></section>` + fin + `
   <section><h2>Owner decisions the study must support</h2><ol class="dec">
   <li>What development program is supportable, and at what scale?</li><li>Which uses and parcels offer the strongest economic outcomes?</li><li>What should be built first, held, sold or joint-ventured?</li><li>What long-term entitlement capacity should be preserved?</li><li>What infrastructure and public funding opportunities warrant specialist evaluation?</li></ol>
   <p class="fine">Open data conflicts: <a href="#issues">${B.conflicts.length} items</a>.</p></section>`;
};

PAGES.commercial = function(){
  const gla=av("A-020"), cat=av("A-021"), rent=av("A-022");
  const imported = S.imports.ProgramLine.filter(p=>B.retailCategories.some(c=>c.toLowerCase()===String(p.use).toLowerCase()));
  const catRows = B.retailCategories.map(c=>{ const p=imported.find(x=>x.use.toLowerCase()===c.toLowerCase()); return {c, sf:p&&p.sf!==""?n0(p.sf):"—", rent:p&&p.rent!==""?"$"+n2(p.rent):"—", ann:p&&p.sf&&p.rent?"$"+n0(p.sf*p.rent*12/1000)+"k":"—", src:p?stag(p.status||"CONSULTANT INPUT"):stag("REQUIRES VALIDATION"), _p:p}; });
  const charted = catRows.filter(r=>r._p&&r._p.sf);
  return head("Hilltop District Master Plan — Commercial Intelligence","Ground Review Commercial Master Model: near-term retail program, rents, leakage and scope hierarchy.", `<a class="btn" href="#scenarios">Explore Phase Scenarios</a>`) + ruleBanner() + `
  <div class="alert bad"><b>Differs from new evidence.</b> Hoffman's Step 11 retail model (Dec 19 Drive data) supports <b>${n0(av("A-110"))} SF</b> in its base case (${n0(av("A-111"))} low, ${n0(av("A-112"))} high) from Esri resident spending, against the ${n0(gla)} SF program below. ${tag(["A-110","A-020"])} <a href="#evidence">See Market Evidence vs. Spec</a>.</div>
  <div class="kpis">
   ${kpi("Near-Term Modeled Retail GLA", n0(gla)+" SF", "Modeled near-term program", ["A-020"], "GROUND REVIEW / MODEL YIELD")}
   ${kpi("Market-Supported Retail Today", n0(av("A-110"))+" SF", `Hoffman base · ${n0(av("A-111"))} low – ${n0(av("A-112"))} high`, ["A-110","A-111","A-112"])}
   ${kpi("Total Annual Base Rent", usdM(rent)+"/yr", `Weighted $${n2(av("A-023"))}/SF/yr · $${n2(av("A-023")/12)}/SF/mo across ${n0(cat)} SF`, ["A-022","A-023","A-021"], "GROUND REVIEW / MODEL YIELD")}
   ${kpi("Actionable Menifee Retail Leakage", "$"+n1(av("A-027")/1e6)+"M", "of $"+n2(av("A-028")/1e9)+"B 2025 total", ["A-027","A-028"])}
  </div>
  <div class="grid2">
   <div class="card"><h3>Scope hierarchy & buildout distinctions</h3>
    <div class="tiers"><div class="tier t1" style="background:#e6f0e8"><b>0 · Market-Supported Today (Hoffman)</b><span>~${n0(av("A-110")/1000)}k SF (${n0(av("A-111")/1000)}k–${n0(av("A-112")/1000)}k)</span></div><div class="tier t1"><b>1 · Near-Term Retail Program</b><span>~267,000 SF</span></div>
    <div class="tier t2"><b>2 · Broader Market Opportunity</b><span>~350,000 SF (347k–352k)</span></div>
    <div class="tier t3"><b>3 · Entitlement Flexibility</b><span>455k–500k+ SF</span></div></div>${tag(["A-110","A-020","A-024","A-025"])}<p class="fine">Tiers 1-3 are program and entitlement figures. Only tier 0 is backed by a demand model so far; Task 1 will add daytime-worker, hotel-guest and I-215 pass-through demand.</p></div>
   <div class="card"><h3>Additional commercial uses (outside retail GLA)</h3>
    ${table([{h:"Use",k:"u"},{h:"SF",k:"sf",num:1},{h:"Rent",k:"r"}],[{u:"Creative Office",sf:n0(av("A-029")),r:"$30–$45/SF/yr"},{u:"Small Manufacturing & Showroom",sf:n0(av("A-030")),r:"—"}],{foot:{u:"<b>Total</b>",sf:"<b>"+n0(av("A-029")+av("A-030"))+"</b>"},export:false})}${tag(["A-029","A-030"])}</div>
  </div>
  <div class="card recon"><h3>GLA reconciliation (FR-19)</h3>
   <p>KPI near-term GLA <b>${n0(gla)} SF</b> − category total <b>${n0(cat)} SF</b> = <b class="badc">${n0(gla-cat)} SF unexplained</b>.</p>
   <p class="fine">The source does not explain the difference. Likely candidates (not confirmed): common area, pad buildings counted outside the category schedule, or the additional 15,000 SF commercial uses (which still leaves ${n0(gla-cat-15000)} SF). Status: ${stag("REQUIRES VALIDATION")} — owner: Ground Review.</p></div>
  ${table([{h:"Category",k:"c"},{h:"SF",k:"sf",num:1},{h:"Base rent $/SF/mo",k:"rent",num:1},{h:"Annual rent",k:"ann",num:1},{h:"Status",k:"src",raw:1}], catRows, {title:"Near-term retail program by category (FR-15)", id:"cat"})}
  <p class="fine">The SRS names these categories but does not list their SF or rents. Import a ProgramLine CSV with <code>use</code> = category name, <code>sf</code> and <code>rent</code> ($/SF/mo) to fill this table and the charts below.</p>
  <div class="grid2"><div class="card"><h3>Square footage distribution by category (FR-16)</h3>${bars(charted.map(r=>({label:r.c,value:Number(r._p.sf)})),{fmt:v=>n0(v)+" SF"})}</div>
  <div class="card"><h3>Annual base rent contribution by category, $ thousands (FR-17)</h3>${bars(charted.filter(r=>r._p.rent).map(r=>({label:r.c,value:r._p.sf*r._p.rent*12/1000,color:"var(--accent2)"})),{fmt:v=>"$"+n0(v)+"k"})}</div></div>
  ${(()=>{ const L=retailCalc("Low"),Bs=retailCalc("Base"),H=retailCalc("High"), t=a=>a.reduce((s,x)=>s+x.sf,0);
    return table([{h:"Category (Hoffman)",k:"c"},{h:"Low SF",k:"l",num:1},{h:"Base SF",k:"b",num:1},{h:"High SF",k:"h",num:1},{h:"Phase 1 target SF",k:"t",num:1},{h:"Sales $/SF",k:"p",num:1}],
      Bs.map((x,i)=>({c:x.c,l:n0(L[i].sf),b:n0(x.sf),h:n0(H[i].sf),t:n0(x.target),p:"$"+n0(x.psf)})),
      {title:"Market-supported retail SF by category (Hoffman Step 11, Esri 2026 resident demand)", id:"hcat", foot:{c:"<b>Total</b>",l:"<b>"+n0(t(L))+"</b>",b:"<b>"+n0(t(Bs))+"</b>",h:"<b>"+n0(t(H))+"</b>",t:"<b>"+n0(Bs.reduce((s,x)=>s+x.target,0))+"</b>"}})
    + `<div class="card"><h3>Market-supported SF by category, base case</h3>${bars(Bs.map(x=>({label:x.c,value:x.sf})),{fmt:v=>n0(v)+" SF"})}<p class="fine">Hoffman's categories differ from the Ground Review categories above, so they are shown separately. Full model with capture rates: <a href="#evidence">Market Evidence vs. Spec</a>.</p></div>`; })()}
  <div class="srcfoot">Ground Review Commercial Master Model • Hoffman Step 11 • Underwriting Baseline</div>`;
};

PAGES.parcels = function(){
  const r=role();
  const rows = B.parcels.map(p=>({apn:p[0],name:p[1],z:p[2],zc:p[3],g:n2(p[4]),n:n2(p[5]),e:pct(p[5]/p[4]),f:p[6],_cls:p[5]/p[4]<0.6?"warnrow":""}));
  const tg=B.parcels.reduce((s,p)=>s+p[4],0), tn=B.parcels.reduce((s,p)=>s+p[5],0);
  const imp = S.imports.Parcel;
  return head("Parcel Development Capacity — 10-Parcel Master","Authoritative parcel schema (master spec §1.6) checked against the county APN & zoning summary.") + `
  <div class="kpis">${kpi("Gross acres (10 APNs)", n2(tg), "ALTA survey, incl. APN 360-350-023 · confirmed by Legacy Dec 21", ["A-001"])}${kpi("Civil net acres", n2(tn), "Efficiency "+pct(tn/tg), ["A-005"])}${kpi("EDC share (county)", "71.8%", "74.19 EDC / 29.14 LDR ac", ["A-003"])}${kpi("Net saleable (modeled)", n1(av("A-006"))+" ac", "After slopes, creek, ROW, basins, parks", ["A-006"])}</div>
  ${table([{h:"APN",k:"apn"},{h:"Parcel",k:"name"},{h:"Zoning (master spec)",k:"z"},{h:"County summary",k:"zc"},{h:"Gross ac",k:"g",num:1},{h:"Civil net ac",k:"n",num:1},{h:"Efficiency",k:"e",num:1},{h:"Site flags",k:"f"}], rows, {title:"Parcel master", id:"parcels", foot:{apn:"<b>Total</b>",g:"<b>"+n2(tg)+"</b>",n:"<b>"+n2(tn)+"</b>",e:"<b>"+pct(tn/tg)+"</b>"}})}
  <div class="alert">Verify with the City: exact zoning subcategories (LDR-1/LDR-2, EDC-SG/EDC-CC, RR5), the 011 / 017 acreage split (county shows 38.46 ac combined) and the inferred 17.79 ac for APN 007. Site area (105.19 ac) and the 10-APN count, including 360-350-023, are confirmed by Legacy. The county summary is not an official zoning determination.</div>
  ${CAN.pricing(r) ? (imp.length ? table(B.templates.Parcel.map(k=>({h:k,k,num:B.numericFields.includes(k)})), imp, {title:"Consultant parcel strategy (FR-38 / FR-41)", id:"pimp"}) : `<div class="card"><h3>Consultant parcel strategy (FR-38 / FR-41)</h3><div class="empty">Awaiting Task 2 parcel package: residual land value, price floors, hold / sell / JV by parcel.</div></div>`) : ""}`;
};

PAGES.scenarios = function(){
  const r=role(), d=S.draft, pr=CAN.pricing(r);
  const cmp = ["Conservative","Base","Optimistic"].map(s=>({s, rows:blockCalc(s,d)}));
  const cur = cmp.find(c=>c.s===d.scenario).rows;
  const byPhase = ph => cur.filter(x=>x.phase===ph);
  const phaseCard = ph => { const rs=byPhase(ph), ac=rs.reduce((s,x)=>s+x.ac,0), net=rs.reduce((s,x)=>s+x.net,0);
    const units = rs.map(x=>(x.use.match(/~?(\d[\d,]*)(?:-(\d+))? units/)||[]) ).filter(m=>m[1]).map(m=>m[0]).join(", ");
    return `<div class="card phase"><h3>${ph==="Core"?"Phase 3-4 · Retained core":"Phase "+ph+(ph==="1A"?" · Months 1-18":" · Months 19-36")}</h3>
      <div class="kv"><span>Net acres</span><b>${n2(ac)}</b>${pr?`<span>${ph==="Core"?"Current entitled value":"Net proceeds"}</span><b>${usdM(net)}</b>`:""}<span>Residential</span><b>${esc(units||"—")}</b></div>
      ${table([{h:"Block",k:"id"},{h:"Use",k:"use"},{h:"Net ac",k:"ac",num:1}].concat(pr?[{h:"$/net SF",k:"p",num:1},{h:ph==="Core"?"Value":"Net",k:"nt",num:1}]:[]), rs.map(x=>({id:x.id,use:x.use,group:x.group,ac:n2(x.ac),p:"$"+n2(x.psfS),nt:usdM(x.net)})),{export:false})}
      <h4>Triggers & dependencies (FR-22)</h4><ul>${B.phaseTriggers[ph].map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`; };
  const ver = S.scenarioVersions.slice(0,8);
  return head("Phase Scenario Explorer","Phase 1A / 2 / retained core by block, with low / base / high switch and side-by-side comparison. Source: master spec Tables 3.1-3.2.") + `
  <div class="toolbar"><div class="seg">${["Conservative","Base","Optimistic"].map(s=>`<button class="segb ${s===d.scenario?"on":""}" data-scn="${s}">${s==="Conservative"?"Low":s==="Optimistic"?"High":"Base"} · ${s}</button>`).join("")}</div>
   <span class="fine">Published: <b>${esc(S.published.scenario)}</b>${S.published.at?" by "+esc(S.published.by)+" "+new Date(S.published.at).toLocaleString():" (baseline)"} · Working draft: <b>${esc(d.scenario)}</b></span>
   ${CAN.edit(r)?`<button class="btn sm" id="saveDraft">Save draft version</button>`:""}${CAN.publish(r)?`<button class="btn sm" id="publish">Publish ${esc(d.scenario)}</button>`:""}</div>
  ${pr?`<div class="card"><h3>Side-by-side comparison (FR-21)</h3>${table([{h:"",k:"m"}].concat(cmp.map(c=>({h:c.s,k:c.s,num:1}))),[
    ["Blended $/net SF", c=>"$"+n2(B.scenarios[c.s].psf)],
    ["Phase 1A net (Mo 1-18)", c=>usdM(c.rows.filter(x=>x.phase==="1A").reduce((s,x)=>s+x.net,0))],
    ["Phase 2 net (Mo 19-36)", c=>usdM(c.rows.filter(x=>x.phase==="2").reduce((s,x)=>s+x.net,0))],
    ["Cumulative 36-mo net", c=>usdM(c.rows.filter(x=>!x.core).reduce((s,x)=>s+x.net,0))],
    ["Retained core value today", c=>usdM(c.rows.filter(x=>x.core).reduce((s,x)=>s+x.net,0))],
    ["Table 3.1 retained ac / yr 15", c=>n1(B.scenarios[c.s].retainedAc)+" ac / $"+n1(B.scenarios[c.s].yr15)+"M"]
  ].map(([m,f])=>{const o={m}; cmp.forEach(c=>o[c.s]=f(c)); return o;}),{id:"cmp"})}
  <p class="fine">Low and high cases scale every block's $/SF by the Table 3.1 blended ratio (${n2(B.scenarios.Conservative.psf/B.scenarios.Base.psf)}× / ${n2(B.scenarios.Optimistic.psf/B.scenarios.Base.psf)}×) and hold block acreage fixed. Table 3.1 instead re-sizes acreage sold per case, so its retained figures differ; both are shown.</p></div>`:""}
  <div class="phases">${["1A","2","Core"].map(phaseCard).join("")}</div>
  <div class="card"><h3>Scenario versions (FR-23)</h3>${ver.length?table([{h:"When",k:"at"},{h:"Who",k:"by"},{h:"Scenario",k:"s"},{h:"State",k:"st"},{h:"Settings",k:"x"}],ver.map(v=>({at:new Date(v.at).toLocaleString(),by:v.by,s:v.s,st:v.state,x:v.x})),{export:false}):`<div class="empty">No saved versions yet.</div>`}</div>`;
};

PAGES.disposition = function(){
  const d=S.draft, r=role();
  const rows = blockCalc(d.scenario, d);
  const target = d.target==="22"?av("A-012"):d.target==="42"?av("A-013"):Number(d.customTarget||0);
  const res = solve(rows, target, d.strategy);
  const ro = !CAN.edit(r);
  const tot = k => rows.filter(x=>!x.core).reduce((s,x)=>s+x[k],0);
  return head("Disposition Engine & Capital Target Solver","Gross-to-net waterfall by block (FIN-03) and a solver that picks blocks to reach a cash target.") + `
  <div class="card controls"><h3>Inputs ${ro?'<span class="tag old">read-only for your role</span>':""}</h3>
   <div class="form">
    <label>Scenario<select data-d="scenario" ${ro?"disabled":""}>${Object.keys(B.scenarios).map(s=>`<option ${s===d.scenario?"selected":""}>${s}</option>`).join("")}</select></label>
    <label>Brokerage %<input type="number" step="0.05" data-d="brokerage" data-pct value="${n2(d.brokerage*100)}" ${ro?"disabled":""}></label>
    <label>Closing %<input type="number" step="0.05" data-d="closing" data-pct value="${n2(d.closing*100)}" ${ro?"disabled":""}></label>
    <label>Transfer tax + recording %<input type="number" step="0.01" data-d="transfer" data-pct value="${n2(d.transfer*100)}" ${ro?"disabled":""}></label>
    <label>Cash target<select data-d="target" ${ro?"disabled":""}><option value="22" ${d.target==="22"?"selected":""}>$22M (Mo 1-18)</option><option value="42" ${d.target==="42"?"selected":""}>$42M (Mo 1-36)</option><option value="custom" ${d.target==="custom"?"selected":""}>Custom</option></select></label>
    ${d.target==="custom"?`<label>Custom target $<input type="number" step="100000" data-d="customTarget" value="${esc(d.customTarget||30000000)}" ${ro?"disabled":""}></label>`:""}
    <label>Strategy<select data-d="strategy" ${ro?"disabled":""}><option value="balanced" ${d.strategy==="balanced"?"selected":""}>Balanced (recommended phasing order)</option><option value="maxcash" ${d.strategy==="maxcash"?"selected":""}>Max cash (largest deals first, core allowed)</option><option value="retention" ${d.strategy==="retention"?"selected":""}>Max strategic retention (fewest acres, core protected)</option></select></label>
   </div>${tag(["A-050","A-051","A-052"])}</div>
  <div class="kpis">
   ${kpi("Target", usdM(target), d.strategy==="balanced"?"Phase order: 1A then 2":d.strategy==="maxcash"?"Largest net first":"Highest net per acre first", ["A-012","A-013"])}
   ${kpi("Solver result", usdM(res.cash), `<b class="${res.met?"good":"badc"}">${res.met?"Target met":"Short by "+usdM(target-res.cash)}</b> with ${res.sold.length} blocks`, [], "CALCULATED")}
   ${kpi("Acres sold", n2(res.ac)+" net ac", res.sold.map(x=>x.id).join(", ")||"—", [], "CALCULATED")}
   ${kpi("Acres retained", n2(res.retainedAc)+" net ac", res.retained.filter(x=>x.core).length+" of 4 core blocks retained", [], "CALCULATED")}
  </div>
  ${table([{h:"Block",k:"id"},{h:"Phase",k:"ph"},{h:"Use",k:"use"},{h:"Net ac",k:"ac",num:1},{h:"$/net SF",k:"p",num:1},{h:"Gross",k:"g",num:1},{h:"Tx costs",k:"f",num:1},{h:"Parcel stubs*",k:"s",num:1},{h:"Net cash",k:"n",num:1},{h:"Net / ac",k:"na",num:1},{h:"Structure",k:"st"},{h:"Solver",k:"sel",raw:1}],
   rows.map(x=>({id:x.id,ph:x.phase,use:x.use,ac:n2(x.ac),p:"$"+n2(x.psfS),g:usdM(x.gross),f:x.core?"—":usdM(x.fees),s:x.core?"—":usdM(x.stubs),n:usdM(x.net),na:usdM(x.netPerAc),st:x.structure,sel:res.sold.includes(x)?'<span class="tag ok">SELL</span>':(x.core?'<span class="tag own">RETAIN</span>':'<span class="tag old">hold</span>'),_cls:res.sold.includes(x)?"hl":""})),
   {title:"Gross-to-net waterfall — "+d.scenario, id:"wf", foot:{id:"<b>Sale blocks</b>",ac:"<b>"+n2(tot("ac"))+"</b>",g:"<b>"+usdM(tot("gross"))+"</b>",f:"<b>"+usdM(tot("fees"))+"</b>",s:"<b>"+usdM(tot("stubs"))+"</b>",n:"<b>"+usdM(tot("net"))+"</b>"}})}
  <p class="fine">* Parcel stubs / seller-note release are not itemized per block in the source. They are back-solved from Table 3.2 base-case net cash (Phase 1A ≈ $1.56M, Phase 2 ≈ $1.23M, matching §8.2) and held constant across scenarios. Core blocks show current entitled value, not sale proceeds. Residual land value is an economic calculation, not a licensed appraisal.</p>
  <div class="card"><h3>Long-term structure comparison (Table 3.3)</h3>${table([{h:"Structure",k:"a"},{h:"Upfront cash",k:"b"},{h:"Recurring income",k:"c"},{h:"15-yr wealth",k:"d"},{h:"Best fit",k:"e"}],[
   {a:"Fee-simple sale",b:"100% ($850k-$1.4M / net ac)",c:"$0",d:"1.00×",e:"R-1…R-4, C-1, C-3"},
   {a:"65-99 yr NNN ground lease",b:"0-10%",c:"6.5-7.5% of land value / yr",d:"1.85-2.20×",e:"Core-3 hotel, Core-2 creekside, QSR corners"},
   {a:"Institutional JV (land as equity)",b:"10-25% cash-out",c:"7-9% cash-on-cash",d:"2.25-2.85×",e:"Core-1, M-1, Core-4"},
   {a:"Self-develop & hold",b:"Negative (35-40% equity)",c:"6.75-7.75% YOC",d:"2.50-3.20×",e:"Small Town Square pads after debt retired"}],{export:false})}<span class="tags"><span class="tag mkt">MARKET ASSUMPTION</span><span class="tag src">MASTER Table 3.3</span></span></div>`;
};

PAGES.infrastructure = function(){
  const rows = B.infrastructure, tot = rows.reduce((s,x)=>s+x[3],0);
  const byPh = ["1","2","3","4"].map(p=>({label:"Phase "+p,value:rows.filter(x=>x[2]===p).reduce((s,x)=>s+x[3],0)/1e6}));
  const elig = rows.filter(x=>x[4]==="Eligible").reduce((s,x)=>s+x[3],0);
  return head("Infrastructure & Capital Register","16-item engineered infrastructure register (master spec Table 3.4).") + `
  <div class="kpis">${kpi("Infrastructure total", usdM(av("A-072")), "Sum of the 16 line items · adopted by Legacy Dec 21", ["A-072"])}${kpi("City / CFD eligible", usdM(elig), pct(elig/tot)+" of register", [], "CALCULATED")}${kpi("Phase 1 items", usdM(byPh[0].value*1e6), "Spec: $10.5M-$14.5M minimum unlock backbone", [], "MASTER §3")}${kpi("Funding status", "Not adopted", "CFD / EIFD proceeds: POTENTIAL — requires City validation", [], "REQUIRES VALIDATION")}</div>
  <div class="alert ok">Total settled: ${usdM(av("A-072"))}, the sum of the 16 line items (Legacy, Dec 21 2026). The $43.35M and $39.6M figures in the spec are superseded.${Math.abs(tot-av("A-072"))>5000?` <b class="badc">Line items now sum to ${usdM(tot)}; check A-072.</b>`:""}</div>
  <div class="grid2"><div class="card"><h3>Cost by phase</h3>${bars(byPh,{fmt:v=>"$"+n2(v)+"M"})}</div>
  <div class="card"><h3>Funding mechanisms named in the advisory</h3><ul><li>CFD bond reimbursement: $8.5M-$12.5M (potential)</li><li>DIF / TUMF / Quimby credits: $2.2M-$2.8M (potential)</li><li>Builder cost-sharing through blue-top / superpad sales</li><li>Optional EIFD (separately priced study)</li></ul><span class="tags"><span class="tag warn">POTENTIAL — REQUIRES PROFESSIONAL / CITY VALIDATION</span></span></div></div>
  ${table([{h:"Code",k:"a"},{h:"Improvement",k:"b"},{h:"Phase",k:"c"},{h:"Est. cost",k:"d",num:1},{h:"City / CFD",k:"e"}], rows.map(x=>({a:x[0],b:x[1],c:x[2],d:usd(x[3]),e:x[4]})), {title:"Register", id:"infra", foot:{b:"<b>Total of line items</b>",d:"<b>"+usd(tot)+"</b>"}})}`;
};


const EVIDENCE_FOR = {"FR-37":"Esri daytime workers and businesses","FR-30":"Esri 5/10/20-min drive-time rings, traffic counts","FR-31":"Esri 2026 / 2031 demographics","FR-32":"Esri spending potential by category (residents only)","FR-35":"Hoffman Step 11 supportable SF by category","FR-36":"Kosmont 2020, HVS Murrieta 2022, HVS Lake Elsinore 2024","FR-34":"Dec 6 Scope of Work 2,500-unit working program"};
/* Early-evidence figures shown inside each Market Study module (read-only, from the register and HT_BASE.evidence). */
function evidenceRows(fr){
  const E=B.evidence, R=(metric,value,unit,source,ids)=>({metric,value,unit,source,ids});
  const ring=(m,i)=>E.demographics.find(r=>r[0]===m)[i];
  if(fr==="FR-30") return [["Population 2026",0],["Households 2026",0],["Median household income 2026",1]].flatMap(([m,money])=>[1,2,3].map(i=>R(m+", "+["5","10","20"][i-1]+"-min drive",ring(m,i),money?"$":m.startsWith("Pop")?"persons":"households","Esri 2026",i===1&&m.startsWith("Pop")?["A-120"]:[])))
    .concat(E.traffic.map(t=>R("Traffic: "+t[1]+(t[2]?" at "+t[2]:"")+" ("+t[3]+")",t[4],"ADT","Esri / Kalibrate, "+n2(t[0])+" mi",[])));
  if(fr==="FR-31") return E.demographics.flatMap(r=>[["5-min",1],["10-min",2],["20-min",3],["Menifee City",4]].filter(([,i])=>r[i]!=null).map(([g,i])=>R(r[0]+" · "+g,r[i],E.demoMoney.includes(r[0])?"$":E.demoFmt[r[0]]==="pct"?"%":"","Esri 2026 / 2031",[])));
  if(fr==="FR-32") return E.retail.cats.flatMap(([c,dem])=>dem.map((d,i)=>R(c+" · "+E.retail.rings[i],d,"$/yr","Esri resident spending potential",[])))
    .concat([R("Total, 5-min drive",av("A-116"),"$/yr","Esri",["A-116"]),R("Total, 10-min drive",av("A-117"),"$/yr","Esri (spec says $960M, A-031)",["A-117","A-031"]),R("Total, 20-min drive",av("A-118"),"$/yr","Esri",["A-118"]),R("Actionable Menifee retail leakage",av("A-027"),"$/yr","Ground Review 2025",["A-027"])]);
  if(fr==="FR-34") return [R("Working residential program",av("A-103"),"DU","Dec 6 Scope of Work",["A-103"]),R("Earlier platform baseline",av("A-040"),"DU","SRS (Nov 26)",["A-040"]),R("Advisory CEQA envelope",av("A-042"),"DU","Master spec Part III",["A-042"]),R("Scenarios to test (Task 2)","1,500 / 2,000 / 2,500","DU","Dec 6 Scope of Work",[])]
    .concat(["Housing units 2026","Owner-occupied units 2026","Renter-occupied units 2026"].flatMap(m=>[1,2,3].map(i=>R(m+", "+["5","10","20"][i-1]+"-min",ring(m,i),"units","Esri 2026",[]))));
  if(fr==="FR-35"){ const L=retailCalc("Low"),Bs=retailCalc("Base"),H=retailCalc("High");
    return Bs.map((x,i)=>R(x.c,Math.round(x.sf),"SF (base)",`Low ${n0(L[i].sf)} · High ${n0(H[i].sf)} · Phase 1 target ${n0(x.target)} · $${n0(x.psf)}/SF sales`,[]))
      .concat([R("Total supportable, base",av("A-110"),"SF","Hoffman Step 11",["A-110"]),R("Total supportable, low",av("A-111"),"SF","Hoffman Step 11",["A-111"]),R("Total supportable, high",av("A-112"),"SF","Hoffman Step 11",["A-112"]),R("Hoffman Phase 1 target",av("A-113"),"SF","Hoffman Phase1_Backsolve",["A-113"]),R("Spec near-term program (not market-supported)",av("A-020"),"SF","Ground Review",["A-020"])]); }
  if(fr==="FR-36") return [R("Rooms Menifee can add near term","125 – "+n0(av("A-150")),"rooms","Kosmont 2020",["A-150"]),R("Existing rooms in Menifee",av("A-151"),"rooms","Kosmont 2020 (spec says 173)",["A-151","A-032"]),R("HVS Murrieta stabilized occupancy",pct(av("A-152")),"","HVS 2022, 120 rooms",["A-152"]),R("HVS Murrieta stabilized ADR",av("A-153"),"$/night","HVS 2022",["A-153"]),R("HVS Lake Elsinore stabilized occupancy",pct(av("A-154")),"","HVS 2024, 120 rooms",["A-154"]),R("HVS Lake Elsinore stabilized ADR",av("A-155"),"$/night","HVS 2024",["A-155"]),R("Spec target ADR, 120-key hotel",av("A-034"),"$/night","Master spec Q7.5",["A-034"])];
  if(fr==="FR-37") return [["Employees (daytime workers)","jobs"],["Businesses","businesses"]].flatMap(([m,u])=>[["5-min",1],["10-min",2],["20-min",3],["Menifee City",4]].map(([g,i])=>R(m+" · "+g,ring(m,i),u,"Esri Business Summary 2026",[])));
  return [];
}
const EVIDENCE_COUNT = () => ["FR-30","FR-31","FR-32","FR-34","FR-35","FR-36","FR-37"].reduce((s,f)=>s+evidenceRows(f).length,0);
function retailCalc(scn){
  const R = B.evidence.retail;
  return R.cats.map(([c,dem,psf,cap,target])=>{ const caps=cap[scn]; const sales=dem.reduce((s,d,i)=>s+d*caps[i],0); const sf=sales/psf; return {c,dem,psf,caps,sales,sf,target,gap:sf-target,cov:sales/(target*psf),occ:R.occCost[c]}; });
}
PAGES.evidence = function(){
  const E = B.evidence, scn = S._evScn || "Base";
  const rows = retailCalc(scn), tot = k => rows.reduce((s,x)=>s+x[k],0);
  const all = ["Low","Base","High"].map(s=>({s, sf:retailCalc(s).reduce((a,x)=>a+x.sf,0), sales:retailCalc(s).reduce((a,x)=>a+x.sales,0)}));
  const dfmt = (m,v) => v==null?"—": E.demoMoney.includes(m)?usd(v): E.demoFmt[m]==="pct"?n2(v)+"%": E.demoFmt[m]==="dec"?n2(v): n0(v);
  const gapCls = t => /none|consistent/.test(t) ? "" : "warnrow";
  return head("Market Evidence vs. Spec","Figures from the Dec 19 Google Drive download (Dec 6 Scope of Work, Hoffman Step 11 retail model, Esri reports, hotel studies), shown next to the Nov 26 spec assumptions. Nothing in the spec baseline was overwritten.") + `
  <div class="alert">Every new figure is in the <a href="#assumptions">Assumptions Register</a> as A-031…A-036 (spec figures it is compared with) and A-100…A-155 (new evidence). This is early evidence for the consultant modules, not the consultant's Task 1-3 deliverable.</div>
  ${table([{h:"Topic",k:"a"},{h:"Spec says",k:"b"},{h:"New evidence says",k:"c"},{h:"Gap",k:"d"},{h:"Register",k:"e",raw:1},{h:"What it means",k:"f"}], E.variances.map(v=>({a:v[0],b:v[1],c:v[2],d:v[3],e:v[4]==="—"?"—":tag(v[4].split(/, /).flatMap(x=>{ const m=x.match(/^A-(\d+) to A-(\d+)$/); if(!m) return [x]; const o=[]; for(let i=+m[1];i<=+m[2];i++) o.push("A-"+i); return o; })),f:v[5],_cls:gapCls(v[3])})), {title:"Where the new evidence differs from the spec", id:"var"})}

  <section><h2>Retail: Hoffman Step 11 supportable SF</h2>
  <div class="toolbar"><div class="seg">${["Low","Base","High"].map(s=>`<button class="segb ${s===scn?"on":""}" data-evscn="${s}">${s}</button>`).join("")}</div><span class="fine">Capture-rate case from Hoffman's Assumptions tab. Base is the case the workbook reports.</span></div>
  <div class="kpis">
   ${kpi("Supportable retail SF ("+scn+")", n0(tot("sf"))+" SF", "Low "+n0(all[0].sf)+" · Base "+n0(all[1].sf)+" · High "+n0(all[2].sf), ["A-110","A-111","A-112"])}
   ${kpi("Captured sales ("+scn+")", usdM(tot("sales"))+"/yr", "Needed for the Phase 1 target: "+usdM(av("A-115")), ["A-114","A-115"], "CALCULATED")}
   ${kpi("Vs. Hoffman Phase 1 target", n0(tot("sf")-tot("target"))+" SF", `Target ${n0(tot("target"))} SF · coverage ${pct(tot("sales")/av("A-115"))}`, ["A-113"], "CALCULATED")}
   ${kpi("Vs. spec near-term program", n0(tot("sf")-av("A-020"))+" SF", `Spec ${n0(av("A-020"))} SF (A-020)`, ["A-020"], "CALCULATED")}
  </div>
  ${table([{h:"Category",k:"c"},{h:"Demand 0-5 / 5-10 / 10-20 min",k:"d",num:1},{h:"Capture rates",k:"cap",num:1},{h:"Captured sales",k:"s",num:1},{h:"Sales $/SF",k:"p",num:1},{h:"Supportable SF",k:"sf",num:1},{h:"Phase 1 target SF",k:"t",num:1},{h:"Surplus / (gap)",k:"g",num:1,raw:1},{h:"Occ. cost $/SF/yr",k:"o",num:1}],
    rows.map(x=>({c:x.c,d:x.dem.map(v=>"$"+n1(v/1e6)+"M").join(" / "),cap:x.caps.map(v=>pct(v)).join(" / "),s:usd(x.sales),p:"$"+n0(x.psf),sf:n0(x.sf),t:n0(x.target),g:`<span class="${x.gap<0?"badc":"good"}">${n0(x.gap)}</span>`,o:"$"+n2(x.psf*x.occ),_cls:x.gap<0?"":"hl"})),
    {title:"Supportable SF by category — "+scn, id:"ret", foot:{c:"<b>Total</b>",s:"<b>"+usd(tot("sales"))+"</b>",sf:"<b>"+n0(tot("sf"))+"</b>",t:"<b>"+n0(tot("target"))+"</b>",g:"<b class='badc'>"+n0(tot("sf")-tot("target"))+"</b>"}})}
  <div class="grid2"><div class="card"><h3>Supportable SF vs. Phase 1 target (${esc(scn)})</h3>${bars(rows.map(x=>({label:x.c,value:x.sf})),{fmt:v=>n0(v)+" SF"})}<p class="fine">Hoffman targets total ${n0(tot("target"))} SF.</p></div>
  <div class="card"><h3>Retail program figures compared</h3>${bars([{label:"Hoffman Low",value:all[0].sf,color:"var(--accent2)"},{label:"Hoffman Base",value:all[1].sf},{label:"Hoffman High",value:all[2].sf,color:"var(--accent2)"},{label:"Spec balanced (low end)",value:av("A-036"),color:"#c9a227"},{label:"Hoffman Phase 1 target",value:av("A-113"),color:"#c9a227"},{label:"Spec near-term program",value:av("A-020"),color:"#b3261e"},{label:"Spec market opportunity",value:av("A-024"),color:"#b3261e"}],{fmt:v=>n0(v/1000)+"k SF"})}</div></div>
  <div class="card"><h3>Notes on the model</h3><ul>${E.retail.notes.map(t=>`<li>${esc(t)}</li>`).join("")}</ul><span class="tags"><span class="tag src">${esc(SRC.HOFF)}</span></span></div>
  </section>

  <section><h2>Demographics and daytime population (Esri, 2026 / 2031)</h2>
  ${table([{h:"Metric",k:"m"},{h:"5-min drive",k:"a",num:1},{h:"10-min drive",k:"b",num:1},{h:"20-min drive",k:"c",num:1},{h:"Menifee City",k:"d",num:1}], E.demographics.map(r=>({m:r[0],a:dfmt(r[0],r[1]),b:dfmt(r[0],r[2]),c:dfmt(r[0],r[3]),d:dfmt(r[0],r[4])})), {title:"Drive-time profile", id:"demo"})}
  <p class="fine">${esc(E.demoNotes)} Daytime workers within 5 minutes are ${pct(av("A-127")/av("A-120"))} of residents (${n0(av("A-127"))} jobs vs ${n0(av("A-120"))} people). ${tag(["A-120","A-121","A-122","A-127"])}</p>
  ${table([{h:"Distance (mi)",k:"a",num:1},{h:"Street",k:"b"},{h:"Cross street",k:"c"},{h:"Year counted",k:"d",num:1},{h:"ADT",k:"e",num:1}], E.traffic.map(t=>({a:n2(t[0]),b:t[1],c:t[2],d:t[3],e:n0(t[4]),_cls:t[3]<2015?"warnrow":""})), {title:"Traffic counts nearest the site (Esri / Kalibrate)", id:"trf"})}
  <p class="fine">Shaded rows are counts older than 2015. The spec's 24,000-38,000 ADT for pad sites is above every nearby arterial count. ${tag(["A-035","A-141"])}</p>
  </section>

  <section><h2>Hospitality</h2>
  ${table([{h:"Study",k:"a"},{h:"Subject",k:"b"},{h:"Rooms",k:"c"},{h:"Stabilized occupancy",k:"d"},{h:"ADR",k:"e"},{h:"RevPAR",k:"f"},{h:"Conclusion",k:"g"}], E.hotels.map(h=>({a:h[0],b:h[1],c:h[2],d:h[3],e:h[4],f:h[5],g:h[6]})), {title:"Hotel studies in the Drive download", id:"htl"})}
  <p class="fine">Spec: 120-key boutique hotel on Core-3, target ADR $${n2(av("A-034"))}, existing Menifee supply ${n0(av("A-032"))} rooms at $${n2(av("A-033"))} ADR. The Murrieta and Lake Elsinore studies are nearby comparables, not studies of Hilltop. ${tag(["A-034","A-032","A-150","A-151","A-153","A-155"])}</p>
  </section>

  <section><h2>Dec 6 Scope of Work (Legacy)</h2>
  <div class="grid2"><div class="card"><h3>Project background</h3><ul>${E.sow.background.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>${tag(["A-100","A-101","A-102","A-103"])}</div>
  <div class="card"><h3>Outside the consultant's scope</h3><ul>${E.sow.outOfScope.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div></div>
  ${table([{h:"Task",k:"a"},{h:"Name",k:"b"},{h:"What it covers",k:"c"},{h:"Platform modules",k:"d"},{h:"Deliverable",k:"e"}], E.sow.tasks.map(t=>({a:t[0],b:t[1],c:t[2],d:t[3],e:t[4]})), {title:"Tasks and where they land in the platform", id:"sow"})}
  </section>
  <div class="srcfoot">${["SOW","HOFF","ESRI","KOS","HVS_M","HVS_LE"].map(k=>esc(SRC[k])).join(" • ")}</div>`;
};

PAGES.market = function(arg){
  const r=role();
  const hide = m => !CAN.pricing(r) && ["FR-38","FR-39","FR-41"].includes(m.fr);
  const mods = B.modules.filter(m=>!hide(m));
  const sel = mods.find(m=>m.fr===arg) || null;
  const rowsFor = m => {
    if(m.entity.startsWith("Competitor")) return S.imports.Competitor;
    if(m.fr==="FR-38"||m.fr==="FR-41") return S.imports.Parcel;
    const mm = S.imports.MarketMetric.filter(x=>x.module===m.fr), pl = S.imports.ProgramLine.filter(x=>x.module===m.fr || (["FR-35","FR-39","FR-40","FR-34"].includes(m.fr) && !x.module));
    return m.entity.includes("ProgramLine") ? (m.entity.includes("MarketMetric")? pl.concat(mm): pl) : mm;
  };
  if(!sel) return head("Market Study Modules","Modules FR-30 to FR-42 receive the consultant's Task 1-3 data package without code changes. Upload on the Data Import page.") + `
    <div class="mods">${mods.map(m=>{const n=rowsFor(m).length + (m.fr==="FR-30"?S.gis.length:0), ev=EVIDENCE_FOR[m.fr]; return `<a class="mod ${n?"has":""}" href="#market/${m.fr}"><div class="mfr">${m.fr} · Task ${esc(m.task)}</div><h3>${esc(m.name)}</h3><p>${esc(m.fields)}</p>${(()=>{const e=evidenceRows(m.fr).length; return `<span class="tag ${n?"cons":e?"calc":"warn"}">${n?n0(n)+" consultant records":e?n0(e)+" evidence figures":"Awaiting consultant deliverable"}</span>`})()}${ev?` <span class="tag calc">Early evidence: ${esc(ev)}</span>`:""}</a>`}).join("")}</div>
    <p class="fine">"Early evidence" means the Dec 19 Drive data (Esri, Hoffman Step 11, hotel studies) already covers part of this module. It is shown on <a href="#evidence">Market Evidence vs. Spec</a> and does not count as the consultant's Task 1-3 deliverable. Each module lists those figures until the consultant's data replaces them.</p>`;
  const rows = rowsFor(sel);
  let body = "";
  if(EVIDENCE_FOR[sel.fr]) body += `<div class="alert">Early evidence for this module from the Dec 19 Drive data: ${esc(EVIDENCE_FOR[sel.fr])}. <a href="#evidence">Open Market Evidence vs. Spec</a>.</div>`;
  const ev = evidenceRows(sel.fr);
  if(ev.length){ const fv=x=>typeof x.value==="number"?(x.unit==="$"||x.unit==="$/yr"||x.unit==="$/night"?usd(x.value):x.unit==="%"?n2(x.value)+"%":Number.isInteger(x.value)?n0(x.value):n2(x.value)):esc(x.value);
    body += table([{h:"Figure",k:"m"},{h:"Value",k:"v",num:1,raw:1},{h:"Unit",k:"u"},{h:"Source / note",k:"s"},{h:"Register",k:"r",raw:1}], ev.map(x=>({m:x.metric,v:fv(x),u:x.unit,s:x.source,r:x.ids.length?tag(x.ids):"—"})), {title:sel.name+" — early evidence figures (Dec 19 Drive data)", id:"modev"}); }
  if(sel.fr==="FR-30") body += gisMap();
  if(sel.fr==="FR-33" && rows.some(x=>x.lat&&x.long)) body += gisMap(rows);
  if(rows.length){
    const keys = Object.keys(rows[0]).filter(k=>!k.startsWith("_"));
    body += table(keys.map(k=>({h:k,k,num:B.numericFields.includes(k)})), rows.map(x=>Object.assign({},x,{_cls:/TEST/.test(x.status||x.source_id||"")?"testrow":""})), {title:sel.name+" data", id:"mod"});
    const numKey = ["value","sf","rlv","rlv_per_acre","rent","price_floor"].find(k=>rows.some(x=>x[k]!==""&&x[k]!=null&&!isNaN(x[k])));
    if(numKey){ const labKey = ["metric","use","name","apn"].find(k=>rows[0][k]!=null); body += `<div class="card"><h3>${esc(numKey)} by ${esc(labKey)}</h3>${bars(rows.slice(0,25).filter(x=>x[numKey]!=="").map(x=>({label:String(x[labKey]).slice(0,28)+(x.year?" "+x.year:""),value:Number(x[numKey])})),{fmt:v=>n0(v)})}</div>`; }
  } else if(!ev.length) body += `<div class="card"><div class="empty">No consultant data for ${esc(sel.fr)} yet. Expected from the ${esc(sel.entity)} template${sel.entity.includes("MarketMetric")?` with <code>module</code> = <code>${esc(sel.fr)}</code>`:""}.</div></div>`;
  return head(`${sel.fr} · ${esc(sel.name)}`, esc(sel.fields)+` <a href="#market">← all modules</a>`) + body;
};
function gisMap(points){
  const feats = []; S.gis.forEach(l=>(l.geojson.features||[]).forEach(f=>feats.push({f,layer:l.name,color:l.color})));
  if(points) points.filter(p=>p.lat&&p.long).forEach(p=>feats.push({f:{type:"Feature",properties:{name:p.name},geometry:{type:"Point",coordinates:[Number(p.long),Number(p.lat)]}},layer:"Competitors",color:"#b4532a"}));
  feats.push({f:{type:"Feature",properties:{name:"Hilltop District site"},geometry:{type:"Point",coordinates:[-117.1779,33.6531]}},layer:"Site",color:"#111"});
  const coords=[]; const walk=(c)=>{ if(typeof c[0]==="number") coords.push(c); else c.forEach(walk); };
  feats.forEach(x=>walk(x.f.geometry.coordinates));
  let [x0,y0,x1,y1]=[Math.min(...coords.map(c=>c[0])),Math.min(...coords.map(c=>c[1])),Math.max(...coords.map(c=>c[0])),Math.max(...coords.map(c=>c[1]))];
  const pad=Math.max(x1-x0,y1-y0,0.05)*0.08; x0-=pad;x1+=pad;y0-=pad;y1+=pad;
  const W=640,H=420, kx=Math.cos(33.65*Math.PI/180), sc=Math.min(W/((x1-x0)*kx),H/(y1-y0));
  const P=c=>[((c[0]-x0)*kx*sc).toFixed(1),(H-(c[1]-y0)*sc).toFixed(1)];
  const ring=r=>"M"+r.map(c=>P(c).join(",")).join("L")+"Z";
  const draw=x=>{const g=x.f.geometry, nm=esc((x.f.properties&&(x.f.properties.name||x.f.properties.NAME))||x.layer);
    if(g.type==="Point"){const [a,b]=P(g.coordinates); return `<circle cx="${a}" cy="${b}" r="${x.layer==="Site"?7:4.5}" fill="${x.color}" stroke="#fff"><title>${nm}</title></circle>${x.layer==="Site"?`<text x="${+a+9}" y="${+b+4}" class="cl">Hilltop site</text>`:""}`;}
    const polys = g.type==="Polygon"?[g.coordinates]:g.type==="MultiPolygon"?g.coordinates:[];
    if(g.type==="LineString") return `<path d="M${g.coordinates.map(c=>P(c).join(",")).join("L")}" fill="none" stroke="${x.color}" stroke-width="2"><title>${nm}</title></path>`;
    return polys.map(pl=>`<path d="${pl.map(ring).join("")}" fill="${x.color}" fill-opacity=".14" stroke="${x.color}" stroke-width="1.5" fill-rule="evenodd"><title>${nm}</title></path>`).join("");};
  const layers=[...new Set(feats.map(x=>x.layer))];
  return `<div class="card"><h3>Trade area & GIS layers</h3>${S.gis.length?"":`<p class="fine">No GIS layers loaded. Upload GeoJSON trade-area polygons on the Data Import page. The site point is at 33.6531, -117.1779 (I-215 / Garbani Rd).</p>`}
  <div class="legend">${layers.map(l=>{const c=feats.find(x=>x.layer===l).color; return `<label><input type="checkbox" checked data-layer="${esc(l)}"> <i style="background:${c}"></i>${esc(l)}</label>`}).join("")}</div>
  <svg class="map" viewBox="0 0 ${W} ${H}">${layers.map(l=>`<g data-g="${esc(l)}">${feats.filter(x=>x.layer===l).map(draw).join("")}</g>`).join("")}</svg></div>`;
}

PAGES.compare = function(){
  const th = S.settings.threshold;
  const rows = S.imports.Assumption.map(c=>{ const b=S.assumptions.find(a=>a.id===c.id && a.status!=="CONSULTANT INPUT" ) || B.assumptions.map(a=>({id:a[0],label:a[1],value:a[2],unit:a[3]})).find(a=>a.id===c.id);
    const bv=b?Number(b.value):NaN, cv=Number(c.value), dlt = b&&bv? (cv-bv)/Math.abs(bv) : NaN;
    return {id:c.id,label:c.label||(b&&b.label)||"",unit:c.unit||(b&&b.unit)||"",b:b?n2(bv):"new",c:n2(cv),d:isNaN(dlt)?"—":(dlt>0?"+":"")+pct(dlt),flag:!isNaN(dlt)&&Math.abs(dlt)>th?'<span class="tag warn">CHANGE &gt; '+pct(th)+'</span>':"",_cls:!isNaN(dlt)&&Math.abs(dlt)>th?"warnrow":""}; });
  const pl = S.imports.ProgramLine.filter(p=>B.blocks.some(b=>b.id===p.use));
  return head("Baseline vs. Consultant Comparison","Consultant figures (imported Assumption rows keyed by register id) compared with the platform baseline (FR-54).") + `
  <div class="toolbar"><label>Highlight threshold ± <input type="number" id="th" value="${th*100}" step="1" style="width:70px" ${CAN.edit(role())?"":"disabled"}> %</label></div>
  ${rows.length?table([{h:"ID",k:"id"},{h:"Figure",k:"label"},{h:"Unit",k:"unit"},{h:"Baseline",k:"b",num:1},{h:"Consultant",k:"c",num:1},{h:"Δ",k:"d",num:1},{h:"",k:"flag",raw:1}],rows,{title:"Register comparison",id:"cmpx"}):`<div class="card"><div class="empty">No consultant figures yet. Import an Assumption CSV whose <code>id</code> values match the register (e.g. A-020) to compare. New ids are added as new rows.</div></div>`}
  ${pl.length?`<div class="card"><h3>Program lines matched to blocks</h3>${table(B.templates.ProgramLine.map(k=>({h:k,k})),pl,{export:false})}</div>`:""}`;
};

PAGES.assumptions = function(arg){
  const r=role(), ed=CAN.edit(r);
  const q = (S._q||"").toLowerCase(), f=S._f||"";
  const list = S.assumptions.filter(a=>(!f||a.status===f)&&(!q||(a.id+" "+a.label+" "+a.source_doc+" "+a.model).toLowerCase().includes(q)));
  const hidePricing = !CAN.pricing(r);
  const shown = hidePricing ? list.filter(a=>!/^A-0(1|5|6)/.test(a.id)) : list;
  const cm = id => S.comments.filter(c=>c.id===id);
  return head("Assumptions Register","Every figure: id, value, unit, source document, model, as-of date, status and owner (FR-52). Edits are versioned (NFR-04).") + `
  <div class="toolbar"><input id="q" placeholder="Search id, label, source…" value="${esc(S._q||"")}"><select id="f"><option value="">All statuses</option>${STATUSES.map(s=>`<option ${s===f?"selected":""}>${s}</option>`).join("")}</select>
  ${CAN.export(r,S)?`<button class="btn sm ghost" id="expA">Export register CSV</button>`:""}${ed?`<button class="btn sm" id="addA">Add figure</button>`:""}</div>
  <div class="tbl-wrap"><table class="reg"><thead><tr><th>ID</th><th>Figure</th><th class="num">Value</th><th>Unit</th><th>Source</th><th>As of</th><th>Status</th><th>Owner</th><th>Notes</th></tr></thead><tbody>
  ${shown.map(a=>`<tr id="row-${esc(a.id)}" class="${arg===a.id?"hl":""}"><td><b>${esc(a.id)}</b></td><td>${esc(a.label)}<div class="fine">${esc(a.model)}</div></td>
   <td class="num">${ed?`<input class="cell" data-a="${esc(a.id)}" data-k="value" value="${esc(a.value)}">`:esc(typeof a.value==="number"?n2(a.value):a.value)}</td><td>${esc(a.unit)}</td><td title="${esc(SRC[a.source_doc]||a.source_doc)}">${esc(a.source_doc)}</td><td>${esc(a.as_of)}</td>
   <td>${ed?`<select class="cell" data-a="${esc(a.id)}" data-k="status">${STATUSES.map(s=>`<option ${s===a.status?"selected":""}>${s}</option>`).join("")}</select>`:stag(a.status)}</td><td>${esc(a.owner)}</td>
   <td>${cm(a.id).map(c=>`<div class="cm ${c.resolved?"res":""}"><b>${esc(c.by)}</b>: ${esc(c.text)} ${!c.resolved&&CAN.comment(r)?`<a href="#" data-resolve="${c.at}">resolve</a>`:c.resolved?"(resolved)":""}</div>`).join("")}${CAN.comment(r)?`<a href="#" data-cm="${esc(a.id)}" class="sm">+ note</a>`:""}</td></tr>`).join("")}
  </tbody></table></div>
  ${hidePricing?`<p class="fine">Cost basis, transaction and pricing figures are withheld in the City view.</p>`:""}
  <div class="card"><h3>Revision log</h3>${S.revisions.length?table([{h:"When",k:"at"},{h:"User",k:"user"},{h:"ID",k:"id"},{h:"Field",k:"k"},{h:"Old",k:"o"},{h:"New",k:"n"},{h:"Reason",k:"why"}],S.revisions.slice(0,50).map(x=>Object.assign({},x,{at:new Date(x.at).toLocaleString()})),{id:"rev"}):`<div class="empty">No edits yet.</div>`}</div>`;
};

PAGES.data = function(){
  const r=role(), up=CAN.upload(r);
  const counts = Object.entries(S.imports).map(([k,v])=>`<li><b>${k}</b>: ${n0(v.length)} rows</li>`).join("");
  return head("Data Import","Upload CSV datasets against the published templates; required fields, units and ranges are validated before import (FR-50). GIS layers as GeoJSON (FR-51).") + `
  ${up?"":`<div class="alert">Your role is read-only. Uploads are limited to Administrators, Analysts and Consultants.</div>`}
  <div class="grid2"><div class="card"><h3>1 · Download a template</h3><p class="fine">Each template is a CSV header row matching the data dictionary (SRS §5). Add <code>module</code> (e.g. FR-31) to MarketMetric rows so they land in the right module.</p>
   <div class="btnrow">${Object.keys(B.templates).map(t=>`<button class="btn sm ghost" data-tpl="${t}">${t}.csv</button>`).join("")}<button class="btn sm ghost" id="dict">Data dictionary</button></div></div>
   <div class="card"><h3>2 · Upload</h3>
   <div class="form"><label>Dataset<select id="ent">${Object.keys(B.templates).map(t=>`<option>${t}</option>`).join("")}</select></label>
   <label>Mode<select id="mode"><option value="append">Append</option><option value="replace">Replace dataset</option></select></label>
   <label>CSV file<input type="file" id="csv" accept=".csv,text/csv" ${up?"":"disabled"}></label></div>
   <div class="form"><label>GIS layer name<input id="gname" placeholder="Primary trade area"></label><label>Colour<input type="color" id="gcol" value="#2f5d8a"></label><label>GeoJSON file<input type="file" id="geo" accept=".geojson,.json" ${up?"":"disabled"}></label></div>
   <div id="vres"></div></div></div>
  <div class="grid2"><div class="card"><h3>Loaded datasets</h3><ul>${counts}<li><b>GIS layers</b>: ${S.gis.map(g=>esc(g.name)).join(", ")||"none"}</li></ul>
   ${CAN.edit(r)?`<button class="btn sm ghost" id="clearImp">Clear all imported data</button>`:""}</div>
   <div class="card"><h3>Acceptance test package</h3><p class="fine">Loads a small, clearly fictitious Task 1 sample (every row tagged TEST DATA) to prove that a consultant package imports without code changes and fills FR-30 to FR-40. Clear it before real data arrives.</p>${CAN.edit(r)?`<button class="btn sm" id="testpkg">Load test package</button>`:""}</div></div>`;
};

PAGES.documents = function(){
  const r=role();
  const base = [["Market Intelligence RFP (draft)","RFP","1.0","2026-11-26"],["Platform SRS v1.0","SRS","1.0","2026-11-26"],["Master Requirements, Data Guide & Advisory","MASTER","V1","2026-11-26"],["APN & Zoning Summary","APN","prelim","2026-11-26"]];
  return head("Document Library","Source documents and consultant deliverables with version history (FR-55). This prototype stores file metadata only; production stores files in access-controlled storage.") + `
  ${table([{h:"Document",k:"a"},{h:"Code",k:"b"},{h:"Version",k:"c"},{h:"Date",k:"d"}], base.map(x=>({a:x[0],b:x[1],c:x[2],d:x[3]})),{title:"Source documents",export:false})}
  <div class="card"><h3>Consultant deliverables</h3>
  ${S.docs.length?table([{h:"Task",k:"task"},{h:"Title",k:"title"},{h:"Version",k:"version"},{h:"File",k:"file"},{h:"Uploaded",k:"upload_date"},{h:"By",k:"by"},{h:"Accepted",k:"accepted"}],S.docs,{export:false}):`<div class="empty">No deliverables logged. Expected: D1 Project Discovery Conclusion, D2 Market-Driven Plan + Excel model, D3 Real Estate Strategy, D4 Supplemental intelligence handover.</div>`}
  ${CAN.upload(r)?`<div class="form"><label>Task<select id="dtask"><option>D1</option><option>D2</option><option>D3</option><option>D4</option><option>Optional</option></select></label><label>File (PDF / PPTX / XLSX)<input type="file" id="dfile" accept=".pdf,.pptx,.xlsx,.xls,.docx"></label></div>`:""}</div>`;
};

PAGES.issues = function(){
  return head("Open Items & Data Conflicts","Figures the source documents disagree on, and what resolves each. Resolve before publishing figures to partners or the City.") +
  table([{h:"Topic",k:"a"},{h:"What the documents say",k:"b"},{h:"Register",k:"c"},{h:"How to resolve",k:"d"}], B.conflicts.map(x=>({a:x[0],b:x[1],c:x[2],d:x[3]})), {title:"Open conflicts", id:"iss"}) +
  table([{h:"Topic",k:"a"},{h:"Decision",k:"b"},{h:"Register",k:"c",raw:1},{h:"What was wrong",k:"d"}], (B.resolved||[]).map(x=>({a:x[0],b:x[1],c:tag(x[2].split(/, /)),d:x[3]})), {title:"Resolved by Legacy (Dec 21 2026)", id:"res"}) + `
  <div class="card"><h3>Spec open items (SRS §7)</h3><ul><li>Document the remaining signed-in screens of the existing AI Studio app for v1.1.</li><li>Confirm residential baseline: 2,150 on-site units vs. ~2,500 (restated in the Dec 6 Scope of Work).</li><li>Site area settled at 105.19 gross acres (Legacy, Dec 21). The Dec 6 Scope of Work's ~108 ac should be updated to match.</li><li>Decide production hosting beyond Google AI Studio (custom domain, backups, audit logging).</li></ul></div>`;
};

PAGES.admin = function(){
  const admins = S.users.filter(u=>u.role==="admin"&&u.active).length;
  return head("Users, Roles & Audit Log","Authorized user directory, role assignment and the access audit trail (FR-06, SEC-03, NFR-02).") + `
  <div class="card"><h3>Authorized users</h3>
  <table><thead><tr><th>Email</th><th>Role</th><th>Status</th><th>NDA</th><th>Password</th><th></th></tr></thead><tbody>
  ${S.users.map((u,i)=>`<tr><td>${esc(u.email)}</td><td><select data-urole="${i}">${Object.keys(ROLES).map(k=>`<option value="${k}" ${k===u.role?"selected":""}>${ROLES[k].label}</option>`).join("")}</select></td>
  <td>${u.active?'<span class="tag ok">ACTIVE</span>':'<span class="tag old">DISABLED</span>'}</td><td>${u.nda?new Date(u.nda).toLocaleDateString():"—"}</td>
  <td>${u.pw?"Set":"Not set yet"}</td><td><button class="btn sm ghost" data-utog="${i}">${u.active?"Disable":"Enable"}</button> ${u.pw?`<button class="btn sm ghost" data-upw="${i}">Reset password</button>`:""}</td></tr>`).join("")}</tbody></table>
  <div class="form"><label>Email<input id="nu" type="email" placeholder="name@company.com"></label><label>Role<select id="nr">${Object.keys(ROLES).map(k=>`<option value="${k}">${ROLES[k].label}</option>`).join("")}</select></label><button class="btn" id="addu">Add user</button></div>
  <p class="fine">New users create their own password the first time they sign in. "Reset password" clears it so they can set a new one.</p><p class="fine">${admins} active Administrator${admins===1?"":"s"}. The last active Administrator cannot be disabled or downgraded.</p></div>
  <div class="card"><h3>Settings</h3><div class="form"><label><input type="checkbox" id="pexp" ${S.settings.partnerExport?"checked":""}> Partners / investors may export</label><label>Session timeout (min)<input type="number" id="tmo" value="${S.settings.timeoutMin}" min="5" max="240"></label>
  <label>Google OAuth Client ID (enables "Continue with Google")<input id="gcid" size="44" placeholder="1234-abc.apps.googleusercontent.com" value="${esc(S.settings.googleClientId||"")}"></label>
  <button class="btn sm ghost" id="backup">Download full backup (JSON)</button><label>Restore backup<input type="file" id="restore" accept=".json"></label></div></div>
  ${table([{h:"When",k:"at"},{h:"User",k:"user"},{h:"Action",k:"action"},{h:"Detail",k:"detail"}], S.audit.slice(0,300).map(a=>Object.assign({},a,{at:new Date(a.at).toLocaleString()})), {title:"Audit log (append-only)", id:"audit"})}`;
};

/* ---------- wiring ---------- */
function wire(page, arg){
  document.querySelectorAll("[data-csv]").forEach(b=>b.onclick=()=>{ const t=document.getElementById(b.dataset.csv); const rows=[...t.querySelectorAll("tr")].map(tr=>[...tr.children].map(td=>td.innerText.trim())); rows.unshift(["CONFIDENTIAL — HillTOP District — as of "+new Date().toLocaleDateString("en-US")+" — "+ROLES[role()].label]); download("hilltop-"+page+"-"+b.dataset.csv+".csv", toCSV(rows)); log("EXPORT_CSV", page+"/"+b.dataset.csv); });
  document.querySelectorAll("[data-print]").forEach(b=>{ if(FRAMED){ b.remove(); return; } b.onclick=()=>{ log("EXPORT_PDF", page); window.print(); }; });
  document.querySelectorAll("[data-evscn]").forEach(b=>b.onclick=()=>{ S._evScn=b.dataset.evscn; route(); });
  document.querySelectorAll("[data-scn]").forEach(b=>b.onclick=()=>{ S.draft.scenario=b.dataset.scn; save(); route(); });
  const sd=$("#saveDraft"); if(sd) sd.onclick=()=>{ S.scenarioVersions.unshift({at:new Date().toISOString(),by:S.session.email,s:S.draft.scenario,state:"draft",x:`fees ${pct(feePct(S.draft))}, target ${S.draft.target}, ${S.draft.strategy}`}); log("SCENARIO_DRAFT",S.draft.scenario); route(); };
  const pb=$("#publish"); if(pb) pb.onclick=()=>{ S.published={scenario:S.draft.scenario,at:new Date().toISOString(),by:S.session.email}; S.scenarioVersions.unshift({at:S.published.at,by:S.session.email,s:S.draft.scenario,state:"published",x:`fees ${pct(feePct(S.draft))}`}); log("SCENARIO_PUBLISH",S.draft.scenario); toast("Published "+S.draft.scenario+" scenario"); route(); };
  document.querySelectorAll("[data-d]").forEach(el=>el.onchange=()=>{ let v=el.value; if(el.dataset.pct!=null) v=Number(v)/100; S.draft[el.dataset.d]=v; save(); route(); });
  document.querySelectorAll("[data-layer]").forEach(cb=>cb.onchange=()=>{ const g=document.querySelector(`[data-g="${CSS.escape(cb.dataset.layer)}"]`); if(g) g.style.display=cb.checked?"":"none"; });
  const th=$("#th"); if(th) th.onchange=()=>{ S.settings.threshold=Number(th.value)/100; save(); route(); };
  if(page==="assumptions"){
    $("#q").oninput=e=>{ S._q=e.target.value; clearTimeout(wire.t); wire.t=setTimeout(()=>{route(); const q=$("#q"); q.focus(); q.setSelectionRange(q.value.length,q.value.length);},250); };
    $("#f").onchange=e=>{ S._f=e.target.value; route(); };
    document.querySelectorAll(".cell").forEach(el=>el.onchange=()=>{ const a=A(el.dataset.a), k=el.dataset.k, old=a[k];
      let nv = el.value; if(k==="value"){ if(isNaN(Number(nv))||nv===""){ toast("Value must be a number",1); el.value=old; return;} nv=Number(nv); }
      ask("Reason for changing "+a.id+" "+k+" (recorded in the revision log):", why=>{ a[k]=nv; S.revisions.unshift({at:new Date().toISOString(),user:S.session.email,id:a.id,k,o:String(old),n:String(nv),why:why||"(no reason given)",classification:a.status}); log("ASSUMPTION_EDIT",a.id+"."+k+": "+old+" → "+nv); route(); }); });
    document.querySelectorAll("[data-cm]").forEach(l=>l.onclick=e=>{ e.preventDefault(); ask("Note on "+l.dataset.cm+":", t=>{ if(t){ S.comments.push({id:l.dataset.cm,text:t,by:S.session.email,at:Date.now(),resolved:false}); log("COMMENT",l.dataset.cm); route(); } }); });
    document.querySelectorAll("[data-resolve]").forEach(l=>l.onclick=e=>{ e.preventDefault(); const c=S.comments.find(x=>String(x.at)===l.dataset.resolve); if(c){c.resolved=true; log("COMMENT_RESOLVED",c.id); route();} });
    const ex=$("#expA"); if(ex) ex.onclick=()=>{ download("hilltop-assumptions-register.csv", toCSV([B.templates.Assumption].concat(S.assumptions.map(a=>B.templates.Assumption.map(k=>a[k]))))); log("EXPORT_CSV","assumptions"); };
    const ad=$("#addA"); if(ad) ad.onclick=()=>{ modal(`<h3>Add figure</h3><label class="mlab">ID (e.g. A-200)<input class="minp" id="nid"></label><label class="mlab">Label<input class="minp" id="nlab"></label>`, m=>{ const id=m.querySelector("#nid").value.trim(); if(!id){ toast("Enter an id",1); return false; } if(A(id)){ toast("That id already exists",1); return false; } const label=m.querySelector("#nlab").value.trim()||id; S.assumptions.push({id,label,value:0,unit:"",source_doc:"",model:"",as_of:new Date().toLocaleDateString("en-CA"),status:"REQUIRES VALIDATION",owner:S.session.email}); log("ASSUMPTION_ADD",id); location.hash="#assumptions/"+id; }, "Add"); };
    if(arg){ const row=document.getElementById("row-"+arg); if(row) setTimeout(()=>row.scrollIntoView({block:"center"}),50); }
  }
  if(page==="data"){
    document.querySelectorAll("[data-tpl]").forEach(b=>b.onclick=()=>download(b.dataset.tpl+"_template.csv", B.templates[b.dataset.tpl].join(",")+"\n"));
    $("#dict").onclick=()=>download("hilltop-data-dictionary.csv", toCSV([["entity","field","type","required"]].concat(Object.entries(B.templates).flatMap(([e,fs])=>fs.map((f,i)=>[e,f,B.numericFields.includes(f)?"number":"text",i<2?"yes":"no"])))));
    const csv=$("#csv"); if(csv) csv.onchange=()=>{ const f=csv.files[0]; if(!f) return; f.text().then(t=>importCSV($("#ent").value, t, $("#mode").value, f.name)); };
    const geo=$("#geo"); if(geo) geo.onchange=()=>{ const f=geo.files[0]; if(!f) return; f.text().then(t=>{ try{ const g=JSON.parse(t); const fc=g.type==="FeatureCollection"?g:{type:"FeatureCollection",features:[g.type==="Feature"?g:{type:"Feature",properties:{},geometry:g}]}; if(!fc.features.length) throw new Error("no features"); S.gis.push({name:$("#gname").value||f.name,color:$("#gcol").value,geojson:fc}); log("GIS_UPLOAD",f.name+" ("+fc.features.length+" features)"); toast("GIS layer loaded"); route(); }catch(e){ $("#vres").innerHTML=`<div class="alert bad">Not valid GeoJSON: ${esc(e.message)}</div>`; } }); };
    const cl=$("#clearImp"); if(cl) cl.onclick=()=>askConfirm("Clear all imported consultant data and GIS layers?", ()=>{ Object.keys(S.imports).forEach(k=>S.imports[k]=[]); S.gis=[]; log("IMPORT_CLEAR"); route(); });
    const tp=$("#testpkg"); if(tp) tp.onclick=loadTestPackage;
  }
  if(page==="documents"){ const df=$("#dfile"); if(df) df.onchange=()=>{ const f=df.files[0]; if(!f) return; const task=$("#dtask").value; const v=S.docs.filter(d=>d.task===task).length+1; S.docs.unshift({task,title:f.name.replace(/\.[^.]+$/,""),version:"v"+v,file:f.name+" ("+n0(f.size/1024)+" KB)",upload_date:new Date().toISOString().slice(0,10),by:S.session.email,accepted:"pending"}); log("DELIVERABLE_UPLOAD",task+" "+f.name); route(); }; }
  if(page==="admin"){
    const adminsActive = ()=>S.users.filter(u=>u.role==="admin"&&u.active).length;
    document.querySelectorAll("[data-urole]").forEach(s=>s.onchange=()=>{ const u=S.users[s.dataset.urole]; if(u.role==="admin"&&s.value!=="admin"&&adminsActive()<=1){ toast("Cannot downgrade the last active Administrator",1); return route(); } log("ROLE_UPDATE",u.email+": "+u.role+" → "+s.value); u.role=s.value; route(); });
    document.querySelectorAll("[data-utog]").forEach(b=>b.onclick=()=>{ const u=S.users[b.dataset.utog]; if(u.active&&u.role==="admin"&&adminsActive()<=1) return toast("Cannot disable the last active Administrator",1); u.active=!u.active; log(u.active?"USER_ENABLED":"USER_DISABLED",u.email); route(); });
    $("#addu").onclick=()=>{ const e=$("#nu").value.trim().toLowerCase(); if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return toast("Enter a valid email",1); if(S.users.some(u=>u.email===e)) return toast("Already in the directory",1); S.users.push({email:e,name:e.split("@")[0],role:$("#nr").value,active:true,added:new Date().toISOString(),nda:false}); log("USER_CREATED",e+" as "+$("#nr").value); route(); };
    document.querySelectorAll("[data-upw]").forEach(b=>b.onclick=()=>{ const u=S.users[b.dataset.upw]; delete u.pw; log("PASSWORD_RESET",u.email); toast(u.email+" will create a new password at next sign-in"); route(); });
    $("#gcid").onchange=e=>{ const v=e.target.value.trim(); if(v && !/\.apps\.googleusercontent\.com$/.test(v)) return toast("That doesn't look like a Google OAuth Client ID (it ends in .apps.googleusercontent.com)",1); S.settings.googleClientId=v; log("SETTING","googleClientId="+(v?"set":"cleared")); toast(v?"Google sign-in enabled (works when hosted over https)":"Google sign-in turned off"); };
    $("#pexp").onchange=e=>{ S.settings.partnerExport=e.target.checked; log("SETTING","partnerExport="+e.target.checked); };
    $("#tmo").onchange=e=>{ S.settings.timeoutMin=Math.max(5,Number(e.target.value)||30); log("SETTING","timeout="+S.settings.timeoutMin); };
    $("#backup").onclick=()=>{ download("hilltop-platform-backup-"+new Date().toISOString().slice(0,10)+".json", JSON.stringify(Object.assign({},S,{session:null}),null,1),"application/json"); log("BACKUP"); };
    $("#restore").onchange=e=>{ const f=e.target.files[0]; if(!f) return; f.text().then(t=>{ try{ const o=JSON.parse(t); if(!o.assumptions||!o.users) throw 0; const sess=S.session; S=Object.assign(fresh(),o,{session:sess}); migrate(); log("RESTORE",f.name); route(); toast("Backup restored"); }catch(x){ toast("Not a platform backup file",1);} }); };
  }
}

function importCSV(entity, text, mode, fname){
  const fields = B.templates[entity], rows = parseCSV(text);
  const out = $("#vres");
  if(!rows.length){ out.innerHTML=`<div class="alert bad">The file is empty.</div>`; return; }
  const hdr = rows[0].map(h=>h.trim().toLowerCase());
  const missing = fields.slice(0,2).filter(f=>!hdr.includes(f));
  const unknown = hdr.filter(h=>!fields.includes(h));
  if(missing.length){ out.innerHTML=`<div class="alert bad">Missing required columns: ${missing.join(", ")}. Expected header: <code>${fields.join(",")}</code></div>`; log("IMPORT_REJECTED",entity+" "+fname+": missing "+missing.join(",")); return; }
  const errs=[], good=[];
  rows.slice(1).forEach((r,i)=>{ const o={}; hdr.forEach((h,j)=>{ if(fields.includes(h)||h==="module") o[h]=(r[j]||"").trim(); });
    const e=[]; fields.slice(0,2).forEach(f=>{ if(!o[f]) e.push(f+" is required"); });
    Object.keys(o).forEach(k=>{ if(B.numericFields.includes(k)&&o[k]!==""){ const v=Number(o[k].replace(/[$,%]/g,"")); if(isNaN(v)) e.push(k+" is not a number"); else o[k]=v; } });
    if(o.occupancy!==undefined&&o.occupancy!==""&&(o.occupancy<0||o.occupancy>100)) e.push("occupancy must be 0-100");
    if(o.lat!==undefined&&o.lat!==""&&(o.lat<32||o.lat>35)) e.push("lat outside Southern California");
    if(o.long!==undefined&&o.long!==""&&(o.long<-119||o.long>-115)) e.push("long outside Southern California");
    if(o.year!==undefined&&o.year!==""&&(o.year<2000||o.year>2060)) e.push("year out of range");
    if(entity==="Assumption"&&o.status&&!STATUSES.includes(o.status)) e.push("status must be one of the register statuses");
    if(entity==="Assumption"&&o.value!==undefined&&o.value!==""&&isNaN(Number(o.value))) e.push("value is not a number");
    if(e.length) errs.push("Row "+(i+2)+": "+e.join("; ")); else good.push(o); });
  if(errs.length){ out.innerHTML=`<div class="alert bad"><b>${errs.length} row(s) failed validation; nothing was imported.</b><ul>${errs.slice(0,15).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`; log("IMPORT_REJECTED",entity+" "+fname+": "+errs.length+" invalid rows"); return; }
  if(mode==="replace") S.imports[entity]=[];
  good.forEach(o=>{ o.status = o.status || (role()==="consultant"?"CONSULTANT INPUT":"REQUIRES VALIDATION"); });
  S.imports[entity]=S.imports[entity].concat(good);
  if(entity==="Assumption") good.forEach(o=>{ if(!A(o.id)) S.assumptions.push({id:o.id,label:o.label,value:Number(o.value),unit:o.unit,source_doc:o.source_doc,model:o.model,as_of:o.as_of,status:o.status||"CONSULTANT INPUT",owner:o.owner}); });
  log("IMPORT",entity+" "+fname+": "+good.length+" rows ("+mode+")"+(unknown.length?" ignored cols: "+unknown.join(","):""));
  out.innerHTML=`<div class="alert ok">Imported ${good.length} ${entity} rows.${unknown.length?" Ignored unknown columns: "+esc(unknown.join(", "))+".":""}</div>`;
  toast("Imported "+good.length+" rows");
}

function loadTestPackage(){
  const T="TEST DATA";
  const mm=[]; [["FR-31","Population (TEST)",[2031,2036,2041],[100000,110000,120000]],["FR-31","Households (TEST)",[2031,2036,2041],[33000,36000,39000]],["FR-36","Hotel ADR (TEST)",[2031],[150]],["FR-37","Supportable office SF (TEST)",[2031],[20000]],["FR-32","Resident spending potential (TEST)",[2031],[1000000]],["FR-30","Primary trade area households (TEST)",[2031],[30000]]].forEach(([m,met,ys,vs])=>ys.forEach((y,i)=>mm.push({module:m,metric:met,geography:"Test geography",year:y,value:vs[i],unit:"test",source_id:T,status:T})));
  const comps=[1,2,3].map(i=>({name:"Test Competitor "+String.fromCharCode(64+i),type:"Retail",lat:33.65+i*0.02,long:-117.18+i*0.015,sf:10000*i,units:"",keys:"",rent:2*i,occupancy:90,absorption:"",adr:"",revpar:"",flag:"",source_id:T,status:T}));
  const pl=B.retailCategories.slice(0,3).map((c,i)=>({use:c,phase:"1A",scenario:"Base",sf:10000*(i+1),units:"",keys:"",acres:"",rent:3,rlv_per_acre:"",feasibility:"now",status:T,source_id:T,module:"FR-35"}))
    .concat([{use:"Residential (TEST)",phase:"1A",scenario:"Base",sf:"",units:100,keys:"",acres:5,rent:"",rlv_per_acre:"",feasibility:"now",status:T,source_id:T,module:"FR-40"},{use:"Hotel (TEST)",phase:"2",scenario:"Base",sf:"",units:"",keys:50,acres:2,rent:"",rlv_per_acre:"",feasibility:"later",status:T,source_id:T,module:"FR-40"}]);
  S.imports.MarketMetric=S.imports.MarketMetric.concat(mm); S.imports.Competitor=S.imports.Competitor.concat(comps); S.imports.ProgramLine=S.imports.ProgramLine.concat(pl);
  S.imports.Assumption.push({id:"A-020",label:"Near-term modeled retail GLA",value:240000,unit:"SF",source_doc:"TEST",model:"Test package",as_of:"2026-12-05",status:T,owner:"Test"});
  S.gis.push({name:"Test trade area (TEST)",color:"#2f5d8a",geojson:{type:"FeatureCollection",features:[{type:"Feature",properties:{name:"Test polygon — not a real trade area"},geometry:{type:"Polygon",coordinates:[[[-117.26,33.60],[-117.10,33.60],[-117.08,33.71],[-117.25,33.72],[-117.26,33.60]]]}}]}});
  log("IMPORT","Acceptance test package (TEST DATA)"); toast("Test package loaded — every row is tagged TEST DATA"); route();
}

/* ---------- start ---------- */
if(OPEN_ACCESS){ if(!S.session || S.session.via!=="open") openSession(); boot(); }
else if(S.session && S.users.find(u=>u.email===S.session.email&&u.active) && Date.now()-S.session.last < S.settings.timeoutMin*60000) boot(); else { S.session=null; renderLanding(); }
window.HT_DEBUG = { blockCalc, solve, get S(){return S;} };
})();
