import test from 'node:test';import assert from 'node:assert/strict';
import{sha256,toUtf8Bytes,Interface}from'../dist/vendor/ethers.js';
import{validPath,fingerprint,proposePatch,validateSnapshot,snapshotSite,READ_ABI,ADDRESSES}from'../dist/core.js';
import{buildGrant,buildRevoke,buildApply,verifyHelper}from'../dist/xlayer.js';
function snapshot(){const files=[{path:'index.html',content:'<script src="app.js"></script>',mime:'text/html'},{path:'app.js',content:'const x=1;',mime:'text/javascript'},{path:'config.json',content:'{"capacity":8}',mime:'application/json'}].map(f=>{Object.assign(f,{size:toUtf8Bytes(f.content).length,sha256:sha256(toUtf8Bytes(f.content)),updatedAt:'100',chunkCount:1});f.fingerprint=fingerprint(f);return f});return{supported:true,chainId:196,registry:ADDRESSES.registry,cpu:'0x1111111111111111111111111111111111111111',container:'0x2222222222222222222222222222222222222222',tokenId:'1',owner:'0x3333333333333333333333333333333333333333',fallback:'index.html',files};}
test('canonical paths reject traversal, percent aliases and empty components',()=>{for(const p of ['../x','a/../b','/index.html','a//b','a/','a%2fb','a\\b','a?x','a#x','.','a/./b'])assert.equal(validPath(p),false,p);assert.equal(validPath('assets/app-v1.js'),true)});
test('patch retains entire untouched read dependency and exact list order',()=>{const s=snapshot(),c=proposePatch(s,[{path:'app.js',content:'const x=2;'}]);assert.deepEqual(c.files.map(f=>f.path),s.files.map(f=>f.path));assert.equal(c.files[2].write,false);assert.equal(c.files[2].expected,s.files[2].fingerprint);assert.equal(c.files[2].data,'0x');assert.equal(c.expectedFallback,'index.html')});
test('mutation of imported snapshot bytes invalidates proposal',()=>{const s=snapshot();s.files[2].content='{"capacity":9}';assert.throws(()=>validateSnapshot(s),/integrity/)});
test('new, duplicate and unchanged replacements fail',()=>{const s=snapshot();assert.throws(()=>proposePatch(s,[{path:'new.js',content:'x'}]));assert.throws(()=>proposePatch(s,[{path:'app.js',content:'x'},{path:'app.js',content:'y'}]));assert.throws(()=>proposePatch(s,[{path:'app.js',content:s.files[1].content}]),/No changes/)});
test('newbyte cap counts UTF8 bytes, not JS characters',()=>{const s=snapshot();assert.equal(proposePatch(s,[{path:'app.js',content:'é'.repeat(4096)}]).newBytes,8192);assert.throws(()=>proposePatch(s,[{path:'app.js',content:'é'.repeat(4097)}]),/8192/)});
test('whole-site file and oldbyte caps cannot be bypassed with imported supported flag',()=>{const s=snapshot();s.files=Array.from({length:9},(_,i)=>({...s.files[0],path:`f${i}`}));assert.throws(()=>validateSnapshot(s),/file limit/)});
test('grantTTL bounded; revoke encodeszero and unsigned tx carrieschain',()=>{const c=snapshot().container,h='0x4444444444444444444444444444444444444444';assert.throws(()=>buildGrant(c,h,0));assert.throws(()=>buildGrant(c,h,3601));assert.equal(buildGrant(c,h,600).chainId,'0xc4');const iface=new Interface(['function setOperator(address,address,uint256)']);assert.equal(iface.decodeFunctionData('setOperator',buildRevoke(c,h).data)[2],0n)});
test('unsupported large site refuses before reading any file bytes',async()=>{const s=snapshot(),iface=new Interface(READ_ABI);let reads=0;const rpc=async(method,args)=>{if(method==='eth_chainId')return'0xc4';if(method==='eth_getBlockByNumber')return{number:'0x1',hash:'0xabc',timestamp:'0x1'};if(method==='eth_getStorageAt')return'0x'+ADDRESSES.implementation.slice(2).padStart(64,'0');const call=iface.parseTransaction({data:args[0].data});const values={isCPU:[true],isOpened:[true],accountOf:[s.container],token:[196,s.cpu,1],ownerOf:[s.owner],pathCount:[9]};if(call.name==='read')reads++;return iface.encodeFunctionResult(call.name,values[call.name]);};const result=await snapshotSite({cpu:s.cpu,tokenId:1},{rpc});assert.equal(result.supported,false);assert.match(result.reason,/1–8/);assert.equal(reads,0)});
test('helper verification rejects spoofed runtime before trusting getters',async()=>{const rpc=async m=>m==='eth_chainId'?'0xc4':m==='eth_getBlockByNumber'?{number:'0x1'}:'0x00';await assert.rejects(()=>verifyHelper(snapshot(),'0x4444444444444444444444444444444444444444',{rpc,artifact:{deployedBytecode:'0x6000',immutableReferences:{},immutableNames:{}}}),/runtime/)});
test('small replacement cannot grow a nearly full site beyond future-edit limit',()=>{
 const s=snapshot();const contents=['x'.repeat(245760),'y'.repeat(8191),'z'];
 s.files.forEach((f,i)=>{f.content=contents[i];f.size=toUtf8Bytes(f.content).length;f.sha256=sha256(toUtf8Bytes(f.content));f.fingerprint=fingerprint(f)});
 const exact=proposePatch(s,[{path:'config.json',content:'n'.repeat(8192)}]);assert.equal(exact.postBytes,262143);
 // 253,952 bytes remain untouched; replacing the one-byte file with8KiB hits256KiB exactly.
 s.files[1].content+='y';s.files[1].size++;s.files[1].sha256=sha256(toUtf8Bytes(s.files[1].content));s.files[1].fingerprint=fingerprint(s.files[1]);
 assert.equal(proposePatch(s,[{path:'config.json',content:'n'.repeat(8192)}]).postBytes,262144);
 s.files[1].content+='y';s.files[1].size++;s.files[1].sha256=sha256(toUtf8Bytes(s.files[1].content));s.files[1].fingerprint=fingerprint(s.files[1]);
 assert.throws(()=>proposePatch(s,[{path:'config.json',content:'n'.repeat(8192)}]),/Resulting whole site exceeds262144/);
});
test('symmetric changed-byte limit rejects shrinking8193 and permits8192',()=>{
 const s=snapshot(),f=s.files[1];const set=n=>{f.content='x'.repeat(n);f.size=n;f.sha256=sha256(toUtf8Bytes(f.content));f.fingerprint=fingerprint(f)};
 set(8193);assert.throws(()=>proposePatch(s,[{path:'app.js',content:'small'}]),/Original changed files exceed8192/);
 set(8192);const c=proposePatch(s,[{path:'app.js',content:'small'}]);assert.equal(c.oldChangedBytes,8192);assert.equal(c.newBytes,5);
});
test('symmetric limit aggregates all modified originals, excluding read-only dependencies',()=>{
 const s=snapshot();for(const f of s.files.slice(0,2)){f.content='x'.repeat(4097);f.size=4097;f.sha256=sha256(toUtf8Bytes(f.content));f.fingerprint=fingerprint(f)};
 assert.throws(()=>proposePatch(s,[{path:'index.html',content:'a'},{path:'app.js',content:'b'}]),/Original changed files exceed8192/);
 assert.equal(proposePatch(s,[{path:'app.js',content:'b'}]).oldChangedBytes,4097);
});
