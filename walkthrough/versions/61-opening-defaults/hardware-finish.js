export function applyHardwareFinish(root,value){
 const finish=value==='bronze'?'bronze':'chrome',seen=new Set();
 root.traverse(object=>{for(const material of (Array.isArray(object.material)?object.material:[object.material])){
  if(!material?.userData.bathHardware||seen.has(material))continue;seen.add(material);
  material.userData.chromeFinish??={color:material.color.getHex(),roughness:material.roughness,metalness:material.metalness};
  const saved=material.userData.chromeFinish;
  material.color.set(finish==='bronze'?'#765039':saved.color);
  material.roughness=finish==='bronze'?.38:saved.roughness;
  material.metalness=finish==='bronze'?.88:saved.metalness;
 }});return finish;
}
