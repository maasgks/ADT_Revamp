/* ══ BULK UPLOAD EMPLOYEES ═════════════════════════════════════════════════
   Create New Employee (js/employee-add.js) adds one person through four steps.
   This adds many from one Excel sheet, and it is the same intake: the columns
   are that form's fields, the accepted values are that form's option lists
   (EA_GENDERS, EA_DEPTS, the live teams…), and the record written at the end is
   the one eaSubmit() writes. A value the form would refuse, the sheet refuses.

   THE FLOW IS THREE MOVES, AND THE FOOTER BUTTON NAMES THE NEXT ONE:
     1  Download Format   a blank .xlsx with the nineteen headers, dropdowns on
                          every column that has a fixed list, and an
                          Instructions sheet saying what each column accepts
     2  Validate File     reads the sheet in the browser and checks every row;
                          nothing is created yet
     3  Create Employees  writes the valid rows; invalid and duplicate rows are
                          skipped and can be downloaded, fixed and re-uploaded

   EBU_COLS IS THE ONE TABLE. The template's header row, its dropdowns, the
   Instructions sheet, the header check on upload, the per-row validation and
   the record that is written are all read from it, so a new column is one line
   here and cannot drift between the file we hand out and the file we accept.

   READING THE FILE. An .xlsx is a zip of XML parts. The zip directory is read
   by hand (the mirror of the writer in ts-export.js), members are inflated with
   the browser's own DecompressionStream, and the XML goes through DOMParser —
   so, like the export, there is no library to load.

   STRICTLY ADDITIVE. The popup mounts itself on <body>; the listing pages are
   not rebuilt to host it. The only hooks outside this file are the topbar
   button in index.html and one guarded ebuSyncTopbar() call in renderer.js.
   Direct Employees only: the sheet carries Work Location, which is the Direct
   form's field — Global employees need Country of Work and Worker Type. */

const EBU_MAX_ROWS=500;
const EBU_MAX_BYTES=5*1024*1024;
const EBU_START_STATUSES=['Pending','Onboarding'];
const EBU_DEFAULT_STATUS='Pending';
const EBU_DEFAULT_ID_PROOF='Aadhar Card';
const EBU_MIN_AGE=18;

/* Option pools are functions so they are read when used, not when this file
   loads — a team created on the Teams page is valid in the very next upload. */
const EBU_POOLS={
  dial:function(){return typeof EA_DIAL_CODES!=='undefined'?EA_DIAL_CODES:['+91'];},
  gender:function(){return typeof EA_GENDERS!=='undefined'?EA_GENDERS:[];},
  nationality:function(){return typeof EA_NATIONALITIES!=='undefined'?EA_NATIONALITIES:[];},
  empType:function(){return typeof EA_EMP_TYPES!=='undefined'?EA_EMP_TYPES:[];},
  dept:function(){return typeof EA_DEPTS!=='undefined'?EA_DEPTS:[];},
  designation:function(){return typeof EA_DESIGNATIONS!=='undefined'?EA_DESIGNATIONS:[];},
  location:function(){return typeof EA_LOCATIONS!=='undefined'?EA_LOCATIONS:[];},
  idProof:function(){return typeof EA_ID_PROOFS!=='undefined'?EA_ID_PROOFS:[];},
  teamRole:function(){return typeof EA_TEAM_ROLES!=='undefined'?EA_TEAM_ROLES:[];}
};
function ebuTeams(){return (typeof teamsData!=='undefined'?teamsData:[]).map(function(t){return t.name;});}
function ebuAccessRoles(){return (typeof EA_ACCESS_ROLES!=='undefined'?EA_ACCESS_ROLES:[]).map(function(r){return r.name;});}

/* type   text | email | dial | phone | date | list | multi
   req    the cell may not be blank
   def    what a blank cell means
   strict false = the sheet offers the dropdown but does not refuse other text
          (comma-separated cells, and names the Lists sheet cannot enumerate) */
const EBU_COLS=[
  {k:'fname',label:'First Name',type:'text',req:true,w:18,help:'Text, up to 50 characters'},
  {k:'lname',label:'Last Name',type:'text',req:true,w:18,help:'Text, up to 50 characters'},
  {k:'email',label:'Email',type:'email',req:true,w:30,help:'Work email. Must be unique — not used by an existing employee or another row',alias:['work email','email address']},
  {k:'dial',label:'Country Code',type:'dial',req:true,w:14,opts:EBU_POOLS.dial,help:'Dialling code with or without the +'},
  {k:'phone',label:'Phone Number',type:'phone',req:true,w:18,help:'Digits only, 7 to 15, without the country code',alias:['phone','mobile number','contact number']},
  {k:'gender',label:'Gender',type:'list',req:true,w:18,opts:EBU_POOLS.gender},
  {k:'dob',label:'Date of Birth',type:'date',req:true,w:16,help:'DD-MM-YYYY. Employee must be at least '+EBU_MIN_AGE,alias:['dob']},
  {k:'nationality',label:'Nationality',type:'list',req:true,w:18,opts:EBU_POOLS.nationality},
  {k:'status',label:'Employee Status',type:'list',w:18,opts:function(){return EBU_START_STATUSES;},def:EBU_DEFAULT_STATUS,
   help:'Where the record starts. Blank uses the status chosen in the Bulk Upload popup ('+EBU_DEFAULT_STATUS+' unless changed)',alias:['status']},
  {k:'doj',label:'Joining Date',type:'date',req:true,w:16,help:'DD-MM-YYYY',alias:['date of joining','doj']},
  {k:'empType',label:'Employment Type',type:'list',req:true,w:18,opts:EBU_POOLS.empType},
  {k:'dept',label:'Department',type:'list',req:true,w:18,opts:EBU_POOLS.dept},
  {k:'designation',label:'Designation',type:'list',req:true,w:22,opts:EBU_POOLS.designation},
  {k:'location',label:'Work Location',type:'list',req:true,w:18,opts:EBU_POOLS.location},
  {k:'idProofs',label:'ID Proof',type:'multi',w:20,opts:EBU_POOLS.idProof,def:EBU_DEFAULT_ID_PROOF,strict:false,
   help:'Blank means '+EBU_DEFAULT_ID_PROOF+'. Separate more than one with a comma',alias:['id proofs','select id proof']},
  {k:'teams',label:'Assigned Team',type:'multi',w:22,opts:ebuTeams,strict:false,
   help:'Optional. A team that already exists. Separate more than one with a comma',alias:['assigned teams','assign teams','team']},
  {k:'manager',label:'Reporting Manager',type:'text',w:22,
   help:'Optional. Full name of a member of the first Assigned Team'},
  {k:'teamRole',label:'Role within Team',type:'list',w:20,opts:EBU_POOLS.teamRole,
   help:'Optional. Needs an Assigned Team',alias:['team role']},
  {k:'accessRole',label:'Access Role',type:'list',req:true,w:18,opts:ebuAccessRoles}
];
function ebuCol(k){return EBU_COLS.find(function(c){return c.k===k;});}
function ebuOpts(c){return c.opts?c.opts():[];}

/* ── State ─────────────────────────────────────────────────────────────────
   phase   idle       nothing chosen — dropzone and recent uploads
           file       a file is chosen, not yet read
           busy       being read and checked
           checked    result on screen, waiting for Create */
let ebu={open:false,phase:'idle',file:null,fileErr:null,result:null,filter:'all',banner:null,token:0,defStatus:EBU_DEFAULT_STATUS,book:null};

/* Recent uploads. The seeded entry is three people who are really in the
   directory, so its Download Results is a true file rather than a prop. */
let ebuSeq=1001;
const ebuHistory=[
  {id:'EBU-1001',file:'Opendhi employees.xlsx',date:'14 Nov 2026',time:'11:07:20 AM',user:'Karan Shah',seedIds:['EMP005','EMP006','EMP007']}
];

