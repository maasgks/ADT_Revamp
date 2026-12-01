/* ══ FINANCE & ACCOUNTING ═══════════════════════════════════════════════════
   Rebuilt from the old OpenDhi Finance menus - Finance Business Partner,
   Finance Transaction Data and Finance Analytical Data, 22 pages in all -
   as eight:

   Time & Pay → Finance
     Business Partners  old Finance BP (list + Add). Each partner's Ledger tab
                        is its ledger.
     BP Groups          old BP Group (list + Add): parent and child groups,
                        shared with entities.
     Reports            old Trial Balance, Ledgers, Sales Report, Purchase
                        Report: one page, a segmented switch picks the report.
   Time & Pay → Accounting
     Planning Numbers   old Direct Expense + Direct Revenue Planning Numbers,
                        generated from contracts month by month (Run Script).
     Provisions         old Direct / Indirect × Expense (Account Payable) /
                        Revenue (Account Receivable) Provision - one listing.
     Payments & Receipts old Direct / Indirect Expense Payment and Revenue
                        Receipt - one listing.
     Vouchers           old Add Voucher Entries + All Voucher Entries.
     Banking            old Banking Process.

   Every variant the old menu split into pages (direct / indirect, expense /
   revenue) is a filter here, and the + Add form asks for it first.

   THE FLOW IS ONE CHAIN, linked by id. A contract gives a planning number
   each month; a direct provision is booked against one (its NF Type) and
   cannot exceed what it has left; an indirect provision is an overhead and
   needs none. A payment or receipt settles a provision (never more than is
   outstanding). A bank statement line is matched to the payment or receipt
   it is. Nothing further down can be cancelled out from under the things that
   depend on it - the Logs form says what is in the way.

   NOTHING IS TYPED THAT CAN BE DERIVED. Planning figures, totals after tax,
   provisioned-against-plan, outstanding, a partner's balance, the ledgers,
   the trial balance and the registers are all computed (finPostings reads
   approved records only), so they always agree. Approval freezes a document
   (Edit is offered while it is Pending only).

   Bank accounts are business partners of category Entity Bank - so a bank is
   added the same way as anyone else, and has a ledger like anyone else.

   ONE ENGINE, EIGHT CONFIGS. Every listing here is the standard one (filter
   bar + count tiles, .lp-table, right panel with Basic Details / Logs /
   History / Workflow, + Add popup), drawn by finBuild from a config - the
   same parts as Logistic Partners (js/logistic-bp.js) and Skills.

   Taken from the old screens: BP Group, Ledgers, Planning Numbers, the
   Provision listing and form, Payments and Receipts (incl. Multiple
   Provision Single Payment), Vouchers and its panel, Banking (All
   Transaction + Import). NOT KNOWN from them, so built from accounting
   practice: Transaction Type options, Revenue For options, the due date
   (30 days), Taxable on a payment read as TDS, the UK period (an April
   year, like India's). Everything is in INR (no currency rate). */

/* ── Reference data ────────────────────────────────────────────────────── */
const FIN_BP_CATS=['Third Party','Group BP','Director','Assets','VDBP','Statutory','Entity Bank','Vendor CBP','User CBP','Vendor GBP','User GBP',
  'Entity Indirect Sale','Entity Indirect Purchase','Entity Liability','Statutory Indirect','Entity Indirect Revenues'];
/* The entity whose books these are (the header's entity picker), and the
   entities a BP Group can be shared with. */
const FIN_ENTITY='Open Dhi Private Limited';
const FIN_ENTITIES=['Open Dhi Private Limited','ADT Global Services Pvt Ltd','ADT Sweden AB','Northwind Software','Epix Global'];
const FIN_BRANCHES=['Hyderabad','Bengaluru','Gurugram','Mumbai'];
/* Ledgers a provision debits (expense) or credits (revenue). Direct ones carry
   contract cost and billing - the NF Types of the planning numbers. */
const FIN_DIR_EXP=['Payroll Cost','Contractor Fees'];
const FIN_DIR_REV=['EOR Fees','Contractor Billing'];
const FIN_EXP_HEADS=['Office Rent','Cloud Hosting','Professional Fees','Travel','Telephone & Internet','Courier & Logistics','Depreciation','Bank Charges'];
const FIN_REV_HEADS=['Consulting Income','Interest Income','Training Income'];
/* Old Payment For (Category) - the same list the old Expense For offers. */
const FIN_EXP_FOR=['Salary','Incentive','Employee Expense','ICT','IBT','Others'];
const FIN_REV_FOR=['Indian Revenue','Overseas Revenue'];
const FIN_TDS=['1%','2%','5%','10%'];
/* Order codes: the first half of an NF Type (ORDER_MMYYYY). Direct ones are the contract number. */
const FIN_HEAD_CODE={'Office Rent':'ORNT','Cloud Hosting':'CHST','Professional Fees':'PFEE','Travel':'AEXP','Telephone & Internet':'TELE','Courier & Logistics':'CRLG',
  'Depreciation':'DEPR','Bank Charges':'BCHG','Consulting Income':'CINC','Interest Income':'IINC','Training Income':'TINC'};
function finCode(head){return FIN_HEAD_CODE[head]||String(head||'').replace(/[^A-Za-z]/g,'').slice(0,4).toUpperCase();}
/* 2026-11-30 → 112026, as the old NF Type and Period columns read. */
function finPer(iso){const p=String(iso||'').split('-');return p.length<2?'':p[1]+p[0];}
function finNf(order,iso){return order&&iso?order+'_'+finPer(iso):'';}
function finEmailOf(name){return String(name||'').toLowerCase().replace(/[^a-z ]/g,'').trim().replace(/\s+/g,'.')+'@opendhi.com';}
const FIN_TXN_TYPES=['Invoice','Reimbursement','Advance','Others'];
const FIN_GROUP_CUR='GBP';
/* Months a planning number can be for: FY 2026-27. */
const FIN_MONTHS=['2026-04','2026-05','2026-06','2026-07','2026-08','2026-09','2026-10','2026-11','2026-12','2027-01','2027-02','2027-03'];
const FIN_MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function finMonthLabel(ym){const p=String(ym||'').split('-');return p.length<2?'':FIN_MON[+p[1]-1]+' '+p[0];}
function finMonthOf(label){return FIN_MONTHS.find(function(m){return finMonthLabel(m)===label;})||'';}
const FIN_GST=['0%','5%','12%','18%','28%'];
const FIN_MODES=['NEFT','RTGS','IMPS','Cheque','UPI'];
const FIN_VCH_TYPES=['IBT','ICT','Journal'];
const FIN_VCH_NAMES={IBT:'Inter Bank Transfer',ICT:'Inter Company Transfer',Journal:'Journal'};
const FIN_SIDES=['Expense','Revenue'];
const FIN_NATURES=['Direct','Indirect'];
/* Ledgers that are not partners, with their group. Heads added from a form join these. */
const FIN_SYS_LEDGERS={'GST Input':'Duties & Taxes','GST Output':'Duties & Taxes','TDS Payable':'Duties & Taxes','TDS Receivable':'Current Assets','Office Equipment':'Fixed Assets','Share Capital':'Capital Account'};
FIN_DIR_EXP.forEach(function(h){FIN_SYS_LEDGERS[h]='Direct Expenses';});
FIN_DIR_REV.forEach(function(h){FIN_SYS_LEDGERS[h]='Direct Income';});
FIN_EXP_HEADS.forEach(function(h){FIN_SYS_LEDGERS[h]='Indirect Expenses';});
FIN_REV_HEADS.forEach(function(h){FIN_SYS_LEDGERS[h]='Indirect Income';});

const FIN_DOC_TILES=['Pending','Approved','Rejected','Cancelled'];
const FIN_DOC_MOVES={'Pending':['Approved','Rejected'],'Approved':['Cancelled'],'Rejected':['Pending'],'Cancelled':[]};
const FIN_DOC_LABELS={'Approved':'Approve','Rejected':'Reject','Cancelled':'Cancel','Pending':'Reopen for Review'};

const FIN_ICO={
  bp:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>',
  plan:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/></svg>',
  doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>',
  pay:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
  vch:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v16H4z"/><line x1="12" y1="4" x2="12" y2="20"/><line x1="4" y1="9" x2="20" y2="9"/></svg>',
  bank:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M3 10h18"/><path d="M12 3l9 7H3z"/><line x1="6" y1="10" x2="6" y2="21"/><line x1="10" y1="10" x2="10" y2="21"/><line x1="14" y1="10" x2="14" y2="21"/><line x1="18" y1="10" x2="18" y2="21"/></svg>',
  link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>',
  note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  trash:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>'
};

/* ── Small helpers ─────────────────────────────────────────────────────── */
function finPad(n,w){return String(n).padStart(w||4,'0');}
function finAmt(v){
  const n=Math.round((+v||0)*100)/100;
  return '₹'+n.toLocaleString('en-IN',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});
}
function finGbp(v){return '£'+(Math.round((+v||0)*100)/100).toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2});}
function finAddDays(iso,n){const d=cdParse(iso);if(!d)return '';d.setDate(d.getDate()+n);return cdISO(d);}
function finStamp(iso,time){return cdLabel(iso)+' | '+(time||'10:00:00 AM');}
function finGstPct(s){return parseFloat(String(s||'0'))||0;}
function finToday(){return cdISO(new Date());}
/* "₹1,20,000 Dr" - a balance says which side it sits on. */
function finDrCr(n){return Math.abs(n)<0.005?finAmt(0):finAmt(Math.abs(n))+(n>0?' Dr':' Cr');}
/* Next key within one series (DEN- vs DRN-, PAY- vs RCT-...). */
function finNextKey(list,same){return list.filter(same).reduce(function(m,x){return Math.max(m,x.key);},0)+1;}
function finByKey(list,label){
  const k=String(label||'').split(' · ')[0];
  return list.find(function(x){return x.status!=='Deleted'&&x.keyStr===k;})||null;
}

/* ══ ENGINE ═════════════════════════════════════════════════════════════════
   A config (finReg) gives the data, the columns, the filters, the form and
   the panel's own parts; the engine draws the standard listing around them.
   Form fields: {k, label, kind: text|money|sel|date|area|custom, opts(d),
   ph, req, full, show(d) (false = dimmed, with hint(d)), hook (repaint on
   pick), add: {list(d), noun} (+ Add on the label), html(d)/sync(d) for
   custom}. */
const FIN={},FIN_BY_PAGE={};
function finReg(c){
  c.st={q:'',f:{},statusF:'',sel:null,tab:'basic-details',editing:false,draft:null,orig:'',modal:false,addOpen:''};
  c.tiles=c.tiles||FIN_DOC_TILES;c.moves=c.moves||FIN_DOC_MOVES;c.labels=c.labels||FIN_DOC_LABELS;
  c.start=c.start||'Pending';
  c.data.forEach(function(r){r.keyStr=c.keyOf(r);});
  FIN[c.pre]=c;FIN_BY_PAGE[c.page]=c;
  const p=c.pre;
  window['finNav_'+p]=function(t){finNav(p,t);};
  window['finClose_'+p]=function(){finClose(p);};
  window['finHook_'+p]=function(){finHook(p);};
  window['finOpenAdd_'+p]=function(k){finOpenAdd(p,k);};
  window['finSaveAdd_'+p]=function(k){finSaveAdd(p,k);};
  window['finCancelAdd_'+p]=function(){finCancelInline(p);};
  supportPageMeta[c.page]={title:c.title,context:c.title,filters:[],columns:[],rows:[]};
  if(typeof LP_ROW_PREFIX!=='undefined')LP_ROW_PREFIX[c.page]=p;
  /* A listing can sit under several sidebar entries (c.pages: {page:title}),
     each opening it scoped by c.enter. */
  Object.keys(c.pages||{}).forEach(function(pg){FIN_BY_PAGE[pg]=c;supportPageMeta[pg]={title:c.pages[pg],context:c.pages[pg],filters:[],columns:[],rows:[]};
    if(typeof LP_ROW_PREFIX!=='undefined')LP_ROW_PREFIX[pg]=p;});
  if(typeof rlRegister==='function')rlRegister(c.page,{pre:p,
    rec:function(id){return finRec(p,Number(id));},
    status:function(r){return r.status;},
    moves:function(r){return finMoves(p,r);},
    label:function(v){return c.labels[v]||v;},
    save:function(id){finSaveLog(p,Number(id));},
    count:function(r){return (r.logs||[]).length;},
    open:function(id){finOpen(p,Number(id));},
    logs:function(id){finOpen(p,Number(id),'logs');},
    sub:function(r){return r.keyStr+' &middot; '+sbEsc(c.name(r));}});
  sbDraftReg(p,{dirty:function(){
      const s=c.st;if(!s.editing||s.modal)return false;
      finSync(p);return JSON.stringify(s.draft)!==s.orig;},
    drop:function(){finDropEdit(p);}});
  return c;
}
function finOnPage(c){return page===c.page||!!(c.pages&&c.pages[page]);}
function finRec(p,id){return FIN[p].data.find(function(x){return x.id===id;})||null;}
function finLive(p){return FIN[p].data.filter(function(x){return x.status!=='Deleted';});}
/* A config may list only some records (c.listed) and open the rest from a
   row's panel; c.rowOf(id) names the row that stands for a record. */
function finListed(p){const c=FIN[p];return finLive(p).filter(function(r){return !c.listed||c.listed(r);});}
function finRowOf(p,id){const c=FIN[p];return c.rowOf?c.rowOf(id):id;}
/* blockMove may depend on the record (a deal's next stage). tileOf groups statuses
   into tiles (a deal's stages into its main status). */
function finBlockMove(c,r){return typeof c.blockMove==='function'?c.blockMove(r):c.blockMove;}
function finTileOf(c,r){return c.tileOf?c.tileOf(r):r.status;}
function finMoves(p,r){
  const c=FIN[p],block=c.blockers?c.blockers(r):[],bm=finBlockMove(c,r);
  return (c.moves[r.status]||[]).filter(function(m){return !(block.length&&m===bm);});
}

/* ── Filters ───────────────────────────────────────────────────────────── */
function finRows(p){
  const c=FIN[p],s=c.st,n=String(s.q||'').trim().toLowerCase();
  const out=finListed(p).filter(function(r){
    if(s.statusF&&finTileOf(c,r)!==s.statusF)return false;
    for(let i=0;i<c.filters.length;i++){const f=c.filters[i],v=s.f[f.id];if(v&&f.get(r)!==v)return false;}
    if(n&&(r.keyStr+' '+c.hay(r)).toLowerCase().indexOf(n)<0)return false;
    return true;
  });
  return c.order?c.order(out):out;
}
/* Export: the rows the filters show, every column (the listing shows fewer). */
function finExport(p){
  const c=FIN[p],rows=finRows(p);
  const esc=function(v){v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;};
  const text=[c.csv.head].concat(rows.map(c.csv.row)).map(function(r){return r.map(esc).join(',');}).join('\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text],{type:'text/csv'}));
  a.download=c.page+'-'+finToday()+'.csv';
  document.body.appendChild(a);a.click();a.remove();
  showToast('Exported','success',rows.length+' '+c.plural+' in '+a.download);
}
function finApply(p){
  const c=FIN[p],s=c.st;
  c.filters.forEach(function(f){if(!(f.hide&&f.hide()))s.f[f.id]=getCSValue(p+'-f-'+f.id);});
  s.q=lpSearchValue(p+'-f-q');s.sel=null;renderADTPage();
}
function finReset(p){const s=FIN[p].st;s.q='';s.f={};s.statusF='';s.sel=null;renderADTPage();}
function finStat(p,v){const s=FIN[p].st;s.statusF=s.statusF===v?'':v;s.sel=null;renderADTPage();}

/* ── Panel ─────────────────────────────────────────────────────────────── */
function finDropEdit(p){const s=FIN[p].st;s.editing=false;s.draft=null;s.addOpen='';s.kidAdd=false;}
function finOpen(p,id,tab){
  const c=FIN[p],s=c.st;
  if(!finOnPage(c)){navigatePage(c.page);setTimeout(function(){finOpen(p,id,tab);},0);return;}
  if(s.sel!=null&&s.sel!==id&&sbLeaveGuard(p,function(){finOpen(p,id,tab);}))return;
  if(s.sel!==id)finDropEdit(p);
  s.tab=tab||sbKeepTab(s.sel,s.tab);s.sel=id;
  const sb=document.getElementById(p+'-split-sb');
  if(!sb){renderADTPage();return;}
  sb.classList.add('open');
  isbTab(p,function(){return finRender(p);});
  document.querySelectorAll('.'+p+'-row').forEach(function(r){r.classList.toggle('lp-row-selected',r.id===p+'-row-'+finRowOf(p,id));});
}
function finClose(p){
  const s=FIN[p].st;
  if(sbLeaveGuard(p,function(){finClose(p);}))return;
  finDropEdit(p);s.sel=null;
  const sb=document.getElementById(p+'-split-sb');if(sb)sb.classList.remove('open');
  document.querySelectorAll('.'+p+'-row').forEach(function(r){r.classList.remove('lp-row-selected');});
}
function finNav(p,t){
  const s=FIN[p].st;
  if(s.editing&&!sbHasDraft(p))finDropEdit(p);
  s.tab=t;isbTab(p,function(){return finRender(p);});
}
/* Jump to a record on another listing (a provision's plan, a payment's provision). */
function finGo(p,id,tab){
  const c=FIN[p];finReset(p);
  const at=finRows(p).findIndex(function(r){return r.id===finRowOf(p,id);});
  if(at>=0)lpLandedAt(c.page,at);
  c.st.sel=id;c.st.tab=tab||'basic-details';
  if(!finOnPage(c))navigatePage(c.page);else renderADTPage();
}
function finLink(p,r){return r?'<a class="rb-link" onclick="event.stopPropagation();finGo(\''+p+'\','+r.id+')">'+r.keyStr+'</a>':'—';}

/* Seeded logs: added as the start status, then the decisions that got the
   record to where it is. */
function finSeedLogs(p,r){
  if(r.logs&&r.logs.length)return r.logs;
  const c=FIN[p],parts=String(r.createdAt).split(' | '),d=parts[0];
  const path=(c.path&&c.path[r.status])||[];
  const fx=[{date:d,time:parts[1]||'10:00:00 AM',user:r.createdBy,status:c.start,action:c.noun+' added'+(c.start==='Pending'?', waiting for approval.':'.')}];
  path.forEach(function(st,i){fx.unshift({date:d,time:['03:00:00 PM','05:30:00 PM'][i]||'06:00:00 PM',user:c.approver||'Shaun Test1',status:st,action:(c.notes&&c.notes(r,st))||st+'.'});});
  return seedLogs(r,fx);
}
function finRender(p){
  const c=FIN[p],s=c.st,r=finRec(p,s.sel);if(!r)return '';
  const extra=(c.tabs||[]).filter(function(t){return !t.show||t.show(r);}).map(function(t){return {id:t.id,label:typeof t.label==='function'?t.label(r):t.label};});
  const tabs=[{id:'basic-details',label:'Basic Details'}].concat(extra,[{id:'logs',label:'Logs'},{id:'history',label:'History'},{id:'workflow',label:'Workflow'}]);
  if(!tabs.some(function(t){return t.id===s.tab;}))s.tab='basic-details';
  const tabBar=axTabBar(p,tabs,s.tab,'finNav_'+p,'finClose_'+p);
  const h=c.hero(r),canEdit=!c.canEdit||c.canEdit(r);
  const hero=function(editing){return sbHero({icon:h.icon,name:sbEsc(c.name(r)),meta:h.meta,
    status:axBadge(statusTone(r.status),r.status),editing:editing,onEdit:canEdit&&!editing?'finStartEdit(\''+p+'\')':null});};
  let body='';
  if(s.tab==='basic-details'&&s.editing){
    body=hero(true)+axInlineFormHTML(finFieldsHTML(p),'finCancelEdit(\''+p+'\')','finSaveEdit(\''+p+'\')')+finLockedHTML(p,r);
  }else if(s.tab==='basic-details'){
    body=hero(false)+(c.lockNote&&!canEdit?'<div class="fin-lock">'+c.lockNote(r)+'</div>':'')
      +'<div class="lp-sb-detail-grid">'+c.detail(r)
      +axField(AX_ICO.fUser,'Created By',sbEsc(r.createdBy))
      +axField(AX_ICO.fCal,'Created At',String(r.createdAt).replace(' | ',', '))
      +'</div>'+(c.detailAfter?c.detailAfter(r):'');
  }else if(s.tab==='logs'){
    const block=c.blockers?c.blockers(r):[];
    const sub=(c.logSub?c.logSub(r):'Change this '+c.noun.toLowerCase()+'\'s status and say why.')
      +(block.length&&(c.moves[r.status]||[]).indexOf(finBlockMove(c,r))>=0?' '+(c.blockMsg?c.blockMsg(r,block):(c.labels[finBlockMove(c,r)]||finBlockMove(c,r))+' is available once nothing depends on it - '+block.join(' and ')+' still '+(block.length===1&&/^1 /.test(block[0])?'does':'do')+'.'):'');
    /* With every move blocked the log view shows no form, so say why above it. */
    const why=!finMoves(p,r).length&&block.length?'<div class="fin-lock">'+(c.blockMsg?c.blockMsg(r,block):(c.labels[finBlockMove(c,r)]||finBlockMove(c,r))+' is waiting on '+block.join(' and ')+'.')+'</div>':'';
    body=why+lpLogsView(finSeedLogs(p,r),skLogFormHTML(p,r,finMoves(p,r),sub,'finSaveLog(\''+p+'\','+r.id+')','finNav_'+p),{labels:c.labels});
  }else if(s.tab==='history'){
    body=sbHistoryHTML(r);
  }else if(s.tab==='workflow'){
    const done=wfDoneFromLogs(finSeedLogs(p,r),function(st){return c.noun+' '+st;});
    body=wfTimelineHTML(wfPlan(done,(c.left&&c.left[r.status])||[]));
  }else{
    const t=(c.tabs||[]).find(function(x){return x.id===s.tab;});
    body=t?t.html(r):'';
  }
  /* A config whose rows stand for other records too (a child group under its
     parent row) draws its own header on every tab, so the panel never borrows
     the selected row's. */
  if(c.heroAll&&s.tab!=='basic-details')body=sbHero({icon:h.icon,name:sbEsc(c.name(r)),meta:h.meta,status:axBadge(statusTone(r.status),r.status)})+body;
  return tabBar+'<div class="lp-isb-body">'+body+'</div>';
}
/* While editing, everything Basic Details shows that the form does not
   change stays in view below it, read only - the form only carries the
   fields that may change, and the rest should not vanish meanwhile. */
function finLockedHTML(p,r){
  const c=FIN[p],d=c.st.draft||{},norm=function(t){return String(t).replace(/<[^>]*>/g,'').replace(/\*/g,'').trim().toLowerCase();};
  const inForm={};
  c.form.forEach(function(f){if(f.kind==='section'||f.edit===false||(f.hide&&f.hide(d)))return;inForm[norm(finLab(f,d))]=1;});
  let html='<div class="lp-sb-detail-grid">'+c.detail(r)
    +axField(AX_ICO.fUser,'Created By',sbEsc(r.createdBy))
    +axField(AX_ICO.fCal,'Created At',String(r.createdAt).replace(' | ',', '))
    +'</div>'+(c.detailAfter?c.detailAfter(r):'');
  html=html.replace(/<div class="lp-sb-field-card[^"]*">[\s\S]*?<div class="lp-sb-field-label">([\s\S]*?)<\/div>[\s\S]*?<\/div><\/div><\/div>/g,
    function(m,lab){return inForm[norm(lab)]?'':m;});
  /* A section whose fields are all in the form goes too. */
  html=html.replace(/<div class="lp-sb-view-header[^"]*"><span[^>]*>[^<]*<\/span><\/div><div class="lp-sb-detail-grid"><\/div>/g,'');
  if(!/lp-sb-field-card/.test(html))return '';
  return '<div class="lp-sb-view-header fin-gap"><span class="lp-sb-section-title">Other Details</span><span class="ax-sub">Read only</span></div>'+html;
}
function finSaveLog(p,id){
  const c=FIN[p],r=finRec(p,id);if(!r)return;
  finSeedLogs(p,r);
  const was=r.status;
  if(!lpCommitLog(r,p+'-log-status-sel',p+'-log-comment-inp',r.logs))return;
  if(c.afterMove)c.afterMove(r,was,r.status);
  renderADTPage();
  showToast('Log added','success',r.keyStr+' is now '+r.status+'.');
}

