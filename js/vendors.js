/* ══ VENDORS ════════════════════════════════════════════════════════════════
   Workforce → Vendors. The people and agencies ADT subcontracts work to or
   runs classes through: who they are, how to reach them, what they have done
   and what they can do.

   Built from the same parts as Capping Limit and Events: lpSearchField + apCS
   filters with listing-stats tiles, an .lp-table in an .lp-split-wrap, the
   .lp-isb-* panel behind the row (sbHero, axField, lpLogsView, sbHistoryHTML,
   wfTimelineHTML) and a .ct-modal--form for + Add, which form-page.js shows
   as a page.

   FOUR OLD SCREENS, ONE PAGE. The old module had Add Vendor, All Vendors,
   Vendor Advance Search and Import Vendor as four sidebar entries. Here:
     - All Vendors is the listing;
     - Add Vendor is the topbar + Add;
     - Advance Search's tabs are one filter bar holding only what narrows
       the list to a working set: Process, Category, Skill, Green Channel and
       Added By (By Admin). Position, Vertical, Market, company and city are
       not dropdowns - the search box matches every text field, so typing
       "BFSI" or "Java Developer" finds them. Date Range is dropped: the list
       is newest first. Status is the tiles;
     - Import is a topbar button beside + Add, as Export is on Expenses.
   "Include Inactive" is the Inactive tile; a deleted vendor leaves the list.

   THE SIX STEPS STAY SIX STEPS (Basic, Other Details, Professional,
   Languages, Attachments, Skills), on the stepper the contract and employee
   wizards use. Next checks only the step on screen; a later step opens once
   every step before it is complete; a finished step can be revisited.

   ONE FIELD DECIDES THE NEXT, AND IS NEVER SILENTLY IGNORED. "Have LinkedIn
   Profile: No" dims LinkedIn Link; "Have Passport Details: No" dims Passport
   Number and Expiry; "WhatsApp is the mobile number" dims the WhatsApp
   number. A dimmed field says why. A language sits in one level only, so
   picking it under Expert takes it out of Intermediate and Basic.

   THE PASSWORD IS DERIVED, NOT TYPED. The old form showed it in a locked
   box ("Vendor" + first name + "123"); it still does, and follows the first
   name as it is typed. It is the first sign-in only - the vendor sets their
   own after.

   THE PANEL'S TABS. The old panel had sixteen: Basic, Other, Professional,
   Attachment, Skills, Screening, Logs, Status, Call, and under an arrow
   Workflow, Bank Account Detail, Language, Jobseeker Data, History, New
   Events, Vendor Deal History. Here Other is part of Basic Details and
   Language part of Professional; Status is Verification (what can be read
   off the record - resume, skills, submissions - is derived, not ticked);
   Call is Calls, New Events is Events, Vendor Deal History is Deals, Bank
   Account Detail is Bank Accounts. Everything done on those tabs is a line
   in Logs.

   A NEW VENDOR IS PENDING. Someone verifies the details and marks them
   Active from Logs, with a comment, as on every other listing. Green Channel
   (the old green dot) is a fast-track flag an admin sets on the panel. */

/* ── Reference data ────────────────────────────────────────────────────── */
const VN_CATEGORIES=['Vendor','Consultant','Sub Contractor','Freelancer','Training Partner'];
const VN_PROCESS=['ADT Sales Process','Agency Sales Process','VRM Client Sales Process','Classes'];
const VN_DIALS=['India (+91)','United States (+1)','United Kingdom (+44)','UAE (+971)','Saudi Arabia (+966)','Singapore (+65)','Germany (+49)','Netherlands (+31)','Australia (+61)','Canada (+1)'];
const VN_SERVICES=['Sub Contracting','Education'];
const VN_AREAS=['On Product','End Client','IT Services'];
const VN_COUNTRIES=['India','United States','United Kingdom','United Arab Emirates','Saudi Arabia','Singapore','Germany','Netherlands','Australia','Canada','Afghanistan','Bangladesh','Nepal','Sri Lanka','Philippines'];
const VN_VERTICALS=['BFSI','Healthcare','Retail','Manufacturing','Telecom','Public Sector','Education','Energy'];
const VN_MARKETS=['India','USA','UK','Middle East','Europe','APAC'];
const VN_PROFILES=['Individual Consultant','Staffing Agency','Implementation Partner','Training Partner','Freelancer'];
const VN_VISAS=['Work Permit','Business Visa','H-1B','L-1','Dependent Visa','Student Visa','None'];
const VN_VISA_STATUS=['Valid','Applied','In Process','Expired','Not Required'];
const VN_CURRENCIES=['INR','USD','EUR','GBP','AED','SGD'];
const VN_POSITIONS=['SAP FICO Consultant','SAP ABAP Developer','SAP MM Consultant','Java Developer','Data Engineer','Salesforce Consultant','DevOps Engineer','QA Engineer','Business Analyst','Project Manager','Corporate Trainer'];
const VN_LANGS=['English','Hindi','Arabic','French','German','Spanish','Tamil','Telugu','Kannada','Malayalam','Marathi','Bengali','Punjabi','Urdu','Mandarin','Japanese'];
const VN_LANG_LEVELS=[['expert','Expert'],['inter','Intermediate'],['basic','Basic']];
const VN_FILE_TYPES=['Resume','ID Proof','Passport','Visa Copy','Certificate','Experience Letter','Address Proof','Other'];
/* The three documents every vendor is asked for; more can be added. */
const VN_FILE_SLOTS=['Resume','ID Proof','Passport'];
const VN_SKILLS=[
  {sid:1101,name:'SAP FICO',cat:'ERP',type:'Functional'},{sid:1102,name:'SAP ABAP',cat:'ERP',type:'Technical'},
  {sid:1103,name:'SAP MM',cat:'ERP',type:'Functional'},{sid:1104,name:'SAP S/4HANA',cat:'ERP',type:'Technical'},
  {sid:1201,name:'Java',cat:'Programming',type:'Technical'},{sid:1202,name:'Spring Boot',cat:'Framework',type:'Technical'},
  {sid:1203,name:'Python',cat:'Programming',type:'Technical'},{sid:1204,name:'React',cat:'Frontend',type:'Technical'},
  {sid:1205,name:'Node.js',cat:'Backend',type:'Technical'},{sid:1301,name:'AWS',cat:'Cloud',type:'Technical'},
  {sid:1302,name:'Azure',cat:'Cloud',type:'Technical'},{sid:1303,name:'Kubernetes',cat:'DevOps',type:'Technical'},
  {sid:1401,name:'Salesforce CRM',cat:'CRM',type:'Functional'},{sid:1402,name:'SQL',cat:'Database',type:'Technical'},
  {sid:1403,name:'Power BI',cat:'Analytics',type:'Technical'},{sid:1501,name:'Selenium',cat:'Testing',type:'Technical'},
  {sid:1601,name:'Agile / Scrum',cat:'Delivery',type:'Process'},{sid:1602,name:'Business Analysis',cat:'Delivery',type:'Functional'},
  {sid:1701,name:'Corporate Training',cat:'Education',type:'Soft Skill'},{sid:1702,name:'Stakeholder Management',cat:'Delivery',type:'Soft Skill'}
];
const VN_STEPS=['Basic','Other Details','Professional','Languages','Attachments','Skills'];
const VN_STEP_SUB=[
  'Who the vendor is and how to reach them.',
  'Where they are and where they work.',
  'Their papers, experience and the role they fill.',
  'The languages they work in, by how well.',
  'Resume, ID proof, passport and anything else on file.',
  'What they can do, and for how long they have done it.'
];
const VN_TILES=['Active','Pending','Inactive'];
const VN_MOVES={'Pending':['Active','Inactive','Deleted'],'Active':['Inactive','Deleted'],'Inactive':['Active','Deleted'],'Deleted':[]};
const VN_MOVE_LABELS={'Active':'Mark Active','Inactive':'Mark Inactive','Deleted':'Delete'};
const VN_CHANNELS=['Green Channel','Standard'];

const VN_ICO={
  hero:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1.5-5h15L21 9"/><path d="M3 9h18v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9z"/><path d="M9 21v-6h6v6"/></svg>',
  phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
  chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.7A8.4 8.4 0 1 1 21 11.5z"/></svg>',
  link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>',
  globe:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  clip:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.4 11.1l-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/></svg>',
  dl:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>'
};

/* ── Seed data (the old listing's rows, then a few more) ───────────────── */
function vnSeed(id,key,first,last,process,cat,position,by,at,status,green,o){
  const r=Object.assign({
    id:id,key:key,cat:cat,process:process,first:first,last:last,
    email:(first+'.'+last).toLowerCase().replace(/[^a-z.]/g,'')+'@mailinator.com',altEmail:'',
    dial:'India (+91)',mobile:'98'+String(key).slice(-8),altDial:'India (+91)',altMobile:'',waSame:true,waDial:'India (+91)',wa:'',waGroup:'',
    svc:['Sub Contracting'],area:'IT Services',
    address:'',city:'Bengaluru',state:'Karnataka',country:'India',zip:'560001',
    hasLi:'Yes',li:'https://www.linkedin.com/in/'+(first+'-'+last).toLowerCase().replace(/[^a-z-]/g,''),tech:'',vertical:'BFSI',market:'India',skype:'',profile:'Individual Consultant',
    nationality:'India',hasPass:'No',passNo:'',passExp:'',visa:'',visaStatus:'',company:'',expY:'6',expM:'0',relY:'4',relM:'0',
    location:'India',notice:'15',salary:'',salCur:'INR',position:position,abroad:'No',
    langs:{expert:['English'],inter:['Hindi'],basic:[]},files:[],skills:[],
    green:!!green,status:status,createdBy:by,createdAt:at,
    verify:{email:status!=='Pending',phone:status==='Active'},logisticBp:'',financeBp:'',rtr:false,bench:false,onsite:false,
    banks:[],calls:[],sent:[],deals:[],mainSid:null,validTo:'',pan:''
  },o||{});
  r.files.forEach(function(f){f.by=f.by||by;f.at=f.at||at;});
  if(r.waSame){r.waDial=r.dial;r.wa=r.mobile;}
  return r;
}
function vnSk(name,y,m){const s=VN_SKILLS.find(function(x){return x.name===name;});return Object.assign({y:String(y),m:String(m||0)},s);}
function vnFile(type,name){return {type:type,name:type,file:name,url:''};}
const vendorsData=[
  vnSeed(12,8691540,'Puneeth','Daniii','Agency Sales Process','Vendor','SAP FICO Consultant','Tarak Swain','26 Oct 2026 | 11:42:10 AM','Active',true,
    {company:'Infosys',expY:'9',relY:'7',tech:'SAP S/4HANA',salary:'1800000',city:'Hyderabad',state:'Telangana',zip:'500081',
     skills:[vnSk('SAP FICO',7,0),vnSk('SAP S/4HANA',3,6)],files:[vnFile('Resume','Puneeth_Resume.pdf'),vnFile('ID Proof','Aadhaar.pdf')]}),
  vnSeed(11,8691537,'Testshiv','Dummy','ADT Sales Process','Vendor','Java Developer','Tarak Swain','14 Oct 2026 | 04:10:55 PM','Active',false,
    {company:'aSDA',expY:'2',expM:'2',relY:'0',relM:'0',nationality:'Afghanistan',hasPass:'Yes',passNo:'P8821904',passExp:'2029-03-31',
     skills:[vnSk('Java',2,0)]}),
  vnSeed(10,8691293,'Ashneet','Kaur','VRM Client Sales Process','Consultant','Salesforce Consultant','Pritam Rai','13 Mar 2026 | 10:05:00 AM','Active',true,
    {company:'Accenture',expY:'8',relY:'6',city:'Gurugram',state:'Haryana',zip:'122002',market:'USA',vertical:'Retail',abroad:'Yes',
     hasPass:'Yes',passNo:'Z4410237',passExp:'2031-07-14',visa:'Business Visa',visaStatus:'Valid',
     langs:{expert:['English','Punjabi'],inter:['Hindi'],basic:[]},
     skills:[vnSk('Salesforce CRM',6,0),vnSk('Stakeholder Management',4,0)],files:[vnFile('Resume','Ashneet_Kaur_CV.pdf'),vnFile('Passport','Passport_Ashneet.pdf')]}),
  vnSeed(9,8691290,'Manish','Gupta','Agency Sales Process','Vendor','Data Engineer','Namarta','7 Jan 2026 | 03:20:00 PM','Active',false,
    {company:'TCS',expY:'5',relY:'5',city:'Pune',state:'Maharashtra',zip:'411001',skills:[vnSk('Python',5,0),vnSk('SQL',5,0),vnSk('Azure',2,0)]}),
  vnSeed(8,8691289,'Anjali','Das','Agency Sales Process','Vendor','QA Engineer','Namarta','7 Jan 2026 | 03:14:00 PM','Pending',false,
    {company:'Wipro',expY:'4',relY:'3',city:'Kolkata',state:'West Bengal',zip:'700091',langs:{expert:['English'],inter:['Bengali','Hindi'],basic:[]},
     skills:[vnSk('Selenium',3,0)]}),
  vnSeed(7,8691288,'Vikas','Rao','Agency Sales Process','Vendor','DevOps Engineer','Namarta','7 Jan 2026 | 03:09:00 PM','Pending',false,
    {company:'HCLTech',expY:'7',relY:'5',city:'Chennai',state:'Tamil Nadu',zip:'600032',skills:[vnSk('Kubernetes',4,0),vnSk('AWS',5,0)]}),
  vnSeed(6,8691287,'Karan','Mehta','Agency Sales Process','Vendor','Business Analyst','Namarta','7 Jan 2026 | 03:02:00 PM','Pending',false,
    {company:'Capgemini',expY:'6',relY:'6',city:'Mumbai',state:'Maharashtra',zip:'400076',skills:[vnSk('Business Analysis',6,0)]}),
  vnSeed(5,8691285,'Aman','Mangla','ADT Sales Process','Sub Contractor','SAP ABAP Developer','Syed Ayaz','7 Jan 2026 | 11:30:00 AM','Active',false,
    {company:'Self-employed',expY:'11',relY:'10',profile:'Freelancer',svc:['Sub Contracting'],skills:[vnSk('SAP ABAP',10,0)]}),
  vnSeed(4,8691275,'Puneeth','Dani','Agency Sales Process','Vendor','SAP MM Consultant','Tarak Swain','13 Oct 2025 | 12:00:00 PM','Active',true,
    {company:'Deloitte',expY:'10',relY:'8',skills:[vnSk('SAP MM',8,0)],files:[vnFile('Resume','Puneeth_Dani_Resume.docx')]}),
  vnSeed(3,8691269,'Test','Tow','Classes','Training Partner','Corporate Trainer','Syed Ayaz','13 Feb 2025 | 10:00:00 AM','Active',true,
    {company:'Tow Learning',expY:'12',relY:'9',svc:['Education'],area:'End Client',profile:'Training Partner',vertical:'Education',
     skills:[vnSk('Corporate Training',9,0),vnSk('Agile / Scrum',5,0)]}),
  vnSeed(2,8691244,'Rehan','Qureshi','VRM Client Sales Process','Consultant','Project Manager','Pritam Rai','2 Dec 2024 | 09:40:00 AM','Inactive',false,
    {company:'Mindtree',expY:'14',relY:'10',country:'United Arab Emirates',city:'Dubai',state:'Dubai',zip:'00000',dial:'UAE (+971)',mobile:'501234567',location:'United Arab Emirates',
     market:'Middle East',salCur:'AED',langs:{expert:['English','Urdu'],inter:['Arabic'],basic:[]},skills:[vnSk('Agile / Scrum',10,0)]}),
  vnSeed(1,8691210,'Lakshmi','Narayan','ADT Sales Process','Vendor','SAP FICO Consultant','Tarak Swain','18 Sep 2024 | 05:15:00 PM','Inactive',false,
    {company:'IBM',expY:'13',relY:'12',city:'Chennai',state:'Tamil Nadu',langs:{expert:['English','Tamil'],inter:[],basic:['Hindi']},skills:[vnSk('SAP FICO',12,0)]})
];
/* What the old panel's Status, Bank, Call and Deal tabs held for a few of them. */
(function(){
  const a=vendorsData.find(function(x){return x.id===12;});
  Object.assign(a,{rtr:true,bench:true,logisticBp:'LBP-30418',pan:'BXQPD4821K',
    banks:[{holder:'Puneeth Daniii',number:'50100234817726',bank:'HDFC Bank',ifsc:'HDFC0000523',iban:'',bic:'HDFCINBB',addr:'Banjara Hills, Hyderabad',primary:true,by:'Tarak Swain',at:'26 Oct 2026 | 01:10:00 PM'}],
    deals:[{id:94174,status:'Contract Approved',vstatus:'Approved',from:'Admin',by:'Tarak Swain',at:'26 Oct 2026 | 12:57:40 PM'}],
    calls:[{at:'26 Oct 2026 | 12:20:00 PM',by:'Tarak Swain',line:'Indian line',num:'+91 988691540'}]});
  const b=vendorsData.find(function(x){return x.id===10;});
  Object.assign(b,{rtr:true,onsite:true,financeBp:'FBP-11207',
    deals:[{id:93810,status:'Submitted',vstatus:'Pending',from:'Recruiter',by:'Pritam Rai',at:'2 Apr 2026 | 11:00:00 AM'},
           {id:93122,status:'Contract Approved',vstatus:'Approved',from:'Admin',by:'Pritam Rai',at:'20 Mar 2026 | 04:30:00 PM'}]});
  const c=vendorsData.find(function(x){return x.id===5;});
  c.deals=[{id:92960,status:'Closed',vstatus:'Approved',from:'Admin',by:'Syed Ayaz',at:'10 Feb 2026 | 10:15:00 AM'}];
})();
let vnNextId=13;

