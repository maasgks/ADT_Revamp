/* ══ LOGISTIC BUSINESS PARTNERS ═════════════════════════════════════════════
   Workforce → Logistic Partners. Rebuilt from the old OpenDhi "Logistic
   Business Partner" dropdown (Add Logistic BP, All Logistic BP):

   - One page. The dropdown's two children were a list and its Add form, so
     the form is the listing's + Add (a popup), and the sidebar shows one item.
   - "Search Bp By" + "Enter Value" is the one search box: it matches the
     BP key, source id, name, email and mobile at once.
   - Status is the tiles (Pending / Approved / Rejected / Inactive). The old
     list showed only "Approve" and "Pending"; Approve reads Approved here,
     and a partner can now be rejected or deactivated, each with a comment.
   - Added From (old "Select Added From") is the Source Type: a user of the
     client portal (User-cp), a business partner added here, or a vendor.
     A vendor-sourced partner links to the vendor on the Vendors page.
   - BP Type was stored per row on the old screen and its letters do not
     follow one rule across the old data, so it is kept as recorded. A partner
     added from + Add is "U" + its process type (UCBP / UGBP), as the newest
     admin-added rows were.

   Built from the standard listing + panel, with the Skills module's shared
   helpers (js/skills.js: skField, skInput, skStatTile, skSplitHTML,
   skLogFormHTML, skVal) and the vendor phone and email checks. */

const LBP_PROCESS=['CBP','GBP'];
const LBP_TYPES=['UCBP','UGBP','VCBP','VGBP','VDBP'];
const LBP_SOURCES=['User-cp','Business partner','Vendor'];
const LBP_TILES=['Pending','Approved','Rejected','Inactive'];
const LBP_MOVES={'Pending':['Approved','Rejected'],'Approved':['Inactive'],'Rejected':['Pending'],'Inactive':['Approved'],'Deleted':[]};
const LBP_LABELS={'Approved':'Approve','Rejected':'Reject','Inactive':'Mark Inactive','Pending':'Reopen for Review'};

function lbpSeed(id,key,source,srcId,name,email,dial,mobile,proc,type,at,by,status,loc){
  return {id:id,key:key,source:source,srcId:srcId||'',name:name||'',email:email,dial:dial||'India (+91)',mobile:mobile,
    process:proc||'',type:type,createdAt:at,createdBy:by,status:status,location:loc||''};
}
const logisticBpData=[
  lbpSeed(12,1879,'User-cp','46551','Rahul','rahul1@gmail.com','India (+91)','9098909890','CBP','UCBP','12 Aug 2026 | 11:20:00 AM','Tarak Swain','Approved','Hyderabad, Telangana'),
  lbpSeed(11,1878,'Business partner','','Maytest','maytest@yopmail.com','India (+91)','8950794803','GBP','UGBP','3 Jun 2025 | 10:05:00 AM','Pardeep Verma','Pending','Gurugram, Haryana'),
  lbpSeed(10,1877,'User-cp','46346','Richard Roy','Richard@yopmail.com','India (+91)','0000000011','CBP','UCBP','14 Feb 2025 | 04:30:00 PM','Pramod Panjiray','Approved','Kolkata, West Bengal'),
  lbpSeed(9,1876,'Business partner','','Test','Test@yopmail.com','India (+91)','8585594548','GBP','VGBP','28 Nov 2024 | 12:00:00 PM','Pardeep4 Singh','Pending','Noida, Uttar Pradesh'),
  lbpSeed(8,1875,'Vendor','8691242','','sagar123@yopmaip.com','India (+91)','9966558899','','VDBP','26 Nov 2024 | 03:15:00 PM','Mohit Sood','Pending',''),
  lbpSeed(7,1874,'User-cp','46366','Pawan Waghmare','pawan111@yopmail.com','India (+91)','9865321245','CBP','UCBP','17 Oct 2024 | 11:00:00 AM','Pritam Rai','Approved','Pune, Maharashtra'),
  lbpSeed(6,1873,'User-cp','46365','Pawan Waghmare','pawan1@yopmail.com','India (+91)','7845124578','CBP','UCBP','17 Oct 2024 | 10:40:00 AM','Pardeep4 Singh','Approved','Pune, Maharashtra'),
  lbpSeed(5,1872,'Business partner','','Nikhil Sharma','ab@gmail.com','India (+91)','7807228878','','VDBP','29 Aug 2023 | 05:10:00 PM','Own','Pending','Shimla, Himachal Pradesh'),
  lbpSeed(4,1871,'User-cp','46324','Pawan Waghmare','pawan123321@yopmail.com','India (+91)','3216549754','CBP','VCBP','7 Aug 2023 | 02:20:00 PM','Pritam Rai','Approved','Nagpur, Maharashtra'),
  lbpSeed(3,1870,'User-cp','46324','Pawan Waghmare','pawan123321@yopmail.com','India (+91)','3216549754','CBP','UCBP','7 Aug 2023 | 02:10:00 PM','Pritam Rai','Approved','Nagpur, Maharashtra'),
  lbpSeed(2,1869,'Vendor','8691540','Puneeth Daniii','puneeth.d@example.com','India (+91)','9912345678','GBP','VGBP','2 Aug 2023 | 10:00:00 AM','Tarak Swain','Rejected','Hyderabad, Telangana'),
  lbpSeed(1,1868,'Business partner','','Swift Haulage','ops@swifthaulage.in','UAE (+971)','501112233','GBP','UGBP','12 Jul 2023 | 09:30:00 AM','Tarak Swain','Inactive','Dubai, UAE')
];

