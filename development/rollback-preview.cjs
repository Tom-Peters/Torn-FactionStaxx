'use strict';
// Offline recovery rehearsal only. Does not modify or publish any release file.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const versionRe=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
// Version markers must appear exactly once and agree. Match only these explicit release fields.
const markers=[/^(\/\/ @version[ \t]+)([0-9.]+)$/gm,/^(const fsVersion=')([0-9.]+)(';)$/gm,/^(const fsModuleCatalog=\{"schemaVersion":1,"appVersion":")([0-9.]+)(")/gm];
function parseVersion(v){if(typeof v!=='string'||!versionRe.test(v))throw Error('Expected canonical numeric major.minor.patch');const n=v.split('.').map(Number);if(n.some(x=>!Number.isSafeInteger(x)))throw Error('Version component out of range');return n}
function compare(a,b){const x=parseVersion(a),y=parseVersion(b);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]<y[i]?-1:1;return 0}
function hash(b,algorithm='sha256'){return crypto.createHash(algorithm).update(b).digest('hex')}
function gitBlob(b){return hash(Buffer.concat([Buffer.from('blob '+b.length+'\0'),b]),'sha1')}
function versionMarkers(source){
 const patterns=markers;
 const found=patterns.map(p=>{const m=[...source.matchAll(p)];if(m.length!==1)throw Error('Expected exactly one release version marker');return m[0][2]});
 if(new Set(found).size!==1)throw Error('Release version markers disagree');parseVersion(found[0]);return {version:found[0],patterns}
}
function prepare(source,current,newVersion){
 const target=versionMarkers(source),latest=versionMarkers(current);
 if(compare(target.version,latest.version)>=0)throw Error('Rollback target must precede current version');
 if(compare(newVersion,latest.version)<=0)throw Error('Recovery version must exceed current version');
 // Never change user settings, endpoint, manifest contract or runtime behavior.
 let result=source;for(const pattern of target.patterns)result=result.replace(pattern,(_,prefix,old,suffix='')=>prefix+newVersion+(typeof suffix==='string'?suffix:''));
 if(versionMarkers(result).version!==newVersion)throw Error('Recovery marker validation failed');
 new vm.Script(result,{filename:'rollback.readable.preview.user.js'});
 return {result,targetVersion:target.version,currentVersion:latest.version,recoveryVersion:newVersion}
}
function checkBlob(buf,expected){if(!/^[0-9a-f]{40}$/.test(expected)||gitBlob(buf)!==expected)throw Error('Pinned source Git blob hash mismatch')}
async function main(args){
 if(args.length!==6)throw Error('Usage: node rollback-preview.cjs <target-readable> <target-git-blob-sha> <current-readable> <current-git-blob-sha> <recovery-version> <new-preview-directory>');
 const [targetPath,targetSha,currentPath,currentSha,newVersion,output]=args,dir=path.resolve(output);
 const target=fs.readFileSync(targetPath),current=fs.readFileSync(currentPath);checkBlob(target,targetSha);checkBlob(current,currentSha);
 const a=target.toString('utf8'),b=current.toString('utf8');if(!Buffer.from(a).equals(target)||!Buffer.from(b).equals(current))throw Error('Source is not canonical UTF-8');
 const prepared=prepare(a,b,newVersion),{compact}=require('./compact-installer/compact-installer.cjs'),compactA=await compact(prepared.result),compactB=await compact(prepared.result);
 if(compactA!==compactB)throw Error('Recovery build is not deterministic');
 const end='// ==/UserScript==\n',metadata=prepared.result.slice(0,prepared.result.indexOf(end)+end.length);
 if(!compactA.startsWith(metadata))throw Error('Recovery installer metadata mismatch');
 const manifest={targetVersion:prepared.targetVersion,currentVersion:prepared.currentVersion,recoveryVersion:newVersion,targetGitBlob:targetSha,currentGitBlob:currentSha,readableSha256:hash(prepared.result),compactSha256:hash(compactA),published:false};
 // Exclusive directory creation: no overwriting existing files or release paths.
 fs.mkdirSync(dir,{mode:0o700});
 try{fs.writeFileSync(path.join(dir,'rollback.readable.preview.user.js'),prepared.result,{flag:'wx',mode:0o600});fs.writeFileSync(path.join(dir,'rollback.compact.preview.user.js'),compactA,{flag:'wx',mode:0o600});fs.writeFileSync(path.join(dir,'rollback-manifest.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx',mode:0o600});}
 catch(e){throw Error('Incomplete rehearsal output; discard the new preview directory: '+e.code)}
 console.log(JSON.stringify(manifest,null,2));
}
module.exports={compare,versionMarkers,prepare,gitBlob,checkBlob};
if(require.main===module)main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1});
