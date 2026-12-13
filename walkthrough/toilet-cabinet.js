import {createWallPaint} from './wall-paint.js';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {createReferenceWood,createReferenceQuartz} from './cabinet-materials.js';

export const CABINET={left:-2.025,right:-1.305,back:1.755,front:1.275,floor:-.812,counterTop:.0516};
export function createToiletCabinet(){
  const c=CABINET,group=new THREE.Group();group.name='Toilet room / lower cabinet, quartz and floating shelves';
  const oak=createReferenceWood(),paint=createWallPaint(),metal=new THREE.MeshStandardMaterial({color:'#c8ccce',metalness:.9,roughness:.27});
  const quartz=createReferenceQuartz();
  function box(name,size,pos,mat,r=.008){const mesh=new THREE.Mesh(new RoundedBoxGeometry(...size,3,r),mat);mesh.position.set(...pos);mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);return mesh;}
  const x=(c.left+c.right)/2,w=c.right-c.left,d=c.back-c.front,top=c.counterTop-.028;
  box('Repaired painted alcove back',[w+.06,2.45,.025],[x,.405,1.785],paint,.002);
  for(const side of [-1,1])box('Repaired painted alcove side',[.026,2.45,.80],[side===-1?c.left-.028:c.right+.028,.405,1.39],paint,.002);
  box('Repaired painted alcove ceiling',[w+.06,.026,.80],[x,1.643,1.39],new THREE.MeshStandardMaterial({color:'#e9e8e0',roughness:.88}),.002);
  box('Cabinet carcass',[w,top-c.floor-.07,d],[x,(top+c.floor+.07)/2,(c.back+c.front)/2],oak);
  box('Recessed cabinet toe kick',[w-.08,.075,d-.07],[x,c.floor+.0375,(c.back+c.front)/2+.03],oak);
  for(const side of [-1,1]){
    const dw=(w-.018)/2,dx=x+side*(dw/2+.003),dh=top-c.floor-.10,dy=(top+c.floor+.07)/2;
    box('Shaker cabinet door',[dw,dh,.023],[dx,dy,c.front-.012],oak,.005);
    box('Recessed door panel',[dw-.07,dh-.085,.010],[dx,dy,c.front-.027],oak,.003);
    const pull=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.10,16),metal);pull.position.set(dx-side*.075,top-.13,c.front-.055);pull.name='Brushed metal cabinet pull';group.add(pull);
  }
  box('Warm beige quartz countertop',[w+.035,.028,d+.045],[x,c.counterTop-.014,(c.front+c.back)/2-.008],quartz,.007);
  box('Quartz backsplash',[w+.035,.075,.018],[x,c.counterTop+.0375,c.back-.006],quartz,.004);
  for(const y of [.38,.70])box('Floating oak shelf',[w,.035,.31],[x,y,c.back-.155],oak,.006);
  // Toilet faces negative X; its rear wall is the positive-X side of the room.
  box('Wood shelf above toilet',[.23,.035,.86],[-.533,.58,.65],oak,.006);
  const light=new THREE.RectAreaLight('#fff1dd',3.0,.65,.55);light.name='Toilet alcove light';light.position.set(-1.65,1.45,.65);light.lookAt(-1.66,.10,1.5);group.add(light);
  return group;
}
