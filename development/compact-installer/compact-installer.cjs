'use strict';
const {canonicalReadableBundlePath}=require('../readable-bundle.cjs');
// Development-only compact installer. Never overwrites the distributed userscript.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {minify}=require('terser');
const {normalizeStyleComments}=require('./strip-style-comments.cjs');
const {packStaticStyles}=require('./pack-static-styles.cjs');
const root=path.resolve(__dirname,'../..');
const installer=canonicalReadableBundlePath(root);
function splitUserscript(source){
 if(typeof source!=='string'||!source.startsWith('// ==UserScript==\n'))throw Error('Missing userscript metadata');
 const end='// ==/UserScript==\n';
 const at=source.indexOf(end);
 if(at<0||source.indexOf(end,at+end.length)!==-1)throw Error('Invalid userscript metadata boundary');
 const header=source.slice(0,at+end.length),body=source.slice(at+end.length);
 for(const key of ['version','updateURL','downloadURL','run-at']){
  const matches=header.match(new RegExp('^// @'+key+'\\s+\\S+','gm'));
  if(matches?.length!==1)throw Error('Missing or duplicate metadata: '+key);
 }
 if(!body.trim())throw Error('Missing executable userscript body');
 return {header,body};
}
async function compact(source){
 const {header,body}=splitUserscript(source);
 new vm.Script(source,{filename:'FactionStaxx.user.js'});
 // Guarded standard compression; never assume pure property reads or perform unsafe transforms.
 // Preserve callable/class identity and arity, top-level bindings, properties and ASCII for PDA.
 const normalized=normalizeStyleComments(body).body;
 const result=await minify(packStaticStyles(normalized,{batch:true}).body,{
  compress:{defaults:true,unsafe:false,pure_getters:false,keep_fnames:true,keep_classnames:true,keep_fargs:true,toplevel:false,drop_console:false,drop_debugger:false,passes:1},
  mangle:{toplevel:false,keep_fnames:true,keep_classnames:true},
  format:{ascii_only:true,comments:/^! FactionStaxx bundled dictionary notices/,max_line_len:1000}
 });
 if(!result.code)throw Error('Empty compact installer');
 const output=header+result.code+'\n';
 if(/[^\x00-\x7f]/.test(output))throw Error('Compact installer must be ASCII-safe');
 new vm.Script(output,{filename:'FactionStaxx.compact.preview.user.js'});
 if(splitUserscript(output).header!==header)throw Error('Metadata changed during compact build');
 return output;
}
function measure(source,output){
 const bytes=x=>Buffer.byteLength(x,'utf8'),lines=x=>x.split('\n').length-1;
 return {sourceBytes:bytes(source),compactBytes:bytes(output),savedBytes:bytes(source)-bytes(output),reductionPercent:Number((100*(1-bytes(output)/bytes(source))).toFixed(2)),sourceLines:lines(source),compactLines:lines(output)};
}
function parseArgs(args){
 const usage='Usage: node compact-installer.cjs [--source readable.user.js] [--out path.preview.user.js]';
 const options=new Map();
 for(let i=0;i<args.length;i+=2){
  const flag=args[i],value=args[i+1];
  if(!['--source','--out'].includes(flag)||options.has(flag)||!value||value.startsWith('-'))throw Error(usage);
  options.set(flag,path.resolve(value));
 }
 const dest=options.get('--out');
 if(dest&&!dest.endsWith('.preview.user.js'))throw Error('Preview output must end in .preview.user.js');
 return {sourcePath:options.get('--source')??installer,dest};
}
async function main(args=process.argv.slice(2)){
 const {sourcePath,dest}=parseArgs(args);
 const source=fs.readFileSync(sourcePath,'utf8'),output=await compact(source);
 if(dest){
  // Write a new file only (also rejects existing symlinks); cannot replace the installer.
  fs.writeFileSync(dest,output,{flag:'wx'});
 }
 console.log(JSON.stringify(measure(source,output),null,2));
}
module.exports={splitUserscript,compact,measure,parseArgs};
if(require.main===module)main().catch(error=>{console.error(error.message);process.exitCode=1;});

