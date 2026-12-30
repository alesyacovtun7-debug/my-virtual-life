'use strict';
// x increases east, z south. Each wall's local +x follows the facade, +z
// points south (horizontal walls) or east (vertical walls).
const Plan=(()=>{
  const rooms=[
    [0,0,5.9,4.8,'#ffc3a0'],[5.9,0,10.45,4.8,'#86d2d3'],[10.45,0,15.3,4.8,'#a8c1ed'],
    [0,4.8,7.55,10,'#9ccfbe'],[7.55,4.8,15.3,10,'#ffd3a8'],[15.3,0,20.15,10,'#94c862']
  ];
  const roomAt=(x,z)=>rooms.findIndex(([l,t,r,b])=>x>=l&&x<=r&&z>=t&&z<=b);
  const walls=[],portals=[],windows=[];
  function wall(axis,at,lo,hi,a,b,opening){
    const alongX=axis==='x';
    const point=(v,n=0)=>alongX?[v,at+n]:[at+n,v];
    const w={alongX,at,lo,hi,a,b,point};
    walls.push(w);
    if(!opening)return;
    const [kind,mid,width,side=0,hinge=-1]=opening;
    const o={kind,mid,width,side,hinge,a,b,point,wall:w};
    w.hole=o;
    if(kind==='window'){windows.push(o);return}
    o.approach=from=>point(mid,(from===a?-1:1)*(kind==='arch'?.62:side===(from===a?-1:1)?width+.18:.73));
    portals.push(o);
  }
  rooms.slice(0,3).forEach(([l,t,r],i)=>wall('x',t,l,r,-1,i,
    [['window',3.38,1.76],null,['window',12.22,2.1]][i]));
  wall('z',0,0,4.8,-1,0);
  wall('z',5.9,0,4.8,0,1);
  wall('z',10.45,0,4.8,1,2);
  wall('z',15.3,0,4.8,2,5);
  wall('x',4.8,0,5.9,0,3,['bedroom',2.97,1.54,-1,1]);
  wall('x',4.8,5.9,7.55,1,3,['bathroom',6.72,1.51,-1]);
  wall('x',4.8,7.55,10.45,1,4);
  wall('x',4.8,10.45,15.3,2,4,['study',14.48,1.48,-1,1]);
  wall('z',0,4.8,10,-1,3,['door',7.23,1.78,-1]);
  wall('z',7.55,4.8,10,3,4,['arch',7.44,2.22]);
  wall('z',15.3,4.8,6.52,4,5,['window',5.69,1.26]);
  wall('z',15.3,6.52,10,4,5,['garden',7.5,1.7,1,1]);
  wall('x',10,0,7.55,3,-1,['window',4.51,2.69]);
  wall('x',10,7.55,15.3,4,-1,['window',11.35,2.86]);
  const entrance=portals.find(p=>p.kind==='door');
  return {rooms,walls,portals,windows,roomAt,entrance};
})();

function buildShell(world,block){
  const {group:G,box:B,oval:O,line:L,bake,glow}=Shapes;
  const white='#fffae7',cream='#ffedcd',gold='#ffc03e',frame='#bd794e';
  const parts=[],gates=[],byRoom=Plan.rooms.map(()=>G(world));
  const height=3.78;
  function wallPart(w,color){
    const [x0,z0]=w.point(0),g=G(world,x0,0,z0);
    if(!w.alongX)g.rotation.y=-Math.PI/2;
    const low=G(g),full=G(g);
    parts.push({w,low,full,group:g});
    const edge=(x,y,width,h,d=.16,c=color)=>B(full,c,x,y,0,width,h,d);
    function solid(l,r){
      if(r<=l)return;
      const x=(l+r)/2,width=r-l;
      edge(x,height/2,width,height);
      if(w.a>=0&&w.b>=0&&w.b!==5)B(full,Plan.rooms[w.a][4],x,height/2,-.08,width,height,.006);
      for(const y of [.12,height-.08])edge(x,y,width,.15,.227,cream);
      edge(x,3.43,width,.067,.196,white);
      edge(x,.9,width,.061,.19,white);
      for(let k=l+.13;k<r;k+=.32)edge(k,.46,.025,.79,.177,cream);
      B(low,color,x,.196,0,width,.392,.16);
      B(low,white,x,.403,0,width,.063,.205);
      const [cx,cz]=w.point(x);
      block(cx,cz,w.alongX?width:.16,w.alongX?.16:width);
    }
    const o=w.hole;
    if(!o)solid(w.lo,w.hi);
    else{
      const {mid:x,width,side,hinge,kind}=o,l=x-width/2,r=x+width/2;
      solid(w.lo,l);solid(r,w.hi);
      const win=kind==='window',arch=kind==='arch',top=win?3.04:arch?3.22:2.91;
      edge(x,(height+top)/2,width,height-top);
      edge(x,height-.08,width,.15,.227,cream);
      for(const k of [l,r]){
        edge(k,top/2,.095,top,.245,white);
        edge(k,top/2,.035,top,.264,cream);
      }
      edge(x,top,width+.17,.128,.26,white);
      if(win){
        const bottom=w.at===10&&w.a===3?1.77:1.16;
        edge(x,bottom/2,width,bottom);
        edge(x,.12,width,.15,.227,cream);
        edge(x,bottom,width+.26,.12,.41,white);
        edge(x,(bottom+top)/2,.057,top-bottom,.119,white);
        edge(x,top-.515,width,.063,.115,white);
        edge(x,(bottom+top)/2,width,top-bottom,.021,glow('#a3e4ff',.13));
        B(low,color,x,.196,0,width,.392,.16);B(low,white,x,.403,0,width,.063,.205);
        const [cx,cz]=w.point(x);
        block(cx,cz,w.alongX?width:.16,w.alongX?.16:width);
        if(w.at===0){
          L(full,frame,[l-.26,3.21,.2],[r+.26,3.21,.2],.038);
          for(let s of [-1,1])for(let i=0;i<3;i++)
            B(full,w.b===0?'#ed745f':'#568cd9',x+s*(width*.5+i*.085),2.15,.196+i%2*.055,.12,2.07,.116,.044).rotation.z=s*.045;
        }
      }else{
        B(g,arch?'#dca465':frame,x,.018,0,width,.036,.217);
        if(!arch){
          const pivot=G(g,x+hinge*(width/2-.055),0,0);
          const leaf=G(pivot,-hinge*(width-.11)/2,0,0);
          const paint=({bedroom:'#df7355',bathroom:'#2ca99f',study:'#507fc7',garden:'#219489',door:'#127f89'})[kind];
          const inset=({bedroom:'#f2936e',bathroom:'#65cdc4',study:'#739ce4',garden:'#60c7b5',door:'#42b0b0'})[kind];
          B(leaf,paint,0,1.444,0,width-.11,2.81,.093,.037);
          for(let [y,h] of [[.72,1.02],[2.015,1.183]]){
            B(leaf,inset,0,y,0,width-.369,h,.126,.041);
            B(leaf,paint,0,y,0,width-.47,h-.102,.138,.025);
          }
          for(let s of [-1,1]){
            O(leaf,frame,-hinge*(width/2-.239),1.324,.08*s,.076,.124,.037);
            O(leaf,gold,-hinge*(width/2-.239),1.334,.135*s,.079,.079,.083);
            B(leaf,gold,-hinge*(width/2-.159),1.328,.145*s,.2,.055,.062,.025);
          }
          bake(leaf);
          const gate={portal:o,pivot,leaf,amount:0,turn:hinge*side*Math.PI/2};
          g.userData.gate=gate;gates.push(gate);

        }
      }
    }
    bake(low);bake(full);
  }
  for(const w of Plan.walls)wallPart(w,Plan.rooms[w.b>=0&&w.b!==5?w.b:w.a][4]);
  const entry=gates.find(g=>g.portal===Plan.entrance);
  return {parts,gates,entry,byRoom};
}

