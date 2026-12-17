/* ══ ANNOUNCEMENT CATEGORIES ═════════════════════════════════════════════════
   Governance → Announcements → Categories. What an announcement is filed
   under (General, Holiday, Payroll...). The Add Announcement form and the
   panel's Edit pick from the Active ones (anmCats, js/announcement-admin.js).

   ONE LEVEL. There are no sub categories: an announcement has one category,
   held by name, so renaming a category renames it on every announcement.

   Built from the same parts as Capping Limit (js/capping-limit.js): the
   standard listing, panel, Logs and + Add form. Delete is offered only when
   no announcement is filed under the category; the Logs form says so. */

/* ── Seed data ─────────────────────────────────────────────────────────── */
function acSeed(id,name,desc,status,by,at){
  return {id:id,key:id,name:name,desc:desc||'',status:status,createdBy:by,createdAt:at};
}
const anmCategoriesData=[
  acSeed(11,'Portal Update','Changes to ADT and the tools employees use.','Active','Priya Sharma','1 Oct 2026 | 09:20:00 AM'),
  acSeed(10,'Event','Offsites, celebrations and other company events.','Active','Priya Sharma','1 Oct 2026 | 09:19:00 AM'),
  acSeed(9,'Training','Courses and sessions employees are asked to attend.','Active','Priya Sharma','1 Oct 2026 | 09:18:00 AM'),
  acSeed(8,'Benefits','Insurance, health camps and other benefits.','Active','Priya Sharma','1 Oct 2026 | 09:17:00 AM'),
  acSeed(7,'Compliance','Mandatory trainings and declarations.','Active','Priya Sharma','1 Oct 2026 | 09:16:00 AM'),
  acSeed(6,'Policy','New and revised company policies.','Active','Priya Sharma','1 Oct 2026 | 09:15:00 AM'),
  acSeed(5,'Leave & Attendance','Leave rules, attendance and regularisation.','Active','Priya Sharma','1 Oct 2026 | 09:14:00 AM'),
  acSeed(4,'Payroll','Cut-offs, payslips and pay runs.','Active','Priya Sharma','1 Oct 2026 | 09:13:00 AM'),
  acSeed(3,'Holiday','Office closures and holidays.','Active','Priya Sharma','1 Oct 2026 | 09:12:00 AM'),
  acSeed(2,'HR Update','People news from HR.','Active','Priya Sharma','1 Oct 2026 | 09:11:00 AM'),
  acSeed(1,'General','Anything that does not fit elsewhere.','Active','Priya Sharma','1 Oct 2026 | 09:10:00 AM')
];
let acNext=12;
const AC_TILES=['Active','Inactive'];
const AC_MOVES={'Active':['Inactive','Deleted'],'Inactive':['Active','Deleted'],'Deleted':[]};
const AC_MOVE_LABELS={'Active':'Mark Active','Inactive':'Mark Inactive','Deleted':'Delete'};
const AC_ICO={
  tag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
  note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>'
};
/* The tag / list / note icons other listings borrow for their panels (Skills,
   Vendors, Finance, CRM, Setup...). Kept under the name they were first
   shared as, from the old Events categories file. */
const EC_ICO={tag:AC_ICO.tag,
  tags:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
  note:AC_ICO.note};

/* ── State ─────────────────────────────────────────────────────────────── */
let acSelectedId=null,acTab='basic-details',acQ='',acStatusF='';
let acEditing=false,acDraft=null,acDraftOrig='',acModalOpen=false;

/* ── Derived values ────────────────────────────────────────────────────── */
function acRec(id){return anmCategoriesData.find(function(x){return x.id===id;})||null;}
function acKey(r){return 'CAT-'+String(r.key).padStart(3,'0');}
function acLive(){return anmCategoriesData.filter(function(r){return r.status!=='Deleted';});}
function acByName(name){return acLive().find(function(x){return x.name===name;})||null;}
function acPlural(n,one,many){return n+' '+(n===1?one:many);}
/* The announcements filed under a category. */
function acAnns(r){return typeof annData==='undefined'?[]:annData.filter(function(a){return a.category===r.name;});}
/* Delete waits until nothing is filed here. */
function acMoves(r){return (AC_MOVES[r.status]||[]).filter(function(m){return m!=='Deleted'||!acAnns(r).length;});}
/* Options for a form: what is active, plus what the record already has. */
function acOptions(cur){
  return acLive().filter(function(c){return c.status==='Active'||c.name===cur;}).map(function(c){return c.name;}).reverse();
}

