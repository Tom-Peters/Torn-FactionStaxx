'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {readableBundlePath,readReadableBundle}=require('./support/readable-bundle.cjs');
test('default source path points to the independent canonical assembly',()=>{
 assert.equal(readableBundlePath({}),path.resolve(__dirname,'../development/FactionStaxx.readable.user.js'));
 assert.equal(readableBundlePath({FS_READABLE_BUNDLE:'development/readable.user.js'}),path.resolve(__dirname,'../development/readable.user.js'));
});
test('explicit readable source is used exactly and missing source fails closed',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fs-regression-source-'));
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const selected=path.join(dir,'readable.user.js'),env={FS_READABLE_BUNDLE:selected};
 fs.writeFileSync(selected,'// isolated readable fixture\n');
 assert.equal(readReadableBundle(env),'// isolated readable fixture\n');
 fs.unlinkSync(selected);
 assert.throws(()=>readReadableBundle(env),{code:'ENOENT'});
});
