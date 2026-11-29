"use strict";
const STORAGE_KEY="datbike-hub-v11";
let S,page="overview",profileTab="overview",filter="",statusFilter="",modelFilter="",sourceFilter="",drawerReturn=null,toastTimer;
const $=id=>document.getElementById(id);
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const I={home:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',users:'<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6M21 21v-3a5 5 0 0 0-4-5"/>',tasks:'<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M9 4V2h6v2M8 10l1 1 2-2m-3 7 1 1 2-2m2-5h4m-4 6h4"/>',chart:'<path d="M3 3v18h18M7 15l5-5 4 3 5-8"/>',store:'<path d="M3 9l2-5h14l2 5M3 9v2a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0V9M5 14v7h14v-7M9 21v-5h6v5M3 9h18"/>',wallet:'<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 8V5l14-3v3M21 11h-6a2 2 0 0 0 0 4h6"/>',award:'<circle cx="12" cy="8" r="5"/><path d="m8 12-2 9 6-3 6 3-2-9"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1"/><circle cx="12" cy="12" r="7"/>',plus:'<path d="M12 5v14M5 12h14"/>',arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',edit:'<path d="m13 6 5 5M4 20l5-1L21 7l-5-5L4 14z"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',bolt:'<path d="M13 2 4 14h7l-1 8 10-12h-7z"/>',reset:'<path d="M3 11a9 9 0 1 1 3 7M3 5v6h6"/>'};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(I[k]||I.info)+'</svg>';
const btn=(label,action,kind="",ic="")=>'<button type="button" class="btn '+kind+'" data-action="'+esc(action)+'">'+(ic?icon(ic):"")+esc(label)+'</button>';
const go=(label,p,kind="ghost")=>btn(label,"go:"+p,kind);
const panels=(title,body,right="")=>'<section class="panel"><div class="panel-head"><h2>'+esc(title)+'</h2>'+right+'</div>'+body+'</section>';
const row=(l,v)=>'<div class="data-row"><span>'+esc(l)+'</span><strong>'+esc(v)+'</strong></div>';
const recordRow=(l,v)=>'<div class="record-row"><span>'+esc(l)+'</span><strong>'+esc(v)+'</strong></div>';
const money=n=>Number(n).toLocaleString("en-US")+" M VND";
const statusClass=s=>["Overdue","Missed appointment"].includes(s)?"red":["Unassigned","Pending review","Action required","Insufficient evidence"].includes(s)?"amber":["Completed","Verified — Meets standard","Eligible","Approved","Verified"].includes(s)?"green":"";
const status=s=>'<span class="status '+statusClass(s)+'">'+esc(s)+'</span>';
const fmtDate=v=>v?new Date(v).toLocaleString("en-GB",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit",hour12:false}):"—";
const age=r=>{const h=r.updatedAt?Math.max(0,Math.floor((Date.now()-Date.parse(r.updatedAt))/3600000)):r.age;return h===0?"Just now":h>=24?Math.floor(h/24)+"d "+h%24+"h ago":h+"h ago";};
const localDate=v=>{if(!v)return "";const d=new Date(v);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)};
const dateField=(id,label,v)=>'<div class="field"><label for="'+id+'">'+esc(label)+'</label><input type="datetime-local" id="'+id+'" name="'+id+'" value="'+esc(localDate(v))+'"></div>';
const noteField=(id,label,value="")=>'<div class="field full"><label for="'+id+'">'+esc(label)+'</label><textarea id="'+id+'" name="'+id+'" maxlength="600">'+esc(value)+'</textarea></div>';
const roleName=()=>({manager:"Phạm Hoàng Long",sales:"Trần Quốc Bảo",channel:"Vũ Thanh Hà"}[S.role]);
const roleTitle=()=>({manager:"Dealer manager",sales:"Sales staff",channel:"Dat Bike manager"}[S.role]);
const visibleRecords=()=>S.role==="sales"?S.records.filter(r=>r.owner==="Trần Quốc Bảo"):S.records;
const nav={
 network:["Dealers","store"],overview:["Dashboard","home"],customers:["Leads","users"],tasks:["Tasks","tasks"],performance:["Performance","chart"],partnership:["Partnership","store"],finance:["Financial Planning","wallet"],reviews:["Rewards & Incentives","award"],settings:["Settings","settings"]
};
function groups(){return S.role==="sales"?[["Workspace",["overview","customers","tasks"]]]:S.role==="channel"?[["Network",["network"]],["Selected dealer",["overview","performance","customers","tasks","partnership","finance","reviews","settings"]]]:[["Workspace",["overview","customers","tasks","performance"]],["Partnership",["partnership","finance","reviews"]],["",["settings"]]];}
function auditDirectionLabel(direction){return direction==="Source → record"?"Source-to-system check":direction==="Record → source"?"System-to-source check":direction;}
function navName(k){if(S.role==="sales"&&k==="customers")return "My leads";if(S.role==="sales"&&k==="tasks")return "My tasks";if(S.role==="channel"&&k==="partnership")return "Partnership";if(S.role==="channel"&&k==="reviews")return "Quality & Incentives";if(S.role==="channel"&&k==="settings")return "Dealer Profile";return nav[k][0]}
function renderNav(){
 $("nav").innerHTML=groups().map(([label,keys])=>'<div class="nav-group">'+(label?'<div class="nav-label">'+esc(label)+'</div>':"")+keys.map(k=>'<button class="nav-item '+(page===k?"active":"")+'" data-action="go:'+k+'" '+(page===k?'aria-current="page"':"")+'>'+icon(nav[k][1])+'<span>'+esc(navName(k))+'</span>'+(k==="tasks"&&taskRecords(visibleRecords()).length?'<span class="nav-count">'+taskRecords(visibleRecords()).length+'</span>':"")+'</button>').join("")+'</div>').join("");
 $("sideTier").textContent=TIER_NAMES[S.currentTier]+" partner";$("accountRole").textContent=roleName();$("accountTitle").textContent=roleTitle();$("accountInitials").textContent=({manager:"HL",sales:"QB",channel:"TH"}[S.role]);$("topInitials").textContent=$("accountInitials").textContent;$("role").value=S.role;
}
function head(title,subtitle="",actions=""){return '<div class="page-head"><div><h1>'+esc(title)+'</h1>'+(subtitle?'<p class="sub">'+esc(subtitle)+'</p>':"")+'</div><div class="head-actions">'+actions+'</div></div>'}
function metric(l,v,ic,accent=false,extra=""){return '<div class="metric '+(accent?"accent":"")+'"><div class="metric-label">'+esc(l)+icon(ic)+'</div><div class="metric-value">'+esc(v)+'</div>'+(extra?'<small>'+esc(extra)+'</small>':"")+'</div>'}
function table(records,compact=false){
 if(!records.length)return '<div class="empty">No records match this view.</div>';
 const heads=compact?["Customer","Next action / due","Status",""]:["Customer","Source / channel","Stage","Status","Owner","Next due",""];
 return '<div class="table-wrap"><table><thead><tr>'+heads.map(h=>'<th>'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+records.map(r=>'<tr><td><strong>'+esc(r.name||r.id)+'</strong><small>'+esc(r.id)+' · '+esc(r.model)+'</small></td>'+(compact?'<td>'+esc(r.next||"—")+'<small>'+esc(fmtDate(r.due))+'</small></td>':'<td>'+esc(r.source)+'<small>'+esc(r.channel)+'</small></td><td>'+esc(STAGES[r.stage])+'</td>')+'<td>'+status(effectiveStatus(r))+'</td>'+(compact?"":'<td>'+esc(r.owner||"Unassigned")+'</td><td>'+esc(fmtDate(r.due))+'<small>'+esc(age(r))+'</small></td>')+'<td><div class="customer-row-actions"><button class="table-link" data-action="lead:'+esc(r.id)+'">Open ›</button>'+(!compact&&S.role==="manager"?'<button type="button" class="customer-more" aria-label="Actions for '+esc(r.name||r.id)+'" title="Customer actions" data-action="customerMenu:'+esc(r.id)+'">···</button>':"")+'</div></td></tr>').join("")+'</tbody></table></div>';
}
function assessment(d){
 const rec=classify(d),capital=d.capital<RULES.growthCapital?"Starter":d.capital<RULES.strategicCapital?"Growth":"Strategic Partner",retail=d.years<2||d.ev==="New to EVs"?"Starter":d.years>=5&&d.area>=150&&d.ev==="Advanced"?"Strategic Partner":"Growth";
 return '<div class="assessment-grid"><div class="assessment-item"><span class="muted small">Investment capacity</span><strong>'+capital+' criteria</strong><p>'+money(d.capital)+' available capital</p></div><div class="assessment-item"><span class="muted small">Local market potential</span><strong>'+esc(d.market)+'</strong><p>Demand, competition and operating conditions</p></div><div class="assessment-item"><span class="muted small">Retail capability</span><strong>'+retail+' criteria</strong><p>'+d.years+' years · '+d.area+' m² · '+esc(d.ev)+'</p></div></div>';
}
function criteria(){return '<details><summary>Assessment criteria</summary><ul><li>Starter: under 750M VND, under 2 years’ retail experience, new to EVs, or low market potential.</li><li>Strategic Partner: at least 1,400M VND, 5 years, 150 m², high market potential and advanced EV operations.</li><li>Growth: other profiles meeting minimum investment and experience criteria.</li></ul><p>Working thresholds for scenario planning. Final selection requires review.</p></details>'}
function profile(){
 const d=S.profile,r=classify(d),pending=S.requested;
 let content=panels("Business information",'<div class="record-list">'+[["Location",d.region],["Available investment",money(d.capital)],["Showroom area",d.area+" m²"],["Retail experience",d.years+" years"],["EV retail capability",d.ev],["Expected monthly sales",d.sales+" vehicles"],["Local market potential",d.market]].map(x=>recordRow(...x)).join("")+'</div>');
 if(profileTab==="assessment")content=panels("Capability assessment",'<div class="panel-body">'+assessment(d)+'<hr class="rule">'+criteria()+'</div>');
 const right=panels("Partnership assessment",'<div class="panel-body"><div class="small muted">Suggested tier</div><div class="tier-big">'+TIER_NAMES[r]+'</div>'+status(pending?"Pending review":r===S.currentTier?"Current tier aligned":"Pending review")+'<hr class="rule">'+row("Current partnership",TIER_NAMES[S.currentTier])+(pending?row("Requested tier",TIER_NAMES[pending.tier]):"")+'<div class="head-actions" style="margin-top:16px">'+go("View packages","partnership","primary")+tierRequestControl()+'</div></div>');
 return '<div class="page-head"><div class="profile-head"><div class="profile-icon">'+icon("store")+'</div><div><h1>Dealer Profile</h1><p class="sub">'+esc(dealerName())+' · '+esc(S.activeDealer)+' · '+esc(d.region)+'</p></div></div>'+btn("Edit profile","edit","", "edit")+'</div><div class="tabs"><button class="tab '+(profileTab==="overview"?"active":"")+'" data-action="profiletab:overview">Dealer Profile</button><button class="tab '+(profileTab==="assessment"?"active":"")+'" data-action="profiletab:assessment">Tier assessment</button></div><div class="profile-grid">'+content+right+'</div>'+(profileTab==="overview"?'<div style="margin-top:18px">'+panels("Capability assessment",'<div class="panel-body">'+assessment(d)+'<hr class="rule">'+criteria()+'</div>')+'</div>':"");
}
function partnership(){
 const recommended=classify(S.profile);
 return head(navName("partnership"),"Current partnership · "+TIER_NAMES[S.currentTier],go("Dealer Profile","settings"))+'<div class="package-grid">'+PACKAGES.map((p,i)=>'<section class="panel package package-tier-'+i+' '+(i===S.currentTier?"selected":"")+'"><div class="small muted">'+(i===S.currentTier?"Current partnership":i===recommended?"Suggested tier":"Partnership tier")+'</div><h2>'+esc(p.name)+'</h2><div class="tier-big">'+finMoney(finance(i,0).funding)+'</div><div class="small muted">Modelled opening funding</div><ul><li>'+p.stock+' inventory vehicles</li><li>'+p.demo+' demo bikes</li><li>'+p.training+'</li><li>'+p.marketing+'</li><li>'+p.leads+'</li><li>Quality incentive eligibility</li></ul>'+btn("Explore financials","finance:"+i,i===S.currentTier?"primary":"")+'</section>').join("")+'</div>'+panels("Tier assessment",'<div class="panel-body">'+assessment(S.profile)+'<hr class="rule">'+row("Suggested tier",TIER_NAMES[recommended])+row("Review status",S.requested?"Pending review":"No change requested")+(S.requested?row("Requested tier",TIER_NAMES[S.requested.tier])+row("Reason",S.requested.reason):"")+'<div class="head-actions" style="margin-top:12px">'+tierRequestControl()+btn("View tier progression","reviewPage:growth","ghost")+'</div></div>');
}
function activeCases(){return AUDIT_CASES.filter(c=>c.id!=="QA-105"||S.review.escalated!==false);}
function reviewOutcome(){
 const cases=activeCases(),results=S.review.results;
 if(cases.some(c=>!results[c.id]))return "Pending review";
 if(cases.some(c=>results[c.id].finding==="Dealer issue — repeated / expired"||(results[c.id].finding==="Dealer issue — correctable"&&!results[c.id].corrected)))return "Action required";
 if(cases.some(c=>results[c.id].finding==="Insufficient evidence"))return "Insufficient evidence";
 return "Verified — Meets standard";
}
function auditCase(id){
 const c=activeCases().find(x=>x.id===id);if(!c)return;
 const manager=S.role==="channel",existing=S.review.results[id],editable=manager&&!S.review.finalized;
 const recovered=id==="QA-103"&&S.review.recovered===true;
 const source=recovered?"Original Zalo thread recovered; timestamp and customer reference match the recorded consultation and quotation request.":c.source;
 const expected=recovered?"Verified — no violation":c.expected;
 const record=S.records.find(r=>r.id===c.record);
 const evidence='<p class="small muted">'+esc(c.sample)+' · '+esc(auditDirectionLabel(c.direction))+'</p><div class="audit-evidence"><h3>Original evidence</h3><p>'+esc(source)+'</p></div><div class="audit-evidence"><h3>System record at sampling</h3><p>'+esc(c.system)+'</p>'+(record?'<p class="small muted">'+esc(record.name)+' · '+esc(record.id)+'</p>':"")+'</div>';
 const form=select("finding","Classification",AUDIT_FINDINGS,existing?.finding||"Verified — no violation")+noteField("reviewNote","Evidence / decision note",existing?.note||"");
 const result=existing?'<div class="audit-evidence"><h3>Recorded decision</h3><p>'+esc(existing.finding)+' · '+esc(existing.note)+'</p><p>'+esc(c.action)+'</p>'+(existing.corrected?'<p>Correction verified.</p>':"")+'</div>':"";
 let actions="";
 if(id==="QA-102"&&existing?.finding==="Dealer issue — correctable"&&!existing.corrected&&!S.review.finalized){actions=manager?'<p class="hint">Check the updated customer record and evidence before verifying the correction.</p>'+btn("Verify correction","verifyCorrection","primary") : btn("Open customer record","auditCustomer:"+c.record,"primary");}
 if(id==="QA-103"&&manager&&!S.review.finalized&&!recovered)actions+= '<p class="hint" style="margin-top:12px">If the original source is later recovered, review the newly available evidence.</p>'+btn("Review recovered source","recoverEvidence");
 if(id==="QA-105"&&existing&&manager&&!S.review.finalized)actions+='<p class="hint">Corrective action remains required. The expired review-period failure is not erased by remediation.</p>';
 openDrawer(c.title,evidence+(editable?'<div class="form-grid">'+form+'</div>':"")+result+'<div style="margin-top:15px">'+actions+'</div>',editable?"Save finding":"",editable?f=>{
 const finding=f.get("finding"),note=String(f.get("reviewNote")||"").trim();if(!note){toast("Record the evidence behind the finding.");return;}
 if(finding!==expected){toast("Classification is not supported by the evidence shown. Recheck source and record.");return;}
 S.review.results[id]={finding,note,corrected:existing?.corrected||false};S.review.outcome=reviewOutcome();closeDrawer();render();toast("Finding recorded.");
 }:null);
}
function finalizeReview(){if(S.role!=="channel"||S.review.finalized)return;const result=reviewOutcome();if(activeCases().some(c=>S.review.results[c.id]?.finding==="Dealer issue — correctable"&&!S.review.results[c.id].corrected)){toast("Verify the first correction before closing this review.");return;}if(result==="Pending review"){toast("Review all active cases first.");return;}S.review.outcome=result;S.review.finalized=true;S.review.consecutive=result==="Verified — Meets standard"?Math.min(2,S.review.priorConsecutive+1):result==="Insufficient evidence"?S.review.priorConsecutive:0;render();toast("Review finalized: "+result);}
function reviewScenario(){if(S.role!=="channel")return;openDrawer("Review scenario",'<p class="hint" style="margin-bottom:15px">Choose a separate evidence set for testing the review rules. This resets findings, not customer records; sampled results do not describe all customers.</p>'+select("scenario","Evidence set",["Escalated repeat issue","Routine review"],"Escalated repeat issue"),"Start review",f=>{S.review={...REVIEW_INITIAL,priorConsecutive:1,results:{},finalized:false,approved:false,escalated:f.get("scenario")==="Escalated repeat issue",recovered:false};closeDrawer();render();toast("Review opened.");});}
function verifyCorrection(){if(S.role!=="channel"||S.review.finalized)return;const r=S.records.find(x=>x.id==="DB-001"),finding=S.review.results["QA-102"];if(!finding||!r||!r.history.some(h=>h.note.toLowerCase().includes("verified call attempt"))||!r.due||Date.parse(r.due)<=Date.now()){toast("Customer record needs a verified call-attempt note and a future follow-up deadline.");return;}finding.corrected=true;S.review.outcome=reviewOutcome();closeDrawer();render();toast("Correction verified.");}
function promote(){if(S.role!=="channel"||S.currentTier>=2||!S.review.finalized||S.review.outcome!=="Verified — Meets standard"||S.review.consecutive<2||classify(S.profile)<S.currentTier+1){toast("Promotion criteria are not yet met.");return;}S.requestHistory=S.requestHistory||[];S.requestHistory.push({tier:S.currentTier+1,decision:"Approve promotion",decisionReason:"Capability and two consecutive verified reviews met",decidedAt:new Date().toISOString(),by:roleName()});S.review.rewardTerms={...rewardTerms()};S.currentTier++;S.review.approved=true;S.requested=null;render();toast("Promotion approved.");}

function render(){
 saveState();renderNav();$("content").innerHTML=({network:networkPage,overview,customers:()=>customers(false),tasks:()=>customers(true),settings:profile,partnership,finance:financial,performance,reviews}[page]||overview)();document.title=navName(page)+" | Dat Bike Partner Hub";if(S.activeDealer!=="DB-TP-001"&&page!=="network"){$("content").innerHTML=$("content").innerHTML.replaceAll("Tan Phu EV Store",esc(dealerName())).replaceAll("DB-TP-001",esc(S.activeDealer));}renderContext();
 if(page==="tasks"||page==="customers"){updateTable();$("search").addEventListener("input",e=>{filter=e.target.value;updateTable(true)});$("statusFilter").addEventListener("change",e=>{statusFilter=e.target.value;updateTable(true)});$("modelFilter").addEventListener("change",e=>{modelFilter=e.target.value;updateTable(true)});$("sourceFilter").addEventListener("change",e=>{sourceFilter=e.target.value;updateTable(true)});}
 if(page==="finance")bindFinance();
}
function routePath(){return "#"+page+(page==="reviews"?"/"+rewardTab:page==="settings"?"/"+profileTab:"");}
function syncRoute(push=false){if(!window.location||!window.history)return;const path=routePath();if(window.location.hash!==path){try{window.history[push?"pushState":"replaceState"](null,"",path)}catch(e){window.location.hash=path;}}}
function allowedPage(p){return groups().some(g=>g[1].includes(p));}
function readRoute(){const parts=(window.location?.hash||"").slice(1).split("/");return {page:allowedPage(parts[0])?parts[0]:"overview",tab:parts[1]||""};}
function setMobileMenu(open,restoreFocus=false){
 const sidebar=$("sidebar"),button=$("mobileMenu"),overlay=$("mobileOverlay");
 const wasOpen=sidebar.classList.contains("open");
 const isMobile=window.matchMedia("(max-width:620px)").matches;
 open=Boolean(open&&isMobile);
 sidebar.classList.toggle("open",open);
 overlay.hidden=!open;
 button.setAttribute("aria-expanded",String(open));
 button.setAttribute("aria-label",open?"Close navigation":"Open navigation");
 if(wasOpen&&!open&&restoreFocus&&isMobile)button.focus();
}
function navigate(p,fromHistory=false,tab=""){if(!allowedPage(p))p="overview";custPage=1;custMonth="";stageFilter="";mobileFiltersOpen=false;perfMonth="";scorePeriod=p==="performance"?periodKey():"";scoreWindow="all";page=p;filter="";statusFilter="";modelFilter="";sourceFilter="";if(p==="reviews"){rewardContext=S.role+":"+S.activeDealer;rewardTab=tab||"summary";}if(p==="settings")profileTab=tab==="assessment"?"assessment":"overview";setMobileMenu(false);render();syncRoute(!fromHistory);window.scrollTo(0,0);}
function restoreRoute(){const route=readRoute();navigate(route.page,true,route.tab);}
window.addEventListener?.("hashchange",()=>{if(window.location.hash!==routePath()){if($("drawerRoot").innerHTML)closeDrawer();restoreRoute();}});
function toast(s){$("toast").textContent=s;$("toast").hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").hidden=true,2800)}
function field(id,label,value,type="text",extra="",required=true){return '<div class="field"><label for="'+id+'">'+esc(label)+'</label><input id="'+id+'" name="'+id+'" type="'+type+'" value="'+esc(value)+'" '+extra+(required?' required':'')+'></div>'}
function select(id,label,options,value){return '<div class="field"><label for="'+id+'">'+esc(label)+'</label><select id="'+id+'" name="'+id+'" '+(options.includes("")?"":"required")+'>'+options.map(x=>'<option value="'+esc(x)+'" '+(String(x)===String(value)?"selected":"")+'>'+esc(x||"Unassigned")+'</option>').join("")+'</select></div>'}
function openDrawer(title,body,submitLabel,onSubmit){
 drawerReturn=document.activeElement;
 $("drawerRoot").innerHTML='<div class="drawer-back" data-action="backdrop"><section class="drawer" role="dialog" aria-modal="true" aria-labelledby="drawerTitle"><div class="drawer-head"><h2 id="drawerTitle">'+esc(title)+'</h2><button class="close" data-action="close" aria-label="Close">'+icon("close")+'</button></div><form id="drawerForm" style="display:flex;flex-direction:column;min-height:0;flex:1"><div class="drawer-body">'+body+'</div><div class="drawer-foot">'+btn("Close","close")+(submitLabel?'<button class="btn primary" type="submit">'+esc(submitLabel)+'</button>':"")+'</div></form></section></div>';
 document.body.style.overflow="hidden";$("drawerForm").addEventListener("submit",e=>{e.preventDefault();if(onSubmit)onSubmit(new FormData(e.target))});$("drawerRoot").querySelector(".close").focus();
}
function closeDrawer(){$("drawerRoot").innerHTML="";document.body.style.overflow="";if(drawerReturn&&drawerReturn.isConnected)drawerReturn.focus();}
function editProfile(){if(S.role==="sales")return;
 const d=S.profile;openDrawer("Edit dealer profile",'<div class="form-grid">'+field("region","Location",d.region,"text",'maxlength="100"')+select("market","Local market potential",["Low","Moderate","High"],d.market)+field("capital","Available investment (M VND)",d.capital,"number",'min="0" max="100000"')+field("area","Showroom area (m²)",d.area,"number",'min="1" max="10000"')+field("years","Retail experience (years)",d.years,"number",'min="0" max="100"')+select("ev","EV retail capability",["New to EVs","Established","Advanced"],d.ev)+field("sales","Expected monthly sales",d.sales,"number",'min="0" max="200"')+'</div>',"Save changes",f=>{S.profile={region:f.get("region"),market:f.get("market"),capital:Number(f.get("capital")),area:Number(f.get("area")),years:Number(f.get("years")),ev:f.get("ev"),sales:Number(f.get("sales"))};S.sales=S.profile.sales;closeDrawer();render();toast("Dealer profile updated.")});
}
function requestTier(){if(S.role==="sales"||S.role==="channel")return;
 openDrawer("Request tier change",'<div class="form-grid">'+select("requested","Requested tier",TIER_NAMES,TIER_NAMES[classify(S.profile)])+'<div class="field full"><label for="reason">Business reason</label><textarea id="reason" name="reason" required maxlength="300" placeholder="Explain the reason for the change."></textarea></div></div><p class="hint" style="margin-top:16px">The current partnership remains unchanged until the request is reviewed.</p>',"Submit request",f=>{const i=TIER_NAMES.indexOf(f.get("requested"));if(i===S.currentTier){toast("This is already the current tier.");return;}if(!String(f.get("reason")).trim()){toast("Enter a business reason.");return;}S.requested={tier:i,reason:String(f.get("reason")).trim(),status:"Pending review",at:new Date().toISOString()};closeDrawer();render();toast("Tier request saved for review.");});
}
function lead(id){
 const r=visibleRecords().find(x=>x.id===id);if(!r)return;const canEdit=S.role!=="channel"&&r.stage!==6;
 const options=["Waiting","Overdue","Missed appointment","Unassigned","Stopped","Completed"];
 openDrawer(r.name||r.id,'<div class="small muted">'+esc(r.id)+' · '+esc(r.model)+'</div><div style="margin:15px 0">'+status(effectiveStatus(r))+'</div><div style="margin-bottom:22px"><h3>Customer information</h3>'+row("Full name",r.name||r.id)+row("Age",r.customerAge?r.customerAge+" years":"Not recorded")+row("Contact reference",r.contact||"Not recorded")+row("Follow-up permission",r.permission||"Not recorded")+row("Created by",r.createdBy||r.history?.at(-1)?.by||"Not recorded")+row("Address",r.address||"Not recorded")+row("Discovery source",r.source)+row("Contact channel",r.channel)+row("Customer need",r.need||"Not recorded")+row("Created",fmtDate(r.createdAt))+(r.stage===6?row("Transaction",r.saleRef||"—")+row("Purchase date",fmtDate(r.purchasedAt))+row("Net sales value",finMoney(r.saleValue)):"")+row("Payment preference",r.payment||"Undecided")+row("Purchase timeframe",r.timeframe||"Exploring options")+row("Preferred contact",r.preferred||r.channel)+'<p class="hint" style="margin-top:12px;white-space:pre-wrap">'+esc(r.notes||"")+'</p>'+'</div><h3 style="margin-bottom:14px">Follow-up details</h3><div class="form-grid">'+select("stage","Current stage",STAGES,STAGES[r.stage])+select("vehicleModel","Vehicle of interest",MODELS,r.model)+select("leadStatus","Follow-up status",options,effectiveStatus(r))+select("owner","Assigned to",["",...staffList()],r.owner)+select("next","Next action",["Confirm contact attempt","Contact customer","Arrange new test ride","Follow up quotation","Assign salesperson","Confirm delivery","Confirm ride appointment","Share product information","Follow up after ride","Discuss test ride","Schedule follow-up","No further action"],r.next||"No further action")+select("stopReason","Stop reason",["","Customer chose not to continue","Unable to contact after attempts","No suitable demo vehicle"],r.stopReason||"")+select("contactOutcome","Contact outcome",OUTCOMES,r.contactOutcome||"Not attempted")+select("permission","Permission to follow up",["Not yet confirmed","Confirmed","Declined"],r.permission||"Not yet confirmed")+field("evidenceRef","Evidence reference (optional)",r.evidenceRef||"","text",'maxlength="80"',false)+dateField("due","Next action deadline",r.due)+dateField("appointment","Test ride appointment",r.appointment)+noteField("activityNote","Activity / outcome note")+'</div>'+(r.id==="DB-001"&&r.stage===1?'<div class="callout">Call record: an outgoing call is recorded. Confirm the outcome before marking the customer contacted.</div>':"")+'<hr class="rule"><h3>Activity history</h3>'+(r.history.length?r.history.map(h=>'<div class="timeline-item"><span class="small muted">'+esc(fmtDate(h.at))+' · '+esc(h.by)+'</span><p>'+esc(h.note)+'</p></div>').join(""):'<p class="hint" style="margin-top:10px">No additional updates.</p>'),canEdit?"Save update":"",canEdit?f=>{
 let stage=STAGES.indexOf(f.get("stage")),st=f.get("leadStatus"),owner=f.get("owner"),next=f.get("next"),stop=f.get("stopReason");
 if(f.get("permission")==="Declined"&&stage!==6){st="Stopped";stop="Customer chose not to continue";}if(stage===6){if(!MODELS.slice(0,5).includes(f.get("vehicleModel"))){toast("Confirm a vehicle model before completing a purchase.");return;}if(!owner){toast("Assign a sales owner before completing a purchase.");return;}st="Completed";}if(st==="Completed"&&stage!==6){toast("Only a completed purchase can close as completed.");return;}
 if(st==="Stopped"&&!stop){toast("Select a reason for stopping the record.");return;}
 if(["Waiting","Overdue","Missed appointment"].includes(st)&&(!owner||next==="No further action")){toast("Assign an owner and next action for open records.");return;}
 if(st==="Unassigned"&&owner){st="Waiting";if(next==="No further action"){toast("Select a next action.");return;}}
 if(st==="Waiting"&&stage===0)stage=1;const due=f.get("due")?new Date(f.get("due")).toISOString():null,appointment=f.get("appointment")?new Date(f.get("appointment")).toISOString():null;if(["Waiting","Overdue","Missed appointment"].includes(st)&&!due){toast("Set a follow-up deadline.");return;}if(stage===3&&!appointment){toast("Set the test ride appointment.");return;}if(st==="Waiting"&&due&&Date.parse(due)<Date.now())st="Overdue";if(st==="Overdue"&&due&&Date.parse(due)>Date.now())st="Waiting";if(!owner&&st!=="Stopped"&&st!=="Completed")st="Unassigned";
 Object.assign(r,{_changed:true,model:MODELS.includes(f.get("vehicleModel"))?f.get("vehicleModel"):r.model,permission:f.get("permission")||r.permission||"Not yet confirmed",contactOutcome:f.get("contactOutcome"),evidenceRef:String(f.get("evidenceRef")||"").trim(),stage,status:st,owner,next:st==="Completed"?"":st==="Stopped"?stop:next,stopReason:st==="Stopped"?stop:"",age:0,updatedAt:new Date().toISOString(),due:["Completed","Stopped"].includes(st)?null:due,appointment,booked:r.booked||stage===3});
 if(stage===4&&!r.rideCompletedAt)r.rideCompletedAt=new Date().toISOString();if(stage===5&&!r.depositAt)r.depositAt=new Date().toISOString();if(stage===6)ensureSale(r);r.history.unshift({at:new Date().toISOString(),by:roleName(),outcome:r.contactOutcome,evidenceRef:r.evidenceRef,note:STAGES[stage]+" · "+st+(String(f.get("activityNote")||"").trim()?" — "+String(f.get("activityNote")).trim():"")});closeDrawer();render();toast("Customer record updated.");
 }:null);
 if(!canEdit)$("drawerForm").querySelectorAll("input,select,textarea").forEach(x=>x.disabled=true);
}
function newLead(){
 if(S.role==="channel")return;
 const id="DB-"+String(Math.max(...S.records.map(r=>Number(r.id.slice(3))||0),...(S.deletedIds||[]).map(id=>Number(id.slice(3))||0),0)+1).padStart(3,"0");
 const core='<p class="hint" style="margin-bottom:14px">Record the enquiry, salesperson and next action. Customer reference: '+id+'</p><div class="form-grid">'+
 field("customerName","Customer name / reference","","text",'maxlength="80"')+
 field("contact","Contact reference (masked)","","text",'placeholder="090 123 45XX" pattern="0[0-9]{2} [0-9]{3} [0-9]{2}[Xx]{2}" maxlength="12"',false)+
 select("source","Discovery source",SOURCES,"Other / unknown")+select("channel","Contact channel",CHANNELS,"Phone")+
 select("model","Vehicle of interest",MODELS,"Undecided")+select("need","Customer need",NEEDS,"Product consultation")+
 select("owner","Assigned salesperson",S.role==="sales"?["Trần Quốc Bảo"]:["",...staffList()],S.role==="sales"?"Trần Quốc Bảo":"")+
 dateField("due","First follow-up deadline",new Date(Date.now()+24*HOURS).toISOString())+
 select("permission","Permission to follow up",["Confirmed","Not yet confirmed","Declined"],"Not yet confirmed")+
 '<div class="field full"><label>Preferred dealership</label><p class="small muted">'+esc(dealerName())+'</p></div>'+noteField("notes","Enquiry / next action note")+'</div>';
 const optional='<details class="lead-optional"><summary>Additional customer details (optional)</summary><div class="form-grid" style="margin-top:12px">'+field("customerAge","Age","","number",'min="18" max="100"',false)+field("address","Address","","text",'maxlength="120"',false)+select("payment","Payment preference",PAYMENTS,"Undecided")+select("timeframe","Purchase timeframe",TIMEFRAMES,"Exploring options")+select("preferred","Preferred contact",CHANNELS,"Phone")+'</div></details>';
 openDrawer("New lead",core+optional,"Create lead",f=>{
 const name=String(f.get("customerName")||"").trim(),contact=String(f.get("contact")||"").trim().toUpperCase(),owner=S.role==="sales"?"Trần Quốc Bảo":String(f.get("owner")||""),need=f.get("need"),channel=f.get("channel"),permission=f.get("permission");
 if(!name){toast("Enter a customer name or reference.");return;}
 if(contact&&!/^0[0-9]{2} [0-9]{3} [0-9]{2}XX$/.test(contact)){toast("Use the masked contact format.");return;}
 if(contact&&S.records.some(r=>String(r.contact||"").toUpperCase()===contact)){toast("Matching contact reference found. Check the existing customer first.");return;}
 if(owner&&!staffList().includes(owner)){toast("Select a valid salesperson.");return;}
 const stage=need==="Immediate test ride"?4:owner?1:0;
 if(stage===4&&(channel!=="Walk-in"||!owner)){toast("A completed walk-in ride needs an assigned salesperson.");return;}
 if(!["Confirmed","Not yet confirmed","Declined"].includes(permission)){toast("Record follow-up permission.");return;}
 const stopped=permission==="Declined",stopReason=stopped?"Customer chose not to continue":"",next=stopped?stopReason:stage===4?"Follow up after ride":owner?"Contact customer":"Assign salesperson";
 const now=new Date().toISOString(),dueRaw=f.get("due"),due=dueRaw&&Number.isFinite(Date.parse(dueRaw))?new Date(dueRaw).toISOString():new Date(Date.now()+24*HOURS).toISOString();
 S.records.push({_changed:true,id,name,contact,customerAge:f.get("customerAge")?Number(f.get("customerAge")):null,address:String(f.get("address")||"").trim(),source:f.get("source"),channel,model:f.get("model"),need,payment:f.get("payment")||"Undecided",timeframe:f.get("timeframe")||"Exploring options",preferred:f.get("preferred")||channel,permission,preferredDealer:S.activeDealer,notes:String(f.get("notes")||""),createdAt:now,updatedAt:now,createdBy:roleName(),due:stopped?null:due,appointment:null,stage,status:stopped?"Stopped":owner?"Waiting":"Unassigned",owner,next,age:0,history:[{at:now,by:roleName(),note:"Enquiry recorded · "+need+" · follow-up permission: "+permission}],booked:false,rideCompletedAt:stage===4?now:null,stopReason});
 closeDrawer();render();toast(name+" added.");
 });
}
document.addEventListener("click",e=>{
 const el=e.target.closest("[data-action]");if(!el)return;const a=el.dataset.action;
 if(a==="backdrop"){if(e.target===el)closeDrawer();return}
 if(handleExtendedAction(a))return;if(a.startsWith("go:"))navigate(a.slice(3));else if(a.startsWith("lead:"))lead(a.slice(5));else if(a.startsWith("customerMenu:"))customerMenu(a.slice(13));else if(a.startsWith("deleteCustomer:"))deleteCustomer(a.slice(15));else if(a.startsWith("profiletab:")){profileTab=a.slice(11);render();syncRoute(true)}else if(a.startsWith("finance:")){S.financeTier=Number(a.slice(8));navigate("finance")}else if(a.startsWith("audit:"))auditCase(a.slice(6));else if(a.startsWith("auditCustomer:")){closeDrawer();lead(a.slice(14));}else if(a==="verifyCorrection")verifyCorrection();else if(a==="recoverEvidence"){if(S.role==="channel"&&!S.review.finalized){S.review.recovered=true;delete S.review.results["QA-103"];S.review.outcome=reviewOutcome();auditCase("QA-103");}}else if(a==="finalize")finalizeReview();else if(a==="reviewScenario")reviewScenario();else if(a==="promote")promote();else if(a==="costs")editCosts();else if(a==="edit")editProfile();else if(a==="request")requestTier();else if(a==="new")newLead();else if(a==="close")closeDrawer();else if(a==="menu")setMobileMenu(!$("sidebar").classList.contains("open"));else if(a==="dismissMenu")setMobileMenu(false,true);else if(a==="toggleFilters"&&(page==="customers"||page==="tasks")){mobileFiltersOpen=!mobileFiltersOpen;syncCustomerFilterUI();}else if(a==="reset"){S=initialState();closeDrawer();navigate("overview");toast("Workspace reset.")}
});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeDrawer();setMobileMenu(false,true)}if(e.key==="Tab"&&$("drawerRoot").innerHTML){const nodes=[...$("drawerRoot").querySelectorAll("button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled)")];if(nodes.length&&e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1).focus()}else if(nodes.length&&!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0].focus()}}});
$("role").addEventListener("change",e=>{S.role=e.target.value;if(S.role!=="channel")switchDealer("DB-TP-001",false);navigate(S.role==="channel"?"network":"overview")});
$("mobileMenu").innerHTML=icon("menu");
window.addEventListener("resize",()=>{if(!window.matchMedia("(max-width:620px)").matches)setMobileMenu(false);});

