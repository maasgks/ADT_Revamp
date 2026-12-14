/* ══ APPLY APPLICATION ═════════════════════════════════════════════════════
   Opened from the user (profile) dropdown only. A leave / time-off request:
   what kind, which day(s), who is told, and why. Shown as a page, like every
   create form in ADT, and Back / Cancel return to the page it was opened from.

   Picks that change WHICH fields show (type, one/multiple days, leave hours)
   repaint the page; typing never does, so focus is never lost mid-word. */
const AA_TYPES=['Leave','Work From Home'];
const AA_LEAVE_TYPES=['Casual Leave','Sick Leave','Paid Leave'];
const AA_HOURS=['Full Day','Half Day','Short Leave'];
/* What each takes off the balance, in days. Short Leave is a few hours
   (a quarter day). */
const AA_HOURS_DAYS={'Full Day':1,'Half Day':0.5,'Short Leave':0.25};
const AA_EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
let aaReturnTo='dashboard';
let aaForm=null;
/* On behalf of an employee: Leave Requests → Add, by Super Admin / HR / any
   admin role. The same form, with Select Employee as its first field; the
   balance tiles and the not-enough-leave check follow the person picked, and
   Submit files the request on the Leave Requests listing. */
let aaAdmin=false;

function aaBlank(){
  return {emp:'',type:'',days:'one',leaveType:'',hours:'Full Day',from:'',to:'',
    mailTo:['rajan@yopmail.com'],mailCc:['hr@newforceltd.com'],reason:''};
}
// The employee picked (admin mode), as the leave roster knows them.
function aaEmp(){
  if(!aaAdmin||!aaForm||!aaForm.emp||typeof lbEmployees!=='function')return null;
  return lbEmployees().find(function(e){return alEmpLabel(e)===aaForm.emp;})||null;
}
// Whose balance the form reads: the employee picked, or the signed-in person.
function aaWho(){
  if(!aaAdmin)return LB_ME;
  const e=aaEmp();return e?e.name:null;
}
function aaEsc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function aaPad(n){return String(n).padStart(2,'0');}
function aaFmtDay(d){
  if(typeof tsFmtDay==='function')return tsFmtDay(d);
  const mS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],p=d.split('-');
  return (+p[2])+' '+mS[+p[1]-1]+' '+p[0];
}
function aaClosedDay(iso){
  if(typeof arNonWorkingDay==='function')return arNonWorkingDay(iso);
  const dow=new Date(iso+'T00:00:00').getDay();
  return (dow===0||dow===6)?{kind:'Weekly Off',label:'Weekly Off'}:null;
}

function openApplyApplication(forEmployee){
  if(page!=='apply-application')aaReturnTo=page;
  aaAdmin=!!forEmployee;
  aaForm=aaBlank();
  navigatePage('apply-application');
  const c=document.getElementById('adt-content');if(c)c.scrollTop=0;
}
function closeApplyApplication(){
  aaForm=null;aaAdmin=false;
  navigatePage(aaReturnTo||'dashboard');
}
function aaRepaint(){
  const el=document.getElementById('adt-content');
  if(el&&page==='apply-application')el.innerHTML=buildApplyApplicationHTML();
}

/* ── Markup ── */
function aaField(label,req,control,o){
  o=o||{};
  return '<div class="ep-form-group'+(o.full?' ep-form-full':'')+'" id="aaf-'+o.key+'"'+(o.hidden?' hidden':'')+'>'
    +'<label class="ep-form-label">'+label+(req?' <span class="req">*</span>':'')+'</label>'
    +control
    +(o.hint?'<span class="aa-hint">'+o.hint+'</span>':'')
    +'<span class="aa-err">'+(o.err||'This field is required.')+'</span>'
    +'</div>';
}
function aaChipsHTML(key,list,ph){
  return '<div class="aa-chips" onclick="this.querySelector(\'input\').focus()">'
    +list.map(function(m,i){
      return '<span class="aa-chip">'+aaEsc(m)+'<button type="button" title="Remove" onclick="event.stopPropagation();aaChipRemove(\''+key+'\','+i+')">'
        +'<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></span>';
    }).join('')
    +'<input type="email" id="aa-'+key+'-inp" placeholder="'+ph+'" onkeydown="aaChipKey(event,\''+key+'\')" onblur="aaChipCommit(\''+key+'\')">'
    +'</div>';
}
/* The three types an employee applies for - the same three the balance
   cards show (LH_BAL_TYPES). */