/* ── Filters ───────────────────────────────────────────────────────────── */
function acRows(){
  const n=String(acQ||'').trim().toLowerCase();
  return acLive().filter(function(r){
    if(acStatusF&&r.status!==acStatusF)return false;
    return !n||lpSearchMatch(n,r)||acKey(r).toLowerCase().indexOf(n)>=0;
  });
}
function acToggleStat(v){acStatusF=acStatusF===v?'':v;acSelectedId=null;renderADTPage();}
function applyAcFilters(){acQ=lpSearchValue('ac-f-q');acSelectedId=null;renderADTPage();}
function resetAcFilters(){acQ='';acStatusF='';acSelectedId=null;renderADTPage();}

/* ── Detail panel ──────────────────────────────────────────────────────── */
function acDropEdit(){acEditing=false;acDraft=null;}
function openAcSidebar(id,tab){
  if(acSelectedId!=null&&acSelectedId!==id&&sbLeaveGuard('ac',function(){openAcSidebar(id,tab);}))return;
  if(acSelectedId!==id)acDropEdit();
  acTab=tab||sbKeepTab(acSelectedId,acTab);acSelectedId=id;
  const sb=document.getElementById('ac-split-sb');if(sb)sb.classList.add('open');
  isbTab('ac',renderAcSidebar);
  document.querySelectorAll('.ac-row').forEach(function(r){r.classList.toggle('lp-row-selected',r.id==='ac-row-'+id);});
}
function closeAcSidebar(){
  if(sbLeaveGuard('ac',closeAcSidebar))return;
  acDropEdit();acSelectedId=null;
  const sb=document.getElementById('ac-split-sb');if(sb)sb.classList.remove('open');
  document.querySelectorAll('.ac-row').forEach(function(r){r.classList.remove('lp-row-selected');});
}
function navAcTab(t){if(acEditing&&!sbHasDraft('ac'))acDropEdit();acTab=t;isbTab('ac',renderAcSidebar);}
function acSeedLogs(r){
  const p=String(r.createdAt).split(' | ');
  const fx=[{date:p[0],time:p[1]||'09:00:00 AM',user:r.createdBy,status:'Active',action:'Category created.'}];
  if(r.status==='Inactive')fx.unshift({date:p[0],time:'06:00:00 PM',user:'Shaun Test1',status:'Inactive',action:'No longer in use.'});
  return seedLogs(r,fx);
}
function acWorkflow(r){
  const T={'Active':'Category Active','Inactive':'Category Inactive','Deleted':'Category Deleted'};
  const done=wfDoneFromLogs(acSeedLogs(r),function(st){return T[st]||st;});
  const LEFT={'Inactive':[{title:'Mark Active or Delete',owner:'Company Admin'}]};
  return wfPlan(done,LEFT[r.status]||[]);
}
function renderAcSidebar(){
  const r=acRec(acSelectedId);if(!r)return '';
  const used=acAnns(r);
  const tabs=[{id:'basic-details',label:'Basic Details'},{id:'announcements',label:'Announcements'},{id:'logs',label:'Logs'},{id:'history',label:'History'},{id:'workflow',label:'Workflow'}];
  const tabBar=axTabBar('ac',tabs,acTab,'navAcTab','closeAcSidebar');
  const hero=function(editing,edit){return sbHero({icon:AC_ICO.tag,name:sbEsc(r.name),
    meta:[acKey(r),acPlural(used.length,'announcement','announcements')],
    status:axBadge(statusTone(r.status),r.status),editing:editing,onEdit:edit});};
  let body='';
  if(acTab==='basic-details'&&acEditing){
    body=hero(true)+axInlineFormHTML(acFieldsHTML(),'acCancelEdit()','acSaveEdit()');
  }else if(acTab==='basic-details'){
    body=hero(false,'acStartEdit()')
      +'<div class="lp-sb-detail-grid">'
      +axField(AX_ICO.fTag,'Category Name',sbEsc(r.name))
      +axField(AX_ICO.fHash,'Announcements',used.length?acPlural(used.length,'announcement','announcements')+' <span class="ax-sub"><a class="rb-link" onclick="navAcTab(\'announcements\')">See the list</a></span>':'None filed here yet')
      +axField(AX_ICO.fUser,'Created By',r.createdBy)
      +axField(AX_ICO.fCal,'Created On',String(r.createdAt).split(' | ')[0])
      +axField(AC_ICO.note,'Description',sbEsc(r.desc),true)
      +'</div>';
  }else if(acTab==='announcements'){
    body='<div class="lp-sb-view-header"><span class="lp-sb-section-title">Announcements Filed Here</span><span class="ax-count">'+acPlural(used.length,'announcement','announcements')+'</span></div>'
      +anmUsedByHTML(used,'No announcement is filed under this category yet.');
  }else if(acTab==='logs'){
    body=lpLogsView(acSeedLogs(r),acLogFormHTML(r),{labels:AC_MOVE_LABELS});
  }else if(acTab==='history'){
    body=sbHistoryHTML(r);
  }else{
    body=wfTimelineHTML(acWorkflow(r));
  }
  return tabBar+'<div class="lp-isb-body">'+body+'</div>';
}
function acLogFormHTML(r){
  const n=acAnns(r).length;
  return '<div class="lp-logs-form">'
    +'<div class="lp-logs-form-header"><span class="lp-log-dot"></span>'+r.status+'</div>'
    +'<p class="lp-logs-form-sub">Mark this category active or inactive, or delete it, and say why'
      +(n?'. Delete is available once no announcement is filed here - '+acPlural(n,'announcement still is','announcements still are')+'.':'')+'</p>'
    +lpLogStatusField('ac-log-status-sel',r.status,[r.status].concat(acMoves(r)))
    +'<div class="lp-logs-form-label">Comment <span class="lp-logs-form-req">*</span></div>'
    +'<textarea class="lp-logs-form-textarea" id="ac-log-comment-inp" placeholder="Enter comment"></textarea>'
    +'<div style="display:flex;gap:10px;margin-top:12px">'
    +'<button class="ep-cancel-btn" style="flex:1" onclick="navAcTab(\'logs\')">Cancel</button>'
    +'<button class="lp-logs-save-btn" style="flex:1" onclick="acSaveLog('+r.id+')">Submit</button>'
    +'</div></div>';
}
function acSaveLog(id){
  const r=acRec(id);if(!r)return;
  acSeedLogs(r);
  if(!lpCommitLog(r,'ac-log-status-sel','ac-log-comment-inp',r.logs))return;
  if(r.status==='Deleted'){
    acDropEdit();acSelectedId=null;renderADTPage();
    showToast('Category deleted','success',acKey(r)+' · '+r.name+' is no longer available.');return;
  }
  renderADTPage();
  showToast('Log added','success',acKey(r)+' is now '+r.status+'.');
}

