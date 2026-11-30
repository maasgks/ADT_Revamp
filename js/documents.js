/* ══ DOCUMENTS ════════════════════════════════════════════════════════════════
   The old Orders → Vendor Documents (9 forms), Sales Documents (1) and ADT
   Documents (7): seventeen separate fill-in pages, each with its own Saved
   Drafts link. Here they are ONE listing of every document made, drawn by
   the finance engine (finReg / finBuild in js/finance.js):

   - Category and Document Type are filters; the count tiles are the old
     Saved Drafts (Draft) plus what happened next (Generated, Signed, Void).
   - + Add asks for the category and type first, then shows only that type's
     fields, in the old form's order.
   - THE FORM FILLS ITSELF. Picking the Order and the Vendor fills the names,
     ids, client, location, dates, role, pay and currency the old forms had
     typed by hand; anything already typed is kept.
   - Figures that follow from others are worked out: net pay = gross less
     deductions, per year = per month x 12.
   - Save as Draft keeps an incomplete document; Generate needs every required
     field. A draft goes to Generated from its Logs only once it is complete.
   - The Preview tab shows the document as it reads, with Download.

   NOT KNOWN from the old screens: the wording of each document (the preview
   is a plain rendering of its fields), and the options of Deal Category,
   Experience Area and Replied Question. */

/* ── Reference data ── */
const DOC_TITLES=['Mr','Ms','Mrs','Dr'];
const DOC_SIGNERS=['Shrinivas Racha','Tarak Swain','Shaun Test1'];
const DOC_DEAL_CATS=['IT Staffing','EOR','Contract Hire','Permanent Placement'];
const DOC_DUR_TYPES=['Months','Weeks','Days'];
const DOC_EXP_AREAS=['IT Services','Engineering','Finance','Healthcare','Logistics'];
const DOC_REPLIED=['Yes','No'];
const DOC_CATS=['Vendor Documents','Sales Documents','ADT Documents'];
/* Orders > Vendor / Sales / ADT Documents: the same listing, scoped to one category. */
const DOC_PAGES={'ord-docs-v':'Vendor Documents','ord-docs-s':'Sales Documents','ord-docs-a':'ADT Documents'};
function docPageCat(){return DOC_PAGES[page]||'';}
const DOC_CUR=['INR','USD','GBP','EUR','SEK','AED'];

