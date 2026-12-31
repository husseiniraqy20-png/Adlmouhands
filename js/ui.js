/* ui.js — ترتيب القوائم + لوحة رئيسية برسوم متحركة. لا يغيّر البيانات ولا الصلاحيات */
(()=>{
const P={home:'M3 11l9-8 9 8M5 10v10h14V10',grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',clock:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l4 2',chat:'M4 5h16v11H9l-5 4z',cam:'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.5 3.500 0 100 7 3.5 3.500 0 000-7z',star:'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z',chart:'M4 20V11M10 20V4M16 20v-7M22 20H2',users:'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 5a3.500 3.500 0 010 6M19 15c2 1 3 3 3 6',gear:'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4',doc:'M6 3h9l4 4v14H6zM9 12h7M9 16h7',mail:'M3 6h18v12H3zM3 7l9 7 9-7',bell:'M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4',cal:'M4 6h16v15H4zM4 11h16M8 3v5M16 3v5',shield:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z'};
const ic=n=>`<svg viewBox="0 0 24 24"><path d="${P[n]}"/></svg>`;
const ICO=[[/شهيد|شهداء|أثر|ذكرى/,'star'],[/محادث/,'chat'],[/تبليغ|إشعار/,'bell'],[/طلب/,'mail'],[/تقويم|حجز/,'cal'],[/تقرير|سجل/,'doc'],[/تقييم|رصيد|مؤشر|تحليل|لوحة/,'chart'],[/أمان|إشراف|صلاح|اعتماد/,'shield'],[/موظف|هيكل|ملف|حساب|متابعة/,'users'],[/إعداد/,'gear'],[/اليوم/,'clock']];
const GR=[['الشهداء','#e0b34a',/شهيد|شهداء|أثر|ذكرى/],['الدوام والإجازات','#22d3ee',/^(اليوم|السجل|الرصيد|الطلبات|طلبات الإجازة)$/],['التواصل','#a78bfa',/محادث|تبليغ|إشعار/],['التقارير والتقييم','#34d399',/تقرير|تقارير|تقييم|مؤشر|تحليل|لوحة/],['الإدارة والصلاحيات','#fb7185',/موظف|إعداد|حساب|ملفي|أمان|إشراف|صلاح|هيكل|متابعة|النشاط/],['العمل الإعلامي والميداني','#60a5fa',/./]];
const css=`#nav{display:none!important}
#u-bar{position:fixed;bottom:0;inset-inline:0;z-index:20;display:flex;background:#08182f;padding:6px 6px calc(6px + env(safe-area-inset-bottom));border-top:1px solid #1d4a7a}
#u-bar button{flex:1;background:none;border:0;color:#8fb0d4;font:600 12px Cairo,sans-serif;position:relative}#u-bar button.on{color:#22d3ee}
#u-bar svg,#u-page svg.i,.u-t svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;display:block;margin:auto}
#u-page{margin:10px;padding:14px 12px 16px;border-radius:20px;background:radial-gradient(circle at 80% 0,#12427a,#08182f 70%);color:#eaf4ff;margin-bottom:90px}
#u-page h3{font-size:15px;margin:16px 0 8px}
.u-g{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.u-c,.u-t{background:#ffffff0f;border:1px solid #5fb8ff33;border-radius:14px;padding:10px 4px;text-align:center}
.u-t{color:inherit;font:600 12px Cairo,sans-serif;min-height:84px;position:relative}
.u-c b{font-size:24px;display:block}.u-c small{color:#9fc0e6}
.u-r{transform:rotate(-90deg);width:74px;height:74px;fill:none;stroke-width:4}
.u-r circle+circle{transition:stroke-dasharray 1s}
.u-bars{display:flex;gap:8px;height:130px;align-items:flex-end}.u-bars div{flex:1;text-align:center;font-size:11px;height:100%;display:flex;flex-direction:column;justify-content:flex-end}
.u-bars i{display:block;background:linear-gradient(#22d3ee,#1d4ed8);border-radius:6px 6px 0 0;transform-origin:bottom;transition:transform .9s}
.anim .u-bars i{transform:scaleY(0)}
.u-n{position:absolute;top:4px;left:6px;background:#e11d48;color:#fff;border-radius:9px;padding:0 6px;font-size:11px}
:root:root:not([data-theme=light]){--teal:#12427a;--bg:#07142a;--card:#0f2444;--tx:#eaf4ff;--mut:#9fc0e6;--bd:#1d4a7a;--gold:#e0b34a}
:root:root[data-theme=light]{--teal:#12427a;--bg:#eef4fc;--card:#fff;--tx:#0b1f3a;--mut:#52708f;--bd:#cfe0f3}
html{background:var(--bg)!important}body{background:transparent!important}
header{background:linear-gradient(135deg,#08182f,#12427a)!important}
#u-bg{position:fixed;inset:0;z-index:-1;pointer-events:none}
#u-bar{transition:transform .35s}#u-bar.off{transform:translateY(100%)}
#u-bar #u-tab{position:absolute;bottom:100%;left:50%;translate:-50% 0;width:56px;flex:none;background:#08182f;border-radius:12px 12px 0 0;height:20px;line-height:18px;font-size:14px}
.u-hero{text-align:center;padding:18px 8px;border-radius:16px;background:linear-gradient(110deg,#0b2550 35%,#1d6fb8 50%,#0b2550 65%) 0 0/300% 100%;animation:u-shine 7s linear infinite}
.u-hero b{display:block;font-size:22px}.u-hero span{color:#9fc0e6;font-size:13px}
@keyframes u-shine{from{background-position:100% 0}to{background-position:-50% 0}}
.anim>*{animation:u-in .6s both}.anim>:nth-child(3n){animation-delay:.15s}.anim>:nth-child(3n+1){animation-delay:.3s}
@keyframes u-in{from{opacity:0;transform:scale(.94) translateY(14px)}}
.u-line{stroke-dasharray:100;animation:u-draw 1.6s both}@keyframes u-draw{from{stroke-dashoffset:100}}
.u-h{height:9px;border-radius:5px;background:#ffffff1a}.u-h i{display:block;height:100%;border-radius:5px}
.u-t:active{transform:scale(.94)}
@media(prefers-reduced-motion:reduce){#u-page,#u-page *{transition:none!important;animation:none!important}}`;
document.head.insertAdjacentHTML('beforeend',`<style>${css}</style>`);
const V=document.getElementById('v'),N=document.getElementById('nav');
const page=document.createElement('section'),bar=document.createElement('div');page.id='u-page';bar.id='u-bar';V.before(page);document.body.appendChild(bar);
let mode='home',seen=null,busy=0;
const items=()=>{const s=new Set();return[...N.querySelectorAll('button')].filter(b=>b.id!=='x7b'&&!b.hidden).map(b=>{const c=b.cloneNode(true);const n=c.querySelector('.bdg')?.textContent||'';c.querySelectorAll('i,.bdg,svg').forEach(x=>x.remove());return{b,n,t:c.textContent.trim()}}).filter(x=>x.t&&!s.has(x.t)&&s.add(x.t))};
const open=t=>{const x=items().find(i=>i.t===t);if(!x)return;mode='view';x.b.click();seen=view;draw();scrollTo(0,0)};
const tile=(x,col)=>`<button class="u-t" data-t="${x.t}" style="border-top:3px solid ${col}"><span style="color:${col};display:block">${ic((ICO.find(r=>r[0].test(x.t))||[0,'cam'])[1])}</span>${x.t}${x.n?`<span class="u-n">${x.n}</span>`:''}</button>`;
const ring=(v,max,l,col)=>{const p=max?Math.round(v/max*100):0;return`<div class="u-c"><svg class="u-r" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.9" stroke="#ffffff1f"/><circle cx="18" cy="18" r="15.9" stroke="${col}" pathLength="100" data-p="${p}" stroke-dasharray="0 100"/></svg><b data-c="${v}">0</b><small>${l} ${p}٪</small></div>`};
function dash(){
 const adminU=isAdmin(),T=today(),emps=adminU?DB.emps:DB.emps.filter(e=>e.id===ME),late=a=>a&&a.in>'08:30';
 const days=[...Array(7)].map((_,i)=>addD(T,i-6)),month=Object.entries(DB.att).filter(([k,a])=>k.split('|')[1].startsWith(T.slice(0,7))&&emps.some(e=>e.id===k.split('|')[0]));
 let h='';
 if(adminU){const n=emps.length,pr=emps.filter(e=>A(T,e.id)?.in).length,lt=emps.filter(e=>late(A(T,e.id))).length,lv=emps.filter(e=>DB.lv[e.id+'|'+T]).length;
  h+=`<h3>دوام اليوم (${n} موظف)</h3><div class="u-g">${ring(pr,n,'حاضر','#22d3ee')}${ring(lt,n,'متأخر','#e0b34a')}${ring(lv,n,'مجاز','#a78bfa')}</div>`}
 else h+=`<h3>دوامي هذا الشهر</h3><div class="u-g">${ring(month.length,+T.slice(8),'حضور','#22d3ee')}${ring(month.filter(x=>late(x[1])).length,month.length,'تأخير','#e0b34a')}${ring(month.filter(x=>x[1].out).length,month.length,'انصراف','#34d399')}</div>`;
 const c=days.map(d=>emps.filter(e=>A(d,e.id)?.in).length),m=Math.max(1,...c);
 h+=`<h3>الحضور خلال آخر 7 أيام</h3><div class="u-c u-bars">${days.map((d,i)=>`<div>${c[i]}<i style="height:${c[i]/m*75}%"></i>${d.slice(8)}/${d.slice(5,7)}</div>`).join('')}</div>`;
 if(adminU){const L={};month.forEach(([k,a])=>{if(late(a)){const id=k.split('|')[0];L[id]=(L[id]||0)+1}});const top=Object.entries(L).sort((a,b)=>b[1]-a[1]).slice(0,5);
  h+=`<h3>الأكثر تأخيراً هذا الشهر</h3><div class="u-c" style="text-align:start;padding:10px">${top.map(([id,v])=>`<div style="margin:6px 0">${esc(emps.find(e=>e.id===id)?.name||'')} (${v})<div style="height:7px;border-radius:4px;background:#e0b34a;width:${v/top[0][1]*100}%"></div></div>`).join('')||'لا يوجد تأخير هذا الشهر'}</div>`}
 return h}
const hero=()=>`<div class="u-hero"><b>لوحة قسم الإعلام</b><span>${new Date().toLocaleDateString('ar-IQ',{weekday:'long',day:'numeric',month:'long'})}</span></div>`;
function more(){
 const T=today(),mine=k=>isAdmin()||k.split('|')[0]===ME,inM=k=>mine(k)&&k.split('|')[1].startsWith(T.slice(0,7));
 const att=Object.entries(DB.att).filter(([k])=>inM(k)),late=att.filter(([,a])=>a.in>'08:30').length,lv=Object.keys(DB.lv).filter(inM).length;
 const parts=[['في الوقت',att.length-late,'#22d3ee'],['متأخر',late,'#e0b34a'],['إجازة',lv,'#a78bfa']],sum=parts.reduce((t,x)=>t+x[1],0)||1;let off=0;
 const donut=parts.map(([,v,c])=>{const p=v/sum*100,o=`<circle cx="18" cy="18" r="15.9" pathLength="100" stroke="${c}" stroke-dasharray="0 100" data-p="${p}" stroke-dashoffset="${-off}"/>`;off+=p;return o}).join('');
 const d=[...Array(30)].map((_,i)=>addD(T,i-29)),c=d.map(x=>Object.keys(DB.att).filter(k=>mine(k)&&k.endsWith('|'+x)).length),m=Math.max(1,...c);
 const pts=c.map((v,i)=>`${300-i*300/29},${90-v/m*80}`).join(' ');
 const R=DB.reqs.filter(r=>isAdmin()||r.e===ME),pen=R.filter(r=>r.st==='pending').length;
 const hb=(l,v,col)=>`<div style="margin:8px 0">${l} (${v})<div class="u-h"><i style="width:${R.length?v/R.length*100:0}%;background:${col}"></i></div></div>`;
 return `<h3>توزيع دوام هذا الشهر</h3><div class="u-c" style="display:flex;align-items:center;justify-content:space-around"><svg class="u-r" viewBox="0 0 36 36" style="width:130px;height:130px;stroke-width:5">${donut}</svg><div style="text-align:start">${parts.map(([l,v,col])=>`<div style="margin:8px"><span style="color:${col}">●</span> ${l}: ${v}</div>`).join('')}</div></div>
 <h3>حركة الحضور خلال 30 يوماً</h3><div class="u-c"><svg viewBox="0 0 300 95" style="width:100%;overflow:visible"><polygon points="300,95 ${pts} 0,95" fill="#22d3ee22"/><polyline class="u-line" pathLength="100" points="${pts}" fill="none" stroke="#22d3ee" stroke-width="2.5"/></svg></div>
 <h3>طلبات الإجازة</h3><div class="u-c" style="text-align:start;padding:8px 12px">${hb('قيد الانتظار',pen,'#e0b34a')}${hb('تم البت بها',R.length-pen,'#34d399')}</div>`}
function groups(){let left=items();return GR.map(([name,col,re])=>{const g=left.filter(x=>re.test(x.t));left=left.filter(x=>!g.includes(x));const n=Math.min(g.length,3);return n?`<div style="flex:${n} 1 ${n*30}%"><h3>${name}</h3><div class="u-g" style="grid-template-columns:repeat(${n},1fr)">${g.map(x=>tile(x,col)).join('')}</div></div>`:''}).join('')}
function draw(anim){
 const on=authed&&ready;bar.style.display=on?'flex':'none';
 page.hidden=!on||mode==='view';V.style.display=on&&mode!=='view'?'none':'';
 if(!on){mode='home';return}
 const cur=items().find(x=>x.b.classList.contains('on'))?.t;
 const B=[['home','home','الرئيسية'],['stats','chart','الإحصائيات'],['all','grid','الأقسام'],['اليوم','clock','اليوم'],['المحادثة','chat','المحادثة']];
 bar.innerHTML=B.filter((b,i)=>b[0]==='stats'?isAdmin():i<3||items().some(x=>x.t===b[0])).map(b=>`<button data-k="${b[0]}" class="${(mode==='view'?cur:mode)===b[0]?'on':''}">${ic(b[1])}${b[2]}</button>`).join('')+`<button id="u-tab" aria-label="إخفاء أو إظهار الشريط">${bar.classList.contains('off')?'⌃':'⌄'}</button>`;
 if(mode==='view')return;
 page.classList.toggle('anim',!!anim);
 try{page.innerHTML=mode==='stats'?stats():mode==='all'?`<div style="display:flex;flex-wrap:wrap;gap:0 8px">${groups()}</div>`:hero()+dash()+more()}catch(e){console.error(e);page.innerHTML=groups()}
 const run=()=>{setTimeout(()=>page.classList.remove('anim'),1800);page.querySelector('.u-bars')?.closest('#u-page')&&page.querySelectorAll('.u-bars i').forEach(i=>i.style.transform='scaleY(1)');page.querySelectorAll('[data-p]').forEach(c=>c.setAttribute('stroke-dasharray',c.dataset.p+' 100'));page.querySelectorAll('[data-c]').forEach(b=>{const to=+b.dataset.c,t0=performance.now();if(!anim){b.textContent=to.toLocaleString('en');return}(function f(t){const k=Math.min(1,(t-t0)/900);b.textContent=Math.round(to*Math.max(0,k)).toLocaleString('en');if(k<1)requestAnimationFrame(f)})(t0)})};
 anim?setTimeout(run,60):run()}
bar.onclick=e=>{if(e.target.id==='u-tab'){e.target.textContent=bar.classList.toggle('off')?'⌃':'⌄';return}const k=e.target.closest('button')?.dataset.k;if(!k)return;if(k==='home'||k==='all'||k==='stats'){mode=k;seen=view;draw(1);scrollTo(0,0)}else open(k)};
page.onclick=e=>{if(statClick(e))return;const t=e.target.closest('[data-t]')?.dataset.t;if(t)open(t)};
// ===== الإحصائيات =====
const DF=[['المؤشرات الكبرى','kpi','الجرحى المسجلين:35000|الشهداء المخلدين:13315|الدعم المالي ومنح النفط:17022|القانونية والوصاية:14595|الدعم العيني والغذائي:12502'],
['التوزيع حسب القطاعات','donut','الدعم المالي والمنح:17022|القانوني والشرعي:14595|الإغاثي والعيني:12502|التعليم والتربية:8007|الثقافي والديني والتأهيل:7525|الصحي والاجتماعي والإسكان:4165'],
['كيرف التوزيع الانسيابي للخدمات','area','نفط شهداء:10329|حجة وصاية:9413|سلات غذاء:9058|منح مدرسية:6854|قانونية إدارية:5182|نفط جرحى:4243|أثاث منزلي:3444|مركز حمى:2861'],
['مقارنة الدعم المالي والمنح','hbar','منح النفط (ذوي الشهداء):10329|منح النفط (الجرحى):4243|البدل النقدي:2450'],
['الملف القانوني والوصاية','pie','حجج الوصاية والمشاكل القانونية:9413|الخدمات القانونية والإدارية:5182'],
['الرعاية الطبية والضمان (+1,985 خدمة عامة)','line','الأدوية والعلاج:250|استشارية وفحوصات:246|مراجعات تخصصية:210|عمليات كبرى:70'],
['التربية والتعليم والتأهيل','bar','المنح المدرسية:6854|مقاعد وزارة التربية:1153|الدورات التطويرية:469'],
['التنمية الثقافية والمجتمعية','3d','زيارات العتبات (83 رحلة):2861|الحج والعمرة:534|مركز حمى الإبداعي:2861|حفل التكليف:500|المخيمات الصيفية:300'],
['الإسكان والدعم الاجتماعي','table','بناء دور جديدة:63|ترميم وتأهيل الدور:79|حصص الأثاث المنزلي:3444|السلات الغذائية:9058|المعين المتفرغ:1262']]
.map(([t,k,r])=>({t,k,r:r.split('|').map(x=>{const[l,v]=x.split(':');return[l,+v]})}));
let SD=DF,sub=0;const view_={};
const COL=['#22d3ee','#f472b6','#fbbf24','#34d399','#a78bfa','#fb7185','#60a5fa','#f97316'],TY={kpi:'بطاقات',area:'مساحي',line:'خطي',bar:'أعمدة',hbar:'أشرطة',donut:'حلقي',pie:'دائري','3d':'3D',table:'جدول'};
const fm=n=>n.toLocaleString('en');
function chart(r,k){const max=Math.max(1,...r.map(x=>x[1])),sum=r.reduce((a,x)=>a+x[1],0)||1,pc=v=>(v/sum*100).toFixed(1),col=i=>COL[i%COL.length];
 const legend=`<div class="s-l">${r.map(([l,v],i)=>`<span><em style="background:${col(i)}"></em>${esc(l)}: <b>${fm(v)}</b></span>`).join('')}</div>`;
 if(k==='kpi')return`<div class="u-g">${r.map(([l,v],i)=>`<div class="u-c" style="border-top:3px solid ${col(i)}"><b data-c="${v}" style="color:${col(i)}">0</b><small>${esc(l)}</small></div>`).join('')}</div>`;
 if(k==='table')return`<table class="s-t">${r.map(([l,v],i)=>`<tr><td>${esc(l)}</td><td style="color:${col(i)}"><b>${fm(v)}</b></td><td>${pc(v)}٪</td></tr>`).join('')}</table>`;
 if(k==='hbar')return r.map(([l,v],i)=>`<div style="margin:9px 0;text-align:start">${esc(l)}: <b>${fm(v)}</b> (${pc(v)}٪)<div class="u-h"><i class="s-x" style="width:${v/max*100}%;background:${col(i)}"></i></div></div>`).join('');
 if(k==='donut'||k==='pie'){let o=0;const R=k==='pie'?8:15,W=k==='pie'?16:6;return`<svg viewBox="0 0 36 36" class="s-d">${r.map(([,v],i)=>{const q=v/sum*100,c=`<circle cx="18" cy="18" r="${R}" fill="none" stroke="${col(i)}" stroke-width="${W}" pathLength="100" data-p="${q}" stroke-dasharray="0 100" stroke-dashoffset="${-o}"/>`;o+=q;return c}).join('')}</svg>${legend}`}
 if(k==='bar'||k==='3d')return`<div class="s-b ${k==='3d'?'s-3':''}">${r.map(([,v],i)=>`<div><b>${fm(v)}</b><i style="height:${Math.max(2,v/max*110)}px;--c:${col(i)}"></i></div>`).join('')}</div>${legend}`;
 const n=r.length,pt=r.map(([,v],i)=>[n>1?280-i*260/(n-1):150,120-v/max*95]);
 const d=pt.map((q,i)=>{if(!i)return'M'+q;const a=pt[i-1],x=(a[0]+q[0])/2;return`C${x},${a[1]} ${x},${q[1]} ${q}`}).join('');
 return`<svg viewBox="0 0 300 130" style="width:100%">${k==='area'&&n?`<path d="${d}L${pt[n-1][0]},125L${pt[0][0]},125Z" fill="#22d3ee33"/>`:''}<path class="u-line" pathLength="100" d="${d}" fill="none" stroke="#22d3ee" stroke-width="3"/>${pt.map((q,i)=>`<circle cx="${q[0]}" cy="${q[1]}" r="4.5" fill="${col(i)}" stroke="#fff" stroke-width="1.5"/><text x="${q[0]}" y="${q[1]-9}" fill="#fff" font-size="9" text-anchor="middle">${fm(r[i][1])}</text>`).join('')}</svg>${legend}`}
function stats(){if(!isAdmin())return dash();const total=(SD[1]?.r||[]).reduce((a,x)=>a+x[1],0);
 if(!sub&&fbDb)sub=fbDb.doc('mx/stats').onSnapshot(d=>{if(d.exists){try{SD=JSON.parse(d.data().s);if(mode==='stats')draw()}catch(e){}}},()=>{sub=0});
 return`<div class="u-hero"><b>لوحة المؤشرات البيانية للمنجزات</b><span>الإجمالي العام</span><b data-c="${total}">0</b></div><div class="s-bar"><button data-e="all">✎ تعديل البيانات</button><button data-e="rep">📄 تقرير كامل</button></div>`+SD.map((x,i)=>{const k=view_[i]||x.k;return`<div class="s-p"><h3>${esc(x.t)}</h3><div class="s-s">${Object.entries(TY).map(([a,n])=>`<button data-s="${i}:${a}" class="${a===k?'on':''}">${n}</button>`).join('')}</div>${chart(x.r,k)}</div>`}).join('')}
function statClick(e){const t=e.target.closest('[data-s],[data-e]');if(!t)return 0;
 if(t.dataset.s){const[i,k]=t.dataset.s.split(':');view_[i]=k;draw(1)}else if(isAdmin())t.dataset.e==='rep'?report():editAll();return 1}
const digits=v=>v.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[,٬\s]/g,'');
function editAll(){const o=document.createElement('div');o.id='s-ed';
 o.innerHTML=`<div><h3>تعديل كل الإحصائيات</h3><small>كل سطر: الاسم : العدد. لحذف إحصائية امسح عنوانها وبياناتها.</small><section></section><button data-a="add">＋ إحصائية</button><button data-a="ok">حفظ الكل</button><button data-a="no">إلغاء</button></div>`;
 const box=o.querySelector('section'),add=x=>{const f=document.createElement('fieldset');f.dataset.k=x.k;f.innerHTML='<input placeholder="العنوان"><textarea rows="5"></textarea>';f.firstChild.value=x.t;f.lastChild.value=x.r.map(r=>r.join(' : ')).join('\n');box.appendChild(f);return f};
 SD.forEach(add);document.body.appendChild(o);
 o.onclick=async e=>{const a=e.target.dataset.a;if(!a)return;if(a==='no')return o.remove();if(a==='add')return add({t:'',k:'bar',r:[]}).scrollIntoView();
  const L=[];for(const f of box.children){const t=f.firstChild.value.trim(),lines=f.lastChild.value.split('\n').filter(l=>l.trim());if(!t&&!lines.length)continue;
   if(!t||!lines.length)return toast('أكمل العنوان والبيانات: '+(t||lines[0]));const r=[];
   for(const l of lines){const c=l.lastIndexOf(':'),n=digits(l.slice(c+1));if(c<1||!n||!(+n>=0))return toast('تأكد من السطر: '+l);r.push([l.slice(0,c).trim(),+n])}
   L.push({t,k:f.dataset.k,r})}
  if(!fbDb)return toast('لا يوجد اتصال بقاعدة البيانات');
  try{await fbDb.doc('mx/stats').set({k:'stats',s:JSON.stringify(L)});SD=L;Object.keys(view_).forEach(k=>delete view_[k]);o.remove();draw(1);toast('تم الحفظ')}catch(err){toast('تعذّر الحفظ ('+(err.code||'')+')')}}}
function report(){const o=document.createElement('div');o.id='s-rep';
 o.innerHTML=`<nav><button data-a="print">🖨 طباعة / حفظ PDF</button><button data-a="no">إغلاق</button></nav><header-r><h2>التقرير الإحصائي الكامل</h2><p>${today()}</p><p>الإجمالي العام: <b>${fm((SD[1]?.r||[]).reduce((a,x)=>a+x[1],0))}</b></p></header-r>`+SD.map((x,i)=>{const k=view_[i]||x.k;return`<div class="s-p"><h3>${esc(x.t)}</h3>${chart(x.r,k)}${k==='table'?'':chart(x.r,'table')}</div>`}).join('')+'<p>إعداد: المهندس حسين الزيدي</p>';
 o.querySelectorAll('[data-c]').forEach(b=>b.textContent=fm(+b.dataset.c));o.querySelectorAll('[data-p]').forEach(c=>c.setAttribute('stroke-dasharray',c.dataset.p+' 100'));
 o.onclick=e=>{const a=e.target.dataset.a;if(a==='no')o.remove();if(a==='print')print()};document.body.appendChild(o)}
document.head.insertAdjacentHTML('beforeend',` <style>.s-bar{display:flex;gap:8px;margin-top:12px;padding:8px;border:1px solid #67e8f966;border-radius:14px;background:#ffffff0d}.s-bar button{flex:1;border:0;border-radius:10px;padding:11px;font:700 13px Cairo,sans-serif;background:#e0b34a;color:#08182f}.s-bar button+button{background:#22d3ee}
#s-ed fieldset{border:1px solid #1d4a7a;border-radius:10px;margin:10px 0;padding:8px}#s-ed input,#s-ed textarea{width:100%;box-sizing:border-box}#s-ed>div{max-height:90vh;overflow:auto}
#s-rep{position:fixed;inset:0;z-index:27;overflow:auto;background:#07142a;color:#fff;padding:12px;text-align:center}#s-rep nav{display:flex;gap:8px;position:sticky;top:0;z-index:1}#s-rep nav button{flex:1;padding:10px;border:0;border-radius:10px}#s-rep .s-p{break-inside:avoid}#s-rep header-r{display:block}
@media print{body>:not(#s-rep){display:none!important}#s-rep{position:static;overflow:visible;-webkit-print-color-adjust:exact;print-color-adjust:exact}#s-rep nav{display:none}#s-rep *{animation:none!important;transition:none!important}}
.s-p{background:linear-gradient(135deg,#0b1f8f,#3b1aa8 55%,#9d1aaa);border:1px solid #67e8f966;border-radius:16px;padding:0 10px 10px;margin-top:12px;text-align:center;box-shadow:0 0 18px #6d28d955}
.s-s{display:flex;gap:4px;overflow-x:auto;margin-bottom:10px}.s-s button,.s-e{background:#ffffff18;border:0;color:#fff;border-radius:8px;padding:5px 9px;font:12px Cairo,sans-serif;white-space:nowrap}.s-s button.on{background:#22d3ee;color:#04122a}.s-e{display:block;width:100%;margin-top:10px;padding:9px}
.s-l{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:12px;justify-content:center;margin-top:8px}.s-l em{display:inline-block;width:9px;height:9px;border-radius:3px;margin-inline-end:4px}
.s-d{width:180px;height:180px;transform:rotate(-90deg)}.s-d circle{transition:stroke-dasharray 1.1s}
.s-t{width:100%;border-collapse:collapse;font-size:13px}.s-t td{padding:9px 4px;border-bottom:1px solid #ffffff22;text-align:start}
.s-x{animation:s-w 1.1s both}@keyframes s-w{from{width:0}}
.s-b{display:flex;gap:14px;align-items:flex-end;justify-content:center;height:150px;padding:0 8px}.s-b>div{flex:1;max-width:46px;font-size:11px}
.s-b i{display:block;background:var(--c);position:relative;transform-origin:bottom;animation:s-h 1s both}@keyframes s-h{from{transform:scaleY(0)}}
.s-3{transform:perspective(600px) rotateX(8deg);animation:s-r 6s ease-in-out infinite alternate}@keyframes s-r{from{transform:perspective(600px) rotateX(8deg) rotateY(-16deg)}to{transform:perspective(600px) rotateX(8deg) rotateY(16deg)}}
.s-3 i::before,.s-3 i::after{content:'';position:absolute;background:var(--c)}.s-3 i::before{left:0;width:100%;height:8px;top:-8px;transform-origin:bottom;transform:skewX(-45deg);filter:brightness(1.4)}.s-3 i::after{left:100%;top:0;width:8px;height:100%;transform-origin:left;transform:skewY(-45deg);filter:brightness(.6)}
#s-ed{position:fixed;inset:0;z-index:28;background:#000a;display:grid;place-items:center;padding:14px}#s-ed>div{background:#0f2444;color:#fff;width:100%;max-width:440px;border-radius:16px;padding:14px}#s-ed button{margin:8px 0 0 8px;padding:8px 18px;border:0;border-radius:8px}
@media(prefers-reduced-motion:reduce){.s-p *{animation:none!important;transition:none!important}}</style>`);
let ly=0,was=false;
const hide=h=>{bar.classList.toggle('off',h);const t=document.getElementById('u-tab');if(t)t.textContent=h?'⌃':'⌄'};
addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-ly)<12)return;hide(y>ly&&y>80);ly=y},{passive:true});
// رفع زر البحث فوق الشريط
setInterval(()=>document.querySelectorAll('body>button').forEach(b=>{if(b.textContent.trim()==='🔍'){b.style.bottom='100px';b.style.background='#1d6fb8'}}),2000);
// خلفية هادئة
const cv=document.createElement('canvas');cv.id='u-bg';document.body.prepend(cv);const g=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const dots=[...Array(36)].map(()=>[Math.random(),Math.random(),(Math.random()-.5)/4000,(Math.random()-.5)/4000]);
function bg(){const W=innerWidth,H=innerHeight;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}g.clearRect(0,0,W,H);g.fillStyle='#38bdf866';
 dots.forEach((d,i)=>{d[0]=(d[0]+d[2]+1)%1;d[1]=(d[1]+d[3]+1)%1;const x=d[0]*W,y=d[1]*H;g.beginPath();g.arc(x,y,2,0,7);g.fill();
  for(const e of dots.slice(i+1)){const l=Math.hypot(x-e[0]*W,y-e[1]*H);if(l<110){g.strokeStyle=`rgba(56,189,248,${(1-l/110)*.18})`;g.beginPath();g.moveTo(x,y);g.lineTo(e[0]*W,e[1]*H);g.stroke()}}});
 if(!still)setTimeout(()=>requestAnimationFrame(bg),50)}
bg();
const sync=()=>{if(busy)return;busy=1;setTimeout(()=>{busy=0;const on=authed&&ready;if(on&&!was){seen=view;draw(1)}else{if(mode!=='view'&&view!==seen)mode='view';draw()}was=on},150)};
new MutationObserver(sync).observe(V,{childList:true});new MutationObserver(sync).observe(N,{childList:true,subtree:true,characterData:true});sync();
})();