/* ── The form: panel Edit and + Add share it ───────────────────────────── */
function acStartEdit(){
  const r=acRec(acSelectedId);if(!r)return;
  acEditing=true;acDraft={name:r.name,desc:r.desc};acDraftOrig=JSON.stringify(acDraft);
  renderADTPage();
}
function acCancelEdit(){acDropEdit();renderADTPage();}
function acSync(){
  if(!acDraft)return;
  [['name','ac-e-name'],['desc','ac-e-desc']].forEach(function(p){const el=document.getElementById(p[1]);if(el)acDraft[p[0]]=el.value.trim();});
  if(document.getElementById('csw-ac-e-status'))acDraft.status=getCSValue('ac-e-status');
}
function acFieldsHTML(){
  const d=acDraft;
  return '<div class="ep-form-group'+(acModalOpen?'':' ep-form-full')+'"><label class="ep-form-label" for="ac-e-name">Category Name <span class="req">*</span></label>'
      +'<input class="ep-form-input" id="ac-e-name" value="'+attrSafe(d.name)+'" placeholder="e.g. Holiday"></div>'
    +(acModalOpen?'<div class="ep-form-group"><label class="ep-form-label">Status <span class="req">*</span></label>'+apCS('ac-e-status',AC_TILES,d.status,'Select Status')+'</div>':'')
    +'<div class="ep-form-group ep-form-full"><label class="ep-form-label" for="ac-e-desc">Description</label>'
      +'<textarea class="ep-form-input ax-notes" id="ac-e-desc" placeholder="What this category covers">'+attrSafe(d.desc||'')+'</textarea></div>';
}
function acCheck(d,selfId){
  if(!String(d.name||'').trim()){showToast('Category Name is required','error');return false;}
  if(/['"]/.test(d.name)){showToast('Quotes are not allowed in a name','error');return false;}
  const twin=acLive().find(function(x){return x.id!==selfId&&x.name.toLowerCase()===d.name.toLowerCase();});
  if(twin){showToast('This category already exists','error',acKey(twin)+' · '+twin.name);return false;}
  return true;
}
function acSaveEdit(){
  const r=acRec(acSelectedId);if(!r||!acDraft)return;
  acSync();
  if(!acCheck(acDraft,r.id))return;
  const was=r.name;
  r.name=acDraft.name;r.desc=acDraft.desc;
  if(was!==r.name&&typeof anmRenameCat==='function')anmRenameCat(was,r.name);
  acDropEdit();
  renderADTPage();
  showToast('Category updated','success',acKey(r)+' saved.');
}

/* ── + Add ─────────────────────────────────────────────────────────────── */
function startAddAc(){
  if(page!=='announcement-categories')navigatePage('announcement-categories');
  acDropEdit();
  acDraft={name:'',desc:'',status:'Active'};
  acModalOpen=true;
  renderADTPage();
}
function cancelAddAc(){acModalOpen=false;acDraft=null;renderADTPage();}
function buildAddAcModalHTML(){
  return '<div class="ct-modal-overlay">'
    +'<div class="ct-modal ct-modal--form ax-modal" onclick="event.stopPropagation()">'
    +'<div class="ct-modal-hdr"><span class="ct-modal-title">Add Category</span>'
      +'<button class="ct-modal-close" onclick="cancelAddAc()">'+AX_ICO.x+'</button></div>'
    +'<p class="ct-modal-sub">What an announcement is filed under. Fields marked <span class="req">*</span> are required.</p>'
    +'<div class="ep-form-grid" id="ac-m-grid">'+acFieldsHTML()+'</div>'
    +'<div class="ct-modal-foot"><div class="ct-modal-btns">'
      +'<button class="ep-cancel-btn" onclick="cancelAddAc()">Cancel</button>'
      +'<button class="ep-save-btn" onclick="submitAddAc()">Add Category</button>'
    +'</div></div>'
    +'</div></div>';
}
function submitAddAc(){
  acSync();
  const d=acDraft;
  if(!acCheck(d,null))return;
  if(!d.status){showToast('Status is required','error');return;}
  const stamp=stampNow();
  const r=acSeed(acNext++,d.name,d.desc,d.status,CURRENT_USER,axStamp());
  r.logs=[{date:stamp.date,time:stamp.time,user:CURRENT_USER,status:d.status,action:'Category created as '+d.status+'.'}];
  anmCategoriesData.unshift(r);
  lpLanded('announcement-categories',r.id);
  acModalOpen=false;acDraft=null;
  renderADTPage();
  showToast('Category added','success',acKey(r)+' · '+r.name+'.');
}

/* ── Listing ───────────────────────────────────────────────────────────── */
function buildAnnouncementCategoriesHTML(){
  const live=acLive();
  const count=function(st){return live.filter(function(r){return r.status===st;}).length;};
  const shown=acRows();
  if(acSelectedId&&!shown.some(function(r){return r.id===acSelectedId;}))acSelectedId=null;
  const pgn=listPage('announcement-categories',[acStatusF,acQ].join('|'),shown.map(function(r,i){
    const n=acAnns(r).length;
    return '<tr class="ac-row'+(acSelectedId===r.id?' lp-row-selected':'')+'" id="ac-row-'+r.id+'" style="cursor:pointer" onclick="openAcSidebar('+r.id+')">'
      +'<td class="lp-c-n">'+(i+1)+'</td>'
      +'<td><div class="lp-c-main ax-c-link ax-c-trunc" title="'+attrSafe(r.name)+'">'+sbEsc(r.name)+'</div><div class="lp-c-sub">'+acKey(r)+'</div></td>'
      +'<td>'+(n?'<div class="lp-c-plain">'+acPlural(n,'announcement','announcements')+'</div>':'<div class="lp-c-plain is-none">None</div>')+'</td>'
      +'<td>'+axBadge(statusTone(r.status),r.status)+'</td>'
      +'<td onclick="event.stopPropagation()">'+rowLogCell('announcement-categories',r.id)+'</td>'
      +'</tr>';
  }),'<tr><td colspan="5" style="padding:24px;text-align:center;color:var(--gray)">No categories match this filter.</td></tr>');
  const stat=function(st){
    return '<div class="listing-stat'+(acStatusF===st?' stat-selected':'')+'" onclick="acToggleStat(\''+st+'\')">'
      +'<div class="listing-stat-count" style="color:var(--st-'+statusTone(st)+'-fg)">'+count(st)+'</div><div class="listing-stat-label">'+st+'</div></div>';
  };
  return '<div class="lp-page">'
    +dashboardBackHTML()
    +'<div class="exp-top ac-top" style="display:flex;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:4px">'
    +'<div class="lp-filter-bar" style="flex:1;min-width:0;padding:0">'
    +'<div class="lp-filter-bar-label">Select Filter</div>'
    +'<div class="lp-filter-bar-row">'
    +lpSearchField('ac-f-q',acQ,'Search categories','applyAcFilters()')
    +clearFiltersBtn([acStatusF,acQ],'resetAcFilters()')
    +'<button class="lp-pill-search" onclick="applyAcFilters()">Search</button>'
    +'</div></div>'
    +'<div class="listing-stats">'+AC_TILES.map(stat).join('')+'</div></div>'
    +'<div class="lp-split-wrap ax-split-wrap" style="margin-top:14px" id="ac-split-wrap"><div class="lp-split-main"><div class="lp-table-card" style="border:none;border-radius:0;box-shadow:none">'
    +'<table class="lp-table ax-table ac-table"><thead><tr><th>S. No</th><th>Category</th><th>Announcements</th><th>Status</th><th>Action</th></tr></thead>'
    +'<tbody>'+pgn.rows+'</tbody></table>'
    +pgn.pager
    +'</div></div>'
    +'<div class="lp-split-sb'+(acSelectedId?' open':'')+'" id="ac-split-sb"><div class="lp-isb" id="ac-isb-inner">'+(acSelectedId?sbRender(renderAcSidebar,'ac'):'')+'</div></div>'
    +'</div></div>'
    +(acModalOpen?buildAddAcModalHTML():'');
}

/* ── Wiring ────────────────────────────────────────────────────────────── */
Object.assign(supportPageMeta,{'announcement-categories':{title:'Categories',context:'Announcement Categories',filters:[],columns:[],rows:[]}});
if(typeof LP_ROW_PREFIX!=='undefined')LP_ROW_PREFIX['announcement-categories']='ac';
Object.assign(SB_STATUS_TONE,{deleted:'bad'});
sbDraftReg('ac',{
  dirty:function(){
    if(!acEditing||acModalOpen)return false;
    acSync();
    return JSON.stringify(acDraft)!==acDraftOrig;
  },
  drop:acDropEdit});