function aaLeaveTypeOpts(){return AA_LEAVE_TYPES.slice();}
function buildApplyApplicationHTML(){
  if(!aaForm)aaForm=aaBlank();
  const f=aaForm,isLeave=f.type==='Leave'||!f.type,one=f.days==='one';
  const seg=function(v,l){return '<button type="button" class="seg-btn'+(f.days===v?' active':'')+'" onclick="aaSetDays(\''+v+'\')">'+l+'</button>';};
  const back='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>';
  return '<div class="aa-wrap">'
    +'<div class="aa-top"><button class="ep-back" onclick="closeApplyApplication()">'+back+' Back</button></div>'
    /* Title on the left, the leave balance tiles on the right - where a
       listing page sets its status tiles. */
    +'<div class="fp-head"><div class="fp-head-main">'
    +'<h1 class="aa-title">Apply Application</h1>'
    +'<p class="aa-sub">'+(aaAdmin?'Request leave or time away on behalf of an employee.':'Request leave or time away for approval.')
      +' Fields marked <span class="req">*</span> are required.</p></div>'
    +aaBalHTML()+'</div>'

    +'<section class="ep-form-card">'
      +'<div class="aa-sec-title">Application Details</div>'
      +'<p class="aa-sec-sub">'+(aaAdmin?'Who it is for, what they are applying for, and for which day or days.':'What you are applying for, and for which day or days.')+'</p>'
      +'<div class="ep-form-grid">'
        /* Admin only: a pick from the roster (searchable by name or ID), so the
           request is filed against a real person whose balance can be shown. */
        +(aaAdmin?aaField('Select Employee',true,
            apCS('aa-emp',alEmpOptions(),f.emp,'Search by name or ID','aaPick').replace('<div class="cs-wrap"','<div class="cs-wrap" data-cssearch="1"'),
            // Half width like every other field: the rest of the form flows on
            // one slot each, so Date lands beside Leave Hours.
            {key:'emp',err:'Select the employee this application is for.'}):'')
        +aaField('Application Type',true,apCS('aa-type',AA_TYPES,f.type,'Select application type','aaPick'),{key:'type'})
        +aaField('Select Days',false,'<div class="segmented">'+seg('one','One Day')+seg('multi','Multiple Days')+'</div>',{key:'days'})
        +aaField('Leave Type',true,apCS('aa-leave-type',aaLeaveTypeOpts(),f.leaveType,'Select leave type','aaPick'),{key:'leaveType',hidden:!isLeave})
        +aaField('Leave Hours',false,apCS('aa-hours',AA_HOURS,f.hours,'Select leave hours','aaPick'),{key:'hours',hidden:!one,hint:'A half day counts as 0.5 of your balance, a short leave as 0.25.'})
        +aaField(one?'Date':'From',true,'<input type="date" class="ep-form-input" id="aa-from" value="'+f.from+'" onchange="aaSetDate(\'from\',this.value)">',{key:'from'})
        +aaField('To',true,'<input type="date" class="ep-form-input" id="aa-to" value="'+f.to+'" min="'+f.from+'" onchange="aaSetDate(\'to\',this.value)">',{key:'to',hidden:one,err:'Pick an end date on or after the start date.'})
        +'<div class="ep-form-group ep-form-full"><div class="aa-days" id="aa-days">'+aaDaysLine()+'</div></div>'
      +'</div>'
    +'</section>'

    +'<section class="ep-form-card">'
      +'<div class="aa-sec-title">Notify</div>'
      +'<p class="aa-sec-sub">Who receives the application. Your reporting manager approves it; anyone in CC is kept informed.</p>'
      +'<div class="ep-form-grid">'
        +aaField('To',true,aaChipsHTML('mailTo',f.mailTo,'Email address'),{key:'mailTo',hint:'Type an email and press Enter.',err:'Add at least one recipient.'})
        +aaField('CC',false,aaChipsHTML('mailCc',f.mailCc,'Enter email'),{key:'mailCc'})
      +'</div>'
    +'</section>'

    +'<section class="ep-form-card">'
      +'<div class="ep-form-grid">'
        +aaField('Reason / Description',true,'<textarea class="ep-form-input" id="aa-reason" maxlength="500" placeholder="Leave reason" oninput="aaForm.reason=this.value;aaClearErr(\'reason\')">'+aaEsc(f.reason)+'</textarea>',{key:'reason',full:true})
      +'</div>'
    +'</section>'

    +'<div class="aa-foot">'
      +'<button class="ep-cancel-btn" onclick="closeApplyApplication()">Cancel</button>'
      +'<button class="ep-save-btn" onclick="aaSubmit()">Submit</button>'
    +'</div>'
  +'</div>';
}

