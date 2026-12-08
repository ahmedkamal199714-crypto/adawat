'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ===== text engine (no AI: rule-based / statistical) ===== */
const STOP=new Set('في من على إلى الى عن أن ان إن كان كانت يكون تكون هذا هذه ذلك تلك التي الذي الذين اللذان ما لا لم لن قد هو هي هم هن نحن أنا أنت كل بعض بين عند أو او و ثم لكن حتى إذا اذا إذ مع هناك هنا كما أي اي أيضا ايضا بعد قبل خلال حيث وقد فقد به بها بهم له لها لهم منه منها منهم فيه فيها فيهم عليه عليها عليهم إليه اليه إليها اليها عنه عنها التى الذى ذات هذان هاتان أما اما إلا الا غير سوى لذلك لأن لان بأن بان أنه انه أنها انها وهو وهي وكان وفي ومن وعلى والتي والذي ويمكن يمكن يتم تم يعد تعد ليس ليست مثل عدة أحد احد جميع كلا وهذا وهذه فإن فان ثانيا أولا لقد وقد the a an of to in and is are was were be that this for on with as by it from at or'.split(/\s+/));
const norm=s=>String(s).replace(/[\u064B-\u065F\u0670\u0640]/g,'');
const sentences=t=>norm(t).replace(/\r/g,'').split(/(?<=[.!؟?۔])\s+|\n+/).map(s=>s.trim()).filter(s=>s.length>8);
const words=s=>norm(s).split(/[^\u0600-\u06FFa-zA-Z0-9]+/).filter(Boolean);
const stem=w=>{w=w.toLowerCase();if(/^[\u0600-\u06FF]/.test(w)){w=w.replace(/^(و|ف)?(ال|بال|لل|كال)/,'');}return w};
function freq(text){const f={};words(text).forEach(w=>{if(w.length<3||STOP.has(w))return;const k=stem(w);if(k.length<3||STOP.has(k))return;f[k]=(f[k]||0)+1});return f}
const STAGE_LEN={primary:90,middle:130,high:180,uni:300};
function scoreSentences(text){
  const f=freq(text),S=sentences(text),max=Math.max(1,...Object.values(f));
  return S.map((s,i)=>{const ws=words(s).filter(w=>w.length>=3&&!STOP.has(w));
    let sc=ws.reduce((a,w)=>a+((f[stem(w)]||0)/max),0)/Math.max(6,ws.length);
    if(i===0)sc*=1.25;if(/\d/.test(s))sc*=1.05;return {s,i,sc,len:s.length}});
}
function summarize(text,ratio){
  const sc=scoreSentences(text);if(!sc.length)return [];
  const n=Math.max(1,Math.round(sc.length*ratio));
  return sc.slice().sort((a,b)=>b.sc-a.sc).slice(0,n).sort((a,b)=>a.i-b.i).map(x=>x.s);
}
const DEF_RE=/^(.{2,60}?)\s+(هو|هي|هم|تعني|يعني|يعرف بأنه|تعرف بأنها|يعرف بأنها|تعرف بأنه|يقصد به|يقصد بها|تقصد بها|عبارة عن|is defined as|refers to|is a|is an)\s+(.{12,})$/i;
function definitions(text){
  const out=[],seen=new Set();
  sentences(text).forEach(s=>{
    let m=s.match(DEF_RE),term,def;
    if(m){term=m[1];def=m[3];}
    else{m=s.match(/^(.{2,40}?)\s*:\s*(.{15,})$/);if(m){term=m[1];def=m[3];}}
    if(!m)return;
    term=term.replace(/^(إن|أن|ان|و|ف)\s+/,'').replace(/^(تعريف|مفهوم|يقصد ب|المقصود ب)\s*/,'').trim();
    if(!term||words(term).length>6||seen.has(term))return;
    seen.add(term);out.push({term,def:def.replace(/[.؟?!]$/,'').trim(),full:s});
  });
  return out;
}
function keywords(text,n){
  const f=freq(text),firstForm={};
  words(text).forEach(w=>{const k=stem(w);if(!firstForm[k]&&!STOP.has(w))firstForm[k]=w});
  return Object.entries(f).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,c])=>({w:firstForm[k]||k,c}));
}
function pickBlank(s,f){
  const ws=words(s).filter(w=>w.length>=4&&!STOP.has(w)&&!/^\d+$/.test(w));
  if(!ws.length)return null;
  let best=null,bs=-1;ws.forEach((w,i)=>{const v=(f[stem(w)]||0)+(i>0?.5:0);if(v>bs){bs=v;best=w}});
  return best;
}
function blankSentence(s,w){const i=norm(s).indexOf(w);if(i<0)return null;return norm(s).slice(0,i)+'_____'+norm(s).slice(i+w.length)}
function distractors(ans,pool,n){
  const c=shuffle(pool.filter(w=>w!==ans&&stem(w)!==stem(ans)&&Math.abs(w.length-ans.length)<=3));
  return c.slice(0,n);
}
function genQuestions(text,{count=10,diff='med',stage='high',mcq=false}={}){
  const f=freq(text),maxLen=STAGE_LEN[stage]||180;
  const defs=definitions(text).filter(d=>d.full.length<=maxLen*1.6);
  const pool=Object.keys(f).filter(k=>k.length>=4);
  const poolWords=[...new Set(words(text).filter(w=>w.length>=4&&!STOP.has(w)))];
  const scored=scoreSentences(text).filter(x=>x.len>=25&&x.len<=maxLen).sort((a,b)=>b.sc-a.sc);
  const qs=[];
  if(!mcq||defs.length>=4){
    defs.forEach(d=>{
      if(mcq){const others=shuffle(defs.filter(x=>x!==d)).slice(0,3);if(others.length<3)return;
        const cut=s=>s.length>110?s.slice(0,107)+'…':s;
        const opts=shuffle([d.def,...others.map(o=>o.def)]).map(cut);
        qs.push({q:'ما المقصود بـ «'+d.term+'»؟',a:cut(d.def),opts,kind:'def'});}
      else qs.push({q:(diff==='hard'?'اشرح بأسلوبك: ':'ما المقصود بـ ')+'«'+d.term+'»'+(diff==='hard'?'.':'؟'),a:d.def,kind:'def'});
    });
  }
  const used=new Set(defs.map(d=>d.full));
  for(const x of scored){
    if(used.has(x.s))continue;
    const ans=pickBlank(x.s,f);if(!ans)continue;
    let q=blankSentence(x.s,ans);if(!q)continue;
    let a=ans;
    if(diff==='hard'&&!mcq){const ans2=pickBlank(x.s.replace(ans,''),f);const q2=ans2&&blankSentence(q,ans2);if(q2){q=q2;a=ans+' / '+ans2;}}
    const item={q:'أكمل: '+q,a,kind:'blank'};
    if(mcq){const d=distractors(ans,poolWords,3);if(d.length<3)continue;item.opts=shuffle([ans,...d]);}
    else if(diff==='easy'){const d=distractors(ans,poolWords,2);if(d.length)item.hint=shuffle([ans,...d]).join(' ، ');}
    qs.push(item);used.add(x.s);
  }
  return shuffle(qs).slice(0,count);
}

