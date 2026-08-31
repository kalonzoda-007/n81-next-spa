const fs = require('fs');
const { JSDOM } = require('jsdom');

const appJs = fs.readFileSync('assets/app.js', 'utf8');
const html = `<!DOCTYPE html><html><body><div id="app"></div><script>${appJs}<\/script></body></html>`;

const dom = new JSDOM(html, {
  runScripts: 'dangerously',
  url: 'http://localhost:8080/',
  pretendToBeVisual: true,
  beforeParse(window){
    if(!window.structuredClone) window.structuredClone = o=>JSON.parse(JSON.stringify(o));
  }
});
const { window } = dom;
const { document } = window;

function q(sel){ return document.querySelector(sel); }
function qa(sel){ return [...document.querySelectorAll(sel)]; }
function nav(id){
  const b = qa('[data-nav]').find(x=>x.dataset.nav===id);
  if(!b){ console.log('  [NAV] кнопка не найдена:', id); return false; }
  b.click(); return true;
}
function logState(tag){
  const data = JSON.parse(window.localStorage.getItem('n81_mvp_v1'));
  console.log(`-- ${tag}: suppliers=${data.suppliers.length} products=${data.products.length} logs=${data.logs.length}`);
  return data;
}

const errors = [];
window.addEventListener('error', e=>errors.push('window error: '+e.message));
const origErr = console.error;

console.log('=== Старт ===');

// initial
let data = logState('init');

// Scenario 1: add supplier
console.log('\n[1] Add supplier');
nav('suppliers');
q('#addSupplier').click();
console.log('  modal open?', q('#mb').classList.contains('show'));
q('#sc').value = 'Test Co';
q('#sn').value = 'Ivan';
q('#sp').value = '+992 12';
q('#su').value = 'test_co';
q('#saveS').click();
data = logState('after add supplier');
const newSup = data.suppliers.find(x=>x.company==='Test Co');
console.log('  supplier in store?', !!newSup, newSup && newSup.id);
// visible in table?
const tableHas = qa('#content table tbody tr').some(tr=>tr.textContent.includes('Test Co'));
console.log('  supplier in table DOM?', tableHas);

// Scenario 2: edit supplier
console.log('\n[2] Edit supplier');
const editBtn = qa('[data-sup]').find(b=>b.dataset.sup===newSup.id);
editBtn.click();
q('#sc').value = 'Test Co Edited';
q('#saveS').click();
data = logState('after edit supplier');
const edited = data.suppliers.find(x=>x.id===newSup.id);
console.log('  edit saved?', edited.company==='Test Co Edited', '->', edited.company);

// Scenario 3: add product
console.log('\n[3] Add product');
nav('products');
q('#addProduct').click();
q('#pn').value = 'New Product A';
q('#pk').value = 'NPA1';
q('#pp').value = '25';
q('#pi').value = 'https://example.com/img.jpg';
q('#pd').value = 'desc here';
q('#saveP').click();
data = logState('after add product');
const newProd = data.products.find(x=>x.name==='New Product A');
console.log('  product in store?', !!newProd, newProd && {id:newProd.id, price:newProd.price, image:newProd.image, status:newProd.status, desc:newProd.description});
const cardHas = qa('#content .prod').some(d=>d.textContent.includes('New Product A'));
console.log('  card in DOM?', cardHas);
console.log('  image is https?', newProd && newProd.image==='https://example.com/img.jpg');

// Scenario 4: publish product
console.log('\n[4] Publish product (DRAFT P-003)');
nav('products');
const pubBtn = qa('[data-publish]').find(b=>b.dataset.publish==='P-003');
console.log('  publish btn for P-003 exists?', !!pubBtn);
pubBtn.click();
data = logState('after publish');
const p3 = data.products.find(x=>x.id==='P-003');
console.log('  P-003 status?', p3.status);
console.log('  last log?', data.logs[0] && data.logs[0].t);

// Scenario 5: archive product
console.log('\n[5] Archive product (publish P-001 then archive)');
const pubBtn1 = qa('[data-publish]').find(b=>b.dataset.publish==='P-001');
if(pubBtn1) pubBtn1.click();
const archBtn = qa('[data-archive]').find(b=>b.dataset.archive==='P-001');
console.log('  archive btn for P-001 exists?', !!archBtn);
archBtn.click();
data = logState('after archive');
const p1 = data.products.find(x=>x.id==='P-001');
console.log('  P-001 status?', p1.status);
console.log('  last log?', data.logs[0] && data.logs[0].t);

// Scenario 6: telegram sync
console.log('\n[6] Telegram sync');
nav('telegram');
const syncBtn = q('#sync');
console.log('  sync btn exists?', !!syncBtn);
syncBtn.click();
data = logState('after sync');
console.log('  last log?', data.logs[0] && data.logs[0].t);

// Scenario 7: navigate all 6 pages
console.log('\n[7] Navigate all 6 pages');
const pages = ['dashboard','suppliers','products','telegram','automation','settings'];
for(const p of pages){
  const ok = nav(p);
  const title = q('#title').textContent;
  console.log(`  ${p}: nav=${ok} title="${title}" contentLen=${q('#content').innerHTML.length}`);
}

console.log('\n=== CAPTURED ERRORS ===');
console.log(errors.length? errors.join('\n') : '(none)');
