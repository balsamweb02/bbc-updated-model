/* ===== v12: payment gate, navigation (back + top options), chat presence, group media ===== */
const ROOTS=new Set(["home","a_dash"]);
const STATIC_AUTH=["splash","boot","pending","rejected","suspended","expired"];

/* ---- 1. No payment, no submission ---- */
function purgeUnpaid(){const bef=S.members.length;
 S.members=S.members.filter(m=>m.role==="BBC Skin Admin"||m.status!=="pending"||payOk(m));
 if(S.members.length!==bef){if(S.session&&!mb(S.session))S.session=null;save()}}
/* ===== Approvals at scale: compact rows, 20 at a time, bulk approve ===== */
{const AP_PAGE=20,apBase=()=>S.members.filter(m=>m.role!=="BBC Skin Admin"),apOk=m=>isPend(m)&&payOk(m),
 apFilter=()=>{const q=U.q.toLowerCase();return apBase().filter(m=>(U.af==="all"||(U.af==="pending"?isPend(m):m.status===U.af))&&(!q||(m.name+m.biz+m.email).toLowerCase().includes(q)))},
 apActs=m=>{const ok=apOk(m);return `<div style="display:grid;grid-template-columns:${ok?"1.4fr 1fr":"1fr"};gap:10px;margin-top:12px">${ok?`<button class="btn d" style="width:100%;margin:0;padding:12px 10px;font-size:14px;border-radius:12px" data-a="decide" data-id="${m.id}" data-n="approved">Verify &amp; approve</button>`:""}<button class="btn l" style="width:100%;margin:0;padding:12px 10px;font-size:14px;border-radius:12px;color:var(--err)" data-a="decide" data-id="${m.id}" data-n="rejected">Reject</button></div>`+(ok?"":`<p class="hint" style="margin:10px 0 0;text-align:center">Can be approved once the payment is recorded.</p>`)},
 apRow=m=>{const p=m.plan||{},pend=isPend(m),ok=apOk(m),open=U.apx===m.id,sel=U.apsel.includes(m.id),
  chk=pend&&ok&&U.af==="pending"?`<button data-a="apsel" data-id="${m.id}" aria-label="Select ${esc(m.name)}" aria-pressed="${sel}" style="flex:none;width:24px;height:24px;border-radius:7px;border:2px solid ${sel?"#0B2B5E":"#B8C4D6"};background:${sel?"#0B2B5E":"#fff"};color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px;line-height:1;padding:0">${sel?"✓":""}</button>`:"",
  right=pend?`<div style="text-align:right;flex:none"><b style="font-size:13.5px;display:block;color:${ok?"#177A47":"#B25E09"}">${ok?inr(p.amt||FEE):"Unpaid"}</b><small style="font-size:11px;color:var(--mut)">${ok&&p.paidOn?dfmt(p.paidOn):""}</small></div>`:`<span style="flex:none">${st(m.status)}</span>`;
  return `<div class="card" style="padding:10px 12px;margin-bottom:8px${sel?";border-color:#0B2B5E;background:#F4F8FE":""}"><div class="row" style="gap:10px;align-items:center">${chk}<button class="row" style="flex:1;min-width:0;gap:10px;text-align:left;align-items:center" data-a="apx" data-id="${m.id}" aria-expanded="${open}">${av(m,38)}<div style="flex:1;min-width:0"><b style="display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m.name)}${p.renewPending?" · Renewal":""}</b><span style="display:block;font-size:12px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m.biz)} · ${esc(m.loc)}</span></div>${right}<span style="flex:none;color:var(--mut);display:flex;transform:rotate(${open?90:0}deg)">${ic("chev",16)}</span></button></div>`+
  (open?`<div style="margin-top:10px;border-top:1px solid var(--line);padding-top:2px"><small style="display:block;margin-top:8px;font-size:12px;color:var(--mut)">${esc(m.ind)}${m.by==="admin"?" · Added by admin":""}</small>${mDetails(m)}${pend?apActs(m):""}<button data-a="go" data-n="prof" data-id="${m.id}" style="display:block;margin:10px auto 0;font-size:13px;font-weight:600;color:var(--navy)">View full profile</button></div>`:"")+`</div>`};
 LIST.a_appr=()=>{if(U._apq!==U.q){U._apq=U.q;U.apn=AP_PAGE}
  const dir=U.aps==="new"?-1:1,l=apFilter().sort((a,b)=>dir*(((a.plan&&a.plan.paidOn)||0)-((b.plan&&b.plan.paidOn)||0))),vis=l.slice(0,U.apn),ok=l.filter(apOk),okIds=new Set(ok.map(m=>m.id));
  U.apsel=U.apsel.filter(id=>okIds.has(id));const n=U.apsel.length,all=ok.length>0&&n===ok.length;
  const top=`<div class="row" style="justify-content:space-between;margin:0 2px 8px"><small style="color:var(--mut);font-size:12.5px">${l.length} request${l.length===1?"":"s"}</small><button data-a="apsort" style="font-size:12.5px;font-weight:600;color:var(--navy)">${U.aps==="new"?"Newest first":"Oldest first"} ⇅</button></div>`;
  const bar=U.af==="pending"&&ok.length?`<div style="position:sticky;top:0;z-index:5;background:#F0F2F5;padding:2px 0 8px"><div class="card" style="margin:0;padding:10px 12px;display:flex;align-items:center;gap:10px"><button data-a="apall" style="font-size:13px;font-weight:600;color:var(--navy);text-align:left">${all?"Clear selection":"Select all paid ("+ok.length+")"}</button><span style="flex:1"></span>${n?`<button class="btn d" data-a="apbulk" style="width:auto;margin:0;padding:10px 14px;font-size:13.5px;border-radius:12px">Approve selected (${n})</button>`:`<small style="color:var(--mut);font-size:12px">Tap a row to review</small>`}</div></div>`:"";
  const more=l.length>vis.length?`<button class="btn l" data-a="apmore" style="margin:4px 0 8px">Show ${Math.min(AP_PAGE,l.length-vis.length)} more · ${l.length-vis.length} left</button>`:"";
  return l.length?top+bar+vis.map(apRow).join("")+more:empty("No registrations in this view.")};
 ADM.a_appr=()=>{purgeUnpaid();const B=apBase(),c={pending:B.filter(isPend).length,approved:B.filter(m=>m.status==="approved").length,expired:B.filter(m=>m.status==="expired").length,rejected:B.filter(m=>m.status==="rejected").length,all:B.length};
  return ahdr("Approvals","","Review new registrations")+`<main><div class="sbx" style="margin-bottom:10px">${ic("search",18)}<input data-in="q" value="${esc(U.q)}" placeholder="Search name, business or email" aria-label="Search"></div><div class="apt" role="tablist">${[["pending","Pending"],["approved","Active"],["expired","Expired"],["rejected","Rejected"],["all","All"]].map(t=>`<button data-a="af" data-n="${t[0]}" role="tab" aria-selected="${U.af===t[0]}" class="${U.af===t[0]?"on":""}${c[t[0]]?"":" zero"}"><b${t[0]==="pending"&&c.pending&&U.af!=="pending"?' style="color:#C7330C"':""}>${c[t[0]]}</b><span>${t[1]}</span></button>`).join("")}</div><div id="list">${LIST.a_appr()}</div></main>`+nav()};
 Object.assign(U,{apx:0,apsel:[],apn:AP_PAGE,aps:"old",_apq:U.q});
 const _af=A.af;
 Object.assign(A,{
  af:d=>{U.apn=AP_PAGE;U.apsel=[];U.apx=0;_af(d)},
  apx:d=>{U.apx=U.apx===+d.id?0:+d.id;render()},
  apsel:d=>{const id=+d.id,i=U.apsel.indexOf(id);if(i>-1)U.apsel.splice(i,1);else U.apsel.push(id);render()},
  apall:()=>{const ids=apFilter().filter(apOk).map(m=>m.id);U.apsel=U.apsel.length===ids.length?[]:ids;render()},
  apmore:()=>{U.apn+=AP_PAGE;render()},
  apsort:()=>{U.aps=U.aps==="new"?"old":"new";U.apn=AP_PAGE;render()},
  apbulk:()=>{if(!need("approve"))return;const L=U.apsel.map(mb).filter(m=>m&&!prot(m)&&apOk(m));if(!L.length)return;
   const tot=L.reduce((s,m)=>s+((m.plan&&m.plan.amt)||FEE),0);
   if(!confirm("Verify payments ("+inr(tot)+" total) and approve "+L.length+" member"+(L.length===1?"":"s")+"?\n\nEach member gets their "+DAYS+"-day plan and an approval message."))return;
   L.forEach(m=>{m.status="approved";if(m.role==="Pending User")m.role="Member";startPlan(m)});
   lg("Verified payments and approved "+L.length+" member"+(L.length===1?"":"s"));U.apsel=[];U.apx=0;save();toast(L.length+" member"+(L.length===1?"":"s")+" approved");render()}
 })}
