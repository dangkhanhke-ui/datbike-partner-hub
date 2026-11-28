
function researchPage(){
 const rows=(S.research||[]).slice().reverse().map(r=>[esc(r.participant),esc(r.test),esc(r.condition||"—"),esc(fmtDate(r.at)),esc(r.seconds+" s"),esc(r.summary)]);
 return head("Research workspace","Pilot instruments · participant responses, not completed validation",btn("Export responses","exportResearch")+(S.role==="channel"?btn("Practice review","practiceReview"):""))+
 '<div class="research-grid">'+[
 ["T1","Dealer tier fit","Classify three dealer profiles independently; capture rationale and fairness."],
 ["T2","Financial feasibility","Assess assumptions and realistic sales by tier. Capture feasible volume and support constraints."],
 ["T3","Queue & audit","Compare basic customer list and prioritised queue; classify evidence cases before seeing feedback."],
 ["T4","Rewards & progression","Compare equivalent conditions with and without supplementary rewards. Record staffing and gaming concerns."]
 ].map(([id,title,desc])=>'<section class="panel panel-body"><span class="small muted">'+id+'</span><h2 style="margin:8px 0">'+esc(title)+'</h2><p class="hint" style="margin-bottom:16px">'+esc(desc)+'</p>'+(id==="T3"?btn("Basic list","research:T3-basic")+btn("Priority queue","research:T3-priority","primary"):id==="T4"?btn("Without reward","research:T4-control")+btn("With reward","research:T4-reward","primary"):btn("Open task","research:"+id,"primary"))+'</section>').join("")+'</div>'+
 '<div style="margin-top:18px">'+panels("Response log",rows.length?tableHTML(["Participant ID","Test","Condition","Recorded","Elapsed","Response"],rows):'<div class="empty">No participant responses recorded.</div>')+'<div class="panel-body"><p class="hint">Use pseudonymous participant IDs. No test threshold is considered met until real participants have completed the tasks. Time includes reading and form entry. Matched conditions must be counterbalanced by the researcher.</p></div></div>';
}
function researchTask(kind){
 if(S.role==="sales")return;
 const test=kind.split("-")[0],condition=kind.split("-")[1]||"",start=Date.now();
 const financialAssumptions=test==="T2"?PACKAGES.map((p,i)=>({tier:p.name,stock:p.stock,demo:p.demo,inputs:financeInputs(i),calculation:finance(i,0)})):null;
 let body=field("participant","Participant code","","text",'maxlength="30"')+'<hr class="rule">',questions=[];
 if(test==="T1"){
 body+='<p class="hint">Choose the best partnership tier using the criteria. Explain your reasoning; your answer is stored before feedback.</p>'+criteria();
 T1_PROFILES.forEach((p,i)=>{body+='<div class="audit-evidence"><h3>Profile '+(i+1)+'</h3>'+row("Available investment",money(p.capital))+row("Market potential",p.market)+row("Retail",p.years+" years · "+p.ev)+row("Area",p.area+" m²")+'</div>'+select("tier"+i,"Recommended tier",["",...TIER_NAMES],"")+noteField("why"+i,"Reason");questions.push("tier"+i,"why"+i);});
 body+=select("fairness","Perceived fairness",["","1 — Very unfair","2","3","4","5 — Very fair"],"");questions.push("fairness");
 }else if(test==="T2"){
 body+='<p class="hint">Use the supplied planning assumptions. Enter a realistic base monthly sales volume for each package and assess whether the proposed costs are manageable.</p>';
 PACKAGES.forEach((p,i)=>{const f=financialAssumptions[i].calculation;body+='<div class="audit-evidence"><h3>'+esc(p.name)+'</h3>'+row("Opening funding",finMoney(f.funding))+row("Monthly fixed costs",finMoney(f.fixed))+row("Contribution per vehicle",finMoney(f.margin))+row("Break-even",finBreak(f))+row("Working capital (included)",finMoney(f.working))+row("Brand support + reward reserve",finMoney(f.brandTotal))+row("Assumed brand budget",finMoney(f.budget))+'</div>'+field("sales"+i,"Feasible monthly sales","","number",'min="0" max="200" step="1"')+select("feasible"+i,"Package feasible?",["","Yes","No","Uncertain"],"")+noteField("why"+i,"Main constraint");questions.push("sales"+i,"feasible"+i,"why"+i);});
 }else if(test==="T3"){
 const records=initialRecords().slice(0,12),view=condition==="priority"?[...queue(records),...records.filter(r=>!needs(r))]:records;
 body+='<p class="hint">Choose three records to prioritise now, then independently classify the original evidence cases. Do not use the operational review screen.</p>'+tableHTML(["Record","Status","Next action"],view.map(r=>[esc(r.id+" · "+r.name),esc(effectiveStatus(r)),esc(r.next||"—")]));
 for(let i=0;i<3;i++){body+=select("priority"+i,"Priority "+(i+1),["",...records.map(r=>r.id)],"");questions.push("priority"+i);}
 AUDIT_CASES.filter(c=>["QA-101","QA-102","QA-103"].includes(c.id)).forEach((c,i)=>{body+='<div class="audit-evidence"><h3>Evidence case '+(i+1)+'</h3><p>'+esc(c.source)+'</p><hr class="rule"><p>'+esc(c.system)+'</p></div>'+select("finding"+i,"Classification",["",...AUDIT_FINDINGS],"");questions.push("finding"+i);});
 }else if(test==="T4"){
 body+='<div class="audit-evidence"><h3>Staffing decision</h3><p>A dealership has limited staff time today. Three follow-ups are overdue and a weekend sales event also needs preparation. Base commission and existing discounts remain unchanged.</p><p>'+esc(condition==="reward"?"A supplementary period reward is available if verified customer-care standards are met. It does not depend on vehicle volume.":"There is no supplementary quality reward. The same customer-care standards and review process apply.")+'</p></div>'+select("allocation","First action",["","Assign staff to overdue follow-ups","Prioritise sales event preparation","Split time equally","Other"],"")+select("fairness","Perceived fairness",["","1 — Very unfair","2","3","4","5 — Very fair"],"")+noteField("gaming","Potential gaming or unintended effects")+noteField("rationale","Reason for decision");questions.push("allocation","fairness","gaming","rationale");
 }else return;
 openDrawer(test+" · "+(condition||"participant task"),body,"Record response",f=>{
 const participant=String(f.get("participant")||"").trim();if(!participant){toast("Enter a participant code.");return;}
 const answers=Object.fromEntries(questions.map(k=>[k,String(f.get(k)||"").trim()]));
 if(questions.some(k=>!answers[k])){toast("Complete all task fields before submitting.");return;}
 if(test==="T3"&&new Set([answers.priority0,answers.priority1,answers.priority2]).size<3){toast("Choose three different records.");return;}
 let score=null,summary="Response recorded";
 if(test==="T1"){score=T1_PROFILES.filter((p,i)=>answers["tier"+i]===TIER_NAMES[classify(p)]).length;summary=score+"/3 tier choices aligned";}
 if(test==="T2"){score=financialAssumptions.filter((v,i)=>v.calculation.breakEven!==null&&Number(answers["sales"+i])>=v.calculation.breakEven).length;summary=score+"/3 base volumes at or above break-even";}
 if(test==="T3"){const cases=AUDIT_CASES.filter(c=>["QA-101","QA-102","QA-103"].includes(c.id));score=cases.filter((c,i)=>answers["finding"+i]===c.expected).length;summary=score+"/3 classifications aligned";}
 if(test==="T4"){score=answers.allocation==="Assign staff to overdue follow-ups"?1:0;summary=answers.allocation;}
 S.research=S.research||[];S.research.push({participant,test,condition,answers,score,summary,financialAssumptions,seconds:Math.round((Date.now()-start)/1000),at:new Date().toISOString()});
 closeDrawer();render();toast("Response saved. No answer feedback shown to participant.");
 });
}
function exportResearch(){
 const payload={version:"V09",exportedAt:new Date().toISOString(),records:S.research||[]};
 const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="datbike-pilot-responses.json";a.click();URL.revokeObjectURL(url);
}
