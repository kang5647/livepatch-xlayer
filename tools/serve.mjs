import http from 'node:http';
import {readFile,stat,appendFile,mkdir} from 'node:fs/promises';
import {randomUUID,createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {JsonRpcProvider,Contract,sha256,toUtf8Bytes} from '../dist/vendor/ethers.js';
import {snapshotSite,proposePatch,ADDRESSES} from '../dist/core.js';
import {verifyHelper,buildGrant,buildApply} from '../dist/xlayer.js';
const root=path.resolve(fileURLToPath(new URL('../dist/',import.meta.url)));
const sessionPath=fileURLToPath(new URL('../tests/artifacts/fork-session.json',import.meta.url));
const evidencePath=fileURLToPath(new URL('../tests/artifacts/ui-rehearsal-log.jsonl',import.meta.url));
const summarize=s=>({block:s?.block,supported:s?.supported,reason:s?.reason,container:s?.container,owner:s?.owner,fallback:s?.fallback,files:(s?.files??[]).slice(0,8).map(({path,size,mime,sha256,fingerprint})=>({path,size,mime,sha256,fingerprint}))});
async function persistEvidence(record){await mkdir(path.dirname(evidencePath),{recursive:true});const text=JSON.stringify({...record,recordedAt:new Date().toISOString()});if(Buffer.byteLength(text)>100000)throw Error('Evidence record exceeds local bound');await appendFile(evidencePath,text+'\n',{mode:0o600});}
let writing=false;
async function forkSession(){const s=JSON.parse(await readFile(sessionPath,'utf8'));const u=new URL(s.rpc);if(u.protocol!=='http:'||u.hostname!=='127.0.0.1'||u.port!=='18458')throw Error('Only the owned local fork is accepted');return s;}
async function rehearsal(body){
 const s=await forkSession();const attemptId=randomUUID();const evidence={attemptId,localOnly:true,operation:body.operation,forkBlock:s.forkBlock,target:s.target,owner:s.owner,helper:s.helper,planHash:typeof body.planHash==='string'?body.planHash.slice(0,66):null};const log=(event,details={})=>persistEvidence({...evidence,event,...details});const provider=new JsonRpcProvider(s.rpc,undefined,{cacheTimeout:-1});provider.pollingInterval=100;
 try{
  if((await provider.getNetwork()).chainId!==196n)throw Error('Local fork chain mismatch');
  if(!String(await provider.send('web3_clientVersion',[])).toLowerCase().includes('anvil'))throw Error('Owned local Anvil fork required');
  const signer=await provider.getSigner(s.owner);const current=await snapshotSite(s.target,{rpc:s.rpc});if(!current.supported)throw Error(current.reason);
  await verifyHelper(current,s.helper,{rpc:s.rpc,artifact:JSON.parse(await readFile(path.join(root,'LivePatch.artifact.json'),'utf8'))});
  evidence.before=summarize(current);evidence.artifactSha256=createHash('sha256').update(await readFile(path.join(root,'LivePatch.artifact.json'))).digest('hex');
  if(body.operation==='conflict'){
   const f=current.files.find(x=>x.path==='config.json');if(!f)throw Error('Fixture config unavailable');const content=f.content+'\n';
   const store=new Contract(ADDRESSES.registry,['function putFile(address,string,string,bytes32,bytes)'],signer);
   await log('validated-conflict-attempt');const receipt=await(await store.putFile(current.container,f.path,f.mime,sha256(toUtf8Bytes(content)),toUtf8Bytes(content),{gasLimit:3000000})).wait();
   const after=await snapshotSite(s.target,{rpc:s.rpc});await log('conflict-confirmed',{receipt:receipt.toJSON(),after:summarize(after)});return{localOnly:true,operation:'conflict',receipt:receipt.toJSON(),snapshot:after};
  }
  if(body.operation!=='apply')throw Error('Unsupported local operation');
  if(body.base?.container?.toLowerCase()!==s.target.container.toLowerCase()||body.base?.cpu?.toLowerCase()!==s.target.cpu.toLowerCase()||String(body.base?.tokenId)!==String(s.target.tokenId))throw Error('Only the owned local fixture target is accepted');
  const candidate=proposePatch(body.base,body.replacements);if(candidate.planHash!==body.planHash)throw Error('Reviewed plan hash mismatch');
  // This explicit local rehearsal renews ONLY this local fixture's short-lived grant.
  await log('validated-apply-attempt',{changedPaths:candidate.changedPaths,newBytes:candidate.newBytes,oldChangedBytes:candidate.oldChangedBytes});
  const grantReceipt=await(await signer.sendTransaction(buildGrant(s.target.container,s.helper,600))).wait();await log('grant-confirmed',{receipt:grantReceipt.toJSON(),ttlSeconds:600});
  let receipt;try{receipt=await(await signer.sendTransaction({...buildApply(s.helper,candidate),gasLimit:8000000})).wait();}catch(e){
   const after=await snapshotSite(s.target,{rpc:s.rpc});const unchanged=current.files.every(f=>after.files.find(x=>x.path===f.path)?.fingerprint===f.fingerprint);
   await log('apply-reverted',{receipt:e.receipt?.toJSON?.()??null,unchanged,after:summarize(after),error:String(e.shortMessage??e.message).slice(0,500)});
   const error=Error(`Local apply reverted. ${unchanged?'No patch files changed.':'Inspect current file state.'} The candidate is retained.`);error.status=409;throw error;
  }
  await log('apply-mined',{receipt:receipt.toJSON()});const after=await snapshotSite(s.target,{rpc:s.rpc});for(const r of body.replacements){const f=after.files.find(x=>x.path===r.path);if(f?.content!==r.content||f.mime!==(r.mime??body.base.files.find(x=>x.path===r.path).mime))throw Error('Local receipt confirmed; current readback differs');}
  await log('apply-confirmed',{receipt:receipt.toJSON(),after:summarize(after)});return{localOnly:true,receipt:receipt.toJSON(),snapshot:after};
 }catch(e){await log('attempt-ended-error',{error:String(e.shortMessage??e.message).slice(0,500),status:e.status??400,receipt:e.receipt?.toJSON?.()??null});throw e;}finally{provider.destroy();}
}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,'http://localhost');let p=decodeURIComponent(u.pathname);if(p==='/')p='/index.html';
  const json=(code,value)=>{res.writeHead(code,{'content-type':'application/json','cache-control':'no-store'});res.end(JSON.stringify(value));};
  if(p==='/api/fork-session'&&req.method==='GET'){
   try{const s=await forkSession();json(200,{rpc:s.rpc,target:s.target,helper:s.helper,owner:s.owner,forkBlock:s.forkBlock,networkLabel:s.networkLabel});}catch{json(404,{error:'No owned local fork session is running.'});}return;
  }
  if(p==='/api/rehearsal'&&req.method==='POST'){
   const host=req.headers.host,origin=req.headers.origin;
   if(!/^(127\.0\.0\.1|localhost):\d+$/.test(host??'')||origin!==`http://${host}`||!req.headers['content-type']?.startsWith('application/json')){json(403,{error:'Local same-origin JSON request required'});return;}
   if(writing){json(409,{error:'Another local rehearsal is running'});return;}
   let input='';for await(const chunk of req){input+=chunk;if(Buffer.byteLength(input)>131072){json(413,{error:'Local request too large'});return;}}
   writing=true;try{json(200,await rehearsal(JSON.parse(input)));}catch(e){json(e.status??400,{error:e.shortMessage??e.message});}finally{writing=false;}return;
  }
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end('Read-only static preview');return;}
  const f=path.resolve(root,'.'+p);if(!f.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  if(!(await stat(f)).isFile())throw Error('not file');const body=await readFile(f);res.writeHead(200,{'content-type':types[path.extname(f)]??'application/octet-stream','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'});res.end(req.method==='HEAD'?undefined:body);
 }catch{res.writeHead(404);res.end('Not found');}
});
server.listen(Number(process.env.PORT??4175),'127.0.0.1',()=>console.log(`Livepatch preview: http://127.0.0.1:${server.address().port}`));
process.on('SIGTERM',()=>server.close());process.on('SIGINT',()=>server.close());
