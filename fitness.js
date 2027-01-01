'use strict';
// Stage 2: shared month calendar renderer and the two Firebase-backed sections.
const MONTHS=['january','february','march','april','may','june','july','august','september','october','november','december'];
const MEMBERS=['Paul','Jo','Miles'];
const MEMBER_UIDS=['1a1VZnMgcMMAP69aOS37Kj2yo8u2','PSjpGrCnpNRDK9sLjHT7SjW4S803','zoyvL0pp1zeYtpCwxjZKV7f5v2K3'];
const PAUL_UID=MEMBER_UIDS[0];
const firebaseDb=firebase.database();
const calendars={fitness:{date:new Date(new Date().getFullYear(),new Date().getMonth(),1),data:{},ref:null,callback:null},journal:{date:new Date(new Date().getFullYear(),new Date().getMonth(),1),data:{},ref:null,callback:null}};
const fmtMonth=date=>date.toLocaleDateString('en-GB',{month:'long',year:'numeric'});
const monthPath=(kind,date)=>`${kind==='fitness'?'calendar':'journal'}/${date.getFullYear()}/${MONTHS[date.getMonth()]}`;
const entryFor=(day)=>{const v=calendars.fitness.data.days?.[day]||{};return [0,1,2].map(i=>typeof v[i]==='string'?v[i]:'')};
function calendarGrid(kind){
 const model=calendars[kind],date=model.date,grid=document.getElementById(kind+'Grid');grid.innerHTML='';
 document.getElementById(kind+'Month').textContent=fmtMonth(date);
 for(const weekday of ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']){const label=document.createElement('div');label.className='track-weekday';label.textContent=weekday;grid.append(label)}
 const offset=(date.getDay()+6)%7;for(let i=0;i<offset;i++){const empty=document.createElement('div');empty.className='track-empty';grid.append(empty)}
 const count=new Date(date.getFullYear(),date.getMonth()+1,0).getDate();let total=0;
 for(let day=1;day<=count;day++){
  const values=kind==='fitness'?entryFor(day):null,record=kind==='journal'?model.data[day]:null;
  const dots=kind==='fitness'?values.map((v,i)=>v.trim()?['#e65c67','#2D6A4F','#C49A32'][i]:null).filter(Boolean):[record?'#3c8eaa':null,record?.run?'#36a575':null,record?.weights?'#ad76d3':null,record?.alcohol?'#e0a143':null].filter(Boolean);
  total+=kind==='fitness'?dots.length:Number(Boolean(record));
  const button=document.createElement('button');button.type='button';button.className='track-day';button.setAttribute('aria-label',`${fmtMonth(date)} ${day}: ${dots.length} indicators`);
  const number=document.createElement('strong');number.textContent=day;const dotsBox=document.createElement('span');dotsBox.className='track-dots';for(const color of dots){const dot=document.createElement('span');dot.className='track-dot';dot.style.backgroundColor=color;dotsBox.append(dot)}button.append(number,dotsBox);
  button.addEventListener('click',()=>kind==='fitness'?openFitnessDay(day):openJournalDay(day));grid.append(button);
 }
 document.getElementById(kind+'Count').textContent=kind==='fitness'?`${total} achievements recorded`:`${total} days logged`;
}
function attachMonth(kind){
 const model=calendars[kind];if(model.ref&&model.callback)model.ref.off('value',model.callback);
 model.data={};calendarGrid(kind);
 model.ref=firebaseDb.ref(monthPath(kind,model.date));
 model.callback=snap=>{model.data=snap.val()||{};calendarGrid(kind)};
 model.ref.on('value',model.callback,error=>{document.getElementById(kind+'Count').textContent='Database access error';console.error(kind,error);alert('Could not load '+kind+': '+error.message)});
}
function shiftMonth(kind,delta){const d=calendars[kind].date;calendars[kind].date=new Date(d.getFullYear(),d.getMonth()+delta,1);attachMonth(kind)}
function initialiseFitness(){
 for(const kind of ['fitness','journal']){
  document.getElementById(kind+'Prev').addEventListener('click',()=>shiftMonth(kind,-1));
  document.getElementById(kind+'Next').addEventListener('click',()=>shiftMonth(kind,1));
  document.getElementById(kind+'Today').addEventListener('click',()=>{const now=new Date();calendars[kind].date=new Date(now.getFullYear(),now.getMonth(),1);attachMonth(kind)});
 }
 document.getElementById('fitnessForm').addEventListener('submit',saveFitness);
 document.getElementById('journalForm').addEventListener('submit',saveJournal);
 for(const kind of ['fitness','journal']){
  document.getElementById(kind+'Cancel').addEventListener('click',()=>closeTracker(kind));
  document.getElementById(kind+'Close').addEventListener('click',()=>closeTracker(kind));
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeTracker('fitness');closeTracker('journal')}});
}
function trackerSignIn(user){
 const isPaul=user?.uid===PAUL_UID;
 document.querySelector('[data-section="journalSection"]').hidden=!isPaul;
 if(!user){for(const kind of ['fitness','journal']){const model=calendars[kind];if(model.ref&&model.callback)model.ref.off('value',model.callback);model.ref=null;model.callback=null;model.data={};closeTracker(kind)}return}
 attachMonth('fitness');if(isPaul)attachMonth('journal');
}
function closeTracker(kind){document.getElementById(kind+'Modal').classList.add('hidden');document.getElementById(kind+'Form').dataset.day=''}
function openFitnessDay(day){
 const values=entryFor(day),user=auth.currentUser,form=document.getElementById('fitnessForm');form.dataset.day=day;
 document.getElementById('fitnessDayTitle').textContent=`${day} ${fmtMonth(calendars.fitness.date)}`;
 MEMBERS.forEach((name,i)=>{const input=document.getElementById('fitnessText'+i);input.value=values[i];input.disabled=!(user&&(user.uid===PAUL_UID||user.uid===MEMBER_UIDS[i]));});
 document.getElementById('fitnessStatus').textContent='';document.getElementById('fitnessModal').classList.remove('hidden');
 const editable=[0,1,2].find(i=>!document.getElementById('fitnessText'+i).disabled);if(editable!==undefined)document.getElementById('fitnessText'+editable).focus();
}
async function saveFitness(event){
 event.preventDefault();const form=event.currentTarget,day=Number(form.dataset.day),old=entryFor(day),changes={};if(!day)return;
 for(let i=0;i<3;i++){const input=document.getElementById('fitnessText'+i);if(input.disabled)continue;const text=input.value.trim();if(text!==old[i])changes[`days/${day}/${i}`]=text||null}
 if(!Object.keys(changes).length){closeTracker('fitness');return}
 const button=document.getElementById('fitnessSave');button.disabled=true;document.getElementById('fitnessStatus').textContent='Saving...';
 try{await calendars.fitness.ref.update(changes);closeTracker('fitness')}catch(error){document.getElementById('fitnessStatus').textContent=error.message}finally{button.disabled=false}
}
function openJournalDay(day){
 if(auth.currentUser?.uid!==PAUL_UID)return;
 const form=document.getElementById('journalForm'),entry=calendars.journal.data[day]||{};form.dataset.day=day;
 document.getElementById('journalDayTitle').textContent=`${day} ${fmtMonth(calendars.journal.date)}`;
 for(const id of ['weight','water','steps'])document.getElementById('journal_'+id).value=entry[id]??'';
 for(const id of ['run','weights','alcohol'])document.getElementById('journal_'+id).checked=Boolean(entry[id]);
 document.getElementById('journal_notes').value=entry.notes||'';document.getElementById('journalStatus').textContent='';document.getElementById('journalModal').classList.remove('hidden');document.getElementById('journal_weight').focus();
}
async function saveJournal(event){
 event.preventDefault();const day=Number(event.currentTarget.dataset.day);if(!day||auth.currentUser?.uid!==PAUL_UID)return;
 const w=document.getElementById('journal_weight').value,       water=document.getElementById('journal_water').value,       steps=document.getElementById('journal_steps').value;
 const entry={weight:w===''?null:Number(w),water:water===''?null:Number(water),steps:steps===''?null:Number(steps),run:document.getElementById('journal_run').checked,weights:document.getElementById('journal_weights').checked,alcohol:document.getElementById('journal_alcohol').checked,notes:document.getElementById('journal_notes').value.trim()};
 if((w!==''&&(entry.weight<0||entry.weight>500))||(water!==''&&(entry.water<0||entry.water>30))){document.getElementById('journalStatus').textContent='Check the weight and water values.';return}
 const has=w!==''||water!==''||steps!==''||entry.run||entry.weights||entry.alcohol||entry.notes!=='';
 const button=document.getElementById('journalSave');button.disabled=true;document.getElementById('journalStatus').textContent='Saving...';
 try{await calendars.journal.ref.child(String(day)).set(has?entry:null);closeTracker('journal')}catch(error){document.getElementById('journalStatus').textContent=error.message}finally{button.disabled=false}
}
initialiseFitness();
