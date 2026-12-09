/* ══ SALARY CALCULATION & PAYSLIP ══════════════════════════════════════════
   The legacy screen put this behind a "Get Salary" button on an employee's
   timesheet: two side-by-side boxes (Employee calculation / Salary Details)
   and a Rollover / Get Salary / Approve row. It is now its own page,
   `salary-calc`, opened from three doors that all ask the same question —
   "what is this person owed for this month?":
     · Get Salary on the employee's timesheet (All Timesheet → View Calendar)
     · the Get Salary row action on All Timesheet
     · Salary Runs on Employees → Salary Details
   The All Timesheet panel keeps a Salary tab, but as a SUMMARY with a door to
   the page, so there is one place the figures are edited, not two.

   ONE MONTH AT A TIME. A salary record is keyed employee + month (atMonth, the
   month All Timesheet is filtered to), so the listing's Salary column, the
   panel and this page always describe the same month.

   THE LIFECYCLE, and who owes the next move:
     Not calculated  nothing worked out yet           → Get Salary / Rollover
     Calculated      figures ready, HR reviewing      → Recalculate / Submit
     Pending Approval  locked, with the approver      → Approve / Reject
     Rejected        sent back with a comment         → correct, Submit again
     Approved        locked, payslip published        → View Payslip / Reopen
   A month that already has a payslip on file reads as Approved.

   WHERE THE NUMBERS COME FROM. The pay structure (AT_PAY, edited on Employee
   Payheads) says which payheads a person gets: each line is a payhead and
   either a fixed monthly amount or nothing — "as per the payhead's rule",
   worked out from that payhead's slabs on Payheads. So changing PT's slabs, or
   deactivating a payhead, changes every salary not yet approved.
   APPROVED IS FROZEN: approving snapshots the figures, so a later change to a
   payhead or a structure cannot rewrite a payslip that has been published.

   DERIVED, NOT TYPED. HR sets the attendance basis and inputs and may override
   an individual amount. Everything else is computed and repainted as they type. */

/* Pay structure per employee. Each line: {ph: payhead id, amt: monthly amount,
   or null to take the payhead's own rule}. PAN and bank feed the payslip;
   department, designation, branch and joining date are NOT kept here - they
   are read from the person's Employees record (atSalIdent). Leave figures are what the leave module would hand over for the month. */
const AT_PAY={
  '11803':{pan:'JHOPK5868J',bank:'XXXXXX4521',filledHours:0,
    leaves:{yearly:24,takenYear:0,wfh:0,paid:0,unpaid:0,thisMonth:0},
    basic:10275,
    earnings:[{ph:2,amt:null},{ph:9,amt:null},{ph:10,amt:null},{ph:11,amt:3137}],
    deductions:[{ph:12,amt:null},{ph:4,amt:null}]},
  '11755':{pan:'BXQPS4410L',bank:'XXXXXX0917',filledHours:168,
    leaves:{yearly:24,takenYear:6,wfh:2,paid:1,unpaid:1,thisMonth:2},
    basic:18000,
    earnings:[{ph:2,amt:null},{ph:9,amt:1500},{ph:10,amt:1000},{ph:11,amt:4300}],
    deductions:[{ph:3,amt:null},{ph:4,amt:null}]},
  '11754':{pan:'CKTPS7731M',bank:'XXXXXX3388',filledHours:144,
    leaves:{yearly:24,takenYear:9,wfh:4,paid:2,unpaid:0,thisMonth:2},
    basic:10000,
    earnings:[{ph:2,amt:null},{ph:10,amt:null}],
    deductions:[{ph:3,amt:null},{ph:4,amt:null}]}
};
/* The Employee dashboard's signed-in employee (empSelf: direct employee 6).
   Her Payroll card lists months paid at INR 1,25,000 net; this structure is
   what makes the payslip for those months net exactly that. */
AT_PAY['EMP006']={pan:'AKMPI4471Q',bank:'XXXXXX6620',filledHours:0,
  leaves:{yearly:24,takenYear:0,wfh:0,paid:0,unpaid:0,thisMonth:0},
  basic:60000,
  earnings:[{ph:2,amt:null},{ph:11,amt:43000}],
  deductions:[{ph:3,amt:null},{ph:4,amt:null}]};
const AT_HOURS_PER_DAY=9;
const AT_MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const AT_YEAR=2026;
let atSalState={};      // empId|Mon → record
let atSalModal=null;    // {kind:'approve'|'reopen'|'slip', empId, month}
/* The Salary Calculation page: whose salary, and which door it was opened from
   (the back button returns there). */
let scEmpId=null,scFrom='all-timesheet';

/* Who the person is, from Employees: one record, so a change of department
   or branch there shows on the salary page and payslip at once. */
function atSalIdent(empId){
  const find=function(l){return (typeof l!=='undefined'&&l)?l.find(function(e){return e.empId===empId;}):null;};
  const d=find(typeof directEmpData!=='undefined'?directEmpData:null);
  const g=d?null:find(typeof globalEmpData!=='undefined'?globalEmpData:null);
  const e=d||g;
  if(!e)return {dept:'',designation:'',location:'',doj:'',email:''};
  const v=function(x){return x&&x!=='--'?x:'';};
  return {dept:v(e.dept),designation:v(e.jobTitle),location:v(d?e.branch:e.country),doj:v(e.joinDate),email:v(e.email),status:e.status,rec:e,kind:d?'de':'ge'};
}
function atSalEmp(empId){
  const t=typeof atEmp==='function'?atEmp(empId):null;if(t)return t;
  const d=atSalIdent(empId).rec;   // Direct or Global Employees
  return d?{empId:d.empId,name:d.name,role:d.jobTitle}:null;
}
/* Whose record the moves act on: the page's employee on the page, otherwise
   the row open in the All Timesheet panel. */
function atSalCur(){return page==='salary-calc'?scEmpId:atSelectedId;}
function atSalMonth(){return atPeriod().label;}
function atSalDays(mon){return new Date(AT_YEAR,AT_MONTHS.indexOf(mon)+1,0).getDate();}
function atSalSlipName(mon){return 'Payslip_'+mon+'_'+AT_YEAR+'.pdf';}
function atSalHasSlip(empId,mon){
  return (atPayslipsData[empId]||[]).some(function(p){return p.month===mon+'-'+AT_YEAR;});
}
// The record for one employee-month, made on first read. Default attendance is
// the month less unpaid leave — what the timesheet says, before HR touches it.
function atSalRec(empId,mon){
  mon=mon||atSalMonth();
  const k=empId+'|'+mon;
  if(!atSalState[k]){
    const pay=AT_PAY[empId];const wd=atSalDays(mon);
    const paid=atSalHasSlip(empId,mon);
    atSalState[k]={empId:empId,month:mon,workingDays:wd,basis:'timesheet',pct:'',
      attendance:Math.max(0,wd-(pay?pay.leaves.unpaid:0)),otDays:0,type:'Salary',amt:{},
      status:paid?'approved':'draft',approvedAt:paid?'On file':'',approvedBy:''};
  }
  return atSalState[k];
}
function atSalStatusLabel(rec){
  return {approved:'Approved',pending:'Pending Approval',rejected:'Rejected',calculated:'Calculated'}[rec.status]||'Not Calculated';
}
// Amber is for the one state that waits on somebody else: Pending Approval.
function atSalTone(rec){return {approved:'ok',pending:'wait',rejected:'bad',calculated:'info'}[rec.status]||'idle';}
// Locked from the moment it is submitted: the approver decides on fixed figures.
function atSalLocked(rec){return rec.status==='approved'||rec.status==='pending';}
// Worked out and still HR's to change. A rejected month is edited like a calculated one.
function atSalOpen(rec){return rec.status==='calculated'||rec.status==='rejected';}

/* ── Who submits, who approves ─────────────────────────────────────────────
   Roles are the header's "Logged in as". Finance is the RBAC Payroll Approver.
   HR prepares and cannot approve. SUPER ADMIN CAN DO EVERY STEP, their own
   submission included, as everywhere else in the app. */
const AT_SAL_SUBMIT_ROLES=['HR','Super Admin'];
const AT_SAL_APPROVE_ROLES=['Finance','Super Admin'];
function atSalCanSubmit(){return AT_SAL_SUBMIT_ROLES.indexOf(currentRole)>=0;}
function atSalCanDecide(rec){return rec.status==='pending'&&AT_SAL_APPROVE_ROLES.indexOf(currentRole)>=0;}
function atSalToday(){return new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});}

/* The bell. One entry per salary month, replaced at each step: the approvers
   while it is pending, then the submitter once it is decided. roles is who
   sees it (notifMine, core.js). */
