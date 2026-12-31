const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
let now = 0;
let id = 0;
const queue = new Map();
const media = new Map();
const window = new EventTarget();
const document = new EventTarget();
document.documentElement = {dataset:{}};
document.hidden = false;
const connection = new EventTarget();
connection.saveData = false;
window.IntersectionObserver = class {};
class Element { animate() {} }
const ctx = vm.createContext({
  EventTarget, Event, window, document, Element,
  navigator:{ hardwareConcurrency:8, deviceMemory:8, connection },
  matchMedia: query => {
    if (!media.has(query)) {
      const match = new EventTarget();
      match.matches = query.includes('any-hover') || query.includes('1100px');
      media.set(query,match);
    }
    return media.get(query);
  },
  performance:{now:()=>now},
  requestAnimationFrame:fn=>{queue.set(++id,fn); return id;},
  cancelAnimationFrame:index=>queue.delete(index)
});
vm.runInContext(fs.readFileSync(require('node:path').join(__dirname, 'adaptive-rendering.js'), 'utf8'),ctx);
document.dispatchEvent(new Event('DOMContentLoaded'));
const rendering=window.portfolioRendering;
function probe(interval, signal='direct') {
  now+=2000;
  if(signal==='direct') rendering.sample();
  else window.dispatchEvent(new Event(signal));
  let frames=0;
  while(queue.size) {
    assert(frames++<13);
    const callbacks=[...queue.values()];
    queue.clear();
    now+=interval;
    for(const callback of callbacks) callback(now);
  }
  return frames;
}
assert.equal(rendering.profile,'full');
probe(32);
assert.equal(rendering.profile,'full');
probe(32);
assert.equal(rendering.profile,'adaptive');
probe(37); probe(37);
assert.equal(rendering.profile,'mobile');
probe(16,'scroll'); probe(17,'pointerdown'); probe(16,'keydown');
assert.equal(rendering.profile,'mobile');
probe(16,'scroll');
assert.equal(rendering.profile,'mobile');
probe(16,'scroll');
assert.equal(rendering.profile,'adaptive');
for(let i=0;i<4;i++) probe(16,'scroll');
assert.equal(rendering.profile,'adaptive');
probe(16,'scroll');
assert.equal(rendering.profile,'full');
connection.saveData=true;
connection.dispatchEvent(new Event('change'));
assert.equal(rendering.profile,'mobile');
assert.equal(probe(16),0);
connection.saveData=false;
connection.dispatchEvent(new Event('change'));
document.hidden=true;
document.dispatchEvent(new Event('visibilitychange'));
assert.equal(probe(16),0);
document.hidden=false;
document.dispatchEvent(new Event('visibilitychange'));
const reduced=media.get('(prefers-reduced-motion: reduce)');
reduced.matches=true;
reduced.dispatchEvent(new Event('change'));
assert(rendering.reduced);
assert.equal(probe(16),0);
assert.equal(queue.size,0);
console.log('Controlled frame cadence verified Full → Adaptive → Mobile → Adaptive → Full, recovery cooldown and capability, reduced-motion and hidden-tab guards.');
