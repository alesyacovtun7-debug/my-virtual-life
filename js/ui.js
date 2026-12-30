'use strict';
const $=id=>document.getElementById(id);
const drawings={
  bus:'<path d="M4 17V6q0-3 4-3h8q4 0 4 3v11q0 2-2 2H6q-2 0-2-2Zm0-5h16M8 7h8M7 19v2m10-2v2"/><circle cx="8" cy="15.5" r=".7"/><circle cx="16" cy="15.5" r=".7"/>',
  bedroom:'<path d="M2 19V6m1 9h19v4M3 11h18q1 0 1 4M6 10V7h5v3"/>',
  bath:'<path d="M2 12h20m-19 0 2 6h14l2-6M6 18v2m12-2v2M5 12V6q0-5 5-2l1 2M9 8l4-3"/>',
  laptop:'<path d="M4 16V4h16v12M4 16h16l2 4H2Z"/>',
  sofa:'<path d="M5 10V6q0-2 3-2h8q3 0 3 2v4M2 17v-6a2 2 0 0 1 4 0v3h12v-3a2 2 0 0 1 4 0v6q0 2-3 2H5q-3 0-3-2Zm4 2v2m12-2v2"/>',
  kitchen:'<path d="M4 3v6q3 6 6 0V3M7 3v18m11 0V3q-5 2-4 10h4"/>',
  garden:'<path d="M12 21V10M4 5q8 0 8 8-8 0-8-8Zm16-2q-8 0-8 7 8 1 8-7ZM5 20q7-4 14 0"/>',
  play:'<path d="M6 4v16l14-8z" fill="currentColor"/>',
  resume:'<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6M12 7v5l3 2"/>',
  next:'<path d="m9 5 7 7-7 7"/>',back:'<path d="m15 5-7 7 7 7"/>',
  book:'<path d="M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15M5 9l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1"/>',
  settings:'<path d="M10 2h4l.7 2.6 2 .9L19 4.3 21.7 7l-1.2 2.3.9 2 2.1.7-.5 3.5-2.6.4-1.2 1.8.8 2.4-3.1 2-2-1.7-2 .4L12 23l-3.6-.7-.5-2.5L6 18.6l-2.5.7L1.7 16l1.9-1.9-.3-2.3L1 10.5l1-3.4h2.6l1.7-1.6.1-2.1z" transform="translate(1 0) scale(.93)"/><circle cx="12" cy="12" r="3.6"/>',
  sun:'<g stroke="#d97d0a"><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/><circle cx="12" cy="12" r="6" fill="#ffdb32"/></g>',
  moon:'<path d="M10 2A10 10 0 1 0 22 15 10 10 0 0 1 10 2z" fill="#fed851"/>',
  star:'<path stroke="#db780c" stroke-width="1.4" fill="#ffdc32" d="m12 1 3.5 7 7.5 1-5.5 5.5L19 22l-7-3.5L5 22l1.5-7.5L1 9l7.5-1z"/>',
  x:'<path d="m6 6 12 12M18 6 6 18"/>',check:'<path d="m4 12 5 5L20 6"/>',
  home:'<path d="M2 11 12 2l10 9M5 9v12h5v-6h4v6h5V9"/>',
  rooms:'<path d="m2 5 7-2 6 2 7-2v16l-7 2-6-2-7 2ZM9 3v16m6-14v16"/>',
  sound:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>',
  mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6"/>',
  fast:'<path d="M2 5v14l10-7zm10 0v14l10-7z" fill="currentColor"/>',
  wait:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  in:'<path d="M4 12h16M12 4v16"/>',out:'<path d="M4 12h16"/>',
  reset:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/><circle cx="12" cy="12" r="3"/>',
  rotate:'<path d="M19 11a10 5 0 1 0 2 5m-8-5h7V5"/>',
  hint:'<path d="M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9ZM10 21h4" fill="#ffe661"/>',
  list:'<path d="M9 5h12M9 12h12m-12 7h12M3 5l1 1 2-3m-3 9 1 1 2-3m-3 9 1 1 2-3"/>',
  Energy:'<path d="M13 1 3 14h7l-1 9 12-14h-8z" fill="#ffe03d" stroke="#ffe03d"/>',
  Hunger:'<path d="M7 3c-6 1-5 18 2 18l3-1 3 1c7 0 8-17 2-18l-5 2z" fill="#ff6353" stroke="#fff"/><path d="m12 6 3-5"/>',
  Hygiene:'<path d="M12 2C7 8 4 11 4 15a8 8 0 0 0 16 0c0-4-3-7-8-13Z" fill="#5edcff"/><path d="M8 14q-1 3 2 4"/>',
  Fun:'<circle cx="12" cy="12" r="10" fill="#ffcd33"/><path d="M8 10v-1m8 1V9m-8 6q4 5 8 0" stroke="#ad6618"/>',
  Bladder:'<path d="M3 4h6v9H3zm0 9h18q0 5-6 6l1 3H7l1-3q-5-1-5-6Zm8-3h10" fill="#c1ccfa"/>'
};
function icon(k){return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+drawings[k]+'</svg>'}
function button(cmd,label,k,cls='round'){
  return '<button type="button" class="'+cls+'" data-do="'+cmd+'" title="'+label+'" aria-label="'+label+'">'+(k?icon(k):label)+'</button>';
}
const gel=(cmd,label,cls='')=>button(cmd,label,null,'gel '+cls);
const mini=(cmd,label,k)=>button(cmd,label,k,'mini');
function choice(cmd,label,on){
  return '<button class="choice" data-do="'+cmd+'" aria-pressed="'+on+'">'+label+'</button>';
}
function outfitButtons(chosen,cmd='outfit'){
  return outfits.map(([s,p,a],i)=>'<button data-do="'+cmd+'-'+i+'" aria-pressed="'+(i===chosen)+'" class="outfit" title="'+['Star T-shirt','Blue jacket','Striped T-shirt'][i]+'"><svg viewBox="0 0 64 58"><path d="M22 5q10 10 20 0l11 4 9 13-10 7-5-6v31H17V23l-5 6-10-7 9-13Z" fill="'+s+'" stroke="'+p+'" stroke-width="3" stroke-linejoin="round"/><path fill="'+a+'" d="'+['M32 17l4 8 9 1-7 7 2 9-8-5-8 5 2-9-7-7 9-1Z','M24 9l8 3 8-3v44H24Z','M17 25h30v5H17zm0 10h30v5H17Z'][i]+'"/></svg></button>').join('');
}
document.querySelectorAll('[data-icon]').forEach(n=>{n.innerHTML=icon(n.dataset.icon);if(n.title)n.setAttribute('aria-label',n.title)});
$('menu').innerHTML=[['create','New Game','play'],['continue','Continue','resume'],['help','How to Play','book'],['settings','Settings','settings']].map(([cmd,label,k],i)=>'<button data-do="'+cmd+'" class="gel menuBtn '+(i===0?'green':'')+'">'+icon(k)+label+icon('next')+'</button>').join('');
$('camera').innerHTML=[['in','Zoom in'],['out','Zoom out'],['rotate','Turn camera'],['reset','Show house']].map(([k,v])=>button(k,v,k)).join('');
$('controls').innerHTML=[['pause','Pause'],['play','Normal speed'],['fast','Fast speed'],['wait','Wait until…']].map(([k,v])=>button(k,v,k,'round soft')).join('');
$('controls').querySelector('[data-do="wait"]').insertAdjacentHTML('beforeend','<span id="waitHint" hidden>Set the time!</span>');
$('tools').innerHTML=button('rooms','Rooms and objects','rooms')+button('sound','Sound','sound')+button('settings','Settings','settings')+button('menu','Main menu','home');
$('meters').innerHTML=needs.map(k=>'<div class="meter" id="'+k+'"><label>'+icon(k)+k+'</label><div class="track" role="meter" aria-label="'+k+'" aria-valuemin="0" aria-valuemax="100"><div></div></div></div>').join('');
let notice;
function notify(msg){
  const n=$('status');clearTimeout(notice);
  if($('dialog').open)$('dialog').append(n);else document.body.append(n);
  n.textContent=msg;n.hidden=false;notice=setTimeout(()=>n.hidden=true,3200);
}

const placeTabs=['House','Bedroom','Bathroom','Study','Living room','Kitchen','Garden'];
const placeIcons=['home','bedroom','bath','laptop','sofa','kitchen','garden'];
$('places').innerHTML=placeTabs.map((name,i)=>'<button data-room="'+(i-1)+'" data-do="place-'+(i?i-1:'map')+'">'+icon(placeIcons[i])+name+'</button>').join('')+
  '<select aria-label="Camera view" id="placePicker">'+[...placeTabs,'Front door'].map((name,i)=>'<option value="'+(i-1)+'">'+name+'</option>').join('')+'</select>'+
  '<button id="schoolLink" data-do="door"></button>';
$('placePicker').onchange=e=>{hideContext();view.setRoom(Number(e.target.value))};
