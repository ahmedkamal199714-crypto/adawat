import{initializeApp}from'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import{getAuth,onAuthStateChanged,signInWithPopup,GoogleAuthProvider,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,signOut,deleteUser}from'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import{getFirestore,doc,setDoc,getDoc,getDocs,collection,deleteDoc,serverTimestamp}from'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
const app=initializeApp({apiKey:"AIzaSyAfp8yq22PW5YzVgxMmG11LakSE_tWgY3o",authDomain:"adawat-tools.firebaseapp.com",projectId:"adawat-tools",storageBucket:"adawat-tools.firebasestorage.app",messagingSenderId:"949786545171",appId:"1:949786545171:web:786ee6ed31184ff7f683e6"});
const auth=getAuth(app),db=getFirestore(app);
const page=location.pathname.split('/').pop()||'index.html';
const MAP={'cv.html':{key:'adawat_cv_v1',id:'cv',name:'السيرة الذاتية'},'study-cards.html':{key:'adawat_cards_v1',id:'cards',name:'بطاقات المذاكرة'}};
const here=MAP[page];
const ERR={'auth/invalid-credential':'الإيميل أو كلمة المرور غير صحيحة.','auth/invalid-email':'اكتب إيميل صحيح.','auth/email-already-in-use':'هذا الإيميل مسجّل من قبل، جرّب تسجيل الدخول.','auth/weak-password':'كلمة المرور قصيرة، استخدم 6 أحرف على الأقل.','auth/popup-closed-by-user':'تم إغلاق نافذة جوجل.','auth/network-request-failed':'تعذّر الاتصال بالإنترنت.','auth/too-many-requests':'محاولات كثيرة، انتظر قليلًا ثم أعد المحاولة.','auth/requires-recent-login':'سجّل الخروج ثم ادخل من جديد وأعد المحاولة.','permission-denied':'غير مسموح.'};
const em=e=>ERR[e&&e.code]||'حدث خطأ، حاول مرة أخرى.';
const css=document.createElement('style');css.textContent=`
.acc-btn{border:1px solid #cfd5ee;background:#fff;color:#2c3fb0;border-radius:12px;padding:0 16px;height:44px;font:700 14px Cairo,sans-serif;cursor:pointer;white-space:nowrap}
.acc-btn:hover{background:#eef0fb}
.acc-ov{position:fixed;inset:0;background:rgba(13,22,80,.55);display:none;align-items:center;justify-content:center;z-index:100;padding:16px}
.acc-ov.on{display:flex}
.acc-box{background:#fff;border-radius:18px;max-width:430px;width:100%;max-height:92vh;overflow:auto;padding:24px;font-family:Cairo,sans-serif;color:#1a2050;direction:rtl;box-shadow:0 20px 60px rgba(0,0,0,.3)}
.acc-box h2{margin:0 0 6px;font-size:21px}.acc-box p{margin:6px 0;font-size:14px;line-height:1.8;color:#4a5280}
.acc-box input{width:100%;box-sizing:border-box;border:1px solid #cfd5ee;border-radius:10px;padding:11px 12px;font:15px Cairo,sans-serif;margin:6px 0;direction:ltr;text-align:left}
.acc-box button.b{width:100%;border:0;border-radius:11px;padding:12px;font:700 15px Cairo,sans-serif;cursor:pointer;margin:5px 0;background:#2c3fb0;color:#fff}
.acc-box button.g{background:#fff;color:#1a2050;border:1px solid #cfd5ee}
.acc-box button.d{background:#fff;color:#b3261e;border:1px solid #e8b4b0}
.acc-box button:disabled{opacity:.6;cursor:wait}
.acc-box .msg{min-height:22px;font-size:14px;font-weight:600;color:#1a7a3c}.acc-box .msg.er{color:#b3261e}
.acc-box .priv{background:#f3f5ff;border-radius:12px;padding:10px 14px;margin-top:14px;font-size:13px;line-height:1.8;color:#3a4270}
.acc-box .x{float:left;background:none;border:0;font-size:24px;cursor:pointer;color:#4a5280;width:auto;padding:0;margin:0}
.acc-box hr{border:0;border-top:1px solid #e2e6f5;margin:14px 0}
`;document.head.appendChild(css);
const btn=document.createElement('button');btn.className='acc-btn';btn.id='accbtn';btn.textContent='تسجيل الدخول';
const top=document.querySelector('.topbar'),mb=document.getElementById('menubtn');
if(top){top.insertBefore(btn,mb||null)}
const ov=document.createElement('div');ov.className='acc-ov';ov.innerHTML='<div class="acc-box" role="dialog" aria-modal="true" aria-label="الحساب"></div>';document.body.appendChild(ov);
const box=ov.firstChild;let user=null,mode='in';
const PRIV='<div class="priv"><b>ما الذي يُحفظ بالضبط؟</b><br>الحساب اختياري، والأدوات كلها تعمل بدونه. عند الدخول نحفظ اسمك وإيميلك فقط للتعرّف على حسابك. لا يُرسَل أي شيء من بياناتك إلا عندما تضغط زر «حفظ في حسابي»، وعندها نحفظ فقط بيانات الصفحة المفتوحة (السيرة الذاتية أو بطاقات المذاكرة). ملفات الصور وPDF وأدوات الضغط والدمج والتصحيح لا تُرفع ولا تُحفظ أبدًا. كل مستخدم يرى بياناته فقط، ويمكنك حذفها أو حذف حسابك في أي وقت.</div>';
const $=s=>box.querySelector(s);
function msg(t,er){const m=$('.msg');if(m){m.textContent=t||'';m.className='msg'+(er?' er':'')}}
function busy(on){box.querySelectorAll('button').forEach(b=>b.disabled=on)}
function viewIn(){box.innerHTML='<button class="x" aria-label="إغلاق">×</button><h2>'+(mode==='in'?'تسجيل الدخول':'إنشاء حساب')+'</h2><p>اختياري. تحتاجه فقط لو أردت حفظ سيرتك أو بطاقاتك وفتحها من جهاز آخر.</p><button class="b g" id="gg">المتابعة بحساب جوجل</button><hr><input type="email" id="em" placeholder="الإيميل" autocomplete="email"><input type="password" id="pw" placeholder="كلمة المرور" autocomplete="'+(mode==='in'?'current-password':'new-password')+'"><button class="b" id="go">'+(mode==='in'?'دخول':'إنشاء الحساب')+'</button><button class="b g" id="sw">'+(mode==='in'?'ليس لديك حساب؟ أنشئ حسابًا':'لديك حساب؟ سجّل الدخول')+'</button>'+(mode==='in'?'<button class="b g" id="rs">نسيت كلمة المرور</button>':'')+'<div class="msg" role="status"></div>'+PRIV;
 $('.x').onclick=close;
 $('#gg').onclick=async()=>{busy(true);try{await signInWithPopup(auth,new GoogleAuthProvider())}catch(e){msg(em(e),1)}busy(false)};
 $('#go').onclick=async()=>{const e=$('#em').value.trim(),p=$('#pw').value;if(!e||!p){msg('اكتب الإيميل وكلمة المرور.',1);return}busy(true);try{mode==='in'?await signInWithEmailAndPassword(auth,e,p):await createUserWithEmailAndPassword(auth,e,p)}catch(x){msg(em(x),1)}busy(false)};
 $('#sw').onclick=()=>{mode=mode==='in'?'up':'in';viewIn()};
 const rs=$('#rs');if(rs)rs.onclick=async()=>{const e=$('#em').value.trim();if(!e){msg('اكتب إيميلك أولًا ثم اضغط «نسيت كلمة المرور».',1);return}busy(true);try{await sendPasswordResetEmail(auth,e);msg('أرسلنا رابط إعادة التعيين إلى إيميلك.')}catch(x){msg(em(x),1)}busy(false)}}