/* ── Derived values ────────────────────────────────────────────────────── */
function vnRec(id){return vendorsData.find(function(x){return x.id===id;})||null;}
function vnKey(r){return 'VND-'+r.key;}
function vnName(r){return (r.first+' '+r.last).trim();}
function vnLive(){return vendorsData.filter(function(r){return r.status!=='Deleted';});}
function vnPassword(first){return 'Vendor'+String(first||'').replace(/\s+/g,'').toLowerCase()+'123';}
function vnCode(dial){const m=String(dial||'').match(/\(([^)]+)\)/);return m?m[1]:'';}
function vnPhone(dial,num){return num?vnCode(dial)+' '+num:'';}
function vnDur(y,m){
  const Y=parseInt(y,10)||0,M=parseInt(m,10)||0;
  if(y===''&&m==='')return '';
  if(!Y&&!M)return 'Less than a month';
  return [Y?Y+' yr'+(Y===1?'':'s'):'',M?M+' mo':''].filter(Boolean).join(' ');
}
function vnMonths(y,m){return (parseInt(y,10)||0)*12+(parseInt(m,10)||0);}
function vnStamp(r){return Date.parse(String(r.createdAt||'').replace(' | ',' '))||0;}
function vnMoney(r){return r.salary?(Number(r.salary)||0).toLocaleString('en-IN')+' '+r.salCur:'';}
function vnSkillByName(n){return VN_SKILLS.find(function(s){return s.name===n;})||null;}
function vnAddedBy(){return vnLive().map(function(r){return r.createdBy;}).filter(function(v,i,a){return v&&a.indexOf(v)===i;});}

/* ── State ─────────────────────────────────────────────────────────────── */
let vnSelectedId=null,vnTab='basic-details';
let vnQ='',vnProcessF='',vnCatF='',vnSkillF='',vnByF='',vnChanF='',vnStatusF='';
let vnEditing='',vnDraft=null,vnDraftOrig='',vnModalOpen=false,vnStep=0;
let vnImportOpen=false,vnImport=null;

/* ── Filters ───────────────────────────────────────────────────────────── */
function vnRows(){
  return vnLive().filter(function(r){
    if(vnProcessF&&r.process!==vnProcessF)return false;
    if(vnCatF&&r.cat!==vnCatF)return false;
    if(vnSkillF&&!r.skills.some(function(s){return s.name===vnSkillF;}))return false;
    if(vnByF&&r.createdBy!==vnByF)return false;
    if(vnChanF&&(vnChanF==='Green Channel')!==!!r.green)return false;
    if(vnStatusF&&r.status!==vnStatusF)return false;
    return true;
  });
}
/* The box finds a vendor by anything a person would type: name, key, email, mobile. */
function vnSearchRows(rows,q){
  const n=String(q||'').trim().toLowerCase();
  if(!n)return rows;
  const digits=n.replace(/\D/g,'');
  return rows.filter(function(r){
    return lpSearchMatch(n,r)||vnName(r).toLowerCase().indexOf(n)>=0||vnKey(r).toLowerCase().indexOf(n)>=0
      ||(digits.length>=4&&(String(r.mobile)+' '+String(r.wa)+' '+String(r.altMobile)).replace(/\D/g,' ').indexOf(digits)>=0);
  });
}
function vnToggleStat(v){vnStatusF=vnStatusF===v?'':v;vnSelectedId=null;renderADTPage();}
function applyVnFilters(){
  vnProcessF=getCSValue('vn-f-process');vnCatF=getCSValue('vn-f-cat');vnSkillF=getCSValue('vn-f-skill');
  vnChanF=getCSValue('vn-f-chan');vnByF=getCSValue('vn-f-by');
  vnQ=lpSearchValue('vn-f-q');
  vnSelectedId=null;renderADTPage();
}
function resetVnFilters(){
  vnQ='';vnProcessF='';vnCatF='';vnSkillF='';vnByF='';vnChanF='';vnStatusF='';
  vnSelectedId=null;renderADTPage();
}

/* ── The form: draft, sync, fields ─────────────────────────────────────── */
/* Every field's control id is 'vn-e-' + its key, so one sync reads them all. */
const VN_TEXT=['first','last','email','altEmail','mobile','altMobile','wa','waGroup','address','city','state','zip','li','tech','skype',
  'passNo','pan','company','expY','expM','relY','relM','location','notice','salary'];
const VN_PICK=['cat','process','dial','altDial','waDial','country','vertical','market','profile','nationality','visa','visaStatus','salCur','position'];
const VN_SEG=['area','hasLi','hasPass','abroad'];
function vnBlank(){
  return {cat:'Vendor',process:'',first:'',last:'',email:'',altEmail:'',dial:'India (+91)',mobile:'',altDial:'India (+91)',altMobile:'',
    waSame:true,waDial:'India (+91)',wa:'',waGroup:'',svc:['Sub Contracting'],area:'',
    address:'',city:'',state:'',country:'India',zip:'',hasLi:'Yes',li:'',tech:'',vertical:'',market:'',skype:'',profile:'',
    nationality:'',hasPass:'',passNo:'',passExp:'',visa:'',visaStatus:'',company:'',expY:'',expM:'',relY:'',relM:'',
    location:'India',notice:'15',salary:'',salCur:'INR',position:'',abroad:'',
    langs:{expert:[],inter:[],basic:[]},files:VN_FILE_SLOTS.map(function(t){return {slot:true,type:t,name:t,file:'',url:''};}),skills:[],green:false,
    verify:{email:false,phone:false},logisticBp:'',financeBp:'',rtr:false,bench:false,onsite:false,banks:[],calls:[],sent:[],deals:[],mainSid:null,validTo:'',pan:''};
}
function vnDraftOf(r){
  const d=JSON.parse(JSON.stringify(r));
  ['id','key','status','createdBy','createdAt','logs'].forEach(function(k){delete d[k];});
  return d;
}
function vnSync(){
  const d=vnDraft;if(!d)return;
  VN_TEXT.forEach(function(k){const el=document.getElementById('vn-e-'+k);if(el)d[k]=el.value.trim();});
  VN_PICK.forEach(function(k){if(document.getElementById('csw-vn-e-'+k))d[k]=getCSValue('vn-e-'+k);});
  VN_SEG.forEach(function(k){if(document.querySelector('.segmented[data-cigroup="vn-e-'+k+'"]'))d[k]=ciPicked('vn-e-'+k);});
  const exp=document.getElementById('vn-e-passExp');if(exp)d.passExp=exp.value;
  const vt=document.getElementById('vn-e-validTo');if(vt)d.validTo=vt.value;
  d.pan=String(d.pan||'').toUpperCase();
  if(document.getElementById('vn-e-svc-0'))d.svc=VN_SERVICES.filter(function(s,i){return document.getElementById('vn-e-svc-'+i).checked;});
  const same=document.getElementById('vn-e-waSame');if(same)d.waSame=same.checked;
  const gc=document.getElementById('vn-e-green');if(gc)d.green=gc.checked;
  VN_LANG_LEVELS.forEach(function(l){if(document.getElementById('msw-vn-e-l-'+l[0]))d.langs[l[0]]=getMSValue('vn-e-l-'+l[0]);});
  if(d.waSame){d.waDial=d.dial;d.wa=d.mobile;}
}
/* Small builders, so a step reads as the list of its fields. */
function vnLabel(text,req,forId){return '<label class="ep-form-label"'+(forId?' for="'+forId+'"':'')+'>'+text+(req?' <span class="req">*</span>':'')+'</label>';}
function vnInp(k,label,req,ph,o){
  o=o||{};const d=vnDraft,id='vn-e-'+k;
  return '<div class="ep-form-group'+(o.full?' ep-form-full':'')+(o.off?' exp-dim':'')+'">'+vnLabel(label,req&&!o.off,id)
    +'<input class="ep-form-input" id="'+id+'" type="'+(o.type||'text')+'" value="'+attrSafe(d[k]||'')+'" placeholder="'+attrSafe(ph)+'"'
    +(o.oninput?' oninput="'+o.oninput+'"':'')+(o.off?' disabled':'')+(o.max?' maxlength="'+o.max+'"':'')+'>'
    +(o.off&&o.why?'<div class="ea-hint">'+o.why+'</div>':o.hint?'<div class="ea-hint">'+o.hint+'</div>':'')+'</div>';
}
function vnSel(k,label,opts,req,ph,o){
  o=o||{};const d=vnDraft,mk=o.search?axCS:apCS;
  return '<div class="ep-form-group'+(o.full?' ep-form-full':'')+'">'+vnLabel(label,req)+mk('vn-e-'+k,opts,d[k]||'',ph,o.hook)
    +(o.hint?'<div class="ea-hint">'+o.hint+'</div>':'')+'</div>';
}
function vnSeg(k,label,opts,req,hook,o){
  o=o||{};
  return '<div class="ep-form-group'+(o.full?' ep-form-full':'')+'">'+vnLabel(label,req)+ciRadio('vn-e-'+k,opts,vnDraft[k]||'',!o.wide,hook)+'</div>';
}
/* A number with its country code in front, as one control. */
function vnPhoneField(dk,nk,label,req,o){
  o=o||{};const d=vnDraft;
  return '<div class="ep-form-group'+(o.off?' exp-dim':'')+'">'+vnLabel(label,req&&!o.off,'vn-e-'+nk)
    +'<div class="vn-phone">'+apCS('vn-e-'+dk,VN_DIALS,d[dk],'Code')
    +'<input class="ep-form-input" id="vn-e-'+nk+'" type="tel" inputmode="numeric" value="'+attrSafe(d[nk]||'')+'" placeholder="'+(o.ph||'Mobile number')+'"'
    +(o.off?' disabled':'')+(o.oninput?' oninput="'+o.oninput+'"':'')+'></div>'
    +(o.extra||'')+(o.off&&o.why?'<div class="ea-hint">'+o.why+'</div>':'')+'</div>';
}
/* Years and months, each with its unit on the box. */
function vnDurField(k,label,req,hint){
  const d=vnDraft;
  const box=function(f,unit,max){
    return '<div class="input-suffix"><input id="vn-e-'+k+f+'" type="number" min="0" max="'+max+'" step="1" value="'+attrSafe(d[k+f]||'')+'" placeholder="00"><span class="sfx">'+unit+'</span></div>';
  };
  return '<div class="ep-form-group">'+vnLabel(label,req,'vn-e-'+k+'Y')+'<div class="vn-dur">'+box('Y','Years',50)+box('M','Months',11)+'</div>'
    +(hint?'<div class="ea-hint">'+hint+'</div>':'')+'</div>';
}
function vnSec(title,sub,body){
  return '<div class="policy-form-section ev-fsec ep-form-full vn-fsec"><div class="policy-section-title">'+title+'</div>'
    +(sub?'<p class="vn-sec-sub">'+sub+'</p>':'')+'<div class="ep-form-grid">'+body+'</div></div>';
}
/* Any pick that changes what the form shows: sync, then repaint only the body. */
function vnFormHook(){vnSync();vnRepaint();}
function vnRepaint(){
  if(vnModalOpen&&formRepaintParts(buildAddVnModalHTML(),['vn-m-body','vn-m-foot']))return;
  if(vnEditing&&isbTab)isbTab('vn',renderVnSidebar);else renderADTPage();
}
function vnPwLive(){const el=document.getElementById('vn-e-pw'),f=document.getElementById('vn-e-first');if(el&&f)el.value=vnPassword(f.value.trim());}
/* Typing the mobile also fills WhatsApp while the two are the same. */
function vnWaLive(){
  const same=document.getElementById('vn-e-waSame'),m=document.getElementById('vn-e-mobile'),w=document.getElementById('vn-e-wa');
  if(same&&same.checked&&m&&w)w.value=m.value;
}

