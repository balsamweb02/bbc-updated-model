/* ===== Catalogue, modelled on the WhatsApp Business catalogue =====
   profile strip  ->  catalogue list  ->  item details  ->  add / edit
   Item: {id, n:name, c:collection, d:description, p:price, link, code, imgs:[], hidden}
   Only the name is required. Hidden items are visible to their owner only. */
const CAT_MAX_PHOTOS=10, CAT_PX=800;

const catCanSee=m=>!!m&&m.role!=="BBC Skin Admin"&&(m.id===S.session||adm()||(m.status==="approved"&&visible().some(x=>x.id===m.id)));
const catItems=m=>(m.cat||[]).filter(c=>!c.hidden||m.id===S.session);
const catFind=key=>{const [mid,iid]=String(key||"").split(":").map(Number),m=mb(mid);if(!catCanSee(m))return {};const it=catItems(m).find(c=>c.id===iid);return it?{m,it}:{m}};
/* older items hold a bare number typed by the user: show it as rupees */
const catPrice=p=>/^\d[\d,]*(\.\d+)?$/.test(p||"")?"₹"+p:(p||"");
const catThumb=(it,cls="")=>`<span class="cat-th ${cls}">${it.imgs&&it.imgs[0]?`<img src="${esc(it.imgs[0])}" alt="">`:ic("bag",26)}</span>`;
const catLink=u=>/^https?:\/\/\S+$/i.test(u||"")?u:"";

/* ---------- section on the business profile ---------- */
function catSection(m){const own=m.id===S.session,items=catItems(m),key=`data-id="${m.id}"`;
 const head=`<h3>Catalogue (${items.length})${items.length?`<button class="more" data-a="go" data-n="${own?"mycat":"catalog"}" ${key}>See all</button>`:""}</h3>`;
 if(!items.length)return head+`<section class="ln"><p class="ln-p ln-m">No catalogue items yet.</p></section>`;
 return head+`<section class="ln"><div class="cat-strip">${items.slice(0,6).map(it=>`<button class="cat-tile" data-a="go" data-n="citem" data-id="${m.id}:${it.id}">${catThumb(it)}<b>${esc(it.n)}</b><small>${esc(catPrice(it.p))||"&nbsp;"}</small></button>`).join("")}</div></section>`}
{const base=profile;profile=function(m,own){const h=base(m,own);return m.role==="BBC Skin Admin"?h:h.replace(/<h3>Catalogue \(\d+\)<\/h3><section class="ln">[\s\S]*?<\/section>/,()=>catSection(m))}}

/* ---------- list of one business ---------- */
const catRow=(m,it)=>`<button class="cat-row" data-a="go" data-n="citem" data-id="${m.id}:${it.id}">${catThumb(it)}<span class="g"><b>${esc(it.n)}</b>${it.d?`<small class="cat-clip">${esc(it.d)}</small>`:""}${it.p?`<em>${esc(catPrice(it.p))}</em>`:""}${it.hidden?'<span class="tag w">Hidden from customers</span>':""}</span>${ic("chev")}</button>`;
VIEW.catalog=()=>{const m=mb(+U.r.id||S.session);if(!catCanSee(m))return hdr("Catalogue",1)+`<main>${empty("Catalogue not available.")}</main>`;
 const own=m.id===S.session,items=catItems(m),groups=new Map();items.forEach(it=>{const k=(it.c||"").trim()||"Other items";(groups.get(k)||groups.set(k,[]).get(k)).push(it)});
 return hdr("Catalogue",1,esc(m.biz))+`<main class="cat-main">${own?`<button class="cat-row cat-add" data-a="catnew"><span class="cat-th">${ic("plus",24)}</span><span class="g"><b>Add new item</b><small>Product or service</small></span></button>`:""}${[...groups].map(([g,l])=>`${groups.size>1?`<h3 class="cat-h">${esc(g)}</h3>`:""}<section class="cat-list">${l.map(it=>catRow(m,it)).join("")}</section>`).join("")||empty(own?"Your catalogue is empty.":"No catalogue items yet.")}</main>`};