function atSalNotify(rec,title,roles,to){
  const id='sal:'+rec.empId+'|'+rec.month,emp=atSalEmp(rec.empId);
  atSalNotifDrop(rec);
  notifData.unshift({name:title,ini:scInitials(emp.name),time:'Just now',pending:true,go:'salary',
    salId:id,empId:rec.empId,month:rec.month,roles:roles,
    req:{who:emp.name,kind:'Net INR '+atMoney(atSalCalc(rec.empId,rec).net),day:rec.month+' '+AT_YEAR,to:to}});
  notifUpdateList(true);
}
// The decision, told to whoever submitted it. Nobody is told about their own.
function atSalNotifyResult(rec,title){
  if(rec.submittedBy===currentRole)atSalNotifDrop(rec);
  else atSalNotify(rec,title,[rec.submittedBy],'By '+currentRole);
}
function atSalNotifDrop(rec){
  const id='sal:'+rec.empId+'|'+rec.month;
  for(let i=notifData.length-1;i>=0;i--)if(notifData[i].salId===id)notifData.splice(i,1);
  notifSyncBell();
}
function atSalOpenFromNotif(i){
  const n=notifData[i];if(!n)return;
  n.pending=false;notifOpen=false;renderNotif();
  openSalaryCalc(n.empId,n.month,'all-timesheet');
}

/* APPROVAL LIVES IN THE PAYSLIPS TAB of the All Timesheet panel. A submitted
   month is the payslip that comes next, so it heads that list, whatever month
   the page is on: Pending Approval where the file will be, and Review for a
   role that can decide it. */
function atSalPending(empId){
  return AT_MONTHS.slice().reverse().map(function(m){return atSalState[empId+'|'+m];})
    .filter(function(r){return r&&r.status==='pending';});
}
// The same dot Requests uses, on the row's details icon and the tab, for a role
// that has something to decide there.
function atSalDotHTML(empId,cls){
  const n=atSalPending(empId).filter(atSalCanDecide).length,t=n+' payslip'+(n===1?'':'s')+' waiting for your approval';
  return n?'<span class="'+cls+'" title="'+t+'" aria-label="'+t+'"></span>':'';
}

/* ── Attendance basis ──────────────────────────────────────────────────────
   The legacy "Complete all actual hours  OR  Percentage" pair, as one choice:
     timesheet  days present as filed (HR may correct the number)
     full       every working day counts — "complete all actual hours"
     pct        a percentage of working days, to the nearest half day */
const AT_BASIS=[['timesheet','As per timesheet'],['full','All actual hours'],['pct','Percentage']];
function atSalAttVal(rec){
  const wd=+rec.workingDays||0;
  if(rec.basis==='full')return wd;
  if(rec.basis==='pct')return Math.round(wd*(+rec.pct||0)/100*2)/2;
  return +rec.attendance;
}

/* ── Payheads, applied ─────────────────────────────────────────────────────
   One rule reader for every line, so the Payheads page, the pay structure and
   this calculation can never disagree about what a payhead pays. */
function phById(id){return payheadsData.find(function(p){return p.id===+id;})||null;}
function phSlabFor(p,base){
  return p.slabs.find(function(s){
    const from=+s.from||0,to=s.to===''||s.to==null?Infinity:+s.to;
    return base>=from&&base<to;
  })||p.slabs[p.slabs.length-1];
}
function phApply(p,base,ctx){
  if(!p||!p.slabs||!p.slabs.length)return 0;
  const s=phSlabFor(p,base);const v=+s.value||0;
  if(s.method==='Formula'){const f=PH_FORMULAS[s.formula];return Math.round(f?f.fn(base,v,ctx):0);}
  return Math.round(s.method==='Percentage'?base*v/100:v);
}
// The base a payhead's "Calculation On" names, out of the figures in hand.
function atSalBase(calcOn,b){
  if(calcOn==='Basic')return b.basic;
  if(calcOn==='Attendance Days')return b.att;
  if(calcOn==='Fixed Amount')return 0;
  return b.gross;   // CTC, Gross, Net
}
function atLineRuled(l){return l.amt==null||l.amt==='';}

/* Every number on the page, the panel and the payslip comes out of here — one
   function, so they cannot print different nets. `pay` is a structure (saved
   or a draft being edited on Employees → Salary Details), `rec` a month's inputs. */
function atSalCompute(pay,rec){
  const wd=Math.max(1,+rec.workingDays||0);
  const att=Math.min(Math.max(0,atSalAttVal(rec)||0),wd);
  const ratio=att/wd;
  const amt=rec.amt||{};
  const ov=function(k,def){return amt[k]!=null&&amt[k]!==''?Math.max(0,+amt[k]||0):def;};
  const basic=+pay.basic||0;
  const basicEarned=Math.round(basic*ratio);
  const skipped=[];
  const earnings=[{key:'basic',name:'Basic',actual:basic,earned:basicEarned,fixed:true,note:'as per attendance'}];
  // Fixed-amount earnings first: a percentage-of-Gross earning reads them.
  const live=function(l){const p=phById(l.ph);if(!p)return null;if(p.status!=='Active'){skipped.push(p.name);return null;}return p;};
  const fixedGross=basic+(pay.earnings||[]).reduce(function(s,l){
    const p=phById(l.ph);return s+(p&&p.status==='Active'&&!atLineRuled(l)?(+l.amt||0):0);},0);
  (pay.earnings||[]).forEach(function(l){
    const p=live(l);if(!p)return;
    const ruled=atLineRuled(l);
    const actual=ruled?phApply(p,atSalBase(p.calcOn,{basic:basic,gross:fixedGross,att:wd}),{ratio:1}):(+l.amt||0);
    earnings.push({key:'ph'+p.id,name:p.name,actual:actual,earned:ov('ph'+p.id,Math.round(actual*ratio)),rule:ruled?phRuleText(p):''});
  });
  const grossActual=earnings.reduce(function(s,e){return s+e.actual;},0);
  const otDays=Math.max(0,+rec.otDays||0);
  earnings.push({key:'ot',name:'Overtime',actual:0,earned:ov('ot',Math.round(grossActual/wd*otDays))});
  if(rec.type==='Settlement'){
    const L=pay.leaves||{yearly:0,takenYear:0};
    const left=Math.max(0,L.yearly-L.takenYear);
    earnings.push({key:'enc',name:'Leave Encashment',actual:0,earned:ov('enc',Math.round(basic/wd*left)),note:left+' leaves'});
  }
  const totalEarn=earnings.reduce(function(s,e){return s+e.earned;},0);
  const deductions=[];
  (pay.deductions||[]).forEach(function(l){
    const p=live(l);if(!p)return;
    const ruled=atLineRuled(l);
    // Statutory rules read what was actually earned this month.
    const def=ruled?phApply(p,atSalBase(p.calcOn,{basic:basicEarned,gross:totalEarn,att:att}),{ratio:ratio}):(+l.amt||0);
    deductions.push({key:'ph'+p.id,name:p.name,amount:ov('ph'+p.id,def),rule:ruled?phRuleText(p):''});
  });
  const totalDed=deductions.reduce(function(s,d){return s+d.amount;},0);
  return {wd:wd,att:att,otDays:otDays,otHours:otDays*AT_HOURS_PER_DAY,basic:basic,basicEarned:basicEarned,
    grossActual:grossActual,earnings:earnings,deductions:deductions,skipped:skipped,
    totalEarn:totalEarn,totalDed:totalDed,net:totalEarn-totalDed};
}
function atSalCalc(empId,rec){
  if(atSalLocked(rec)){   // frozen at submission, so what is approved is what was reviewed
    if(!rec.snap)rec.snap=atSalCompute(AT_PAY[empId],rec);
    return rec.snap;
  }
  return atSalCompute(AT_PAY[empId],rec);
}
/* A full month at full attendance — what a structure pays before the month
   happens. The pay structure and HR Docs (annual pay) read it. */
function atPayPreview(pay){
  return atSalCompute(pay,{workingDays:30,attendance:30,basis:'timesheet',otDays:0,type:'Salary',amt:{}});
}
function atPayGross(empId){const p=AT_PAY[empId];return p?atPayPreview(p).totalEarn:0;}

// What would stop a calculation, said in words. Empty means good to go.
function atSalProblems(rec){
  const p=[],dim=atSalDays(rec.month);
  const wd=+rec.workingDays,ot=+rec.otDays;
  if(!(wd>=1&&wd<=dim))p.push('Working days must be between 1 and '+dim+'.');
  if(rec.basis==='pct'){
    const pc=rec.pct===''?NaN:+rec.pct;
    if(!(pc>=0&&pc<=100))p.push('Percentage must be between 0 and 100.');
  }else if(rec.basis==='timesheet'){
    const att=+rec.attendance;
    if(!(att>=0))p.push('Attendance cannot be negative.');
    else if(wd>=1&&att>wd)p.push('Attendance cannot exceed working days ('+wd+').');
  }
  if(!(ot>=0))p.push('Overtime cannot be negative.');
  return p;
}

