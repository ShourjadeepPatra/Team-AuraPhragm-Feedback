'use strict';
const $=s=>document.querySelector(s),app=$('#app');
const LB=['','Needs work','Could be better','Okay','Really good','Love it!'],EM=['','😞','😕','🙂','😀','🤩'];
const TAGS=['Accuracy','Easy to use','Design','Speed','Offline mode','Languages','Sensor / belt','Cough analysis','Reports','Needs a feature'];
const SUBS=[['Ease of use','ease'],['Reliability','rel'],['Clarity of results','clr']];
const KEY='aura-fb-v1';
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch{return[]}};
const save=a=>{try{localStorage.setItem(KEY,JSON.stringify(a))}catch{toast('Storage is full or blocked')}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let draft={worked:null,r:0,tags:[],ease:0,rel:0,clr:0,msg:'',name:'',contact:''};
const starsHTML=(v,k)=>[1,2,3,4,5].map(i=>`<button class="star ${i<=v?'on':''}" data-k="${k}" data-v="${i}" aria-label="${i} star${i>1?'s':''}" role="radio" aria-checked="${i===v}">★</button>`).join('');
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),2400)}

function rate(){
 app.innerHTML=`<section class="card"><h2>Did it work?</h2><p style="margin-bottom:10px">Did AuraPhragm work as expected for you?</p><div class="row" role="radiogroup" aria-label="Did it work"><button class="btn yn ${draft.worked===true?'yes':'ghost'}" data-w="1" role="radio" aria-checked="${draft.worked===true}">✅ Yes, it worked</button><button class="btn yn ${draft.worked===false?'no':'ghost'}" data-w="0" role="radio" aria-checked="${draft.worked===false}">❌ No, it didn’t</button></div></section><section class="card hero"><h1>How's AuraPhragm working for you?</h1><p>Your honest rating shapes the next version.</p>
 <div class="stars" role="radiogroup" aria-label="Overall rating" id="main">${starsHTML(draft.r,'r')}</div><div class="lbl" id="lbl">${draft.r?EM[draft.r]+' '+LB[draft.r]:'Tap a star'}</div></section>
 <section class="card" id="more" ${draft.r?'':'hidden'}>
 <h2>${draft.r&&draft.r<=3?'What should we fix?':'What did you like?'}</h2><div class="chips">${TAGS.map(t=>`<button class="chip" data-tag="${t}" aria-pressed="${draft.tags.includes(t)}">${t}</button>`).join('')}</div></section>
 <section class="card" id="more2" ${draft.r?'':'hidden'}><h2>Rate the details <small style="font-weight:400;color:var(--mu)">(optional)</small></h2>
 ${SUBS.map(([n,k])=>`<div class="sub"><span>${n}</span><div class="stars">${starsHTML(draft[k],k)}</div></div>`).join('')}</section>
 <section class="card" id="more3" ${draft.r?'':'hidden'}><h2>Tell us more</h2>
 <textarea id="msg" maxlength="600" placeholder="What happened? What would make it better?">${esc(draft.msg)}</textarea><div class="cnt"><span id="c">${draft.msg.length}</span>/600</div>
 <input id="name" placeholder="Name (optional)" maxlength="60" autocomplete="name" value="${esc(draft.name)}"/>
 <input id="contact" type="email" placeholder="Email for follow-up (optional)" maxlength="100" autocomplete="email" value="${esc(draft.contact)}"/>
 <p style="font-size:12px">⚕️ Please don't include medical details or patient information. AuraPhragm is a research prototype, not a medical device.</p>
 <button class="btn" id="send">Send feedback</button></section>
 <section class="card" id="counts"></section>`;
 showCounts(lastC);remoteStats().then(rs=>{if(rs&&rs.worked_yes!=null){lastC={y:rs.worked_yes,n:rs.worked_no,remote:true};showCounts(lastC)}});
}
let lastC=null;
function showCounts(c){const el=$('#counts');if(!el)return;if(!c){const a=load();c={y:a.filter(f=>f.worked===true).length,n:a.filter(f=>f.worked===false).length}}
 el.innerHTML=`<h2>Results so far</h2><div class="grid" style="margin:0"><div class="stat"><b style="color:#16a34a">✅ ${c.y}</b><span>Worked (times)</span></div><div class="stat"><b style="color:#dc2626">❌ ${c.n}</b><span>Did not work (times)</span></div></div><p class="sync" style="margin:8px 0 0">${c.remote?'Counted across all users':'Counted on this device'}</p>`}
