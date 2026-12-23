/* ===== BBC Annual Membership: ₹3,000 / 365 days, payment, admin verification, expiry ===== */
const FEE=3000,DAYS=365,DAY=864e5,PLAN_NAME="BBC Annual Membership";
const PLAN_FEAT=[
 ["chat","Community chat","Shared community chat with photos, voice notes, polls and @mentions"],
 ["users","Member directory","Find and view every BBC member by industry and location"],
 ["bag","Business profile & catalogue","Your own business profile and product / service catalogue"],
 ["shield","Verified member badge","“BBC verified member” tag on your profile"],
 ["cal","Events","Register for official BBC events and meets"],
 ["book","Learning hub","Articles, videos and short courses"],
 ["mega","Announcements & opportunities","Official updates and business opportunities from BBC Skin"],
 ["bell","Alerts & reminders","In-app alerts, event reminders and plan-expiry reminders"]];
const UPI_ID="contactskinforum@IOB",UPI_NAME="Synchronization of Knowledge and Information Network",UPI_URL="upi://pay?pa="+UPI_ID+"&pn="+encodeURIComponent(UPI_NAME)+"&am=3000.00&cu=INR&tn="+encodeURIComponent("BBC Annual Membership");
const QR_SVG=`<img class="qrimg" alt="Indian Overseas Bank UPI QR code" src="assets/upi-qr.png">`;
const BANKS=["State Bank of India","HDFC Bank","ICICI Bank","Axis Bank","Indian Bank","Canara Bank","Indian Overseas Bank","Other bank"];
const inr=n=>"₹"+Number(n).toLocaleString("en-IN");
const dfmt=ts=>new Date(ts).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
const dleft=m=>m&&m.plan&&m.plan.end?Math.ceil((m.plan.end-Date.now())/DAY):null;
const txnId=()=>"BBC"+Date.now().toString(36).toUpperCase()+Math.floor(Math.random()*900+100);
const payOk=m=>!!(m.plan&&m.plan.txn&&(m.plan.payStatus==="paid"||m.plan.payStatus==="verified")),isPend=m=>(m.status==="pending"&&payOk(m))||!!(m.plan&&m.plan.renewPending);
/* ===== Paid-membership rules (single place; a real backend must repeat these server-side) ===== */
const DEMO_TOOLS=true; /* set to false for production: hides the "preview expiry" tools */
const liveMember=m=>!!m&&(m.role==="BBC Skin Admin"||(m.status==="approved"&&!!m.plan&&m.plan.end>Date.now()));
const ledgerOf=id=>S.payments.filter(x=>x.memberId===id).sort((a,b)=>b.paidOn-a.paidOn);
const payValid=info=>!!info&&info.amt===FEE&&info.days===DAYS&&!!info.txn&&(info.method==="UPI QR"?/^UTR \d{12}$/.test(info.ref||""):info.method==="Cash / bank transfer"?(info.ref||"").length>=4:true);
const dupPay=info=>S.payments.some(x=>x.txn===info.txn||((info.method==="UPI QR"||info.method==="Cash / bank transfer")&&info.ref&&x.method===info.method&&x.ref===info.ref));
const ledgerAdd=(m,info,type)=>{S.payments.push({id:"PAY"+info.txn,memberId:m.id,type,txn:info.txn,ref:info.ref||"",method:info.method||"",amt:info.amt||FEE,paidOn:info.paidOn||Date.now(),status:"paid",verifiedOn:null,start:null,end:null})};
const ledgerSet=(txn,patch)=>{const r=S.payments.find(x=>x.txn===txn);if(r)Object.assign(r,patch)};
const ensureLedger=()=>{let ch=false;S.members.forEach(m=>{const p=m.plan;if(p&&p.txn&&!p.demo&&!S.payments.some(x=>x.txn===p.txn)){S.payments.push({id:"PAY"+p.txn,memberId:m.id,type:"registration",txn:p.txn,ref:p.ref||"",method:p.method||"",amt:p.amt||FEE,paidOn:p.paidOn||Date.now(),status:p.payStatus||"verified",verifiedOn:p.verifiedOn||null,start:p.start||null,end:p.end||null,legacy:!!p.legacy});ch=true}});if(ch)save()};
const mInfo=m=>{const p=m.plan||{},paid=payOk(m),d=dleft(m),pend=isPend(m);
 const ms=m.status==="rejected"?"Rejected":pend?"Pending Approval":(m.status==="expired"||(m.status==="approved"&&d!=null&&d<=0))?"Expired":m.status==="approved"?"Active":m.status==="suspended"?"Blocked":"Pending Approval";
 let exp=p.end||null,proj=false;if(pend&&paid&&p.paidOn){exp=((p.end>p.paidOn?p.end:p.paidOn))+DAYS*DAY;proj=true}
 if(p.demo)return{pay:"Skipped (demo)",ms,paidOn:"—",exp:exp?dfmt(exp):"—",amt:"—"};
  return{pay:paid?"Paid":"Unpaid",ms,paidOn:paid&&p.paidOn?dfmt(p.paidOn):"—",exp:exp?dfmt(exp)+(proj?" (after approval)":""):"—",amt:paid?inr(p.amt||FEE):"—"}};
const mDetails=m=>{const i=mInfo(m),paid=i.pay==="Paid",msCol={"Active":"#177A47","Pending Approval":"#B25E09","Rejected":"#C7330C","Expired":"#C7330C","Blocked":"#C7330C"}[i.ms]||"#0B2B5E",proj=i.exp.indexOf("(after approval)")>-1,expV=i.exp.replace(" (after approval)",""),
 row=(l,v,col,first)=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:9px 0;${first?"":"border-top:1px solid #E3EAF4"}"><span style="font-size:12.5px;color:var(--mut)">${l}</span><b style="font-size:13.5px;text-align:right;${col?"color:"+col:""}">${v}</b></div>`;
 return `<div style="margin-top:12px;background:#F4F8FE;border:1px solid #E3EAF4;border-radius:14px;padding:4px 14px 6px"><div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0 10px"><div><small style="display:block;font-size:11.5px;color:var(--mut);letter-spacing:.3px">MEMBERSHIP FEE</small><b style="font-size:22px;color:#0B2B5E">${i.amt}</b></div><span style="padding:5px 12px;border-radius:999px;font-size:12.5px;font-weight:700;background:${paid?"#DFF3E8":"#FFF0DC"};color:${paid?"#177A47":"#B25E09"}">${paid?"✓ Paid":"Unpaid"}</span></div><div style="border-top:1px solid #E3EAF4">${row("Payment date",i.paidOn,"",1)}${row("Membership status",i.ms,msCol)}${row(proj?"Valid until (after approval)":"Valid until",expV)}</div></div>`};
