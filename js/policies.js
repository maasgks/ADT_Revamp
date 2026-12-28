/* ══ POLICIES ════════════════════════════════════════════════════════════════
   Governance → Policies (page 'policies'). The company's written policies,
   and who has read and accepted them.

     · Company Policies (HR Docs)        — where HR writes, publishes and
       archives them (js/company-policies.js).
     · Policies (sidebar)                — what the signed-in person reads:
       a card per Published policy, Pending until they accept it. A card opens
       the policy as a document page; accepting needs the acknowledgement
       ticked, so nobody accepts by a stray click.
     · Employees → panel → Policy tab   — each person's status on every
       policy (polEmpTabHTML, js/pages.js).

   ONE RECORD OF ACCEPTANCE, polAcks[policyId][empId] = {ver, at}. Every view
   reads it, so accepting on the Policies page is what HR sees on the
   employee's Policy tab.

   ACCEPTANCE IS PER VERSION. When a policy's text changes its version goes up
   (1.2 → 1.3), and everyone who accepted the old text is Pending
   again, with the version they did accept shown beside it. A policy with
   Acceptance Required = No is for reading only: no checkbox, nothing owed.

   THE CONTENT IS PLAIN TEXT with two marks, so HR can write it in a textarea:
   a line starting "## " is a section heading, a line starting "- " is a
   bullet. Blank lines separate paragraphs (polDocHTML). */

// ── Vocabulary ──
const POL_CATS=['HR','Conduct','Security & Data','Finance','Benefits','Health & Safety'];
const POL_ICO={
  doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15l2 2 4-4"/></svg>',
  bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>'
};

