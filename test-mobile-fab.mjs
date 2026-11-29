import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const component=readFileSync('app/budget-app.tsx','utf8');
const css=readFileSync('app/mobile-notch.css','utf8');
const has=s=>component.includes(s);
const hasCss=s=>css.includes(s);

assert.ok(has('aria-expanded={fabOpen}'),'missing FAB aria-expanded state');
assert.ok(has('aria-controls="mobile-fab-actions"'),'missing FAB aria-controls');
assert.ok(has('id="mobile-fab-actions"'),'missing actions container id');
assert.match(component,/tabIndex=\{fabOpen\s*\?\s*0\s*:\s*-1\}/,'actions must be tabbable only while open');
assert.ok(has("e.key==='Escape'"),'missing Escape handler');
for(const label of ['Quick Add','Add','Template'])assert.ok(has(`label:'${label}'`),`missing ${label} action label`);
for(const prop of ['onQuick','onAdd','onTemplate'])assert.ok(has(`${prop}:`),`missing ${prop} callback wiring`);
assert.ok(!has('moreOpen'),'old More sheet state still present');
assert.ok(!has('MobileTabItem'),'old tab item type still present');

// Action coordinates live inline on each button; CSS consumes the vars.
for(const coord of ["x:'-82px'","y:'-48px'","y:'-96px'","x:'82px'"])assert.ok(has(coord),`missing action coordinate ${coord}`);
for(const rule of [
 'grid-template-columns','top:-24px','width:60px','border:7px solid var(--bg)',
 'linear(0, 0.457 16.7%, 0.876 33.3%, 1.008 50%, 1.02 61.1%, 1)',
 'translate(var(--x), var(--y))','58px','rgba(255,255,255,.72)','prefers-reduced-motion'
])assert.ok(hasCss(rule),`missing CSS rule ${rule}`);

// Review follow-ups: reachable Monthly bills, focus safety, tab dismissal.
assert.ok(has("goView('Monthly bills')"),'Monthly bills has no mobile entry point');
assert.match(component,/const close=\(\)=>\{setFabOpen\(false\);fabRef\.current\?\.focus/,'closing the fan must return focus to the FAB');
assert.ok(has('fabRef.current?.parentElement?.querySelector'),'opening the fan must focus the first action');
assert.match(component,/onClick=\{\(\)=>\{setFabOpen\(false\);t\.onClick\(\)\}\}/,'tab taps must dismiss the fan');
assert.ok(hasCss('.mobile-nav .mobile-tab.active{background:none;box-shadow:none;color:var(--teal);border-radius:12px}'),'active tab radius leaks from an earlier stylesheet');
assert.ok(hasCss('.mobile-bills-link{display:none}'),'monthly bills link must be desktop-hidden');
console.log('PASS: mobile FAB markup, ARIA, focus, callbacks, and motion styles.');
