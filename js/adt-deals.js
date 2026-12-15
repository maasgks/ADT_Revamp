/* ══ ADT DEALS ════════════════════════════════════════════════════════════════
   The old "Switch Payroll (ADT Process)" menu - Add Deal + All Deal (Adt
   Deal) - as CRM > ADT Deals, on the finance engine (js/finance.js).

   An ADT deal is one job requirement from a client under the Switch Payroll
   service: it is assigned to a team and admin, published to vendors, vendors
   are put forward against it (old Admin Vendor + Approved Vendors), and it
   runs through intake, simulation, proposal and contract.

   - The client and contact come from CRM > Clients (old Company Name search);
     contact no., email, designation, branch and industry follow from them.
     Assign Team opens once client, contact and industry are known - the
     old form's first rule.
   - Tiles group the 15 old statuses into New, Intake, Proposal, Contract and
     Rejected; Deal Status is a filter. Stages move from Logs, one step at a
     time, and the intake sheet, proposal and signed contract must be
     attached before the deal moves past them.
   - Old header buttons: Assign = the Assign tab; Pending = the Unassigned
     filter; Recruiter = the Added From filter.
   - Vendor PDF / Client PDF print the job spec: the vendor copy leaves out
     the company price and confidential info.
   - Putting a vendor forward also adds the deal to that vendor's Deals tab.
   - Contract Approved offers Create Order, like CRM Deals.

   NOT KNOWN from the old screens: what Deal Keys, Referral and Key Lead
   Priority hold, and the exact order of the old statuses. */

const ADT_STAGES=['Draft','Submitted','Skill Approved','Key Lead','PA Team Assigned','Intake Sheet Shared','Intake Sheet Received','Intake Sheet Review',
  'Simulation Template','Proposal Sent','Proposal Approved','Advance Payment','Contract Approval','Contract Approved','Document Created'];
/* Advance Payment (FR-07.3): the log after Proposal Approved - Yes / No + comment; Yes raises the request (js/advance-payment.js). */
const ADT_MAIN={'Draft':'New','Submitted':'New','Skill Approved':'New','Key Lead':'New','PA Team Assigned':'Intake','Intake Sheet Shared':'Intake','Intake Sheet Received':'Intake',
  'Intake Sheet Review':'Intake','Simulation Template':'Intake','Proposal Sent':'Proposal','Proposal Approved':'Proposal','Advance Payment':'Proposal','Contract Approval':'Contract','Contract Change Request':'Contract',
  'Contract Approved':'Contract','Document Created':'Contract','Skill Unapproved':'Rejected'};
