import {AbiCoder,Interface,keccak256,sha256,toUtf8Bytes,toUtf8String,getAddress} from './vendor/ethers.js';
export const LIMITS=Object.freeze({files:8,oldBytes:262144,newBytes:8192,pathBytes:240});
export const ADDRESSES=Object.freeze({registry:'0xd6efb7adcc9c83dc4924ad56f6a8e4e969b9adb6',opener:'0x536add8f30f03b69f6fbf29d425a816a0dc50106',factory:'0x1f09daefa827f02cbb40967cc91b259763760761',implementation:'0xa85c4143d1d4a77f54b8e4ecc9e6d1418afea45f'});
export const IMPL_SLOT='0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc';
export const READ_ABI=['function accountOf(address,uint256) view returns(address)','function isOpened(address,uint256) view returns(bool)','function isCPU(address) view returns(bool)','function token() view returns(uint256,address,uint256)','function ownerOf(uint256) view returns(address)','function pathCount(address) view returns(uint256)','function pathsRange(address,uint256,uint256) view returns(string[])','function fallbackPath(address) view returns(string)','function fileInfo(address,string) view returns(uint256,string,bytes32,uint256,uint256)','function read(address,string) view returns(bytes)'];
const iface=new Interface(READ_ABI), coder=AbiCoder.defaultAbiCoder();
export function validPath(path){return typeof path==='string'&&path.length>0&&path.length<=240&&/^[\x21-\x7e]+$/.test(path)&&!/[\\%?#]/.test(path)&&path.split('/').every(x=>x&&x!=='.'&&x!=='..');}
export function fingerprint(file){return keccak256(coder.encode(['uint256','string','bytes32','uint256','uint256','bytes32'],[file.size,file.mime,file.sha256,file.updatedAt,file.chunkCount,sha256(toUtf8Bytes(file.content))]));}
export function createRpc({rpc='https://rpc.xlayer.tech',fetch:fetcher=globalThis.fetch}={}){let id=0;return async(method,params=[])=>{if(!/^(eth_chainId|eth_blockNumber|eth_getBlockByNumber|eth_getStorageAt|eth_getCode|eth_call)$/.test(method))throw Error('Read-only RPC method required');const r=await fetcher(rpc,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:++id,method,params}),signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(`RPC HTTP ${r.status}`);const text=await r.text();if(text.length>2000000)throw Error('RPC reply exceeds bounded read budget');const j=JSON.parse(text);if(j.error)throw Error(j.error.message||'RPC error');return j.result;};}
export async function snapshotSite(target,options={}){
 const rpc=typeof options.rpc==='function'?options.rpc:createRpc(options);const result={chainId:196,registry:ADDRESSES.registry,files:[],supported:false,reason:null,trust:'Single RPC observation; upgradeable registry trusted. No onchain implementation pin guarantee.'};
 try{
 if(BigInt(await rpc('eth_chainId'))!==196n)throw Error('Expected X Layer chain196');
 const b=await rpc('eth_getBlockByNumber',['latest',false]);result.block={number:b.number,hash:b.hash,timestamp:b.timestamp};const at=b.number;
 const call=async(address,name,args=[])=>iface.decodeFunctionResult(name,await rpc('eth_call',[{to:address,data:iface.encodeFunctionData(name,args)},at]));
 result.impl='0x'+(await rpc('eth_getStorageAt',[ADDRESSES.registry,IMPL_SLOT,at])).slice(-40);if(result.impl.toLowerCase()!==ADDRESSES.implementation)throw Error('Registry implementation differs from reviewed client pin');
 result.cpu=getAddress(target.cpu);result.tokenId=String(BigInt(target.tokenId));
 if(!(await call(ADDRESSES.factory,'isCPU',[result.cpu]))[0])throw Error('Processor not registered');
 if(!(await call(ADDRESSES.opener,'isOpened',[result.cpu,result.tokenId]))[0])throw Error('Container not opened');
 result.container=(await call(ADDRESSES.opener,'accountOf',[result.cpu,result.tokenId]))[0];if(target.container&&getAddress(target.container)!==result.container)throw Error('Container mismatch');
 const token=await call(result.container,'token');if(token[0]!==196n||token[1]!==result.cpu||String(token[2])!==result.tokenId)throw Error('Container token binding mismatch');
 result.owner=(await call(result.cpu,'ownerOf',[result.tokenId]))[0];
 const count=Number((await call(ADDRESSES.registry,'pathCount',[result.container]))[0]);result.pathCount=count;if(count<1||count>8)throw Error('V1 supports complete sites with1–8files only');
 const paths=Array.from((await call(ADDRESSES.registry,'pathsRange',[result.container,0,count]))[0]);if(paths.length!==count||new Set(paths).size!==count||paths.some(p=>!validPath(p)))throw Error('Unsupported or duplicate paths');
 result.fallback=(await call(ADDRESSES.registry,'fallbackPath',[result.container]))[0];let total=0;
 const entries=[];for(const path of paths){const info=await call(ADDRESSES.registry,'fileInfo',[result.container,path]);const file={path,size:Number(info[0]),mime:info[1],sha256:info[2],updatedAt:String(info[3]),chunkCount:Number(info[4])};total+=file.size;if(total>262144||file.chunkCount<1||toUtf8Bytes(file.mime).length>128)throw Error('Whole-site old byte budget or metadata unsupported');entries.push(file);}
 for(const file of entries){const hex=(await call(ADDRESSES.registry,'read',[result.container,file.path]))[0];if((hex.length-2)/2!==file.size||sha256(hex)!==file.sha256)throw Error('File hash/size mismatch');try{file.content=toUtf8String(hex);}catch{throw Error('V1 accepts UTF-8 text files only');}file.fingerprint=fingerprint(file);result.files.push(file);}
 const again=await rpc('eth_getBlockByNumber',[at,false]);if(again.hash!==b.hash)throw Error('Pinned block changed');result.oldBytes=total;result.supported=true;return result;
 }catch(e){result.reason=e.message;return result;}
}
export function validateSnapshot(snapshot){
 if(!snapshot?.supported||snapshot.chainId!==196||snapshot.registry?.toLowerCase()!==ADDRESSES.registry)throw Error('Supported fresh snapshot required');
 if(!Array.isArray(snapshot.files)||snapshot.files.length<1||snapshot.files.length>8)throw Error('Whole-site file limit');
 let total=0;const seen=new Set();for(const f of snapshot.files){if(!validPath(f.path)||seen.has(f.path))throw Error('Invalid/duplicate path');seen.add(f.path);const bytes=toUtf8Bytes(f.content);if(bytes.length!==f.size||sha256(bytes)!==f.sha256||fingerprint(f)!==f.fingerprint)throw Error('Snapshot file integrity');total+=f.size;}if(total>262144)throw Error('Old byte limit');return true;
}
export function proposePatch(snapshot,replacements){
 validateSnapshot(snapshot);if(!Array.isArray(replacements)||!replacements.length)throw Error('At least one replacement required');const map=new Map();for(const r of replacements){if(!r||typeof r.content!=='string'||map.has(r.path)||!snapshot.files.some(f=>f.path===r.path))throw Error('Existing unique text paths only');map.set(r.path,r);}
 let newBytes=0;let oldChangedBytes=0;let postBytes=0;const changedPaths=[];const files=snapshot.files.map(f=>{const r=map.get(f.path);const mime=r?.mime??f.mime;if(typeof mime!=='string'||!mime.length||toUtf8Bytes(mime).length>128||!/^[a-zA-Z0-9.+/;= -]+$/.test(mime))throw Error('Invalid MIME');const write=!!r&&(r.content!==f.content||mime!==f.mime);const data=write?'0x'+Array.from(toUtf8Bytes(r.content),x=>x.toString(16).padStart(2,'0')).join(''):'0x';postBytes+=write?(data.length-2)/2:f.size;if(write){oldChangedBytes+=f.size;newBytes+=(data.length-2)/2;changedPaths.push(f.path);}return{path:f.path,expected:f.fingerprint,write,mime,data};});
 if(oldChangedBytes>8192)throw Error('Original changed files exceed8192bytes; immediate undo would not fit');if(postBytes>262144)throw Error('Resulting whole site exceeds262144bytes');if(!changedPaths.length)throw Error('No changes');if(newBytes>8192)throw Error('Changed files exceed8192bytes');const expectedFallback=snapshot.fallback;const planHash=keccak256(coder.encode(['tuple(string path,bytes32 expected,bool write,string mime,bytes data)[]','string'],[files,expectedFallback]));return{snapshot,files,expectedFallback,changedPaths,newBytes,oldChangedBytes,postBytes,planHash};
}
export const validatePatch=proposePatch;
