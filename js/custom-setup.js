/* ══ MASTER MANAGEMENT (the old OpenDhi "Custom" menu) ═════════════════════════════════
   The old Custom menu - 36 pages of masters, minus its HR submenu (left out
   on purpose) - rebuilt as standard listings on the finance engine
   (finReg / finBuild in js/finance.js). Each old "Add X" + "All X" pair is
   ONE listing whose + Add is the old Add page.

   Masters › Organisation   Entities, Branches, Departments, Designations,
                          Holiday Types, Leave Types (one listing, two entries)
   Masters › Sales          Sales Processes, Service Groups, Sectors, Deal Tags,
                          Assignments, Positions
   Masters › Finance        Exp./Rev. For, NF Types, Account Principles,
                          BP Direct/Indirect, BP Fiscal Periods, Fiscal
                          Calendar, Header Numbers + Item Numbers (one
                          listing, two entries), Finance Workflow
   Masters › Currencies     Group Currencies, Entity Currencies, Exchange Rates
   Masters › Website        FAQs, Testimonials
   Admin Access › Asset Types   old Add Asset Type (All Admin Assets is the
                          existing Admin Access › Assets).

   THE MASTERS ARE USED. An Active name joins the option lists the rest of the
   app picks from (csFeed): Sectors → client Industry, Sales Processes → deal
   and question processes, Service Groups → client / VRM service group,
   Departments / Branches / Designations → employee and asset forms, Entities
   → finance entities, Exp./Rev. For → a provision's Expense / Revenue For,
   Asset Types → asset categories. Marking one Inactive takes it off new picks;
   records that already hold it keep it.

   NOTHING IS TYPED THAT CAN BE DERIVED. Header / Item Numbers and Finance
   Workflow are read from the finance records themselves (every document's
   number, every approval step), so they never disagree with Accounting. A
   Deal Tag row's status is worked out from its tags. An entity currency's
   pinned rate is the latest Exchange Rate for that pair this month.

   Dependencies are guarded: a branch with active departments, a position
   with active assignments, or an entity currency with rates cannot be made
   Inactive - Logs says what is in the way.

   Taken from the old screens (Custom menu, 30 Nov 2026). NOT KNOWN from them:
   Reviews (the page was empty, no add form - not built), the Finance Fiscal
   Period / Finance Workflow / Header / Item Numbers forms (their listings were
   empty), and the BP Direct/Indirect and BP Fiscal add forms' validation. */

/* ── Shared ─────────────────────────────────────────────────────────────── */
const CS_ON={'Active':['Inactive'],'Inactive':['Active'],'Deleted':[]};
const CS_ON_LABELS={'Inactive':'Mark Inactive','Active':'Activate'};
const CS_RM={'Active':['Removed'],'Removed':['Active'],'Deleted':[]};
const CS_RM_LABELS={'Removed':'Remove','Active':'Restore'};
const CS_YN=['Yes','No'];
const CS_CURS=['INR','GBP','EUR','USD','AED','AUD','SGD','SEK','PLN','NPR','EGP','CAD','CHF','JPY','ZAR'];
const CS_COUNTRIES=['India','United Kingdom','Sweden','Poland','Italy','Netherlands','United States','United Arab Emirates','Singapore','Australia','Egypt','Nepal'];
function csSeed(id,key,o,status,by,at){return Object.assign({id:id,key:key,status:status||'Active',createdBy:by||'Pardeep Singh',createdAt:at||'10 Jan 2019 | 12:40:00 PM'},o);}
function csLive(list){return list.filter(function(r){return r.status!=='Deleted';});}
function csActive(list){return list.filter(function(r){return r.status==='Active';});}
function csNames(list,get){return csActive(list).map(get||function(r){return r.name;});}
function csTwin(list,self,same){return list.find(function(r){return r!==self&&r.status!=='Deleted'&&same(r);})||null;}
function csSame(a,b){return String(a||'').trim().toLowerCase()===String(b||'').trim().toLowerCase();}
function csNextKey(list){return list.reduce(function(m,x){return Math.max(m,x.key);},0)+1;}
function csDay(r){return String(r.createdAt).split(' | ')[0];}
function csCreated(){return {h:'Created',td:function(r){return finPlain(csDay(r),sbEsc(r.createdBy));}};}

/* A plain master (Active / Inactive): the defaults every simple old Add + All
   pair shares. A config passes only what differs. */
function csReg(o){
  const d={start:'Active',tiles:['Active','Inactive'],moves:CS_ON,labels:CS_ON_LABELS,path:{Inactive:['Inactive'],Removed:['Removed']},
    searchPh:'Search',filters:[],tabs:[],
    keyOf:function(r){return (o.kp||'')+r.key;},
    name:function(r){return r.name;},
    hay:function(r){return r.name;},
    notes:function(r,st){return {Inactive:'No longer offered.',Removed:'Removed from the list.',Active:'Offered again.'}[st];},
    logSub:function(r){return r.status==='Active'?'Take this '+o.noun.toLowerCase()+' off new picks (records that use it keep it), and say why.':'Offer this '+o.noun.toLowerCase()+' again, and say why.';},
    hero:function(r){return {icon:o.icon||EC_ICO.tag,meta:[r.keyStr].concat(o.meta?o.meta(r):[])};}};
  return finReg(Object.assign(d,o));
}

/* Masters feed the app's option lists: active names are added, inactive ones
   leave new picks. Lists are the other modules' own arrays, changed in place. */
function csFeedList(arr,list,get){
  if(!Array.isArray(arr))return;
  get=get||function(r){return r.name;};
  list.forEach(function(r){const n=get(r),at=arr.indexOf(n);
    if(r.status==='Active'&&at<0)arr.push(n);
    else if(r.status!=='Active'&&at>=0&&!csActive(list).some(function(x){return get(x)===n;}))arr.splice(at,1);});
}
const CS_FEEDS=[];
function csFeedAll(){CS_FEEDS.forEach(function(f){try{f();}catch(e){}});}
/* The engine's add / edit / log saves end in csFeedAll, so a new master shows in other forms at once. */
['finSubmitAdd','finSaveEdit','finSaveLog'].forEach(function(fn){
  const orig=window[fn];if(typeof orig!=='function')return;
  window[fn]=function(){const out=orig.apply(this,arguments);csFeedAll();return out;};
});

/* ══ ORGANISATION ═══════════════════════════════════════════════════════════ */

/* ── Entities (old Entity + Add Entity) ── */
const csEntData=[
  csSeed(9,359,{name:'Open Dhi Private Limited',entFor:'Internal',entType:'White Collar',cur:'INR',country:'India',city:'Hyderabad',address:'HITEC City, Hyderabad, Telangana',header:'Open Dhi Private Limited · CIN U72900TG2018PTC123456',footer:'Registered office: HITEC City, Hyderabad'},'Active','System S','1 Apr 2018 | 10:00:00 AM'),
  csSeed(8,358,{name:'ADT Global Services Pvt Ltd',entFor:'Internal',entType:'White Collar',cur:'INR',country:'India',city:'Sahibzada Ajit Singh Nagar',address:'Phase 8B, Industrial Area, Mohali'},'Active','System S','4 Feb 2021 | 10:00:00 AM'),
  csSeed(7,357,{name:'ADT Sweden AB',entFor:'Internal',entType:'White Collar',cur:'SEK',country:'Sweden',city:'Stockholm',address:'Kungsgatan 12, Stockholm'},'Active','System S','12 Mar 2022 | 10:00:00 AM'),
  csSeed(6,356,{name:'Northwind Software',entFor:'External',entType:'White Collar',cur:'INR',country:'India',city:'Bengaluru',address:'Outer Ring Road, Bengaluru'},'Active','Tarak Swain','16 Nov 2026 | 01:28:14 PM'),
  csSeed(5,355,{name:'Epix Global',entFor:'External',entType:'White Collar',cur:'GBP',country:'United Kingdom',city:'London',address:'1 Canada Square, London'},'Active','Tarak Swain','12 Nov 2026 | 05:51:06 PM'),
  csSeed(4,354,{name:'UK NF Global Services Ltd',entFor:'Internal',entType:'White Collar',cur:'EUR',country:'United Kingdom',city:'London',address:'Old Street, London'},'Active','System S','20 Jan 2022 | 04:40:25 PM'),
  csSeed(3,353,{name:'ADT Italy S.R.L.S.',entFor:'Internal',entType:'White Collar',cur:'EUR',country:'Italy',city:'Milan',address:'Via Torino 21, Milan'},'Active','System S','8 Jun 2023 | 10:00:00 AM'),
  csSeed(2,352,{name:'Payroll QA Vawark',entFor:'External',entType:'Blue Collar',cur:'INR',country:'India',city:'Hyderabad',address:'Gachibowli, Hyderabad'},'Inactive','System S','12 Nov 2026 | 02:45:30 PM'),
  csSeed(1,351,{name:'Demo Company',entFor:'External',entType:'Blue Collar',cur:'INR',country:'India',city:'Sahibzada Ajit Singh Nagar',address:'Sector 70, Mohali'},'Inactive','System S','12 Nov 2026 | 02:43:08 PM')
];
csReg({page:'cs-entities',pre:'ent',title:'Entities',noun:'Entity',plural:'entities',data:csEntData,kp:'ENT-',icon:AX_ICO.fBuild,
  hay:function(r){return [r.name,r.country,r.city,r.cur,r.entFor,r.entType].join(' ');},searchPh:'Search',
  meta:function(r){return [r.country,r.cur];},
  filters:[
    {id:'for',ph:'All Entity For',opts:function(){return ['Internal','External'];},get:function(r){return r.entFor;}},
    {id:'type',ph:'All Entity Types',opts:function(){return ['White Collar','Blue Collar'];},get:function(r){return r.entType;}},
    {id:'cur',ph:'All Currencies',opts:function(){return csLive(csEntData).map(function(r){return r.cur;}).filter(function(v,i,a){return a.indexOf(v)===i;});},get:function(r){return r.cur;}}
  ],
  cols:[
    {h:'Entity',td:function(r){return finMain(r.name,r.keyStr,true);}},
    {h:'Base Currency',td:function(r){return finPlain(r.cur);}},
    {h:'Country',td:function(r){return finPlain(sbEsc(r.country),sbEsc(r.city));}},
    {h:'Entity For',td:function(r){return finPlain(r.entFor,r.entType);}},
    csCreated()
  ],
  /* An entity still carrying active branches or departments stays Active. */
  blockMove:'Inactive',
  blockers:function(r){const n=csActive(csBrnData).filter(function(b){return b.entity===r.name;}).length,m=csActive(csDepData).filter(function(b){return b.entity===r.name;}).length;
    return [].concat(n?[n+' active branch'+(n===1?'':'es')]:[],m?[m+' active department'+(m===1?'':'s')]:[]);},
  detail:function(r){
    return axField(AX_ICO.fBuild,'Entity Name',sbEsc(r.name))
      +axField(EC_ICO.tag,'Entity For',r.entFor)
      +axField(EC_ICO.tag,'Entity Type',r.entType)
      +axField(AX_ICO.fCash,'Base Currency',r.cur)
      +axField(AX_ICO.fPin,'Country',sbEsc(r.country))
      +axField(AX_ICO.fPin,'City',sbEsc(r.city))
      +axField(AX_ICO.fPin,'Address',sbEsc(r.address),true)
      +axField(FIN_ICO.doc,'Document Header',sbEsc(r.header||'—'),true)
      +axField(FIN_ICO.doc,'Document Footer',sbEsc(r.footer||'—'),true);
  },
  tabs:[{id:'org',label:'Branches & Departments',html:function(r){
    const b=csLive(csBrnData).filter(function(x){return x.entity===r.name;}),d=csLive(csDepData).filter(function(x){return x.entity===r.name;});
    return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Branches</span><span class="ax-count">'+b.length+'</span></div>'
      +finTable(['Branch','Module','Status'],b.map(function(x){return [finLink('brn',x)+' '+sbEsc(x.name),x.module,axBadge(statusTone(x.status),x.status)];}),'No branch under this entity.')
      +'<div class="lp-sb-view-header" style="margin-top:18px"><span class="lp-sb-section-title">Departments</span><span class="ax-count">'+d.length+'</span></div>'
      +finTable(['Department','Branch','Status'],d.map(function(x){return [finLink('dep',x)+' '+sbEsc(x.name),sbEsc(x.branch||'—'),axBadge(statusTone(x.status),x.status)];}),'No department under this entity.');
  }}],
  form:[
    {k:'name',label:'Entity Name',kind:'text',req:true,ph:'Entity Name'},
    {k:'entFor',label:'Entity For',kind:'seg',req:true,opts:function(){return ['Internal','External'];}},
    {k:'entType',label:'Entity Type',kind:'seg',req:true,opts:function(){return ['White Collar','Blue Collar'];}},
    {k:'cur',label:'Base Currency',kind:'sel',req:true,opts:function(){return CS_CURS;}},
    {k:'country',label:'Country',kind:'sel',req:true,opts:function(){return CS_COUNTRIES;}},
    {k:'city',label:'City',kind:'text',req:true,ph:'City'},
    {k:'address',label:'Address',kind:'area',req:true,full:true,ph:'Registered address'},
    {k:'header',label:'Document Header',kind:'area',full:true,ph:'Printed at the top of the entity\'s documents'},
    {k:'footer',label:'Document Footer',kind:'area',full:true,ph:'Printed at the bottom of the entity\'s documents'}
  ],
  check:function(d,self){if(csTwin(csEntData,self,function(r){return csSame(r.name,d.name);}))return ['An entity with this name exists'];return null;},
  blank:function(){return {name:'',entFor:'Internal',entType:'White Collar',cur:'INR',country:'India',city:'',address:'',header:'',footer:''};},
  draftOf:function(r){return {name:r.name,entFor:r.entFor,entType:r.entType,cur:r.cur,country:r.country,city:r.city,address:r.address,header:r.header||'',footer:r.footer||''};},
  make:function(d,self){
    /* A rename carries through to the branches and departments under it. */
    if(self&&self.name!==d.name){csBrnData.concat(csDepData).forEach(function(x){if(x.entity===self.name)x.entity=d.name;});}
    return {name:d.name,entFor:d.entFor,entType:d.entType,cur:d.cur,country:d.country,city:d.city,address:d.address,header:d.header,footer:d.footer};},
  addSub:'A company ADT runs payroll or books for. Its base currency is what its ledgers are kept in.'
});
CS_FEEDS.push(function(){csFeedList(typeof FIN_ENTITIES!=='undefined'?FIN_ENTITIES:null,csEntData);});

