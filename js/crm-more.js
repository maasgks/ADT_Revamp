/* ══ CRM: VRM DEALS AND DEAL QUESTIONS ════════════════════════════════════════
   The old "VRM Process" (Add VRM Process + VRM Process List = All Other Deal)
   and "Deal Question" (Add + All Deal Question), on the finance engine.

     VRM Deals       deals for the other service lines - Classes, Sub
                     Contracting, Training - usually delivered through a
                     vendor or trainer. Their own short pipeline (New, WIP,
                     Call Done, Pending, Key Lead, Contract, Backlog) with a
                     sub status (old Sub Status, e.g. Vendor Final Approval).
     Deal Questions  the question bank: Input, Textarea, Radio, Checkbox or
                     Dropdown, a position, a process type and a sales process
                     (blank = every process). Radio / Checkbox / Dropdown need
                     their answer options (old Child Details). Edits show field
                     by field in History (as the old History tab did).

   THE BANK IS USED. Every deal panel - CRM Deals, ADT Deals, VRM Deals -
   gets a Questions tab: the active questions for that deal's sales process,
   in position order, answered and saved on the deal. Marking a question
   Inactive takes it off new answers; answers already given stay.

   NOT KNOWN from the old screens: the Add VRM Process form, the old Deal
   Question form beyond its listing and Details tab. */

