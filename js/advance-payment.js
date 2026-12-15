/* ══ ADVANCE PAYMENT (Invoice Management Phase 2 · FR4, FR5, FR6) ═══════════════
   Only the Advance Payment part of the FRD. Everything here hangs off screens
   that already exist and changes none of their own behaviour:

     Company Settings › Payments      Default Payment Term + Allow Advance Payment
                                      (view-only; Edit → Save Changes / Cancel)  FR4
     CRM › ADT Deals › Logs           FR-07.3 placement: after Proposal Approved the
                                      next log is "Advance Payment" - Yes / No and a
                                      mandatory comment. Yes shows the request's
                                      fields and raises it (same rules as before).
     CRM › ADT Deals › Advance Payment  the optional Advance Payment Request:
                                      Draft → Generated → Sent (→ Cancelled)     FR5 5.1–5.3
     CRM › ADT Deals › Logs           "Advance Payment · Received" + mandatory
                                      comment marks the request Paid             FR5 5.6
     Finance › Payments › Receivable  Create Order on an approved deal links the
                                      request to the order and raises ONE Advance
                                      Payment Invoice for the same obligation; it
                                      is listed on the Payments record of that
                                      deal (dealId)                              FR5 5.4, FR3

   Rules kept (FRD refs):
   - Optional; never blocks the deal (5.3, US5 AC4/AC6). No gate is added to any move.
   - Creatable only when the entity allows it (US5 AC1/AC2), after Proposal
     Approved and before Contract Approved (US5 AC5/AC8), never on a rejected /
     deleted deal (AC9), one active request per deal (AC10).
   - Generated values are locked (AC13). Payment Status applies only after Send:
     Unpaid / Overdue are system-derived from the Due Date (AC17/AC18/AC20), Paid
     only through Logs with a comment (AC19, US6). Paid is final (US9 AC8).
   - Turning Advance Payment off later leaves existing requests alone (AC3).
   - Every action is in the deal's Logs and the request's own history (5.8). */

/* ── Entity configuration (Company Settings › Payments) ───────────────────── */
const AP_TERMS=[['Due on Receipt',0],['Net 7',7],['Net 15',15],['Net 30',30],['Net 45',45],['Net 60',60],['Net 90',90],['Custom',null]];
let csPay={term:'Net 15',allowAdvance:true};
let csPayEdit=false,csPayDraft=null;
function apTermDays(t){const x=AP_TERMS.find(function(a){return a[0]===t;});return x?x[1]:null;}

const AP_ICO={
  doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
  cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  edit:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>'
};
function apFc(icon,label,value){
  return '<div class="lp-sb-field-card"><div class="lp-sb-field-icon">'+icon+'</div><div class="lp-sb-field-content"><div class="lp-sb-field-label">'+label+'</div><div class="lp-sb-field-value">'+value+'</div></div></div>';
}
function apRow(label,value){
  return '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0">'
    +'<span style="font-size:13px;color:var(--navy)">'+label+'</span>'+value+'</div>';
}
function csPaymentsTabHTML(){
  const box=function(inner){return '<div style="background:#fff;border:1px solid var(--border);border-radius:10px;padding:4px 14px;margin-top:14px">'+inner+'</div>';};
  if(!csPayEdit){
    const d=apTermDays(csPay.term);
    return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Payment Settings</span>'
        +'<button class="lp-sb-view-edit-btn" onclick="csPayStartEdit()">'+AP_ICO.edit+' Edit</button></div>'
      +'<div class="lp-sb-detail-grid">'+apFc(AP_ICO.doc,'Default Payment Term',sbEsc(csPay.term))
        +apFc(AP_ICO.cal,'Payment Due Days',d==null?'Due Date picked on each document':d+' day'+(d===1?'':'s'))+'</div>'
      +box(apRow('Allow Advance Payment','<b style="font-size:13px;color:var(--navy)">'+(csPay.allowAdvance?'Enabled':'Disabled')+'</b>'))
      +'<p class="csa-hint csa-hint-block">'+(csPay.allowAdvance
        ?'Finance / Admin can raise an optional Advance Payment Request on an ADT deal from its Logs (Advance Payment → Yes) once its proposal is approved and before the contract is approved.'
        :'New Advance Payment Requests cannot be created. Requests already raised are not affected.')+'</p>';
  }
  const m=csPayDraft;
  return '<div class="lp-sb-edit-form"><div class="lp-sb-view-header"><span class="lp-sb-section-title">Edit Payment Settings</span></div>'
    +'<div class="lp-sb-form-grid">'
      +'<div class="lp-sb-field ep-form-full"><label>Default Payment Term</label>'+sbSelect('csp-term',AP_TERMS.map(function(t){return t[0];}),m.term)
      +'<span class="csa-hint">Due Date = document date + due days (Due on Receipt: the same day). Custom: the Due Date is picked on each document. Due dates already sent are never recalculated.</span></div>'
    +'</div>'
    +box(apRow('Allow Advance Payment','<label class="cs-toggle"><input type="checkbox" id="csp-adv"'+(m.allowAdvance?' checked':'')+'><span class="cs-toggle-slider"></span></label>'))
    +'<div class="lp-sb-form-actions"><button class="ep-cancel-btn" onclick="csPayCancel()">Cancel</button>'
    +'<button class="ep-save-btn" onclick="csPaySave()">Save Changes</button></div></div>';
}
function csPayStartEdit(){csPayDraft={term:csPay.term,allowAdvance:csPay.allowAdvance};csPayEdit=true;isbTab('cs',renderCsSidebar);}
function csPayCancel(){csPayEdit=false;csPayDraft=null;isbTab('cs',renderCsSidebar);}
function csPaySave(){
  const t=(document.getElementById('csp-term')||{}).value||csPayDraft.term;
  const adv=!!(document.getElementById('csp-adv')||{}).checked;
  if(apTermDays(t)===undefined){showToast('Pick a payment term','error');return;}
  const was=csPay.allowAdvance;
  csPay={term:t,allowAdvance:adv};csPayEdit=false;csPayDraft=null;
  isbTab('cs',renderCsSidebar);
  showToast('Payment settings saved','success',t+' · Advance Payment '+(adv?'enabled':'disabled')
    +(was&&!adv?' (existing requests are unchanged)':'')+'.');
}