const ref=id=>doc(db,'users',user.uid,'saved',id);
function viewOut(){
 let h='<button class="x" aria-label="إغلاق">×</button><h2>حسابي</h2><p>داخل بحساب: <b dir="ltr">'+(user.email||user.displayName||'')+'</b></p>';
 if(here){h+='<hr><p><b>'+here.name+'</b>: لن يُحفظ شيء إلا عند الضغط.</p><button class="b" id="sv">حفظ في حسابي</button><button class="b g" id="op">فتح من حسابي</button>'}
 else h+='<p>افتح صفحة السيرة الذاتية أو بطاقات المذاكرة لتحفظ بياناتها في حسابك.</p>';
 h+='<hr><button class="b d" id="dl">حذف بياناتي المحفوظة في الحساب</button><button class="b d" id="da">حذف حسابي نهائيًا</button><button class="b g" id="so">تسجيل الخروج</button><div class="msg" role="status"></div>'+PRIV;
 box.innerHTML=h;$('.x').onclick=close;
 $('#so').onclick=()=>signOut(auth);
 if(here){
  $('#sv').onclick=async()=>{busy(true);try{let raw=localStorage.getItem(here.key);if(!raw){msg('لا توجد بيانات محفوظة على جهازك لهذه الصفحة.',1);busy(false);return}
   let note='';if(raw.length>900000){try{const o=JSON.parse(raw);if(o&&o.p&&o.p.photo){o.p.photo='';raw=JSON.stringify(o);note=' (لم تُحفظ الصورة الشخصية لكبر حجمها)'}}catch(e){}}
   if(raw.length>900000){msg('البيانات أكبر من الحد المسموح للحفظ.',1);busy(false);return}
   await setDoc(ref(here.id),{data:raw,updatedAt:serverTimestamp()});msg('تم الحفظ في حسابك.'+note)}catch(e){msg(em(e),1)}busy(false)};
  $('#op').onclick=async()=>{busy(true);try{const s=await getDoc(ref(here.id));if(!s.exists()){msg('لا توجد بيانات محفوظة في حسابك لهذه الصفحة.',1);busy(false);return}
   if(!confirm('سيستبدل هذا ما هو موجود على جهازك لهذه الصفحة. متابعة؟')){busy(false);return}
   localStorage.setItem(here.key,s.data().data);msg('تم الفتح، جارٍ تحديث الصفحة...');setTimeout(()=>location.reload(),600)}catch(e){msg(em(e),1)}busy(false)}}
 $('#dl').onclick=async()=>{if(!confirm('حذف كل ما حفظته في حسابك؟ بياناتك على جهازك لن تتأثر.'))return;busy(true);try{const q=await getDocs(collection(db,'users',user.uid,'saved'));await Promise.all(q.docs.map(d=>deleteDoc(d.ref)));msg('تم حذف بياناتك المحفوظة في الحساب.')}catch(e){msg(em(e),1)}busy(false)};
 $('#da').onclick=async()=>{if(!confirm('سيُحذف حسابك وكل بياناته المحفوظة نهائيًا. متابعة؟'))return;busy(true);try{const q=await getDocs(collection(db,'users',user.uid,'saved'));await Promise.all(q.docs.map(d=>deleteDoc(d.ref)));await deleteUser(user);close()}catch(e){msg(em(e),1);busy(false)}}}
function render(){user?viewOut():viewIn()}
function open(){render();ov.classList.add('on')}
function close(){ov.classList.remove('on')}
btn.onclick=open;ov.addEventListener('click',e=>{if(e.target===ov)close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
onAuthStateChanged(auth,u=>{user=u;btn.textContent=u?'حسابي':'تسجيل الدخول';if(ov.classList.contains('on'))render()});
window.__acc={auth,db};
