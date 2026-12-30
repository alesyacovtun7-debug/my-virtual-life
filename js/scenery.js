'use strict';
// Furnishings share the actual walls, including their cutaway state.
function decorateHouse(world,all,shell,base,effects,block,plant){
  const {group:G,box:B,oval:O,cyl:C,line:L,hoop:H,star,bake,shadow}=Shapes;
  const white='#fff7e2',cream='#ffe8c9',wood='#cb8050',gold='#ecaa43',navy='#253c59',jade='#299d97',blue='#6bbcd6',mint='#99d9c4',coral='#e76d50';
  const [wall,bath,study,living,kitchen]=shell.byRoom,table=all.table.g;
  for(let i=0;i<8;i++){
    B(all.bed.g,i%2?'#74cbb8':'#66bcaf',-.782+i*.224,1.17,-1.364,.216,.776-.014*(i-3.5)**2,.134,.063);
  }
  for(let s of [-1,1]){
    C(all.bed.g,wood,s*.957,.947,-1.467,.061,1.316);
    O(all.bed.g,gold,s*.957,1.62,-1.467,.085);
  }
  C(wall,wood,2.45,1.306,.49,.038,.904);C(wall,gold,2.45,.861,.49,.149,.059);
  C(wall,'#ffe5a0',2.45,1.738,.49,.163,.369,.289);C(wall,'#ffc471',2.45,1.57,.49,.291,.041);
  B(wall,wood,4.973,2.784,.41,1.49,.082,.64);plant(wall,5.311,2.83,.41,.61);
  for(let j=0;j<4;j++)B(wall,[navy,coral,white,jade][j],4.45+j*.111,3.05,.51,.1,.421,.226);
  for(let k=0;k<15;k++)for(let j=0;j<4;j++){
    B(bath,j%2?'#c5ede5':'#c3edf0',6.062+k*.299,.241+j*.311,.1,.285,.295,.035);
  }
  for(let i=0;i<3;i++){
    C(all.bath.g,[coral,jade,blue][i],-.507+.175*i,.443,-.672,.074,.414-.047*i);
    C(all.bath.g,white,-.507+.175*i,.667-.023*i,-.672,.041,.067);
  }
  B(bath,wood,9.832,1.358,.349,.874,.068,.51);
  for(let j=0;j<3;j++)B(bath,[white,coral,mint][j],9.813,1.471+j*.126,.326,.766,.144,.423,.064);
  // Study. The wheeled chair occupies a real footprint and is a desk click target.
  const chair=G(all.desk.g,.047,0,1.272);
  block(12.167,2.212,.812,.84);shadow(base,12.167,2.212,1.38,1.29);
  for(let i=0;i<5;i++){
    let arm=G(chair);arm.rotation.y=i*1.257;
    L(arm,navy,[0,.171,0],[.408,.117,0],.039);
    C(arm,navy,.389,.072,0,.069,.086).rotation.x=1.57;
  }
  C(chair,'#849baf',0,.349,0,.059,.409);
  B(chair,navy,0,.521,0,.731,.112,.724,.05);
  B(chair,'#137e87',0,.622,0,.801,.173,.763,.083);
  B(chair,navy,0,.921,.356,.173,.753,.075,.037);
  B(chair,jade,0,1.121,.332,.786,.648,.163,.08).rotation.x=.091;
  B(chair,'#8bdacc',0,1.343,.418,.62,.053,.02,.009);
  for(let side of [-1,1])B(chair,navy,side*.365,.78,.139,.058,.372,.088,.028);
  // An exercise book, clear keys and a small reading lamp.
  let desk=all.desk.g;
  B(desk,white,.791,1.025,.324,.59,.037,.507);
  for(let i=0;i<6;i++)B(desk,blue,.797,1.047,.138+i*.073,.472,.004,.01);
  B(desk,coral,1.163,1.046,.244,.04,.05,.472).rotation.y=.34;
  L(desk,navy,[1.15,1,-.369],[1.271,1.676,-.418],.033);
  L(desk,navy,[1.271,1.676,-.418],[.828,1.902,-.332],.033);
  C(desk,gold,.805,1.833,-.329,.095,.244,.215).rotation.z=-.42;
  C(desk,gold,1.15,1.047,-.369,.196,.061);

  B(living,wood,4.953,2.55,5.072,2.345,.088,.471);
  plant(living,5.739,2.6,5.041,.689);
  for(let i=0;i<7;i++)B(living,[navy,white,coral,gold][i%4],4.011+i*.119,2.794,5.079,.106,.423,.228);
  for(let i=0;i<5;i++)for(let j=0;j<8;j++)
    B(kitchen,(j+i)%2?'#ffebd4':'#fff4e3',9.314+j*.541+(i%2)*.267,1.067+i*.251,4.89,.529,.239,.062);
  for(let j=0;j<4;j++){
    let x=9.51+.79*j;
    B(kitchen,white,x,2.78,5.26,.784,1.178,.657,.049);
    B(kitchen,'#f7e6bf',x,2.78,5.587,.713,1.079,.055,.021);
    B(kitchen,white,x,2.78,5.622,.613,.955,.02);
    B(kitchen,gold,x,2.37,5.667,.28,.051,.056,.019);
  }

  B(kitchen,wood,13.27,2.09,5.073,.741,.073,.486);plant(kitchen,13.38,2.13,5.11,.548);
  B(kitchen,white,10.05,2.105,5.47,1.593,.158,1.042,.061);
  B(kitchen,'#c7c3a9',10.05,2.084,5.998,1.263,.043,.027);
  // At the table the character sits facing the camera, with food within reach.
  const seat=G(table,0,0,-1.185);
  for(let x of [-.297,.297])for(let z of [-.253,.253])B(seat,wood,x,.314,z,.079,.634,.079);
  B(seat,jade,0,.595,0,.747,.14,.697,.065);
  for(let j=0;j<6;j++)B(seat,wood,-.314+.126*j,1.002,-.32,.058,.846,.07,.029);
  B(seat,wood,0,1.374,-.318,.733,.119,.099,.042);
  block(11.29,7.655,.741,.686);
  const plate=G(table,0,1.152,-.535);
  C(plate,white,0,0,0,.313,.055);C(plate,jade,0,.033,0,.256,.016);
  const serving=effects.serving=G(plate);
  B(serving,wood,0,.079,0,.291,.063,.331,.028).rotation.y=.21;
  O(serving,white,0,.13,.015,.152,.026,.137);O(serving,gold,.023,.163,0,.069,.045,.066);
  bake(serving);bake(plate);effects.plate=plate;plate.visible=false;
  plant(table,1.085,1.115,-.445,.641);
  for(let j=0;j<5;j++)O(table,j%2?gold:coral,1.093+.123*Math.sin(j*2.4),1.781+.049*Math.sin(j),-.43+.134*Math.cos(j*2.4),.072);
  // Handles for the movable and consumable objects stay separate from the baked furniture.
  const pan=effects.pan=G(all.stove.g,.041,1.193,.383);
  C(pan,navy,0,0,0,.299,.121,.262);L(pan,navy,[.244,0,0],[.603,.079,0],.047);
  C(pan,gold,0,.064,0,.263,.015);O(pan,white,.03,.079,0,.171,.026,.153);O(pan,gold,.024,.105,0,.072,.036,.068);
  bake(pan);
  const mug=effects.mug=G(all.kettle.g,-.414,1.265,.393);
  C(mug,jade,0,0,0,.124,.267,.099);H(mug,jade,-.121,0,0,.071,.019);
  C(mug,wood,0,.135,0,.106,.009);bake(mug);
  const dish=effects.dirty=G(all.dish.g,.31,1.222,.135);
  C(dish,white,0,0,0,.251,.049);O(dish,wood,.04,.031,0,.141,.009,.093);bake(dish);
  const pack=effects.textbook=G(all.bag.g);
  B(pack,coral,0,0,0,.467,.49,.078,.023);
  B(pack,cream,0,.02,0,.434,.47,.064);
  star(pack,gold,0,.031,.044,.091);bake(pack);
  effects.spray=G(world);
  C(effects.spray,Shapes.glow('#61dfff',.85),0,0,0,.029,1,.047);
  const screen=effects.privacy=G(all.bath.g);
  B(screen,Shapes.glow('#a5e3ee',.71),0,1.026,.941,1.455,1.565,.045);
  B(screen,white,0,1.814,.941,1.455,.041,.045);bake(screen);
  effects.flush=G(all.wc.g);
  O(effects.flush,blue,0,.838,.15,.263,.037,.341);bake(effects.flush);
}