/* How long the request is, in the words the balance is kept in. */
function aaWorkingDays(from,to){
  if(!from||!to||to<from)return 0;
  let n=0;const d=new Date(from+'T00:00:00'),end=new Date(to+'T00:00:00');
  for(;d<=end;d.setDate(d.getDate()+1)){
    const k=d.getFullYear()+'-'+aaPad(d.getMonth()+1)+'-'+aaPad(d.getDate());
    if(!aaClosedDay(k))n++;
  }
  return n;
}
function aaDaysLine(){
  const f=aaForm;
  if(!f||!f.from)return '';
  if(f.days==='one'){
    const closed=aaClosedDay(f.from);
    if(closed)return '<span>That date is a <b>'+aaEsc(closed.label)+'</b> &mdash; no working time is taken.</span>';
    const n=AA_HOURS_DAYS[f.hours]||1;
    return '<span>Duration: <b>'+n+' day'+(n===1?'':'s')+'</b>'+(n<1?' ('+f.hours+')':'')+'</span>';
  }
  if(!f.to)return '';
  const n=aaWorkingDays(f.from,f.to);
  return '<span>Duration: <b>'+n+' working day'+(n===1?'':'s')+'</b> &middot; weekends and holidays are not counted</span>';
}

/* ── Field handlers ── */
function aaCSVal(id){
  const t=document.querySelector('[data-csid="'+id+'"]');
  return t&&!t.classList.contains('cs-placeholder')?t.querySelector('.cs-value').textContent:'';
}
function aaSync(){
  if(!aaForm)return;
  if(aaAdmin)aaForm.emp=aaCSVal('aa-emp');
  aaForm.type=aaCSVal('aa-type');
  aaForm.leaveType=aaCSVal('aa-leave-type');
  aaForm.hours=aaCSVal('aa-hours')||'Full Day';
  const r=document.getElementById('aa-reason');if(r)aaForm.reason=r.value;
  ['mailTo','mailCc'].forEach(function(k){aaChipCommit(k,true);});
}
/* apCS hook: a pick in any of the three dropdowns. */
function aaPick(val,csid){
  aaSync();
  if(csid==='aa-type'||csid==='aa-hours')aaRepaint();
  else if(csid==='aa-leave-type'||csid==='aa-emp')aaRefreshBal();   // the balance left in that type / for that person
  aaClearErr(csid==='aa-emp'?'emp':csid==='aa-type'?'type':csid==='aa-leave-type'?'leaveType':'hours');
}
function aaSetDays(v){aaSync();aaForm.days=v;if(v==='one')aaForm.to='';aaRepaint();}
function aaSetDate(which,v){
  aaForm[which]=v;
  if(which==='from'&&aaForm.to&&aaForm.to<v)aaForm.to='';
  const to=document.getElementById('aa-to');if(to){to.min=aaForm.from;to.value=aaForm.to;}
  const line=document.getElementById('aa-days');if(line)line.innerHTML=aaDaysLine();
  if(which==='from')aaRefreshBal();   // the monthly figure follows the month picked
  aaClearErr(which);
}
function aaClearErr(key){const g=document.getElementById('aaf-'+key);if(g)g.classList.remove('is-invalid');}

/* ── Email chips ── */
function aaChipCommit(key,quiet){
  const inp=document.getElementById('aa-'+key+'-inp');if(!inp||!aaForm)return true;
  const vals=inp.value.split(/[,;\s]+/).map(function(v){return v.trim();}).filter(Boolean);
  if(!vals.length)return true;
  const bad=vals.filter(function(v){return !AA_EMAIL.test(v);});
  if(bad.length){
    if(!quiet)showToast('Check the email address','error','“'+aaEsc(bad[0])+'” is not a valid email.');
    return false;
  }
  vals.forEach(function(v){if(aaForm[key].indexOf(v)<0)aaForm[key].push(v);});
  inp.value='';
  return true;
}
function aaChipKey(e,key){
  if(e.key==='Enter'||e.key===','||e.key===';'){
    e.preventDefault();
    if(aaChipCommit(key)){
      aaSync();aaRepaint();
      const n=document.getElementById('aa-'+key+'-inp');if(n)n.focus();
      aaClearErr(key);
    }
  }else if(e.key==='Backspace'&&!e.target.value&&aaForm[key].length){
    aaSync();aaForm[key].pop();aaRepaint();
    const n=document.getElementById('aa-'+key+'-inp');if(n)n.focus();
  }
}
function aaChipRemove(key,i){aaSync();aaForm[key].splice(i,1);aaRepaint();}

