export const ROLE_PAGES=[39,40,72,108];
export const ROLES=[
 {id:'circulating',page:40,target:41,name:'流動／給藥護理師',tag:'LOGISTICS',intro:'負責監測、備物與給藥，配合團隊指令支援急救。'},
 {id:'leader',page:72,target:73,name:'護理 Team Leader',tag:'TEAM LEADER',intro:'掌握全局、分派任務與追蹤進度，協調團隊溝通及交班。'},
 {id:'airway',page:108,target:109,name:'呼吸道護理師',tag:'AIRWAY',intro:'負責呼吸道照護、通氣與相關備物，配合團隊維持氧合。'}
];
export const roleById=id=>ROLES.find(r=>r.id===id)||null;
export const roleForPage=n=>ROLES.find(r=>r.page===n)||null;
export function cycleRole(id,step){const i=ROLES.findIndex(r=>r.id===id);return ROLES[((i<0?(step>0?-1:0):i)+step+ROLES.length)%ROLES.length]}
export function swipeRole(id,dx,dy){return Math.abs(dx)>=55&&Math.abs(dx)>Math.abs(dy)*1.5?cycleRole(id,dx<0?1:-1):null}

export function roleActivation(selected,id){const role=roleById(id);return role?{action:selected===id?'confirm':'select',role}:null}
