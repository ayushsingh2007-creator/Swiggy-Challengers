// Shared formatting, credit, cart, and persistence helpers.
const emv=id=>IMG[id]?`<img src="${IMG[id]}" alt="${IT[id].n}" loading="lazy">`:IT[id].e;
const inr=n=>"₹"+Number(n).toLocaleString("en-IN");
const fmtT=m=>{const h=Math.floor(m/60),mm=m%60;return(h%12||12)+":"+String(mm).padStart(2,"0")+" "+(h<12?"AM":"PM")};
const today=()=>new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",timeZone:"Asia/Kolkata"});
const iso=()=>new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Kolkata"});
const base=42,skips=()=>base+(S.skipped?1:0),issued=()=>base*S.cfg.credit+(S.skipped&&S.credit?S.credit.amount:0);
const cst=()=>!S.credit?"none":S.credit.reversed?"reversed":S.credit.used>=S.credit.amount?"used":S.t>=END?"expired":"available";
const avail=()=>cst()=="available"?S.credit.amount-S.credit.used:0;
const cnt=()=>Object.values(S.cart).reduce((a,b)=>a+b,0);
function calc(){let sub=0;for(const k in S.cart)sub+=IT[k].p*S.cart[k];const del=sub?20:0,tax=sub?Math.round(sub/15):0,gross=sub+del+tax,applied=Math.min(avail(),gross);return{sub,del,tax,gross,applied,total:gross-applied,rem:avail()-applied}}
function toast(m){const d=document.createElement("div");d.className="toast";d.setAttribute("role","status");d.textContent=m;document.body.appendChild(d);setTimeout(()=>d.remove(),2400)}
function commit(){DB.save(S);render()}
const go=h=>{location.hash=h};
// ---- Actions ----
