import * as THREE from 'three';
import {getFixtureLayout,getSpaLayout,getSideHeadPose} from './fixtures.js';

export function getWaterSources(metersPerUnit=1){
  const spa=getSpaLayout(metersPerUnit),r=spa.rainfall;
  return [0,1,2].map(i=>{const p=getSideHeadPose(i,metersPerUnit);return {name:i===2?'Center fixed shower':i===0?'Left angled shower':'Right angled shower',position:p.outlet.toArray(),direction:p.direction.toArray(),radius:.028,speed:3.4,spread:.045,kind:'side'};}).concat([
    {name:'Center rainfall',position:[r.x,r.y-.016/metersPerUnit,r.z],direction:[0,-1,0],radius:r.radius-.015/metersPerUnit,speed:.85,spread:.012,kind:'rain'},
    ...spa.sprays.map((p,i)=>({name:`Body spray ${i+1}`,position:[p.x,p.y,p.z-.023/metersPerUnit],direction:[0,0,-1],radius:.018/metersPerUnit,speed:3.8,spread:.065,kind:'body'}))
  ]);
}

export function traceWaterJet(start,velocity,metersPerUnit=1){
  const g=9.81/metersPerUnit,floor=-.812,wall=getFixtureLayout(metersPerUnit).halfWall;
  let time=(velocity.y+Math.sqrt(velocity.y*velocity.y+2*g*Math.max(0,start.y-floor)))/g,normal=new THREE.Vector3(0,1,0);
  const at=t=>start.clone().addScaledVector(velocity,t).add(new THREE.Vector3(0,-.5*g*t*t,0));
  const check=(t,n,condition=()=>true)=>{if(t>.0001&&t<time&&condition(at(t))){time=t;normal=n;}};
  if(velocity.z<0)check((-2.955-start.z)/velocity.z,new THREE.Vector3(0,0,1));
  if(velocity.x<0)check((-1.95-start.x)/velocity.x,new THREE.Vector3(1,0,0));
  if(velocity.x>0)check((1.966-start.x)/velocity.x,new THREE.Vector3(-1,0,0));
  if(velocity.z>0)check((wall.back-start.z)/velocity.z,new THREE.Vector3(0,0,-1),p=>p.x>=wall.left&&p.x<=wall.right&&p.y<=wall.top&&p.y>=wall.bottom);
  return {time,point:at(time),normal,gravity:g};
}

