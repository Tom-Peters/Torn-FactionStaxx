'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const block=src.slice(src.indexOf('const fsGlobeCatalog='),src.indexOf('function fsGlobeSummary('))+'\n'+src.split('// BEGIN CHRISTMAS ROUTE BOOKMARKS')[1].split('// END CHRISTMAS ROUTE BOOKMARKS')[0];
const {fsGlobeCatalog,fsGlobeBookmarks}=new Function(block+'return {fsGlobeCatalog,fsGlobeBookmarks}')();
test('all documented maps have attributed historical guide links',()=>{
 assert.equal(fsGlobeCatalog.length,17);
 for(const g of fsGlobeCatalog){assert.match(g.guide,/^https:\/\/(www\.torn\.com|www\.youtube\.com)\//);assert.ok(g.guideYear>=2020&&g.guideLabel);}
 assert.equal(fsGlobeCatalog.find(g=>g.id==='skates').guideYear,2025);
});
test('manual bookmarks are bounded, scoped to event year and known maps',()=>{
 const raw={year:2026,maps:{tree:{checkpoint:'  118,93 ',inProgress:true},fake:{checkpoint:'bad',inProgress:true},car:{checkpoint:'',inProgress:false}}};
 assert.deepEqual(fsGlobeBookmarks(raw,2026),{tree:{checkpoint:'118,93',inProgress:true}});
 assert.deepEqual(fsGlobeBookmarks(raw,2027),{});
 assert.equal(fsGlobeBookmarks({year:2026,maps:{tree:{checkpoint:'a'.repeat(200)}}},2026).tree.checkpoint.length,120);
});
test('no automated movement or network added to bookmark controls',()=>{
 const w=src.slice(src.indexOf('function renderSeasonalGlobes('),src.indexOf('// BEGIN CHRISTMAS ORNAMENT OPTIMISER'));
 assert.match(w,/localStorage\.setItem\(bookmarkKey/);assert.doesNotMatch(w,/\bfetch\(|\bv3\(|GM_xmlhttpRequest/);
 assert.doesNotThrow(()=>new Function(src));
});
