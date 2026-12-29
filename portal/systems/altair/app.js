'use strict';
/* ALTAIR — نسخه کاری نمایشی. وضعیت در مرورگر همین بیننده نگه‌داری می‌شود. */
const LS='altair.demo.v3', DAY=864e5;
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const pct=(a,b)=>b?Math.round(a/b*100):0;
const METHODS=['ارزیابی مدیر','کانون ارزیابی','آزمون فنی','شواهد پروژه','گواهی Vega'];
const DF=(()=>{try{return new Intl.DateTimeFormat('fa-IR-u-ca-persian',{year:'numeric',month:'long',day:'numeric'})}catch(e){return null}})();
const DG=new Intl.DateTimeFormat('en-GB',{year:'numeric',month:'short',day:'numeric'});
const fds=ts=>DF?DF.format(new Date(ts)):DG.format(new Date(ts));
const fd=ts=>`${fds(ts)} <span class="faint xs mono">(${DG.format(new Date(ts))})</span>`;
let S;
const UI={route:'',menu:false,nav:false,drawer:null,modal:null,archView:'galaxy',archQ:'',archFam:'',gx:{x:0,y:0,k:1},profQ:'',profFam:'',profSt:'',profId:null,profTab:'overview',evalRole:'R-SAL-02',evalDraft:null,skView:'role',skFam:'',person:null,caseId:null,govTab:'queue',auditQ:'',admTab:'users',chat:[],loginErr:'',last:''};

/* ---------- state ---------- */
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function seed(){
  const now=Date.now(), rnd=mulberry(11);
  const roles=SEED_ROLES.map(r=>{
    const hist=[];for(let v=1;v<=r.ver;v++)hist.push({ver:v,at:now-(r.rev+(r.ver-v)*7)*30*DAY,by:'بهنام صادقی',note:v===1?'ایجاد شناسنامه و انتشار اولیه':'بازنگری دوره‌ای و انتشار نسخه'});
    return {...r,f:[...r.f],skills:{...r.skills},outcomes:[...r.outcomes],acc:[...r.acc],rights:[...r.rights],kpis:[...r.kpis],reviewed:now-r.rev*30*DAY,sug:{},history:hist};
  });
  const evidence={};
  SEED_PEOPLE.forEach(p=>{const r=roles.find(x=>x.id===p.role);evidence[p.id]={};
    Object.keys(r.skills).forEach(s=>{const req=reqLvl(r,s,p.g),d=[0,0,0,-1,1,-1,0,0][Math.floor(rnd()*8)];
      evidence[p.id][s]={lvl:Math.max(1,Math.min(5,req+d)),method:METHODS[Math.floor(rnd()*METHODS.length)],at:now-Math.floor(30+rnd()*520)*DAY,by:(SEED_PEOPLE.find(x=>x.id===p.mgr)||{name:'کانون ارزیابی'}).name}})});
  evidence.P01.S02={lvl:3,method:'آزمون فنی',at:now-60*DAY,by:'کاوه مرادی'};
  evidence.P13.S04={lvl:3,method:'شواهد پروژه',at:now-90*DAY,by:'کاوه مرادی'};
  evidence.P11.S12={lvl:2,method:'کانون ارزیابی',at:now-120*DAY,by:'کانون ارزیابی'};
  const perms={};Object.keys(PERSONAS).forEach(p=>{perms[p]={};MK.forEach((k,i)=>perms[p][k]=DEFAULT_PERMS_ROWS[p][i])});
  const ev=(d,user,persona,action,target,detail)=>({t:now-d*DAY,user,persona,action,target,detail});
  const scopes={};Object.keys(PERSONAS).forEach(k=>scopes[k]={people:PERSONAS[k].scope,roles:PERSONAS[k].roles});
  return {v:3,scopes,roles,evidence,perms,people:SEED_PEOPLE.map(p=>({...p})),
    users:SEED_USERS.map(u=>({...u,pass:DEMO_PASS,active:true})),
    cases:SEED_CASES.map(c=>({...c,gates:c.gates.map(g=>({...g})),decision:c.decision?{...c.decision,at:now+c.decision.at*DAY}:null,opened:now-(c.id==='PC-1405-009'?70:c.id==='PC-1405-011'?85:c.id==='PC-1405-012'?24:c.id==='PC-1405-015'?9:15)*DAY})),
    crs:SEED_CRS.map(c=>({...c,at:now+c.at*DAY})),idp:SEED_IDP.map(d=>({...d})),
    weights:[...DEFAULT_WEIGHTS],policy:{ai:true,strictGates:true},session:null,skin:'dark',aiLog:[],
    audit:[ev(1,'بهنام صادقی','jobarch','برگشت شناسنامه','R-HC-02','نیاز به تکمیل Decision Rights'),ev(2,'کاوه مرادی','manager','ارسال برای بازبینی','R-SWE-03','نسخه ۴'),ev(3,'الهام کریمی','cb','ثبت ارزیابی شغل','R-HWE-02','ورود به کالیبراسیون'),ev(6,'نگار توکلی','hrbp','ثبت درخواست تغییر','CR-041','ادغام نقش'),ev(9,'پویا اکبری','manager','ثبت پیشنهاد ارتقا','PC-1405-015','امیر حسینی'),ev(21,'فرهاد امینی','committee','تصمیم کمیته: تصویب','PC-1405-009','مریم قاسمی'),ev(34,'فرهاد امینی','committee','تصمیم کمیته: مشروط','PC-1405-011','حامد یوسفی'),ev(40,'رضا شریفی','chro','تأیید درخواست تغییر','CR-038','اصلاح شناسنامه'),ev(90,'بهنام صادقی','jobarch','انتشار نسخه رسمی','R-SAL-02','نسخه ۵')]};
}
function load(){try{const s=JSON.parse(localStorage.getItem(LS));if(s&&s.v===3)return s}catch(e){}return seed()}
function save(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}
const me=()=>S.users.find(u=>u.id===S.session&&u.active)||null;
const can=(m,l)=>{const u=me();return !!u&&(S.perms[u.persona][m]||0)>=(l||V)};
const role=id=>S.roles.find(r=>r.id===id);
const fam=id=>FAMILIES.find(f=>f.id===id);
const skill=id=>SKILLS.find(s=>s.id===id);
const person=id=>S.people.find(p=>p.id===id);
function reqLvl(r,s,g){const b=r.skills[s];if(!b)return 0;const gg=Math.max(r.min,Math.min(r.max,g));return Math.min(5,b+Math.floor((gg-r.min)/2))}
function log(action,target,detail){const u=me();S.audit.unshift({t:Date.now(),user:u?u.name:'—',persona:u?u.persona:'',action,target,detail:detail||''});if(S.audit.length>300)S.audit.length=300;save()}
function toast(msg,err){const d=document.createElement('div');d.className='toast'+(err?' err':'');d.textContent=msg;$('#toasts').appendChild(d);setTimeout(()=>d.remove(),4200)}
const scp=()=>S.scopes[me().persona];
function VR(){const u=me();if(!u)return [];const sc=scp().roles,all=S.roles,mine=u.person&&person(u.person);
  if(sc==='all')return all;
  if(sc==='own')return all.filter(r=>mine&&r.id===mine.role);
  if(sc==='team'){const ids=S.people.filter(x=>x.id===u.person||x.mgr===u.person).map(x=>x.role);return all.filter(r=>ids.includes(r.id))}
  if(sc==='domain')return all.filter(r=>HRBP_DOMAINS.includes(fam(r.fam).domain)||(mine&&r.id===mine.role));
  if(sc==='cases'){const ids=[];S.cases.forEach(c=>ids.push(c.toRole,person(c.person).role));return all.filter(r=>ids.includes(r.id))}
  return []}
const VF=()=>{const v=VR();return FAMILIES.filter(f=>v.some(r=>r.fam===f.id))};
const seesRole=id=>VR().some(r=>r.id===id);
function scopePeople(){const u=me();if(!u)return [];const sc=scp().people,p=S.people;
  if(sc==='cases')return p.filter(x=>S.cases.some(c=>c.person===x.id));
  if(sc==='self')return p.filter(x=>x.id===u.person);
  if(sc==='team')return p.filter(x=>x.mgr===u.person||x.id===u.person);
  if(sc==='domain')return p.filter(x=>HRBP_DOMAINS.includes(fam(role(x.role).fam).domain)||x.id===u.person);
  if(sc==='all')return p;return []}
function curPerson(){const sp=scopePeople();if(!sp.length)return null;const u=me();return sp.find(p=>p.id===UI.person)||sp.find(p=>p.id===u.person)||sp[0]}
function evalScore(f){return f.reduce((t,x,i)=>t+x*S.weights[i],0)}
function gradeOf(score){return 9+Math.round((score-100)/400*7)}
const evalGrade=r=>gradeOf(evalScore(r.f));
function landing(){const u=me();if(!u)return '';if(u.persona==='sysadmin'&&can('admin'))return 'admin';return MK.find(k=>can(k))||''}

/* ---------- small renderers ---------- */
const IC={grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',chart:'M4 20V10M10 20V4M16 20v-8M2 20h20',orbit:'M12 9a3 3 0 100 6 3 3 0 000-6zM2 12c0-3 4.5-5 10-5s10 2 10 5-4.5 5-10 5S2 15 2 12z',doc:'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7',scale:'M12 3v18M5 7h14M5 7l-3 7h6zM19 7l-3 7h6zM8 21h8',layers:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5',route:'M6 17V9a4 4 0 014-4h6M6 17a2 2 0 100 4 2 2 0 000-4zM18 3a2 2 0 100 4 2 2 0 000-4z',up:'M12 20V5M5 12l7-7 7 7',sprout:'M12 21v-9M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 14c0-3 2.5-5 6-5 0 3-2.5 5-6 5z',shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',spark:'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',cog:'M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',sun:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19',moon:'M20 14A8 8 0 1110 4a6.5 6.5 0 0010 10z',menu:'M4 7h16M4 12h16M4 17h16',x:'M6 6l12 12M18 6L6 18',plus:'M12 5v14M5 12h14',back:'M9 6l6 6-6 6',out:'M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9'};
const ic=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const chip=(t,c)=>`<span class="chip ${c||''}">${t}</span>`;
const stChip=s=>`<span class="chip ${STATUS[s][1]}"><i></i>${STATUS[s][0]}</span>`;
const dots=(n,c)=>`<span class="dots ${c||''}" title="${SKILL_LEVELS[n]||''}">${[1,2,3,4,5].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>`;
const bar=(p,c)=>`<div class="bar ${c||''}"><i style="width:${Math.max(0,Math.min(100,p))}%"></i></div>`;
const opt=(v,t,cur)=>`<option value="${esc(v)}"${String(v)===String(cur)?' selected':''}>${esc(t)}</option>`;
const empty=(t,d)=>`<div class="empty"><b>${t}</b>${d||''}</div>`;
const initials=n=>esc(n.trim().split(/\s+/).map(w=>w[0]).slice(0,2).join(' '));
const star=`<svg class="star" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="none" stroke="#26354F"/><ellipse cx="20" cy="20" rx="18" ry="7" fill="none" stroke="#8B91D9" stroke-opacity=".6" transform="rotate(-28 20 20)"/><path d="M20 6l3 11 11 3-11 3-3 11-3-11-11-3 11-3z" fill="#D5AC67"/></svg>`;
function aiBox(title,o){return `<div class="ai-box"><div class="row between"><b>${ic('spark').replace('<svg','<svg style="width:15px;height:15px;vertical-align:-2px;color:var(--violet)"')} ${title}</b>${chip('پیشنهاد AI — نیازمند تأیید انسان','violet')}</div><dl>
  <dt>Finding</dt><dd>${o.finding}</dd><dt>Evidence</dt><dd>${o.evidence}</dd><dt>Rule</dt><dd>${o.rule}</dd><dt>Uncertainty</dt><dd>${o.unc}</dd>${o.alt?`<dt>Alternative</dt><dd>${o.alt}</dd>`:''}<dt>Next Action</dt><dd>${o.next}</dd></dl></div>`}

/* ---------- login ---------- */
function vLogin(){return `<div class="login">
 <section class="login-art"><canvas id="art"></canvas>
  <div class="row">${star.replace('class="star"','class="star" style="width:40px;height:40px"')}<span class="word">ALTAIR</span></div>
  <div class="col gap16"><h2>معماری مشاغل، سطح‌بندی و مسیر رشد در یک مرجع واحد</h2>
   <p style="color:#9AA8C1;max-width:34em">زیرساخت تصمیم درباره نقش‌ها، ارزش‌گذاری، شایستگی‌ها و ارتقا؛ مبتنی بر شواهد و با کنترل انسانی.</p></div>
  <div class="caps"><div><b>Job Architecture</b>خانواده، نقش، سطح، پست</div><div><b>Skills &amp; Career</b>شکاف، شواهد، مسیر</div><div><b>Decision &amp; Governance</b>پرونده ارتقا، ممیزی</div></div>
 </section>
 <section class="login-form">
  <div><h1>ورود به آلتایر</h1><p class="muted small">YOUR COMPANY · Human Capital · Product Blueprint v1.0</p></div>
  <form id="loginf" class="col" style="gap:12px">
   <label class="f" for="lu">نام کاربری<input class="inp mono" id="lu" autocomplete="off" placeholder="chro"></label>
   <label class="f" for="lp">رمز عبور<input class="inp mono" id="lp" type="password" autocomplete="off"></label>
   ${UI.loginErr?`<div class="note rose">${esc(UI.loginErr)}</div>`:''}
   <button class="btn pri" type="submit" style="height:42px">ورود</button>
  </form>
  <div class="col"><div class="row between"><h4>ورود سریع با حساب‌های نمایشی</h4><span class="xs faint">رمز همه: <span class="mono">${DEMO_PASS}</span></span></div>
   <div class="persona-grid">${S.users.filter(u=>u.active).slice(0,12).map(u=>`<button class="persona" data-a="demo" data-id="${u.id}"><b>${esc(PERSONAS[u.persona].fa)}</b><span>${esc(u.name)} · ${esc(PERSONAS[u.persona].desc)}</span></button>`).join('')}</div></div>
  <div class="note amber">نسخه نمایشی با داده نمونه است. در محیط واقعی ورود از طریق SSO سازمان (OIDC/SAML) انجام می‌شود؛ رمز واقعی خود را اینجا وارد نکنید.</div>
 </section></div>`}
function drawArt(){const c=$('#art');if(!c||!c.getContext)return;const x=c.getContext('2d');if(!x)return;
  const still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;const rnd=mulberry(5);
  const stars=Array.from({length:110},()=>[rnd(),rnd(),rnd()*1.3+.2]);const orbs=[[.34,.12,5,'#D5AC67',.00016],[.5,.2,4,'#39BDB2',-.00011],[.68,.27,6,'#8B91D9',.00008],[.86,.34,4,'#F59E75',-.00006]];
  function frame(t){if(!c.isConnected)return;const w=c.clientWidth,h=c.clientHeight,d=Math.min(devicePixelRatio||1,2);if(c.width!==w*d){c.width=w*d;c.height=h*d}x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);
    stars.forEach(s=>{x.globalAlpha=.25+.5*s[2]/1.5;x.fillStyle='#cfd8ea';x.beginPath();x.arc(s[0]*w,s[1]*h,s[2],0,7);x.fill()});
    const cx=w*.62,cy=h*.5,R0=Math.min(w,h);x.globalAlpha=1;
    orbs.forEach((o,i)=>{x.strokeStyle='rgba(139,145,217,.22)';x.lineWidth=1;x.beginPath();x.ellipse(cx,cy,R0*o[0],R0*o[1],-.42,0,7);x.stroke();
      const a=t*o[4]+i*1.7,px=Math.cos(a)*R0*o[0],py=Math.sin(a)*R0*o[1],rx=px*Math.cos(-.42)-py*Math.sin(-.42),ry=px*Math.sin(-.42)+py*Math.cos(-.42);
      x.fillStyle=o[3];x.shadowColor=o[3];x.shadowBlur=14;x.beginPath();x.arc(cx+rx,cy+ry,o[2],0,7);x.fill();x.shadowBlur=0});
    const g=x.createRadialGradient(cx,cy,0,cx,cy,46);g.addColorStop(0,'rgba(213,172,103,.95)');g.addColorStop(.25,'rgba(213,172,103,.35)');g.addColorStop(1,'rgba(213,172,103,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,46,0,7);x.fill();
    if(!still)requestAnimationFrame(frame)}
  requestAnimationFrame(frame)}

