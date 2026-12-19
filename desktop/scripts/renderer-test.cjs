const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
test('recuperação não substitui a interface depois da inicialização',()=>{
  const events = {};
  let timer;
  const window = {addEventListener:(name,fn)=>events[name]=fn,setTimeout:fn=>timer=fn};
  const document = {addEventListener(){},getElementById(){throw Error('Interface já pronta');}};
  const code=fs.readFileSync(path.join(__dirname,'../src/renderer/assets/recovery.js'),'utf8');
  vm.runInNewContext(code,{window,document,navigator:{language:'pt-BR'},HTMLScriptElement:class {},location:{search:''},URLSearchParams});
  events['postformat:ready']();
  timer();
  events.error({target:window});
});
test('ordem dos fragmentos da interface não contém duplicatas',()=>{
  const order=JSON.parse(fs.readFileSync(path.join(__dirname,'../src/renderer/modules-order.json'),'utf8'));
  assert.equal(new Set(order).size,order.length);
  for(const name of order) assert.ok(fs.existsSync(path.join(__dirname,'../src/renderer/modules',name)));
});
