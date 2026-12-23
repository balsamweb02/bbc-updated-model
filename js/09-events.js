/* ===== events: poster, gallery, registration link, website past events ===== */
const WEB_SITE="https://skinforum.in",WEB_EVENTS_PAGE="https://skinforum.in/events-list/";
let WEB_EVENTS=[],WEB_STATE="idle";
const okUrl=u=>/^https?:\/\/\S+$/i.test(u||"");
const evUp=d=>{const g=d.gallery||[];return `<label>Event poster / photo <span class="hint" style="font-weight:400">(optional)</span></label>`+(d.poster?`<div class="evp"><img src="${d.poster}" alt=""><button class="ib" data-a="evposterrm" aria-label="Remove poster">${ic("x")}</button></div>`:`<button class="btn l" style="margin-top:0" data-a="evposter">${ic("plus",16)} Upload poster</button>`)
 +`<label>Gallery photos <span class="hint" style="font-weight:400">(optional · up to 8)</span></label>`+(g.length?`<div class="evg">${g.map((x,i)=>`<div><img src="${x}" alt=""><button class="ib" data-a="evgalrm" data-i="${i}" aria-label="Remove photo">${ic("x",14)}</button></div>`).join("")}</div>`:"")+(g.length<8?`<button class="btn l" style="margin-top:6px" data-a="evgal">${ic("plus",16)} Add gallery photo</button>`:"")};
function evImg(f,k){if(!can("publish"))return toast("Only BBC Skin can upload event photos");if(!/^image\//.test(f.type))return toast("Please choose an image");
 const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const M=k==="evposter"?900:700,sc=Math.min(1,M/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext("2d").drawImage(im,0,0,c.width,c.height);const u=c.toDataURL("image/jpeg",.72);
  U.draft=U.draft||{k:"ev"};if(k==="evposter")U.draft.poster=u;else{(U.draft.gallery=U.draft.gallery||[]);if(U.draft.gallery.length<8)U.draft.gallery.push(u)}render();toast("Photo added")};im.onerror=()=>toast("Could not read this image");im.src=r.result};r.readAsDataURL(f)}
const evKeep=()=>{const d=U.draft;if(!d)return false;const g=i=>{const e=$("#"+i);return e?e.value.trim():""};d.t=g("f1");d.date=g("f2");d.time=g("f3");d.loc=g("f4");d.mode=g("f5")||d.mode;d.link=g("f8");d.b=g("f6");d.status=g("f7")||d.status;return true};
const evPick=k=>{if(!need("publish")||!evKeep())return;const fp=$("#fpick");fp.dataset.k=k;fp.accept="image/*";fp.value="";fp.click()};
Object.assign(A,{evposter:()=>evPick("evposter"),evgal:()=>evPick("evgal"),evposterrm:()=>{if(evKeep()){U.draft.poster="";render()}},evgalrm:d=>{if(evKeep()){U.draft.gallery.splice(+d.i,1);render()}}});
const evThumb=e=>e.poster?`<img class="evt" src="${e.poster}" alt="">`:"";
evCard=e=>{const ps=e.regs.map(mb).filter(Boolean),past=e.date<today(),go=e.regs.includes(S.session);
 return `<button class="evc${past?" past":""}" data-a="go" data-n="event" data-id="${e.id}"><div class="evc-top">${e.poster?`<img src="${e.poster}" alt="">`:ic("cal",34)}<span class="evc-date"><b>${esc(e.date.slice(8))}</b>${mon(e.date)}</span>${go?'<span class="evc-go">✓ Going</span>':""}</div><div class="evc-body"><b>${esc(e.t)}</b><span>${ic("cal",14)}<i>${dstr(e.date)}${e.time?" · "+esc(e.time):""}</i></span>${e.loc||e.mode?`<span>${ic("pin",14)}<i>${esc([e.loc,e.mode].filter(Boolean).join(" · "))}</i></span>`:""}<div class="evc-foot"><div class="stack">${ps.slice(0,4).map(m=>av(m,24)).join("")}<small>${ps.length?ps.length+" going":past?"Event over":"Be the first to register"}</small></div><em>View details ›</em></div></div></button>`};