/* ── Small helpers ─────────────────────────────────────────────────────────*/
function ebuEsc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function ebuNorm(v){return String(v==null?'':v).toLowerCase().replace(/\*/g,'').replace(/[^a-z0-9]+/g,' ').trim();}
function ebuPlural(n,one,many){return n+' '+(n===1?one:(many||one+'s'));}
function ebuSize(b){return b<1024?b+' B':b<1048576?Math.max(1,Math.round(b/1024))+' KB':(b/1048576).toFixed(1)+' MB';}
function ebuCompany(){
  const el=document.getElementById('entity-trigger');
  return (el&&el.getAttribute('title'))||'Opendhi';
}
function ebuToast(title,type,sub){if(typeof showToast==='function')showToast(title,type,sub);}
const EBU_ICO={
  x:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  lock:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
  up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  down:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  sheet:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/><line x1="12" y1="11" x2="12" y2="19"/></svg>',
  trash:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>',
  tick:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg>',
  warn:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="13"/><line x1="12" y1="16.5" x2="12" y2="16.6"/></svg>'
};

/* ══ THE TEMPLATE ═══════════════════════════════════════════════════════════
   Not tsxWorkbook(): that writer makes reports — a title, two lines of
   provenance, then the table — and an import sheet needs its headers on row 1
   and nothing above them. The zip container (tsxZip) and the escaping are the
   shared ones; only the sheets and the style table are this file's.

   Every data column is formatted as Text. Left as General, Excel turns +91
   into 91, drops the leading zero of a phone number and rewrites a typed date
   into whatever the machine's locale prefers. */
const EBU_STYLES='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
+'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
+'<fonts count="5">'
  +'<font><sz val="10"/><color rgb="FF0F172A"/><name val="Calibri"/></font>'
  +'<font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>'
  +'<font><b/><sz val="10"/><color rgb="FF0F172A"/><name val="Calibri"/></font>'
  +'<font><b/><sz val="14"/><color rgb="FF0F172A"/><name val="Calibri"/></font>'
  +'<font><sz val="10"/><color rgb="FFB83A3A"/><name val="Calibri"/></font>'
+'</fonts>'
+'<fills count="5">'
  +'<fill><patternFill patternType="none"/></fill>'
  +'<fill><patternFill patternType="gray125"/></fill>'
  +'<fill><patternFill patternType="solid"><fgColor rgb="FF0F172A"/><bgColor indexed="64"/></patternFill></fill>'
  +'<fill><patternFill patternType="solid"><fgColor rgb="FFE5E7EB"/><bgColor indexed="64"/></patternFill></fill>'
  +'<fill><patternFill patternType="solid"><fgColor rgb="FFFEE2E2"/><bgColor indexed="64"/></patternFill></fill>'
+'</fills>'
+'<borders count="2">'
  +'<border><left/><right/><top/><bottom/><diagonal/></border>'
  +'<border>'
    +'<left style="thin"><color rgb="FFCBD5E1"/></left><right style="thin"><color rgb="FFCBD5E1"/></right>'
    +'<top style="thin"><color rgb="FFCBD5E1"/></top><bottom style="thin"><color rgb="FFCBD5E1"/></bottom><diagonal/></border>'
+'</borders>'
+'<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
+'<cellXfs count="7">'
  +'<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'                                                         /* 0 plain            */
  +'<xf numFmtId="49" fontId="1" fillId="2" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">'
    +'<alignment vertical="center" wrapText="1"/></xf>'                                                                     /* 1 required header  */
  +'<xf numFmtId="49" fontId="2" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">'
    +'<alignment vertical="center" wrapText="1"/></xf>'                                                                     /* 2 optional header  */
  +'<xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>'                                  /* 3 text cell        */
  +'<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>'                                           /* 4 title            */
  +'<xf numFmtId="49" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1">'
    +'<alignment vertical="top" wrapText="1"/></xf>'                                                                        /* 5 instruction cell */
  +'<xf numFmtId="49" fontId="4" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">'
    +'<alignment vertical="top" wrapText="1"/></xf>'                                                                        /* 6 error cell       */
+'</cellXfs>'
+'<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>'
+'</styleSheet>';
const EBU_S={plain:0,headReq:1,headOpt:2,text:3,title:4,note:5,error:6};
const EBU_XML_HEAD='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const EBU_NS='xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';

function ebuCell(col,row,style,value){
  return '<c r="'+tsxColLetter(col)+row+'" s="'+style+'" t="inlineStr"><is><t xml:space="preserve">'+tsxXmlEsc(value)+'</t></is></c>';
}
/* The sheet people fill in. `rows` are objects keyed like EBU_COLS; `errors`,
   when given, adds an Errors column on the right (the fix-and-re-upload file —
   the upload ignores columns it does not know, so it goes straight back in). */
