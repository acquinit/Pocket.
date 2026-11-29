import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const component=readFileSync('app/budget-app.tsx','utf8');
const has=s=>component.includes(s);

assert.ok(has('aria-expanded={fabOpen}'),'missing FAB aria-expanded state');
assert.ok(has('aria-controls="mobile-fab-actions"'),'missing FAB aria-controls');
assert.ok(has('id="mobile-fab-actions"'),'missing actions container id');
assert.match(component,/tabIndex=\{fabOpen\s*\?\s*0\s*:\s*-1\}/,'actions must be tabbable only while open');
assert.ok(has("e.key==='Escape'"),'missing Escape handler');
for(const label of ['Quick Add','Add','Template'])assert.ok(has(`label:'${label}'`),`missing ${label} action label`);
for(const prop of ['onQuick','onAdd','onTemplate'])assert.ok(has(`${prop}:`),`missing ${prop} callback wiring`);
assert.ok(!has('moreOpen'),'old More sheet state still present');
assert.ok(!has('MobileTabItem'),'old tab item type still present');
console.log('PASS: mobile FAB markup, ARIA, callbacks, and local state.');
