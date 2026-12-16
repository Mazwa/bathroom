import * as THREE from 'three';
export const RAKSHA_TUB={length:60*.0254,width:30*.0254,height:34*.0254,insideLength:53.5*.0254,insideWidth:23.5*.0254,interiorDepth:28*.0254,seatWidth:20*.0254,seatDepth:12.5*.0254,seatHeight:8*.0254,waterDepth:24.375*.0254};
const product='https://www.signaturehardware.com/60-in-raksha-copper-japanese-soaking-soaking-tub---antique-copper-patina/953284.html';
function capsule(w,l){const r=w/2,z=l/2-r,p=new THREE.Shape();p.moveTo(r,z);p.absarc(0,z,r,0,Math.PI,false);p.lineTo(-r,-z);p.absarc(0,-z,r,Math.PI,2*Math.PI,false);p.lineTo(r,z);return p;}
function copperMaterial(){
 const size=256,color=new Uint8Array(size*size*4),bumps=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const row=Math.floor(y/8),shift=row%2?4:0,dx=((x+shift)%8-4)/4,dy=(y%8-4)/4;
  const pit=Math.max(0,1-dx*dx-dy*dy),noise=Math.sin(x*12.9898+y*78.233)*43758.5453,grain=(noise-Math.floor(noise))-.5;
  const patina=Math.sin(x*.045+Math.sin(y*.023))*7+Math.sin(y*.061+x*.014)*4,v=patina+grain*5-pit*2,i=(y*size+x)*4;
  color[i]=176+v;color[i+1]=101+v*.7;color[i+2]=66+v*.5;color[i+3]=255;
  const bump=160-pit*45+grain*8;bumps[i]=bumps[i+1]=bumps[i+2]=bump;bumps[i+3]=255;
 }
 const map=new THREE.DataTexture(color,size,size),bumpMap=new THREE.DataTexture(bumps,size,size);map.colorSpace=THREE.SRGBColorSpace;
 for(const tex of [map,bumpMap]){tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(3,1.5);tex.needsUpdate=true;tex.magFilter=THREE.LinearFilter;}
 const mat=new THREE.MeshStandardMaterial({map,bumpMap,bumpScale:.0007,metalness:.92,roughness:.38,envMapIntensity:1.1});mat.name='Hammered antique copper patina';return mat;
}
export function createRakshaTub(metersPerUnit=1){
 const spec=RAKSHA_TUB,s=1/metersPerUnit,w=spec.width*s,l=spec.length*s,h=spec.height*s,iw=spec.insideWidth*s,il=spec.insideLength*s,fy=h-spec.interiorDepth*s;
 const g=new THREE.Group();g.name='Tub 6 / Signature Hardware 60-inch Raksha copper Japanese soaking tub';g.position.set(-1.95+.05*s+w/2,-.812,-2.955+.05*s+l/2);g.userData.tubOption=6;
 const copper=copperMaterial(),hole=new THREE.MeshStandardMaterial({color:'#241811',roughness:.9,side:THREE.DoubleSide});
 // Vertical capsule body, softly rolled double-wall rim, sloping inner basin and floor.
 const profiles=[[w-.008*s,l-.008*s,0],[w-.002*s,l-.002*s,.015*s],[w,l,h-.012*s],[w-.004*s,l-.004*s,h],[iw+.012*s,il+.012*s,h-.001*s],[iw,il,h-.012*s],[iw-.004*s,il-.004*s,fy+.020*s],[iw-.012*s,il-.012*s,fy]];
 const segments=192,pos=[],uv=[],indices=[];
 for(const [rw,rl,y]of profiles){const points=capsule(rw,rl).getSpacedPoints(segments);for(let j=0;j<=segments;j++){pos.push(points[j].x,y,points[j].y);uv.push(j/segments,y/h);}}
 for(let row=0;row<profiles.length-1;row++)for(let j=0;j<segments;j++){const a=row*(segments+1)+j,b=a+segments+1;indices.push(a,b,a+1,a+1,b,b+1);}
 const center=pos.length/3;pos.push(0,fy,0);uv.push(.5,.5);const last=(profiles.length-1)*(segments+1);for(let j=0;j<segments;j++)indices.push(last+j,center,last+j+1);
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
 for(let row=0;row<profiles.length;row++){const a=row*(segments+1),b=a+segments,n=new THREE.Vector3().fromBufferAttribute(geo.attributes.normal,a).add(new THREE.Vector3().fromBufferAttribute(geo.attributes.normal,b)).normalize();geo.attributes.normal.setXYZ(a,n.x,n.y,n.z);geo.attributes.normal.setXYZ(b,n.x,n.y,n.z);}
 const body=new THREE.Mesh(geo,copper);body.name='Raksha hollow hammered double-wall copper shell';body.castShadow=body.receiveShadow=true;g.add(body);
 // Two curved-end seats shown in the manufacturer's longitudinal drawing.
 for(const sign of [-1,1]){
  const source=capsule(spec.seatWidth*s,il-.012*s).getSpacedPoints(192).slice(0,-1),cut=il/2-spec.seatDepth*s;
  const clipped=[];for(let i=0;i<source.length;i++){const a=source[i],b=source[(i+1)%source.length],ain=sign*a.y>=cut,bin=sign*b.y>=cut;if(ain)clipped.push(a);if(ain!==bin){const t=(sign*cut-a.y)/(b.y-a.y);clipped.push(a.clone().lerp(b,t));}}
  const shape=new THREE.Shape(clipped),seatGeo=new THREE.ExtrudeGeometry(shape,{depth:spec.seatHeight*s,bevelEnabled:false});seatGeo.rotateX(Math.PI/2);
  const seat=new THREE.Mesh(seatGeo,copper);seat.name='Raksha integral eight-inch seat '+(sign===1?'front':'rear');seat.position.y=fy+spec.seatHeight*s;seat.castShadow=seat.receiveShadow=true;g.add(seat);
 }
 const drain=new THREE.Mesh(new THREE.CircleGeometry(.023*s,40),hole);drain.name='Raksha center drain opening / no drain supplied';drain.rotation.x=-Math.PI/2;drain.position.y=fy+.001*s;g.add(drain);
 const overflow=new THREE.Mesh(new THREE.CircleGeometry(.022*s,40),hole);overflow.name='Raksha untrimmed overflow hole';overflow.rotation.y=Math.PI/2;overflow.position.set(-iw/2+.004*s,h-3.125*.0254*s,0);g.add(overflow);
 g.userData.dimensionsMeters={length:spec.length,width:spec.width,height:spec.height};g.userData.model='Signature Hardware Raksha 953284 / SH484137';g.userData.reference=product;
 g.userData.specification='https://signaturehdwr.a.bigcontent.io/v1/static/953284-raksha-ss-06-26-2025';g.userData.seatless=false;g.userData.finish='Antique Copper Patina';g.userData.configuration='No Tub Foam; Overflow Hole/No Drain';g.userData.fillerNeedsLongerReach=true;
 // Match Tub 4: long axis runs diagonally across the two corner walls.
 g.rotation.y=Math.PI*7/4;g.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(g,true);
 g.position.x+=-1.95+.05*s-bounds.min.x;g.position.z+=-2.955+.05*s-bounds.min.z;
 g.userData.diagonalAcrossCorner=true;return g;
}
