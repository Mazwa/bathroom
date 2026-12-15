import * as THREE from 'three';
// Soft warm ivory coordinates with beige tile, ivory quartz, warm wood and bronze.
export function createWallPaint(){
 const paint=new THREE.MeshStandardMaterial({color:'#eee5d5',roughness:.9});
 paint.name='Soft warm ivory wall paint';return paint;
}
