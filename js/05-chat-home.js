/* ===== v7: WhatsApp-style chat additions ===== */
const VNA={};let vmr=null,vch=[],vint=null;
function vnHtml(x){let b="";for(let i=0;i<30;i++)b+=`<i style="height:${5+((x.id*7+i*13)%19)}px"></i>`;return `<div class="vn"><button class="pp" data-a="vplay" data-id="${x.id}" aria-label="Play voice note">▶</button><div class="wf" id="wf${x.id}">${b}</div><small>0:${String(x.vn).padStart(2,"0")}</small></div>`}
Object.assign(A,{
csrch:()=>{U.cso=!U.cso;keep();render();const q=$("#csq");if(q)q.focus()},
mstar:d=>{const x=S.msgs.find(y=>y.id===+d.id);if(!x)return;x.sr=!x.sr;U.sel=0;keep();save();toast(x.sr?"Message starred":"Star removed");render()},
medit:d=>{const x=S.msgs.find(y=>y.id===+d.id);if(!x||x.by!==S.session||!x.tx)return;U.ed=x.id;U.cq=x.tx;U.sel=0;keep();render();const i=$("#msg");if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}toast("Editing message — press send to save")},
mpick:d=>{const i=$("#msg");if(!i)return;i.value=i.value.replace(/@\w*$/,"@"+d.n+" ");U.cq=i.value;const l=$("#mnl");if(l)l.remove();i.focus();fixSnd()},
vrec:async()=>{if(U.rec)return;U.rec=Date.now();vch=[];try{const s=await navigator.mediaDevices.getUserMedia({audio:true});vmr=new MediaRecorder(s);vmr.ondataavailable=e=>vch.push(e.data);vmr.start()}catch(e){vmr=null;toast("Mic unavailable — recording simulated")}keep();render();vint=setInterval(()=>{const s=Math.floor((Date.now()-U.rec)/1e3),i=$("#msg");if(i)i.placeholder="● Recording 0:"+String(s).padStart(2,"0")+" — tap send";if(s>=120)A.vstop()},500)},
vstop:()=>{if(!U.rec)return;clearInterval(vint);const sec=Math.max(1,Math.round((Date.now()-U.rec)/1e3)),id=Date.now();U.rec=0;const fin=()=>{if(vch.length)VNA[id]=URL.createObjectURL(new Blob(vch));S.msgs.push({id,by:S.session,ts:Date.now(),ty:"Message",tx:"",att:[],vn:sec,rp:U.rp||0});U.rp=0;save();keep();U.ks=null;render()};if(vmr&&vmr.state!=="inactive"){vmr.onstop=()=>{vmr.stream.getTracks().forEach(t=>t.stop());fin()};vmr.stop()}else fin()},
vplay:d=>{const x=S.msgs.find(y=>y.id===+d.id);if(!x)return;if(VNA[x.id])new Audio(VNA[x.id]).play().catch(()=>{});const bars=[...document.querySelectorAll("#wf"+x.id+" i")],n=bars.length;bars.forEach(b=>b.classList.remove("f"));let k=0;const t=setInterval(()=>{if(k>=n)return clearInterval(t);bars[k++].classList.add("f")},Math.max(60,x.vn*1000/n))}
});
function fixSnd(){const sn=$(".snd"),i=$("#msg");if(!sn)return;const empty=!(i&&i.value.trim())&&!U.att.length&&!U.pimg&&!U.ed;sn.classList.toggle("rec",!!U.rec);if(U.rec){sn.classList.remove("off");sn.innerHTML=ic("send");return}sn.innerHTML=empty?'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>':ic("send");sn.classList.toggle("off",false)}
const _r=render;render=function(){_r();trackAct();fixSnd();const q=$("#csq");if(q&&U.csq){q.value=U.csq;filt(U.csq)}document.querySelectorAll(".wb").forEach(b=>{const w=b.closest(".wm");})};
function filt(s){s=s.toLowerCase();document.querySelectorAll("#feed .wm").forEach(m=>{m.style.display=!s||m.textContent.toLowerCase().includes(s)?"":"none"})}
document.addEventListener("input",e=>{const t=e.target;if(t.id==="csq"){U.csq=t.value;filt(t.value)}if(t.id==="msg"){fixSnd();const m=t.value.match(/@(\w*)$/);let l=$("#mnl");if(l)l.remove();if(m){const q=m[1].toLowerCase(),ps=groupMembers().filter(p=>p.id!==S.session&&p.name.toLowerCase().includes(q)).slice(0,5);if(ps.length){const cb=$(".cb");cb.insertAdjacentHTML("beforebegin",`<div class="mnl" id="mnl">${ps.map(p=>`<button data-a="mpick" data-n="${esc(p.name)}">${av(p,26)}<b>${esc(p.name)}</b></button>`).join("")}</div>`)}}}});
let sx=0,sy=0,sb=null;document.addEventListener("touchstart",e=>{sb=e.target.closest(".wb");if(sb){sx=e.touches[0].clientX;sy=e.touches[0].clientY}},{passive:true});
document.addEventListener("touchend",e=>{if(!sb)return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=Math.abs(t.clientY-sy);const id=sb.dataset.id;sb=null;if(Math.abs(dx)>70&&dy<30&&id){A.rply({id});toast("Replying…")}});
function pollHtml(x){const t=x.poll.o.reduce((a,o)=>a+o.v.length,0);return `<div class="poll"><b>📊 ${esc(x.poll.q)}</b><small>Select one</small>${x.poll.o.map((o,i)=>`<button data-a="vote" data-id="${x.id}" data-i="${i}" class="${o.v.includes(S.session)?"on":""}"><span>${esc(o.t)}</span><em>${o.v.length}</em><u style="width:${t?Math.round(o.v.length/t*100):0}%"></u></button>`).join("")}</div>`}
Object.assign(A,{
cam:()=>{const fp=$("#fpick");keep();fp.dataset.k="img";fp.accept="image/*";fp.setAttribute("capture","environment");fp.value="";U.tray=false;fp.click();setTimeout(()=>fp.removeAttribute("capture"),800)},
loc:()=>{if(!gate("community"))return;U.tray=false;const put=t=>{S.msgs.push({id:Date.now(),by:S.session,ts:Date.now(),ty:"Message",tx:t,att:[]});save();U.ks=null;render()};if(navigator.geolocation)navigator.geolocation.getCurrentPosition(p=>put("📍 Location: "+p.coords.latitude.toFixed(4)+", "+p.coords.longitude.toFixed(4)),()=>put("📍 Shared location: "+(me().loc||"")),{timeout:5000});else put("📍 Shared location: "+(me().loc||""))},
ctc:()=>{if(!gate("community"))return;U.tray=false;const m=me();S.msgs.push({id:Date.now(),by:S.session,ts:Date.now(),ty:"Message",tx:"👤 Contact: "+m.name+" · "+m.biz+" · "+m.phone,att:[]});save();U.ks=null;render()},
pollnew:()=>{if(!gate("community"))return;U.tray=false;const q=(prompt("Poll question")||"").trim();if(!q){render();return}const o=(prompt("Options, separated by commas (2 to 5)")||"").split(",").map(x=>x.trim()).filter(Boolean).slice(0,5);if(o.length<2){toast("Add at least 2 options");render();return}S.msgs.push({id:Date.now(),by:S.session,ts:Date.now(),ty:"Message",tx:"",att:[],poll:{q,o:o.map(t=>({t,v:[]}))}});save();U.ks=null;render()},
vote:d=>{const x=S.msgs.find(y=>y.id===+d.id);if(!x||!x.poll)return;x.poll.o.forEach((o,i)=>{o.v=o.v.filter(u=>u!==S.session);if(i===+d.i)o.v.push(S.session)});keep();save();render()}
});
/* ===== v9: minimal home screens ===== */
const BIG=l=>`<div class="big">${l.map(t=>`<button data-a="${t[3]||"tab"}" data-n="${t[0]}">${ic(t[1],28)}${t[2]}${t[4]?`<em>${t[4]}</em>`:""}</button>`).join("")}</div>`;
const greet=()=>{const h=new Date().getHours();return h<12?"Good morning":h<17?"Good afternoon":"Good evening"};
VIEW.home=()=>{const m=me(),an=pubAnns()[0],ev=upcoming()[0];
 return hdr("Home")+`<main><div class="gt"><small>${greet()}</small><h2>${esc(m.name.split(" ")[0])} 👋</h2><div>${esc(m.biz)}</div></div>`+
 BIG([["comm","chat","Community"],["dir","users","Directory"],["events","cal","Events"],["learn","book","Learning"],["cat","bag","Catalogue","go"],["me","user","My profile"]])+
 (an?`<h3>${ic("mega",18)} Latest announcement<button class="more" data-a="go" data-n="anns">See all</button></h3><div class="card ann"><b>${esc(an.t)}</b><p style="font-size:14px">${esc(an.b)}</p></div>`:"")+
 (ev?`<h3>${ic("cal",18)} Next event<button class="more" data-a="tab" data-n="events">See all</button></h3>${evCard(ev)}`:"")+
 pwb+`</main>`+nav()};
