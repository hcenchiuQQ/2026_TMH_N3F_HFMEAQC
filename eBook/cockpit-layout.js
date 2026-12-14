// Reserve the bottom of each original monitor for READY / RPM / HP artwork.
// Question text scrolls inside this area instead of growing into those controls.
export function cockpitTextBox(page, box){
 const [x,y,w,h]=box;
 const limit=page.hp?.track?.[1];
 return [x,y,w,Number.isFinite(limit)?Math.min(h,Math.max(1,limit-21-y)):h];
}

export function cockpitAdvanceBox(page, box){
 if(!page.objects.some(o=>o.kind==='TextObjectFormatter'))return box;
 const [x,y,w,h]=box,track=page.hp?.track;
 const top=Math.max(y,242,track?track[1]+track[3]+6:242);
 return [x,top,w,Math.max(1,Math.min(286,y+h)-top)];
}
