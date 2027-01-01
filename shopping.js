'use strict';
// Our Home Stage 4: shared shopping list. Requires Firebase and global auth.
(()=>{
 const root=document.getElementById('shoppingSection');if(!root)return;
 root.innerHTML=`<div class="shopping-head"><h2>Shopping List</h2><button type="button" id="shoppingAdd">+ Add Item</button></div>
 <form id="shoppingEditor" class="shopping-editor hidden"><label for="shoppingTitle">Item</label><input id="shoppingTitle" type="text" maxlength="200" required placeholder="What do we need?"><div class="shopping-actions"><button type="button" id="shoppingCancel">Cancel</button><button type="submit" id="shoppingSubmit">Add item</button></div><p id="shoppingFormStatus" role="status"></p></form>
 <p class="shopping-hint">Completed items stay visible until the end of the week, then disappear from this view.</p><p id="shoppingStatus" role="status"></p><div id="shoppingList"></div>`;
 const $=id=>document.getElementById(id),ref=firebase.database().ref('ourHome/shopping');
 const members={'1a1VZnMgcMMAP69aOS37Kj2yo8u2':'Paul','PSjpGrCnpNRDK9sLjHT7SjW4S803':'Jo','zoyvL0pp1zeYtpCwxjZKV7f5v2K3':'Miles'};
 let items={},listening=false;
 function mondayStart(){const d=new Date();const offset=(d.getDay()+6)%7;d.setDate(d.getDate()-offset);d.setHours(0,0,0,0);return d.getTime()}
 function hideForm(){$('shoppingEditor').reset();$('shoppingEditor').classList.add('hidden');$('shoppingFormStatus').textContent=''}
 $('shoppingAdd').addEventListener('click',()=>{$('shoppingEditor').classList.remove('hidden');$('shoppingTitle').focus()});$('shoppingCancel').addEventListener('click',hideForm);
 $('shoppingEditor').addEventListener('submit',async event=>{event.preventDefault();const user=auth.currentUser;if(!user||!members[user.uid])return;const title=$('shoppingTitle').value.trim();if(!title)return;const button=$('shoppingSubmit');button.disabled=true;$('shoppingFormStatus').textContent='Saving...';
  try{await ref.push({title,completed:false,createdBy:user.uid,createdAt:firebase.database.ServerValue.TIMESTAMP,completedAt:null});hideForm()}catch(error){$('shoppingFormStatus').textContent='Unable to save: '+error.message}finally{button.disabled=false}
 });
 function card(id,item){const row=document.createElement('article');row.className='shopping-card'+(item.completed?' completed':'');
  const box=document.createElement('input');box.type='checkbox';box.checked=!!item.completed;box.setAttribute('aria-label','Purchased '+item.title);
  const content=document.createElement('div');content.className='shopping-content';const title=document.createElement('strong');title.textContent=item.title;content.append(title);
  const meta=document.createElement('small');meta.textContent='Added by '+(members[item.createdBy]||'Family member');content.append(meta);
  const del=document.createElement('button');del.type='button';del.textContent='Delete';del.setAttribute('aria-label','Delete '+item.title);row.append(box,content,del);
  box.addEventListener('change',async()=>{box.disabled=true;try{await ref.child(id).update({completed:box.checked,completedAt:box.checked?firebase.database.ServerValue.TIMESTAMP:null})}catch(error){box.checked=!box.checked;alert('Unable to update item: '+error.message)}finally{box.disabled=false}});
  del.addEventListener('click',async()=>{if(!confirm('Delete "'+item.title+'"?'))return;try{await ref.child(id).remove()}catch(error){alert('Unable to delete item: '+error.message)}});return row
 }
 function render(){const list=$('shoppingList');list.innerHTML='';const monday=mondayStart();const rows=Object.entries(items).filter(([,v])=>v&&typeof v.title==='string'&&(!v.completed||Number(v.completedAt||0)>=monday));
  rows.sort((a,b)=>Number(!!a[1].completed)-Number(!!b[1].completed)||Number(b[1].createdAt||0)-Number(a[1].createdAt||0));
  if(!rows.length){const p=document.createElement('p');p.textContent='Your shopping list is empty.';list.append(p);return}
  for(const [id,item] of rows)list.append(card(id,item));
 }
 function start(){if(listening)return;listening=true;$('shoppingStatus').textContent='Loading shopping list...';ref.on('value',snapshot=>{items=snapshot.val()||{};$('shoppingStatus').textContent='';render()},error=>{$('shoppingStatus').textContent='Unable to load shopping list: '+error.message})}
 function stop(){if(!listening)return;listening=false;ref.off();items={};$('shoppingList').innerHTML='';hideForm()}
 auth.onAuthStateChanged(user=>{if(user&&members[user.uid])start();else stop()});
 // Refresh visibility if the page stays open across the start of a new week.
 setInterval(()=>{if(listening)render()},60000);
})();