ADM.a_dash=()=>{const pend=S.members.filter(m=>m.role!=="BBC Skin Admin"&&m.status==="pending"),
 att=pend.slice(0,3).map(m=>`<div class="att2"><button class="row g" data-a="go" data-n="prof" data-id="${m.id}">${av(m,40)}<div class="g"><b>${esc(m.name)}</b><span>${esc(m.biz)}</span></div></button><button class="rd" style="color:var(--ok);background:#DFF3E8" data-a="decide" data-id="${m.id}" data-n="approved" aria-label="Approve">${ic("check",18)}</button><button class="rd" style="color:var(--err);background:#FCE9E7" data-a="decide" data-id="${m.id}" data-n="rejected" aria-label="Reject">${ic("x",18)}</button></div>`).join("");
 return ahdr("Home","","BBC Skin admin")+`<main><div class="gt"><small>${greet()}</small><h2>BBC Skin Team</h2></div>`+
 BIG([["a_appr","check","Approvals","tab",pend.length||""],["a_mem","users","Members"],["comm","chat","Community"],["a_con","mega","Announcements & events"]])+
 `<h3>Waiting for approval</h3><div class="card">${att||'<div class="emp" style="padding:12px">All caught up ✓</div>'}</div>`+pwb+`</main>`+nav()};
