/* ══ CALLS (JustCall) ═════════════════════════════════════════════════════════
   The old sidebar "Call" item embedded JustCall's own web app - its sign-in
   page inside an iframe. Here it is CRM > Calls, built on the finance engine:

   1. NOT CONNECTED: our own Connect JustCall card. It does not copy JustCall's
      sign-in: in the live app "Connect" hands over to JustCall's own sign-in
      (OAuth) and comes back connected - ADT never sees the password. In this
      prototype the hand-over is simulated.
   2. CONNECTED: a calling workspace above the standard Call Log listing -
      a dialer (country code, keypad, the JustCall number to call from) and
      quick dial from CRM contacts and vendors. A call shows a live bar
      (timer, mute, hold, notes); ending it asks for the outcome and a note.
      The call is logged here and on the client's or vendor's own Calls tab.

   Nothing here dials a real number: this is the prototype of the
   integration's screens. */
const JC={connected:false,email:'',number:'+91 40 4000 1234',connecting:false,
  call:null,  // {name,number,linkType,linkId,start,muted,held,note}
  ended:null, // the call waiting for its outcome
  dial:'',code:'+91',q:''};
const JC_NUMBERS=['+91 40 4000 1234','+44 20 3000 5678','+46 8 5000 9012'];
const JC_CODES=['+91','+44','+46','+971','+65','+1'];
const JC_OUTCOMES=['Connected','No Answer','Voicemail','Busy','Wrong Number'];
const JC_ICO={
  phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"/><line x1="18" y1="9" x2="12" y2="15"/><line x1="12" y1="9" x2="18" y2="15"/></svg>',
  link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>'
};
function jcFmt(s){s=Math.max(0,Math.round(s));const m=Math.floor(s/60),x=s%60;return m+':'+(x<10?'0':'')+x;}

/* ── Contacts the dialer can reach: client contacts and vendors ── */
function jcContacts(){
  const out=[];
  (typeof cliData!=='undefined'?cliData:[]).forEach(function(c){if(c.status==='Deleted')return;
    c.contacts.forEach(function(p){if(p.status==='Active')out.push({name:p.name,sub:c.company,number:p.code+' '+p.mobile,linkType:'Client',linkId:c.id});});});
  (typeof vendorsData!=='undefined'?vendorsData:[]).forEach(function(v){if(v.status==='Active')out.push({name:v.first+' '+v.last,sub:'Vendor · '+v.position,number:'+91 '+v.mobile,linkType:'Vendor',linkId:v.key});});
  return out;
}
function jcMatches(){const q=JC.q.trim().toLowerCase(),all=jcContacts();
  return (q?all.filter(function(c){return (c.name+' '+c.sub+' '+c.number).toLowerCase().indexOf(q)>=0;}):all).slice(0,6);}

/* ── Connect ── */
function jcConnect(){
  const el=document.getElementById('jc-email'),email=el?el.value.trim():'';
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){showToast('Enter your JustCall business email','error');if(el)el.focus();return;}
  JC.email=email;JC.connecting=true;renderADTPage();
  setTimeout(function(){JC.connecting=false;JC.connected=true;renderADTPage();showToast('JustCall connected','success','Calls now go through '+JC.number+'.');},700);
}
function jcDisconnect(){if(JC.call){showToast('End the call first','error');return;}JC.connected=false;renderADTPage();showToast('JustCall disconnected','info');}
function jcConnectHTML(){
  return '<div class="lp-page"><div class="jc-connect">'
    +'<div class="jc-connect-ico">'+JC_ICO.phone+'</div>'
    +'<h2 class="jc-connect-title">Connect JustCall</h2>'
    +'<p class="jc-connect-sub">Call clients, contacts and vendors from here, and keep every call on their record. Connect once with your JustCall account.</p>'
    +(JC.connecting?'<div class="jc-connect-wait"><span class="jc-spin"></span>Waiting for JustCall to confirm…</div>'
      :'<div class="ep-form-group jc-connect-field"><label class="ep-form-label" for="jc-email">JustCall business email</label>'
        +'<input class="ep-form-input" id="jc-email" type="email" value="'+attrSafe(JC.email||(typeof finEmailOf==='function'?finEmailOf(CURRENT_USER):''))+'" placeholder="name@company.com" onkeydown="if(event.key===\'Enter\')jcConnect()"></div>'
        +'<button class="btn-primary jc-connect-btn" onclick="jcConnect()">Continue to JustCall</button>')
    +'<ul class="jc-connect-points"><li>You sign in on JustCall\'s own page - ADT never sees your password.</li>'
    +'<li>Calls use your JustCall numbers and are logged against the client or vendor.</li>'
    +'<li>Disconnect any time from this page.</li></ul>'
    +'</div></div>';
}

