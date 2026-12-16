import {ROLES,roleById,cycleRole,swipeRole,roleActivation} from './role-state.js';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// Each selection uses the author's complete selected-pose artwork (40/72/108).
export function mountRolePicker(root,{pages,initial=null,onSelect,onConfirm,onTone,onBack,onError}){
 let selected=null,shownRole=null,disposed=false,request=0,loading=false,start=null,suppressClickUntil=0,front=0;
 root.insertAdjacentHTML('beforeend',`<div class="role-selector"><div class="role-arts" aria-hidden="true"><img class="role-art" alt=""><img class="role-art" alt=""></div><div class="role-dimmers" aria-hidden="true">${ROLES.map(r=>`<div class="role-dimmer" data-dimmer="${r.id}"></div>`).join('')}</div>${onBack?'<button class="role-back" type="button" aria-label="回主賽站" hidden></button>':''}<div class="role-tabs" role="tablist" aria-label="左右滑動選擇專業角色">${ROLES.map((r,i)=>`<button class="role-hit role-hit-${i}" type="button" role="tab" id="role-${r.id}" data-role="${r.id}" aria-label="${esc(r.name)}，可左右滑動，點擊選取，再點一次確認" aria-selected="false" tabindex="${i===0?0:-1}"></button>`).join('')}</div><p class="role-hint" role="status">左右滑動選角・再點角色確認</p></div>`);
 const ui=root.querySelector('.role-selector'),tabs=[...ui.querySelectorAll('[data-role]')],arts=[...ui.querySelectorAll('.role-art')],back=ui.querySelector('.role-back'),hint=ui.querySelector('.role-hint');
 function paintSelection(id,focus=false){tabs.forEach((tab,i)=>{const active=tab.dataset.role===id;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active||!id&&i===0?0:-1;if(active&&focus)tab.focus({preventScroll:true})});if(id)ui.dataset.selected=id;else delete ui.dataset.selected;if(back)back.hidden=!id}
 const load=src=>new Promise((resolve,reject)=>{const im=new Image();im.onload=resolve;im.onerror=reject;im.src=src});
 async function choose(id,{focus=false,silent=false,direction=1}={}){
  const role=roleById(id);if(!role||disposed)return;if(selected===id){if(focus)tabs.find(t=>t.dataset.role===id).focus({preventScroll:true});return}
  selected=id;const version=++request;loading=true;paintSelection(id,focus);onSelect?.(id);if(!silent)onTone?.();hint.textContent='角色素材載入中…';ui.setAttribute('aria-busy','true');
  const src=pages[role.page-1].bg;
  try{await load(src);if(disposed||version!==request)return;const next=1-front;arts[next].src=src;arts[next].dataset.sourcePage=String(role.page);arts[next].style.setProperty('--arrival-x',(direction*20)+'px');arts[next].classList.add('active');arts[front].classList.remove('active');front=next;shownRole=id}
  catch{if(disposed||version!==request)return;selected=shownRole;paintSelection(shownRole);onSelect?.(shownRole);onError?.()}
  if(disposed||version!==request)return;loading=false;ui.removeAttribute('aria-busy');hint.textContent='左右滑動選角・再點角色確認';
 }
 function click(e){if(performance.now()<suppressClickUntil){e.preventDefault();e.stopPropagation();return}if(e.target.closest('.role-back')){onBack?.();return}const tab=e.target.closest('[data-role]');if(!tab)return;const decision=roleActivation(selected,tab.dataset.role);if(!decision)return;if(decision.action==='confirm'){if(!loading)onConfirm?.(decision.role);return}choose(decision.role.id,{direction:ROLES.findIndex(r=>r.id===decision.role.id)>=ROLES.findIndex(r=>r.id===selected)?1:-1})}
 function key(e){const tab=e.target.closest('[data-role]');if(!tab)return;const steps={ArrowLeft:-1,ArrowRight:1};let role;if(e.key in steps)role=cycleRole(selected,steps[e.key]);else if(e.key==='Home')role=ROLES[0];else if(e.key==='End')role=ROLES.at(-1);if(role){e.preventDefault();choose(role.id,{focus:true,direction:steps[e.key]||1})}}
 function coords(e){const rect=ui.getBoundingClientRect();return {x:e.clientX/rect.width*1280,y:e.clientY/rect.height*720}}
 function down(e){if(e.button!==0||e.target.closest('.role-back'))return;const p=coords(e);start={id:e.pointerId,x:p.x,y:p.y,dragging:false}}
 function move(e){if(!start||start.id!==e.pointerId)return;const p=coords(e),dx=p.x-start.x,dy=p.y-start.y;if(!start.dragging&&Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.5){start.dragging=true;ui.setPointerCapture(e.pointerId);ui.classList.add('dragging')}if(start.dragging){e.preventDefault();ui.style.setProperty('--drag-x',Math.max(-65,Math.min(65,dx*.17))+'px')}}
 function releaseCapture(id){try{if(ui.hasPointerCapture(id))ui.releasePointerCapture(id)}catch{}}
 function up(e){if(!start||start.id!==e.pointerId)return;const p=coords(e),dx=p.x-start.x,dy=p.y-start.y,wasDragging=start.dragging;start=null;ui.classList.remove('dragging');ui.style.removeProperty('--drag-x');releaseCapture(e.pointerId);const role=swipeRole(selected,dx,dy);if(role){suppressClickUntil=performance.now()+450;choose(role.id,{direction:dx<0?1:-1})}else if(wasDragging)suppressClickUntil=performance.now()+350}
 function cancel(){const id=start?.id;start=null;ui.classList.remove('dragging');ui.style.removeProperty('--drag-x');if(id!==undefined)releaseCapture(id)}
 ui.addEventListener('click',click,true);ui.addEventListener('keydown',key);ui.addEventListener('pointerdown',down);ui.addEventListener('pointermove',move);ui.addEventListener('pointerup',up);ui.addEventListener('pointercancel',cancel);ui.addEventListener('lostpointercapture',cancel);
 for(const r of ROLES){const im=new Image();im.src=pages[r.page-1].bg}
 if(initial)choose(initial,{silent:true});
 return ()=>{disposed=true;++request;cancel();ui.removeEventListener('click',click,true);ui.removeEventListener('keydown',key);ui.removeEventListener('pointerdown',down);ui.removeEventListener('pointermove',move);ui.removeEventListener('pointerup',up);ui.removeEventListener('pointercancel',cancel);ui.removeEventListener('lostpointercapture',cancel)};
}
