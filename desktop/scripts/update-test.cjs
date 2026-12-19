const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = name => fs.readFileSync(path.join(__dirname, '../src/main/modules/src/main/updates', name), 'utf8');

test('catálogo remoto exige URL HTTPS válida e chave pública', () => {
  const catalog = fs.readFileSync(path.join(__dirname, '../src/main/modules/src/main/catalog/catalogService.js'), 'utf8');
  const Service = vm.runInNewContext(catalog + '\n;DefaultCatalogService', { URL });
  const configured = (url, publicKeys = [{}]) =>
    Service.prototype.isConfigured.call({ options: { url, publicKeys } });
  assert.equal(configured(''), false);
  assert.equal(configured('https://'), false);
  assert.equal(configured('http://example.com/catalog.json'), false);
  assert.equal(configured('https://user:pass@example.com/catalog.json'), false);
  assert.equal(configured('https://raw.githubusercontent.com/SEU_USUARIO_GITHUB/catalog.json'), false);
  assert.equal(configured('https://example.com/catalog.json', []), false);
  assert.equal(configured('https://example.com/catalog.json'), true);
});

test('atualização exige instalação e editor válido', () => {
  const resolve = vm.runInNewContext(source('updateAvailability.js') + '\n;resolveUpdateAvailability', { require });
  const options = {
    isPackaged: true, isPortable: false, isInstalled: true, enabled: true,
    owner: 'gnzk', repo: 'postformat-releases', requireSignedUpdates: true,
    appUpdateYaml: 'publisherName:\n  - Example Publisher\n'
  };
  assert.equal(resolve(options).ready, true);
  assert.equal(resolve({ ...options, isPortable: true }).ready, false);
  assert.equal(resolve({ ...options, isInstalled: false }).ready, false);
  assert.equal(resolve({ ...options, appUpdateYaml: 'publisherName: []' }).ready, false);
  assert.equal(resolve({ ...options, appUpdateYaml: 'publisherName: null' }).ready, false);
  assert.equal(resolve({ ...options, appUpdateYaml: 'publisherName: [broken' }).ready, false);
  assert.equal(resolve({ ...options, appUpdateYaml: 'publisherName: Example Publisher' }).ready, true);
});

test('verificação automática baixa uma vez e encerra os timers', async () => {
  let startup, periodic, cleared = 0, checks = 0, downloads = 0;
  const Service = vm.runInNewContext(source('updateService.js') + '\n;DefaultUpdateService', {
    UpdateStatusSchema: { parse: value => value },
    SemverSchema: { safeParse: data => ({ success: true, data }) },
    setTimeout: fn => { startup = fn; return 1; },
    setInterval: fn => { periodic = fn; return 2; },
    clearTimeout: () => cleared++, clearInterval: () => cleared++
  });
  const service = new Service({
    currentVersion: '0.1.0', availability: { ready: true },
    adapter: {
      onProgress: () => () => {}, onDownloaded: () => () => {},
      check: async () => { checks++; return { version: '0.2.0' }; },
      download: async () => { downloads++; }
    }
  });
  service.startAutomaticChecks();
  service.startAutomaticChecks();
  startup();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(service.getStatus().phase, 'downloaded');
  periodic();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(checks, 1);
  assert.equal(downloads, 1);
  service.dispose();
  assert.equal(cleared, 2);
});
