import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
function box(parent,name,size,pos,material,r=.003){const m=new THREE.Mesh(new RoundedBoxGeometry(...size,3,r),material);m.name=name;m.position.set(...pos);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
function rod(parent,name,a,b,r,material){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,start.distanceTo(end),24),material);m.position.copy(start).lerp(end,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),end.sub(start).normalize());m.name=name;parent.add(m);return m;}
export function createOutwardShirtRail(width,depth,height,wood,metal){
 const g=new THREE.Group();g.name='Outward shirt rail and example shirts';
 rod(g,'Wall-mounted outward shirt pole',[0,height,-depth/2+.012],[0,height,depth/2-.015],.012,metal);
 box(g,'Outward rail wall mounting plate',[.065,.065,.012],[0,height,-depth/2+.018],metal);
 rod(g,'Outward rail end stop',[0,height-.018,depth/2-.015],[0,height+.018,depth/2-.015],.016,metal);
 const half=Math.min(.21,(width-.06)/2),scale=half/.24;
 for(const [i,z]of [-.09,.005,.10].entries()){
  const hanger=new THREE.Group();hanger.name='Forward-facing shirt on hanger';hanger.position.set(0,height-.028,z);g.add(hanger);
  for(const [a,b]of [[[0,0,0],[-half*.72,-.09,0]],[[-half*.72,-.09,0],[half*.72,-.09,0]],[[half*.72,-.09,0],[0,0,0]]])rod(hanger,'Wood shirt hanger',a,b,.005,wood);
  rod(hanger,'Shirt hanger hook',[0,0,0],[0,.035,0],.003,metal);
  const points=[[-.035,-.025],[-.16,-.09],[-.24,-.23],[-.16,-.27],[-.14,-.19],[-.14,-.59],[.14,-.59],[.14,-.19],[.16,-.27],[.24,-.23],[.16,-.09],[.035,-.025]];
  const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x*scale,y)));
  const shirt=new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshStandardMaterial({color:['#aac2c9','#eee3cf','#94aaa0'][i],roughness:.97,side:THREE.DoubleSide}));
  shirt.name='Shirt facing out from wall';shirt.position.z=.006;shirt.castShadow=shirt.receiveShadow=true;hanger.add(shirt);
 }
 return g;
}
export function createHamperBay(width,depth,wood,metal,upperShelves=true){
 const g=new THREE.Group();g.name='Configuration 2 tilt-out hamper';
 const bottom=.2232,top=.97,front=depth/2+.012;
 box(g,'Hamper bottom shelf',[width-.03,.019,depth-.02],[0,bottom-.01,0],wood);
 box(g,'Hamper cabinet top',[width-.025,.025,depth],[0,top+.02,0],wood);
 const pivot=new THREE.Group();pivot.name='Tilt-out hamper hinged bin';pivot.position.set(0,bottom,front);g.add(pivot);
 const face=box(pivot,'Tilt-out hamper wood front',[width-.024,top-bottom,.022],[0,(top-bottom)/2,0],wood);
 rod(pivot,'Hamper horizontal pull',[-.065,top-bottom-.08,.041],[.065,top-bottom-.08,.041],.004,metal);
 for(const x of [-.065,.065])rod(pivot,'Hamper pull mount',[x,top-bottom-.08,.013],[x,top-bottom-.08,.041],.003,metal);
 const liner=new THREE.MeshStandardMaterial({color:'#c1b9a6',roughness:1,side:THREE.DoubleSide});
 const bw=width-.09,bh=.56,bd=depth-.085;
 box(pivot,'Removable hamper liner base',[bw,.018,bd],[0,.04,-bd/2-.015],liner);
 for(const x of [-bw/2,bw/2])box(pivot,'Hamper fabric liner side',[.008,bh,bd],[x,bh/2+.04,-bd/2-.015],liner);
 box(pivot,'Hamper fabric liner back',[bw,bh,.008],[0,bh/2+.04,-bd-.015],liner);
 for(const y of [.16,.38,.60])rod(pivot,'Hamper ventilation slot',[-bw/2+.025,y,.013],[bw/2-.025,y,.013],.002,metal);
 let open=true;
 g.userData.setOpen=value=>{open=Boolean(value);pivot.rotation.x=open?.45:0;g.userData.open=open;return open;};g.userData.toggle=()=>g.userData.setOpen(!open);g.userData.setOpen(true);
 pivot.traverse(o=>{if(o.isMesh)o.userData.closetHamper=g;});
 if(upperShelves)for(const y of [1.26,1.65,2.02])box(g,'Hamper bay upper folded-storage shelf',[width-.03,.019,depth-.015],[0,y,0],wood);
 return g;
}
export function createRewearBay(width,depth,wood,metal,outward=false){
 const g=new THREE.Group();g.name='Configuration 2 wear-again station';
 const saddleWidth=width-.07,r=.0762,cy=.98,cz=.045;
 // A six-inch-diameter half-round saddle avoids a sharp crease across draped pants.
 const pos=[],indices=[],nx=24,nt=40;
 for(let i=0;i<=nx;i++)for(let j=0;j<=nt;j++){const a=j/nt*Math.PI;pos.push(-saddleWidth/2+saddleWidth*i/nx,cy+r*Math.sin(a),cz+r*Math.cos(a));}
 for(let i=0;i<nx;i++)for(let j=0;j<nt;j++){const a=i*(nt+1)+j,b=a+nt+1;indices.push(a,b,a+1,a+1,b,b+1);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(indices);geo.computeVertexNormals();const mat=wood.clone();mat.side=THREE.DoubleSide;
 const saddle=new THREE.Mesh(geo,mat);saddle.name='Six-inch half-round wooden pants saddle';saddle.castShadow=saddle.receiveShadow=true;g.add(saddle);
 for(const x of [-saddleWidth/2,saddleWidth/2]){const disk=new THREE.Mesh(new THREE.CircleGeometry(r,40,0,Math.PI),wood);disk.rotation.y=Math.PI/2;disk.position.set(x,cy,cz);g.add(disk);rod(g,'Pants saddle concealed support',[x,cy,-depth/2],[x,cy,cz],.009,metal);}
 if(outward)g.add(createOutwardShirtRail(width,depth,1.92,wood,metal));else{
 rod(g,'Short wear-again shirt hanging rod',[-width/2+.035,1.92,.09],[width/2-.035,1.92,.09],.012,metal);
 const shirtMat=new THREE.MeshStandardMaterial({color:'#aac2c9',roughness:.97,side:THREE.DoubleSide});
 for(const x of [-.105,.105]){
  const hanger=new THREE.Group();hanger.position.set(x,1.89,.09);hanger.rotation.y=Math.PI/2;g.add(hanger);
  for(const [a,b]of [[[0,0,0],[-.16,-.10,0]],[[-.16,-.10,0],[.16,-.10,0]],[[.16,-.10,0],[0,0,0]]])rod(hanger,'Wear-again wood hanger',a,b,.006,wood);
  rod(hanger,'Hanger hook',[0,0,0],[0,.04,0],.003,metal);
  const shape=new THREE.Shape([new THREE.Vector2(-.035,-.025),new THREE.Vector2(-.16,-.09),new THREE.Vector2(-.24,-.23),new THREE.Vector2(-.16,-.27),new THREE.Vector2(-.14,-.19),new THREE.Vector2(-.14,-.59),new THREE.Vector2(.14,-.59),new THREE.Vector2(.14,-.19),new THREE.Vector2(.16,-.27),new THREE.Vector2(.24,-.23),new THREE.Vector2(.16,-.09),new THREE.Vector2(.035,-.025)]);
  const shirt=new THREE.Mesh(new THREE.ShapeGeometry(shape),shirtMat);shirt.name='Shirt reserved to wear again';shirt.position.z=.006;hanger.add(shirt);
 }
 }
 const pants=new THREE.MeshStandardMaterial({color:'#797b7c',roughness:1,side:THREE.DoubleSide});
 for(const x of [-.10,-.025]){box(g,'Draped trouser leg',[.065,.43,.018],[x,cy-.205,cz+r+.009],pants,.006);box(g,'Trouser fold over rounded saddle',[.065,.015,r*2],[x,cy+r+.008,cz],pants,.006);}
 box(g,'Wear-again lower shoe shelf',[width-.03,.019,depth-.01],[0,.25,0],wood);
 return g;
}
export function createBackCornerStorage(wood,metal,lShaped=false){
 const g=new THREE.Group();g.name=lShaped?'Configuration 3 L-shaped back-corner storage':'Configuration 2 back-corner storage beside mirror';
 const left=-3.08,right=-2.15,front=1.62,back=1.94,bottom=-.812+.2032,top=1.37;
 g.userData.bounds={left,right,front,back};
 const cx=(left+right)/2,cz=(front+back)/2,w=right-left,d=back-front;
 box(g,'Back-corner cabinet backing',[w,top-bottom,.018],[cx,(top+bottom)/2,back-.009],wood);
 for(const x of (lShaped?[left+.009]:[left+.009,right-.009]))box(g,'Back-corner cabinet side',[.018,top-bottom,d],[x,(top+bottom)/2,cz],wood);
 if(!lShaped)for(const y of [bottom,-.29,.05,.39,.73,1.07,top])box(g,'Back-corner folded-storage shelf',[w,.019,d],[cx,y,cz],wood);
 if(lShaped){
  // Return along plan-left wall (+X), joining the shortened A run at z=1.20.
  // Shared shelf heights and no partition at the elbow make continuous L shelves.
  const returnFront=1.20,returnBack=front,wall=-2.15,aisle=-2.13-.3556+.005;
  g.userData.returnBounds={left:aisle,right:wall,front:returnFront,back:returnBack};
  box(g,'L return wall backing',[.018,top-bottom,returnBack-returnFront],[wall-.009,(top+bottom)/2,(returnFront+returnBack)/2],wood);
  // One extruded outline per level eliminates the rounded butt joint at the elbow.
  const outline=new THREE.Shape();outline.moveTo(left,front);outline.lineTo(aisle,front);outline.lineTo(aisle,returnFront);outline.lineTo(wall,returnFront);outline.lineTo(wall,back);outline.lineTo(left,back);outline.closePath();
  const shelfGeometry=new THREE.ExtrudeGeometry(outline,{depth:.019,bevelEnabled:false,steps:1});shelfGeometry.rotateX(Math.PI/2);
  for(const y of [bottom,-.29,.05,.39,.73,1.07,top]){
   const shelf=new THREE.Mesh(shelfGeometry,wood);shelf.name='L return continuous shelf';shelf.position.y=y+.0095;shelf.castShadow=shelf.receiveShadow=true;g.add(shelf);
  }
 }
 const textile=new THREE.MeshStandardMaterial({color:'#b9bdaf',roughness:1});
 // Wide, shallow shelves face the entrance; lower bays hold shoes and baskets.
 for(const y of [.39,.73])for(let i=0;i<2;i++)box(g,'Folded linen in back-corner cubby',[.34,.035,.23],[cx-.17,y+.029+i*.038,cz],textile,.009);
 for(const y of [-.29,.05]){
  const basketMat=new THREE.MeshStandardMaterial({color:'#bca783',roughness:1});
  box(g,'Removable back-shelf basket',[.32,.20,.25],[cx+.22,y+.115,cz],basketMat,.012);
  box(g,'Basket recessed handle',[.075,.02,.004],[cx+.22,y+.16,front+.032],metal,.003);
 }
 for(const x of [cx-.27,cx-.12])box(g,'Shoe on lower back shelf',[.105,.075,.245],[x,bottom+.047,cz],new THREE.MeshStandardMaterial({color:'#8b9697',roughness:.9}),.025);
 return g;
}