// ── Seed data ──
function polSeed(id,name,cat,ver,eff,req,summary,content,status,by,at){
  return {id:id,key:id,name:name,cat:cat,version:ver,effective:eff,required:req,summary:summary,content:content,
    status:status,createdBy:by,createdAt:at};
}
const policiesData=[
  polSeed(11,'Medical Insurance Policy','Benefits','1.0','2026-04-01',false,
    'Who is covered by the group health plan, what it pays for and how to claim.',
    '## Purpose\nThe company provides group medical insurance so that employees and their families can get treatment without worrying about the cost.\n\n## Who is covered\n- Every full-time employee, from their date of joining\n- Their spouse and up to two children\n- Parents, if the employee opts in during the enrolment window\n\n## What it pays for\nHospitalisation, day-care procedures and pre- and post-hospitalisation expenses up to the sum insured. Outpatient visits are not covered.\n\n## How to claim\nUse a network hospital for cashless treatment. For any other hospital, submit the bills to HR within 30 days of discharge.',
    'Published','Priya Sharma','2 Mar 2026 | 10:00:00 AM'),
  polSeed(10,'Company Holiday Policy','HR','1.1','2026-01-01',true,
    'How the yearly holiday list is set, and what happens when you work on a holiday.',
    '## Purpose\nThis policy explains how public holidays are decided for each office and how work on a holiday is compensated.\n\n## The holiday list\nHR publishes the list for every branch before the year starts. It includes national holidays, regional holidays and up to two optional holidays you can pick yourself.\n\n## Working on a holiday\n- Your manager must approve it in advance\n- You earn a compensatory day off, to be used within 60 days\n- Contractors are paid for the day at their usual rate\n\n## Changes\nIf a holiday moves because the government changes the date, HR updates the list and tells everyone at least a week ahead.',
    'Published','Priya Sharma','10 Dec 2025 | 09:30:00 AM'),
  polSeed(9,'Probation Period Policy','HR','1.0','2025-10-01',true,
    'How long probation lasts, how it is reviewed and what changes once you are confirmed.',
    '## Purpose\nProbation gives a new employee and the company time to make sure the role is the right fit.\n\n## Length\nProbation lasts six months from the date of joining. It can be extended once, by up to three months, if the review needs more time.\n\n## Review\n- Your manager meets you at the end of months one, three and five\n- The final review recommends confirmation, extension or separation\n- HR confirms the outcome in writing\n\n## During probation\nThe notice period is 15 days on either side. Earned leave accrues from day one but can be taken only after confirmation.',
    'Published','Priya Sharma','15 Sep 2025 | 11:00:00 AM'),
  polSeed(8,'Expenses Policy','Finance','2.0','2026-07-01',true,
    'What you can claim for work spending, the limits, and the proof Finance needs.',
    '## Purpose\nThis policy makes sure money spent on company work is reimbursed fairly and quickly.\n\n## What you can claim\n- Travel and stay for approved business trips\n- Client meals, with the names of everyone present\n- Internet and phone costs up to your monthly limit\n\n## Limits\nEvery category has a capping limit. Anything above it needs your manager\'s approval before you spend it.\n\n## Proof\nAttach an itemised bill for every line. Claims must be filed within 30 days of the spend; older claims are not paid.\n\n## Misuse\nA false or inflated claim is treated as misconduct under the Code of Conduct.',
    'Published','Meera Iyer','20 Jun 2026 | 03:15:00 PM'),
  polSeed(7,'Sexual Harassment Policy','Conduct','1.2','2025-08-01',true,
    'Our zero-tolerance stance, what counts as harassment, and how to raise a complaint safely.',
    '## Our commitment\nEveryone has the right to work without harassment. The company does not tolerate sexual harassment of any kind, by anyone, in any place connected with work.\n\n## What it includes\n- Unwelcome physical contact or advances\n- Requests for sexual favours\n- Sexually coloured remarks, images or messages\n- Any conduct that makes the workplace hostile or intimidating\n\n## Raising a complaint\nWrite to the Internal Committee within three months of the incident. The Committee keeps the complaint confidential and completes its inquiry within 90 days.\n\n## No retaliation\nNobody may be treated worse for raising a complaint or helping an inquiry. Retaliation is itself misconduct.',
    'Published','Priya Sharma','1 Aug 2025 | 09:00:00 AM'),
  polSeed(6,'Employee Code of Conduct','Conduct','3.0','2026-01-15',true,
    'How we expect everyone to behave with colleagues, clients and the company\'s property.',
    '## Purpose\nThe Code sets out the behaviour expected from everyone who works with us.\n\n## Respect\nTreat colleagues, clients and partners with courtesy. Discrimination, bullying and abuse are not accepted.\n\n## Integrity\n- Be honest in your work, your records and your claims\n- Declare any conflict of interest to your manager\n- Do not accept gifts above the value set by Finance\n\n## Company property\nUse laptops, accounts and data only for work, and return everything when you leave.\n\n## Breaches\nA breach of the Code can lead to a warning, suspension or dismissal, depending on how serious it is.',
    'Published','Priya Sharma','5 Jan 2026 | 10:30:00 AM'),
  polSeed(5,'Medal Policy','HR','1.0','2025-06-01',false,
    'How the yearly recognition awards are nominated and decided.',
    '## Purpose\nThe medal programme recognises people who go beyond their role.\n\n## Nominations\nAny employee can nominate a colleague once a quarter, with a short note on what they did.\n\n## Selection\nA panel of three managers from different teams picks the winners each quarter. Winners receive a medal, a certificate and a gift voucher.',
    'Archived','Meera Iyer','20 May 2025 | 04:00:00 PM'),
  polSeed(4,'Company Data Protection Policy','Security & Data','2.1','2026-03-01',true,
    'How personal and client data is collected, stored, shared and deleted.',
    '## Purpose\nWe hold personal data about employees, clients and their staff. This policy keeps it safe and lawful.\n\n## Collecting data\nCollect only what the task needs, and tell the person why you are collecting it.\n\n## Storing data\n- Keep it only in approved systems, never on personal devices\n- Lock your screen whenever you step away\n- Share it only with people who need it for their work\n\n## Breaches\nReport a lost device or a suspected leak to IT within one hour. Do not try to investigate it yourself.\n\n## Deleting data\nData is deleted when the retention period ends, as set out in the retention schedule.',
    'Published','Shaun Test1','15 Feb 2026 | 02:00:00 PM'),
  polSeed(3,'Key Control Policy','Security & Data','1.0','2025-11-01',true,
    'Who may hold office keys and access cards, and what to do if one is lost.',
    '## Purpose\nThis policy controls physical access to our offices and secure rooms.\n\n## Issuing\nFacilities issues keys and access cards on the manager\'s request, and records who holds each one.\n\n## Your responsibilities\n- Never lend your card or key to anyone\n- Do not hold doors open for people you do not know\n- Return everything on your last working day\n\n## Loss\nReport a lost key or card to Facilities the same day so it can be blocked.',
    'Published','Shaun Test1','20 Oct 2025 | 12:00:00 PM'),
  polSeed(2,'Code of Ethics Policy','Conduct','1.4','2025-09-01',true,
    'The principles behind our decisions, and where to go when something feels wrong.',
    '## Purpose\nOur code of ethics guides decisions where the rules do not give a clear answer.\n\n## Our principles\n- Respect for others\n- Integrity and honesty\n- Fairness in every decision\n- Following the law, always\n- Taking responsibility for our work\n\n## Speaking up\nIf you see something that breaks this code, tell your manager or HR. You can also report it anonymously. We will not tolerate retaliation against anyone who speaks up in good faith.',
    'Published','Priya Sharma','25 Aug 2025 | 10:00:00 AM'),
  polSeed(1,'Exit Policy','HR','1.3','2025-07-01',true,
    'How to resign, the notice period, the handover and the full and final settlement.',
    '## Purpose\nThis policy makes leaving the company clear and fair for everyone.\n\n## Resigning\nSubmit your resignation in writing to your manager and HR. The date HR receives it is the start of your notice period.\n\n## Notice period\n- 30 days for confirmed employees\n- 15 days during probation\n- It can be shortened only with your manager\'s and HR\'s approval\n\n## Handover\nHand over your work, documents and passwords to the person your manager names, and return all company property.\n\n## Settlement\nYour full and final settlement is paid within 45 days of your last working day, after the clearance form is signed off.',
    'Published','Priya Sharma','1 Jul 2025 | 09:00:00 AM')
];