function vnBasicFields(adding){
  const d=vnDraft;
  return vnSel('cat','Category',VN_CATEGORIES,true,'Select Category')
    +vnSel('process','Sales Order Type',VN_PROCESS,true,'Select Sales Order Type')
    +vnInp('first','First Name',true,'First name',{oninput:adding?'vnPwLive()':''})
    +vnInp('last','Last Name',true,'Last name')
    +vnInp('email','Email',true,'name@company.com',{type:'email',hint:adding?'Their sign-in, and where vendor emails go.':''})
    +vnInp('altEmail','Alternate Email',false,'Alternate email',{type:'email'})
    +(adding?'<div class="ep-form-group ep-form-full exp-dim vn-pw">'+vnLabel('Password',true,'vn-e-pw')
      +'<input class="ep-form-input" id="vn-e-pw" value="'+attrSafe(vnPassword(d.first))+'" disabled>'
      +'<div class="ea-hint">Set for them: Vendor + first name + 123. Used for the first sign-in only - they choose their own after.</div></div>':'')
    +vnPhoneField('dial','mobile','Mobile',true,{oninput:'vnWaLive()'})
    +vnPhoneField('altDial','altMobile','Alternate Mobile',false,{ph:'Alternate mobile'})
    +vnPhoneField('waDial','wa','WhatsApp Number',true,{ph:'WhatsApp number',off:d.waSame,why:'Same as the mobile number.',
      extra:'<label class="hdoc-check vn-same"><input type="checkbox" id="vn-e-waSame"'+(d.waSame?' checked':'')+' onchange="vnFormHook()"><span>Same as mobile</span></label>'})
    +vnInp('waGroup','WhatsApp Group',false,'WhatsApp group name')
    +'<div class="ep-form-group">'+vnLabel('Service Profile',false)+'<div class="vn-checks">'
      +VN_SERVICES.map(function(s,i){return '<label class="hdoc-check"><input type="checkbox" id="vn-e-svc-'+i+'"'+(d.svc.indexOf(s)>=0?' checked':'')+'><span>'+s+'</span></label>';}).join('')
    +'</div></div>'
    +vnSeg('area','Experience Area',VN_AREAS,true,'',{wide:true})
    +(adding?'':'<div class="ep-form-group ep-form-full">'+vnLabel('Green Channel',false)
      +'<label class="hdoc-check"><input type="checkbox" id="vn-e-green"'+(d.green?' checked':'')+'><span>Fast-track this vendor (shown as Green Channel on the listing)</span></label></div>'
      +'<div class="ep-form-group">'+vnLabel('Valid Until',false)+apCD('vn-e-validTo',d.validTo,'dd-mm-yyyy')+'<div class="ea-hint">Leave empty if the vendor has no end date.</div></div>');
}
function vnOtherFields(){
  const d=vnDraft,li=d.hasLi==='Yes';
  return vnInp('address','Vendor Address',false,'House, street, area',{full:true})
    +vnInp('city','City',false,'City')
    +vnInp('state','State',false,'State')
    +vnSel('country','Country',VN_COUNTRIES,true,'Select Country',{search:true})
    +vnInp('zip','ZIP Code',false,'ZIP code',{max:10})
    +vnSeg('hasLi','Have LinkedIn Profile',['Yes','No'],true,'vnFormHook()')
    +vnInp('li','LinkedIn Link',true,'https://www.linkedin.com/in/…',{type:'url',off:!li,why:d.hasLi==='No'?'They have no LinkedIn profile.':'Answer Have LinkedIn Profile first.'})
    +vnInp('tech','Technology',false,'e.g. SAP S/4HANA')
    +vnSel('vertical','Vertical',VN_VERTICALS,false,'Select Vertical')
    +vnSel('market','Market',VN_MARKETS,false,'Select Market')
    +vnInp('skype','Skype ID',false,'Skype ID')
    +vnSel('profile','Vendor Profile',VN_PROFILES,true,'Select Vendor Profile');
}
function vnProFields(){
  const d=vnDraft,pass=d.hasPass==='Yes';
  const why=d.hasPass==='No'?'They have no passport details to give.':'Answer Have Passport Details first.';
  return vnSel('nationality','Nationality',VN_COUNTRIES,true,'Select Nationality',{search:true})
    +vnSeg('hasPass','Have Passport Details',['Yes','No'],true,'vnFormHook()')
    +vnInp('passNo','Passport Number',true,'Passport number',{off:!pass,why:why,max:12})
    +'<div class="ep-form-group'+(pass?'':' exp-dim')+'">'+vnLabel('Passport Expiry Date',false)
      +(pass?apCD('vn-e-passExp',d.passExp,'dd-mm-yyyy'):'<input class="ep-form-input" disabled placeholder="dd-mm-yyyy"><div class="ea-hint">'+why+'</div>')+'</div>'
    +vnSel('visa','Visa',VN_VISAS,false,'Select Visa')
    +vnSel('visaStatus','Visa Status',VN_VISA_STATUS,false,'Select Visa Status')
    +vnInp('pan','PAN',false,'ABCDE1234F',{max:10,hint:'Indian tax ID - needed to pay a vendor in India.'})
    +vnInp('company','Current Company',true,'Current company')
    +vnSel('position','Position',VN_POSITIONS,true,'Select Vendor Role',{search:true})
    +vnDurField('exp','Total Experience',true)
    +vnDurField('rel','Relevant Experience',true,'In the position above. Cannot be more than the total.')
    +vnSel('location','Current Location',VN_COUNTRIES,true,'Select Current Location',{search:true})
    +'<div class="ep-form-group">'+vnLabel('Notice Period',false,'vn-e-notice')
      +'<div class="input-suffix vn-num"><input id="vn-e-notice" type="number" min="0" max="180" step="1" value="'+attrSafe(d.notice||'')+'" placeholder="0"><span class="sfx">Days</span></div></div>'
    +'<div class="ep-form-group">'+vnLabel('Current Salary (CTC)',false,'vn-e-salary')
      +'<div class="vn-phone vn-sal"><input class="ep-form-input" id="vn-e-salary" type="number" min="0" step="1" value="'+attrSafe(d.salary||'')+'" placeholder="Yearly amount">'
      +apCS('vn-e-salCur',VN_CURRENCIES,d.salCur,'Currency')+'</div></div>'
    +vnSeg('abroad','Interested in Working Abroad',['Yes','No'],false);
}
/* A language sits in one level only: what is picked in one level is not
   offered in the others. The menus are re-filled on each pick, not repainted,
   so the open menu stays open. */
function vnLangOpts(lvl,langs){
  const taken=[];VN_LANG_LEVELS.forEach(function(l){if(l[0]!==lvl)taken.push.apply(taken,langs[l[0]]||[]);});
  return VN_LANGS.filter(function(x){return taken.indexOf(x)<0;});
}
function vnLangHook(){
  const cur={};VN_LANG_LEVELS.forEach(function(l){cur[l[0]]=getMSValue('vn-e-l-'+l[0]);});
  VN_LANG_LEVELS.forEach(function(l){const s=apMSState['vn-e-l-'+l[0]];if(s)s.opts=vnLangOpts(l[0],cur);});
}
function vnLangFields(){
  const d=vnDraft;
  return VN_LANG_LEVELS.map(function(l){
    return '<div class="ep-form-group">'+vnLabel(l[1],false)+apMS('vn-e-l-'+l[0],vnLangOpts(l[0],d.langs),d.langs[l[0]]||[],'Select languages','vnLangHook')+'</div>';
  }).join('')
    +'<div class="ep-form-group"><div class="ea-hint vn-lang-hint">Expert: works and writes in it. Intermediate: holds a working conversation. Basic: gets by.</div></div>';
}

/* ── Attachments: the three asked-for documents, then any added ─────────
   ctx 'd' works on the Add form's draft, 'r' on the open vendor. */