let lbpQ='',lbpProcF='',lbpTypeF='',lbpSrcF='',lbpStatusF='';
let lbpSel=null,lbpTab='basic-details',lbpEditing=false,lbpDraft=null,lbpOrig='',lbpModal=false,lbpNext=13;

function lbpRec(id){return logisticBpData.find(function(x){return x.id===id;})||null;}
function lbpLive(){return logisticBpData.filter(function(x){return x.status!=='Deleted';});}
function lbpKey(r){return 'BP-'+r.key;}
function lbpName(r){return r.name||r.email.split('@')[0];}
function lbpVendor(r){
  if(r.source!=='Vendor'||typeof vendorsData==='undefined')return null;
  return vendorsData.find(function(v){return String(v.key)===String(r.srcId)&&v.status!=='Deleted';})||null;
}
const LBP_ICO={
  truck:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
  mail:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 7L2 7"/></svg>',
  phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
  pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>'
};

/* ── Filters ───────────────────────────────────────────────────────────── */
function lbpRows(){
  return lbpLive().filter(function(r){
    if(lbpStatusF&&r.status!==lbpStatusF)return false;
    if(lbpProcF&&r.process!==lbpProcF)return false;
    if(lbpTypeF&&r.type!==lbpTypeF)return false;
    if(lbpSrcF&&r.source!==lbpSrcF)return false;
    if(lbpQ){
      const n=lbpQ.toLowerCase(),d=n.replace(/\D/g,'');
      const hay=[r.name,r.email,String(r.key),lbpKey(r),r.srcId,r.location].join(' ').toLowerCase();
      if(hay.indexOf(n)<0&&!(d.length>=3&&r.mobile.indexOf(d)>=0))return false;
    }
    return true;
  });
}
function applyLbpFilters(){
  lbpProcF=getCSValue('lbp-f-proc');lbpTypeF=getCSValue('lbp-f-type');lbpSrcF=getCSValue('lbp-f-src');
  lbpQ=lpSearchValue('lbp-f-q');lbpSel=null;renderADTPage();
}
function resetLbpFilters(){lbpQ='';lbpProcF='';lbpTypeF='';lbpSrcF='';lbpStatusF='';lbpSel=null;renderADTPage();}
function lbpToggleStat(v){lbpStatusF=lbpStatusF===v?'':v;lbpSel=null;renderADTPage();}