/* Every field any document asks for. kind: text | date | sel | money | area | calc */
const DOC_F={
  title:{label:'Title',kind:'sel',opts:DOC_TITLES},
  vendorName:{label:'Vendor / Candidate Name',ph:'Vendor Name'},
  firstName:{label:'Vendor First Name',ph:'First Name'},
  lastName:{label:'Vendor Last Name',ph:'Last Name'},
  vendorId:{label:'Vendor Id',ph:'Vendor Id'},
  empCode:{label:'Employee Code',ph:'Employee Code'},
  userId:{label:'User Id',ph:'User Id'},
  demoId:{label:'Demo Id',ph:'Demo Id'},
  orderId:{label:'Order Id',ph:'From the order'},
  dealId:{label:'Deal Id',ph:'Deal Id'},
  dealCat:{label:'Deal Category',kind:'sel',opts:DOC_DEAL_CATS},
  mobile:{label:'Mobile',ph:'Mobile'},
  clientName:{label:'Client Name',ph:'Client Name'},
  clientAddress:{label:'Client Address',ph:'Client Address'},
  clientLoc:{label:'Client Location',ph:'Client Location'},
  endClient:{label:'End Client Name',ph:'End Client Name'},
  endClientAddress:{label:'End Client Address',ph:'End Client Address'},
  nominated:{label:'Nominated Individual',ph:'Nominated Individual'},
  contractorName:{label:'Contractor Name',ph:'Contractor Name'},
  contractorAddress:{label:'Contractor Address',ph:'Contractor Address'},
  contractorCity:{label:'Contractor City',ph:'Contractor City'},
  surname:{label:'Surname',ph:'Surname'},
  userCompany:{label:'User Company Name',ph:'User Company Name'},
  agencyName:{label:'Agency Name',ph:'Agency Name'},
  agencyAddress:{label:'Agency Address',ph:'Agency Address'},
  authorised:{label:'Authorised Person',ph:'Authorised Person'},
  regNo:{label:'Registration Number',ph:'Registration Number'},
  contactNo:{label:'Contact Number',ph:'Contact Number'},
  expArea:{label:'Experience Area',kind:'sel',opts:DOC_EXP_AREAS},
  paymentTerms:{label:'Payment Terms',ph:'e.g. 30 days from invoice'},
  signingResp:{label:'Signing Responsible',ph:'Signing Responsible'},
  representedBy:{label:'Represented By',ph:'Represented By'},
  country:{label:'Country',kind:'sel',opts:['India','United Kingdom','Sweden','Netherlands','United Arab Emirates','Singapore']},
  role:{label:'Role',ph:'Role'},
  position:{label:'Position',ph:'Position'},
  designation:{label:'Designation',ph:'Designation'},
  services:{label:'Services',ph:'Services'},
  consultantProfile:{label:'Consultant Profile',ph:'Consultant Profile'},
  consultantAddress:{label:'Consultant Address',kind:'area',full:true,ph:'Consultant Address'},
  date:{label:'Date',kind:'date'},
  joinDate:{label:'Joining Date',kind:'date'},
  relieveDate:{label:'Relieving Date',kind:'date'},
  targetStart:{label:'Target Start Date',kind:'date'},
  startDate:{label:'Start Date',kind:'date'},
  endDate:{label:'End Date',kind:'date'},
  assignStart:{label:'Assignment Start',kind:'date'},
  assignEnd:{label:'Assignment End',kind:'date'},
  extUntil:{label:'Extension Until Date',kind:'date'},
  extStart:{label:'Extension Start Date',kind:'date'},
  extEnd:{label:'Extension End Date',kind:'date'},
  contractMonths:{label:'Contract Duration (months)',ph:'Months'},
  duration:{label:'Duration',ph:'Duration'},
  durationType:{label:'Duration Type',kind:'sel',opts:DOC_DUR_TYPES},
  projectDuration:{label:'Project Duration',ph:'Duration'},
  holidays:{label:'Holidays',ph:'Days per year'},
  workHours:{label:'Working Hours (weekly)',ph:'Hours'},
  workingWeek:{label:'Standard Working Week',ph:'e.g. 40 hours, Mon–Fri'},
  overtime:{label:'Overtime',ph:'e.g. 1.5x after 40 hours'},
  repliedQ:{label:'Replied Question',kind:'sel',opts:DOC_REPLIED},
  currency:{label:'Currency',kind:'sel',opts:DOC_CUR},
  projectCost:{label:'Project Cost',kind:'money'},
  rate:{label:'Rate',kind:'money'},
  grossM:{label:'Gross Salary per Month',kind:'money'},
  dedM:{label:'Deductions per Month',kind:'money'},
  netM:{label:'Net Pay per Month',kind:'calc'},
  grossY:{label:'Gross Salary per Year',kind:'calc'},
  dedY:{label:'Deductions per Year',kind:'calc'},
  netY:{label:'Net Pay per Year',kind:'calc'},
  netOnly:{label:'Net Pay per Month',kind:'money'},
  agency:{label:'Agency',kind:'area',full:true,ph:'Agency details'},
  notice:{label:'Notice of Termination',kind:'area',full:true,ph:'Notice of Termination'},
  jobDesc:{label:'Job Description',kind:'area',full:true,ph:'Job Description'},
  entity:{label:'Entity Name',kind:'sel',opts:FIN_ENTITIES},
  signature:{label:'Signature',kind:'sel',opts:DOC_SIGNERS},
  hrName:{label:'HR Name',kind:'sel',opts:DOC_SIGNERS}
};
/* Which fields sit in which section of the form. */
const DOC_PAY=['currency','projectCost','rate','grossM','dedM','netM','grossY','dedY','netY','netOnly'];
const DOC_SIGN=['entity','signature','hrName'];
/* The seventeen documents: their fields in the old form's order; opt = not required there. */
const DOC_TYPES=[
  {id:'legal',desc:"Engagement terms with a vendor for a client project.",cat:'Vendor Documents',name:'Legal Document',order:1,vendor:1,
    f:['title','vendorName','vendorId','demoId','clientName','clientLoc','joinDate','mobile','dealCat','projectDuration','durationType','currency','projectCost','entity','signature'],opt:['title','vendorName','mobile']},
  {id:'rtr',desc:"Right to Represent the vendor for one UK deal.",cat:'Vendor Documents',name:'RTR (UK Legal Document)',order:1,vendor:1,
    f:['title','vendorName','dealId','vendorId','dealCat','clientLoc','mobile','entity']},
  {id:'offer',desc:"Offer to a vendor with the salary breakdown.",cat:'Vendor Documents',name:'Offer Letter',order:1,vendor:1,
    f:['vendorId','demoId','orderId','date','joinDate','endClient','clientLoc','position','contractMonths','title','firstName','lastName','currency','grossM','dedM','netM','grossY','dedY','netY','entity','signature'],opt:['clientLoc']},
  {id:'empiricMsa',desc:"Empiric master service agreement with net pay.",cat:'Vendor Documents',name:'Empiric MSA',order:1,vendor:1,
    f:['title','vendorName','vendorId','demoId','orderId','role','clientLoc','date','targetStart','duration','durationType','currency','netOnly','entity','signature']},
  {id:'regularMsa',desc:"Master service agreement with the full salary breakdown.",cat:'Vendor Documents',name:'Regular MSA',order:1,vendor:1,
    f:['title','vendorName','vendorId','demoId','orderId','role','clientLoc','date','targetStart','duration','durationType','currency','grossM','dedM','netM','grossY','dedY','netY','entity','signature']},
  {id:'vea',desc:"Employment agreement with hours, profile and duties.",cat:'Vendor Documents',name:'Vendor Employment Agreement',order:1,vendor:1,
    f:['vendorId','demoId','orderId','title','firstName','lastName','startDate','endDate','workHours','consultantProfile','consultantAddress','jobDesc','currency','grossM','entity','signature']},
  {id:'experience',desc:"Confirms the vendor's role and dates of service.",cat:'Vendor Documents',name:'Vendor Experience Letter',vendor:1,
    f:['title','vendorName','designation','joinDate','relieveDate','entity','hrName']},
  {id:'relieving',desc:"Relieves the vendor from a date, dues settled.",cat:'Vendor Documents',name:'Vendor Relieving Letter',vendor:1,
    f:['empCode','title','vendorName','relieveDate','entity','hrName']},
  {id:'extension',desc:"Extends a vendor's engagement on an order.",cat:'Vendor Documents',name:'Vendor Extension Letter',order:1,vendor:1,
    f:['title','vendorName','vendorId','demoId','orderId','extUntil','extStart','extEnd','entity','signature']},
  {id:'margin',desc:"Rate, overtime and notice agreed with a client.",cat:'Sales Documents',name:'Margin Agreement Document',order:1,
    f:['clientName','clientAddress','title','nominated','services','assignStart','assignEnd','workingWeek','currency','rate','overtime','agency','notice']},
  {id:'agencySvc',desc:"Service agreement with a contractor agency.",cat:'ADT Documents',name:'Agency Service Agreement',order:1,vendor:1,
    f:['userId','demoId','title','contractorName','contractorAddress','contractorCity','regNo','contactNo','expArea','endClient','endClientAddress','entity','signature']},
  {id:'agencyNda',desc:"Non-disclosure agreement with an agency.",cat:'ADT Documents',name:'Agency NDA',
    f:['agencyName','agencyAddress','regNo','authorised','entity','signature']},
  {id:'endClient',desc:"Service agreement with the end client.",cat:'ADT Documents',name:'End Client Service Agreement',order:1,
    f:['userId','demoId','title','clientName','clientAddress','regNo','expArea','paymentTerms','signingResp','entity','signature']},
  {id:'assignSpec',desc:"Assignment details for a client.",cat:'ADT Documents',name:'Assignment Specification',order:1,
    f:['userId','demoId','title','clientName','clientAddress','regNo','representedBy','entity','signature']},
  {id:'coop',desc:"Cooperation agreement with a client.",cat:'ADT Documents',name:'Cooperation Agreement',order:1,
    f:['userId','demoId','title','clientName','clientAddress','regNo','signingResp','entity','signature']},
  {id:'laborWith',desc:"Labour agreement where a partner company is involved.",cat:'ADT Documents',name:'Labor Agreement With Partner',order:1,vendor:1,
    f:['userId','demoId','title','surname','userCompany','regNo','date','position','workHours','repliedQ','currency','grossM','jobDesc','entity','signature']},
  {id:'laborWithout',desc:"Labour agreement with no partner company.",cat:'ADT Documents',name:'Labor Agreement Without Partner',order:1,vendor:1,
    f:['userId','demoId','title','surname','userCompany','country','projectDuration','startDate','endDate','holidays','position','workHours','repliedQ','currency','grossM','jobDesc','entity','signature']}
];
/* The document picker: the category's documents as standard choice cards. */
function docTypeCards(d){
  const list=DOC_TYPES.filter(function(t){return t.cat.indexOf(d.cat)===0;});
  return '<div class="choice-grid cols-2 doc-cards">'+list.map(function(t){const on=d.type===t.name;
    return '<label class="choice-card'+(on?' selected':'')+'" onclick="docPickType(\''+t.id+'\')"><input type="radio" name="doc-type"'+(on?' checked':'')+'><div class="choice-radio"></div>'
      +'<div class="choice-body"><div class="choice-title">'+t.name+'</div><div class="choice-desc">'+t.desc+'</div></div></label>';}).join('')+'</div>';
}
function docPickType(id){
  finSync('doc');const d=FIN.doc.st.draft,t=docType(id);if(!d||!t)return;
  d.type=t.name;FIN.doc.onChange(d);renderADTPage();
}
function docType(id){return DOC_TYPES.find(function(t){return t.id===id;})||null;}
function docTypeByName(n){return DOC_TYPES.find(function(t){return t.name===n;})||null;}
function docHas(d,k){const t=docTypeByName(d.type);return !!t&&t.f.indexOf(k)>=0;}
function docReq(t,k){return t.f.indexOf(k)>=0&&(t.opt||[]).indexOf(k)<0&&DOC_F[k].kind!=='calc';}
/* Worked-out pay. */
function docNum(v){return parseFloat(v)||0;}
function docCalc(k,d){
  const g=docNum(d.grossM),x=docNum(d.dedM);
  const n={netM:g-x,grossY:g*12,dedY:x*12,netY:(g-x)*12}[k];
  return (d.currency&&d.currency!=='INR'?d.currency+' ':'₹')+(Math.round(n*100)/100).toLocaleString('en-IN');
}
function docVendors(){return (typeof vendorsData!=='undefined'?vendorsData:[]).filter(function(v){return v.status!=='Deleted';});}
function docVendorName(v){return v.first+' '+v.last;}
function docVendorBy(n){return docVendors().find(function(v){return docVendorName(v)===n;})||null;}
function docOrders(cur){return ordData.filter(function(o){return o.status!=='Deleted'&&(o.status!=='Cancelled'||ordLabel(o)===cur);}).map(ordLabel);}
function docOrderBy(l){return ordData.find(function(o){return ordLabel(o)===l;})||null;}
/* Fill what the order and the vendor already know, keeping anything typed. */
function docFill(d){
  const t=docTypeByName(d.type);if(!t)return;
  const set=function(k,v){if(t.f.indexOf(k)>=0&&(d[k]==null||d[k]==='')&&v!=null&&v!=='')d[k]=String(v);};
  const o=docOrderBy(d.order);
  if(o){
    const m=ordMonths(o.start,o.end),vendorDoc=t.cat==='Vendor Documents';
    set('orderId',o.keyStr);set('dealId',o.deal);
    set('clientName',o.client);set('endClient',o.client);set('userCompany',o.client);
    const bp=finBp(o.client);
    set('clientAddress',bp&&bp.address);set('endClientAddress',bp&&bp.address);set('regNo',bp&&bp.gstin);
    set('clientLoc',o.country);set('country',o.country);
    set('joinDate',o.start);set('startDate',o.start);set('endDate',o.end);set('targetStart',o.start);set('assignStart',o.start);set('assignEnd',o.end);
    set('date',finToday());
    set('contractMonths',m);set('duration',m);set('projectDuration',m);set('durationType','Months');
    set('role',o.skill);set('position',o.skill);set('services',o.skill);set('designation',o.skill);
    set('currency',vendorDoc?o.vCur:o.sCur);
    set('grossM',o.vRate==='Monthly'?o.vAmount:'');set('netOnly',o.vRate==='Monthly'?o.vAmount:'');
    set('rate',o.sAmount);set('projectCost',o.sAmount*Math.max(1,m));
    set('paymentTerms',o.sTerms+' from invoice');
    set('dealCat',o.orderCat==='EOR'?'EOR':'IT Staffing');
    set('workHours',o.roleType==='Part Time'?'20':'40');set('workingWeek',o.roleType==='Part Time'?'20 hours':'40 hours, Monday to Friday');
    set('entity',FIN_ENTITY);
  }
  const v=docVendorBy(d.vendor);
  if(v){
    set('vendorName',docVendorName(v));set('firstName',v.first);set('lastName',v.last);set('surname',v.last);
    set('vendorId',v.key);set('userId',v.key);set('empCode','VN-'+v.key);set('mobile',v.mobile);set('contactNo',v.mobile);
    set('contractorName',docVendorName(v));set('contractorCity',v.city);set('contractorAddress',[v.address,v.city,v.state].filter(Boolean).join(', '));
    set('consultantAddress',[v.address,v.city,v.state,v.zip].filter(Boolean).join(', '));set('consultantProfile',v.profile);
    set('designation',v.position);set('position',v.position);set('expArea',DOC_EXP_AREAS.indexOf(v.area)>=0?v.area:'');
  }
  set('signature',DOC_SIGNERS[0]);set('hrName',DOC_SIGNERS[0]);set('title','Mr');
}
/* The form: the picks first, then the type's own fields, by section. */
function docFieldDef(k){
  const f=DOC_F[k],kind=f.kind||'text';
  const o={k:k,label:f.label,kind:kind,full:f.full,ph:f.ph,hide:function(d){return !docHas(d,k);},req:function(d){const t=docTypeByName(d.type);return !!t&&docReq(t,k);}};
  if(kind==='sel'){o.opts=function(){return f.opts;};o.ph='Select Option';}
  if(kind==='calc')o.calc=function(d){return docCalc(k,d);};
  if(k==='orderId')o.note=function(d){return d.order?'':'Pick the order above to fill it.';};
  return o;
}
function docSection(label,keys){return {k:'sec_'+label,kind:'section',label:label,hide:function(d){return !keys.some(function(k){return docHas(d,k);});}};}
const DOC_DETAIL=Object.keys(DOC_F).filter(function(k){return DOC_PAY.indexOf(k)<0&&DOC_SIGN.indexOf(k)<0;});
const DOC_FORM=[
  {k:'s0',kind:'section',label:'Document',edit:false},
  {k:'cat',label:'Category',kind:'seg',req:true,edit:false,hide:function(){return !!docPageCat();},opts:function(){return ['Vendor','Sales','ADT'];}},
  {k:'type',label:'Document',kind:'custom',req:true,edit:false,full:true,html:function(d){return docTypeCards(d);},sync:function(){}},
  {k:'order',label:'Order',kind:'sel',hook:true,full:true,hide:function(d){const t=docTypeByName(d.type);return !t||!t.order;},
    opts:function(d){return docOrders(d.order);},ph:'Select Order',note:function(){return 'Fills the client, dates, role, pay and currency from the order.';}},
  {k:'vendor',label:'Vendor',kind:'sel',hook:true,full:true,hide:function(d){const t=docTypeByName(d.type);return !t||!t.vendor;},
    opts:function(){return docVendors().map(docVendorName);},ph:'Select Vendor',note:function(){return 'Fills the name, ids, contact and address from the vendor.';}},
  docSection('Details',DOC_DETAIL)
].concat(DOC_DETAIL.map(docFieldDef),[docSection('Pay',DOC_PAY)],DOC_PAY.map(docFieldDef),[docSection('Signing',DOC_SIGN)],DOC_SIGN.map(docFieldDef));
/* The form shows fields in the type's own order within each section. */
function docOrdered(){
  const t=docTypeByName((FIN.doc.st.draft||{}).type);if(!t)return;
  const rank=function(f){const i=t.f.indexOf(f.k);return i<0?999:i;};
  const head=DOC_FORM.slice(0,5);
  const sec=function(keys,label){return [DOC_FORM.find(function(f){return f.k==='sec_'+label;})].concat(DOC_FORM.filter(function(f){return keys.indexOf(f.k)>=0;}).sort(function(a,b){return rank(a)-rank(b);}));};
  FIN.doc.form=head.concat(sec(DOC_DETAIL,'Details'),sec(DOC_PAY,'Pay'),sec(DOC_SIGN,'Signing'));
}
function docParty(r){const f=r.f;return f.vendorName||[f.firstName,f.lastName].filter(Boolean).join(' ')||f.contractorName||f.surname&&((f.title?f.title+' ':'')+f.surname)||f.clientName||f.agencyName||'—';}
function docMissing(r){const t=docType(r.type);return t?t.f.filter(function(k){return docReq(t,k)&&!String(r.f[k]==null?'':r.f[k]).trim();}):[];}

