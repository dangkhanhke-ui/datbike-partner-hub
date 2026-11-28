// All amounts are illustrative million VND, excluding VAT.
const FIN_DEFAULTS=[
 {price:35.5,acquisition:32,variable:0.5,rent:12,payroll:15,utilities:3,localMarketing:2,otherFixed:0,setup:32,reserve:30,brandTraining:2,brandMarketing:2,brandOps:2,reward:6,budget:13},
 {price:35.5,acquisition:32,variable:0.5,rent:22,payroll:30,utilities:5,localMarketing:5,otherFixed:0,setup:74,reserve:100,brandTraining:4,brandMarketing:4,brandOps:4,reward:15,budget:30},
 {price:35.5,acquisition:32,variable:0.5,rent:40,payroll:52,utilities:8,localMarketing:10,otherFixed:0,setup:168,reserve:240,brandTraining:7,brandMarketing:8,brandOps:7,reward:25,budget:50}
];
const FIN_GROUPS=[["Unit economics",[["price","Average net selling price"],["acquisition","Vehicle acquisition cost"],["variable","Other variable cost / sale"]]],["Monthly operating costs",[["rent","Rent"],["payroll","Payroll"],["utilities","Utilities & administration"],["localMarketing","Local marketing"],["otherFixed","Other fixed costs"]]],["Opening funding",[["setup","Showroom fit-out & setup"],["reserve","Opening cash reserve"]]],["Brand support",[["brandTraining","Training allocation"],["brandMarketing","Marketing allocation"],["brandOps","Operational support"],["reward","Maximum quality incentive / review period"],["budget","Allocated monthly brand budget"]]]];
const FIN_KEYS=FIN_GROUPS.flatMap(g=>g[1].map(x=>x[0]));
const fm=n=>Number.isFinite(n)?new Intl.NumberFormat("en-US",{maximumFractionDigits:2}).format(Math.abs(n)):"—";
const finMoney=n=>Number.isFinite(n)?(n<0?"−":"")+fm(n)+" M VND":"—";
const finRound=n=>Math.round((n+Number.EPSILON)*100)/100;
const finQty=v=>Math.max(0,Math.min(200,Math.round(Number(v)||0)));
function financeInputs(i,state=S){
 const saved=state.financeInputs?.[i]||{},out={...FIN_DEFAULTS[i]};
 for(const k of FIN_KEYS)if(typeof saved[k]==="number"&&Number.isFinite(saved[k])&&saved[k]>=0)out[k]=saved[k];
 return out;
}
function calculateFinance(i,sales,p){
 const tier=PACKAGES[i],units=finQty(sales),fixed=finRound(p.rent+p.payroll+p.utilities+p.localMarketing+p.otherFixed);
 const unitGross=finRound(p.price-p.acquisition),margin=finRound(unitGross-p.variable);
 const revenue=finRound(units*p.price),cogs=finRound(units*p.acquisition),gross=finRound(revenue-cogs);
 const variableCost=finRound(units*p.variable),contribution=finRound(gross-variableCost),profit=finRound(contribution-fixed);
 const inventory=finRound(tier.stock*p.acquisition),demo=finRound(tier.demo*p.acquisition),working=finRound(inventory+p.reserve),funding=finRound(working+demo+p.setup);
 const breakEven=margin>0?Math.max(0,Math.ceil(fixed/margin-1e-9)):null;
 const support=finRound(p.brandTraining+p.brandMarketing+p.brandOps),brandTotal=finRound(support+p.reward);
 const projection=Array.from({length:13},(_,month)=>({month,cash:finRound(p.reserve+month*profit)}));
 return {units,fixed,unitGross,margin,revenue,cogs,gross,variableCost,contribution,profit,inventory,demo,working,funding,breakEven,support,brandTotal,budget:p.budget,budgetGap:finRound(Math.max(0,brandTotal-p.budget)),payback:profit>0?funding/profit:null,runway:profit<0?p.reserve/-profit:null,projection,yearEnd:projection[12].cash,marginPct:revenue>0?100*profit/revenue:null};
}
function finance(i,sales,state=S){return calculateFinance(i,sales,financeInputs(i,state));}
function scenarioPlan(i,state=S){
 const typical=[15,35,65],scale=Number(state.profile?.sales||0)/typical[state.currentTier??1],base=finQty(typical[i]*scale);
 const initial={low:Math.round(base*[8/15,20/35,40/65][i]),base,high:Math.min(200,Math.round(base*[25/15,55/35,100/65][i]))},q=state.scenarios?.[i];
 return q&&["low","base","high"].every(k=>Number.isInteger(q[k])&&q[k]>=0&&q[k]<=200)&&q.low<=q.base&&q.base<=q.high?{low:q.low,base:q.base,high:q.high}:initial;
}
function planVolume(i,state=S){const q=scenarioPlan(i,state),mode=state.financeMode||"base";return mode==="custom"?finQty(state.financeCustom?.[i]??q.base):q[mode]??q.base;}
const finBreak=f=>f.breakEven===null?"Not attainable":f.breakEven+" vehicles/mo";
const finPayback=f=>f.payback===null?"Not recovered":fm(f.payback)+" months";
const finTone=n=>n<0?"fin-negative":n>0?"fin-positive":"";
const finStatus=(ok,label)=>'<span class="fin-pill '+(ok?"good":"bad")+'">'+esc(label)+'</span>';
const finRow=(label,value,cls="")=>'<div class="fin-row '+cls+'"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong></div>';
const finNum=v=>'<span class="'+finTone(v)+'">'+esc(finMoney(v))+'</span>';
function finRows(items){return items.map(([l,v,c])=>finRow(l,typeof v==="number"?finMoney(v):v,c||"")).join("");}
function editCosts(){
 const i=S.financeTier,p=financeInputs(i),tier=PACKAGES[i];
 const body='<p class="hint">Amounts in million VND. Illustrative planning inputs, not actual commercial terms. Package inventory: '+tier.stock+' sale vehicles and '+tier.demo+' owned demo vehicles.</p>'+FIN_GROUPS.map(([label,fields])=>'<h3 style="margin:18px 0 10px">'+esc(label)+'</h3><div class="form-grid">'+fields.map(([k,l])=>field(k,l,p[k],"number",'min="0" max="100000" step="0.01"')).join("")+'</div>').join("");
 openDrawer("Financial assumptions · "+tier.name,body,"Apply assumptions",f=>{
 const result={};for(const k of FIN_KEYS){const raw=f.get(k),v=Number(raw);if(raw===null||raw===""||!Number.isFinite(v)||v<0||v>100000){toast("Enter valid non-negative assumptions.");return;}result[k]=finRound(v);}
 S.financeInputs=S.financeInputs||{};S.financeInputs[i]=result;closeDrawer();render();toast("Financial assumptions updated.");
 });
}
function scenarioEdit(i){
 const q=scenarioPlan(i),body='<p class="hint" style="margin-bottom:14px">Enter achievable whole monthly sales volumes, not targets imposed by Dat Bike.</p><div class="form-grid">'+[["low","Low case"],["base","Base case"],["high","High case"]].map(([k,l])=>field(k,l,q[k],"number",'min="0" max="200" step="1"')).join("")+'</div>';
 openDrawer("Sales assumptions · "+PACKAGES[i].name,body,"Apply scenarios",f=>{
 const result={};for(const k of ["low","base","high"]){const raw=f.get(k),v=Number(raw);if(raw===null||raw===""||!Number.isInteger(v)||v<0||v>200){toast("Enter whole volumes from 0 to 200.");return;}result[k]=v;}
 if(result.low>result.base||result.base>result.high){toast("Low must be ≤ base and base ≤ high.");return;}S.scenarios=S.scenarios||{};S.scenarios[i]=result;S.financeMode="base";closeDrawer();render();toast("Sales scenarios updated.");
 });
}
function resetFinance(){
 openDrawer("Reset financial plan","<p>Restore financial inputs and scenarios for this dealer only. Customer records, tier and quality reviews remain unchanged.</p>","Reset plan",()=>{S.financeInputs={};S.scenarios={};S.financeCustom={};S.financeMode="base";S.financeTier=S.currentTier;closeDrawer();render();toast("Financial assumptions restored.");});
}
function editNetworkBudget(){
 if(S.role!=="channel")return;
 openDrawer("Network monthly support budget",field("amount","Total budget (M VND)",S.networkFinanceBudget??186,"number",'min="0" max="100000" step="0.01"'),"Save budget",f=>{const raw=f.get("amount"),v=Number(raw);if(raw===null||raw===""||!Number.isFinite(v)||v<0||v>100000){toast("Enter a valid budget.");return;}S.networkFinanceBudget=finRound(v);closeDrawer();render();toast("Network budget updated.");});
}
