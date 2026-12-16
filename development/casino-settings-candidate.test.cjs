'use strict';
const {readReadableBundle}=require('./readable-bundle.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {normalizeCasinoSettings,defaults,renderCasinoSettingsSource}=require('./casino-settings-candidate.cjs');
const valid={version:1,owner:123,mode:'advanced',theme:'dark',games:{slots:false,'russian-roulette':true},reportRange:'90d',inactivitySeconds:600};
test('owner scoped presentation contract rejects consent and secret fields',()=>{
 const value=normalizeCasinoSettings(valid,123);
 assert.equal(value.mode,'advanced');assert.equal(value.games.slots,false);assert.equal(value.games.blackjack,null);assert.equal(value.inactivitySeconds,600);
 assert.equal(normalizeCasinoSettings(valid,456),null);
 for(const bad of [{...valid,consent:true},{...valid,key:'secret'},{...valid,games:{unknown:true}},{...valid,games:{slots:1}},{...valid,reportRange:'all'},{...valid,inactivitySeconds:59},{...valid,inactivitySeconds:86401}])assert.equal(normalizeCasinoSettings(bad,123),null);
 assert.equal(defaults.mode,'basic');assert.equal(defaults.inactivitySeconds,1800);assert.equal(defaults.reportRange,'30d');
 assert.ok(Object.isFrozen(value.games));
});
class Node{
 constructor(tag,text=null,classes=''){this.tag=tag;this.textContent=text;this.classes=classes;this.children=[];this.attrs={};this.dataset={};}
 setAttribute(k,v){this.attrs[k]=v;}
 appendChild(child){child.parent=this;this.children.push(child);return child;}
 remove(){if(this.parent){this.parent.children=this.parent.children.filter(n=>n!==this);this.parent=null;}}
}
const flatten=n=>[n,...n.children.flatMap(flatten)];
test('dormant native settings show proposed defaults and unknown toggles without live work',()=>{
 let created=0;
 const make=(tag,text,parent,classes)=>{created++;const n=new Node(tag,text,classes);if(parent)parent.appendChild(n);return n;};
 const forbidden=()=>{throw Error('Unexpected live work');};
 const shared=fs.readFileSync(path.resolve(__dirname,'../src/ui/workspace/workspace-controls.js'),'utf8');
 const source=renderCasinoSettingsSource();
 assert.doesNotMatch(source,/[^\x00-\x7f]|\brequire\s*\(|\bmodule\.exports\b/);
 const factory=vm.runInNewContext(shared+'\n'+source+'\nfsCreateCasinoSettings',{make,button:forbidden,fetch:forbidden,localStorage:{getItem:forbidden,setItem:forbidden},setTimeout:forbidden});
 const panel=factory();assert.equal(created,0);
 const host=new Node('div'),old=panel.mount(host),all=flatten(host);
 assert.equal(host.children[0].dataset.workspaceState,'unavailable');
 const controls=all.filter(n=>['button','select','input','fieldset'].includes(n.tag));
 assert.ok(controls.every(n=>n.disabled===true));
 const toggles=all.filter(n=>n.type==='checkbox');assert.equal(toggles.length,12);assert.ok(toggles.every(n=>n.indeterminate===true&&n.attrs['aria-checked']==='mixed'));
 assert.deepEqual(all.filter(n=>n.tag==='select').map(n=>n.value),['basic','inherit','30d']);
 assert.equal(all.find(n=>n.type==='number').value,'30');
 assert.equal(all.filter(n=>n.tag==='button').length,2);
 const next=panel.mount(host);assert.equal(host.children.length,1);old.dispose();assert.equal(host.children.length,1);next.dispose();next.dispose();assert.equal(host.children.length,0);
});

test('canonical Casino settings source matches tested renderer and installed bundle',()=>{
 const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'src/features/casino/casino-settings.js'),'utf8'),bundle=readReadableBundle();
 assert.equal(source,renderCasinoSettingsSource());
 assert.ok(bundle.includes('// BEGIN CASINO SETTINGS\n'+source.slice(0,-1)+'\n// END CASINO SETTINGS'));
 assert.equal((bundle.match(/function fsCreateCasinoSettings\(/g)||[]).length,1);
});
