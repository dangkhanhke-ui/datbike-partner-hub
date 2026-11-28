
const SNAP_KEYS=["profile","currentTier","requested","records","review","sales","financeTier","costs","scenarios","requestHistory"];
function snapshot(){return Object.fromEntries(SNAP_KEYS.map(k=>[k,S[k]]));}
function getDealer(id){return id===S.activeDealer?snapshot():S.dealerSnapshots[id]||dealerSeed(id);}
function dealerName(){return DEALERS.find(d=>d.id===S.activeDealer)?.name||"Tan Phu EV Store";}
function staffList(){const i=DEALERS.findIndex(d=>d.id===S.activeDealer);return i>0?NETWORK_STAFF[i-1]:OWNER;}
function switchDealer(id,navTo=true){if(!DEALERS.some(d=>d.id===id)||id===S.activeDealer){if(navTo)navigate("overview");return;}
 const next=getDealer(id);if(!next)return;S.dealerSnapshots[S.activeDealer]=snapshot();for(const k of SNAP_KEYS)S[k]=next[k];S.activeDealer=id;scoreSource="";scoreModel="";scorePeriod="";if(navTo)navigate("overview");}
function renderContext(){
 const el=document.querySelector?.(".dealer-switch strong");if(el)el.textContent=dealerName();
}
let networkTier="",networkStatus="";
function tableHTML(heads,rows){return '<div class="table-wrap"><table><thead><tr>'+heads.map(h=>'<th>'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';}
function networkPage(){
 const all=DEALERS.map(d=>({d,s:getDealer(d.id)}));
 const view=all.filter(({s})=>(!networkTier||TIER_NAMES[s.currentTier]===networkTier)&&(!networkStatus||s.review.outcome===networkStatus));
 const total=all.reduce((n,{s})=>n+s.records.length,0),attention=all.reduce((n,{s})=>n+queue(s.records).length,0);
 return head("Dealer network","Monitor partner capability, exceptions and resource allocation.")+
 '<div class="metrics">'+metric("Partners",all.length,"store")+metric("Customer records",total,"users")+metric("Open exceptions",attention,"clock",true)+metric("Pending tier requests",all.filter(({s})=>s.requested?.status==="Pending review").length,"tasks")+'</div>'+
 '<div class="network-tiers">'+TIER_NAMES.map((t,i)=>'<div class="panel panel-body"><div class="small muted">'+esc(t)+'</div><div class="tier-big">'+all.filter(({s})=>s.currentTier===i).length+'</div></div>').join("")+'</div>'+
 panels("Dealer directory",'<div class="filters"><select id="netTier" aria-label="Filter tier"><option value="">All tiers</option>'+TIER_NAMES.map(t=>'<option '+(networkTier===t?"selected":"")+'>'+esc(t)+'</option>').join("")+'</select><select id="netStatus" aria-label="Filter review"><option value="">All review outcomes</option>'+["Pending review","Action required","Insufficient evidence","Verified — Meets standard"].map(t=>'<option '+(networkStatus===t?"selected":"")+'>'+esc(t)+'</option>').join("")+'</select></div>'+
 tableHTML(["Dealer","Tier","Customers","Attention","Current review","Previous review",""],view.map(({d,s})=>['<strong>'+esc(d.name)+'</strong><small>'+esc(d.region)+'</small>',esc(TIER_NAMES[s.currentTier]),s.records.length,queue(s.records).length,status(s.review.outcome),status(s.review.archive?.at(-1)?.outcome||"Not reviewed"),btn("Open","dealer:"+d.id,"ghost")])))+
 '<div style="margin-top:18px">'+panels("Support allocation",tableHTML(["Tier","Partners","Monthly support assumption"],TIER_NAMES.map((t,i)=>[esc(t),all.filter(({s})=>s.currentTier===i).length,money(all.filter(({s})=>s.currentTier===i).reduce((n,{s})=>n+(s.costs?.[i]?.support??baseCosts[i].support),0))])))+'</div>';
}
function tierRequestControl(){return S.role==="channel"?(S.requested?.status==="Pending review"?btn("Review tier request","decideTier","primary"):""):btn("Request tier change","request");}
function decideTier(){
 if(S.role!=="channel"||S.requested?.status!=="Pending review")return;
 const q=S.requested,up=q.tier>S.currentTier,eligible=classify(S.profile)>=q.tier&&(!up||(S.review.finalized&&S.review.outcome==="Verified — Meets standard"&&S.review.consecutive>=2));
 openDrawer("Tier request · "+dealerName(),row("Requested tier",TIER_NAMES[q.tier])+row("Business reason",q.reason)+row("Capability",classify(S.profile)>=q.tier?"Meets criteria":"Not met")+row("Quality progression",up?(eligible?"Eligible":"Not yet eligible"):"Not applicable")+select("decision","Decision",eligible?["Approve","Decline"]:["Decline","Return for review"],eligible?"Approve":"Return for review")+noteField("reason","Decision reason"),"Record decision",f=>{
 const reason=String(f.get("reason")||"").trim(),decision=f.get("decision");if(!reason){toast("Enter a decision reason.");return;}
 if(decision==="Approve"&&!eligible){toast("Requirements not met.");return;}
 S.requestHistory=S.requestHistory||[];S.requestHistory.push({...q,decision,decisionReason:reason,decidedAt:new Date().toISOString(),by:roleName()});
 if(decision==="Approve"){S.currentTier=q.tier;S.review.approved=true;}S.requested=null;closeDrawer();render();toast("Tier decision saved.");
 });
}
function reviewHistoryPanel(){
 const entries=[...(S.review.archive||[])];if(S.review.finalized&&!entries.some(x=>x.period===S.review.period))entries.push({period:S.review.period,outcome:S.review.outcome,reward:rewardStatus(),consecutive:S.review.consecutive});
 return panels("Review periods",tableHTML(["Period","Outcome","Reward","Verified streak"],entries.map(x=>[esc(x.period),status(x.outcome),esc(x.reward),x.consecutive]).concat(S.review.finalized?[]:[[esc(S.review.period||periodKey()),status(S.review.outcome),esc(rewardStatus()),S.review.consecutive]])));
}
function activeCases(){if(S.activeDealer!=="DB-TP-001")return [];return S.review.evidenceSet==="routine"?ROUTINE_CASES:S.review.period===periodKey()?AUDIT_CASES:[];}
function reviewOutcome(){
 const cases=activeCases(),res=S.review.results||{};
 if(!cases.length||cases.some(c=>!res[c.id]))return "Pending review";
 if(cases.some(c=>res[c.id].finding==="Dealer issue — repeated / expired"))return "Action required";
 if(cases.some(c=>res[c.id].finding==="Dealer issue — correctable"&&S.review.actions?.[c.id]?.status!=="Verified"))return "Action required";
 const m=evidenceMetrics(cases,res);
 if(cases.some(c=>res[c.id].finding==="Insufficient evidence")||!m.coverage.d||!m.accuracy.d||m.coverage.n<m.coverage.d||m.accuracy.n<m.accuracy.d)return "Insufficient evidence";
 return "Verified — Meets standard";
}
function rewardStatus(){if(!S.review.finalized)return "Pending review";return S.review.outcome==="Verified — Meets standard"?"Eligible":S.review.outcome==="Action required"?"Not eligible this period":"Pending evidence";}
function finalizeReview(){
 if(S.role!=="channel"||S.review.finalized)return;
 const result=reviewOutcome();
 if(result==="Pending review"){toast("Review all available cases first. No evidence set means no decision.");return;}
 if(activeCases().some(c=>S.review.results[c.id]?.finding==="Dealer issue — correctable"&&S.review.actions?.[c.id]?.status!=="Verified")){toast("Complete the first correction and verify it before closing.");return;}
 S.review.outcome=result;S.review.finalized=true;
 S.review.consecutive=result==="Verified — Meets standard"?Math.min(2,(S.review.priorConsecutive||0)+1):0;
 render();toast("Review finalized: "+result);
}
function reviewScenario(){if(S.role!=="channel"||!S.review.finalized)return;
 openDrawer("Open next review period",row("Current period",S.review.period)+row("Next period",nextPeriod(S.review.period))+'<p class="hint">The next period starts without evidence. It cannot qualify for rewards until independent samples are available.</p>',"Open next period",()=>{
 const prev=S.review,archive=[...(prev.archive||[]),{period:prev.period,outcome:prev.outcome,reward:rewardStatus(),consecutive:prev.consecutive,results:prev.results,actions:prev.actions}];
 S.review={period:nextPeriod(prev.period),archive,results:{},actions:{},priorConsecutive:prev.consecutive,consecutive:prev.consecutive,outcome:"Pending review",finalized:false,approved:false};closeDrawer();render();toast("Next period opened.");
 });}
function nextPeriod(p){const [y,m]=p.split("-").map(Number);return new Date(Date.UTC(y,m,1)).toISOString().slice(0,7);}
let scoreSource="",scoreModel="",scorePeriod="";
function scorecardPanel(){
 const cases=activeCases(),res=S.review.results||{},m=evidenceMetrics(cases,res),rs=visibleRecords().filter(r=>(!scoreSource||r.source===scoreSource)&&(!scoreModel||r.model===scoreModel)&&(!scorePeriod||r.createdAt?.slice(0,7)===scorePeriod));
 const ended=rs.filter(r=>r.booked&&r.appointment&&Date.parse(r.appointment)<=Date.now()),rides=ended.filter(r=>r.stage>=4).length;
 const follow=cases.filter(c=>c.sample==="Random source sample"&&c.followup&&res[c.id]&&res[c.id].finding!=="Insufficient evidence");
 const timely=follow.filter(c=>c.followup==="On time").length;
 const percent=(n,d)=>d?Math.round(n/d*100)+"% ("+n+"/"+d+")":"Not measurable";
 return '<div style="margin-top:18px">'+panels("Customer-care scorecard · "+esc(S.review.period||periodKey()),'<div class="panel-body"><h3 style="margin-bottom:12px">Independent audit sample · full review scope</h3>'+row("Independent lead coverage",m.coverage.complete?percent(m.coverage.n,m.coverage.d):"Sample pending")+row("Verified record accuracy",percent(m.accuracy.n,m.accuracy.d))+row("Verified timely follow-up",percent(timely,follow.length))+row("Insufficient evidence",m.unknown+" assessed cases")+row("Awaiting assessment",m.unreviewed+" cases")+row("Random / targeted samples",m.random+" / "+m.targeted)+'<hr class="rule"><h3 style="margin-bottom:12px">Recorded customer cohort</h3><div class="filters score-filters"><select id="scorePeriod" aria-label="Customer creation period"><option value="">All creation months</option>'+[...new Set(visibleRecords().map(r=>r.createdAt?.slice(0,7)).filter(Boolean))].sort().map(x=>'<option '+(scorePeriod===x?"selected":"")+'>'+esc(x)+'</option>').join("")+'</select><select id="scoreSource" aria-label="Source"><option value="">All sources</option>'+SOURCES.map(x=>'<option '+(scoreSource===x?"selected":"")+'>'+esc(x)+'</option>').join("")+'</select><select id="scoreModel" aria-label="Vehicle"><option value="">All models</option>'+MODELS.map(x=>'<option '+(scoreModel===x?"selected":"")+'>'+esc(x)+'</option>').join("")+'</select></div>'+row("Recorded customers",rs.length)+row("Booked rides completed · due cohort",percent(rides,ended.length))+row("Open operational exceptions",queue(rs).length)+row("Stopped customers",rs.filter(r=>r.status==="Stopped").length)+[...new Set(rs.filter(r=>r.status==="Stopped").map(r=>r.stopReason||"Unknown"))].map(reason=>row(reason,rs.filter(r=>r.status==="Stopped"&&(r.stopReason||"Unknown")===reason).length+" records")).join("")+'<p class="hint" style="margin-top:12px">Independent source coverage excludes brand-controlled omissions. Targeted findings are not extrapolated to the dealership. No independent walk-in source means coverage is not measurable for that channel. Booked-ride cohort excludes immediate walk-ins and records without an appointment date.</p></div>')+'</div>';
}
function reviews(){
 const cases=activeCases(),res=S.review.results||{},actions=S.review.actions||{},cap=classify(S.profile)>=S.currentTier+1,manager=S.role==="channel";
 const canPromote=manager&&S.currentTier<2&&cap&&S.review.finalized&&S.review.outcome==="Verified — Meets standard"&&S.review.consecutive>=2;
 return head(navName("reviews"),dealerName()+" · "+S.review.period+(S.review.practice?" · Practice review":""))+
 '<div class="overview-grid">'+panels("Tier progression",'<div class="panel-body"><div class="tier-big">'+esc(TIER_NAMES[S.currentTier])+'</div>'+row("Next tier",TIER_NAMES[S.currentTier+1]||"Highest tier")+row("Consecutive verified reviews",S.review.consecutive+" of 2")+row("Capability",S.currentTier===2?"Not applicable":cap?"Meets criteria":"Not yet met")+(canPromote?btn("Approve promotion","promote","primary"):"")+'</div>')+panels("Supplementary reward",'<div class="panel-body"><div class="tier-big" style="font-size:22px">'+esc(rewardStatus())+'</div>'+row("Review outcome",S.review.outcome)+row("Base commission","Unchanged")+row("Existing discounts","Unchanged")+'</div>')+'</div>'+
 panels("Evidence review",cases.length?tableHTML(["Case","Sample / direction","Finding",""],cases.map(c=>['<strong>'+esc(c.title)+'</strong><small>'+c.id+'</small>',esc(c.sample)+'<small>'+esc(c.direction)+'</small>',esc(res[c.id]?.finding||"Not reviewed"),btn("Open","audit:"+c.id,"ghost")])):'<div class="empty">No independent evidence set available for this period.</div>')+
 '<div style="margin-top:18px">'+panels("Corrective actions",Object.keys(actions).length?tableHTML(["Case","Assigned to","Deadline","Status",""],Object.entries(actions).map(([id,v])=>[esc(id),esc(v.owner),esc(fmtDate(v.deadline)),status(v.status),btn("Open","correction:"+id,"ghost")])):'<div class="empty">No corrective actions assigned.</div>')+'</div>'+
 '<div style="margin-top:18px">'+reviewHistoryPanel()+'</div>'+scorecardPanel()+
 (manager?'<div class="head-actions" style="margin-top:18px">'+(!S.review.finalized?btn("Finalize review","finalize","primary"):btn("Open next review period","reviewScenario","primary"))+tierRequestControl()+'</div>':"");
}
function auditCase(id){
 const c=activeCases().find(x=>x.id===id);if(!c)return;
 const existing=S.review.results[id],editable=S.role==="channel"&&!S.review.finalized,recovered=id==="QA-103"&&S.review.recovered;
 const source=recovered?"Recovered original Zalo thread matches consultation and customer reference.":c.source;
 const expected=recovered?"Verified — no violation":c.expected;
 const evidence='<div class="audit-evidence"><h3>Original source</h3><p>'+esc(source)+'</p></div><div class="audit-evidence"><h3>System record at sampling</h3><p>'+esc(c.system)+'</p></div>';
 openDrawer(c.title,'<p class="small muted">'+esc(c.sample)+' · '+esc(c.direction)+'</p>'+evidence+(editable?select("finding","Classification",["",...AUDIT_FINDINGS],existing?.finding||"")+noteField("reviewNote","Evidence / decision note",existing?.note||""):"")+
 (existing?'<div class="audit-evidence">'+row("Finding",existing.finding)+row("Decision note",existing.note)+'<p>'+esc(c.action)+'</p></div>':"")+
 (S.review.actions?.[id]?btn("Open corrective action","correction:"+id,"primary"):"")+
 (editable&&id==="QA-103"&&!recovered?btn("Review recovered source","recoverEvidence"):""),
 editable?"Save finding":"",editable?f=>{
 const finding=f.get("finding"),note=String(f.get("reviewNote")||"").trim();if(!note){toast("Enter evidence note.");return;}if(finding!==expected){toast("Finding is not supported by the supplied source. Recheck the evidence.");return;}
 S.review.results[id]={finding,note,at:new Date().toISOString(),by:roleName()};
 if(["Dealer issue — correctable","Dealer issue — repeated / expired","Brand-side issue"].includes(finding)&&!S.review.actions[id]){
 S.review.actions[id]={owner:finding==="Brand-side issue"?"Dat Bike channel team":S.records.find(r=>r.id===c.record)?.owner||"Dealer manager",deadline:offset(48),requirement:c.action,status:"Assigned",submission:null,lateRepeat:finding==="Dealer issue — repeated / expired"};
 }
 S.review.outcome=reviewOutcome();closeDrawer();render();toast("Finding recorded.");
 }:null);
}
function correction(id){
 const a=S.review.actions?.[id],c=activeCases().find(x=>x.id===id);if(!a||!c)return;
 const channel=S.role==="channel",brand=a.owner==="Dat Bike channel team",record=S.records.find(r=>r.id===c.record);
 const canSubmit=a.status!=="Verified"&&(brand?channel:!channel);
 const canVerify=channel&&a.status==="Submitted";
 const info=row("Assigned to",a.owner)+row("Deadline",fmtDate(a.deadline))+row("Status",a.status)+'<div class="audit-evidence"><p>'+esc(a.requirement)+'</p></div>'+
 (a.submission?row("Evidence reference",a.submission.ref)+row("Correction outcome",a.submission.outcome)+row("Submission note",a.submission.note)+row("Submitted",fmtDate(a.submission.at)):"")+
 (record?row("Current record",record.name+" · "+STAGES[record.stage])+row("Current contact outcome",record.contactOutcome||"Not recorded")+row("Next deadline",fmtDate(record.due)):"");
 const form=canVerify?select("decision","Verification decision",["Verify correction","Return for revision"],"Verify correction")+noteField("note","Verification note"):canSubmit?select("outcome","Correction outcome",id==="QA-102"?["Recorded call attempt","Recorded confirmed consultation"]:["Routed enquiry","Remediation plan submitted"],id==="QA-102"?"Recorded call attempt":brand?"Routed enquiry":"Remediation plan submitted")+field("reference","Evidence reference","","text",'maxlength="80"')+noteField("note","Correction note"):"";
 openDrawer("Corrective action · "+id,info+form+(record&&!channel?btn("Open customer","auditCustomer:"+record.id):""),canVerify?"Save verification":canSubmit?"Submit correction":"",(canVerify||canSubmit)?f=>{
 const note=String(f.get("note")||"").trim();if(!note){toast("Add a note.");return;}
 if(canVerify){if(f.get("decision")==="Verify correction"){if(id==="QA-102"&&(!record||record.contactOutcome!=="Attempted — outcome unknown"||record.evidenceRef!=="CALL-1127-04"||!record.due||Date.parse(record.due)<=Date.now()||a.submission.ref!=="CALL-1127-04")){toast("Match the verified call attempt, original call reference and future follow-up deadline.");return;}if(id==="QA-102"&&Date.parse(a.submission.at)>Date.parse(a.deadline)){toast("Submission was late. Return for review; do not mark as corrected in time.");return;}a.status="Verified";a.verifiedAt=new Date().toISOString();a.verifiedBy=roleName();a.verificationNote=note;}else {a.status="Returned";a.verificationNote=note;}}
 else{const ref=String(f.get("reference")||"").trim();if(!ref){toast("Enter an evidence reference.");return;}a.submission={ref,note,outcome:f.get("outcome"),at:new Date().toISOString(),by:roleName()};a.status="Submitted";}
 if(!S.review.finalized)S.review.outcome=reviewOutcome();closeDrawer();render();toast("Corrective action updated.");
 }:null);
}
function verifyCorrection(){correction("QA-102");}
function feasibilityPanel(){
 const rows=PACKAGES.map((p,i)=>{const q=S.scenarios?.[i]||{low:Math.round(S.profile.sales*.6),base:S.profile.sales,high:Math.round(S.profile.sales*1.2),budget:p.support};const f=finance(i,q.base);return [esc(p.name),q.low+" / "+q.base+" / "+q.high,[q.low,q.base,q.high].map(v=>money(finance(i,v).profit)).join(" / "),money(p.capital),esc(S.profile.capital>=p.capital?"Fits capital":"Capital gap"),esc(q.base>=f.breakEven?"Above break-even":"Below break-even"),esc(p.support<=q.budget?"Within assumed budget":"Budget gap"),btn("Edit","scenario:"+i,"ghost")];});
 return '<div style="margin-top:18px">'+panels("Financial feasibility · by package",tableHTML(["Package","Low / base / high sales","Operating profit (L / B / H)","Initial investment","Capital","Sales feasibility","Brand support",""],rows)+'<div class="panel-body"><p class="hint">Scenario inputs and support budgets are assumptions. Initial capital is assessed separately from working capital to avoid double counting; validate whether inventory is included in the investment amount. No quality reward is included in profit.</p></div>')+'</div>';
}
function scenarioEdit(i){
 const p=PACKAGES[i],q=S.scenarios?.[i]||{low:Math.round(S.profile.sales*.6),base:S.profile.sales,high:Math.round(S.profile.sales*1.2),budget:p.support};
 openDrawer("Scenario assumptions · "+p.name,'<div class="form-grid">'+field("low","Low monthly sales",q.low,"number",'min="0" max="200"')+field("base","Base monthly sales",q.base,"number",'min="0" max="200"')+field("high","High monthly sales",q.high,"number",'min="0" max="200"')+field("budget","Brand support budget (M VND)",q.budget,"number",'min="0" max="1000" step="0.1"')+'</div>',"Save scenario",f=>{
 const q={low:Number(f.get("low")),base:Number(f.get("base")),high:Number(f.get("high")),budget:Number(f.get("budget"))};if(q.low>q.base||q.base>q.high){toast("Low ≤ base ≤ high required.");return;}S.scenarios=S.scenarios||{};S.scenarios[i]=q;closeDrawer();render();toast("Scenario updated.");
 });
}
function handleExtendedAction(a){
 if(a.startsWith("dealer:")){if(S.role==="channel")switchDealer(a.slice(7));return true;}
 if(a==="decideTier"){decideTier();return true;}
 if(a.startsWith("correction:")){correction(a.slice(11));return true;}
 if(a.startsWith("scenario:")){scenarioEdit(Number(a.slice(9)));return true;}
 if(a.startsWith("research:")){researchTask(a.slice(9));return true;}
 if(a==="exportResearch"){exportResearch();return true;}
 if(a==="practiceReview"){practiceReview();return true;}
 return false;
}
document.addEventListener("change",e=>{if(e.target.id==="netTier"){networkTier=e.target.value;render()}if(e.target.id==="netStatus"){networkStatus=e.target.value;render()}if(e.target.id==="scoreSource"){scoreSource=e.target.value;render()}if(e.target.id==="scoreModel"){scoreModel=e.target.value;render()}if(e.target.id==="scorePeriod"){scorePeriod=e.target.value;render()}});

const ROUTINE_CASES=[
 {id:"QA-R01",direction:"Source → record",sample:"Random source sample",title:"Quotation enquiry",source:"Original dealer phone reference CALL-R01: customer requested a quote and consented to contact. Follow-up deadline 10:00; response logged 09:40.",system:"Matching quotation enquiry, contact reference and timely follow-up recorded.",expected:"Verified — no violation",action:"Retain record.",responsibility:"Dealer",eligible:true,matched:true,followup:"On time"},
 {id:"QA-R02",direction:"Record → source",sample:"Random record sample",title:"Confirmed ride appointment",source:"Original customer message confirms a test ride and the scheduled date.",system:"Matching appointment and customer reference recorded.",expected:"Verified — no violation",action:"Retain record.",responsibility:"Dealer"},
 {id:"QA-R03",direction:"Source → record",sample:"Random source sample",title:"Matched showroom enquiry",source:"Independent reception register records eligible showroom enquiry and contact permission; response before deadline confirmed.",system:"Matching enquiry and follow-up recorded.",expected:"Verified — no violation",action:"Retain record.",responsibility:"Dealer",eligible:true,matched:true,followup:"On time"}
];
function practiceReview(){
 if(S.role!=="channel")return;
 openDrawer("Practice review scenario",'<p class="hint">This is a separate synthetic review scenario for demonstrating successful progression, not another real review period. It replaces the selected dealer’s current local practice review. The original can be restored with Reset workspace.</p>'+select("scenario","Evidence set",["Routine verified care","Escalated repeat issue"],"Routine verified care"),"Start practice",f=>{
 switchDealer("DB-TP-001",false);S.review={period:periodKey(),archive:[{period:periodKey(-1),outcome:"Verified — Meets standard",reward:"Eligible",consecutive:1}],priorConsecutive:1,consecutive:1,outcome:"Pending review",results:{},actions:{},finalized:false,approved:false,evidenceSet:f.get("scenario")==="Routine verified care"?"routine":"escalated",practice:true};closeDrawer();navigate("reviews");toast("Practice evidence loaded.");
 });
}