/* ── Preview: the document as it reads ── */
function docV(r,k){const v=r.f[k];if(v==null||v==='')return '<span class="doc-gap">'+DOC_F[k].label+'</span>';
  const kind=DOC_F[k].kind;return kind==='date'?axDate(v):kind==='money'?docMoney(r,v):sbEsc(String(v));}
function docMoney(r,v){const c=r.f.currency;return (c&&c!=='INR'?c+' ':'₹')+(Math.round(docNum(v)*100)/100).toLocaleString('en-IN');}
function docPayTable(r){
  const rows=[['Gross Salary',docMoney(r,r.f.grossM),docMoney(r,docNum(r.f.grossM)*12)],['Deductions',docMoney(r,r.f.dedM),docMoney(r,docNum(r.f.dedM)*12)],
    ['Net Pay',docMoney(r,docNum(r.f.grossM)-docNum(r.f.dedM)),docMoney(r,(docNum(r.f.grossM)-docNum(r.f.dedM))*12)]];
  return '<table class="doc-pay"><thead><tr><th></th><th>Per Month</th><th>Per Year</th></tr></thead><tbody>'
    +rows.map(function(x){return '<tr><td>'+x[0]+'</td><td>'+x[1]+'</td><td>'+x[2]+'</td></tr>';}).join('')+'</tbody></table>';
}
function docBody(r){
  const v=function(k){return docV(r,k);},to=function(k){return (r.f.title?sbEsc(r.f.title)+' ':'')+v(k);},p=function(t){return '<p>'+t+'</p>';};
  switch(r.type){
    case 'legal':return p('This agreement records that '+to('vendorName')+' (Vendor Id '+v('vendorId')+', Demo Id '+v('demoId')+') will deliver services to '+v('clientName')+' at '+v('clientLoc')+', joining on '+v('joinDate')+'.')
      +p('The engagement falls under '+v('dealCat')+' for '+v('projectDuration')+' '+v('durationType').toLowerCase()+', at a project cost of '+v('projectCost')+'. Contact: '+v('mobile')+'.');
    case 'rtr':return p('Right to Represent. '+to('vendorName')+' (Vendor Id '+v('vendorId')+') authorises us to represent them for deal '+v('dealId')+' ('+v('dealCat')+') with the client at '+v('clientLoc')+'.')
      +p('This right applies to this deal only. Contact: '+v('mobile')+'.');
    case 'offer':return p('Dear '+to('firstName')+' '+v('lastName')+',')
      +p('We are pleased to offer you the position of '+v('position')+' for our client '+v('endClient')+(r.f.clientLoc?' at '+v('clientLoc'):'')+', joining on '+v('joinDate')+' for '+v('contractMonths')+' months (Order '+v('orderId')+', Vendor Id '+v('vendorId')+', Demo Id '+v('demoId')+').')
      +p('Your compensation is set out below.')+docPayTable(r);
    case 'empiricMsa':return p('Master Service Agreement between the Company and '+to('vendorName')+' (Vendor Id '+v('vendorId')+', Order '+v('orderId')+') dated '+v('date')+'.')
      +p('Role: '+v('role')+' at '+v('clientLoc')+', from '+v('targetStart')+' for '+v('duration')+' '+v('durationType').toLowerCase()+'. Net take-home pay: '+v('netOnly')+' per month.');
    case 'regularMsa':return p('Master Service Agreement between the Company and '+to('vendorName')+' (Vendor Id '+v('vendorId')+', Order '+v('orderId')+') dated '+v('date')+'.')
      +p('Role: '+v('role')+' at '+v('clientLoc')+', from '+v('targetStart')+' for '+v('duration')+' '+v('durationType').toLowerCase()+'.')+docPayTable(r);
    case 'vea':return p('Employment agreement with '+to('firstName')+' '+v('lastName')+' (Vendor Id '+v('vendorId')+', Order '+v('orderId')+'), from '+v('startDate')+' to '+v('endDate')+', '+v('workHours')+' hours a week as '+v('consultantProfile')+'.')
      +p('Address: '+v('consultantAddress'))+p('Duties: '+v('jobDesc'))+p('Gross pay: '+v('grossM')+' per month.');
    case 'experience':return p('To whom it may concern,')+p('This is to certify that '+to('vendorName')+' worked with us as '+v('designation')+' from '+v('joinDate')+' to '+v('relieveDate')+'. We wish them every success.');
    case 'relieving':return p('Dear '+to('vendorName')+' (Employee Code '+v('empCode')+'),')+p('You are relieved of your duties with effect from '+v('relieveDate')+'. All dues have been settled.');
    case 'extension':return p('Dear '+to('vendorName')+',')+p('Your engagement under Order '+v('orderId')+' (Vendor Id '+v('vendorId')+') is extended from '+v('extStart')+' to '+v('extEnd')+', valid until '+v('extUntil')+'. All other terms stay the same.');
    case 'margin':return p('Margin agreement with '+v('clientName')+', '+v('clientAddress')+'. Nominated individual: '+to('nominated')+'.')
      +p('Services: '+v('services')+', from '+v('assignStart')+' to '+v('assignEnd')+', standard working week '+v('workingWeek')+', at '+v('rate')+'. Overtime: '+v('overtime')+'.')
      +p('Agency: '+v('agency'))+p('Notice of termination: '+v('notice'));
    case 'agencySvc':return p('Agency service agreement with '+to('contractorName')+', '+v('contractorAddress')+', '+v('contractorCity')+' (Registration '+v('regNo')+', contact '+v('contactNo')+'; User Id '+v('userId')+').')
      +p('Services in '+v('expArea')+' for the end client '+v('endClient')+', '+v('endClientAddress')+'.');
    case 'agencyNda':return p('Non-disclosure agreement with '+v('agencyName')+', '+v('agencyAddress')+' (Registration '+v('regNo')+'), represented by '+v('authorised')+'.')
      +p('Each party keeps the other\'s confidential information private and uses it only for their work together.');
    case 'endClient':return p('Service agreement with '+to('clientName')+', '+v('clientAddress')+' (Registration '+v('regNo')+'; User Id '+v('userId')+').')
      +p('Services in '+v('expArea')+'. Payment terms: '+v('paymentTerms')+'. Signing responsible: '+v('signingResp')+'.');
    case 'assignSpec':return p('Assignment specification for '+to('clientName')+', '+v('clientAddress')+' (Registration '+v('regNo')+'), represented by '+v('representedBy')+'.');
    case 'coop':return p('Cooperation agreement with '+to('clientName')+', '+v('clientAddress')+' (Registration '+v('regNo')+'). Signing responsible: '+v('signingResp')+'.');
    case 'laborWith':case 'laborWithout':
      return p('Labour agreement with '+to('surname')+' of '+v('userCompany')+' (Registration '+v('regNo')+'; User Id '+v('userId')+')'+(r.type==='laborWith'?', dated '+v('date'):', working in '+v('country')+' from '+v('startDate')+' to '+v('endDate')+' ('+v('projectDuration')+' months, '+v('holidays')+' holidays)')+'.')
        +p('Position: '+v('position')+', '+v('workHours')+' hours a week, gross '+v('grossM')+' per month.')+p('Duties: '+v('jobDesc'));
  }
  return '';
}
function docPreviewHTML(r){
  const t=docType(r.type),f=r.f;
  return '<div class="doc-sheet"><div class="doc-head"><div class="doc-ent">'+sbEsc(f.entity||FIN_ENTITY)+'</div><div class="doc-date">'+axDate(f.date||String(r.createdAtIso||finToday()))+'</div></div>'
    +'<h3 class="doc-title">'+sbEsc(t?t.name:'')+'</h3>'+docBody(r)
    +'<div class="doc-sign"><div class="doc-sign-line"></div><div>'+sbEsc(f.signature||f.hrName||'')+'</div><div class="doc-sub">for '+sbEsc(f.entity||FIN_ENTITY)+'</div></div></div>';
}
function docDownload(id){
  const r=finRec('doc',id);if(!r)return;
  const w=window.open('','_blank');if(!w){showToast('Allow pop-ups to download','error');return;}
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>'+sbEsc(r.keyStr+' '+docType(r.type).name)+'</title><style>'
    +'body{font:14px/1.6 Georgia,serif;color:#111;max-width:720px;margin:40px auto;padding:0 24px}.doc-head{display:flex;justify-content:space-between;border-bottom:1px solid #ccc;padding-bottom:10px;margin-bottom:24px}'
    +'.doc-ent{font-weight:700}.doc-title{font-size:20px;margin:0 0 16px}.doc-gap{background:#fff3cd;padding:0 4px}.doc-pay{border-collapse:collapse;margin:12px 0}.doc-pay td,.doc-pay th{border:1px solid #ccc;padding:6px 12px;text-align:right}'
    +'.doc-pay td:first-child{text-align:left}.doc-sign{margin-top:48px}.doc-sign-line{width:200px;border-top:1px solid #111;margin-bottom:6px}.doc-sub{color:#666;font-size:12px}</style></head><body>'
    +docPreviewHTML(r)+'</body></html>');
  w.document.close();w.focus();w.print();
}