/* ── The dialer ── */
function jcSync(){const n=document.getElementById('jc-num'),q=document.getElementById('jc-q');if(n)JC.dial=n.value;if(q)JC.q=q.value;
  if(document.getElementById('csw-jc-code'))JC.code=getCSValue('jc-code')||JC.code;if(document.getElementById('csw-jc-from'))JC.number=getCSValue('jc-from')||JC.number;}
function jcKey(k){jcSync();JC.dial=(JC.dial+k).slice(0,15);const n=document.getElementById('jc-num');if(n){n.value=JC.dial;n.focus();}}
function jcBack(){jcSync();JC.dial=JC.dial.slice(0,-1);const n=document.getElementById('jc-num');if(n)n.value=JC.dial;}
function jcSearch(){jcSync();const box=document.getElementById('jc-matches');if(box)box.innerHTML=jcMatchesHTML();}
function jcMatchesHTML(){const m=jcMatches();
  return m.length?m.map(function(c,i){return '<button type="button" class="jc-contact" onclick="jcDialContact('+i+')"><span class="jc-ava">'+sbEsc((c.name.split(' ').map(function(w){return w[0];}).join('')).slice(0,2).toUpperCase())+'</span>'
    +'<span class="jc-c-txt"><span class="jc-c-name">'+sbEsc(c.name)+'</span><span class="jc-c-sub">'+sbEsc(c.sub)+' · '+sbEsc(c.number)+'</span></span><span class="jc-c-call">'+JC_ICO.phone+'</span></button>';}).join('')
    :'<div class="jc-empty">No contact matches. Type a number on the keypad instead.</div>';}