/* ---------- all business catalogues (Home > Catalogue) ---------- */
VIEW.cat=()=>{const l=visible().filter(m=>m.role!=="BBC Skin Admin"&&catItems(m).length).sort((a,b)=>(b.id===S.session)-(a.id===S.session)||a.biz.localeCompare(b.biz)),mine=me();
 return hdr("Catalogues",1,"Products and services from members")+`<main class="cat-main">${!adm()&&!catItems(mine).length?`<button class="cat-row cat-add" data-a="catnew"><span class="cat-th">${ic("plus",24)}</span><span class="g"><b>Start your catalogue</b><small>Add your first item</small></span></button>`:""}<section class="cat-list">${l.map(m=>{const n=catItems(m).length;return `<button class="cat-row" data-a="go" data-n="catalog" data-id="${m.id}">${av(m,56)}<span class="g"><b>${esc(m.biz)}</b><small>${m.id===S.session?"Your catalogue":esc(m.ind)}</small><em>${n} item${n>1?"s":""}</em></span>${ic("chev")}</button>`}).join("")}</section>${l.length?"":empty("No catalogues yet.")}</main>`};

/* ---------- item details ---------- */
VIEW.citem=()=>{const {m,it}=catFind(U.r.id);if(!it)return hdr("Item",1)+`<main>${empty("This item is not available.")}</main>`;
 const own=m.id===S.session,p=it.imgs||[],k=`data-id="${m.id}:${it.id}"`;
 return hdr(esc(it.n),1,esc(m.biz))+`<main class="cat-main cat-detail">
${p.length?`<div class="cat-photos"><div class="cat-track" id="cattrack">${p.map((s,i)=>`<img src="${esc(s)}" alt="${esc(it.n)} photo ${i+1} of ${p.length}">`).join("")}</div>${p.length>1?`<button class="cat-nav prev" data-a="catslide" data-n="-1" aria-label="Previous photo">${ic("back")}</button><button class="cat-nav next" data-a="catslide" data-n="1" aria-label="Next photo">${ic("chev")}</button><span class="cat-count" id="catcount">1 / ${p.length}</span>`:""}</div>`:""}
<section class="cat-info"><div class="cat-head">${p.length?"":catThumb(it)}<div><h2>${esc(it.n)}</h2>${it.p?`<div class="cat-price">${esc(catPrice(it.p))}</div>`:""}</div></div>${it.hidden?'<span class="tag w">Hidden from customers</span>':""}${it.d?`<p class="cat-desc">${esc(it.d)}</p>`:""}${catLink(it.link)?`<a class="cat-link" href="${esc(it.link)}" target="_blank" rel="noopener noreferrer">${esc(it.link)}</a>`:""}${it.code?`<small class="cat-code">Item code: ${esc(it.code)}</small>`:""}</section>
${own?`<button class="btn" data-a="catedit" ${k}>Edit item</button><button class="btn l" data-a="cathide" ${k}>${it.hidden?"Show to customers":"Hide item"}</button>`
 :`<button class="cat-biz cat-row" data-a="go" data-n="prof" data-id="${m.id}">${av(m,44)}<span class="g"><b>${esc(m.biz)}</b><small>View business profile</small></span>${ic("chev")}</button><button class="btn" data-a="catask" ${k}>${ic("chat",17)} Message business</button>`}
${it.hidden?"":`<div class="cat-two"><button class="btn l" data-a="catshare" ${k}>${ic("fwd",17)} Share in community</button><button class="btn l" data-a="catcopy" ${k}>${ic("copy",17)} Copy details</button></div>`}
${own?`<button class="btn l cat-del" data-a="catdel" ${k}>${ic("trash",17)} Delete item</button>`:`<p class="hint">Messages are posted in the community chat with a mention. This app has no private messages.</p>`}</main>`};