function createSchool(scene){
  const {group:G,box:B,oval:O,cyl:C,line:L,hoop:H,star,bake,shadow}=Shapes;
  const street=G(scene),brick='#e67753',cream='#fff0c8',navy='#204367',glass='#62bdd0',mint='#30938d',gold='#ffc53e',white='#fffcf3',red='#c73d3a';
  B(street,'#9ddfff',0,4,-5,80,30,.1);
  B(street,'#78bb5e',0,-.28,1,80,.17,36);
  B(street,'#f5d6b8',0,-.05,3,80,.088,3.9);
  for(let i=-16;i<=16;i++)B(street,'#d7b897',i,.002,3,.019,.009,3.9);
  for(let j=0;j<4;j++)B(street,'#e1ba95',0,.003,1.11+j,40,.008,.021);
  B(street,white,0,-.069,5.04,49,.153,.236);
  B(street,'#495f77',0,-.213,7.67,55,.232,5.063);
  for(let i=-10;i<=10;i++)B(street,white,2*i,-.092,7.81,1.39,.012,.163);
  function pane(x,y,z,w,h){
    B(street,cream,x,y,z,w+.14,h+.12,.125,.027);
    B(street,glass,x,y,z+.068,w,h,.068);
    B(street,white,x,y,z+.133,.046,h,.043);
    B(street,white,x,y+.22*h,z+.143,w,.042,.04);
    B(street,cream,x,y-h*.5,z+.126,w+.25,.091,.266);
  }
  B(street,brick,0,2.597,-.338,9.23,5.18,1.083);
  B(street,cream,0,.246,.253,9.328,.457,.22);
  for(let y of [2.91,4.936])B(street,cream,0,y,.247,9.444,.153,.327);
  for(let side of [-1,1]){
    for(let x of [2.22,3.718])for(let y of [1.586,3.944])pane(side*x,y,.242,1.047,1.377);
    for(let x of [2.977,4.503])B(street,'#ffaf7a',side*x,2.659,.241,.179,4.684,.181);
    for(let b=0;b<3;b++){
      const x=side*(6.54+b*3.77);
      B(street,[mint,'#e3a456','#739ad6'][b],x,2.57,-1.17,3.833,5.138,2.08);
      B(street,navy,x,5.11,-.652,4.01,.316,1.56);
      for(let j=0;j<2;j++)for(let k=0;k<2;k++)pane(x-.789+1.577*j,1.46+2.104*k,-.079,1.039,1.46);
      for(let j=0;j<9;j++)B(street,j%2?'#ff7765':white,x-1.534+j*.378,2.526,.22,.38,.098,.971).rotation.x=.281;
    }
  }
  // Brick entrance, lintel, clock and real lettering on the school facade.
  B(street,'#b74735',0,2.23,.359,3.241,4.48,.46);
  B(street,cream,0,1.396,.64,2.867,2.826,.245);
  const door=G(street);door.userData.item='door';
  for(let s of [-1,1]){
    B(door,navy,.609*s,1.386,.804,1.17,2.436,.161,.027);
    B(door,glass,.609*s,1.756,.894,.947,1.423,.05);
    B(door,mint,.609*s,.562,.894,.919,.592,.052);
    B(door,gold,.18*s,1.246,.956,.071,.452,.068,.031);
    B(street,cream,1.487*s,1.537,.84,.217,3.319,.343);
  }
  bake(door);
  B(street,cream,0,.084,.783,3.618,.162,1.093);B(street,cream,0,2.81,.733,3.436,.145,.689);
  B(street,red,0,3.207,.786,3.66,.711,.387,.085);
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=148;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#fffcdf';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='900 126px Nunito, sans-serif';ctx.fillText('SCHOOL',384,81);
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
  const sign=new T.Mesh(new T.PlaneGeometry(3.4,.648),new T.MeshBasicMaterial({map:tex,transparent:true}));
  sign.position.set(0,3.207,.985);street.add(sign);sign.userData.item='door';
  C(street,cream,0,4.094,.73,.495,.28).rotation.x=1.571;H(street,gold,0,4.094,.886,.493,.05);
  L(street,navy,[0,4.094,.903],[0,4.423,.903],.033);L(street,navy,[0,4.094,.903],[.236,4.19,.903],.031);
  for(let s of [-1,1]){
    for(let j=0;j<2;j++){
      const x=s*(4.741+4*j);
      C(street,'#926040',x,1.324,.95,.125,2.648,.221);
      for(let k=0;k<6;k++)O(street,['#48a45a','#72bd48','#99cd45'][k%3],x+.434*Math.sin(k*2),2.591+.212*k,.905+.396*Math.cos(k*2),.868,1.018,.827);
      shadow(street,x,1.774,3.241,2.64,.019);
    }
    B(street,cream,3.084*s,.206,.846,2.042,.438,.717,.061);
    for(let j=0;j<8;j++){
      let x=(2.218+j*.248)*s;
      O(street,'#449445',x,.491,.894,.253,.233,.211);
      O(street,[gold,white,red][j%3],x,.65+Math.sin(j)*.071,.945,.091);
    }
    C(street,navy,s*5.79,1.38,1.78,.056,2.76,.082);
    O(street,'#fff5b4',s*5.79,2.794,1.78,.203,.251,.205);
    C(street,navy,s*5.79,3.043,1.78,.012,.227,.28,8);
  }
  const bus=G(street,-8,0,2.843);
  B(bus,'#ffb32a',0,1.164,0,4.616,1.767,1.239,.172);B(bus,navy,0,.772,.626,4.336,.118,.035);
  for(let j=0;j<6;j++)B(bus,navy,-1.827+j*.71,1.547,.62,.609,.652,.045,.02);
  for(let s of [-1,1]){
    C(bus,navy,s*1.377,.415,.602,.414,.252).rotation.x=1.57;
    C(bus,cream,s*1.377,.415,.741,.189,.052).rotation.x=1.57;
  }
  bake(street);street.visible=false;
  return street;
}


