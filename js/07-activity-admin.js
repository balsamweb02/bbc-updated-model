/* ===== Community activity: Active / Sleep mode / Least active / Deactivated ===== */
const LEAST_DAYS=15;
const actOf=m=>m.status!=="approved"?"na":m.deact?"deact":m.sleep?"sleep":(Date.now()-(m.lastActive||0))>LEAST_DAYS*DAY?"least":"active";
const ACT_L={active:["Active","ok"],sleep:["Sleep mode","w"],least:["Least active","o"],deact:["Deactivated","e"],na:["",""]};
const actTag=m=>{const a=ACT_L[actOf(m)];return a[0]?`<span class="tag atg ${a[1]}">${a[0]}</span>`:""};
const agoTxt=ts=>{if(!ts)return"no activity yet";const d=Math.floor((Date.now()-ts)/DAY);return d<=0?"today":d===1?"yesterday":d+" days ago"};
const nMsgs=m=>S.msgs.filter(x=>x.by===m.id).length,nEvts=m=>S.events.filter(e=>e.regs.includes(m.id)).length;
const scoreOf=m=>nMsgs(m)+nEvts(m)*2;
function actInit(){let ch=false;const bef=S.members.length;S.members=S.members.filter(m=>m.role==="BBC Skin Admin"||m.status!=="pending"||payOk(m));if(S.members.length!==bef){if(S.session&&!mb(S.session))S.session=null;ch=true}S.members.forEach(m=>{if(m.role==="BBC Skin Admin")return;if(m.lastActive==null){m.lastActive=Date.now()-((m.id*7)%40)*DAY;ch=true}});if(ch)save()}
function trackAct(){const m=me();if(m&&m.role!=="BBC Skin Admin"&&m.status==="approved"&&!m.deact&&Date.now()-(m.lastActive||0)>6e4){m.lastActive=Date.now();save()}}
const actChips=()=>{const L=S.members.filter(m=>m.role!=="BBC Skin Admin"&&m.status==="approved"),c=k=>L.filter(m=>actOf(m)===k).length;
 return `<div class="chips" style="margin-bottom:10px">${[["all","All"],["active","Active "+c("active")],["sleep","Sleep "+c("sleep")],["least","Least active "+c("least")],["deact","Deactivated "+c("deact")]].map(x=>`<button data-a="actf" data-n="${x[0]}" class="${(U.act||"all")===x[0]?"on":""}">${x[1]}</button>`).join("")}</div>`};
const actCard=m=>{if(actOf(m)==="na")return"";const k=(l,v)=>`<div><small style="display:block;color:var(--mut);font-size:11.5px">${l}</small><b style="font-size:14px">${v}</b></div>`;
 return `<h3>Community activity</h3><div class="card"><div class="row" style="gap:10px">${actTag(m)}<span class="hint" style="margin:0">Last active ${agoTxt(m.lastActive)}</span></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0 4px">${k("Messages sent",nMsgs(m))}${k("Events joined",nEvts(m))}</div></div>`};
const actSummary=()=>{const L=S.members.filter(m=>m.role!=="BBC Skin Admin"&&m.status==="approved"),c=k=>L.filter(m=>actOf(m)===k).length,
 tile=(k,l,col)=>`<button data-a="actgo" data-n="${k}" style="flex:1;min-width:0;text-align:center;padding:10px 2px;border-radius:12px;background:#F4F8FE;border:1px solid var(--line)"><b style="display:block;font-size:20px;color:${col}">${c(k)}</b><small style="font-size:11px;color:var(--mut)">${l}</small></button>`,
 low=L.filter(m=>!m.deact).sort((a,b)=>scoreOf(a)-scoreOf(b)||(a.lastActive||0)-(b.lastActive||0)).slice(0,5);
 return `<div style="display:flex;gap:6px">${tile("active","Active","#177A47")}${tile("sleep","Sleep","#B25E09")}${tile("least","Least active","#C7330C")}${tile("deact","Deactivated","#B42318")}</div><b style="display:block;font-size:13px;margin:14px 0 2px">Least interacted members</b>`+
 (low.map(m=>`<button class="row" style="width:100%;padding:8px 0;gap:10px;border-top:1px solid var(--line)" data-a="go" data-n="prof" data-id="${m.id}">${av(m,34)}<div class="g" style="min-width:0"><b style="font-size:13.5px;display:block">${esc(m.name)}</b><span style="font-size:12px;color:var(--mut)">${scoreOf(m)} interactions · active ${agoTxt(m.lastActive)}</span></div>${actTag(m)}</button>`).join("")||'<p class="hint">No members yet.</p>')};