// Search *inside* one room at a time. A room edge is only crossed by
// the explicit, centred approach -> threshold -> exit sequence below.
function navigatorFor(blocks){
  const radius=.4;
  const clear=(x,z)=>!blocks.some(([a,b,c,d])=>x>a-radius&&x<c+radius&&z>b-radius&&z<d+radius);
  function valid(x,z){
    const room=Plan.roomAt(x,z);
    if(room<0)return false;
    const [l,t,r,b]=Plan.rooms[room];
    return x>=l+.485&&z>=t+.485&&x<=r-.485&&z<=b-.485&&clear(x,z);
  }
  function straight(a,b){
    const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.04));
    for(let i=0;i<=n;i++)if(!valid(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;
    return true;
  }
  const stride=163,grid=Array.from({length:81*stride},(_,i)=>[i%stride/8,Math.floor(i/stride)/8]);
  const open=grid.map(p=>valid(...p));
  function nearest([x,z]){
    let best=-1,min=.35;
    for(let j=Math.round(z*8)-3;j<=Math.round(z*8)+3;j++)
      for(let i=Math.round(x*8)-3;i<=Math.round(x*8)+3;i++){
        const k=j*stride+i;
        if(!open[k])continue;
        const d=(x-i/8)**2+(z-j/8)**2;
        if(d<min&&straight([x,z],grid[k])){min=d;best=k}
      }
    return best;
  }
  function local(a,b){
    if(straight(a,b))return [b];
    const from=nearest(a),dest=nearest(b);
    if(from<0||dest<0)return null;
    const queue=[from],prev=new Int32Array(grid.length).fill(-1);prev[from]=from;
    for(let j=0;j<queue.length;j++){
      const i=queue[j];if(i===dest)break;
      for(let k of [i-1,i+1,i-stride,i+stride])if(open[k]&&prev[k]===-1){prev[k]=i;queue.push(k)}
    }
    if(prev[dest]===-1)return null;
    const raw=[b];for(let i=dest;i!==from;i=prev[i])raw.push(grid[i]);raw.push(grid[from]);
    const pts=[];let current=a;
    for(let i=raw.length-1;i>=0;){
      let k=0;while(k<i&&!straight(current,raw[k]))k++;
      if(!straight(current,raw[k]))return null;
      pts.push(current=raw[k]);i=k-1;
    }return pts;
  }
  function path(a,b){
    if(!valid(...a)||!valid(...b))return null;
    const end=Plan.roomAt(...b),start=Plan.roomAt(...a),queue=[[start,[]]],seen=new Set([start]);
    for(const [room,route] of queue){
      if(room===end){
        const result=[];let from=start;
        for(const portal of route){
          const to=portal.a===from?portal.b:portal.a;
          const enter=portal.approach(from),exit=portal.approach(to),legs=local(a,enter);
          if(!legs)return null;
          result.push(...legs,{portal,exit});
          a=exit;from=to;
        }
        const last=local(a,b);
        return last&&result.concat(last);
      }
      for(const portal of Plan.portals){
        const next=portal.a===room?portal.b:portal.b===room?portal.a:-1;
        if(next>=0&&!seen.has(next)){seen.add(next);queue.push([next,route.concat(portal)])}
      }
    }
    return null;
  }
  return {valid,straight,clear,path};
}
