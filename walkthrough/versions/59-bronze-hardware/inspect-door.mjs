import fs from 'node:fs';
import * as T from 'three';
import {OBJLoader} from 'three/addons/loaders/OBJLoader.js';
const scan=new OBJLoader().parse(fs.readFileSync('../obj/12_6_2026.obj','utf8'));scan.traverse(o=>{if(o.isMesh)o.material.side=T.DoubleSide;});scan.updateMatrixWorld(true);
const camera=new T.PerspectiveCamera(72,2183/1260,.025,150);camera.position.set(-1.25,.82,.4);camera.lookAt(-1.5,.82,-2);camera.updateMatrixWorld(true);
const ray=new T.Raycaster();
for(const [x,y] of [[1080,560],[1470,550],[1110,720],[1450,720],[1120,1000],[1440,1000],[1250,600],[1250,950],[1470,1090],[1080,1280],[1430,1280]]){ray.setFromCamera(new T.Vector2((x-237)/2183*2-1,-(y-83)/1260*2+1),camera);const h=ray.intersectObject(scan,true)[0];console.log(x,y,h?.point.toArray().map(v=>+v.toFixed(4)));}
