/* ══ CALLS (JustCall) ═════════════════════════════════════════════════════════
   CRM > Calls is JustCall's own dialer next to our Call Log.

   THE DIALER IS JUSTCALL'S, NOT A COPY. It is the embed the old page used and
   JustCall's Dialer SDK makes: an iframe of https://app.justcall.io/dialer
   (365 x 610, microphone + autoplay + clipboard allowed). Signing in, Google /
   Microsoft sign-in, the keypad and the call itself all happen inside it, on
   JustCall's page - ADT never sees the password. (2026-11-30: the user wanted
   the real JustCall sign-in and to be able to place calls; the earlier
   look-alike connect form and simulated call were removed.)

   LAYOUT. On Calls the dialer is docked on the right, its top level with the
   Call Log table, and the table makes room for it; the filter bar and count
   tiles keep the full width. The dialer is created once and never re-created
   (an iframe that is moved or repainted reloads and would drop a live call),
   so it lives outside the page content: away from Calls - or when the window
   is too narrow to dock it - it becomes a floating dialer behind a JustCall
   button at the bottom right, and a call carries on while you work elsewhere.
   Away from Calls that button shows only during a live call or after a Call
   button opened the dialer; minimised otherwise, it stays on Calls.

   TALKING TO IT (the SDK's messages, hand-built here - no extra script):
     out  {type:'dial-number', phoneNumber}  - a Call button puts the number in
          the dialer (posted only to https://app.justcall.io).
     in   {name, data} from https://app.justcall.io only:
          logged-in-status {logged_in}  - the header says Signed in / Sign in;
          call-ringing / call-answered  - the header shows the live call;
          call-ended                    - the Log Call form opens filled with
                                          the number and duration, so the
                                          outcome and note are added and the
                                          call lands in the Call Log and on the
                                          client's or vendor's Calls tab.
   What call-ended carries is not documented, so the number / duration /
   direction are read from the usual field names and anything missing is
   typed in the form.

   The topbar + is Log Call: a call made elsewhere (a mobile, say) logged by
   hand on the same form. */
const JC={loaded:false,loggedIn:null,open:false,hidden:false,live:null,pending:null,
  log:null   // the Log Call form's draft, or null
};
const JC_ORIGIN='https://app.justcall.io';
const JC_SRC=JC_ORIGIN+'/dialer';
const JC_NUMBERS=['+91 40 4000 1234','+44 20 3000 5678','+46 8 5000 9012'];
const JC_OUTCOMES=['Connected','No Answer','Voicemail','Busy','Wrong Number'];
const JC_ICO={
  phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
  link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>',
  min:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="6" y1="12" x2="18" y2="12"/></svg>'
};
function jcFmt(s){s=Math.max(0,Math.round(s));const m=Math.floor(s/60),x=s%60;return m+':'+(x<10?'0':'')+x;}
function jcDigits(n){return String(n||'').replace(/[^\d+]/g,'').replace(/(?!^)\+/g,'');}

