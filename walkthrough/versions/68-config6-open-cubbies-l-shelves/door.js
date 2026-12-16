import * as THREE from 'three';

// Reconstructed in scan coordinates. The source mesh is never modified.
export function createDoor(item){
  const door=new THREE.Group();door.name=item.name;
  const [width,height,depth]=item.size;
  const pixels=new Uint8Array(128*512*4);
  for(let y=0;y<512;y++)for(let x=0;x<128;x++){
    const grain=Math.sin(x*.81+Math.sin(y*.017)*1.5)*1.2+Math.sin(x*.23+y*.002)*1.8+Math.sin(x*3.7+y*.7)*.5;
    const i=(y*128+x)*4;pixels[i]=185+grain;pixels[i+1]=143+grain;pixels[i+2]=91+grain;pixels[i+3]=255;
  }
  const texture=new THREE.DataTexture(pixels,128,512);texture.colorSpace=THREE.SRGBColorSpace;texture.needsUpdate=true;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  const wood=new THREE.MeshStandardMaterial({map:texture,roughness:.5,metalness:0});
  const trim=new THREE.MeshStandardMaterial({color:'#ad804a',roughness:.5});
  const glass=new THREE.MeshPhysicalMaterial({color:'#e9eee6',roughness:.64,metalness:0,transmission:.25,thickness:.018,ior:1.45,transparent:false});
  const brass=new THREE.MeshStandardMaterial({color:'#aa915e',metalness:.72,roughness:.29});
  function box(name,size,pos,mat){const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),mat);mesh.name=name;mesh.position.set(...pos);door.add(mesh);return mesh;}
  const stile=.105,top=.115,bottom=.23;
  const paneW=width-2*stile,paneH=height-top-bottom,paneY=(bottom-top)/2;
  box('Repaired hinge jamb',[.11,height+.025,.09],[-width/2-.064,.005,-.012],wood);
  box('Left wood stile',[stile,height,depth],[-(width-stile)/2,0,0],wood);
  box('Right wood stile',[stile,height,depth],[(width-stile)/2,0,0],wood);
  box('Top wood rail',[paneW,top,depth],[0,(height-top)/2,0],wood);
  box('Bottom wood rail',[paneW,bottom,depth],[0,-(height-bottom)/2,0],wood);
  box('Smooth frosted glass',[paneW,paneH,.012],[0,paneY,0],glass);
  for(const side of [-1,1]){
    const z=side*(depth/2+.002);
    box('Glass bead left',[.015,paneH,.009],[-paneW/2+.004,paneY,z],trim);
    box('Glass bead right',[.015,paneH,.009],[paneW/2-.004,paneY,z],trim);
    box('Glass bead top',[paneW,.015,.009],[0,paneY+paneH/2-.004,z],trim);
    box('Glass bead bottom',[paneW,.015,.009],[0,paneY-paneH/2+.004,z],trim);
    const x=width/2-stile/2,y=-.15;
    const rosette=new THREE.Mesh(new THREE.CylinderGeometry(.028,.028,.009,32),brass);rosette.rotation.x=Math.PI/2;rosette.position.set(x,y,side*(depth/2+.009));rosette.name='Handle rosette';door.add(rosette);
    const neck=new THREE.Mesh(new THREE.CylinderGeometry(.01,.01,.047,20),brass);neck.rotation.x=Math.PI/2;neck.position.set(x,y,side*(depth/2+.03));door.add(neck);
    const lever=new THREE.Mesh(new THREE.CapsuleGeometry(.009,.085,5,12),brass);lever.rotation.z=Math.PI/2;lever.position.set(x-.038,y,side*(depth/2+.056));lever.name='Brass lever handle';door.add(lever);
  }
  for(const y of [-height*.34,0,height*.34]){
    const hinge=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.075,16),brass);hinge.position.set(-width/2-.003,y,0);hinge.name='Hinge';door.add(hinge);
  }
  return door;
}

export function applyScanMasks(group,masks){
  group.traverse(o=>{
    if(!o.isMesh||!masks.length)return;
    const source=o.geometry,g=source.index?source.toNonIndexed():source.clone(),p=g.getAttribute('position'),keep=[];
    for(let i=0;i<p.count;i+=3){
      const c=new THREE.Vector3();for(let j=0;j<3;j++)c.add(new THREE.Vector3().fromBufferAttribute(p,i+j));c.divideScalar(3);
      const protectedPoint=masks.some(b=>(b.preserve||[]).some(p=>c.x>=p.min[0]&&c.x<=p.max[0]&&c.y>=p.min[1]&&c.y<=p.max[1]&&c.z>=p.min[2]&&c.z<=p.max[2]));
      if(protectedPoint||!masks.some(b=>c.x>=b.min[0]&&c.x<=b.max[0]&&c.y>=b.min[1]&&c.y<=b.max[1]&&c.z>=b.min[2]&&c.z<=b.max[2]&&!(b.preserve||[]).some(p=>c.x>=p.min[0]&&c.x<=p.max[0]&&c.y>=p.min[1]&&c.y<=p.max[1]&&c.z>=p.min[2]&&c.z<=p.max[2])))keep.push(i,i+1,i+2);
    }
    g.setIndex(keep);g.computeBoundingSphere();o.geometry=g;
  });
}