function atMoney(v){return (+v||0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});}
function atMoney0(v){return Math.round(+v||0).toLocaleString('en-IN');}
// Indian numbering for the "In words" line on the payslip.
function atSalWords(n){
  n=Math.round(+n||0);if(n===0)return 'Zero Rupees Only';
  if(n<0)return 'Minus '+atSalWords(-n);
  const a=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen',
    'Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const b=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  const two=function(x){return x<20?a[x]:b[Math.floor(x/10)]+(x%10?' '+a[x%10]:'');};
  const three=function(x){return (x>=100?a[Math.floor(x/100)]+' Hundred'+(x%100?' ':''):'')+(x%100?two(x%100):'');};
  const parts=[];
  [[10000000,'Crore'],[100000,'Lakh'],[1000,'Thousand']].forEach(function(u){
    if(n>=u[0]){parts.push(two(Math.floor(n/u[0]))+' '+u[1]);n%=u[0];}
  });
  if(n)parts.push(three(n));
  return parts.join(' ')+' Rupees Only';
}

/* ── Opening the page ──────────────────────────────────────────────────── */
function openSalaryCalc(empId,mon,from){
  if(!empId)return;
  if(mon&&AT_MONTHS.indexOf(mon)>=0)atMonth=mon;
  scEmpId=empId;scFrom=from||'all-timesheet';scAttOpen=false;scMpOpen=false;
  atSalModal=null;atSalModalPaint();
  page='salary-calc';renderADTPage();
  window.scrollTo(0,0);
}
/* GET SALARY opens a month that still needs a payslip. The month asked for
   (the one on screen) if it has none; once it is paid, the month after the
   latest payslip, so HR lands on the next run instead of an approved month.
   A month counts as paid with a payslip on file or an approved record. Every
   month paid: the month asked for, read-only. */
function atSalMonthPaid(empId,mon){
  const r=atSalState[empId+'|'+mon];
  return atSalHasSlip(empId,mon)||!!(r&&r.status==='approved');
}
function atSalOpenMonth(empId,mon){
  if(AT_MONTHS.indexOf(mon)<0)mon=atSalMonth();
  if(!atSalMonthPaid(empId,mon))return mon;
  let last=-1;
  AT_MONTHS.forEach(function(m,i){if(atSalMonthPaid(empId,m))last=i;});
  return last>=0&&last<AT_MONTHS.length-1?AT_MONTHS[last+1]:mon;
}
function atGetSalary(empId,mon,from){openSalaryCalc(empId,atSalOpenMonth(empId,mon),from);}
// "Get Salary" on an employee's timesheet: that employee, the month on screen
// unless it is already paid.
function tsGetSalary(){
  if(!atViewedEmp||!atViewedEmp.empId)return;
  const mon=tsMonth.year===AT_YEAR?AT_MONTHS[tsMonth.month]:atMonth;
  atGetSalary(atViewedEmp.empId,mon,'timesheet');
}
const SC_BACK={'timesheet':'Back to Timesheet','all-timesheet':'Back to All Timesheet','payslips':'Back to Payslips','employees':'Back to Employees'};
function scBack(){
  if(scFrom==='timesheet'&&atViewedEmp){page='at-timesheet-view';}
  else if(scFrom==='employees'){
    // Back to the person's record, on the Salary Details tab the trip started from.
    psReturn=null;if(!psGoTo(scEmpId))page='employees';
  }
  else{atViewedEmp=null;tsSubTab='all';page='timesheet';if(scEmpId&&typeof atEmp==='function'&&atEmp(scEmpId)){atSelectedId=scEmpId;atTab=scFrom==='payslips'?'payslips':'salary';}}
  renderADTPage();
}
function scMonth(step){
  const i=AT_MONTHS.indexOf(atSalMonth())+step;
  if(i<0||i>=AT_MONTHS.length)return;
  atMonth=AT_MONTHS[i];scAttOpen=false;scMpOpen=false;renderADTPage();
}
/* MONTH PICKER. The month label opens the payroll year as a grid — the same
   picker as the timesheet's (ts-mp-*) — with each month marked by where it
   stands: a payslip, calculated, or nothing yet. A month that already has a
   payslip opens straight on it: the slip is what anyone picking a paid month
   has come to see. Closing the slip leaves the page on that month. */
let scMpOpen=false;
function scMpToggle(ev){if(ev)ev.stopPropagation();scMpOpen=!scMpOpen;renderADTPage();}
function scMpClose(){if(!scMpOpen)return;scMpOpen=false;renderADTPage();}
function scMonthPickerHTML(empId){
  const cur=atSalMonth();
  const cells=AT_MONTHS.map(function(m){
    const r=atSalRec(empId,m);
    const slip=r.status==='approved'&&atSalHasSlip(empId,m);
    const st=slip?'slip':{calculated:'calc',pending:'pend',rejected:'rej'}[r.status]||'';
    const tip=slip?'Payslip ready: opens the payslip':{calc:'Calculated, not yet submitted',pend:'Waiting for approval',rej:'Rejected: correct and submit again'}[st]||'Not calculated';
    return '<button type="button" class="ts-mp-month sc-mp-m'+(m===cur?' sel':'')+(st?' is-'+st:'')+'" title="'+tip+'"'
      +' onclick="scMpPick(\''+m+'\',event)">'+m+(st?'<i class="sc-mp-dot"></i>':'')+'</button>';
  }).join('');
  return '<div class="ts-mp-overlay" onclick="scMpClose()"></div>'
    +'<div class="ts-mp-panel sc-mp-panel" onclick="event.stopPropagation()">'
    +'<div class="ts-mp-head sc-mp-head"><span class="ts-mp-year">'+AT_YEAR+'</span><span class="sc-mp-sub">Payroll year</span></div>'
    +'<div class="ts-mp-grid">'+cells+'</div>'
    +'<div class="sc-mp-legend"><span class="is-slip"><i class="sc-mp-dot"></i>Payslip</span><span class="is-calc"><i class="sc-mp-dot"></i>Calculated</span>'
      +'<span class="is-pend"><i class="sc-mp-dot"></i>Pending</span><span class="is-rej"><i class="sc-mp-dot"></i>Rejected</span></div>'
    +'</div>';
}
function scMpPick(m,ev){
  if(ev)ev.stopPropagation();
  const empId=scEmpId;
  const r=atSalRec(empId,m);
  atMonth=m;scAttOpen=false;scMpOpen=false;
  renderADTPage();
  if(r.status==='approved'&&atSalHasSlip(empId,m))atSalViewSlip(empId,m);
}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&scMpOpen&&page==='salary-calc')scMpClose();});

/* ── Moves ─────────────────────────────────────────────────────────────── */
function atSalRepaint(){if(page==='salary-calc')renderADTPage();else isbTab('at',renderAtSidebar);}
// Typed inputs repaint the derived numbers in place rather than re-rendering,
// so the field being typed in keeps its focus and caret.
function atSalInput(field,el){
  const rec=atSalRec(atSalCur());if(atSalLocked(rec))return;
  rec[field]=el.value;
  atSalPaint();
}
function atSalAmt(key,el){
  const rec=atSalRec(atSalCur());if(atSalLocked(rec))return;
  rec.amt[key]=el.value.replace(/[^0-9.]/g,'');   // typed as 6,968 or 6968
  el.classList.add('is-edited');
  atSalPaint();
}
// Leaving an amount puts its separators back (6968 → 6,968).
function atSalAmtBlur(el){
  const v=el.value.replace(/[^0-9.]/g,'');
  if(v!=='')el.value=atMoney0(+v);
}
function atSalType(t){
  const rec=atSalRec(atSalCur());if(atSalLocked(rec)||rec.type===t)return;
  rec.type=t;delete rec.amt.enc;
  atSalRepaint();
}
function atSalBasis(b){
  const rec=atSalRec(atSalCur());if(atSalLocked(rec)||rec.basis===b)return;
  rec.basis=b;
  if(b==='pct'&&rec.pct==='')rec.pct='100';
  atSalRepaint();
}
// Refresh: back to what the timesheet says, dropping HR's attendance edits.
function atSalReset(){
  const rec=atSalRec(atSalCur());if(atSalLocked(rec))return;
  const pay=AT_PAY[rec.empId];
  rec.workingDays=atSalDays(rec.month);rec.basis='timesheet';rec.pct='';
  rec.attendance=Math.max(0,rec.workingDays-pay.leaves.unpaid);rec.otDays=0;
  atSalRepaint();
  showToast('Attendance reset','success','Back to the timesheet figures for '+rec.month+' '+AT_YEAR);
}
/* After Get Salary / Rollover the figures the click produced are brought into
   view. Nothing takes focus: the figures are for reading first. */
