// partial progress, custom time goals, today summary, weekly subject report, past-day editor
(()=>{
const $=id=>document.getElementById(id);
const make=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const base={...mins},name=i=>i.el.querySelector("strong").textContent;
Object.assign(mins,get("code-target",{}));
const hm=m=>{m=Math.round(m);const h=Math.floor(m/60),r=m%60;return h?fa(h)+" ساعت"+(r?" و "+fa(r)+" دقیقه":""):fa(r)+" دقیقه"};
const STUDY=Object.keys(base).filter(t=>t!=="17:15");

function setPct(i,p){p=Math.max(0,Math.min(100,Math.round(p*10)/10));const full=p>=100,was=i.box.checked;
 if(full||was){i.box.checked=full;i.subs.forEach(x=>{x.checked=full;done[x.id]=full})}
 done[i.box.id]=full;
 if(full||!p)delete done["p"+i.box.id];else done["p"+i.box.id]=p;
 save();draw();if(full&&!was)window.eyeBurst?.()}

// controls inside every task
items.forEach(i=>{const box=make("div","prog",'<div class="pl"><b></b><span></span></div><div class="pbar"><i></i></div><div class="chips"></div>');
 const chips=box.querySelector(".chips");
 [0,25,50,75,100].forEach(v=>{const b=make("button",null,fa(v)+"٪");b.type="button";b.dataset.v=v;b.onclick=()=>setPct(i,v);chips.append(b)});
 if(base[i.t]){const row=make("div","mins",'<button type="button">−۱۵</button><input type="number" min="0" inputmode="numeric" aria-label="دقیقه‌ی انجام‌شده"><button type="button">+۱۵</button><button type="button">تغییر هدف</button>');
  const [minus,input,plus,goal]=row.children,cur=()=>pv(done,i.box.id)/100*mins[i.t];
  minus.onclick=()=>setPct(i,(cur()-15)/mins[i.t]*100);
  plus.onclick=()=>setPct(i,(cur()+15)/mins[i.t]*100);
  input.onchange=()=>setPct(i,(+input.value||0)/mins[i.t]*100);
  goal.onclick=()=>{const v=Math.round(+prompt("هدف روزانه‌ی «"+name(i)+"» چند دقیقه باشد؟",mins[i.t]));
   if(!(v>=5&&v<=600))return;mins[i.t]=v;put("code-target",{...get("code-target",{}),[i.t]:v});
   i.el.querySelector(".go").textContent="▶ شروع تمرکز، "+fa(v)+" دقیقه";draw()};
  box.append(row)}
 i.el.querySelector(".head").after(box)});

// timer minutes count toward the task
document.addEventListener("focuslog",e=>{const i=items.find(x=>name(x)===e.detail.name);
 if(i&&mins[i.t]&&!i.box.checked)setPct(i,pv(done,i.box.id)+e.detail.m/mins[i.t]*100)});

const summary=make("section","box",'<h2>امروز در یک نگاه</h2><div class="ringrow"><div id="ring"><b></b></div><div id="sumtext"></div></div>');
$("list").before(summary);
const weekly=make("section","box",'<h2>هدف هفته‌ی هر درس</h2><div id="weekly"></div>');
const past=make("section","box",'<h2>ثبت روزهای قبل</h2><p>یادت رفت ثبت کنی؟ روز را انتخاب کن.</p><select id="pday" aria-label="روز"></select><div id="prows"></div>');
$("p-stats").prepend(weekly);$("p-stats").append(past);

const keyOf=ago=>{const d=new Date(Date.now()-4*36e5-ago*864e5);return "code:"+d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
function fillDays(){const v=$("pday").value;$("pday").innerHTML="";for(let a=1;a<=7;a++){const o=make("option",null,new Intl.DateTimeFormat("fa-IR",{weekday:"long",day:"numeric",month:"long"}).format(new Date(Date.now()-4*36e5-a*864e5)));o.value=a;$("pday").append(o)}$("pday").value=v||1}
function pastRows(){const k=keyOf(+$("pday").value),o=get(k,{}),root=$("prows");root.innerHTML="";
 items.forEach(i=>{const row=make("label","chap"),s=make("span"),sel=make("select");s.textContent=name(i);
  const cur=Math.round(pv(o,i.box.id));
  [...new Set([0,25,50,75,100,cur])].sort((a,b)=>a-b).forEach(v=>{const op=make("option",null,fa(v)+"٪");op.value=v;sel.append(op)});sel.value=cur;
  sel.onchange=()=>{const v=+sel.value,n=get(k,{});n[i.box.id]=v===100;if(v>0&&v<100)n["p"+i.box.id]=v;else delete n["p"+i.box.id];
   i.subs.forEach(x=>n[x.id]=v===100);put(k,n);draw()};
  row.append(s,sel);root.append(row)})}
$("pday").onchange=pastRows;

function render(){
 items.forEach(i=>{const p=pv(done,i.box.id),el=i.el.querySelector(".prog");
  el.querySelector("b").textContent=fa(Math.round(p))+"٪";
  el.querySelector("span").textContent=mins[i.t]?fa(Math.round(p/100*mins[i.t]))+" از "+fa(mins[i.t])+" دقیقه":"";
  el.querySelector(".pbar i").style.width=p+"%";
  el.querySelectorAll(".chips button").forEach(b=>b.classList.toggle("on",+b.dataset.v===Math.round(p)));
  const input=el.querySelector("input");if(input&&document.activeElement!==input)input.value=Math.round(p/100*mins[i.t])});
 let goal=0,did=0;items.forEach(i=>{if(STUDY.includes(i.t)){goal+=mins[i.t];did+=mins[i.t]*pv(done,i.box.id)/100}});
 const total=items.reduce((a,i)=>a+pv(done,i.box.id),0)/items.length,next=items.find(i=>pv(done,i.box.id)<100);
 $("ring").style.setProperty("--p",total);$("ring").firstChild.textContent=fa(Math.round(total))+"٪";
 $("sumtext").innerHTML="<p>خواندی: <b>"+hm(did)+"</b></p><p>مانده تا هدف: <b>"+hm(goal-did)+"</b></p><p></p>";
 $("sumtext").lastChild.textContent=next?"قدم بعدی: "+name(next):"همه‌ی کارها کامل شد ✦";
 const sums={};for(let a=0;a<7;a++){const o=get(keyOf(a),{});items.forEach(i=>{if(!base[i.t])return;const s=name(i).replace(/ [۱۲]$/,"");sums[s]=sums[s]||[0,0];sums[s][0]+=mins[i.t]*pv(o,i.box.id)/100;sums[s][1]+=mins[i.t]})}
 $("weekly").innerHTML=Object.entries(sums).map(([s,[d,g]])=>"<p>"+s+": "+hm(d)+" از "+hm(g)+" ("+fa(Math.round(d/g*100))+"٪)</p><div class='bar'><i style='width:"+Math.min(100,d/g*100)+"%'></i></div>").join("")}
const before=draw;draw=()=>{before();render()};
$("pday").addEventListener("change",render);
$("imp").addEventListener("click",()=>{Object.assign(mins,base,get("code-target",{}));items.forEach(i=>{const b=i.el.querySelector(".go");if(b)b.textContent="▶ شروع تمرکز، "+fa(mins[i.t])+" دقیقه"});draw();pastRows()});
document.querySelector('.dock [data-p=stats]').addEventListener("click",()=>{fillDays();pastRows();render()});
items.forEach(i=>{const b=i.el.querySelector(".go");if(b){b.textContent="▶ شروع تمرکز، "+fa(mins[i.t])+" دقیقه";b.onclick=()=>focusOn(name(i),Date.now()+mins[i.t]*6e4)}});
fillDays();pastRows();draw();
})();