/* ===== Members & Directory at scale: compact list, A-Z, 20 at a time, app-style filters ===== */
I.sliders="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M7 10v4M17 16v4";
{const PG=20,
 mAll=a=>a?S.members.filter(m=>m.role!=="BBC Skin Admin"&&m.status==="approved"):visible().filter(m=>m.id!==S.session),
 nfil=a=>(U.ind?1:0)+(U.sect?1:0),
 mFilter=a=>{const q=U.q.toLowerCase().trim();return mAll(a).filter(m=>(!U.sect||sectOf(m)===U.sect)&&(!U.ind||m.ind===U.ind)&&(!U.loc||m.loc===U.loc)&&(!a||((!U.mst||(U.mst==="restricted"?rcount(m)>0:m.status===U.mst))&&(!U.act||actOf(m)===U.act)))&&(!q||(m.name+" "+m.biz+" "+(m.desig||"")+" "+(m.loc||"")+" "+(m.ind||"")+" "+(m.services||[]).join(" ")+(a?" "+(m.email||"")+" "+(m.phone||""):" "+(m.desc||""))).toLowerCase().includes(q))).sort((x,y)=>x.name.localeCompare(y.name))},
 mRow=(m,a)=>{const rc=a?rcount(m):0,tg=a&&m.status!=="approved"?st(m.status):"";
  return `<button class="mrow" data-a="go" data-n="prof" data-id="${m.id}">${av(m,44)}<div class="t"><b>${esc(m.name)}</b><span class="s">${esc(m.desig)} · ${esc(m.biz)}</span><small>${esc(m.loc)} · ${esc(m.ind)}</small></div>${a?`<div style="flex:none;text-align:right">${tg}${rc?`<span class="tag w" style="margin:4px 0 0">${rc} restricted</span>`:""}</div>`:""}<span style="flex:none;color:var(--mut);display:flex">${ic("chev",16)}</span></button>`},
 listM=a=>{if(U._mq!==U.q){U._mq=U.q;U.mpn=PG}
  const l=mFilter(a),vis=l.slice(0,U.mpn),n=l.length;let h="";
  vis.forEach(m=>{h+=mRow(m,a)});
  const f=[[U.sect,"sect"],[U.ind,"ind"]].filter(x=>x[0]).map(x=>`<button data-a="mclr" data-n="${x[1]}">${esc(x[0]==="approved"?"Approved":x[0].charAt(0).toUpperCase()+x[0].slice(1))} ✕</button>`).join("");
  return `<div class="row" style="justify-content:space-between;margin:0 2px 8px"><small style="color:var(--mut);font-size:12.5px">${n.toLocaleString("en-IN")} member${n===1?"":"s"}</small>${f?`<button data-a="mclr" data-n="all" style="font-size:12.5px;font-weight:600;color:var(--navy)">Clear all</button>`:""}</div>`+(f?`<div class="mact">${f}</div>`:"")+
  (n?`<div class="mlist">${h}</div>`+(n>vis.length?`<button class="btn l" data-a="mmore" style="margin:10px 0 8px">Show ${Math.min(PG,n-vis.length)} more · ${(n-vis.length).toLocaleString("en-IN")} left</button>`:""):empty(a?"No members match.":"No members match your search."))},
 panel=a=>{const src=mAll(a),cats=IND.filter(c=>src.some(m=>m.ind===c)),locs=[...new Set(src.map(m=>m.loc))].filter(Boolean).sort(),
  sel=(k,lab,i,o,v)=>`<div><label>${lab}</label><div class="fsel ${v?"on":""}">${ic(i,15)}<select data-mf="${k}" aria-label="${lab}">${o.map(x=>`<option value="${esc(x[0])}" ${x[0]===v?"selected":""}>${esc(x[1])}</option>`).join("")}</select></div></div>`;
  return `<div class="mpan">${sel("ind","Category","tag",[["","All categories"],...cats.map(c=>[c,c])],U.ind)}</div>`},
 chips=a=>{if(0){const L=S.members.filter(m=>m.role!=="BBC Skin Admin"),c=k=>L.filter(m=>m.status==="approved"&&actOf(m)===k).length;
   return `<div class="mchips">${[["","All",L.length],["active","Active",c("active")],["sleep","Sleep mode",c("sleep")],["least","Least active",c("least")],["deact","Deactivated",c("deact")]].map(x=>`<button data-a="mact" data-n="${x[0]}" class="${(U.act||"")===x[0]?"on":""}">${x[1]}<em>${x[2]}</em></button>`).join("")}</div>`}
  const src=mAll(a),cs=IND.filter(c=>src.some(m=>m.ind===c));
  return `<div class="fsel ${U.ind?"on":""}" style="display:flex;width:100%;margin:0 0 10px">${ic("tag",16)}<select data-mf="ind" aria-label="Filter by category" style="flex:1;min-width:0;min-height:42px">${[["","All categories",src.length],...cs.map(c=>[c,c,src.filter(m=>m.ind===c).length])].map(x=>`<option value="${esc(x[0])}" ${U.ind===x[0]?"selected":""}>${esc(x[1])} (${x[2]})</option>`).join("")}</select></div>`},
 page=a=>{const n=nfil(a);return `<main><div class="msb"><div class="sbx">${ic("search",18)}<input data-in="q" value="${esc(U.q)}" placeholder="${a?"Search name, business, email or phone":"Search name, business or service"}" aria-label="Search" autocomplete="off"></div><button class="mfb ${U.mfo?"on":""}" data-a="mftog" aria-label="Filters" aria-expanded="${!!U.mfo}">${ic("sliders",20)}${n?`<i>${n}</i>`:""}</button></div>${U.mfo?panel(a):""}<div id="list">${listM(a)}</div></main>`+nav()};
 LIST.dir=()=>listM(false);LIST.a_mem=()=>listM(true);
 VIEW.dir=()=>hdr("Directory","","Find members and businesses")+page(false);
 ADM.a_mem=()=>ahdr("Members","","Search, filter and manage")+page(true);
 Object.assign(U,{mpn:PG,mfo:false,_mq:U.q});
 const _tab=A.tab,_actgo=A.actgo,rs=()=>{U.mpn=PG};
 Object.assign(A,{
  tab:d=>{rs();U.mfo=false;U.sect="";_tab(d)},
  actgo:d=>{rs();U.mfo=false;_actgo(d)},
  mftog:()=>{U.mfo=!U.mfo;render()},
  mmore:()=>{U.mpn+=PG;const l=$("#list");if(l)l.innerHTML=LIST[U.r.n]();else render()},
  mact:d=>{U.act=d.n;rs();render()},
  mind:d=>{U.ind=d.n;rs();render()},
  mclr:d=>{if(d.n==="sect")U.sect="";else if(d.n==="ind")U.ind="";else{U.sect="";U.ind="";U.loc="";U.mst=""}rs();render()}
 });
 document.addEventListener("change",e=>{const t=e.target,k=t.dataset&&t.dataset.mf;if(k){U[k]=t.value;rs();render()}})}
{const _reg=A.register;
 A.register=()=>{rcol();const e=vs4();U.err=e;if(Object.keys(e).length)return render();_reg()}}
{const _gb=A.gwback;
 A.gwback=()=>{const g=U.gw;if(!g||g.busy)return;
  const done=g.steps[g.i]==="done"&&!g.fail;
  if(done)return toast("Payment complete. Tap “Submit registration for approval” to finish.");
  const unfinished=g.ctx==="reg"&&!g.fail;
  _gb();if(unfinished)toast("Not submitted. A registration needs a completed payment.")}}