function ebuDataSheetXml(rows,errors){
  const cols=EBU_COLS,n=cols.length+(errors?1:0),last=tsxColLetter(n);
  const lastRow=Math.max(EBU_MAX_ROWS+1,rows.length+1);
  let xml=EBU_XML_HEAD+'<worksheet '+EBU_NS+'>'
    +'<dimension ref="A1:'+last+Math.max(1,rows.length+1)+'"/>'
    +'<sheetViews><sheetView tabSelected="1" workbookViewId="0">'
      +'<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>'
    +'</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>';
  cols.forEach(function(c,i){xml+='<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+(c.w||18)+'" style="'+EBU_S.text+'" customWidth="1"/>';});
  if(errors)xml+='<col min="'+n+'" max="'+n+'" width="60" customWidth="1"/>';
  xml+='</cols><sheetData><row r="1" ht="28" customHeight="1">';
  cols.forEach(function(c,i){xml+=ebuCell(i+1,1,c.req?EBU_S.headReq:EBU_S.headOpt,c.label);});
  if(errors)xml+=ebuCell(n,1,EBU_S.headOpt,'Errors');
  xml+='</row>';
  rows.forEach(function(r,ri){
    xml+='<row r="'+(ri+2)+'">';
    cols.forEach(function(c,i){
      const v=r[c.k];
      if(v!=null&&v!=='')xml+=ebuCell(i+1,ri+2,EBU_S.text,v);
    });
    if(errors)xml+=ebuCell(n,ri+2,EBU_S.error,errors[ri]||'');
    xml+='</row>';
  });
  xml+='</sheetData>';
  /* Dropdowns and prompts. A list column points at its column on the Lists
     sheet, which has no 255-character limit and stays editable. */
  const dv=[];
  let listCol=0;
  cols.forEach(function(c,i){
    const L=tsxColLetter(i+1),ref=L+'2:'+L+lastRow;
    const opts=ebuOpts(c);
    if((c.type==='list'||c.type==='multi'||c.type==='dial')&&opts.length){
      listCol++;
      const src='Lists!$'+tsxColLetter(listCol)+'$2:$'+tsxColLetter(listCol)+'$'+(opts.length+1);
      const strict=c.strict!==false;
      dv.push('<dataValidation type="list" allowBlank="1" showInputMessage="1" showErrorMessage="'+(strict?1:0)+'"'
        +' errorTitle="'+tsxXmlEsc(c.label)+'" error="Pick a value from the list."'
        +(c.help?' promptTitle="'+tsxXmlEsc(c.label)+'" prompt="'+tsxXmlEsc(c.help)+'"':'')
        +' sqref="'+ref+'"><formula1>'+src+'</formula1></dataValidation>');
    }else if(c.help){
      dv.push('<dataValidation allowBlank="1" showInputMessage="1" promptTitle="'+tsxXmlEsc(c.label)+'" prompt="'+tsxXmlEsc(c.help)+'" sqref="'+ref+'"/>');
    }
  });
  if(dv.length)xml+='<dataValidations count="'+dv.length+'">'+dv.join('')+'</dataValidations>';
  xml+='<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/></worksheet>';
  return xml;
}
function ebuAccepts(c){
  const opts=ebuOpts(c);
  if(opts.length)return (c.type==='multi'?'One or more of: ':'One of: ')+opts.join(', ')+(c.help?'. '+c.help:'');
  if(c.type==='multi'&&c.k==='teams')return 'No teams exist yet — leave blank';
  return c.help||'Text';
}
function ebuInstructionsSheetXml(sample){
  const lines=[
    'Fill one employee per row on the Employees sheet, starting from row 2. Do not rename, reorder or delete the header row.',
    'Columns with a dark header are required. Columns with a grey header are optional.',
    'Up to '+EBU_MAX_ROWS+' employees per file. Upload the file as .xlsx, then choose Validate File — nothing is created until you confirm.'
  ];
  const head=lines.length+3;
  let xml=EBU_XML_HEAD+'<worksheet '+EBU_NS+'><sheetViews><sheetView showGridLines="0" workbookViewId="0"/></sheetViews>'
    +'<sheetFormatPr defaultRowHeight="15"/>'
    +'<cols><col min="1" max="1" width="6" customWidth="1"/><col min="2" max="2" width="22" customWidth="1"/>'
    +'<col min="3" max="3" width="12" customWidth="1"/><col min="4" max="4" width="78" customWidth="1"/>'
    +'<col min="5" max="5" width="26" customWidth="1"/></cols><sheetData>'
    +'<row r="1" ht="22" customHeight="1">'+ebuCell(1,1,EBU_S.title,'Bulk Employee Upload — how to fill this file')+'</row>';
  lines.forEach(function(l,i){xml+='<row r="'+(i+2)+'">'+ebuCell(1,i+2,EBU_S.plain,(i+1)+'.  '+l)+'</row>';});
  xml+='<row r="'+head+'" ht="22" customHeight="1">'
    +['#','Column','Required','What it accepts','Example'].map(function(h,i){return ebuCell(i+1,head,EBU_S.headReq,h);}).join('')+'</row>';
  EBU_COLS.forEach(function(c,i){
    const r=head+1+i;
    xml+='<row r="'+r+'">'+ebuCell(1,r,EBU_S.note,String(i+1))+ebuCell(2,r,EBU_S.note,c.label)
      +ebuCell(3,r,EBU_S.note,c.req?'Yes':'No')+ebuCell(4,r,EBU_S.note,ebuAccepts(c))
      +ebuCell(5,r,EBU_S.note,sample[c.k]||'')+'</row>';
  });
  xml+='</sheetData><pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/></worksheet>';
  return xml;
}
function ebuListsSheetXml(){
  const lists=EBU_COLS.filter(function(c){return (c.type==='list'||c.type==='multi'||c.type==='dial')&&ebuOpts(c).length;});
  const depth=lists.reduce(function(m,c){return Math.max(m,ebuOpts(c).length);},0);
  let xml=EBU_XML_HEAD+'<worksheet '+EBU_NS+'><sheetFormatPr defaultRowHeight="15"/><cols>';
  lists.forEach(function(c,i){xml+='<col min="'+(i+1)+'" max="'+(i+1)+'" width="24" style="'+EBU_S.text+'" customWidth="1"/>';});
  xml+='</cols><sheetData><row r="1">'+lists.map(function(c,i){return ebuCell(i+1,1,EBU_S.headOpt,c.label);}).join('')+'</row>';
  for(let r=0;r<depth;r++){
    xml+='<row r="'+(r+2)+'">';
    lists.forEach(function(c,i){const v=ebuOpts(c)[r];if(v!=null)xml+=ebuCell(i+1,r+2,EBU_S.text,v);});
    xml+='</row>';
  }
  return xml+'</sheetData></worksheet>';
}
function ebuWorkbookBlob(rows,errors){
  const sample=ebuSampleRows()[0]||{};
  const sheets=[['Employees',ebuDataSheetXml(rows,errors)],['Instructions',ebuInstructionsSheetXml(sample)],['Lists',ebuListsSheetXml()]];
  const ct='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const types=EBU_XML_HEAD+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
    +'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
    +'<Default Extension="xml" ContentType="application/xml"/>'
    +'<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
    +sheets.map(function(s,i){return '<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';}).join('')
    +'<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>';
  const rootRels=EBU_XML_HEAD+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    +'<Relationship Id="rId1" Type="'+ct+'/officeDocument" Target="xl/workbook.xml"/></Relationships>';
  const wb=EBU_XML_HEAD+'<workbook '+EBU_NS+' xmlns:r="'+ct+'"><sheets>'
    +sheets.map(function(s,i){return '<sheet name="'+s[0]+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>';}).join('')
    +'</sheets></workbook>';
  const wbRels=EBU_XML_HEAD+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    +sheets.map(function(s,i){return '<Relationship Id="rId'+(i+1)+'" Type="'+ct+'/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>';}).join('')
    +'<Relationship Id="rId'+(sheets.length+1)+'" Type="'+ct+'/styles" Target="styles.xml"/></Relationships>';
  const files=[
    {name:'[Content_Types].xml',data:tsxBytes(types)},{name:'_rels/.rels',data:tsxBytes(rootRels)},
    {name:'xl/workbook.xml',data:tsxBytes(wb)},{name:'xl/_rels/workbook.xml.rels',data:tsxBytes(wbRels)},
    {name:'xl/styles.xml',data:tsxBytes(EBU_STYLES)}
  ];
  sheets.forEach(function(s,i){files.push({name:'xl/worksheets/sheet'+(i+1)+'.xml',data:tsxBytes(s[1])});});
  return tsxZip(files);
}
/* Sample rows are built from the live option lists, so the sample always
   passes its own validation — including the team and its manager. */
function ebuSampleRows(){
  const pick=function(k,i){const o=ebuOpts(ebuCol(k));return o.length?o[i%o.length]:'';};
  const team=(typeof teamsData!=='undefined'&&teamsData[0])||null;
  const mgr=team&&team.membersList&&team.membersList[0]?team.membersList[0].name:'';
  const people=[
    ['Tanvi','Desai','Female','14-03-1994','05-01-2027'],['Rahul','Nair','Male','22-08-1990','05-01-2027'],
    ['Aditi','Kulkarni','Female','09-11-1996','12-01-2027'],['Imran','Qureshi','Male','30-06-1988','12-01-2027'],
    ['Sneha','Pillai','Female','17-02-1993','19-01-2027']
  ];
  return people.map(function(p,i){
    const withTeam=team&&i<2;
    return {fname:p[0],lname:p[1],email:(p[0]+'.'+p[1]).toLowerCase()+'@opendhi.in',dial:'+91',phone:'98200'+String(41000+i*137),
      gender:p[2],dob:p[3],nationality:'India',status:i===4?'Onboarding':'Pending',doj:p[4],
      empType:pick('empType',0),dept:pick('dept',i+4),designation:pick('designation',i),location:pick('location',i),
      idProofs:i===1?'Aadhar Card, PAN Card':(i===3?'':'Aadhar Card'),
      teams:withTeam?team.name:'',manager:withTeam&&i===0?mgr:'',teamRole:withTeam?'Member':'',accessRole:pick('accessRole',0)};
  });
}
function ebuDownload(kind){
  try{
    if(kind==='sample')tsxSave(ebuWorkbookBlob(ebuSampleRows()),'Employee_Bulk_Upload_Sample.xlsx');
    else tsxSave(ebuWorkbookBlob([]),'Employee_Bulk_Upload_Format.xlsx');
  }catch(err){
    console.error('Bulk upload template failed',err);
    ebuToast('Download failed','error','The file could not be created.');return;
  }
  ebuToast(kind==='sample'?'Sample downloaded':'Format downloaded','success',
    kind==='sample'?'Five example employees, ready to validate as they are.':'Fill one employee per row, then upload the file here.');
}

/* ══ READING AN .XLSX ═══════════════════════════════════════════════════════
   Errors raised here carry a `user` message — what the popup shows — so a
   broken file reads as "this is not a workbook", never as a stack trace. */
function ebuFail(msg,list){const e=new Error(msg);e.user=msg;e.list=list||null;return e;}
function ebuZipIndex(u8){
  if(u8.length>4&&u8[0]===0xD0&&u8[1]===0xCF&&u8[2]===0x11&&u8[3]===0xE0)
    throw ebuFail('This is an older .xls workbook or a password-protected file. Save it as an unprotected .xlsx and upload again.');
  const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength);
  let end=-1;
  for(let i=u8.length-22,stop=Math.max(0,u8.length-65558);i>=stop;i--){
    if(dv.getUint32(i,true)===0x06054b50){end=i;break;}
  }
  if(end<0)throw ebuFail('This file is not a valid Excel workbook. Download the format and fill that file in.');
  const count=dv.getUint16(end+10,true);
  let off=dv.getUint32(end+16,true);
  const dec=new TextDecoder(),out={};
  for(let i=0;i<count;i++){
    if(off+46>u8.length||dv.getUint32(off,true)!==0x02014b50)throw ebuFail('This workbook is damaged and could not be read.');
    const nameLen=dv.getUint16(off+28,true);
    out[dec.decode(u8.subarray(off+46,off+46+nameLen))]={
      method:dv.getUint16(off+10,true),size:dv.getUint32(off+20,true),at:dv.getUint32(off+42,true)};
    off+=46+nameLen+dv.getUint16(off+30,true)+dv.getUint16(off+32,true);
  }
  return out;
}
async function ebuZipText(u8,entry){
  const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength);
  if(entry.at+30>u8.length||dv.getUint32(entry.at,true)!==0x04034b50)throw ebuFail('This workbook is damaged and could not be read.');
  const start=entry.at+30+dv.getUint16(entry.at+26,true)+dv.getUint16(entry.at+28,true);
  const data=u8.subarray(start,start+entry.size);
  if(entry.method===0)return new TextDecoder().decode(data);
  if(entry.method!==8)throw ebuFail('This workbook uses a compression this page cannot read. Re-save it from Excel as .xlsx.');
  if(typeof DecompressionStream==='undefined')throw ebuFail('This browser cannot read Excel files. Use a current version of Chrome, Edge, Safari or Firefox.');
  const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new TextDecoder().decode(await new Response(stream).arrayBuffer());
}
function ebuXml(text){
  const doc=new DOMParser().parseFromString(text,'application/xml');
  if(doc.getElementsByTagName('parsererror').length)throw ebuFail('This workbook is damaged and could not be read.');
  return doc;
}
function ebuTags(node,name){return Array.prototype.slice.call(node.getElementsByTagNameNS('*',name));}
function ebuRelId(el){
  for(let i=0;i<el.attributes.length;i++){const a=el.attributes[i];if(a.localName==='id'&&a.name!=='id')return a.value;}
  return el.getAttribute('r:id');
}
function ebuColIndex(ref){
  let n=0;
  for(let i=0;i<ref.length;i++){const c=ref.charCodeAt(i);if(c<65||c>90)break;n=n*26+(c-64);}
  return n-1;
}
/* A string item is plain <t>, or rich-text runs of <r><t>; phonetic guides
   (<rPh>) are a reading aid for the same text and would double it. */
function ebuStringOf(node){
  return ebuTags(node,'t').filter(function(t){
    for(let p=t.parentNode;p&&p!==node;p=p.parentNode)if(p.localName==='rPh')return false;
    return true;
  }).map(function(t){return t.textContent;}).join('');
}
/* → [{r:<sheet row number>, cells:[string,…]}] for the Employees sheet, or the
   first sheet when the workbook was not made from the format. */
async function ebuReadWorkbook(file){
  const u8=new Uint8Array(await file.arrayBuffer());
  const zip=ebuZipIndex(u8);
  if(!zip['xl/workbook.xml'])throw ebuFail('This file is not an Excel workbook. Download the format and fill that file in.');
  const wb=ebuXml(await ebuZipText(u8,zip['xl/workbook.xml']));
  const sheets=ebuTags(wb,'sheet').map(function(s){return {name:s.getAttribute('name')||'',rid:ebuRelId(s)};});
  if(!sheets.length)throw ebuFail('This workbook has no sheets.');
  const sheet=sheets.find(function(s){return ebuNorm(s.name)==='employees';})||sheets[0];
  let path='xl/worksheets/sheet1.xml',shared='xl/sharedStrings.xml';
  if(zip['xl/_rels/workbook.xml.rels']){
    ebuTags(ebuXml(await ebuZipText(u8,zip['xl/_rels/workbook.xml.rels'])),'Relationship').forEach(function(r){
      const t=r.getAttribute('Target')||'',full=t.charAt(0)==='/'?t.slice(1):'xl/'+t;
      if(r.getAttribute('Id')===sheet.rid)path=full;
      if(/\/sharedStrings$/.test(r.getAttribute('Type')||''))shared=full;
    });
  }
  if(!zip[path])throw ebuFail('The sheet “'+sheet.name+'” could not be found in this workbook.');
  const strings=zip[shared]
    ?ebuTags(ebuXml(await ebuZipText(u8,zip[shared])),'si').map(ebuStringOf):[];
  const doc=ebuXml(await ebuZipText(u8,zip[path]));
  const rows=[];
  ebuTags(doc,'row').forEach(function(row,ri){
    const cells=[];let next=0;
    Array.prototype.forEach.call(row.children,function(c){
      if(c.localName!=='c')return;
      const ref=c.getAttribute('r'),ci=ref?ebuColIndex(ref):next;
      next=ci+1;
      const t=c.getAttribute('t');
      let v='';
      if(t==='inlineStr')v=ebuStringOf(c);
      else{
        const vEl=Array.prototype.find.call(c.children,function(k){return k.localName==='v';});
        const raw=vEl?vEl.textContent:'';
        v=t==='s'?(strings[parseInt(raw,10)]||''):t==='b'?(raw==='1'?'TRUE':'FALSE'):t==='e'?'':raw;
      }
      cells[ci]=String(v).replace(/\u00a0/g,' ').trim();
    });
    for(let i=0;i<cells.length;i++)if(cells[i]==null)cells[i]='';
    rows.push({r:parseInt(row.getAttribute('r'),10)||ri+1,cells:cells});
  });
  return {sheet:sheet.name,rows:rows};
}

/* ══ VALIDATION ═════════════════════════════════════════════════════════════*/
/* Which sheet column is which field. Matching is on the header's words, not
   its position, so a column moved or added in Excel does not break the file. */
function ebuMapHeaders(rows){
  const keys={};
  EBU_COLS.forEach(function(c){
    keys[ebuNorm(c.label)]=c.k;
    (c.alias||[]).forEach(function(a){keys[ebuNorm(a)]=c.k;});
  });
  const keyOf=function(h){
    const n=ebuNorm(h);
    if(keys[n])return keys[n];
    return n.indexOf('id proof')===0?'idProofs':null;   // "ID Proof - Aadhar Card by default"
  };
  for(let i=0;i<Math.min(rows.length,15);i++){
    const map={};let hits=0;
    rows[i].cells.forEach(function(h,ci){const k=keyOf(h);if(k&&map[k]==null){map[k]=ci;hits++;}});
    if(hits>=3){
      const missing=EBU_COLS.filter(function(c){return c.req&&map[c.k]==null;}).map(function(c){return c.label;});
      if(missing.length)throw ebuFail(ebuPlural(missing.length,'required column is','required columns are')+' missing from the header row.',missing);
      return {at:i,map:map};
    }
  }
  throw ebuFail('The header row was not found. The first row must carry the column names from the format — First Name, Last Name, Email and so on.');
}
function ebuMatch(value,opts){
  const n=ebuNorm(value).replace(/aadhaar/g,'aadhar');
  return opts.find(function(o){return ebuNorm(o).replace(/aadhaar/g,'aadhar')===n;})||null;
}
/* Whatever Excel left in a date cell → 'YYYY-MM-DD'. A real date cell arrives
   as a serial number; a text cell as typed. Day comes first in every typed
   form — the format says DD-MM-YYYY, and guessing month-first for some rows
   would silently swap 03-04 into the wrong month. */
const EBU_MON={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
function ebuDate(raw){
  const s=String(raw).trim();
  let y,m,d,x;
  if(/^\d{1,6}(\.\d+)?$/.test(s)){
    const t=new Date(Date.UTC(1899,11,30)+Math.floor(parseFloat(s))*86400000);
    y=t.getUTCFullYear();m=t.getUTCMonth()+1;d=t.getUTCDate();
  }else if((x=/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/.exec(s))){d=+x[1];m=+x[2];y=+x[3];}
  else if((x=/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ].*)?$/.exec(s))){y=+x[1];m=+x[2];d=+x[3];}
  else if((x=/^(\d{1,2})[-\s]([A-Za-z]{3})[A-Za-z]*[-\s,]+(\d{4})$/.exec(s))){d=+x[1];m=EBU_MON[x[2].toLowerCase()]||0;y=+x[3];}
  else return null;
  const t=new Date(y,m-1,d);
  if(y<1900||y>2100||t.getFullYear()!==y||t.getMonth()!==m-1||t.getDate()!==d)return null;
  return y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');
}
function ebuToday(){const n=new Date();return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0');}
function ebuAge(iso){
  const b=iso.split('-').map(Number),n=new Date();
  let a=n.getFullYear()-b[0];
  if(n.getMonth()+1<b[1]||(n.getMonth()+1===b[1]&&n.getDate()<b[2]))a--;
  return a;
}
function ebuSplit(v){return String(v).split(/[,;\n]+/).map(function(s){return s.trim();}).filter(Boolean);}
function ebuTeamMembers(teamName){
  const t=(typeof teamsData!=='undefined'?teamsData:[]).find(function(x){return x.name===teamName;});
  return t&&t.membersList?t.membersList.map(function(m){return m.name;}):[];
}

/* One row → {data, errors}. `data` is the cleaned record (canonical option
   spelling, ISO dates); `errors` name the column first, because the fix is
   made in a spreadsheet where the column is what you look for. */
function ebuCheckRow(raw){
  const d={},errs=[];
  const bad=function(c,msg){errs.push({col:c.label,msg:msg});};
  EBU_COLS.forEach(function(c){
    let v=raw[c.k]==null?'':String(raw[c.k]).trim();
    if(!v)v=c.k==='status'?ebu.defStatus:(c.def!=null?c.def:'');
    d[c.k]=c.type==='multi'?[]:'';
    if(!v){if(c.req)bad(c,'is required');return;}
    const opts=ebuOpts(c);
    if(c.type==='text'){
      if(v.length>50&&c.k!=='manager')bad(c,'is longer than 50 characters');
      else d[c.k]=v.replace(/\s+/g,' ');
    }else if(c.type==='email'){
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))bad(c,'“'+v+'” is not a valid email address');
      else d[c.k]=v.toLowerCase();
    }else if(c.type==='dial'){
      const code='+'+v.replace(/[^\d]/g,'');
      if(opts.indexOf(code)<0)bad(c,'“'+v+'” is not supported. Use '+opts.join(', '));
      else d[c.k]=code;
    }else if(c.type==='phone'){
      /* A phone typed into a General cell can come back as 9.82E+09. */
      const plain=/^\d+(\.\d+)?e\+?\d+$/i.test(v)?Number(v).toFixed(0):v;
      const digits=plain.replace(/[\s().-]/g,'');
      if(!/^\d{7,15}$/.test(digits))bad(c,'“'+v+'” must be 7 to 15 digits, without the country code');
      else d[c.k]=digits;
    }else if(c.type==='date'){
      const iso=ebuDate(v);
      if(!iso)bad(c,'“'+v+'” is not a date. Use DD-MM-YYYY');
      else d[c.k]=iso;
    }else if(c.type==='list'){
      const hit=ebuMatch(v,opts);
      if(!hit)bad(c,'“'+v+'” is not an accepted value');
      else d[c.k]=hit;
    }else if(c.type==='multi'){
      const out=[],unknown=[];
      ebuSplit(v).forEach(function(part){
        const hit=ebuMatch(part,opts);
        if(!hit)unknown.push(part);else if(out.indexOf(hit)<0)out.push(hit);
      });
      if(unknown.length)bad(c,'“'+unknown.join('”, “')+'” '+(c.k==='teams'?(unknown.length===1?'is not an existing team':'are not existing teams'):(unknown.length===1?'is not an accepted value':'are not accepted values')));
      else d[c.k]=out;
    }
  });
  /* Rules that read more than one column. */
  if(d.dob){
    if(d.dob>=ebuToday())bad(ebuCol('dob'),'must be in the past');
    else if(ebuAge(d.dob)<EBU_MIN_AGE)bad(ebuCol('dob'),'makes this employee under '+EBU_MIN_AGE);
    else if(d.doj&&d.doj<=d.dob)bad(ebuCol('doj'),'must be after the Date of Birth');
  }
  const team=d.teams[0]||'';
  const rawManager=String(raw.manager==null?'':raw.manager).trim();
  if(rawManager){
    if(!team)bad(ebuCol('manager'),'needs an Assigned Team');
    else{
      const hit=ebuMatch(rawManager,ebuTeamMembers(team));
      if(!hit)bad(ebuCol('manager'),'“'+rawManager+'” is not a member of '+team);
      else d.manager=hit;
    }
  }
  if(d.teamRole&&!team&&!errs.some(function(e){return e.col===ebuCol('teams').label;}))bad(ebuCol('teamRole'),'needs an Assigned Team');
  return {data:d,errors:errs};
}
/* The whole sheet. A row is Invalid when a cell is wrong, Duplicate when it is
   sound but its email is already taken — by the directory, or by an earlier
   row of this file. Invalid wins: a row with both has to be edited anyway. */