/* What must be attached before the deal reaches the stage. */
const ADT_GATES={'Intake Sheet Received':'Intake Sheet','Proposal Sent':'Proposal','Contract Approved':'Signed Contract'};
const ADT_ATT_TYPES=['Intake Sheet','Simulation','Proposal','Signed Contract','Job Specification','Other'];
const ADT_ADMINS=['Tarak Swain','Meera Iyer','Pritam Rai','Shrinivas Racha','Syed Ayaz','Pardeep Singh'];
const ADT_FROM=['Admin','Agency','Recruiter'];
const ADT_RATES=['Monthly','Weekly','Daily','Hourly'];
const ADT_DUR_UNITS=['Months','Years','To be taken'];
const ADT_VSTATUS=['Submitted','Shortlisted','Approved','Rejected'];
function adtMain(r){return ADT_MAIN[r.status]||r.status;}
function adtNext(r){if(r.status==='Contract Change Request')return 'Contract Approval';const i=ADT_STAGES.indexOf(r.status);return i>=0&&i<ADT_STAGES.length-1?ADT_STAGES[i+1]:'';}
function adtHas(r,t){return r.files.some(function(f){return f.type===t;});}
function adtClient(r){return typeof cliRec==='function'?cliRec(r.clientId):null;}
function adtContact(r){const c=adtClient(r);return c?c.contacts.find(function(p){return p.name===r.contact;})||null:null;}
function adtDur(r){return r.durUnit==='To be taken'?'To be taken':r.durN+' '+r.durUnit.toLowerCase();}
function adtByKey(k){return adtData.find(function(d){return String(d.key)===String(k)&&d.status!=='Deleted';})||null;}
function adtSeed(id,key,clientId,contact,title,skill,status,o){
  return Object.assign({id:id,key:key,clientId:clientId,contact:contact,process:'ADT Sales Process',svcGroup:'Switch Payroll',source:'Direct',url:'',skill:skill,price:90000,currency:'INR',rate:'Monthly',
    team:'',admin:'',lg:'',positions:'1',from:'Admin',allowances:'',start:'2026-11-01',jobType:'Contract',durN:'12',durUnit:'Months',lang:'English',title:title,location:'Hyderabad, India',
    platform:'N/A',workType:'On-site',tagline:'',confidential:'',req:'',longDesc:'',tags:'',publish:false,vendors:[],files:[],calls:[],orderKey:null,status:status,
    createdBy:'Tarak Swain',createdAt:'29 Oct 2026 | 12:42:53 PM',assignedAt:''},o||{});
}
function adtF(name,type,at){return {name:name,type:type,by:'Tarak Swain',at:at||'2 Nov 2026 | 11:00:00 AM'};}
const adtData=[
  adtSeed(8,94176,9,'Gopal Krishan Sharma','Sr. Developer','Acid Base Physiology And Interpretation','Submitted',{from:'Agency',price:90000,durN:'349',longDesc:'teted'}),
  adtSeed(7,94175,9,'Gopal Krishan Sharma','Sr. Developer','Php','Submitted',{from:'Agency',price:75000}),
  adtSeed(6,94171,5,'Test Data','Software Engineer','A.I. (Artificial Intelligence)','Skill Approved',{price:180000,from:'Recruiter',createdAt:'26 Oct 2026 | 10:00:00 AM'}),
  adtSeed(5,94170,5,'Test Data','Python Developer','Python','Key Lead',{team:'Maas',admin:'Pritam Rai',lg:'Meera Iyer',assignedAt:'25 Oct 2026',price:120000,publish:true,positions:'2',
    vendors:[{key:8691540,status:'Submitted',by:'Pritam Rai',at:'26 Oct 2026 | 11:00:00 AM'}]}),
  adtSeed(4,94169,6,'Sanjay Rao','Automation Test Engineer','Automation Testing','Intake Sheet Review',{team:'Sales India',admin:'Meera Iyer',lg:'Tarak Swain',assignedAt:'20 Oct 2026',price:95000,publish:true,
    files:[adtF('Rapido_Intake.xlsx','Intake Sheet','22 Oct 2026 | 10:00:00 AM')],vendors:[{key:8691540,status:'Shortlisted',by:'Meera Iyer',at:'23 Oct 2026 | 11:00:00 AM'}]}),
  adtSeed(3,94160,4,'Neha Kapoor','Store Systems Lead','Python','Proposal Sent',{team:'Sales India',admin:'Meera Iyer',lg:'Syed Ayaz',assignedAt:'10 Oct 2026',price:210000,publish:true,
    files:[adtF('Helios_Intake.xlsx','Intake Sheet','12 Oct 2026 | 10:00:00 AM'),adtF('Helios_Simulation.pdf','Simulation','15 Oct 2026 | 10:00:00 AM'),adtF('Helios_Proposal.pdf','Proposal','18 Oct 2026 | 10:00:00 AM')]}),
  adtSeed(2,94150,2,'Arjun Mehta','SAP FICO Consultant','Php','Contract Approved',{team:'Maas',admin:'Tarak Swain',lg:'Pritam Rai',assignedAt:'1 Sep 2026',price:300000,publish:true,
    files:[adtF('Acme_Intake.xlsx','Intake Sheet'),adtF('Acme_Proposal.pdf','Proposal'),adtF('Acme_Contract_Signed.pdf','Signed Contract')],
    vendors:[{key:8691540,status:'Approved',by:'Tarak Swain',at:'5 Sep 2026 | 11:00:00 AM'}]}),
  adtSeed(1,94130,1,'','Payroll Analyst','Php','Skill Unapproved',{from:'Recruiter',price:40000,createdBy:'Syed Ayaz',createdAt:'2 Aug 2026 | 10:00:00 AM'})
];
/* Putting a vendor forward shows on the vendor's own Deals tab. */
function adtVendor(key){return (typeof vendorsData!=='undefined'?vendorsData:[]).find(function(v){return v.key===key;})||null;}
function adtVendorName(v){return v?v.first+' '+v.last:'';}
function adtSyncVendor(r,e){
  const v=adtVendor(e.key);if(!v)return;v.deals=v.deals||[];
  let x=v.deals.find(function(d){return String(d.id)===String(r.key);});
  if(!x){x={id:r.key,from:'Admin',by:e.by,at:e.at};v.deals.unshift(x);}
  x.status=r.status;x.vstatus=e.status==='Approved'?'Approved':e.status==='Rejected'?'Rejected':'Pending';
}
adtData.forEach(function(r){r.vendors.forEach(function(e){adtSyncVendor(r,e);});});
function adtOpen(k){FIN.adt.st.inline=FIN.adt.st.inline===k?'':k;renderADTPage();}
function adtSaveAssign(id){
  const r=finRec('adt',id),team=getCSValue('adt-a-team'),admin=getCSValue('adt-a-admin'),lg=getCSValue('adt-a-lg'),pos=(document.getElementById('adt-a-pos')||{}).value||'';
  if(!team||!admin){showToast('Team and admin are required','error');return;}
  if(!(parseInt(pos,10)>=1)){showToast('Positions must be 1 or more','error');return;}
  Object.assign(r,{team:team,admin:admin,lg:lg,positions:String(parseInt(pos,10)),assignedAt:r.assignedAt||stampNow().date});
  finSeedLogs('adt',r);crmLog(r,r.status,'Assigned to '+team+' / '+admin+(lg?', lead generator '+lg:'')+'.');
  renderADTPage();showToast('Deal assigned','success',r.keyStr+' → '+team+' / '+admin+'.');
}
function adtTogglePublish(id){
  const r=finRec('adt',id);if(!r)return;
  if(!r.publish&&!r.team){showToast('Assign the deal first','error','A deal is published once a team owns it.');return;}
  r.publish=!r.publish;finSeedLogs('adt',r);crmLog(r,r.status,r.publish?'Published to vendors.':'Unpublished.');renderADTPage();
}
function adtAddVendor(id){
  const r=finRec('adt',id),name=getCSValue('adt-v-new'),v=(typeof vendorsData!=='undefined'?vendorsData:[]).find(function(x){return adtVendorName(x)===name;});
  if(!v){showToast('Pick a vendor','error');return;}
  if(r.vendors.some(function(e){return e.key===v.key;})){showToast(name+' is already on this deal','info');return;}
  const st=stampNow(),e={key:v.key,status:'Submitted',by:CURRENT_USER,at:st.date+' | '+st.time};
  r.vendors.unshift(e);adtSyncVendor(r,e);finSeedLogs('adt',r);crmLog(r,r.status,name+' put forward.');
  FIN.adt.st.inline='';renderADTPage();showToast('Vendor put forward','success',name+' on '+r.keyStr+'.');
}
function adtVendorMove(id,key,to){
  const r=finRec('adt',id),e=r&&r.vendors.find(function(x){return x.key===key;});if(!e)return;
  e.status=to;adtSyncVendor(r,e);finSeedLogs('adt',r);crmLog(r,r.status,adtVendorName(adtVendor(key))+' '+to.toLowerCase()+'.');renderADTPage();
}
function adtAddFile(id){
  const r=finRec('adt',id),type=getCSValue('adt-f-type'),inp=document.getElementById('adt-f-file'),f=inp&&inp.files&&inp.files[0];
  if(!type||!f){showToast('Pick the type and a file','error');return;}
  r.files.unshift({name:f.name,type:type,by:CURRENT_USER,at:axStamp()});finSeedLogs('adt',r);crmLog(r,r.status,'Attachment: '+type+' ('+f.name+').');
  FIN.adt.st.inline='';renderADTPage();showToast('Attachment added','success',type+' on '+r.keyStr+'.');
}
function adtSaveCall(id){
  const r=finRec('adt',id),out=getCSValue('adt-c-out'),note=((document.getElementById('adt-c-note')||{}).value||'').trim();
  if(!out||!note){showToast('Outcome and note are required','error');return;}
  const st=stampNow();r.calls.unshift({date:st.date,time:st.time,by:CURRENT_USER,who:r.contact||'—',outcome:out,note:note});
  FIN.adt.st.inline='';renderADTPage();showToast('Call logged','success',out+'.');
}
/* Vendor PDF / Client PDF: the job spec, printed. The vendor copy has no price and no confidential info. */
function adtPdf(id,forClient){
  const r=finRec('adt',id);if(!r)return;const c=adtClient(r);
  const w=window.open('','_blank');if(!w){showToast('Allow pop-ups to download','error');return;}
  const row=function(k,v){return v?'<tr><th>'+k+'</th><td>'+sbEsc(String(v))+'</td></tr>':'';};
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>'+r.keyStr+' '+sbEsc(r.title)+'</title><style>body{font:14px/1.6 Georgia,serif;color:#111;max-width:720px;margin:40px auto;padding:0 24px}'
    +'h1{font-size:20px;margin:0 0 4px}.sub{color:#666;margin-bottom:20px}table{border-collapse:collapse;width:100%;margin-bottom:18px}th,td{border:1px solid #ddd;padding:6px 10px;text-align:left;vertical-align:top}th{width:34%;background:#f7f7f7}</style></head><body>'
    +'<h1>'+sbEsc(r.title)+'</h1><div class="sub">Deal '+r.keyStr+' · '+(forClient?'Client copy':'Vendor copy')+'</div><table>'
    +row('Skill',r.skill)+row('Job Type',r.jobType)+row('Work Type',r.workType)+row('Location',r.location)+row('Start',axDate(r.start))+row('Duration',adtDur(r))+row('Language',r.lang)
    +row('Positions',r.positions)+row('Allowances',r.allowances)+(forClient?row('Client',c?c.company:'')+row('Company Price',r.currency+' '+r.price+' '+r.rate.toLowerCase()):'')+'</table>'
    +(r.tagline?'<p><b>'+sbEsc(r.tagline)+'</b></p>':'')+'<h3>Requirements</h3><p>'+sbEsc(r.req||'—')+'</p>'+(r.longDesc?'<h3>Description</h3><p>'+sbEsc(r.longDesc)+'</p>':'')
    +(forClient&&r.confidential?'<h3>Notes</h3><p>'+sbEsc(r.confidential)+'</p>':'')+'</body></html>');
  w.document.close();w.focus();w.print();
}
function adtCreateOrder(id){
  const r=finRec('adt',id),c=r&&adtClient(r);if(!r||!c)return;
  if(c.status!=='Active'){showToast('Activate the client first','error',c.company+' is '+c.status+'.');return;}
  cliEnsureBp(c);navigatePage('ord-orders');finStartAdd('ord');const o=FIN.ord.st.draft;
  const end=cdParse(r.start);if(end&&r.durUnit!=='To be taken'){end.setMonth(end.getMonth()+(parseFloat(r.durN)||1)*(r.durUnit==='Years'?12:1));end.setDate(end.getDate()-1);}
  Object.assign(o,{deal:String(r.key),dealType:'New Business',client:c.company,concern:r.contact,skill:r.skill,svcGroup:'Sub Contracting',orderCat:'EOR',start:r.start,
    end:end&&r.durUnit!=='To be taken'?cdISO(end):'',sRate:ORD_RATE_TYPES.indexOf(r.rate)>=0?r.rate:'Monthly',sAmount:String(r.price),sCur:r.currency,roleType:'Full Time',salesType:'New'});
  FIN.ord.st.adtId=r.id;renderADTPage();
  showToast('Order started from '+r.keyStr,'info','Client, skill, dates and the company price are filled in; add the vendor side.');
}
const ADT_ICO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/></svg>';
function adtHide(d){return !d.client||!d.contact;}
finReg({page:'crm-adt',pre:'adt',title:'ADT Deals',noun:'ADT Deal',plural:'deals',data:adtData,
  keyOf:function(r){return String(r.key);},name:function(r){return r.title;},
  hay:function(r){const c=adtClient(r);return [r.title,r.skill,r.team,r.admin,r.lg,r.location,r.tags,c?c.company+' '+c.email:'',r.contact].join(' ');},
  searchPh:'Search deals',
  /* Three quick tiles: everything before the contract is In Progress (New, Intake and Proposal are
     still in the Deal Statuses filter and on each deal's hero). */
  start:'Draft',tiles:['In Progress','Contract','Rejected'],tileOf:function(r){const m=adtMain(r);return m==='Contract'||m==='Rejected'?m:'In Progress';},
  moves:{'Draft':['Submitted'],'Submitted':['Skill Approved','Skill Unapproved'],'Skill Unapproved':['Submitted'],'Skill Approved':['Key Lead'],'Key Lead':['PA Team Assigned'],
    'PA Team Assigned':['Intake Sheet Shared'],'Intake Sheet Shared':['Intake Sheet Received'],'Intake Sheet Received':['Intake Sheet Review'],'Intake Sheet Review':['Simulation Template'],
    'Simulation Template':['Proposal Sent'],'Proposal Sent':['Proposal Approved'],'Proposal Approved':['Advance Payment'],'Advance Payment':['Contract Approval'],'Contract Approval':['Contract Approved','Contract Change Request'],
    'Contract Change Request':['Contract Approval'],'Contract Approved':['Document Created'],'Document Created':[],'Deleted':[]},
  labels:{'Skill Unapproved':'Unapprove Skill','Skill Approved':'Approve Skill','Contract Change Request':'Request Contract Change'},
  path:{Submitted:['Submitted'],'Skill Approved':['Submitted','Skill Approved'],'Key Lead':['Submitted','Skill Approved','Key Lead'],
    'Intake Sheet Review':['Submitted','Skill Approved','Key Lead','PA Team Assigned','Intake Sheet Shared','Intake Sheet Received','Intake Sheet Review'],
    'Proposal Sent':['Submitted','Skill Approved','Key Lead','PA Team Assigned','Intake Sheet Shared','Intake Sheet Received','Intake Sheet Review','Simulation Template','Proposal Sent'],
    'Contract Approved':['Submitted','Skill Approved','Key Lead','PA Team Assigned','Intake Sheet Shared','Intake Sheet Received','Intake Sheet Review','Simulation Template','Proposal Sent','Proposal Approved','Advance Payment','Contract Approval','Contract Approved'],
    'Skill Unapproved':['Submitted','Skill Unapproved']},
  notes:function(r,st){return {Submitted:'Deal submitted.','Skill Approved':'Skill checked against the catalogue.','Skill Unapproved':'Skill not offered.','Key Lead':'Marked a key lead.',
    'PA Team Assigned':'PA team assigned.','Intake Sheet Shared':'Intake sheet sent to the client.','Intake Sheet Received':'Intake sheet back from the client.','Intake Sheet Review':'Reviewing the intake sheet.',
    'Simulation Template':'Cost simulation prepared.','Proposal Sent':'Proposal sent.','Proposal Approved':'Client approved the proposal.','Advance Payment':'Advance Payment: No - not required for this deal.','Contract Approval':'Contract sent for approval.',
    'Contract Approved':'Contract signed.','Document Created':'Onboarding documents created.'}[st];},
  left:{'Draft':[{title:'Submit',owner:'Sales Team'}],'Submitted':[{title:'Approve or unapprove the skill',owner:'Delivery'}],'Skill Approved':[{title:'Key Lead',owner:'Sales Team'}],
    'Key Lead':[{title:'Assign the PA team',owner:'Delivery'}],'Contract Approved':[{title:'Create the order, then documents',owner:'Operations'}]},
  /* Gates: PA Team Assigned needs a team; the intake sheet, proposal and signed contract must be attached first. */
  blockMove:function(r){return adtNext(r);},
  blockers:function(r){const n=adtNext(r);if(n==='PA Team Assigned'&&!r.team)return ['an assigned team'];const t=ADT_GATES[n];return t&&!adtHas(r,t)?[t]:[];},
  blockMsg:function(r,b){return adtNext(r)+' is available once '+(b[0]==='an assigned team'?'the deal has an assigned team (Assign tab)':b[0]+' is attached (Attachments tab)')+'.';},
  canEdit:function(r){return ['Draft','Submitted','Skill Unapproved','Skill Approved','Key Lead'].indexOf(r.status)>=0;},
  lockNote:function(r){return (r.status==='Contract Approved'||r.status==='Document Created')&&!r.orderKey?'Contract approved - <a class="rb-link" onclick="adtCreateOrder('+r.id+')">Create Order</a> to start invoicing and planning.':'In '+adtMain(r).toLowerCase()+' - the requirement is fixed now; note changes in Logs.';},
  logSub:function(){return 'Move this deal one stage on and say why.';},
  filters:[
    {id:'stage',ph:'All Deal Statuses',opts:function(){return ADT_STAGES.concat(['Contract Change Request','Skill Unapproved']);},get:function(r){return r.status;}},
    {id:'from',ph:'All Sources',opts:function(){return ADT_FROM;},get:function(r){return r.from;}},
    {id:'asg',ph:'All Assignments',opts:function(){return ['Assigned','Unassigned'];},get:function(r){return r.team?'Assigned':'Unassigned';}}
  ],
  cols:[
    {h:'Deal',td:function(r){return finMain(r.title,r.keyStr+' · '+sbEsc(r.skill),true);}},
    {h:'Client',td:function(r){const c=adtClient(r);return '<div class="lp-c-plain ax-c-trunc">'+(c?sbEsc(c.company):'—')+'</div><div class="lp-c-sub ax-c-trunc">'+sbEsc(c?c.email:'')+'</div>';}},
    {h:'Assigned',td:function(r){return r.team?finPlain(r.team,sbEsc(r.admin)+(r.lg?' · LG '+sbEsc(r.lg):'')):'<div class="lp-c-plain is-none">Unassigned</div>';}},
    {h:'Price',num:true,td:function(r){return finPlain(ordMoney(r.price,r.currency),r.rate);}},
    {h:'Positions',td:function(r){return finPlain(r.positions,r.publish?'Published':'Not published');}}
  ],
  hero:function(r){return {icon:ADT_ICO,meta:[r.keyStr,adtMain(r)+' · '+r.status,sbEsc(r.skill)]};},
  detail:function(r){const c=adtClient(r),p=adtContact(r),o=r.orderKey?ordByKey(r.orderKey):null;
    return axField(EC_ICO.tag,'Added From',r.from)
      +axField(SK_ICO.layers,'Sales Order Type',r.process+' <span class="ax-sub">'+r.svcGroup+'</span>')
      +axField(EC_ICO.tag,'Job Source',r.source+(r.url?' <span class="ax-sub">'+sbEsc(crmDomain(r.url))+'</span>':''))
      +axField(SK_ICO.layers,'Skill Name',sbEsc(r.skill))
      +axField(AX_ICO.fCash,'Company Price',ordMoney(r.price,r.currency)+' <span class="ax-sub">'+r.rate.toLowerCase()+'</span>')
      +axField(CRM_ICO,'Company',c?'<a class="rb-link" onclick="finGo(\'cli\','+c.id+')">'+sbEsc(c.company)+'</a> <span class="ax-sub">'+sbEsc(c.industry)+'</span>':'')
      +axField(AX_ICO.fUser,'Concern Person',p?sbEsc(p.name)+' <span class="ax-sub">'+sbEsc(p.title||'')+'</span>':sbEsc(r.contact)||'—')
      +axField(LBP_ICO.phone,'Contact No. / Email',p?sbEsc(p.code+' '+p.mobile)+' <span class="ax-sub">'+sbEsc(p.email)+'</span>':'—')
      +axField(AX_ICO.fUser,'Assigned',r.team?sbEsc(r.team)+' <span class="ax-sub">'+sbEsc(r.admin)+(r.assignedAt?' · '+sbEsc(r.assignedAt):'')+'</span>':'Not yet <span class="ax-sub"><a class="rb-link" onclick="finNav(\'adt\',\'assign\')">Assign</a></span>')
      +axField(EC_ICO.tag,'Published',r.publish?'Yes':'No')
      +axField(AX_ICO.fCal,'Project Start / Duration',axDate(r.start)+' <span class="ax-sub">'+adtDur(r)+'</span>')
      +axField(EC_ICO.tag,'Job Type',r.jobType+' <span class="ax-sub">'+r.workType+' · '+r.platform+'</span>')
      +axField(AX_ICO.fPin,'Job Location',sbEsc(r.location))
      +axField(EC_ICO.tag,'Language',r.lang)
      +axField(EC_ICO.tag,'Allowances',sbEsc(r.allowances))
      +axField(EC_ICO.tag,'Hash Tags',sbEsc(r.tags))
      +axField(ORD_ICO,'Order',o?finLink('ord',o):(r.status==='Contract Approved'||r.status==='Document Created')?'<a class="rb-link" onclick="adtCreateOrder('+r.id+')">Create Order</a>':'Once the contract is approved');},
  tabs:[
    {id:'desc',label:'Deal Details',html:function(r){
      const b=function(t,v,conf){return '<div class="lp-sb-view-header fin-gap"><span class="lp-sb-section-title">'+t+'</span>'+(conf?'<span class="ax-count">Confidential</span>':'')+'</div><div class="deal-text">'+(v?sbEsc(v).replace(/\n/g,'<br>'):'<span class="ax-sub">Not written yet.</span>')+'</div>';};
      return b('Job Tag Line',r.tagline)+b('Job Requirements',r.req)+b('Job Long Description',r.longDesc)+b('Confidential Info',r.confidential,true);
    }},
    {id:'assign',label:'Assign',html:function(r){
      return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Assign Admin / Team</span>'
        +'<button class="btn-outline" onclick="adtTogglePublish('+r.id+')">'+(r.publish?'Unpublish':'Publish')+'</button></div>'
        +'<div class="fin-kid-form"><div class="ep-form-grid">'
        +cliGrp('Assign Team',axCS('adt-a-team',CRM_TEAMS,r.team,'Select Team'),true)+cliGrp('Assigned To (Admin)',axCS('adt-a-admin',ADT_ADMINS,r.admin,'Select Admin'),true)
        +cliGrp('Lead Generator (LG)',axCS('adt-a-lg',ADT_ADMINS,r.lg,'Select LG'))+cliGrp('Priority / Positions','<input class="ep-form-input" id="adt-a-pos" type="number" min="1" value="'+attrSafe(r.positions)+'">',true)
        +'</div><div class="fin-kid-btns"><button class="btn-primary" onclick="adtSaveAssign('+r.id+')">Save</button></div></div>';
    }},
    {id:'vendors',label:'Vendors',html:function(r){
      const s=FIN.adt.st,open=s.inline==='vendor',names=(typeof vendorsData!=='undefined'?vendorsData:[]).filter(function(v){return v.status==='Active'&&!r.vendors.some(function(e){return e.key===v.key;});}).map(adtVendorName);
      const form=open?'<div class="fin-kid-form"><div class="ep-form-grid">'+cliGrp('Vendor',axCS('adt-v-new',names,'','Select Vendor'),true,true)
        +'</div><div class="fin-kid-btns"><button class="btn-outline" onclick="adtOpen(\'\')">Cancel</button><button class="btn-primary" onclick="adtAddVendor('+r.id+')">Put Forward</button></div></div>':'';
      const appr=r.vendors.filter(function(e){return e.status==='Approved';}).length;
      return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Vendors Put Forward</span>'+(open||!r.publish?'<span class="ax-count">'+r.vendors.length+(appr?' · '+appr+' approved':'')+'</span>':'<button class="btn-outline" onclick="adtOpen(\'vendor\')">'+AX_ICO.plus+'Put Forward</button>')+'</div>'
        +(r.publish?'':'<div class="fin-lock">Publish the deal (Assign tab) to put vendors forward.</div>')+form
        +finTable(['Vendor','Status','By','When',''],r.vendors.map(function(e){const v=adtVendor(e.key);
          const btns=ADT_VSTATUS.filter(function(x){return x!==e.status&&x!=='Submitted';}).map(function(x){return '<button class="btn-outline btn-sm" onclick="adtVendorMove('+r.id+','+e.key+',\''+x+'\')">'+(x==='Shortlisted'?'Shortlist':x==='Approved'?'Approve':'Reject')+'</button>';}).join(' ');
          return [v?sbEsc(adtVendorName(v))+'<div class="lp-c-sub">'+v.key+' · '+sbEsc(v.position)+'</div>':String(e.key),axBadge(statusTone(e.status==='Shortlisted'?'pending':e.status),e.status),sbEsc(e.by),String(e.at).split(' | ')[0],btns];}),
          'No vendor put forward yet.');
    }},
    {id:'client',label:'End Client',html:function(r){const c=adtClient(r),p=adtContact(r);
      if(!c)return '<div class="lp-wf-empty">No client on this deal.</div>';
      return '<div class="lp-sb-detail-grid">'+axField(CRM_ICO,'Company','<a class="rb-link" onclick="finGo(\'cli\','+c.id+')">'+sbEsc(c.company)+'</a> <span class="ax-sub">'+c.keyStr+'</span>')
        +axField(AX_ICO.fMail,'Company Email',sbEsc(c.email))+axField(EC_ICO.tag,'Industry',c.industry)+axField(AX_ICO.fPin,'Address',sbEsc(c.address))
        +axField(AX_ICO.fUser,'Concern Person',p?sbEsc(p.name):'—')+axField(LBP_ICO.phone,'Contact No.',p?sbEsc(p.code+' '+p.mobile):'—')
        +axField(AX_ICO.fMail,'Email Id',p?sbEsc(p.email):'—')+axField(EC_ICO.tag,'Designation / Branch',p?sbEsc([p.title,p.branch].filter(Boolean).join(' · ')):'—')
        +axField(AX_ICO.fHash,'LinkedIn',p?sbEsc(p.linkedin):'—')+axField(AX_ICO.fPin,'Location',p?sbEsc(p.location):'—')+'</div>';
    }},
    {id:'files',label:'Attachments',html:function(r){
      const s=FIN.adt.st,open=s.inline==='file',gate=ADT_GATES[adtNext(r)];
      const form=open?'<div class="fin-kid-form"><div class="ep-form-grid">'+cliGrp('Attachment Type',axCS('adt-f-type',ADT_ATT_TYPES,gate&&!adtHas(r,gate)?gate:'','Select Type'),true)
        +cliGrp('File','<input class="ep-form-input fin-file" id="adt-f-file" type="file">',true)+'</div><div class="fin-kid-btns"><button class="btn-outline" onclick="adtOpen(\'\')">Cancel</button><button class="btn-primary" onclick="adtAddFile('+r.id+')">Save</button></div></div>':'';
      const req=Object.keys(ADT_GATES).map(function(st){const t=ADT_GATES[st];return [t,'Before '+st,adtHas(r,t)?axBadge('ok','Attached'):axBadge(statusTone('pending'),'Missing')];});
      return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Stage Paperwork</span><span class="fin-acts-row"><button class="btn-outline" onclick="adtPdf('+r.id+',false)">Vendor PDF</button><button class="btn-outline" onclick="adtPdf('+r.id+',true)">Client PDF</button></span></div>'
        +finTable(['Document','Needed','State'],req,'')
        +'<div class="lp-sb-view-header fin-gap"><span class="lp-sb-section-title">Attachments</span>'+(open?'<span class="ax-count">'+r.files.length+'</span>':'<button class="btn-outline" onclick="adtOpen(\'file\')">'+AX_ICO.plus+'Add Attachment</button>')+'</div>'
        +form+finTable(['Name','Type','Uploaded By','Time'],r.files.map(function(f){return [sbEsc(f.name),f.type,sbEsc(f.by),String(f.at).replace(' | ',' ')];}),'No attachments yet.');
    }},
    {id:'calls',label:'Calls',html:function(r){
      const s=FIN.adt.st,open=s.inline==='call';
      const form=open?'<div class="fin-kid-form"><div class="ep-form-grid">'+cliGrp('Outcome',axCS('adt-c-out',CLI_OUTCOMES,'','Select Outcome'),true)
        +cliGrp('Note','<textarea class="ep-form-input ax-notes" id="adt-c-note" placeholder="What was discussed"></textarea>',true,true)
        +'</div><div class="fin-kid-btns"><button class="btn-outline" onclick="adtOpen(\'\')">Cancel</button><button class="btn-primary" onclick="adtSaveCall('+r.id+')">Save</button></div></div>':'';
      return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Calls</span>'+(open?'<span class="ax-count">'+r.calls.length+'</span>':'<button class="btn-outline" onclick="adtOpen(\'call\')">'+AX_ICO.plus+'Log Call</button>')+'</div>'
        +form+finTable(['When','Contact','Outcome','Note','By'],r.calls.map(function(c){return [c.date+' '+c.time,sbEsc(c.who),c.outcome,sbEsc(c.note),sbEsc(c.by)];}),'No calls logged yet.');
    }}
  ],
  form:[
    {k:'s0',kind:'section',label:'Deal'},
    {k:'svc',label:'Sales Order Type · Service Group',kind:'calc',full:true,calc:function(){return 'ADT Sales Process <span class="ax-sub">Switch Payroll</span>';}},
    {k:'source',label:'Job Source',kind:'sel',req:true,opts:function(){return DEAL_SOURCES;}},
    {k:'url',label:'Job URL',kind:'text',ph:'Job URL'},
    {k:'skill',label:'Skill Name',kind:'sel',req:true,opts:function(d){return ordSkills(d.skill);},ph:'Select Skill'},
    {k:'price',label:'Company Price',kind:'money',req:true},
    {k:'currency',label:'Currency',kind:'sel',req:true,opts:function(){return ['INR','USD','GBP','EUR','SEK','AED'];}},
    {k:'rate',label:'Rate',kind:'sel',req:true,opts:function(){return ADT_RATES;}},
    {k:'s1',kind:'section',label:'Company and Contact'},
    {k:'client',label:'Company Name',kind:'sel',req:true,hook:true,opts:function(d){return cliData.filter(function(c){return c.status!=='Inactive'&&c.status!=='Deleted'||c.company===d.client;}).map(function(c){return c.company;});},ph:'Search Company',
      note:function(){return 'From CRM › Clients - add a new company there first.';}},
    {k:'contact',label:'Concern Person Name',kind:'sel',req:true,hook:true,opts:function(d){const c=cliByName(d.client);return c?c.contacts.filter(function(p){return p.status==='Active';}).map(function(p){return p.name;}):[];},ph:'Select Contact',
      note:function(d){const c=cliByName(d.client);return c&&!c.contacts.length?'This company has no contact person - add one from its Contacts tab.':'';}},
    {k:'contactInfo',label:'Contact No. · Email · Designation · Branch',kind:'calc',full:true,hide:function(d){return !d.contact;},calc:function(d){const c=cliByName(d.client),p=c&&c.contacts.find(function(x){return x.name===d.contact;});
      return p?sbEsc([p.code+' '+p.mobile,p.email,p.title,p.branch].filter(Boolean).join(' · ')):'';}},
    {k:'industry',label:'Industry',kind:'calc',calc:function(d){const c=cliByName(d.client);return c?c.industry:'<span class="ax-sub">From the company</span>';}},
    {k:'team',label:'Assign Team',kind:'sel',req:true,show:function(d){return !adtHide(d);},hint:function(){return 'Pick the company and contact first';},opts:function(){return CRM_TEAMS;}},
    {k:'allowances',label:'Allowances',kind:'text',full:true,ph:'Accommodation + Flights + Visa Sponsorship',note:function(){return 'Join several with +.';}},
    {k:'s2',kind:'section',label:'Project'},
    {k:'start',label:'Project Start Date',kind:'date',req:true},
    {k:'jobType',label:'Job Type',kind:'sel',req:true,opts:function(){return DEAL_JOB_TYPES;}},
    {k:'durN',label:'Project Duration',kind:'text',show:function(d){return d.durUnit!=='To be taken';},hint:function(){return 'To be taken';},ph:'e.g. 12'},
    {k:'durUnit',label:'Duration In',kind:'seg',req:true,opts:function(){return ADT_DUR_UNITS;}},
    {k:'lang',label:'Language',kind:'sel',req:true,opts:function(){return DEAL_LANGS;}},
    {k:'title',label:'Job Title',kind:'text',req:true,ph:'Type Job Title'},
    {k:'location',label:'Job Location',kind:'text',req:true,ph:'Type Job Location'},
    {k:'platform',label:'Job Platform',kind:'sel',req:true,opts:function(){return DEAL_PLATFORMS;}},
    {k:'workType',label:'Work Type',kind:'sel',opts:function(){return DEAL_WORK_TYPES;}},
    {k:'positions',label:'Priority / Positions',kind:'text',req:true,ph:'1'},
    {k:'s3',kind:'section',label:'Description'},
    {k:'tagline',label:'Job Tag Line',kind:'area',full:true,ph:'Type Job Tag Line'},
    {k:'req',label:'Job Requirements',kind:'area',req:true,full:true,ph:'Job Requirements'},
    {k:'longDesc',label:'Job Long Description',kind:'area',full:true,ph:'Job Long Description'},
    {k:'confidential',label:'Confidential Info (optional)',kind:'area',full:true,ph:'Type Confidential Text'},
    {k:'tags',label:'Hash Tags',kind:'text',full:true,ph:'Keywords from the job requirements, e.g. Php C++',note:function(){return 'Separate tags with spaces; leave out #.';}}
  ],
  onChange:function(d){const c=cliByName(d.client);if(d.contact&&(!c||!c.contacts.some(function(p){return p.name===d.contact;})))d.contact='';
    if(c&&!d.contact){const p=cliPrimary(c);if(p&&p.status==='Active')d.contact=p.name;}if(adtHide(d))d.team='';},
  check:function(d){
    if(!(parseFloat(d.price)>0))return ['Company Price must be more than zero'];
    if(d.durUnit!=='To be taken'&&!(parseFloat(d.durN)>0))return ['Project Duration must be more than zero','Or pick To be taken.'];
    if(!(parseInt(d.positions,10)>=1))return ['Priority / Positions must be 1 or more'];
    if(/#/.test(d.tags))return ['Leave the # out of Hash Tags','Separate tags with spaces.'];
    if(d.url&&!/^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+/i.test(d.url))return ['Job URL is not valid',d.url];
    return null;
  },
  blank:function(){return {source:'',url:'',skill:'',price:'',currency:'INR',rate:'Monthly',client:'',contact:'',team:'',allowances:'',start:'',jobType:'Contract',durN:'',durUnit:'Months',
    lang:'English',title:'',location:'',platform:'N/A',workType:'',positions:'1',tagline:'',req:'',longDesc:'',confidential:'',tags:''};},
  draftOf:function(r){const c=adtClient(r),o={client:c?c.company:''};Object.keys(FIN.adt.blank()).forEach(function(k){if(k!=='client')o[k]=r[k]==null?'':String(r[k]);});return o;},
  make:function(d,self){const c=cliByName(d.client),o={clientId:c?c.id:null};
    Object.keys(FIN.adt.blank()).forEach(function(k){if(k!=='client')o[k]=d[k];});
    o.price=parseFloat(d.price)||0;o.tags=String(d.tags||'').trim();
    if(!self){o.key=adtData.reduce(function(m,x){return Math.max(m,x.key);},0)+1;o.process='ADT Sales Process';o.svcGroup='Switch Payroll';o.from='Admin';o.admin='';o.lg='';o.publish=false;
      o.vendors=[];o.files=[];o.calls=[];o.orderKey=null;o.assignedAt=o.team?stampNow().date:'';}
    return o;},
  addSub:'A job requirement from a client under Switch Payroll. It starts as a Draft; submit it from Logs. The company and contact come from CRM › Clients.'
});
/* An order made from an ADT deal links back to it. */
(function(){const c=FIN.ord,mk=c.make;c.make=function(d,self){const o=mk(d,self),s=c.st;
  if(!self&&s.adtId){const r=finRec('adt',s.adtId);if(r){r.orderKey=o.key;finSeedLogs('adt',r);crmLog(r,r.status,'Order ORD-'+o.key+' created.');}s.adtId=null;}return o;};})();
Object.assign(SB_STATUS_TONE,{draft:'wait',submitted:'wait','skill-approved':'ok','skill-unapproved':'bad','key-lead':'wait','pa-team-assigned':'wait','intake-sheet-shared':'wait',
  'intake-sheet-received':'wait','intake-sheet-review':'wait','simulation-template':'wait','proposal-sent':'wait','proposal-approved':'ok','advance-payment':'ok','contract-approval':'wait','contract-change-request':'wait',
  'contract-approved':'ok','document-created':'ok','new':'wait',intake:'wait',rejected:'bad',shortlisted:'wait'});
(function(){const cancel=finCancelAdd;window.finCancelAdd=function(p){if(p==='ord')FIN.ord.st.adtId=null;cancel(p);};})();
