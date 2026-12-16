import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=path.join(root,'work/imports/Boxer-Equipment-Catalog.html');
const directory=path.join(root,'work/assets/equipment');
const html=fs.readFileSync(source,'utf8');
const articles=[...html.matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/g)];
const items=articles.map(([article])=>{
 const id=Number(article.match(/<span>#(\d+)<\/span>/)?.[1]);
 const name=article.match(/<b>([^<]+)<\/b>/)?.[1];
 const sourceGrade=article.match(/data-g="([^"]+)"/)?.[1];
 const slot=article.match(/data-s="([^"]+)"/)?.[1];
 const image=article.match(/<img src="data:image\/png;base64,([^"]+)"/)?.[1];
 if(!Number.isInteger(id)||id<0||id>=140||!name||!sourceGrade||!slot||!image)throw new Error('Invalid equipment card');
 const bytes=Buffer.from(image,'base64');
 if(bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw new Error('Invalid PNG for '+id);
 return {id,name,sourceGrade,slot,file:String(id).padStart(3,'0')+'.png',width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20),sha256:crypto.createHash('sha256').update(bytes).digest('hex'),bytes};
});
if(items.length!==140||new Set(items.map(item=>item.id)).size!==140)throw new Error('Expected all 140 unique equipment IDs');
fs.mkdirSync(directory,{recursive:true});
for(const item of items)fs.writeFileSync(path.join(directory,item.file),item.bytes);
const manifest={source:'Boxer-Equipment-Catalog.html',libraryFileId:'libfile_fde3_f-daaec34b80148191a1f48f2c3a99c793_fa8e4ed9d1f88191bf26cfe5295ae7ea',items:items.map(({bytes,...item})=>item)};
fs.writeFileSync(path.join(directory,'catalog.json'),JSON.stringify(manifest,null,2)+'\n');
console.log('Imported '+items.length+' equipment PNGs and metadata');
