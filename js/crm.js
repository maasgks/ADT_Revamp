/* ══ CRM ══════════════════════════════════════════════════════════════════════
   Rebuilt from the old OpenDhi "All Users" (the client master) and "OpenDhi
   CRM" (Add OpenDhi CRM Process + OpenDhi CRM Process List - the deal
   pipeline), as two standard listings on the finance engine (js/finance.js):

     Clients   old All Users + Add Users: the companies ADT sells to, with
               their contact persons (old Contact Person Details, each with
               Person Logs), calls, attachments (Create NDA starts an Agency
               NDA in Documents) and their deals. Old Industry tab = a field.
               Activating a client makes its Finance Business Partner (User
               CBP, Sundry Debtors), so Orders and Finance pick it up - the
               client is never typed twice.
     Deals     old OpenDhi CRM Deal: one requirement from a client, from New
               Lead to Live. The tiles are the old Main Status (New Lead,
               Prospect, Proposal, Contract, Lost); the stage is the old Deal
               Status. Stages move one step forward from Logs, each with a
               comment, and a stage's paperwork must be attached before the
               deal moves past it (Signed NDA & Scope before Proposal, BRD &
               Final Scope before Contract Negotiations, Signed MSA before
               Won). A Won deal creates its Order (Deal Id, client and rates
               filled in); the order's Deal Id links back.

   NOT KNOWN from the old screens: the options of User Type, Lead Source,
   Market, Sales Order Type, Job Type, Job Platform, Work Type, Language and
   Deal Category; the Pending button and the Edit Deal form beyond what the
   Add form shows. */

