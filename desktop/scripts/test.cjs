const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const read = p => fs.readFileSync(path.join(root,p),'utf8');
test('fragmentos recompõem o processo principal', () => {
  const order = JSON.parse(read('src/main/modules-order.json'));
  assert.equal(new Set(order).size,order.length);
  const bundle = order.map(p=>read('src/main/modules/'+p)).join('');
  assert.equal(bundle,read('dist/main/index.js'));
});
test('arquivos da interface referenciados existem', () => {
  const html = read('dist/renderer/index.html');
  for (const match of html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)) {
    assert.ok(fs.existsSync(path.resolve(root,'dist/renderer',match[1])),match[1]);
  }
});
test('arquivos auxiliares presentes no build', () => {
  for (const p of ['dist/preload/index.js','dist/helper/helper.cjs','dist/scripts/launch-helper.ps1']) {
    assert.ok(fs.existsSync(path.join(root,p)),p);
  }
});

