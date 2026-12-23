/* in-page confirmation: some file viewers and phone previews block the browser's confirm() box */
(()=>{let last=null;const ok=new Set();
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("button,a,[data-a]");if(t&&!t.closest("#cfm"))last=t},true);
window.confirm=msg=>{if(ok.has(msg))return true;const el=last;document.getElementById("cfm")?.remove();
const w=document.createElement("div");w.id="cfm";w.setAttribute("role","alertdialog");w.setAttribute("aria-modal","true");
w.style.cssText="position:fixed;inset:0;z-index:99999;background:rgba(6,20,44,.55);display:flex;align-items:center;justify-content:center;padding:24px";
w.innerHTML='<div style="background:#fff;color:#101828;border-radius:16px;padding:20px;width:100%;max-width:320px;max-height:80vh;overflow:auto"><p style="white-space:pre-line;font-size:14.5px;line-height:1.5;margin:0 0 16px"></p><div style="display:flex;gap:10px;justify-content:flex-end"><button type="button" style="padding:10px 16px;border-radius:10px;border:1px solid #D0D5DD;background:#fff;color:#101828;font-weight:600">Cancel</button><button type="button" style="padding:10px 18px;border-radius:10px;border:0;background:#0B2B5E;color:#fff;font-weight:600">OK</button></div></div>';
w.querySelector("p").textContent=msg;const[no,yes]=w.querySelectorAll("button");
no.onclick=e=>{e.stopPropagation();w.remove();ok.clear()};
yes.onclick=e=>{e.stopPropagation();w.remove();if(!el||!el.isConnected){ok.clear();return}ok.add(msg);el.click();if(!document.getElementById("cfm"))ok.clear()};
document.body.appendChild(w);yes.focus();return false}})();

/* ===== User signup demo: full profile, no payment step, no approval wait.
   Admin "Create Member" and every other screen keep the original workflow. ===== */