function vnFilesOf(ctx){
  if(ctx==='d')return vnDraft?vnDraft.files:[];
  const r=vnRec(vnSelectedId);return r?r.files:[];
}
function vnIsSlot(f){return !!f.slot||(VN_FILE_SLOTS.indexOf(f.type)>=0&&f.name===f.type);}
function vnFilesHTML(ctx){
  const list=vnFilesOf(ctx);
  /* The first file of each asked-for type fills its slot; a slot with no
     file is still shown, ready to upload. Everything else is an added row. */
  const all=list.map(function(f,i){return {f:f,i:i};});
  const slots=VN_FILE_SLOTS.map(function(t){return all.find(function(x){return vnIsSlot(x.f)&&x.f.type===t;})||null;});
  const extra=all.filter(function(x){return slots.indexOf(x)<0;});
  const fileCell=function(f,i){
    return f.file
      ?'<span class="vn-file-chip" title="'+attrSafe(f.file)+'">'+VN_ICO.clip+'<span>'+sbEsc(f.file)+'</span></span>'
        +'<button type="button" class="att-row-btn is-danger" onclick="vnClearFile('+i+',\''+ctx+'\')" title="Remove file">'+AX_ICO.trash+'</button>'
      :'<label class="btn-outline btn-sm vn-up"><input type="file" hidden accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" onchange="vnPickFile(this,'+i+',\''+ctx+'\')">'
        +'<span class="vn-up-ico">'+AX_ICO.upload+'</span>Upload File</label>';
  };
  const slotRow=function(type,i){
    const f=i==null?{file:''}:list[i];
    return '<div class="vn-file-row"><div class="vn-file-meta"><div class="vn-file-name">'+type+'</div>'
      +'<div class="vn-file-sub">'+(f.file?'Uploaded'+(f.by?' by '+sbEsc(f.by)+' · '+String(f.at).split(' | ')[0]:''):'PDF, DOC or image · up to 5 MB')+'</div></div>'
      +'<div class="vn-file-act">'+(i==null?'<label class="btn-outline btn-sm vn-up"><input type="file" hidden accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" onchange="vnPickSlot(this,\''+type+'\',\''+ctx+'\')">'
        +'<span class="vn-up-ico">'+AX_ICO.upload+'</span>Upload File</label>':fileCell(f,i))+'</div></div>';
  };
  const extraRow=function(x){
    const f=x.f,i=x.i,tid='vn-ft-'+ctx+'-'+i;
    return '<div class="vn-file-row is-extra">'
      +'<input class="ep-form-input vn-file-in" value="'+attrSafe(f.name||'')+'" placeholder="Attachment name" oninput="vnFileField('+i+',\'name\',this.value,\''+ctx+'\')">'
      +'<div class="vn-file-type">'+apCS(tid,VN_FILE_TYPES,f.type||'','Attachment type','vnFileTypeHook')+'</div>'
      +'<div class="vn-file-act">'+fileCell(f,i)
      +'<button type="button" class="att-row-btn" onclick="vnDropFile('+i+',\''+ctx+'\')" title="Remove this attachment">'+AX_ICO.x+'</button></div></div>';
  };
  return '<div class="vn-files">'
    +VN_FILE_SLOTS.map(function(t,k){return slotRow(t,slots[k]?slots[k].i:null);}).join('')
    +extra.map(extraRow).join('')
    +'</div>'
    +'<button type="button" class="btn-outline vn-add-more" onclick="vnAddFile(\''+ctx+'\')">'+AX_ICO.plus+' Add Another Attachment</button>';
}
function vnFilesRepaint(ctx){
  if(ctx==='d'){vnSync();vnRepaint();return;}
  isbTab('vn',renderVnSidebar);
}
function vnReadFile(input){
  const f=input.files&&input.files[0];input.value='';
  if(!f)return null;
  if(f.size>5*1024*1024){showToast('File is over 5 MB','error',f.name);return null;}
  return f;
}
function vnPickFile(input,i,ctx){
  const f=vnReadFile(input);if(!f)return;
  const list=vnFilesOf(ctx),x=list[i];if(!x)return;
  x.file=f.name;x.url=URL.createObjectURL(f);x.by=CURRENT_USER;x.at=axStamp();
  if(ctx==='r'){vnFileLog('Uploaded '+(x.name||x.type||'an attachment')+' ('+f.name+').');showToast('File uploaded','success',f.name);}
  vnFilesRepaint(ctx);
}
function vnPickSlot(input,type,ctx){
  const f=vnReadFile(input);if(!f)return;
  vnFilesOf(ctx).push({slot:true,type:type,name:type,file:f.name,url:URL.createObjectURL(f),by:CURRENT_USER,at:axStamp()});
  if(ctx==='r'){vnFileLog('Uploaded '+type+' ('+f.name+').');showToast(type+' uploaded','success',f.name);}
  vnFilesRepaint(ctx);
}
function vnClearFile(i,ctx){
  const list=vnFilesOf(ctx),x=list[i];if(!x)return;
  if(ctx==='r')vnFileLog('Removed '+(x.name||x.type)+' ('+x.file+').');
  if(vnIsSlot(x))list.splice(i,1);else{x.file='';x.url='';}
  vnFilesRepaint(ctx);
}
function vnAddFile(ctx){vnFilesOf(ctx).push({type:'',name:'',file:'',url:''});vnFilesRepaint(ctx);}
function vnDropFile(i,ctx){
  const list=vnFilesOf(ctx),x=list[i];if(!x)return;
  if(ctx==='r'&&x.file)vnFileLog('Removed '+(x.name||x.type||'an attachment')+' ('+x.file+').');
  list.splice(i,1);vnFilesRepaint(ctx);
}
function vnFileField(i,k,v,ctx){const x=vnFilesOf(ctx)[i];if(x)x[k]=v;}
function vnFileTypeHook(val,csid){
  const m=String(csid).match(/^vn-ft-(d|r)-(\d+)$/);if(!m)return;
  const x=vnFilesOf(m[1])[Number(m[2])];if(x)x.type=val;
}
/* A file added or removed on the panel is a log line, not a status move. */
function vnFileLog(text){
  const r=vnRec(vnSelectedId);if(!r)return;
  vnSeedLogs(r);const s=stampNow();
  r.logs.unshift({date:s.date,time:s.time,user:CURRENT_USER,status:r.status,action:text});
}

/* ── Skills: pick one, say how long, Add ───────────────────────────────── */
function vnHolder(ctx){return ctx==='d'?vnDraft:vnRec(vnSelectedId);}
/* The main skill is the one the vendor is put forward for; the first added
   is main until another is made main (the old Change Main Skill). */
function vnMainSid(o){if(!o||!o.skills.length)return null;return o.skills.some(function(s){return s.sid===o.mainSid;})?o.mainSid:o.skills[0].sid;}
function vnMakeMain(i,ctx){
  if(ctx==='d')vnSync();
  const o=vnHolder(ctx),s=o&&o.skills[i];if(!s)return;
  o.mainSid=s.sid;
  if(ctx==='r'){vnFileLog('Main skill is now '+s.name+'.');showToast('Main skill changed','success',s.name);vnPanel();return;}
  vnRepaint();
}
function vnSkillsOf(ctx){
  if(ctx==='d')return vnDraft?vnDraft.skills:[];
  const r=vnRec(vnSelectedId);return r?r.skills:[];
}
function vnSkillsHTML(ctx){
  const list=vnSkillsOf(ctx),p='vn-s-'+ctx;
  const opts=VN_SKILLS.filter(function(s){return !list.some(function(x){return x.sid===s.sid;});}).map(function(s){return s.name;});
  return '<div class="vn-skill-add">'
      +'<div class="ep-form-group">'+vnLabel('Skill',true)+axCS(p+'-name',opts,'','Search skill')+'</div>'
      +'<div class="ep-form-group">'+vnLabel('Skill Experience',true,p+'-y')+'<div class="vn-dur">'
        +'<div class="input-suffix"><input id="'+p+'-y" type="number" min="0" max="50" step="1" placeholder="00"><span class="sfx">Years</span></div>'
        +'<div class="input-suffix"><input id="'+p+'-m" type="number" min="0" max="11" step="1" placeholder="00"><span class="sfx">Months</span></div></div></div>'
      +'<button type="button" class="btn-primary vn-skill-btn" onclick="vnAddSkill(\''+ctx+'\')">Add Skill</button>'
    +'</div>'
    +(list.length
      ?'<div class="sb-hist-wrap"><table class="ax-hist vn-skills"><thead><tr><th>S. No</th><th>Skill ID</th><th>Skill</th><th>Category</th><th>Type</th><th>Experience</th><th></th></tr></thead><tbody>'
        +list.map(function(s,i){
          const main=s.sid===vnMainSid(vnHolder(ctx));
          return '<tr><td>'+(i+1)+'</td><td>'+s.sid+'</td><td><b>'+sbEsc(s.name)+'</b>'+(main?' <span class="vn-tag">Main</span>':'')+'</td><td>'+s.cat+'</td><td>'+s.type+'</td><td>'+vnDur(s.y,s.m)+'</td>'
            +'<td class="vn-skill-x">'+(main?'':'<button type="button" class="btn-outline btn-sm" onclick="vnMakeMain('+i+',\''+ctx+'\')">Make Main</button>')+'<button type="button" class="att-row-btn is-danger" onclick="vnDropSkill('+i+',\''+ctx+'\')" title="Remove '+attrSafe(s.name)+'">'+AX_ICO.trash+'</button></td></tr>';
        }).join('')+'</tbody></table></div>'
      :'<div class="lp-wf-empty">No skills yet.'+(ctx==='d'?' Add at least one to add the vendor.':'')+'</div>');
}
function vnAddSkill(ctx){
  const p='vn-s-'+ctx,name=getCSValue(p+'-name'),s=vnSkillByName(name);
  const y=(document.getElementById(p+'-y')||{}).value||'',m=(document.getElementById(p+'-m')||{}).value||'';
  if(!s){showToast('Pick a skill first','error');return;}
  if(y===''&&m===''){showToast('Skill Experience is required','error','Years, months or both.');return;}
  const Y=parseInt(y||'0',10),M=parseInt(m||'0',10);
  if(isNaN(Y)||Y<0||Y>50||isNaN(M)||M<0||M>11){showToast('Check the experience','error','Years 0-50, months 0-11.');return;}
  if(ctx==='d')vnSync();
  const list=vnSkillsOf(ctx);
  if(list.some(function(x){return x.sid===s.sid;})){showToast(s.name+' is already added','info');return;}
  list.push(Object.assign({y:String(Y),m:String(M)},s));
  if(ctx==='r'){vnFileLog('Added skill '+s.name+' ('+vnDur(Y,M)+').');showToast('Skill added','success',s.name+' · '+vnDur(Y,M));isbTab('vn',renderVnSidebar);return;}
  vnRepaint();
}
function vnDropSkill(i,ctx){
  if(ctx==='d')vnSync();
  const list=vnSkillsOf(ctx),s=list[i];if(!s)return;
  if(ctx==='r'&&list.length===1){showToast('A vendor keeps at least one skill','error','Add the new skill first, then remove this one.');return;}
  list.splice(i,1);
  if(ctx==='r'){vnFileLog('Removed skill '+s.name+'.');isbTab('vn',renderVnSidebar);return;}
  vnRepaint();
}

