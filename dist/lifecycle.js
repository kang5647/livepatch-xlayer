// Pure lifecycle rules shared by UI and tests. No signing or RPC in this module.
export function sameTarget(a,b){return !!a&&!!b&&a.chainId===b.chainId&&String(a.cpu).toLowerCase()===String(b.cpu).toLowerCase()&&String(a.container).toLowerCase()===String(b.container).toLowerCase()&&String(a.tokenId)===String(b.tokenId);}
export function unresolved(p){return p?.network==='mainnet'&&['broadcast','unknown','confirmed-readback-pending'].includes(p.status);}
export function portable(value){return JSON.parse(JSON.stringify(value,(_,v)=>typeof v==='bigint'?'0x'+v.toString(16):v));}
export function pendingRecord(type,tx,request,base,replacements,context){return portable({type,network:'mainnet',hash:tx.hash,nonce:tx.nonce,status:'broadcast',request,base,replacements,context,target:{chainId:196,cpu:base.cpu,tokenId:base.tokenId,container:base.container,owner:base.owner}});}
export function transactionMatches(p,tx){
 if(!tx||BigInt(tx.chainId)!==196n||String(tx.from).toLowerCase()!==String(p.target.owner).toLowerCase())return false;
 if(p.nonce!==undefined&&Number(tx.nonce)!==Number(p.nonce))return false;
 return String(tx.to??'').toLowerCase()===String(p.request.to??'').toLowerCase()&&String(tx.data??tx.input??'').toLowerCase()===String(p.request.data??'0x').toLowerCase()&&BigInt(tx.value??0)===BigInt(p.request.value??0);
}
export function replacementBinds(p,tx){return !!tx&&BigInt(tx.chainId)===196n&&String(tx.from).toLowerCase()===String(p.target.owner).toLowerCase()&&p.nonce!==undefined&&Number(tx.nonce)===Number(p.nonce);}
export function preserveDraft(base,replacements,reason,network){return replacements?.length?portable({base,replacements,reason,network}):null;}
export function compareDraft(draft,current,network){
 if(!draft||draft.network!==network||!sameTarget(draft.base,current))throw Error('Saved draft belongs to a different app or network.');
 const conflicts=[],safe=[];
 for(const r of draft.replacements){const old=draft.base.files.find(f=>f.path===r.path),now=current.files.find(f=>f.path===r.path);if(!old||!now){conflicts.push({path:r.path,reason:'Path no longer exists',original:old?.content??'',current:now?.content??'',proposed:r.content});continue;}
 const mime=r.mime??old.mime;if(r.content===now.content&&mime===now.mime)continue;
 if(old.content!==now.content||old.mime!==now.mime)conflicts.push({path:r.path,reason:'Both current source and saved draft changed this file',original:old.content,current:now.content,proposed:r.content});
 else safe.push({...r,mime});
 }
 return{conflicts,safe,canStage:conflicts.length===0&&safe.length>0,alreadyPresent:conflicts.length===0&&safe.length===0};
}