/* ---- 2. Data tidy-up + sample media for the group page ---- */
const svgImg=(bg,label,shapes)=>"data:image/svg+xml;utf8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="${bg}"/>${shapes}<rect y="326" width="400" height="74" fill="#000" fill-opacity=".3"/><text x="200" y="372" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="24" font-weight="700" fill="#fff">${label}</text></svg>`);
function v12fix(){let ch=false;
 S.msgs.forEach(x=>{if(!mb(x.by)){x.by=((Math.abs(+x.by||1)-1)%10)+1;ch=true}});
 if(!S.mseed&&!S.msgs.some(x=>x.img)){
  const A1=svgImg("#2F7D4A","Organic vegetable boxes",'<circle cx="95" cy="130" r="52" fill="#E8553D"/><circle cx="195" cy="115" r="44" fill="#F2B134"/><circle cx="295" cy="132" r="56" fill="#8CC152"/><rect x="45" y="185" width="310" height="90" rx="10" fill="#8B5E34"/>'),
   A2=svgImg("#B8601F","Wedding catering spread",'<circle cx="105" cy="120" r="62" fill="#FFF3E0"/><circle cx="105" cy="120" r="38" fill="#E9A23B"/><circle cx="295" cy="120" r="62" fill="#FFF3E0"/><circle cx="295" cy="120" r="38" fill="#C0392B"/><circle cx="200" cy="245" r="62" fill="#FFF3E0"/><circle cx="200" cy="245" r="38" fill="#6AA84F"/>'),
   A3=svgImg("#1B57C6","Cotton and handloom range",'<rect x="50" y="50" width="300" height="52" rx="8" fill="#F5C518"/><rect x="50" y="112" width="300" height="52" rx="8" fill="#E8553D"/><rect x="50" y="174" width="300" height="52" rx="8" fill="#FFFFFF"/><rect x="50" y="236" width="300" height="52" rx="8" fill="#0B2B5E"/>');
  [[31,1,"Fresh stock at Green Basket today. Retail orders are open.",A1],[32,2,"Sample spread from last weekend’s wedding. Happy to quote for your event.",A2],[33,10,"New cotton and handloom range just arrived. Bulk rates available.",A3]].forEach(([id,by,tx,img],i)=>{if(!S.msgs.some(x=>x.id===id))S.msgs.push({id,by,ts:Math.max(0,...S.msgs.map(y=>y.ts||0))+6e4,ty:"Message",tx,att:[],img})});
  S.mseed=1;ch=true}
 if(ch)save()}
