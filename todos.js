'use strict';
// Our Home Stage 3: shared Firebase to-do list.
// Requires Firebase app/auth/database scripts and the existing global auth variable.
(()=>{
 const root=document.getElementById('todosSection');if(!root)return;
 root.innerHTML=`<div class="todo-head"><h2>To Do</h2><button type="button" id="todoAdd">+ Add</button></div>
 <form id="todoEditor" class="todo-editor hidden"><label>Task<input id="todoTitle" maxlength="200" required placeholder="What needs doing?"></label><label>Due date<input id="todoDue" type="date"></label><label>Notes<textarea id="todoNotes" maxlength="3000" rows="3" placeholder="Optional notes"></textarea></label><div class="todo-actions"><span id="todoFormStatus" role="status"></span><button type="button" id="todoCancel">Cancel</button><button type="submit" id="todoSubmit">Add task</button></div></form>
 <p id="todoStatus" role="status"></p><div id="todoList"></div>`;
 const $=id=>document.getElementById(id),db=firebase.database().ref('ourHome/todos');
 const names={'1a1VZnMgcMMAP69aOS37Kj2yo8u2':'Paul','PSjpGrCnpNRDK9sLjHT7SjW4S803':'Jo','zoyvL0pp1zeYtpCwxjZKV7f5v2K3':'Miles'};
 let items={},active=false,editing=null;
 function escapeHtml(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
 function reset(){editing=null;$('todoEditor').reset();$('todoEditor').classList.add('hidden');$('todoSubmit').textContent='Add task';$('todoFormStatus').textContent=''}
 function editor(item=null,id=null){editing=id;$('todoTitle').value=item?.title||'';$('todoDue').value=item?.dueDate||'';$('todoNotes').value=item?.notes||'';$('todoSubmit').textContent=id?'Save changes':'Add task';$('todoFormStatus').textContent='';$('todoEditor').classList.remove('hidden');$('todoTitle').focus()}
 $('todoAdd').addEventListener('click',()=>editor());$('todoCancel').addEventListener('click',reset);
 $('todoEditor').addEventListener('submit',async e=>{e.preventDefault();const user=auth.currentUser;if(!user||!names[user.uid])return;
  const title=$('todoTitle').value.trim(),notes=$('todoNotes').value.trim(),dueDate=$('todoDue').value||null;if(!title)return;
  const btn=$('todoSubmit');btn.disabled=true;$('todoFormStatus').textContent='Saving...';
  try{if(editing){await db.child(editing).update({title,notes,dueDate})}else{await db.push({title,notes,dueDate,completed:false,createdBy:user.uid,createdAt:firebase.database.ServerValue.TIMESTAMP,completedAt:null})}reset()}
  catch(error){$('todoFormStatus').textContent='Could not save: '+error.message}finally{btn.disabled=false}
 });
 function makeCard(id,item){const card=document.createElement('article');card.className='todo-card'+(item.completed?' done':'');
  const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.checked=!!item.completed;checkbox.setAttribute('aria-label','Complete '+item.title);
  const content=document.createElement('div');content.className='todo-content';const title=document.createElement('strong');title.textContent=item.title;content.append(title);
  if(item.dueDate){const due=document.createElement('small');const d=new Date(item.dueDate+'T12:00:00');due.textContent='Due '+d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});content.append(due)}
  if(item.notes){const notes=document.createElement('p');notes.textContent=item.notes;content.append(notes)}
  const by=document.createElement('small');by.textContent='Added by '+(names[item.createdBy]||'Family member');content.append(by);
  const buttons=document.createElement('div');buttons.className='todo-card-actions';const edit=document.createElement('button');edit.type='button';edit.textContent='Edit';const del=document.createElement('button');del.type='button';del.textContent='Delete';buttons.append(edit,del);card.append(checkbox,content,buttons);
  checkbox.addEventListener('change',async()=>{checkbox.disabled=true;try{await db.child(id).update({completed:checkbox.checked,completedAt:checkbox.checked?firebase.database.ServerValue.TIMESTAMP:null})}catch(error){alert('Unable to update task: '+error.message);checkbox.checked=!checkbox.checked}finally{checkbox.disabled=false}});
  edit.addEventListener('click',()=>editor(item,id));del.addEventListener('click',async()=>{if(!confirm('Delete "'+item.title+'"?'))return;try{await db.child(id).remove()}catch(error){alert('Unable to delete task: '+error.message)}});return card;
 }
 function render(){const list=$('todoList');list.innerHTML='';const all=Object.entries(items).filter(([,v])=>v&&typeof v.title==='string');
  if(!all.length){list.innerHTML='<p>No tasks yet. Use + Add to create one.</p>';return}
  all.sort((a,b)=>Number(!!a[1].completed)-Number(!!b[1].completed)||(a[1].dueDate||'9999').localeCompare(b[1].dueDate||'9999')||Number(b[1].createdAt||0)-Number(a[1].createdAt||0));
  for(const [label,completed] of [['To do',false],['Completed',true]]){const group=all.filter(([,v])=>!!v.completed===completed);if(!group.length)continue;const h=document.createElement('h3');h.textContent=label;list.append(h);for(const [id,item] of group)list.append(makeCard(id,item))}
 }
 function start(){if(active)return;active=true;$('todoStatus').textContent='Loading tasks...';db.on('value',snap=>{items=snap.val()||{};$('todoStatus').textContent='';render()},error=>{$('todoStatus').textContent='Unable to load tasks: '+error.message})}
 function stop(){if(!active)return;active=false;db.off();items={};$('todoList').innerHTML='';reset()}
 auth.onAuthStateChanged(user=>{if(user&&names[user.uid])start();else stop()});
})();
