/* ══ PAY STRUCTURE — Employees → Salary Details ════════════════════════════
   Each person's pay structure lives on their Employees record, in the panel's
   Salary Details tab: basic salary plus the payheads they get. There is no
   separate "Employee Payheads" page. A structure is a fact about one person,
   like their bank details, so it sits with the rest of the record (the
   pattern Zoho Payroll, Keka and greytHR follow), and the Employees listing's
   Salary filter answers "who is not set up yet".

   Three layers, one engine:
     Payheads (js/pages.js)            the RULES: slabs, % of Basic, formulas
     Pay structure (this file)         WHO gets WHICH payhead, and how much
     Salary Calculation (at-salary.js) one month of attendance applied to it

   A LINE IS A PAYHEAD AND, OPTIONALLY, AN AMOUNT. Leave the amount empty and
   the line follows the payhead's own rule (its slabs on Payheads) — that is
   how PF and Professional Tax stay statutory without being typed per person.
   Type an amount and it is this person's fixed monthly figure. Basic Salary is
   its own first line and always an amount, since every percentage rule reads it.

   The structure is AT_PAY[empId] — the object Salary Calculation reads — so a
   save changes every salary not yet approved; an approved month keeps the
   figures it was paid on. Changes land in the record's History tab, field by
   field (history.js watches psSave). */

/* ── Who ───────────────────────────────────────────────────────────────── */
function psHas(empId){return !!AT_PAY[empId];}
// The Employees record and which list it is in ('de' Direct, 'ge' Global).
function psRec(empId){const id=atSalIdent(empId);return id.rec?{rec:id.rec,kind:id.kind}:null;}
function psName(empId){const r=psRec(empId);return r?r.rec.name:empId;}

// The payheads a line on each side may name, by category.
const PS_SIDE={earnings:['Earning','Reimbursement'],deductions:['Deduction']};
function psOptions(side,keep){
  return payheadsData.filter(function(p){
    if(p.id===1)return false;   // Basic is its own line
    if(PS_SIDE[side].indexOf(p.category)<0)return false;
    return p.status==='Active'||p.id===keep;
  }).map(function(p){return p.name;});
}
function psByName(name){return payheadsData.find(function(p){return p.name===name;})||null;}
function psLineCount(pay){return 1+(pay.earnings||[]).length+(pay.deductions||[]).length;}

const PS_ICO={
  plus:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  trash:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>',
  back:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>',
  edit:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
  wallet:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M16 15h2"/></svg>'
};

/* ── State ─────────────────────────────────────────────────────────────── */
/* psEdit: the structure being edited — {empId, kind, isNew, draft, orig}.
   psReturn: set when the edit was opened from Salary Calculation, so the
   detour ends back on that month. */
let psEdit=null,psReturn=null;
function psDraft(){return psEdit&&psEdit.draft;}
function psDropEdit(){psEdit=null;}

