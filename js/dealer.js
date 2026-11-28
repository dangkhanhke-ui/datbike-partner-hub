"use strict";
// All thresholds are fictional placeholders for T1, not Dat Bike policy.
const RULES = Object.freeze({growthCapital:350,growthYears:2,strategicCapital:700,strategicYears:5,strategicArea:150});
const defaults={region:"tanphu",market:"medium",sales:20,capital:500,area:100,years:3,ev:"some"};
const $=id=>document.getElementById(id);
const fields=Object.keys(defaults);
const vi={
workspace:"Không gian làm việc",profile:"Hồ sơ đại lý",finance:"Gói hợp tác & tài chính",care:"Chăm sóc khách hàng",rewards:"Phát triển & thưởng",soon:"Sắp có",demo:"Prototype học thuật",notOfficial:"Nhóm 6 · Không phải hệ thống chính thức của Dat Bike.",reset:"Đặt lại demo",role:"Chủ đại lý · Mô phỏng",step:"01 / Phân cấp đại lý",title:"Tìm gói hợp tác phù hợp.",subtitle:"Kết nối năng lực đại lý với mức đầu tư và hỗ trợ phù hợp.",illustrative:"Dữ liệu giả định",dealerInfo:"Thông tin đại lý",dealerSub:"Hồ sơ giả định điền sẵn. Thay đổi thông tin để thử phân cấp.",business:"Kinh doanh & thị trường địa phương",dealerName:"Tên đại lý",fictional:"Đại lý giả định",region:"Khu vực",market:"Tiềm năng thị trường",low:"Thấp",medium:"Trung bình",high:"Cao",marketHelp:"Xem xét nhu cầu, cạnh tranh và chi phí vận hành.",sales:"Doanh số dự kiến mỗi tháng",bikes:"xe",salesHelp:"Dùng để mô phỏng tài chính, không tính điểm phân cấp.",capability:"Đầu tư & năng lực bán lẻ",capital:"Vốn đầu tư dự kiến",area:"Diện tích điểm bán",years:"Kinh nghiệm bán lẻ",yearUnit:"năm",ev:"Kinh nghiệm bán xe điện",newEV:"Mới bán xe điện",someEV:"Đã có kinh nghiệm",advancedEV:"Vận hành vững",auto:"Gợi ý tự cập nhật. Toàn bộ thông tin là giả định.",recommended:"Cấp hợp tác đề xuất",starter:"Khởi đầu",growth:"Tăng tốc",strategic:"Đối tác chiến lược",why:"Vì sao đề xuất cấp này?",confirm:"Xác nhận cấp trong mô phỏng",approval:"Chỉ là đề xuất · Cần Dat Bike phê duyệt",override:"Yêu cầu đổi cấp",overrideHelp:"Giải thích vì sao cấp khác phù hợp hơn. Dat Bike cần rà soát yêu cầu.",desired:"Cấp mong muốn",choose:"Chọn cấp",different:"Khác với cấp đề xuất. Cần rà soát thêm.",reason:"Lý do yêu cầu",reasonPlaceholder:"Nhập lý do kinh doanh giả định.",submit:"Gửi yêu cầu mô phỏng",criteriaTitle:"Tiêu chí & giả định phân cấp",criteriaIntro:"Ngưỡng minh họa, không phải chính sách Dat Bike. Cần xác minh qua T1.",c1:"Khởi đầu: dưới 350 triệu đồng, dưới 2 năm kinh nghiệm, hoặc mới bán xe điện.",c3:"Chiến lược: từ 700 triệu đồng, 5 năm, 150 m², tiềm năng cao và vận hành xe điện vững.",c2:"Tăng tốc: các hồ sơ còn lại đáp ứng ngưỡng vốn và kinh nghiệm tối thiểu.",criteriaNote:"Doanh số và khu vực bổ sung bối cảnh; tiềm năng thị trường được đánh giá riêng. Hệ thống chỉ gợi ý.",footer:"Khung hợp tác phát triển đại lý",footerNote:"Mô phỏng học thuật · Không tuyên bố kết quả thực tế"};
const en={};document.querySelectorAll("[data-t]").forEach(el=>en[el.dataset.t]=el.textContent);document.querySelectorAll("[data-p]").forEach(el=>en[el.dataset.p]=el.placeholder);
let lang="en",confirmed=null,request=null;
const t=k=>(lang==="vi"?vi:en)[k]||en[k]||k;
const tr=(a,b)=>lang==="vi"?b:a;
const tierKeys=["starter","growth","strategic"];
const tierName=i=>t(tierKeys[i]);
const descriptions=[
["Start with lower commitments and essential training.","Bắt đầu với đầu tư thấp hơn và đào tạo cơ bản."],
["Balanced investment. Expanded retail and marketing support.","Đầu tư cân đối. Mở rộng hỗ trợ bán lẻ và marketing."],
["Enhanced support for established, well-resourced dealerships.","Tăng cường hỗ trợ đại lý có năng lực tài chính và vận hành tốt."]
];
function current(){
 const d={};for(const k of fields)d[k]=typeof defaults[k]==="number"?Number($(k).value):$(k).value;return d;
}
function valid(){return fields.every(k=>$(k).checkValidity()&&$(k).value!=="");}
function classify(d){
 if(d.capital<RULES.growthCapital||d.years<RULES.growthYears||d.ev==="new")return 0;
 if(d.capital>=RULES.strategicCapital&&d.years>=RULES.strategicYears&&d.area>=RULES.strategicArea&&d.market==="high"&&d.ev==="advanced")return 2;
 return 1;
}
function addReason(head,body){
 const div=document.createElement("div");div.className="reason";
 const icon=document.createElementNS("http://www.w3.org/2000/svg","svg");const use=document.createElementNS("http://www.w3.org/2000/svg","use");use.setAttribute("href","#check");icon.append(use);icon.setAttribute("aria-hidden","true");
 const wrap=document.createElement("div"),s=document.createElement("strong"),p=document.createElement("p");s.textContent=head;p.textContent=body;wrap.append(s,p);div.append(icon,wrap);$("reasons").append(div);
}
function render(){
 const d=current(),ok=valid(),i=classify(d);
 $("tier").textContent=ok?tierName(i):"—";$("tierDesc").textContent=ok?tr(...descriptions[i]):tr("Complete all valid inputs to see a recommendation.","Hoàn thành các trường hợp lệ để xem gợi ý.");
 document.querySelectorAll(".tier-track span,.tier-labels span").forEach((el,n)=>el.classList.toggle("on",ok&&n%3===i));
 $("confirm").disabled=!ok;$("submitOverride").disabled=!ok;
 $("reasons").replaceChildren();
 if(ok){
 addReason(tr("Investment capacity","Năng lực đầu tư"),d.capital<RULES.growthCapital?tr("Below the illustrative Growth capital threshold.","Thấp hơn ngưỡng vốn giả định của cấp Tăng tốc."):d.capital<RULES.strategicCapital?tr("Meets the proposed Growth capital threshold.","Đáp ứng ngưỡng vốn đề xuất của cấp Tăng tốc."):tr("Meets the proposed Strategic capital threshold.","Đáp ứng ngưỡng vốn đề xuất của cấp Chiến lược."));
 const low=d.years<RULES.growthYears||d.ev==="new";
 const advanced=d.years>=RULES.strategicYears&&d.area>=RULES.strategicArea&&d.ev==="advanced";
 addReason(tr("Retail capability","Năng lực bán lẻ"),low?tr("Build EV retail experience with essential training.","Tích lũy kinh nghiệm bán xe điện và đào tạo cơ bản."):advanced?tr("Meets the proposed Strategic retail requirements.","Đáp ứng yêu cầu bán lẻ đề xuất của cấp Chiến lược."):tr("Established capability; some Strategic requirements are not yet met.","Đã có năng lực; chưa đáp ứng toàn bộ yêu cầu cấp Chiến lược."));
 addReason(tr("Local market","Thị trường địa phương"),d.market==="high"?tr("High assumed potential supports consideration for expansion.","Tiềm năng cao giả định hỗ trợ xem xét mở rộng."):d.market==="low"?tr("Low assumed demand calls for a cautious investment plan.","Nhu cầu giả định thấp, cần thận trọng với mức đầu tư."):tr("Moderate potential; test demand before increasing commitments.","Tiềm năng vừa; kiểm chứng nhu cầu trước khi tăng đầu tư."));
 }
 $("sideTier").textContent=ok?tierName(confirmed??i)+" · "+tr("Demo","Mô phỏng"):tr("Profile incomplete","Hồ sơ chưa đủ");
 $("confirmed").hidden=confirmed===null;
 if(confirmed!==null)$("confirmed").textContent=tr("Simulated Dat Bike confirmation: ","Xác nhận mô phỏng của Dat Bike: ")+tierName(confirmed)+tr(". Package selection will carry into the next module.",". Cấp đã chọn sẽ được chuyển sang màn tiếp theo.");
 const desired=$("overrideTier").value;
 $("overrideWarning").hidden=!ok||desired===""||Number(desired)===i;
 $("overrideResult").hidden=request===null;
 if(request!==null)$("overrideResult").textContent=tr("Request recorded in this demo: ","Đã ghi yêu cầu trong mô phỏng: ")+tierName(request.tier)+tr(". Pending Dat Bike review; no tier change has been applied.",". Chờ Dat Bike rà soát; chưa thay đổi cấp.");
}
function translate(){
 document.documentElement.lang=lang;
 document.querySelectorAll("[data-t]").forEach(el=>el.textContent=t(el.dataset.t));
 document.querySelectorAll("[data-p]").forEach(el=>el.placeholder=t(el.dataset.p));
 $("region").options[1].textContent=tr("HCMC suburban area","Ngoại thành TP.HCM");$("region").options[2].textContent=tr("Provincial city","Thành phố tỉnh");
 $("lang").textContent=tr("VI","EN");$("lang").setAttribute("aria-label",tr("Switch to Vietnamese","Chuyển sang tiếng Anh"));
 render();
}
let timer;function toast(msg){$("toast").textContent=msg;$("toast").hidden=false;clearTimeout(timer);timer=setTimeout(()=>$("toast").hidden=true,3400);}
fields.forEach(k=>$(k).addEventListener("input",()=>{confirmed=null;request=null;render();}));
$("profileForm").addEventListener("submit",e=>e.preventDefault());
$("overrideTier").addEventListener("change",()=>{request=null;render();});
$("reason").addEventListener("input",()=>{request=null;render();});
$("confirm").addEventListener("click",()=>{if(!valid())return;confirmed=classify(current());render();toast(tr("Tier confirmed for this demo only.","Đã xác nhận cấp chỉ trong mô phỏng."));});
$("submitOverride").addEventListener("click",()=>{
 if(!valid())return;const desired=$("overrideTier").value;const reason=$("reason").value.trim();
 if(desired===""){toast(tr("Choose a requested tier.","Hãy chọn cấp mong muốn."));$("overrideTier").focus();return;}
 if(Number(desired)===classify(current())){toast(tr("This is already your recommended tier.","Đây chính là cấp được đề xuất."));return;}
 if(!reason){toast(tr("Please provide a fictional business reason.","Vui lòng nhập lý do kinh doanh giả định."));$("reason").focus();return;}
 request={tier:Number(desired),reason};render();
});
$("reset").addEventListener("click",()=>{for(const k of fields)$(k).value=defaults[k];confirmed=null;request=null;$("overrideTier").value="";$("reason").value="";$("overridePanel").open=false;render();toast(tr("Demo reset to the original fictional profile.","Đã đặt lại hồ sơ giả định ban đầu."));});
$("lang").addEventListener("click",()=>{lang=lang==="en"?"vi":"en";translate();});
render();
