/* ══ SKILLS ══════════════════════════════════════════════════════════════════
   Workforce → Skills. Rebuilt from the old OpenDhi Skills module:

     All Skills              → page 'skills'
     Admin Skill / Subskill  → page 'skill-sets'   (main skills and their sets)
     Category › Main / Sub / Grand Sub Category
                             → 'skill-main-categories', 'skill-sub-categories',
                               'skill-grand-categories'

   Every page is the standard listing + detail panel (lp-*, sbHero, lpLogsView,
   wfTimelineHTML), as Event Categories (js/event-categories.js) is.

   WHAT CHANGED FROM THE OLD SCREENS, AND WHY
   - The three category pages are ONE module told which level by `k`
     ('main' | 'sub' | 'grand'): a level is the same record apart from its
     parent. A grand sub category's main category is read through its sub
     category, never typed twice, so moving a sub category moves its grand
     sub categories with it.
   - The old Category dropdown nested inside Skills; the sidebar holds one
     level of dropdown, so the three levels are children of Skills.
   - All Skills: the 14-control filter bar is cut to Search, Main Category,
     Priority, Service Profile, Delivery Channel and Created By. "include
     inactive" is the Inactive tile; the Active dropdown is the tiles.
   - The old status "Request" is Pending: a new skill waits for approval, and
     an inactive one can be sent back for it.
   - The "Export Vendor" column is the Vendors column (how many vendors hold
     the skill, from js/vendors.js) and the panel's Vendors tab, which exports
     them as CSV.
   - Education and Sub Contracting tabs read the skill's Service Profile: a tab
     the profile does not include says so and where to turn it on.
   - Admin Skill / Subskill's "Basic Details" was a grid of Skill 1..Skill 6.
     It is the Sets tab: one row per set of up to six skills, approved or not,
     with Approve / Unapprove / Remove per row and + Add Set.
   - Sub and Grand Sub Category keep Import (topbar button, CSV checked
     before anything is added, as Vendors' Import). The old "Select All"
     checkboxes had no visible bulk action, so they are not carried over.
   - Main Category's Image column is not carried over (no image was set on
     any row); Premium Status and BP Short Code are. */

/* ── Taxonomy seed ─────────────────────────────────────────────────────── */
const SK_CAT_TYPES=['Logistics','Finance','Expense','Loan','Compliance'];
function skTx(id,name,status,by,at,o){
  return Object.assign({id:id,key:id,name:name,desc:'',status:status,createdBy:by,createdAt:at,parent:null},o||{});
}
const skMainCatData=[
  skTx(14,'Test031','Inactive','Shaun Test1','4 Aug 2026 | 10:00:00 AM',{type:'Logistics',premium:'Inactive'}),
  skTx(13,'Statutory','Active','Syed Ayaz','2 Jun 2026 | 11:10:00 AM',{type:'Compliance',premium:'Inactive'}),
  skTx(12,'Compliance Fee','Active','Syed Ayaz','2 Jun 2026 | 11:00:00 AM',{type:'Compliance',premium:'Inactive'}),
  skTx(11,'Office Stationary','Active','Meera Iyer','12 Mar 2026 | 09:40:00 AM',{type:'Expense',premium:'Active'}),
  skTx(10,'Office Events','Active','Meera Iyer','12 Mar 2026 | 09:30:00 AM',{type:'Expense',premium:'Active'}),
  skTx(9,'Fuel Reimbursement','Active','Meera Iyer','12 Mar 2026 | 09:20:00 AM',{type:'Expense',premium:'Inactive'}),
  skTx(8,'Loan','Active','Pardeep Verma','5 Dec 2025 | 10:00:00 AM',{type:'Loan',premium:'Inactive',bp:'LN'}),
  skTx(7,'Testing','Active','Tarak Swain','18 Aug 2025 | 03:00:00 PM',{type:'Logistics',premium:'Inactive',bp:'QA'}),
  skTx(6,'White Collar','Active','Tarak Swain','2 Jan 2025 | 11:00:00 AM',{type:'Logistics',premium:'Active',bp:'WC'}),
  skTx(5,'Blue Collar','Active','Tarak Swain','2 Jan 2025 | 10:50:00 AM',{type:'Logistics',premium:'Active',bp:'BC'}),
  skTx(4,'Management','Active','Tarak Swain','2 Jan 2025 | 10:40:00 AM',{type:'Logistics',premium:'Inactive',bp:'MGT'}),
  skTx(3,'Non IT','Active','Tarak Swain','2 Jan 2025 | 10:30:00 AM',{type:'Logistics',premium:'Inactive',bp:'NIT'}),
  skTx(2,'IT Services','Active','Tarak Swain','2 Jan 2025 | 10:20:00 AM',{type:'Logistics',premium:'Active',bp:'ITS'})
];
const skSubCatData=[
  skTx(24,'Test031','Inactive','Shaun Test1','4 Aug 2026 | 10:10:00 AM',{parent:14}),
  skTx(23,'Monthly','Active','Meera Iyer','12 Mar 2026 | 09:46:00 AM',{parent:11}),
  skTx(22,'Annual','Active','Meera Iyer','12 Mar 2026 | 09:45:00 AM',{parent:11}),
  skTx(21,'Festival','Active','Meera Iyer','12 Mar 2026 | 09:44:00 AM',{parent:11}),
  skTx(20,'Monthly','Active','Meera Iyer','12 Mar 2026 | 09:36:00 AM',{parent:10}),
  skTx(19,'Annual','Active','Meera Iyer','12 Mar 2026 | 09:35:00 AM',{parent:10}),
  skTx(18,'Festival','Active','Meera Iyer','12 Mar 2026 | 09:34:00 AM',{parent:10}),
  skTx(17,'One Way','Active','Meera Iyer','12 Mar 2026 | 09:26:00 AM',{parent:9}),
  skTx(16,'Bike','Active','Meera Iyer','12 Mar 2026 | 09:25:00 AM',{parent:9}),
  skTx(15,'Car','Active','Meera Iyer','12 Mar 2026 | 09:24:00 AM',{parent:9}),
  skTx(14,'Welfare Loan','Active','Pardeep Verma','5 Dec 2025 | 10:05:00 AM',{parent:8}),
  skTx(13,'QA Testing 2','Inactive','Tarak Swain','18 Aug 2025 | 03:20:00 PM',{parent:7}),
  skTx(12,'QA Testing','Active','Tarak Swain','18 Aug 2025 | 03:10:00 PM',{parent:7}),
  skTx(11,'White Collar','Active','Tarak Swain','2 Jan 2025 | 11:05:00 AM',{parent:6}),
  skTx(10,'Blue Collar','Active','Tarak Swain','2 Jan 2025 | 10:55:00 AM',{parent:5}),
  skTx(9,'Business Analytics','Active','Tarak Swain','2 Jan 2025 | 10:46:00 AM',{parent:4}),
  skTx(8,'Business','Active','Tarak Swain','2 Jan 2025 | 10:45:00 AM',{parent:4}),
  skTx(7,'Training','Active','Tarak Swain','2 Jan 2025 | 10:44:00 AM',{parent:4}),
  skTx(6,'Seo','Active','Tarak Swain','2 Jan 2025 | 10:35:00 AM',{parent:3}),
  skTx(5,'OutSystems','Active','Tarak Swain','2 Jan 2025 | 10:28:00 AM',{parent:2}),
  skTx(4,'Quality Engineering','Active','Tarak Swain','2 Jan 2025 | 10:27:00 AM',{parent:2}),
  skTx(3,'Cloud & DevOps','Active','Tarak Swain','2 Jan 2025 | 10:26:00 AM',{parent:2}),
  skTx(2,'Programming','Active','Tarak Swain','2 Jan 2025 | 10:25:00 AM',{parent:2}),
  skTx(1,'SAP','Active','Tarak Swain','2 Jan 2025 | 10:24:00 AM',{parent:2})
];
const skGrandCatData=[
  skTx(20,'Newforce (others_2)','Active','Shaun Test1','4 Aug 2026 | 10:20:00 AM',{parent:24}),
  skTx(19,'Newforce Others','Active','Pardeep Verma','5 Dec 2025 | 10:08:00 AM',{parent:14}),
  skTx(18,'Apple','Active','Tarak Swain','18 Aug 2025 | 03:16:00 PM',{parent:12}),
  skTx(17,'Adobe','Active','Tarak Swain','18 Aug 2025 | 03:15:00 PM',{parent:12}),
  skTx(16,'Newforce (others_1)','Active','Tarak Swain','2 Jan 2025 | 11:08:00 AM',{parent:11}),
  skTx(15,'Newforce (others_1)','Active','Tarak Swain','2 Jan 2025 | 10:58:00 AM',{parent:10}),
  skTx(14,'Business Analytics','Active','Tarak Swain','2 Jan 2025 | 10:49:00 AM',{parent:9}),
  skTx(13,'Ios','Inactive','Tarak Swain','2 Jan 2025 | 10:48:00 AM',{parent:8}),
  skTx(12,'Corporate','Active','Tarak Swain','2 Jan 2025 | 10:47:00 AM',{parent:7}),
  skTx(11,'Others','Active','Tarak Swain','2 Jan 2025 | 10:38:00 AM',{parent:6}),
  skTx(10,'Newforce Others','Active','Tarak Swain','2 Jan 2025 | 10:33:00 AM',{parent:5}),
  skTx(9,'Automation','Active','Tarak Swain','2 Jan 2025 | 10:32:00 AM',{parent:4}),
  skTx(8,'Containers','Active','Tarak Swain','2 Jan 2025 | 10:31:00 AM',{parent:3}),
  skTx(7,'Cloud Platforms','Active','Tarak Swain','2 Jan 2025 | 10:30:00 AM',{parent:3}),
  skTx(6,'CRM','Active','Tarak Swain','2 Jan 2025 | 10:29:50 AM',{parent:2}),
  skTx(5,'Data','Active','Tarak Swain','2 Jan 2025 | 10:29:40 AM',{parent:2}),
  skTx(4,'Frontend','Active','Tarak Swain','2 Jan 2025 | 10:29:30 AM',{parent:2}),
  skTx(3,'Backend','Active','Tarak Swain','2 Jan 2025 | 10:29:00 AM',{parent:2}),
  skTx(2,'SAP Technical','Active','Tarak Swain','2 Jan 2025 | 10:28:30 AM',{parent:1}),
  skTx(1,'SAP Finance & Supply Chain','Active','Tarak Swain','2 Jan 2025 | 10:28:00 AM',{parent:1})
];

/* ── Skills seed ───────────────────────────────────────────────────────── */
const SK_PRIORITIES=['P1_Hot_Skill','P2_Warm_Skill','P3_Normal_Skill','P4_Cold_Skill'];
const SK_SKILL_CATS=['Category01','Category02','Category03'];
const SK_GROUPS=['Application - Client','Application - Internal','Infrastructure','Functional','Soft Skill'];
const SK_CHANNELS=['ERP','Online','Classroom','On-site','Hybrid'];
const SK_VERTICALS=['BFSI','Healthcare','Retail','Manufacturing','Public Sector','Education'];
const SK_MARKETS=['India','Middle East','Europe','North America','APAC'];
const SK_SERVICES=['Sub Contracting','Education'];
const SK_RATES=['Hourly','Daily','Monthly','Per Course'];
const SK_CURRENCIES=['INR','USD','EUR','GBP','AED'];

function skEdu(o){return Object.assign({rate:'',req:'',min:'',fees:'',cur:'INR',desc:'',other:''},o||{});}
function skSc(o){return Object.assign({company:'',web:'',waCode:'',waGroup:'',waLink:'',waCat:''},o||{});}
/* g is the grand sub category id, s the sub, m the main; each may be null
   below the main, which is the one level a skill must have. */