function ebuValidate(book){
  const head=ebuMapHeaders(book.rows);
  const body=book.rows.slice(head.at+1).filter(function(r){return r.cells.some(function(c){return c!=='';});});
  if(!body.length)throw ebuFail('The sheet has a header row but no employees. Add one employee per row from row '+(book.rows[head.at].r+1)+'.');
  if(body.length>EBU_MAX_ROWS)throw ebuFail('This file has '+body.length+' employees. The limit is '+EBU_MAX_ROWS+' per upload — split it into smaller files.');
  const taken={};
  [typeof directEmpData!=='undefined'?directEmpData:[],typeof globalEmpData!=='undefined'?globalEmpData:[]].forEach(function(list){
    list.forEach(function(e){if(e.email&&e.email!=='--')taken[String(e.email).toLowerCase()]=(e.empId||'')+' · '+e.name;});
  });
  const seen={};
  const rows=body.map(function(r){
    const raw={};
    EBU_COLS.forEach(function(c){raw[c.k]=head.map[c.k]==null?'':(r.cells[head.map[c.k]]||'');});
    const res=ebuCheckRow(raw);
    let dup='';
    if(res.data.email){
      if(taken[res.data.email])dup='Email already belongs to '+taken[res.data.email];
      else if(seen[res.data.email])dup='Same email as row '+seen[res.data.email];
      else seen[res.data.email]=r.r;
    }
    const status=res.errors.length?'Invalid':dup?'Duplicate':'Valid';
    const notes=res.errors.map(function(e){return e.col+' '+e.msg;});
    if(dup)notes.push(dup);
    return {row:r.r,raw:raw,data:res.data,status:status,notes:notes,
      name:((raw.fname||'')+' '+(raw.lname||'')).trim()};
  });
  const count=function(s){return rows.filter(function(x){return x.status===s;}).length;};
  return {rows:rows,total:rows.length,valid:count('Valid'),invalid:count('Invalid'),duplicate:count('Duplicate')};
}

