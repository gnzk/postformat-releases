const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const vm = require('node:vm');
const readSource = p => require('node:fs').readFileSync(path.join(__dirname,'../src/main/modules/src/main',p),'utf8');
function loadReader() {
  return vm.runInNewContext(readSource('storage/jsonFile.js')+'\n;readJsonFile', {
    node_fs_promises: fs, Buffer
  });
}
test('leitura JSON respeita limites e arquivos ausentes', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(),'postformat-test-'));
  const file = path.join(dir,'data.json');
  try {
    const read = loadReader();
    assert.equal(await read(file,100),null);
    await fs.writeFile(file,'{"ok":true}');
    assert.equal((await read(file,11)).ok,true);
    await assert.rejects(read(file,10),/limite/);
    await assert.rejects(read(file,-1),/Limite/);
    await fs.writeFile(file,'{');
    assert.equal(await read(file,100),null);
  } finally {
    await fs.rm(dir,{recursive:true,force:true});
  }
});
test('falha de carregamento informa o usuário e fecha a janela', async () => {
  let shown=0, closed=0;
  class BrowserWindow {
    constructor() { this.webContents={setWindowOpenHandler(){},on(){}}; }
    once() {} on() {} isDestroyed(){return false;}
    loadFile(){return Promise.reject(new Error('missing'));}
    close(){closed++;}
  }
  const electron={BrowserWindow,dialog:{showErrorBox(){shown++;}}};
  const create=vm.runInNewContext(readSource('window.js')+'\n;createMainWindow',{
    electron,brand:{colors:{background:'#000'},name:'PostFormat'}
  });
  create({rendererIndexPath:'missing.html',onClosed(){}});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(shown,1);
  assert.equal(closed,1);
});

test('links externos exigem HTTPS e host permitido', () => {
  const allowed = vm.runInNewContext(readSource('security/externalLinkPolicy.js')+'\n;isAllowedExternalUrl',{URL});
  const hosts = new Set(['github.com']);
  assert.equal(allowed('https://github.com/gnzk',hosts),true);
  for (const url of ['http://github.com','https://github.com.evil.example','https://user@github.com','https://github.com:444','javascript:alert(1)']) {
    assert.equal(allowed(url,hosts),false,url);
  }
});
test('campos sensíveis são ocultados e chaves especiais não alteram o protótipo', () => {
  const sanitize = vm.runInNewContext(readSource('logging/logger.js')+'\n;sanitizeLogFields');
  const input = JSON.parse('{"__proto__":{"polluted":true},"token":"secret","message":"contact test@example.com"}');
  const result = sanitize(input);
  assert.equal(Object.getPrototypeOf(result),null);
  assert.equal(result.token,'<redacted>');
  assert.ok(!result.message.includes('test@example.com'));
});
