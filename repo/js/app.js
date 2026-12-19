// User actions, events, routes, and rendering.
const A={
go:v=>go(v),
bell:()=>toast("No new notifications"),
skipAsk:()=>{if(S.skipped||S.t>=CUT)return toast("Cutoff passed");U.modal={t:"Are you sure you want to skip tonight’s dinner?",b:"You will get "+inr(S.cfg.credit)+" illustrative credit, valid until tonight.",ok:"Confirm Skip",a:"skipOk",no:"Go Back"};render()},
skipOk:()=>{U.modal=null;if(S.skipped||S.t>=CUT)return render();S.skipped=true;if(!S.credit)S.credit={amount:S.cfg.credit,used:0,reversed:false};else S.credit.reversed=false;U.just=true;commit()},
undo:()=>{if(S.t>=CUT)return toast("Cutoff passed. Undo is closed.");if(S.credit&&S.credit.used>0)return toast("Credit already used in an order, so this skip can’t be undone.");S.skipped=false;if(S.credit)S.credit.reversed=true;U.just=false;commit();toast("Skip undone. Meal is registered again.")},
use:()=>go("browse"),
cat:v=>{U.cat=v;render()},
add:v=>{const it=IT[v];if(S.rest&&S.rest!=it.rid&&cnt()){S.cart={};toast("Cart switched to "+it.rn)}S.rest=it.rid;S.cart[v]=(S.cart[v]||0)+1;commit()},
dec:v=>{if(S.cart[v]>1)S.cart[v]--;else delete S.cart[v];if(!cnt())S.rest=null;commit()},
place:()=>{if(!cnt())return;const c=calc(),items=Object.keys(S.cart).map(k=>({n:IT[k].n,q:S.cart[k],p:IT[k].p}));S.order={id:"DEMO-"+Math.floor(10000+Math.random()*89999),rest:IT[Object.keys(S.cart)[0]].rn,items,...c};if(S.credit)S.credit.used+=c.applied;S.cart={};S.rest=null;S.stage=0;commit();go("order")},
adv:()=>{if(S.stage<3)S.stage++;commit()},
close:()=>{U.modal=null;render()},
preset:v=>{S.t=+v;commit()},
ask:v=>{const m={all:["Reset the whole demo?","Skips, credits, cart and orders return to the starting state."],skip:["Reset skip count?","Tonight’s skip and its credit are cleared."],cred:["Reset credits?","The credit returns to unused. Any simulated order stays."],ord:["Reset simulated orders?","The order and cart are cleared and used credit is restored."]}[v];U.modal={t:m[0],b:m[1],ok:"Yes, reset",a:"do",v,no:"Cancel"};render()},
do:v=>{U.modal=null;if(v=="all")S=D0();if(v=="skip"){S.skipped=false;S.credit=null;S.order=null}if(v=="cred"&&S.credit){S.credit.used=0;S.credit.reversed=!S.skipped}if(v=="ord"){S.order=null;S.cart={};S.rest=null;if(S.credit)S.credit.used=0}if(v=="all")location.hash="home";commit();toast("Reset done")}
};
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(b&&!b.disabled&&A[b.dataset.a])A[b.dataset.a](b.dataset.v)});
document.addEventListener("input",e=>{if(e.target.id=="q"){U.q=e.target.value;document.getElementById("list").innerHTML=list()}});
document.addEventListener("change",e=>{const t=e.target;if(t.dataset.ch=="time"){if(!t.value)return;const[h,m]=t.value.split(":");S.t=Math.min(END,h*60+ +m);commit()}if(t.dataset.ch=="cost"||t.dataset.ch=="credit"){S.cfg[t.dataset.ch]=Math.max(0,+t.value||0);commit()}if(t.dataset.ch=="date"){t.value=iso();toast("Demo data covers tonight only")}});
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&U.modal){U.modal=null;render()}});window.addEventListener("hashchange",render);window.addEventListener("storage",()=>{S=DB.load();render()});

let lastH=null;function render(){const h=location.hash.slice(1)||"home",f=V[h]||vHome,y=window.scrollY;document.body.dataset.view=h;document.getElementById("app").innerHTML=`<div class="demo"><b>DEMO MODE</b> · demo clock ${fmtT(S.t)} · illustrative data only <a href="#demo-guide">Guide</a><button class="rst" data-a="ask" data-v="all">Reset demo</button></div>`+f()+modal();if(h!==lastH){window.scrollTo(0,0);lastH=h}else window.scrollTo(0,y);const mb=document.querySelector(".md .btn");if(mb)mb.focus()}
render();
