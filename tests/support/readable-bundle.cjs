'use strict';
// Source-level regression must consume the readable assembly, not compact output.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
function readableBundlePath(env=process.env){
 return path.resolve(root,env.FS_READABLE_BUNDLE||'FactionStaxx.user.js');
}
function readReadableBundle(env=process.env){
 // Explicit paths fail closed; never silently fall back to production.
 return fs.readFileSync(readableBundlePath(env),'utf8');
}
module.exports={readableBundlePath,readReadableBundle};