/* ── Panel ─────────────────────────────────────────────────────────────── */
function lbpDropEdit(){lbpEditing=false;lbpDraft=null;}
function openLbpSidebar(id,tab){
  if(lbpSel!=null&&lbpSel!==id&&sbLeaveGuard('lbp',function(){openLbpSidebar(id,tab);}))return;
  if(lbpSel!==id)lbpDropEdit();
  lbpTab=tab||sbKeepTab(lbpSel,lbpTab);lbpSel=id;
  const sb=document.getElementById('lbp-split-sb');if(sb)sb.classList.add('open');
  isbTab('lbp',lbpRender);
  document.querySelectorAll('.lbp-row').forEach(function(r){r.classList.toggle('lp-row-selected',r.id==='lbp-row-'+id);});
}
function closeLbpSidebar(){
  if(sbLeaveGuard('lbp',closeLbpSidebar))return;
  lbpDropEdit();lbpSel=null;
  const sb=document.getElementById('lbp-split-sb');if(sb)sb.classList.remove('open');
  document.querySelectorAll('.lbp-row').forEach(function(r){r.classList.remove('lp-row-selected');});
}
function navLbpTab(t){
  if(lbpEditing&&!sbHasDraft('lbp'))lbpDropEdit();
  lbpTab=t;isbTab('lbp',lbpRender);
}
function lbpSeedLogs(r){
  if(r.logs&&r.logs.length)return r.logs;
  const p=String(r.createdAt).split(' | ');
  const fx=[{date:p[0],time:p[1]||'09:00:00 AM',user:r.createdBy,status:'Pending',action:'Business partner added from '+r.source+', waiting for approval.'}];
  if(r.status!=='Pending')fx.unshift({date:p[0],time:'06:00:00 PM',user:'Shaun Test1',status:r.status,
    action:{Approved:'Details checked, approved.',Rejected:'Could not verify the business details.',Inactive:'Approved earlier; no longer working with us.'}[r.status]||r.status});
  if(r.status==='Inactive')fx.splice(1,0,{date:p[0],time:'05:00:00 PM',user:'Shaun Test1',status:'Approved',action:'Details checked, approved.'});
  return seedLogs(r,fx);
}
function lbpWorkflow(r){
  const done=wfDoneFromLogs(lbpSeedLogs(r),function(st){return {Pending:'Partner Added',Approved:'Partner Approved',Rejected:'Partner Rejected',Inactive:'Partner Inactive'}[st]||st;});
  const LEFT={'Pending':[{title:'Approve or Reject',owner:'Logistics Admin'}],'Rejected':[{title:'Reopen for Review',owner:'Logistics Admin'}]};
  return wfPlan(done,LEFT[r.status]||[]);
}
function lbpGoVendor(id){
  if(typeof openVnSidebar!=='function')return;
  navigatePage('vendors');setTimeout(function(){openVnSidebar(id);},0);
}
function lbpRender(){
  const r=lbpRec(lbpSel);if(!r)return '';
  const tabs=[{id:'basic-details',label:'Basic Details'},{id:'logs',label:'Logs'},{id:'history',label:'History'},{id:'workflow',label:'Workflow'}];
  const tabBar=axTabBar('lbp',tabs,lbpTab,'navLbpTab','closeLbpSidebar');
  const v=lbpVendor(r);
  const hero=function(editing,edit){return sbHero({icon:LBP_ICO.truck,name:sbEsc(lbpName(r)),
    meta:[lbpKey(r),r.type,r.process||null],status:axBadge(statusTone(r.status),r.status),editing:editing,onEdit:edit});};
  let body='';
  if(lbpTab==='basic-details'&&lbpEditing){
    body=hero(true)+axInlineFormHTML(lbpFieldsHTML(),'lbpCancelEdit()','lbpSaveEdit()');
  }else if(lbpTab==='basic-details'){
    body=hero(false,'lbpStartEdit()')+'<div class="lp-sb-detail-grid">'
      +axField(AX_ICO.fUser,'Full Name',sbEsc(r.name))
      +axField(AX_ICO.fHash,'BP Key',String(r.key))
      +axField(LBP_ICO.mail,'Email','<a class="rb-link" href="mailto:'+attrSafe(r.email)+'">'+sbEsc(r.email)+'</a>')
      +axField(LBP_ICO.phone,'Mobile',sbEsc(vnPhone(r.dial,r.mobile)))
      +axField(LBP_ICO.pin,'Location',sbEsc(r.location))
      +axField(SK_ICO.layers,'Process Type',sbEsc(r.process))
      +axField(EC_ICO.tag,'BP Type',sbEsc(r.type))
      +axField(LBP_ICO.link,'Source Type',sbEsc(r.source))
      +axField(AX_ICO.fHash,'Source ID',r.srcId?(v?'<a class="rb-link" onclick="lbpGoVendor('+v.id+')">'+sbEsc(r.srcId)+' · '+sbEsc(vnName(v))+'</a>':sbEsc(r.srcId)):'')
      +axField(AX_ICO.fUser,'Created By',sbEsc(r.createdBy))
      +axField(AX_ICO.fCal,'Created At',String(r.createdAt).replace(' | ',', '))
      +'</div>';
  }else if(lbpTab==='logs'){
    body=lpLogsView(lbpSeedLogs(r),skLogFormHTML('lbp',r,LBP_MOVES[r.status]||[],
      r.status==='Pending'?'Approve this business partner once the details are checked, or reject it, and say why.':'Change this business partner\'s status and say why.',
      'lbpSaveLog('+r.id+')','navLbpTab'),{labels:LBP_LABELS});
  }else if(lbpTab==='history'){
    body=sbHistoryHTML(r);
  }else{
    body=wfTimelineHTML(lbpWorkflow(r));
  }
  return tabBar+'<div class="lp-isb-body">'+body+'</div>';
}
function lbpSaveLog(id){
  const r=lbpRec(id);if(!r)return;
  lbpSeedLogs(r);
  if(!lpCommitLog(r,'lbp-log-status-sel','lbp-log-comment-inp',r.logs))return;
  renderADTPage();
  showToast('Log added','success',lbpKey(r)+' is now '+r.status+'.');
}