/* sample registrations for the admin Approvals screen (demo data, added once) */
if(!S.sampleAppr){[
[201,"Anitha","Pondy Bakes","Food & Catering","Puducherry",1,"UPI QR","UTR 512345678901"],
[202,"Suresh","Sri Vinayaga Hardware","Retail","Villupuram",2,"UPI QR","UTR 512345678902"],
[203,"Meena","Cuddalore Craft Studio","Manufacturing","Cuddalore",3,"Cash / bank transfer","RCPT-1043"],
[204,"Karthik","Auro Digital Works","Technology","Puducherry",5,"Cash / bank transfer","NEFT-88217"]
].forEach(([id,name,biz,ind,loc,days,method,ref])=>{if(S.members.some(m=>m.id===id))return;const paid=Date.now()-days*864e5,email=name.toLowerCase()+".sample@bbc.demo";
S.members.push({id,name,biz,desig:"Founder",ind,loc,desc:"Sample registration for demo review.",services:[ind],offer:"",need:"",cat:[],img:"",img2:"",email,phone:"+91 90000 0"+(1000+id),status:"pending",role:"Pending User",visible:true,since:"2026",pw:"demo123",plan:{amt:FEE,days:DAYS,method,ref,txn:"BBCS"+id,paidOn:paid,payStatus:"paid"}})});
S.sampleAppr=1;save()}
v12fix();purgeUnpaid();ensureLedger();
/* sample catalogue items for demo members (added once; only where the catalogue is empty) */
if(!S.sampleCat){const PR={1:[350,900,0],2:[450,220,0],3:[2500,3500,3000],4:[25000,8000,6000],5:[1500,1200,0],6:[650,150,550],7:[5000,1500,4000],8:[400,900,0],9:[300,2500,500],10:[600,1800,0]};
S.members.forEach(m=>{const pr=PR[m.id];if(!pr||(m.cat&&m.cat.length))return;
m.cat=(m.services||[]).slice(0,3).map((n,i)=>({id:m.id*100+i+1,n,c:m.ind,d:n+" from "+m.biz+".",p:pr[i]?"From ₹"+pr[i].toLocaleString("en-IN"):"Price on request"}))});
S.sampleCat=1;save()}