/* ── The form: + Add and the panel's Edit share it ─────────────────────── */
function finShown(f,d){return !f.show||f.show(d);}
function finLab(f,d){return typeof f.label==='function'?f.label(d):f.label;}
/* Field kinds beyond the plain ones: section (a heading row, as the old
   forms grouped them), seg (No / Yes and other short picks), calc (worked
   out from the other fields, never typed), ms (pick several). */
function finFieldsHTML(p){
  const c=FIN[p],s=c.st,d=s.draft;
  return c.form.map(function(f){
    if(f.edit===false&&!s.modal)return '';
    if(f.hide&&f.hide(d))return '';
    const lab=finLab(f,d);
    if(f.kind==='section')return finShown(f,d)?'<div class="ep-form-group ep-form-full fin-fsec"><div class="policy-section-title">'+lab+'</div></div>':'';
    const id=p+'-e-'+f.k,on=finShown(f,d),req=typeof f.req==='function'?f.req(d):f.req;
    const label=f.add?axAddLabel(lab,req,f.k,'finOpenAdd_'+p)
      :'<label class="ep-form-label"'+(f.kind==='text'||f.kind==='money'?' for="'+id+'"':'')+'>'+lab+(req?' <span class="req">*</span>':'')+'</label>';
    let ctl='';
    const v=d[f.k]==null?'':d[f.k];
    if(f.kind==='sel'){
      const opts=f.opts(d);
      /* A dimmed field still shows what it inherits (a direct provision's partner, from its plan). */
      ctl=axCS(id,opts,on?v:'',on?(f.ph||'Select '+lab):(v||(f.hint?f.hint(d):f.ph||'Select '+lab)),f.hook?'finHook_'+p:undefined);
    }else if(f.kind==='seg'){
      ctl='<div class="segmented is-compact fin-seg">'+f.opts(d).map(function(o){
        return '<button type="button" class="seg-btn'+(v===o?' active':'')+'" onclick="finSeg(\''+p+'\',\''+f.k+'\',\''+attrSafe(o)+'\')">'+o+'</button>';}).join('')+'</div>';
    }else if(f.kind==='calc'){
      ctl='<div class="ep-form-input fin-calc" id="'+id+'">'+f.calc(d)+'</div>';
    }else if(f.kind==='ms'){
      ctl=apMS(id,f.opts(d),Array.isArray(v)?v:[],f.ph||'Select '+lab);
    }else if(f.kind==='date'){
      ctl=apCD(id,v,'dd-mm-yyyy',f.hook?'finHook_'+p:undefined);
    }else if(f.kind==='money'){
      ctl='<div class="ax-currency"><span>₹</span><input class="ep-form-input" id="'+id+'" type="number" min="0" step="0.01" value="'+attrSafe(v)+'" placeholder="'+attrSafe(f.ph||'0')+'" oninput="finRecalc(\''+p+'\')"></div>';
    }else if(f.kind==='area'){
      ctl='<textarea class="ep-form-input ax-notes" id="'+id+'" placeholder="'+attrSafe(f.ph||'')+'">'+attrSafe(v)+'</textarea>';
    }else if(f.kind==='custom'){
      ctl=f.html(d,p);
    }else{
      ctl='<input class="ep-form-input" id="'+id+'" value="'+attrSafe(v)+'" placeholder="'+attrSafe(f.ph||'')+'">';
    }
    if(f.note)ctl+='<div class="fin-note">'+f.note(d)+'</div>';
    if(f.add)ctl+=axInlineAdd(p,f.k,s.addOpen,f.add.noun+' Name','finSaveAdd_'+p,'finCancelAdd_'+p);
    const inner=label+ctl;
    return '<div class="ep-form-group'+(f.full?' ep-form-full':'')+'">'+(on?inner:'<div class="exp-dim">'+inner+'</div>')+'</div>';
  }).join('');
}
function finSync(p){
  const c=FIN[p],d=c.st.draft;if(!d)return;
  c.form.forEach(function(f){
    const id=p+'-e-'+f.k;
    if(f.kind==='section'||f.kind==='seg'||f.kind==='calc')return;
    if(f.kind==='ms'){if(document.getElementById('msw-'+id))d[f.k]=getMSValue(id);return;}
    if(f.kind==='sel'){if(document.getElementById('csw-'+id))d[f.k]=getCSValue(id);}
    else if(f.kind==='date'){const el=document.getElementById(id);if(el)d[f.k]=el.value;}
    else if(f.kind==='custom'){if(f.sync)f.sync(d,p);}
    else{const el=document.getElementById(id);if(el)d[f.k]=el.value.trim();}
  });
}
function finHook(p){finSync(p);const c=FIN[p];if(c.onChange)c.onChange(c.st.draft);renderADTPage();}
function finSeg(p,k,v){finSync(p);const c=FIN[p];c.st.draft[k]=v;if(c.onChange)c.onChange(c.st.draft);renderADTPage();}
/* Calculated fields follow the figures as they are typed. */
function finRecalc(p){
  const c=FIN[p];if(!c.st.draft||!c.form.some(function(f){return f.kind==='calc';}))return;
  finSync(p);
  c.form.forEach(function(f){if(f.kind!=='calc')return;const el=document.getElementById(p+'-e-'+f.k);if(el)el.innerHTML=f.calc(c.st.draft);});
}
function finOpenAdd(p,k){finSync(p);const s=FIN[p].st;s.addOpen=s.addOpen===k?'':k;renderADTPage();axFocus(p+'-new-'+k);}
function finCancelInline(p){finSync(p);FIN[p].st.addOpen='';renderADTPage();}
function finSaveAdd(p,k){
  const c=FIN[p],s=c.st,f=c.form.find(function(x){return x.k===k;});if(!f||!f.add)return;
  const el=document.getElementById(p+'-new-'+k),val=el?el.value.trim():'';
  if(!val){showToast('Enter a name first','error');if(el)el.focus();return;}
  if(/['"]/.test(val)){showToast('Quotes are not allowed in a name','error');return;}
  finSync(p);
  const list=f.add.list(s.draft),twin=list.find(function(x){return x.toLowerCase()===val.toLowerCase();});
  if(twin){s.draft[k]=twin;showToast(twin+' already exists','info','It has been selected for you.');}
  else{list.push(val);if(f.add.after)f.add.after(val,s.draft);s.draft[k]=val;showToast(f.add.noun+' added','success','"'+val+'" is now an option.');}
  s.addOpen='';renderADTPage();
}
/* Required fields first (only those not dimmed), then the config's own rules. */
function finCheck(p,d,self){
  const c=FIN[p];
  for(let i=0;i<c.form.length;i++){
    const f=c.form[i];
    if(f.edit===false&&self)continue;
    if(f.kind==='section'||f.kind==='calc'||(f.hide&&f.hide(d)))continue;
    const req=typeof f.req==='function'?f.req(d):f.req;
    if(req&&finShown(f,d)&&f.kind!=='custom'&&!String(d[f.k]==null?'':d[f.k]).trim()){showToast(finLab(f,d)+' is required','error');return false;}
    if(f.kind==='money'&&finShown(f,d)&&d[f.k]!==''&&d[f.k]!=null&&!(parseFloat(d[f.k])>=0)){showToast(finLab(f,d)+' must be a number','error');return false;}
  }
  const err=c.check?c.check(d,self):null;
  if(err){showToast(err[0],'error',err[1]);return false;}
  return true;
}
function finStartEdit(p){
  const c=FIN[p],s=c.st,r=finRec(p,s.sel);if(!r)return;
  s.editing=true;s.draft=c.draftOf(r);s.orig=JSON.stringify(s.draft);renderADTPage();
}
function finCancelEdit(p){finDropEdit(p);renderADTPage();}
function finSaveEdit(p){
  const c=FIN[p],s=c.st,r=finRec(p,s.sel);if(!r||!s.draft)return;
  finSync(p);
  if(!finCheck(p,s.draft,r))return;
  Object.assign(r,c.make(s.draft,r));r.keyStr=c.keyOf(r);
  finDropEdit(p);renderADTPage();
  showToast(c.noun+' updated','success',r.keyStr+' saved.');
}
function finStartAdd(p){
  const c=FIN[p],s=c.st;
  if(!finOnPage(c))navigatePage(c.page);
  finDropEdit(p);s.draft=c.blank(s.f);s.modal=true;renderADTPage();
}
function finCancelAdd(p){const s=FIN[p].st;s.modal=false;s.draft=null;s.addOpen='';renderADTPage();}
function finModalHTML(p){
  const c=FIN[p];
  return '<div class="ct-modal-overlay">'
    +'<div class="ct-modal ct-modal--form ax-modal" onclick="event.stopPropagation()">'
    +'<div class="ct-modal-hdr"><span class="ct-modal-title">'+(c.addTitle||'Add '+c.noun)+'</span>'
      +'<button class="ct-modal-close" onclick="finCancelAdd(\''+p+'\')">'+AX_ICO.x+'</button></div>'
    +'<p class="ct-modal-sub">'+c.addSub+' Fields marked <span class="req">*</span> are required.</p>'
    +'<div class="ep-form-grid">'+finFieldsHTML(p)+'</div>'
    +'<div class="ct-modal-foot"><div class="ct-modal-btns">'
      +'<button class="ep-cancel-btn" onclick="finCancelAdd(\''+p+'\')">Cancel</button>'
      +(c.addAlt?'<button class="btn-outline" onclick="'+c.addAlt.call+'">'+c.addAlt.label+'</button>':'')
      +'<button class="ep-save-btn" onclick="finSubmitAdd(\''+p+'\')">'+(c.addBtn||'Add '+c.noun)+'</button>'
    +'</div></div></div></div>';
}
function finSubmitAdd(p){
  const c=FIN[p],s=c.st;
  finSync(p);
  if(!finCheck(p,s.draft,null))return;
  if(c.submit){c.submit(s.draft);return;}
  const st=stampNow(),id=c.data.reduce(function(m,x){return Math.max(m,x.id);},0)+1;
  const key=c.data.reduce(function(m,x){return Math.max(m,x.key);},0)+1;
  const r=Object.assign({id:id,key:key,status:c.start,createdBy:CURRENT_USER,createdAt:axStamp()},c.make(s.draft,null));
  r.keyStr=c.keyOf(r);
  r.logs=[{date:st.date,time:st.time,user:CURRENT_USER,status:c.start,action:c.noun+' added'+(c.start==='Pending'?', waiting for approval.':'.')}];
  c.data.unshift(r);
  lpLanded(c.page,r.id);
  s.modal=false;s.draft=null;s.statusF='';
  renderADTPage();
  showToast(c.noun+' added','success',r.keyStr+(c.start==='Pending'?' is Pending approval.':' added.'));
}

/* ── Listing ───────────────────────────────────────────────────────────── */
function finBuild(pg){
  const c=FIN_BY_PAGE[pg];if(c.enter)c.enter(pg);
  /* A listing can stand behind a gate (Calls: connect JustCall first), and put a block above its filters. */
  if(c.gate){const g=c.gate(pg);if(g)return g;}
  const p=c.pre,s=c.st,live=finListed(p),shown=finRows(p),selRow=s.sel==null?null:finRowOf(p,s.sel);
  if(s.sel&&!shown.some(function(r){return r.id===selRow;}))s.sel=null;
  const cols=c.cols.length+3;
  const pgn=listPage(c.page,[s.q,s.statusF].concat(c.filters.map(function(f){return s.f[f.id]||'';})).join('|'),
    shown.map(function(r,i){
      return '<tr class="'+p+'-row'+(s.sel!=null&&selRow===r.id?' lp-row-selected':'')+'" id="'+p+'-row-'+r.id+'" style="cursor:pointer" onclick="finOpen(\''+p+'\','+r.id+')">'
        +'<td class="lp-c-n">'+(i+1)+'</td>'
        +c.cols.map(function(col){return '<td'+(col.num?' class="fin-num"':'')+'>'+col.td(r)+'</td>';}).join('')
        +'<td>'+axBadge(statusTone(r.status),r.status)+'</td>'
        +'<td onclick="event.stopPropagation()">'+rowLogCell(c.page,r.id)+'</td></tr>';
    }),
    '<tr><td colspan="'+cols+'" style="padding:24px;text-align:center;color:var(--gray)">No '+c.plural+' match this filter.</td></tr>');
  return '<div class="lp-page">'
    +dashboardBackHTML()
    +(c.head?c.head():'')
    +'<div class="exp-top ec-top fin-top" style="display:flex;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:4px">'
    +'<div class="lp-filter-bar" style="flex:1;min-width:0;padding:0">'
    +'<div class="lp-filter-bar-label">Select Filter</div>'
    +'<div class="lp-filter-bar-row">'
    +lpSearchField(p+'-f-q',s.q,c.searchPh,'finApply(\''+p+'\')')
    +c.filters.filter(function(f){return !(f.hide&&f.hide());}).map(function(f){return apCS(p+'-f-'+f.id,f.opts(),s.f[f.id]||'',f.ph);}).join('')
    +clearFiltersBtn([s.q,s.statusF].concat(c.filters.map(function(f){return s.f[f.id]||'';})),'finReset(\''+p+'\')')
    +'<button class="lp-pill-search" onclick="finApply(\''+p+'\')">Search</button>'
    +(c.actions?c.actions.html():'')
    +'</div></div>'
    +'<div class="listing-stats">'+c.tiles.map(function(st){
      return skStatTile(s.statusF===st,st,live.filter(function(r){return finTileOf(c,r)===st;}).length,'finStat(\''+p+'\',\''+st+'\')');
    }).join('')+'</div></div>'
    +'<div class="lp-split-wrap ax-split-wrap" style="margin-top:14px" id="'+p+'-split-wrap"><div class="lp-split-main"><div class="lp-table-card" style="border:none;border-radius:0;box-shadow:none">'
    +'<table class="lp-table ax-table ec-table fin-table"><thead><tr><th>S. No</th>'
      +c.cols.map(function(col){return '<th'+(col.num?' class="fin-num"':'')+'>'+col.h+'</th>';}).join('')
      +'<th>Status</th><th>Action</th></tr></thead>'
    +'<tbody>'+pgn.rows+'</tbody></table>'
    +pgn.pager
    +'</div></div>'
    +skSplitHTML(p,!!s.sel,s.sel?sbRender(function(){return finRender(p);},p):'')
    +'</div></div>'
    +(s.modal?finModalHTML(p):'')+(c.extra?c.extra():'');
}
function finMain(t,sub,trunc){
  return '<div class="lp-c-main ax-c-link'+(trunc?' ax-c-trunc':'')+'" title="'+attrSafe(t)+'">'+sbEsc(t)+'</div>'+(sub!=null?'<div class="lp-c-sub">'+sub+'</div>':'');
}
function finPlain(t,sub){return '<div class="lp-c-plain'+(t?'':' is-none')+'">'+(t||'—')+'</div>'+(sub?'<div class="lp-c-sub">'+sub+'</div>':'');}
function finTable(head,rows,empty,numCols){
  if(!rows.length)return '<div class="lp-wf-empty">'+empty+'</div>';
  numCols=numCols||[];
  return '<div class="sb-hist-wrap"><table class="ax-hist fin-mini"><thead><tr>'+head.map(function(h,i){return '<th'+(numCols.indexOf(i)>=0?' class="fin-num"':'')+'>'+h+'</th>';}).join('')+'</tr></thead><tbody>'
    +rows.map(function(cells){return '<tr>'+cells.map(function(x,i){return '<td'+(numCols.indexOf(i)>=0?' class="fin-num"':'')+'>'+x+'</td>';}).join('')+'</tr>';}).join('')
    +'</tbody></table></div>';
}

/* ══ BP GROUPS ══════════════════════════════════════════════════════════════
   Old BP Group (list + Add). A group is a parent (a primary group such as
   Current Liabilities) or a child under one (Salary Payable). It is shared
   with one or more entities. Partners and system ledgers sit in a group;
   the trial balance and the Ledger report are read by group.
   Only parents are rows; children live in their parent's Child Groups tab.
   A group cannot go Inactive while partners, ledgers or child groups still
   sit in it; a rename carries through to all of them. */
function fgrSeed(id,key,level,name,parent,ents,status,by,at){
  return {id:id,key:key,level:level,name:name,parent:parent||'',entities:ents||[FIN_ENTITY],status:status,createdBy:by,createdAt:at};
}
const FIN_ALL_ENTS=FIN_ENTITIES.slice(0,3);
const finGroupData=[
  fgrSeed(19,721,'Child','Account Payable','Current Liabilities',null,'Pending','Syed Ayaz','24 Nov 2026 | 04:10:00 PM'),
  fgrSeed(18,720,'Child','Profit & Loss On Currency Exchange','Profit and Loss',FIN_ALL_ENTS,'Active','Shaun Test1','18 Nov 2026 | 06:45:06 PM'),
  fgrSeed(17,650,'Child','Petty Cash','Current Assets',null,'Inactive','Pardeep Singh','5 May 2026 | 11:00:00 AM'),
  fgrSeed(16,646,'Child','Directors','Capital Account',null,'Active','Shaun Test1','1 Apr 2026 | 09:00:00 AM'),
  fgrSeed(15,645,'Child','Credit Card Liability','Current Liabilities',FIN_ALL_ENTS,'Active','Shaun Test1','1 Apr 2026 | 09:00:00 AM'),
  fgrSeed(14,644,'Child','Salary Payable','Current Liabilities',FIN_ALL_ENTS,'Active','Shaun Test1','1 Apr 2026 | 09:00:00 AM'),
  fgrSeed(13,643,'Child','Duties & Taxes','Current Liabilities',FIN_ALL_ENTS,'Active','Shaun Test1','1 Apr 2026 | 09:00:00 AM'),
  fgrSeed(12,642,'Child','Sundry Creditors','Current Liabilities',FIN_ALL_ENTS,'Active','Shaun Test1','1 Apr 2026 | 09:00:00 AM'),
  fgrSeed(11,641,'Child','Bank Accounts','Current Assets',FIN_ALL_ENTS,'Active','Shaun Test1','1 Apr 2026 | 09:00:00 AM'),
  fgrSeed(10,640,'Child','Sundry Debtors','Current Assets',FIN_ALL_ENTS,'Active','Shaun Test1','1 Apr 2026 | 09:00:00 AM'),
  fgrSeed(9,609,'Parent','Profit and Loss','',FIN_ENTITIES,'Active','Shaun Test1','1 Apr 2026 | 08:30:00 AM'),
  fgrSeed(8,608,'Parent','Indirect Income','',FIN_ENTITIES,'Active','Shaun Test1','1 Apr 2026 | 08:30:00 AM'),
  fgrSeed(7,607,'Parent','Indirect Expenses','',FIN_ENTITIES,'Active','Shaun Test1','1 Apr 2026 | 08:30:00 AM'),
  fgrSeed(6,606,'Parent','Direct Income','',FIN_ENTITIES,'Active','Shaun Test1','1 Apr 2026 | 08:30:00 AM'),
  fgrSeed(5,605,'Parent','Direct Expenses','',FIN_ENTITIES,'Active','Shaun Test1','1 Apr 2026 | 08:30:00 AM'),
  fgrSeed(4,604,'Parent','Capital Account','',FIN_ENTITIES,'Active','Shaun Test1','1 Apr 2026 | 08:30:00 AM'),
  fgrSeed(3,603,'Parent','Fixed Assets','',FIN_ENTITIES,'Active','Shaun Test1','1 Apr 2026 | 08:30:00 AM'),
  fgrSeed(2,602,'Parent','Current Liabilities','',FIN_ENTITIES,'Active','Shaun Test1','1 Apr 2026 | 08:30:00 AM'),
  fgrSeed(1,601,'Parent','Current Assets','',FIN_ENTITIES,'Active','Shaun Test1','1 Apr 2026 | 08:30:00 AM')
];
function finGroup(name){return finGroupData.find(function(g){return g.status!=='Deleted'&&g.name===name;})||null;}
/* Tree order: each parent, then its children, oldest first. */
function finGroupTree(list){
  const byKey=function(a,b){return a.key-b.key;};
  const parents=list.filter(function(g){return g.level==='Parent';}).sort(byKey);
  const out=[];
  parents.forEach(function(pg){out.push(pg);list.filter(function(g){return g.level==='Child'&&g.parent===pg.name;}).sort(byKey).forEach(function(ch){out.push(ch);});});
  list.forEach(function(g){if(out.indexOf(g)<0)out.push(g);});
  return out;
}
/* Groups a partner can be put in: the active ones, in tree order. */
function finGroupNames(cur){
  return finGroupTree(finGroupData.filter(function(g){return g.status==='Active'||g.name===cur;})).map(function(g){return g.name;});
}
function finGroupParents(cur){return finGroupData.filter(function(g){return g.level==='Parent'&&(g.status==='Active'||g.name===cur);}).sort(function(a,b){return a.key-b.key;}).map(function(g){return g.name;});}
function finGroupMembers(g){
  return {bps:finBpData.filter(function(b){return b.status!=='Deleted'&&b.group===g.name;}),
    ledgers:Object.keys(FIN_SYS_LEDGERS).filter(function(l){return FIN_SYS_LEDGERS[l]===g.name;}),
    kids:finGroupData.filter(function(x){return x.status!=='Deleted'&&x.level==='Child'&&x.parent===g.name;})};
}
function finEntList(a){return sbEsc(a[0]||'')+(a.length>1?' <span class="ax-sub">+'+(a.length-1)+' more</span>':'');}
/* The listing shows parent groups only. A parent's Child Groups tab lists and
   adds its children; opening a child shows it in the same panel (a crumb
   leads back to the parent), with its own Basic Details, In This Group, Logs,
   History and Workflow - so a child is edited, activated and audited like
   any record without being a row. Searching for a child finds its parent. */
function finGroupKids(g){return finGroupData.filter(function(x){return x.status!=='Deleted'&&x.level==='Child'&&x.parent===g.name;}).sort(function(a,b){return a.key-b.key;});}
function finGroupUse(g){const m=finGroupMembers(g);return m.bps.length+m.ledgers.length;}
function fgrKidOpen(){FIN.fgr.st.kidAdd=true;renderADTPage();axFocus('fgr-kid-name');}
function fgrKidCancel(){FIN.fgr.st.kidAdd=false;renderADTPage();}
function fgrKidSave(pid){
  const pg=finRec('fgr',pid),el=document.getElementById('fgr-kid-name'),name=el?el.value.trim():'',ents=getMSValue('fgr-kid-ents');
  if(!pg)return;
  if(!name){showToast('Group Name is required','error');if(el)el.focus();return;}
  if(/['"]/.test(name)){showToast('Quotes are not allowed in a name','error');return;}
  const twin=finGroupData.find(function(g){return g.status!=='Deleted'&&g.name.toLowerCase()===name.toLowerCase();});
  if(twin){showToast('A group with this name exists','error',twin.keyStr+(twin.parent?' under '+twin.parent:''));return;}
  if(!ents.length){showToast('Entity Name is required','error','Share it with at least one entity.');return;}
  const st=stampNow(),r={id:finGroupData.reduce(function(m,x){return Math.max(m,x.id);},0)+1,key:finGroupData.reduce(function(m,x){return Math.max(m,x.key);},0)+1,
    level:'Child',parent:pg.name,name:name,entities:ents,status:'Pending',createdBy:CURRENT_USER,createdAt:axStamp()};
  r.keyStr=FIN.fgr.keyOf(r);
  r.logs=[{date:st.date,time:st.time,user:CURRENT_USER,status:'Pending',action:'Child group added under '+pg.name+', waiting for approval.'}];
  finGroupData.unshift(r);
  FIN.fgr.st.kidAdd=false;renderADTPage();
  showToast('Child group added','success',r.keyStr+' under '+pg.name+' is Pending - activate it from its Logs.');
}
finReg({page:'fin-groups',pre:'fgr',title:'BP Groups',noun:'BP Group',plural:'groups',data:finGroupData,
  keyOf:function(r){return 'GRP-'+r.key;},name:function(r){return r.name;},
  listed:function(r){return r.level==='Parent';},
  rowOf:function(id){const r=finRec('fgr',id);if(!r||r.level==='Parent')return id;const pg=finGroup(r.parent);return pg?pg.id:id;},
  hay:function(r){return [r.name].concat(r.entities,finGroupKids(r).map(function(k){return k.name+' '+k.keyStr;})).join(' ');},
  searchPh:'Search groups',
  tiles:['Pending','Active','Inactive'],
  moves:{'Pending':['Active','Inactive'],'Active':['Inactive'],'Inactive':['Active'],'Deleted':[]},
  labels:{'Active':'Activate','Inactive':'Mark Inactive'},
  path:{Active:['Active'],Inactive:['Inactive']},
  notes:function(r,st){return {Active:'Checked against the chart of accounts, activated.',Inactive:'Not used any more.'}[st];},
  left:{'Pending':[{title:'Activate',owner:'Finance Admin'}]},
  blockMove:'Inactive',
  blockers:function(r){const m=finGroupMembers(r),out=[];
    if(m.bps.length)out.push(m.bps.length+' partner'+(m.bps.length===1?'':'s'));
    if(m.ledgers.length)out.push(m.ledgers.length+' ledger'+(m.ledgers.length===1?'':'s'));
    const kids=m.kids.filter(function(k){return k.status!=='Inactive';});
    if(kids.length)out.push(kids.length+' child group'+(kids.length===1?'':'s'));
    return out;},
  order:function(list){return list.slice().sort(function(a,b){return a.key-b.key;});},
  filters:[
    {id:'ent',ph:'All Entities',opts:function(){return FIN_ENTITIES;},get:function(r){const v=FIN.fgr.st.f.ent;return r.entities.indexOf(v)>=0?v:'';}}
  ],
  cols:[
    {h:'Group Name',td:function(r){
      const q=String(FIN.fgr.st.q||'').trim().toLowerCase(),hit=q&&r.name.toLowerCase().indexOf(q)<0?finGroupKids(r).filter(function(k){return k.name.toLowerCase().indexOf(q)>=0;}):[];
      return finMain(r.name,hit.length?'Child: '+sbEsc(hit.map(function(k){return k.name;}).join(', ')):r.keyStr,true);}},
    {h:'Child Groups',td:function(r){const k=finGroupKids(r),pend=k.filter(function(x){return x.status==='Pending';}).length;
      return k.length?finPlain(k.length+' child group'+(k.length===1?'':'s'),pend?pend+' pending':''):'<div class="lp-c-plain is-none">None</div>';}},
    {h:'Entity Name',td:function(r){return '<div class="lp-c-plain">'+finEntList(r.entities)+'</div>';}},
    {h:'In Use',td:function(r){const n=finGroupUse(r),kn=finGroupKids(r).reduce(function(t,k){return t+finGroupUse(k);},0);
      return n||kn?finPlain(n?n+' ledger'+(n===1?'':'s'):'None directly',kn?kn+' in child groups':''):'<div class="lp-c-plain is-none">Not used</div>';}},
    {h:'Created',td:function(r){return finPlain(String(r.createdAt).split(' | ')[0],sbEsc(r.createdBy));}}
  ],
  heroAll:true,
  hero:function(r){return {icon:SK_ICO.layers,meta:[r.keyStr,r.level==='Parent'?'Parent group':'Child group of&nbsp;'+(finGroup(r.parent)?'<a class="rb-link" onclick="finOpen(\'fgr\','+finGroup(r.parent).id+',\'children\')">'+sbEsc(r.parent)+'</a>':sbEsc(r.parent))]};},
  detail:function(r){
    const kids=r.level==='Parent'?finGroupKids(r):[];
    return axField(SK_ICO.layers,'Group Name',sbEsc(r.name))
      +axField(EC_ICO.tag,'Group Type',r.level==='Parent'?'Parent group':'Child group')
      +(r.level==='Child'?axField(SK_ICO.layers,'Parent Group',finGroup(r.parent)?'<a class="rb-link" onclick="finOpen(\'fgr\','+finGroup(r.parent).id+',\'children\')">'+sbEsc(r.parent)+'</a>':sbEsc(r.parent))
        :axField(SK_ICO.layers,'Child Groups',kids.length?'<a class="rb-link" onclick="finNav(\'fgr\',\'children\')">'+kids.length+' child group'+(kids.length===1?'':'s')+'</a>':'None yet'))
      +axField(FIN_ICO.bp,'In Use',finGroupUse(r)?finGroupUse(r)+' ledger'+(finGroupUse(r)===1?'':'s'):'Not used directly')
      +axField(AX_ICO.fBuild,'Entity Name',sbEsc(r.entities.join(', ')),true);
  },
  tabs:[
    {id:'children',label:'Child Groups',show:function(r){return r.level==='Parent';},html:function(r){
      const s=FIN.fgr.st,kids=finGroupKids(r),can=r.status!=='Inactive';
      const form=s.kidAdd&&can?'<div class="fin-kid-form"><div class="ep-form-grid">'
        +'<div class="ep-form-group"><label class="ep-form-label" for="fgr-kid-name">Group Name <span class="req">*</span></label><input class="ep-form-input" id="fgr-kid-name" placeholder="Enter Group Category"></div>'
        +'<div class="ep-form-group"><label class="ep-form-label">Entity Name <span class="req">*</span></label>'+apMS('fgr-kid-ents',FIN_ENTITIES,r.entities.slice(),'Select Entities')+'</div></div>'
        +'<div class="fin-kid-btns"><button class="btn-outline" onclick="fgrKidCancel()">Cancel</button><button class="btn-primary" onclick="fgrKidSave('+r.id+')">Add Child Group</button></div></div>':'';
      return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Child Groups</span>'
        +(can&&!s.kidAdd?'<button class="btn-outline" onclick="fgrKidOpen()">'+AX_ICO.plus+'Add Child Group</button>':'<span class="ax-count">'+kids.length+'</span>')+'</div>'
        +(can?'':'<div class="fin-lock">This group is Inactive - activate it to add child groups.</div>')
        +form
        +(kids.length?'<div class="sb-hist-wrap"><table class="ax-hist fin-mini fin-kids"><thead><tr><th>Group Name</th><th>Entity Name</th><th>In Use</th><th>Status</th></tr></thead><tbody>'
          +kids.map(function(k){const n=finGroupUse(k);
            return '<tr class="fin-kid-row" onclick="finOpen(\'fgr\','+k.id+')" title="Open '+attrSafe(k.name)+'"><td><div class="lp-c-main">'+sbEsc(k.name)+'</div><div class="lp-c-sub">'+k.keyStr+'</div></td>'
              +'<td>'+finEntList(k.entities)+'</td><td>'+(n?n+' ledger'+(n===1?'':'s'):'<span class="ax-sub">Not used</span>')+'</td><td>'+axBadge(statusTone(k.status),k.status)+'</td></tr>';}).join('')
          +'</tbody></table></div>':(s.kidAdd?'':'<div class="lp-wf-empty">No child groups yet. Add one to group partners more finely - Salary Payable under Current Liabilities, say.</div>'));
    }},
    {id:'members',label:'In This Group',html:function(r){
      const m=finGroupMembers(r);
      const rows=m.bps.map(function(b){return ['<a class="rb-link" onclick="finGo(\'fbp\','+b.id+')">'+sbEsc(b.name)+'</a>','Partner · '+sbEsc(b.cat),axBadge(statusTone(b.status),b.status)];})
        .concat(m.ledgers.map(function(l){return [sbEsc(l),'System ledger',''];}));
      return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">In This Group</span><span class="ax-count">'+rows.length+'</span></div>'
        +finTable(['Name','Kind','Status'],rows,'No partner or ledger sits directly in this group. Partners are put in a group from Business Partners.');
    }}
  ],
  form:[
    {k:'name',label:'Group Name',kind:'text',req:true,ph:'Enter Group Category'},
    {k:'parent',label:'Parent Group',kind:'sel',req:true,hide:function(d){return d.level!=='Child Group';},
      opts:function(d){return finGroupParents(d.parent);},ph:'Select Parent Group',note:function(){return 'Moves this child group under another parent.';}},
    {k:'entities',label:'Entity Name',kind:'ms',req:true,full:true,opts:function(){return FIN_ENTITIES;},ph:'Select Entities'}
  ],
  check:function(d,self){
    if(/['"]/.test(d.name))return ['Quotes are not allowed in a name'];
    const twin=finGroupData.find(function(g){return g!==self&&g.status!=='Deleted'&&g.name.toLowerCase()===d.name.toLowerCase();});
    if(twin)return ['A group with this name exists',twin.keyStr];
    return null;
  },
  blank:function(){return {level:'Parent Group',parent:'',name:'',entities:[FIN_ENTITY]};},
  draftOf:function(r){return {level:r.level+' Group',parent:r.parent,name:r.name,entities:r.entities.slice()};},
  /* A rename carries through to the partners, ledgers and child groups in it. */
  make:function(d,self){
    const level=self?self.level:'Parent';
    if(self&&self.name!==d.name){
      const was=self.name;
      finBpData.forEach(function(b){if(b.group===was)b.group=d.name;});
      Object.keys(FIN_SYS_LEDGERS).forEach(function(l){if(FIN_SYS_LEDGERS[l]===was)FIN_SYS_LEDGERS[l]=d.name;});
      finGroupData.forEach(function(g){if(g.parent===was)g.parent=d.name;});
    }
    return {key:self?self.key:finGroupData.reduce(function(m,x){return Math.max(m,x.key);},0)+1,level:level,parent:level==='Child'?d.parent:'',name:d.name,entities:d.entities.slice()};
  },
  addSub:'A parent group - a primary group such as Current Liabilities. Child groups are added from a parent\'s Child Groups tab. It is added as Pending and activated from its Logs.'
});

/* ══ BUSINESS PARTNERS ══════════════════════════════════════════════════════ */
function fbpSeed(id,key,cat,name,group,branch,o,status,by,at){
  return Object.assign({id:id,key:key,cat:cat,name:name,group:group,branch:branch,email:'',phone:'',pan:'',gstin:'',acct:'',ifsc:'',address:'',
    status:status,createdBy:by,createdAt:at},o||{});
}
const finBpData=[
  fbpSeed(13,1013,'User CBP','Helios Retail Pvt Ltd','Sundry Debtors','Gurugram',{email:'accounts@heliosretail.in',phone:'9810012345',pan:'AAHCH4412K',gstin:'06AAHCH4412K1Z3',address:'Sector 44, Gurugram, Haryana'},'Approved','Meera Iyer','2 Sep 2026 | 11:00:00 AM'),
  fbpSeed(12,1012,'Entity Liability','Office Lease Deposit','Current Liabilities','Hyderabad',{},'Inactive','Tarak Swain','4 Apr 2026 | 10:30:00 AM'),
  fbpSeed(11,1011,'Third Party','Kestrel Consulting','Sundry Creditors','Mumbai',{email:'billing@kestrel.co',phone:'9820098200',pan:'AAJFK7789Q'},'Rejected','Syed Ayaz','18 Aug 2026 | 03:10:00 PM'),
  fbpSeed(10,1010,'Vendor GBP','Orbit Logistics','Sundry Creditors','Bengaluru',{email:'finance@orbitlogistics.in',phone:'9886012345',pan:'AACCO5521M',gstin:'29AACCO5521M1ZK'},'Pending','Meera Iyer','26 Nov 2026 | 12:15:00 PM'),
  fbpSeed(9,1009,'Entity Indirect Purchase','Regus Workspaces','Sundry Creditors','Hyderabad',{email:'invoices@regus.in',phone:'4044556677',pan:'AABCR3344L',gstin:'36AABCR3344L1ZP',address:'HITEC City, Hyderabad'},'Approved','Tarak Swain','1 Apr 2026 | 10:00:00 AM'),
  fbpSeed(8,1008,'Director','Tarak Swain','Directors','Hyderabad',{email:'tarak@opendhi.com',phone:'9000012345',pan:'BKSPS1234D'},'Approved','Shaun Test1','1 Apr 2026 | 09:30:00 AM'),
  fbpSeed(7,1007,'Statutory','GST Department','Duties & Taxes','Hyderabad',{},'Approved','Shaun Test1','1 Apr 2026 | 09:20:00 AM'),
  fbpSeed(6,1006,'User GBP','Brightpath Learning LLP','Sundry Debtors','Bengaluru',{email:'ap@brightpath.edu.in',phone:'8040012345',pan:'AAOFB6677R',gstin:'29AAOFB6677R1ZT',address:'Koramangala, Bengaluru'},'Approved','Meera Iyer','2 Jul 2026 | 04:00:00 PM'),
  fbpSeed(5,1005,'User CBP','Acme Robotics India Pvt Ltd','Sundry Debtors','Hyderabad',{email:'payables@acmerobotics.in',phone:'4066001122',pan:'AAECA1122B',gstin:'36AAECA1122B1Z9',address:'Gachibowli, Hyderabad'},'Approved','Tarak Swain','15 Sep 2026 | 10:00:00 AM'),
  fbpSeed(4,1004,'Vendor CBP','Swift Staffing Solutions','Sundry Creditors','Hyderabad',{email:'billing@swiftstaffing.in',phone:'9849012345',pan:'AAFCS9081H',gstin:'36AAFCS9081H1ZB',address:'Begumpet, Hyderabad'},'Approved','Tarak Swain','20 Sep 2026 | 11:30:00 AM'),
  fbpSeed(3,1003,'Third Party','Nimbus Cloud Services Pvt Ltd','Sundry Creditors','Bengaluru',{email:'billing@nimbuscloud.io',phone:'8067001234',pan:'AADCN2210P',gstin:'29AADCN2210P1ZQ'},'Approved','Meera Iyer','1 Apr 2026 | 11:00:00 AM'),
  fbpSeed(2,1002,'Entity Bank','ICICI Bank – Current A/c','Bank Accounts','Bengaluru',{acct:'000405010917',ifsc:'ICIC0000004'},'Approved','Shaun Test1','1 Apr 2026 | 09:10:00 AM'),
  fbpSeed(1,1001,'Entity Bank','HDFC Bank – Current A/c','Bank Accounts','Hyderabad',{acct:'50200012344521',ifsc:'HDFC0000123'},'Approved','Shaun Test1','1 Apr 2026 | 09:00:00 AM')
];
function finBp(name){return finBpData.find(function(b){return b.status!=='Deleted'&&b.name===name;})||null;}
function finBpById(id){return finBpData.find(function(b){return b.id===id;})||null;}
function finBpNames(cur,filter){
  return finBpData.filter(function(b){return (b.status==='Approved'||b.name===cur)&&(!filter||filter(b));}).map(function(b){return b.name;}).reverse();
}
function finBanks(cur){return finBpNames(cur,function(b){return b.cat==='Entity Bank';});}
function finCounterparties(cur){return finBpNames(cur,function(b){return b.cat!=='Entity Bank';});}
function finMaskAcct(a){return a?'··'+String(a).slice(-4):'';}

finReg({page:'fin-bp',pre:'fbp',title:'Business Partners',noun:'Business Partner',plural:'business partners',data:finBpData,
  keyOf:function(r){return 'FBP-'+r.key;},name:function(r){return r.name;},
  hay:function(r){return [r.name,r.cat,r.group,r.branch,r.email,r.phone,r.pan,r.gstin,r.acct].join(' ');},
  searchPh:'Search partners',
  tiles:['Pending','Approved','Rejected','Inactive'],
  moves:{'Pending':['Approved','Rejected'],'Approved':['Inactive'],'Rejected':['Pending'],'Inactive':['Approved'],'Deleted':[]},
  labels:{'Approved':'Approve','Rejected':'Reject','Inactive':'Mark Inactive','Pending':'Reopen for Review'},
  path:{Approved:['Approved'],Rejected:['Rejected'],Inactive:['Approved','Inactive']},
  notes:function(r,st){return {Approved:'KYC and bank details checked, approved.',Rejected:'Could not verify the PAN and GST details.',Inactive:'No longer transacting with us.'}[st];},
  left:{'Pending':[{title:'Approve or Reject',owner:'Finance Admin'}],'Rejected':[{title:'Reopen for Review',owner:'Finance Admin'}]},
  /* Inactive is blocked while money is still owed either way. */
  blockMove:'Inactive',
  blockers:function(r){const b=finBalance(r.name);return Math.abs(b)>0.005?['a balance of '+finDrCr(b)]:[];},
  logSub:function(r){return r.status==='Pending'?'Approve this partner once KYC and bank details are checked, or reject it, and say why.':'Change this partner\'s status and say why.';},
  filters:[
    {id:'cat',ph:'All Categories',opts:function(){return FIN_BP_CATS;},get:function(r){return r.cat;}},
    {id:'group',ph:'All Groups',opts:function(){return finGroupNames();},get:function(r){return r.group;}},
    {id:'branch',ph:'All Branches',opts:function(){return FIN_BRANCHES;},get:function(r){return r.branch;}}
  ],
  cols:[
    {h:'Business Partner',td:function(r){return finMain(r.name,r.keyStr,true);}},
    {h:'Category',td:function(r){return finPlain(r.cat,r.cat==='Entity Bank'?'A/c '+finMaskAcct(r.acct):(r.gstin?'GSTIN '+r.gstin:''));}},
    {h:'Group',td:function(r){return finPlain(sbEsc(r.group),r.branch);}},
    {h:'Balance',num:true,td:function(r){const b=finBalance(r.name);return Math.abs(b)>0.005?'<div class="lp-c-plain">'+finDrCr(b)+'</div>':'<div class="lp-c-plain is-none">Nil</div>';}},
    {h:'Created',td:function(r){return finPlain(String(r.createdAt).split(' | ')[0],sbEsc(r.createdBy));}}
  ],
  hero:function(r){return {icon:FIN_ICO.bp,meta:[r.keyStr,r.cat,r.group]};},
  detail:function(r){
    const bank=r.cat==='Entity Bank';
    return axField(EC_ICO.tag,'BP Category Type',sbEsc(r.cat))
      +axField(SK_ICO.layers,'BP Group',finGroup(r.group)?'<a class="rb-link" onclick="finGo(\'fgr\','+finGroup(r.group).id+')">'+sbEsc(r.group)+'</a>':sbEsc(r.group))
      +axField(AX_ICO.fBuild,'Branch',sbEsc(r.branch))
      +axField(FIN_ICO.pay,'Balance',finDrCr(finBalance(r.name))+' <span class="ax-sub"><a class="rb-link" onclick="finNav(\'fbp\',\'ledger\')">See the ledger</a></span>')
      +(bank?axField(AX_ICO.fHash,'Account Number',sbEsc(r.acct))+axField(AX_ICO.fHash,'IFSC',sbEsc(r.ifsc))
        :axField(AX_ICO.fHash,'PAN',sbEsc(r.pan))+axField(AX_ICO.fHash,'GSTIN',sbEsc(r.gstin))
          +axField(AX_ICO.fMail,'Email',r.email?'<a class="rb-link" href="mailto:'+attrSafe(r.email)+'">'+sbEsc(r.email)+'</a>':'')
          +axField(LBP_ICO.phone,'Phone',sbEsc(r.phone)))
      +axField(AX_ICO.fPin,'Address',sbEsc(r.address),true);
  },
  /* The old BP Ledgers page, for this partner. */
  tabs:[{id:'ledger',label:'Ledger',html:function(r){
    let bal=0;
    const rows=finPostings().filter(function(x){return x.ledger===r.name;}).sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:0;})
      .map(function(x){bal+=x.dr-x.cr;return [axDate(x.date),x.link,sbEsc(x.narr),x.dr?finAmt(x.dr):'',x.cr?finAmt(x.cr):'',finDrCr(bal)];});
    return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Ledger</span><span class="ax-count">Closing balance '+finDrCr(bal)+'</span></div>'
      +finTable(['Date','Reference','Narration','Debit','Credit','Balance'],rows.reverse(),'Nothing has posted to this partner yet. Approved provisions, payments, receipts and vouchers post here.',[3,4,5]);
  }}],
  form:[
    {k:'cat',label:'BP Category Type',kind:'sel',req:true,hook:true,opts:function(){return FIN_BP_CATS;},ph:'Select Category'},
    {k:'name',label:'Name',kind:'text',req:true,ph:'e.g. Swift Staffing Solutions'},
    {k:'group',label:'BP Group',kind:'sel',req:true,opts:function(d){return finGroupNames(d.group);},ph:'Select Group',
      note:function(){return 'Active groups from BP Groups.';}},
    {k:'branch',label:'Branch',kind:'sel',req:true,opts:function(){return FIN_BRANCHES;},ph:'Select Branch'},
    {k:'acct',label:'Account Number',kind:'text',ph:'Bank account number',req:true,show:function(d){return d.cat==='Entity Bank';}},
    {k:'ifsc',label:'IFSC',kind:'text',ph:'e.g. HDFC0000123',req:true,show:function(d){return d.cat==='Entity Bank';}},
    {k:'pan',label:'PAN',kind:'text',ph:'e.g. AAFCS9081H',show:function(d){return d.cat!=='Entity Bank';}},
    {k:'gstin',label:'GSTIN',kind:'text',ph:'15 characters',show:function(d){return d.cat!=='Entity Bank';}},
    {k:'email',label:'Email',kind:'text',ph:'billing@company.com',show:function(d){return d.cat!=='Entity Bank';}},
    {k:'phone',label:'Phone',kind:'text',ph:'Phone number',show:function(d){return d.cat!=='Entity Bank';}},
    {k:'address',label:'Address',kind:'area',full:true,ph:'Registered address'}
  ],
  /* A bank's group is Bank Accounts; anyone else keeps what was picked. */
  onChange:function(d){if(d.cat==='Entity Bank')d.group='Bank Accounts';else if(d.group==='Bank Accounts')d.group='';},
  check:function(d,self){
    if(/['"]/.test(d.name))return ['Quotes are not allowed in a name'];
    const twin=finBpData.find(function(b){return b!==self&&b.status!=='Rejected'&&b.name.toLowerCase()===d.name.toLowerCase();});
    if(twin)return ['A partner with this name exists',twin.keyStr];
    if(d.cat!=='Entity Bank'&&d.pan&&!/^[A-Z]{5}[0-9]{4}[A-Z]$/i.test(d.pan))return ['PAN is not valid','5 letters, 4 digits, 1 letter.'];
    if(d.cat!=='Entity Bank'&&d.gstin&&!/^[0-9]{2}[A-Z0-9]{13}$/i.test(d.gstin))return ['GSTIN is not valid','15 characters, starting with the state code.'];
    if(d.cat!=='Entity Bank'&&d.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))return ['Email is not valid',d.email];
    if(d.cat==='Entity Bank'&&!/^[A-Z]{4}0[A-Z0-9]{6}$/i.test(d.ifsc))return ['IFSC is not valid','4 letters, a 0, then 6 characters.'];
    /* A renamed partner keeps its ledger only if nothing has posted yet. */
    if(self&&self.name!==d.name&&finPostings().some(function(x){return x.ledger===self.name;}))return ['Cannot rename '+self.name,'Entries have already posted to its ledger.'];
    return null;
  },
  blank:function(f){return {cat:f.cat||'',name:'',group:f.group||'',branch:f.branch||'',acct:'',ifsc:'',pan:'',gstin:'',email:'',phone:'',address:''};},
  draftOf:function(r){return {cat:r.cat,name:r.name,group:r.group,branch:r.branch,acct:r.acct,ifsc:r.ifsc,pan:r.pan,gstin:r.gstin,email:r.email,phone:r.phone,address:r.address};},
  make:function(d){
    const bank=d.cat==='Entity Bank',up=function(v){return String(v||'').toUpperCase();};
    return {cat:d.cat,name:d.name,group:d.group,branch:d.branch,acct:bank?d.acct:'',ifsc:bank?up(d.ifsc):'',pan:bank?'':up(d.pan),gstin:bank?'':up(d.gstin),
      email:bank?'':d.email,phone:bank?'':d.phone,address:d.address};
  },
  addSub:'A partner is anyone money moves to or from - a vendor, a customer, a director, a tax authority - or one of the entity\'s own bank accounts. It is added as Pending and approved from its Logs.'
});

/* ══ PLANNING NUMBERS ═══════════════════════════════════════════════════════
   Old Direct Expense Planning Numbers + Direct Revenue Planning Numbers.
   They are not typed. Each month every live contract gives one expense
   number (what we pay the vendor for the worker) and one revenue number (what
   we bill the client), worked out from its rates - the old Run Script.
   Generate for Month does that for the month in the filter, skipping a
   contract that already has its numbers for that month.
   Amount, tax, the totals and the UK / India / calendar periods are worked
   out, never typed. While a number is Pending only Amount Units (days
   worked), the exchange rate and the comment can change. */
const FIN_CONTRACTS=[
  {ref:'ORD-2041',order:'2041',refType:'EOR Contract',user:'Ravi Kumar',category:'EOR',vendorCat:'Payroll Partner',board:'Shaun Test1',sales:'Meera Iyer',am:'Syed Ayaz',
   start:'2026-04-01',end:'2027-03-31',client:'Acme Robotics India Pvt Ltd',vendor:'Swift Staffing Solutions',payType:'Monthly',rateType:'Fixed',
   cost:300000,bill:360000,nfExp:'Payroll Cost',nfRev:'EOR Fees',factoring:'No',branch:'Hyderabad'},
  {ref:'ORD-2057',order:'2057',refType:'Contractor Contract',user:'Anita Desai',category:'Contractor',vendorCat:'Staffing Vendor',board:'Shaun Test1',sales:'Meera Iyer',am:'Syed Ayaz',
   start:'2026-07-01',end:'2026-12-31',client:'Brightpath Learning LLP',vendor:'Swift Staffing Solutions',payType:'Daily',rateType:'Day Rate',
   cost:12000,bill:15000,nfExp:'Contractor Fees',nfRev:'Contractor Billing',factoring:'Yes',branch:'Bengaluru'},
  {ref:'ORD-2063',order:'2063',refType:'EOR Contract',user:'Karthik Rao',category:'EOR',vendorCat:'Payroll Partner',board:'Shaun Test1',sales:'Tarak Swain',am:'Meera Iyer',
   start:'2026-10-01',end:'2027-09-30',client:'Helios Retail Pvt Ltd',vendor:'Swift Staffing Solutions',payType:'Monthly',rateType:'Fixed',
   cost:220000,bill:270000,nfExp:'Payroll Cost',nfRev:'EOR Fees',factoring:'No',branch:'Gurugram'}
];
/* One rupee in pounds at month end (the group reports in GBP). */
const FIN_EXC={'2026-10':0.00905,'2026-11':0.00893};
function finExcFor(ym){return FIN_EXC[ym]||0.0089;}
function finWorkDays(ym){
  const p=ym.split('-'),m=+p[1]-1;let n=0;
  for(let d=new Date(+p[0],m,1);d.getMonth()===m;d.setDate(d.getDate()+1)){const w=d.getDay();if(w&&w<6)n++;}
  return n;
}
function finMonthEnd(ym){const p=ym.split('-');return cdISO(new Date(+p[0],+p[1],0));}
/* UK and India both keep an April-to-March year here; Cal is the calendar month. */
function finFyPeriod(ym){const p=ym.split('-'),y=+p[0],m=+p[1],fy=m>=4?y:y-1;return 'P'+finPad(((m+8)%12)+1,2)+' FY'+String(fy).slice(2)+'-'+String(fy+1).slice(2);}
function finCalPeriod(ym){const p=ym.split('-');return 'P'+p[1]+' '+p[0];}
function finPlanCalc(r){
  r.amount=Math.round(r.rate*r.units*100)/100;
  r.taxAmt=Math.round(r.amount*finGstPct(r.tax))/100;
  r.total=Math.round((r.amount+r.taxAmt)*100)/100;
  r.totalGroup=Math.round(r.total*r.excRate*100)/100;
  return r;
}
/* Days, weeks or one month worked: what a rate is multiplied by. */
function finUnits(pt,ym){const d=finWorkDays(ym);return pt==='Daily'?d:pt==='Weekly'?Math.round(d/5*100)/100:1;}
function finPlanMake(ct,ym,side){
  const exp=side==='Expense',pt=(exp?ct.payTypeExp:ct.payTypeRev)||ct.payType;
  return finPlanCalc({side:side,ref:ct.ref,refType:ct.refType,user:ct.user,category:ct.category,vendorCat:ct.vendorCat,factoring:ct.factoring,
    board:ct.board,sales:ct.sales,am:ct.am,start:ct.start,end:ct.end,vendor:ct.vendor,client:ct.client,
    bp:exp?ct.vendor:ct.client,from:exp?FIN_ENTITY:ct.client,to:exp?ct.vendor:FIN_ENTITY,ledger:exp?ct.nfExp:ct.nfRev,order:ct.order,nfType:finNf(ct.order,ym+'-01'),
    payType:pt,rateType:pt==='Daily'?'Day Rate':pt==='Weekly'?'Week Rate':'Fixed',rate:exp?ct.cost:ct.bill,units:finUnits(pt,ym),
    tax:(exp?ct.taxExp:ct.taxRev)===false?'0%':'18%',currency:ct.currency||'INR',groupCur:FIN_GROUP_CUR,excRate:ct.excRate||finExcFor(ym),month:ym,branch:ct.branch,comment:''});
}
const finPlanData=[];
(function(){
  /* October and November have been run; Karthik Rao's November numbers wait for approval. */
  const runs=[['2026-10',0,'Approved'],['2026-10',1,'Approved'],['2026-10',2,'Approved'],
    ['2026-11',0,'Approved'],['2026-11',1,'Approved'],['2026-11',2,'Pending']];
  const keys={Expense:100,Revenue:200};let id=0;
  runs.forEach(function(x){
    ['Expense','Revenue'].forEach(function(side){
      const r=finPlanMake(FIN_CONTRACTS[x[1]],x[0],side);
      id++;keys[side]++;
      Object.assign(r,{id:id,key:keys[side],status:x[2],createdBy:'Tarak Swain',createdAt:finStamp(x[0]+'-01','09:00:00 AM')});
      finPlanData.unshift(r);
    });
  });
})();
function finPlanLabel(r){return r.keyStr+' · '+r.nfType+' · '+r.user;}
function finPlanFind(ref,ym,side){
  return finPlanData.find(function(r){return r.ref===ref&&r.month===ym&&r.side===side&&r.status!=='Rejected'&&r.status!=='Cancelled';})||null;
}
/* What is committed against a plan: its live (Pending or Approved) provisions, before tax. */
function finPlanUsed(pl,except){
  return finProvData.filter(function(v){return v.planId===pl.id&&v!==except&&(v.status==='Pending'||v.status==='Approved');})
    .reduce(function(t,v){return t+v.amount;},0);
}
function finPlanBar(pl){
  const used=finPlanUsed(pl),pct=pl.amount?Math.min(100,Math.round(used/pl.amount*100)):0;
  return '<div class="lp-c-plain">'+finAmt(used)+' <span class="fin-of">of '+finAmt(pl.amount)+'</span></div><div class="fin-prog" title="'+pct+'% provisioned"><i style="width:'+pct+'%"></i></div>';
}
function finPlanRun(){
  const s=FIN.fpl.st,ym=finMonthOf(getCSValue('fpl-f-month')||s.f.month);
  if(!ym){showToast('Pick a month first','error','Choose it in the Month filter, then generate.');return;}
  const lo=ym+'-01',hi=finMonthEnd(ym);let n=0;
  FIN_CONTRACTS.forEach(function(ct){
    if(ct.start>hi||ct.end<lo)return;
    ['Expense','Revenue'].forEach(function(side){
      if(finPlanFind(ct.ref,ym,side))return;
      const r=finPlanMake(ct,ym,side),st=stampNow();
      Object.assign(r,{id:finPlanData.reduce(function(m,x){return Math.max(m,x.id);},0)+1,key:finNextKey(finPlanData,function(x){return x.side===side;}),
        status:'Pending',createdBy:CURRENT_USER,createdAt:axStamp()});
      r.keyStr=FIN.fpl.keyOf(r);
      r.logs=[{date:st.date,time:st.time,user:CURRENT_USER,status:'Pending',action:'Generated from '+ct.ref+' for '+finMonthLabel(ym)+', waiting for approval.'}];
      finPlanData.unshift(r);n++;
    });
  });
  s.f.month=finMonthLabel(ym);s.statusF='';s.sel=null;
  renderADTPage();
  if(n)showToast(n+' planning number'+(n===1?'':'s')+' generated','success',finMonthLabel(ym)+', Pending approval.');
  else showToast('Nothing to generate','info','Every live contract already has its numbers for '+finMonthLabel(ym)+'.');
}
finReg({page:'fin-plan',pre:'fpl',title:'Planning Numbers',noun:'Planning Number',plural:'planning numbers',data:finPlanData,
  keyOf:function(r){return (r.side==='Expense'?'DEN-':'DRN-')+finPad(r.key);},name:function(r){return r.user+' · '+r.ledger;},
  hay:function(r){return [r.user,r.ref,r.refType,r.nfType,r.from,r.to,r.vendor,r.category,r.vendorCat,r.sales,r.am,r.board,r.comment].join(' ');},
  searchPh:'Search',
  actions:{html:function(){return '<button class="btn-outline" onclick="finPlanRun()" title="Generate for Month: work out the numbers for the month in the Month filter from Running orders">Generate</button><button class="btn-outline" onclick="finExport(\'fpl\')">Export</button>';}},
  csv:{head:['Key','Type','Ref Type','Ref Id','Contract Start Date','Contract End Date','Category','Factoring Finance','Vendor Category','Exc Board Member','Sales Lead',
      'Account Manager','User','Vendor','NF Type','From Bp Name','To Bp Name','Pay Type','Rate Type','Amount','Day Rate','Amount Units','Monthly Rate','Tax','Tax Amount',
      'Total In Local Currency','Currency','Group Currency','Exc Rate','Total In Group Currency','Month','Uk Period','Ind Period','Cal Period','Status','Comment'],
    row:function(r){return [r.keyStr,'Direct '+r.side,r.refType,r.ref,r.start,r.end,r.category,r.side==='Revenue'?r.factoring:'',r.vendorCat,r.board,r.sales,r.am,r.user,r.vendor,r.nfType,
      r.from,r.to,r.payType,r.rateType,r.amount.toFixed(2),r.payType!=='Monthly'?r.rate.toFixed(2):'',r.units,(r.payType!=='Monthly'?r.amount:r.rate).toFixed(2),r.tax,r.taxAmt.toFixed(2),
      r.total.toFixed(2),r.currency,r.groupCur,r.excRate,r.totalGroup.toFixed(2),finMonthLabel(r.month),finFyPeriod(r.month),finFyPeriod(r.month),finCalPeriod(r.month),r.status,r.comment];}},
  path:{Approved:['Approved'],Rejected:['Rejected'],Cancelled:['Approved','Cancelled']},
  notes:function(r,st){return {Approved:'Rates checked against the contract, approved.',Rejected:'Contract rates under review.',Cancelled:'Contract ended early.'}[st];},
  left:{'Pending':[{title:'Approve or Reject',owner:'Finance Admin'}],'Approved':[{title:'Provision against it',owner:'Accounts Team'}],'Rejected':[{title:'Reopen for Review',owner:'Finance Admin'}]},
  blockMove:'Cancelled',
  blockers:function(r){const n=finProvData.filter(function(v){return v.planId===r.id&&(v.status==='Pending'||v.status==='Approved');}).length;
    return n?[n+' provision'+(n===1?'':'s')]:[];},
  canEdit:function(r){return r.status==='Pending';},
  lockNote:function(r){return r.status==='Approved'?'Approved - the figures are frozen. Cancel it from Logs to replace it.':r.status+' - not editable.';},
  logSub:function(r){return r.status==='Pending'?'Approve this number once the rates match the contract, or reject it, and say why.':'Change this number\'s status and say why.';},
  order:function(list){return list.slice().sort(function(a,b){return a.month<b.month?1:a.month>b.month?-1:(a.side<b.side?-1:a.side>b.side?1:b.key-a.key);});},
  filters:[
    {id:'side',ph:'All Numbers',opts:function(){return ['Expense Numbers','Revenue Numbers'];},get:function(r){return r.side+' Numbers';}},
    {id:'month',ph:'All Months',opts:function(){return FIN_MONTHS.map(finMonthLabel);},get:function(r){return finMonthLabel(r.month);}}
  ],
  cols:[
    {h:'Planning Number',td:function(r){return finMain(r.user,r.keyStr+' · '+sbEsc(r.nfType),true);}},
    {h:'From → To BP',td:function(r){return '<div class="lp-c-plain ax-c-trunc">'+sbEsc(r.from)+'</div><div class="lp-c-sub">to '+sbEsc(r.to)+'</div>';}},
    {h:'Month',td:function(r){return finPlain(finMonthLabel(r.month),r.payType!=='Monthly'?r.units+(r.payType==='Daily'?' days':' weeks')+' × '+finAmt(r.rate):'Monthly, fixed');}},
    {h:'Total',num:true,td:function(r){return finPlain(finAmt(r.total),finGbp(r.totalGroup));}},
    {h:'Provisioned',td:finPlanBar}
  ],
  hero:function(r){return {icon:FIN_ICO.plan,meta:[r.keyStr,'Direct '+r.side,finMonthLabel(r.month)]};},
  detail:function(r){
    const used=finPlanUsed(r),rev=r.side==='Revenue';
    return axField(EC_ICO.tag,'Type','Direct '+r.side+' Planning Number')
      +axField(AX_ICO.fHash,'Ref Type',sbEsc(r.refType))
      +axField(AX_ICO.fHash,'Ref Id',sbEsc(r.ref))
      +axField(AX_ICO.fCal,'Contract',axDate(r.start)+' – '+axDate(r.end))
      +axField(SK_ICO.layers,'Category',sbEsc(r.category))
      +axField(SK_ICO.layers,'Vendor Category',sbEsc(r.vendorCat))
      +(rev?axField(AX_ICO.fCash,'Factoring Finance',r.factoring)+axField(FIN_ICO.bp,'Vendor',sbEsc(r.vendor)):'')
      +axField(AX_ICO.fUser,'User',sbEsc(r.user))
      +axField(AX_ICO.fUser,'Exc Board Member',sbEsc(r.board))
      +axField(AX_ICO.fUser,'Sales Lead',sbEsc(r.sales))
      +axField(AX_ICO.fUser,'Account Manager',sbEsc(r.am))
      +axField(FIN_ICO.bp,'From BP Name',sbEsc(r.from))
      +axField(FIN_ICO.bp,'To BP Name',sbEsc(r.to))
      +axField(EC_ICO.tag,'NF Type',sbEsc(r.nfType)+' <span class="ax-sub">Order '+sbEsc(r.order)+' · Period '+finPer(r.month+'-01')+'</span>')
      +axField(SK_ICO.layers,'Ledger',sbEsc(r.ledger))
      +axField(AX_ICO.fCash,'Provisioned',finAmt(used)+' <span class="ax-sub">'+finAmt(Math.max(0,r.amount-used))+' left of '+finAmt(r.amount)+'</span>')
      +axField(FIN_ICO.note,'Comment',sbEsc(r.comment),true);
  },
  detailAfter:function(r){
    const sec=function(t,body){return '<div class="lp-sb-view-header fin-gap"><span class="lp-sb-section-title">'+t+'</span></div><div class="lp-sb-detail-grid">'+body+'</div>';};
    return sec('Rate and Amount',
        axField(SK_ICO.layers,'Pay Type',r.payType)+axField(SK_ICO.layers,'Rate Type',r.rateType)
        +axField(AX_ICO.fCash,'Day Rate',r.payType!=='Monthly'?finAmt(r.rate)+' <span class="ax-sub">per '+(r.payType==='Daily'?'day':'week')+'</span>':'—')
        +axField(AX_ICO.fHash,'Amount Units',r.units+(r.payType==='Daily'?' days':r.payType==='Weekly'?' weeks':' month'))
        +axField(AX_ICO.fCash,'Monthly Rate',finAmt(r.payType!=='Monthly'?r.amount:r.rate))
        +axField(AX_ICO.fCash,'Amount',finAmt(r.amount))
        +axField(AX_ICO.fCash,'Tax',r.tax)
        +axField(AX_ICO.fCash,'Tax Amount',finAmt(r.taxAmt))
        +axField(AX_ICO.fCash,'Total in Local Currency',finAmt(r.total)+' <span class="ax-sub">'+r.currency+'</span>'))
      +sec('Group Currency and Periods',
        axField(AX_ICO.fCash,'Group Currency',r.groupCur)
        +axField(AX_ICO.fHash,'Exc Rate',String(r.excRate))
        +axField(AX_ICO.fCash,'Total in Group Currency',finGbp(r.totalGroup))
        +axField(AX_ICO.fCal,'Month',finMonthLabel(r.month))
        +axField(AX_ICO.fCal,'UK Period',finFyPeriod(r.month))
        +axField(AX_ICO.fCal,'Ind Period',finFyPeriod(r.month))
        +axField(AX_ICO.fCal,'Cal Period',finCalPeriod(r.month)));
  },
  tabs:[{id:'provisions',label:'Provisions',html:function(r){
    const list=finProvData.filter(function(v){return v.planId===r.id&&v.status!=='Deleted';});
    return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Provisions Against This Number</span><span class="ax-count">'+list.length+'</span></div>'
      +finTable(['Provision','Invoice','Amount','Status'],list.map(function(v){return [finLink('fpv',v),sbEsc(v.invoice||'—')+' · '+axDate(v.invDate),finAmt(v.amount),axBadge(statusTone(v.status),v.status)];}),
        'No provision has been booked against this number yet.',[2]);
  }}],
  /* Only these change, and only while Pending; everything else comes from the contract. */
  form:[
    {k:'units',label:'Amount Units',kind:'text',req:true,ph:'Days worked',show:function(d){return d.payType!=='Monthly';},hint:function(){return 'Monthly contract, always 1';},
      note:function(d){return d.payType==='Daily'?'Days worked in the month.':d.payType==='Weekly'?'Weeks worked in the month.':'';}},
    {k:'excRate',label:'Exc Rate',kind:'text',req:true,ph:'INR to GBP',note:function(){return 'One rupee in pounds, at month end.';}},
    {k:'comment',label:'Comment',kind:'area',full:true,ph:'Why the figures changed'}
  ],
  check:function(d,self){
    const u=parseFloat(d.units),x=parseFloat(d.excRate);
    if(self.payType!=='Monthly'&&!(u>0&&u<=31))return ['Amount Units must be between 1 and 31','Days worked in '+finMonthLabel(self.month)+'.'];
    if(!(x>0))return ['Exc Rate must be more than zero'];
    if(self.payType!=='Monthly'){const used=finPlanUsed(self);if(self.rate*u<used-0.005)return ['That is below what is provisioned',finAmt(used)+' is already booked against it.'];}
    return null;
  },
  blank:function(){return {payType:'',units:'',excRate:'',comment:''};},
  draftOf:function(r){return {payType:r.payType,units:String(r.units),excRate:String(r.excRate),comment:r.comment};},
  make:function(d,self){
    return finPlanCalc({rate:self.rate,tax:self.tax,units:self.payType!=='Monthly'?parseFloat(d.units):1,excRate:parseFloat(d.excRate),comment:d.comment});
  },
  addSub:''
});

/* ══ PROVISIONS ═════════════════════════════════════════════════════════════
   Old Direct / Indirect × Expense (Account Payable) / Revenue (Account
   Receivable) Provision. The form follows the old one: Date, Business
   Partner Details, Taxes, Other.
   A direct provision is booked against a planning number - its NF Type -
   found from the NF Type Date (the month) and the partner; when one number
   fits it is picked, with the amount it has left. The total after tax is
   worked out. Due is 30 days after the invoice date (the old form had no
   due date). */
function fpvSeed(id,key,side,nature,plan,bp,head,invoice,date,amount,taxable,status,by,particulars){
  const pl=plan?finPlanFind(plan[0],plan[1],side):null;
  return {id:id,key:key,side:side,nature:nature,planId:pl?pl.id:null,bp:bp,head:head,expFor:side==='Revenue'?'Indian Revenue':head==='Payroll Cost'?'Salary':head==='Travel'?'Employee Expense':'Others',txnType:'Invoice',
    vchDate:date,invDate:date,nfDate:pl?plan[1]+'-01':date,particulars:particulars,invoice:invoice,email:'',
    amount:amount==null?(pl?pl.amount:0):amount,taxable:taxable?'Yes':'No',gst:taxable?'18%':'0%',inst:'No',instN:'',
    branch:(finBp(bp)||{}).branch||'',status:status,createdBy:by,createdAt:finStamp(date,'12:00:00 PM')};
}
const finProvData=[
  fpvSeed(13,4005,'Revenue','Direct',['ORD-2063','2026-10'],'Helios Retail Pvt Ltd','EOR Fees','ODH/26-27/0425','2026-10-31',null,true,'Approved','Meera Iyer','EOR fees, Karthik Rao, October'),
  fpvSeed(12,4004,'Revenue','Indirect',null,'Helios Retail Pvt Ltd','Consulting Income','ODH/26-27/0390','2026-09-15',40000,true,'Approved','Meera Iyer','Store rollout consulting'),
  fpvSeed(11,4003,'Revenue','Direct',['ORD-2057','2026-10'],'Brightpath Learning LLP','Contractor Billing','ODH/26-27/0421','2026-10-31',null,true,'Approved','Meera Iyer','Contractor billing, Anita Desai, October'),
  fpvSeed(10,4002,'Revenue','Direct',['ORD-2041','2026-11'],'Acme Robotics India Pvt Ltd','EOR Fees','ODH/26-27/0466','2026-11-30',null,true,'Pending','Tarak Swain','EOR fees, Ravi Kumar, November'),
  fpvSeed(9,4001,'Revenue','Direct',['ORD-2041','2026-10'],'Acme Robotics India Pvt Ltd','EOR Fees','ODH/26-27/0418','2026-10-31',null,true,'Approved','Tarak Swain','EOR fees, Ravi Kumar, October'),
  fpvSeed(8,3008,'Expense','Indirect',null,'Tarak Swain','Travel','EXP-TS-0911','2026-09-11',12500,false,'Rejected','Tarak Swain','Client visit, Pune'),
  fpvSeed(7,3007,'Expense','Indirect',null,'Regus Workspaces','Office Rent','RW/HYD/1126','2026-11-01',85000,true,'Approved','Tarak Swain','Office rent, Hyderabad, November'),
  fpvSeed(6,3006,'Expense','Indirect',null,'Regus Workspaces','Office Rent','RW/HYD/1026','2026-10-01',85000,true,'Approved','Tarak Swain','Office rent, Hyderabad, October'),
  fpvSeed(5,3005,'Expense','Indirect',null,'Nimbus Cloud Services Pvt Ltd','Cloud Hosting','NCS-INV-8012','2026-10-31',50000,true,'Approved','Meera Iyer','Cloud hosting, October'),
  fpvSeed(4,3004,'Expense','Indirect',null,'Nimbus Cloud Services Pvt Ltd','Cloud Hosting','NCS-INV-7781','2026-09-30',50000,true,'Approved','Meera Iyer','Cloud hosting, September'),
  fpvSeed(3,3003,'Expense','Direct',['ORD-2057','2026-10'],'Swift Staffing Solutions','Contractor Fees','SSS/26/1190','2026-10-31',null,true,'Approved','Tarak Swain','Contractor fees, Anita Desai, October'),
  fpvSeed(2,3002,'Expense','Direct',['ORD-2041','2026-11'],'Swift Staffing Solutions','Payroll Cost','SSS/26/1251','2026-11-28',null,true,'Pending','Tarak Swain','Payroll, Ravi Kumar, November'),
  fpvSeed(1,3001,'Expense','Direct',['ORD-2041','2026-10'],'Swift Staffing Solutions','Payroll Cost','SSS/26/1184','2026-10-31',null,true,'Approved','Tarak Swain','Payroll, Ravi Kumar, October')
];
function finProvTax(v){return Math.round(v.amount*finGstPct(v.gst))/100;}
function finProvTotal(v){return v.amount+finProvTax(v);}
function finProvDue(v){return finAddDays(v.invDate||v.vchDate,30);}
/* Settled = approved payments; pending ones are counted when deciding how much
   more can be paid, so two drafts cannot pay the same invoice twice. */
function finProvPaid(v,incPending,except){
  return finPayData.filter(function(y){return y!==except&&(y.status==='Approved'||(incPending&&y.status==='Pending'));})
    .reduce(function(t,y){return t+y.lines.reduce(function(u,l){return l.provId===v.id?u+l.amount:u;},0);},0);
}
/* NF Type = ORDER_MMYYYY: a direct provision's order is its planning number's
   (the contract), an indirect one's is its ledger's code. */
function finProvOrder(v){const pl=finPlan(v.planId);return pl?pl.order:finCode(v.head);}
function finProvNf(v){const pl=finPlan(v.planId);return pl?pl.nfType:finNf(finCode(v.head),v.nfDate);}
/* Final Status: how far an approved provision is settled. */
function finProvFinal(v){
  if(v.status!=='Approved')return '';
  const exp=v.side==='Expense',paid=finProvPaid(v);
  return finProvOut(v)<0.005?(exp?'Paid':'Received'):paid>0.005?(exp?'Part Paid':'Part Received'):(exp?'Unpaid':'Not Received');
}
function finLedgerType(name){const b=finBp(name);return b?b.cat:'Ledger · '+finLedgerGroup(name);}
function finProvOut(v){return Math.max(0,Math.round((finProvTotal(v)-finProvPaid(v))*100)/100);}
function finProvLabel(v){return v.keyStr+' · '+v.bp+' · '+finAmt(finProvTotal(v)-finProvPaid(v,true))+' open';}
function finSideLabel(side){return side==='Expense'?'Expense (Account Payable)':'Revenue (Account Receivable)';}
function finPlan(id){return finPlanData.find(function(x){return x.id===id;})||null;}
function finProvSide(d){return String(d.side||'').split(' ')[0];}
function finProvHeads(side,nature){return side==='Revenue'?(nature==='Direct'?FIN_DIR_REV:FIN_REV_HEADS):(nature==='Direct'?FIN_DIR_EXP:FIN_EXP_HEADS);}
function finProvSelf(){return FIN.fpv.st.editing?finRec('fpv',FIN.fpv.st.sel):null;}
/* Planning numbers a direct provision can be booked against: approved, same
   side, same partner, the NF Type Date's month, with something left. */
function finProvPlans(d){
  const side=finProvSide(d),ym=String(d.nfDate||'').slice(0,7),self=finProvSelf();
  return finPlanData.filter(function(pl){return pl.side===side&&pl.status==='Approved'&&pl.bp===d.bp&&pl.month===ym
    &&(pl.amount-finPlanUsed(pl,self)>0.005||finPlanLabel(pl)===d.plan);});
}
function finOutCell(v){
  if(v.status!=='Approved')return '<div class="lp-c-plain is-none">Once approved</div>';
  const out=finProvOut(v),f=finProvFinal(v);
  if(out<0.005)return axBadge(statusTone(f),f);
  const due=finProvDue(v),late=due<finToday();
  return axBadge(statusTone(f),f)+'<div class="lp-c-sub'+(late?' fin-late':'')+'">'+finAmt(out)+(late?' overdue':' open')+'</div>';
}
/* Old From BP / To BP: money moves from the expense ledger to the payee, or
   from the client to the revenue ledger. */
function finProvFT(v){
  const led={name:v.head,type:v.nature+' '+(v.side==='Expense'?'Expense':'Revenue')},bp=finBp(v.bp),party={name:v.bp,type:bp?bp.cat:''};
  return v.side==='Expense'?{from:led.name,fromType:led.type,to:party.name,toType:party.type}:{from:party.name,fromType:party.type,to:led.name,toType:led.type};
}
finReg({page:'fin-prov',pre:'fpv',title:'Provisions',noun:'Provision',plural:'provisions',data:finProvData,
  keyOf:function(r){return (r.side==='Expense'?'EXP-':'REV-')+r.key;},name:function(r){return r.bp;},
  hay:function(r){const pl=finPlan(r.planId);return [r.bp,r.invoice,r.email,r.particulars,r.head,r.side,r.nature,r.expFor,r.txnType,finProvNf(r),pl?pl.keyStr:''].join(' ');},
  searchPh:'Search',
  actions:{html:function(){return '<button class="btn-outline" onclick="finExport(\'fpv\')">Export</button>';}},
  csv:{head:['Expense / Revenue No.','Type','From BP Type','From BP Name','To BP Type','To BP Name','Entity Name','NF Type','Order','Period','Voucher Date','Invoice Date',
      'Particulars','Gross Amount','Taxes','Net Amount','Total Amount (Local Currency)','Status','Final Status','Invoice Reference','Email Reference'],
    row:function(r){const ft=finProvFT(r);return [r.keyStr,r.nature+' '+r.side,ft.fromType,ft.from,ft.toType,ft.to,FIN_ENTITY,finProvNf(r),finProvOrder(r),finPer(r.nfDate),r.vchDate,r.invDate,
      r.particulars,r.amount.toFixed(2),finProvTax(r).toFixed(2),finProvTotal(r).toFixed(2),finProvTotal(r).toFixed(2),r.status,finProvFinal(r),r.invoice,r.email];}},
  path:{Approved:['Approved'],Rejected:['Rejected'],Cancelled:['Approved','Cancelled']},
  notes:function(r,st){return {Approved:'Invoice checked against the order, approved.',Rejected:'Bill not supported by a receipt.',Cancelled:'Invoice withdrawn by the partner.'}[st];},
  left:{'Pending':[{title:'Approve or Reject',owner:'Finance Admin'}],'Approved':[{title:'Settle (pay or receive)',owner:'Accounts Team'}],'Rejected':[{title:'Reopen for Review',owner:'Finance Admin'}]},
  blockMove:'Cancelled',
  blockers:function(r){const n=finPayData.filter(function(y){return finPayHas(y,r.id)&&(y.status==='Pending'||y.status==='Approved');}).length;
    return n?[n+' '+(r.side==='Expense'?'payment':'receipt')+(n===1?'':'s')]:[];},
  canEdit:function(r){return r.status==='Pending';},
  lockNote:function(r){return r.status==='Approved'?'Approved - posted to the ledger and frozen. Cancel it from Logs to reverse it.':r.status+' - not editable.';},
  filters:[
    {id:'kind',ph:'All Types',opts:function(){return ['Direct Expense','Indirect Expense','Direct Revenue','Indirect Revenue'];},get:function(r){return r.nature+' '+r.side;}},
    {id:'expFor',ph:'All Categories',opts:function(){return FIN_EXP_FOR.concat(FIN_REV_FOR);},get:function(r){return r.expFor;}},
    {id:'month',ph:'All Months',opts:function(){return FIN_MONTHS.map(finMonthLabel);},get:function(r){return finMonthLabel(String(r.vchDate).slice(0,7));}}
  ],
  cols:[
    {h:'Expense / Revenue No.',td:function(r){return finMain(r.keyStr,axDate(r.vchDate));}},
    {h:'From → To BP',td:function(r){const ft=finProvFT(r);return '<div class="lp-c-plain ax-c-trunc">'+sbEsc(ft.from)+'</div><div class="lp-c-sub ax-c-trunc">to '+sbEsc(ft.to)+'</div>';}},
    {h:'NF Type',td:function(r){return finPlain(sbEsc(finProvNf(r)),'Order '+sbEsc(finProvOrder(r)));}},
    {h:'Net Amount',num:true,td:function(r){return finPlain(finAmt(finProvTotal(r)),r.taxable==='Yes'?'incl. GST '+r.gst:'Not taxable');}},
    {h:'Final Status',td:finOutCell}
  ],
  hero:function(r){return {icon:FIN_ICO.doc,meta:[r.keyStr,r.nature+' '+finSideLabel(r.side),finAmt(finProvTotal(r))]};},
  detail:function(r){
    const pl=finPlan(r.planId),settled=finProvPaid(r),exp=r.side==='Expense';
    return axField(EC_ICO.tag,'Type',r.nature+' '+finSideLabel(r.side))
      +axField(AX_ICO.fCal,'Voucher Date',axDate(r.vchDate))
      +axField(AX_ICO.fCal,'Invoice Date',axDate(r.invDate))
      +axField(AX_ICO.fCal,'NF Type Date',axDate(r.nfDate))
      +axField(EC_ICO.tag,'NF Type',sbEsc(finProvNf(r))+' <span class="ax-sub">Order '+sbEsc(finProvOrder(r))+' · Period '+finPer(r.nfDate)+'</span>')
      +(pl?axField(FIN_ICO.plan,'Planning Number',finLink('fpl',pl)+' <span class="ax-sub">'+sbEsc(pl.user)+'</span>'):'')
      +axField(FIN_ICO.pay,'Final Status',r.status==='Approved'?finProvFinal(r):'Once approved')
      +axField(SK_ICO.layers,exp?'Expense For':'Revenue For',sbEsc(r.expFor))
      +axField(SK_ICO.layers,(exp?'Dr. ':'Cr. ')+r.nature+(exp?' Expense':' Revenue'),sbEsc(r.head))
      +axField(FIN_ICO.bp,exp?'Cr. To BP':'Dr. From BP',sbEsc(r.bp))
      +axField(EC_ICO.tag,'Transaction Type',sbEsc(r.txnType))
      +axField(AX_ICO.fCash,'Amount',finAmt(r.amount)+' <span class="ax-sub">INR</span>')
      +axField(AX_ICO.fCash,'Taxable',r.taxable==='Yes'?'Yes <span class="ax-sub">GST '+r.gst+' · '+finAmt(finProvTax(r))+'</span>':'No')
      +axField(AX_ICO.fCash,'Total Amount (After Tax)',finAmt(finProvTotal(r)))
      +axField(AX_ICO.fCash,exp?'Paid':'Received',r.status==='Approved'?finAmt(settled)+' <span class="ax-sub">'+finAmt(finProvOut(r))+' outstanding, due '+axDate(finProvDue(r))+'</span>':'Once approved')
      +axField(SK_ICO.layers,'Payment in Installments',r.inst==='Yes'?'Yes <span class="ax-sub">'+sbEsc(r.instN)+' installments</span>':'No')
      +axField(AX_ICO.fHash,'Invoice Reference',sbEsc(r.invoice))
      +axField(AX_ICO.fMail,'Email Reference',sbEsc(r.email))
      +axField(AX_ICO.fBuild,'Branch',sbEsc(r.branch))
      +axField(FIN_ICO.note,'Particulars',sbEsc(r.particulars),true);
  },
  tabs:[{id:'settlements',label:function(r){return r.side==='Expense'?'Payments':'Receipts';},html:function(r){
    const list=finPayData.filter(function(y){return finPayHas(y,r.id)&&y.status!=='Deleted';});
    const word=r.side==='Expense'?'Payments':'Receipts';
    return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">'+word+' Against This Provision</span><span class="ax-count">'+list.length+'</span></div>'
      +finTable(['Reference','Date','Amount','Status'],list.map(function(y){return [finLink('fpy',y)+(y.lines.length>1?' <span class="ax-sub">1 of '+y.lines.length+'</span>':''),axDate(y.date),finAmt(finPayLine(y,r.id)),axBadge(statusTone(y.status),y.status)];}),
        'Nothing has been '+(r.side==='Expense'?'paid':'received')+' against this provision yet.',[2]);
  }}],
  form:[
    {k:'sec0',kind:'section',label:'Provision',edit:false},
    {k:'side',label:'Provision For',kind:'sel',req:true,hook:true,edit:false,opts:function(){return FIN_SIDES.map(finSideLabel);},ph:'Payable or Receivable'},
    {k:'nature',label:'Nature',kind:'seg',req:true,edit:false,opts:function(){return FIN_NATURES;},
      note:function(d){return d.nature==='Direct'?'Direct: booked against a planning number (its NF Type).':'Indirect: an overhead, booked to a head.';}},
    {k:'sec1',kind:'section',label:'Date'},
    {k:'vchDate',label:'Voucher Date',kind:'date',req:true},
    {k:'invDate',label:'Invoice Date',kind:'date'},
    {k:'nfDate',label:'NF Type Date',kind:'date',req:true,hook:true,note:function(){return 'Any day in the month the cost or income belongs to.';}},
    {k:'expFor',label:function(d){return finProvSide(d)==='Revenue'?'Revenue For':'Expense For';},kind:'sel',req:true,opts:function(d){return finProvSide(d)==='Revenue'?FIN_REV_FOR:FIN_EXP_FOR;},ph:'Select Option'},
    {k:'particulars',label:'Particulars',kind:'text',req:true,full:true,ph:'Particulars'},
    {k:'sec2',kind:'section',label:'Business Partner Details'},
    {k:'bp',label:function(d){return finProvSide(d)==='Revenue'?'Dr. From BP':'Cr. To BP';},kind:'sel',req:true,hook:true,
      opts:function(d){return finCounterparties(d.bp);},ph:'Select BP'},
    {k:'head',label:function(d){const s=finProvSide(d);return (s==='Revenue'?'Cr. ':'Dr. ')+d.nature+(s==='Revenue'?' Revenue':' Expense');},kind:'sel',req:true,hook:true,
      show:function(d){return !!d.side;},hint:function(){return 'Pick Provision For first';},
      opts:function(d){return finProvHeads(finProvSide(d),d.nature);},ph:'Select Ledger',
      add:{noun:'Ledger',list:function(d){return finProvHeads(finProvSide(d),d.nature);},
        after:function(v,d){FIN_SYS_LEDGERS[v]=(d.nature==='Direct'?'Direct ':'Indirect ')+(finProvSide(d)==='Revenue'?'Income':'Expenses');}}},
    {k:'plan',label:'NF Type',kind:'sel',req:true,hook:true,
      show:function(d){return d.nature==='Direct'&&!!d.side&&!!d.bp&&!!d.nfDate;},
      hint:function(d){return d.nature!=='Direct'?'Direct provisions only':'Pick the BP and NF Type Date first';},
      opts:function(d){return finProvPlans(d).map(finPlanLabel);},ph:'Select Planning Number',
      note:function(d){
        if(d.nature!=='Direct')return '';
        const pl=finByKey(finPlanData,d.plan);
        if(pl)return finAmt(Math.max(0,pl.amount-finPlanUsed(pl,finProvSelf())))+' left of '+finAmt(pl.amount)+' on '+pl.keyStr+'.';
        return d.bp&&d.nfDate&&!finProvPlans(d).length?'No approved planning number for '+sbEsc(d.bp)+' in '+finMonthLabel(String(d.nfDate).slice(0,7))+'.':'';}},
    {k:'nf',label:'Enter NF Type',kind:'calc',show:function(d){return d.nature==='Indirect';},
      calc:function(d){const n=finNf(finCode(d.head),d.nfDate);return n?sbEsc(n):'<span class="ax-sub">From the ledger and the NF Type Date</span>';}},
    {k:'txnType',label:'Transaction Type',kind:'sel',req:true,opts:function(){return FIN_TXN_TYPES;},ph:'Select Type'},
    {k:'amount',label:'Amount',kind:'money',req:true,ph:'Net Amount'},
    {k:'sec3',kind:'section',label:'Taxes'},
    {k:'taxable',label:'Taxable',kind:'seg',req:true,opts:function(){return ['No','Yes'];}},
    {k:'gst',label:'GST Rate',kind:'sel',req:true,show:function(d){return d.taxable==='Yes';},hint:function(){return 'Not taxable';},
      hook:true,opts:function(){return FIN_GST.filter(function(g){return g!=='0%';});},ph:'Select Rate'},
    {k:'total',label:'Total Amount (After Tax)',kind:'calc',calc:function(d){
      const a=parseFloat(d.amount)||0,t=d.taxable==='Yes'?Math.round(a*finGstPct(d.gst))/100:0;
      return finAmt(a+t)+(t?' <span class="ax-sub">incl. GST '+finAmt(t)+'</span>':'');}},
    {k:'sec4',kind:'section',label:'Other'},
    {k:'inst',label:'Payment in Installments?',kind:'seg',req:true,opts:function(){return ['No','Yes'];}},
    {k:'instN',label:'Number of Installments',kind:'text',req:true,ph:'e.g. 3',show:function(d){return d.inst==='Yes';},hint:function(){return 'One payment';}},
    {k:'invoice',label:'Invoice Reference',kind:'text',ph:'Invoice Reference'},
    {k:'email',label:'Email Reference',kind:'text',ph:'Email Reference'}
  ],
  /* Changing what the provision is clears what no longer fits; when one
     planning number fits it is picked, with what it has left. */
  onChange:function(d){
    const side=finProvSide(d);
    if(d.head&&finProvHeads(side,d.nature).indexOf(d.head)<0)d.head='';
    if(d.expFor&&(side==='Revenue'?FIN_REV_FOR:FIN_EXP_FOR).indexOf(d.expFor)<0)d.expFor='';
    if(d.nature!=='Direct')d.plan='';
    else{
      const list=finProvPlans(d);
      if(d.plan&&!list.some(function(pl){return finPlanLabel(pl)===d.plan;}))d.plan='';
      if(!d.plan&&list.length===1)d.plan=finPlanLabel(list[0]);
      const pl=finByKey(finPlanData,d.plan);
      if(pl){if(!d.head)d.head=pl.ledger;if(!d.amount)d.amount=String(Math.max(0,pl.amount-finPlanUsed(pl,finProvSelf())));}
    }
    if(d.taxable!=='Yes')d.gst='';else if(!d.gst)d.gst='18%';
    if(d.inst!=='Yes')d.instN='';
  },
  check:function(d,self){
    if(d.invDate&&d.vchDate<d.invDate)return ['Voucher Date is before the Invoice Date'];
    const a=parseFloat(d.amount);if(!(a>0))return ['Amount must be more than zero'];
    if(d.inst==='Yes'&&!(parseInt(d.instN,10)>=2))return ['Number of Installments must be 2 or more'];
    if(d.nature==='Direct'){
      const pl=finByKey(finPlanData,d.plan);if(!pl)return ['NF Type is required','Pick the planning number this is booked against.'];
      const left=pl.amount-finPlanUsed(pl,self);
      if(a>left+0.005)return ['Amount is more than the planning number has left',finAmt(Math.max(0,left))+' left on '+pl.keyStr+'.'];
    }
    if(d.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))return ['Email Reference is not a valid email',d.email];
    const twin=d.invoice&&finProvData.find(function(v){return v!==self&&v.status!=='Rejected'&&v.status!=='Cancelled'&&v.bp===d.bp&&v.invoice.toLowerCase()===d.invoice.toLowerCase();});
    if(twin)return ['This invoice is already provisioned',twin.keyStr+' · '+twin.bp];
    return null;
  },
  blank:function(f){const k=String(f.kind||'').split(' ');return {side:k[1]?finSideLabel(k[1]):'',nature:k[0]||'Direct',vchDate:finToday(),invDate:finToday(),nfDate:finToday(),expFor:f.expFor||'',particulars:'',
    bp:'',head:'',plan:'',txnType:'Others',amount:'',taxable:'No',gst:'',inst:'No',instN:'',invoice:'',email:''};},
  draftOf:function(r){const pl=finPlan(r.planId);
    return {side:finSideLabel(r.side),nature:r.nature,vchDate:r.vchDate,invDate:r.invDate,nfDate:r.nfDate,expFor:r.expFor,particulars:r.particulars,
      bp:r.bp,head:r.head,plan:pl?finPlanLabel(pl):'',txnType:r.txnType,amount:String(r.amount),taxable:r.taxable,gst:r.taxable==='Yes'?r.gst:'',
      inst:r.inst,instN:r.instN,invoice:r.invoice,email:r.email};},
  make:function(d,self){
    const side=self?self.side:finProvSide(d),nature=self?self.nature:d.nature,pl=nature==='Direct'?finByKey(finPlanData,d.plan):null;
    return {key:self?self.key:finNextKey(finProvData,function(x){return x.side===side;}),side:side,nature:nature,planId:pl?pl.id:null,
      bp:d.bp,head:d.head,expFor:d.expFor,txnType:d.txnType,vchDate:d.vchDate,invDate:d.invDate||d.vchDate,nfDate:d.nfDate,
      particulars:d.particulars,invoice:d.invoice,email:d.email,amount:parseFloat(d.amount),taxable:d.taxable,gst:d.taxable==='Yes'?d.gst:'0%',
      inst:d.inst,instN:d.inst==='Yes'?d.instN:'',branch:(finBp(d.bp)||{}).branch||''};
  },
  addSub:'An invoice owed to a vendor (account payable) or by a client (account receivable). It posts to the ledger once approved.'
});

/* ══ PAYMENTS & RECEIPTS ════════════════════════════════════════════════════
   Old Direct / Indirect Expense Payment and Direct / Indirect Revenue Receipt
   (four pages) plus Multiple Provision Single Payment. A payment settles
   approved expense provisions from one bank account; a receipt settles a
   revenue provision into one. Its lines say which provisions and how much
   of each - one line from + Add, several from Multiple Provision Single
   Payment (one bank transaction for, say, a month's salaries).
   Payment Nature, the BP on the other side, the invoice details and the NF
   Type come from the provision and are not typed. Taxable here means tax
   deducted at source (TDS): the bank moves the net, the partner is settled
   for the gross. */
function fpySeed(id,key,side,provId,amount,date,bank,ref,status,by){
  const v=finProvData.find(function(x){return x.id===provId;});
  if(amount==null)amount=v?finProvTotal(v):0;
  return {id:id,key:key,side:side,lines:[{provId:provId,amount:amount}],approval:side==='Expense'?'APR/26/'+(410+id):'',particulars:v?v.particulars:'',
    date:date,bank:bank,ref:ref,taxable:'No',tds:'',raisedBy:finEmailOf(by),cat:v?v.expFor:'',status:status,createdBy:by,createdAt:finStamp(date,'02:00:00 PM')};
}
const finPayData=[
  fpySeed(7,6003,'Revenue',12,47200,'2026-10-20','HDFC Bank – Current A/c','HDFCR26293004418','Approved','Meera Iyer'),
  fpySeed(6,6002,'Revenue',9,300000,'2026-11-25','HDFC Bank – Current A/c','HDFCR26329001187','Approved','Tarak Swain'),
  fpySeed(5,6001,'Revenue',11,null,'2026-11-20','ICICI Bank – Current A/c','ICICN26324008831','Approved','Meera Iyer'),
  fpySeed(4,5004,'Expense',5,59000,'2026-11-29','ICICI Bank – Current A/c','ICICN26333002214','Pending','Meera Iyer'),
  fpySeed(3,5003,'Expense',6,100300,'2026-10-09','HDFC Bank – Current A/c','628212345678','Approved','Tarak Swain'),
  fpySeed(2,5002,'Expense',4,59000,'2026-10-14','ICICI Bank – Current A/c','ICICN26287004402','Approved','Meera Iyer'),
  fpySeed(1,5001,'Expense',1,354000,'2026-11-14','HDFC Bank – Current A/c','HDFCN26318002211','Approved','Tarak Swain')
];
function finProv(id){return finProvData.find(function(x){return x.id===id;})||null;}
function finPayWord(side){return side==='Expense'?'Payment':'Receipt';}
function finPayHas(y,provId){return y.lines.some(function(l){return l.provId===provId;});}
function finPayLine(y,provId){return y.lines.reduce(function(t,l){return l.provId===provId?t+l.amount:t;},0);}
function finPayProvs(y){return y.lines.map(function(l){return finProv(l.provId);}).filter(Boolean);}
function finPayFirst(y){return finPayProvs(y)[0]||null;}
function finPayGross(y){return Math.round(y.lines.reduce(function(t,l){return t+l.amount;},0)*100)/100;}
function finPayTds(y){return y.taxable==='Yes'?Math.round(finPayGross(y)*finGstPct(y.tds))/100:0;}
function finPayNet(y){return Math.round((finPayGross(y)-finPayTds(y))*100)/100;}
function finPayParty(y){const ps=finPayProvs(y),names=ps.map(function(v){return v.bp;}).filter(function(n,i,a){return a.indexOf(n)===i;});
  return names.length?names[0]+(names.length>1?' +'+(names.length-1):''):'—';}
function finPayNature(y){const v=finPayFirst(y);return v?v.nature+' '+v.side:'';}
/* Old From BP / To BP: a payment goes from the entity's bank to the partner, a receipt the other way. */
function finPayFT(y){
  const v=finPayFirst(y),bp=v?finBp(v.bp):null,party={name:finPayParty(y),type:bp?bp.cat:''},bank={name:y.bank,type:'Entity Bank'};
  return y.side==='Expense'?{from:bank.name,fromType:bank.type,to:party.name,toType:party.type}:{from:party.name,fromType:party.type,to:bank.name,toType:bank.type};
}
function finPaySelf(){return FIN.fpy.st.editing?finRec('fpy',FIN.fpy.st.sel):null;}
function finPayOpen(v,self){return Math.round((finProvTotal(v)-finProvPaid(v,true,self))*100)/100;}
finReg({page:'fin-pay',pre:'fpy',title:'Payments & Receipts',noun:'Payment / Receipt',plural:'payments or receipts',data:finPayData,
  keyOf:function(r){return (r.side==='Expense'?'PAY-':'RCT-')+r.key;},name:finPayParty,
  hay:function(r){return [finPayParty(r),r.ref,r.approval,r.particulars,r.bank,r.raisedBy,r.cat].concat(finPayProvs(r).map(function(v){return v.keyStr+' '+finProvNf(v)+' '+v.invoice;})).join(' ');},
  searchPh:'Search',
  actions:{html:function(){return '<button class="btn-outline" onclick="finMultiOpen()" title="Multiple Provision Single Payment: pay several provisions of one category in one bank transaction">Multiple Payment</button>';}},
  extra:function(){return finMultiHTML();},
  path:{Approved:['Approved'],Rejected:['Rejected'],Cancelled:['Approved','Cancelled']},
  notes:function(r,st){return {Approved:'Matches the bank advice, approved.',Rejected:'Bank transaction ref does not match the bank.',Cancelled:'Returned by the bank.'}[st];},
  left:{'Pending':[{title:'Approve or Reject',owner:'Finance Admin'}],'Approved':[{title:'Reconcile on the bank statement',owner:'Accounts Team'}],'Rejected':[{title:'Reopen for Review',owner:'Finance Admin'}]},
  blockMove:'Cancelled',
  blockers:function(r){return finBankData.some(function(b){return b.matchId===r.id&&b.status==='Reconciled';})?['a reconciled bank line']:[];},
  canEdit:function(r){return r.status==='Pending'&&r.lines.length===1;},
  lockNote:function(r){return r.status==='Approved'?'Approved - posted and frozen. Cancel it from Logs to reverse it.':r.lines.length>1?'Pays '+r.lines.length+' provisions in one go - reject it and make it again to change it.':r.status+' - not editable.';},
  filters:[
    {id:'kind',ph:'All Types',opts:function(){return ['Direct Expense','Indirect Expense','Direct Revenue','Indirect Revenue'];},get:finPayNature},
    {id:'month',ph:'All Months',opts:function(){return FIN_MONTHS.map(finMonthLabel);},get:function(r){return finMonthLabel(String(r.date).slice(0,7));}}
  ],
  cols:[
    {h:'Payment / Receipt No.',td:function(r){return finMain(r.keyStr,axDate(r.date));}},
    {h:'From BP',td:function(r){const ft=finPayFT(r);return '<div class="lp-c-plain ax-c-trunc">'+sbEsc(ft.from)+'</div><div class="lp-c-sub">'+sbEsc(ft.fromType)+'</div>';}},
    {h:'To BP',td:function(r){const ft=finPayFT(r);return '<div class="lp-c-plain ax-c-trunc">'+sbEsc(ft.to)+'</div><div class="lp-c-sub">'+sbEsc(ft.toType)+'</div>';}},
    {h:'NF Type',td:function(r){const v=finPayFirst(r);return finPlain(v?sbEsc(finProvNf(v)):'',r.lines.length>1?r.lines.length+' provisions':v?'Order '+sbEsc(finProvOrder(v)):'');}},
    {h:'Amount',num:true,td:function(r){const t=finPayTds(r);return finPlain(finAmt(finPayNet(r)),t?'Gross '+finAmt(finPayGross(r))+' − TDS':finPayNature(r));}}
  ],
  hero:function(r){return {icon:FIN_ICO.pay,meta:[r.keyStr,finPayNature(r)+' '+finPayWord(r.side),finAmt(finPayNet(r))]};},
  detail:function(r){
    const v=finPayFirst(r),ft=finPayFT(r),m=finBankData.find(function(b){return b.matchId===r.id&&b.status==='Reconciled';}),exp=r.side==='Expense';
    return axField(EC_ICO.tag,exp?'Payment Nature':'Revenue Nature',finPayNature(r))
      +(exp?axField(AX_ICO.fHash,'Approval No. (Sent in Mail)',sbEsc(r.approval)):'')
      +axField(FIN_ICO.doc,exp?'Expense No.':'Revenue Provision Id',finPayProvs(r).map(function(x){return finLink('fpv',x);}).join(', ')+(r.cat?' <span class="ax-sub">'+sbEsc(r.cat)+'</span>':''))
      +axField(EC_ICO.tag,'NF Type',v?sbEsc(finProvNf(v))+(r.lines.length>1?' <span class="ax-sub">+'+(r.lines.length-1)+' more</span>':''):'')
      +axField(AX_ICO.fCal,finPayWord(r.side)+' Date',axDate(r.date))
      +axField(AX_ICO.fHash,'Bank Transaction Ref.',sbEsc(r.ref))
      +axField(FIN_ICO.bp,'From BP',sbEsc(ft.from)+' <span class="ax-sub">'+sbEsc(ft.fromType)+'</span>')
      +axField(FIN_ICO.bp,'To BP',sbEsc(ft.to)+' <span class="ax-sub">'+sbEsc(ft.toType)+'</span>')
      +axField(AX_ICO.fCash,'Gross Amount',finAmt(finPayGross(r))+' <span class="ax-sub">INR</span>')
      +axField(AX_ICO.fCash,'Taxable',r.taxable==='Yes'?'Yes <span class="ax-sub">TDS '+r.tds+' · '+finAmt(finPayTds(r))+'</span>':'No')
      +axField(AX_ICO.fCash,'Net Amount',finAmt(finPayNet(r))+' <span class="ax-sub">what the bank moves</span>')
      +(r.lines.length===1&&v?axField(AX_ICO.fCal,'Invoice Date',axDate(v.invDate))+axField(AX_ICO.fHash,'Invoice Reference',sbEsc(v.invoice))+axField(AX_ICO.fMail,'Email Reference',sbEsc(v.email)):'')
      +axField(AX_ICO.fMail,'Raised By (Email)',sbEsc(r.raisedBy))
      +axField(FIN_ICO.link,'Bank Statement',m?finLink('fbk',m)+' <span class="ax-sub">reconciled</span>':'Not reconciled yet')
      +axField(FIN_ICO.note,'Particulars',sbEsc(r.particulars),true);
  },
  tabs:[{id:'provisions',label:'Provisions',html:function(r){
    return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Provisions Settled</span><span class="ax-count">'+r.lines.length+'</span></div>'
      +finTable(['Provision','BP','NF Type','Amount'],r.lines.map(function(l){const v=finProv(l.provId);return [finLink('fpv',v),v?sbEsc(v.bp):'',v?sbEsc(finProvNf(v)):'',finAmt(l.amount)];})
        .concat(r.lines.length>1?[['Total','','',finAmt(finPayGross(r))]]:[]),'',[3]);
  }}],
  form:[
    {k:'sec0',kind:'section',label:'Basic'},
    {k:'side',label:'Payment For',kind:'sel',req:true,hook:true,edit:false,opts:function(){return ['Expense Payment','Revenue Receipt'];},ph:'Payment or Receipt'},
    {k:'prov',label:function(d){return d.side==='Revenue Receipt'?'Revenue Provision Id':'Expense No.';},kind:'sel',req:true,hook:true,
      show:function(d){return !!d.side;},hint:function(){return 'Pick Payment For first';},
      opts:function(d){const side=d.side==='Revenue Receipt'?'Revenue':'Expense',self=finPaySelf();
        return finProvData.filter(function(v){return v.side===side&&v.status==='Approved'&&(finPayOpen(v,self)>0.005||(self&&finPayHas(self,v.id)));}).map(finProvLabel).reverse();},
      note:function(d){const v=finByKey(finProvData,d.prov);return v?sbEsc(finProvNf(v))+' · '+sbEsc(v.particulars)+' · due '+axDate(finProvDue(v)):'Approved provisions with something left to settle.';}},
    {k:'nature',label:function(d){return d.side==='Revenue Receipt'?'Revenue Nature':'Payment Nature';},kind:'calc',calc:function(d){const v=finByKey(finProvData,d.prov);return v?v.nature+' '+v.side:'<span class="ax-sub">From the provision</span>';}},
    {k:'approval',label:'Approval No. (Sent in Mail)',kind:'text',req:true,ph:'Approval No.',show:function(d){return d.side!=='Revenue Receipt';},hint:function(){return 'Payments only';}},
    {k:'particulars',label:'Particulars',kind:'text',req:true,ph:'Particulars'},
    {k:'date',label:function(d){return d.side==='Revenue Receipt'?'Receipt Date':'Payment Date';},kind:'date',req:true},
    {k:'ref',label:'Bank Transaction Ref.',kind:'text',req:true,ph:'UTR / cheque number'},
    {k:'amount',label:'Gross Amount',kind:'money',req:true,ph:'Total Amount'},
    {k:'sec1',kind:'section',label:'Business Partner'},
    {k:'bank',label:function(d){return d.side==='Revenue Receipt'?'To BP (bank)':'From BP (bank)';},kind:'sel',req:true,opts:function(d){return finBanks(d.bank);},ph:'Select BP'},
    {k:'party',label:function(d){return d.side==='Revenue Receipt'?'From BP':'To BP';},kind:'calc',calc:function(d){const v=finByKey(finProvData,d.prov);return v?sbEsc(v.bp):'<span class="ax-sub">From the provision</span>';}},
    {k:'inv',label:'Invoice Date · Invoice Reference · Email Reference',kind:'calc',full:true,calc:function(d){const v=finByKey(finProvData,d.prov);
      return v?axDate(v.invDate)+' · '+(sbEsc(v.invoice)||'—')+' · '+(sbEsc(v.email)||'—'):'<span class="ax-sub">From the provision</span>';}},
    {k:'raisedBy',label:'Raised By (Email)',kind:'text',req:true,ph:'name@company.com'},
    {k:'sec2',kind:'section',label:'Taxes'},
    {k:'taxable',label:'Taxable',kind:'seg',req:true,opts:function(){return ['No','Yes'];},note:function(d){return d.taxable==='Yes'?'Tax deducted at source: the partner is settled for the gross, the bank moves the net.':'';}},
    {k:'tds',label:'TDS Rate',kind:'sel',req:true,hook:true,show:function(d){return d.taxable==='Yes';},hint:function(){return 'Not taxable';},opts:function(){return FIN_TDS;},ph:'Select Rate'},
    {k:'net',label:'Total Amount (After Tax)',kind:'calc',calc:function(d){
      const g=parseFloat(d.amount)||0,t=d.taxable==='Yes'?Math.round(g*finGstPct(d.tds))/100:0;
      return finAmt(g-t)+(t?' <span class="ax-sub">TDS '+finAmt(t)+'</span>':'')+' <span class="ax-sub">INR, local currency</span>';}}
  ],
  /* Picking a provision fills in what is left on it and its particulars. */
  onChange:function(d){
    const v=finByKey(finProvData,d.prov),side=d.side==='Revenue Receipt'?'Revenue':'Expense';
    if(v&&v.side!==side){d.prov='';return;}
    if(v&&!d.amount)d.amount=String(finPayOpen(v,finPaySelf()));
    if(v&&!d.particulars)d.particulars=v.particulars;
    if(d.taxable!=='Yes')d.tds='';
    if(side==='Revenue')d.approval='';
  },
  check:function(d,self){
    const v=finByKey(finProvData,d.prov);if(!v)return [finLab(FIN.fpy.form[2],d)+' is required'];
    const a=parseFloat(d.amount);if(!(a>0))return ['Gross Amount must be more than zero'];
    const left=finPayOpen(v,self);
    if(a>left+0.005)return ['Gross Amount is more than is outstanding',finAmt(Math.max(0,left))+' left on '+v.keyStr+'.'];
    if(d.date<v.invDate)return ['Date is before the invoice date',v.keyStr+' is dated '+axDate(v.invDate)+'.'];
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.raisedBy))return ['Raised By must be an email',d.raisedBy];
    return null;
  },
  blank:function(f){const k=f.kind||'';return {side:k.indexOf('Revenue')>=0?'Revenue Receipt':k.indexOf('Expense')>=0?'Expense Payment':'',prov:'',approval:'',particulars:'',
    date:finToday(),ref:'',amount:'',bank:f.bank||'',raisedBy:finEmailOf(CURRENT_USER),taxable:'No',tds:''};},
  draftOf:function(r){const v=finPayFirst(r);return {side:r.side==='Expense'?'Expense Payment':'Revenue Receipt',prov:v?finProvLabel(v):'',approval:r.approval,particulars:r.particulars,
    date:r.date,ref:r.ref,amount:String(finPayGross(r)),bank:r.bank,raisedBy:r.raisedBy,taxable:r.taxable,tds:r.tds};},
  make:function(d,self){const v=finByKey(finProvData,d.prov),side=self?self.side:(d.side==='Revenue Receipt'?'Revenue':'Expense');
    return {key:self?self.key:finNextKey(finPayData,function(x){return x.side===side;}),side:side,lines:[{provId:v.id,amount:parseFloat(d.amount)}],
      approval:side==='Expense'?d.approval:'',particulars:d.particulars,date:d.date,bank:d.bank,ref:d.ref,taxable:d.taxable,tds:d.taxable==='Yes'?d.tds:'',
      raisedBy:d.raisedBy,cat:v.expFor};},
  addSub:'Settles one approved provision: an expense payment from a bank account, or a revenue receipt into one. Never more than is outstanding.'
});

/* ── Multiple Provision Single Payment ────────────────────────────────────
   Old screen: Payment For (Category), Branch, Department, Expense Date, then
   pick the provisions. One payment, one bank transaction, several lines.
   (No department is kept on a provision here, so that filter is left out.) */
const finMulti={open:false,cat:'',branch:'',month:'',picks:{},bank:'',date:'',ref:'',approval:'',raisedBy:'',particulars:''};
function finMultiOpen(){
  if(page!=='fin-pay')navigatePage('fin-pay');
  Object.assign(finMulti,{open:true,cat:'',branch:'',month:'',picks:{},bank:'',date:finToday(),ref:'',approval:'',raisedBy:finEmailOf(CURRENT_USER),particulars:''});
  renderADTPage();
}
function finMultiClose(){finMulti.open=false;renderADTPage();}
function finMultiRows(){
  const m=finMulti;if(!m.cat)return [];
  return finProvData.filter(function(v){return v.side==='Expense'&&v.status==='Approved'&&v.expFor===m.cat&&(!m.branch||v.branch===m.branch)
    &&(!m.month||finMonthLabel(String(v.vchDate).slice(0,7))===m.month)&&finPayOpen(v,null)>0.005;});
}
function finMultiSync(){
  const m=finMulti,cs=function(id){return document.getElementById('csw-'+id)?getCSValue(id):null;},val=function(id){const el=document.getElementById(id);return el?el.value.trim():null;};
  ['cat','branch','month','bank'].forEach(function(k){const v=cs('fpm-'+k);if(v!=null)m[k]=v;});
  ['date','ref','approval','raisedBy','particulars'].forEach(function(k){const v=val('fpm-'+k);if(v!=null)m[k]=v;});
  document.querySelectorAll('.fpm-pick').forEach(function(el){m.picks[el.dataset.id]=el.checked;});
}
function finMultiHook(){finMultiSync();renderADTPage();}
function finMultiPicked(){return finMultiRows().filter(function(v){return finMulti.picks[v.id];});}
function finMultiTick(){finMultiSync();const el=document.getElementById('fpm-total'),list=finMultiPicked();
  if(el)el.textContent=list.length+' selected · '+finAmt(list.reduce(function(t,v){return t+finPayOpen(v,null);},0));}
function finMultiAll(on){document.querySelectorAll('.fpm-pick').forEach(function(el){el.checked=on;});finMultiTick();}
function finMultiHTML(){
  const m=finMulti;if(!m.open)return '';
  const rows=finMultiRows(),picked=finMultiPicked(),tot=picked.reduce(function(t,v){return t+finPayOpen(v,null);},0);
  const grp=function(label,ctl,req,full){return '<div class="ep-form-group'+(full?' ep-form-full':'')+'"><label class="ep-form-label">'+label+(req?' <span class="req">*</span>':'')+'</label>'+ctl+'</div>';};
  const sec=function(t){return '<div class="ep-form-group ep-form-full fin-fsec"><div class="policy-section-title">'+t+'</div></div>';};
  const table=!m.cat?'<div class="lp-wf-empty">Pick the category to pay first.</div>'
    :!rows.length?'<div class="lp-wf-empty">No approved '+sbEsc(m.cat)+' provisions are waiting to be paid'+(m.branch?' in '+sbEsc(m.branch):'')+(m.month?' for '+sbEsc(m.month):'')+'.</div>'
    :'<div class="sb-hist-wrap"><table class="ax-hist fin-mini fin-pick"><thead><tr><th><input type="checkbox" aria-label="Select all" onchange="finMultiAll(this.checked)"'+(picked.length===rows.length?' checked':'')+'></th><th>Expense No.</th><th>To BP</th><th>NF Type</th><th class="fin-num">To Pay</th></tr></thead><tbody>'
      +rows.map(function(v){return '<tr><td><input type="checkbox" class="fpm-pick" data-id="'+v.id+'" onchange="finMultiTick()"'+(m.picks[v.id]?' checked':'')+'></td><td>'+v.keyStr+'</td><td>'+sbEsc(v.bp)+'</td><td>'+sbEsc(finProvNf(v))+'</td><td class="fin-num">'+finAmt(finPayOpen(v,null))+'</td></tr>';}).join('')
      +'</tbody></table></div><div class="fin-note" id="fpm-total">'+picked.length+' selected · '+finAmt(tot)+'</div>';
  return '<div class="ct-modal-overlay"><div class="ct-modal ct-modal--form ax-modal" onclick="event.stopPropagation()">'
    +'<div class="ct-modal-hdr"><span class="ct-modal-title">Multiple Provision Single Payment</span><button class="ct-modal-close" onclick="finMultiClose()">'+AX_ICO.x+'</button></div>'
    +'<p class="ct-modal-sub">Pay several approved expense provisions of one category from one bank transaction. Fields marked <span class="req">*</span> are required.</p>'
    +'<div class="ep-form-grid">'
      +sec('Filters')
      +grp('Payment For (Category)',axCS('fpm-cat',FIN_EXP_FOR,m.cat,'Select Option','finMultiHook'),true)
      +grp('Branch',axCS('fpm-branch',FIN_BRANCHES,m.branch,'All Branches','finMultiHook'))
      +grp('Expense Month',axCS('fpm-month',FIN_MONTHS.map(finMonthLabel),m.month,'All Months','finMultiHook'))
      +sec('Provisions')
      +'<div class="ep-form-group ep-form-full">'+table+'</div>'
      +sec('Payment')
      +grp('From BP (bank)',axCS('fpm-bank',finBanks(m.bank),m.bank,'Select BP'),true)
      +grp('Payment Date',apCD('fpm-date',m.date,'dd-mm-yyyy'),true)
      +grp('Bank Transaction Ref.','<input class="ep-form-input" id="fpm-ref" value="'+attrSafe(m.ref)+'" placeholder="UTR / cheque number">',true)
      +grp('Approval No. (Sent in Mail)','<input class="ep-form-input" id="fpm-approval" value="'+attrSafe(m.approval)+'" placeholder="Approval No.">',true)
      +grp('Raised By (Email)','<input class="ep-form-input" id="fpm-raisedBy" value="'+attrSafe(m.raisedBy)+'" placeholder="name@company.com">',true)
      +grp('Particulars','<input class="ep-form-input" id="fpm-particulars" value="'+attrSafe(m.particulars)+'" placeholder="e.g. November salaries">',true)
    +'</div>'
    +'<div class="ct-modal-foot"><div class="ct-modal-btns"><button class="ep-cancel-btn" onclick="finMultiClose()">Cancel</button>'
    +'<button class="ep-save-btn" onclick="finMultiSubmit()">Make Payment</button></div></div></div></div>';
}
function finMultiSubmit(){
  finMultiSync();const m=finMulti,list=finMultiPicked();
  const need=[[m.cat,'Payment For (Category)'],[list.length,'At least one provision'],[m.bank,'From BP (bank)'],[m.date,'Payment Date'],[m.ref,'Bank Transaction Ref.'],
    [m.approval,'Approval No.'],[m.raisedBy,'Raised By (Email)'],[m.particulars,'Particulars']];
  for(let i=0;i<need.length;i++)if(!need[i][0]){showToast(need[i][1]+' is required','error');return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.raisedBy)){showToast('Raised By must be an email','error',m.raisedBy);return;}
  const late=list.find(function(v){return m.date<v.invDate;});
  if(late){showToast('Payment Date is before an invoice date','error',late.keyStr+' is dated '+axDate(late.invDate)+'.');return;}
  const st=stampNow(),r={id:finPayData.reduce(function(x,y){return Math.max(x,y.id);},0)+1,key:finNextKey(finPayData,function(x){return x.side==='Expense';}),side:'Expense',
    lines:list.map(function(v){return {provId:v.id,amount:finPayOpen(v,null)};}),approval:m.approval,particulars:m.particulars,date:m.date,bank:m.bank,ref:m.ref,
    taxable:'No',tds:'',raisedBy:m.raisedBy,cat:m.cat,status:'Pending',createdBy:CURRENT_USER,createdAt:axStamp()};
  r.keyStr=FIN.fpy.keyOf(r);
  r.logs=[{date:st.date,time:st.time,user:CURRENT_USER,status:'Pending',action:'Payment added for '+list.length+' '+m.cat+' provision'+(list.length===1?'':'s')+', waiting for approval.'}];
  finPayData.unshift(r);
  m.open=false;FIN.fpy.st.statusF='';lpLanded('fin-pay',r.id);
  renderADTPage();
  showToast('Payment added','success',r.keyStr+' pays '+list.length+' provision'+(list.length===1?'':'s')+', '+finAmt(finPayGross(r))+'. Pending approval.');
}

/* ══ VOUCHERS ═══════════════════════════════════════════════════════════════
   Old Add Voucher Entries + All Voucher Entries (Vouchers). A voucher moves an
   amount from one BP or ledger (Cr.) to another (Dr.): IBT between the
   entity's bank accounts, ICT between group companies, Journal for the rest.
   Its NF Type is the type and the NF Type Date's month (IBT_112026). Panel
   tabs as the old one: Basic Details, BP Details, Transaction, Logs,
   Workflow. */
const FIN_VCH_PRE={IBT:'IBT-',ICT:'ICT-',Journal:'JV-'};
function finVchOrder(type){return type==='Journal'?'JV':type;}
function finVchLinesOf(r){return [{ledger:r.cr,dr:0,cr:r.amount},{ledger:r.dr,dr:r.amount,cr:0}];}
function fvcSeed(id,key,type,date,dr,cr,amount,particulars,status,by){
  const r={id:id,key:key,type:type,date:date,nfDate:date,dr:dr,cr:cr,amount:amount,particulars:particulars,status:status,createdBy:by,createdAt:finStamp(date,'05:00:00 PM')};
  r.lines=finVchLinesOf(r);return r;
}
const finVchData=[
  fvcSeed(6,30,'Journal','2026-09-30','Professional Fees','Tarak Swain',15000,'Director paid an advisor personally; to be reimbursed.','Rejected','Tarak Swain'),
  fvcSeed(5,32,'Journal','2026-11-30','GST Output','GST Input',50000,'GST input credit set off against output for November.','Pending','Meera Iyer'),
  fvcSeed(4,12,'IBT','2026-11-05','ICICI Bank – Current A/c','HDFC Bank – Current A/c',200000,'Funds moved to the Bengaluru account for vendor payments.','Approved','Tarak Swain'),
  fvcSeed(3,31,'Journal','2026-10-31','Depreciation','Office Equipment',25000,'Depreciation on office equipment for October.','Approved','Meera Iyer'),
  fvcSeed(2,5,'Journal','2026-04-01','Office Equipment','Share Capital',300000,'Opening balance: office equipment.','Approved','Shaun Test1'),
  fvcSeed(1,4,'Journal','2026-04-01','HDFC Bank – Current A/c','Share Capital',2500000,'Opening balance: HDFC current account.','Approved','Shaun Test1')
];
function finVchTotal(r,side){return (r.lines||[]).reduce(function(t,l){return t+(+l[side]||0);},0);}
function finLedgerNames(){
  return finBpData.filter(function(b){return b.status==='Approved';}).map(function(b){return b.name;}).reverse()
    .concat(Object.keys(FIN_SYS_LEDGERS).sort());
}
function finLedgerGroup(name){const b=finBp(name);return b?b.group:(FIN_SYS_LEDGERS[name]||'Suspense');}
function finVchOpts(d){return d.type==='IBT'?finBanks():finLedgerNames();}
function finBpBlock(t,name){
  const b=finBp(name);
  return '<div class="lp-sb-view-header fin-gap"><span class="lp-sb-section-title">'+t+'</span></div><div class="lp-sb-detail-grid">'
    +axField(FIN_ICO.bp,'Business Partner',sbEsc(name))
    +axField(AX_ICO.fHash,'Business Partner ID',b?'<a class="rb-link" onclick="finGo(\'fbp\','+b.id+')">'+b.keyStr+'</a>':'—')
    +axField(EC_ICO.tag,'Business Type',sbEsc(b?b.cat:'Ledger'))
    +axField(SK_ICO.layers,'Group',sbEsc(finLedgerGroup(name)))+'</div>';
}
finReg({page:'fin-vch',pre:'fvc',title:'Vouchers',noun:'Voucher',plural:'vouchers',data:finVchData,
  keyOf:function(r){return FIN_VCH_PRE[r.type]+finPad(r.key);},name:function(r){return r.particulars;},
  hay:function(r){return [r.type,FIN_VCH_NAMES[r.type],r.particulars,r.dr,r.cr,finNf(finVchOrder(r.type),r.nfDate)].join(' ');},
  searchPh:'Search',
  path:{Approved:['Approved'],Rejected:['Rejected'],Cancelled:['Approved','Cancelled']},
  notes:function(r,st){return {Approved:'Entries checked, approved.',Rejected:'Should be booked as a reimbursement claim instead.',Cancelled:'Reversed.'}[st];},
  left:{'Pending':[{title:'Approve or Reject',owner:'Finance Admin'}],'Rejected':[{title:'Reopen for Review',owner:'Finance Admin'}]},
  canEdit:function(r){return r.status==='Pending';},
  lockNote:function(r){return r.status==='Approved'?'Approved - posted and frozen. Cancel it from Logs to reverse it.':r.status+' - not editable.';},
  filters:[
    {id:'type',ph:'All Types',opts:function(){return FIN_VCH_TYPES;},get:function(r){return r.type;}},
    {id:'month',ph:'All Months',opts:function(){return FIN_MONTHS.map(finMonthLabel);},get:function(r){return finMonthLabel(String(r.date).slice(0,7));}}
  ],
  cols:[
    {h:'Voucher No',td:function(r){return finMain(r.keyStr,axDate(r.date));}},
    {h:'Voucher Type',td:function(r){return finPlain(r.type,FIN_VCH_NAMES[r.type]);}},
    {h:'From BP',td:function(r){return '<div class="lp-c-plain ax-c-trunc">'+sbEsc(r.cr)+'</div><div class="lp-c-sub">'+sbEsc(finLedgerType(r.cr))+'</div>';}},
    {h:'To BP',td:function(r){return '<div class="lp-c-plain ax-c-trunc">'+sbEsc(r.dr)+'</div><div class="lp-c-sub">'+sbEsc(finLedgerType(r.dr))+'</div>';}},
    {h:'NF Type',td:function(r){return finPlain(finNf(finVchOrder(r.type),r.nfDate),'Order '+finVchOrder(r.type)+' · Period '+finPer(r.nfDate));}},
    {h:'Total Amount',num:true,td:function(r){return finPlain(finAmt(r.amount),'INR');}}
  ],
  hero:function(r){return {icon:FIN_ICO.vch,meta:[r.keyStr,FIN_VCH_NAMES[r.type],finAmt(r.amount)]};},
  detail:function(r){
    return axField(AX_ICO.fHash,'Voucher No.',r.keyStr)
      +axField(EC_ICO.tag,'Voucher Type',r.type+' <span class="ax-sub">'+FIN_VCH_NAMES[r.type]+'</span>')
      +axField(AX_ICO.fCal,'Voucher Date',axDate(r.date))
      +axField(AX_ICO.fCal,'NF Type Date',axDate(r.nfDate))
      +axField(EC_ICO.tag,'NF Type',finNf(finVchOrder(r.type),r.nfDate))
      +axField(AX_ICO.fBuild,'Entity Name',FIN_ENTITY)
      +axField(AX_ICO.fCash,'Total Amount',finAmt(r.amount)+' <span class="ax-sub">INR</span>')
      +axField(AX_ICO.fCash,'Total Amount (Local Currency)',finAmt(r.amount)+' <span class="ax-sub">'+finGbp(r.amount*finExcFor(String(r.date).slice(0,7)))+' group</span>')
      +axField(FIN_ICO.note,'Particulars',sbEsc(r.particulars),true);
  },
  tabs:[
    {id:'bp',label:'BP Details',html:function(r){
      return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Basic</span></div><div class="lp-sb-detail-grid">'
        +axField(AX_ICO.fHash,'Voucher Id',r.keyStr)+axField(EC_ICO.tag,'NF Type',finNf(finVchOrder(r.type),r.nfDate))+'</div>'
        +finBpBlock('From',r.cr)+finBpBlock('To',r.dr);
    }},
    {id:'txn',label:'Transaction',html:function(r){
      const x=finExcFor(String(r.date).slice(0,7)),g=function(n){return n?finGbp(n*x):'';};
      return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Transaction</span><span class="ax-count">2 lines</span></div>'
        +finTable(['Business Partner / Group','BP Type','Particulars','Debit','Credit','Group Currency Debit','Group Currency Credit'],
          r.lines.map(function(l){return [sbEsc(l.ledger)+'<div class="lp-c-sub">'+sbEsc(finLedgerGroup(l.ledger))+'</div>',sbEsc(finLedgerType(l.ledger)),sbEsc(r.particulars),
            l.dr?finAmt(l.dr):'',l.cr?finAmt(l.cr):'',g(l.dr),g(l.cr)];})
          .concat([['Total','','',finAmt(r.amount),finAmt(r.amount),g(r.amount),g(r.amount)]]),'',[3,4,5,6]);
    }}
  ],
  form:[
    {k:'sec0',kind:'section',label:'Basic / Date'},
    {k:'type',label:'Voucher Type',kind:'sel',req:true,hook:true,opts:function(){return FIN_VCH_TYPES;},ph:'Select Option',
      note:function(d){return FIN_VCH_NAMES[d.type]?FIN_VCH_NAMES[d.type]+(d.type==='IBT'?': between the entity\'s own bank accounts.':d.type==='ICT'?': to or from a group company.':': any other entry.'):'';}},
    {k:'date',label:'Voucher Date',kind:'date',req:true},
    {k:'nfDate',label:'NF Type Date',kind:'date',req:true,hook:true},
    {k:'particulars',label:'Particulars',kind:'text',req:true,ph:'Particulars'},
    {k:'sec1',kind:'section',label:'Business Partner Details'},
    {k:'cr',label:'Cr.',kind:'sel',req:true,opts:finVchOpts,ph:'Select Option',note:function(d){return d.type==='IBT'?'Bank accounts only.':'Where the amount comes from.';}},
    {k:'amount',label:'Amount',kind:'money',req:true,ph:'Net Amount'},
    {k:'dr',label:'Dr.',kind:'sel',req:true,opts:finVchOpts,ph:'Select Option',note:function(){return 'Where the amount goes.';}},
    {k:'nf',label:'Enter NF Type',kind:'calc',calc:function(d){const n=finNf(finVchOrder(d.type),d.nfDate);return n&&d.type?n:'<span class="ax-sub">From the type and the NF Type Date</span>';}},
    {k:'total',label:'Total Amount (Local Currency)',kind:'calc',calc:function(d){return finAmt(parseFloat(d.amount)||0)+' <span class="ax-sub">INR</span>';}}
  ],
  onChange:function(d){if(d.type==='IBT'){const b=finBanks();if(b.indexOf(d.cr)<0)d.cr='';if(b.indexOf(d.dr)<0)d.dr='';}},
  check:function(d){
    if(!(parseFloat(d.amount)>0))return ['Amount must be more than zero'];
    if(d.cr===d.dr)return ['Cr. and Dr. are the same','A voucher moves an amount from one to another.'];
    if(d.type==='IBT'&&(finBanks().indexOf(d.cr)<0||finBanks().indexOf(d.dr)<0))return ['An IBT voucher moves money between bank accounts only'];
    return null;
  },
  blank:function(f){return {type:f.type||'',date:finToday(),nfDate:finToday(),particulars:'',cr:'',dr:'',amount:''};},
  draftOf:function(r){return {type:r.type,date:r.date,nfDate:r.nfDate,particulars:r.particulars,cr:r.cr,dr:r.dr,amount:String(r.amount)};},
  make:function(d,self){
    const key=self&&self.type===d.type?self.key:finNextKey(finVchData,function(v){return v.type===d.type;});
    const out={key:key,type:d.type,date:d.date,nfDate:d.nfDate,particulars:d.particulars,cr:d.cr,dr:d.dr,amount:parseFloat(d.amount)};
    out.lines=finVchLinesOf(out);return out;
  },
  addSub:'Moves an amount from one BP or ledger (Cr.) to another (Dr.). It posts once approved.'
});

/* ══ BANKING ════════════════════════════════════════════════════════════════
   Old All Transaction + Import Bank Details. Statement lines come in by CSV
   import, per bank (+ Add is the import). Each line is Pending until it is
   Reconciled to the payment or receipt it is, or Excluded (bank charges,
   transfers booked by voucher). Balance is worked out: the bank's statement
   opening plus every line up to it. */
const FIN_STMT_OPEN={'HDFC Bank – Current A/c':2500000,'ICICI Bank – Current A/c':500000};
function fbkSeed(id,key,bank,date,desc,dir,amount,ref,status,matchId,cheque){
  return {id:id,key:key,bank:bank,date:date,desc:desc,cheque:cheque||'',dir:dir,amount:amount,ref:ref||'',status:status,matchId:matchId||null,createdBy:'Pardeep Singh',createdAt:finStamp(finAddDays(date,1),'03:07:58 PM')};
}
const finBankData=[
  fbkSeed(8,9008,'ICICI Bank – Current A/c','2026-11-05','INF/NEFT/TRF FROM HDFC 50200012344521','Credit',200000,'TRF-1105','Excluded'),
  fbkSeed(7,9007,'HDFC Bank – Current A/c','2026-10-20','INF/NEFT/HDFCR26293004418/HELIOS RETAIL PVT LTD','Credit',47200,'HDFCR26293004418','Pending'),
  fbkSeed(6,9006,'ICICI Bank – Current A/c','2026-11-20','INF/NEFT/ICICN26324008831/BRIGHTPATH LEARNING','Credit',finPayData[2].lines[0].amount,'ICICN26324008831','Reconciled',5),
  fbkSeed(5,9005,'HDFC Bank – Current A/c','2026-11-30','BIL/CHG/BANK CHARGES NOV-26','Debit',590,'','Excluded'),
  fbkSeed(4,9004,'HDFC Bank – Current A/c','2026-10-09','INF/IMPS/628212345678/REGUS WORKSPACES','Debit',100300,'628212345678','Pending'),
  fbkSeed(3,9003,'ICICI Bank – Current A/c','2026-10-14','INF/NEFT/ICICN26287004402/NIMBUS CLOUD SERVICES','Debit',59000,'ICICN26287004402','Reconciled',2),
  fbkSeed(2,9002,'HDFC Bank – Current A/c','2026-11-25','INF/RTGS/HDFCR26329001187/ACME ROBOTICS INDIA','Credit',300000,'HDFCR26329001187','Pending'),
  fbkSeed(1,9001,'HDFC Bank – Current A/c','2026-11-14','INF/NEFT/HDFCN26318002211/SWIFT STAFFING SOLUTIONS','Debit',354000,'HDFCN26318002211','Reconciled',1)
];
function finPay(id){return finPayData.find(function(x){return x.id===id;})||null;}
/* Running balance on the statement: opening + every line of that bank up to this one. */
function finBankBal(b){
  return finBankData.filter(function(o){return o.status!=='Deleted'&&o.bank===b.bank&&(o.date<b.date||(o.date===b.date&&o.id<=b.id));})
    .reduce(function(t,o){return t+(o.dir==='Credit'?o.amount:-o.amount);},FIN_STMT_OPEN[b.bank]||0);
}
/* Payments or receipts this line could be: same bank, same direction, the
   net the bank moved, approved, not reconciled to another line. Same reference first. */
function finBankCandidates(b){
  const side=b.dir==='Debit'?'Expense':'Revenue';
  return finPayData.filter(function(y){
    return y.status==='Approved'&&y.side===side&&y.bank===b.bank&&Math.abs(finPayNet(y)-b.amount)<0.005
      &&!finBankData.some(function(o){return o!==b&&o.matchId===y.id&&o.status==='Reconciled';});
  }).sort(function(a,c){return (c.ref===b.ref)-(a.ref===b.ref);});
}
function finBankMatch(bid,pid){
  const b=finRec('fbk',bid),y=finPay(pid);if(!b||!y)return;
  finSeedLogs('fbk',b);
  const s=stampNow();
  b.logs.unshift({date:s.date,time:s.time,user:CURRENT_USER,status:'Reconciled',action:'Reconciled to '+y.keyStr+'.'});
  b.status='Reconciled';b.matchId=y.id;
  renderADTPage();
  showToast('Reconciled','success',b.keyStr+' is '+y.keyStr+'.');
}
/* CSV import: a header row naming Date, Particulars (or Description /
   Narration), Cheque No, Withdrawal (or Debit) and Deposit (or Credit). */
function finCsvRows(text){
  const out=[];let row=[],cell='',q=false;
  for(let i=0;i<text.length;i++){const ch=text[i];
    if(q){if(ch==='"'){if(text[i+1]==='"'){cell+='"';i++;}else q=false;}else cell+=ch;}
    else if(ch==='"')q=true;else if(ch===','){row.push(cell);cell='';}
    else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(cell);cell='';if(row.some(function(c){return c.trim();}))out.push(row);row=[];}
    else cell+=ch;}
  row.push(cell);if(row.some(function(c){return c.trim();}))out.push(row);
  return out;
}
function finCsvDate(v){
  v=String(v||'').trim().split(' ')[0];let m=v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if(m)return m[1]+'-'+finPad(m[2],2)+'-'+finPad(m[3],2);
  m=v.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);
  return m?m[3]+'-'+finPad(m[2],2)+'-'+finPad(m[1],2):'';
}
function finBankImport(d){
  const c=FIN.fbk,s=c.st,inp=document.getElementById('fbk-e-file'),file=inp&&inp.files&&inp.files[0];
  if(!file){showToast('Choose a CSV file','error');return;}
  const rd=new FileReader();
  rd.onload=function(){
    const rows=finCsvRows(String(rd.result||''));
    if(rows.length<2){showToast('Nothing to import','error','The file has no rows under its header.');return;}
    const h=rows[0].map(function(x){return x.trim().toLowerCase();}),col=function(re){return h.findIndex(function(x){return re.test(x);});};
    const ci={date:col(/date/),desc:col(/particular|description|narration/),cheque:col(/cheque|chq/),out:col(/withdraw|debit/),inn:col(/deposit|credit/)};
    if(ci.date<0||ci.desc<0||(ci.out<0&&ci.inn<0)){showToast('Columns not found','error','Need Date, Particulars, Withdrawal and Deposit columns.');return;}
    let added=0,dup=0,bad=0;const st=stampNow(),num=function(v){return parseFloat(String(v||'').replace(/[^0-9.\-]/g,''))||0;};
    rows.slice(1).forEach(function(r){
      const date=finCsvDate(r[ci.date]),desc=String(r[ci.desc]||'').trim(),w=ci.out>=0?num(r[ci.out]):0,dp=ci.inn>=0?num(r[ci.inn]):0;
      if(!date||!desc||(!w&&!dp)){bad++;return;}
      const dir=w?'Debit':'Credit',amt=w||dp;
      if(finBankData.some(function(o){return o.status!=='Deleted'&&o.bank===d.bank&&o.date===date&&o.desc===desc&&Math.abs(o.amount-amt)<0.005;})){dup++;return;}
      const ref=(desc.match(/[A-Z]{4}[A-Z0-9]{8,}|\d{10,}/)||[''])[0];
      const id=finBankData.reduce(function(m,x){return Math.max(m,x.id);},0)+1;
      const rec={id:id,key:finBankData.reduce(function(m,x){return Math.max(m,x.key);},0)+1,bank:d.bank,date:date,desc:desc,cheque:ci.cheque>=0?String(r[ci.cheque]||'').trim():'',
        dir:dir,amount:amt,ref:ref,status:'Pending',matchId:null,createdBy:CURRENT_USER,createdAt:axStamp()};
      rec.keyStr=c.keyOf(rec);
      rec.logs=[{date:st.date,time:st.time,user:CURRENT_USER,status:'Pending',action:'Imported from '+file.name+'.'}];
      finBankData.unshift(rec);added++;
    });
    s.modal=false;s.draft=null;s.statusF='';s.f={bank:d.bank};
    renderADTPage();
    showToast(added?added+' line'+(added===1?'':'s')+' imported':'Nothing imported',added?'success':'info',
      [dup?dup+' already on the statement':'',bad?bad+' without a date, particulars or amount':''].filter(Boolean).join(', ')||file.name);
  };
  rd.readAsText(file);
}
finReg({page:'fin-bank',pre:'fbk',title:'Banking',noun:'Bank Transaction',plural:'bank transactions',data:finBankData,
  keyOf:function(r){return 'BNK-'+r.key;},name:function(r){return r.desc;},
  hay:function(r){return [r.desc,r.ref,r.cheque,r.bank,r.dir].join(' ');},
  searchPh:'Search',
  addTitle:'Import Bank Details',addBtn:'Import',submit:finBankImport,
  start:'Pending',tiles:['Pending','Reconciled','Excluded'],
  moves:{'Pending':['Excluded'],'Reconciled':['Pending'],'Excluded':['Pending'],'Deleted':[]},
  labels:{'Pending':'Unreconcile / Restore','Excluded':'Exclude','Reconciled':'Reconcile'},
  approver:'Meera Iyer',
  path:{Reconciled:['Reconciled'],Excluded:['Excluded']},
  notes:function(r,st){const y=finPay(r.matchId);return st==='Reconciled'?'Reconciled to '+(y?y.keyStr:'a payment')+'.':'Booked by voucher, nothing to reconcile.';},
  left:{'Pending':[{title:'Reconcile or Exclude',owner:'Accounts Team'}]},
  logSub:function(r){return r.status==='Pending'?'Reconcile this line from its Reconcile tab, or exclude it (bank charges, transfers booked by voucher) and say why.':r.status==='Reconciled'?'Unreconcile this line if it was matched to the wrong entry, and say why.':'Restore this line to reconcile it after all, and say why.';},
  afterMove:function(r,was,to){if(to==='Pending')r.matchId=null;},
  canEdit:function(){return false;},
  lockNote:function(){return 'Statement lines come from the bank and are not edited. Exclude a wrong line from Logs.';},
  filters:[
    {id:'bank',ph:'All Banks',opts:function(){return finBanks();},get:function(r){return r.bank;}},
    {id:'dir',ph:'All Types',opts:function(){return ['Debit','Credit'];},get:function(r){return r.dir;}}
  ],
  order:function(list){return list.slice().sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:b.id-a.id;});},
  cols:[
    {h:'Transaction Particulars',td:function(r){return finMain(r.desc,r.keyStr+' · '+sbEsc(r.bank.split(' – ')[0]),true);}},
    {h:'Transaction Date',td:function(r){return finPlain(axDate(r.date),r.dir);}},
    {h:'Withdrawal',num:true,td:function(r){return r.dir==='Debit'?finPlain(finAmt(r.amount)):'<div class="lp-c-plain is-none">—</div>';}},
    {h:'Deposit',num:true,td:function(r){return r.dir==='Credit'?finPlain(finAmt(r.amount)):'<div class="lp-c-plain is-none">—</div>';}},
    {h:'Balance',num:true,td:function(r){return finPlain(finAmt(finBankBal(r)));}},
    {h:'Reconciled To',td:function(r){
      if(r.status==='Reconciled')return finPlain(finLink('fpy',finPay(r.matchId)));
      if(r.status==='Excluded')return '<div class="lp-c-plain is-none">Excluded</div>';
      const n=finBankCandidates(r).length;
      return n?'<div class="lp-c-plain">'+n+' suggestion'+(n===1?'':'s')+'</div>':'<div class="lp-c-plain is-none">Reconciled Pending</div>';}}
  ],
  hero:function(r){return {icon:FIN_ICO.bank,meta:[r.keyStr,r.dir,finAmt(r.amount)]};},
  detail:function(r){
    return axField(FIN_ICO.bank,'Bank',sbEsc(r.bank))
      +axField(AX_ICO.fHash,'Bank Id',r.keyStr)
      +axField(AX_ICO.fCal,'Transaction Date',axDate(r.date))
      +axField(AX_ICO.fCal,'Value Date',axDate(r.date))
      +axField(AX_ICO.fHash,'Cheque No.',sbEsc(r.cheque)||'—')
      +axField(EC_ICO.tag,'Transaction Type',r.dir)
      +axField(AX_ICO.fCash,'Withdrawal Amount',finAmt(r.dir==='Debit'?r.amount:0))
      +axField(AX_ICO.fCash,'Deposit Amount',finAmt(r.dir==='Credit'?r.amount:0))
      +axField(AX_ICO.fCash,'Balance',finAmt(finBankBal(r)))
      +axField(FIN_ICO.link,'Sub Status',r.status==='Reconciled'?'Reconciled to&nbsp;'+finLink('fpy',finPay(r.matchId)):r.status==='Excluded'?'Excluded':'Reconciled Pending')
      +axField(FIN_ICO.note,'Transaction Particulars',sbEsc(r.desc),true);
  },
  tabs:[{id:'match',label:'Reconcile',html:function(r){
    if(r.status==='Reconciled'){const y=finPay(r.matchId);
      return '<div class="lp-wf-empty">Reconciled to '+finLink('fpy',y)+'. Unreconcile it from Logs to match it to something else.</div>';}
    if(r.status==='Excluded')return '<div class="lp-wf-empty">Excluded from reconciling. Restore it from Logs to reconcile it.</div>';
    const list=finBankCandidates(r);
    return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Suggested Matches</span><span class="ax-count">'+list.length+'</span></div>'
      +finTable(['Reference','BP','Date','Net Amount',''],list.map(function(y){
        return [finLink('fpy',y)+(y.ref===r.ref?' <span class="ax-sub">same ref</span>':''),sbEsc(finPayParty(y)),axDate(y.date),finAmt(finPayNet(y)),
          '<button class="btn-outline btn-sm" onclick="finBankMatch('+r.id+','+y.id+')">Reconcile</button>'];}),
        'No approved '+(r.dir==='Debit'?'payment':'receipt')+' from this bank for '+finAmt(r.amount)+' is waiting. Record it on Payments & Receipts first, or exclude this line.',[3]);
  }}],
  form:[
    {k:'bank',label:'Select Bank',kind:'sel',req:true,opts:function(d){return finBanks(d.bank);},ph:'Select Bank'},
    {k:'file',label:'Import CSV File',kind:'custom',req:true,
      html:function(){return '<input class="ep-form-input fin-file" id="fbk-e-file" type="file" accept=".csv,text/csv">'
        +'<div class="fin-note">Columns: Date, Particulars, Cheque No, Withdrawal, Deposit. Lines already on the statement are skipped.</div>';},
      sync:function(){}}
  ],
  check:function(d){const inp=document.getElementById('fbk-e-file');return inp&&inp.files&&inp.files.length?null:['Choose a CSV file'];},
  blank:function(f){return {bank:f.bank||''};},
  draftOf:function(r){return {bank:r.bank};},
  make:function(d){return {bank:d.bank};},
  addSub:'Bring in a bank statement. Each line comes in as Pending and is reconciled to its payment or receipt.'
});