/* ===== chat presence: online / last seen / typing ===== */
const online=m=>{if(!m)return false;if(m.id===S.session)return true;if(m.status!=="approved"||m.sleep||m.deact)return false;if(m.role!=="BBC Skin Admin"&&actOf(m)!=="active")return false;return Date.now()-(m.lastActive||0)<3e5||((m.id*5+Math.floor(Date.now()/9e5))%3)===0};
const seen=m=>{if(online(m))return"online";if(m.sleep)return"sleeping";if(!m.lastActive)return"offline";const d=Math.floor((Date.now()-m.lastActive)/DAY);return"last seen "+(d<=0?"today at "+tm(m.lastActive):d===1?"yesterday at "+tm(m.lastActive):d+" days ago")};
const onlineCount=()=>groupMembers().filter(online).length;
const avd=(m,z)=>`<span class="avw">${av(m,z)}${online(m)?'<i class="od"></i>':""}</span>`;
const onlStrip=()=>"";const _onlOld=()=>{const ps=groupMembers().filter(x=>x.id!==S.session&&online(x)).slice(0,12);return ps.length?`<div class="onl"><b>Online</b>${ps.map(x=>`<button data-a="go" data-n="prof" data-id="${x.id}">${avd(x,34)}<small>${esc(x.name.split(" ")[0])}</small></button>`).join("")}</div>`:""};
setInterval(()=>{if(U.r.n!=="comm"||U.typing||!S.session||Math.random()>.45)return;const c=groupMembers().filter(x=>x.id!==S.session&&online(x));if(!c.length)return;const w=c[Math.floor(Math.random()*c.length)],my=S.session;U.typing=w.name.split(" ")[0];U.typingBy=w.id;refresh();setTimeout(()=>{if(S.session===my&&U.typingBy===w.id){U.typing="";U.typingBy=0;refresh()}},2800)},12000);
const mcnt=l=>`<div class="cnt">${l.length} member${l.length===1?"":"s"}${U.ind?` · <button class="lnk" data-a="clrf">Clear filters</button>`:""}</div>`;
const memFilters=src=>{const cats=IND.filter(c=>src.some(m=>m.ind===c)),locs=[...new Set(src.map(m=>m.loc))].filter(Boolean).sort(),o=(a,v)=>a.map(c=>`<option ${v===c?"selected":""}>${esc(c)}</option>`).join("");
 return `<div class="fg2"><div class="fsel ${U.ind?"on":""}">${ic("tag",15)}<select data-in="ind" aria-label="Work category"><option value="">All categories</option>${o(cats,U.ind)}</select></div></div>`};

