let DB=null,USER=null,ADM_STU=null,TEACHER=null,charts={},teachFilter='all',teachSearch='';
const $=s=>document.querySelector(s);
const fa=n=>String(n).replace(/[0-9]/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]).replace(/\./g,"٫");
function toast(m){const e=$("#login-error");e.textContent=m;e.hidden=false}
const CONTACTS=[{id:"support",name:"پشتیبانی مدرسه",sub:"۸ صبح تا ۲ ظهر"},{id:"math",name:"آقای علی میرزایی — ریاضی",sub:"گروه ریاضی"},{id:"office",name:"مدیریت مدرسه",sub:"آموزشی و انضباطی"}];
const FOODS=[{id:1,emoji:"🍗",name:"چلو جوجه",desc:"برنج ایرانی + جوجه زعفرانی",price:85000},{id:2,emoji:"🍖",name:"چلو کباب کوبیده",desc:"برنج + دو سیخ کوبیده",price:95000},{id:3,emoji:"🍕",name:"پیتزا مخصوص",desc:"مخلوط + نوشیدنی",price:75000},{id:4,emoji:"🥪",name:"ساندویچ مرغ",desc:"مرغ گریل + سیب‌زمینی",price:55000},{id:5,emoji:"🍲",name:"خورشت قیمه",desc:"چلو + قیمه + ماست",price:70000},{id:6,emoji:"🥗",name:"سوپ + سالاد",desc:"وعده سبک و سالم",price:45000}];
let chatId="support",foodQty={};
let tempAnnImage=null;
function uid(p){return (p||"id")+Date.now().toString(36)+Math.floor(Math.random()*999)}
function calcAvg(s){if(!s.grades.length)return 0;const t=s.grades.reduce((a,g)=>a+(+g.marashi + +g.payani)/2,0);return Math.round(t/s.grades.length*100)/100}
function migrateStudents(arr){
arr.forEach(st=>{
if(!st.grades)st.grades=[];
if(st.grades.some(g=>g.lesson==="علوم تجربی")){
const nw=[];
st.grades.forEach(g=>{
if(g.lesson==="علوم تجربی"){
nw.push({lesson:"فیزیک",teacher:"آقای کریمی",marashi:g.marashi,payani:g.payani});
nw.push({lesson:"شیمی",teacher:"آقای رضایی",marashi:g.marashi,payani:g.payani});
}else nw.push(g)});
st.grades=nw;
st.average=calcAvg(st);
}
if(!st.discipline)st.discipline=[];
});
return arr}
function migrateTeaching(arr){
return (arr||[]).map((a,i)=>{
if(!a.kind)a.kind="homework";
if(!a.teacher)a.teacher="—";
if(!a.id)a.id=uid("t");
if(typeof a.ts!=="number")a.ts=Date.now()-i*1000;
if(typeof a.archived!=="boolean")a.archived=false;
return a});
}
function loadOV(){try{const a=JSON.parse(localStorage.getItem("gouya_students")||"null");if(Array.isArray(a)&&a.length)DB.students=migrateStudents(a)}catch(e){}DB.students=migrateStudents(DB.students||[]);try{const t=JSON.parse(localStorage.getItem("gouya_teaching")||"null");if(Array.isArray(t))DB.teaching=migrateTeaching(t)}catch(e){}DB.teaching=migrateTeaching(DB.teaching||[]);try{const n=JSON.parse(localStorage.getItem("gouya_ann")||"null");if(Array.isArray(n))DB.announcements=n}catch(e){}if(!DB.announcements)DB.announcements=[];if(!DB.teachers)DB.teachers=[]}
function saveStudents(){localStorage.setItem("gouya_students",JSON.stringify(DB.students))}
function saveTeaching(){localStorage.setItem("gouya_teaching",JSON.stringify(DB.teaching||[]))}
function saveAnn(){try{localStorage.setItem("gouya_ann",JSON.stringify(DB.announcements||[]))}catch(e){alert("حجم عکس زیاد است و ذخیره نشد. لطفا عکس کوچک‌تری انتخاب کنید.");throw e}}
async function init(){
try{DB=await(await fetch("data.json")).json()}catch(e){toast("خطا در بارگذاری اطلاعات.");return}
loadOV();if(!DB.teaching)DB.teaching=[];
$("#school-name-login").textContent=DB.school.name;
$("#school-sub-login").textContent=DB.school.period+" • "+DB.school.year;
$("#school-name-app").textContent=DB.school.name;
$("#school-foot-login").textContent=DB.school.address+" • "+DB.school.phone;
const sc=$("#school-contact");if(sc)sc.textContent=DB.school.address+" • تلفن: "+DB.school.phone;
document.querySelectorAll(".demo-btns button").forEach(b=>b.addEventListener("click",()=>{$("#username").value=b.dataset.u;$("#password").value=b.dataset.p;$("#login-form").requestSubmit()}));
$("#login-form").addEventListener("submit",doLogin);
document.querySelectorAll('#app-view .side-nav button[data-tab]').forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.tab)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.goto)));
const lb=$("#logout-btn");if(lb)lb.addEventListener("click",()=>location.reload());
const cf=$("#chat-form");if(cf)cf.addEventListener("submit",sendChat);
const sa=$("#show-answers");if(sa)sa.addEventListener("click",()=>{const b=$("#my-answers"),o=b.hidden;b.hidden=!o;sa.innerHTML=o?"▶ &nbsp;بستن پاسخ‌های من":"◀ &nbsp;مشاهده پاسخ‌های من"});
const ob=$("#objection-btn");if(ob)ob.addEventListener("click",()=>{const t=$("#objection-text").value.trim(),n=$("#objection-note");n.hidden=false;n.textContent=t?"اعتراض شما با متن «"+t+"» ثبت شد. نتیجه بعداً اعلام می‌شود. (نمایشی)":"اعتراض شما ثبت شد. نتیجه بعداً اعلام می‌شود. (نمایشی)"});
const pay=$("#pay-btn");if(pay)pay.addEventListener("click",()=>{const t=foodTotal(),n=$("#pay-note");n.hidden=false;n.textContent=t===0?"سبد شما خالی است. اول یک غذا انتخاب کنید.":"سفارش شما به مبلغ "+t.toLocaleString("fa-IR")+" تومان ثبت شد! (نمایشی — به درگاهی وصل نیست)"});
const tf=$("#teach-filter");if(tf)tf.addEventListener("change",()=>{teachFilter=tf.value;renderTeaching()});
const ts=$("#teach-search");if(ts)ts.addEventListener("input",()=>{teachSearch=ts.value.trim();renderTeaching()});
const tg=$("#toggle-archive");if(tg)tg.addEventListener("click",()=>{const a=$("#archive-list");const open=a.hidden;a.hidden=!open;tg.textContent=open?"بستن آرشیو تکالیف روزهای قبل ▲":"مشاهده آرشیو تکالیف روزهای قبل ▼"});
try{localStorage.removeItem("stu")}catch(e){}
initAdmin();initTeacher();
}
function doLogin(ev){ev.preventDefault();const u=$("#username").value.trim(),p=$("#password").value.trim();
if(u==="admin"&&p==="1234"){enterAdmin();return}
const t=(DB.teachers||[]).find(x=>x.username===u&&x.password===p);
if(t){enterTeacher(t);return}
const s=DB.students.find(x=>x.username===u&&x.password===p);
if(!s){toast("نام کاربری یا رمز عبور اشتباه است. (دانش‌آموز: 90101 / 1234 — معلم: lasemi / 1234 — مدیریت: admin / 1234)");return}
enterPanel(s)}
function enterPanel(s){USER=s;TEACHER=null;$("#login-view").hidden=true;$("#admin-view").hidden=true;const tv=$("#teacher-view");if(tv)tv.hidden=true;$("#app-view").hidden=false;render(s);showTab("dashboard");window.scrollTo(0,0)}
function enterAdmin(){$("#login-view").hidden=true;$("#app-view").hidden=true;const tv=$("#teacher-view");if(tv)tv.hidden=true;$("#admin-view").hidden=false;renderAdmin();showATab("students");window.scrollTo(0,0)}
function enterTeacher(t){TEACHER=t;USER=null;$("#login-view").hidden=true;$("#app-view").hidden=true;$("#admin-view").hidden=true;$("#teacher-view").hidden=false;renderTeacher();showTTab("teaching");window.scrollTo(0,0)}
function showTab(n){document.querySelectorAll('#app-view .side-nav button[data-tab]').forEach(b=>b.classList.toggle("active",b.dataset.tab===n));document.querySelectorAll('#app-view .tab').forEach(t=>t.classList.toggle("active",t.id==="tab-"+n))}
function showATab(n){document.querySelectorAll('#admin-nav button').forEach(b=>b.classList.toggle("active",b.dataset.atab===n));document.querySelectorAll('#admin-view .tab').forEach(t=>t.classList.toggle("active",t.id==="atab-"+n))}
function showTTab(n){document.querySelectorAll('#teacher-nav button').forEach(b=>b.classList.toggle("active",b.dataset.ttab===n));document.querySelectorAll('#teacher-view .tab').forEach(t=>t.classList.toggle("active",t.id==="ttab-"+n))}
function chatKey(c){return "chat-"+(USER?USER.username:"guest")+"-"+c}
function getMsgs(c){try{const a=JSON.parse(localStorage.getItem(chatKey(c))||"null");if(Array.isArray(a))return a}catch(e){}if(c==="math")return[{me:false,t:"سلام! تکلیف فصل ۴ تا شنبه تحویل داده شود.",d:"۰۸:۰۰"}];if(c==="office")return[{me:false,t:"سلام! پیام شما به مدیریت رسید.",d:"۰۸:۰۰"}];return[{me:false,t:"سلام! به پیام‌رسان مدرسه گویا خوش آمدید.",d:"۰۸:۰۰"}]}
function saveMsgs(c,a){localStorage.setItem(chatKey(c),JSON.stringify(a.slice(-60)))}
function nowTime(){const d=new Date();return fa(d.getHours()+":"+String(d.getMinutes()).padStart(2,"0"))}
function renderContacts(){const b=$("#msg-contacts");if(!b)return;b.innerHTML=CONTACTS.map(c=>'<button type="button" data-c="'+c.id+'" class="'+(c.id===chatId?'active':'')+'">'+c.name+"<small>"+c.sub+"</small></button>").join("");b.querySelectorAll("button").forEach(x=>x.addEventListener("click",()=>{chatId=x.dataset.c;renderContacts();renderChat()}));const h=CONTACTS.find(c=>c.id===chatId);$("#msg-head").textContent=h?h.name:""}
function renderChat(){const l=$("#chat-list");if(!l)return;const a=getMsgs(chatId);l.innerHTML="";a.forEach(m=>{const r=document.createElement("div");r.className="bubble "+(m.me?"me":"them");r.append(document.createTextNode(m.t));const s=document.createElement("small");s.textContent=m.d;r.append(s);l.append(r)});l.scrollTop=l.scrollHeight}
function sendChat(ev){ev.preventDefault();const i=$("#chat-input"),t=i.value.trim();if(!t)return;const a=getMsgs(chatId);a.push({me:true,t:t,d:nowTime()});saveMsgs(chatId,a);i.value="";renderChat();setTimeout(()=>{const b=getMsgs(chatId);b.push({me:false,t:"پیام شما دریافت شد. به‌زودی پاسخ می‌دهیم. (پاسخ خودکار)",d:nowTime()});saveMsgs(chatId,b);if($("#tab-messenger").classList.contains("active"))renderChat()},900)}
function foodTotal(){return FOODS.reduce((s,f)=>s+(foodQty[f.id]||0)*f.price,0)}
function renderFood(){const g=$("#food-grid");if(!g)return;g.innerHTML=FOODS.map(f=>{const q=foodQty[f.id]||0;return '<div class="food-card"><div class="food-emoji">'+f.emoji+'</div><strong>'+f.name+'</strong><small>'+f.desc+'</small><div class="food-price">'+f.price.toLocaleString("fa-IR")+' تومان</div><div class="qty"><button type="button" data-a="dec" data-id="'+f.id+'">−</button><b>'+fa(q)+'</b><button type="button" data-a="inc" data-id="'+f.id+'">+</button></div></div>'}).join("");const t=$("#food-total");if(t)t.textContent=foodTotal().toLocaleString("fa-IR")+" تومان";g.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{const id=+b.dataset.id;foodQty[id]=Math.max(0,Math.min(10,(foodQty[id]||0)+(b.dataset.a==="inc"?1:-1)));renderFood()}))}
function discTotal(s){let t=0;(s.discipline||[]).forEach(d=>{let v=String(d.score).replace(/[۰-۹]/g,c=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(c)));v=v.replace("+","").replace("−","-").replace("–","-");t+=parseInt(v,10)||0});return t}
function annHTML(a){const st=a.important?"⭐ ":"",cls=a.important?"ann important":"ann";const im=a.image?'<img src="'+a.image+'" class="ann-img" alt="عکس اطلاعیه" loading="lazy" onclick="window.open(this.src,\'_blank\')">':"";return '<div class="'+cls+'"><h4>'+st+a.title+'</h4><time>'+a.date+'</time><p>'+a.text+'</p>'+im+'</div>'}
function discHTML(d){const cls=d.type==="positive"?"disc positive":"disc negative";let by=d.by?"<time>ثبت‌کننده: "+d.by+"</time>":"";return '<div class="'+cls+'"><span class="dot"></span><div><strong>'+d.title+'</strong><time>'+d.date+'</time><p>'+d.desc+'</p>'+by+'</div><span class="badge">'+d.score+'</span></div>'}
function teachHTML(a){
const kind = a.kind==="taught" ? '<span class="pill ok">📘 تدریس‌شده</span>' : '<span class="pill mid">📝 تکلیف آینده</span>';
const arch = a.archived ? ' <span class="pill low">آرشیو</span>' : '';
return '<div class="ann"><h4>'+a.lesson+' — '+a.title+'</h4><div style="margin:4px 0;display:flex;gap:6px;flex-wrap:wrap">'+kind+arch+'</div><time>'+a.date+' • '+a.teacher+'</time><p>'+a.desc+'</p></div>';
}
function render(s){
$("#user-name").textContent=s.name;$("#user-code").textContent="شماره دانش‌آموزی "+s.code;$("#user-initial").textContent=s.name.trim().charAt(0);
$("#hello-title").textContent="سلام "+s.name+"!";$("#hello-sub").textContent=s.grade+" • "+DB.school.year;$("#avg-chip").textContent="معدل "+fa(s.average);
const tot=discTotal(s),pos=(s.discipline||[]).filter(d=>d.type==="positive").length,neg=(s.discipline||[]).filter(d=>d.type==="negative").length;
$("#stat-cards").innerHTML='<div class="stat good"><span>معدل نیمسال</span><strong>'+fa(s.average)+'</strong></div><div class="stat"><span>رتبه در کلاس</span><strong style="font-size:16px;margin-top:8px">'+s.rank+'</strong></div><div class="stat"><span>روزهای حاضر</span><strong>'+fa(s.attendance.present)+' روز</strong></div><div class="stat"><span>امتیاز انضباطی</span><strong>'+(tot>=0?"+":"")+fa(tot)+'</strong></div>';
const labels=s.grades.map(g=>g.lesson),avgs=s.grades.map(g=>Number((((+g.marashi + +g.payani)/2).toFixed(2))));
if(charts.g)charts.g.destroy();const c1=document.querySelector("#grades-chart");
if(c1)charts.g=new Chart(c1,{type:"bar",data:{labels:labels,datasets:[{data:avgs,backgroundColor:"#3B82F6",borderRadius:8}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{min:10,max:20,ticks:{callback:v=>fa(v)}},x:{ticks:{font:{family:"Vazirmatn",size:10}}}}}});
if(charts.a)charts.a.destroy();const c2=document.querySelector("#att-chart");
if(c2){charts.a=new Chart(c2,{type:"doughnut",data:{labels:["حاضر","غایب","تأخیر"],datasets:[{data:[s.attendance.present,s.attendance.absent,s.attendance.late],backgroundColor:["#3B82F6","#dc2626","#FB923C"]}]},options:{responsive:true,maintainAspectRatio:false,cutout:"62%",plugins:{legend:{position:"bottom"}}}})}
const an=$("#att-note");if(an)an.textContent="از مجموع "+fa(s.attendance.present+s.attendance.absent)+" روز: "+fa(s.attendance.absent)+" روز غیبت و "+fa(s.attendance.late)+" مورد تأخیر.";
const da=$("#dash-ann");if(da)da.innerHTML=(DB.announcements&&DB.announcements.length)?DB.announcements.slice(0,2).map(annHTML).join(""):'<p class="muted">اطلاعاتی موجود نیست</p>';
const dd=$("#dash-disc");if(dd)dd.innerHTML=(s.discipline||[]).slice(0,2).map(discHTML).join("")||'<p class="muted">موردی ثبت نشده</p>';
$("#disc-score").innerHTML='<div class="stat good"><span>تشویق‌ها</span><strong>'+fa(pos)+'</strong></div><div class="stat bad"><span>تذکرها</span><strong>'+fa(neg)+'</strong></div><div class="stat"><span>جمع امتیاز</span><strong>'+(tot>=0?"+":"")+fa(tot)+'</strong></div><div class="stat"><span>وضعیت کلی</span><strong style="font-size:15px;margin-top:8px">'+(tot>=0?"قابل قبول":"نیاز به پیگیری")+'</strong></div>';
$("#disc-list").innerHTML=(s.discipline||[]).map(discHTML).join("")||'<div class="card"><div class="empty">موردی ثبت نشده</div></div>';
let rows="";s.grades.forEach(g=>{const m=(+g.marashi + +g.payani)/2,cls=m>=18?"ok":(m>=15?"mid":"low"),txt=m>=18?"عالی":(m>=15?"قابل قبول":"نیاز به تلاش");rows+="<tr><td>"+g.lesson+"</td><td>"+g.teacher+"</td><td>"+fa(g.marashi)+"</td><td>"+fa(g.payani)+"</td><td><b>"+fa(m.toFixed(2))+"</b></td><td><span class='pill "+cls+"'>"+txt+"</span></td></tr>"});
const tb=document.querySelector("#grades-table tbody");if(tb)tb.innerHTML=rows;
const pct=Math.round(s.attendance.present/(s.attendance.present+s.attendance.absent)*100);
$("#att-cards").innerHTML='<div class="stat good"><span>حاضر</span><strong>'+fa(s.attendance.present)+' روز</strong></div><div class="stat bad"><span>غایب</span><strong>'+fa(s.attendance.absent)+' روز</strong></div><div class="stat warn"><span>تأخیر</span><strong>'+fa(s.attendance.late)+' مورد</strong></div><div class="stat"><span>درصد حضور</span><strong>'+fa(pct)+'٪</strong></div>';
const pr=[["نام و نام خانوادگی",s.name],["شماره دانش‌آموزی",s.code],["پایه و کلاس",s.grade],["تاریخ تولد",s.birth],["نام پدر",s.father],["تلفن تماس",s.phone],["معدل",s.average],["رتبه",s.rank]];
$("#profile-list").innerHTML=pr.map(r=>"<dt>"+r[0]+"</dt><dd>"+r[1]+"</dd>").join("");
renderTeaching();renderAnnounce();renderContacts();renderChat();renderFood();
}
function renderTeaching(){
const tf=$("#teach-filter");
if(tf){
const cur=tf.value||teachFilter||'all';
const lessons=[...new Set((DB.teaching||[]).map(a=>a.lesson+"|"+a.teacher))];
let opts='<option value="all">همه معلم‌ها و دروس</option>';
lessons.forEach(k=>{const p=k.split("|");opts+='<option value="'+k+'"'+(cur===k?" selected":"")+'>'+p[0]+' — '+p[1]+'</option>'});
tf.innerHTML=opts;teachFilter=cur;
}
let arr=[...(DB.teaching||[])].sort((a,b)=>(b.ts||0)-(a.ts||0));
if(teachFilter&&teachFilter!=='all'){const p=teachFilter.split("|");arr=arr.filter(a=>a.lesson===p[0]&&a.teacher===p[1])}
if(teachSearch){arr=arr.filter(a=>(a.title+" "+a.desc+" "+a.lesson+" "+a.teacher).includes(teachSearch))}
const taught=arr.filter(a=>a.kind==="taught"&&!a.archived);
const hw=arr.filter(a=>a.kind!=="taught"&&!a.archived);
const arch=arr.filter(a=>a.archived);
const tb=$("#taught-list"),hb=$("#homework-list"),ab=$("#archive-list");
if(tb)tb.innerHTML=taught.length?taught.map(teachHTML).join(""):'<div class="empty">مورد تدریس‌شده‌ای ثبت نشده</div>';
if(hb)hb.innerHTML=hw.length?hw.map(teachHTML).join(""):'<div class="empty">تکلیف فعالی نیست</div>';
if(ab)ab.innerHTML=arch.length?arch.map(teachHTML).join(""):'<div class="empty">آرشیوی وجود ندارد</div>';
}
function renderAnnounce(){const box=$("#announce-list");if(!box)return;const a=DB.announcements||[];if(!a.length){box.innerHTML='<div class="empty">اطلاعاتی موجود نیست</div>';return}box.innerHTML=a.map(annHTML).join("")}
function getAdm(){const v=$("#adm-student").value;return DB.students.find(x=>x.username===v)||DB.students[0]}
function renderAdmin(){
const sel=$("#adm-student"),cur=sel.value;
sel.innerHTML=DB.students.map(s=>'<option value="'+s.username+'">'+s.name+' • '+s.username+'</option>').join("");
if(cur&&DB.students.some(s=>s.username===cur))sel.value=cur;
const s=getAdm();
$("#adm-info").textContent=s.name+" • "+s.grade+" • معدل "+s.average+" • "+s.code;
$("#adm-name").value=s.name;$("#adm-code").value=s.code;$("#adm-grade").value=s.grade;$("#adm-father").value=s.father||"";$("#adm-phone").value=s.phone||"";$("#adm-birth").value=s.birth||"";
const tb=document.querySelector("#adm-grades-table tbody");
tb.innerHTML=s.grades.map((g,i)=>'<tr><td>'+g.lesson+'</td><td><input class="adm-input sm" data-gi="'+i+'" data-f="teacher" value="'+g.teacher+'"></td><td><input class="adm-input sm" data-gi="'+i+'" data-f="marashi" value="'+g.marashi+'" inputmode="decimal"></td><td><input class="adm-input sm" data-gi="'+i+'" data-f="payani" value="'+g.payani+'" inputmode="decimal"></td><td><button type="button" class="adm-del" data-del-grade="'+i+'">حذف</button></td></tr>').join("");
tb.querySelectorAll("[data-del-grade]").forEach(b=>b.addEventListener("click",()=>{const st=getAdm();st.grades.splice(+b.dataset.delGrade,1);st.average=calcAvg(st);saveStudents();renderAdmin()}));
const dl=$("#adm-disc-list");
dl.innerHTML=(s.discipline||[]).map((d,i)=>'<div class="disc '+(d.type==="positive"?"positive":"negative")+'"><span class="dot"></span><div><strong>'+d.title+'</strong><time>'+d.date+'</time><p>'+d.desc+'</p>'+(d.by?"<time>ثبت‌کننده: "+d.by+"</time>":"")+'</div><span class="badge">'+d.score+'</span><button type="button" class="adm-del" data-del-disc="'+i+'">حذف</button></div>').join("")||'<p class="muted">موردی ثبت نشده</p>';
dl.querySelectorAll("[data-del-disc]").forEach(b=>b.addEventListener("click",()=>{const st=getAdm();st.discipline.splice(+b.dataset.delDisc,1);saveStudents();renderAdmin()}));
const tl=$("#adm-teach-list"),t=DB.teaching||[];
tl.innerHTML=t.map((a)=>'<div class="ann"><h4>'+(a.kind==="taught"?"📘":"📝")+' '+a.lesson+' — '+a.title+'</h4><time>'+a.date+' • '+a.teacher+(a.archived?" • آرشیو":"")+'</time><p>'+a.desc+'</p><div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="adm-del" data-arch="'+a.id+'">'+(a.archived?"خروج از آرشیو":"بایگانی")+'</button><button type="button" class="adm-del" data-del-teach="'+a.id+'">حذف</button></div></div>').join("")||'<p class="muted">تکلیفی ثبت نشده</p>';
tl.querySelectorAll("[data-del-teach]").forEach(b=>b.addEventListener("click",()=>{DB.teaching=DB.teaching.filter(x=>x.id!==b.dataset.delTeach);saveTeaching();renderAdmin()}));
tl.querySelectorAll("[data-arch]").forEach(b=>b.addEventListener("click",()=>{const it=DB.teaching.find(x=>x.id===b.dataset.arch);if(it){it.archived=!it.archived;saveTeaching();renderAdmin()}}));
const al=$("#adm-ann-list");
if(al){al.innerHTML=(DB.announcements||[]).map(a=>'<div class="ann'+(a.important?" important":"")+'"><h4>'+(a.important?"⭐ ":"")+a.title+'</h4><time>'+a.date+'</time><p>'+a.text+'</p>'+(a.image?'<img src="'+a.image+'" class="ann-img" alt="عکس اطلاعیه" loading="lazy">':"")+'<div style="margin-top:8px"><button type="button" class="adm-del" data-del-ann="'+a.id+'">حذف</button></div></div>').join("")||'<p class="muted">اطلاعیه‌ای ثبت نشده</p>';
al.querySelectorAll("[data-del-ann]").forEach(b=>b.addEventListener("click",()=>{DB.announcements=DB.announcements.filter(x=>x.id!==b.dataset.delAnn);saveAnn();renderAdmin()}));}
}
function initAdmin(){
document.querySelectorAll("#admin-nav button").forEach(b=>b.addEventListener("click",()=>showATab(b.dataset.atab)));
const lo=$("#logout-admin-btn");if(lo)lo.addEventListener("click",()=>location.reload());
const rs=$("#adm-reset");if(rs)rs.addEventListener("click",()=>{if(!confirm("همه تغییرات (نمره، انضباط، تدریس، اطلاعیه) پاک شود؟"))return;localStorage.removeItem("gouya_students");localStorage.removeItem("gouya_teaching");localStorage.removeItem("gouya_ann");location.reload()});
const sel=$("#adm-student");if(!sel)return;
sel.addEventListener("change",renderAdmin);
$("#adm-save-profile").addEventListener("click",()=>{const s=getAdm();s.name=$("#adm-name").value.trim()||s.name;s.code=$("#adm-code").value.trim()||s.code;s.grade=$("#adm-grade").value.trim()||s.grade;s.father=$("#adm-father").value.trim();s.phone=$("#adm-phone").value.trim();s.birth=$("#adm-birth").value.trim();saveStudents();const n=$("#adm-profile-note");n.hidden=false;n.textContent="مشخصات ذخیره شد.";renderAdmin()});
$("#adm-add-student").addEventListener("click",()=>{const u=$("#new-u").value.trim(),nm=$("#new-name").value.trim();if(!u||!nm){alert("نام کاربری و نام الزامی است");return}if(DB.students.some(x=>x.username===u)){alert("این نام کاربری تکراری است");return}DB.students.push({username:u,password:$("#new-p").value.trim()||"1234",name:nm,code:$("#new-u").value.trim(),grade:$("#new-grade").value.trim()||"پایه نهم — کلاس ۹/۱",birth:"—",father:"—",phone:"—",average:0,rank:"—",attendance:{present:0,absent:0,late:0},grades:[],discipline:[]});saveStudents();renderAdmin();alert("دانش‌آموز اضافه شد")});
$("#adm-save-grades").addEventListener("click",()=>{const s=getAdm();document.querySelectorAll('#adm-grades-table input[data-gi]').forEach(inp=>{const i=+inp.dataset.gi,f=inp.dataset.f;let v=inp.value.trim();if(f==="marashi"||f==="payani"){v=parseFloat(v);if(isNaN(v))v=0}s.grades[i][f]=v});s.average=calcAvg(s);saveStudents();renderAdmin();alert("نمرات ذخیره شد. معدل جدید: "+s.average)});
$("#adm-add-grade").addEventListener("click",()=>{const l=$("#ng-lesson").value.trim();if(!l){alert("نام درس لازم است");return}const s=getAdm();s.grades.push({lesson:l,teacher:$("#ng-teacher").value.trim()||"—",marashi:parseFloat($("#ng-m").value)||0,payani:parseFloat($("#ng-p").value)||0});s.average=calcAvg(s);saveStudents();$("#ng-lesson").value="";$("#ng-teacher").value="";$("#ng-m").value="";$("#ng-p").value="";renderAdmin()});
$("#adm-add-disc").addEventListener("click",()=>{const t=$("#nd-title").value.trim();if(!t){alert("عنوان لازم است");return}const s=getAdm();if(!s.discipline)s.discipline=[];s.discipline.unshift({date:$("#nd-date").value.trim()||"۵ آذر ۱۴۰۵",title:t,type:$("#nd-type").value,desc:$("#nd-desc").value.trim()||"—",score:$("#nd-score").value,by:"مدیریت"});saveStudents();$("#nd-title").value="";$("#nd-desc").value="";renderAdmin()});
$("#adm-add-teach").addEventListener("click",()=>{const l=$("#nt-lesson").value.trim(),t=$("#nt-title").value.trim();if(!l||!t){alert("درس و عنوان لازم است");return}if(!DB.teaching)DB.teaching=[];DB.teaching.unshift({id:uid("t"),kind:$("#nt-kind").value||"homework",lesson:l,title:t,date:$("#nt-date").value.trim()||"۵ آذر ۱۴۰۵",teacher:$("#nt-teacher").value.trim()||"مدیریت",desc:$("#nt-desc").value.trim()||"—",ts:Date.now(),archived:$("#nt-arch").value==="1"});saveTeaching();$("#nt-lesson").value="";$("#nt-title").value="";$("#nt-teacher").value="";$("#nt-desc").value="";renderAdmin();alert("منتشر شد")});
function compressAnnImage(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const img=new Image();img.onload=()=>{let w=img.width,h=img.height;const maxW=900,maxH=700;const sc=Math.min(1,maxW/w,maxH/h);w=Math.round(w*sc);h=Math.round(h*sc);const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.drawImage(img,0,0,w,h);try{res(c.toDataURL("image/jpeg",0.72))}catch(e){res(r.result)}};img.onerror=rej;img.src=r.result};r.onerror=rej;r.readAsDataURL(file)})}
function setupAnnImageInput(){const inp=$("#na-image");if(!inp||inp.dataset.ready)return;inp.dataset.ready="1";inp.addEventListener("change",async()=>{const f=inp.files&&inp.files[0];if(!f)return;if(!f.type.startsWith("image/")){alert("فقط فایل عکس انتخاب کنید.");inp.value="";return}if(f.size>8*1024*1024){alert("حجم عکس زیاد است (بیش از ۸ مگ). عکس کوچک‌تری انتخاب کنید.");inp.value="";return}try{tempAnnImage=await compressAnnImage(f);const pv=$("#na-preview"),wr=$("#na-preview-wrap");if(pv){pv.src=tempAnnImage}if(wr){wr.hidden=false}}catch(e){alert("خواندن عکس ناموفق بود.")}});const rm=$("#na-image-remove");if(rm)rm.addEventListener("click",()=>{tempAnnImage=null;inp.value="";const wr=$("#na-preview-wrap");if(wr)wr.hidden=true;const pv=$("#na-preview");if(pv)pv.removeAttribute("src")})}
const aa=$("#adm-add-ann");if(aa){setupAnnImageInput();aa.addEventListener("click",()=>{const t=$("#na-title").value.trim();if(!t){alert("عنوان اطلاعیه لازم است");return}if(!DB.announcements)DB.announcements=[];let img=tempAnnImage||null;DB.announcements.unshift({id:uid("a"),title:t,date:$("#na-date").value.trim()||"۵ آذر ۱۴۰۵",text:$("#na-text").value.trim()||"—",important:$("#na-imp").value==="1",image:img});try{saveAnn()}catch(e){DB.announcements.shift();return}$("#na-title").value="";$("#na-text").value="";tempAnnImage=null;const ni=$("#na-image");if(ni)ni.value="";const wr=$("#na-preview-wrap");if(wr)wr.hidden=true;const pv=$("#na-preview");if(pv)pv.removeAttribute("src");renderAdmin();alert(img?"اطلاعیه با عکس منتشر شد و برای همه دانش‌آموزان نمایش داده می‌شود":"اطلاعیه منتشر شد و برای همه دانش‌آموزان نمایش داده می‌شود")})}
}
function myStudents(){
if(!TEACHER)return [];
const cls=TEACHER.classes||[];
return DB.students.filter(s=>cls.some(c=>s.grade.includes(c)));
}
function renderTeacher(){
$("#teacher-name").textContent=TEACHER.name;
$("#teacher-initial").textContent=TEACHER.name.replace("آقای ","").trim().charAt(0);
const lessons=[TEACHER.lesson];if(TEACHER.lesson2)lessons.push(TEACHER.lesson2);
$("#teacher-sub").textContent=lessons.join(" و ")+" • کلاس "+(TEACHER.classes||[]).join(" و ");
$("#teacher-title").textContent="سلام "+TEACHER.name+"!";
$("#teacher-desc").textContent=lessons.join(" و ")+" — کلاس "+(TEACHER.classes||[]).join(" و ");
$("#teacher-chip").textContent=lessons.join(" / ");
const ls=$("#tt-lesson");if(ls)ls.innerHTML=lessons.map(l=>'<option>'+l+'</option>').join("");
const ss=$("#tt-student");const ms=myStudents();
if(ss)ss.innerHTML=ms.map(s=>'<option value="'+s.username+'">'+s.name+' • '+s.grade+'</option>').join("")||'<option value="">دانش‌آموزی نیست</option>';
const tl=$("#tt-list");const mine=(DB.teaching||[]).filter(a=>a.teacher===TEACHER.name).sort((a,b)=>(b.ts||0)-(a.ts||0));
if(tl)tl.innerHTML=mine.length?mine.map(a=>'<div class="ann"><h4>'+(a.kind==="taught"?"📘":"📝")+' '+a.lesson+' — '+a.title+'</h4><time>'+a.date+(a.archived?" • آرشیو":"")+'</time><p>'+a.desc+'</p><div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="adm-del" data-tarch="'+a.id+'">'+(a.archived?"خروج از آرشیو":"بایگانی")+'</button><button type="button" class="adm-del" data-tdel="'+a.id+'">حذف</button></div></div>').join(""):'<p class="muted">هنوز چیزی ثبت نکرده‌اید</p>';
if(tl){
tl.querySelectorAll("[data-tdel]").forEach(b=>b.addEventListener("click",()=>{DB.teaching=DB.teaching.filter(x=>x.id!==b.dataset.tdel);saveTeaching();renderTeacher()}));
tl.querySelectorAll("[data-tarch]").forEach(b=>b.addEventListener("click",()=>{const it=DB.teaching.find(x=>x.id===b.dataset.tarch);if(it){it.archived=!it.archived;saveTeaching();renderTeacher()}}));
}
const dl=$("#tt-disc-list");
if(dl){
const all=[];(DB.students||[]).forEach(s=>{(s.discipline||[]).forEach(d=>{if(d.by===TEACHER.name)all.push({s:s.name,d:d})})});
dl.innerHTML=all.length?all.slice(0,20).map(x=>'<div class="disc '+(x.d.type==="positive"?"positive":"negative")+'"><span class="dot"></span><div><strong>'+x.d.title+' — '+x.s+'</strong><time>'+x.d.date+'</time><p>'+x.d.desc+'</p></div><span class="badge">'+x.d.score+'</span></div>').join(""):'<p class="muted">هنوز موردی ثبت نکرده‌اید</p>';
}
const st=$("#tt-students");
if(st)st.innerHTML=ms.length?ms.map(s=>'<div class="ann"><h4>'+s.name+'</h4><time>'+s.grade+' • معدل '+s.average+' • انضباط: '+(s.discipline||[]).length+' مورد</time></div>').join(""):'<p class="muted">دانش‌آموزی در کلاس شما نیست</p>';
}
function initTeacher(){
document.querySelectorAll("#teacher-nav button").forEach(b=>b.addEventListener("click",()=>showTTab(b.dataset.ttab)));
const lo=$("#logout-teacher-btn");if(lo)lo.addEventListener("click",()=>location.reload());
const add=$("#tt-add");if(!add)return;
add.addEventListener("click",()=>{
const title=$("#tt-title").value.trim();if(!title){alert("عنوان لازم است");return}
const lesson=$("#tt-lesson").value||TEACHER.lesson;
if(!DB.teaching)DB.teaching=[];
DB.teaching.unshift({id:uid("t"),kind:$("#tt-kind").value||"homework",lesson:lesson,title:title,date:$("#tt-date").value.trim()||"۵ آذر ۱۴۰۵",teacher:TEACHER.name,desc:$("#tt-desc").value.trim()||"—",ts:Date.now(),archived:false});
saveTeaching();$("#tt-title").value="";$("#tt-desc").value="";renderTeacher();
const n=$("#tt-note");n.hidden=false;n.textContent="منتشر شد و دانش‌آموزان در بخش «تدریس و تکلیف» می‌بینند.";
});
$("#ttd-add").addEventListener("click",()=>{
const u=$("#tt-student").value;const s=DB.students.find(x=>x.username===u);
if(!s){alert("دانش‌آموز را انتخاب کنید");return}
const t=$("#ttd-title").value.trim();if(!t){alert("عنوان لازم است");return}
if(!s.discipline)s.discipline=[];
s.discipline.unshift({date:$("#ttd-date").value.trim()||"۵ آذر ۱۴۰۵",title:t,type:$("#ttd-type").value,desc:$("#ttd-desc").value.trim()||"—",score:$("#ttd-score").value,by:TEACHER.name});
saveStudents();$("#ttd-title").value="";$("#ttd-desc").value="";renderTeacher();
const n=$("#ttd-note");n.hidden=false;n.textContent="مورد انضباطی برای "+s.name+" ثبت شد و در پرونده او نمایش داده می‌شود.";
});
}
document.addEventListener("DOMContentLoaded",init);