/* ── Checks, one step at a time ────────────────────────────────────────── */
const VN_EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function vnDigitsOK(v){const n=String(v||'').replace(/\D/g,'').length;return n>=7&&n<=15&&!/[^\d\s-]/.test(String(v));}
function vnStepError(i,d,selfId){
  const need=function(list){for(let k=0;k<list.length;k++){if(!String(d[list[k][0]]||'').trim())return list[k][1]+' is required';}return '';};
  let e='';
  if(i===0){
    e=need([['cat','Category'],['process','Sales Order Type'],['first','First Name'],['last','Last Name'],['email','Email'],['mobile','Mobile']]);if(e)return e;
    if(!VN_EMAIL_RE.test(d.email))return 'Enter a valid email address';
    if(d.altEmail&&!VN_EMAIL_RE.test(d.altEmail))return 'Enter a valid alternate email';
    if(d.altEmail&&d.altEmail.toLowerCase()===d.email.toLowerCase())return 'Alternate Email is the same as Email';
    const twin=vendorsData.find(function(x){return x.id!==selfId&&x.status!=='Deleted'&&x.email.toLowerCase()===d.email.toLowerCase();});
    if(twin)return 'Email already belongs to '+vnName(twin)+' ('+vnKey(twin)+')';
    if(!vnDigitsOK(d.mobile))return 'Enter a valid mobile number';
    if(d.altMobile&&!vnDigitsOK(d.altMobile))return 'Enter a valid alternate mobile number';
    if(!d.waSame&&!d.wa)return 'WhatsApp Number is required';
    if(!d.waSame&&!vnDigitsOK(d.wa))return 'Enter a valid WhatsApp number';
    if(!d.area)return 'Experience Area is required';
  }else if(i===1){
    e=need([['country','Country'],['hasLi','Have LinkedIn Profile']]);if(e)return e;
    if(d.hasLi==='Yes'&&!d.li)return 'LinkedIn Link is required';
    if(d.hasLi==='Yes'&&!/linkedin\.com\//i.test(d.li))return 'LinkedIn Link should be a linkedin.com address';
    if(!d.profile)return 'Vendor Profile is required';
  }else if(i===2){
    e=need([['nationality','Nationality'],['hasPass','Have Passport Details']]);if(e)return e;
    if(d.hasPass==='Yes'&&!d.passNo)return 'Passport Number is required';
    if(d.hasPass==='Yes'&&!/^[A-Za-z0-9]{6,12}$/.test(d.passNo))return 'Passport Number is 6-12 letters and digits';
    e=need([['company','Current Company'],['position','Position']]);if(e)return e;
    if(d.expY===''&&d.expM==='')return 'Total Experience is required';
    if(d.relY===''&&d.relM==='')return 'Relevant Experience is required';
    const bad=['expY','relY'].some(function(k){const n=Number(d[k]||0);return n<0||n>50||n%1;})||['expM','relM'].some(function(k){const n=Number(d[k]||0);return n<0||n>11||n%1;});
    if(bad)return 'Experience is whole years (0-50) and months (0-11)';
    if(vnMonths(d.relY,d.relM)>vnMonths(d.expY,d.expM))return 'Relevant Experience cannot be more than Total Experience';
    if(!d.location)return 'Current Location is required';
    if(d.notice!==''&&(Number(d.notice)<0||Number(d.notice)%1))return 'Notice Period is a whole number of days';
    if(d.salary&&!d.salCur)return 'Pick the salary currency';
    if(d.pan&&!/^[A-Z]{5}[0-9]{4}[A-Z]$/i.test(d.pan))return 'PAN is 5 letters, 4 digits, 1 letter (ABCDE1234F)';
  }else if(i===5){
    if(!d.skills.length)return 'Add at least one skill';
  }
  return '';
}
/* The first step before `upto` that still has something missing. */
function vnFirstBad(d,upto,selfId){
  for(let i=0;i<upto;i++){if(vnStepError(i,d,selfId))return i;}
  return -1;
}

/* ── + Add: the six-step wizard ────────────────────────────────────────── */
function startAddVn(){
  if(page!=='vendors')navigatePage('vendors');
  vnDropEdit();vnImportOpen=false;
  vnDraft=vnBlank();vnStep=0;vnModalOpen=true;
  renderADTPage();
}
function cancelAddVn(){vnModalOpen=false;vnDraft=null;vnStep=0;renderADTPage();}
function vnStepBody(){
  const i=vnStep,body=[vnBasicFields(true),vnOtherFields(),vnProFields(),vnLangFields(),'',''][i];
  if(i===4)return vnSec(VN_STEPS[i],VN_STEP_SUB[i],'<div class="ep-form-group ep-form-full">'+vnFilesHTML('d')+'</div>');
  if(i===5)return vnSec(VN_STEPS[i],VN_STEP_SUB[i],'<div class="ep-form-group ep-form-full">'+vnSkillsHTML('d')+'</div>');
  return vnSec(VN_STEPS[i],VN_STEP_SUB[i],body);
}
function buildAddVnModalHTML(){
  const last=vnStep===VN_STEPS.length-1;
  return '<div class="ct-modal-overlay">'
    +'<div class="ct-modal ct-modal--form ax-modal vn-modal" onclick="event.stopPropagation()">'
    +'<div class="ct-modal-hdr"><span class="ct-modal-title">Add Vendor</span>'
      +'<button class="ct-modal-close" onclick="cancelAddVn()">'+AX_ICO.x+'</button></div>'
    +'<p class="ct-modal-sub">Six short steps. The vendor is added as Pending until someone verifies the details. Fields marked <span class="req">*</span> are required.</p>'
    +'<div class="ep-form-card ev-form-card vn-form-card" id="vn-m-body"><div class="vn-steps">'+ciStepper(VN_STEPS,vnStep,'vnGoStep')+'</div>'+vnStepBody()+'</div>'
    +'<div class="ct-modal-foot" id="vn-m-foot">'
      +'<button class="ep-cancel-btn" onclick="'+(vnStep===0?'cancelAddVn()':'vnGoStep('+(vnStep-1)+')')+'">'+(vnStep===0?'Cancel':'Back')+'</button>'
      +'<div class="ct-modal-btns"><span class="vn-step-of">Step '+(vnStep+1)+' of '+VN_STEPS.length+'</span>'
        +'<button class="ep-save-btn" onclick="'+(last?'submitAddVn()':'vnGoStep('+(vnStep+1)+')')+'">'+(last?'Add Vendor':'Next')+'</button></div>'
    +'</div></div></div>';
}
/* Back is always open; forward only past steps that are complete. */
function vnGoStep(to){
  vnSync();
  if(to>vnStep){
    const bad=vnFirstBad(vnDraft,to);
    if(bad>=0){
      const msg=vnStepError(bad,vnDraft),moved=bad!==vnStep;
      if(moved){vnStep=bad;vnRepaint();}
      showToast(msg,'error',moved?'Finish the '+VN_STEPS[bad]+' step first.':'');
      return;
    }
  }
  vnStep=Math.max(0,Math.min(VN_STEPS.length-1,to));
  vnRepaint();
  const m=document.querySelector('.vn-modal');if(m)m.scrollTop=0;
  const ov=document.querySelector('.ct-modal-overlay.fp-page');if(ov)ov.scrollTop=0;
}
function submitAddVn(){
  vnSync();
  const d=vnDraft;
  const bad=vnFirstBad(d,VN_STEPS.length);
  if(bad>=0){const msg=vnStepError(bad,d);if(bad!==vnStep){vnStep=bad;vnRepaint();}showToast(msg,'error',VN_STEPS[bad]+' step');return;}
  const s=stampNow();
  const key=Math.max.apply(null,vendorsData.map(function(x){return x.key;}))+1;
  const r=Object.assign(vnDraftOf(d),{id:vnNextId++,key:key,status:'Pending',createdBy:CURRENT_USER,createdAt:axStamp()});
  r.files=r.files.filter(function(f){return f.file;}).map(function(f){return {type:f.type||'Other',name:f.name||f.type||'Attachment',file:f.file,url:f.url,by:CURRENT_USER,at:r.createdAt};});
  if(!r.skills.some(function(k){return k.sid===r.mainSid;}))r.mainSid=r.skills[0].sid;
  if(r.hasLi!=='Yes')r.li='';
  if(r.hasPass!=='Yes'){r.passNo='';r.passExp='';}
  r.logs=[{date:s.date,time:s.time,user:CURRENT_USER,status:'Pending',action:'Vendor added. Waiting for the details to be verified.'}];
  vendorsData.unshift(r);
  lpLanded('vendors',r.id);
  vnModalOpen=false;vnDraft=null;vnStep=0;
  renderADTPage();
  showToast('Vendor added','success',vnName(r)+' · '+vnKey(r)+' is Pending. Sign-in password: '+vnPassword(r.first)+'.');
}

/* ── Detail panel ──────────────────────────────────────────────────────── */
function vnDropEdit(){vnEditing='';vnDraft=null;}
function openVnSidebar(id,tab){
  if(vnSelectedId!=null&&vnSelectedId!==id&&sbLeaveGuard('vn',function(){openVnSidebar(id,tab);}))return;
  if(vnSelectedId!==id){vnDropEdit();vnBpOpen='';vnBankOpen=false;vnCallLine='';}
  vnTab=tab||sbKeepTab(vnSelectedId,vnTab);vnSelectedId=id;
  const sb=document.getElementById('vn-split-sb');if(sb)sb.classList.add('open');
  isbTab('vn',renderVnSidebar);
  document.querySelectorAll('.vn-row').forEach(function(r){r.classList.toggle('lp-row-selected',r.id==='vn-row-'+id);});
}
function closeVnSidebar(){
  if(sbLeaveGuard('vn',closeVnSidebar))return;
  vnDropEdit();vnSelectedId=null;
  const sb=document.getElementById('vn-split-sb');if(sb)sb.classList.remove('open');
  document.querySelectorAll('.vn-row').forEach(function(r){r.classList.remove('lp-row-selected');});
}
function navVnTab(t){if(vnEditing&&!sbHasDraft('vn'))vnDropEdit();vnBpOpen='';vnBankOpen=false;vnTab=t;isbTab('vn',renderVnSidebar);}

function vnSeedLogs(r){
  const p=String(r.createdAt).split(' | ');
  const fx=[{date:p[0],time:p[1]||'09:00:00 AM',user:r.createdBy,status:'Pending',action:'Vendor added. Waiting for the details to be verified.'}];
  if(r.status==='Active'||r.status==='Inactive')fx.unshift({date:p[0],time:'06:10:00 PM',user:'Shaun Test1',status:'Active',action:'Resume, ID proof and contact details checked.'});
  if(r.status==='Inactive')fx.unshift({date:p[0],time:'06:40:00 PM',user:'Shaun Test1',status:'Inactive',action:'Not taking new work this year.'});
  return seedLogs(r,fx);
}
const VN_STEP_TITLE={'Pending':'Vendor Added','Active':'Vendor Active','Inactive':'Vendor Inactive','Deleted':'Vendor Deleted'};
function vnWorkflow(r){
  const done=wfDoneFromLogs(vnSeedLogs(r),function(st){return VN_STEP_TITLE[st]||st;});
  const LEFT={'Pending':[{title:'Verify details and mark Active',owner:'Vendor Manager'}],'Inactive':[{title:'Mark Active or Delete',owner:'Vendor Manager'}]};
  return wfPlan(done,LEFT[r.status]||[]);
}
function vnLangText(r){
  return VN_LANG_LEVELS.map(function(l){const v=r.langs&&r.langs[l[0]]||[];return v.length?l[1]+': '+v.join(', '):'';}).filter(Boolean).join(' · ');
}
function vnAddress(r){return [r.address,r.city,r.state,r.zip,r.country].filter(Boolean).join(', ');}

function renderVnSidebar(){
  const r=vnRec(vnSelectedId);if(!r)return '';
  const tabs=[{id:'basic-details',label:'Basic Details'},{id:'logs',label:'Logs'},{id:'history',label:'History'},
    {id:'professional',label:'Professional'},{id:'skills',label:'Skills'},
    {id:'attachments',label:'Attachments'},
    {id:'verification',label:'Verification'},{id:'banks',label:'Bank Accounts'},{id:'calls',label:'Calls'},{id:'events',label:'Events'},{id:'deals',label:'Deals'},
    {id:'workflow',label:'Workflow'}];
  const tabBar=axTabBar('vn',tabs,vnTab,'navVnTab','closeVnSidebar');
  const hero=function(editing,edit){return sbHero({icon:VN_ICO.hero,name:sbEsc(vnName(r)),meta:[vnKey(r),r.cat,r.position],
    status:axBadge(statusTone(r.status),r.status),editing:editing,onEdit:edit});};
  const link=function(url){return url?'<a class="rb-link" href="'+attrSafe(url)+'" target="_blank" rel="noopener">'+sbEsc(url.replace(/^https?:\/\/(www\.)?/,''))+'</a>':'';};
  let body='';
  if(vnTab==='basic-details'&&vnEditing==='basic'){
    body=hero(true)+axInlineFormHTML(vnSec('Basic','',vnBasicFields(false))+vnSec('Other Details','',vnOtherFields()),'vnCancelEdit()','vnSaveEdit()');
  }else if(vnTab==='basic-details'){
    body=hero(false,'vnStartEdit(\'basic\')')
      +'<div class="lp-sb-detail-grid">'
      +axField(AX_ICO.fTag,'Category',r.cat)
      +axField(AX_ICO.fBox,'Sales Order Type',r.process)
      +axField(AX_ICO.fMail,'Email',sbEsc(r.email))
      +axField(AX_ICO.fMail,'Alternate Email',sbEsc(r.altEmail))
      +axField(VN_ICO.phone,'Mobile',vnPhone(r.dial,r.mobile))
      +axField(VN_ICO.phone,'Alternate Mobile',vnPhone(r.altDial,r.altMobile))
      +axField(VN_ICO.chat,'WhatsApp',vnPhone(r.waDial,r.wa)+(r.waSame?' <span class="ax-sub">Same as mobile</span>':''))
      +axField(VN_ICO.chat,'WhatsApp Group',sbEsc(r.waGroup))
      +axField(AX_ICO.fBox,'Service Profile',(r.svc||[]).join(', ')||'None')
      +axField(AX_ICO.fCheck,'Experience Area',r.area)
      +axField(AX_ICO.fPin,'Address',sbEsc(vnAddress(r)),true)
      +axField(VN_ICO.link,'LinkedIn',r.hasLi==='Yes'?link(r.li):'No LinkedIn profile')
      +axField(AX_ICO.fMonitor,'Technology',sbEsc(r.tech))
      +axField(AX_ICO.fBuild,'Vertical',r.vertical)
      +axField(VN_ICO.globe,'Market',r.market)
      +axField(VN_ICO.chat,'Skype ID',sbEsc(r.skype))
      +axField(AX_ICO.fUser,'Vendor Profile',r.profile)
      +axField(AX_ICO.fShield,'Green Channel',r.green?'<span class="vn-gc-txt">Yes - fast-tracked</span>':'No')
      +axField(AX_ICO.fCal,'Valid Until',r.validTo?cdLabel(r.validTo):'Not set')
      +axField(AX_ICO.fUser,'Added By',r.createdBy)
      +axField(AX_ICO.fCal,'Added On',String(r.createdAt).split(' | ')[0])
      +'</div>';
  }else if(vnTab==='professional'&&vnEditing==='pro'){
    body=hero(true)+axInlineFormHTML(vnSec('Professional','',vnProFields())+vnSec('Languages','',vnLangFields()),'vnCancelEdit()','vnSaveEdit()');
  }else if(vnTab==='professional'){
    body=hero(false,'vnStartEdit(\'pro\')')
      +'<div class="lp-sb-detail-grid">'
      +axField(VN_ICO.globe,'Nationality',r.nationality)
      +axField(AX_ICO.fKey,'Passport',r.hasPass==='Yes'?sbEsc(r.passNo)+(r.passExp?' <span class="ax-sub">Expires '+cdLabel(r.passExp)+'</span>':''):'No passport details')
      +axField(AX_ICO.fCheck,'Visa',r.visa?r.visa+(r.visaStatus?' <span class="ax-sub">'+r.visaStatus+'</span>':''):'')
      +axField(AX_ICO.fHash,'PAN',r.pan)
      +axField(AX_ICO.fBuild,'Current Company',sbEsc(r.company))
      +axField(AX_ICO.fUser,'Position',r.position)
      +axField(AX_ICO.fPin,'Current Location',r.location)
      +axField(AX_ICO.fClock,'Total Experience',vnDur(r.expY,r.expM))
      +axField(AX_ICO.fClock,'Relevant Experience',vnDur(r.relY,r.relM))
      +axField(AX_ICO.fCal,'Notice Period',r.notice!==''?r.notice+' days':'')
      +axField(AX_ICO.fCash,'Current Salary (CTC)',vnMoney(r))
      +axField(VN_ICO.globe,'Interested in Working Abroad',r.abroad)
      +axField(VN_ICO.book,'Languages',vnLangText(r)||'None added',true)
      +'</div>';
  }else if(vnTab==='skills'){
    body='<div class="lp-sb-view-header"><span class="lp-sb-section-title">Skills</span><span class="ax-count">'+r.skills.length+'</span></div>'+vnSkillsHTML('r');
  }else if(vnTab==='attachments'){
    body='<div class="lp-sb-view-header"><span class="lp-sb-section-title">Attachments</span><span class="ax-count">'+r.files.filter(function(f){return f.file;}).length+' on file</span></div>'+vnFilesHTML('r');
  }else if(vnTab==='verification'){
    body='<div class="lp-sb-view-header"><span class="lp-sb-section-title">Verification</span></div>'+vnVerifyHTML(r);
  }else if(vnTab==='banks'){
    body=vnBanksHTML(r);
  }else if(vnTab==='calls'){
    body=vnCallsHTML(r);
  }else if(vnTab==='events'){
    body='<div class="lp-sb-view-header"><span class="lp-sb-section-title">Send an Event</span></div>'+vnEventsHTML(r);
  }else if(vnTab==='deals'){
    body=vnDealsHTML(r);
  }else if(vnTab==='logs'){
    body=lpLogsView(vnSeedLogs(r),vnLogFormHTML(r),{labels:VN_MOVE_LABELS});
  }else if(vnTab==='history'){
    body=sbHistoryHTML(r);
  }else{
    body=wfTimelineHTML(vnWorkflow(r));
  }
  return tabBar+'<div class="lp-isb-body">'+body+'</div>';
}
function vnMoves(r){return VN_MOVES[r.status]||[];}
function vnLogFormHTML(r){
  return '<div class="lp-logs-form">'
    +'<div class="lp-logs-form-header"><span class="lp-log-dot"></span>'+r.status+'</div>'
    +'<p class="lp-logs-form-sub">'+(r.status==='Pending'?'Verify the details, then mark this vendor active - or inactive or deleted - and say why':'Mark this vendor active or inactive, or delete them, and say why')+'</p>'
    +lpLogStatusField('vn-log-status-sel',r.status,[r.status].concat(vnMoves(r)))
    +'<div class="lp-logs-form-label">Comment <span class="lp-logs-form-req">*</span></div>'
    +'<textarea class="lp-logs-form-textarea" id="vn-log-comment-inp" placeholder="Enter comment"></textarea>'
    +'<div style="display:flex;gap:10px;margin-top:12px">'
    +'<button class="ep-cancel-btn" style="flex:1" onclick="navVnTab(\'logs\')">Cancel</button>'
    +'<button class="lp-logs-save-btn" style="flex:1" onclick="vnSaveLog('+r.id+')">Submit</button>'
    +'</div></div>';
}
function vnSaveLog(id){
  const r=vnRec(id);if(!r)return;
  vnSeedLogs(r);
  if(!lpCommitLog(r,'vn-log-status-sel','vn-log-comment-inp',r.logs))return;
  if(r.status==='Deleted'){
    vnDropEdit();vnSelectedId=null;renderADTPage();
    showToast('Vendor deleted','success',vnKey(r)+' · '+vnName(r)+' is off the listing.');return;
  }
  renderADTPage();
  showToast('Log added','success',vnKey(r)+' is now '+r.status+'.');
}

/* Edit: Basic Details edits Basic and Other Details; Professional edits
   Professional and Languages. Skills and Attachments change in place. */
function vnStartEdit(part){
  const r=vnRec(vnSelectedId);if(!r)return;
  vnEditing=part;vnDraft=vnDraftOf(r);
  vnDraftOrig=JSON.stringify(vnDraft);
  isbTab('vn',renderVnSidebar);
}
function vnCancelEdit(){vnDropEdit();isbTab('vn',renderVnSidebar);}
function vnSaveEdit(){
  const r=vnRec(vnSelectedId);if(!r||!vnDraft)return;
  vnSync();
  const d=vnDraft,steps=vnEditing==='basic'?[0,1]:[2];
  for(let k=0;k<steps.length;k++){const e=vnStepError(steps[k],d,r.id);if(e){showToast(e,'error');return;}}
  if(d.hasLi!=='Yes')d.li='';
  if(d.hasPass!=='Yes'){d.passNo='';d.passExp='';}
  const keep={files:r.files,skills:r.skills,mainSid:r.mainSid,banks:r.banks,calls:r.calls,sent:r.sent,deals:r.deals,verify:r.verify,
    logisticBp:r.logisticBp,financeBp:r.financeBp,rtr:r.rtr,bench:r.bench,onsite:r.onsite};
  if(vnEditing==='pro')keep.green=r.green;
  Object.assign(r,d,keep);
  vnDropEdit();
  renderADTPage();
  showToast('Vendor updated','success',vnName(r)+' saved.');
}

/* ── The panel's working tabs ──────────────────────────────────────────────
   The old panel had sixteen tabs. Other and Language are folded into Basic
   Details and Professional; Status, Bank Account Detail, Call, New Events and
   Vendor Deal History are the five below. Each change made here is a line
   in Logs, so Logs stays the one record of what was done to a vendor. */
function vnPanel(){isbTab('vn',renderVnSidebar);}
function vnState(ok,yes,no){return '<span class="'+(ok?'vn-ok':'vn-bad')+'">'+(ok?yes:no)+'</span>';}
function vnChk(label,sub,state,act){
  return '<div class="vn-chk"><div class="vn-chk-txt"><div class="vn-chk-l">'+label+'</div>'+(sub?'<div class="vn-chk-s">'+sub+'</div>':'')+'</div>'
    +'<div class="vn-chk-r">'+state+(act||'')+'</div></div>';
}
/* Verification (the old Status tab). What can be read off the record -
   resume, skills, submissions - is derived, never ticked by hand. */
let vnBpOpen='';
const VN_FLAGS={green:'Green Channel',rtr:'Right to Represent',bench:'Bench Sales',onsite:'On Site'};
function vnVerifyHTML(r){
  const yn=function(k){return ciRadio('vn-v-'+k,['Yes','No'],r[k]?'Yes':'No',true,'vnFlag(\''+k+'\')');};
  const bp=function(k,label,sub){
    const v=r[k+'Bp'];
    if(vnBpOpen===k)return vnChk(label,sub,'','<input class="ep-form-input vn-bp-in" id="vn-bp-'+k+'" value="'+attrSafe(v||'')+'" placeholder="BP code" maxlength="20"'
      +' onkeydown="if(event.key===\'Enter\')vnBpSave(\''+k+'\');else if(event.key===\'Escape\')vnBpEdit(\'\');">'
      +'<button type="button" class="btn-primary btn-sm" onclick="vnBpSave(\''+k+'\')">Save</button>'
      +'<button type="button" class="btn-outline btn-sm" onclick="vnBpEdit(\'\')">Cancel</button>');
    return vnChk(label,sub,v?'<b class="vn-code">'+sbEsc(v)+'</b>':'<span class="vn-none">Not set</span>',
      '<button type="button" class="btn-outline btn-sm" onclick="vnBpEdit(\''+k+'\')">'+(v?'Change':AX_ICO.plus+' Add')+'</button>');
  };
  const vf=r.verify||{};
  const hasResume=r.files.some(function(f){return f.type==='Resume'&&f.file;});
  return '<div class="vn-sec-h">Contact</div><div class="vn-chks">'
      +vnChk('Email Verified',sbEsc(r.email)+(vf.emailSent&&!vf.email?' · link sent '+vf.emailSent:''),vnState(vf.email,'Verified','Not verified'),
        vf.email?'':'<button type="button" class="btn-outline btn-sm" onclick="vnSendEvent(\'Email Verification\')">'+(vf.emailSent?'Resend Link':'Send Link')+'</button>'
          +'<button type="button" class="btn-outline btn-sm" onclick="vnVerify(\'email\')">Mark Verified</button>')
      +vnChk('Phone Verified',vnPhone(r.dial,r.mobile)+' · confirm it on a call from the Calls tab',vnState(vf.phone,'Verified','Not verified'),
        vf.phone?'':'<button type="button" class="btn-outline btn-sm" onclick="vnVerify(\'phone\')">Mark Verified</button>')
    +'</div><div class="vn-sec-h">Readiness</div><div class="vn-chks">'
      +vnChk('Resume Available','From Attachments',vnState(hasResume,'Yes','No'),hasResume?'':'<button type="button" class="btn-outline btn-sm" onclick="navVnTab(\'attachments\')">Upload</button>')
      +vnChk('Skills Available','From Skills',vnState(r.skills.length,r.skills.length+' added','None'))
      +vnChk('Submissions','Deals this vendor has been put forward for','<b>'+r.deals.length+'</b>',r.deals.length?'<button type="button" class="btn-outline btn-sm" onclick="navVnTab(\'deals\')">View</button>':'')
      +vnChk('Right to Represent (RTR)','The vendor has agreed we may put them forward','',yn('rtr'))
      +vnChk('Bench Sales','Available now, between engagements','',yn('bench'))
      +vnChk('On Site','Can work from the client\'s site','',yn('onsite'))
      +vnChk('Green Channel','Fast-tracked: shown on the listing under the name','',yn('green'))
    +'</div><div class="vn-sec-h">Business Partner Codes</div><div class="vn-chks">'
      +bp('logistic','Logistic BP','The vendor\'s code in the logistics system')
      +bp('finance','Finance BP','The vendor\'s code for payments')
    +'</div>';
}
function vnFlag(k){
  const r=vnRec(vnSelectedId);if(!r)return;
  const on=ciPicked('vn-v-'+k)==='Yes';
  if(!!r[k]===on)return;
  r[k]=on;vnFileLog(VN_FLAGS[k]+' set to '+(on?'Yes':'No')+'.');
  showToast(VN_FLAGS[k]+(on?' on':' off'),'success',vnName(r));
  if(k==='green')renderADTPage();else vnPanel();
}
function vnVerify(k){
  const r=vnRec(vnSelectedId);if(!r)return;
  r.verify=r.verify||{};r.verify[k]=true;
  vnFileLog((k==='email'?'Email':'Phone')+' marked verified.');
  showToast((k==='email'?'Email':'Phone')+' verified','success',vnName(r));vnPanel();
}
function vnBpEdit(k){vnBpOpen=k;vnPanel();if(k)axFocus('vn-bp-'+k);}
function vnBpSave(k){
  const r=vnRec(vnSelectedId),el=document.getElementById('vn-bp-'+k);if(!r||!el)return;
  const v=el.value.trim().toUpperCase();
  if(!v){showToast('Enter the BP code','error');el.focus();return;}
  if(!/^[A-Z0-9-]{3,20}$/.test(v)){showToast('BP code is letters, digits and dashes','error');el.focus();return;}
  const twin=vendorsData.find(function(x){return x.id!==r.id&&x[k+'Bp']===v;});
  if(twin){showToast('BP code already used','error',vnName(twin)+' ('+vnKey(twin)+') has '+v+'.');return;}
  const was=r[k+'Bp'];r[k+'Bp']=v;vnBpOpen='';
  vnFileLog((k==='logistic'?'Logistic':'Finance')+' BP '+(was?'changed from '+was+' to ':'set to ')+v+'.');
  showToast((k==='logistic'?'Logistic':'Finance')+' BP saved','success',v);vnPanel();
}

/* Bank accounts. One is primary - the one payments go to. */
let vnBankOpen=false;
function vnMask(n){n=String(n||'');return n.length>4?'•••• '+n.slice(-4):n;}
function vnBanksHTML(r){
  const form=vnBankOpen?'<div class="vn-bank-form"><div class="ep-form-grid">'
      +'<div class="ep-form-group">'+vnLabel('Account Holder Name',true,'vn-b-holder')+'<input class="ep-form-input" id="vn-b-holder" value="'+attrSafe(vnName(r))+'"></div>'
      +'<div class="ep-form-group">'+vnLabel('Account Number',true,'vn-b-number')+'<input class="ep-form-input" id="vn-b-number" placeholder="Account number"></div>'
      +'<div class="ep-form-group">'+vnLabel('Bank Name',true,'vn-b-bank')+'<input class="ep-form-input" id="vn-b-bank" placeholder="e.g. HDFC Bank"></div>'
      +'<div class="ep-form-group">'+vnLabel('IFSC Code',false,'vn-b-ifsc')+'<input class="ep-form-input" id="vn-b-ifsc" placeholder="HDFC0001234" maxlength="11"><div class="ea-hint">For an Indian account.</div></div>'
      +'<div class="ep-form-group">'+vnLabel('IBAN',false,'vn-b-iban')+'<input class="ep-form-input" id="vn-b-iban" placeholder="GB29 NWBK 6016 1331 9268 19"><div class="ea-hint">For an account outside India. One of IFSC or IBAN is needed.</div></div>'
      +'<div class="ep-form-group">'+vnLabel('BIC / SWIFT',false,'vn-b-bic')+'<input class="ep-form-input" id="vn-b-bic" placeholder="NWBKGB2L" maxlength="11"></div>'
      +'<div class="ep-form-group ep-form-full">'+vnLabel('Bank Address',false,'vn-b-addr')+'<input class="ep-form-input" id="vn-b-addr" placeholder="Branch address"></div>'
    +'</div><div class="lp-sb-form-actions"><button class="ep-cancel-btn" onclick="vnBankToggle(false)">Cancel</button><button class="ep-save-btn" onclick="vnBankSave()">Add Bank Account</button></div></div>':'';
  const list=r.banks.length?'<div class="vn-banks">'+r.banks.map(function(b,i){
      return '<div class="vn-bank'+(b.primary?' is-primary':'')+'"><div class="vn-bank-top"><b>'+sbEsc(b.bank)+'</b>'+(b.primary?'<span class="vn-tag">Primary</span>':'')
        +'<span class="vn-bank-act">'+(b.primary?'':'<button type="button" class="btn-outline btn-sm" onclick="vnBankPrimary('+i+')">Make Primary</button>')
        +'<button type="button" class="att-row-btn is-danger" onclick="vnBankDrop('+i+')" title="Remove this account">'+AX_ICO.trash+'</button></span></div>'
        +'<div class="vn-bank-grid">'
          +'<div><span>Account Holder</span>'+sbEsc(b.holder)+'</div><div><span>Account Number</span>'+vnMask(b.number)+'</div>'
          +(b.ifsc?'<div><span>IFSC</span>'+b.ifsc+'</div>':'')+(b.iban?'<div><span>IBAN</span>'+b.iban+'</div>':'')
          +(b.bic?'<div><span>BIC / SWIFT</span>'+b.bic+'</div>':'')+(b.addr?'<div class="is-wide"><span>Bank Address</span>'+sbEsc(b.addr)+'</div>':'')
        +'</div><div class="vn-bank-by">Added by '+sbEsc(b.by)+' · '+String(b.at).split(' | ')[0]+'</div></div>';
    }).join('')+'</div>':(vnBankOpen?'':'<div class="lp-wf-empty">No bank account yet. Add one before the vendor can be paid.</div>');
  return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Bank Accounts</span>'
    +(vnBankOpen?'':'<button type="button" class="btn-outline btn-sm" onclick="vnBankToggle(true)">'+AX_ICO.plus+' Add Bank Account</button>')+'</div>'+form+list;
}
function vnBankToggle(on){vnBankOpen=on;vnPanel();if(on)axFocus('vn-b-number');}
function vnBankSave(){
  const r=vnRec(vnSelectedId);if(!r)return;
  const g=function(k){const el=document.getElementById('vn-b-'+k);return el?el.value.trim():'';};
  const b={holder:g('holder'),number:g('number').replace(/\s/g,''),bank:g('bank'),ifsc:g('ifsc').toUpperCase(),iban:g('iban').replace(/\s/g,'').toUpperCase(),
    bic:g('bic').toUpperCase(),addr:g('addr')};
  const need=[['holder','Account Holder Name'],['number','Account Number'],['bank','Bank Name']];
  for(let i=0;i<need.length;i++){if(!b[need[i][0]]){showToast(need[i][1]+' is required','error');return;}}
  if(!/^[A-Za-z0-9]{6,34}$/.test(b.number)){showToast('Account Number is 6-34 letters and digits','error');return;}
  if(!b.ifsc&&!b.iban){showToast('Enter an IFSC code or an IBAN','error','IFSC for an Indian account, IBAN for one abroad.');return;}
  if(b.ifsc&&!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(b.ifsc)){showToast('IFSC Code is not valid','error','4 letters, a zero, then 6 letters or digits.');return;}
  if(b.iban&&!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(b.iban)){showToast('IBAN is not valid','error');return;}
  if(b.bic&&!/^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(b.bic)){showToast('BIC / SWIFT is not valid','error','8 or 11 letters and digits.');return;}
  if(r.banks.some(function(x){return x.number===b.number;})){showToast('This account is already added','error');return;}
  b.primary=!r.banks.length;b.by=CURRENT_USER;b.at=axStamp();
  r.banks.push(b);vnBankOpen=false;
  vnFileLog('Bank account added: '+b.bank+' '+vnMask(b.number)+(b.primary?' (primary).':'.'));
  showToast('Bank account added','success',b.bank+' '+vnMask(b.number));vnPanel();
}
function vnBankPrimary(i){
  const r=vnRec(vnSelectedId);if(!r||!r.banks[i])return;
  r.banks.forEach(function(b,k){b.primary=k===i;});
  vnFileLog('Primary bank account is now '+r.banks[i].bank+' '+vnMask(r.banks[i].number)+'.');
  showToast('Primary account changed','success',r.banks[i].bank+' '+vnMask(r.banks[i].number));vnPanel();
}
function vnBankDrop(i){
  const r=vnRec(vnSelectedId);if(!r)return;
  const b=r.banks.splice(i,1)[0];if(!b)return;
  if(b.primary&&r.banks.length)r.banks[0].primary=true;
  vnFileLog('Bank account removed: '+b.bank+' '+vnMask(b.number)+'.');
  showToast('Bank account removed','success',b.bank+' '+vnMask(b.number));vnPanel();
}

/* Calls: which of our lines to call from, the call, and every call made. */
const VN_LINES={'Indian line':'+91 80 4718 2200','International line':'+44 1483 694630'};
let vnCallLine='';
function vnDefaultLine(r){return vnCode(r.dial)==='+91'?'Indian line':'International line';}
function vnCallsHTML(r){
  const line=vnCallLine||vnDefaultLine(r),num=vnPhone(r.dial,r.mobile);
  const ini=(r.first[0]||'')+(r.last[0]||'');
  return '<div class="vn-call">'
      +'<div class="vn-call-ava '+avatarClass(vnName(r))+'">'+sbEsc(ini.toUpperCase())+'</div>'
      +'<div class="vn-call-name">'+sbEsc(vnName(r))+'</div><div class="vn-call-num">'+num+'</div>'
      +'<div class="vn-call-from"><span>Call from</span>'+ciRadio('vn-c-line',Object.keys(VN_LINES),line,true,'vnCallPick()')+'<span class="vn-call-line">'+VN_LINES[line]+'</span></div>'
      +'<button type="button" class="btn-primary vn-call-btn" onclick="vnCall()">'+VN_ICO.phone+' Call</button>'
    +'</div>'
    +'<div class="lp-sb-view-header vn-gap"><span class="lp-sb-section-title">Call History</span><span class="ax-count">'+r.calls.length+'</span></div>'
    +(r.calls.length?'<div class="sb-hist-wrap"><table class="ax-hist"><thead><tr><th>S. No</th><th>Called On</th><th>Called By</th><th>From</th><th>Number</th></tr></thead><tbody>'
      +r.calls.map(function(c,i){return '<tr><td>'+(i+1)+'</td><td>'+c.at.replace(' | ',', ')+'</td><td>'+sbEsc(c.by)+'</td><td>'+c.line+'</td><td>'+c.num+'</td></tr>';}).join('')
      +'</tbody></table></div>':'<div class="lp-wf-empty">No calls yet.</div>');
}
function vnCallPick(){vnCallLine=ciPicked('vn-c-line');const el=document.querySelector('.vn-call-line');if(el)el.textContent=VN_LINES[vnCallLine]||'';}
function vnCall(){
  const r=vnRec(vnSelectedId);if(!r)return;
  const line=vnCallLine||vnDefaultLine(r),num=vnPhone(r.dial,r.mobile);
  r.calls.unshift({at:axStamp(),by:CURRENT_USER,line:line,num:num});
  vnFileLog('Called '+num+' from the '+line.toLowerCase()+'.');
  showToast('Calling '+vnName(r),'info',num+' from '+VN_LINES[line]);vnPanel();
}

/* Events (the old New Events): ask the vendor for something, by email. */
const VN_SEND_EVENTS={
  'Email Verification':'Sends a link that confirms their email address.',
  'Profile Update':'Asks them to review and update their profile.',
  'Resume Update':'Asks for a current resume.',
  'Skill Update':'Asks them to update their skills and experience.',
  'Notice Period Update':'Asks them to confirm their notice period.',
  'WhatsApp Update':'Asks them to confirm their WhatsApp number.'
};
function vnEventsHTML(r){
  return '<div class="vn-send"><div class="ep-form-group">'+vnLabel('Event',true)+apCS('vn-ev-pick',Object.keys(VN_SEND_EVENTS),'','Select Event','vnEvHook')
      +'<div class="ea-hint" id="vn-ev-hint">Emailed to '+sbEsc(r.email)+'.</div></div>'
    +'<button type="button" class="btn-primary vn-send-btn" onclick="vnSendEvent()">Send</button></div>'
    +'<div class="lp-sb-view-header vn-gap"><span class="lp-sb-section-title">Sent</span><span class="ax-count">'+r.sent.length+'</span></div>'
    +(r.sent.length?'<div class="sb-hist-wrap"><table class="ax-hist"><thead><tr><th>S. No</th><th>Event</th><th>Sent By</th><th>Sent On</th></tr></thead><tbody>'
      +r.sent.map(function(s,i){return '<tr><td>'+(i+1)+'</td><td><b>'+s.ev+'</b></td><td>'+sbEsc(s.by)+'</td><td>'+s.at.replace(' | ',', ')+'</td></tr>';}).join('')
      +'</tbody></table></div>':'<div class="lp-wf-empty">Nothing sent yet.</div>');
}
function vnEvHook(val){
  const r=vnRec(vnSelectedId),h=document.getElementById('vn-ev-hint');
  if(h&&r)h.textContent=(VN_SEND_EVENTS[val]?VN_SEND_EVENTS[val]+' ':'')+'Emailed to '+r.email+'.';
}
function vnSendEvent(ev){
  const r=vnRec(vnSelectedId);if(!r)return;
  ev=ev||getCSValue('vn-ev-pick');
  if(!VN_SEND_EVENTS[ev]){showToast('Pick an event first','error');return;}
  const at=axStamp();
  r.sent.unshift({ev:ev,by:CURRENT_USER,at:at});
  if(ev==='Email Verification'){r.verify=r.verify||{};r.verify.emailSent=at.split(' | ')[0];}
  vnFileLog(ev+' sent to '+r.email+'.');
  showToast(ev+' sent','success','To '+r.email);vnPanel();
}

/* Deals (the old Vendor Deal History): where the vendor has been put forward. */
/* A deal id links to the deal (CRM › ADT Deals or Deals) when it is one. */
function vnDealLink(id){const a=typeof adtByKey==='function'&&adtByKey(id),d=!a&&typeof dealByKey==='function'&&dealByKey(id);
  return a?finLink('adt',a):d?finLink('deal',d):'<b>'+id+'</b>';}
function vnDealsHTML(r){
  return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Deal History</span><span class="ax-count">'+r.deals.length+'</span></div>'
    +(r.deals.length?'<div class="sb-hist-wrap"><table class="ax-hist"><thead><tr><th>S. No</th><th>Deal ID</th><th>Deal Status</th><th>Vendor Status</th><th>Added From</th><th>Created By</th><th>Date</th></tr></thead><tbody>'
      +r.deals.map(function(d,i){
        return '<tr><td>'+(i+1)+'</td><td>'+vnDealLink(d.id)+'</td><td>'+d.status+'</td><td>'+axBadge(statusTone(d.vstatus),d.vstatus)+'</td><td>'+d.from+'</td><td>'+sbEsc(d.by)+'</td><td>'+d.at.split(' | ')[0]+'</td></tr>';
      }).join('')+'</tbody></table></div>':'<div class="lp-wf-empty">Not put forward for any deal yet.</div>');
}

/* ── Import: a CSV of vendors, checked row by row before anything is added ── */
const VN_CSV_COLS=[
  ['Category',true],['Sales Order Type',true],['First Name',true],['Last Name',true],['Email',true],['Mobile Code',false],['Mobile',true],
  ['WhatsApp Number',false],['City',false],['Country',true],['Nationality',false],['Current Company',false],['Total Experience (Years)',false],
  ['Position',true],['Skills',false]
];
function vnCsvCell(v){v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
function vnDownload(name,text){
  const b=new Blob([text],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');
  a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);
}
function vnSampleCsv(){
  const rows=[VN_CSV_COLS.map(function(c){return c[0];}),
    ['Vendor','Agency Sales Process','Ravi','Shankar','ravi.shankar@example.com','+91','9876543210','9876543210','Hyderabad','India','India','Infosys','8','SAP FICO Consultant','SAP FICO; SAP S/4HANA'],
    ['Consultant','VRM Client Sales Process','Sara','Ali','sara.ali@example.com','+971','501112233','','Dubai','United Arab Emirates','India','Accenture','6','Salesforce Consultant','Salesforce CRM']];
  vnDownload('vendor-import-sample.csv',rows.map(function(r){return r.map(vnCsvCell).join(',');}).join('\r\n'));
  showToast('Sample CSV downloaded','success','Fill one vendor per row, keep the header row.');
}
function vnParseCsv(text){
  const rows=[];let row=[],cell='',q=false;
  text=String(text).replace(/^﻿/,'');
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else q=false;}else cell+=c;}
    else if(c==='"')q=true;
    else if(c===','){row.push(cell);cell='';}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell='';}
    else cell+=c;
  }
  if(cell!==''||row.length){row.push(cell);rows.push(row);}
  return rows.filter(function(r){return r.some(function(x){return String(x).trim();});});
}
function vnImportStart(){
  if(page!=='vendors')navigatePage('vendors');
  vnDropEdit();vnModalOpen=false;
  vnImportOpen=true;vnImport=null;
  renderADTPage();
}
function vnImportCancel(){vnImportOpen=false;vnImport=null;renderADTPage();}
function vnImportPick(input){
  const f=input.files&&input.files[0];input.value='';
  if(!f)return;
  if(!/\.csv$/i.test(f.name)){showToast('Choose a .csv file','error',f.name+' is not a CSV.');return;}
  const rd=new FileReader();
  rd.onload=function(){vnImport=vnImportCheck(f.name,vnParseCsv(rd.result));renderADTPage();};
  rd.readAsText(f);
}
function vnImportClear(){vnImport=null;renderADTPage();}
function vnImportCheck(name,rows){
  const out={name:name,rows:[],missing:[]};
  if(!rows.length){out.missing=['the header row'];return out;}
  const head=rows[0].map(function(h){return String(h).trim().toLowerCase();});
  const col=function(n){return head.indexOf(n.toLowerCase());};
  out.missing=VN_CSV_COLS.filter(function(c){return c[1]&&col(c[0])<0;}).map(function(c){return c[0];});
  if(out.missing.length)return out;
  const seen={};
  rows.slice(1).forEach(function(cells,i){
    const g=function(n){const k=col(n);return k<0?'':String(cells[k]||'').trim();};
    const v={cat:g('Category'),process:g('Sales Order Type'),first:g('First Name'),last:g('Last Name'),email:g('Email'),code:g('Mobile Code')||'+91',
      mobile:g('Mobile'),wa:g('WhatsApp Number'),city:g('City'),country:g('Country'),nationality:g('Nationality'),company:g('Current Company'),
      expY:g('Total Experience (Years)'),position:g('Position'),skills:g('Skills')};
    const errs=[];
    VN_CSV_COLS.forEach(function(c){
      if(!c[1])return;
      const k={'Category':'cat','Sales Order Type':'process','First Name':'first','Last Name':'last','Email':'email','Mobile':'mobile','Country':'country','Position':'position'}[c[0]];
      if(!v[k])errs.push(c[0]+' is empty');
    });
    if(v.cat&&VN_CATEGORIES.indexOf(v.cat)<0)errs.push('Category "'+v.cat+'" is not one of ours');
    if(v.process&&VN_PROCESS.indexOf(v.process)<0)errs.push('Sales Order Type "'+v.process+'" is not one of ours');
    if(v.email&&!VN_EMAIL_RE.test(v.email))errs.push('Email is not valid');
    const em=v.email.toLowerCase();
    if(em&&vnLive().some(function(x){return x.email.toLowerCase()===em;}))errs.push('Email already belongs to a vendor');
    else if(em&&seen[em])errs.push('Same email as row '+seen[em]);
    if(em&&!seen[em])seen[em]=i+1;
    if(v.mobile&&!vnDigitsOK(v.mobile))errs.push('Mobile is not valid');
    if(v.expY&&!/^\d{1,2}$/.test(v.expY))errs.push('Total Experience is not a whole number of years');
    const unknown=v.skills?v.skills.split(/[;|]/).map(function(s){return s.trim();}).filter(function(s){return s&&!vnSkillByName(s);}):[];
    out.rows.push({n:i+1,v:v,errs:errs,warn:unknown.length?'Skipped unknown skill'+(unknown.length>1?'s':'')+': '+unknown.join(', '):''});
  });
  return out;
}
function vnImportReady(){return vnImport?vnImport.rows.filter(function(r){return !r.errs.length;}):[];}
function vnImportCommit(){
  const ok=vnImportReady();
  if(!ok.length){showToast('Nothing to import','error','Fix the rows marked with a problem, then choose the file again.');return;}
  const s=stampNow(),ids=[];
  let key=Math.max.apply(null,vendorsData.map(function(x){return x.key;}));
  ok.forEach(function(row){
    const v=row.v,dial=VN_DIALS.find(function(d){return vnCode(d)===v.code;})||'India (+91)';
    const skills=v.skills?v.skills.split(/[;|]/).map(function(x){return vnSkillByName(x.trim());}).filter(Boolean)
      .map(function(k){return Object.assign({y:v.expY||'0',m:'0'},k);}):[];
    const r=vnSeed(vnNextId++,++key,v.first,v.last,v.process,v.cat,VN_POSITIONS.indexOf(v.position)>=0?v.position:v.position,CURRENT_USER,axStamp(),'Pending',false,{
      email:v.email,dial:dial,mobile:v.mobile.replace(/\D/g,''),waSame:!v.wa||v.wa.replace(/\D/g,'')===v.mobile.replace(/\D/g,''),
      waDial:dial,wa:(v.wa||v.mobile).replace(/\D/g,''),city:v.city,state:'',zip:'',country:v.country,nationality:v.nationality,company:v.company,
      expY:v.expY,expM:v.expY?'0':'',relY:'',relM:'',hasLi:'',li:'',vertical:'',market:'',profile:'',hasPass:'',area:'',location:v.country,
      langs:{expert:[],inter:[],basic:[]},skills:skills,files:[]});
    r.logs=[{date:s.date,time:s.time,user:CURRENT_USER,status:'Pending',action:'Imported from '+vnImport.name+' (row '+row.n+'). Waiting for the details to be verified.'}];
    vendorsData.unshift(r);ids.push(r.id);
  });
  const skipped=vnImport.rows.length-ok.length;
  lpLanded('vendors',ids);
  vnImportOpen=false;vnImport=null;vnStatusF='';
  renderADTPage();
  showToast(ok.length+' vendor'+(ok.length===1?'':'s')+' imported','success','Added as Pending.'+(skipped?' '+skipped+' row'+(skipped===1?' was':'s were')+' skipped.':''));
}
function buildVnImportHTML(){
  const im=vnImport,ready=vnImportReady();
  const cols='<div class="vn-csv-cols">'+VN_CSV_COLS.map(function(c){return '<span class="vn-csv-col'+(c[1]?' is-req':'')+'">'+c[0]+(c[1]?' <span class="req">*</span>':'')+'</span>';}).join('')+'</div>';
  let check='';
  if(im&&im.missing.length){
    check='<div class="ev-warn">'+sbEsc(im.name)+' is missing '+im.missing.join(', ')+'. Start from the sample file so the header row matches.</div>';
  }else if(im){
    const bad=im.rows.length-ready.length;
    check='<div class="vn-imp-sum"><b>'+im.rows.length+'</b> row'+(im.rows.length===1?'':'s')+' · <span class="vn-ok">'+ready.length+' ready</span>'
        +(bad?' · <span class="vn-bad">'+bad+' with a problem, will be skipped</span>':'')+'</div>'
      +(im.rows.length?'<div class="sb-hist-wrap vn-imp-wrap"><table class="ax-hist vn-imp"><thead><tr><th>Row</th><th>Name</th><th>Email</th><th>Position</th><th>Result</th></tr></thead><tbody>'
        +im.rows.map(function(r){
          return '<tr><td>'+r.n+'</td><td><b>'+sbEsc((r.v.first+' '+r.v.last).trim()||'—')+'</b></td><td>'+sbEsc(r.v.email||'—')+'</td><td>'+sbEsc(r.v.position||'—')+'</td>'
            +'<td class="vn-imp-res">'+(r.errs.length?'<span class="vn-bad">'+sbEsc(r.errs.join('; '))+'</span>':'<span class="vn-ok">Ready</span>'+(r.warn?' <span class="ax-sub">'+sbEsc(r.warn)+'</span>':''))+'</td></tr>';
        }).join('')+'</tbody></table></div>':'<div class="lp-wf-empty">The file has a header row and no vendors under it.</div>');
  }
  const file=im
    ?'<div class="ax-img-row vn-imp-file">'+VN_ICO.clip+'<span class="ax-img-name" title="'+attrSafe(im.name)+'">'+sbEsc(im.name)+'</span>'
      +'<button type="button" class="att-row-btn is-danger" onclick="vnImportClear()" title="Choose another file">'+AX_ICO.trash+'</button></div>'
    :'<label class="att-zone ax-img-zone"><input type="file" accept=".csv,text/csv" hidden onchange="vnImportPick(this)">'
      +'<span class="att-zone-ico">'+AX_ICO.upload+'</span>'
      +'<span><span class="att-zone-title">Click to choose the CSV</span><span class="att-zone-hint"> · one vendor per row</span></span></label>';
  return '<div class="ct-modal-overlay">'
    +'<div class="ct-modal ct-modal--form ax-modal vn-imp-modal" onclick="event.stopPropagation()">'
    +'<div class="ct-modal-hdr"><span class="ct-modal-title">Import Vendors</span>'
      +'<button class="ct-modal-close" onclick="vnImportCancel()">'+AX_ICO.x+'</button></div>'
    +'<p class="ct-modal-sub">Add many vendors from one CSV. Every row is checked first; only the ready ones are added, as Pending.</p>'
    +'<div class="ep-form-card ev-form-card">'
      +vnSec('1. Get the sample file','The header row must match. Columns marked <span class="req">*</span> must be filled on every row; Skills are separated by semicolons.',
        '<div class="ep-form-group ep-form-full">'+cols
        +'<button type="button" class="btn-outline vn-dl" onclick="vnSampleCsv()">'+VN_ICO.dl+' Download Sample CSV</button></div>')
      +vnSec('2. Upload it','',
        '<div class="ep-form-group ep-form-full">'+file+check+'</div>')
    +'</div>'
    +'<div class="ct-modal-foot"><div class="ct-modal-btns">'
      +'<button class="ep-cancel-btn" onclick="vnImportCancel()">Cancel</button>'
      +'<button class="ep-save-btn" onclick="vnImportCommit()"'+(ready.length?'':' disabled title="Choose a CSV with at least one ready row"')+'>Import '+(ready.length?ready.length+' ':'')+'Vendor'+(ready.length===1?'':'s')+'</button>'
    +'</div></div>'
    +'</div></div>';
}

