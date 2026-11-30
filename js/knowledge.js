/* ══ DOCUMENTATION ════════════════════════════════════════════════════════════
   The old Documentation menu - Lead Generation Rules, Delivery Rules,
   Training Video/Document (All Videos, Add Video, All Documents, Add
   Document) - as two standard listings on the finance engine, each shown
   under the old menu's entries (engine c.pages):

     Rules             Lead Generation Rules + Delivery Rules. The old pages
                       were read-only accordions with a search box; here a rule
                       is a record: written and edited from + Add / Edit,
                       Draft > Published > Archived, its text in the panel,
                       and Mark as Read so leads can see who has read it.
     Training Library  Training Videos + Training Documents. A video plays in
                       the panel, a document opens from it. Assignees is the
                       old red/green button: each admin's access switched on or
                       off, and Mark as Completed records who has done it.

   NOT KNOWN from the old screens: the rules' other categories, the Team Type
   options beyond the CRM teams, and what Assign Type held. */

const RUL_CATS=['Lead Generation','Delivery'];
const RUL_PAGES={'doc-rules-lg':'Lead Generation Rules','doc-rules-dl':'Delivery Rules'};
const RUL_PAGE_CAT={'doc-rules-lg':'Lead Generation','doc-rules-dl':'Delivery'};
function rulSeed(id,key,cat,title,body,status,o){return Object.assign({id:id,key:key,cat:cat,title:title,body:body,team:'All Teams',reads:[],status:status,createdBy:'Shrinivas Racha',createdAt:'2 Jan 2026 | 10:00:00 AM'},o||{});}
const rulData=[
  rulSeed(13,113,'Delivery','Profile should be submitted in 2 hours for exclusive requirements','This is for all recruiters to ensure that profiles are submitted on time for the exclusive positions, so the candidates get interviewed - while still weighing the candidates\' rates and availability on several factors.','Published',{team:'Delivery'}),
  rulSeed(12,112,'Lead Generation','Lead Life Cycle & Ownership of Leads','A lead belongs to the person who logs it first in CRM › Deals.\nOwnership moves only when the lead is reassigned by a team lead, with a comment.\nA lead with no activity for 30 days goes back to the pool.','Published'),
  rulSeed(11,111,'Lead Generation','Responsibilities of Account Managers','1. Keep every client in CRM › Clients up to date.\n2. Log each call on the client or deal.\n3. Move deals one stage at a time, with the reason.\n4. Hand won deals to operations by creating the order.','Published'),
  rulSeed(10,110,'Lead Generation','What types of leads are required in Newforce?','1. EOR and payroll outsourcing leads in India, the UK and the Nordics.\n2. Contract staffing requirements of 3 months or more.\n3. Training and classes leads go to the VRM team.','Published'),
  rulSeed(9,109,'Lead Generation','Leads Life Cycle Management','New Lead → Qualified → Demo → Proposal → Business Case → Contract Negotiations → Won → Implementing → Live.\nEach move needs a comment; the paperwork for a stage must be attached before moving past it.','Published'),
  rulSeed(8,108,'Lead Generation','SPOC - Your Point of Contacts','1. Work-related queries - Arti & Simran.\n2. Office-related queries - Pardeep Verma, Monika.\n3. Work-related escalations for your key leads - Deepak Bajaj.\n4. Leaves or half days - Monika HR, Deepak Bajaj.\n5. Personal issues - Monika.\n6. Further in hierarchy - Shrinivas Racha (Director), only for top priority cases.\nFor any problem not listed above, reach out to Deepak Bajaj or Monika if stuck at any time.','Published'),
  rulSeed(7,107,'Lead Generation','Daily targets and reporting','Log at least 20 qualified conversations a day. Update the deal stage the same day; reports read from CRM only.','Published'),
  rulSeed(6,106,'Lead Generation','Using LinkedIn for outreach','Use the company page templates. Do not send more than 50 connection requests a day.','Published'),
  rulSeed(5,105,'Lead Generation','Data privacy while prospecting','Store contact data only in CRM › Clients. No personal spreadsheets.','Published'),
  rulSeed(4,104,'Lead Generation','Duplicate leads','Search CRM › Clients by company and email before adding. A duplicate is blocked; ask the owner to share the lead instead.','Published'),
  rulSeed(3,103,'Lead Generation','Hand-off to delivery','Once a deal is won, create its order and add the delivery team on the order\'s Business Partners tab.','Published'),
  rulSeed(2,102,'Lead Generation','Weekly pipeline review','Every Friday the team lead reviews deals stuck in one stage for more than 14 days.','Published'),
  rulSeed(1,101,'Lead Generation','Commission eligibility (draft)','Commission is paid on the first invoice settled for a won deal.','Draft',{createdBy:'Deepak Bajaj',createdAt:'20 Nov 2026 | 10:00:00 AM'})
];
rulData.forEach(function(r){if(r.status==='Published'&&r.key%2)r.reads=[{by:'Meera Iyer',at:'5 Nov 2026'},{by:'Pritam Rai',at:'6 Nov 2026'}];});
function rulPageCat(){return RUL_PAGE_CAT[page]||'';}
function rulBody(t){
  const lines=String(t||'').split('\n').filter(function(l){return l.trim();});
  const items=lines.filter(function(l){return /^\d+\.\s/.test(l.trim());});
  if(items.length&&items.length===lines.filter(function(l){return /^\d+\.\s/.test(l.trim());}).length&&items.length>=2){
    const rest=lines.filter(function(l){return !/^\d+\.\s/.test(l.trim());});
    return '<ol class="kb-ol">'+items.map(function(l){return '<li>'+sbEsc(l.replace(/^\s*\d+\.\s/,''))+'</li>';}).join('')+'</ol>'+rest.map(function(l){return '<p>'+sbEsc(l)+'</p>';}).join('');
  }
  return lines.map(function(l){return '<p>'+sbEsc(l)+'</p>';}).join('');
}
function rulMarkRead(id){const r=finRec('rul',id);if(!r||r.reads.some(function(x){return x.by===CURRENT_USER;}))return;
  r.reads.unshift({by:CURRENT_USER,at:stampNow().date});renderADTPage();showToast('Marked as read','success',r.title);}