/* ══ ACTIONS ════════════════════════════════════════════════════════════════*/
function ebuOpenModal(){
  ebu={open:true,phase:'idle',file:null,fileErr:null,result:null,filter:'all',banner:null,token:ebu.token+1,defStatus:EBU_DEFAULT_STATUS,book:null};
  let root=document.getElementById('ebu-root');
  if(!root){root=document.createElement('div');root.id='ebu-root';document.body.appendChild(root);}
  root.innerHTML='<div class="ct-modal-overlay ebu-overlay" ondragover="event.preventDefault()" ondrop="event.preventDefault()">'
    +'<div class="ct-modal ebu-modal" role="dialog" aria-modal="true" aria-labelledby="ebu-title">'
      +'<div class="ct-modal-hdr"><span class="ct-modal-title" id="ebu-title">Bulk Upload Employees</span>'
        +'<button class="ct-modal-close" id="ebu-close" onclick="ebuClose()" aria-label="Close">'+EBU_ICO.x+'</button></div>'
      +'<p class="ct-modal-sub">Add many direct employees from one Excel file. Rows are checked first — nothing is created until you confirm.</p>'
      +'<div id="ebu-body"></div>'
      +'<div class="ct-modal-foot" id="ebu-foot"></div>'
      +'<input type="file" id="ebu-input" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden onchange="ebuPicked(this)">'
    +'</div></div>';
  ebuPaint();
  const x=document.getElementById('ebu-close');if(x)x.focus();
}
function ebuClose(silent){
  if(!ebu.open)return;
  ebu.open=false;ebu.token++;ebu.file=null;ebu.result=null;ebu.book=null;
  const root=document.getElementById('ebu-root');if(root)root.innerHTML='';
  if(!silent){const b=document.getElementById('tb-emp-bulk-btn');if(b)b.focus();}
}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ebu.open&&ebu.phase!=='busy')ebuClose();});

