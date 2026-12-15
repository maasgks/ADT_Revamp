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
const DP_EMPTY_ICO='<span class="lp-empty-ico" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="7" y1="9" x2="17" y2="9"/><line x1="7" y1="13" x2="13" y2="13"/></svg></span>';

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
      box.innerHTML=DP_EMPTY_ICO+'<div class="lp-empty-title">'+sbEsc(DP_EMPTY_TITLES[t]||('No '+t.toLowerCase()+' yet'))+'</div>';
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