function fitPhone(){const p=$(".phone");if(!p)return;p.style.zoom=innerWidth>600?Math.min(1,(innerHeight-24)/806):1}
addEventListener("resize",fitPhone);fitPhone();
/* ===== v10: list-style homes (like the concept slides) ===== */
const LR=(n,c,ic1,t,s,act,badge)=>`<button class="lr" data-a="${act||"tab"}" data-n="${n}"><i style="background:${c}">${ic(ic1,22)}</i><div class="g"><b>${t}</b><span>${s}</span></div>${badge?`<em>${badge}</em>`:""}${ic("chev",18)}</button>`;
const WEL=(m,sub,tag)=>`<div class="gt">${av(m,46)}<div class="g"><small style="font-size:12px;color:var(--mut)">${greet()}</small><b>${esc(m.name)}</b><span>${sub}</span></div><span class="tag" style="margin:0">${tag}</span></div>`;
VIEW.home=()=>{const m=me(),an=pubAnns()[0],n=upcoming().length;
 return hdr("BBC App",0,"Beyond Business Community")+`<main>${WEL(m,esc(m.biz),"Member")}<div class="lab">Explore</div><div class="lst">`+
 LR("anns","#FF6A1F","mega","Announcements","Official updates from BBC Skin","go")+
 LR("dir","#1E7BE8","users","Members","Find and connect with members")+
 LR("events","#C2409F","cal","Events & Meetings",n?n+" upcoming":"Stay informed about meetings")+
 LR("comm","#8A3FE0","bulb","Opportunities","Post and explore business opportunities")+
 LR("comm","#E8366B","chat","Discussions","Engage in meaningful conversations")+
 LR("learn","#F5A300","book","Learning & Resources","Useful resources and tools")+`</div>`+
 (an?`<div class="lab">Latest announcement</div><div class="ann2"><b>${esc(an.t)}</b><p>${esc(an.b)}</p></div>`:"")+
 `<div class="tagl">Connect | Collaborate | Learn | Grow | Give Back</div>`+pwb+`</main>`+nav()};