/* Shown beside the + on the Direct Employees listing, hidden everywhere else.
   Called from renderADTPage, so a page change also takes the popup down. */
function ebuSyncTopbar(){
  const b=document.getElementById('tb-emp-bulk-btn');if(!b)return;
  let on=false;
  try{on=page==='direct'||(page==='employees'&&empSubTab!=='global');}catch(e){}
  b.style.display=on?'':'none';
  if(!on&&ebu.open)ebuClose(true);
}

function ebuBrowse(){const i=document.getElementById('ebu-input');if(i){i.value='';i.click();}}
function ebuPicked(input){if(input.files&&input.files[0])ebuTake(input.files[0]);}
function ebuZoneDrag(e,on){e.preventDefault();e.stopPropagation();e.currentTarget.classList.toggle('is-over',on);}
function ebuZoneDrop(e){
  e.preventDefault();e.stopPropagation();e.currentTarget.classList.remove('is-over');
  const f=e.dataTransfer&&e.dataTransfer.files;
  if(f&&f.length>1){ebuToast('One file at a time','info','Only the first file was taken.');}
  if(f&&f[0])ebuTake(f[0]);
}
function ebuZoneKey(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();ebuBrowse();}}
/* Type and size are judged the moment a file is chosen — there is no point
   offering Validate on a PDF. What is IN the file waits for Validate. */
function ebuTake(file){
  if(ebu.phase==='busy')return;
  ebu.token++;ebu.result=null;ebu.book=null;ebu.filter='all';ebu.banner=null;ebu.file=file;ebu.fileErr=null;ebu.phase='file';
  if(!/\.xlsx$/i.test(file.name)){
    ebu.fileErr={msg:/\.(xls|csv)$/i.test(file.name)
      ?'Only .xlsx files are accepted. Open this file in Excel and use Save As → Excel Workbook (.xlsx).'
      :'Only Excel .xlsx files are accepted.'};
  }else if(file.size>EBU_MAX_BYTES){
    ebu.fileErr={msg:'This file is '+ebuSize(file.size)+'. The limit is '+ebuSize(EBU_MAX_BYTES)+'.'};
  }else if(!file.size){
    ebu.fileErr={msg:'This file is empty.'};
  }
  ebuPaint();
}
function ebuRemoveFile(){
  if(ebu.phase==='busy')return;
  ebu.token++;ebu.file=null;ebu.fileErr=null;ebu.result=null;ebu.book=null;ebu.phase='idle';
  ebuPaint();
}
async function ebuRunValidate(){
  if(ebu.phase!=='file'||!ebu.file||ebu.fileErr)return;
  const token=++ebu.token;
  ebu.phase='busy';ebuPaint();
  let result=null,fail=null;
  try{
    /* The wait is the floor, not the work: a sheet this size parses in a few
       milliseconds, and a button that flips instantly reads as not having
       checked anything. */
    const out=await Promise.all([ebuReadWorkbook(ebu.file),new Promise(function(r){setTimeout(r,450);})]);
    ebu.book=out[0];
    result=ebuValidate(out[0]);
  }catch(err){
    if(!err.user)console.error('Bulk upload validation failed',err);
    fail={msg:err.user||'The file could not be read. Download the format and try again.',list:err.list||null};
  }
  if(token!==ebu.token||!ebu.open)return;      // replaced or closed meanwhile
  if(fail){ebu.phase='file';ebu.fileErr=fail;ebuPaint();return;}
  ebu.result=result;ebu.phase='checked';ebu.filter='all';
  ebuPaint();
  const sec=document.getElementById('ebu-validation');
  if(sec&&sec.scrollIntoView)sec.scrollIntoView({block:'nearest',behavior:'smooth'});
}
/* The start status for rows whose Employee Status cell is blank. Rows already
   on screen were judged against the old choice, so they are checked again —
   from the sheet already read, not from the file. */
function ebuPickStart(status){
  if(ebu.phase==='busy'||ebu.defStatus===status||EBU_START_STATUSES.indexOf(status)<0)return;
  ebu.defStatus=status;
  if(ebu.phase==='checked'&&ebu.book){
    try{ebu.result=ebuValidate(ebu.book);}catch(err){console.error('Bulk upload re-check failed',err);}
  }
  ebuPaint();
  const on=document.querySelector('.ebu-start-opt.selected');if(on)on.focus();
}
function ebuSetFilter(f){
  if(!ebu.result)return;
  ebu.filter=ebu.filter===f?'all':f;
  ebuPaint();
}
/* The rows that did not pass, in the format's own layout with an Errors
   column — fix them there and upload that same file. */
function ebuDownloadErrors(){
  if(!ebu.result)return;
  const bad=ebu.result.rows.filter(function(r){return r.status!=='Valid';});
  if(!bad.length)return;
  try{
    tsxSave(ebuWorkbookBlob(bad.map(function(r){return r.raw;}),bad.map(function(r){return r.status+': '+r.notes.join('; ');})),
      'Employee_Bulk_Upload_Errors.xlsx');
  }catch(err){
    console.error('Bulk upload error report failed',err);
    ebuToast('Download failed','error','The file could not be created.');return;
  }
  ebuToast('Error report downloaded','success',ebuPlural(bad.length,'row')+' to fix. Correct them in that file and upload it here.');
}
/* Writes the valid rows. The record is the one eaSubmit() builds for a single
   employee — same fields, same first log entry — so a bulk-created employee is
   indistinguishable from one added through the form. */