/* ══ POSTINGS: everything approved, as debits and credits ═════════════════
   Expense provision: Dr its ledger (Payroll Cost, Office Rent...) + Dr GST Input, Cr partner.
   Revenue provision: Dr partner, Cr its ledger (EOR Fees...) + Cr GST Output. On the voucher date.
   Payment: Dr partner, Cr bank.  Receipt: Dr bank, Cr partner.
   Voucher: its lines. */
function finPostings(){
  const out=[];
  const post=function(date,ledger,dr,cr,rec,p,narr,branch,kind){
    out.push({date:date,ledger:ledger,group:finLedgerGroup(ledger),dr:dr||0,cr:cr||0,ref:rec.keyStr,link:finLink(p,rec),narr:narr,branch:branch,kind:kind});
  };
  finProvData.forEach(function(v){
    if(v.status!=='Approved')return;
    const tax=finProvTax(v),tot=finProvTotal(v),n=v.particulars+(v.invoice?' · '+v.invoice:''),d=v.vchDate;
    if(v.side==='Expense'){
      post(d,v.head,v.amount,0,v,'fpv',n,v.branch,'Expense');
      if(tax)post(d,'GST Input',tax,0,v,'fpv',n,v.branch,'Expense');
      post(d,v.bp,0,tot,v,'fpv',n,v.branch,'Expense');
    }else{
      post(d,v.bp,tot,0,v,'fpv',n,v.branch,'Revenue');
      post(d,v.head,0,v.amount,v,'fpv',n,v.branch,'Revenue');
      if(tax)post(d,'GST Output',0,tax,v,'fpv',n,v.branch,'Revenue');
    }
  });
  finPayData.forEach(function(y){
    if(y.status!=='Approved')return;
    const k=finPayWord(y.side),n=k+' · '+y.ref,net=finPayNet(y),tds=finPayTds(y),v0=finPayFirst(y),br=v0?v0.branch:'';
    y.lines.forEach(function(l){const v=finProv(l.provId);if(!v)return;
      if(y.side==='Expense')post(y.date,v.bp,l.amount,0,y,'fpy',n,v.branch,k);else post(y.date,v.bp,0,l.amount,y,'fpy',n,v.branch,k);});
    if(y.side==='Expense'){post(y.date,y.bank,0,net,y,'fpy',n,br,k);if(tds)post(y.date,'TDS Payable',0,tds,y,'fpy',n,br,k);}
    else{post(y.date,y.bank,net,0,y,'fpy',n,br,k);if(tds)post(y.date,'TDS Receivable',tds,0,y,'fpy',n,br,k);}
  });
  finVchData.forEach(function(x){
    if(x.status!=='Approved')return;
    x.lines.forEach(function(l){post(x.date,l.ledger,l.dr,l.cr,x,'fvc',x.particulars,(finBp(l.ledger)||{}).branch||'',x.type);});
  });
  return out;
}
function finBalance(ledger){
  return finPostings().reduce(function(t,x){return x.ledger===ledger?t+x.dr-x.cr:t;},0);
}

