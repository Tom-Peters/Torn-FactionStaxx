'use strict';
// Manual pilot package only. No deployment; the released file is never changed.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const source=fs.readFileSync(path.join(__dirname,'FactionStaxx-0.7.0-candidate.js'),'utf8');
const v=source.match(/^\/\/ @version\s+(0\.7\.0-(?:beta|rc)\.\d+)$/m)?.[1];
assert(v,'Expected beta or release-candidate metadata');assert(source.includes("const fsVersion='"+v+"';"),'Version mismatch');
const update=/^\/\/ @updateURL\s+https:\/\/raw\.githubusercontent\.com\/Tom-Peters\/Torn-FactionStaxx\/main\/FactionStaxx\.user\.js$/m;
const download=/^\/\/ @downloadURL\s+https:\/\/raw\.githubusercontent\.com\/Tom-Peters\/Torn-FactionStaxx\/main\/FactionStaxx\.user\.js$/m;
assert(update.test(source)&&download.test(source),'Unexpected candidate update metadata');
const packaged=source.replace(update,'// @updateURL    none').replace(download,'// @downloadURL  none');
assert.doesNotThrow(()=>new Function(packaged));
const output=path.resolve(process.argv[2]||'pilot-package');
fs.mkdirSync(output,{recursive:true});
const filename='FactionStaxx-'+v+'.user.js';
fs.writeFileSync(path.join(output,filename),packaged);
const sha=crypto.createHash('sha256').update(packaged).digest('hex');
fs.writeFileSync(path.join(output,'SHA256.txt'),sha+'  '+filename+'\n');
fs.writeFileSync(path.join(output,'README.txt'),[
'FactionStaxx '+v+' - manual pilot only',
'Do not install alongside the live script. Export/record the existing script and disable it before loading the pilot.',
'The name and namespace are preserved so existing private settings can remain available where the userscript manager supports this.',
'This package requests disabled automatic updates via metadata. Torn PDA may handle script updates differently; verify that the candidate remains installed.',
'If your userscript manager cannot import a local script, do not overwrite the live installation URL. Use the original live script until a supported manual pilot method is available.',
'Rollback: remove or disable the pilot and restore the original live script from its usual installation URL. Never run both scripts together.',
'Use your own authorised account. Do not change faction permissions, credentials, competition results, war orders or Discord settings simply to test navigation.',
'See docs/v0.7.0-device-acceptance.md for the acceptance checklist. No actual device validation is implied by this package.',
''].join('\n'));
console.log('Prepared manual pilot '+filename+' SHA256 '+sha);