/* ===== Updates screen, resource upload, block & restrict ===== */
const fsz=n=>n>1048576?(n/1048576).toFixed(1)+" MB":Math.max(1,Math.round(n/1024))+" KB";
const upBlock=d=>`<label>Upload file <span class="hint" style="font-weight:400">(optional · PDF, document, image, video · max 1 MB)</span></label>`+(d.file?`<div class="card row" style="margin:0 0 4px;box-shadow:none">${ic("file",22)}<div class="g"><b style="font-size:14px">${esc(d.file.name)}</b><span>${fsz(d.file.size)}</span></div><button class="ib" data-a="resrm" aria-label="Remove file">${ic("x")}</button></div>`:`<button class="btn l" style="margin-top:0" data-a="resfile">${ic("plus",16)} Choose file to upload</button>`);
function resFileLoad(f){if(!can("publish"))return toast("Only BBC Skin can upload learning materials");if(f.size>1048576)return toast("File too large for the demo (max 1 MB)");const r=new FileReader();r.onload=()=>{U.draft=U.draft||{k:"res"};U.draft.file={name:f.name,size:f.size,type:f.type,data:r.result};render();toast("File attached")};r.readAsDataURL(f)}
ADM.a_con=()=>{const sec=(k,title,btn,empt)=>{const L=gl(k),ib='width:34px;height:34px;border-radius:50%;background:#EEF2F8;color:#0B2B5E;display:grid;place-items:center;flex:none';
 return `<div class="sh"><b>${title}<em style="background:#0B2B5E">${L.length}</em></b><button data-a="fnew" data-k="${k}">+ ${btn}</button></div><div class="lst">`+(L.map((it,i)=>`<div class="row" style="padding:11px 12px;gap:8px;${i?"border-top:1px solid var(--line)":""}"><div class="g" style="min-width:0"><b style="font-size:14px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(it.t)}</b><div style="display:flex;align-items:center;gap:6px;margin-top:3px;font-size:12px;color:var(--mut)"><span style="flex:none;display:inline-flex">${st(it.status)}</span><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${k==="res"?esc(it.ty):new Date(it.d).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</span></div></div><button data-a="tpub" data-k="${k}" data-id="${it.id}" style="font-size:12.5px;font-weight:700;color:#1B57C6;padding:6px 4px">${it.status==="published"?"Archive":"Publish"}</button><button style="${ib}" data-a="fedit" data-k="${k}" data-id="${it.id}" aria-label="Edit">${ic("pen",16)}</button><button style="${ib};color:var(--err);background:#FCE9E7" data-a="fdel" data-k="${k}" data-id="${it.id}" aria-label="Delete">${ic("trash",16)}</button></div>`).join("")||`<div class="emp" style="padding:18px">${empt}</div>`)+`</div>`};
 return ahdr("Updates","","Announcements and resources")+`<main>${sec("ann","Announcements","New","No announcements yet.")}${sec("res","Resources","Add resource","No resources yet.")}</main>`+nav()};

/* per-member restrictions */
const RFEAT=[["chat","Community chat"],["dir","Member directory"],["events","Events"],["learn","Learning hub"]];
const RROUTE={comm:"chat",sectors:"dir",sector:"dir",dir:"dir",prof:"dir",events:"events",learn:"learn",res:"learn"};
const rcount=m=>m&&m.restrict?Object.values(m.restrict).filter(Boolean).length:0;
const restrictedFeat=()=>{const m=me();if(!m||m.role==="BBC Skin Admin"||!m.restrict)return null;const f=RROUTE[U.r.n];if(!f)return null;if(["prof","catalog","citem"].includes(U.r.n)&&parseInt(U.r.id||m.id,10)===m.id)return null;return m.restrict[f]?f:null};
VIEW.restricted=()=>{const f=restrictedFeat(),lab=(RFEAT.find(x=>x[0]===f)||[0,"this feature"])[1];return hdr(lab,"","Restricted")+`<main><div class="gws" style="padding-top:40px"><div class="gic bad">${ic("lock",30)}</div><b style="font-size:18px">Access restricted</b><span class="hint">BBC Skin has restricted your access to ${lab}. Please contact the BBC Skin team to restore it.</span></div><button class="btn" data-a="tab" data-n="home">Back to home</button></main>`+nav()};
const FIC={chat:["chat","#25A15A"],dir:["users","#1B57C6"],events:["cal","#7A3FD0"],learn:["book","#C26A00"],cat:["bag","#C2275B"]};
const accessCard=m=>{if(m.status!=="approved"&&m.status!=="suspended")return"";const r=m.restrict||{},fn=esc((m.name||"").split(" ")[0]||"member"),blocked=m.status==="suspended";
 const wr=(cls,ico,txt,act)=>`<button class="wa-r ${cls}" data-a="${act}" data-id="${m.id}"><i>${ic(ico,20)}</i><span>${txt}</span></button>`;
 return `<h3>Access control</h3><section class="ln wa">`+(blocked?`<div class="wa-note"><span class="tag e" style="margin:0">Blocked</span><p class="hint" style="margin:6px 0 0">${m.blockReason?"Reason: "+esc(m.blockReason):"No reason recorded."}</p></div>`:
 RFEAT.map(([k,l])=>`<button class="wa-r" data-a="rtg" data-id="${m.id}" data-n="${k}"><i style="color:${FIC[k][1]}">${ic(FIC[k][0],20)}</i><span>${l}</span><em class="tg ${r[k]?"":"on"}"></em></button>`).join(""))+`</section>`+
 `<section class="ln wa">`+(blocked?wr("ok","check","Unblock "+fn,"msus"):
 wr("red","ban","Block "+fn,"msus")+wr("red",m.deact?"check":"x",m.deact?"Reactivate profile":"Deactivate profile","adeact"))+`</section>`};