finReg({page:'doc-rules',pre:'rul',title:'Rules',noun:'Rule',plural:'rules',data:rulData,
  keyOf:function(r){return 'R-'+r.key;},name:function(r){return r.title;},
  pages:RUL_PAGES,
  listed:function(r){const c=rulPageCat();return !c||r.cat===c;},
  enter:function(pg){const s=FIN.rul.st,c=RUL_PAGE_CAT[pg]||'';if(s.scope!==c){s.scope=c;s.sel=null;s.f={};}},
  hay:function(r){return [r.title,r.body,r.cat,r.team].join(' ');},
  searchPh:'Search rules',
  start:'Draft',tiles:['Draft','Published','Archived'],
  moves:{'Draft':['Published'],'Published':['Archived','Draft'],'Archived':['Published'],'Deleted':[]},
  labels:{'Published':'Publish','Archived':'Archive','Draft':'Back to Draft'},
  path:{Published:['Published'],Archived:['Published','Archived']},
  notes:function(r,st){return {Published:'Reviewed and published.',Archived:'No longer applies.'}[st];},
  logSub:function(r){return r.status==='Draft'?'Publish this rule so the team sees it, and say why.':'Change this rule\'s status and say why.';},
  canEdit:function(r){return r.status!=='Archived';},
  lockNote:function(){return 'Archived - publish it again from Logs to edit it.';},
  filters:[
    {id:'cat',ph:'All Categories',hide:function(){return !!rulPageCat();},opts:function(){return RUL_CATS;},get:function(r){return r.cat;}},
    {id:'team',ph:'All Teams',opts:function(){return ['All Teams'].concat(CRM_TEAMS);},get:function(r){return r.team;}}
  ],
  cols:[
    {h:'Rule',td:function(r){return finMain(r.title,r.keyStr+' · '+r.cat,true);}},
    {h:'For',td:function(r){return finPlain(r.team);}},
    {h:'Read By',td:function(r){const me=r.reads.some(function(x){return x.by===CURRENT_USER;});return finPlain(r.reads.length+' '+(r.reads.length===1?'person':'people'),me?'including you':'');}},
    {h:'Updated',td:function(r){return finPlain(String(r.createdAt).split(' | ')[0],sbEsc(r.createdBy));}}
  ],
  hero:function(r){return {icon:EC_ICO.tag,meta:[r.keyStr,r.cat+' Rules',r.team]};},
  detail:function(r){return '</div><div class="kb-body">'+rulBody(r.body)+'</div>'
    +(r.status==='Published'&&!r.reads.some(function(x){return x.by===CURRENT_USER;})?'<div class="fin-kid-btns kb-read"><button class="btn-primary" onclick="rulMarkRead('+r.id+')">Mark as Read</button></div>':'')
    +'<div class="lp-sb-detail-grid">'+axField(EC_ICO.tag,'Category',r.cat+' Rules')+axField(AX_ICO.fUser,'For',r.team);},
  tabs:[{id:'reads',label:'Read By',html:function(r){
    return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Read By</span>'+(r.status==='Published'&&!r.reads.some(function(x){return x.by===CURRENT_USER;})?'<button class="btn-outline" onclick="rulMarkRead('+r.id+')">Mark as Read</button>':'<span class="ax-count">'+r.reads.length+'</span>')+'</div>'
      +finTable(['Person','Read On'],r.reads.map(function(x){return [sbEsc(x.by),x.at];}),r.status==='Published'?'Nobody has marked it read yet.':'Read receipts start once it is published.');
  }}],
  form:[
    {k:'cat',label:'Category',kind:'seg',req:true,hide:function(){return !!rulPageCat();},opts:function(){return RUL_CATS;}},
    {k:'team',label:'For',kind:'sel',req:true,opts:function(){return ['All Teams'].concat(CRM_TEAMS);}},
    {k:'title',label:'Rule / Question',kind:'text',req:true,full:true,ph:'e.g. SPOC - Your Point of Contacts'},
    {k:'body',label:'Rule',kind:'area',req:true,full:true,ph:'Write the rule. Start lines with 1. 2. 3. for a numbered list.'}
  ],
  check:function(d,self){const twin=rulData.find(function(x){return x!==self&&x.status!=='Deleted'&&x.title.toLowerCase()===String(d.title).toLowerCase();});return twin?['A rule with this title exists',twin.keyStr]:null;},
  blank:function(){return {cat:RUL_PAGE_CAT[page]||'Lead Generation',team:'All Teams',title:'',body:''};},
  draftOf:function(r){return {cat:r.cat,team:r.team,title:r.title,body:r.body};},
  make:function(d,self){const o={cat:rulPageCat()||d.cat,team:d.team,title:d.title,body:d.body};if(!self){o.key=rulData.reduce(function(m,x){return Math.max(m,x.key);},0)+1;o.reads=[];}return o;},
  addSub:'A rule the team works by. It starts as a Draft; publish it from Logs so the team sees it.'
});