function ebuCreate(){
  const res=ebu.result;
  if(ebu.phase!=='checked'||!res||!res.valid)return;
  const list=directEmpData;
  let nextId=list.reduce(function(m,e){return Math.max(m,e.id);},0);
  let seq=list.reduce(function(m,e){const n=parseInt(String(e.empId||'').replace(/\D/g,''),10);return isNaN(n)?m:Math.max(m,n);},0);
  const s=typeof stampNow==='function'?stampNow():{date:'',time:''};
  const user=typeof CURRENT_USER!=='undefined'?CURRENT_USER:'Admin';
  const uploadId='EBU-'+(++ebuSeq);
  const created=[],ids=[];
  res.rows.forEach(function(r){
    if(r.status!=='Valid'){r.outcome='Skipped';return;}
    const d=r.data,join=typeof cdLabel==='function'?cdLabel(d.doj):d.doj;
    const rec={id:++nextId,name:(d.fname+' '+d.lname).trim(),empId:'EMP'+String(++seq).padStart(3,'0'),
      dept:d.dept,jobTitle:d.designation,joinDate:join||'--',desc:d.empType,contact:d.dial+' '+d.phone,
      email:d.email,status:d.status,reqDocs:[],branch:d.location};
    rec.logs=[{type:d.status==='Pending'?'pending':'onboarding',status:d.status,date:s.date,time:s.time,user:user,
      action:'Employee created by bulk upload '+uploadId+(d.status==='Pending'?' as Pending — onboarding has not started':' and onboarding started')
        +'. Date of Joining set to '+(join||'—')+'. '
        +(d.teams.length?'Assigned to '+d.teams.join(', ')+'. ':'No team assigned yet. ')
        +'Access role: '+d.accessRole+'.'}];
    r.outcome='Created';r.empId=rec.empId;
    created.push(rec);ids.push(rec.id);
  });
  /* Sheet order is kept at the top of the listing: row 2 first. */
  for(let i=created.length-1;i>=0;i--)list.unshift(created[i]);
  const skipped=res.total-created.length;
  ebuHistory.unshift({id:uploadId,file:ebu.file?ebu.file.name:'upload.xlsx',date:s.date,time:s.time,user:user,
    total:res.total,created:created.length,
    rows:res.rows.map(function(r){return {row:r.row,name:r.name,email:r.raw.email,dept:r.raw.dept,outcome:r.outcome,empId:r.empId||'',notes:r.notes.join('; ')};})});
  if(typeof lpLanded==='function')lpLanded('direct-employees',ids);
  try{if(page==='employees')empSubTab='direct';deSelectedId=null;}catch(e){}
  ebu.token++;ebu.phase='idle';ebu.file=null;ebu.fileErr=null;ebu.result=null;ebu.book=null;
  ebu.banner={id:uploadId,created:created.length,skipped:skipped};
  if(typeof renderADTPage==='function')renderADTPage();
  if(ebu.open){
    ebuPaint();
    const m=document.querySelector('.ebu-modal');if(m)m.scrollTop=0;
  }
  ebuToast(ebuPlural(created.length,'employee')+' created','success',
    uploadId+(skipped?' · '+ebuPlural(skipped,'row')+' skipped':'')+'. They are at the top of Direct Employees.');
}
function ebuHistoryRows(h){
  if(h.rows)return h.rows;
  const list=typeof directEmpData!=='undefined'?directEmpData:[];
  return (h.seedIds||[]).map(function(id,i){
    const e=list.find(function(x){return x.empId===id;});
    return e?{row:i+2,name:e.name,email:e.email,dept:e.dept,outcome:'Created',empId:e.empId,notes:''}:null;
  }).filter(Boolean);
}
function ebuHistoryCount(h){
  if(h.rows)return {created:h.created,total:h.total};
  const n=ebuHistoryRows(h).length;return {created:n,total:n};
}
/* A report, so it goes through the report writer the listing export uses. */
function ebuDownloadResults(id){
  const h=ebuHistory.find(function(x){return x.id===id;});if(!h)return;
  const rows=ebuHistoryRows(h),c=ebuHistoryCount(h);
  if(!rows.length){ebuToast('Nothing to download','info','This upload has no rows on record.');return;}
  const sheet={name:'Upload Results',title:'Bulk Employee Upload — '+h.id,
    meta:['File: '+h.file+' · Uploaded '+h.date+', '+h.time+' by '+h.user,
      c.created+' of '+c.total+' created'+(c.total-c.created?' · '+ebuPlural(c.total-c.created,'row')+' skipped':'')],
    columns:[{label:'Row',w:7,num:1},{label:'Employee',w:26},{label:'Email',w:30},{label:'Department',w:16},
      {label:'Result',w:12},{label:'Employee ID',w:14},{label:'Details',w:70}],
    rows:rows.map(function(r){return [r.row,r.name||'—',r.email||'—',r.dept||'—',r.outcome,r.empId||'—',r.notes||'—'];})};
  try{tsxSave(tsxWorkbook([sheet]),'Bulk_Upload_Results_'+h.id+'.xlsx');}
  catch(err){console.error('Bulk upload results failed',err);ebuToast('Download failed','error','The file could not be created.');return;}
  ebuToast('Results downloaded','success',h.id+' · '+c.created+' of '+c.total+' created.');
}

/* ══ RENDERING ══════════════════════════════════════════════════════════════
   The shell is written once by ebuOpenModal; a state change repaints only the
   body and the footer, so the popup does not replay its entrance or lose its
   scroll position every time a tile is clicked. */
function ebuPaint(){
  const body=document.getElementById('ebu-body'),foot=document.getElementById('ebu-foot');
  if(!body||!foot)return;
  body.innerHTML=ebuBodyHTML();
  foot.innerHTML=ebuFootHTML();
}
function ebuLocked(label,value,hint){
  return '<div class="ep-form-group"><label class="ep-form-label">'+label+'</label>'
    +'<div class="ea-locked">'+EBU_ICO.lock+'<span>'+ebuEsc(value)+'</span></div>'
    +'<span class="ea-hint">'+hint+'</span></div>';
}
/* EMPLOYEE STATUS IS A CHOICE, AND A STATUS IS A PILL. The first version drew
   it as a locked field — the dashed box that means "a value the form states"
   — which made a lifecycle state look like an input someone forgot to enable.
   Everywhere else in the app a status is an .lp-status-badge, and Create New
   Employee asks this same question as two choice cards (Pending / Onboarding).
   So it is that control, at field height so it lines up with Company, with
   the app's own badge inside each option. */