const indivAccess=()=>{const L=S.members.filter(m=>m.role!=="BBC Skin Admin"&&(m.status==="approved"||m.status==="suspended")).sort((a,b)=>a.name.localeCompare(b.name)),m=U.ms?mb(U.ms):null,sel=m&&L.includes(m)?m:null;
 return `<h3>Individual member</h3><div class="card"><label for="msel" style="margin-top:0">Choose a member</label><select class="in" id="msel"><option value="">Select a member…</option>${L.map(x=>`<option value="${x.id}" ${sel&&sel.id===x.id?"selected":""}>${esc(x.name)} · ${esc(x.biz)}${x.status==="suspended"?" (blocked)":""}</option>`).join("")}</select>${sel?`<div class="row" style="margin-top:12px;gap:12px">${av(sel,44)}<div class="g"><b>${esc(sel.name)}</b><span style="display:block">${esc(sel.biz)}</span></div>${st(sel.status)}</div>`:`<p class="hint" style="margin:8px 0 0">Pick a member to restrict features or block their access.</p>`}</div>${sel?accessCard(sel):""}`};
AUTH.suspended=()=>{const m=me();return `<div class="ctr"><span class="tag e" style="font-size:14px;padding:8px 16px">Account blocked</span><h2 style="margin-top:14px;color:var(--navy)">Your account is blocked</h2><p class="hint" style="max-width:290px">${m&&m.blockReason?"Reason: "+esc(m.blockReason)+". ":""}Please contact the BBC Skin team to restore access.</p><button class="btn l" data-a="logout">Back to login</button></div>`};
Object.assign(A,{
 resfile:()=>{if(!need("publish"))return;const d=U.draft;if(!d)return;d.t=v("f1").trim();d.ty=v("f2");d.cat=v("f3").trim();d.b=v("f6");d.status=v("f7");const fp=$("#fpick");fp.dataset.k="resfile";fp.accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.mp4,.mov";fp.value="";fp.click()},
 resrm:()=>{if(!need("publish"))return;const d=U.draft;if(!d)return;d.t=v("f1").trim();d.ty=v("f2");d.cat=v("f3").trim();d.b=v("f6");d.status=v("f7");d.file=null;render()},
 rtg:d=>{if(!need("members"))return;const m=mb(+d.id);if(!m||prot(m))return;m.restrict=m.restrict||{};const f=d.n,on=!m.restrict[f],lab=RFEAT.find(x=>x[0]===f)[1];m.restrict[f]=on;
  notifyFor(m,"access",on?"Access restricted":"Access restored",on?"BBC Skin restricted your access to "+lab+".":"Your access to "+lab+" is restored.");lg((on?"Restricted ":"Restored ")+lab+" for "+m.name);save();toast(on?lab+" restricted":lab+" allowed");render()},
 msus:d=>{if(!need("members"))return;const m=mb(+d.id);if(!m)return;if(prot(m))return toast("The administrator account is protected");const n=m.status==="suspended"?"approved":"suspended";
  if(!confirm((n==="suspended"?"Block ":"Unblock ")+m.name+"?"))return;m.blockReason=n==="suspended"?(((document.getElementById("blkr")||{}).value)||"").trim():"";m.status=n;
  if(n==="approved")notifyFor(m,"access","Account unblocked","BBC Skin restored your access.");lg((n==="suspended"?"Blocked ":"Unblocked ")+m.name);save();toast(n==="suspended"?"Member blocked":"Member unblocked");render()}});
/* actions */
Object.assign(A,{
 pm:d=>{rcol();U.draft.pm=d.n;U.err={};render();setTimeout(()=>{const p=document.getElementById("ppn"),a=document.querySelector(".ax");if(p&&a)a.scrollTo({top:Math.max(0,p.offsetTop-90),behavior:"smooth"})},60)},
 amode:d=>{const m=me();if(!m)return;m.sleep=d.n==="sleep";if(!m.sleep)m.lastActive=Date.now();lg((m.sleep?"Sleep mode on: ":"Active again: ")+m.name);save();toast(m.sleep?"Sleep mode on":"You are active again");render()},
 deact:()=>{const m=me();if(!m||m.role==="BBC Skin Admin")return;if(!confirm("Deactivate your profile? It stays hidden until you log in again."))return;m.deact="self";lg("Profile deactivated: "+m.name);S.session=null;save();U.draft=null;to("login");toast("Profile deactivated. Log in to reactivate it.")},
 adeact:d=>{if(!need("members"))return;const m=mb(+d.id);if(!m||prot(m))return;const on=!m.deact;if(!confirm((on?"Deactivate ":"Reactivate ")+m.name+"'s profile?"))return;m.deact=on?"admin":null;notifyFor(m,"access",on?"Profile deactivated":"Profile reactivated",on?"BBC Skin deactivated your profile. It is hidden from the directory.":"BBC Skin reactivated your profile.");lg((on?"Deactivated profile: ":"Reactivated profile: ")+m.name);save();toast(on?"Profile deactivated":"Profile reactivated");render()},
 actf:d=>{U.act=d.n==="all"?"":d.n;render()},
 actgo:d=>{U.act=d.n;U.mst="";U.ind="";U.loc="";U.q="";U.stack=[];U.r={n:"a_mem"};render()},
 gtab:d=>{U.gt=d.n;render()},
 gopp:()=>{A.tab({n:"comm"});U.ty="Opportunity";U.tray=false;render()},
 gmed:()=>{A.tab({n:"comm"});U.tray=true;render()},
 bank:d=>{rcol();U.draft.p5=BANKS[+d.n];U.err={};render()},
 upih:d=>{rcol();U.draft.p1=(U.draft.p1||"").split("@")[0]+d.n;render()},
 cpupi:()=>{try{navigator.clipboard.writeText(UPI_ID);toast("UPI ID copied")}catch(x){toast(UPI_ID)}},
 failnext:()=>{rcol();U.failNext=!U.failNext;render()},
 newm:()=>{if(!adm())return;U.adm=true;U.rs=1;U.draft=null;U.err={};U.paying=false;U.failNext=false;U.stack=[];U.r={n:"register"};render()},
 rback:()=>{rcol();U.err={};if(U.rs>1){U.rs--;render()}else{U.rs=1;U.draft=null;if(U.adm){U.adm=false;U.r={n:"a_dash"};U.stack=[];render()}else to("login")}},
 register:()=>{rcol();const e=vs4();U.err=e;if(Object.keys(e).length)return render();gwOpen("reg")},
 gwgo:()=>{const g=U.gw;if(!g||g.busy||g.fail)return;const k=g.steps[g.i],el=x=>document.getElementById(x);
  if(k==="otp"){if(((el("gwo")||{}).value||"").replace(/\D/g,"")!=="123456"){g.err="Incorrect OTP. Please try again.";return render()}gwBusy(1400,"Verifying OTP…")}
  else if(k==="bank"){if(!((el("gwu")||{}).value||"").trim()||!((el("gwp")||{}).value||"").trim()){g.err="Enter your customer ID and password.";return render()}gwBusy(1500,"Signing in to "+((U.draft||{}).p5||"your bank")+"…")}
  else if(k==="approve")gwBusy(1400,"Confirming with your bank…")},
 gwdone:()=>{const g=U.gw;if(!g||g.steps[g.i]!=="done")return;g.ctx==="renew"?finishRenew(g.info):finishReg(g.info)},
 gwback:()=>{const g=U.gw;if(!g||g.busy)return;const c=g.ctx;U.gw=null;U.err={};U.r={n:c==="renew"?"renew":"register"};render()},
  decide:d=>{if(!need("approve"))return;const m=mb(+d.id);if(prot(m))return toast("The administrator account is protected");
  const ap=d.n==="approved",p=m.plan||{},ren=!!p.renewPending;
  const msg=ap?(p.txn?"Verify payment of "+inr(p.amt||FEE)+" ("+p.method+" · "+p.txn+") and approve "+m.name+"?\n\n"+(ren?"Their plan will be extended by "+DAYS+" days.":"Their "+DAYS+"-day plan starts today."):"Approve "+m.name+"?"):"Reject "+m.name+"?"+(p.txn?" The payment will be marked for refund.":"");
  if(!confirm(msg))return;
  if(ap){m.status="approved";if(m.role==="Pending User")m.role="Member";startPlan(m);lg("Verified payment and approved "+m.name)}
  else if(ren){p.renewPending=false;p.payStatus="refund due";notifyFor(m,"plan","Renewal not approved","Your renewal payment will be refunded. Please contact BBC Skin.");sms(m,"BBC: Your renewal payment could not be approved and will be refunded. Contact BBC Skin.");lg("Rejected renewal: "+m.name)}
  else{m.status="rejected";m.role="Pending User";if(p.txn)p.payStatus="refund due";lg("Rejected "+m.name)}
  save();toast(ap?"Payment verified · member approved":"Rejected");render()},
 torenew:()=>{const m=me();U.stack=m&&m.status==="approved"?[{n:"plan"}]:[];U.rs=4;U.draft={pm:"qr"};U.err={};U.paying=false;U.failNext=false;U.r={n:"renew"};render()},
 renewback:()=>{U.rs=1;U.draft=null;U.err={};const m=me();if(m&&m.status==="expired")to("expired");else{U.r={n:"plan"};U.stack=[{n:"me"}];render()}},
 payrenew:()=>{rcol();const e=vs4();U.err=e;if(Object.keys(e).length)return render();gwOpen("renew")},
 clrf:()=>{U.ind="";U.loc="";U.q=v("q")||U.q;render()},
 plantab:d=>{U.pt=d.n;U.r={n:"a_plan"};U.stack=[];render()},
 simsoon:()=>{if(!DEMO_TOOLS)return;const m=me();m.plan.end=Date.now()+10*DAY-60000;m.plan.start=m.plan.end-DAYS*DAY;m.plan.rem10=false;m.plan.renewPending=false;planCheck();save();render()},
 simexp:()=>{if(!DEMO_TOOLS)return;const m=me();m.plan.end=Date.now()-1000;planCheck();save();render()}});
{const _rf=A.rfill,_tab=A.tab;A.rfill=()=>{_rf();U.draft.p1="rohan@okaxis";U.draft.p7=String(Date.now()).slice(-12)};A.tab=d=>{U.adm=false;U.paying=false;U.failNext=false;_tab(d)}}
actInit();planCheck();ensureLedger();setInterval(()=>{planCheck();ensureLedger();if(U.r.n==="a_plan"||U.r.n==="plan"||U.r.n==="home"||U.r.n==="a_dash")render()},30000);

{const _dec=A.decide;A.decide=d=>{const m=mb(+d.id);if(d.n==="approved"){if(!m||!isPend(m))return toast("Nothing to approve");if(!payOk(m)||m.plan.payStatus!=="paid")return toast("Payment not received. Cannot approve.")}_dec(d);if(d.n==="rejected"&&m&&m.plan&&m.plan.txn&&m.plan.payStatus==="refund due")ledgerSet(m.plan.txn,{status:"refund due"})}}
const fz=()=>document.documentElement.style.setProperty("--z",Math.min(1,(innerHeight-24)/852));addEventListener("resize",fz);fz();
document.body.insertAdjacentHTML("beforeend",'<button class="rst" data-a="reset">Reset demo data</button>');
render();
{const l=document.getElementById("sidelogo");if(l&&typeof BBC!=="undefined")l.src=BBC}const tick=()=>{const c=$("#clk");if(c)c.textContent=new Date().toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit",hour12:false})};tick();setInterval(tick,20000);
setTimeout(()=>{if(U.r.n!=="boot")return;if(me())enter(me());else to("splash")},1100);

