/* ══ ORDERS ═══════════════════════════════════════════════════════════════════
   Rebuilt from the old OpenDhi Orders menu - Add Order, Sales Order, Purchase
   Order, Internal Order, BP Order, Factoring Finance - as three standard
   listings, drawn by the finance engine (finReg / finBuild in js/finance.js):

     Orders             old Add Order + Sales Order + Purchase Order + BP Order.
                        Sales Order and Purchase Order listed the SAME orders
                        (same keys) - one from the user's side, one from the
                        vendor's - so one listing shows both amounts and the
                        panel has a User (sales) and a Vendor (purchase) tab.
                        BP Order (the other GBP / CBP / DBP on an order) is the
                        order's Business Partners tab.
     Internal Orders    old Internal Order: recurring internal spend with one
                        BP (rent, a retainer), not a client order.
     Factoring Finance  old Factoring Finance: an order's invoice financed early.

   Vendor Documents, Sales Documents and ADT Documents come next.

   ORDERS FEED PLANNING. A Running order is what Planning Numbers' Generate
   for Month works from: one expense number (vendor amount) and one revenue
   number (sales amount) per month, NF Type = order number + period - the old
   "889_122022". ordSyncPlanning keeps FIN_CONTRACTS equal to the Running
   orders. An order with Factoring Finance shows "Factoring Finance: Yes" on
   its revenue numbers.

   NOT KNOWN from the old screens, so built from practice: the options of
   Deal Type, Order Type, Service Group, Order Category, Sales Type, Role Type,
   Vendor Category, Category and Pay Type; the order statuses after Running;
   Factoring Finance's Process Status steps. */

/* ── Reference data ── */
const ORD_DEAL_TYPES=['New Business','Upsell','Renewal'];
const ORD_TYPES=['Agency','Direct'];
const ORD_SVC_GROUPS=['Sub Contracting','EOR','Recruitment','Training'];
const ORD_CATS=['EOR','Contractor','Permanent Placement'];
const ORD_SALES_TYPES=['New','Extension','Replacement'];
const ORD_ROLE_TYPES=['Full Time','Part Time'];
const ORD_COUNTRIES=['India','United Kingdom','Sweden','United Arab Emirates','Singapore'];
const ORD_VENDOR_CATS=['Payroll Partner','Staffing Vendor','Freelancer'];
const ORD_V_CATS=['Agency','Individual'];
const ORD_PAY_TYPES=['Bank Transfer','Payroll'];
const ORD_RATE_TYPES=['Monthly','Weekly','Daily'];
const ORD_CURS=['INR','USD','GBP','EUR','AED'];
const ORD_TERMS_V=['10 Days','15 Days','30 Days','45 Days','90 Days'];
const ORD_TERMS_U=['10 Days','15 Days','30 Days','45 Days'];
const ORD_BP_TYPES=['VCBP','UCBP','VGBP','UGBP','DBP'];
function ordProcess(r){return r.orderType==='Agency'?'NF Agency Sales Process':'OpenDhi Sales Process';}
function ordMonths(a,b){const x=cdParse(a),y=cdParse(b);if(!x||!y||y<x)return 0;return Math.max(1,Math.round(((y-x)/86400000+1)/30.44));}
function ordSkills(cur){const n=(typeof skillsData!=='undefined'?skillsData:[]).filter(function(k){return k.status==='Active';}).map(function(k){return k.name;});
  if(cur&&n.indexOf(cur)<0)n.unshift(cur);return n;}
function ordMoney(v,cur){return cur==='INR'||!cur?finAmt(v):cur+' '+(Math.round((+v||0)*100)/100).toLocaleString('en-IN');}

