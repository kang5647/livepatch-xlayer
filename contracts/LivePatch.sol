// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
// Trust boundary: this immutable helper trusts the upgradeable SiteRegistry and
// current native NFT/container contracts. It cannot pin another proxy's storage.
interface IStore {
 function fileInfo(address,string calldata) external view returns(uint256,string memory,bytes32,uint256,uint256);
 function read(address,string calldata) external view returns(bytes memory);
 function pathCount(address) external view returns(uint256);
 function pathsRange(address,uint256,uint256) external view returns(string[] memory);
 function fallbackPath(address) external view returns(string memory);
 function putFile(address,string calldata,string calldata,bytes32,bytes calldata) external;
}
interface ICPU {function ownerOf(uint256) external view returns(address);}
interface IContainer {function token() external view returns(uint256,address,uint256);}
interface IOpener {function accountOf(address,uint256) external view returns(address);function isOpened(address,uint256) external view returns(bool);}
interface IFactory {function isCPU(address) external view returns(bool);}
contract LivePatch {
 address public constant REGISTRY=0xd6EFb7adCc9c83dC4924Ad56f6a8E4e969b9ADB6;
 address public constant OPENER=0x536adD8F30f03b69f6fbF29d425A816A0dC50106;
 address public constant FACTORY=0x1f09DAeFA827f02CBb40967cc91b259763760761;
 address public immutable cpu; address public immutable container; uint256 public immutable tokenId;
 bool private entered;
 struct File {string path;bytes32 expected;bool write;string mime;bytes data;}
 event Patched(bytes32 indexed planHash,address indexed owner,uint256 changedFiles);
 constructor(address cpu_,uint256 id,address container_) {
 require(block.chainid==196,"chain");
 require(IFactory(FACTORY).isCPU(cpu_),"cpu");
 require(IOpener(OPENER).isOpened(cpu_,id)&&IOpener(OPENER).accountOf(cpu_,id)==container_,"container");
 (uint256 chain,address c,uint256 t)=IContainer(container_).token();require(chain==196&&c==cpu_&&t==id,"binding");
 cpu=cpu_;tokenId=id;container=container_;
 }
 function validPath(string memory path) public pure returns(bool){
 bytes memory p=bytes(path);if(p.length==0||p.length>240||p[0]==0x2f||p[p.length-1]==0x2f)return false;
 uint256 start;
 for(uint256 i;i<=p.length;i++){
 if(i==p.length||p[i]==0x2f){uint256 n=i-start;if(n==0||(n==1&&p[start]==0x2e)||(n==2&&p[start]==0x2e&&p[start+1]==0x2e))return false;start=i+1;}
 else if(uint8(p[i])<33||uint8(p[i])>126||p[i]==0x5c||p[i]==0x25||p[i]==0x3f||p[i]==0x23)return false;
 }return true;
 }
 function fingerprint(string memory path) public view returns(bytes32){
 (uint256 size,string memory mime,bytes32 sha,uint256 at,uint256 chunks)=IStore(REGISTRY).fileInfo(container,path);
 require(chunks>0&&size<=262144&&bytes(mime).length<=128,"old bounds");
 bytes memory data=IStore(REGISTRY).read(container,path);require(data.length==size&&sha256(data)==sha,"old integrity");
 return keccak256(abi.encode(size,mime,sha,at,chunks,sha256(data)));
 }
 function applyPatch(File[] calldata files,string calldata expectedFallback) external {
 require(!entered,"reentrant");require(msg.sender==ICPU(cpu).ownerOf(tokenId),"owner");entered=true;
 IStore s=IStore(REGISTRY);uint256 count=s.pathCount(container);require(count>0&&count<=8&&count==files.length,"whole site");
 string[] memory paths=s.pathsRange(container,0,count);require(paths.length==count,"manifest");
 require(keccak256(bytes(s.fallbackPath(container)))==keccak256(bytes(expectedFallback)),"fallback changed");
 uint256 oldBytes;uint256 oldChangedBytes;uint256 newBytes;uint256 postBytes;uint256 changed;
 for(uint256 i;i<count;i++){
 require(validPath(files[i].path),"path");require(keccak256(bytes(paths[i]))==keccak256(bytes(files[i].path)),"manifest changed");
 for(uint256 j;j<i;j++)require(keccak256(bytes(files[j].path))!=keccak256(bytes(files[i].path)),"duplicate");
 (uint256 size,,,,)=s.fileInfo(container,files[i].path);oldBytes+=size;require(oldBytes<=262144,"old total");
 require(fingerprint(files[i].path)==files[i].expected,"stale");
 postBytes+=files[i].write?files[i].data.length:size;require(postBytes<=262144,"post total");
 if(files[i].write){oldChangedBytes+=size;require(oldChangedBytes<=8192,"old changed total");changed++;newBytes+=files[i].data.length;require(newBytes<=8192&&bytes(files[i].mime).length>0&&bytes(files[i].mime).length<=128,"new bounds");}
 else require(files[i].data.length==0,"unused data");
 }
 require(changed>0,"no changes");
 for(uint256 i;i<count;i++)if(files[i].write){s.putFile(container,files[i].path,files[i].mime,sha256(files[i].data),files[i].data);require(keccak256(s.read(container,files[i].path))==keccak256(files[i].data),"readback");}
 emit Patched(keccak256(abi.encode(files,expectedFallback)),msg.sender,changed);entered=false;
 }
}
