'use strict';
// Exact production distribution parity; mutation requires explicit --write.
const fs=require('node:fs'),path=require('node:path');
const {canonicalReadableBundlePath}=require('../readable-bundle.cjs');
const {compact}=require('./compact-installer.cjs');
const root=path.resolve(__dirname,'../..'),target=path.join(root,'FactionStaxx.user.js');
async function main(args=process.argv.slice(2)){
 if(args.length>1||(args.length===1&&args[0]!=='--write'))throw Error('Usage: node release-compact.cjs [--write]');
 const source=fs.readFileSync(canonicalReadableBundlePath(root),'utf8'),generated=await compact(source);
 if(args[0]==='--write'){
  const dir=fs.mkdtempSync(path.join(root,'.fs-compact-release-'));
  try{
   const file=path.join(dir,'FactionStaxx.user.js');
   fs.writeFileSync(file,generated,{flag:'wx'});
   fs.renameSync(file,target);
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
 }
 if(fs.readFileSync(target,'utf8')!==generated)throw Error('Published installer differs from deterministic compact build. Run release-compact.cjs --write');
 console.log('PASS published installer matches deterministic compact build');
}
if(require.main===module)main().catch(error=>{console.error(error.message);process.exitCode=1;});