/* ══ TRAINING LIBRARY ═══════════════════════════════════════════════════════ */
const TRN_PAGES={'doc-train-v':'Training Videos','doc-train-d':'Training Documents'};
const TRN_PAGE_TYPE={'doc-train-v':'Video','doc-train-d':'Document'};
function trnPageType(){return TRN_PAGE_TYPE[page]||'';}
function trnSeed(id,key,type,team,title,file,desc,status,o){
  return Object.assign({id:id,key:key,type:type,team:team,title:title,file:file,url:'',desc:desc,
    assignees:ADT_ADMINS.map(function(a,i){return {by:a,active:i%3!==2,done:''};}),status:status,createdBy:'Tarak Swain',createdAt:'10 Oct 2026 | 10:00:00 AM'},o||{});
}
const trnData=[
  trnSeed(6,206,'Document','Delivery','Exclusive requirements checklist','Exclusive_Checklist.pdf','What to check before submitting a profile to an exclusive requirement.','Active'),
  trnSeed(5,205,'Document','Maas','Payroll outsourcing pitch deck','Payroll_Pitch.pdf','The deck used on payroll outsourcing demos.','Active'),
  trnSeed(4,204,'Document','Sales India','CRM deals - how stages work','CRM_Stages.docx','Stage gates and the paperwork each one needs.','Inactive'),
  trnSeed(3,203,'Video','Maas','Running a payroll demo','Payroll_Demo.mp4','A full demo of the payroll flow for prospects.','Active'),
  trnSeed(2,202,'Video','Sales India','Qualifying a lead in 5 minutes','Qualify_Lead.mp4','The five questions to ask on the first call.','Active'),
  trnSeed(1,201,'Video','Delivery','Submitting profiles on time','Submit_Profiles.mp4','How recruiters meet the 2-hour rule for exclusive requirements.','Active')
];
trnData.forEach(function(r){r.assignees[0].done='12 Oct 2026';});
function trnMine(r){return r.assignees.find(function(a){return a.by===CURRENT_USER;})||null;}
function trnToggle(id,who){const r=finRec('trn',id),a=r&&r.assignees.find(function(x){return x.by===who;});if(!a)return;
  a.active=!a.active;finSeedLogs('trn',r);crmLog(r,r.status,who+' '+(a.active?'given':'removed from')+' access.');renderADTPage();}
