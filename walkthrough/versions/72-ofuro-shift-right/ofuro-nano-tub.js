import * as THREE from 'three';
export const OFURO_NANO={length:48.75*.0254,width:31.25*.0254,height:37.25*.0254,lowHeight:32*.0254,insideLength:40*.0254,insideWidth:27.25*.0254};
// Dimensional approximation of Aquatica's manufacturer drawing, not a factory CAD model.
function capsule(w,l){const r=w/2,z=l/2-r,p=new THREE.Shape();p.moveTo(r,z);p.absarc(0,z,r,0,Math.PI,false);p.lineTo(-r,-z);p.absarc(0,-z,r,Math.PI,2*Math.PI,false);p.lineTo(r,z);return p;}
export function createOfuroNanoTub(metersPerUnit=1){
 const s=1/metersPerUnit,d=OFURO_NANO,w=d.width*s,l=d.length*s,h=d.height*s,low=d.lowHeight*s,iw=d.insideWidth*s,il=d.insideLength*s,fy=3.25*.0254*s;
 const g=new THREE.Group();g.name='Tub 6 / Aquatica True Ofuro Nano white';g.position.set(-1.95+(.05+1.5*.0254)*s+w/2,-.812,-2.955+.05*s+l/2);
 const white=new THREE.MeshStandardMaterial({color:'#f6f5f0',roughness:.36,metalness:0}),metal=new THREE.MeshStandardMaterial({color:'#ccd0d1',roughness:.2,metalness:1});metal.userData.bathHardware=true;
 // The raised backrest is +Z, away from the window. Lower rim is -Z toward window.
 const rimY=z=>{const t=THREE.MathUtils.clamp((z/l-.02)*3,0,1);return low+(h-low)*t*t*(3-2*t);};
 const rings=[{w:w-.018*s,l:l-.018*s,y:0},{w,l,y:.04*s},{w,l,rim:-.018*s},{w:w-.004*s,l:l-.004*s,rim:0},{w:iw+.012*s,l:il+.012*s,rim:-.002*s},{w:iw,l:il,rim:-.016*s},{w:23.25*.0254*s,l:38.5*.0254*s,y:fy+.02*s},{w:23.25*.0254*s,l:38.5*.0254*s,y:fy}];
 const count=192,pos=[],indices=[];
 for(const ring of rings){const pts=capsule(ring.w,ring.l).getSpacedPoints(count);for(const p of pts)pos.push(p.x,ring.y??rimY(p.y)+ring.rim,p.y);}
 for(let row=0;row<rings.length-1;row++)for(let j=0;j<count;j++){const a=row*(count+1)+j,b=a+count+1;indices.push(a,b,a+1,a+1,b,b+1);}
 const center=pos.length/3;pos.push(0,fy,0);const last=(rings.length-1)*(count+1);for(let j=0;j<count;j++)indices.push(last+j,center,last+j+1);
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(indices);geo.computeVertexNormals();
 for(let row=0;row<rings.length;row++){const a=row*(count+1),b=a+count,n=new THREE.Vector3().fromBufferAttribute(geo.attributes.normal,a).add(new THREE.Vector3().fromBufferAttribute(geo.attributes.normal,b)).normalize();geo.attributes.normal.setXYZ(a,n.x,n.y,n.z);geo.attributes.normal.setXYZ(b,n.x,n.y,n.z);}
 const shell=new THREE.Mesh(geo,white);shell.name='Ofuro Nano hollow matte white sculpted shell';shell.castShadow=shell.receiveShadow=true;g.add(shell);
 // Continuous raised seat occupies high/backrest end. Curved front edge follows drawing.
 const seatW=23.25*.0254*s,seatL=38.5*.0254*s,outline=capsule(seatW,seatL).getSpacedPoints(count).slice(0,-1),cut=.015*s,clip=[];
 for(let i=0;i<outline.length;i++){const a=outline[i],b=outline[(i+1)%outline.length],ain=a.y>=cut,bin=b.y>=cut;if(ain)clip.push(a);if(ain!==bin)clip.push(a.clone().lerp(b,(cut-a.y)/(b.y-a.y)));}
 const seatGeo=new THREE.ExtrudeGeometry(new THREE.Shape(clip),{depth:5.25*.0254*s,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.004*s,bevelThickness:.004*s});seatGeo.rotateX(Math.PI/2);
 const seat=new THREE.Mesh(seatGeo,white);seat.name='Ofuro Nano integral raised seat / away from window';seat.position.y=fy+5.25*.0254*s;seat.castShadow=seat.receiveShadow=true;g.add(seat);
 const drainZ=-l/2+10*.0254*s,drain=new THREE.Mesh(new THREE.CylinderGeometry(.0254*s,.0254*s,.004*s,40),metal);drain.position.set(0,fy+.003*s,drainZ);drain.name='Ofuro Nano low-end drain';g.add(drain);
 const slot=new THREE.Mesh(new THREE.BoxGeometry(.105*s,.009*s,.005*s),metal);slot.position.set(0,low-2.75*.0254*s,-il/2+.012*s);slot.name='Ofuro Nano low-end overflow';g.add(slot);
 g.userData={tubOption:6,dimensionsMeters:{length:d.length,width:d.width,height:d.height},model:'Aquatica True Ofuro Nano',reference:'https://aquaticausa.com/products/627722012274-aquatica-true-ofuro-nano-white-freestanding-stone-japanese-soaking-bathtub',seatless:false,lowerEndTowardWindow:true,lowerEndWorldDirection:'-Z',fillerNeedsHeightAndReachReview:true,finish:'Matte white AquateX'};
 return g;
}