function rerenderKeep(){const y=scrollY;rate();scrollTo(0,y)}
function pickStar(k,v){draft[k]=(draft[k]===v&&k!=='r')?0:v;const first=k==='r';rerenderKeep();if(navigator.vibrate)navigator.vibrate(12);
 const s=document.querySelector(`[data-k="${k}"][data-v="${v}"]`);s&&s.classList.add('pop');
 if(first&&v===5)burst(.35)}

function submit(){
 if(draft.worked===null)return toast('Please answer “Did it work?”');
 const e={worked:draft.worked,id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),t:Date.now(),r:draft.r,tags:draft.tags,ease:draft.ease,rel:draft.rel,clr:draft.clr,msg:draft.msg.trim(),name:draft.name.trim(),contact:draft.contact.trim()};
 if(e.contact&&!/^\S+@\S+\.\S+$/.test(e.contact))return toast('Please check your email address');
 const a=load();e.synced=false;a.unshift(e);save(a);sync();draft={worked:null,r:0,tags:[],ease:0,rel:0,clr:0,msg:'',name:'',contact:''};thanks(e)}

function thanks(e){
 const m=$('#modal'),n=e.name?', '+esc(e.name.split(' ')[0]):'';
 const copy=e.r>=4?['Thank you'+n+'! 🎉','You made our day. We’ll keep building on what works.']:e.r===3?['Thanks'+n+'!','We appreciate the honesty and will dig into what could be better.']:['We hear you'+n+'.','We’re sorry it fell short. Your feedback goes straight onto our fix list.'];
 m.hidden=false;m.innerHTML=`<div class="dlg" role="dialog" aria-modal="true" aria-labelledby="th"><div class="big">${EM[e.r]}</div><h2 id="th" style="font-size:24px">${copy[0]}</h2>
 <div class="stars">${[1,2,3,4,5].map(i=>`<span class="star ${i<=e.r?'on':''}" style="animation-delay:${i*90}ms">★</span>`).join('')}</div><p>${copy[1]}</p><p style="font-weight:600;color:var(--tx)">${e.worked?'✅ Marked as: it worked':'❌ Marked as: it did not work'}</p>
 <div class="row"><button class="btn ghost" id="again">Another</button><button class="btn" id="done">See my feedback</button></div></div>`;
 $('#done').focus();if(e.r>=4)burst(1);if(navigator.vibrate)navigator.vibrate([20,40,20]);
 const close=go=>{m.hidden=true;m.innerHTML='';go&&(location.hash=go);route()};
 $('#done').onclick=()=>close('#history');$('#again').onclick=()=>close('#rate');
 m.onclick=ev=>{if(ev.target===m)close('#history')};
}

