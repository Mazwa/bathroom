import * as THREE from 'three';
export const TOWEL_RACK={centerX:-.29,width:.82,y:.60,z:-2.84,wallZ:-2.955};
export function createBlueTowelRack(){
 const g=new THREE.Group();g.name='Towel rack with two blue towels';const r=TOWEL_RACK;
 const metal=new THREE.MeshStandardMaterial({color:'#bec6c9',metalness:.94,roughness:.24});
 function rod(name,a,b,radius){a=new THREE.Vector3(...a);b=new THREE.Vector3(...b);const m=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,a.distanceTo(b),32),metal);m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize());m.name=name;m.castShadow=m.receiveShadow=true;g.add(m);}
 for(const sign of [-1,1]){const x=r.centerX+sign*r.width/2;rod('Towel rack wall rosette',[x,r.y,r.wallZ],[x,r.y,r.wallZ+.014],.025);rod('Towel rack standoff',[x,r.y,r.wallZ+.014],[x,r.y,r.z],.009);}
 rod('Slim horizontal towel bar',[r.centerX-r.width/2-.012,r.y,r.z],[r.centerX+r.width/2+.012,r.y,r.z],.009);
 const data=new Uint8Array(128*128*4);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const i=(y*128+x)*4,n=128+Math.sin(x*2.4)*22+Math.sin(y*2.1)*22;data[i]=data[i+1]=data[i+2]=n;data[i+3]=255;}
 const weave=new THREE.DataTexture(data,128,128);weave.needsUpdate=true;weave.wrapS=weave.wrapT=THREE.RepeatWrapping;weave.repeat.set(10,18);
 const cloth=new THREE.MeshStandardMaterial({color:'#3c8dbd',roughness:.98,bumpMap:weave,bumpScale:.0008,side:THREE.DoubleSide});
 const hemMaterial=cloth.clone();hemMaterial.color.set('#5fa7cc');
 function drape(center,phase,name){
  function shape(t,u){let y,z;
   if(t<.45){y=r.y-.62*(1-t/.45);z=r.z+.022;}
   else if(t<.55){const a=(t-.45)/.10*Math.PI;y=r.y+.022*Math.sin(a);z=r.z+.022*Math.cos(a);}
   else {y=r.y-.50*(t-.55)/.45;z=r.z-.022;}
   const folds=Math.sin(u*Math.PI*6+phase)*.009+Math.sin(u*Math.PI*12+phase)*.0025;
   z+=folds*(.35+.65*Math.abs(t-.5)*2);y+=Math.cos(u*Math.PI*4+phase)*.006*Math.abs(t-.5)*2;
   return [center+(u-.5)*.325,y,z];
  }
  function mesh(name,t0,t1,mat){const positions=[],uv=[],indices=[],nx=36,ny=90;
   for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,t=t0+(t1-t0)*j/ny;positions.push(...shape(t,u));uv.push(u,t);}
   for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;indices.push(a,b,a+1,a+1,b,b+1);}
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();const m=new THREE.Mesh(geo,mat);m.name=name;m.castShadow=m.receiveShadow=true;g.add(m);return m;
  }
  mesh(name,0,1,cloth);
  const hem=mesh(name+' woven hem',.027,.044,hemMaterial);hem.position.z=.001;
 }
 drape(-.49,.2,'Blue towel 1');drape(-.09,1.1,'Blue towel 2');return g;
}
