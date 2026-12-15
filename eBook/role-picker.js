import {ROLES,roleById,cycleRole,swipeRole} from './role-state.js';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// One controller owns one mounted picker. Selecting changes only this scene;
// its sole navigation callback belongs to the explicit confirmation button.
export function mountRolePicker(root,{pages,initial=null,onSelect,onEnter,onType,onTone,onError,onBack}){
 let selected=null,disposed=false,request=0,start=null,suppressClickUntil=0;
 const artUrl=role=>pages[role.page-1].bg;
 root.insertAdjacentHTML('beforeend',`<div class="role-selector"><div class="role-arts" aria-hidden="true"><img class="role-art" alt=""><img class="role-art" alt=""></div>${onBack?'<button class="role-back" type="button">回主賽站</button>':''}<div class="role-tabs" role="tablist" aria-label="選擇專業角色">${ROLES.map((r,i)=>`<button class="role-hit role-hit-${i}" type="button" role="tab" id="role-${r.id}" data-role="${r.id}" aria-selected="false" aria-controls="role-details" tabindex="${i===0?0:-1}"><span>${esc(r.name)}</span></button>`).join('')}</div><section class="role-details" id="role-details" role="tabpanel" aria-label="角色任務介紹"><div class="role-detail-copy"><small id="role-tag">CHOOSE YOUR ROLE</small><h2 id="role-name">選擇您的專業角色</h2><p class="role-description" data-text="點擊角色查看任務，亦可左右滑動切換；確認後進入專屬賽站。"></p></div><button class="role-enter" type="button" disabled>請先選擇角色</button></section></div>`);
 const ui=root.querySelector('.role-selector'),tabs=[...ui.querySelectorAll('[data-role]')],arts=[...ui.querySelectorAll('.role-art')],enter=ui.querySelector('.role-enter'),description=ui.querySelector('.role-description');let front=0;
 const showImage=src=>new Promise((resolve,reject)=>{const image=new Image();image.onload=resolve;image.onerror=reject;image.src=src});
 async function choose(id,{focus=false,silent=false}={}){
  const role=roleById(id);if(!role||disposed)return;if(role.id===selected){if(focus)tabs.find(t=>t.dataset.role===id).focus({preventScroll:true});return}
  selected=id;const version=++request;enter.disabled=true;enter.textContent='準備賽站…';onSelect?.(id);if(!silent)onTone?.();
  tabs.forEach(tab=>{const active=tab.dataset.role===id;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;if(active&&focus)tab.focus({preventScroll:true})});
  ui.querySelector('#role-tag').textContent=role.tag;ui.querySelector('#role-name').textContent=role.name;description.dataset.text=role.intro;description.setAttribute('aria-label',role.intro);onType?.(description);
  ui.dataset.selected=id;ui.querySelector('.role-details').setAttribute('aria-labelledby','role-'+id);
  try{await showImage(artUrl(role));if(disposed||version!==request)return;const next=1-front;arts[next].src=artUrl(role);arts[next].classList.add('active');arts[front].classList.remove('active');front=next}
  catch{if(disposed||version!==request)return;onError?.()}
  if(disposed||version!==request)return;enter.disabled=false;enter.textContent='進入專屬賽站';enter.setAttribute('aria-label','進入'+role.name+'專屬賽站');
 }
 function click(e){if(performance.now()<suppressClickUntil){e.preventDefault();e.stopPropagation();return}if(e.target.closest('.role-back')){onBack?.();return}const tab=e.target.closest('[data-role]');if(tab){choose(tab.dataset.role);return}if(e.target.closest('.role-enter')&&!enter.disabled){const role=roleById(selected);if(role){enter.disabled=true;onEnter(role.target)}}}
 function key(e){const tab=e.target.closest('[data-role]');if(!tab)return;const steps={ArrowLeft:-1,ArrowRight:1};let role;if(e.key in steps)role=cycleRole(selected,steps[e.key]);else if(e.key==='Home')role=ROLES[0];else if(e.key==='End')role=ROLES.at(-1);if(role){e.preventDefault();choose(role.id,{focus:true})}}
 function down(e){if(e.button!==0||e.target.closest('.role-details'))return;start={id:e.pointerId,x:e.clientX,y:e.clientY}}
 function up(e){if(!start||start.id!==e.pointerId)return;const rect=ui.getBoundingClientRect(),dx=(e.clientX-start.x)/rect.width*1280,dy=(e.clientY-start.y)/rect.height*720;start=null;const role=swipeRole(selected,dx,dy);if(role){suppressClickUntil=performance.now()+450;choose(role.id)}}
 const cancel=()=>{start=null};ui.addEventListener('click',click,true);ui.addEventListener('keydown',key);ui.addEventListener('pointerdown',down);ui.addEventListener('pointerup',up);ui.addEventListener('pointercancel',cancel);
 for(const r of ROLES){const im=new Image();im.src=artUrl(r)}
 if(initial)choose(initial,{silent:true});else onType?.(description);
 return ()=>{disposed=true;++request;start=null;ui.removeEventListener('click',click,true);ui.removeEventListener('keydown',key);ui.removeEventListener('pointerdown',down);ui.removeEventListener('pointerup',up);ui.removeEventListener('pointercancel',cancel)};
}
