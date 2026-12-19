const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
function bundle(orderFile,base,target) {
  const order = JSON.parse(fs.readFileSync(path.join(root,orderFile),'utf8'));
  const content = order.map(name=>fs.readFileSync(path.join(root,base,name),'utf8')).join('');
  fs.mkdirSync(path.dirname(path.join(dist,target)),{recursive:true});
  fs.writeFileSync(path.join(dist,target),content);
}
bundle('src/main/modules-order.json','src/main/modules','main/index.js');
bundle('src/renderer/modules-order.json','src/renderer/modules','renderer/assets/app.js');
for (const dir of ['main/chunks','preload','renderer/assets']) {
  fs.cpSync(path.join(root,'src',dir),path.join(dist,dir),{recursive:true});
}
fs.copyFileSync(path.join(root,'src/renderer/index.html'),path.join(dist,'renderer/index.html'));
fs.mkdirSync(path.join(dist,'helper'),{recursive:true});
fs.mkdirSync(path.join(dist,'scripts'),{recursive:true});
fs.copyFileSync(path.join(root,'helper.cjs'),path.join(dist,'helper/helper.cjs'));
fs.copyFileSync(path.join(root,'launch-helper.ps1'),path.join(dist,'scripts/launch-helper.ps1'));
console.log('Build concluído em dist.');

