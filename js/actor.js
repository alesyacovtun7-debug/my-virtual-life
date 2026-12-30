'use strict';
function makeActor(parent,profile){
  const {group:G,box:B,oval:O,cyl:C,line:L,hoop:H,star,bake,shadow}=Shapes;
  const root=G(parent),hips=G(root,0,.98),torso=G(hips),head=G(torso,0,.969);
  const girl=profile.girl,hair=hairColors[profile.hair],skin=girl?'#f0aa7c':'#f3b582',ink='#302333',cream='#fff9e9';
  const face=CharacterArt.headModel(head,girl,hair,skin),tail=face.tail;
  const arms=[],legs=[];
  for(const s of [-1,1]){
    const joint=G(torso,s*.264,.504,0),elbow=G(joint,0,-.353,0),hand=G(elbow,0,-.336,0);
    const leg=G(hips,s*.12,.008),knee=G(leg,0,-.464),ankle=G(knee,0,-.45);
    arms.push({joint,elbow,hand});legs.push({leg,knee,ankle});
  }
  const dressed=CharacterArt.clothing(torso,arms,legs,profile,false);
  const backpack=CharacterArt.backpack(torso,girl);
  let bathing;

  const props={};
  function prop(name,parent){return props[name]=G(parent)}
  let p=prop('brush',arms[0].hand);
  B(p,'#1c9ee1',.032,0,-.044,.321,.042,.053);B(p,cream,.165,0,-.081,.093,.077,.064);
  p=prop('paint',arms[0].hand);
  L(p,'#ffb61a',[0,-.071,-.125],[0,.03,.146],.017);
  O(p,'#f05742',0,.038,.171,.035,.035,.056);
  p=prop('treat',arms[0].hand);O(p,'#ce7636',0,0,.068,.084,.067,.078);
  p=prop('comb',arms[0].hand);B(p,'#ff7956',0,.067,0,.072,.325,.043);
  for(let i=0;i<6;i++)B(p,cream,.064,.186-i*.038,0,.095,.019,.042);
  p=prop('cup',arms[0].hand);C(p,'#1cb8c0',.089,.016,0,.124,.267,.099);
  H(p,'#1cb8c0',-.035,.013,0,.071,.019);C(p,'#613a2a',.089,.152,0,.106,.007);
  p=prop('snack',arms[0].hand);O(p,'#ff4536',.054,.015,0,.126);L(p,'#477739',[.054,.12,0],[.088,.19,0],.014);
  p=prop('fork',arms[0].hand);L(p,'#bcdde1',[0,-.038,.052],[.133,.059,-.106],.021);
  O(p,'#d7e3ef',.155,.076,-.131,.064,.026,.067);O(p,'#ffac29',.157,.112,-.128,.048);
  p=prop('spoon',arms[0].hand);L(p,'#ae5427',[0,.115,-.049],[.048,-.229,.136],.026);
  O(p,'#dd8b43',.054,-.252,.146,.069,.083,.045);
  p=prop('sponge',arms[0].hand);B(p,'#ffc429',.03,-.034,.058,.168,.085,.136,.021);
  p=prop('phone',arms[0].hand);B(p,ink,.035,.086,0,.174,.339,.062,.026);B(p,'#4ba7f6',.035,.092,-.033,.143,.256,.013);
  p=prop('book',torso);p.position.set(0,.355,.401);p.rotation.x=.427;
  for(let s of [-1,1]){
    B(p,'#ff6155',s*.168,-.042,0,.349,.066,.452);
    B(p,cream,s*.165,.014,0,.323,.078,.423);
    for(let i=0;i<4;i++)B(p,'#827c87',s*.17,.054,-.128+i*.062,.204,.004,.015);
  }
  p=prop('pen',arms[0].hand);L(p,'#eeab14',[-.043,.171,-.062],[.063,-.134,.048],.021);
  p=prop('plate',arms[1].hand);C(p,cream,-.129,0,0,.214,.037).rotation.x=.34;
  p=prop('ball',root);O(p,'#ff7839',0,0,0,.234);H(p,ink,0,0,0,.235,.011);
  p=prop('ingredient',arms[0].hand);
  O(p,cream,0,.052,.04,.086,.117,.086);
  for(let g of Object.values(props)){bake(g);g.visible=false}
  const ground=shadow(root,0,0,1.31,1.04,.07);
  const down=new T.Vector3(0,-1,0),V=T.Vector3;
  const mix=T.MathUtils.lerp,limit=v=>Math.max(-1,Math.min(1,v));
  // Solve the elbow in the plane of the shoulder, grip and an outward pole.
  // The target is expressed relative to the feet, independent of torso lean.
  function reach(i,target,weight){
    const {joint,elbow,hand}=arms[i],s=i?1:-1;
    const axis=new V(...target).sub(hips.position).applyQuaternion(hips.quaternion.clone().invert())
      .applyQuaternion(torso.quaternion.clone().invert()).sub(joint.position);
    const d=T.MathUtils.clamp(axis.length(),.04,.688),l=.353,m=.336;
    axis.normalize();
    const pole=new V(s*.54,-1,-.28);
    pole.addScaledVector(axis,-pole.dot(axis)).normalize();
    const projection=(l*l+d*d-m*m)/(2*d);
    const upper=axis.clone().multiplyScalar(projection).addScaledVector(pole,Math.sqrt(Math.max(0,l*l-projection*projection)));
    const lower=axis.multiplyScalar(d).sub(upper);
    const q=new T.Quaternion().setFromUnitVectors(down,upper.normalize());
    joint.quaternion.slerp(q,weight);
    elbow.quaternion.slerp(q.invert().multiply(new T.Quaternion().setFromUnitVectors(down,lower.normalize())),weight);
    hand.quaternion.copy(hips.quaternion).multiply(torso.quaternion).multiply(joint.quaternion).multiply(elbow.quaternion).invert();
  }
  function foot(i,z,y,weight){
    const {leg,knee,ankle}=legs[i],h=hips.position.y+.008-y;
    const d=Math.min(.914,Math.hypot(z,h)),l=.464,m=.45;
    const thigh=-Math.atan2(z,h)-Math.acos(limit((l*l+d*d-m*m)/(2*l*d)));
    const calf=Math.acos(limit((d*d-l*l-m*m)/(2*l*m)));
    leg.rotation.x=mix(leg.rotation.x,thigh,weight);
    knee.rotation.x=mix(knee.rotation.x,calf,weight);
    ankle.rotation.x=-leg.rotation.x-knee.rotation.x;
  }
  function pose(a,t,u=0,sad=false,opt={}){
    const {sit=0,seat=.803,lie=0,work=1,travel=false,stride=t*6,pedal=0,swim=false}=opt;
    if(swim&&!bathing)bathing=CharacterArt.clothing(torso,arms,legs,profile,true);
    dressed(!swim);bathing?.(swim);backpack.visible=travel||a==='preview';
    const wave=Math.sin(t*7),move=a==='walk',jump=a==='jump',cycle=a==='cycle',sleeping=lie>.84;
    const swing=Math.sin(stride),lift=jump?Math.max(0,wave)*work:0;
    hips.position.y=mix(mix(.976,seat,sit),1.143,lie)+lift*.279;
    hips.rotation.set(-lie*1.564,0,0);
    torso.rotation.set(sad?.17:.018*Math.sin(t*3),0,0);
    head.rotation.set(sad?.267:-.067,Math.sin(t*1.63)*.113,Math.sin(t*2)*.027);
    tail.rotation.x=move?.14+wave*.18:.07*Math.sin(t*3);
    ground.visible=lie<.1&&sit<.1&&!cycle;
    head.position.z=.131*lie;
    if(lie){head.rotation.x=.437*lie;head.rotation.y=.225*lie;torso.rotation.x=0}
    if(a==='relax')torso.rotation.x=-.19*work;
    if(cycle){hips.position.y=mix(.976,1.392,work);torso.rotation.x=.413*work;head.rotation.x=-.23*work}
    if(['read','phone','study','eat','write','pack','dishes','cook','tea','wash','tidy'].includes(a))head.rotation.x=(.247+wave*.029)*work;
    if(['tidy','dishes','pack','cook','wash','write','type','tea','dress','serve'].includes(a))torso.rotation.x=(a==='tidy'?.82:a==='pack'?.57:.258+.036*wave)*work;
    if(a==='feed'){
      hips.position.y-=.45*work;torso.rotation.x=.71*work;head.rotation.x=.06*work;
    }
    if(a==='piano')head.rotation.x=.247*work;
    if(a==='yoga'){
      torso.rotation.z=.19*work;head.rotation.z=-.12*work;
    }
    if(a==='friends')head.rotation.y=(opt.facing||1)*(.46+.09*wave);
    if(a==='shower')head.rotation.x=-.212;
    if(a==='preview'){torso.rotation.y=.094;head.rotation.set(.01,.213,.042);hips.rotation.z=-.032}
    face.expression(sleeping||t%3.65<.105?'sleep':sad?'sad':'happy');
    for(let i=0;i<2;i++){
      const s=i?1:-1,{joint,elbow,hand}=arms[i],{leg,knee,ankle}=legs[i];
      let ax=-.05+s*.041*wave,az=s*.163,ex=-.19,lx=0,kx=0;
      if(a==='preview'){ax=i?-.282:-.162;az=i?-.093:-.14;ex=i?-2.543:-.29;lx=s*.051}
      if(move){
        ax=-s*swing*.478;ex=-.36;
        hips.position.y=.974-.055*swing*swing;
      }
      if(sit){ax-=.851*sit*(1-lie);ex-=.31*sit*(1-lie)}
      if(lie){ax*=1-lie;ex*=1-lie;az=.065}
      if(a==='relax'){ax=-2.56*work;az=s*1.032*work;ex=-1.49*work}
      if(a==='stretch'||jump){az=s*(.17+(jump?1.361+wave*1.22:2.37+.314*wave)*work);ax=-.25;ex=-.427}
      if(a==='yoga'){az=s*(.17+2.41*work);ex=-.14;ax=-.06}
      joint.rotation.set(ax,0,az,'ZXY');elbow.rotation.set(ex,0,0);hand.quaternion.identity();
      leg.rotation.set(lx,0,jump?s*lift*.23:0);knee.rotation.x=kx;ankle.rotation.x=0;
      if(a==='feed')foot(i,0,.075,1);
      else if(a==='yoga'&&!i){foot(i,.14,.074+.486*work,work);leg.rotation.z=-.39*work}
      else if(move)foot(i,-s*swing*.322,.071+.151*Math.max(0,-s*Math.cos(stride)),1);
      else if(cycle)foot(i,.195+s*.127*Math.sin(pedal),.647-s*.127*Math.cos(pedal),work);
      else if(sit)foot(i,.416,.083,sit*(1-lie));
      if(lie>.35)ankle.rotation.x=.963*lie;
    }
    const hands=opt.hands||[],bite=opt.bite??(.5+.5*Math.sin(t*4.9));
    if(opt.carry)hands[0]=[-.249,1.214,.453];
    if(a==='shower')for(let i=0;i<2;i++)hands[i]=[(i?1:-1)*.321,1.937+.116*Math.sin(t*8+i),.239];
    if(a==='brush')hands[0]=[-.161+.068*Math.sin(t*18),1.791,.412];
    if(a==='comb')hands[0]=[-.363,1.952+.134*wave,.235-.081*wave];
    if(a==='phone')hands[0]=[-.107,1.422+.032*wave,.446];
    if(a==='drink')hands[0]=[-.125,mix(1.305,1.733,bite),mix(.541,.411,bite)];
    if(a==='snack')hands[0]=[-.102,mix(1.32,1.845,bite),mix(.538,.415,bite)];
    if(a==='eat')hands[0]=[-.168,mix(1.287,seat+.701,bite),mix(.679,.549,bite)];
    if(a==='ball')hands[0]=[-.39,1.014+.339*opt.bounce,.384];
    if(a==='read'||a==='study')for(let i=0;i<2;i++)hands[i]=[i?.286:-.286,seat+.347,.397];
    if(a==='cycle')for(let i=0;i<2;i++)hands[i]=[i?.276:-.276,1.46,.695];
    for(let i=0;i<2;i++)if(hands[i])reach(i,hands[i],work);
    for(const prop of Object.values(props))prop.visible=false;
    const held={paint:'paint',brush:'brush',comb:'comb',drink:'cup',snack:'snack',eat:'fork',cook:'spoon',phone:'phone',read:'book',study:'book',write:'pen',ball:'ball'}[a];
    if(held&&work>.57)props[held].visible=true;
    props.treat.visible=a==='feed'&&u>.15&&u<.44;
    if(opt.carry)props[opt.carry].visible=true;
    props.cup.rotation.x=-.669*bite;
    props.fork.rotation.x=-1.786*(1-bite);
    props.snack.scale.setScalar(1-.42*u);
    if(a==='dishes')props.plate.visible=props.sponge.visible=work>.57;
    if(a==='ball')props.ball.position.set(-.39,.257+.866*opt.bounce,.384);
  }
  pose('idle',1);
  return {root,pose,girl,grip:arms[0].hand};
}
