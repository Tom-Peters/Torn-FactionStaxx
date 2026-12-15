'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {classifyTornPage}=require('./torn-page-context.cjs');
const torn=path=>'https://www.torn.com'+path;
test('classifies existing evidenced Torn routes without activating features',()=>{
 for(const [path,expected] of [
  ['/gym.php',['gym']],['/travelagency.php',['travel']],['/item.php',['inventory']],
  ['/profiles.php?XID=123',['profile']],['/christmas_town.php',['christmas']],
  ['/attack.php',['attack']],['/loader.php?sid=attack&user2ID=123',['attack']],
  ['/factions.php',['faction']],['/factions.php?step=your#/war',['faction','war']],
  ['/factions.php?step=your#/tab=crimes&start=0',['faction','organised-crimes']],
  ['/factions.php#/crimes/1',['faction','organised-crimes']]
 ])assert.deepEqual(classifyTornPage(torn(path)),expected,path);
});
test('history marker and unrelated query changes do not alter page classification',()=>{
 assert.deepEqual(classifyTornPage(torn('/gym.php?__factionstaxx_ui=fs-1')),['gym']);
 assert.deepEqual(classifyTornPage(torn('/factions.php?step=your&__factionstaxx_ui=fs-2#/war')),['faction','war']);
 assert.deepEqual(classifyTornPage('https://torn.com/gym.php'),['gym']);
});
test('unknown, malformed and lookalike routes fail closed',()=>{
 for(const url of [null,'/gym.php','https://torn.com.example.org/gym.php','https://user@www.torn.com/gym.php','http://www.torn.com/gym.php','https://www.torn.com:8080/gym.php',torn('/unknown.php?sid=attack'),torn('/loader.php?sid=attackFake'),torn('/gym.php/extra')])assert.deepEqual(classifyTornPage(url),[],String(url));
 for(const path of ['/factions.php#/warfare','/factions.php#/tab=crimesFake','/factions.php#/tab=other&next=tab=crimes'])assert.deepEqual(classifyTornPage(torn(path)),['faction']);
 assert.equal(Object.isFrozen(classifyTornPage(torn('/gym.php'))),true);
});