ADM.a_dash=()=>{const pend=S.members.filter(m=>m.role!=="BBC Skin Admin"&&m.status==="pending"),m=me(),
 att=pend.slice(0,3).map(p=>`<div class="att2" style="padding:10px 14px"><button class="row g" data-a="go" data-n="prof" data-id="${p.id}">${av(p,40)}<div class="g"><b>${esc(p.name)}</b><span>${esc(p.biz)}</span></div></button><button class="rd" style="color:var(--ok);background:#DFF3E8" data-a="decide" data-id="${p.id}" data-n="approved" aria-label="Approve">${ic("check",18)}</button><button class="rd" style="color:var(--err);background:#FCE9E7" data-a="decide" data-id="${p.id}" data-n="rejected" aria-label="Reject">${ic("x",18)}</button></div>`).join("");
 return ahdr("BBC Admin","","BBC Skin control")+`<main>${WEL(m,"BBC Skin Administrator","Admin")}`+
 `<div class="lab">Waiting for approval</div><div class="lst">${att||'<div class="emp" style="padding:14px">No pending registrations ✓</div>'}</div>`+
 `<div class="lab">Manage</div><div class="lst">`+
 LR("a_appr","#FF6A1F","check","Approvals","Review new registrations","tab",pend.length||"")+
 LR("a_mem","#1E7BE8","users","Members","Block and restore members")+
 LR("comm","#8A3FE0","chat","Community chat","Moderate discussions")+
 LR("a_con","#C2409F","mega","Announcements","Publish updates and events")+
 LR("a_set","#F5A300","cog","Settings","Roles and permissions","go")+`</div>`+pwb+`</main>`+nav()};

const TL=(n,i1,t,act,b)=>`<button class="tl" data-a="${act||"tab"}" data-n="${n}"><i>${ic(i1,26)}</i><span>${t}</span>${b?`<em>${b}</em>`:""}</button>`;
VIEW.home=()=>{const m=me(),an=pubAnns()[0],n=upcoming().length;
 return hdr("BBC App",0,"Beyond Business Community")+`<main>${WEL(m,esc(m.biz),"Member")}<div class="lab">Explore</div><div class="gtl">`+
 TL("anns","mega","Announcements","go")+TL("dir","users","Members")+TL("events","cal","Events",null,n||"")+
 TL("comm","bulb","Opportunities")+TL("comm","chat","Discussions")+TL("learn","book","Learning")+
 TL("cat","bag","Catalogue","go")+TL("me","user","My Profile")+TL("notif","bell","Alerts","go",unread()||"")+`</div>`+
 (an?`<div class="lab">Latest announcement</div><div class="ann2"><b>${esc(an.t)}</b><p>${esc(an.b)}</p></div>`:"")+
 `<div class="tagl">Connect | Collaborate | Learn | Grow | Give Back</div>`+pwb+`</main>`+nav()};
{const od=ADM.a_dash;ADM.a_dash=()=>{const pend=S.members.filter(m=>m.role!=="BBC Skin Admin"&&m.status==="pending"),m=me(),
 att=pend.slice(0,3).map(p=>`<div class="att2" style="padding:10px 14px"><button class="row g" data-a="go" data-n="prof" data-id="${p.id}">${av(p,40)}<div class="g"><b>${esc(p.name)}</b><span>${esc(p.biz)}</span></div></button><button class="rd" style="color:var(--ok);background:#DFF3E8" data-a="decide" data-id="${p.id}" data-n="approved" aria-label="Approve">${ic("check",18)}</button><button class="rd" style="color:var(--err);background:#FCE9E7" data-a="decide" data-id="${p.id}" data-n="rejected" aria-label="Reject">${ic("x",18)}</button></div>`).join("");
 return ahdr("BBC Admin","","BBC Skin control")+`<main>${WEL(m,"BBC Skin Administrator","Admin")}<div class="lab">Manage</div><div class="gtl">`+
 TL("a_appr","check","Approvals","tab",pend.length||"")+TL("a_mem","users","Members")+TL("comm","chat","Community")+
 TL("a_con","mega","Updates")+TL("a_set","cog","Settings","go")+TL("events","cal","Events")+`</div>`+
 `<div class="lab">Waiting for approval</div><div class="lst">${att||'<div class="emp" style="padding:14px">No pending registrations ✓</div>'}</div>`+pwb+`</main>`+nav()}}

