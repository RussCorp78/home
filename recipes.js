'use strict';
// Our Home Stage 5: Firebase recipe collection. Requires global auth and Firebase SDK.
(()=>{
 const root=document.getElementById('recipeSection');if(!root)return;
 root.innerHTML=`<div class="recipe-top"><h2>Recipe Collection</h2><button type="button" id="recipeAdd">+ Add Recipe</button></div>
 <form id="recipeEditor" class="recipe-editor hidden"><label>Recipe title<input id="recipeTitle" required maxlength="200"></label><div class="recipe-fields"><label>Category<input id="recipeCategory" maxlength="60" placeholder="e.g. Dinner, Baking"></label><label>Prep time<input id="recipePrep" maxlength="60" placeholder="e.g. 15 mins"></label><label>Cook time<input id="recipeCook" maxlength="60" placeholder="e.g. 30 mins"></label></div><label>Ingredients (one per line)<textarea id="recipeIngredients" rows="6" required maxlength="15000"></textarea></label><label>Instructions (one step per line)<textarea id="recipeInstructions" rows="7" required maxlength="20000"></textarea></label><div class="recipe-actions"><span id="recipeFormStatus" role="status"></span><button type="button" id="recipeCancel">Cancel</button><button type="submit" id="recipeSave">Save recipe</button></div></form>
 <div id="recipeBrowse"><div class="recipe-filters"><input id="recipeSearch" type="search" placeholder="Search recipes or ingredients..." aria-label="Search recipes"><select id="recipeFilter" aria-label="Category"><option value="">All categories</option></select></div><p id="recipeStatus" role="status"></p><div id="recipeGrid" class="recipe-grid"></div></div>
 <div id="recipeDetail" class="recipe-detail hidden"><button type="button" id="recipeBack">← Back to recipes</button><h2 id="recipeDetailTitle"></h2><p id="recipeDetailMeta"></p><div class="recipe-detail-columns"><div><h3>Ingredients</h3><ul id="recipeDetailIngredients"></ul></div><div><h3>Instructions</h3><ol id="recipeDetailInstructions"></ol></div></div><div class="recipe-actions"><button type="button" id="recipeEdit">Edit</button><button type="button" id="recipeDelete">Delete</button></div></div>`;
 const $=id=>document.getElementById(id),ref=firebase.database().ref('ourHome/recipes');
 const members={'1a1VZnMgcMMAP69aOS37Kj2yo8u2':'Paul','PSjpGrCnpNRDK9sLjHT7SjW4S803':'Jo','zoyvL0pp1zeYtpCwxjZKV7f5v2K3':'Miles'};
 let recipes={},listening=false,editing=null,selected=null;
 const lines=value=>value.split('\n').map(v=>v.trim()).filter(Boolean);
 function showBrowse(){$('recipeBrowse').classList.remove('hidden');$('recipeDetail').classList.add('hidden')}
 function hideEditor(){editing=null;$('recipeEditor').reset();$('recipeEditor').classList.add('hidden');$('recipeFormStatus').textContent='';$('recipeSave').textContent='Save recipe'}
 function openEditor(id=null){const recipe=id?recipes[id]:null;editing=id;showBrowse();$('recipeEditor').classList.remove('hidden');$('recipeTitle').value=recipe?.title||'';$('recipeCategory').value=recipe?.category||'';$('recipePrep').value=recipe?.prepTime||'';$('recipeCook').value=recipe?.cookTime||'';$('recipeIngredients').value=(recipe?.ingredients||[]).join('\n');$('recipeInstructions').value=(recipe?.instructions||[]).join('\n');$('recipeSave').textContent=id?'Save changes':'Save recipe';$('recipeFormStatus').textContent='';$('recipeTitle').focus()}
 $('recipeAdd').addEventListener('click',()=>openEditor());$('recipeCancel').addEventListener('click',hideEditor);$('recipeBack').addEventListener('click',showBrowse);
 $('recipeSearch').addEventListener('input',render);$('recipeFilter').addEventListener('change',render);
 $('recipeEditor').addEventListener('submit',async event=>{event.preventDefault();const user=auth.currentUser;if(!user||!members[user.uid])return;
  const title=$('recipeTitle').value.trim(),category=$('recipeCategory').value.trim(),prepTime=$('recipePrep').value.trim(),cookTime=$('recipeCook').value.trim(),ingredients=lines($('recipeIngredients').value),instructions=lines($('recipeInstructions').value);
  if(!title||!ingredients.length||!instructions.length)return;const button=$('recipeSave');button.disabled=true;$('recipeFormStatus').textContent='Saving...';
  try{const item={title,category,prepTime,cookTime,ingredients,instructions};if(editing)await ref.child(editing).update(item);else await ref.push({...item,createdBy:user.uid,createdAt:firebase.database.ServerValue.TIMESTAMP});hideEditor()}
  catch(error){$('recipeFormStatus').textContent='Unable to save: '+error.message}finally{button.disabled=false}
 });
 function openDetail(id){selected=id;const recipe=recipes[id];if(!recipe)return;hideEditor();$('recipeBrowse').classList.add('hidden');$('recipeDetail').classList.remove('hidden');$('recipeDetailTitle').textContent=recipe.title;$('recipeDetailMeta').textContent=`${recipe.category||'General'} · Prep: ${recipe.prepTime||'N/A'} · Cook: ${recipe.cookTime||'N/A'}`;
  for(const [elementId,values] of [['recipeDetailIngredients',recipe.ingredients||[]],['recipeDetailInstructions',recipe.instructions||[]]]){const list=$(elementId);list.innerHTML='';for(const value of values){const li=document.createElement('li');li.textContent=value;list.append(li)}}
 }
 $('recipeEdit').addEventListener('click',()=>{if(selected)openEditor(selected)});
 $('recipeDelete').addEventListener('click',async()=>{if(!selected||!recipes[selected])return;if(!confirm('Delete "'+recipes[selected].title+'"?'))return;try{await ref.child(selected).remove();selected=null;showBrowse()}catch(error){alert('Unable to delete recipe: '+error.message)}});
 function render(){const grid=$('recipeGrid');grid.innerHTML='';const query=$('recipeSearch').value.trim().toLowerCase(),filter=$('recipeFilter').value;
  const values=Object.entries(recipes).filter(([,v])=>v&&typeof v.title==='string');
  const categories=[...new Set(values.map(([,v])=>v.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b));const selector=$('recipeFilter');selector.innerHTML='<option value="">All categories</option>';for(const category of categories){const option=document.createElement('option');option.value=category;option.textContent=category;selector.append(option)}selector.value=categories.includes(filter)?filter:'';
  const matches=values.filter(([,v])=>(!selector.value||v.category===selector.value)&&(!query||v.title.toLowerCase().includes(query)||(v.ingredients||[]).some(ingredient=>ingredient.toLowerCase().includes(query))));
  matches.sort((a,b)=>a[1].title.localeCompare(b[1].title));if(!matches.length){const p=document.createElement('p');p.textContent='No recipes found.';grid.append(p);return}
  for(const [id,recipe] of matches){const card=document.createElement('button');card.type='button';card.className='recipe-tile';const h=document.createElement('strong');h.textContent=recipe.title;const meta=document.createElement('small');meta.textContent=`${recipe.category||'General'} · ${recipe.cookTime||''}`;card.append(h,meta);card.addEventListener('click',()=>openDetail(id));grid.append(card)}
 }
 function start(){if(listening)return;listening=true;$('recipeStatus').textContent='Loading recipes...';ref.on('value',snap=>{recipes=snap.val()||{};$('recipeStatus').textContent='';render();if(selected&&recipes[selected]&&!$('recipeDetail').classList.contains('hidden'))openDetail(selected)},error=>{$('recipeStatus').textContent='Unable to load recipes: '+error.message})}
 function stop(){if(!listening)return;listening=false;ref.off();recipes={};selected=null;hideEditor();showBrowse();$('recipeGrid').innerHTML=''}
 auth.onAuthStateChanged(user=>{if(user&&members[user.uid])start();else stop()});
})();