/* Who acceptance is asked of: every employee who is not Inactive, direct and
   global alike, held by employee ID. Given a policy, only the people in its
   Audience (Company Policies, js/company-policies.js). */
const POL_AUD_ALL='All Employees',POL_AUD_DIRECT='Direct Employees',POL_AUD_GLOBAL='Global Employees';
function polPeople(p){
  const de=typeof directEmpData!=='undefined'?directEmpData:[],ge=typeof globalEmpData!=='undefined'?globalEmpData:[];
  const all=de.concat(ge).filter(function(e){return e.status!=='Inactive';});
  return p?all.filter(function(e){return polInAud(p,e);}):all;
}
/* The audience is everyone, one of the two employee lists, or a department. */
function polInAud(p,e){
  const aud=p.audience||POL_AUD_ALL;
  if(aud===POL_AUD_ALL)return true;
  if(aud===POL_AUD_DIRECT)return typeof directEmpData!=='undefined'&&directEmpData.indexOf(e)>=0;
  if(aud===POL_AUD_GLOBAL)return typeof globalEmpData!=='undefined'&&globalEmpData.indexOf(e)>=0;
  return e.dept===aud;
}
/* The signed-in person, as an employee record. */
function polMe(){return polPeople().find(function(e){return e.name===CURRENT_USER;})||null;}
const polAcks={};
/* Seed: most people have accepted most policies, a few have not - and the
   signed-in person has five still to accept, so My Policies has work on it. */
