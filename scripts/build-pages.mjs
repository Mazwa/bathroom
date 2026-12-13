import {cp,mkdir,readFile,writeFile,readdir,stat} from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..'),out=path.join(root,'_site');
await mkdir(path.join(out,'walkthrough'),{recursive:true});
// Deploy the live viewer only; the full project history stays in the repository.
for(const entry of await readdir(path.join(root,'walkthrough'),{withFileTypes:true})){
 if(!entry.isFile()||! /\.(js|json|html|css|jpg|jpeg|png)$/i.test(entry.name)||entry.name.startsWith('package'))continue;
 const from=path.join(root,'walkthrough',entry.name),to=path.join(out,'walkthrough',entry.name);
 if(/\.(js|html)$/.test(entry.name)){
  let source=await readFile(from,'utf8');
  source=source.replaceAll('/walkthrough/','./').replaceAll('/obj/','../obj/');
  await writeFile(to,source);
 }else await cp(from,to);
}
await cp(path.join(root,'obj'),path.join(out,'obj'),{recursive:true});
await cp(path.join(root,'walkthrough/node_modules/three'),path.join(out,'walkthrough/node_modules/three'),{recursive:true});
await writeFile(path.join(out,'.nojekyll'),'');
await writeFile(path.join(out,'index.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bathroom remodel</title><p><a href="walkthrough/?view=remodel">Open bathroom viewer</a></p><script>location.replace('walkthrough/'+(location.search||'?view=remodel')+location.hash)</script></html>`);
// Verify generated files resolve under a project subpath, not the domain root.
const html=await readFile(path.join(out,'walkthrough/index.html'),'utf8');
if(html.includes('"/walkthrough/'))throw new Error('Root-relative viewer URL remains');
for(const file of ['walkthrough/app.js','walkthrough/style.css','walkthrough/design.json','walkthrough/sample-tile-texture.jpg','walkthrough/window-garden.jpg','walkthrough/node_modules/three/build/three.module.js','obj/12_6_2026.obj'])await stat(path.join(out,file));
for(const line of (await readFile(path.join(out,'obj/12_6_2026.mtl'),'utf8')).split('\n'))if(line.trim().startsWith('map_Kd '))await stat(path.join(out,'obj',line.trim().slice(7)));
console.log('Pages viewer built and asset paths verified in _site/');
