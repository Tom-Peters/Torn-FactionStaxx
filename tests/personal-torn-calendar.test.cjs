'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
const model=src.split('// BEGIN PERSONAL TORN CALENDAR MODEL')[1].split('// END PERSONAL TORN CALENDAR MODEL')[0];
const {fsPersonalCalendarMinutes:minutes,fsPersonalCalendarRows:rows,fsPersonalCalendarProject:project,fsPersonalCalendarRecord:record,fsPersonalCalendarChristmas:christmas}=new Function(model+'return {fsPersonalCalendarMinutes,fsPersonalCalendarRows,fsPersonalCalendarProject,fsPersonalCalendarRecord,fsPersonalCalendarChristmas}')();
const now=Date.UTC(2026,11,14,12),day=86400000,start=Date.UTC(2026,11,19),end=Date.UTC(2026,11,31);
const ct={title:'Christmas Town',start:start/1000,end:end/1000,fixed_start_time:false};
const fixed={title:'Fixed event',start:(start+3600000)/1000,end:(start+2*3600000)/1000,fixed_start_time:true};
const short={title:'One day event',start:start/1000,end:(start+day-1000)/1000,fixed_start_time:false};
const body={calendar:{events:[ct,fixed,short],competitions:[{...ct,title:'Other competition'}]}};
test('personal start slot is validated, including midnight and TCT suffix',()=>{
 assert.equal(minutes('12:15 TCT'),735);assert.equal(minutes('00:00'),0);assert.equal(minutes('23:59'),1439);
 for(const v of ['24:00','12:60','7:00','12:15 UTC',null,123,'12:15:00'])assert.equal(minutes(v),null);
});
test('all event and competition rows use their own timing rule, not a universal shift',()=>{
 const list=rows(body,now);assert.equal(list.length,4);
 const p=project(list.find(x=>x.title==='Christmas Town'),735);assert.equal(p.opens,start+735*60000);assert.equal(p.closes,end+735*60000);assert.equal(p.basis,'personal-estimate');
 const f=project(list.find(x=>x.title==='Fixed event'),735);assert.equal(f.opens,start+3600000);assert.equal(f.closes,start+7200000);assert.equal(f.basis,'fixed');
 const d=project(list.find(x=>x.title==='One day event'),735);assert.equal(d.opens,start-day+735*60000);assert.equal(d.closes,start+day+735*60000);assert.equal(d.basis,'short-estimate');
 const unknown=project({...p,fixed:null},735);assert.equal(unknown.opens,null);
 assert.equal(rows({calendar:{events:'invalid'}},now),null);
 assert.equal(rows({calendar:{events:[ct,ct]}},now).length,1);
 assert.equal(rows({calendar:{events:[{...ct,start:'1'},{...ct,end:ct.start}]}},now).length,0);
});
test('cached event calendar is scoped to account, validated, and only fresh matching dates drive Christmas',()=>{
 const raw={v:1,member:123,at:now,minutes:735,rows:rows(body,now)};
 const good=record(raw,123,now);assert.equal(good.minutes,735);
 assert.equal(record(raw,456,now),null);assert.equal(record({...raw,at:now+1},123,now),null);assert.equal(record(raw,123,now+8*day),null);
 const event={year:2026,startMs:start,confirmed:true};
 assert.equal(christmas(good,event,now).at,start+735*60000);
 assert.equal(christmas(good,event,now+day),null);
 assert.equal(christmas(good,{...event,startMs:start+day},now),null);
 assert.equal(christmas({...good,rows:[good.rows.find(r=>r.title==='Christmas Town'),{...good.rows.find(r=>r.title==='Christmas Town'),start:start+day}]},event,now),null);
 assert.equal(christmas({...good,rows:[{...good.rows.find(r=>r.title==='Christmas Town'),fixed:null}]},event,now),null);
});
const client=src.slice(src.indexOf('let fsPersonalCalendarMemo=null'),src.indexOf('function renderPersonalTornCalendar('));
function fixture({owner=123,visible=true,focus=true,war=false,permission=true,storage=new Map(),afterRead}={}){
 const calls=[];const state={identity:{id:123},session:{token:'s'},connectionEpoch:1,visible,focus,war,permission};
 const code=new Function('state','storage','calls','afterRead','owner','body','now',`
  const Date=class extends globalThis.Date{static now(){return now}};
  let identity=state.identity,session=state.session,connectionEpoch=state.connectionEpoch;const PDA_KEY='existing';
  const document={get hidden(){return !state.visible},hasFocus:()=>state.focus};
  const fsCombatAllowed=()=>state.permission,allowedFeature=()=>state.permission,validApiKey=()=>true,warWorkspaceActive=()=>state.war;
  const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
  const syncChristmasFestive=()=>{};
  const fsReadTornUrl=async(url,key)=>{calls.push({url,key});if(afterRead)afterRead(state,calls.length);identity=state.identity;session=state.session;connectionEpoch=state.connectionEpoch;return url.endsWith('/basic')?{profile:{id:owner}}:url.endsWith('/user/calendar')?{calendar:{start_time:'12:15 TCT'}}:body};
  `+model+client+';return {refresh:fsRefreshPersonalCalendar,read:fsPersonalCalendarRead};');
 return {state,calls,storage,...code(state,storage,calls,afterRead,owner,body,now)};
}
test('one shared cached read uses the current key, verifies owner and coalesces concurrent requests',async()=>{
 const f=fixture();
 const [a,b]=await Promise.all([f.refresh(),f.refresh()]);assert.equal(a.minutes,735);assert.equal(b.minutes,735);assert.equal(f.calls.length,3);
 assert.ok(f.calls.every(c=>c.key==='existing'));await f.refresh();assert.equal(f.calls.length,3);
 const next=fixture({storage:f.storage});assert.equal((await next.refresh()).minutes,735);assert.equal(next.calls.length,0);
 assert.ok(!JSON.stringify([...f.storage.values()]).includes('existing'));
});
test('wrong owner, account change, hidden view, active war and revoked permissions fail closed',async()=>{
 const wrong=fixture({owner:456});assert.equal(await wrong.refresh(),null);assert.equal(wrong.calls.length,1);
 const switched=fixture({afterRead:(s,n)=>{if(n===2){s.identity={id:456};s.connectionEpoch++;}}});assert.equal(await switched.refresh(),null);assert.equal(switched.calls.length,2);
 for(const opts of [{visible:false},{focus:false},{war:true},{permission:false}]){const f=fixture(opts);assert.equal(await f.refresh(),null);assert.equal(f.calls.length,0);}
});
test('personal schedule only affects display and snow; existing calendar eligibility remains separate',()=>{
 assert.ok(src.includes('const snowEvent=personal?'));
 assert.ok(src.includes('renderPersonalTornCalendar(featureBody,'));
 assert.ok(src.includes('renderPersonalTornCalendar(hero,fresh)'));
 assert.ok(src.includes('fsPersonalEventTiming(otherEvent,now)'));
 assert.doesNotMatch(client,/\bv3\(|\bfetch\(|setInterval\(|setTimeout\(/);
 const eventState=src.split('// BEGIN CHRISTMAS EVENT TIME')[1].split('// END CHRISTMAS EVENT TIME')[0];
 assert.ok(eventState.includes("context.event.confirmed===true"));
 assert.doesNotMatch(eventState,/fsPersonalCalendar/);
});

test('calendar local display preserves TCT authority and handles date rollover and daylight saving',()=>{
 const {fsPersonalCalendarClock:utc,fsPersonalCalendarLocalClock:local}=new Function(model+'return {fsPersonalCalendarClock,fsPersonalCalendarLocalClock}')();
 const at=Date.UTC(2026,11,19,1,15);
 assert.equal(utc(at),'2026-12-19 01:15 TCT');
 assert.match(local(at,'America/Los_Angeles'),/18 Dec 2026.*17:15/);
 assert.match(local(at,'Asia/Tokyo'),/19 Dec 2026.*10:15/);
 assert.match(local(Date.UTC(2026,6,1,12),'Europe/London'),/13:00/);
 assert.match(local(Date.UTC(2026,11,1,12),'Europe/London'),/12:00/);
 assert.equal(local(NaN),'Local time unavailable');
 assert.equal(local(9e20),'Local time unavailable');
 assert.equal(local(at,'Invalid/Zone'),'Local time unavailable');
 assert.match(local(at),/^Local: /);
 assert.ok(src.includes("make('small',fsPersonalCalendarLocalClock(at),cell,'sx-caption')"));
 assert.ok(src.includes("start.addEventListener('input',previewLocal);end.addEventListener('input',previewLocal)"));
 assert.ok(src.includes("start.value=end.value='';previewLocal()"));
});