function samePhone(a,b){const d=x=>String(x||"").replace(/\D/g,"");return !/[a-z@]/i.test(b)&&d(b).length>=10&&d(a).slice(-10)===d(b).slice(-10)}
{
const ta=(l,id,ph,val)=>`<label for="${id}">${l}</label><textarea class="in ${U.err[id]?"bad":""}" id="${id}" rows="3" placeholder="${ph}">${esc(val||"")}</textarea>${U.err[id]?`<div class="er">${U.err[id]}</div>`:""}`;
const list=t=>String(t||"").split(/[\n,]+/).map(x=>x.trim()).filter(Boolean);
const box=(id,val,on)=>`<div id="${id}w" style="display:${on?"block":"none"}">${fi("Type your work category",id,"e.g. Pottery, Printing","text","box",val)}</div>`;
const after=(h,sel,extra)=>{const i=h.indexOf(`id="${sel}"`),j=h.indexOf("</select>",i)+9;return i<0?h:h.slice(0,j)+extra+h.slice(j)};
const ownCat=d=>d.r6==="Other"?(d.r20||"").trim():d.r6;
const item=d=>(d.r15||"").trim()?{n:d.r15.trim(),c:(d.r19||"").trim()||ownCat(d),p:(d.r16||"").trim(),d:(d.r17||"").trim()}:null;
RS[2]=RS[2].concat("r18","r20");RS[3]=RS[3].concat("r13","r14");RS[4]=(RS[4]||[]).concat("r15","r16","r17","r19");
document.addEventListener("change",e=>{const id=e.target.id,f=id==="r6"?"r20":id==="e4"?"e12":"";if(!f)return;const w=$("#"+f+"w");if(w){w.style.display=e.target.value==="Other"?"block":"none";if(e.target.value==="Other")$("#"+f).focus()}});

const _page=AUTH.register,_next=A.rnext,_fill=A.rfill,_reg=A.register,_to=A.to;
A.to=d=>{if(d.n==="register")U.adm=false;_to(d)};
AUTH.register=()=>{if(U.adm)return _page();
 const d=U.draft||{},s=U.rs,g=k=>d[k]||"",er=k=>U.err[k]?`<div class="er">${U.err[k]}</div>`:"",cats=d.cats||[],terms=`<label class="chk"><input type="checkbox" id="r12" ${d.r12?"checked":""}> I accept the community terms and privacy policy.</label>${er("r12")}`;let b;
 if(s===1)b=photoRow()+fi("Full name","r1","Your full name","text","user",g("r1"))+fi("Email address","r3","you@example.com","email","mail",g("r3"))+fi("Phone number","r4","+91 98765 43210","tel","phone",g("r4"))+fi("Password","r10","Min 6 characters","password","lock",g("r10"))+fi("Confirm password","r11","Repeat password","password","lock",g("r11"));
 else if(s===2)b=fi("Business name","r2","Your business name","text","brief",g("r2"))+fi("Designation","r5","e.g. Founder","text","user",g("r5"))+`<label for="r6">Work category</label><select class="in ${U.err.r6?"bad":""}" id="r6"><option value="">Select work category</option>${IND.map(x=>`<option ${x===g("r6")?"selected":""}>${x}</option>`).join("")}</select>${box("r20",d.r20,d.r6==="Other")}${er("r6")}`+fi("Location","r7","City","text","pin",g("r7"))+fi("BBC member since (optional)","r18","Year, e.g. 2024","tel","shield",g("r18"));
 else if(s===3)b=ta("About business","r8","What does your business do?",g("r8"))+ta("Services offered","r9","One per line, or separated by commas",g("r9"))+ta("What we offer (optional)","r13","Your main offer",g("r13"))+ta("Needed services (optional)","r14","What are you looking for?",g("r14"))+terms;
 else b=`<p class="hint">Catalogue is optional. Add your products or services, or tap Create account to skip.</p>`+cats.map((c,i)=>`<div class="card"><b>${esc(c.n)}</b> <span class="tag">${esc(c.c||"")}</span><p>${esc([c.p,c.d].filter(Boolean).join("\n"))}</p><button class="btn l s" data-a="catrm" data-i="${i}">Remove</button></div>`).join("")
  +fi("Item name","r15","Product or service name","text","box",g("r15"))+fi("Item category","r19","Leave empty to use your work category","text","tag",g("r19"))+fi("Item price","r16","e.g. ₹500","text","tag",g("r16"))+ta("Item description","r17","Describe the item",g("r17"))+`<button class="btn l" data-a="catadd">Add another item</button>`;
 return `<div class="ax"><div class="ah"><button class="ib" data-a="rback" aria-label="Back">${ic("back")}</button><h2>Create your account</h2><p>Step ${s} of 4 · ${["Account","Business","About","Catalogue"][s-1]}</p><div class="prog"><i style="width:${s/4*100}%"></i></div></div><div class="ac">${b}<button class="btn" data-a="${s<4?"rnext":"register"}">${s<4?"Continue":"Create account"}</button><button class="btn l" data-a="rfill">Fill demo details</button></div></div>`};
A.rnext=()=>{if(U.adm)return _next();rcol();const d=U.draft,e=vs(U.rs);
 if(U.rs===1&&!e.r4&&S.members.some(m=>samePhone(m.phone,d.r4||"")))e.r4="This phone number is already registered.";
 if(U.rs===2){if(d.r6==="Other"&&(d.r20||"").trim().length<2)e.r20="Type your work category.";if((d.r18||"").trim()&&!/^(19|20)\d\d$/.test(d.r18.trim()))e.r18="Enter a 4-digit year."}
 U.err=e;if(!Object.keys(e).length)U.rs++;render()};
A.catadd=()=>{rcol();const d=U.draft,c=item(d);if(!c)return toast("Enter the item name first");(d.cats=d.cats||[]).push(c);d.r15=d.r16=d.r17=d.r19="";render()};
A.catrm=d=>{rcol();U.draft.cats.splice(+d.i,1);render()};
A.rfill=()=>{if(U.adm)return _fill();rcol();const n=String(Date.now()).slice(-8);U.draft={img:U.draft.img,r1:"Rohan Mehta",r3:"rohan"+n+"@example.com",r4:"+91 9"+n+"1",r10:"demo123",r11:"demo123",r2:"Mehta Foods",r5:"Founder",r6:"Food & Catering",r7:"Madurai",r18:"2024",r8:"We make packaged snacks and spices.\nWe supply retail shops across Tamil Nadu.",r9:"Snacks\nSpices\nBulk orders",r13:"Fresh batches every week.\nCustom packing available.",r14:"Packaging supplier\nDelivery partner",r15:"Snack gift box",r19:"Snacks",r16:"₹450",r17:"Six varieties of snacks.\nGood for festivals and office gifts.",r12:true,cats:[]};U.err={};render();toast("Demo details filled. You can edit them.")};
A.register=()=>{if(U.adm)return _reg();rcol();const d=U.draft,g=k=>(d[k]||"").trim();
 for(const s of [1,2,3]){const e=vs(s);if(Object.keys(e).length){U.rs=s;U.err=e;return render()}}
 const now=Date.now(),cats=[...(d.cats||[])],last=item(d);if(last)cats.push(last);
 S.members.push({id:now,name:g("r1"),biz:g("r2"),email:g("r3"),phone:g("r4"),desig:g("r5"),ind:ownCat(d),loc:g("r7"),desc:g("r8"),services:list(d.r9),offer:g("r13"),need:g("r14"),cat:cats.map((x,i)=>Object.assign({id:now+i+1},x)),img:d.img||"",since:g("r18")||String(new Date().getFullYear()),status:"approved",role:"Member",visible:true,lastActive:now,pw:d.r10,by:"self",
  plan:{demo:true,legacy:true,amt:FEE,days:DAYS,method:"Demo",ref:"",txn:"DEMO"+now,paidOn:now,start:now,end:now+DAYS*DAY,payStatus:"verified"}});
 lg("New demo account: "+g("r1"));U.draft={lg1:g("r3")};U.err={};U.rs=1;U.stack=[];save();U.r={n:"note"};render()};
AUTH.note=()=>`<div class="ctr"><span class="tag ok" style="font-size:14px;padding:8px 16px">Account created</span><h2 style="margin-top:14px;color:var(--navy)">Please note</h2><div class="card" style="text-align:left;max-width:320px"><p><b>1. Payment:</b> after creating your account, you pay the ${PLAN_NAME} fee of ${inr(FEE)}.</p><p><b>2. Admin approval:</b> wait for the BBC Skin admin to approve your account.</p><p><b>3. Access:</b> only after approval can you use the BBC app.</p><p class="hint">For this demo, payment and approval are skipped. You can log in now.</p></div><button class="btn" data-a="notego">Continue to login</button></div>`;
A.notego=()=>{U.r={n:"login"};render()};

const _ed=VIEW.edit,_sp=A.saveprof;
VIEW.edit=()=>{const m=me(),custom=!IND.includes(m.ind);let h=_ed();
 for(const id of ["e8","e9","e10"])h=h.replace(new RegExp(`<label for="${id}">[^<]*</label><input [^>]*id="${id}"[^>]*>`),()=>id==="e8"?ta("Services offered (one per line, or commas)","e8","",m.services.join("\n")):id==="e9"?ta("What we offer","e9","",m.offer):ta("Needed services","e10","",m.need));
 if(custom)h=h.replace(/<option\s*>Other<\/option>/,"<option selected>Other</option>");
 return after(h,"e4",box("e12",custom?m.ind:"",custom||m.ind==="Other"))};
A.saveprof=()=>{const m=me(),other=v("e4")==="Other",own=v("e12").trim(),services=list(v("e8"));
 if(other&&own.length<2)return toast("Type your work category");
 const ok=v("e1").trim().length>1&&v("e2").trim().length>1&&v("e7").trim().length>=10;_sp();if(ok){m.services=services;if(other)m.ind=own;save();render()}};
/* accounts made with the previous demo file: mark them as demo and drop the placeholder payment */
S.members.forEach(m=>{if(m.by==="self"&&m.plan&&m.plan.legacy&&!m.plan.demo){m.plan.demo=true;S.payments=S.payments.filter(x=>x.memberId!==m.id)}});save();
}