function atSalRevealDetails(){
  requestAnimationFrame(function(){
    const card=document.getElementById('atsal-details');if(!card)return;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const r=card.getBoundingClientRect();
    if(r.top<0||r.top>window.innerHeight*0.6)card.scrollIntoView({block:'start',behavior:reduce?'auto':'smooth'});
  });
}
// Get Salary: work the month out from attendance. Re-running it drops any
// amount HR overrode — that is the point of pressing it again.
function atSalGet(){
  const rec=atSalRec(atSalCur());if(atSalLocked(rec))return;
  const probs=atSalProblems(rec);
  if(probs.length){showToast('Cannot calculate salary','error',probs[0]);return;}
  // A rejected month stays Rejected until it is submitted again.
  rec.amt={};if(rec.status!=='rejected')rec.status='calculated';
  scAttOpen=false;
  const c=atSalCalc(rec.empId,rec);
  renderADTPage();atSalRevealDetails();
  showToast('Salary calculated','success','Net INR '+atMoney(c.net)+' for '+rec.month+' '+AT_YEAR);
}
// The month before the one in view, or null in January.
function atSalPrevMonth(mon){const i=AT_MONTHS.indexOf(mon);return i>0?AT_MONTHS[i-1]:null;}
function atSalCanRollover(empId,mon){
  const prev=atSalPrevMonth(mon);if(!prev)return false;
  const r=atSalState[empId+'|'+prev];
  return r?r.status==='approved':atSalHasSlip(empId,prev);
}
// Rollover: carry last month's approved inputs (basis, overtime, overrides,
// type) into this month, with attendance scaled to this month's length.
function atSalRollover(){
  const rec=atSalRec(atSalCur());if(atSalLocked(rec))return;
  const prev=atSalPrevMonth(rec.month);
  if(!atSalCanRollover(rec.empId,rec.month))return;
  const p=atSalRec(rec.empId,prev);
  const wd=atSalDays(rec.month);
  rec.workingDays=wd;rec.basis=p.basis||'timesheet';rec.pct=p.pct||'';
  rec.attendance=Math.min(wd,Math.round(wd*(+p.attendance/(+p.workingDays||1))));
  rec.otDays=p.otDays;rec.type=p.type;rec.amt=JSON.parse(JSON.stringify(p.amt||{}));
  rec.status='calculated';scAttOpen=false;
  renderADTPage();atSalRevealDetails();
  showToast('Rolled over from '+prev,'success','Last month’s approved figures applied to '+rec.month+' '+AT_YEAR);
}
/* Submit asks once, because it locks the figures, then sends the month to its
   approvers. Cancel leaves it as it was and editable. */
function atSalSubmit(){
  const rec=atSalRec(atSalCur());
  if(!atSalOpen(rec)||!atSalCanSubmit())return;
  const probs=atSalProblems(rec);
  if(probs.length){showToast('Cannot submit salary','error',probs[0]);return;}
  const c=atSalCalc(rec.empId,rec);
  if(c.net<0){showToast('Net salary is negative','error','Deductions exceed earnings — check the amounts before submitting.');return;}
  atSalModal={kind:'submit',empId:rec.empId,month:rec.month};atSalModalPaint();
}
function atSalConfirmSubmit(){
  const m=atSalModal;if(!m||m.kind!=='submit')return;
  const rec=atSalRec(m.empId,m.month);
  if(!atSalOpen(rec)||!atSalCanSubmit())return;
  delete rec.snap;
  rec.status='pending';scAttOpen=false;
  rec.submittedBy=currentRole;rec.submittedAt=atSalToday();
  rec.rejectedBy='';rec.rejectedAt='';rec.rejectNote='';
  const to=AT_SAL_APPROVE_ROLES;
  atSalNotify(rec,'Salary waiting for approval',to,to.join(' or '));   // also freezes the figures
  atSalModal=null;atSalModalPaint();renderADTPage();
  showToast('Submitted for approval','success',atSalEmp(rec.empId).name+' · '+rec.month+' '+AT_YEAR+' · '+to.join(' and ')+' notified');
}
// The approver's two answers, each confirmed in a popup.
function atSalAskDecide(ok){
  const rec=atSalRec(atSalCur());if(!atSalCanDecide(rec))return;
  atSalModal={kind:ok?'approve':'reject',empId:rec.empId,month:rec.month};atSalModalPaint();
  const t=document.getElementById('atsal-reject-note');if(t)t.focus();
}
// Rejecting needs a reason: it is what HR corrects the month from.
function atSalConfirmReject(){
  const m=atSalModal;if(!m||m.kind!=='reject')return;
  const rec=atSalRec(m.empId,m.month);if(!atSalCanDecide(rec))return;
  const t=document.getElementById('atsal-reject-note'),note=t?t.value.trim():'';
  if(!note){document.getElementById('atsal-reject-err').hidden=false;t.focus();return;}
  rec.status='rejected';delete rec.snap;
  rec.rejectedBy=currentRole;rec.rejectedAt=atSalToday();rec.rejectNote=note;
  atSalNotifyResult(rec,'Salary rejected, needs correction');
  atSalModal=null;atSalModalPaint();renderADTPage();
  showToast('Salary rejected','error','Sent back to '+rec.submittedBy+' to correct and submit again',{duration:5000});
}
function atSalAskReopen(){
  const rec=atSalRec(atSalCur());if(rec.status!=='approved')return;
  atSalModal={kind:'reopen',empId:rec.empId,month:rec.month};atSalModalPaint();
}
function atSalApprove(){
  const m=atSalModal;if(!m||m.kind!=='approve')return;
  const rec=atSalRec(m.empId,m.month);if(!atSalCanDecide(rec))return;
  rec.status='approved';scAttOpen=false;   // a paid month reads as a record: folded
  rec.approvedAt=atSalToday();
  rec.approvedBy=currentRole;
  const c=atSalCalc(m.empId,rec);   // the figures frozen at submission
  atSalNotifyResult(rec,'Salary approved, payslip published');
  // Published to the Payslips tab, newest first, replacing any older copy.
  const list=(atPayslipsData[m.empId]=(atPayslipsData[m.empId]||[]).filter(function(p){return p.month!==m.month+'-'+AT_YEAR;}));
  list.unshift({name:atSalSlipName(m.month),size:(170+Math.round(c.net/1000))+' KB',month:m.month+'-'+AT_YEAR,generated:true});
  list.sort(function(a,b){return AT_MONTHS.indexOf(b.month.slice(0,3))-AT_MONTHS.indexOf(a.month.slice(0,3));});
  atSalModal={kind:'slip',empId:m.empId,month:m.month,fresh:true};
  renderADTPage();atSalModalPaint();
  showToast('Payslip generated','success',atSalSlipName(m.month)+' published to Payslips');
}
function atSalReopen(){
  const m=atSalModal;if(!m)return;
  const rec=atSalRec(m.empId,m.month);
  rec.status='calculated';rec.approvedAt='';rec.approvedBy='';delete rec.snap;
  rec.submittedBy='';rec.submittedAt='';atSalNotifDrop(rec);   // it has to be submitted and approved again
  atPayslipsData[m.empId]=(atPayslipsData[m.empId]||[]).filter(function(p){return p.month!==m.month+'-'+AT_YEAR;});
  atSalModal=null;atSalModalPaint();renderADTPage();
  showToast('Salary reopened','success','Payslip for '+m.month+' '+AT_YEAR+' withdrawn');
}
function atSalViewSlip(empId,mon,year){
  atSalModal={kind:'slip',empId:empId||atSalCur(),month:mon||atSalMonth(),year:year||AT_YEAR};atSalModalPaint();
}
function atSalCloseModal(){atSalModal=null;atSalModalPaint();}

/* ── Live repaint of derived figures ───────────────────────────────────── */
function atSalPaint(){
  const tab=document.querySelector('.atsal');if(!tab)return;
  const rec=atSalRec(atSalCur());
  const probs=atSalProblems(rec);
  const err=tab.querySelector('.atsal-errors');
  if(err){err.innerHTML=probs.map(function(p){return '<div>'+p+'</div>';}).join('');err.hidden=!probs.length;}
  const set=function(id,v){const el=document.getElementById(id);if(el)el.textContent=v;};
  const c=atSalCalc(rec.empId,rec);
  // Attendance follows the basis when HR is not typing it.
  const attEl=document.getElementById('atsal-att');
  if(attEl&&rec.basis!=='timesheet'&&attEl!==document.activeElement){if(attEl.tagName==='INPUT')attEl.value=c.att;else attEl.textContent=atSalDays1(c.att);}
  const sub=document.getElementById('atsal-submit');
  if(sub){sub.disabled=!atSalOpen(rec)||!!probs.length||!atSalCanSubmit();}
  const get=document.getElementById('atsal-get');
  if(get){get.disabled=!!probs.length;if(atSalOpen(rec))get.hidden=!atSalAdjusted(rec);}
  if(!atSalOpen(rec))return;
  // The pro-rating every earning line states, and the summary strip.
  document.querySelectorAll('.atsal-ratio').forEach(function(el){el.textContent=atSalRatioText(c);});
  set('atsal-s-paid',atSalDays1(c.att)+' / '+c.wd);
  set('atsal-s-lop',atSalDays1(c.wd-c.att));
  set('atsal-s-gross','INR '+atMoney0(c.totalEarn));
  set('atsal-s-ded','INR '+atMoney0(c.totalDed));
  set('atsal-s-net','INR '+atMoney0(c.net));
  set('atsal-bar-net','INR '+atMoney(c.net));
  const lop=document.getElementById('atsal-s-lop');
  if(lop)lop.closest('.atsal-sum-cell').classList.toggle('is-flag',c.wd-c.att>0);
  c.earnings.concat(c.deductions).forEach(function(r){
    const el=document.getElementById('atsal-v-'+r.key);
    const v=r.earned!=null?r.earned:r.amount;
    if(!el||el===document.activeElement)return;
    if(el.tagName==='INPUT')el.value=atMoney0(v);else el.textContent=atMoney0(v);
  });
  set('atsal-t-earn',atMoney(c.totalEarn));
  set('atsal-t-ded',atMoney(c.totalDed));
  set('atsal-t-net',atMoney(c.net));
  set('atsal-words',atSalWords(c.net));
}

