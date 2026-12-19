// Demo state and browser-local persistence.
const KEY="skipswap_demo_v1",CUT=960,END=1439;
const D0=()=>({t:930,skipped:false,credit:null,cart:{},rest:null,order:null,stage:0,cfg:{cost:30,credit:30}});
const DB={load(){try{const s=JSON.parse(localStorage.getItem(KEY));return s&&s.cfg?s:D0()}catch(e){return D0()}},save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}};
// ---- Swiggy adapter (mock only: no live MCP, no real orders) ----

let S=DB.load(),U={q:"",cat:"All",modal:null};
