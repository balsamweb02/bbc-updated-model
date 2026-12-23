/* ---------- Render ---------- */
function render(){const r=U.r;let h;
 if(AUTH[r.n])h=AUTH[r.n]();
 else if(!ok()){const mm=me();U.r={n:mm&&mm.status==="expired"?"expired":"login"};h=AUTH[U.r.n]()}
 else if(r.n.slice(0,2)==="a_"&&!adm()){U.r={n:"home"};h=VIEW.home()}
 else if(!VIEW[r.n]&&!ADM[r.n]){U.r={n:adm()?"a_dash":"home"};h=adm()?ADM.a_dash():VIEW.home()}
 else h=ADM[r.n]?ADM[r.n]():(restrictedFeat()?VIEW.restricted():VIEW[r.n]());
 $("#app").innerHTML=h;const key=U.r.n+(U.r.id||""),ph=$(".phone");ph.classList.toggle("dk",["pending","rejected","suspended","expired"].includes(U.r.n));
 if(key!==U.lk){U.lk=key;const ap=$("#app");if(ap.animate)ap.animate([{opacity:0,transform:"translateX(16px)"},{opacity:1,transform:"none"}],{duration:200,easing:"ease-out"})}
 const f=$("#feed");if(f){f.scrollTop=U.ks!=null?U.ks:f.scrollHeight;U.ks=null}const mm=$("#msg");if(mm&&U.cq)mm.value=U.cq;const sn=$(".snd");if(sn&&!(mm&&mm.value.trim())&&!U.att.length&&!U.pimg)sn.classList.add("off")}
