// planner, analytics, quests, pomodoro, ambient sounds
(()=>{
const $=id=>document.getElementById(id);
const make=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const esc=s=>String(s).replace(/[&<>"]/g,c=>"&#"+c.charCodeAt(0)+";");
const card=(title,html)=>make("section","box","<h2>"+title+"</h2>"+html);
const dk=(a=0)=>{const d=new Date(Date.now()-4*36e5-a*864e5);return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
const day=a=>get("code:"+dk(a),{}),name=i=>i.el.querySelector("strong").textContent;
const SUB=["ریاضی","شیمی","مهندسی نفت","زبان","زمین‌شناسی"];
const toMin=t=>+t.slice(0,2)*60+ +t.slice(3),hm=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
const studied=a=>{const o=day(a);return items.reduce((s,i)=>s+(mins[i.t]&&i.t!=="17:15"?mins[i.t]*pv(o,i.box.id)/100:0),0)};

/* ---------- planner ---------- */
const planner=card("برنامه‌ساز",'<form id="af"><input id="aname" placeholder="نام کار" aria-label="نام کار" required maxlength="40"><input id="atime" type="time" aria-label="ساعت" required><input id="amin" type="number" min="5" max="600" value="45" aria-label="دقیقه"><label><input id="astudy" type="checkbox"> درسی است</label><button>افزودن به برنامه</button></form><p id="amsg"></p><div id="plist"></div>');
function plist(){const root=$("plist");root.innerHTML="";
 items.forEach(i=>{const row=make("div","chap"),s=make("span"),b=make("button",null,"حذف");s.textContent=name(i);b.type="button";
  const time=make("input");time.type="time";time.value=i.at;time.setAttribute("aria-label","ساعت "+name(i));
  time.onchange=()=>{if(!time.value||time.value<"06:30"){time.value=i.at;return}put("code-when",{...get("code-when",{}),[i.t]:time.value});location.reload()};
  b.onclick=()=>{if(!confirm("«"+name(i)+"» از برنامه حذف شود؟"))return;
   const c=get("code-custom",[]);if(c.some(x=>x.t===i.t))put("code-custom",c.filter(x=>x.t!==i.t));else put("code-hidden",[...get("code-hidden",[]),i.t]);location.reload()};
  row.append(time,s,b);root.append(row)});
 if(get("code-hidden",[]).length){const b=make("button",null,"برگرداندن کارهای حذف‌شده");b.type="button";b.onclick=()=>{put("code-hidden",[]);location.reload()};root.append(b)}}
const replan=card("عقب افتادی؟ دوباره بچین",'<p>کارهای مانده از همین الان تا ساعت خواب چیده می‌شوند.</p><button type="button" id="rp">چیدن دوباره</button><div id="rplist"></div>');

/* ---------- analytics ---------- */
const compare=card("این هفته در برابر هفته‌ی قبل",'<div id="cmp"></div>');
const heat=card("مطالعه‌ی ۱۴ روز",'<div id="days14"></div>');
const scores=card("نمره‌ی آزمون‌ها",'<form id="sf"><select id="ssub" aria-label="درس">'+SUB.map(x=>"<option>"+x+"</option>").join("")+'</select><input id="sval" type="number" min="0" max="100" placeholder="درصد آزمون" aria-label="درصد" required><button>ثبت نمره</button></form><div id="slist"></div>');
function analytics(){
 const week=from=>{let s=0;for(let a=from;a<from+7;a++)s+=studied(a);return s/60},now=week(0),old=week(7),max=Math.max(now,old,1);
 $("cmp").innerHTML=[["این هفته",now],["هفته‌ی قبل",old]].map(([n,v])=>"<p>"+n+": "+fa(v.toFixed(1))+" ساعت</p><div class='bar'><i style='width:"+v/max*100+"%'></i></div>").join("")+
  "<p>"+(now>=old?"▲ "+fa((now-old).toFixed(1))+" ساعت بیشتر":"▼ "+fa((old-now).toFixed(1))+" ساعت کمتر")+"</p>";
 const d=Array.from({length:14},(_,k)=>studied(13-k)),top=Math.max(60,...d),best=d.indexOf(Math.max(...d));
 const label=a=>new Intl.DateTimeFormat("fa-IR",{weekday:"long"}).format(new Date(Date.now()-4*36e5-a*864e5));
 $("days14").innerHTML="<div class='cols'>"+d.map(v=>"<i style='height:"+v/top*100+"%'></i>").join("")+"</div><p>"+(d[best]?"بهترین روز: "+label(13-best)+" با "+fa((d[best]/60).toFixed(1))+" ساعت":"هنوز مطالعه‌ای ثبت نشده.")+"</p>";
 const all=get("code-scores",[]),root=$("slist");root.innerHTML="";
 SUB.forEach(s=>{const l=all.filter(x=>x.s===s);if(!l.length)return;
  const pts=l.slice(-10).map((x,k,a)=>(a.length<2?150:k*280/(a.length-1)+10)+","+(55-x.v/2)).join(" "),diff=l.length>1?l.at(-1).v-l.at(-2).v:0;
  const row=make("div",null,"<p>"+s+": <b>"+fa(l.at(-1).v)+"٪</b> "+(diff?(diff>0?"▲":"▼")+fa(Math.abs(diff)):"")+"</p><svg viewBox='0 0 300 60' width='100%'><polyline points='"+pts+"' fill='none' stroke='#ff4fb0' stroke-width='3'/>"+pts.split(" ").map(p=>"<circle r='4' fill='#35c8ff' cx='"+p.split(",")[0]+"' cy='"+p.split(",")[1]+"'/>").join("")+"</svg>");
  const del=make("button",null,"حذف آخرین");del.type="button";del.onclick=()=>{const c=get("code-scores",[]);c.splice(c.map(x=>x.s).lastIndexOf(s),1);put("code-scores",c);analytics()};row.append(del);root.append(row)})}

/* ---------- quests, coins and eye skins ---------- */
const quests=card("مأموریت امروز",'<div id="qlist"></div><p id="coins"></p><div class="skins" id="skins"></div>');
const POOL=[["یک ساعت درس بخوان",()=>studied(0)/60],["سه ساعت درس بخوان",()=>studied(0)/180],["پنج کار را کامل کن",()=>items.filter(i=>pv(day(0),i.box.id)===100).length/5],
 ["به ۵۰٪ روز برس",()=>items.reduce((s,i)=>s+pv(day(0),i.box.id),0)/items.length/50],["ورزش را کامل کن",()=>{const i=items.find(x=>x.t==="17:15");return i?pv(day(0),i.box.id)/100:0}],
 ["اولین درس را کامل کن",()=>items.some(i=>i.el.classList.contains("study")&&pv(day(0),i.box.id)===100)?1:0],["۶ لیوان آب بنوش",()=>(get("code-body",{})[dk()]?.w||0)/6]];
const SKINS=[["کهکشان",0,0],["اقیانوس",-55,100],["گل سرخ",65,250],["زمرد",-140,450],["طلا",110,700]];
function game(){const seed=[...dk()].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7),today=[0,1,2].map(k=>POOL[(seed+k*2)%POOL.length]),won=get("code-quests",{});
 const got=new Set(won[dk()]||[]);
 $("qlist").innerHTML=today.map(([n,f])=>{const r=Math.min(1,f());if(r>=1&&!got.has(n)){got.add(n);window.eyeBurst?.()}
  return "<p>"+(got.has(n)?"✦ ":"◇ ")+n+" <small>۳۰ سکه</small></p><div class='bar'><i style='width:"+(got.has(n)?100:r*100)+"%'></i></div>"}).join("");
 won[dk()]=[...got];put("code-quests",won);
 const coins=Object.values(won).reduce((s,a)=>s+a.length*30,0),pick=get("code-skin",0);
 $("coins").textContent="سکه‌ها: "+fa(coins)+" · رنگ چشم را باز کن:";
 const root=$("skins");root.innerHTML="";SKINS.forEach(([n,hue,cost],k)=>{const b=make("button",k===pick?"on":null,n+(coins<cost?"<br>🔒 "+fa(cost):""));b.type="button";b.disabled=coins<cost;b.onclick=()=>{put("code-skin",k);skin();game()};root.append(b)})}
function skin(){const h=SKINS[get("code-skin",0)]?.[1]||0;document.querySelectorAll("#eye,.eyecopy").forEach(c=>c.style.filter=h?"hue-rotate("+h+"deg)":"")}

/* ---------- pomodoro ---------- */
const pomo=card("پومودورو",'<select id="ptask" aria-label="کار"></select><select id="plen" aria-label="مدت"><option value="25,5">۲۵ دقیقه کار، ۵ استراحت</option><option value="50,10">۵۰ دقیقه کار، ۱۰ استراحت</option></select><div id="pclock">۲۵:۰۰</div><p id="pphase">آماده</p><button type="button" id="pgo">شروع</button>');
let ac;const audio=()=>{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();return ac};
const beep=()=>{const a=audio();[0,.35,.7].forEach(t=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=880;g.gain.value=.15;o.connect(g).connect(a.destination);o.start(a.currentTime+t);o.stop(a.currentTime+t+.18)})};
let run=get("code-pomo",null);
const show=s=>fa(String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0"));
function credit(r){const m=r.work;document.dispatchEvent(new CustomEvent("focuslog",{detail:{name:r.task,m}}));
 const s=SUB.find(x=>r.task.startsWith(x));if(s){const o=get("code-log",{}),k=dk();o[k]=o[k]||{};o[k][s]=(o[k][s]||0)+m;put("code-log",o)}}
function tick(){if(!run){$("pgo").textContent="شروع";return}
 const left=Math.round((run.end-Date.now())/1000);
 if(left<=0){beep();navigator.vibrate?.([200,100,200]);
  if(!run.rest){credit(run);run={...run,rest:true,end:Date.now()+run.brk*6e4}}else run=null;
  put("code-pomo",run);if(!run){$("pphase").textContent="دور تمام شد ✦";$("pclock").textContent=show(0)}return tick()}
 $("pclock").textContent=show(left);$("pphase").textContent=(run.rest?"استراحت":"تمرکز روی "+run.task);$("pgo").textContent="توقف"}

/* ---------- ambient sounds ---------- */
const sound=card("صدای محیط",'<div class="skins"><button type="button" data-s="rain">باران</button><button type="button" data-s="sea">موج دریا</button><button type="button" data-s="deep">نویز عمیق</button></div><input id="vol" type="range" min="0" max="100" value="40" aria-label="بلندی صدا">');
let playing=null;
function play(kind){const same=playing?.kind===kind;if(playing){playing.src.stop();playing.lfo?.stop();playing=null}
 sound.querySelectorAll("button").forEach(b=>b.classList.remove("on"));if(same)return;
 const a=audio(),len=a.sampleRate*4,buf=a.createBuffer(1,len,a.sampleRate),d=buf.getChannelData(0);
 let last=0;for(let n=0;n<len;n++){const w=Math.random()*2-1;last=(last+.02*w)/1.02;d[n]=kind==="rain"?w*.35:last*3.5}
 const src=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),vol=a.createGain();src.buffer=buf;src.loop=true;
 f.type="lowpass";f.frequency.value=kind==="rain"?3500:kind==="sea"?700:350;g.gain.value=1;vol.gain.value=$("vol").value/100;
 src.connect(f).connect(g).connect(vol).connect(a.destination);src.start();
 let lfo;if(kind==="sea"){lfo=a.createOscillator();const amp=a.createGain();lfo.frequency.value=.11;amp.gain.value=.75;lfo.connect(amp).connect(g.gain);lfo.start()}
 playing={kind,src,lfo,vol};sound.querySelector("[data-s="+kind+"]").classList.add("on")}

/* ---------- place the cards ---------- */
const summary=$("ring").closest("section");summary.after(quests,replan);
$("p-stats").prepend(compare,heat);$("p-stats").append(scores);
$("p-study").prepend(pomo,sound);$("p-more").prepend(planner);
sound.querySelectorAll("button").forEach(b=>b.onclick=()=>play(b.dataset.s));
$("vol").oninput=()=>{if(playing)playing.vol.gain.value=$("vol").value/100};
items.forEach(i=>{if(mins[i.t]){const o=make("option");o.textContent=name(i);$("ptask").append(o)}});
$("pgo").onclick=()=>{audio();if(run){run=null;$("pphase").textContent="متوقف شد";$("pclock").textContent=show(+$("plen").value.split(",")[0]*60)}
 else{const [work,brk]=$("plen").value.split(",").map(Number);run={task:$("ptask").value,work,brk,rest:false,end:Date.now()+work*6e4}}put("code-pomo",run);tick()};
$("plen").onchange=()=>{if(!run)$("pclock").textContent=show(+$("plen").value.split(",")[0]*60)};
$("af").onsubmit=e=>{e.preventDefault();const t=$("atime").value,title=$("aname").value.trim(),min=Math.round(+$("amin").value);
 const used=[...plan.flatMap(g=>g[1].map(x=>x[0])),...get("code-hidden",[])];
 if(!title||t<"06:30"){$("amsg").textContent="ساعت باید بعد از ۰۶:۳۰ باشد.";return}
 if(used.includes(t)){$("amsg").textContent="در این ساعت کار دیگری هست. یک دقیقه جابه‌جا کن.";return}
 if(!(min>=5&&min<=600)){$("amsg").textContent="مدت باید بین ۵ تا ۶۰۰ دقیقه باشد.";return}
 put("code-custom",[...get("code-custom",[]),{t,title,min,study:$("astudy").checked}]);location.reload()};
$("rp").onclick=()=>{const d=new Date();let at=Math.ceil((d.getHours()*60+d.getMinutes())/5)*5;const end=23*60;
 const left=items.filter(i=>i.t!=="23:00"&&pv(done,i.box.id)<100&&(mins[i.t]||toMin(i.at)>=at-120)).map(i=>({n:name(i),m:Math.round((mins[i.t]||20)*(1-pv(done,i.box.id)/100)),study:!!mins[i.t]}));
 const need=left.reduce((s,x)=>s+x.m,0),room=end-at,root=$("rplist");
 if(at<390||room<=0){root.innerHTML="<p>الان وقت خواب است. فردا از نو.</p>";return}
 const fixed=left.filter(x=>!x.study).reduce((s,x)=>s+x.m,0),k=need>room?Math.max(0,(room-fixed)/(need-fixed||1)):1;
 let html=need>room?"<p>وقت برای همه کافی نیست، پس درس‌ها کوتاه‌تر شدند.</p>":"";
 for(const x of left){const m=Math.floor((x.study?x.m*k:x.m)/5)*5||(x.study?0:x.m);if(!m||at+m>end)continue;html+="<div class='chap'><b>"+fa(hm(at))+"</b><span>"+esc(x.n)+"</span><small>"+fa(m)+" دقیقه</small></div>";at+=m}
 root.innerHTML=html||"<p>کاری نمانده ✦</p>"};
$("sf").onsubmit=e=>{e.preventDefault();const v=+$("sval").value;if(!(v>=0&&v<=100)||$("sval").value==="")return;put("code-scores",[...get("code-scores",[]),{s:$("ssub").value,v,d:dk()}]);$("sval").value="";analytics()};
const before=draw;draw=()=>{before();game();analytics()};
$("imp").addEventListener("click",()=>location.reload());
plist();game();analytics();skin();tick();setInterval(tick,500);
})();
