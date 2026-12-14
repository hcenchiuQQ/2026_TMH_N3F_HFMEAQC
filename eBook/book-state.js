export const START_HP=80;
export function fresh(){return {page:1,hp:START_HP,awards:[],visited:[1]};}
export function restore(v,count){if(!v||!Number.isInteger(v.page)||v.page<1||v.page>count)return fresh();return {page:v.page,hp:Number.isFinite(v.hp)?Math.max(0,Math.min(100,v.hp)):START_HP,awards:Array.isArray(v.awards)?v.awards.filter(x=>typeof x==='string').slice(-500):[],visited:Array.isArray(v.visited)?v.visited.filter(x=>Number.isInteger(x)&&x>=1&&x<=count):[v.page]};}
export function advance(state,target,pages,{review=false}={}){const p=pages[target-1];if(!p)return state;const from=pages[state.page-1];let hp=state.hp,awards=[...state.awards];const edge=`${state.page}:${target}`;const decision=from?.name==='排檔';if(!review&&decision){if(p.name==='OK'&&!awards.includes(edge)){hp=Math.min(100,hp+20);awards.push(edge);}else if(p.name==='NO'||p.name.startsWith('分支'))hp=Math.max(0,hp-20);}
 if(!review&&hp===0&&from?.name==='Retry')hp=40;
 return {page:target,hp,awards,visited:[...new Set([...state.visited,target])]};}
export function slotOf(box){const [x,y,w,h]=box;return x+w/2>305?(y+h/2>140?'4':'3'):(y+h/2>140?'2':'1');}

export function sourceGear(id){return id==='P'?'4':id;}