/* ── Branches (old Add Branch + All Branch) ── */
const CS_MODULES=['Admin','Finance'];
const csBrnData=[
  csSeed(10,369,{name:'Punjab',module:'Admin',entity:'Open Dhi Private Limited'},'Active','Tarak Swain','4 Mar 2026 | 11:00:00 AM'),
  csSeed(9,361,{name:'Mumbai',module:'Admin',entity:'Open Dhi Private Limited'},'Active','Tarak Swain','2 Feb 2026 | 11:00:00 AM'),
  csSeed(8,21,{name:'Gurugram',module:'Finance',entity:'Open Dhi Private Limited'},'Active'),
  csSeed(7,20,{name:'Hyderabad',module:'Admin',entity:'Open Dhi Private Limited'},'Active'),
  csSeed(6,19,{name:'UK',module:'Finance',entity:'UK NF Global Services Ltd'},'Active'),
  csSeed(5,18,{name:'Noida',module:'Admin',entity:'Open Dhi Private Limited'},'Active'),
  csSeed(4,17,{name:'London',module:'Admin',entity:'UK NF Global Services Ltd'},'Inactive'),
  csSeed(3,16,{name:'Sion',module:'Admin',entity:'Open Dhi Private Limited'},'Active'),
  csSeed(2,7,{name:'Common',module:'Admin',entity:'Open Dhi Private Limited'},'Active'),
  csSeed(1,6,{name:'Varanasi',module:'Admin',entity:'Open Dhi Private Limited'},'Active')
];
csReg({page:'cs-branches',pre:'brn',title:'Branches',noun:'Branch',plural:'branches',data:csBrnData,kp:'BR-',icon:AX_ICO.fPin,
  hay:function(r){return [r.name,r.module,r.entity].join(' ');},searchPh:'Search',
  meta:function(r){return [r.module];},
  filters:[
    {id:'mod',ph:'All Modules',opts:function(){return CS_MODULES;},get:function(r){return r.module;}},
    {id:'ent',ph:'All Entities',opts:function(){return csNames(csEntData);},get:function(r){return r.entity;}}
  ],
  cols:[
    {h:'Branch',td:function(r){return finMain(r.name,r.keyStr);}},
    {h:'Module',td:function(r){return finPlain(r.module);}},
    {h:'Entity',td:function(r){return finPlain(sbEsc(r.entity));}},
    {h:'Departments',num:true,td:function(r){return finPlain(String(csActive(csDepData).filter(function(x){return x.branch===r.name;}).length));}},
    csCreated()
  ],
  blockMove:'Inactive',
  blockers:function(r){const n=csActive(csDepData).filter(function(x){return x.branch===r.name;}).length;return n?[n+' active department'+(n===1?'':'s')]:[];},
  detail:function(r){return axField(AX_ICO.fPin,'Branch Name',sbEsc(r.name))+axField(EC_ICO.tag,'Module',r.module)+axField(AX_ICO.fBuild,'Entity',sbEsc(r.entity));},
  form:[
    {k:'name',label:'Name',kind:'text',req:true,ph:'Enter Name'},
    {k:'module',label:'Module',kind:'seg',req:true,opts:function(){return CS_MODULES;},note:function(){return 'Admin branches are where people sit; Finance branches are where books are kept.';}},
    {k:'entity',label:'Entity',kind:'sel',req:true,opts:function(){return csNames(csEntData);}}
  ],
  check:function(d,self){if(csTwin(csBrnData,self,function(r){return csSame(r.name,d.name)&&r.entity===d.entity;}))return ['This entity already has a branch by that name'];return null;},
  blank:function(){return {name:'',module:'Admin',entity:FIN_ENTITY};},
  draftOf:function(r){return {name:r.name,module:r.module,entity:r.entity};},
  make:function(d,self){if(self&&self.name!==d.name)csDepData.forEach(function(x){if(x.branch===self.name)x.branch=d.name;});return {name:d.name,module:d.module,entity:d.entity};},
  addSub:'An office of an entity. Departments sit in a branch.'
});
CS_FEEDS.push(function(){
  csFeedList(typeof AX_BRANCHES!=='undefined'?AX_BRANCHES:null,csBrnData.filter(function(r){return r.module==='Admin';}));
  csFeedList(typeof FIN_BRANCHES!=='undefined'?FIN_BRANCHES:null,csBrnData.filter(function(r){return r.module==='Finance';}));
});

/* ── Departments (old Add Department + All Department) ── */
const csDepData=[
  csSeed(10,110,{name:'Sales',branch:'Hyderabad',entity:'Open Dhi Private Limited',desc:'Sales Department'},'Active','Tarak Swain','2 Jun 2026 | 10:00:00 AM'),
  csSeed(9,109,{name:'Operations',branch:'Hyderabad',entity:'Open Dhi Private Limited',desc:''},'Active'),
  csSeed(8,108,{name:'IT',branch:'Punjab',entity:'Open Dhi Private Limited',desc:'Internal IT and systems'},'Active'),
  csSeed(7,107,{name:'HR',branch:'Punjab',entity:'Open Dhi Private Limited',desc:'People operations'},'Active'),
  csSeed(6,106,{name:'QA',branch:'Punjab',entity:'Open Dhi Private Limited',desc:'Testing department'},'Active'),
  csSeed(5,105,{name:'ADT',branch:'Hyderabad',entity:'Open Dhi Private Limited',desc:'ADT sales'},'Inactive'),
  csSeed(4,104,{name:'Engineering',branch:'Noida',entity:'Open Dhi Private Limited',desc:''},'Active'),
  csSeed(3,103,{name:'Recruiter',branch:'Common',entity:'Open Dhi Private Limited',desc:''},'Active'),
  csSeed(2,102,{name:'PA Team',branch:'Common',entity:'Open Dhi Private Limited',desc:''},'Active'),
  csSeed(1,101,{name:'Finance',branch:'Gurugram',entity:'Open Dhi Private Limited',desc:''},'Active')
];
csReg({page:'cs-departments',pre:'dep',title:'Departments',noun:'Department',plural:'departments',data:csDepData,kp:'DEP-',icon:SK_ICO.layers,
  hay:function(r){return [r.name,r.branch,r.entity,r.desc].join(' ');},searchPh:'Search',
  meta:function(r){return [r.branch||'No branch'];},
  filters:[
    {id:'brn',ph:'All Branches',opts:function(){return csNames(csBrnData).filter(function(v,i,a){return a.indexOf(v)===i;});},get:function(r){return r.branch;}},
    {id:'ent',ph:'All Entities',opts:function(){return csNames(csEntData);},get:function(r){return r.entity;}}
  ],
  cols:[
    {h:'Department',td:function(r){return finMain(r.name,r.keyStr);}},
    {h:'Branch',td:function(r){return finPlain(sbEsc(r.branch||''));}},
    {h:'Entity',td:function(r){return finPlain(sbEsc(r.entity));}},
    {h:'Description',td:function(r){return '<div class="lp-c-plain ax-c-trunc'+(r.desc?'':' is-none')+'">'+sbEsc(r.desc||'—')+'</div>';}}
  ],
  detail:function(r){return axField(SK_ICO.layers,'Department Name',sbEsc(r.name))+axField(AX_ICO.fPin,'Branch',sbEsc(r.branch||'—'))
    +axField(AX_ICO.fBuild,'Entity',sbEsc(r.entity))+axField(FIN_ICO.note,'Description',sbEsc(r.desc),true);},
  form:[
    {k:'name',label:'Name',kind:'text',req:true,ph:'Enter Name'},
    {k:'entity',label:'Entity',kind:'sel',req:true,hook:true,opts:function(){return csNames(csEntData);}},
    {k:'branch',label:'Branch',kind:'sel',opts:function(d){return csActive(csBrnData).filter(function(b){return b.entity===d.entity;}).map(function(b){return b.name;});},ph:'Select Branch',
      note:function(){return 'Only this entity\'s active branches.';}},
    {k:'desc',label:'Description',kind:'area',full:true,ph:'Enter Description'}
  ],
  onChange:function(d){if(d.branch&&!csActive(csBrnData).some(function(b){return b.entity===d.entity&&b.name===d.branch;}))d.branch='';},
  check:function(d,self){if(csTwin(csDepData,self,function(r){return csSame(r.name,d.name)&&r.branch===d.branch&&r.entity===d.entity;}))return ['This branch already has that department'];return null;},
  blank:function(){return {name:'',entity:FIN_ENTITY,branch:'',desc:''};},
  draftOf:function(r){return {name:r.name,entity:r.entity,branch:r.branch,desc:r.desc};},
  make:function(d){return {name:d.name,entity:d.entity,branch:d.branch,desc:d.desc};},
  addSub:'A department of an entity, optionally in one of its branches.'
});
CS_FEEDS.push(function(){
  csFeedList(typeof EA_DEPTS!=='undefined'?EA_DEPTS:null,csDepData);
  csFeedList(typeof AX_DEPTS!=='undefined'?AX_DEPTS:null,csDepData);
});

/* ── Designations (old Admin Designation: Delete / Restore) ── */
const csDsgData=[
  csSeed(12,2712,{name:'Product Owner'},'Active','Tarak Swain','27 Nov 2026 | 10:00:00 AM'),
  csSeed(11,2711,{name:'Product Analyst'},'Active','Tarak Swain','27 Nov 2026 | 09:50:00 AM'),
  csSeed(10,2654,{name:'Business Analyst'},'Active','Tarak Swain','8 Oct 2026 | 10:00:00 AM'),
  csSeed(9,2603,{name:'SEO Executive'},'Active','Pritam Rai','10 Mar 2026 | 10:00:00 AM'),
  csSeed(8,2602,{name:'BDE'},'Active','Pritam Rai','10 Mar 2026 | 09:00:00 AM'),
  csSeed(7,2599,{name:'Business Analyst Trainee'},'Active','Tarak Swain','18 Dec 2025 | 10:00:00 AM'),
  csSeed(6,2586,{name:'Team Lead - Sales'},'Active','Tarak Swain','18 Nov 2025 | 10:00:00 AM'),
  csSeed(5,2582,{name:'Chief Business Officer (CBO)'},'Active','Tarak Swain','17 Nov 2025 | 10:00:00 AM'),
  csSeed(4,2576,{name:'Sales'},'Removed','Tarak Swain','22 Oct 2025 | 10:00:00 AM'),
  csSeed(3,2575,{name:'Software Trainee'},'Active','Tarak Swain','30 Sep 2025 | 10:00:00 AM'),
  csSeed(2,2574,{name:'Deployment Executive'},'Active','Tarak Swain','26 Sep 2025 | 11:00:00 AM'),
  csSeed(1,2573,{name:'Deployment'},'Active','Tarak Swain','26 Sep 2025 | 10:00:00 AM')
];
csReg({page:'cs-designations',pre:'dsg',title:'Designations',noun:'Designation',plural:'designations',data:csDsgData,kp:'DSG-',icon:AX_ICO.fUser,
  tiles:['Active','Removed'],moves:CS_RM,labels:CS_RM_LABELS,searchPh:'Search',
  cols:[{h:'Designation',td:function(r){return finMain(r.name,r.keyStr);}},csCreated()],
  detail:function(r){return axField(AX_ICO.fUser,'Designation',sbEsc(r.name))+axField(AX_ICO.fHash,'Key ID',String(r.key));},
  form:[{k:'name',label:'Designation',kind:'text',req:true,full:true,ph:'e.g. Product Owner'}],
  check:function(d,self){if(csTwin(csDsgData,self,function(r){return csSame(r.name,d.name);}))return ['This designation exists','Restore it from Logs if it was removed.'];return null;},
  blank:function(){return {name:''};},draftOf:function(r){return {name:r.name};},make:function(d){return {name:d.name};},
  addSub:'A job title offered on employee and admin forms.'
});
CS_FEEDS.push(function(){csFeedList(typeof EA_DESIGNATIONS!=='undefined'?EA_DESIGNATIONS:null,csDsgData);});

/* ── Holiday Types + Leave Types (old /all-type/holiday and /all-type/leave: one page, two entries) ── */
const CS_DT_PAGES={'cs-holiday-types':'Holiday Types','cs-leave-types':'Leave Types'};
const CS_DT_KIND={'cs-holiday-types':'Holiday','cs-leave-types':'Leave'};
const csDtData=[
  csSeed(18,6,{kind:'Holiday',name:'Mandatory',allowed:1},'Active'),
  csSeed(17,5,{kind:'Holiday',name:'Gandhi Jayanti',allowed:1},'Active'),
  csSeed(16,4,{kind:'Holiday',name:'Diwali',allowed:4},'Inactive'),
  csSeed(15,3,{kind:'Holiday',name:'OH (Optional Holiday)',allowed:10},'Active'),
  csSeed(14,2,{kind:'Holiday',name:'RH (Restricted Holiday)',allowed:4},'Active'),
  csSeed(13,1,{kind:'Holiday',name:'FH (Fixed Holiday)',allowed:20},'Inactive'),
  csSeed(12,112,{kind:'Leave',name:'Vacation',allowed:7},'Active','Tarak Swain','4 Mar 2026 | 10:00:00 AM'),
  csSeed(11,111,{kind:'Leave',name:'Casual Leave',allowed:5},'Active'),
  csSeed(10,110,{kind:'Leave',name:'Earned',allowed:12},'Inactive'),
  csSeed(9,109,{kind:'Leave',name:'Paid',allowed:6},'Active'),
  csSeed(8,108,{kind:'Leave',name:'Sick',allowed:6},'Active'),
  csSeed(7,107,{kind:'Leave',name:'Casual',allowed:6},'Active')
];
function csDtKind(){return CS_DT_KIND[page]||'';}
csReg({page:'cs-day-types',pre:'dty',title:'Holiday & Leave Types',noun:'Type',plural:'types',data:csDtData,kp:'T-',icon:AX_ICO.cal,
  pages:CS_DT_PAGES,
  listed:function(r){const k=csDtKind();return !k||r.kind===k;},
  enter:function(pg){const s=FIN.dty.st,k=CS_DT_KIND[pg]||'';if(s.scope!==k){s.scope=k;s.sel=null;s.f={};s.statusF='';}FIN.dty.noun=k?k+' Type':'Type';},
  hay:function(r){return r.name+' '+r.kind;},searchPh:'Search',
  meta:function(r){return [r.kind+' type'];},
  cols:[
    {h:'Name',td:function(r){return finMain(r.name,r.keyStr);}},
    {h:'Days Allowed',num:true,td:function(r){return finPlain(String(r.allowed),'a year');}},
    csCreated()
  ],
  detail:function(r){return axField(AX_ICO.cal,'Name',sbEsc(r.name))+axField(EC_ICO.tag,'Kind',r.kind)+axField(AX_ICO.fHash,r.kind+'s Allowed',r.allowed+' day'+(r.allowed===1?'':'s')+' a year');},
  form:[
    {k:'name',label:'Name',kind:'text',req:true,ph:'e.g. Casual'},
    {k:'allowed',label:'Days Allowed (a year)',kind:'text',req:true,ph:'e.g. 6'}
  ],
  check:function(d,self){const n=Number(d.allowed);if(!(n>=0&&n<=366&&Math.floor(n)===n))return ['Days Allowed must be a whole number from 0 to 366'];
    if(csTwin(csDtData,self,function(r){return r.kind===(self?self.kind:csDtKind())&&csSame(r.name,d.name);}))return ['This type exists'];return null;},
  blank:function(){return {name:'',allowed:''};},
  draftOf:function(r){return {name:r.name,allowed:String(r.allowed)};},
  make:function(d,self){return {kind:self?self.kind:(csDtKind()||'Leave'),name:d.name,allowed:Number(d.allowed)};},
  addSub:'A holiday or leave type and how many days of it a year.'
});

/* ══ SALES ══════════════════════════════════════════════════════════════════ */