/* ---- 3. Navigation: smart back, history/hardware back, swipe, Esc ---- */
const atRoot=()=>{if(skClose)return false;const n=U.r.n;if(U.gw||U.menu||U.emo||U.tray||U.sel||(n==="comm"&&U.cso))return false;if(STATIC_AUTH.includes(n))return true;return ROOTS.has(n)&&!U.stack.length};
const _origBack=A.back;
function smartBack(){if(skClose)return skClose();const n=U.r.n;
 if(U.gw){if(U.gw.busy)return toast("Payment in progress. Please wait.");return A.gwback()}
 if(U.menu)return closeMenu();
 if(U.emo||U.tray){U.emo=false;U.tray=false;U.ks=null;return render()}
 if(U.sel){U.sel=0;return render()}
 if(n==="comm"&&U.cso){U.cso=false;U.csq="";return render()}
 if(n==="register")return A.rback();
 if(n==="renew")return A.renewback();
 if(n==="forgot")return A.fgback();
 if(n==="login")return to("splash");
 if(STATIC_AUTH.includes(n))return;
 if(U.stack.length)return _origBack();
 if(ROOTS.has(n))return;
 if(n==="comm")return A.exit();
 return A.tab({n:home()})}
A.back=()=>smartBack();
let lastBack=0;
try{history.replaceState({bbc:0},"");history.pushState({bbc:1},"")}catch(e){}
addEventListener("popstate",()=>{
 if(atRoot()){
  if(Date.now()-lastBack<2500){lastBack=0;try{history.back()}catch(e){}return}
  lastBack=Date.now();toast("Press back again to exit");try{history.pushState({bbc:1},"")}catch(e){}return}
 smartBack();try{history.pushState({bbc:1},"")}catch(e){}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||"")&&!atRoot())smartBack()});