/* ===== blocks -> text / html / pdf / word ===== */
function blocksText(title,blocks){
  const L=[title,''];
  blocks.forEach(b=>{
    if(b.t==='h')L.push('',b.x);else if(b.t==='p')L.push(b.x);else if(b.t==='li')L.push('• '+b.x);
    else if(b.t==='qa'){L.push('س: '+b.q);if(b.a)L.push('ج: '+b.a);L.push('')}
    else if(b.t==='table')b.rows.forEach(r=>L.push(r.join(' | ')));
  });
  return L.join('\n').trim();
}
function blocksHTML(title,blocks){
  let h='<div class="doc" dir="rtl" lang="ar"><h1>'+esc(title)+'</h1>';
  blocks.forEach(b=>{
    if(b.t==='h')h+='<h2 class="blk">'+esc(b.x)+'</h2>';
    else if(b.t==='p')h+='<p class="blk">'+esc(b.x)+'</p>';
    else if(b.t==='li')h+='<div class="li blk"><span>'+esc(b.x)+'</span></div>';
    else if(b.t==='qa')h+='<div class="qa blk"><b>'+esc(b.q)+'</b>'+(b.a?'<span>'+esc(b.a)+'</span>':'')+'</div>';
    else if(b.t==='table'){h+='<table><thead><tr>'+b.rows[0].map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+b.rows.slice(1).map(r=>'<tr class="blk">'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';}
  });
  return h+'</div>';
}
async function blocksPDF(title,blocks){
  const host=document.createElement('div');host.style.cssText='position:fixed;left:-12000px;top:0;width:794px;background:#fff';
  host.innerHTML=blocksHTML(title,blocks);document.body.appendChild(host);
  try{
    if(document.fonts&&document.fonts.ready)await document.fonts.ready;
    const el=host.firstElementChild,H=el.offsetHeight,base=el.getBoundingClientRect().top,PH=1123,IN=40;
    const spans=[];el.querySelectorAll('.blk').forEach(n=>{const r=n.getBoundingClientRect();spans.push([r.top-base,r.bottom-base])});
    el.querySelectorAll('h2').forEach(h=>{const n=h.nextElementSibling;if(n){const a=h.getBoundingClientRect(),b=n.getBoundingClientRect();spans.push([a.top-base,b.bottom-base])}});
    const cands=[...new Set(spans.map(s=>Math.round(s[0])))].sort((a,b)=>a-b),ok=y=>!spans.some(s=>y>s[0]+1&&y<s[1]-1);
    const pages=[];let start=0;
    while(start<H-2){const cap=pages.length?PH-2*IN:PH-IN,limit=start+cap;if(limit>=H){pages.push([start,H]);break}
      let cut=null;for(const y of cands){if(y>start+150&&y<=limit&&ok(y))cut=y}if(cut===null)cut=limit;pages.push([start,cut]);start=cut}
    const cv=await html2canvas(el,{scale:2,backgroundColor:'#fff',width:794,windowWidth:794,logging:false});
    const pdf=new jspdf.jsPDF({unit:'mm',format:'a4',compress:true});
    pages.forEach(([a,b],i)=>{const c=document.createElement('canvas');c.width=794*2;c.height=PH*2;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
      x.drawImage(cv,0,a*2,794*2,(b-a)*2,0,(i?IN:0)*2,794*2,(b-a)*2);if(i)pdf.addPage();pdf.addImage(c.toDataURL('image/jpeg',.92),'JPEG',0,0,210,297)});
    return pdf.output('blob');
  }finally{host.remove()}
}
async function blocksDocx(title,blocks){
  const X=window.docx,FONT='Arial',col='A3401F';
  const run=(t,o={})=>new X.TextRun(Object.assign({text:String(t),font:FONT,size:22,rightToLeft:true},o));
  const para=(c,o={})=>new X.Paragraph(Object.assign({children:Array.isArray(c)?c:[c],bidirectional:true,spacing:{after:70}},o));
  const kids=[para(run(title,{bold:true,size:40,color:col}),{spacing:{after:160}})];
  blocks.forEach(b=>{
    if(b.t==='h')kids.push(para(run(b.x,{bold:true,size:27,color:col}),{spacing:{before:240,after:90},keepNext:true,border:{bottom:{style:X.BorderStyle.SINGLE,size:6,color:'BBBBBB',space:2}}}));
    else if(b.t==='p')kids.push(para(run(b.x)));
    else if(b.t==='li')kids.push(para(run('• '+b.x),{indent:{start:240,hanging:200},spacing:{after:40}}));
    else if(b.t==='qa'){kids.push(para(run(b.q,{bold:true}),{keepNext:true,spacing:{before:100,after:20}}));if(b.a)kids.push(para(run(b.a,{color:'333333'})));}
    else if(b.t==='table'){
      const cell=(t,h)=>new X.TableCell({children:[para(run(t,{bold:h,size:20}),{spacing:{after:20}})],margins:{top:40,bottom:40,left:80,right:80}});
      kids.push(new X.Table({visuallyRightToLeft:true,width:{size:100,type:X.WidthType.PERCENTAGE},rows:b.rows.map((r,i)=>new X.TableRow({children:r.map(c=>cell(c,i===0))}))}));
      kids.push(para(run('')));
    }
  });
  const doc=new X.Document({creator:'Arabic Tools',title,styles:{default:{document:{run:{font:FONT,size:22}}}},sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1000,bottom:1000,left:1000,right:1000}}},children:kids}]});
  return X.Packer.toBlob(doc);
}
function dlBlob(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}
function copyText(t,done,fail){
  const fb=()=>{const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done()}catch(e){fail()}ta.remove()};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done).catch(fb);else fb();
}
/* result actions: bar with copy / pdf / word. getter returns {title,blocks} */
function bindActions(root,getter){
  root.innerHTML='<div class="btn-row"><button class="btn" data-a="copy">نسخ النتيجة</button><button class="btn btn-primary" data-a="pdf">تحميل PDF</button><button class="btn btn-primary" data-a="word">تحميل Word</button></div><div class="status" data-a="st"></div>';
  const st=root.querySelector('[data-a=st]');
  root.addEventListener('click',async e=>{
    const b=e.target.closest('button');if(!b)return;const {title,blocks}=getter();if(!blocks||!blocks.length)return;
    const nm=title.replace(/[\\/:*?"<>|]+/g,'').replace(/\s+/g,'-');
    if(b.dataset.a==='copy'){copyText(blocksText(title,blocks),()=>{st.className='status ok';st.textContent='تم النسخ.'},()=>{st.className='status err';st.textContent='تعذّر النسخ.'});return}
    st.className='status';st.textContent='جارٍ التجهيز…';b.disabled=true;
    try{const blob=b.dataset.a==='pdf'?await blocksPDF(title,blocks):await blocksDocx(title,blocks);dlBlob(blob,nm+(b.dataset.a==='pdf'?'.pdf':'.docx'));st.className='status ok';st.textContent='تم تجهيز الملف.'}
    catch(err){console.error(err);st.className='status err';st.textContent='تعذّر إنشاء الملف. تأكد من اتصالك بالإنترنت وأعد المحاولة.'}
    b.disabled=false;
  });
}
const STAGES=[['primary','ابتدائي'],['middle','متوسط'],['high','ثانوي'],['uni','جامعي']];
const DIFFS=[['easy','سهل'],['med','متوسط'],['hard','صعب']];
const selHTML=(id,label,opts,def)=>'<div><label class="lbl" for="'+id+'">'+label+'</label><select class="inp" id="'+id+'">'+opts.map(([k,l])=>'<option value="'+k+'"'+(k===def?' selected':'')+'>'+l+'</option>').join('')+'</select></div>';
function loadTextFile(input,target){
  input.addEventListener('change',()=>{const f=input.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{target.value=r.result};r.readAsText(f,'utf-8')});
}