/* ══ REPORTS ════════════════════════════════════════════════════════════════
   Old Finance Analytical Data (Trial Balance, Sales Report, Purchase Report)
   and the old Ledgers page: ONE standard listing. The Report dropdown is the
   first filter after search; the count tiles filter the rows; the table is
   the standard .lp-table (S. No, paginated, Action), totals in its footer; a
   row opens the standard right panel (read-only - reports are worked out,
   never edited). Every figure comes from finPostings / approved provisions,
   so the reports always agree with the listings. */
const FIN_PERIODS={'Today':[finToday(),finToday()],'This Month':['2026-11-01','2026-11-30'],'This Quarter':['2026-10-01','2026-12-31'],'FY 2026-27':['2026-04-01','2027-03-31']};
const FIN_REPORTS={tb:'Trial Balance',ledger:'Ledger',sales:'Sales Report',purchase:'Purchase Report'};
const FIN_REP_GROUP='Sundry Creditors';
const finRep={view:'tb',period:'FY 2026-27',branch:'',nature:'',group:FIN_REP_GROUP,q:'',tile:'',sel:null,tab:'basic-details'};
function finInPeriod(iso){const p=FIN_PERIODS[finRep.period];return !p||(iso>=p[0]&&iso<=p[1]);}
function finRepApply(){
  const v=getCSValue('frp-f-view'),view=Object.keys(FIN_REPORTS).find(function(k){return FIN_REPORTS[k]===v;})||finRep.view;
  if(view!==finRep.view){finRep.tile='';finRep.sel=null;}
  finRep.view=view;
  finRep.q=lpSearchValue('frp-f-q');
  finRep.period=getCSValue('frp-f-period')||'';
  if(document.getElementById('csw-frp-f-branch'))finRep.branch=getCSValue('frp-f-branch')||'';
  if(document.getElementById('csw-frp-f-nature'))finRep.nature=getCSValue('frp-f-nature')||'';
  if(document.getElementById('csw-frp-f-group'))finRep.group=getCSValue('frp-f-group')||'';
  finRep.sel=null;renderADTPage();
}
/* Picking a report switches at once; the other filters wait for Search. */
function finRepPick(){finRepApply();}
function finRepReset(){Object.assign(finRep,{period:'FY 2026-27',branch:'',nature:'',group:FIN_REP_GROUP,q:'',tile:'',sel:null});renderADTPage();}
function finRepTileClick(t){finRep.tile=finRep.tile===t?'':t;finRep.sel=null;renderADTPage();}
function finRepOpen(k){finRep.sel=k;finRep.tab='basic-details';renderADTPage();}
function finRepClose(){finRep.sel=null;renderADTPage();}
function finRepNav(t){finRep.tab=t;renderADTPage();}
function finRepGo(p,id,tab){finGo(p,id,tab);}
/* Trial balance: one row per ledger with a balance. */
function finTrialRows(){
  const by={};
  finPostings().forEach(function(x){
    if(!finInPeriod(x.date)||(finRep.branch&&x.branch!==finRep.branch))return;
    const k=x.ledger;by[k]=by[k]||{ledger:k,group:x.group,dr:0,cr:0};
    by[k].dr+=x.dr;by[k].cr+=x.cr;
  });
  const order=finGroupNames();
  return Object.keys(by).map(function(k){const r=by[k],n=r.dr-r.cr;return {k:r.ledger,ledger:r.ledger,group:r.group,dr:n>0?n:0,cr:n<0?-n:0};})
    .filter(function(r){return r.dr>0.005||r.cr>0.005;})
    .sort(function(a,b){return order.indexOf(a.group)-order.indexOf(b.group)||a.ledger.localeCompare(b.ledger);});
}
function finRegisterRows(side){
  return finProvData.filter(function(v){
    return v.side===side&&v.status==='Approved'&&finInPeriod(v.invDate)&&(!finRep.nature||v.nature===finRep.nature);
  }).sort(function(a,b){return a.invDate<b.invDate?1:-1;});
}
function finRepLedgerName(name){const b=finBp(name);return b?b.keyStr:'System ledger';}
const FIN_RN='<div class="lp-c-plain is-none">—</div>';
function finRepAmt(n){return n?finPlain(finAmt(n)):FIN_RN;}
/* Each report: its rows, columns, tiles, footer, export and panel. */
function finRepDef(){
  const v=finRep.view;
  if(v==='tb'){
    const rows=finTrialRows();
    return {rows:rows,hay:function(r){return r.ledger+' '+r.group;},noun:'ledgers',
      tiles:[['Debit Balances',function(r){return r.dr>0;}],['Credit Balances',function(r){return r.cr>0;}]],
      cols:[
        {h:'Ledger',td:function(r){return finMain(r.ledger,finRepLedgerName(r.ledger),true);}},
        {h:'Group',td:function(r){const g=finGroup(r.group);return finPlain(sbEsc(r.group),g&&g.parent?sbEsc(g.parent):'');}},
        {h:'Debit',num:true,td:function(r){return finRepAmt(r.dr);}},
        {h:'Credit',num:true,td:function(r){return finRepAmt(r.cr);}}],
      foot:function(){const td=rows.reduce(function(t,r){return t+r.dr;},0),tc=rows.reduce(function(t,r){return t+r.cr;},0),d=Math.abs(td-tc);
        return [['Total',2,[finAmt(td),finAmt(tc)],d<0.005?'Balanced':'Out by '+finAmt(d)]];},
      csv:{head:['Ledger','Group','Debit','Credit'],row:function(r){return [r.ledger,r.group,r.dr.toFixed(2),r.cr.toFixed(2)];}},
      empty:'Nothing has posted in this period.'};
  }
  if(v==='ledger'){
    const g=finRep.group,per=FIN_PERIODS[finRep.period];
    const all=finPostings().filter(function(x){return !g||x.group===g;});
    const open=all.filter(function(x){return per&&x.date<per[0];}).reduce(function(t,x){return t+x.dr-x.cr;},0);
    const rows=all.filter(function(x){return finInPeriod(x.date);}).sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:0;})
      .map(function(x,i){return Object.assign({k:x.ref+'|'+x.ledger+'|'+i},x);});
    const td=rows.reduce(function(t,x){return t+x.dr;},0),tc=rows.reduce(function(t,x){return t+x.cr;},0),close=open+td-tc;
    const side=function(n){return n>0.005?[finAmt(n),'']:n<-0.005?['',finAmt(-n)]:[finAmt(0),''];};
    return {rows:rows,hay:function(r){return [r.ledger,r.narr,r.ref,r.kind].join(' ');},noun:'entries',
      tiles:[['Debits',function(r){return r.dr>0;}],['Credits',function(r){return r.cr>0;}]],
      cols:[
        {h:'Date',td:function(r){return finPlain(axDate(r.date),r.kind);}},
        {h:'Name',td:function(r){return finMain(r.ledger,sbEsc(r.group),true);}},
        {h:'Particulars',td:function(r){return '<div class="lp-c-plain ax-c-trunc" title="'+attrSafe(r.narr)+'">'+sbEsc(r.narr)+'</div>';}},
        {h:'Reference ID',td:function(r){return finPlain(r.ref);}},
        {h:'Debit',num:true,td:function(r){return finRepAmt(r.dr);}},
        {h:'Credit',num:true,td:function(r){return finRepAmt(r.cr);}}],
      foot:function(){return [['Opening Balance',4,side(open)],['Current Total',4,[finAmt(td),finAmt(tc)]],['Closing Balance',4,side(close)]];},
      csv:{head:['Date','Revenue / Expense','Name','Particulars','Reference ID','Debit','Credit'],row:function(r){return [r.date,r.kind,r.ledger,r.narr,r.ref,r.dr.toFixed(2),r.cr.toFixed(2)];}},
      empty:'Nothing posted to '+(g?sbEsc(g):'any group')+' in this period.'};
  }
  const side=v==='sales'?'Revenue':'Expense',exp=side==='Expense',rows=finRegisterRows(side).map(function(x){return Object.assign(Object.create(x),{k:'p'+x.id});});
  const late=function(r){return finProvOut(r)>0.005&&finProvDue(r)<finToday();};
  return {rows:rows,hay:function(r){return [r.keyStr,r.invoice,r.bp,finProvNf(r),r.particulars].join(' ');},noun:exp?'purchases':'sales',
    tiles:[['Open',function(r){return finProvOut(r)>0.005&&!late(r);}],['Overdue',late],['Settled',function(r){return finProvOut(r)<0.005;}]],
    cols:[
      {h:'Invoice',td:function(r){return finMain(r.invoice||r.keyStr,r.keyStr+' · '+axDate(r.invDate),true);}},
      {h:exp?'Vendor':'Client',td:function(r){return '<div class="lp-c-plain ax-c-trunc">'+sbEsc(r.bp)+'</div><div class="lp-c-sub">'+r.nature+'</div>';}},
      {h:'NF Type',td:function(r){return finPlain(sbEsc(finProvNf(r)));}},
      {h:'Total',num:true,td:function(r){return finPlain(finAmt(finProvTotal(r)),r.taxable==='Yes'?'Taxable '+finAmt(r.amount)+' + GST '+finAmt(finProvTax(r)):'Not taxable');}},
      {h:exp?'Paid':'Received',num:true,td:function(r){return finRepAmt(finProvPaid(r));}},
      {h:'Final Status',td:finOutCell}],
    foot:function(){const s=function(f){return rows.reduce(function(t,r){return t+f(r);},0);};
      return [['Total',3,[finAmt(s(finProvTotal)),finAmt(s(function(r){return finProvPaid(r);}))],finAmt(s(finProvOut))+' open']];},
    csv:{head:['Invoice Date','Provision','Invoice',exp?'Vendor':'Client','Nature','NF Type','Taxable','GST','Total',exp?'Paid':'Received','Outstanding','Final Status'],
      row:function(r){return [r.invDate,r.keyStr,r.invoice,r.bp,r.nature,finProvNf(r),r.amount.toFixed(2),finProvTax(r).toFixed(2),finProvTotal(r).toFixed(2),finProvPaid(r).toFixed(2),finProvOut(r).toFixed(2),finProvFinal(r)];}},
    empty:'No approved '+(exp?'expense':'revenue')+' provisions in this period.'};
}
function finRepShown(d){
  const q=String(finRep.q||'').trim().toLowerCase(),t=d.tiles.find(function(x){return x[0]===finRep.tile;});
  return d.rows.filter(function(r){return (!t||t[1](r))&&(!q||d.hay(r).toLowerCase().indexOf(q)>=0);});
}
function finRepExport(){
  const d=finRepDef(),rows=finRepShown(d);
  const esc=function(v){v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;};
  const text=[d.csv.head].concat(rows.map(d.csv.row)).map(function(r){return r.map(esc).join(',');}).join('\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text],{type:'text/csv'}));
  a.download=FIN_REPORTS[finRep.view].toLowerCase().replace(/\s+/g,'-')+'-'+(finRep.period||'all').replace(/\s+/g,'-').toLowerCase()+'.csv';
  document.body.appendChild(a);a.click();a.remove();
  showToast('Report exported','success',a.download);
}
/* ── The panel: read-only, standard header on every tab ── */
function finRepPanel(d){
  const r=d.rows.find(function(x){return x.k===finRep.sel;});if(!r)return '';
  const v=finRep.view;let hero,tabs,body;
  if(v==='tb'){
    const b=finBp(r.ledger),n=r.dr-r.cr;
    hero={icon:SK_ICO.layers,name:sbEsc(r.ledger),meta:[finRepLedgerName(r.ledger),sbEsc(r.group)]};
    tabs=[{id:'basic-details',label:'Basic Details'},{id:'entries',label:'Entries'}];
    if(finRep.tab==='entries'){
      let bal=0;
      const list=finPostings().filter(function(x){return x.ledger===r.ledger&&finInPeriod(x.date);}).sort(function(a,c){return a.date<c.date?-1:1;})
        .map(function(x){bal+=x.dr-x.cr;return [axDate(x.date),x.link,sbEsc(x.narr),x.dr?finAmt(x.dr):'',x.cr?finAmt(x.cr):'',finDrCr(bal)];});
      body='<div class="lp-sb-view-header"><span class="lp-sb-section-title">Entries in '+sbEsc(finRep.period||'all time')+'</span><span class="ax-count">'+list.length+'</span></div>'
        +finTable(['Date','Reference','Particulars','Debit','Credit','Balance'],list,'No entries in this period.',[3,4,5]);
    }else body='<div class="lp-sb-detail-grid">'
      +axField(SK_ICO.layers,'Ledger',sbEsc(r.ledger))
      +axField(EC_ICO.tag,'Type',sbEsc(finLedgerType(r.ledger)))
      +axField(SK_ICO.layers,'Group',sbEsc(r.group))
      +axField(AX_ICO.fCash,'Balance',finDrCr(n))
      +axField(AX_ICO.fCal,'Period',sbEsc(finRep.period||'All time'))
      +axField(FIN_ICO.bp,'Business Partner',b?'<a class="rb-link" onclick="finRepGo(\'fbp\','+b.id+',\'ledger\')">'+b.keyStr+'</a>':'Not a partner')+'</div>';
  }else if(v==='ledger'){
    hero={icon:FIN_ICO.doc,name:sbEsc(r.ledger),meta:[r.ref,axDate(r.date),r.kind]};
    tabs=[{id:'basic-details',label:'Basic Details'}];
    body='<div class="lp-sb-detail-grid">'
      +axField(AX_ICO.fCal,'Date',axDate(r.date))
      +axField(EC_ICO.tag,'Revenue / Expense',r.kind)
      +axField(SK_ICO.layers,'Name',sbEsc(r.ledger))
      +axField(SK_ICO.layers,'Group',sbEsc(r.group))
      +axField(AX_ICO.fHash,'Reference ID',r.link)
      +axField(AX_ICO.fBuild,'Branch',sbEsc(r.branch))
      +axField(AX_ICO.fCash,'Debit',r.dr?finAmt(r.dr):'—')
      +axField(AX_ICO.fCash,'Credit',r.cr?finAmt(r.cr):'—')
      +axField(FIN_ICO.note,'Particulars',sbEsc(r.narr),true)+'</div>';
  }else{
    const exp=r.side==='Expense',f=finProvFinal(r);
    hero={icon:FIN_ICO.doc,name:sbEsc(r.invoice||r.keyStr),meta:[r.keyStr,r.nature+' '+r.side,finAmt(finProvTotal(r))]};
    tabs=[{id:'basic-details',label:'Basic Details'},{id:'settle',label:exp?'Payments':'Receipts'}];
    if(finRep.tab==='settle'){
      const list=finPayData.filter(function(y){return finPayHas(y,r.id)&&y.status!=='Deleted';});
      body='<div class="lp-sb-view-header"><span class="lp-sb-section-title">'+(exp?'Payments':'Receipts')+'</span><span class="ax-count">'+list.length+'</span></div>'
        +finTable(['Reference','Date','Amount','Status'],list.map(function(y){return [finLink('fpy',y),axDate(y.date),finAmt(finPayLine(y,r.id)),axBadge(statusTone(y.status),y.status)];}),'Nothing '+(exp?'paid':'received')+' yet.',[2]);
    }else body='<div class="lp-sb-detail-grid">'
      +axField(AX_ICO.fHash,'Provision',finLink('fpv',r))
      +axField(AX_ICO.fHash,'Invoice Reference',sbEsc(r.invoice))
      +axField(AX_ICO.fCal,'Invoice Date',axDate(r.invDate))
      +axField(AX_ICO.fCal,'Due Date',axDate(finProvDue(r)))
      +axField(FIN_ICO.bp,exp?'Vendor':'Client',sbEsc(r.bp))
      +axField(EC_ICO.tag,'NF Type',sbEsc(finProvNf(r)))
      +axField(AX_ICO.fCash,'Taxable Amount',finAmt(r.amount))
      +axField(AX_ICO.fCash,'GST',r.taxable==='Yes'?r.gst+' · '+finAmt(finProvTax(r)):'Not taxable')
      +axField(AX_ICO.fCash,'Total',finAmt(finProvTotal(r)))
      +axField(AX_ICO.fCash,exp?'Paid':'Received',finAmt(finProvPaid(r))+' <span class="ax-sub">'+finAmt(finProvOut(r))+' outstanding</span>')
      +axField(FIN_ICO.pay,'Final Status',f)
      +axField(FIN_ICO.note,'Particulars',sbEsc(r.particulars),true)+'</div>';
  }
  if(!tabs.some(function(t){return t.id===finRep.tab;}))finRep.tab='basic-details';
  return axTabBar('frp',tabs,finRep.tab,'finRepNav','finRepClose')
    +'<div class="lp-isb-body">'+sbHero({icon:hero.icon,name:hero.name,meta:hero.meta,status:v==='sales'||v==='purchase'?axBadge(statusTone(finProvFinal(r)),finProvFinal(r)):''})+body+'</div>';
}
function buildFinReportsHTML(){
  const d=finRepDef(),shown=finRepShown(d),v=finRep.view;
  if(finRep.sel&&!shown.some(function(r){return r.k===finRep.sel;}))finRep.sel=null;
  const cols=d.cols.length+2;
  const pgn=listPage('fin-reports',[v,finRep.period,finRep.branch,finRep.nature,finRep.group,finRep.q,finRep.tile].join('|'),
    shown.map(function(r,i){
      return '<tr class="frp-row'+(finRep.sel===r.k?' lp-row-selected':'')+'" data-k="'+attrSafe(r.k)+'" style="cursor:pointer" onclick="finRepOpen(this.getAttribute(\'data-k\'))">'
        +'<td class="lp-c-n">'+(i+1)+'</td>'
        +d.cols.map(function(c){return '<td'+(c.num?' class="fin-num"':'')+'>'+c.td(r)+'</td>';}).join('')
        +'<td onclick="event.stopPropagation()"><button class="btn-outline btn-sm" onclick="finRepOpen(this.closest(\'tr\').getAttribute(\'data-k\'))">View</button></td></tr>';
    }),
    '<tr><td colspan="'+cols+'" style="padding:24px;text-align:center;color:var(--gray)">'+(d.rows.length?'No '+d.noun+' match this filter.':d.empty)+'</td></tr>');
  /* Footer: label spanning the leading columns, the money columns, then a note under Action. */
  const foot=d.rows.length?d.foot().map(function(f){
    const lead=1+f[1],money=f[2],rest=cols-lead-money.length;
    return '<tr class="fin-total"><td colspan="'+lead+'">'+f[0]+'</td>'+money.map(function(m){return '<td class="fin-num">'+m+'</td>';}).join('')
      +(rest>0?'<td colspan="'+rest+'" class="fin-foot-note">'+(f[3]||'')+'</td>':'')+'</tr>';
  }).join(''):'';
  const extra=v==='tb'?apCS('frp-f-branch',FIN_BRANCHES,finRep.branch,'All Branches')
    :v==='ledger'?apCS('frp-f-group',finGroupNames(finRep.group),finRep.group,'All Groups')
    :apCS('frp-f-nature',FIN_NATURES,finRep.nature,'All Natures');
  return '<div class="lp-page">'
    +dashboardBackHTML()
    +'<div class="exp-top ec-top fin-top" style="display:flex;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:4px">'
    +'<div class="lp-filter-bar" style="flex:1;min-width:0;padding:0">'
    +'<div class="lp-filter-bar-label">Select Filter</div>'
    +'<div class="lp-filter-bar-row">'
    +lpSearchField('frp-f-q',finRep.q,v==='tb'?'Search ledger':v==='ledger'?'Search name or ref':'Search invoice or BP','finRepApply()')
    +apCS('frp-f-view',Object.keys(FIN_REPORTS).map(function(k){return FIN_REPORTS[k];}),FIN_REPORTS[v],'Report','finRepPick')
    +apCS('frp-f-period',Object.keys(FIN_PERIODS),finRep.period,'All Time')
    +extra
    +clearFiltersBtn([finRep.q,finRep.tile,finRep.period!=='FY 2026-27'?finRep.period||'all':'',finRep.branch,finRep.nature,finRep.group!==FIN_REP_GROUP?finRep.group||'all':''],'finRepReset()')
    +'<button class="lp-pill-search" onclick="finRepApply()">Search</button>'
    +'<button class="btn-outline" onclick="finRepExport()">Export</button>'
    +'</div></div>'
    +'<div class="listing-stats">'+d.tiles.map(function(t){
      return skStatTile(finRep.tile===t[0],t[0],d.rows.filter(t[1]).length,'finRepTileClick(\''+t[0]+'\')');}).join('')+'</div></div>'
    +'<div class="lp-split-wrap ax-split-wrap" style="margin-top:14px" id="frp-split-wrap"><div class="lp-split-main"><div class="lp-table-card" style="border:none;border-radius:0;box-shadow:none">'
    +'<table class="lp-table ax-table ec-table fin-table fin-rep"><thead><tr><th>S. No</th>'
      +d.cols.map(function(c){return '<th'+(c.num?' class="fin-num"':'')+'>'+c.h+'</th>';}).join('')+'<th>Action</th></tr></thead>'
    +'<tbody>'+pgn.rows+'</tbody>'+(foot?'<tfoot>'+foot+'</tfoot>':'')+'</table>'
    +pgn.pager
    +'</div></div>'
    +skSplitHTML('frp',!!finRep.sel,finRep.sel?sbRender(function(){return finRepPanel(d);},'frp'):'')
    +'</div></div>';
}
supportPageMeta['fin-reports']={title:'Finance Reports',context:'Finance Reports',filters:[],columns:[],rows:[]};
Object.assign(SB_STATUS_TONE,{reconciled:'ok',excluded:'idle',received:'ok','part-paid':'wait','part-received':'wait','not-received':'bad'});
