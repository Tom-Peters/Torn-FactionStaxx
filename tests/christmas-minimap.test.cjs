'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../src/features/events/manual-overlay.js'),'utf8');
const code=source.slice(source.indexOf('function fsCtMiniFit('),source.indexOf('const fsCtMiniQuest2026='));
const context=vm.createContext({});vm.runInContext(code,context);
const fit=context.fsCtMiniFit,project=context.fsCtMiniProject;
const anchors=[{x:124,y:-134,u:.2,v:.7},{x:134,y:-124,u:.4,v:.5},{x:124,y:-114,u:.2,v:.3}];
test('north-positive signed coordinate fit maps three non-collinear checkpoints',()=>{
 const f=fit(anchors);assert(f);assert(f.sx>0);assert(f.sy<0);assert(f.error<1e-8);
 const p=project(f,{x:129,y:-129});assert(Math.abs(p.u-.3)<1e-8);assert(Math.abs(p.v-.6)<1e-8);
 assert.equal(project(f,{x:999,y:999}),null);
});
test('unverified, collinear, reversed-Y and inconsistent checkpoints fail closed',()=>{
 assert.equal(fit(anchors.slice(0,2)),null);
 assert.equal(fit([anchors[0],anchors[1],{x:144,y:-114,u:.6,v:.3}]),null);
 assert.equal(fit([anchors[0],{...anchors[1],v:.9},anchors[2]]),null);
 assert.equal(fit([anchors[0],anchors[1],{...anchors[2],u:.5}]),null);
 assert.equal(fit([anchors[0],{...anchors[1],x:125},anchors[2]]),null);
 assert.equal(fit([anchors[0],anchors[1],{...anchors[2],u:1.2}]),null);
});
test('older source imagery is only linked, with explicit user action and local-file alternative',()=>{
 assert.match(source,/2023 reference map/);
 assert.doesNotMatch(source,/if\(expanded[^;]*loadReference/);
 assert.match(source,/Try original map host/);
 assert.match(source,/Not a map \/ image blocked/);
 assert.match(source,/loadedReference=previewReference/);
 assert.match(source,/matchButton.disabled=!loadedReference/);
 assert.match(source,/mapImage.referrerPolicy='no-referrer'/);
 assert.match(source,/mapImage.src=fileUrl\|\|entry\[2\]/);
 assert.match(source,/URL.createObjectURL\(localFile\)/);
 assert.doesNotMatch(source.slice(source.indexOf('// BEGIN CHRISTMAS MINIMAP')),/\b(?:fetch|XMLHttpRequest|GM_xmlhttpRequest)\s*\(/);
});

test('map cache is local, scope and region isolated and saves only confirmed local images',()=>{
 assert.match(source,/indexedDB.open\('factionstaxx-christmas-reference-v1',1\)/);
 assert.match(source,/key=scope\+':'\+id/);
 assert.match(source,/if\(blob\)cacheWrite\(id,'put',blob\)/);
 assert.match(source,/new Blob\(\[await blob.arrayBuffer\(\)\]/);
 assert.match(source,/Promise.resolve\(cacheTasks.get\(id\)\)/);
 assert.match(source,/fromCache\)loadedReference=id/);
 assert.match(source,/Forget saved region image/);
});
