/* ══ CALLS (JustCall) ═════════════════════════════════════════════════════════
   The old sidebar "Call" item embedded JustCall's own web app - its sign-in
   page inside an iframe. Here it is CRM > Calls: the standard Call Log
   listing (filter bar + count tiles, table, right panel), like every page.

   Placing a call is the topbar + (New Call), on the standard create form:
     1. pick a client contact or vendor (a searchable list) or type a number,
        and the JustCall number to call from;
     2. Call - the same form shows the live call (timer, notes, Mute, Hold,
        End Call);
     3. End Call - it asks for the outcome and a note, and Save Call logs it
        here and on the client's or vendor's own Calls tab.
   A row's panel has Call Again, which goes straight to step 2.

   JustCall is connected from the filter row (Connect JustCall / Disconnect
   after Search). Connect is our own small form - it does not copy JustCall's
   sign-in: in the live app it hands over to JustCall's own sign-in (OAuth)
   and comes back connected, so ADT never sees the password. Here the
   hand-over is simulated. The Call Log stays readable while disconnected.

   2026-11-30: the user rejected the earlier dialer keypad + quick-dial cards
   above the listing as off-standard; they were replaced by this form.

   Nothing here dials a real number: this is the prototype of the
   integration's screens. */
const JC={connected:false,email:'',number:'+91 40 4000 1234',connecting:false,
  modal:'',   // '' | 'connect' | 'call'
  via:'Contact',contact:'',code:'+91',dial:'',
  call:null,  // {name,number,linkType,linkId,start,muted,held,note}
  ended:null  // the call waiting for its outcome
};
const JC_NUMBERS=['+91 40 4000 1234','+44 20 3000 5678','+46 8 5000 9012'];
const JC_CODES=['+91','+44','+46','+971','+65','+1'];
const JC_OUTCOMES=['Connected','No Answer','Voicemail','Busy','Wrong Number'];
const JC_ICO={
  phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
  link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>'
};
function jcFmt(s){s=Math.max(0,Math.round(s));const m=Math.floor(s/60),x=s%60;return m+':'+(x<10?'0':'')+x;}

