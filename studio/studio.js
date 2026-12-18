import "./contact.js";
import {cabin} from "./cabin.js";
import {estimate} from "./estimate.js";
import {setupGuide} from "./guide.js";
const $=id=>document.getElementById(id);
const names={
  finishes:["Titanium Gold","Rose Gold","Walnut & Bronze","Calacatta Glass"],
  door:["Bronze","Steel","Graphite"],
  light:["Natural","Warm","Cool"],
  flooring:["As shown","Ivory stone","Dark marble"],
  floors:["G+1","G+2","G+3","G+4","G+5"],
  levels:["Signature","Premium","Luxury"]
};
const photos=["titanium-gold","rose-gold","classic-walnut","calacatta-glass"].map(x=>"images/interior-"+x+".webp");
const details=["Selected steel finishes and standard LED lighting","Premium materials, lighting and a gearless MRL option","Custom finishes and designer lighting"];
const prices=[899999,999999,1099999];
const money=n=>"₹"+n.toLocaleString("en-IN");
const selections={};
const params=new URLSearchParams(location.search);
const selected=k=>names[k][selections[k]];
const photo=$("fallback");
const canvas=document.querySelector("canvas");
let render,timeout;
try { render=cabin(canvas,photo,$("hint")) } catch {render=null}
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
function showDoors(closed){
  clearTimeout(timeout);
  $("doors").classList.toggle("closed",closed);
  $("doorsButton").textContent=closed?"Open doors":"Close doors";
}
$("doorsButton").onclick=()=>showDoors(!$("doors").classList.contains("closed"));
function expand(){
  const big=$("stage").classList.toggle("big");
  $("expand").textContent=big?"×":"⛶";
  $("expand").setAttribute("aria-label",big?"Exit expanded view":"Expand preview");
  document.querySelector(".panel").inert=big;
  document.querySelector("header").inert=big;
}
$("expand").onclick=expand;
document.addEventListener("keydown",e=>{if(e.key==="Escape" && $("stage").classList.contains("big"))expand()});
for(const [key,values] of Object.entries(names)){
  const index=Number(params.get(key));
  selections[key]=Number.isInteger(index)&&values[index]?index:0;
  values.forEach((value,i)=>{
    const b=document.createElement("button");
    if(key==="finishes"){
      const thumb=new Image();thumb.alt="";thumb.src=photos[i];b.append(thumb);
    }
    if(key==="levels"){
      const amount=document.createElement("span");
      amount.textContent=money(prices[i]);b.append(amount);
    }
    b.append(value);
    if(key==="levels"){
      const sub=document.createElement("small");sub.textContent=details[i];b.append(sub);
    }
    b.onclick=()=>choose(key,i);$(key).append(b);
  });
}
let latest=0;
async function preview(){
  const token=++latest;
  const i=selections.finishes;
  photo.alt=selected("finishes")+" cabin";
  photo.src=photos[i];
  $("title").textContent=selected("finishes");
  $("stage").style.setProperty("--photo",'url("../'+photos[i]+'")');
  $("doors").style.inset=["9% 17% 8% 20%","4% 15% 5% 15%","10% 17% 8% 20%","12% 25% 12% 24%"][i];
  $("doors").style.width=$("doors").style.height="auto";
  try{
    await photo.decode();
    if(token!==latest)return;
    if(render) render(i,selections.light,selections.flooring);
    else {
      photo.style.filter=["none","sepia(.25)","saturate(.65) brightness(1.1)"][selections.light];
      $("hint").textContent="Photo view · Flooring shown as original";
    }
  }catch{
    if(token!==latest)return;
    canvas.hidden=true;photo.hidden=false;$("hint").textContent="Photo view";
  }
}
const summary=()=>[selected("levels"),selected("floors"),selected("finishes"),selected("door")+" doors",selected("light")+" lighting","Flooring – "+selected("flooring")].join(" · ");
function update(){
  for(const key of Object.keys(names)){
    [...$(key).children].forEach((b,i)=>b.setAttribute("aria-pressed",selections[key]===i));
  }
  $("tier").textContent=selected("levels")+" · From";
  $("amount").textContent=money(prices[selections.levels]);
  $("fine").textContent=selected("floors")+" · "+(selections.floors+2)+" stops. Illustrative preview. Floors, finishes and site work may change the final quote.";
  $("summary").textContent=summary();
  const url=new URL(location.href);
  for(const [key,i] of Object.entries(selections))url.searchParams.set(key,i);
  history.replaceState(null,"",url);
  const wa="https://wa.me/917396894340?text="+encodeURIComponent("Hi LEONI, I’d like a free site survey for my home lift. "+summary());
  $("whatsapp").href=$("direct").href=wa;
}
function choose(key,i){
  selections[key]=i;
  if(["finishes","flooring","light"].includes(key)){
    showDoors(false);
    preview();
  }
  if(key==="door"){
    $("doors").className=["","steel","black"][i];
    showDoors(true);
    if(!reduced)timeout=setTimeout(()=>showDoors(false),2200);
  }
  update();
}
$("next").onclick=()=>choose("finishes",(selections.finishes+1)%4);
$("prev").onclick=()=>choose("finishes",(selections.finishes+3)%4);
function tab(home){
  $("design").hidden=home;
  $("packages").hidden=!home;
  $("designTab").setAttribute("aria-pressed",!home);
  $("packageTab").setAttribute("aria-pressed",home);
  $("continue").textContent=home?"Free site survey →":"Choose package →";
  const top=getComputedStyle($("stage")).position==="sticky" && matchMedia("(max-width:780px)").matches?$("stage").offsetHeight:0;
  if(document.querySelector(".tabs").getBoundingClientRect().top<top)document.querySelector(".panel").scrollIntoView();
}
function survey(){
  $("guide").close();
  $("survey").querySelectorAll("label,form button").forEach(el=>el.hidden=false);
  $("status").textContent="";
  $("survey").showModal();
}
$("continue").onclick=()=>$("design").hidden?survey():tab(true);
$("designTab").onclick=()=>tab(false);
$("packageTab").onclick=()=>tab(true);
document.querySelectorAll(".close").forEach(btn=>btn.onclick=()=>btn.closest("dialog").close());
$("request").onsubmit=async e=>{
  e.preventDefault();
  const f=e.target,btn=f.querySelector("button");
  const {name,phone,city,notes}=Object.fromEntries(new FormData(f));
  const data={_subject:"LEONI Cabin Studio survey request",_template:"table",source:"Cabin Studio",name,phone,city,package:selected("levels"),floors:selected("floors"),requirement:summary()+"\n"+notes};
  btn.disabled=true;$("status").textContent="Sending…";
  try{
    await window.sendLeoniRequest(data);
    $("status").textContent="Request received. Our team will contact you to confirm a time.";
    f.reset();
    $("survey").querySelectorAll("label").forEach(label=>label.hidden=true);
    btn.hidden=true;
    try{localStorage.setItem("leoniQuoteSubmitted","true")}catch{}
  }catch{
    $("status").textContent="Delivery unconfirmed. Please use WhatsApp below and include your locality.";
  }finally{btn.disabled=false}
};
$("pdf").onclick=async ()=>{
  try{
    await photo.decode();
    await estimate({heading:"Your home lift estimate",file:"LEONI-"+selected("levels"),photo,
      rows:[["Package",selected("levels")],["Home",selected("floors")],["Stops",selections.floors+2],["Cabin",selected("finishes")],["Doors",selected("door")],["Lighting",selected("light")],["Flooring",selected("flooring")]],
      total:"Package from "+money(prices[selections.levels])+" + GST",
      footer:["Indicative base price. Image shows the reference cabin finish.","Floor count, finishes, availability and site work require confirmation.","Request a free site survey for an itemised quotation."]});
  }catch{$("pdf").textContent="PDF unavailable · Retry"}
};
setupGuide($,survey,summary);
update();
preview().finally(()=>{if(!reduced)timeout=setTimeout(()=>showDoors(false),240);else showDoors(false)});
