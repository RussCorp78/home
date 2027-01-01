'use strict';
const firebaseConfig = {
  apiKey: 'AIzaSyDlrOmEdd6D8Os94_5I_p0uV6NF4elsYa4',
  authDomain: 'fitness-72a9a.firebaseapp.com',
  databaseURL: 'https://fitness-72a9a-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'fitness-72a9a',
  appId: '1:206450021350:web:68b01e96db80648a4a3c27'
};
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const people = new Map([
  ['1a1VZnMgcMMAP69aOS37Kj2yo8u2','Paul'],
  ['PSjpGrCnpNRDK9sLjHT7SjW4S803','Jo'],
  ['zoyvL0pp1zeYtpCwxjZKV7f5v2K3','Miles']
]);
const $ = id => document.getElementById(id);
const login = $('loginScreen'), holding = $('holdingScreen'), app = $('appScreen');
function show(which){login.classList.toggle('hidden',which!=='login');holding.classList.toggle('hidden',which!=='holding');app.classList.toggle('hidden',which!=='app')}
show('login');
$('loginForm').addEventListener('submit',async event=>{
  event.preventDefault();$('loginMessage').textContent='Signing in...';
  try {await auth.signInWithEmailAndPassword($('email').value.trim(),$('password').value);$('password').value=''}
  catch(error){$('loginMessage').textContent='Unable to sign in: '+error.message}
});
auth.onAuthStateChanged(user=>{
  if(!user){trackerSignIn(null);show('login');return}
  if(!people.has(user.uid)){trackerSignIn(null);show('holding');return}
  $('welcome').textContent='Hello '+people.get(user.uid);
  $('loginMessage').textContent='';show('app');loadCalendar();trackerSignIn(user);
  // Only Paul will see the future personal journal tab.
  const journalButton=document.querySelector('[data-section="journalSection"]');
  if(journalButton)journalButton.hidden=user.uid!=='1a1VZnMgcMMAP69aOS37Kj2yo8u2';
  if(user.uid!=='1a1VZnMgcMMAP69aOS37Kj2yo8u2'&&!$('journalSection').classList.contains('hidden'))activate('todosSection');
});
$('signOut').addEventListener('click',()=>auth.signOut());
$('holdingSignOut').addEventListener('click',()=>auth.signOut());
function activate(id){
  document.querySelectorAll('.app-section').forEach(s=>s.classList.toggle('hidden',s.id!==id));
  document.querySelectorAll('.nav-button').forEach(b=>b.classList.toggle('active',b.dataset.section===id));
  if(id==='calendarSection')loadCalendar();
}
document.querySelectorAll('.nav-button').forEach(b=>b.addEventListener('click',()=>activate(b.dataset.section)));
// Retain the existing Cloudflare Worker feed. This is independent of Supabase.
const WORKER='https://tight-mountain-7d4b.paul-russell.workers.dev';
let events=[];
$('refreshCalendar').addEventListener('click',loadCalendar);
$('calendarRangeSelect').addEventListener('change',renderCalendar);
const escapeHtml=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function loadCalendar(){
  $('calendarTodayList').textContent='Loading...';$('calendarUpcomingList').textContent='Loading...';
  try {const response=await fetch(WORKER);if(!response.ok)throw Error('Calendar request failed');events=await response.json();if(!Array.isArray(events))throw Error('Unexpected calendar response');renderCalendar()}
  catch(error){console.error(error);$('calendarTodayList').textContent='Unable to load calendar events.';$('calendarUpcomingList').textContent='Unable to load calendar events.'}
}
function renderCalendar(){
  const today=new Date();today.setHours(0,0,0,0);const tomorrow=new Date(today);tomorrow.setDate(tomorrow.getDate()+1);
  const end=new Date(today);end.setDate(end.getDate()+Number($('calendarRangeSelect').value||14));
  const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const groups=[[],[]];
  for(const event of events){
    const start=event.isAllDay?event.start:new Date(event.start), finish=event.isAllDay?(event.end||event.start):new Date(event.end||event.start);
    if(event.isAllDay){if(start<key(tomorrow)&&finish>key(today))groups[0].push(event);if(start<key(end)&&finish>key(tomorrow))groups[1].push(event)}
    else {if(start<tomorrow&&finish>today)groups[0].push(event);if(start<end&&finish>tomorrow)groups[1].push(event)}
  }
  for(const [i,id] of ['calendarTodayList','calendarUpcomingList'].entries()){
    const target=$(id);target.innerHTML='';
    if(!groups[i].length){target.textContent='No events.';continue}
    for(const event of groups[i]){
      const card=document.createElement('article');card.className='event-card';
      const when=event.isAllDay?String(event.start).slice(0,10):new Date(event.start).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'});
      card.innerHTML='<strong>'+escapeHtml(event.summary||'Untitled event')+'</strong><div>'+escapeHtml(when)+'</div>'+(event.location?'<small>'+escapeHtml(event.location)+'</small>':'');target.append(card)
    }
  }
}
