/* ══ PAY STRUCTURE — Employees → Salary Details ════════════════════════════
   Each person's pay structure lives on their Employees record, in the panel's
   Salary Details tab: basic salary plus the payheads they get. There is no
   separate "Employee Payheads" page. A structure is a fact about one person,
   like their bank details, so it sits with the rest of the record (the
   pattern Zoho Payroll, Keka and greytHR follow), and the Employees listing's
   Salary filter answers "who is not set up yet".

   Three layers, one engine:
     Payheads (js/pages.js)            the RULES: slabs, % of Basic, formulas
     Pay structure (this file)         one person's Basic, and the payheads on it
     Salary Calculation (at-salary.js) one month of attendance applied to it

   PAYHEADS ARE MANAGED ON THE PAYHEADS PAGE, NOWHERE ELSE. Here they are shown,
   never edited: no picking, adding, removing or typing an amount per person.
   The one field is Basic Salary, the figure that belongs to the person; every
   percentage-of-Basic payhead follows it. A line is {ph, amt}: amt null takes
   the payhead's rule, and an amount already on file for a person is kept.

   The structure is AT_PAY[empId] — the object Salary Calculation reads — so a
   save changes every salary not yet approved; an approved month keeps the
   figures it was paid on. Changes land in the record's History tab, field by
   field (history.js watches psSave). */

/* ── Who ───────────────────────────────────────────────────────────────── */
function psHas(empId){return !!AT_PAY[empId];}
// The Employees record and which list it is in ('de' Direct, 'ge' Global).
function psRec(empId){const id=atSalIdent(empId);return id.rec?{rec:id.rec,kind:id.kind}:null;}
function psName(empId){const r=psRec(empId);return r?r.rec.name:empId;}

/* What a new structure starts with: every Active payhead, on its own rule.
   Not Basic (its own line) and not Overtime (worked out from overtime days on
   Salary Calculation, so a second line would pay it twice). */
function psMasterLines(cats){
  return payheadsData.filter(function(p){
    return p.id!==1&&p.id!==6&&p.status==='Active'&&cats.indexOf(p.category)>=0;
  }).map(function(p){return {ph:p.id,amt:null};});
}
function psLineCount(pay){return 1+(pay.earnings||[]).length+(pay.deductions||[]).length;}

const PS_ICO={
  back:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>',
  wallet:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M16 15h2"/></svg>'
};

/* ── State ─────────────────────────────────────────────────────────────── */
/* psEdit: the structure being edited — {empId, kind, isNew, basic, orig, earnings, deductions}.
   psReturn: set when the edit was opened from Salary Calculation, so the
   detour ends back on that month. */
let psEdit=null,psReturn=null;
function psDropEdit(){psEdit=null;}