/* ── Building blocks (the page uses all three) ─────────────────────────── */
const AT_REFRESH_ICO='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>';
function atSalFact(label,val,id){
  return '<div class="atsal-fact"><span>'+label+'</span><b'+(id?' id="'+id+'"':'')+'>'+val+'</b></div>';
}
// Days read as 29, or 15.5 — never 29.0.
function atSalDays1(n){n=Math.round((+n||0)*10)/10;return String(n);}
function atSalRatioText(c){return 'Pro-rated '+atSalDays1(c.att)+' of '+c.wd+' days';}

/* ATTENDANCE (2026-12-09). READ FIRST, EDIT ON DEMAND. A payslip-style
   ledger: two lists that each add up to the line under their rule.
     Pay days        Working days, Worked, WFH, Paid leave, Unpaid (LOP)
                     ─ Payable days   (= attendance, what pay is pro-rated on)
     Time & leave    Overtime, Hours filed, Leave this month / this year
                     ─ Leave balance
   Worked is what is left of payable days after WFH and paid leave, so the
   pay-days list always adds up. Attendance Basis and Salary Type are
   settings, not figures: small pills in the header beside Edit. A zero is
   light; unpaid days cost pay, so above zero they are the one thing in colour.
   The form appears only when HR presses Edit, and holds only what can be
   changed (basis, salary type, the days); Done folds it back. An approved
   month has no Edit — Reopen in the action bar is the way back in. */
let scAttOpen=false;   // the attendance editor, opened with Edit
function scAttToggle(on){
  const rec=atSalRec(atSalCur());
  if(!on){const p=atSalProblems(rec);if(p.length){showToast('Check attendance','error',p[0]);return;}}
  scAttOpen=!!on&&!atSalLocked(rec);
  renderADTPage();
}
function scAttSummaryHTML(pay,rec,c){
  const L=pay.leaves,left=Math.max(0,L.yearly-L.takenYear);
  const lop=c.wd-c.att,ot=+c.otDays||0;
  const basis=(AT_BASIS.find(function(b){return b[0]===rec.basis;})||[0,''])[1]+(rec.basis==='pct'?' ('+attrSafe(rec.pct)+'%)':'');
  const days=function(n){return +n===1?'day':'days';};
  const wfh=Math.min(+L.wfh||0,c.att),paidLv=Math.min(+L.paid||0,c.att-wfh);
  const worked=Math.max(0,c.att-wfh-paidLv);
  // One ledger line. o.cost: takes pay away, in colour above zero; o.total: the line under the rule.
  const row=function(k,v,n,o){
    o=o||{};
    const cls=o.total?' is-total':(+n?(o.cost?' is-flag':''):' is-zero');
    return '<div class="sc-led-row'+cls+'"'+(o.tip?' title="'+o.tip+'"':'')+'><span>'+k+'</span><b>'+v+'</b></div>';
  };
  const pill=function(k,v){return '<span class="sc-att-pill">'+k+': <b>'+v+'</b></span>';};
  return '<section class="atsal-card sc-att-sum">'
    +'<div class="sc-att-hd"><span class="lp-sb-section-title">Attendance · '+rec.month+' '+AT_YEAR+'</span>'
      +pill('Basis',basis)+pill('Type',rec.type)
      +(atSalLocked(rec)?'':'<button class="btn-outline btn-sm" onclick="scAttToggle(true)">Edit</button>')+'</div>'
    +'<div class="sc-led">'
      +'<div class="sc-led-col"><div class="sc-led-hd">Pay Days</div><div class="sc-led-rows">'
        +row('Working days',c.wd,c.wd)
        +row('Worked',atSalDays1(worked),worked)
        +row('Work from home',atSalDays1(wfh),wfh)
        +row('Paid leave',atSalDays1(paidLv),paidLv)
        +row('Unpaid days (LOP)',(lop?'− ':'')+atSalDays1(lop),lop,{cost:1,tip:'Working days not paid this month'})
        +'</div>'+row('Payable days',atSalDays1(c.att)+' <small>of '+c.wd+'</small>',c.att,{total:1,tip:'The days this month’s pay is pro-rated on'})
      +'</div>'
      +'<div class="sc-led-col"><div class="sc-led-hd">Time &amp; Leave</div><div class="sc-led-rows">'
        +row('Overtime',atSalDays1(ot)+' '+days(ot),ot)
        +row('Hours filed',pay.filledHours+' of '+atSalDays1(c.wd*AT_HOURS_PER_DAY)+' h',pay.filledHours,{tip:'Hours filed on the timesheet'})
        +row('Leave taken this month',L.thisMonth+' '+days(L.thisMonth),L.thisMonth)
        +row('Leave taken this year',L.takenYear+' '+days(L.takenYear),L.takenYear)
        +'</div>'+row('Leave balance',left+' <small>of '+L.yearly+' days</small>',left,{total:1,tip:'Left of the yearly allowance'})
      +'</div>'
    +'</div>'
    +'</section>';
}
/* The editor: only what HR can change. Attendance (Days) shows only when the
   basis lets HR type it; Percentage puts its % in that slot instead. */
function atSalAttCardHTML(emp,pay,rec,c,probs){
  const L=pay.leaves,left=Math.max(0,L.yearly-L.takenYear);
  const field=function(id,label,key,val,max){
    return '<div class="ep-form-group"><label class="ep-form-label" for="'+id+'">'+label+'</label>'
      +'<input class="ep-form-input" id="'+id+'" type="number" min="0"'+(max?' max="'+max+'"':'')+' step="0.5" value="'+val+'" oninput="atSalInput(\''+key+'\',this)"></div>';
  };
  const seg=function(opts,cur,fn){
    return '<div class="segmented is-compact">'+opts.map(function(o){
      return '<button type="button" class="seg-btn'+(cur===o[0]?' active':'')+'" onclick="'+fn+'(\''+o[0]+'\')">'+o[1]+'</button>';
    }).join('')+'</div>';
  };
  // Percentage: the days it works out to sit inside the box (painted live).
  const pctField='<div class="ep-form-group"><label class="ep-form-label" for="atsal-pct">Attendance (%)</label><div class="sc-pct">'
    +'<input class="ep-form-input" id="atsal-pct" type="number" min="0" max="100" step="1" value="'+attrSafe(rec.pct)+'" oninput="atSalInput(\'pct\',this)">'
    +'<span class="sc-pct-days">% · <span id="atsal-att">'+atSalDays1(c.att)+'</span> days</span></div></div>';
  return '<section class="atsal-card sc-att">'
    +'<div class="atsal-card-hd"><span class="lp-sb-section-title">Edit Attendance · '+rec.month+' '+AT_YEAR+'</span>'
    +'<div class="sc-card-acts">'
      +'<button class="at-sb-icon-btn" title="Reset to the timesheet figures" onclick="atSalReset()">'+AT_REFRESH_ICO+'</button>'
      +'<button class="btn-outline btn-sm" onclick="scAttToggle(false)">Done</button>'
    +'</div></div>'
    +'<div class="sc-opts">'
      +'<div class="sc-opt"><span class="ep-form-label">Attendance Basis</span>'
        +seg(AT_BASIS,rec.basis,'atSalBasis')
        +'<span class="atsal-hint">'+({timesheet:'Days present as filed on the timesheet. Correct them below if needed.',
          full:'Every working day counts as present.',pct:'Attendance is this percentage of working days, to the nearest half day.'})[rec.basis]+'</span></div>'
      +'<div class="sc-opt"><span class="ep-form-label">Salary Type</span>'
        +seg([['Salary','Salary'],['Settlement','Settlement']],rec.type,'atSalType')
        +'<span class="atsal-hint">'+(rec.type==='Settlement'?'Adds encashment of '+left+' remaining leave days.':'A regular monthly salary.')+'</span></div>'
    +'</div>'
    +'<div class="atsal-inputs">'
      +(rec.basis==='pct'?pctField:rec.basis==='timesheet'?field('atsal-att','Attendance (Days)','attendance',rec.attendance,rec.workingDays):'')
      +field('atsal-wd','Working Days','workingDays',rec.workingDays,atSalDays(rec.month))
      +field('atsal-ot','Overtime (Days)','otDays',rec.otDays)
    +'</div>'
    +'<div class="atsal-errors"'+(probs.length?'':' hidden')+'>'+probs.map(function(p){return '<div>'+p+'</div>';}).join('')+'</div>'
    +'</section>';
}
// The same button wherever the salary page offers it.
function scEditPayBtn(empId){return '<button class="btn-outline btn-sm" onclick="psOpenFromSalary(\''+empId+'\')">Edit Pay Structure</button>';}
/* Before Get Salary: the structure it will calculate from, on the attendance
   card's grid, with Rollover offered here only when last month was approved. */