/* ══ DEAL QUESTIONS ═════════════════════════════════════════════════════════ */
const QN_TYPES=['Input','Textarea','Radio','Checkbox','Dropdown'];
const QN_PROC_TYPES=['Agency','Direct'];
const QN_SALES=['ADT Sales Process','OpenDhi Sales Process','NF Agency Sales Process','USA Sales Process','VRM Process'];
function qnNeedsOpts(t){return t==='Radio'||t==='Checkbox'||t==='Dropdown';}
function qnSeed(id,key,type,name,pos,sales,status,by,at,o){
  return Object.assign({id:id,key:key,type:type,name:name,position:pos,procType:'Agency',sales:sales||'',desc:'',options:[],status:status,createdBy:by,createdAt:at},o||{});
}
const qnData=[
  qnSeed(10,77,'Input','Expected joining date?',39,'','Active','Pritam Rai','13 Mar 2026 | 05:29:24 PM',{desc:'usa sales process tets'}),
  qnSeed(9,76,'Checkbox','Which locations can the candidate work from?',38,'','Active','Pritam Rai','13 Mar 2026 | 05:28:27 PM',{options:['Hyderabad','Bengaluru','Remote']}),
  qnSeed(8,75,'Textarea','Describe the client\'s current payroll setup',37,'ADT Sales Process','Active','Pardeep Singh','21 Jul 2023 | 06:01:10 PM'),
  qnSeed(7,74,'Radio','Is the role client-facing?',36,'','Active','Pardeep Singh','21 Jul 2023 | 06:00:36 PM',{options:['Yes','No']}),
  qnSeed(6,73,'Textarea','Notes for the USA desk',35,'USA Sales Process','Active','Pardeep Singh','13 Jul 2023 | 10:54:42 AM'),
  qnSeed(5,72,'Radio','Do you have visa?',34,'','Active','Pritam Rai','26 May 2023 | 05:35:51 PM',{options:['Yes','No','In process']}),
  qnSeed(4,71,'Input','Are you married?',33,'USA Sales Process','Active','Pardeep Singh','22 May 2023 | 11:47:11 AM'),
  qnSeed(3,70,'Input','What do you do at work on a daily basis?',32,'USA Sales Process','Active','Pardeep Singh','22 May 2023 | 11:28:30 AM'),
  qnSeed(2,69,'Input','Test',31,'USA Sales Process','Inactive','Pardeep Singh','12 May 2023 | 01:23:34 PM'),
  qnSeed(1,68,'Dropdown','Batch mode preferred?',30,'VRM Process','Active','Pramod Panjiray','20 Feb 2023 | 07:50:28 PM',{options:['Online','On-site','Hybrid']})
];
function qnFor(sales){return qnData.filter(function(q){return q.status==='Active'&&(!q.sales||q.sales===sales);}).sort(function(a,b){return a.position-b.position;});}
finReg({page:'crm-questions',pre:'dq',title:'Deal Questions',noun:'Deal Question',plural:'questions',data:qnData,
  keyOf:function(r){return String(r.key);},name:function(r){return r.name;},
  hay:function(r){return [r.name,r.type,r.sales,r.desc].concat(r.options).join(' ');},
  searchPh:'Search',
  start:'Active',tiles:['Active','Inactive'],
  moves:{'Active':['Inactive'],'Inactive':['Active'],'Deleted':[]},
  labels:{'Active':'Activate','Inactive':'Mark Inactive'},
  path:{Inactive:['Inactive']},
  notes:function(r,st){return {Inactive:'No longer asked.',Active:'Asked again.'}[st];},
  logSub:function(r){return r.status==='Active'?'Inactive questions stop being asked on deals; answers already given stay. Say why.':'Ask this question on deals again, and say why.';},
  order:function(list){return list.slice().sort(function(a,b){return b.position-a.position;});},
  filters:[
    {id:'type',ph:'All Types',opts:function(){return QN_TYPES;},get:function(r){return r.type;}},
    {id:'sales',ph:'All Processes',opts:function(){return ['Every process'].concat(QN_SALES);},get:function(r){return r.sales||'Every process';}}
  ],
  cols:[
    {h:'Question',td:function(r){return finMain(r.name,r.keyStr+' · '+r.type,true);}},
    {h:'Position',num:true,td:function(r){return finPlain(String(r.position));}},
    {h:'Sales Process',td:function(r){return finPlain(r.sales||'Every process',r.procType);}},
    {h:'Options',td:function(r){return qnNeedsOpts(r.type)?'<div class="lp-c-plain ax-c-trunc">'+sbEsc(r.options.join(' · '))+'</div>':'<div class="lp-c-plain is-none">Free text</div>';}},
    {h:'Created',td:function(r){return finPlain(String(r.createdAt).split(' | ')[0],sbEsc(r.createdBy));}}
  ],
  hero:function(r){return {icon:EC_ICO.tag,meta:[r.keyStr,r.type,'Position '+r.position]};},
  detail:function(r){
    return axField(EC_ICO.tag,'Question Type',r.type)
      +axField(SK_ICO.layers,'Process Type',r.procType)
      +axField(SK_ICO.layers,'Sales Process Name',r.sales||'Every process')
      +axField(AX_ICO.fHash,'Question Position',String(r.position))
      +axField(FIN_ICO.note,'Question Name',sbEsc(r.name),true)
      +axField(FIN_ICO.note,'Description',sbEsc(r.desc),true);
  },
  tabs:[{id:'child',label:'Child Details',html:function(r){
    return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Answer Options</span><span class="ax-count">'+r.options.length+'</span></div>'
      +(qnNeedsOpts(r.type)?finTable(['Position','Option'],r.options.map(function(o,i){return [String(i+1),sbEsc(o)];}),'No options yet - add them from Edit.')
        :'<div class="lp-wf-empty">'+r.type+' questions take a free answer, so they have no options.</div>');
  }}],
  form:[
    {k:'type',label:'Question Type',kind:'sel',req:true,hook:true,opts:function(){return QN_TYPES;}},
    {k:'position',label:'Question Position',kind:'text',req:true,ph:'e.g. 40',note:function(){return 'Questions are asked in this order.';}},
    {k:'procType',label:'Process Type',kind:'seg',req:true,opts:function(){return QN_PROC_TYPES;}},
    {k:'sales',label:'Sales Process Name',kind:'sel',opts:function(){return QN_SALES;},ph:'Every process',note:function(){return 'Leave empty to ask it on every process.';}},
    {k:'name',label:'Question Name',kind:'text',req:true,full:true,ph:'Question Name'},
    {k:'desc',label:'Description',kind:'area',full:true,ph:'What the answer is used for'},
    {k:'opts',label:'Options (one per line)',kind:'area',full:true,req:function(d){return qnNeedsOpts(d.type);},show:function(d){return qnNeedsOpts(d.type);},hint:function(){return 'Only for Radio, Checkbox and Dropdown';},ph:'Yes\nNo'}
  ],
  check:function(d,self){
    const p=parseInt(d.position,10);if(!(p>=1))return ['Question Position must be a whole number from 1'];
    const twin=qnData.find(function(q){return q!==self&&q.status!=='Deleted'&&q.position===p;});if(twin)return ['Position '+p+' is taken',twin.keyStr+' · '+twin.name];
    if(qnNeedsOpts(d.type)){const o=String(d.opts).split('\n').map(function(x){return x.trim();}).filter(Boolean);
      if(o.length<2)return ['Add at least two options',d.type+' questions need choices.'];
      if(o.length!==o.filter(function(x,i){return o.indexOf(x)===i;}).length)return ['Options repeat'];}
    return null;
  },
  blank:function(){return {type:'',position:String(qnData.reduce(function(m,q){return Math.max(m,q.position);},0)+1),procType:'Agency',sales:'',name:'',desc:'',opts:''};},
  draftOf:function(r){return {type:r.type,position:String(r.position),procType:r.procType,sales:r.sales,name:r.name,desc:r.desc,opts:r.options.join('\n')};},
  make:function(d,self){return {key:self?self.key:qnData.reduce(function(m,q){return Math.max(m,q.key);},0)+1,type:d.type,position:parseInt(d.position,10),procType:d.procType,sales:d.sales,
    name:d.name,desc:d.desc,options:qnNeedsOpts(d.type)?String(d.opts).split('\n').map(function(x){return x.trim();}).filter(Boolean):[]};},
  addSub:'A question asked on deals of one sales process (or every process). Radio, Checkbox and Dropdown questions need their answer options.'
});

