export const GATE={left:595,right:924,mid:338,top:241,bottom:451,neutral:{x:760,y:338}};
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function projectGate(point,mode='cross'){
 let {x,y}=point;const g=GATE;
 if(mode==='left'&&Math.abs(y-g.mid)<36&&x>g.left+55)mode='cross';
 if(mode==='right'&&Math.abs(y-g.mid)<36&&x<g.right-55)mode='cross';
 if(mode==='cross'){
  if(x<g.left+43&&Math.abs(y-g.mid)>27)mode='left';
  else if(x>g.right-43&&Math.abs(y-g.mid)>27)mode='right';
 }
 if(mode==='left')return {x:g.left,y:clamp(y,g.top,g.bottom),mode};
 if(mode==='right')return {x:g.right,y:clamp(y,g.top,g.bottom),mode};
 return {x:clamp(x,g.left,g.right),y:g.mid,mode:'cross'};
}
export function nearestGear(point){const slots=[{id:'1',x:GATE.left,y:GATE.top},{id:'2',x:GATE.left,y:GATE.bottom},{id:'3',x:GATE.right,y:GATE.top},{id:'P',x:GATE.right,y:GATE.bottom}];const found=slots.find(p=>Math.hypot(point.x-p.x,point.y-p.y)<=52);return found?.id??null;}
export function slotPosition(id){return {1:{x:GATE.left,y:GATE.top},2:{x:GATE.left,y:GATE.bottom},3:{x:GATE.right,y:GATE.top},P:{x:GATE.right,y:GATE.bottom}}[id]??GATE.neutral;}