function history(){
 const a=load();
 app.innerHTML=`<section class="card"><h1>My feedback</h1><p>Stored on this device, even offline.</p>${a.length?a.map(f=>`<div class="fb"><span class="s">${f.worked===true?'✅ ':f.worked===false?'❌ ':''}${'★'.repeat(f.r)}<span style="color:var(--bd)">${'★'.repeat(5-f.r)}</span></span> <small>${new Date(f.t).toLocaleString()}</small> <span class="sync">${!DB?'':f.synced?'☁ saved':'⏳ waiting to sync'}</span>
 ${f.msg?`<div>${esc(f.msg)}</div>`:''}<div>${f.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div><button class="chip" data-del="${f.id}" style="margin-top:8px;font-size:12px">Delete</button></div>`).join(''):`<div class="empty">Nothing yet.<br><br><a href="#rate" class="btn sm" style="text-decoration:none;display:inline-block">Leave your first rating</a></div>`}</section>`;
}
function localStats(){const a=load(),n=a.length,m=k=>{const v=a.filter(f=>f[k]);return v.length?v.reduce((s,f)=>s+f[k],0)/v.length:null},tags={};a.forEach(f=>f.tags.forEach(t=>tags[t]=(tags[t]||0)+1));
 return{wy:a.filter(f=>f.worked===true).length,wn:a.filter(f=>f.worked===false).length,n,avg:n?a.reduce((s,f)=>s+f.r,0)/n:0,dist:[1,2,3,4,5].map(k=>a.filter(f=>f.r===k).length),ease:m('ease'),rel:m('rel'),clr:m('clr'),tags}}
function insights(){draw(localStats(),false);remoteStats().then(rs=>{if(rs&&location.hash==='#insights')draw(rs,true)})}
function draw(S,remote){const n=S.n,d=[...S.dist].reverse(),pos=S.dist[3]+S.dist[4],nps=n?Math.round((S.dist[4]-(S.dist[0]+S.dist[1]+S.dist[2]))/n*100):0;
 const top=Object.entries(S.tags||{}).sort((x,y)=>y[1]-x[1]).slice(0,6),f1=v=>v==null?'–':(+v).toFixed(1);
 app.innerHTML=`<p class="sync" style="text-align:center">${DB?(remote?'☁ Live results from all users':'Showing this device only'):'Database not connected: showing this device only (see config.js)'}</p>
 <div class="grid"><div class="stat"><b>${n?(+S.avg).toFixed(1):'–'} <span style="color:var(--gold);font-size:24px">★</span></b><span>Average rating</span></div><div class="stat"><b>${n}</b><span>Responses</span></div>
 <div class="stat"><b>${n?nps:'–'}</b><span>Satisfaction score</span></div><div class="stat"><b>${n?Math.round(pos/n*100)+'%':'–'}</b><span>Rated 4–5★</span></div>
 <div class="stat"><b style="color:#16a34a">✅ ${remote?S.worked_yes??0:S.wy}</b><span>Worked</span></div><div class="stat"><b style="color:#dc2626">❌ ${remote?S.worked_no??0:S.wn}</b><span>Did not work</span></div></div>
 <section class="card"><h2>Distribution</h2>${d.map((c,i)=>`<div class="bar"><span>${5-i}★</span><i><u style="width:${n?c/n*100:0}%"></u></i><span>${c}</span></div>`).join('')}</section>
 <section class="card"><h2>Detail scores</h2>${SUBS.map(([l,k])=>`<div class="sub"><span>${l}</span><b>${f1(S[k])}</b></div>`).join('')}</section>
 <section class="card"><h2>Top themes</h2>${top.length?top.map(([t,c])=>`<span class="tag">${esc(t)} · ${c}</span>`).join(''):'<p>No themes yet.</p>'}</section>
 <section class="card"><h2>Export (this device)</h2><div class="row"><button class="btn ghost" id="csv" ${load().length?'':'disabled'}>CSV</button><button class="btn ghost" id="json" ${load().length?'':'disabled'}>JSON</button></div></section>`}
function dl(name,text,type){const u=URL.createObjectURL(new Blob([text],{type}));const l=document.createElement('a');l.href=u;l.download=name;l.click();setTimeout(()=>URL.revokeObjectURL(u),500)}
const csvCell=v=>{v=String(v??'');if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
function exportCSV(){const h=['date','rating','ease','reliability','clarity','tags','message','name','contact'];
 dl('auraphragm-feedback.csv',[h.join(','),...load().map(f=>[new Date(f.t).toISOString(),f.r,f.ease,f.rel,f.clr,f.tags.join('; '),f.msg,f.name,f.contact].map(csvCell).join(','))].join('\n'),'text/csv')}

/* confetti */
function burst(p){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const c=$('#fx'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
 const cols=['#0F62FE','#F5B301','#34A853','#EA4335','#38bdf8'],ps=Array.from({length:Math.round(110*p)},()=>({x:innerWidth/2,y:innerHeight*.45,vx:(Math.random()-.5)*14,vy:-Math.random()*13-3,s:5+Math.random()*6,c:cols[Math.random()*5|0],r:Math.random()*6,v:(Math.random()-.5)*.4}));
 let f=0;(function t(){x.clearRect(0,0,c.width,c.height);ps.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=.35;q.r+=q.v;x.save();x.translate(q.x,q.y);x.rotate(q.r);x.fillStyle=q.c;x.fillRect(-q.s/2,-q.s/2,q.s,q.s*.6);x.restore()});if(++f<140)requestAnimationFrame(t);else x.clearRect(0,0,c.width,c.height)})()}


/* ===== Supabase sync (keys live in config.js) ===== */
const CFG=window.AURA_CONFIG||{},DB=!!(CFG.SUPABASE_URL&&CFG.SUPABASE_ANON_KEY);
const H={apikey:CFG.SUPABASE_ANON_KEY,Authorization:'Bearer '+CFG.SUPABASE_ANON_KEY,'Content-Type':'application/json'};
let syncing=false;
async function sync(){if(!DB||syncing||!navigator.onLine)return;syncing=true;let ch=false;
 try{for(const f of load().filter(x=>!x.synced)){
  const row={id:f.id,created_at:new Date(f.t).toISOString(),rating:f.r,worked:f.worked??null,ease:f.ease,rel:f.rel,clr:f.clr,tags:f.tags,message:f.msg||null,name:f.name||null,contact:f.contact||null,app_version:CFG.APP_VERSION};
  const r=await fetch(CFG.SUPABASE_URL+'/rest/v1/feedback?on_conflict=id',{method:'POST',headers:{...H,Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify(row)});
  if(!r.ok)break;const a=load();const i=a.findIndex(x=>x.id===f.id);if(i>=0){a[i].synced=true;save(a);ch=true}}
 }catch{}syncing=false;if(ch&&(location.hash==='#history'))history()}
async function remoteStats(){if(!DB||!navigator.onLine)return null;try{const r=await fetch(CFG.SUPABASE_URL+'/rest/v1/rpc/feedback_stats',{method:'POST',headers:H,body:'{}'});return r.ok?await r.json():null}catch{return null}}

/* ===== Colour palette (same tokens as AuraPhragm) ===== */
const PK='aura-fb-palette-v1',TOK=[['bg','Background'],['surface','Cards'],['subtle','Soft fill'],['primary','Primary'],['primaryHover','Primary hover'],['primaryTint','Primary tint'],['text','Text'],['muted','Muted text'],['border','Borders']];
const DL={bg:'#F8FAFC',surface:'#FFFFFF',subtle:'#F1F5F9',primary:'#0F62FE',primaryHover:'#0043CE',primaryTint:'#E0ECFF',text:'#0F172A',muted:'#475569',border:'#E2E8F0'};
const DD={bg:'#0B1120',surface:'#162033',subtle:'#1E293B',primary:'#3B82F6',primaryHover:'#60A5FA',primaryTint:'#172554',text:'#F1F5F9',muted:'#94A3B8',border:'#293548'};
const P=(id,name,l,d)=>({id,name,l:{primary:l[0],primaryHover:l[1],primaryTint:l[2]},d:{primary:d[0],primaryHover:d[1],primaryTint:d[2]}});
const PRESETS=[P('blue','Clinical Blue',['#0F62FE','#0043CE','#E0ECFF'],['#3B82F6','#60A5FA','#172554']),P('google','Google Material',['#1A73E8','#1557B0','#E8F0FE'],['#8AB4F8','#AECBFA','#1F3A5F']),
 P('teal','Teal Care',['#0D9488','#0F766E','#CCFBF1'],['#2DD4BF','#5EEAD4','#134E4A']),P('violet','Violet Calm',['#7C3AED','#6D28D9','#EDE9FE'],['#A78BFA','#C4B5FD','#2E1065']),P('rose','Rose Warm',['#E11D48','#BE123C','#FFE4E6'],['#FB7185','#FDA4AF','#4C0519']),P('amber','Amber Sun',['#D97706','#B45309','#FEF3C7'],['#FBBF24','#FCD34D','#451A03'])];
let pal;try{pal=JSON.parse(localStorage.getItem(PK))}catch{}pal=pal||{light:{...DL},dark:{...DD}};
const mode=()=>document.documentElement.dataset.theme==='dark'?'dark':'light';
function applyPal(){const m=mode(),t=pal[m],s=document.documentElement.style,map={bg:'--bg',surface:'--sf',subtle:'--sub',primary:'--pr',primaryHover:'--prh',primaryTint:'--tint',text:'--tx',muted:'--mu',border:'--bd'};
 for(const k in map)s.setProperty(map[k],t[k]);document.querySelector('meta[name=theme-color]').content=t.primary}
const savePal=()=>{try{localStorage.setItem(PK,JSON.stringify(pal))}catch{}};
function palUI(){const m=$('#modal'),md=mode();m.hidden=false;
 m.innerHTML=`<div class="dlg wide" role="dialog" aria-modal="true"><h2>🎨 Colour palette</h2><p>Presets change both light and dark mode. Fine-tune the colours for <b>${md}</b> mode below.</p>
 <div class="pg">${PRESETS.map(p=>`<button class="pre" data-pre="${p.id}"><b style="font-size:13px">${p.name}</b><div class="sw"><i style="background:${p.l.primary}"></i><i style="background:${p.d.primary}"></i><i style="background:${p.l.primaryTint}"></i><i style="background:${p.d.primaryTint}"></i></div></button>`).join('')}</div>
 ${TOK.map(([k,n])=>`<label class="pk">${n}<input type="color" data-tok="${k}" value="${pal[md][k]}"/></label>`).join('')}
 <div class="row" style="margin-top:14px"><button class="btn ghost" id="preset-reset">Reset</button><button class="btn" id="pal-done">Done</button></div></div>`;
 m.onclick=e=>{if(e.target===m){m.hidden=true;m.innerHTML=''}};
 m.querySelectorAll('[data-pre]').forEach(b=>b.onclick=()=>{const p=PRESETS.find(x=>x.id===b.dataset.pre);pal={light:{...DL,...p.l},dark:{...DD,...p.d}};savePal();applyPal();palUI();toast(p.name+' applied')});
 m.querySelectorAll('[data-tok]').forEach(i=>i.oninput=()=>{pal[md][i.dataset.tok]=i.value;savePal();applyPal()});
 $('#preset-reset').onclick=()=>{pal={light:{...DL},dark:{...DD}};savePal();applyPal();palUI()};$('#pal-done').onclick=()=>{m.hidden=true;m.innerHTML=''}}

/* events */
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
 if(t.dataset.w!==undefined){draft.worked=t.dataset.w==='1';rerenderKeep()}
 else if(t.dataset.k)pickStar(t.dataset.k,+t.dataset.v);
 else if(t.dataset.tag){const i=draft.tags.indexOf(t.dataset.tag);i<0?draft.tags.push(t.dataset.tag):draft.tags.splice(i,1);t.setAttribute('aria-pressed',i<0)}
 else if(t.id==='send'){if(!draft.r)return toast('Pick a star rating first');draft.msg=$('#msg').value;draft.name=$('#name').value;draft.contact=$('#contact').value;submit()}
 else if(t.dataset.del){if(confirm('Delete this feedback?')){save(load().filter(f=>f.id!==t.dataset.del));history();toast('Deleted')}}
 else if(t.id==='csv')exportCSV();else if(t.id==='json')dl('auraphragm-feedback.json',JSON.stringify(load(),null,2),'application/json');
 else if(t.id==='pal')palUI();else if(t.id==='share')navigator.share({title:'AuraPhragm feedback',text:`${load().length} responses, avg ${(load().reduce((s,f)=>s+f.r,0)/load().length).toFixed(1)}★`}).catch(()=>{});
 else if(t.id==='theme'){const d=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=d;applyPal();try{localStorage.setItem('aura-theme',d)}catch{}}});
