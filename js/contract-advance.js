/* ══ ADVANCE PAYMENT IN THE CONTRACT WORKFLOW (FR-07.3) ═════════════════════════
   Proposal Approved → Advance Payment → Contract Sent, in every contract flow
   (contract-types.js CT_FLOWS). Moving a contract into "Advance Payment" - from
   the listing's Update Status popup or from the contract's Logs tab - asks:

     Advance Payment *   Yes / No
     Comment *           mandatory, as on every contract log

   Yes shows the existing Advance Payment Request fields (the same fields,
   eligibility and validations as js/advance-payment.js) and saves the request
   as a Draft on the contract. No just records the log and the contract moves
   on. Nothing else in the contract flow changes.

   Loaded after advance-payment.js: it reuses csPay, apEntity, apTermDays,
   apReadDraft, apDraftOK, apFillDraft, apHist, apMoney, apDate and
   AP_CURRENCIES / AP_PAY_INSTR from there. pages.js calls ctApStatusHook,
   ctApBoxHTML, ctApCheck, ctApCommit and ctApLogText. */

const CT_AP_STAGE='Advance Payment';
let ctApDraft=null;   // {cid, yn, amount, currency, date, due, term} while the question is on screen

function ctApList(c){c.advReqs=c.advReqs||[];return c.advReqs;}
function ctApActive(c){return ctApList(c).find(function(q){return q.stage!=='Cancelled';})||null;}
/* Why a Yes cannot be saved right now, or '' when it can. */
function ctApBlocked(c){
  if(ctApActive(c))return 'One Advance Payment Request is already active on this contract.';
  if(!csPay.allowAdvance)return 'Advance Payment is disabled for '+sbEsc(apEntity())+' (Company Settings › Payments). Pick No - the contract continues through the normal process.';
  return '';
}
function ctApStart(c){ctApDraft={cid:c.id,yn:'',amount:'',currency:c.currency&&AP_CURRENCIES.indexOf(c.currency)>=0?c.currency:'INR',date:finToday(),due:'',term:csPay.term};}
function ctApWhere(id){return /^ct-sm-/.test(id)?'sm':'log';}
function ctApRec(w){
  const id=w==='sm'?(ctStatusModal&&ctStatusModal.id):ctSelectedId;
  return contractsData.find(function(x){return x.id===id;})||null;
}

/* The request's fields - the same set as the deal's request form. */
function ctApFieldsHTML(c){
  const d=ctApDraft,days=apTermDays(d.term);
  return cliGrp('Contract / Deal Reference','<div class="ep-form-input fin-calc">'+sbEsc(c.contractId)+' · '+sbEsc(c.empName)+' · '+ctTypeCfg(c.type).label+'</div>')
    +cliGrp('Client','<div class="ep-form-input fin-calc">'+sbEsc(c.client||c.clientName||'—')+'</div>')
    +cliGrp('Billing Entity','<div class="ep-form-input fin-calc">'+sbEsc(apEntity())+'</div>')
    +cliGrp('Advance Amount','<input class="ep-form-input" id="ap-amt" type="number" min="0" step="0.01" placeholder="e.g. 50000" value="'+attrSafe(d.amount)+'">',true)
    +cliGrp('Currency',axCS('ap-cur',AP_CURRENCIES,d.currency,'Select Currency'),true)
    +cliGrp('Request Date',apCD('ap-date',d.date,'Request date','ctApPickDate'),true)
    +cliGrp('Payment Terms','<div class="ep-form-input fin-calc">'+sbEsc(d.term)+(days!=null?' <span class="ax-sub">'+days+' days</span>':'')+'</div>')
    +(d.term==='Custom'?cliGrp('Due Date',apCD('ap-due',d.due,'Pick the due date','ctApPickDue'),true)
      :cliGrp('Due Date','<div class="ep-form-input fin-calc" id="ap-due-calc">'+apDate(d.date?finAddDays(d.date,days):'')+'</div>'))
    +cliGrp('Payment Instructions','<div class="ep-form-input fin-calc">'+AP_PAY_INSTR+'</div>',false,true);
}
function ctApPickDate(v){const d=ctApDraft;if(!d)return;d.date=v;const el=document.getElementById('ap-due-calc');if(el&&d.term!=='Custom')el.textContent=apDate(v?finAddDays(v,apTermDays(d.term)):'');}
function ctApPickDue(v){if(ctApDraft)ctApDraft.due=v;}
function ctApFieldsBlock(c){
  const d=ctApDraft;if(!d||d.yn!=='Yes')return '';
  const b=ctApBlocked(c);
  return b?'<div class="fin-lock ap-log-gap">'+b+'</div>':'<div class="ep-form-grid ap-log-gap">'+ctApFieldsHTML(c)+'</div>';
}
/* The question, under the Status field. selId says which form it sits in. */
function ctApBoxHTML(c,selId){
  const w=ctApWhere(selId);
  if(!ctApDraft||ctApDraft.cid!==c.id)ctApStart(c);
  const lbl=w==='sm'?'<label class="ep-form-label">Advance Payment <span class="req">*</span></label>'
    :'<div class="lp-logs-form-label">Advance Payment <span class="lp-logs-form-req">*</span></div>';
  return lbl+apCS('ct-'+w+'-ap-yn',['Yes','No'],ctApDraft.yn,'Select Yes / No','ctApYnHook')
    +'<div id="ct-'+w+'-ap-fields">'+ctApFieldsBlock(c)+'</div>';
}
/* Status picked (popup or Logs): show the question only for a move INTO Advance Payment. */
function ctApStatusHook(v,id){
  const w=ctApWhere(id),c=ctApRec(w),box=document.getElementById('ct-'+w+'-ap-box');
  if(!box)return;
  if(c&&v===CT_AP_STAGE&&c.status!==CT_AP_STAGE){ctApStart(c);box.innerHTML=ctApBoxHTML(c,id);}
  else{box.innerHTML='';if(ctApDraft&&c&&ctApDraft.cid===c.id)ctApDraft=null;}
}
function ctApYnHook(v,id){
  const w=ctApWhere(id),c=ctApRec(w),el=document.getElementById('ct-'+w+'-ap-fields');
  if(!c||!ctApDraft)return;
  ctApDraft.yn=v;if(el)el.innerHTML=ctApFieldsBlock(c);
}

