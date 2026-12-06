import {parse} from './vendor/acorn.js';

// This renderer never receives wallet objects, parent storage, or publication APIs.
// It supports bounded static text applications, not arbitrary server applications.
const ORIGIN='https://preview.livepatch.invalid/';
function dataURL(text,mime='text/javascript') {
  const bytes=new TextEncoder().encode(text);let raw='';for(const b of bytes)raw+=String.fromCharCode(b);
  return `data:${mime};base64,${btoa(raw)}`;
}
function resolve(name,from='index.html') {
  const u=new URL(name,new URL(from,ORIGIN));
  if(u.origin!==new URL(ORIGIN).origin||u.search||u.hash)throw Error('Preview supports local files without query strings only: '+name);
  return decodeURIComponent(u.pathname.slice(1));
}
function walk(node,visit){if(!node||typeof node!=='object')return;visit(node);for(const [key,value] of Object.entries(node)){if(key==='start'||key==='end')continue;if(Array.isArray(value))value.forEach(v=>walk(v,visit));else if(value&&typeof value==='object')walk(value,visit);}}
export function previewDocument(files,{title='Application preview'}={}) {
  const entries=new Map(files.map(f=>[f.path,f]));const entry=entries.get('index.html');
  if(!entry)throw Error('Preview requires index.html. Files remain available for export.');
  const compiled=new Map(),visiting=new Set();
  function transform(code,path,module=true) {
    const ast=parse(code,{ecmaVersion:'latest',sourceType:module?'module':'script',allowAwaitOutsideFunction:module});const edits=[];
    walk(ast,n=>{
      if(['ImportDeclaration','ExportAllDeclaration','ExportNamedDeclaration'].includes(n.type)&&n.source){edits.push({start:n.source.start,end:n.source.end,text:JSON.stringify(buildModule(resolve(n.source.value,path)))});}
      if(n.type==='ImportExpression'){
        if(n.source.type!=='Literal'||typeof n.source.value!=='string')throw Error('Variable dynamic imports are unsupported in isolated preview.');
        edits.push({start:n.source.start,end:n.source.end,text:JSON.stringify(buildModule(resolve(n.source.value,path)))});
      }
      if(n.type==='MemberExpression'&&!n.computed&&n.property?.name==='url'&&n.object?.type==='MetaProperty'&&n.object.meta.name==='import')edits.push({start:n.start,end:n.end,text:JSON.stringify(new URL(path,ORIGIN).href)});
    });
    for(const e of edits.sort((a,b)=>b.start-a.start))code=code.slice(0,e.start)+e.text+code.slice(e.end);return code;
  }
  function buildModule(path) {
    if(compiled.has(path))return compiled.get(path);if(visiting.has(path))throw Error('Cyclic modules are unsupported in this preview.');
    const file=entries.get(path);if(!file)throw Error('Missing preview module: '+path);visiting.add(path);
    const url=dataURL(transform(file.content,path,true));compiled.set(path,url);visiting.delete(path);return url;
  }
  const doc=new DOMParser().parseFromString(entry.content,'text/html');
  doc.querySelectorAll('base,meta[http-equiv="Content-Security-Policy"],meta[http-equiv="refresh"]').forEach(n=>n.remove());
  for(const script of doc.querySelectorAll('script')){
    if(script.type&&script.type!=='module'&&!/javascript/.test(script.type))continue;
    const src=script.getAttribute('src'),path=src?resolve(src):'index.html';const content=src?entries.get(path)?.content:script.textContent;
    if(content===undefined)throw Error('Missing script: '+path);
    script.removeAttribute('src');script.textContent=transform(content,path,script.type==='module');
  }
  for(const link of doc.querySelectorAll('link[rel="stylesheet"]')){
    const path=resolve(link.getAttribute('href'));const file=entries.get(path);if(!file)throw Error('Missing stylesheet: '+path);
    const style=doc.createElement('style');style.textContent=file.content;link.replaceWith(style);
  }
  for(const img of doc.querySelectorAll('img[src]')){
    const name=img.getAttribute('src');if(name.startsWith('data:'))continue;
    const path=resolve(name);const file=entries.get(path);if(!file)throw Error('Missing image: '+path);img.src=dataURL(file.content,file.mime);
  }
  const map=Object.fromEntries(files.map(f=>[new URL(f.path,ORIGIN).href,{content:f.content,mime:f.mime}]));
  const bootstrap=`(()=>{document.documentElement.dataset.previewBoot='ready';const files=${JSON.stringify(map).replaceAll('<','\\u003c')};const base=${JSON.stringify(ORIGIN)};window.fetch=async(input,init={})=>{const method=String(init.method??input?.method??'GET').toUpperCase();if(method!=='GET'&&method!=='HEAD')throw Error('Preview supports read-only GET/HEAD fetch, not '+method);const u=new URL(typeof input==='string'?input:(input instanceof URL?input.href:input.url),base).href;const f=files[u];if(!f)throw Error('Resource not in preview snapshot: '+u);return new Response(method==='HEAD'?null:f.content,{status:200,headers:{'content-type':f.mime}})};document.addEventListener('click',e=>{const a=e.target.closest?.('a');if(a&&a.getAttribute('href')&&!a.getAttribute('href').startsWith('#'))e.preventDefault()},true);document.addEventListener('submit',e=>e.preventDefault(),true);window.addEventListener('error',e=>parent.postMessage({type:'livepatch-preview-error',message:String(e.message)},'*'));window.addEventListener('unhandledrejection',e=>parent.postMessage({type:'livepatch-preview-error',message:String(e.reason?.message??e.reason)},'*'));})();`;
  const boot=doc.createElement('script');boot.textContent=bootstrap;doc.head.prepend(boot);
  const csp=doc.createElement('meta');csp.httpEquiv='Content-Security-Policy';csp.content="default-src 'none'; script-src 'unsafe-inline' data: blob:; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'none'; object-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'; navigate-to 'none'";doc.head.prepend(csp);
  const t=doc.createElement('title');t.textContent=title;doc.head.append(t);
  return '<!doctype html>'+doc.documentElement.outerHTML;
}
