/* Doyles · Know your cut — behaviour. Requires assets/js/cut-data.js (window.ANIMALS). No dependencies. */
(function(){
const ANIMALS=window.ANIMALS;
const ORDER=["beef","pork","lamb","poultry"];
const PACKS=[{l:"500 g",kg:.5},{l:"1 kg",kg:1},{l:"2 kg",kg:2}];
const NS="http://www.w3.org/2000/svg";
const eur=v=>"€"+v.toFixed(2);
const state={animal:"beef",cut:null,pack:0,oos:false};

const tabsEl=document.getElementById("tabs"), plate=document.getElementById("plate"),
      selEl=document.getElementById("selected"), card=document.getElementById("card");

ORDER.forEach(k=>{
  const b=document.createElement("button");
  b.className="tab"; b.type="button"; b.role="tab"; b.id="tab-"+k; b.textContent=ANIMALS[k].label;
  b.setAttribute("aria-controls","map");
  b.addEventListener("click",()=>{ location.hash=k; });
  b.addEventListener("keydown",e=>{
    const i=ORDER.indexOf(k), d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;
    if(d){ e.preventDefault(); const n=ORDER[(i+d+ORDER.length)%ORDER.length]; location.hash=n; document.getElementById("tab-"+n).focus(); }
  });
  tabsEl.appendChild(b);
});

function el(tag,attrs){ const n=document.createElementNS(NS,tag); for(const a in attrs) n.setAttribute(a,attrs[a]); return n; }

function renderAnimal(){
  const A=ANIMALS[state.animal];
  ORDER.forEach(k=>{ const t=document.getElementById("tab-"+k); t.setAttribute("aria-selected",k===state.animal); t.tabIndex=k===state.animal?0:-1; });
  document.getElementById("title").textContent=A.title;
  document.getElementById("subtitle").textContent=A.sub;
  document.getElementById("crumbAnimal").textContent=A.label;
  document.getElementById("map").setAttribute("aria-labelledby","tab-"+state.animal);

  plate.innerHTML="";
  const defs=el("defs",{});
  const mask=el("mask",{id:"cutMask",maskUnits:"userSpaceOnUse",x:0,y:0,width:866,height:556});
  mask.appendChild(el("rect",{x:0,y:0,width:866,height:556,fill:"#fff"}));
  const hole=el("path",{id:"hole",fill:"#000"}); mask.appendChild(hole);
  defs.appendChild(mask); plate.appendChild(defs);
  plate.appendChild(el("image",{href:A.img,x:A.chart.x,y:A.chart.y,width:819,height:510.267,preserveAspectRatio:"none"}));
  plate.appendChild(el("rect",{class:"dim",x:A.dim.x,y:A.dim.y,width:827,height:518.267,fill:"#17191c","fill-opacity":.6,mask:"url(#cutMask)"}));
  A.cuts.forEach((c,i)=>{
    const p=el("path",{class:"hit",d:c.d,transform:`translate(${c.x} ${c.y})`,tabindex:0,role:"button","aria-label":c.n});
    p.addEventListener("mouseenter",()=>selectCut(c.n));
    p.addEventListener("click",()=>selectCut(c.n));
    p.addEventListener("focus",()=>selectCut(c.n));
    p.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key===" "){e.preventDefault();selectCut(c.n);} });
    plate.appendChild(p);
  });
  const cutsEl=document.getElementById("cuts"); cutsEl.innerHTML="";
  A.cuts.forEach(c=>{ const b=document.createElement("button"); b.type="button"; b.className="cutchip"; b.textContent=c.n; b.dataset.cut=c.n;
    b.addEventListener("click",()=>selectCut(c.n)); cutsEl.appendChild(b); });
  state.cut=null; selectCut(A.start,true);
}