/* ── Contacts a call can go to: client contacts and vendors ── */
function jcContacts(){
  const out=[];
  (typeof cliData!=='undefined'?cliData:[]).forEach(function(c){if(c.status==='Deleted')return;
    c.contacts.forEach(function(p){if(p.status==='Active')out.push({name:p.name,sub:c.company,number:p.code+' '+p.mobile,linkType:'Client',linkId:c.id});});});
  (typeof vendorsData!=='undefined'?vendorsData:[]).forEach(function(v){if(v.status==='Active')out.push({name:v.first+' '+v.last,sub:'Vendor',number:'+91 '+v.mobile,linkType:'Vendor',linkId:v.key});});
  /* One label per contact, safe to sit in an option's onclick. */
  out.forEach(function(c){c.label=(c.name+' · '+c.sub+' · '+c.number).replace(/'/g,'’');});
  return out;
}
function jcByLabel(l){return jcContacts().find(function(c){return c.label===l;})||null;}

/* ── The form (connect, or a call) on the standard create popup ── */
function jcSync(){
  if(document.getElementById('csw-jc-contact'))JC.contact=getCSValue('jc-contact');
  if(document.getElementById('csw-jc-code'))JC.code=getCSValue('jc-code')||JC.code;
  if(document.getElementById('csw-jc-from'))JC.number=getCSValue('jc-from')||JC.number;
  const n=document.getElementById('jc-num');if(n)JC.dial=n.value;
  const e=document.getElementById('jc-email');if(e)JC.email=e.value.trim();
  const t=document.getElementById('jc-note');if(t&&JC.call)JC.call.note=t.value;
  const w=document.getElementById('jc-wrap-note');if(w&&JC.ended)JC.ended.note=w.value;
}
function jcNewCall(){
  if(page!=='crm-calls')navigatePage('crm-calls');
  JC.modal=JC.connected?'call':'connect';renderADTPage();
  if(JC.modal==='connect')setTimeout(function(){const e=document.getElementById('jc-email');if(e)e.focus();},0);
}
function jcClose(){
  jcSync();
  if(JC.call){showToast('End the call first','error');return;}
  if(JC.ended){showToast('Save or discard the call first','error','Pick its outcome, then Save Call.');return;}
  JC.modal='';JC.connecting=false;renderADTPage();
}
function jcVia(v){jcSync();JC.via=v;renderADTPage();}
function jcConnect(){
  jcSync();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(JC.email)){showToast('Enter your JustCall business email','error');const el=document.getElementById('jc-email');if(el)el.focus();return;}
  JC.connecting=true;renderADTPage();
  setTimeout(function(){JC.connecting=false;JC.connected=true;JC.modal='';renderADTPage();showToast('JustCall connected','success','Calls now go through '+JC.number+'. Place one from +.');},700);
}
function jcDisconnect(){if(JC.call||JC.ended){showToast('Finish the call first','error');return;}JC.connected=false;renderADTPage();showToast('JustCall disconnected','info');}
function jcPlace(){
  jcSync();
  if(JC.via==='Contact'){
    const c=jcByLabel(JC.contact);if(!c){showToast('Pick who to call','error');return;}
    jcStart({name:c.name,number:c.number,linkType:c.linkType,linkId:c.linkId});return;
  }
  const d=JC.dial.replace(/[^\d]/g,'');if(d.length<6){showToast('Enter the number to call','error','At least 6 digits.');return;}
  const num=JC.code+' '+d,known=jcContacts().find(function(c){return c.number.replace(/\D/g,'').slice(-10)===d.slice(-10);});
  jcStart(known?{name:known.name,number:num,linkType:known.linkType,linkId:known.linkId}:{name:'',number:num,linkType:'',linkId:null});
}
let jcTimer=null;
function jcStart(c){
  if(!JC.connected){JC.modal='connect';renderADTPage();showToast('Connect JustCall first','info');return;}
  if(JC.call){showToast('You are already on a call','error');return;}
  if(JC.ended){JC.modal='call';renderADTPage();showToast('Save the last call first','error','Pick its outcome.');return;}
  if(page!=='crm-calls')navigatePage('crm-calls');
  JC.call=Object.assign({start:Date.now(),muted:false,held:false,note:''},c);JC.dial='';JC.contact='';JC.modal='call';
  renderADTPage();
  clearInterval(jcTimer);jcTimer=setInterval(function(){const el=document.getElementById('jc-timer');if(!JC.call){clearInterval(jcTimer);return;}if(el)el.textContent=jcFmt((Date.now()-JC.call.start)/1000);},1000);
}
function jcToggle(k){if(!JC.call)return;jcSync();JC.call[k]=!JC.call[k];renderADTPage();}
function jcEnd(){if(!JC.call)return;jcSync();
  clearInterval(jcTimer);JC.ended=Object.assign({},JC.call,{secs:Math.max(1,Math.round((Date.now()-JC.call.start)/1000))});JC.call=null;renderADTPage();}
function jcSave(){
  const e=JC.ended;if(!e)return;jcSync();const out=getCSValue('jc-out'),note=String(e.note||'').trim();
  if(!out){showToast('Pick the call outcome','error');return;}
  const st=stampNow(),connected=out==='Connected',status=connected?'Completed':out==='No Answer'||out==='Busy'?'Missed':'Follow Up';
  const r={id:callData.reduce(function(m,x){return Math.max(m,x.id);},0)+1,key:callData.reduce(function(m,x){return Math.max(m,x.key);},0)+1,dir:'Outgoing',name:e.name,number:e.number,from:JC.number,
    linkType:e.linkType,linkId:e.linkId,secs:connected?e.secs:0,outcome:out,note:note,agent:CURRENT_USER,status:status,createdBy:CURRENT_USER,createdAt:axStamp()};
  r.keyStr=FIN.call.keyOf(r);r.logs=[{date:st.date,time:st.time,user:CURRENT_USER,status:status,action:'Call logged: '+out+'.'}];
  callData.unshift(r);jcMirror(r);JC.ended=null;JC.modal='';FIN.call.st.statusF='';lpLanded('crm-calls',r.id);renderADTPage();
  showToast('Call logged','success',(e.name||e.number)+' - '+out+'.');
}
function jcDiscard(){JC.ended=null;JC.modal='';renderADTPage();showToast('Call not logged','info');}

/* The form: one popup, three states (idle / on a call / ended), plus Connect. */
function jcModalHTML(){
  if(!JC.modal)return '';
  let title,sub,body,foot,closable=true;
  if(JC.modal==='connect'){
    title='Connect JustCall';
    sub='You sign in on JustCall\'s own page - ADT never sees your password. Calls then go through your JustCall numbers and are logged against the client or vendor.';
    body=JC.connecting?'<div class="ep-form-group ep-form-full"><div class="jc-wait"><span class="jc-spin"></span>Waiting for JustCall to confirm…</div></div>'
      :'<div class="ep-form-group ep-form-full"><label class="ep-form-label" for="jc-email">JustCall Business Email <span class="req">*</span></label>'
        +'<input class="ep-form-input" id="jc-email" type="email" value="'+attrSafe(JC.email||(typeof finEmailOf==='function'?finEmailOf(CURRENT_USER):''))+'" placeholder="name@company.com" onkeydown="if(event.key===\'Enter\')jcConnect()"></div>';
    foot='<button class="ep-cancel-btn" onclick="jcClose()">Cancel</button><button class="ep-save-btn" onclick="jcConnect()"'+(JC.connecting?' disabled':'')+'>Continue to JustCall</button>';
  }else if(JC.call){const c=JC.call;closable=false;
    title='On a Call';
    sub='The call is live. Notes typed here are kept with the call.';
    body='<div class="ep-form-group ep-form-full"><div class="jc-live-card"><div class="jc-live-top"><span class="jc-live-dot"></span><span id="jc-timer">'+jcFmt((Date.now()-c.start)/1000)+'</span>'
        +(c.held?' · on hold':'')+(c.muted?' · muted':'')+'</div>'
        +'<div class="jc-live-name">'+sbEsc(c.name||c.number)+'</div><div class="jc-live-sub">'+sbEsc(c.name?c.number:'Unknown number')+(c.linkType?' · '+c.linkType:'')+' · from '+sbEsc(JC.number)+'</div></div></div>'
      +'<div class="ep-form-group ep-form-full"><label class="ep-form-label" for="jc-note">Notes</label><textarea class="ep-form-input ax-notes" id="jc-note" placeholder="Notes while you talk">'+sbEsc(c.note)+'</textarea></div>';
    foot='<button class="btn-outline" onclick="jcToggle(\'muted\')">'+(c.muted?'Unmute':'Mute')+'</button>'
      +'<button class="btn-outline" onclick="jcToggle(\'held\')">'+(c.held?'Resume':'Hold')+'</button><button class="ep-save-btn" onclick="jcEnd()">End Call</button>';
  }else if(JC.ended){const e=JC.ended;closable=false;
    title='Log Call';
    sub='Call with '+sbEsc(e.name||e.number)+' ended after '+jcFmt(e.secs)+'. Save it to the Call Log'+(e.linkType?' and the '+e.linkType.toLowerCase()+'\'s Calls tab':'')+'.';
    body='<div class="ep-form-group"><label class="ep-form-label">Outcome <span class="req">*</span></label>'+axCS('jc-out',JC_OUTCOMES,'','Select Outcome')+'</div>'
      +'<div class="ep-form-group"><label class="ep-form-label">Contact</label><div class="ep-form-input fin-calc">'+sbEsc(e.name||'Unknown')+' · '+sbEsc(e.number)+'</div></div>'
      +'<div class="ep-form-group ep-form-full"><label class="ep-form-label" for="jc-wrap-note">Note</label><textarea class="ep-form-input ax-notes" id="jc-wrap-note" placeholder="What was agreed">'+sbEsc(e.note)+'</textarea></div>';
    foot='<button class="ep-cancel-btn" onclick="jcDiscard()">Discard</button><button class="ep-save-btn" onclick="jcSave()">Save Call</button>';
  }else{
    title='New Call';
    sub='Call a client contact or vendor, or any number, through JustCall. The call is logged when it ends.';
    const contact=JC.via==='Contact';
    body='<div class="ep-form-group ep-form-full"><label class="ep-form-label">Call</label><div class="segmented is-compact fin-seg">'
        +['Contact','Number'].map(function(v){return '<button type="button" class="seg-btn'+(JC.via===v?' active':'')+'" onclick="jcVia(\''+v+'\')">'+(v==='Contact'?'A contact or vendor':'A number')+'</button>';}).join('')+'</div></div>'
      +(contact?'<div class="ep-form-group ep-form-full"><label class="ep-form-label">Contact <span class="req">*</span></label>'
          +axCS('jc-contact',jcContacts().map(function(c){return c.label;}),JC.contact,'Search a client contact or vendor')
          +'<div class="fin-note">Client contacts (CRM › Clients) and active vendors.</div></div>'
        :'<div class="ep-form-group"><label class="ep-form-label">Country Code</label>'+axCS('jc-code',JC_CODES,JC.code,'Code')+'</div>'
          +'<div class="ep-form-group"><label class="ep-form-label" for="jc-num">Number <span class="req">*</span></label>'
          +'<input class="ep-form-input" id="jc-num" inputmode="tel" value="'+attrSafe(JC.dial)+'" placeholder="e.g. 9810012345" onkeydown="if(event.key===\'Enter\')jcPlace()">'
          +'<div class="fin-note">A number that belongs to a contact is linked to them.</div></div>')
      +'<div class="ep-form-group"><label class="ep-form-label">Call From</label>'+axCS('jc-from',JC_NUMBERS,JC.number,'Number')
      +'<div class="fin-note">Your JustCall number the other side sees.</div></div>';
    foot='<button class="ep-cancel-btn" onclick="jcClose()">Cancel</button><button class="ep-save-btn" onclick="jcPlace()">'+JC_ICO.phone+'Call</button>';
  }
  return '<div class="ct-modal-overlay">'
    +'<div class="ct-modal ct-modal--form ax-modal jc-modal" onclick="event.stopPropagation()">'
    +'<div class="ct-modal-hdr"><span class="ct-modal-title">'+title+'</span>'
      +'<button class="ct-modal-close" onclick="jcClose()"'+(closable?'':' title="Finish the call first"')+'>'+AX_ICO.x+'</button></div>'
    +'<p class="ct-modal-sub">'+sub+'</p>'
    +'<div class="ep-form-grid">'+body+'</div>'
    +'<div class="ct-modal-foot"><div class="ct-modal-btns">'+foot+'</div></div></div></div>';
}
/* Connect / Disconnect sit after Search, like every page's own buttons. */
function jcActionsHTML(){
  return JC.connected?'<button class="btn-outline" onclick="jcDisconnect()" title="Connected as '+attrSafe(JC.email)+'">Disconnect JustCall</button>'
    :'<button class="btn-outline" onclick="jcNewCall()">Connect JustCall</button>';
}

/* The call also lands on the client's or vendor's own Calls tab. */
function jcMirror(r){
  if(r.linkType==='Client'&&typeof cliRec==='function'){const c=cliRec(r.linkId);if(c){const p=String(r.createdAt).split(' | ');c.calls.unshift({date:p[0],time:p[1],by:r.agent,who:r.name,outcome:r.outcome,note:r.note||'Logged from Calls.'});}}
  if(r.linkType==='Vendor'&&typeof vendorsData!=='undefined'){const v=vendorsData.find(function(x){return x.key===r.linkId;});if(v){v.calls=v.calls||[];v.calls.unshift({at:r.createdAt,by:r.agent,line:'JustCall '+r.from,num:r.number});}}
}
/* Plain name for the listing; the panel gets the link. */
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


/* ── The Call Log ── */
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
function callRedial(id){const r=finRec('call',id);if(!r)return;jcStart({name:r.name,number:r.number,linkType:r.linkType,linkId:r.linkId});}
finReg({page:'crm-calls',pre:'call',title:'Calls',noun:'Call',plural:'calls',data:callData,
  keyOf:function(r){return 'CL-'+r.key;},name:function(r){return r.name||r.number;},
  /* Connect / Disconnect after Search; New Call (topbar +) opens the call form. */
  actions:{html:jcActionsHTML},
  extra:jcModalHTML,
  hay:function(r){return [r.name,r.number,r.note,r.agent,r.outcome,r.dir].join(' ');},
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
  cols:[
    {h:'Contact',td:function(r){return finMain(r.name||'Unknown',r.number,true);}},
    {h:'Call',td:function(r){return finPlain(r.dir,r.secs?jcFmt(r.secs):r.outcome);}},
    {h:'Linked To',td:function(r){const l=jcLinkName(r);return l?'<div class="lp-c-plain ax-c-trunc">'+sbEsc(l)+'</div><div class="lp-c-sub">'+r.linkType+'</div>':'<div class="lp-c-plain is-none">Not linked</div>';}},
    {h:'Note',td:function(r){return '<div class="lp-c-plain ax-c-trunc jc-note-cell" title="'+attrSafe(r.note)+'">'+(r.note?sbEsc(r.note):'<span class="is-none">—</span>')+'</div>';}},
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
  /* Under the fields, never inside their grid. */
  detailAfter:function(r){return '<div class="fin-kid-btns"><button class="btn-outline" onclick="callRedial('+r.id+')">'+JC_ICO.phone+'Call Again</button></div>';},
  form:[],blank:function(){return {};},draftOf:function(){return {};},make:function(){return {};},addSub:''
});
Object.assign(SB_STATUS_TONE,{'follow-up':'wait',missed:'bad'});