/* ── The Questions tab on every deal ── */
function qnField(pre,q,v){
  const id=pre+'-q-'+q.key;
  if(q.type==='Textarea')return '<textarea class="ep-form-input ax-notes" id="'+id+'">'+sbEsc(v||'')+'</textarea>';
  if(q.type==='Dropdown')return axCS(id,q.options,v||'','Select');
  if(q.type==='Radio')return '<div class="qn-choices">'+q.options.map(function(o,i){return '<label class="qn-opt"><input type="radio" name="'+id+'" value="'+attrSafe(o)+'"'+(v===o?' checked':'')+'> '+sbEsc(o)+'</label>';}).join('')+'</div>';
  if(q.type==='Checkbox'){const set=Array.isArray(v)?v:[];return '<div class="qn-choices">'+q.options.map(function(o){return '<label class="qn-opt"><input type="checkbox" name="'+id+'" value="'+attrSafe(o)+'"'+(set.indexOf(o)>=0?' checked':'')+'> '+sbEsc(o)+'</label>';}).join('')+'</div>';}
  return '<input class="ep-form-input" id="'+id+'" value="'+attrSafe(v||'')+'">';
}
function qnRead(pre,q){
  const id=pre+'-q-'+q.key;
  if(q.type==='Dropdown')return getCSValue(id)||'';
  if(q.type==='Radio'){const el=document.querySelector('input[name="'+id+'"]:checked');return el?el.value:'';}
  if(q.type==='Checkbox')return Array.prototype.map.call(document.querySelectorAll('input[name="'+id+'"]:checked'),function(e){return e.value;});
  const el=document.getElementById(id);return el?el.value.trim():'';
}
function qnTab(pre,salesOf){return {id:'questions',label:'Questions',html:function(r){
  const qs=qnFor(salesOf(r)),a=r.answers||{},done=qs.filter(function(q){const v=a[q.key];return Array.isArray(v)?v.length:!!v;}).length;
  if(!qs.length)return '<div class="lp-wf-empty">No active question for '+sbEsc(salesOf(r))+'. Add them in CRM › Deal Questions.</div>';
  return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Questions</span><span class="ax-count">'+done+' of '+qs.length+' answered</span></div>'
    +'<div class="qn-list">'+qs.map(function(q){return '<div class="ep-form-group"><label class="ep-form-label">'+q.position+'. '+sbEsc(q.name)+'</label>'+qnField(pre,q,a[q.key])
      +(q.desc?'<div class="fin-note">'+sbEsc(q.desc)+'</div>':'')+'</div>';}).join('')+'</div>'
    +'<div class="fin-kid-btns"><button class="btn-primary" onclick="qnSave(\''+pre+'\','+r.id+')">Save Answers</button></div>';
}};}
function qnSave(pre,id){
  const c=FIN[pre],r=finRec(pre,id);if(!r)return;
  const qs=qnFor(c.qnSales(r));r.answers=r.answers||{};let n=0;
  qs.forEach(function(q){const v=qnRead(pre,q),old=JSON.stringify(r.answers[q.key]||'');r.answers[q.key]=v;if(JSON.stringify(v||'')!==old)n++;});
  finSeedLogs(pre,r);if(n&&typeof crmLog==='function')crmLog(r,r.status,n+' question answer'+(n===1?'':'s')+' saved.');
  renderADTPage();showToast(n?'Answers saved':'Nothing changed','success',n?n+' answer'+(n===1?'':'s')+' on '+r.keyStr+'.':'');
}

