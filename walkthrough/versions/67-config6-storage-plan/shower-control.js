import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {TOWEL_RACK} from './towels.js';
export const SHOWER_CONTROL={width:7*.0254,height:3*.0254,clearanceAboveBar:4*.0254,rightOffset:6*.0254};
export function createShowerControl(){
 const g=new THREE.Group();g.name='Shower control panel above blue towels';g.position.set(TOWEL_RACK.centerX+SHOWER_CONTROL.rightOffset,TOWEL_RACK.y+.009+SHOWER_CONTROL.clearanceAboveBar+SHOWER_CONTROL.height/2,-2.935);g.scale.set(SHOWER_CONTROL.width/.225,SHOWER_CONTROL.height/.15,1);g.userData.dimensionsMeters={width:SHOWER_CONTROL.width,height:SHOWER_CONTROL.height};
 const metal=new THREE.MeshStandardMaterial({color:'#aeb8bc',metalness:.9,roughness:.22});
 metal.userData.bathHardware=true;
 const housing=new THREE.Mesh(new RoundedBoxGeometry(.225,.15,.021,4,.009),metal);housing.name='Shower control face';housing.userData.showerControl=true;g.add(housing);
 const screen=new THREE.Mesh(new RoundedBoxGeometry(.197,.123,.004,3,.006),new THREE.MeshStandardMaterial({color:'#122b36',roughness:.18,metalness:.15}));screen.position.z=.012;screen.userData.showerControl=true;g.add(screen);
 const glow=new THREE.MeshBasicMaterial({color:'#9ce4fa'}),off=new THREE.MeshBasicMaterial({color:'#455561'}),lights=[];
 function line(x,y,w,h){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),glow);m.position.set(x,y,.015);m.userData.showerControl=true;g.add(m);lights.push(m);}
 const segments={a:[0,.023,.018,.002],b:[.010,.012,.002,.018],c:[.010,-.012,.002,.018],d:[0,-.023,.018,.002],e:[-.010,-.012,.002,.018],f:[-.010,.012,.002,.018],g:[0,0,.018,.002]};
 for(const [x,digit]of [[-.055,'abcdg'],[-.023,'abcdefg']])for(const key of digit){const [dx,y,w,h]=segments[key];line(x+dx,y+.013,w,h);}
 const degree=new THREE.Mesh(new THREE.RingGeometry(.002,.003,20),glow);degree.position.set(-.005,.037,.015);degree.userData.showerControl=true;g.add(degree);lights.push(degree);
 for(let i=0;i<5;i++)line(-.062+i*.022,-.038,.012,.005);
 const ring=new THREE.Mesh(new THREE.RingGeometry(.014,.016,40,1,.4,Math.PI*2-.8),glow);ring.position.set(.060,.005,.015);ring.rotation.z=Math.PI/2;ring.userData.showerControl=true;g.add(ring);lights.push(ring);line(.060,.020,.002,.020);
 g.userData.setRunning=running=>{for(const m of lights)m.material=running?glow:off;};return g;
}
