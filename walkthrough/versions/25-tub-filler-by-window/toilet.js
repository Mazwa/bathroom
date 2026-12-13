import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
// Visual reconstruction based on Kohler K-5401 nominal dimensions, not a manufacturer CAD model.
export const VEIL={x:-.86,z:.65,floor:-.812,width:.438,length:.664,height:.543};
export function createVeilToilet(){
 const v=VEIL,g=new THREE.Group();g.name='Kohler Veil-style integrated bidet toilet';g.position.set(v.x,v.floor,v.z);g.rotation.y=Math.PI/2;
 const porcelain=new THREE.MeshPhysicalMaterial({color:'#faf9f4',roughness:.14,clearcoat:.5,clearcoatRoughness:.17}),seat=new THREE.MeshPhysicalMaterial({color:'#f9f9f6',roughness:.21,clearcoat:.25}),seam=new THREE.MeshStandardMaterial({color:'#aeb1ad',roughness:.65}),chrome=new THREE.MeshStandardMaterial({color:'#bec2c1',metalness:.9,roughness:.2});
 function box(name,size,pos,mat,r=.015){const m=new THREE.Mesh(new RoundedBoxGeometry(...size,5,r),mat);m.name=name;m.position.set(...pos);m.castShadow=m.receiveShadow=true;g.add(m);return m;}
 // Smooth skirted shell, wider at the seat with a compact recessed base.
 const rings=[[.278,.424,.012,.053],[.305,.470,.045,.040],[.338,.536,.17,.025],[.405,.627,.32,.006],[v.width,v.length,.389,0],[.432,.653,.407,0]],n=128,ps=[],indices=[];
 const signed=a=>Math.sign(a)*Math.pow(Math.abs(a),.72);
 for(const [w,l,y,shift]of rings)for(let j=0;j<=n;j++){const a=j/n*Math.PI*2;ps.push(w/2*signed(Math.cos(a)),y,l/2*signed(Math.sin(a))+shift);}
 for(let row=0;row<rings.length-1;row++)for(let j=0;j<n;j++){const a=row*(n+1)+j,b=a+n+1;indices.push(a,b,a+1,a+1,b,b+1);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));geo.setIndex(indices);geo.computeVertexNormals();const shell=new THREE.Mesh(geo,porcelain);shell.name='Smooth tankless skirted porcelain body';shell.castShadow=shell.receiveShadow=true;g.add(shell);
 function oval(name,w,l,depth,y,z,mat){const shape=new THREE.Shape();for(let i=0;i<=128;i++){const a=i/128*Math.PI*2,x=w/2*signed(Math.cos(a)),q=l/2*signed(Math.sin(a));if(i===0)shape.moveTo(x,q);else shape.lineTo(x,q);}const geometry=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:4,steps:1,bevelSize:.004,bevelThickness:.004});geometry.rotateX(Math.PI/2);const m=new THREE.Mesh(geometry,mat);m.position.set(0,y,z);m.name=name;m.castShadow=m.receiveShadow=true;g.add(m);return m;}
 oval('Seat separation seam',.425,.638,.005,.414,0,seam);
 oval('Integrated heated bidet seat',.429,.640,.021,.438,-.003,seat);
 oval('Closed elongated soft-close lid',.429,.617,.022,.467,-.012,seat);
 box('Integrated rear cleansing and control housing',[.405,.122,.191],[0,.482,.225],porcelain,.06);
 box('Lid hinge cover',[.238,.023,.042],[0,.471,.205],seat,.01);
 const accent=box('Side flush control',[.004,.021,.039],[v.width/2-.002,.35,.174],chrome,.003);
 g.userData.dimensionsMeters={width:v.width,length:v.length,height:v.height};g.userData.reference='https://resources.kohler.com/onlinecatalog/pdf/K-5401_spec.pdf';
 return g;
}
export function createCleanToiletRoom(){
 const g=new THREE.Group();g.name='Clean toilet room walls and Veil bidet';
 const paint=new THREE.MeshStandardMaterial({color:'#e9e8e0',roughness:.9}),trim=new THREE.MeshStandardMaterial({color:'#eeece4',roughness:.65});
 function panel(name,size,pos,mat=paint){const m=new THREE.Mesh(new THREE.BoxGeometry(...size),mat);m.position.set(...pos);m.name=name;m.receiveShadow=true;g.add(m);return m;}
 panel('Clean left toilet-room wall',[.028,2.45,2.08],[-2.085,.413,.73]);
 panel('Clean wall behind toilet',[.94,2.45,.028],[-.8575,.413,1.133]);
 panel('Clean toilet-room side wall',[.025,2.45,1.43],[-.405,.413,.417]);
 panel('Clean toilet-room ceiling',[1.68,.025,1.43],[-1.245,1.645,.417]);
 panel('Left room baseboard',[.018,.075,2.08],[-2.061,-.774,.73],trim);
 panel('Toilet back wall baseboard',[.94,.075,.018],[-.8575,-.774,1.109],trim);
 g.add(createVeilToilet());
 // Compact wall remote, separate from the toilet seat.
 const remote=new THREE.Mesh(new RoundedBoxGeometry(.015,.125,.065,3,.007),new THREE.MeshStandardMaterial({color:'#f4f4ef',roughness:.3}));remote.name='Bidet wall remote';remote.position.set(-.425,.12,.45);g.add(remote);
 const light=new THREE.RectAreaLight('#fff2df',2.3,.65,.6);light.position.set(-1.12,1.4,.35);light.lookAt(-.86,-.4,.73);g.add(light);
 return g;
}


