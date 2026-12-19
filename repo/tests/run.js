const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
let html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
let bundledScripts='';
for(const src of ['js/data.js','js/state.js','js/helpers.js','js/views.js','js/app.js']){
 const code=fs.readFileSync(require('path').join(__dirname,'..',src),'utf8');
 html=html.replace(`<script defer src="${src}"></script>`, '');
 bundledScripts+=`<script>${code}</script>`;
}
html=html.replace('</body>',`${bundledScripts}</body>`);
const errs=[];let pass=0,fail=0;
const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL:',m))};
function boot(saved,hash){const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(e.message));vc.on('error',e=>errs.push(String(e)));
 return new JSDOM(html,{runScripts:'dangerously',url:'https://x.test/'+(hash||''),virtualConsole:vc,beforeParse(w){w.scrollTo=()=>{};if(saved)w.localStorage.setItem('skipswap_demo_v1',saved)}}).window}
const tick=()=>new Promise(r=>setTimeout(r,15));
async function go(w,h){w.location.hash=h;await tick()}
const txt=w=>w.document.getElementById('app').textContent;
const click=(w,a,v)=>{const s=v!==undefined?`[data-a="${a}"][data-v="${v}"]`:`[data-a="${a}"]`;const b=w.document.querySelector(s);if(!b)throw new Error('no btn '+s);b.click()};
(async()=>{
let w=boot();
// 1 home & routes
ok(txt(w).includes('Continue as Student'),'welcome');
for(const r of ['student','browse','cart','order','manager','impact','demo-settings','demo-guide','bogus']){await go(w,r);ok(w.document.getElementById('app').innerHTML.length>200,'route '+r)}
await go(w,'student');
ok(txt(w).includes('Registered')&&txt(w).includes('Paneer curry'),'student home');
// 2 skip
click(w,'skipAsk');ok(w.document.querySelector('.ov'),'modal');
click(w,'close');ok(!w.document.querySelector('.ov'),'modal closes');
click(w,'skipAsk');click(w,'skipOk');
ok(txt(w).includes('Dinner skipped successfully')&&txt(w).includes('₹30'),'skip success');
w.eval('A.skipOk();A.skipOk()');
ok(w.eval('S.credit.amount')==30&&w.eval('skips()')==43,'no duplicate skip/credit');
await go(w,'manager');let t=txt(w);
ok(t.includes('258')===false&&t.includes('257')&&t.includes('₹1,290'),'manager updated: '+t.match(/Registered headcount.*?Total credit issued/)?.[0]);
// 10 undo
await go(w,'student');click(w,'undo');ok(w.eval('S.skipped')===false&&w.eval('cst()')=='reversed','undo');
await go(w,'manager');ok(txt(w).includes('258'),'manager reversed');
await go(w,'student');click(w,'skipAsk');click(w,'skipOk');
ok(w.eval('cst()')=='available'&&w.eval('S.credit.amount')==30&&w.eval('S.credit.used')==0,'re-skip reuses single credit');
// browse/cart
await go(w,'browse');click(w,'add','pr');click(w,'add','pr');click(w,'dec','pr');
ok(w.eval('S.cart.pr')==1,'add/remove');
await go(w,'cart');let c=w.eval('calc()');
ok(c.sub==120&&c.del==20&&c.tax==8&&c.applied==30&&c.total==118,'calc '+JSON.stringify(c));
await go(w,'browse');click(w,'add','md');ok(w.eval('Object.keys(S.cart).join()')=='md'&&w.eval('S.rest')=='ss','restaurant switch');
click(w,'dec','md');ok(w.eval('S.rest')===null,'empty cart clears rest');
await go(w,'cart');ok(txt(w).includes('Your cart is empty'),'empty state');
await go(w,'browse');click(w,'add','pr');click(w,'add','pr');
// search
const q=w.document.getElementById('q');q.value='zzz';q.dispatchEvent(new w.Event('input',{bubbles:true}));
ok(w.document.getElementById('list').textContent.includes('No dishes match'),'search no match in same list');
q.value='Pizza';q.dispatchEvent(new w.Event('input',{bubbles:true}));ok(w.document.getElementById('list').textContent.includes('Margherita'),'search');
q.value='';q.dispatchEvent(new w.Event('input',{bubbles:true}));
click(w,'cat','Burgers');ok(!w.document.getElementById('list').textContent.includes('Pizza'),'category filter');
// order
await go(w,'cart');click(w,'place');await tick();
ok(w.location.hash=='#order'&&txt(w).includes('Not a real Swiggy order')&&/DEMO-\d{5}/.test(txt(w)),'order placed');
c=w.eval('S.order');ok(c.applied==30&&c.total==c.gross-30&&w.eval('S.credit.used')==30&&w.eval('cst()')=='used','credit used once');
for(let i=0;i<4;i++)click(w,'adv');ok(w.eval('S.stage')==3&&txt(w).includes('delivered'),'tracking');
await go(w,'student');click(w,'undo');ok(w.eval('S.skipped')===true,'undo blocked after credit used');
// refresh
const saved=w.localStorage.getItem('skipswap_demo_v1');let w2=boot(saved,'#manager');
ok(w2.eval('skips()')==43&&w2.eval('S.credit.used')==30&&txt(w2).includes('₹1,290'),'refresh keeps data');
// cutoff
w=boot();w.eval('S.t=990;commit()');await go(w,'student');
ok(w.document.querySelector('[data-a="skipAsk"]').disabled&&txt(w).includes('Cutoff passed'),'cutoff disables');
w.eval('A.skipOk()');ok(w.eval('S.skipped')===false,'cutoff guard');
// expiry
w=boot();w.eval('A.skipOk()');w.eval('S.t=1439;commit()');await go(w,'browse');
ok(w.eval('cst()')=='expired'&&w.eval('avail()')==0&&txt(w).includes('No Skip'),'expiry');
await go(w,'cart');w.eval('A.add("pr")');let c2=w.eval('calc()');ok(c2.applied==0&&c2.total==c2.gross,'no credit after expiry');
// resets
w.eval('S.t=930;A.do("all")');ok(w.eval('S.skipped')===false&&w.eval('S.credit')===null,'reset all');
// settings time input
await go(w,'demo-settings');const ti=w.document.querySelector('[data-ch=time]');ti.value='';ti.dispatchEvent(new w.Event('change',{bubbles:true}));ti.value='16:30';ti.dispatchEvent(new w.Event('change',{bubbles:true}));ok(w.eval('S.t')==990,'time input');

// ---- Prompt 4 checks
w=boot();
ok(txt(w).includes('prepaid student')&&txt(w).includes('Earn ₹30 demo credit')&&txt(w).includes('Not a real')===false,'welcome explains concept');
await go(w,'student');ok(txt(w).includes('Earn ₹30 credit for tonight'),'credit visible before skip');
click(w,'skipAsk');click(w,'skipOk');
await go(w,'manager');ok(txt(w).includes('Live activity')&&txt(w).includes('expected diners now 257'),'manager feed');
await go(w,'browse');ok(txt(w).includes('₹30 Skip & Swap credit available'),'browse credit banner');
click(w,'add','pr');ok(txt(w).includes('View cart · 1 items · ₹120'),'sticky cart bar');
await go(w,'cart');click(w,'place');await tick();
await go(w,'manager');ok(txt(w).includes('Demo order DEMO-'),'order in feed');
await go(w,'impact');ok(txt(w).includes('Illustrative pilot impact')&&txt(w).includes('129'),'impact labelled + order counted');
// reset from the demo bar
click(w,'ask','all');ok(w.document.querySelector('.ov'),'reset asks to confirm');
click(w,'do','all');await tick();
ok(w.location.hash=='#home'&&w.eval('S.skipped')===false&&w.eval('S.t')==930&&w.eval('S.order')===null&&w.eval('cnt()')==0,'reset returns to clean start');
await go(w,'manager');ok(txt(w).includes('No student action yet')&&txt(w).includes('258'),'dashboard back to baseline');
// guide page + full reliability: run journey twice after reset
for(let r=0;r<2;r++){w.eval('A.do("all")');await tick();await go(w,'student');click(w,'skipAsk');click(w,'skipOk');w.eval('A.add("pr");A.place()');await tick();ok(w.eval('skips()')==43&&w.eval('S.order.total')==118,'repeatable run '+r)}
// mentions of real orders
const all=html.replace(/data:image[^"]+/g,'');ok(!/real swiggy order placed|order placed with swiggy/i.test(all),'no real-order claims');
ok((all.match(/Not a real Swiggy order/g)||[]).length>=1,'demo order label present');

console.log('pass',pass,'fail',fail,'errors',errs);
})().catch(e=>{console.log('CRASH',e.message)});