function appointments(rs){
 const upcoming=rs.filter(r=>r.stage===3&&r.appointment&&Date.parse(r.appointment)>Date.now()).sort((a,b)=>Date.parse(a.appointment)-Date.parse(b.appointment));
 return upcoming.length?'<div class="table-wrap"><table><thead><tr><th>Customer</th><th>Vehicle</th><th>Appointment</th><th>Owner</th><th></th></tr></thead><tbody>'+upcoming.slice(0,8).map(r=>'<tr><td><strong>'+esc(r.name)+'</strong></td><td>'+esc(r.model)+'</td><td>'+esc(fmtDate(r.appointment))+'</td><td>'+esc(r.owner)+'</td><td><button class="table-link" data-action="lead:'+r.id+'">Open ›</button></td></tr>').join("")+'</tbody></table></div>':'<div class="empty">No upcoming test rides.</div>';
}

function breakdown(rs){return '<div class="overview-grid" style="margin-top:18px">'+panels("Vehicle interest",'<div class="panel-body">'+MODELS.map(m=>row(m,rs.filter(r=>r.model===m).length+" customers")).join("")+'</div>')+panels("Team workload",'<div class="table-wrap"><table><thead><tr><th>Owner</th><th>Assigned</th><th>Needs attention</th><th>Purchases</th></tr></thead><tbody>'+staffList().map(o=>{const a=rs.filter(r=>r.owner===o);return '<tr><td>'+esc(o)+'</td><td>'+a.length+'</td><td>'+queue(a).length+'</td><td>'+a.filter(r=>r.stage===6).length+'</td></tr>'}).join("")+'</tbody></table></div>')+'</div>';}


