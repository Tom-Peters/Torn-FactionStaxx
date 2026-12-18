'use strict';
// Test the exact canonical browser source without mounting the boot adapter.
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../src/features/settings/developer-diagnostics.js'),'utf8');
module.exports=new Function(source+'\nreturn fsDeveloperFactories;')();
