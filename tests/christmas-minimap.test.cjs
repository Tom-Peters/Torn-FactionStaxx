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
 assert.match(source,/if\(localFile\)\{if\(fileUrl\)mapImage.src=fileUrl;else mapImage.onerror\(\);\}else mapImage.src=entry\[2\]/);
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

test('local image format is detected from bytes, not its MIME label or filename',async()=>{
 const code=source.slice(source.indexOf('async function fsCtMiniReadImage('),source.indexOf('function fsCtMiniImageCache('));
 const ctx=vm.createContext({Blob,Uint8Array});vm.runInContext(code,ctx);
 for(const [bytes,type] of [
  [[255,216,255,0],'image/jpeg'],
  [[137,80,78,71,13,10,26,10],'image/png'],
  [[82,73,70,70,1,0,0,0,87,69,66,80],'image/webp']
 ]){
  const image=await ctx.fsCtMiniReadImage(new Blob([new Uint8Array(bytes)],{type:'application/octet-stream'}));
  assert.equal(image.type,type);
  assert.equal(image.size,bytes.length);
 }
 assert.equal(await ctx.fsCtMiniReadImage(new Blob(['not an image'],{type:'image/jpeg'})),null);
 assert.equal(await ctx.fsCtMiniReadImage(new Blob([])),null);
});

test('native picker suspension is bounded and retains only a permission-scoped shell',()=>{
 assert.match(source,/document.hidden&&fsCtMinimap\?\.pickerPending\(\)/);
 assert.match(source,/fsChristmasSuspendOverlay\(\);return/);
 assert.match(source,/pickerPending:\(\)=>scopeCurrent\(\)&&pickerUntil>performance.now\(\)/);
 assert.match(source,/pickerUntil=performance.now\(\)\+120000/);
 const hooks=fs.readFileSync(path.join(__dirname,'../src/ui/shell/startup-event-hooks.js'),'utf8');
 assert.match(hooks,/fsCacheStorage.flush\(\);fsChristmasHideOverlay\(\);/);
});

test('floating map migrates relative sizes and separates settings from normal image-only presentation',()=>{
 const code=source.slice(source.indexOf('const fsCtMiniReferences='),source.indexOf('function fsCtMiniCoordinate('));
 const ctx=vm.createContext({});vm.runInContext(code,ctx);
 assert.equal(ctx.fsCtMiniPrefs(null).size,176);
 assert.equal(ctx.fsCtMiniPrefs({size:112}).size,144);
 assert.equal(ctx.fsCtMiniPrefs({size:144}).size,176);
 assert.equal(ctx.fsCtMiniPrefs({size:176}).size,208);
 assert.equal(ctx.fsCtMiniPrefs({size:176,floatingLayout:true}).size,176);
 assert.match(source,/referenceTools.hidden=!settings/);
 assert.match(source,/collapse.style.cssText='position:absolute;right:4px;top:4px/);
 assert.match(source,/fsCtMinimap\?\.hideForTools\(true\)/);
 assert.match(source,/const occupied=\[\.\.\.row\?\.children/);
});