function scStructLineHTML(emp,pay,rec){
  const pv=atPayPreview(pay);
  const prev=atSalCanRollover(emp.empId,rec.month)?atSalPrevMonth(rec.month):null;
  const set=function(k,v){return '<div class="sc-set"><span>'+k+'</span><b>'+v+'</b></div>';};
  return '<section class="atsal-card sc-struct">'
    +'<div class="atsal-card-hd"><span class="lp-sb-section-title">Pay Structure</span>'
    +'<div class="sc-card-acts">'
      +(prev?'<button class="btn-outline btn-sm" onclick="atSalRollover()" title="Carry '+prev+'’s approved figures into '+rec.month+'">Rollover from '+prev+'</button>':'')
      +scEditPayBtn(emp.empId)
    +'</div></div>'
    +'<div class="sc-kvs">'
      +set('Basic Salary','INR '+atMoney0(pay.basic))
      +set('Payheads',psLineCount(pay))
      +set('Full-Month Gross','INR '+atMoney0(pv.totalEarn))
    +'</div></section>';
}

/* SALARY DETAILS. Earnings and deductions used to sit side by side, each a
   table with its own input column; below ~1200px the two could not both fit
   and the deductions table slid over the earnings. Payslips and payroll tools
   (Zoho, Keka, the legacy PDF here) list them ONE UNDER THE OTHER, with a
   full-month ("Actual") column next to this month ("Earned") so the
   pro-rating is visible rather than implied. So this is one ledger:
     summary strip   paid days · LOP days · gross earned · deductions · net
     Earnings        component (+ how it is worked out) · full month · this month
     Deductions      component (+ rule)                 ·      —     · this month
     Net salary      in figures and in words
   Three columns, the reason for each number on the line under its name. */
function atSalSumHTML(c){
  const lop=c.wd-c.att;
  const cell=function(label,val,id,cls){
    return '<div class="atsal-sum-cell'+(cls?' '+cls:'')+'"><span>'+label+'</span><b id="'+id+'">'+val+'</b></div>';
  };
  return '<div class="atsal-sum">'
    +cell('Paid Days',atSalDays1(c.att)+' / '+c.wd,'atsal-s-paid')
    +cell('LOP Days',atSalDays1(lop),'atsal-s-lop',lop>0?'is-flag':'')
    +cell('Gross Earned','INR '+atMoney0(c.totalEarn),'atsal-s-gross')
    +cell('Deductions','INR '+atMoney0(c.totalDed),'atsal-s-ded')
    +'</div>';
}
function atSalDetailsCardHTML(emp,pay,rec,c){
  const locked=atSalLocked(rec),dis=locked?' disabled':'';
  const link=locked?'':scEditPayBtn(emp.empId);
  const ratio='<span class="atsal-ratio">'+atSalRatioText(c)+'</span>';
  const how=function(r,side){
    if(r.key==='ot')return c.otDays?atSalDays1(c.otDays)+' overtime day'+(c.otDays===1?'':'s')+' at the daily gross rate':'No overtime this month';
    if(r.key==='enc')return 'Encashment of '+r.note;
    const bits=[];
    if(r.rule)bits.push('<span class="atsal-rule">'+r.rule+'</span>');
    else if(r.key!=='basic')bits.push('<span>Fixed amount</span>');
    if(side==='e')bits.push(ratio);
    return bits.join('');   // separators are CSS (.atsal-l-how > * + *::before), so a wrap never strands one
  };
  const row=function(r,side){
    const v=r.earned!=null?r.earned:r.amount;
    const edited=rec.amt[r.key]!=null&&rec.amt[r.key]!=='';
    const cell=r.fixed||locked
      ?'<span class="atsal-amt-ro" id="atsal-v-'+r.key+'">'+atMoney0(v)+'</span>'
      :'<input class="atsal-amt'+(edited?' is-edited':'')+'" id="atsal-v-'+r.key+'" type="text" inputmode="decimal" value="'+atMoney0(v)+'" onblur="atSalAmtBlur(this)"'
        +' oninput="atSalAmt(\''+r.key+'\',this)"'+' aria-label="'+attrSafe(r.name)+' this month"'
        +' title="'+(edited?'Adjusted for this month. Recalculate clears it.':'Edit for this month only')+'">';
    // The how sits in its own column on wide screens (the gap between name and
    // figures was empty) and under the name on narrow ones; CSS shows one.
    const h=how(r,side);
    return '<tr><td><div class="atsal-l-name">'+r.name+'</div><div class="atsal-l-how atsal-l-how--under">'+h+'</div></td>'
      +'<td class="atsal-l-calc"><div class="atsal-l-how">'+h+'</div></td>'
      +'<td class="atsal-num atsal-l-full">'+(side==='e'&&r.actual?atMoney0(r.actual):'<span class="atsal-l-dash">—</span>')+'</td>'
      +'<td class="atsal-num">'+cell+'</td></tr>';
  };
  const sec=function(title,n,sign){
    return '<tr class="atsal-l-sec"><td colspan="4"><span class="atsal-l-sign" aria-hidden="true">'+sign+'</span>'+title+' <span class="atsal-l-count">'+n+'</span></td></tr>';
  };
  const earnRows=c.earnings.map(function(e){return row(e,'e');}).join('');
  const dedRows=c.deductions.length?c.deductions.map(function(d){return row(d,'d');}).join('')
    :'<tr><td colspan="4" class="atsal-l-none">No deductions in this structure</td></tr>';
  return '<section class="atsal-card" id="atsal-details"><div class="atsal-card-hd"><span class="lp-sb-section-title">Salary Details</span>'+link+'</div>'
    // No summary row here: paid days and LOP are on the attendance line above, gross and
    // deductions are the ledger totals, and net is in the bar below and the action bar.
    +(c.skipped.length?'<div class="atsal-skip">Skipped — inactive on Payheads: '+c.skipped.join(', ')+'</div>':'')
    +(locked?'':'<p class="atsal-hint atsal-l-hint">Amounts in a box can be edited. Changes apply to this month only.</p>')
    +'<div class="atsal-ledger-wrap"><table class="atsal-ledger'+(locked?'':' is-editable')+'">'
      +'<colgroup><col class="atsal-l-colname"><col class="atsal-l-colcalc"><col class="atsal-l-colfull"><col class="atsal-l-colcur"></colgroup>'
      +'<thead><tr><th>Component</th><th class="atsal-l-calc">Calculation</th><th class="atsal-num">Full Month</th><th class="atsal-num">This Month</th></tr></thead>'
      +'<tbody>'+sec('Earnings',c.earnings.length,'+')+earnRows
        +'<tr class="atsal-l-total"><td>Total Earnings</td><td class="atsal-l-calc"></td><td class="atsal-num">'+atMoney(c.grossActual)+'</td><td class="atsal-num" id="atsal-t-earn">'+atMoney(c.totalEarn)+'</td></tr>'
        +sec('Deductions',c.deductions.length,'−')+dedRows
        +'<tr class="atsal-l-total"><td>Total Deductions</td><td class="atsal-l-calc"></td><td></td><td class="atsal-num" id="atsal-t-ded">'+atMoney(c.totalDed)+'</td></tr>'
      +'</tbody></table></div>'
    +'<div class="atsal-net"><div><span>Net Salary</span><small id="atsal-words">'+atSalWords(c.net)+'</small></div>'
      +'<b>INR <span id="atsal-t-net">'+atMoney(c.net)+'</span></b></div>'
    +'</section>';
}
// Has HR typed over any amount this month? Only then is Recalculate useful:
// attendance edits already repaint the figures live.
function atSalAdjusted(rec){
  return Object.keys(rec.amt||{}).some(function(k){return rec.amt[k]!=null&&rec.amt[k]!=='';});
}
/* Actions: ONE next step per state, and a secondary button only while it has
   work to do. Draft → Get Salary (Rollover is a link on the structure line).
   Calculated / Rejected → Submit for Approval, plus Recalculate only once an
   amount has been adjusted. Pending → Approve or Reject, for an approver only;
   for everyone else the note says who has it. Approved → View Payslip, Reopen. */