function selectCut(name,initial){
  if(state.cut===name && !initial) return;
  state.cut=name; state.pack=0;
  const A=ANIMALS[state.animal], i=A.cuts.findIndex(c=>c.n===name), c=A.cuts[i];
  document.getElementById("hole").setAttribute("d",c.d);
  document.getElementById("hole").setAttribute("transform",`translate(${c.x} ${c.y})`);
  plate.querySelectorAll(".hit").forEach(h=>h.setAttribute("aria-pressed",h.getAttribute("aria-label")===name));
  document.querySelectorAll(".cutchip").forEach(b=>b.setAttribute("aria-pressed",b.dataset.cut===name));
  const pad=n=>String(n).padStart(2,"0");
  selEl.innerHTML=`<div class="cut"><span class="idx">${pad(i+1)} / ${pad(A.cuts.length)}</span><span class="name">${c.n}</span></div>
    <div class="guidance"><div class="fact"><span class="k">At the counter</span><span class="v">${c.counter}</span></div>
    <div class="fact"><span class="k">In the kitchen</span><span class="v">${c.kitchen}</span></div></div>`;
  replay(selEl);
  renderCard();
}

function replay(n){ n.classList.remove("fade"); void n.offsetWidth; n.classList.add("fade"); }

const CUE=`<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3.5 10.5h10c0 2.6-2.2 4.5-5 4.5s-5-1.9-5-4.5Z" stroke="#c8a56c" stroke-width="1.75" stroke-linejoin="round"/><path d="M13.5 12.5h3.5M6.5 5v3M9.5 5v3" stroke="#c8a56c" stroke-width="1.75" stroke-linecap="round"/></svg>`;

function renderCard(){
  const A=ANIMALS[state.animal], c=A.cuts.find(x=>x.n===state.cut), p=c.p;
  let pack="", price="";
  if(p.type==="fixed"){
    pack=`<div class="pack"><span class="label">500 g pack</span><span class="note">Fixed pack weight</span></div>`;
    price=`<span class="now">${eur(p.price)}</span><span class="unit">${eur(p.kg)} / kg</span>`;
  } else if(p.type==="variable"){
    pack=`<div class="pack"><span class="label">Approx. 1 kg</span><span class="note">Weight may vary</span></div>`;
    price=`<span class="now">Est. ${eur(p.price)}</span><span class="unit">${eur(p.kg)} / kg</span>`;
  } else {
    pack=`<div class="pack selector"><span class="note">Choose pack size</span><div class="chips" role="group" aria-label="Pack size">${
      PACKS.map((s,i)=>`<button type="button" class="chip" data-i="${i}" aria-pressed="${i===state.pack}">${s.l}</button>`).join("")}</div></div>`;
    price=`<span class="now">${eur(p.kg*PACKS[state.pack].kg)}</span><span class="unit">${eur(p.kg)} / kg</span>`;
  }
  if(state.oos){
    if(p.type==="selector") pack=`<div class="pack"><span class="label">500 g pack</span><span class="note">Fixed pack weight</span></div>`;
    price=`<span class="oos-label">Out of stock</span>`;
  }
  card.className="card"+(state.oos?" oos":"");
  card.innerHTML=`<div class="photo"><img src="assets/img/products/${p.img}.webp" alt="${p.name}" width="307" height="176"></div>
    <div class="details">
      <div class="product"><h2 class="pname">${p.name}</h2><span class="cue">${CUE}${p.cue}</span></div>
      ${pack}
      <div class="buy"><div class="price">${price}</div>
        <button type="button" class="btn${state.oos?" outline":""}" id="buyBtn">${state.oos?"Subscribe for updates":"Add to Basket"}</button></div>
    </div>`;
  replay(card);
  card.querySelectorAll(".chip").forEach(b=>b.addEventListener("click",()=>{ state.pack=+b.dataset.i; renderCard(); card.querySelector(`.chip[data-i="${state.pack}"]`).focus(); }));
  const btn=document.getElementById("buyBtn");
  btn.addEventListener("click",()=>{
    const orig=btn.textContent; btn.textContent=state.oos?"We’ll email you":"Added to basket"; btn.classList.add("done"); btn.disabled=true;
    setTimeout(()=>{ btn.textContent=orig; btn.classList.remove("done"); btn.disabled=false; },1400);
  });
}

document.getElementById("oosToggle").addEventListener("change",e=>{ state.oos=e.target.checked; renderCard(); });

function fromHash(){ let h=location.hash.slice(1); if(h==="chicken") h="poultry"; state.animal=ANIMALS[h]?h:"beef"; renderAnimal(); }
window.addEventListener("hashchange",fromHash);
fromHash();
})();