/* ── Save as Draft: keeps an incomplete document ── */
function docSaveDraft(){
  const c=FIN.doc,s=c.st;finSync('doc');
  const d=s.draft;
  if(!docTypeByName(d.type)){showToast('Pick the document type first','error');return;}
  const st=stampNow(),r=Object.assign({id:c.data.reduce(function(m,x){return Math.max(m,x.id);},0)+1,status:'Draft',createdBy:CURRENT_USER,createdAt:axStamp()},c.make(d,null));
  r.keyStr=c.keyOf(r);
  r.logs=[{date:st.date,time:st.time,user:CURRENT_USER,status:'Draft',action:'Saved as a draft.'}];
  c.data.unshift(r);lpLanded(c.page,r.id);
  s.modal=false;s.draft=null;s.statusF='';renderADTPage();
  const miss=docMissing(r).length;
  showToast('Draft saved','success',r.keyStr+(miss?' - '+miss+' field'+(miss===1?'':'s')+' still to fill.':' is complete; generate it from its Logs.'));
}

/* ── Seeds: made through the same fill, so they read like real ones ── */
const docData=[];
function docSeed(type,orderKey,vendorIdx,status,by,at,extra){
  const t=docType(type),o=orderKey?ordByKey(orderKey):null,v=vendorIdx!=null?docVendors()[vendorIdx]:null;
  const d={cat:t.cat.split(' ')[0],type:t.name,order:o?ordLabel(o):'',vendor:v?docVendorName(v):''};
  t.f.forEach(function(k){d[k]='';});
  Object.assign(d,extra||{});docFill(d);
  const f={};t.f.forEach(function(k){if(DOC_F[k].kind!=='calc')f[k]=d[k];});
  const r={id:docData.length+1,key:docData.length+1,type:type,orderKey:o?o.key:null,vendorKey:v?v.key:null,f:f,status:status,createdBy:by,createdAt:at};
  /* A draft's history starts as a draft, not as a generated document. */
  if(status==='Draft'){const p=String(at).split(' | ');r.logs=[{date:p[0],time:p[1],user:by,status:'Draft',action:'Saved as a draft.'}];}
  docData.push(r);
}
docSeed('offer',2057,0,'Signed','Tarak Swain','25 Jun 2026 | 11:00:00 AM',{demoId:'DM-4471',dedM:'1800',grossM:'260000',date:'2026-06-25'});
docSeed('rtr',2041,1,'Signed','Meera Iyer','15 Mar 2026 | 10:00:00 AM',{});
docSeed('vea',2041,1,'Generated','Meera Iyer','28 Mar 2026 | 03:00:00 PM',{demoId:'DM-4380',jobDesc:'SAP FICO configuration and month-end support for the client finance team.'});
docSeed('margin',2063,null,'Generated','Tarak Swain','20 Sep 2026 | 12:00:00 PM',{nominated:'Karthik Rao',overtime:'1.5x after 40 hours',agency:'Open Dhi Private Limited, Hyderabad',notice:'30 days written notice by either party.'});
docSeed('extension',2057,0,'Draft','Tarak Swain','28 Nov 2026 | 05:10:00 PM',{demoId:'DM-4471',extStart:'2027-01-01',extEnd:'2027-06-30'});
docSeed('endClient',2041,null,'Signed','Shaun Test1','22 Mar 2026 | 10:30:00 AM',{userId:'U-2041',demoId:'DM-4380',signingResp:'Ravi Menon'});
docSeed('agencyNda',null,null,'Generated','Syed Ayaz','2 Nov 2026 | 02:00:00 PM',{agencyName:'Orbit Logistics',agencyAddress:'Whitefield, Bengaluru',regNo:'29AACCO5521M1ZK',authorised:'Kiran Shetty',entity:FIN_ENTITY});
docSeed('experience',null,2,'Void','Pardeep Singh','5 Apr 2026 | 11:00:00 AM',{joinDate:'2024-04-01',relieveDate:'2026-03-31',entity:FIN_ENTITY});
docSeed('offer',2066,3,'Draft','Meera Iyer','26 Nov 2026 | 10:00:00 AM',{});
docSeed('laborWithout',2063,2,'Draft','Syed Ayaz','29 Nov 2026 | 04:45:00 PM',{userId:'U-2063',holidays:'25',jobDesc:'Store systems rollout support.'});
docData.reverse();