function jcDialContact(i){jcSync();const c=jcMatches()[i];if(!c)return;jcStart({name:c.name,number:c.number,linkType:c.linkType,linkId:c.linkId});}
function jcDialNumber(){jcSync();const d=JC.dial.replace(/[^\d*#]/g,'');if(d.length<6){showToast('Enter the number to call','error');return;}
  const num=JC.code+' '+d,known=jcContacts().find(function(c){return c.number.replace(/\D/g,'').slice(-10)===d.slice(-10);});
  jcStart(known?{name:known.name,number:num,linkType:known.linkType,linkId:known.linkId}:{name:'',number:num,linkType:'',linkId:null});}
let jcTimer=null;
function jcStart(c){
  if(JC.call){showToast('You are already on a call','error');return;}
  if(JC.ended){showToast('Save the last call first','error','Pick its outcome below the dialer.');return;}
  JC.call=Object.assign({start:Date.now(),muted:false,held:false,note:''},c);JC.dial='';
  renderADTPage();
  clearInterval(jcTimer);jcTimer=setInterval(function(){const el=document.getElementById('jc-timer');if(!JC.call){clearInterval(jcTimer);return;}if(el)el.textContent=jcFmt((Date.now()-JC.call.start)/1000);},1000);
}
function jcToggle(k){if(!JC.call)return;const n=document.getElementById('jc-note');if(n)JC.call.note=n.value;JC.call[k]=!JC.call[k];renderADTPage();}
function jcEnd(){if(!JC.call)return;const n=document.getElementById('jc-note');if(n)JC.call.note=n.value;
  clearInterval(jcTimer);JC.ended=Object.assign({},JC.call,{secs:Math.max(1,Math.round((Date.now()-JC.call.start)/1000))});JC.call=null;renderADTPage();}
function jcSave(){
  const e=JC.ended;if(!e)return;const out=getCSValue('jc-out'),noteEl=document.getElementById('jc-wrap-note'),note=noteEl?noteEl.value.trim():e.note;
  if(!out){showToast('Pick the call outcome','error');return;}
  const st=stampNow(),connected=out==='Connected',status=connected?'Completed':out==='No Answer'||out==='Busy'?'Missed':'Follow Up';
  const r={id:callData.reduce(function(m,x){return Math.max(m,x.id);},0)+1,key:callData.reduce(function(m,x){return Math.max(m,x.key);},0)+1,dir:'Outgoing',name:e.name,number:e.number,from:JC.number,
    linkType:e.linkType,linkId:e.linkId,secs:connected?e.secs:0,outcome:out,note:note,agent:CURRENT_USER,status:status,createdBy:CURRENT_USER,createdAt:axStamp()};
  r.keyStr=FIN.call.keyOf(r);r.logs=[{date:st.date,time:st.time,user:CURRENT_USER,status:status,action:'Call logged: '+out+'.'}];
  callData.unshift(r);jcMirror(r);JC.ended=null;lpLanded('crm-calls',r.id);renderADTPage();
  showToast('Call logged','success',(e.name||e.number)+' - '+out+'.');
}
function jcDiscard(){JC.ended=null;renderADTPage();}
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
function jcWorkspaceHTML(){
  const keys=['1','2','3','4','5','6','7','8','9','*','0','#'];
  let main;
  if(JC.call){const c=JC.call;
    main='<div class="jc-live"><div class="jc-live-top"><span class="jc-live-dot"></span>On a call · <span id="jc-timer">'+jcFmt((Date.now()-c.start)/1000)+'</span>'+(c.held?' · on hold':'')+(c.muted?' · muted':'')+'</div>'
      +'<div class="jc-live-name">'+sbEsc(c.name||c.number)+'</div><div class="jc-live-sub">'+sbEsc(c.name?c.number:'Unknown number')+(c.linkType?' · '+c.linkType:'')+'</div>'
      +'<textarea class="ep-form-input ax-notes" id="jc-note" placeholder="Notes while you talk">'+sbEsc(c.note)+'</textarea>'
      +'<div class="jc-live-btns"><button class="btn-outline" onclick="jcToggle(\'muted\')">'+(c.muted?'Unmute':'Mute')+'</button>'
      +'<button class="btn-outline" onclick="jcToggle(\'held\')">'+(c.held?'Resume':'Hold')+'</button><button class="btn-primary" onclick="jcEnd()">End Call</button></div></div>';
  }else if(JC.ended){const e=JC.ended;
    main='<div class="jc-live"><div class="jc-live-top">Call ended · '+jcFmt(e.secs)+'</div><div class="jc-live-name">'+sbEsc(e.name||e.number)+'</div>'
      +'<div class="ep-form-group"><label class="ep-form-label">Outcome <span class="req">*</span></label>'+axCS('jc-out',JC_OUTCOMES,'','Select Outcome')+'</div>'
      +'<div class="ep-form-group"><label class="ep-form-label">Note</label><textarea class="ep-form-input ax-notes" id="jc-wrap-note" placeholder="What was agreed">'+sbEsc(e.note)+'</textarea></div>'
      +'<div class="jc-live-btns"><button class="btn-outline" onclick="jcDiscard()">Discard</button><button class="btn-primary" onclick="jcSave()">Save Call</button></div></div>';
  }else{
    main='<div class="jc-pad"><div class="jc-num-row">'+axCS('jc-code',JC_CODES,JC.code,'Code')
      +'<input class="ep-form-input jc-num" id="jc-num" value="'+attrSafe(JC.dial)+'" placeholder="Number" onkeydown="if(event.key===\'Enter\')jcDialNumber()">'
      +'<button type="button" class="jc-del" title="Delete a digit" aria-label="Delete a digit" onclick="jcBack()">'+JC_ICO.back+'</button></div>'
      +'<div class="jc-keys">'+keys.map(function(k){return '<button type="button" class="jc-key" onclick="jcKey(\''+k+'\')">'+k+'</button>';}).join('')+'</div>'
      +'<button class="btn-primary jc-call-btn" onclick="jcDialNumber()">'+JC_ICO.phone+'Call</button></div>';
  }
  return '<div class="jc-work">'
    +'<div class="jc-card jc-card-dial"><div class="jc-card-head"><span class="lp-sb-section-title">Dialer</span>'
      +'<span class="jc-from">From '+axCS('jc-from',JC_NUMBERS,JC.number,'Number')+'</span></div>'+main+'</div>'
    +'<div class="jc-card jc-card-contacts"><div class="jc-card-head"><span class="lp-sb-section-title">Quick Dial</span>'
      +'<span class="jc-status"><span class="jc-ok-dot"></span>JustCall connected · '+sbEsc(JC.email)+' <button class="btn-outline btn-sm" onclick="jcDisconnect()">Disconnect</button></span></div>'
      +'<input class="ep-form-input" id="jc-q" value="'+attrSafe(JC.q)+'" placeholder="Search a client contact or vendor" oninput="jcSearch()">'
      +'<div class="jc-matches" id="jc-matches">'+jcMatchesHTML()+'</div></div>'
    +'</div>';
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
  gate:function(){return JC.connected?'':jcConnectHTML();},
  head:jcWorkspaceHTML,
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
      +axField(JC_ICO.link,'Linked To',jcLinkHTML(r)||'Not linked')+axField(AX_ICO.fUser,'Agent',sbEsc(r.agent))
      +axField(FIN_ICO.note,'Note',sbEsc(r.note),true)
      +'</div><div class="fin-kid-btns"><button class="btn-outline" onclick="callRedial('+r.id+')">'+JC_ICO.phone+'Call Again</button></div><div class="lp-sb-detail-grid">';
  },
  form:[],blank:function(){return {};},draftOf:function(){return {};},make:function(){return {};},addSub:''
});
Object.assign(SB_STATUS_TONE,{'follow-up':'wait',missed:'bad'});