const ADMIN_EMAIL="contactskinforum@gmail.com";
const sms=()=>{}; /* SMS removed */
const mailAdmin=(m,info,type)=>{try{const p=info||m.plan||{};const body={_subject:"BBC payment successful: "+m.name+" ("+inr(p.amt||FEE)+")",_template:"table",_captcha:"false",_replyto:m.email,
 Message:"Payment successful. "+(type==="renewal"?"A member has renewed":"A new member has registered")+" and paid "+inr(p.amt||FEE)+" for "+PLAN_NAME+".",
 "Payment status":"SUCCESSFUL","Amount paid":inr(p.amt||FEE),"Payment method":p.method||"","Transaction ID":p.txn||"","Reference / UTR":p.ref||"","Paid on":new Date(p.paidOn||Date.now()).toLocaleString("en-IN"),
 "Name":m.name,"Business":m.biz||"","Designation":m.desig||"","Industry":m.ind||"","Location":m.loc||"","Email":m.email,"Phone":m.phone,"About":m.desc||"","Services":(m.services||[]).join(", "),"Type":type==="renewal"?"Renewal":"New registration"};
 fetch("https://formsubmit.co/ajax/"+ADMIN_EMAIL,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(body)}).catch(()=>{})}catch(e){}};
const notifyFor=(m,ty,t,x)=>{notify(ty,t,x);S.notifs[0].for=m.id};
const ADMIN_ID=100,notifyAdmin=(ty,t,x)=>{notify(ty,t,x);S.notifs[0].for=ADMIN_ID};

/* plan lifecycle */
function startPlan(m){const p=m.plan||(m.plan={amt:FEE,days:DAYS}),now=Date.now(),paid=p.paidOn||now,base=p.end>paid?p.end:paid;
 p.start=p.end>paid?p.start:paid;p.end=base+DAYS*DAY;p.payStatus="verified";p.verifiedOn=now;p.renewPending=false;p.rem10=false;
 ledgerSet(p.txn,{status:"verified",verifiedOn:now,start:base,end:p.end});
 notifyFor(m,"plan","Membership active","Payment verified. Your "+PLAN_NAME+" is active until "+dfmt(p.end)+".");
 sms(m,"BBC: Payment of "+inr(FEE)+" verified. Your membership is active until "+dfmt(p.end)+". Welcome to BBC!")}
function planCheck(){let ch=false;const now=Date.now();
 S.members.forEach(m=>{if(m.role==="BBC Skin Admin")return;
  if(m.status==="approved"&&(!m.plan||!m.plan.txn||!m.plan.end)){const s=now-(((m.id*37)%200)+20)*DAY;m.plan={amt:FEE,days:DAYS,method:"UPI",ref:"",txn:"BBC"+("0000"+m.id).slice(-6),paidOn:s,start:s,end:s+DAYS*DAY,payStatus:"verified",legacy:true};ch=true}
  if(m.status==="approved"&&m.plan&&m.plan.end){const d=dleft(m),p=m.plan;
   if(d<=0){m.status="expired";notifyFor(m,"plan","Membership expired","Your plan ended on "+dfmt(p.end)+". Renew for "+inr(FEE)+" to continue.");sms(m,"BBC: Your membership expired on "+dfmt(p.end)+". Renew for "+inr(FEE)+" to keep your access.");lg("Membership expired: "+m.name);ch=true;if(m.id===S.session)toast("SMS sent to "+m.phone+" (simulated)")}
   else if(d<=10&&!p.rem10){p.rem10=true;notifyFor(m,"plan","Membership expiring soon","Your plan expires in "+d+" day"+(d===1?"":"s")+" ("+dfmt(p.end)+"). Renew to stay connected.");sms(m,"BBC: Your membership expires in "+d+" day"+(d===1?"":"s")+" on "+dfmt(p.end)+". Renew for "+inr(FEE)+" in the BBC app.");lg("10-day reminder sent: "+m.name);ch=true;if(m.id===S.session)toast("SMS sent to "+m.phone+" (simulated)")}}});
 if(ch){save();const m=me();if(m&&m.status==="expired"&&!["expired","renew","paygw"].includes(U.r.n))to("expired")}}
const planLine=()=>{const m=me(),d=dleft(m);return d==null?PLAN_NAME:m.plan.renewPending?"Renewal under verification":d<=10?"Expires in "+d+" day"+(d===1?"":"s"):"Active · valid till "+dfmt(m.plan.end)};
const memBanner=()=>{const m=me(),p=m&&m.plan,d=dleft(m);if(!p||d==null)return"";
 if(p.renewPending)return `<button class="card mbn" style="width:100%" data-a="go" data-n="plan"><b>Renewal payment under verification</b><p class="hint" style="margin:2px 0 0">BBC Skin will confirm it shortly.</p></button>`;
 if(d<=10)return `<button class="card mbn" style="width:100%" data-a="go" data-n="plan"><b>Membership expires in ${d} day${d===1?"":"s"}</b><p class="hint" style="margin:2px 0 0">Valid till ${dfmt(p.end)} · Tap to renew</p></button>`;return""};

