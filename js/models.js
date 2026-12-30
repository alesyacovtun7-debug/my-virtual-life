'use strict';
const T=THREE;
const Shapes=(()=>{
  const geometries=new Map(),paints=new Map();
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();g.position.set(x,y,z);parent?.add(g);return g;
  }
  function material(color){
    if(color?.isMaterial)return color;
    if(!paints.has(color))paints.set(color,new T.MeshLambertMaterial({color}));
    return paints.get(color);
  }
  function mesh(p,key,create,color,x,y,z){
    if(!geometries.has(key))geometries.set(key,create());
    const m=new T.Mesh(geometries.get(key),material(color));m.position.set(x,y,z);p.add(m);
    m.castShadow=m.receiveShadow=!m.material.transparent;return m;
  }
  function box(p,c,x,y,z,w,h,d,r=0){
    r=Math.min(w/2,h/2,d/2,r);
    if(!r){
      let m=mesh(p,'box',()=>new T.BoxGeometry(),c,x,y,z);m.scale.set(w,h,d);return m;
    }
    return mesh(p,[w,h,d,r].join(),()=>{
      let g=new T.BoxGeometry(w,h,d,4,4,4),pos=g.attributes.position,n=g.attributes.normal;
      let v=new T.Vector3(),a=new T.Vector3(),edge=new T.Vector3(w/2-r,h/2-r,d/2-r);
      for(let i=0;i<pos.count;i++){
        v.fromBufferAttribute(pos,i);
        for(let k of ['x','y','z']) if(Math.abs(v[k])>0.00001)
          v[k]=Math.sign(v[k])*(edge[k]+(Math.abs(v[k])>(edge[k]+r)*.9?r:0));
        a.copy(v).clamp(edge.clone().negate(),edge);v.sub(a).normalize();
        n.setXYZ(i,v.x,v.y,v.z);a.addScaledVector(v,r);pos.setXYZ(i,a.x,a.y,a.z);
      }return g;
    },c,x,y,z);
  }
  function oval(p,c,x,y,z,w,h=w,d=w){
    let m=mesh(p,'ball',()=>new T.SphereGeometry(1,16,12),c,x,y,z);m.scale.set(w,h,d);return m;
  }
  function cyl(p,c,x,y,z,r,h,b=r,count=20){
    let m=mesh(p,'c'+b/r+','+count,()=>new T.CylinderGeometry(1,b/r,1,count),c,x,y,z);
    m.scale.set(r,h,r);return m;
  }
  function line(p,c,from,to,r){
    let a=new T.Vector3(...from),b=new T.Vector3(...to),v=b.sub(a),mid=a.addScaledVector(v,.5);
    let m=cyl(p,c,mid.x,mid.y,mid.z,r,v.length(),r,10);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m;
  }
  function hoop(p,c,x,y,z,r,t){
    const m=mesh(p,'ring'+t/r,()=>new T.TorusGeometry(1,t/r,8,28),c,x,y,z);
    m.scale.setScalar(r);return m;
  }
  function star(p,c,x,y,z,r){
    const m=mesh(p,'star',()=>{
      let s=new T.Shape();
      for(let i=0;i<10;i++){
        let a=i*Math.PI/5,l=i%2?.54:1;s[i?'lineTo':'moveTo'](Math.sin(a)*l,Math.cos(a)*l)
      }s.closePath();return new T.ExtrudeGeometry(s,{depth:.12,bevelSegments:2,bevelSize:.06,bevelThickness:.05});
    },c,x,y,z);m.scale.setScalar(r);return m;
  }
  // Combine opaque details once per interactive object. Keep articulated parts separate.
  const combined=new T.MeshLambertMaterial({vertexColors:true});
  function bake(root){
    root.updateWorldMatrix(true,true);
    const inv=root.matrixWorld.clone().invert(), parts=[];
    root.traverse(m=>{if(m.isMesh&&!m.material.transparent&&!m.material.vertexColors&&!m.userData.keep)parts.push(m)});
    if(!parts.length)return;
    const pos=[],norm=[],col=[],idx=[],v=new T.Vector3();
    for(const m of parts){
      const offset=pos.length/3,mat=inv.clone().multiply(m.matrixWorld),nmat=new T.Matrix3().getNormalMatrix(mat);
      const {position,normal}=m.geometry.attributes,c=m.material.color;
      for(let i=0;i<position.count;i++){
        v.fromBufferAttribute(position,i).applyMatrix4(mat);pos.push(v.x,v.y,v.z);
        v.fromBufferAttribute(normal,i).applyMatrix3(nmat).normalize();norm.push(v.x,v.y,v.z);col.push(c.r,c.g,c.b);
      }
      const index=m.geometry.index;
      for(let i=0;i<(index?.count||position.count);i++)idx.push(offset+(index?index.getX(i):i));
      m.removeFromParent();
    }
    const geo=new T.BufferGeometry();
    for(let [k,ar] of [['position',pos],['normal',norm],['color',col]])geo.setAttribute(k,new T.Float32BufferAttribute(ar,3));
    geo.setIndex(idx);let m=new T.Mesh(geo,combined);m.castShadow=m.receiveShadow=true;m.userData.baked=true;root.add(m);return m;
  }
  function clear(root){root.traverse(m=>{if(m.userData.baked)m.geometry.dispose()});root.clear()}
  function glow(color,opacity){return new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide})}
  const disc=document.createElement('canvas');disc.width=disc.height=128;
  const ctx=disc.getContext('2d'),grad=ctx.createRadialGradient(64,64,5,64,64,64);
  grad.addColorStop(0,'rgba(49,25,33,0.42)');grad.addColorStop(.6,'rgba(49,25,33,0.21)');grad.addColorStop(1,'rgba(49,25,33,0)');
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
  const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(disc),transparent:true,depthWrite:false});
  function shadow(p,x,z,w,d,y=.019){
    const m=mesh(p,'shade',()=>new T.PlaneGeometry(),shade,x,y,z);m.scale.set(w,d,1);m.rotation.x=-Math.PI/2;return m;
  }
  return {group,box,oval,cyl,line,hoop,star,bake,clear,glow,shadow};
})();