/* ── Read-only: what each line pays in a full month ─────────────────────── */
function psLedgerHTML(pay){
  const c=atPayPreview(pay);
  const how=function(l){
    const p=phById(l.ph);if(!p)return '—';
    return atLineRuled(l)?'<span class="atsal-rule">'+phRuleText(p)+'</span>':'Fixed amount';
  };
  /* The Salary Calculation ledger (earnings then deductions, the rule under
     each name), so a structure reads the way its payslip will. */
  const lineRows=function(lines,side){
    if(!lines.length)return '<tr><td colspan="2" class="atsal-l-none">No '+(side==='earnings'?'other earnings':'deductions')+'</td></tr>';
    return lines.map(function(l){
      const p=phById(l.ph);if(!p)return '';
      const hit=(side==='earnings'?c.earnings:c.deductions).find(function(x){return x.key==='ph'+p.id;});
      const off=p.status!=='Active';
      return '<tr'+(off?' class="ps-off"':'')+'><td><div class="atsal-l-name">'+p.name+'</div>'
        +'<div class="atsal-l-how">'+(off?'<span class="lp-status-badge tone-idle">Inactive — skipped by payroll</span>':how(l))+'</div></td>'
        +'<td class="atsal-num">'+(off?'<span class="atsal-l-dash">—</span>':atMoney0(hit?(hit.earned!=null?hit.earned:hit.amount):0))+'</td></tr>';
    }).join('');
  };
  const sec=function(t,n,sign){return '<tr class="atsal-l-sec"><td colspan="2"><span class="atsal-l-sign">'+sign+'</span>'+t+' <span class="atsal-l-count">'+n+'</span></td></tr>';};
  return '<div class="atsal-ledger-wrap"><table class="atsal-ledger">'
      +'<thead><tr><th>Component</th><th class="atsal-num">Monthly</th></tr></thead><tbody>'
      +sec('Earnings',pay.earnings.length+1,'+')
      +'<tr><td><div class="atsal-l-name">Basic Salary</div><div class="atsal-l-how">Fixed amount · read by every %-of-Basic rule</div></td><td class="atsal-num">'+atMoney0(c.basic)+'</td></tr>'
      +lineRows(pay.earnings,'earnings')
      +'<tr class="atsal-l-total"><td>Monthly Gross</td><td class="atsal-num">'+atMoney(c.totalEarn)+'</td></tr>'
      +sec('Deductions',pay.deductions.length,'−')
      +lineRows(pay.deductions,'deductions')
      +'<tr class="atsal-l-total"><td>Total Deductions</td><td class="atsal-num">'+atMoney(c.totalDed)+'</td></tr>'
    +'</tbody></table></div>';
}
function psStructureHTML(pay){
  const c=atPayPreview(pay);
  return '<div class="atsal-sum atsal-sum--4">'
      +'<div class="atsal-sum-cell"><span>Basic Salary</span><b>INR '+atMoney0(c.basic)+'</b></div>'
      +'<div class="atsal-sum-cell"><span>Monthly Gross</span><b>INR '+atMoney0(c.totalEarn)+'</b></div>'
      +'<div class="atsal-sum-cell"><span>Deductions</span><b>INR '+atMoney0(c.totalDed)+'</b></div>'
      +'<div class="atsal-sum-cell is-net"><span>Net Pay</span><b>INR '+atMoney0(c.net)+'</b></div>'
    +'</div>'
    +psLedgerHTML(pay)
    +'<p class="atsal-hint ps-hint">A full month at full attendance. Attendance, overtime and one-off adjustments are applied on Salary Calculation.</p>';
}

/* The payroll year, newest month first; the month in view is marked. */
function psRunsHTML(empId){
  const rows=AT_MONTHS.slice().reverse().map(function(m){
    const r=atSalRec(empId,m);
    const c=r.status!=='draft'?atSalCalc(empId,r):null;
    return '<tr'+(m===atSalMonth()?' class="ps-run-cur"':'')+'><td class="ps-run-m">'+m+' '+AT_YEAR+'</td>'
      +'<td><span class="lp-status-badge tone-'+atSalTone(r)+'">'+atSalStatusLabel(r)+'</span></td>'
      +'<td class="atsal-num">'+(c?'INR '+atMoney(c.net):'<span class="atsal-l-dash">—</span>')+'</td>'
      +'<td class="atsal-num"><button class="btn-outline btn-sm" onclick="openSalaryCalc(\''+empId+'\',\''+m+'\',\'employees\')">'
        +(r.status==='draft'?'Get Salary':'Open')+'</button></td></tr>';
  }).join('');
  return '<div class="atsal-ledger-wrap"><table class="atsal-ledger ps-runs">'
    +'<colgroup><col><col><col style="width:130px"><col style="width:110px"></colgroup>'
    +'<thead><tr><th>Month</th><th>Salary</th><th class="atsal-num">Net Pay</th><th class="atsal-num">Action</th></tr></thead>'
    +'<tbody>'+rows+'</tbody></table></div>';
}

/* ── The editor ────────────────────────────────────────────────────────────
   Basic Salary is typed; the payheads under it are the same read-only ledger
   the tab shows, repainted as Basic changes. The form is an .lp-sb-edit-form,
   so the panel's own unsaved-changes guard (close, switch record, switch tab)
   covers it. */
