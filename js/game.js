'use strict';
const key='guru.my-virtual-life.v1';
function load(name){try{return JSON.parse(localStorage.getItem(key+name))}catch{return null}}
function store(name,value){
  try{localStorage.setItem(key+name,JSON.stringify(value))}
  catch{notify('Storage unavailable. Keep this window open to play.')}
}
const options={sound:true,slow:false,full:false,...load('.settings')};
let saved=load('.save'), run, day, view, page, modal='', speed=1, fraction=0, selected=null;
let draft={girl:true,name:'Mia',hair:0,outfit:0};
let message, msgTimer, rewardTimer, nextTimer, warnTime=0;
const dialog=$('dialog'),find=cmd=>document.querySelector('[data-do="'+cmd+'"]');
const inGame=()=>page==='game';
const isMission=()=>day?.level>=0;
const current=()=>mission(day);
const step=()=>current()?.steps[day.step];
const command=()=>current()?.[options.full?'b':'a']||'Choose an object to start your day.';
const story=e=>phrase(e,options.full);
const modeChoice=()=>'<div class="row">'+choice('a1','Beginner · A1',!options.full)+choice('a2','Elementary · A2',options.full)+'</div>';
function save(){
  if(!day||!run)return;
  saved=run;store('.save',run);
}
function freeze(){
  view?.pause(dialog.open||inGame()&&speed===0);
  updateWaitHint();
}
function unpopup(){
  if($('status')){$('status').hidden=true;document.body.append($('status'))}
  dialog.close();modal='';freeze();voice.stop();
}
function popup(type,title,content,locked=false){
  clearTimeout(nextTimer);if(type!=='final')voice.stop();modal=type;
  if($('status')){$('status').hidden=true;document.body.append($('status'))}
  dialog.innerHTML='<header><h2>'+title+'</h2>'+(locked?'':button('close','Close','x','round close'))+'</header><div class="body">'+content+'</div>';
  if(!dialog.open)dialog.showModal();dialog.scrollTop=0;freeze();
}
function hideContext(){$('context').hidden=true;selected=null;hover()}
function clearMessages(){
  clearTimeout(msgTimer);clearTimeout(nextTimer);clearTimeout(rewardTimer);
  $('reward').hidden=true;$('balloon').hidden=true;message=null;hideContext();
}
function showPage(id){
  clearMessages();unpopup();view?.stop();
  document.querySelectorAll('.page').forEach(p=>p.hidden=p.id!==id);page=id;
  if(id==='home'){
    find('continue').disabled=!saved;
    find('continue').title=saved?'Resume your saved day':'Start a new game to save a day';
  }
}
function requireView(){
  if(view)return true;
  try{
    view=createView($('scene'),{tick,hover,select,perform,room:roomLabel,moving:motionStatus,project:projectLabels,skip:u=>drawClock(Math.min(1439,day.time+Math.floor(u*schoolMinutes()))),speed:()=>speed||1});return true;
  }catch(e){console.error(e);popup('graphics','3D is unavailable','<p>Enable hardware acceleration or open the game in a browser with WebGL.</p>');return false}
}
function designer(){
  if(!requireView())return;showPage('create');$('studio').append($('scene'));
  $('playerName').value=draft.name;renderDraft();
}
function renderDraft(){
  $('gender').innerHTML=choice('boy','Boy',!draft.girl)+choice('girl','Girl',draft.girl);
  $('hair').innerHTML=hairColors.map((c,i)=>'<button data-do="hair-'+i+'" aria-label="'+['Brown','Black','Blond','Ginger','Purple'][i]+'" class="swatch" aria-pressed="'+(draft.hair===i)+'" style="background-color:'+c+'">'+(draft.hair===i?icon('check'):'')+'</button>').join('');
  $('clothes').innerHTML=outfitButtons(draft.outfit);view.showPreview(draft);
}
function modes(){
  showPage('modes');$('difficulty').innerHTML=modeChoice();
}
function start(level){
  run={profile:{...draft},day:newDay(level),history:[],hints:0,stars:0,missions:0};
  setup();
}
function setup(){
  if(!requireView())return;
  showPage('game');day=run.day;draft={...run.profile};speed=1;fraction=0;warnTime=0;
  $('viewport').prepend($('scene'));
  $('whoName').textContent=run.profile.name;
  view.portrait(run.profile,$('portrait'));view.begin(run.profile,day);
  protectNeeds(day);
  update();updateMission();save();
  if(day.complete){finalScreen();return}
  if(day.atSchool)schoolStatus();

  if(day.level===4)checklist();
  else if(isMission())talkCommand();
  else bubble('Tap the floor to walk or choose an object.',false,null,'Нажми на пол для прогулки или выбери предмет.');
}
function talkCommand(){if(!day.complete)voice.say(command())}
function help(){
  popup('help','How to Play',`
    <p><b>1. Explore.</b> Room buttons move the camera. Tap the floor to walk or a door to go through. Tap an object to choose an activity. House shows all rooms.</p>
    <p><b>Going to school?</b> Tap the yellow School button, then choose Go to school. At school, tap Come home.</p>
    <p><b>2. Look around.</b> Drag to move the camera. Pinch or scroll to zoom. Tap your portrait to find yourself, or the four corners to see the house.</p>
    <p><b>3. Live your day.</b> Keep the five bars green. In Free Play, go to bed after 6 p.m. or finish in your diary.</p>
    <p><b>4. Follow a mission.</b> Listen, find the object and act. Time stops while you read. Use the small clock to wait. Try the light bulb for a hint.</p>
    <p><b>5. Speak.</b> Listen to your diary, then tell someone about your day. Use RU for a translation in Beginner mode.</p>
    <p class="note">Keyboard · Tab and Enter to choose · Space to pause · + / − to zoom · Esc to close</p>
    ${gel('close','Got it!','green')}`);
}
function settings(){
  popup('settings','Settings',`
    <div class="field"><label>English level</label>${modeChoice()}<small>${options.full?'Full instructions and time expressions':'Short phrases and optional Russian translations'}</small></div>
    <div class="field"><label>Automatic speech</label><div class="row">${choice('on','On',options.sound)}${choice('off','Off',!options.sound)}</div></div>
    <div class="field"><label>Speech speed</label><div class="row">${choice('normal','Normal',!options.slow)}${choice('slow','Slow',options.slow)}</div></div>
    <div class="line"><span>American English · Kokoro</span>${button('sample','Listen to sample','sound')}</div>
    <small class="note">Use the speaker button to replay a line at any time. <a href="assets/audio/CREDITS.txt" target="_blank" rel="noopener">Audio credits</a></small>
    ${gel('close','Done','green')}`);
}
function configure(field,val){
  options[field]=val;store('.settings',options);voice.stop();
  if(modal==='settings')settings();
  if(inGame()){update();updateMission()}
  if(page==='modes')$('difficulty').innerHTML=modeChoice();
}
function updateWaitHint(){
  const target=day?.level===2&&!day.complete&&step();
  const show=!!target&&!matches(target,day.time)&&!dialog.open&&!view.busy&&!day.atSchool;
  const hint=$('waitHint'),button=hint.parentElement;
  if(show===!hint.hidden)return;
  hint.hidden=!show;
  button.classList.toggle('sunny',show);
  if(show)button.setAttribute('aria-describedby',hint.id);
  else button.removeAttribute('aria-describedby');
}
function clockControls(){
  for(const [cmd,v] of [['pause',0],['play',1],['fast',3]]){
    const c=find(cmd);c.classList.toggle('selected',speed===v);c.setAttribute('aria-pressed',speed===v);
  }
  find('sound').innerHTML=icon(options.sound?'sound':'mute');find('sound').title=options.sound?'Mute speech':'Turn speech on';
  find('sound').setAttribute('aria-pressed',options.sound);
}
function mood(){
  const m=Math.min(...day.meters);
  return m<22?['Tired','Hungry','Messy','Bored','Uncomfortable'][day.meters.indexOf(m)]:m<43?'Okay':'Happy';
}
function schoolStatus(){
  $('school').hidden=true;
  const btn=$('schoolLink');
  btn.innerHTML=day.atSchool?icon('home')+'Come home':icon('bus')+'School';
  btn.title=day.atSchool?'Come home':'Find the front door and go to school';
  btn.dataset.do=day.atSchool?'returnSchool':'door';
  $('places').classList.toggle('away',day.atSchool);
  $('camera').hidden=day.atSchool;
  $('placePicker').disabled=day.atSchool;
}
function roomLabel(index){
  $('places').querySelectorAll('[data-room]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.room===index));
  $('placePicker').value=index;
}
function motionStatus(busy){
  $('places').classList.toggle('moving',busy);$('placePicker').disabled=!!day?.atSchool;
  updateWaitHint();
  if(!busy)$('balloon').classList.remove('attached');
}
function projectLabels(door,head,hide,attach){
  const v=$('viewport'),r=v.getBoundingClientRect(),sign=$('schoolSign');
  const x=door[0]-r.left,y=door[1]-r.top;
  sign.hidden=hide||!!selected||x<38||x>r.width-47||y<12||y>r.height-18;
  if(!sign.hidden){sign.style.left=x+'px';sign.style.top=Math.max(40,y)+'px'}
  const el=$('balloon');
  const link=attach&&!el.hidden&&!message?.sticky&&head[1]-r.top>67;
  el.classList.toggle('attached',link);
  if(link){
    const space=el.offsetWidth/2+6;
    el.style.setProperty('--x',Math.min(r.width-space,Math.max(space,head[0]-r.left))+'px');
    el.style.setProperty('--y',head[1]-r.top+'px');
  }
}
function drawClock(minutes){
  $('time').textContent=clock(minutes);$('part').textContent=daypart(minutes);
  const sky=minutes>=1260?'moon':'sun';
  if($('sky').dataset.phase!==sky){$('sky').innerHTML=icon(sky);$('sky').dataset.phase=sky}
}
function update(){
  drawClock(day.time);$('mood').textContent=mood();
  for(let i=0;i<5;i++){
    const v=Math.round(day.meters[i]),meter=$(needs[i]),bar=meter.querySelector('.track');
    meter.title=needs[i]+' '+v+'/100';bar.setAttribute('aria-valuenow',v);
    bar.firstChild.style.width=v+'%';bar.firstChild.style.background=v<25?'#ff544d':v<50?'#ffca23':'#7ce92f';
  }
  schoolStatus();clockControls();updateWaitHint();
}
function updateMission(){
  const m=current(),level=levels[day.level];
  const multi=m&&m.steps.length>1;
  let title=m?'Level '+(day.level+1)+' · '+level.name+' · '+(day.task+1)+'/'+level.tasks.length:'Free Play';
  if(multi)title+=' · '+day.step+'/'+m.steps.length+' steps';
  let text=m?command():day.atSchool?'Tap Come home to return.':'Choose a view, then tap the floor or an object.';
  if(day.level===4&&m)text='Monday · '+(day.step===0?'Get up at seven.':day.step===1?'Have breakfast before eight.':day.step===6?'Have dinner in the evening.':actions[step().ids[0]].label+'.');
  if(day.complete)text='Your day is complete!';
  $('mission').innerHTML='<div><span class="caption">'+title+'</span><strong>'+text+'</strong></div><div class="hintLine">'+
    button('instruction','Replay instruction','sound')+
    (!options.full&&m?button('translate','RU',null,'round soft'):'')+
    (m?button('hint','Hint','hint','round sunny'):'')+
    (isMission()?button('checklist','Mission checklist','list'):'')+'</div>';
}
function setSpeed(n){
  speed=n;freeze();clockControls();
  if(speed===0){voice.stop();bubble('Paused · Press play to continue.',false,null,'Пауза. Нажми ▶, чтобы продолжить.',true)}
  else if(message?.sticky){$('balloon').hidden=true;message=null}
}
function tick(dt){
  if(view.busy||dialog.open||!speed||selected||isMission()||day.complete||day.atSchool)return;
  fraction+=dt*speed;
  if(fraction<1.38)return;
  fraction-=1.38;
  elapse(day,1);update();
  if(day.time%5===0)save();
  if(day.time>=1439)finishDay();else warn();
}
function bubble(text,bad=false,spoken=text,ru='',sticky=false,role=false,autoplay=true){
  clearTimeout(msgTimer);
  const el=$('balloon');el.hidden=false;el.classList.toggle('bad',bad);
  message={text,spoken,ru,sticky,role};
  el.innerHTML='<span></span>'+(spoken?mini('repeat','Replay','sound'):'')+
    (!options.full&&ru?mini('ru','RU'):'');
  el.firstChild.textContent=text;
  if(spoken&&autoplay)voice.say(spoken,false,null,role);
  if(!sticky)msgTimer=setTimeout(()=>{
    el.hidden=true;message=null;
    if(inGame()&&!dialog.open&&!view.busy&&!voice.active&&!selected&&!bad&&!day.complete)warn();
  },5700);
}
function warn(){
  const min=Math.min(...day.meters);
  if(isMission()||min>=22||day.time-warnTime<32||message||day.complete)return;
  warnTime=day.time;
  const i=day.meters.indexOf(min);
  bubble(warnings[i],true,warnings[i],['Я хочу отдохнуть!','Я хочу есть!','Мне нужно в душ!','Мне скучно!','Мне нужно в туалет!'][i],false,true);
}
function waitMenu(){
  if(view.busy||day.atSchool)return notify('Finish the current activity first.');
  hideContext();
  const t=day.time;
  const hours=[420,450,480,510,540,720,750,780,840,900,1020,1080,1140,1200,1260,1290,1320,1380].filter(v=>v>t);
  const suggested=Math.min(t+30,1439);
  const picker=(id,label,values,selected)=>'<select id="'+id+'" aria-label="'+label+'">'+
    values.map((value,i)=>'<option value="'+i+'"'+(i===selected?' selected':'')+'>'+value+'</option>').join('')+'</select>';
  const fields=picker('waitHour','Hour',Array.from({length:12},(_,i)=>i+1),(Math.floor(suggested/60)+11)%12)+
    ' : '+picker('waitMinute','Minute',Array.from({length:60},(_,i)=>String(i).padStart(2,'0')),suggested%60)+
    picker('waitPeriod','a.m. or p.m.',['a.m.','p.m.'],Number(suggested>=720));
  popup('wait','Wait until…','<p>It’s '+clock(t)+' Choose a time on the same day.</p>'+
    '<div class="waitFields">'+fields+gel('customWait','Wait','green')+'</div><div class="wrap">'+hours.map(v=>button('wait-'+v,clock(v),null,'chip')).join('')+
    '</div>'+
    (isMission()?gel('restore','Reset clock to '+clock(day.start),'soft'):''));
}
function waitUntil(time){
  if(!Number.isInteger(time)||time<=day.time||time>1439)return notify('Choose a later time.');
  if(isMission()&&step().rule&&((step().rule==='at'&&time>step().t)||(step().rule==='before'&&time>=step().t))){
    notify('That’s too late. Choose an earlier time.');voice.say('Check the time. Try again!');return;
  }
  if(isMission()&&!day.beforeWait)day.beforeWait=day.meters.slice();
  elapse(day,time-day.time);protectNeeds(day);unpopup();update();save();
  if(!isMission()&&day.time===1439)finishDay();else warn();
}
function checklist(){
  const level=levels[day.level],last=day.level===4;
  const rows=last?level.tasks[0].steps.map(s=>actions[s.ids[0]].label):level.tasks.map(q=>q[options.full?'b':'a']);
  const n=last?day.step:day.task;
  popup('checklist',level.name,(last?'<p>'+command()+'</p>':'')+'<div class="todo">'+rows.map((r,i)=>'<div class="'+(i<n?'done':i===n?'active':'')+'">'+(i<n?'✓ ':i===n?'➜ ':'○ ')+r+'</div>').join('')+'</div><div class="line">'+button('instruction','Replay instruction','sound')+gel('close','Back to the house','green')+'</div>');
  if(last)talkCommand();
}
function hint(){
  if(!step()||view.busy)return;
  const id=step().ids[0],target=hints[id]||Object.values(items).find(i=>i.verbs.includes(id)).id;
  day.hint++;run.hints++;save();
  if(day.hint===1)bubble(command(),false,command(),current().ru);
  else{
    bubble(items[target].name,false,items[target].name);
    if(day.hint>2)view.showObject(target,true);
  }
}
function hover(id,x,y){
  const tip=$('tooltip');tip.hidden=!id||!!selected;
  if(!tip.hidden){
    tip.textContent=items[id].name;
    const rect=$('viewport').getBoundingClientRect();
    tip.style.left=Math.max(6,Math.min(x-rect.left+14,rect.width-tip.offsetWidth-5))+'px';
    tip.style.top=Math.max(1,y-rect.top-44)+'px';
  }
}
function roomsDialog(){
  hideContext();
  popup('rooms','Rooms & objects',rooms.map((name,i)=>'<div class="room"><h3>'+name+'</h3><div class="wrap">'+Object.values(items).filter(o=>o.room===i).map(o=>button('object-'+o.id,o.name,null,'chip')).join('')+'</div></div>').join(''));
}
function locate(id){
  if(dialog.open)unpopup();view.showObject(id);
  const b=$('viewport').getBoundingClientRect();
  select(id,b.x+b.width*.5,b.y+b.height*.48);
}
function schoolLink(){
  if(view.busy||!speed)return notify(!speed?'Press play to continue.':'Finish the current activity first.');
  if(day.atSchool){selected=items.door;attempt('home');return}
  locate('door');
}
function select(target,x,y){
  if(view.busy||!inGame()||day.complete)return;
  if(!speed){notify('Press play to continue.');return}
  if(selected&&typeof target!=='string'){hideContext();return}
  hideContext();clearTimeout(nextTimer);
  if(day.atSchool&&target!=='door'){bubble('Tap Come home to return.',false,null,'Нажми Come home, чтобы вернуться.');return}
  if(typeof target!=='string'){
    if(day.asleep&&isMission()){bubble('Wake up.',false,'Wake up.','Проснись.');return}
    clearMessages();view.action(null,target,save);return;
  }
  selected=items[target];voice.say(selected.name);
  if(target==='door'&&!day.atSchool)view.setRoom(6);
  const c=$('context'),r=$('viewport').getBoundingClientRect();c.scrollTop=0;
  c.hidden=false;
  c.innerHTML='<div class="line"><span>'+selected.name+'</span>'+mini('itemVoice','Listen','sound')+mini('dismiss','Close','x')+'</div>'+
    selected.verbs.filter(id=>target!=='door'||(day.atSchool?id==='home':id==='school')).map(id=>'<div class="line"><button class="actionBtn" data-do="act-'+id+'">'+actions[id].label+'<small>'+durationLabel(id)+'</small></button>'+mini('hear-'+id,'Listen to action','sound')+'</div>').join('');
  c.style.left=Math.max(5,Math.min(x-r.left+14,r.width-c.offsetWidth-6))+'px';
  c.style.top=Math.max(5,Math.min(y-r.top-45,r.height-c.offsetHeight-5))+'px';
}
function wrong(text){
  hideContext();bubble(text,true,text,'Попробуй ещё раз.');
}
function attempt(id,outfit){
  if(!selected||!selected.verbs.includes(id)||view.busy||!speed||day.complete)return;
  const target=selected.id;
  if(isMission()){
    if(!step().ids.includes(id))return wrong(current().steps.length>1?'What do you need to do first?':'Not quite. Try again!');
    if(!matches(step(),day.time)){
      hideContext();bubble('Check the time. Try again! Use the clock. ',true,'Check the time. Try again!','Проверь время. Нажми на часы, чтобы подождать.');return;
    }
  }
  if((id==='home')!==day.atSchool)return wrong('Not quite. Try again!');
  if(id==='change'&&outfit==null){
    popup('outfits','Change clothes','<div class="row">'+outfitButtons(run.profile.outfit,'wear')+'</div>');return;
  }
  clearMessages();voice.stop();
  const ok=view.action(id,target,()=>completeAction(id,outfit),outfit);
  if(!ok)notify('Try another spot.');
}
function perform(id){
  const e={id,time:day.time};
  bubble(story(e),false,story(e),actions[id].ru,false,true);
}
function award(){
  const reward=$('reward');clearTimeout(rewardTimer);
  const praise=['Great job!','Well done!','Mission complete!','Fantastic!'][(run.stars-1)%4];
  reward.hidden=false;reward.innerHTML=icon('star')+praise;
  if(!voice.active)voice.say(praise);
  rewardTimer=setTimeout(()=>reward.hidden=true,1650);
}
function schoolMinutes(){return day.level===2?210:300}
function durationLabel(id){
  const n=id==='school'?schoolMinutes():actions[id].minutes;
  return n>=60?Math.floor(n/60)+'h'+(n%60?' '+n%60+'m':''):n+'m';
}
function completeAction(id,outfit){
  const action=actions[id],time=day.time;
  day.entries.push({id,time});
  day.asleep=false;
  if(id==='make')day.made=true;
  if(id==='bed')day.made=false;
  if(id==='pack')day.packed=true;
  if(['breakfast','lunch','dinner','snack'].includes(id))day.dirty=true;
  if(id==='dishes')day.dirty=false;
  const line=story(day.entries.at(-1));
  bubble(line,false,line,action.ru,false,true,false);
  if(id==='cook')day.cooked=true;
  if(id==='breakfast')day.cooked=false;
  if(id==='dress'||id==='change')day.dressed=true;
  if(outfit!=null){run.profile.outfit=outfit;draft.outfit=outfit;view.portrait(run.profile,$('portrait'));view.begin(run.profile,day)}
  if(id==='school')day.atSchool=day.level!==2;
  if(id==='home')day.atSchool=false;
  const sleep=id==='bed',closeDay=sleep&&(!isMission()&&time>=1080||day.level===2||day.level===4);
  const minutes=closeDay?0:sleep&&day.level===3?60:id==='school'?schoolMinutes():action.minutes;
  elapse(day,minutes,action.delta);
  if(sleep&&closeDay)day.asleep=true;
  if(isMission()){
    day.step++;day.hint=0;run.stars++;day.start=day.time;delete day.beforeWait;
    if(day.step===current().steps.length){day.step=0;day.task++;run.missions++}
    award();
    if(!current()){finishDay();return}
    if(day.level===3)protectNeeds(day);
    nextTimer=setTimeout(()=>{if(!dialog.open&&!view.busy&&!selected&&!day.complete&&!voice.active&&day.level!==4)talkCommand()},options.slow?3400:2700);
  }else if(closeDay||day.time>=1439){finishDay();return}
  update();updateMission();save();warn();
}
function finishDay(){
  day.complete=true;update();updateMission();save();
  finalScreen();
}
function entriesPanel(entries){
  return '<div class="entries">'+(entries.length?entries.map((e,i)=>'<div class="line"><b>'+clock(e.time)+'</b><span>'+story(e)+'</span>'+mini('line-'+i,'Listen','sound')+'</div>').join(''):'Choose an object to start your day.')+'</div>'+
    (entries.length?gel('listenDay','Listen to my day'):'');
}
function production(){
  return '<div class="line"><h3>Tell me about your day!</h3>'+mini('tell','Listen','sound')+'</div><p>First, I… &nbsp; Then, I… &nbsp; After that, I…<br>In the morning, I… &nbsp; In the afternoon, I…<br>In the evening, I… &nbsp; Finally, I…</p>';
}
let displayed=[];
function diary(level=day.level){
  displayed=level===day.level?day.entries:run.history.find(d=>d.level===level).entries;
  const tabs=run.history.length?'<div class="wrap">'+[...run.history,day].map(d=>button('log-'+d.level,'Day '+(d.level+1),null,'chip '+(level===d.level?'selected':''))).join('')+'</div>':'';
  popup('diary','My Daily Diary',tabs+entriesPanel(displayed)+production()+
    (!isMission()&&day.entries.length?gel('finish','Finish my day','green'):'')+gel('close','Back to the house','soft'));
}
function finalScreen(){
  const more=isMission()&&day.level<levels.length-1;
  displayed=day.entries;
  const all=[...run.history,day].flatMap(d=>d.entries);
  const words=new Set(all.flatMap(e=>actions[e.id].sentence.toLowerCase().split(' '))).size;
  const stats=isMission()?[['Missions completed',run.missions],['Words practised',words],['Stars earned',run.stars],['Hints used',run.hints]]:[['Activities completed',day.entries.length],['Your character’s mood',mood()]];
  popup('final',more?'Level '+(day.level+1)+' complete!':'My Daily Routine',
    '<div class="stats">'+stats.map(([label,value])=>'<div class="stat"><b>'+value+'</b>'+label+'</div>').join('')+'</div>'+
    (more?gel('nextLevel','Next · '+levels[day.level+1].name,'green'):'')+
    '<h3><span id="diaryName"></span> · My Daily Diary</h3>'+entriesPanel(displayed)+production()+
    '<div class="row">'+gel('again','Play Again','green')+gel('switch','Try Another Mode')+'</div>'+
    '<div class="row">'+gel('create','Change Character','soft')+gel('menu','Main menu','soft')+'</div>',true);
  $('diaryName').textContent=run.profile.name;
}
function listenDay(){
  const b=find('listenDay');
  if(b.textContent==='Stop'){voice.stop();return}
  voice.say(displayed.map(story),true,()=>b.textContent='Listen to my day',true);b.textContent='Stop';
}
function click(cmd){
  const [op,key]=cmd.split('-');
  switch(op){
    case 'menu':if(inGame())save();showPage('home');break;
    case 'continue':if(saved){run=saved;setup()}break;
    case 'create':designer();break;
    case 'left':case 'right':view.rotate(op==='left'?-.71:.71);break;
    case 'girl':case 'boy':{
      const g=op==='girl';
      if(draft.name===(draft.girl?'Mia':'Max')){draft.name=g?'Mia':'Max';$('playerName').value=draft.name}
      if(draft.girl!==g){if(draft.hair===(g?1:0))draft.hair=g?0:1;draft.outfit=g?0:1;}draft.girl=g;renderDraft();break;
    }
    case 'hair':case 'outfit':draft[op]=+key;renderDraft();break;
    case 'modes':draft.name=$('playerName').value.trim()||(draft.girl?'Mia':'Max');modes();break;
    case 'free':case 'missions':start(op==='free'?-1:0);break;
    case 'close':unpopup();break;
    case 'help':help();break;
    case 'settings':settings();break;
    case 'a1':case 'a2':configure('full',op==='a2');break;
    case 'on':case 'off':case 'sound':configure('sound',op==='sound'?!options.sound:op==='on');if(options.sound)voice.say('Great job!');break;
    case 'normal':case 'slow':configure('slow',op==='slow');break;
    case 'sample':voice.say('I brush my teeth.',true,null,true);break;
    case 'pause':case 'play':case 'fast':setSpeed(op==='play'?1:op==='fast'?3:0);break;
    case 'wait':key?waitUntil(+key):waitMenu();break;
    case 'restore':day.time=day.start;if(day.beforeWait)day.meters=day.beforeWait.slice();protectNeeds(day);unpopup();update();save();break;
    case 'customWait':{
      const hour=(Number($('waitHour').value)+1)%12+12*Number($('waitPeriod').value);
      waitUntil(hour*60+Number($('waitMinute').value));break;
    }
    case 'reset':case 'rotate':case 'in':case 'out':case 'player':view.control(op);break;
    case 'instruction':voice.say(!isMission()&&day.atSchool?'Tap Come home to return.':command(),true);break;
    case 'translate':if(current())bubble(current().ru,false,null);break;
    case 'hint':hint();break;
    case 'checklist':checklist();break;
    case 'rooms':roomsDialog();break;
    case 'door':case 'returnSchool':schoolLink();break;
    case 'place':
      if(day.atSchool&&key!=='map')return;
      hideContext();view.setRoom(key==='map'?-1:Number(key));break;
    case 'schoolVoice':voice.say('Tap the front door to come home.',true);break;
    case 'object':locate(key);break;
    case 'itemVoice':voice.say(selected.name,true);break;
    case 'dismiss':hideContext();break;
    case 'act':attempt(key);break;
    case 'hear':voice.say(actions[key].label,true);break;
    case 'wear':unpopup();attempt('change',+key);break;
    case 'repeat':if(message)voice.say(message.spoken,true,null,message.role);break;
    case 'ru':if(message)$('balloon').firstChild.textContent=$('balloon').firstChild.textContent===message.text?message.ru:message.text;break;
    case 'diary':diary();break;
    case 'log':diary(+key);break;
    case 'finish':finishDay();break;
    case 'listenDay':listenDay();break;
    case 'line':voice.say(story(displayed[+key]),true,null,true);break;
    case 'tell':voice.say('Tell me about your day!',true);break;
    case 'nextLevel':run.history.push({level:day.level,entries:day.entries});run.day=newDay(day.level+1);setup();break;
    case 'again':start(isMission()?0:-1);break;
    case 'switch':modes();break;
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]');
  if(!b||b.disabled)return;
  if(inGame()&&view.busy&&['menu','rooms','diary','checklist','hint','wait','player'].includes(b.dataset.do)){
    notify('Finish the current activity first.');return;
  }
  click(b.dataset.do);
});
$('playerName').oninput=e=>draft.name=e.target.value;
dialog.oncancel=e=>{e.preventDefault();if(modal!=='final')unpopup()};
document.addEventListener('keydown',e=>{
  if(dialog.open||!inGame())return;
  if(e.key==='Escape')hideContext();
  if(e.key===' '&&!e.target.closest('button')){e.preventDefault();setSpeed(speed?0:1)}
  if(['+','=','-'].includes(e.key))view.control(e.key==='-'?'out':'in');
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){voice.stop();if(inGame())save()}});
window.addEventListener('pagehide',()=>{if(inGame())save()});
showPage('home');

