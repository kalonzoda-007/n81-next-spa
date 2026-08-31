// Smoke test for N81 NEXT SPA logic (no browser) using vm sandbox
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, 'assets/app.js'), 'utf8');

const store = {};
function el(id){ return store[id] || (store[id] = { _html:'', _text:'', classList:{_s:new Set(),add(c){this._s.add(c)},remove(c){this._s.delete(c)},toggle(c){this._s.has(c)?this._s.delete(c):this._s.add(c)},contains(c){return this._s.has(c)}}, set innerHTML(v){this._html=v}, get innerHTML(){return this._html}, set textContent(v){this._text=v}, get textContent(){return this._text}, onclick:null, querySelector:()=>el('x'), querySelectorAll:()=>[] }); }
const sandbox = {
  document: { querySelector:(s)=>el(s.replace('#','')), querySelectorAll:()=>[], body: el('body') },
  localStorage: { _d:{}, getItem(k){return this._d[k]||null}, setItem(k,v){this._d[k]=v}, removeItem(k){delete this._d[k]} },
  location: { hash:'' },
  window: {},
  structuredClone: (o) => JSON.parse(JSON.stringify(o)),
  console
};
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(src + '\n;this.__t={esc,safeImg,views,product,s};', sandbox);
const { esc, safeImg, views, product, s } = sandbox.__t;

let pass = 0, fail = 0;
const check = (name, cond) => { if (cond) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name); } };

check('ESC XSS', esc('<img src=x onerror=alert(1)>').includes('&lt;img'));
check('SAFEIMG blocks js:', safeImg('javascript:alert(1)').startsWith('data:image'));

let ok = true;
for (const r of ['dashboard','suppliers','products','telegram','automation','settings']) {
  try { const h = views[r](); if (typeof h !== 'string' || h.length < 10) throw new Error('empty'); }
  catch(e){ ok=false; console.log('VIEW', r, 'FAIL', e.message); }
}
check('VIEWS render all 6', ok);

check('PRODUCT esc name', product({id:'X',name:'<b>x</b>',category:'c',sku:'s',price:1,unit:'шт',status:'PUBLISHED',image:'http://a/b.png'}).includes('&lt;b&gt;'));

s.suppliers.push({id:'T1',company:'<script>bad</script>',contact:'c',phone:'p',username:'u',status:'ACTIVE'});
check('SUPPLIER esc', views.suppliers().includes('&lt;script&gt;'));

console.log('\\nRESULT:', pass, 'pass /', fail, 'fail');
process.exit(fail ? 1 : 0);