/* ── The form: + Add and the panel's Edit share it ─────────────────────── */
function lbpStartEdit(){
  const r=lbpRec(lbpSel);if(!r)return;
  lbpEditing=true;
  lbpDraft={name:r.name,email:r.email,dial:r.dial,mobile:r.mobile,location:r.location,process:r.process};
  lbpOrig=JSON.stringify(lbpDraft);
  renderADTPage();
}
function lbpCancelEdit(){lbpDropEdit();renderADTPage();}
function lbpSync(){
  const d=lbpDraft;if(!d)return;
  [['name','lbp-e-name'],['email','lbp-e-email'],['mobile','lbp-e-mobile'],['location','lbp-e-loc']].forEach(function(p){const v=skVal(p[1]);if(v!=null)d[p[0]]=v;});
  [['dial','lbp-e-dial'],['process','lbp-e-proc']].forEach(function(p){if(document.getElementById('csw-'+p[1]))d[p[0]]=getCSValue(p[1]);});
}
function lbpFieldsHTML(){
  const d=lbpDraft;
  return skField('Name',skInput('lbp-e-name',d.name,'Name'),true)
    +skField('Email',skInput('lbp-e-email',d.email,'Email','email'),true)
    +skField('Mobile','<div class="pay-group lbp-phone">'+apCS('lbp-e-dial',VN_DIALS,d.dial,'Code')+skInput('lbp-e-mobile',d.mobile,'Mobile','tel')+'</div>',true)
    +skField('Location',skInput('lbp-e-loc',d.location,'Enter Your Address'),true)
    +skField('Process Type',apCS('lbp-e-proc',LBP_PROCESS,d.process,'Select Type'),true);
}
function lbpCheck(d,selfId){
  const need=[['name','Name'],['email','Email'],['dial','Mobile code'],['mobile','Mobile'],['location','Location'],['process','Process Type']];
  for(let i=0;i<need.length;i++)if(!String(d[need[i][0]]||'').trim()){showToast(need[i][1]+' is required','error');return false;}
  if(!VN_EMAIL_RE.test(d.email)){showToast('Email is not valid','error',d.email);return false;}
  if(!vnDigitsOK(d.mobile)){showToast('Mobile is not valid','error','7 to 15 digits.');return false;}
  const em=d.email.toLowerCase();
  const twin=lbpLive().find(function(x){return x.id!==selfId&&x.email.toLowerCase()===em&&x.status!=='Rejected';});
  if(twin){showToast('Email already belongs to a business partner','error',lbpKey(twin)+' · '+lbpName(twin));return false;}
  return true;
}
function lbpSaveEdit(){
  const r=lbpRec(lbpSel);if(!r||!lbpDraft)return;
  lbpSync();const d=lbpDraft;
  if(!lbpCheck(d,r.id))return;
  Object.assign(r,{name:d.name,email:d.email,dial:d.dial,mobile:d.mobile.replace(/\D/g,''),location:d.location,process:d.process});
  lbpDropEdit();renderADTPage();
  showToast('Business partner updated','success',lbpKey(r)+' saved.');
}
function startAddLbp(){
  if(page!=='logistic-bp')navigatePage('logistic-bp');
  lbpDropEdit();
  lbpDraft={name:'',email:'',dial:'India (+91)',mobile:'',location:'',process:lbpProcF||''};
  lbpModal=true;renderADTPage();
}
function lbpCancelAdd(){lbpModal=false;lbpDraft=null;renderADTPage();}
function lbpModalHTML(){
  return '<div class="ct-modal-overlay">'
    +'<div class="ct-modal ct-modal--form ax-modal" onclick="event.stopPropagation()">'
    +'<div class="ct-modal-hdr"><span class="ct-modal-title">Add Business Partner</span>'
      +'<button class="ct-modal-close" onclick="lbpCancelAdd()">'+AX_ICO.x+'</button></div>'
    +'<p class="ct-modal-sub">The partner is added as Pending and approved from its Logs. Fields marked <span class="req">*</span> are required.</p>'
    +'<div class="ep-form-grid">'+lbpFieldsHTML()+'</div>'
    +'<div class="ct-modal-foot"><div class="ct-modal-btns">'
      +'<button class="ep-cancel-btn" onclick="lbpCancelAdd()">Cancel</button>'
      +'<button class="ep-save-btn" onclick="lbpSubmitAdd()">Add Business Partner</button>'
    +'</div></div></div></div>';
}
function lbpSubmitAdd(){
  lbpSync();const d=lbpDraft;
  if(!lbpCheck(d,null))return;
  const st=stampNow(),key=logisticBpData.reduce(function(m,x){return Math.max(m,x.key);},0)+1;
  const r=lbpSeed(lbpNext++,key,'Business partner','',d.name,d.email,d.dial,d.mobile.replace(/\D/g,''),d.process,'U'+d.process,axStamp(),CURRENT_USER,'Pending',d.location);
  r.logs=[{date:st.date,time:st.time,user:CURRENT_USER,status:'Pending',action:'Business partner added, waiting for approval.'}];
  logisticBpData.unshift(r);
  lpLanded('logistic-bp',r.id);
  lbpModal=false;lbpDraft=null;lbpStatusF='';
  renderADTPage();
  showToast('Business partner added','success',lbpKey(r)+' · '+r.name+' is Pending approval.');
}

