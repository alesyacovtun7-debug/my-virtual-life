'use strict';
function createView(canvas,events){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.053,220);
  const world=Shapes.group(scene), actors=Shapes.group(scene);
  const hemi=new T.HemisphereLight(0xfffaff,0xffdbdd,1.96);
  const sun=new T.DirectionalLight(0xffe6c6,2.24);
  sun.position.set(1,16,10);sun.target.position.set(10,0,5);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-14,right:14,top:11,bottom:-11,near:.1,far:48});
  sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.0006;sun.shadow.normalBias=.018;
  scene.add(hemi,sun,sun.target);
  const fill=new T.DirectionalLight(0xcbe8ff,.76);fill.position.set(13,9,-7);scene.add(fill);
  let house,nav,actor,profile,day,preview=true,paused=false,active=false,t=0,last=0,phase=null;
  let width=1,height=1,spin=-.498,hot=null,guide=null,period='',frame=0;
  let lastMode="";
  let room=-1,displayedRoom=-1,manualOverride=false,street,cam,manual;
  const localRoom=Plan.roomAt,clamp=T.MathUtils.clamp;
  // Target x,z, vertical & horizontal framing, yaw, elevation, target height.
  const roomViews=[
    [2.875,2.076,4.76,6.42,.297,.568,1.279,1.12],
    [8.17,2.09,4.21,5.08,-.116,.35,1.32,1.065],
    [12.81,2.39,5.69,5.81,-1.45,.82,.86],
    [3.84,7.34,5.144,7.99,.185,.516,1.151],
    [11.39,7.29,5.042,8.29,-.127,.461,1.153],
    [17.71,5.38,9.451,5.85,.468,.916,.793],
    [1.32,7.27,4.03,4.72,1.367,.255,1.381]
  ];
  const frameAt=(x,z,v,w,angle,tilt,y=1.19,lens=1.21)=>({x,z,span:Math.max(v,w*height/width),angle,tilt,y,lens});
  const houseView=()=>frameAt(10.03,4.846,12.21,22.26,.061,1.003,1.01,5.7);
  let roomSpan=0;
  function reset(){
    manual=houseView();
  }
  function setRoom(index,snap=false){
    room=index;hot=null;guide=null;
    if(index<0)reset();else manual=frameAt(...roomViews[index]);
    roomSpan=manual.span;
    if(snap||!cam)cam={...manual};
    if(phase)manualOverride=true;
    displayedRoom=index;events.room(index);
  }
  function zoom(factor,anchor){
    const old=manual.span,limit=houseView().span;
    hot=null;events.hover();
    manual.span=clamp(old*factor,2.58,limit);
    if(factor>1&&manual.span>=limit){setRoom(-1);return}
    if(anchor&&factor<1){
      manual.x+=(anchor[0]-manual.x)*(1-manual.span/old);
      manual.z+=(anchor[1]-manual.z)*(1-manual.span/old);
    }
  }
  // Lift the camera as soon as the framing extends beyond the selected
  // room. Keep its original pose so reversing the zoom restores the close-up.
  function widerView(){
    const full=houseView(),pose={...manual};
    const distance=clamp((manual.span-roomSpan)/(full.span-roomSpan),0,1);
    const lift=clamp((manual.span/roomSpan-1)*2.65,0,1);
    for(const k of ['x','z','y','angle'])pose[k]=T.MathUtils.lerp(manual[k],full[k],distance);
    for(const k of ['tilt','lens'])pose[k]=T.MathUtils.lerp(manual[k],full[k],lift);
    return pose;
  }
  reset();cam={...manual};
  function size(){
    const r=canvas.getBoundingClientRect();
    if(!r.width||!r.height)return;
    const changed=width!==r.width||height!==r.height;
    width=r.width;height=r.height;renderer.setSize(width,height,false);
    if(!preview&&changed&&!phase)setRoom(room,true);
  }
  new ResizeObserver(size).observe(canvas);
  function setCamera(cx,cy,cz,span,yaw,pitch,lens=6){
    const distance=span*lens;
    camera.aspect=width/height;camera.fov=2*Math.atan(.5/lens)*180/Math.PI;
    camera.far=distance+120;
    camera.position.set(cx+distance*Math.sin(yaw)*Math.cos(pitch),cy+distance*Math.sin(pitch),cz+distance*Math.cos(yaw)*Math.cos(pitch));
    camera.lookAt(cx,cy,cz);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function scenery(school,focus,crossing){
    const mode=school?'school':focus<0?'house':String(focus);
    world.visible=!school;
    if(school&&!street)street=createSchool(scene);
    if(street)street.visible=school;
    if(school){lastMode=mode;return}
    const {parts,byRoom}=house.shell;
    const map=focus<0,eye=camera.position;
    const neighbours=crossing?[crossing.a,crossing.b]:[focus];
    // The arch affords a view of the next room unless that room is in
    // front of the lens. Avoid drawing a foreground fridge across the TV.
    const shared=[3,4].includes(focus)&&!crossing;
    const inView=i=>map||neighbours.includes(i)||shared&&[3,4].includes(i)||focus===5&&i>=0;
    const external=focus===5;
    let dirty=lastMode!==mode;
    for(const {w,full,low,group} of parts){
      const horizontal=w.alongX,pos=horizontal?eye.z:eye.x;
      // The occluding face only is removed. A crossing shares the two rooms.
      const target=horizontal?cam.z:cam.x;
      const near=(pos-w.at)*(target-w.at)<0;
      const threshold=crossing===w.hole&&!!crossing;
      const relevant=map||inView(w.a)||inView(w.b);
      const front=map?horizontal&&w.at===10:near&&!threshold;
      let show=relevant&&!front;

      if(external&&!crossing)show=w.b===5&&eye.x>15.3||w.at===0||w.at===4.8||w.at===10;

      const lower=map&&(horizontal?w.at===4.8:w.at!==0);
      if(group.visible!==show||low.visible!==lower)dirty=true;
      group.visible=show;low.visible=lower;full.visible=!lower;
      const gate=group.userData.gate;
      if(gate){gate.pivot.scale.y=lower?.434:1;gate.pivot.rotation.y=gate.turn*gate.amount}
    }
    byRoom.forEach((g,i)=>g.visible=inView(i)&&!(map&&(i===3||i===4)));
    for(const o of Object.values(house.all)){
      if(o.id==='door')continue;
      const i=items[o.id].room;
      let show=inView(i);
      if(shared&&focus===3&&i===4&&eye.x>7.55||shared&&focus===4&&i===3&&eye.x<7.55)show=false;
      if(show&&!map&&phase&&o!==phase.o&&(i!==focus||!phase.started||phase.target==='sofa'&&phase.motion!=='tv'||o.id==='bath'||o.id==='wc')){
        const a=actor.root.position,dx=eye.x-a.x,dz=eye.z-a.z;
        const f=((o.center.x-a.x)*dx+(o.center.z-a.z)*dz)/(dx*dx+dz*dz);
        const rad=Math.max(o.w,o.d)*.5;
        if(f>.09&&f<1&&o.bounds.max.y>a.y+1.042+(eye.y-a.y-1.042)*f&&
          Math.hypot(o.center.x-a.x-dx*f,o.center.z-a.z-dz*f)<rad+.141)show=false;
      }
      if(o.g.visible!==show)dirty=true;
      o.g.visible=show;
    }
    for(const {tree,x,z} of house.effects.trees){
      const foreground=(x-cam.x)*Math.sin(cam.angle)+(z-cam.z)*Math.cos(cam.angle);
      tree.visible=foreground<.6||map&&z<8&&x<20.5;
    }
    if(dirty)renderer.shadowMap.needsUpdate=true;
    lastMode=mode;
  }
  function actionView(p,r){
    const {x,z}=r.position,m=p.motion,step=p.path[0];
    if(step?.portal){
      const q=step.portal,[cx,cz]=q.point(q.mid);
      const side=q.wall.alongX;
      return frameAt(cx,cz,4.86,4.34,side?.339:1.168,.351,1.33,1.237);
    }
    if(step?.rise||p.started&&['wake','sleep','stretch','tidy'].includes(m))
      return frameAt(1.864,1.721,3.821,4.174,.84,.604,1.167);
    if(step?.fetch)return frameAt(8.67,6.575,3.87,3.49,1.013,.318,1.309);
    if(!p.started)return frameAt(x,z,5.016,4.511,.373,.561,1.172);
    if(m==='friends')return frameAt(17.6,1.42,3.54,4.14,.18,.26,1.07);
    if(m==='piano')return frameAt(11.98,3.58,3.68,3.6,1.94,.45,1.22);
    if(m==='paint')return frameAt(14.36,1.46,3.66,3.49,-.855,.32,1.27);
    if(m==='feed')return frameAt(18.45,5.48,3.39,3.62,.12,.34,.97);
    if(m==='walkDog')return frameAt(x,z,4.76,4.48,.57,.53,1.08);
    if(p.target==='desk')return frameAt(12.193,1.704,3.54,3.415,-1.218,.411,1.176,1.083);
    if(p.target==='sofa')return m==='tv'?frameAt(4.693,7.064,3.813,5.024,1.779,.321,1.098):
      frameAt(4.504,8.379,3.481,3.576,2.636,.302,1.095,1.08);
    if(p.target==='table')return frameAt(11.27,8.042,3.362,3.654,.221,.313,1.214);
    if(m==='cycle'||m==='walk')return frameAt(x,z,4.725,4.13,.345,.458,1.243);
    const views={
      shower:[7.208,1.52,4.198,3.46,-.146,.237,1.514,1.013],
      brush:[8.529,1.446,3.296,3.326,-1.363,.247,1.382,1.05],
      wash:[8.54,1.416,3.471,3.37,-1.104,.34,1.345],
      comb:[x,z,3.668,3.41,p.target==='glass'?-.54:1.222,.233,1.386],
      pack:[13.178,2.389,3.432,3.414,1.061,.446,1.129],
      dress:[4.73,1.691,3.774,3.584,-.427,.273,1.375],
      cook:[10.194,6.213,3.634,3.57,1.043,.378,1.344],
      dishes:[13.049,6.162,3.62,3.514,-1.052,.367,1.347],
      drink:[x,6.28,3.72,3.624,-.781,.351,1.31],
      toilet:[9.338,3.124,3.99,3.891,-.634,.468,1.172]
    };
    return frameAt(...(views[m]||[x,z,3.934,3.628,.412,.297,1.275]));
  }

  function lighting(){
    const key=preview?'Preview':daypart(day.time);if(key===period)return;period=key;
    const [ambient,direct,sky,beam]={
      Preview:[2.04,2.27,0xffffff,0xfff4e3],Morning:[1.96,2.15,0xfffaff,0xffedd2],
      Afternoon:[2,2.42,0xe5faff,0xfffcf4],Evening:[1.67,1.98,0xffdbdb,0xffb05b],Night:[1.32,1.29,0x899eff,0xb1cbff]
    }[key];
    hemi.intensity=ambient;sun.intensity=direct;hemi.color.set(sky);sun.color.set(beam);
    renderer.shadowMap.needsUpdate=true;
  }
  const pointer=Shapes.group(scene);
  Shapes.star(pointer,'#ffb313',0,0,0,.195);Shapes.star(pointer,'#ffea53',0,0,.048,.155);
  const ring=Shapes.hoop(scene,new T.MeshBasicMaterial({color:'#fff052',transparent:true,opacity:.93,depthTest:false}),0,0,0,.83,.048);
  ring.renderOrder=8;ring.visible=false;
  const particles=Array.from({length:24},(_,i)=>Shapes.oval(scene,i%3?'#97e3ff':'#ffffff',0,0,0,.039,.107,.041));
  particles.forEach(p=>p.visible=false);
  function character(p){
    profile={...p};Shapes.clear(actors);actor=makeActor(actors,p);
    actors.traverse(m=>{m.castShadow=false});
  }
  function launch(){
    active=true;size();last=performance.now();if(!frame)frame=requestAnimationFrame(loop);
  }
  function showPreview(p){
    preview=true;character(p);world.visible=ring.visible=pointer.visible=false;
    if(street)street.visible=false;
    particles.forEach(p=>p.visible=false);phase=null;paused=false;launch();
  }
  function portrait(p,dest){
    const old=[width,height];width=height=120;renderer.setSize(120,120,false);
    preview=true;scene.background=null;lighting();character(p);world.visible=ring.visible=pointer.visible=false;
    if(street)street.visible=false;
    actor.root.rotation.y=-.19;actor.pose('preview',2.03);
    setCamera(0,1.831,0,1.256,0,.035);renderer.render(scene,camera);
    dest.getContext('2d').drawImage(canvas,0,0,dest.width,dest.height);
    [width,height]=old;size();
  }
  function begin(p,d){
    if(!house){house=createHouse(world);nav=navigatorFor(house.blocks)}
    // Saved coordinates from the previous furniture layout may now be under a chair.
    if(!nav.valid(...d.position)){
      const [x,z]=d.position;
      const best=Object.values(house.all).map(o=>o.spot).filter(a=>nav.valid(...a)).sort((a,b)=>Math.hypot(a[0]-x,a[1]-z)-Math.hypot(b[0]-x,b[1]-z))[0];
      d.position=[...best,0];
    }
    day=d;preview=false;world.visible=true;character({...p,pajamas:!d.dressed&&[0,-1].includes(d.level)});reset();phase=null;hot=guide=null;
    paused=false;lighting();renderer.shadowMap.needsUpdate=true;launch();
    manualOverride=false;lastMode='';Routine.restObjects(house,d);
    for(const g of house.shell.gates)g.amount=0;
    setRoom(d.atSchool?6:localRoom(...d.position),true);
  }
  function phaseMode(value){events.moving(value)}
  function stop(){
    phaseMode(false);
    active=false;cancelAnimationFrame(frame);frame=0;phase=null;particles.forEach(p=>p.visible=false);
  }
  function resting(){
    actor.root.visible=true;
    if(day.atSchool){
      Routine.place(actor.root,0,2.696,.118);actor.pose('idle',t,0,false,{travel:true});return;
    }
    if(day.asleep){Routine.inBed(actor,house.effects,t,0);return}
    Routine.place(actor.root,...day.position);
    actor.pose('idle',t,0,Math.min(...day.meters)<21);
  }
  function action(id,source,done,nextOutfit){
    if(phase||paused||day.complete)return false;
    const target=Routine.destination(id,source);
    const o=typeof target==='string'?house.all[target]:null,dest=o?o.spot:target;
    const motion=actions[id]?.motion||'idle',path=[];
    const auto=id==='school'&&day.level===2;
    const from=day.asleep?house.all.bed.spot:day.position.slice(0,2);
    const wake=day.asleep&&id!=='wake'&&id!=='up';
    if(wake)path.push({rise:true});
    const fetch=id==='cook'||id==='snack';
    if(!day.atSchool&&(!day.asleep||wake)){
      const fridge=house.all.fridge.spot,first=nav.path(from,fetch?fridge:dest);
      if(!first)return false;
      path.push(...first);
      if(fetch){
        const second=nav.path(fridge,dest);if(!second)return false;
        path.push({fetch:true},...second);
      }
    }
    if(id==='school'||id==='home'){
      const portal=Plan.entrance;
      if(id==='school')path.push({portal,exit:portal.approach(-1)},{street:1});
      if(id==='home'||auto)path.push({street:-1},{portal,exit:portal.approach(3)});
    }
    let dir=o?Math.atan2(o.center.x-dest[0],o.center.z-dest[1]):0;
    if(['desk','sofa','sink','stove','closet','kettle','dish','bath','bag'].includes(target))dir=Math.PI;
    if(['table','bench','wc','piano'].includes(target))dir=0;
    if(motion==='yoga')dir=.19;
    if(['wake','stretch','cycle'].includes(motion))dir=Math.PI/2;
    const nap=id==='bed'&&(day.level===3||day.level<0&&day.time<1080);
    if(id==='bed')dir=Math.PI/2;
    phase={id,o,target,dest,path,motion,done,nextOutfit,elapsed:0,walked:0,dir,nap,auto,
      duration:({wake:3.64,stretch:3.57,cycle:5.61,walk:5.2,walkDog:6.42,friends:5.43,feed:5.17,yoga:5.54,sleep:nap?5.26:3.45,shower:5.17,type:4.39,write:4.58,eat:5.43,drink:id==='tea'?5.62:3.86})[motion]||4.17,
      wasAsleep:day.asleep,outside:day.atSchool,started:false};
    if(day.asleep)Routine.inBed(actor,house.effects,t,0);
    else resting();
    phaseMode(true);hot=guide=null;manualOverride=false;return true;
  }
  function announce(p){
    if(!p.announced&&p.id){events.perform(p.id);p.announced=true}
  }
  function updateAction(dt){
    const p=phase,r=actor.root,step=p.path[0],travel=p.id==='school'||p.id==='home';
    const {turn,place,ramp}=Routine;
    const advance=()=>{p.path.shift();p.elapsed=0};
    p.elapsed+=dt;r.visible=true;
    if(step){
      if(step.rise){
        Routine.inBed(actor,house.effects,t,Math.min(1,p.elapsed/2.42));
        if(p.elapsed>=2.42)advance();
      }else if(step.fetch){
        announce(p);
        Routine.fridge(actor,house.effects,t,Math.min(1,p.elapsed/1.94));
        if(p.elapsed>=1.94){p.carry=p.id==='cook'?'ingredient':'snack';advance()}
      }else if(step.street){
        const leaving=step.street>0;
        p.outside=true;
        const u=Math.min(1,p.elapsed/(leaving?3.29:2.59));
        const progress=leaving?ramp(u,0,.81):ramp(u,.15,1);
        const q=leaving?progress:1-progress;
        place(r,-4.731+q*4.731,2.696,leaving?turn(Math.PI/2,.118,ramp(u,.81,.97)):turn(.118,-Math.PI/2,ramp(u,0,.15)));
        actor.pose(progress>0&&progress<1?'walk':'idle',t,u,false,{travel:true,stride:progress*4.731*3.11});
        if(p.id==='school')events.skip(leaving?u*(p.auto?.68:1):.68+.32*u);
        if(u>=1){
          if(!leaving){p.outside=false;place(r,...Plan.entrance.approach(-1),Math.PI/2)}
          advance();
        }
      }else if(step.portal){
        const {portal,exit}=step;
        if(!step.origin){
          step.origin=[r.position.x,r.position.z];step.yaw=r.rotation.y;
          step.gate=house.shell.gates.find(g=>g.portal===portal);
        }
        if(portal===Plan.entrance)announce(p);
        const [x,z]=step.origin,dx=exit[0]-x,dz=exit[1]-z,len=Math.hypot(dx,dz);
        const opening=step.gate?.68:0,pass=len/2.84,end=opening+pass;
        const f=T.MathUtils.clamp((p.elapsed-opening)/pass,0,1);
        if(step.gate)step.gate.amount=ramp(p.elapsed,.128,opening)*(1-ramp(p.elapsed,end,end+.46));
        place(r,x+dx*f,z+dz*f,turn(step.yaw,Math.atan2(dx,dz),ramp(p.elapsed,0,.179)));
        const hand=step.gate&&p.elapsed<opening?{hands:[[-.26,1.32,.619]],work:Math.sin(Math.PI*p.elapsed/opening)}:{};
        actor.pose(f>0&&f<1?'walk':'idle',t,0,false,{...hand,travel,stride:(p.walked+f*len)*3.11});
        if(p.elapsed>=end+(step.gate?.46:0)){p.walked+=len;advance()}
      }else{
        const [x,z]=step,dx=x-r.position.x,dz=z-r.position.z,len=Math.hypot(dx,dz);
        const dist=Math.min(len,dt*3.03);
        if(len>.001){
          r.rotation.y=turn(r.rotation.y,Math.atan2(dx,dz),1-Math.exp(-dt*17));
          r.position.x+=dx*dist/len;r.position.z+=dz*dist/len;
          p.walked+=dist;actor.pose('walk',t,0,false,{stride:p.walked*3.11,travel,carry:p.carry});
        }
        if(len<=dist+.001){r.position.set(x,0,z);advance()}
      }
      return;
    }
    if(!p.o||travel){finish();return}
    if(!p.started){
      if(p.elapsed<.246&&!(p.wasAsleep&&['wake','up'].includes(p.id))){
        r.rotation.y=turn(r.rotation.y,p.dir,1-Math.exp(-dt*16));actor.pose('idle',t,0,false,{carry:p.carry});return;
      }
      p.elapsed=0;p.started=true;announce(p);
    }
    const u=Math.min(1,p.elapsed/p.duration);
    if(p.motion==='dress'&&u>.492&&!p.changed){
      p.changed=true;character({...profile,pajamas:false,outfit:p.nextOutfit??profile.outfit});
    }
    Routine.animate(actor,house,p,t,u,particles);
    if(u>=1)finish();
  }
  function finish(){
    const p=phase;
    day.position=[...p.dest,actor.root.rotation.y];
    if(!p.id)day.asleep=false;
    particles.forEach(v=>v.visible=false);
    phase=null;phaseMode(false);p.done();
    Routine.restObjects(house,day);resting();
    if((!manualOverride||day.atSchool||p.id==='home')&&!day.complete)
      setRoom(day.atSchool?6:localRoom(...day.position));
    manualOverride=false;
  }

  function animateScene(dt){
    if(preview){
      scene.background=null;actor.root.rotation.y=spin+.116*Math.sin(t*1.479);actor.pose('preview',t);
      setCamera(0,1.264,0,Math.max(2.893,1.61*height/width),0,.022);return;
    }
    if(!phase)resting();else updateAction(dt);
    if(!active)return;
    const r=actor.root,moving=!!phase,schoolNow=moving?phase.outside:day.atSchool&&room!==-1;
    r.visible=!day.atSchool||moving||schoolNow;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const follow=moving&&!manualOverride;
    const gate=follow&&phase.path[0]?.portal;
    const wide=!follow&&!schoolNow&&room>=0&&manual.span>roomSpan*1.005;
    const focus=follow?(gate===Plan.entrance?3:localRoom(r.position.x,r.position.z)):wide?-1:room===6?3:room;
    const labelIndex=schoolNow?6:follow||wide?focus:room;
    if(labelIndex!==displayedRoom){displayedRoom=labelIndex;events.room(labelIndex)}
    const cut=(lastMode==='school')!==schoolNow;
    let goal=wide?widerView():manual;
    if(schoolNow)goal=frameAt(r.position.x*.726,2.52,5.483,4.479,.035,.267,1.653,2.12);
    else if(follow)goal=reduce?frameAt(...roomViews[Math.max(0,focus)]):actionView(phase,r);
    const blend=cut||reduce?1:1-Math.exp(-dt*(moving?5.237:4.953));
    for(const k of Object.keys(cam))cam[k]+=(goal[k]-cam[k])*blend;
    setCamera(cam.x,cam.y,cam.z,cam.span,cam.angle,cam.tilt,cam.lens);
    if(!scene.background)scene.background=new T.Color();
    scene.background.set(day.time>=1260?'#6976ad':'#9ddaff');
    scenery(schoolNow,focus,gate);
    pointer.visible=!moving&&!day.asleep&&focus<0&&!day.atSchool;
    pointer.position.copy(r.position);pointer.position.y=2.845+.071*Math.sin(t*4.54);
    const sign=project(new T.Vector3(.175,2.755,Plan.entrance.mid));
    const label=project(new T.Vector3(r.position.x,r.position.y+(day.asleep&&!phase?1.91:2.72),r.position.z));
    events.project(sign,label,day.atSchool||schoolNow||moving||!house.shell.entry.pivot.parent.visible,moving&&phase.started);
    pointer.rotation.set(-cam.tilt,cam.angle+.43*Math.sin(t*3),0,'YXZ');
    const chosen=house.all[guide||hot];
    ring.visible=!!chosen&&!phase;
    if(ring.visible){
      ring.position.copy(chosen.center);ring.quaternion.copy(camera.quaternion);
      ring.scale.setScalar((.57+Math.max(chosen.w,chosen.d)*.354)*(1+.065*Math.sin(t*5)));
    }
    lighting();
  }
  function loop(now){
    frame=0;if(!active)return;
    const dt=Math.min(.09,(now-last)/1000);last=now;
    if(!paused&&!document.hidden){
      const delta=dt*(preview?1:events.speed());
      t+=delta;animateScene(delta);
      if(active){renderer.render(scene,camera);if(!preview)events.tick(dt)}
    }
    if(active&&!frame)frame=requestAnimationFrame(loop);
  }
  function showObject(id,highlight=false){
    const o=house.all[id];setRoom(items[id].room);if(highlight)guide=id;
  }
  function control(op){
    if(op==='reset'){setRoom(-1);return}
    if(op==='player'){
      setRoom(day.atSchool?6:localRoom(...day.position));
      if(!day.atSchool){manual.x=actor.root.position.x;manual.z=actor.root.position.z;roomSpan=manual.span=Math.max(4.14,3.55*height/width)}
      return
    }
    if(op==='rotate'){
      const base=room<0?.061:roomViews[room][4];
      manual.angle=base+(manual.angle>base+.1?-.558:manual.angle<base-.1?0:.558);return;
    }
    zoom(op==='in'?1/1.31:1.31);
  }
  function project(v){
    const p=v.clone().project(camera),rect=canvas.getBoundingClientRect();
    return [rect.left+(p.x+1)*width/2,rect.top+(1-p.y)*height/2];
  }
  const caster=new T.Raycaster();
  function pick(x,y){
    const rect=canvas.getBoundingClientRect();
    caster.setFromCamera(new T.Vector2((x-rect.left)/width*2-1,1-(y-rect.top)/height*2),camera);
    const root=day.atSchool&&room!==-1?street:world;
    if(!root?.visible)return null;
    // Test front-to-back, including real opaque walls and static scenery.
    const meshes=[];root.traverseVisible(m=>{if(m.isMesh)meshes.push(m)});
    for(const h of caster.intersectObjects(meshes,false)){
      let tag,gate;
      for(let m=h.object;m;m=m.parent){
        tag=tag||m.userData.item;gate=gate||m.userData.gate;
      }
      if(h.object.material.transparent&&!tag)continue;
      if(tag)return day.atSchool&&tag!=='door'?null:tag;
      if(day.atSchool)return null;
      const {x:px,y:py,z:pz}=h.point;
      if(gate){
        const q=gate.portal;
        if(Math.abs((q.wall.alongX?px:pz)-q.mid)>q.width/2+.065)return null;
        if(q.kind==='door')return 'door';
        const here=Plan.roomAt(...day.position);
        return q.approach(here===q.a?q.b:here===q.b?q.a:q.kind==='garden'?q.b:q.a);
      }
      if(py>.102||!nav.valid(px,pz))return null;
      if(displayedRoom>=0&&Plan.roomAt(px,pz)!==(displayedRoom===6?3:displayedRoom))return null;
      return [px,pz];
    }
    return null;
  }
  const touches=new Map();let moved=false,dist=0;
  const pinch=()=>{let [a,b]=[...touches.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
  function drag(dx,dy){
    const sc=cam.span/height,ang=manual.angle;
    manual.x=clamp(manual.x-sc*(dx*Math.cos(ang)+dy*Math.sin(ang)/Math.sin(cam.tilt)),0,20);
    manual.z=clamp(manual.z-sc*(-dx*Math.sin(ang)+dy*Math.cos(ang)/Math.sin(cam.tilt)),0,10);
  }
  canvas.onpointerdown=e=>{
    if(paused||phase)return;
    canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    moved=touches.size>1;if(moved)dist=pinch();events.hover();
  };
  canvas.onpointermove=e=>{
    if(paused||phase)return;
    const p=touches.get(e.pointerId),x=e.clientX,y=e.clientY;
    if(p){
      if(Math.hypot(x-p.x,y-p.y)>4)moved=true;
      if(!moved)return;
      if(preview)spin+=(x-p.x)*.02;
      else if(touches.size===1)drag(x-p.x,y-p.y);
      touches.set(e.pointerId,{x,y});
      if(touches.size===2&&!preview){const v=Math.max(1,pinch());zoom(Math.max(1,dist)/v);dist=v}
    }else if(!preview&&e.pointerType==='mouse'){
      const id=pick(x,y);hot=typeof id==='string'?id:null;
      events.hover(hot,x,y);canvas.style.cursor=hot?'pointer':'grab';
    }
  };
  canvas.onpointerup=e=>{
    if(!touches.delete(e.pointerId)||preview||paused||phase||moved)return;
    const hit=pick(e.clientX,e.clientY);if(hit)events.select(hit,e.clientX,e.clientY);
  };
  canvas.onpointercancel=e=>touches.delete(e.pointerId);
  canvas.onpointerleave=()=>{hot=null;events.hover()};
  canvas.onwheel=e=>{
    if(preview||phase||paused||day.atSchool)return;
    e.preventDefault();const p=e.deltaY<0?pick(e.clientX,e.clientY):null;
    zoom(e.deltaY<0?1/1.31:1.31,typeof p==='string'?house.all[p].spot:p);
  };
  return {showPreview,begin,stop,portrait,action,control,showObject,setRoom,rotate:v=>spin+=v,
    pause:v=>{paused=v;touches.clear()},unmark:()=>{guide=hot=null},
    point:id=>project(house.all[id].center),get busy(){return !!phase}};
}

