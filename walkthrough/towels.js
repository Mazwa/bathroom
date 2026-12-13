import * as THREE from 'three';
export const TOWEL_RACK={centerX:-.29,width:.82,y:.60,z:-2.84,wallZ:-2.955};
export function createBlueTowelRack(){
 const g=new THREE.Group();g.name='Towel rack with two blue towels';const r=TOWEL_RACK;
 const metal=new THREE.MeshStandardMaterial({color:'#bec6c9',metalness:.94,roughness:.24});
 metal.userData.bathHardware=true;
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

// Shower-facing side of the painted former towel wall beside the toilet entrance.
export function createHangingRobe(){
 const g=new THREE.Group();g.name='Robe on hook / former towel wall';g.position.set(-.715,0,-.355);
 const cloth=new THREE.MeshStandardMaterial({color:'#3c8dbd',roughness:.97,side:THREE.DoubleSide});
 const trim=cloth.clone();trim.color.set('#5fa7cc');
 const metal=new THREE.MeshStandardMaterial({color:'#bdc6ca',metalness:.95,roughness:.22});
 metal.userData.bathHardware=true;
 function tube(name,points,r,mat=cloth){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const m=new THREE.Mesh(new THREE.TubeGeometry(curve,36,r,12,false),mat);m.name=name;m.castShadow=m.receiveShadow=true;g.add(m);return m;}
 const plate=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.009,32),metal);plate.rotation.x=Math.PI/2;plate.position.set(0,.94,-.005);plate.name='Robe hook wall rosette';g.add(plate);
 tube('Brushed metal robe hook',[[0,.94,-.008],[0,.94,-.055],[0,.97,-.075],[0,.985,-.073]],.006,metal);
 function fabric(name,shape){const positions=[],uv=[],indices=[],nx=48,ny=64;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,t=j/ny;positions.push(...shape(u,t));uv.push(u,t);}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;indices.push(a,b,a+1,a+1,b,b+1);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();const m=new THREE.Mesh(geo,cloth);m.name=name;m.castShadow=m.receiveShadow=true;g.add(m);
 }
 fabric('Soft folded blue robe body',(u,t)=>{const width=t<.13?.055+t/.13*.16:t<.5?.215-(t-.13)*.10:.178+(t-.5)*.14;return [(u-.5)*2*width,.91-t*1.28,-.06-.055*Math.sin(Math.PI*u)-(.008+.018*t)*Math.sin(u*Math.PI*12+t*.7)];});
 for(const side of [-1,1]){
  fabric('Loose robe sleeve '+side,(u,t)=>{const a=u*Math.PI*2;return [side*(.17+.10*t)+Math.cos(a)*(.078-.023*t),.77-.52*t,-.08+Math.sin(a)*(.055-.015*t)];});
  tube('Folded shawl collar '+side,[[0,.91,-.083],[side*.07,.82,-.12],[side*.075,.66,-.13],[side*.022,.37,-.13]],.018,trim);
 }
 tube('Robe waist belt',[[-.18,.35,-.1],[-.09,.33,-.14],[.01,.34,-.15],[.16,.35,-.10]],.012,trim);
 tube('Tied belt loop',[[-.01,.34,-.15],[-.065,.37,-.17],[-.055,.31,-.18],[.005,.34,-.16],[.065,.37,-.17],[.06,.31,-.17],[.005,.34,-.16]],.009,trim);
 tube('Belt hanging end left',[[0,.33,-.16],[-.04,.15,-.16],[-.035,.03,-.15]],.012,trim);
 tube('Belt hanging end right',[[.02,.33,-.16],[.065,.18,-.17],[.055,.08,-.16]],.012,trim);
 return g;
}
