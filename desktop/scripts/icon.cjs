const fs=require('node:fs');
const path=require('node:path');
const zlib=require('node:zlib');
const root=path.resolve(__dirname,'..');
const table=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function crc(buf){let c=0xffffffff;for(const b of buf)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
function chunk(type,data){const t=Buffer.from(type);const out=Buffer.alloc(data.length+12);out.writeUInt32BE(data.length);t.copy(out,4);data.copy(out,8);out.writeUInt32BE(crc(Buffer.concat([t,data])),8+data.length);return out;}
function png(n){
 const raw=Buffer.alloc((n*4+1)*n);
 function sample(x,y){
  const dx=Math.max(Math.abs(x-.5)-.31,0),dy=Math.max(Math.abs(y-.5)-.31,0);
  if(dx*dx+dy*dy>.17*.17)return [0,0,0,0];
  const stem=x>=.31&&x<=.43&&y>=.23&&y<=.77;
  const outer=(x-.49)**2+(y-.41)**2<=.19**2;
  const inner=(x-.49)**2+(y-.41)**2<.075**2;
  const bowl=outer&&!inner&&x>=.37&&y<=.60;
  if(stem||bowl)return [245,240,255,255];
  return [Math.round(155-65*y),Math.round(122-67*y),Math.round(255-35*y),255];
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const sum=[0,0,0,0];
  for(let sy=0;sy<2;sy++)for(let sx=0;sx<2;sx++){
   const c=sample((x+(sx+.5)/2)/n,(y+(sy+.5)/2)/n);
   c.forEach((v,i)=>sum[i]+=v);
  }
  const offset=y*(n*4+1)+1+x*4;
  for(let i=0;i<4;i++)raw[offset+i]=Math.round(sum[i]/4);
 }
 const header=Buffer.alloc(13);header.writeUInt32BE(n);header.writeUInt32BE(n,4);header[8]=8;header[9]=6;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
}
const sizes=[16,32,48,256], images=sizes.map(png);
const ico=Buffer.alloc(6+16*sizes.length);ico.writeUInt16LE(1,2);ico.writeUInt16LE(sizes.length,4);
let offset=ico.length;
images.forEach((img,i)=>{const pos=6+16*i;ico[pos]=sizes[i]%256;ico[pos+1]=sizes[i]%256;ico.writeUInt16LE(1,pos+4);ico.writeUInt16LE(32,pos+6);ico.writeUInt32LE(img.length,pos+8);ico.writeUInt32LE(offset,pos+12);offset+=img.length;});
fs.mkdirSync(path.join(root,'assets'),{recursive:true});
fs.writeFileSync(path.join(root,'assets/icon.ico'),Buffer.concat([ico,...images]));
fs.writeFileSync(path.join(root,'assets/icon.png'),images.at(-1));