/* ---------- add / edit ---------- */
VIEW.citemform=()=>{const d=U.draft;if(!d||d.kind!=="cat"){U.r={n:"catalog",id:S.session};return VIEW.catalog()}
 const er=k=>U.err[k]?`<div class="er" role="alert">${U.err[k]}</div>`:"",
 inp=(l,k,ph,max,extra="")=>`<label for="ci_${k}">${l}</label><input class="in ${U.err[k]?"bad":""}" id="ci_${k}" maxlength="${max}" placeholder="${ph}" value="${esc(d[k]||"")}" autocomplete="off" ${extra}>${er(k)}`;
 return hdr(d.id?"Edit item":"Add item",1)+`<main><div class="card"><label>Photos (${d.imgs.length}/${CAT_MAX_PHOTOS})</label><div class="cat-pick">${d.imgs.map((s,i)=>`<span class="cat-th"><img src="${esc(s)}" alt="Photo ${i+1}"><button data-a="catrmimg" data-i="${i}" aria-label="Remove photo ${i+1}">${ic("x",14)}</button></span>`).join("")}${d.imgs.length<CAT_MAX_PHOTOS?`<button class="cat-th cat-plus" data-a="catphoto" aria-label="Add photos">${ic("cam",24)}</button>`:""}</div><input type="file" id="catfile" accept="image/*" multiple hidden>
${inp("Item name","n","Product or service name",150)}${inp("Price (optional)","p","e.g. ₹1,200",40)}<label for="ci_d">Description (optional)</label><textarea class="in" id="ci_d" rows="4" maxlength="5000" placeholder="Describe the item">${esc(d.d||"")}</textarea>${inp("Collection (optional)","c","e.g. Gift boxes",60)}${inp("Link (optional)","link","https://",300,'inputmode="url"')}${inp("Item code (optional)","code","e.g. SKU-001",40)}
<label class="chk"><input type="checkbox" id="ci_hidden" ${d.hidden?"checked":""}> Hide this item from customers</label><button class="btn" data-a="catsave">Save</button></div></main>`};
const CAT_F=["n","p","d","c","link","code"];
const catCollect=()=>{const d=U.draft;if(!d||d.kind!=="cat"||!$("#ci_n"))return;CAT_F.forEach(k=>d[k]=v("ci_"+k));d.hidden=$("#ci_hidden").checked};
const catGo=(n,id)=>{U.stack.push(U.r);U.r={n,id};U.err={};render()};
/* true only if the change really reached browser storage */
const catStore=()=>{try{localStorage.setItem(K,JSON.stringify(S));return true}catch(e){return false}};
const catShrink=file=>new Promise((res,rej)=>{const url=URL.createObjectURL(file),im=new Image();
 im.onload=()=>{const s=Math.min(1,CAT_PX/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);res(c.toDataURL("image/jpeg",.78))};
 im.onerror=()=>{URL.revokeObjectURL(url);rej()};im.src=url});
document.addEventListener("change",async e=>{if(e.target.id!=="catfile")return;const files=[...e.target.files],d=U.draft;if(!d||d.kind!=="cat"||!files.length)return;
 const room=CAT_MAX_PHOTOS-d.imgs.length,add=[];let bad=0;for(const f of files.slice(0,room)){try{add.push(await catShrink(f))}catch(x){bad++}}
 if(U.draft!==d)return;catCollect();d.imgs.push(...add);render();
 if(bad)toast("Some files were not images");else if(files.length>room)toast("Maximum "+CAT_MAX_PHOTOS+" photos")});
document.addEventListener("scroll",e=>{const t=e.target;if(t.id!=="cattrack")return;const c=$("#catcount");if(c)c.textContent=(Math.round(t.scrollLeft/t.clientWidth)+1)+" / "+t.children.length},true);

