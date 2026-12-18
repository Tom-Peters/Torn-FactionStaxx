'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const {prepareTrainingRenewal}=require('./training-renewal-candidate.cjs');
const root=path.resolve(__dirname,'..');
const VERSION='0.8.0-pilot.8',FILENAME='FactionStaxx-Training-'+VERSION+'.user.js';
// Requalify the isolated pilot against an explicitly pinned public release, never a moving main.
const BASELINE_SHA256='8e5cb88cce47df71d396c20a5497a7b9c5deb7bf19f93782735b6934a11371c6';
const sha=value=>crypto.createHash('sha256').update(value).digest('hex');
function buildTrainingPilotSource({bundle,lifecycle,connection}){
 const replace=(before,after)=>{
  if(bundle.split(before).length!==2)throw Error('Unexpected pilot assembly boundary');
  bundle=bundle.replace(before,()=>after);
 };
 if(!/^\/\/ @version\s+0\.7\.221$/m.test(bundle)||!bundle.includes("const fsVersion='0.7.221';"))throw Error('Expected qualified production baseline v0.7.221');
 const sourceHash=sha(bundle);
 if(!lifecycle.includes('function fsModulePilotTransportEnabled(){return false;}')||!lifecycle.includes('function fsModulePilotApprovedPlayer(){return null;}'))throw Error('Expected dormant source');
 const candidate=prepareTrainingRenewal({lifecycle,connection});
 replace(lifecycle,candidate.lifecycle);
 replace(connection,candidate.connection);
 replace('// @name         FactionStaxx - Faction Tools','// @name         FactionStaxx - Training Pilot (manual)');
 replace('// @namespace    https://github.com/Tom-Peters/Torn-FactionStaxx','// @namespace    https://github.com/Tom-Peters/Torn-FactionStaxx/training-pilot');
 replace('// @version      0.7.221','// @version      '+VERSION);
 replace("const fsVersion='0.7.221';","const fsVersion='"+VERSION+"';");
 replace('// @description  Automatic member recognition and permission-verified personal orders.','// @description  Isolated Training pilot. Disable the public FactionStaxx script before using.');
 for(const [key,spaces] of [['updateURL','    '],['downloadURL','  ']])replace('// @'+key+spaces+'https://raw.githubusercontent.com/Tom-Peters/Torn-FactionStaxx/main/FactionStaxx.user.js','// @'+key+spaces+'none');
 if(!bundle.includes('function fsModulePilotApprovedPlayer(){return null;}')||!bundle.includes('function fsModulePilotTransportEnabled(){return true;}'))throw Error('Unexpected candidate authority gates');
 if(sourceHash!==BASELINE_SHA256)throw Error('Qualified production baseline content mismatch');
 new vm.Script(bundle,{filename:FILENAME});
 return bundle;
}
const README=`FactionStaxx Training pilot ${VERSION} — manual install only
NOT the public release. Automated offline qualification only; physical device and production backend acceptance are outstanding.

1. Before installing: confirm the backend is deployed, schema verified, and your exact account configured for the Training pilot. Do not enable global pilot access.
2. Export or record the existing FactionStaxx installation and disable it. Never run both scripts on the same page. The pilot has a distinct name and namespace, so browser private userscript key storage may require separate setup. Existing origin-local settings and normal session state may still be shared; use an isolated browser profile where practical.
3. Verify SHA256SUMS, import ${FILENAME} manually in your userscript manager or Torn PDA (only if it supports local script import). Do not replace the public install URL. Automatic update metadata is disabled; confirm the manager respects it.
4. Open Settings > Appearance & display. Confirm no preference controls or extra reads for unconfigured accounts. For the configured account, check the pilot consent switch; explicitly load preferences, verify Gym context, then navigate away, return, opt out, sign out, and test expiry/offline. No automated gameplay or changes to war orders.
5. Rollback: disable/remove the pilot, restore the original public script and reload Torn. Do not erase shared account data or preference records just to roll back the client.

The pilot uses the regular authorised FactionStaxx connection and existing provider reads. It adds only consent-scoped CoreStaxx /me renewal; no additional Torn API polling. Do not share API keys or screenshots containing credentials.
`;
async function packagePilot(out){
 const dest=path.resolve(out);
 if(dest===root||dest.startsWith(root+path.sep))throw Error('Pilot output must be outside the repository');
 const read=p=>fs.readFileSync(path.join(root,p),'utf8');
 const input={bundle:read('development/FactionStaxx.readable.user.js'),lifecycle:read('src/features/settings/module-pilot-lifecycle.js'),connection:read('src/core/connection/session.js')};
 const candidate=buildTrainingPilotSource(input);
 const {compact,splitUserscript}=require('./compact-installer/compact-installer.cjs');
 const first=await compact(candidate),second=await compact(candidate);
 if(first!==second)throw Error('Non-deterministic pilot build');
 if(splitUserscript(first).header!==splitUserscript(candidate).header)throw Error('Pilot metadata mismatch');
 const commit=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
 const qualification=JSON.stringify({version:VERSION,checkoutCommit:commit,baselineReadableSha256:sha(input.bundle),candidateReadableSha256:sha(candidate),compactSha256:sha(first),compactBytes:Buffer.byteLength(first),qualification:'automated offline only; production backend and physical PDA/desktop unverified',publicInstallerChanged:false},null,2)+'\n';
 fs.mkdirSync(dest);
 for(const [name,data] of [[FILENAME,first],['candidate.readable.user.js',candidate],['README.txt',README],['qualification.json',qualification],['SHA256SUMS',[[FILENAME,first],['README.txt',README],['qualification.json',qualification]].map(([name,data])=>sha(data)+'  '+name).join('\n')+'\n']])fs.writeFileSync(path.join(dest,name),data,{flag:'wx'});
 console.log('Prepared isolated Training pilot '+VERSION+' ('+Buffer.byteLength(first)+' bytes), SHA256 '+sha(first));
}
module.exports={buildTrainingPilotSource,packagePilot,VERSION,FILENAME};
if(require.main===module){if(process.argv.length!==3){console.error('Usage: node package-training-pilot.cjs /new/output/directory');process.exitCode=1;}else packagePilot(process.argv[2]).catch(e=>{console.error(e.message);process.exitCode=1;});}
