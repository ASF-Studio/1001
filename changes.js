(()=>{
let L=[],XX=[];const dr={x:"",mode:"each"};
const CATS=[...EXP.filter(e=>e[0]!=="other").map(e=>e[2]),"تنظيف","صيانة","مصروفات أخرى"];
EXP.length=0;
const oLoad=load;load=async()=>{await oLoad();
  const[a,b]=await Promise.all([sb.from("sahab_profit_log").select("*").order("id",{ascending:false}),sb.from("sahab_expense_items").select("*")]);
  L=a.error?null:a.data;XX=b.data||[];};
/* أقرب وصول أول */
const oBook=vBook;vBook=()=>{const td=iso(new Date()),gr=b=>b.status==="cancelled"?2:b.departure<td?1:0;
  B.sort((a,b)=>gr(a)-gr(b)||(gr(a)?-1:1)*a.arrival.localeCompare(b.arrival));oBook();};
/* المصروفات: القائمة اللي فوق فقط */
const oExp=vExp;vExp=()=>{oExp();
  document.querySelectorAll("#main>.card").forEach(c=>{if(c.querySelector("h2")?.textContent==="المصروفات الثابتة")c.remove()});
  const sel=$("#xc");if(sel)sel.innerHTML=CATS.map(c=>`<option>${c}</option>`).join("");};
/* التقارير: تفصيل المصروفات حسب التصنيف */
const oData=repData;repData=()=>{EXP.length=0;const d=oData();
  const f=XX.filter(x=>(!rep.from||x.spent_on>=rep.from)&&(!rep.to||x.spent_on<=rep.to));
  [...new Set(f.map(x=>x.category))].forEach(c=>{EXP.push([c,"other",esc(c)]);EV[c]=f.filter(x=>x.category===c).reduce((a,x)=>a+num(x.amount),0)});return d};
/* حذف تجربة الإشعار */
const oRender=render;render=()=>{oRender();$("#testNotif")?.remove()};
document.head.insertAdjacentHTML("beforeend","<style>.pt{width:100%;border-collapse:collapse;font-size:14px}.pt th,.pt td{padding:8px 4px;border-bottom:1px solid var(--ln);text-align:start;white-space:nowrap}</style>");
/* الأرباح */
vProf=()=>{
  const off=canEdit()?"":"disabled",f2=n=>`<span class="${n<0?"s-bad":""}" dir="ltr">${fmt(n)}</span>`;
  const calc=()=>shares().map(s=>{const b=num(PR)*s.r/100,d=dr.mode==="each"?num(dr.x):num(dr.x)*s.r/100;return{n:s.n,r:s.r,b,d,a:b-d}});
  const table=l=>`<div style="overflow-x:auto"><table class="pt"><tr><th>الاسم</th><th>النسبة</th><th>حصته</th><th>الخصم</th><th>الصافي</th></tr>${l.map(p=>`<tr><td>${esc(p.n)}</td><td>${p.r}٪</td><td>${f2(p.b)}</td><td>${f2(p.d)}</td><td><b>${f2(p.a)}</b></td></tr>`).join("")}</table></div>`;
  $("#main").innerHTML=`<div class="tot"><div class="row"><div>المجموع (ريال)<input id="tt" inputmode="decimal" placeholder="0" value="${esc(PR)}" ${off} aria-label="المجموع"></div><div>المصروفات (ريال)<input id="tx" inputmode="decimal" placeholder="0" value="${esc(dr.x)}" ${off} aria-label="المصروفات"></div></div>
  <label for="md" style="color:inherit">طريقة خصم المصروفات</label><select id="md" ${off}><option value="each">المبلغ كامل من كل شخص</option><option value="split">تتقسم عليهم حسب النسبة</option></select>
  <button class="btn g" id="sp" style="width:100%;margin-top:12px;background:#fff" ${off}>حفظ</button></div>
  <div class="sh" id="pv"></div>
  <h2 style="margin-top:18px">السجل المحفوظ</h2>${L===null?'<div class="card mut">شغّل ملف profit_log.sql في Supabase عشان يشتغل الحفظ.</div>':L.map(x=>`<div class="card"><b>${new Date(x.created_at).toLocaleDateString("ar-u-nu-latn-ca-gregory")}</b><p>المجموع: <b>${fmt(x.total)}</b> · المصروفات: <b>${fmt(x.expenses)}</b> ريال<br><span class="mut">${x.mode==="each"?"المصروفات مخصومة كاملة من كل شخص":"المصروفات مقسومة حسب النسبة"}</span></p>${table(x.rows)}<p>صافي الجميع: <b>${f2(x.rows.reduce((a,p)=>a+p.a,0))}</b> ريال</p>${canEdit()?`<button class="btn r s" data-l="${x.id}">حذف</button>`:""}</div>`).join("")||'<div class="card mut">ما فيه شي محفوظ للحين.</div>'}`;
  const show=()=>$("#pv").innerHTML=calc().map(p=>`<div>${esc(p.n)} <span class="mut">${p.r}٪</span><b>${f2(p.a)}</b><span class="mut">ريال</span></div>`).join("");
  $("#md").value=dr.mode;show();
  $("#tt").oninput=e=>{PR=e.target.value;show()};$("#tx").oninput=e=>{dr.x=e.target.value;show()};$("#md").onchange=e=>{dr.mode=e.target.value;show()};
  $("#sp").onclick=async()=>{if(num(PR)<=0){toast("أدخل المجموع");return}const btn=$("#sp");btn.disabled=true;
    if(await dbw(sb.from("sahab_profit_log").insert({total:num(PR),expenses:num(dr.x),mode:dr.mode,rows:calc()}),"تم الحفظ")){await dbw(sb.from("sahab_profit").upsert({id:1,total:num(PR)}));await reload()}else btn.disabled=false};
  document.querySelectorAll("[data-l]").forEach(b=>b.onclick=async()=>{if(!b.dataset.c){b.dataset.c=1;b.textContent="تأكيد الحذف";return}if(await dbw(sb.from("sahab_profit_log").delete().eq("id",b.dataset.l),"تم الحذف"))reload()});
};
if(me)reload();
})();