const CL={navy:"#0B2B5E",grn:"#C2409F",blu:"#1E7BE8",org:"#F08A1C",pur:"#7C3AED",rose:"#E11D48",tea:"#5B5BD6",amb:"#D99A00"};
const TL2=(n,i1,t,c,act,b)=>`<button class="tl" data-a="${act||"tab"}" data-n="${n}"><i style="background:${c}">${ic(i1,24)}</i><span>${t}</span>${b?`<em>${b}</em>`:""}</button>`;
const KP=(l,v,c,n,act)=>`<button style="background:${c}" data-a="${act||"tab"}" data-n="${n}"><b>${v}</b><span>${l}</span></button>`;
VIEW.home=()=>{const m=me(),an=pubAnns()[0],ev=upcoming()[0],n=upcoming().length,mc=S.members.filter(x=>x.status==="approved").length;
 return hdr("BBC App",0,"Beyond Business Community")+`<main>${WEL(m,esc(m.biz),"Member")}${memBanner()}`+
 `<div class="kq">${KP("Members",mc,CL.navy,"dir")}${KP("Upcoming events",n,CL.grn,"events")}${KP("New alerts",unread(),CL.org,"notif","go")}</div>`+
 `<div class="lab">Explore</div><div class="gtl">`+
 TL2("anns","mega","Updates",CL.org,"go")+TL2("dir","users","Members",CL.blu)+TL2("events","cal","Events",CL.grn,null,n||"")+TL2("comm","bulb","Opportunities",CL.pur)+
 TL2("comm","chat","Discussions",CL.rose)+TL2("learn","book","Learning",CL.amb)+TL2("cat","bag","Catalogue",CL.tea,"go")+TL2("me","user","Profile",CL.navy)+`</div>`+
 (an?`<div class="lab">Latest announcement</div><div class="ann2"><b>${esc(an.t)}</b><p>${esc(an.b)}</p></div>`:"")+
 (ev?`<div class="lab">Next event</div>${evCard(ev)}`:"")+
 `<div class="tagl">Connect | Collaborate | Learn | Grow | Give Back</div>`+pwb+`</main>`+nav()};
ADM.a_dash=()=>{const M=S.members.filter(x=>x.role!=="BBC Skin Admin"),pend=M.filter(isPend),m=me(),
 att=pend.slice(0,3).map(p=>`<div class="att2" style="padding:10px 14px"><button class="row g" data-a="go" data-n="prof" data-id="${p.id}">${av(p,40)}<div class="g"><b>${esc(p.name)}</b><span>${esc(p.biz)}</span></div></button><button class="rd" style="color:var(--ok);background:#DFF3E8" data-a="decide" data-id="${p.id}" data-n="approved" aria-label="Approve">${ic("check",18)}</button><button class="rd" style="color:var(--err);background:#FCE9E7" data-a="decide" data-id="${p.id}" data-n="rejected" aria-label="Reject">${ic("x",18)}</button></div>`).join("");
 return ahdr("BBC Admin","","BBC Skin control")+`<main>${WEL(m,"BBC Skin Administrator","Admin")}`+
 `<div class="kq">${KP("Pending",pend.length,CL.org,"a_appr")}${KP("Members",M.filter(x=>x.status==="approved").length,CL.navy,"a_mem")}${KP("Events",upcoming().length,CL.grn,"events")}</div>`+
 `<div class="lab">Manage</div><div class="gtl">`+
 TL2("a_newm","plus","Create Member",CL.grn,"newm")+TL2("a_pay","dash","Payments",CL.amb,"plantab")+TL2("a_plan","tag","Memberships",CL.pur,"plantab")+
 TL2("events","cal","Events",CL.pur)+TL2("a_con","mega","Updates",CL.amb)+TL2("notif","bell","Alerts",CL.rose,"go",unread()||"")+TL2("a_set","cog","Settings",CL.navy,"go")+`</div>`+
 `<div class="lab">Waiting for approval</div><div class="lst">${att||'<div class="emp" style="padding:14px">No pending registrations ✓</div>'}</div>`+pwb+`</main>`+nav()};

