/* ══ HR DOCS → COMPANY POLICIES ════════════════════════════════════════════
   Where HR writes, publishes and archives the policies employees read and
   accept on the Policies page (js/policies.js). One store, policiesData, so
   what is Published here is what employees see there, for the audience set
   here, and acceptance is counted from the same polAcks record.

     · listing  — buildCompanyPoliciesHTML: the standard listing. Filter bar,
                  Total / Published / Draft / Archived tiles; a row opens the
                  panel, the Action cell is the shared rowLogCell (status pill
                  with Publish / Archive / Restore as Draft, and ☰ for the panel).
     · panel    — Basic Details / Acceptance / Logs / History, sbHero header
                  whose Edit opens the form.
     · form     — + Policy (top bar) and the panel's Edit open Add / Edit Company Policy:
                  a .ct-modal--form, which js/form-page.js shows as a page
                  with Back, the fields in a card and the actions underneath.
     · editor   — the Content field: a rich-text editor (cpolEd*) whose HTML
                  is cleaned by polCleanHTML before it is stored.

   THE RULES:
     · Policy Name, Audience and Content are required. Version defaults to
       1.0 and must read like 1, 1.0 or 2.1.3.
     · Saving from the form keeps a Draft a Draft and a Published policy
       Published. Status moves (Publish, Archive, Restore) go through Logs,
       from the panel or the row's status pill, each with a comment.
     · Acceptance is per version (polAckOf). Publishing a changed policy
       under a new version asks everyone in its audience again; the same
       version keeps the acceptances already given.
     · Archived policies leave the employees' Policies page; Restore brings
       one back as a Draft, to be checked before it is published again. */

// ── Vocabulary ──
const CPOL_TILES=['Published','Draft','Archived'];
// Colours come from SB_STATUS_TONE (core.js): Published ok, Draft and Archived idle.
const CPOL_TONE={Published:statusTone('Published'),Draft:statusTone('Draft'),Archived:statusTone('Archived')};
/* The audiences a policy can be set for: everyone, either employee list, or
   one department (read off the employee records). */
function cpolAudOpts(){
  const seen={};
  polPeople().forEach(function(e){if(e.dept)seen[e.dept]=1;});
  return [POL_AUD_ALL,POL_AUD_DIRECT,POL_AUD_GLOBAL].concat(Object.keys(seen).sort());
}
function cpolBadge(st){return '<span class="lp-status-badge tone-'+(CPOL_TONE[st]||'idle')+'">'+st+'</span>';}
function cpolText(html){const d=document.createElement('div');d.innerHTML=html||'';return (d.textContent||'').replace(/\s+/g,' ').trim();}
function cpolUpdated(p){return polWhen(p.updatedAt||p.createdAt);}

const CPOL_ICO={
  doc:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15l2 2 4-4"/></svg>',
  ver:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
  users:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  check:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
  shield:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  cal:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  eye:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
  user:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  clock:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>'
};

// ══ LISTING ═══════════════════════════════════════════════════════════════
/* The standard listing: a row opens the detail panel; the Action cell is the
   shared rowLogCell - the status pill, whose menu lists the moves legal from
   where the policy is (Publish, Archive, Restore as Draft), and the ☰ that
   opens the panel. A move asks for a comment and lands in the policy's Logs. */
let cpolQ='',cpolAudF='',cpolMandF='',cpolStatusF='';
let cpolForm=null;        // {id} while Add / Edit is open; id null = new
let cpolViewId=null;      // Read Policy: the policy as employees see it
let cpolSelectedId=null,cpolTab='basic-details';

/* The rows the filters allow; the search box is left out when q is false, so
   the type-ahead offers matches from what the other filters show. */
function cpolRows(q){
  const n=q===false?'':String(cpolQ||'').trim().toLowerCase();
  return policiesData.filter(function(p){
    if(cpolStatusF&&p.status!==cpolStatusF)return false;
    if(cpolAudF&&(p.audience||POL_AUD_ALL)!==cpolAudF)return false;
    if(cpolMandF&&(p.required?'Yes':'No')!==cpolMandF)return false;
    return !n||n.split(/\s+/).every(function(w){return cpolHay(p).indexOf(w)!==-1;});
  }).sort(function(a,b){return b.id-a.id;});
}
/* What the search box matches, in the list and the type-ahead alike: the
   columns a person can see (name, key, version, audience, status), not the
   policy text - a word in the body would bring up unrelated policies. */
function cpolHay(p){return [p.name,polKey(p),p.version,p.audience||POL_AUD_ALL,p.status].join(' ').toLowerCase();}
/* Type-ahead under the search box (FR-05.3). */
function cpolSuggestRows(){
  return cpolRows(false).map(function(p){
    return {id:p.id,name:p.name,sub:polKey(p)+' · v'+p.version+' · '+(p.audience||POL_AUD_ALL)+' · '+p.status,
      hay:cpolHay(p)};
  });
}
function cpolPickSuggest(e){cpolQ=e.name;cpolSelectedId=e.id;cpolTab='basic-details';renderADTPage();}
function cpolToggleStat(s){cpolStatusF=(s==='Total'||cpolStatusF===s)?'':s;renderADTPage();}
function applyCpolFilters(){
  cpolQ=lpSearchValue('cpol-f-q');
  cpolAudF=getCSValue('cpol-f-aud')||'';cpolMandF=getCSValue('cpol-f-mand')||'';
  renderADTPage();
}
function resetCpolFilters(){cpolQ='';cpolAudF='';cpolMandF='';cpolStatusF='';renderADTPage();}