function skS(id,key,name,m,s,g,pri,status,by,at,o){
  return Object.assign({id:id,key:key,name:name,m:m,s:s||null,g:g||null,pri:pri||'',cat:'Category01',group:'Application - Client',
    channel:'ERP',tech:'',vertical:'',market:'',svc:['Sub Contracting'],company:'',desc:'',other:'',
    edu:skEdu(),sc:skSc(),createdBy:by,createdAt:at,updatedAt:at,status:status},o||{});
}
const skillsData=[
  skS(26,3390,'personal loan',8,14,19,'','Active','Pardeep Verma','5 Dec 2025 | 10:23:39 AM',
    {company:'lassi story',svc:['Sub Contracting'],desc:'Short-term personal loans for employees.',
     edu:skEdu({rate:'Hourly',fees:'1000',cur:'INR',desc:'Svsd',other:'Vbsdvbsdvb'}),sc:skSc({company:'lassi story',web:'https://lassistory.newforceltd.com'})}),
  skS(25,3364,'Animal Training',14,24,20,'P1_Hot_Skill','Active','Shaun Test1','4 Aug 2026 | 10:30:00 AM',{company:'Animal Care',group:'Functional',channel:'On-site',sc:skSc({company:'Animal Care'})}),
  skS(24,3363,'Home Security',4,9,14,'P4_Cold_Skill','Active','Tarak Swain','22 Jul 2026 | 02:10:00 PM',{company:'Wonderla',channel:'On-site',sc:skSc({company:'Wonderla'})}),
  skS(23,3362,'Dry Cleaning',5,10,15,'P4_Cold_Skill','Active','Tarak Swain','22 Jul 2026 | 02:00:00 PM',{company:'Wonderla',channel:'On-site',sc:skSc({company:'Wonderla'})}),
  skS(22,3361,'Facility Housekeeping',2,5,10,'P1_Hot_Skill','Active','Tarak Swain','20 Jul 2026 | 11:00:00 AM',{company:'twat',channel:'On-site'}),
  skS(21,3360,'House Keeping',6,11,16,'P1_Hot_Skill','Active','Tarak Swain','20 Jul 2026 | 10:50:00 AM',{company:'Wonderla',channel:'On-site'}),
  skS(20,3359,'Digital Marketing',3,6,11,'P1_Hot_Skill','Active','Meera Iyer','2 Jul 2026 | 04:00:00 PM',{company:'test',channel:'Online',svc:['Sub Contracting','Education'],
    edu:skEdu({rate:'Per Course',req:'40',min:'20',fees:'18000',cur:'INR',desc:'SEO, paid search and social campaigns.'})}),
  skS(19,3358,'C++',2,2,3,'P2_Warm_Skill','Pending','Syed Ayaz','25 Nov 2026 | 11:20:00 AM',{company:'test',tech:'C++17'}),
  skS(18,3357,'PHP developer',2,2,3,'P3_Normal_Skill','Pending','Syed Ayaz','25 Nov 2026 | 11:10:00 AM',{company:'wipro',tech:'Laravel'}),
  skS(17,3356,'SQL Database Testing',7,12,17,'','Pending','Syed Ayaz','24 Nov 2026 | 05:40:00 PM',{company:'ehh2'}),
  skS(16,3341,'SAP FICO',2,1,1,'P1_Hot_Skill','Active','Tarak Swain','10 Feb 2025 | 10:00:00 AM',{company:'Infosys',tech:'SAP S/4HANA',vertical:'BFSI',market:'India',svc:['Sub Contracting','Education'],
    edu:skEdu({rate:'Hourly',req:'120',min:'40',fees:'2500',cur:'INR',desc:'Finance and controlling, end to end.'})}),
  skS(15,3342,'SAP ABAP',2,1,2,'P1_Hot_Skill','Active','Tarak Swain','10 Feb 2025 | 10:05:00 AM',{tech:'ABAP on HANA',market:'India'}),
  skS(14,3343,'SAP MM',2,1,1,'P2_Warm_Skill','Active','Tarak Swain','10 Feb 2025 | 10:10:00 AM',{vertical:'Manufacturing'}),
  skS(13,3344,'SAP S/4HANA',2,1,2,'P1_Hot_Skill','Active','Tarak Swain','10 Feb 2025 | 10:15:00 AM',{market:'Europe'}),
  skS(12,3345,'Java',2,2,3,'P1_Hot_Skill','Active','Tarak Swain','12 Feb 2025 | 09:00:00 AM',{group:'Application - Internal',channel:'Online',tech:'Java 17, Spring'}),
  skS(11,3346,'Spring Boot',2,2,3,'P2_Warm_Skill','Active','Tarak Swain','12 Feb 2025 | 09:05:00 AM',{group:'Application - Internal',channel:'Online'}),
  skS(10,3347,'Python',2,2,3,'P1_Hot_Skill','Active','Tarak Swain','12 Feb 2025 | 09:10:00 AM',{channel:'Online',svc:['Sub Contracting','Education'],
    edu:skEdu({rate:'Per Course',req:'60',min:'30',fees:'22000',cur:'INR',desc:'Python for data and automation.'})}),
  skS(9,3348,'React',2,2,4,'P2_Warm_Skill','Active','Tarak Swain','12 Feb 2025 | 09:15:00 AM',{channel:'Online'}),
  skS(8,3349,'SQL',2,2,5,'P2_Warm_Skill','Active','Tarak Swain','12 Feb 2025 | 09:20:00 AM',{channel:'Online'}),
  skS(7,3350,'AWS',2,3,7,'P1_Hot_Skill','Active','Tarak Swain','14 Feb 2025 | 11:00:00 AM',{group:'Infrastructure',channel:'Hybrid',market:'North America'}),
  skS(6,3351,'Azure',2,3,7,'P2_Warm_Skill','Active','Tarak Swain','14 Feb 2025 | 11:05:00 AM',{group:'Infrastructure',channel:'Hybrid'}),
  skS(5,3352,'Kubernetes',2,3,8,'P2_Warm_Skill','Active','Tarak Swain','14 Feb 2025 | 11:10:00 AM',{group:'Infrastructure',channel:'Hybrid'}),
  skS(4,3353,'Selenium',2,4,9,'P3_Normal_Skill','Active','Tarak Swain','14 Feb 2025 | 11:20:00 AM',{channel:'Online'}),
  skS(3,3354,'Salesforce CRM',2,2,6,'P2_Warm_Skill','Active','Tarak Swain','14 Feb 2025 | 11:30:00 AM',{group:'Functional',market:'Middle East'}),
  skS(2,3355,'Corporate Training',4,7,12,'P3_Normal_Skill','Active','Tarak Swain','15 Feb 2025 | 10:00:00 AM',{group:'Soft Skill',channel:'Classroom',svc:['Education'],
    edu:skEdu({rate:'Daily',req:'16',min:'8',fees:'15000',cur:'INR',desc:'Instructor-led workshops on site.'})}),
  skS(1,3300,'Ledger Accounting',4,8,null,'P4_Cold_Skill','Inactive','Meera Iyer','3 Jan 2025 | 10:00:00 AM',{group:'Functional',channel:'Classroom'})
];

/* ── Main skills and their sets (old Admin Skill / Subskill) ───────────── */
function skSet(id,skills,ok,by,at){return {id:id,skills:skills,ok:!!ok,by:by||'Tarak Swain',at:at||'5 Dec 2025 | 10:00:00 AM'};}
function skCourse(id,courseId,name,pri,status,sets,at){
  return {id:id,key:courseId,courseId:courseId,name:name,pri:pri,status:status,sets:sets,createdBy:'Tarak Swain',createdAt:at||'2 Jan 2025 | 10:00:00 AM',desc:''};
}
const skCoursesData=[
  skCourse(15,9,'3ds Max','P4_Cold_Skill','Active',[skSet(1,['3ds Max','V-Ray'],0),skSet(2,['3ds Max','AutoCAD','Photoshop'],0)]),
  skCourse(14,813,'3d Modelling','P4_Cold_Skill','Inactive',[skSet(1,['Blender','Maya'],1),skSet(2,['ZBrush'],1),skSet(3,['Cinema 4D','Blender'],0)]),
  skCourse(13,66,'3d Animation','P3_Normal_Skill','Inactive',[skSet(1,['Maya','After Effects'],0)]),
  skCourse(12,2558,'.NET','P1_Hot_Skill','Active',[skSet(1,['C#','ASP.NET Core','SQL'],0),skSet(2,['C#','Azure'],0),skSet(3,['.NET MAUI'],0)]),
  skCourse(11,2610,'Web Developer','P2_Warm_Skill','Inactive',[skSet(1,['javascript','React','Node.js'],0),skSet(2,['PHP developer','sql (structured query language)'],0)]),
  skCourse(10,2608,'Software Engineer','P1_Hot_Skill','Inactive',[skSet(1,['Java','Spring Boot','SQL'],0),skSet(2,['Python','AWS'],0),skSet(3,['C++','c language'],0)]),
  skCourse(9,3089,'Sap Change','P3_Normal_Skill','Inactive',[skSet(1,['SAP S/4HANA','Business Analysis'],0)]),
  skCourse(8,2968,'Sap Advisory Strategist','P2_Warm_Skill','Inactive',[skSet(1,['SAP FICO','Stakeholder Management'],0),skSet(2,['SAP S/4HANA'],0)]),
  skCourse(7,2862,'Process Technology','P3_Normal_Skill','Active',[skSet(1,['Agile / Scrum','Business Analysis'],0),skSet(2,['Power BI'],0),skSet(3,['SQL','Power BI'],0)]),
  skCourse(6,2963,'Ledger Accountant','P4_Cold_Skill','Active',[skSet(1,['Ledger Accounting','Tally'],0)]),
  skCourse(5,2967,'Instructional Design Specialist','P3_Normal_Skill','Inactive',[skSet(1,['Corporate Training','Articulate 360'],0)]),
  skCourse(4,2927,'Compliance Specialist','P2_Warm_Skill','Active',[skSet(1,['Statutory Compliance','Payroll Audit'],1),skSet(2,['Labour Law'],0),skSet(3,['Labour Law','Payroll Audit'],0)]),
  skCourse(3,2620,'C++','P2_Warm_Skill','Inactive',[skSet(1,['C++','c language'],1),skSet(2,['C++','Data Structures'],1),skSet(3,['C++','STL','Linux'],0)]),
  skCourse(2,2297,'Sap Pm (project Manager)','P2_Warm_Skill','Inactive',[skSet(1,['SAP PM','Agile / Scrum'],0),skSet(2,['SAP PM'],0)]),
  skCourse(1,2300,'P2p Enterprise Architect - Erp','P1_Hot_Skill','Active',[
    skSet(1,['SAP ADK (Archive Development Kit)','technical analyst'],1),
    skSet(2,['oracle','SAP CRM (customer relationship management)'],0),
    skSet(3,['sql (structured query language)','oracle','javascript'],0),
    skSet(4,['SAP R/3','java/j2ee','c language','oracle','sql (structured query language)','javascript'],0),
    skSet(5,['SAP MM','SAP FICO'],0),skSet(6,['SAP S/4HANA','SAP ABAP','oracle'],0)])
];
const SK_SET_MAX=6;
/* What a set can be made of: every skill on All Skills, plus whatever a set
   already holds (the old sets were typed freely and still carry those names). */
function skSetPool(){
  const out=[];
  skLiveSkills().forEach(function(s){if(out.indexOf(s.name)<0)out.push(s.name);});
  skCoursesData.forEach(function(c){c.sets.forEach(function(st){st.skills.forEach(function(n){if(out.indexOf(n)<0)out.push(n);});});});
  return out.sort(function(a,b){return a.toLowerCase()<b.toLowerCase()?-1:1;});
}

/* ── Icons ─────────────────────────────────────────────────────────────── */
const SK_ICO={
  award:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.5 13.2L17 22l-5-3-5 3 1.5-8.8"/></svg>',
  layers:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
  book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
  briefcase:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
  globe:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  flag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  undo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>'
};

/* ══ SHARED ══════════════════════════════════════════════════════════════ */
function skPlural(n,one,many){return n+' '+(n===1?one:many);}
function skPri(p){
  if(!p)return '';
  const m=/^P(\d)_(\w+?)_Skill$/.exec(p);
  return m?'P'+m[1]+' · '+m[2]:p;
}
function skCount(n,one,many){
  return n?'<div class="lp-c-plain">'+skPlural(n,one,many)+'</div>':'<div class="lp-c-plain is-none">None</div>';
}
function skStatTile(on,st,count,call){
  return '<div class="listing-stat'+(on?' stat-selected':'')+'" onclick="'+call+'">'
    +'<div class="listing-stat-count" style="color:var(--st-'+statusTone(st)+'-fg)">'+count+'</div><div class="listing-stat-label">'+st+'</div></div>';
}
function skSplitHTML(pre,open,inner){
  return '<div class="lp-split-sb'+(open?' open':'')+'" id="'+pre+'-split-sb"><div class="lp-isb" id="'+pre+'-isb-inner">'+inner+'</div></div>';
}
function skLogFormHTML(pre,r,moves,sub,save,nav){
  return '<div class="lp-logs-form">'
    +'<div class="lp-logs-form-header"><span class="lp-log-dot"></span>'+r.status+'</div>'
    +'<p class="lp-logs-form-sub">'+sub+'</p>'
    +lpLogStatusField(pre+'-log-status-sel',r.status,[r.status].concat(moves))
    +'<div class="lp-logs-form-label">Comment <span class="lp-logs-form-req">*</span></div>'
    +'<textarea class="lp-logs-form-textarea" id="'+pre+'-log-comment-inp" placeholder="Enter comment"></textarea>'
    +'<div style="display:flex;gap:10px;margin-top:12px">'
    +'<button class="ep-cancel-btn" style="flex:1" onclick="'+nav+'(\'logs\')">Cancel</button>'
    +'<button class="lp-logs-save-btn" style="flex:1" onclick="'+save+'">Submit</button>'
    +'</div></div>';
}
function skSeedLogs(r,noun){
  const p=String(r.createdAt).split(' | ');
  const first=r.status==='Pending'?'Pending':'Active';
  const fx=[{date:p[0],time:p[1]||'09:00:00 AM',user:r.createdBy,status:first,
    action:noun+' created'+(first==='Pending'?', waiting for approval.':'.')}];
  if(r.status==='Inactive')fx.unshift({date:p[0],time:'06:00:00 PM',user:'Shaun Test1',status:'Inactive',action:'No longer in use.'});
  return seedLogs(r,fx);
}
function skField(label,inner,req,wide){
  return '<div class="ep-form-group'+(wide?' ep-form-full':'')+'"><label class="ep-form-label">'+label+(req?' <span class="req">*</span>':'')+'</label>'+inner+'</div>';
}
function skInput(id,val,ph,type){
  return '<input class="ep-form-input" id="'+id+'"'+(type?' type="'+type+'"':'')+' value="'+attrSafe(val||'')+'" placeholder="'+attrSafe(ph||'')+'">';
}
function skArea(id,val,ph){
  return '<textarea class="ep-form-input ax-notes" id="'+id+'" placeholder="'+attrSafe(ph||'')+'">'+attrSafe(val||'')+'</textarea>';
}
function skVal(id){const el=document.getElementById(id);return el?el.value.trim():null;}
function skUsedTable(head,rows,empty){
  if(!rows.length)return '<div class="lp-wf-empty">'+empty+'</div>';
  return '<div class="sb-hist-wrap"><table class="ax-hist ev-used"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'
    +rows.join('')+'</tbody></table></div>';
}

/* ══ CATEGORIES: three levels, one module ═══════════════════════════════ */
const SK_TX={
  main:{pre:'skm',page:'skill-main-categories',data:skMainCatData,noun:'Main Category',low:'main category',many:'main categories',code:'MC',next:15,
    parentK:null,childK:'sub',hero:'tag'},
  sub:{pre:'sks',page:'skill-sub-categories',data:skSubCatData,noun:'Sub Category',low:'sub category',many:'sub categories',code:'SC',next:25,
    parentK:'main',childK:'grand',hero:'tags'},
  grand:{pre:'skg',page:'skill-grand-categories',data:skGrandCatData,noun:'Grand Sub Category',low:'grand sub category',many:'grand sub categories',code:'GC',next:21,
    parentK:'sub',childK:null,hero:'tags'}
};
const SK_TX_MOVES={'Active':['Inactive','Deleted'],'Inactive':['Active','Deleted'],'Deleted':[]};
const SK_TX_LABELS={'Active':'Mark Active','Inactive':'Mark Inactive','Deleted':'Delete'};
function skTxFresh(){return {sel:null,tab:'basic-details',q:'',statusF:'',typeF:'',mainF:'',subF:'',editing:false,draft:null,orig:'',modal:false,imp:false,impData:null};}
const skTxState={main:skTxFresh(),sub:skTxFresh(),grand:skTxFresh()};

function skTxRec(k,id){return SK_TX[k].data.find(function(x){return x.id===id;})||null;}
function skTxLive(k){return SK_TX[k].data.filter(function(r){return r.status!=='Deleted';});}
function skTxKey(k,r){return SK_TX[k].code+'-'+String(r.key).padStart(3,'0');}
function skTxName(k,id){const r=id==null?null:skTxRec(k,id);return r?r.name:'';}
function skTxChildren(k,r){const c=SK_TX[k].childK;return c?skTxLive(c).filter(function(x){return x.parent===r.id;}):[];}
/* The main category a record sits under, at any level. */
function skTxMainOf(k,r){
  if(k==='main')return r;
  if(k==='sub')return skTxRec('main',r.parent);
  const s=skTxRec('sub',r.parent);return s?skTxRec('main',s.parent):null;
}
function skTxSkills(k,r){
  const f={main:'m',sub:'s',grand:'g'}[k];
  return skLiveSkills().filter(function(s){return s[f]===r.id;});
}
function skTxBlockers(k,r){
  const out=[],ch=skTxChildren(k,r).length,sk=skTxSkills(k,r).length;
  if(ch)out.push(skPlural(ch,SK_TX[SK_TX[k].childK].low,SK_TX[SK_TX[k].childK].many));
  if(sk)out.push(skPlural(sk,'skill','skills'));
  return out;
}
function skTxMoves(k,r){
  const stuck=skTxBlockers(k,r).length>0;
  return (SK_TX_MOVES[r.status]||[]).filter(function(m){return m!=='Deleted'||!stuck;});
}
/* Options for a dropdown of one level: what is active, plus `cur` (what the
   record already has), optionally inside one parent. */
