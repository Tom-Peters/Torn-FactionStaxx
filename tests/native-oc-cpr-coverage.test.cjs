const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../FactionStaxx.user.js'),'utf8');
test('CPR coverage is in OC intel and uses a read-only on-demand route',()=>{
 const body=source.slice(source.indexOf('function renderOCIntel('));
 assert.match(body,/\['coverage','CPR coverage'\]/);
 assert.match(body,/v3\('oc-cpr\?view=coverage','GET',auth\)/);
 assert.match(body,/connectionEpoch===epoch/);
 assert.match(body,/button\(cprCoveragePending/);
 assert.match(body,/No individual CPR values are displayed/);
 assert.match(body,/Do not infer that the member opted out/);
});