(function(){
  const meOwes={1:1,3:1,6:1,8:1,10:1};
  policiesData.forEach(function(p){
    polAcks[p.id]={};
    if(!p.required)return;
    polPeople().forEach(function(e,i){
      if(e.name===CURRENT_USER?meOwes[p.id]:(i*7+p.id*3)%5===0)return;
      const day=2+((i*3+p.id)%25);
      polAcks[p.id][e.empId]={ver:p.version,at:day+' Nov 2026 | '+String(9+(i%8)).padStart(2,'0')+':'+String((i*13)%60).padStart(2,'0')+':00 AM'};
    });
  });
})();

// ── Derived values ──
function polRec(id){return policiesData.find(function(p){return p.id===id;})||null;}
function polKey(p){return 'POL-'+String(p.key).padStart(3,'0');}
/* What employees see: Published only. Drafts and Archived stay with HR. */
function polLive(){return policiesData.filter(function(p){return p.status==='Published';});}
/* Published, and for this person (all of them when nobody is signed in as an employee). */
function polLiveFor(e){return polLive().filter(function(p){return !e||polInAud(p,e);});}
function polPlural(n,one,many){return n+' '+(n===1?one:(many||one+'s'));}
/* Where one person stands on one policy. Outside its audience nothing is owed. */
function polAckOf(p,empId){
  if(!p.required)return {state:'Not Required'};
  const e=polPeople().find(function(x){return x.empId===empId;});
  if(e&&!polInAud(p,e))return {state:'Not Required'};
  const a=(polAcks[p.id]||{})[empId];
  if(a&&a.ver===p.version)return {state:'Accepted',at:a.at,ver:a.ver};
  return {state:'Pending',was:a?a.ver:''};
}
function polTally(p){
  const ppl=polPeople(p),done=ppl.filter(function(e){return polAckOf(p,e.empId).state==='Accepted';}).length;
  return {done:done,total:ppl.length};
}
function polAckBadge(st){
  const tone=st==='Accepted'?'ok':st==='Pending'?'wait':'idle';
  return '<span class="lp-status-badge tone-'+tone+'">'+st+'</span>';
}
function polWhen(at){return String(at||'').split(' | ')[0];}
function polDate(iso){return iso?cdLabel(iso):'—';}

/* The policy text as a document. A policy written in the Company Policies
   editor carries formatted HTML (p.html), shown as written; the older ones
   are plain text with "## " headings and "- " bullets. */
