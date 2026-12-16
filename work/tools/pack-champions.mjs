// Pack the four original pose sheets into field atlases and matching map portraits.
import {readFile, writeFile, rename} from 'node:fs/promises';
import {withBrowser} from './browser-test.mjs';

const art = new URL('../assets/art/',import.meta.url);
async function exportChampions(source, sheet) {
  const bitmap = await createImageBitmap(await (await fetch(source)).blob());
  const surface = (width,height) => {
    const canvas = Object.assign(document.createElement('canvas'),{width,height});
    const ctx = canvas.getContext('2d',{willReadFrequently:true});
    ctx.imageSmoothingQuality = 'high';
    return ctx;
  };
  const src = surface(bitmap.width,bitmap.height);
  src.drawImage(bitmap,0,0);
  const {width,height,data} = src.getImageData(0,0,bitmap.width,bitmap.height);
  const alpha = (x,y) => data[(y*width+x)*4+3];
  // Snap each divider to a transparent gutter near the planned sheet boundary.
  function cuts(counts,n) {
    const cell = counts.length/n, boundaries=[0];
    for(let i=1;i<n;i++){
      let best=Infinity, cut=0;
      for(let k=Math.ceil(cell*(i-.36));k<=cell*(i+.36);k++){
        const d=counts[k]*4+counts[k-1]+counts[k+1]+Math.abs(k-i*cell)/cell;
        if(d<best){best=d;cut=k}
      }
      boundaries.push(cut);
    }
    return [...boundaries,counts.length];
  }
  const rows=new Uint32Array(height);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(alpha(x,y)>80)rows[y]++;
  const rowCuts=cuts(rows,5), files=[];
  function encode(ctx,key){
    const {width,height}=ctx.canvas;
    files.push({width,height,key,bytes:ctx.canvas.toDataURL('image/webp',.94).split(',')[1]});
  }
  for(let row=0;row<5;row++){
    const chapter=(sheet-1)*5+row+1, top=rowCuts[row],bottom=rowCuts[row+1];
    const cols=new Uint32Array(width);
    for(let y=top;y<bottom;y++)for(let x=0;x<width;x++)if(alpha(x,y)>80)cols[x]++;
    const dividers=cuts(cols,4);
    const poses=[];
    for(let col=0;col<4;col++){
      const left=dividers[col],right=dividers[col+1];
      const ys=new Uint32Array(height),xs=new Uint32Array(width);
      let opaque=0;
      for(let y=top;y<bottom;y++)for(let x=left;x<right;x++)if(alpha(x,y)>80){ys[y]++;xs[x]++;opaque++}
      const x=xs.findIndex(n=>n>=3),y=ys.findIndex(n=>n>=3);
      const w=xs.findLastIndex(n=>n>=3)-x+1,h=ys.findLastIndex(n=>n>=3)-y+1;
      if(w<60||h<60||opaque>.96*(right-left)*(bottom-top))throw Error('Invalid cell '+chapter+' / '+col);
      poses.push({x,y,w,h});
    }
    const atlas=surface(384,288);
    const scale=Math.min(86/Math.max(...poses.map(p=>p.w)),86/Math.max(...poses.map(p=>p.h)));
    // Same frame indices and foot anchor as the cast in pack-art.mjs.
    const sequence=[0,1,0,1,2,2,1,2,2,1,3,3];
    sequence.forEach((slot,i)=>{
      const p=poses[slot],w=Math.round(p.w*scale),h=Math.round(p.h*scale);
      atlas.drawImage(bitmap,p.x,p.y,p.w,p.h,i%4*96+Math.round((96-w)/2),Math.floor(i/4)*96+91-h,w,h);
    });
    const portrait=surface(160,160),p=poses[0];
    const edge=Math.round(p.h*.68),left=p.x+Math.floor((p.w-edge)/2);
    portrait.drawImage(bitmap,left,p.y,edge,edge,3,5,154,154);
    encode(atlas,'bossDistrict'+chapter);
    encode(portrait,'portraitDistrict'+chapter);
  }
  return files;
}

const additions={};
await withBrowser(async ({evaluate})=>{
  for(let sheet=1;sheet<=4;sheet++){
    const source=await readFile(new URL('source/champions-'+sheet+'.png',art));
    const payload=JSON.stringify('data:image/png;base64,'+source.toString('base64'));
    const files=await evaluate('('+exportChampions.toString()+')('+payload+','+sheet+')');
    for(const {key,width,height,bytes} of files){
      const file='runtime/'+key+'.webp',image=Buffer.from(bytes,'base64');
      if(image.toString('ascii',8,12)!=='WEBP')throw Error('WebP export failed for '+key);
      await writeFile(new URL(file,art),image);
      additions[key]={file,width,height};
    }
  }
},60000);
const catalog=new URL('catalog.json',art), updated=new URL('catalog.champions.tmp',art);
const manifest=JSON.parse(await readFile(catalog,'utf8'));
Object.assign(manifest.assets,additions);
await writeFile(updated,JSON.stringify(manifest,null,2)+'\n');
await rename(updated,catalog);
console.log('Packed '+Object.keys(additions).length+' chapter boss assets');
