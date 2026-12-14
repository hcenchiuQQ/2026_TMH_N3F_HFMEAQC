export const screens=['welcome','briefing','corridor','ward','question','success'];
export function initialState(){return {screen:'welcome',hp:80,attempts:0,helpCalled:false,completed:false};}
export function normalizeState(value){if(!value||!screens.includes(value.screen)||!Number.isInteger(value.hp)||value.hp<0||value.hp>100||!Number.isInteger(value.attempts)||value.attempts<0)return initialState();return {screen:value.screen,hp:value.hp,attempts:value.attempts,helpCalled:!!value.helpCalled,completed:!!value.completed};}
export function transition(state,event){const s=normalizeState(state);const routes={welcome:['START','briefing'],briefing:['PATROL','corridor'],corridor:['OPEN','ward'],ward:['APPROACH','question']};const route=routes[s.screen];if(route&&event===route[0])return {...s,screen:route[1]};if(event==='RESET')return initialState();if(s.screen==='question'){
 if(event==='OBSERVE')return {...s,hp:Math.max(0,s.hp-20),attempts:s.attempts+1};
 if(event==='CALL')return {...s,helpCalled:true};
 if(event==='ASSESS')return {...s,screen:'success',hp:Math.min(100,s.hp+20),completed:true};
 if(event==='RESTORE')return {...s,hp:100};
}return s;}
