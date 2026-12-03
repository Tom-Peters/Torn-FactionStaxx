'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const skin=src.split('// BEGIN CHRISTMAS MOBILE SKIN')[1].split('// END CHRISTMAS MOBILE SKIN')[0];
test('Christmas skin is scoped, touch-friendly and constrains inputs and map summaries',()=>{
 assert.match(skin,/min-height:44px/);
 assert.match(skin,/minmax\(0,1fr\)/);
 assert.match(skin,/max-width:100%;width:100%;font-size:16px/);
 assert.match(skin,/@media\(max-width:380px\)/);
 assert.match(skin,/fs-ct-map-state\[data-state="collected"\]/);
 assert.ok(skin.split('\n').filter(l=>l.trim().startsWith('#')).every(l=>l.trim().startsWith('#factionstaxx-root ')));
});
test('personal countdown stays visible when the editor is collapsed and duplicate prep card is hidden',()=>{
 assert.ok(src.includes('fsChristmasPersonalText(saved),summary'));
 assert.ok(src.includes("next.hidden=context.phase==='preparation'"));
 assert.ok(src.includes("make('summary','Historical map availability',mapNotes)"));
 assert.ok(src.includes("label.dataset.state=g.owned?'collected'"));
 assert.doesNotThrow(()=>new Function(src));
});
