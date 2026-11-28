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
const seed=[
 ["DB-001","TikTok","Phone","ERA",1,"Overdue","Trần Quốc Bảo","Confirm contact attempt",48],
 ["DB-002","Facebook","Social inbox","Quantum",3,"Missed appointment","Nguyễn Thùy Dương","Arrange new test ride",27],
 ["DB-003","Direct","Phone","ERA",2,"Overdue","Lê Minh Đức","Follow up quotation",19],
 ["DB-004","Direct","Walk-in","ERA",0,"Unassigned","","Assign salesperson",3],
 ["DB-005","Facebook","Social inbox","ERA",5,"Waiting","Trần Quốc Bảo","Confirm delivery",2],
 ["DB-006","Direct","Walk-in","Quantum",6,"Completed","Nguyễn Thùy Dương","",1],
 ["DB-007","TikTok","Social inbox","ERA",3,"Waiting","Nguyễn Thùy Dương","Confirm ride appointment",5],
 ["DB-008","Facebook","Phone","Quantum",2,"Waiting","Lê Minh Đức","Share product information",6],
 ["DB-009","Direct","Walk-in","ERA",4,"Waiting","Trần Quốc Bảo","Follow up after ride",7],
 ["DB-010","Facebook","Social inbox","ERA",1,"Waiting","Lê Minh Đức","Contact customer",8],
 ["DB-011","TikTok","Phone","Quantum",2,"Stopped","Trần Quốc Bảo","Customer chose not to continue",22],
 ["DB-012","Direct","Walk-in","ERA",2,"Waiting","Nguyễn Thùy Dương","Discuss test ride",9]
];
const PEOPLE=[["Nguyễn Minh Khang",28,"184/7 Lũy Bán Bích, Tân Phú, HCMC","090 384 72XX"],["Trần Thảo Vy",25,"62/14 Tân Sơn Nhì, Tân Phú, HCMC","093 617 48XX"],["Lê Hoàng Nam",34,"215/8 Bình Long, Bình Tân, HCMC","098 251 63XX"],["Phạm Ngọc Linh",29,"407/12 Âu Cơ, Tân Phú, HCMC","091 426 85XX"],["Võ Đức Huy",32,"38/6 Bờ Bao Tân Thắng, Tân Phú, HCMC","097 538 21XX"],["Đặng Bảo Trâm",36,"126/9 Hòa Bình, Tân Phú, HCMC","092 764 39XX"],["Bùi Gia Hân",23,"91/3 Gò Dầu, Tân Phú, HCMC","096 183 54XX"],["Huỳnh Quang Phúc",41,"286/11 Thoại Ngọc Hầu, Tân Phú, HCMC","094 572 86XX"],["Đỗ Khánh An",27,"154/20 Tân Kỳ Tân Quý, Tân Phú, HCMC","088 649 23XX"],["Ngô Nhật Minh",31,"73/5 Lê Trọng Tấn, Tân Phú, HCMC","085 736 19XX"],["Dương Thanh Tâm",38,"208/16 Bình Hưng Hòa, Bình Tân, HCMC","086 294 57XX"],["Phan Tú Anh",24,"49/8 Tây Thạnh, Tân Phú, HCMC","089 452 68XX"]];
// Retail catalogue checked against https://dat.bike/shop/ and https://dat.bike/era/ on 2026-11-29.
const MODELS=["ERA E1","ERA E2","Quantum S1","Quantum S2","Quantum S3","Undecided"];
const SOURCES=["Facebook","Instagram","TikTok","Zalo","YouTube","Google Search / Maps","Dat Bike website","Customer referral","Showroom / signage","Offline event","Other / unknown"];
const CHANNELS=["Phone","Facebook Messenger","Instagram DM","TikTok DM","Zalo chat","Website enquiry","Walk-in","Email"];
const NEEDS=["Product consultation","Price / quotation","Installment consultation","Test ride","Immediate test ride","Trade-in enquiry","Battery / charging enquiry","Purchase"];
const CUSTOMER_CONTEXT=[
["TikTok","Phone","ERA E1","Test ride"],["Facebook","Facebook Messenger","Quantum S2","Test ride"],["Google Search / Maps","Zalo chat","ERA E2","Price / quotation"],["Showroom / signage","Walk-in","ERA E1","Product consultation"],["Instagram","Instagram DM","ERA E2","Purchase"],["Customer referral","Walk-in","Quantum S1","Purchase"],["TikTok","TikTok DM","ERA E1","Test ride"],["YouTube","Phone","Quantum S3","Battery / charging enquiry"],["Offline event","Walk-in","Quantum S2","Immediate test ride"],["Dat Bike website","Website enquiry","Quantum S3","Installment consultation"],["Facebook","Zalo chat","Quantum S1","Trade-in enquiry"],["Zalo","Walk-in","ERA E2","Test ride"]
];
function initialRecords(){return seed.map(([id,source,channel,model,stage,status,owner,next,age],i)=>({id,source:CUSTOMER_CONTEXT[i][0],channel:CUSTOMER_CONTEXT[i][1],model:CUSTOMER_CONTEXT[i][2],need:CUSTOMER_CONTEXT[i][3],stage,status,owner,next,age,name:PEOPLE[i][0],customerAge:PEOPLE[i][1],address:PEOPLE[i][2],contact:PEOPLE[i][3],history:[],booked:stage===3||id==="DB-005"||id==="DB-006",stopReason:status==="Stopped"?next:""}))}
function initialState(){return {profile:{...INITIAL_PROFILE},currentTier:1,requested:null,records:initialRecords(),review:{...REVIEW_INITIAL},role:"manager",sales:20,financeTier:1};}
function classify(d){if(d.capital<RULES.growthCapital||d.years<RULES.growthYears||d.ev==="New to EVs")return 0;if(d.capital>=RULES.strategicCapital&&d.years>=RULES.strategicYears&&d.area>=RULES.strategicArea&&d.market==="High"&&d.ev==="Advanced")return 2;return 1}
function needs(r){return ["Overdue","Missed appointment","Unassigned"].includes(r.status)}
function queue(rs){return rs.filter(needs).sort((a,b)=>b.age-a.age)}
function metrics(rs){return {total:rs.length,attention:queue(rs).length,booked:rs.filter(r=>r.stage===3).length,deposit:rs.filter(r=>r.stage===5).length,purchased:rs.filter(r=>r.stage===6).length,open:rs.filter(r=>!["Completed","Stopped"].includes(r.status)).length}}
function finance(tier,sales){const p=PACKAGES[tier];return {gross:sales*p.margin,profit:sales*p.margin-p.fixed,breakEven:Math.ceil(p.fixed/p.margin),working:p.working,support:p.support,scenarios:[sales,sales*.8,sales*.6,sales*1.2].map(s=>({sales:s,profit:s*p.margin-p.fixed}))}}