/* ── Sales Processes (old Sales Process; Delete / restore) ── */
const CS_PROC_TYPES=['Agency','ADT','Other'];
const csSprData=[
  csSeed(18,128,{name:'ADT Sales Process',type:'Agency'},'Active','Pritam Rai','17 Sep 2026 | 04:33:29 PM'),
  csSeed(17,127,{name:'OpenDhi Sales Process',type:'Agency'},'Active','Pritam Rai','17 Sep 2026 | 04:33:02 PM'),
  csSeed(16,123,{name:'NF Agency Sales Process',type:'ADT'},'Active','Pardeep Singh','14 Apr 2026 | 07:29:15 PM'),
  csSeed(15,118,{name:'Zentact System',type:'Agency'},'Active','Pritam Rai','31 Oct 2022 | 07:20:18 PM'),
  csSeed(14,117,{name:'Sparkle Service',type:'Agency'},'Active','Pritam Rai','31 Oct 2022 | 07:20:18 PM'),
  csSeed(13,115,{name:'USA Sales Process',type:'Agency'},'Active','Sanyam Chaudhary','31 Oct 2022 | 07:20:18 PM'),
  csSeed(12,111,{name:'Classes',type:'Other'},'Active','Pardeep Singh','7 Apr 2020 | 12:49:06 PM'),
  csSeed(11,110,{name:'HealthCare',type:'Agency'},'Active','Pardeep Singh','23 Mar 2020 | 05:40:18 PM'),
  csSeed(10,109,{name:'VRM Process',type:'Other'},'Active','Pardeep Singh','1 Nov 2019 | 11:07:30 AM'),
  csSeed(9,108,{name:'Consulting',type:'Other'},'Removed','Sanyam Singhal','16 May 2019 | 03:29:57 PM'),
  csSeed(8,107,{name:'US Client Sales',type:'Agency'},'Active','Namarta','25 Mar 2019 | 10:25:00 AM'),
  csSeed(7,104,{name:'Online Entry',type:'Other'},'Active','Pritam Rai','26 Oct 2018 | 01:42:26 PM'),
  csSeed(6,103,{name:'Project Process',type:'Other'},'Removed','Pritam Rai','26 Oct 2018 | 01:04:36 PM'),
  csSeed(5,102,{name:'Jobseeker Visa Process',type:'Other'},'Active','Pritam Rai','26 Oct 2018 | 01:04:19 PM'),
  csSeed(4,101,{name:'Transfer Process',type:'Other'},'Active','Pritam Rai','26 Oct 2018 | 01:04:01 PM'),
  csSeed(3,100,{name:'Placement Process',type:'Other'},'Active','Pritam Rai','26 Oct 2018 | 01:03:03 PM'),
  csSeed(2,79,{name:'Client International Recruitment Process',type:'Agency'},'Active','Pritam Rai','20 Jan 2018 | 08:07:30 AM'),
  csSeed(1,78,{name:'Agency Sales Process',type:'Agency'},'Active','Pritam Rai','20 Jan 2018 | 08:06:40 AM')
];
function csProcUse(name){
  const n=function(list){return (list||[]).filter(function(r){return r.status!=='Deleted'&&r.process===name;}).length;};
  return n(typeof cliData!=='undefined'?cliData:null)+n(typeof FIN!=='undefined'&&FIN.deal?FIN.deal.data:null)+n(typeof FIN!=='undefined'&&FIN.adt?FIN.adt.data:null);
}
csReg({page:'cs-sales-processes',pre:'spr',title:'Sales Processes',noun:'Sales Process',plural:'sales processes',data:csSprData,kp:'SP-',icon:SK_ICO.layers,
  tiles:['Active','Removed'],moves:CS_RM,labels:CS_RM_LABELS,searchPh:'Search',
  hay:function(r){return r.name+' '+r.type;},meta:function(r){return [r.type];},
  filters:[{id:'type',ph:'All Types',opts:function(){return CS_PROC_TYPES;},get:function(r){return r.type;}}],
  cols:[
    {h:'Sales Process',td:function(r){return finMain(r.name,r.keyStr,true);}},
    {h:'Type',td:function(r){return finPlain(r.type);}},
    {h:'In Use',num:true,td:function(r){const n=csProcUse(r.name);return finPlain(String(n),n===1?'client or deal':'clients and deals');}},
    csCreated()
  ],
  detail:function(r){return axField(SK_ICO.layers,'Sales Process',sbEsc(r.name))+axField(EC_ICO.tag,'Process Type',r.type)
    +axField(AX_ICO.fHash,'In Use',csProcUse(r.name)+' clients and deals')
    +axField(EC_ICO.tag,'Deal Questions',(typeof qnFor==='function'?qnFor(r.name).length:0)+' asked on its deals');},
  form:[
    {k:'name',label:'Sales Process',kind:'text',req:true,ph:'Add New Sales Process'},
    {k:'type',label:'Process Type',kind:'seg',req:true,opts:function(){return CS_PROC_TYPES;}}
  ],
  check:function(d,self){if(csTwin(csSprData,self,function(r){return csSame(r.name,d.name);}))return ['This sales process exists','Restore it from Logs if it was removed.'];return null;},
  blank:function(){return {name:'',type:'Agency'};},
  draftOf:function(r){return {name:r.name,type:r.type};},
  make:function(d){return {name:d.name,type:d.type};},
  addSub:'A sales process clients and deals are run under. Deal Questions can be set per process.'
});
CS_FEEDS.push(function(){
  csFeedList(typeof QN_SALES!=='undefined'?QN_SALES:null,csSprData);
  csFeedList(typeof CRM_PROCESSES!=='undefined'?CRM_PROCESSES:null,csSprData.filter(function(r){return r.type!=='Other';}));
});

/* ── Service Groups (old Service Groups; its listing was empty) ── */
const csSgpData=[
  csSeed(7,7,{name:'Sub Contracting',entity:'Open Dhi Private Limited'},'Active','Pritam Rai','14 Sep 2022 | 10:00:00 AM'),
  csSeed(6,6,{name:'Staffing',entity:'Open Dhi Private Limited'},'Active','Pritam Rai','14 Sep 2022 | 10:00:00 AM'),
  csSeed(5,5,{name:'EOR',entity:'Open Dhi Private Limited'},'Active','Pritam Rai','14 Sep 2022 | 10:00:00 AM'),
  csSeed(4,4,{name:'Recruitment',entity:'Open Dhi Private Limited'},'Active','Pritam Rai','14 Sep 2022 | 10:00:00 AM'),
  csSeed(3,3,{name:'Payroll Outsourcing',entity:'Open Dhi Private Limited'},'Active','Pritam Rai','14 Sep 2022 | 10:00:00 AM'),
  csSeed(2,2,{name:'Training',entity:'Open Dhi Private Limited'},'Active','Pritam Rai','14 Sep 2022 | 10:00:00 AM'),
  csSeed(1,1,{name:'Classes',entity:'Open Dhi Private Limited'},'Active','Pritam Rai','14 Sep 2022 | 10:00:00 AM')
];
csReg({page:'cs-service-groups',pre:'sgp',title:'Service Groups',noun:'Service Group',plural:'service groups',data:csSgpData,kp:'SG-',icon:SK_ICO.briefcase,
  hay:function(r){return r.name+' '+r.entity;},searchPh:'Search',
  filters:[{id:'ent',ph:'All Entities',opts:function(){return csNames(csEntData);},get:function(r){return r.entity;}}],
  cols:[{h:'Service Group',td:function(r){return finMain(r.name,r.keyStr);}},{h:'Entity',td:function(r){return finPlain(sbEsc(r.entity));}},csCreated()],
  detail:function(r){return axField(SK_ICO.briefcase,'Service Group',sbEsc(r.name))+axField(AX_ICO.fBuild,'Entity',sbEsc(r.entity));},
  form:[
    {k:'name',label:'Service Group',kind:'text',req:true,ph:'Add New Service Group'},
    {k:'entity',label:'Entity',kind:'sel',req:true,opts:function(){return csNames(csEntData);}}
  ],
  check:function(d,self){if(csTwin(csSgpData,self,function(r){return csSame(r.name,d.name)&&r.entity===d.entity;}))return ['This service group exists'];return null;},
  blank:function(){return {name:'',entity:FIN_ENTITY};},
  draftOf:function(r){return {name:r.name,entity:r.entity};},make:function(d){return {name:d.name,entity:d.entity};},
  addSub:'A line of service a client or VRM deal is filed under.'
});
CS_FEEDS.push(function(){
  csFeedList(typeof CRM_SVC!=='undefined'?CRM_SVC:null,csSgpData);
  csFeedList(typeof VRM_SVC!=='undefined'?VRM_SVC:null,csSgpData.filter(function(r){return ['Sub Contracting','Training','Classes'].indexOf(r.name)>=0||r.key>7;}));
});

/* ── Sectors (old Add Sector + All Sector: Portal Admin / Agency) ── */
const CS_PORTALS=['Admin','Agency'];
const csSecData=[
  csSeed(12,28,{name:'Hospital',portal:'Admin'},'Active','Tarak Swain','8 Jul 2025 | 05:24:01 PM'),
  csSeed(11,23,{name:'QA',portal:'Admin'},'Active','Pardeep Singh','7 Oct 2024 | 05:55:39 PM'),
  csSeed(10,11,{name:'Construction',portal:'Admin'},'Active','Simranjit Kaur','29 May 2019 | 12:24:16 PM'),
  csSeed(9,9,{name:'Telecommunications & Technology',portal:'Admin'},'Active','Pardeep Singh','10 Jan 2019 | 12:40:21 PM'),
  csSeed(8,8,{name:'Retail & Fast Moving Consumer Goods',portal:'Admin'},'Active','Pardeep Singh','10 Jan 2019 | 12:40:13 PM'),
  csSeed(7,7,{name:'Public Sector',portal:'Admin'},'Active','Pardeep Singh','10 Jan 2019 | 12:40:04 PM'),
  csSeed(6,6,{name:'Pharmaceutical & Life Sciences',portal:'Admin'},'Active','Pardeep Singh','10 Jan 2019 | 12:39:57 PM'),
  csSeed(5,5,{name:'Not for Profit Sector',portal:'Admin'},'Active','Pardeep Singh','10 Jan 2019 | 12:39:51 PM'),
  csSeed(4,4,{name:'Manufacturing & Automotive',portal:'Admin'},'Active','Pardeep Singh','10 Jan 2019 | 12:39:44 PM'),
  csSeed(3,3,{name:'Energy & Utilities',portal:'Admin'},'Active','Pardeep Singh','10 Jan 2019 | 12:39:33 PM'),
  csSeed(2,2,{name:'Banking & Financial Services',portal:'Agency'},'Active','Pardeep Singh','10 Jan 2019 | 12:39:20 PM'),
  csSeed(1,1,{name:'Education',portal:'Agency'},'Inactive','Pardeep Singh','10 Jan 2019 | 12:39:10 PM')
];
csReg({page:'cs-sectors',pre:'sec',title:'Sectors',noun:'Sector',plural:'sectors',data:csSecData,kp:'SEC-',icon:SK_ICO.globe,
  hay:function(r){return r.name+' '+r.portal;},searchPh:'Search',meta:function(r){return [r.portal+' portal'];},
  filters:[{id:'portal',ph:'All Portals',opts:function(){return CS_PORTALS;},get:function(r){return r.portal;}}],
  cols:[{h:'Sector',td:function(r){return finMain(r.name,r.keyStr,true);}},{h:'Portal',td:function(r){return finPlain(r.portal);}},csCreated()],
  detail:function(r){return axField(SK_ICO.globe,'Industry Sector',sbEsc(r.name))+axField(EC_ICO.tag,'Portal',r.portal);},
  form:[
    {k:'name',label:'Industry Sector',kind:'text',req:true,ph:'Sector Name'},
    {k:'portal',label:'Portal',kind:'seg',req:true,opts:function(){return CS_PORTALS;}}
  ],
  check:function(d,self){if(csTwin(csSecData,self,function(r){return csSame(r.name,d.name);}))return ['This sector exists'];return null;},
  blank:function(){return {name:'',portal:'Admin'};},draftOf:function(r){return {name:r.name,portal:r.portal};},make:function(d){return {name:d.name,portal:d.portal};},
  addSub:'An industry sector clients are filed under.'
});
CS_FEEDS.push(function(){csFeedList(typeof CRM_INDUSTRIES!=='undefined'?CRM_INDUSTRIES:null,csSecData);});

/* ── Deal Tags (old Deal Tag List New: a skill's tags, approved one by one) ──
   A row is a skill that has tags. Its status is worked out from the tags:
   none approved = Pending, some = In Progress, all = Approved. */
const CS_SKILL_CATS=['Category01 (Adobe)','Category02 (Amazon)','Category03 (Apache)','Category09 (Google)','Category10 (IBM)','Category14 (Microsoft)','Category15 (Oracle)','Category18 (Salesforce)','Category23 (SAP Technical1)','Category26 (Newforce Java)'];
function csTg(names,approved){return names.map(function(n,i){return {name:n,status:i<(approved||0)?'Approved':'Pending'};});}
const csTagData=[
  csSeed(10,2483,{name:'Scrum',cat:'Category14 (Microsoft)',tags:csTg(['scrum','agile','sprint','scrum master','kanban','jira'],3)},'Active','Pritam Rai','4 Feb 2026 | 10:00:00 AM'),
  csSeed(9,2924,{name:'Product Owner (PO)',cat:'Category14 (Microsoft)',tags:csTg(['product owner','backlog','roadmap','stakeholders'])},'Active','Pritam Rai','3 Feb 2026 | 10:00:00 AM'),
  csSeed(8,494,{name:'Apache Maven',cat:'Category03 (Apache)',tags:csTg(['maven','build','java','pom'])},'Active','Pritam Rai','2 Feb 2026 | 10:00:00 AM'),
  csSeed(7,40,{name:'Adobe After Effects',cat:'Category01 (Adobe)',tags:csTg(['after effects','motion graphics','vfx'],3)},'Active','Pritam Rai','2 Feb 2026 | 09:00:00 AM'),
  csSeed(6,408,{name:'Adobe Illustrator',cat:'Category01 (Adobe)',tags:csTg(['illustrator','vector','logo design'])},'Active','Pritam Rai','1 Feb 2026 | 10:00:00 AM'),
  csSeed(5,3300,{name:'ActiveVOS',cat:'Category10 (IBM)',tags:csTg(['activevos','bpm'])},'Active','Pritam Rai','1 Feb 2026 | 09:00:00 AM'),
  csSeed(4,1984,{name:'Active Directory',cat:'Category14 (Microsoft)',tags:csTg(['active directory','ldap','group policy','azure ad'])},'Active','Pritam Rai','31 Jan 2026 | 10:00:00 AM'),
  csSeed(3,2625,{name:'ABAP',cat:'Category23 (SAP Technical1)',tags:csTg(['abap','sap','reports','bapi'])},'Active','Pritam Rai','31 Jan 2026 | 09:00:00 AM'),
  csSeed(2,2588,{name:'Ab Initio',cat:'Category25 (Newforce Data)',tags:csTg(['ab initio','etl','data warehouse'])},'Active','Pritam Rai','30 Jan 2026 | 10:00:00 AM'),
  csSeed(1,9,{name:'3ds Max',cat:'Category05 (Autodesk)',tags:csTg(['3d','3ds','design','google','manufacturing','max','modelling','sketchup'],1)},'Active','Pritam Rai','30 Jan 2026 | 09:00:00 AM')
];
function csTagStatus(r){const a=r.tags.filter(function(t){return t.status==='Approved';}).length;return !r.tags.length||!a?'Pending':a===r.tags.length?'Approved':'In Progress';}
csTagData.forEach(function(r){r.status=csTagStatus(r);});
function csTagSkills(self){
  const have=csLive(csTagData).filter(function(r){return r!==self;}).map(function(r){return r.name;});
  return (typeof skillsData!=='undefined'?skillsData:[]).filter(function(s){return s.status!=='Deleted';}).map(function(s){return s.name;})
    .filter(function(n,i,a){return a.indexOf(n)===i&&have.indexOf(n)<0;});
}
function csTagSplit(t){return String(t||'').split(/[,\n]/).map(function(x){return x.trim().toLowerCase();}).filter(function(x,i,a){return x&&a.indexOf(x)===i;});}
function csTagSet(id,i,act){
  const r=finRec('dtg',id);if(!r||!r.tags[i])return;
  const t=r.tags[i],st=stampNow();finSeedLogs('dtg',r);
  if(act==='approve')t.status='Approved';else r.tags.splice(i,1);
  const was=r.status;r.status=csTagStatus(r);
  r.logs.unshift({date:st.date,time:st.time,user:CURRENT_USER,status:r.status,action:'Tag "'+t.name+'" '+(act==='approve'?'approved':'removed')+'.'+(was!==r.status?' Now '+r.status+'.':'')});
  renderADTPage();showToast(act==='approve'?'Tag approved':'Tag removed','success','"'+t.name+'" on '+r.name+'.');
}
function csTagAdd(id){
  const r=finRec('dtg',id),el=document.getElementById('dtg-new-tag');if(!r||!el)return;
  const add=csTagSplit(el.value).filter(function(n){return !r.tags.some(function(t){return t.name===n;});});
  if(!add.length){showToast('Type a new tag first','error','Separate several with commas.');el.focus();return;}
  const st=stampNow();finSeedLogs('dtg',r);
  add.forEach(function(n){r.tags.push({name:n,status:'Pending'});});r.status=csTagStatus(r);
  r.logs.unshift({date:st.date,time:st.time,user:CURRENT_USER,status:r.status,action:add.length+' tag'+(add.length===1?'':'s')+' added: '+add.join(', ')+'.'});
  renderADTPage();showToast('Tags added','success',add.length+' waiting for approval.');
}
function csTagAll(id){
  const r=finRec('dtg',id);if(!r)return;const n=r.tags.filter(function(t){return t.status!=='Approved';});if(!n.length)return;
  const st=stampNow();finSeedLogs('dtg',r);n.forEach(function(t){t.status='Approved';});r.status=csTagStatus(r);
  r.logs.unshift({date:st.date,time:st.time,user:CURRENT_USER,status:r.status,action:n.length+' tag'+(n.length===1?'':'s')+' approved together.'});
  renderADTPage();showToast('All tags approved','success',r.name);
}
finReg({page:'cs-deal-tags',pre:'dtg',title:'Deal Tags',noun:'Skill Tags',plural:'skills',data:csTagData,
  keyOf:function(r){return 'SK-'+r.key;},name:function(r){return r.name;},
  hay:function(r){return [r.name,r.cat].concat(r.tags.map(function(t){return t.name;})).join(' ');},searchPh:'Search',
  start:'Pending',tiles:['Pending','In Progress','Approved'],
  /* The status follows the tags, so Logs offers no move - the Tags tab is where it changes. */
  moves:{'Pending':[],'In Progress':[],'Approved':[],'Deleted':[]},labels:{},
  logSub:function(){return 'The status follows the tags: approve them on the Tags tab.';},
  filters:[{id:'cat',ph:'All Skill Categories',opts:function(){return csLive(csTagData).map(function(r){return r.cat;}).filter(function(v,i,a){return a.indexOf(v)===i;}).sort();},get:function(r){return r.cat;}}],
  cols:[
    {h:'Skill',td:function(r){return finMain(r.name,r.keyStr);}},
    {h:'Skill Category',td:function(r){return finPlain(sbEsc(r.cat));}},
    {h:'Tags',num:true,td:function(r){const a=r.tags.filter(function(t){return t.status==='Approved';}).length;return finPlain(String(r.tags.length),a+' approved');}},
    {h:'Tag Names',td:function(r){return '<div class="lp-c-plain ax-c-trunc">'+sbEsc(r.tags.map(function(t){return t.name;}).join(', '))+'</div>';}}
  ],
  hero:function(r){return {icon:EC_ICO.tags,meta:[r.keyStr,r.cat]};},
  detail:function(r){const a=r.tags.filter(function(t){return t.status==='Approved';}).length;
    return axField(SK_ICO.award,'Skill',sbEsc(r.name))+axField(EC_ICO.tag,'Skill Category',sbEsc(r.cat))
      +axField(AX_ICO.fHash,'Tags',r.tags.length+' in all')+axField(AX_ICO.fCheck,'Approved',a+' of '+r.tags.length);},
  tabs:[{id:'tags',label:function(r){return 'Tags ('+r.tags.length+')';},html:function(r){
    const pend=r.tags.filter(function(t){return t.status!=='Approved';}).length;
    return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Tags</span><span class="ax-count">'+pend+' waiting</span></div>'
      +finTable(['#','Tag','Status','Action'],r.tags.map(function(t,i){
        return [String(i+1),sbEsc(t.name),axBadge(statusTone(t.status),t.status),
          '<div class="fin-kid-btns" style="margin:0;justify-content:flex-start">'+(t.status!=='Approved'?'<button class="btn-outline btn-sm" onclick="csTagSet('+r.id+','+i+',\'approve\')">Approve</button>':'')
          +'<button class="btn-outline btn-sm" onclick="csTagSet('+r.id+','+i+',\'remove\')">Remove</button></div>'];}),'No tags yet.')
      +'<div class="ep-form-group" style="margin-top:16px"><label class="ep-form-label" for="dtg-new-tag">Add Tags</label>'
      +'<input class="ep-form-input" id="dtg-new-tag" placeholder="e.g. agile, sprint planning"><div class="fin-note">Separate several with commas. New tags wait for approval.</div></div>'
      +'<div class="fin-kid-btns">'+(pend?'<button class="btn-outline" onclick="csTagAll('+r.id+')">Approve All</button>':'')+'<button class="btn-primary" onclick="csTagAdd('+r.id+')">Add Tags</button></div>';
  }}],
  form:[
    {k:'name',label:'Skill',kind:'sel',req:true,opts:function(d){return csTagSkills(null);},ph:'Select Skill',edit:false},
    {k:'cat',label:'Skill Category',kind:'sel',req:true,opts:function(){return CS_SKILL_CATS;}},
    {k:'tags',label:'Tags',kind:'area',req:true,full:true,ph:'agile, sprint, scrum master',edit:false,note:function(){return 'Separate with commas. Each tag waits for approval.';}}
  ],
  check:function(d,self){if(!self&&!csTagSplit(d.tags).length)return ['Add at least one tag'];return null;},
  blank:function(){return {name:'',cat:'',tags:''};},
  draftOf:function(r){return {name:r.name,cat:r.cat,tags:''};},
  make:function(d,self){if(self)return {cat:d.cat};
    const tags=csTagSplit(d.tags).map(function(n){return {name:n,status:'Pending'};});return {name:d.name,cat:d.cat,tags:tags};},
  addSub:'Search tags for a skill, used to match deals to it. Each tag is approved before it is used.'
});

