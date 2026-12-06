import {Interface,ContractFactory,getAddress} from './vendor/ethers.js';
import {ADDRESSES} from './core.js';
export const HELPER_ABI=['constructor(address cpu_,uint256 id,address container_)','function cpu() view returns(address)','function tokenId() view returns(uint256)','function container() view returns(address)','function applyPatch((string path,bytes32 expected,bool write,string mime,bytes data)[] files,string expectedFallback)'];
const helper=new Interface(HELPER_ABI),store=new Interface(['function setOperator(address,address,uint256)']);
export function buildGrant(container,address,ttl=600){if(!Number.isInteger(ttl)||ttl<1||ttl>3600)throw Error('TTL must be1–3600seconds');return{to:ADDRESSES.registry,data:store.encodeFunctionData('setOperator',[getAddress(container),getAddress(address),ttl]),value:'0x0',chainId:'0xc4'};}
// ttl=0 revocation remains gated until native fork test confirms actual behavior.
export function buildRevoke(container,address){return{to:ADDRESSES.registry,data:store.encodeFunctionData('setOperator',[getAddress(container),getAddress(address),0]),value:'0x0',chainId:'0xc4'};}
export function buildApply(address,candidate){if(!candidate?.files?.length)throw Error('Candidate required');return{to:getAddress(address),data:helper.encodeFunctionData('applyPatch',[candidate.files,candidate.expectedFallback]),value:'0x0',chainId:'0xc4'};}
export async function buildDeployment(snapshot,artifact){if(!snapshot?.supported||!artifact?.bytecode)throw Error('Supported snapshot and compiled artifact required');const f=new ContractFactory(artifact.abi,artifact.bytecode);const tx=await f.getDeployTransaction(snapshot.cpu,snapshot.tokenId,snapshot.container);return{data:tx.data,value:'0x0',chainId:'0xc4'};}
export async function verifyHelper(snapshot,address,{rpc,artifact,fetch:fetcher=globalThis.fetch}={}){
 const {createRpc}=await import('./core.js');const request=typeof rpc==='function'?rpc:createRpc({rpc,fetch:fetcher});
 if(!snapshot?.supported)throw Error('Supported snapshot required');if(BigInt(await request('eth_chainId',[]))!==196n)throw Error('Wrong chain');
 artifact=artifact??await(await fetcher('./LivePatch.artifact.json')).json();
 let expected=artifact.deployedBytecode.slice(2);const values={cpu:snapshot.cpu,container:snapshot.container,tokenId:'0x'+BigInt(snapshot.tokenId).toString(16)};
 for(const[id,refs]of Object.entries(artifact.immutableReferences)){const name=artifact.immutableNames[id];if(!(name in values))throw Error('Unknown immutable');for(const ref of refs){const value=values[name].slice(2).toLowerCase().padStart(ref.length*2,'0');expected=expected.slice(0,ref.start*2)+value+expected.slice((ref.start+ref.length)*2);}}
 const b=await request('eth_getBlockByNumber',['latest',false]);const code=await request('eth_getCode',[getAddress(address),b.number]);if(code.toLowerCase()!=='0x'+expected.toLowerCase())throw Error('Helper runtime/context does not match reviewed artifact');
 for(const name of ['cpu','container','tokenId']){const r=helper.decodeFunctionResult(name,await request('eth_call',[{to:getAddress(address),data:helper.encodeFunctionData(name)},b.number]))[0];if(String(r).toLowerCase()!==String(snapshot[name]).toLowerCase())throw Error('Helper context mismatch');}
 const own=new Interface(['function ownerOf(uint256) view returns(address)']);const current=own.decodeFunctionResult('ownerOf',await request('eth_call',[{to:snapshot.cpu,data:own.encodeFunctionData('ownerOf',[snapshot.tokenId])},b.number]))[0];if(current.toLowerCase()!==snapshot.owner.toLowerCase())throw Error('Owner changed');return{verified:true,address:getAddress(address),block:b.number,owner:current,trust:'Registry remains upgradeable and trusted'};
}
