'use strict';
const {readReadableBundle,readableBundlePath}=require('./readable-bundle.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {renderCasinoDashboardSource,prepareCasinoDashboardCandidate,region}=require('./casino-dashboard-candidate.cjs');
const {discover,catalog,CORE_CONTRACT}=require('./module-registry.cjs');
const {regions}=require('./sync-feature-sources.cjs');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('candidate renders canonical browser source, registry and standalone bundle without installing anything',()=>{
 const bundle=readReadableBundle(),existing=catalog(root,regions,readableBundlePath());
 const args={read,bundle,manifests:discover(root),appVersion:existing.appVersion,coreContract:CORE_CONTRACT};
 const a=prepareCasinoDashboardCandidate(args),b=prepareCasinoDashboardCandidate(args);
 assert.equal(a.candidate,b.candidate);assert.equal(a.source,renderCasinoDashboardSource());
 assert.equal(a.report.appVersion,existing.appVersion);assert.equal(a.report.sourceCount,existing.sourceCount);
 assert.equal(a.candidate,bundle);
 assert.equal(a.source,read(region.file));
 assert.ok(a.candidate.includes(region.begin+a.source.slice(0,-1)+region.end));
 assert.equal(a.report.modules.find(m=>m.id==='feature.casino').sources[0],region.file);
 assert.equal(readReadableBundle(),bundle);
 assert.ok(bundle.includes(region.begin));
 assert.throws(()=>prepareCasinoDashboardCandidate({...args,read:p=>p===region.file?read(p)+' ':read(p)}),/parity|source/i);
 assert.throws(()=>prepareCasinoDashboardCandidate({...args,bundle:bundle.replace('// END CORE RUNTIME MODULE REGISTRY','// altered')}),/region|anchor/i);
});
class Node{
 constructor(tag,text=null,classes=''){this.tag=tag;this.textContent=text;this.classes=classes;this.children=[];this.attrs={};this.dataset={};this.classList={add:(...c)=>{this.classes+=' '+c.join(' ');}};this.style={setProperty(){}};}
 setAttribute(k,v){this.attrs[k]=v;}
 appendChild(child){if(child.parent)child.remove();child.parent=this;this.children.push(child);return child;}
 remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null;}}
}
const flatten=n=>[n,...n.children.flatMap(flatten)];
test('dormant dashboard uses shared native components; no private data, game actions or network',()=>{
 let created=0;
 const make=(tag,text,parent,classes='')=>{created++;const n=new Node(tag,text,classes);if(parent)parent.appendChild(n);return n;};
 const forbidden=()=>{throw Error('Unexpected live work');};
 const shared=['src/ui/workspace/metric-cards.js','src/ui/workspace/workspace-controls.js'].map(read).join('\n');
 const factory=vm.runInNewContext(shared+'\n'+renderCasinoDashboardSource()+'\nfsCreateCasinoDashboard',{make,button:forbidden,fetch:forbidden,setTimeout:forbidden,localStorage:{getItem:forbidden,setItem:forbidden}});
 const dashboard=factory();assert.equal(created,0);
 const host=new Node('div'),other=new Node('div');const first=dashboard.mount(host);
 const all=flatten(host);
 assert.equal(host.children.length,1);assert.equal(host.children[0].dataset.workspaceState,'unavailable');
 assert.equal(all.filter(n=>n.attrs.role==='listitem').length,11);
 assert.equal(all.filter(n=>n.classes.includes('fs-metric-card')).length,4);
 assert.equal(all.filter(n=>['button','a','input','select'].includes(n.tag)).length,0);
 assert.equal(all.filter(n=>n.textContent==='--').length,4);
 assert.ok(all.some(n=>n.textContent==='History unavailable'));
 const second=dashboard.mount(host);assert.equal(host.children.length,1);
 first.dispose();assert.equal(host.children.length,1);
 const separate=dashboard.mount(other);second.dispose();assert.equal(host.children.length,0);assert.equal(other.children.length,1);
 separate.dispose();separate.dispose();assert.equal(other.children.length,0);
});