/* ── Listing ───────────────────────────────────────────────────────────── */
function lbpRowHTML(r,i){
  const v=lbpVendor(r);
  return '<tr class="lbp-row'+(lbpSel===r.id?' lp-row-selected':'')+'" id="lbp-row-'+r.id+'" style="cursor:pointer" onclick="openLbpSidebar('+r.id+')">'
    +'<td class="lp-c-n">'+(i+1)+'</td>'
    +'<td><div class="lp-c-main ax-c-link ax-c-trunc" title="'+attrSafe(lbpName(r))+'">'+sbEsc(r.name||'—')+'</div><div class="lp-c-sub">'+lbpKey(r)+'</div></td>'
    +'<td><div class="lp-c-plain ax-c-trunc lbp-mail" title="'+attrSafe(r.email)+'">'+sbEsc(r.email)+'</div><div class="lp-c-sub">'+sbEsc(vnPhone(r.dial,r.mobile))+'</div></td>'
    +'<td><div class="lp-c-plain">'+sbEsc(r.source)+'</div><div class="lp-c-sub">'+(r.srcId?(v?'<a class="rb-link" onclick="event.stopPropagation();lbpGoVendor('+v.id+')">'+sbEsc(r.srcId)+'</a>':sbEsc(r.srcId)):'—')+'</div></td>'
    +'<td><div class="lp-c-plain'+(r.process?'':' is-none')+'">'+(r.process||'—')+'</div></td>'
    +'<td><div class="lp-c-plain">'+r.type+'</div></td>'
    +'<td><div class="lp-c-plain">'+String(r.createdAt).split(' | ')[0]+'</div><div class="lp-c-sub">'+sbEsc(r.createdBy)+'</div></td>'
    +'<td>'+axBadge(statusTone(r.status),r.status)+'</td>'
    +'<td onclick="event.stopPropagation()">'+rowLogCell('logistic-bp',r.id)+'</td>'
    +'</tr>';
}
function buildLogisticBpHTML(){
  const live=lbpLive(),shown=lbpRows();
  if(lbpSel&&!shown.some(function(r){return r.id===lbpSel;}))lbpSel=null;
  const pgn=listPage('logistic-bp',[lbpQ,lbpProcF,lbpTypeF,lbpSrcF,lbpStatusF].join('|'),shown.map(lbpRowHTML),
    '<tr><td colspan="9" style="padding:24px;text-align:center;color:var(--gray)">No business partners match this filter.</td></tr>');
  return '<div class="lp-page">'
    +dashboardBackHTML()
    +'<div class="exp-top ec-top sk-top lbp-top" style="display:flex;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:4px">'
    +'<div class="lp-filter-bar" style="flex:1;min-width:0;padding:0">'
    +'<div class="lp-filter-bar-label">Select Filter</div>'
    +'<div class="lp-filter-bar-row">'
    +lpSearchField('lbp-f-q',lbpQ,'Search name, email, mobile, BP key','applyLbpFilters()')
    +apCS('lbp-f-proc',LBP_PROCESS,lbpProcF,'All Process Types')
    +apCS('lbp-f-type',LBP_TYPES,lbpTypeF,'All BP Types')
    +apCS('lbp-f-src',LBP_SOURCES,lbpSrcF,'Added From')
    +clearFiltersBtn([lbpQ,lbpProcF,lbpTypeF,lbpSrcF,lbpStatusF],'resetLbpFilters()')
    +'<button class="lp-pill-search" onclick="applyLbpFilters()">Search</button>'
    +'</div></div>'
    +'<div class="listing-stats">'+LBP_TILES.map(function(st){
      return skStatTile(lbpStatusF===st,st,live.filter(function(r){return r.status===st;}).length,'lbpToggleStat(\''+st+'\')');
    }).join('')+'</div></div>'
    +'<div class="lp-split-wrap ax-split-wrap" style="margin-top:14px" id="lbp-split-wrap"><div class="lp-split-main"><div class="lp-table-card" style="border:none;border-radius:0;box-shadow:none">'
    +'<table class="lp-table ax-table ec-table sk-table"><thead><tr><th>S. No</th><th>Full Name</th><th>Email / Mobile</th><th>Source</th><th>Process Type</th>'
      +'<th>BP Type</th><th>Created</th><th>Status</th><th>Action</th></tr></thead>'
    +'<tbody>'+pgn.rows+'</tbody></table>'
    +pgn.pager
    +'</div></div>'
    +skSplitHTML('lbp',!!lbpSel,lbpSel?sbRender(lbpRender,'lbp'):'')
    +'</div></div>'
    +(lbpModal?lbpModalHTML():'');
}

/* ── Wiring ────────────────────────────────────────────────────────────── */
Object.assign(supportPageMeta,{'logistic-bp':{title:'Logistic Business Partners',context:'Logistic Business Partners',filters:[],columns:[],rows:[]}});
if(typeof LP_ROW_PREFIX!=='undefined')LP_ROW_PREFIX['logistic-bp']='lbp';
sbDraftReg('lbp',{dirty:function(){if(!lbpEditing||lbpModal)return false;lbpSync();return JSON.stringify(lbpDraft)!==lbpOrig;},drop:lbpDropEdit});
