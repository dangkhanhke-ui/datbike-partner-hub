"use strict";
const TIER_NAMES=["Starter","Growth","Strategic Partner"];
// Illustrative working assumptions; not actual Dat Bike requirements or commercial terms.
const RULES={growthCapital:350,growthYears:2,strategicCapital:700,strategicYears:5,strategicArea:150};
const PACKAGES=[
 {name:"Starter",capital:150,stock:3,demo:1,training:"Essential training",marketing:"Basic materials",leads:"Standard access",fixed:20,margin:3,working:90,support:4,reward:1},
 {name:"Growth",capital:350,stock:7,demo:2,training:"Extended training",marketing:"Local campaigns",leads:"Standard access",fixed:36,margin:3,working:210,support:8,reward:2},
 {name:"Strategic Partner",capital:700,stock:12,demo:3,training:"Priority support",marketing:"Enhanced campaigns",leads:"Priority consideration",fixed:65,margin:3,working:420,support:15,reward:3}
];
const STAGES=["New lead","Assigned","Contacted","Test ride booked","Test ride completed","Deposit paid","Purchased"];
const OWNER=["Trần Quốc Bảo","Nguyễn Thùy Dương","Lê Minh Đức"];
const INITIAL_PROFILE={region:"Tan Phu, Ho Chi Minh City",market:"Moderate",capital:500,area:100,years:3,ev:"Established",sales:20};
const REVIEW_INITIAL={consecutive:1,outcome:"Pending review",corrected:false};
const seed=[["DB-001","TikTok","Phone","ERA",1,"Overdue","Trần Quốc Bảo","Confirm contact attempt",48],["DB-002","Facebook","Social inbox","Quantum",3,"Missed appointment","Nguyễn Thùy Dương","Arrange new test ride",27],["DB-003","Direct","Phone","ERA",2,"Overdue","Lê Minh Đức","Follow up quotation",19],["DB-004","Direct","Walk-in","ERA",0,"Unassigned","","Assign salesperson",3],["DB-005","Facebook","Social inbox","ERA",5,"Waiting","Trần Quốc Bảo","Confirm delivery",2],["DB-006","Direct","Walk-in","Quantum",6,"Completed","Nguyễn Thùy Dương","",1],["DB-007","TikTok","Social inbox","ERA",3,"Waiting","Nguyễn Thùy Dương","Confirm ride appointment",5],["DB-008","Facebook","Phone","Quantum",2,"Waiting","Lê Minh Đức","Share product information",6],["DB-009","Direct","Walk-in","ERA",4,"Waiting","Trần Quốc Bảo","Follow up after ride",7],["DB-010","Facebook","Social inbox","ERA",1,"Waiting","Lê Minh Đức","Contact customer",8],["DB-011","TikTok","Phone","Quantum",2,"Stopped","Trần Quốc Bảo","Customer chose not to continue",22],["DB-012","Direct","Walk-in","ERA",2,"Waiting","Nguyễn Thùy Dương","Discuss test ride",9],["DB-013","Google Search / Maps","Website enquiry","Quantum S2",1,"Overdue","Nguyễn Thùy Dương","Contact customer",30],["DB-014","Instagram","Instagram DM","ERA E2",3,"Waiting","Lê Minh Đức","Confirm ride appointment",4],["DB-015","Customer referral","Phone","Quantum S1",5,"Waiting","Trần Quốc Bảo","Confirm delivery",3],["DB-016","Zalo","Zalo chat","ERA E1",2,"Waiting","Nguyễn Thùy Dương","Follow up quotation",8],["DB-017","YouTube","Phone","Quantum S3",0,"Unassigned","","Assign salesperson",6],["DB-018","Facebook","Facebook Messenger","Quantum S2",6,"Completed","Lê Minh Đức","",2],["DB-019","Offline event","Walk-in","ERA E1",4,"Waiting","Trần Quốc Bảo","Follow up after ride",10],["DB-020","TikTok","TikTok DM","Undecided",2,"Stopped","Nguyễn Thùy Dương","No suitable demo vehicle",24]];
const PEOPLE=[["Nguyễn Minh Khang",28,"184/7 Lũy Bán Bích, Tân Phú, HCMC","090 384 72XX"],["Trần Thảo Vy",25,"62/14 Tân Sơn Nhì, Tân Phú, HCMC","093 617 48XX"],["Lê Hoàng Nam",34,"215/8 Bình Long, Bình Tân, HCMC","098 251 63XX"],["Phạm Ngọc Linh",29,"407/12 Âu Cơ, Tân Phú, HCMC","091 426 85XX"],["Võ Đức Huy",32,"38/6 Bờ Bao Tân Thắng, Tân Phú, HCMC","097 538 21XX"],["Đặng Bảo Trâm",36,"126/9 Hòa Bình, Tân Phú, HCMC","092 764 39XX"],["Bùi Gia Hân",23,"91/3 Gò Dầu, Tân Phú, HCMC","096 183 54XX"],["Huỳnh Quang Phúc",41,"286/11 Thoại Ngọc Hầu, Tân Phú, HCMC","094 572 86XX"],["Đỗ Khánh An",27,"154/20 Tân Kỳ Tân Quý, Tân Phú, HCMC","088 649 23XX"],["Ngô Nhật Minh",31,"73/5 Lê Trọng Tấn, Tân Phú, HCMC","085 736 19XX"],["Dương Thanh Tâm",38,"208/16 Bình Hưng Hòa, Bình Tân, HCMC","086 294 57XX"],["Phan Tú Anh",24,"49/8 Tây Thạnh, Tân Phú, HCMC","089 452 68XX"],["Mai Anh Tuấn",33,"36/18 Kênh Tân Hóa, Tân Phú, HCMC","090 628 14XX"],["Nguyễn Hà My",26,"102/5 Tân Hương, Tân Phú, HCMC","093 182 67XX"],["Trương Quốc Anh",39,"78/12 Tây Sơn, Tân Phú, HCMC","097 246 81XX"],["Trịnh Bích Ngọc",30,"164/3 Nguyễn Sơn, Tân Phú, HCMC","091 785 32XX"],["Lý Thành Đạt",24,"39/7 Độc Lập, Tân Phú, HCMC","096 581 46XX"],["Hồ Mỹ Duyên",35,"115/9 Phú Thọ Hòa, Tân Phú, HCMC","098 372 54XX"],["Vương Hải Đăng",28,"67/16 Tân Quý, Tân Phú, HCMC","088 427 19XX"],["Cao Phương Thảo",22,"203/8 Bình Trị Đông, Bình Tân, HCMC","085 269 83XX"]];
// Retail catalogue checked against https://dat.bike/shop/ and https://dat.bike/era/ on 2026-11-29.
const MODELS=["ERA E1","ERA E2","Quantum S1","Quantum S2","Quantum S3","Undecided"];
const SOURCES=["Facebook","Instagram","TikTok","Zalo","YouTube","Google Search / Maps","Dat Bike website","Customer referral","Showroom / signage","Offline event","Other / unknown"];
const CHANNELS=["Phone","Facebook Messenger","Instagram DM","TikTok DM","Zalo chat","Website enquiry","Walk-in","Email"];
const NEEDS=["Product consultation","Price / quotation","Installment consultation","Test ride","Immediate test ride","Trade-in enquiry","Battery / charging enquiry","Purchase"];
const CUSTOMER_CONTEXT=[["TikTok","Phone","ERA E1","Test ride"],["Facebook","Facebook Messenger","Quantum S2","Test ride"],["Google Search / Maps","Zalo chat","ERA E2","Price / quotation"],["Showroom / signage","Walk-in","ERA E1","Product consultation"],["Instagram","Instagram DM","ERA E2","Purchase"],["Customer referral","Walk-in","Quantum S1","Purchase"],["TikTok","TikTok DM","ERA E1","Test ride"],["YouTube","Phone","Quantum S3","Battery / charging enquiry"],["Offline event","Walk-in","Quantum S2","Immediate test ride"],["Dat Bike website","Website enquiry","Quantum S3","Installment consultation"],["Facebook","Zalo chat","Quantum S1","Trade-in enquiry"],["Zalo","Walk-in","ERA E2","Test ride"],["Google Search / Maps","Website enquiry","Quantum S2","Installment consultation"],["Instagram","Instagram DM","ERA E2","Test ride"],["Customer referral","Phone","Quantum S1","Purchase"],["Zalo","Zalo chat","ERA E1","Price / quotation"],["YouTube","Phone","Quantum S3","Battery / charging enquiry"],["Facebook","Facebook Messenger","Quantum S2","Purchase"],["Offline event","Walk-in","ERA E1","Immediate test ride"],["TikTok","TikTok DM","Undecided","Test ride"]];
function initialRecords(){return seed.map(([id,source,channel,model,stage,status,owner,next,age],i)=>({id,source:CUSTOMER_CONTEXT[i][0],channel:CUSTOMER_CONTEXT[i][1],model:CUSTOMER_CONTEXT[i][2],need:CUSTOMER_CONTEXT[i][3],stage,status,owner,next,age,name:PEOPLE[i][0],customerAge:PEOPLE[i][1],address:PEOPLE[i][2],contact:PEOPLE[i][3],history:[],booked:stage===3||["DB-005","DB-006","DB-015","DB-018"].includes(id),stopReason:status==="Stopped"?next:""})).map(enrichRecord)}
function initialState(){return {activeDealer:"DB-TP-001",dealerSnapshots:{},research:[],profile:{...INITIAL_PROFILE},currentTier:1,requested:null,records:initialRecords(),review:{...REVIEW_INITIAL,results:{},finalized:false,priorConsecutive:1,approved:false,period:periodKey(),archive:[{period:periodKey(-1),outcome:"Verified — Meets standard",reward:"Eligible",consecutive:1}],actions:{}},role:"manager",sales:20,financeTier:1};}
function classify(d){if(d.capital<RULES.growthCapital||d.years<RULES.growthYears||d.ev==="New to EVs"||d.market==="Low")return 0;if(d.capital>=RULES.strategicCapital&&d.years>=RULES.strategicYears&&d.area>=RULES.strategicArea&&d.market==="High"&&d.ev==="Advanced")return 2;return 1}
function needs(r){return ["Overdue","Missed appointment","Unassigned"].includes(effectiveStatus(r))}
function queue(rs){return currentQueue(rs)}
function metrics(rs){return {total:rs.length,attention:queue(rs).length,booked:rs.filter(r=>r.stage===3).length,deposit:rs.filter(r=>r.stage===5).length,purchased:rs.filter(r=>r.stage===6).length,open:rs.filter(r=>!["Completed","Stopped"].includes(r.status)).length}}
function finance(tier,sales){const p=PACKAGES[tier];return {gross:sales*p.margin,profit:sales*p.margin-p.fixed,breakEven:Math.ceil(p.fixed/p.margin),working:p.working,support:p.support,scenarios:[sales,sales*.8,sales*.6,sales*1.2].map(s=>({sales:s,profit:s*p.margin-p.fixed}))}}