const EBU_START_HINT={
  Pending:'Rows with a blank Employee Status are created as Pending. Start onboarding later from Logs.',
  Onboarding:'Rows with a blank Employee Status start onboarding as soon as they are created.'
};
function ebuStatusBadge(status){
  return typeof empLifeBadge==='function'?empLifeBadge(status)
    :'<span class="lp-status-badge tone-wait">'+ebuEsc(status)+'</span>';
}
function ebuStartHTML(){
  const busy=ebu.phase==='busy';
  return '<div class="ep-form-group"><label class="ep-form-label" id="ebu-start-label">Employee Status <span class="req">*</span></label>'
    +'<div class="ebu-start" role="radiogroup" aria-labelledby="ebu-start-label">'
    +EBU_START_STATUSES.map(function(st){
        const on=ebu.defStatus===st;
        return '<button type="button" class="choice-card ebu-start-opt'+(on?' selected':'')+'" role="radio" aria-checked="'+on+'"'
          +(busy?' disabled':'')+' onclick="ebuPickStart(\''+st+'\')">'
          +'<span class="choice-radio"></span>'+ebuStatusBadge(st)+'</button>';
      }).join('')
    +'</div>'
    +'<span class="ea-hint">'+EBU_START_HINT[ebu.defStatus]+'</span></div>';
}
function ebuFileHTML(){
  const f=ebu.file,busy=ebu.phase==='busy';
  if(!f){
    return '<div class="att-zone ebu-zone" role="button" tabindex="0" aria-label="Upload an Excel file"'
      +' onclick="ebuBrowse()" onkeydown="ebuZoneKey(event)"'
      +' ondragover="ebuZoneDrag(event,true)" ondragleave="ebuZoneDrag(event,false)" ondrop="ebuZoneDrop(event)">'
      +'<div class="att-zone-ico">'+EBU_ICO.up+'</div>'
      +'<div class="ebu-zone-text"><div class="att-zone-title">Drag and drop an Excel file here, or <u>browse</u></div>'
      +'<div class="att-zone-hint">.xlsx only · up to '+EBU_MAX_ROWS+' employees · '+ebuSize(EBU_MAX_BYTES)+' max</div></div>'
      +'</div>';
  }
  const err=ebu.fileErr;
  return '<div class="ebu-file'+(err?' is-bad':'')+'">'
      +'<span class="ebu-file-ico">'+EBU_ICO.sheet+'</span>'
      +'<span class="ebu-file-main"><span class="ebu-file-name" title="'+ebuEsc(f.name)+'">'+ebuEsc(f.name)+'</span>'
        +'<span class="ebu-file-meta">'+ebuSize(f.size)
          +(busy?' · Checking rows…':ebu.phase==='checked'?' · '+ebuPlural(ebu.result.total,'row')+' checked':'')+'</span></span>'
      +'<button type="button" class="att-link" onclick="ebuBrowse()"'+(busy?' disabled':'')+'>Replace</button>'
      +'<button type="button" class="att-row-btn is-danger" onclick="ebuRemoveFile()" title="Remove file" aria-label="Remove file"'+(busy?' disabled':'')+'>'+EBU_ICO.trash+'</button>'
    +'</div>'
    +(err?'<div class="ebu-alert" role="alert">'+EBU_ICO.warn+'<div><div class="ebu-alert-title">'+ebuEsc(err.msg)+'</div>'
        +(err.list?'<div class="ebu-alert-list">'+err.list.map(function(x){return '<span>'+ebuEsc(x)+'</span>';}).join('')+'</div>':'')
        +'<div class="ebu-alert-sub">Fix the file and choose Replace, or start again from Download Format.</div></div></div>':'');
}
function ebuValidationHTML(){
  const r=ebu.result,f=ebu.filter;
  const tile=function(key,label,n,tone){
    const on=f===key;
    return '<button type="button" class="ebu-tile ebu-tile--'+tone+(on?' is-on':'')+'" aria-pressed="'+on+'"'
      +' onclick="ebuSetFilter(\''+key+'\')" title="'+(key==='all'?'Show every row':'Show only '+label.toLowerCase()+' rows')+'">'
      +'<span class="ebu-tile-n">'+n+'</span><span class="ebu-tile-l">'+label+'</span></button>';
  };
  const rows=r.rows.filter(function(x){return f==='all'||x.status===f;});
  const tone={Valid:'tone-ok',Invalid:'tone-bad',Duplicate:'tone-wait'};
  const dash='<span class="ebu-dash">—</span>';
  const problems=r.invalid+r.duplicate;
  return '<div class="ebu-sec" id="ebu-validation">'
    +'<div class="ebu-sec-head"><span class="ep-form-label">Validation</span>'
      +(problems?'<button type="button" class="att-link" onclick="ebuDownloadErrors()" title="The rows that did not pass, with the reason beside each">'
        +EBU_ICO.down+'Download error report</button>':'')
    +'</div>'
    +'<div class="ebu-tiles">'+tile('all','Total',r.total,'all')+tile('Valid','Valid',r.valid,'ok')
      +tile('Invalid','Invalid',r.invalid,'bad')+tile('Duplicate','Duplicate',r.duplicate,'wait')+'</div>'
    +'<div class="ebu-table-wrap"><table class="ebu-table ebu-table--check"><thead><tr>'
      +'<th>Row</th><th>Employee</th><th>Work Email</th><th>Department</th><th>Status</th><th>Error Details</th>'
    +'</tr></thead><tbody>'
    +(rows.length?rows.map(function(x){
        return '<tr><td class="ebu-c-row">'+x.row+'</td>'
          +'<td>'+(x.name?ebuEsc(x.name):dash)+'</td>'
          +'<td class="ebu-c-mail">'+(x.raw.email?ebuEsc(x.raw.email):dash)+'</td>'
          +'<td>'+(x.raw.dept?ebuEsc(x.raw.dept):dash)+'</td>'
          +'<td><span class="lp-status-badge '+tone[x.status]+'">'+x.status+'</span></td>'
          +'<td class="ebu-c-err">'+(x.notes.length?'<ul>'+x.notes.map(function(n){return '<li>'+ebuEsc(n)+'</li>';}).join('')+'</ul>':dash)+'</td></tr>';
      }).join('')
      :'<tr><td colspan="6" class="ebu-empty">No '+f.toLowerCase()+' rows in this file.</td></tr>')
    +'</tbody></table></div></div>';
}
function ebuRecentHTML(){
  return '<div class="ebu-sec"><div class="ebu-sec-head"><span class="ep-form-label">Recent uploads</span></div>'
    +'<div class="ebu-table-wrap"><table class="ebu-table ebu-table--recent"><thead><tr>'
    +'<th>Upload</th><th>File</th><th>Uploaded</th><th>Result</th><th></th></tr></thead><tbody>'
    +ebuHistory.slice(0,5).map(function(h){
        const c=ebuHistoryCount(h);
        return '<tr><td class="ebu-c-row">'+h.id+'</td>'
          +'<td class="ebu-c-file" title="'+ebuEsc(h.file)+'">'+ebuEsc(h.file)+'</td>'
          +'<td><div>'+h.date+' | '+h.time+'</div><div class="lp-c-sub">'+ebuEsc(h.user)+'</div></td>'
          +'<td>'+c.created+' of '+c.total+' created</td>'
          +'<td class="ebu-c-act"><button type="button" class="att-link" onclick="ebuDownloadResults(\''+h.id+'\')">'+EBU_ICO.down+'Results</button></td></tr>';
      }).join('')
    +'</tbody></table></div></div>';
}
function ebuBodyHTML(){
  const b=ebu.banner;
  return (b?'<div class="ebu-banner" role="status">'+EBU_ICO.tick+'<span><strong>'+ebuPlural(b.created,'employee')+' created</strong> from '+b.id
        +(b.skipped?' · '+ebuPlural(b.skipped,'row')+' skipped':'')+'. They are at the top of Direct Employees.</span>'
        +'<button type="button" class="att-link" onclick="ebuDownloadResults(\''+b.id+'\')">'+EBU_ICO.down+'Results</button></div>':'')
    +'<div class="ep-form-grid ebu-ctx">'
      +ebuLocked('Company',ebuCompany(),'Employees are added to the entity you are working in.')
      +ebuStartHTML()
    +'</div>'
    +'<div class="ebu-sec"><div class="ebu-sec-head"><span class="ep-form-label">Upload Excel File</span>'
      +'<span class="ebu-sec-acts">'
        +'<button type="button" class="att-link" onclick="ebuDownload(\'sample\')" title="The format with five example employees filled in">'+EBU_ICO.down+'Download Sample</button>'
        +'<button type="button" class="att-link" onclick="ebuDownload(\'format\')" title="A blank Excel file with the column headers">'+EBU_ICO.down+'Download Format</button>'
      +'</span></div>'
      +ebuFileHTML()
    +'</div>'
    +(ebu.phase==='checked'?ebuValidationHTML():'')
    +(ebu.phase==='idle'?ebuRecentHTML():'');
}
function ebuFootHTML(){
  const r=ebu.result;
  let note='',primary='';
  if(ebu.phase==='checked'){
    const skip=r.invalid+r.duplicate;
    note=!r.valid?'<span class="ebu-foot-note is-bad">No valid rows. Fix the file and replace it.</span>'
      :skip?'<span class="ebu-foot-note">'+ebuPlural(skip,'row')+' will be skipped. Only valid rows are created.</span>'
      :'<span class="ebu-foot-note is-ok">Every row passed.</span>';
    primary='<button class="ep-save-btn" onclick="ebuCreate()"'+(r.valid?'':' disabled')+'>'
      +(r.valid?'Create '+ebuPlural(r.valid,'Employee'):'Create Employees')+'</button>';
  }else{
    const busy=ebu.phase==='busy';
    const ready=ebu.phase==='file'&&!ebu.fileErr;
    primary='<button class="ep-save-btn" onclick="ebuRunValidate()"'+(ready?'':' disabled')+'>'+(busy?'Validating…':'Validate File')+'</button>';
  }
  return note+'<div class="ct-modal-btns">'
    +'<button class="ep-cancel-btn" onclick="ebuClose()"'+(ebu.phase==='busy'?' disabled':'')+'>'+(ebu.banner&&ebu.phase==='idle'?'Done':'Cancel')+'</button>'
    +primary+'</div>';
}