/* ══ ORDERS ══════════════════════════════════════════════════════════════════ */
function ordSeed(id,key,o){
  return Object.assign({id:id,key:key,deal:'DL-'+(key+300),dealType:'New Business',orderType:'Agency',skill:'',svcGroup:'Sub Contracting',start:'',end:'',
    country:'India',orderCat:'EOR',salesType:'New',roleType:'Full Time',others:'No',bps:[],
    vendor:'',vendorCat:'Payroll Partner',vRate:'Monthly',vPay:'Bank Transfer',vCur:'INR',vAmount:0,vCategory:'Agency',purchaseAcct:'',vTaxable:'Yes',vTerms:'30 Days',
    client:'',concern:'',sRate:'Monthly',sAmount:0,sCur:'INR',excRate:0.00893,tsDate:'',salesAcct:'',sTaxable:'Yes',sTerms:'30 Days',
    board:'Shaun Test1',salesLead:'Meera Iyer',am:'Syed Ayaz',status:'Pending',createdBy:'Tarak Swain',createdAt:'1 Apr 2026 | 10:00:00 AM'},o);
}
function ordBp(id,key,lbpId,type,status,at){return {id:id,key:key,lbpId:lbpId,type:type,status:status,createdAt:at};}
const ordData=[
  ordSeed(7,2070,{skill:'Java Servlet',orderType:'Direct',svcGroup:'Recruitment',orderCat:'Permanent Placement',start:'2027-01-01',end:'2027-06-30',
    vendor:'Orbit Logistics',vendorCat:'Staffing Vendor',vAmount:95000,client:'Helios Retail Pvt Ltd',concern:'Neha Kapoor',sAmount:120000,tsDate:'2027-01-31',
    purchaseAcct:'Contractor Fees',salesAcct:'Contractor Billing',status:'Pending',createdBy:'Meera Iyer',createdAt:'28 Nov 2026 | 03:10:00 PM'}),
  ordSeed(6,2066,{skill:'Php',orderCat:'Contractor',start:'2026-12-01',end:'2027-05-31',vendor:'Swift Staffing Solutions',vendorCat:'Staffing Vendor',vRate:'Weekly',vAmount:45000,
    client:'Acme Robotics India Pvt Ltd',concern:'Arjun Mehta',sRate:'Weekly',sAmount:56000,tsDate:'2026-12-31',others:'Yes',
    bps:[ordBp(1,57,1879,'UCBP','Active','20 Nov 2026 | 11:00:00 AM')],
    purchaseAcct:'Contractor Fees',salesAcct:'Contractor Billing',status:'Onboarding',createdBy:'Tarak Swain',createdAt:'18 Nov 2026 | 12:30:00 PM'}),
  ordSeed(5,2063,{skill:'SAP FICO',start:'2026-10-01',end:'2027-09-30',vendor:'Swift Staffing Solutions',vAmount:220000,client:'Helios Retail Pvt Ltd',concern:'Karthik Rao',
    sAmount:270000,tsDate:'2026-10-31',purchaseAcct:'Payroll Cost',salesAcct:'EOR Fees',salesLead:'Tarak Swain',am:'Meera Iyer',status:'Running',createdAt:'15 Sep 2026 | 10:00:00 AM'}),
  ordSeed(4,2057,{skill:'Java Servlet',orderCat:'Contractor',vendorCat:'Staffing Vendor',start:'2026-07-01',end:'2026-12-31',vendor:'Swift Staffing Solutions',vRate:'Daily',vAmount:12000,
    client:'Brightpath Learning LLP',concern:'Anita Desai',sRate:'Daily',sAmount:15000,tsDate:'2026-07-31',others:'Yes',
    bps:[ordBp(2,55,1877,'VCBP','Active','2 Jul 2026 | 02:20:15 PM'),ordBp(3,53,1879,'UCBP','Inactive','2 Jul 2026 | 12:47:22 PM')],
    purchaseAcct:'Contractor Fees',salesAcct:'Contractor Billing',status:'Running',createdAt:'20 Jun 2026 | 11:00:00 AM'}),
  ordSeed(3,2048,{skill:'Php',orderType:'Direct',start:'2026-08-01',end:'2026-10-31',vendor:'Kestrel Consulting',vendorCat:'Freelancer',vCategory:'Individual',vAmount:80000,
    client:'Acme Robotics India Pvt Ltd',concern:'Suresh Iyer',sAmount:98000,tsDate:'2026-08-31',purchaseAcct:'Contractor Fees',salesAcct:'Contractor Billing',status:'Cancelled',createdAt:'10 Jul 2026 | 09:30:00 AM'}),
  ordSeed(2,2041,{skill:'SAP FICO',start:'2026-04-01',end:'2027-03-31',vendor:'Swift Staffing Solutions',vAmount:300000,client:'Acme Robotics India Pvt Ltd',concern:'Ravi Kumar',
    sAmount:360000,tsDate:'2026-04-30',purchaseAcct:'Payroll Cost',salesAcct:'EOR Fees',status:'Running',createdAt:'20 Mar 2026 | 10:00:00 AM'}),
  ordSeed(1,2035,{skill:'Php',orderCat:'Contractor',start:'2025-10-01',end:'2026-03-31',vendor:'Swift Staffing Solutions',vendorCat:'Staffing Vendor',vAmount:150000,
    client:'Brightpath Learning LLP',concern:'Rohan Das',sAmount:185000,tsDate:'2025-10-31',purchaseAcct:'Contractor Fees',salesAcct:'Contractor Billing',status:'Completed',createdAt:'15 Sep 2025 | 10:00:00 AM'})
];
function ordRec(id){return ordData.find(function(o){return o.id===id;})||null;}
function ordByKey(k){return ordData.find(function(o){return o.status!=='Deleted'&&o.key===k;})||null;}
function ordLabel(o){return o.keyStr+' · '+o.skill+' · '+o.client;}
function ordLbp(id){return (typeof logisticBpData!=='undefined'?logisticBpData:[]).find(function(b){return b.key===id;})||null;}
/* An order's planning numbers, and whether money against them is still open. */
function ordPlans(o){return finPlanData.filter(function(p){return p.order===String(o.key);});}
function ordOpenProvs(o){const ids=ordPlans(o).map(function(p){return p.id;});
  return finProvData.filter(function(v){return ids.indexOf(v.planId)>=0&&(v.status==='Pending'||(v.status==='Approved'&&finProvOut(v)>0.005));});}