/* payment UI */
const PLAN_SHORT=["Community chat","Member directory","Catalogue on your profile","Verified badge","Events","Learning hub","Updates","Alerts"];
const planCard=()=>`<div class="pl"><i>${ic("shield",20)}</i><div class="g"><b>Annual membership</b><span>365 days · all features</span></div><div class="pp">${inr(FEE)}</div></div><details class="inc"><summary>What’s included</summary><div class="ig">${PLAN_SHORT.map(x=>`<span>${ic("check",14)}${x}</span>`).join("")}</div><p class="hint">The plan ends automatically after ${DAYS} days. We send an SMS and an in-app reminder 10 days before.</p></details>`;
const payTail=()=>`<p class="hint" style="text-align:center;margin-top:12px">${U.adm?"The new member goes to Approvals for verification.":"A BBC Skin administrator verifies your payment before approval."}</p>`;
const payErr=()=>U.err.pay?`<div class="er" style="margin:10px 2px">${U.err.pay}</div>`:"";
const payDue=()=>`<div class="due"><div class="pdh">${ic("shield",16)}<b>Membership payment</b></div><div class="dr"><span>Plan</span><b>${PLAN_NAME}</b></div><div class="dr"><span>Validity</span><b>${DAYS} days from approval</b></div><div class="dr tot"><span>Amount to pay</span><b>${inr(FEE)}</b></div><p class="hint"><b>No payment, no submission.</b> Your registration reaches BBC Skin only after the payment is completed in the next step. The app opens after admin approval, and access ends automatically after ${DAYS} days.</p></div>`;
const PMI={qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h1"/>',upi:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',card:'<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M2 10h20M6 15h4"/>',net:'<path d="M3 9.5L12 4l9 5.5M5 11v7M9.5 11v7M14.5 11v7M19 11v7M3 20h18"/>',cash:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/>'};
const pmsvg=k=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PMI[k]}</svg>`;
const BANKCOL=["#1D4E9E","#004C8F","#B02A30","#97144D","#0B5FA5","#D6403B","#1A3E8C","#5B6B82"];
const cardBrand=n=>{n=String(n).replace(/\D/g,"");return /^4/.test(n)?"VISA":/^(5[1-5]|2[2-7])/.test(n)?"MASTERCARD":/^(60|65|81|82|508)/.test(n)?"RUPAY":/^3[47]/.test(n)?"AMEX":""};
const luhn=n=>{let t=0,d=false;for(let i=n.length-1;i>=0;i--){let x=+n[i];if(d){x*=2;if(x>9)x-=9}t+=x;d=!d}return t%10===0};
document.addEventListener("input",e=>{const t=e.target,id=t.id;if(!id)return;
 if(id==="p2"){const dg=t.value.replace(/\D/g,"").slice(0,19);t.value=dg.replace(/(.{4})/g,"$1 ").trim();const b=document.getElementById("cbrand");if(b)b.textContent=cardBrand(dg)}
 else if(id==="p3"){let dg=t.value.replace(/\D/g,"").slice(0,4);if(dg.length>=3)dg=dg.slice(0,2)+"/"+dg.slice(2);t.value=dg}
 else if(id==="p4")t.value=t.value.replace(/\D/g,"").slice(0,4);
 else if(id==="p7")t.value=t.value.replace(/\D/g,"").slice(0,12)});
const payBody=()=>{const d=U.draft||{},pm=d.pm||"",g=k=>d[k]||"",E=U.err;
 if(U.draft&&!U.draft.ord)U.draft.ord="BBC"+String(Date.now()).slice(-8);const ord=g("ord")||"BBC00000000";
 const PMS=[["qr","UPI QR","Scan with GPay, PhonePe or Paytm"],["upi","UPI ID","Pay with your UPI ID"],["card","Credit / Debit card","Visa, Mastercard, RuPay"],["net","Net banking","All major Indian banks"]].concat(U.adm?[["cash","Cash / bank transfer","Recorded by the admin"]]:[]);
 const er=k=>E[k]?`<div class="er">${E[k]}</div>`:"";
 const form={
  qr:()=>`<div class="qrb">${QR_SVG}<b>Scan &amp; pay ${inr(FEE)}</b><span class="payee">${UPI_NAME}<br>Indian Overseas Bank</span><span class="hint" style="text-align:center;margin:0">Open any UPI app, scan this code and pay exactly ${inr(FEE)}</span><div class="upc"><span>${UPI_ID}</span></div><a href="${UPI_URL}" style="color:var(--blue);font-size:13px;font-weight:600">Open UPI app</a></div>`+fi("UTR / transaction ID","p7","12-digit UTR from your UPI app","tel","file",g("p7"))+`<p class="hint">This QR does not fill the amount for you, so type ${inr(FEE)} in your UPI app. After paying, copy the 12-digit UTR from the payment success screen.</p>`,
  upi:()=>fi("UPI ID","p1","yourname@bank","text","phone",g("p1"))+`<div class="chp">${["@okaxis","@ybl","@paytm","@oksbi"].map(h=>`<button data-a="upih" data-n="${h}">${h}</button>`).join("")}</div><p class="hint">A collect request is sent to this UPI ID. Approve it with your UPI PIN.</p>`,
  card:()=>`<label for="p2">Card number</label><div class="fw ${E.p2?"bad":""}">${ic("lock",18)}<input id="p2" type="tel" inputmode="numeric" maxlength="23" placeholder="1234 5678 9012 3456" value="${esc(g("p2"))}" autocomplete="off"><span id="cbrand" class="cbr">${cardBrand(g("p2"))}</span></div>${er("p2")}`+fi("Name on card","p8","As printed on the card","text","user",g("p8"))+`<div class="g2"><div>${fi("Expiry","p3","MM/YY","tel","cal",g("p3"))}</div><div><label for="p4">CVV</label><div class="fw ${E.p4?"bad":""}">${ic("lock",18)}<input id="p4" type="password" inputmode="numeric" maxlength="4" placeholder="•••" value="${esc(g("p4"))}" autocomplete="off"></div>${er("p4")}</div></div>`,
  net:()=>`<div class="bkg">${BANKS.map((b,i)=>`<button data-a="bank" data-n="${i}" class="${g("p5")===b?"on":""}"><i style="background:${BANKCOL[i]}">${b.split(" ").map(w=>w[0]).join("").slice(0,2)}</i><span>${b}</span></button>`).join("")}</div>${er("p5")}<p class="hint">You will be redirected to your bank to log in securely.</p>`,
  cash:()=>fi("Receipt / bank reference no.","p6","Cash receipt or UTR number","text","file",g("p6"))
 };
 const SHORT={qr:"UPI QR",upi:"UPI ID",card:"Card",net:"Net banking",cash:"Cash / transfer"},cur=PMS.find(x=>x[0]===pm);
 const tiles=PMS.map(([k])=>`<button class="pmt ${pm===k?"on":""}" data-a="pm" data-n="${k}" aria-pressed="${pm===k}"><i>${pmsvg(k)}</i><b>${SHORT[k]}</b></button>`).join("");
 return `<div class="psum"><div class="psh"><img src="${BBC}" alt=""><div><b>BBC Skin</b><span>${ic("check",12)} Verified merchant</span></div></div>
 <div class="psr"><span>${PLAN_NAME}</span><b>${inr(FEE)}</b></div>
 <div class="psm"><span>Valid for ${DAYS} days</span><span>Order ${ord}</span></div></div>
 <div class="pml">Choose how to pay</div><div class="pmg">${tiles}</div>
 ${cur?`<div class="ppn" id="ppn"><div class="pph"><b>${cur[1]}</b><span>${cur[2]}</span></div>${form[pm]()}</div>`:`<p class="hint" style="text-align:center;margin:14px 0 0">Select a payment option to continue.</p>`}${er("pay")}
 <div class="trust">${ic("shield",18)}<div><b>Secure checkout</b>Your payment details are encrypted. Card details are never saved by BBC.</div></div>
