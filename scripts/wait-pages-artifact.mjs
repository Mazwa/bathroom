import {appendFileSync} from 'node:fs';
const {GH_TOKEN,GITHUB_REPOSITORY,GITHUB_RUN_ID,PAGES_ARTIFACT_NAME}=process.env;
if(!GH_TOKEN||!GITHUB_REPOSITORY||!GITHUB_RUN_ID||!PAGES_ARTIFACT_NAME)throw new Error('Missing Pages workflow context');
// Artifact upload and Actions metadata can become visible at different times.
for(let attempt=0;attempt<24;attempt++){
 const url=`https://api.github.com/repos/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}/artifacts?per_page=100&name=${encodeURIComponent(PAGES_ARTIFACT_NAME)}&poll=${attempt}`;
 const response=await fetch(url,{headers:{Authorization:`Bearer ${GH_TOKEN}`,Accept:'application/vnd.github+json','Cache-Control':'no-cache'}});
 if(!response.ok)throw new Error(`Artifact availability check failed: HTTP ${response.status}`);
 const data=await response.json(),matches=data.artifacts.filter(a=>a.name===PAGES_ARTIFACT_NAME&&!a.expired);
 if(matches.length===1){console.log('Pages package is available');if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,`artifact_id=${matches[0].id}\n`);process.exit(0);}
 if(matches.length>1)throw new Error('Multiple matching Pages packages');
 console.log('Waiting for uploaded Pages package to appear in Actions metadata');
 await new Promise(resolve=>setTimeout(resolve,5000));
}
throw new Error('Pages package did not become available within two minutes');