/* ── Assignments (old Assignment Details + Add Assignment) ── */
const CS_ASG_TYPES=['Skill Category','Vendor Category','Skill Group'];
const CS_TEAMS=['Delivery Hyderabad','Delivery Management Hyderabad','CRM-Delivery Team (Reporting)','CRM-Sales Team (Reporting)','CRM-Lead Generation Team','Sales Hyderabad','Sales Punjab','Lead Generation Punjab','Finance Hyderabad','Green Channel Team','Skill Approval Team'];
const CS_RMS=['RM1','RM2','RM3'];
const CS_ADMINS=['Shashi Kumar','Nikhileshwar Reddy','Shashi Gudikandula','Dinesh Kalyanprasad','Anurag Sahay','Kalyan Orchu','Orchu Karthik','Sanjay Krishna','Mohammedafroze Pasha','Tarak Swain','Pritam Rai'];
const csAsgData=[
  csSeed(12,612,{admin:'Shashi Kumar',team:'Delivery Hyderabad',type:'Skill Group',cat:'',rm:'RM3',reFrom:''},'Active','Pritam Rai','12 Jan 2026 | 10:00:00 AM'),
  csSeed(11,611,{admin:'Nikhileshwar Reddy',team:'Delivery Hyderabad',type:'Skill Group',cat:'',rm:'RM2',reFrom:''},'Active','Pritam Rai','12 Jan 2026 | 09:50:00 AM'),
  csSeed(10,610,{admin:'Nikhileshwar Reddy',team:'CRM-Delivery Team (Reporting)',type:'Skill Group',cat:'',rm:'',reFrom:''},'Active','Pritam Rai','12 Jan 2026 | 09:40:00 AM'),
  csSeed(9,609,{admin:'Shashi Gudikandula',team:'CRM-Delivery Team (Reporting)',type:'Skill Group',cat:'',rm:'',reFrom:''},'Active','Pritam Rai','11 Jan 2026 | 10:00:00 AM'),
  csSeed(8,608,{admin:'Dinesh Kalyanprasad',team:'Delivery Hyderabad',type:'Skill Group',cat:'',rm:'RM2',reFrom:''},'Active','Pritam Rai','11 Jan 2026 | 09:00:00 AM'),
  csSeed(7,607,{admin:'Dinesh Kalyanprasad',team:'Delivery Management Hyderabad',type:'Skill Category',cat:'Category14 (Microsoft)',rm:'RM2',reFrom:''},'Active','Pritam Rai','10 Jan 2026 | 10:00:00 AM'),
  csSeed(6,606,{admin:'Anurag Sahay',team:'Delivery Hyderabad',type:'Skill Group',cat:'',rm:'RM3',reFrom:''},'Active','Pritam Rai','10 Jan 2026 | 09:00:00 AM'),
  csSeed(5,605,{admin:'Anurag Sahay',team:'CRM-Delivery Team (Reporting)',type:'Skill Group',cat:'',rm:'',reFrom:'Shashi Kumar'},'Active','Pritam Rai','9 Jan 2026 | 10:00:00 AM'),
  csSeed(4,604,{admin:'Kalyan Orchu',team:'CRM-Delivery Team (Reporting)',type:'Vendor Category',cat:'',rm:'',reFrom:''},'Active','Pritam Rai','9 Jan 2026 | 09:00:00 AM'),
  csSeed(3,603,{admin:'Orchu Karthik',team:'Delivery Hyderabad',type:'Skill Group',cat:'',rm:'RM3',reFrom:''},'Active','Pritam Rai','8 Jan 2026 | 10:00:00 AM'),
  csSeed(2,602,{admin:'Sanjay Krishna',team:'Delivery Hyderabad',type:'Skill Category',cat:'Category15 (Oracle)',rm:'RM3',reFrom:''},'Inactive','Pritam Rai','8 Jan 2026 | 09:00:00 AM'),
  csSeed(1,601,{admin:'Mohammedafroze Pasha',team:'Delivery Hyderabad',type:'Skill Group',cat:'',rm:'RM3',reFrom:''},'Active','Pritam Rai','7 Jan 2026 | 10:00:00 AM')
];
csReg({page:'cs-assignments',pre:'asg',title:'Assignments',noun:'Assignment',plural:'assignments',data:csAsgData,kp:'AS-',icon:AX_ICO.fUser,
  name:function(r){return r.admin+' · '+r.team;},
  hay:function(r){return [r.admin,r.team,r.type,r.cat,r.rm,r.reFrom].join(' ');},searchPh:'Search',
  meta:function(r){return [r.type].concat(r.rm?[r.rm]:[]);},
  filters:[
    {id:'team',ph:'All Teams',opts:function(){return CS_TEAMS;},get:function(r){return r.team;}},
    {id:'type',ph:'All Assign Types',opts:function(){return CS_ASG_TYPES;},get:function(r){return r.type;}},
    {id:'adm',ph:'All Admins',opts:function(){return CS_ADMINS;},get:function(r){return r.admin;}}
  ],
  cols:[
    {h:'Admin',td:function(r){const p=csPosOf(r.admin);return finMain(r.admin,p?p.keyStr:'No position',true);}},
    {h:'Assign Team',td:function(r){return finPlain(sbEsc(r.team));}},
    {h:'Assign Type',td:function(r){return finPlain(r.type,r.cat?sbEsc(r.cat):'');}},
    {h:'Position',td:function(r){return finPlain(r.rm);}},
    {h:'Re-assignment',td:function(r){return r.reFrom?finPlain('From '+sbEsc(r.reFrom)):'<div class="lp-c-plain is-none">—</div>';}}
  ],
  /* An assignment needs its admin to hold an active position. */
  blockMove:'Active',
  blockers:function(r){const p=csPosOf(r.admin);return p&&p.status==='Active'?[]:['an active position for '+r.admin];},
  blockMsg:function(r){return 'Activate is available once '+sbEsc(r.admin)+' holds an active position (Master Management › Positions).';},
  detail:function(r){const p=csPosOf(r.admin);
    return axField(AX_ICO.fUser,'Admin',sbEsc(r.admin)+(p?' <span class="ax-sub">'+finLink('pos',p)+'</span>':''))
      +axField(SK_ICO.layers,'Assign Team',sbEsc(r.team))
      +axField(EC_ICO.tag,'Assign Type',r.type)
      +axField(EC_ICO.tag,'Category',sbEsc(r.cat||'—'))
      +axField(AX_ICO.fHash,'Position',r.rm||'—')
      +axField(AX_ICO.fUser,'Re-assigned From',sbEsc(r.reFrom||'—'));},
  form:[
    {k:'team',label:'Team Type',kind:'sel',req:true,opts:function(){return CS_TEAMS;},ph:'Select Team'},
    {k:'admin',label:'Assign Admin',kind:'sel',req:true,opts:function(){return CS_ADMINS;},ph:'Select Admin',
      note:function(d){const p=csPosOf(d.admin);return d.admin&&!(p&&p.status==='Active')?'This admin has no active position yet - add it in Positions first.':'';}},
    {k:'type',label:'Assign Type',kind:'sel',req:true,hook:true,opts:function(){return CS_ASG_TYPES;},ph:'Select Type'},
    {k:'cat',label:'Skill Category',kind:'sel',req:function(d){return d.type==='Skill Category';},show:function(d){return d.type==='Skill Category';},hint:function(){return 'Only for Skill Category';},opts:function(){return CS_SKILL_CATS;}},
    {k:'rm',label:'Position',kind:'seg',opts:function(){return CS_RMS;},note:function(){return 'Reporting level within the team (optional).';}}
  ],
  onChange:function(d){if(d.type!=='Skill Category')d.cat='';},
  check:function(d,self){const p=csPosOf(d.admin);if(!(p&&p.status==='Active'))return ['No active position for '+d.admin,'Add one in Master Management › Positions first.'];
    if(csTwin(csAsgData,self,function(r){return r.status==='Active'&&r.admin===d.admin&&r.team===d.team;}))return [d.admin+' is already in '+d.team];return null;},
  blank:function(){return {team:'',admin:'',type:'',cat:'',rm:''};},
  draftOf:function(r){return {team:r.team,admin:r.admin,type:r.type,cat:r.cat,rm:r.rm};},
  /* Handing the assignment to another admin keeps who had it (old Re-assignment). */
  make:function(d,self){const o={team:d.team,admin:d.admin,type:d.type,cat:d.cat,rm:d.rm};if(self&&self.admin!==d.admin)o.reFrom=self.admin;else if(!self)o.reFrom='';return o;},
  addSub:'Puts an admin on a team for a skill category, vendor category or skill group.'
});

/* ── Positions (old Position List: an admin's position, made inactive from the red button) ── */
const csPosData=[
  csSeed(12,12332,{name:'Shashi Kumar',adminStatus:'Active'},'Active','Pritam Rai','2 Jan 2026 | 10:00:00 AM'),
  csSeed(11,12331,{name:'Nikhileshwar Reddy',adminStatus:'Active'},'Active','Pritam Rai','2 Jan 2026 | 10:00:00 AM'),
  csSeed(10,12330,{name:'Shashi Gudikandula',adminStatus:'Active'},'Active','Pritam Rai','2 Jan 2026 | 10:00:00 AM'),
  csSeed(9,12328,{name:'Dinesh Kalyanprasad',adminStatus:'Active'},'Active','Pritam Rai','2 Jan 2026 | 10:00:00 AM'),
  csSeed(8,12327,{name:'Anurag Sahay',adminStatus:'Active'},'Active','Pritam Rai','2 Jan 2026 | 10:00:00 AM'),
  csSeed(7,11879,{name:'Kalyan Orchu',adminStatus:'Active'},'Active','Pritam Rai','2 Jan 2026 | 10:00:00 AM'),
  csSeed(6,11862,{name:'Orchu Karthik',adminStatus:'Active'},'Active','Pritam Rai','2 Jan 2026 | 10:00:00 AM'),
  csSeed(5,11861,{name:'Sanjay Krishna',adminStatus:'Active'},'Inactive','Pritam Rai','2 Jan 2026 | 10:00:00 AM'),
  csSeed(4,11850,{name:'Mohammedafroze Pasha',adminStatus:'Active'},'Active','Pritam Rai','2 Jan 2026 | 10:00:00 AM'),
  csSeed(3,11848,{name:'Tarak Swain',adminStatus:'Active'},'Active','Pritam Rai','2 Jan 2026 | 10:00:00 AM')
];
function csPosOf(admin){return csLive(csPosData).find(function(p){return p.name===admin;})||null;}
csReg({page:'cs-positions',pre:'pos',title:'Positions',noun:'Position',plural:'positions',data:csPosData,kp:'P',icon:AX_ICO.fUser,searchPh:'Search',
  filters:[{id:'adm',ph:'All Admins',opts:function(){return csLive(csPosData).map(function(r){return r.name;});},get:function(r){return r.name;}}],
  cols:[
    {h:'Admin',td:function(r){return finMain(r.name,'Admin ID '+r.key);}},
    {h:'Admin Status',td:function(r){return finPlain(r.adminStatus);}},
    {h:'Assignments',num:true,td:function(r){return finPlain(String(csActive(csAsgData).filter(function(a){return a.admin===r.name;}).length),'active');}}
  ],
  /* A position with active assignments stays Active - move or end them first. */
  blockMove:'Inactive',
  blockers:function(r){const n=csActive(csAsgData).filter(function(a){return a.admin===r.name;}).length;return n?[n+' active assignment'+(n===1?'':'s')]:[];},
  logSub:function(r){return r.status==='Active'?'Make this position inactive (the admin can then be given no new assignments), and say why.':'Make this position active again, and say why.';},
  detail:function(r){return axField(AX_ICO.fUser,'Admin',sbEsc(r.name))+axField(AX_ICO.fHash,'Admin ID',String(r.key))
    +axField(EC_ICO.tag,'Admin Status',r.adminStatus)+axField(AX_ICO.fHash,r.status==='Active'?'Active Position':'Inactive Position',r.keyStr);},
  tabs:[{id:'asg',label:'Assignments',html:function(r){const a=csLive(csAsgData).filter(function(x){return x.admin===r.name;});
    return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Assignments</span><span class="ax-count">'+a.length+'</span></div>'
      +finTable(['Assignment','Team','Type','Status'],a.map(function(x){return [finLink('asg',x),sbEsc(x.team),x.type,axBadge(statusTone(x.status),x.status)];}),'No assignment yet.');}}],
  form:[{k:'name',label:'Admin',kind:'sel',req:true,opts:function(){return CS_ADMINS.filter(function(n){return !csPosOf(n);});},ph:'Select Admin',edit:false}],
  check:function(d,self){if(!self&&csPosOf(d.name))return [d.name+' already has a position'];return null;},
  blank:function(){return {name:''};},draftOf:function(r){return {name:r.name};},
  make:function(d,self){return self?{}:{name:d.name,adminStatus:'Active',key:csNextKey(csPosData)};},
  addSub:'Gives an admin a position, so they can be put on teams in Assignments.'
});