function psStartEdit(empId){
  const r=psRec(empId);if(!r)return;
  const pay=AT_PAY[empId],basic=pay?String(pay.basic):'';
  psEdit={empId:empId,kind:r.kind,isNew:!pay,basic:basic,orig:basic,
    earnings:pay?pay.earnings:psMasterLines(['Earning','Reimbursement']),
    deductions:pay?pay.deductions:psMasterLines(['Deduction'])};
}
function psSync(){const b=document.getElementById('ps-basic');if(psEdit&&b)psEdit.basic=b.value.trim();}
function psDirty(){if(!psEdit)return false;psSync();return psEdit.basic!==psEdit.orig;}
function psDraftPay(){
  return {basic:+psEdit.basic||0,earnings:psEdit.earnings,deductions:psEdit.deductions,
    leaves:(AT_PAY[psEdit.empId]||{}).leaves||{yearly:24,takenYear:0}};
}
function psTotalsHTML(){
  const c=atPayPreview(psDraftPay());
  return '<span>Monthly Gross <b>INR '+atMoney0(c.totalEarn)+'</b></span>'
    +'<span>Deductions <b>INR '+atMoney0(c.totalDed)+'</b></span>'
    +'<span>Net Pay <b>INR '+atMoney0(c.net)+'</b></span>';
}
function psTotals(){
  psSync();
  const t=document.getElementById('ps-totals'),l=document.getElementById('ps-ledger');
  if(t)t.innerHTML=psTotalsHTML();
  if(l)l.innerHTML=psLedgerHTML(psDraftPay());
}
function psEditorHTML(){
  return '<div class="lp-sb-edit-form ps-form">'
    +'<div class="ep-form-group"><label class="ep-form-label" for="ps-basic">Basic Salary (Monthly) <span class="req">*</span></label>'
      +'<div class="ax-currency"><span>INR</span><input class="ep-form-input" id="ps-basic" type="number" min="0" step="1" value="'+attrSafe(psEdit.basic)+'" placeholder="0" oninput="psTotals()"></div>'
      +'<div class="ea-hint">Payheads set as a percentage of Basic follow this amount.</div></div>'
    +'<div class="ps-ph-head"><div class="ps-title">Payheads</div><div class="ps-sub">View only. Payheads are managed in Payroll Management → Payheads.</div></div>'
    +'<div id="ps-ledger">'+psLedgerHTML(psDraftPay())+'</div>'
    +'<div class="ps-totals" id="ps-totals">'+psTotalsHTML()+'</div>'
    +'<div class="ps-foot"><button type="button" class="btn-outline" onclick="psCancel()">Cancel</button>'
      +'<button type="button" class="btn-primary" onclick="psSave()">Save Pay Structure</button></div>'
    +'</div>';
}
function psCheck(){
  const b=parseFloat(psEdit.basic);
  if(isNaN(b)||b<=0){showToast('Basic Salary must be more than 0','error');return false;}
  if(atPayPreview(psDraftPay()).net<0){showToast('Deductions exceed earnings','error','The net pay for a full month would be negative.');return false;}
  return true;
}
function psApply(empId,next){
  const cur=AT_PAY[empId];
  if(cur){cur.basic=next.basic;return;}
  AT_PAY[empId]={pan:'—',bank:'—',filledHours:0,leaves:{yearly:24,takenYear:0,wfh:0,paid:0,unpaid:0,thisMonth:0},
    basic:next.basic,earnings:next.earnings,deductions:next.deductions};
}
function psClean(){
  // The saved form is gone; nothing for the panel guard to hold on to.
  if(psEdit&&typeof SB_STASH!=='undefined')delete SB_STASH[psEdit.kind];
}
function psSave(){
  if(!psEdit)return;
  psSync();
  if(!psCheck())return;
  const empId=psEdit.empId,isNew=psEdit.isNew;
  const next=psDraftPay();
  if(!isNew&&+AT_PAY[empId].basic===next.basic){psClean();psDropEdit();renderADTPage();showToast('No changes','info','The pay structure is as it was.');return;}
  psApply(empId,next);
  psClean();psDropEdit();
  renderADTPage();
  showToast(isNew?'Pay structure set up':'Pay structure saved','success',
    isNew?psName(empId)+' can now be paid from Salary Calculation.'
         :psName(empId)+': Basic Salary is INR '+atMoney0(next.basic)+'. Unapproved salaries use it from now.');
}
function psCancel(){psClean();psDropEdit();renderADTPage();}
// Buttons in the tab.
function psStart(empId){psStartEdit(empId);renderADTPage();}

