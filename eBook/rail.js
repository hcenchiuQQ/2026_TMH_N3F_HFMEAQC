import {GATE} from './gate.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// The vertical rail must be entered through its centre junction. A diagonal
// pointer shortcut never teleports the lever into a top/bottom socket.
export function slideHGate(current,target,mode='cross'){
 const g=GATE,band=22;
 if(mode==='left'||mode==='right'){
  const side=mode==='left'?g.left:g.right;
  const movingAcross=mode==='left'?target.x>side+42:target.x<side-42;
  if(Math.abs(current.y-g.mid)<=band&&Math.abs(target.y-g.mid)<=band&&movingAcross){return {x:clamp(target.x,g.left,g.right),y:g.mid,mode:'cross'}}
  return {x:side,y:clamp(target.y,g.top,g.bottom),mode};
 }
 let x=clamp(target.x,g.left,g.right);
 if(Math.abs(target.y-g.mid)<=band){
  if(target.x<=g.left+15)return {x:g.left,y:g.mid,mode:'left'};
  if(target.x>=g.right-15)return {x:g.right,y:g.mid,mode:'right'};
 }
 return {x,y:g.mid,mode:'cross'};
}
export function railDetent(p){const g=GATE;for(const [slot,x,y]of [['1',g.left,g.top],['2',g.left,g.bottom],['3',g.right,g.top],['4',g.right,g.bottom]])if(Math.hypot(p.x-x,p.y-y)<=30)return slot;return null;}