let ex=null;
document.addEventListener("touchstart",e=>{const t=e.touches[0];ex=t.clientX<24?{x:t.clientX,y:t.clientY}:null},{passive:true});
document.addEventListener("touchend",e=>{if(!ex)return;const t=e.changedTouches[0],dx=t.clientX-ex.x,dy=Math.abs(t.clientY-ex.y);ex=null;if(dx>80&&dy<60&&!atRoot())smartBack()},{passive:true});

/* ---- 4. Top options menu + scroll to top ---- */
const DOTS='<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
function menuHtml(){const a=adm(),n=U.r.n,m=me(),B=(i,t,k,nn,x,c)=>`<button ${c?`class="${c}"`:""} data-a="mgo" data-k="${k}" data-n="${nn||""}" ${x||""}>${ic(i,20)}<span>${t}</span></button>`;let h="";
 if(n==="comm"){h=B("users","Group info","go","ginfo")+B("img","Media","go","ginfo",'data-gt="media"')+B("bulb","Opportunities","go","ginfo",'data-gt="opps"')+B("file","Docs and links","go","ginfo",'data-gt="docs"')+B("search","Search messages","search")+B("chev","Jump to latest","jump")+"<hr>"+B("home",a?"Dashboard":"Home","tab",home())}
 else{const un=unread();h=B("home",a?"Dashboard":"Home","tab",home());
  if(a)h+=B("check","Approvals","tab","a_appr")+B("users","Members","tab","a_mem")+B("chat","Community chat","tab","comm")+B("mega","Updates","tab","a_con");
  else h+=B("chat","Community chat","tab","comm")+B("users","Member directory","tab","dir")+B("cal","Events","tab","events")+B("book","Learning","tab","learn");
  h+=`<hr><button data-a="mgo" data-k="go" data-n="notif">${ic("bell",20)}<span>Notifications</span>${un?`<em>${un}</em>`:""}</button>`+B("user","My profile",a?"go":"tab","me");
  if(!a&&m&&m.plan)h+=B("shield","My membership","go","plan");
  h+=B("cog",a?"Settings and roles":"Settings and privacy","go",a?"a_set":"set")+"<hr>"+B("chev","Scroll to top","top")+B("lock","Log out","logout","","","dng")}
 return h}
function closeMenu(){U.menu=false;["mnu","mnubg"].forEach(i=>{const e=document.getElementById(i);if(e)e.remove()})}
function openMenu(){closeMenu();const ph=$(".phone");if(!ph)return;U.menu=true;ph.insertAdjacentHTML("beforeend",`<div class="mnu-bg" id="mnubg" data-a="mclose"></div><div class="mnu" id="mnu" role="menu">${menuHtml()}</div>`)}
function toTop(){const m=$("main");if(m)m.scrollTo({top:0,behavior:"smooth"});else{const f=$("#feed");if(f)f.scrollTop=0}}
Object.assign(A,{
 menu:()=>{U.menu?closeMenu():openMenu()},
 mclose:()=>closeMenu(),
 top2:()=>toTop(),
 mgo:d=>{closeMenu();const k=d.k,n=d.n;
  if(k==="tab")A.tab({n});
  else if(k==="go"){if(d.gt)U.gt=d.gt;A.go({n})}
  else if(k==="logout")A.logout();
  else if(k==="top")toTop();
  else if(k==="search")A.csrch();
  else if(k==="jump")A.jump()}});