function atSalFootHTML(emp,rec,probs){
  if(rec.status==='pending')return atSalCanDecide(rec)?'<div class="atsal-foot-r">'
    +'<button class="btn-outline" onclick="atSalAskDecide(false)">Reject</button>'
    +'<button class="btn-primary" onclick="atSalAskDecide(true)">Approve</button></div>':'';
  if(rec.status==='approved')return '<div class="atsal-foot-r">'
    +'<button class="btn-outline" onclick="atSalAskReopen()" title="Withdraw the payslip and make this month editable again">Reopen</button>'
    +'<button class="btn-primary" onclick="atSalViewSlip()">View Payslip</button></div>';
  if(rec.status==='draft')return '<div class="atsal-foot-r"><button class="btn-primary" id="atsal-get" onclick="atSalGet()"'+(probs.length?' disabled':'')+'>Get Salary</button></div>';
  return '<div class="atsal-foot-r">'
    +'<button class="btn-outline" id="atsal-get" onclick="atSalGet()" title="Clear the adjusted amounts and work the month out again"'+(probs.length?' disabled':'')+(atSalAdjusted(rec)?'':' hidden')+'>Recalculate</button>'
    +'<button class="btn-primary" id="atsal-submit" onclick="atSalSubmit()"'+(probs.length?' disabled title="Fix the attendance figures first"'
      :atSalCanSubmit()?'':' disabled title="Only '+AT_SAL_SUBMIT_ROLES.join(' or ')+' can submit a salary"')+'>Submit for Approval</button>'
    +'</div>';
}
function atSalNextText(rec){
  return rec.status==='approved'
    ?'Approved'+(rec.approvedBy?' by '+rec.approvedBy:'')+(rec.approvedAt&&rec.approvedAt!=='On file'?' on '+rec.approvedAt:'')+'. Payslip published.'
    :rec.status==='pending'?'Submitted by '+rec.submittedBy+' on '+rec.submittedAt+'. '
      +(atSalCanDecide(rec)?'Review the figures, then approve or reject.':'Waiting for '+AT_SAL_APPROVE_ROLES.join(' or ')+' to approve.')
    :rec.status==='rejected'?'Rejected by '+rec.rejectedBy+'. Correct it, then submit again.'
    :rec.status==='calculated'?(atSalCanSubmit()?'Figures ready. Review them, then submit for approval.'
      :'Figures ready. '+AT_SAL_SUBMIT_ROLES.join(' or ')+' submits them for approval.')
    :'Not worked out yet. Check attendance, then Get Salary.';
}

/* ── The All Timesheet panel's Salary tab: a summary and a door ─────────── */
function atSalTabHTML(emp){
  const pay=AT_PAY[emp.empId];
  if(!pay)return '<div class="atsal-empty"><b>No pay structure is set up for '+emp.name+'.</b>'
    +'<span>Set one up on the employee’s record (Employees → Salary Details) before running salary.</span>'
    +'<button class="btn-primary" onclick="psSetUp(\''+emp.empId+'\')">Set Up Pay Structure</button></div>';
  const rec=atSalRec(emp.empId);
  const c=atSalCalc(emp.empId,rec);
  const strip='<div class="atsal-strip">'
    +'<div><div class="atsal-strip-title">Salary for '+rec.month+' '+AT_YEAR+'</div>'
    +'<div class="atsal-strip-sub">'+atSalNextText(rec)+'</div></div>'
    +'<span class="lp-status-badge tone-'+atSalTone(rec)+'">'+atSalStatusLabel(rec)+'</span></div>';
  const facts=rec.status==='draft'
    ?'<div class="atsal-facts">'+atSalFact('Attendance',c.att+' of '+c.wd+' days')
      +atSalFact('Monthly Gross','INR '+atMoney0(c.grossActual))+atSalFact('Unpaid Leaves',pay.leaves.unpaid)+'</div>'
    :'<div class="atsal-facts atsal-facts--4">'+atSalFact('Attendance',c.att+' of '+c.wd+' days')
      +atSalFact('Total Earnings','INR '+atMoney(c.totalEarn))+atSalFact('Deductions','INR '+atMoney(c.totalDed))
      +atSalFact('Net Salary','INR '+atMoney(c.net))+'</div>';
  const btns='<div class="atsal-tab-btns">'
    +(rec.status==='approved'?'<button class="btn-outline" onclick="atSalViewSlip()">View Payslip</button>':'')
    +'<button class="btn-primary" onclick="openSalaryCalc(\''+emp.empId+'\',\''+rec.month+'\',\'all-timesheet\')">'
      +(rec.status==='draft'?'Get Salary':'Open Salary Calculation')+'</button></div>';
  return '<div class="atsal">'+strip+facts+btns+'</div>';
}

/* ── The Salary Calculation page ───────────────────────────────────────── */
const SC_STEPS=['Attendance','Calculated','Submitted','Approved'];
function scStepsHTML(rec){
  const done={approved:4,pending:3,calculated:2,rejected:2}[rec.status]||0;
  const tick='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>';
  return '<ol class="sc-steps">'+SC_STEPS.map(function(s,i){
    const st=i<done?'is-done':i===done?'is-current':'';
    return '<li class="'+st+'"><span class="sc-step-dot">'+(i<done?tick:(i+1))+'</span><span>'+s+'</span></li>';
  }).join('')+'</ol>';
}
function scInitials(name){return String(name||'').split(/\s+/).filter(Boolean).slice(0,2).map(function(w){return w[0];}).join('').toUpperCase();}
function buildSalaryCalcHTML(){
  const emp=atSalEmp(scEmpId);
  const mon=atSalMonth();
  const i=AT_MONTHS.indexOf(mon);
  const chevL='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"/></svg>';
  const chevR='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>';
  const back='<div class="ts-back-bar"><button class="ep-back" onclick="scBack()"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg> '+(SC_BACK[scFrom]||'Back')+'</button></div>';
  if(!emp)return '<div class="sc-page">'+back+'<div class="atsal-empty">Pick an employee from All Timesheet or Employees to calculate a salary.</div></div>';
  const pay=AT_PAY[emp.empId],ident=atSalIdent(emp.empId);
  const rec=pay?atSalRec(emp.empId):null;
  const monthNav='<div class="sc-month-wrap"><div class="sc-month" role="group" aria-label="Salary month">'
    +'<button class="sc-month-btn" onclick="scMonth(-1)"'+(i<=0?' disabled':'')+' title="Previous month">'+chevL+'</button>'
    +'<button type="button" class="sc-month-lbl" onclick="scMpToggle(event)" aria-haspopup="true" aria-expanded="'+scMpOpen+'" title="Pick a month">'+mon+' '+AT_YEAR+'</button>'
    +'<button class="sc-month-btn" onclick="scMonth(1)"'+(i>=11?' disabled':'')+' title="Next month">'+chevR+'</button></div>'
    +(scMpOpen&&pay?scMonthPickerHTML(emp.empId):'')+'</div>';
  const head=function(steps){return '<div class="sc-head">'
    +'<div class="sc-who"><div class="ts-user-av">'+scInitials(emp.name)+'</div>'
      +'<div><div class="sc-name">'+emp.name+'</div>'
      +'<div class="sc-meta">'+[emp.empId,ident.designation,ident.dept,ident.location].filter(Boolean).join('<span class="sb-dot">•</span>')+'</div></div></div>'
    +(steps||'')
    +'<div class="sc-head-r">'+monthNav+'</div>'
    +'</div>';};
  if(!pay){
    return '<div class="sc-page">'+back+head()
      +'<div class="atsal-empty atsal-empty--tall"><b>No pay structure is set up for '+emp.name+'.</b>'
      +'<span>Salary is worked out from the pay structure on the employee’s record.</span>'
      +'<button class="btn-primary" onclick="psSetUp(\''+emp.empId+'\')">Set Up Pay Structure</button></div></div>';
  }
  const c=atSalCalc(emp.empId,rec);
  const probs=atSalProblems(rec);
  // The approver's reason in full, above the figures it is about.
  const sentBack=rec.status==='rejected'
    ?'<div class="sc-reject"><b>Rejected by '+rec.rejectedBy+' on '+rec.rejectedAt+'</b><span>'+sbEsc(rec.rejectNote)+'</span></div>':'';
  return '<div class="sc-page atsal">'+back+head(scStepsHTML(rec))+sentBack
    +(scAttOpen&&!atSalLocked(rec)?atSalAttCardHTML(emp,pay,rec,c,probs):scAttSummaryHTML(pay,rec,c))
    +(rec.status==='draft'?scStructLineHTML(emp,pay,rec):atSalDetailsCardHTML(emp,pay,rec,c))
    +'<div class="sc-bar"><div class="sc-bar-l">'+(rec.status==='draft'?'':'<div class="sc-bar-net"><span>Net Pay</span><b id="atsal-bar-net">INR '+atMoney(c.net)+'</b></div>')
      +'<span class="sc-bar-note" title="'+attrSafe(atSalNextText(rec))+'">'+atSalNextText(rec)+'</span>'
    +'</div><div class="atsal-foot">'+atSalFootHTML(emp,rec,probs)+'</div></div>'
    +'</div>';
}
Object.assign(supportPageMeta,{'salary-calc':{title:'Salary Calculation',context:'Payroll',filters:[],columns:[],rows:[]}});

