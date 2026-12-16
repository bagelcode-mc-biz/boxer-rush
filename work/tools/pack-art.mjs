import {mkdir, readFile, readdir, unlink, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {withBrowser} from './browser-test.mjs';

const art = fileURLToPath(new URL('../assets/art/', import.meta.url));
const gameCode = await readFile(new URL('../rpg.js', import.meta.url), 'utf8');
const skills = vm.runInNewContext(gameCode.split('// Runtime order')[0] + '\nskillTable()');
const numbered = (prefix, count) => Array.from({length: count}, (_, i) => prefix + i);
const districts = ['gym','market','oldtown','workshop'];
const campaignStreets = suffix => Array.from({length:16},(_,i)=>'streetDistrict'+(i+5)+suffix);
const originalBoxer = '../game/assets/fighters/hero.png';
// Idle, three movement frames, jab, hook, rush, uppercut, counter, evade, guard and stagger.
const boxerPoses = [[0,0],[1,1],[1,2],[1,4],[2,3],[5,2],[9,3],[7,2],[10,3],[14,2],[16,2],[21,1]]
  .map(([row,col])=>row*6+col);
const rows = [
  // The original sheet's lower row depicted a scheduled match. Only pack the two training scenes.
  {id:'intro-gym', columns:2, rows:2, mode:'backdrop', inset:2, size:[560,700], keys:['introRing','introTraining']},
  {id:'intro-street', columns:2, rows:1, mode:'backdrop', inset:2, size:[640,800], keys:['introGang','introStreet']},
  ...districts.flatMap(id => {
    const key = 'street'+id[0].toUpperCase()+id.slice(1);
    const floor = {id:'street-'+id+'-floor', columns:1, rows:1, mode:'tile', size:[384,384], keys:[key+'Floor']};
    // The upper repeat of the market source has matching brick courses along the tile edges.
    if (id === 'market') Object.assign(floor, {crop:{x:44,y:16,w:1086,h:542},size:[384,192]});
    return [
      floor,
      {id:'street-'+id+'-fronts', columns:2, rows:1, mode:'cutout', size:[192,192], keys:numbered(key+'Front',2)}
    ];
  }),
  {id:'campaign-ground',columns:4,rows:4,mode:'tile',mirror:true,inset:3,size:[416,416],keys:campaignStreets('Floor')},
  {id:'campaign-fronts',columns:4,rows:4,mode:'cutout',size:[192,192],keys:campaignStreets('Front0')},
  {id:'campaign-shops',columns:4,rows:4,mode:'cutout',size:[192,192],keys:campaignStreets('Front1')},
  {id:'campaign-fighters',columns:4,rows:6,mode:'cast',keys:['districtRunner','districtPunk','districtDocker','districtHauler','districtRival','districtFinalist']},
  {id:'street-props', columns:3, rows:4, mode:'cutout', size:[112,112], keys:numbered('streetProp',12)},
  {id:'arenas', columns:3, rows:2, mode:'backdrop', size:[480,480],
    keys:['arenaChampion','arenaColossus','arenaRaid','arenaDungeon','arenaTrial','arenaDummy']},
  {id:'hero', source:originalBoxer, columns:6, rows:22, mode:'hero', poses:boxerPoses, pixelated:true, keys:['hero']},
  {id:'enemies', columns:4, rows:4, mode:'cast', keys:['hood','school','boss','colossus']},
  // Each row uses the actual gutters in the painted sheet so the long jab stays intact.
  {id:'district-fighters',columns:4,rows:6,mode:'cast',cuts:[[246,500,785],[243,501,792],[244,504,784],[232,482,782],[242,505,784],[237,509,797]],keys:['districtCourier','districtPorter','districtMask','districtCloak','districtTin','districtSteam']},
  {id:'skins', columns:4, rows:3, mode:'cast', keys:['heroBlue','heroCrimson','heroGold']},
  {id:'specials', columns:4, rows:4, mode:'cast', keys:['goblinGold','goblinGear','goblinForge','eventMob']},
  {id:'support', columns:4, rows:3, mode:'cast', keys:['invader','raidGuard','raidOpener']},
  {id:'hero-portrait', source:originalBoxer, columns:6, rows:22, mode:'cutout', pixelated:true,
    crop:{x:5,y:5,w:51,h:41}, size:[160,160], keys:['portraitHero']},
  {id:'portraits', columns:3, rows:2, mode:'cutout', size:[160,160],
    keys:[null,'portraitBlue','portraitCrimson','portraitGold','portraitChampion','portraitColossus']},
  {id:'effects', columns:4, rows:4, mode:'cutout', size:[144,144],
    keys:['fxHit','fxHook','fxRush','fxUpper','fxCross','fxWave','fxGuard','fxEvade','fxArmorBreak','fxMark','fxOpening','fxLoot','fxLevel','fxSpawn','fxCrit','fxDown']},
  ...Array.from({length:4}, (_, i) => ({
    id:'skills'+i, columns:4, rows:5, mode:'cutout', size:[96,96],
    keys:skills.slice(i*20,i*20+20).map(skill => 'skill-'+skill.key)
  })),
  {id:'ui', columns:4, rows:5, mode:'cutout', size:[96,96],
    keys:['uiShop','uiTrain','uiBag','uiSkills','uiContent','uiDungeon','uiAttack','uiDefense','uiHealth','uiEvade','uiCritPower','uiCritRate','uiSandbag','uiBarbell','uiTreadmill','uiForge','uiGold','uiMetal','uiRuby','uiTicket']},
  {id:'cards', columns:4, rows:2, mode:'cutout', size:[112,112],
    keys:['cardTraining','cardChampion','cardSupply','cardRaid','cardDungeon','cardTrial','cardDummy','cardPass']},
  {id:'brand', columns:1, rows:1, mode:'cutout', size:[256,256], keys:['brandIcon']},
  {id:'splash', source:'source/arenas.png', columns:3, rows:2, mode:'backdrop', size:[540,800], keys:['splashArt']}
];

// Deterministic technical export of source art to the game's cell sizes.
async function exportSheet(source, recipe) {
  const image = await createImageBitmap(await (await fetch(source)).blob());
  const sheet = document.createElement('canvas');
  sheet.width = image.width;
  sheet.height = image.height;
  const sheetCtx = sheet.getContext('2d', {willReadFrequently:true});
  sheetCtx.drawImage(image,0,0);
  const {columns, rows, mode, keys, size, crop, poses, pixelated} = recipe;
  const cell = (index) => {
    const col = index % columns, row = Math.floor(index / columns);
    const boundaries=recipe.cuts?[0,...recipe.cuts[row],sheet.width]:null;
    const left = boundaries?boundaries[col]:Math.round(col * sheet.width / columns), top = Math.round(row * sheet.height / rows);
    return {x:left,y:top,
      w:(boundaries?boundaries[col+1]:Math.round((col+1)*sheet.width/columns))-left,
      h:Math.round((row+1)*sheet.height/rows)-top};
  };
  function bounds(rect) {
    const {x,y,w,h}=rect, pixels=sheetCtx.getImageData(x,y,w,h).data;
    const xCount = new Uint32Array(w), yCount = new Uint32Array(h);
    let opaque=0;
    for(let py=0;py<h;py++)for(let px=0;px<w;px++){
      if(pixels[(py*w+px)*4+3]>=72){xCount[px]++;yCount[py]++;opaque++}
    }
    if(opaque<24||opaque>.96*w*h)throw Error(recipe.id+' expected a transparent art cell at '+x+','+y);
    const minX=xCount.findIndex(count=>count>=3), maxX=xCount.findLastIndex(count=>count>=3);
    const minY=yCount.findIndex(count=>count>=3), maxY=yCount.findLastIndex(count=>count>=3);
    if(minX<0||minY<0)throw Error(recipe.id+' empty art cell at '+x+','+y);
    const left=Math.max(0,minX-2),top=Math.max(0,minY-2);
    return {x:x+left,y:y+top,w:Math.min(w,maxX+3)-left,h:Math.min(h,maxY+3)-top};
  }
  const makeCanvas = (width,height) => {
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d');
    ctx.imageSmoothingEnabled=!pixelated;ctx.imageSmoothingQuality='high';
    return {canvas,ctx};
  };
  const drawFit = (ctx, art, x, y, width, height, scale, shift=0, bottom=false) => {
    const w=Math.round(art.w*scale),h=Math.round(art.h*scale);
    const left=Math.round(x+(width-w)/2),top=y+(bottom?height-h-5:Math.round((height-h)/2));
    ctx.drawImage(sheet,art.x,art.y,art.w,art.h,left+shift,top,w,h);
  };
  const encode=({canvas},key)=>({key,width:canvas.width,height:canvas.height,
    image:canvas.toDataURL('image/webp',.93).split(',')[1]});
  return keys.flatMap((key,index)=>{
    if(!key)return [];
    if(mode==='hero'||mode==='cast'){
      const c=makeCanvas(384,288);
      const originals=(poses??Array.from({length:4},(_,i)=>index*4+i)).map(i=>bounds(cell(i)));
      const scale=Math.min(86/Math.max(...originals.map(item=>item.w)),86/Math.max(...originals.map(item=>item.h)));
      const sequence=mode==='hero'?[0,1,2,3,4,5,6,7,8,9,10,11]:[0,1,0,1,2,2,1,2,2,1,3,3];
      sequence.forEach((pose,i)=>drawFit(c.ctx,originals[pose],(i%4)*96,Math.floor(i/4)*96,96,96,scale,0,true));
      return encode(c,key);
    }
    const c=makeCanvas(...size),rect=crop??cell(index);
    if(mode==='cutout'){
      const art=bounds(rect);
      const scale=Math.min((size[0]-12)/art.w,(size[1]-12)/art.h);
      drawFit(c.ctx,art,0,0,...size,scale);
    }else{
      // Discard two source pixels on packed material boundaries.
      const inset=recipe.inset??(mode==='tile'&&columns>1?2:0);
      // Mirror sample edges at export so an endless scrolling tile never exposes the atlas seam.
      const source=[sheet,rect.x+inset,rect.y+inset,rect.w-inset*2,rect.h-inset*2];
      if(recipe.mirror){
        const [w,h]=size;
        for(const dx of [1,-1])for(const dy of [1,-1]){
          c.ctx.setTransform(dx,0,0,dy,dx<0?w:0,dy<0?h:0);
          c.ctx.drawImage(...source,0,0,w/2,h/2);
        }
      }else c.ctx.drawImage(...source,0,0,...size);
    }
    return encode(c,key);
  });
}

async function exportAndroidArtwork(asset, width, height, kind) {
  const image=await createImageBitmap(await (await fetch(asset)).blob());
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  const context=canvas.getContext('2d');
  context.imageSmoothingQuality='high';
  if(kind==='round'||kind==='launcher'){
    context.fillStyle='#201525';
    if(kind==='round'){context.beginPath();context.arc(width/2,height/2,width/2,0,Math.PI*2);context.fill()}
    else context.fillRect(0,0,width,height);
  }
  const scale=kind==='splash'?Math.max(width/image.width,height/image.height):
    Math.min(width/image.width,height/image.height)*(kind==='foreground'?.6:.84);
  const w=image.width*scale,h=image.height*scale;
  context.drawImage(image,(width-w)/2,(height-h)/2,w,h);
  const mime=kind==='splash'?'image/webp':'image/png';
  return canvas.toDataURL(mime,.88).split(',')[1];
}

const native=process.argv.includes('--android');
const requested=new Set(process.argv.slice(2).filter(arg=>arg!=='--android'));
const onlySome=requested.size>0;
const catalog={};
await mkdir(resolve(art,'runtime'),{recursive:true});
await withBrowser(async ({evaluate})=>{
  for(const recipe of rows){
    if(onlySome&&!requested.has(recipe.id))continue;
    const source=await readFile(resolve(art,recipe.source??'source/'+recipe.id+'.png'));
    const results=await evaluate(
      '('+exportSheet.toString()+')('+JSON.stringify('data:image/png;base64,'+source.toString('base64'))+','+JSON.stringify(recipe)+')'
    );
    for(const {key,width,height,image} of results){
      const file='runtime/'+key+'.webp', bytes=Buffer.from(image,'base64');
      if(bytes.toString('ascii',8,12)!=='WEBP')throw Error('WebP export failed for '+key);
      await writeFile(resolve(art,file),bytes);
      catalog[key]={file,width,height};
    }
    console.log(recipe.id+': '+results.length);
  }
  if(native){
    const res=fileURLToPath(new URL('../../android/app/src/main/res/',import.meta.url));
    const originals={
      brand:'data:image/png;base64,'+(await readFile(resolve(art,'source/brand.png'))).toString('base64'),
      splash:'data:image/webp;base64,'+(await readFile(resolve(art,'runtime/splashArt.webp'))).toString('base64')
    };
    let count=0;
    for(const directory of await readdir(res)){
      if(!/^(drawable|mipmap)(-|$)/.test(directory))continue;
      const dir=resolve(res,directory);
      for(const name of await readdir(dir)){
        if(!/^(?:splash\.(?:png|webp)|ic_launcher(?:_round|_foreground)?\.png)$/.test(name))continue;
        const file=resolve(dir,name),initial=await readFile(file);
        const kind=name.startsWith('splash.')?'splash':name.includes('_round')?'round':name.includes('_foreground')?'foreground':'launcher';
        if(onlySome&&!requested.has(kind==='splash'?'splash':'brand'))continue;
        const source=originals[kind==='splash'?'splash':'brand'];
        const [width,height]=name.endsWith('.png')?[initial.readUInt32BE(16),initial.readUInt32BE(20)]:
          await evaluate(`(async()=>{const image=await createImageBitmap(await (await fetch(${JSON.stringify('data:image/webp;base64,'+initial.toString('base64'))})).blob());return [image.width,image.height]})()`);
        const data=await evaluate('('+exportAndroidArtwork.toString()+')('+JSON.stringify(source)+','+
          width+','+height+','+JSON.stringify(kind)+')');
        const output=kind==='splash'?resolve(dir,'splash.webp'):file;
        await writeFile(output,Buffer.from(data,'base64'));
        if(file!==output)await unlink(file);
        count++;
      }
    }
    console.log(count+' Android launch images exported');
  }
});
// The dedicated champion exporter owns its sprites and portraits. Read at the end
// so a concurrent or full export here won't discard those entries.
const previous=JSON.parse(await readFile(resolve(art,'catalog.json'),'utf8').catch(error=>{
  if(error.code==='ENOENT')return '{"assets":{}}';
  throw error;
})).assets;
const retained=onlySome?previous:Object.fromEntries(Object.entries(previous).filter(([key])=>/^(boss|portrait)District\d+$/.test(key)));
await writeFile(resolve(art,'catalog.json'),JSON.stringify({assets:{...retained,...catalog}},null,2)+'\n');
console.log(Object.keys(catalog).length+' runtime assets exported');