/* ── Submit ── */
function aaSubmit(){
  aaSync();
  const f=aaForm,isLeave=f.type==='Leave',one=f.days==='one',bad=[];
  if(aaAdmin&&!aaEmp())bad.push('emp');
  if(!f.type)bad.push('type');
  if(isLeave&&!f.leaveType)bad.push('leaveType');
  if(!f.from)bad.push('from');
  if(!one&&(!f.to||f.to<f.from))bad.push('to');
  if(!f.mailTo.length)bad.push('mailTo');
  if(!f.reason.trim())bad.push('reason');
  document.querySelectorAll('.aa-wrap .ep-form-group.is-invalid').forEach(function(g){g.classList.remove('is-invalid');});
  bad.forEach(function(k){const g=document.getElementById('aaf-'+k);if(g)g.classList.add('is-invalid');});
  if(bad.length){
    const first=document.getElementById('aaf-'+bad[0]);if(first)first.scrollIntoView({behavior:'smooth',block:'center'});
    showToast('Complete the required fields','error',bad.length+' field'+(bad.length===1?' needs':'s need')+' attention.');
    return;
  }
  if(isLeave&&!aaShortOk&&aaShortCheck())return;
  aaShortOk=false;
  const what=isLeave?f.leaveType:f.type;
  const when=one?aaFmtDay(f.from)+(isLeave&&f.hours!=='Full Day'?' ('+f.hours+')':''):aaFmtDay(f.from)+' – '+aaFmtDay(f.to);
  if(aaAdmin){
    const e=aaEmp();
    if(isLeave)aaFileLeave(e,f,one);
    closeApplyApplication();
    showToast('Application submitted','success',e.name+' · '+what+' · '+when);
    return;
  }
  closeApplyApplication();
  showToast('Application submitted','success',what+' · '+when+' · sent to '+f.mailTo[0]+(f.mailTo.length>1?' +'+(f.mailTo.length-1):''));
}
/* Admin mode: the request lands on the Leave Requests listing, Pending, the
   same record shape the listing's rows already have. */
function aaFileLeave(e,f,one){
  if(typeof allLeavesData==='undefined')return;
  const dmy=function(d){const p=String(d||'').split('-');return p.length===3?p[2]+'-'+p[1]+'-'+p[0]:'--';};
  const newId=allLeavesData.length?Math.max.apply(null,allLeavesData.map(function(x){return x.id;}))+1:1;
  const leaveIdNum=allLeavesData.length?Math.max.apply(null,allLeavesData.map(function(x){return parseInt(x.leaveId)||0;}))+1:2100;
  const prev=allLeavesData.find(function(l){return l.name===e.name&&l.email;});
  if(typeof lpLanded==='function')lpLanded('all-leaves',newId);
  const now=new Date();
  allLeavesData.unshift({
    id:newId,empId:e.empId&&e.empId!=='—'?e.empId:'—',name:e.name,
    leaveId:String(leaveIdNum),leaveType:f.leaveType,
    leaveFrom:dmy(f.from),leaveTo:dmy(one?f.from:f.to),
    leaveHours:one?f.hours:'Full Day',
    description:f.reason.trim(),email:prev?prev.email:f.mailTo[0],
    attachments:[],
    appliedDate:now.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})+' '+now.toLocaleTimeString(),
    createdBy:(typeof CURRENT_USER!=='undefined'?CURRENT_USER:'Admin'),status:'Pending',subStatus:'Unpaid'
  });
}

/* ── Not enough leave ────────────────────────────────────────────────────
   Submit checks the balance OF THE LEAVE TYPE PICKED, not leave in general:
   no Sick Leave left still lets Casual Leave through. Three cases:
     · none left in that type                 → "No Sick Leave left"
     · some left, fewer than asked (1 vs 2)   → "Not enough Casual Leave"
     · a date in the NEXT leave period        → no popup: the period renews
       on its own on 1 Jan, so the full entitlement is there again.
   The popup ("Leave Balance Exceeded") warns but does not block: Continue
   submits the request anyway, to be handled by the leave policy and approver.

   Demo switch "No leaves left" (profile menu, js/dash-preview.js) sets the
   current period's balances to AA_NOLEAVE_LEFT so all of this can be shown:
   Sick and Paid at 0, Casual at 1 (apply for 2 days to see the shortfall). */
let aaNoLeave=false;
const AA_NOLEAVE_LEFT={'Casual Leave':1,'Sick Leave':0,'Paid Leave':0};
let aaShort=null;   // the open popup: {type,left,need}
let aaShortOk=false;   // Continue pressed: submit without asking again