{const OV=(n,c,i1,t,sub,v)=>`<button data-a="tab" data-n="${n}"><i style="background:${c}">${ic(i1,18)}</i><div class="t">${t}<small>${sub}</small></div><span class="n">${v}</span>${ic("chev",16).replace("<svg ","<svg class=\"c\" ")}</button>`;
ADM.a_dash=()=>{const M=S.members.filter(x=>x.role!=="BBC Skin Admin"),pend=M.filter(isPend),m=me(),
 rep=S.msgs.filter(x=>x.rep).length,dr=S.anns.filter(a=>a.status==="draft").length+S.events.filter(e=>e.status==="draft").length,pa=S.anns.filter(a=>a.status==="published").length,
 att=pend.slice(0,3).map(p=>`<div class="att2" style="padding:10px 14px"><button class="row g" data-a="go" data-n="prof" data-id="${p.id}">${av(p,40)}<div class="g"><b>${esc(p.name)}</b><span>${esc(p.biz)}</span></div></button><button class="rd" style="color:var(--ok);background:#DFF3E8" data-a="decide" data-id="${p.id}" data-n="approved" aria-label="Approve">${ic("check",18)}</button><button class="rd" style="color:var(--err);background:#FCE9E7" data-a="decide" data-id="${p.id}" data-n="rejected" aria-label="Reject">${ic("x",18)}</button></div>`).join("");
 return ahdr("BBC Admin","","BBC Skin control")+`<main>${WEL(m,"BBC Skin Administrator","Admin")}`+
 `<div class="kq">${KP("Pending",pend.length,CL.org,"a_appr")}${KP("Members",M.filter(x=>x.status==="approved").length,CL.navy,"a_mem")}${KP("Events",upcoming().length,CL.grn,"events")}</div>`+
 `<div class="sh"><b>Quick actions</b></div><div class="gtl" style="margin-top:0">`+
 TL2("a_newm","plus","Create Member",CL.grn,"newm")+TL2("a_pay","dash","Payments",CL.amb,"plantab")+TL2("a_plan","tag","Memberships",CL.pur,"plantab")+
 TL2("events","cal","Events",CL.pur)+TL2("a_con","mega","Updates",CL.amb)+TL2("notif","bell","Alerts",CL.rose,"go",unread()||"")+TL2("a_set","cog","Settings",CL.navy,"go")+`</div>`+
 `<div class="sh"><b>Needs attention</b></div><div class="ov">`+OV("a_appr",CL.org,"check","Registrations","Waiting for review",pend.length)+OV("comm",CL.rose,"chat","Reported messages","Community reports",rep)+OV("a_con",CL.amb,"file","Draft updates","Unpublished items",dr)+`</div>`+
 `<div class="sh"><b>Waiting for approval${pend.length?`<em>${pend.length}</em>`:""}</b><button data-a="tab" data-n="a_appr">View all</button></div><div class="lst">${att||'<div class="emp" style="padding:14px">No pending registrations ✓</div>'}</div>`+pwb+`</main>`+nav()}}