/* ── Reference data ── */
const CRM_PROCESSES=['ADT Sales Process','OpenDhi Sales Process','NF Agency Sales Process'];
const CRM_USER_TYPES=['End Client','Agency','Partner'];
const CRM_SVC=['Sub Contracting','Staffing','EOR','Recruitment','Payroll Outsourcing'];
const CRM_INDUSTRIES=['IT','Retail','Education','Manufacturing','Healthcare','Logistics','BFSI'];
const CRM_MARKETS=['India','United Kingdom','Europe','Middle East','APAC','USA'];
const CRM_SOURCES=['Executive Layer','ADT Solution Website','Referral','LinkedIn','Event','Cold Call'];
const CRM_SUBS=['Interested','Follow Up','Approved For Bench Sales','Not Interested'];
const CRM_CODES=['+91','+44','+46','+971','+65','+1'];
const CRM_TEAMS=['Maas','MRT30','Delivery','Sales India','Sales UK'];
const CRM_COUNTRIES=['India','United Kingdom','Sweden','Netherlands','United Arab Emirates','Singapore','USA'];
const CRM_ICO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/></svg>';
const DEAL_ICO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 17l-1.5 1.5a2.1 2.1 0 0 1-3-3L10 12"/><path d="M13 7l1.5-1.5a2.1 2.1 0 0 1 3 3L14 12"/><path d="M8 16l8-8"/></svg>';
function crmDomain(u){return String(u||'').replace(/^https?:\/\//,'').replace(/^www\./,'').split(/[\/?#]/)[0];}
function crmFromUrl(u){const d=crmDomain(u).split('.')[0];return d?d.charAt(0).toUpperCase()+d.slice(1):'';}
function crmLog(r,status,action){const st=stampNow();r.logs=r.logs||[];r.logs.unshift({date:st.date,time:st.time,user:CURRENT_USER,status:status,action:action});}

/* ══ CLIENTS ════════════════════════════════════════════════════════════════ */
function cliC(id,key,name,email,mobile,title,team,status,o){return Object.assign({id:id,key:key,name:name,email:email,code:'+91',mobile:mobile,linkedin:'',title:title,branch:'',location:'India',team:team,status:status,logs:[]},o||{});}
function cliSeed(id,key,company,email,o){
  return Object.assign({id:id,key:key,process:'ADT Sales Process',userType:'End Client',svcGroup:'Sub Contracting',industry:'IT',email:email,url:'https://www.'+email.split('@')[1],
    company:company,reception:'',code:'+91',mobile:'9'+String(key).padStart(9,'0').slice(-9),altMobile:'',address:'',zip:'',linkedin:'',skype:'',technology:'',hiring:['India'],
    market:'India',vertical:'IT',source:'Executive Layer',interest:'Payroll Outsourcing',sub:'Interested',bench:'Not Approved',contacts:[],calls:[],files:[],
    status:'Pending',createdBy:'Shrinivas Racha',createdAt:'19 Nov 2026 | 11:44:11 AM'},o||{});
}
const cliData=[
  cliSeed(9,27755,'Creations','uk@gmail1236666.com',{contacts:[cliC(1,46613,'Gopal Krishan Sharma','uk@gmail1236666.com','7578986557','Founder','Maas','Active')],address:'Hitech City, Hyderabad',zip:'500081'}),
  cliSeed(8,27754,'Yopmail Labs','rahulaz@yopmail.com',{source:'ADT Solution Website',sub:'Follow Up'}),
  cliSeed(7,27726,'Olx Services','jayanth@olx.com',{industry:'Retail',vertical:'Retail',sub:'Not Interested',createdAt:'12 Nov 2026 | 10:00:00 AM'}),
  cliSeed(6,27695,'Rapido','rapido@gmail.com',{industry:'Logistics',vertical:'Logistics',bench:'Approved',sub:'Approved For Bench Sales',status:'Active',createdBy:'Tarak Swain',createdAt:'2 Oct 2026 | 09:30:00 AM',
    contacts:[cliC(2,46520,'Sanjay Rao','sanjay@rapido.bike','9810022210','Head of Talent','Sales India','Active')]}),
  cliSeed(5,27690,'Bestechmall','bestechmall@newforceltd.com',{svcGroup:'Staffing',process:'OpenDhi Sales Process',status:'Active',createdBy:'Tarak Swain',createdAt:'10 Aug 2026 | 11:00:00 AM',
    contacts:[cliC(3,46530,'Test Data','testconcernperson@yopmail.com','9569569569','Procurement Lead','Maas','Active')],technology:'Php, Java'}),
  cliSeed(4,27610,'Helios Retail Pvt Ltd','accounts@heliosretail.in',{industry:'Retail',vertical:'Retail',status:'Active',sub:'Interested',source:'Referral',createdBy:'Meera Iyer',createdAt:'1 Sep 2026 | 10:00:00 AM',
    contacts:[cliC(4,46410,'Neha Kapoor','neha@heliosretail.in','9810012345','HR Director','Sales India','Active')],address:'Sector 44, Gurugram, Haryana'}),
  cliSeed(3,27540,'Brightpath Learning LLP','ap@brightpath.edu.in',{industry:'Education',vertical:'Education',status:'Active',source:'LinkedIn',createdBy:'Meera Iyer',createdAt:'20 Jun 2026 | 10:00:00 AM',
    contacts:[cliC(5,46380,'Anil Menon','anil@brightpath.edu.in','8040012345','COO','Delivery','Active')],address:'Koramangala, Bengaluru'}),
  cliSeed(2,27500,'Acme Robotics India Pvt Ltd','payables@acmerobotics.in',{industry:'Manufacturing',vertical:'Manufacturing',status:'Active',source:'Event',createdBy:'Tarak Swain',createdAt:'10 Mar 2026 | 10:00:00 AM',
    contacts:[cliC(6,46301,'Arjun Mehta','arjun@acmerobotics.in','4066001122','VP Engineering','Maas','Active'),cliC(7,46302,'Suresh Iyer','suresh@acmerobotics.in','4066001123','Finance Manager','Maas','Inactive')],address:'Gachibowli, Hyderabad'}),
  cliSeed(1,27410,'Wipro','talent@wipro.com',{status:'Inactive',sub:'Not Interested',createdBy:'Syed Ayaz',createdAt:'5 Feb 2026 | 10:00:00 AM'})
];
cliData.forEach(function(c){c.contacts.forEach(function(p){if(!p.logs.length)p.logs=[{date:String(c.createdAt).split(' | ')[0],time:'11:44:11 AM',user:c.createdBy,status:p.status,action:'Contact person added.'}];});});
function cliRec(id){return cliData.find(function(c){return c.id===id;})||null;}
function cliByName(n){return cliData.find(function(c){return c.status!=='Deleted'&&c.company===n;})||null;}
function cliPrimary(c){return c.contacts.find(function(p){return p.status==='Active';})||c.contacts[0]||null;}
function cliDeals(c){return typeof dealData==='undefined'?[]:dealData.filter(function(d){return d.clientId===c.id&&d.status!=='Deleted';});}
/* An active client is a Finance Business Partner (User CBP): made once, the first time it is activated. */
function cliEnsureBp(c){
  if(finBp(c.company))return finBp(c.company);
  const id=finBpData.reduce(function(m,x){return Math.max(m,x.id);},0)+1,key=finBpData.reduce(function(m,x){return Math.max(m,x.key);},0)+1;
  const b=fbpSeed(id,key,'User CBP',c.company,'Sundry Debtors',FIN_BRANCHES[0],{email:c.email,phone:c.mobile,address:c.address},'Approved',CURRENT_USER,axStamp());
  b.keyStr=FIN.fbp.keyOf(b);finBpData.unshift(b);
  return b;
}
/* Inline adds in the panel: a contact person, a call, an attachment. */
function cliOpenAdd(k){FIN.cli.st.inline=FIN.cli.st.inline===k?'':k;renderADTPage();}
function cliVal(id){const el=document.getElementById(id);return el?el.value.trim():'';}
function cliSaveContact(cid){
  const c=cliRec(cid),name=cliVal('cli-p-name'),email=cliVal('cli-p-email'),mobile=cliVal('cli-p-mobile'),team=getCSValue('cli-p-team');
  if(!name||!email||!mobile||!team){showToast('Name, email, mobile and team are required','error');return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){showToast('Email is not valid','error',email);return;}
  const all=cliData.reduce(function(a,x){return a.concat(x.contacts);},[]);
  const p=cliC(all.reduce(function(m,x){return Math.max(m,x.id);},0)+1,all.reduce(function(m,x){return Math.max(m,x.key);},0)+1,name,email,mobile,cliVal('cli-p-title'),team,'Active',
    {code:getCSValue('cli-p-code')||'+91',branch:cliVal('cli-p-branch'),location:getCSValue('cli-p-loc')||'India',linkedin:cliVal('cli-p-li')});
  crmLog(p,'Active','Contact person added.');c.contacts.push(p);finSeedLogs('cli',c);crmLog(c,c.status,'Contact person '+name+' added.');
  FIN.cli.st.inline='';renderADTPage();showToast('Contact added','success',name+' on '+c.company+'.');
}
function cliToggleContact(cid,pid){
  const c=cliRec(cid),p=c&&c.contacts.find(function(x){return x.id===pid;});if(!p)return;
  p.status=p.status==='Active'?'Inactive':'Active';crmLog(p,p.status,'Marked '+p.status+'.');
  finSeedLogs('cli',c);crmLog(c,c.status,'Contact person '+p.name+' marked '+p.status+'.');renderADTPage();
}
function cliSaveCall(cid){
  const c=cliRec(cid),who=getCSValue('cli-c-who'),outcome=getCSValue('cli-c-out'),note=cliVal('cli-c-note');
  if(!who||!outcome||!note){showToast('Contact, outcome and note are required','error');return;}
  const st=stampNow();c.calls.unshift({date:st.date,time:st.time,by:CURRENT_USER,who:who,outcome:outcome,note:note});
  FIN.cli.st.inline='';renderADTPage();showToast('Call logged','success',who+' - '+outcome+'.');
}
function cliSaveFile(cid){
  const c=cliRec(cid),type=getCSValue('cli-f-type'),inp=document.getElementById('cli-f-file'),f=inp&&inp.files&&inp.files[0];
  if(!type||!f){showToast('Pick the type and a file','error');return;}
  const st=stampNow();c.files.unshift({name:f.name,type:type,by:CURRENT_USER,date:st.date,time:st.time});
  finSeedLogs('cli',c);crmLog(c,c.status,type+' attached: '+f.name+'.');
  FIN.cli.st.inline='';renderADTPage();showToast('Attachment added','success',f.name);
}
/* Create NDA: an Agency NDA in Documents, filled from the client. */
function cliCreateNda(cid){
  const c=cliRec(cid);if(!c||typeof finStartAdd!=='function')return;
  navigatePage('ord-docs-a');finStartAdd('doc');const d=FIN.doc.st.draft;d.cat='ADT';d.type='Agency NDA';
  d.agencyName=c.company;d.agencyAddress=c.address;const p=cliPrimary(c);d.authorised=p?p.name:'';FIN.doc.onChange(d);renderADTPage();
}
const CLI_FILE_TYPES=['NDA','Company Profile','Rate Card','Signed MSA','Other'];
const CLI_OUTCOMES=['Connected','No Answer','Call Back Later','Meeting Fixed','Not Interested'];
function cliInlineForm(inner,save){return '<div class="fin-kid-form"><div class="ep-form-grid">'+inner+'</div><div class="fin-kid-btns"><button class="btn-outline" onclick="cliOpenAdd(\'\')">Cancel</button><button class="btn-primary" onclick="'+save+'">Save</button></div></div>';}
function cliGrp(label,ctl,req,full){return '<div class="ep-form-group'+(full?' ep-form-full':'')+'"><label class="ep-form-label">'+label+(req?' <span class="req">*</span>':'')+'</label>'+ctl+'</div>';}
function cliIn(id,ph){return '<input class="ep-form-input" id="'+id+'" placeholder="'+ph+'">';}
function cliHead(title,count,btn){return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">'+title+'</span>'+(btn||'<span class="ax-count">'+count+'</span>')+'</div>';}
finReg({page:'crm-clients',pre:'cli',title:'Clients',noun:'Client',plural:'clients',data:cliData,
  keyOf:function(r){return String(r.key);},name:function(r){return r.company;},
  hay:function(r){return [r.company,r.email,r.url,r.technology,r.industry,r.process,r.svcGroup,r.source,r.market].concat(r.contacts.map(function(p){return p.name+' '+p.email;})).join(' ');},
  searchPh:'Search clients',
  tiles:['Pending','Active','Inactive'],
  moves:{'Pending':['Active','Inactive'],'Active':['Inactive'],'Inactive':['Active'],'Deleted':[]},
  labels:{'Active':'Activate','Inactive':'Mark Inactive'},
  path:{Active:['Active'],Inactive:['Inactive']},
  notes:function(r,st){return {Active:'Company details verified; Business Partner created.',Inactive:'No longer pursuing.'}[st];},
  left:{'Pending':[{title:'Activate',owner:'Sales Team'}]},
  logSub:function(r){return r.status==='Pending'?'Activate the client once its details are verified - it becomes a Finance Business Partner - or mark it inactive, and say why.':'Change this client\'s status and say why.';},
  afterMove:function(r,was,to){if(to==='Active'){const b=cliEnsureBp(r);crmLog(r,'Active','Business Partner '+b.keyStr+' linked.');}},
  filters:[
    {id:'proc',ph:'All Processes',opts:function(){return CRM_PROCESSES;},get:function(r){return r.process;}},
    {id:'sub',ph:'All Sub Statuses',opts:function(){return CRM_SUBS;},get:function(r){return r.sub;}},
    {id:'ind',ph:'All Industries',opts:function(){return CRM_INDUSTRIES;},get:function(r){return r.industry;}}
  ],
  cols:[
    {h:'Client',td:function(r){return finMain(r.company,r.keyStr,true);}},
    {h:'Contact',td:function(r){const p=cliPrimary(r);return '<div class="lp-c-plain ax-c-trunc">'+(p?sbEsc(p.name):'—')+'</div><div class="lp-c-sub ax-c-trunc">'+sbEsc(p?p.email:r.email)+'</div>';}},
    {h:'Group',td:function(r){return finPlain(r.svcGroup,r.industry);}},
    {h:'Sub Status',td:function(r){return finPlain(r.sub,cliDeals(r).length?cliDeals(r).length+' deal'+(cliDeals(r).length===1?'':'s'):'');}}
  ],
  hero:function(r){return {icon:CRM_ICO,meta:[r.keyStr,r.userType,sbEsc(r.email)]};},
  detail:function(r){const b=finBp(r.company),p=cliPrimary(r);
    return axField(EC_ICO.tag,'User Type',r.userType)
      +axField(SK_ICO.layers,'Sales Process',r.process+' <span class="ax-sub">'+r.svcGroup+'</span>')
      +axField(CRM_ICO,'Company Name',sbEsc(r.company))
      +axField(AX_ICO.fMail,'Company Email',sbEsc(r.email))
      +axField(AX_ICO.fHash,'Company Website',r.url?'<a class="rb-link" href="'+attrSafe(r.url)+'" target="_blank" rel="noopener">'+sbEsc(crmDomain(r.url))+'</a>':'')
      +axField(LBP_ICO.phone,'Company Mobile',sbEsc(r.code+' '+r.mobile)+(r.altMobile?' <span class="ax-sub">alt '+sbEsc(r.altMobile)+'</span>':''))
      +axField(LBP_ICO.phone,'Reception Contact Number',sbEsc(r.reception))
      +axField(AX_ICO.fUser,'Main Contact',p?sbEsc(p.name)+' <span class="ax-sub">'+sbEsc(p.email)+'</span>':'')
      +axField(EC_ICO.tag,'Industry Sector',r.industry+' <span class="ax-sub">vertical '+sbEsc(r.vertical)+'</span>')
      +axField(SK_ICO.layers,'Technology',sbEsc(r.technology))
      +axField(AX_ICO.fPin,'Market',r.market)
      +axField(AX_ICO.fPin,'Hiring Countries',sbEsc((r.hiring||[]).join(', ')))
      +axField(EC_ICO.tag,'Lead Source',r.source)
      +axField(EC_ICO.tag,'Service Interest',sbEsc(r.interest))
      +axField(EC_ICO.tag,'Sub Status',r.sub)
      +axField(EC_ICO.tag,'Bench Sales',r.bench)
      +axField(DEAL_ICO,'Deals',cliDeals(r).length+' <span class="ax-sub"><a class="rb-link" onclick="finNav(\'cli\',\'deals\')">See them</a></span>')
      +axField(FIN_ICO.bp,'Business Partner',b?'<a class="rb-link" onclick="finGo(\'fbp\','+b.id+')">'+b.keyStr+'</a> <span class="ax-sub">'+sbEsc(b.cat)+'</span>':'Once active')
      +axField(AX_ICO.fHash,'LinkedIn / Skype',sbEsc([r.linkedin,r.skype].filter(Boolean).join(' · ')))
      +axField(AX_ICO.fPin,'Address',sbEsc([r.address,r.zip].filter(Boolean).join(', ')),true);},
  tabs:[
    {id:'contacts',label:'Contacts',html:function(r){
      const s=FIN.cli.st,open=s.inline==='contact';
      const form=open?cliInlineForm(cliGrp('Contact Name',cliIn('cli-p-name','Person Name'),true)+cliGrp('Contact Email',cliIn('cli-p-email','Email'),true)
        +cliGrp('Code',axCS('cli-p-code',CRM_CODES,'+91','Code'))+cliGrp('Contact Mobile',cliIn('cli-p-mobile','Mobile'),true)
        +cliGrp('Contact Job Title',cliIn('cli-p-title','Job Title'))+cliGrp('Branch Name',cliIn('cli-p-branch','Branch'))
        +cliGrp('Location',axCS('cli-p-loc',CRM_COUNTRIES,'India','Select Country'))+cliGrp('Team',axCS('cli-p-team',CRM_TEAMS,'','Select Team'),true)
        +cliGrp('LinkedIn Link',cliIn('cli-p-li','LinkedIn Link'),false,true),'cliSaveContact('+r.id+')'):'';
      const logs=r.contacts.reduce(function(a,p){return a.concat(p.logs.map(function(l){return [sbEsc(p.name),axBadge(statusTone(l.status),l.status),sbEsc(l.action),sbEsc(l.user),l.date+' '+l.time];}));},[]);
      return cliHead('Contact Persons',r.contacts.length,open?'':'<button class="btn-outline" onclick="cliOpenAdd(\'contact\')">'+AX_ICO.plus+'Add Contact</button>')+form
        +finTable(['Name','Email','Mobile','Title / Team','Status',''],r.contacts.map(function(p){return [sbEsc(p.name)+'<div class="lp-c-sub">'+p.key+'</div>',sbEsc(p.email),sbEsc(p.code+' '+p.mobile),
          sbEsc(p.title||'—')+'<div class="lp-c-sub">'+sbEsc(p.team)+'</div>',axBadge(statusTone(p.status),p.status),
          '<button class="btn-outline btn-sm" onclick="cliToggleContact('+r.id+','+p.id+')">'+(p.status==='Active'?'Deactivate':'Activate')+'</button>'];}),'No contact person yet.')
        +'<div class="lp-sb-view-header fin-gap"><span class="lp-sb-section-title">Person Logs</span><span class="ax-count">'+logs.length+'</span></div>'
        +finTable(['Person','Status','Comment','Admin','Time'],logs,'No person logs yet.');
    }},
    {id:'calls',label:'Calls',html:function(r){
      const s=FIN.cli.st,open=s.inline==='call',who=r.contacts.map(function(p){return p.name;});
      const form=open?cliInlineForm(cliGrp('Contact',axCS('cli-c-who',who.length?who:[r.company],'','Select Contact'),true)+cliGrp('Outcome',axCS('cli-c-out',CLI_OUTCOMES,'','Select Outcome'),true)
        +cliGrp('Note','<textarea class="ep-form-input ax-notes" id="cli-c-note" placeholder="What was discussed"></textarea>',true,true),'cliSaveCall('+r.id+')'):'';
      return cliHead('Calls',r.calls.length,open?'':'<button class="btn-outline" onclick="cliOpenAdd(\'call\')">'+AX_ICO.plus+'Log Call</button>')+form
        +finTable(['When','Contact','Outcome','Note','By'],r.calls.map(function(c){return [c.date+' '+c.time,sbEsc(c.who),c.outcome,sbEsc(c.note),sbEsc(c.by)];}),'No calls logged yet.');
    }},
    {id:'files',label:'Attachments',html:function(r){
      const s=FIN.cli.st,open=s.inline==='file';
      const form=open?cliInlineForm(cliGrp('Attach Type',axCS('cli-f-type',CLI_FILE_TYPES,'','Select Type'),true)+cliGrp('File','<input class="ep-form-input fin-file" id="cli-f-file" type="file">',true),'cliSaveFile('+r.id+')'):'';
      return cliHead('Attachments',r.files.length,open?'':'<span class="fin-acts-row"><button class="btn-outline" onclick="cliCreateNda('+r.id+')">Create NDA</button><button class="btn-outline" onclick="cliOpenAdd(\'file\')">'+AX_ICO.plus+'Add Attachment</button></span>')+form
        +finTable(['Name','Type','Uploaded By','Time'],r.files.map(function(f){return [sbEsc(f.name),f.type,sbEsc(f.by),f.date+' '+f.time];}),'No attachments yet. Create NDA starts an Agency NDA filled from this client.');
    }},
    {id:'deals',label:'Deals',html:function(r){
      const list=cliDeals(r);
      return cliHead('Deals',list.length,r.status==='Inactive'?'':'<button class="btn-outline" onclick="dealNewForClient('+r.id+')">'+AX_ICO.plus+'New Deal</button>')
        +finTable(['Deal','Title','Value','Stage'],list.map(function(d){return [finLink('deal',d),sbEsc(d.title),finAmt(dealTcv(d)),axBadge(statusTone(dealMain(d)),d.status)];}),'No deals for this client yet.');
    }}
  ],
  form:[
    {k:'s0',kind:'section',label:'Company'},
    {k:'process',label:'Sales Process',kind:'sel',req:true,opts:function(){return CRM_PROCESSES;}},
    {k:'userType',label:'User Type',kind:'sel',req:true,opts:function(){return CRM_USER_TYPES;}},
    {k:'svcGroup',label:'Service Group',kind:'sel',req:true,opts:function(){return CRM_SVC;}},
    {k:'industry',label:'Industry',kind:'sel',req:true,opts:function(){return CRM_INDUSTRIES;}},
    {k:'email',label:'Company Email',kind:'text',req:true,ph:'name@company.com'},
    {k:'url',label:'Company URL',kind:'text',req:true,ph:'https://company.com'},
    {k:'company',label:'Company Name',kind:'text',ph:'Taken from the URL if left empty',note:function(){return 'Left empty, it is taken from the company URL.';}},
    {k:'reception',label:'Reception Contact Number',kind:'text',ph:'Reception number'},
    {k:'code',label:'Code',kind:'sel',req:true,opts:function(){return CRM_CODES;}},
    {k:'mobile',label:'Company Mobile',kind:'text',req:true,ph:'Company Mobile'},
    {k:'altMobile',label:'Alternate Mobile',kind:'text',ph:'Mobile'},
    {k:'address',label:'Company Address',kind:'text',req:true,ph:'Enter your location'},
    {k:'zip',label:'ZIP Code',kind:'text',ph:'ZIP Code'},
    {k:'linkedin',label:'LinkedIn Link',kind:'text',ph:'LinkedIn Link'},
    {k:'skype',label:'Skype ID',kind:'text',ph:'Skype ID'},
    {k:'technology',label:'Technology',kind:'text',ph:'Technology'},
    {k:'hiring',label:'Hiring Countries',kind:'ms',opts:function(){return CRM_COUNTRIES;},ph:'Select Countries'},
    {k:'market',label:'Market',kind:'sel',opts:function(){return CRM_MARKETS;}},
    {k:'source',label:'Lead Source',kind:'sel',req:true,opts:function(){return CRM_SOURCES;}},
    {k:'sub',label:'Sub Status',kind:'sel',req:true,opts:function(){return CRM_SUBS;}},
    {k:'s1',kind:'section',label:'Contact Person',edit:false},
    {k:'addP',label:'Add a contact person now?',kind:'seg',edit:false,opts:function(){return ['No','Yes'];}},
    {k:'pName',label:'Contact Name',kind:'text',edit:false,req:function(d){return d.addP==='Yes';},hide:function(d){return d.addP!=='Yes';},ph:'Person Name'},
    {k:'pEmail',label:'Contact Email',kind:'text',edit:false,req:function(d){return d.addP==='Yes';},hide:function(d){return d.addP!=='Yes';},ph:'Email'},
    {k:'pMobile',label:'Contact Mobile',kind:'text',edit:false,req:function(d){return d.addP==='Yes';},hide:function(d){return d.addP!=='Yes';},ph:'Mobile'},
    {k:'pTitle',label:'Contact Job Title',kind:'text',edit:false,hide:function(d){return d.addP!=='Yes';},ph:'Job Title'},
    {k:'pBranch',label:'Branch Name',kind:'text',edit:false,hide:function(d){return d.addP!=='Yes';},ph:'Branch Name'},
    {k:'pLoc',label:'Location',kind:'sel',edit:false,hide:function(d){return d.addP!=='Yes';},opts:function(){return CRM_COUNTRIES;}},
    {k:'pTeam',label:'Team',kind:'sel',edit:false,req:function(d){return d.addP==='Yes';},hide:function(d){return d.addP!=='Yes';},opts:function(){return CRM_TEAMS;}},
    {k:'pLi',label:'LinkedIn Link',kind:'text',edit:false,hide:function(d){return d.addP!=='Yes';},ph:'LinkedIn Link'}
  ],
  check:function(d,self){
    const em=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!em.test(d.email))return ['Company Email is not valid',d.email];
    if(!/^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+/i.test(d.url))return ['Company URL is not valid',d.url];
    if(!/^[0-9 ()-]{6,}$/.test(d.mobile))return ['Company Mobile is not valid',d.mobile];
    const name=d.company||crmFromUrl(d.url);
    const twin=cliData.find(function(c){return c!==self&&c.status!=='Deleted'&&(c.email.toLowerCase()===d.email.toLowerCase()||c.company.toLowerCase()===name.toLowerCase());});
    if(twin)return ['This client already exists',twin.keyStr+' · '+twin.company];
    if(d.addP==='Yes'&&!em.test(d.pEmail))return ['Contact Email is not valid',d.pEmail];
    return null;
  },
  blank:function(){return {process:'ADT Sales Process',userType:'End Client',svcGroup:'Sub Contracting',industry:'IT',email:'',url:'',company:'',reception:'',code:'+91',mobile:'',altMobile:'',
    address:'',zip:'',linkedin:'',skype:'',technology:'',hiring:[],market:'',source:'',sub:'Interested',addP:'No',pName:'',pEmail:'',pMobile:'',pTitle:'',pBranch:'',pLoc:'India',pTeam:'',pLi:''};},
  draftOf:function(r){const o={};['process','userType','svcGroup','industry','email','url','company','reception','code','mobile','altMobile','address','zip','linkedin','skype','technology','market','source','sub'].forEach(function(k){o[k]=r[k];});o.hiring=(r.hiring||[]).slice();return o;},
  make:function(d,self){
    const o={};['process','userType','svcGroup','industry','email','url','reception','code','mobile','altMobile','address','zip','linkedin','skype','technology','market','source','sub'].forEach(function(k){o[k]=d[k];});
    o.company=d.company||crmFromUrl(d.url);o.hiring=(d.hiring||[]).slice();o.vertical=d.industry;
    if(self){if(self.company!==o.company&&finBp(self.company))finBp(self.company).name=o.company;return o;}
    o.key=cliData.reduce(function(m,x){return Math.max(m,x.key);},0)+1;o.interest=d.svcGroup;o.bench='Not Approved';o.calls=[];o.files=[];o.contacts=[];
    if(d.addP==='Yes'){const all=cliData.reduce(function(a,x){return a.concat(x.contacts);},[]);
      const p=cliC(all.reduce(function(m,x){return Math.max(m,x.id);},0)+1,all.reduce(function(m,x){return Math.max(m,x.key);},0)+1,d.pName,d.pEmail,d.pMobile,d.pTitle,d.pTeam,'Active',{branch:d.pBranch,location:d.pLoc,linkedin:d.pLi});
      crmLog(p,'Active','Contact person added with the client.');o.contacts=[p];}
    return o;
  },
  addSub:'A company ADT sells to. It starts Pending; activating it makes its Finance Business Partner so Orders and Finance can use it.'
});

/* ══ DEALS ══════════════════════════════════════════════════════════════════ */
const DEAL_STAGES=['New Lead','Qualified','Demo','Proposal','Business Case','Contract Negotiations','Won','Implementing','Live'];
const DEAL_MAIN={'New Lead':'New Lead','Backlog':'New Lead','Qualified':'Prospect','Demo':'Prospect','Proposal':'Proposal','Business Case':'Proposal',
  'Contract Negotiations':'Contract','Won':'Contract','Implementing':'Contract','Live':'Contract','Lost':'Lost'};
/* The paperwork a stage needs before the deal moves past it, named by the stage it unlocks. */
const DEAL_GATES={'Proposal':'Signed NDA & Scope','Contract Negotiations':'BRD & Final Scope','Won':'Signed MSA'};
const DEAL_ATT_TYPES=['Signed NDA & Scope','BRD & Final Scope','Signed MSA','Deal User Docs','Other'];
const DEAL_SALES_TYPES=['New Business','Upsell','Renewal'];
const DEAL_SOURCES=['Direct','Partner','Job Portal','Referral','Website'];
const DEAL_JOB_TYPES=['Contract','Permanent','Contract to Hire'];
const DEAL_PLATFORMS=['N/A','LinkedIn','Naukri','Indeed','Client Portal'];
const DEAL_WORK_TYPES=['On-site','Remote','Hybrid'];
const DEAL_PRIORITIES=['Low','Medium','High','Urgent'];
const DEAL_CATS=['EOR','Contractor','Permanent Placement','Payroll Outsourcing'];
const DEAL_LANGS=['English','Hindi','Swedish','Arabic','German'];
const DEAL_UNITS=['Month','Year'];
function dealMain(d){return DEAL_MAIN[d.status]||d.status;}
function dealMonths(d){return (parseFloat(d.lenN)||0)*(d.lenUnit==='Year'?12:1);}
function dealTcv(d){return Math.round(((parseFloat(d.arr)||0)*dealMonths(d)/12+(parseFloat(d.impl)||0))*100)/100;}
function dealNext(d){const i=DEAL_STAGES.indexOf(d.status);return i>=0&&i<DEAL_STAGES.length-1?DEAL_STAGES[i+1]:d.status==='Backlog'?'Qualified':'';}
function dealHas(d,type){return d.files.some(function(f){return f.type===type;});}
function dealClient(d){return cliRec(d.clientId);}
function dealSeed(id,key,clientId,title,status,o){
  return Object.assign({id:id,key:key,clientId:clientId,process:'OpenDhi Sales Process',svcGroup:'Staffing',salesType:'New Business',source:'Direct',sourceUrl:'',product:'EOR Payroll',technology:'',
    market:'India',arr:600000,impl:50000,currency:'INR',lenN:'12',lenUnit:'Month',team:'Maas',industry:'IT',allowances:'',start:'2026-09-01',close:'2026-09-30',jobType:'Contract',durN:'6',durUnit:'Month',
    lang:'English',title:title,competitors:'',platform:'N/A',workType:'On-site',priority:'Medium',category:'EOR',minExp:'3',maxExp:'8',desc:'',notes:'',req:'',longDesc:'',tags:'',
    contact:'',location:'Hyderabad, Telangana, India',country:'India',crossTx:'No',orderKey:null,files:[],status:status,createdBy:'Tarak Swain',createdAt:'19 Aug 2026 | 04:24:10 PM'},o||{});
}
function dealF(name,type,by,at){return {name:name,type:type,by:by||'Tarak Swain',at:at||'19 Aug 2026 | 04:25:09 PM'};}
const DEAL_ALL_FILES=[dealF('Signed NDA & Scope.pdf','Signed NDA & Scope'),dealF('BRD And Final Scope Document.pdf','BRD & Final Scope','Tarak Swain','19 Aug 2026 | 04:25:24 PM'),dealF('Signed MSA Agreement.png','Signed MSA','Tarak Swain','19 Aug 2026 | 04:25:41 PM')];
const dealData=[
  dealSeed(9,94158,5,'Opendhi CRM Bestechmall','Live',{allowances:'Accommodation + Flights + Visa Sponsorship',tags:'#payroll #eor',contact:'Test Data',crossTx:'Yes',files:DEAL_ALL_FILES.slice(),desc:'Payroll and EOR for Bestechmall staff.',req:'Payroll processing for 40 staff.'}),
  dealSeed(8,94156,5,'Deal 111','Won',{createdBy:'Pritam Rai',files:DEAL_ALL_FILES.slice(),contact:'Test Data',createdAt:'14 Aug 2026 | 11:00:00 AM'}),
  dealSeed(7,94151,9,'Creations onboarding','New Lead',{team:'MRT30',process:'ADT Sales Process',createdAt:'13 Aug 2026 | 10:00:00 AM',close:'2026-12-31',arr:240000,impl:20000}),
  dealSeed(6,94149,6,'Bench sales - Rapido','Demo',{createdBy:'Pritam Rai',category:'Contractor',files:[],contact:'Sanjay Rao',createdAt:'12 Aug 2026 | 10:00:00 AM',close:'2026-12-15',arr:360000,impl:0}),
  dealSeed(5,94147,4,'Helios store rollout','Proposal',{createdBy:'Pardeep Singh',files:[DEAL_ALL_FILES[0]],contact:'Neha Kapoor',close:'2026-12-20',arr:3240000,impl:100000,createdAt:'11 Aug 2026 | 10:00:00 AM'}),
  dealSeed(4,94146,2,'Acme SAP FICO extension','Contract Negotiations',{createdBy:'Pardeep Singh',files:DEAL_ALL_FILES.slice(0,2),contact:'Arjun Mehta',arr:4320000,impl:0,close:'2027-01-15',createdAt:'11 Aug 2026 | 09:00:00 AM'}),
  dealSeed(3,94120,2,'Acme SAP FICO consultant','Implementing',{files:DEAL_ALL_FILES.slice(),contact:'Arjun Mehta',arr:4320000,impl:0,start:'2026-04-01',close:'2026-03-25',orderKey:2041,createdAt:'5 Mar 2026 | 10:00:00 AM'}),
  dealSeed(2,94110,3,'Brightpath contractor','Live',{category:'Contractor',files:DEAL_ALL_FILES.slice(),contact:'Anil Menon',arr:3600000,impl:0,lenN:'6',start:'2026-07-01',close:'2026-06-25',orderKey:2057,createdAt:'15 Jun 2026 | 10:00:00 AM'}),
  dealSeed(1,94090,1,'Wipro payroll pilot','Lost',{createdBy:'Syed Ayaz',createdAt:'6 Feb 2026 | 10:00:00 AM'})
];
/* Orders seeded with these deals carry their Deal Id. */
dealData.forEach(function(d){if(d.orderKey){const o=ordByKey(d.orderKey);if(o)o.deal=String(d.key);}});
function dealByKey(k){return dealData.find(function(d){return String(d.key)===String(k)&&d.status!=='Deleted';})||null;}
function dealNewForClient(cid){const c=cliRec(cid);if(!c)return;finStartAdd('deal');const d=FIN.deal.st.draft;d.client=c.company;FIN.deal.onChange(d);renderADTPage();}
function dealAddFile(id){
  const d=finRec('deal',id),type=getCSValue('deal-f-type'),inp=document.getElementById('deal-f-file'),f=inp&&inp.files&&inp.files[0];
  if(!type||!f){showToast('Pick the type and a file','error');return;}
  d.files.unshift(dealF(f.name,type,CURRENT_USER,axStamp()));finSeedLogs('deal',d);crmLog(d,d.status,'Attachment: '+type+' ('+f.name+').');
  FIN.deal.st.inline='';renderADTPage();showToast('Attachment added','success',type+' on '+d.keyStr+'.');
}
/* Won: create the order, filled from the deal. */
function dealCreateOrder(id){
  const d=finRec('deal',id),c=d&&dealClient(d);if(!d||!c)return;
  if(c.status!=='Active'){showToast('Activate the client first','error',c.company+' is '+c.status+'; an order needs its Business Partner.');return;}
  cliEnsureBp(c);
  navigatePage('ord-orders');finStartAdd('ord');const o=FIN.ord.st.draft;
  const end=cdParse(d.start);if(end)end.setMonth(end.getMonth()+Math.max(1,dealMonths(d)));if(end)end.setDate(end.getDate()-1);
  Object.assign(o,{deal:String(d.key),dealType:d.salesType==='Renewal'?'Renewal':d.salesType==='Upsell'?'Upsell':'New Business',client:c.company,concern:d.contact,
    svcGroup:ORD_SVC_GROUPS.indexOf(d.svcGroup)>=0?d.svcGroup:'Sub Contracting',orderCat:d.category==='Contractor'?'Contractor':d.category==='Permanent Placement'?'Permanent Placement':'EOR',
    start:d.start,end:end?cdISO(end):'',country:d.country,sRate:'Monthly',sAmount:String(Math.round((parseFloat(d.arr)||0)/12)),sCur:d.currency,
    roleType:'Full Time',salesType:'New'});
  FIN.ord.st.dealId=d.id;renderADTPage();
  showToast('Order started from '+d.keyStr,'info','Client, dates and monthly sales amount are filled in; add the vendor side.');
}
finReg({page:'crm-deals',pre:'deal',title:'Deals',noun:'Deal',plural:'deals',data:dealData,
  keyOf:function(r){return String(r.key);},name:function(r){return r.title;},
  hay:function(r){const c=dealClient(r);return [r.title,r.product,r.technology,r.tags,r.team,r.category,r.location,c?c.company+' '+c.email:'',r.contact].join(' ');},
  searchPh:'Search deals',
  start:'New Lead',tiles:['New Lead','Prospect','Proposal','Contract','Lost'],tileOf:dealMain,
  moves:{'New Lead':['Qualified','Backlog','Lost'],'Backlog':['Qualified','Lost'],'Qualified':['Demo','Lost'],'Demo':['Proposal','Lost'],'Proposal':['Business Case','Lost'],
    'Business Case':['Contract Negotiations','Lost'],'Contract Negotiations':['Won','Lost'],'Won':['Implementing'],'Implementing':['Live'],'Live':[],'Lost':['New Lead'],'Deleted':[]},
  labels:{'Lost':'Mark Lost','New Lead':'Reopen as New Lead','Backlog':'Move to Backlog'},
  path:{Qualified:['Qualified'],Demo:['Qualified','Demo'],Proposal:['Qualified','Demo','Proposal'],'Business Case':['Qualified','Demo','Proposal','Business Case'],
    'Contract Negotiations':['Qualified','Demo','Proposal','Business Case','Contract Negotiations'],Won:['Qualified','Demo','Proposal','Business Case','Contract Negotiations','Won'],
    Implementing:['Qualified','Demo','Proposal','Business Case','Contract Negotiations','Won','Implementing'],Live:['Qualified','Demo','Proposal','Business Case','Contract Negotiations','Won','Implementing','Live'],Lost:['Lost']},
  notes:function(r,st){return {Qualified:'Budget and need confirmed.',Demo:'Platform demo done.',Proposal:'Proposal sent.','Business Case':'Business case agreed with the sponsor.',
    'Contract Negotiations':'Terms under negotiation.',Won:'MSA signed.',Implementing:'Onboarding the first workers.',Live:'Running.',Lost:'Went with a competitor.'}[st];},
  left:{'New Lead':[{title:'Qualify',owner:'Sales Team'}],'Qualified':[{title:'Demo',owner:'Sales Team'}],'Demo':[{title:'Proposal (needs Signed NDA & Scope)',owner:'Sales Team'}],
    'Proposal':[{title:'Business Case',owner:'Sales Team'}],'Business Case':[{title:'Contract Negotiations (needs BRD & Final Scope)',owner:'Sales Team'}],
    'Contract Negotiations':[{title:'Won (needs Signed MSA)',owner:'Sales Team'}],'Won':[{title:'Create the order, then Implementing',owner:'Operations'}],'Implementing':[{title:'Live',owner:'Operations'}]},
  /* Stage gate: the next stage waits for its paperwork. */
  blockMove:function(r){return dealNext(r);},
  blockers:function(r){const n=dealNext(r),t=DEAL_GATES[n];return t&&!dealHas(r,t)?[t]:[];},
  blockMsg:function(r,b){return dealNext(r)+' is available once '+b[0]+' is attached (Attachments tab).';},
  afterMove:function(r,was,to){if(to==='Won')showToast('Deal won','success','Create its order from the deal\'s Basic Details.');},
  canEdit:function(r){return ['Won','Implementing','Live','Lost'].indexOf(r.status)<0;},
  lockNote:function(r){if(r.status==='Lost')return 'Lost - reopen it from Logs to change it.';
    return r.orderKey?'Won - the terms are agreed; changes go through its order.':'Won - <a class="rb-link" onclick="dealCreateOrder('+r.id+')">Create Order</a> to start invoicing and planning from this deal.';},
  logSub:function(r){return 'Move this deal one stage on (or mark it lost) and say why.';},
  filters:[
    {id:'stage',ph:'All Deal Statuses',opts:function(){return DEAL_STAGES.concat(['Backlog','Lost']);},get:function(r){return r.status;}},
    {id:'cat',ph:'All Categories',opts:function(){return DEAL_CATS;},get:function(r){return r.category;}}
  ],
  cols:[
    {h:'Deal',td:function(r){return finMain(r.title,r.keyStr+' · '+sbEsc(r.team)+' · '+sbEsc(r.createdBy),true);}},
    {h:'Client',td:function(r){const c=dealClient(r);return '<div class="lp-c-plain ax-c-trunc">'+(c?sbEsc(c.company):'—')+'</div><div class="lp-c-sub">'+sbEsc(r.contact||'')+'</div>';}},
    {h:'Value',num:true,td:function(r){return finPlain(finAmt(dealTcv(r)),'ARR '+finAmt(r.arr));}},
    {h:'Close Date',td:function(r){return finPlain(axDate(r.close),dealMain(r));}}
  ],
  hero:function(r){const c=dealClient(r);return {icon:DEAL_ICO,meta:[r.keyStr,dealMain(r)+' · '+r.status,c?sbEsc(c.company):'']};},
  detail:function(r){const c=dealClient(r),o=r.orderKey?ordByKey(r.orderKey):null,won=['Won','Implementing','Live'].indexOf(r.status)>=0;
    return '<div class="lp-sb-detail-grid">'
      +axField(CRM_ICO,'Client',c?'<a class="rb-link" onclick="finGo(\'cli\','+c.id+')">'+sbEsc(c.company)+'</a> <span class="ax-sub">'+sbEsc(c.email)+'</span>':'')
      +axField(AX_ICO.fUser,'Concern Person',sbEsc(r.contact))
      +axField(SK_ICO.layers,'Sales Process',r.process+' <span class="ax-sub">'+r.svcGroup+'</span>')
      +axField(EC_ICO.tag,'Sales Order Type',r.salesType)
      +axField(EC_ICO.tag,'Job Source',r.source+(r.sourceUrl?' <span class="ax-sub">'+sbEsc(crmDomain(r.sourceUrl))+'</span>':''))
      +axField(SK_ICO.layers,'Product Name',sbEsc(r.product))
      +axField(AX_ICO.fCash,'Annual Recurring Revenue',finAmt(r.arr)+' <span class="ax-sub">'+r.currency+'</span>')
      +axField(AX_ICO.fCash,'Implementation Fee',finAmt(r.impl))
      +axField(AX_ICO.fCal,'Length of the Contract',r.lenN+' '+r.lenUnit.toLowerCase()+(r.lenN==='1'?'':'s'))
      +axField(AX_ICO.fCash,'Total Contract Value',finAmt(dealTcv(r)))
      +axField(AX_ICO.fUser,'Assign Team',r.team)
      +axField(EC_ICO.tag,'Industry / Vertical',r.industry)
      +axField(AX_ICO.fCal,'Job Start – Close Date',axDate(r.start)+' – '+axDate(r.close))
      +axField(EC_ICO.tag,'Job Type',r.jobType+' <span class="ax-sub">'+r.workType+' · '+r.durN+' '+r.durUnit.toLowerCase()+'s</span>')
      +axField(EC_ICO.tag,'Deal Category',r.category+' <span class="ax-sub">priority '+r.priority+'</span>')
      +axField(AX_ICO.fUser,'Experience (yrs)',r.minExp+' – '+r.maxExp)
      +axField(AX_ICO.fPin,'Work Location',sbEsc(r.location)+' <span class="ax-sub">'+r.country+'</span>')
      +axField(EC_ICO.tag,'Language / Platform',r.lang+' · '+r.platform)
      +axField(EC_ICO.tag,'Allowances',sbEsc(r.allowances))
      +axField(EC_ICO.tag,'Hash Tags',sbEsc(r.tags))
      +axField(EC_ICO.tag,'Competitors',sbEsc(r.competitors))
      +axField(ORD_ICO,'Order',o?finLink('ord',o)+' <span class="ax-sub">'+o.status+'</span>':won?'<a class="rb-link" onclick="dealCreateOrder('+r.id+')">Create Order</a>':'Once won')
      +'</div>';},
  tabs:[
    {id:'desc',label:'Description',html:function(r){
      const b=function(t,v,conf){return '<div class="lp-sb-view-header fin-gap"><span class="lp-sb-section-title">'+t+'</span>'+(conf?'<span class="ax-count">Confidential</span>':'')+'</div><div class="deal-text">'+(v?sbEsc(v).replace(/\n/g,'<br>'):'<span class="ax-sub">Not written yet.</span>')+'</div>';};
      return b('Description',r.desc)+b('Job Requirements',r.req)+b('Job Long Description',r.longDesc)+b('Notes / Activities',r.notes,true);
    }},
    {id:'files',label:'Attachments',html:function(r){
      const s=FIN.deal.st,open=s.inline==='file',gate=DEAL_GATES[dealNext(r)];
      const form=open?'<div class="fin-kid-form"><div class="ep-form-grid">'+cliGrp('Attachment Type',axCS('deal-f-type',DEAL_ATT_TYPES,gate&&!dealHas(r,gate)?gate:'','Select Type'),true)
        +cliGrp('File','<input class="ep-form-input fin-file" id="deal-f-file" type="file">',true)+'</div><div class="fin-kid-btns"><button class="btn-outline" onclick="FIN.deal.st.inline=\'\';renderADTPage()">Cancel</button><button class="btn-primary" onclick="dealAddFile('+r.id+')">Save</button></div></div>':'';
      const req=Object.keys(DEAL_GATES).map(function(st){const t=DEAL_GATES[st],ok=dealHas(r,t);return [t,'Before '+st,ok?axBadge('ok','Attached'):axBadge(statusTone('pending'),'Missing')];});
      return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Stage Paperwork</span></div>'+finTable(['Document','Needed','State'],req,'')
        +'<div class="lp-sb-view-header fin-gap"><span class="lp-sb-section-title">Attachments</span>'+(open?'<span class="ax-count">'+r.files.length+'</span>':'<button class="btn-outline" onclick="FIN.deal.st.inline=\'file\';renderADTPage()">'+AX_ICO.plus+'Add Attachment</button>')+'</div>'
        +form+finTable(['Name','Type','Uploaded By','Time'],r.files.map(function(f){return [sbEsc(f.name),f.type,sbEsc(f.by),String(f.at).replace(' | ',' ')];}),'No attachments yet.');
    }},
    {id:'docs',label:'Documents',html:function(r){
      const list=typeof docData==='undefined'?[]:docData.filter(function(x){return r.orderKey&&x.orderKey===r.orderKey;});
      return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Documents</span><span class="ax-count">'+list.length+'</span></div>'
        +finTable(['Document','For','Created','Status'],list.map(function(x){const t=docType(x.type);return [finLink('doc',x)+' <span class="ax-sub">'+sbEsc(t?t.name:'')+'</span>',sbEsc(docParty(x)),String(x.createdAt).split(' | ')[0],axBadge(statusTone(x.status),x.status)];}),
          r.orderKey?'No documents on its order yet - start one from the order\'s Documents tab.':'Documents are made from the order, once the deal is won and its order created.');
    }}
  ],
  form:[
    {k:'s0',kind:'section',label:'Deal Source'},
    {k:'client',label:'Client',kind:'sel',req:true,hook:true,opts:function(d){return cliData.filter(function(c){return c.status!=='Inactive'&&c.status!=='Deleted'||c.company===d.client;}).map(function(c){return c.company;});},ph:'Select Client'},
    {k:'contact',label:'Concern Person',kind:'sel',opts:function(d){const c=cliByName(d.client);return c?c.contacts.filter(function(p){return p.status==='Active';}).map(function(p){return p.name;}):[];},ph:'Select Contact',
      note:function(d){const c=cliByName(d.client);return c&&!c.contacts.length?'No contacts on this client - add one from its Contacts tab.':'';}},
    {k:'salesType',label:'Sales Order Type',kind:'sel',req:true,opts:function(){return DEAL_SALES_TYPES;}},
    {k:'svcGroup',label:'Service Group',kind:'sel',req:true,opts:function(){return CRM_SVC;}},
    {k:'source',label:'Job Source',kind:'sel',req:true,hook:true,opts:function(){return DEAL_SOURCES;},note:function(d){return d.source?'':'The rest of the form opens once the job source is picked.';}},
    {k:'sourceUrl',label:'Source URL',kind:'text',ph:'Source URL'},
    {k:'s1',kind:'section',label:'Commercials',hide:function(d){return !d.source;}},
    {k:'product',label:'Product Name',kind:'text',req:true,hide:function(d){return !d.source;},ph:'Product Name'},
    {k:'technology',label:'Technology',kind:'text',hide:function(d){return !d.source;},ph:'Technology'},
    {k:'market',label:'Market',kind:'sel',hide:function(d){return !d.source;},opts:function(){return CRM_MARKETS;}},
    {k:'currency',label:'Currency',kind:'sel',req:true,hide:function(d){return !d.source;},opts:function(){return ['INR','USD','GBP','EUR','SEK','AED'];}},
    {k:'arr',label:'Annual Recurring Revenue',kind:'money',req:true,hide:function(d){return !d.source;}},
    {k:'impl',label:'Implementation Fee',kind:'money',req:true,hide:function(d){return !d.source;}},
    {k:'lenN',label:'Length of the Contract',kind:'text',req:true,hide:function(d){return !d.source;},ph:'e.g. 12'},
    {k:'lenUnit',label:'Length In',kind:'seg',req:true,hide:function(d){return !d.source;},opts:function(){return DEAL_UNITS;}},
    {k:'tcv',label:'Total Contract Value',kind:'calc',full:true,hide:function(d){return !d.source;},calc:function(d){return finAmt(dealTcv(d))+' <span class="ax-sub">ARR for the contract length + implementation fee</span>';}},
    {k:'team',label:'Assign Team',kind:'sel',req:true,hide:function(d){return !d.source;},opts:function(){return CRM_TEAMS;}},
    {k:'industry',label:'Industry / Vertical',kind:'sel',req:true,hide:function(d){return !d.source;},opts:function(){return CRM_INDUSTRIES;}},
    {k:'allowances',label:'Allowances',kind:'text',full:true,hide:function(d){return !d.source;},ph:'Accommodation + Flights + Visa Sponsorship',note:function(){return 'Join several with +.';}},
    {k:'s2',kind:'section',label:'Job',hide:function(d){return !d.source;}},
    {k:'start',label:'Job Start Date',kind:'date',req:true,hide:function(d){return !d.source;}},
    {k:'close',label:'Close Date',kind:'date',req:true,hide:function(d){return !d.source;}},
    {k:'jobType',label:'Job Type',kind:'sel',req:true,hide:function(d){return !d.source;},opts:function(){return DEAL_JOB_TYPES;}},
    {k:'durN',label:'Job Duration',kind:'text',hide:function(d){return !d.source;},ph:'e.g. 6'},
    {k:'durUnit',label:'Duration In',kind:'seg',hide:function(d){return !d.source;},opts:function(){return DEAL_UNITS;}},
    {k:'lang',label:'Language',kind:'sel',req:true,hide:function(d){return !d.source;},opts:function(){return DEAL_LANGS;}},
    {k:'title',label:'Deal Title',kind:'text',req:true,hide:function(d){return !d.source;},ph:'Deal Title'},
    {k:'competitors',label:'Competitors',kind:'text',hide:function(d){return !d.source;},ph:'Competitors'},
    {k:'platform',label:'Job Platform',kind:'sel',req:true,hide:function(d){return !d.source;},opts:function(){return DEAL_PLATFORMS;}},
    {k:'workType',label:'Work Type',kind:'sel',hide:function(d){return !d.source;},opts:function(){return DEAL_WORK_TYPES;}},
    {k:'priority',label:'Priority',kind:'sel',hide:function(d){return !d.source;},opts:function(){return DEAL_PRIORITIES;}},
    {k:'category',label:'Deal Category',kind:'sel',req:true,hide:function(d){return !d.source;},opts:function(){return DEAL_CATS;}},
    {k:'minExp',label:'Minimum Experience (yrs)',kind:'text',req:true,hide:function(d){return !d.source;},ph:'Years'},
    {k:'maxExp',label:'Maximum Experience (yrs)',kind:'text',req:true,hide:function(d){return !d.source;},ph:'Years'},
    {k:'location',label:'Work Location',kind:'text',hide:function(d){return !d.source;},ph:'City, State, Country'},
    {k:'country',label:'Country',kind:'sel',hide:function(d){return !d.source;},opts:function(){return CRM_COUNTRIES;}},
    {k:'s3',kind:'section',label:'Description',hide:function(d){return !d.source;}},
    {k:'desc',label:'Description',kind:'area',req:true,full:true,hide:function(d){return !d.source;},ph:'Type Description'},
    {k:'req',label:'Job Requirements',kind:'area',req:true,full:true,hide:function(d){return !d.source;},ph:'Job Requirements'},
    {k:'longDesc',label:'Job Long Description',kind:'area',full:true,hide:function(d){return !d.source;},ph:'Job Long Description'},
    {k:'notes',label:'Notes / Activities (confidential)',kind:'area',full:true,hide:function(d){return !d.source;},ph:'Type Confidential Text'},
    {k:'tags',label:'Hash Tags',kind:'text',req:true,full:true,hide:function(d){return !d.source;},ph:'Keywords from skill requirements, e.g. Php C++',note:function(){return 'Separate tags with spaces.';}}
  ],
  onChange:function(d){const c=cliByName(d.client);if(c&&d.contact&&!c.contacts.some(function(p){return p.name===d.contact;}))d.contact='';if(c&&!d.contact){const p=cliPrimary(c);if(p)d.contact=p.name;}
    if(c&&!d.industry)d.industry=c.industry;},
  check:function(d){
    if(!(parseFloat(d.lenN)>0))return ['Length of the Contract must be more than zero'];
    const mn=parseFloat(d.minExp),mx=parseFloat(d.maxExp);
    if(!(mn>=0)||!(mx>=0))return ['Experience must be a number of years'];
    if(mx<mn)return ['Maximum Experience is below Minimum Experience'];
    if(d.sourceUrl&&!/^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+/i.test(d.sourceUrl))return ['Source URL is not valid',d.sourceUrl];
    return null;
  },
  blank:function(){return {client:'',contact:'',salesType:'',svcGroup:'Staffing',source:'',sourceUrl:'',product:'',technology:'',market:'',currency:'INR',arr:'',impl:'',lenN:'12',lenUnit:'Month',
    team:'',industry:'',allowances:'',start:'',close:'',jobType:'',durN:'',durUnit:'Month',lang:'English',title:'',competitors:'',platform:'N/A',workType:'',priority:'Medium',category:'',minExp:'',maxExp:'',
    location:'',country:'India',desc:'',req:'',longDesc:'',notes:'',tags:''};},
  draftOf:function(r){const c=dealClient(r),o={client:c?c.company:''};Object.keys(this.blank()).forEach(function(k){if(k!=='client')o[k]=r[k]==null?'':String(r[k]);});return o;},
  make:function(d,self){
    const c=cliByName(d.client),o={clientId:c?c.id:null};
    Object.keys(FIN.deal.blank()).forEach(function(k){if(k!=='client')o[k]=d[k];});
    o.arr=parseFloat(d.arr)||0;o.impl=parseFloat(d.impl)||0;o.process=c?c.process:'OpenDhi Sales Process';
    if(!self){o.key=dealData.reduce(function(m,x){return Math.max(m,x.key);},0)+1;o.files=[];o.orderKey=null;o.crossTx='No';}
    return o;
  },
  addSub:'One requirement from a client, tracked from New Lead to Live. Pick the client and job source first; the rest of the form follows.'
});
/* The deal's Basic Details draws its own grid and note, so it is not wrapped twice. */
(function(){const c=FIN.deal,det=c.detail;c.detail=function(r){return '</div>'+det(r)+'<div class="lp-sb-detail-grid">';};})();
/* An order made from a deal links back to it. */
(function(){const c=FIN.ord,mk=c.make;c.make=function(d,self){const o=mk(d,self);const s=c.st;
  if(!self&&s.dealId){const dl=finRec('deal',s.dealId);if(dl){dl.orderKey=o.key;finSeedLogs('deal',dl);crmLog(dl,dl.status,'Order ORD-'+o.key+' created.');}s.dealId=null;}
  return o;};
  const cancel=finCancelAdd;window.finCancelAdd=function(p){if(p==='ord')FIN.ord.st.dealId=null;cancel(p);};})();
Object.assign(SB_STATUS_TONE,{'new-lead':'wait',qualified:'wait',demo:'wait',proposal:'wait','business-case':'wait','contract-negotiations':'wait',won:'ok',implementing:'ok',live:'ok',lost:'bad',backlog:'idle',
  prospect:'wait',contract:'ok'});