/* ══ FINANCE SETUP ══════════════════════════════════════════════════════════ */

/* ── Exp./Rev. For (old Add Exp./Rev. For + All Expense) - feeds a provision's
   Expense For / Revenue For, which was a guess until these screens. ── */
const csErfData=[
  csSeed(9,9,{name:'Us_Rev',type:'Revenue'},'Active','Pardeep Singh','4 Apr 2022 | 10:00:00 AM'),
  csSeed(8,8,{name:'Uk_Rev',type:'Revenue'},'Active','Pardeep Singh','4 Apr 2022 | 10:00:00 AM'),
  csSeed(7,7,{name:'Ind_Rev',type:'Revenue'},'Active','Pardeep Singh','4 Apr 2022 | 10:00:00 AM'),
  csSeed(6,6,{name:'Others',type:'Expense'},'Active','Pardeep Singh','4 Apr 2022 | 10:00:00 AM'),
  csSeed(5,5,{name:'IBT',type:'Expense'},'Active','Pardeep Singh','4 Apr 2022 | 10:00:00 AM'),
  csSeed(4,4,{name:'ICT',type:'Expense'},'Active','Pardeep Singh','4 Apr 2022 | 10:00:00 AM'),
  csSeed(3,3,{name:'Employee Expense',type:'Expense'},'Active','Pardeep Singh','4 Apr 2022 | 10:00:00 AM'),
  csSeed(2,2,{name:'Incentive',type:'Expense'},'Active','Pardeep Singh','4 Apr 2022 | 10:00:00 AM'),
  csSeed(1,1,{name:'Salary',type:'Expense'},'Active','Pardeep Singh','4 Apr 2022 | 10:00:00 AM')
];
csReg({page:'cs-exp-rev-for',pre:'erf',title:'Exp./Rev. For',noun:'Exp./Rev. For',plural:'entries',data:csErfData,kp:'ER-',icon:FIN_ICO.doc,
  hay:function(r){return r.name+' '+r.type;},meta:function(r){return [r.type];},
  filters:[{id:'type',ph:'All Types',opts:function(){return FIN_SIDES;},get:function(r){return r.type;}}],
  cols:[{h:'Name',td:function(r){return finMain(r.name,r.keyStr);}},{h:'Type',td:function(r){return finPlain(r.type,r.type==='Expense'?'Expense For on payables':'Revenue For on receivables');}},csCreated()],
  detail:function(r){return axField(FIN_ICO.doc,'Name',sbEsc(r.name))+axField(EC_ICO.tag,'Type',r.type)
    +axField(FIN_ICO.link,'Used On',r.type==='Expense'?'Provisions › Expense For':'Provisions › Revenue For');},
  form:[
    {k:'name',label:'Name',kind:'text',req:true,ph:'Enter Expense Name'},
    {k:'type',label:'Type',kind:'seg',req:true,opts:function(){return FIN_SIDES;}}
  ],
  check:function(d,self){if(csTwin(csErfData,self,function(r){return csSame(r.name,d.name)&&r.type===d.type;}))return ['This entry exists'];return null;},
  blank:function(){return {name:'',type:'Expense'};},draftOf:function(r){return {name:r.name,type:r.type};},make:function(d){return {name:d.name,type:d.type};},
  addSub:'What a provision is booked for. Expense entries show on payables, Revenue entries on receivables.'
});
CS_FEEDS.push(function(){
  csFeedList(typeof FIN_EXP_FOR!=='undefined'?FIN_EXP_FOR:null,csErfData.filter(function(r){return r.type==='Expense';}));
  csFeedList(typeof FIN_REV_FOR!=='undefined'?FIN_REV_FOR:null,csErfData.filter(function(r){return r.type==='Revenue';}));
});

/* ── NF Types (old NF Type Details + Add NF Type) ──
   The order part of an NF Type (ORDER_MMYYYY): for indirect bookings, the
   code a BP type books under (ICT, IBT...). Direct ones use the contract number. */
const CS_NF_BP=['Third Party','Admin','BP Entity','Entity-controlling','Group BP','Director','Statutory','Entity Bank'];
const csNftData=[
  csSeed(10,91,{bpType:'Third Party',orderType:'Multiple',prefix:'India',order:'TPV'},'Active','Pardeep Singh','12 Jan 2026 | 10:00:00 AM'),
  csSeed(9,90,{bpType:'Admin',orderType:'Multiple',prefix:'India',order:'ICT'},'Active','Pardeep Singh','4 Apr 2022 | 10:00:00 AM'),
  csSeed(8,89,{bpType:'BP Entity',orderType:'Multiple',prefix:'United Kingdom',order:'ICT'},'Active','Pardeep Singh','4 Apr 2022 | 10:00:00 AM'),
  csSeed(7,88,{bpType:'BP Entity',orderType:'Multiple',prefix:'Poland',order:'ICT'},'Active','Pardeep Singh','4 Apr 2022 | 10:00:00 AM'),
  csSeed(6,87,{bpType:'BP Entity',orderType:'Multiple',prefix:'India',order:'ICT'},'Active','Pardeep Singh','4 Apr 2022 | 10:00:00 AM'),
  csSeed(5,85,{bpType:'BP Entity',orderType:'Multiple',prefix:'United States',order:'ICTUS'},'Active','Pardeep Singh','4 Apr 2022 | 10:00:00 AM'),
  csSeed(4,82,{bpType:'Entity-controlling',orderType:'Multiple',prefix:'Poland',order:'ICT'},'Active','Pardeep Singh','4 Apr 2022 | 10:00:00 AM'),
  csSeed(3,81,{bpType:'Entity Bank',orderType:'Single',prefix:'India',order:'IBT'},'Active','Pardeep Singh','4 Apr 2022 | 10:00:00 AM'),
  csSeed(2,80,{bpType:'Statutory',orderType:'Single',prefix:'India',order:'STAT'},'Active','Pardeep Singh','4 Apr 2022 | 10:00:00 AM'),
  csSeed(1,79,{bpType:'Director',orderType:'Single',prefix:'India',order:'DIRC'},'Inactive','Pardeep Singh','4 Apr 2022 | 10:00:00 AM')
];
csReg({page:'cs-nf-types',pre:'nft',title:'NF Types',noun:'NF Type',plural:'NF types',data:csNftData,kp:'NF-',icon:FIN_ICO.plan,
  name:function(r){return r.order+' · '+r.bpType;},
  hay:function(r){return [r.order,r.bpType,r.prefix,r.orderType].join(' ');},searchPh:'Search',
  meta:function(r){return [r.prefix,r.orderType+' orders'];},
  filters:[
    {id:'bp',ph:'All BP Types',opts:function(){return CS_NF_BP;},get:function(r){return r.bpType;}},
    {id:'ot',ph:'All Order Types',opts:function(){return ['Single','Multiple'];},get:function(r){return r.orderType;}}
  ],
  cols:[
    {h:'Order ID',td:function(r){return finMain(r.order,r.keyStr);}},
    {h:'BP Type',td:function(r){return finPlain(r.bpType);}},
    {h:'Order Type',td:function(r){return finPlain(r.orderType);}},
    {h:'Prefix',td:function(r){return finPlain(sbEsc(r.prefix));}},
    {h:'Example',td:function(r){return finPlain(finNf(r.order,finToday()),'this month');}}
  ],
  detail:function(r){return axField(EC_ICO.tag,'BP Type',r.bpType)+axField(FIN_ICO.plan,'Order ID (NF Type)',r.order)
    +axField(EC_ICO.tag,'Order Type',r.orderType)+axField(AX_ICO.fPin,'Prefix',sbEsc(r.prefix))
    +axField(FIN_ICO.note,'How it reads','A booking this month reads <b>'+finNf(r.order,finToday())+'</b> - the order, then the month and year.',true);},
  form:[
    {k:'bpType',label:'BP Type',kind:'sel',req:true,opts:function(){return CS_NF_BP;},ph:'Select BP Type'},
    {k:'order',label:'Order ID (NF Type)',kind:'text',req:true,ph:'e.g. ICT'},
    {k:'orderType',label:'Order Type',kind:'seg',req:true,opts:function(){return ['Single','Multiple'];}},
    {k:'prefix',label:'Prefix',kind:'sel',req:true,opts:function(){return CS_COUNTRIES;}}
  ],
  check:function(d,self){if(!/^[A-Z0-9]{2,10}$/.test(String(d.order).toUpperCase()))return ['Order ID is 2 to 10 letters or digits','e.g. ICT, IBT, ICTUS'];
    if(csTwin(csNftData,self,function(r){return r.bpType===d.bpType&&r.prefix===d.prefix&&csSame(r.order,d.order);}))return ['This NF type exists'];return null;},
  blank:function(){return {bpType:'',order:'',orderType:'Multiple',prefix:'India'};},
  draftOf:function(r){return {bpType:r.bpType,order:r.order,orderType:r.orderType,prefix:r.prefix};},
  make:function(d){return {bpType:d.bpType,order:String(d.order).toUpperCase(),orderType:d.orderType,prefix:d.prefix};},
  addSub:'The order code a BP type books under. An NF Type reads ORDER_MMYYYY.'
});

/* ── Account Principles (old All Account Principle: the posting rules, a reference) ── */
const csAcpData=[
  csSeed(8,8,{topic:'Vendor / CBP / DBP / GBP / Statutory',entry:'Payment',fromSide:'Dr',toSide:'Cr',fromNote:'All Creditor GL will get debited',toNote:'Entity - Bank will get credit',example:'Entity is making a vendor payment'},'Active','System S','20 Jan 2022 | 10:00:00 AM'),
  csSeed(7,7,{topic:'Vendor / CBP / DBP / GBP / Statutory',entry:'Provision',fromSide:'Cr',toSide:'Dr',fromNote:'All Creditors will be credited',toNote:'Purchase GL (Entity - GL) will be debited',example:'Entity is making a vendor payment'},'Active','System S','20 Jan 2022 | 10:00:00 AM'),
  csSeed(6,6,{topic:'User',entry:'Payment',fromSide:'Dr',toSide:'Cr',fromNote:'Entity GL will get debited',toNote:'All Debitors will get credited',example:'Customer making payment to an entity'},'Active','System S','20 Jan 2022 | 10:00:00 AM'),
  csSeed(5,5,{topic:'User',entry:'Provision',fromSide:'Cr',toSide:'Dr',fromNote:'Sales Account (Entity - GL) will be credited',toNote:'All Debitors will be debited',example:'Customer making payment to an entity'},'Active','System S','20 Jan 2022 | 10:00:00 AM'),
  csSeed(4,4,{topic:'Liabilities / Loans',entry:'Payment',fromSide:'Dr',toSide:'Cr',fromNote:'All Creditor GL will get debited',toNote:'Entity - Bank will get credit',example:'Business taking loan for an entity'},'Active','System S','20 Jan 2022 | 10:00:00 AM'),
  csSeed(3,3,{topic:'Liabilities / Loans',entry:'Provision',fromSide:'Cr',toSide:'Dr',fromNote:'All Creditors will be credited',toNote:'Entity - GL will be debited',example:'Business taking loan for an entity'},'Active','System S','20 Jan 2022 | 10:00:00 AM'),
  csSeed(2,2,{topic:'Assets / Director',entry:'Payment',fromSide:'Dr',toSide:'Cr',fromNote:'All Creditors will be debited',toNote:'Bank will get credited',example:'Purchase of asset / director / group capital to an entity'},'Active','System S','20 Jan 2022 | 10:00:00 AM'),
  csSeed(1,1,{topic:'Assets / Director',entry:'Provision',fromSide:'Cr',toSide:'Dr',fromNote:'All Creditors will be credited',toNote:'Asset will be debited',example:'Purchase of asset / director / group capital to an entity'},'Active','System S','20 Jan 2022 | 10:00:00 AM')
];
csReg({page:'cs-acc-principles',pre:'acp',title:'Account Principles',noun:'Account Principle',plural:'principles',data:csAcpData,kp:'AP-',icon:FIN_ICO.vch,
  name:function(r){return r.topic+' · '+r.entry;},
  hay:function(r){return [r.topic,r.entry,r.fromNote,r.toNote,r.example].join(' ');},searchPh:'Search',
  meta:function(r){return [r.entry,'From '+r.fromSide+' · To '+r.toSide];},
  /* A reference: the tiles split it by entry type. */
  tiles:['Provision','Payment'],tileOf:function(r){return r.entry;},
  filters:[
    {id:'from',ph:'All From BP Cr/Dr',opts:function(){return ['Cr','Dr'];},get:function(r){return r.fromSide;}},
    {id:'to',ph:'All To BP Cr/Dr',opts:function(){return ['Cr','Dr'];},get:function(r){return r.toSide;}}
  ],
  cols:[
    {h:'Topic',td:function(r){return finMain(r.topic,r.keyStr+' · '+r.entry,true);}},
    {h:'From BP',td:function(r){return finPlain(r.fromSide,sbEsc(r.fromNote));}},
    {h:'To BP',td:function(r){return finPlain(r.toSide,sbEsc(r.toNote));}},
    {h:'Example',td:function(r){return '<div class="lp-c-plain ax-c-trunc">'+sbEsc(r.example)+'</div>';}}
  ],
  detail:function(r){return axField(EC_ICO.tag,'Topic',sbEsc(r.topic))+axField(EC_ICO.tag,'Entry Type',r.entry)
    +axField(FIN_ICO.vch,'From BP Cr/Dr',r.fromSide+' <span class="ax-sub">'+sbEsc(r.fromNote)+'</span>',true)
    +axField(FIN_ICO.vch,'To BP Cr/Dr',r.toSide+' <span class="ax-sub">'+sbEsc(r.toNote)+'</span>',true)
    +axField(FIN_ICO.note,'Example',sbEsc(r.example),true);},
  form:[
    {k:'topic',label:'Topic',kind:'text',req:true,ph:'e.g. Vendor / CBP'},
    {k:'entry',label:'Entry Type',kind:'seg',req:true,opts:function(){return ['Provision','Payment'];}},
    {k:'fromSide',label:'From BP Cr/Dr',kind:'seg',req:true,opts:function(){return ['Cr','Dr'];}},
    {k:'toSide',label:'To BP Cr/Dr',kind:'seg',req:true,opts:function(){return ['Cr','Dr'];}},
    {k:'fromNote',label:'From BP Comment',kind:'text',req:true,full:true,ph:'What happens to the From BP'},
    {k:'toNote',label:'To BP Comment',kind:'text',req:true,full:true,ph:'What happens to the To BP'},
    {k:'example',label:'Example',kind:'text',full:true,ph:'When this applies'}
  ],
  check:function(d){if(d.fromSide===d.toSide)return ['From and To cannot be on the same side','One is debited, the other credited.'];return null;},
  blank:function(){return {topic:'',entry:'Provision',fromSide:'Cr',toSide:'Dr',fromNote:'',toNote:'',example:''};},
  draftOf:function(r){return {topic:r.topic,entry:r.entry,fromSide:r.fromSide,toSide:r.toSide,fromNote:r.fromNote,toNote:r.toNote,example:r.example};},
  make:function(d){return {topic:d.topic,entry:d.entry,fromSide:d.fromSide,toSide:d.toSide,fromNote:d.fromNote,toNote:d.toNote,example:d.example};},
  addSub:'A posting rule: which side each partner sits on for a provision or a payment.'
});