function buildCompanyPoliciesHTML(){
  const count=function(s){return policiesData.filter(function(p){return p.status===s;}).length;};
  const rows=cpolRows();
  if(cpolSelectedId&&!rows.some(function(p){return p.id===cpolSelectedId;}))cpolSelectedId=null;
  const filtered=!!(cpolQ||cpolAudF||cpolMandF||cpolStatusF);
  const pgn=listPage('company-policies',[cpolQ,cpolAudF,cpolMandF,cpolStatusF].join('|'),rows.map(function(p,i){
    const t=p.required&&p.status!=='Draft'?polTally(p):null;
    return '<tr class="cpol-row'+(cpolSelectedId===p.id?' lp-row-selected':'')+'" id="cpol-row-'+p.id+'" style="cursor:pointer" onclick="openCpolSidebar('+p.id+')">'
      +'<td class="lp-c-n">'+(i+1)+'</td>'
      +'<td><div class="lp-c-main ax-c-link ax-c-trunc" title="'+attrSafe(p.name)+'">'+sbEsc(p.name)+'</div><div class="lp-c-sub">'+polKey(p)+' · Updated '+cpolUpdated(p)+'</div></td>'
      +'<td><div class="lp-c-plain">'+sbEsc(p.version)+'</div></td>'
      +'<td><span class="lp-status-badge tone-info">'+sbEsc(p.audience||POL_AUD_ALL)+'</span></td>'
      +'<td><div class="lp-c-plain">'+(p.required?'Yes':'No')+'</div></td>'
      +'<td>'+(t?'<div class="lp-c-plain">'+t.done+'</div><div class="lp-c-sub">of '+t.total+'</div>':'<span class="lp-c-plain is-none">—</span>')+'</td>'
      +'<td>'+cpolBadge(p.status)+'</td>'
      +'<td onclick="event.stopPropagation()">'+rowLogCell('company-policies',p.id)+'</td>'
      +'</tr>';
  }),filtered?lpEmpty('filtered',{cols:8,clearCall:'resetCpolFilters()'})
    :lpEmpty('none',{cols:8,thing:'company policies',actionLabel:'+ Add Policy',actionCall:'cpolStartAdd()'}));
  const stat=function(s){
    const sel=s!=='Total'&&cpolStatusF===s;
    return '<div class="listing-stat'+(sel?' stat-selected':'')+'" onclick="cpolToggleStat(\''+s+'\')">'
      +'<div class="listing-stat-count"'+(s==='Total'?'':' style="color:var(--st-'+CPOL_TONE[s]+'-fg)"')+'>'+(s==='Total'?policiesData.length:count(s))+'</div>'
      +'<div class="listing-stat-label">'+s+'</div></div>';
  };
  return '<div class="lp-page">'
    +dashboardBackHTML()
    +'<div class="exp-top cpol-top" style="display:flex;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:4px">'
    +'<div class="lp-filter-bar" style="flex:1;min-width:0;padding:0">'
    +'<div class="lp-filter-bar-label">Select Filter</div>'
    +'<div class="lp-filter-bar-row">'
    +lpSearchField('cpol-f-q',cpolQ,'Search policies','applyCpolFilters()',null,{rows:'cpolSuggestRows',pick:'cpolPickSuggest',none:'No matching policies'})
    +apCS('cpol-f-aud',cpolAudOpts(),cpolAudF,'Audience')
    +apCS('cpol-f-mand',['Yes','No'],cpolMandF,'Mandatory')
    +clearFiltersBtn([cpolQ,cpolAudF,cpolMandF,cpolStatusF],'resetCpolFilters()')
    +'<button class="lp-pill-search" onclick="applyCpolFilters()">Search</button>'
    +'</div></div>'
    +'<div class="listing-stats">'+['Total'].concat(CPOL_TILES).map(stat).join('')+'</div></div>'
    +'<div class="lp-split-wrap ax-split-wrap" style="margin-top:14px" id="cpol-split-wrap"><div class="lp-split-main"><div class="lp-table-card" style="border:none;border-radius:0;box-shadow:none">'
    +'<table class="lp-table ax-table cpol-table"><thead><tr><th>S. No</th><th>Policy Name</th><th>Version</th><th>Audience</th>'
      +'<th>Mandatory</th><th>Accepted</th><th>Status</th><th>Action</th></tr></thead>'
    +'<tbody>'+pgn.rows+'</tbody></table>'
    +pgn.pager
    +'</div></div>'
    +'<div class="lp-split-sb'+(cpolSelectedId?' open':'')+'" id="cpol-split-sb"><div class="lp-isb" id="cpol-isb-inner">'+(cpolSelectedId?sbRender(renderCpolSidebar,'cpol'):'')+'</div></div>'
    +'</div></div>'
    +(cpolForm?buildCpolFormHTML():'')
    +(cpolViewId?buildCpolViewHTML():'');
}

// ══ DETAIL PANEL ══════════════════════════════════════════════════════════
/* Basic Details / Acceptance / Logs / History, the sbHero header on every
   tab. Edit in the header opens Edit Company Policy (the editor needs the
   room of a page, so it is not edited inside the panel). */
const CPOL_TABS=[{id:'basic-details',label:'Basic Details'},{id:'acceptance',label:'Acceptance'},{id:'logs',label:'Logs'},{id:'history',label:'History'}];
/* The moves a policy can make, from where it is. */
const CPOL_MOVES={Draft:['Published','Archived'],Published:['Archived'],Archived:['Draft']};
const CPOL_MOVE_LABELS={Published:'Publish',Archived:'Archive',Draft:'Restore as Draft'};
function cpolMoves(p){return CPOL_MOVES[p.status]||[];}

function openCpolSidebar(id,tab){
  cpolTab=tab||sbKeepTab(cpolSelectedId,cpolTab);cpolSelectedId=id;
  const sb=document.getElementById('cpol-split-sb');
  if(!sb){renderADTPage();return;}
  sb.classList.add('open');
  isbTab('cpol',renderCpolSidebar);
  document.querySelectorAll('.cpol-row').forEach(function(r){r.classList.toggle('lp-row-selected',r.id==='cpol-row-'+id);});
}
function closeCpolSidebar(){
  cpolSelectedId=null;
  const sb=document.getElementById('cpol-split-sb');if(sb)sb.classList.remove('open');
  document.querySelectorAll('.cpol-row').forEach(function(r){r.classList.remove('lp-row-selected');});
}
function navCpolTab(tab){cpolTab=tab;isbTab('cpol',renderCpolSidebar);}