(function(){const ph=$(".phone");if(ph)ph.insertAdjacentHTML("beforeend",`<button class="totop" id="totop" data-a="top2" aria-label="Scroll to top">${ic("chev",20)}</button>`)})();
document.addEventListener("scroll",e=>{if(e.target&&e.target.tagName==="MAIN"){const t=$("#totop");if(t)t.classList.toggle("show",e.target.scrollTop>480)}},true);

/* ---- 5. Presence: online dot, last seen, typing ---- */
function wrapDot(a,m){if(!a||!m||!a.parentElement||a.parentElement.classList.contains("avw")||!online(m))return;const w=document.createElement("span");w.className="avw";a.replaceWith(w);w.appendChild(a);w.insertAdjacentHTML("beforeend",'<i class="od"></i>')}
function simType(){if(U.r.n!=="comm"||U.typing||!S.session)return;
 let c=groupMembers().filter(x=>x.id!==S.session&&online(x));if(!c.length)c=groupMembers().filter(x=>x.id!==S.session);if(!c.length)return;
 const w=c[Math.floor(Math.random()*c.length)],my=S.session;U.typing=w.name.split(" ")[0];U.typingBy=w.id;refresh();
 setTimeout(()=>{if(S.session===my&&U.typingBy===w.id){U.typing="";U.typingBy=0;refresh()}},3200)}
setInterval(()=>{if(Math.random()<.6)simType()},7000);
function decorate(){
 document.querySelectorAll("#feed .wm:not(.me)").forEach(wm=>{const a=wm.querySelector(":scope > .av"),b=wm.querySelector(".wb[data-id]"),x=b&&S.msgs.find(y=>y.id===+b.dataset.id);if(a&&x)wrapDot(a,mb(x.by))});
 document.querySelectorAll('button[data-n="prof"][data-id]').forEach(b=>{const a=b.querySelector(":scope > .av");if(a)wrapDot(a,mb(+b.dataset.id))});
 
 const t=$(".wb.typ");if(t&&U.typing&&!t.querySelector(".tn"))t.insertAdjacentHTML("afterbegin",`<span class="tn">${esc(U.typing)} is typing…</span>`)
 const fd=$("#feed");if(fd){const stick=fd.scrollHeight-fd.scrollTop-fd.clientHeight<160;fd.querySelectorAll("img.mi").forEach(im=>{if(!im.complete)im.addEventListener("load",()=>{if(stick)fd.scrollTop=fd.scrollHeight},{once:true})});if(stick)fd.scrollTop=fd.scrollHeight}}

/* ---- 6. Chrome: back arrow on inner screens, options button, viewport ---- */
let _lk="";
function chrome(){const n=U.r.n,key=n+(U.r.id||"");
 if(key!==_lk){_lk=key;closeMenu();const t=$("#totop");if(t)t.classList.remove("show");if(n==="comm")setTimeout(simType,1600)}
 const h=$(".hdr");
 if(h){const lg=h.querySelector(".lgo");if(lg&&!ROOTS.has(n))lg.outerHTML=`<button class="ib bk" data-a="back" aria-label="Back">${ic("back")}</button>`;}
 if(n==="login"){const ah=$(".ah");if(ah&&!ah.querySelector(".ib"))ah.insertAdjacentHTML("afterbegin",`<button class="ib" data-a="to" data-n="splash" aria-label="Back">${ic("back")}</button>`)}
 decorate()}
{const _r2=render;render=function(){_r2();try{chrome()}catch(e){console.error("chrome",e)}}}

/* ---- 7. Mobile viewport: keep the composer above the keyboard ---- */
function vv(){const h=window.visualViewport?visualViewport.height:innerHeight;document.documentElement.style.setProperty("--vvh",Math.round(h)+"px")}
vv();
if(window.visualViewport)visualViewport.addEventListener("resize",()=>{vv();const f=$("#feed"),a=document.activeElement;if(f&&a&&a.id==="msg")f.scrollTop=f.scrollHeight});
addEventListener("orientationchange",()=>setTimeout(vv,200));