/* ── BP Direct/Indirect (old All BP Direct/Indirect + Add) ── */
function csBpNames(){return (typeof finBpData!=='undefined'?finBpData:[]).filter(function(b){return b.status==='Approved'||b.status==='Active';}).map(function(b){return b.name;})
  .concat(['UK_NF Global Services Ltd_HSBC_EURO','UK_NF Global Services Ltd_BARCLAYS_EURO','ITALY_ADT ITALY S.R.L.S._TRANSFERWISE_EUR']).filter(function(v,i,a){return a.indexOf(v)===i;});}
const csBpdData=[
  csSeed(4,4,{bp:'Regus Workspaces',direct:'No',indirect:'Yes',receivable:'No',payable:'Yes',txn:'Expense'},'Active','Shaun Test1','2 Apr 2026 | 10:00:00 AM'),
  csSeed(3,3,{bp:'Helios Retail Pvt Ltd',direct:'Yes',indirect:'No',receivable:'Yes',payable:'No',txn:'Revenue'},'Active','Shaun Test1','2 Sep 2026 | 11:30:00 AM'),
  csSeed(2,2,{bp:'UK_NF Global Services Ltd_HSBC_EURO',direct:'Yes',indirect:'No',receivable:'No',payable:'Yes',txn:'Expense'},'Active','System S','20 Jan 2022 | 10:00:00 AM'),
  csSeed(1,1,{bp:'UK_NF Global Services Ltd_HSBC_EURO',direct:'Yes',indirect:'No',receivable:'Yes',payable:'Yes',txn:'Revenue'},'Active','System S','20 Jan 2022 | 10:00:00 AM')
];
function csYn(v){return v==='Yes'?'Yes':'<span class="is-none">No</span>';}
csReg({page:'cs-bp-direct',pre:'bpd',title:'BP Direct/Indirect',noun:'BP Direct/Indirect',plural:'entries',data:csBpdData,kp:'BD-',icon:FIN_ICO.bp,
  name:function(r){return r.bp+' · '+r.txn;},
  hay:function(r){return r.bp+' '+r.txn;},searchPh:'Search',meta:function(r){return [r.txn];},
  filters:[
    {id:'bp',ph:'All Business Partners',opts:function(){return csLive(csBpdData).map(function(r){return r.bp;}).filter(function(v,i,a){return a.indexOf(v)===i;});},get:function(r){return r.bp;}},
    {id:'txn',ph:'All Transaction Types',opts:function(){return FIN_SIDES;},get:function(r){return r.txn;}}
  ],
  cols:[
    {h:'Business Partner',td:function(r){return finMain(r.bp,r.keyStr+' · '+r.txn,true);}},
    {h:'Direct',td:function(r){return finPlain(csYn(r.direct));}},
    {h:'Indirect',td:function(r){return finPlain(csYn(r.indirect));}},
    {h:'Receivable',td:function(r){return finPlain(csYn(r.receivable));}},
    {h:'Payable',td:function(r){return finPlain(csYn(r.payable));}}
  ],
  detail:function(r){return axField(FIN_ICO.bp,'Business Partner',sbEsc(r.bp))+axField(EC_ICO.tag,'Transaction Type',r.txn)
    +axField(EC_ICO.tag,'Direct',r.direct)+axField(EC_ICO.tag,'Indirect',r.indirect)+axField(EC_ICO.tag,'Receivable',r.receivable)+axField(EC_ICO.tag,'Payable',r.payable);},
  form:[
    {k:'bp',label:'Business Partner',kind:'sel',req:true,opts:function(){return csBpNames();},ph:'Select Business Partner'},
    {k:'txn',label:'Transaction Type',kind:'seg',req:true,opts:function(){return FIN_SIDES;}},
    {k:'direct',label:'Direct',kind:'seg',req:true,opts:function(){return CS_YN;}},
    {k:'indirect',label:'Indirect',kind:'seg',req:true,opts:function(){return CS_YN;}},
    {k:'receivable',label:'Receivable',kind:'seg',req:true,opts:function(){return CS_YN;}},
    {k:'payable',label:'Payable',kind:'seg',req:true,opts:function(){return CS_YN;}}
  ],
  check:function(d,self){if(d.direct==='No'&&d.indirect==='No')return ['Pick Direct, Indirect or both'];
    if(d.receivable==='No'&&d.payable==='No')return ['Pick Receivable, Payable or both'];
    if(csTwin(csBpdData,self,function(r){return r.bp===d.bp&&r.txn===d.txn;}))return ['This partner already has a '+d.txn+' entry','Edit that one instead.'];return null;},
  blank:function(){return {bp:'',txn:'Expense',direct:'Yes',indirect:'Yes',receivable:'Yes',payable:'Yes'};},
  draftOf:function(r){return {bp:r.bp,txn:r.txn,direct:r.direct,indirect:r.indirect,receivable:r.receivable,payable:r.payable};},
  make:function(d){return {bp:d.bp,txn:d.txn,direct:d.direct,indirect:d.indirect,receivable:d.receivable,payable:d.payable};},
  addSub:'Whether a partner can be booked direct or indirect, and as receivable or payable, for expense or revenue.'
});

/* ── BP Fiscal Periods (old All BP Fiscal Direct/Indirect + Add) ──
   A partner's period and whether its books are open: Financial / Logistic
   Block stops new bookings. The status is the period status. */
const CS_PER_ST=['Current','Previous','Old'];
const csBpfData=[
  csSeed(5,5,{bp:'Helios Retail Pvt Ltd',month:'2026-11',from:'2026-04-01',to:'2027-03-31',period:'8',fin:'Unblock',log:'Unblock'},'Current','Shaun Test1','1 Nov 2026 | 10:00:00 AM'),
  csSeed(4,4,{bp:'Helios Retail Pvt Ltd',month:'2026-10',from:'2026-04-01',to:'2027-03-31',period:'7',fin:'Block',log:'Unblock'},'Previous','Shaun Test1','1 Oct 2026 | 10:00:00 AM'),
  csSeed(3,3,{bp:'UK_NF Global Services Ltd_HSBC_EURO',month:'2020-08',from:'2020-08-01',to:'2021-06-30',period:'1',fin:'Unblock',log:'Block'},'Old','System S','1 Aug 2020 | 10:00:00 AM'),
  csSeed(2,2,{bp:'UK_NF Global Services Ltd_BARCLAYS_EURO',month:'2020-07',from:'2020-07-01',to:'2021-06-30',period:'2',fin:'Unblock',log:'Block'},'Old','System S','1 Jul 2020 | 10:00:00 AM'),
  csSeed(1,1,{bp:'UK_NF Global Services Ltd_HSBC_EURO',month:'2020-07',from:'2020-07-01',to:'2021-06-30',period:'1',fin:'Unblock',log:'Block'},'Old','System S','1 Jul 2020 | 09:00:00 AM')
];
function csFyLabel(a,b){return a&&b?finMonthLabel(a.slice(0,7))+' - '+finMonthLabel(b.slice(0,7)):'—';}
csReg({page:'cs-bp-fiscal',pre:'bpf',title:'BP Fiscal Periods',noun:'BP Fiscal Period',plural:'periods',data:csBpfData,kp:'BF-',icon:AX_ICO.cal,
  name:function(r){return r.bp+' · '+finMonthLabel(r.month);},
  hay:function(r){return [r.bp,finMonthLabel(r.month),r.fin,r.log].join(' ');},searchPh:'Search',
  meta:function(r){return ['Period '+r.period,csFyLabel(r.from,r.to)];},
  start:'Current',tiles:CS_PER_ST,
  moves:{'Current':['Previous'],'Previous':['Old','Current'],'Old':['Previous'],'Deleted':[]},
  labels:{'Previous':'Move to Previous','Old':'Move to Old','Current':'Make Current'},
  path:{Previous:['Previous'],Old:['Previous','Old']},
  notes:function(r,st){return {Previous:'Next period opened.',Old:'Period closed for good.',Current:'Reopened.'}[st];},
  logSub:function(){return 'Move this period along (Current → Previous → Old), and say why.';},
  /* One Current period per partner. */
  blockMove:'Current',
  blockers:function(r){const c=csLive(csBpfData).find(function(x){return x!==r&&x.bp===r.bp&&x.status==='Current';});return c?[c.keyStr+' ('+finMonthLabel(c.month)+')']:[];},
  blockMsg:function(r,b){return 'Make Current is available once '+b[0]+' is no longer this partner\'s current period.';},
  filters:[
    {id:'bp',ph:'All Business Partners',opts:function(){return csLive(csBpfData).map(function(r){return r.bp;}).filter(function(v,i,a){return a.indexOf(v)===i;});},get:function(r){return r.bp;}},
    {id:'fin',ph:'All Financial Status',opts:function(){return ['Block','Unblock'];},get:function(r){return r.fin;}},
    {id:'log',ph:'All Logistic Status',opts:function(){return ['Block','Unblock'];},get:function(r){return r.log;}}
  ],
  cols:[
    {h:'Business Partner',td:function(r){return finMain(r.bp,r.keyStr,true);}},
    {h:'Month',td:function(r){return finPlain(finMonthLabel(r.month),'Period '+r.period);}},
    {h:'Fiscal Year',td:function(r){return finPlain(csFyLabel(r.from,r.to));}},
    {h:'Financial',td:function(r){return finPlain(r.fin==='Block'?'<b>Block</b>':'Unblock');}},
    {h:'Logistic',td:function(r){return finPlain(r.log==='Block'?'<b>Block</b>':'Unblock');}}
  ],
  detail:function(r){return axField(FIN_ICO.bp,'Business Partner',sbEsc(r.bp))+axField(AX_ICO.fCal,'Month / Year',finMonthLabel(r.month))
    +axField(AX_ICO.fCal,'Fiscal From',axDate(r.from))+axField(AX_ICO.fCal,'Fiscal To',axDate(r.to))
    +axField(AX_ICO.fHash,'Period',r.period)+axField(EC_ICO.tag,'Financial Status',r.fin)+axField(EC_ICO.tag,'Logistic Status',r.log);},
  form:[
    {k:'bp',label:'Business Partner',kind:'sel',req:true,opts:function(){return csBpNames();},ph:'Select Business Partner'},
    {k:'month',label:'Month / Year',kind:'sel',req:true,opts:function(){return FIN_MONTHS.map(finMonthLabel);},ph:'Select Month'},
    {k:'from',label:'Fiscal From',kind:'date',req:true},
    {k:'to',label:'Fiscal To',kind:'date',req:true},
    {k:'period',label:'Period',kind:'sel',req:true,opts:function(){return ['1','2','3','4','5','6','7','8','9','10','11','12'];},ph:'Select Period'},
    {k:'fin',label:'Financial Status',kind:'seg',req:true,opts:function(){return ['Unblock','Block'];}},
    {k:'log',label:'Logistic Status',kind:'seg',req:true,opts:function(){return ['Unblock','Block'];}}
  ],
  check:function(d,self){if(d.from&&d.to&&d.to<=d.from)return ['Fiscal To must be after Fiscal From'];
    const m=finMonthOf(d.month)||(self?self.month:'');
    if(csTwin(csBpfData,self,function(r){return r.bp===d.bp&&r.month===m;}))return ['This partner already has '+d.month];
    if(!self&&csLive(csBpfData).some(function(r){return r.bp===d.bp&&r.status==='Current';}))return ['This partner already has a Current period','Move it to Previous in its Logs first.'];
    return null;},
  blank:function(){return {bp:'',month:'',from:'2026-04-01',to:'2027-03-31',period:'',fin:'Unblock',log:'Unblock'};},
  draftOf:function(r){return {bp:r.bp,month:finMonthLabel(r.month),from:r.from,to:r.to,period:r.period,fin:r.fin,log:r.log};},
  make:function(d,self){return {bp:d.bp,month:finMonthOf(d.month)||(self?self.month:''),from:d.from,to:d.to,period:d.period,fin:d.fin,log:d.log};},
  addSub:'Opens a partner\'s fiscal period. A Block on Financial or Logistic stops new bookings for that side.'
});

/* ── Fiscal Calendar (old Finance Fiscal Period) ──
   Each calendar month with its UK and India period, read the same way the
   Accounting pages read them (finFyPeriod). + Add generates a whole year. */
const csFclData=[];
function csFclYear(y,by,at){
  for(let m=1;m<=12;m++){
    const ym=y+'-'+finPad(m,2),fy=finFyPeriod(ym);
    csFclData.push({id:csFclData.length+1,key:Number(y+finPad(m,2)),ym:ym,uk:fy,india:fy,status:'Open',createdBy:by||'System S',createdAt:at||'1 Jan '+y+' | 10:00:00 AM'});
  }
}
csFclYear(2026);
csFclData.forEach(function(r){if(r.ym<'2026-10')r.status='Closed';});
csFclData.reverse();
csReg({page:'cs-fiscal-calendar',pre:'fcl',title:'Fiscal Calendar',noun:'Fiscal Month',plural:'months',data:csFclData,icon:AX_ICO.cal,
  keyOf:function(r){return 'P'+String(r.key).slice(4)+'-'+String(r.key).slice(0,4);},
  name:function(r){return finMonthLabel(r.ym);},hay:function(r){return finMonthLabel(r.ym)+' '+r.uk;},searchPh:'Search',
  meta:function(r){return [r.uk];},
  start:'Open',tiles:['Open','Closed'],moves:{'Open':['Closed'],'Closed':['Open'],'Deleted':[]},labels:{'Closed':'Close Month','Open':'Reopen Month'},
  path:{Closed:['Closed']},notes:function(r,st){return {Closed:'Month closed.',Open:'Month reopened.'}[st];},
  logSub:function(r){return r.status==='Open'?'Close this month once its books are final, and say why.':'Reopen this month, and say why.';},
  filters:[{id:'yr',ph:'All Years',opts:function(){return csFclData.map(function(r){return r.ym.slice(0,4);}).filter(function(v,i,a){return a.indexOf(v)===i;});},get:function(r){return r.ym.slice(0,4);}}],
  order:function(l){return l.slice().sort(function(a,b){return a.ym<b.ym?1:-1;});},
  cols:[
    {h:'Calendar Month',td:function(r){return finMain(finMonthLabel(r.ym),finCalPeriod(r.ym));}},
    {h:'Calendar Year',td:function(r){return finPlain(r.ym.slice(0,4));}},
    {h:'UK Period',td:function(r){return finPlain(r.uk);}},
    {h:'India Period',td:function(r){return finPlain(r.india);}}
  ],
  detail:function(r){return axField(AX_ICO.fCal,'Calendar Month',finMonthLabel(r.ym))+axField(AX_ICO.fCal,'Calendar Period',finCalPeriod(r.ym))
    +axField(AX_ICO.fCal,'UK Fiscal Period',r.uk)+axField(AX_ICO.fCal,'India Fiscal Period',r.india)
    +axField(FIN_ICO.note,'Fiscal Year','UK and India both run April to March here, as the Accounting pages read them.',true);},
  form:[{k:'year',label:'Calendar Year',kind:'sel',req:true,opts:function(){const have=csFclData.map(function(r){return r.ym.slice(0,4);});return ['2025','2026','2027','2028'].filter(function(y){return have.indexOf(y)<0;});},ph:'Select Year'}],
  blank:function(){return {year:''};},draftOf:function(r){return {year:r.ym.slice(0,4)};},make:function(){return {};},
  addTitle:'Generate Fiscal Year',addBtn:'Generate 12 Months',
  submit:function(d){
    const st=stampNow(),at=axStamp(),before=csFclData.length;
    csFclYear(d.year,CURRENT_USER,at);
    csFclData.slice(before).forEach(function(r,i){r.id=before+i+1;r.keyStr=FIN.fcl.keyOf(r);r.logs=[{date:st.date,time:st.time,user:CURRENT_USER,status:'Open',action:'Generated with '+d.year+'.'}];});
    const s=FIN.fcl.st;s.modal=false;s.draft=null;s.statusF='';s.f={yr:d.year};
    renderADTPage();showToast('Year generated','success','12 months of '+d.year+' are Open.');
  },
  addSub:'Generates the twelve months of a calendar year with their UK and India periods.'
});

/* ── Header Numbers + Item Numbers (one listing, two entries) ──
   Every number the finance documents carry, read from the documents: a
   header number per document, an item number per line on it. */