/* ---------- shell ---------- */
function vShell(){const u=me(),m=MODULES.find(x=>x.k===UI.route);let nav='',g='';
  MODULES.forEach(x=>{const l=S.perms[u.persona][x.k];if(!l)return;if(x.g!==g){g=x.g;nav+=`<h5>${g}</h5>`}
    nav+=`<a href="#${x.k}" class="${x.k===UI.route?'on':''}">${ic(x.ic)}<span>${modLabel(x)}</span>${l===V?'<span class="lock">مشاهده</span>':''}</a>`});
  return `<div class="shell ${UI.nav?'nav-open':''}">
  <aside class="side"><div class="brand">${star}<div><b>ALTAIR</b><span>YOUR COMPANY · HC</span></div></div><nav class="nav" aria-label="ناوبری اصلی">${nav}</nav>
   <div class="side-foot">افراد: ${SCOPE_LABEL[scp().people]}<br>نقش‌ها: ${RSCOPE_LABEL[scp().roles]}<br>Blueprint v1.0 · آبان ۱۴۰۵</div></aside>
  <div class="main"><header class="top">
    <button class="btn icon ghost burger" data-a="nav" aria-label="منو">${ic('menu')}</button>
    <div class="title grow"><h1>${m?modLabel(m):''}</h1><p class="mono" style="direction:ltr;text-align:right">${m?m.en:''}</p></div>
    <span class="chip amber hide-sm">داده نمونه</span>
    <button class="btn icon ghost" data-a="skin" aria-label="تغییر پوسته روشن و تیره" title="پوسته روشن/تیره">${ic(S.skin==='dark'?'sun':'moon')}</button>
    <button class="btn ghost" data-a="menu" aria-haspopup="true"><span class="avatar" style="width:26px;height:26px;font-size:11px">${initials(u.name)}</span><span class="hide-sm">${esc(u.name)}</span></button>
   </header>
   ${UI.menu?`<div class="menu"><div class="row nowrap"><span class="avatar">${initials(u.name)}</span><div class="grow"><b>${esc(u.name)}</b><div class="xs muted">${esc(u.unit||'')}</div></div></div>
     <div class="col gap4 small"><div class="row between"><span class="muted">نقش دسترسی</span>${chip(PERSONAS[u.persona].fa,'gold')}</div><div class="row between"><span class="muted">دامنه افراد</span><span>${SCOPE_LABEL[scp().people]}</span></div><div class="row between"><span class="muted">دامنه نقش‌ها</span><span>${RSCOPE_LABEL[scp().roles]}</span></div><div class="row between"><span class="muted">نام کاربری</span><span class="mono">${esc(u.username)}</span></div></div>
     <button class="btn rose" data-a="logout">${ic('out')} خروج از حساب</button></div>`:''}
   <main class="content"><div class="wrap">${m&&can(m.k)?VIEWS[m.k]():empty('به این بخش دسترسی ندارید','نقش فعلی شما مجوز مشاهده این ماژول را ندارد.')}</div></main></div>
  ${UI.drawer?`<div class="scrim" data-a="closeDrawer"><aside class="drawer" data-stop="1">${vDrawer(UI.drawer)}</aside></div>`:''}
  ${UI.modal?`<div class="scrim center" data-a="closeModal"><div class="modal" role="dialog" aria-modal="true" data-stop="1">${vModal()}</div></div>`:''}
 </div>`}
const modLabel=m=>{const r=me()?scp().roles:'all';if(m.k==='profiles')return r==='own'?'نقش من':r==='team'?'نقش‌های تیم':m.fa;if(m.k==='career'&&scp().people==='self')return 'مسیر رشد من';if(m.k==='development'&&scp().people==='self')return 'توسعه من';if(m.k==='skills'&&scp().people==='self')return 'شایستگی‌های من';return m.fa};
const visCrs=()=>S.crs.filter(c=>seesRole(c.role)&&(scp().roles!=='team'||c.by===me().name));
const head=(t,sub,right)=>`<div class="row between"><div><h2>${t}</h2>${sub?`<p class="muted small">${sub}</p>`:''}</div><div class="row">${right||''}</div></div>`;

/* ---------- command center ---------- */
function metrics(){const rs=VR(),now=Date.now();let req=0,ok=0;
  S.people.filter(p=>seesRole(p.role)).forEach(p=>{const r=role(p.role);Object.keys(r.skills).forEach(s=>{req++;const e=(S.evidence[p.id]||{})[s];if(e&&now-e.at<365*DAY)ok++})});
  return {total:rs.length,pub:rs.filter(r=>r.status==='Published').length,fresh:rs.filter(r=>now-r.reviewed<365*DAY).length,stale:rs.filter(r=>now-r.reviewed>=365*DAY),
    cons:rs.filter(r=>evalGrade(r)===r.ref).length,mis:rs.filter(r=>evalGrade(r)!==r.ref),evReq:req,evOk:ok,open:can('promotion')?scopeCases().filter(c=>c.status!=='decided'):[],queue:rs.filter(r=>['Review','Calibration','Approved','Returned'].includes(r.status))}}
function vCommand(){const k=metrics(),cp=can('promotion'),u=me();
  const tile=(l,v,p,c,s)=>`<div class="card kpi"><span class="l">${l}</span><span class="v">${v}</span>${p==null?'':bar(p,c)}<span class="xs faint">${s}</span></div>`;
  const att=[];
  k.queue.forEach(r=>att.push([STATUS[r.status][1]||'amber',`شناسنامه «${esc(r.title)}» در وضعیت ${STATUS[r.status][0]}`,'profile',r.id]));
  k.stale.forEach(r=>att.push(['amber',`«${esc(r.title)}» بیش از ۱۲ ماه بازبینی نشده است`,'profile',r.id]));
  k.mis.forEach(r=>att.push(['violet',`ناسازگاری سطح: «${esc(r.title)}» مرجع ${fa(r.ref)}، ارزیابی ${fa(evalGrade(r))}`,'eval',r.id]));
  if(cp)k.open.filter(c=>c.gates.some(g=>g.hard&&!g.ok)).forEach(c=>att.push(['rose',`پرونده ${c.id}: شرط الزامی برآورده نشده`,'case',c.id]));
  if(can('governance'))visCrs().filter(c=>c.status==='open').forEach(c=>att.push(['gold',`درخواست تغییر باز: ${esc(c.title)}`,'gov','']));
  const byG={};for(let g=9;g<=16;g++)byG[g]=0;VR().forEach(r=>byG[r.ref]+=r.hc);const mx=Math.max(...Object.values(byG));
  return head(`سلام ${esc(u.name.split(' ')[0])}، وضعیت معماری مشاغل`,`${fds(Date.now())} · ${fa(k.total)} نقش در ${fa(VF().length)} خانواده شغلی${scp().roles==='all'?'':' (دامنه دسترسی شما)'}`)+
  `<div class="grid g4">
   ${tile('پوشش شناسنامه منتشرشده',fa(pct(k.pub,k.total))+'٪',pct(k.pub,k.total),'gold',`${fa(k.pub)} از ${fa(k.total)} نقش`)}
   ${tile('تازگی شناسنامه‌ها',fa(pct(k.fresh,k.total))+'٪',pct(k.fresh,k.total),'',`بازبینی در ۱۲ ماه اخیر`)}
   ${tile('سازگاری سطح‌بندی',fa(pct(k.cons,k.total))+'٪',pct(k.cons,k.total),'violet',`${fa(k.mis.length)} نقش نیازمند کالیبراسیون`)}
   ${tile('اعتبار شواهد شایستگی',fa(pct(k.evOk,k.evReq))+'٪',pct(k.evOk,k.evReq),'amber',`شواهد کمتر از ۱۲ ماه`)}
  </div>
  <div class="grid g21">
   <div class="card"><div class="card-h"><h3>نیازمند توجه</h3>${chip(fa(att.length)+' مورد','amber')}</div>
    ${att.length?`<div class="list">${att.slice(0,9).map(a=>`<div><span class="chip ${a[0]}" style="flex:none"><i></i></span><span class="grow">${a[1]}</span><button class="btn sm ghost" data-a="goto" data-k="${a[2]}" data-id="${a[3]}">بررسی</button></div>`).join('')}</div>`:empty('موردی برای پیگیری نیست')}</div>
   <div class="col" style="gap:16px">
    <div class="card"><div class="card-h"><h3>پرونده‌های ارتقا</h3></div>${cp?`<div class="row gap16"><div class="kpi"><span class="v">${fa(k.open.length)}</span><span class="l">باز</span></div><div class="kpi"><span class="v">${fa(scopeCases().length-k.open.length)}</span><span class="l">تصمیم‌گیری‌شده</span></div></div>`:`<p class="muted small">نقش شما به پرونده‌های ارتقا دسترسی ندارد.</p>`}</div>
    <div class="card"><div class="card-h"><h3>چرخه عمر شناسنامه‌ها</h3></div>${FLOW.concat('Returned').map(s=>{const n=VR().filter(r=>r.status===s).length;return `<div class="hb"><span>${STATUS[s][0]}</span>${bar(pct(n,k.total),STATUS[s][1]||'violet')}<span class="num">${fa(n)}</span></div>`}).join('')}</div>
   </div></div>
  <div class="grid g2">
   <div class="card"><div class="card-h"><h3>توزیع نفرات بر اساس سطح مرجع نقش</h3><span class="xs faint">نفر</span></div>
    <div class="vbars">${Object.keys(byG).map(g=>`<div><b class="num">${fa(byG[g])}</b><i style="height:${mx?byG[g]/mx*100:0}%"></i><span>سطح ${fa(g)}</span></div>`).join('')}</div></div>
   ${aiBox('تحلیل Altair AI',{finding:`${fa(k.stale.length)} شناسنامه از مهلت بازبینی سالانه گذشته و ${fa(k.mis.length)} نقش بین سطح مرجع و نتیجه ارزش‌گذاری اختلاف دارد.`,evidence:`تاریخ آخرین بازبینی در Version Store؛ امتیاز شش عامل ارزیابی با وزن‌های جاری.`,rule:'چرخه بازبینی ۱۲ماهه شناسنامه؛ اختلاف سطح باید در کمیته کالیبراسیون بررسی شود.',unc:'وزن عوامل هنوز پیشنهادی است و به تصویب سازمان نرسیده است.',next:'شروع بازبینی نقش‌های قدیمی و ارجاع ناسازگاری‌ها به کالیبراسیون.'})}
  </div>`}

/* ---------- architecture ---------- */
function archMatch(r){const q=UI.archQ.trim().toLowerCase();return (!q||r.title.includes(q)||r.id.toLowerCase().includes(q)||r.en.toLowerCase().includes(q))&&(!UI.archFam||r.fam===UI.archFam)}
function vArchitecture(){const v=UI.archView;
  return head('کهکشان معماری مشاغل','Business Domain ← Job Family ← Job Role ← Career Track ← Role Level ← Position',
   `<div class="seg" role="tablist">${[['galaxy','Galaxy'],['tree','Hierarchy'],['matrix','Matrix']].map(x=>`<button class="${v===x[0]?'on':''}" data-a="archView" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>`)+
  `<div class="row"><input class="inp" id="archQ" style="max-width:320px" placeholder="جست‌وجوی عنوان یا شناسه نقش" value="${esc(UI.archQ)}" data-c="archQ" aria-label="جست‌وجو">
    <select class="inp" id="archFam" style="max-width:240px" data-c="archFam" aria-label="فیلتر خانواده"><option value="">همه خانواده‌ها</option>${VF().map(f=>opt(f.id,f.fa,UI.archFam)).join('')}</select>
    <span class="muted small">${fa(VR().filter(archMatch).length)} نقش · ${fa(VR().filter(archMatch).reduce((t,r)=>t+r.pos,0))} پست · ${fa(VR().filter(archMatch).reduce((t,r)=>t+r.hc,0))} نفر</span></div>`+
  (v==='galaxy'?vGalaxy():v==='tree'?vTree():vMatrix())}
function galPos(){const cx=650,cy=430,pos={};
  VF().forEach((f,i)=>{const a=-Math.PI/2+i*2*Math.PI/Math.max(VF().length,1),fx=cx+Math.cos(a)*430,fy=cy+Math.sin(a)*285;pos[f.id]={x:fx,y:fy};
    const rs=VR().filter(r=>r.fam===f.id),sp=Math.PI*.92;rs.forEach((r,j)=>{const b=a-sp/2+(rs.length>1?j*sp/(rs.length-1):sp/2);pos[r.id]={x:fx+Math.cos(b)*132,y:fy+Math.sin(b)*112}})});
  return pos}
function vGalaxy(){const P=galPos(),cx=650,cy=430,g=UI.gx;let e='',n='';
  VF().forEach(f=>{const p=P[f.id],dim=UI.archFam&&UI.archFam!==f.id;e+=`<line class="ge ${dim?'dim':''}" x1="${cx}" y1="${cy}" x2="${p.x}" y2="${p.y}"/>`;
    VR().filter(r=>r.fam===f.id).forEach(r=>{const q=P[r.id];e+=`<line class="ge ${archMatch(r)?'':'dim'}" x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}"/>`})});
  TRANSITIONS.filter(t=>P[t[0]]&&P[t[1]]).forEach(t=>{const a=P[t[0]],b=P[t[1]],ok=archMatch(role(t[0]))&&archMatch(role(t[1])),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
    e+=`<path class="ge cp ${ok?'':'dim'}" d="M${a.x} ${a.y} Q${mx+(cx-mx)*.25} ${my+(cy-my)*.25} ${b.x} ${b.y}"><title>${esc(role(t[0]).title)} ← ${esc(role(t[1]).title)} (${t[2]})</title></path>`});
  VF().forEach(f=>{const p=P[f.id],dim=UI.archFam&&UI.archFam!==f.id;
    n+=`<g class="gn fam ${dim?'dim':''}" data-a="archFamPick" data-id="${f.id}" tabindex="0" role="button" aria-label="خانواده ${esc(f.fa)}"><circle cx="${p.x}" cy="${p.y}" r="30" style="fill:var(--violet-bg);stroke:var(--violet)" stroke-width="1.6"/><text x="${p.x}" y="${p.y+4}" text-anchor="middle" class="mono" style="font-size:11px;fill:var(--violet)">${f.id}</text><text x="${p.x}" y="${p.y+48}" text-anchor="middle">${esc(f.fa)}</text></g>`});
  VR().forEach(r=>{const p=P[r.id],rad=8+Math.sqrt(r.hc)*1.25,pub=r.status==='Published';
    n+=`<g class="gn ${archMatch(r)?'':'dim'}" data-a="drawer" data-id="${r.id}" tabindex="0" role="button" aria-label="${esc(r.title)}"><circle cx="${p.x}" cy="${p.y}" r="${rad.toFixed(1)}" style="fill:var(--${pub?'teal':'amber'}-bg);stroke:var(--${pub?'teal':'amber'})" stroke-width="1.5"/><text x="${p.x}" y="${p.y+rad+14}" text-anchor="middle">${esc(r.title)}</text></g>`});
  return `<div class="gal"><svg id="gal" viewBox="0 0 1300 860" role="img" aria-label="گراف معماری مشاغل؛ نمای جایگزین متنی در حالت Hierarchy در دسترس است"><g id="galg" transform="translate(${g.x} ${g.y}) scale(${g.k})">${e}
    <circle cx="${cx}" cy="${cy}" r="44" style="fill:var(--gold-bg);stroke:var(--gold)" stroke-width="1.5"/><path d="M650 402l7 21 21 7-21 7-7 21-7-21-21-7 21-7z" style="fill:var(--gold)"/>${n}</g></svg>
   <div class="legend"><span><i></i>رابطه ساختاری</span><span><i class="cp"></i>مسیر شغلی</span><span>${chip('منتشرشده','teal')} ${chip('در چرخه تأیید','amber')}</span><span class="xs faint">اندازه گره: تعداد نفرات</span></div>
   <div class="ctl"><button class="btn icon" data-a="zoom" data-d="1.25" aria-label="بزرگ‌نمایی">+</button><button class="btn icon" data-a="zoom" data-d="0.8" aria-label="کوچک‌نمایی">−</button><button class="btn" data-a="zoom" data-d="0">بازنشانی نما</button></div></div>`}