function skTxOpts(k,parentId,cur){
  return skTxLive(k).filter(function(x){return (parentId==null||x.parent===parentId)&&(x.status==='Active'||x.name===cur);})
    .map(function(x){return x.name;}).filter(function(n,i,a){return a.indexOf(n)===i;}).sort();
}
function skTxByName(k,name,parentId){
  return skTxLive(k).find(function(x){return x.name===name&&(parentId==null||x.parent===parentId);})||null;
}

/* Filters */
function skTxRows(k){
  const s=skTxState[k];
  return skTxLive(k).filter(function(r){
    if(s.statusF&&r.status!==s.statusF)return false;
    const m=skTxMainOf(k,r);
    if(k==='main'&&s.typeF&&r.type!==s.typeF)return false;
    if(k!=='main'&&s.mainF&&(!m||m.name!==s.mainF))return false;
    if(k==='grand'&&s.subF&&skTxName('sub',r.parent)!==s.subF)return false;
    if(s.q){
      const n=s.q.toLowerCase();
      if(!lpSearchMatch(n,r)&&skTxKey(k,r).toLowerCase().indexOf(n)<0&&(!m||m.name.toLowerCase().indexOf(n)<0))return false;
    }
    return true;
  });
}
function skTxApply(k){
  const s=skTxState[k],pre=SK_TX[k].pre;
  if(k==='main')s.typeF=getCSValue(pre+'-f-type');
  if(k!=='main')s.mainF=getCSValue(pre+'-f-main');
  if(k==='grand')s.subF=getCSValue(pre+'-f-sub');
  s.q=lpSearchValue(pre+'-f-q');s.sel=null;renderADTPage();
}
function skTxReset(k){const s=skTxState[k];s.q='';s.statusF='';s.typeF='';s.mainF='';s.subF='';s.sel=null;renderADTPage();}
function skTxStat(k,v){const s=skTxState[k];s.statusF=s.statusF===v?'':v;s.sel=null;renderADTPage();}

/* Panel */
function skTxDropEdit(k){const s=skTxState[k];s.editing=false;s.draft=null;}
function skTxOpen(k,id,tab){
  const s=skTxState[k],pre=SK_TX[k].pre;
  if(s.sel!=null&&s.sel!==id&&sbLeaveGuard(pre,function(){skTxOpen(k,id,tab);}))return;
  if(s.sel!==id)skTxDropEdit(k);
  s.tab=tab||sbKeepTab(s.sel,s.tab);s.sel=id;
  const sb=document.getElementById(pre+'-split-sb');if(sb)sb.classList.add('open');
  isbTab(pre,function(){return skTxRender(k);});
  document.querySelectorAll('.'+pre+'-row').forEach(function(r){r.classList.toggle('lp-row-selected',r.id===pre+'-row-'+id);});
}
function skTxClose(k){
  const s=skTxState[k],pre=SK_TX[k].pre;
  if(sbLeaveGuard(pre,function(){skTxClose(k);}))return;
  skTxDropEdit(k);s.sel=null;
  const sb=document.getElementById(pre+'-split-sb');if(sb)sb.classList.remove('open');
  document.querySelectorAll('.'+pre+'-row').forEach(function(r){r.classList.remove('lp-row-selected');});
}
function skTxNav(k,t){
  const s=skTxState[k],pre=SK_TX[k].pre;
  if(s.editing&&!sbHasDraft(pre))skTxDropEdit(k);
  s.tab=t;isbTab(pre,function(){return skTxRender(k);});
}
function skTxWorkflow(k,r){
  const noun=SK_TX[k].noun;
  const done=wfDoneFromLogs(skSeedLogs(r,noun),function(st){return noun+' '+st;});
  return wfPlan(done,r.status==='Inactive'?[{title:'Mark Active or Delete',owner:'Skills Admin'}]:[]);
}
function skTxGo(k,id){
  const s=skTxState[k];skTxReset(k);s.sel=id;s.tab='basic-details';navigatePage(SK_TX[k].page);
}
function skTxRender(k){
  const s=skTxState[k],K=SK_TX[k],r=skTxRec(k,s.sel);if(!r)return '';
  const pre=K.pre,kids=skTxChildren(k,r),skills=skTxSkills(k,r),main=skTxMainOf(k,r);
  const nav='skTxNav(\''+k+'\'',close='skTxClose(\''+k+'\')';
  const tabs=[{id:'basic-details',label:'Basic Details'}];
  if(K.childK)tabs.push({id:'children',label:SK_TX[K.childK].noun.replace('Category','Categories')});
  tabs.push({id:'skills',label:'Skills'},{id:'logs',label:'Logs'},{id:'history',label:'History'},{id:'workflow',label:'Workflow'});
  /* axTabBar calls navFn('tab'); a wrapper per level keeps that a plain name. */
  const tabBar=axTabBar(pre,tabs,s.tab,pre+'NavTab',pre+'CloseSb');
  const hero=function(editing,edit){return sbHero({icon:EC_ICO[K.hero],name:sbEsc(r.name),
    meta:[skTxKey(k,r),k==='main'?r.type:(main?main.name:null),skPlural(skills.length,'skill','skills')],
    status:axBadge(statusTone(r.status),r.status),editing:editing,onEdit:edit});};
  let body='';
  if(s.tab==='basic-details'&&s.editing){
    body=hero(true)+axInlineFormHTML(skTxFieldsHTML(k),'skTxCancelEdit(\''+k+'\')','skTxSaveEdit(\''+k+'\')');
  }else if(s.tab==='basic-details'){
    const f=[axField(AX_ICO.fTag,K.noun+' Name',sbEsc(r.name))];
    if(k==='main'){
      f.push(axField(SK_ICO.layers,'Category Type',sbEsc(r.type||'')),
        axField(SK_ICO.award,'Premium Status',axBadge(statusTone(r.premium||'Inactive'),r.premium||'Inactive')),
        axField(AX_ICO.fHash,'BP Short Code',sbEsc(r.bp||'')));
    }else{
      f.push(axField(EC_ICO.tag,'Main Category',main?'<a class="rb-link" onclick="skTxGo(\'main\','+main.id+')">'+sbEsc(main.name)+'</a>':''));
      if(k==='grand')f.push(axField(EC_ICO.tags,'Sub Category','<a class="rb-link" onclick="skTxGo(\'sub\','+r.parent+')">'+sbEsc(skTxName('sub',r.parent))+'</a>'));
    }
    if(K.childK)f.push(axField(EC_ICO.tags,SK_TX[K.childK].noun.replace('Category','Categories'),kids.length?skPlural(kids.length,SK_TX[K.childK].low,SK_TX[K.childK].many)
      +' <span class="ax-sub"><a class="rb-link" onclick="'+nav+',\'children\')">See the list</a></span>':'None yet'));
    f.push(axField(SK_ICO.award,'Skills',skills.length?skPlural(skills.length,'skill','skills')+' <span class="ax-sub"><a class="rb-link" onclick="'+nav+',\'skills\')">See the list</a></span>':'Not used by any skill yet'),
      axField(AX_ICO.fUser,'Created By',r.createdBy),
      axField(AX_ICO.fCal,'Created On',String(r.createdAt).split(' | ')[0]),
      axField(EC_ICO.note,'Description',sbEsc(r.desc),true));
    body=hero(false,'skTxStartEdit(\''+k+'\')')+'<div class="lp-sb-detail-grid">'+f.join('')+'</div>';
  }else if(s.tab==='children'){
    const C=SK_TX[K.childK];
    body='<div class="lp-sb-view-header"><span class="lp-sb-section-title">'+C.noun.replace('Category','Categories')+'</span><span class="ax-count">'+kids.length+'</span></div>'
      +skUsedTable(['S. No',C.noun,'Key','Skills','Status'],kids.map(function(x,i){
        return '<tr onclick="skTxGo(\''+K.childK+'\','+x.id+')"><td>'+(i+1)+'</td><td class="ev-used-name"><b>'+sbEsc(x.name)+'</b></td><td>'+skTxKey(K.childK,x)+'</td>'
          +'<td>'+skTxSkills(K.childK,x).length+'</td><td>'+axBadge(statusTone(x.status),x.status)+'</td></tr>';
      }),'No '+C.low+' sits under this '+K.low+' yet.');
  }else if(s.tab==='skills'){
    body='<div class="lp-sb-view-header"><span class="lp-sb-section-title">Skills Filed Here</span><span class="ax-count">'+skPlural(skills.length,'skill','skills')+'</span></div>'
      +skUsedRows(skills,'No skill is filed under this '+K.low+' yet.');
  }else if(s.tab==='logs'){
    const block=skTxBlockers(k,r);
    body=lpLogsView(skSeedLogs(r,K.noun),skLogFormHTML(pre,r,skTxMoves(k,r),
      'Mark this '+K.low+' active or inactive, or delete it, and say why'+(block.length?'. Delete is available once nothing uses it - '+block.join(' and ')+' still sit'+(block.length===1&&/^1 /.test(block[0])?'s':'')+' under it.':'.'),
      'skTxSaveLog(\''+k+'\','+r.id+')',pre+'NavTab'),{labels:SK_TX_LABELS});
  }else if(s.tab==='history'){
    body=sbHistoryHTML(r);
  }else{
    body=wfTimelineHTML(skTxWorkflow(k,r));
  }
  return tabBar+'<div class="lp-isb-body">'+body+'</div>';
}
function skTxSaveLog(k,id){
  const r=skTxRec(k,id),K=SK_TX[k],s=skTxState[k];if(!r)return;
  skSeedLogs(r,K.noun);
  if(!lpCommitLog(r,K.pre+'-log-status-sel',K.pre+'-log-comment-inp',r.logs))return;
  if(r.status==='Deleted'){
    skTxDropEdit(k);s.sel=null;renderADTPage();
    showToast(K.noun+' deleted','success',skTxKey(k,r)+' · '+r.name+' is no longer available.');return;
  }
  renderADTPage();
  showToast('Log added','success',skTxKey(k,r)+' is now '+r.status+'.');
}

/* The form: panel Edit and + Add share it. A sub category picks its main
   category; a grand sub category picks a main category, then one of that
   main category's sub categories. Category Type narrows the main categories,
   as the old Add Grand Sub Category form did. */
