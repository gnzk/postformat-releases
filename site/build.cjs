const fs=require('node:fs');
const path=require('node:path');
const out=path.join(__dirname,'dist');
fs.mkdirSync(out,{recursive:true});
for(const name of ['index.html','styles.css','site.js']) fs.copyFileSync(path.join(__dirname,name),path.join(out,name));
console.log('Site preparado em dist.');
