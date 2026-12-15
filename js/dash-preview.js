/* ══ DASHBOARD PREVIEW SWITCHES (profile menu) ═════════════════════════════
   Two demo switches for the employee dashboard, so its states can be shown
   without editing data:

     tracker        on  the onboarding tracker is shown (lifecycle running)
                    off onboarding is complete: no tracker, and its rows leave
                        Action Required
     announcements  on  the posts from HR and the manager
                    off none posted: the "all caught up" state

   The state itself lives with its module (empTrackerShow in
   employee-lifecycle.js, annShow in announcements.js), so a later visit to
   the dashboard renders the chosen state. This file only flips it, keeps the
   menu rows in step, and plays the change on the dashboard if it is open. */

const DP_ITEMS={
  tracker:{
    get:function(){return empTrackerShow;},
    set:function(v){empTrackerShow=v;},
    apply:function(){
      const host=document.getElementById('emp-life-dash');
      if(!host)return;
      host.classList.toggle('is-off',!empTrackerShow);
      empDashActionRows(host.closest('#employee-view'),true);
    }
  },
  announcements:{
    get:function(){return annShow;},
    set:function(v){annShow=v;},
    apply:function(){if(document.getElementById('emp-ann-dash'))annSwap();}
  },
  /* reqdocs      on  the Dashboard opens with the Upload required documents
                      popup (js/req-docs-popup.js)
                  off the Dashboard opens as usual */
  reqdocs:{
    get:function(){return rdShow;},
    set:function(v){rdShow=v;rdLater=false;},
    apply:function(){if(page==='dashboard')rdRender();}
  },
  /* noleave      on  Apply Application: Sick and Paid Leave at 0 left, Casual
                      at 1, so Submit shows the "not enough leave" popup
                      (js/apply-application.js, AA_NOLEAVE_LEFT)
                  off the real balances */
  noleave:{
    get:function(){return aaNoLeave;},
    set:function(v){aaNoLeave=v;},
    apply:function(){if(page==='apply-application')aaRefreshBal();}
  },
  /* empty        on  every dashboard (all roles) as a brand-new account with
                      no data would see it - see DASHBOARD EMPTY STATES below
                  off the sample data */
  empty:{
    get:function(){return dpEmptyOn;},
    set:function(v){dpEmptyOn=v;},
    apply:function(){dpEmptyApply();}
  }
};

/* ══ DASHBOARD EMPTY STATES ═══════════════════════════════════════════════════
   The rule, the same on every dashboard:

     metric cards            stay, and read 0 (a value that is not a count,
                             such as "Apr" on Latest Payslip, reads "-"); the
                             line under the number says "No data yet"
     full-width sections     are not shown at all - an empty strip across the
                             whole page says nothing (Action Required, the
                             onboarding tracker, Birthdays & Anniversaries,
                             Contract Pipeline, Pending Entities, Entity Setup,
                             the Compliance listing)
     half-width sections     (two side by side) keep their header and show the
                             standard empty state (lpEmpty's look: round icon +
                             one line), so the pair stays balanced; a call to
                             action in the section, e.g. Apply Leave, stays
     announcements           the panel's own "all caught up" state
     not data                Quick Actions, quick links, Attendance (clock
                             in), Need Help and the page header stay as they are

   Nothing is deleted. Each value gets an empty twin beside it, marked
   .dp-zero, and the real one is marked .dp-real; body.dp-empty decides which
   shows. Switching off is one class. Parts drawn by script (CSM cards,
   Compliance tiles, the tracker) are re-marked whenever they redraw. */
let dpEmptyOn=false;
const DP_EMPTY_TITLES={
  'Payroll':'No payslips yet',
  'Leave Requests':'No leave requests',
  'Team Leave Requests':'No leave requests from your team',
  'Documents & Compliance':'No documents yet',
  'Upcoming':'Nothing coming up',
  'Holidays':'No upcoming holidays',
  'Pending Expense Claims':'No pending expense claims',
  'Birthdays & Work Anniversaries':'No birthdays or anniversaries this week',
  'Invoice Overview':'No invoices yet',
  'Paid Invoices':'No paid invoices yet',
  'Active Contracts':'No active contracts',
  'Compliance Items':'No compliance items',
  'Tickets':'No tickets',
  'Chats':'No chats yet'
};
/* Each empty state carries the icon of what it would list - the same glyphs
   the product already uses for those things (Payroll Management's banknote,
   the Holidays palm, the Birthdays gift, the Tickets stub...). */
