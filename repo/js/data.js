// Shared demo content: visual decoration, menu catalog, and image paths.
const MARK=`<svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#FC8019"/><path d="M9 14a7 7 0 0 1 13-2M23 18a7 7 0 0 1-13 2" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M21 8l2 4-4 1M11 24l-2-4 4-1" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const deco=(a,c)=>`<div class="decw ${c||""}" aria-hidden="true">${a.map(x=>`<span class="fl" style="left:${x[1]}%;top:${x[2]}%;font-size:${x[3]}px;animation-delay:${x[4]}s">${x[0]}</span>`).join("")}</div>`;
const HOME=[["🍕",6,5,56,0],["🍔",76,9,50,.8],["🍟",84,50,42,1.6],["🌿",8,56,30,.4],["⭐",48,3,22,1.2],["🛵",8,82,42,2],["🥗",78,84,44,.6],["✨",30,30,20,1.9]],HERO=[["🍕",80,2,34,0],["🍔",88,62,30,1.2],["⭐",66,74,16,.6]],MD=[["🍕",84,10,34,0],["🍔",92,50,28,1.1],["⭐",76,60,16,.5]];
const CONF=`<div class="conf" aria-hidden="true">${[..."🎉✨🍕🍔🥗⭐🍟🎊"].map((e,i)=>`<span style="--x:${(i-3.5)*38}px;--d:${i*40}ms">${e}</span>`).join("")}</div>`;

const IMG = {
  "pr": "assets/images/paneer-tikka-wrap.png",
  "pt": "assets/images/paneer-tikka-wrap.png",
  "ar": "assets/images/pr.jpg",
  "cb": "assets/images/cb.jpg",
  "rb": "assets/images/rb.jpg",
  "vbiry": "assets/images/veg-biryani.jpg",
  "mp": "assets/images/mp.jpg",
  "fp": "assets/images/mp.jpg",
  "gb": "assets/images/garlic-bread.jpg",
  "md": "assets/images/masala-dosa.jpg",
  "mmd": "assets/images/masala-dosa.jpg",
  "is": "assets/images/idli-sambar.jpg",
  "vb": "assets/images/vb.jpg",
  "cvb": "assets/images/veggie-burger.jpg",
  "cf": "assets/images/cf.jpg",
  "r_ck": "assets/images/r_ck.jpg",
  "r_fj": "assets/images/r_fj.jpg",
  "r_pc": "assets/images/r_pc.jpg",
  "r_bh": "assets/images/r_bh.jpg",
  "r_ss": "assets/images/r_ss.jpg",
  "hero": "assets/images/hero.jpg",
  "brand": "assets/images/brand.jpg"
};

const R=[
{id:"ck",n:"Campus Kitchen",r:4.3,eta:"25–30 min",i:[["pr","Paneer Roll",120,"Rolls","🌯"],["ar","Aloo Tikki Roll",90,"Rolls","🥙"],["pt","Paneer Tikka Wrap",149,"Rolls","🌯"]]},
{id:"fj",n:"The Food Junction",r:4.1,eta:"30–35 min",i:[["cb","Chole Rice Bowl",130,"Bowls","🍛"],["rb","Rajma Rice Bowl",120,"Bowls","🥣"],["vbiry","Veg Biryani",160,"Bowls","🍚"]]},
{id:"pc",n:"Pizza Corner",r:4.4,eta:"30–40 min",i:[["mp","Margherita Pizza",179,"Pizza","🍕"],["gb","Garlic Bread",89,"Pizza","🥖"],["fp","Farmhouse Pizza",239,"Pizza","🍕"]]},
{id:"ss",n:"South Spice",r:4.5,eta:"20–25 min",i:[["md","Masala Dosa",110,"South Indian","🥞"],["is","Idli Sambar",80,"South Indian","🍚"],["mmd","Mysore Masala Dosa",130,"South Indian","🥞"]]},
{id:"bh",n:"Burger House",r:4.0,eta:"25–30 min",i:[["vb","Veg Burger",99,"Burgers","🍔"],["cf","Cheese Fries",79,"Burgers","🍟"],["cvb","Crispy Veg Burger",129,"Burgers","🍔"]]}];
const IT={};R.forEach(r=>r.i.forEach(a=>IT[a[0]]={id:a[0],n:a[1],p:a[2],c:a[3],e:a[4],rid:r.id,rn:r.n}));
const CATS=["All","Rolls","Bowls","Pizza","South Indian","Burgers"];
