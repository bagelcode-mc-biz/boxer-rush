// Builds the single-file game. Release by default (QA hook stripped, zip refreshed);
// `node work/build.mjs --dev` writes outputs/boxer-rush-dev.html with the ?qa test hook kept.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const dev=process.argv.includes('--dev');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const target=path.join(root,dev?'outputs/boxer-rush-dev.html':'outputs/boxer-rush.html');
let html=read('outputs/boxer-rush.html');
html=html.replace('<span id="lootNote" role="status"></span>','');
if(!html.includes('rel="icon"'))html=html.replace('<title>','<link rel="icon" href="data:,"><title>');
let core=read('work/topview.js');
const assetMatch=html.match(/const assets=(\{.*?\});\n/s);
if(!assetMatch)throw new Error('Embedded asset block not found');
const artDirectory=path.join(root,'work/assets/art');
const artCatalog=path.join(artDirectory,'catalog.json');
const art=fs.existsSync(artCatalog)?JSON.parse(fs.readFileSync(artCatalog,'utf8')).assets:null;
const assets=art?{}:JSON.parse(assetMatch[1]);
if(art){
 for(const [key,{file}] of Object.entries(art)){
  const bytes=fs.readFileSync(path.join(artDirectory,file));
  if(bytes.toString('ascii',8,12)!=='WEBP')throw new Error('Invalid art asset: '+key);
  assets[key]='data:image/webp;base64,'+bytes.toString('base64');
 }
}
const manifestPath=path.join(root,'work/assets/equipment/catalog.json');
if(fs.existsSync(manifestPath)){
 const manifest=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
 if(manifest.items.length!==140)throw new Error('Equipment manifest must contain 140 items');
 const metadata={};
 for(const item of manifest.items){
  const bytes=fs.readFileSync(path.join(root,'work/assets/equipment',item.file));
  assets['equipment'+item.id]='data:image/png;base64,'+bytes.toString('base64');
  metadata[item.id]={name:item.name};
 }
 core=core.replace('/* equipment-metadata */{}',JSON.stringify(metadata));
}
html=html.replace(assetMatch[0],'const assets='+JSON.stringify(assets)+';\n');
if(assets.brandIcon)html=html.replace(/<link rel="icon" href="[^"]*">/,'<link rel="icon" href="'+assets.brandIcon+'">');
if(!dev)core=core.replace(/\/\* shop-qa-start[\s\S]*?\/\* shop-qa-end \*\//,'');
const bootAt=core.indexOf("$('msg').textContent='전투 준비 중…';");
if(bootAt<0)throw new Error('Game boot section missing');
let rpgCode=read('work/rpg.js');
if(!dev)rpgCode=rpgCode.replace(/\/\* qa-hook-start[\s\S]*?\/\* qa-hook-end \*\//,'');
// Defer the entire session (including autosaves, offline rewards and timers) until first entry.
const [globals,session]=core.slice(0,bootAt).split('/* player-ready */');
if(!session)throw new Error('Game entry section missing');
const code=[globals,read('work/opening.js'),'startWithOpening(()=>{',session,
 rpgCode,read('work/quests.js'),core.slice(bootAt),'});'].join('\n');
const scriptStart=html.indexOf('const canvas=document.querySelector');
const scriptEnd=html.lastIndexOf('})();</script>');
if(scriptStart<0||scriptEnd<scriptStart)throw new Error('Embedded script not found');
html=html.slice(0,scriptStart)+code+'\n'+html.slice(scriptEnd);
html=html.replace(/<style id="rpgStyles">[\s\S]*?<\/style>/,'');
html=html.replace('</style>','</style><style id="rpgStyles">'+read('work/rpg.css')+'\n'+read('work/shop.css')+'\n'+read('work/opening.css')+'</style>');
html=html.replace(/<!-- rpg-ui-start -->[\s\S]*?<!-- rpg-ui-end -->/,'');
html=html.replace('</main>','<!-- rpg-ui-start -->'+read('work/rpg.html')+read('work/opening.html')+'<!-- rpg-ui-end --></main>');
if(!html.includes('id="rubyHud"'))html=html.replace('<span id="ore"></span>','<span id="ore"></span><span id="rubyHud"></span>');
if(!html.includes('id="sleepButton"'))html=html.replace('<button id="pause">','<button id="sleepButton">절전</button><button id="pause">');
if(!html.includes('id="bookUpgrade"'))html=html.replace('<button id="bookAction"></button>','<div class="skillActions"><button id="bookAction"></button><button id="bookUpgrade"></button></div>');
if(!html.includes('id="bookSynergy"'))html=html.replace('<nav id="bookTabs"','<p id="bookScaling"></p><p id="bookSynergy"></p><div class="bookRecommendations"><button id="bookHunt">사냥 조합</button><button id="bookBoss">보스 조합</button></div><nav id="bookTabs"');
const title='Boxer Rush · 챔피언의 길';
html=html.replace(/<title>[^<]*<\/title>/,'<title>'+title+'</title>');
html=html.replace('<meta name="viewport" content="width=device-width,initial-scale=1">','<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">');
fs.writeFileSync(target,html);
if(!dev){
 const tmpDir=fs.mkdtempSync(path.join(os.tmpdir(),'boxer-zip-'));
 const tmpZip=path.join(tmpDir,'boxer-rush.zip');
 execFileSync('zip',['-j','-q',tmpZip,target]);
 fs.copyFileSync(tmpZip,path.join(root,'outputs/boxer-rush.zip'));
 fs.rmSync(tmpDir,{recursive:true,force:true});
}
console.log('Built Boxer Rush'+(dev?' (dev)':'')+' · '+Buffer.byteLength(html).toLocaleString()+' bytes');
