
// V10 reward entitlement and review interface. No actual payments are made.
let rewardTab="summary",rewardContext="";

// Proposed quality-linked commercial incentive; all policy inputs are illustrative.
const INC_POLICY={version:15,minSource:5,minRecord:5,minFollow:5,minScore:85,metricFloor:80,weights:[30,30,25,15],bands:[[95,1],[90,.8],[85,.5],[0,0]]};
function payoutRate(score){return INC_POLICY.bands.find(([min])=>score>=min)?.[1]??0;}
const incPct=v=>v===null||v===undefined?"—":fm(v)+"%";
const incRate=v=>v===null||v===undefined?"Pending":incPct(v*100);
function migrateIncentives(state){
 for(const st of [state,...Object.values(state.dealerSnapshots||{})]){
 if(st.incentivePolicy===15)continue;
 // Preserve actual historical approvals and explicitly edited assumptions. Update untouched legacy defaults.
 for(let i=0;i<3;i++){const v=st.financeInputs?.[i];if(v){if(v.reward===[2,4,7][i])v.reward=FIN_DEFAULTS[i].reward;if(v.budget===[9,18,35][i])v.budget=FIN_DEFAULTS[i].budget;}}
 if(st.review&&!st.review.finalized&&!st.review.rewardApproval)delete st.review.rewardTerms;
 st.incentivePolicy=15;
 }
 if(state.networkFinanceBudget===108)state.networkFinanceBudget=186;
}
function incentiveAssessment(cases=activeCases(),results=S.review.results||{},actions=S.review.actions||{}){
 const source=cases.filter(c=>c.sample==="Random source sample"&&c.direction==="Source → record"&&c.responsibility==="Dealer"&&c.eligible===true);
 const records=cases.filter(c=>c.sample==="Random record sample"&&c.direction==="Record → source"&&c.responsibility==="Dealer");
 const known=c=>!!results[c.id]&&results[c.id].finding!=="Insufficient evidence";
 const sc=source.filter(known),rc=records.filter(known),follow=sc.filter(c=>["On time","Late"].includes(c.followup));
 const corrections=cases.filter(c=>["Dealer issue — correctable","Dealer issue — repeated / expired"].includes(results[c.id]?.finding));
 const onTime=c=>{const a=actions[c.id];return a?.status==="Verified"&&!!a.submission?.at&&Date.parse(a.submission.at)<=Date.parse(a.deadline);};
 const repeated=cases.some(c=>results[c.id]?.finding==="Dealer issue — repeated / expired");
 const unresolved=corrections.filter(c=>results[c.id].finding==="Dealer issue — correctable"&&actions[c.id]?.status!=="Verified");
 const assessed=cases.filter(c=>results[c.id]).length,unknown=cases.filter(c=>results[c.id]?.finding==="Insufficient evidence").length;
 const metric=(label,n,d,w,minimum,detail)=>({label,n,d,weight:w,value:d>=minimum?100*n/d:null,minimum,detail});
 const metrics=[metric("Lead recording completeness",sc.filter(c=>c.matched===true).length,sc.length,30,INC_POLICY.minSource,"Eligible dealer-controlled source enquiries recorded"),metric("Timely customer follow-up",follow.filter(c=>c.followup==="On time").length,follow.length,30,INC_POLICY.minFollow,"Verified first responses within deadline"),metric("Verified record accuracy",rc.filter(c=>results[c.id].finding==="Verified — no violation").length,rc.length,25,INC_POLICY.minRecord,"Independent source confirms original recorded activity"),metric("Corrective action compliance",corrections.filter(onTime).length,corrections.length,15,1,"Verified corrections submitted within the deadline")];
 if(!corrections.length){metrics[3].value=null;metrics[3].detail="Not applicable: no verified dealer issue requiring correction";}
 const sufficient=cases.length>0&&assessed===cases.length&&unknown===0&&sc.length>=INC_POLICY.minSource&&rc.length>=INC_POLICY.minRecord&&follow.length>=INC_POLICY.minFollow;
 const applicable=metrics.filter(x=>x.value!==null),score=sufficient&&!unresolved.length&&applicable.length>=3?finRound(applicable.reduce((v,x)=>v+x.value*x.weight,0)/applicable.reduce((v,x)=>v+x.weight,0)):null;
 let outcome="Pending review",rate=null,reason="Complete the independent sample and assess all selected cases.";
 if(cases.length&&assessed===cases.length){
 if(repeated){outcome="Action required";rate=0;reason="Repeated verified dealer-controlled violation beyond the correction deadline.";}
 else if(unresolved.length){outcome="Corrective action pending";reason="Verify first-time corrective actions before closing the period.";}
 else if(!sufficient){outcome="Insufficient evidence";reason="At least five verified eligible source enquiries, five independent record checks and five timed follow-ups are required; unresolved evidence is excluded.";}
 else if(score<INC_POLICY.minScore||metrics.slice(0,3).some(x=>x.value<INC_POLICY.metricFloor)){outcome="Action required";rate=0;reason="Verified quality score below 85% or a core metric below 80%.";}
 else{outcome="Verified — Meets standard";rate=payoutRate(score);reason="Verified quality meets the proposed minimum standards.";}
 }
 return {metrics,score,rate,outcome,reason,assessed,unknown,sufficient,unresolved:unresolved.length,repeated};
}
function incentiveCurrent(){
 const r=S.review,t=rewardTerms();
 if(r.incentiveAssessment)return r.incentiveAssessment;
 if(r.finalized){return {metrics:[],score:null,rate:r.rewardApproval&&t.amount>0?r.rewardApproval.amount/t.amount:r.outcome==="Verified — Meets standard"?1:r.outcome==="Action required"?0:null,outcome:r.outcome,reason:"Previous policy decision retained; no retrospective score assigned.",legacy:true};}
 return incentiveAssessment();
}
function incentiveAmount(q,t=rewardTerms()){return q.rate===null||q.rate===undefined?null:finRound(t.amount*q.rate);}
function incentiveMetricRows(q){return q.metrics.map(x=>row(x.label, x.value===null?"Not measurable / N/A":incPct(x.value)+" ("+x.n+"/"+x.d+")")).join("");}
function incentivePolicyPanel(f){
 const q=incentiveCurrent(),t=f.terms,calc=incentiveAmount(q,t);
 return panels("Quality performance scorecard",'<div class="panel-body"><div class="inc-summary">'+row("Weighted verified quality score",incPct(q.score))+row("Incentive settlement rate",incRate(q.rate))+row("Calculated entitlement",calc===null?"Pending verification":finMoney(calc))+'</div><p class="hint" style="margin:12px 0">'+esc(q.reason)+'</p></div>'+
 (q.metrics.length?tableHTML(["Quality measure","Weight","Verified sample","Result"],q.metrics.map(x=>['<strong>'+esc(x.label)+'</strong><small>'+esc(x.detail)+'</small>',x.weight+"%",x.d?x.n+" / "+x.d:"—",x.value===null?"Pending / N/A":esc(incPct(x.value))])):"")+
 '<div class="panel-body"><h3>Settlement bands</h3><div class="inc-bands">'+[[95,"95–100%","100%"],[90,"90–<95%","80%"],[85,"85–<90%","50%"],[0,"Below 85%","0%"]].map(([min,range,rate],i)=>'<div class="'+(q.rate!==null&&q.score!==null&&q.score>=min&&(i===0||q.score<[95,90,85][i-1])?"selected":"")+'"><small>'+esc(range)+'</small><strong>'+rate+'</strong></div>').join("")+'</div><p class="hint">Maximum allocation × verified settlement rate. Core metrics must each reach 80%. Minimum independent sample: five eligible source enquiries, five record checks and five timed follow-ups. If no corrective action applies, its weight is excluded and the other weights are normalized. Targeted exceptions are never used as random sample observations. Repeated verified dealer-controlled failures block payment; missing evidence defers it.</p></div>');
}
function networkIncentiveCapacity(t,amount){const others=DEALERS.filter(d=>d.id!==S.activeDealer).map(d=>{const st=getDealer(d.id),f=finance(st.currentTier,0,st);return f.support+(st.review?.rewardApproval?.amount??st.review?.rewardTerms?.amount??financeInputs(st.currentTier,st).reward);});return finRound((S.networkFinanceBudget??186)-others.reduce((v,x)=>v+x,0)-t.support-amount);}