/* Called by ctSaveLog before anything moves: null (with the reason shown) or {yn, d}. */
function ctApCheck(c,selId){
  const w=ctApWhere(selId||'ct-log-status-sel'),ynId='ct-'+w+'-ap-yn';
  const yn=document.getElementById('csw-'+ynId)?getCSValue(ynId):'';
  if(!yn){ctFlashField(csTrigger(ynId));showToast('Pick Yes or No for Advance Payment','error');return null;}
  const d=ctApDraft&&ctApDraft.cid===c.id?ctApDraft:null;
  if(yn==='Yes'){
    const b=ctApBlocked(c);if(b){showToast('Advance Payment Request not available','error',b.replace(/<[^>]+>/g,''));return null;}
    if(!d)return null;
    apReadDraft(d);
    if(!apDraftOK(d))return null;
  }
  return {yn:yn,d:d};
}
/* Yes: the Draft request on the contract. Returns it, or null for No. */
function ctApCommit(c,ap){
  ctApDraft=null;
  if(ap.yn!=='Yes')return null;
  const q={id:Date.now(),no:'',type:'Advance Payment',category:'Prepayment',contractId:c.contractId,entity:apEntity(),
    stage:'Draft',pay:'',paid:false,hist:[],createdBy:CURRENT_USER,createdAt:apStamp()};
  ctApList(c).unshift(q);apHist(q,'Advance Payment Request created','Draft');
  apFillDraft(q,ap.d);
  return q;
}
function ctApLogText(ap,q,comment){
  return 'Advance Payment: '+ap.yn+'. '+comment+(q?' (Draft request for '+apMoney(q,q.amount)+', due '+apDate(q.due)+'.)':'');
}

/* The contract's Logs tab: the request beside the proposal / contract documents. */
(function(){
  const side=ctDocSideHTML;
  window.ctDocSideHTML=function(c){
    const h=side(c),q=ctRoleIsExternal()?null:ctApActive(c);
    if(!q)return h;
    const strip='<div class="oca-docstrip"><div class="oca-docstrip-ico">'+OCA_ICO.file+'</div>'
      +'<div class="oca-docstrip-txt"><div class="oca-docstrip-name">Advance Payment Request &middot; '+apMoney(q,q.amount)+'</div>'
      +'<div class="oca-docstrip-meta">'+q.term+' &middot; due '+apDate(q.due)+' &middot; raised by '+sbEsc(q.createdBy)+'</div></div>'
      +'<span class="lp-status-badge tone-'+statusTone(q.stage)+'">'+q.stage+'</span></div>';
    return h?h.replace('<div class="lpl-side">','<div class="lpl-side">'+strip):'<div class="lpl-side">'+strip+'</div>';
  };
})();