`};
RS[4]=["p1","p2","p3","p4","p5","p6","p7","p8"];
const vs4=()=>{const d=U.draft||{},e={},pm=d.pm||"",g=k=>(d[k]||"").trim();
 if(!pm)e.pay="Select a payment option to continue.";
 else if(pm==="qr"){if(!/^\d{12}$/.test(g("p7")))e.p7="Enter the 12-digit UTR number shown in your UPI app after paying."}
 else if(pm==="upi"){if(!/^[\w.\-]{2,}@[a-z]{2,}$/i.test(g("p1")))e.p1="Enter a valid UPI ID, e.g. name@bank."}
 else if(pm==="card"){const n=g("p2").replace(/\D/g,""),x=g("p3").match(/^(0[1-9]|1[0-2])\/(\d{2})$/);if(n.length<13||n.length>19||!luhn(n))e.p2="Enter a valid card number.";if(g("p8").length<2)e.p8="Enter the name on the card.";
  if(!x)e.p3="Use MM/YY.";else if(new Date(2000+ +x[2],+x[1],1)<=new Date())e.p3="Card has expired.";if(!/^\d{3,4}$/.test(g("p4")))e.p4="Enter the 3 or 4 digit CVV."}
 else if(pm==="net"){if(!d.p5)e.p5="Select your bank."}
 else if(g("p6").length<4)e.p6="Enter the receipt or reference number.";return e};
const payInfo=d=>{const pm=d.pm||"qr",lab={qr:"UPI QR",upi:"UPI ID",card:"Card",net:"Net banking",cash:"Cash / bank transfer"}[pm];let ref="";
 if(pm==="qr")ref="UTR "+(d.p7||"").trim();else if(pm==="upi")ref=(d.p1||"").trim();else if(pm==="card")ref="•••• "+(d.p2||"").replace(/\D/g,"").slice(-4);else if(pm==="net")ref=d.p5||"";else ref=(d.p6||"").trim();
 return{amt:FEE,days:DAYS,method:lab,ref,txn:txnId(),paidOn:Date.now()}};
const payRows=m=>{const p=m.plan||{},R=(i,l,v)=>`<div class="info">${ic(i,19)}<div><small>${l}</small><b>${v}</b></div></div>`;
  if(p.demo)return R("tag","Plan",PLAN_NAME+" (demo access)")+R("dash","Payment","Skipped for demo")+R("shield","Plan validity",dfmt(p.start)+" – "+dfmt(p.end));
 return R("tag","Plan",PLAN_NAME+" · "+inr(p.amt||FEE)+" / "+(p.days||DAYS)+" days")+(p.txn?R("dash","Payment",esc(p.method||"")+(p.ref?" · "+esc(p.ref):""))+R("file","Transaction ID",esc(p.txn))+R("cal","Paid on",dfmt(p.paidOn)):"")+
 R("check","Membership status",mInfo(m).ms)+R("check","Payment status",!p.txn?"Unpaid":p.payStatus==="paid"?"Paid · awaiting admin verification":p.payStatus==="verified"?"Verified by BBC Skin":p.payStatus==="refund due"?"Not approved · refund due":"—")+
 (p.end?R("shield","Plan validity",dfmt(p.start)+" – "+dfmt(p.end)+(dleft(m)>0?" · "+dleft(m)+" days left":" · expired")):"")};
const payCard=m=>{if(m.role==="BBC Skin Admin")return"";const p=m.plan||{},ms=mInfo(m).ms,left=p.end?dleft(m):null;
 const pay=p.demo?"Skipped for demo":!p.txn?"Unpaid":p.payStatus==="paid"?"Awaiting verification":p.payStatus==="verified"?"Verified":p.payStatus==="refund due"?"Refund due":"—",pc=p.payStatus==="verified"?"#177A47":p.payStatus==="refund due"||!p.txn?"#C7330C":"#B7791F";
 const R=(l,v)=>`<div class="cp-r"><span>${l}</span><b>${v}</b></div>`;
 return `<h3>Membership &amp; payment</h3><section class="ln cp"><div class="cp-h"><div><b>${PLAN_NAME}</b><small>${inr(p.amt||FEE)} · ${p.days||DAYS} days</small></div><span class="tag ok" style="margin:0">${esc(ms)}</span></div>
 ${R("Payment",`<span style="color:${pc}">${pay}</span>`)}${p.txn&&!p.demo?R("Paid on",dfmt(p.paidOn)+" · "+esc(p.method||"")):""}${p.end?R("Valid till",dfmt(p.end)+(left>0?" · "+left+" days left":" · expired")):""}${p.txn&&!p.demo?R("Transaction ID",esc(p.txn)):""}</section>`};
const histCard=m=>{const L=ledgerOf(m.id);return `<h3>Payment history</h3><div class="card cp">${L.length?L.map(x=>{const c=x.status==="verified"?"#177A47":x.status==="refund due"?"#C7330C":"#B7791F";return `<div class="cp-r"><span style="color:var(--ink,#14213D)"><b style="font-weight:600">${x.type==="renewal"?"Renewal":"Annual membership"}</b><small style="display:block;color:var(--mut);font-size:11.5px">${dfmt(x.paidOn)}</small></span><b>${inr(x.amt)}<small style="display:block;font-size:11.5px;font-weight:600;color:${c}">${x.status==="paid"?"Pending":x.status==="verified"?"Verified":x.status}</small></b></div>`}).join(""):'<p class="hint" style="margin:6px 0">No payments yet.</p>'}</div>`};

/* registration: 3 steps + payment step */
AUTH.register=()=>{const d=U.draft||{},s=U.rs,g=k=>d[k]||"",er=k=>U.err[k]?`<div class="er">${U.err[k]}</div>`:"";let b;
 if(s===1)b=``+photoRow()+fi("Full name","r1","Your full name","text","user",g("r1"))+fi("Email address","r3","you@example.com","email","mail",g("r3"))+fi("Phone number","r4","+91 98765 43210","tel","phone",g("r4"))+fi("Password","r10","Min 6 characters (dummy password)","password","lock",g("r10"))+fi("Confirm password","r11","Repeat password","password","lock",g("r11"));
 else if(s===2)b=fi("Business name","r2","e.g. Morgan Retail Co.","text","brief",g("r2"))+fi("Designation","r5","e.g. Founder","text","user",g("r5"))+`<label for="r6">Work category</label><select class="in ${U.err.r6?"bad":""}" id="r6"><option value="">Select work category</option>${IND.map(x=>`<option ${x===g("r6")?"selected":""}>${x}</option>`).join("")}</select>${er("r6")}`+fi("Location","r7","City","text","pin",g("r7"));
 else if(s===3)b=`<label for="r8">Business description</label><textarea class="in ${U.err.r8?"bad":""}" id="r8" rows="3" placeholder="What does your business do?">${esc(g("r8"))}</textarea>${er("r8")}`+fi("Services offered","r9","Comma separated, e.g. Web design, Hosting","text","brief",g("r9"))+`<label class="chk"><input type="checkbox" id="r12" ${d.r12?"checked":""}> I accept the community terms and privacy policy.</label>${er("r12")}`+payDue();
 else b=payBody();
 
 const T=["Account","Business","About","Membership & payment"];
 return `<div class="ax"><div class="ah"><button class="ib" data-a="rback" aria-label="Back">${ic("back")}</button><h2>${U.adm?"Create member":"Create your account"}</h2><p>Step ${s} of 4 · ${T[s-1]}</p><div class="prog"><i style="width:${s/4*100}%"></i></div></div><div class="ac">${b}${s===4?payErr():""}<button class="btn${s===4?" pay":""}" data-a="${s<4?"rnext":"register"}" ${U.paying?"disabled":""}>${s<3?"Continue":s===3?"Continue to payment":U.paying?"Processing payment…":ic("lock",16)+" Pay "+inr(FEE)+" securely"}</button>${s===1?`<button class="btn l" data-a="rfill">Fill sample details</button>`:""}${s===4?payTail():`<p class="hint" style="text-align:center;margin-top:10px">${U.adm?"The new member goes to Approvals, the same as any registration.":"A BBC Skin administrator reviews every registration."}</p>`}</div></div>`};

AUTH.pending=()=>{const m=me(),p=m&&m.plan||{},has=!!p.txn,
 K=(l,v)=>`<div class="rk"><span>${l}</span><b>${v}</b></div>`,
 T=[["Paid",1],["Verification",2],["Approved",0]];
 return `<div class="ctr rpg rp2"><div class="rhero"><img class="rl" src="${BBC}" alt="BBC"><div class="ric">${ic("check",30)}</div><h2>${has?"Payment successful":"Registration received"}</h2>${has?`<div class="ramt">${inr(p.amt||FEE)}</div>`:""}<span class="rbd"><u class="rdot"></u>Awaiting admin approval</span></div>
 <div class="rbody"><div class="rc">${has?K("Plan","Annual · "+DAYS+" days")+K("Method",esc(p.method||"—"))+K("Transaction",esc(p.txn))+K("Date",dfmt(p.paidOn||Date.now())):K("Status","Pending approval")}</div>
 <div class="trk">${T.map((x,i)=>`<div class="${x[1]===1?"rdn":x[1]===2?"rcu":""}"><i>${x[1]===1?ic("check",13):i+1}</i><span>${x[0]}</span></div>`).join("")}</div>
 <button class="btn" data-a="check">Check my status</button><button class="btn l" data-a="logout">Back to login</button></div></div>`};
AUTH.expired=()=>{const m=me(),p=m&&m.plan||{};return `<div class="ctr"><span class="tag e" style="font-size:14px;padding:8px 16px">Membership expired</span><h2 style="margin-top:14px;color:var(--navy)">Your plan has ended</h2><p class="hint" style="max-width:290px">Your ${PLAN_NAME} ended on ${p.end?dfmt(p.end):"—"}. Renew to get back into the community.</p>${p.renewPending?`<div class="card" style="text-align:left;margin-top:12px"><b>Renewal payment received</b><p class="hint">${inr(p.amt||FEE)} · ${esc(p.method||"")} · ${esc(p.txn||"")}<br>A BBC Skin administrator is verifying it. You will get an in-app alert once approved.</p></div><button class="btn" data-a="check">Check my status</button>`:`<div class="card" style="text-align:left;margin-top:12px"><b>${PLAN_NAME}</b><p class="hint">${inr(FEE)} for ${DAYS} days · all member features included.</p></div><button class="btn x" data-a="torenew">Renew for ${inr(FEE)}</button>`}<button class="btn l" data-a="logout">Back to login</button></div>`};
AUTH.renew=()=>`<div class="ax"><div class="ah"><button class="ib" data-a="renewback" aria-label="Back">${ic("back")}</button><h2>Renew membership</h2><p>${PLAN_NAME} · ${inr(FEE)} for ${DAYS} days</p></div><div class="ac">${payBody()}${payErr()}<button class="btn pay" data-a="payrenew" ${U.paying?"disabled":""}>${U.paying?"Processing payment…":ic("lock",16)+" Pay "+inr(FEE)+" securely"}</button>${payTail()}</div></div>`;

/* member: My membership */
VIEW.plan=()=>{const m=me(),p=m.plan||{},d=dleft(m),soon=d!=null&&d<=10,used=p.start?Math.min(100,Math.max(0,Math.round((Date.now()-p.start)/(DAY*DAYS)*100))):0;
 return hdr("My membership",1,PLAN_NAME)+`<main><div class="plc"><small>${p.renewPending?"RENEWAL UNDER VERIFICATION":soon?"EXPIRING SOON":"ACTIVE"}</small><div class="pr">${d} <span>day${d===1?"":"s"} left</span></div><p>Valid ${dfmt(p.start)} – ${dfmt(p.end)}</p><div class="mbar"><i style="width:${used}%"></i></div></div>`+
 (p.renewPending?`<div class="card mbn"><b>Renewal payment received</b><p class="hint">Waiting for BBC Skin to verify it. Your plan is extended by ${DAYS} days after approval.</p></div>`:soon?`<div class="card mbn"><b>Renew before ${dfmt(p.end)}</b><p class="hint">Pay ${inr(FEE)} to add another ${DAYS} days after your current plan ends.</p><button class="btn x" data-a="torenew">Renew for ${inr(FEE)}</button></div>`:`<div class="card"><b>Renewal</b><p class="hint">Renewal opens 10 days before expiry. We remind you by SMS and in the app.</p></div>`)+
 `<h3>Included in your plan</h3><div class="card">${PLAN_FEAT.map(f=>`<div class="fl"><i>${ic(f[0],18)}</i><div><b>${f[1]}</b><span>${f[2]}</span></div></div>`).join("")}</div><h3>Payment details</h3><div class="card">${payRows(m)}</div>${histCard(m)}${pwb}</main>`+nav()};

/* admin: approvals with payment, memberships, payments, SMS log, created-member screen */
LIST.a_appr=()=>{const q=U.q.toLowerCase(),l=S.members.filter(m=>m.role!=="BBC Skin Admin"&&(U.af==="all"||(U.af==="pending"?isPend(m):m.status===U.af))&&(!q||(m.name+m.biz+m.email).toLowerCase().includes(q)));
 return l.length?l.map(m=>{const p=m.plan||{},pend=isPend(m),ok=payOk(m),pill=(bg,c,t)=>`<div style="display:inline-block;margin-top:10px;padding:5px 10px;border-radius:8px;font-size:12.5px;font-weight:600;background:${bg};color:${c}">${t}</div>`;
 const pay=!pend?"":ok?pill("#DFF3E8","#177A47","Paid "+inr(p.amt||FEE)+" · "+esc(p.method||"")+(p.payStatus==="paid"?" · awaiting your verification":" · verified")):pill("#FFF0DC","#B25E09","Payment not received");
 const acts=!pend?"":`<div style="display:grid;grid-template-columns:${ok?"1.4fr 1fr":"1fr"};gap:10px;margin-top:14px">${ok?`<button class="btn d" style="width:100%;margin:0;padding:13px 10px;font-size:14px;border-radius:12px" data-a="decide" data-id="${m.id}" data-n="approved">Verify &amp; approve</button>`:""}<button class="btn l" style="width:100%;margin:0;padding:13px 10px;font-size:14px;border-radius:12px;color:var(--err)" data-a="decide" data-id="${m.id}" data-n="rejected">Reject</button></div>`+(ok?"":`<p class="hint" style="margin:10px 0 0;text-align:center">Can be approved once the payment is recorded.</p>`);
 return `<div class="card" style="padding:16px"><div class="row" style="gap:12px;align-items:center"><button class="row g" style="min-width:0;text-align:left" data-a="go" data-n="prof" data-id="${m.id}">${av(m,46)}<div class="g" style="min-width:0"><b style="display:block">${esc(m.name)}</b><span style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m.biz)}</span><small style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m.ind)} · ${esc(m.loc)}${p.renewPending?" · Renewal":""}${m.by==="admin"?" · Added by admin":""}</small></div></button>${pend?"":`<span style="flex:none">${st(m.status)}</span>`}</div>${mDetails(m)}${acts}</div>`}).join(""):empty("No registrations in this view.")};
ADM.a_plan=()=>{const t=U.pt||"all",M=S.members.filter(x=>x.role!=="BBC Skin Admin"&&x.plan),act=M.filter(x=>x.status==="approved"),soon=act.filter(x=>dleft(x)<=10),exp=M.filter(x=>x.status==="expired"),
 aw=M.filter(x=>x.plan.payStatus==="paid"),ver=M.filter(x=>x.plan.payStatus==="verified"&&!x.plan.legacy),
 row=(x,r)=>`<button class="card row" data-a="go" data-n="prof" data-id="${x.id}">${av(x,44)}<div class="g"><b>${esc(x.name)}</b><span>${esc(x.biz)}</span><small>${r}</small></div>${st(x.status)}</button>`;let b;
 const state=x=>x.status==="pending"?"Payment awaiting verification":dleft(x)>0?"Valid until "+dfmt(x.plan.end)+" · "+dleft(x)+" days left":"Expired "+dfmt(x.plan.end);
 if(t==="soon")b=soon.map(x=>row(x,state(x))).join("")||empty("No plans expiring in the next 10 days.");
 else if(t==="exp")b=exp.map(x=>row(x,state(x))).join("")||empty("No expired plans.");
 else if(t==="pay"||t==="a_pay")b=`<div class="card"><div class="row"><div class="g"><b>Awaiting verification</b><span>${aw.length} payment${aw.length===1?"":"s"}</span></div><b>${inr(aw.length*FEE)}</b></div><div class="row" style="margin-top:8px"><div class="g"><b>Verified (new payments)</b><span>${ver.length} payment${ver.length===1?"":"s"}</span></div><b>${inr(ver.length*FEE)}</b></div></div>`+(M.filter(x=>x.plan.txn&&!x.plan.legacy).sort((a,b)=>b.plan.paidOn-a.plan.paidOn).map(x=>row(x,inr(FEE)+" · "+esc(x.plan.method||"")+" · "+esc(x.plan.txn)+" · "+(x.plan.payStatus==="paid"?"awaiting verification":esc(x.plan.payStatus)))).join("")||empty("No payments yet."));

 else b=M.sort((a,b)=>(a.plan.end||9e15)-(b.plan.end||9e15)).map(x=>row(x,state(x))).join("")||empty("No memberships yet.");
 const tab=t==="a_pay"?"pay":t;
 return ahdr("Memberships","",PLAN_NAME+" · "+inr(FEE)+" / "+DAYS+" days")+`<main><div class="kq">${KP("Active",act.length,CL.navy,"all","plantab")}${KP("Expiring ≤10d",soon.length,CL.org,"soon","plantab")}${KP("Expired",exp.length,CL.rose,"exp","plantab")}</div><div class="chips" style="margin-top:10px">${[["all","All plans"],["soon","Expiring soon"],["exp","Expired"],["pay","Payments"]].map(c=>`<button data-a="plantab" data-n="${c[0]}" class="${tab===c[0]?"on":""}">${c[1]}</button>`).join("")}</div>${b}</main>`+nav()};
ADM.a_done=()=>{const m=mb(+U.r.id);if(!m)return ADM.a_dash();return ahdr("Member created","","Payment recorded")+`<main><div class="card" style="text-align:center"><span class="tag ok" style="font-size:14px;padding:6px 14px">✓ ${inr(FEE)} payment recorded</span><h2 style="margin:10px 0 2px;color:var(--navy)">${esc(m.name)}</h2><p class="hint">${esc(m.biz)} · ${esc(m.email)}</p></div>${payCard(m)}<p class="hint">This member is now in Approvals, the same process as a self-registered member. The member signs in with the email and the password you set.</p>${m.status==="pending"?`<button class="btn d" data-a="decide" data-id="${m.id}" data-n="approved">Verify payment &amp; approve now</button>`:`<div class="card"><b>Approved ✓</b><p class="hint">${PLAN_NAME} valid until ${m.plan&&m.plan.end?dfmt(m.plan.end):"—"}.</p></div>`}<button class="btn l" data-a="tab" data-n="a_appr">Go to approvals</button><button class="btn l" data-a="newm">Create another member</button>${pwb}</main>`+nav()};


/* ===== payment gateway steps (simulated) ===== */
const GW_STEPS={qr:["verify","done"],upi:["request","approve","done"],card:["otp","done"],net:["bank","otp","done"],cash:["record","done"]};
const GW_LAB={verify:"Verify",request:"Request",approve:"Approve",otp:"OTP",bank:"Bank login",record:"Record",done:"Done"};
function gwOpen(ctx){const d=U.draft||{},pm=d.pm||"qr";U.gw={ctx,pm,steps:GW_STEPS[pm],i:0,busy:false,bt:"",err:"",fail:false,id:Date.now(),info:payInfo(d)};U.err={};U.r={n:"paygw"};render();gwAuto()}
function gwBusy(ms,t){const g=U.gw;if(!g)return;g.busy=true;g.bt=t;g.err="";render();const id=g.id,i=g.i;setTimeout(()=>{if(!U.gw||U.gw.id!==id||U.gw.i!==i)return;U.gw.busy=false;gwNext()},ms)}
function gwNext(){const g=U.gw;if(!g)return;if(g.steps[g.i+1]==="done"&&U.failNext){U.failNext=false;g.fail=true;g.busy=false;return render()}g.i++;g.err="";render();gwAuto()}
function gwAuto(){const g=U.gw;if(!g)return;const k=g.steps[g.i],d=U.draft||{};
 if(k==="verify")gwBusy(2200,"Checking UTR with your bank…");else if(k==="request")gwBusy(1800,"Sending payment request to "+(d.p1||"your UPI app")+"…");else if(k==="record")gwBusy(1200,"Recording payment…")}
const finishReg=info=>{if(!payValid(info)||dupPay(info)){U.gw=null;U.err={};U.rs=4;U.r={n:"register"};render();return toast("Payment is invalid or this reference was already used. Enter a new, valid payment.")}
 const d=U.draft,g=k=>(d[k]||"").trim(),byAdmin=!!U.adm;
 const m={id:Date.now(),name:g("r1"),biz:g("r2"),email:g("r3"),phone:g("r4"),desig:g("r5"),ind:d.r6,loc:g("r7"),desc:g("r8"),services:g("r9").split(",").map(s=>s.trim()).filter(Boolean),offer:"",need:"",cat:[],img:d.img||"",since:String(new Date().getFullYear()),status:"pending",role:"Pending User",visible:true,lastActive:Date.now(),pw:d.r10,by:byAdmin?"admin":"self",plan:Object.assign(info,{payStatus:"paid"})};
 S.members.push(m);ledgerAdd(m,m.plan,"registration");notifyFor(m,"payment","Payment received",inr(FEE)+" received (Txn "+m.plan.txn+"). Waiting for admin verification.");
 mailAdmin(m,m.plan,"registration");notifyAdmin("payment","New registration with payment",m.name+" ("+(m.biz||"")+") paid "+inr(FEE)+" · Txn "+m.plan.txn+". Please verify and approve.");
 lg((byAdmin?"Admin created member ":"New registration with payment: ")+m.name);
 U.draft=null;U.err={};U.rs=1;U.gw=null;
 if(byAdmin){U.adm=false;save();U.stack=[];U.r={n:"a_done",id:m.id};render()}else{S.session=m.id;save();to("pending")}};
const finishRenew=info=>{const m=me(),p=m.plan||(m.plan={});if(!payValid(info)||dupPay(info)){U.gw=null;U.r={n:"renew"};render();return toast("Payment is invalid or this reference was already used. Enter a new, valid payment.")}
 if(p.renewPending){U.gw=null;U.r={n:"plan"};render();return toast("A renewal is already under verification")}
 if(m.status==="approved"&&dleft(m)>10){U.gw=null;U.r={n:"plan"};render();return toast("Renewal opens 10 days before expiry")}
 ledgerAdd(m,info,"renewal");Object.assign(p,info,{renewPending:true,payStatus:"paid"});
 notifyFor(m,"payment","Renewal payment received",inr(FEE)+" received (Txn "+p.txn+"). Waiting for admin verification.");mailAdmin(m,p,"renewal");notifyAdmin("payment","Renewal payment received",m.name+" renewed and paid "+inr(FEE)+" · Txn "+p.txn+". Please verify.");lg("Renewal payment: "+m.name);
 U.rs=1;U.draft=null;U.err={};U.gw=null;save();if(m.status==="expired")to("expired");else{U.r={n:"plan"};U.stack=[{n:"me"}];render()}};
AUTH.paygw=()=>{const g=U.gw;if(!g){U.r={n:"register"};return AUTH.register()}
 const k=g.steps[g.i],d=U.draft||{},ph=String(g.ctx==="renew"?me().phone:d.r4||"").replace(/\D/g,"").slice(-4),mask="+91 ••••• "+ph,bank=d.p5||"your bank",I=g.info;
 const row=(l,v)=>`<div class="row" style="padding:6px 0"><span class="hint" style="margin:0;flex:1">${l}</span><b style="font-size:13.5px;text-align:right">${v}</b></div>`;
 let body;
 if(g.fail)body=`<div class="gws"><div class="gic bad">${ic("x",30)}</div><b style="font-size:18px">Payment failed</b><span class="hint">The bank could not complete this payment. No amount was deducted.</span></div><button class="btn" data-a="gwback">Try again</button>`;
 else if(g.busy)body=`<div class="gws"><div class="spin"></div><b>${esc(g.bt)}</b><span class="hint">Please don’t close or go back.</span></div>`;
 else if(k==="approve")body=`<div class="gws"><div class="gic">${ic("phone",28)}</div><b style="font-size:17px">Approve in your UPI app</b><span class="hint">Open GPay, PhonePe or Paytm, find the ${inr(FEE)} request from BBC Skin and enter your UPI PIN.</span></div><button class="btn" data-a="gwgo">I’ve approved in my UPI app</button>`;
 else if(k==="otp")body=`<h3 style="margin:0 0 4px">Enter OTP</h3><p class="hint" style="margin:0 0 6px">${d.pm==="net"?bank+" sent":"Your bank sent"} a 6-digit OTP to ${mask}.</p><input class="in ${g.err?"bad":""}" id="gwo" type="tel" maxlength="6" placeholder="••••••" inputmode="numeric" style="text-align:center;font-size:20px;letter-spacing:8px" autocomplete="off">${g.err?`<div class="er">${g.err}</div>`:""}<button class="btn" data-a="gwgo">Verify &amp; pay ${inr(FEE)}</button>`;
 else if(k==="bank")body=`<div class="gbk"><b>${esc(bank)}</b><span>Net banking · secure login</span></div><label for="gwu">Customer ID</label><input class="in" id="gwu" placeholder="Customer ID" autocomplete="off"><label for="gwp">Password</label><input class="in ${g.err?"bad":""}" id="gwp" type="password" placeholder="Password" autocomplete="off">${g.err?`<div class="er">${g.err}</div>`:""}<button class="btn" data-a="gwgo">Login &amp; continue</button>`;
 else body=`<div class="gws"><div class="gic ok">${ic("check",30)}</div><b style="font-size:19px">Payment successful</b><b style="font-size:24px;color:var(--navy)">${inr(FEE)}</b></div><div style="border-top:1px dashed var(--line);margin-top:4px;padding-top:6px">${row("Paid to","BBC Skin")}${row("Method",esc(I.method))}${I.ref?row("Reference",esc(I.ref)):""}${row("Transaction ID",esc(I.txn))}${row("Date",dfmt(I.paidOn))}</div><button class="btn" data-a="gwdone">${g.ctx==="renew"?"Submit renewal for approval":U.adm?"Submit member for approval":"Submit registration for approval"}</button>`;
 return `<div class="ax"><div class="ah"><button class="ib" data-a="gwback" aria-label="Cancel payment">${ic("x")}</button><h2 style="display:flex;align-items:center;gap:8px">${ic("lock",19)} Secure payment</h2><p>BBC Skin · Verified merchant · ${inr(FEE)}</p><div class="stp">${g.steps.map((s,j)=>`<span class="${j<g.i||(s==="done"&&k==="done"&&!g.fail)?"dn":j===g.i?"on":""}">${j<g.i?"✓ ":""}${GW_LAB[s]}</span>`).join("")}</div></div><div class="ac">${body}<p class="sec">${ic("lock",13)} Encrypted checkout · Please don’t refresh or go back</p></div></div>`};