/* ── Listing ───────────────────────────────────────────────────────────── */
/* THE ROW IDENTIFIES, THE PANEL EXPLAINS. A row is the vendor's name and key,
   the process they sell through, their role and when they were added. Email,
   mobile, address, skills and papers are on the panel - and the search box
   still finds them. Green Channel rides under the name, only when it is set. */
function buildVendorsHTML(){
  const live=vnLive();
  const count=function(s){return live.filter(function(r){return r.status===s;}).length;};
  const shown=vnSearchRows(vnRows(),vnQ);
  if(vnSelectedId&&!shown.some(function(r){return r.id===vnSelectedId;}))vnSelectedId=null;
  const sig=[vnQ,vnProcessF,vnCatF,vnSkillF,vnChanF,vnByF,vnStatusF].join('|');
  const pgn=listPage('vendors',sig,shown.map(function(r,i){
    const at=String(r.createdAt).split(' | ')[0];
    return '<tr class="vn-row'+(vnSelectedId===r.id?' lp-row-selected':'')+'" id="vn-row-'+r.id+'" style="cursor:pointer" onclick="openVnSidebar('+r.id+')">'
      +'<td class="lp-c-n">'+(i+1)+'</td>'
      +'<td><div class="lp-c-main ax-c-link ax-c-trunc" title="'+attrSafe(vnName(r))+'">'+sbEsc(vnName(r))+'</div>'
        +'<div class="lp-c-sub">'+vnKey(r)+(r.green?' · <span class="vn-gc-txt" title="Fast-tracked vendor">Green Channel</span>':'')+'</div></td>'
      +'<td><div class="lp-c-plain ax-c-trunc" title="'+attrSafe(r.position)+'">'+sbEsc(r.position)+'</div><div class="lp-c-sub">'+r.cat+'</div></td>'
      +'<td><div class="lp-c-plain ax-c-trunc" title="'+attrSafe(r.process)+'">'+r.process+'</div></td>'
      +'<td><div class="lp-c-plain">'+at+'</div><div class="lp-c-sub">'+sbEsc(r.createdBy||'—')+'</div></td>'
      +'<td>'+axBadge(statusTone(r.status),r.status)+'</td>'
      +'<td onclick="event.stopPropagation()">'+rowLogCell('vendors',r.id)+'</td>'
      +'</tr>';
  }),'<tr><td colspan="7" style="padding:24px;text-align:center;color:var(--gray)">No vendors match this filter.</td></tr>');
  const stat=function(s){
    return '<div class="listing-stat'+(vnStatusF===s?' stat-selected':'')+'" onclick="vnToggleStat(\''+s+'\')">'
      +'<div class="listing-stat-count" style="color:var(--st-'+statusTone(s)+'-fg)">'+count(s)+'</div><div class="listing-stat-label">'+s+'</div></div>';
  };
  return '<div class="lp-page">'
    +dashboardBackHTML()
    +'<div class="exp-top vn-top" style="display:flex;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:4px">'
    +'<div class="lp-filter-bar" style="flex:1;min-width:0;padding:0">'
    +'<div class="lp-filter-bar-label">Select Filter</div>'
    +'<div class="lp-filter-bar-row">'
    +lpSearchField('vn-f-q',vnQ,'Search vendors','applyVnFilters()')
    +apCS('vn-f-process',VN_PROCESS,vnProcessF,'Process')
    +apCS('vn-f-cat',VN_CATEGORIES,vnCatF,'Category')
    +axCS('vn-f-skill',VN_SKILLS.map(function(s){return s.name;}),vnSkillF,'Skill')
    +apCS('vn-f-chan',VN_CHANNELS,vnChanF,'Channel')
    +apCS('vn-f-by',vnAddedBy(),vnByF,'Added By')
    +clearFiltersBtn([vnQ,vnProcessF,vnCatF,vnSkillF,vnChanF,vnByF,vnStatusF],'resetVnFilters()')
    +'<button class="lp-pill-search" onclick="applyVnFilters()">Search</button>'
    +'</div></div>'
    +'<div class="listing-stats">'+VN_TILES.map(stat).join('')+'</div></div>'
    +'<div class="lp-split-wrap ax-split-wrap" style="margin-top:14px" id="vn-split-wrap"><div class="lp-split-main"><div class="lp-table-card" style="border:none;border-radius:0;box-shadow:none">'
    +'<table class="lp-table ax-table vn-table"><thead><tr><th>S. No</th><th>Vendor</th><th>Position</th><th>Process</th><th>Added</th>'
      +'<th>Status</th><th>Action</th></tr></thead>'
    +'<tbody>'+pgn.rows+'</tbody></table>'
    +pgn.pager
    +'</div></div>'
    +'<div class="lp-split-sb'+(vnSelectedId?' open':'')+'" id="vn-split-sb"><div class="lp-isb" id="vn-isb-inner">'+(vnSelectedId?sbRender(renderVnSidebar,'vn'):'')+'</div></div>'
    +'</div></div>'
    +(vnModalOpen?buildAddVnModalHTML():vnImportOpen?buildVnImportHTML():'');
}

/* ── Wiring ────────────────────────────────────────────────────────────── */
Object.assign(supportPageMeta,{'vendors':{title:'Vendors',context:'Vendors',filters:[],columns:[],rows:[]}});
if(typeof LP_ROW_PREFIX!=='undefined')LP_ROW_PREFIX['vendors']='vn';
Object.assign(SB_STATUS_TONE,{deleted:'bad'});
sbDraftReg('vn',{
  dirty:function(){
    if(!vnEditing||vnModalOpen)return false;
    vnSync();
    return JSON.stringify(vnDraft)!==vnDraftOrig;
  },
  drop:vnDropEdit});
