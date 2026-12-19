const {spawnSync} = require('node:child_process');
for (const args of [
  ['scripts/build.cjs'],
  ['--check','dist/main/index.js'],
  ['--check','dist/preload/index.js'],
  ['--check','dist/renderer/assets/app.js'],
  ['--check','helper.cjs']
]) {
  const result = spawnSync(process.execPath,args,{stdio:'inherit'});
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log('Build e sintaxe verificados.');