function vTree(){return `<div class="card tree">${DOMAINS.map(d=>{const fs=VF().filter(f=>f.domain===d.id&&(!UI.archFam||f.id===UI.archFam));if(!fs.length)return '';
  return `<details class="root" open><summary><b>${d.fa}</b>${chip('Business Domain')}</summary>${fs.map(f=>{const rs=VR().filter(r=>r.fam===f.id&&archMatch(r));
   return `<details open><summary><span class="mono faint">${f.id}</span><b>${f.fa}</b><span class="xs faint">مالک: ${f.owner}</span>${chip(fa(rs.length)+' نقش','violet')}</summary>${rs.map(r=>`<div class="leaf"><button class="btn sm ghost" data-a="drawer" data-id="${r.id}">${esc(r.title)}</button><span class="mono xs faint">${r.id}</span>${chip(r.track)}${stChip(r.status)}<span class="xs muted">سطوح ${fa(r.min)} تا ${fa(r.max)} · ${fa(r.pos)} پست · ${fa(r.hc)} نفر</span></div>`).join('')||'<div class="leaf faint small">نقشی با این فیلتر نیست</div>'}</details>`}).join('')}</details>`}).join('')}</div>`}
function vMatrix(){const gs=[9,10,11,12,13,14,15,16],rs=VR().filter(archMatch);
  return `<div class="card pad0"><div class="tbl-wrap"><table class="tbl dense"><thead><tr><th>نقش</th><th>خانواده</th><th>مسیر</th>${gs.map(g=>`<th class="num">${fa(g)}</th>`).join('')}<th>پست</th><th>نفر</th><th>وضعیت</th></tr></thead><tbody>
   ${rs.map(r=>`<tr class="click" data-a="drawer" data-id="${r.id}"><td><b>${esc(r.title)}</b><div class="mono xs faint">${r.id}</div></td><td>${fam(r.fam).fa}</td><td>${r.track}</td>${gs.map(g=>`<td><span class="mx ${g>=r.min&&g<=r.max?(g===r.ref?'on ref':'on'):''}">${g===r.ref?'●':''}</span></td>`).join('')}<td class="num">${fa(r.pos)}</td><td class="num">${fa(r.hc)}</td><td>${stChip(r.status)}</td></tr>`).join('')}
  </tbody></table></div></div><p class="xs faint">● سطح مرجع نقش · خانه‌های رنگی: دامنه سطوح مجاز</p>`}
function vDrawer(id){const r=role(id);if(!r)return '';const out=TRANSITIONS.filter(t=>t[0]===id),inn=TRANSITIONS.filter(t=>t[1]===id);
  return `<div class="row between"><div><span class="mono xs faint">${r.id} · v${r.ver}</span><h2>${esc(r.title)}</h2><p class="muted small mono" style="direction:ltr;text-align:right">${esc(r.en)}</p></div><button class="btn icon ghost" data-a="closeDrawer" data-force="1" aria-label="بستن">${ic('x')}</button></div>
  <div class="row">${stChip(r.status)}${chip(fam(r.fam).fa,'violet')}${chip('مسیر '+r.track)}${chip(`سطوح ${fa(r.min)}–${fa(r.max)}`)}</div>
  <div class="card flat"><h4>مأموریت نقش</h4><p>${esc(r.purpose)}</p></div>
  <div class="grid g3"><div class="card flat kpi"><span class="v">${fa(r.pos)}</span><span class="l">پست</span></div><div class="card flat kpi"><span class="v">${fa(r.hc)}</span><span class="l">نفر</span></div><div class="card flat kpi"><span class="v">${fa(r.ref)}</span><span class="l">سطح مرجع</span></div></div>
  <div><h4>شایستگی‌های کلیدی (در سطح مرجع)</h4><div class="col gap4" style="margin-top:6px">${Object.keys(r.skills).map(s=>`<div class="row between"><span>${skill(s).fa}</span>${dots(reqLvl(r,s,r.ref))}</div>`).join('')}</div></div>
  <div><h4>مسیرهای شغلی</h4><div class="col gap4 small" style="margin-top:6px">${out.map(t=>`<div>← به «${esc(role(t[1]).title)}» ${chip(t[2],'gold')}</div>`).join('')}${inn.map(t=>`<div class="muted">از «${esc(role(t[0]).title)}» ${chip(t[2])}</div>`).join('')||''}${!out.length&&!inn.length?'<span class="faint">مسیری ثبت نشده</span>':''}</div></div>
  <div class="xs faint">آخرین بازبینی: ${fd(r.reviewed)}</div>
  ${can('profiles')?`<button class="btn pri" data-a="openProfile" data-id="${r.id}">مشاهده شناسنامه کامل (Profile 360)</button>`:''}`}

/* ---------- role profiles ---------- */
function vProfiles(){if(scp().roles==='own'){const o=VR()[0];return o?vProfile(o):empty('نقشی به حساب شما متصل نیست','پرونده پرسنلی این کاربر در مدیریت سامانه تعریف نشده است.')}
  if(UI.profId&&seesRole(UI.profId))return vProfile(role(UI.profId));
  const q=UI.profQ.trim().toLowerCase(),rs=VR().filter(r=>(!q||r.title.includes(q)||r.id.toLowerCase().includes(q)||r.en.toLowerCase().includes(q))&&(!UI.profFam||r.fam===UI.profFam)&&(!UI.profSt||r.status===UI.profSt));
  return head('استودیو شناسنامه نقش','هر شناسنامه نسخه‌بندی‌شده است و نسخه منتشرشده تغییرناپذیر می‌ماند.')+
  `<div class="row"><input class="inp" id="profQ" style="max-width:320px" placeholder="جست‌وجوی عنوان یا شناسه" value="${esc(UI.profQ)}" data-c="profQ" aria-label="جست‌وجو">
   <select class="inp" id="profFam" style="max-width:220px" data-c="profFam" aria-label="خانواده"><option value="">همه خانواده‌ها</option>${VF().map(f=>opt(f.id,f.fa,UI.profFam)).join('')}</select>
   <select class="inp" id="profSt" style="max-width:180px" data-c="profSt" aria-label="وضعیت"><option value="">همه وضعیت‌ها</option>${Object.keys(STATUS).map(s=>opt(s,STATUS[s][0],UI.profSt)).join('')}</select></div>
  <div class="card pad0"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>نقش</th><th>خانواده</th><th>سطوح</th><th>نسخه</th><th>وضعیت</th><th>آخرین بازبینی</th><th>تازگی</th></tr></thead><tbody>
  ${rs.map(r=>{const old=Date.now()-r.reviewed>=365*DAY;return `<tr class="click" data-a="openProfile" data-id="${r.id}"><td><b>${esc(r.title)}</b><div class="mono xs faint">${r.id}</div></td><td>${fam(r.fam).fa}</td><td class="num">${fa(r.min)}–${fa(r.max)}</td><td class="mono">v${r.ver}</td><td>${stChip(r.status)}</td><td>${fds(r.reviewed)}</td><td>${old?chip('نیازمند بازبینی','amber'):chip('معتبر','teal')}</td></tr>`}).join('')||`<tr><td colspan="7">${empty('نقشی با این فیلتر پیدا نشد','فیلترها را تغییر دهید.')}</td></tr>`}
  </tbody></table></div></div>`}
function wfButtons(r){const b=[],ed=can('profiles',E),ap=can('profiles',A);
  if(['Draft','Returned'].includes(r.status)&&ed)b.push(`<button class="btn pri" data-a="wf" data-id="${r.id}" data-to="Review">ارسال برای بازبینی</button>`);
  if(r.status==='Review'&&(ap||can('governance',A)))b.push(`<button class="btn teal" data-a="wf" data-id="${r.id}" data-to="Calibration">تأیید بازبینی و ارسال به کالیبراسیون</button>`);
  if(r.status==='Calibration'&&(ap||can('evaluation',A)))b.push(`<button class="btn teal" data-a="wf" data-id="${r.id}" data-to="Approved">تأیید کالیبراسیون</button>`);
  if(r.status==='Approved'&&ap)b.push(`<button class="btn pri" data-a="wf" data-id="${r.id}" data-to="Published">انتشار نسخه رسمی</button>`);
  if(['Review','Calibration','Approved'].includes(r.status)&&(ap||can('governance',A)||can('evaluation',A)))b.push(`<button class="btn rose" data-a="wf" data-id="${r.id}" data-to="Returned">برگشت برای اصلاح</button>`);
  if(r.status==='Published'&&ed)b.push(`<button class="btn" data-a="wf" data-id="${r.id}" data-to="Draft">ایجاد نسخه جدید (پیش‌نویس)</button>`);
  return b.join('')}
function sugFor(r){return [
 {id:'s1',kind:'بازنویسی نتیجه‌محور مأموریت',text:r.purpose.replace(/[.。]\s*$/,'')+'؛ با معیار سنجش «'+r.kpis[0]+'».',explain:'مأموریت نتیجه را بیان می‌کند اما به معیار سنجش متصل نیست. طبق استاندارد شناسنامه، هر Role Purpose باید دست‌کم به یک Success Measure ارجاع دهد.',src:`شناسنامه ${r.id} نسخه ${r.ver}، بخش Success Measures`},
 {id:'s2',kind:'افزودن خروجی کسب‌وکاری',text:'دانش و تصمیم‌های کلیدی نقش مستند و برای جانشین قابل انتقال است',explain:'این خروجی در بیشتر نقش‌های هم‌خانواده وجود دارد و نبود آن ریسک وابستگی به فرد ایجاد می‌کند.',src:`مقایسه با نقش‌های خانواده ${fam(r.fam).fa}`},
 {id:'s3',kind:'شفاف‌سازی اختیار تصمیم',text:'ارجاع مستند تصمیم‌های فراتر از دامنه مصوب به مرجع بالاتر',explain:'سقف اختیار تعریف شده اما مسیر ارجاع مشخص نیست؛ این خلأ در بازبینی‌های قبلی عامل برگشت شناسنامه بوده است.',src:'چارچوب Decision Rights و سابقه برگشت‌ها در Audit'}]}