export function createShowerWater(metersPerUnit=1){
  const group=new THREE.Group();group.name='Animated water / all six heads';
  const sources=getWaterSources(metersPerUnit),jets=[],scale=1/metersPerUnit;
  let seed=187;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(const [sourceIndex,source]of sources.entries()){
    const direction=new THREE.Vector3(...source.direction),helper=Math.abs(direction.y)>.95?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0),u=new THREE.Vector3().crossVectors(helper,direction).normalize(),v=new THREE.Vector3().crossVectors(direction,u).normalize();
    const offsets=[];
    if(source.kind==='rain'){for(let x=-6;x<=6;x++)for(let y=-6;y<=6;y++)if(Math.hypot(x*.022*scale,y*.022*scale)<source.radius)offsets.push([x*.022*scale,y*.022*scale]);}
    else{const count=source.kind==='side'?24:16;for(let j=0;j<count;j++){const angle=j*2.39996,r=source.radius*Math.sqrt((j+.5)/count);offsets.push([Math.cos(angle)*r,Math.sin(angle)*r]);}}
    for(const [du,dv]of offsets){
      const start=new THREE.Vector3(...source.position).addScaledVector(u,du).addScaledVector(v,dv);
      const velocity=direction.clone().addScaledVector(u,(random()-.5)*source.spread).addScaledVector(v,(random()-.5)*source.spread).normalize().multiplyScalar(source.speed*scale*(.97+random()*.06));
      const impact=traceWaterJet(start,velocity,metersPerUnit);jets.push({start,velocity,impact,phase:random(),sourceIndex});
    }
  }
  const positions=[],phases=[],segments=22;
  for(const jet of jets)for(let i=0;i<segments;i++)for(const k of [i,i+1]){const t=jet.impact.time*k/segments,p=jet.start.clone().addScaledVector(jet.velocity,t);p.y-=.5*jet.impact.gravity*t*t;positions.push(...p.toArray());phases.push(k/segments,jet.phase);}
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('flow',new THREE.Float32BufferAttribute(phases,2));
  const strandMaterial=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0}},vertexShader:`attribute vec2 flow; varying vec2 vFlow; void main(){vFlow=flow;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,fragmentShader:`uniform float time; varying vec2 vFlow; void main(){float pulse=pow(max(0.0,sin(vFlow.x*105.0-time*28.0+vFlow.y*32.0)),10.0);float nearHead=1.0-smoothstep(0.04,0.28,vFlow.x);float alpha=0.065+0.19*nearHead+0.36*pulse;gl_FragColor=vec4(0.78,0.91,0.98,alpha);#include <tonemapping_fragment>\n#include <colorspace_fragment>}`.replace(';#include',';\n#include')});
  const strands=new THREE.LineSegments(geometry,strandMaterial);strands.name='Fine continuous jets with moving highlights';strands.raycast=()=>{};group.add(strands);
  const perJet=9,count=jets.length*perJet;
  const drops=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),new THREE.MeshPhysicalMaterial({color:'#e7f6ff',metalness:0,roughness:.09,transmission:.68,thickness:.002,ior:1.333,transparent:true,opacity:.55,depthWrite:false,envMapIntensity:1.2}),count);
  drops.instanceMatrix.setUsage(THREE.DynamicDrawUsage);drops.name='Moving refractive water droplets';drops.frustumCulled=false;drops.raycast=()=>{};group.add(drops);
  const splashPositions=new Float32Array(jets.length*3*3),splashAlpha=new Float32Array(jets.length*3),splashGeo=new THREE.BufferGeometry();splashGeo.setAttribute('position',new THREE.BufferAttribute(splashPositions,3).setUsage(THREE.DynamicDrawUsage));splashGeo.setAttribute('fade',new THREE.BufferAttribute(splashAlpha,1).setUsage(THREE.DynamicDrawUsage));
  const splashMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`attribute float fade; varying float vFade;void main(){vFade=fade;vec4 p=modelViewMatrix*vec4(position,1.0);gl_PointSize=clamp(7.0/max(0.2,-p.z),1.0,3.0);gl_Position=projectionMatrix*p;}`,fragmentShader:`varying float vFade;void main(){float d=length(gl_PointCoord-.5);float a=(1.0-smoothstep(.08,.5,d))*vFade*.32;gl_FragColor=vec4(.9,.96,1.0,a);}`});
  const splashes=new THREE.Points(splashGeo,splashMat);splashes.name='Small impact splashes / floor and half wall';splashes.frustumCulled=false;splashes.raycast=()=>{};group.add(splashes);
  const dummy=new THREE.Object3D(),up=new THREE.Vector3(0,1,0),tangent=new THREE.Vector3();
  group.userData.sourceCount=sources.length;group.userData.jetCount=jets.length;
  group.userData.update=time=>{
    strandMaterial.uniforms.time.value=time;
    let index=0,splashIndex=0;
    for(const jet of jets){
      for(let j=0;j<perJet;j++){
        const phase=(time/(jet.impact.time*1.04)+j/perJet+jet.phase)%1,t=phase*jet.impact.time;
        dummy.position.copy(jet.start).addScaledVector(jet.velocity,t);dummy.position.y-=.5*jet.impact.gravity*t*t;
        tangent.copy(jet.velocity);tangent.y-=jet.impact.gravity*t;dummy.quaternion.setFromUnitVectors(up,tangent.normalize());
        const radius=(.00075+.0005*Math.sin(j*3+jet.phase*5)**2)*scale;dummy.scale.set(radius,(.003+.010*phase)*scale,radius);dummy.updateMatrix();drops.setMatrixAt(index++,dummy.matrix);
      }
      for(let k=0;k<3;k++){
        const age=((time*3.5+jet.phase+k/3)%1),t=age*.20,angle=jet.phase*37+k*2.1;
        const x=jet.impact.point.x+Math.cos(angle)*t*.40*scale+jet.impact.normal.x*t*.4*scale;
        const y=jet.impact.point.y+.002*scale+Math.sin(age*Math.PI)*.035*scale;
        const z=jet.impact.point.z+Math.sin(angle)*t*.35*scale+jet.impact.normal.z*(.003+t*.4)*scale;
        splashPositions[splashIndex*3]=x;splashPositions[splashIndex*3+1]=y;splashPositions[splashIndex*3+2]=z;splashAlpha[splashIndex]=1-age;splashIndex++;
      }
    }
    drops.instanceMatrix.needsUpdate=true;splashGeo.attributes.position.needsUpdate=true;splashGeo.attributes.fade.needsUpdate=true;
  };
  group.userData.update(0);return group;
}
