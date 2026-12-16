/* ══ PERSON DETAILS: ONE FIELD LIST, TWO PLACES ══════════════════════════
   My Profile (Basic Details, Bank Details, Assigned Assets) and Basic Details
   in the Employees panels (Direct + Global) show the same facts about a
   person. The fields are listed once, here, so the two cannot drift apart:
   add a field to a section below and it appears in both, to read and to edit.

   Field: {k, label, type, opts, req, ico, full}. Types are those of the panel
   edit form (sbEditCtl, js/core.js). `req` is enforced on My Profile, where
   the person completes their own details; HR can save a panel part-filled. */
const EP_I=function(p){return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';};
const EP_ICO={
  user:EP_I('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
  users:EP_I('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
  mail:EP_I('<rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22,6 12,13 2,6"/>'),
  phone:EP_I('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>'),
  cal:EP_I('<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>'),
  id:EP_I('<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5 16a3 3 0 0 1 6 0"/><line x1="14" y1="10" x2="19" y2="10"/><line x1="14" y1="14" x2="19" y2="14"/>'),
  globe:EP_I('<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'),
  pin:EP_I('<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>'),
  link:EP_I('<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>'),
  bag:EP_I('<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>'),
  org:EP_I('<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/>'),
  shield:EP_I('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'),
  heart:EP_I('<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>'),
  doc:EP_I('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>'),
  bank:EP_I('<path d="M3 10 12 4l9 6"/><line x1="4" y1="21" x2="20" y2="21"/><line x1="6" y1="10" x2="6" y2="18"/><line x1="12" y1="10" x2="12" y2="18"/><line x1="18" y1="10" x2="18" y2="18"/>'),
  hash:EP_I('<line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>'),
  coin:EP_I('<circle cx="12" cy="12" r="9"/><path d="M9 8h6M9 11h6M9 8c5 0 5 6 0 6l4 3"/>'),
  plus:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>'
};
const EP_RELATIONS=['Father','Mother','Spouse','Brother','Sister','Son','Daughter','Friend','Other'];
const EP_PERSONAL=[
  {k:'firstName',   label:'First Name',      req:1, ico:'user'},
  {k:'lastName',    label:'Last Name',       req:1, ico:'user'},
  {k:'email',       label:'Email',           req:1, ico:'mail',  type:'email'},
  {k:'altEmail',    label:'Alternate Email', req:1, ico:'mail',  type:'email'},
  {k:'contact',     label:'Mobile',          req:1, ico:'phone', type:'tel'},
  {k:'altContact',  label:'Alternate Mobile',req:1, ico:'phone', type:'tel'},
  {k:'dob',         label:'Date of Birth',   req:1, ico:'cal',   type:'date'},
  {k:'gender',      label:'Gender',                 ico:'user',  type:'select', opts:['Male','Female','Other','Prefer not to say']},
  {k:'nationality', label:'Nationality',            ico:'globe'},
  {k:'birthPlace',  label:'Place of Birth',         ico:'pin'},
  {k:'linkedin',    label:'LinkedIn Link',   req:1, ico:'link',  type:'url'},
  {k:'aadhaar',     label:'Aadhaar Card ID', req:1, ico:'id'},
  {k:'pan',         label:'PAN Number',      req:1, ico:'id'},
  {k:'uan',         label:'UAN Number',             ico:'id'},
  {k:'esic',        label:'ESIC Number',            ico:'id'}
];
const EP_CONTACT=[
  {k:'permAddress', label:'Permanent Address', req:1, ico:'pin', type:'textarea'},
  {k:'tempAddress', label:'Temporary Address', req:1, ico:'pin', type:'textarea'},
  {k:'location',    label:'Location',                 ico:'pin'},
  {k:'zip',         label:'Zip Code',                 ico:'hash'}
];
function epEmergency(p){return [
  {k:p+'Name',       label:'Name of Contact Person', req:1, ico:'user'},
  {k:p+'Relation',   label:'Relationship',           req:1, ico:'users', type:'select', opts:EP_RELATIONS},
  {k:p+'Address',    label:'Address',                req:1, ico:'pin'},
  {k:p+'Contact',    label:'Contact No.',            req:1, ico:'phone', type:'tel'},
  {k:p+'AltContact', label:'Alternate Mobile',              ico:'phone', type:'tel'}
];}
const EP_EMERGENCY=epEmergency('ec'),EP_EMERGENCY2=epEmergency('ec2');
const EP_FAMILY=[
  {k:'fatherName', label:'Father’s Name', req:1, ico:'user'},
  {k:'fatherDob',  label:'Father’s DOB',         ico:'cal', type:'date'},
  {k:'motherName', label:'Mother’s Name', req:1, ico:'user'},
  {k:'motherDob',  label:'Mother’s DOB',         ico:'cal', type:'date'},
  {k:'marital',    label:'Marital Status',req:1, ico:'heart', type:'select', opts:['Single','Married','Divorced','Widowed']}
];
/* HR's own fields: only the Employees panels edit these. */
function epWork(kind){
  const de=kind==='de';
  return [
    {k:'empId',   label:'Employee ID', ico:'id', readonly:true, hint:'System generated'},
    {k:'jobTitle',label:'Job Title',   ico:'bag'},
    {k:'dept',    label:'Department',  ico:'org', type:'select', opts:de?['Engineering','HR','Product']:['Engineering','Finance','HR','Operations']},
    {k:'joinDate',label:'Joining Date',ico:'cal', type:'date'},
    de?{k:'branch',label:'Branch',ico:'pin',type:'select',opts:['Punjab','Hyderabad','Mumbai','Delhi']}
      :{k:'country',label:'Country',ico:'globe',type:'select',opts:['Germany','France','Italy','United Kingdom']}
  ].concat(de?[]:[{k:'workerType',label:'Worker Type',ico:'bag',type:'select',opts:['EOR','Contractor']}])
   .concat([{k:'desc',label:'Description',ico:'doc'}]);
}
const EP_HAS2=function(r){return EP_EMERGENCY2.some(function(f){return epHas(r[f.k]);});};
function epHas(v){return v!=null&&v!==''&&v!=='--';}

/* ── The records ───────────────────────────────────────────────────────────
   Sample details for a few people; everyone else starts blank ("—"). */
const EP_SEED={
  de1:{altEmail:'antar.personal@example.com',altContact:'+91 9000000001',dob:'12 Aug 1994',gender:'Male',nationality:'India',birthPlace:'Amritsar',
    linkedin:'https://www.linkedin.com/in/testemp-antar',aadhaar:'0000 1111 2222',pan:'ABCDE1234F',uan:'100200300400',esic:'',
    permAddress:'14 Mall Road, Amritsar, Punjab',tempAddress:'14 Mall Road, Amritsar, Punjab',location:'Punjab',zip:'143001',
    ecName:'Harpreet Antar',ecRelation:'Father',ecAddress:'14 Mall Road, Amritsar, Punjab',ecContact:'+91 9000000002',ecAltContact:'',
    fatherName:'Harpreet Antar',fatherDob:'03 Apr 1964',motherName:'Simran Antar',motherDob:'',marital:'Single'},
  de2:{altEmail:'pallavi.personal@example.com',altContact:'+91 9000000003',dob:'09 Nov 1991',gender:'Female',nationality:'India',birthPlace:'Pune',
    linkedin:'https://www.linkedin.com/in/pallavi-parate',aadhaar:'0000 3333 4444',pan:'FGHIJ5678K',uan:'100200300401',esic:'',
    permAddress:'7 FC Road, Pune, Maharashtra',tempAddress:'Plot 22, Madhapur, Hyderabad',location:'Hyderabad',zip:'500081',
    ecName:'Nitin Parate',ecRelation:'Spouse',ecAddress:'Plot 22, Madhapur, Hyderabad',ecContact:'+91 9000000004',ecAltContact:'',
    fatherName:'Vijay Parate',fatherDob:'',motherName:'Sunita Parate',motherDob:'',marital:'Married'}
};
/* The signed-in admin. The profile shows this person until an employee opens
   their own from the dashboard (empProfPerson, js/employee-lifecycle.js). */
const epAdmin={name:'Meera Iyer',empId:'EMP-00211',role:'Admin',jobTitle:'HR Manager',dept:'Human Resources',entity:'Dhi Hyperlocal',joinDate:'01 Jan 2024',
  reportsTo:'Rahul Mehta',firstName:'Meera',lastName:'Iyer',email:'meera@testemp.com',altEmail:'meera.personal@example.com',
  contact:'+91 98765 43210',altContact:'+91 98765 43211',dob:'15 Mar 1990',gender:'Female',nationality:'India',birthPlace:'Chennai',
  linkedin:'https://www.linkedin.com/in/meera-iyer',aadhaar:'0000 5555 6666',pan:'LMNOP9012Q',uan:'100200300402',esic:'',
  permAddress:'18 Besant Nagar, Chennai, Tamil Nadu',tempAddress:'Flat 402, Hitech City, Hyderabad',location:'Hyderabad',zip:'500081',
  ecName:'Arvind Iyer',ecRelation:'Spouse',ecAddress:'Flat 402, Hitech City, Hyderabad',ecContact:'+91 98765 43212',ecAltContact:'',
  fatherName:'Ramesh Iyer',fatherDob:'22 Jun 1961',motherName:'Lakshmi Iyer',motherDob:'',marital:'Married'};
/* A record holds one `name`; the form asks for it in two parts. */
function epFill(emp){
  const joined=[emp.firstName,emp.lastName].filter(epHas).join(' ');
  if(joined!==String(emp.name||"").trim().replace(/\s+/g,' ')){
    const w=String(emp.name||'').trim().split(/\s+/);
    emp.firstName=w.shift()||'';emp.lastName=w.join(' ');
    const seed=EP_SEED[empKindOf(emp)+emp.id]||{};
    Object.keys(seed).forEach(function(k){if(emp[k]===undefined)emp[k]=seed[k];});
  }
  return emp;
}
/* Assets and IT access are held by name (empAssets, empItAccess), so a new
   name is carried to them or the person would appear to hold nothing. */
function epSyncName(emp){
  const n=[emp.firstName,emp.lastName].filter(epHas).join(' '),old=emp.name;
  if(!n||n===old)return;
  emp.name=n;
  assetsData.concat(itAccessData).forEach(function(r){if(r.assignedTo===old)r.assignedTo=n;});
}
function epVal(f,rec){
  const v=rec[f.k];
  if(!epHas(v))return '<span class="ep-none">—</span>';
  if(f.k==='linkedin'&&/^https?:\/\//i.test(v))return '<a class="ep-link" href="'+sbEsc(v)+'" target="_blank" rel="noopener noreferrer">'+sbEsc(v.replace(/^https?:\/\/(www\.)?/i,''))+'</a>';
  return sbEsc(v);
}

/* ── Employees panels: Basic Details ───────────────────────────────────── */
function epPanelSections(kind,emp,edit){
  const out=[['Personal Information',EP_PERSONAL],['Work Details',epWork(kind)],['Contact Details',EP_CONTACT],['Emergency Contact',EP_EMERGENCY]];
  if(edit||EP_HAS2(emp))out.push(['Second Emergency Contact'+(edit?' (optional)':''),EP_EMERGENCY2]);
  out.push(['Family Details',EP_FAMILY]);
  return out;
}
function epPanelHTML(kind,emp){
  epFill(emp);
  return epPanelSections(kind,emp).map(function(s){
    return '<div class="lp-sb-section-title ep-sb-sec">'+s[0]+'</div><div class="lp-sb-detail-grid">'+s[1].map(function(f){
      return '<div class="lp-sb-field-card"><div class="lp-sb-field-icon">'+EP_ICO[f.ico]+'</div><div class="lp-sb-field-content">'
        +'<div class="lp-sb-field-label">'+f.label+'</div><div class="lp-sb-field-value ep-sb-val"><span>'+epVal(f,emp)+'</span></div></div></div>';
    }).join('')+'</div>';
  }).join('');
}
/* The same sections as one flat list for buildSbEditForm / applySbEdit. The
   red star is left to the one thing a record cannot do without: a name. */
function epPanelFields(kind,emp){
  epFill(emp);
  let out=[];
  epPanelSections(kind,emp,true).forEach(function(s){
    out.push({section:s[0]});
    out=out.concat(s[1].map(function(f){return Object.assign({},f,{req:f.k==='firstName',type:f.type==='textarea'?'textarea':f.type});}));
  });
  return out;
}
function epPanelSave(kind,emp,prefix){
  const bad=epBadEmail([prefix+'-email',prefix+'-altEmail']);
  if(!sbVal(prefix+'-firstName')){showToast('First Name is required','error');return false;}
  if(bad){showToast('Enter a valid email address','error',bad);return false;}
  applySbEdit(prefix,epPanelFields(kind,emp),emp);
  epSyncName(emp);
  return true;
}
function epBadEmail(ids){
  for(let i=0;i<ids.length;i++){const v=sbVal(ids[i]);if(v&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))return sbEsc(v);}
  return '';
}

/* ── My Profile: Basic Details ─────────────────────────────────────────── */
let epEdit=null;      // the draft while Edit Profile is open: {rec, two}
let epBankAdd=false;  // the Add Bank Detail form is open
function epDrop(){epEdit=null;epBankAdd=false;}
function epPerson(){const p=empProfPerson();return p?epFill(p):epAdmin;}
function epField(ico,label,val){
  return '<div class="prof-field"><div class="prof-field-icon">'+ico+'</div><div class="prof-field-body"><div class="prof-field-label">'+label+'</div><div class="prof-field-val">'+val+'</div></div></div>';
}
function epCard(title,inner,right){
  return '<div class="ep-form-card"><div class="prof-section-hdr"><span class="policy-section-title">'+title+'</span>'+(right||'')+'</div>'+inner+'</div>';
}
function epViewCard(title,fields,rec,two){
  return epCard(title,'<div class="prof-field-grid'+(two?'':' prof-field-grid-3')+'">'+fields.map(function(f){return epField(EP_ICO[f.ico],f.label,epVal(f,rec));}).join('')+'</div>');
}
function epWorkCard(p,isEmp){
  const t=function(v){return epHas(v)?sbEsc(v):'<span class="ep-none">—</span>';};
  return epCard('Work Details','<div class="prof-field-grid prof-field-grid-3">'
    +epField(EP_ICO.bag,'Job Title',t(p.jobTitle))
    +epField(EP_ICO.org,'Department',t(p.dept))
    +epField(EP_ICO.cal,'Joining Date',t(p.joinDate))
    +epField(EP_ICO.id,'Employee ID',t(p.empId))
    +epField(EP_ICO.globe,'Entity',t(p.entity||'Dhi Hyperlocal'))
    +(isEmp?epField(EP_ICO.shield,'Employee Status',empLifeBadge(p.status)):epField(EP_ICO.users,'Reports To',t(p.reportsTo)))
    +'</div>');
}
function epBasicHTML(extra){
  const p=epPerson(),isEmp=p!==epAdmin;
  if(epEdit)return epEditHTML(p,isEmp);
  return '<div class="prof-stack">'
    +epViewCard('Personal Information',EP_PERSONAL,p)
    +epWorkCard(p,isEmp)
    +epViewCard('Contact Details',EP_CONTACT,p,true)
    +epViewCard('Emergency Contact',EP_EMERGENCY,p)
    +(EP_HAS2(p)?epViewCard('Second Emergency Contact',EP_EMERGENCY2,p):'')
    +epViewCard('Family Details',EP_FAMILY,p)
    +extra+'</div>';
}

/* Edit Profile: the same cards, as a form. Work Details stays to read - HR
   keeps it, from the Employees panel. */
function epFormGroup(prefix,f,rec){
  f=Object.assign({ph:'Enter '+f.label.toLowerCase().replace('linkedin','LinkedIn').replace(/^(aadhaar|pan|uan|esic|ifsc)/,function(a){return a==='aadhaar'?'Aadhaar':a.toUpperCase();})},f);
  return '<div class="ep-form-group"><label class="ep-form-label" for="'+prefix+'-'+f.k+'">'+f.label+(f.req?' <span class="req">*</span>':'')+'</label>'+sbEditCtl(prefix,f,rec)+'</div>';
}
function epFormCard(title,fields,rec,two){
  return epCard(title,'<div class="ep-form-grid'+(two?'':' prof-form-grid-3')+'">'+fields.map(function(f){return epFormGroup('epf',f,rec);}).join('')+'</div>');
}
function epEditHTML(p,isEmp){
  const d=epEdit.rec;
  return '<div class="prof-stack">'
    +epFormCard('Personal Information',EP_PERSONAL,d)
    +epWorkCard(p,isEmp)
    +epFormCard('Contact Details',EP_CONTACT,d,true)
    +epFormCard('Emergency Contact',EP_EMERGENCY,d)
      .replace(/<\/div>$/,'<label class="hd-check ep-second"><input type="checkbox"'+(epEdit.two?' checked':'')+' onchange="epToggleSecond(this.checked)"> Add a second emergency contact</label></div>')
    +(epEdit.two?epFormCard('Second Emergency Contact',EP_EMERGENCY2,d):'')
    +epFormCard('Family Details',EP_FAMILY,d)
    +'<div class="prof-form-foot"><button class="ep-cancel-btn" onclick="epCancelEdit()">Cancel</button><button class="ep-save-btn" onclick="epSaveEdit()">Save Changes</button></div></div>';
}
function epEditFields(){return EP_PERSONAL.concat(EP_CONTACT,EP_EMERGENCY,epEdit&&epEdit.two?EP_EMERGENCY2:[],EP_FAMILY);}
function epCollect(){if(epEdit&&document.getElementById('epf-firstName'))applySbEdit('epf',epEditFields(),epEdit.rec);}
function epStartEdit(){
  if(!epEdit){const p=epPerson();epEdit={rec:Object.assign({},p),two:EP_HAS2(p)};}
  profTab='basic-details';refreshProfileAll();
}
function epCancelEdit(){epEdit=null;refreshProfileAll();}
function epToggleSecond(on){epCollect();epEdit.two=on;const b=profTabBody();if(b)b.innerHTML=buildProfTabContent();}
function epSaveEdit(){
  epCollect();
  const miss=epEditFields().find(function(f){return f.req&&!epHas(epEdit.rec[f.k]);});
  if(miss){showToast(miss.label+' is required','error');return;}
  const bad=epBadEmail(['epf-email','epf-altEmail']);
  if(bad){showToast('Enter a valid email address','error',bad);return;}
  const p=epPerson();
  if(!epEdit.two)EP_EMERGENCY2.forEach(function(f){epEdit.rec[f.k]='';});
  epEditFields().concat(EP_EMERGENCY2).forEach(function(f){p[f.k]=epEdit.rec[f.k];});
  epSyncName(p);epEdit=null;
  refreshProfileAll();
  showToast('Profile updated','success','Your details have been saved.');
}
/* The hero changes too (name, Edit button), so the whole page repaints. */
function refreshProfileAll(){
  const el=document.getElementById('adt-content');
  if(el&&page==='my-profile'){el.innerHTML=buildMyProfileHTML();el.scrollTop=0;}
}

/* ── My Profile: Bank Details ──────────────────────────────────────────── */
const EP_BANK=[
  {k:'country',    label:'Country',         req:1, ico:'globe', type:'select', opts:['India','Germany','Netherlands','United Kingdom','United States','Indonesia']},
  {k:'bank',       label:'Pay Bank',        req:1, ico:'bank'},
  {k:'payName',    label:'Pay Name',        req:1, ico:'user'},
  {k:'account',    label:'Account Number',  req:1, ico:'hash'},
  {k:'ifsc',       label:'IFSC Code',              ico:'shield'},
  {k:'currency',   label:'Currency',        req:1, ico:'coin', type:'select', opts:['INR','EUR','GBP','USD','IDR']},
  {k:'phone',      label:'Phone No.',              ico:'phone', type:'tel'},
  {k:'attachment', label:'Attachment Name',        ico:'doc', type:'select', opts:['Cancelled Cheque','Bank Passbook','Bank Statement']}
];
epAdmin.banks=[{country:'India',bank:'ICICI Bank',payName:'Meera Iyer',account:'3456 7890 1234',ifsc:'ICIC0001234',currency:'INR',phone:'+91 98765 43210',attachment:'Cancelled Cheque',status:'Verified'}];
function epBankHTML(){
  const p=epPerson(),list=p.banks||(p.banks=[]);
  const form=epBankAdd?epCard('Add Bank Detail','<div class="ep-form-grid prof-form-grid-3">'+EP_BANK.map(function(f){return epFormGroup('epb',f,{});}).join('')+'</div>'
    +'<div class="cp-foot"><button class="ep-cancel-btn" onclick="epBankToggle(false)">Cancel</button><button class="ep-save-btn" onclick="epBankSave()">Add Bank Detail</button></div>'):'';
  const bar='<div class="att-bar prof-bar"><span class="att-count">'+list.length+' account'+(list.length===1?'':'s')+'</span>'
    +(epBankAdd?'':'<div class="att-bar-actions"><button class="att-link" onclick="epBankToggle(true)">'+EP_ICO.plus+'Add Bank Detail</button></div>')+'</div>';
  return '<div class="prof-stack">'+bar+form+(list.length?list.map(function(b){
      return epCard(sbEsc(b.bank),'<div class="prof-field-grid prof-field-grid-3">'+EP_BANK.map(function(f){return epField(EP_ICO[f.ico],f.label,epVal(f,b));}).join('')+'</div>',
        '<span class="lp-status-badge tone-'+(b.status==='Verified'?'ok':'wait')+'">'+b.status+'</span>');
    }).join(''):epBankAdd?'':'<div class="ep-form-card">'+lpEmpty('none',{thing:'bank accounts'})+'</div>')+'</div>';
}
function epBankToggle(on){epBankAdd=on;const b=profTabBody();if(b)b.innerHTML=buildProfTabContent();}
function epBankSave(){
  const r={status:'Pending Verification'};
  applySbEdit('epb',EP_BANK,r);
  const miss=EP_BANK.find(function(f){return f.req&&!epHas(r[f.k]);});
  if(miss){showToast(miss.label+' is required','error');return;}
  epPerson().banks.push(r);epBankToggle(false);
  showToast('Bank detail added','success',sbEsc(r.bank)+' is pending verification.');
}

/* ── My Profile: Assigned Assets ───────────────────────────────────────────
   Read live from Admin Access → Asset Allocation, so assigning or returning
   an asset there shows here with nothing to keep in step. */
function epAssetsHTML(){
  const list=empAssets(epPerson());
  if(!list.length)return epCard('Assigned Assets',lpEmpty('none',{thing:'assets assigned'}));
  const t=function(v){return epHas(v)?sbEsc(v):'<span class="ep-none">—</span>';};
  return epCard('Assigned Assets','<div class="att-bar"><span class="att-count">'+list.length+' asset'+(list.length===1?'':'s')+'</span></div>'
    +'<div class="att-table-wrap csag-table-wrap"><table class="att-table csag-table"><thead><tr><th>Sr. No</th><th>Asset</th><th>Category</th><th>Brand / Model</th><th>Serial Number</th><th>Assigned On</th><th>Condition</th><th>Status</th></tr></thead><tbody>'
    +list.map(function(a,i){
      return '<tr><td class="csag-td csag-num">'+(i+1)+'</td><td class="csag-td"><div class="lp-c-main">'+sbEsc(a.name)+'</div><div class="lp-c-sub">'+sbEsc(a.code)+'</div></td>'
        +'<td class="csag-td">'+t(a.category)+'</td><td class="csag-td">'+t([a.brand,a.model].filter(Boolean).join(' '))+'</td><td class="csag-td">'+t(a.serial)+'</td>'
        +'<td class="csag-td">'+t(cdLabel(a.assignedOn))+'</td><td class="csag-td">'+t(a.condition)+'</td><td class="csag-td">'+sbHeroBadge(a.status)+'</td></tr>';
    }).join('')+'</tbody></table></div>');
}