/* ── The payslip document ──────────────────────────────────────────────── */
const AT_COMPANY={
  name:'Open Dhi Private Limited',
  formerly:'(Formerly known as NEWFORCE GLOBAL SERVICES INDIA PRIVATE LIMITED)',
  address:'REG ADD: WEWORK VASWANI CHAMBERS, 2ND FLOOR, 264-265, DR ANNIE BESANT RD, MUNICIPAL COLONY, WORLI SHIVAJI NAGAR, WORLI, MUMBAI, MAHARASHTRA 400030'
};
function atPayslipHTML(empId,mon,year){
  year=year||AT_YEAR;
  const emp=atSalEmp(empId),pay=AT_PAY[empId],ident=atSalIdent(empId);
  if(!emp||!pay)return '<div class="atsal-empty">No pay structure on file for this employee.</div>';
  const rec=atSalRec(empId,mon);
  const c=atSalCalc(empId,rec);
  const kv=function(k,v){return '<div class="psl-kv"><span>'+k+'</span><b>'+v+'</b></div>';};
  const earn=c.earnings.filter(function(e){return e.earned||e.actual;});
  const ded=c.deductions;
  const rows=Math.max(earn.length,ded.length);
  let body='';
  for(let i=0;i<rows;i++){
    const e=earn[i],d=ded[i];
    body+='<tr>'
      +'<td>'+(e?e.name.toUpperCase():'')+'</td><td class="psl-num">'+(e?atMoney(e.actual):'')+'</td><td class="psl-num psl-sep">'+(e?atMoney(e.earned):'')+'</td>'
      +'<td>'+(d?d.name.toUpperCase():'')+'</td><td class="psl-num">'+(d?atMoney(d.amount):'')+'</td></tr>';
  }
  return '<div class="psl">'
    +'<div class="psl-head"><img src="assets/Opendhilogo.png" alt="OpenDhi" class="psl-logo">'
      +'<div class="psl-co"><b>'+AT_COMPANY.name+'</b><span>'+AT_COMPANY.formerly+'</span></div></div>'
    +'<div class="psl-addr">'+AT_COMPANY.address+'</div>'
    +'<div class="psl-title">Payslip for the month of <b>'+mon.toUpperCase()+' '+year+'</b></div>'
    +'<div class="psl-info">'
      +'<div>'+kv('Staff ID',emp.empId)+kv('Employee’s Name',emp.name)+kv('Department',ident.dept||'—')+kv('Designation',ident.designation||'—')+kv('Location',ident.location||'—')+'</div>'
      +'<div>'+kv('Date of Joining',ident.doj||'—')+kv('Month Gross Salary',atMoney0(c.grossActual))+kv('PAN Card',pay.pan)+kv('Bank Account No.',pay.bank)+'</div>'
      +'<div>'+kv('Actual Days',c.att)+kv('Working Days (Month)',c.wd)+kv('Salary Type',rec.type)+'</div>'
    +'</div>'
    +'<table class="psl-table"><thead><tr><th>Earning</th><th class="psl-num">Actual</th><th class="psl-num psl-sep">Earned</th><th>Deduction</th><th class="psl-num">Amount</th></tr></thead>'
      +'<tbody>'+body+'</tbody>'
      +'<tfoot><tr><td>Gross Earning</td><td class="psl-num">'+atMoney(c.grossActual)+'</td><td class="psl-num psl-sep">'+atMoney(c.totalEarn)+'</td>'
      +'<td>Gross Deductions</td><td class="psl-num">'+atMoney(c.totalDed)+'</td></tr></tfoot></table>'
    +'<div class="psl-net"><div>Net Salary : <b>INR '+atMoney(c.net)+'</b></div><div>In Words : '+atSalWords(c.net)+'</div></div>'
    +'<div class="psl-foot">This is a system-generated payslip and does not require a signature.</div>'
    +'</div>';
}

/* ── Modals: submit, approve, reject, reopen, payslip preview ──────────────────────────── */
function atSalModalPaint(){
  let host=document.getElementById('atsal-modal');
  if(!atSalModal){if(host)host.remove();return;}
  if(!host){host=document.createElement('div');host.id='atsal-modal';document.body.appendChild(host);}
  const m=atSalModal,emp=atSalEmp(m.empId),yr=m.year||AT_YEAR;
  const x='<button class="ct-modal-close" onclick="atSalCloseModal()" title="Close"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>';
  let inner;
  if(m.kind==='slip'){
    inner='<div class="ct-modal ct-modal--form atsal-slip-modal" onclick="event.stopPropagation()">'
      +'<div class="ct-modal-hdr"><span class="ct-modal-title">Payslip — '+emp.name+' · '+m.month+' '+yr
        +' <span class="lp-status-badge tone-ok">'+(m.fresh?'Generated':'Approved')+'</span></span>'+x+'</div>'
      +'<div class="atsal-slip-scroll" id="atsal-slip-doc">'+atPayslipHTML(m.empId,m.month,yr)+'</div>'
      +'<div class="ct-modal-foot"><span class="atsal-hint">Download opens the print dialog — choose “Save as PDF”.</span>'
        +'<div class="ct-modal-btns"><button class="btn-outline" onclick="atSalCloseModal()">Close</button>'
        +'<button class="btn-primary" onclick="atSalDownload()">Download PDF</button></div></div>'
      +'</div>';
  }else{
    const rec=atSalRec(m.empId,m.month),c=atSalCalc(m.empId,rec);
    const when=m.month+' '+AT_YEAR;
    const K={
      submit:{title:'Submit for approval',btn:'Submit',call:'atSalConfirmSubmit()',
        sub:'This locks '+emp.name+'’s '+when+' figures and sends them to '
          +AT_SAL_APPROVE_ROLES.join(' or ')+' for approval.'},
      approve:{title:'Approve salary',btn:'Approve &amp; Generate',call:'atSalApprove()',
        sub:'This approves '+emp.name+'’s '+when+' salary and publishes the payslip to their Payslips tab.'},
      reject:{title:'Reject salary',btn:'Reject',call:'atSalConfirmReject()',
        sub:'This sends '+emp.name+'’s '+when+' salary back to '+rec.submittedBy+' to correct and submit again.'},
      reopen:{title:'Reopen salary',btn:'Reopen',call:'atSalReopen()',
        sub:'This withdraws the '+when+' payslip for '+emp.name+' and makes the figures editable again.'}
    }[m.kind];
    inner='<div class="ct-modal" onclick="event.stopPropagation()">'
      +'<div class="ct-modal-hdr"><span class="ct-modal-title">'+K.title+'</span>'+x+'</div>'
      +'<p class="ct-modal-sub">'+K.sub+'</p>'
      +'<div class="ct-modal-grid">'
        +'<div class="ct-modal-field"><div class="ct-modal-flabel">Total Earnings</div><div class="ct-modal-fval">INR '+atMoney(c.totalEarn)+'</div></div>'
        +'<div class="ct-modal-field"><div class="ct-modal-flabel">Total Deductions</div><div class="ct-modal-fval">INR '+atMoney(c.totalDed)+'</div></div>'
        +'<div class="ct-modal-field"><div class="ct-modal-flabel">Attendance</div><div class="ct-modal-fval">'+c.att+' of '+c.wd+' days</div></div>'
        +'<div class="ct-modal-field"><div class="ct-modal-flabel">Net Salary</div><div class="ct-modal-fval">INR '+atMoney(c.net)+'</div></div>'
      +'</div>'
      +(m.kind==='reject'?'<div><label class="ep-form-label" for="atsal-reject-note">Comment <span class="req">*</span></label>'
        +'<textarea class="lp-logs-form-textarea" id="atsal-reject-note" maxlength="255" placeholder="What needs to be corrected?" oninput="document.getElementById(\'atsal-reject-err\').hidden=true"></textarea>'
        +'<div class="tsb-err" id="atsal-reject-err" hidden>Add a comment saying what needs to be corrected.</div></div>':'')
      +'<div class="ct-modal-foot"><div class="ct-modal-btns"><button class="btn-outline" onclick="atSalCloseModal()">Cancel</button>'
        +'<button class="btn-primary" onclick="'+K.call+'">'+K.btn+'</button></div></div>'
      +'</div>';
  }
  host.innerHTML='<div class="ct-modal-overlay" onclick="atSalCloseModal()">'+inner+'</div>';
}
/* Download = print just the payslip. The page prints with everything but
   #psl-print-root hidden (css/at-salary.css @media print), and the document
   title becomes the file name Chrome suggests for "Save as PDF". */
function atSalDownload(){
  const m=atSalModal;if(!m||m.kind!=='slip')return;
  const emp=atSalEmp(m.empId),yr=m.year||AT_YEAR;
  let root=document.getElementById('psl-print-root');
  if(!root){root=document.createElement('div');root.id='psl-print-root';document.body.appendChild(root);}
  root.innerHTML=atPayslipHTML(m.empId,m.month,yr);
  const title=document.title;
  document.title='Payslip_'+m.month+'_'+yr+'_'+emp.name.replace(/\s+/g,'_');
  document.documentElement.classList.add('psl-printing');
  const done=function(){
    document.documentElement.classList.remove('psl-printing');
    document.title=title;root.innerHTML='';
    window.removeEventListener('afterprint',done);
  };
  window.addEventListener('afterprint',done);
  // Wait for the logo so it is not missing from the PDF.
  const img=root.querySelector('img');
  if(img&&!img.complete){img.onload=img.onerror=function(){window.print();};}
  else window.print();
}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&atSalModal)atSalCloseModal();});