function renderCpolSidebar(){
  const p=polRec(cpolSelectedId);if(!p)return '';
  const chevL='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"/></svg>';
  const chevR='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>';
  const tabBar='<div class="lp-isb-tabbar">'
    +'<button class="lp-isb-nav-btn" onclick="scrollTabRow(\'left\',\'cpol-isb-tabs\')" title="Scroll left">'+chevL+'</button>'
    +'<div class="lp-isb-tabs" id="cpol-isb-tabs">'+CPOL_TABS.map(function(t){
      return '<button class="lp-isb-tab'+(cpolTab===t.id?' active':'')+'" onclick="navCpolTab(\''+t.id+'\')">'+t.label+'</button>';
    }).join('')+'</div>'
    +'<button class="lp-isb-nav-btn nav-right" onclick="scrollTabRow(\'right\',\'cpol-isb-tabs\')" title="Scroll right">'+chevR+'</button>'
    +'<div class="lp-isb-right"><button class="lp-isb-close" onclick="closeCpolSidebar()" title="Close"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>'
    +'</div>';
  const hero=sbHero({icon:CPOL_ICO.doc,name:sbEsc(p.name),
    meta:[polKey(p),'Version '+sbEsc(p.version)],
    status:cpolBadge(p.status),
    onEdit:p.status==='Archived'?'':'cpolStartEdit('+p.id+')'});
  const fc=function(ico,label,val,wide){
    return '<div class="lp-sb-field-card"'+(wide?' style="grid-column:1/-1"':'')+'><div class="lp-sb-field-icon">'+ico+'</div><div class="lp-sb-field-content"><div class="lp-sb-field-label">'+label+'</div><div class="lp-sb-field-value">'+val+'</div></div></div>';
  };
  const t=p.required?polTally(p):null;
  let body='';
  if(cpolTab==='basic-details'){
    body=hero
      +'<div class="anm-sec-title">Details</div>'
      +'<div class="lp-sb-detail-grid">'
        +fc(CPOL_ICO.ver,'Version',sbEsc(p.version))
        +fc(CPOL_ICO.users,'Audience',sbEsc(p.audience||POL_AUD_ALL))
        +fc(CPOL_ICO.shield,'Mandatory',p.required?'Yes — employees must accept':'No — for information')
        +fc(CPOL_ICO.check,'Accepted',t&&p.status!=='Draft'?t.done+' of '+t.total:'<span style="color:var(--gray)">—</span>')
        +fc(CPOL_ICO.cal,'Effective From',p.effective?polDate(p.effective):'<span style="color:var(--gray)">When published</span>')
        +fc(CPOL_ICO.eye,'Status',p.status)
      +'</div>'
      +'<div class="anm-sec-title cpol-sec-row">Content<button type="button" class="att-link" onclick="cpolView('+p.id+')">Read as employees see it</button></div>'
      +'<div class="cpol-sb-content pol-rich">'+(p.html!=null?polCleanHTML(p.html):polTextToHTML(p.content))+'</div>'
      +'<div class="anm-sec-title">Record</div>'
      +'<div class="lp-sb-detail-grid">'
        +fc(CPOL_ICO.user,'Created By',sbEsc(p.createdBy||'—'))
        +fc(CPOL_ICO.clock,'Created Date &amp; Time',sbEsc(String(p.createdAt||'—').replace(' | ',', ')))
        +fc(CPOL_ICO.user,'Last Updated By',sbEsc(p.updatedBy||p.createdBy||'—'))
        +fc(CPOL_ICO.clock,'Last Updated Date &amp; Time',sbEsc(String(p.updatedAt||p.createdAt||'—').replace(' | ',', ')))
      +'</div>';
  }else if(cpolTab==='acceptance'){
    body=hero+cpolAckTabHTML(p);
  }else if(cpolTab==='logs'){
    const logs=cpolSeedLogs(p);
    const form='<div class="lp-logs-form">'
      +'<div class="lp-logs-form-header"><span class="lp-log-dot lp-log-dot--'+statusTone(p.status)+'"></span>'+p.status+'</div>'
      +'<p class="lp-logs-form-sub">Publish, archive or restore this policy and say why</p>'
      +lpLogStatusField('cpol-log-status-sel',p.status,[p.status].concat(cpolMoves(p)))
      +'<div class="lp-logs-form-label">Comment <span class="lp-logs-form-req">*</span></div>'
      +'<textarea class="lp-logs-form-textarea" id="cpol-log-comment-inp" placeholder="Enter comment"></textarea>'
      +'<div style="display:flex;gap:10px;margin-top:12px">'
      +'<button class="ep-cancel-btn" style="flex:1" onclick="navCpolTab(\'logs\')">Cancel</button>'
      +'<button class="lp-logs-save-btn" style="flex:1" onclick="cpolSaveLog('+p.id+')">Submit</button>'
      +'</div></div>';
    body=lpLogsView(logs,form);
  }else{
    body=sbHistoryHTML(p);
  }
  return tabBar+'<div class="lp-isb-body">'+body+'</div>';
}
/* Everyone in the audience and where they stand on the current version. */
function cpolAckTabHTML(p){
  if(!p.required)return '<div class="lp-wf-empty">This policy is for information only - nobody is asked to accept it.</div>';
  if(p.status==='Draft')return '<div class="lp-wf-empty">Acceptance starts when the policy is published.</div>';
  const rows=polPeople(p).map(function(e){return {e:e,a:polAckOf(p,e.empId)};})
    .sort(function(x,y){return (x.a.state==='Pending'?0:1)-(y.a.state==='Pending'?0:1)||x.e.name.localeCompare(y.e.name);});
  const done=rows.filter(function(x){return x.a.state==='Accepted';}).length;
  return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Acceptance · Version '+sbEsc(p.version)+'</span><span class="ax-count">'+done+' of '+rows.length+' accepted</span></div>'
    +(rows.length?'<div class="sb-hist-wrap"><table class="ax-hist pol-ack-table"><thead><tr><th>S. No</th><th>Employee</th><th>Status</th><th>Accepted On</th></tr></thead><tbody>'
      +rows.map(function(x,i){
        return '<tr><td>'+(i+1)+'</td><td><b>'+sbEsc(x.e.name)+'</b><div class="ax-sub">'+sbEsc(x.e.empId)+(x.e.dept?' &middot; '+sbEsc(x.e.dept):'')+'</div></td>'
          +'<td>'+polAckBadge(x.a.state)+(x.a.was?'<div class="ax-sub">accepted v'+sbEsc(x.a.was)+'</div>':'')+'</td>'
          +'<td>'+(x.a.at?polWhen(x.a.at):'—')+'</td></tr>';
      }).join('')+'</tbody></table></div>'
      :'<div class="lp-wf-empty">Nobody is in this audience yet.</div>');
}