{const SC=(i1,c,t,link,body,act)=>`<section class="sc"><div class="sch"><i style="background:${c}">${ic(i1,16)}</i><b>${t}</b>${link?`<button data-a="${act||"tab"}" data-n="${link[1]}">${link[0]}</button>`:""}</div><div class="scb">${body}</div></section>`;
/* business categories: the detailed work categories grouped into broad sectors */
Object.assign(I,{grid:"M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",fork:"M6 3v6a2 2 0 004 0V3M8 3v18M17 3c-2 0-3 3-3 6s1 4 3 4v8M17 3v10",factory:"M3 21V10l6 4v-4l6 4V3h4l2 18zM7 18h1M12 18h1M17 18h1",store:"M6 8h12l1 13H5zM9 10V6a3 3 0 016 0v4",laptop:"M5 5h14v10H5zM2 19h20",heart:"M12 20C6 16 3 12.5 3 9a4.5 4.5 0 019-1 4.5 4.5 0 019 1c0 3.500-3 7-9 11z",helmet:"M3 18h18M5 18v-3a7 7 0 0114 0v3M10 8.500V5h4v3.500",shirt:"M8 4L3 7l2 5 2-1v10h10V11l2 1 2-5-5-3a4 4 0 01-8 0z",cap:"M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6",camera:"M3 7h4l2-3h6l2 3h4v13H3zM12 10a3.500 3.500 0 100 7 3.500 3.500 0 000-7z",brief:"M3 8h18v12H3zM8 8V4h8v4M3 13h18"});
const SECT=[["Food & Beverages","fork","#E8590C","#FFEEDD",["Food & Catering","Organic Food & Agriculture"]],["Manufacturing","factory","#1565D8","#E0EDFD",["Manufacturing"]],["Retail & Trading","store","#7B2CBF","#F1E5FC",["Retail","Trading","Sales"]],["IT & Technology","laptop","#0C8577","#E0F7F1",["Technology","Developer","Designer"]],["Health & Wellness","heart","#D9540B","#FFF3DC",["Healthcare"]],["Construction & Property","helmet","#A86F00","#E3F0FD",["Real Estate","Home Interiors & Furnishing"]],["Textiles & Apparel","shirt","#C2255C","#FDE7F0",["Tailoring & Apparel","Textiles & Handloom"]],["Education & Childcare","cap","#3B4CC0","#E8EAFC",["Education","Childcare & Learning"]],["Events & Media","camera","#9C36B5","#F7E6FA",["Events & Photography","Marketing"]],["Business Services","brief","#2B5C8A","#E4EEF6",[]]];
const sectOf=m=>(SECT.find(x=>x[4].includes(m.ind))||SECT[SECT.length-1])[0];window.sectOf=sectOf;
const sectList=()=>{const v=visible().filter(m=>m.role!=="BBC Skin Admin"&&m.id!==S.session);return SECT.map(x=>({x,l:v.filter(m=>sectOf(m)===x[0]).sort((a,b)=>a.name.localeCompare(b.name))})).sort((a,b)=>b.l.length-a.l.length)};
const secTile=o=>`<button data-a="sect" data-c="${esc(o.x[0])}" style="background:${o.x[3]}"><i style="color:${o.x[2]}">${ic(o.x[1],34)}</i><b>${esc(o.x[0])}</b><span>(${o.l.length} Member${o.l.length===1?"":"s"})</span></button>`;
VIEW.home=()=>{const m=me(),an=pubAnns()[0],n=upcoming().length,al=SK_ALB[0],top=sectList().filter(o=>o.l.length);
 const kp=(l,v,c,i1,to,act)=>`<button style="background:${c}" data-a="${act||"tab"}" data-n="${to}"><b>${v}</b>${ic(i1,24)}<span>${l}</span></button>`;
 return hdr("BBC App",0,"Beyond Business Community")+`<main class="mh"><div class="mh-wel">${av(m,58)}<div><small>${greet()}</small><b>${esc(m.name)}</b><span>${esc(m.biz)}</span></div></div>${memBanner()}`+
 `<div class="mh-stats">${kp("Members",people().length,"linear-gradient(135deg,#0B2B5E,#0E3F8C)","users","dir")}${kp("Upcoming Events",n,"linear-gradient(135deg,#C02A93,#A61E86)","cal","events")}${kp("New Alerts",unread(),"linear-gradient(135deg,#FF9416,#EC7A0C)","mega","notif","go")}</div>`+
 `<div class="mh-card mh-quick"><div class="gtl">`+TL2("anns","mega","Updates",CL.org,"go")+TL2("notif","bell","Notifications",CL.rose,"go",unread()||"")+TL2("events","cal","Events",CL.grn,null,n||"")+TL2("learn","book","Learning",CL.amb)+`</div></div>`+
 (top.length?`<div class="mh-card"><div class="mh-h"><i style="background:#D6246E">${ic("grid",20)}</i><b>Business Categories</b></div><div class="mh-cats">${top.map(secTile).join("")}</div></div>`:"")+
 (an?`<div class="mh-card"><div class="mh-h"><i style="background:${CL.org}">${ic("mega",20)}</i><b>Latest Announcement</b><button data-a="go" data-n="anns">See all</button></div><div class="mh-ann"><div><b>${esc(an.t)}</b><p>${esc(an.b)}</p><div class="mh-meta"><em>BBC Skin</em>${dstr(an.d)}</div></div></div></div>`:"")+
 pwb+`</main>`+nav()};
A.sect=d=>{A.tab({n:"dir"});U.sect=d.c;U.mpn=20;render()};

const OV=(n,c,i1,t,sub,v)=>`<button data-a="tab" data-n="${n}"><i style="background:${c}">${ic(i1,18)}</i><div class="t">${t}<small>${sub}</small></div><span class="n">${v}</span>${ic("chev",16).replace("<svg ","<svg class=\"c\" ")}</button>`;
ADM.a_dash=()=>{const M=S.members.filter(x=>x.role!=="BBC Skin Admin"),pend=M.filter(isPend),m=me(),
 rep=S.msgs.filter(x=>x.rep).length,dr=S.anns.filter(a=>a.status==="draft").length+S.events.filter(e=>e.status==="draft").length,
 att=pend.slice(0,3).map(p=>`<div class="att2" style="padding:10px 0"><button class="row g" data-a="go" data-n="prof" data-id="${p.id}">${av(p,40)}<div class="g"><b>${esc(p.name)}</b><span>${esc(p.biz)}</span></div></button><button class="rd" style="color:var(--ok);background:#DFF3E8" data-a="decide" data-id="${p.id}" data-n="approved" aria-label="Approve">${ic("check",18)}</button><button class="rd" style="color:var(--err);background:#FCE9E7" data-a="decide" data-id="${p.id}" data-n="rejected" aria-label="Reject">${ic("x",18)}</button></div>`).join("");
 return ahdr("BBC Admin","","BBC Skin control")+`<main class="mh"><div class="mh-wel">${av(m,58)}<div><small>${greet()}</small><b>${esc(m.name)}</b><span>BBC Skin Administrator</span></div></div>`+
`<div class="mh-stats">${[["Members",M.filter(x=>x.status==="approved").length,"linear-gradient(135deg,#0B2B5E,#0E3F8C)","users","a_mem","tab"],["Upcoming Events",upcoming().length,"linear-gradient(135deg,#C02A93,#A61E86)","cal","events","tab"],["Pending Approvals",pend.length,"linear-gradient(135deg,#FF9416,#EC7A0C)","check","a_appr","tab"]].map(x=>`<button style="background:${x[2]}" data-a="${x[5]}" data-n="${x[4]}"><b>${x[1]}</b>${ic(x[3],24)}<span>${x[0]}</span></button>`).join("")}</div>`+
 SC("dash",CL.blu,"Quick actions",null,`<div class="gtl">`+
 TL2("a_newm","plus","Create Member",CL.grn,"newm")+TL2("a_pay","dash","Payments",CL.amb,"plantab")+TL2("a_plan","tag","Memberships",CL.pur,"plantab")+
 TL2("events","cal","Events",CL.pur)+TL2("a_con","mega","Updates",CL.amb)+TL2("notif","bell","Alerts",CL.rose,"go",unread()||"")+TL2("a_set","cog","Settings",CL.navy,"go")+`</div>`)+
 SC("flag",CL.rose,"Needs attention",null,`<div class="ov" style="margin:-12px -14px">`+OV("comm",CL.rose,"chat","Reported messages","Community reports",rep)+OV("a_con",CL.amb,"file","Draft updates","Unpublished items",dr)+OV("a_mem",CL.blu,"users","All members","Status and access",M.length)+OV("a_plan",CL.amb,"bell","Expiring soon","Within 10 days · reminders sent",S.members.filter(x=>x.status==="approved"&&dleft(x)!=null&&dleft(x)<=10).length)+`</div>`)+
 SC("check",CL.org,"Waiting for approval"+(pend.length?" ("+pend.length+")":""),["View all","a_appr"],att||'<div class="emp">No pending registrations ✓</div>')+
 pwb+`</main>`+nav()}}