function vProfile(r){const own=scp().roles==='own';if(own&&['history','ai'].includes(UI.profTab))UI.profTab='overview';const t=UI.profTab,fi=FLOW.indexOf(r.status),btn=wfButtons(r);
  const tabs=[['overview','Overview'],['outcomes','Outcomes'],['competencies','Competencies'],['leveling','Leveling']].concat(own?[]:[['history','History'],['ai','AI Editor']]);
  let body='';
  if(t==='overview')body=`<div class="grid g21"><div class="col" style="gap:16px"><div class="card"><h4>مأموریت نقش (Role Purpose)</h4><p style="font-size:15px;margin-top:6px">${esc(r.purpose)}</p></div>
    <div class="card"><h4>پاسخگویی‌ها (Accountabilities)</h4><ul class="clean" style="margin-top:8px">${r.acc.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="card"><h4>اختیارات تصمیم (Decision Rights)</h4><ul class="clean" style="margin-top:8px">${r.rights.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div>
    <div class="col" style="gap:16px"><div class="card"><h4>مشخصات (Identity)</h4><div class="col gap4 small" style="margin-top:8px">${[['شناسه',`<span class="mono">${r.id}</span>`],['عنوان انگلیسی',`<span class="mono">${esc(r.en)}</span>`],['خانواده',fam(r.fam).fa],['مالک خانواده',fam(r.fam).owner],['مسیر شغلی',r.track],['دامنه سطوح',fa(r.min)+' تا '+fa(r.max)],['آخرین بازبینی',fds(r.reviewed)]].concat(own?[]:[['تعداد پست / نفر',fa(r.pos)+' / '+fa(r.hc)]]).map(x=>`<div class="row between"><span class="muted">${x[0]}</span><span>${x[1]}</span></div>`).join('')}</div></div>
    <div class="card"><h4>حاکمیت (RACI)</h4><div class="col gap4 small" style="margin-top:8px"><div>مالک محتوا: مدیر مستقیم</div><div>شریک بازبینی: HRBP</div><div>متولی استاندارد: معماری مشاغل</div><div>تطبیق گرید: C&amp;B</div></div></div></div></div>`;
  if(t==='outcomes')body=`<div class="grid g2"><div class="card"><h4>خروجی‌های کسب‌وکاری (Business Outcomes)</h4><ul class="clean" style="margin-top:8px">${r.outcomes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div class="card"><h4>معیارهای موفقیت (Success Measures)</h4><div class="row" style="margin-top:8px">${r.kpis.map(x=>chip(esc(x),'teal')).join('')}</div><p class="xs faint" style="margin-top:10px">مرجع مقادیر واقعی این شاخص‌ها Rigel است؛ آلتایر فقط تعریف را نگه می‌دارد.</p></div></div>`;
  if(t==='competencies')body=`<div class="card pad0"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>شایستگی</th><th>دسته</th>${range(r.min,r.max).map(g=>`<th>سطح ${fa(g)}</th>`).join('')}</tr></thead><tbody>${Object.keys(r.skills).map(s=>`<tr><td><b>${skill(s).fa}</b><div class="mono xs faint">${s}</div></td><td>${chip(skill(s).cat)}</td>${range(r.min,r.max).map(g=>`<td>${dots(reqLvl(r,s,g))}<div class="xs faint">${SKILL_LEVELS[reqLvl(r,s,g)]}</div></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
  if(t==='leveling')body=`<div class="card pad0"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>سطح</th><th>توصیف سطح</th><th>چه چیزی تغییر می‌کند (What Changed)</th></tr></thead><tbody>${range(r.min,r.max).map(g=>{const ti=r.max===r.min?0:Math.round((g-r.min)/(r.max-r.min)*3),ch=g===r.min?[]:Object.keys(r.skills).filter(s=>reqLvl(r,s,g)>reqLvl(r,s,g-1));
     return `<tr><td><span class="mx on ${g===r.ref?'ref':''}" style="width:38px;height:30px">${fa(g)}</span>${g===r.ref?'<div class="xs faint">مرجع</div>':''}</td><td>${esc(r.levels?r.levels[g]:TIER[ti])}</td><td>${g===r.min?'<span class="faint">سطح ورود نقش</span>':ch.length?ch.map(s=>`<span class="diff-add">${skill(s).fa}: ${SKILL_LEVELS[reqLvl(r,s,g-1)]} ← ${SKILL_LEVELS[reqLvl(r,s,g)]}</span>`).join(' '):'<span class="muted">افزایش دامنه و اختیار؛ سطح شایستگی ثابت</span>'}</td></tr>`}).join('')}</tbody></table></div></div>
    <div class="note">Job Value ≠ Individual Performance · Skill Proficiency ≠ Job Grade · Readiness ≠ Promotion Entitlement</div>`;
  if(t==='history')body=`<div class="card"><div class="list">${[...r.history].reverse().map(h=>`<div><span class="chip gold mono" style="flex:none">v${h.ver}</span><div class="grow"><b>${esc(h.note)}</b><div class="xs muted">${esc(h.by)} · ${fd(h.at)}</div></div>${h.ver===r.ver?chip('نسخه جاری','teal'):chip('Superseded')}</div>`).join('')}</div></div>`;
  if(t==='ai'){const editable=['Draft','Returned'].includes(r.status)&&can('profiles',E);
    body=!S.policy.ai?`<div class="note amber">پیشنهادهای AI در «مدیریت سامانه ← سیاست‌ها» غیرفعال شده است.</div>`:`<div class="grid g2"><div class="card"><div class="card-h"><h3>متن رسمی</h3>${chip('نسخه '+fa(r.ver),'gold')}</div><h4>مأموریت</h4><p>${esc(r.purpose)}</p><h4 style="margin-top:12px">خروجی‌ها</h4><ul class="clean">${r.outcomes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h4 style="margin-top:12px">اختیارات</h4><ul class="clean">${r.rights.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
     <div class="col" style="gap:12px"><div class="row between"><h3>پیشنهادهای Altair AI</h3><span class="xs faint">نمونه شبیه‌سازی‌شده</span></div>${editable?'':`<div class="note amber">${r.status==='Published'?'نسخه منتشرشده تغییرناپذیر است. برای اعمال پیشنهاد، ابتدا نسخه جدید بسازید.':'اعمال پیشنهاد فقط در وضعیت پیش‌نویس و با مجوز ویرایش ممکن است.'}</div>`}
     ${sugFor(r).map(s=>{const st=r.sug[s.id];return `<div class="sug ${st==='acc'?'acc':st==='rej'?'rej':''}"><div class="row between"><b>${s.kind}</b>${st==='acc'?chip('پذیرفته‌شده توسط انسان','teal'):st==='rej'?chip('رد شده'):chip('پیشنهادی','violet')}</div><p><span class="diff-add">${esc(s.text)}</span></p><p class="small muted"><b>چرا:</b> ${s.explain}</p><p class="xs faint">منبع: ${esc(s.src)}</p>${!st?`<div class="row"><button class="btn sm teal" data-a="sug" data-id="${r.id}" data-s="${s.id}" data-v="acc" ${editable?'':'disabled'}>Accept</button><button class="btn sm" data-a="sug" data-id="${r.id}" data-s="${s.id}" data-v="rej" ${can('profiles',E)?'':'disabled'}>Reject</button></div>`:''}</div>`}).join('')}</div></div>`}
  return `${own?'':`<div class="row"><button class="btn ghost" data-a="closeProfile">${ic('back')} فهرست نقش‌ها</button></div>`}
  <div class="card"><div class="row between"><div><span class="mono xs faint">${r.id} · v${r.ver}</span><h1>${esc(r.title)}</h1><div class="row" style="margin-top:6px">${stChip(r.status)}${chip(fam(r.fam).fa,'violet')}${chip('مسیر '+r.track)}</div></div><div class="row">${own?'':btn||'<span class="xs faint">در این وضعیت اقدامی برای نقش شما تعریف نشده است</span>'}</div></div>
   ${own?'':`<div class="flow" style="margin-top:14px">${FLOW.map((s,i)=>`<span class="${r.status==='Returned'?'':i<fi?'done':i===fi?'now':''}">${STATUS[s][0]}</span>${i<FLOW.length-1?'<em>‹</em>':''}`).join('')}${r.status==='Returned'?chip('برگشتی برای اصلاح','rose'):''}</div>`}</div>
  <div class="tabs">${tabs.map(x=>`<button class="${t===x[0]?'on':''}" data-a="profTab" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>${body}`}
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);

/* ---------- evaluation ---------- */
function vEvaluation(){if(!VR().length)return head('موتور ارزش‌گذاری شغل','')+empty('نقشی در دامنه دسترسی شما نیست');const r=VR().find(x=>x.id===UI.evalRole)||VR()[0],ed=can('evaluation',E);if(!UI.evalDraft||UI.evalDraft.id!==r.id)UI.evalDraft={id:r.id,f:[...r.f]};
  const f=UI.evalDraft.f,sc=evalScore(f),g=gradeOf(sc),diff=g-r.ref,dirty=f.some((x,i)=>x!==r.f[i]);
  const refs=VR().filter(x=>x.id!==r.id).map(x=>({x,d:Math.abs(evalScore(x.f)-sc)})).sort((a,b)=>a.d-b.d).slice(0,4);
  return head('موتور ارزش‌گذاری شغل','ارزش شغل مستقل از عملکرد فرد سنجیده می‌شود.',`<select class="inp" id="evalRole" style="min-width:260px" data-c="evalRole" aria-label="انتخاب نقش">${VR().map(x=>opt(x.id,x.title+' — '+x.id,r.id)).join('')}</select>`)+
  `<div class="note amber">شش عامل و وزن‌ها پیشنهادی‌اند و پیش از استفاده رسمی باید به تصویب سازمان برسند. این عوامل کپی روش‌های اختصاصی Korn Ferry/Hay یا Mercer نیستند.</div>
  <div class="grid g21"><div class="card"><div class="card-h"><h3>امتیاز عوامل</h3>${ed?'':chip('فقط مشاهده')}</div>
   ${FACTORS.map((x,i)=>`<div style="padding:10px 0;border-bottom:1px solid var(--border-soft)"><div class="row between"><div><b>${x.fa}</b> <span class="xs faint mono">${x.k}</span></div><div class="row"><span class="xs faint">وزن ${fa(S.weights[i])}٪</span>${chip('سطح '+fa(f[i]),'gold')}</div></div>
     <input type="range" id="ef${i}" min="1" max="5" step="1" value="${f[i]}" data-c="evalF" data-i="${i}" ${ed?'':'disabled'} aria-label="${x.fa}"></div>`).join('')}
   <div class="row" style="margin-top:14px"><button class="btn pri" data-a="evalSave" ${ed&&dirty?'':'disabled'}>ثبت ارزیابی</button><button class="btn" data-a="evalReset" ${dirty?'':'disabled'}>بازگشت به مقادیر ثبت‌شده</button></div></div>
   <div class="col" style="gap:16px"><div class="card"><h4>نتیجه</h4><div class="row gap16" style="margin-top:8px"><div class="kpi"><span class="v">${fa(sc)}</span><span class="l">امتیاز از ۵۰۰</span></div><div class="kpi"><span class="v" style="color:var(--gold)">${fa(g)}</span><span class="l">سطح پیشنهادی</span></div><div class="kpi"><span class="v">${fa(r.ref)}</span><span class="l">سطح مرجع فعلی</span></div></div>
     <div class="note ${diff?'violet':'teal'}" style="margin-top:12px">${diff?`اختلاف ${fa(Math.abs(diff))} سطح با سطح مرجع. این نقش باید در کمیته کالیبراسیون بررسی شود؛ تغییر گرید خودکار انجام نمی‌شود.`:'نتیجه ارزیابی با سطح مرجع سازگار است.'}</div></div>
    <div class="card"><h4>نزدیک‌ترین نقش‌های مرجع</h4><div class="list" style="margin-top:4px">${refs.map(o=>`<div><div class="grow"><b>${esc(o.x.title)}</b><div class="xs faint">${fam(o.x.fam).fa}</div></div><span class="num">${fa(evalScore(o.x.f))}</span>${chip('سطح '+fa(o.x.ref))}</div>`).join('')}</div></div></div></div>
  <div class="card pad0"><div class="tbl-wrap"><table class="tbl dense"><thead><tr><th>نقش</th>${FACTORS.map(x=>`<th title="${x.k}">${x.fa}</th>`).join('')}<th>امتیاز</th><th>پیشنهادی</th><th>مرجع</th><th>وضعیت</th></tr></thead><tbody>${VR().map(x=>{const gg=evalGrade(x);return `<tr class="click" data-a="evalPick" data-id="${x.id}"><td>${esc(x.title)}</td>${x.f.map(v=>`<td class="num">${fa(v)}</td>`).join('')}<td class="num">${fa(evalScore(x.f))}</td><td class="num">${fa(gg)}</td><td class="num">${fa(x.ref)}</td><td>${gg===x.ref?chip('سازگار','teal'):chip('کالیبراسیون','violet')}</td></tr>`}).join('')}</tbody></table></div></div>`}

/* ---------- skills ---------- */
function personPicker(p){const sp=scopePeople();return sp.length>1?`<select class="inp" id="personSel" style="min-width:220px" data-c="person" aria-label="انتخاب فرد">${sp.map(x=>opt(x.id,x.name+' — '+role(x.role).title,p.id)).join('')}</select>`:''}
const noPeople=()=>empty('داده شخصی برای این نقش در دسترس نیست','طبق اصل Privacy by Design، دامنه داده نقش شما شامل شواهد فردی نمی‌شود.');
function vSkills(){const ps=scp().people,views=ps==='self'?[['person','شواهد من']]:ps==='none'?[['role','الزامات نقش'],['tax','Taxonomy']]:[['role','الزامات نقش'],['person','شواهد فرد'],['tax','Taxonomy']];if(!views.some(x=>x[0]===UI.skView))UI.skView=views[0][0];const v=UI.skView,seg=views.length<2?'':`<div class="seg">${views.map(x=>`<button class="${v===x[0]?'on':''}" data-a="skView" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>`;
  if(v==='tax')return head('مرکز شایستگی و مهارت','هر مهارت شناسه استاندارد، دسته، سطح تسلط و مرجع تأیید دارد.',seg)+`<div class="grid g2"><div class="card pad0"><div class="tbl-wrap"><table class="tbl dense"><thead><tr><th>شناسه</th><th>مهارت</th><th>دسته</th><th>نقش‌های مرتبط</th></tr></thead><tbody>${SKILLS.map(s=>`<tr><td class="mono">${s.id}</td><td><b>${s.fa}</b></td><td>${chip(s.cat)}</td><td class="num">${fa(VR().filter(r=>r.skills[s.id]).length)}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="card"><h3>پنج سطح تسلط</h3><div class="list" style="margin-top:6px">${[1,2,3,4,5].map(i=>`<div>${dots(i)}<div><b>${fa(i)} · ${SKILL_LEVELS[i]}</b><div class="small muted">${SKILL_LEVEL_DESC[i]}</div></div></div>`).join('')}</div></div></div>`;
  if(v==='role'){const rs=VR().filter(r=>!UI.skFam||r.fam===UI.skFam),used=SKILLS.filter(s=>rs.some(r=>r.skills[s.id]));const col=['','var(--border-soft)','var(--violet-bg)','var(--violet-bg)','var(--gold-bg)','var(--gold-bg)'];
   return head('مرکز شایستگی و مهارت','سطح موردنیاز هر مهارت در سطح مرجع نقش.',seg)+`<div class="row"><select class="inp" id="skFam" style="max-width:240px" data-c="skFam" aria-label="خانواده"><option value="">همه خانواده‌ها</option>${VF().map(f=>opt(f.id,f.fa,UI.skFam)).join('')}</select></div>
   <div class="card pad0"><div class="tbl-wrap"><table class="tbl dense heat"><thead><tr><th>نقش</th>${used.map(s=>`<th title="${s.fa}" style="white-space:normal;min-width:74px;text-align:center">${s.fa}</th>`).join('')}</tr></thead><tbody>${rs.map(r=>`<tr><td style="text-align:start"><b>${esc(r.title)}</b></td>${used.map(s=>{const l=reqLvl(r,s.id,r.ref);return `<td>${l?`<span class="c" style="background:${col[l]}" title="${SKILL_LEVELS[l]}">${fa(l)}</span>`:'<span class="faint">·</span>'}</td>`}).join('')}</tr>`).join('')}</tbody></table></div></div>`}
  const p=curPerson();if(!p)return head('مرکز شایستگی و مهارت','',seg)+noPeople();const r=role(p.role),ed=can('skills',E)&&p.id!==me().person,now=Date.now();
  return head('مرکز شایستگی و مهارت',`شواهد ${esc(p.name)} در برابر الزامات «${esc(r.title)}» سطح ${fa(p.g)}`,seg+personPicker(p))+
  `<div class="card pad0"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>شایستگی</th><th>موردنیاز</th><th>شواهد فعلی</th><th>شکاف</th><th>روش</th><th>ارزیاب</th><th>تاریخ و اعتبار</th>${ed?'<th>ثبت شواهد</th>':''}</tr></thead><tbody>
  ${Object.keys(r.skills).map(s=>{const q=reqLvl(r,s,p.g),e=(S.evidence[p.id]||{})[s],l=e?e.lvl:0,gap=q-l,old=e&&now-e.at>=365*DAY;
    return `<tr><td><b>${skill(s).fa}</b></td><td>${dots(q)}</td><td>${dots(l,gap>0?'amber':'teal')}</td><td>${gap>0?chip(fa(gap)+' سطح','amber'):chip('برآورده','teal')}</td><td>${e?e.method:'—'}</td><td>${e?esc(e.by):'—'}</td><td>${e?fds(e.at):'—'} ${old?chip('نیازمند بازآزمایی','rose'):''}</td>${ed?`<td><select class="inp" id="ev_${s}" style="width:120px;height:30px" data-c="evidence" data-p="${p.id}" data-s="${s}" aria-label="سطح شواهد">${[1,2,3,4,5].map(i=>opt(i,fa(i)+' '+SKILL_LEVELS[i],l)).join('')}</select></td>`:''}</tr>`}).join('')}
  </tbody></table></div></div>${can('skills',E)&&p.id===me().person?'<p class="xs faint">ثبت شواهد برای خود فرد مجاز نیست؛ شواهد باید توسط ارزیاب مجاز ثبت شود.</p>':''}`}

/* ---------- career ---------- */
function destinations(p){const r=role(p.role),out=[];if(p.g<r.max)out.push({r,g:p.g+1,type:'عمودی (همین نقش)'});
  TRANSITIONS.filter(t=>t[0]===r.id).forEach(t=>{const d=role(t[1]);out.push({r:d,g:Math.max(d.min,Math.min(d.max,t[2]==='افقی'?p.g:p.g+1)),type:t[2]})});
  return out.map(o=>{const ks=Object.keys(o.r.skills),gaps=[];ks.forEach(s=>{const q=reqLvl(o.r,s,o.g),l=((S.evidence[p.id]||{})[s]||{}).lvl||0;if(l<q)gaps.push({s,q,l})});return {...o,ready:pct(ks.length-gaps.length,ks.length),gaps}})}
function vCareer(){const p=curPerson();if(!p)return head('ناوبر مسیر رشد','')+noPeople();const r=role(p.role),ds=destinations(p),own=p.id===me().person;
  return head(own?'مسیر رشد من':'ناوبر مسیر رشد',`${esc(p.name)} · ${esc(r.title)} · سطح ${fa(p.g)}`,personPicker(p))+
  `<div class="grid g12"><div class="card"><h4>${own?'نقش من':'نقش فعلی'}</h4><h2 style="margin-top:4px">${esc(r.title)}</h2><div class="row" style="margin:8px 0">${chip('سطح '+fa(p.g),'gold')}${chip(fam(r.fam).fa,'violet')}${chip(fa(p.tenure)+' ماه در سطح')}</div><p class="muted">${esc(r.purpose)}</p>
    <h4 style="margin-top:12px">نتایجی که از این نقش انتظار می‌رود</h4><ul class="clean" style="margin-top:6px">${r.outcomes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
   <div class="col" style="gap:12px"><div class="row between"><h3>مقصدهای قابل دسترس</h3><span class="xs faint">${fa(ds.length)} مسیر</span></div>
    ${ds.length?ds.map(d=>`<div class="dest"><div class="row nowrap"><div class="ring" style="--p:${d.ready}"><span class="num">${fa(d.ready)}٪</span></div><div class="grow"><b>${esc(d.r.title)}</b> · سطح ${fa(d.g)}<div class="row" style="margin-top:2px">${chip('مسیر '+d.type,'gold')}${chip(fam(d.r.fam).fa)}</div></div></div>
      ${d.gaps.length?`<div class="small"><span class="muted">شکاف‌ها:</span> ${d.gaps.map(x=>`<span class="chip amber">${skill(x.s).fa}: ${fa(x.l)} ← ${fa(x.q)}</span>`).join(' ')}</div>`:`<div class="small" style="color:var(--teal)">همه شایستگی‌های موردنیاز با شواهد فعلی پوشش داده شده است.</div>`}
      <div class="xs faint">تفاوت مسئولیت: ${esc(d.r.outcomes[0])}</div></div>`).join(''):empty('مسیر ثبت‌شده‌ای از این نقش وجود ندارد','مسیرهای جدید از طریق معماری مشاغل تعریف می‌شوند.')}
    ${own&&S.cases.some(c=>c.person===p.id)?S.cases.filter(c=>c.person===p.id).slice(0,1).map(c=>`<div class="card flat"><div class="row between"><b>پرونده ارتقای من</b>${c.decision?chip(OUT[c.decision.out][0],OUT[c.decision.out][1]):chip(CASE_ST[c.status][0],CASE_ST[c.status][1])}</div><p class="small muted" style="margin-top:4px">${esc(role(c.toRole).title)} سطح ${fa(c.toG)}${c.decision&&c.decision.note?' · '+esc(c.decision.note):''}</p></div>`).join(''):''}
    <div class="note">درصد آمادگی فقط پوشش شایستگی‌ها با شواهد معتبر را نشان می‌دهد. آمادگی به معنی وجود جای خالی یا تضمین ارتقا نیست.</div></div></div>`}

/* ---------- promotion ---------- */
function scopeCases(){const ids=scopePeople().map(p=>p.id);return S.cases.filter(c=>ids.includes(c.person))}
const CASE_ST={evidence:['جمع‌آوری شواهد','amber'],hrbp:['بازبینی HRBP','violet'],committee:['در انتظار کمیته','gold'],decided:['تصمیم‌گیری‌شده','teal']};
const OUT={approved:['تصویب','teal'],conditional:['تصویب مشروط','amber'],rejected:['عدم تصویب','rose']};
function vPromotion(){const cs=scopeCases();if(UI.caseId){const c=cs.find(x=>x.id===UI.caseId);if(c)return vCase(c)}
  const ed=can('promotion',E)&&scopePeople().some(p=>p.id!==me().person);
  return head('آمادگی و ارتقا','هر پرونده به نسخه معیارهای زمان تصمیم وابسته است و سه آزمون دارد.',ed?`<button class="btn pri" data-a="newCase">${ic('plus')} ثبت پیشنهاد ارتقا</button>`:'')+
  (cs.length?`<div class="card pad0"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>پرونده</th><th>فرد</th><th>از</th><th>به</th><th>شروط الزامی</th><th>وضعیت</th><th>نتیجه</th></tr></thead><tbody>${cs.map(c=>{const p=person(c.person),hg=c.gates.filter(g=>g.hard),ok=hg.filter(g=>g.ok).length;
    return `<tr class="click" data-a="openCase" data-id="${c.id}"><td class="mono">${c.id}</td><td><b>${esc(p.name)}</b></td><td>${esc(role(p.role).title)} · ${fa(p.g)}</td><td>${esc(role(c.toRole).title)} · ${fa(c.toG)}</td><td>${chip(fa(ok)+' از '+fa(hg.length),ok===hg.length?'teal':'rose')}</td><td>${chip(CASE_ST[c.status][0],CASE_ST[c.status][1])}</td><td>${c.decision?chip(OUT[c.decision.out][0],OUT[c.decision.out][1]):'—'}</td></tr>`}).join('')}</tbody></table></div></div>`
   :(scopePeople().length?empty('پرونده‌ای در دامنه دسترسی شما نیست'):noPeople()))}
function vCase(c){const p=person(c.person),r=role(p.role),t=role(c.toRole),ap=can('promotion',A),ed=can('promotion',E),hardFail=c.gates.filter(g=>g.hard&&!g.ok);
  const ks=Object.keys(t.skills),gaps=ks.map(s=>({s,q:reqLvl(t,s,c.toG),l:((S.evidence[p.id]||{})[s]||{}).lvl||0})).filter(x=>x.l<x.q),ready=pct(ks.length-gaps.length,ks.length);
  const steps=['evidence','hrbp','committee','decided'],si=steps.indexOf(c.status);
  const test=(n,ok,d)=>`<div class="card flat"><div class="row between"><b>${n}</b>${ok?chip('برآورده','teal'):chip('نیازمند بررسی','amber')}</div><p class="small muted" style="margin-top:4px">${d}</p></div>`;
  return `<div class="row"><button class="btn ghost" data-a="closeCase">${ic('back')} فهرست پرونده‌ها</button></div>
  <div class="card"><div class="row between"><div><span class="mono xs faint">${c.id} · گشایش ${fds(c.opened)}</span><h1>${esc(p.name)}</h1><p class="muted">${esc(r.title)} سطح ${fa(p.g)} ← <b style="color:var(--gold)">${esc(t.title)} سطح ${fa(c.toG)}</b></p></div>${c.decision?chip(OUT[c.decision.out][0],OUT[c.decision.out][1]):chip(CASE_ST[c.status][0],CASE_ST[c.status][1])}</div>
   <div class="flow" style="margin-top:12px">${steps.map((s,i)=>`<span class="${i<si||c.status==='decided'?'done':i===si?'now':''}">${CASE_ST[s][0]}</span>${i<3?'<em>‹</em>':''}`).join('')}</div></div>
  <div class="grid g3">${test('۱ · Role Eligibility',!hardFail.length,hardFail.length?`${fa(hardFail.length)} شرط الزامی نقش مقصد هنوز برآورده نشده است.`:'همه شروط الزامی نقش مقصد برآورده شده است.')}${test('۲ · Person Readiness',ready===100,`پوشش شایستگی‌های نقش مقصد با شواهد معتبر: ${fa(ready)}٪`)}${test('۳ · Business Justification',!!c.just,esc(c.just))}</div>
  <div class="grid g2"><div class="card"><div class="card-h"><h3>شروط احراز</h3><span class="xs faint">نسخه معیار: ${t.id} v${t.ver}</span></div>${c.gates.map(g=>`<div class="gate"><span class="${g.ok?'ok':'no'}">${g.ok?'✓':'✕'}</span><div class="grow">${esc(g.t)}</div>${g.hard?chip('Hard Gate',g.ok?'':'rose'):chip('ترجیحی')}</div>`).join('')}
     ${hardFail.length?`<div class="note rose" style="margin-top:10px">شرط الزامی برآورده نشده با میانگین‌گیری وزنی قابل جبران نیست؛ تصویب قطعی تا رفع آن ممکن نیست.</div>`:''}</div>
   <div class="card"><div class="card-h"><h3>شواهد شایستگی در برابر نقش مقصد</h3></div>${ks.map(s=>{const q=reqLvl(t,s,c.toG),e=(S.evidence[p.id]||{})[s];return `<div class="row between" style="padding:7px 0;border-bottom:1px solid var(--border-soft)"><div><b>${skill(s).fa}</b><div class="xs faint">${e?e.method+' · '+esc(e.by)+' · '+fds(e.at):'بدون شواهد ثبت‌شده'}</div></div><div class="row"><span class="xs faint">نیاز</span>${dots(q)}<span class="xs faint">فعلی</span>${dots(e?e.lvl:0,(e?e.lvl:0)>=q?'teal':'amber')}</div></div>`}).join('')}</div></div>
  <div class="grid g2"><div class="col" style="gap:16px"><div class="card"><h4>نظر مدیر مستقیم</h4><p style="margin-top:4px">${esc(c.mgr)||'<span class="faint">ثبت نشده</span>'}</p><h4 style="margin-top:12px">نظر HRBP</h4><p style="margin-top:4px">${esc(c.hrbp)||'<span class="faint">ثبت نشده</span>'}</p></div>
    ${S.policy.ai?aiBox('تحلیل آمادگی',{finding:hardFail.length?`${fa(hardFail.length)} شرط الزامی برآورده نشده و ${fa(gaps.length)} شکاف شایستگی وجود دارد.`:gaps.length?`شروط الزامی برآورده است؛ ${fa(gaps.length)} شکاف شایستگی باقی مانده است.`:'همه شروط الزامی و شایستگی‌های نقش مقصد با شواهد پوشش داده شده است.',evidence:'شواهد ثبت‌شده در Evidence Store و وضعیت شروط همین پرونده.',rule:'ارتقا سه آزمون مستقل دارد و Hard Gate قابل جبران نیست.',unc:'اعتبار شواهد قدیمی‌تر از ۱۲ ماه بازآزمایی نشده است.',alt:gaps.length?'تصویب مشروط همراه با برنامه توسعه زمان‌دار.':'',next:hardFail.length?'تکمیل شواهد شرط الزامی پیش از طرح در کمیته.':'طرح در کمیته با مستندات کامل.'}):''}</div>
   <div class="card"><div class="card-h"><h3>تصمیم</h3>${chip('AI مجاز به تصویب نیست','violet')}</div>
    ${c.decision?`<div class="note ${OUT[c.decision.out][1]}"><b>${OUT[c.decision.out][0]}</b> · ${esc(c.decision.by)} · ${fd(c.decision.at)}<br>${esc(c.decision.note||'')}</div>`
     :c.status==='committee'?(ap?`<label class="f" for="decNote">شرح تصمیم، شروط یا دلایل<textarea class="inp" id="decNote" placeholder="مثلاً تاریخ اثر، شروط تصویب یا دلایل عدم تصویب"></textarea></label><div class="row" style="margin-top:10px"><button class="btn teal" data-a="decide" data-id="${c.id}" data-o="approved" ${hardFail.length&&S.policy.strictGates?'disabled title="شرط الزامی برآورده نشده"':''}>تصویب</button><button class="btn" data-a="decide" data-id="${c.id}" data-o="conditional">تصویب مشروط</button><button class="btn rose" data-a="decide" data-id="${c.id}" data-o="rejected">عدم تصویب</button></div>`:`<p class="muted">پرونده در انتظار تصمیم کمیته ارتقا است. نقش شما مجوز ثبت تصمیم ندارد.</p>`)
     :(ed?`<p class="muted small">مرحله فعلی: ${CASE_ST[c.status][0]}</p><label class="f" for="stepNote" style="margin-top:8px">${c.status==='evidence'?'نظر مدیر (اختیاری)':'نظر HRBP'}<textarea class="inp" id="stepNote"></textarea></label><div class="row" style="margin-top:10px"><button class="btn pri" data-a="caseNext" data-id="${c.id}">${c.status==='evidence'?'ارسال به بازبینی HRBP':'ارسال به کمیته'}</button></div>`:`<p class="muted">پرونده در مرحله «${CASE_ST[c.status][0]}» است.</p>`)}
   </div></div>`}

/* ---------- development ---------- */
const IDP_ST={todo:['برنامه‌ریزی‌شده',''],doing:['در جریان','violet'],done:['انجام‌شده','teal']};
function vDevelopment(){const p=curPerson();if(!p)return head('هوش توسعه','')+noPeople();const ed=can('development',E),items=S.idp.filter(d=>d.person===p.id),r=role(p.role);
  const gaps=Object.keys(r.skills).map(s=>({s,q:reqLvl(r,s,p.g),l:((S.evidence[p.id]||{})[s]||{}).lvl||0})).filter(x=>x.l<x.q),done=items.filter(d=>d.status==='done').length;
  return head('برنامه توسعه فردی (IDP)',`${esc(p.name)} · ${esc(r.title)} · هر اقدام مالک، زمان، معیار خروجی و شواهد اثربخشی دارد.`,personPicker(p)+(ed?`<button class="btn pri" data-a="newIdp" data-p="${p.id}">${ic('plus')} اقدام توسعه</button>`:''))+
  `<div class="grid g3"><div class="card kpi"><span class="l">اقدام‌های ثبت‌شده</span><span class="v">${fa(items.length)}</span></div><div class="card kpi"><span class="l">انجام‌شده</span><span class="v">${fa(done)}</span>${bar(pct(done,items.length),'')}</div><div class="card kpi"><span class="l">شکاف باز در نقش فعلی</span><span class="v">${fa(gaps.length)}</span><span class="xs faint">${gaps.map(x=>skill(x.s).fa).join('، ')||'بدون شکاف'}</span></div></div>
  ${items.length?`<div class="card pad0"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>اقدام</th><th>نوع</th><th>شایستگی هدف</th><th>مالک</th><th>موعد</th><th>معیار خروجی</th><th>وضعیت</th></tr></thead><tbody>${items.map(d=>`<tr><td><b>${esc(d.title)}</b></td><td>${chip(esc(d.type))}</td><td>${skill(d.skill)?skill(d.skill).fa:'—'}</td><td>${esc(d.owner)}</td><td>${esc(d.due)}</td><td class="small">${esc(d.out)}</td><td>${ed?`<select class="inp" id="idp_${d.id}" style="width:150px;height:30px" data-c="idpSt" data-id="${d.id}" aria-label="وضعیت">${Object.keys(IDP_ST).map(k=>opt(k,IDP_ST[k][0],d.status)).join('')}</select>`:chip(IDP_ST[d.status][0],IDP_ST[d.status][1])}</td></tr>`).join('')}</tbody></table></div></div>`:empty('هنوز اقدام توسعه‌ای ثبت نشده است',ed?'با دکمه «اقدام توسعه» اولین مورد را بر اساس شکاف‌ها ثبت کنید.':'')}
  <div class="note teal">مرجع برگزاری آموزش و تأیید نتایج Vega است. آلتایر شکاف و اقدام را نگه می‌دارد و پس از تأیید Vega، شواهد را به‌روز می‌کند.</div>`}

/* ---------- analytics ---------- */
function vAnalytics(){const k=metrics(),mxh=Math.max(...VF().map(f=>VR().filter(r=>r.fam===f.id).reduce((t,r)=>t+r.hc,0)));
  const gapBy=VF().map(f=>{let q=0,g=0;S.people.filter(p=>role(p.role).fam===f.id).forEach(p=>{const r=role(p.role);Object.keys(r.skills).forEach(s=>{q++;if((((S.evidence[p.id]||{})[s]||{}).lvl||0)<reqLvl(r,s,p.g))g++})});return {f,q,g}}).filter(x=>x.q);
  const trk={};VR().forEach(r=>trk[r.track]=(trk[r.track]||0)+1);
  return head('تحلیل نیروی کار و کیفیت معماری','شاخص‌ها از داده جاری سامانه محاسبه می‌شوند.')+
  `<div class="grid g4">${[['نقش‌ها',k.total],['خانواده‌های شغلی',VF().length],['پست‌های تعریف‌شده',VR().reduce((t,r)=>t+r.pos,0)],['نفرات',VR().reduce((t,r)=>t+r.hc,0)]].map(x=>`<div class="card kpi"><span class="l">${x[0]}</span><span class="v">${fa(x[1])}</span></div>`).join('')}</div>
  <div class="grid g2"><div class="card"><div class="card-h"><h3>نفرات به تفکیک خانواده شغلی</h3></div>${VF().map(f=>{const h=VR().filter(r=>r.fam===f.id).reduce((t,r)=>t+r.hc,0);return `<div class="hb"><span>${f.fa}</span>${bar(pct(h,mxh),'violet')}<span class="num">${fa(h)}</span></div>`}).join('')}</div>
   <div class="card"><div class="card-h"><h3>نرخ شکاف شایستگی به تفکیک خانواده</h3><span class="xs faint">بر اساس افراد نمونه</span></div>${gapBy.map(x=>`<div class="hb"><span>${x.f.fa}</span>${bar(pct(x.g,x.q),'amber')}<span class="num">${fa(pct(x.g,x.q))}٪</span></div>`).join('')}</div></div>
  <div class="grid g3"><div class="card"><h3>پست خالی به تفکیک نقش</h3><div class="list" style="margin-top:4px">${VR().filter(r=>r.pos>r.hc).sort((a,b)=>(b.pos-b.hc)-(a.pos-a.hc)).slice(0,6).map(r=>`<div><span class="grow">${esc(r.title)}</span>${chip(fa(r.pos-r.hc)+' خالی','amber')}</div>`).join('')}</div></div>
   <div class="card"><h3>سازگاری سطح‌بندی</h3><div class="list" style="margin-top:4px">${k.mis.map(r=>`<div><span class="grow">${esc(r.title)}</span><span class="xs faint">مرجع ${fa(r.ref)} · ارزیابی ${fa(evalGrade(r))}</span></div>`).join('')||'<div class="muted">همه نقش‌ها سازگارند</div>'}</div></div>
   <div class="card"><h3>ترکیب مسیرهای شغلی</h3>${Object.keys(trk).map(t=>`<div class="hb" style="grid-template-columns:90px minmax(0,1fr) 44px"><span>${t}</span>${bar(pct(trk[t],k.total),'gold')}<span class="num">${fa(trk[t])}</span></div>`).join('')}<p class="xs faint" style="margin-top:8px">تمرکز زیاد بر مسیر مدیریتی نشانه ریسک تورم گرید است.</p></div></div>`}

/* ---------- governance ---------- */
function impact(id){const r=role(id);return `${fa(r.pos)} پست، ${fa(r.hc)} نفر، ${fa(TRANSITIONS.filter(t=>t[0]===id||t[1]===id).length)} مسیر شغلی و ${fa(S.cases.filter(c=>c.toRole===id&&c.status!=='decided').length)} پرونده باز`}
function vGovernance(){const ap=can('governance',A),full=ap||can('admin'),tabs=(scp().roles==='none'?[]:[['queue','صف تأیید'],['cr','درخواست‌های تغییر']]).concat(full?[['audit','Audit Trail'],['ai','AI Activity Log']]:[]);if(!tabs.some(x=>x[0]===UI.govTab))UI.govTab=tabs.length?tabs[0][0]:'';const t=UI.govTab;let body='';
  if(t==='queue'){const q=VR().filter(r=>['Review','Calibration','Approved','Returned'].includes(r.status));
   body=q.length?`<div class="card pad0"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>شناسنامه</th><th>نسخه</th><th>وضعیت</th><th>گام بعد</th><th>اقدام</th></tr></thead><tbody>${q.map(r=>`<tr><td><b>${esc(r.title)}</b><div class="mono xs faint">${r.id}</div></td><td class="mono">v${r.ver}</td><td>${stChip(r.status)}</td><td class="small muted">${{Review:'بازبینی HRBP / معماری مشاغل',Calibration:'کالیبراسیون C&B',Approved:'انتشار توسط معماری مشاغل',Returned:'اصلاح توسط مالک محتوا'}[r.status]}</td><td><div class="row">${wfButtons(r).replace(/class="btn /g,'class="btn sm ')||'<span class="xs faint">خارج از اختیار نقش شما</span>'}</div></td></tr>`).join('')}</tbody></table></div></div>`:empty('صف تأیید خالی است')}
  if(t==='cr')body=`<div class="row">${can('governance',E)?`<button class="btn pri" data-a="newCr">${ic('plus')} درخواست تغییر</button>`:''}</div><div class="col" style="gap:12px">${visCrs().map(c=>`<div class="card"><div class="row between"><div><span class="mono xs faint">${c.id} · ${esc(c.type)}</span><h3>${esc(c.title)}</h3></div>${c.status==='open'?chip('باز','amber'):c.status==='approved'?chip('تأییدشده','teal'):chip('رد شده','rose')}</div><p class="small muted" style="margin-top:4px">${esc(c.reason)}</p><div class="note violet" style="margin-top:8px"><b>Impact Analysis:</b> تغییر در «${esc(role(c.role).title)}» بر ${impact(c.role)} اثر دارد.</div><div class="row between" style="margin-top:8px"><span class="xs faint">${esc(c.by)} · ${fd(c.at)}</span>${c.status==='open'&&ap?`<div class="row"><button class="btn sm teal" data-a="crDecide" data-id="${c.id}" data-o="approved">تأیید</button><button class="btn sm rose" data-a="crDecide" data-id="${c.id}" data-o="rejected">رد</button></div>`:''}</div></div>`).join('')||empty('درخواست تغییری در دامنه شما ثبت نشده است')}</div>`;
  if(t==='audit'){const q=UI.auditQ.trim(),rows=S.audit.filter(a=>!q||(a.user+a.action+a.target+a.detail).includes(q));
   body=`<div class="row"><input class="inp" id="auditQ" style="max-width:320px" placeholder="فیلتر کاربر، اقدام یا شناسه" value="${esc(UI.auditQ)}" data-c="auditQ" aria-label="فیلتر"></div><div class="card pad0"><div class="tbl-wrap"><table class="tbl dense"><thead><tr><th>زمان</th><th>چه کسی</th><th>نقش دسترسی</th><th>چه کاری</th><th>روی چه چیزی</th><th>جزئیات</th></tr></thead><tbody>${rows.slice(0,80).map(a=>`<tr><td>${fd(a.t)}</td><td>${esc(a.user)}</td><td>${PERSONAS[a.persona]?chip(PERSONAS[a.persona].fa):'—'}</td><td><b>${esc(a.action)}</b></td><td class="mono">${esc(a.target)}</td><td class="small muted">${esc(a.detail)}</td></tr>`).join('')||`<tr><td colspan="6">${empty('رکوردی پیدا نشد')}</td></tr>`}</tbody></table></div></div>`}
  if(t==='ai')body=S.aiLog.length?`<div class="card pad0"><div class="tbl-wrap"><table class="tbl dense"><thead><tr><th>زمان</th><th>کاربر</th><th>نوع</th><th>موضوع</th><th>نتیجه انسانی</th></tr></thead><tbody>${S.aiLog.slice(0,60).map(a=>`<tr><td>${fd(a.t)}</td><td>${esc(a.user)}</td><td>${esc(a.kind)}</td><td>${esc(a.subj)}</td><td>${esc(a.res)}</td></tr>`).join('')}</tbody></table></div></div>`:empty('هنوز فعالیتی از AI ثبت نشده است','پذیرش یا رد پیشنهادها و پرسش‌های دستیار اینجا ثبت می‌شود.');
  return head('مرکز حاکمیت','چه کسی، چه چیزی را، چرا، چه زمانی و با چه مجوزی تغییر داد.')+`<div class="tabs">${tabs.map(x=>`<button class="${t===x[0]?'on':''}" data-a="govTab" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>${body}`}

/* ---------- copilot ---------- */
function answer(q){const k=metrics(),u=me();const src=a=>`<div class="xs faint" style="margin-top:6px">منابع: ${a}</div>`;
  const wide=['all','domain'].includes(scp().roles);if(/مشابه|تکرار|ادغام|بازبینی|قدیمی|تازگی|گرید|کالیبر/.test(q)&&!wide)return 'این پرسش به نمای معماری سازمان نیاز دارد و خارج از دامنه دسترسی نقش شماست. می‌توانم درباره نقش، شکاف مهارت و مسیر رشد خودتان پاسخ بدهم.';
  if(/مسیر|رشد|مقصد/.test(q)){const p=curPerson();if(!p)return 'دامنه داده نقش شما شامل اطلاعات فردی نیست.';const ds=destinations(p);return `<b>مسیرهای قابل دسترس ${esc(p.name)}:</b><ul class="clean" style="margin-top:6px">${ds.map(d=>`<li>${esc(d.r.title)} سطح ${fa(d.g)} (${d.type}) · پوشش شایستگی ${fa(d.ready)}٪</li>`).join('')||'<li>مسیری ثبت نشده است</li>'}</ul><p class="small muted" style="margin-top:6px">آمادگی به معنی تضمین ارتقا نیست.</p>${src('CareerTransition و EmployeeEvidence')}`}
  if(/مشابه|تکرار|ادغام/.test(q)){const pairs=[];VR().forEach((a,i)=>VR().slice(i+1).forEach(b=>{const A1=Object.keys(a.skills),B1=Object.keys(b.skills),inter=A1.filter(x=>B1.includes(x)).length,j=inter/(A1.length+B1.length-inter);pairs.push([a,b,j])}));pairs.sort((x,y)=>y[2]-x[2]);
   return `<b>نزدیک‌ترین نقش‌ها بر اساس Role DNA (هم‌پوشانی شایستگی):</b><ul class="clean" style="margin-top:6px">${pairs.slice(0,3).map(p=>`<li>${esc(p[0].title)} و ${esc(p[1].title)}: ${fa(Math.round(p[2]*100))}٪</li>`).join('')}</ul><p class="small muted" style="margin-top:6px">شباهت شایستگی به‌تنهایی دلیل ادغام نیست؛ مأموریت و اختیار باید مقایسه شود.</p>${src('RoleSkillRequirement نسخه‌های جاری')}`}
  if(/بازبینی|قدیمی|تازگی/.test(q))return `<b>${fa(k.stale.length)} شناسنامه از مهلت بازبینی ۱۲ماهه گذشته است:</b><ul class="clean" style="margin-top:6px">${k.stale.map(r=>`<li>${esc(r.title)} (آخرین بازبینی ${fds(r.reviewed)})</li>`).join('')||'<li>موردی نیست</li>'}</ul>${src('Version Store، تاریخ آخرین بازبینی')}`;
  if(/ارتقا|پرونده/.test(q)){if(!can('promotion'))return 'نقش دسترسی شما مجوز مشاهده پرونده‌های ارتقا را ندارد؛ بنابراین نمی‌توانم درباره آن‌ها پاسخ بدهم.';const cs=scopeCases().filter(c=>c.status!=='decided');
   return `<b>${fa(cs.length)} پرونده باز در دامنه دسترسی شما:</b><ul class="clean" style="margin-top:6px">${cs.map(c=>{const hf=c.gates.filter(g=>g.hard&&!g.ok).length;return `<li>${c.id} · ${esc(person(c.person).name)}: ${CASE_ST[c.status][0]}${hf?`، ${fa(hf)} شرط الزامی برآورده نشده`:''}</li>`}).join('')||'<li>پرونده بازی نیست</li>'}</ul><p class="small muted" style="margin-top:6px">تصمیم نهایی با مرجع اختیار مصوب است؛ من فقط وضعیت را گزارش می‌کنم.</p>${src('PromotionCase و وضعیت Hard Gateها')}`}
  if(/شکاف|مهارت|شایستگی/.test(q)){const p=curPerson();if(!p)return 'دامنه داده نقش شما شامل شواهد فردی نیست.';const r=role(p.role),g=Object.keys(r.skills).map(s=>({s,q:reqLvl(r,s,p.g),l:((S.evidence[p.id]||{})[s]||{}).lvl||0})).filter(x=>x.l<x.q);
   return `<b>شکاف‌های ${esc(p.name)} در نقش «${esc(r.title)}» سطح ${fa(p.g)}:</b><ul class="clean" style="margin-top:6px">${g.map(x=>`<li>${skill(x.s).fa}: فعلی ${SKILL_LEVELS[x.l]}، موردنیاز ${SKILL_LEVELS[x.q]}</li>`).join('')||'<li>شکافی ثبت نشده است</li>'}</ul>${src('EmployeeEvidence و RoleSkillRequirement')}`}
  if(/گرید|سطح|کالیبر/.test(q))return `<b>${fa(k.mis.length)} نقش بین سطح مرجع و نتیجه ارزش‌گذاری اختلاف دارد:</b><ul class="clean" style="margin-top:6px">${k.mis.map(r=>`<li>${esc(r.title)}: مرجع ${fa(r.ref)}، ارزیابی ${fa(evalGrade(r))}</li>`).join('')||'<li>موردی نیست</li>'}</ul><p class="small muted" style="margin-top:6px">تغییر گرید فقط با تصمیم کمیته کالیبراسیون انجام می‌شود.</p>${src('JobEvaluation با وزن‌های جاری')}`;
  return wide?`می‌توانم درباره این موضوع‌ها با استناد به داده سامانه پاسخ بدهم: <b>نقش‌های مشابه</b>، <b>شناسنامه‌های نیازمند بازبینی</b>، <b>پرونده‌های ارتقا</b>، <b>شکاف مهارت</b>، <b>مسیر رشد</b> و <b>ناسازگاری سطح</b>.`:`می‌توانم درباره <b>شکاف مهارت</b> و <b>مسیر رشد</b> در دامنه دسترسی شما پاسخ بدهم.`}
function vCopilot(){const wide=['all','domain'].includes(scp().roles),sug=(wide?['کدام نقش‌ها مشابه‌اند؟','کدام شناسنامه‌ها نیازمند بازبینی‌اند؟','ناسازگاری سطح‌بندی']:[]).concat(can('promotion')?['وضعیت پرونده‌های ارتقا']:[],scp().people!=='none'?['شکاف مهارت','مسیر رشد']:[]);
  return head('فضای کار Altair AI','پاسخ‌ها فقط از داده‌ای ساخته می‌شود که نقش شما مجوز دیدنش را دارد.',chip('دستیار نمایشی قاعده‌محور؛ به مدل زبانی متصل نیست','amber'))+
  `<div class="card"><div class="chat">${UI.chat.length?UI.chat.map(m=>`<div class="msg ${m.u?'u':'a'}">${m.u?esc(m.t):m.t}</div>`).join(''):empty('پرسش خود را بنویسید یا یکی از نمونه‌ها را انتخاب کنید','هر پاسخ همراه منبع است و هیچ اقدام حساسی بدون تأیید انسان اجرا نمی‌شود.')}</div>
   <div class="row" style="margin-top:14px">${sug.map(s=>`<button class="btn sm" data-a="ask" data-q="${esc(s)}">${s}</button>`).join('')}</div>
   <form id="chatf" class="row nowrap" style="margin-top:10px"><input class="inp grow" id="chatQ" placeholder="مثلاً: شکاف مهارت من چیست؟" aria-label="پرسش"><button class="btn pri" type="submit">ارسال</button></form></div>
  <div class="note violet">زنجیره تصمیم‌یار: درخواست ← هویت و مجوز ← Orchestrator ← قواعد و دانش مصوب ← اعتبارسنجی شواهد ← تأیید انسانی ← اقدام مجاز ← ثبت در Audit.</div>`}

/* ---------- admin ---------- */
function vAdmin(){const t=UI.admTab,ed=can('admin',E),tabs=[['users','کاربران'],['access','نقش‌ها و ماتریس دسترسی'],['policy','سیاست‌ها'],['integ','اتصال‌ها'],['system','سامانه']];let body='';
  if(t==='users')body=`<div class="row between"><span class="muted small">${fa(S.users.length)} کاربر · ${fa(S.users.filter(u=>u.active).length)} فعال</span>${ed?`<button class="btn pri" data-a="userNew">${ic('plus')} کاربر جدید</button>`:''}</div>
   <div class="card pad0"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>کاربر</th><th>نام کاربری</th><th>واحد</th><th>نقش دسترسی</th><th>دامنه داده</th><th>وضعیت</th>${ed?'<th>اقدام</th>':''}</tr></thead><tbody>${S.users.map(u=>`<tr><td><div class="row nowrap"><span class="avatar">${initials(u.name)}</span><b>${esc(u.name)}</b></div></td><td class="mono">${esc(u.username)}</td><td>${esc(u.unit||'—')}</td><td>${chip(PERSONAS[u.persona].fa,'gold')}</td><td class="small muted">${SCOPE_LABEL[S.scopes[u.persona].people]} · ${RSCOPE_LABEL[S.scopes[u.persona].roles]}</td><td>${u.active?chip('فعال','teal'):chip('غیرفعال','rose')}</td>${ed?`<td><div class="row"><button class="btn sm" data-a="userEdit" data-id="${u.id}">ویرایش</button><button class="btn sm ${u.active?'rose':'teal'}" data-a="userToggle" data-id="${u.id}">${u.active?'غیرفعال‌سازی':'فعال‌سازی'}</button></div></td>`:''}</tr>`).join('')}</tbody></table></div></div>`;
  if(t==='access')body=`<div class="note">کنترل دسترسی سه‌لایه: (۱) سطح مجوز هر نقش در هر ماژول، (۲) «دامنه افراد» که مشخص می‌کند شواهد و پرونده چه کسانی دیده شود، (۳) «دامنه نقش‌ها» که مشخص می‌کند کدام شغل‌ها و شناسنامه‌ها دیده شود. تغییرها بلافاصله اعمال و در Audit ثبت می‌شوند.</div>
   <div class="card pad0"><div class="tbl-wrap"><table class="tbl dense"><thead><tr><th>نقش دسترسی</th><th>دامنه افراد</th><th>دامنه نقش‌ها</th>${MODULES.map(m=>`<th style="white-space:normal;min-width:96px">${m.fa}</th>`).join('')}</tr></thead><tbody>${Object.keys(PERSONAS).map(p=>`<tr><td><b>${PERSONAS[p].fa}</b><div class="xs faint mono">${PERSONAS[p].en}</div></td>${[['people',SCOPE_LABEL],['roles',RSCOPE_LABEL]].map(z=>`<td>${ed&&p!=='sysadmin'?`<select class="inp" id="sc_${p}_${z[0]}" style="height:28px;padding:0 6px;font-size:12px;min-width:150px" data-c="scope" data-p="${p}" data-k="${z[0]}" aria-label="دامنه">${Object.keys(z[1]).map(k=>opt(k,z[1][k],S.scopes[p][z[0]])).join('')}</select>`:`<span class="small muted">${z[1][S.scopes[p][z[0]]]}</span>`}</td>`).join('')}${MODULES.map(m=>{const l=S.perms[p][m.k],lock=p==='sysadmin'&&m.k==='admin';return `<td>${ed&&!lock?`<select class="inp" id="pm_${p}_${m.k}" style="height:28px;padding:0 6px;font-size:12px;min-width:92px" data-c="perm" data-p="${p}" data-m="${m.k}" aria-label="${PERSONAS[p].fa} - ${m.fa}">${PERM_LABEL.map((x,i)=>opt(i,x,l)).join('')}</select>`:chip(PERM_LABEL[l],['','','violet','gold'][l])}</td>`}).join('')}</tr>`).join('')}</tbody></table></div></div>
   ${ed?`<div class="row"><button class="btn" data-a="permReset">بازگشت به ماتریس پیش‌فرض سند</button></div>`:''}<p class="xs faint">مدیر سامانه به‌صورت پیش‌فرض به داده محرمانه (شواهد فردی و پرونده ارتقا) دسترسی ندارد؛ حتی با باز کردن ماژول، دامنه داده او خالی می‌ماند.</p>`;
  if(t==='policy'){const sum=S.weights.reduce((a,b)=>a+b,0);
   body=`<div class="grid g2"><div class="card"><div class="card-h"><h3>وزن عوامل ارزش‌گذاری</h3>${chip('جمع: '+fa(sum)+'٪',sum===100?'teal':'rose')}</div>${FACTORS.map((f,i)=>`<div class="row between" style="padding:6px 0"><label for="w${i}">${f.fa} <span class="xs faint mono">${f.k}</span></label><input class="inp num" id="w${i}" type="number" min="0" max="100" style="width:90px" value="${S.weights[i]}" ${ed?'':'disabled'}></div>`).join('')}${ed?`<div class="row" style="margin-top:10px"><button class="btn pri" data-a="weightsSave">ثبت وزن‌ها</button></div>`:''}<p class="xs faint" style="margin-top:8px">وزن‌ها پیشنهادی‌اند و باید به تصویب مرجع ذی‌صلاح سازمان برسند.</p></div>
    <div class="card"><h3>کنترل‌های تصمیم و AI</h3><div class="list" style="margin-top:6px">
     <div><div class="grow"><b>پیشنهادها و تحلیل‌های AI</b><div class="small muted">نمایش پیشنهاد بازنویسی و تحلیل آمادگی در گردش‌کارها</div></div><button class="sw ${S.policy.ai?'on':''}" data-a="policy" data-k="ai" ${ed?'':'disabled'} aria-label="AI" aria-pressed="${S.policy.ai}"></button></div>
     <div><div class="grow"><b>سخت‌گیری Hard Gate</b><div class="small muted">جلوگیری از تصویب قطعی تا رفع همه شروط الزامی</div></div><button class="sw ${S.policy.strictGates?'on':''}" data-a="policy" data-k="strictGates" ${ed?'':'disabled'} aria-label="Hard Gate" aria-pressed="${S.policy.strictGates}"></button></div>
     <div><div class="grow"><b>نمایش Confidence مدل</b><div class="small muted">تا انجام آزمون کالیبراسیون مدل، غیرفعال می‌ماند</div></div><button class="sw" disabled aria-label="Confidence"></button></div>
     <div><div class="grow"><b>تأیید انسانی برای اقدام حساس</b><div class="small muted">تغییر گرید و تصویب ارتقا توسط AI ممکن نیست؛ این کنترل قابل خاموش‌کردن نیست</div></div><button class="sw on" disabled aria-label="Human approval"></button></div></div></div></div>`}
  if(t==='integ')body=`<div class="note amber">این نسخه نمایشی به هیچ سامانه‌ای متصل نیست. کارت‌ها قرارداد مالکیت داده (System of Record) و رویداد هر اتصال را مطابق سند نشان می‌دهند.</div><div class="grid g3">${INTEGRATIONS.map(i=>`<div class="card"><div class="row between"><h3 class="mono">${i.k}</h3>${chip('پیکربندی نشده')}</div><p class="small muted" style="margin-top:4px">${i.fa}</p><p class="xs faint mono" style="margin-top:8px">${i.ev}</p></div>`).join('')}</div>`;
  if(t==='system')body=`<div class="grid g2"><div class="card"><h3>داده نمایشی</h3><p class="small muted" style="margin-top:4px">همه تغییرها (کاربران، مجوزها، وضعیت شناسنامه‌ها، پرونده‌ها) فقط در مرورگر همین دستگاه نگه‌داری می‌شود.</p>${ed?`<div class="row" style="margin-top:12px"><button class="btn rose" data-a="resetAsk">بازنشانی کامل داده نمونه</button></div>`:''}</div>
    <div class="card"><h3>وضعیت</h3><div class="col gap4 small" style="margin-top:6px"><div class="row between"><span class="muted">رکوردهای Audit</span><span class="num">${fa(S.audit.length)}</span></div><div class="row between"><span class="muted">فعالیت‌های AI</span><span class="num">${fa(S.aiLog.length)}</span></div><div class="row between"><span class="muted">نسخه مدل داده</span><span class="mono">v${S.v}</span></div></div></div></div>`;
  return head('مدیریت سامانه',ed?'کاربران، نقش‌ها، مجوزها و سیاست‌ها':'نمای فقط‌خواندنی؛ تغییر تنظیمات با مدیر سامانه است.')+`<div class="tabs">${tabs.map(x=>`<button class="${t===x[0]?'on':''}" data-a="admTab" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>${body}`}

/* ---------- modals ---------- */
function vModal(){const m=UI.modal,x=`<button class="btn icon ghost" data-a="closeModal" data-force="1" aria-label="بستن">${ic('x')}</button>`,foot=(a,l)=>`<div class="row" style="justify-content:flex-end"><button class="btn" data-a="closeModal" data-force="1">انصراف</button><button class="btn pri" data-a="${a}">${l}</button></div>`;
  if(m.k==='user'){const u=m.id?S.users.find(z=>z.id===m.id):{name:'',username:'',unit:'',persona:'employee',person:'',pass:''};
   return `<div class="row between"><h2>${m.id?'ویرایش کاربر':'کاربر جدید'}</h2>${x}</div><div class="grid g2"><label class="f" for="uName">نام و نام خانوادگی<input class="inp" id="uName" value="${esc(u.name)}"></label><label class="f" for="uUser">نام کاربری<input class="inp mono" id="uUser" value="${esc(u.username)}"></label><label class="f" for="uUnit">واحد<input class="inp" id="uUnit" value="${esc(u.unit||'')}"></label><label class="f" for="uPass">رمز عبور نمایشی<input class="inp mono" id="uPass" value="${esc(u.pass||DEMO_PASS)}"></label>
    <label class="f" for="uPersona">نقش دسترسی<select class="inp" id="uPersona">${Object.keys(PERSONAS).map(p=>opt(p,PERSONAS[p].fa,u.persona)).join('')}</select></label><label class="f" for="uPerson">پرونده پرسنلی متصل<select class="inp" id="uPerson"><option value="">— ندارد —</option>${S.people.map(p=>opt(p.id,p.name,u.person||'')).join('')}</select></label></div>
    <p class="xs faint">نقش‌های «کارمند» و «مدیر مستقیم» برای دیدن داده خود یا تیم به پرونده پرسنلی متصل نیاز دارند.</p>${foot('userSave','ذخیره')}`}
  if(m.k==='cr')return `<div class="row between"><h2>درخواست تغییر معماری</h2>${x}</div><label class="f" for="crTitle">عنوان تغییر<input class="inp" id="crTitle"></label><div class="grid g2"><label class="f" for="crRole">نقش هدف<select class="inp" id="crRole">${VR().map(r=>opt(r.id,r.title,'')).join('')}</select></label><label class="f" for="crType">نوع<select class="inp" id="crType">${['اصلاح شناسنامه','تغییر سطح','ادغام نقش','تفکیک نقش','نقش جدید'].map(t=>opt(t,t,'')).join('')}</select></label></div><label class="f" for="crReason">دلیل و پیامد مورد انتظار<textarea class="inp" id="crReason"></textarea></label>${foot('crSave','ثبت درخواست')}`;
  if(m.k==='idp'){const p=person(m.p),r=role(p.role);return `<div class="row between"><h2>اقدام توسعه برای ${esc(p.name)}</h2>${x}</div><label class="f" for="dTitle">عنوان اقدام<input class="inp" id="dTitle"></label><div class="grid g2"><label class="f" for="dSkill">شایستگی هدف<select class="inp" id="dSkill">${Object.keys(r.skills).map(s=>opt(s,skill(s).fa,'')).join('')}</select></label><label class="f" for="dType">نوع<select class="inp" id="dType">${['یادگیری ساختاریافته','مأموریت پروژه‌ای','منتورینگ','کوچینگ','تفویض اختیار کنترل‌شده'].map(t=>opt(t,t,'')).join('')}</select></label><label class="f" for="dOwner">مالک<input class="inp" id="dOwner" value="${esc(me().name)}"></label><label class="f" for="dDue">موعد<input class="inp" id="dDue" placeholder="پایان اسفند ۱۴۰۵"></label></div><label class="f" for="dOut">معیار خروجی و شواهد اثربخشی<textarea class="inp" id="dOut"></textarea></label>${foot('idpSave','ثبت اقدام')}`}
  if(m.k==='case'){const sp=scopePeople().filter(p=>p.id!==me().person&&p.g<role(p.role).max&&!S.cases.some(c=>c.person===p.id&&c.status!=='decided'));
   return `<div class="row between"><h2>ثبت پیشنهاد ارتقا</h2>${x}</div>${sp.length?`<label class="f" for="cPerson">فرد (ارتقا به سطح بعدی همان نقش)<select class="inp" id="cPerson">${sp.map(p=>opt(p.id,`${p.name} — ${role(p.role).title} سطح ${p.g} ← ${p.g+1}`,'')).join('')}</select></label><label class="f" for="cJust">توجیه کسب‌وکاری (Business Justification)<textarea class="inp" id="cJust"></textarea></label><label class="f" for="cMgr">نظر مدیر<textarea class="inp" id="cMgr"></textarea></label><div class="note">شروط الزامی از نسخه جاری معیارهای نقش مقصد ساخته می‌شود و شواهد عملکرد باید از Rigel تأیید شود.</div>${foot('caseSave','ثبت پرونده')}`:empty('فرد واجد شرایطی در دامنه شما نیست','افراد دارای پرونده باز یا در بالاترین سطح نقش قابل انتخاب نیستند.')}`}
  if(m.k==='reset')return `<div class="row between"><h2>بازنشانی داده نمونه</h2>${x}</div><p>همه تغییرهای این مرورگر (کاربران، مجوزها، پرونده‌ها و Audit) حذف و داده اولیه بازگردانده می‌شود. این کار قابل بازگشت نیست.</p><div class="row" style="justify-content:flex-end"><button class="btn" data-a="closeModal" data-force="1">انصراف</button><button class="btn rose" data-a="resetDo">بازنشانی</button></div>`;
  return ''}
const val=id=>{const e=document.getElementById(id);return e?e.value.trim():''};

/* ---------- actions ---------- */
function go(r){if(location.hash.slice(1)===r){UI.route=r;render()}else location.hash=r}
const ACT={
 demo(d){const u=S.users.find(x=>x.id===d.id);if(u)signIn(u)},
 logout(){log('خروج','—');S.session=null;UI.menu=false;UI.chat=[];save();render()},
 skin(){S.skin=S.skin==='dark'?'light':'dark';save();render()},
 menu(){UI.menu=!UI.menu;render()}, nav(){UI.nav=!UI.nav;render()},
 closeDrawer(){UI.drawer=null;render()}, closeModal(){UI.modal=null;render()},
 drawer(d){if(!seesRole(d.id))return toast('این نقش خارج از دامنه دسترسی شماست',1);UI.drawer=d.id;render()},
 archView(d){UI.archView=d.v;render()}, archFamPick(d){UI.archFam=UI.archFam===d.id?'':d.id;render()},
 zoom(d){const f=+d.d;if(!f)UI.gx={x:0,y:0,k:1};else{const k=Math.max(.5,Math.min(3,UI.gx.k*f));UI.gx.x=650-(650-UI.gx.x)*k/UI.gx.k;UI.gx.y=430-(430-UI.gx.y)*k/UI.gx.k;UI.gx.k=k}applyGx()},
 openProfile(d){if(!seesRole(d.id))return toast('این نقش خارج از دامنه دسترسی شماست',1);UI.drawer=null;UI.profId=d.id;UI.profTab='overview';go('profiles')}, closeProfile(){UI.profId=null;render()}, profTab(d){UI.profTab=d.v;render()},
 goto(d){if(d.k==='profile'){if(can('profiles'))ACT.openProfile(d);else{UI.drawer=d.id;render()}}else if(d.k==='eval'){if(can('evaluation')){UI.evalRole=d.id;go('evaluation')}else{UI.drawer=d.id;render()}}else if(d.k==='case'){UI.caseId=d.id;go('promotion')}else{UI.govTab='cr';go('governance')}},
 wf(d){const r=role(d.id),to=d.to,from=r.status;if(!seesRole(r.id)||!wfButtons(r).includes(`data-to="${to}"`))return toast('این اقدام در اختیار نقش شما نیست',1);
  if(to==='Draft'){r.ver++;r.sug={};r.history.push({ver:r.ver,at:Date.now(),by:me().name,note:'ایجاد نسخه جدید از نسخه منتشرشده'})}
  if(to==='Published'){r.reviewed=Date.now();const h=r.history[r.history.length-1];h.at=Date.now();h.note='انتشار نسخه رسمی';h.by=me().name}
  r.status=to;log({Review:'ارسال برای بازبینی',Calibration:'تأیید بازبینی',Approved:'تأیید کالیبراسیون',Published:'انتشار نسخه رسمی',Returned:'برگشت شناسنامه',Draft:'ایجاد نسخه جدید'}[to],r.id,`${STATUS[from][0]} ← ${STATUS[to][0]} · نسخه ${r.ver}`);toast(`«${r.title}»: ${STATUS[to][0]}`);render()},
 sug(d){const r=role(d.id),s=sugFor(r).find(x=>x.id===d.s);if(!can('profiles',E)||!seesRole(r.id))return;
  if(d.v==='acc'){if(!['Draft','Returned'].includes(r.status))return toast('نسخه جاری قابل ویرایش نیست',1);if(s.id==='s1')r.purpose=s.text;if(s.id==='s2')r.outcomes.push(s.text);if(s.id==='s3')r.rights.push(s.text)}
  r.sug[s.id]=d.v;S.aiLog.unshift({t:Date.now(),user:me().name,kind:'پیشنهاد شناسنامه',subj:`${r.id} · ${s.kind}`,res:d.v==='acc'?'پذیرفته شد':'رد شد'});log(d.v==='acc'?'پذیرش پیشنهاد AI':'رد پیشنهاد AI',r.id,s.kind);render()},
 evalPick(d){UI.evalRole=d.id;UI.evalDraft=null;render()}, evalReset(){UI.evalDraft=null;render()},
 evalSave(){if(!can('evaluation',E))return;const r=role(UI.evalDraft.id);if(!seesRole(r.id))return;r.f=[...UI.evalDraft.f];log('ثبت ارزیابی شغل',r.id,`امتیاز ${evalScore(r.f)} · سطح پیشنهادی ${evalGrade(r)}`);toast('ارزیابی ثبت شد');render()},
 skView(d){UI.skView=d.v;render()},
 openCase(d){UI.caseId=d.id;render()}, closeCase(){UI.caseId=null;render()},
 newCase(){UI.modal={k:'case'};render()},
 caseSave(){const p=person(val('cPerson')),j=val('cJust');if(!p||!can('promotion',E))return;if(!j)return toast('توجیه کسب‌وکاری الزامی است',1);const r=role(p.role),n='PC-1405-'+String(18+S.cases.length).padStart(3,'0'),k=Object.keys(r.skills)[0],need=reqLvl(r,k,p.g+1);
  S.cases.unshift({id:n,person:p.id,toRole:r.id,toG:p.g+1,status:'evidence',just:j,mgr:val('cMgr'),hrbp:'',decision:null,opened:Date.now(),gates:[{t:'حداقل ۱۸ ماه سابقه در سطح فعلی',ok:p.tenure>=18,hard:true},{t:`شایستگی اجباری «${skill(k).fa}» در سطح ${SKILL_LEVELS[need]}`,ok:(((S.evidence[p.id]||{})[k]||{}).lvl||0)>=need,hard:true},{t:'تأیید شواهد عملکرد دو دوره اخیر (منبع: Rigel)',ok:false,hard:true}]});
  log('ثبت پیشنهاد ارتقا',n,p.name);UI.modal=null;UI.caseId=n;toast('پرونده ثبت شد');render()},
 caseNext(d){const c=S.cases.find(x=>x.id===d.id);if(!c||!can('promotion',E))return;const note=val('stepNote');if(c.status==='evidence'){if(note)c.mgr=note;c.status='hrbp'}else if(c.status==='hrbp'){if(note)c.hrbp=note;c.status='committee'}log('پیشبرد پرونده ارتقا',c.id,CASE_ST[c.status][0]);toast('پرونده به مرحله بعد رفت');render()},
 decide(d){const c=S.cases.find(x=>x.id===d.id);if(!c||!can('promotion',A)||c.status!=='committee')return;if(d.o==='approved'&&S.policy.strictGates&&c.gates.some(g=>g.hard&&!g.ok))return toast('شرط الزامی برآورده نشده است',1);const note=val('decNote');if(d.o!=='approved'&&!note)return toast('برای تصویب مشروط یا عدم تصویب، ثبت شروط یا دلایل الزامی است',1);
  c.status='decided';c.decision={out:d.o,by:me().name,at:Date.now(),note};log('تصمیم کمیته: '+OUT[d.o][0],c.id,person(c.person).name);toast('تصمیم ثبت شد');render()},
 newIdp(d){UI.modal={k:'idp',p:d.p};render()},
 idpSave(){const t=val('dTitle'),o=val('dOut');if(!can('development',E))return;if(!t||!o)return toast('عنوان و معیار خروجی الزامی است',1);S.idp.push({id:'D'+Date.now(),person:UI.modal.p,skill:val('dSkill'),type:val('dType'),title:t,owner:val('dOwner')||me().name,due:val('dDue')||'—',out:o,status:'todo'});log('ثبت اقدام توسعه',person(UI.modal.p).name,t);UI.modal=null;toast('اقدام ثبت شد');render()},
 govTab(d){UI.govTab=d.v;render()}, newCr(){UI.modal={k:'cr'};render()},
 crSave(){const t=val('crTitle');if(!can('governance',E))return;if(!t)return toast('عنوان تغییر را وارد کنید',1);const n='CR-0'+(43+S.crs.filter(c=>+c.id.slice(3)>=43).length);S.crs.unshift({id:n,title:t,role:val('crRole'),type:val('crType'),reason:val('crReason'),status:'open',by:me().name,at:Date.now()});log('ثبت درخواست تغییر',n,val('crType'));UI.modal=null;toast('درخواست ثبت شد');render()},
 crDecide(d){const c=S.crs.find(x=>x.id===d.id);if(!c||!can('governance',A))return;c.status=d.o;log(d.o==='approved'?'تأیید درخواست تغییر':'رد درخواست تغییر',c.id,c.type);render()},
 ask(d){ask(d.q)},
 admTab(d){UI.admTab=d.v;render()},
 userNew(){UI.modal={k:'user',id:null};render()}, userEdit(d){UI.modal={k:'user',id:d.id};render()},
 userSave(){if(!can('admin',E))return;const name=val('uName'),un=val('uUser').toLowerCase(),pw=val('uPass');if(!name||!un||!pw)return toast('نام، نام کاربری و رمز الزامی است',1);if(S.users.some(u=>u.username===un&&u.id!==UI.modal.id))return toast('این نام کاربری قبلاً ثبت شده است',1);
  let u=UI.modal.id?S.users.find(x=>x.id===UI.modal.id):null;const pers=val('uPersona');
  if(u&&u.persona==='sysadmin'&&pers!=='sysadmin'&&S.users.filter(x=>x.persona==='sysadmin'&&x.active).length<2)return toast('دست‌کم یک مدیر سامانه فعال باید باقی بماند',1);
  if(!u){u={id:'U'+Date.now(),active:true};S.users.push(u)}Object.assign(u,{name,username:un,pass:pw,unit:val('uUnit'),persona:pers,person:val('uPerson')||null});log(UI.modal.id?'ویرایش کاربر':'ایجاد کاربر',un,PERSONAS[pers].fa);UI.modal=null;toast('کاربر ذخیره شد');render()},
 userToggle(d){if(!can('admin',E))return;const u=S.users.find(x=>x.id===d.id);if(u.id===S.session)return toast('نمی‌توانید حساب خودتان را غیرفعال کنید',1);if(u.active&&u.persona==='sysadmin'&&S.users.filter(x=>x.persona==='sysadmin'&&x.active).length<2)return toast('دست‌کم یک مدیر سامانه فعال باید باقی بماند',1);u.active=!u.active;log(u.active?'فعال‌سازی کاربر':'غیرفعال‌سازی کاربر',u.username);render()},
 permReset(){if(!can('admin',E))return;Object.keys(PERSONAS).forEach(p=>MK.forEach((k,i)=>S.perms[p][k]=DEFAULT_PERMS_ROWS[p][i]));Object.keys(PERSONAS).forEach(p=>S.scopes[p]={people:PERSONAS[p].scope,roles:PERSONAS[p].roles});log('بازنشانی ماتریس دسترسی','RBAC');toast('ماتریس پیش‌فرض بازگردانده شد');render()},
 weightsSave(){if(!can('admin',E))return;const w=FACTORS.map((_,i)=>Math.round(+val('w'+i)||0));if(w.reduce((a,b)=>a+b,0)!==100)return toast('جمع وزن‌ها باید ۱۰۰ باشد',1);S.weights=w;UI.evalDraft=null;log('تغییر وزن عوامل ارزش‌گذاری','Policy',w.join(' / '));toast('وزن‌ها ثبت شد');render()},
 policy(d){if(!can('admin',E))return;S.policy[d.k]=!S.policy[d.k];log('تغییر سیاست',d.k,S.policy[d.k]?'فعال':'غیرفعال');render()},
 resetAsk(){UI.modal={k:'reset'};render()},
 resetDo(){if(!can('admin',E))return;const sid=S.session;S=seed();S.session=S.users.some(u=>u.id===sid)?sid:null;UI.modal=null;UI.chat=[];UI.evalDraft=null;save();toast('داده نمونه بازنشانی شد');route()}
};
const CHG={
 archQ(v){UI.archQ=v;render()}, archFam(v){UI.archFam=v;render()}, profQ(v){UI.profQ=v;render()}, profFam(v){UI.profFam=v;render()}, profSt(v){UI.profSt=v;render()},
 evalRole(v){UI.evalRole=v;UI.evalDraft=null;render()}, evalF(v,d){UI.evalDraft.f[+d.i]=+v;render()},
 skFam(v){UI.skFam=v;render()}, person(v){UI.person=v;render()}, auditQ(v){UI.auditQ=v;render()},
 evidence(v,d){if(!can('skills',E))return;const p=person(d.p);S.evidence[p.id]=S.evidence[p.id]||{};S.evidence[p.id][d.s]={lvl:+v,method:'ارزیابی مدیر',at:Date.now(),by:me().name};log('ثبت شواهد شایستگی',p.name,`${skill(d.s).fa}: سطح ${v}`);toast('شواهد ثبت شد');render()},
 idpSt(v,d){if(!can('development',E))return;const x=S.idp.find(i=>i.id===d.id);x.status=v;log('به‌روزرسانی اقدام توسعه',x.title,IDP_ST[v][0]);render()},
 scope(v,d){if(!can('admin',E)||d.p==='sysadmin')return;S.scopes[d.p][d.k]=v;log('تغییر دامنه داده',`${PERSONAS[d.p].en} · ${d.k}`,v);render()},
 perm(v,d){if(!can('admin',E))return;S.perms[d.p][d.m]=+v;log('تغییر مجوز',`${PERSONAS[d.p].en} · ${d.m}`,PERM_LABEL[+v]);render()}
};
function ask(q){if(!q)return;const a=answer(q);UI.chat.push({u:1,t:q},{u:0,t:a});S.aiLog.unshift({t:Date.now(),user:me().name,kind:'پرسش از دستیار',subj:q.slice(0,60),res:'پاسخ مستند'});save();render();const c=$('.content');if(c)c.scrollTop=c.scrollHeight}
function signIn(u){S.session=u.id;UI.loginErr='';UI.person=null;UI.profId=null;UI.caseId=null;UI.menu=false;log('ورود به سامانه',u.username,PERSONAS[u.persona].fa);route(true)}
function applyGx(){const g=$('#galg');if(g)g.setAttribute('transform',`translate(${UI.gx.x} ${UI.gx.y}) scale(${UI.gx.k})`)}

/* ---------- render + events ---------- */
const VIEWS={command:vCommand,analytics:vAnalytics,architecture:vArchitecture,profiles:vProfiles,evaluation:vEvaluation,skills:vSkills,career:vCareer,promotion:vPromotion,development:vDevelopment,governance:vGovernance,copilot:vCopilot,admin:vAdmin};
function render(){const act=document.activeElement,fid=act&&act.id;let pos=null;try{pos=act&&act.selectionStart}catch(e){}
  const sc=$('.content'),key=UI.route+'|'+UI.profId+'|'+UI.caseId+'|'+!!me(),st=sc&&key===UI.last?sc.scrollTop:0;UI.last=key;
  document.body.dataset.skin=S.skin;save();
  $('#app').innerHTML=me()?vShell():vLogin();
  const nc=$('.content');if(nc)nc.scrollTop=st;
  if(fid){const el=document.getElementById(fid);if(el){el.focus();try{if(pos!=null&&el.setSelectionRange)el.setSelectionRange(pos,pos)}catch(e){}}}
  if(!me())drawArt();bindGalaxy()}
function route(force){const u=me();if(!u){render();return}let h=location.hash.slice(1);if(force||!MK.includes(h)||!can(h)){const l=landing();if(h!==l){UI.route=l;if(l)location.hash=l;render();return}h=l}
  UI.route=h;UI.nav=false;UI.menu=false;render()}
let dragged=false;
function bindGalaxy(){const s=$('#gal');if(!s)return;let d=null;
  const pt=ev=>{const r=s.getBoundingClientRect();return {k:1300/(r.width||1300),x:ev.clientX,y:ev.clientY}};
  s.addEventListener('pointerdown',ev=>{d={x:ev.clientX,y:ev.clientY,ox:UI.gx.x,oy:UI.gx.y,m:0}});
  s.addEventListener('pointermove',ev=>{if(!d)return;const p=pt(ev),dx=(ev.clientX-d.x)*p.k,dy=(ev.clientY-d.y)*p.k;d.m=Math.abs(dx)+Math.abs(dy);if(d.m>6){s.classList.add('drag');UI.gx.x=d.ox+dx;UI.gx.y=d.oy+dy;applyGx()}});
  const up=()=>{if(d&&d.m>6){dragged=true;setTimeout(()=>dragged=false,0)}d=null;s.classList.remove('drag')};
  s.addEventListener('pointerup',up);s.addEventListener('pointerleave',up);
  s.addEventListener('wheel',ev=>{ev.preventDefault();ACT.zoom({d:ev.deltaY<0?1.12:.89})},{passive:false})}
document.addEventListener('click',ev=>{if(dragged)return;const el=ev.target.closest('[data-a]');
  if(UI.menu&&!ev.target.closest('.menu')&&!(el&&el.dataset.a==='menu')){UI.menu=false;if(!el){render();return}}
  if(!el)return;if(el.disabled)return;const a=el.dataset.a;
  if((a==='closeDrawer'||a==='closeModal')&&!el.dataset.force&&ev.target.closest('[data-stop]'))return;
  if(ev.target.closest('select,input,textarea,label')&&el.tagName==='TR')return;
  if(ACT[a]){if(el.tagName==='A'||el.tagName==='BUTTON')ev.preventDefault();ACT[a](el.dataset,el)}});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&(UI.modal||UI.drawer||UI.menu)){UI.modal=null;UI.drawer=null;UI.menu=false;render()}
  if((ev.key==='Enter'||ev.key===' ')&&ev.target.matches&&ev.target.matches('g[data-a]')){ev.preventDefault();ACT[ev.target.dataset.a](ev.target.dataset)}});
function onChange(ev){const el=ev.target.closest&&ev.target.closest('[data-c]');if(!el)return;const isText=el.tagName==='INPUT'&&el.type!=='range';if((ev.type==='input')!==isText)return;CHG[el.dataset.c](el.value,el.dataset,el)}
document.addEventListener('input',onChange);document.addEventListener('change',onChange);
document.addEventListener('submit',ev=>{ev.preventDefault();
  if(ev.target.id==='loginf'){const un=val('lu').toLowerCase(),pw=$('#lp').value,u=S.users.find(x=>x.username===un);
    if(!un||!pw)UI.loginErr='نام کاربری و رمز عبور را وارد کنید.';else if(!u||u.pass!==pw)UI.loginErr='نام کاربری یا رمز عبور درست نیست.';else if(!u.active)UI.loginErr='این حساب غیرفعال شده است. با مدیر سامانه تماس بگیرید.';else return signIn(u);render()}
  if(ev.target.id==='chatf'){const q=val('chatQ');ask(q)}});
window.addEventListener('hashchange',()=>route());
S=load();route();