/* Running orders are what Planning Numbers' Generate for Month works from. */
function ordSyncPlanning(){
  FIN_CONTRACTS.length=0;
  ordData.filter(function(o){return o.status==='Running';}).forEach(function(o){
    const dir=o.orderCat==='EOR';
    FIN_CONTRACTS.push({ref:o.keyStr,order:String(o.key),refType:o.orderType+' Order',user:o.concern,category:o.orderCat,vendorCat:o.vendorCat,
      board:o.board,sales:o.salesLead,am:o.am,start:o.start,end:o.end,client:o.client,vendor:o.vendor,
      payType:o.sRate,payTypeExp:o.vRate,payTypeRev:o.sRate,rateType:'',cost:o.vAmount,bill:o.sAmount,
      nfExp:o.purchaseAcct||(dir?'Payroll Cost':'Contractor Fees'),nfRev:o.salesAcct||(dir?'EOR Fees':'Contractor Billing'),
      factoring:ordFactoring(o).length?'Yes':'No',branch:(finBp(o.client)||{}).branch||'',currency:o.sCur,excRate:o.excRate,
      taxExp:o.vTaxable==='Yes',taxRev:o.sTaxable==='Yes'});
  });
}
const ORD_MOVES={'Pending':['Onboarding','Cancelled'],'Onboarding':['Running','Cancelled'],'Running':['Completed'],'Cancelled':['Pending'],'Completed':[],'Deleted':[]};
const ORD_ICO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>';
function ordSide(r,who){
  const v=who==='v';
  return '<div class="lp-sb-detail-grid">'
    +(v?axField(FIN_ICO.bp,'Vendor (To BP)',sbEsc(r.vendor))+axField(SK_ICO.layers,'Vendor Category',sbEsc(r.vendorCat))
       :axField(FIN_ICO.bp,'User (From BP)',sbEsc(r.client))+axField(AX_ICO.fUser,'Concern Person Name',sbEsc(r.concern)))
    +axField(EC_ICO.tag,'Rate Type',v?r.vRate:r.sRate)
    +axField(AX_ICO.fCash,v?'Vendor Amount':'Sales Amount',ordMoney(v?r.vAmount:r.sAmount,v?r.vCur:r.sCur)+' <span class="ax-sub">'+(v?r.vCur:r.sCur)+' · '+(v?r.vRate:r.sRate).toLowerCase()+'</span>')
    +(v?axField(SK_ICO.layers,'Pay Type',r.vPay)+axField(SK_ICO.layers,'Category',r.vCategory)
       :axField(AX_ICO.fHash,'Group Exc Rate',String(r.excRate))+axField(AX_ICO.fCal,'Timesheet Period Date',axDate(r.tsDate)))
    +axField(SK_ICO.layers,v?'Purchase Account (From BP)':'Sales Account (To BP)',sbEsc(v?r.purchaseAcct:r.salesAcct))
    +axField(AX_ICO.fCash,'Taxable',v?r.vTaxable:r.sTaxable)
    +axField(AX_ICO.fCal,'Payment Terms',(v?r.vTerms:r.sTerms)+' payment terms',true)+'</div>';
}
function ordBpAddOpen(){FIN.ord.st.bpAdd=true;renderADTPage();}
function ordBpAddCancel(){FIN.ord.st.bpAdd=false;renderADTPage();}
function ordBpAddSave(id){
  const o=ordRec(id),name=getCSValue('ord-bp-new'),type=getCSValue('ord-bp-type');if(!o)return;
  const b=(typeof logisticBpData!=='undefined'?logisticBpData:[]).find(function(x){return x.name===name;});
  if(!b){showToast('Pick a business partner','error');return;}
  if(!type){showToast('Pick the type','error');return;}
  if(o.bps.some(function(x){return x.lbpId===b.key&&x.status==='Active';})){showToast(name+' is already on this order','info');return;}
  const all=ordData.reduce(function(a,x){return a.concat(x.bps);},[]);
  o.bps.unshift(ordBp(all.reduce(function(m,x){return Math.max(m,x.id);},0)+1,all.reduce(function(m,x){return Math.max(m,x.key);},0)+1,b.key,type,'Active',axStamp()));
  o.others='Yes';finSeedLogs('ord',o);const st=stampNow();
  o.logs.unshift({date:st.date,time:st.time,user:CURRENT_USER,status:o.status,action:name+' added as '+type+'.'});
  FIN.ord.st.bpAdd=false;renderADTPage();showToast('Business partner added','success',name+' ('+type+') on '+o.keyStr+'.');
}
function ordBpToggle(id,bpId){
  const o=ordRec(id),b=o&&o.bps.find(function(x){return x.id===bpId;});if(!b)return;
  b.status=b.status==='Active'?'Inactive':'Active';
  finSeedLogs('ord',o);const st=stampNow(),l=ordLbp(b.lbpId);
  o.logs.unshift({date:st.date,time:st.time,user:CURRENT_USER,status:o.status,action:(l?l.name:'BP')+' ('+b.type+') marked '+b.status+'.'});
  renderADTPage();
}
finReg({page:'ord-orders',pre:'ord',title:'Orders',noun:'Order',plural:'orders',data:ordData,
  keyOf:function(r){return 'ORD-'+r.key;},name:function(r){return r.skill+' · '+r.client;},
  hay:function(r){return [r.skill,r.client,r.concern,r.vendor,r.deal,r.vendorCat,r.svcGroup,r.orderCat,ordProcess(r)].join(' ');},
  searchPh:'Search orders',
  actions:{html:function(){return '<button class="btn-outline" onclick="finExport(\'ord\')">Export</button>';}},
  csv:{head:['Key','Deal Id','Deal Type','Order Type','Sales Process','Skill / Course Name','Service Group','Order Category','Sales Type','Role Type','Working Country',
      'Start From','End To','Duration (months)','User','Concern Person','Sales Rate Type','Sales Amount','Sales Currency','Group Exc Rate','Sales Account','User Taxable','User Payment Terms',
      'Vendor','Vendor Category','Vendor Rate Type','Vendor Amount','Vendor Currency','Pay Type','Category','Purchase Account','Vendor Taxable','Vendor Payment Terms','Status'],
    row:function(r){return [r.keyStr,r.deal,r.dealType,r.orderType,ordProcess(r),r.skill,r.svcGroup,r.orderCat,r.salesType,r.roleType,r.country,r.start,r.end,ordMonths(r.start,r.end),
      r.client,r.concern,r.sRate,r.sAmount,r.sCur,r.excRate,r.salesAcct,r.sTaxable,r.sTerms,r.vendor,r.vendorCat,r.vRate,r.vAmount,r.vCur,r.vPay,r.vCategory,r.purchaseAcct,r.vTaxable,r.vTerms,r.status];}},
  tiles:['Pending','Onboarding','Running','Completed','Cancelled'],moves:ORD_MOVES,
  labels:{'Onboarding':'Start Onboarding','Running':'Mark Running','Completed':'Mark Completed','Cancelled':'Cancel','Pending':'Reopen'},
  path:{Onboarding:['Onboarding'],Running:['Onboarding','Running'],'Completed':['Onboarding','Running','Completed'],Cancelled:['Cancelled']},
  notes:function(r,st){return {Onboarding:'Deal signed, onboarding the worker.',Running:'Worker started; invoicing each month.','Completed':'Last invoice settled, order closed.',Cancelled:'Client withdrew the requirement.'}[st];},
  left:{'Pending':[{title:'Start Onboarding',owner:'Sales Team'}],'Onboarding':[{title:'Mark Running',owner:'Operations'}],'Running':[{title:'Completed',owner:'Finance Admin'}]},
  /* An order closes only when nothing on its planning numbers is still open. */
  blockMove:'Completed',
  blockers:function(r){const n=ordOpenProvs(r).length;return n?[n+' open provision'+(n===1?'':'s')]:[];},
  afterMove:function(){ordSyncPlanning();},
  canEdit:function(r){return r.status==='Pending'||r.status==='Onboarding';},
  lockNote:function(r){return r.status==='Running'?'Running - its rates drive Planning Numbers, so it is not edited. Agree changes as a new order (Sales Type: Extension).':r.status+' - not editable.';},
  logSub:function(r){return 'Move this order along and say why.';},
  filters:[
    {id:'proc',ph:'All Processes',opts:function(){return ['OpenDhi Sales Process','NF Agency Sales Process'];},get:ordProcess}
  ],
  cols:[
    {h:'Order',td:function(r){return finMain(r.skill,r.keyStr+' · '+ordMonths(r.start,r.end)+' months',true);}},
    {h:'User',td:function(r){return '<div class="lp-c-plain ax-c-trunc">'+sbEsc(r.client)+'</div><div class="lp-c-sub">'+sbEsc(r.concern)+'</div>';}},
    {h:'Vendor',td:function(r){return '<div class="lp-c-plain ax-c-trunc">'+sbEsc(r.vendor)+'</div><div class="lp-c-sub">'+sbEsc(r.vendorCat)+'</div>';}},
    {h:'Sales',num:true,td:function(r){return finPlain(ordMoney(r.sAmount,r.sCur),r.sRate);}},
    {h:'Purchase',num:true,td:function(r){return finPlain(ordMoney(r.vAmount,r.vCur),r.vRate);}}
  ],
  hero:function(r){return {icon:ORD_ICO,meta:[r.keyStr,ordProcess(r),sbEsc(r.client)]};},
  detail:function(r){
    const f=ordFactoring(r);
    return axField(AX_ICO.fHash,'Deal Id',typeof dealByKey==='function'&&dealByKey(r.deal)?finLink('deal',dealByKey(r.deal))+' <span class="ax-sub">'+sbEsc(dealByKey(r.deal).title)+'</span>':sbEsc(r.deal))
      +axField(EC_ICO.tag,'Deal Type',r.dealType)
      +axField(EC_ICO.tag,'Order Type',r.orderType+' <span class="ax-sub">'+ordProcess(r)+'</span>')
      +axField(SK_ICO.layers,'Skill Name',sbEsc(r.skill))
      +axField(SK_ICO.layers,'Service Group',r.svcGroup)
      +axField(SK_ICO.layers,'Order Category',r.orderCat)
      +axField(AX_ICO.fCal,'Start From – End To',axDate(r.start)+' – '+axDate(r.end)+' <span class="ax-sub">'+ordMonths(r.start,r.end)+' months</span>')
      +axField(AX_ICO.fPin,'Working Country',r.country)
      +axField(EC_ICO.tag,'Sales Type',r.salesType)
      +axField(EC_ICO.tag,'Role Type',r.roleType)
      +axField(AX_ICO.fUser,'Sales Lead',sbEsc(r.salesLead))
      +axField(AX_ICO.fUser,'Account Manager',sbEsc(r.am))
      +axField(FIN_ICO.bp,'Other BPs Involved',r.bps.filter(function(b){return b.status==='Active';}).length?r.bps.filter(function(b){return b.status==='Active';}).length+' active <span class="ax-sub"><a class="rb-link" onclick="finNav(\'ord\',\'bps\')">See Business Partners</a></span>':'No')
      +axField(FIN_ICO.pay,'Factoring Finance',f.length?f.map(function(x){return finLink('ofc',x);}).join(', '):'No')
      +axField(FIN_ICO.plan,'Planning Numbers',ordPlans(r).length?ordPlans(r).length+' <span class="ax-sub"><a class="rb-link" onclick="finNav(\'ord\',\'plan\')">See them</a></span>':(r.status==='Running'?'None generated yet':'Once Running'));
  },
  tabs:[
    {id:'user',label:'User',html:function(r){return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">User Detail</span><span class="ax-count">Sales</span></div>'+ordSide(r,'u');}},
    {id:'vendor',label:'Vendor',html:function(r){return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Vendor Detail</span><span class="ax-count">Purchase</span></div>'+ordSide(r,'v');}},
    {id:'bps',label:'Business Partners',html:function(r){
      const s=FIN.ord.st,lbps=(typeof logisticBpData!=='undefined'?logisticBpData:[]).filter(function(b){return b.status==='Approved';}).map(function(b){return b.name;});
      const form=s.bpAdd?'<div class="fin-kid-form"><div class="ep-form-grid">'
        +'<div class="ep-form-group"><label class="ep-form-label">Business Partner <span class="req">*</span></label>'+axCS('ord-bp-new',lbps,'','Select BP')+'</div>'
        +'<div class="ep-form-group"><label class="ep-form-label">Type <span class="req">*</span></label>'+axCS('ord-bp-type',ORD_BP_TYPES,'','Select Type')+'</div></div>'
        +'<div class="fin-kid-btns"><button class="btn-outline" onclick="ordBpAddCancel()">Cancel</button><button class="btn-primary" onclick="ordBpAddSave('+r.id+')">Add Business Partner</button></div></div>':'';
      return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Other Business Partners</span>'
        +(s.bpAdd||r.status==='Cancelled'||r.status==='Completed'?'<span class="ax-count">'+r.bps.length+'</span>':'<button class="btn-outline" onclick="ordBpAddOpen()">'+AX_ICO.plus+'Add Business Partner</button>')+'</div>'
        +form
        +(r.bps.length?finTable(['Key','Type','Name','Email','Added','Status',''],r.bps.map(function(b){const l=ordLbp(b.lbpId);
          return [String(b.key),b.type,l?sbEsc(l.name):'#'+b.lbpId,l?sbEsc(l.email):'',String(b.createdAt).split(' | ')[0],axBadge(statusTone(b.status),b.status),
            '<button class="btn-outline btn-sm" onclick="ordBpToggle('+r.id+','+b.id+')">'+(b.status==='Active'?'Deactivate':'Activate')+'</button>'];}),'')
          :(s.bpAdd?'':'<div class="lp-wf-empty">No GBP, CBP or DBP is involved in this order.</div>'));
    }},
    /* The order's documents (js/documents.js), and a new one started with this order picked. */
    {id:'docs',label:'Documents',show:function(){return typeof docData!=='undefined';},html:function(r){
      const list=docData.filter(function(d){return d.orderKey===r.key&&d.status!=='Deleted';});
      return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Documents</span>'
        +(r.status==='Cancelled'?'<span class="ax-count">'+list.length+'</span>':'<button class="btn-outline" onclick="docNewForOrder('+r.id+')">'+AX_ICO.plus+'New Document</button>')+'</div>'
        +finTable(['Document','For','Created','Status'],list.map(function(d){const t=docType(d.type);
          return [finLink('doc',d)+' <span class="ax-sub">'+sbEsc(t?t.name:'')+'</span>',sbEsc(docParty(d)),String(d.createdAt).split(' | ')[0],axBadge(statusTone(d.status),d.status)];}),
          'No documents for this order yet. New Document starts one with the order already filled in.');
    }},
    {id:'plan',label:'Planning',html:function(r){
      const list=ordPlans(r);
      return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Planning Numbers</span><span class="ax-count">'+list.length+'</span></div>'
        +finTable(['Number','NF Type','Month','Total','Status'],list.map(function(p){return [finLink('fpl',p),sbEsc(p.nfType),finMonthLabel(p.month),finAmt(p.total),axBadge(statusTone(p.status),p.status)];}),
          r.status==='Running'?'None yet - generate this month\'s on Planning Numbers.':'Planning numbers are generated once the order is Running.',[3]);
    }}
  ],
  form:[
    {k:'s0',kind:'section',label:'Basic Detail'},
    {k:'deal',label:'Deal Id',kind:'text',req:true,ph:'Deal Id'},
    {k:'dealType',label:'Deal Type',kind:'sel',req:true,opts:function(){return ORD_DEAL_TYPES;},ph:'Select Deal Type'},
    {k:'orderType',label:'Order Type',kind:'sel',req:true,opts:function(){return ORD_TYPES;},ph:'Select Order Type',note:function(d){return d.orderType?ordProcess(d)+'.':'';},hook:true},
    {k:'skill',label:'Skill Name',kind:'sel',req:true,opts:function(d){return ordSkills(d.skill);},ph:'Select Skill'},
    {k:'svcGroup',label:'Service Group',kind:'sel',req:true,opts:function(){return ORD_SVC_GROUPS;},ph:'Select Service Group'},
    {k:'orderCat',label:'Order Category',kind:'sel',req:true,opts:function(){return ORD_CATS;},ph:'Select Order Category'},
    {k:'start',label:'Start From',kind:'date',req:true,hook:true},
    {k:'end',label:'End To',kind:'date',req:true,hook:true},
    {k:'dur',label:'Duration',kind:'calc',calc:function(d){const m=ordMonths(d.start,d.end);return m?m+' month'+(m===1?'':'s'):'<span class="ax-sub">From the start and end dates</span>';}},
    {k:'country',label:'Working Country',kind:'sel',req:true,opts:function(){return ORD_COUNTRIES;},ph:'Select Country'},
    {k:'salesType',label:'Sales Type',kind:'sel',req:true,opts:function(){return ORD_SALES_TYPES;},ph:'Select Sales Type'},
    {k:'roleType',label:'Role Type',kind:'sel',req:true,opts:function(){return ORD_ROLE_TYPES;},ph:'Select Role Type'},
    {k:'s1',kind:'section',label:'Other Business Partner'},
    {k:'others',label:'Any GBP, CBP and DBP Involved',kind:'seg',req:true,opts:function(){return ['No','Yes'];},edit:false,
      note:function(d){return d.others==='Yes'?'Add them below; more can be added from the order\'s Business Partners tab.':'';}},
    {k:'bpNames',label:'Business Partners',kind:'ms',req:true,edit:false,full:true,show:function(d){return d.others==='Yes';},hint:function(){return 'None involved';},
      opts:function(){return (typeof logisticBpData!=='undefined'?logisticBpData:[]).filter(function(b){return b.status==='Approved';}).map(function(b){return b.name;});},ph:'Select BPs'},
    {k:'s2',kind:'section',label:'Vendor Detail'},
    {k:'vendor',label:'Vendor (To BP)',kind:'sel',req:true,opts:function(d){return finCounterparties(d.vendor);},ph:'Vendor Name'},
    {k:'vendorCat',label:'Vendor Category',kind:'sel',req:true,opts:function(){return ORD_VENDOR_CATS;},ph:'Select Vendor Category'},
    {k:'vRate',label:'Rate Type',kind:'sel',req:true,opts:function(){return ORD_RATE_TYPES;},ph:'Select Rate Type'},
    {k:'vPay',label:'Pay Type',kind:'sel',req:true,opts:function(){return ORD_PAY_TYPES;},ph:'Select Pay Type'},
    {k:'vCur',label:'Currency',kind:'sel',req:true,opts:function(){return ORD_CURS;},ph:'Select Currency'},
    {k:'vAmount',label:'Vendor Amount',kind:'money',req:true,ph:'Per rate type'},
    {k:'vCategory',label:'Category',kind:'sel',req:true,opts:function(){return ORD_V_CATS;},ph:'Select Category'},
    {k:'purchaseAcct',label:'Purchase Account (From BP)',kind:'sel',opts:function(){return FIN_DIR_EXP;},ph:'Select From BP'},
    {k:'vTaxable',label:'Taxable',kind:'seg',req:true,opts:function(){return ['No','Yes'];}},
    {k:'vTerms',label:'Payment Terms (agreed with the vendor)',kind:'seg',req:true,full:true,opts:function(){return ORD_TERMS_V;}},
    {k:'s3',kind:'section',label:'User Detail'},
    {k:'client',label:'User (From BP)',kind:'sel',req:true,opts:function(d){return finCounterparties(d.client);},ph:'Type User Name'},
    {k:'concern',label:'Concern Person Name',kind:'text',req:true,ph:'Concern Person Name'},
    {k:'sRate',label:'Rate Type',kind:'sel',req:true,opts:function(){return ORD_RATE_TYPES;},ph:'Select Rate Type'},
    {k:'sAmount',label:'Sales Amount',kind:'money',req:true,ph:'Per rate type'},
    {k:'sCur',label:'Currency',kind:'sel',req:true,opts:function(){return ORD_CURS;},ph:'Select Currency'},
    {k:'excRate',label:'Group Exc Rate',kind:'text',req:true,ph:'One unit in GBP',note:function(){return 'The group reports in GBP.';}},
    {k:'tsDate',label:'Timesheet Period Date',kind:'date',req:true},
    {k:'salesAcct',label:'Sales Account (To BP)',kind:'sel',opts:function(){return FIN_DIR_REV;},ph:'Select To BP'},
    {k:'sTaxable',label:'Taxable',kind:'seg',req:true,opts:function(){return ['No','Yes'];}},
    {k:'sTerms',label:'Payment Terms (for the user)',kind:'seg',req:true,full:true,opts:function(){return ORD_TERMS_U;}},
    {k:'margin',label:'Margin',kind:'calc',full:true,calc:function(d){const s=parseFloat(d.sAmount)||0,v=parseFloat(d.vAmount)||0;
      if(!s||!v)return '<span class="ax-sub">Sales amount less vendor amount</span>';
      if(d.sCur!==d.vCur||d.sRate!==d.vRate)return '<span class="ax-sub">Set both sides in the same currency and rate type to see the margin</span>';
      return ordMoney(s-v,d.sCur)+' <span class="ax-sub">'+(Math.round((s-v)/s*1000)/10)+'% per '+String(d.sRate).toLowerCase().replace('ly','').replace('dai','day')+'</span>';}}
  ],
  check:function(d,self){
    if(d.end<d.start)return ['End To is before Start From'];
    if(!(parseFloat(d.vAmount)>0))return ['Vendor Amount must be more than zero'];
    if(!(parseFloat(d.sAmount)>0))return ['Sales Amount must be more than zero'];
    if(!(parseFloat(d.excRate)>0))return ['Group Exc Rate must be more than zero'];
    if(d.vendor===d.client)return ['Vendor and User are the same BP'];
    const twin=ordData.find(function(o){return o!==self&&o.status!=='Cancelled'&&o.deal.toLowerCase()===String(d.deal).toLowerCase();});
    if(twin)return ['This Deal Id already has an order',twin.keyStr];
    return null;
  },
  blank:function(){return {deal:'',dealType:'',orderType:'Agency',skill:'',svcGroup:'',orderCat:'',start:'',end:'',country:'India',salesType:'',roleType:'',others:'No',bpNames:[],
    vendor:'',vendorCat:'',vRate:'Monthly',vPay:'',vCur:'INR',vAmount:'',vCategory:'',purchaseAcct:'',vTaxable:'No',vTerms:'',
    client:'',concern:'',sRate:'Monthly',sAmount:'',sCur:'INR',excRate:String(finExcFor(finToday().slice(0,7))),tsDate:'',salesAcct:'',sTaxable:'No',sTerms:''};},
  draftOf:function(r){const o={};['deal','dealType','orderType','skill','svcGroup','orderCat','start','end','country','salesType','roleType','others','vendor','vendorCat','vRate','vPay','vCur',
    'vCategory','purchaseAcct','vTaxable','vTerms','client','concern','sRate','sCur','tsDate','salesAcct','sTaxable','sTerms'].forEach(function(k){o[k]=r[k];});
    o.vAmount=String(r.vAmount);o.sAmount=String(r.sAmount);o.excRate=String(r.excRate);o.bpNames=[];return o;},
  make:function(d,self){
    const o={};['deal','dealType','orderType','skill','svcGroup','orderCat','start','end','country','salesType','roleType','vendor','vendorCat','vRate','vPay','vCur',
      'vCategory','purchaseAcct','vTaxable','vTerms','client','concern','sRate','sCur','tsDate','salesAcct','sTaxable','sTerms'].forEach(function(k){o[k]=d[k];});
    o.vAmount=parseFloat(d.vAmount);o.sAmount=parseFloat(d.sAmount);o.excRate=parseFloat(d.excRate);
    if(!self){
      o.key=ordData.reduce(function(m,x){return Math.max(m,x.key);},0)+1;
      const all=ordData.reduce(function(a,x){return a.concat(x.bps);},[]);let id=all.reduce(function(m,x){return Math.max(m,x.id);},0),key=all.reduce(function(m,x){return Math.max(m,x.key);},0);
      o.bps=d.others==='Yes'?(d.bpNames||[]).map(function(n){const b=logisticBpData.find(function(x){return x.name===n;});id++;key++;
        return ordBp(id,key,b?b.key:0,b&&ORD_BP_TYPES.indexOf(b.type)>=0?b.type:'UCBP','Active',axStamp());}):[];
      o.others=o.bps.length?'Yes':'No';o.board='Shaun Test1';o.salesLead=CURRENT_USER;o.am='';
    }
    return o;
  },
  addSub:'An order for one skill: what the user (client) is billed and what the vendor is paid. It starts Pending; once Running it feeds Planning Numbers.'
});

/* ══ INTERNAL ORDERS ═════════════════════════════════════════════════════════
   Old Internal Order: a recurring internal amount with one BP - office rent,
   a statutory retainer - paid from one of the entity's BPs, per period. */
const ORD_PERIODS=['Monthly','Quarterly','Yearly'];
function oinSeed(id,key,from,bpName,nfDate,cur,period,amount,start,end,taxable,status,by,at){
  const b=finBp(bpName);
  return {id:id,key:key,from:from,bpType:b?b.cat:'Third Party',bp:bpName,nfDate:nfDate,cur:cur,period:period,amount:amount,start:start,end:end,taxable:taxable,status:status,createdBy:by,createdAt:at};
}
const oinData=[
  oinSeed(6,54,'HDFC Bank – Current A/c','Regus Workspaces','2026-04-01','INR','Monthly',85000,'2026-04-01','2027-03-31','Yes','Active','Tarak Swain','1 Apr 2026 | 12:51:15 PM'),
  oinSeed(5,53,'ICICI Bank – Current A/c','Nimbus Cloud Services Pvt Ltd','2026-04-01','INR','Monthly',50000,'2026-04-01','2027-03-31','Yes','Active','Meera Iyer','1 Apr 2026 | 11:00:00 AM'),
  oinSeed(4,52,'HDFC Bank – Current A/c','GST Department','2026-04-20','INR','Monthly',0,'2026-04-01','2027-03-31','No','Active','Shaun Test1','2 Apr 2026 | 10:00:00 AM'),
  oinSeed(3,51,'HDFC Bank – Current A/c','Kestrel Consulting','2026-07-01','INR','Quarterly',150000,'2026-07-01','2027-06-30','Yes','Pending','Syed Ayaz','25 Nov 2026 | 03:00:00 PM'),
  oinSeed(2,31,'HDFC Bank – Current A/c','Orbit Logistics','2025-04-01','INR','Monthly',2550,'2025-04-01','2026-03-31','Yes','Inactive','Tarak Swain','1 Apr 2025 | 10:00:00 AM'),
  oinSeed(1,29,'ICICI Bank – Current A/c','Office Lease Deposit','2025-04-01','INR','Yearly',475000,'2025-04-01','2026-03-31','No','Inactive','Shaun Test1','1 Apr 2025 | 09:30:00 AM')
];
finReg({page:'ord-internal',pre:'oin',title:'Internal Orders',noun:'Internal Order',plural:'internal orders',data:oinData,
  keyOf:function(r){return 'IO-'+finPad(r.key);},name:function(r){return r.bp;},
  hay:function(r){return [r.bp,r.bpType,r.from,r.period].join(' ');},
  searchPh:'Search orders',
  tiles:['Pending','Active','Inactive'],
  moves:{'Pending':['Active','Inactive'],'Active':['Inactive'],'Inactive':['Active'],'Deleted':[]},
  labels:{'Active':'Activate','Inactive':'Mark Inactive'},
  path:{Active:['Active'],Inactive:['Active','Inactive']},
  notes:function(r,st){return {Active:'Agreement checked, activated.',Inactive:'Agreement ended.'}[st];},
  left:{'Pending':[{title:'Activate',owner:'Finance Admin'}]},
  canEdit:function(r){return r.status==='Pending';},
  lockNote:function(r){return r.status+' - mark it Inactive and add a new one to change the terms.';},
  filters:[
    {id:'type',ph:'All BP Types',opts:function(){return FIN_BP_CATS;},get:function(r){return r.bpType;}},
    {id:'period',ph:'All Periods',opts:function(){return ORD_PERIODS;},get:function(r){return r.period;}}
  ],
  cols:[
    {h:'Order Id',td:function(r){return finMain(r.keyStr,'NF date '+axDate(r.nfDate));}},
    {h:'BP',td:function(r){const b=finBp(r.bp);return '<div class="lp-c-plain ax-c-trunc">'+sbEsc(r.bp)+'</div><div class="lp-c-sub">'+sbEsc(r.bpType)+(b?' · '+b.keyStr:'')+'</div>';}},
    {h:'From BP',td:function(r){return '<div class="lp-c-plain ax-c-trunc">'+sbEsc(r.from)+'</div>';}},
    {h:'Amount',num:true,td:function(r){return finPlain(ordMoney(r.amount,r.cur),r.period+(r.taxable==='Yes'?' · taxable':''));}},
    {h:'Term',td:function(r){return finPlain(axDate(r.start),'to '+axDate(r.end));}}
  ],
  hero:function(r){return {icon:FIN_ICO.doc,meta:[r.keyStr,r.period,ordMoney(r.amount,r.cur)]};},
  detail:function(r){const b=finBp(r.bp);
    return axField(FIN_ICO.bp,'From BP Name',sbEsc(r.from))
      +axField(EC_ICO.tag,'BP Type',sbEsc(r.bpType))
      +axField(FIN_ICO.bp,'BP',b?'<a class="rb-link" onclick="finGo(\'fbp\','+b.id+')">'+sbEsc(r.bp)+'</a> <span class="ax-sub">'+b.keyStr+'</span>':sbEsc(r.bp))
      +axField(AX_ICO.fCal,'NF Date',axDate(r.nfDate))
      +axField(AX_ICO.fCash,'Amount',ordMoney(r.amount,r.cur)+' <span class="ax-sub">'+r.cur+'</span>')
      +axField(EC_ICO.tag,'Period',r.period)
      +axField(AX_ICO.fCal,'Start From – End To',axDate(r.start)+' – '+axDate(r.end))
      +axField(AX_ICO.fCash,'Taxable',r.taxable);},
  form:[
    {k:'from',label:'From BP Name',kind:'sel',req:true,opts:function(d){return finBanks(d.from);},ph:'Select Name'},
    {k:'bpType',label:'BP Type',kind:'sel',req:true,hook:true,opts:function(){return FIN_BP_CATS.filter(function(c){return c!=='Entity Bank';});},ph:'Please Select'},
    {k:'bp',label:'BP',kind:'sel',req:true,show:function(d){return !!d.bpType;},hint:function(){return 'Pick the BP Type first';},
      opts:function(d){return finBpNames(d.bp,function(b){return b.cat===d.bpType;});},ph:'Select Name',
      note:function(d){return d.bpType&&!finBpNames('',function(b){return b.cat===d.bpType;}).length?'No approved partner of this type.':'';}},
    {k:'nfDate',label:'NF Date',kind:'date',req:true},
    {k:'cur',label:'Currency',kind:'sel',req:true,opts:function(){return ORD_CURS;},ph:'Select Currency'},
    {k:'period',label:'Period',kind:'sel',req:true,opts:function(){return ORD_PERIODS;},ph:'Please Select'},
    {k:'amount',label:'Amount',kind:'money',req:true,ph:'Amount'},
    {k:'start',label:'Start From',kind:'date',req:true},
    {k:'end',label:'End To',kind:'date',req:true},
    {k:'taxable',label:'Taxable',kind:'seg',req:true,opts:function(){return ['No','Yes'];}}
  ],
  onChange:function(d){if(d.bp&&(finBp(d.bp)||{}).cat!==d.bpType)d.bp='';},
  check:function(d){
    if(d.end<d.start)return ['End To is before Start From'];
    if(!(parseFloat(d.amount)>=0))return ['Amount must be a number'];
    return null;
  },
  blank:function(f){return {from:'',bpType:f.type||'',bp:'',nfDate:finToday(),cur:'INR',period:f.period||'',amount:'',start:'',end:'',taxable:'No'};},
  draftOf:function(r){return {from:r.from,bpType:r.bpType,bp:r.bp,nfDate:r.nfDate,cur:r.cur,period:r.period,amount:String(r.amount),start:r.start,end:r.end,taxable:r.taxable};},
  make:function(d,self){return {key:self?self.key:oinData.reduce(function(m,x){return Math.max(m,x.key);},0)+1,from:d.from,bpType:d.bpType,bp:d.bp,nfDate:d.nfDate,cur:d.cur,period:d.period,
    amount:parseFloat(d.amount)||0,start:d.start,end:d.end,taxable:d.taxable};},
  addSub:'A recurring internal amount with one BP - rent, a retainer - paid per period. It is added as Pending and activated from its Logs.'
});

/* ══ FACTORING FINANCE ═══════════════════════════════════════════════════════
   Old Factoring Finance: an order's invoice financed before the client pays.
   Approved, then Disbursed; the commission is the financier's fee. */
function ofcSeed(id,key,orderKey,invoice,amount,commission,status,by,at){
  return {id:id,key:key,orderKey:orderKey,invoice:invoice,amount:amount,commission:commission,status:status,createdBy:by,createdAt:at};
}
const ofcData=[
  ofcSeed(4,7,2066,'2579',45000,0,'Pending','Pramod Panjiray','13 Feb 2026 | 06:26:16 PM'),
  ofcSeed(3,6,2041,'ODH/26-27/0466',300000,4500,'Pending','Meera Iyer','29 Nov 2026 | 11:00:00 AM'),
  ofcSeed(2,5,2057,'ODH/26-27/0421',300000,4500,'Disbursed','Tarak Swain','2 Nov 2026 | 10:00:00 AM'),
  ofcSeed(1,3,2048,'ODH/26-27/0301',98000,1470,'Rejected','Syed Ayaz','2 Sep 2026 | 10:00:00 AM')
];
function ordFactoring(o){return ofcData.filter(function(f){return f.orderKey===o.key&&f.status!=='Rejected'&&f.status!=='Deleted';});}
function ofcOrder(r){return ordByKey(r.orderKey);}
const OFC_PROCESS={Pending:'Awaiting approval',Approved:'Awaiting disbursal',Disbursed:'Disbursed',Rejected:'Stopped'};
finReg({page:'ord-factoring',pre:'ofc',title:'Factoring Finance',noun:'Factoring Request',plural:'factoring requests',data:ofcData,
  keyOf:function(r){return 'FF-'+finPad(r.key);},name:function(r){const o=ofcOrder(r);return o?o.client:'—';},
  hay:function(r){const o=ofcOrder(r);return [r.invoice,o?o.keyStr+' '+o.client+' '+o.vendor:''].join(' ');},
  searchPh:'Search order',
  tiles:['Pending','Approved','Disbursed','Rejected'],
  moves:{'Pending':['Approved','Rejected'],'Approved':['Disbursed','Rejected'],'Rejected':['Pending'],'Disbursed':[],'Deleted':[]},
  labels:{'Approved':'Approve','Rejected':'Reject','Disbursed':'Mark Disbursed','Pending':'Reopen'},
  path:{Approved:['Approved'],Disbursed:['Approved','Disbursed'],Rejected:['Rejected']},
  notes:function(r,st){return {Approved:'Invoice verified with the client.',Disbursed:'Funds released to the vendor.',Rejected:'Client credit limit exceeded.'}[st];},
  left:{'Pending':[{title:'Approve or Reject',owner:'Finance Admin'}],'Approved':[{title:'Mark Disbursed',owner:'Accounts Team'}]},
  afterMove:function(){ordSyncPlanning();},
  canEdit:function(r){return r.status==='Pending';},
  lockNote:function(r){return r.status+' - not editable.';},
  filters:[
    {id:'company',ph:'All Companies',opts:function(){return ordData.map(function(o){return o.client;}).filter(function(v,i,a){return a.indexOf(v)===i;});},get:function(r){const o=ofcOrder(r);return o?o.client:'';}}
  ],
  cols:[
    {h:'Order Id',td:function(r){const o=ofcOrder(r);return finMain(o?o.keyStr:'#'+r.orderKey,'Invoice '+sbEsc(r.invoice),true);}},
    {h:'Company / Vendor',td:function(r){const o=ofcOrder(r);return '<div class="lp-c-plain ax-c-trunc">'+(o?sbEsc(o.client):'—')+'</div><div class="lp-c-sub ax-c-trunc">'+(o?sbEsc(o.vendor):'')+'</div>';}},
    {h:'Amount',num:true,td:function(r){return finPlain(finAmt(r.amount));}},
    {h:'Commission',num:true,td:function(r){return finPlain(finAmt(r.commission),r.amount?(Math.round(r.commission/r.amount*1000)/10)+'%':'');}},
    {h:'Process Status',td:function(r){return finPlain(OFC_PROCESS[r.status]||r.status);}}
  ],
  hero:function(r){const o=ofcOrder(r);return {icon:FIN_ICO.pay,meta:[r.keyStr,o?o.keyStr:'',finAmt(r.amount)]};},
  detail:function(r){const o=ofcOrder(r);
    return axField(AX_ICO.fHash,'Key',r.keyStr)
      +axField(ORD_ICO,'Order Id',o?finLink('ord',o)+' <span class="ax-sub">'+sbEsc(o.skill)+'</span>':'#'+r.orderKey)
      +axField(AX_ICO.fHash,'Invoice Id',sbEsc(r.invoice))
      +axField(FIN_ICO.bp,'Company Name',o?sbEsc(o.client):'')
      +axField(FIN_ICO.bp,'Vendor Name',o?sbEsc(o.vendor):'')
      +axField(AX_ICO.fCash,'Amount',finAmt(r.amount))
      +axField(AX_ICO.fCash,'Commission',finAmt(r.commission))
      +axField(EC_ICO.tag,'Process Status',OFC_PROCESS[r.status]||r.status);},
  form:[
    {k:'order',label:'Order Id',kind:'sel',req:true,full:true,hook:true,opts:function(d){return ordData.filter(function(o){return o.status==='Running'||o.status==='Onboarding'||ordLabel(o)===d.order;}).map(ordLabel);},ph:'Select Order',
      note:function(d){const o=ordData.find(function(x){return ordLabel(x)===d.order;});return o?'Sales amount '+ordMoney(o.sAmount,o.sCur)+' '+o.sRate.toLowerCase()+' · vendor '+sbEsc(o.vendor)+'.':'Running or onboarding orders.';}},
    {k:'invoice',label:'Invoice Id',kind:'text',req:true,ph:'Invoice Id'},
    {k:'amount',label:'Amount',kind:'money',req:true},
    {k:'commission',label:'Commission',kind:'money',ph:'0'}
  ],
  check:function(d,self){
    const o=ordData.find(function(x){return ordLabel(x)===d.order;});if(!o)return ['Order Id is required'];
    const a=parseFloat(d.amount),c=parseFloat(d.commission)||0;
    if(!(a>0))return ['Amount must be more than zero'];
    if(c>a)return ['Commission is more than the amount'];
    const twin=ofcData.find(function(f){return f!==self&&f.status!=='Rejected'&&f.orderKey===o.key&&f.invoice.toLowerCase()===String(d.invoice).toLowerCase();});
    if(twin)return ['This invoice is already factored',twin.keyStr];
    return null;
  },
  blank:function(){return {order:'',invoice:'',amount:'',commission:''};},
  draftOf:function(r){const o=ofcOrder(r);return {order:o?ordLabel(o):'',invoice:r.invoice,amount:String(r.amount),commission:String(r.commission)};},
  make:function(d,self){const o=ordData.find(function(x){return ordLabel(x)===d.order;});
    return {key:self?self.key:ofcData.reduce(function(m,x){return Math.max(m,x.key);},0)+1,orderKey:o.key,invoice:d.invoice,amount:parseFloat(d.amount),commission:parseFloat(d.commission)||0};},
  addSub:'An order\'s invoice financed before the client pays. It is approved, then disbursed.'
});

/* New and edited orders, and moves, keep Planning Numbers' source in step. */
(function(){
  const c=FIN.ord,make=c.make;
  c.make=function(d,self){const o=make(d,self);setTimeout(ordSyncPlanning,0);return o;};
})();
Object.assign(SB_STATUS_TONE,{onboarding:'wait',running:'ok',disbursed:'ok'});
ordSyncPlanning();