function rewardTerms(){
 const r=S.review;
 return r.rewardTerms||{tier:S.currentTier,amount:financeInputs(S.currentTier).reward,budget:financeInputs(S.currentTier).budget,support:finance(S.currentTier,0).support};
}
function rewardStatus(){const q=incentiveCurrent(),r=S.review;if(r.rewardApproval)return "Approved";if(!r.finalized)return q.outcome==="Corrective action pending"?"Correction pending":q.outcome==="Insufficient evidence"?"Pending evidence":"Pending review";return q.outcome==="Verified — Meets standard"?"Eligible":q.outcome==="Action required"?"Not eligible this period":"Pending evidence";}
function rewardPeriodLabel(p){const v=p||periodKey();return new Date(v+"-01T00:00:00Z").toLocaleDateString("en-GB",{month:"long",year:"numeric",timeZone:"UTC"});}
function rewardPeriodEnd(p){const [y,m]=(p||periodKey()).split("-").map(Number);return new Date(Date.UTC(y,m,0)).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});}
function rewardFacts(){
 const r=S.review,cases=activeCases(),res=r.results||{},actions=r.actions||{},checked=cases.filter(c=>res[c.id]).length,unknown=cases.filter(c=>res[c.id]?.finding==="Insufficient evidence").length;
 const dealerActions=Object.entries(actions).filter(([id,v])=>v.owner!=="Dat Bike channel team"),open=dealerActions.filter(([id,v])=>v.status!=="Verified"),repeated=cases.filter(c=>res[c.id]?.finding==="Dealer issue — repeated / expired").length;
 return {r,cases,res,actions,checked,unknown,dealerActions,open,repeated,terms:rewardTerms()};
}
function rewardMessage(f){const q=incentiveCurrent(),r=f.r;if(r.rewardApproval)return "Incentive settlement approved; no real payment issued.";if(r.finalized&&q.outcome==="Verified — Meets standard")return "Verified entitlement calculated. Awaiting Dat Bike settlement approval.";if(r.finalized&&q.outcome==="Action required")return "No incentive settlement for this period. Existing commission, discounts and tier are unchanged.";return q.reason;}
function rewardRequirement(label,state,detail){return '<div class="reward-requirement"><span class="reward-check '+(state==="Met"?"met":state==="Issue"?"issue":"pending")+'">'+icon(state==="Met"?"check":state==="Issue"?"info":"clock")+'</span><div><strong>'+esc(label)+'</strong><small>'+esc(detail)+'</small></div><span class="reward-state">'+esc(state)+'</span></div>';}
function rewardProgress(f){
 const pct=f.cases.length?100*f.checked/f.cases.length:0;
 return '<div class="reward-track" aria-label="'+f.checked+' of '+f.cases.length+' evidence cases reviewed"><i style="width:'+pct+'%"></i></div>';
}
function rewardHero(f){
 const r=f.r,t=f.terms,q=incentiveCurrent(),ent=incentiveAmount(q,t),approved=r.rewardApproval;
 return '<div class="reward-hero"><section class="panel reward-money"><div class="panel-body"><div class="reward-top"><span class="small muted">Incentive allocation ceiling</span>'+status(rewardStatus())+'</div><div class="reward-amount">'+esc(finMoney(t.amount))+'</div><p class="hint">Maximum available for '+esc(TIER_NAMES[t.tier])+' · per review period</p><div class="inc-summary">'+row("Verified quality score",incPct(q.score))+row("Settlement rate",incRate(q.rate))+row(approved?"Approved settlement":"Calculated entitlement",approved?finMoney(approved.amount):ent===null?"Pending verification":finMoney(ent))+'</div><div class="reward-message">'+icon(approved?"check":"info")+'<p>'+esc(rewardMessage(f))+'</p></div>'+row("Base commission & discounts","Unchanged")+'</div></section>'+
 '<section class="panel"><div class="panel-body reward-period"><h2>Current review period</h2><div class="reward-period-name">'+esc(rewardPeriodLabel(r.period))+'</div>'+row("Period ends",rewardPeriodEnd(r.period))+row("Evidence assessed",f.checked+" / "+f.cases.length)+rewardProgress(f)+row("Dealer actions open",f.open.length)+row("Quality decision",r.finalized?r.outcome:"Not finalized")+'<p class="hint">Maximum allocation is not a guaranteed payment. No per-vehicle incentive.</p></div></section></div>';
}
function rewardEligibility(f){
 const q=incentiveCurrent(),r=f.r,pass=q.outcome==="Verified — Meets standard",reviewed=f.cases.length>0&&f.checked===f.cases.length;
 return panels("Eligibility & next actions",'<div class="panel-body reward-reqs">'+rewardRequirement("Active partnership","Met","All partnership tiers participate.")+rewardRequirement("Independent evidence reviewed",reviewed?"Met":"Pending",f.checked+" of "+f.cases.length+" cases assessed")+rewardRequirement("Minimum verified quality",pass?"Met":q.outcome==="Action required"?"Issue":"Pending",q.score===null?"Sufficient evidence required":incPct(q.score)+" weighted score")+rewardRequirement("Corrective actions",q.repeated?"Issue":f.open.length?"Issue":reviewed?"Met":"Pending",f.open.length?f.open.length+" open action(s)":"No outstanding dealer correction")+rewardRequirement("Settlement approval",r.rewardApproval?"Met":r.finalized&&q.rate===0?"Issue":"Pending",r.rewardApproval?"Approved by "+r.rewardApproval.by:"Final quality review and budget approval required")+'</div>');
}
function rewardProgression(){
 const r=S.review,i=S.currentTier,next=i+1,highest=i===2,cap=!highest&&classify(S.profile)>=next,streak=r.consecutive||0;
 const can=S.role==="channel"&&!highest&&cap&&r.finalized&&r.outcome==="Verified — Meets standard"&&streak>=2&&!r.approved;
 return panels("Tier Progression",'<div class="panel-body"><div class="reward-tier-path"><div><small>Current tier</small><strong>'+esc(TIER_NAMES[i])+'</strong></div><span>'+icon("arrow")+'</span><div><small>Next tier</small><strong>'+esc(highest?"Highest tier reached":TIER_NAMES[next])+'</strong></div></div>'+
 (highest?'<p class="hint">Maintain verified customer care to remain eligible for quality incentives.</p>':rewardRequirement("Two consecutive verified periods",streak>=2?"Met":"Pending",streak+" of 2 verified")+rewardRequirement("Next-tier business capability",cap?"Met":"Pending",cap?"Capability criteria met":"Review capital, market and retail capability")+rewardRequirement("Dat Bike approval",r.approved?"Met":"Pending","Promotion is not automatic.")+
 '<div class="reward-benefits"><h3>Next-tier package benefits</h3><p>'+esc(PACKAGES[next].training+" · "+PACKAGES[next].marketing+" · "+PACKAGES[next].leads)+'</p><p class="hint">Subject to agreed investment and package conditions.</p></div>')+
 '<div class="head-actions" style="margin-top:14px">'+go("Compare packages","partnership")+go("View financial plan","finance")+(can?btn("Approve promotion","promote","primary"):"")+(S.role==="channel"?tierRequestControl():"")+'</div></div>');
}
function rewardActions(f,all=false){
 const entries=all?Object.entries(f.actions):f.dealerActions;
 return panels(all?"Corrective action queue":"Your corrective actions",entries.length?tableHTML(["Issue","Assigned to","Deadline","Status",""],entries.map(([id,v])=>['<strong>'+esc(f.cases.find(c=>c.id===id)?.title||id)+'</strong><small>'+esc(id)+'</small>',esc(v.owner),esc(fmtDate(v.deadline)),status(v.status==="Verified"?"Verified":Date.parse(v.deadline)<Date.now()&&v.status!=="Submitted"?"Overdue":v.status),btn("Open","correction:"+id,"ghost")])):'<div class="empty">'+(all?"No corrective actions assigned.":"No action assigned to your dealership yet.")+'</div>');
}
function rewardEvidence(f){
 const body=f.cases.length?tableHTML(["Evidence case","Selection / direction","Finding",""],f.cases.map(c=>['<strong>'+esc(c.title)+'</strong><small>'+esc(c.id)+'</small>',esc(c.sample)+'<small>'+esc(auditDirectionLabel(c.direction))+'</small>',esc(f.res[c.id]?.finding||"Not reviewed"),btn("Open","audit:"+c.id,"ghost")])):'<div class="empty">No independent evidence available for this review period.</div>';
 return panels("Evidence review queue",body,'<span class="small muted">'+f.checked+" / "+f.cases.length+" assessed</span>");
}
function rewardHistoryPanel(){
 const r=S.review,q=incentiveCurrent(),t=rewardTerms(),history=[...(r.archive||[])],current={period:r.period,outcome:r.finalized?r.outcome:"Pending review",reward:rewardStatus(),cap:t.amount,score:q.score,rate:q.rate,amount:r.rewardApproval?.amount??(r.finalized&&q.rate===0?0:null),consecutive:r.consecutive};
 if(!history.some(x=>x.period===current.period))history.push(current);
 return panels("Incentive statements",tableHTML(["Period","Quality outcome","Allocation ceiling","Verified score","Settlement rate","Approved amount","Status"],history.slice().reverse().map(x=>[esc(rewardPeriodLabel(x.period)),status(x.outcome),x.cap==null?"—":esc(finMoney(x.cap)),esc(incPct(x.score)),x.rate==null?"—":esc(incRate(x.rate)),x.amount==null?"—":esc(finMoney(x.amount)),esc(x.reward||"Pending review")]))+'<div class="panel-body"><p class="hint">Previous approved amounts are retained. Legacy records without a scored assessment display a dash. Historical sample statements are fictional; approval is not a cash receipt.</p></div>');
}
function rewardDecision(f){
 const r=f.r,t=f.terms,q=incentiveCurrent(),amount=incentiveAmount(q,t),eligible=r.finalized&&q.outcome==="Verified — Meets standard"&&amount!==null;
 const headroom=amount===null?null:finRound(financeInputs(t.tier).budget-t.support-amount),network=amount===null?null:networkIncentiveCapacity(t,amount);
 return panels("Quality decision & settlement",'<div class="panel-body">'+row("Quality decision",r.finalized?r.outcome:"Awaiting finalization")+row("Maximum incentive allocation",finMoney(t.amount))+row("Calculated entitlement",amount===null?"Pending verification":finMoney(amount))+row("Dealer allocation headroom",headroom===null?"—":finMoney(headroom))+row("Network headroom after reserves",network===null?"—":finMoney(network))+(r.rewardApproval?row("Approved by",r.rewardApproval.by)+row("Approval date",fmtDate(r.rewardApproval.at)):"")+
 '<div class="head-actions" style="margin-top:14px">'+(!r.finalized?btn("Finalize quality review","finalize","primary"):eligible&&!r.rewardApproval?btn("Approve incentive settlement","approveReward","primary"):"")+(r.finalized?btn("Open next period","reviewScenario"):"")+'</div><p class="hint">Quality eligibility is independent of budget. Settlement approval requires sufficient dealer and network allocation; no funds are transferred.</p></div>');
}
function reviews(){
 const context=S.role+":"+S.activeDealer;if(rewardContext!==context){rewardTab="summary";rewardContext=context;}
 const f=rewardFacts(),channel=S.role==="channel",tabs=channel?[["summary","Review overview"],["evidence","Audit evidence"],["actions","Corrective actions"],["score","Quality scorecard"],["history","History"]]:[["summary","Rewards overview"],["actions","Your actions"],["growth","Tier Progression"],["history","Incentive statements"],["score","Quality scorecard"]];
 if(!tabs.some(x=>x[0]===rewardTab))rewardTab="summary";
 let body="";
 if(rewardTab==="summary")body=rewardHero(f)+'<div class="reward-grid">'+rewardEligibility(f)+(channel?rewardDecision(f):rewardProgression())+'</div><div class="reward-section">'+(channel?rewardEvidence(f):rewardActions(f))+'</div>';
 else if(rewardTab==="evidence"&&channel)body=rewardEvidence(f)+'<div class="reward-section">'+rewardDecision(f)+'</div>';
 else if(rewardTab==="actions")body=rewardActions(f,channel);
 else if(rewardTab==="growth")body=rewardProgression();
 else if(rewardTab==="history")body=rewardHistoryPanel();
 else if(rewardTab==="score")body=incentivePolicyPanel(f)+scorecardPanel();
 if(rewardTab==="summary")body+='<div class="reward-section">'+incentivePolicyPanel(f)+'</div>';if(channel&&rewardTab==="summary")body+='<div class="reward-section">'+rewardProgression()+'</div>';
 return head(channel?"Quality & Incentives":"Rewards & Incentives",dealerName()+" · "+rewardPeriodLabel(f.r.period)+(f.r.practice?" · Practice review":""),channel?go("Dealers","network"):go("Financial Planning","finance"))+
 '<div class="tabs reward-tabs">'+tabs.map(([k,l])=>'<button class="tab '+(rewardTab===k?"active":"")+'" data-action="rewardTab:'+k+'" '+(rewardTab===k?'aria-current="page"':"")+'>'+esc(l)+'</button>').join("")+'</div>'+body;
}
function finalizeReview(){
 if(S.role!=="channel"||S.review.finalized)return;const r=S.review,q=incentiveAssessment();
 if(q.outcome==="Pending review"||q.outcome==="Corrective action pending"){toast(q.reason);return;}
 if(q.outcome==="Insufficient evidence"){toast("Insufficient evidence: keep the review open; collect or recover source evidence.");return;}
 const t={...rewardTerms()},amount=incentiveAmount(q,t);
 openDrawer("Finalize quality assessment",row("Period",rewardPeriodLabel(r.period))+row("Outcome",q.outcome)+row("Verified score",incPct(q.score))+row("Settlement rate",incRate(q.rate))+row("Entitlement",finMoney(amount))+'<p class="hint">Locks quality results, allocation ceiling and calculated entitlement. Settlement still requires separate approval.</p>',"Confirm assessment",()=>{
 if(S.role!=="channel"||S.review!==r||r.finalized||incentiveAssessment().outcome!==q.outcome)return;
 r.rewardTerms=t;r.incentiveAssessment=JSON.parse(JSON.stringify(q));r.outcome=q.outcome;r.finalized=true;r.finalizedAt=new Date().toISOString();r.finalizedBy=roleName();r.consecutive=q.outcome==="Verified — Meets standard"?Math.min(2,(r.priorConsecutive||0)+1):0;closeDrawer();render();toast("Quality assessment finalized.");
 });
}
function approveReward(){
 const r=S.review,q=incentiveCurrent(),t=rewardTerms(),amount=incentiveAmount(q,t);
 if(S.role!=="channel"||!r.finalized||q.outcome!=="Verified — Meets standard"||r.rewardApproval||amount===null)return;
 const currentBudget=financeInputs(t.tier).budget;
 if(t.support+amount>currentBudget+1e-8||networkIncentiveCapacity(t,amount)<0){toast("Settlement on hold: insufficient dealer or network allocation. Adjust the available budget in Financial Planning.");return;}
 openDrawer("Approve incentive settlement",row("Period",rewardPeriodLabel(r.period))+row("Allocation ceiling",finMoney(t.amount))+row("Settlement rate",incRate(q.rate))+row("Approved amount",finMoney(amount))+'<p class="hint">Records commercial approval only; no payment is issued.</p>'+noteField("reason","Approval note"),"Approve settlement",f=>{
 if(S.role!=="channel"||S.review!==r||r.rewardApproval||t.support+amount>financeInputs(t.tier).budget+1e-8||networkIncentiveCapacity(t,amount)<0)return;
 const note=String(f.get("reason")||"").trim();if(!note){toast("Enter an approval note.");return;}r.rewardApproval={amount,tier:t.tier,rate:q.rate,score:q.score,cap:t.amount,at:new Date().toISOString(),by:roleName(),note};closeDrawer();render();toast("Incentive settlement approved.");
 });
}
function reviewScenario(){
 const prev=S.review;if(S.role!=="channel"||!prev.finalized)return;const q=incentiveCurrent(),t=rewardTerms();
 if(Object.values(prev.actions||{}).some(v=>v.status!=="Verified")){toast("Resolve outstanding corrective actions before opening a new period.");return;}
 if(prev.outcome==="Verified — Meets standard"&&!prev.rewardApproval){toast("Record the eligible reward decision before opening a new period.");return;}
 openDrawer("Open next review period",row("Current period",prev.period)+row("Next period",nextPeriod(prev.period))+'<p class="hint">The new period begins without evidence. Previous decisions remain in history.</p>',"Open next period",()=>{
 const archive=[...(prev.archive||[]),{period:prev.period,outcome:prev.outcome,reward:rewardStatus(),amount:prev.rewardApproval?.amount??(prev.outcome==="Action required"?0:null),approval:prev.rewardApproval,terms:prev.rewardTerms,cap:t.amount,score:q.score,rate:q.rate,consecutive:prev.consecutive,results:prev.results,actions:prev.actions,incentiveAssessment:prev.incentiveAssessment}];
 S.review={period:nextPeriod(prev.period),archive,results:{},actions:{},priorConsecutive:prev.consecutive,consecutive:prev.consecutive,outcome:"Pending review",finalized:false,approved:false};rewardTab="summary";closeDrawer();render();toast("Next period opened.");
 });
}