function aaRow(label,from){
  const t=(typeof LH_BAL_TYPES!=='undefined'?LH_BAL_TYPES:[]).find(function(x){return x.label===label;});
  const who=aaWho();
  if(!t||!who||typeof lbRows!=='function')return null;
  return lbRows(who,lhBalMonth(from)).find(function(x){return t.match.indexOf(x.type)>=0;})||null;
}
function aaNewPeriod(from){return !!from&&+from.slice(0,4)>LB_YEAR;}
/* Your balance in one type on the date asked for: {left,total}, nulls when
   the usual figures stand (lhTypeBal falls back to them). */
function aaLeft(label,from){
  const r=aaRow(label,from);
  if(!r)return {left:null,total:null};
  if(aaNewPeriod(from))return {left:r.yearly,total:r.yearly};   // renewed: nothing used yet
  if(aaNoLeave&&AA_NOLEAVE_LEFT[label]!=null)
    return {left:Math.min(AA_NOLEAVE_LEFT[label],r.yAvailable+r.cfBalance),total:r.yearly+r.cfOpen};
  return {left:null,total:null};
}
function aaLeftDays(label,from){
  const own=aaLeft(label,from);if(own.left!=null)return own.left;
  const r=aaRow(label,from);return r?r.yAvailable+r.cfBalance:null;
}
// Days the request takes off the balance.
function aaNeedDays(){
  const f=aaForm;
  if(f.days==='one')return aaClosedDay(f.from)?0:(AA_HOURS_DAYS[f.hours]||1);
  return aaWorkingDays(f.from,f.to);
}
// True when the popup opened (and Submit stops).
function aaShortCheck(){
  const f=aaForm,need=aaNeedDays();
  // A type your policy does not have (the tile reads "—") has nothing to take from.
  const missing=!aaRow(f.leaveType,f.from),left=missing?0:aaLeftDays(f.leaveType,f.from);
  if(left==null||need<=0||need<=left)return false;
  aaShort={type:f.leaveType,left:left,need:need,missing:missing};
  aaShortPaint();
  return true;
}
function aaShortPaint(){
  let host=document.getElementById('aa-short-modal');
  if(!aaShort){if(host)host.remove();return;}
  if(!host){host=document.createElement('div');host.id='aa-short-modal';document.body.appendChild(host);}
  const s=aaShort,d=function(n){return lbFmt(n)+' day'+(n===1?'':'s');};
  const x='<button class="ct-modal-close" onclick="aaShortClose()" title="Close"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>';
  const field=function(k,v,cls){return '<div class="ct-modal-field"><div class="ct-modal-flabel">'+k+'</div><div class="ct-modal-fval'+(cls?' '+cls:'')+'">'+v+'</div></div>';};
  host.innerHTML='<div class="ct-modal-overlay" onclick="aaShortClose()">'
    +'<div class="ct-modal aa-short" role="dialog" aria-modal="true" aria-labelledby="aa-short-t" onclick="event.stopPropagation()">'
      +'<div class="ct-modal-hdr"><span class="ct-modal-title" id="aa-short-t">Leave Balance Exceeded</span>'+x+'</div>'
      +'<p class="ct-modal-sub">Your available '+s.type+' balance is not sufficient for the selected dates. You can still continue with this leave request.</p>'
      +'<div class="ct-modal-grid">'
        +field('Leave Type',s.type)
        +field('Days Left',s.missing?'Not in policy':d(s.left),'aa-short-bad')
        +field('Days Requested',d(s.need))
      +'</div>'
      +'<div class="aa-short-note"><b>Note:</b><span>The request will still be submitted and will be handled as per the applicable leave policy and approval process.</span></div>'
      +'<div class="ct-modal-foot"><div class="ct-modal-btns">'
        +'<button class="btn-outline" onclick="aaShortChange()">Change Request</button>'
        +'<button class="btn-primary" onclick="aaShortContinue()">Continue</button>'
      +'</div></div>'
    +'</div></div>';
}
function aaShortClose(){aaShort=null;aaShortPaint();}
// The request goes ahead anyway; the leave policy and approver decide.
function aaShortContinue(){aaShortClose();aaShortOk=true;aaSubmit();}
// Back to the form, at the field most likely to change.
function aaShortChange(){
  const none=aaShort&&aaShort.left<=0;aaShortClose();
  const g=document.getElementById(none?'aaf-leaveType':(aaForm.days==='one'?'aaf-hours':'aaf-to'));
  if(g)g.scrollIntoView({behavior:'smooth',block:'center'});
}