function trnDone(id){const r=finRec('trn',id);if(!r)return;let a=trnMine(r);if(!a){a={by:CURRENT_USER,active:true,done:''};r.assignees.push(a);}
  a.done=stampNow().date;renderADTPage();showToast('Marked as completed','success',r.title);}
function trnMedia(r){
  if(r.type==='Video')return r.url?'<video class="kb-video" controls src="'+attrSafe(r.url)+'"></video>'
    :'<div class="kb-media">'+sbEsc(r.file)+'<span class="ax-sub">The video plays here once it is uploaded in this session.</span></div>';
  return '<div class="kb-media">'+(r.url?'<a class="rb-link" href="'+attrSafe(r.url)+'" target="_blank" rel="noopener">'+sbEsc(r.file)+'</a>':sbEsc(r.file))+'<span class="ax-sub">'+(r.url?'Opens in a new tab.':'Stored file.')+'</span></div>';
}
finReg({page:'doc-training',pre:'trn',title:'Training Library',noun:'Training Item',plural:'items',data:trnData,
  keyOf:function(r){return (r.type==='Video'?'TV-':'TD-')+r.key;},name:function(r){return r.title;},
  pages:TRN_PAGES,
  listed:function(r){const t=trnPageType();return !t||r.type===t;},
  enter:function(pg){const s=FIN.trn.st,t=TRN_PAGE_TYPE[pg]||'';if(s.scope!==t){s.scope=t;s.sel=null;s.f={};}},
  hay:function(r){return [r.title,r.desc,r.team,r.file,r.type].join(' ');},
  searchPh:'Search training',
  start:'Active',tiles:['Active','Inactive'],
  moves:{'Active':['Inactive'],'Inactive':['Active'],'Deleted':[]},
  labels:{'Active':'Activate','Inactive':'Mark Inactive'},
  path:{Inactive:['Inactive']},
  notes:function(r,st){return {Inactive:'Out of date.',Active:'Back in use.'}[st];},
  filters:[
    {id:'type',ph:'All Types',hide:function(){return !!trnPageType();},opts:function(){return ['Video','Document'];},get:function(r){return r.type;}},
    {id:'team',ph:'All Teams',opts:function(){return CRM_TEAMS;},get:function(r){return r.team;}}
  ],
  cols:[
    {h:'Title',td:function(r){return finMain(r.title,r.keyStr+' · '+r.type,true);}},
    {h:'File',td:function(r){return '<div class="lp-c-plain ax-c-trunc">'+sbEsc(r.file)+'</div>';}},
    {h:'Assign Team',td:function(r){const on=r.assignees.filter(function(a){return a.active;}).length;return finPlain(r.team,on+' of '+r.assignees.length+' admins active');}},
    {h:'Completed',td:function(r){const d=r.assignees.filter(function(a){return a.done;}).length;return finPlain(d+' done',trnMine(r)&&trnMine(r).done?'including you':'');}}
  ],
  hero:function(r){return {icon:FIN_ICO.doc,meta:[r.keyStr,r.type,r.team]};},
  detail:function(r){const me=trnMine(r);
    return '</div>'+trnMedia(r)+(r.status==='Active'&&me&&me.active&&!me.done?'<div class="fin-kid-btns kb-read"><button class="btn-primary" onclick="trnDone('+r.id+')">Mark as Completed</button></div>':'')
      +'<div class="lp-sb-detail-grid">'+axField(EC_ICO.tag,'Type',r.type)+axField(AX_ICO.fUser,'Team Type',r.team)
      +axField(FIN_ICO.note,'Description',sbEsc(r.desc),true);},
  tabs:[{id:'assignees',label:'Assignees',html:function(r){
    return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Admins</span><span class="ax-count">'+r.assignees.filter(function(a){return a.active;}).length+' active</span></div>'
      +finTable(['Admin','Access','Completed',''],r.assignees.map(function(a){return [sbEsc(a.by),axBadge(a.active?'ok':'bad',a.active?'Active':'Inactive'),a.done||'—',
        '<button class="btn-outline btn-sm" onclick="trnToggle('+r.id+',\''+attrSafe(a.by)+'\')">'+(a.active?'Deactivate':'Activate')+'</button>'];}),'No admins assigned.');
  }}],
  form:[
    {k:'type',label:'Type',kind:'seg',req:true,edit:false,hide:function(){return !!trnPageType();},opts:function(){return ['Video','Document'];}},
    {k:'team',label:'Team Type',kind:'sel',req:true,opts:function(){return CRM_TEAMS;},ph:'Select Team'},
    {k:'title',label:function(d){return (trnPageType()||d.type)+' Title';},kind:'text',req:true,ph:'Title'},
    {k:'file',label:function(d){return 'Upload '+(trnPageType()||d.type);},kind:'custom',full:true,edit:false,
      html:function(d){const v=(trnPageType()||d.type)==='Video';return '<input class="ep-form-input fin-file" id="trn-e-file" type="file" accept="'+(v?'video/*':'.pdf,.docx')+'">'
        +'<div class="fin-note">'+(v?'Any video file.':'Format: PDF or DOCX.')+'</div>';},sync:function(){}},
    {k:'desc',label:function(d){return (trnPageType()||d.type)+' Description';},kind:'area',full:true,ph:'Description'}
  ],
  check:function(d,self){
    if(self)return null;
    const inp=document.getElementById('trn-e-file'),f=inp&&inp.files&&inp.files[0],t=trnPageType()||d.type;
    if(!f)return ['Upload the '+t.toLowerCase()];
    if(t==='Document'&&!/\.(pdf|docx)$/i.test(f.name))return ['Only PDF or DOCX',f.name];
    if(t==='Video'&&!/^video\//.test(f.type||'')&&!/\.(mp4|webm|mov|m4v)$/i.test(f.name))return ['That is not a video file',f.name];
    return null;
  },
  blank:function(){return {type:TRN_PAGE_TYPE[page]||'Video',team:'',title:'',desc:''};},
  draftOf:function(r){return {type:r.type,team:r.team,title:r.title,desc:r.desc};},
  make:function(d,self){
    if(self)return {team:d.team,title:d.title,desc:d.desc};
    const inp=document.getElementById('trn-e-file'),f=inp&&inp.files&&inp.files[0];
    return {key:trnData.reduce(function(m,x){return Math.max(m,x.key);},0)+1,type:trnPageType()||d.type,team:d.team,title:d.title,desc:d.desc,
      file:f?f.name:'',url:f&&typeof URL!=='undefined'&&URL.createObjectURL?URL.createObjectURL(f):'',assignees:ADT_ADMINS.map(function(a){return {by:a,active:true,done:''};})};
  },
  addSub:'A training video or document for a team. Every admin gets access; switch individual admins off from its Assignees tab.'
});
Object.assign(SB_STATUS_TONE,{published:'ok',archived:'idle'});