/* ===== fixes: keep typed text, unique email/phone, remove duplicates, dark catalogue ===== */
{
/* Show/Hide only switches the field type, so nothing typed is lost */
A.eye=()=>{U.pwv=!U.pwv;$("#lg2").type=U.pwv?"text":"password";$('[data-a="eye"]').textContent=U.pwv?"Hide":"Show"};
const keepOn=(name,ids)=>{const f=A[name];A[name]=d=>{const before=ids.map(i=>v(i));f(d);ids.forEach((i,n)=>{const el=$("#"+i);if(el&&!el.value)el.value=before[n]})}};
keepOn("login",["lg1","lg2"]);keepOn("fgreset",["fg3","fg4"]);
/* Edit profile keeps unsaved typing when the screen redraws (e.g. after changing the photo) */
const _r=render;render=function(){const typed=U.r.n==="edit"&&$("#e1")?[...document.querySelectorAll('.phone [id^="e"]')].filter(e=>/^e\d+$/.test(e.id)).map(e=>[e.id,e.value]):[];
 _r();if(U.r.n==="edit"){typed.forEach(([i,x])=>{const el=$("#"+i);if(el)el.value=x});const w=$("#e12w");if(w)w.style.display=v("e4")==="Other"?"block":"none"}
 if(U.r.n==="register")document.querySelectorAll(".phone .card").forEach(c=>{if(c.firstElementChild&&c.firstElementChild.tagName==="B")c.classList.add("catc")})};
/* one email and one phone number per account */
const mail=x=>String(x||"").trim().toLowerCase();
const taken=()=>{const d=U.draft||{},e={};if(S.members.some(m=>mail(m.email)===mail(d.r3)))e.r3="This email is already registered.";if(S.members.some(m=>samePhone(m.phone,d.r4||"")))e.r4="This phone number is already registered.";return e};
for(const name of ["rnext","register"]){const f=A[name];A[name]=d=>{if(name==="register"||U.rs===1){rcol();const e=taken();if(Object.keys(e).length){U.rs=1;U.err=e;return render()}}f(d)}}
/* demo fill gives a different person each time */
const P=[["Rohan Mehta","Mehta Foods","Food & Catering","Madurai","Snack gift box","₹450"],["Divya Kumar","Divya Clay Studio","Manufacturing","Puducherry","Clay water pot","₹350"],["Arun Selvam","Arun Green Farms","Organic Food & Agriculture","Villupuram","Vegetable basket","₹450"],["Nisha Raman","Nisha Design House","Designer","Chennai","Logo design pack","₹2,500"],["Vijay Anand","Anand Tech Services","Technology","Trichy","Business website","₹8,000"],["Sara Joseph","Joseph Learning Centre","Education","Coimbatore","Weekend course","₹1,200"]];
const _fill=A.rfill;A.rfill=()=>{_fill();if(U.adm)return;const used=n=>S.members.some(m=>m.name.toLowerCase()===n.toLowerCase());
 let k=1,x;while(!(x=P.find(q=>!used(q[0]+(k>1?" "+k:"")))))k++;const n=k>1?" "+k:"",d=U.draft;
 Object.assign(d,{r1:x[0]+n,r2:x[1]+n,r3:x[0].split(" ")[0].toLowerCase()+String(Date.now()).slice(-6)+"@example.com",r6:x[2],r7:x[3],r15:x[4],r19:"",r16:x[5],r8:x[1]+" is a local business in "+x[3]+".\nWe serve homes and businesses nearby.",r9:x[4]+"\nCustom orders",r17:"Made to order.\nAsk us for bulk prices."});render()};
/* remove duplicate accounts already saved (only signed-up ones; newest copy is kept) */
const seen=new Set(),keys=m=>[m.email&&"e:"+mail(m.email),m.phone&&"p:"+String(m.phone).replace(/\D/g,"").slice(-10),"n:"+mail(m.name)+"|"+mail(m.biz)].filter(Boolean),gone=new Map();
[...S.members.filter(m=>!m.by),...S.members.filter(m=>m.by).sort((a,b)=>b.id-a.id)].forEach(m=>{const hit=m.by&&keys(m).find(k=>seen.has(k));if(hit)return gone.set(m.id,1);keys(m).forEach(k=>seen.add(k))});
if(gone.size){S.members=S.members.filter(m=>!gone.has(m.id));S.payments=S.payments.filter(x=>!gone.has(x.memberId));S.msgs=S.msgs.filter(x=>!gone.has(x.by));if(gone.has(S.session))S.session=null;save()}
}