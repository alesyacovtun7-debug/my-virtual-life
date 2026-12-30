'use strict';
// Profiles use horizontal elliptical sections. The same geometry drives the
// wardrobe preview, portraits, gameplay and reflections in both camera modes.
const CharacterArt=(()=>{
  const {group:G,oval:O,line:L,box:B,star,bake}=Shapes;
  const skinMaps=new Map(),paint=new Map();
  function color(c){
    if(c.isMaterial)return c;
    if(!paint.has(c))paint.set(c,new T.MeshLambertMaterial({color:c}));
    return paint.get(c);
  }
  function shade(c,t){return '#'+new T.Color(c).multiplyScalar(t).getHexString()}
  function geometry(p,c,verts,uv,cols,rows,keep=false){
    const ix=[];
    for(let i=0;i<rows-1;i++)for(let j=0;j<cols;j++){
      const n=i*(cols+1)+j;ix.push(n,n+1,n+1+cols,n+1,n+cols+2,n+cols+1);
    }
    const geo=new T.BufferGeometry();
    geo.setIndex(ix);geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    if(uv)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();
    const m=new T.Mesh(geo,color(c));m.userData.keep=keep;m.userData.baked=keep;p.add(m);return m;
  }
  function body(p,c,rows,sides=28,sculpt=false){
    const v=[],uv=[];
    for(const [y,w,d,z=0] of rows){
      for(let j=0;j<=sides;j++){
        const a=(j/sides-.5)*Math.PI*2,x=w*Math.sin(a);
        let f=d*Math.cos(a)+z;
        if(sculpt){
          // Nose, brow ridge, cheeks and chin are sculpted into the face.
          const relief=(cx,cy,dx,dy)=>Math.exp(-(((Math.abs(x)-cx)/dx)**2+((y-cy)/dy)**2));
          if(Math.abs(a)<1.36)f+=.034*relief(0,-.045,.032,.098)+.045*relief(0,-.087,.047,.034)
            +.012*relief(.128,.067,.108,.043)-.014*relief(.117,-.002,.087,.054)
            +.02*relief(.162,-.081,.11,.071)+.014*relief(0,-.172,.132,.068);
          uv.push(a/2+.5,y/.72+.5);
        }
        v.push(x,y,f);
      }
    }
    return geometry(p,c,v,uv,sides,rows.length,sculpt);
  }
  // Tapered hair locks and curved garment piping along a three-dimensional spline.
  function strand(p,c,points,width,ratio=1,taper=true){
    const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
    const n=points.length*4,coords=[],v=new T.Vector3(),count=10;
    let axis=Math.abs(curve.getTangent(0).z)>.8?new T.Vector3(1,0,0):new T.Vector3(0,0,1);
    for(let i=0;i<=n;i++){
      const t=i/n,origin=curve.getPoint(t),dir=curve.getTangent(t);
      const side=new T.Vector3().crossVectors(dir,axis).normalize();axis.crossVectors(side,dir).normalize();
      const r=width*(taper?(.015+.985*Math.pow(Math.sin(Math.PI*t),.55)*(1.24-.6*t)):1);
      for(let j=0;j<=count;j++){
        const a=j/count*2*Math.PI;
        v.copy(origin).addScaledVector(axis,r*ratio*Math.cos(a)).addScaledVector(side,r*Math.sin(a));
        coords.push(v.x,v.y,v.z);
      }
    }
    return geometry(p,c,coords,null,count,n+1);
  }
  function facePaint(girl,mood){
    const key=girl+'-'+mood;
    if(skinMaps.has(key))return skinMaps.get(key);
    const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
    const c=canvas.getContext('2d'),skin=girl?'#f0aa7c':'#f3b582',asleep=mood==='sleep',sad=mood==='sad';
    c.fillStyle=skin;c.fillRect(0,0,512,512);
    function path(d,fill){c.fillStyle=fill;c.fill(new Path2D(d))}
    function dot(x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
    function blend(x,y,w,h,rgba){
      c.save();c.translate(x,y);c.scale(w,h);
      const grad=c.createRadialGradient(0,0,0,0,0,1);
      grad.addColorStop(0,rgba);grad.addColorStop(1,'rgba(200,68,34,0)');dot(0,0,1,grad);c.restore();
    }
    for(let s of [-1,1]){
      c.save();c.translate(256,0);c.scale(s,1);
      blend(159,321,99,39,girl?'#ef65555e':'#d965492e');blend(107,250,101,63,'#b353334f');
      if(!asleep){
        if(!girl){c.translate(0,263);c.scale(1,.864);c.translate(0,-263)}
        const d='M38 278 Q91 210 173 253 C156 289 99 315 38 278Z';
        const eye=new Path2D(d);
        c.save();c.clip(eye);
        let white=c.createLinearGradient(0,239,0,294);white.addColorStop(0,'#c6afac');white.addColorStop(.4,'#fff9f0');white.addColorStop(1,'#fff6ed');
        c.fillStyle=white;c.fillRect(20,215,180,89);
        c.save();c.translate(98,266);c.scale(1.34,1);
        dot(0,0,33,'#281720');let iris=c.createLinearGradient(0,-27,0,29);iris.addColorStop(0,'#271520');iris.addColorStop(.58,'#67311a');iris.addColorStop(1,'#c07b2a');
        dot(0,0,30,iris);dot(0,-2,20,'#170f1c');
        dot(-10*s,-12,7,'white');dot(13*s,10,3,'#ffecbe');c.restore();c.restore();
        path('M36 279 Q85 203 174 247 L187 236 Q184 250 163 265 Q116 208 36 279','#3b1a1b');
        path('M52 286 Q118 311 165 264 Q122 317 52 286','#904632');
        if(girl)path('M141 242 Q171 247 195 230 Q178 252 153 252 M150 244 L178 226 L161 248','#381723');
      }else path('M38 262 Q108 302 173 254 Q113 316 38 262','#502527');
      c.save();c.translate(100,211);c.rotate(sad?.25:-.085);
      path(girl?'M-62 7 Q-56 -12 -3 -12 Q53 -11 82 10 Q37 -3 1 -2 Q-34 2 -62 7':'M-61 8 L-59 -6 Q0 -23 44 -12 L79 9 Q37 -2 -1 3 Q-37 10 -61 8','#522920');c.restore();
      blend(22,321,14,4,'#943f27aa');
      for(let [x,y] of [[152,315],[172,310],[138,318],[161,324]])dot(x,y,1.8,'#ac523c83');
      c.restore();
    }
    blend(256,324,49,10,'#b8573750');blend(253,304,16,6,'#ffe9bd8f');
    if(asleep||sad)path(sad?'M184 384Q256 337 328 384 Q256 355 184 384':'M196 364Q256 385 316 364Q256 393 196 364','#964533');
    else{
      path('M146 350 Q188 354 242 354 Q256 357 270 354 Q318 354 366 347 Q258 450 146 350',girl?'#c4534a':'#a44b34');
      path('M152 351 Q253 369 360 349 Q248 425 152 351','#5e2422');
      path('M166 353 Q259 369 347 351 Q326 370 303 373 Q255 381 210 373 Q186 370 166 353','#fff8ee');
      path('M218 385 Q256 374 290 384 Q261 395 218 385','#f1857b');
      blend(254,396,48,3,'#ffdbcfa8');
    }
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    const mat=new T.MeshLambertMaterial({map:tex});skinMaps.set(key,mat);return mat;
  }
  function headModel(parent,girl,baseHair,skin){
    const skull=G(parent),tail=G(parent,0,.392,-.222);parent.scale.setScalar(girl?.92:.932);
    const hair=shade(baseHair,.73),low=shade(baseHair,.49),hi=shade(baseHair,1.34),sun=shade(baseHair,1.67);
    const rings=[[-.36,.017,.02,.128],[-.33,.092,.121,.081],[-.299,girl?.132:.151,.184,.073],[-.247,.201,.217,.022],
      [-.17,.255,.262,.015],[-.081,.295,.286,.003],[.01,.308,.304,-.003],[.105,.314,.325,-.026],
      [.21,.292,.301,-.038],[.3,.219,.236,-.038],[.36,.01,.012,-.048]];
    let section=[];
    for(let i=0;i<=60;i++){
      const y=-.36+i*.012;let j=1;while(j<rings.length-1&&rings[j][0]<y)j++;
      const a=rings[j-1],b=rings[j],t=(y-a[0])/(b[0]-a[0]);
      section.push(a.map((x,k)=>x+(b[k]-x)*t));
    }
    const face=body(parent,facePaint(girl,'happy'),section,112,true);
    O(skull,low,0,.114,-.142,.347,.324,.298);
    O(skull,hair,0,.232,-.055,.349,.248,.356);
    for(let s of [-1,1]){
      O(skull,skin,s*.3,-.069,-.01,.052,.09,.045);
      O(skull,'#d48762',s*.33,-.073,.022,.018,.048,.014);
      if(girl){O(skull,'#f8ae2c',s*.329,-.133,.033,.015);star(skull,'#ffcf42',s*.33,-.164,.036,.038)}
      strand(skull,hair,[[.13*s,.358,.198],[s*.298,.198,.124],[s*.316,.018,.07],[s*.298,-.105,.073]],.06);
      for(let i=0;i<6;i++){
        let f=i/6;
        strand(skull,i%2?low:hair,[[s*.34,.13,-.04],[s*(.298-.21*f),.045,-.283-.126*f],[s*.167,-.098,-.345],[.03*s,-.221,-.22]],.067);
      }
    }
    if(girl){
      const lock=(col,path,w)=>{
        strand(skull,col,path,w,.74);
        strand(skull,hi,path.map(([x,y,z])=>[x,y+.012,z+w*.7]),.005,.9);
      };
      for(let i=0;i<7;i++){
        const f=i/6;
        lock(i%2?hair:baseHair,[[.119,.354,-.227],[.112,.41,.095],[.066-f*.028,.279+f*.092,.286-f*.08],
          [-.123,.207+f*.113,.305-f*.08],[-.298,.122+f*.11,.15],[-.32,.006+f*.1,.05]],.059);
      }
      for(let i=0;i<4;i++)lock(i%2?hair:baseHair,[[.02,.37,-.194],[.064,.369,.156],[.179,.239+i*.023,.254],[.284,.126+i*.014,.157],[.31,-.043,.036]],.066);
      lock(baseHair,[[.079,.32,.239],[.014,.224,.316],[-.116,.156,.31],[-.235,.108,.226],[-.256,-.006,.174]],.019);
      lock(hair,[[.051,.34,.244],[.127,.211,.285],[.209,.151,.255],[.174,.069,.267]],.017);
      for(let i=0;i<11;i++){
        const a=i/11*Math.PI*2;
        O(tail,i%2?'#11bab5':'#3ccbc1',Math.sin(a)*.159,Math.cos(a)*.072,-.056+Math.cos(a)*.09,.079,.075,.082);
      }
      for(let i=0;i<12;i++){
        const a=i*2.39,x=Math.sin(a)*.103,y=Math.cos(a)*.083;
        let pts=[[0,.015,-.03],[x,.098+y,-.174],[x*1.6,.062+y,-.342],[.116+1.55*x,-.128,-.435+y],
          [.21+1.16*x,-.453,-.396+y],[.147+x,-.726-y,-.443+y],[.244+x,-.892-y,-.483]];
        strand(tail,[baseHair,hair,low,baseHair][i%4],pts,.092);
        if(i%2===0)strand(tail,hi,pts.map(([x,y,z])=>[x+.049,y+.038,z]),.015);
      }
    }else{
      for(let i=0;i<13;i++){
        let x=(i-6)*.046,off=Math.abs(x),s=x<.08?-1:1;
        const pts=[[x*.54,.266,-.294],[x,.426+.045*Math.sin(i),-.104],[x-.048*s,.439-.37*off,.143],
          [x,.314-.13*off,.244-off*.31],[x+s*.033,.167+.043*Math.sin(i*2.4),.324-.57*off],[x+s*.097,.15+.056*Math.sin(i*2.2),.276-.36*off]];
        strand(skull,i%3?hair:baseHair,pts,.087,.93);
        strand(skull,i%2?hi:sun,pts.map(([x,y,z])=>[x+.026,y+.043,z+.024]),.009);
      }
      for(let s of [-1,1])for(let i=0;i<5;i++){
        const z=.132-.072*i;
        strand(skull,i%3?hair:baseHair,[[s*.15,.36,z],[s*.288,.31,z],[s*.354,.184,z],[s*.393,.154-i*.034,z-.045],[s*.368,.13-i*.035,z-.117]],.069);
      }
    }
    bake(skull);bake(tail);
    return {tail,expression:(state)=>face.material=facePaint(girl,state)};
  }
  function clothing(torso,arms,legs,profile,swim){
    const girl=profile.girl,pj=profile.pajamas&&!swim;
    const skin=girl?'#f0aa7c':'#f3b582',cream='#fff5dc';
    const [main,denim,trim]=swim?['#087f97',girl?'#087f97':'#1c457b','#78f0dd']:pj?['#8d89dc','#6561bf','#f8e6ab']:outfits[profile.outfit];
    const jacket=!pj&&!swim&&profile.outfit===1, shirt=jacket?trim:main, top=G(torso);
    const groups=[top];
    const stitch=(g,c,pts,w=.007)=>strand(g,c,pts,w,1,false);
    O(top,denim,0,.023,0,.228,.138,.166);
    body(top,shirt,[[.014,.202,.152],[.086,.223,.171],[.151,.21,.157],[.292,.208,.152],[.416,.24,.17],[.53,.252,.152],[.583,.209,.118],[.613,.105,.111]]);
    body(top,skin,[[.564,.093,.091],[.64,.086,.084],[.812,.112,.1]]);
    body(top,jacket?main:trim,[[.58,.131,.126],[.597,.146,.126],[.628,.118,.112],[.636,.094,.093]]);
    if(!swim){
      body(top,denim,[[.01,.237,.172],[.103,.23,.175],[.124,.227,.176]]);
      body(top,shade(denim,1.2),[[.096,.233,.178],[.127,.231,.178]]);
      O(top,'#eeb05a',0,.112,.182,.014,.014,.006);
      for(let s of [-1,1]){
        stitch(top,'#d3b280',[[.084*s,.1,.164],[.139*s,.053,.141],[.21*s,.04,.074]],.004);
        B(top,denim,s*.114,.109,.156,.025,.048,.023,.009);
      }
    }
    if(swim){
      for(let s of [-1,1])stitch(top,trim,[[s*.212,.549,.081],[s*.188,.408,.109],[s*.17,.191,.099],[s*.195,.032,.102]],.013);
    }
    if(jacket){
      for(let s of [-1,1]){
        const side=O(top,main,s*.157,.343,0,.127,.267,.189);side.rotation.z=-s*.102;
        B(top,main,s*.156,.328,.051,.188,.466,.272,.052);
        B(top,main,0,.345,-.116,.453,.451,.151,.057);
        stitch(top,cream,[[s*.114,.58,.133],[s*.067,.517,.181],[s*.064,.396,.193],[s*.064,.26,.192],[s*.077,.102,.164]],.011);
        for(let i=0;i<4;i++)O(top,'#fece52',s*.098,.162+i*.1,.194,.013);
        stitch(top,cream,[[s*.229,.265,.184],[s*.166,.19,.192]],.011);
      }
      star(top,cream,.17,.442,.198,.055);
    }else if(swim||profile.outfit===2&&!pj){
      for(let y of [.242,.309,.376]){
        stitch(top,trim,[[-.214,y+.057,.055],[-.133,y,.133],[0,y-.028,.166],[.133,y,.133],[.214,y+.057,.055]],.014);
      }
    }else if(pj){
      for(let y of [.218,.326,.437,.551])O(top,cream,0,y,.165,.016);
      star(top,trim,.124,.445,.152,.051);
    }else star(top,cream,0,.38,.173,.124);
    for(let i=0;i<2;i++){
      const s=i?1:-1,{joint,elbow}=arms[i],{leg,knee,ankle}=legs[i],upper=G(joint),lower=G(elbow),thigh=G(leg),calf=G(knee);
      const shoe=G(ankle);groups.push(upper,lower,thigh,calf,shoe);
      const sleeve=jacket?cream:main,full=jacket||pj;
      body(upper,skin,[[-.369,.063,.071],[-.277,.073,.079],[-.148,.084,.085],[-.023,.085,.098],[.042,.059,.059]]);
      if(!swim||!girl)body(upper,sleeve,[[full?-.364:-.172,full?.082:.097,full?.088:.104],[-.131,.103,.119],[.007,.102,.127],[.075,.079,.094],[.108,.008,.015]]);
      if(swim&&girl){O(upper,skin,0,-.022,0,.084,.093,.092);body(upper,main,[[.025,.082,.084],[.059,.063,.071],[.076,.007,.013]])}
      if(!full&&(!swim||!girl))body(upper,trim,[[-.193,.095,.102],[-.162,.104,.11]]);
      O(lower,full?sleeve:skin,0,0,0,full?.093:.071);
      body(lower,full?sleeve:skin,[[-.29,full?.077:.047,full?.075:.048],[-.174,full?.083:.062,full?.089:.065],[-.082,full?.091:.073,full?.092:.074],[0,full?.085:.066,full?.087:.065]]);
      if(full||i&&!swim)body(lower,jacket?main:trim,[[-.291,full?.079:.052,full?.079:.057],[-.236,full?.08:.059,full?.083:.061]]);
      O(lower,skin,0,-.33,0,.058,.086,.064);
      for(let j=0;j<4;j++)O(lower,skin,0,-.379,-.043+.028*j,.045,.045+.008*(j%3),.019);
      O(lower,skin,-s*.05,-.322,.037,.026,.057,.032).rotation.x=.317;
      body(thigh,denim,[[swim?girl?-.19:-.314:-.469,.105,.114],[-.187,.112,.136],[-.031,.127,.148],[.044,.114,.125],[.074,.042,.032]]);
      if(swim){
        body(thigh,trim,[[girl?-.194:-.329,.108,.116],[girl?-.16:-.284,.11,.12]]);
        body(thigh,skin,[[-.467,.075,.082],[girl?-.17:-.283,.09,.102]]);
      }else stitch(thigh,shade(denim,1.42),[[s*.123,-.034,0],[s*.116,-.18,0],[s*.104,-.46,0]],.005);
      O(calf,swim?skin:denim,0,0,0,swim?.078:.106);
      body(calf,swim?skin:denim,[[-.435,swim?.051:.082,swim?.058:.094],[-.269,swim?.069:.085,swim?.078:.096,-.01],[-.146,swim?.083:.099,swim?.086:.108,-.011],[0,swim?.077:.102,swim?.082:.111]]);
      if(swim)O(shoe,skin,0,-.013,.063,.079,.059,.151);
      else{
        body(calf,shade(denim,1.24),[[-.397,.092,.105],[-.357,.092,.104]]);
        B(shoe,cream,0,-.038,.061,.205,.065,.336,.032);
        B(shoe,main,0,.011,.056,.197,.119,.306,.057);
        B(shoe,cream,0,-.005,.168,.192,.081,.123,.039);
        for(let j=0;j<3;j++)B(shoe,cream,0,.06+j*.007,.124-.032*j,.121,.017,.019,.008);
        stitch(shoe,cream,[[s*.098,.021,-.061],[s*.099,-.006,.013],[s*.098,.028,.089]],.012);
      }
    }
    groups.forEach(g=>bake(g));
    return on=>groups.forEach(g=>g.visible=on);
  }
  function backpack(torso,girl){
    const p=G(torso),c=girl?'#139c9a':'#19366c';
    B(p,c,0,.29,-.238,.48,.614,.238,.114);B(p,shade(c,.72),0,.211,-.36,.389,.264,.098,.048);
    for(let s of [-1,1])strand(p,c,[[s*.184,.109,-.231],[s*.255,.185,.092],[s*.211,.474,.153],[s*.204,.599,.046],[s*.202,.54,-.208]],.029,1,false);
    B(p,'#ffca57',0,.269,-.411,.285,.017,.019);
    B(p,'#e6b778',0,.463,-.365,.143,.077,.014,.007);bake(p);return p;
  }
  return {headModel,clothing,backpack};
})();

