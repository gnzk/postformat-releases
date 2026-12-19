const fs = require('node:fs');
const path = require('node:path');
const [major,minor] = process.versions.node.split('.').map(Number);
let ok = true;
function check(condition,message) {
  console.log((condition ? 'OK ' : 'FALHA ')+message);
  if (!condition) ok=false;
}
check(major>22 || (major===22 && minor>=12),'Node.js 22.12 ou superior');
check(process.platform==='win32','Windows para funções específicas do sistema');
try {
  const base=path.dirname(require.resolve('electron/package.json'));
  const file=path.join(base,'dist',process.platform==='win32'?'electron.exe':process.platform==='darwin'?'Electron.app/Contents/MacOS/Electron':'electron');
  check(Boolean(require('electron/package.json').version),'Pacote Electron instalado');
  if (fs.existsSync(file)) console.log('OK Binário do Electron instalado');
  else console.log('INFO Execute install-electron para iniciar o aplicativo em desenvolvimento.');
} catch { check(false,'Pacote Electron instalado'); }
if (!ok) process.exitCode=1;
