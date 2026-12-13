import * as THREE from 'three';
import {getSpaLayout} from './fixtures.js';
export function getShowerNicheLayout(metersPerUnit=1){
 const spa=getSpaLayout(metersPerUnit),s=1/metersPerUnit,width=18*.0254*s,height=30*.0254*s,bottom=spa.floor+.85*s;
 return {width,height,left:spa.centerX-width/2,right:spa.centerX+width/2,bottom,top:bottom+height,shelf:bottom+height*.5,front:-2.955,back:-2.955-.11*s};
}
export function createNicheBottles(metersPerUnit=1){
 const n=getShowerNicheLayout(metersPerUnit),s=1/metersPerUnit,g=new THREE.Group();g.name='Shower niche toiletries';
 const cap=new THREE.MeshStandardMaterial({color:'#333b3d',roughness:.35}),label=new THREE.MeshStandardMaterial({color:'#eee9dc',roughness:.8});
 for(const [i,offset,upper,height,color,pump]of [[0,-.125,false,.20,'#506d64',true],[1,-.015,false,.17,'#a77741',true],[2,.115,false,.145,'#d7d3bf',false],[3,-.085,true,.18,'#90afb7',false],[4,.065,true,.21,'#d4be9b',true]]){
  const bottle=new THREE.Group();bottle.name='Niche bottle '+(i+1);bottle.position.set((n.left+n.right)/2+offset*s,(upper?n.shelf+.012:n.bottom)+.002*s,n.back+.058*s);
  const r=.024*s,h=height*s,mat=new THREE.MeshPhysicalMaterial({color,roughness:.32,clearcoat:.25});
  function cyl(radius,depth,y,material){const m=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,depth,32),material);m.position.y=y;m.castShadow=m.receiveShadow=true;bottle.add(m);return m;}
  cyl(r,h-.035*s,(h-.035*s)/2,mat);cyl(r*.62,.023*s,h-.026*s,cap);cyl(r*1.006,.049*s,h*.43,label);
  if(pump){cyl(.005*s,.025*s,h-.007*s,cap);const spout=new THREE.Mesh(new THREE.BoxGeometry(.036*s,.008*s,.011*s),cap);spout.position.set(.011*s,h+.005*s,0);bottle.add(spout);}
  g.add(bottle);
 }
 return g;
}
