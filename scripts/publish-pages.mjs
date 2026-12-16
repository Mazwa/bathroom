import {appendFileSync} from 'node:fs';
const env=process.env,{GH_TOKEN,GITHUB_REPOSITORY,GITHUB_SHA,PAGES_ARTIFACT_ID,ACTIONS_ID_TOKEN_REQUEST_URL,ACTIONS_ID_TOKEN_REQUEST_TOKEN}=env;
if(!GH_TOKEN||!GITHUB_REPOSITORY||!GITHUB_SHA||!PAGES_ARTIFACT_ID||!ACTIONS_ID_TOKEN_REQUEST_URL||!ACTIONS_ID_TOKEN_REQUEST_TOKEN)throw new Error('Missing Pages deployment workflow context');
const headers={Authorization:`Bearer ${GH_TOKEN}`,Accept:'application/vnd.github+json','Content-Type':'application/json','X-GitHub-Api-Version':'2022-11-28'};
async function api(path,method='GET',body){
 const r=await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}${path}`,{method,headers,body:body?JSON.stringify(body):undefined});
 if(!r.ok)throw new Error(`Pages API ${method} failed: HTTP ${r.status}`);
 return r.status===204?null:r.json();
}
// Use the artifact already verified through the public REST API, avoiding the
// artifact service's inconsistent list response inside deploy-pages.
const tokenResponse=await fetch(ACTIONS_ID_TOKEN_REQUEST_URL,{headers:{Authorization:`Bearer ${ACTIONS_ID_TOKEN_REQUEST_TOKEN}`}});
if(!tokenResponse.ok)throw new Error(`Workflow identity request failed: HTTP ${tokenResponse.status}`);
const identity=await tokenResponse.json();
const deployment=await api('/pages/deployments','POST',{artifact_id:Number(PAGES_ARTIFACT_ID),pages_build_version:GITHUB_SHA,oidc_token:identity.value});
const id=deployment.id||deployment.status_url?.split('/').pop()||GITHUB_SHA;
console.log(`Created Pages deployment ${id}`);
const failures=new Set(['deployment_failed','deployment_perms_error','deployment_content_failed','deployment_cancelled','deployment_lost']);
for(let attempt=0;attempt<120;attempt++){
 await new Promise(resolve=>setTimeout(resolve,5000));
 const result=await api(`/pages/deployments/${id}`);
 if(result.status==='succeed'){
  if(env.GITHUB_OUTPUT)appendFileSync(env.GITHUB_OUTPUT,`page_url=${deployment.page_url||'https://mazwa.github.io/bathroom/'}\n`);
  console.log('Pages deployment succeeded');process.exit(0);
 }
 if(failures.has(result.status))throw new Error(`Pages deployment failed: ${result.status}`);
 console.log(`Pages deployment status: ${result.status}`);
}
await api(`/pages/deployments/${id}/cancel`,'POST');
throw new Error('Pages deployment timed out');
