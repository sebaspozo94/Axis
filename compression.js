/* AXIS V2.0.1: bounded, lossless gzip for encrypted cloud vaults. */
(function(root){'use strict';
const MAX_PLAIN=128*1024*1024,MAX_PACKED=25*1024*1024;
const supported=()=>typeof CompressionStream==='function'&&typeof DecompressionStream==='function'&&typeof Blob==='function';
async function transform(input,encode,limit){
 if(!supported())throw Error('Gzip is unavailable in this browser. Update the browser before using compressed sync.');
 if(input.byteLength>(encode?MAX_PLAIN:MAX_PACKED))throw Error('Vault exceeds supported compression size.');
 const reader=new Blob([input]).stream().pipeThrough(encode?new CompressionStream('gzip'):new DecompressionStream('gzip')).getReader(),chunks=[];let size=0;
 try{while(true){const r=await reader.read();if(r.done)break;size+=r.value.byteLength;if(size>limit){await reader.cancel();throw Error('Vault exceeds safe decompression or compression limit.');}chunks.push(r.value);}}finally{reader.releaseLock();}
 const out=new Uint8Array(size);let at=0;for(const c of chunks){out.set(c,at);at+=c.byteLength;}return out;
}
const pack=input=>transform(input,true,MAX_PACKED);
const unpack=input=>transform(input,false,MAX_PLAIN);
async function estimate(data){const input=new TextEncoder().encode(JSON.stringify(data)),plainBytes=input.byteLength,packed=await pack(input);return {plainBytes,packedBytes:packed.byteLength,legacyBytes:Math.ceil((plainBytes+16)/3)*4+512,compressedBytes:Math.ceil((packed.byteLength+16)/3)*4+512};}
const api={supported,pack,unpack,estimate,MAX_PLAIN,MAX_PACKED};if(typeof module==='object'&&module.exports)module.exports=api;else root.AxisCompression=api;
})(typeof window==='object'?window:globalThis);
