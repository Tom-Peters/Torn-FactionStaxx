'use strict';
// Source-level regression must consume the readable assembly, not compact output.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const DEFAULT_READABLE_PATH='development/FactionStaxx.readable.user.js';
function canonicalReadableBundlePath(repoRoot=root){return path.resolve(repoRoot,DEFAULT_READABLE_PATH);}
function readableBundlePath(env=process.env){
 return env.FS_READABLE_BUNDLE?path.resolve(root,env.FS_READABLE_BUNDLE):canonicalReadableBundlePath();
}
function readReadableBundle(env=process.env){
 // Explicit paths fail closed; never silently fall back to production.
 return fs.readFileSync(readableBundlePath(env),'utf8');
}
module.exports={canonicalReadableBundlePath,readableBundlePath,readReadableBundle};