/* ── Advance Payment Request on an ADT deal ─────────────────────────────── */
const AP_RCV='Advance Payment · Received';
const AP_OPEN=['Proposal Approved','Advance Payment','Contract Approval','Contract Change Request'];   // after proposal approval, before contract approval
const AP_LOG='Advance Payment';   // the deal stage / log after Proposal Approved (FR-07.3)
const AP_REQ='Advance Payment · Request';   // later, up to contract approval: raise one (none active) without moving the stage
const AP_CURRENCIES=['INR','USD','GBP','EUR','SEK','AED'];
const AP_PAY_INSTR='Bank: ICIC · A/c 223445565666 · IFSC ICFHDE123 · SWIFT ICFHDE123 · Payee: Opendhi';   // Company Settings › Banking Details
let apReqSeq=0;
Object.entries({generated:'wait',sent:'ok',unpaid:'wait',overdue:'bad',paid:'ok',cancelled:'bad',draft:'wait',pending:'wait','advance-payment-received':'ok'}).forEach(function(e){if(!SB_STATUS_TONE[e[0]])SB_STATUS_TONE[e[0]]=e[1];});

function apEntity(){const r=(getPageMeta('settings').rows||[])[0];return r?r[1]:'Opendhi';}
function apList(r){r.advReqs=r.advReqs||[];return r.advReqs;}
function apActive(r){return apList(r).find(function(q){return q.stage!=='Cancelled';})||null;}
function apStamp(){return axStamp();}
function apDue(q){return q.term==='Custom'?q.due:(q.date?finAddDays(q.date,q.dueDays||0):'');}
function apDate(iso){return iso?cdLabel(iso):'—';}
function apMoney(q,v){return ordMoney(v,q.currency);}
/* Payment Status exists only once the request is Sent (5.3). */
function apPayStatus(q){
  if(!q||q.stage!=='Sent'&&!(q.stage==='Cancelled'&&q.pay))return '';
  if(q.paid)return 'Paid';
  return finToday()>q.due?'Overdue':'Unpaid';
}
function apPaid(q){return q.paid?q.amount:0;}
function apOutstanding(q){return q.paid?0:q.amount;}
function apHist(q,event,note,user){const s=stampNow();q.hist.unshift({date:s.date,time:s.time,user:user||CURRENT_USER,event:event,note:note||''});}
/* An entry in the deal's Logs that leaves the deal's stage where it is. */
function apLog(r,label,comment,user){
  finSeedLogs('adt',r);const s=stampNow();
  r.logs.unshift({date:s.date,time:s.time,user:user||CURRENT_USER,status:r.status,label:label,action:comment,system:user==='System'});
}
/* Unpaid → Overdue is the system's own change, logged with Actor = System (US1 AC11, US9). */
function apSync(r){
  apList(r).forEach(function(q){
    if(q.stage!=='Sent')return;
    const now=apPayStatus(q);
    if(q.pay&&q.pay!==now){apHist(q,'Payment Status '+q.pay+' → '+now,'Due Date '+apDate(q.due)+' passed.','System');
      apLog(r,'Advance Payment · '+now,(q.no||'Request')+': Payment Status '+q.pay+' → '+now+'.','System');}
    q.pay=now;
  });
}
/* Why a new request cannot be made right now, or '' when it can. */
function apBlocked(r){
  if(apActive(r))return 'One Advance Payment Request is already active on this deal. Cancel an unpaid one to raise a replacement.';
  if(!csPay.allowAdvance)return 'Advance Payment is disabled for '+sbEsc(apEntity())+' (Company Settings › Payments). The deal continues through the normal process.';
  if(r.status==='Skill Unapproved'||r.status==='Deleted')return 'Not available on a rejected deal.';
  if(r.status==='Contract Approved'||r.status==='Document Created')return 'The contract is approved - an Advance Payment Request can only be raised before contract approval.';
  if(AP_OPEN.indexOf(r.status)<0)return 'Available once the proposal is approved (Proposal Approved), up to contract approval.';
  return '';
}
function apCanReceive(r){const q=apActive(r);return !!(q&&q.stage==='Sent'&&!q.paid);}

