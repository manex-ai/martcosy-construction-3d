/* Ruwa residence study. All dimensions describe the illustration, not construction plans.
   Geometry is shared by the WebGL and canvas renderers. Y is up and +Z is the garden. */
import * as T from './vendor/three.module.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const $=selector=>document.querySelector(selector);
const TAU=2*Math.PI;
const palettes={
 earth:0x413a32, soil:0x66503e, rock:0x27292a, graphite:0x22282c, grass:0x606940,
 slab:0xe0dace, plaster:0xf2ece0, cement:0xb4afa5, base:0x9d998f, pave:0xada89d,
 oak:0x9f5c33, teak:0x693f29, pine:0xd89652, metal:0x282725, black:0x131b23,
 glass:0x375364, window:0x6e8a99, gold:0xffbd5f, light:0xffdea0, warm:0xe89a4c,
 seat:0xd4b995, stone:0xa2937d, leaf:0x7c863d, fern:0x35482b, rail:0x8ca8b4,
 brick:0xb7603f, steel:0x645346, shadow:0x101a1a, orange:0xff752e, water:0x477879,
 zinc:0x38434b, seam:0x687681, clay:0xcc6845, mortar:0xe7b999, sand:0xe6c8a2, slate:0x434e5c, ivory:0xf5ebda, coal:0x262c37, bronze:0xbe7954, walnut:0x773f2e, darkroof:0x2b3039
};
function preferences(){
 const selected=key=>document.querySelector('[data-'+key+'][aria-pressed=true]').dataset[key];
 return {floors:Number(selected('floors')),roof:selected('roof'),finish:selected('finish')};
}
function design({floors,roof,finish}){
 const single=floors===1;
 const pitched=roof==='pitched';
 const wall={sand:'sand',brick:'clay',slate:'slate'}[finish];
 const boxes=[];
 let seed=9443;
 function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
 // mode 0 = structural, 1 = finishes, 2 = foundation only, 3 = shell only, 4 = ground slab onward
 const add=(level,mode,material,x,y,z,w,h,d,shade=1,geometry='box',a=0,b=0,c=0)=>{
   boxes.push({level,mode,material,x,y,z,w,h,d,shade,geometry,a,b,c});
 };
 const base=(m,...args)=>add(0,0,m,...args),garden=(m,...args)=>add(0,1,m,...args);
 base('rock',0,-.82,0,20.45,.4,14.45);
 base('earth',0,-.37,0,20.41,.52,14.41);
 base('soil',0,-.105,0,20.4,.12,14.4);
 garden('grass',0,-.035,0,20.39,.09,14.39);
 // Perimeter and strip footings, bars and pads
 const cols=[-7.4,-3.68,.25,3.32,6.25],rows=[-4.98,-1.5,2.08];
 for(const x of cols){
  for(const z of rows){
   base('base',x,.128,z,1.18,.28,1.16);
   base('cement',x,.44,z,.48,.66,.48);
   for(let i=0;i<4;i++){
    add(0,2,'steel',x+(i%2?.14:-.14),.96,z+(i<2?.14:-.14),.038,1.03,.038);
   }
  }
  base('cement',x,.41,-1.45,.34,.47,7.45);
  for(let n=0;n<2;n++)add(0,2,'steel',x+(n?.1:-.1),.7,-1.45,.032,.032,7.45);
 }
 for(const z of rows) {
  base('cement',-.58,.41,z,13.9,.47,.34);
  for(let n=0;n<2;n++)add(0,2,'steel',-.58,.71,z+(n?.1:-.1),13.9,.025,.03);
 }
 for(let i=0;i<=11;i++)add(0,2,'steel',-7.35+i*1.22,.54,3.15,.04,1.16,.04);
 add(0,2,'oak',-.68,.92,3.15,13.94,.08,.08);
 add(0,4,'base',-.37,.57,-1.32,15.4,.65,8.17);
 add(0,4,'slab',-.3,.935,-1.21,16.34,.32,9.28);
 add(0,4,'cement',3.18,.77,3.57,5.15,.36,1.21);
 for(let i=0;i<7;i++){
   const y=1.09-i*.154,z=3.73+i*.45;
   add(0,4,'base',3.18,(y-.15)/2,z,4.73,y-.15,.46);
   add(0,4,'pave',3.18,y-.082,z,4.85,.16,.55);
   garden('gold',3.18,y-.148,z+.283,4.6,.043,.05);
 }
 for(let i=0;i<9;i++)garden('pave',-8.86,.053,6.25-1.15*i,1.54,.11,.97,.87+rnd()*.17);
 for(let i=0;i<8;i++)garden('pave',-8.7+1.14*i,.046,5.85,1.02,.09,.83,.95+rnd()*.1);
 // Planters and a gravel strip
 for(const [x,z,w,d] of [[-3.65,4.29,8.3,1.28],[7.68,4.73,3.63,2.25],[8.67,-1.48,1.28,9.2],[-.25,-6.42,17,1.1]]){
   garden('graphite',x,.25,z,w,.5,d);
   garden('soil',x,.5,z,w-.15,.08,d-.15);
   const n=Math.ceil(Math.max(w,d)*1.4);
   for(let i=0;i<n;i++){
    const f=(i+.55)/n-.5,s=.32+rnd()*.4;
    let cx=x+(w>d?w*f:0),cz=z+(d>w?d*f:0);
    for(let j=0;j<3;j++){
      garden(rnd()>.6?'leaf':'fern',cx+(rnd()-.5)*.7,.61+rnd()*.18,cz+(rnd()-.5)*.6,s*(1.2+rnd()),s*(.86+rnd()*.78),s*1.37,.72+rnd()*.5,'shrub',0,rnd()*5,0);
    }
   }
 }
 function aloe(x,z,size){
  for(let j=0;j<15;j++){
   const phi=j*2.4,tilt=.24+j/14*.97,s=size*(.68+rnd()*.36);
   garden(j%4?'leaf':'fern',x+Math.sin(phi)*s*.34*Math.sin(tilt),.57+s*.5*Math.cos(tilt),z+Math.cos(phi)*s*.34*Math.sin(tilt),.115*s,s,.13*s,.69+rnd()*.44,'point',tilt,phi,0);
  }
 }
 aloe(-.15,4.36,1.72);aloe(7.05,5.26,1.65);aloe(-6.32,4.2,1.4);aloe(8.64,-2.4,1.7);
 // A holding wall, risers and concealed light strips at the entrance
 for(const x of [.62,5.75]){
   garden('graphite',x,.31,5.06,.25,.62,3.27);
   garden('stone',x,.65,5.06,.29,.07,3.37);
   for(let j=0;j<3;j++)garden('gold',x,.41,4.3+j*.98,.265,.075,.19);
 }
 // Floor plates and visible fascias
 function slab(level,x,y,z,w,d,top){
   add(level,0,'slab',x,y,z,w,.37,d);
   add(level,1,'oak',x,y-.204,z,w-.2,.05,d-.12);
   add(level,1,'metal',x,y-.24,z,w-.14,.025,d-.12);
   for(let i=0;i<8;i++)add(level,1,'oak',x,y-.25,z+d/2-.14-i*.147,w-.28,.05,.11,.83+rnd()*.26);
   for(let i=0;i<w/2;i++)add(level,1,'light',x-w/2+1.05+i*1.9,y-.282,z+d/2-.44,.13,.03,.13);
   if(top){
     add(level,1,'cement',x,y+.202,z,w-.28,.04,d-.28);
     for(const s of [-1,1]){
       add(level,1,'plaster',x,y+.24,z+s*(d/2-.095),w,.135,.19);
       add(level,1,'plaster',x+s*(w/2-.095),y+.24,z,.19,.135,d);
     }
     for(let i=0;i<4;i++)add(level,1,'base',x,y+.223,z-d/2+d*(.2+i*.2),w-.36,.008,.023);
   }
 }
 slab(2,-.36,4.31,-1,16.64,9.6,single&&!pitched);
 if(!single) slab(4,1.93,7.73,-.88,12.13,10,!pitched);
 // A pair of standing-seam roof planes with fitted gables, ridge cap and eave trims.
 if(pitched){
   const level=single?2:4,cx=single?-.38:1.91,cy=single?4.53:7.96,cz=-.92;
   const w=single?16.95:12.58,run=5.18,rise=2.34;
   const slope=Math.atan2(rise,run),length=Math.hypot(run,rise);
   const metal=finish==='brick'?'darkroof':finish==='slate'?'slate':'zinc';
   const roofPart=(...a)=>add(level,0,...a);
   for(const side of [-1,1]){
     roofPart(metal,cx,cy+rise/2,cz+side*run/2,w,.148,length,1,'box',slope*side);
     roofPart('black',cx,cy-.012,cz+side*run,w+.04,.19,.1);
     const bays=Math.round(w/.6);
     for(let i=0;i<=bays;i++){
       roofPart('seam',cx-w/2+i*w/bays,cy+.079+rise/2,cz+side*(run/2+.038),.034,.049,length,1,'box',slope*side);
     }
     for(let i=0;i<32;i++){
       const h=(rise-.14)/32;
       roofPart(wall,cx+side*(w/2-.53),cy+(i+.5)*h,cz,.2,h+.004,2*run*(1-(i+.48)/32)*.96,i%2?.93:1);
     }
   }
   roofPart('graphite',cx,cy+rise+.08,cz,w+.085,.16,.21);
 }
 slab(2,-6.45,4.45,-1.18,4.94,9.78,true);
 // Low roof screen over the left-hand wing
 for(let i=0;i<11;i++)add(2,1,'teak',-8.28+i*.39,4.83,-.86,.13,.29,7.57);
 for(const z of [-4.4,2.65])add(2,1,'black',-6.36,4.7,z,4.2,.16,.15);
 // Front, side and rear glazing as thin panels in a steel frame
 function curtain(level,y,x1,z1,x2,z2,n){
  const w=(x2-x1)/n,d=(z2-z1)/n,side=Math.abs(w)<.05;
  for(let i=0;i<=n;i++){
   const x=x1+i*w,z=z1+i*d;
   add(level,1,'black',x,y+1.5,z,.103,3.01,.103);
   if(i<n){
    add(level,1,'glass',x+w/2,y+1.49,z+d/2,side?.04:Math.abs(w)-.05,2.91,side?Math.abs(d)-.05:.04,.75+.35*rnd());
   }
  }
  for(const h of [.052,2.95])add(level,1,'black',(x1+x2)/2,y+h,(z1+z2)/2,side?.12:Math.abs(x2-x1),.09,side?Math.abs(z2-z1):.12);
 }
 for(let floor=0;floor<floors;floor++){
  const L=1+floor*2,y=floor?4.5:1.1,left=floor?-3.68:-7.4;
  const fit=(m,...a)=>add(L,1,m,...a),raw=(m,...a)=>add(L,3,m,...a);
  for(const x of cols){
   if(x<left)continue;
   for(const z of rows){
    add(L,0,'cement',x,y+1.51,z,.29,3.02,.29);
    if(z===2.08||x===6.25||x===left)fit('black',x,y+1.51,z,.31,3.03,.31);
   }
   add(L,0,'cement',x,y+2.91,-1.45,.35,.23,7.4);
  }
  add(L,0,'cement',(left+6.25)/2,y+2.9,-4.98,6.25-left,.24,.32);
  // Floor-to-ceiling walls and partitions remain exposed in the exploded study.
  fit('plaster',(left+6.25)/2,y+1.5,-5.02,6.25-left,3,.24);
  fit('plaster',-.22,y+1.48,-3.4,.15,2.96,3.2);
  fit('plaster',2.95,y+1.46,-1.67,6.55,2.92,.2);
  fit('oak',3.09,y+1.44,-1.52,2.48,2.86,.12);
  fit('graphite',3.09,y+1.56,-1.43,1.79,.97,.11);
  fit('oak',left+1.37,y+1.48,-1.55,2.7,2.98,.23);
  fit('plaster',left,y+1.49,-3.23,.25,2.98,3.53);
  fit('stone',6.18,y+1.5,-3.8,.24,2.99,2.4);
  for(let j=0;j<(floor?4:6);j++){
   const wx=left+2.16+j*1.78;
   fit('metal',wx,y+1.6,-5.16,1.39,1.96,.1);
   fit('window',wx,y+1.6,-5.221,1.27,1.82,.025);
   fit('graphite',wx,y+1.6,-5.246,.075,1.85,.05);
   fit('slab',wx,y+.54,-5.25,1.59,.14,.36);
  }
  fit('stone',left+1.16,y+1.5,-4.97,2.1,2.99,.33);
  for(let j=0;j<19;j++)fit('oak',left+.1+j*.14,y+1.5,-5.21,.068,3,.15,.83+.34*rnd());
  for(let i=0;i<12;i++) fit('oak',6.47,y+1.49,-4.83+i*.175,.16,3,.086,.86+.26*rnd());
  curtain(L,y,left,2.25,6.48,2.25,floor?7:10);
  curtain(L,y,6.48,2.25,6.48,-3.02,4);
  curtain(L,y,left,-1.5,left,2.25,3);
  for(let j=0;j<7;j++)fit('teak',left+1.72+j*.153,y+1.5,2.5,.08,3,.3,.95+rnd()*.25);
  for(let j=0;j<7;j++)fit('oak',6.71,y+1.5,-.88+j*.15,.35,3,.077,.8+rnd()*.4);
  // Stone chimney, repeated in each storey to let the levels lift apart.
  add(L,0,'base',7.57,y+1.64,-1.59,1.26,3.48,1.65);
  const top=floor===floors-1, high=top?(pitched?6.17:4.21):3.38;
  fit('stone',7.61,y+high/2,-1.59,1.36,high,1.8);
  for(let j=0;j<Math.floor(high/.26);j++)for(let k=0;k<3;k++){
   const c=.61+rnd()*.55;
   fit('stone',7.16+k*.46,y+.125+j*.26,-.68,.446,.237,.1,c);
   fit('stone',8.298,y+.125+j*.26,-2.2+k*.6,.11,.24,.58,c);
  }
  // Broad, interchangeable rainscreen panels make the selected finish visible from the garden.
  const panelX=floor?-2.88:-3.65;
  fit(wall,panelX,y+1.51,2.406,1.55,3.01,.21);
  fit('metal',panelX-.788,y+1.51,2.45,.044,3.015,.182);
  if(finish==='brick'){
    for(let j=0;j<17;j++){
      fit('mortar',panelX,y+.15+j*.176,2.516,1.55,.012,.017);
      for(let i=0;i<4;i++)fit('mortar',panelX-.728+i*.384+(j%2)*.19,y+.075+j*.176,2.516,.012,.162,.017);
    }
  }else{
    for(let n=0;n<4;n++)fit('graphite',panelX,y+.59+n*.6,2.517,1.55,.014,.012);
  }
  // Furnishings behind the glass
  fit('pave',3.3,y+.035,.31,4.85,.045,2.97);
  fit('teak',3.2,y+.27,.01,2.03,.42,.99);
  fit('seat',3.1,y+.28,1.36,3.66,.5,.92);
  fit('seat',3.1,y+.7,1.79,3.66,.54,.22);
  for(let i=0;i<3;i++)fit('plaster',1.96+i*1.15,y+.575,1.39,1.08,.17,.61);
  fit('oak',-1.57,y+.72,.24,1.95,.11,1);
  for(const x of [-2.27,-.87])for(const z of [-.1,.56])fit('metal',x,y+.34,z,.076,.71,.076);
  for(const x of [-2.17,-1.01,4.66]){
   fit('black',x,y+2.5,.43,.029,.9,.029);
   fit('light',x,y+1.95,.43,.42,.28,.42,1,'point');
  }
  // Masonry before cladding
  for(const x of [left+1.4,2.05])for(let j=0;j<9;j++)raw('brick',x,y+.15+j*.316,-4.97,2.64,.295,.24,.82+rnd()*.18);
  for(let j=0;j<7;j++)raw('brick',6.27,y+.15+j*.31,-3.48,.27,.285,2.5,.85+rnd()*.24);
  raw('brick',-.4,y+1.2,-1.49,3.4,2.4,.18);
 }
 add(single?1:3,1,'graphite',7.59,(single?5.4:8.8)+(pitched?1.96:0),-1.59,1.54,.16,2.02);
 // Scaffolding and masonry are removed when the facade is fitted.
 for(let j=0;j<3;j++){
  const z=-3.92+j*1.41;
  for(const x of [8.49,9.35])add(0,3,'steel',x,single?2.49:4.18,z,.055,single?5.08:8.5,.055);
  for(let t=0;t<(single?3:5);t++)add(0,3,'steel',8.92,.84+1.72*t,z,.94,.055,.06);
 }
 for(let j=0;j<(single?3:5);j++){
  const y=.89+j*1.72;
  add(0,3,'oak',8.9,y,-2.51,.85,.093,3.07);
  add(0,3,'steel',9.35,y+.82,-2.51,.055,.05,3);
  for(let t=0;t<2;t++)add(0,3,'steel',9.4,y+.86,-3.2+t*1.4,.049,2.19,.049,t?.91:1,'box',t?.69:-.69);
 }
 for(let i=0;i<6;i++){
   add(0,3,'brick',-5.76,1.272+i*.322,2.08,2.98,.3,.29,.93+i%2*.12);
   add(0,3,'brick',4.78,1.268+i*.32,2.05,2.65,.3,.285,.92+i%2*.11);
 }
 for(let i=0;i<4;i++)add(0,3,'brick',-3+i*.5,.3,4.65,.44,.56,1.07,.9+i*.04);
 for(let i=0;i<6;i++)add(0,3,'steel',-.65+i*1.22,single?4.75:8.17,-5,.05,.57,.05);
 if(!single){
 // Frameless balcony
 for(let i=0;i<9;i++)add(3,1,'rail',-3.12+i*1.265,5.04,3.64,1.254,1.1,.044);
 add(3,1,'metal',1.94,5.61,3.64,11.39,.045,.047);
 for(let j=0;j<3;j++)add(3,1,'rail',7.623,5.04,3.01-j*1.19,.038,1.1,1.18);
 add(3,1,'metal',7.623,5.61,1.846,.043,.045,3.57);
 }
 // Entrance canopy to the left, timber pivot door
 for(let i=0;i<3;i++)add(1,1,'teak',-6.53+i*.45,2.48,2.35,.44,2.83,.13,.86+rnd()*.3);
 add(1,1,'metal',-5.64,2.39,2.51,.052,1.29,.052);
 for(let j=0;j<5;j++)add(0,1,'cement',-6.1,.98-j*.19,3.67+j*.31,2.25,.195,.35);
 for(const [x,z] of [[-7,2.67],[-5,2.67],[.3,2.67],[6.5,2.67]])add(0,1,'warm',x,1.14,z,.2,.08,.2);
 const finishes={
  sand:{stone:'stone',plaster:'ivory'},
  brick:{stone:'clay',plaster:'sand',oak:'walnut',slab:'ivory',teak:'coal'},
  slate:{stone:'slate',plaster:'graphite',slab:'slate',teak:'bronze',oak:'pine',rail:'window'}
 }[finish];
 for(const part of boxes){
  if(part.level>0&&part.material in finishes)part.material=finishes[part.material];
 }
 return boxes;
}
const present=(mode,s,level)=>s===0 ? level===0 && (mode===0 || mode===2) : mode===0 || (mode===1&&s>=2)||(mode===2&&s===0)||(mode===3&&s===1)||(mode===4&&s>0);
function webgl(canvas,box,gl){
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setClearColor(0,0);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,130);
 const sky=new T.HemisphereLight(0xfff7ed,0xb2c1d7,1.76);
 scene.add(sky);
 const sun=new T.DirectionalLight(0xffe8cd,2.33);
 sun.position.set(-13,21,9);sun.castShadow=true;
 sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{near:.4,far:62,left:-17,right:17,bottom:-13,top:18});
 sun.shadow.normalBias=.018;sun.shadow.bias=-.00035;sun.shadow.camera.updateProjectionMatrix();
 scene.add(sun);
 const edge=new T.DirectionalLight(0xbad8ff,1.25);edge.position.set(9,6,-16);scene.add(edge);
 const shapes={box:new T.BoxGeometry(1,1,1),shrub:new T.IcosahedronGeometry(.5,0),point:new T.ConeGeometry(.6,1,5)};
 const mats={
   solid:new T.MeshStandardMaterial({roughness:.8,metalness:.025,flatShading:true}),
   glass:new T.MeshPhysicalMaterial({color:0xbadcec,roughness:.16,metalness:.06,transparent:true,opacity:.41,depthWrite:false,side:T.DoubleSide,clearcoat:.8}),
   rail:new T.MeshPhongMaterial({color:0xd4e7ff,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide}),
   glow:new T.MeshBasicMaterial()
 };
 const groups=new Map();
 const tmp=new T.Object3D(),color=new T.Color();
 function rebuild(parts){
 groups.forEach(({mesh})=>{scene.remove(mesh);mesh.dispose()});
 groups.clear();
 parts.forEach(part=>{
   const {level,mode,geometry,material}=part;
   const style=['gold','warm','light'].includes(material)?'glow':(['glass','rail'].includes(material)?material:'solid');
   const key=[level,mode,geometry,style].join('/');
   if(!groups.has(key))groups.set(key,{level,mode,geometry,style,items:[]});
   groups.get(key).items.push(part);
 });
 groups.forEach(g=>{
   const {geometry,style,items}=g;
   const mesh=new T.InstancedMesh(shapes[geometry],mats[style],items.length);
   mesh.castShadow=mesh.receiveShadow=style==='solid';mesh.frustumCulled=false;
   items.forEach(({x,y,z,w,h,d,a,b,c,shade,material},i)=>{
     tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(a,b,c,'YXZ');tmp.updateMatrix();
     mesh.setMatrixAt(i,tmp.matrix);
     color.setHex(palettes[material]).multiplyScalar(shade);mesh.setColorAt(i,color);
   });
   mesh.instanceMatrix.needsUpdate=true;
   g.mesh=mesh;
   scene.add(mesh);
 });
 oldStage=-1;
 }
 // The soft study shadow grounds the site section without an opaque environment.
 const stamp=document.createElement('canvas');stamp.width=stamp.height=128;
 const pen=stamp.getContext('2d'),grad=pen.createRadialGradient(64,64,0,64,64,64);
 grad.addColorStop(0,'#000d');grad.addColorStop(.52,'#0008');grad.addColorStop(1,'#0000');pen.fillStyle=grad;pen.fillRect(0,0,128,128);
 const sh=new T.Mesh(new T.PlaneGeometry(33,24),new T.MeshBasicMaterial({map:new T.CanvasTexture(stamp),transparent:true,depthWrite:false}));
 sh.rotation.x=-Math.PI/2;sh.position.y=-1.5;scene.add(sh);
 renderer.shadowMap.autoUpdate=false;
 let oldStage=-1,priorLift=-1;
 rebuild(box);
 return {
  rebuild,
  size(w,h,dpr){renderer.setPixelRatio(dpr);renderer.setSize(w,h,false)},
  render({yaw,pitch,zoom,stage,lift,aim,width,height,ratio,buffer}){
   const hh=height/zoom*.5;
   camera.left=-hh*ratio;camera.right=hh*ratio;
   camera.top=hh+buffer/zoom;camera.bottom=-hh+buffer/zoom;
   camera.position.set(50*Math.sin(yaw)*Math.cos(pitch),aim+50*Math.sin(pitch),50*Math.cos(yaw)*Math.cos(pitch));
   camera.lookAt(0,aim,0);camera.updateProjectionMatrix();
   groups.forEach(({mesh,level,mode})=>{
     mesh.visible=present(mode,stage,level);
     mesh.position.y=level*lift;
   });
   if(oldStage!==stage||priorLift!==lift){renderer.shadowMap.needsUpdate=true;oldStage=stage;priorLift=lift}
   renderer.render(scene,camera);
  }
 };
}
// Depth-tested software rendering for browsers without hardware 3D.
// Vertices, stage offsets, light and orbit are shared with the WebGL study.
function software(canvas,boxes){
 const pen=canvas.getContext('2d',{alpha:true});
 const surface=document.createElement('canvas'),ctx=surface.getContext('2d');
 const light=new T.Vector3(-13,21,9).normalize();
 const shapes={box:new T.BoxGeometry(),point:new T.ConeGeometry(.6,1,5),shrub:new T.IcosahedronGeometry(.5,0)};
 let parts;
 function rebuild(list){
 parts=list.map(part=>{
  const {x,y,z,w,h,d,a,b,c,material,shade,geometry}=part;
  const shape=shapes[geometry],obj=new T.Object3D();
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(a,b,c,'YXZ');obj.updateMatrix();
  const verts=[],faces=[],normalMat=new T.Matrix3().getNormalMatrix(obj.matrix);
  const {position,normal}=shape.attributes;
  const base=palettes[material],isGlass=material==='glass'||material==='rail';
  const lit=['light','gold','warm'].includes(material);
  const vertex=n=>shape.index?shape.index.getX(n):n;
  for(let i=0;i<position.count;i++)verts.push(new T.Vector3().fromBufferAttribute(position,i).applyMatrix4(obj.matrix));
  for(let i=0;i<(shape.index?.count||position.count);i+=3){
   const ia=vertex(i),ib=vertex(i+1),ic=vertex(i+2);
   const n=new T.Vector3().fromBufferAttribute(normal,ia).applyMatrix3(normalMat).normalize();
   const sun=Math.max(0,n.dot(light)),sky=.58+n.y*.17;
   const q=Math.sqrt(shade);
   const shadeOf=(bit,amp)=>clamp(Math.round(((base>>bit)&255)*q*(lit?1:amp)),0,255);
   const rgb=0xff000000|shadeOf(16,sky+.42*sun+.04)|shadeOf(8,sky+.395*sun+.065)<<8|shadeOf(0,sky+.35*sun+.105)<<16;
   faces.push([ia,ib,ic,rgb,lit]);
  }
  return {level:part.level,mode:part.mode,verts,faces,isGlass,proj:new Float32Array(verts.length*3)};
 }).sort((a,b)=>a.isGlass-b.isGlass);
 priorStage=-1;
 }
 const makeView=(yaw,pitch)=>{
  const c=Math.cos(yaw),s=Math.sin(yaw),v=Math.cos(pitch),t=Math.sin(pitch);
  return [[c,0,-s],[s*t,-v,c*t],[s*v,t,c*v]];
 };
 const sunAxes=makeView(Math.atan2(light.x,light.z),Math.asin(light.y)),sn=512,sq=sn/35;
 const shadow=new Float32Array(sn*sn);
 let depth,picture,colors,scale=1,priorStage=-1,priorLift=-1;
 function draw(axes,stage,lift,aim,w,h,k,buffer,zbuf,pixels){
  const [u,v,n]=axes,cx=w/2,cy=h/2+buffer;
  zbuf.fill(-1e3);
  if(pixels)pixels.fill(0);
  for(const {level,mode,verts,proj,faces,isGlass} of parts){
   if(!present(mode,stage,level)||(!pixels&&isGlass))continue;
   const off=level*lift-aim;
   let m=0;
   for(const p of verts){
    const x=p.x,y=p.y+off,z=p.z;
    proj[m++]=cx+(x*u[0]+y*u[1]+z*u[2])*k;
    proj[m++]=cy+(x*v[0]+y*v[1]+z*v[2])*k;
    proj[m++]=x*n[0]+y*n[1]+z*n[2];
   }
   for(const face of faces){
    let a=face[0]*3,b=face[1]*3,c=face[2]*3;
    const dx=proj[b]-proj[a],dy=proj[b+1]-proj[a+1],dz=proj[b+2]-proj[a+2],ex=proj[c]-proj[a],ey=proj[c+1]-proj[a+1],ez=proj[c+2]-proj[a+2];
    const det=dx*ey-dy*ex;
    if(det>=-.0001)continue;
    const zx=(dz*ey-ez*dy)/det,zy=(ez*dx-dz*ex)/det;
    if(proj[a+1]>proj[b+1]){let tmp=a;a=b;b=tmp}
    if(proj[a+1]>proj[c+1]){let tmp=a;a=c;c=tmp}
    if(proj[b+1]>proj[c+1]){let tmp=b;b=c;c=tmp}
    const ax=proj[a],ay=proj[a+1],az=proj[a+2],bx=proj[b],by=proj[b+1],cx1=proj[c],cy1=proj[c+1];
    const y0=Math.max(0,Math.ceil(ay)),y1=Math.min(h,Math.ceil(cy1));
    const ac=(cx1-ax)/(cy1-ay),ab=(bx-ax)/(by-ay||1),bc=(cx1-bx)/(cy1-by||1);
    const color=face[3];
    for(let j=y0;j<y1;j++){
     const x1=ax+(j-ay)*ac,x2=j<by?ax+(j-ay)*ab:bx+(j-by)*bc;
     const lo=Math.max(0,Math.ceil(Math.min(x1,x2))),hi=Math.min(w,Math.ceil(Math.max(x1,x2)));
     let z=az+zy*(j-ay)+zx*(lo-ax);
     for(let idx=j*w+lo,end=j*w+hi;idx<end;idx++,z+=zx){
      if(z<=zbuf[idx])continue;
      if(!isGlass)zbuf[idx]=z;
      if(pixels){
       if(isGlass&&pixels[idx]){
        const was=pixels[idx];
        pixels[idx]=0xff000000|(((was&0xfefefe)>>>1)+((color&0xfefefe)>>>1));
       }else pixels[idx]=color;
      }
     }
    }
   }
  }
 }
 function shadeScene(axes,aim,w,h,k,buffer){
  // Map the camera's depth buffer to the sun's coordinate system.
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const [u,v,n]=sunAxes.map(vec=>[dot(vec,axes[0])/k,dot(vec,axes[1])/k,dot(vec,axes[2]),vec[1]*(aim-4)]);
  for(let j=1;j<h-1;j++){
   const y=j-h/2-buffer,uy=y*u[1]+u[3],vy=y*v[1]+v[3],ny=y*n[1]+n[3];
   for(let i=1,idx=j*w+1;i<w-1;i++,idx++){
    const z=depth[idx];if(z< -200)continue;
    const x=i-w/2;
    const sx=Math.round(sn/2+sq*(x*u[0]+z*u[2]+uy)),sy=Math.round(sn/2+sq*(x*v[0]+z*v[2]+vy));
    const sz=x*n[0]+z*n[2]+ny,si=sy*sn+sx;
    let f=1;
    if(shadow[si]-sz>.16)f-=.18;
    if(shadow[si+1]-sz>.22)f-=.065;
    if(shadow[si+sn]-sz>.21)f-=.065;
    if(depth[idx-1]-z>.35||depth[idx+1]-z>.35||depth[idx-w]-z>.35||depth[idx+w]-z>.35)f*=.82;
    const col=colors[idx];
    if(f<1&&((col&255)<250||((col>>8)&255)<148))colors[idx]=0xff000000|((col&255)*f)|(((col>>8)&255)*f)<<8|(((col>>16)&255)*(f+.045))<<16;
   }
  }
 }
 let timer,latest;
 function paint(state,still){
  const {yaw,pitch,zoom,stage,lift,aim,width,height,buffer}=state;
  const q=Math.min(still?Math.max(scale,1.55):1,Math.sqrt((still?2300000:510000)/(width*height)));
  const w=Math.round(width*q),h=Math.round(height*q);
  if(!picture||picture.width!==w||picture.height!==h){
   surface.width=w;surface.height=h;picture=ctx.createImageData(w,h);
   colors=new Uint32Array(picture.data.buffer);depth=new Float32Array(w*h);
  }
  const axes=makeView(yaw,pitch);
  if(stage!==priorStage||lift!==priorLift){
   draw(sunAxes,stage,lift,4,sn,sn,sq,0,shadow,null);
   priorStage=stage;priorLift=lift;
  }
  draw(axes,stage,lift,aim,w,h,zoom*q,buffer*q,depth,colors);
  shadeScene(axes,aim,w,h,zoom*q,buffer*q);
  ctx.putImageData(picture,0,0);
  pen.clearRect(0,0,width,height);
  pen.imageSmoothingQuality=still?'high':'low';
  pen.drawImage(surface,0,0,width,height);
 }
 rebuild(boxes);
 return {
  rebuild,
  size(w,h,dpr){scale=dpr;canvas.width=w*dpr;canvas.height=h*dpr;pen.setTransform(dpr,0,0,dpr,0,0)},
  render(state){latest=state;clearTimeout(timer);paint(state,false);timer=setTimeout(()=>paint(latest,true),190)}
 };
}
export function start(){
 const host=$('#render'),viewer=$('#viewer'),auto=$('#rotate');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');
 let config=preferences();
 const geometry=design(config);
 let engine;
 try{
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(gl)engine=webgl(canvas,geometry,gl);
 }catch(e){console.warn('Using the canvas model',e)}
 if(!engine){canvas=document.createElement('canvas');engine=software(canvas,geometry)}
 host.append(canvas);
 let width=0,height=0,mult=1,visible=true,last=0,frame=0,turn=false,stage=2;
 const baseYaw=.64,baseTilt=.33;
 let yaw=baseYaw,pitch=baseTilt,lift=0,aim=3.35,goalLift=0,goalAim=3.35,goalPitch=pitch;
 const sharedView=new URL(location.href).searchParams.has('design');
 const pointers=new Map();
 let distance=0;
 function size(){
  width=Math.max(1,Math.round(host.clientWidth));height=Math.max(1,Math.round(host.clientHeight));
  engine.size(width,height,Math.min(1.7,window.devicePixelRatio||1));
  redraw();
 }
 function render(time){
  frame=0;if(!visible)return;
  const dt=Math.max(.001,Math.min(.045,(time-last)/1000));last=time;
  if(turn)yaw+=dt*.134;
  const f=reduced.matches?1:1-Math.exp(-dt*7);
  const approach=(a,b)=>Math.abs(a-b)<.002?b:a+(b-a)*f;
  lift=approach(lift,goalLift);aim=approach(aim,goalAim);pitch=approach(pitch,goalPitch);
  const slim=width<650;
  const usable=Math.max(100,height-(slim?73:78));
  const radius=12.56;
  const heightBound=(houseHeight()+lift*2*config.floors)*Math.cos(pitch)+radius*2*Math.sin(pitch);
  const zoom=mult*Math.min(width/26.1,usable/Math.min(32,Math.max(14,heightBound*.98)));
  engine.render({yaw,pitch,zoom,stage,lift,aim,width,height,ratio:width/height,buffer:slim?-17:-24});
  if(!$('#model-loader').hidden)$('#model-loader').hidden=true;
  if(turn||lift!==goalLift||aim!==goalAim||pitch!==goalPitch)redraw();
 }
 function redraw(){if(!frame&&visible)frame=requestAnimationFrame(render)}
 function setTurn(v){turn=v;auto.setAttribute('aria-pressed',String(v));redraw()}
 const stages=[...document.querySelectorAll('[data-stage]')];
 function houseHeight(){return (config.floors===1?5.5:8.9)+(config.roof==='pitched'?2:0)}
 function choose(i,keepCamera=false){
   stage=i;
   stages.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
   goalLift=i===3?(config.floors===1?2.75:1.67):0;
   goalAim=i===0?.03:houseHeight()*.45-.65+goalLift*config.floors;
   if(!keepCamera){
     goalPitch=i===0?.74:i===3?.33:i===1?.41:baseTilt;
     mult=1;
   }
   redraw();
 }
 function zoom(change){mult=clamp(mult*change,.65,2.42);redraw()}
 function orbit(x,y){
  yaw-=x*.009;
  pitch=goalPitch=clamp(pitch+y*.007,.085,1.42);redraw();
 }
 function reset(){setTurn(false);yaw=baseYaw;choose(stage)}
 $('#model').addEventListener('stageview',e=>choose(e.detail));
 $('#model').addEventListener('redesign',()=>{
   config=preferences();
   engine.rebuild(design(config));
   choose(stage,true);
   if(!reduced.matches)canvas.animate([{opacity:.74},{opacity:1}],{duration:310});
 });
 choose(Number(document.querySelector('[data-stage][aria-pressed=true]').dataset.stage));
 // Shared links open directly at the saved stage, even with software rendering.
 lift=goalLift;aim=goalAim;pitch=goalPitch;
 $('#zoomin').onclick=()=>zoom(1.18);$('#zoomout').onclick=()=>zoom(1/1.18);
 $('#reset').onclick=reset;auto.onclick=()=>setTurn(!turn);
 function spacing(){
   const [a,b]=pointers.values();return Math.hypot(a[0]-b[0],a[1]-b[1]);
 }
 host.addEventListener('pointerdown',e=>{
  if(e.button!==0&&e.pointerType==='mouse')return;
  setTurn(false);host.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);
  if(pointers.size===2)distance=spacing();
 });
 host.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return;
  const [x,y]=pointers.get(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);
  if(pointers.size===2){const d=spacing();if(distance>3)zoom(d/distance);distance=d}
  else if(pointers.size===1)orbit(e.clientX-x,e.clientY-y);
 });
 for(const event of ['pointercancel','pointerup','lostpointercapture'])host.addEventListener(event,e=>pointers.delete(e.pointerId));
 host.addEventListener('wheel',e=>{
  if(!e.ctrlKey&&!$('#model').classList.contains('full'))return;
  e.preventDefault();zoom(Math.exp(-e.deltaY*.003));
 },{passive:false});
 host.addEventListener('keydown',e=>{
  const key=e.key;
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','=','Home'].includes(key))return;
  e.preventDefault();setTurn(false);
  if(key==='Home')reset();
  else if(key==='-'||key==='+'||key==='=')zoom(key==='-'?1/1.18:1.18);
  else orbit(key==='ArrowRight'?15:key==='ArrowLeft'?-15:0,key==='ArrowUp'?15:key==='ArrowDown'?-15:0);
 });
 new ResizeObserver(size).observe(host);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)redraw()}).observe(viewer);
 size();
 if(!reduced.matches&&!sharedView){
  yaw+=.285;
  let at,from=yaw,interrupted=false;
  const stop=()=>interrupted=true;
  $('#model').addEventListener('pointerdown',stop,{once:true});
  $('#model').addEventListener('keydown',stop,{once:true});
  function intro(t){
   if(interrupted||reduced.matches||turn)return;
   if(!at)at=t;
   const p=Math.min(1,(t-at)/1800);
   yaw=baseYaw+(from-baseYaw)*(1-p)**3;
   redraw();if(p<1)requestAnimationFrame(intro);
  }
  const entrance=new IntersectionObserver(([entry],o)=>{if(entry.isIntersecting){o.disconnect();requestAnimationFrame(intro)}},{threshold:.25});entrance.observe(viewer);
 }
}
