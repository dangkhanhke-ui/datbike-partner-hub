
// V10 reward entitlement and review interface. No actual payments are made.
let rewardTab="summary",rewardContext="";
function rewardTerms(){
 const r=S.review;
 return r.rewardTerms||{tier:S.currentTier,amount:financeInputs(S.currentTier).reward,budget:financeInputs(S.currentTier).budget,support:finance(S.currentTier,0).support};
}
function rewardStatus(){
 const r=S.review;
 if(r.rewardApproval)return "Approved";
 if(!r.finalized)return "Pending review";
 return r.outcome==="Verified — Meets standard"?"Eligible":r.outcome==="Action required"?"Not eligible this period":"Pending evidence";
}
function rewardPeriodLabel(p){const v=p||periodKey();return new Date(v+"-01T00:00:00Z").toLocaleDateString("en-GB",{month:"long",year:"numeric",timeZone:"UTC"});}
function rewardPeriodEnd(p){const [y,m]=(p||periodKey()).split("-").map(Number);return new Date(Date.UTC(y,m,0)).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});}
function rewardFacts(){
 const r=S.review,cases=activeCases(),res=r.results||{},actions=r.actions||{},checked=cases.filter(c=>res[c.id]).length,unknown=cases.filter(c=>res[c.id]?.finding==="Insufficient evidence").length;
 const dealerActions=Object.entries(actions).filter(([id,v])=>v.owner!=="Dat Bike channel team"),open=dealerActions.filter(([id,v])=>v.status!=="Verified"),repeated=cases.filter(c=>res[c.id]?.finding==="Dealer issue — repeated / expired").length;
 return {r,cases,res,actions,checked,unknown,dealerActions,open,repeated,terms:rewardTerms()};
}
function rewardMessage(f){
 if(f.r.rewardApproval)return "The quality reward has been approved in this workspace. No payment has been issued.";
 if(f.r.finalized&&f.r.outcome==="Verified — Meets standard")return "Quality requirements met. Dat Bike can now approve the supplementary reward.";
 if(f.r.finalized&&f.r.outcome==="Action required")return "No supplementary reward for this period. Your existing tier, commission and discounts remain unchanged.";
 if(f.r.finalized)return "Evidence is insufficient. No pass or fail is recorded; reward remains undecided.";
 if(f.repeated)return "A repeated dealer-controlled issue has been verified. The review must be completed before a final decision.";
 if(f.open.length)return "Complete the assigned corrective actions and submit evidence for verification.";
 if(!f.cases.length)return "Independent evidence is not available yet. Dat Bike must collect samples before deciding.";
 if(f.unknown)return "Dat Bike needs additional evidence before confirming quality.";
 if(f.checked<f.cases.length)return "Dat Bike is checking selected customer records. Continue your normal follow-up tasks.";
 return "Evidence reviewed. Awaiting Dat Bike's final quality decision.";
}
function rewardRequirement(label,state,detail){return '<div class="reward-requirement"><span class="reward-check '+(state==="Met"?"met":state==="Issue"?"issue":"pending")+'">'+icon(state==="Met"?"check":state==="Issue"?"info":"clock")+'</span><div><strong>'+esc(label)+'</strong><small>'+esc(detail)+'</small></div><span class="reward-state">'+esc(state)+'</span></div>';}
function rewardProgress(f){
 const pct=f.cases.length?100*f.checked/f.cases.length:0;
 return '<div class="reward-track" aria-label="'+f.checked+' of '+f.cases.length+' evidence cases reviewed"><i style="width:'+pct+'%"></i></div>';
}
function rewardHero(f){
 const r=f.r,term=f.terms,st=rewardStatus(),approved=!!r.rewardApproval,failed=r.finalized&&r.outcome==="Action required";
 const amount=approved?r.rewardApproval.amount:failed?0:term.amount;
 const caption=approved?"Approved supplementary reward":failed?"Reward for this period":"Potential supplementary reward";
 const detail=approved?"Approved, not paid":failed?"Not eligible this period":"Conditional on verified quality and approval";
 return '<div class="reward-hero"><section class="panel reward-money"><div class="panel-body"><div class="reward-top"><span class="small muted">'+caption+'</span>'+status(st)+'</div><div class="reward-amount">'+esc(finMoney(amount))+'</div><p class="hint">'+esc(detail)+'</p><div class="reward-message">'+icon(approved?"check":"info")+'<p>'+esc(rewardMessage(f))+'</p></div><div class="reward-bottom">'+row("Reward basis",TIER_NAMES[term.tier]+" · once per review period")+row("Base commission & discounts","Unchanged")+'</div></div></section>'+
 '<section class="panel"><div class="panel-body reward-period"><h2>Current review period</h2><div class="reward-period-name">'+esc(rewardPeriodLabel(r.period))+'</div>'+row("Period ends",rewardPeriodEnd(r.period))+row("Evidence assessed",f.checked+" / "+f.cases.length)+rewardProgress(f)+row("Dealer actions open",f.open.length)+row("Quality decision",r.finalized?r.outcome:"Not finalized")+'<p class="hint">Period end is not a guaranteed payment date.</p></div></section></div>';
}
function rewardEligibility(f){
 const r=f.r,pass=r.finalized&&r.outcome==="Verified — Meets standard",reviewed=f.cases.length>0&&f.checked===f.cases.length;
 const state=(ok)=>ok?"Met":"Pending";
 return panels("What needs to happen",'<div class="panel-body reward-reqs">'+rewardRequirement("Active partnership","Met","All three partnership tiers can qualify.")+
 rewardRequirement("Independent evidence reviewed",state(reviewed),f.checked+" of "+f.cases.length+" cases assessed")+
 rewardRequirement("Customer-care quality confirmed",pass?"Met":f.repeated?"Issue":"Pending",f.unknown?f.unknown+" case(s) need additional evidence":pass?"Verified standard met":"Requires sufficient source evidence")+
 rewardRequirement("Dealer corrective actions resolved",f.repeated?"Issue":f.open.length?"Issue":reviewed?"Met":"Pending",f.open.length?f.open.length+" action(s) still open":reviewed?"No unresolved dealer actions":"Awaiting assessment")+
 rewardRequirement("Final reward decision",r.rewardApproval?"Met":r.finalized&&r.outcome==="Action required"?"Issue":"Pending",r.rewardApproval?"Approved by "+r.rewardApproval.by:pass?"Eligible; awaiting approval":"Dat Bike must complete the review")+'</div>');
}
function rewardProgression(){
 const r=S.review,i=S.currentTier,next=i+1,highest=i===2,cap=!highest&&classify(S.profile)>=next,streak=r.consecutive||0;
 const can=S.role==="channel"&&!highest&&cap&&r.finalized&&r.outcome==="Verified — Meets standard"&&streak>=2&&!r.approved;
 return panels("Partnership growth",'<div class="panel-body"><div class="reward-tier-path"><div><small>Current tier</small><strong>'+esc(TIER_NAMES[i])+'</strong></div><span>'+icon("arrow")+'</span><div><small>Next tier</small><strong>'+esc(highest?"Highest tier reached":TIER_NAMES[next])+'</strong></div></div>'+
 (highest?'<p class="hint">Maintain verified customer care to remain eligible for supplementary rewards.</p>':rewardRequirement("Two consecutive verified periods",streak>=2?"Met":"Pending",streak+" of 2 verified")+rewardRequirement("Next-tier business capability",cap?"Met":"Pending",cap?"Capability criteria met":"Review capital, market and retail capability")+rewardRequirement("Dat Bike approval",r.approved?"Met":"Pending","Promotion is not automatic.")+
 '<div class="reward-benefits"><h3>Next-tier package benefits</h3><p>'+esc(PACKAGES[next].training+" · "+PACKAGES[next].marketing+" · "+PACKAGES[next].leads)+'</p><p class="hint">Subject to agreed investment and package conditions.</p></div>')+
 '<div class="head-actions" style="margin-top:14px">'+go("Compare packages","partnership")+go("View financial plan","finance")+(can?btn("Approve promotion","promote","primary"):"")+(S.role==="channel"?tierRequestControl():"")+'</div></div>');
}
function rewardActions(f,all=false){
 const entries=all?Object.entries(f.actions):f.dealerActions;
 return panels(all?"Corrective action queue":"Your corrective actions",entries.length?tableHTML(["Issue","Assigned to","Deadline","Status",""],entries.map(([id,v])=>['<strong>'+esc(f.cases.find(c=>c.id===id)?.title||id)+'</strong><small>'+esc(id)+'</small>',esc(v.owner),esc(fmtDate(v.deadline)),status(v.status==="Verified"?"Verified":Date.parse(v.deadline)<Date.now()&&v.status!=="Submitted"?"Overdue":v.status),btn("Open","correction:"+id,"ghost")])):'<div class="empty">'+(all?"No corrective actions assigned.":"No action assigned to your dealership yet.")+'</div>');
}
function rewardEvidence(f){
 const body=f.cases.length?tableHTML(["Evidence case","Selection / direction","Finding",""],f.cases.map(c=>['<strong>'+esc(c.title)+'</strong><small>'+esc(c.id)+'</small>',esc(c.sample)+'<small>'+esc(c.direction)+'</small>',esc(f.res[c.id]?.finding||"Not reviewed"),btn("Open","audit:"+c.id,"ghost")])):'<div class="empty">No independent evidence available for this review period.</div>';
 return panels("Evidence review queue",body,'<span class="small muted">'+f.checked+" / "+f.cases.length+" assessed</span>");
}
function rewardHistoryPanel(){
 const r=S.review,history=[...(r.archive||[])],current={period:r.period,outcome:r.finalized?r.outcome:"Pending review",reward:rewardStatus(),consecutive:r.consecutive,amount:r.rewardApproval?.amount??(r.finalized&&r.outcome==="Action required"?0:null),approval:r.rewardApproval};
 if(!history.some(x=>x.period===current.period))history.push(current);
 return panels("Reward & review history",tableHTML(["Period","Quality outcome","Reward status","Approved amount","Verified streak"],history.slice().reverse().map(x=>[esc(rewardPeriodLabel(x.period)),status(x.outcome),esc(x.reward||"Pending review"),x.amount===null||x.amount===undefined?"—":esc(finMoney(x.amount)),x.consecutive??0]))+'<div class="panel-body"><p class="hint">Historical periods without an approved amount show a dash. Approval is a local workflow decision, not a payment or cash receipt.</p></div>');
}
function rewardDecision(f){
 const r=f.r,term=f.terms,remaining=finRound(term.budget-term.support-term.amount),eligible=r.finalized&&r.outcome==="Verified — Meets standard";
 return panels("Review & reward decision",'<div class="panel-body">'+row("Quality decision",r.finalized?r.outcome:"Awaiting finalization")+row("Reward at review tier",finMoney(term.amount))+row("Monthly support allocation",finMoney(term.support))+row("Monthly budget headroom after reward",finMoney(remaining))+
 (r.rewardApproval?row("Approved by",r.rewardApproval.by)+row("Approval date",fmtDate(r.rewardApproval.at)):"")+
 '<div class="head-actions" style="margin-top:14px">'+(!r.finalized?btn("Finalize quality review","finalize","primary"):eligible&&!r.rewardApproval?btn("Approve supplementary reward","approveReward","primary"):"")+(r.finalized?btn("Open next period","reviewScenario"):"")+'</div><p class="hint" style="margin-top:10px">Quality eligibility is independent of the budget. Approval can be held if the planned allocation is insufficient. No real payment is executed.</p></div>');
}
function reviews(){
 const context=S.role+":"+S.activeDealer;if(rewardContext!==context){rewardTab="summary";rewardContext=context;}
 const f=rewardFacts(),channel=S.role==="channel",tabs=channel?[["summary","Review overview"],["evidence","Evidence queue"],["actions","Corrective actions"],["score","Quality scorecard"],["history","History"]]:[["summary","Reward overview"],["actions","Your actions"],["growth","Partnership growth"],["history","Reward history"],["score","Quality details"]];
 if(!tabs.some(x=>x[0]===rewardTab))rewardTab="summary";
 let body="";
 if(rewardTab==="summary")body=rewardHero(f)+'<div class="reward-grid">'+rewardEligibility(f)+(channel?rewardDecision(f):rewardProgression())+'</div><div class="reward-section">'+(channel?rewardEvidence(f):rewardActions(f))+'</div>';
 else if(rewardTab==="evidence"&&channel)body=rewardEvidence(f)+'<div class="reward-section">'+rewardDecision(f)+'</div>';
 else if(rewardTab==="actions")body=rewardActions(f,channel);
 else if(rewardTab==="growth")body=rewardProgression();
 else if(rewardTab==="history")body=rewardHistoryPanel();
 else if(rewardTab==="score")body=scorecardPanel();
 if(channel&&rewardTab==="summary")body+='<div class="reward-section">'+rewardProgression()+'</div>';
 return head(channel?"Quality reviews":"Rewards & reviews",dealerName()+" · "+rewardPeriodLabel(f.r.period)+(f.r.practice?" · Practice review":""),channel?go("Dealer network","network"):go("Financial planning","finance"))+
 '<div class="tabs reward-tabs">'+tabs.map(([k,l])=>'<button class="tab '+(rewardTab===k?"active":"")+'" data-action="rewardTab:'+k+'" '+(rewardTab===k?'aria-current="page"':"")+'>'+esc(l)+'</button>').join("")+'</div>'+body;
}
function finalizeReview(){
 if(S.role!=="channel"||S.review.finalized)return;
 const r=S.review,result=reviewOutcome();
 if(result==="Pending review"){toast("Assess all available evidence first.");return;}
 if(activeCases().some(c=>r.results[c.id]?.finding==="Dealer issue — correctable"&&r.actions?.[c.id]?.status!=="Verified")){toast("Verify the first correction before closing the review.");return;}
 openDrawer("Finalize quality review",row("Review period",rewardPeriodLabel(r.period))+row("Proposed outcome",result)+row("Potential reward",finMoney(rewardTerms().amount))+'<p class="hint">This locks the quality outcome and the reward terms for this period. Eligibility does not mean a payment has been made.</p>',"Confirm review",()=>{
 if(S.role!=="channel"||S.review!==r||r.finalized||reviewOutcome()!==result)return;
 r.rewardTerms={...rewardTerms()};r.outcome=result;r.finalized=true;r.finalizedAt=new Date().toISOString();r.finalizedBy=roleName();r.consecutive=result==="Verified — Meets standard"?Math.min(2,(r.priorConsecutive||0)+1):0;
 closeDrawer();render();toast("Quality review finalized.");
 });
}
function approveReward(){
 const r=S.review;if(S.role!=="channel"||!r.finalized||r.outcome!=="Verified — Meets standard"||r.rewardApproval)return;
 const term=rewardTerms();if(term.support+term.amount>term.budget+1e-8){toast("Quality eligible, but planned reward exceeds the recorded period budget.");return;}
 openDrawer("Approve supplementary reward",row("Review period",rewardPeriodLabel(r.period))+row("Review tier",TIER_NAMES[term.tier])+row("Approved amount",finMoney(term.amount))+'<p class="hint">This records an approval only. No real funds will be transferred. Base commission and discounts stay unchanged.</p>'+noteField("reason","Approval note"),"Approve reward",f=>{
 if(S.role!=="channel"||S.review!==r||r.rewardApproval||r.outcome!=="Verified — Meets standard")return;
 const note=String(f.get("reason")||"").trim();if(!note){toast("Enter an approval note.");return;}
 r.rewardTerms={...term};r.rewardApproval={amount:term.amount,tier:term.tier,at:new Date().toISOString(),by:roleName(),note};closeDrawer();render();toast("Reward approved; no payment issued.");
 });
}
function reviewScenario(){
 const prev=S.review;if(S.role!=="channel"||!prev.finalized)return;
 if(Object.values(prev.actions||{}).some(v=>v.status!=="Verified")){toast("Resolve outstanding corrective actions before opening a new period.");return;}
 if(prev.outcome==="Verified — Meets standard"&&!prev.rewardApproval){toast("Record the eligible reward decision before opening a new period.");return;}
 openDrawer("Open next review period",row("Current period",prev.period)+row("Next period",nextPeriod(prev.period))+'<p class="hint">The new period begins without evidence. Previous decisions remain in history.</p>',"Open next period",()=>{
 const archive=[...(prev.archive||[]),{period:prev.period,outcome:prev.outcome,reward:rewardStatus(),amount:prev.rewardApproval?.amount??(prev.outcome==="Action required"?0:null),approval:prev.rewardApproval,terms:prev.rewardTerms,consecutive:prev.consecutive,results:prev.results,actions:prev.actions}];
 S.review={period:nextPeriod(prev.period),archive,results:{},actions:{},priorConsecutive:prev.consecutive,consecutive:prev.consecutive,outcome:"Pending review",finalized:false,approved:false};rewardTab="summary";closeDrawer();render();toast("Next period opened.");
 });
}