/* The request's fields - shown in the Logs form (Advance Payment → Yes) and when editing a Draft. */
function apFieldsHTML(r){
  const s=FIN.adt.st,d=s.apDraft,c=adtClient(r),days=apTermDays(d.term);
  return cliGrp('Contract / Deal Reference','<div class="ep-form-input fin-calc">'+r.keyStr+' · '+sbEsc(r.title)+'</div>')
    +cliGrp('Client','<div class="ep-form-input fin-calc">'+(c?sbEsc(c.company):'—')+'</div>')
    +cliGrp('Billing Entity','<div class="ep-form-input fin-calc">'+sbEsc(apEntity())+'</div>')
    +cliGrp('Advance Amount','<input class="ep-form-input" id="ap-amt" type="number" min="0" step="0.01" placeholder="e.g. 50000" value="'+attrSafe(d.amount)+'">',true)
    +cliGrp('Currency',axCS('ap-cur',AP_CURRENCIES,d.currency,'Select Currency'),true)
    +cliGrp('Request Date',apCD('ap-date',d.date,'Request date','apPickDate'),true)
    +cliGrp('Payment Terms','<div class="ep-form-input fin-calc">'+sbEsc(d.term)+(days!=null?' <span class="ax-sub">'+days+' days</span>':'')+'</div>')
    +(d.term==='Custom'?cliGrp('Due Date',apCD('ap-due',d.due,'Pick the due date','apPickDue'),true)
      :cliGrp('Due Date','<div class="ep-form-input fin-calc" id="ap-due-calc">'+apDate(d.date?finAddDays(d.date,days):'')+'</div>'))
    +cliGrp('Payment Instructions','<div class="ep-form-input fin-calc">'+AP_PAY_INSTR+'</div>',false,true);
}
/* The request form: edit while it is still a Draft. */
function apFormHTML(r,q){
  return '<div class="fin-kid-form"><div class="ep-form-grid">'+apFieldsHTML(r)
    +'</div><div class="fin-kid-btns"><button class="btn-outline" onclick="apCloseForm()">Cancel</button>'
    +'<button class="btn-primary" onclick="apSaveDraft('+r.id+')">'+(q?'Save Draft':'Save as Draft')+'</button></div></div>';
}
function apPickDate(v){const d=FIN.adt.st.apDraft;if(!d)return;d.date=v;const el=document.getElementById('ap-due-calc');if(el&&d.term!=='Custom')el.textContent=apDate(v?finAddDays(v,apTermDays(d.term)):'');}
function apPickDue(v){const d=FIN.adt.st.apDraft;if(d)d.due=v;}
function apOpenForm(id){
  const r=finRec('adt',id);if(!r)return;const q=apActive(r);
  if(!q){const b=apBlocked(r);if(b){showToast('Advance Payment Request not available','error',b.replace(/<[^>]+>/g,''));return;}}
  else if(q.stage!=='Draft'){showToast('Generated values are locked','error','Cancel the request and raise a replacement to change it.');return;}
  FIN.adt.st.apDraft=q?{amount:String(q.amount),currency:q.currency,date:q.date,due:q.due,term:q.term}
    :{amount:'',currency:r.currency||'INR',date:finToday(),due:'',term:csPay.term};
  FIN.adt.st.inline='apr';renderADTPage();
}
function apCloseForm(){FIN.adt.st.inline='';FIN.adt.st.apDraft=null;renderADTPage();}
/* Read the fields into the draft, then the request's validations (one copy, for the Draft form and the Logs form). */
function apReadDraft(d){
  d.amount=((document.getElementById('ap-amt')||{}).value||'').trim();
  d.currency=getCSValue('ap-cur');
  d.date=(document.getElementById('ap-date')||{}).value||d.date;
  if(d.term==='Custom')d.due=(document.getElementById('ap-due')||{}).value||d.due;
}
function apDraftOK(d){
  const amt=parseFloat(d.amount);
  if(!(amt>0)){showToast('Advance Amount must be more than zero','error');return false;}
  if(!d.currency){showToast('Pick the currency','error');return false;}
  if(!d.date){showToast('Pick the request date','error');return false;}
  if(d.term==='Custom'&&!d.due){showToast('Pick the Due Date','error','The entity uses a Custom payment term.');return false;}
  if(d.term==='Custom'&&d.due<d.date){showToast('Due Date cannot be before the request date','error');return false;}
  return true;
}
function apNewRequest(r){
  const q={id:Date.now(),no:'',type:'Advance Payment',category:'Prepayment',dealKey:r.key,clientId:r.clientId,entity:apEntity(),stage:'Draft',pay:'',paid:false,hist:[],createdBy:CURRENT_USER,createdAt:apStamp()};
  apList(r).unshift(q);apHist(q,'Advance Payment Request created','Draft');
  return q;
}
function apFillDraft(q,d){
  Object.assign(q,{amount:parseFloat(d.amount),currency:d.currency,date:d.date,term:d.term,dueDays:apTermDays(d.term),due:d.term==='Custom'?d.due:finAddDays(d.date,apTermDays(d.term))});
}
function apSaveDraft(id){
  const r=finRec('adt',id),d=FIN.adt.st.apDraft;if(!r||!d)return;
  apReadDraft(d);
  if(!apDraftOK(d))return;
  const amt=parseFloat(d.amount);
  let q=apActive(r);
  if(q&&q.stage!=='Draft')return;
  if(!q){
    const b=apBlocked(r);if(b){showToast('Advance Payment Request not available','error',b.replace(/<[^>]+>/g,''));return;}
    q=apNewRequest(r);
    apLog(r,'Advance Payment · Request Created','Draft for '+ordMoney(amt,d.currency)+'.');
  }else apHist(q,'Draft updated');
  apFillDraft(q,d);
  FIN.adt.st.inline='';FIN.adt.st.apDraft=null;renderADTPage();
  showToast('Advance Payment Request saved','success','Draft · '+ordMoney(amt,d.currency)+' · due '+apDate(q.due)+'. Generate it to issue the number.');
}
function apDiscard(id){
  const r=finRec('adt',id),q=r&&apActive(r);if(!q||q.stage!=='Draft')return;
  r.advReqs=apList(r).filter(function(x){return x!==q;});
  apLog(r,'Advance Payment · Draft Discarded','Draft request discarded (no number was issued).');
  renderADTPage();showToast('Draft discarded','info');
}
function apGenerate(id){
  const r=finRec('adt',id),q=r&&apActive(r);if(!q||q.stage!=='Draft')return;
  q.no='APR-'+new Date().getFullYear()+'-'+String(++apReqSeq).padStart(4,'0');
  q.stage='Generated';q.generatedAt=apStamp();
  apHist(q,'Request generated',q.no+' · '+apMoney(q,q.amount)+' · '+q.term+' · due '+apDate(q.due));
  apLog(r,'Advance Payment · Generated',q.no+' generated for '+apMoney(q,q.amount)+', due '+apDate(q.due)+'. Values are now locked.');
  renderADTPage();showToast('Request generated','success',q.no+' - send it to the client next.');
}
function apRecipient(r){
  const p=adtContact(r),c=adtClient(r),ok=function(e){return e&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);};
  return ok(p&&p.email)?p.email:ok(c&&c.email)?c.email:'';
}
function apSend(id){
  const r=finRec('adt',id),q=r&&apActive(r);if(!q||q.stage!=='Generated')return;
  const to=apRecipient(r);
  if(!to){
    apHist(q,'Send failed','No valid client recipient.');apHist(q,'Notification failed','Advance Payment Request Sent');
    apLog(r,'Advance Payment · Send Failed',q.no+' not sent: the deal has no valid client email. The request stays Generated.');
    renderADTPage();showToast('Not sent','error','Add a valid email to the client or contact person, then send again.');return;
  }
  q.stage='Sent';q.sentAt=apStamp();q.sentTo=to;q.pay=apPayStatus(q);
  apHist(q,'Request sent','To '+to+'. Payment Status: '+q.pay+'.');
  apHist(q,'Notification sent','Email + In-App: Advance Payment Request '+q.no+' - Payment Required','System');
  apLog(r,'Advance Payment · Sent',q.no+' sent to '+to+'. Payment Status '+q.pay+(q.pay==='Overdue'?' (the Due Date has already passed).':'.'));
  renderADTPage();showToast('Advance Payment Request sent','success',q.no+' emailed to '+to+' · '+q.pay+'.');
}
function apOpenCancel(id){FIN.adt.st.inline=FIN.adt.st.inline==='apr-cancel'?'':'apr-cancel';renderADTPage();}
function apCancel(id){
  const r=finRec('adt',id),q=r&&apActive(r);if(!q)return;
  if(q.paid){showToast('A paid request cannot be cancelled','error');return;}
  if(q.invoice){showToast('Already invoiced','error',q.invoice.no+' on ORD-'+q.orderKey+' carries this obligation.');return;}
  if(q.stage!=='Generated'&&q.stage!=='Sent')return;
  const why=((document.getElementById('ap-cancel-why')||{}).value||'').trim();
  if(!why){const el=document.getElementById('ap-cancel-why');if(el){el.style.borderColor='#b83a3a';el.focus();}showToast('Cancellation Reason is required','error');return;}
  const was=q.stage;q.stage='Cancelled';q.cancelledAt=apStamp();q.cancelReason=why;
  apHist(q,'Request cancelled','From '+was+'. Reason: '+why);
  apLog(r,'Advance Payment · Cancelled',q.no+' cancelled. '+why);
  FIN.adt.st.inline='';renderADTPage();showToast('Request cancelled','info',q.no+' - a replacement can be raised.');
}
/* FR5 5.6 / US6: confirmed only from the deal's Logs, comment required. */
function apReceive(id){
  const r=finRec('adt',id),q=r&&apActive(r);if(!q)return;
  const inp=document.getElementById('adt-log-comment-inp'),note=inp?inp.value.trim():'';
  if(!apCanReceive(r)){showToast('Nothing to confirm','error','The request must be Sent and unpaid.');return;}
  if(!note){if(inp){inp.style.borderColor='#b83a3a';setTimeout(function(){inp.style.borderColor='';},1500);}showToast('A comment is required','error');return;}
  const was=apPayStatus(q);
  q.paid=true;q.pay='Paid';q.paidAt=apStamp();q.paidBy=CURRENT_USER;q.paidNote=note;
  apHist(q,'Advance Payment received','Payment Status '+was+' → Paid. Amount Paid '+apMoney(q,q.amount)+', Outstanding '+apMoney(q,0)+'. '+note);
  apHist(q,'Notification sent','Email + In-App to the client and OpenDHI Finance/Admin: Advance Payment Received - '+q.no,'System');
  apLog(r,AP_RCV,note+' ('+q.no+' · '+apMoney(q,q.amount)+' · Payment Status '+was+' → Paid)');
  renderADTPage();
  showToast('Advance Payment received','success',q.no+' is Paid. The client and Finance/Admin have been notified.');
}
/* ── FR-07.3: Advance Payment is the log after Proposal Approved ─────────────
   Proposal Approved → Advance Payment (Yes / No + mandatory comment) → Contract
   Approval. Yes shows the request's existing fields and raises the Draft with
   the same eligibility and validations as before; Generate / Send / Cancel and
   the rest stay on the Advance Payment tab. Only the placement changed. */