// ── Logs: every status move, from the panel or the row's status pill ──
function cpolSeedLogs(p){
  const s=String(p.createdAt||'').split(' | ');
  return seedLogs(p,[{date:s[0]||'',time:s[1]||'09:00:00 AM',user:p.createdBy||CURRENT_USER,status:p.status,
    action:'Policy "'+p.name+'" created for '+(p.audience||POL_AUD_ALL)+'.'}]);
}
function cpolSaveLog(id){
  const p=polRec(id);if(!p)return;
  const was=p.status;
  cpolSeedLogs(p);
  if(!lpCommitLog(p,'cpol-log-status-sel','cpol-log-comment-inp',p.logs))return;
  p.updatedBy=CURRENT_USER;p.updatedAt=axStamp();
  if(p.status==='Published'&&!p.effective){const n=new Date();p.effective=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0');}
  renderADTPage();
  if(p.status===was)showToast('Log added','success',p.name+' · '+p.status+'.');
  else showToast({Published:'Policy published',Archived:'Policy archived',Draft:'Policy restored'}[p.status]||'Status updated','success',
    p.status==='Published'?p.name+' · version '+p.version+' is now on the Policies page for '+(p.audience||POL_AUD_ALL)+'.'
    :p.status==='Archived'?p.name+' is no longer shown to employees. Acceptances already given are kept.'
    :p.name+' is a draft again. Publish it when it is ready.');
}

// ── Read Policy: the policy as employees will read it ──
function cpolView(id){cpolViewId=id;renderADTPage();}
function cpolCloseView(){cpolViewId=null;renderADTPage();}
function buildCpolViewHTML(){
  const p=polRec(cpolViewId);if(!p)return '';
  const t=p.required?polTally(p):null;
  return '<div class="ct-modal-overlay">'
    +'<div class="ct-modal ct-modal--form hdoc-modal-wide mp-reader" onclick="event.stopPropagation()">'
    +'<div class="ct-modal-hdr"><span class="ct-modal-title">'+sbEsc(p.name)+'</span>'
      +'<button class="ct-modal-close" onclick="cpolCloseView()">'+AX_ICO.x+'</button></div>'
    +'<p class="ct-modal-sub">'+cpolBadge(p.status)+' <span class="cpol-view-meta">Version '+sbEsc(p.version)+' · '+sbEsc(p.audience||POL_AUD_ALL)
      +' · '+(p.required?'Mandatory'+(t&&p.status!=='Draft'?' · '+t.done+' of '+t.total+' accepted':''):'For information only')+'</span></p>'
    +'<div class="mp-doc">'+polDocHTML(p)+'</div>'
    +'<div class="ct-modal-foot"><div class="ct-modal-btns">'
      +'<button class="ep-save-btn" onclick="cpolCloseView()">Done</button>'
    +'</div></div></div></div>';
}

// ══ ADD / EDIT FORM ═══════════════════════════════════════════════════════
/* The form is drawn once when it opens and read when it is saved; nothing
   re-renders the page in between, so the editor keeps its undo history and
   whatever is half-typed. */
function cpolStartAdd(){
  if(page!=='company-policies')navigatePage('company-policies');
  cpolViewId=null;cpolForm={id:null};
  renderADTPage();cpolEdInit();
}
function cpolStartEdit(id){
  const p=polRec(id);if(!p)return;
  cpolViewId=null;cpolForm={id:id};
  renderADTPage();cpolEdInit();
}
function cpolCancelForm(){cpolForm=null;cpolEdFull=false;document.body.classList.remove('cpol-ed-noscroll');renderADTPage();}

function buildCpolFormHTML(){
  const p=cpolForm.id?polRec(cpolForm.id):null;
  const editing=!!p;
  const grp=function(label,req,html,hint,full){
    return '<div class="ep-form-group'+(full?' ep-form-full':'')+'"><label class="ep-form-label">'+label+(req?' <span class="req">*</span>':'')+'</label>'
      +html+(hint?'<div class="field-hint">'+hint+'</div>':'')+'</div>';
  };
  const html=p?(p.html!=null?polCleanHTML(p.html):polTextToHTML(p.content)):'';
  return '<div class="ct-modal-overlay">'
    +'<div class="ct-modal ct-modal--form cpol-form" onclick="event.stopPropagation()">'
    +'<div class="ct-modal-hdr"><span class="ct-modal-title">'+(editing?'Edit Company Policy':'Add Company Policy')+'</span>'
      +'<button class="ct-modal-close" onclick="cpolCancelForm()">'+AX_ICO.x+'</button></div>'
    +'<div class="ep-form-card cpol-card">'
      +'<div class="cpol-card-head">Policy Details'+(editing?cpolBadge(p.status):'')+'</div>'
      +'<div class="policy-form-section">'
        +'<div class="policy-section-title">Basic Details</div>'
        +'<div class="ep-form-grid">'
          +grp('Policy Name',true,'<input type="text" class="ep-form-input" id="cpol-name" maxlength="120" placeholder="e.g. Code of Conduct" value="'+attrSafe(p?p.name:'')+'">','Shown to employees in the Policies list.')
          +grp('Version',false,'<input type="text" class="ep-form-input" id="cpol-ver" maxlength="12" placeholder="1.0" value="'+attrSafe(p?p.version:'1.0')+'">',
            editing&&p.status==='Published'?'Recorded against each acceptance. Raise it when the text changes, so everyone accepts the new version.':'Recorded against each acceptance.')
          +grp('Audience',true,apCS('cpol-aud',cpolAudOpts(),p?(p.audience||POL_AUD_ALL):POL_AUD_ALL,'Select audience'),'Only employees in the audience can see and accept the policy.')
          +'<div class="ep-form-group ep-form-full"><label class="hdoc-check cpol-mand"><input type="checkbox" id="cpol-req"'+(!p||p.required?' checked':'')+'><span>Mandatory — employees must accept this policy</span></label></div>'
        +'</div></div>'
      +'<div class="policy-form-section">'
        +'<div class="policy-section-title">Policy Content</div>'
        +'<div class="ep-form-grid">'
          +grp('Content',true,cpolEditorHTML(html),'Formatting is preserved exactly as you write it and shown to employees on the Read Policy page.',true)
        +'</div></div>'
    +'</div>'
    +'<div class="ct-modal-foot"><div class="ct-modal-btns">'
      +'<button class="ep-cancel-btn" onclick="cpolCancelForm()">Cancel</button>'
      +(editing&&p.status==='Published'
        ?'<button class="ep-save-btn" onclick="cpolSave()">Save Changes</button>'
        :'<button class="ep-save-btn" onclick="cpolSave()">Save as Draft</button>')
    +'</div></div>'
    +'</div></div>';
}

function cpolSave(){
  const name=(document.getElementById('cpol-name').value||'').trim();
  const ver=(document.getElementById('cpol-ver').value||'').trim()||'1.0';
  const aud=getCSValue('cpol-aud')||'';
  const req=!!document.getElementById('cpol-req').checked;
  const html=polCleanHTML(cpolEdValue());
  if(!name){showToast('Policy Name is required','error');return;}
  if(!aud){showToast('Audience is required','error');return;}
  if(!cpolText(html)&&!/<table/i.test(html)){cpolEdMark(true);showToast('Content is required','error');return;}
  if(!/^\d+(\.\d+)*$/.test(ver)){showToast('Version must be a number such as 1.0 or 2.1','error');document.getElementById('cpol-ver').focus();return;}
  const dup=policiesData.find(function(x){return x.name.toLowerCase()===name.toLowerCase()&&x.id!==cpolForm.id&&x.status!=='Archived';});
  if(dup){showToast('A policy with this name already exists','error',polKey(dup)+' · '+dup.status);return;}
  const summary=cpolText(html).slice(0,160);
  let p=cpolForm.id?polRec(cpolForm.id):null;
  if(p){
    const was=p.version;
    Object.assign(p,{name:name,version:ver,audience:aud,required:req,html:html,summary:summary,updatedBy:CURRENT_USER,updatedAt:axStamp()});
    cpolForm=null;cpolEdFull=false;document.body.classList.remove('cpol-ed-noscroll');
    renderADTPage();
    showToast('Policy saved','success',p.status==='Published'
      ?(was!==ver?'Version '+ver+' is live. Everyone in '+aud+' is asked to accept it again.':p.name+' is updated on the Policies page.')
      :p.name+' is saved as a draft.');
    return;
  }
  const id=policiesData.reduce(function(m,x){return Math.max(m,x.id);},0)+1;
  p={id:id,key:id,name:name,cat:'',version:ver,effective:'',required:req,summary:summary,content:'',html:html,audience:aud,
    status:'Draft',createdBy:CURRENT_USER,createdAt:axStamp(),updatedBy:CURRENT_USER,updatedAt:axStamp()};
  policiesData.unshift(p);polAcks[id]={};
  cpolForm=null;cpolEdFull=false;document.body.classList.remove('cpol-ed-noscroll');
  cpolStatusF='';cpolSelectedId=id;cpolTab='basic-details';
  lpLanded('company-policies',id);
  renderADTPage();
  showToast('Draft saved','success',name+' is saved as a draft. Publish it from its status in the list when it is ready.');
}

// ══ THE EDITOR ════════════════════════════════════════════════════════════
/* A contenteditable area with a toolbar. Commands go through execCommand,
   so undo / redo is the browser's own history. Pasted content is cleaned
   to the same tags the store keeps (polCleanHTML). Source view edits the
   HTML directly; full screen takes the editor over the window. */
let cpolEdFull=false,cpolEdSrc=false,cpolEdRange=null;
const CPOL_ED_I={
  undo:'<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>',
  redo:'<path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"/>',
  bold:'<path d="M6 4h8a4 4 0 0 1 0 8H6z"/><path d="M6 12h9a4 4 0 0 1 0 8H6z"/>',
  italic:'<line x1="19" y1="4" x2="10" y2="4"/><line x1="14" y1="20" x2="5" y2="20"/><line x1="15" y1="4" x2="9" y2="20"/>',
  underline:'<path d="M6 3v7a6 6 0 0 0 12 0V3"/><line x1="4" y1="21" x2="20" y2="21"/>',
  ul:'<line x1="9" y1="6" x2="20" y2="6"/><line x1="9" y1="12" x2="20" y2="12"/><line x1="9" y1="18" x2="20" y2="18"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  ol:'<line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/><path d="M4 6h1v4"/><path d="M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>',
  outdent:'<polyline points="7 8 3 12 7 16"/><line x1="21" y1="12" x2="11" y2="12"/><line x1="21" y1="6" x2="11" y2="6"/><line x1="21" y1="18" x2="11" y2="18"/>',
  indent:'<polyline points="3 8 7 12 3 16"/><line x1="21" y1="12" x2="11" y2="12"/><line x1="21" y1="6" x2="11" y2="6"/><line x1="21" y1="18" x2="11" y2="18"/>',
  link:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  table:'<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="12" y1="3" x2="12" y2="21"/>',
  clear:'<path d="M4 7V4h16v3"/><line x1="5" y1="20" x2="19" y2="4"/><line x1="12" y1="4" x2="9" y2="20"/>',
  code:'<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
  full:'<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>',
  shrink:'<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/>',
  caret:'<polyline points="6 9 12 15 18 9"/>'
};
function cpolEdIco(k,s){return '<svg width="'+(s||15)+'" height="'+(s||15)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+CPOL_ED_I[k]+'</svg>';}
function cpolEditorHTML(html){
  const b=function(cmd,ico,title){return '<button type="button" class="cpol-ed-btn" data-cmd="'+cmd+'" title="'+title+'" onmousedown="event.preventDefault()" onclick="cpolEdCmd(\''+cmd+'\')">'+cpolEdIco(ico)+'</button>';};
  const sep='<span class="cpol-ed-sep"></span>';
  return '<div class="cpol-ed" id="cpol-ed">'
    +'<div class="cpol-ed-bar" role="toolbar" aria-label="Formatting">'
      +b('undo','undo','Undo (Ctrl+Z)')+b('redo','redo','Redo (Ctrl+Y)')+sep
      +'<div class="cpol-ed-menu-wrap"><button type="button" class="cpol-ed-btn cpol-ed-fmt" id="cpol-ed-fmt" title="Text style" onmousedown="event.preventDefault()" onclick="cpolEdMenu(\'fmt\')"><span>Paragraph</span>'+cpolEdIco('caret',12)+'</button>'
        +'<div class="cpol-ed-menu" id="cpol-ed-menu-fmt">'
          +'<button type="button" onmousedown="event.preventDefault()" onclick="cpolEdBlock(\'P\')">Paragraph</button>'
          +'<button type="button" class="is-h2" onmousedown="event.preventDefault()" onclick="cpolEdBlock(\'H2\')">Heading</button>'
          +'<button type="button" class="is-h3" onmousedown="event.preventDefault()" onclick="cpolEdBlock(\'H3\')">Subheading</button>'
          +'<button type="button" class="is-quote" onmousedown="event.preventDefault()" onclick="cpolEdBlock(\'BLOCKQUOTE\')">Quote</button>'
        +'</div></div>'+sep
      +b('bold','bold','Bold (Ctrl+B)')+b('italic','italic','Italic (Ctrl+I)')+b('underline','underline','Underline (Ctrl+U)')+sep
      +b('insertUnorderedList','ul','Bulleted list')+b('insertOrderedList','ol','Numbered list')
      +b('outdent','outdent','Decrease indent')+b('indent','indent','Increase indent')+sep
      +'<button type="button" class="cpol-ed-btn" title="Insert link" onmousedown="event.preventDefault()" onclick="cpolEdLinkOpen()">'+cpolEdIco('link')+'</button>'
      +'<div class="cpol-ed-menu-wrap"><button type="button" class="cpol-ed-btn" title="Table" onmousedown="event.preventDefault()" onclick="cpolEdMenu(\'tbl\')">'+cpolEdIco('table')+cpolEdIco('caret',12)+'</button>'
        +'<div class="cpol-ed-menu" id="cpol-ed-menu-tbl">'
          +'<button type="button" onmousedown="event.preventDefault()" onclick="cpolEdTable(\'insert\')">Insert table (3 × 3)</button>'
          +'<button type="button" onmousedown="event.preventDefault()" onclick="cpolEdTable(\'row\')">Add row below</button>'
          +'<button type="button" onmousedown="event.preventDefault()" onclick="cpolEdTable(\'col\')">Add column right</button>'
          +'<button type="button" onmousedown="event.preventDefault()" onclick="cpolEdTable(\'delrow\')">Delete row</button>'
          +'<button type="button" onmousedown="event.preventDefault()" onclick="cpolEdTable(\'delcol\')">Delete column</button>'
          +'<button type="button" class="is-danger" onmousedown="event.preventDefault()" onclick="cpolEdTable(\'del\')">Delete table</button>'
        +'</div></div>'+sep
      +b('removeFormat','clear','Clear formatting')
      +'<button type="button" class="cpol-ed-btn" id="cpol-ed-src-btn" title="Source code" onmousedown="event.preventDefault()" onclick="cpolEdSource()">'+cpolEdIco('code')+'</button>'
      +'<button type="button" class="cpol-ed-btn" id="cpol-ed-full-btn" title="Full screen" onmousedown="event.preventDefault()" onclick="cpolEdFullToggle()">'+cpolEdIco('full')+'</button>'
    +'</div>'
    +'<div class="cpol-ed-link" id="cpol-ed-link" hidden>'
      +'<input type="url" class="ep-form-input" id="cpol-ed-url" placeholder="https://" onkeydown="if(event.key===\'Enter\'){event.preventDefault();cpolEdLinkApply();}if(event.key===\'Escape\')cpolEdLinkClose();">'
      +'<button type="button" class="ep-save-btn" onclick="cpolEdLinkApply()">Apply</button>'
      +'<button type="button" class="ep-cancel-btn" onclick="cpolEdLinkRemove()">Remove link</button>'
      +'<button type="button" class="ep-cancel-btn" onclick="cpolEdLinkClose()">Cancel</button>'
    +'</div>'
    +'<div class="cpol-ed-area pol-rich" id="cpol-ed-area" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Policy content" data-ph="Write the policy employees will read">'+html+'</div>'
    +'<textarea class="cpol-ed-source" id="cpol-ed-source" hidden spellcheck="false" aria-label="Policy content HTML"></textarea>'
    +'<div class="cpol-ed-status"><span id="cpol-ed-path">p</span><span id="cpol-ed-words"></span></div>'
    +'</div>';
}
function cpolEdArea(){return document.getElementById('cpol-ed-area');}
function cpolEdValue(){
  if(cpolEdSrc){const s=document.getElementById('cpol-ed-source');return s?s.value:'';}
  const a=cpolEdArea();return a?a.innerHTML:'';
}
function cpolEdInit(){
  cpolEdSrc=false;cpolEdRange=null;
  const a=cpolEdArea();if(!a)return;
  try{document.execCommand('defaultParagraphSeparator',false,'p');}catch(e){}
  a.addEventListener('paste',function(e){
    const cd=e.clipboardData;if(!cd)return;
    e.preventDefault();
    const h=cd.getData('text/html');
    if(h)document.execCommand('insertHTML',false,polCleanHTML(h));
    else document.execCommand('insertText',false,cd.getData('text/plain'));
  });
  a.addEventListener('input',function(){cpolEdMark(false);cpolEdStatus();});
  a.addEventListener('keyup',cpolEdStatus);
  a.addEventListener('mouseup',cpolEdStatus);
  a.addEventListener('focus',cpolEdStatus);
  cpolEdStatus();
}
/* A required-field mark for the editor: form-errors.js reads inputs and
   selects, so the editable area marks itself. */
function cpolEdMark(on){const e=document.getElementById('cpol-ed');if(e)e.classList.toggle('is-err',!!on);}
function cpolEdCmd(cmd){
  if(cpolEdSrc)return;
  const a=cpolEdArea();if(!a)return;
  a.focus();document.execCommand(cmd,false,null);
  cpolEdStatus();
}
function cpolEdBlock(tag){
  cpolEdMenuClose();
  const a=cpolEdArea();if(!a||cpolEdSrc)return;
  a.focus();document.execCommand('formatBlock',false,'<'+tag+'>');
  cpolEdStatus();
}
/* The element the caret is in, if it is inside the editor. */
function cpolEdNode(){
  const s=window.getSelection(),a=cpolEdArea();
  if(!s||!s.rangeCount||!a)return null;
  let n=s.getRangeAt(0).startContainer;
  if(n.nodeType===3)n=n.parentNode;
  return a.contains(n)?n:null;
}
const CPOL_BLOCK_NAME={P:'Paragraph',H2:'Heading',H3:'Subheading',BLOCKQUOTE:'Quote'};
function cpolEdStatus(){
  const a=cpolEdArea();if(!a)return;
  const path=[],n0=cpolEdNode();
  let blk='P';
  for(let n=n0;n&&n!==a;n=n.parentNode){
    path.unshift(n.tagName.toLowerCase());
    if(CPOL_BLOCK_NAME[n.tagName])blk=n.tagName;
  }
  const pe=document.getElementById('cpol-ed-path');if(pe)pe.textContent=cpolEdSrc?'html':(path.join(' › ')||'p');
  const f=document.querySelector('#cpol-ed-fmt span');if(f)f.textContent=CPOL_BLOCK_NAME[blk]||'Paragraph';
  const words=cpolText(a.innerHTML).split(' ').filter(Boolean).length;
  const we=document.getElementById('cpol-ed-words');if(we)we.textContent=words?polPlural(words,'word'):'';
  ['bold','italic','underline','insertUnorderedList','insertOrderedList'].forEach(function(c){
    const btn=document.querySelector('.cpol-ed-btn[data-cmd="'+c+'"]');
    if(btn){let on=false;try{on=n0&&document.queryCommandState(c);}catch(e){}btn.classList.toggle('is-on',!!on);}
  });
}
// ── Menus (text style, table) ──
function cpolEdMenu(k){
  const m=document.getElementById('cpol-ed-menu-'+k);if(!m||cpolEdSrc)return;
  const open=!m.classList.contains('is-open');
  cpolEdMenuClose();
  if(open){
    m.classList.add('is-open');
    setTimeout(function(){document.addEventListener('mousedown',cpolEdMenuAway);},0);
  }
}
function cpolEdMenuAway(e){if(!e.target.closest('.cpol-ed-menu-wrap'))cpolEdMenuClose();}
function cpolEdMenuClose(){
  document.querySelectorAll('.cpol-ed-menu.is-open').forEach(function(m){m.classList.remove('is-open');});
  document.removeEventListener('mousedown',cpolEdMenuAway);
}
// ── Tables ──
function cpolEdTable(op){
  cpolEdMenuClose();
  const a=cpolEdArea();if(!a||cpolEdSrc)return;
  a.focus();
  const n=cpolEdNode(),cell=n&&n.closest('td,th'),tbl=n&&n.closest('table');
  if(op==='insert'){
    const row=function(tag){return '<tr>'+[1,2,3].map(function(){return '<'+tag+'><br></'+tag+'>';}).join('')+'</tr>';};
    document.execCommand('insertHTML',false,'<table><thead>'+row('th')+'</thead><tbody>'+row('td')+row('td')+'</tbody></table><p><br></p>');
    cpolEdStatus();return;
  }
  if(!cell||!tbl){showToast('Place the cursor in a table first','info');return;}
  const tr=cell.parentNode,ci=Array.prototype.indexOf.call(tr.children,cell);
  if(op==='row'){
    const nr=document.createElement('tr');
    Array.prototype.forEach.call(tr.children,function(){const td=document.createElement('td');td.innerHTML='<br>';nr.appendChild(td);});
    if(tr.parentNode.tagName==='THEAD'){const tb=tbl.tBodies[0]||tbl.appendChild(document.createElement('tbody'));tb.insertBefore(nr,tb.firstChild);}
    else tr.parentNode.insertBefore(nr,tr.nextSibling);
  }else if(op==='col'){
    Array.prototype.forEach.call(tbl.rows,function(r){
      const ref=r.children[ci],c=document.createElement(r.parentNode.tagName==='THEAD'?'th':'td');c.innerHTML='<br>';
      r.insertBefore(c,ref?ref.nextSibling:null);
    });
  }else if(op==='delrow'){
    tr.remove();if(!tbl.rows.length)tbl.remove();
  }else if(op==='delcol'){
    Array.prototype.forEach.call(tbl.rows,function(r){if(r.children[ci])r.children[ci].remove();});
    if(!tbl.rows[0]||!tbl.rows[0].children.length)tbl.remove();
  }else if(op==='del'){
    tbl.remove();
  }
  cpolEdStatus();
}
// ── Links ──
function cpolEdLinkOpen(){
  if(cpolEdSrc)return;
  const s=window.getSelection();
  cpolEdRange=s&&s.rangeCount&&cpolEdNode()?s.getRangeAt(0).cloneRange():null;
  const n=cpolEdNode(),an=n&&n.closest('a');
  const bar=document.getElementById('cpol-ed-link'),inp=document.getElementById('cpol-ed-url');
  bar.hidden=false;inp.value=an?an.getAttribute('href')||'':'';inp.focus();
}
function cpolEdLinkClose(){const bar=document.getElementById('cpol-ed-link');if(bar)bar.hidden=true;cpolEdRange=null;}
function cpolEdRestore(){
  const a=cpolEdArea();a.focus();
  if(cpolEdRange){const s=window.getSelection();s.removeAllRanges();s.addRange(cpolEdRange);}
}
function cpolEdLinkApply(){
  let url=(document.getElementById('cpol-ed-url').value||'').trim();
  if(!url){cpolEdLinkRemove();return;}
  if(!/^(https?:|mailto:)/i.test(url))url=(/@/.test(url)&&!/\//.test(url)?'mailto:':'https://')+url;
  cpolEdRestore();
  const s=window.getSelection();
  if(!s.rangeCount||s.isCollapsed){
    const n=cpolEdNode(),an=n&&n.closest('a');
    if(an)an.setAttribute('href',url);
    else document.execCommand('insertHTML',false,'<a href="'+attrSafe(url)+'">'+sbEsc(url)+'</a>');
  }else document.execCommand('createLink',false,url);
  cpolEdLinkClose();cpolEdStatus();
}
function cpolEdLinkRemove(){
  cpolEdRestore();
  const n=cpolEdNode(),an=n&&n.closest('a');
  if(an){const r=document.createRange();r.selectNodeContents(an);const s=window.getSelection();s.removeAllRanges();s.addRange(r);}
  document.execCommand('unlink',false,null);
  cpolEdLinkClose();cpolEdStatus();
}
// ── Source view and full screen ──
function cpolEdSource(){
  const a=cpolEdArea(),src=document.getElementById('cpol-ed-source'),ed=document.getElementById('cpol-ed');
  if(!a||!src)return;
  cpolEdMenuClose();cpolEdLinkClose();
  cpolEdSrc=!cpolEdSrc;
  if(cpolEdSrc){
    src.value=a.innerHTML.replace(/(<\/(p|h2|h3|ul|ol|li|table|tr|blockquote)>)/gi,'$1\n');
    src.style.height=a.offsetHeight+'px';
  }else{
    a.innerHTML=polCleanHTML(src.value);
  }
  a.hidden=cpolEdSrc;src.hidden=!cpolEdSrc;
  ed.classList.toggle('is-src',cpolEdSrc);
  document.getElementById('cpol-ed-src-btn').classList.toggle('is-on',cpolEdSrc);
  (cpolEdSrc?src:a).focus();
  cpolEdStatus();
}
function cpolEdFullToggle(){
  const ed=document.getElementById('cpol-ed'),btn=document.getElementById('cpol-ed-full-btn');if(!ed)return;
  cpolEdFull=!cpolEdFull;
  ed.classList.toggle('is-full',cpolEdFull);
  document.body.classList.toggle('cpol-ed-noscroll',cpolEdFull);
  btn.innerHTML=cpolEdIco(cpolEdFull?'shrink':'full');
  btn.title=cpolEdFull?'Exit full screen':'Full screen';
  btn.classList.toggle('is-on',cpolEdFull);
  (cpolEdSrc?document.getElementById('cpol-ed-source'):cpolEdArea()).focus();
}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&cpolEdFull)cpolEdFullToggle();});

// ── Wiring ──
Object.assign(supportPageMeta,{
  'company-policies':{title:'Company Policies',context:'Company Policies',filters:[],columns:[],rows:[]}
});
if(typeof LP_ROW_PREFIX!=='undefined')LP_ROW_PREFIX['company-policies']='cpol';
/* The row's status pill (js/row-logs.js): the same moves, comment and save as
   the panel's Logs tab. rlRegister is defined by row-logs.js, which loads
   after this file, so the registration waits for the page. */
document.addEventListener('DOMContentLoaded',function(){
  if(typeof rlRegister!=='function')return;
  rlRegister('company-policies',{pre:'cpol',
    rec:function(id){return polRec(Number(id));},
    status:function(r){return r.status;},
    moves:function(r){return cpolMoves(r);},
    label:function(v){return CPOL_MOVE_LABELS[v]||v;},
    save:function(id){cpolSaveLog(Number(id));},
    count:function(r){return (r.logs||[]).length;},
    open:function(id){openCpolSidebar(Number(id));},
    logs:function(id){openCpolSidebar(Number(id),'logs');},
    sub:function(r){return polKey(r)+' &middot; '+sbEsc(r.name);}});
});