function skTxStartEdit(k){
  const s=skTxState[k],r=skTxRec(k,s.sel);if(!r)return;
  const m=skTxMainOf(k,r);
  s.editing=true;
  s.draft={name:r.name,desc:r.desc,type:m?m.type:'',premium:r.premium||'Inactive',bp:r.bp||'',
    main:k==='main'?'':(m?m.name:''),sub:k==='grand'?skTxName('sub',r.parent):''};
  s.orig=JSON.stringify(s.draft);
  renderADTPage();
}
function skTxCancelEdit(k){skTxDropEdit(k);renderADTPage();}
function skTxSync(k){
  const d=skTxState[k].draft,pre=SK_TX[k].pre;if(!d)return;
  [['name','-e-name'],['desc','-e-desc'],['bp','-e-bp']].forEach(function(p){const v=skVal(pre+p[1]);if(v!=null)d[p[0]]=v;});
  [['type','-e-type'],['premium','-e-premium'],['main','-e-main'],['sub','-e-sub'],['status','-e-status']].forEach(function(p){
    if(document.getElementById('csw-'+pre+p[1]))d[p[0]]=getCSValue(pre+p[1]);
  });
}
/* A parent picked above clears what no longer fits below it. */
function skTxFormHook(v,id){
  const k=Object.keys(SK_TX).find(function(x){return id.indexOf(SK_TX[x].pre+'-e-')===0;});if(!k)return;
  const d=skTxState[k].draft;skTxSync(k);
  if(k!=='main'&&/-e-type$/.test(id)){const m=skTxByName('main',d.main);if(m&&d.type&&m.type!==d.type){d.main='';d.sub='';}}
  if(k==='grand'&&/-e-main$/.test(id)){const m=skTxByName('main',d.main),sb=m?skTxByName('sub',d.sub,m.id):null;if(!sb)d.sub='';}
  renderADTPage();
}
function skTxFieldsHTML(k){
  const s=skTxState[k],K=SK_TX[k],pre=K.pre,d=s.draft;
  const name=skField(K.noun+' Name',skInput(pre+'-e-name',d.name,'e.g. '+{main:'IT Services',sub:'Programming',grand:'Backend'}[k]),true);
  let f='';
  if(k==='main'){
    f=name+skField('Category Type',axCS(pre+'-e-type',SK_CAT_TYPES,d.type,'Select Type'),true)
      +skField('Premium Status',apCS(pre+'-e-premium',['Active','Inactive'],d.premium,'Select'),false)
      +skField('BP Short Code',skInput(pre+'-e-bp',d.bp,'e.g. ITS'),false);
  }else{
    const mains=skTxLive('main').filter(function(m){return (!d.type||m.type===d.type)&&(m.status==='Active'||m.name===d.main);}).map(function(m){return m.name;}).sort();
    f=skField('Category Type',axCS(pre+'-e-type',SK_CAT_TYPES,d.type,'All Types','skTxFormHook'),false)
      +skField('Main Category',axCS(pre+'-e-main',mains,d.main,'Select Main Category',k==='grand'?'skTxFormHook':''),true);
    if(k==='grand'){
      const m=skTxByName('main',d.main);
      f+=skField('Sub Category','<div class="'+(m?'':'exp-dim')+'">'+axCS(pre+'-e-sub',m?skTxOpts('sub',m.id,d.sub):[],d.sub,m?'Select Sub Category':'Pick a main category first')+'</div>',true);
    }
    f+=name;
  }
  if(s.modal)f+=skField('Status',apCS(pre+'-e-status',['Active','Inactive'],d.status,'Select Status'),true);
  return f+skField('Description',skArea(pre+'-e-desc',d.desc,'What this '+K.low+' covers'),false,true);
}
function skTxParentFrom(k,d){
  if(k==='main')return {ok:true,id:null};
  const m=skTxByName('main',d.main);
  if(!m){showToast('Main Category is required','error');return {ok:false};}
  if(k==='sub')return {ok:true,id:m.id};
  const sb=skTxByName('sub',d.sub,m.id);
  if(!sb){showToast('Sub Category is required','error');return {ok:false};}
  return {ok:true,id:sb.id};
}
function skTxCheck(k,d,selfId,parentId){
  const K=SK_TX[k];
  if(!String(d.name||'').trim()){showToast(K.noun+' Name is required','error');return false;}
  if(/['"]/.test(d.name)){showToast('Quotes are not allowed in a name','error');return false;}
  if(k==='main'&&!d.type){showToast('Category Type is required','error');return false;}
  const twin=skTxLive(k).find(function(x){return x.id!==selfId&&x.parent===parentId&&x.name.toLowerCase()===d.name.toLowerCase();});
  if(twin){showToast('This '+K.low+' already exists','error',skTxKey(k,twin)+' · '+twin.name);return false;}
  return true;
}
function skTxSaveEdit(k){
  const s=skTxState[k],r=skTxRec(k,s.sel);if(!r||!s.draft)return;
  skTxSync(k);
  const d=s.draft,p=skTxParentFrom(k,d);if(!p.ok)return;
  if(!skTxCheck(k,d,r.id,p.id))return;
  r.name=d.name;r.desc=d.desc;
  if(k==='main'){r.type=d.type;r.premium=d.premium||'Inactive';r.bp=d.bp;}
  else if(p.id!==r.parent){
    r.parent=p.id;
    /* The skills under it follow it to the new parent. */
    skLiveSkills().forEach(function(x){
      if(k==='sub'&&x.s===r.id)x.m=p.id;
      if(k==='grand'&&x.g===r.id){x.s=p.id;x.m=skTxRec('sub',p.id).parent;}
    });
    if(k==='sub')skTxChildren('sub',r).forEach(function(g){skLiveSkills().forEach(function(x){if(x.g===g.id)x.m=p.id;});});
  }
  skTxDropEdit(k);renderADTPage();
  showToast(SK_TX[k].noun+' updated','success',skTxKey(k,r)+' saved.');
}
function skTxStartAdd(k){
  const s=skTxState[k],K=SK_TX[k];
  if(page!==K.page)navigatePage(K.page);
  skTxDropEdit(k);s.imp=false;
  s.draft={name:'',desc:'',type:k==='main'?s.typeF:'',premium:'Inactive',bp:'',main:s.mainF||'',sub:s.subF||'',status:'Active'};
  s.modal=true;renderADTPage();
}
function skTxCancelAdd(k){const s=skTxState[k];s.modal=false;s.draft=null;renderADTPage();}
function skTxModalHTML(k){
  const K=SK_TX[k];
  const sub={main:'The top level a skill is filed under.',sub:'A group inside a main category.',grand:'A group inside a sub category. A skill can be filed down to this level.'}[k];
  return '<div class="ct-modal-overlay">'
    +'<div class="ct-modal ct-modal--form ax-modal" onclick="event.stopPropagation()">'
    +'<div class="ct-modal-hdr"><span class="ct-modal-title">Add '+K.noun+'</span>'
      +'<button class="ct-modal-close" onclick="skTxCancelAdd(\''+k+'\')">'+AX_ICO.x+'</button></div>'
    +'<p class="ct-modal-sub">'+sub+' Fields marked <span class="req">*</span> are required.</p>'
    +'<div class="ep-form-grid" id="'+K.pre+'-m-grid">'+skTxFieldsHTML(k)+'</div>'
    +'<div class="ct-modal-foot"><div class="ct-modal-btns">'
      +'<button class="ep-cancel-btn" onclick="skTxCancelAdd(\''+k+'\')">Cancel</button>'
      +'<button class="ep-save-btn" onclick="skTxSubmitAdd(\''+k+'\')">Add '+K.noun+'</button>'
    +'</div></div></div></div>';
}
function skTxCreate(k,name,parentId,status,extra,logMsg){
  const K=SK_TX[k],st=stampNow();
  const r=skTx(K.next++,name,status,CURRENT_USER,axStamp(),Object.assign({parent:parentId},extra||{}));
  r.logs=[{date:st.date,time:st.time,user:CURRENT_USER,status:status,action:logMsg||K.noun+' created as '+status+'.'}];
  K.data.unshift(r);
  return r;
}
function skTxSubmitAdd(k){
  const s=skTxState[k],K=SK_TX[k];
  skTxSync(k);
  const d=s.draft,p=skTxParentFrom(k,d);if(!p.ok)return;
  if(!skTxCheck(k,d,null,p.id))return;
  if(!d.status){showToast('Status is required','error');return;}
  const r=skTxCreate(k,d.name,p.id,d.status,k==='main'?{type:d.type,premium:d.premium||'Inactive',bp:d.bp,desc:d.desc}:{desc:d.desc});
  lpLanded(K.page,r.id);
  s.modal=false;s.draft=null;renderADTPage();
  showToast(K.noun+' added','success',skTxKey(k,r)+' · '+r.name+'.');
}

/* Import (Sub and Grand Sub Category). Parents are matched by name. */
function skImpCols(k){return k==='sub'?['Main Category','Sub Category']:['Main Category','Sub Category','Grand Sub Category'];}
function skImportStart(){
  const k=page==='skill-grand-categories'?'grand':'sub',s=skTxState[k];
  skTxDropEdit(k);s.modal=false;s.imp=true;s.impData=null;renderADTPage();
}
function skImportCancel(k){const s=skTxState[k];s.imp=false;s.impData=null;renderADTPage();}
function skImportClear(k){skTxState[k].impData=null;renderADTPage();}
function skImportSample(k){
  const rows=[skImpCols(k)].concat(k==='sub'?[['IT Services','Data Engineering'],['Management','Leadership']]
    :[['IT Services','Programming','Mobile'],['Testing','QA Testing','Performance']]);
  vnDownload((k==='sub'?'sub':'grand-sub')+'-category-import-sample.csv',rows.map(function(r){return r.map(vnCsvCell).join(',');}).join('\r\n'));
  showToast('Sample CSV downloaded','success','One '+SK_TX[k].low+' per row, keep the header row.');
}
function skImportPick(k,input){
  const f=input.files&&input.files[0];input.value='';
  if(!f)return;
  if(!/\.csv$/i.test(f.name)){showToast('Choose a .csv file','error',f.name+' is not a CSV.');return;}
  const rd=new FileReader();
  rd.onload=function(){skTxState[k].impData=skImportCheck(k,f.name,vnParseCsv(rd.result));renderADTPage();};
  rd.readAsText(f);
}
function skImportCheck(k,name,rows){
  const out={name:name,rows:[],missing:[]},cols=skImpCols(k);
  if(!rows.length){out.missing=['the header row'];return out;}
  const head=rows[0].map(function(h){return String(h).trim().toLowerCase();});
  out.missing=cols.filter(function(c){return head.indexOf(c.toLowerCase())<0;});
  if(out.missing.length)return out;
  const seen={};
  rows.slice(1).forEach(function(cells,i){
    const g=function(c){return String(cells[head.indexOf(c.toLowerCase())]||'').trim();};
    const v={main:g('Main Category'),sub:g('Sub Category'),grand:k==='grand'?g('Grand Sub Category'):''};
    const errs=[],m=v.main?skTxByName('main',v.main):null;
    let parent=null;
    cols.forEach(function(c){if(!g(c))errs.push(c+' is empty');});
    if(v.main&&!m)errs.push('Main Category "'+v.main+'" does not exist');
    if(k==='grand'&&m&&v.sub){parent=skTxByName('sub',v.sub,m.id);if(!parent)errs.push('Sub Category "'+v.sub+'" is not under '+m.name);}
    if(k==='sub')parent=m;
    const nm=k==='sub'?v.sub:v.grand;
    if(parent&&nm){
      if(skTxLive(k).some(function(x){return x.parent===parent.id&&x.name.toLowerCase()===nm.toLowerCase();}))errs.push('Already exists');
      const sig=parent.id+'|'+nm.toLowerCase();
      if(seen[sig])errs.push('Same as row '+seen[sig]);else seen[sig]=i+1;
    }
    out.rows.push({n:i+1,v:v,name:nm,parent:parent?parent.id:null,errs:errs});
  });
  return out;
}
function skImportReady(k){const im=skTxState[k].impData;return im?im.rows.filter(function(r){return !r.errs.length;}):[];}
function skImportCommit(k){
  const s=skTxState[k],K=SK_TX[k],ok=skImportReady(k);
  if(!ok.length){showToast('Nothing to import','error','Fix the rows marked with a problem, then choose the file again.');return;}
  const ids=ok.map(function(row){return skTxCreate(k,row.name,row.parent,'Active',null,'Imported from '+s.impData.name+' (row '+row.n+').').id;});
  const skipped=s.impData.rows.length-ok.length;
  lpLanded(K.page,ids);
  s.imp=false;s.impData=null;s.statusF='';
  renderADTPage();
  showToast(skPlural(ok.length,K.low,K.many)+' imported','success','Added as Active.'+(skipped?' '+skipped+' row'+(skipped===1?' was':'s were')+' skipped.':''));
}
function skImportHTML(k){
  const s=skTxState[k],K=SK_TX[k],im=s.impData,ready=skImportReady(k),cols=skImpCols(k);
  let check='';
  if(im&&im.missing.length){
    check='<div class="ev-warn">'+sbEsc(im.name)+' is missing '+im.missing.join(', ')+'. Start from the sample file so the header row matches.</div>';
  }else if(im){
    const bad=im.rows.length-ready.length;
    check='<div class="vn-imp-sum"><b>'+im.rows.length+'</b> row'+(im.rows.length===1?'':'s')+' · <span class="vn-ok">'+ready.length+' ready</span>'
        +(bad?' · <span class="vn-bad">'+bad+' with a problem, will be skipped</span>':'')+'</div>'
      +(im.rows.length?'<div class="sb-hist-wrap vn-imp-wrap"><table class="ax-hist vn-imp"><thead><tr><th>Row</th>'+cols.map(function(c){return '<th>'+c+'</th>';}).join('')+'<th>Result</th></tr></thead><tbody>'
        +im.rows.map(function(r){
          return '<tr><td>'+r.n+'</td><td>'+sbEsc(r.v.main||'—')+'</td><td>'+(k==='sub'?'<b>'+sbEsc(r.v.sub||'—')+'</b>':sbEsc(r.v.sub||'—'))+'</td>'
            +(k==='grand'?'<td><b>'+sbEsc(r.v.grand||'—')+'</b></td>':'')
            +'<td class="vn-imp-res">'+(r.errs.length?'<span class="vn-bad">'+sbEsc(r.errs.join('; '))+'</span>':'<span class="vn-ok">Ready</span>')+'</td></tr>';
        }).join('')+'</tbody></table></div>':'<div class="lp-wf-empty">The file has a header row and nothing under it.</div>');
  }
  const file=im
    ?'<div class="ax-img-row vn-imp-file">'+VN_ICO.clip+'<span class="ax-img-name" title="'+attrSafe(im.name)+'">'+sbEsc(im.name)+'</span>'
      +'<button type="button" class="att-row-btn is-danger" onclick="skImportClear(\''+k+'\')" title="Choose another file">'+AX_ICO.trash+'</button></div>'
    :'<label class="att-zone ax-img-zone"><input type="file" accept=".csv,text/csv" hidden onchange="skImportPick(\''+k+'\',this)">'
      +'<span class="att-zone-ico">'+AX_ICO.upload+'</span>'
      +'<span><span class="att-zone-title">Click to choose the CSV</span><span class="att-zone-hint"> · one '+K.low+' per row</span></span></label>';
  return '<div class="ct-modal-overlay">'
    +'<div class="ct-modal ct-modal--form ax-modal vn-imp-modal" onclick="event.stopPropagation()">'
    +'<div class="ct-modal-hdr"><span class="ct-modal-title">Import '+K.noun.replace('Category','Categories')+'</span>'
      +'<button class="ct-modal-close" onclick="skImportCancel(\''+k+'\')">'+AX_ICO.x+'</button></div>'
    +'<p class="ct-modal-sub">Add many '+K.many+' from one CSV. Parents are matched by name; every row is checked first and only the ready ones are added, as Active.</p>'
    +'<div class="ep-form-card ev-form-card">'
      +vnSec('1. Get the sample file','Every column must be filled on every row. The parents must already exist.',
        '<div class="ep-form-group ep-form-full"><div class="vn-csv-cols">'+cols.map(function(c){return '<span class="vn-csv-col is-req">'+c+' <span class="req">*</span></span>';}).join('')+'</div>'
        +'<button type="button" class="btn-outline vn-dl" onclick="skImportSample(\''+k+'\')">'+VN_ICO.dl+' Download Sample CSV</button></div>')
      +vnSec('2. Upload it','','<div class="ep-form-group ep-form-full">'+file+check+'</div>')
    +'</div>'
    +'<div class="ct-modal-foot"><div class="ct-modal-btns">'
      +'<button class="ep-cancel-btn" onclick="skImportCancel(\''+k+'\')">Cancel</button>'
      +'<button class="ep-save-btn" onclick="skImportCommit(\''+k+'\')"'+(ready.length?'':' disabled title="Choose a CSV with at least one ready row"')+'>Import'+(ready.length?' '+skPlural(ready.length,K.noun,K.noun.replace('Category','Categories')):'')+'</button>'
    +'</div></div></div></div>';
}

/* Listing */
function skTxRowHTML(k,r,i){
  const s=skTxState[k],K=SK_TX[k],pre=K.pre,m=skTxMainOf(k,r);
  let mid='';
  if(k==='main'){
    mid='<td><div class="lp-c-plain">'+sbEsc(r.type||'')+'</div></td>'
      +'<td>'+skCount(skTxChildren(k,r).length,'sub category','sub categories')+'</td>';
  }else if(k==='sub'){
    mid='<td><div class="lp-c-plain">'+sbEsc(m?m.name:'')+'</div><div class="lp-c-sub">'+sbEsc(m?m.type:'')+'</div></td>'
      +'<td>'+skCount(skTxChildren(k,r).length,'grand sub category','grand sub categories')+'</td>';
  }else{
    mid='<td><div class="lp-c-plain">'+sbEsc(skTxName('sub',r.parent))+'</div></td>'
      +'<td><div class="lp-c-plain">'+sbEsc(m?m.name:'')+'</div></td>';
  }
  return '<tr class="'+pre+'-row'+(s.sel===r.id?' lp-row-selected':'')+'" id="'+pre+'-row-'+r.id+'" style="cursor:pointer" onclick="skTxOpen(\''+k+'\','+r.id+')">'
    +'<td class="lp-c-n">'+(i+1)+'</td>'
    +'<td><div class="lp-c-main ax-c-link ax-c-trunc" title="'+attrSafe(r.name)+'">'+sbEsc(r.name)+'</div><div class="lp-c-sub">'+skTxKey(k,r)+'</div></td>'
    +mid
    +'<td>'+skCount(skTxSkills(k,r).length,'skill','skills')+'</td>'
    +(k==='main'?'<td>'+axBadge(statusTone(r.premium||'Inactive'),r.premium||'Inactive')+'</td>':'')
    +'<td>'+axBadge(statusTone(r.status),r.status)+'</td>'
    +'<td onclick="event.stopPropagation()">'+rowLogCell(K.page,r.id)+'</td>'
    +'</tr>';
}
function skTxListHTML(k){
  const s=skTxState[k],K=SK_TX[k],pre=K.pre,live=skTxLive(k);
  const shown=skTxRows(k);
  if(s.sel&&!shown.some(function(r){return r.id===s.sel;}))s.sel=null;
  const head={main:['Type','Sub Categories'],sub:['Main Category','Grand Sub Categories'],grand:['Sub Category','Main Category']}[k];
  const cols=6+(k==='main'?2:1);
  const pgn=listPage(K.page,[s.typeF,s.mainF,s.subF,s.statusF,s.q].join('|'),shown.map(function(r,i){return skTxRowHTML(k,r,i);}),
    '<tr><td colspan="'+cols+'" style="padding:24px;text-align:center;color:var(--gray)">No '+K.many+' match this filter.</td></tr>');
  let filters='';
  if(k==='main')filters=apCS(pre+'-f-type',SK_CAT_TYPES,s.typeF,'All Types');
  else filters=apCS(pre+'-f-main',skTxLive('main').map(function(m){return m.name;}).sort(),s.mainF,'All Main Categories');
  if(k==='grand'){
    const m=skTxByName('main',s.mainF);
    filters+=apCS(pre+'-f-sub',skTxLive('sub').filter(function(x){return !m||x.parent===m.id;}).map(function(x){return x.name;}).filter(function(n,i,a){return a.indexOf(n)===i;}).sort(),s.subF,'All Sub Categories');
  }
  return '<div class="lp-page">'
    +dashboardBackHTML()
    +'<div class="exp-top ec-top sk-top" style="display:flex;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:4px">'
    +'<div class="lp-filter-bar" style="flex:1;min-width:0;padding:0">'
    +'<div class="lp-filter-bar-label">Select Filter</div>'
    +'<div class="lp-filter-bar-row">'
    +lpSearchField(pre+'-f-q',s.q,'Search '+K.many,'skTxApply(\''+k+'\')')
    +filters
    +clearFiltersBtn([s.typeF,s.mainF,s.subF,s.statusF,s.q],'skTxReset(\''+k+'\')')
    +'<button class="lp-pill-search" onclick="skTxApply(\''+k+'\')">Search</button>'
    +'</div></div>'
    +'<div class="listing-stats">'+['Active','Inactive'].map(function(st){
      return skStatTile(s.statusF===st,st,live.filter(function(r){return r.status===st;}).length,'skTxStat(\''+k+'\',\''+st+'\')');
    }).join('')+'</div></div>'
    +'<div class="lp-split-wrap ax-split-wrap" style="margin-top:14px" id="'+pre+'-split-wrap"><div class="lp-split-main"><div class="lp-table-card" style="border:none;border-radius:0;box-shadow:none">'
    +'<table class="lp-table ax-table ec-table sk-table"><thead><tr><th>S. No</th><th>'+K.noun+'</th><th>'+head[0]+'</th><th>'+head[1]+'</th><th>Skills</th>'
      +(k==='main'?'<th>Premium</th>':'')+'<th>Status</th><th>Action</th></tr></thead>'
    +'<tbody>'+pgn.rows+'</tbody></table>'
    +pgn.pager
    +'</div></div>'
    +skSplitHTML(pre,!!s.sel,s.sel?sbRender(function(){return skTxRender(k);},pre):'')
    +'</div></div>'
    +(s.modal?skTxModalHTML(k):'')
    +(s.imp?skImportHTML(k):'');
}
function buildSkillMainCategoriesHTML(){return skTxListHTML('main');}
function buildSkillSubCategoriesHTML(){return skTxListHTML('sub');}
function buildSkillGrandCategoriesHTML(){return skTxListHTML('grand');}

/* ══ ALL SKILLS ══════════════════════════════════════════════════════════ */
const SK_MOVES={'Pending':['Active','Inactive','Deleted'],'Active':['Inactive','Deleted'],'Inactive':['Active','Pending','Deleted'],'Deleted':[]};
function skMoveLabels(r){
  return r.status==='Pending'?{'Active':'Approve','Inactive':'Reject','Deleted':'Delete'}
    :{'Active':'Mark Active','Inactive':'Mark Inactive','Pending':'Send for Approval','Deleted':'Delete'};
}
const SK_TILES=['Active','Pending','Inactive'];
let skQ='',skMainF='',skPriF='',skSvcF='',skChanF='',skByF='',skStatusF='';
let skSel=null,skTab='basic-details',skEditing=false,skDraft=null,skOrig='',skModal=false,skNext=27,skNextKey=3391;

function skRec(id){return skillsData.find(function(x){return x.id===id;})||null;}
function skLiveSkills(){return skillsData.filter(function(x){return x.status!=='Deleted';});}
function skKey(r){return 'SKL-'+r.key;}
function skVendors(r){
  if(typeof vendorsData==='undefined')return [];
  const n=r.name.toLowerCase();
  return vnLive().filter(function(v){return (v.skills||[]).some(function(x){return String(x.name).toLowerCase()===n;});});
}
function skMoves(r){
  const used=skVendors(r).length>0;
  return (SK_MOVES[r.status]||[]).filter(function(m){return m!=='Deleted'||!used;});
}
function skRows(){
  return skLiveSkills().filter(function(r){
    if(skStatusF&&r.status!==skStatusF)return false;
    if(skMainF&&skTxName('main',r.m)!==skMainF)return false;
    if(skPriF&&skPri(r.pri)!==skPriF)return false;
    if(skSvcF&&r.svc.indexOf(skSvcF)<0)return false;
    if(skChanF&&r.channel!==skChanF)return false;
    if(skByF&&r.createdBy!==skByF)return false;
    if(skQ){
      const n=skQ.toLowerCase();
      const hay=[r.name,skKey(r),r.company,r.tech,skTxName('main',r.m),skTxName('sub',r.s),skTxName('grand',r.g)].join(' ').toLowerCase();
      if(hay.indexOf(n)<0)return false;
    }
    return true;
  });
}
function applySkFilters(){
  skMainF=getCSValue('sk-f-main');skPriF=getCSValue('sk-f-pri');skSvcF=getCSValue('sk-f-svc');
  skChanF=getCSValue('sk-f-chan');skByF=getCSValue('sk-f-by');skQ=lpSearchValue('sk-f-q');
  skSel=null;renderADTPage();
}
function resetSkFilters(){skQ='';skMainF='';skPriF='';skSvcF='';skChanF='';skByF='';skStatusF='';skSel=null;renderADTPage();}
function skToggleStat(v){skStatusF=skStatusF===v?'':v;skSel=null;renderADTPage();}

/* Panel */
function skDropEdit(){skEditing=false;skDraft=null;}
function openSkSidebar(id,tab){
  if(skSel!=null&&skSel!==id&&sbLeaveGuard('sk',function(){openSkSidebar(id,tab);}))return;
  if(skSel!==id)skDropEdit();
  skTab=tab||sbKeepTab(skSel,skTab);skSel=id;
  const sb=document.getElementById('sk-split-sb');if(sb)sb.classList.add('open');
  isbTab('sk',skRender);
  document.querySelectorAll('.sk-row').forEach(function(r){r.classList.toggle('lp-row-selected',r.id==='sk-row-'+id);});
}
function closeSkSidebar(){
  if(sbLeaveGuard('sk',closeSkSidebar))return;
  skDropEdit();skSel=null;
  const sb=document.getElementById('sk-split-sb');if(sb)sb.classList.remove('open');
  document.querySelectorAll('.sk-row').forEach(function(r){r.classList.remove('lp-row-selected');});
}
function navSkTab(t){
  if(skEditing&&!sbHasDraft('sk'))skDropEdit();
  skTab=t;isbTab('sk',skRender);
}
function skGoSkill(id){resetSkFilters();skSel=id;skTab='basic-details';navigatePage('skills');}
function skUsedRows(list,empty){
  return skUsedTable(['S. No','Skill','Key','Priority','Status'],list.map(function(x,i){
    return '<tr onclick="skGoSkill('+x.id+')"><td>'+(i+1)+'</td><td class="ev-used-name"><b>'+sbEsc(x.name)+'</b></td><td>'+skKey(x)+'</td>'
      +'<td>'+(skPri(x.pri)||'—')+'</td><td>'+axBadge(statusTone(x.status),x.status)+'</td></tr>';
  }),empty);
}
function skWorkflow(r){
  const done=wfDoneFromLogs(skSeedLogs(r,'Skill'),function(st){return {Pending:'Sent for Approval',Active:'Skill Active',Inactive:'Skill Inactive',Deleted:'Skill Deleted'}[st]||st;});
  const LEFT={'Pending':[{title:'Approve or Reject',owner:'Skills Admin'}],'Inactive':[{title:'Mark Active or Send for Approval',owner:'Skills Admin'}]};
  return wfPlan(done,LEFT[r.status]||[]);
}
function skSvcDots(r){
  return '<span class="sk-svc">'+SK_SERVICES.map(function(s){
    const on=r.svc.indexOf(s)>=0;
    return '<span class="sk-svc-i'+(on?' is-on':'')+'"><span class="sk-svc-dot"></span>'+s+'</span>';
  }).join('')+'</span>';
}
/* A tab whose service the skill does not offer: say so, and where to fix it. */
function skSvcOff(r,svc){
  return '<div class="sk-off"><b>'+svc+' is not on this skill\'s Service Profile.</b>'
    +'<span>Turn it on in Basic Details, then these details can be filled.</span>'
    +'<button type="button" class="btn-outline btn-sm" onclick="skEditFrom(\'basic\')">Edit Service Profile</button></div>';
}
function skEditFrom(what){skTab='basic-details';skStartEdit(what);}
function skSectionHead(title,edit){
  return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">'+title+'</span>'
    +(edit?'<button type="button" class="btn-outline btn-sm" onclick="'+edit+'">Edit</button>':'')+'</div>';
}
function skRender(){
  const r=skRec(skSel);if(!r)return '';
  const vend=skVendors(r);
  const tabs=[{id:'basic-details',label:'Basic Details'},{id:'education',label:'Education'},{id:'sub-contracting',label:'Sub Contracting'},
    {id:'vendors',label:'Vendors'},{id:'logs',label:'Logs'},{id:'history',label:'History'},{id:'workflow',label:'Workflow'}];
  const tabBar=axTabBar('sk',tabs,skTab,'navSkTab','closeSkSidebar');
  const hero=function(editing,edit){return sbHero({icon:SK_ICO.award,name:sbEsc(r.name),
    meta:[skKey(r),skTxName('main',r.m),skPri(r.pri)||null],
    status:axBadge(statusTone(r.status),r.status),editing:editing,onEdit:edit});};
  let body='';
  if(skTab==='basic-details'&&skEditing==='basic'){
    body=hero(true)+axInlineFormHTML(skFieldsHTML(),'skCancelEdit()','skSaveEdit()');
  }else if(skTab==='basic-details'){
    body=hero(false,'skStartEdit(\'basic\')')
      +'<div class="lp-sb-detail-grid">'
      +axField(AX_ICO.fTag,'Skill Name',sbEsc(r.name))
      +axField(AX_ICO.fHash,'Skill ID',String(r.key))
      +axField(EC_ICO.tag,'Main Category',r.m?'<a class="rb-link" onclick="skTxGo(\'main\','+r.m+')">'+sbEsc(skTxName('main',r.m))+'</a>':'')
      +axField(EC_ICO.tags,'Sub Category',r.s?'<a class="rb-link" onclick="skTxGo(\'sub\','+r.s+')">'+sbEsc(skTxName('sub',r.s))+'</a>':'')
      +axField(EC_ICO.tags,'Grand Sub Category',r.g?'<a class="rb-link" onclick="skTxGo(\'grand\','+r.g+')">'+sbEsc(skTxName('grand',r.g))+'</a>':'')
      +axField(SK_ICO.flag,'Priority',skPri(r.pri))
      +axField(SK_ICO.layers,'Skill Category',sbEsc(r.cat))
      +axField(SK_ICO.layers,'Skill Group',sbEsc(r.group))
      +axField(SK_ICO.globe,'Delivery Channel',sbEsc(r.channel))
      +axField(SK_ICO.award,'Technology',sbEsc(r.tech))
      +axField(SK_ICO.briefcase,'Vertical',sbEsc(r.vertical))
      +axField(SK_ICO.globe,'Market',sbEsc(r.market))
      +axField(SK_ICO.book,'Service Profile',skSvcDots(r))
      +axField(SK_ICO.briefcase,'Company Name',sbEsc(r.company))
      +axField(AX_ICO.fUser,'Created By',r.createdBy)
      +axField(AX_ICO.fCal,'Created On',String(r.createdAt).split(' | ')[0])
      +axField(AX_ICO.fCal,'Last Update',String(r.updatedAt).replace(' | ',', '))
      +axField(EC_ICO.note,'Description',sbEsc(r.desc),true)
      +axField(EC_ICO.note,'Other Detail',sbEsc(r.other),true)
      +'</div>';
  }else if(skTab==='education'){
    const on=r.svc.indexOf('Education')>=0,e=r.edu;
    if(skEditing==='edu')body=skSectionHead('Education')+axInlineFormHTML(skEduFieldsHTML(),'skCancelEdit()','skSaveEdit()');
    else body=skSectionHead('Education',on?'skStartEdit(\'edu\')':'')+(on?'<div class="lp-sb-detail-grid">'
      +axField(AX_ICO.fCal,'Rate',sbEsc(e.rate))
      +axField(AX_ICO.fHash,'Required Hours',sbEsc(e.req))
      +axField(AX_ICO.fHash,'Min Hours',sbEsc(e.min))
      +axField(AX_ICO.fHash,'Fees',e.fees?sbEsc(e.cur+' '+Number(e.fees).toLocaleString('en-IN')):'')
      +axField(EC_ICO.note,'Description',sbEsc(e.desc),true)
      +axField(EC_ICO.note,'Other Detail',sbEsc(e.other),true)
      +'</div>':skSvcOff(r,'Education'));
  }else if(skTab==='sub-contracting'){
    const on=r.svc.indexOf('Sub Contracting')>=0,c=r.sc;
    const link=function(u){return u?'<a class="rb-link" href="'+attrSafe(/^https?:\/\//.test(u)?u:'https://'+u)+'" target="_blank" rel="noopener">'+sbEsc(u)+'</a>':'';};
    if(skEditing==='sc')body=skSectionHead('Sub Contracting')+axInlineFormHTML(skScFieldsHTML(),'skCancelEdit()','skSaveEdit()');
    else body=skSectionHead('Sub Contracting',on?'skStartEdit(\'sc\')':'')+(on?'<div class="lp-sb-detail-grid">'
      +axField(SK_ICO.briefcase,'Company Name',sbEsc(c.company))
      +axField(SK_ICO.globe,'Company Website',link(c.web))
      +axField(AX_ICO.fHash,'WhatsApp Code',sbEsc(c.waCode))
      +axField(AX_ICO.fUser,'WhatsApp Group',sbEsc(c.waGroup))
      +axField(SK_ICO.globe,'WhatsApp Group Link',link(c.waLink))
      +axField(SK_ICO.layers,'WhatsApp Category',sbEsc(c.waCat))
      +'</div>':skSvcOff(r,'Sub Contracting'));
  }else if(skTab==='vendors'){
    body='<div class="lp-sb-view-header"><span class="lp-sb-section-title">Vendors With This Skill</span>'
      +(vend.length?'<button type="button" class="btn-outline btn-sm" onclick="skExportVendors('+r.id+')">'+VN_ICO.dl+' Export CSV</button>':'<span class="ax-count">0</span>')+'</div>'
      +skUsedTable(['S. No','Vendor','Key','Experience','Status'],vend.map(function(v,i){
        const s=(v.skills||[]).find(function(x){return String(x.name).toLowerCase()===r.name.toLowerCase();})||{};
        return '<tr onclick="skGoVendor('+v.id+')"><td>'+(i+1)+'</td><td class="ev-used-name"><b>'+sbEsc(vnName(v))+'</b></td><td>'+vnKey(v)+'</td>'
          +'<td>'+(s.y?s.y+' yr'+(s.y==='1'?'':'s')+(s.m&&s.m!=='0'?' '+s.m+' mo':''):'—')+'</td><td>'+axBadge(statusTone(v.status),v.status)+'</td></tr>';
      }),'No vendor has this skill on their profile yet.');
  }else if(skTab==='logs'){
    const used=vend.length;
    body=lpLogsView(skSeedLogs(r,'Skill'),skLogFormHTML('sk',r,skMoves(r),
      (r.status==='Pending'?'Approve this skill to make it available, or reject it, and say why.':'Change this skill\'s status and say why.')
        +(used?' Delete is available once no vendor holds it - '+skPlural(used,'vendor','vendors')+' still '+(used===1?'does':'do')+'.':''),
      'skSaveLog('+r.id+')','navSkTab'),{labels:skMoveLabels(r)});
  }else if(skTab==='history'){
    body=sbHistoryHTML(r);
  }else{
    body=wfTimelineHTML(skWorkflow(r));
  }
  return tabBar+'<div class="lp-isb-body">'+body+'</div>';
}
function skGoVendor(id){
  if(typeof openVnSidebar!=='function')return;
  navigatePage('vendors');
  setTimeout(function(){openVnSidebar(id);},0);
}
function skExportVendors(id){
  const r=skRec(id);if(!r)return;
  const list=skVendors(r);
  const rows=[['Vendor Key','Name','Email','Mobile','Category','Position','Experience (Years)','Status']].concat(list.map(function(v){
    const s=(v.skills||[]).find(function(x){return String(x.name).toLowerCase()===r.name.toLowerCase();})||{};
    return [vnKey(v),vnName(v),v.email||'',v.mobile||'',v.cat||'',v.position||'',s.y||'',v.status];
  }));
  vnDownload(r.name.replace(/[^\w]+/g,'-').toLowerCase()+'-vendors.csv',rows.map(function(x){return x.map(vnCsvCell).join(',');}).join('\r\n'));
  showToast('Vendors exported','success',skPlural(list.length,'vendor','vendors')+' with '+r.name+'.');
}
function skSaveLog(id){
  const r=skRec(id);if(!r)return;
  skSeedLogs(r,'Skill');
  if(!lpCommitLog(r,'sk-log-status-sel','sk-log-comment-inp',r.logs))return;
  r.updatedAt=axStamp();
  if(r.status==='Deleted'){
    skDropEdit();skSel=null;renderADTPage();
    showToast('Skill deleted','success',skKey(r)+' · '+r.name+' is no longer available.');return;
  }
  renderADTPage();
  showToast('Log added','success',skKey(r)+' is now '+r.status+'.');
}

/* The form: + Add and the panel's Edit share it. `what` is which part is
   being edited - 'basic' (the Add Skill fields), 'edu' or 'sc'. */
function skBlank(){
  return {name:'',main:skMainF||'',sub:'',grand:'',pri:'',cat:'',group:'',channel:'',svc:[],tech:'',vertical:'',market:'',other:'',desc:'',status:'Pending',
    edu:skEdu(),sc:skSc()};
}
function skDraftOf(r){
  return {name:r.name,main:skTxName('main',r.m),sub:skTxName('sub',r.s),grand:skTxName('grand',r.g),pri:r.pri,cat:r.cat,group:r.group,channel:r.channel,
    svc:r.svc.slice(),tech:r.tech,vertical:r.vertical,market:r.market,other:r.other,desc:r.desc,status:r.status,
    edu:Object.assign({},r.edu),sc:Object.assign({},r.sc)};
}
function skStartEdit(what){
  const r=skRec(skSel);if(!r)return;
  skEditing=what;skDraft=skDraftOf(r);skOrig=JSON.stringify(skDraft);
  renderADTPage();
}
function skCancelEdit(){skDropEdit();renderADTPage();}
function skSync(){
  const d=skDraft;if(!d)return;
  [['name','sk-e-name'],['tech','sk-e-tech'],['other','sk-e-other'],['desc','sk-e-desc']].forEach(function(p){const v=skVal(p[1]);if(v!=null)d[p[0]]=v;});
  [['main','sk-e-main'],['sub','sk-e-sub'],['grand','sk-e-grand'],['pri','sk-e-pri'],['cat','sk-e-cat'],['group','sk-e-group'],
    ['channel','sk-e-channel'],['vertical','sk-e-vertical'],['market','sk-e-market']].forEach(function(p){
    if(document.getElementById('csw-'+p[1]))d[p[0]]=getCSValue(p[1]);
  });
  if(document.getElementById('sk-e-svc-0'))d.svc=SK_SERVICES.filter(function(s,i){return document.getElementById('sk-e-svc-'+i).checked;});
  [['req','sk-u-req'],['min','sk-u-min'],['fees','sk-u-fees'],['desc','sk-u-desc'],['other','sk-u-other']].forEach(function(p){const v=skVal(p[1]);if(v!=null)d.edu[p[0]]=v;});
  [['rate','sk-u-rate'],['cur','sk-u-cur']].forEach(function(p){if(document.getElementById('csw-'+p[1]))d.edu[p[0]]=getCSValue(p[1]);});
  [['company','sk-c-company'],['web','sk-c-web'],['waCode','sk-c-waCode'],['waGroup','sk-c-waGroup'],['waLink','sk-c-waLink'],['waCat','sk-c-waCat']].forEach(function(p){
    const v=skVal(p[1]);if(v!=null)d.sc[p[0]]=v;
  });
}
/* Main → Sub → Grand: a parent picked clears a child that no longer fits. */
function skFormHook(v,id){
  const d=skDraft;if(!d)return;skSync();
  const m=skTxByName('main',d.main);
  const s=m?skTxByName('sub',d.sub,m.id):null;
  if(!s){d.sub='';d.grand='';}
  else if(!skTxByName('grand',d.grand,s.id))d.grand='';
  renderADTPage();
}
function skFieldsHTML(){
  const d=skDraft;
  const m=skTxByName('main',d.main),s=m?skTxByName('sub',d.sub,m.id):null;
  const dim=function(on,html){return on?html:'<div class="exp-dim">'+html+'</div>';};
  return skField('Skill Name',skInput('sk-e-name',d.name,'Enter Skill Name'),true)
    +skField('Main Category',axCS('sk-e-main',skTxOpts('main',null,d.main),d.main,'Select Main Category','skFormHook'),true)
    +skField('Sub Category',dim(!!m,axCS('sk-e-sub',m?skTxOpts('sub',m.id,d.sub):[],d.sub,m?'Select Sub Category':'Pick a main category first','skFormHook')),false)
    +skField('Grand Sub Category',dim(!!s,axCS('sk-e-grand',s?skTxOpts('grand',s.id,d.grand):[],d.grand,s?'Select Grand Sub Category':'Pick a sub category first')),false)
    +skField('Skill Group',axCS('sk-e-group',SK_GROUPS,d.group,'Select Skill Group'),true)
    +skField('Delivery Channel',axCS('sk-e-channel',SK_CHANNELS,d.channel,'Select Delivery Channel'),true)
    +skField('Service Profile','<div class="vn-checks">'+SK_SERVICES.map(function(x,i){
        return '<label class="hdoc-check"><input type="checkbox" id="sk-e-svc-'+i+'"'+(d.svc.indexOf(x)>=0?' checked':'')+'><span>'+x+'</span></label>';
      }).join('')+'</div>',true)
    +skField('Priority',axCS('sk-e-pri',SK_PRIORITIES,d.pri,'Select Priority'),false)
    +skField('Skill Category',axCS('sk-e-cat',SK_SKILL_CATS,d.cat,'Select Skill Category'),false)
    +skField('Technology',skInput('sk-e-tech',d.tech,'Enter Technology'),false)
    +skField('Vertical',axCS('sk-e-vertical',SK_VERTICALS,d.vertical,'Select Vertical'),false)
    +skField('Market',axCS('sk-e-market',SK_MARKETS,d.market,'Select Market'),false)
    +skField('Description',skArea('sk-e-desc',d.desc,'Write Skill Description'),true,true)
    +skField('Other Detail',skArea('sk-e-other',d.other,'Enter Other Detail'),false,true);
}
function skEduFieldsHTML(){
  const e=skDraft.edu;
  return skField('Rate',apCS('sk-u-rate',SK_RATES,e.rate,'Select Rate'),true)
    +skField('Fees','<div class="pay-group">'+apCS('sk-u-cur',SK_CURRENCIES,e.cur,'Currency')+skInput('sk-u-fees',e.fees,'e.g. 1000','number')+'</div>',true)
    +skField('Required Hours',skInput('sk-u-req',e.req,'e.g. 40','number'),false)
    +skField('Min Hours',skInput('sk-u-min',e.min,'e.g. 20','number'),false)
    +skField('Description',skArea('sk-u-desc',e.desc,'What the course covers'),false,true)
    +skField('Other Detail',skArea('sk-u-other',e.other,'Anything else'),false,true);
}
function skScFieldsHTML(){
  const c=skDraft.sc;
  return skField('Company Name',skInput('sk-c-company',c.company,'Enter Company Name'),true)
    +skField('Company Website',skInput('sk-c-web',c.web,'https://'),false)
    +skField('WhatsApp Code',skInput('sk-c-waCode',c.waCode,'e.g. +91'),false)
    +skField('WhatsApp Group',skInput('sk-c-waGroup',c.waGroup,'Group name'),false)
    +skField('WhatsApp Group Link',skInput('sk-c-waLink',c.waLink,'https://chat.whatsapp.com/...'),false)
    +skField('WhatsApp Category',skInput('sk-c-waCat',c.waCat,'e.g. Delivery'),false);
}
function skCheck(d,selfId){
  /* Description is asked for on Add; older skills without one can still be edited. */
  const need=[['name','Skill Name'],['main','Main Category'],['group','Skill Group'],['channel','Delivery Channel']].concat(selfId==null?[['desc','Description']]:[]);
  for(let i=0;i<need.length;i++)if(!String(d[need[i][0]]||'').trim()){showToast(need[i][1]+' is required','error');return false;}
  if(!d.svc.length){showToast('Service Profile is required','error','Tick Sub Contracting, Education or both.');return false;}
  if(/['"]/.test(d.name)){showToast('Quotes are not allowed in a name','error');return false;}
  const m=skTxByName('main',d.main);
  const twin=skLiveSkills().find(function(x){return x.id!==selfId&&x.m===(m&&m.id)&&x.name.toLowerCase()===d.name.toLowerCase();});
  if(twin){showToast('This skill already exists','error',skKey(twin)+' · '+twin.name+' under '+d.main);return false;}
  return true;
}
function skIds(d){
  const m=skTxByName('main',d.main),s=m&&d.sub?skTxByName('sub',d.sub,m.id):null,g=s&&d.grand?skTxByName('grand',d.grand,s.id):null;
  return {m:m?m.id:null,s:s?s.id:null,g:g?g.id:null};
}
function skSaveEdit(){
  const r=skRec(skSel);if(!r||!skDraft)return;
  skSync();
  const d=skDraft;
  if(skEditing==='basic'){
    if(!skCheck(d,r.id))return;
    Object.assign(r,skIds(d),{name:d.name,pri:d.pri,cat:d.cat,group:d.group,channel:d.channel,svc:d.svc,tech:d.tech,vertical:d.vertical,market:d.market,other:d.other,desc:d.desc});
  }else if(skEditing==='edu'){
    if(!d.edu.rate){showToast('Rate is required','error');return;}
    if(!d.edu.fees||!(Number(d.edu.fees)>=0)){showToast('Fees is required','error');return;}
    if(d.edu.req&&d.edu.min&&Number(d.edu.min)>Number(d.edu.req)){showToast('Min Hours is more than Required Hours','error');return;}
    r.edu=d.edu;
  }else{
    if(!d.sc.company){showToast('Company Name is required','error');return;}
    r.sc=d.sc;r.company=d.sc.company;
  }
  r.updatedAt=axStamp();
  const what=skEditing;
  skDropEdit();renderADTPage();
  showToast({basic:'Skill updated',edu:'Education details saved',sc:'Sub Contracting details saved'}[what],'success',skKey(r)+' · '+r.name+'.');
}
function startAddSk(){
  if(page!=='skills')navigatePage('skills');
  skDropEdit();skDraft=skBlank();skModal=true;renderADTPage();
}
function skCancelAdd(){skModal=false;skDraft=null;renderADTPage();}
function skModalHTML(){
  return '<div class="ct-modal-overlay">'
    +'<div class="ct-modal ct-modal--form ax-modal" onclick="event.stopPropagation()">'
    +'<div class="ct-modal-hdr"><span class="ct-modal-title">Add Skill</span>'
      +'<button class="ct-modal-close" onclick="skCancelAdd()">'+AX_ICO.x+'</button></div>'
    +'<p class="ct-modal-sub">A new skill is Pending until it is approved from its Logs. Education and Sub Contracting details are filled on the skill\'s panel. Fields marked <span class="req">*</span> are required.</p>'
    +'<div class="ep-form-grid" id="sk-m-grid">'+skFieldsHTML()+'</div>'
    +'<div class="ct-modal-foot"><div class="ct-modal-btns">'
      +'<button class="ep-cancel-btn" onclick="skCancelAdd()">Cancel</button>'
      +'<button class="ep-save-btn" onclick="skSubmitAdd()">Add Skill</button>'
    +'</div></div></div></div>';
}
function skSubmitAdd(){
  skSync();
  const d=skDraft;
  if(!skCheck(d,null))return;
  const st=stampNow(),at=axStamp();
  const r=skS(skNext++,skNextKey++,d.name,null,null,null,d.pri,'Pending',CURRENT_USER,at,
    Object.assign(skIds(d),{cat:d.cat,group:d.group,channel:d.channel,svc:d.svc,tech:d.tech,vertical:d.vertical,market:d.market,other:d.other,desc:d.desc}));
  r.logs=[{date:st.date,time:st.time,user:CURRENT_USER,status:'Pending',action:'Skill created, waiting for approval.'}];
  skillsData.unshift(r);
  lpLanded('skills',r.id);
  skModal=false;skDraft=null;
  renderADTPage();
  showToast('Skill added','success',skKey(r)+' · '+r.name+' is Pending approval.');
}

/* Listing */
function skRowHTML(r,i){
  const vend=skVendors(r).length;
  return '<tr class="sk-row'+(skSel===r.id?' lp-row-selected':'')+'" id="sk-row-'+r.id+'" style="cursor:pointer" onclick="openSkSidebar('+r.id+')">'
    +'<td class="lp-c-n">'+(i+1)+'</td>'
    +'<td><div class="lp-c-main ax-c-link ax-c-trunc" title="'+attrSafe(r.name)+'">'+sbEsc(r.name)+'</div><div class="lp-c-sub">'+skKey(r)+'</div></td>'
    +'<td><div class="lp-c-plain">'+sbEsc(skTxName('main',r.m))+'</div><div class="lp-c-sub">'+sbEsc(skTxName('sub',r.s)||'—')+'</div></td>'
    +'<td><div class="lp-c-plain'+(r.g?'':' is-none')+'">'+sbEsc(skTxName('grand',r.g)||'—')+'</div></td>'
    +'<td><div class="lp-c-plain'+(r.pri?'':' is-none')+'">'+(skPri(r.pri)||'—')+'</div></td>'
    +'<td><div class="lp-c-plain'+(r.company?'':' is-none')+'">'+sbEsc(r.company||'—')+'</div></td>'
    +'<td>'+skSvcDots(r)+'</td>'
    +'<td>'+(vend?'<a class="rb-link" onclick="event.stopPropagation();openSkSidebar('+r.id+',\'vendors\')">'+skPlural(vend,'vendor','vendors')+'</a>':'<div class="lp-c-plain is-none">None</div>')+'</td>'
    +'<td>'+axBadge(statusTone(r.status),r.status)+'</td>'
    +'<td onclick="event.stopPropagation()">'+rowLogCell('skills',r.id)+'</td>'
    +'</tr>';
}
function buildSkillsHTML(){
  const live=skLiveSkills(),shown=skRows();
  if(skSel&&!shown.some(function(r){return r.id===skSel;}))skSel=null;
  const pgn=listPage('skills',[skQ,skMainF,skPriF,skSvcF,skChanF,skByF,skStatusF].join('|'),shown.map(skRowHTML),
    '<tr><td colspan="10" style="padding:24px;text-align:center;color:var(--gray)">No skills match this filter.</td></tr>');
  const by=live.map(function(r){return r.createdBy;}).filter(function(n,i,a){return a.indexOf(n)===i;}).sort();
  return '<div class="lp-page">'
    +dashboardBackHTML()
    +'<div class="exp-top ec-top sk-top" style="display:flex;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:4px">'
    +'<div class="lp-filter-bar" style="flex:1;min-width:0;padding:0">'
    +'<div class="lp-filter-bar-label">Select Filter</div>'
    +'<div class="lp-filter-bar-row">'
    +lpSearchField('sk-f-q',skQ,'Search skill, key, company','applySkFilters()')
    +apCS('sk-f-main',skTxLive('main').map(function(m){return m.name;}).sort(),skMainF,'All Main Categories')
    +apCS('sk-f-pri',SK_PRIORITIES.map(skPri),skPriF,'All Priorities')
    +apCS('sk-f-svc',SK_SERVICES,skSvcF,'Any Service Profile')
    +apCS('sk-f-chan',SK_CHANNELS,skChanF,'All Channels')
    +apCS('sk-f-by',by,skByF,'Created By')
    +clearFiltersBtn([skQ,skMainF,skPriF,skSvcF,skChanF,skByF,skStatusF],'resetSkFilters()')
    +'<button class="lp-pill-search" onclick="applySkFilters()">Search</button>'
    +'</div></div>'
    +'<div class="listing-stats">'+SK_TILES.map(function(st){
      return skStatTile(skStatusF===st,st,live.filter(function(r){return r.status===st;}).length,'skToggleStat(\''+st+'\')');
    }).join('')+'</div></div>'
    +'<div class="lp-split-wrap ax-split-wrap" style="margin-top:14px" id="sk-split-wrap"><div class="lp-split-main"><div class="lp-table-card" style="border:none;border-radius:0;box-shadow:none">'
    +'<table class="lp-table ax-table ec-table sk-table"><thead><tr><th>S. No</th><th>Skill</th><th>Category</th><th>Grand Sub Category</th><th>Priority</th>'
      +'<th>Company</th><th>Service Profile</th><th>Vendors</th><th>Status</th><th>Action</th></tr></thead>'
    +'<tbody>'+pgn.rows+'</tbody></table>'
    +pgn.pager
    +'</div></div>'
    +skSplitHTML('sk',!!skSel,skSel?sbRender(skRender,'sk'):'')
    +'</div></div>'
    +(skModal?skModalHTML():'');
}

/* ══ SKILL SETS (old Admin Skill / Subskill) ═════════════════════════════
   A main skill (the old "course") holds sets of up to six skills. A set is
   proposed Unapproved and approved one by one; the counts on the listing are
   read from the sets, never typed. */
const SS_MOVES={'Active':['Inactive','Deleted'],'Inactive':['Active','Deleted'],'Deleted':[]};
const SS_LABELS={'Active':'Mark Active','Inactive':'Mark Inactive','Deleted':'Delete'};
let ssQ='',ssPriF='',ssSetF='',ssStatusF='',ssReviewF=false;
let ssSel=null,ssTab='sets',ssEditing=false,ssDraft=null,ssOrig='',ssModal=false,ssNext=16,ssAddOpen=false;

function ssRec(id){return skCoursesData.find(function(x){return x.id===id;})||null;}
function ssLive(){return skCoursesData.filter(function(x){return x.status!=='Deleted';});}
function ssKey(r){return 'CRS-'+r.courseId;}
function ssApproved(r){return r.sets.filter(function(s){return s.ok;}).length;}
function ssPending(r){return r.sets.length-ssApproved(r);}
/* Where a main skill's sets stand, in one word - the Sets filter and column. */
const SS_SET_STATES=['To Approve','All Approved','No Sets'];
function ssSetState(r){return !r.sets.length?'No Sets':ssPending(r)?'To Approve':'All Approved';}
/* Every skill its sets cover, once each, approved sets first. */
function ssSkillsOf(r){
  const out=[];
  r.sets.slice().sort(function(a,b){return (b.ok?1:0)-(a.ok?1:0);}).forEach(function(st){
    st.skills.forEach(function(n){if(out.indexOf(n)<0)out.push(n);});
  });
  return out;
}
function ssRows(){
  return ssLive().filter(function(r){
    if(ssStatusF&&r.status!==ssStatusF)return false;
    if(ssReviewF&&!ssPending(r))return false;
    if(ssSetF&&ssSetState(r)!==ssSetF)return false;
    if(ssPriF&&skPri(r.pri)!==ssPriF)return false;
    if(ssQ){
      const n=ssQ.toLowerCase();
      const hay=[r.name,String(r.courseId),ssKey(r)].concat(r.sets.map(function(s){return s.skills.join(' ');})).join(' ').toLowerCase();
      if(hay.indexOf(n)<0)return false;
    }
    return true;
  });
}
function applySsFilters(){ssPriF=getCSValue('ss-f-pri');ssSetF=getCSValue('ss-f-set');ssQ=lpSearchValue('ss-f-q');ssSel=null;renderADTPage();}
function resetSsFilters(){ssQ='';ssPriF='';ssSetF='';ssStatusF='';ssReviewF=false;ssSel=null;renderADTPage();}
function ssToggleStat(v){
  if(v==='review'){ssReviewF=!ssReviewF;}else{ssStatusF=ssStatusF===v?'':v;}
  ssSel=null;renderADTPage();
}
function ssDropEdit(){ssEditing=false;ssDraft=null;ssAddOpen=false;}
function openSsSidebar(id,tab){
  if(ssSel!=null&&ssSel!==id&&sbLeaveGuard('ss',function(){openSsSidebar(id,tab);}))return;
  if(ssSel!==id)ssDropEdit();
  ssTab=tab||sbKeepTab(ssSel,ssTab,'sets');ssSel=id;
  const sb=document.getElementById('ss-split-sb');if(sb)sb.classList.add('open');
  isbTab('ss',ssRender);
  document.querySelectorAll('.ss-row').forEach(function(r){r.classList.toggle('lp-row-selected',r.id==='ss-row-'+id);});
}
function closeSsSidebar(){
  if(sbLeaveGuard('ss',closeSsSidebar))return;
  ssDropEdit();ssSel=null;
  const sb=document.getElementById('ss-split-sb');if(sb)sb.classList.remove('open');
  document.querySelectorAll('.ss-row').forEach(function(r){r.classList.remove('lp-row-selected');});
}
function navSsTab(t){
  if((ssEditing||ssAddOpen)&&!sbHasDraft('ss'))ssDropEdit();
  ssTab=t;isbTab('ss',ssRender);
}
function ssLog(r,msg){
  skSeedLogs(r,'Main skill');
  const s=stampNow();
  r.logs.unshift({date:s.date,time:s.time,user:CURRENT_USER,status:r.status,action:msg});
}
function ssSetName(r,st){return 'Set '+(r.sets.indexOf(st)+1);}
function ssSetToggle(id,setId){
  const r=ssRec(id),st=r&&r.sets.find(function(x){return x.id===setId;});if(!st)return;
  st.ok=!st.ok;st.by=CURRENT_USER;st.at=axStamp();
  ssLog(r,ssSetName(r,st)+' '+(st.ok?'approved':'moved back to Unapproved')+': '+st.skills.join(', ')+'.');
  renderADTPage();
  showToast(ssSetName(r,st)+(st.ok?' approved':' unapproved'),'success',r.name+' · '+ssApproved(r)+' of '+r.sets.length+' approved.');
}
function ssSetRemove(id,setId){
  const r=ssRec(id),st=r&&r.sets.find(function(x){return x.id===setId;});if(!st)return;
  if(st.ok){showToast('Unapprove the set first','error','An approved set is in use; move it back to Unapproved before removing it.');return;}
  const name=ssSetName(r,st);
  r.sets=r.sets.filter(function(x){return x!==st;});
  ssLog(r,name+' removed: '+st.skills.join(', ')+'.');
  renderADTPage();
  showToast(name+' removed','success',r.name+' now has '+skPlural(r.sets.length,'set','sets')+'.');
}
function ssSetAddOpen(){ssAddOpen=true;ssDraft={skills:[]};ssOrig=JSON.stringify(ssDraft);isbTab('ss',ssRender);}
function ssSetAddCancel(){ssAddOpen=false;ssDraft=null;isbTab('ss',ssRender);}
function ssSetAddSave(){
  const r=ssRec(ssSel);if(!r)return;
  const picked=getMSValue('ss-set-skills');
  if(!picked.length){showToast('Pick at least one skill','error');return;}
  if(picked.length>SK_SET_MAX){showToast('A set holds up to '+SK_SET_MAX+' skills','error','You picked '+picked.length+'.');return;}
  const sig=picked.slice().sort().join('|').toLowerCase();
  const twin=r.sets.find(function(s){return s.skills.slice().sort().join('|').toLowerCase()===sig;});
  if(twin){showToast('This set already exists','error',ssSetName(r,twin)+' has the same skills.');return;}
  const id=r.sets.reduce(function(m,s){return Math.max(m,s.id);},0)+1;
  const st=skSet(id,picked,false,CURRENT_USER,axStamp());
  r.sets.push(st);
  ssLog(r,ssSetName(r,st)+' added, Unapproved: '+picked.join(', ')+'.');
  ssAddOpen=false;ssDraft=null;
  renderADTPage();
  showToast(ssSetName(r,st)+' added','success','Approve it from the Sets tab when it is ready.');
}
function ssSetsHTML(r){
  const add=ssAddOpen
    ?'<div class="ss-add">'
      +'<div class="ep-form-label">Skills in this set <span class="req">*</span> <span class="ax-sub">up to '+SK_SET_MAX+'</span></div>'
      +apMS('ss-set-skills',skSetPool(),ssDraft?ssDraft.skills:[],'Pick skills')
      +'<div class="lp-sb-form-actions"><button class="ep-cancel-btn" onclick="ssSetAddCancel()">Cancel</button>'
      +'<button class="ep-save-btn" onclick="ssSetAddSave()">Add Set</button></div></div>'
    :'';
  const rows=r.sets.map(function(st,i){
    return '<tr><td>'+(i+1)+'</td>'
      +'<td><div class="ss-chips">'+st.skills.map(function(n){return '<span class="ss-chip">'+sbEsc(n)+'</span>';}).join('')+'</div></td>'
      +'<td>'+axBadge(st.ok?'ok':'wait',st.ok?'Approved':'Awaiting Approval')+'</td>'
      +'<td><div class="ss-acts">'
        +'<button type="button" class="btn-outline btn-sm" onclick="ssSetToggle('+r.id+','+st.id+')" title="'+(st.ok?'Move back to Unapproved':'Approve this set')+'">'+(st.ok?SK_ICO.undo+' Unapprove':SK_ICO.check+' Approve')+'</button>'
        +(st.ok?'':'<button type="button" class="att-row-btn is-danger" onclick="ssSetRemove('+r.id+','+st.id+')" title="Remove this set">'+AX_ICO.trash+'</button>')
      +'</div></td></tr>';
  });
  return '<div class="lp-sb-view-header"><span class="lp-sb-section-title">Skill Sets</span>'
      +'<span class="ss-sum">'+(r.sets.length?ssApproved(r)+' of '+r.sets.length+' approved':'')+'</span>'
      +(ssAddOpen?'':'<button type="button" class="btn-outline btn-sm" onclick="ssSetAddOpen()">+ Add Set</button>')+'</div>'
    +add
    +(rows.length?'<div class="sb-hist-wrap"><table class="ax-hist ss-table"><thead><tr><th>S. No</th><th>Skills</th><th>Status</th><th>Action</th></tr></thead><tbody>'+rows.join('')+'</tbody></table></div>'
      :'<div class="lp-wf-empty">No set yet. + Add Set puts up to '+SK_SET_MAX+' skills together.</div>');
}
function ssRender(){
  const r=ssRec(ssSel);if(!r)return '';
  const tabs=[{id:'sets',label:'Sets'},{id:'basic-details',label:'Basic Details'},{id:'logs',label:'Logs'},{id:'history',label:'History'},{id:'workflow',label:'Workflow'}];
  const tabBar=axTabBar('ss',tabs,ssTab,'navSsTab','closeSsSidebar');
  const hero=function(editing,edit){return sbHero({icon:SK_ICO.layers,name:sbEsc(r.name),
    meta:['Course ID '+r.courseId,skPri(r.pri)||null,skPlural(r.sets.length,'set','sets')],
    status:axBadge(statusTone(r.status),r.status),editing:editing,onEdit:edit});};
  let body='';
  if(ssTab==='sets'){
    body=ssSetsHTML(r);
  }else if(ssTab==='basic-details'&&ssEditing){
    body=hero(true)+axInlineFormHTML(ssFieldsHTML(),'ssCancelEdit()','ssSaveEdit()');
  }else if(ssTab==='basic-details'){
    body=hero(false,'ssStartEdit()')+'<div class="lp-sb-detail-grid">'
      +axField(AX_ICO.fTag,'Main Skill',sbEsc(r.name))
      +axField(AX_ICO.fHash,'Course ID',String(r.courseId))
      +axField(SK_ICO.flag,'Priority',skPri(r.pri))
      +axField(SK_ICO.layers,'Sets',skPlural(r.sets.length,'set','sets')+(r.sets.length?' <span class="ax-sub">'+(ssPending(r)?ssPending(r)+' to approve':'all approved')+' · <a class="rb-link" onclick="navSsTab(\'sets\')">See the sets</a></span>':''))
      +axField(SK_ICO.check,'Skills Covered',ssSkillsOf(r).length?sbEsc(ssSkillsOf(r).join(', ')):'—',true)
      +axField(AX_ICO.fUser,'Created By',r.createdBy)
      +axField(AX_ICO.fCal,'Created On',String(r.createdAt).split(' | ')[0])
      +axField(EC_ICO.note,'Description',sbEsc(r.desc),true)
      +'</div>';
  }else if(ssTab==='logs'){
    body=lpLogsView(skSeedLogs(r,'Main skill'),skLogFormHTML('ss',r,SS_MOVES[r.status]||[],
      'Mark this main skill active or inactive, or delete it, and say why. Set changes are logged here on their own.','ssSaveLog('+r.id+')','navSsTab'),{labels:SS_LABELS});
  }else if(ssTab==='history'){
    body=sbHistoryHTML(r);
  }else{
    const done=wfDoneFromLogs(skSeedLogs(r,'Main skill'),function(st){return 'Main Skill '+st;});
    body=wfTimelineHTML(wfPlan(done,ssPending(r)&&r.status==='Active'?[{title:'Review '+skPlural(ssPending(r),'unapproved set','unapproved sets'),owner:'Skills Admin'}]:[]));
  }
  return tabBar+'<div class="lp-isb-body">'+body+'</div>';
}
function ssSaveLog(id){
  const r=ssRec(id);if(!r)return;
  skSeedLogs(r,'Main skill');
  if(!lpCommitLog(r,'ss-log-status-sel','ss-log-comment-inp',r.logs))return;
  if(r.status==='Deleted'){ssDropEdit();ssSel=null;renderADTPage();showToast('Main skill deleted','success',ssKey(r)+' · '+r.name+'.');return;}
  renderADTPage();
  showToast('Log added','success',ssKey(r)+' is now '+r.status+'.');
}
function ssStartEdit(){
  const r=ssRec(ssSel);if(!r)return;
  ssEditing=true;ssDraft={name:r.name,courseId:String(r.courseId),pri:r.pri,desc:r.desc};ssOrig=JSON.stringify(ssDraft);
  renderADTPage();
}
function ssCancelEdit(){ssDropEdit();renderADTPage();}
function ssSync(){
  const d=ssDraft;if(!d)return;
  [['name','ss-e-name'],['courseId','ss-e-cid'],['desc','ss-e-desc']].forEach(function(p){const v=skVal(p[1]);if(v!=null)d[p[0]]=v;});
  [['pri','ss-e-pri'],['status','ss-e-status']].forEach(function(p){if(document.getElementById('csw-'+p[1]))d[p[0]]=getCSValue(p[1]);});
}
function ssFieldsHTML(){
  const d=ssDraft;
  return skField('Main Skill',skInput('ss-e-name',d.name,'e.g. Software Engineer'),true)
    +skField('Course ID',skInput('ss-e-cid',d.courseId,'e.g. 2608','number'),true)
    +skField('Priority',axCS('ss-e-pri',SK_PRIORITIES,d.pri,'Select Priority'),false)
    +(ssModal?skField('Status',apCS('ss-e-status',['Active','Inactive'],d.status,'Select Status'),true):'')
    +skField('Description',skArea('ss-e-desc',d.desc,'What this main skill is for'),false,true);
}
function ssCheck(d,selfId){
  if(!d.name){showToast('Main Skill is required','error');return false;}
  if(!/^\d{1,6}$/.test(d.courseId||'')){showToast('Course ID must be a number','error');return false;}
  const twin=ssLive().find(function(x){return x.id!==selfId&&String(x.courseId)===d.courseId;});
  if(twin){showToast('Course ID '+d.courseId+' is taken','error',twin.name);return false;}
  return true;
}
function ssSaveEdit(){
  const r=ssRec(ssSel);if(!r||!ssDraft)return;
  ssSync();const d=ssDraft;
  if(!ssCheck(d,r.id))return;
  r.name=d.name;r.courseId=Number(d.courseId);r.key=r.courseId;r.pri=d.pri;r.desc=d.desc;
  ssDropEdit();renderADTPage();
  showToast('Main skill updated','success',ssKey(r)+' saved.');
}
function startAddSs(){
  if(page!=='skill-sets')navigatePage('skill-sets');
  ssDropEdit();
  const next=skCoursesData.reduce(function(m,x){return Math.max(m,x.courseId);},0)+1;
  ssDraft={name:'',courseId:String(next),pri:ssPriF?SK_PRIORITIES.find(function(p){return skPri(p)===ssPriF;}):'',desc:'',status:'Active'};
  ssModal=true;renderADTPage();
}
function ssCancelAdd(){ssModal=false;ssDraft=null;renderADTPage();}
function ssSubmitAdd(){
  ssSync();const d=ssDraft;
  if(!ssCheck(d,null))return;
  if(!d.status){showToast('Status is required','error');return;}
  const st=stampNow();
  const r=skCourse(ssNext++,Number(d.courseId),d.name,d.pri,d.status,[],axStamp());
  r.createdBy=CURRENT_USER;r.desc=d.desc;
  r.logs=[{date:st.date,time:st.time,user:CURRENT_USER,status:d.status,action:'Main skill created as '+d.status+'.'}];
  skCoursesData.unshift(r);
  lpLanded('skill-sets',r.id);
  ssModal=false;ssDraft=null;ssSel=r.id;ssTab='sets';
  renderADTPage();
  showToast('Main skill added','success',ssKey(r)+' · '+r.name+'. Add its first set from the Sets tab.');
}
function ssModalHTML(){
  return '<div class="ct-modal-overlay">'
    +'<div class="ct-modal ct-modal--form ax-modal" onclick="event.stopPropagation()">'
    +'<div class="ct-modal-hdr"><span class="ct-modal-title">Add Main Skill</span>'
      +'<button class="ct-modal-close" onclick="ssCancelAdd()">'+AX_ICO.x+'</button></div>'
    +'<p class="ct-modal-sub">A main skill holds sets of up to '+SK_SET_MAX+' skills; its sets are added on its panel. Fields marked <span class="req">*</span> are required.</p>'
    +'<div class="ep-form-grid">'+ssFieldsHTML()+'</div>'
    +'<div class="ct-modal-foot"><div class="ct-modal-btns">'
      +'<button class="ep-cancel-btn" onclick="ssCancelAdd()">Cancel</button>'
      +'<button class="ep-save-btn" onclick="ssSubmitAdd()">Add Main Skill</button>'
    +'</div></div></div></div>';
}
/* The row answers what an admin opens this page for: what the main skill
   covers and whether any of its sets is waiting to be approved. Status sits
   in the Action pill, as on every standard listing. */
function ssRowHTML(r,i){
  const skills=ssSkillsOf(r),un=ssPending(r),n=r.sets.length;
  const shown=skills.slice(0,3).join(', ')+(skills.length>3?' +'+(skills.length-3):'');
  return '<tr class="ss-row'+(ssSel===r.id?' lp-row-selected':'')+'" id="ss-row-'+r.id+'" style="cursor:pointer" onclick="openSsSidebar('+r.id+')">'
    +'<td class="lp-c-n">'+(i+1)+'</td>'
    +'<td><div class="lp-c-main ax-c-trunc" title="'+attrSafe(r.name)+'">'+sbEsc(r.name)+'</div><div class="lp-c-sub">'+ssKey(r)+'</div></td>'
    +'<td><div class="lp-c-plain'+(r.pri?'':' is-none')+'">'+(skPri(r.pri)||'—')+'</div></td>'
    +'<td>'+(skills.length
      ?'<div class="lp-c-plain ax-c-trunc ss-cover" title="'+attrSafe(skills.join(', '))+'">'+sbEsc(shown)+'</div><div class="lp-c-sub">'+skPlural(skills.length,'skill','skills')+'</div>'
      :'<div class="lp-c-plain is-none">No skills yet</div>')+'</td>'
    +'<td>'+(n
      ?'<div class="lp-c-plain">'+skPlural(n,'set','sets')+'</div><div class="lp-c-sub'+(un?' ss-wait':'')+'">'+(un?un+' to approve':'All approved')+'</div>'
      :'<div class="lp-c-plain is-none">No sets yet</div>')+'</td>'
    +'<td><div class="lp-c-plain">'+sbEsc(r.createdBy)+'</div><div class="lp-c-sub">'+String(r.createdAt).split(' | ')[0]+'</div></td>'
    +'<td onclick="event.stopPropagation()">'+rowLogCell('skill-sets',r.id)+'</td>'
    +'</tr>';
}
function buildSkillSetsHTML(){
  const live=ssLive(),shown=ssRows();
  if(ssSel&&!shown.some(function(r){return r.id===ssSel;}))ssSel=null;
  const pgn=listPage('skill-sets',[ssQ,ssPriF,ssSetF,ssStatusF,ssReviewF].join('|'),shown.map(ssRowHTML),
    '<tr><td colspan="7" style="padding:24px;text-align:center;color:var(--gray)">No main skills match this filter.</td></tr>');
  return '<div class="lp-page">'
    +dashboardBackHTML()
    +'<div class="exp-top ec-top sk-top ss-top" style="display:flex;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:4px">'
    +'<div class="lp-filter-bar" style="flex:1;min-width:0;padding:0">'
    +'<div class="lp-filter-bar-label">Select Filter</div>'
    +'<div class="lp-filter-bar-row">'
    +lpSearchField('ss-f-q',ssQ,'Search','applySsFilters()')
    +apCS('ss-f-pri',SK_PRIORITIES.map(skPri),ssPriF,'All Priorities')
    +apCS('ss-f-set',SS_SET_STATES,ssSetF,'All Sets')
    +clearFiltersBtn([ssQ,ssPriF,ssSetF,ssStatusF,ssReviewF?'1':''],'resetSsFilters()')
    +'<button class="lp-pill-search" onclick="applySsFilters()">Search</button>'
    +'</div></div>'
    +'<div class="listing-stats">'
      +skStatTile(ssStatusF==='Active', 'Active',live.filter(function(r){return r.status==='Active';}).length,'ssToggleStat(\'Active\')')
      +skStatTile(ssStatusF==='Inactive','Inactive',live.filter(function(r){return r.status==='Inactive';}).length,'ssToggleStat(\'Inactive\')')
      +'<div class="listing-stat'+(ssReviewF?' stat-selected':'')+'" onclick="ssToggleStat(\'review\')" title="Main skills with a set awaiting approval">'
        +'<div class="listing-stat-count" style="color:var(--st-wait-fg)">'+live.filter(function(r){return ssPending(r);}).length+'</div><div class="listing-stat-label">To Approve</div></div>'
    +'</div></div>'
    +'<div class="lp-split-wrap ax-split-wrap" style="margin-top:14px" id="ss-split-wrap"><div class="lp-split-main"><div class="lp-table-card" style="border:none;border-radius:0;box-shadow:none">'
    +'<table class="lp-table ax-table ec-table sk-table"><thead><tr><th>S. No</th><th>Main Skill</th><th>Priority</th><th>Skills Covered</th><th>Sets</th><th>Created By</th><th>Action</th></tr></thead>'
    +'<tbody>'+pgn.rows+'</tbody></table>'
    +pgn.pager
    +'</div></div>'
    +skSplitHTML('ss',!!ssSel,ssSel?sbRender(ssRender,'ss'):'')
    +'</div></div>'
    +(ssModal?ssModalHTML():'');
}

/* ── Wiring ────────────────────────────────────────────────────────────── */
/* Plain names for axTabBar's nav and close, per category level. */
function skmNavTab(t){skTxNav('main',t);}
function sksNavTab(t){skTxNav('sub',t);}
function skgNavTab(t){skTxNav('grand',t);}
function skmCloseSb(){skTxClose('main');}
function sksCloseSb(){skTxClose('sub');}
function skgCloseSb(){skTxClose('grand');}

Object.assign(supportPageMeta,{
  'skills':{title:'All Skills',context:'All Skills',filters:[],columns:[],rows:[]},
  'skill-sets':{title:'Skill Sets',context:'Skill Sets',filters:[],columns:[],rows:[]},
  'skill-main-categories':{title:'Skill Main Categories',context:'Skill Main Categories',filters:[],columns:[],rows:[]},
  'skill-sub-categories':{title:'Skill Sub Categories',context:'Skill Sub Categories',filters:[],columns:[],rows:[]},
  'skill-grand-categories':{title:'Skill Grand Sub Categories',context:'Skill Grand Sub Categories',filters:[],columns:[],rows:[]}
});
if(typeof LP_ROW_PREFIX!=='undefined')Object.assign(LP_ROW_PREFIX,{'skills':'sk','skill-sets':'ss','skill-main-categories':'skm','skill-sub-categories':'sks','skill-grand-categories':'skg'});
Object.assign(SB_STATUS_TONE,{deleted:'bad'});
sbDraftReg('sk',{dirty:function(){if(!skEditing||skModal)return false;skSync();return JSON.stringify(skDraft)!==skOrig;},drop:skDropEdit});
sbDraftReg('ss',{dirty:function(){
  if(ssModal)return false;
  if(ssAddOpen)return getMSValue('ss-set-skills').length>0;
  if(!ssEditing)return false;ssSync();return JSON.stringify(ssDraft)!==ssOrig;
},drop:ssDropEdit});
Object.keys(SK_TX).forEach(function(k){
  sbDraftReg(SK_TX[k].pre,{
    dirty:function(){const s=skTxState[k];if(!s.editing||s.modal)return false;skTxSync(k);return JSON.stringify(s.draft)!==s.orig;},
    drop:function(){skTxDropEdit(k);}});
});