const CS_NO_PAGES={'cs-header-numbers':'Header Numbers','cs-item-numbers':'Item Numbers'};
const CS_NO_LEVEL={'cs-header-numbers':'Header','cs-item-numbers':'Item'};
const CS_NO_SRC=[['fpl','Planning Number'],['fpv','Provision'],['fpy','Payment / Receipt'],['fvc','Voucher'],['fbk','Bank Line'],['ord','Order']];
const csNoData=[];
function csNoBuild(){
  const out=[];let id=0;
  CS_NO_SRC.forEach(function(s){const c=FIN[s[0]];if(!c)return;
    c.data.filter(function(r){return r.status!=='Deleted';}).forEach(function(r){
      id++;out.push({id:id,key:id,level:'Header',type:s[1],src:s[0],srcId:r.id,ref:r.keyStr,temp:'TMP-'+s[0].toUpperCase()+'-'+finPad(r.id,4),status:r.status,createdBy:r.createdBy,createdAt:r.createdAt});
      (Array.isArray(r.lines)?r.lines:[]).forEach(function(l,i){
        id++;out.push({id:id,key:id,level:'Item',type:s[1]+' Line',src:s[0],srcId:r.id,ref:r.keyStr+'/'+(i+1),temp:'TMP-'+s[0].toUpperCase()+'-'+finPad(r.id,4)+'-'+(i+1),status:r.status,createdBy:r.createdBy,createdAt:r.createdAt});});
    });});
  csNoData.length=0;out.forEach(function(r){r.keyStr=r.ref;csNoData.push(r);});
}
function csNoLevel(){return CS_NO_LEVEL[page]||'';}
finReg({page:'cs-doc-numbers',pre:'dno',title:'Document Numbers',noun:'Number',plural:'numbers',data:csNoData,
  keyOf:function(r){return r.ref;},name:function(r){return r.ref;},
  pages:CS_NO_PAGES,
  listed:function(r){const l=csNoLevel();return !l||r.level===l;},
  enter:function(pg){csNoBuild();const s=FIN.dno.st,l=CS_NO_LEVEL[pg]||'';if(s.scope!==l){s.scope=l;s.sel=null;s.f={};s.statusF='';}},
  hay:function(r){return [r.ref,r.temp,r.type].join(' ');},searchPh:'Search',
  start:'Pending',tiles:FIN_DOC_TILES,moves:{},labels:FIN_DOC_LABELS,
  logSub:function(){return 'A number follows its document - change the status on the document itself.';},
  filters:[{id:'type',ph:'All Types',opts:function(){return csNoData.filter(function(r){return r.level===(csNoLevel()||r.level);}).map(function(r){return r.type;}).filter(function(v,i,a){return a.indexOf(v)===i;});},get:function(r){return r.type;}}],
  cols:[
    {h:'Number',td:function(r){return finMain(r.ref,r.type);}},
    {h:'Temp ID',td:function(r){return finPlain(r.temp);}},
    {h:'Type Ref ID',td:function(r){const c=FIN[r.src],x=c?finRec(r.src,r.srcId):null;return x?finLink(r.src,x):finPlain(r.ref);}},
    csCreated()
  ],
  hero:function(r){return {icon:FIN_ICO.doc,meta:[r.level+' number',r.type]};},
  detail:function(r){const x=FIN[r.src]?finRec(r.src,r.srcId):null;
    return axField(FIN_ICO.doc,'Number',r.ref)+axField(AX_ICO.fHash,'Temp ID',r.temp)+axField(EC_ICO.tag,'Level',r.level)+axField(EC_ICO.tag,'Type',r.type)
      +axField(FIN_ICO.link,'Document',x?finLink(r.src,x):'—')
      +axField(FIN_ICO.note,'Where it comes from','Issued when the document was saved. It is read from the document, so it is never typed here.',true);},
  form:[],blank:function(){return {};},draftOf:function(){return {};},make:function(){return {};},canEdit:function(){return false;},
  addSub:''
});

/* ── Finance Workflow (old Finance Workflow): every approval step on the
   finance documents, read from their logs. ── */
const csFwfData=[];
function csFwfBuild(){
  const out=[];let id=0;
  CS_NO_SRC.forEach(function(s){const c=FIN[s[0]];if(!c)return;
    c.data.filter(function(r){return r.status!=='Deleted';}).forEach(function(r){
      finSeedLogs(s[0],r).forEach(function(l){id++;
        out.push({id:id,key:id,process:c.noun,src:s[0],srcId:r.id,ref:r.keyStr,status:l.status,comment:l.action||l.comment||'',createdBy:l.user,createdAt:l.date+' | '+(l.time||'')});});
    });});
  csFwfData.length=0;out.forEach(function(r){r.keyStr='WF-'+finPad(r.id,4);csFwfData.push(r);});
}
finReg({page:'cs-fin-workflow',pre:'fwf',title:'Finance Workflow',noun:'Workflow Step',plural:'steps',data:csFwfData,
  keyOf:function(r){return 'WF-'+finPad(r.id,4);},name:function(r){return r.ref+' · '+r.status;},
  enter:function(){csFwfBuild();},
  hay:function(r){return [r.ref,r.process,r.status,r.comment,r.createdBy].join(' ');},searchPh:'Search',
  start:'Pending',tiles:FIN_DOC_TILES,moves:{},labels:FIN_DOC_LABELS,
  logSub:function(){return 'A step is a record of what happened - change the status on the document itself.';},
  filters:[
    {id:'proc',ph:'All Processes',opts:function(){return csFwfData.map(function(r){return r.process;}).filter(function(v,i,a){return a.indexOf(v)===i;});},get:function(r){return r.process;}},
    {id:'adm',ph:'All Admins',opts:function(){return csFwfData.map(function(r){return r.createdBy;}).filter(function(v,i,a){return v&&a.indexOf(v)===i;});},get:function(r){return r.createdBy;}}
  ],
  cols:[
    {h:'Process',td:function(r){return finMain(r.process,r.keyStr);}},
    {h:'Ref ID',td:function(r){const x=FIN[r.src]?finRec(r.src,r.srcId):null;return x?finLink(r.src,x):finPlain(r.ref);}},
    {h:'Status Comment',td:function(r){return '<div class="lp-c-plain ax-c-trunc">'+sbEsc(r.comment||'—')+'</div>';}},
    csCreated()
  ],
  hero:function(r){return {icon:FIN_ICO.link,meta:[r.keyStr,r.process]};},
  detail:function(r){const x=FIN[r.src]?finRec(r.src,r.srcId):null;
    return axField(EC_ICO.tag,'Process',r.process)+axField(FIN_ICO.link,'Ref ID',x?finLink(r.src,x):r.ref)
      +axField(EC_ICO.tag,'Status',r.status)+axField(FIN_ICO.note,'Status Comment',sbEsc(r.comment||'—'),true);},
  form:[],blank:function(){return {};},draftOf:function(){return {};},make:function(){return {};},canEdit:function(){return false;},
  addSub:''
});

/* ══ CURRENCIES ═════════════════════════════════════════════════════════════ */

/* ── Group Currencies (old Group Currency) ── */
const CS_CUR_NAMES={INR:'Indian Rupee',GBP:'British Pound',EUR:'Euro',USD:'US Dollar',AUD:'Australian Dollar',AED:'UAE Dirham',SGD:'Singapore Dollar',SEK:'Swedish Krona',PLN:'Polish Zloty',NPR:'Nepalese Rupee',EGP:'Egyptian Pound',CAD:'Canadian Dollar',CHF:'Swiss Franc',JPY:'Japanese Yen',ZAR:'South African Rand'};
const csGcuData=[
  csSeed(5,6,{name:'INR'},'Active','Pardeep Singh','10 Mar 2022 | 05:35:06 PM'),
  csSeed(4,4,{name:'USD'},'Active','Sanyam Chaudhary','10 Mar 2022 | 05:29:55 PM'),
  csSeed(3,3,{name:'AUD'},'Active','Sanyam Chaudhary','10 Mar 2022 | 05:28:10 PM'),
  csSeed(2,2,{name:'GBP'},'Active','System S','20 Jan 2022 | 04:40:25 PM'),
  csSeed(1,1,{name:'EUR'},'Active','System S','20 Jan 2022 | 04:40:25 PM')
];
csReg({page:'cs-group-currencies',pre:'gcu',title:'Group Currencies',noun:'Group Currency',plural:'currencies',data:csGcuData,kp:'GC-',icon:AX_ICO.fCash,
  hay:function(r){return r.name+' '+(CS_CUR_NAMES[r.name]||'');},searchPh:'Search',meta:function(r){return [CS_CUR_NAMES[r.name]||''];},
  cols:[{h:'Currency',td:function(r){return finMain(r.name,CS_CUR_NAMES[r.name]||'');}},{h:'Group Reporting',td:function(r){return finPlain(r.name===FIN_GROUP_CUR?'Reporting currency':'—');}},csCreated()],
  detail:function(r){return axField(AX_ICO.fCash,'Currency',r.name+' <span class="ax-sub">'+(CS_CUR_NAMES[r.name]||'')+'</span>')
    +axField(EC_ICO.tag,'Group Reporting',r.name===FIN_GROUP_CUR?'Yes - group totals are shown in it':'No');},
  blockMove:'Inactive',blockers:function(r){return r.name===FIN_GROUP_CUR?['group reporting']:[];},
  blockMsg:function(){return 'The group reporting currency stays Active.';},
  form:[{k:'name',label:'Currency',kind:'sel',req:true,opts:function(){return CS_CURS;},ph:'Select Currency'}],
  check:function(d,self){if(csTwin(csGcuData,self,function(r){return r.name===d.name;}))return [d.name+' is already a group currency'];return null;},
  blank:function(){return {name:''};},draftOf:function(r){return {name:r.name};},make:function(d){return {name:d.name};},
  addSub:'A currency the group reports or trades in.'
});

/* ── Exchange Rates (old Entity Currency Exchange Rate: Basic + Date tabs = filters) ── */
const csFxrData=[];
(function(){
  const base={USD:84.32,GBP:107.15,EUR:91.48,AED:22.96,AUD:55.12,SGD:63.05,NPR:0.62,PLN:21.37};
  let id=0;
  ['2026-10','2026-11'].forEach(function(mo,mi){Object.keys(base).forEach(function(c){id++;
    const rate=Math.round(base[c]*(mi?1:0.992)*100)/100;
    csFxrData.push({id:id,key:id,base:'INR',cur:c,rate:rate,date:mo+'-01',status:mi?'Active':'Superseded',createdBy:'Prithvi Pal Chand',createdAt:finStamp(mo+'-01','09:30:00 AM')});});});
  csFxrData.reverse();
})();
function csFxPinned(base,cur,ym){
  return csLive(csFxrData).filter(function(r){return r.status==='Active'&&r.base===base&&r.cur===cur&&(!ym||r.date.slice(0,7)===ym);})
    .sort(function(a,b){return a.date<b.date?1:-1;})[0]||null;
}
csReg({page:'cs-fx-rates',pre:'fxr',title:'Exchange Rates',noun:'Exchange Rate',plural:'rates',data:csFxrData,kp:'FX-',icon:AX_ICO.fCash,
  name:function(r){return '1 '+r.cur+' = '+r.rate+' '+r.base;},
  hay:function(r){return [r.base,r.cur,r.rate,r.date].join(' ');},searchPh:'Search',
  meta:function(r){return [r.base+' → '+r.cur,axDate(r.date)];},
  tiles:['Active','Superseded'],moves:{'Active':['Superseded'],'Superseded':['Active'],'Deleted':[]},labels:{'Superseded':'Supersede','Active':'Make Active'},
  path:{Superseded:['Superseded']},notes:function(r,st){return {Superseded:'A newer rate replaced it.',Active:'Used again.'}[st];},
  logSub:function(){return 'Change whether this rate is the one used, and say why.';},
  filters:[
    {id:'base',ph:'All Base Currencies',opts:function(){return csLive(csFxrData).map(function(r){return r.base;}).filter(function(v,i,a){return a.indexOf(v)===i;});},get:function(r){return r.base;}},
    {id:'cur',ph:'All Currencies',opts:function(){return csLive(csFxrData).map(function(r){return r.cur;}).filter(function(v,i,a){return a.indexOf(v)===i;});},get:function(r){return r.cur;}},
    {id:'mon',ph:'All Months',opts:function(){return csLive(csFxrData).map(function(r){return finMonthLabel(r.date.slice(0,7));}).filter(function(v,i,a){return a.indexOf(v)===i;});},get:function(r){return finMonthLabel(r.date.slice(0,7));}}
  ],
  cols:[
    {h:'Pair',td:function(r){return finMain(r.base+' → '+r.cur,r.keyStr);}},
    {h:'Rate',num:true,td:function(r){return finPlain('1 '+r.cur+' = '+r.rate.toFixed(2)+' '+r.base);}},
    {h:'Rate Date',td:function(r){return finPlain(axDate(r.date));}},
    csCreated()
  ],
  detail:function(r){return axField(AX_ICO.fCash,'Base Currency',r.base)+axField(AX_ICO.fCash,'Currency',r.cur)
    +axField(AX_ICO.fHash,'Rate','1 '+r.cur+' = '+r.rate.toFixed(2)+' '+r.base)+axField(AX_ICO.fCal,'Rate Date',axDate(r.date));},
  form:[
    {k:'base',label:'Base Currency',kind:'sel',req:true,hook:true,opts:function(){return csLive(csEcuData).map(function(r){return r.from;}).filter(function(v,i,a){return a.indexOf(v)===i;});}},
    {k:'cur',label:'Currency',kind:'sel',req:true,opts:function(d){return csActive(csEcuData).filter(function(r){return r.from===d.base;}).map(function(r){return r.to;});},ph:'Select Currency',
      note:function(){return 'Only pairs that are Active in Entity Currencies.';}},
    {k:'rate',label:'Rate (base per 1 unit)',kind:'text',req:true,ph:'e.g. 84.32'},
    {k:'date',label:'Rate Date',kind:'date',req:true}
  ],
  check:function(d){if(!(parseFloat(d.rate)>0))return ['Rate must be a number above 0'];return null;},
  blank:function(){return {base:'INR',cur:'',rate:'',date:finToday()};},
  draftOf:function(r){return {base:r.base,cur:r.cur,rate:String(r.rate),date:r.date};},
  /* A new active rate for a pair and month supersedes the one it replaces. */
  make:function(d,self){
    csLive(csFxrData).forEach(function(x){if(x!==self&&x.status==='Active'&&x.base===d.base&&x.cur===d.cur&&x.date.slice(0,7)===d.date.slice(0,7)){x.status='Superseded';finSeedLogs('fxr',x);const st=stampNow();x.logs.unshift({date:st.date,time:st.time,user:CURRENT_USER,status:'Superseded',action:'Replaced by a newer rate for '+finMonthLabel(d.date.slice(0,7))+'.'});}});
    return {base:d.base,cur:d.cur,rate:Math.round(parseFloat(d.rate)*10000)/10000,date:d.date};},
  addSub:'The rate for a pair on a date. The latest Active rate of the month is the pinned rate shown on Entity Currencies.'
});

