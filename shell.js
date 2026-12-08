(function(){
var IC={
home:'<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
img:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
merge:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
spell:'<path d="M4 18l4-11 4 11M5.5 14h5"/><path d="M14 14l3 3 5-6"/>',
cv:'<path d="M6 3h9l4 4v14H6z"/><circle cx="12" cy="11" r="2.2"/><path d="M8.5 17c.6-2 2-3 3.5-3s2.9 1 3.5 3"/>',
cap:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5M22 9v6"/>',
calc:'<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8 7h8M8 11h2M12 11h2M8 15h2M12 15h2M16 11v6"/>',
cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18M8 14h2M12 14h2M16 14h2M8 17h2M12 17h2"/>',
cards:'<rect x="3" y="7" width="14" height="12" rx="2.5"/><path d="M7 7V5.5A2.5 2.5 0 0 1 9.5 3H19a2 2 0 0 1 2 2v8a2.5 2.5 0 0 1-2.5 2.5H17"/>',
scan:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M8 9h8M8 12h8M8 15h5"/>',
book:'<path d="M3 5c3-1.5 6-1.5 9 1 3-2.5 6-2.5 9-1v14c-3-1.5-6-1.5-9 1-3-2.5-6-2.5-9-1z"/><path d="M12 6v14"/>',
quiz:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8l1.3 1.3L11.5 7M8 14l1.3 1.3L11.5 13M14 8h3M14 14h3"/>',
ques:'<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 16.5v.1"/>',
list:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="18" r="1.2"/>',
trophy:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 21h8M9 18h6"/>',
bolt:'<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5L15.5 10"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
device:'<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
arrow:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
free:'<circle cx="12" cy="12" r="9"/><path d="M9 9.5c.6-1 1.7-1.5 3-1.5 1.8 0 3 .9 3 2.2 0 3-6 1.6-6 4.6 0 1.3 1.2 2.2 3 2.2 1.3 0 2.4-.5 3-1.5"/>',
grid:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
wand:'<path d="M5 19L17 7M14 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM19 13l.7 1.3 1.3.7-1.3.7-.7 1.3-.7-1.3-1.3-.7 1.3-.7z"/>'
};
window.__IC=IC;
function svg(n,c){return '<svg class="'+(c||'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[n]+'</svg>'}
window.__svg=svg;
function fill(root){(root||document).querySelectorAll('i[data-ic]').forEach(function(e){var t=document.createElement('span');t.innerHTML=svg(e.dataset.ic,e.dataset.c||e.className||'');e.replaceWith(t.firstChild)})}
var TOOLS=[
['ضغط الصور','index.html#compress','تقليل حجم الصور'],['دمج PDF','index.html#pdf','جمع ملفات PDF'],['تصحيح النصوص','index.html#spell','أخطاء إملائية شائعة'],
['السيرة الذاتية','cv.html','إنشاء CV'],['تلخيص الدروس والنصوص','study-summary.html','دراسة'],['إنشاء أسئلة مراجعة','study-questions.html','دراسة'],
['حساب المعدل والتراكمي','study-gpa.html','دراسة'],['إنشاء اختبارات إلكترونية','study-quiz.html','دراسة'],['أهم النقاط والتعريفات','study-points.html','دراسة'],
['بطاقات المذاكرة','study-cards.html','دراسة'],['جدول وخطة المذاكرة','study-plan.html','دراسة'],['استخراج النص من الصور وPDF','study-ocr.html','دراسة'],['أدوات الدراسة للطلاب','study.html','قسم']];
var path=location.pathname.split('/').pop()||'index.html';
var cur=path==='index.html'?'home':path==='cv.html'?'cv':(path.indexOf('study')===0?'study':'');
var nav=[['home','الرئيسية','index.html','home'],['img','ضغط الصور','index.html#compress','img'],['merge','دمج PDF','index.html#pdf','merge'],['spell','تصحيح النصوص','index.html#spell','spell'],['cv','السيرة الذاتية','cv.html','cv'],['study','أدوات الدراسة للطلاب','study.html','cap']];
var logo='<svg viewBox="0 0 48 48"><path d="M4 14c7-3 14-2 20 2 6-4 13-5 20-2v24c-7-3-14-2-20 2-6-4-13-5-20-2z" fill="#2c3fb0"/><path d="M24 16v24" stroke="#fff" stroke-width="2"/><path d="M30 6c4 1 8 5 8 10-5-1-8-4-8-10z" fill="#f5b72a"/><path d="M14 24h6M14 29h6M28 24h6M28 29h6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
function build(){
 document.head.insertAdjacentHTML('beforeend','<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">');
 var app=document.createElement('div');app.className='app';
 var main=document.createElement('div');main.className='main';
 var keep=[];Array.prototype.slice.call(document.body.childNodes).forEach(function(n){
  if(n.nodeType===1&&(n.tagName==='SCRIPT'||n.id==='print-root'||n.tagName==='HEADER'||n.tagName==='FOOTER'))return;
  main.appendChild(n)});
 var top=document.createElement('div');top.className='topbar';
 top.innerHTML='<a class="brand" href="index.html">'+logo+'<span><b>أدوات عربية</b><small>مجانية وتعمل داخل متصفحك</small></span></a>'+
 '<div class="search">'+svg('search')+'<input type="search" id="gsearch" placeholder="ابحث عن أداة..." autocomplete="off" aria-label="بحث عن أداة"><div class="sres" id="sres"></div></div>'+
 '<button class="menu-btn" id="menubtn" aria-label="القائمة">'+svg('menu')+'</button>';
 var side=document.createElement('aside');side.className='side';
 side.innerHTML='<nav>'+nav.map(function(n){return '<a href="'+n[2]+'"'+(n[0]===cur?' class="on"':'')+'>'+svg(n[3])+n[1]+'</a>'}).join('')+'</nav>'+
 '<div class="promo">'+svg('trophy')+'<b>كل الأدوات في مكان واحد</b><a href="index.html#all">تصفح الأدوات</a></div>';
 var scrim=document.createElement('div');scrim.className='scrim';
 app.appendChild(top);app.appendChild(main);app.appendChild(side);
 document.body.insertBefore(app,document.body.firstChild);document.body.appendChild(scrim);

 fill(document);
 function close(){document.body.classList.remove('nav-open')}
 document.getElementById('menubtn').onclick=function(){document.body.classList.toggle('nav-open')};
 scrim.onclick=close;side.addEventListener('click',function(e){if(e.target.closest('a'))close()});
 var inp=document.getElementById('gsearch'),res=document.getElementById('sres');
 inp.addEventListener('input',function(){
  var q=inp.value.trim();if(!q){res.style.display='none';return}
  var r=TOOLS.filter(function(t){return (t[0]+' '+t[2]).indexOf(q)>-1});
  res.innerHTML=r.length?r.map(function(t){return '<a href="'+t[1]+'">'+t[0]+'<small>'+t[2]+'</small></a>'}).join(''):'<div class="none">لا توجد أداة بهذا الاسم</div>';
  res.style.display='block'});
 inp.addEventListener('keydown',function(e){if(e.key==='Enter'){var a=res.querySelector('a');if(a)location.href=a.getAttribute('href')}});
 document.addEventListener('click',function(e){if(!e.target.closest('.search'))res.style.display='none'});
}
build();
var am=document.createElement('script');am.type='module';am.src='account.js';document.head.appendChild(am);
})();