// Movable groups are baked separately so the room mesh never absorbs their joints.
function addHobbies(world,obj,f,all){
  const {group:G,box:B,oval:O,cyl:C,line:L,bake,shadow}=Shapes;
  const navy='#233052',gold='#ffc33e',white='#fffae9',oak='#c5763b',red='#f05742',mint='#19b7a0';
  const piano=obj('piano',11.97,4.27,2.38,.74,11.97,3.39,1.25,Math.PI);
  B(piano,navy,0,.92,-.13,2.36,1.84,.46,.069);
  B(piano,'#405481',0,1.49,.1,2.18,.56,.05,.024);
  B(piano,gold,0,1.224,.134,2.15,.036,.03);
  B(piano,navy,0,1.882,-.12,2.43,.102,.557,.043);
  B(piano,navy,0,.992,.224,2.36,.129,.421,.042);
  for(const s of [-1,1]){
    B(piano,navy,s*1.11,.567,.251,.126,1.134,.209,.041);
    B(piano,gold,s*1.11,.103,.25,.135,.062,.214);
    B(piano,white,s*.221,1.485,.169,.429,.435,.031).rotation.y=.075*s;
    for(let i=0;i<5;i++)B(piano,navy,s*.224,1.417+i*.048,.207,.336,.009,.012);
    O(piano,navy,s*.21,1.5,.218,.036,.026,.008);B(piano,navy,s*.21+.032,1.54,.218,.011,.102,.007);
  }
  for(let i=0;i<21;i++){
    B(piano,white,(i-10)*.098,1.082,.275,.093,.069,.327,.012);
    if(![2,6].includes(i%7))B(piano,'#14182a',(i-9.5)*.098,1.134,.224,.056,.076,.212,.013);
  }
  for(let i=-1;i<=1;i++)B(piano,gold,i*.12,.063,.149,.063,.054,.21,.023);
  const easel=obj('easel',14.86,1.43,.49,1.42,14.08,1.43,1.52,-Math.PI/2);
  for(let s of [-1,1])L(easel,oak,[.59*s,0,0],[.32*s,2.18,0],.052);
  L(easel,oak,[0,0,-.259],[0,2.18,0],.053);
  B(easel,oak,0,.935,.084,1.467,.094,.341,.029);
  B(easel,white,0,1.514,.073,1.297,1.06,.105,.032);
  B(easel,'#83deff',0,1.52,.132,1.181,.937,.014);
  O(easel,gold,.325,1.765,.147,.152,.152,.012);
  for(let s of [-1,1])O(easel,s===1?'#48bb75':'#7bc543',s*.238,1.157,.159+s*.009,.348,.111,.011);
  f.petals=[];
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,petal=O(easel,red,-.185+.136*Math.sin(a),1.517+.136*Math.cos(a),.172,.081,.138,.016);
    petal.rotation.z=-a;petal.userData.keep=true;f.petals.push(petal);
  }
  O(easel,gold,-.185,1.517,.194,.095,.095,.017);
  for(let i=0;i<4;i++)C(easel,[red,gold,mint,navy][i],.24+i*.127,1.048,.193,.055,.132);

  f.chat=G(all.pc.g,0,1.715,.14);
  B(f.chat,'#e1f8ff',0,0,0,.974,.58,.016);
  for(let i=0;i<3;i++){
    const s=i===1?1:-1,y=.18-i*.18;
    O(f.chat,s>0?red:mint,s*.394,y,.023,.064,.064,.013);
    B(f.chat,s>0?'#3775cf':'#18af9e',s*.073,y,.023,.451,.148,.019,.008);
    for(let j=0;j<3;j++)O(f.chat,white,(j-1)*.081,y,.04,.021);
  }
  bake(f.chat);
  f.mat=G(world,17.42,.033,3.57);
  B(f.mat,'#7855c7',0,0,0,1.417,.043,2.075,.02);
  for(let s of [-1,1])B(f.mat,'#dcbfff',0,.024,s*.924,1.39,.009,.067);
  bake(f.mat);

  const yard=obj('dog',19.03,5.48,1.32,.93,17.8,5.48,.67);
  const dog=f.dog=G(yard),fur='#c56b2c',ear='#793b22';
  O(dog,fur,0,.418,0,.248,.251,.408);
  O(dog,white,0,.405,.21,.211,.218,.207);
  const head=f.muzzle=G(dog,0,.65,.272);
  O(head,fur,0,.127,.053,.302,.288,.276);
  O(head,white,0,.071,.241,.205,.135,.15);
  O(head,navy,0,.137,.371,.086,.057,.046);
  O(head,'#fa807d',0,-.028,.344,.064,.076,.026);
  for(const s of [-1,1]){
    O(head,ear,s*.279,.118,.007,.115,.246,.139).rotation.z=s*.31;
    O(head,navy,s*.14,.215,.286,.041,.054,.03);
    O(head,white,s*.133,.237,.31,.014);
  }
  C(dog,red,0,.599,.233,.208,.091);O(dog,gold,0,.578,.446,.059);
  f.paws=[];
  for(let i=0;i<4;i++){
    const paw=G(dog,i%2?.14:-.14,.35,i<2?.223:-.224);
    C(paw,fur,0,-.132,0,.084,.268);O(paw,white,0,-.268,.037,.103,.079,.124);
    f.paws.push(paw);bake(paw);
  }
  f.tail=G(dog,0,.47,-.303);
  L(f.tail,fur,[0,0,0],[0,.277,-.153],.064);O(f.tail,white,0,.274,-.151,.074);
  bake(f.tail);bake(head);bake(dog);shadow(dog,0,0,1,1.46);
  const bowl=f.bowl=G(yard,-.621,0,0);
  C(bowl,red,0,.094,0,.188,.169,.244);C(bowl,white,0,.177,0,.192,.033);
  C(bowl,ear,0,.192,0,.163,.012);bake(bowl);
  f.food=G(bowl);
  for(let j=0;j<13;j++)O(f.food,oak,.126*Math.sin(j*2.39),.225+.021*Math.sin(j),.118*Math.cos(j*2.39),.041);
  bake(f.food);
  f.lead=C(yard,red,0,0,0,.016,1);
  f.lead.userData.keep=true;
  f.company=G(world);
}