/* ── Entity Currencies (old Entity Currency: pairs an entity trades in; "Get" = the pinned rate) ── */
const csEcuData=[
  csSeed(9,30,{from:'INR',to:'SGD'},'Active','Pramod Panjiray','4 Feb 2024 | 10:00:00 AM'),
  csSeed(8,27,{from:'INR',to:'AED'},'Active','Kiran Chitta','1 Dec 2023 | 10:00:00 AM'),
  csSeed(7,20,{from:'INR',to:'AUD'},'Active','Prithvi Pal Chand','20 Jan 2022 | 10:00:00 AM'),
  csSeed(6,14,{from:'INR',to:'NPR'},'Active','Prithvi Pal Chand','20 Jan 2022 | 10:00:00 AM'),
  csSeed(5,6,{from:'INR',to:'PLN'},'Active','Prithvi Pal Chand','20 Jan 2022 | 10:00:00 AM'),
  csSeed(4,5,{from:'INR',to:'GBP'},'Active','Prithvi Pal Chand','20 Jan 2022 | 10:00:00 AM'),
  csSeed(3,4,{from:'INR',to:'EGP'},'Pending','Prithvi Pal Chand','20 Jan 2022 | 10:00:00 AM'),
  csSeed(2,3,{from:'INR',to:'EUR'},'Active','Prithvi Pal Chand','20 Jan 2022 | 10:00:00 AM'),
  csSeed(1,2,{from:'INR',to:'USD'},'Active','Prithvi Pal Chand','20 Jan 2022 | 10:00:00 AM')
];
function csEcuRates(r){return csLive(csFxrData).filter(function(x){return x.base===r.from&&x.cur===r.to;});}
csReg({page:'cs-entity-currencies',pre:'ecu',title:'Entity Currencies',noun:'Entity Currency',plural:'pairs',data:csEcuData,kp:'EC-',icon:AX_ICO.fCash,
  name:function(r){return r.from+' → '+r.to;},
  hay:function(r){return r.from+' '+r.to+' '+(CS_CUR_NAMES[r.to]||'');},searchPh:'Search',
  meta:function(r){return [CS_CUR_NAMES[r.to]||''];},
  start:'Pending',tiles:['Pending','Active','Inactive'],
  moves:{'Pending':['Active','Inactive'],'Active':['Inactive'],'Inactive':['Active'],'Deleted':[]},labels:{'Active':'Approve','Inactive':'Mark Inactive'},
  path:{Active:['Active'],Inactive:['Active','Inactive']},notes:function(r,st){return {Active:'Approved for use.',Inactive:'No longer traded.'}[st];},
  logSub:function(r){return r.status==='Pending'?'Approve this pair for use (rates can then be added for it), or turn it down. Say why.':'Change whether this pair is used, and say why.';},
  /* A pair with an active rate this month stays Active. */
  blockMove:'Inactive',
  blockers:function(r){return csFxPinned(r.from,r.to,finToday().slice(0,7))?['this month\'s rate']:[];},
  blockMsg:function(){return 'Mark Inactive is available once this month\'s rate is superseded (Exchange Rates).';},
  filters:[{id:'from',ph:'All From Currencies',opts:function(){return csLive(csEcuData).map(function(r){return r.from;}).filter(function(v,i,a){return a.indexOf(v)===i;});},get:function(r){return r.from;}}],
  cols:[
    {h:'Pair',td:function(r){return finMain(r.from+' → '+r.to,r.keyStr);}},
    {h:'Pinned Rate (this month)',num:true,td:function(r){const p=csFxPinned(r.from,r.to,finToday().slice(0,7));return p?finPlain('1 '+r.to+' = '+p.rate.toFixed(2)+' '+r.from,axDate(p.date)):'<div class="lp-c-plain is-none">No rate yet</div>';}},
    {h:'Added By',td:function(r){return finPlain(sbEsc(r.createdBy),csDay(r));}}
  ],
  detail:function(r){const p=csFxPinned(r.from,r.to,finToday().slice(0,7));
    return axField(AX_ICO.fCash,'From Currency',r.from)+axField(AX_ICO.fCash,'To Currency',r.to+' <span class="ax-sub">'+(CS_CUR_NAMES[r.to]||'')+'</span>')
      +axField(AX_ICO.fHash,'Current Month Pinned Rate',p?'1 '+r.to+' = '+p.rate.toFixed(2)+' '+r.from+' <span class="ax-sub">'+finLink('fxr',p)+'</span>':'No rate for '+finMonthLabel(finToday().slice(0,7))+' yet');},
  tabs:[{id:'rates',label:'Rates',html:function(r){const l=csEcuRates(r).sort(function(a,b){return a.date<b.date?1:-1;});
    return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Rates</span><span class="ax-count">'+l.length+'</span></div>'
      +finTable(['Rate','Date','Status'],l.map(function(x){return [finLink('fxr',x)+' · 1 '+x.cur+' = '+x.rate.toFixed(2)+' '+x.base,axDate(x.date),axBadge(statusTone(x.status),x.status)];}),'No rate yet - add one in Exchange Rates.');}}],
  form:[
    {k:'from',label:'From Currency',kind:'sel',req:true,opts:function(){return CS_CURS;}},
    {k:'to',label:'To Currency',kind:'sel',req:true,opts:function(){return CS_CURS;},ph:'Select Currency'}
  ],
  check:function(d,self){if(d.from===d.to)return ['From and To must differ'];
    if(csTwin(csEcuData,self,function(r){return r.from===d.from&&r.to===d.to;}))return ['This pair exists'];return null;},
  blank:function(){return {from:'INR',to:''};},draftOf:function(r){return {from:r.from,to:r.to};},make:function(d){return {from:d.from,to:d.to};},
  canEdit:function(r){return r.status==='Pending';},lockNote:function(){return 'Approved pairs are not edited - add the other pair instead.';},
  addSub:'A currency pair an entity trades in. It starts Pending; once approved, rates can be added for it.'
});
Object.assign(SB_STATUS_TONE,{removed:'bad',superseded:'idle',current:'ok',previous:'wait',old:'idle'});

/* ══ WEBSITE ════════════════════════════════════════════════════════════════ */

/* ── FAQs (old Add FAQ + All FAQ: question, answer, index) ── */
const csFaqData=[
  csSeed(6,6,{q:'Do I need to pay money to get a job abroad?',a:'No. You don\'t need to pay a penny to get a job.',index:1},'Active','Pritam Rai','2 Mar 2023 | 10:00:00 AM'),
  csSeed(5,5,{q:'What is an Employer of Record (EOR)?',a:'An EOR employs people on your behalf in a country where you have no entity, and runs their payroll, taxes and benefits.',index:2},'Active','Pritam Rai','2 Mar 2023 | 10:00:00 AM'),
  csSeed(4,4,{q:'How long does onboarding take?',a:'Usually 3 to 5 working days once the contract is signed and documents are in.',index:3},'Active','Pritam Rai','2 Mar 2023 | 10:00:00 AM'),
  csSeed(3,3,{q:'Which countries do you cover?',a:'India, the United Kingdom, the Nordics and much of the EU. Ask us about others.',index:4},'Active','Pritam Rai','2 Mar 2023 | 10:00:00 AM'),
  csSeed(2,2,{q:'Can contractors be paid in their own currency?',a:'Yes. Contractors are paid in their local currency at the month\'s pinned rate.',index:5},'Active','Pritam Rai','2 Mar 2023 | 10:00:00 AM'),
  csSeed(1,1,{q:'What is SEO?',a:'Search engine optimisation: structuring a site and its content so it ranks well in search results.',index:7},'Inactive','Rajan Kumar','14 Feb 2023 | 10:00:00 AM')
];
csReg({page:'cs-faqs',pre:'faq',title:'FAQs',noun:'FAQ',plural:'FAQs',data:csFaqData,kp:'FAQ-',icon:FIN_ICO.note,
  name:function(r){return r.q;},hay:function(r){return r.q+' '+r.a;},searchPh:'Search',meta:function(r){return ['Index '+r.index];},
  order:function(l){return l.slice().sort(function(a,b){return a.index-b.index;});},
  cols:[
    {h:'Question',td:function(r){return finMain(r.q,r.keyStr,true);}},
    {h:'Answer',td:function(r){return '<div class="lp-c-plain ax-c-trunc">'+sbEsc(r.a)+'</div>';}},
    {h:'Index',num:true,td:function(r){return finPlain(String(r.index));}}
  ],
  detail:function(r){return axField(FIN_ICO.note,'Question',sbEsc(r.q),true)+axField(AX_ICO.fHash,'Index',String(r.index))
    +axField(FIN_ICO.note,'Answer',sbEsc(r.a).replace(/\n/g,'<br>'),true);},
  form:[
    {k:'q',label:'Question',kind:'text',req:true,full:true,ph:'Enter Question'},
    {k:'index',label:'Index',kind:'text',req:true,ph:'e.g. 8',note:function(){return 'The order it shows in on the website.';}},
    {k:'a',label:'Answer',kind:'area',req:true,full:true,ph:'The answer as the website shows it'}
  ],
  check:function(d,self){const n=parseInt(d.index,10);if(!(n>=1)||String(n)!==String(d.index).trim())return ['Index must be a whole number from 1'];
    const t=csTwin(csFaqData,self,function(r){return r.status==='Active'&&r.index===n;});if(t)return ['Index '+n+' is taken',t.q];return null;},
  blank:function(){return {q:'',index:String(csLive(csFaqData).reduce(function(m,r){return Math.max(m,r.index);},0)+1),a:''};},
  draftOf:function(r){return {q:r.q,index:String(r.index),a:r.a};},
  make:function(d){return {q:d.q,index:parseInt(d.index,10),a:d.a};},
  addSub:'A question and answer for the website\'s FAQ, in Index order.'
});

/* ── Testimonials (old Add Testimonial + All Testimonial Videos) ── */
const csTstData=[
  csSeed(10,92,{name:'Sukam',role:'Designer',url:'https://www.youtube.com/watch?v=testimonial92',location:'France',desc:''},'Active','Pritam Rai','10 Oct 2025 | 10:00:00 AM'),
  csSeed(9,91,{name:'Rajan Kumar',role:'Marketing Head',url:'https://www.youtube.com/watch?v=testimonial91',location:'Chandigarh',desc:''},'Active','Pritam Rai','9 Oct 2025 | 10:00:00 AM'),
  csSeed(8,90,{name:'Hera Den',role:'Developer',url:'https://www.youtube.com/watch?v=testimonial90',location:'Indore',desc:''},'Active','Pritam Rai','8 Oct 2025 | 10:00:00 AM'),
  csSeed(7,89,{name:'Earth\'s Black Box',role:'Testing',url:'https://www.youtube.com/watch?v=testimonial89',location:'Zaandam, The Netherlands',desc:'Construction project story.'},'Active','Pritam Rai','7 Oct 2025 | 10:00:00 AM'),
  csSeed(6,88,{name:'New Project Horizons',role:'Builder',url:'https://www.youtube.com/watch?v=testimonial88',location:'Italy',desc:''},'Active','Pritam Rai','6 Oct 2025 | 10:00:00 AM'),
  csSeed(5,87,{name:'Sudoku Raman',role:'Dentist',url:'https://www.youtube.com/watch?v=testimonial87',location:'Perth, Australia',desc:''},'Active','Pritam Rai','5 Oct 2025 | 10:00:00 AM'),
  csSeed(4,86,{name:'Greg',role:'Window World DC',url:'https://www.youtube.com/watch?v=testimonial86',location:'Brisbane, Australia',desc:''},'Active','Pritam Rai','4 Oct 2025 | 10:00:00 AM'),
  csSeed(3,85,{name:'Nicolas Pandey',role:'Azure Data Engineer',url:'https://www.youtube.com/watch?v=testimonial85',location:'India',desc:''},'Active','Pritam Rai','3 Oct 2025 | 10:00:00 AM'),
  csSeed(2,84,{name:'Jacky Nib',role:'Architecture',url:'https://www.youtube.com/watch?v=testimonial84',location:'New York',desc:''},'Active','Pritam Rai','2 Oct 2025 | 10:00:00 AM'),
  csSeed(1,83,{name:'Simen R',role:'Consultant',url:'https://www.youtube.com/watch?v=testimonial83',location:'France',desc:''},'Inactive','Pritam Rai','1 Oct 2025 | 10:00:00 AM')
];
csReg({page:'cs-testimonials',pre:'tst',title:'Testimonials',noun:'Testimonial',plural:'testimonials',data:csTstData,kp:'TV-',icon:AX_ICO.person,
  hay:function(r){return [r.name,r.role,r.location,r.desc].join(' ');},searchPh:'Search',meta:function(r){return [r.role,r.location];},
  cols:[
    {h:'Candidate',td:function(r){return finMain(r.name,r.keyStr);}},
    {h:'Role',td:function(r){return finPlain(sbEsc(r.role));}},
    {h:'Location',td:function(r){return finPlain(sbEsc(r.location));}},
    {h:'Video',td:function(r){return '<a class="rb-link" href="'+attrSafe(r.url)+'" target="_blank" rel="noopener" onclick="event.stopPropagation()">Watch</a>';}}
  ],
  detail:function(r){return axField(AX_ICO.person,'Candidate Name',sbEsc(r.name))+axField(EC_ICO.tag,'Role',sbEsc(r.role))
    +axField(AX_ICO.fPin,'Location',sbEsc(r.location))
    +axField(FIN_ICO.link,'Video URL','<a class="rb-link" href="'+attrSafe(r.url)+'" target="_blank" rel="noopener">'+sbEsc(r.url)+'</a>',true)
    +axField(FIN_ICO.note,'Description',sbEsc(r.desc||'—'),true);},
  form:[
    {k:'name',label:'Candidate Name',kind:'text',req:true,ph:'Candidate Name'},
    {k:'role',label:'Role',kind:'text',req:true,ph:'Role'},
    {k:'url',label:'URL',kind:'text',req:true,ph:'https://www.youtube.com/watch?v=...'},
    {k:'location',label:'Location',kind:'text',req:true,ph:'Location'},
    {k:'desc',label:'Description',kind:'area',full:true,ph:'Shown under the video'}
  ],
  check:function(d){if(!/^https?:\/\/\S+\.\S+/.test(d.url))return ['URL must be a full web address','Starting with https://'];return null;},
  blank:function(){return {name:'',role:'',url:'',location:'',desc:''};},
  draftOf:function(r){return {name:r.name,role:r.role,url:r.url,location:r.location,desc:r.desc};},
  make:function(d){return {name:d.name,role:d.role,url:d.url,location:d.location,desc:d.desc};},
  addSub:'A video testimonial for the website.'
});

/* ══ ADMIN ACCESS › ASSET TYPES (old Add Asset Type) ════════════════════════ */
const csAtyData=[
  csSeed(10,230,{name:'Laptop'},'Active','Tarak Swain','14 Oct 2026 | 10:00:00 AM'),
  csSeed(9,229,{name:'Monitor'},'Active','Tarak Swain','8 Oct 2026 | 10:00:00 AM'),
  csSeed(8,228,{name:'Mobile'},'Active','Pardeep Singh','13 Apr 2026 | 10:00:00 AM'),
  csSeed(7,227,{name:'Accessories'},'Active','Tarak Swain','21 Oct 2025 | 10:00:00 AM'),
  csSeed(6,226,{name:'Furniture'},'Active','Roja Jyothi','21 Jan 2025 | 10:00:00 AM'),
  csSeed(5,90,{name:'Networking'},'Active','Pardeep Singh','26 Sep 2024 | 10:00:00 AM'),
  csSeed(4,89,{name:'Keyboard'},'Active','Sonu Pareek','10 Mar 2023 | 10:00:00 AM'),
  csSeed(3,88,{name:'Computer'},'Active','Sri Basava','23 Jan 2023 | 10:00:00 AM'),
  csSeed(2,87,{name:'Wireless Mouse'},'Active','Koshal Singh','15 Dec 2022 | 10:00:00 AM'),
  csSeed(1,86,{name:'CPU'},'Inactive','Koshal Singh','15 Dec 2022 | 09:00:00 AM')
];
function csAtyUse(n){return (typeof assetsData!=='undefined'?assetsData:[]).filter(function(a){return a.category===n;}).length;}
csReg({page:'cs-asset-types',pre:'aty',title:'Asset Types',noun:'Asset Type',plural:'asset types',data:csAtyData,kp:'AT-',icon:AX_ICO.fMonitor,searchPh:'Search',
  cols:[{h:'Asset Type',td:function(r){return finMain(r.name,r.keyStr);}},{h:'Assets',num:true,td:function(r){return finPlain(String(csAtyUse(r.name)));}},csCreated()],
  detail:function(r){return axField(AX_ICO.fMonitor,'Asset Name',sbEsc(r.name))+axField(AX_ICO.fHash,'Assets of this type',String(csAtyUse(r.name)));},
  form:[{k:'name',label:'Asset Name',kind:'text',req:true,full:true,ph:'Asset Name'}],
  check:function(d,self){if(csTwin(csAtyData,self,function(r){return csSame(r.name,d.name);}))return ['This asset type exists'];return null;},
  blank:function(){return {name:''};},draftOf:function(r){return {name:r.name};},
  make:function(d,self){if(self&&self.name!==d.name&&typeof assetsData!=='undefined')assetsData.forEach(function(a){if(a.category===self.name)a.category=d.name;});return {name:d.name};},
  addSub:'A category assets are filed under in Admin Access › Assets.'
});
CS_FEEDS.push(function(){if(typeof AST_CATEGORIES!=='undefined')csFeedList(AST_CATEGORIES,csAtyData);});

csFeedAll();