function createHouse(world){
  const {group:G,box:B,oval:O,cyl:C,line:L,hoop:H,star,bake,glow,shadow}=Shapes;
  const trim='#fff5da',wood='#bb6940',oak='#e79853',teal='#158f99',dark='#293655',navy='#31458d',red='#f55442',yellow='#ffbd30',white='#fffcf3',steel='#a4c3ce',ink='#453046',green='#4aa443';
  const base=G(world),all={},blocks=[],effects={},shell=buildShell(world,block),wall=shell.byRoom[0];
  const palette=[red,yellow,teal,navy,'#a57cd9','#f17da4',white];
  let seed=21766;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  function block(x,z,w,d){blocks.push([x-w/2,z-d/2,x+w/2,z+d/2])}
  function obj(id,x,z,w,d,ax,az,height,rot=0){
    let g=G(world,x,0,z);g.rotation.y=rot;
    const center=new T.Vector3(x,height,z);
    all[id]={id,g,center,spot:[ax,az],w,d};g.userData.item=id;
    if(w){block(x,z,w,d);shadow(g,0,0,w*1.7,d*1.65)}
    return g;
  }
  function plant(p,x,y,z,s=1){
    const g=G(p,x,y,z);g.scale.setScalar(s);
    C(g,'#de6540',0,.19,0,.26,.38,.18);C(g,trim,0,.35,0,.28,.09);C(g,ink,0,.4,0,.21,.03);
    for(let i=0;i<7;i++){
      let a=i*2.39,b=G(g);b.rotation.y=a;
      O(b,i%2?green:'#75c439',0,.63+rand()*.16,.16,.12,.36,.065).rotation.x=.45+rand()*.6;
    }
  }
  function legs(g,w,d,h){
    for(let x of [-1,1])for(let z of [-1,1])B(g,wood,x*(w/2-.1),h/2,z*(d/2-.1),.115,h,.115);
  }
  function picture(x,y,w,h,kind,wall=shell.byRoom[0]){
    B(wall,wood,x,y,.095,w+.15,h+.15,.09);B(wall,trim,x,y,.15,w+.06,h+.06,.05);
    B(wall,kind?teal:'#9381cd',x,y,.18,w,h,.018);
    O(wall,yellow,x-w*.19,y+h*.17,.2,h*.2,h*.2,.018);
    O(wall,kind?'#81c34c':red,x+w*.16,y-h*.26,.222,w*.32,h*.23,.02);
    O(wall,kind?'#35946c':'#f59340',x-w*.12,y-h*.35,.242,w*.33,h*.14,.021);
  }
  function mat(x,z,w,d,c,b){
    B(base,c,x,.014,z,w,.03,d,.015);B(base,b,x,.032,z,w-.19,.01,d-.19);
    B(base,c,x,.041,z,w-.28,.01,d-.28);
    for(let i=-3;i<=3;i++)B(base,b,x+i*w*.106,.05,z,.22,.006,.22).rotation.y=.785;
  }
  function taps(g,y){
    L(g,steel,[0,y,-.28],[0,y+.34,-.28],.05);L(g,steel,[0,y+.34,-.28],[0,y+.34,.04],.045);
    C(g,steel,0,y+.3,.04,.05,.09);
    for(let s of [-1,1])C(g,s===1?red:navy,s*.21,y+.06,-.27,.064,.1);
  }
  function booksAt(g,x,y,z,n){
    for(let i=0;i<n;i++){
      const h=.29+rand()*.18;
      B(g,palette[i%7],x+i*.121,y+h/2,z,.113,h,.26,.01);
      B(g,trim,x+i*.121,y+.09,z+.131,.095,.028,.012);
    }
  }
  // Long wooden floorboards, bathroom tiles and a grassy garden.
  B(base,'#88be53',10,-.27,5,100,.32,100);
  B(base,'#ac7653',7.65,-.13,5,15.46,.24,10.15);
  for(let row=0;row<23;row++){
    const d=10/23;
    for(let x=0;x<15.29;){
      const w=Math.min(15.3-x,2+rand()*1.8);
      B(base,['#efb877','#e7a969','#f7be80','#f3b475'][Math.floor(rand()*4)],x+w/2,-.03,(row+.5)*d,w-.012,.06,d-.015);x+=w;
    }
  }
  for(const [x,z,w,d,n,m] of [1,4].map(i=>{const [x,z,r,b]=Plan.rooms[i];return [x,z,r-x,b-z,i===1?7:11,7]})){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)B(base,(i+j)%2?(x<7?'#8edbd7':'#f3d9b8'):'#fff6e3',x+(i+.5)*w/n,.004,z+(j+.5)*d/m,w/n-.018,.016,d/m-.018);
  }
  const [gx,gz,gr,gb,gc]=Plan.rooms[5];
  B(base,gc,(gx+gr)/2,-.06,(gz+gb)/2,gr-gx,.12,gb-gz);
  B(base,'#efca95',-2.2,-.036,7.23,4.4,.067,2.1);
  B(base,wood,.39,.02,7.23,.69,.038,1.63,.016);
  B(base,'#f3a347',.39,.047,7.23,.54,.025,1.46);
  // One neighbourhood in world coordinates, visible through the glazed openings.
  for(let i=0;i<8;i++){
    const x=i*4.05-5,h=2.8+i%3*.63;
    const south=G(base,x,0,19);south.rotation.y=Math.PI;
    B(south,['#e7ae65','#94a7d7','#84bf99'][i%3],0,h*.5,0,3.86,h,3.711);
    B(south,'#ad5b42',0,h,0,4,.219,3.88);
    for(let n=0;n<3;n++)for(const y of [.82,h-.826]){
      B(south,trim,(n-1)*1.12,y,1.876,.709,.902,.074);
      B(south,'#83cef1',(n-1)*1.12,y,1.926,.593,.794,.038);
    }
    B(base,['#ec9c78','#eabc7b','#84bbba','#9aadd6'][i%4],x,h/2,-8,3.8,h,3.5);
    B(base,i%2?navy:'#b96154',x,h,-8,4,.36,3.8,.12);
    for(let j=0;j<3;j++)for(let y of [1,h-.74]){
      B(base,trim,x+(j-1)*1.13,y,-6.22,.81,.94,.085);
      B(base,'#71b9d1',x+(j-1)*1.13,y,-6.17,.65,.78,.024);
    }
  }
  for(let i=0;i<650;i++){
    let x=rand()*32-6,z=rand()*19-4;
    if(x>-.15&&x<15.4&&z>-.15&&z<10.15)continue;
    const y=x>15.4&&x<20.1&&z>0&&z<10?.01:-.097;
    B(base,i%2?'#aeda67':'#75b248',x,y,z,.04+rand()*.12,.008,.066).rotation.y=rand()*3;
    if(i%13===1){O(base,i%3?white:yellow,x,y+.05,z,.084,.055,.084)}
  }
  // A low gravel circuit lies entirely within the fenced part of the lawn.
  for(let i=0;i<52;i++){
    const a=2*Math.PI*i/52;
    const stone=B(base,i%3?'#d8ca94':'#e6d9ac',17.87+1.173*Math.sin(a),.011,7.454+1.166*Math.cos(a),.132,.032,.577,.014);
    stone.rotation.y=a;
  }
  for(const z of [1.73,2.1,2.56,4.92,5.25,5.61,8.981,9.42]){
    O(base,green,19.873,.164,z,.198,.232,.264);
    for(let i=0;i<3;i++)O(base,i%2?white:yellow,19.854+.111*Math.sin(i*2),.36,z+.13*Math.cos(i*2),.067);
  }
  for(let i=0;i<7;i++)C(base,i%2?'#eedba7':'#faeacc',15.65+i*.47,.027,7.5-i*.255,.29,.035,.28,8);
  for(let i=0;i<27;i++){
    const x=i<18?20.15:20.15-(i-17)*.57,z=i<18?10-i*.58:-.03;
    B(base,white,x,.42,z,.17,1.03,.17,.025);C(base,trim,x,.985,z,.01,.16,.126,4).rotation.y=.78;
  }
  for(let y of [.28,.75]){
    B(base,trim,20.18,y,5,.1,.14,10);B(base,trim,17.73,y,0,5,.14,.1);
  }
  const trees=effects.trees=[];
  for(let [x,z,s] of [[-3.14,2,1.196],[19.9,.05,1.1],[21,8.5,1.16],[-2,11,1],[9,-4,1.4],[.18,-3,1.21],[15,-4,1.4],[24,3,1.35]]){
    const tree=G(world);trees.push({tree,x,z});
    C(tree,wood,x,1.2,z,.16,2.8,.29,9);shadow(tree,x,z,3.8,3,-.08);
    for(let i=0;i<6;i++)O(tree,['#409b43','#68ba42','#83ca40'][Math.floor(i/2)],x+Math.sin(4*i)*.68,2.2+i*.33,z+Math.cos(4*i)*.58,s,s,s);
  }
  for(let i=0;i<35;i++){
    let x=i<10?-.57:(i-10)*.88-1,z=i<10?i*1.05:-1.1;
    if(x<0&&z>5.55&&z<8.93)continue;
    O(base,i%2?'#599d39':'#77b937',x,.26,z,.75,.66,.72);
    for(let k=0;k<4;k++)O(base,i%2?'#ffc03e':'#ff8296',x-.39+rand()*.78,.7+rand()*.25,z+rand()*.37,.1);
  }
  picture(1.37,2.18,1.23,.84,false);
  picture(9.71,2.33,.81,.97,true,shell.byRoom[1]);
  picture(14.246,2.13,1.21,.88,true,shell.byRoom[2]);
  mat(3.1,3.63,3.42,1.56,'#de6455','#ffdb93');mat(4.44,7.42,4.2,3.4,'#458ebe','#ace9ed');
  mat(12.9,3.11,2.95,1.56,'#6b73c4','#d6dafa');
  plant(base,.57,0,4.16,1.24);plant(base,7.08,0,9.43,1.24);
  for(let [x,z] of [[.57,4.16],[7.08,9.43]])block(x,z,.58,.58);

  let g=obj('bed',1.33,1.75,1.96,3.14,2.79,2.15,.65);
  B(g,wood,0,.33,0,1.96,.43,3.12,.1);B(g,oak,0,.8,-1.47,2,.98,.15,.07);
  B(g,white,0,.6,0,1.94,.39,3.02,.16);
  effects.pillow=G(g,0,.871,-.88);
  B(effects.pillow,trim,0,0,0,1.52,.291,.77,.13);bake(effects.pillow);
  effects.duvet=G(g,0,.84,.48);
  const duvet=effects.duvet;
  B(duvet,'#268da7',0,0,0,2.02,.26,2.17,.121);
  for(let s of [-1,1])B(duvet,'#268da7',s*.968,-.114,0,.094,.341,2.08,.044);
  for(let i=-2;i<=2;i++)B(duvet,'#59ccce',i*.36,.13,0,.056,.015,2);
  B(duvet,'#b2f3e8',0,.093,-.873,2.03,.114,.346,.054);
  // Gentle loft across the centre of the quilt, with a tucked foot end.
  const quilt=bake(duvet).geometry,verts=quilt.attributes.position;
  for(let i=0;i<verts.count;i++){
    const x=verts.getX(i),z=verts.getZ(i);
    verts.setY(i,verts.getY(i)+.079*(1-x*x)-.109*x*x-.054*Math.max(0,z));
  }
  quilt.computeVertexNormals();
  g=obj('alarm',2.97,.85,.98,.88,3.07,1.77,1.22);
  B(g,oak,0,.42,0,.93,.84,.83,.08);B(g,trim,0,.57,.415,.78,.31,.06);
  O(g,wood,0,.57,.47,.057);C(g,red,0,1.22,0,.32,.24).rotation.x=1.57;
  C(g,white,0,1.22,.13,.265,.025).rotation.x=1.57;
  L(g,ink,[0,1.22,.15],[0,1.4,.15],.024);L(g,ink,[0,1.22,.15],[.14,1.16,.15],.024);
  for(let s of [-1,1]){O(g,red,s*.22,1.51,0,.135,.1,.12);L(g,ink,[s*.11,1,0],[s*.23,.84,0],.042)}
  g=obj('closet',5.04,.81,1.32,1.23,4.801,2.21,1.56);
  B(g,wood,0,1.24,-.53,1.39,2.48,.135);
  for(const s of [-1,1]){
    B(g,wood,s*.651,1.24,0,.088,2.48,1.18);
    B(g,oak,0,1.338+s*1.153,0,1.49,.136,1.25,.04);
  }
  L(g,steel,[-.6,2.21,0],[.6,2.21,0],.033);
  effects.wardrobe=[];
  for(let i=0;i<3;i++){
    const x=i*.359-.36;
    H(g,steel,x,2.113,.03,.09,.015);
    B(g,[red,navy,teal][i],x,1.5,.062,.293,1.106,.611,.085);
    B(g,trim,x,1.103,.369,.27,.053,.019);
  }
  for(const s of [-1,1]){
    const panel=G(g,s*.635,1.333,.617);effects.wardrobe.push(panel);
    B(panel,oak,-s*.311,0,0,.633,2.182,.1,.041);
    B(panel,'#f7bd78',-s*.31,.284,.059,.479,1.168,.021);
    O(panel,yellow,-s*.529,-.12,.127,.064);bake(panel);
  }
  g=obj('glass',5.48,3.05,.48,1.13,4.67,3.05,1.31,-1.21);
  B(g,wood,0,1.15,0,1.06,2.14,.13,.065);B(g,'#a8defa',0,1.22,.08,.91,1.83,.04);
  O(g,glow(white,.26),.146,1.47,.112,.289,.51,.008);B(g,wood,0,.08,0,1.21,.16,.44);

  g=obj('bath',6.9,1.22,1.53,1.98,6.94,2.82,1.26);
  B(g,white,0,.116,0,1.58,.22,1.99,.105);
  B(g,teal,0,.226,0,1.35,.03,1.8);
  B(g,glow(white,0),0,1.306,.067,1.37,2.095,.035);
  for(let s of [-1,1]){
    B(g,glow('#a7edff',.31),s*.74,1.41,0,.035,2.4,1.94);
    L(g,steel,[s*.74,.1,.95],[s*.74,2.59,.95],.047);
    L(g,white,[s*.74,2.59,.95],[s*.74,2.59,-.98],.049);
  }
  L(g,steel,[0,.2,-.9],[0,3.173,-.9],.049);L(g,steel,[0,3.173,-.9],[0,3.173,-.2],.049);
  C(g,steel,0,3.091,-.2,.095,.17,.27);
  g=obj('sink',8.55,.78,1.42,1.12,8.57,1.91,.92);
  B(g,teal,0,.46,0,1.37,.91,1.11,.048);B(g,white,0,.98,0,1.47,.23,1.21,.11);
  O(g,'#84cbda',0,1.096,.08,.49,.032,.37);taps(g,1.09);
  g=obj('brush',9.13,.97,0,0,8.86,1.87,1.51);
  C(g,yellow,0,1.25,0,.136,.3,.108);
  B(g,glow(white,0),0,1.546,0,.267,.518,.151);
  for(let s of [-1,1]){
    B(g,s===1?navy:red,s*.075,1.55,0,.055,.59,.064).rotation.z=-s*.18;
    B(g,white,s*.117,1.79,.043,.083,.15,.087);
  }
  g=obj('mirror',8.53,.145,0,0,8.56,1.88,2.08);
  O(g,white,0,2.12,0,.648,.65,.085);O(g,'#7ebcd9',0,2.12,.052,.569,.58,.062);
  H(g,steel,0,2.12,.104,.567,.028);
  O(g,glow('#dbffff',.43),-.201,2.38,.123,.241,.179,.01);
  O(g,glow('#ebfbff',.33),.176,1.983,.123,.31,.215,.01);
  O(g,white,-.36,2.358,.139,.043,.043,.012);
  g=obj('wc',9.85,2.63,.88,1.42,9.79,3.97,.77);
  B(g,white,0,.82,-.5,.87,1.21,.42,.13);B(g,steel,0,1.43,-.5,.22,.03,.15);
  C(g,white,0,.33,.13,.35,.64,.27);O(g,white,0,.58,.15,.46,.25,.58);
  O(g,teal,0,.782,.15,.336,.068,.445);O(g,'#c7efff',0,.811,.15,.273,.049,.366);

  g=obj('desk',12.12,.94,2.96,1.31,11.21,2.357,.96);
  legs(g,2.93,1.31,.9);B(g,oak,0,.92,0,2.98,.16,1.32,.055);
  effects.notes=G(g,.081,1.041,.371);
  B(effects.notes,white,0,0,0,.635,.029,.45);
  for(let i=0;i<5;i++)B(effects.notes,steel,0,.017,i*.072-.143,.46,.007,.012);
  bake(effects.notes);
  all.desk.center.set(13.089,.968,1.31);
  g=obj('pc',12.17,.68,0,0,11.21,2.357,1.54);
  B(g,dark,0,1.31,0,.097,.61,.09);B(g,dark,0,1.06,0,.54,.11,.31,.04);
  B(g,dark,0,1.7,0,1.17,.81,.125,.061);B(g,'#4ba5ec',0,1.71,.075,1.057,.665,.021);
  B(g,'#fff6b8',-.11,1.72,.092,.68,.435,.01);B(g,navy,-.11,1.88,.11,.68,.065,.01);
  effects.keys=G(g);
  B(effects.keys,dark,.023,1.048,.738,.84,.061,.28,.025);
  for(let i=0;i<9;i++)B(effects.keys,steel,i*.086-.34,1.08,.738,.052,.018,.17);
  bake(effects.keys);
  effects.game=G(g.parent,12.17,1.697,.824);
  B(effects.game,navy,0,0,0,.634,.377,.015);
  star(effects.game,yellow,0,0,.022,.128);
  bake(effects.game);effects.game.visible=false;
  g=obj('books',11.16,.93,0,0,11.23,2.12,1.32);booksAt(g,-.34,1,0,6);
  g=obj('bag',13.16,1.97,.71,.54,13.16,2.89,.63);
  B(g,navy,0,.465,0,.73,.886,.52,.148);
  B(g,dark,0,.909,0,.55,.013,.344,.006);
  B(g,'#3475df',0,.39,.27,.61,.51,.22,.1);
  effects.flap=G(g,0,.877,-.22);
  H(effects.flap,navy,0,.147,.207,.18,.044);
  B(effects.flap,navy,0,.053,.228,.721,.197,.53,.074);
  star(effects.flap,yellow,0,.053,.488,.073);bake(effects.flap);
  effects.packed=G(g);B(effects.packed,yellow,0,.474,.391,.51,.039,.022);bake(effects.packed);
  const gate=shell.entry,doorSpot=Plan.entrance.approach(3);
  all.door={id:'door',g:gate.leaf,center:new T.Vector3(0,1.48,Plan.entrance.mid),spot:doorSpot,w:0,d:1.78};
  gate.leaf.userData.item='door';

  g=obj('shelf',1.086,5.48,1.81,.85,1.3,6.51,1.39);
  B(g,wood,0,1.09,-.36,1.86,2.18,.08);
  for(let s of [-1,1])B(g,wood,s*.88,1.09,0,.12,2.18,.78);
  for(let j=0;j<5;j++){
    B(g,oak,0,.099+j*.518,0,1.916,.09,.81);
    if(j<4)booksAt(g,-.73,.145+j*.518,.12,10+j);
  }
  plant(g,-.43,2.22,0,.82);
  g=obj('tv',4.965,5.43,2.4,.77,4.94,6.53,1.49);
  B(g,wood,0,.364,0,2.4,.72,.79,.07);
  for(let s of [-1,1])B(g,oak,s*.58,.35,.404,1.098,.507,.064,.03);
  B(g,dark,0,.833,0,.68,.21,.33);
  B(g,ink,0,1.53,0,2.18,1.36,.18,.087);B(g,'#304773',0,1.54,.086,2.02,1.16,.045);
  B(g,'#4c6192',-.39,1.595,.114,.28,1.071,.01).rotation.z=-.49;O(g,red,.87,.913,.11,.031);
  effects.screen=G(g,0,1.55,.14);
  B(effects.screen,'#3bb9ee',0,0,0,2.01,1.12,.03);
  O(effects.screen,yellow,.41,.186,.025,.25,.25,.021);
  O(effects.screen,'#77c847',0,-.335,.033,.98,.219,.03);
  bake(effects.screen);effects.screen.visible=false;
  g=obj('sofa',4.46,8.85,3.54,1.47,4.52,7.53,1);
  B(g,'#087a86',0,.283,.074,3.54,.473,1.294,.169);
  B(g,teal,0,.903,.546,3.53,1.241,.43,.207);
  for(let s of [-1,1]){
    B(g,'#23b9af',s*.741,.509,-.14,1.481,.214,.914,.099);
    B(g,teal,s*1.584,.631,0,.423,.683,1.47,.178);
    B(g,s===1?yellow:red,s*1.063,.933,.113,.624,.679,.3,.139).rotation.z=s*.277;
  }
  g=obj('phone',1.82,8.72,1.06,1.08,1.85,7.63,1.1);
  legs(g,1,1,.85);B(g,oak,0,.891,0,1.08,.14,1.084,.055);
  effects.phone=G(g);B(effects.phone,dark,0,1.039,0,.487,.117,.827,.048);B(effects.phone,'#4a90f7',0,1.1,0,.403,.025,.653);
  for(let i=0;i<6;i++)B(effects.phone,palette[i],-.104+i%2*.198,1.12,-.2+Math.floor(i/2)*.191,.125,.02,.128);
  bake(effects.phone);
  plant(base,.536,0,9.42,1.46);block(.536,9.42,.59,.63);

  function counter(id,x,height){
    const p=obj(id,x,5.64,1.49,1.17,x,6.81,height);
    B(p,id==='stove'?steel:'#55ac9c',0,.54,0,1.49,1.08,1.166,.047);
    B(p,trim,0,1.064,0,1.493,.114,1.221,.047);
    for(let s of [-1,1]){
      B(p,'#9bdbb7',s*.36,.53,.58,.66,.865,.065,.028);O(p,wood,s*.117,.7,.64,.06);
    }
    return p;
  }
  g=obj('fridge',8.49,5.74,1.47,1.45,8.51,7.122,1.63);
  B(g,'#cc6352',0,1.251,-.094,1.464,2.51,1.166,.134);
  B(g,white,0,1.19,.503,1.344,2.203,.05);
  for(let y of [.541,1.008,1.535]){
    B(g,steel,0,y,.567,1.311,.038,.127);
    for(let i=-1;i<=1;i++)O(g,[green,yellow,red][i+1],i*.31,y+.141,.57,.122);
  }
  const flap=effects.fridge=G(g,-.719,0,.641);
  for(let [y,h] of [[.82,1.61],[2.09,.84]]){
    B(flap,'#ff7461',.719,y,.066,1.441,h,.205,.091);
    B(flap,white,1.23,y,.223,.111,h*.626,.13,.055);
  }
  B(flap,trim,.427,1.34,.173,.452,.493,.033).rotation.z=.161;O(flap,yellow,.4,1.55,.213,.083);
  bake(flap);
  g=counter('stove',10.065,1.08);
  B(g,dark,0,.474,.632,1.259,.701,.11,.046);B(g,'#485a75',0,.472,.692,1.043,.489,.019);
  for(let i=0;i<4;i++){
    O(g,dark,i*.337-.51,.947,.635,.066);
    C(g,ink,i%2*.683-.343,1.127,Math.floor(i/2)*.542-.265,.232,.033);
  }
  C(g,'#ebb533',-.339,1.331,-.25,.285,.405,.251);C(g,white,-.339,1.555,-.25,.308,.066);O(g,ink,-.339,1.624,-.25,.083);
  g=counter('kettle',11.59,1.406);
  const pot=effects.kettle=G(g,.096,1.447,.263);
  H(pot,dark,.234,0,0,.197,.044);
  C(pot,red,-.04,0,0,.192,.564,.292);C(pot,dark,-.04,.296,0,.216,.053);O(pot,ink,-.04,.353,0,.073);
  L(pot,red,[-.212,-.113,0],[-.47,.202,0],.073);bake(pot);
  g=counter('dish',13.115,1.134);B(g,steel,0,1.136,0,1.212,.072,.85,.033);
  B(g,'#477993',0,1.176,0,.966,.051,.618);taps(g,1.15);
  g=obj('table',11.29,8.84,2.83,1.522,10.385,7.61,1.056);
  legs(g,2.807,1.5,.9);B(g,oak,0,1,0,2.833,.191,1.534,.076);
  B(g,'#f77a50',0,1.108,0,.657,.029,1.52);
  for(let s of [-1,1]){
    C(g,white,s*.825,1.123,0,.374,.043);C(g,'#9dcbe1',s*.825,1.149,0,.285,.016);
    const chair=G(g,s*1.805,0,0);legs(chair,.784,.833,.591);
    B(chair,teal,0,.584,0,.809,.157,.887,.075);B(chair,teal,s*.35,.964,0,.13,.892,.886,.059);
    block(11.29+s*1.805,8.84,.794,.89);
  }
  C(g,white,-1.01,1.24,-.474,.237,.251,.154);
  for(let k=0;k<4;k++)O(g,[green,red,yellow,red][k],-1.01+Math.sin(k*2)*.102,1.4+k*.018,-.474+Math.cos(k*2)*.093,.111);
  effects.meal=G(g,.824,1.192,0);
  for(let i=0;i<3;i++)C(effects.meal,i%2?oak:yellow,0,i*.065,0,.235,.07);
  bake(effects.meal);

  g=obj('bench',17.6,1.05,2.74,.905,17.64,2.08,.85);
  legs(g,2.69,.83,.62);
  for(let i=0;i<3;i++){
    B(g,oak,0,.636,i*.296-.292,2.781,.118,.24,.046);
    B(g,oak,0,.816+i*.259,-.375,2.78,.212,.118,.046);
  }
  for(let x of [-1.132,1.132])B(g,wood,x,.905,-.45,.125,1.19,.145);
  g=obj('sports',19.04,3.56,1.425,1.069,17.88,3.57,.571);
  const ball=effects.ball=G(g);O(ball,'#fc742d',.264,.395,.073,.399);
  H(ball,ink,.264,.395,.073,.399,.02);H(ball,ink,.264,.395,.073,.399,.02).rotation.y=1.57;
  H(ball,ink,.264,.395,.073,.399,.02).rotation.x=1.57;
  bake(ball);
  for(let i=0;i<2;i++){
    L(g,steel,[-.513,.222,-.42+i*.536],[.021,.222,-.42+i*.536],.055);
    for(let x of [-.54,-.068])C(g,navy,x,.211,-.42+i*.536,.21,.151,.21,8).rotation.z=1.57;
  }
  g=obj('bike',17.87,8.62,2.49,.62,17.75,7.5,1.022);
  effects.wheels=[];
  for(let x of [-.75,.75]){
    const wheel=G(g,x,.481,0);effects.wheels.push(wheel);
    H(wheel,ink,0,0,0,.443,.071);H(wheel,white,0,0,0,.393,.018);
    for(let i=0;i<8;i++)L(wheel,steel,[0,0,0],[.389*Math.cos(i*.785),.389*Math.sin(i*.785),0],.015);
    O(wheel,yellow,.29,.12,0,.057);bake(wheel);
  }
  for(let [a,b] of [[[-.75,.48],[-.24,1.14]],[[-.25,1.18],[0,.46]],[[-.75,.48],[0,.46]],[[0,.46],[.51,1.109]],[[.496,1.108],[-.25,1.08]],[[.75,.48],[.425,1.449]]])
    L(g,red,[...a,0],[...b,0],.056);
  L(g,ink,[.436,1.46,-.316],[.436,1.46,.316],.045);B(g,dark,-.26,1.214,0,.461,.143,.252,.069);
  H(g,steel,0,.464,.063,.151,.031);
  effects.pedals=G(g,0,.536,0);
  for(const side of [-1,1]){
    L(effects.pedals,steel,[0,0,.095*side],[0,.127*side,.143*side],.022);
    C(effects.pedals,ink,0,.127*side,.157*side,.036,.127).rotation.x=1.57;
  }
  bake(effects.pedals);
  addHobbies(world,obj,effects,all);
  plant(all.piano.g,.913,1.936,-.084,.58);
  decorateHouse(world,all,shell,base,effects,block,plant);
  for(let a of Object.values(all)){
    bake(a.g);
    const h=new T.Box3().setFromObject(a.g);
    a.bounds=h;
  }
  for(const {tree} of trees)bake(tree);
  bake(base);for(const g of shell.byRoom)bake(g);
  return {all,blocks,effects,shell,base};
}