/* ── The Salary Details tab ────────────────────────────────────────────── */
function empSalaryTabHTML(emp){
  if(!emp)return '';
  if(psEdit&&psEdit.empId!==emp.empId)psDropEdit();   // left over from another record
  const pay=AT_PAY[emp.empId];
  const editing=!!psEdit;
  const ret=psReturn&&psReturn.empId===emp.empId
    ?'<button type="button" class="ps-return" onclick="psBackToSalary()">'+PS_ICO.back+' Back to Salary Calculation · '+psReturn.month+' '+AT_YEAR+'</button>':'';
  const head=function(title,sub,actions){
    return '<div class="ps-head"><div><div class="ps-title">'+title+'</div><div class="ps-sub">'+sub+'</div></div>'
      +(actions?'<div class="ps-head-acts">'+actions+'</div>':'')+'</div>';
  };
  if(editing){
    return ret+head(psEdit.isNew?'Set Up Pay Structure':'Edit Pay Structure',
      'Only the basic salary is set here.')
      +psEditorHTML();
  }
  if(!pay){
    return ret+'<div class="ps-empty"><div class="ps-empty-ico">'+PS_ICO.wallet+'</div>'
      +'<b>No pay structure yet</b>'
      +'<span>Set the basic salary for '+emp.name+'. Salary cannot be calculated until this is done.</span>'
      +'<button type="button" class="btn-primary" onclick="psStart(\''+emp.empId+'\')">Set Up Pay Structure</button></div>';
  }
  return ret
    +head('Pay Structure','Monthly, at full attendance. Payroll reads it every month it calculates.',
      '<button type="button" class="lp-sb-view-edit-btn" onclick="psStart(\''+emp.empId+'\')">'+SB_PEN+' Edit Pay Structure</button>')
    +psStructureHTML(pay)
    +head('Salary Runs · '+AT_YEAR,'Open a month to calculate, approve or view its payslip.')
    +psRunsHTML(emp.empId);
}

/* ── Doors in from elsewhere ─────────────────────────────────────────────── */
// Open a person's Salary Details tab on the Employees page.
function psGoTo(empId){
  const r=psRec(empId);if(!r)return false;
  page='employees';
  if(r.kind==='ge'){empSubTab='global';geSelectedId=r.rec.id;geTab='salary-details';geEditMode=false;}
  else{empSubTab='direct';deSelectedId=r.rec.id;deTab='salary-details';deEditMode=false;}
  return true;
}
// "Edit Pay Structure" on Salary Calculation: edit, then come back to the month.
function psOpenFromSalary(empId){
  if(!psGoTo(empId))return;
  psReturn={empId:empId,month:atSalMonth()};
  psStartEdit(empId);
  renderADTPage();window.scrollTo(0,0);
}
// "Set Up Pay Structure" anywhere else (All Timesheet, an empty salary page).
function psSetUp(empId){
  if(!psGoTo(empId)){showToast('No Employees record','error','Add this person under Employees first.');return;}
  psReturn=null;psStartEdit(empId);
  renderADTPage();window.scrollTo(0,0);
}
function psBackToSalary(){
  const r=psReturn;if(!r)return;
  if(psEdit&&psDirty()&&!confirm('Leave without saving the pay structure?'))return;
  psClean();psDropEdit();psReturn=null;
  openSalaryCalc(r.empId,r.month,'employees');
}

/* ── Wiring ────────────────────────────────────────────────────────────── */
/* The Employees panels' discard also drops a pay-structure edit, and leaving
   the record ends the detour back to Salary Calculation. */
['de','ge'].forEach(function(k){
  const prev=(typeof SB_DRAFT!=='undefined'&&SB_DRAFT[k])||{};
  sbDraftReg(k,Object.assign({},prev,{drop:function(){if(prev.drop)prev.drop();psDropEdit();}}));
});
['closeDeSidebar','closeGeSidebar'].forEach(function(fn){
  const orig=window[fn];if(typeof orig!=='function')return;
  window[fn]=function(){
    const r=orig.apply(this,arguments);
    if((fn==='closeDeSidebar'?deSelectedId:geSelectedId)==null){psDropEdit();psReturn=null;}
    return r;
  };
});
/* Salary Calculation sits under whichever door opened it in the sidebar. */
getSidebarActivePage=(function(orig){
  return function(pg){
    if(pg==='salary-calc')return scFrom==='employees'?'employees':'timesheet';
    return orig(pg);
  };
})(getSidebarActivePage);
