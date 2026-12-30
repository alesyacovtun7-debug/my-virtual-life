'use strict';
// A full meter always means the need is satisfied.
// Each verb carries its own duration, physical routine and optional need changes.
const actions = {};
function verb(id, label, ru, minutes, motion, delta = {}, sentence) {
  actions[id] = {label, ru, minutes, motion, delta,
    sentence: sentence || 'I ' + label[0].toLowerCase() + label.slice(1).replace(/your/g,'my')};
}
verb('wake','Wake up','Проснуться',2,'wake',{Energy:10});
verb('up','Get up','Встать',3,'stretch',{Energy:5});
verb('make','Make the bed','Заправить кровать',5,'tidy',{},'I make my bed');
verb('dress','Get dressed','Одеться',10,'dress',{Fun:5});
verb('change','Change clothes','Переодеться',6,'dress',{Fun:5},'I change my clothes');
verb('bed','Go to bed','Лечь спать',480,'sleep',{Energy:80});
verb('teeth','Brush your teeth','Почистить зубы',5,'brush',{Hygiene:20});
verb('face','Wash your face','Умыться',5,'wash',{Hygiene:15});
verb('shower','Have a shower','Принять душ',15,'shower',{Hygiene:45});
verb('hair','Brush your hair','Причёсаться',4,'comb',{Hygiene:10});
verb('toilet','Use the toilet','Сходить в туалет',5,'toilet',{Bladder:70});
verb('cook','Make breakfast','Приготовить завтрак',15,'cook',{Fun:8});
verb('snack','Have a snack','Перекусить',10,'snack',{Hunger:20});
verb('breakfast','Have breakfast','Позавтракать',20,'eat',{Hunger:40});
verb('lunch','Have lunch','Пообедать',25,'eat',{Hunger:45});
verb('dinner','Have dinner','Поужинать',30,'eat',{Hunger:50});
verb('water','Drink water','Попить воды',3,'drink',{Energy:5,Bladder:-10});
verb('tea','Make tea','Заварить чай',8,'drink',{Fun:7,Bladder:-5});
verb('dishes','Wash the dishes','Помыть посуду',10,'dishes',{Hygiene:5});
verb('tv','Watch TV','Посмотреть телевизор',30,'tv',{Fun:30});
verb('read','Read a book','Почитать книгу',25,'read',{Fun:22});
verb('relax','Relax','Отдохнуть',30,'relax',{Energy:35,Fun:15});
verb('phone','Use your phone','Воспользоваться телефоном',15,'phone',{Fun:15});
verb('homework','Do your homework','Сделать домашнее задание',45,'write',{Fun:-5});
verb('study','Study English','Позаниматься английским',30,'study',{Fun:10});
verb('pack','Pack your school bag','Собрать рюкзак',10,'pack');
verb('games','Play computer games','Поиграть на компьютере',30,'type',{Fun:35});
verb('bike','Ride a bike','Покататься на велосипеде',30,'cycle',{Fun:30,Energy:-10,Hygiene:-12});
verb('walk','Go for a walk','Пойти на прогулку',20,'walk',{Fun:18});
verb('sport','Do exercise','Сделать зарядку',15,'jump',{Fun:15,Hygiene:-20});
verb('play','Play outside','Поиграть на улице',25,'ball',{Fun:30,Hygiene:-15});
verb('chat','Chat online','Общаться в интернете',15,'type',{Fun:22});
verb('friends','Hang out with friends','Провести время с друзьями',40,'friends',{Fun:40},'I hang out with my friends');
verb('piano','Play the piano','Играть на пианино',25,'piano',{Fun:30});
verb('paint','Paint','Рисовать красками',30,'paint',{Fun:32});
verb('yoga','Do yoga','Заниматься йогой',20,'yoga',{Fun:24,Energy:10});
verb('feed','Feed the dog','Покормить собаку',5,'feed',{Fun:23});
verb('walkDog','Walk the dog','Выгулять собаку',25,'walkDog',{Fun:32,Energy:-5});
verb('school','Go to school','Пойти в школу',210,'leave',{Fun:-5});
verb('home','Come home','Вернуться домой',10,'return',{Fun:10});