function polDocHTML(p){
  const head='<div class="adt-doc-page pol-doc">'
    +'<div class="adt-doc-header"><div><div class="adt-doc-brand">'+sbEsc(p.name)+'</div>'
      +'<div class="adt-doc-brand-sub">'+sbEsc(p.cat||'Company')+' policy</div></div>'
      +'<div><div class="adt-doc-title">'+polKey(p)+' · Version '+sbEsc(p.version)+'</div><div class="adt-doc-meta">Effective '+polDate(p.effective)+'</div></div></div>';
  if(p.html!=null)return head+'<div class="adt-doc-section pol-rich">'+polCleanHTML(p.html)+'</div></div>';
  const blocks=[];let cur=null;
  const flushList=function(){if(cur&&cur.ul.length){cur.html+='<ul class="pol-doc-ul">'+cur.ul.map(function(t){return '<li>'+sbEsc(t)+'</li>';}).join('')+'</ul>';cur.ul=[];}};
  String(p.content||'').split('\n').forEach(function(raw){
    const line=raw.trim();
    if(/^##\s+/.test(line)){flushList();cur={title:line.replace(/^##\s+/,''),html:'',ul:[]};blocks.push(cur);return;}
    if(!cur){cur={title:'',html:'',ul:[]};blocks.push(cur);}
    if(/^-\s+/.test(line)){cur.ul.push(line.replace(/^-\s+/,''));return;}
    flushList();
    if(line)cur.html+='<p class="adt-doc-clause">'+sbEsc(line)+'</p>';
  });
  flushList();
  return head
    +blocks.map(function(b){return '<div class="adt-doc-section">'+(b.title?'<div class="adt-doc-section-title">'+sbEsc(b.title)+'</div>':'')+b.html+'</div>';}).join('')
    +'</div>';
}
/* Plain-text content as editor HTML, so an older policy opens in the editor
   looking the way it reads. */
function polTextToHTML(text){
  const out=[];let ul=[];
  const flush=function(){if(ul.length){out.push('<ul>'+ul.join('')+'</ul>');ul=[];}};
  String(text||'').split('\n').forEach(function(raw){
    const line=raw.trim();
    if(/^##\s+/.test(line)){flush();out.push('<h2>'+sbEsc(line.replace(/^##\s+/,''))+'</h2>');return;}
    if(/^-\s+/.test(line)){ul.push('<li>'+sbEsc(line.replace(/^-\s+/,''))+'</li>');return;}
    flush();
    if(line)out.push('<p>'+sbEsc(line)+'</p>');
  });
  flush();
  return out.join('');
}
/* Only the formatting the editor makes survives: no scripts, no event
   handlers, no styles, links kept to http(s) and mailto. */
const POL_TAGS={P:1,BR:1,B:1,STRONG:1,I:1,EM:1,U:1,UL:1,OL:1,LI:1,H2:1,H3:1,A:1,TABLE:1,THEAD:1,TBODY:1,TR:1,TD:1,TH:1,BLOCKQUOTE:1,DIV:1,SPAN:1};
function polCleanHTML(html){
  const box=document.createElement('div');box.innerHTML=String(html||'');
  (function walk(node){
    Array.prototype.slice.call(node.childNodes).forEach(function(n){
      if(n.nodeType===3)return;
      if(n.nodeType!==1){n.remove();return;}
      if(!POL_TAGS[n.tagName]){
        if(/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|svg|SVG)$/.test(n.tagName)){n.remove();return;}
        while(n.firstChild)node.insertBefore(n.firstChild,n);n.remove();return walk(node);
      }
      Array.prototype.slice.call(n.attributes).forEach(function(a){
        const keep=(n.tagName==='A'&&a.name==='href'&&/^(https?:|mailto:)/i.test(a.value.trim()))
          ||((n.tagName==='TD'||n.tagName==='TH')&&(a.name==='colspan'||a.name==='rowspan'));
        if(!keep)n.removeAttribute(a.name);
      });
      if(n.tagName==='A'){n.setAttribute('target','_blank');n.setAttribute('rel','noopener');}
      walk(n);
    });
  })(box);
  return box.innerHTML;
}

// ══ POLICIES PAGE ═════════════════════════════════════════════════════════
/* A card per Published policy in the signed-in person's audience. The tiles filter by where the signed-in person
   stands (Pending / Accepted), as a listing's status tiles do; the search
   box finds a policy by name, category or summary. Pending cards come first. */
let mpQ='',mpStateF='',mpReadId=null,mpAgree=false;
function mpRows(){
  const me=polMe(),n=String(mpQ||'').trim().toLowerCase();
  return polLiveFor(me).map(function(p){return {p:p,a:polAckOf(p,me?me.empId:'')};})
    .filter(function(x){
      if(mpStateF&&x.a.state!==mpStateF)return false;
      return !n||lpSearchMatch(n,x.p);
    })
    .sort(function(x,y){return (x.a.state==='Pending'?0:1)-(y.a.state==='Pending'?0:1);});
}
function mpToggleStat(v){mpStateF=mpStateF===v?'':v;renderADTPage();}
function applyMpFilters(){mpQ=lpSearchValue('mp-f-q');renderADTPage();}
function resetMpFilters(){mpQ='';mpStateF='';renderADTPage();}
function buildPoliciesHTML(){
  const me=polMe(),all=polLiveFor(me).map(function(p){return polAckOf(p,me?me.empId:'').state;});
  const count=function(s){return all.filter(function(x){return x===s;}).length;};
  const rows=mpRows();
  const stat=function(s){
    return '<div class="listing-stat'+(mpStateF===s?' stat-selected':'')+'" onclick="mpToggleStat(\''+s+'\')">'
      +'<div class="listing-stat-count" style="color:var(--st-'+(s==='Pending'?'wait':'ok')+'-fg)">'+count(s)+'</div><div class="listing-stat-label">'+s+'</div></div>';
  };
  const owe=count('Pending');
  return '<div class="lp-page">'
    +dashboardBackHTML()
    +'<div class="exp-top mp-top" style="display:flex;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:4px">'
    +'<div class="lp-filter-bar" style="flex:1;min-width:0;padding:0">'
    +'<div class="lp-filter-bar-label">Select Filter</div>'
    +'<div class="lp-filter-bar-row">'
    +lpSearchField('mp-f-q',mpQ,'Search policies','applyMpFilters()')
    +clearFiltersBtn([mpQ,mpStateF],'resetMpFilters()')
    +'<button class="lp-pill-search" onclick="applyMpFilters()">Search</button>'
    +'</div>'
    +(owe?'<div class="mp-owe">'+POL_ICO.bell+'<span>'+polPlural(owe,'policy needs','policies need')+' your acceptance.</span></div>':'')
    +'</div>'
    +'<div class="listing-stats">'+['Pending','Accepted'].map(stat).join('')+'</div></div>'
    +(rows.length?'<div class="mp-grid">'+rows.map(function(x){return mpCardHTML(x.p,x.a);}).join('')+'</div>'
      :'<div class="lp-table-card mp-empty">No policies match this filter.</div>')
    +'</div>'
    +(mpReadId?buildPolReaderHTML():'');
}
function mpCardHTML(p,a){
  const owe=a.state==='Pending';
  const foot=a.state==='Accepted'?'Accepted '+polWhen(a.at)
    :a.state==='Not Required'?'For your information'
    :(a.was?'Updated - you accepted v'+a.was:'Effective '+polDate(p.effective));
  return '<div class="mp-card'+(owe?' is-owed':'')+'" role="button" tabindex="0" onclick="mpOpen('+p.id+')" onkeydown="if(event.key===\'Enter\')mpOpen('+p.id+')">'
    +'<div class="mp-card-top"><span class="mp-card-ico">'+POL_ICO.doc+'</span>'
      +'<span class="mp-card-cat">'+sbEsc(p.cat||'Policy')+'</span>'
      +(a.state==='Not Required'?'':polAckBadge(a.state))+'</div>'
    +'<div class="mp-card-name">'+sbEsc(p.name)+'</div>'
    +'<div class="mp-card-sum">'+sbEsc(p.summary)+'</div>'
    +'<div class="mp-card-meta">Version '+p.version+' <i>&middot;</i> '+foot+'</div>'
    +'<div class="mp-card-foot">'
      +'<button type="button" class="'+(owe?'ep-save-btn':'btn-outline')+' mp-card-btn" onclick="event.stopPropagation();mpOpen('+p.id+')">'+(owe?'Read &amp; Accept':'Read Policy')+'</button></div>'
    +'</div>';
}

// ── The reader: the policy as a document page, acceptance at its foot ──
function mpOpen(id){mpReadId=id;mpAgree=false;renderADTPage();}
function mpClose(){mpReadId=null;mpAgree=false;renderADTPage();}
function mpAgreeToggle(el){
  mpAgree=!!el.checked;
  const b=document.getElementById('mp-accept');if(b)b.disabled=!mpAgree;
}
function buildPolReaderHTML(){
  const p=polRec(mpReadId),me=polMe();if(!p)return '';
  const a=polAckOf(p,me?me.empId:'');
  let foot;
  if(a.state==='Pending'){
    foot='<div class="mp-ack">'
      +(a.was?'<div class="mp-ack-note">This policy changed since you accepted version '+a.was+'. Please read it again.</div>':'')
      +'<label class="hdoc-check"><input type="checkbox" id="mp-agree" onchange="mpAgreeToggle(this)"'+(mpAgree?' checked':'')+'><span>I have read and understood this policy, and I agree to follow it.</span></label></div>'
      +'<div class="ct-modal-btns"><button class="ep-cancel-btn" onclick="mpClose()">Cancel</button>'
      +'<button class="ep-save-btn" id="mp-accept" onclick="mpAccept('+p.id+')"'+(mpAgree?'':' disabled')+'>Accept Policy</button></div>';
  }else{
    foot='<div class="mp-ack"><div class="mp-ack-done tone-'+(a.state==='Accepted'?'ok':'idle')+'">'
      +(a.state==='Accepted'?'You accepted version '+a.ver+' on '+polWhen(a.at)+'.':'Acceptance is not required for this policy.')+'</div></div>'
      +'<div class="ct-modal-btns"><button class="ep-save-btn" onclick="mpClose()">Done</button></div>';
  }
  return '<div class="ct-modal-overlay">'
    +'<div class="ct-modal ct-modal--form hdoc-modal-wide mp-reader" onclick="event.stopPropagation()">'
    +'<div class="ct-modal-hdr"><span class="ct-modal-title">'+sbEsc(p.name)+'</span>'
      +'<button class="ct-modal-close" onclick="mpClose()">'+AX_ICO.x+'</button></div>'
    +'<p class="ct-modal-sub">'+sbEsc(p.summary)+'</p>'
    +'<div class="mp-doc">'+polDocHTML(p)+'</div>'
    +'<div class="ct-modal-foot mp-foot">'+foot+'</div>'
    +'</div></div>';
}
function mpAccept(id){
  const p=polRec(id),me=polMe();if(!p||!me)return;
  if(!mpAgree){showToast('Tick the acknowledgement first','error');return;}
  (polAcks[p.id]=polAcks[p.id]||{})[me.empId]={ver:p.version,at:axStamp()};
  mpReadId=null;mpAgree=false;
  renderADTPage();
  showToast('Policy accepted','success',p.name+' · version '+p.version+'.');
}

// ══ EMPLOYEES PANEL → Policies tab ════════════════════════════════════════
function polEmpTabHTML(emp){
  const list=polLiveFor(emp).filter(function(p){return p.required;});
  const rows=list.map(function(p){return {p:p,a:polAckOf(p,emp.empId)};})
    .sort(function(x,y){return (x.a.state==='Pending'?0:1)-(y.a.state==='Pending'?0:1);});
  const done=rows.filter(function(x){return x.a.state==='Accepted';}).length;
  if(emp.status==='Inactive')return '<div class="lp-wf-empty">Inactive employees are not asked to accept policies.</div>';
  return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Policy</span><span class="ax-count">'+done+' of '+rows.length+' accepted</span></div>'
    +'<div class="sb-hist-wrap"><table class="ax-hist pol-ack-table"><thead><tr><th>S. No</th><th>Policies</th><th>Status</th><th>Accepted On</th></tr></thead><tbody>'
    +rows.map(function(x,i){
      return '<tr><td>'+(i+1)+'</td><td><b>'+sbEsc(x.p.name)+'</b><div class="ax-sub">'+sbEsc(x.p.cat)+' &middot; v'+x.p.version+'</div></td>'
        +'<td>'+polAckBadge(x.a.state)+(x.a.was?'<div class="ax-sub">accepted v'+x.a.was+'</div>':'')+'</td>'
        +'<td>'+(x.a.at?polWhen(x.a.at):'—')+'</td></tr>';
    }).join('')+'</tbody></table></div>';
}

// ── Wiring ──
Object.assign(supportPageMeta,{
  'policies':{title:'Policies',context:'Policies',filters:[],columns:[],rows:[]}
});