const catMine=key=>{const r=catFind(key);return r.it&&r.m.id===S.session&&ok()?r:null};
const catText=(m,it)=>[it.n,catPrice(it.p),"From "+m.biz,catLink(it.link)].filter(Boolean).join(" · ");
const catToChat=tx=>{U.cq=tx;U.stack.push(U.r);U.r={n:"comm"};U.sel=0;render();const i=$("#msg");if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}const s=$(".snd");if(s)s.classList.remove("off")};
Object.assign(A,{
 catnew:()=>{if(!ok()||adm())return;U.draft={kind:"cat",imgs:[]};catGo("citemform")},
 catedit:d=>{const r=catMine(d.id);if(!r)return;U.draft={...r.it,kind:"cat",key:d.id,imgs:(r.it.imgs||[]).slice()};catGo("citemform")},
 catphoto:()=>{const f=$("#catfile");f.value="";f.click()},
 catrmimg:d=>{catCollect();U.draft.imgs.splice(+d.i,1);render()},
 catsave:()=>{catCollect();const d=U.draft,m=me();if(!ok()||!d||d.kind!=="cat")return;const t={};CAT_F.forEach(k=>t[k]=(d[k]||"").trim());const e={};
  if(t.n.length<2)e.n="Enter the item name.";if(t.link&&!catLink(t.link))e.link="Enter a full link starting with http:// or https://";U.err=e;if(Object.keys(e).length)return render();
  const before=m.cat.map(c=>({...c})),item={...t,id:d.id||Date.now(),imgs:d.imgs.slice(),hidden:!!d.hidden},i=m.cat.findIndex(c=>c.id===d.id);
  if(i<0)m.cat.push(item);else m.cat[i]=item;
  if(!catStore()){m.cat=before;return toast("Storage is full. Remove some photos and try again.")}
  U.draft=null;toast(i<0?"Item added":"Item updated");A.back()},
 cathide:d=>{const r=catMine(d.id);if(!r)return;r.it.hidden=!r.it.hidden;save();toast(r.it.hidden?"Item hidden from customers":"Item visible to customers");render()},
 catdel:d=>{const r=catMine(d.id);if(!r||!confirm("Delete this item?"))return;r.m.cat=r.m.cat.filter(c=>c.id!==r.it.id);save();toast("Item deleted");A.back()},
 catask:d=>{const {m,it}=catFind(d.id);if(!it||!gate("community"))return;catToChat(`@${m.name} I am interested in "${it.n}"${it.p?" ("+catPrice(it.p)+")":""}. `)},
 catshare:d=>{const {m,it}=catFind(d.id);if(!it||!gate("community"))return;catToChat("🛍️ "+catText(m,it))},
 catcopy:d=>{const {m,it}=catFind(d.id);if(!it)return;const t=catText(m,it);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast("Item details copied"),()=>toast(t))},
 catslide:d=>{const t=$("#cattrack");if(t)t.scrollBy({left:+d.n*t.clientWidth,behavior:"smooth"})}
});
/* ---------- photos on the My catalogue add / edit form ---------- */
const myPhotos=()=>(U.draft&&U.draft.photos)||[];
const myPick=()=>`${myPhotos().map((s,i)=>`<span class="cat-th"><img src="${esc(s)}" alt="Photo ${i+1}"><button data-a="myrmimg" data-i="${i}" aria-label="Remove photo ${i+1}">${ic("x",12)}</button></span>`).join("")}${myPhotos().length<CAT_MAX_PHOTOS?`<button class="cat-th cat-plus" data-a="myphoto" aria-label="Add photo">${ic("cam",20)}</button>`:""}`;
/* repaint only the photo row, so typed text stays */
const myPaint=()=>{const b=$("#mypick");if(b)b.innerHTML=myPick()};
{const base=VIEW.mycat;VIEW.mycat=()=>{let i=0;const l=me().cat;
 return base().replace(/<div class="card"><b>/g,()=>{const it=l[i++];return `<div class="card">${it&&it.imgs&&it.imgs[0]?catThumb(it,"my-th"):""}<b>`})
 .replace('<button class="btn" data-a="itemsave">',b=>`<label>Photo (optional)</label><div class="cat-pick my-pick" id="mypick">${myPick()}</div><input type="file" id="myfile" accept="image/*" multiple hidden>`+b)}}
{const edit=A.itemedit,saveItem=A.itemsave;
 A.itemedit=d=>{edit(d);const it=me().cat.find(x=>x.id===+d.id);U.draft.photos=(it.imgs||[]).slice();myPaint()};
 A.itemsave=d=>{const draft=U.draft=U.draft||{},m=me();saveItem(d);if(U.draft===draft||!draft.photos)return;
  const it=draft.id?m.cat.find(x=>x.id===draft.id):m.cat[m.cat.length-1];if(!it)return;
  const old=it.imgs;it.imgs=draft.photos.slice();if(!catStore()){it.imgs=old;toast("Storage is full. Photo was not saved.")}render()}}
A.myphoto=()=>{const f=$("#myfile");f.value="";f.click()};
A.myrmimg=d=>{U.draft.photos.splice(+d.i,1);myPaint()};
document.addEventListener("change",async e=>{if(e.target.id!=="myfile")return;const files=[...e.target.files];if(!files.length)return;
 const d=U.draft=U.draft||{},add=[];let bad=0;for(const f of files.slice(0,CAT_MAX_PHOTOS-myPhotos().length)){try{add.push(await catShrink(f))}catch(x){bad++}}
 if(U.draft!==d)return;d.photos=[...myPhotos(),...add];myPaint();if(bad)toast("Some files were not images")});
GA.catalog=GA.citem=GA.cat="directory";
RROUTE.catalog=RROUTE.citem=RROUTE.cat=RROUTE.prof;

/* entry points: top options menu and the home search box */
{const base=menuHtml;menuHtml=function(){const h=base();return U.r.n==="comm"?h:h.replace("<hr>",`<button data-a="mgo" data-k="go" data-n="cat">${ic("bag",20)}<span>Catalogues</span></button><hr>`)}}
CMDS.push(["Business catalogues","cat"]);