/* Does picking v in the deal's Logs ask the question? The step itself after
   Proposal Approved; or later, up to contract approval and with none active,
   raising one (e.g. a replacement after a cancel) - the stage stays where it is. */
function apLogAsks(r,v){
  if(!r)return false;
  if(v===AP_LOG)return r.status==='Proposal Approved';
  return v===AP_REQ&&r.status!=='Proposal Approved'&&AP_OPEN.indexOf(r.status)>=0&&!apActive(r);
}
/* The Advance Payment question as a toggle (off = No, on = Yes). A toggle always
   holds an answer, so it starts at No and the form never has to ask "pick one".
   Shared by the deal's Logs form and the contract flow (js/contract-advance.js). */
function apYnState(v){
  return v==='Yes'?'<b>Yes</b> - raise an Advance Payment Request':'<b>No</b> - continue without an advance payment';
}
function apYnToggle(id,yn,hook){
  return '<div class="ap-yn"><label class="cs-toggle"><input type="checkbox" id="'+id+'"'+(yn==='Yes'?' checked':'')
    +' aria-label="Advance Payment" onchange="apYnFlip(this,\''+hook+'\')"><span class="cs-toggle-slider"></span></label>'
    +'<span class="ap-yn-state" id="'+id+'-state">'+apYnState(yn)+'</span></div>';
}
function apYnFlip(el,hook){
  const v=el.checked?'Yes':'No',s=document.getElementById(el.id+'-state');
  if(s)s.innerHTML=apYnState(v);
  if(hook&&typeof window[hook]==='function')window[hook](v,el.id);
}
/* 'Yes' / 'No', or '' when the toggle is not on screen. */
function apYnValue(id){const el=document.getElementById(id);return el?(el.checked?'Yes':'No'):'';}
function apLogStart(r,yn){FIN.adt.st.apDraft={yn:yn||'No',amount:'',currency:r.currency||'INR',date:finToday(),due:'',term:csPay.term};}
function apLogDraft(){const d=FIN.adt.st.apDraft;return d&&('yn' in d)?d:null;}
function apLogFieldsHTML(r){
  const d=apLogDraft();if(!d||d.yn!=='Yes')return '';
  const b=apBlocked(r);
  return b?'<div class="fin-lock ap-log-gap">'+b+'</div>':'<div class="ep-form-grid ap-log-gap">'+apFieldsHTML(r)+'</div>';
}
function apLogBoxHTML(r){
  const d=apLogDraft();if(!d)return '';
  return '<div class="lp-logs-form-label">Advance Payment <span class="lp-logs-form-req">*</span></div>'
    +apYnToggle('ap-log-yn',d.yn,'apLogYnHook')
    +'<div id="ap-log-fields">'+apLogFieldsHTML(r)+'</div>';
}
/* Status picked in the deal's Logs form. */
function apLogHook(v){
  const r=finRec('adt',FIN.adt.st.sel),box=document.getElementById('ap-log-box');
  if(apLogAsks(r,v))apLogStart(r,v===AP_REQ?'Yes':'');else if(apLogDraft())FIN.adt.st.apDraft=null;
  if(box)box.innerHTML=apLogAsks(r,v)?apLogBoxHTML(r):'';
}
function apLogYnHook(v){
  const r=finRec('adt',FIN.adt.st.sel),d=apLogDraft(),el=document.getElementById('ap-log-fields');
  if(!r||!d)return;d.yn=v;if(el)el.innerHTML=apLogFieldsHTML(r);
}
function apLogSave(id,v){
  const r=finRec('adt',id),d=apLogDraft();if(!r)return;
  if(!d||!document.getElementById('ap-log-yn')){finOpen('adt',id,'logs');return;}
  const yn=apYnValue('ap-log-yn'),inp=document.getElementById('adt-log-comment-inp'),note=inp?inp.value.trim():'';
  const flash=function(el){if(el){el.style.borderColor='#b83a3a';setTimeout(function(){el.style.borderColor='';},1500);}};
  if(!note){flash(inp);showToast('A comment is required','error');return;}
  let q=null;
  if(yn==='Yes'){
    const b=apBlocked(r);if(b){showToast('Advance Payment Request not available','error',b.replace(/<[^>]+>/g,''));return;}
    apReadDraft(d);
    if(!apDraftOK(d))return;
    q=apNewRequest(r);apFillDraft(q,d);
  }
  const text='Advance Payment: '+yn+'. '+note+(q?' (Draft request for '+apMoney(q,q.amount)+', due '+apDate(q.due)+'.)':'');
  if(v===AP_LOG){
    finSeedLogs('adt',r);const s=stampNow();
    r.logs.unshift({date:s.date,time:s.time,user:CURRENT_USER,status:AP_LOG,action:text});r.status=AP_LOG;
  }else apLog(r,'Advance Payment · '+yn,text);
  FIN.adt.st.apDraft=null;renderADTPage();
  if(q)showToast('Advance Payment Request saved','success','Draft · '+apMoney(q,q.amount)+' · due '+apDate(q.due)+'. Generate it from the Advance Payment tab.');
  else showToast('Log added','success',r.keyStr+' is now '+r.status+'.');
}
(function(){
  const moves=finMoves,save=finSaveLog,form=skLogFormHTML;
  window.finMoves=function(p,r){
    let m=moves(p,r);if(p!=='adt')return m;
    /* Up to contract approval, with none active, a request can still be raised from Logs. */
    if(csPay.allowAdvance&&apLogAsks(r,AP_REQ))m=m.concat([AP_REQ]);
    return apCanReceive(r)?m.concat([AP_RCV]):m;
  };
  window.finSaveLog=function(p,id){
    if(p==='adt'){const v=getCSValue('adt-log-status-sel');
      if(v===AP_RCV){apReceive(id);return;}
      if(apLogAsks(finRec('adt',id),v)){apLogSave(id,v);return;}}
    return save(p,id);
  };
  /* The deal's Logs form: the same form, its Status hooked to show the Advance Payment question. */
  window.skLogFormHTML=function(pre,r,mv,sub,sv,nav){
    const h=form(pre,r,mv,sub,sv,nav);if(pre!=='adt')return h;
    const id=pre+'-log-status-sel',opts=[r.status].concat(mv);
    if(apLogDraft())FIN.adt.st.apDraft=null;   // a fresh form asks afresh
    return h.replace(lpLogStatusField(id,r.status,opts),function(){
      return lpLogStatusField(id,r.status,opts,'apLogHook')+'<div id="ap-log-box"></div>';});
  };
  FIN.adt.labels[AP_REQ]='Raise Advance Payment';
  /* From the listing's Update Status popup, Advance Payment opens the deal's Logs tab for its fields. */
  FIN.adt.needsPanel=function(r,to){return apLogAsks(r,to);};
})();

