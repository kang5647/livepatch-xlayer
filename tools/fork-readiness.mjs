// Never construct a signer until the endpoint identifies this exact spawned fork.
export async function waitForOwnedFork({url,forkUrl,block,alive,fetcher=fetch,attempts=40,pause=ms=>new Promise(r=>setTimeout(r,ms))}){
 for(let i=0;i<attempts;i++){
  if(!alive())throw Error('Local fork process exited before readiness');
  let info;try{const r=await fetcher(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'anvil_nodeInfo',params:[]}),signal:AbortSignal.timeout(1000)});const j=await r.json();if(j.error)throw Error(j.error.message);info=j.result;}catch{if(!alive())throw Error('Local fork process exited before readiness');await pause(100);continue;}
  if(!alive())throw Error('Local fork process exited before readiness');
  if(info?.environment?.chainId!==196||info?.forkConfig?.forkUrl!==forkUrl||Number(info?.forkConfig?.forkBlockNumber)!==block)throw Error('RPC endpoint is not the exact spawned fork');
  return info;
 }throw Error('Local fork readiness timed out; no provider or signer created');
}