/* ══ VRM DEALS ══════════════════════════════════════════════════════════════ */
const VRM_PROCESSES=['Classes','Sub Contracting','Training'];
const VRM_SVC=['Sub Contracting','Training','Classes'];
const VRM_MODES=['Online','On-site','Hybrid'];
const VRM_SUBS=['Vendor Shortlisted','Vendor Final Approval','Awaiting Client','Awaiting Vendor'];
const VRM_MAIN={'New':'New','WIP':'In Progress','Call Done':'In Progress','Key Lead':'In Progress','Pending':'Pending','Contract':'Contract','Backlog':'Backlog'};
function vrmSeed(id,key,process,skill,status,o){
  return Object.assign({id:id,key:key,process:process,svcGroup:'Sub Contracting',skill:skill,vendorKey:null,clientId:null,admin:'',assignedAt:'',mode:'Online',start:'',fee:0,currency:'INR',
    sub:'',desc:'',answers:{},status:status,createdBy:'',createdAt:'14 Sep 2022 | 10:00:00 AM'},o||{});
}
const vrmData=[
  vrmSeed(10,93430,'Classes','Php','Backlog',{createdAt:'14 Sep 2022 | 10:00:00 AM'}),
  vrmSeed(9,93429,'Classes','Php','Pending',{createdAt:'14 Sep 2022 | 09:00:00 AM'}),
  vrmSeed(8,93387,'Classes','Php','Backlog',{createdAt:'30 Jun 2022 | 10:00:00 AM'}),
  vrmSeed(7,75470,'Classes','French Online Training','Pending',{createdBy:'Smita G',createdAt:'9 Jul 2020 | 10:00:00 AM',fee:12000}),
  vrmSeed(6,74846,'Classes','German Online Training','Contract',{vendorKey:8691540,admin:'Meera Iyer',assignedAt:'28 Jun 2020',fee:18000,createdAt:'27 Jun 2020 | 10:00:00 AM'}),
  vrmSeed(5,74845,'Classes','German Online Training','Contract',{vendorKey:8691540,admin:'Meera Iyer',assignedAt:'28 Jun 2020',fee:18000,createdAt:'27 Jun 2020 | 09:00:00 AM'}),
  vrmSeed(4,71375,'Classes','German Online Training','Pending',{createdAt:'26 May 2020 | 10:00:00 AM'}),
  vrmSeed(3,69847,'Classes','French Online Training','Key Lead',{createdBy:'Sidharth Chandra',sub:'Vendor Final Approval',admin:'Tarak Swain',assignedAt:'28 Apr 2020',createdAt:'27 Apr 2020 | 10:00:00 AM'}),
  vrmSeed(2,68875,'Classes','German Online Training','Key Lead',{createdBy:'Sidharth Chandra',admin:'Tarak Swain',assignedAt:'10 Apr 2020',createdAt:'9 Apr 2020 | 10:00:00 AM'}),
  vrmSeed(1,68874,'Sub Contracting','Php','New',{createdBy:'Sidharth Chandra',createdAt:'9 Apr 2020 | 09:00:00 AM'})
];
vrmData.forEach(function(r){if(!r.createdBy)r.createdBy='Pardeep Singh';});
function vrmVendor(r){return (typeof vendorsData!=='undefined'?vendorsData:[]).find(function(v){return v.key===r.vendorKey;})||null;}
finReg({page:'crm-vrm',pre:'vrm',title:'VRM Deals',noun:'VRM Deal',plural:'deals',data:vrmData,
  keyOf:function(r){return String(r.key);},name:function(r){return r.skill+' · '+r.process;},
  hay:function(r){const v=vrmVendor(r),c=r.clientId&&typeof cliRec==='function'?cliRec(r.clientId):null;return [r.skill,r.process,r.svcGroup,r.admin,r.createdBy,r.sub,v?v.first+' '+v.last:'',c?c.company:''].join(' ');},
  searchPh:'Search deals',
  start:'New',tiles:['New','In Progress','Pending','Contract','Backlog'],tileOf:function(r){return VRM_MAIN[r.status]||r.status;},
  moves:{'New':['WIP','Backlog'],'WIP':['Call Done','Pending','Backlog'],'Call Done':['Key Lead','Pending'],'Pending':['WIP','Backlog'],'Key Lead':['Contract','Backlog'],'Backlog':['New'],'Contract':[],'Deleted':[]},
  labels:{'WIP':'Start Work','Call Done':'Call Done','Key Lead':'Mark Key Lead','Pending':'Put on Pending','Backlog':'Move to Backlog','New':'Reopen'},
  path:{Pending:['Pending'],Backlog:['Backlog'],Contract:['WIP','Call Done','Key Lead','Contract'],'Key Lead':['WIP','Call Done','Key Lead'],WIP:['WIP']},
  notes:function(r,st){return {WIP:'Picked up.','Call Done':'Discovery call done.','Key Lead':'Strong lead.',Pending:'Waiting on the client.',Backlog:'Parked.',Contract:'Contract signed with the vendor.'}[st];},
  left:{'New':[{title:'Start Work',owner:'VRM Team'}],'Key Lead':[{title:'Contract (needs a vendor)',owner:'VRM Team'}]},
  /* A contract needs the vendor who delivers it. */
  blockMove:'Contract',
  blockers:function(r){return r.vendorKey?[]:['a vendor'];},
  blockMsg:function(){return 'Contract is available once a vendor is picked (Edit).';},
  canEdit:function(r){return r.status!=='Contract';},
  lockNote:function(){return 'Contract - signed with the vendor; not edited.';},
  filters:[
    {id:'proc',ph:'All Processes',opts:function(){return VRM_PROCESSES;},get:function(r){return r.process;}},
    {id:'asg',ph:'All Assignments',opts:function(){return ['Assigned','Unassigned'];},get:function(r){return r.admin?'Assigned':'Unassigned';}}
  ],
  cols:[
    {h:'Deal',td:function(r){return finMain(r.skill,r.keyStr+' · '+r.process,true);}},
    {h:'Assigned',td:function(r){return r.admin?finPlain(sbEsc(r.admin),r.assignedAt):'<div class="lp-c-plain is-none">Unassigned</div>';}},
    {h:'Vendor',td:function(r){const v=vrmVendor(r);return v?finPlain(sbEsc(v.first+' '+v.last),r.mode):'<div class="lp-c-plain is-none">Not picked</div>';}},
    {h:'Sub Status',td:function(r){return finPlain(sbEsc(r.sub||'—'),r.fee?ordMoney(r.fee,r.currency):'');}},
    {h:'Created',td:function(r){return finPlain(String(r.createdAt).split(' | ')[0],sbEsc(r.createdBy));}}
  ],
  hero:function(r){return {icon:DEAL_ICO,meta:[r.keyStr,r.process,r.svcGroup]};},
  detail:function(r){const v=vrmVendor(r),c=r.clientId&&typeof cliRec==='function'?cliRec(r.clientId):null;
    return axField(SK_ICO.layers,'Process',r.process+' <span class="ax-sub">'+r.svcGroup+'</span>')
      +axField(SK_ICO.layers,'Skill',sbEsc(r.skill))
      +axField(AX_ICO.fUser,'Vendor',v?sbEsc(v.first+' '+v.last)+' <span class="ax-sub">'+v.key+'</span>':'Not picked')
      +axField(CRM_ICO,'Client',c?'<a class="rb-link" onclick="finGo(\'cli\','+c.id+')">'+sbEsc(c.company)+'</a>':'—')
      +axField(AX_ICO.fUser,'Assigned',r.admin?sbEsc(r.admin)+' <span class="ax-sub">'+sbEsc(r.assignedAt)+'</span>':'Unassigned')
      +axField(EC_ICO.tag,'Sub Status',sbEsc(r.sub||'—'))
      +axField(EC_ICO.tag,'Mode / Start',r.mode+(r.start?' <span class="ax-sub">from '+axDate(r.start)+'</span>':''))
      +axField(AX_ICO.fCash,'Fee',r.fee?ordMoney(r.fee,r.currency):'—')
      +axField(FIN_ICO.note,'Description',sbEsc(r.desc),true);},
  tabs:[],
  form:[
    {k:'process',label:'Process',kind:'sel',req:true,opts:function(){return VRM_PROCESSES;}},
    {k:'svcGroup',label:'Service Group',kind:'sel',req:true,opts:function(){return VRM_SVC;}},
    {k:'skill',label:'Skill',kind:'sel',req:true,opts:function(d){return ordSkills(d.skill).concat(['French Online Training','German Online Training']).filter(function(v,i,a){return a.indexOf(v)===i;});},ph:'Select Skill'},
    {k:'vendor',label:'Vendor / Trainer',kind:'sel',opts:function(){return (typeof vendorsData!=='undefined'?vendorsData:[]).filter(function(v){return v.status==='Active';}).map(function(v){return v.first+' '+v.last;});},ph:'Select Vendor',
      note:function(){return 'Needed before the deal becomes a Contract.';}},
    {k:'client',label:'Client',kind:'sel',opts:function(){return typeof cliData!=='undefined'?cliData.filter(function(c){return c.status!=='Inactive';}).map(function(c){return c.company;}):[];},ph:'Optional'},
    {k:'admin',label:'Assigned To',kind:'sel',opts:function(){return ADT_ADMINS;},ph:'Select Admin'},
    {k:'mode',label:'Mode',kind:'seg',req:true,opts:function(){return VRM_MODES;}},
    {k:'start',label:'Batch / Start Date',kind:'date'},
    {k:'fee',label:'Fee',kind:'money'},
    {k:'currency',label:'Currency',kind:'sel',opts:function(){return ['INR','USD','GBP','EUR'];}},
    {k:'sub',label:'Sub Status',kind:'sel',opts:function(){return VRM_SUBS;},ph:'None'},
    {k:'desc',label:'Description',kind:'area',full:true,ph:'What is needed'}
  ],
  check:function(d){if(d.fee&&!(parseFloat(d.fee)>=0))return ['Fee must be a number'];return null;},
  blank:function(){return {process:'',svcGroup:'Sub Contracting',skill:'',vendor:'',client:'',admin:'',mode:'Online',start:'',fee:'',currency:'INR',sub:'',desc:''};},
  draftOf:function(r){const v=vrmVendor(r),c=r.clientId&&typeof cliRec==='function'?cliRec(r.clientId):null;
    return {process:r.process,svcGroup:r.svcGroup,skill:r.skill,vendor:v?v.first+' '+v.last:'',client:c?c.company:'',admin:r.admin,mode:r.mode,start:r.start,fee:r.fee?String(r.fee):'',currency:r.currency,sub:r.sub,desc:r.desc};},
  make:function(d,self){
    const v=(typeof vendorsData!=='undefined'?vendorsData:[]).find(function(x){return x.first+' '+x.last===d.vendor;}),c=typeof cliByName==='function'?cliByName(d.client):null;
    const o={process:d.process,svcGroup:d.svcGroup,skill:d.skill,vendorKey:v?v.key:null,clientId:c?c.id:null,admin:d.admin,mode:d.mode,start:d.start,fee:parseFloat(d.fee)||0,currency:d.currency,sub:d.sub,desc:d.desc};
    if(d.admin&&(!self||self.admin!==d.admin))o.assignedAt=stampNow().date;
    if(!self){o.key=vrmData.reduce(function(m,x){return Math.max(m,x.key);},0)+1;o.answers={};}
    return o;
  },
  addSub:'A deal for classes, training or sub contracting, delivered through a vendor. It starts New; a vendor is needed before it becomes a Contract.'
});

/* The Questions tab on every deal panel. */
FIN.vrm.qnSales=function(){return 'VRM Process';};FIN.vrm.tabs.push(qnTab('vrm',FIN.vrm.qnSales));
if(FIN.deal){FIN.deal.qnSales=function(r){return r.process;};FIN.deal.tabs.push(qnTab('deal',FIN.deal.qnSales));}
if(FIN.adt){FIN.adt.qnSales=function(r){return r.process;};FIN.adt.tabs.push(qnTab('adt',FIN.adt.qnSales));}
Object.assign(SB_STATUS_TONE,{wip:'wait','call-done':'wait','in-progress':'wait'});
