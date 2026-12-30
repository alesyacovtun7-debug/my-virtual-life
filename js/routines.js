'use strict';
// Visual state only. The game commits time, scores, inventory and diary once,
// after the last stage. Positions are in the same coordinates as the furniture.
const Routine=(()=>{
  const mix=T.MathUtils.lerp,clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>(x=clamp(x),x*x*(3-2*x));
  const ramp=(u,start,end)=>ease((u-start)/(end-start));
  const windowed=(u,inEnd,outStart)=>ramp(u,0,inEnd)*(1-ramp(u,outStart,1));
  const turn=(from,to,f)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*f;
  const place=(r,x,z,a=0,y=0)=>{r.position.set(x,y,z);r.rotation.y=a};
  const seats={
    desk:[12.168,1.988,Math.PI,.832],table:[11.29,7.863,0,.791],
    sofa:[4.513,8.337,Math.PI,.749],bench:[17.59,1.386,0,.823],wc:[9.85,3.141,0,.919]
  };
  function destination(id,target){
    if(['wake','up','make','bed'].includes(id))return 'bed';
    if(['dress','change'].includes(id))return 'closet';
    if(['teeth','face'].includes(id))return 'sink';
    if(['tv','relax','read'].includes(id))return target==='bench'?'bench':target==='books'?'desk':'sofa';
    if(['study','games','chat','homework'].includes(id))return 'desk';
    if(id==='cook')return 'stove';
    if(id==='snack')return 'table';
    if(id==='water'&&target==='fridge')return 'dish';
    return target;
  }
  function sheets(fx,made,lie=0){
    const spread=mix(.389,1,made);
    fx.duvet.scale.set(1,mix(1,1.172,lie),mix(spread,.887,lie));
    fx.duvet.position.set(0,mix(.826,1.124,lie),mix(1.495-1.026*spread,.619,lie));
    fx.duvet.rotation.y=(1-made)*.087*(1-lie);
    fx.pillow.rotation.y=.141*(1-made)*(1-lie);
  }
  function restObjects(h,d){
    const f=h.effects;
    sheets(f,d.made?1:0);
    f.chat.visible=f.company.visible=f.mat.visible=f.lead.visible=f.food.visible=false;
    f.petals.forEach(p=>p.visible=true);
    place(f.dog,0,0,-Math.PI/2);f.muzzle.rotation.x=f.tail.rotation.z=0;
    f.paws.forEach(p=>p.rotation.x=0);
    f.screen.visible=f.game.visible=f.textbook.visible=f.spray.visible=f.privacy.visible=f.flush.visible=false;
    f.meal.visible=!!d.cooked;f.pan.visible=false;f.phone.visible=f.keys.visible=f.mug.visible=true;
    f.notes.visible=false;f.packed.visible=!!d.packed;f.dirty.visible=!!d.dirty;
    f.ball.visible=true;f.plate.visible=false;f.serving.scale.setScalar(1);
    f.kettle.position.set(.096,1.447,.263);f.kettle.rotation.z=0;
    f.flap.rotation.x=f.fridge.rotation.y=0;
    for(const panel of f.wardrobe)panel.rotation.y=0;
    const bike=h.all.bike.g;
    place(bike,17.87,8.62);
    for(const wheel of f.wheels)wheel.rotation.z=0;
    f.pedals.rotation.z=0;
  }
  function inBed(actor,fx,t,u){
    // u=0 under the duvet, u=1 standing beside the bed.
    const sitUp=ramp(u,.075,.41),pivot=ramp(u,.315,.651),stand=ramp(u,.694,1);
    const lie=1-sitUp,x=1.33+.855*pivot+.605*stand,z=1.812+.338*pivot;
    place(actor.root,x,z,pivot*Math.PI/2);
    sheets(fx,0,1-ramp(u,.07,.395));
    actor.pose('rest',t,u,false,{lie,sit:1-stand,seat:1.027});
  }
  function flow(f,x,z,top,bottom){
    f.spray.visible=true;f.spray.position.set(x,(top+bottom)/2,z);f.spray.scale.y=top-bottom;
  }
  function fridge(actor,fx,t,u){
    const open=windowed(u,.31,.721);
    fx.fridge.rotation.y=-1.52*open;
    place(actor.root,8.51,7.122,Math.PI);
    actor.pose('serve',t,u,false,{work:windowed(u,.21,.78),hands:[[-.237,1.178,.74],[.207,1.342,.6]]});
  }
  function animate(actor,h,p,t,u,particles){
    const {id,motion:a,dest:[x,z],target}=p,r=actor.root,f=h.effects;
    const work=windowed(u,.23,.77),wave=Math.sin(t*7),cycle=.5-.5*Math.cos(clamp((u-.22)/.56)*Math.PI*4);
    let {dir}=p,pose=a,opt={work},hands=opt.hands=[];
    place(r,x,z,dir);
    if(a==='sleep'||a==='wake'||a==='stretch'){
      if(a==='sleep'){
        const nap=p.nap;
        const progress=nap?1-ramp(u,0,.396)+ramp(u,.626,1):1-ramp(u,0,.864);
        inBed(actor,f,t,progress);return;
      }
      if(p.wasAsleep&&u<.771){inBed(actor,f,t,u/.771);return}
      pose='stretch';opt.work=windowed(p.wasAsleep?(u-.771)/.229:u,.38,.72);
      place(r,x,z,Math.PI/2);
    }
    if(seats[target]&&['write','study','type','read','eat','snack','tv','relax','toilet'].includes(a)){
      const [sx,sz,angle,height]=seats[target],slide=windowed(u,.195,.805);
      const sit=ramp(u,.067,.218)*(1-ramp(u,.782,.933));
      place(r,mix(x,sx,slide),mix(z,sz,slide),angle);
      if(a==='snack'&&u<.214)opt.carry='snack';
      opt.sit=sit;opt.seat=height;opt.work=windowed(u,.283,.717);opt.bite=cycle;
      if(target==='desk'){
        f.keys.visible=a==='type';f.notes.visible=!f.keys.visible;
        f.chat.visible=id==='chat'&&work>.52;
        f.game.visible=id==='games'&&work>.81;f.game.position.x=12.17+.115*Math.cos(t*2.8);
        if(a==='type'||a==='write'){
          hands[0]=[a==='type'?-.175:-.091+.121*wave,1.171+.033*Math.sin(t*15),.568];
          hands[1]=[.196,1.153+.038*Math.cos(t*16),.586];
        }
      }
      if(target==='table'){
        f.meal.visible=false;f.plate.visible=true;
        f.serving.scale.setScalar(1-.992*ramp(u,.293,.795));
        hands[1]=[.277,1.193,.496];
      }
      if(a==='tv'){
        f.screen.visible=sit>.84;f.screen.position.x=.027*Math.sin(t*5);
        hands[0]=[-.21,.778,.327];hands[1]=[.21,.778,.327];
      }
      if(a==='toilet'){f.flush.visible=u>.804;f.flush.scale.setScalar(.78+.18*wave)}
    }
    if(a==='piano'){
      for(let i=0;i<2;i++)hands[i]=[(i?.27:-.27)+.14*Math.sin(t*4+i),1.182+.048*Math.sin(t*12+i*3),.548];
    }
    if(a==='paint'){
      const angle=Math.PI*2*clamp((u-.22)/.55);
      hands[0]=[-.185+.146*Math.sin(angle),1.478+.146*Math.cos(angle),.425];
      f.petals.forEach((v,i)=>v.visible=i<=angle*3/Math.PI&&u>.2);
    }
    if(a==='friends'){
      if(f.friend?.girl===actor.girl){Shapes.clear(f.company);f.friend=null}
      if(!f.friend)f.friend=makeActor(f.company,{girl:!actor.girl,hair:2,outfit:2});
      const slide=windowed(u,.2,.8),sit=windowed(u,.24,.76);
      place(r,mix(x,17.04,slide),mix(z,1.386,slide),.24*slide);
      opt.sit=sit;opt.seat=.823;
      hands[1]=[.476,1.285+.172*wave,.348];
      const other=f.friend;
      f.company.visible=true;f.company.scale.setScalar(windowed(u,.13,.87));
      f.company.position.set(18.13,0,1.386);
      place(other.root,0,0,-.23);
      other.pose('friends',t+.37,u,false,{sit:1,seat:.823,facing:-1,hands:[[-.433,1.319-.147*wave,.316]]});
    }
    if(a==='yoga'){
      f.mat.visible=true;
      place(r,x-.46*work,z,.19);
      opt.work=windowed(u,.29,.715);
    }
    if(a==='feed'||a==='walkDog'){
      f.tail.rotation.z=.65*Math.sin(t*12);
      if(a==='feed'){
        const lower=windowed(u,.42,.53);
        opt.work=lower;
        hands[0]=[-.05,.335,.586];hands[1]=[.24,.583,.374];
        f.food.visible=u>.44&&u<.87;
        f.muzzle.rotation.x=windowed((u-.54)/.45,.31,.8)*(1.08+.088*wave);
      }else{
        const v=2*Math.PI*ramp(u,.09,.91),co=Math.cos(v),si=Math.sin(v);
        // The dog takes the outside lane, curving away from the sports equipment.
        const go=windowed(u,.09,.91),dir=Math.atan2(-.54*si,-1.14*co);
        const dogDir=Math.atan2(-si*(1.52+1.04*co),-2.04*(co-.38*Math.cos(2*v)));
        place(r,x+.54*(co-1),z-1.14*si,turn(Math.PI/2,dir,go));
        place(f.dog,1.52*(co-1)-.52*si*si,-2.04*si*(1-.38*co),turn(-Math.PI/2,dogDir,go));
        f.paws.forEach((vLeg,i)=>vLeg.rotation.x=(i===1||i===2?1:-1)*.52*Math.sin(v*6));
        pose=go>.98?'walk':'idle';opt.stride=v*2.7;opt.work=go;
        hands[0]=[-.449,1.073,.337];
      }
    }
    if(a==='tidy'){
      const spread=ramp(u,.19,.85);
      place(r,x-.23*work,z+.588*work-1.054*spread*work,-Math.PI/2);
      sheets(f,spread);
      hands[0]=[-.21,.993,.716];hands[1]=[.233,.992+.093*wave,.711];
    }
    if(a==='dress'){
      const open=windowed(u,.254,.746);
      f.wardrobe.forEach((v,i)=>v.rotation.y=(i?1:-1)*1.897*open);
      place(r,x+.161*open,z-.098*open,Math.PI);
      hands[0]=[-.254,1.37+.158*wave,.593];hands[1]=[.279,1.566,.589];
    }
    if(a==='brush'||a==='wash'||a==='comb'){
      if(a!=='comb'){
        place(r,x,z-.17*work,Math.PI);
        if(work>.52)flow(f,8.55,.82,1.354,1.108);
        const splash=a==='wash'?cycle:0;
        for(let i=0;i<2;i++)hands[i]=[(i?1:-1)*.151,mix(1.166,1.875,splash),mix(.733,.418,splash)];
      }
    }
    if(a==='shower'){
      const step=windowed(u,.268,.732),high=windowed(u,.113,.887);
      place(r,6.94, mix(z,1.211,step),turn(Math.PI,.123,ramp(u,.12,.333)),.241*high+.056*Math.sin(step*Math.PI));
      opt.swim=high>.042;f.privacy.visible=step>.916;
      if(step<.946){pose='walk';opt.stride=step*9}
    }
    if(a==='cook'){
      if(u<.161)opt.carry='ingredient';
      place(r,x,z-.142*work,Math.PI);
      f.pan.visible=u>.125;f.meal.visible=u>.837;
      hands[0]=[-.079+.117*wave,1.536,.548+.087*Math.cos(t*7)];hands[1]=[.251,1.29,.499];
    }
    if(a==='drink'){
      let lift=windowed(u,.24,.452);
      const tea=id==='tea';
      if(tea&&u<.536){
        pose='tea';opt.work=windowed(u/.536,.207,.755);
        const pot=f.kettle;
        pot.position.set(.096-.051*lift,1.447+.386*lift,.263+.104*lift);
        pot.rotation.z=.84*lift;hands[0]=[-.273,1.408+.47*lift,.688];hands[1]=[.36,1.345,.638];
        if(lift>.9)flow(f,11.177,6.004,1.636,1.398);
      }else{
        const q=tea?(u-.536)/.464:u;
        opt.work=windowed(q,.239,.765);opt.bite=.5-.5*Math.cos(2*Math.PI*q);
        if(target==='kettle')f.mug.visible=opt.work<=.57;
        else if(q<.242)flow(f,13.115,5.68,1.42,1.212);
        r.rotation.y=turn(Math.PI,.21,opt.work);
      }
    }
    if(a==='dishes'){
      place(r,x,z-.122*work,Math.PI);
      f.dirty.visible=work<=.57&&u<.5;
      hands[0]=[-.066+.093*wave,1.338,.651];hands[1]=[.164,1.274,.669];
      if(work>.5)flow(f,13.115,5.68,1.42,1.212);
    }
    if(a==='pack'){
      f.flap.rotation.x=1.837*work;
      const into=ramp(u,.325,.722);
      f.textbook.visible=u>.172&&u<.779;
      f.textbook.position.set(0,1.427-.833*into,-.01+.443*(1-ramp(u,.164,.378)));
      hands[0]=[-.176,1.341-.432*into,.443+.33*into];hands[1]=[.194,1.347-.409*into,.455+.313*into];
      f.packed.visible=u>.768;
    }
    if(a==='phone'){
      f.phone.visible=work<=.57;r.rotation.y=turn(dir,.238,work);
    }
    if(a==='ball')f.ball.visible=work<=.57;
    if(a==='ball'||a==='jump'){r.rotation.y=.24;opt.bounce=Math.abs(Math.sin(t*5.7))}
    if(a==='cycle'){
      const ride=windowed(u,.147,.853),theta=ramp(u,.149,.851)*Math.PI*2;
      const bx=17.87+1.173*Math.sin(theta),bz=7.454+1.166*Math.cos(theta);
      place(h.all.bike.g,bx,bz,theta);
      const pedal=-theta*5;
      for(const wheel of f.wheels)wheel.rotation.z=-theta*2.52;
      f.pedals.rotation.z=pedal;
      place(r,mix(x,bx-.26*Math.cos(theta),ride),mix(z,bz+.26*Math.sin(theta),ride),theta+Math.PI/2,.116*Math.sin(ride*Math.PI));
      opt.work=ride;opt.pedal=pedal;
    }
    if(a==='walk'){
      const v=2*Math.PI*u;
      place(r,17.64-.718*Math.sin(v)-.441*(1-Math.cos(v)),2.08+2.344*(1-Math.cos(v)),Math.atan2(-.718*Math.cos(v)-.441*Math.sin(v),2.344*Math.sin(v)));
      opt.stride=u*38;
    }
    if(a==='shower'||a==='cook'||a==='dress'){
      const shower=a==='shower',steam=a==='cook';
      particles.forEach((v,i)=>{
        const k=(i/24+t*(steam?.651:1.43))%1,size=.39+Math.sin(k*Math.PI);
        v.visible=shower?u>.279&&u<.72:steam?work>.53&&i<11:Math.abs(u-.5)<.122;
        if(shower){
          const angle=i*2.4,radius=.122+k*.391;
          v.position.set(6.91+Math.sin(angle)*radius,2.947-k*2.668,1.042+.303*k+Math.cos(angle)*radius);
          v.scale.set(.014*size,.094*size,.013*size);
          v.rotation.set(-.101-Math.cos(angle)*.141,0,Math.sin(angle)*.135);return;
        }
        v.scale.set(.038*size,.044*size,.038*size);
        v.position.set((steam?10.09:r.position.x)+Math.sin(i*9.7+t)* (steam?.197:.584),steam?1.376+k:k*2.57,(steam?6.019:r.position.z)+Math.cos(i*2.39+t)*.207);
      });
    }
    actor.pose(pose,t,u,false,opt);
    if(a==='walkDog'){
      const lead=f.lead,yard=lead.parent;
      lead.visible=u>.05&&u<.95;
      const start=yard.worldToLocal(actor.grip.getWorldPosition(new T.Vector3()));
      const end=yard.worldToLocal(f.dog.localToWorld(new T.Vector3(0,.69,.204)));
      lead.position.lerpVectors(start,end,.5);lead.scale.y=start.distanceTo(end);
      lead.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());
    }
  }
  return {destination,restObjects,inBed,animate,fridge,place,ramp,turn};
})();