document.addEventListener('input',e=>{if(e.target.id==='msg'){draft.msg=e.target.value;$('#c').textContent=draft.msg.length}if(e.target.id==='name')draft.name=e.target.value;if(e.target.id==='contact')draft.contact=e.target.value});
document.addEventListener('mouseover',e=>{const s=e.target.closest('#main .star');if(s)$('#lbl').textContent=EM[s.dataset.v]+' '+LB[s.dataset.v]});
document.addEventListener('mouseout',e=>{if(e.target.closest('#main .star'))$('#lbl').textContent=draft.r?EM[draft.r]+' '+LB[draft.r]:'Tap a star'});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').hidden){$('#done')?.click()}});

function route(){const h=(location.hash||'#rate').slice(1);const v={rate,history,insights}[h]?h:'rate';({rate,history,insights})[v]();document.querySelectorAll('.tabs a').forEach(a=>a.classList.toggle('act',a.dataset.t===v));scrollTo(0,0)}
addEventListener('hashchange',route);
const net=()=>{const o=navigator.onLine;$('#net').textContent=o?'Online':'Offline';$('#net').classList.toggle('off',!o)};addEventListener('online',()=>{net();sync()});addEventListener('offline',net);
try{const t=localStorage.getItem('aura-theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');document.documentElement.dataset.theme=t}catch{}
applyPal();
let dp;addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;$('#install').hidden=false});
$('#install').onclick=async()=>{if(!dp)return;dp.prompt();await dp.userChoice;dp=null;$('#install').hidden=true};
addEventListener('appinstalled',()=>{$('#install').hidden=true;toast('Installed. Thanks!')});
if('serviceWorker'in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
net();route();sync();