const rooms = ['Bedroom','Bathroom','Study area','Living room','Kitchen','Garden','Front door'];
const items = {};
function item(id,room,name,verbs) {items[id]={id,room,name,verbs:verbs.split(' ')}}
item('bed',0,'Bed','wake up make bed');
item('alarm',0,'Alarm clock','wake up');
item('closet',0,'Wardrobe','dress change');
item('glass',0,'Dressing mirror','hair dress');
item('sink',1,'Sink','face teeth');
item('brush',1,'Toothbrush','teeth');
item('bath',1,'Shower','shower');
item('mirror',1,'Bathroom mirror','hair');
item('wc',1,'Toilet','toilet');
item('desk',2,'Desk','homework study');
item('pc',2,'Computer','games chat study homework');
item('piano',2,'Piano','piano');
item('easel',2,'Easel','paint');
item('dog',5,'Dog','feed walkDog');
item('bag',2,'School bag','pack');
item('books',2,'Books','study read');
item('sofa',3,'Sofa','relax tv read');
item('tv',3,'TV','tv');
item('shelf',3,'Bookshelf','read');
item('phone',3,'Phone','phone');
item('fridge',4,'Fridge','cook snack water');
item('stove',4,'Stove','cook');
item('table',4,'Dining table','breakfast lunch dinner');
item('kettle',4,'Kettle','water tea');
item('dish',4,'Kitchen sink','dishes water');
item('bike',5,'Bicycle','bike');
item('bench',5,'Bench','walk friends relax');
item('sports',5,'Sports equipment','sport yoga play');
item('door',6,'Front door','school home');

