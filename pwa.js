(()=>{
const head=(tag,a)=>document.head.appendChild(Object.assign(document.createElement(tag),a));
if(!document.querySelector('link[rel=manifest]'))head("link",{rel:"manifest",href:"manifest.json"});
if(!document.querySelector('link[rel=apple-touch-icon]'))head("link",{rel:"apple-touch-icon",href:"apple-touch-icon.png"});
head("meta",{name:"theme-color",content:"#a9d8f5"});

/* أبيض وبيبي بلو فقط */
head("style",{textContent:`
html:root:root{--bg:#fff;--card:#fff;--ink:#12405f;--mut:#56809c;--ac:#1f6f9f;--soft:#e8f5fd;--ln:#cfe8f8;--gold:#89cff0;--ok:#1f6f9f;--warn:#3b86b5;--bad:#c0392b;--grey:#dcedf8;--sel:#1f6f9f;--sh:0 8px 24px rgba(31,111,159,.10);color-scheme:light}
body{background:#fff}
input,select,textarea{background:#f5fbff}
.hero,.tot,.exp .ic,.btn:not(.g):not(.r),nav button.on{background:#a9d8f5;color:#0f3a57}
.hero a{color:#0f3a57;background:#fff}
.tot input{background:#fff;color:#0f3a57;border-color:#fff}
.tot input::placeholder{color:#7aa3bd}
.bar i{background:#5fb4e5}
#ask{position:fixed;inset-inline:14px;bottom:calc(112px + env(safe-area-inset-bottom,0px));max-width:420px;margin:auto;background:#fff;border:2px solid #a9d8f5;border-radius:22px;padding:16px;box-shadow:0 12px 34px rgba(31,111,159,.25);z-index:8}
#ask p{margin:0 0 12px;font-weight:600}`});

const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const reg="serviceWorker"in navigator?navigator.serviceWorker.register("sw.js").then(()=>navigator.serviceWorker.ready):null;
const standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone;
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
let deferred=null,later={};

function ask(id,text,yes,action){
  if(document.getElementById("ask")||later[id])return;
  const d=document.createElement("div");d.id="ask";
  d.innerHTML=`<p>${text}</p><div class="row">${yes?`<button class="btn" id="ay">${yes}</button>`:""}<button class="btn g" id="an">لاحقًا</button></div>`;
  document.body.appendChild(d);
  d.querySelector("#an").onclick=()=>{later[id]=1;d.remove()};
  if(yes)d.querySelector("#ay").onclick=()=>{later[id]=1;d.remove();action()};
}
addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e});
addEventListener("appinstalled",()=>{deferred=null;toast("تم تحميل التطبيق")});

const PUB="BMpOCSMt-XVjfeFogQ1YRt1dKbOWX5wKvnZ6_O4S4upwDSTSsryVKJ4paxlA2jVbjIPrc3W-tuuP_BZqaFUvZGk";
let saved="";
async function check(){
  if(!reg||!("PushManager"in window)||Notification.permission!=="granted"||!me)return;
  try{
    const r=await reg;
    const key=Uint8Array.from(atob(PUB.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
    const sub=await r.pushManager.getSubscription()||await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
    if(saved===me.id+sub.endpoint)return;
    const{error}=await sb.rpc("sahab_save_push",{p_sub:sub.toJSON()});
    if(error)console.error(error);else saved=me.id+sub.endpoint;
  }catch(e){console.error(e)}
}
setInterval(()=>{
  if(!standalone){
    if(deferred)ask("install","هل تريد تحميل التطبيق؟","نعم، حمّله",()=>{deferred.prompt();deferred=null});
    else if(ios)ask("ios","لتحميل التطبيق: افتح زر المشاركة في المتصفح ثم «إضافة إلى الشاشة الرئيسية».");
  }
  if(me&&"Notification"in window&&Notification.permission==="default")
    ask("notif","تبي توصلك إشعارات الحجوزات؟","تفعيل الإشعارات",async()=>{if(await Notification.requestPermission()==="granted"){toast("تم تفعيل الإشعارات");check()}});
},2000);
setInterval(check,30000);setTimeout(check,4000);
document.addEventListener("visibilitychange",check);
})();