finReg({page:'ord-docs',pre:'doc',title:'Documents',noun:'Document',plural:'documents',data:docData,
  keyOf:function(r){return 'DOC-'+finPad(r.key);},
  pages:DOC_PAGES,
  /* A category page lists (and counts in its tiles) only that category. */
  listed:function(r){const c=docPageCat(),t=docType(r.type);return !c||(!!t&&t.cat===c);},
  enter:function(pg){const s=FIN.doc.st,cat=DOC_PAGES[pg]||'';if(s.scope!==cat){s.scope=cat;s.f.cat='';s.f.type='';s.sel=null;}},name:function(r){const t=docType(r.type);return t?t.name:'';},
  hay:function(r){const t=docType(r.type),o=r.orderKey?ordByKey(r.orderKey):null;return [t?t.name:'',t?t.cat:'',docParty(r),o?o.keyStr+' '+o.client:'',r.f.clientName,r.f.endClient,r.f.userCompany,r.f.agencyName,r.f.entity,r.f.signature].join(' ');},
  searchPh:'Search',
  start:'Generated',addTitle:'Add Document',addBtn:'Generate',addAlt:{label:'Save as Draft',call:'docSaveDraft()'},
  tiles:['Draft','Generated','Signed','Void'],
  moves:{'Draft':['Generated','Void'],'Generated':['Signed','Void'],'Signed':[],'Void':['Draft'],'Deleted':[]},
  labels:{'Generated':'Generate','Signed':'Mark Signed','Void':'Void','Draft':'Back to Draft'},
  path:{Generated:['Generated'],Signed:['Generated','Signed'],Void:['Generated','Void']},
  notes:function(r,st){return {Generated:'Document generated.',Signed:'Signed copy received.',Void:'Details were wrong; replaced by a new document.'}[st];},
  left:{'Draft':[{title:'Fill in and Generate',owner:'Operations'}],'Generated':[{title:'Get it signed',owner:'Operations'}]},
  /* A draft is generated only once every required field is filled. */
  blockMove:'Generated',
  blockers:function(r){const m=docMissing(r);return r.status==='Draft'&&m.length?[m.length+' required field'+(m.length===1?'':'s')+' ('+m.slice(0,3).map(function(k){return DOC_F[k].label;}).join(', ')+(m.length>3?'…':'')+')']:[];},
  canEdit:function(r){return r.status==='Draft';},
  lockNote:function(r){return r.status==='Signed'?'Signed - kept as it was signed.':r.status==='Void'?'Void - move it back to Draft from Logs to reuse it.':'Generated - void it from Logs and make a new one to change it.';},
  logSub:function(r){const m=docMissing(r);return r.status==='Draft'&&m.length?'Fill in the '+m.length+' missing field'+(m.length===1?'':'s')+' from Edit, then generate it.':'Move this document along and say why.';},
  filters:[
    {id:'cat',ph:'All Categories',hide:function(){return !!docPageCat();},opts:function(){return DOC_CATS;},get:function(r){const t=docType(r.type);return t?t.cat:'';}},
    {id:'type',ph:'All Documents',opts:function(){const c=docPageCat()||FIN.doc.st.f.cat;return DOC_TYPES.filter(function(t){return !c||t.cat===c;}).map(function(t){return t.name;});},get:function(r){const t=docType(r.type);return t?t.name:'';}},
    {id:'ent',ph:'All Entities',opts:function(){return FIN_ENTITIES;},get:function(r){return r.f.entity||'';}}
  ],
  cols:[
    {h:'Document',td:function(r){const t=docType(r.type),m=r.status==='Draft'?docMissing(r).length:0;
      return finMain(t?t.name:'',r.keyStr+' · '+(t?t.cat.replace(' Documents',''):'')+(m?' · '+m+' field'+(m===1?'':'s')+' to fill':''),true);}},
    {h:'For',td:function(r){return '<div class="lp-c-plain ax-c-trunc">'+sbEsc(docParty(r))+'</div>';}},
    {h:'Order',td:function(r){const o=r.orderKey?ordByKey(r.orderKey):null;return o?finPlain(o.keyStr,sbEsc(o.client)):'<div class="lp-c-plain is-none">—</div>';}},
    {h:'Signatory',td:function(r){return finPlain(sbEsc(r.f.signature||r.f.hrName||'—'),sbEsc(r.f.entity||''));}},
    {h:'Created',td:function(r){return finPlain(String(r.createdAt).split(' | ')[0],sbEsc(r.createdBy));}}
  ],
  hero:function(r){const t=docType(r.type);return {icon:FIN_ICO.doc,meta:[r.keyStr,t?t.cat:'',sbEsc(docParty(r))]};},
  detail:function(r){
    const t=docType(r.type),o=r.orderKey?ordByKey(r.orderKey):null,v=r.vendorKey?docVendors().find(function(x){return x.key===r.vendorKey;}):null;
    return axField(EC_ICO.tag,'Document',sbEsc(t.name)+' <span class="ax-sub">'+t.cat+'</span>')
      +axField(ORD_ICO,'Order',o?finLink('ord',o)+' <span class="ax-sub">'+sbEsc(o.client)+'</span>':'—')
      +axField(AX_ICO.fUser,'Vendor',v?sbEsc(docVendorName(v))+' <span class="ax-sub">'+v.key+'</span>':'—')
      +t.f.map(function(k){const def=DOC_F[k];
        const val=def.kind==='calc'?docCalc(k,r.f):r.f[k]==null||r.f[k]===''?'':def.kind==='date'?axDate(r.f[k]):def.kind==='money'?docMoney(r,r.f[k]):sbEsc(String(r.f[k]));
        return axField(def.kind==='date'?AX_ICO.fCal:def.kind==='money'||def.kind==='calc'?AX_ICO.fCash:AX_ICO.fHash,def.label,val||(docReq(t,k)?'<span class="doc-miss">Missing</span>':'—'),def.kind==='area');
      }).join('');
  },
  tabs:[{id:'preview',label:'Preview',html:function(r){
    return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Preview</span><button class="btn-outline" onclick="docDownload('+r.id+')">Download</button></div>'
      +(r.status==='Draft'&&docMissing(r).length?'<div class="fin-lock">Highlighted parts are still to be filled in.</div>':'')+docPreviewHTML(r);
  }}],
  form:DOC_FORM,
  onChange:function(d){
    const t=docTypeByName(d.type);
    if(t&&t.cat.indexOf(d.cat)!==0)d.type='';
    docFill(d);docOrdered();
  },
  check:function(d){
    const t=docTypeByName(d.type);if(!t)return ['Pick a document first'];
    if(docHas(d,'mobile')&&d.mobile&&!/^[+0-9 ()-]{7,}$/.test(d.mobile))return ['Mobile is not a valid number',d.mobile];
    const pairs=[['startDate','endDate'],['assignStart','assignEnd'],['extStart','extEnd'],['joinDate','relieveDate']];
    for(let i=0;i<pairs.length;i++){const a=d[pairs[i][0]],b=d[pairs[i][1]];if(docHas(d,pairs[i][0])&&a&&b&&b<a)return [DOC_F[pairs[i][1]].label+' is before '+DOC_F[pairs[i][0]].label];}
    if(docHas(d,'dedM')&&docNum(d.dedM)>docNum(d.grossM))return ['Deductions are more than the gross salary'];
    return null;
  },
  blank:function(f){const cat=(docPageCat()||f.cat||'Vendor Documents').split(' ')[0];const d={cat:cat,type:f.type||'',order:'',vendor:''};Object.keys(DOC_F).forEach(function(k){d[k]='';});return d;},
  draftOf:function(r){const t=docType(r.type),o=r.orderKey?ordByKey(r.orderKey):null,v=r.vendorKey?docVendors().find(function(x){return x.key===r.vendorKey;}):null;
    const d={cat:t.cat.split(' ')[0],type:t.name,order:o?ordLabel(o):'',vendor:v?docVendorName(v):''};
    Object.keys(DOC_F).forEach(function(k){d[k]=r.f[k]==null?'':String(r.f[k]);});
    setTimeout(docOrdered,0);return d;},
  make:function(d,self){
    const t=docTypeByName(d.type),o=docOrderBy(d.order),v=docVendorBy(d.vendor),f={};
    t.f.forEach(function(k){if(DOC_F[k].kind!=='calc')f[k]=d[k];});
    return {key:self?self.key:docData.reduce(function(m,x){return Math.max(m,x.key);},0)+1,type:t.id,orderKey:o?o.key:null,vendorKey:v?v.key:null,f:f};
  },
  addSub:'Pick the document, then the order and vendor it is for - their details fill the form. Save as Draft keeps it unfinished; Generate needs every required field.'
});
/* + New Document from an order's Documents tab: the order is already picked. */
function docNewForOrder(orderId){
  const o=ordRec(orderId);if(!o)return;
  finStartAdd('doc');FIN.doc.st.draft.order=ordLabel(o);renderADTPage();
}
/* Edit opens with the type's field order too. */
(function(){const st=finStartEdit;window.finStartEdit=function(p){st(p);if(p==='doc'){docOrdered();renderADTPage();}};
  const sa=finStartAdd;window.finStartAdd=function(p){sa(p);if(p==='doc'){docOrdered();renderADTPage();}};})();
Object.assign(SB_STATUS_TONE,{draft:'wait',generated:'ok',signed:'ok','void':'idle'});
