const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const base = path.join(root,'src/renderer');
const order = JSON.parse(fs.readFileSync(path.join(base,'modules-order.json'),'utf8'));
const entries = ['# Índice da interface','','Os caminhos indicam os fragmentos JavaScript recuperados. As linhas são relativas a cada arquivo.',''];
for (const name of order) {
  const lines = fs.readFileSync(path.join(base,'modules',name),'utf8').split('\n');
  const functions = lines.flatMap((line,i)=>{
    const match=line.match(/^(?:async )?function ([\w$]+)\s*\(/);
    return match ? [match[1]+' (linha '+(i+1)+')'] : [];
  });
  entries.push('## '+name,'',...functions.map(f=>'- '+f),'');
}
fs.writeFileSync(path.join(root,'INTERFACE.md'),entries.join('\n'));
console.log(order.length+' partes indexadas.');