const HOURS=3600000;
const NOW=Date.now();
const iso=t=>new Date(t).toISOString();
const offset=h=>iso(NOW+h*HOURS);
const PAYMENTS=["Cash","Installments","Undecided"];
const TIMEFRAMES=["Within 7 days","Within 2 weeks","Within 1 month","Exploring options"];
const NOTES=[
"Customer watched an ERA E1 video on TikTok and called about financing. Prefers a weekend ride. Outgoing call logged; outcome not recorded.",
"Customer requested a Saturday test ride on Messenger; did not arrive. Asked to reschedule after work.",
"Found showroom through Google Maps; requested an ERA E2 price comparison and installment estimate via Zalo.",
"Walk-in customer asked about range and charging. Reception recorded contact; salesperson not yet assigned.",
"Compared ERA E2 with another electric scooter on Instagram. Deposit recorded; delivery date needs confirmation.",
"Referred by a friend; completed test ride and purchase at showroom. Handover recorded.",
"Asked about ERA E1 city commuting on TikTok; appointment booked.",
"Asked about charging at an apartment parking area. Salesperson shared charging information by phone.",
"Attended local event and completed walk-in test ride without prior booking. Requested follow-up.",
"Submitted web enquiry for Quantum S3 installment options; salesperson assigned.",
"Asked about trade-in options on Zalo. Customer declined further contact.",
"Found showroom on Zalo; discussed a weekend test ride during walk-in.",
"Submitted website request for installment consultation. Follow-up commitment missed twice; source log has no reply.",
"Asked on Instagram to compare ERA E2 range and seating; ride booked.",
"Referred by colleague; deposit recorded for Quantum S1. Delivery confirmation outstanding.",
"Requested written ERA E1 quotation over Zalo after product consultation.",
"Called after watching a YouTube charging review. Reception registered enquiry; awaiting assignment.",
"Messenger enquiry converted after showroom visit. Purchase and handover recorded.",
"Test rode ERA E1 during event without booking; requested cost comparison.",
"Interested in a test ride but preferred model unavailable. Customer chose to stop for now."
];
function enrichRecord(r,i){
 const created=NOW-(Math.max(r.age+4,24)+(i%6)*24)*HOURS;
 const updated=NOW-r.age*HOURS;
 const due=["Completed","Stopped"].includes(r.status)?null:r.status==="Overdue"?offset(-Math.max(2,Math.floor(r.age/2))):r.status==="Missed appointment"?offset(-10):r.status==="Unassigned"?offset(2):offset(8+(i%5)*12);
 const appointment=r.stage===3?(r.status==="Missed appointment"?offset(-10):offset(24+i)):r.booked&&r.stage>=4?offset(-36-i):null;
 const history=[{at:iso(created),by:"Reception",note:"Enquiry received · "+r.channel},{at:iso(created+HOURS),by:r.owner||"Reception",note:r.owner?"Assigned to "+r.owner:"Awaiting assignment"}];
 if(!r.owner)history.pop();
 if(r.stage>=2)history.push({at:iso(Math.max(created+2*HOURS,updated-HOURS)),by:r.owner||"Reception",note:r.stage===2?"Customer contacted":r.stage===3?"Test ride arranged":r.stage===4?"Test ride completed":r.stage===5?"Deposit recorded":"Purchase completed"});
 if(r.id==="DB-001")history.push({at:iso(updated),by:r.owner,note:"Outgoing call attempt logged; outcome not updated"});
 else if(r.id==="DB-002")history.push({at:iso(updated),by:r.owner,note:"Customer did not attend booked test ride"});
 else if(r.id==="DB-013")history.push({at:iso(updated),by:r.owner,note:"Second follow-up commitment missed; earlier reminder unresolved"});
 else if(r.status==="Stopped")history.push({at:iso(updated),by:r.owner,note:r.stopReason});
 return {...r,createdAt:iso(created),updatedAt:iso(updated),due,appointment,payment:i===0?"Installments":PAYMENTS[i%3],timeframe:i===0?"Within 2 weeks":TIMEFRAMES[i%4],preferred:r.channel==="Walk-in"?"Phone":r.channel,notes:NOTES[i],history:history.reverse()};
}
const AUDIT_CASES=[
 {id:"QA-106",direction:"Source → record",sample:"Random source sample",title:"Matched dealer enquiry",source:"Dealer phone log CALL-1128-19: customer requested a quotation and consented to contact. Dealer responsible for entry. First reply recorded at 09:40 before the 10:00 deadline.",system:"Matching DB-003 record exists with the same customer reference and quotation request.",record:"DB-003",expected:"Verified — no violation",action:"Retain matching record.",responsibility:"Dealer",eligible:true,matched:true,followup:"On time"},
 {id:"QA-101",responsibility:"Brand",eligible:true,matched:false,direction:"Source → record",sample:"Random source sample",title:"Unmatched website enquiry",source:"Website enquiry WEB-1126-08 · 26 Nov. Customer consent and request for ERA E2 consultation recorded. Brand inbox shows no onward assignment.",system:"No matching dealer record. No evidence that the enquiry reached Tan Phu EV Store.",expected:"Brand-side issue",action:"Route the enquiry to the dealer; do not attribute the omission to the dealer."},
 {id:"QA-102",direction:"Source → record",sample:"Targeted exception",title:"Outgoing call not updated",record:"DB-001",source:"Call reference CALL-1127-04 shows an outgoing attempt by Trần Quốc Bảo. The log does not establish whether consultation occurred.",system:"Customer remains Assigned; call attempt and outcome absent from customer-care record.",expected:"Dealer issue — correctable",action:"Record the verified attempt (not a completed consultation); assign follow-up and a deadline."},
 {id:"QA-103",responsibility:"Dealer",direction:"Record → source",sample:"Random record sample",title:"Consultation evidence unavailable",record:"DB-016",source:"Original Zalo conversation cannot currently be retrieved. No independent evidence confirms the consultation.",system:"Customer record indicates Contacted and quotation requested.",expected:"Insufficient evidence",action:"Request original evidence. Do not treat absence of evidence as confirmed misconduct."},
 {id:"QA-104",direction:"Record → source",sample:"Targeted exception",title:"Similar customer records",record:"DB-014",source:"Instagram enquiry references have similar timestamps. The contact references are different; no proof that the same person was recorded twice.",system:"Two superficially similar enquiries. No evidence of an actual duplicate.",expected:"Verified — no violation",action:"Keep the records separate; monitor and investigate only if new evidence appears."},
 {id:"QA-105",direction:"Source → record",sample:"Targeted exception",title:"Repeated missed follow-up",record:"DB-013",source:"Website enquiry was assigned to the dealer; two documented follow-up commitments and a correction deadline passed without a recorded reply.",system:"Assigned record remains overdue. Previous reminder and expired correction deadline recorded.",expected:"Dealer issue — repeated / expired",action:"Record a corrective-action plan. Withhold the supplementary reward for this period only."}
];
const AUDIT_FINDINGS=["Verified — no violation","Brand-side issue","Dealer issue — correctable","Insufficient evidence","Dealer issue — repeated / expired"];
function auditOutcome(results){
 if(AUDIT_CASES.some(c=>!results[c.id]))return "Pending review";
 if(Object.values(results).some(x=>x.finding==="Dealer issue — repeated / expired"))return "Action required";
 if(Object.values(results).some(x=>x.finding==="Insufficient evidence"))return "Insufficient evidence";
 if(Object.values(results).some(x=>x.finding==="Dealer issue — correctable"&&!x.corrected))return "Action required";
 return "Verified — Meets standard";
}
function effectiveStatus(r){if(r.status==="Waiting"&&r.due&&Date.parse(r.due)<Date.now())return "Overdue";return r.status;}
function currentQueue(rs){return rs.filter(r=>["Overdue","Missed appointment","Unassigned"].includes(effectiveStatus(r))).sort((a,b)=>(Date.parse(a.due||a.createdAt||0)-Date.parse(b.due||b.createdAt||0)));}