/* ── Read-only: what each line pays in a full month ─────────────────────── */
function psStructureHTML(pay){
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
  return '<div class="atsal-sum atsal-sum--4">'
      +'<div class="atsal-sum-cell"><span>Basic Salary</span><b>INR '+atMoney0(c.basic)+'</b></div>'
      +'<div class="atsal-sum-cell"><span>Monthly Gross</span><b>INR '+atMoney0(c.totalEarn)+'</b></div>'
      +'<div class="atsal-sum-cell"><span>Deductions</span><b>INR '+atMoney0(c.totalDed)+'</b></div>'
      +'<div class="atsal-sum-cell is-net"><span>Net Pay</span><b>INR '+atMoney0(c.net)+'</b></div>'
    +'</div>'
    +'<div class="atsal-ledger-wrap"><table class="atsal-ledger">'
      +'<thead><tr><th>Component</th><th class="atsal-num">Monthly</th></tr></thead><tbody>'
      +sec('Earnings',pay.earnings.length+1,'+')
      +'<tr><td><div class="atsal-l-name">Basic Salary</div><div class="atsal-l-how">Fixed amount · read by every %-of-Basic rule</div></td><td class="atsal-num">'+atMoney0(c.basic)+'</td></tr>'
      +lineRows(pay.earnings,'earnings')
      +'<tr class="atsal-l-total"><td>Monthly Gross</td><td class="atsal-num">'+atMoney(c.totalEarn)+'</td></tr>'
      +sec('Deductions',pay.deductions.length,'−')
      +lineRows(pay.deductions,'deductions')
      +'<tr class="atsal-l-total"><td>Total Deductions</td><td class="atsal-num">'+atMoney(c.totalDed)+'</td></tr>'
    +'</tbody></table></div>'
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
   THE FORM IS STATE, NOT MARKUP. Adding or removing a line repaints only that
   side's list, so what was typed above stays; everything is read back into
   the draft first. The form is an .lp-sb-edit-form, so the panel's own
   unsaved-changes guard (close, switch record, switch tab) covers it. */
function psBlank(){return {ph:'',amt:''};}
function psDraftFrom(pay){
  const line=function(l){return {ph:l.ph,amt:atLineRuled(l)?'':String(l.amt)};};
  return {basic:String(pay.basic),earnings:pay.earnings.map(line),deductions:pay.deductions.map(line)};
}
function psStartEdit(empId){
  const r=psRec(empId);if(!r)return;
  const pay=AT_PAY[empId];
  // A new structure starts with the statutory deductions on their rules.
  const draft=pay?psDraftFrom(pay):{basic:'',earnings:[psBlank()],deductions:[{ph:3,amt:''},{ph:4,amt:''}]};
  psEdit={empId:empId,kind:r.kind,isNew:!pay,draft:draft,orig:JSON.stringify(draft)};
}
function psSync(){
  const d=psDraft();if(!d)return;
  const b=document.getElementById('ps-basic');if(b)d.basic=b.value.trim();
  ['earnings','deductions'].forEach(function(side){
    d[side].forEach(function(l,i){
      const id='ps-'+side[0]+'-'+i;
      if(document.getElementById('csw-'+id+'-ph')){const p=psByName(getCSValue(id+'-ph'));l.ph=p?p.id:'';}
      const a=document.getElementById(id+'-amt');if(a)l.amt=a.value.trim();
    });
  });
}
function psDirty(){if(!psEdit)return false;psSync();return JSON.stringify(psEdit.draft)!==psEdit.orig;}
// Picks in the custom selects fire no input event; tell the panel guard.
function psMarkDirty(){if(psEdit&&typeof sbMarkPanelDirty==='function')sbMarkPanelDirty(psEdit.kind);}
function psDraftPay(){
  const d=psDraft();
  const conv=function(lines){return lines.filter(function(l){return l.ph;}).map(function(l){return {ph:+l.ph,amt:l.amt===''?null:+l.amt};});};
  const base=AT_PAY[psEdit.empId]||{};
  return {basic:+d.basic||0,earnings:conv(d.earnings),deductions:conv(d.deductions),
    leaves:base.leaves||{yearly:24,takenYear:0}};
}
function psLinesHTML(side){
  const lines=psDraft()[side];
  const head=side==='earnings'?'Earnings':'Deductions';
  const rows=lines.length?lines.map(function(l,i){
    const id='ps-'+side[0]+'-'+i;
    const p=l.ph?phById(l.ph):null;
    const rule=p?phRuleText(p):'';
    return '<div class="ps-line">'
      +'<div class="ep-form-group"><label class="ep-form-label">Payhead <span class="req">*</span></label>'
        +axCS(id+'-ph',psOptions(side,l.ph),p?p.name:'','Select payhead','psLineHook')+'</div>'
      +'<div class="ep-form-group"><label class="ep-form-label" for="'+id+'-amt">Monthly Amount</label>'
        +'<div class="ax-currency"><span>INR</span><input class="ep-form-input" id="'+id+'-amt" type="number" min="0" step="1" value="'+attrSafe(l.amt)+'"'
        +' placeholder="'+(p?'As per rule':'Amount')+'" oninput="psTotals()"></div>'
        +'<div class="ea-hint">'+(p?(l.amt===''?'Empty follows the rule: '+rule:'Fixed amount. Clear it to follow the rule ('+rule+').'):'Pick a payhead first.')+'</div></div>'
      +'<button type="button" class="ph-slab-del" onclick="psRemoveLine(\''+side+'\','+i+')" title="Remove this payhead">'+PS_ICO.trash+'</button>'
      +'</div>';
  }).join(''):'<div class="ps-none">No '+head.toLowerCase()+' yet.</div>';
  return '<div class="ep-form-card ph-slab-card ps-side">'
    +'<div class="ph-slab-head"><span class="ep-form-title">'+head+'</span>'
      +'<button type="button" class="ph-add-slab" onclick="psAddLine(\''+side+'\')">'+PS_ICO.plus+'Add '+(side==='earnings'?'Earning':'Deduction')+'</button></div>'
    +'<div class="ph-slab-body">'+rows+'</div></div>';
}
function psTotalsHTML(){
  const c=atPayPreview(psDraftPay());
  return '<span>Monthly Gross <b>INR '+atMoney0(c.totalEarn)+'</b></span>'
    +'<span>Deductions <b>INR '+atMoney0(c.totalDed)+'</b></span>'
    +'<span>Net Pay <b>INR '+atMoney0(c.net)+'</b></span>';
}
function psTotals(){psSync();const el=document.getElementById('ps-totals');if(el)el.innerHTML=psTotalsHTML();}
function psRenderLines(side){
  const box=document.getElementById('ps-side-'+side);
  if(!box){renderADTPage();return;}
  box.innerHTML=psLinesHTML(side);
  psTotals();
}
// A payhead picked: its rule becomes the placeholder, so repaint its side.
function psLineHook(v,csid){psSync();psMarkDirty();psRenderLines(String(csid||'').indexOf('ps-e-')===0?'earnings':'deductions');}
function psAddLine(side){psSync();psDraft()[side].push(psBlank());psMarkDirty();psRenderLines(side);}
function psRemoveLine(side,i){psSync();psDraft()[side].splice(i,1);psMarkDirty();psRenderLines(side);}
function psEditorHTML(){
  const d=psDraft();
  return '<div class="lp-sb-edit-form ps-form">'
    +'<div class="ep-form-group"><label class="ep-form-label" for="ps-basic">Basic Salary (Monthly) <span class="req">*</span></label>'
      +'<div class="ax-currency"><span>INR</span><input class="ep-form-input" id="ps-basic" type="number" min="0" step="1" value="'+attrSafe(d.basic)+'" placeholder="0" oninput="psTotals()"></div>'
      +'<div class="ea-hint">Every percentage-of-Basic payhead reads this.</div></div>'
    +'<div id="ps-side-earnings">'+psLinesHTML('earnings')+'</div>'
    +'<div id="ps-side-deductions">'+psLinesHTML('deductions')+'</div>'
    +'<div class="ps-totals" id="ps-totals">'+psTotalsHTML()+'</div>'
    +'<div class="ps-foot"><button type="button" class="btn-outline" onclick="psCancel()">Cancel</button>'
      +'<button type="button" class="btn-primary" onclick="psSave()">Save Pay Structure</button></div>'
    +'</div>';
}
function psCheck(d){
  const b=parseFloat(d.basic);
  if(isNaN(b)||b<=0){showToast('Basic Salary must be more than 0','error');return false;}
  const seen={};
  const sides=[['earnings','Earning'],['deductions','Deduction']];
  for(let s=0;s<sides.length;s++){
    const lines=d[sides[s][0]];
    for(let i=0;i<lines.length;i++){
      const l=lines[i];
      if(!l.ph){showToast(sides[s][1]+' '+(i+1)+' has no payhead','error','Pick one, or remove the line.');return false;}
      if(seen[l.ph]){showToast(phById(l.ph).name+' is added twice','error','A payhead can appear once in a structure.');return false;}
      seen[l.ph]=1;
      if(l.amt!==''&&!(parseFloat(l.amt)>=0)){showToast(phById(l.ph).name+' has an invalid amount','error');return false;}
    }
  }
  if(atPayPreview(psDraftPay()).net<0){showToast('Deductions exceed earnings','error','The net pay for a full month would be negative.');return false;}
  return true;
}
// How many lines changed, for the toast. History lists them field by field.
function psChangeCount(before,after){
  if(!before)return 1;
  let n=+before.basic!==+after.basic?1:0;
  ['earnings','deductions'].forEach(function(side){
    const b={},a={};
    before[side].forEach(function(l){b[l.ph]=l;});after[side].forEach(function(l){a[l.ph]=l;});
    const amt=function(l){return atLineRuled(l)?'rule':String(l.amt);};
    Object.keys(a).forEach(function(k){if(!b[k]||amt(b[k])!==amt(a[k]))n++;});
    Object.keys(b).forEach(function(k){if(!a[k])n++;});
  });
  return n;
}
function psApply(empId,next){
  const cur=AT_PAY[empId];
  if(cur){cur.basic=next.basic;cur.earnings=next.earnings;cur.deductions=next.deductions;return;}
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
  if(!psCheck(psEdit.draft))return;
  const empId=psEdit.empId,isNew=psEdit.isNew;
  const next=psDraftPay();
  const n=psChangeCount(isNew?null:AT_PAY[empId],next);
  if(!n){psClean();psDropEdit();renderADTPage();showToast('No changes','info','The pay structure is as it was.');return;}
  psApply(empId,next);
  psClean();psDropEdit();
  renderADTPage();
  showToast(isNew?'Pay structure set up':'Pay structure saved','success',
    isNew?psName(empId)+' can now be paid from Salary Calculation.'
         :psName(empId)+': '+n+' change'+(n===1?'':'s')+'. Unapproved salaries use it from now.');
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
      'Leave an amount empty to follow that payhead’s rule from Payheads; type one for a fixed monthly figure.')
      +psEditorHTML();
  }
  if(!pay){
    return ret+'<div class="ps-empty"><div class="ps-empty-ico">'+PS_ICO.wallet+'</div>'
      +'<b>No pay structure yet</b>'
      +'<span>Set the basic salary and the payheads '+emp.name+' gets. Salary cannot be calculated until this is done.</span>'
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