const to=n=>{U.r={n};U.stack=[];U.err={};render()},v=id=>($("#"+id)||{}).value||"";
const gate=a=>{if(!can(a)){toast("Access blocked: approved members only");return false}return true};
const home=()=>adm()?"a_dash":"home";
function enter(m){if(m.status==="pending"&&!payOk(m)){S.session=null;save();U.draft={lg1:m.email};to("login");U.err={lg2:"Payment is required before an account can be approved or used. Please complete registration with payment, or contact BBC Skin."};render();return}if(m.status==="approved"){if(m.deact==="self"){m.deact=null;m.lastActive=Date.now();save();toast("Welcome back! Your profile is active again.")}else if(m.deact)toast("Your profile is deactivated by BBC Skin and hidden from the directory.");U.draft=null;U.err={};U.r={n:can("settings")?"a_dash":"home"};U.stack=[];render()}else to(m.status==="rejected"?"rejected":m.status==="suspended"?"suspended":m.status==="expired"?"expired":"pending")}
const refresh=()=>{if(U.r.n!=="comm")return;const f=$("#feed"),near=!f||f.scrollHeight-f.scrollTop-f.clientHeight<140,had=document.activeElement&&document.activeElement.id==="msg";U.cq=v("msg");U.ks=near?null:f.scrollTop;render();if(had){const i=$("#msg");if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}};
const keep=()=>{const f=$("#feed");U.ks=f?f.scrollTop:null;U.cq=v("msg")};
/* ---------- Actions ---------- */
const GA={prof:"directory",event:"events",res:"learning",anns:"community"};
const A={
to:d=>{U.draft=null;U.rs=1;U.err={};to(d.n)},
eye:()=>{const l1=v("lg1");U.pwv=!U.pwv;U.draft={lg1:l1};render()},
quick:d=>{const m=S.members.find(x=>x.email===(d.n==="admin"?"admin@bbc.demo":"member@bbc.demo"));if(!m)return toast("Demo account missing. Use Reset demo data.");S.session=m.id;save();enter(m)},
login:()=>{const id=v("lg1").trim().toLowerCase(),p=v("lg2");U.err={};U.draft={lg1:id};if(!id)U.err.lg1="Enter your email or mobile number.";if(!p)U.err.lg2="Enter your password.";
 if(!Object.keys(U.err).length){const m=S.members.find(x=>x.email.toLowerCase()===id||samePhone(x.phone,id));if(!m||m.pw!==p)U.err.lg2="Incorrect email/mobile or password.";else{S.session=m.id;save();return enter(m)}}render()},
fgstart:()=>{U.fg={s:1};to("forgot")},
fgexit:()=>{U.fg=null;to("login")},
fgback:()=>{const f=U.fg||{s:1};U.err={};if(f.s>1){f.s=1;f.otp=null;f.verified=false;render()}else{U.fg=null;to("login")}},
fgsend:()=>{const id=v("fg1").trim().toLowerCase(),f=U.fg||(U.fg={s:1});U.err={};f.id=id;
 if(!id){U.err.fg1="Enter your email or mobile number.";return render()}
 const m=S.members.find(x=>x.email.toLowerCase()===id||(x.phone&&x.phone.replace(/\s/g,"")===id.replace(/\s/g,"")));
 if(!m){U.err.fg1="No account found with this email or mobile number.";return render()}
 const em=id.includes("@"),mask=em?m.email.replace(/^(.).*(@.*)$/,"$1•••$2"):"•••• •••• "+String(m.phone).replace(/\D/g,"").slice(-4);
 Object.assign(f,{s:2,mid:m.id,mask,otp:String(Math.floor(100000+Math.random()*900000)),exp:Date.now()+300000,tries:0});toast("OTP sent (demo)");render()},
fgresend:()=>{const f=U.fg;if(!f||f.s!==2)return;U.err={};f.otp=String(Math.floor(100000+Math.random()*900000));f.exp=Date.now()+300000;f.tries=0;toast("New OTP sent (demo)");render()},
fgverify:()=>{const f=U.fg;if(!f||f.s!==2)return;const o=v("fgo").replace(/\D/g,"");U.err={};
 if(o.length!==6)U.err.fgo="Enter the 6-digit OTP.";
 else if(Date.now()>f.exp)U.err.fgo="This OTP has expired. Tap Resend OTP.";
 else if(o!==f.otp){f.tries++;U.err.fgo=f.tries>=5?"Too many wrong attempts. Tap Resend OTP to get a new one.":"Incorrect OTP. Please try again.";if(f.tries>=5)f.otp="x"}
 else{f.s=3;f.verified=true}
 render()},
fgreset:()=>{const f=U.fg;if(!f||f.s!==3||!f.verified)return;const a=v("fg3"),b=v("fg4");U.err={};
 if(a.length<6)U.err.fg3="Use at least 6 characters.";else if(a!==b)U.err.fg4="Passwords do not match.";
 if(Object.keys(U.err).length)return render();
 const m=S.members.find(x=>x.id===f.mid);if(!m){U.fg=null;return to("login")}
 m.pw=a;save();U.fg=null;U.draft={lg1:m.email};to("login");toast("Password changed. Please log in with your new password.")},
rnext:()=>{rcol();const e=vs(U.rs);U.err=e;if(!Object.keys(e).length)U.rs++;render()},
rback:()=>{rcol();U.err={};if(U.rs>1){U.rs--;render()}else{U.rs=1;U.draft=null;to("login")}},
rfill:()=>{U.draft={r1:"Rohan Mehta",r2:"Mehta Foods",r3:"rohan"+(Date.now()%100000)+"@example.com",r4:"+91 98765 43210",r5:"Founder",r6:"Manufacturing",r7:"Madurai",r8:"Packaged snacks and spices for retail partners.",r9:"Snacks, Spices",r10:"demo123",r11:"demo123",r12:true};U.err={};render();toast("Sample details filled")},
register:()=>{rcol();const e=vs(3);U.err=e;if(Object.keys(e).length)return render();const d=U.draft,g=k=>(d[k]||"").trim();
 const m={id:Date.now(),name:g("r1"),biz:g("r2"),email:g("r3"),phone:g("r4"),desig:g("r5"),ind:d.r6,loc:g("r7"),desc:g("r8"),services:g("r9").split(",").map(s=>s.trim()).filter(Boolean),offer:"",need:"",cat:[],img:d.img||"",since:String(new Date().getFullYear()),status:"pending",role:"Pending User",visible:true,pw:d.r10};
 S.members.push(m);S.session=m.id;save();U.draft=null;U.err={};U.rs=1;to("pending")},
check:()=>{const m=me();if(m?.status==="approved")return enter(m);if(m?.status==="rejected")return to("rejected");toast("Still pending. An administrator has not decided yet.")},
logout:()=>{S.session=null;save();U.draft=null;to("splash")},
reset:()=>{if(!confirm("Reset all demo data?"))return;localStorage.removeItem(K);S=seed();fix();U.draft=null;to("splash");toast("Demo data reset")},
tab:d=>{if(!ok()&&d.n!=="me")return;U.sel=0;U.tray=false;U.rp=0;U.r={n:d.n};U.stack=[];U.q="";U.ind="";U.loc="";U.rc="All";U.mst="";U.act="";render()},
exit:()=>{U.emo=false;U.typing="";U.typingBy=0;U.sel=0;U.tray=false;U.rp=0;A.tab({n:home()})},
cmd:d=>["comm","dir","events","learn","me"].includes(d.n)?A.tab(d):A.go(d),
go:d=>{if(!ok())return;const a=GA[d.n];if(a&&!gate(a))return;if(d.n==="edit"||d.n==="mycat")U.draft=null;U.stack.push(U.r);U.r={n:d.n,id:d.id};U.q="";U.err={};render()},
back:()=>{U.r=U.stack.pop()||{n:home()};U.draft=null;U.q="";render()},
indf:d=>{U.ind=d.n==="All"?"":d.n;U.q=v("q")||U.q;render()},
seg:d=>{U.seg=d.n;render()},rc:d=>{U.rc=d.n;render()},af:d=>{U.af=d.n;render()},ac:d=>{U.ac=d.n;render()},mstf:d=>{U.mst=d.n;render()},
reg:d=>{if(!gate("events"))return;const e=S.events.find(x=>x.id===+d.id);if(e.date<today())return toast("This event has ended");if(e.regs.includes(S.session))return toast("You are already registered");e.regs.push(S.session);notify("event","Registration confirmed",e.t+" · "+dstr(e.date));save();toast("You are registered");render()},
openres:()=>toast("Demo resource: no external link is connected"),
read:d=>{const n=S.notifs.find(x=>String(x.id)===d.id);if(n)n.read=true;save();render()},readall:()=>{S.notifs.forEach(n=>n.read=true);save();render()},
tgl:d=>{if(d.n==="vis")me().visible=!me().visible;else S.pref[d.n]=!S.pref[d.n];save();render()},
saveprof:()=>{const m=me(),g=i=>v(i).trim();if(g("e1").length<2||g("e2").length<2)return toast("Business and owner names are required");if(g("e7").length<10)return toast("Add a longer business description");
 Object.assign(m,{biz:g("e1"),name:g("e2"),desig:g("e3"),ind:v("e4"),loc:g("e5"),desc:g("e7"),services:g("e8").split(",").map(s=>s.trim()).filter(Boolean),offer:g("e9"),need:g("e10")});save();toast("Profile saved");A.back()},
itemsave:()=>{const m=me(),n=v("c1").trim(),c=v("c2").trim(),d=v("c3").trim(),p=v("c4").trim();if(!n||!c||d.length<5)return toast("Name, category and description are required");const id=U.draft?.id;
 if(id){const it=m.cat.find(x=>x.id===id);if(it)Object.assign(it,{n,c,d,p})}else m.cat.push({id:Date.now(),n,c,d,p});U.draft=null;save();toast("Catalogue updated");render()},
itemedit:d=>{const it=me().cat.find(x=>x.id===+d.id);U.draft={id:it.id,n:it.n,c:it.c,d:it.d,p:it.p};render()},
itemdel:d=>{if(!confirm("Delete this item?"))return;const m=me();m.cat=m.cat.filter(x=>x.id!==+d.id);save();render()},
/* chat */
mention:d=>{const m=mb(+d.id);if(!m||!gate("community"))return;U.cq="@"+m.name+" ";U.stack=[];U.sel=0;U.r={n:"comm"};render();const i=$("#msg");if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},
sel:d=>{keep();U.sel=U.sel===+d.id?0:+d.id;render()},
rply:d=>{keep();U.rp=+d.id;U.sel=0;U.ks=null;render();const i=$("#msg");if(i)i.focus()},rpx:()=>{keep();U.rp=0;render()},
tray:()=>{keep();U.tray=!U.tray;U.emo=false;U.ks=null;render()},
pick:d=>{keep();const fp=$("#fpick");
 if(d.n==="photo"){fp.dataset.k="img";fp.accept="image/*";fp.value="";U.tray=false;U.ks=null;render();fp.click();return}
 if(d.n==="regimg"){rcol();fp.dataset.k="regimg";fp.accept="image/*";fp.value="";fp.click();return}
 if(d.n==="avatar"){fp.dataset.k="avatar";fp.accept="image/*";fp.value="";fp.click();return}
 if(d.n==="doc"){fp.dataset.k="doc";fp.accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx";fp.value="";U.tray=false;U.ks=null;render();fp.click();return}
 if(d.n==="opp")U.ty="Opportunity";if(d.n==="act")U.ty="Activity";if(d.n==="clear"){U.ty="Message";U.att=[];U.pimg=""}U.tray=false;U.ks=null;render()},
fwd:d=>{if(!gate("community"))return;const x=S.msgs.find(y=>y.id===+d.id);if(!x)return;S.msgs.push({id:Date.now(),by:S.session,ts:Date.now(),ty:"Message",tx:x.tx,att:x.att||[],img:x.img,fw:mb(x.by)?.name||"Member"});U.sel=0;U.ks=null;save();toast("Forwarded to the community");render()},
react:d=>{const x=S.msgs.find(y=>y.id===+d.id);if(!x)return;x.re=x.re||{};const a=x.re[d.e]=x.re[d.e]||[],i=a.indexOf(S.session);if(i>=0)a.splice(i,1);else a.push(S.session);keep();U.sel=0;save();render()},
emo:()=>{keep();U.emo=!U.emo;U.tray=false;U.ks=null;render()},
ins:d=>{keep();U.cq=(U.cq||"")+d.e;U.ks=null;render();const i=$("#msg");if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},
jump:()=>{const f=$("#feed");if(f)f.scrollTop=f.scrollHeight},
autoReply:x=>{const my=S.session,mm=(x.tx||"").match(/@([A-Z][a-zA-Z]+(?: [A-Z][a-zA-Z]+)?)/),pool=people().filter(p=>p.id!==my);let who=mm&&pool.find(p=>p.name===mm[1]);const ment=!!who;if(!who)who=pool[Math.floor(Math.random()*pool.length)];if(!who)return;
 const arr=CANNED[x.ty]||CANNED.Message,txt=ment?`Thanks for the mention, ${mb(my).name.split(" ")[0]}! Happy to talk details here in the community.`:arr[Math.floor(Math.random()*arr.length)];
 setTimeout(()=>{if(S.session!==my)return;U.typing=who.name.split(" ")[0];U.typingBy=who.id;refresh()},900);
 setTimeout(()=>{if(S.session!==my)return;U.typing="";U.typingBy=0;S.msgs.push({id:Date.now(),by:who.id,ts:Date.now(),ty:"Message",tx:txt,att:[],rp:x.id});if(S.pref.msgs&&U.r.n!=="comm")notify("msg","Community activity",who.name+" replied in the community.");save();refresh()},2700)},
copy:d=>{const x=S.msgs.find(y=>y.id===+d.id);try{navigator.clipboard.writeText(x.tx||"")}catch(e){}toast("Message copied");keep();U.sel=0;render()},
mdel:d=>{const x=S.msgs.find(y=>y.id===+d.id);if(!x||x.by!==S.session)return toast("You can delete only your own messages");if(!confirm("Delete this message?"))return;keep();S.msgs=S.msgs.filter(y=>y!==x);U.sel=0;save();toast("Message deleted");render()},
report:d=>{const x=S.msgs.find(y=>y.id===+d.id);if(x){x.rep=true;save();keep();U.sel=0;toast("Reported to BBC Skin");render()}},
send:()=>{if(!gate("community"))return;if(U.rec)return A.vstop();const t=v("msg").trim();if(!t&&!U.att.length&&!U.pimg&&!U.ed)return A.vrec();if(t.length>500)return toast("Keep messages under 500 characters");
 if(U.ed){const o=S.msgs.find(y=>y.id===U.ed);if(o&&t){o.tx=t;o.ed=1}U.ed=0;U.cq="";U.sel=0;save();render();return}
 const nx={id:Date.now(),by:S.session,ts:Date.now(),ty:U.ty,tx:t,att:U.att.slice(),img:U.pimg||"",rp:U.rp||0};S.msgs.push(nx);U.att=[];U.pimg="";U.cq="";U.ty="Message";U.rp=0;U.tray=false;U.emo=false;U.sel=0;U.ks=null;save();render();const i=$("#msg");if(i)i.focus();A.autoReply(nx)},
/* admin */
decide:d=>{if(!need("approve"))return;const m=mb(+d.id);if(prot(m))return toast("The administrator account is protected");const ap=d.n==="approved";if(!confirm((ap?"Approve ":"Reject ")+m.name+"?"))return;m.status=d.n;m.role=ap?"Member":"Pending User";lg((ap?"Approved ":"Rejected ")+m.name);save();toast(ap?"Member approved":"Registration rejected");render()},
msus:d=>{if(!need("members"))return;const m=mb(+d.id);if(prot(m))return toast("The administrator account is protected");const n=m.status==="suspended"?"approved":"suspended";if(!confirm((n==="suspended"?"Suspend ":"Restore ")+m.name+"?"))return;m.status=n;lg((n==="suspended"?"Suspended ":"Restored ")+m.name);save();toast(n==="suspended"?"Member suspended":"Member restored");render()},
qmod:()=>{U.ac="mod";A.tab({n:"a_con"})},qdraft:()=>{U.ac="ann";A.tab({n:"a_con"})},
qnew:d=>{U.stack=[{n:"a_con"}];A.fnew(d)},
fnew:d=>{if(!need(pf[d.k]))return;U.draft={k:d.k};U.err={};U.stack.push(U.r);U.r={n:"a_form"};render()},
fedit:d=>{if(!need(pf[d.k]))return;const it=gl(d.k).find(x=>x.id===+d.id),k=d.k;U.draft=k==="ann"?{k,id:it.id,t:it.t,b:it.b,status:it.status}:k==="ev"?{k,id:it.id,t:it.t,date:it.date,time:it.time,loc:it.loc,mode:it.mode,b:it.desc,status:it.status,link:it.link||"",poster:it.poster||"",gallery:(it.gallery||[]).slice()}:{k,id:it.id,t:it.t,ty:it.ty,cat:it.cat,b:it.d,status:it.status,file:it.file||null};U.err={};U.stack.push(U.r);U.r={n:"a_form"};render()},
fsave:()=>{const d=U.draft,k=d.k;if(!need(pf[k]))return;const g=i=>v(i).trim(),e={};d.t=g("f1");d.b=g("f6");d.status=v("f7");
 if(k==="ev"){d.date=v("f2");d.time=v("f3");d.loc=g("f4");d.mode=v("f5");d.link=g("f8")}if(k==="res"){d.ty=v("f2");d.cat=g("f3")}
 if(d.t.length<3)e.f1="Title is required (min 3 characters).";if(k==="ev"){if(!d.date)e.f2="Date is required.";if(!d.time)e.f3="Time is required.";if(!d.loc)e.f4="Location is required.";if(d.link&&!/^https?:\/\/\S+$/i.test(d.link))e.f8="Enter a full link starting with http:// or https://"}if(k==="res"&&!d.cat)e.f3="Category is required.";if(d.b.length<5)e.f="Please add a description (min 5 characters).";
 U.err=e;if(Object.keys(e).length)return render();const L=gl(k);let it=d.id&&L.find(x=>x.id===d.id);if(!it){it={id:Date.now()};if(k==="ev")it.regs=[];L.push(it)}
 if(k==="ann")Object.assign(it,{t:d.t,b:d.b,status:d.status,d:it.d||today()});if(k==="ev")Object.assign(it,{t:d.t,date:d.date,time:d.time,loc:d.loc,mode:d.mode,desc:d.b,status:d.status,link:d.link||"",poster:d.poster||"",gallery:d.gallery||[]});if(k==="res")Object.assign(it,{t:d.t,ty:d.ty,cat:d.cat,d:d.b,status:d.status,file:d.file||null});
 if(d.status==="published"&&k!=="res")notify(k==="ann"?"ann":"event",k==="ann"?"New announcement":"New official event",d.t);lg((d.id?"Updated ":"Created ")+{ann:"announcement",ev:"event",res:"resource"}[k]+": "+d.t);save();toast("Saved");U.draft=null;A.back()},
tpub:d=>{const k=d.k;if(!need(pf[k]))return;const it=gl(k).find(x=>x.id===+d.id),on=it.status==="published";it.status=on?(k==="ev"?"unpublished":"archived"):"published";if(!on&&k!=="res")notify(k==="ann"?"ann":"event",k==="ann"?"New announcement":"New official event",it.t);lg((on?"Unpublished ":"Published ")+it.t);save();toast(on?"Removed from member view":"Published to members");render()},
fdel:d=>{if(!need(pf[d.k]))return;if(!confirm("Delete this item permanently?"))return;const L=gl(d.k),i=L.findIndex(x=>x.id===+d.id);lg("Deleted "+L[i].t);L.splice(i,1);save();toast("Deleted");render()},
mmod:d=>{if(!need(d.n==="suspend"?"members":"moderate"))return;const x=S.msgs.find(y=>y.id===+d.id);if(!x)return;keep();if(d.n==="remove"){if(!confirm("Remove this message from the community?"))return;S.msgs=S.msgs.filter(y=>y!==x);lg("Removed a message by "+(mb(x.by)?.name||"member"))}else if(d.n==="dismiss"){x.rep=false;lg("Dismissed a report")}else{const s=mb(x.by);if(prot(s))return toast("The administrator account is protected");if(!confirm("Suspend "+s.name+"?"))return;s.status="suspended";lg("Suspended "+s.name+" (moderation)")}U.sel=0;save();toast("Done");render()},
ptg:d=>{if(!need("settings"))return;if(d.r==="BBC Skin Admin")return toast("Admin permissions are locked");S.perms[d.r][d.n]=!S.perms[d.r][d.n];lg("Permission “"+d.n+"” "+(S.perms[d.r][d.n]?"granted to ":"removed from ")+d.r);save();render()}};
/* registration helpers */
const RS={1:["r1","r3","r4","r10","r11"],2:["r2","r5","r6","r7"],3:["r8","r9","r12"]};
const rcol=()=>{U.draft=U.draft||{};(RS[U.rs]||[]).forEach(i=>{const el=$("#"+i);if(el)U.draft[i]=el.type==="checkbox"?el.checked:el.value})};
const vs=s=>{const d=U.draft,e={},g=k=>(d[k]||"").trim();
 if(s===1){if(g("r1").length<2)e.r1="Enter your full name.";if(!/^\S+@\S+\.\S+$/.test(g("r3")))e.r3="Enter a valid email address.";else if(S.members.some(m=>m.email.toLowerCase()===g("r3").toLowerCase()))e.r3="This email is already registered.";if(g("r4").replace(/\D/g,"").length<10)e.r4="Enter a valid phone number.";if((d.r10||"").length<6)e.r10="Use at least 6 characters.";if(d.r10!==d.r11)e.r11="Passwords do not match."}
 if(s===2){if(g("r2").length<2)e.r2="Enter your business name.";if(g("r5").length<2)e.r5="Enter your designation.";if(!d.r6)e.r6="Select your work category.";if(g("r7").length<2)e.r7="Enter your location."}
 if(s===3){if(g("r8").length<10)e.r8="Describe your business (min 10 characters).";if(!g("r9"))e.r9="List at least one service.";if(!d.r12)e.r12="Please accept the terms to continue."}return e};
/* ---------- Events ---------- */
document.addEventListener("click",e=>{const t=e.target.closest("[data-a]");if(t&&A[t.dataset.a])A[t.dataset.a](t.dataset)});
document.addEventListener("input",e=>{const t=e.target;if(t.id==="msg"){U.cq=t.value;const sn=$(".snd");if(sn)sn.classList.toggle("off",!t.value.trim()&&!U.att.length&&!U.pimg)}if(t.id==="hq"){const s=$("#sug");if(s)s.innerHTML=sugHtml(t.value)}const k=t.dataset.in;if(k){U[k]=t.value;const l=$("#list");if(l)l.innerHTML=(LIST[U.r.n]||(()=>""))()}});
document.addEventListener("change",e=>{const t=e.target;if(t.id==="msel"){U.ms=+t.value||0;render();return}if(t.dataset&&(t.dataset.in==="loc"||t.dataset.in==="ind")){U[t.dataset.in]=t.value;const l=$("#list");if(l)l.innerHTML=(LIST[U.r.n]||LIST.dir)();const w=t.closest(".fsel");if(w)w.classList.toggle("on",!!t.value)}
 if(t.id==="fpick"&&t.files[0]){const f=t.files[0],k=t.dataset.k;
  if(k==="evposter"||k==="evgal")return evImg(f,k);if(k==="resfile")return resFileLoad(f);if(k==="doc"){U.att.push(f.name);keep();U.ks=null;render();toast("Document attached (simulated)");return}
  if(f.size>300000)return toast("Image too large (max 300 KB)");const r=new FileReader();r.onload=()=>{if(k==="regimg"){U.draft=U.draft||{};U.draft.img=r.result;render()}else if(k==="avatar"){me().img=r.result;me().img2="";save();render();toast("Profile photo updated")}else{U.pimg=r.result;keep();U.ks=null;render()}};r.readAsDataURL(f)}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="msg")A.send()});
document.addEventListener("scroll",e=>{if(e.target.id==="feed"){const j=$("#jb"),f=e.target;if(j)j.classList.toggle("show",f.scrollHeight-f.scrollTop-f.clientHeight>220)}},true);
