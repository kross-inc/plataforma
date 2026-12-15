/* Evalúa: local functional prototype. Source workbooks are never written. */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
// Sin meta de actividades por quincena: cada docente pone las suyas según su frecuencia.
// Los nombres de actividades son informativos (sin incidencia en la fórmula) y viven solo en localStorage.
const escHtml=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
// Correo enmascarado: primer carácter + ***@dominio. El correo completo
// de nadie se muestra en la pantalla de acceso.
function maskEmail(e){let s=String(e||''),i=s.indexOf('@');if(i<=0)return '***';return s[0]+'***@'+s.slice(i+1)}
function validEmail(e){return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(String(e||'').trim())}
const subjectSets={
  1:['Español','Artes','Inglés','Matemáticas','Ciencias','Geografía','Historia','Formación Cívica y Ética','Educación Física','Tecnología'],
  5:['Español','Inglés','Artes','Matemáticas','Ciencias','Historia','Formación Cívica y Ética','Tecnología','Educación Física'],
  6:['Español','Inglés','Artes','Matemáticas','Física','Historia','Formación Cívica y Ética','Tecnología','Educación Física'],
  9:['Español','Inglés','Artes','Matemáticas','Química','Historia','Formación Cívica y Ética','Tecnología','Educación Física']};
const plant=['Carlos Moreno Silva','Jair de Jesús Jara Martínez','Liliana Cigarroa Escobar','Maricela Rodríguez Rodríguez','Juan Carlos Coronel Olivares','Raúl Alejandro Martínez Valladares','Mario Alberto Esquivel Longoria','Gerardo Daniel Martínez Casas','José Luis Sánchez Mota','Alma Yanett Martínez Mendoza','Ramiro Alejandro Rodríguez de la Garza'];
// Personal para la pantalla de acceso (enlace permanente).
// Izquierda: personal administrativo (Dirección + Administración).
// Derecha: docentes (planta en orden de Grupo 1 a 11, luego sin
// planta por apellido).
const STAFF=[
 {name:'Rosa Maria del Carmen Estrada Vidales',role:'director'},
 {name:'Rafael Garza Garza',role:'inspector',title:'Inspección'},
 {name:'Arturo García Rodríguez',role:'administracion',title:'Subdirección'},
 {name:'Silvia Lorena Berlanga Padilla',role:'administracion',title:'Coordinación'},
 {name:'Omar Villarreal Aguirre',role:'administracion',title:'Auxiliar Administrativo'},
 {name:'Alondra Margarita Cavazos Cantú',role:'administracion',title:'Auxiliar Administrativo'},
 {name:'Carlos Moreno Silva',role:'planta',group:1},
 {name:'Jair de Jesús Jara Martínez',role:'planta',group:2},
 {name:'Liliana Cigarroa Escobar',role:'planta',group:3},
 {name:'Maricela Rodríguez Rodríguez',role:'planta',group:4},
 {name:'Juan Carlos Coronel Olivares',role:'planta',group:5},
 {name:'Raúl Alejandro Martínez Valladares',role:'planta',group:6},
 {name:'Mario Alberto Esquivel Longoria',role:'planta',group:7},
 {name:'Gerardo Daniel Martínez Casas',role:'planta',group:8},
 {name:'José Luis Sánchez Mota',role:'planta',group:9},
 {name:'Alma Yanett Martínez Mendoza',role:'planta',group:10},
 {name:'Ramiro Alejandro Rodríguez de la Garza',role:'planta',group:11},
 {name:'Antonio Barajas Martínez',role:'teacher'},
 {name:'Alfredo Cruz García',role:'teacher'},
 {name:'María de la Cruz Gallegos Cortés',role:'teacher'},
 {name:'Juan Carlos Garza Rodríguez',role:'teacher'},
 {name:'Jaime Walter Pesina Moctezuma',role:'teacher'},
 {name:'Yovana Edurne Ramírez de la O',role:'teacher'},
 {name:'Jenifeer Rocha Muñoz',role:'teacher'}];
const ADMIN_STAFF=STAFF.filter(p=>p.role==='director'||p.role==='inspector'||p.role==='administracion');
const PLANTA_STAFF=STAFF.filter(p=>p.role==='planta');
const HORAS_STAFF=STAFF.filter(p=>p.role==='teacher');
function roleLabel(r){return r==='director'?'Dirección':r==='inspector'?'Inspector':r==='administracion'?'Administración':r==='planta'?'Maestro de planta':'Docente'}
// T107: editar alumnos (nombres, números de lista, alta, eliminar) solo
// Dirección, Administración y Carlos. Los maestros, ni los de planta,
// mueven nada de los alumnos (así no se desfasan las listas).
function canManageStudents(g){return S.role==='director'||S.role==='administracion'||isCarlos()}
function canCall(){return S.role==='director'||S.role==='administracion'}
// T36: los teléfonos los puede editar cualquiera que vea el perfil,
// menos el inspector (solo lectura en todo). Planta solo de su grupo.
function canManagePhones(g){
  if(S.role==='director'||S.role==='administracion')return true;
  if(S.role==='inspector')return false;
  if(S.role==='planta')return String(plantGroupOf())===String(g);
  return true;
}
// T47 REVOCADO (3 dic 17:53, corrección del usuario): Llamadas SÍ estaba
// bien como antes — los maestros de planta la ven en SOLO LECTURA y
// SOLO de su grupo de planta (T33/T36). El cambio de T47 que la quitaba
// para planta queda revertido; la puerta Sin acceso se conserva para
// docente de horas e inspector, que no la ven.
function canSeeCalls(){return S.role==='director'||S.role==='administracion'||S.role==='planta'}
// T46: la sección Enlaces es de Dirección, y también de Carlos Moreno
// Silva (teacher id 4, planta G1), solo para él: ver los enlaces y
// entrar a cualquier perfil. Los demás maestros de planta no la ven.
function canSeeLinks(){return S.role==='director'||(S.role==='planta'&&S.session&&S.session.teacherId===4)}
function isReadOnlyRole(){return S.role==='director'||S.role==='administracion'||S.role==='inspector'}
// Comparar nombres de personas sin acentos, espacios extra ni mayúsculas/minúsculas:
// groups.plant_teacher_name y teacher_directory.full_name son fuentes distintas y ya
// difirieron por acentos (G2/G4: Jair y Maricela no veían su asistencia). Los valores
// guardados NO se tocan; solo se normaliza al comparar.
function normName(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toUpperCase()}
const teachers={
  'Español':['Jair de Jesús Jara Martínez','Jair de Jesús Jara Martínez','Jair de Jesús Jara Martínez','Jair de Jesús Jara Martínez','Juan Carlos Coronel Olivares','Raúl Alejandro Martínez Valladares','Juan Carlos Coronel Olivares','Juan Carlos Coronel Olivares','Raúl Alejandro Martínez Valladares','Raúl Alejandro Martínez Valladares','Raúl Alejandro Martínez Valladares'],
  'Inglés':['Yovana Edurne Ramírez de la O','Yovana Edurne Ramírez de la O','Yovana Edurne Ramírez de la O','Yovana Edurne Ramírez de la O','Yovana Edurne Ramírez de la O','Yovana Edurne Ramírez de la O','Yovana Edurne Ramírez de la O','Yovana Edurne Ramírez de la O','Yovana Edurne Ramírez de la O','Liliana Cigarroa Escobar','Liliana Cigarroa Escobar'],
  'Artes':['Liliana Cigarroa Escobar','Liliana Cigarroa Escobar','Liliana Cigarroa Escobar','Jair de Jesús Jara Martínez','Ramiro Alejandro Rodríguez de la Garza','Ramiro Alejandro Rodríguez de la Garza','Alfredo Cruz García','Alfredo Cruz García','Jenifeer Rocha Muñoz','Jenifeer Rocha Muñoz','Jenifeer Rocha Muñoz'],
  'Matemáticas':['Juan Carlos Garza Rodríguez','Juan Carlos Garza Rodríguez','Juan Carlos Garza Rodríguez','Gerardo Daniel Martínez Casas','José Luis Sánchez Mota','José Luis Sánchez Mota','Gerardo Daniel Martínez Casas','Gerardo Daniel Martínez Casas','José Luis Sánchez Mota','José Luis Sánchez Mota','José Luis Sánchez Mota'],
  'Ciencias':['Jaime Walter Pesina Moctezuma','Jaime Walter Pesina Moctezuma','Juan Carlos Coronel Olivares','Juan Carlos Coronel Olivares','Mario Alberto Esquivel Longoria'],
  'Física':[null,null,null,null,null,'Mario Alberto Esquivel Longoria','Mario Alberto Esquivel Longoria','Mario Alberto Esquivel Longoria',null,null,null],
  'Química':[null,null,null,null,null,null,null,null,'María de la Cruz Gallegos Cortés','Ramiro Alejandro Rodríguez de la Garza','Ramiro Alejandro Rodríguez de la Garza'],
  'Geografía':['Carlos Moreno Silva','Carlos Moreno Silva','Liliana Cigarroa Escobar','Maricela Rodríguez Rodríguez'],
  'Historia':['Maricela Rodríguez Rodríguez','Maricela Rodríguez Rodríguez','Maricela Rodríguez Rodríguez','Maricela Rodríguez Rodríguez','Maricela Rodríguez Rodríguez','Maricela Rodríguez Rodríguez','Maricela Rodríguez Rodríguez','Carlos Moreno Silva','Alma Yanett Martínez Mendoza','Alma Yanett Martínez Mendoza','Alma Yanett Martínez Mendoza'],
  'Formación Cívica y Ética':['Carlos Moreno Silva','Carlos Moreno Silva','Carlos Moreno Silva','Carlos Moreno Silva','Carlos Moreno Silva','Alma Yanett Martínez Mendoza','Alma Yanett Martínez Mendoza','Alma Yanett Martínez Mendoza','Alma Yanett Martínez Mendoza','Alma Yanett Martínez Mendoza','Alma Yanett Martínez Mendoza'],
  'Tecnología':['Alfredo Cruz García','Alfredo Cruz García','Ramiro Alejandro Rodríguez de la Garza','Alfredo Cruz García','Liliana Cigarroa Escobar','Gerardo Daniel Martínez Casas','Liliana Cigarroa Escobar','Ramiro Alejandro Rodríguez de la Garza','Gerardo Daniel Martínez Casas','María de la Cruz Gallegos Cortés','Gerardo Daniel Martínez Casas'],
  'Educación Física':['Antonio Barajas Martínez','Antonio Barajas Martínez','Antonio Barajas Martínez','Antonio Barajas Martínez','Jaime Walter Pesina Moctezuma','Raúl Alejandro Martínez Valladares','Raúl Alejandro Martínez Valladares','Gerardo Daniel Martínez Casas','Antonio Barajas Martínez','Antonio Barajas Martínez','Antonio Barajas Martínez']};
