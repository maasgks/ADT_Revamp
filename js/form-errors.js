/* ══ REQUIRED FIELDS: SHOW EVERY MISSING ONE AT ONCE ═════════════════════
   Ding (vendor/ding) holds one toast at a time - a new one replaces the
   last (held:'replace' in core.js) - and each form's check stops at the
   first empty field. So filling a form meant "First Name is required",
   fill it, Save, "Last Name is required", and so on, one field per click.

   This sits in front of showToast(): when a form reports "<Field> is
   required", every required field still empty in that form is marked in
   place (red outline and a "Required" line under it), the page scrolls to
   the first one, and Ding shows ONE toast naming all of them. A mark clears
   itself as soon as its field is filled. No form's own check had to change.

   A field counts as required when its label carries the red star
   (<span class="req">*</span>), inside an .ep-form-group. */
(function(){
  const NEED=/^\s*(.+?)\s+(?:is|are)\s+required\.?\s*$/i;
  const vis=function(e){return !!(e&&e.offsetParent!==null);};
  const clean=function(t){return String(t||'').replace(/\*/g,'').replace(/\s+/g,' ').trim().toLowerCase();};

  /* The form in front: the open popup if there is one, else the page. */
  function feScope(){
    const pops=Array.prototype.filter.call(document.querySelectorAll('.ct-modal,.modal-overlay .modal,[role="dialog"]'),vis);
    return pops.length?pops[pops.length-1]:document;
  }
  function feLabel(g){
    const l=g.querySelector('.ep-form-label,label');
    return l?clean(l.textContent):'';
  }
  function feRequired(g){
    const l=g.querySelector('.ep-form-label,label');
    return !!(l&&l.querySelector('.req,[class$="-req"]'));
  }
  /* true: empty, false: filled, null: a control this cannot read (chips,
     Yes/No buttons, uploads) - those are only marked when named. */
  function feEmpty(g){
    if(g.classList.contains('exp-dim')||g.closest('.exp-dim'))return false;
    const txt=Array.prototype.filter.call(g.querySelectorAll('input,textarea,select'),function(i){
      return !i.disabled&&!i.readOnly&&vis(i)&&!/^(hidden|checkbox|radio|file|button|submit)$/i.test(i.type||'')&&!i.closest('.cs-dropdown,.cs-menu');
    });
    const cs=Array.prototype.filter.call(g.querySelectorAll('.cs-wrap'),vis);
    if(!txt.length&&!cs.length)return null;
    const txtEmpty=txt.length&&txt.every(function(i){return !String(i.value||'').trim();});
    const csEmpty=cs.length&&cs.every(function(w){const t=w.querySelector('.cs-trigger');return !t||t.classList.contains('cs-placeholder');});
    if(txt.length&&cs.length)return !!(txtEmpty||csEmpty);
    return !!(txtEmpty||csEmpty);
  }
  function feMark(g){
    g.classList.add('is-invalid','fe-invalid');
    if(!g.querySelector(':scope > .fe-msg')){const m=document.createElement('div');m.className='fe-msg';m.textContent='Required';g.appendChild(m);}
  }
  function feUnmark(g){
    g.classList.remove('is-invalid','fe-invalid');
    const m=g.querySelector(':scope > .fe-msg');if(m)m.remove();
  }
  /* Marks every empty required field in the form in front; returns their labels. */
  function feMarkAll(named){
    const root=feScope(),want=clean(named),out=[];
    Array.prototype.forEach.call(root.querySelectorAll('.fe-invalid'),feUnmark);
    Array.prototype.forEach.call(root.querySelectorAll('.ep-form-group'),function(g){
      if(!vis(g))return;
      const lab=feLabel(g),e=feEmpty(g);
      const hit=(feRequired(g)&&e===true)||(want&&lab===want&&e!==false);
      if(hit){feMark(g);out.push({g:g,label:g.querySelector('.ep-form-label,label').textContent.replace(/\*/g,'').trim()});}
    });
    return out;
  }
  /* A mark goes the moment its field is filled (or touched, for the ones
     that cannot be read). Custom selects pick on click, so check after it. */
  function feRecheck(){
    Array.prototype.forEach.call(document.querySelectorAll('.fe-invalid'),function(g){
      if(!document.body.contains(g))return;
      const e=feEmpty(g);if(e===false)feUnmark(g);
    });
  }
  document.addEventListener('input',feRecheck,true);
  document.addEventListener('change',feRecheck,true);
  document.addEventListener('click',function(ev){
    const g=ev.target.closest&&ev.target.closest('.fe-invalid');
    if(g&&feEmpty(g)===null)feUnmark(g);
    setTimeout(feRecheck,0);
  },true);

  const base=window.showToast;
  if(typeof base!=='function')return;
  window.showToast=function(title,type,sub,opts){
    const m=type==='error'&&typeof title==='string'?title.match(NEED):null;
    if(!m)return base.apply(this,arguments);
    let list=[];
    try{list=feMarkAll(m[1]);}catch(e){list=[];}
    if(list.length){
      const first=list[0].g;
      first.scrollIntoView({behavior:'smooth',block:'center'});
      const f=first.querySelector('input:not([disabled]),textarea:not([disabled]),.cs-trigger');
      if(f&&f.focus)try{f.focus({preventScroll:true});}catch(e){}
    }
    const names=list.map(function(x){return x.label;});
    /* The field the form named may sit on another step - keep it in the list. */
    if(!names.some(function(n){return clean(n)===clean(m[1]);}))names.unshift(m[1]);
    if(names.length<=1)return base.apply(this,arguments);
    return base.call(this,names.length+' required fields are empty',
      'error',names.length>4?names.slice(0,4).join(', ')+' and '+(names.length-4)+' more':names.slice(0,-1).join(', ')+' and '+names[names.length-1],opts);
  };
})();