function periodKey(delta=0){const dt=new Date();return new Date(Date.UTC(dt.getUTCFullYear(),dt.getUTCMonth()+delta,1)).toISOString().slice(0,7);}
const DEALERS=[
 {id:"DB-TP-001",name:"Tan Phu EV Store",region:"Tan Phu, HCMC",tier:1,capital:500,area:100,years:3,ev:"Established",market:"Moderate",sales:20},
 {id:"DB-BT-002",name:"Binh Tan E-Mobility",region:"Binh Tan, HCMC",tier:0,capital:230,area:65,years:1,ev:"New to EVs",market:"Moderate",sales:9},
 {id:"DB-TD-003",name:"Thu Duc Electric",region:"Thu Duc, HCMC",tier:2,capital:920,area:205,years:7,ev:"Advanced",market:"High",sales:33},
 {id:"DB-BH-004",name:"Bien Hoa EV Center",region:"Bien Hoa, Dong Nai",tier:1,capital:480,area:115,years:4,ev:"Established",market:"High",sales:19},
 {id:"DB-LA-005",name:"Long An E-Motors",region:"Tan An, Long An",tier:0,capital:180,area:55,years:1,ev:"New to EVs",market:"Low",sales:7},
 {id:"DB-CT-006",name:"Can Tho EV Center",region:"Ninh Kieu, Can Tho",tier:2,capital:840,area:180,years:6,ev:"Advanced",market:"High",sales:30}
];
const OTHER_NAMES=[["Nguyễn Gia Bảo","Lâm Thùy Anh","Phan Minh Tâm","Trần Anh Khoa"],["Võ Hồng Nhung","Lê Thành Công","Đặng Thanh Hà","Đỗ Quang Huy"],["Bùi Minh Đức","Hồ Ngọc Hân","Nguyễn Hải Yến","Lý Gia Phúc"],["Trần Văn An","Mai Thu Trang","Huỳnh Thế Vinh","Vương Hồng Phúc"],["Phạm Khánh Duy","Cao Minh Châu","Ngô Nhật Hào","Trương Thu Uyên"]];
const NETWORK_STAFF=[["Nguyễn Hoàng Phúc","Lê Mai Anh"],["Trần Minh Vũ","Phạm Thanh Thảo"],["Võ Đức Tài","Đặng Ngọc Mai"],["Lâm Quang Hưng","Bùi Thanh Vy"],["Hồ Quốc Huy","Nguyễn Bích Trâm"]];
function dealerSeed(id){
 const i=DEALERS.findIndex(x=>x.id===id),d=DEALERS[i];if(i<1)return null;
 const stageSets=[[1,2,0,3],[6,4,5,2],[2,3,1,5],[0,1,2,2],[6,5,4,3]];
 const records=OTHER_NAMES[i-1].map((name,j)=>{
 const stage=stageSets[i-1][j],owner=stage===0?"":NETWORK_STAFF[i-1][j%2],status=stage===6?"Completed":stage===0?"Unassigned":(i===1&&j===0||i===4&&j===1)?"Overdue":"Waiting";
 const createdAt=offset(-48-j*24),updatedAt=offset(-3-j),appointment=stage===3?offset(24+j):null;
 return {id:d.id+"-"+(j+1),name,customerAge:25+i+j*3,address:d.region,contact:"09"+i+" 2"+j+"4 6"+i+"XX",source:SOURCES[(i+j)%SOURCES.length],channel:CHANNELS[(i+j)%CHANNELS.length],model:MODELS[(i+j)%5],need:stage>=5?"Purchase":"Product consultation",stage,status,owner,next:stage===6?"":stage===0?"Assign salesperson":stage===3?"Confirm ride appointment":"Contact customer",age:3+j,createdAt,updatedAt,due:stage===6?null:offset(status==="Overdue"?-12:24+j),appointment,booked:stage===3||stage===5||stage===6,payment:"Undecided",timeframe:"Within 1 month",preferred:CHANNELS[(i+j)%CHANNELS.length],notes:"Customer enquiry recorded at "+d.name+".",history:[{at:createdAt,by:owner||"Reception",note:"Enquiry received"}],stopReason:""};
 });
 const prior=i===2||i===5?2:i===3?1:0;
 const prev=i===1?"Action required":i===4?"Insufficient evidence":prior?"Verified — Meets standard":"Pending review";
 return {profile:{region:d.region,capital:d.capital,area:d.area,years:d.years,ev:d.ev,market:d.market,sales:d.sales},currentTier:d.tier,requested:null,records,review:{consecutive:prior,priorConsecutive:prior,outcome:"Pending review",results:{},finalized:false,approved:false,period:periodKey(),archive:[{period:periodKey(-1),outcome:prev,reward:prev==="Verified — Meets standard"?"Eligible":prev==="Action required"?"Not eligible":"Pending",consecutive:prior}],actions:{}},sales:d.sales,financeTier:d.tier,costs:{},scenarios:{}};
}
const T1_PROFILES=[DEALERS[1],DEALERS[3],DEALERS[2]];
const OUTCOMES=["Not attempted","Attempted — outcome unknown","Attempted — no answer","Connected — consultation","Test ride confirmed","Customer declined"];
function evidenceMetrics(cases,results){
 const random=cases.filter(c=>c.sample==="Random source sample"||c.sample==="Random record sample");
 const src=random.filter(c=>c.direction==="Source → record"),rec=random.filter(c=>c.direction==="Record → source");
 const dealerSrc=src.filter(c=>c.responsibility==="Dealer"&&c.eligible!==false);
 const checked=rec.filter(c=>results[c.id]&&results[c.id].finding!=="Insufficient evidence");
 return {random:random.length,targeted:cases.length-random.length,coverage:{n:dealerSrc.filter(c=>results[c.id]&&c.matched===true).length,d:dealerSrc.length,complete:dealerSrc.every(c=>results[c.id])},accuracy:{n:checked.filter(c=>results[c.id].finding==="Verified — no violation").length,d:checked.length},unknown:cases.filter(c=>results[c.id]?.finding==="Insufficient evidence").length,unreviewed:cases.filter(c=>!results[c.id]).length};
}