/* Client-facing document: no Type / Category (5.1). */
function apPrint(id,inv){
  const r=finRec('adt',id),q=r&&(apActive(r)||apList(r)[0]);if(!q)return;
  const c=adtClient(r),w=window.open('','_blank');if(!w){showToast('Allow pop-ups to download','error');return;}
  const row=function(k,v){return '<tr><th>'+k+'</th><td>'+sbEsc(String(v==null?'—':v))+'</td></tr>';};
  const title=inv?'Advance Payment Invoice':'Advance Payment Request';
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>'+(inv?q.invoice.no:q.no||'Draft')+'</title><style>body{font:14px/1.6 Arial,sans-serif;color:#111;max-width:720px;margin:40px auto;padding:0 24px}h1{font-size:20px;margin:0 0 4px}.sub{color:#666;margin-bottom:20px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ddd;padding:7px 10px;text-align:left}th{width:38%;background:#f7f7f7}</style></head><body>'
    +'<h1>'+title+'</h1><div class="sub">'+sbEsc(q.entity)+'</div><table>'
    +(inv?row('Invoice No.',q.invoice.no)+row('Invoice Date',apDate(q.invoice.date))+row('Order Reference','ORD-'+q.orderKey):'')
    +row('Advance Request Number',q.no||'Draft - issued on generation')+row('Client',c?c.company:'')+row('Billing Entity',q.entity)
    +row('Contract / Deal Reference',r.keyStr+' · '+r.title)+row('Advance Amount',apMoney(q,q.amount))+row('Currency',q.currency)
    +row('Request Date',apDate(q.date))+row('Payment Terms',q.term)+row('Due Date',apDate(q.due))
    +row('Amount Paid',apMoney(q,apPaid(q)))+row('Outstanding Amount',apMoney(q,apOutstanding(q)))
    +row('Payment Instructions',AP_PAY_INSTR)+'</table></body></html>');
  w.document.close();w.focus();w.print();
}