const DP_EMPTY_ICONS={
  doc:'<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="7" y1="9" x2="17" y2="9"/><line x1="7" y1="13" x2="13" y2="13"/>',
  banknote:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01"/><path d="M18 12h.01"/>',
  leave:'<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/>',
  fileCheck:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><polyline points="9 15 11 17 15 13"/>',
  upcoming:'<path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h5"/><circle cx="16" cy="16" r="6"/><path d="M16 14v2l1 1"/>',
  palm:'<path d="M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4"/><path d="M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3"/><path d="M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35z"/><path d="M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14"/>',
  receipt:'<path d="M4 2v20l2.5-1.5L9 22l2.5-1.5L14 22l2.5-1.5L19 22V2l-2.5 1.5L14 2l-2.5 1.5L9 2 6.5 3.5z"/><line x1="8" y1="8" x2="15" y2="8"/><line x1="8" y1="12" x2="15" y2="12"/>',
  receiptPaid:'<path d="M4 2v20l2.5-1.5L9 22l2.5-1.5L14 22l2.5-1.5L19 22V2l-2.5 1.5L14 2l-2.5 1.5L9 2 6.5 3.5z"/><polyline points="8.5 11.5 11 14 15.5 9.5"/>',
  gift:'<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
  contract:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
  shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>',
  ticket:'<path d="M3 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z"/><line x1="13" y1="5" x2="13" y2="19"/>',
  chat:'<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>'
};
const DP_EMPTY_ICON_FOR={
  'Payroll':'banknote','Leave Requests':'leave','Team Leave Requests':'leave',
  'Documents & Compliance':'fileCheck','Upcoming':'upcoming','Holidays':'palm',
  'Pending Expense Claims':'receipt','Birthdays & Work Anniversaries':'gift',
  'Invoice Overview':'receipt','Paid Invoices':'receiptPaid','Active Contracts':'contract',
  'Compliance Items':'shield','Tickets':'ticket','Chats':'chat'
};
function dpEmptyIco(title){
  return '<span class="lp-empty-ico dp-empty-ico" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'
    +(DP_EMPTY_ICONS[DP_EMPTY_ICON_FOR[title]]||DP_EMPTY_ICONS.doc)+'</svg></span>';
}

function dpTwin(el,text){
  if(el.classList.contains('dp-real')||el.classList.contains('dp-zero'))return;
  const z=document.createElement(el.tagName);
  z.className=el.className+' dp-zero';z.textContent=text;
  el.classList.add('dp-real');el.after(z);
}
function dpEmptyMark(){
  document.querySelectorAll('.dashboard-view').forEach(function(view){
    /* Metric cards: 0, and a neutral line under it. */
    view.querySelectorAll('.hr-stat-card .hr-stat-number:not(.is-text)').forEach(function(n){
      dpTwin(n,/\d/.test(n.textContent)?'0':'—');
    });
    view.querySelectorAll('.hr-stat-card .hr-stat-sub').forEach(function(s){
      if(s.closest('.hr-stat-card').querySelector('.hr-stat-number.is-text'))return;   // Selected Entity: context, not data
      dpTwin(s,'No data yet');
    });
    view.querySelectorAll('.csm-status-value,.oca-tile-n').forEach(function(n){dpTwin(n,'0');});
    /* Header lines that count things: nothing to count. */
    if(view.id==='employee-view')view.querySelectorAll('.hr-header-desc').forEach(function(d){dpTwin(d,'You’re all caught up — nothing needs you today.');});
    view.querySelectorAll('.oca-head-sub').forEach(function(d){dpTwin(d,'No compliance documents yet. When documents are requested or uploaded, they will show up here.');});
    /* Full width: not shown. */
    [].forEach.call(view.children,function(ch){
      if(ch.matches('.hr-section,#emp-life-dash'))ch.classList.add('dp-hide');
    });
    /* Half width: header + the standard empty state. */
    view.querySelectorAll('.hr-grid-2>.hr-section,.finance-tables-grid>.hr-section,.csm-main-grid>.csm-panel').forEach(function(sec){
      if(sec.querySelector(':scope>.dp-empty-box'))return;
      const head=sec.querySelector(':scope>.hr-section-header,:scope>.csm-panel-header');
      const tEl=head&&head.querySelector('.hr-section-title,.csm-panel-title');
      const t=tEl?tEl.textContent.trim():'';
      [].forEach.call(sec.children,function(ch){
        if(ch===head||ch.querySelector('.dash-cta'))return;
        ch.classList.add('dp-real');
      });
      const box=document.createElement('div');
      box.className='dp-zero dp-empty-box lp-empty';
      box.setAttribute('role','status');
      box.innerHTML=dpEmptyIco(t)+'<div class="lp-empty-title">'+sbEsc(DP_EMPTY_TITLES[t]||('No '+t.toLowerCase()+' yet'))+'</div>';
      if(head)head.after(box);else sec.prepend(box);
    });
  });
}
let dpEmptyObs=null;
function dpEmptyApply(){
  document.body.classList.toggle('dp-empty',dpEmptyOn);
  if(dpEmptyOn){
    dpEmptyMark();
    /* Script-drawn parts redraw on tab switches; mark them again when they do. */
    if(!dpEmptyObs&&typeof MutationObserver!=='undefined'){
      let queued=false;
      dpEmptyObs=new MutationObserver(function(){
        if(queued)return;queued=true;
        requestAnimationFrame(function(){queued=false;if(dpEmptyOn)dpEmptyMark();});
      });
      document.querySelectorAll('.dashboard-view').forEach(function(v){dpEmptyObs.observe(v,{childList:true,subtree:true});});
    }
  }else if(dpEmptyObs){dpEmptyObs.disconnect();dpEmptyObs=null;}
  if(document.getElementById('emp-ann-dash'))annSwap();   // announcements: "all caught up" while on
}

function dpToggle(key,ev){
  if(ev)ev.stopPropagation();
  const it=DP_ITEMS[key];if(!it)return;
  it.set(!it.get());
  dpSync(key);
  it.apply();
}

/* The row says what the switch means right now, in its sub-line, and the
   switch, icon tile and line all move together. */
function dpSync(key){
  const row=document.getElementById('dp-'+key);if(!row)return;
  const on=DP_ITEMS[key].get();
  row.classList.toggle('is-on',on);
  row.setAttribute('aria-checked',String(on));
}

(function(){
  const start=function(){Object.keys(DP_ITEMS).forEach(dpSync);};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