function customerDeleteBlock(r){
 if(S.role!=="manager")return "Only the dealer manager can delete customer records.";
 if(r.stage>=5||r.depositAt||r.purchasedAt||r.saleRef)return "Records with a deposit or completed sale must be retained.";
 if(activeCases().some(c=>c.record===r.id)||(S.activeDealer==="DB-TP-001"&&AUDIT_CASES.some(c=>c.record===r.id)))return "This customer is linked to quality-review evidence and must be retained.";
 return "";
}
function customerMenu(id){
 const r=visibleRecords().find(x=>x.id===id);if(!r||S.role!=="manager")return;
 const block=customerDeleteBlock(r);
 openDrawer("Customer actions",row("Customer",r.name)+row("Reference",r.id)+'<div class="customer-action-list">'+btn("Open customer","lead:"+id)+(block?'<p class="hint">'+esc(block)+'</p>':btn("Delete customer","deleteCustomer:"+id,"danger"))+'</div>',"",null);
}
function deleteCustomer(id){
 const r=visibleRecords().find(x=>x.id===id);if(!r)return;const reason=customerDeleteBlock(r);if(reason){toast(reason);return;}
 openDrawer("Delete customer?",row("Customer",r.name)+row("Reference",r.id)+'<div class="delete-note">This permanently removes the customer record and its follow-up tasks from this local workspace. It cannot be undone.</div>',"Delete customer",()=>{
 const current=S.records.find(x=>x.id===id);if(!current||customerDeleteBlock(current))return;
 S.deletedIds=[...new Set([...(S.deletedIds||[]),id])];S.records=S.records.filter(x=>x.id!==id);
 closeDrawer();render();toast("Customer deleted.");
 });
 const submit=$("drawerForm")?.querySelector?.('button[type="submit"]');if(submit)submit.classList.add("danger");
}