function apTabHTML(r){
  apSync(r);
  const s=FIN.adt.st,q=apActive(r),past=apList(r).filter(function(x){return x!==q;});
  const head=function(btn){return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Advance Payment Request</span>'+(btn||'')+'</div>';};
  let out='';
  if(!q){
    /* FR-07.3: raised from Logs (Advance Payment → Yes), no longer from this tab. */
    const b=apBlocked(r);
    out=head('')+'<div class="fin-lock">'+(b||'Optional. Raise one only if the client must pay in advance - from <a class="rb-link" onclick="finNav(\'adt\',\'logs\')">Logs</a>: <b>'+AP_LOG+'</b> → Yes after Proposal Approved, or <b>'+FIN.adt.labels[AP_REQ]+'</b> later, up to contract approval. Without it the deal goes on to contract approval and order as usual.')+'</div>';
  }else{
    const pay=apPayStatus(q),c=adtClient(r),days=q.dueDays;
    let btns='';
    if(q.stage==='Draft')btns='<button class="btn-outline" onclick="apOpenForm('+r.id+')">Edit Draft</button><button class="btn-outline" onclick="apDiscard('+r.id+')">Discard</button><button class="btn-primary" onclick="apGenerate('+r.id+')">Generate</button>';
    else if(q.stage==='Generated')btns='<button class="btn-outline" onclick="apPrint('+r.id+')">Preview</button><button class="btn-outline" onclick="apOpenCancel('+r.id+')">Cancel Request</button><button class="btn-primary" onclick="apSend('+r.id+')">Send to Client</button>';
    else btns='<button class="btn-outline" onclick="apPrint('+r.id+')">Download</button>'+(q.paid||q.invoice?'':'<button class="btn-outline" onclick="apOpenCancel('+r.id+')">Cancel Request</button>');
    out=head('<span class="fin-acts-row">'+btns+'</span>');
    if(s.inline==='apr')out+=apFormHTML(r,q);
    if(s.inline==='apr-cancel')out+='<div class="fin-kid-form"><div class="ep-form-grid">'
      +cliGrp('Cancellation Reason','<textarea class="ep-form-input ax-notes" id="ap-cancel-why" placeholder="Why is this request being cancelled?"></textarea>',true,true)
      +'</div><div class="fin-kid-btns"><button class="btn-outline" onclick="apOpenCancel('+r.id+')">Back</button><button class="btn-primary" onclick="apCancel('+r.id+')">Cancel Request</button></div></div>';
    if(q.stage==='Sent'&&!q.paid)out+='<div class="fin-lock">Once the client has paid the full amount, confirm it from <a class="rb-link" onclick="finNav(\'adt\',\'logs\')">Logs</a> → <b>'+AP_RCV+'</b> with a comment. The deal does not wait for it.</div>';
    out+='<div class="lp-sb-detail-grid">'
      +axField(EC_ICO.tag,'Advance Request Number',q.no||'<span class="ax-sub">Issued on Generate</span>')
      +axField(EC_ICO.tag,'Stage',axBadge(statusTone(q.stage),q.stage))
      +axField(EC_ICO.tag,'Payment Status',pay?axBadge(statusTone(pay),pay):'<span class="ax-sub">Applies once sent</span>')
      +axField(EC_ICO.tag,'Type · Category',q.type+' <span class="ax-sub">'+q.category+' · internal only</span>')
      +axField(CRM_ICO,'Client',c?sbEsc(c.company):'—')
      +axField(EC_ICO.tag,'Billing Entity',sbEsc(q.entity))
      +axField(AX_ICO.fCash,'Advance Amount',apMoney(q,q.amount)+' <span class="ax-sub">'+q.currency+'</span>')
      +axField(AX_ICO.fCash,'Amount Paid / Outstanding',apMoney(q,apPaid(q))+' <span class="ax-sub">Outstanding '+apMoney(q,apOutstanding(q))+'</span>')
      +axField(AX_ICO.fCal,'Request Date',apDate(q.date))
      +axField(AX_ICO.fCal,'Payment Terms · Due Date',q.term+(days!=null?' ('+days+' days)':'')+' <span class="ax-sub">Due '+apDate(q.due)+'</span>')
      +axField(ORD_ICO,'Order',q.orderKey?'ORD-'+q.orderKey:'<span class="ax-sub">Linked when the order is created</span>')
      +axField(EC_ICO.tag,'Advance Payment Invoice',q.invoice?q.invoice.no:'<span class="ax-sub">Raised with the order</span>')
      +(q.paid?axField(AX_ICO.fUser,'Received',sbEsc(q.paidBy)+' <span class="ax-sub">'+String(q.paidAt).replace(' | ',' ')+'</span>'):'')
      +'</div>';
    out+='<div class="lp-sb-view-header fin-gap"><span class="lp-sb-section-title">Request History</span><span class="ax-count">'+q.hist.length+'</span></div>'
      +finTable(['When','Event','By','Detail'],q.hist.map(function(h){return [h.date+' '+h.time,sbEsc(h.event),sbEsc(h.user),sbEsc(h.note)];}),'');
  }
  if(past.length){
    out+='<div class="lp-sb-view-header fin-gap"><span class="lp-sb-section-title">Cancelled Requests</span><span class="ax-count">'+past.length+'</span></div>'
      +finTable(['Request','Amount','Cancelled','Reason'],past.map(function(x){return [x.no||'Draft',apMoney(x,x.amount),String(x.cancelledAt||'').split(' | ')[0],sbEsc(x.cancelReason||'')];}),'');
  }
  return out;
}

/* ── Hooks into ADT Deals and Orders ─────────────────────────────────────── */
(function(){
  const c=FIN.adt;
  c.tabs.push({id:'advance',label:'Advance Payment',html:apTabHTML});
  const detail=c.detail;
  c.detail=function(r){apSync(r);const q=apActive(r),p=apPayStatus(q);
    return detail(r)+axField(AX_ICO.fCash,'Advance Payment',q?(q.no||'Draft')+' <span class="ax-sub">'+q.stage+(p?' · '+p:'')+' · <a class="rb-link" onclick="finNav(\'adt\',\'advance\')">Open</a></span>'
      :'Not requested <span class="ax-sub">Optional</span>');};
  c.labels[AP_RCV]=AP_RCV;

  /* FR5 5.4: the order is created as before; where a generated / sent request
     exists it is linked and ONE Advance Payment Invoice represents it. */
  const o=FIN.ord,mk=o.make;
  o.make=function(d,self){
    const adtId=o.st.adtId,ord=mk(d,self);
    if(self||!adtId)return ord;
    const r=finRec('adt',adtId),q=r&&apActive(r);
    if(!q||q.stage==='Draft'||q.invoice)return ord;
    q.orderKey=ord.key;
    const no=typeof tsbInvSeq!=='undefined'?'INV-2026-'+String(++tsbInvSeq).padStart(4,'0'):'INV-ADV-'+ord.key;
    q.invoice={no:no,date:finToday(),orderKey:ord.key,stage:q.stage==='Sent'?'Sent':'Draft',createdAt:apStamp()};
    apHist(q,'Linked to order','ORD-'+ord.key);
    apHist(q,'Advance Payment Invoice created',no+' · Payment Status carried forward: '+(apPayStatus(q)||'Pending'),'System');
    apLog(r,'Advance Payment · Invoice Created',no+' raised on ORD-'+ord.key+' for '+q.no+' ('+(q.paid?'already Paid':'Outstanding '+apMoney(q,apOutstanding(q)))+').','System');
    const pm=apPaymentFor(r);
    setTimeout(function(){showToast('Advance Payment Invoice created','success',no+' for '+q.no+(pm?' - in Finance › Payments › Order #'+pm.orderId+' › Receivable.':' - shown on the deal\'s Advance Payment tab (no Finance › Payments record carries deal '+r.key+' yet).'));},400);
    return ord;
  };

  /* FR3 / US4 / US7 AC13: the invoice lives in Receivables - Finance › Payments,
     on the record whose deal is this deal, above the timesheet invoice drafts. */
  if(typeof tsbReceivableHTML==='function'){
    const rcv=tsbReceivableHTML;
    window.tsbReceivableHTML=function(p){return apReceivableHTML(p)+rcv(p);};
  }
})();
function apPaymentFor(r){return (typeof paymentsData!=='undefined'?paymentsData:[]).find(function(p){return String(p.dealId)===String(r.key);})||null;}
function apReceivableHTML(p){
  const r=adtData.find(function(d){return String(d.key)===String(p.dealId);});if(!r)return '';
  apSync(r);
  const list=apList(r).filter(function(q){return q.invoice;});if(!list.length)return '';
  const dl='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
  const rows=list.map(function(q,i){const pay=apPayStatus(q)||'Pending';
    return '<tr>'
      +'<td class="csag-td">'+(i+1)+'</td>'
      +'<td class="csag-td tsb-nowrap"><b>'+q.invoice.no+'</b><div class="tsb-sub">'+q.no+' · Deal '+r.keyStr+'</div></td>'
      +'<td class="csag-td tsb-nowrap">'+apMoney(q,q.amount)+'</td>'
      +'<td class="csag-td tsb-nowrap">'+apMoney(q,q.amount)+'<div class="tsb-sub">Tax per Billing Entity</div></td>'
      +'<td class="csag-td">1</td>'
      +'<td class="csag-td">Advance Payment</td>'
      +'<td class="csag-td tsb-nowrap">'+String(q.invoice.createdAt).replace(' | ',' ')+'</td>'
      +'<td class="csag-td">'+axBadge(statusTone(pay),pay)+'<div class="tsb-sub">Due '+apDate(q.due)+' · Outstanding '+apMoney(q,apOutstanding(q))+'</div></td>'
      +'<td class="csag-td csag-act"><button class="at-sb-icon-btn" title="Preview / Download" onclick="apPrint('+r.id+',true)">'+dl+'</button></td>'
      +'</tr>';}).join('');
  return '<div class="tsb-rcv-title">Advance Payment Invoices <span>from the deal\'s Advance Payment Request - paid is confirmed from the deal\'s Logs</span></div>'
    +'<div class="att-table-wrap csag-table-wrap" style="margin-bottom:16px"><table class="att-table csag-table tsb-table"><thead><tr>'
    +'<th>S.No</th><th>Invoice No.</th><th>Amt</th><th>Amt + Tax</th><th>Quantity</th><th>Type</th><th>Create Time</th><th>Status</th><th class="csag-act">Action</th>'
    +'</tr></thead><tbody>'+rows+'</tbody></table></div>';
}