/* ── Contacts a call can be linked to: client contacts and vendors ── */
function jcContacts(){
  const out=[];
  (typeof cliData!=='undefined'?cliData:[]).forEach(function(c){if(c.status==='Deleted')return;
    c.contacts.forEach(function(p){if(p.status==='Active')out.push({name:p.name,sub:c.company,number:p.code+' '+p.mobile,linkType:'Client',linkId:c.id});});});
  (typeof vendorsData!=='undefined'?vendorsData:[]).forEach(function(v){if(v.status==='Active')out.push({name:v.first+' '+v.last,sub:'Vendor',number:'+91 '+v.mobile,linkType:'Vendor',linkId:v.key});});
  out.forEach(function(c){c.label=(c.name+' · '+c.sub+' · '+c.number).replace(/'/g,'’');});
  return out;
}
function jcByLabel(l){return jcContacts().find(function(c){return c.label===l;})||null;}
function jcByNumber(n){const d=String(n||'').replace(/\D/g,'').slice(-10);if(d.length<6)return null;
  return jcContacts().find(function(c){return c.number.replace(/\D/g,'').slice(-10)===d;})||null;}

/* ══ THE DIALER (one iframe, created once, outside the page content) ═══════ */
function jcDockEl(){return document.getElementById('jc-dock');}
function jcEnsure(){
  if(jcDockEl())return jcDockEl();
  const d=document.createElement('div');d.id='jc-dock';d.className='jc-dock';
  d.innerHTML='<div class="jc-dock-head"><span class="jc-dock-title">'+JC_ICO.phone+'JustCall</span><span class="jc-dock-state" id="jc-state"></span>'
    +'<button type="button" class="jc-dock-min" id="jc-min" title="Minimise" aria-label="Minimise the dialer" onclick="jcMinimise()">'+JC_ICO.min+'</button></div>'
    +'<div class="jc-dock-body"><div class="jc-dock-wait" id="jc-wait"><span class="jc-spin"></span>Loading JustCall…</div></div>';
  const f=document.createElement('iframe');
  f.id='jc-frame';f.title='JustCall dialer';f.src=JC_SRC;
  f.setAttribute('allow','microphone; autoplay; clipboard-read; clipboard-write;');
  f.onload=function(){JC.loaded=true;const w=document.getElementById('jc-wait');if(w)w.remove();
    try{f.contentWindow.postMessage({type:'is-logged-in'},JC_ORIGIN);}catch(e){}
    if(JC.pending){const n=JC.pending;JC.pending=null;jcPost(n);}};
  d.querySelector('.jc-dock-body').appendChild(f);
  document.body.appendChild(d);
  const b=document.createElement('button');b.type='button';b.id='jc-fab';b.className='jc-fab';b.title='Open the JustCall dialer';
  b.innerHTML=JC_ICO.phone+'<span>JustCall</span>';b.onclick=function(){JC.open=true;jcLayout();};
  document.body.appendChild(b);
  jcState();
  return d;
}
/* Docked on Calls when there is room; otherwise floating behind the button. */
function jcDockable(){
  const wrap=document.getElementById('call-split-wrap');if(!wrap||page!=='crm-calls'||JC.hidden)return false;
  const content=document.getElementById('adt-content');return !!content&&content.clientWidth>=1000;
}
let jcWasDocked=false;
function jcLayout(){
  if(page==='crm-calls')jcEnsure();
  const d=jcDockEl(),fab=document.getElementById('jc-fab');
  const dock=jcDockable();
  document.body.classList.toggle('jc-docked',dock);
  /* Leaving the docked view (another page, a narrow window) folds the dialer
     behind its button - unless a call is live, which stays in view. */
  if(jcWasDocked&&!dock)JC.open=!!JC.live;
  jcWasDocked=dock;
  if(!d)return;
  if(dock){
    const wrap=document.getElementById('call-split-wrap'),content=document.getElementById('adt-content');
    /* The table gives up the dialer's width; the dialer's right edge lines up with the count tiles'. */
    wrap.style.width='calc(100% - 397px)';
    const wr=wrap.getBoundingClientRect(),cr=content.getBoundingClientRect(),stats=document.querySelector('.listing-stats');
    const right=stats?stats.getBoundingClientRect().right:wr.right+397;
    const top=Math.max(wr.top,cr.top+16);
    d.className='jc-dock is-docked';
    d.style.top=Math.round(top)+'px';
    d.style.left=Math.round(right-381)+'px';
    d.style.maxHeight=Math.round(window.innerHeight-top-16)+'px';
    if(fab)fab.hidden=true;
  }else{
    const wrap=document.getElementById('call-split-wrap');if(wrap)wrap.style.width='';
    d.className='jc-dock is-float'+(JC.open?' is-open':'');
    d.style.top='';d.style.left='';d.style.maxHeight='';
    /* Away from Calls the JustCall button only shows while there is a reason:
       a live call to get back to, or a Call button that opened the dialer.
       Minimised with neither, it stays on Calls and stops following every
       page (the iframe is kept, so the JustCall sign-in survives). */
    const keep=page==='crm-calls'||!!JC.live||JC.open;
    if(fab)fab.hidden=JC.open||!keep;
  }
  jcState();
}
/* Minimise: on Calls it hides the dock (the table takes the room back); elsewhere it closes the floating dialer. */
function jcMinimise(){
  if(page==='crm-calls'&&document.body.classList.contains('jc-docked')){jcHideDock();return;}
  JC.open=false;jcLayout();
}
function jcShowDock(){JC.hidden=false;renderADTPage();}
function jcHideDock(){JC.hidden=true;JC.open=false;renderADTPage();}
/* The header line: signed in or not, or the live call. */
function jcState(){
  const s=document.getElementById('jc-state'),fab=document.getElementById('jc-fab');
  let t='';
  if(JC.live)t='<span class="jc-live-dot"></span>On a call'+(JC.live.number?' · '+sbEsc(JC.live.number):'');
  else if(JC.loggedIn===true)t='<span class="jc-ok-dot"></span>Signed in';
  else if(JC.loggedIn===false)t='Sign in to call';
  if(s)s.innerHTML=t;
  if(fab)fab.classList.toggle('is-live',!!JC.live);
}

/* A Call button: the number goes into JustCall's dialer. */
function jcPost(number){
  const f=document.getElementById('jc-frame');
  if(!f||!JC.loaded){JC.pending=number;return;}
  try{f.contentWindow.postMessage({type:'dial-number',phoneNumber:number},JC_ORIGIN);}catch(e){}
}
function jcDial(number){
  const n=jcDigits(number);if(n.replace(/\D/g,'').length<6){showToast('No number to call','error');return;}
  jcEnsure();JC.open=true;JC.hidden=false;jcPost(n);
  if(page==='crm-calls')renderADTPage();else jcLayout();
  showToast('Number sent to JustCall','success',n+(JC.loggedIn===false?' - sign in to JustCall to place the call.':' - press call in the dialer.'));
}

/* What the dialer tells us. Only JustCall's own origin is listened to. */
function jcPick(o,keys){if(!o||typeof o!=='object')return '';for(let i=0;i<keys.length;i++){const v=o[keys[i]];if(v!=null&&v!=='')return v;}return '';}
const JC_NUM_KEYS=['contact_number','phone_number','number','to','from','customer_number'];
function jcOnMessage(ev){
  if(!ev||ev.origin!==JC_ORIGIN||!ev.data||typeof ev.data!=='object')return;
  const name=ev.data.name,data=ev.data.data;
  if(name==='logged-in-status'){JC.loggedIn=!!(data&&data.logged_in);jcState();return;}
  if(name==='is-logged-in'){JC.loggedIn=data===true||data==='true';jcState();return;}
  if(name==='call-ringing'||name==='call-answered'){
    const num=String(jcPick(data,JC_NUM_KEYS)||'');const was=JC.live||{start:Date.now()};
    JC.live=Object.assign(was,{number:num||was.number||'',answered:name==='call-answered'||!!was.answered,
      dir:String(jcPick(data,['direction','call_direction','type'])||'').toLowerCase().indexOf('in')===0?'Incoming':(was.dir||'Outgoing')});
    if(name==='call-answered'&&!JC.live.answerAt)JC.live.answerAt=Date.now();
    jcLayout();return;
  }
  if(name==='call-ended'){
    const l=JC.live||{start:Date.now()};JC.live=null;jcLayout();
    const num=String(jcPick(data,JC_NUM_KEYS)||l.number||'');
    let secs=parseInt(jcPick(data,['duration','call_duration','conversation_time','talk_time']),10);
    if(!(secs>=0))secs=l.answerAt?Math.round((Date.now()-l.answerAt)/1000):0;
    const dirRaw=String(jcPick(data,['direction','call_direction','type'])||'').toLowerCase();
    jcOpenLog({number:num,secs:secs,dir:dirRaw?(dirRaw.indexOf('in')===0?'Incoming':'Outgoing'):(l.dir||'Outgoing'),
      outcome:secs>0||l.answered?'Connected':'No Answer',fromDialer:true});
  }
}
window.addEventListener('message',jcOnMessage);

/* ══ LOG CALL (topbar +, or opened by the dialer when a call ends) ══════════ */
function jcNewCall(){jcOpenLog({});}
function jcOpenLog(p){
  if(page!=='crm-calls')navigatePage('crm-calls');
  const known=p.number?jcByNumber(p.number):null;
  JC.log={via:known||!p.number?'Contact':'Number',contact:known?known.label:'',number:p.number||'',dir:p.dir||'Outgoing',
    outcome:p.outcome||'',mins:p.secs>0?jcFmt(p.secs):'',from:JC_NUMBERS[0],note:'',fromDialer:!!p.fromDialer};
  renderADTPage();
}
function jcLogSync(){
  const d=JC.log;if(!d)return;
  if(document.getElementById('csw-jc-contact'))d.contact=getCSValue('jc-contact');
  if(document.getElementById('csw-jc-out'))d.outcome=getCSValue('jc-out');
  if(document.getElementById('csw-jc-from'))d.from=getCSValue('jc-from')||d.from;
  ['number','mins','note'].forEach(function(k){const el=document.getElementById('jc-'+k);if(el)d[k]=el.value.trim();});
}
function jcLogSeg(k,v){jcLogSync();JC.log[k]=v;renderADTPage();}
function jcLogClose(){JC.log=null;renderADTPage();}
function jcSecs(t){t=String(t||'').trim();if(!t)return 0;const m=t.match(/^(\d+)(?::(\d{1,2}))?$/);if(!m)return NaN;return m[2]!=null?(+m[1])*60+(+m[2]):(+m[1])*60;}
function jcLogSave(){
  jcLogSync();const d=JC.log;if(!d)return;
  let c=null,num='',name='';
  if(d.via==='Contact'){c=jcByLabel(d.contact);if(!c){showToast('Pick who the call was with','error');return;}num=c.number;name=c.name;}
  else{num=d.number;if(num.replace(/\D/g,'').length<6){showToast('Enter the number','error','At least 6 digits.');return;}c=jcByNumber(num);name=c?c.name:'';}
  if(!d.outcome){showToast('Pick the call outcome','error');return;}
  const secs=jcSecs(d.mins);if(isNaN(secs)){showToast('Duration is minutes, or m:ss','error','e.g. 5 or 4:30');return;}
  const st=stampNow(),connected=d.outcome==='Connected',status=connected?'Completed':d.outcome==='No Answer'||d.outcome==='Busy'?'Missed':'Follow Up';
  const r={id:callData.reduce(function(m,x){return Math.max(m,x.id);},0)+1,key:callData.reduce(function(m,x){return Math.max(m,x.key);},0)+1,dir:d.dir,name:name,number:num,from:d.from,
    linkType:c?c.linkType:'',linkId:c?c.linkId:null,secs:connected?secs:0,outcome:d.outcome,note:d.note,agent:CURRENT_USER,status:status,createdBy:CURRENT_USER,createdAt:axStamp()};
  r.keyStr=FIN.call.keyOf(r);r.logs=[{date:st.date,time:st.time,user:CURRENT_USER,status:status,action:'Call logged'+(d.fromDialer?' from JustCall':'')+': '+d.outcome+'.'}];
  callData.unshift(r);jcMirror(r);JC.log=null;FIN.call.st.statusF='';lpLanded('crm-calls',r.id);renderADTPage();
  showToast('Call logged','success',(name||num)+' - '+d.outcome+'.');
}
function jcLogHTML(){
  const d=JC.log;if(!d)return '';
  const contact=d.via==='Contact';
  const seg=function(k,opts,labels){return '<div class="segmented is-compact fin-seg">'+opts.map(function(v,i){return '<button type="button" class="seg-btn'+(d[k]===v?' active':'')+'" onclick="jcLogSeg(\''+k+'\',\''+v+'\')">'+(labels?labels[i]:v)+'</button>';}).join('')+'</div>';};
  const body='<div class="ep-form-group"><label class="ep-form-label">Call With</label>'+seg('via',['Contact','Number'],['A contact or vendor','A number'])+'</div>'
    +'<div class="ep-form-group"><label class="ep-form-label">Direction</label>'+seg('dir',['Outgoing','Incoming'])+'</div>'
    +(contact?'<div class="ep-form-group ep-form-full"><label class="ep-form-label">Contact <span class="req">*</span></label>'
        +axCS('jc-contact',jcContacts().map(function(c){return c.label;}),d.contact,'Search a client contact or vendor')
        +'<div class="fin-note">Client contacts (CRM › Clients) and active vendors. The call also goes on their Calls tab.</div></div>'
      :'<div class="ep-form-group ep-form-full"><label class="ep-form-label" for="jc-number">Number <span class="req">*</span></label>'
        +'<input class="ep-form-input" id="jc-number" inputmode="tel" value="'+attrSafe(d.number)+'" placeholder="e.g. +91 9810012345">'
        +'<div class="fin-note">A number that belongs to a contact is linked to them.</div></div>')
    +'<div class="ep-form-group"><label class="ep-form-label">Outcome <span class="req">*</span></label>'+axCS('jc-out',JC_OUTCOMES,d.outcome,'Select Outcome')+'</div>'
    +'<div class="ep-form-group"><label class="ep-form-label" for="jc-mins">Duration</label><input class="ep-form-input" id="jc-mins" value="'+attrSafe(d.mins)+'" placeholder="m:ss, e.g. 4:30"></div>'
    +'<div class="ep-form-group"><label class="ep-form-label">Call From</label>'+axCS('jc-from',JC_NUMBERS,d.from,'Number')+'</div>'
    +'<div class="ep-form-group ep-form-full"><label class="ep-form-label" for="jc-note">Note</label><textarea class="ep-form-input ax-notes" id="jc-note" placeholder="What was agreed">'+sbEsc(d.note)+'</textarea></div>';
  return '<div class="ct-modal-overlay"><div class="ct-modal ct-modal--form ax-modal jc-modal" onclick="event.stopPropagation()">'
    +'<div class="ct-modal-hdr"><span class="ct-modal-title">Log Call</span><button class="ct-modal-close" onclick="jcLogClose()">'+AX_ICO.x+'</button></div>'
    +'<p class="ct-modal-sub">'+(d.fromDialer?'Your JustCall call just ended. Add the outcome and a note to keep it in the Call Log.':'Log a call made outside JustCall, so it is kept with the client or vendor.')+' Fields marked <span class="req">*</span> are required.</p>'
    +'<div class="ep-form-grid">'+body+'</div>'
    +'<div class="ct-modal-foot"><div class="ct-modal-btns"><button class="ep-cancel-btn" onclick="jcLogClose()">'+(d.fromDialer?'Skip':'Cancel')+'</button>'
    +'<button class="ep-save-btn" onclick="jcLogSave()">Save Call</button></div></div></div></div>';
}

/* The call also lands on the client's or vendor's own Calls tab. */
function jcMirror(r){
  if(r.linkType==='Client'&&typeof cliRec==='function'){const c=cliRec(r.linkId);if(c){const p=String(r.createdAt).split(' | ');c.calls.unshift({date:p[0],time:p[1],by:r.agent,who:r.name,outcome:r.outcome,note:r.note||'Logged from Calls.'});}}
  if(r.linkType==='Vendor'&&typeof vendorsData!=='undefined'){const v=vendorsData.find(function(x){return x.key===r.linkId;});if(v){v.calls=v.calls||[];v.calls.unshift({at:r.createdAt,by:r.agent,line:'JustCall '+r.from,num:r.number});}}
}
function jcLinkName(r){
  if(r.linkType==='Client'&&typeof cliRec==='function'){const c=cliRec(r.linkId);return c?c.company:'';}
  if(r.linkType==='Vendor'&&typeof vendorsData!=='undefined'){const v=vendorsData.find(function(x){return x.key===r.linkId;});return v?v.first+' '+v.last:'';}
  return '';
}
function jcLinkHTML(r){
  if(r.linkType==='Client'&&typeof cliRec==='function'){const c=cliRec(r.linkId);return c?'<a class="rb-link" onclick="finGo(\'cli\','+c.id+',\'calls\')">'+sbEsc(c.company)+'</a>':'';}
  if(r.linkType==='Vendor'&&typeof vendorsData!=='undefined'){const v=vendorsData.find(function(x){return x.key===r.linkId;});return v?sbEsc(v.first+' '+v.last)+' <span class="ax-sub">vendor</span>':'';}
  return '';
}

/* ══ THE CALL LOG ═══════════════════════════════════════════════════════════ */
function callSeed(id,key,dir,name,number,linkType,linkId,secs,outcome,note,agent,at){
  const status=outcome==='Connected'?'Completed':outcome==='No Answer'||outcome==='Busy'||outcome==='Missed'?'Missed':'Follow Up';
  return {id:id,key:key,dir:dir,name:name,number:number,from:JC_NUMBERS[0],linkType:linkType,linkId:linkId,secs:secs,outcome:outcome,note:note,agent:agent,status:status,createdBy:agent,createdAt:at};
}
const callData=[
  callSeed(8,5108,'Outgoing','Neha Kapoor','+91 9810012345','Client',4,412,'Connected','Agreed to share the intake sheet by Friday.','Meera Iyer','30 Nov 2026 | 11:20:00 AM'),
  callSeed(7,5107,'Incoming','Arjun Mehta','+91 4066001122','Client',2,265,'Connected','Asked about extending SAP FICO by 6 months.','Tarak Swain','29 Nov 2026 | 04:05:00 PM'),
  callSeed(6,5106,'Outgoing','Sanjay Rao','+91 9810022210','Client',6,0,'No Answer','','Pritam Rai','29 Nov 2026 | 12:40:00 PM'),
  callSeed(5,5105,'Outgoing','Puneeth Daniii','+91 9808691540','Vendor',8691540,188,'Connected','Available from 15 Dec.','Meera Iyer','28 Nov 2026 | 03:30:00 PM'),
  callSeed(4,5104,'Incoming','','+44 20 7946 0000','',null,0,'Missed','','Tarak Swain','28 Nov 2026 | 10:10:00 AM'),
  callSeed(3,5103,'Outgoing','Test Data','+91 9569569569','Client',5,0,'Voicemail','Left a voicemail about the proposal.','Tarak Swain','27 Nov 2026 | 05:15:00 PM'),
  callSeed(2,5102,'Outgoing','Anil Menon','+91 8040012345','Client',3,520,'Connected','Renewal terms agreed in principle.','Meera Iyer','26 Nov 2026 | 11:00:00 AM'),
  callSeed(1,5101,'Outgoing','Gopal Krishan Sharma','+91 7578986557','Client',9,95,'Connected','Intro call; sending the deck.','Shrinivas Racha','25 Nov 2026 | 02:00:00 PM')
];
function callRedial(id){const r=finRec('call',id);if(r)jcDial(r.number);}
finReg({page:'crm-calls',pre:'call',title:'Calls',noun:'Call',plural:'calls',data:callData,
  keyOf:function(r){return 'CL-'+r.key;},name:function(r){return r.name||r.number;},
  /* Hide / Show Dialer after Search; the topbar + is Log Call. */
  actions:{html:function(){return JC.hidden?'<button class="btn-outline" onclick="jcShowDock()">Show Dialer</button>':'<button class="btn-outline" onclick="jcHideDock()">Hide Dialer</button>';}},
  extra:jcLogHTML,
  hay:function(r){return [r.name,r.number,r.note,r.agent,r.outcome,r.dir,jcLinkName(r)].join(' ');},
  searchPh:'Search calls',
  start:'Completed',tiles:['Completed','Missed','Follow Up'],
  moves:{'Follow Up':['Completed'],'Missed':['Follow Up','Completed'],'Completed':['Follow Up'],'Deleted':[]},
  labels:{'Completed':'Mark Done','Follow Up':'Needs Follow Up'},
  path:{},
  logSub:function(){return 'Mark this call done or flag it for a follow-up, and say why.';},
  canEdit:function(){return false;},
  lockNote:function(){return 'Calls are logged as they happened. Add to them from Logs.';},
  filters:[
    {id:'dir',ph:'All Directions',opts:function(){return ['Outgoing','Incoming'];},get:function(r){return r.dir;}},
    {id:'agent',ph:'All Agents',opts:function(){return ADT_ADMINS;},get:function(r){return r.agent;}}
  ],
  /* Narrow enough to sit beside the docked dialer: who (and their company), the call, when. Notes are in the panel. */
  cols:[
    {h:'Contact',td:function(r){const l=jcLinkName(r);return finMain(r.name||r.number,l?sbEsc(l)+' · '+r.linkType:(r.name?sbEsc(r.number):'Not linked'),true);}},
    {h:'Call',td:function(r){return finPlain(r.dir,r.secs?jcFmt(r.secs):r.outcome);}},
    {h:'When',td:function(r){return finPlain(String(r.createdAt).split(' | ')[0],sbEsc(r.agent));}}
  ],
  hero:function(r){return {icon:JC_ICO.phone,meta:[r.keyStr,r.dir,r.outcome]};},
  detail:function(r){
    return axField(AX_ICO.fUser,'Contact',sbEsc(r.name||'Unknown'))+axField(LBP_ICO.phone,'Number',sbEsc(r.number))
      +axField(EC_ICO.tag,'Direction',r.dir+' <span class="ax-sub">'+(r.dir==='Outgoing'?'from':'to')+' '+sbEsc(r.from)+'</span>')
      +axField(EC_ICO.tag,'Outcome',r.outcome)+axField(AX_ICO.fCal,'Duration',r.secs?jcFmt(r.secs):'—')
      +axField(JC_ICO.link,'Linked To',jcLinkHTML(r)||'Not linked')
      +axField(FIN_ICO.note,'Note',sbEsc(r.note),true);
  },
  /* Under the fields: the number goes into JustCall's dialer. */
  detailAfter:function(r){return '<div class="fin-kid-btns"><button class="btn-outline" onclick="callRedial('+r.id+')">'+JC_ICO.phone+'Call '+sbEsc(r.number)+'</button></div>';},
  form:[],blank:function(){return {};},draftOf:function(){return {};},make:function(){return {};},addSub:''
});
Object.assign(SB_STATUS_TONE,{'follow-up':'wait',missed:'bad'});

/* Keep the dialer placed after every repaint, scroll and resize. */
window.addEventListener('load',function(){
  if(typeof renderADTPage==='function'){const r=renderADTPage;window.renderADTPage=function(){const o=r.apply(this,arguments);jcLayout();return o;};}
  /* Dashboards are not painted by renderADTPage, so navigation re-places it too. */
  if(typeof navigatePage==='function'){const n=navigatePage;window.navigatePage=function(){const o=n.apply(this,arguments);jcLayout();return o;};}
  const c=document.getElementById('adt-content');if(c)c.addEventListener('scroll',function(){if(document.body.classList.contains('jc-docked'))jcLayout();},{passive:true});
  window.addEventListener('resize',jcLayout);
  jcLayout();
});