const first=['Sofía','Mateo','Valeria','Santiago','Ximena','Emiliano','Regina','Diego','Camila','Sebastián','Renata','Leonardo','Fernanda','Daniel','Natalia','Gael','Mariana','Joaquín','Paola','Andrés','Isabella','Rodrigo','Alexa','Miguel','Lucía','Adrián','Elena','Bruno','Daniela','Iván','Mía','Hugo','Andrea','Ángel','Carla','Pablo','Victoria','Luis'];
const last=['García Hernández','Martínez López','Rodríguez Cruz','Sánchez Torres','González Ruiz','Pérez Morales','Ramírez Flores','Torres Reyes','Vargas Díaz','Castillo Mendoza','Ortega Silva','Navarro Ramos','Cortés Luna','Mendoza Vega','Herrera Soto','Ríos Salazar','Cárdenas Fuentes','Aguilar Cano','Delgado Ortiz','Fuentes Lara'];
const seed=()=>{let groups={};for(let g=1;g<=11;g++){let n=[32,37,33,33,26,29,28,29,34,38,36][g-1];let students=Array.from({length:n},(_,i)=>({id:`g${g}s${i+1}`,no:i+1,name:`${last[(i+g)%last.length]} ${first[(i*3+g)%first.length]}`,status:'activo',moves:[],support:false}));let subs=(g<=4?subjectSets[1]:g===5?subjectSets[5]:g<=8?subjectSets[6]:g>=9?subjectSets[9]:subjectSets[6]).map(name=>({name,teacher:(teachers[name]||[])[g-1]||'Docente asignado',activities:0,projects:0}));groups[g]={name:`Grupo ${g}`,plant:plant[g-1],students,subjects:subs};}return {active:2,role:null,actor:null,session:null,groups,grades:{},imported:false,attendance:{},attendanceAll:{},attendanceToday:[],incidents:{},notices:[],termDeadlines:{},archivedLocal:[]};};
let S=JSON.parse(localStorage.getItem('evalua26')||'null')||seed();
if(!S.attendance)S.attendance={};if(!S.attendanceAll)S.attendanceAll={};if(!S.attendanceToday)S.attendanceToday=[];if(!S.incidents)S.incidents={};if(!S.calls)S.calls={};if(!S.phones)S.phones={};if(!S.archivedLocal)S.archivedLocal=[];
// Sin sesión guardada no hay rol: se muestra la pantalla de acceso
// (esto también saca del panel a quien tenía el rol de demostración).
if(!S.session){S.role=null;S.actor=null}
const API=window.SUPABASE_URL&&window.SUPABASE_PUBLISHABLE_KEY?`${window.SUPABASE_URL}/rest/v1`:null;
// T40: versión de la app. Al desplegar una versión nueva hay que subir
// también 'app_version' en school_settings (misma versión); si un teléfono
// tiene una versión vieja, la app se recarga sola (ver checkAppVersion).
const APP_VERSION='v10at';
async function cloud(table,query='',opt={}){let h={apikey:window.SUPABASE_PUBLISHABLE_KEY,Authorization:`Bearer ${window.SUPABASE_PUBLISHABLE_KEY}`,...(opt.headers||{})};let r=await fetch(`${API}/${table}${query?'?'+query:''}`,{...opt,headers:h});if(!r.ok)throw Error(await r.text());let t=await r.text();return t?JSON.parse(t):null}
async function loadGrades(){let all=[],offset=0;for(;;){let page;try{page=await cloud('grades',`select=*&limit=1000&offset=${offset}`)}catch(e){console.warn('No se pudo leer la página de calificaciones en offset '+offset+'; se conservan los datos locales',e);throw e}all.push(...page);if(page.length<1000)return all;offset+=1000}}
async function loadCloud(){if(!API)return;if(OUTBOX.length){console.warn('Hay cambios pendientes de sincronizar: no se refrescan grupos ni calificaciones para no perderlos; solo la foto de hoy y los avisos.');await loadTodaySnapshot();save();render();return}try{await ensureArchivedIds();let [[gs,ss,ts,as,sts,es,settings],rs]=await Promise.all([Promise.all(['groups?select=*&order=id','subjects?select=*','teacher_directory?select=*','assignments?select=*','students?select=*','enrollments?select=*','school_settings?select=*'].map(x=>cloud(...x.split('?')))),loadGrades()]);let ix=a=>Object.fromEntries(a.map(x=>[x.id,x])),sub=ix(ss),tea=ix(ts),stu=ix(sts),en=ix(es),out={};gs.forEach(x=>out[x.id]={name:x.name,plant:x.plant_teacher_name,students:[],subjects:[]});es.forEach(x=>{if(archivedEnrollments.has(String(x.id)))return;out[x.group_id].students.push({id:x.student_id,no:x.list_number,name:stu[x.student_id].full_name,status:x.status==='withdrawn'?'baja':'activo',moves:[],support:!!stu[x.student_id].support})});as.forEach(x=>out[x.group_id].subjects.push({id:x.id,name:sub[x.subject_id].name,teacher:tea[x.teacher_id].full_name,teacherId:x.teacher_id,activities:x.activity_count,projects:x.project_count}));Object.values(out).forEach(G=>G.students.sort((a,b)=>a.no-b.no));let localCols={};Object.values(S.groups||{}).forEach(G=>(G.subjects||[]).forEach(s=>{if(s.id)localCols[s.id]=columnConfigOf(s)}));S.groups=out;S.grades={};S.remote={es,as};applyColumnConfigs(settings);rs.forEach(x=>{if(archivedEnrollments.has(String(x.enrollment_id)))return;let e=en[x.enrollment_id],a=as.find(y=>y.id===x.assignment_id);if(e&&a)S.grades[`${e.group_id}|${sub[a.subject_id].name}|${x.term_id}|${e.student_id}`]={a:x.activity_scores,p:x.project_scores,pr:Array.isArray(x.practice_scores)?x.practice_scores:Array(10).fill(null),ex:x.exam_score}});S.active=+(settings.find(x=>x.key==='active_term')?.value||2);let _ver=(settings||[]).find(x=>x.key==='app_version')?.value;if(_ver)checkAppVersion(_ver);S.termDeadlines={};(settings||[]).forEach(x=>{let m=/^term(\d)_deadline$/.exec(x.key);if(m)S.termDeadlines[+m[1]]=x.value});S.imported=true;uploadMissingColumnConfigs(localCols,settings);await loadTodaySnapshot();save();render()}catch(e){console.warn('Nube no disponible',e)}}
// T41: foto diaria de solo lectura (asistencia de hoy + avisos). No toca
// grupos, calificaciones ni la cola: es seguro refrescarla aunque haya
// cambios locales sin sincronizar (el resumen diario la lee).
async function loadTodaySnapshot(){
  if(!API||!navigator.onLine)return;
  try{let att=await cloud('attendance',`select=*&date=eq.${todayISO()}`);S.attendanceToday=att||[];S.attendanceToday.forEach(r=>{let k=attKey(r.group_no,r.date);let c=S.attendance[k]=S.attendance[k]||{rows:{},saved:true,teacher:r.teacher_name||''};if(c.saved===false)return; // T55: la nube nunca borra un borrador sin guardar
c.rows[r.student_id]=r.status})}catch(e){}
  try{S.notices=await cloud('notices','select=*&active=eq.true&order=created_at.desc')||[]}catch(e){}
}
// T40 — actualización forzada y sincronización en vivo.
// Acceso seguro a sessionStorage (no existe en los harnesses de pruebas).
function ssGet(k){try{if(typeof sessionStorage==='undefined')return null;return sessionStorage.getItem(k)}catch(e){return null}}
function ssSet(k,v){try{if(typeof sessionStorage!=='undefined')sessionStorage.setItem(k,v)}catch(e){}}
function ssDel(k){try{if(typeof sessionStorage!=='undefined')sessionStorage.removeItem(k)}catch(e){}}
let versionUpdateAvailable=null;
// Si la nube trae una versión distinta a esta, recargar una sola vez
// (la bandera en localStorage evita el bucle si la recarga no trajo la
// versión nueva); en ese caso queda un aviso fijo hasta que el maestro
// cierre la app y vuelva a abrir su enlace. Antes de recargar se guarda
// la sección actual para volver a ella tras la recarga.
function checkAppVersion(ver){
  if(!ver||ver===APP_VERSION)return;
  let flag=null;try{flag=localStorage.getItem('evalua26-ver-reload')}catch(e){}
  if(flag===ver){versionUpdateAvailable=ver;return}
  try{localStorage.setItem('evalua26-ver-reload',ver)}catch(e){}
  ssSet('evalua26-resume',V);
  if(typeof location!=='undefined'&&typeof location.reload==='function')location.reload();
}
// Refresco en vivo: baja los datos más nuevos de la nube (que además
// revisan la versión). No corre si hay cambios locales sin sincronizar
// (loadCloud los protege), ni mientras el maestro está tecleando en un
// campo, para no borrarle lo que escribe, ni con la pestaña oculta.
// T55: ¿hay un borrador de asistencia de HOY sin guardar? Solo el día
// de hoy bloquea el refresco: un borrador de un día pasado ya no se
// puede guardar (Guardar solo vale para hoy) y no debe frenar los
// refrescos para siempre.
function hasUnsavedAttendanceDraft(){let t=todayISO();return Object.entries(S.attendance||{}).some(([k,c])=>c&&c.saved===false&&k.split('|')[1]===t)}
let lastSeenDay=todayISO();
async function refreshLive(fromReturn){
  let _today=todayISO();
  if(fromReturn&&_today!==lastSeenDay){lastSeenDay=_today;attSelDate=null;callsDate=null;callsToday=null;attDetailDate=null;V='dashboard';render()}
  if(!API||!navigator.onLine||document.hidden)return;
  if(OUTBOX.length)return;
  if(hasUnsavedAttendanceDraft())return;
  let ae=null;try{ae=document.activeElement}catch(e){}
  if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName||''))return;
  await loadCloud();
  if(V==='calls'&&callsToday===null&&!callsTodayLoading)loadCallsFor(callsDate||todayISO());
}
// Pantalla sin conexión (T40): la plataforma solo abre con señal.
function offlineScreen(){return `<main><section class="panel"><h2>Sin conexión a internet</h2><p>La plataforma necesita conexión para mostrar los datos más recientes. Revisa tu señal y vuelve a intentarlo.</p><button id="offline-retry">Reintentar</button></section></main>`}
function bindOffline(){let r=$('#offline-retry');if(r)r.onclick=()=>location.reload()}
function versionBanner(){return versionUpdateAvailable?`<section class="panel"><b>Hay una versión nueva de la app.</b> Cierra por completo la app o la pestaña y vuelve a abrir tu enlace para recibirla.</section>`:''}
async function cloudAddStudent(g,name,no){if(!API||!S.remote){console.warn('Alta solo local: sin conexión a la nube.');return null}let st=await cloud('students','',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify({full_name:name})});let studentId=Array.isArray(st)?st[0]?.id:st?.id;if(!studentId)throw Error('La nube no devolvió id de alumno');let en=await cloud('enrollments','',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify({group_id:g,student_id:studentId,list_number:no,status:'active'})});let row=Array.isArray(en)?en[0]:en;if(row)S.remote.es.push(row);return{studentId,enrollment:row}}
async function cloudWithdraw(g,studentId,status){if(!API||!S.remote){console.warn('Baja solo local: sin conexión a la nube.');return false}let en=S.remote.es.find(x=>x.group_id===g&&x.student_id===studentId);if(!en){console.warn('Baja solo local: sin enrollment en la nube.');return null}await cloud('enrollments',`id=eq.${en.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:status||'withdrawn'})});return true}
// Baja reversible (T24): marcar/desmarcar la casilla Baja. Sin conexión se encola ('withdraw' con status) y se sincroniza sola.
async function setWithdrawn(g,studentId,withdrawn){let G=S.groups[g];if(!G)return;let x=G.students.find(z=>String(z.id)===String(studentId));if(!x)return;let status=withdrawn?'withdrawn':'active';if(withdrawn){x.status='baja';x.moves.push({type:'Baja',term:S.active})}else{x.status='activo';x.moves.push({type:'Alta',term:S.active})}save();render();try{let ok=await cloudWithdraw(g,x.id,status);if(ok===false)enqueueOp('withdraw',{g,studentId:x.id,status})}catch(err){console.warn('Baja no sincronizada',err);enqueueOp('withdraw',{g,studentId:x.id,status})}}
// Renombrar (T25; T104/T107: solo Dirección/Admin/Carlos, los maestros no renombran): actualiza el nombre en local (MAYÚSCULAS, como el alta).
// Si el alta aún está pendiente en la cola, se actualiza el nombre ahí en
// vez de encolar otra operación.
async function renameStudent(g,studentId,name){
  if(S.role!=='director'&&S.role!=='administracion'&&!isCarlos())return;
  let G=S.groups[g];if(!G)return;
  let x=G.students.find(z=>String(z.id)===String(studentId));if(!x)return;
  let n=(name||'').trim().toUpperCase();if(!n||n===x.name)return;
  x.name=n;save();render();
  let pend=OUTBOX.find(o=>o.kind==='student'&&o.args.g===+g&&o.args.no===x.no);
  if(pend){pend.args.name=n;saveOutbox();return}
  try{let ok=await cloudRenameStudent(x.id,n);if(ok===false)enqueueOp('rename',{g,studentId:x.id,name:n})}catch(err){console.warn('Renombre no sincronizado',err);enqueueOp('rename',{g,studentId:x.id,name:n})}
}
// Número de lista (T25): entero ≥1 y único en el grupo. El id del alumno
// NO cambia: es la clave estable de calificaciones y asistencia.
function listNoTaken(g,exceptId,n){return S.groups[g].students.some(z=>String(z.id)!==String(exceptId)&&z.no===n)}
async function setListNumber(g,studentId,no){
  let G=S.groups[g];if(!G)return;
  let x=G.students.find(z=>String(z.id)===String(studentId));if(!x||x.no===no)return;
  if(!Number.isInteger(no)||no<1||listNoTaken(g,x.id,no))return;
  let oldNo=x.no;x.no=no;G.students.sort((a,b)=>a.no-b.no);save();render();
  let pend=OUTBOX.find(o=>o.kind==='student'&&o.args.g===+g&&o.args.no===oldNo);
  if(pend){pend.args.no=no;saveOutbox();return}
  try{let ok=await cloudSetListNumber(g,x.id,no);if(ok===false)enqueueOp('listno',{g,studentId:x.id,no})}catch(err){console.warn('Número de lista no sincronizado',err);enqueueOp('listno',{g,studentId:x.id,no})}
}
// Eliminar de la lista (T25): quita al alumno de este grupo y limpia sus
// calificaciones, asistencia e incidencias de este grupo (local y nube).
// La baja conserva al alumno y su historial; el borrado lo quita todo.
async function deleteStudent(g,studentId){
  let G=S.groups[g];if(!G)return;
  let idx=G.students.findIndex(z=>String(z.id)===String(studentId));if(idx<0)return;
  let x=G.students[idx];
  // T87: archivar con todo el historial ANTES de borrar nada.
  await archiveStudent(buildStudentSnapshot(g,x));
  // Si el alta aún está pendiente en la cola, se cancela: en la nube no
  // existe nada que borrar.
  OUTBOX.filter(o=>o.kind==='student'&&o.args.g===+g&&o.args.no===x.no).forEach(o=>removeOp(o.id));
  OUTBOX.filter(o=>o.kind==='incident'&&o.args.rec&&String(o.args.rec.student_id)===String(studentId)&&+o.args.rec.group_no===+g).forEach(o=>removeOp(o.id));
  OUTBOX.filter(o=>(o.kind==='call'&&o.args.rec&&String(o.args.rec.student_id)===String(studentId))||(o.kind==='call-del'&&String(o.args.studentId)===String(studentId))).forEach(o=>removeOp(o.id));
  let en=(S.remote&&S.remote.es||[]).find(e=>e.group_id===+g&&String(e.student_id)===String(studentId));
  let stillElsewhere=Object.values(S.groups).some(GG=>GG!==G&&GG.students.some(z=>String(z.id)===String(studentId)));
  G.students.splice(idx,1);
  Object.keys(S.grades).forEach(k=>{let p=k.split('|');if(+p[0]===+g&&p[3]===String(studentId))delete S.grades[k]});
  Object.keys(S.attendance||{}).forEach(k=>{if(+k.split('|')[0]===+g){let c=S.attendance[k];if(c.rows&&c.rows[studentId]!==undefined)delete c.rows[studentId]}});
  if(S.attendanceAll&&S.attendanceAll[g])S.attendanceAll[g]=S.attendanceAll[g].filter(r=>String(r.student_id)!==String(studentId));
  if(S.attendanceToday)S.attendanceToday=S.attendanceToday.filter(r=>!(r.group_no===+g&&String(r.student_id)===String(studentId)));
  if(!stillElsewhere&&S.incidents)delete S.incidents[studentId];
  if(!stillElsewhere&&S.calls)delete S.calls[studentId];
  delete callsHistoryLoaded[studentId];
  if(!stillElsewhere&&S.phones)delete S.phones[studentId];
  if(callsToday)callsToday=callsToday.filter(r=>String(r.student_id)!==String(studentId));
  if(en)S.remote.es=S.remote.es.filter(e=>e!==en);
  save();render();
  if(!en)return;
  try{let ok=await cloudDeleteStudent(g,studentId,en.id);if(ok===false)enqueueOp('student-del',{g,studentId,enrollmentId:en.id})}catch(err){console.warn('Borrado no sincronizado',err);enqueueOp('student-del',{g,studentId,enrollmentId:en.id})}
}
async function cloudSetSupport(g,studentId,support){if(!API||!S.remote){console.warn('Apoyo solo local: sin conexión a la nube.');return false}await cloud('students',`id=eq.${encodeURIComponent(studentId)}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({support:!!support})});return true}
// Renombrar alumno (T25): PATCH a students.full_name (en MAYÚSCULAS).
async function cloudRenameStudent(studentId,name){if(!API){console.warn('Renombre solo local: sin conexión a la nube.');return false}try{await cloud('students',`id=eq.${encodeURIComponent(studentId)}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({full_name:name})});return true}catch(e){console.warn('Renombre no sincronizado',e);return false}}
// Cambiar número de lista (T25): PATCH a enrollments.list_number.
async function cloudSetListNumber(g,studentId,no){if(!API||!S.remote){console.warn('Número de lista solo local: sin conexión a la nube.');return false}let en=S.remote.es.find(x=>x.group_id===g&&x.student_id===studentId);if(!en){try{let rows=await cloud('enrollments',`select=id&group_id=eq.${g}&student_id=eq.${encodeURIComponent(studentId)}`);en=rows&&rows[0];if(en)S.remote.es.push(en)}catch(e){return false}}if(!en)return null;await cloud('enrollments',`id=eq.${en.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({list_number:no})});return true}
// Eliminar alumno de la lista (T25): borra el enrollment de este grupo,
// sus calificaciones, su asistencia y sus incidencias de este grupo; el
// renglón de students solo se borra si no queda en ningún otro grupo.
// La bitácora (grade_changes) NO se toca: es el registro histórico.
async function cloudDeleteStudent(g,studentId,enrollmentId){
  if(!API)return false;
  try{
    let enId=enrollmentId;
    if(!enId){let rows=await cloud('enrollments',`select=id&group_id=eq.${g}&student_id=eq.${encodeURIComponent(studentId)}`);enId=rows&&rows[0]&&rows[0].id}
    if(!enId)return true;
    await cloud('grades',`enrollment_id=eq.${enId}`,{method:'DELETE'});
    await cloud('attendance',`group_no=eq.${g}&student_id=eq.${encodeURIComponent(studentId)}`,{method:'DELETE'});
    await cloud('incidents',`group_no=eq.${g}&student_id=eq.${encodeURIComponent(studentId)}`,{method:'DELETE'});
    await cloud('calls',`student_id=eq.${encodeURIComponent(studentId)}`,{method:'DELETE'});
    await cloud('student_phones',`student_id=eq.${encodeURIComponent(studentId)}`,{method:'DELETE'});
    await cloud('enrollments',`id=eq.${enId}`,{method:'DELETE'});
    let rest=await cloud('enrollments',`select=id&student_id=eq.${encodeURIComponent(studentId)}`);
    if(!rest||!rest.length)await cloud('students',`id=eq.${encodeURIComponent(studentId)}`,{method:'DELETE'});
    return true;
  }catch(e){console.warn('Borrado no sincronizado',e);return false}
}
// ---- T87: Eliminar = archivar (con restauración solo para Carlos) ----
// RLS vigente (Fase 1): anon NO puede borrar en grades, attendance,
// incidents, enrollments ni students (solo SELECT en students/
// enrollments; grades sin DELETE). Por eso cloudDeleteStudent devuelve
// true aunque la nube no borre nada y el alumno RESUCITARÍA al
// refrescar (loadCloud reconstruye desde enrollments). El filtro de
// enrollments archivados en loadCloud es lo que lo impide de verdad:
// se ignoran los enrollments archivados no restaurados, y sus
// calificaciones (que se mapean por enrollment_id) también. La
// asistencia huérfana no resucita a nadie: todas las vistas la leen
// por alumno de la lista del grupo. Mientras haya ops en cola,
// loadCloud no reconstruye (protege el borrado y la restauración).
let archivedEnrollments=new Set();
let archivedData=null,archivedLoading=false,archivedList=[];
function isCarlos(){return S.role==='planta'&&S.session&&S.session.teacherId===4}
function buildStudentSnapshot(g,x){
  let en=(S.remote&&S.remote.es||[]).find(e=>e.group_id===+g&&String(e.student_id)===String(x.id))||null;
  let grades=[];Object.entries(S.grades||{}).forEach(([k,v])=>{let p=k.split('|');if(+p[0]===+g&&p[3]===String(x.id))grades.push({key:k,value:v})});
  let attAll=((S.attendanceAll||{})[g]||[]).filter(r=>String(r.student_id)===String(x.id));
  let attDrafts=[];Object.entries(S.attendance||{}).forEach(([k,c])=>{if(+k.split('|')[0]===+g&&c.rows&&c.rows[x.id]!==undefined)attDrafts.push({key:k,status:c.rows[x.id]})});
  return {student:{id:x.id,name:x.name,no:x.no,status:x.status,support:!!x.support,moves:(x.moves||[]).slice()},enrollment:en?{id:en.id,group_id:en.group_id,list_number:en.list_number,status:en.status}:null,group_no:+g,list_no:x.no,grades,attendance:attAll,attendanceDrafts:attDrafts,attendanceToday:(S.attendanceToday||[]).filter(r=>r.group_no===+g&&String(r.student_id)===String(x.id)),incidents:((S.incidents||{})[x.id]||[]).slice(),calls:((S.calls||{})[x.id]||[]).slice(),phones:((S.phones||{})[x.id]||[]).slice(),deleted_by:S.actor||'',deleted_at:new Date().toISOString()};
}
async function cloudArchiveStudent(snap){
  if(!API)return false;
  try{let r=await cloud('archived_students','',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify({student_id:snap.student.id,student_name:snap.student.name,group_no:snap.group_no,list_no:snap.list_no,enrollment_id:snap.enrollment?snap.enrollment.id:null,snapshot:snap,deleted_by:snap.deleted_by})});return !!r}catch(e){console.warn('Archivo no sincronizado',e);return false}
}
async function archiveStudent(snap){
  if(!S.archivedLocal)S.archivedLocal=[];
  let ok=await cloudArchiveStudent(snap);
  if(snap.enrollment&&snap.enrollment.id)archivedEnrollments.add(String(snap.enrollment.id));
  if(ok)return true;
  S.archivedLocal.push({snapshot:snap,synced:false,restored:false});
  save();enqueueOp('student-archive',{snapshot:snap});
  return false;
}
// Ids de enrollments archivados (nube + locales): lo que loadCloud
// ignora al reconstruir. Se refresca en cada carga de la nube.
async function ensureArchivedIds(){
  archivedEnrollments=new Set();
  (S.archivedLocal||[]).forEach(a=>{if(!a.restored){let id=a.snapshot&&a.snapshot.enrollment&&a.snapshot.enrollment.id;if(id)archivedEnrollments.add(String(id))}});
  if(!API)return;
  try{let rows=await cloud('archived_students','select=enrollment_id&restored_at=is.null');(rows||[]).forEach(r=>{if(r.enrollment_id)archivedEnrollments.add(String(r.enrollment_id))})}catch(e){}
}
async function loadArchived(){
  if(!isCarlos()||archivedLoading)return;archivedLoading=true;
  let list=[];
  (S.archivedLocal||[]).forEach(a=>{if(!a.restored)list.push({key:a.snapshot.student.id+'|'+a.snapshot.deleted_at,snapshot:a.snapshot,fromCloud:false,restored:false})});
  try{let rows=await cloud('archived_students','select=*&restored_at=is.null&order=deleted_at.desc');(rows||[]).forEach(r=>{if(!list.some(x=>x.key===r.student_id+'|'+r.deleted_at))list.push({key:r.student_id+'|'+r.deleted_at,snapshot:r.snapshot,fromCloud:true,restored:false})})}catch(e){console.warn('No se pudo cargar la lista de archivados',e)}
  archivedList=list;archivedData={rows:list};archivedLoading=false;render();
}
// T87: alumnos archivados — solo Carlos (no Dirección).
function archivedSection(){
  if(!isCarlos())return '';
  let rows=(archivedList||[]).map(a=>{let s=a.snapshot;return `<tr><td><b>${escHtml(s.student.name)}</b><small>Grupo ${s.group_no} · No. ${s.list_no}</small></td><td>${escHtml(shortDate(String(s.deleted_at).slice(0,10)))}</td><td>${escHtml(s.deleted_by||'—')}</td><td><button class="link archive-restore" data-key="${escHtml(a.key)}">Restaurar</button></td></tr>`}).join('');
  return `<section class="panel"><div class="panel-head"><div><h2>Alumnos archivados</h2><span>Solo tú puedes restaurarlos. Al eliminar, el alumno se archiva con todo su historial y deja de contar en todo.</span></div></div>${archivedData===null?'<p class="note">Pulsa "Actualizar" para cargar la lista.</p>':rows?`<div class="table-wrap"><table><thead><tr><th>Alumno</th><th>Eliminado</th><th>Eliminó</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`:'<p class="note">No hay alumnos archivados.</p>'}</section>`;
}
async function cloudMarkRestored(studentId,gd,nd){
  if(!API)return false;
  try{await cloud('archived_students','student_id=eq.'+encodeURIComponent(studentId)+'&restored_at=is.null',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({restored_at:new Date().toISOString(),restored_to_group:gd,restored_to_no:nd})});return true}catch(e){console.warn('Marca de restaurado no sincronizada',e);return false}
}
async function cloudRestoreStudent(snap,gd,nd){
  if(!API)return false;
  try{
    let sid=snap.student.id,found=null;
    try{found=await cloud('students','select=id&id=eq.'+encodeURIComponent(sid))}catch(e){found=null}
    let en=null;
    if(!found||!found.length){let r=await cloudAddStudent(gd,snap.student.name,nd);if(!r)return false;en=r.enrollment}
    else{en=await ensureRemoteEnrollment(gd,sid,nd);if(!en)return false}
    for(let g of (snap.grades||[])){
      let p=g.key.split('|'),sub=S.groups[gd]&&S.groups[gd].subjects.find(x=>x.name===p[1]);
      if(!sub||!sub.id)continue;
      await cloud('grades','on_conflict=enrollment_id,assignment_id,term_id',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({enrollment_id:en.id,assignment_id:sub.id,term_id:+p[2],activity_scores:g.value.a,project_scores:g.value.p,practice_scores:g.value.pr,exam_score:g.value.ex})});
    }
    let attRows=(snap.attendance||[]).map(r=>({...r,group_no:gd}));
    if(attRows.length)await cloud('attendance','on_conflict=group_no,student_id,date',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(attRows)});
    for(let rec of (snap.incidents||[]))await cloudAddIncident({...rec,group_no:gd});
    for(let rec of (snap.calls||[]))await cloudUpsertCall(rec);
    for(let ph of (snap.phones||[]))await cloudAddPhone(sid,ph.phone,ph.label);
    return true;
  }catch(e){console.warn('Restauración no sincronizada',e);return false}
}
async function restoreStudent(arch,gd,nd){
  let snap=arch.snapshot,G=S.groups[gd];if(!G||!snap)return false;
  let st={id:snap.student.id,no:nd,name:snap.student.name,status:'activo',moves:(snap.student.moves||[]).slice(),support:!!snap.student.support};
  let ex=G.students.find(x=>String(x.id)===String(st.id));
  if(!ex)G.students.push(st);else ex.no=nd;
  G.students.sort((a,b)=>a.no-b.no);
  (snap.grades||[]).forEach(g=>{let p=g.key.split('|');S.grades[gd+'|'+p[1]+'|'+p[2]+'|'+snap.student.id]=g.value});
  (snap.attendance||[]).forEach(r=>{let list=S.attendanceAll[gd]=S.attendanceAll[gd]||[];if(!list.some(y=>y.student_id===r.student_id&&y.date===r.date))list.push({...r,group_no:gd})});
  (snap.attendanceDrafts||[]).forEach(d=>{let k=gd+'|'+d.key.split('|')[1];let c=S.attendance[k]=S.attendance[k]||{rows:{},saved:true,teacher:S.actor};c.rows[snap.student.id]=d.status});
  (snap.attendanceToday||[]).forEach(r=>{if(!S.attendanceToday.some(y=>y.student_id===r.student_id&&y.date===r.date))S.attendanceToday.push({...r,group_no:gd})});
  if((snap.incidents||[]).length)S.incidents[snap.student.id]=(snap.incidents||[]).map(r=>({...r,group_no:gd}));
  if((snap.calls||[]).length)S.calls[snap.student.id]=(snap.calls||[]).slice();
  if((snap.phones||[]).length)S.phones[snap.student.id]=(snap.phones||[]).slice();
  if(+gd===+snap.group_no&&snap.enrollment&&snap.enrollment.id)archivedEnrollments.delete(String(snap.enrollment.id));
  arch.restored=true;
  if(arch.fromCloud===false){let loc=(S.archivedLocal||[]).find(a=>a.snapshot===snap);if(loc)loc.restored=true}
  save();
  let ok=false;try{ok=await cloudRestoreStudent(snap,gd,nd)}catch(e){ok=false}
  if(!ok)enqueueOp('student-restore',{snapshot:snap,destGroup:gd,destNo:nd});
  let marked=false;try{marked=await cloudMarkRestored(snap.student.id,gd,nd)}catch(e){marked=false}
  if(!marked)enqueueOp('archive-mark',{studentId:snap.student.id,destGroup:gd,destNo:nd});
  archivedList=(archivedList||[]).filter(a=>a.key!==arch.key);
  render();
  return true;
}
// Bitácora de cambios (v6): un registro por cambio de calificación.
// Nunca bloquea la captura: si el INSERT falla, solo se avisa en consola.
async function cloudLogChange(e){if(!API)return false;try{await cloud('grade_changes','',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(e)});return true}catch(err){console.warn('Bitácora no sincronizada',err);return false}}
function logGradeChange(st,sub,field,idx,oldVal,newVal){
  if(S.active===1)return; // T1 solo lectura, no se registra
  if(oldVal===newVal)return;
  let label=field==='ex'?'examen':(field==='a'?'actividad '+(idx+1):field==='pr'?'práctica '+(idx+1):'proyecto '+(idx+1));
  let e={teacher_name:S.actor,group_no:+selected.g,subject:sub.name,student_id:st.id,student_name:st.name,term:S.active,field:label,old_value:oldVal,new_value:newVal};
  // Sin señal, el registro de bitácora queda en la cola (v9) y se
  // sincroniza solo al volver la señal.
  cloudLogChange(e).then(ok=>{if(ok===false)enqueueOp('log',{entry:e})}).catch(()=>enqueueOp('log',{entry:e}));
}
// ---- Asistencia diaria (v7) ----
// Estados: presente, falta, retardo, falta_justificada. Al entrar, el
// grupo de planta viene prellenado todo en presente: el maestro solo
// marca las excepciones. Solo el maestro de planta llena su grupo y
// solo el día de hoy; días anteriores son de solo lectura.
// % de asistencia del alumno = días con presente o retardo / días
// registrados. Umbrales de alerta: % < 80% o 3 faltas seguidas sin
// justificar (en los últimos días registrados).
const ATT_STATUSES=[['presente','Presente'],['falta','Falta'],['retardo','Retardo'],['falta_justificada','Justificada']];
const ATT_PILL={presente:'ok',falta:'danger',retardo:'warning',falta_justificada:'future'};
const ATT_LABEL={presente:'Presente',falta:'Falta',retardo:'Retardo',falta_justificada:'Justificada'};
function todayISO(){let d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
// T44: horas en America/Monterrey. El servidor guarda created_at en UTC;
// mostrarlo crudo suma 6 h. Formato 'AAAA-MM-DD HH:MM' en hora local.
function fmtMX(iso){if(!iso)return '';let d=new Date(iso);if(isNaN(d))return '';let p={};new Intl.DateTimeFormat('es-MX',{timeZone:'America/Monterrey',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).forEach(x=>p[x.type]=x.value);return p.year+'-'+p.month+'-'+p.day+' '+p.hour+':'+p.minute}
function fmtMXDate(iso){let s=fmtMX(iso);return s?s.slice(0,10):''}
function addDays(iso,n){let d=new Date(iso+'T12:00:00');d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
// ---- Días hábiles (v10g): Calendario Escolar 2026–2027 de Nuevo León ----
// Día hábil = día con clases. Ciclo: lun 31 ago 2026 → mar 6 jul 2027,
// de lunes a viernes. SÍ son hábiles: los días en negritas (conmemorativos),
// la jornada de concientización del 7 sep 2026, los días de registro de
// resultados (23–26 nov 2026 y 16–19 mar 2027) y la preinscripción
// (2–5 y 8–12 feb 2027). Sin clases: consejo técnico, suspensión de
// labores, vacaciones y receso (fuera del ciclo).
const SCHOOL_CYCLE_START='2026-08-31',SCHOOL_CYCLE_END='2027-07-06';
const NON_SCHOOL_REASON={
  // Consejo técnico escolar: fase intensiva + sesiones ordinarias
  '2026-08-24':'Consejo técnico','2026-08-25':'Consejo técnico','2026-08-26':'Consejo técnico','2026-08-27':'Consejo técnico','2026-08-28':'Consejo técnico',
  '2026-09-25':'Consejo técnico','2026-10-30':'Consejo técnico','2026-11-27':'Consejo técnico',
  '2027-01-29':'Consejo técnico','2027-02-26':'Consejo técnico','2027-04-30':'Consejo técnico','2027-05-28':'Consejo técnico','2027-06-25':'Consejo técnico',
  // Suspensión de labores docentes
  '2026-09-16':'Suspensión de labores','2026-11-02':'Suspensión de labores','2026-11-16':'Suspensión de labores','2026-12-25':'Suspensión de labores','2027-01-01':'Suspensión de labores','2027-01-06':'Suspensión de labores','2027-02-01':'Suspensión de labores','2027-03-15':'Suspensión de labores','2027-05-05':'Suspensión de labores',
  // Vacaciones
  '2026-12-21':'Vacaciones','2026-12-22':'Vacaciones','2026-12-23':'Vacaciones','2026-12-24':'Vacaciones','2026-12-28':'Vacaciones','2026-12-29':'Vacaciones','2026-12-30':'Vacaciones','2026-12-31':'Vacaciones',
  '2027-01-04':'Vacaciones','2027-01-05':'Vacaciones',
  '2027-03-22':'Vacaciones','2027-03-23':'Vacaciones','2027-03-24':'Vacaciones','2027-03-25':'Vacaciones','2027-03-26':'Vacaciones','2027-03-29':'Vacaciones','2027-03-30':'Vacaciones','2027-03-31':'Vacaciones',
  '2027-04-01':'Vacaciones','2027-04-02':'Vacaciones',
};
function nonSchoolReason(iso){
  if(NON_SCHOOL_REASON[iso])return NON_SCHOOL_REASON[iso];
  if(iso<SCHOOL_CYCLE_START||iso>SCHOOL_CYCLE_END){
    if((iso>='2026-08-01'&&iso<SCHOOL_CYCLE_START)||(iso>SCHOOL_CYCLE_END&&iso<='2027-07-31'))return 'Receso';
    return 'Fuera del ciclo escolar';
  }
  let d=new Date(iso+'T12:00:00');
  if(d.getDay()===0||d.getDay()===6)return 'Fin de semana';
  return null;
}
function isSchoolDay(iso){return nonSchoolReason(iso)===null}
function stepSchoolDay(iso,dir){let d=iso;for(let i=0;i<60;i++){d=addDays(d,dir);if(isSchoolDay(d))return d}return iso}
function attKey(g,date){return g+'|'+date}
function attDay(g,date){return (S.attendance||{})[attKey(g,date)]||null}
// Mapa alumno->estado para un grupo y día: lo guardado, o todo presente.
function attRowsMap(g,date){let G=S.groups[g];if(!G)return {};let saved=attDay(g,date),rows={};G.students.filter(x=>x.status==='activo').forEach(st=>{rows[st.id]=saved&&saved.rows[st.id]?saved.rows[st.id]:'presente'});return rows}
function canFillAttendance(g,date){return S.role==='planta'&&S.groups[g]&&normName(S.groups[g].plant)===normName(S.actor)&&date===todayISO()}
async function cloudSaveAttendance(g,date,rows){if(!API||!S.remote){console.warn('Asistencia solo local: sin conexión a la nube.');return false}let body=rows.map(r=>({group_no:+g,student_id:r.id,student_name:r.name,date,status:r.status,teacher_name:S.actor}));try{await cloud('attendance','on_conflict=group_no,student_id,date',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(body)});return true}catch(e){console.warn('Asistencia no sincronizada',e);return false}}
async function loadAttendanceDay(g,date){if(!API)return null;try{let rows=await cloud('attendance',`select=*&group_no=eq.${g}&date=eq.${date}`);return rows||[]}catch(e){console.warn('No se pudo cargar la asistencia',e);return null}}
let attLoading={};
async function loadAttendanceGroup(g,force){if(!API||attLoading[g])return;if(!force&&(S.attendanceAll||{})[g])return;attLoading[g]=true;let all=[],offset=0;try{for(;;){let page=await cloud('attendance',`select=*&group_no=eq.${g}&limit=1000&offset=${offset}`);all.push(...page);if(page.length<1000)break;offset+=1000}S.attendanceAll[g]=all;save();render()}catch(e){console.warn('No se pudo cargar la asistencia del grupo',e)}finally{attLoading[g]=false}}
// Estadística de asistencia de un alumno (sobre los días registrados del grupo).
function attendanceStats(g,studentId){let rows=((S.attendanceAll||{})[g]||[]).filter(r=>r.student_id===studentId);let byDate={};rows.forEach(r=>{byDate[r.date]=r.status});let dates=Object.keys(byDate).sort();let total=dates.length,present=dates.filter(d=>byDate[d]==='presente'||byDate[d]==='retardo').length,faltas=dates.filter(d=>byDate[d]==='falta').length,just=dates.filter(d=>byDate[d]==='falta_justificada').length,ret=dates.filter(d=>byDate[d]==='retardo').length;let streak=0;for(let i=dates.length-1;i>=0;i--){if(byDate[dates[i]]==='falta')streak++;else break}let f1=dates.filter(d=>byDate[d]==='falta'&&termOfDate(d)===1).length,f2=dates.filter(d=>byDate[d]==='falta'&&termOfDate(d)===2).length,f3=dates.filter(d=>byDate[d]==='falta'&&termOfDate(d)===3).length;return {total,present,faltas,just,ret,pct:total?Math.round(present/total*100):null,streak,lastFaltas:dates.filter(d=>byDate[d]==='falta'||byDate[d]==='falta_justificada').slice(-5),f1,f2,f3}}
// Lista de asistencia de un grupo y día. editable = el maestro de planta
// llenando el día de hoy (selects prellenados en presente). Sin lista
// guardada y sin ser editable: se avisa, no se inventa un "todo presente".
function attendancePanel(g,date,editable){
  if(!S.attendanceAll||!S.attendanceAll[g])loadAttendanceGroup(g);
  let G=S.groups[g];if(!G)return '';
  let noDay=nonSchoolReason(date);
  if(noDay)return `<section class="panel"><div class="panel-head"><div><h2>Asistencia · ${G.name} · ${longDate(date)}</h2><span>${date===todayISO()?'Hoy no hay clases':'No hay clases ese día'}: ${noDay}</span></div>${pill('Sin clases','locked')}</div><p class="note">Este día no es hábil según el Calendario Escolar 2026–2027 de Nuevo León (${noDay}), así que no se toma lista.</p></section>`;
  let sts=G.students.filter(x=>x.status==='activo');
  let day=attDay(g,date);
  let saved=day&&day.saved;
  if(!day&&!editable)return `<section class="panel"><div class="panel-head"><div><h2>Asistencia · ${G.name} · ${longDate(date)}</h2></div></div><p class="note">No hay lista guardada para este grupo en esta fecha.</p></section>`;
  let rowsMap=attRowsMap(g,date);
  let counts={presente:0,falta:0,retardo:0,falta_justificada:0};Object.values(rowsMap).forEach(s=>counts[s]++);
  let body=sts.map(st=>{
    let s2=attendanceStats(g,st.id);
    let stt=rowsMap[st.id];
    let right=editable?`<span class="att-checks">${ATT_STATUSES.filter(([v])=>v!=='presente').map(([v,l])=>`<label class="att-check"><input type="checkbox" class="att-box" data-id="${st.id}" data-status="${v}"${v===stt?' checked':''}/><span>${l}</span></label>`).join('')}</span>`:pill(ATT_LABEL[stt],ATT_PILL[stt]);
    let alert='';

    if(s2.streak>=3)alert+=' '+pill(s2.streak+' faltas seguidas','danger');
    let rowCls=stt==='falta'?' att-falta':stt==='retardo'?' att-retardo':stt==='falta_justificada'?' att-justificada':'';
    return `<div class="att-row${st.support?' support-row':''}${rowCls}"><span class="att-no">${st.no}</span><span class="att-name">${studentLink(st,g)} ${supportBadge(st)}${alert}</span>${right}</div>`;
  }).join('');
  return `<section class="panel"><div class="panel-head"><div><h2>Asistencia · ${G.name} · ${longDate(date)}</h2><span>${saved?'Lista guardada por '+(day.teacher||'—'):day?'Borrador sin guardar':'Sin guardar: todos prellenados en presente'} · ${counts.presente} presentes · ${counts.falta} faltas · ${counts.retardo} retardos · ${counts.falta_justificada} justificadas</span></div>${saved?pill('Guardada','ok'):pill('Por confirmar','warning')}</div><div class="att-list">${body}</div>${editable?'<div id="att-error" class="att-error" hidden></div><div class="button-row" style="margin-top:14px;justify-content:center"><button id="att-confirm" data-g="'+g+'" data-date="'+date+'">Guardar</button></div>'+attSavedHtml(g,date)+'<p class="note">Solo marca las excepciones: Falta, Retardo o Justificada. El resto queda en Presente.</p>':''}</section>`;
}
// Resumen diario general (Dirección/Administración/Inspector): % de
// asistencia del día sobre los grupos con lista guardada, faltas y
// maestros que faltan de nutrir la lista.
function attendanceSummary(date){
  let noDay=nonSchoolReason(date);
  if(noDay)return `<section class="panel"><div class="panel-head"><div><h2>Asistencia de hoy · ${date}</h2><span>Hoy no hay clases: ${noDay}</span></div>${pill('Sin clases','locked')}</div><p class="note">Este día no es hábil según el Calendario Escolar 2026–2027 de Nuevo León (${noDay}). No se toma lista.</p></section>`;
  let rows=(S.attendanceToday||[]).filter(r=>r.date===date);
  let byGroup={};rows.forEach(r=>{(byGroup[r.group_no]=byGroup[r.group_no]||[]).push(r)});
  let total=rows.length,present=rows.filter(r=>r.status==='presente'||r.status==='retardo').length,faltas=rows.filter(r=>r.status==='falta'||r.status==='falta_justificada').length;
  let pct=total?Math.round(present/total*100):null;
  let filled=Object.keys(byGroup).map(Number);
  let pending=Object.entries(S.groups).filter(([g])=>!filled.includes(+g));
  let rowsHtml=Object.entries(S.groups).map(([g,G])=>{
    let rs=byGroup[g]||[];
    let p=rs.filter(r=>r.status==='presente'||r.status==='retardo').length, f=rs.filter(r=>r.status==='falta'||r.status==='falta_justificada').length;
    return `<tr><td><b>${G.name}</b><small>${escHtml(G.plant||'')}</small></td><td>${rs.length?pill('Llenada','ok'):pill('Pendiente','warning')}</td><td>${rs.length?p+' de '+rs.length:'—'}</td><td>${rs.length?f:'—'}</td></tr>`;
  }).join('');
  return `<section class="panel"><div class="panel-head"><div><h2>Asistencia de hoy · ${date}</h2><span>${total?total+' alumnos registrados · '+present+' presentes · '+faltas+' faltas':'Aún no hay listas guardadas hoy'}</span></div>${pct===null?pill('Sin datos','locked'):pill(pct+'% de asistencia','ok')}${faltas?'<button class="link" id="att-detail-link">Ver detalle →</button>':''}</div><section class="kpis"><article><span>Asistencia del día</span><b>${pct===null?'—':pct+'%'}</b></article><article id="att-faltas-kpi" class="clickable" title="Ver el detalle de quienes faltaron"><span>Alumnos que faltaron</span><b class="red">${faltas}</b><small>Ver detalle →</small></article><article><span>Grupos con lista</span><b>${filled.length} de ${Object.keys(S.groups).length}</b></article><article><span>Maestros pendientes</span><b class="red">${pending.length}</b></article></section><div class="progress${pct===100?' done':pct!==null&&pct<50?' low':''}"><div style="width:${pct||0}%"></div></div>${pending.length?`<p class="note">Faltan de nutrir la lista de hoy: ${pending.map(([g,G])=>escHtml(G.plant)+' ('+G.name+')').join(', ')}.</p>`:''}<div class="table-wrap"><table><thead><tr><th>Grupo y maestro de planta</th><th>Lista</th><th>Presentes</th><th>Faltas</th></tr></thead><tbody>${rowsHtml}</tbody></table></div></section>`;
}

// Detalle de faltas del día (desde el resumen diario, clicable): alumnos
// con Falta, Justificada o Retardo en toda la escuela, agrupados
// por grupo. Solo lectura (la corrección del día se hace en la lista
// de asistencia del maestro de planta).
let attDetailDate=null;
function openAttDetail(date){attDetailDate=date;V='attdetail';render()}
function attDetailScreen(date){
  let rows=(S.attendanceToday||[]).filter(r=>r.date===date&&(r.status==='falta'||r.status==='falta_justificada'||r.status==='retardo'));
  let byGroup={};rows.forEach(r=>{(byGroup[r.group_no]=byGroup[r.group_no]||[]).push(r)});
  let total=rows.length;
  let body=Object.entries(byGroup).sort((a,b)=>a[0]-b[0]).map(([g,rs])=>{
    let G=S.groups[g];
    return `<h3 style="margin:18px 0 8px">${G?G.name:'Grupo '+g} · ${rs.length} alumno${rs.length===1?'':'s'}</h3><div class="table-wrap"><table><thead><tr><th>#</th><th>Alumno</th><th>Estado</th></tr></thead><tbody>${rs.map(r=>{let st=G&&G.students.find(x=>x.id===r.student_id);return `<tr${st&&st.support?' class="support-row"':''}><td>${st?st.no:'—'}</td><td>${st?studentLink(st,g):escHtml(r.student_name||'—')} ${st?supportBadge(st):''}</td><td>${pill(ATT_LABEL[r.status],ATT_PILL[r.status])}</td></tr>`}).join('')}</tbody></table></div>`;
  }).join('');
  return `<section class="panel"><div class="panel-head"><div><h2>Detalle de faltas · ${date}</h2><span>${total?total+' alumnos con falta, justificada o retardo en toda la escuela':'Nadie faltó hoy'}</span></div><button class="link" id="att-detail-back">← Volver</button></div>${total?body:'<p class="note">Todos los alumnos con lista guardada están presentes hoy.</p>'}</section>`;
}

let attSelG=null, attSelDate=null, attLoadedDays={};
let attConfirmMsg=null;
function attSavedHtml(g,date){let m=attConfirmMsg;if(!m||+m.g!==+g||m.date!==date)return '';let n=(v,s)=>v+' '+(v===1?s:(s.endsWith('ón')?s.slice(0,-2)+'ones':s+'s'));return `<div class="att-saved${m.cloud?'':' att-saved-local'}"><b>✓ Lista guardada</b> · ${n(m.present,'presente')} · ${n(m.falta,'falta')} · ${n(m.retardo,'retardo')} · ${n(m.just,'justificada')}<small>${m.cloud?'Guardada en la nube a las '+m.time:'Guardada a las '+m.time+' · se subirá sola cuando vuelva la señal'}</small></div>`}
// T39: confirmación de Guardar en Captura (mismo patrón que T31 en
// asistencia). Reusa el cuadro verde/ámbar (.att-saved).
let capConfirmMsg=null;
// T59: celda de calificación a enfocar tras el render que sigue a Enter/Tab en una celda.
let pendingGradeFocus=null;
function capSavedHtml(g,sub){let m=capConfirmMsg;if(!m||+m.g!==+g||m.sub!==sub)return '';let n=(v,s)=>v+' '+(v===1?s:(s.endsWith('ón')?s.slice(0,-2)+'ones':s+'s'));return `<div class="att-saved${m.cloud?'':' att-saved-local'}"><b>✓ Calificaciones guardadas</b> · ${n(m.count,'calificación')}${m.pending?` · ${n(m.pending,'cambio')} pendiente${m.pending===1?'':'s'} de subir`:''}<small>${m.cloud?'Guardadas en la nube a las '+m.time:'Guardadas a las '+m.time+' · se subirán solas cuando vuelva la señal'}</small></div>`}
async function ensureAttDay(g,date){
  let k=attKey(g,date);
  if(attDay(g,date)||attLoadedDays[k])return;
  attLoadedDays[k]=true;
  let rows=await loadAttendanceDay(g,date);
  if(rows&&rows.length){let map={};rows.forEach(r=>map[r.student_id]=r.status);S.attendance[attKey(g,date)]={rows:map,saved:true,teacher:rows[0].teacher_name||''};save()}
  render();
}
// Grupos visibles en las superficies de asistencia. El maestro de
// planta SOLO ve su grupo de planta; el docente sin planta solo los
// grupos donde imparte materia (lectura); Dirección, Administración e
// Inspector ven toda la escuela. Distinto de availableGroups(), que
// se usa en captura y demás vistas.
function plantGroupOf(){return Object.keys(S.groups).find(g=>normName(S.groups[g].plant)===normName(S.actor))}
function attViewGroups(){
  if(S.role==='director'||S.role==='administracion'||S.role==='inspector')return Object.keys(S.groups);
  if(S.role==='planta'){let pg=plantGroupOf();return pg?[pg]:[]}
  return Object.keys(S.groups).filter(g=>S.groups[g].subjects.some(x=>normName(x.teacher)===normName(S.actor)));
}
// PRIMERA sección al entrar: el maestro de planta ve su grupo de hoy
// prellenado; Dirección/Admin/Inspector ven el resumen diario; los
// demás docentes, el visor de solo lectura de sus grupos.
function attendanceHome(){
  if(S.role==='director'||S.role==='administracion'||S.role==='inspector')return attendanceSummary(todayISO());
  if(S.role==='planta'){
    let pg=plantGroupOf();
    if(!pg)return '';
    return attendancePanel(pg,todayISO(),true);
  }
  let gs=attViewGroups();
  if(!gs.length)return `<section class="panel"><div class="panel-head"><div><h2>Asistencia diaria</h2></div></div><p class="note">La asistencia la llena el maestro de planta de cada grupo.</p></section>`;
  let g=attSelG&&gs.includes(String(attSelG))?+attSelG:+gs[0], date=attSelDate||todayISO();
  return `<section class="panel"><div class="panel-head"><div><h2>Asistencia diaria</h2><span>Consulta las listas de tus grupos (solo lectura).</span></div></div><div class="filter">${gs.length>1?`<label>Grupo<select id="att-view-group">${gs.map(x=>`<option ${+x===g?'selected':''} value="${x}">Grupo ${x}</option>`).join('')}</select></label>`:`<span><b>${S.groups[g].name}</b></span>`}<label>Fecha<input id="att-view-date" type="date" value="${date}"/></label></div><div id="att-view-result">${attendancePanel(g,date,false)}</div></section>`;
}
function attendanceView(){
  let gs=attViewGroups();
  if(!gs.length)return `<section class="panel"><div class="panel-head"><div><h2>Asistencia diaria</h2></div></div><p class="note">La asistencia la llena el maestro de planta de cada grupo.</p></section>`;
  let g=attSelG&&gs.includes(String(attSelG))?+attSelG:+gs[0];
  let date=attSelDate||todayISO();
  let editable=canFillAttendance(g,date);
  return `<section class="panel"><div class="panel-head"><div><h2>Asistencia diaria</h2><span>${editable?'Llena la lista de tu grupo de hoy: todos vienen en Presente, marca solo las excepciones.':'Consulta las listas de tus grupos.'}</span></div></div><div class="filter">${gs.length>1?`<label>Grupo<select id="att-group">${gs.map(x=>`<option ${+x===g?'selected':''} value="${x}">Grupo ${x}</option>`).join('')}</select></label>`:`<span><b>${S.groups[g].name}</b></span>`}<label>Fecha<input id="att-date" type="date" value="${date}"/></label></div></section>${attendancePanel(g,date,editable)}<section class="panel"><div class="panel-head"><div><h2>Modificar faltas de días anteriores</h2><span>Corrige faltas, retardos o justificadas que se pasaron poner en su día, desde la vista semanal.</span></div><button id="att-week-open" data-g="${g}">Abrir vista semanal →</button></div></section>`;
}
// Panel "Modificar faltas de días anteriores": entrada a la vista semanal.
// Vive en el dashboard (pestaña única "Asistencia", justo después de la
// sección de asistencia) Y en attendanceView (escritorio). Solo una vista
// se renderiza a la vez, así que el mismo id de botón en ambas no choca.
function attWeekOpenPanel(){return `<section class="panel"><div class="panel-head"><div><h2>Modificar faltas de días anteriores</h2><span>Corrige faltas, retardos o justificadas que se pasaron poner en su día, desde la vista semanal.</span></div><button id="att-week-open">Abrir vista semanal →</button></div></section>`}
// ---- Alumnos en riesgo (v10b) ----
// Solo las materias del maestro que está viendo la app (sus asignaciones
// en todos sus grupos); Dirección/Administración/Inspector ven toda la
// escuela. Reutiliza el cálculo de riesgo existente (Crítico/Preventivo).
function riskRows(){
  let mine=S.role==='planta'||S.role==='teacher';
  let rows=[];
  Object.entries(S.groups).forEach(([g,G])=>{
    if(!availableGroups().includes(String(g)))return;
    G.subjects.forEach(sub=>{
      if(mine&&normName(sub.teacher)!==normName(S.actor))return;
      G.students.filter(x=>x.status==='activo').forEach(st=>{
        let c=displayGrade(+g,sub.name,S.active,st).c;
        if(c.empty)return;
        if(c.critical)rows.push({g:+g,group:G.name,sub:sub.name,teacher:sub.teacher,st,raw:c.raw,official:c.official,level:'critical'});
        else if(c.preventive)rows.push({g:+g,group:G.name,sub:sub.name,teacher:sub.teacher,st,raw:c.raw,official:c.official,level:'preventive'});
      });
    });
  });
  rows.sort((a,b)=>((a.level==='critical'?0:1)-(b.level==='critical'?0:1))||(a.raw-b.raw));
  return rows;
}
// ---- Incidencias de la vista 'risk' (T13) ----
// Arriba de la vista van las incidencias del alcance del usuario, de más
// reciente a más antigua; el panel de alumnos en riesgo queda abajo. La
// nube se consulta por grupo y se fusiona con S.incidents (mapa por
// alumno), donde viven las incidencias agregadas en este dispositivo sin
// sincronizar: la fusión es por alumno+fecha+texto+docente para que una
// pendiente no se duplique al llegar su copia de la nube.
let riskIncGroups=null,riskIncLoading=false;
function riskIncScopeGroups(){
  if(S.role==='director'||S.role==='administracion'||S.role==='inspector')return Object.keys(S.groups);
  if(S.role==='planta'){let pg=plantGroupOf();return pg?[String(pg)]:[]}
  return availableGroups();
}
async function loadRiskIncidents(){
  if(!API||riskIncLoading)return; riskIncLoading=true;
  let out={};
  for(let g of riskIncScopeGroups()){
    try{let rows=await cloud('incidents','select=*&group_no=eq.'+g+'&order=date.desc,created_at.desc');out[g]=Array.isArray(rows)?rows:[]}catch(e){out[g]=[]}
  }
  riskIncGroups=out; riskIncLoading=false; render();
}
// T33 Llamadas: datos frescos de hoy (asistencia, llamadas, teléfonos).
let callsAtt=null,callsToday=null,callsTodayLoading=false,phonesLoaded=false;
// T36: día que se está viendo en Llamadas (null = hoy); historial de
// llamadas ya cargado por alumno (para no mostrar solo la de hoy).
let callsDate=null,callsHistoryLoaded={};
async function loadPhones(){if(!API||phonesLoaded)return;try{let rows=await cloud('student_phones','select=*&order=created_at');S.phones={};(rows||[]).forEach(r=>{(S.phones[r.student_id]=S.phones[r.student_id]||[]).push(r)});phonesLoaded=true}catch(e){console.warn('No se pudieron cargar los teléfonos',e)}}
async function loadCallsFor(date){
  if(!API||callsTodayLoading)return;callsTodayLoading=true;
  try{let att=await cloud('attendance',`select=*&date=eq.${date}`);callsAtt=Array.isArray(att)?att:[]}catch(e){console.warn('No se pudo cargar la asistencia de ese día',e);callsAtt=[]}
  try{let cs=await cloud('calls',`select=*&date=eq.${date}&order=created_at`);callsToday=Array.isArray(cs)?cs:[];callsToday.forEach(r=>{let l=(S.calls||{})[r.student_id]=(S.calls||{})[r.student_id]||[];if(!l.some(x=>x.date===r.date))l.unshift({...r})})}catch(e){console.warn('No se pudieron cargar las llamadas de ese día',e);callsToday=[]}
  if(!phonesLoaded)await loadPhones();
  callsTodayLoading=false;render();
}
async function loadCallsToday(){await loadCallsFor(todayISO())}
function riskIncidents(){
  let groups=riskIncScopeGroups(),rows=[],seen=new Set();
  let comp=r=>[r.student_id,r.date,r.text,r.teacher_name].join('|');
  groups.forEach(g=>{(riskIncGroups&&riskIncGroups[g]||[]).forEach(r=>{let k=comp(r);if(seen.has(k))return;seen.add(k);if(r.id!=null)seen.add('id:'+r.id);rows.push(r)})});
  Object.values(S.incidents||{}).forEach(list=>(list||[]).forEach(r=>{
    if(!groups.includes(String(r.group_no)))return;
    if(seen.has(comp(r))||(r.id!=null&&seen.has('id:'+r.id)))return;
    seen.add(comp(r));rows.push(r);
  }));
  rows.sort((a,b)=>((b.date||'').localeCompare(a.date||''))||((b.created_at||'').localeCompare(a.created_at||'')));
  return rows;
}
function riskIncidentsSection(){
  let admin=S.role==='director'||S.role==='administracion'||S.role==='inspector';
  let pg=plantGroupOf();
  let title=S.role==='planta'?(pg?'Incidencias · '+S.groups[pg].name:'Incidencias'):admin?'Incidencias · Toda la escuela':'Incidencias · Mis grupos';
  let emptyTxt=S.role==='planta'?'Sin incidencias registradas en tu grupo de planta.':admin?'Sin incidencias registradas en la escuela.':'Sin incidencias registradas en tus grupos.';
  let rows=riskIncidents();
  let head=`<div class="panel-head"><div><h2>${escHtml(title)}</h2><span>${rows.length} registrada${rows.length===1?'':'s'}</span></div></div>`;
  if(riskIncGroups===null&&API)return `<section class="panel">${head}<p class="note">Cargando incidencias…</p></section>`;
  if(!rows.length)return `<section class="panel">${head}<p class="note">${emptyTxt}</p></section>`;
  let body=rows.map(r=>`<article class="inc-card"><div class="inc-card-head"><span class="inc-card-date">${escHtml(shortDate(r.date))}</span>${studentLink({id:r.student_id,name:r.student_name},+r.group_no)}${admin?`<span class="inc-card-group">${escHtml((S.groups[r.group_no]||{}).name||('Grupo '+r.group_no))}</span>`:''}</div><p class="inc-card-text">${escHtml(r.text||'')}</p><div class="inc-card-foot"><small>Registró: ${escHtml(r.teacher_name||'—')}</small></div></article>`).join('');
  return `<section class="panel">${head}<div class="inc-cards">${body}</div></section>`;
}
function riskScreen(){
  let mine=S.role==='planta'||S.role==='teacher';
  let rows=riskRows();
  let worst={};rows.forEach(r=>{let k=r.g+'|'+r.st.id;if(!worst[k]||r.level==='critical')worst[k]=r.level;});
  let nAlumnos=Object.keys(worst).length,nCrit=Object.values(worst).filter(l=>l==='critical').length,nPrev=Object.values(worst).filter(l=>l==='preventive').length;
  let body=rows.map(r=>`<tr${r.st.support?' class="support-row"':''}><td>${studentLink(r.st,r.g)} ${supportBadge(r.st)}</td><td>${escHtml(r.group)}</td><td>${escHtml(r.sub)}</td>${mine?'':`<td>${escHtml(r.teacher||'')}</td>`}<td>${r.raw.toFixed(3)}</td><td><b>${r.official}</b></td><td>${pill(r.level==='critical'?'Crítico':'Preventivo',r.level==='critical'?'danger':'warning')}</td></tr>`).join('');
  return `${riskIncidentsSection()}<section class="panel"><div class="panel-head"><div><h2>Alumnos en riesgo</h2><span>Trimestre ${S.active} · ${mine?'Solo tus materias':'Toda la escuela'} · ${nAlumnos} alumno${nAlumnos===1?'':'s'} · ${nCrit} crítico${nCrit===1?'':'s'} · ${nPrev} preventivo${nPrev===1?'':'s'}</span></div></div>${rows.length?`<div class="table-wrap"><table><thead><tr><th>Alumno</th><th>Grupo</th><th>Materia</th>${mine?'':'<th>Docente</th>'}<th>Decimal</th><th>Promedio</th><th>Estado</th></tr></thead><tbody>${body}</tbody></table></div>`:'<p class="note">Ningún alumno en riesgo en tus materias este trimestre.</p>'}</section>`;
}

// ---- Reprobados (promedio oficial 5) ----
// Reprobado = promedio oficial == 5 en el trimestre activo Y con los tres
// criterios ya capturados (T74: al menos una actividad, un proyecto y el
// examen; antes no se pueden promediar las tres ponderaciones y no se marca
// ni como Reprobado ni como Preventivo ni como Crítico — ya no se supone
// examen 10 ni proyectos en 0). T1 es solo lectura e histórico y no cuenta.
// Reutiliza displayGrade/calc y el mismo alcance por rol que riskRows: el maestro ve solo sus materias;
// Dirección/Administración/Inspector ven toda la escuela.
function failingRows(scope){
  if(S.active===1)return [];
  let mine=S.role==='planta'||S.role==='teacher';
  let rows=[];
  Object.entries(S.groups).forEach(([g,G])=>{
    if(scope&&scope.g&&+g!==+scope.g)return;
    if(!availableGroups().includes(String(g)))return;
    G.subjects.forEach(sub=>{
      if(scope&&scope.sub&&sub.name!==scope.sub)return;
      if(mine&&normName(sub.teacher)!==normName(S.actor))return;
      G.students.filter(x=>x.status==='activo').forEach(st=>{
        let {r,c}=displayGrade(+g,sub.name,S.active,st);
        if(c.empty||!c.canAvg||c.official!==5||r.ex==null)return;
        rows.push({g:+g,group:G.name,sub:sub.name,teacher:sub.teacher,st,official:c.official});
      });
    });
  });
  return rows;
}
function failingBanner(scope){
  let rows=failingRows(scope);
  if(!rows.length)return '';
  let byGroup={};
  rows.forEach(r=>{(byGroup[r.g]=byGroup[r.g]||{group:r.group,ids:new Set()}).ids.add(r.st.id)});
  let parts=Object.values(byGroup).map(x=>`${x.group} (${x.ids.size})`);
  let total=Object.values(byGroup).reduce((a,x)=>a+x.ids.size,0);
  let mine=S.role==='planta'||S.role==='teacher';
  let title=scope?`${total} alumno${total===1?'':'s'} en riesgo de reprobación en ${S.groups[scope.g].name} \u00b7 ${scope.sub}`:mine?`Tienes ${total} alumno${total===1?'':'s'} en riesgo de reprobación`:`${total} alumno${total===1?'':'s'} en riesgo de reprobación en la escuela`;
  let sub=scope?`Trimestre ${S.active} \u00b7 Promedio oficial 5.`:`${parts.join(' \u00b7 ')} \u00b7 Trimestre ${S.active} \u00b7 Promedio oficial 5. Busca la manera de ayudarlos antes de que se venza el trimestre.`;
  return `<section class="fail-banner"><b>\u26a0 ${title}</b><span>${sub}</span></section>`;
}
// ---- Vista semanal de faltas (v10b mensual → v10h semanal) ----
// Al final de la lista de asistencia: vista semanal (lunes a viernes)
// para agregar o quitar faltas de días pasados. Solo el maestro de
// planta edita su grupo; los demás lo ven en lectura. Los días futuros
// quedan deshabilitados. Cada cambio se guarda con la misma ruta de la
// asistencia diaria (upsert del día completo vía cloudSaveAttendance
// y la cola offline): "quitar una falta" es poner Presente, que es la
// convención que ya usa la app (un día confirmado trae fila por alumno).
// La semana que se muestra es la actual (lunes a viernes); si hoy es
// sábado o domingo, la semana lun–vie que acaba de terminar.
let attWeek=null,attWeekG=null,attWeekFrom='dashboard';
let attWeekSavedMsg=null;
let attWeekFetched={};
const MONTH_NAMES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const WEEKDAY_SHORT=['dom','lun','mar','mié','jue','vie','sáb'];
function weekStartOf(iso){let d=new Date(iso+'T12:00:00');let wd=d.getDay();d.setDate(d.getDate()+(wd===0?-6:1-wd));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function currentWeekStart(){return weekStartOf(todayISO())}
function shiftWeek(mon,days){let d=new Date(mon+'T12:00:00');d.setDate(d.getDate()+days);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function weekDays(mon){let out=[];for(let i=0;i<5;i++){let d=new Date(mon+'T12:00:00');d.setDate(d.getDate()+i);out.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))}return out}
function attWeekLabel(mon){let ds=weekDays(mon);let [ay,am,ad]=ds[0].split('-').map(Number),[by,bm,bd]=ds[4].split('-').map(Number);let s=m=>MONTH_NAMES[m-1].slice(0,3);return ad+' '+s(am)+' – '+bd+' '+s(bm)+' '+by}
function shortDate(iso){if(!iso)return '';let p=String(iso).split('-');if(p.length!==3)return iso;let m=MONTH_NAMES[+p[1]-1]||'';return (+p[2])+' '+(m.charAt(0).toUpperCase()+m.slice(1,3));}
function longDate(iso){if(!iso)return '';let p=String(iso).split('-');if(p.length!==3)return iso;let m=MONTH_NAMES[+p[1]-1]||'';return (+p[2])+' de '+(m.charAt(0).toUpperCase()+m.slice(1));}
function canEditAttWeek(g){return S.role==='planta'&&S.groups[g]&&normName(S.groups[g].plant)===normName(S.actor)}
const ATT_WEEK_CYCLE=['falta','retardo','falta_justificada','presente'];
const ATT_WEEK_LETTER={presente:'P',falta:'F',retardo:'R',falta_justificada:'J'};
const ATT_WEEK_WORD={presente:'Presente',falta:'Falta',retardo:'Retardo',falta_justificada:'Justificada'};
function attWeekMap(g,mon){
  let days=new Set(weekDays(mon));
  let map={};
  ((S.attendanceAll||{})[g]||[]).forEach(r=>{if(!days.has(String(r.date)))return;let k=String(r.student_id);(map[k]=map[k]||{})[r.date]=r.status});
  return map;
}
function attWeekScreen(){
  let gs=attViewGroups();
  if(!gs.length)return `<section class="panel"><div class="panel-head"><div><h2>Faltas de la semana</h2></div><button class="link" id="att-week-back">← Volver a la lista</button></div><p class="note">La asistencia la llena el maestro de planta de cada grupo.</p></section>`;
  let g=attWeekG&&gs.includes(String(attWeekG))?+attWeekG:+gs[0];
  attWeekG=g;
  let mon=attWeek||currentWeekStart();
  attWeek=mon;
  let cur=currentWeekStart();
  if(attWeekFetched[g]!==mon){attWeekFetched[g]=mon;loadAttendanceGroup(g,true);}
  let G=S.groups[g];if(!G)return `<section class="panel"><h2>Sin grupo</h2></section>`;
  let editable=canEditAttWeek(g);
  let today=todayISO();
  let map=attWeekMap(g,mon);
  let sts=G.students.filter(x=>x.status==='activo');
  let counts={falta:0,retardo:0,falta_justificada:0};
  Object.values(map).forEach(byDate=>Object.values(byDate).forEach(s=>{if(counts[s]!==undefined)counts[s]++}));
  let days=weekDays(mon);

  let body=sts.map(st=>{
    let daysHtml=days.map(date=>{
      let d=new Date(date+'T12:00:00');
      let future=date>today,off=!isSchoolDay(date);
      let s=(map[String(st.id)]||{})[date];
      let cls=s?'st-'+s:'st-empty';
      return `<div class="att-week-day${future?' future':''}${off?' nonschool':''}"><span class="att-week-day-label">${WEEKDAY_SHORT[d.getDay()]} ${d.getDate()}</span><div class="att-month-cell ${cls}${future?' future':''}${off?' nonschool':''}"${editable&&!future&&!off?` data-g="${g}" data-date="${date}" data-id="${st.id}" data-status="${s||''}" title="Toca para cambiar: Falta → Retardo → Justificada → Presente"`:off?` title="No hay clases: ${nonSchoolReason(date)}"`:''}>${s?`<span class="att-week-letter">${ATT_WEEK_LETTER[s]}</span><span class="att-week-word">${ATT_WEEK_WORD[s]}</span>`:'—'}</div></div>`;
    }).join('');
    return `<article class="att-week-card${st.support?' support-row':''}"><div class="att-week-card-head"><span class="att-week-no">${st.no}</span>${studentLink(st,g)} ${supportBadge(st)}</div><div class="att-week-days">${daysHtml}</div></article>`;
  }).join('');
  return `<section class="panel"><div class="panel-head"><div><h2>Faltas de la semana · ${attWeekLabel(mon)}</h2><span id="att-week-summary">${G.name} · ${counts.falta} faltas · ${counts.retardo} retardos · ${counts.falta_justificada} justificadas</span></div><button class="link" id="att-week-back">← Volver a la lista</button></div><div class="filter" style="margin-bottom:14px"><div class="att-week-nav"><button id="att-week-prev">‹ Semana anterior</button><div class="att-week-nav-mid">${gs.length>1?`<label>Grupo<select id="att-week-group">${gs.map(x=>`<option ${+x===g?'selected':''} value="${x}">Grupo ${x}</option>`).join('')}</select></label>`:`<span><b>${G.name}</b></span>`}</div><button id="att-week-next"${mon>=cur?' disabled':''}>Semana siguiente ›</button></div><span>${editable?'Toca una celda para cambiar su estado: Falta → Retardo → Justificada → Presente.':'Solo lectura: solo el maestro de planta edita su grupo.'}</span></div>${editable?`<div class="button-row" style="margin-top:14px;margin-bottom:14px;justify-content:center"><button class="att-week-save">Guardar cambios</button><span class="att-week-saved-msg" style="color:#c8f0d4;font-weight:700">${attWeekSavedMsg||''}</span></div>`:''}${S.attendanceAll[g]?`<div class="att-week-cards">${body}</div><p class="note">P = Presente · F = Falta · R = Retardo · J = Justificada · — = sin registro. Los días futuros están deshabilitados y también los días sin clases (consejo técnico, suspensión, vacaciones o receso). Quitar una falta es dejar la celda en Presente.</p>${editable?`<div class="button-row" style="margin-top:14px;justify-content:center"><button class="att-week-save">Guardar cambios</button><span class="att-week-saved-msg" style="color:#c8f0d4;font-weight:700">${attWeekSavedMsg||''}</span></div>`:''}`:'<p class="note">Cargando la asistencia del grupo…</p>'}</section>`;
}
// Aplica un cambio de celda en los datos locales (misma estructura que
// confirmAttendance) y lo guarda en la nube por la ruta de asistencia.
async function saveAttWeekCell(g,date,studentId,status){
  if(!canEditAttWeek(g)){alert('Solo el maestro de planta puede modificar la asistencia de su grupo.');return}
  let G=S.groups[g];if(!G)return;
  let k=attKey(g,date),c=S.attendance[k]=S.attendance[k]||{rows:{},saved:true,teacher:S.actor};
  c.rows[studentId]=status;
  let list=S.attendanceAll[g]=S.attendanceAll[g]||[];
  let st=G.students.find(x=>x.id===studentId);
  let ex=list.find(r=>String(r.student_id)===String(studentId)&&r.date===date);
  if(ex)ex.status=status;else list.push({group_no:+g,student_id:studentId,student_name:st?st.name:'',date,status,teacher_name:S.actor});
  if(date===todayISO()){
    let t=S.attendanceToday=S.attendanceToday||[];
    let e2=t.find(r=>String(r.student_id)===String(studentId)&&r.group_no===+g);
    if(e2)e2.status=status;else t.push({group_no:+g,student_id:studentId,student_name:st?st.name:'',date,status,teacher_name:S.actor});
  }
  save();
  let rowsMap=attRowsMap(g,date);
  let rows=Object.entries(rowsMap).map(([id,s])=>({id,name:(G.students.find(x=>x.id===id)||{}).name||'',status:s}));
  let ok=await cloudSaveAttendance(g,date,rows);
  if(ok){c.saved=true;save()}else{c.saved=false;save();enqueueOp('attendance',{g,date})}
}
// T73: botón Guardar en la vista semanal (arriba y abajo): reintenta subir
// los días de la semana que quedaron sin confirmar en la nube y confirma en
// pantalla. Las celdas ya se guardan al tocarlas (saveAttWeekCell); el botón
// es la confirmación explícita que pide el maestro.
async function confirmAttWeek(g,mon){
  if(!canEditAttWeek(g)){alert('Solo el maestro de planta puede modificar la asistencia de su grupo.');return}
  let days=weekDays(mon||attWeek||currentWeekStart());
  let failed=0;
  for(let date of days){
    let k=attKey(g,date),c=S.attendance[k];
    if(!c||c.saved)continue;
    let rowsMap=attRowsMap(g,date);
    let rows=Object.entries(rowsMap).map(([id,s])=>({id,name:(S.groups[g].students.find(x=>x.id===id)||{}).name||'',status:s}));
    let ok=await cloudSaveAttendance(g,date,rows);
    if(ok){c.saved=true}else{failed++}
  }
  save();
  let t=new Date().toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'});
  attWeekSavedMsg=failed?('Sin conexión: '+failed+' día'+(failed===1?'':'s')+' se guardarán solos cuando vuelva la señal.'):('✓ Cambios guardados · '+t);
  $$('.att-week-saved-msg').forEach(x=>x.textContent=attWeekSavedMsg);
}
async function confirmAttendance(g,date){
  if(!isSchoolDay(date)){alert('No hay clases ese día ('+nonSchoolReason(date)+'): no se puede confirmar la lista.');return}
  if(!canFillAttendance(g,date)){alert('Solo el maestro de planta puede confirmar la lista de su grupo.');return}
  if(!attValidate()){alert('Solo se puede seleccionar una opción por alumno. Corrige la lista antes de confirmar.');return}
  let rows=[...new Set([...document.querySelectorAll('.att-box')].map(b=>b.dataset.id))].map(id=>({id,status:attStatusOf(id)||'presente'}));
  let G=S.groups[g];if(!G)return;
  let map={};rows.forEach(r=>map[r.id]=r.status);
  S.attendance[attKey(g,date)]={rows:map,saved:false,teacher:S.actor}; // T55: borrador hasta que la nube confirme
  if(S.attendanceAll[g]){S.attendanceAll[g]=S.attendanceAll[g].filter(r=>r.date!==date);rows.forEach(r=>{let st=G.students.find(x=>x.id===r.id);S.attendanceAll[g].push({group_no:+g,student_id:r.id,student_name:st?st.name:'',date,status:r.status,teacher_name:S.actor})})}
  if(date===todayISO()){let t=(S.attendanceToday||[]).filter(r=>!(r.group_no===+g));rows.forEach(r=>{let st=G.students.find(x=>x.id===r.id);t.push({group_no:+g,student_id:r.id,student_name:st?st.name:'',date,status:r.status,teacher_name:S.actor})});S.attendanceToday=t}
  let counts={presente:0,falta:0,retardo:0,falta_justificada:0};rows.forEach(r=>counts[r.status]++);
  save();render();
  let ok=await cloudSaveAttendance(g,date,rows.map(r=>({id:r.id,name:(G.students.find(x=>x.id===r.id)||{}).name||'',status:r.status})));
  if(ok){S.attendance[attKey(g,date)].saved=true;save()}else enqueueOp('attendance',{g,date});
  attConfirmMsg={g:+g,date,present:counts.presente,falta:counts.falta,retardo:counts.retardo,just:counts.falta_justificada,cloud:ok===true,time:new Date().toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'})};
  render();
}
// T39: botón Guardar en Captura (como el de asistencia, T31): empuja a la
// nube las calificaciones de la materia y confirma el resultado. Las
// calificaciones ya se guardan en el teléfono al salir de cada celda; el
// botón es la confirmación explícita de que quedaron en la nube.
async function confirmGrades(g,subName){
  let G=S.groups[g];if(!G)return;
  let sub=G.subjects.find(x=>x.name===subName);if(!sub)return;
  if(S.active!==2){alert('Este trimestre está cerrado; consulta disponible.');return}
  if(!canEditSubject(g,subName)){alert('Solo el docente de la materia puede guardar sus calificaciones.');return}
  let sts=G.students.filter(x=>x.status==='activo'),count=0;
  for(let st of sts){
    let r=gen(g,subName,S.active,st);
    let vals=[...(Array.isArray(r.a)?r.a:[]),...(Array.isArray(r.p)?r.p:[]),r.ex];
    let n=vals.filter(v=>v!=null&&v!=='').length;
    count+=n;
    if(!n)continue;
    let ok=await cloudSaveGrade(g,subName,S.active,st);
    if(ok===false)enqueueOp('grade',{g,sub:subName,term:S.active,studentNo:st.no});
  }
  save();
  await flushOutbox();
  let pending=OUTBOX.filter(o=>o.kind==='grade'&&+o.args.g===+g&&o.args.sub===subName).length;
  let cloud=!!(API&&S.remote&&navigator.onLine)&&pending===0;
  capConfirmMsg={g:+g,sub:subName,count,pending,cloud,time:new Date().toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'})};
  render();
}
// Casillas de asistencia: un solo estado por alumno (Presente = ninguna
// marcada). Si quedaran dos marcadas, error visible y no se confirma.
function attResolveStatus(checked){if(checked.length>1)return null;return checked[0]||'presente'}
function attStatusOf(id){let bs=[...document.querySelectorAll('.att-box[data-id="'+id+'"]')].filter(b=>b.checked).map(b=>b.dataset.status);return attResolveStatus(bs)}
function attValidate(){let err=$('#att-error'),btn=$('#att-confirm');let byId={};document.querySelectorAll('.att-box').forEach(b=>{(byId[b.dataset.id]=byId[b.dataset.id]||[]).push(b)});let bad=Object.keys(byId).filter(id=>byId[id].filter(b=>b.checked).length>1);if(bad.length){if(err){err.hidden=false;err.textContent='Solo se puede seleccionar una opción por alumno.'}if(btn)btn.disabled=true;return false}if(err)err.hidden=true;if(btn)btn.disabled=false;return true}

// Avisos de Dirección + fecha límite de captura (v8). Los avisos se
// muestran arriba del perfil de todos; la fecha límite bloquea la
// captura del trimestre activo automáticamente al pasar el día.
async function cloudSetSetting(key,value){if(!API)return false;try{await cloud('school_settings','on_conflict=key',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({key,value})});return true}catch(e){console.warn('Ajuste no sincronizado',e);return false}}
async function cloudAddNotice(text){if(!API)return null;try{let r=await cloud('notices','',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify({text,author_name:S.actor,active:true})});return Array.isArray(r)?r[0]:r}catch(e){console.warn('Aviso no sincronizado',e);return null}}
async function cloudDeleteNotice(id){if(!API)return false;try{await cloud('notices',`id=eq.${id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({active:false})});return true}catch(e){console.warn('Aviso no borrado',e);return false}}
function termDeadline(t){return (S.termDeadlines||{})[t||S.active]||null}
function isTermDateLocked(){let d=termDeadline();return !!d&&todayISO()>d}
function noticesBanner(){let list=S.notices||[];if(!list.length)return '';return `<section class="panel notice-banner"><div class="panel-head"><div><h2>Avisos de Dirección</h2></div></div>${list.map(n=>`<div class="notice"><p>${escHtml(n.text)}${n.pending?' '+pill('Pendiente','warning'):''}</p><small>${escHtml(n.author_name||'Dirección')} · ${escHtml((n.created_at||'').slice(0,10))}</small></div>`).join('')}</section>`}
function noticesAdmin(){
  if(S.role!=='director')return '';
  let list=S.notices||[];
  let dl=termDeadline()||'';
  return `<section class="panel"><div class="panel-head"><div><h2>Avisos de Dirección</h2><span>Se muestran arriba del perfil de todos</span></div></div><div class="filter"><label style="flex:1">Nuevo aviso<textarea id="notice-text" rows="2" placeholder="Escribe el aviso…"></textarea></label><button id="notice-publish">Publicar aviso</button></div>${list.length?`<div class="notice-list">${list.map(n=>`<div class="notice"><p>${escHtml(n.text)}</p><small>${escHtml(n.author_name||'')} · ${escHtml(fmtMXDate(n.created_at))}</small><button class="link notice-del" data-id="${n.id}">Borrar</button></div>`).join('')}</div>`:'<p class="note">No hay avisos publicados.</p>'}<div class="filter" style="margin-top:14px"><label>Fecha límite de captura · Trimestre ${S.active}<input id="term-deadline" type="date" value="${dl}"/></label><button id="term-deadline-save">Guardar fecha límite</button>${dl?`<span>Actual: ${dl}${isTermDateLocked()?' · '+pill('Captura cerrada','locked'):''}</span>`:''}</div><p class="note">Al pasar la fecha límite, la captura del trimestre se bloquea sola (solo lectura) sin cambiar nada a mano. T1 sigue cerrado como antes.</p></section>`;
}

// ---- Perfil del alumno (v7) ----
// El nombre del alumno es clicable en cualquier parte del sistema y
// abre su perfil: historial por trimestre, asistencia, incidencias y Apoyo.
let profileSel=null;
function studentLink(st,g){return `<a class="student-link" data-profile="${g}|${st.id}">${escHtml(st.name)}</a>`}
function openProfile(g,id){profileSel={g:+g,id:String(id)};V='profile';loadProfileData();render()}
async function loadProfileData(){
  if(!profileSel)return;
  let {g,id}=profileSel;
  await loadAttendanceGroup(g);
  if(!(S.incidents||{})[id]){try{S.incidents[id]=await cloud('incidents',`select=*&student_id=eq.${encodeURIComponent(id)}&order=date.desc`)}catch(e){S.incidents[id]=[]}}
  if(!phonesLoaded&&!(S.phones||{})[id]){try{S.phones[id]=await cloud('student_phones',`select=*&student_id=eq.${encodeURIComponent(id)}&order=created_at`)}catch(e){S.phones[id]=[]}}
  if(!callsHistoryLoaded[id]){try{S.calls[id]=await cloud('calls',`select=*&student_id=eq.${encodeURIComponent(id)}&order=date.desc`);callsHistoryLoaded[id]=true}catch(e){S.calls[id]=S.calls[id]||[]}}
  save();render();
}
function canAddIncident(g){
  if(S.role==='director'||S.role==='administracion')return true;
  if(S.role==='inspector')return false;
  let G=S.groups[g];if(!G)return false;
  if(S.role==='planta'&&normName(G.plant)===normName(S.actor))return true;
  return G.subjects.some(s=>normName(s.teacher)===normName(S.actor));
}
async function cloudAddIncident(e){if(!API)return false;try{await cloud('incidents','',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify(e)});return true}catch(err){console.warn('Incidencia no sincronizada',err);return false}}
// T33 Llamadas: upsert de la llamada del día (una por alumno y fecha).
async function cloudUpsertCall(rec){if(!API)return false;try{let r=await cloud('calls','on_conflict=student_id,date',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=representation'},body:JSON.stringify(rec)});return Array.isArray(r)?r[0]:r}catch(err){console.warn('Llamada no sincronizada',err);return false}}
async function cloudDeleteCall(studentId,date){if(!API)return false;try{await cloud('calls',`student_id=eq.${encodeURIComponent(studentId)}&date=eq.${date}`,{method:'DELETE'});return true}catch(err){console.warn('Llamada no eliminada',err);return false}}
async function cloudAddPhone(studentId,phone,label){if(!API)return false;try{let r=await cloud('student_phones','',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify({student_id:studentId,phone,label:label||''})});return Array.isArray(r)?r[0]:r}catch(err){console.warn('Teléfono no sincronizado',err);return false}}
async function cloudUpdatePhone(id,phone,label){if(!API)return false;try{await cloud('student_phones',`id=eq.${id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({phone,label:label||''})});return true}catch(err){console.warn('Teléfono no actualizado',err);return false}}
async function cloudDeletePhone(id){if(!API)return false;try{await cloud('student_phones',`id=eq.${id}`,{method:'DELETE'});return true}catch(err){console.warn('Teléfono no eliminado',err);return false}}
function callOf(studentId,date){return ((S.calls||{})[studentId]||[]).find(r=>r.date===date)||(callsToday||[]).find(r=>r.student_id===String(studentId)&&r.date===date)||null}
async function setCalled(studentId,g,checked){
  if(!canCall())return;
  let G=S.groups[g];if(!G)return;
  let st=G.students.find(x=>String(x.id)===String(studentId));if(!st)return;
  let date=callsDate||todayISO();
  let justEl=document.querySelector('.call-just[data-id="'+studentId+'"]');
  let just=justEl?(justEl.value||'').trim():'';
  if(checked){
    let rec={student_id:st.id,student_name:st.name,group_no:+g,date,caller_name:S.actor,justification:just};
    let list=(S.calls[st.id]=S.calls[st.id]||[]);
    let ex=list.find(r=>r.date===date);
    if(ex){ex.justification=just;ex.caller_name=S.actor}else{list.unshift({...rec,created_at:new Date().toISOString()})}
    callsToday=callsToday||[];
    if(!callsToday.some(r=>r.student_id===st.id&&r.date===date))callsToday.push({...rec});
    save();render();
    try{let ok=await cloudUpsertCall(rec);if(!ok)enqueueOp('call',{rec})}catch(err){console.warn('Llamada no sincronizada',err);enqueueOp('call',{rec})}
  }else{
    S.calls[st.id]=(S.calls[st.id]||[]).filter(r=>r.date!==date);
    callsToday=(callsToday||[]).filter(r=>!(r.student_id===st.id&&r.date===date));
    save();render();
    try{let ok=await cloudDeleteCall(st.id,date);if(!ok)enqueueOp('call-del',{studentId:st.id,date})}catch(err){console.warn('Llamada no eliminada',err);enqueueOp('call-del',{studentId:st.id,date})}
  }
}
async function setCallJustification(studentId,g){
  let justEl=document.querySelector('.call-just[data-id="'+studentId+'"]');
  if(!justEl)return;
  let just=(justEl.value||'').trim();
  let date=callsDate||todayISO();
  let rec=callOf(studentId,date);
  if(!rec)return;
  if((rec.justification||'')===just)return;
  rec.justification=just;save();
  let full={student_id:rec.student_id,student_name:rec.student_name,group_no:+g,date,caller_name:rec.caller_name||S.actor,justification:just};
  try{let ok=await cloudUpsertCall(full);if(!ok)enqueueOp('call',{rec:full})}catch(err){console.warn('Justificación no sincronizada',err);enqueueOp('call',{rec:full})}
}
function canAddPhone(id){return ((S.phones||{})[id]||[]).length<5}
// T37: los teléfonos son siempre de 10 dígitos (se ignoran espacios,
// guiones y paréntesis al teclearlos); con más o menos dígitos no se guarda.
function phoneDigits(v){return String(v||'').replace(/[^0-9]/g,'')}
async function addPhone(sel){
  if(!sel||!canManagePhones(sel.g))return;
  let numEl=document.querySelector('#phone-num'),labEl=document.querySelector('#phone-label');
  let phone=phoneDigits(numEl&&numEl.value||''),label=(labEl&&labEl.value||'').trim();
  if(phone.length!==10){alert('El teléfono debe tener 10 dígitos.');return}
  let {g,id}=sel;
  if(!canAddPhone(id)){alert('Máximo 5 teléfonos por alumno.');return}
  let list=(S.phones[id]=S.phones[id]||[]);
  if(list.some(p=>p.phone===phone)){alert('Ese teléfono ya está registrado.');return}
  let tmp={id:'tmp'+Date.now(),student_id:id,phone,label};
  list.push(tmp);save();render();
  try{let r=await cloudAddPhone(id,phone,label);if(r&&r.id){tmp.id=r.id;save();render()}else if(r===false){enqueueOp('phone',{studentId:id,phone,label,tmpId:tmp.id})}}catch(err){console.warn('Teléfono no sincronizado',err);enqueueOp('phone',{studentId:id,phone,label,tmpId:tmp.id})}
}
async function editPhone(sel,phoneId){
  if(!sel||!canManagePhones(sel.g))return;
  let {id}=sel;let list=(S.phones||{})[id]||[];
  let p=list.find(x=>String(x.id)===String(phoneId));if(!p)return;
  let phone=prompt('Teléfono:',p.phone);if(phone===null)return;
  let label=prompt('Etiqueta (Mamá, papá, casa…):',p.label||'');if(label===null)return;
  phone=phoneDigits(phone);label=(label||'').trim();
  if(phone.length!==10){alert('El teléfono debe tener 10 dígitos.');return}
  if(list.some(x=>x!==p&&x.phone===phone)){alert('Ese teléfono ya está registrado.');return}
  p.phone=phone;p.label=label;save();render();
  try{let ok=await cloudUpdatePhone(p.id,phone,label);if(!ok)enqueueOp('phone-edit',{id:p.id,phone,label})}catch(err){console.warn('Teléfono no actualizado',err);enqueueOp('phone-edit',{id:p.id,phone,label})}
}
async function deletePhone(sel,phoneId){
  if(!sel||!canManagePhones(sel.g))return;
  let {id}=sel;let list=(S.phones||{})[id]||[];
  let p=list.find(x=>String(x.id)===String(phoneId));if(!p)return;
  if(!confirm('¿Quitar el teléfono '+p.phone+'?'))return;
  S.phones[id]=list.filter(x=>x!==p);save();render();
  let qi=OUTBOX.findIndex(o=>o.kind==='phone'&&o.args.tmpId===p.id);
  if(qi>=0){OUTBOX.splice(qi,1);saveOutbox()}
  try{let ok=await cloudDeletePhone(p.id);if(!ok)enqueueOp('phone-del',{id:p.id})}catch(err){console.warn('Teléfono no eliminado',err);enqueueOp('phone-del',{id:p.id})}
}
// ---- Exportar bitácora de llamadas a Excel (T34) ----
// Filas del mes: todas las faltas (attendance) con su justificación de
// llamada si la hay; orden fecha, grupo, No. de lista; folio 1..N.
function callsExportRows(att,calls){
  let byKey={};(calls||[]).forEach(c=>{byKey[c.student_id+'|'+c.date]=c.justification||''});
  let rows=(att||[]).map(r=>{
    let G=S.groups[r.group_no];let st=G?G.students.find(x=>String(x.id)===String(r.student_id)):null;
    return {date:r.date,g:+r.group_no,no:st?st.no:'',name:st?st.name:(r.student_name||''),just:byKey[r.student_id+'|'+r.date]||''};
  });
  rows.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:(a.g-b.g)||((a.no||999)-(b.no||999)));
  return rows;
}
// Meses del ciclo escolar (agosto a julio) hasta el mes actual.
function callMonthOptions(){
  let out=[],d=new Date(),cy=d.getFullYear(),cm=d.getMonth()+1,cur=cy+'-'+String(cm).padStart(2,'0');
  let y=cm>=8?cy:cy-1,m=8;
  for(;;){
    let ym=y+'-'+String(m).padStart(2,'0');
    let label=new Date(y,m-1,1).toLocaleDateString('es-MX',{month:'long',year:'numeric'});
    label=label.charAt(0).toUpperCase()+label.slice(1);
    out.push(`<option value="${ym}"${ym===cur?' selected':''}>${label}</option>`);
    if(ym===cur)break;
    m++;if(m>12){m=1;y++}
  }
  return out.join('');
}
async function exportCallsLog(ym){
  if(!ym)return;
  let [y,m]=ym.split('-').map(Number);
  let last=new Date(y,m,0).getDate();
  let from=ym+'-01',to=ym+'-'+String(last).padStart(2,'0');
  let att=[],cs=[];
  try{att=await cloud('attendance',`select=*&date=gte.${from}&date=lte.${to}&status=eq.falta&order=date`)}catch(e){alert('No se pudo cargar las faltas del mes. Revisa la conexión.');return}
  try{cs=await cloud('calls',`select=*&date=gte.${from}&date=lte.${to}`)}catch(e){cs=[]}
  let rows=callsExportRows(att||[],cs||[]);
  let monthName=new Date(y,m-1,1).toLocaleDateString('es-MX',{month:'long'});
  let logoBytes=null,logoDims=null;
  try{
    let r=await fetch('IMG_9123.png');
    if(r.ok){
      logoBytes=new Uint8Array(await r.arrayBuffer());
      let u=URL.createObjectURL(new Blob([logoBytes],{type:'image/png'}));
      let im=await new Promise((res,rej)=>{let i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=u});
      let h=Math.min(110,im.naturalHeight),w=Math.round(im.naturalWidth*h/im.naturalHeight);
      logoDims={w,h};URL.revokeObjectURL(u);
    }
  }catch(e){}
  let fname='Llamadas_'+monthName.charAt(0).toUpperCase()+monthName.slice(1)+'_'+y+'.xlsx';
  download(fname,xlsxCalls(rows,monthName.toUpperCase(),logoBytes,logoDims));
}
// T71: trimestre al que pertenece una fecha (cortes oficiales del ciclo).
function termOfDate(iso){if(!iso)return 0;if(iso<=TERM_CUTOFFS[1])return 1;if(iso<=TERM_CUTOFFS[2])return 2;return 3}
// T71 Llamadas: faltas del año por alumno y trimestre, solo cantidades.
// Solo el grupo de planta para cada maestro; dirección y administración ven todos los grupos.
function callsYearPanels(){
  let pg=plantGroupOf();
  let scope=S.role==='planta'?(pg?[String(pg)]:[]):Object.keys(S.groups);
  return scope.map(g=>{
    let G=S.groups[g];if(!G)return '';
    if(!S.attendanceAll||!S.attendanceAll[g])loadAttendanceGroup(g);
    let map={};
    ((S.attendanceAll||{})[g]||[]).forEach(r=>{
      if(r.status!=='falta')return;
      let st=G.students.find(x=>String(x.id)===String(r.student_id));
      if(!st||st.status!=='activo')return;
      let e=map[st.id]=map[st.id]||{st,t1:0,t2:0,t3:0};
      let t=termOfDate(r.date);if(t===1)e.t1++;else if(t===2)e.t2++;else if(t===3)e.t3++;
    });
    let rows=Object.values(map).map(e=>({st:e.st,t1:e.t1,t2:e.t2,t3:e.t3,total:e.t1+e.t2+e.t3})).filter(e=>e.total>0);
    rows.sort((a,b)=>(a.st.no-b.st.no));
    let loaded=!!((S.attendanceAll||{})[g]);
    return `<section class="panel"><div class="panel-head"><div><h2>Faltas en el año · ${G.name}</h2><span>${rows.length} alumno${rows.length===1?'':'s'} con faltas</span></div></div>${rows.length?`<div class="year-cards">${rows.map(e=>`<article class="year-card"><div class="year-card-head"><span class="year-no">${e.st.no}</span>${studentLink(e.st,+g)}</div><div class="year-stats"><div class="year-stat"><span>T1</span><b>${e.t1}</b></div><div class="year-stat"><span>T2</span><b>${e.t2}</b></div><div class="year-stat"><span>T3</span><b>${e.t3}</b></div><div class="year-stat total"><span>Total</span><b>${e.total}</b></div></div></article>`).join('')}</div>`:'<p class="note">'+(loaded?'Sin faltas registradas este año.':'Cargando…')+'</p>'}</section>`;
  }).join('');
}
// T33 Llamadas: faltantes de hoy con teléfonos; arriba los pendientes,
// abajo en verde los que ya se les llamó (la casilla los mueve).
function callsScreen(){
  if(!canSeeCalls())return `<section class="panel"><h2>Sin acceso</h2><p>Esta sección es solo para el personal administrativo y los maestros de planta.</p></section>`;
  let date=callsDate||todayISO();
  if(callsToday===null)return `<section class="panel"><h2>Llamadas · ${longDate(date)}</h2><p class="note">Cargando…</p></section>`+callsYearPanels();
  let noDay=nonSchoolReason(date);
  if(noDay)return `<section class="panel"><div class="panel-head"><div><h2>Llamadas · ${longDate(date)}</h2><span>${date===todayISO()?'Hoy no hay clases':'No hay clases ese día'}: ${noDay}</span></div>${pill('Sin clases','locked')}</div><div class="filter call-nav"><button class="call-prev-day">‹ Día anterior</button>${date!==todayISO()?`<button class="call-today">Hoy</button><button class="call-next-day">Día siguiente ›</button>`:''}</div><p class="note">Hoy no hay clases según el Calendario Escolar 2026–2027 de Nuevo León (${noDay}), así que no hay alumnos que llamar.</p></section>`+callsYearPanels();
  let editable=canCall();
  let pg=plantGroupOf();
  let scope=S.role==='planta'?(pg?[String(pg)]:[]):Object.keys(S.groups);
  let absent=(callsAtt||[]).filter(r=>r.status==='falta'&&scope.includes(String(r.group_no)));
  let rows=absent.map(r=>{
    let G=S.groups[r.group_no];let st=G?G.students.find(x=>String(x.id)===String(r.student_id)):null;
    if(!st||st.status!=='activo')return null;
    return {g:+r.group_no,st,called:!!callOf(st.id,date)};
  }).filter(Boolean);
  rows.sort((a,b)=>(a.called-b.called)||(a.g-b.g)||(a.st.no-b.st.no));
  let pend=rows.filter(r=>!r.called).length,done=rows.length-pend;
  let rowHtml=r=>{
    let rec=callOf(r.st.id,date);
    let phs=(S.phones[r.st.id]||[]).map(p=>`<a class="call-phone" href="tel:${escHtml(String(p.phone).replace(/[^0-9+]/g,''))}">${escHtml(p.phone)}${p.label?' ('+escHtml(p.label)+')':''}</a>`).join(' ');
    let just=rec?rec.justification||'':'';
    return `<div class="call-row${r.called?' called':''}"><span class="call-id"><b>Grupo ${r.g}</b> · No. ${r.st.no}</span><span class="call-name">${studentLink(r.st,r.g)}</span><span class="call-phones">${phs||'<span class="muted">Sin teléfonos</span>'}</span>${editable?`<label class="call-just-label">Justificación<input class="call-just" data-id="${r.st.id}" data-g="${r.g}" type="text" placeholder="Lo que dijo el papá al llamar…" value="${escHtml(just)}"/></label><label class="call-check"><input type="checkbox" class="call-check-box" data-id="${r.st.id}" data-g="${r.g}"${r.called?' checked':''}/> Ya se le llamó</label>`:`<span class="call-just-read">${just?escHtml(just):'<span class="muted">Sin justificación</span>'}</span>${r.called?pill('Llamada hecha','ok'):pill('Pendiente','warning')}`}</div>`;
  };
  return `<section class="panel"><div class="panel-head"><div><h2>Llamadas · ${longDate(date)}</h2><span>${pend} pendiente${pend===1?'':'s'} · ${done} con llamada hecha</span></div>${editable?'':pill('Solo lectura','locked')}</div><div class="filter call-nav"><button class="call-prev-day">‹ Día anterior</button>${date!==todayISO()?`<button class="call-today">Hoy</button><button class="call-next-day">Día siguiente ›</button>`:''}</div>${rows.length?`<div class="call-list">${rows.map(rowHtml).join('')}</div>`:'<p class="note">No hay alumnos con falta '+ (date===todayISO()?'hoy':'ese día') +'.</p>'}<p class="note">Arriba quedan los pendientes de llamar; al marcar "Ya se le llamó" el alumno se pone en verde y baja al final de la lista.</p>${editable?`<div class="filter" style="margin-top:14px"><label>Mes<select id="call-month">${callMonthOptions()}</select></label><button id="call-export">Exportar bitácora de llamadas</button></div><p class="note">El Excel trae las faltas del mes con el formato de la bitácora: folio, fecha, grupo, No. de lista, nombre y respuesta de la llamada.</p>`:''}</section>`+callsYearPanels();
}
function profileScreen(){
  if(!profileSel)return `<section class="panel"><h2>Sin alumno</h2><p>Escoge un alumno en cualquier lista para ver su perfil.</p></section>`;
  let {g,id}=profileSel,G=S.groups[g];
  if(!G)return `<section class="panel"><h2>Sin alumno</h2></section>`;
  let st=G.students.find(x=>String(x.id)===String(id));
  if(!st)return `<section class="panel"><h2>Sin alumno</h2><p>El alumno no está en este grupo.</p></section>`;
  let stats=attendanceStats(g,st.id);
  let inc=(S.incidents||{})[st.id]||[];
  let hist=G.subjects.map(sub=>{
    let cells=[1,2,3].map(t=>{let tr=termAnnual(g,sub.name,t,st);return tr?`<td>${tr.official}</td>`:'<td>—</td>'}).join('');
    let an=annualFor(g,sub.name,st);
    return `<tr><td>${escHtml(sub.name)}<small>${escHtml(sub.teacher||'')}</small></td>${cells}<td>${an?`<b>${an.official}</b>`:'—'}</td></tr>`;
  }).join('');
  let attAlert='';
  if(stats.total&&stats.pct<80)attAlert=' '+pill('En riesgo por asistencia ('+stats.pct+'%)','danger');
  if(stats.streak>=3)attAlert+=' '+pill(stats.streak+' faltas seguidas','danger');
  let lastF=stats.lastFaltas.length?`<p class="note">Últimas faltas: ${stats.lastFaltas.join(', ')}.</p>`:'';
  let incRows=inc.length?inc.map(r=>`<tr><td>${escHtml(shortDate(r.date))}</td><td>${escHtml(r.teacher_name||'—')}</td><td>${escHtml(r.text||'')}</td></tr>`).join(''):'';
  let canInc=canAddIncident(g);
  let calls=(S.calls||{})[st.id]||[];
  let callRows=calls.length?calls.map(r=>`<tr><td>${escHtml(shortDate(r.date))}</td><td>${escHtml(r.caller_name||'—')}</td><td>${escHtml(r.justification||'')}</td></tr>`).join(''):'';
  let phs=(S.phones||{})[st.id]||[];
  let canPh=canManagePhones(g);
  let phRows=phs.length?phs.map(p=>`<tr><td><a class="call-phone" href="tel:${escHtml(String(p.phone).replace(/[^0-9+]/g,''))}">${escHtml(p.phone)}</a>${p.label?' <small>('+escHtml(p.label)+')</small>':''}</td><td>${canPh?`<button class="link phone-edit" data-id="${p.id}">✎ Editar</button> <button class="link red phone-del" data-id="${p.id}">✕ Quitar</button>`:'—'}</td></tr>`).join(''):'';
  return `<section class="panel"><div class="panel-head"><div><h2>${escHtml(st.name)} ${supportBadge(st)}</h2><span>${G.name} · No. de lista ${st.no} · ${st.status==='activo'?'Activo':'Baja'}</span></div><button class="link" id="profile-back">← Volver</button></div></section><section class="panel"><div class="panel-head"><div><h2>Historial por trimestre</h2><span>Promedio oficial · 1er. Trimestre = final de hoja</span></div></div><div class="table-wrap"><table><thead><tr><th>Materia</th><th>1er. Trimestre</th><th>2do. Trimestre</th><th>3er. Trimestre</th><th>Anual</th></tr></thead><tbody>${hist}</tbody></table></div></section><section class="panel"><div class="panel-head"><div><h2>Asistencia anual</h2><span>${stats.total?stats.total+' días registrados':'Sin días registrados'}${attAlert}</span></div></div><section class="kpis"><article><span>% asistencia</span><b>${stats.pct===null?'—':stats.pct+'%'}</b></article><article><span>Presentes</span><b>${stats.present}</b></article><article><span>Faltas</span><b class="red">${stats.faltas}</b></article><article><span>Retardos / Justificadas</span><b>${stats.ret} / ${stats.just}</b></article></section><div class="table-wrap" style="margin-top:14px"><table><thead><tr><th>Faltas</th><th>1er. Trimestre</th><th>2do. Trimestre</th><th>3er. Trimestre</th><th>Total en el año</th></tr></thead><tbody><tr><td>Sin justificar</td><td>${stats.f1}</td><td>${stats.f2}</td><td>${stats.f3}</td><td><b>${stats.faltas}</b></td></tr></tbody></table></div>${lastF}</section><section class="panel"><div class="panel-head"><div><h2>Incidencias y observaciones</h2><span>${inc.length} registrada${inc.length===1?'':'s'}</span></div></div>${inc.length?`<div class="table-wrap"><table><thead><tr><th>Fecha</th><th>Registró</th><th>Incidencia</th></tr></thead><tbody>${incRows}</tbody></table></div>`:'<p class="note">Sin incidencias registradas.</p>'}${canInc?`<div class="filter" style="margin-top:14px"><label>Fecha<input id="inc-date" type="date" value="${todayISO()}"/></label><label style="flex:1">Incidencia / observación<input id="inc-text" type="text" placeholder="Escribe la incidencia u observación…"/></label><button id="inc-add">Añadir incidencia</button></div>`:''}<section class="panel"><div class="panel-head"><div><h2>Llamadas</h2><span>${calls.length} registrada${calls.length===1?'':'s'}</span></div></div>${calls.length?`<div class="table-wrap"><table><thead><tr><th>Fecha</th><th>Llamó</th><th>Justificación</th></tr></thead><tbody>${callRows}</tbody></table></div>`:'<p class="note">Sin llamadas registradas.</p>'}</section><section class="panel"><div class="panel-head"><div><h2>Teléfonos de contacto</h2><span>${phs.length} de 5</span></div></div>${phs.length?`<div class="table-wrap"><table><thead><tr><th>Teléfono</th><th></th></tr></thead><tbody>${phRows}</tbody></table></div>`:'<p class="note">Sin teléfonos registrados.</p>'}${canPh&&phs.length<5?`<div class="filter" style="margin-top:14px"><label>Teléfono<input id="phone-num" type="tel" placeholder="81 1234 5678"/></label><label>Etiqueta<input id="phone-label" type="text" placeholder="Mamá, papá, casa…"/></label><button id="phone-add">Añadir teléfono</button></div>`:canPh?'<p class="note">Máximo 5 teléfonos por alumno.</p>':''}</section>`;
}

// T35: las columnas de cada materia (nombres y conteos) se sincronizan en
// la nube por school_settings (clave cols_<assignmentId>). Antes se
// intentaba un PATCH a assignments que la nube ignoraba en silencio (200
// con 0 filas) y los nombres ni siquiera se enviaban: vivían solo en el
// teléfono de cada maestro. school_settings sí acepta escrituras con la
// clave publicable (así ya se sincronizan el trimestre y las fechas límite).
function columnConfigOf(sub){return {a:sub.activities,p:sub.projects,pr:sub.practices||0,an:sub.activityNames||[],pn:sub.projectNames||[],prn:sub.practiceNames||[]}}
async function cloudSettings(g,sub){
  // T61: solo el dueño de la materia puede sincronizar su config. null = no aplica (como cloudSaveGrade), no se encola.
  if(!canEditSubject(g,sub.name))return null;
  if(!API||!S.remote){console.warn('Ajuste solo local: sin conexión a la nube.');return false}
  let a=S.remote.as.find(x=>x.group_id===g&&x.id===sub.id);
  if(!a){console.warn('Ajuste solo local: sin assignment en la nube.');return null}
  return await cloudSetSetting('cols_'+a.id,JSON.stringify(columnConfigOf(sub)));
}
// Aplica la config de columnas de la nube a las materias (al cargar).
function applyColumnConfigs(settings){
  (settings||[]).forEach(x=>{
    let m=/^cols_(\d+)$/.exec(x.key);if(!m)return;
    let cfg;try{cfg=JSON.parse(x.value)}catch(e){return}
    if(!cfg||typeof cfg!=='object')return;
    let asg=(S.remote&&S.remote.as||[]).find(a=>a.id===+m[1]);if(!asg)return;
    let G=S.groups[asg.group_id];if(!G)return;
    let sub=G.subjects.find(s=>s.id===asg.id);if(!sub)return;
    if(Number.isInteger(cfg.a))sub.activities=cfg.a;
    if(Number.isInteger(cfg.p))sub.projects=cfg.p;
    if(Number.isInteger(cfg.pr))sub.practices=cfg.pr;
    if(Array.isArray(cfg.an))sub.activityNames=cfg.an;
    if(Array.isArray(cfg.pn))sub.projectNames=cfg.pn;
    if(Array.isArray(cfg.prn))sub.practiceNames=cfg.prn;
  });
  // T102: materias sin config guardada toman el valor por defecto (1 práctica en Educación Física de Antonio, 0 en las demás).
  Object.values(S.groups||{}).forEach(G=>(G.subjects||[]).forEach(s=>{if(s.practices==null){s.practices=defaultPractices(s);if(s.practices>0&&!Array.isArray(s.practiceNames))s.practiceNames=['Práctica 1']}}));
}
// Sube a la nube la config que solo existe en este dispositivo (primera
// carga tras el cambio): lo que cada maestro ya nombró en su teléfono.
// Solo sube lo que la nube no tiene: nombres, o conteos que difieren.
async function uploadMissingColumnConfigs(localCols,settings){
  let have=new Set((settings||[]).map(x=>x.key));
  for(let [id,cfg] of Object.entries(localCols)){
    let key='cols_'+id;
    if(have.has(key))continue;
    let asg=(S.remote&&S.remote.as||[]).find(a=>a.id===+id);
    let ownG=asg&&S.groups[asg.group_id],ownSub=ownG&&ownG.subjects.find(s=>s.id===+id);
    if(!ownSub||!canEditSubject(asg.group_id,ownSub.name))continue; // T61: solo el dueño sube su config
    if(defaultPractices(ownSub)>0&&(cfg.pr||0)===0){cfg.pr=1;if(!Array.isArray(cfg.prn)||!cfg.prn.some(Boolean))cfg.prn=['Práctica 1']}
    let hasNames=(cfg.an||[]).some(Boolean)||(cfg.pn||[]).some(Boolean);
    let countsDiffer=asg&&(cfg.a!==asg.activity_count||cfg.p!==asg.project_count);
    if(!hasNames&&!countsDiffer)continue;
    try{let ok=await cloudSetSetting(key,JSON.stringify(cfg));if(ok===false)enqueueOp('setting',{key,value:JSON.stringify(cfg)})}catch(e){enqueueOp('setting',{key,value:JSON.stringify(cfg)})}
  }
}
// Sincroniza un registro de calificaciones con la nube. Devuelve null
// si no aplica (sin nube o sin enrollment/assignment), true si se guardó
// y false si falló la red. La usa el listener de .grade y removeColumn().
async function cloudSaveGrade(g,subName,term,st){if(!API||!S.remote)return null;let en=S.remote.es.find(x=>x.group_id===g&&x.student_id===st.id),sub=S.groups[g].subjects.find(x=>x.name===subName),a=sub?S.remote.as.find(x=>x.group_id===g&&x.id===sub.id):null;if(!en||!a)return null;let r=gen(g,subName,term,st);try{await cloud('grades','on_conflict=enrollment_id,assignment_id,term_id',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({enrollment_id:en.id,assignment_id:a.id,term_id:term,activity_scores:r.a,project_scores:r.p,practice_scores:r.pr,exam_score:r.ex})});return true}catch(err){return false}}
document.addEventListener('change',async e=>{if(!API||!e.target.matches('.grade')||!canEditSubject(selected.g,selected.sub))return;let st=S.groups[selected.g].students.find(x=>x.id===e.target.dataset.id);if(!st||st.status!=='activo')return;let ok=await cloudSaveGrade(selected.g,selected.sub,S.active,st);if(ok===false)enqueueOp('grade',{g:selected.g,sub:selected.sub,term:S.active,studentNo:st.no})});
function gradeKey(g,sub,t,id){return `${g}|${sub}|${t}|${id}`};
// T2/T3 empiezan VACÍOS: si no hay registro real en la nube, no se
// inventa ninguna calificación (antes gen() prellenaba actividades,
// proyectos y examen con valores demo). Cada maestro agrega sus
// actividades y proyectos uno por uno. T1 conserva su fallback por
// componentes para los alumnos sin final T1 en Supabase.
function gen(g,sub,t,stu){let k=gradeKey(g,sub,t,stu.id);if(S.grades[k])return S.grades[k];if(t!==1){let r={a:Array(10).fill(null),p:[null,null],pr:Array(10).fill(null),ex:null,_demo:true};S.grades[k]=r;return r}let base=5+((stu.no*7+g*3+sub.length)%48)/10;let a=Array.from({length:10},(_,i)=>i<6+(stu.no%4)?Math.min(10,+(base+((i%3)-1)*.35).toFixed(1)):null);let p=[+(base+.2).toFixed(1),stu.no%3?+(base-.15).toFixed(1):null];let ex=+(base+((stu.no%4)-1)*.3).toFixed(1);let r={a,p,pr:Array(10).fill(null),ex,_demo:true};S.grades[k]=r;return r}
function calc(r,conf){let av=x=>{let y=x.filter(v=>v!==null&&v!==undefined&&v!=='');return y.length?y.reduce((a,b)=>a+Number(b),0)/y.length:0};let nPr=conf.practices||0,a=av(r.a.slice(0,conf.activities)),p=av(r.p.slice(0,conf.projects)),pr=av((r.pr||[]).slice(0,nPr)),e=r.ex==null?0:Number(r.ex),raw=nPr>0?a*.3+pr*.3+e*.3+p*.1:a*.5+p*.2+e*.3,official=Math.max(5,Math.min(10,Math.round(raw)));let hasA=r.a.slice(0,conf.activities).some(v=>v!==null&&v!==undefined&&v!==''),hasP=r.p.slice(0,conf.projects).some(v=>v!==null&&v!==undefined&&v!==''),hasPr=(r.pr||[]).slice(0,nPr).some(v=>v!==null&&v!==undefined&&v!==''),hasE=r.ex!=null,w=nPr>0?(hasA?.3:0)+(hasPr?.3:0)+(hasE?.3:0)+(hasP?.1:0):(hasA?.5:0)+(hasP?.2:0)+(hasE?.3:0),capAvg=w>0?(nPr>0?((hasA?a*.3:0)+(hasPr?pr*.3:0)+(hasE?e*.3:0)+(hasP?p*.1:0))/w:((hasA?a*.5:0)+(hasP?p*.2:0)+(hasE?e*.3:0))/w):0,canAvg=nPr>0?hasA&&hasPr&&hasP&&hasE:hasA&&hasP&&hasE;return {a,p,pr,e,raw,official,critical:canAvg&&raw<5.5,preventive:canAvg&&capAvg<5.5,empty:!hasValues(r),capAvg,canAvg};}
// T1 BLOQUEADO: solo el promedio final de la hoja, sin recalcular. Los
// finales viven en Supabase (tabla t1_finales) y se piden una vez por
// arranque con el token de sesión (RPC get_t1_finales); nunca viajan en
// archivos del sitio. Si la RPC falla o no hay sesión, se conserva el
// mapa local ya guardado y, si no hay, displayGrade cae al cálculo por
// componentes como antes.
// La clave es `${g}|${materia}|1|${noLista}` para que funcione con ids locales (g1s1) y de nube.
function t1FinalKey(g,sub,no){return `${g}|${sub}|1|${no}`}
function t1Final(g,sub,stu){let f=S.t1Finals&&S.t1Finals[t1FinalKey(g,sub,stu.no)];return (typeof f==='number'&&isFinite(f))?f:null}
async function loadT1Finals(){try{let tok=S.session&&S.session.token;if(!API||!tok)return;let rows=await rpc('get_t1_finales',{p_token:tok});if(!Array.isArray(rows)||!rows.length)return;let m={};rows.forEach(r=>{let f=r.final===null||r.final===undefined?null:Number(r.final);m[t1FinalKey(r.g,r.sub,r.no)]=(f!==null&&isFinite(f))?f:null});S.t1Finals=m;save();render()}catch(e){console.warn('No se pudieron cargar los finales T1',e)}}
// Calificación a mostrar: en T1 es el final de la hoja; en T2/T3 el cálculo por componentes.
// Si un alumno/materia no tiene final en T1, se cae al cálculo como antes.
function displayGrade(g,sub,t,stu){let r=gen(g,sub,t,stu),c=calc(r,S.groups[g].subjects.find(x=>x.name===sub));if(t===1){let f=t1Final(g,sub,stu);if(f!==null)c={...c,raw:f,official:Math.max(5,Math.min(10,Math.round(f))),critical:f<5.5,preventive:false,final:true}}return {r,c}}
// Validación al capturar (T2/T3; T1 es solo lectura y no llega aquí):
// rango 5–10, cambio grande (decimal ±2.0) y riesgo nuevo (Crítico).
// Recibe el input para marcarlo en rojo mientras se confirma. Devuelve
// {accept, value, oldVal, noChange, wasCrit, newCrit}. Aplica el valor
// tentativamente en r y lo revierte si se cancela el cambio grande.
// El 0 NO es válido (vacío = sin capturar); SOLO el punto es separador
// decimal ("8.5" vale, "8,5" NO es un número válido y se restaura).
// T113: en actividades, prácticas y proyectos el redondeo es SOLO de
// muestra: se puede teclear decimal sin error, se guarda el decimal exacto
// (cuenta exacto en el promedio) y la celda muestra el entero redondeado
// (Math.round, .5 hacia arriba). El examen se guarda y se muestra exacto.
// Entrar y salir de una celda que muestra redondeado sin teclear no
// reescribe el decimal guardado ni genera bitácora.
function validateGradeValue(st,sub,r,field,idx,input){
  let oldVal=field==='ex'?r.ex:r[field][idx];if(oldVal===undefined)oldVal=null;
  let raw=String(input.value==null?'':input.value).trim();
  let num;
  if(raw===''){num=null}
  else{
    num=Number(raw);
    if(!isFinite(num)){alert('El valor "'+input.value+'" no es un número. Escribe un número de 5 a 10 o deja la celda vacía.');return {accept:false,oldVal}}
    if(num<5||num>10){
      input.classList.add('invalid');
      let ok=confirm('El valor '+num+' está fuera del rango permitido (5–10).\n¿Guardarlo de todos modos para '+st.name+' en '+sub.name+'?');
      input.classList.remove('invalid');
      if(!ok)return {accept:false,oldVal};
    }
  }
  input.value=num===null?'':String(field==='ex'?num:Math.round(num));
  if(num===oldVal||(field!=='ex'&&num!==null&&oldVal!==null&&num===Math.round(oldVal)))return {accept:true,value:oldVal,oldVal,noChange:true,wasCrit:false,newCrit:false};
  let had=hasValues(r),oldRaw=had?calc(r,sub).raw:null,wasCrit=had?calc(r,sub).critical:false;
  if(field==='ex')r.ex=num;else{if(!Array.isArray(r[field]))r[field]=Array(10).fill(null);r[field][idx]=num}
  let newCrit=calc(r,sub).critical;
  if(had){
    let newRaw=calc(r,sub).raw;
    if(Math.abs(newRaw-oldRaw)>=2.0){
      if(!confirm('El promedio de '+st.name+' en '+sub.name+' pasa de '+oldRaw.toFixed(2)+' a '+newRaw.toFixed(2)+'.\n¿Guardar este cambio?')){
        if(field==='ex')r.ex=oldVal;else r[field][idx]=oldVal;
        return {accept:false,oldVal};
      }
    }
  }
  return {accept:true,value:num,oldVal,wasCrit,newCrit};
}
// T106: pegar desde Excel/Google Sheets (una columna o un bloque) en la
// captura, como en una hoja de cálculo. El texto viene en TSV (filas por
// salto de línea, columnas por tabulador). Devuelve true si interceptó el
// pegado (varios valores) y false si es un solo valor, para que el navegador
// haga el pegado normal en la celda. Las filas se mapean contra la lista
// completa del grupo en orden de número de lista: un alumno de baja no se
// pinta en la cuadrícula, pero su renglón sí consume su fila del pegado para
// que la alineación no se corra. Una sola confirmación con el resumen; sin
// eventos 'change' sintéticos (sería un render y una petición por celda):
// se muta en bloque, bitácora por celda cambiada, una subida por alumno y
// un solo render al final.
function pasteGrades(input,text){
  let rows=String(text==null?'':text).replace(/\r\n?/g,'\n').split('\n').map(r=>r.split('\t'));
  while(rows.length&&rows[rows.length-1].length===1&&rows[rows.length-1][0].trim()==='')rows.pop();
  let nCols=rows.reduce((m,r)=>Math.max(m,r.length),0);
  if(rows.length<=1&&nCols<=1)return false;
  // Guardas iguales que el onchange de .grade.
  if(!canEditSubject(selected.g,selected.sub)||S.active===1||input.disabled)return true;
  let g=selected.g,G=S.groups[g],sub=G.subjects.find(x=>x.name===selected.sub);
  if(!sub)return true;
  let sts=G.students.slice().sort((a,b)=>a.no-b.no);
  let startRow=sts.findIndex(x=>String(x.id)===String(input.dataset.id));
  if(startRow<0||sts[startRow].status!=='activo')return true;
  // Orden de columnas = el visible en la cuadrícula (primer renglón del DOM);
  // sin DOM (pruebas) se deriva de la configuración de la materia.
  let cols=[],dom=$$('.grade');
  if(dom.length){let firstId=dom[0].dataset.id;dom.filter(x=>x.dataset.id===firstId).forEach(x=>cols.push({field:x.dataset.field,i:+x.dataset.i}))}
  if(!cols.length){for(let i=0;i<sub.activities;i++)cols.push({field:'a',i});for(let i=0;i<(sub.practices||0);i++)cols.push({field:'pr',i});for(let i=0;i<sub.projects;i++)cols.push({field:'p',i});cols.push({field:'ex',i:0})}
  let startCol=cols.findIndex(c=>c.field===input.dataset.field&&c.i===+input.dataset.i);
  if(startCol<0)return true;
  let plan=[],omit={invalid:0,baja:0,overflow:0},applied=0,blanksClear=0;
  rows.forEach((cells,r)=>{
    let st=sts[startRow+r];
    cells.forEach((raw,c)=>{
      let col=cols[startCol+c];
      if(!st||!col){omit.overflow++;return}
      if(st.status!=='activo'){omit.baja++;return}
      // Decimal con coma (Sheets en español) → punto; vacío limpia la celda.
      let v=String(raw).trim().replace(',','.'),num;
      if(v==='')num=null;
      else{num=Number(v);if(!isFinite(num)||num<5||num>10){omit.invalid++;return}}
      let rec=S.grades[gradeKey(g,sub.name,S.active,st.id)];
      let oldVal=rec?(col.field==='ex'?rec.ex:rec[col.field][col.i]):null;
      if(oldVal===undefined)oldVal=null;
      plan.push({st,field:col.field,i:col.i,oldVal,num});
      applied++;
      if(num===null&&oldVal!==null)blanksClear++;
    });
  });
  let omitted=omit.invalid+omit.baja+omit.overflow;
  if(!applied){alert('No hay calificaciones válidas para pegar en ese bloque.');return true}
  let colName=c=>c.field==='ex'?'Examen':c.field==='a'?((sub.activityNames&&sub.activityNames[c.i])||('Actividad '+(c.i+1))):c.field==='pr'?((sub.practiceNames&&sub.practiceNames[c.i])||('Práctica '+(c.i+1))):((sub.projectNames&&sub.projectNames[c.i])||('Proyecto '+(c.i+1)));
  let st0=sts[startRow];
  // T107: aviso fuerte si las cantidades no coinciden (así nacían los
  // desfases con Excel): filas pegadas vs alumnos restantes en la lista
  // completa desde el renglón de inicio.
  let pastedRows=rows.length,remaining=sts.length-startRow,countMsg='';
  if(pastedRows>remaining){let extra=pastedRows-remaining;countMsg='⚠️ No coinciden las cantidades: copiaste '+pastedRows+' valores pero desde '+st0.name+' quedan '+remaining+' alumnos. '+(extra===1?'Sobra 1 valor que NO se escribirá':'Sobran '+extra+' valores que NO se escribirán')+'. Revisa que tu Excel tenga la misma lista que la plataforma antes de continuar.\n'}
  else if(pastedRows<remaining){let missing=remaining-pastedRows;countMsg='⚠️ No coinciden las cantidades: copiaste '+pastedRows+' valores y quedan '+remaining+' alumnos. '+(missing===1?'1 alumno quedará':missing+' alumnos quedarán')+' sin calificación en esta columna.\n'}
  else countMsg='✓ La lista coincide exactamente: '+pastedRows+' valores para los '+remaining+' alumnos restantes.\n';
  let msg=countMsg+'Pegar en '+sub.name+' (Grupo '+g+'): se escribirán '+applied+' calificaciones desde '+st0.name+' (No. '+st0.no+'), columna '+colName(cols[startCol])+', hacia abajo'+(nCols>1?' y a la derecha':'')+'.';
  if(omitted){let parts=[];if(omit.invalid)parts.push(omit.invalid+' no válida'+(omit.invalid===1?'':'s')+' (fuera de 5–10 o no es número)');if(omit.baja)parts.push(omit.baja+' de alumno de baja');if(omit.overflow)parts.push(omit.overflow+' que no cupo'+(omit.overflow===1?'':'n'));msg+='\nSe omitirán '+omitted+': '+parts.join(', ')+'.'}
  if(blanksClear)msg+='\n'+blanksClear+' celda'+(blanksClear===1?'':'s')+' en blanco borrará'+(blanksClear===1?'':'n')+' la calificación actual.';
  msg+='\n¿Aplicar el pegado?';
  if(!confirm(msg))return true;
  let affected=new Map();
  plan.forEach(p=>{
    if(p.oldVal===p.num)return;
    let rec=gen(g,sub.name,S.active,p.st);
    if(p.field==='ex')rec.ex=p.num;else{if(!Array.isArray(rec[p.field]))rec[p.field]=Array(10).fill(null);rec[p.field][p.i]=p.num}
    delete rec._demo;
    logGradeChange(p.st,sub,p.field,p.i,p.oldVal,p.num);
    affected.set(p.st.id,p.st);
  });
  capConfirmMsg=null;
  save();
  // Foco en la celda siguiente al bloque (mismo alumno activo bajo el pegado,
  // columna de inicio); si no hay siguiente, en la celda de inicio.
  let focusSt=st0;
  for(let r=startRow+rows.length;r<sts.length;r++){if(sts[r].status==='activo'){focusSt=sts[r];break}}
  pendingGradeFocus={id:String(focusSt.id),field:cols[startCol].field,i:String(cols[startCol].i)};
  render();
  affected.forEach(st=>{Promise.resolve(cloudSaveGrade(g,sub.name,S.active,st)).then(ok=>{if(ok===false)enqueueOp('grade',{g,sub:sub.name,term:S.active,studentNo:st.no})}).catch(()=>enqueueOp('grade',{g,sub:sub.name,term:S.active,studentNo:st.no}))});
  return true;
}
// Informe anual provisional: promedio en vivo de los trimestres con datos.
// T1 aporta su final de hoja; T2/T3, su decimal calculado (fórmula 50/20/30).
// Un trimestre sin datos no se cuenta (no es 0). No se guarda nada en la nube:
// los registros generados por gen() llevan _demo y no cuentan como captura real.
function officialOf(raw){return Math.max(5,Math.min(10,Math.round(raw)))}
function hasValues(r){let h=v=>v!==null&&v!==undefined&&v!=='';return (Array.isArray(r.a)&&r.a.some(h))||(Array.isArray(r.p)&&r.p.some(h))||(Array.isArray(r.pr)&&r.pr.some(h))||h(r.ex)}
function termAnnual(g,sub,t,stu){let conf=S.groups[g].subjects.find(x=>x.name===sub);if(t===1){let f=t1Final(g,sub,stu);if(f!==null)return {raw:f,official:officialOf(f)};let rec=S.grades[gradeKey(g,sub,1,stu.id)];if(rec&&!rec._demo&&hasValues(rec)){let c=calc(rec,conf);return {raw:c.raw,official:c.official}}return null}let rec=S.grades[gradeKey(g,sub,t,stu.id)];if(rec&&!rec._demo&&hasValues(rec)){let c=calc(rec,conf);return {raw:c.raw,official:c.official}}return null}
function annualFor(g,sub,stu){let terms=[];for(let t=1;t<=3;t++){let tr=termAnnual(g,sub,t,stu);if(tr)terms.push({t,raw:tr.raw})}if(!terms.length)return null;let raw=terms.reduce((a,x)=>a+x.raw,0)/terms.length;return {raw,official:officialOf(raw),terms:terms.map(x=>x.t)}}
function annualReport(){let gs=availableGroups(),g=gs.includes(String(selected.g))?selected.g:+gs[0],G=S.groups[g],subs=G.subjects.filter(x=>S.role==='director'||S.role==='administracion'||S.role==='inspector'||S.role==='planta'||normName(x.teacher)===normName(S.actor)),sts=G.students.filter(x=>x.status==='activo'),rows=sts.map(st=>{let cells=subs.map(sub=>{let an=annualFor(g,sub.name,st);return an?`<td><b>${an.raw.toFixed(2)}</b> (${an.official})<small>${an.terms.map(t=>'T'+t).join('+')}</small></td>`:'<td>—</td>'}).join('');return `<tr${st.support?' class="support-row"':''}><td>${st.no}</td><td>${studentLink(st,g)} ${supportBadge(st)}</td>${cells}</tr>`}).join(''),withAnnual=sts.filter(st=>subs.some(sub=>annualFor(g,sub.name,st))).length;return `<section class="panel"><div class="panel-head"><div><h2>Informe anual provisional · ${G.name}</h2><span>${withAnnual} de ${sts.length} alumnos con anual en al menos una materia · T1 = final de hoja · T2/T3 = decimal calculado</span></div></div><div class="filter"><label>Grupo<select id="annual-group">${gs.map(x=>`<option ${+x===g?'selected':''} value="${x}">Grupo ${x}</option>`).join('')}</select></label><span>Provisional: se recalcula en vivo con cada captura de T2 y T3. Un trimestre sin datos no entra en el promedio. El oficial es ROUND del decimal, entre 5 y 10.</span></div><div class="table-wrap"><table><thead><tr><th>#</th><th>Alumno</th>${subs.map(s=>`<th>${escHtml(s.name)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div></section>`}
function showAnnual(){let el=$('#annual-result');if(!el)return;el.innerHTML=annualReport();let sel=$('#annual-group');if(sel)sel.onchange=e=>{selected.g=+e.target.value;showAnnual()}}
function activityLabel(sub,i){return (sub.activityNames&&sub.activityNames[i])||('A'+(i+1))}
function activityLabels(sub){return Array.from({length:sub.activities},(_,i)=>activityLabel(sub,i))}
function ensureActivityNames(sub){if(!Array.isArray(sub.activityNames))sub.activityNames=[];while(sub.activityNames.length<sub.activities)sub.activityNames.push(null);return sub.activityNames}
function projectLabel(sub,i){return (sub.projectNames&&sub.projectNames[i])||('P'+(i+1))}
function projectLabels(sub){return Array.from({length:sub.projects},(_,i)=>projectLabel(sub,i))}
function practiceLabel(sub,i){return (sub.practiceNames&&sub.practiceNames[i])||('Pr'+(i+1))}
function practiceLabels(sub){return Array.from({length:sub.practices||0},(_,i)=>practiceLabel(sub,i))}
function ensurePracticeNames(sub){if(!Array.isArray(sub.practiceNames))sub.practiceNames=[];while(sub.practiceNames.length<(sub.practices||0))sub.practiceNames.push(null);return sub.practiceNames}
function practiceHeaderFor(sub,i){let n=sub&&sub.practiceNames&&sub.practiceNames[i];return n||('Práctica '+(i+1))}
// T102: solo Antonio (teacherId 3) lleva prácticas en Educación Física: 1 columna por defecto.
function defaultPractices(sub){return sub&&sub.teacherId===3&&sub.name==='Educación Física'?1:0}
function pendingPractices(g,sub,sts){let n=0;for(let i=0;i<(sub.practices||0);i++){let name=sub.practiceNames&&sub.practiceNames[i];if(!name)continue;if(!sts.some(st=>{let v=gen(g,sub.name,S.active,st).pr;return Array.isArray(v)&&v[i]!==null&&v[i]!==undefined&&v[i]!==''}))n++}return n}
function ensureProjectNames(sub){if(!Array.isArray(sub.projectNames))sub.projectNames=[];while(sub.projectNames.length<sub.projects)sub.projectNames.push(null);return sub.projectNames}
function capturedActivities(g,sub,sts){let n=0;for(let i=0;i<sub.activities;i++){if(sts.some(st=>{let v=gen(g,sub.name,S.active,st).a;return Array.isArray(v)&&v[i]!==null&&v[i]!==undefined&&v[i]!==''}))n++}return n}
function fullyCaptured(g,sub,sts,kind){let n=0,count=kind==='a'?sub.activities:kind==='pr'?(sub.practices||0):sub.projects;for(let i=0;i<count;i++){if(sts.length&&sts.every(st=>{let v=gen(g,sub.name,S.active,st)[kind];return Array.isArray(v)&&v[i]!==null&&v[i]!==undefined&&v[i]!==''}))n++}return n}
function pendingActivities(g,sub,sts){let n=0;for(let i=0;i<sub.activities;i++){let name=sub.activityNames&&sub.activityNames[i];if(!name)continue;if(!sts.some(st=>{let v=gen(g,sub.name,S.active,st).a;return Array.isArray(v)&&v[i]!==null&&v[i]!==undefined&&v[i]!==''}))n++}return n}
function activityHeader(i){let names=new Set();Object.values(S.groups).forEach(G=>G.subjects.forEach(s=>{let n=s.activityNames&&s.activityNames[i];if(n)names.add(n)}));return names.size===1?[...names][0]:'Actividad '+(i+1)}
// T52: en el archivo de un solo grupo+materia el encabezado lleva el nombre propio de la actividad de esa materia (si lo tiene); si no, "Actividad N".
function activityHeaderFor(sub,i){let n=sub&&sub.activityNames&&sub.activityNames[i];return n||('Actividad '+(i+1))}
function save(){localStorage.setItem('evalua26',JSON.stringify(S));}
// ---- Modo sin conexión (v9): cola de sincronización (outbox) ----
// Cuando una operación de nube falla por falta de señal, queda en una
// cola en localStorage y se reintenta sola al volver la señal (evento
// 'online', al arrancar con conexión y con el botón "Sincronizar
// ahora"). Las operaciones se ejecutan en orden y solo se borran de la
// cola cuando tienen éxito. Los choques son casi imposibles (cada
// maestro solo edita sus materias; la asistencia solo la llena el
// maestro de planta): gana el último cambio y queda en la bitácora.
// Al reintentar se leen los datos ACTUALES (no la foto del momento del
// fallo), así que un cambio posterior no se pisa con uno viejo.
const OUTBOX_KEY='evalua26-outbox';
let OUTBOX=[];try{OUTBOX=JSON.parse(localStorage.getItem(OUTBOX_KEY)||'[]')}catch(e){OUTBOX=[]}
if(!Array.isArray(OUTBOX))OUTBOX=[];
function saveOutbox(){try{localStorage.setItem(OUTBOX_KEY,JSON.stringify(OUTBOX))}catch(e){console.warn('No se pudo guardar la cola de sincronización',e)}}
// Clave de deduplicación: para operaciones idempotentes con los mismos
// datos solo queda la última (gana el último cambio).
function opKey(kind,a){
  if(kind==='grade')return 'grade|'+a.g+'|'+a.sub+'|'+a.term+'|'+a.studentNo;
  if(kind==='attendance')return 'att|'+a.g+'|'+a.date;
  if(kind==='support')return 'support|'+a.g+'|'+a.studentId;
  if(kind==='withdraw')return 'withdraw|'+a.g+'|'+a.studentId;
  if(kind==='rename')return 'rename|'+a.g+'|'+a.studentId;
  if(kind==='listno')return 'listno|'+a.g+'|'+a.studentId;
  if(kind==='student-del')return 'student-del|'+a.g+'|'+a.studentId;
  if(kind==='student-archive')return 'student-archive|'+a.snapshot.student.id+'|'+a.snapshot.deleted_at;
  if(kind==='student-restore')return 'student-restore|'+a.snapshot.student.id;
  if(kind==='archive-mark')return 'archive-mark|'+a.studentId;
  if(kind==='call')return 'call|'+a.rec.student_id+'|'+a.rec.date;
  if(kind==='call-del')return 'call-del|'+a.studentId+'|'+a.date;
  if(kind==='phone')return 'phone|'+a.studentId+'|'+a.phone;
  if(kind==='phone-edit')return 'phone-edit|'+a.id;
  if(kind==='phone-del')return 'phone-del|'+a.id;
  if(kind==='setting')return 'setting|'+a.key;
  if(kind==='settings')return 'settings|'+a.g+'|'+a.sub;
  return null;
}
function enqueueOp(kind,args){
  if(!API)return null;
  let key=opKey(kind,args);
  let ex=key?OUTBOX.find(o=>o.key===key):null;
  if(ex){ex.args=args;ex.ts=Date.now();saveOutbox();render();return ex}
  let op={id:'op'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),kind,args,ts:Date.now()};
  if(key)op.key=key;
  OUTBOX.push(op);saveOutbox();render();return op;
}
function removeOp(id){let i=OUTBOX.findIndex(o=>o.id===id);if(i>=0){OUTBOX.splice(i,1);saveOutbox();render()}}
// Al cambiar el id local de un alumno por su id real de la nube, las
// calificaciones, la asistencia y las incidencias guardadas con el id
// local se migran al id nuevo para no quedar huérfanas.
function migrateStudentId(g,oldId,newId){
  if(!oldId||oldId===newId)return;
  Object.keys(S.grades).forEach(k=>{let p=k.split('|');if(+p[0]===+g&&p[3]===String(oldId)){S.grades[k.slice(0,k.lastIndexOf('|')+1)+newId]=S.grades[k];delete S.grades[k]}});
  Object.values(S.attendance||{}).forEach(c=>{if(c.rows&&c.rows[oldId]!==undefined){c.rows[newId]=c.rows[oldId];delete c.rows[oldId]}});
  Object.values(S.attendanceAll||{}).forEach(list=>list.forEach(r=>{if(String(r.student_id)===String(oldId))r.student_id=newId}));
  (S.attendanceToday||[]).forEach(r=>{if(String(r.student_id)===String(oldId))r.student_id=newId});
  if(S.incidents&&S.incidents[oldId]){S.incidents[newId]=S.incidents[oldId];delete S.incidents[oldId]}
  save();
}
// Id local para un alta nueva (T25): el número de lista es max+1, y el
// sufijo del id se sube mientras 'g{g}s{n}' ya esté usado en algún registro
// local (alumnos, calificaciones, asistencia o incidencias), para que un id
// de un alumno borrado no se reutilice mientras queden restos suyos.
function nextLocalStudentId(g){
  let G=S.groups[g];let no=Math.max(0,...G.students.map(x=>x.no))+1;
  let used=new Set(G.students.map(x=>String(x.id)));
  Object.keys(S.grades||{}).forEach(k=>{let p=k.split('|');if(+p[0]===+g)used.add(String(p[3]))});
  Object.values(S.attendance||{}).forEach(c=>{if(c.rows)Object.keys(c.rows).forEach(id=>used.add(String(id)))});
  (S.attendanceAll[g]||[]).forEach(r=>used.add(String(r.student_id)));
  (S.attendanceToday||[]).forEach(r=>{if(r.group_no===+g)used.add(String(r.student_id))});
  Object.keys(S.incidents||{}).forEach(id=>used.add(String(id)));
  let n=no;while(used.has(`g${g}s${n}`))n++;
  return {no,id:`g${g}s${n}`};
}
async function ensureRemoteEnrollment(g,studentId,no){
  if(!S.remote)return null;
  let en=S.remote.es.find(x=>x.group_id===g&&x.student_id===studentId);
  if(en)return en;
  let rows=await cloud('enrollments',`select=*&group_id=eq.${g}&student_id=eq.${encodeURIComponent(studentId)}`);
  if(rows&&rows[0]){S.remote.es.push(rows[0]);return rows[0]}
  let created=await cloud('enrollments','',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify({group_id:g,student_id:studentId,list_number:no,status:'active'})});
  let row=Array.isArray(created)?created[0]:created;
  if(row)S.remote.es.push(row);
  return row;
}
// Un aviso pendiente se muestra con id temporal; al sincronizarse se
// reemplaza por el registro real de la nube.
function replaceTempNotice(op,row){
  if(!row)return;
  S.notices=(S.notices||[]).filter(n=>n.id!=='tmp-'+op.id);
  if(!S.notices.some(n=>n.id===row.id))S.notices=[row,...S.notices];
  save();
}
async function runOp(op){
  let a=op.args||{};
  try{
    switch(op.kind){
      case 'grade':{
        if(!API||!S.remote)return false;
        if(!canEditSubject(a.g,a.sub))return true; // T61: la calificación de otro maestro se descarta, no se sincroniza
        let G=S.groups[a.g];if(!G)return true;
        let st=G.students.find(x=>x.no===a.studentNo);if(!st)return true;
        if(st.status!=='activo')return true; // dado de baja después de encolar: la calificación ya no aplica, se descarta
        let ok=await cloudSaveGrade(a.g,a.sub,a.term,st);
        return ok!==false; // null = no aplica (sin enrollment): se descarta
      }
      case 'attendance':{
        let c=(S.attendance||{})[attKey(a.g,a.date)];if(!c)return true;
        let G=S.groups[a.g];if(!G)return true;
        let rows=Object.entries(attRowsMap(a.g,a.date)).map(([id,status])=>({id,name:(G.students.find(x=>x.id===id)||{}).name||'',status}));
        let ok=await cloudSaveAttendance(a.g,a.date,rows);
        if(ok){c.saved=true;save()} // T55: el reintento exitoso limpia el borrador
        return ok;
      }
      case 'incident':return await cloudAddIncident(a.rec);
      case 'call':{let ok=await cloudUpsertCall(a.rec);return ok!==false}
      case 'call-del':return await cloudDeleteCall(a.studentId,a.date);
      case 'phone':{let r=await cloudAddPhone(a.studentId,a.phone,a.label);if(r&&r.id){let list=(S.phones||{})[a.studentId]||[];let t=list.find(x=>String(x.id)===String(a.tmpId));if(t){t.id=r.id;save()}}return r!==false}
      case 'phone-edit':{let ok=await cloudUpdatePhone(a.id,a.phone,a.label);return ok!==false}
      case 'phone-del':{let ok=await cloudDeletePhone(a.id);return ok!==false}
      case 'notice':{
        let existing=null;
        try{existing=await cloud('notices','select=id,text,author_name&active=eq.true&order=created_at.desc&limit=100')}catch(e){return false}
        let dup=(existing||[]).find(n=>n.text===a.text&&normName(n.author_name)===normName(S.actor));
        if(dup){replaceTempNotice(op,dup);return true}
        let r=await cloudAddNotice(a.text);
        if(!r)return false;
        replaceTempNotice(op,r);return true;
      }
      case 'notice-del':return await cloudDeleteNotice(a.id);
      case 'setting':{
        // T61: una config de columnas (cols_<id>) de otro maestro se descarta; otras claves (trimestre, fechas) pasan.
        let m=/^cols_(\d+)$/.exec(a.key||'');
        if(m){let asg=(S.remote&&S.remote.as||[]).find(x=>x.id===+m[1]);let ownG=asg&&S.groups[asg.group_id];let ownSub=ownG&&ownG.subjects.find(s=>s.id===+m[1]);if(!ownSub||!canEditSubject(asg.group_id,ownSub.name))return true;}
        return await cloudSetSetting(a.key,a.value);
      }
      case 'settings':{
        if(!API||!S.remote)return false;
        let G=S.groups[a.g];if(!G)return true;
        let sub=G.subjects.find(x=>x.name===a.sub);if(!sub||!sub.id)return true;
        let ok=await cloudSettings(a.g,sub);
        return ok!==false;
      }
      case 'support':{let ok=await cloudSetSupport(a.g,a.studentId,a.support);return ok!==false}
      case 'withdraw':{let ok=await cloudWithdraw(a.g,a.studentId,a.status||'withdrawn');return ok!==false}
      case 'rename':{
        if(!API)return false;
        let G=S.groups[a.g];if(!G)return true;
        let st=G.students.find(x=>String(x.id)===String(a.studentId));if(!st)return true;
        return await cloudRenameStudent(st.id,a.name);
      }
      case 'listno':{let ok=await cloudSetListNumber(a.g,a.studentId,a.no);return ok!==false}
      case 'student-del':{return await cloudDeleteStudent(a.g,a.studentId,a.enrollmentId)}
      case 'student-archive':{let ok=await cloudArchiveStudent(a.snapshot);if(ok){S.archivedLocal=(S.archivedLocal||[]).filter(x=>!(x.snapshot.student.id===a.snapshot.student.id&&x.snapshot.deleted_at===a.snapshot.deleted_at));save()}return ok}
      case 'student-restore':{return await cloudRestoreStudent(a.snapshot,a.destGroup,a.destNo)}
      case 'archive-mark':{return await cloudMarkRestored(a.studentId,a.destGroup,a.destNo)}
      case 'student':{
        let found=null;
        try{found=await cloud('students','select=id&full_name=eq.'+encodeURIComponent(a.name))}catch(e){return false}
        let studentId=found&&found[0]&&found[0].id;
        if(!studentId){
          let r=await cloudAddStudent(a.g,a.name,a.no);
          if(!r)return false;
          studentId=r.studentId;
        }else{
          await ensureRemoteEnrollment(a.g,studentId,a.no);
        }
        let st=(S.groups[a.g]||{students:[]}).students.find(x=>x.no===a.no);
        if(st&&st.id!==studentId){migrateStudentId(a.g,st.id,studentId);st.id=studentId;save()}
        return true;
      }
      case 'log':return await cloudLogChange(a.entry);
      default:return true;
    }
  }catch(e){return false}
}

let flushing=false;
async function flushOutbox(){
  if(flushing||!API||!navigator.onLine||!OUTBOX.length)return;
  flushing=true;
  let done=0;
  try{
    // Cada operación se intenta una vez por pasada: una que falla no
    // bloquea a las demás; las que salen se quitan, las que fallan
    // quedan para la siguiente pasada (v10h).
    for(let op of [...OUTBOX]){
      let ok=false;
      try{ok=await runOp(op)}catch(e){ok=false}
      if(!ok){
        // T103 (v10ai): a los 3 intentos fallidos se descarta la
        // operación. Sin tope, una que la nube nunca acepta (p. ej. el
        // alta de alumno) bloqueaba la descarga de datos para siempre.
        op.tries=(op.tries||0)+1;
        if(op.tries>=3){console.warn('Operación descartada tras 3 intentos',op.kind,op.id);let i=OUTBOX.findIndex(o=>o.id===op.id);if(i>=0)OUTBOX.splice(i,1);done++;}
        continue;
      }
      let i=OUTBOX.findIndex(o=>o.id===op.id);
      if(i>=0)OUTBOX.splice(i,1);
      done++;
    }
    saveOutbox();
  }finally{
    // Se restablece siempre, aunque render() falle (v10h).
    flushing=false;
  }
  try{render()}catch(e){console.warn('No se pudo refrescar la pantalla tras sincronizar',e)}
  // Cola vaciada: refrescar desde la nube para traer lo de los demás.
  if(done&&!OUTBOX.length)loadCloud();
}
// Aviso de sincronización ELIMINADO (T19, 1 dic 2026, a pedido del
// usuario): syncBanner() ya no muestra nada en ningún estado. El motor
// sigue intacto — el outbox se vacía solo cada 60 s en segundo plano
// (ver el intervalo abajo) — solo ya no se avisa en pantalla.
function syncBanner(){return '';}
window.addEventListener('online',()=>{render();flushOutbox();refreshLive(true)});
window.addEventListener('offline',()=>{render()});
// T40: al volver a la pestaña o a la ventana, traer los datos más nuevos.
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshLive(true)});
window.addEventListener('focus',()=>refreshLive(true));
// Reintento automático cada 60 s (v10h r2): si hay pendientes y hay
// señal, se sincronizan solos sin picarle a nada. Se crea una sola vez
// al arrancar, fuera de render(). El guard con typeof evita romper
// entornos sin temporizador.
if(typeof setInterval==='function')setInterval(()=>{if(OUTBOX.length&&navigator.onLine)flushOutbox()},60000);
// T119: sin refresco automático por tiempo; solo al volver a la pestaña/ventana, recuperar señal o cambiar de sección. Al volver otro día se regresa a la página inicial con la fecha actual.
try{if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(e=>console.warn('Service worker no registrado',e))}}catch(e){console.warn('Service worker no soportado',e)}
function availableGroups(){if(S.role==='director'||S.role==='administracion'||S.role==='inspector')return Object.keys(S.groups);return Object.keys(S.groups).filter(g=>normName(S.groups[g].plant)===normName(S.actor)||S.groups[g].subjects.some(x=>normName(x.teacher)===normName(S.actor)));}
// Permiso de edición por ASIGNACIÓN (materia+grupo), no por grupo de
// planta: un docente edita solo las materias que imparte; su grupo de
// planta es de solo lectura salvo sus propias materias. Dirección edita
// todo; Administración e Inspector nunca editan.
function canEditSubject(g,subName){let G=S.groups[g],s=G&&G.subjects.find(x=>x.name===subName);return !!s&&normName(s.teacher)===normName(S.actor)}
function pill(txt,kind=''){return `<span class="pill ${kind}">${txt}</span>`};
function supportBadge(st){return st&&st.support?pill('Apoyo','support'):''}
function bajaBadge(st){return st&&st.status==='baja'?pill('Baja','baja'):''}
function nav(){return `<aside><div class="identity">${pill(roleLabel(S.role))}<strong>${escHtml(S.actor||'')}</strong>${S.session&&S.session.email?`<small>${escHtml(S.session.email)}</small>`:''}</div><button data-view="dashboard">✓ Asistencia</button>${canSeeCalls()?'<button data-view="calls">☎ Llamadas</button>':''}<button data-view="capture">▦ Calificaciones</button><button data-view="risk">⚠ Incidencias</button><button data-view="students">♙ Alumnos</button><button data-view="ranking">♕ Primeros lugares</button><button data-view="reports">⇩ Exportar</button>${(S.role==='director'||S.role==='administracion'||S.role==='inspector')?'<button data-view="log">≡ Bitácora</button>':''}${canSeeLinks()?'<button data-view="admin">🔑 Enlaces</button>':''}<a href="https://drive.google.com/drive/u/1/folders/1RNY1VfgSxVXTOVAkQsKUEnUgm9VwuD4G" target="_blank" rel="noopener">☁ Drive</a><div class="aside-bottom"><button id="logout" class="link">Cerrar sesión</button></div></aside>`}
function toolbar(){let opts=[1,2,3].map(t=>`<option ${t===S.active?'selected':''} value="${t}">Trimestre ${t}${t===1?' · cerrado':t===2?' · activo':' · futuro'}</option>`).join('');return `<header><div class="head-title"><b>${V==='dashboard'?'Asistencia':V==='calls'?'Llamadas':V==='capture'?'Calificaciones':V==='risk'?'Incidencias':V==='students'?'Gestión de alumnos':V==='ranking'?'Resultados y rankings':V==='log'?'Bitácora de cambios':V==='attendance'?'Asistencia diaria':V==='attweek'?'Faltas de la semana':V==='profile'?'Perfil del alumno':V==='attdetail'?'Detalle de faltas':V==='reports'?'Exportar':V==='admin'?'Enlaces':'Reportes e importación'}</b></div><div class="term"><select id="term">${opts}</select>${S.active===1?pill('Solo lectura','locked'):S.active===3?pill('Preparado','future'):isTermDateLocked()?pill('Captura cerrada','locked'):pill('Captura abierta','active')}<img class="school-logo" src="IMG_9123.png" alt="Escuela Secundaria No. 1"/><button id="logout-top">Cerrar sesión</button></div></header>`}
// Barra superior de pestañas (v10b, solo celular ≤900px): sustituye la
// hamburguesa con cajón de la v10. En escritorio manda la barra lateral.
function tabActive(v){if(v==='dashboard')return ['dashboard','attdetail','attweek'].includes(V);if(v==='students')return ['students','profile'].includes(V);return V===v}
function tabsBar(){
  let tabs=[['dashboard','✓ Asistencia'],['capture','▦ Calificaciones'],['risk','⚠ Incidencias'],['students','♙ Alumnos'],['ranking','♕ Primeros lugares'],['reports','⇩ Exportar']];
  if(canSeeCalls())tabs.splice(1,0,['calls','☎ Llamadas']);
  if(S.role==='director'||S.role==='administracion'||S.role==='inspector')tabs.push(['log','≡ Bitácora']);
  if(canSeeLinks())tabs.push(['admin','🔑 Enlaces']);
  return `<nav class="tab-bar">${tabs.map(([v,l])=>`<button data-view="${v}"${tabActive(v)?' class="active"':''}>${l}</button>`).join('')}<a href="https://drive.google.com/drive/u/1/folders/1RNY1VfgSxVXTOVAkQsKUEnUgm9VwuD4G" target="_blank" rel="noopener">☁ Drive</a></nav>`;
}
let V='dashboard';
// Vista de entrada (v10h r3): una sola pestaña "Asistencia" para todos
// los roles: la lista diaria (planta), el visor (docente) o el resumen
// (Dirección/Admin/Inspector), con el resto del panel debajo. Desde la
// T21 la barra lateral de escritorio refleja las mismas pestañas que la
// barra móvil; la vista 'attendance' ya no está enlazada en la
// navegación (la función se conserva como respaldo).
function homeView(){return 'dashboard'}
V=homeView();
// Avance de captura por docente (Dirección/Administración/Inspector):
// % de celdas capturadas por maestro y materia en el trimestre activo.
// T1 está cerrado y no cuenta: si el trimestre activo es 1, se mide T2.
// Una materia con 0 actividades y 0 proyectos es "Sin configurar".
function teacherProgress(){
  if(S.role!=='director'&&S.role!=='administracion'&&S.role!=='inspector')return '';
  let term=S.active===1?2:S.active;
  let byTeacher={};
  Object.entries(S.groups).forEach(([g,G])=>{
    let sts=G.students.filter(x=>x.status==='activo');
    G.subjects.forEach(sub=>{
      let t=sub.teacher||'Sin asignar';
      let configured=sub.activities>0||sub.projects>0;
      let expected=sts.length*(sub.activities+sub.projects+1);
      let filled=0;
      sts.forEach(st=>{
        let r=gen(+g,sub.name,term,st);
        for(let i=0;i<sub.activities;i++)if(r.a&&r.a[i]!==null&&r.a[i]!==undefined&&r.a[i]!=='')filled++;
        for(let i=0;i<sub.projects;i++)if(r.p&&r.p[i]!==null&&r.p[i]!==undefined&&r.p[i]!=='')filled++;
        if(r.ex!==null&&r.ex!==undefined&&r.ex!=='')filled++;
      });
      (byTeacher[t]=byTeacher[t]||[]).push({g:+g,name:G.name,sub:sub.name,filled,expected,configured,pct:configured&&expected?Math.round(filled/expected*100):null});
    });
  });
  let teachers=Object.entries(byTeacher).map(([name,rows])=>{
    let conf=rows.filter(r=>r.configured);
    let avg=conf.length?Math.round(conf.reduce((a,r)=>a+r.pct,0)/conf.length):null;
    rows.sort((a,b)=>{
      if(a.configured&&!b.configured)return -1;
      if(!a.configured&&b.configured)return 1;
      return (a.pct??0)-(b.pct??0);
    });
    return {name,rows,avg};
  }).sort((a,b)=>(a.avg??101)-(b.avg??101));
  let totF=0,totE=0;teachers.forEach(t=>t.rows.forEach(r=>{if(r.configured){totF+=r.filled;totE+=r.expected}}));
  let totPct=totE?Math.round(totF/totE*100):0;
  let bar=p=>`<div class="progress${p===100?' done':p<50?' low':''}"><div style="width:${p}%"></div></div>`;
  return `<section class="panel"><div class="panel-head"><div><h2>Avance de captura por docente</h2><span>Trimestre T${term}${S.active===1?' · T1 cerrado, se mide T2':''} · Total de la escuela: ${totPct}% (${totF} de ${totE} celdas)</span></div></div>${teachers.map(t=>`<h3 style="margin:18px 0 8px">${escHtml(t.name)}${t.avg===null?' '+pill('Sin configurar','locked'):' · '+t.avg+'%'}</h3><div class="table-wrap"><table><thead><tr><th>Grupo y materia</th><th>Avance</th><th>Celdas</th></tr></thead><tbody>${t.rows.map(r=>`<tr><td><b>${r.name}</b><small>${escHtml(r.sub)}</small></td><td>${r.configured?bar(r.pct)+'<b>'+r.pct+'%</b>':pill('Sin configurar','locked')}</td><td>${r.configured?r.filled+' de '+r.expected+' celdas':'—'}</td></tr>`).join('')}</tbody></table></div>`).join('')}</section>`;
}
// Promedios de la escuela (v8): gráficas de barras con desplegables para
// comparar entre grupos, entre grados y entre materias. Umbrales:
// promedio < 6 en rojo, < 7 en ámbar. Grados: 1° G1–G4, 2° G5–G8, 3° G9–G11.
const GRADES={1:[1,2,3,4],2:[5,6,7,8],3:[9,10,11]};
const GRADE_LABEL={1:'1°',2:'2°',3:'3°'};
let avgMode='grupos',avgSubject='',avgBreak='grupos';
function avgPool(groups,t,onlyTeacher,subName){let vals=[];groups.forEach(g=>{let G=S.groups[g];if(!G)return;G.subjects.forEach(s=>{if(subName&&s.name!==subName)return;if(onlyTeacher&&normName(s.teacher)!==normName(S.actor))return;G.students.filter(x=>x.status==='activo').forEach(st=>{let c=displayGrade(g,s.name,t,st).c;if(!c.empty)vals.push(c.raw)})})});return vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:null}
function avgBar(label,avg,isWeak){if(avg===null)return `<div class="bar-row"><span>${escHtml(label)}</span><span class="bar-empty">Sin datos</span><b>—</b></div>`;let cls=avg<6?'low':avg<7?'warn':'';return `<div class="bar-row"><span>${escHtml(label)}${isWeak?' '+pill('Más débil','warning'):''}</span><span class="bar"><div class="${cls}" style="width:${Math.max(2,Math.round(avg/10*100))}%"></div></span><b>${avg.toFixed(3)}</b></div>`}
function schoolAverages(){
  if(S.role==='planta'||S.role==='teacher')return ''; // docentes no ven los promedios de la escuela
  let mine=S.role==='planta'||S.role==='teacher';
  let t=S.active;
  let gs=availableGroups().map(Number);
  let allSubs=[];Object.values(S.groups).forEach(G=>G.subjects.forEach(s=>{if(!allSubs.includes(s.name))allSubs.push(s.name)}));
  let mySubs=[];if(mine)Object.values(S.groups).forEach(G=>G.subjects.forEach(s=>{if(normName(s.teacher)===normName(S.actor)&&!mySubs.includes(s.name))mySubs.push(s.name)}));
  let subs=mine?mySubs:allSubs;
  if(!avgSubject||!subs.includes(avgSubject))avgSubject=subs[0]||'';
  let rows=[],overall=null;
  if(avgMode==='grupos'){gs.forEach(g=>rows.push({label:S.groups[g].name,avg:avgPool([g],t,mine)}));overall=avgPool(gs,t,mine)}
  else if(avgMode==='grados'){Object.entries(GRADES).forEach(([gr,list])=>{let inGs=list.filter(g=>gs.includes(g));if(inGs.length)rows.push({label:GRADE_LABEL[gr]+' · Grupos '+inGs.join(', '),avg:avgPool(inGs,t,mine)})});overall=avgPool(gs,t,mine)}
  else{let targets=avgBreak==='grados'?Object.entries(GRADES).map(([gr,list])=>({label:GRADE_LABEL[gr],groups:list.filter(g=>gs.includes(g))})):gs.map(g=>({label:S.groups[g].name,groups:[g]}));targets.forEach(x=>{if(x.groups.length)rows.push({label:x.label,avg:avgPool(x.groups,t,mine,avgSubject)})});overall=avgPool(gs,t,mine,avgSubject)}
  let weak=null;rows.forEach(r=>{if(r.avg!==null&&(!weak||r.avg<weak.avg))weak=r});
  return `<section class="panel"><div class="panel-head"><div><h2>Promedios de la escuela</h2><span>Trimestre ${t}${t===1?' · T1 = final de hoja':''} · Promedio general: ${overall===null?'—':overall.toFixed(3)}</span></div></div><div class="filter"><label>Comparar por<select id="avg-mode"><option value="grupos"${avgMode==='grupos'?' selected':''}>Entre grupos</option><option value="grados"${avgMode==='grados'?' selected':''}>Entre grados</option><option value="materias"${avgMode==='materias'?' selected':''}>Entre materias</option></select></label>${avgMode==='materias'?`<label>Materia<select id="avg-subject">${subs.map(s=>`<option${s===avgSubject?' selected':''}>${escHtml(s)}</option>`).join('')}</select></label><label>Ver por<select id="avg-break"><option value="grupos"${avgBreak==='grupos'?' selected':''}>Grupos</option><option value="grados"${avgBreak==='grados'?' selected':''}>Grados</option></select></label>`:''}<span>En ámbar &lt; 7 · en rojo &lt; 6.</span></div><div class="bar-list">${rows.map(r=>avgBar(r.label,r.avg,weak&&r===weak)).join('')}</div>${weak?`<p class="note">Más débil: <b>${escHtml(weak.label)}</b> (${weak.avg.toFixed(3)}).</p>`:''}</section>`;
}
// "Avance por materia" (v10h r3 t9): tabla de avance de las materias
// visibles, con botón Abrir a cada captura. Vive al inicio de la
// vista Calificaciones, no en el dashboard.
function avancePorMateria(){let cards=[],mine=S.role==='planta'||S.role==='teacher';availableGroups().forEach(g=>{let G=S.groups[g];G.subjects.forEach(sub=>{if(mine&&normName(sub.teacher)!==normName(S.actor))return;let sts=G.students.filter(x=>x.status==='activo'), rs=sts.map(x=>{let {r,c}=displayGrade(g,sub.name,S.active,x);return {x,r,c}});let captured=rs.filter(z=>z.r.ex!=null&&z.r.ex!=='').length,capA=fullyCaptured(g,sub,sts,'a'),capP=fullyCaptured(g,sub,sts,'p'),capPr=fullyCaptured(g,sub,sts,'pr');let critical=rs.filter(z=>z.c.critical&&!z.c.empty).length;let examDone=sts.length>0&&captured===sts.length;cards.push('<article class="av-card"><div class="av-card-head"><div><b>'+G.name+'</b><span class="av-sub">'+sub.name+'</span>'+(mine?'':'<small>'+sub.teacher+'</small>')+'</div><button class="link" data-open="'+g+'|'+sub.name+'">Abrir</button></div><div class="av-stats"><div class="av-stat"><span>Actividades completas</span><b>'+capA+'</b></div><div class="av-stat"><span>Proyectos completos</span><b>'+capP+'</b></div>'+((sub.practices||0)?'<div class="av-stat"><span>Prácticas completas</span><b>'+capPr+'</b></div>':'')+'<div class="av-stat"><span>Examen</span><b>'+(examDone?'<span class="exam-ok">✓</span>':'—')+'</b></div></div>'+(critical?'<div class="av-foot">'+pill(critical+' reprobado'+(critical>1?'s':''),'danger')+'</div>':'')+'</article>');});});return '<section class="panel"><div class="panel-head"><h2>Avance por materia</h2><span>Actividades 50% · Proyecto 20% · Examen 30%</span></div><div class="av-cards">'+cards.join('')+'</div></section>';}
// ---- Pie del dashboard (T15, corregido 1 dic) ----
// T38: ya no se invita a instalar la app (el botón de "Instalar app"
// hacía que la usaran instalada, y la instalada se quedaba con la
// versión vieja). Se entra siempre por el enlace personal en el
// navegador. El cierre de sesión estaba solo en la barra lateral de
// escritorio (#logout) y en el celular la sesión era permanente.
// T49: ahora hay además un botón "Cerrar sesión" al final de
// cada sección (#logout-bottom), para todos los roles y dispositivos.
function dashboard(){let risks=[],mine=S.role==='planta'||S.role==='teacher';availableGroups().forEach(g=>{let G=S.groups[g];G.subjects.forEach(sub=>{if(mine&&normName(sub.teacher)!==normName(S.actor))return;let sts=G.students.filter(x=>x.status==='activo'), rs=sts.map(x=>({x,c:displayGrade(g,sub.name,S.active,x).c}));let critical=rs.filter(z=>z.c.critical&&!z.c.empty).length;if(critical)risks.push({g,sub:sub.name,n:critical});});});return `${attendanceHome()}${attWeekOpenPanel()}${noticesBanner()}${noticesAdmin()}${failingBanner()}${teacherProgress()}${schoolAverages()}${risks.length?`<section class="risk-box"><h2>Atención prioritaria</h2>${risks.slice(0,7).map(r=>`<div><b>${S.groups[r.g].name}</b> · ${r.sub} ${pill(`${r.n} alumno(s): aun con examen 10 no llegan a 5.5`,'danger')}</div>`).join('')}</section>`:''}`}
let selected={g:1,sub:'Español'};
let exportSel={g:null,sub:''};
let captureOverview=false;let captureDetail=false;
let colPanelOpen=false;
let colPendingRemovals=[]; // T77: filas marcadas para quitar en el cuadro (se aplican al Guardar, no una por una)
// Panel "Editar nombres de actividades y proyectos": renombrar, agregar y
// quitar actividades y proyectos de la materia seleccionada. Nombres y
// conteos se sincronizan en la nube por school_settings (clave cols_<assignmentId>);
// al quitar una columna se recortan sus calificaciones del trimestre
// activo para todos los alumnos y se sincronizan. T77: Quitar solo marca
// la fila (se borra del cuadro) y Guardar aplica renombres y bajas juntos,
// con una sola confirmación.
function columnsPanel(){
  let g=selected.g,G=S.groups[g],sub=G&&G.subjects.find(x=>x.name===selected.sub);if(!sub)return '';
  ensureActivityNames(sub);ensurePracticeNames(sub);ensureProjectNames(sub);
  let aRows=Array.from({length:sub.activities},(_,i)=>`<div class="col-row"><input class="col-name" data-kind="a" data-i="${i}" type="text" value="${escHtml(sub.activityNames[i]||'')}" placeholder="${activityLabel(sub,i)}"/><button class="link col-remove" data-kind="a" data-i="${i}">Quitar</button></div>`).join('');
  let pRows=Array.from({length:sub.projects},(_,i)=>`<div class="col-row"><input class="col-name" data-kind="p" data-i="${i}" type="text" value="${escHtml(sub.projectNames[i]||'')}" placeholder="${projectLabel(sub,i)}"/><button class="link col-remove" data-kind="p" data-i="${i}">Quitar</button></div>`).join('');
  let prRows=Array.from({length:sub.practices||0},(_,i)=>`<div class="col-row"><input class="col-name" data-kind="pr" data-i="${i}" type="text" value="${escHtml(sub.practiceNames[i]||'')}" placeholder="${practiceLabel(sub,i)}"/><button class="link col-remove" data-kind="pr" data-i="${i}">Quitar</button></div>`).join('');
  return `<div class="modal-backdrop" id="col-modal"><div class="modal"><div class="panel-head"><div><h2>Editar nombres de actividades y proyectos · ${escHtml(sub.name)}</h2><span>${G.name} · Renombra, agrega o quita actividades y proyectos</span></div><button id="col-save">Guardar</button></div><h3>Actividades</h3>${aRows||'<p class="note">Sin actividades.</p>'}<button id="col-add-a">＋ Agregar actividad</button>${(defaultPractices(sub)>0||(sub.practices||0)>0)?`<h3>Prácticas</h3>${prRows||'<p class="note">Sin prácticas.</p>'}<button id="col-add-pr">＋ Agregar práctica</button>`:''}<h3>Proyectos</h3>${pRows||'<p class="note">Sin proyectos.</p>'}<button id="col-add-p">＋ Agregar proyecto</button><p class="note">Al quitar una columna se borran las calificaciones ya capturadas en ella para todos los alumnos.</p></div></div>`;
}
async function renameColumn(g,sub,kind,i,name){if(!canEditSubject(g,sub.name))return false; // T61: solo el dueño de la materia puede renombrar
if(kind==='a'){ensureActivityNames(sub);sub.activityNames[i]=name||null}else if(kind==='pr'){ensurePracticeNames(sub);sub.practiceNames[i]=name||null}else{ensureProjectNames(sub);sub.projectNames[i]=name||null}save();try{let ok=await cloudSettings(g,sub);if(ok===false)enqueueOp('settings',{g,sub:sub.name})}catch(err){console.warn('Nombre no sincronizado',err);enqueueOp('settings',{g,sub:sub.name})}}
async function addColumn(g,sub,kind){if(!canEditSubject(g,sub.name))return false; // T61: solo el dueño de la materia puede agregar columnas
if(kind==='a'){ensureActivityNames(sub);sub.activityNames.push(null);sub.activities=sub.activities+1}else if(kind==='pr'){ensurePracticeNames(sub);sub.practiceNames.push(null);sub.practices=(sub.practices||0)+1}else{ensureProjectNames(sub);sub.projectNames.push(null);sub.projects=sub.projects+1}save();try{let ok=await cloudSettings(g,sub);if(ok===false)enqueueOp('settings',{g,sub:sub.name})}catch(err){console.warn('Columna no sincronizada',err);enqueueOp('settings',{g,sub:sub.name})}return true}
async function removeColumn(g,sub,kind,i){if(!canEditSubject(g,sub.name))return []; // T61: solo el dueño de la materia puede quitar columnas
let G=S.groups[g],term=S.active;if(kind==='a'){ensureActivityNames(sub);sub.activityNames.splice(i,1);sub.activities=Math.max(0,sub.activities-1)}else if(kind==='pr'){ensurePracticeNames(sub);sub.practiceNames.splice(i,1);sub.practices=Math.max(0,(sub.practices||0)-1)}else{ensureProjectNames(sub);sub.projectNames.splice(i,1);sub.projects=Math.max(0,sub.projects-1)}let fails=[];for(let st of G.students.filter(x=>x.status==='activo')){let r=S.grades[gradeKey(g,sub.name,term,st.id)];if(!r)continue;let had=hasValues(r);if(kind==='a'&&Array.isArray(r.a))r.a.splice(i,1);if(kind==='pr'&&Array.isArray(r.pr))r.pr.splice(i,1);if(kind==='p'&&Array.isArray(r.p))r.p.splice(i,1);if(had){let ok=await cloudSaveGrade(g,sub.name,term,st);if(ok===false){enqueueOp('grade',{g,sub:sub.name,term,studentNo:st.no});fails.push(st.name)}}}save();try{let ok=await cloudSettings(g,sub);if(ok===false)enqueueOp('settings',{g,sub:sub.name})}catch(err){console.warn('Ajuste no sincronizado',err);enqueueOp('settings',{g,sub:sub.name})}return fails}
// Fechas importantes del trimestre (v10b): del PDF oficial
// "CALENDARIZACIÓN DE EXÁMENES Y EVALUACIONES", ciclo 2026–2027.
// start/end en ISO para resaltar la próxima y marcar las pasadas;
// las cumplidas se podan solas 7 días después de su fecha de fin.
const TERM_DATES={
 1:[
  {label:'Entrega de proyecto de examen (físico y Drive)',text:'19 de octubre',start:'2026-10-19',end:'2026-10-19'},
  {label:'Aplicación de exámenes trimestrales',text:'3 al 9 de noviembre',start:'2026-11-03',end:'2026-11-09'},
  {label:'Exámenes de recuperación (aplicación y resultados)',text:'7 al 11 de diciembre',start:'2026-12-07',end:'2026-12-11'},
  {label:'Captura de evaluaciones de recuperación 1° y 2° trimestre',text:'12 al 16 de abril de 2027',start:'2027-04-12',end:'2027-04-16'},
  {label:'Captura de calificaciones e inasistencias en Planeación Educativa',text:'13 al 20 de noviembre',start:'2026-11-13',end:'2026-11-20'},
  {label:'Entrega de boletas',text:'23 al 26 de noviembre',start:'2026-11-23',end:'2026-11-26'},
 ],
 2:[
  {label:'Entrega de proyecto de examen (físico y Drive)',text:'2 de febrero',start:'2027-02-02',end:'2027-02-02'},
  {label:'Aplicación de exámenes trimestrales',text:'19 al 25 de febrero',start:'2027-02-19',end:'2027-02-25'},
  {label:'Exámenes de recuperación (aplicación y resultados)',text:'16 al 19 de marzo',start:'2027-03-16',end:'2027-03-19'},
  {label:'Captura de evaluaciones de recuperación 1° y 2° trimestre',text:'12 al 16 de abril de 2027',start:'2027-04-12',end:'2027-04-16'},
  {label:'Captura de calificaciones e inasistencias en Planeación Educativa',text:'5 al 12 de marzo',start:'2027-03-05',end:'2027-03-12'},
  {label:'Entrega de boletas',text:'16 al 19 de marzo',start:'2027-03-16',end:'2027-03-19'},
 ],
 3:[
  {label:'Entrega de proyecto de examen (físico y Drive)',text:'24 de mayo',start:'2027-05-24',end:'2027-05-24'},
  {label:'Aplicación de exámenes trimestrales',text:'31 de mayo al 4 de junio (3° año) y 14 al 18 de junio (1° y 2°)',start:'2027-05-31',end:'2027-06-18'},
  {label:'Captura de calificaciones e inasistencias en Planeación Educativa',text:'14 al 18 de junio (3° año) y 28 de junio al 1 de julio (1° y 2°)',start:'2027-06-14',end:'2027-07-01'},
  {label:'Entrega de boletas',text:'8 y 9 de julio',start:'2027-07-08',end:'2027-07-09'},
 ]};
// Boletín superior de la captura: solo las fechas del trimestre
// activo, en orden cronológico (las sin fecha fija al final). La
// primera fecha no pasada se resalta con la clase .next (o .current
// si hoy cae dentro del rango) y las pasadas se atenúan con .past;
// sin píldoras. Una fecha cumplida deja de mostrarse 7 días después
// de su fecha de fin. Solo informativo, no edita nada.
function termDatesVisible(list,today){
  let cutoff=shiftWeek(today,-7);
  let dated=(list||[]).filter(e=>e.start&&e.end>=cutoff).sort((a,b)=>a.start<b.start?-1:a.start>b.start?1:0);
  let dateless=(list||[]).filter(e=>!e.start);
  return [...dated,...dateless];
}
function termDatesBulletin(){
  let list=(TERM_DATES[S.active]||[]).slice();
  let today=todayISO();
  let rows=termDatesVisible(list,today);
  let next=null;
  for(let e of rows){if(e.start&&e.end>=today){next=e;break}}
  let html=rows.map(e=>{
    let status='';
    if(e.start){
      if(e.end<today)status='past';
      else if(e===next)status=e.start<=today?'current':'next';
    }
    return `<div class="term-date ${status}"><b>${escHtml(e.text)}</b><span>${escHtml(e.label)}</span></div>`;
  }).join('');
  return `<section class="panel term-dates"><div class="panel-head"><div><h2>Fechas importantes · Trimestre ${S.active}</h2><span>Calendarización de exámenes y evaluaciones · Ciclo 2026–2027</span></div></div><div class="term-date-list">${html}</div></section>`;
}
// Avance automático de trimestre (v10b): según la calendarización
// oficial, justo después de la entrega de boletas de un trimestre
// todo pasa al siguiente. Solo hacia adelante y solo cuando la fecha
// actual ya pasó el corte (fin de boletas) del trimestre activo; en
// T3 el ciclo termina y se queda. Acepta una fecha simulada para
// pruebas; sin ella usa la fecha del dispositivo. El selector manual
// sigue mandando mientras su trimestre no haya llegado a su corte.
const TERM_CUTOFFS={1:'2026-11-26',2:'2027-03-19',3:'2027-07-09'};
function maybeAdvanceTerm(today){
  let t=today||todayISO(),changed=false;
  while(S.active<3&&TERM_CUTOFFS[S.active]&&t>TERM_CUTOFFS[S.active]){S.active=S.active+1;changed=true}
  if(!changed)return false;
  save();
  cloudSetSetting('active_term',String(S.active)).then(ok=>{if(ok===false)enqueueOp('setting',{key:'active_term',value:String(S.active)})}).catch(()=>enqueueOp('setting',{key:'active_term',value:String(S.active)}));
  render();
  return true;
}
// Vista de tarjetas de Captura (v10f): el docente ve solo las materias
// que imparte, con el resumen de avance de cada una, para saber dónde
// le falta capturar. Dirección/Administración/Inspector no usan esta
// vista: entran directo a la cuadrícula.
function mySubjects(){let list=[];availableGroups().forEach(g=>{let G=S.groups[g];G.subjects.forEach(sub=>{if(normName(sub.teacher)===normName(S.actor))list.push({g:+g,group:G.name,sub})})});return list}
function captureCards(){
  let list=mySubjects();
  let head=`<section class="panel"><div class="panel-head"><div><h2>Promedios de mis materias</h2></div></div>`;
  if(!list.length)return avancePorMateria()+termDatesBulletin()+failingBanner()+head+`<p class="note">No tienes materias asignadas.</p></section>`;
  let has=v=>v!==null&&v!==undefined&&v!=='';
  let avg2=vs=>vs.length?(vs.reduce((a,b)=>a+b,0)/vs.length).toFixed(2):'—';
  let cards=list.map(({g,group,sub})=>{
    let G=S.groups[g],sts=G.students.filter(x=>x.status==='activo'),zs=sts.map(x=>{let d=displayGrade(g,sub.name,S.active,x);return {r:d.r,c:d.c}});
    let rs=zs.map(z=>z.c);
    let pend=S.active===2?pendingActivities(g,sub,sts)+pendingPractices(g,sub,sts):0;
    let critical=rs.filter(z=>z.critical&&!z.empty).length;
    let score=(pend>0?2:0)+(critical>0?1:0);
    return {g,group,sub,avgA:avg2(zs.filter(z=>(z.r.a||[]).slice(0,sub.activities).some(has)).map(z=>z.c.a)),avgP:avg2(zs.filter(z=>(z.r.p||[]).slice(0,sub.projects).some(has)).map(z=>z.c.p)),avgPr:avg2(zs.filter(z=>(z.r.pr||[]).slice(0,sub.practices||0).some(has)).map(z=>z.c.pr)),avgE:avg2(zs.filter(z=>has(z.r.ex)).map(z=>z.c.e)),pend,critical,score};
  });
  cards.sort((a,b)=>b.score-a.score||b.pend-a.pend||b.critical-a.critical||a.g-b.g);
  let body=cards.map(c=>`<article class="panel"><h3>${escHtml(c.group)} · ${escHtml(c.sub.name)}</h3><p>Actividades: <b style="color:var(--white)">${c.avgA}</b></p><p>Proyectos: <b style="color:var(--white)">${c.avgP}</b></p>${(c.sub.practices||0)?`<p>Prácticas: <b style="color:var(--white)">${c.avgPr}</b></p>`:''}<p>Examen: <b style="color:var(--white)">${c.avgE}</b></p><div class="button-row"><button data-open="${c.g}|${c.sub.name}">Abrir captura →</button></div></article>`).join('');
  return avancePorMateria()+termDatesBulletin()+failingBanner()+head+`<div class="report-grid">${body}</div></section>`;
}
function capture(){let mine=S.role==='planta'||S.role==='teacher';if(mine&&captureOverview)return captureCards();let gs=availableGroups();if(mine)gs=gs.filter(g=>S.groups[g].subjects.some(x=>normName(x.teacher)===normName(S.actor)));if(mine&&!gs.length)return captureCards();let g=gs.includes(String(selected.g))?selected.g:+gs[0],G=S.groups[g],subs=G.subjects.filter(x=>!mine||normName(x.teacher)===normName(S.actor)),sub=subs.find(x=>x.name===selected.sub)||subs[0];if(!sub)return captureCards();selected={g,sub:sub.name};let locked=S.active!==2||isTermDateLocked()||!canEditSubject(g,sub.name);let lockMsg=isTermDateLocked()?'Captura cerrada el '+termDeadline()+'; solo consulta.':S.active!==2?'Este trimestre está cerrado; consulta disponible.':isReadOnlyRole()?'Tu perfil es de solo lectura para calificaciones.':'Esta materia la imparte otro docente: solo puedes consultarla.';let actSts=G.students.filter(x=>x.status==='activo'),started={};if(!locked)actSts.forEach(st=>{let rr=displayGrade(g,sub.name,S.active,st).r;[['a',rr.a||[]],['pr',rr.pr||[]],['p',rr.p||[]]].forEach(([t,arr])=>arr.forEach((v,i)=>{if(v!==null&&v!==undefined&&v!=='')started[t+i]=1}));if(rr.ex!==null&&rr.ex!==undefined&&rr.ex!=='')started.ex0=1});let rows=actSts.map(st=>{let {r,c}=displayGrade(g,sub.name,S.active,st);let fail=S.active!==1&&!c.empty&&c.official===5&&c.canAvg;let inputs=(type,count,vals,titles,off=0)=>Array.from({length:count},(_,i)=>`<input class="grade${!locked&&started[type+(off+i)]&&(vals[i]??'')===''?' hole':''}" data-id="${st.id}" data-field="${type}" data-i="${off+i}" value="${vals[i]==null||vals[i]===''?'':(type==='ex'?vals[i]:Math.round(vals[i]))}"${titles&&titles[i]?` title="${escHtml(titles[i])}"`:''} ${locked?'disabled':''} inputmode="decimal"/>`).join('');let scoreCells=(type,count,vals,titles)=>Array.from({length:count},(_,i)=>`<td class="scores">${inputs(type,1,[vals[i]],titles?[titles[i]]:null,i)}</td>`).join('');return `<tr${st.support||fail?` class="${[st.support?'support-row':'',fail?'failing-row':''].filter(Boolean).join(' ')}"`:''}><td>${st.no}</td><td>${studentLink(st,g)} ${supportBadge(st)}</td>${scoreCells('a',sub.activities,r.a,activityLabels(sub))}${scoreCells('pr',sub.practices||0,r.pr||[],practiceLabels(sub))}${scoreCells('p',sub.projects,r.p,projectLabels(sub))}<td class="scores exam">${inputs('ex',1,[r.ex])}</td><td>${c.empty?'—':c.a.toFixed(1)}</td>${(sub.practices||0)?`<td>${c.empty?'—':c.pr.toFixed(1)}</td>`:''}<td>${c.empty?'—':c.p.toFixed(1)}</td><td><b${fail?' class="red"':''}>${c.empty?'—':c.official}</b></td></tr>`}).join('');let aLab=activityLabels(sub),pLab=projectLabels(sub),prLab=practiceLabels(sub);let legend=[...aLab.map((l,i)=>({c:'A'+(i+1),l})),...prLab.map((l,i)=>({c:'Pr'+(i+1),l})),...pLab.map((l,i)=>({c:'P'+(i+1),l}))].filter(x=>x.l!==x.c).map(x=>'<div><b>'+x.c+'</b> = '+escHtml(x.l)+'</div>').join('');return (mine||captureDetail?'':avancePorMateria())+failingBanner({g,sub:sub.name})+`<section class="filter panel" id="cap-grid"><label>Grupo<select id="cap-group">${gs.map(x=>`<option ${+x===g?'selected':''} value="${x}">Grupo ${x}</option>`).join('')}</select></label><label>Materia<select id="cap-sub">${subs.map(x=>`<option ${x.name===sub.name?'selected':''}>${x.name}</option>`).join('')}</select></label><div><b>${sub.teacher}</b><small>${locked?lockMsg:'Cambios guardados localmente al salir de la celda.'}</small></div>${locked?'':'<button id="settings">Editar nombres de actividades y proyectos</button>'}${locked?'':'<button id="add-activity">＋ Actividad</button><button id="add-project">＋ Proyecto</button>'+(defaultPractices(sub)>0?'<button id="add-practice">＋ Práctica</button>':'')}${mine?'<button id="cap-overview">← Mis materias</button>':captureDetail?'<button id="cap-overview">← Avance por materia</button>':''}</section><section class="panel"><div class="panel-head"><div><h2>${G.name} · ${sub.name}</h2><span>${(sub.practices||0)?'A = actividades (30%) · Pr = prácticas (30%) · P = proyectos (10%) · examen (30%)':'A = actividades (50%) · P = proyectos (20%) · examen (30%)'}</span></div>${locked?pill('Solo lectura','locked'):pill('Edición habilitada','active')}</div>${legend?`<div class="cap-legend">${legend}</div>`:''}${locked?'':'<p class="note paste-hint">Pegar desde Excel: copia la columna de calificaciones, da clic en la primera celda y pega (Ctrl+V). Debe venir en el mismo orden de la lista de alumnos.</p>'}<div class="table-wrap capture"><table><thead><tr><th>#</th><th>Alumno</th>${aLab.map((_,i)=>`<th class="score-h">A${i+1}</th>`).join('')}${prLab.map((_,i)=>`<th class="score-h">Pr${i+1}</th>`).join('')}${pLab.map((_,i)=>`<th class="score-h">P${i+1}</th>`).join('')}<th class="score-h exam" title="Examen">Examen</th><th title="Promedio de Actividades">Prom. act.</th>${(sub.practices||0)?'<th title="Promedio de Prácticas">Prom. prác.</th>':''}<th title="Promedio de Proyectos">Prom. proy.</th><th title="Promedio oficial">Final</th></tr></thead><tbody>${rows}</tbody></table></div>${locked?'':`<div class="button-row" style="margin-top:14px"><button id="cap-confirm" data-g="${g}" data-sub="${escHtml(sub.name)}">Guardar</button></div>`+capSavedHtml(g,sub.name)+`<p class="note">Las calificaciones se guardan al salir de cada celda; pulsa Guardar para confirmar que quedaron guardadas en la nube.</p>`}</section>`+termDatesBulletin()}
function students(){let gs=availableGroups(),g=selected.g&&gs.includes(String(selected.g))?selected.g:+gs[0],G=S.groups[g];
  // T86: tabla compacta que cabe en el celular; columnas según rol.
  // Admin: las 7. T107: editar alumnos solo Dirección/Admin/Carlos
  // (canManageStudents); los demás maestros, ni los de planta, ven solo
  // # y Alumno. Apoyo/Baja/Estado/Movimientos quedan solo para admin.
  let isAdmin=S.role==='director'||S.role==='administracion',canM=canManageStudents(g);
  // T105: la lista siempre se ordena por número de lista, nunca por orden de alta.
  G.students.sort((a,b)=>a.no-b.no);
  let head=`<tr><th>#</th><th>Alumno</th>${isAdmin?'<th>Apoyo</th><th>Baja</th><th>Estado</th><th>Movimientos</th>':''}${canM?'<th>Acciones</th>':''}</tr>`;
  let body=G.students.map(x=>{
    let rowCls=isAdmin?(x.status==='baja'?' class="baja-row"':x.support?' class="support-row"':''):'';
    let noCell=canM?`<button class="link listno-edit" data-id="${x.id}" title="Editar número de lista">${x.no}</button>`:x.no;
    let nameCell=isAdmin?`${studentLink(x,g)} ${supportBadge(x)}${bajaBadge(x)}`:studentLink(x,g);
    let adminCells=isAdmin?`<td>${canM&&x.status==='activo'?`<input type="checkbox" class="support-check" data-id="${x.id}"${x.support?' checked':''} title="Marcar como alumno de Apoyo"/>`:(x.support?pill('Apoyo','support'):'—')}</td><td>${canM?`<input type="checkbox" class="baja-check" data-id="${x.id}"${x.status==='baja'?' checked':''} title="Marcar como Baja"/>`:(x.status==='baja'?pill('Baja','baja'):'—')}</td><td>${pill(x.status,x.status==='activo'?'ok':'locked')}</td><td>${x.moves.map(m=>`${m.type} T${m.term}`).join(', ')||'—'}</td>`:'';
    let actCell=canM?`<td>${(isAdmin||isCarlos())?`<button class="link rename-student" data-id="${x.id}" title="Cambiar el nombre">✎</button> `:``}<button class="link red delete-student" data-id="${x.id}" title="Eliminar de la lista">✕</button></td>`:'';
    return `<tr${rowCls}><td>${noCell}</td><td class="student-name">${nameCell}</td>${adminCells}${actCell}</tr>`;
  }).join('');
  return `<section class="panel"><div class="panel-head"><h2>Lista de alumnos</h2>${canM?'<button id="add-student">+ Alta de alumno</button>':''}</div><div class="filter" style="margin-bottom:14px"><select id="stu-group">${gs.map(x=>`<option ${+x===g?'selected':''} value="${x}">Grupo ${x}</option>`).join('')}</select></div><table class="students-compact"><thead>${head}</thead><tbody>${body}</tbody></table></section>`;
}
function rankings(){let gs=availableGroups(),cards=gs.map(g=>{let G=S.groups[g],all=G.students.filter(x=>x.status==='activo').map(st=>{let ds=G.subjects.map(sub=>displayGrade(g,sub.name,S.active,st).c).filter(c=>!c.empty);if(!ds.length)return null;return {st,score:ds.reduce((a,c)=>a+c.raw,0)/ds.length}}).filter(Boolean).sort((a,b)=>b.score-a.score),pl=0,pv=null;all.forEach((x,i)=>{let s3=x.score.toFixed(3);if(pv===null||s3!==pv){pl=i+1;pv=s3;}x.place=pl;});let arr=all.filter(x=>x.place<=3);return `<article class="rank-card"><h3>${G.name}</h3>${arr.length?arr.map(x=>`<div${x.st.support?' class="support-row"':''}><span class="place p${x.place}">${x.place}</span>${studentLink(x.st,g)} ${supportBadge(x.st)}<em>${x.score.toFixed(3)}</em></div>`).join(''):'<div><b>Sin calificaciones capturadas en este trimestre.</b></div>'}</article>`}).join('');return `<section class="panel"><div class="panel-head"><div><h2>Primeros tres lugares</h2><span>Ordenados por promedio decimal interno; el entero oficial no rompe empates. Los empatados comparten lugar.</span></div>${pill(`Trimestre ${S.active}`)}</div><div class="rank-grid">${cards}</div></section>`}
function reports(){let mine=isTeacherRole(),t=exportTarget();return `<section class="report-grid">${S.role==='director'?`<article class="panel"><h2>Importar cierre de T1</h2><p>Seleccione el JSON extraído de los registros. Se convierte en una instantánea de consulta y nunca altera el archivo de origen.</p><input id="json-import" type="file" accept="application/json,.json"/><p class="note">Estado: ${S.imported?'JSON de extracción importado localmente.':'datos demostrativos activos.'}</p></article>`:''}${mine?`<article class="panel"><h2>Exportar mis calificaciones</h2><p>El archivo trae solo tus calificaciones de este trimestre, de un grupo y una materia a la vez.</p>${t?`<div class="filter"><label>Grupo<select id="export-group">${teacherGroups().map(x=>`<option ${x===t.g?'selected':''} value="${x}">Grupo ${x}</option>`).join('')}</select></label><label>Materia<select id="export-subject">${teacherSubjects(t.g).map(s=>`<option ${s===t.sub?'selected':''}>${escHtml(s)}</option>`).join('')}</select></label></div><div class="button-row" style="margin-top:14px"><button id="export-csv">Descargar CSV</button><button id="export-xlsx">Descargar XLSX</button></div><div class="button-row" style="margin-top:10px"><button id="export-email"${sendingGrades?' disabled':''}>Enviar a mi correo</button></div>${gradesMailMsg?`<p class="note ${gradesMailMsg.cls||''}">${escHtml(gradesMailMsg.text)}</p>`:''}`:`<p class="note">No tienes materias asignadas.</p>`}</article>`:`<article class="panel"><h2>Exportar consolidado</h2><p>Incluye grupo, alumno, materia, actividades, proyectos, examen y evaluación final del trimestre.</p><div class="button-row"><button id="export-csv">Descargar CSV</button><button id="export-xlsx">Descargar XLSX</button></div><div class="button-row" style="margin-top:10px"><button id="export-email"${sendingGrades?' disabled':''}>Enviar a mi correo</button></div>${gradesMailMsg?`<p class="note ${gradesMailMsg.cls||''}">${escHtml(gradesMailMsg.text)}</p>`:''}</article>`}<article class="panel"><h2>Informe anual</h2><p>Promedio provisional por alumno y materia con los trimestres que tengan datos. T1 aporta su final de hoja; T2 y T3, su decimal calculado. Se recalcula en vivo con cada captura.</p><button id="annual">Ver resumen anual</button></article></section><section id="annual-result"></section>`}
// T52: exportación por maestro — un grupo + una materia a la vez, solo lo suyo.
// isTeacherRole: planta y docente de horas; Dirección/Administración/Inspector siguen con el consolidado.
function isTeacherRole(){return S.role==='planta'||S.role==='teacher'}
function teacherGroups(){let out=[];Object.entries(S.groups||{}).forEach(([g,G])=>{if((G.subjects||[]).some(s=>normName(s.teacher)===normName(S.actor)))out.push(+g)});return out.sort((a,b)=>a-b)}
function teacherSubjects(g){let G=S.groups[g];if(!G)return[];return (G.subjects||[]).filter(s=>normName(s.teacher)===normName(S.actor)).map(s=>s.name)}
// Selección vigente del maestro (por defecto, su primer grupo y su primera materia de ese grupo).
function exportTarget(){if(!isTeacherRole())return null;let gs=teacherGroups();if(!gs.length)return null;let g=gs.includes(exportSel.g)?exportSel.g:gs[0];let subs=teacherSubjects(g);if(!subs.length)return null;let sub=subs.includes(exportSel.sub)?exportSel.sub:subs[0];return {g,sub}}
function exportFileName(ext){let t=exportTarget();return t?`Calificaciones_Grupo${t.g}_${t.sub}_T${S.active}.${ext}`:`consolidado_T${S.active}.${ext}`}
function exportRows(){let t=exportTarget();return t?csvRows(t.g,t.sub):csvRows()}
function csvRows(g,subName){
  // Ruta de un solo archivo (maestro): solo ese grupo y esa materia, sin columnas Grupo/Materia.
  if(g!=null&&subName!=null){
    let sub=((S.groups[g]||{}).subjects||[]).find(x=>x.name===subName);
    let maxA=sub?sub.activities:0,maxP=sub?sub.projects:0,maxPr=sub?(sub.practices||0):0,hasPr=maxPr>0;
    let head=['N°','Nombre del Alumno'];
    for(let i=0;i<maxA;i++)head.push(activityHeaderFor(sub,i));
    head.push('Promedio de Actividades',hasPr?'30% Actividades':'50% Actividades');
    for(let i=0;i<maxPr;i++)head.push(practiceHeaderFor(sub,i));
    if(hasPr)head.push('Promedio de Prácticas','30% Prácticas');
    for(let i=0;i<maxP;i++)head.push('Proyecto '+(i+1));
    head.push('Promedio de Proyectos',hasPr?'10% Proyectos':'20% Proyectos','Examen','30% Examen','Evaluación Final');
    let r=[head];
    // Guarda: un maestro solo exporta su propia materia; si no es suya (o no existe), solo el encabezado.
    if(!sub||(isTeacherRole()&&!canEditSubject(g,subName)))return r;
    S.groups[g].students.forEach(st=>{if(st.status==='activo'){let {r:gr,c}=displayGrade(g,sub.name,S.active,st),row=[st.no,st.name];for(let i=0;i<maxA;i++)row.push(i<sub.activities&&gr.a&&gr.a[i]!=null?gr.a[i]:'');row.push(c.empty?'':c.a.toFixed(2),c.empty?'':(hasPr?(c.a*0.3).toFixed(2):(c.a*0.5).toFixed(2)));for(let i=0;i<maxPr;i++)row.push(i<sub.practices&&gr.pr&&gr.pr[i]!=null?gr.pr[i]:'');if(hasPr)row.push(c.empty?'':c.pr.toFixed(2),c.empty?'':(c.pr*0.3).toFixed(2));for(let i=0;i<maxP;i++)row.push(i<sub.projects&&gr.p&&gr.p[i]!=null?gr.p[i]:'');row.push(c.empty?'':c.p.toFixed(2),c.empty?'':(hasPr?(c.p*0.1).toFixed(2):(c.p*0.2).toFixed(2)),c.empty?'':(gr.ex==null?'':gr.ex),c.empty?'':(gr.ex==null?'':(Number(gr.ex)*0.3).toFixed(2)),c.empty?'':c.official);r.push(row)}});
    return r;
  }
  let maxA=0,maxP=0,maxPr=0;Object.values(S.groups).forEach(G=>G.subjects.forEach(s=>{maxA=Math.max(maxA,s.activities);maxP=Math.max(maxP,s.projects);maxPr=Math.max(maxPr,s.practices||0)}));let head=['Grupo','Materia','N°','Nombre del Alumno'];for(let i=0;i<maxA;i++)head.push(activityHeader(i));head.push('Promedio de Actividades','50% Actividades');for(let i=0;i<maxPr;i++)head.push('Práctica '+(i+1));if(maxPr>0)head.push('Promedio de Prácticas','30% Prácticas');for(let i=0;i<maxP;i++)head.push('Proyecto '+(i+1));head.push('Promedio de Proyectos','20% Proyectos','Examen','30% Examen','Evaluación Final');let r=[head];Object.entries(S.groups).forEach(([g,G])=>G.subjects.forEach(sub=>G.students.forEach(st=>{if(st.status==='activo'){let {r:gr,c}=displayGrade(g,sub.name,S.active,st),hasPr=(sub.practices||0)>0,row=[G.name,sub.name,st.no,st.name];for(let i=0;i<maxA;i++)row.push(i<sub.activities&&gr.a&&gr.a[i]!=null?gr.a[i]:'');row.push(c.empty?'':c.a.toFixed(2),c.empty?'':(hasPr?(c.a*0.3).toFixed(2):(c.a*0.5).toFixed(2)));for(let i=0;i<maxPr;i++)row.push(i<(sub.practices||0)&&gr.pr&&gr.pr[i]!=null?gr.pr[i]:'');if(maxPr>0)row.push(c.empty?'':(hasPr?c.pr.toFixed(2):''),c.empty?'':(hasPr?(c.pr*0.3).toFixed(2):''));for(let i=0;i<maxP;i++)row.push(i<sub.projects&&gr.p&&gr.p[i]!=null?gr.p[i]:'');row.push(c.empty?'':c.p.toFixed(2),c.empty?'':(hasPr?(c.p*0.1).toFixed(2):(c.p*0.2).toFixed(2)),c.empty?'':(gr.ex==null?'':gr.ex),c.empty?'':(gr.ex==null?'':(Number(gr.ex)*0.3).toFixed(2)),c.empty?'':c.official);r.push(row)}})));return r}
function download(name,blob){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)}
function xlCol(j){let s='';j++;while(j>0){let m=(j-1)%26;s=String.fromCharCode(65+m)+s;j=Math.floor((j-1)/26)}return s}
// ---- ZIP mínimo para .xlsx (lo usaban xlsx() y ahora también xlsxCalls) ----
// files: {nombre: string|Uint8Array}. Sin compresión (STORE), como antes.
function zipFiles(files){
  let te=new TextEncoder(),parts=[],offset=0,central=[];
  let crc=b=>{let c=~0;for(let x of b){c^=x;for(let i=0;i<8;i++)c=c>>>1^(c&1?0xEDB88320:0)}return(~c)>>>0};
  let u16=n=>[n&255,n>>>8&255],u32=n=>[...u16(n),...u16(n>>>16)];
  for(let [n,s] of Object.entries(files)){
    let nb=te.encode(n),db=typeof s==='string'?te.encode(s):s,z=crc(db);
    let h=[80,75,3,4,20,0,0,0,0,0,0,0,0,0,...u32(z),...u32(db.length),...u32(db.length),...u16(nb.length),0,0,...nb,...db];
    parts.push(new Uint8Array(h));
    central.push(new Uint8Array([80,75,1,2,20,0,20,0,0,0,0,0,0,0,0,0,...u32(z),...u32(db.length),...u32(db.length),...u16(nb.length),0,0,0,0,0,0,0,0,0,0,0,0,...u32(offset),...nb]));
    offset+=h.length;
  }
  let cs=central.reduce((a,x)=>a+x.length,0),out=[...parts,...central,new Uint8Array([80,75,5,6,0,0,0,0,...u16(Object.keys(files).length),...u16(Object.keys(files).length),...u32(cs),...u32(offset),0,0])];
  return new Blob(out,{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function xlsx(rows){const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;');let sheet=`<?xml version="1.0"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rows.map((r,i)=>`<row r="${i+1}">${r.map((v,j)=>`<c r="${xlCol(j)}${i+1}" t="inlineStr"><is><t>${esc(v)}</t></is></c>`).join('')}</row>`).join('')}</sheetData></worksheet>`;let files={'[Content_Types].xml':'<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>','_rels/.rels':'<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>','xl/workbook.xml':'<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Consolidado" sheetId="1" r:id="rId1"/></sheets></workbook>','xl/_rels/workbook.xml.rels':'<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>', 'xl/worksheets/sheet1.xml':sheet};return zipFiles(files)}
// ---- Exportar bitácora de llamadas (T34): .xlsx con el formato de la foto ----
// rows: [{date,g,no,name,just}] ya ordenados por callsExportRows.
function xlsxCalls(rows,monthName,logoBytes,logoDims){
  const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;');
  // estilos: 0 normal, 1 título grande centrado, 2 subtítulo centrado,
  // 3 barra verde, 4 encabezado verde, 5 celda con borde, 6 celda centrada con borde
  let styles=`<?xml version="1.0"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF92D050"/><bgColor rgb="FF92D050"/></patternFill></fill></fills><borders><border><left/><right/><top/><bottom/></border><border><left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/></border></borders><cellStyleXfs><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0"><alignment horizontal="center"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="0"><alignment horizontal="center"/></xf><xf numFmtId="0" fontId="2" fillId="2" borderId="1"><alignment horizontal="center"/></xf><xf numFmtId="0" fontId="2" fillId="2" borderId="1"><alignment horizontal="center"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="1"><alignment horizontal="center"/></xf></cellXfs><cellStyles><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  let cell=(col,row,val,s)=>`<c r="${col}${row}"${s!==undefined?` s="${s}"`:''} t="inlineStr"><is><t>${esc(val)}</t></is></c>`;
  let head=[['ESCUELA SECUNDARIA No. 1',1],['"PROFR. ANTONIO D. COELLO" TM',2],['CCT 19EES0176B ZONA ESCOLAR No. 18 REGIÓN No. 6',2],['CICLO ESCOLAR 2026-2027',2],[monthName,3],['LLAMADAS A ALUMNOS QUE NO ASISTEN A CLASES',3]];
  let hdrs=['No.','FECHA','N.L.','NOMBRE DEL ALUMNO','GRUPO','RESPUESTA DE LLAMADA'];
  let allRows=[];
  head.forEach((h,i)=>{allRows.push(`<row r="${i+1}">${cell('A',i+1,h[0],h[1])}</row>`)});
  allRows.push(`<row r="7">${hdrs.map((h,j)=>cell(xlCol(j),7,h,4)).join('')}</row>`);
  rows.forEach((r,i)=>{
    let row=i+8,d=r.date.split('-');
    let vals=[String(i+1),d[2]+'/'+d[1]+'/'+d[0],r.no===''?'':String(r.no),r.name,String(r.g),r.just];
    allRows.push(`<row r="${row}">${vals.map((v,j)=>cell(xlCol(j),row,v,j===0||j===1||j===2||j===4?6:5)).join('')}</row>`);
  });
  let hasLogo=!!logoBytes;
  let sheet=`<?xml version="1.0"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><cols><col min="1" max="1" width="6"/><col min="2" max="2" width="13"/><col min="3" max="3" width="7"/><col min="4" max="4" width="42"/><col min="5" max="5" width="8"/><col min="6" max="6" width="34"/></cols><sheetData>${allRows.join('')}</sheetData><mergeCells count="6"><mergeCell ref="A1:F1"/><mergeCell ref="A2:F2"/><mergeCell ref="A3:F3"/><mergeCell ref="A4:F4"/><mergeCell ref="A5:F5"/><mergeCell ref="A6:F6"/></mergeCells>${hasLogo?'<drawing r:id="rId1"/>':''}</worksheet>`;
  let files={
    '[Content_Types].xml':'<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+(hasLogo?'<Default Extension="png" ContentType="image/png"/>':'')+'<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+(hasLogo?'<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.drawing+xml"/>':'')+'</Types>',
    '_rels/.rels':'<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml':'<?xml version="1.0"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Llamadas" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels':'<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
    'xl/styles.xml':styles,
    'xl/worksheets/sheet1.xml':sheet,
  };
  if(hasLogo){
    files['xl/worksheets/_rels/sheet1.xml.rels']='<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/></Relationships>';
    let cx=(logoDims?logoDims.w:110)*9525,cy=(logoDims?logoDims.h:110)*9525;
    files['xl/drawings/drawing1.xml']='<?xml version="1.0"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><xdr:oneCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:ext cx="'+cx+'" cy="'+cy+'"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="1" name="logo" descr="Picture"/><xdr:cNvPicPr/></xdr:nvPicPr><xdr:blipFill><a:blip cstate="print" r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:prstGeom prst="rect"/></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor></xdr:wsDr>';
    files['xl/drawings/_rels/drawing1.xml.rels']='<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/IMG_9123.png"/></Relationships>';
    files['xl/media/IMG_9123.png']=logoBytes;
  }
  return zipFiles(files);
}
function importJSON(data){Object.entries(data).forEach(([name,raw])=>{let g=+name.replace(/\D/g,''),G=S.groups[g];if(!G)return;G.plant=raw.maestroPlanta||G.plant;G.students=(Object.values(raw.materias||{})[0]?.alumnos||[]).map((a,i)=>({id:`g${g}s${a.noLista||i+1}`,no:a.noLista||i+1,name:a.nombre,status:'activo',moves:[],support:false}));G.students.sort((a,b)=>a.no-b.no);G.subjects=Object.entries(raw.materias||{}).map(([n,v])=>({name:n,teacher:v.docente||'Sin asignar',activities:(v.alumnos?.[0]?.T1?.a?.filter(x=>x!=null).length||10),projects:(v.alumnos?.[0]?.T1?.p?.filter(x=>x!=null).length||2)}));G.subjects.forEach(sub=>{let a=raw.materias[sub.name].alumnos||[];a.forEach(st=>S.grades[gradeKey(g,sub.name,1,`g${g}s${st.noLista}`)]=st.T1||{a:[],p:[],ex:null})})});S.imported=true;save();render()}
// ---- Acceso con enlace permanente ----
// El token es la llave de la persona: quien tenga el enlace entra
// como ella. Dirección puede revocarlo regenerándolo. La sesión
// queda guardada en localStorage (remember me) en ese equipo.
let loginError='',loginSelected=null,loginEmail='',loginEmail2='',loginEmailState=null,adminData=null,adminMsg='',emailPromptDismissed=false,sendingLinkId=null,sendingGrades=false,gradesMailMsg=null;
function appBaseUrl(){return location.origin+location.pathname}
function personLink(token){return appBaseUrl()+'?t='+token}
async function rpc(name,body){return cloud('rpc/'+name,'',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body||{})})}
// Llama a la Netlify Function que manda el enlace por correo (Resend).
// El enlace nunca pasa por el navegador: solo vuelve el correo enmascarado.
async function callSendLink(body){try{let r=await fetch(window.SUPABASE_URL+'/functions/v1/send-link',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});let d=null;try{d=await r.json()}catch(e){}return d||{ok:false,error:'send_failed'}}catch(e){return {ok:false,error:'send_failed'}}}
async function callSendGrades(body){try{let r=await fetch(window.SUPABASE_URL+'/functions/v1/send-grades',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});let d=null;try{d=await r.json()}catch(e){}return d||{ok:false,error:'send_failed'}}catch(e){return {ok:false,error:'send_failed'}}}
function blobToBase64(blob){return blob.arrayBuffer().then(buf=>{let u=new Uint8Array(buf),CH='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',out='';for(let i=0;i<u.length;i+=3){let a=u[i],b=i+1<u.length?u[i+1]:0,c=i+2<u.length?u[i+2]:0;out+=CH[a>>2]+CH[((a&3)<<4)|(b>>4)]+(i+1<u.length?CH[((b&15)<<2)|(c>>6)]:'=')+(i+2<u.length?CH[c&63]:'=')}return out})}
async function sendGradesEmail(){if(sendingGrades)return;if(!S.session||!S.session.email){emailPromptDismissed=false;gradesMailMsg={text:'Primero registra tu correo permanente: lo puedes hacer en el aviso de arriba de esta pantalla.',cls:'err'};render();return}sendingGrades=true;gradesMailMsg={text:'Enviando…'};render();try{let t=exportTarget();let b64=await blobToBase64(xlsx(exportRows()));let d=await callSendGrades({token:S.session.token,filename:exportFileName('xlsx'),term:S.active,content:b64,...(t?{group:t.g,materia:t.sub}:{})});if(d&&d.ok){gradesMailMsg={text:(t?`Calificaciones de Grupo ${t.g} · ${t.sub} enviadas a `:'Consolidado enviado a ')+d.masked_email+'.',cls:'ok'}}else if(d&&d.error==='rate_limited'){gradesMailMsg={text:'Ya se enviaron 3 correos en la última hora. Inténtalo más tarde.',cls:'err'}}else if(d&&d.error==='no_email'){emailPromptDismissed=false;gradesMailMsg={text:'No tienes correo registrado. Regístralo primero en el aviso de arriba de esta pantalla.',cls:'err'}}else if(d&&d.error==='invalid_token'){gradesMailMsg={text:'Tu sesión no es válida. Vuelve a entrar con tu enlace.',cls:'err'}}else if(d&&d.error==='server_config'){gradesMailMsg={text:'El envío por correo aún no está configurado (faltan variables de entorno).',cls:'err'}}else{gradesMailMsg={text:'No se pudo enviar el correo. Inténtalo de nuevo.',cls:'err'}}}catch(e){gradesMailMsg={text:'No se pudo enviar el correo. Inténtalo de nuevo.',cls:'err'}}finally{sendingGrades=false;render()}}
// Flujo de la página de solicitud: registrar el correo (dos veces) o
// mandar el enlace al correo ya registrado (enmascarado). Mensajes según
// la respuesta de la función del servidor.
async function sendLinkFromRequest(register){
  let say=(t,cls)=>{let m=$('#request-msg');if(m){m.textContent=t;m.className='note'+(cls?' '+cls:'')}};
  let st=loginEmailState;
  if(register){
    let e1=($('#login-email').value||'').trim(),e2=($('#login-email2').value||'').trim();
    if(!validEmail(e1)){say('Escribe un correo válido.','err');return}
    if(e1.toLowerCase()!==e2.toLowerCase()){say('Los dos correos no coinciden. Escríbelos de nuevo.','err');return}
    say('Registrando tu correo…');
    let r;try{r=await rpc('register_email',{p_name:loginSelected.name,p_email:e1})}catch(e){say('Sin conexión: no se pudo registrar el correo.','err');return}
    if(!r||!r.ok){
      if(r&&r.error==='already_set'){say('Ya tienes un correo registrado. Vuelve a escoger tu tarjeta para que te lo mandemos ahí.','err');return}
      if(r&&r.error==='invalid_email'){say('Escribe un correo válido.','err');return}
      say('No se pudo registrar el correo. Inténtalo de nuevo.','err');return}
    // Correo registrado: refrescar el estado para mostrar la vista de envío.
    try{let st2=await rpc('email_status',{p_name:loginSelected.name});if(st2&&st2.id!=null)loginEmailState={loading:false,teacherId:st2.id,has_email:true,masked_email:st2.masked_email};else loginEmailState={loading:false,teacherId:st?st.teacherId:null,has_email:true,masked_email:maskEmail(e1)}}catch(e){loginEmailState={loading:false,teacherId:st?st.teacherId:null,has_email:true,masked_email:maskEmail(e1)}}
    st=loginEmailState;render();
  }
  if(!st||!st.teacherId){say('No se pudo identificar tu tarjeta. Vuelve a escogerla.','err');return}
  say('Enviando tu enlace…');
  let d=await callSendLink({action:'self',teacher_id:st.teacherId});
  if(d&&d.ok){say(`Listo, te enviamos tu enlace a ${d.masked_email||st.masked_email||''}. Revisa también la carpeta de spam.`,'ok')}
  else if(d&&d.error==='rate_limited'){say('Ya te enviamos tu enlace 3 veces en la última hora. Espera un poco e inténtalo de nuevo.','err')}
  else if(d&&d.error==='no_email'){say('Aún no tienes correo registrado. Regístralo primero.','err')}
  else if(d&&d.error==='server_config'){say('El envío por correo aún no está configurado. Avísale a Dirección.','err')}
  else{say('No se pudo enviar el correo. Inténtalo de nuevo o pídele a Dirección que te lo mande.','err')}
}
async function resolveToken(token){if(!API)return null;try{let u=await rpc('resolve_access_token',{p_token:token});if(!u||!u.id)return null;return u}catch(e){console.warn('No se pudo validar el enlace',e);return null}}
async function enterWithToken(token){let u=await resolveToken(token);if(!u)return false;S.session={teacherId:u.id,name:u.full_name,role:u.role,email:u.email||null,token};S.role=u.role;S.actor=u.full_name;save();return true}
function logout(){S.session=null;S.role=null;S.actor=null;adminData=null;save();V='dashboard';render()}
function personCard(p){let sub=p.title||(p.role==='director'?'Dirección':p.role==='inspector'?'Inspector':p.role==='administracion'?'Administración':p.role==='planta'?('Maestro de planta · Grupo '+p.group):'Docente');return `<button class="person-card" data-person="${escHtml(p.name)}"><b>${escHtml(p.name)}</b><small>${sub}</small></button>`}
function loginEmailBox(){let p=loginSelected,st=loginEmailState;let body='';
 if(!st||st.loading){body=`<p>Consultando tu correo registrado…</p>`}
 else if(st.error){body=`<p>No se pudo consultar tu correo. Revisa la conexión y vuelve a escoger tu tarjeta.</p>`}
 else if(st.has_email){body=`<p>Tu enlace se enviará a <b>${escHtml(st.masked_email)}</b>. Solo llega a ese correo.</p><div class="filter"><button id="send-link-btn">Enviarme mi enlace</button></div><p class="note">Si ya no usas ese correo, pídele a Dirección que lo borre para registrar uno nuevo.</p>`}
 else{body=`<p>Aún no tienes correo registrado. Regístralo una sola vez: queda guardado como tu correo permanente y ahí te llegará tu enlace. Después ya no se puede cambiar.</p><div class="filter"><label>Correo<input id="login-email" type="email" value="${escHtml(loginEmail)}" placeholder="tu@correo.com"/></label><label>Confirma tu correo<input id="login-email2" type="email" value="${escHtml(loginEmail2)}" placeholder="tu@correo.com"/></label><button id="register-email-btn">Registrar mi correo y enviarme mi enlace</button></div>`}
 return `<div class="login login-request"><button class="link request-back" id="request-back">← Volver a la lista del personal</button><div class="login-head"><h1>${st&&st.has_email?'Recuperar mi enlace':'Registrar mi correo'}</h1><p>Plataforma de Evaluaciones · Escuela Secundaria No. 1 Antonio D. Coello</p></div><div class="panel request-panel"><h2>${escHtml(p.name)}</h2>${body}<p class="note" id="request-msg"></p></div></div>`}
async function openRequestPage(p){loginSelected=p;loginEmail='';loginEmail2='';loginEmailState={loading:true};loginError='';if(location.hash!=='#solicitar')history.pushState({request:true},'',location.pathname+location.search+'#solicitar');render();window.scrollTo(0,0);try{let st=await rpc('email_status',{p_name:p.name});if(loginSelected!==p)return;loginEmailState=st&&st.id!=null?{loading:false,teacherId:st.id,has_email:!!st.has_email,masked_email:st.masked_email||null}:{loading:false,teacherId:null,has_email:false,masked_email:null};render()}catch(e){if(loginSelected!==p)return;loginEmailState={loading:false,error:true,teacherId:null,has_email:false,masked_email:null};render()}}
function closeRequestPage(){if(location.hash==='#solicitar'){history.back();return}loginSelected=null;loginEmail='';loginEmail2='';loginEmailState=null;render();window.scrollTo(0,0)}
if(location.hash==='#solicitar')history.replaceState({},'',location.pathname+location.search);
window.addEventListener('popstate',()=>{if(!S.session&&loginSelected&&location.hash!=='#solicitar'){loginSelected=null;loginEmail='';loginEmail2='';loginEmailState=null;render();window.scrollTo(0,0)}});
function loginScreen(){if(loginSelected)return loginEmailBox();return `<div class="login"><div class="login-head"><h1>Plataforma de Evaluaciones</h1><p>Escuela Secundaria No. 1 Antonio D. Coello · Ciclo escolar 2026–2027</p><p class="note">Tu enlace permanente es personal: guárdalo en favoritos. Si lo perdiste, escoge tu tarjeta y pide uno nuevo.</p></div>${loginError?`<div class="login-error">${escHtml(loginError)}</div>`:''}<div class="login-grid"><section><h2>Personal administrativo</h2><div class="person-list">${ADMIN_STAFF.map(personCard).join('')}</div></section><section><h2>Maestros de planta</h2><div class="person-list">${PLANTA_STAFF.map(personCard).join('')}</div></section><section><h2>Docentes de horas</h2><div class="person-list">${HORAS_STAFF.map(personCard).join('')}</div></section></div></div>`}
function bindLogin(){$$('.person-card').forEach(b=>b.onclick=()=>{let p=STAFF.find(x=>x.name===b.dataset.person);if(!p)return;openRequestPage(p)});let bk=$('#request-back');if(bk)bk.onclick=()=>closeRequestPage();let le=$('#login-email');if(le)le.oninput=e=>{loginEmail=e.target.value};let le2=$('#login-email2');if(le2)le2.oninput=e=>{loginEmail2=e.target.value};let sb=$('#send-link-btn');if(sb)sb.onclick=()=>sendLinkFromRequest(false);let rb=$('#register-email-btn');if(rb)rb.onclick=()=>sendLinkFromRequest(true);let te=$('#token-enter');if(te)te.onclick=async()=>{let v=($('#token-input').value||'').trim();let m=v.match(/[?&]t=([^&\s]+)/);let token=m?m[1]:v;if(!token){loginError='Pega tu enlace o el código.';render();return}let ok=await enterWithToken(token);if(ok){history.replaceState({},'',location.pathname);V=homeView();render()}else{loginError='Ese enlace no es válido o fue revocado. Pide uno nuevo con tu tarjeta.';render()}}};
async function loadAdmin(){if(!canSeeLinks()||!S.session)return;try{let staff=await rpc('admin_list_staff',{p_token:S.session.token});if(!staff)throw Error('no autorizado');let sends=[];try{sends=await rpc('admin_list_sends',{p_token:S.session.token})}catch(e){console.warn('No se pudo cargar el historial de envíos',e)}adminData={staff:staff||[],sends:sends||[]}}catch(e){console.warn('No se pudo cargar la lista de enlaces',e);adminData={staff:[],sends:[],error:true}}render()}
// Bitácora: últimos 100 cambios, más recientes primero, con filtros
// por maestro y por grupo. Solo Dirección, Administración e Inspector.
let logData=null,logLoading=false,logError=false,logFilterTeacher='',logFilterGroup='';
async function loadLog(){if(!API||logLoading)return;logLoading=true;try{let rows=await cloud('grade_changes','select=*&order=created_at.desc&limit=100');logData=rows||[];logError=false}catch(e){console.warn('No se pudo cargar la bitácora',e);logData=[];logError=true}logLoading=false;render()}
function logScreen(){
  if(S.role!=='director'&&S.role!=='administracion'&&S.role!=='inspector')return `<section class="panel"><h2>Sin acceso</h2><p>La bitácora solo la ven Dirección, Administración y el Inspector.</p></section>`;
  if(logData===null)return `<section class="panel"><h2>Bitácora de cambios</h2><p class="note">Cargando…</p></section>`;
  if(logError)return `<section class="panel"><h2>Bitácora de cambios</h2><p class="note">No se pudo cargar la bitácora. Revisa la conexión e inténtalo de nuevo.</p></section>`;
  let teachers=[...new Set(logData.map(r=>r.teacher_name).filter(Boolean))].sort();
  let rows=logData.filter(r=>(!logFilterTeacher||r.teacher_name===logFilterTeacher)&&(!logFilterGroup||String(r.group_no)===String(logFilterGroup)));
  return `<section class="panel"><div class="panel-head"><div><h2>Bitácora de cambios</h2><span>Últimos ${logData.length} cambios · más recientes primero</span></div></div><div class="filter"><label>Maestro<select id="log-teacher"><option value="">Todos</option>${teachers.map(t=>`<option${t===logFilterTeacher?' selected':''}>${escHtml(t)}</option>`).join('')}</select></label><label>Grupo<select id="log-group"><option value="">Todos</option>${Object.keys(S.groups).map(g=>`<option value="${g}"${String(g)===String(logFilterGroup)?' selected':''}>Grupo ${g}</option>`).join('')}</select></label></div>${rows.length?`<div class="table-wrap"><table><thead><tr><th>Fecha</th><th>Maestro</th><th>Grupo</th><th>Materia</th><th>Alumno</th><th>Campo</th><th>Anterior</th><th>Nuevo</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${escHtml(fmtMX(r.created_at))}</td><td>${escHtml(r.teacher_name||'—')}</td><td>Grupo ${r.group_no}</td><td>${escHtml(r.subject||'—')}</td><td>${r.student_id&&r.group_no?studentLink({id:r.student_id,name:r.student_name||'—'},r.group_no):escHtml(r.student_name||'—')}</td><td>${escHtml(r.field||'—')}</td><td>${r.old_value==null?'—':r.old_value}</td><td><b>${r.new_value==null?'—':r.new_value}</b></td></tr>`).join('')}</tbody></table></div>`:'<p class="note">No hay cambios con esos filtros.</p>'}</section>`;
}
function adminScreen(){if(!canSeeLinks())return `<section class="panel"><h2>Sin acceso</h2><p>Solo Dirección puede ver los enlaces de acceso.</p></section>`;if(!adminData)return `<section class="panel"><div class="panel-head"><h2>Enlaces de acceso</h2><button id="admin-reload">Cargar lista</button></div><p class="note">Pulsa "Cargar lista" para ver al personal con su enlace permanente y el historial de envíos.</p></section>`;if(adminData.error)return `<section class="panel"><div class="panel-head"><h2>Enlaces de acceso</h2><button id="admin-reload">Reintentar</button></div><p class="note">No se pudo cargar la lista. Revisa la conexión e inténtalo de nuevo.</p></section>`;let isDir=S.role==='director';let rows=adminData.staff.map(p=>`<tr><td><b>${escHtml(p.full_name)}</b><small>${roleLabel(p.role)}</small></td><td>${p.email?`🔒 ${escHtml(maskEmail(p.email))}`:pill('Pendiente','warning')}</td><td><input class="admin-link" readonly value="${escHtml(personLink(p.access_token))}"/></td><td><button class="link admin-copy" data-id="${p.id}">Copiar</button>${isDir?` <button class="link admin-regen" data-id="${p.id}">Regenerar</button>`:''}${p.email&&isDir?` <button class="link admin-send" data-id="${p.id}"${sendingLinkId===p.id?' disabled':''}>Enviar por correo</button> <button class="link admin-clear-email" data-id="${p.id}">Borrar correo</button>`:''}</td></tr>`).join('');let sends=(adminData.sends||[]).map(s=>`<tr><td><b>${escHtml(s.full_name)}</b></td><td>${escHtml(s.email||'—')}</td><td>${escHtml(fmtMX(s.created_at))}</td><td>${s.status==='sent'?pill('Enviado','ok'):pill('Falló','danger')}${s.error?`<small>${escHtml(s.error)}</small>`:''}</td></tr>`).join('');return `<section class="panel"><div class="panel-head"><div><h2>Enlaces de acceso</h2><span>Cada enlace es permanente hasta que se regenere. Compártelo solo con su dueño, por WhatsApp o correo.</span></div><button id="admin-reload">Actualizar</button></div>${adminMsg?`<p class="note ${adminMsg.cls||''}" id="admin-msg">${escHtml(adminMsg.text)}</p>`:''}<div class="table-wrap"><table><thead><tr><th>Persona</th><th>Correo</th><th>Enlace permanente</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></section><section class="panel"><h2>Historial de envíos</h2>${sends?`<div class="table-wrap"><table><thead><tr><th>Persona</th><th>Correo</th><th>Fecha</th><th>Estado</th></tr></thead><tbody>${sends}</tbody></table></div>`:'<p class="note">Aún no se ha enviado ningún enlace por correo.</p>'}</section>${archivedSection()}`}
let lastRenderView=null;
// T72: guardar el desplazamiento para que el repintado (actualización en vivo cada 30 s o cada cambio de calificación) no regrese la vista a la izquierda.
function saveScrollState(){return {wraps:$$('.table-wrap').map(e=>({l:e.scrollLeft,t:e.scrollTop})),x:(window.scrollX||0),y:(window.scrollY||0)}}
function restoreScrollState(s){if(!s)return;$$('.table-wrap').forEach((e,i)=>{if(s.wraps[i]){e.scrollLeft=s.wraps[i].l;e.scrollTop=s.wraps[i].t}});if(typeof window.scrollTo==='function')window.scrollTo(s.x,s.y)}
function render(){if(!S.session){$('#app').innerHTML=loginScreen();bindLogin();return}if(!navigator.onLine){$('#app').innerHTML=offlineScreen();bindOffline();return}let sameView=V===lastRenderView;let saved=sameView?saveScrollState():null;let content=V==='dashboard'?dashboard():V==='calls'?callsScreen():V==='capture'?capture():V==='risk'?riskScreen():V==='students'?students():V==='ranking'?rankings():V==='log'?logScreen():V==='admin'?adminScreen():V==='attendance'?attendanceView():V==='attweek'?attWeekScreen():V==='profile'?profileScreen():V==='attdetail'?attDetailScreen(attDetailDate||todayISO()):reports();$('#app').innerHTML=`${nav()}<main>${toolbar()}${tabsBar()}${emailBanner()}${syncBanner()}${versionBanner()}${content}<div class="logout-footer"><button id="logout-bottom" class="link">Cerrar sesión</button></div></main>`;if(V==='capture'&&colPanelOpen)$('#app').insertAdjacentHTML('beforeend',columnsPanel());if(saved)restoreScrollState(saved);lastRenderView=V;bind()}
// Aviso para registrar el correo permanente: aparece la primera vez que
// alguien entra con su enlace y aún no tiene correo. Se escribe dos
// veces para evitar errores; una vez registrado ya no se puede cambiar.
function emailBanner(){if(!S.session||S.session.email||emailPromptDismissed)return '';return `<section class="panel email-banner"><h2>Registra tu correo permanente</h2><p>Aún no tienes correo registrado. Escríbelo dos veces: queda guardado una sola vez y ahí te llegará tu enlace permanente si lo pierdes. Después ya no se puede cambiar (solo Dirección puede borrarlo).</p><div class="filter"><label>Correo<input id="profile-email" type="email" placeholder="tu@correo.com"/></label><label>Confirma tu correo<input id="profile-email2" type="email" placeholder="tu@correo.com"/></label><button id="profile-email-save">Guardar mi correo</button></div><p class="note" id="profile-email-msg"></p><button class="link" id="profile-email-later">Lo haré después</button></section>`}
function bind(){let lo=$('#logout');if(lo)lo.onclick=()=>logout();let lob=$('#logout-bottom');if(lob)lob.onclick=()=>logout();let lot=$('#logout-top');if(lot)lot.onclick=()=>logout();$$('.student-link').forEach(a=>a.onclick=()=>{let [g,id]=a.dataset.profile.split('|');openProfile(g,id)});let pb=$('#profile-back');if(pb)pb.onclick=()=>{V=homeView();profileSel=null;render()};let adl=$('#att-detail-link');if(adl)adl.onclick=()=>openAttDetail(todayISO());let afk=$('#att-faltas-kpi');if(afk)afk.onclick=()=>openAttDetail(todayISO());let adb=$('#att-detail-back');if(adb)adb.onclick=()=>{V=homeView();render()};let ac=$('#att-confirm');if(ac)ac.onclick=()=>confirmAttendance(+ac.dataset.g,ac.dataset.date);let ccf=$('#cap-confirm');if(ccf)ccf.onclick=()=>confirmGrades(+ccf.dataset.g,ccf.dataset.sub);
let amo=$('#att-week-open');if(amo)amo.onclick=()=>{attWeekFetched={};attWeekFrom=V;attWeek=currentWeekStart();let pg=S.role==='planta'?plantGroupOf():null;let vg=attViewGroups();attWeekG=pg?+pg:(attSelG&&vg.includes(String(attSelG))?+attSelG:(vg[0]?+vg[0]:null));V='attweek';render()};
let amb=$('#att-week-back');if(amb)amb.onclick=()=>{V=attWeekFrom||'dashboard';render()};
let amp=$('#att-week-prev');if(amp)amp.onclick=()=>{attWeek=shiftWeek(attWeek,-7);render()};
let amn=$('#att-week-next');if(amn)amn.onclick=()=>{attWeek=shiftWeek(attWeek,7);render()};
let amg=$('#att-week-group');if(amg)amg.onchange=e=>{attWeekG=+e.target.value;render()};
$$('.att-week-save').forEach(b=>b.onclick=async()=>{await confirmAttWeek(attWeekG,attWeek)});
$$('.att-month-cell[data-g]').forEach(c=>c.onclick=async()=>{
  let g=+c.dataset.g,date=c.dataset.date,id=c.dataset.id,cur=c.dataset.status||'';
  if(!canEditAttWeek(g)){alert('Solo el maestro de planta puede modificar la asistencia de su grupo.');return}
  let next=cur?ATT_WEEK_CYCLE[(ATT_WEEK_CYCLE.indexOf(cur)+1)%ATT_WEEK_CYCLE.length]:'falta';
  c.dataset.status=next;c.innerHTML='<span class="att-week-letter">'+ATT_WEEK_LETTER[next]+'</span><span class="att-week-word">'+ATT_WEEK_WORD[next]+'</span>';c.className='att-month-cell st-'+next;
  let wrap=$('#att-week-wrap'),sl=wrap?wrap.scrollLeft:0,wy=window.scrollY;
  await saveAttWeekCell(g,date,id,next);
  if(V==='attweek'){
    let w2=$('#att-week-wrap');if(w2)w2.scrollLeft=sl;window.scrollTo(0,wy);
    let sm=$('#att-week-summary');if(sm){let mm=attWeekMap(g,attWeek),cc={falta:0,retardo:0,falta_justificada:0};Object.values(mm).forEach(bd=>Object.values(bd).forEach(s=>{if(cc[s]!==undefined)cc[s]++}));sm.textContent=S.groups[g].name+' · '+cc.falta+' faltas · '+cc.retardo+' retardos · '+cc.falta_justificada+' justificadas'};attWeekSavedMsg=null;$$('.att-week-saved-msg').forEach(x=>x.textContent='');
  }
});$$('.att-box').forEach(b=>b.onchange=()=>{attConfirmMsg=null;if(b.checked){$$('.att-box[data-id="'+b.dataset.id+'"]').forEach(x=>{if(x!==b)x.checked=false})}let row=b.closest('.att-row');if(row){row.classList.remove('att-falta','att-retardo','att-justificada');let s=attStatusOf(b.dataset.id);if(s==='falta')row.classList.add('att-falta');else if(s==='retardo')row.classList.add('att-retardo');else if(s==='falta_justificada')row.classList.add('att-justificada');}attValidate();/* T55: cada marca se guarda en el teléfono al instante (borrador), para que el refresco en vivo no la borre antes de Guardar. */let ac=$('#att-confirm');if(ac){let k=attKey(+ac.dataset.g,ac.dataset.date),c=S.attendance[k]=S.attendance[k]||{rows:{},saved:false,teacher:S.actor};c.rows[b.dataset.id]=attStatusOf(b.dataset.id)||'presente';c.saved=false;save()}});let ag=$('#att-group');if(ag)ag.onchange=e=>{attSelG=+e.target.value;ensureAttDay(attSelG,attSelDate||todayISO());render()};let ad=$('#att-date');if(ad)ad.onchange=e=>{attSelDate=e.target.value;ensureAttDay(attSelG||+Object.keys(S.groups)[0],attSelDate);render()};let avg=$('#att-view-group');if(avg)avg.onchange=e=>{attSelG=+e.target.value;ensureAttDay(attSelG,attSelDate||todayISO());render()};let avd=$('#att-view-date');if(avd)avd.onchange=e=>{attSelDate=e.target.value;ensureAttDay(attSelG||+Object.keys(S.groups)[0],attSelDate);render()};if(V==='dashboard')ensureAttDay(attSelG||+Object.keys(S.groups)[0],attSelDate||todayISO());if(V==='attendance')ensureAttDay(attSelG||+Object.keys(S.groups)[0],attSelDate||todayISO());let ia=$('#inc-add');if(ia)ia.onclick=async()=>{let txt=($('#inc-text').value||'').trim();if(!txt){alert('Escribe la incidencia u observación.');return}let d=($('#inc-date').value||todayISO());let {g,id}=profileSel;let st=S.groups[g].students.find(x=>String(x.id)===String(id));let rec={student_id:st.id,student_name:st.name,group_no:+g,teacher_name:S.actor,date:d,text:txt};S.incidents[st.id]=S.incidents[st.id]||[];S.incidents[st.id].unshift({...rec,created_at:new Date().toISOString()});save();render();let ok=await cloudAddIncident(rec);if(!ok){enqueueOp('incident',{rec});alert('Sin conexión: la incidencia se guardó y se sincronizará sola cuando vuelva la señal.')}};$$('[data-view]').forEach(b=>b.onclick=()=>{V=b.dataset.view;if(V==='calls'){callsToday=null;callsAtt=null}colPanelOpen=false;if(V==='capture'&&(S.role==='planta'||S.role==='teacher'))captureOverview=true;if(V==='capture')captureDetail=false;render();refreshLive()});if(V==='admin'&&canSeeLinks()&&!adminData)loadAdmin();if(V==='admin'&&isCarlos()&&archivedData===null&&!archivedLoading)loadArchived();if(V==='calls'&&callsToday===null&&!callsTodayLoading)loadCallsFor(callsDate||todayISO());if(V==='log'&&logData===null&&!logLoading)loadLog();if(V==='risk'&&riskIncGroups===null&&!riskIncLoading)loadRiskIncidents();let lt=$('#log-teacher');if(lt)lt.onchange=e=>{logFilterTeacher=e.target.value;render()};let lg=$('#log-group');if(lg)lg.onchange=e=>{logFilterGroup=e.target.value;render()};let term=$('#term');if(term)term.onchange=e=>{S.active=+e.target.value;save();render()};$$('[data-open]').forEach(b=>b.onclick=()=>{let [g,sub]=b.dataset.open.split('|');selected={g:+g,sub};if(S.role==='planta'||S.role==='teacher')captureOverview=false;captureDetail=true;V='capture';render();window.scrollTo(0,0);refreshLive()});let cg=$('#cap-group'),cs=$('#cap-sub');if(cg)cg.onchange=e=>{selected.g=+e.target.value;selected.sub='';render()};if(cs)cs.onchange=e=>{selected.sub=e.target.value;render()};let co=$('#cap-overview');if(co)co.onclick=()=>{captureOverview=true;captureDetail=false;render()};$$('.grade').forEach(i=>i.onchange=e=>{if(!canEditSubject(selected.g,selected.sub))return;if(S.active===1)return;let st=S.groups[selected.g].students.find(x=>x.id===e.target.dataset.id);if(!st||st.status!=='activo')return;let sub=S.groups[selected.g].subjects.find(x=>x.name===selected.sub),r=gen(selected.g,sub.name,S.active,st),f=e.target.dataset.field,idx=+e.target.dataset.i;let res=validateGradeValue(st,sub,r,f,idx,e.target);if(!res.accept){e.target.value=res.oldVal==null?'':String(f==='ex'?res.oldVal:Math.round(res.oldVal));e.target.classList.remove('invalid');pendingGradeFocus=null;return}if(res.noChange)return;capConfirmMsg=null;delete r._demo;save();logGradeChange(st,sub,f,idx,res.oldVal,res.value);render();if(!res.wasCrit&&res.newCrit)alert('Atención: '+st.name+' quedó en Crítico en '+sub.name+' (promedio 5 con '+((sub.practices||0)?'actividad, práctica, proyecto y examen':'actividad, proyecto y examen')+' ya capturados).')});$$('.grade').forEach(i=>i.onkeydown=e=>{let isArrow=e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='ArrowRight'||e.key==='ArrowLeft';if(e.key!=='Enter'&&e.key!=='Tab'&&!isArrow)return;if(e.shiftKey||i.disabled)return;let nav=null;if(!isArrow){e.preventDefault();let sibs=$$('.grade').filter(x=>x.dataset.field===i.dataset.field&&x.dataset.i===i.dataset.i);let ix=sibs.indexOf(i);nav=ix<0?null:sibs[ix+1]}else{let v=String(i.value==null?'':i.value),ss=i.selectionStart==null?0:i.selectionStart,se=i.selectionEnd==null?v.length:i.selectionEnd,full=ss===0&&se===v.length;if(e.key==='ArrowRight'&&!full&&se!==v.length)return;if(e.key==='ArrowLeft'&&!full&&ss!==0)return;e.preventDefault();if(e.key==='ArrowDown'||e.key==='ArrowUp'){let sibs=$$('.grade').filter(x=>x.dataset.field===i.dataset.field&&x.dataset.i===i.dataset.i&&!x.disabled);let ix=sibs.indexOf(i);nav=ix<0?null:sibs[ix+(e.key==='ArrowDown'?1:-1)]}else{let row=$$('.grade').filter(x=>x.dataset.id===i.dataset.id&&!x.disabled);let ix=row.indexOf(i);nav=ix<0?null:row[ix+(e.key==='ArrowRight'?1:-1)]}}pendingGradeFocus=nav?{id:nav.dataset.id,field:nav.dataset.field,i:nav.dataset.i}:(isArrow?{id:i.dataset.id,field:i.dataset.field,i:i.dataset.i}:null);if(typeof i.onchange==='function')i.onchange({target:i});if(pendingGradeFocus&&nav){pendingGradeFocus=null;nav.focus();if(typeof nav.select==='function')nav.select()}else if(pendingGradeFocus&&!nav)pendingGradeFocus=null});$$('.grade').forEach(i=>i.onpaste=e=>{let t=e.clipboardData&&e.clipboardData.getData?e.clipboardData.getData('text'):'';if(pasteGrades(i,t))e.preventDefault()});let sg=$('#stu-group');if(sg)sg.onchange=e=>{selected.g=+e.target.value;render()};$$('.baja-check').forEach(b=>b.onchange=async()=>{if(!canManageStudents(selected.g))return;let x=S.groups[selected.g].students.find(z=>String(z.id)===String(b.dataset.id));if(!x)return;await setWithdrawn(selected.g,x.id,b.checked)});$$('.support-check').forEach(b=>b.onchange=async()=>{if(!canManageStudents(selected.g))return;let x=S.groups[selected.g].students.find(z=>String(z.id)===b.dataset.id);if(!x)return;let next=b.checked;x.support=next;save();render();try{let ok=await cloudSetSupport(selected.g,x.id,next);if(ok===false)enqueueOp('support',{g:selected.g,studentId:x.id,support:next})}catch(err){console.warn('Apoyo no sincronizado',err);enqueueOp('support',{g:selected.g,studentId:x.id,support:next})}});$$('.rename-student').forEach(b=>b.onclick=async()=>{if(S.role!=='director'&&S.role!=='administracion'&&!isCarlos())return;let x=S.groups[selected.g].students.find(z=>String(z.id)===String(b.dataset.id));if(!x)return;let n=prompt('Nuevo nombre del alumno (Apellidos Nombres):',x.name);if(n===null)return;await renameStudent(selected.g,x.id,n)});$$('.delete-student').forEach(b=>b.onclick=async()=>{if(!canManageStudents(selected.g))return;let x=S.groups[selected.g].students.find(z=>String(z.id)===String(b.dataset.id));if(!x)return;if(!confirm('¿Eliminar a '+x.name+' de la lista? Se archivará con todo su historial (calificaciones, asistencia, incidencias, llamadas y teléfonos) y se podrá restaurar desde Enlaces. Dejará de contar en asistencias, primeros lugares y promedios.'))return;await deleteStudent(selected.g,x.id)});$$('.listno-edit').forEach(b=>b.onclick=async()=>{if(!canManageStudents(selected.g))return;let G=S.groups[selected.g],x=G.students.find(z=>String(z.id)===String(b.dataset.id));if(!x)return;let v=prompt('Número de lista para '+x.name+':',String(x.no));if(v===null)return;let n=Number((v||'').trim());if(!Number.isInteger(n)||n<1){alert('Escribe un número entero mayor que 0.');return}if(listNoTaken(selected.g,x.id,n)){alert('Ese número de lista ya lo tiene otro alumno del grupo.');return}await setListNumber(selected.g,x.id,n)});let add=$('#add-student');if(add)add.onclick=async()=>{if(!canManageStudents(selected.g))return;let n=prompt('Nombre del alumno (Apellidos Nombres):');if(!n)return;let G=S.groups[selected.g],nid=nextLocalStudentId(selected.g),no=nid.no,st={id:nid.id,no,name:n.toUpperCase(),status:'activo',moves:[{type:'Alta',term:S.active}],support:false};G.students.push(st);G.students.sort((a,b)=>a.no-b.no);save();render();try{let r=await cloudAddStudent(selected.g,st.name,no);if(r){st.id=r.studentId;save()}else if(API)enqueueOp('student',{g:selected.g,name:st.name,no,localId:st.id})}catch(err){console.warn('Alta no sincronizada',err);if(String(err&&err.message||err).includes('42501')){alert('El alta solo quedó en este dispositivo: la nube no permite dar de alta alumnos desde la app.')}else{enqueueOp('student',{g:selected.g,name:st.name,no,localId:st.id});alert('Sin conexión: el alta se sincronizará sola cuando vuelva la señal.')}}};$$('.call-check-box').forEach(b=>b.onchange=async()=>{await setCalled(b.dataset.id,+b.dataset.g,b.checked)});if(pendingGradeFocus){let pf=pendingGradeFocus;pendingGradeFocus=null;let t=$$('.grade').find(x=>x.dataset.id===pf.id&&x.dataset.field===pf.field&&x.dataset.i===pf.i);if(t){t.focus();if(typeof t.select==='function')t.select()}}
$$('.call-prev-day').forEach(b=>b.onclick=()=>{let d=callsDate||todayISO();callsDate=stepSchoolDay(d,-1);callsAtt=null;callsToday=null;render();loadCallsFor(callsDate)});
$$('.call-next-day').forEach(b=>b.onclick=()=>{let d=callsDate||todayISO();let n=stepSchoolDay(d,1);callsDate=n===todayISO()?null:n;callsAtt=null;callsToday=null;render();loadCallsFor(n)});
$$('.call-today').forEach(b=>b.onclick=()=>{callsDate=null;callsAtt=null;callsToday=null;render();loadCallsToday()});
$$('.call-just').forEach(i=>i.onchange=async()=>{await setCallJustification(i.dataset.id,+i.dataset.g)});
let ce=$('#call-export');if(ce)ce.onclick=async()=>{await exportCallsLog($('#call-month').value)};
let pa=$('#phone-add');if(pa)pa.onclick=async()=>{await addPhone(profileSel)};
$$('.phone-edit').forEach(b=>b.onclick=async()=>{await editPhone(profileSel,b.dataset.id)});
$$('.phone-del').forEach(b=>b.onclick=async()=>{await deletePhone(profileSel,b.dataset.id)});
let set=$('#settings');if(set)set.onclick=()=>{if(!canEditSubject(selected.g,selected.sub)){alert('Solo lectura: esta materia la imparte otro docente.');return}colPendingRemovals=[];colPanelOpen=true;render()};
let cSave=$('#col-save');if(cSave)cSave.onclick=async()=>{let sub=S.groups[selected.g]&&S.groups[selected.g].subjects.find(x=>x.name===selected.sub);if(sub&&canEditSubject(selected.g,selected.sub)){for(let inp of $$('.col-name')){let v=(inp.value||'').trim();let cur=inp.dataset.kind==='a'?(sub.activityNames||[])[+inp.dataset.i]:inp.dataset.kind==='pr'?(sub.practiceNames||[])[+inp.dataset.i]:(sub.projectNames||[])[+inp.dataset.i];if((cur||'')!==v)await renameColumn(selected.g,sub,inp.dataset.kind,+inp.dataset.i,v)}if(colPendingRemovals.length){let n=colPendingRemovals.length;if(!confirm('¿Quitar '+n+' columna'+(n===1?'':'s')+'? Se borrarán las calificaciones ya capturadas en esas columnas para todos los alumnos.')){colPendingRemovals=[];render();return}let fails=[];let rem=[...colPendingRemovals].sort((a,b)=>a.kind===b.kind?b.i-a.i:(a.kind<b.kind?-1:1));for(let r of rem){fails.push(...(await removeColumn(selected.g,sub,r.kind,r.i)))}if(fails.length)alert('Las calificaciones de '+fails.join(', ')+' se sincronizarán solas cuando vuelva la señal.')}}colPendingRemovals=[];colPanelOpen=false;render()};
let cb=$('#col-modal');if(cb)cb.onclick=e=>{if(e.target===cb){colPendingRemovals=[];colPanelOpen=false;render()}};
$$('.col-name').forEach(inp=>inp.onchange=async()=>{let sub=S.groups[selected.g].subjects.find(x=>x.name===selected.sub);if(!sub||!canEditSubject(selected.g,selected.sub))return;await renameColumn(selected.g,sub,inp.dataset.kind,+inp.dataset.i,(inp.value||'').trim());render()});
$$('.col-remove').forEach(b=>b.onclick=()=>{let sub=S.groups[selected.g].subjects.find(x=>x.name===selected.sub);if(!sub||!canEditSubject(selected.g,selected.sub))return;colPendingRemovals.push({kind:b.dataset.kind,i:+b.dataset.i});let row=b.closest('.col-row');if(row)row.remove()});
let caa=$('#col-add-a');if(caa)caa.onclick=async()=>{let sub=S.groups[selected.g].subjects.find(x=>x.name===selected.sub);if(!sub||!canEditSubject(selected.g,selected.sub))return;colPendingRemovals=[];if(await addColumn(selected.g,sub,'a'))render()};
let cap=$('#col-add-p');if(cap)cap.onclick=async()=>{let sub=S.groups[selected.g].subjects.find(x=>x.name===selected.sub);if(!sub||!canEditSubject(selected.g,selected.sub))return;colPendingRemovals=[];if(await addColumn(selected.g,sub,'p'))render()};let capr=$('#col-add-pr');if(capr)capr.onclick=async()=>{let sub=S.groups[selected.g].subjects.find(x=>x.name===selected.sub);if(!sub||!canEditSubject(selected.g,selected.sub))return;colPendingRemovals=[];if(await addColumn(selected.g,sub,'pr'))render()};let addA=$('#add-activity');if(addA)addA.onclick=async()=>{let sub=S.groups[selected.g].subjects.find(x=>x.name===selected.sub);if(!sub||!canEditSubject(selected.g,selected.sub))return;let name=(prompt('Nombre de la nueva actividad (ej. Debate):')||'').trim();if(!name)return;ensureActivityNames(sub);sub.activityNames.push(name);sub.activities=sub.activities+1;save();render();try{let ok=await cloudSettings(selected.g,sub);if(ok===false)enqueueOp('settings',{g:selected.g,sub:sub.name})}catch(err){console.warn('Actividad no sincronizada',err);enqueueOp('settings',{g:selected.g,sub:sub.name});alert('Sin conexión: la actividad se sincronizará sola cuando vuelva la señal.')}};let addP=$('#add-project');if(addP)addP.onclick=async()=>{let sub=S.groups[selected.g].subjects.find(x=>x.name===selected.sub);if(!sub||!canEditSubject(selected.g,selected.sub))return;let name=(prompt('Nombre del nuevo proyecto (ej. Maqueta):')||'').trim();if(!name)return;ensureProjectNames(sub);sub.projectNames.push(name);sub.projects=sub.projects+1;save();render();try{let ok=await cloudSettings(selected.g,sub);if(ok===false)enqueueOp('settings',{g:selected.g,sub:sub.name})}catch(err){console.warn('Proyecto no sincronizado',err);enqueueOp('settings',{g:selected.g,sub:sub.name});alert('Sin conexión: el proyecto se sincronizará solo cuando vuelva la señal.')}};let addPr=$('#add-practice');if(addPr)addPr.onclick=async()=>{let sub=S.groups[selected.g].subjects.find(x=>x.name===selected.sub);if(!sub||!canEditSubject(selected.g,selected.sub))return;let name=(prompt('Nombre de la nueva práctica (ej. Circuito):')||'').trim();if(!name)return;ensurePracticeNames(sub);sub.practiceNames.push(name);sub.practices=(sub.practices||0)+1;save();render();try{let ok=await cloudSettings(selected.g,sub);if(ok===false)enqueueOp('settings',{g:selected.g,sub:sub.name})}catch(err){console.warn('Práctica no sincronizada',err);enqueueOp('settings',{g:selected.g,sub:sub.name});alert('Sin conexión: la práctica se sincronizará sola cuando vuelva la señal.')}};let fi=$('#json-import');if(fi)fi.onchange=e=>{let f=e.target.files[0];if(f){let r=new FileReader();r.onload=()=>{try{importJSON(JSON.parse(r.result))}catch{alert('El archivo no tiene el formato JSON esperado.')}};r.readAsText(f)}};let egr=$('#export-group');if(egr)egr.onchange=e=>{exportSel={g:+e.target.value,sub:''};render()};let esu=$('#export-subject');if(esu)esu.onchange=e=>{exportSel.sub=e.target.value;render()};let c=$('#export-csv');if(c)c.onclick=()=>download(exportFileName('csv'),new Blob([exportRows().map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n')],{type:'text/csv;charset=utf-8'}));let x=$('#export-xlsx');if(x)x.onclick=()=>download(exportFileName('xlsx'),xlsx(exportRows()));let eg=$('#export-email');if(eg)eg.onclick=()=>sendGradesEmail();let an=$('#annual');if(an)an.onclick=()=>showAnnual();let ar=$('#admin-reload');if(ar)ar.onclick=()=>{adminMsg='';loadAdmin();if(isCarlos())loadArchived()};$$('.admin-copy').forEach(b=>b.onclick=()=>{let row=b.closest('tr'),inp=row?row.querySelector('.admin-link'):null;if(inp&&navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(inp.value)});$$('.admin-regen').forEach(b=>b.onclick=async()=>{if(!confirm('Se genera un enlace nuevo y el anterior deja de funcionar. ¿Continuar?'))return;try{await rpc('regenerate_access_token',{p_token:S.session.token,p_teacher_id:+b.dataset.id});loadAdmin()}catch(e){alert('No se pudo regenerar el enlace.')}});$$('.admin-send').forEach(b=>b.onclick=async()=>{if(sendingLinkId)return;sendingLinkId=+b.dataset.id;adminMsg={text:'Enviando…'};render();try{let d=await callSendLink({action:'admin',director_token:S.session.token,teacher_id:+b.dataset.id});if(d&&d.ok){adminMsg={text:`Enlace enviado a ${d.masked_email}.`,cls:'ok'}}else if(d&&d.error==='rate_limited'){adminMsg={text:'Esa persona ya recibió 3 envíos en la última hora.',cls:'err'}}else if(d&&d.error==='no_email'){adminMsg={text:'Esa persona no tiene correo registrado.',cls:'err'}}else if(d&&d.error==='server_config'){adminMsg={text:'El envío por correo aún no está configurado (faltan variables de entorno).',cls:'err'}}else{adminMsg={text:'No se pudo enviar el correo. Inténtalo de nuevo.',cls:'err'}}}finally{sendingLinkId=null}loadAdmin()});$$('.admin-clear-email').forEach(b=>b.onclick=async()=>{if(!confirm('Se borra el correo registrado de esta persona. Después podrá registrar uno nuevo. ¿Continuar?'))return;try{let r=await rpc('clear_email',{p_director_token:S.session.token,p_teacher_id:+b.dataset.id});if(r&&r.ok){adminMsg={text:'Correo borrado. La persona podrá registrar uno nuevo.',cls:'ok'}}else{adminMsg={text:'No se pudo borrar el correo.',cls:'err'}}}catch(e){adminMsg={text:'No se pudo borrar el correo.',cls:'err'}}loadAdmin()});$$('.archive-restore').forEach(b=>b.onclick=async()=>{if(!isCarlos())return;let arch=(archivedList||[]).find(a=>a.key===b.dataset.key);if(!arch)return;let gd=null;while(gd===null){let v=prompt('¿En qué grupo se restaura a '+arch.snapshot.student.name+'? (1–11)');if(v===null)return;let n=Number((v||'').trim());if(Number.isInteger(n)&&n>=1&&n<=11&&S.groups[n])gd=n;else alert('Escribe un número de grupo válido (1–11).')}let nd=null;while(nd===null){let v=prompt('¿Con qué número de lista en el Grupo '+gd+'?');if(v===null)return;let n=Number((v||'').trim());if(!Number.isInteger(n)||n<1){alert('Escribe un número entero mayor que 0.');continue}if(listNoTaken(gd,arch.snapshot.student.id,n)){alert('Ese número de lista ya lo tiene otro alumno del grupo.');continue}nd=n}if(await restoreStudent(arch,gd,nd))alert('Alumno restaurado en el Grupo '+gd+' con el número '+nd+', con todo su historial.')});
let pe=$('#profile-email-save');if(pe)pe.onclick=async()=>{let e1=($('#profile-email').value||'').trim(),e2=($('#profile-email2').value||'').trim(),m=$('#profile-email-msg');let say=(t,cls)=>{if(m){m.textContent=t;m.className='note'+(cls?' '+cls:'')}};if(!validEmail(e1)){say('Escribe un correo válido.','err');return}if(e1.toLowerCase()!==e2.toLowerCase()){say('Los dos correos no coinciden. Escríbelos de nuevo.','err');return}say('Guardando…');try{let r=await rpc('register_email',{p_name:S.session.name,p_email:e1});if(r&&r.ok){S.session.email=e1.toLowerCase();save();render()}else if(r&&r.error==='already_set'){let u=await resolveToken(S.session.token);if(u&&u.email){S.session.email=u.email;save()}render()}else if(r&&r.error==='invalid_email'){say('Escribe un correo válido.','err')}else{say('No se pudo guardar el correo. Inténtalo de nuevo.','err')}}catch(e){say('Sin conexión: no se pudo guardar el correo.','err')}};let pl=$('#profile-email-later');if(pl)pl.onclick=()=>{emailPromptDismissed=true;render()};let np=$('#notice-publish');if(np)np.onclick=async()=>{let t=($('#notice-text').value||'').trim();if(!t){alert('Escribe el aviso.');return}let r=await cloudAddNotice(t);if(r){S.notices=[r,...(S.notices||[])];save();render()}else{let op=enqueueOp('notice',{text:t});if(op){S.notices=[{id:'tmp-'+op.id,text:t,author_name:S.actor,created_at:new Date().toISOString(),active:true,pending:true},...(S.notices||[])];save();render();alert('Sin conexión: el aviso se publicará solo cuando vuelva la señal.')}else alert('No se pudo publicar el aviso. Inténtalo de nuevo.')}};$$('.notice-del').forEach(b=>b.onclick=async()=>{if(!confirm('¿Borrar este aviso?'))return;let raw=b.dataset.id;if(String(raw).startsWith('tmp-')){removeOp(String(raw).slice(4));S.notices=(S.notices||[]).filter(n=>n.id!==raw);save();render();return}let ok=await cloudDeleteNotice(+raw);if(ok){S.notices=(S.notices||[]).filter(n=>n.id!==+raw);save();render()}else{S.notices=(S.notices||[]).filter(n=>n.id!==+raw);save();enqueueOp('notice-del',{id:+raw});alert('Sin conexión: el aviso se borrará solo cuando vuelva la señal.')}});let tds=$('#term-deadline-save');if(tds)tds.onclick=async()=>{let v=($('#term-deadline').value||'').trim();if(!v){alert('Elige una fecha.');return}let ok=await cloudSetSetting('term'+S.active+'_deadline',v);if(ok){S.termDeadlines=S.termDeadlines||{};S.termDeadlines[S.active]=v;save();render()}else{S.termDeadlines=S.termDeadlines||{};S.termDeadlines[S.active]=v;save();enqueueOp('setting',{key:'term'+S.active+'_deadline',value:v});alert('Sin conexión: la fecha límite se guardará sola cuando vuelva la señal.')}};let am=$('#avg-mode');if(am)am.onchange=e=>{avgMode=e.target.value;render()};let asu=$('#avg-subject');if(asu)asu.onchange=e=>{avgSubject=e.target.value;render()};let ab=$('#avg-break');if(ab)ab.onchange=e=>{avgBreak=e.target.value;render()}}
maybeAdvanceTerm();
render();
// Arranque con enlace permanente: si la URL trae ?t=<token>, validarlo
// contra Supabase y abrir ese panel. Sin sesión guardada se muestra
// la pantalla de acceso.
(async()=>{let q=new URLSearchParams(location.search),t=q.get('t');if(!t)return;if(!API){loginError='Sin conexión a la nube: no se pudo validar el enlace.';render();return}let ok=await enterWithToken(t);if(ok){history.replaceState({},'',location.pathname);V=homeView();render()}else{loginError='Ese enlace no es válido o fue revocado. Pide uno nuevo con tu tarjeta.';render()}})();
// La importación inicial del T1 ya ocurrió en la nube; ningún archivo
// con datos de alumnos se carga desde el sitio (T114). importJSON queda
// solo para la importación manual de archivo en Exportar.
// Arranque v9: primero se vacía la cola de sincronización (con los
// datos locales guardados) y DESPUÉS se refresca desde la nube, para
// que loadCloud no pise cambios locales aún no sincronizados.
(async()=>{await flushOutbox();await loadCloud();maybeAdvanceTerm();loadT1Finals();let rv=ssGet('evalua26-resume');if(rv){ssDel('evalua26-resume');if(['dashboard','calls','capture','risk','students','ranking','reports','log','admin','attendance','attweek','profile','attdetail'].includes(rv)){V=rv;render()}}})();