const webCard=e=>`<a class="card" href="${esc(e.url||"#")}" target="_blank" rel="noopener" style="display:block;text-decoration:none;color:inherit">${e.image&&okUrl(e.image)?`<img class="evt" src="${esc(e.image)}" alt="">`:""}<div class="row"><div class="dt"><b>${esc((e.date||"").slice(8,10)||"•")}</b><span>${e.date?mon(e.date):"Web"}</span></div><div class="g"><b>${esc(e.title||"Event")}</b><span>${esc(e.time||"")} ${esc(e.location||"")}</span><small>From our website</small></div></div></a>`;
/* ---- website events (skinforum.in/events-list) ---- */
const _wf=async(u,t)=>{const ac=new AbortController(),id=setTimeout(()=>ac.abort(),t||9000);try{const r=await fetch(u,{signal:ac.signal,cache:"no-store"});if(!r.ok)throw 0;return await r.text()}finally{clearTimeout(id)}};
const _wget=async u=>{try{return await _wf(u)}catch(e){}for(const px of ["https://api.allorigins.win/raw?url=","https://corsproxy.io/?"]){try{return await _wf(px+encodeURIComponent(u))}catch(e){}}throw 0};
const _wd=v=>{if(!v)return"";const m=String(v).match(/(\d{4})-(\d{2})-(\d{2})/);if(m)return m[0];const d=new Date(v);return isNaN(d)?"":d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const _wt=h=>{const t=document.createElement("textarea");t.innerHTML=h||"";return t.value.replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim()};
function _wLD(doc){const out=[];doc.querySelectorAll('script[type="application/ld+json"]').forEach(sc=>{try{const walk=n=>{if(Array.isArray(n))return n.forEach(walk);if(!n||typeof n!=="object")return;if(n["@graph"])walk(n["@graph"]);const ty=[].concat(n["@type"]||[]);if(ty.includes("Event")&&n.name){const loc=n.location&&(n.location.name||(n.location.address&&(n.location.address.addressLocality||n.location.address))||"");out.push({title:_wt(n.name),date:_wd(n.startDate),time:/T(\d{2}:\d{2})/.test(n.startDate||"")?RegExp.$1:"",location:typeof loc==="string"?loc:"",url:n.url||"",image:[].concat(n.image||[])[0]&&([].concat(n.image)[0].url||[].concat(n.image)[0])||""})}if(ty.includes("ItemList")&&n.itemListElement)walk(n.itemListElement);if(n.item)walk(n.item)};walk(JSON.parse(sc.textContent))}catch(e){}});return out}
function _wHTML(doc){const seen=new Set(),out=[];const hrefOk=h=>{try{const u=new URL(h,WEB_EVENTS_PAGE);return u.hostname.replace(/^www\./,"")==="skinforum.in"&&/\/(events?|event-|tribe-events)\/[^?#]+/i.test(u.pathname)&&!/events-list\/?$/i.test(u.pathname)&&!/\/(page|category|tag|feed)\//i.test(u.pathname)?u.href:""}catch(e){return""}};
 doc.querySelectorAll("a[href]").forEach(a=>{const h=hrefOk(a.getAttribute("href"));if(!h||seen.has(h))return;const box=a.closest("article,li,.tribe-events-calendar-list__event,.type-tribe_events,.event,.card,.elementor-post,.post")||a.parentElement;let title=_wt((box&&box.querySelector("h1,h2,h3,h4,.entry-title,.tribe-events-calendar-list__event-title"))?.textContent||a.getAttribute("title")||a.textContent);if(title.length<3||/^(read more|view|details|learn more|more)/i.test(title))return;seen.add(h);const tm=box&&box.querySelector("time[datetime],[datetime]");const txt=_wt(box?box.textContent:"");const dm=txt.match(/(\d{1,2})(?:st|nd|rd|th)?\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?,?\s+(\d{4})/i)||txt.match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})/i);let date=tm?_wd(tm.getAttribute("datetime")):"";if(!date&&dm)date=_wd(dm[0].replace(/(\d)(st|nd|rd|th)/i,"$1"));const im=box&&box.querySelector("img[src]");out.push({title,date,time:"",location:"",url:h,image:im?new URL(im.getAttribute("src"),WEB_EVENTS_PAGE).href:""})});return out}
async function _wTribe(){const t=await _wget(WEB_SITE+"/wp-json/tribe/events/v1/events?per_page=50&start_date=2000-01-01");const j=JSON.parse(t);return(j.events||[]).map(e=>({title:_wt(e.title),date:_wd(e.start_date),time:(e.start_date||"").slice(11,16),location:_wt((e.venue&&e.venue.venue)||""),url:e.url,image:(e.image&&e.image.url)||""}))}
async function loadWebEvents(){if(WEB_STATE==="loading")return;WEB_STATE="loading";let ev=[];
 try{ev=await _wTribe()}catch(e){}
 if(!ev.length){try{const h=await _wget(WEB_EVENTS_PAGE),doc=new DOMParser().parseFromString(h,"text/html");ev=_wLD(doc);if(!ev.length)ev=_wHTML(doc)}catch(e){}}
 const seen=new Set();WEB_EVENTS=ev.filter(x=>x&&x.title&&!seen.has(x.url||x.title)&&seen.add(x.url||x.title)).map(x=>({...x,url:okUrl(x.url)?x.url:WEB_EVENTS_PAGE})).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
 WEB_STATE=WEB_EVENTS.length?"ok":"fail";try{if(U.r.n==="events")render()}catch(e){}}
/* the Events screen: app events first, then website events, always with a link to the website page */
{const _ev=VIEW.events;const wUp=()=>WEB_EVENTS.filter(e=>e.date&&e.date>=today()).sort((a,b)=>a.date.localeCompare(b.date)),wPast=()=>WEB_EVENTS.filter(e=>!e.date||e.date<today());
 const wLink="";
 VIEW.events=()=>{let h=_ev();const u=wUp(),p=wPast();
  let add=(u.length?`<h3>Upcoming from our website</h3>`+u.map(webCard).join(""):"")+(p.length?`<h3>Past events from our website</h3>`+p.map(webCard).join(""):"")+(WEB_STATE==="loading"?`<p class="hint" style="text-align:center">Loading website events…</p>`:"")+wLink;
  /* remove the old built-in "past events from our website" block so events are not listed twice */
  h=h.replace(/<h3>Past events from our website<\/h3>[\s\S]*?(?=<\/main>)/,"");
  return h.replace("</main>",add+"</main>")}}
/* migrate old saved demo data: annual fee is now FEE */
try{let ch=false;S.members.forEach(m=>{if(m.plan&&m.plan.amt&&m.plan.amt!==FEE){m.plan.amt=FEE;ch=true}});(S.payments||[]).forEach(x=>{if(x.amt!==FEE){x.amt=FEE;ch=true}});if(ch)save()}catch(e){}
/* ===== event albums (photos live in the event-photos folder next to this file) ===== */
const SK_N={"2020": 12, "2021": 17, "2022": 16, "2023": 17, "2024": 18, "2025": 10},SK_ALB=Object.keys(SK_N).sort((a,b)=>b-a).map(y=>({id:y,t:y+" Events",p:Array.from({length:SK_N[y]},(_,i)=>"event-photos/"+y+"/"+String(i+1).padStart(2,"0")+".jpg")}));
const skIm=x=>`<img src="${x}" data-sk alt="" loading="lazy">`;
document.addEventListener("error",e=>{const t=e.target;if(t&&t.tagName==="IMG"&&t.hasAttribute("data-sk"))t.style.display="none"},true);

const skCard=a=>`<button class="skt" data-a="go" data-n="album" data-id="${a.id}">${skIm(a.p[0])}<div class="skm"><b>${a.id} Events</b><span>${a.p.length} photos</span></div></button>`;
document.addEventListener("error",e=>{const t=e.target;if(t&&t.tagName==="IMG"&&t.closest&&t.closest(".sls")){const q=t.parentNode;t.remove();q.insertAdjacentHTML("beforeend",'<div class="skmiss">Photo not available</div>')}},true);
let skClose=null;
function skOpen(id,i){if(skClose)return;const a=SK_ALB.find(x=>x.id===id),h=document.querySelector(".phone")||document.body;if(getComputedStyle(h).position==="static")h.style.position="relative";
 let k=i,s=1,tap=0,pinch=null;const o=document.createElement("div");o.className="sklb";o.setAttribute("role","dialog");o.setAttribute("aria-label",a.t+" photo viewer");
 o.innerHTML=`<div class="sltop"><button class="skb skx" aria-label="Back">${ic("back",22)}</button><div class="skn"><span></span><small>${esc(a.t)}</small></div><span class="skb skdl" aria-hidden="true" style="visibility:hidden"></span></div><div class="skmid"><div class="slst">${a.p.map((x,n)=>`<div class="sls"><img data-src="${x}" alt="Photo ${n+1}"></div>`).join("")}</div><button class="skb sknav skprev" aria-label="Previous">‹</button><button class="skb sknav sknext" aria-label="Next">›</button></div><div class="slth">${a.p.map((x,n)=>`<button data-i="${n}" aria-label="Photo ${n+1}">${skIm(x)}</button>`).join("")}</div>`;
 const st=o.querySelector(".slst"),sl=[...o.querySelectorAll(".sls")],th=[...o.querySelectorAll(".slth button")],strip=o.querySelector(".slth"),dl=o.querySelector(".skdl");
 const zoom=n=>{const p=sl[k],im=p.firstChild;n=Math.max(1,Math.min(4,n));
  if(n===1){p.classList.remove("z");st.classList.remove("z");im.style.width="";s=1;return}
  if(s===1){if(!im.offsetWidth)return;im.dataset.w=im.offsetWidth}
  const r=n/s,cx=p.scrollLeft+p.clientWidth/2,cy=p.scrollTop+p.clientHeight/2;p.classList.add("z");st.classList.add("z");im.style.width=im.dataset.w*n+"px";s=n;p.scrollLeft=cx*r-p.clientWidth/2;p.scrollTop=cy*r-p.clientHeight/2};
 const mark=()=>{[k-1,k,k+1].forEach(n=>{const im=sl[n]&&sl[n].firstChild;if(im&&!im.getAttribute("src"))im.src=im.dataset.src});
  o.querySelector(".skn span").textContent=(k+1)+" of "+a.p.length;
  th.forEach((b,n)=>b.classList.toggle("on",n===k));strip.scrollLeft=th[k].offsetLeft-strip.offsetLeft-strip.clientWidth/2+26};
 const show=n=>{zoom(1);k=(n+a.p.length)%a.p.length;st.scrollLeft=k*st.clientWidth;mark()};
 st.addEventListener("scroll",()=>{if(s>1)return;const n=Math.round(st.scrollLeft/st.clientWidth);if(n!==k&&sl[n]){k=n;mark()}},{passive:true});
 const kd=e=>{if(e.key==="Escape"){e.stopImmediatePropagation();close()}if(e.key==="ArrowRight")show(k+1);if(e.key==="ArrowLeft")show(k-1)},rs=()=>{zoom(1);st.scrollLeft=k*st.clientWidth};
 const close=()=>{o.remove();document.removeEventListener("keydown",kd,true);removeEventListener("resize",rs);skClose=null};
 o.addEventListener("click",e=>{e.stopPropagation();const t=e.target;if(t.closest(".skx"))close();else if(t.closest(".skprev"))show(k-1);else if(t.closest(".sknext"))show(k+1);else if(t.closest(".slth button"))show(+t.closest(".slth button").dataset.i);
  else if(t.closest(".sls")){const now=Date.now();if(now-tap<300){zoom(s>1?1:2.5);tap=0}else tap=now}});
 const gap=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
 st.addEventListener("touchstart",e=>{if(e.touches.length===2)pinch={d:gap(e),s}},{passive:true});
 st.addEventListener("touchmove",e=>{if(pinch&&e.touches.length===2){e.preventDefault();zoom(pinch.s*gap(e)/pinch.d)}},{passive:false});
 st.addEventListener("touchend",e=>{if(e.touches.length<2)pinch=null},{passive:true});
 o.addEventListener("touchstart",e=>e.stopPropagation(),{passive:true});
 document.addEventListener("keydown",kd,true);addEventListener("resize",rs);skClose=close;{const nv=h.querySelector(".nav");if(nv)o.style.bottom=nv.offsetHeight+"px"}h.appendChild(o);st.scrollLeft=k*st.clientWidth;mark()}
document.addEventListener("click",e=>{const t=e.target.closest("[data-sk-open]");if(t)skOpen(t.dataset.skOpen,+t.dataset.i)});
try{const D=["Networking Meet","Digital Marketing Workshop","Business Expo 2026","Startup Pitch Evening"];const b=S.events.length;S.events=S.events.filter(e=>!(e.id<=4&&D.includes(e.t)));S.notifs=(S.notifs||[]).filter(n=>!/Networking Meet/.test(n.x||""));if(S.events.length!==b)save()}catch(e){}
{const _ev2=VIEW.events;
 VIEW.events=()=>{let h=S.events.some(e=>e.status==="published")?_ev2().replace(/<h3>(Upcoming|Past events) from our website<\/h3>[\s\S]*?(?=<\/main>)/,""):hdr("Events","","Photo albums")+"<main></main>"+nav();
  return h.replace("</main>",`<h3>Event albums</h3><div class="skg">${SK_ALB.map(skCard).join("")}</div></main>`)};
 VIEW.album=()=>{const a=SK_ALB.find(x=>String(x.id)===String(U.r.id));if(!a)return hdr("Album",1)+`<main>${empty("Album not found.")}</main>`;
  return hdr(a.t,1)+`<main><div class="skh"><span>${a.p.length} photos · tap to view, swipe for more</span></div><div class="skp">${a.p.map((x,i)=>`<button class="skg2" data-sk-open="${a.id}" data-i="${i}" aria-label="Open photo ${i+1}">${skIm(x)}</button>`).join("")}</div></main>`}}
/* ===== admin: add and manage events manually ===== */
{
const ib='width:34px;height:34px;border-radius:50%;background:#EEF2F8;color:#0B2B5E;display:grid;place-items:center;flex:none';
const evSort=()=>[...S.events].sort((a,b)=>(b.date||"").localeCompare(a.date||""));
const evRow=(e,i)=>`<div class="row" style="padding:11px 12px;gap:8px;${i?"border-top:1px solid var(--line)":""}"><div class="g" style="min-width:0;cursor:pointer" data-a="go" data-n="event" data-id="${e.id}"><b style="font-size:14px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(e.t)}</b><div style="display:flex;align-items:center;gap:6px;margin-top:3px;font-size:12px;color:var(--mut)"><span style="flex:none;display:inline-flex">${st(e.status)}</span><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${dstr(e.date)} · ${esc(e.time)} · ${e.regs.length} going</span></div></div><button data-a="tpub" data-k="ev" data-id="${e.id}" style="font-size:12.5px;font-weight:700;color:#1B57C6;padding:6px 4px">${e.status==="published"?"Unpublish":"Publish"}</button><button style="${ib}" data-a="fedit" data-k="ev" data-id="${e.id}" aria-label="Edit">${ic("pen",16)}</button><button style="${ib};color:var(--err);background:#FCE9E7" data-a="fdel" data-k="ev" data-id="${e.id}" aria-label="Delete">${ic("trash",16)}</button></div>`;
/* new events start as "published" so they show to members straight away (admin can change it in the form) */
A.fnew=d=>{if(!need(pf[d.k]))return;U.draft=d.k==="ev"?{k:"ev",status:"published",mode:"In person"}:{k:d.k};U.err={};U.stack.push(U.r);U.r={n:"a_form"};render()};
/* Events screen for the admin: Add event button + every event (published, unpublished, cancelled) with edit / delete */
const _evA=VIEW.events;
VIEW.events=()=>{if(!adm())return _evA();
 const albums=(_evA().match(/<h3>Event albums<\/h3>[\s\S]*?(?=<\/main>)/)||[""])[0],L=evSort();
 return hdr("Events","","Add and manage events")+`<main><button class="btn x" style="margin:0 0 12px" data-a="fnew" data-k="ev">+ Add event</button>`+(L.length?`<div class="lst">${L.map(evRow).join("")}</div>`:empty("No events yet. Tap “Add event” to create one."))+albums+`</main>`+nav()};
}
loadWebEvents=async()=>{WEB_STATE="ok"};
loadWebEvents();
render();
