'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {readReadableBundle}=require('./support/readable-bundle.cjs');
const {auditSourceOwnership}=require('../development/source-ownership-audit.cjs');
const {regions}=require('../development/sync-feature-sources.cjs');
const src=readReadableBundle();
test('canonical implementation has explicit registered or generated ownership, with only the installer envelope outside',()=>{
 const report=auditSourceOwnership(src);
 assert.equal(report.registeredRegions,regions.length);
 assert.equal(report.bootstrapLines,12);
 assert.equal(report.unownedImplementationLines,0);
 assert.ok(report.generatedDesignLines>0);
 assert.equal(report.readableLines,report.registeredLines+report.generatedDesignLines+report.generatedCatalogLines+report.markerLines+report.bootstrapLines+report.otherLines);
});
test('stray executable source outside a region fails the ownership audit',()=>{
 assert.throws(()=>auditSourceOwnership(src.replace("'use strict';","'use strict';\nconst strayImplementation=true;")),/Unexpected unowned source/);
});
test('missing or duplicate source boundaries fail closed',()=>{
 const {begin}=regions[0];
 assert.throws(()=>auditSourceOwnership(src.replace(begin,'')),/ownership boundary/);
 assert.throws(()=>auditSourceOwnership(src.replace(begin,begin+begin)),/ownership boundary/);
});
test('duplicate or overlapping region owners and missing generated boundaries fail closed',()=>{
 assert.throws(()=>auditSourceOwnership(src,[...regions,regions[0]]),/Duplicate source owner/);
 assert.throws(()=>auditSourceOwnership(src,[...regions,{...regions[0],file:'src/duplicate.js'}]),/Overlapping ownership/);
 assert.throws(()=>auditSourceOwnership(src.replace('// END GENERATED UI DESIGN SYSTEM','// END MISSING GENERATED UI DESIGN SYSTEM')),/ownership boundary/);
});