const task = (a,b,ru,...steps)=>({a,b,ru,steps:steps.map(s=>typeof s==='string'?{ids:s.split('|')}:s)});
const timed=(id,rule,t)=>({ids:[id],rule,t});
const levels=[
  {name:'Morning Routine', tasks:[
    task('Wake up.','It’s seven in the morning. Wake up!','Проснись.','wake'),
    task('Make your bed.','Make your bed before you leave the bedroom.','Заправь кровать.','make'),
    task('Brush your teeth.','Brush your teeth before breakfast.','Почисти зубы.','teeth'),
    task('Wash your face.','Now wash your face.','Умойся.','face'),
    task('Get dressed.','Get dressed for school.','Оденься.','dress'),
    task('Have breakfast.','Have breakfast before you go out.','Позавтракай.','breakfast')
  ]},
  {name:'Busy Day', tasks:[
    task('Have breakfast and go to school.','First, have breakfast. Then go to school.','Позавтракай, потом иди в школу.','breakfast','school'),
    task('Come home and have lunch.','Come home from school, then have lunch.','Вернись домой и пообедай.','home','lunch'),
    task('Do your homework and read a book.','After lunch, do your homework and then read a book.','Сделай домашнее задание и почитай книгу.','homework','read'),
    task('Go for a walk and have a shower.','Go for a walk before you have a shower.','Погуляй, затем прими душ.','walk','shower')
  ]},
  {name:'Beat the Clock', tasks:[
    task("Have breakfast at 8 o’clock.","Have breakfast at eight o’clock in the morning.",'Позавтракай ровно в 8 утра.',timed('breakfast','at',480)),
    task("Go to school before 9 o’clock.","Leave for school before nine o’clock.",'Иди в школу до 9 утра.',timed('school','before',540)),
    task('Have lunch at half past twelve.','Have lunch at half past twelve in the afternoon.','Пообедай ровно в 12:30.',timed('lunch','at',750)),
    task('Do your homework after school.','After school, do your homework.','Сделай домашнее задание после школы.','homework'),
    task("Have dinner at 7 o’clock.","Have dinner at seven o’clock in the evening.",'Поужинай ровно в 7 вечера.',timed('dinner','at',1140)),
    task("Go to bed before 10 o’clock.","Go to bed before ten o’clock tonight.",'Ложись спать до 10 вечера.',timed('bed','before',1320))
  ]},
  {name:'What Do You Need?', tasks:[
    task('I’m hungry. Help me!','Your character is hungry. What should they do?','Я хочу есть. Помоги мне!','breakfast|snack|lunch|dinner'),
    task('I’m tired. Help me!','Your character is tired. How can they get some rest?','Я устал. Как отдохнуть?','relax|bed'),
    task('I’m dirty after exercise.','Your character is dirty after exercise. Help them get clean.','Нужно помыться после зарядки.','shower|face'),
    task('I’m bored. What can I do?','Your character is bored. Find something fun to do.','Мне скучно. Чем заняться?','read|tv|games|play|bike|walk|phone|sport|chat|friends|piano|paint|yoga|feed|walkDog'),
    task('I have an English test tomorrow. Help me study!','Your character has an English test tomorrow. Help them prepare.','Завтра контрольная по английскому. Помоги подготовиться.','study|homework')
  ]},
  {name:'The Perfect Day', tasks:[
    task('It’s Monday! Get up at seven. Have breakfast before eight. Go to school. Come home, have lunch and do your homework. In the evening, have dinner, brush your teeth and go to bed.',
    'It’s Monday! Get up at seven o’clock and have breakfast before eight. Go to school. When you come home, have lunch and do your homework. In the evening, have dinner, brush your teeth and go to bed.',
    'Понедельник! Встань в 7 утра. Позавтракай до 8. Сходи в школу. Вернись домой, пообедай и сделай уроки. Вечером поужинай, почисти зубы и ложись спать.',
    timed('up','at',420),timed('breakfast','before',480),'school','home','lunch','homework',timed('dinner','from',1080),'teeth','bed')
  ]}
];
const hints={wake:'alarm',up:'bed',dress:'closet',teeth:'brush',read:'shelf',tv:'tv',homework:'desk',walk:'bench',study:'books'};
const needs=['Energy','Hunger','Hygiene','Fun','Bladder'];
const warnings=['I’m tired!','I’m hungry!','I need a shower!','I’m bored!','I need the toilet!'];
const hairColors=['#703722','#261e2b','#df9438','#af4030','#804899'];
const outfits=[['#ed4848','#4168a4','#fff4d7'],['#276bc6','#27365c','#ffd447'],['#12ae98','#635492','#fff5d5']];
const daypart=t=>t<720?'Morning':t<1080?'Afternoon':t<1260?'Evening':'Night';
function clock(t){return (Math.floor(t/60)%12||12)+':'+String(t%60).padStart(2,'0')+(t<720?' a.m.':' p.m.')}
const periods={Morning:'in the morning',Afternoon:'in the afternoon',Evening:'in the evening',Night:'at night'};
function phrase(entry,full) {
  return actions[entry.id].sentence+(full?' '+periods[daypart(entry.time)]:'')+'.';
}
function newDay(level){
  return {level, time:420, start:420, task:0, step:0, entries:[], meters:[88,47,58,74,70],
    atSchool:false,made:false,cooked:false,packed:false,dirty:false,dressed:false,asleep:level===0||level===4||level===-1,
    position:[2.85,2.95,0],hint:0,complete:false};
}
function mission(day){return levels[day.level]?.tasks[day.task]}
function matches(step,time){
  if(!step.rule)return true;
  return step.rule==='at'?time===step.t:step.rule==='before'?time<step.t:time>=step.t;
}
function elapse(day,minutes,delta={}){
  const rates=[.075,.146,.075,.09,.135];
  day.time=Math.min(1439,day.time+minutes);
  day.meters=day.meters.map((x,i)=>Math.max(0,Math.min(100,x+(delta[needs[i]]||0)-minutes*rates[i])));
  protectNeeds(day,false);
}
// Only the current problem in What Do You Need? may override the mission floor.
function protectNeeds(day,showProblem=true){
  if(day.level<0)return;
  day.meters=day.meters.map(v=>Math.max(40,v));
  if(showProblem&&day.level===3&&!day.complete){
    const focus=[1,0,2,3][day.task];
    if(focus!=null)day.meters[focus]=13;
  }
}


