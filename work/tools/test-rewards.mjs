import {withBrowser,waitFor} from './browser-test.mjs';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const target=new URL('../../outputs/boxer-rush-dev.html',import.meta.url);
await withBrowser(async ({page,evaluate,errors})=>{
 await page('Page.enable');
 const snap=async name=>{
  if(!process.env.BLU_CAPTURE_DIR)return;
  const {data}=await page('Page.captureScreenshot',{format:'png'});
  await writeFile(process.env.BLU_CAPTURE_DIR+'/'+name+'.png',Buffer.from(data,'base64'));
 };
 for(const stage of [1,2,3,4,5,6,10,21,25,50,75,100]){
  const width=[1,2,5,25,100].includes(stage)?320:390;
  await page('Emulation.setDeviceMetricsOverride',{width,height:width===320?568:844,deviceScaleFactor:1,mobile:true});
  const fixture={stage,wave:1,level:25,health:450,gold:0,skillSet:0,skillSets:[[2,8,5,9,1,14]],rpg:{firstLink:true,deckVersion:2,sound:false}};
  const {identifier}=await page('Page.addScriptToEvaluateOnNewDocument',{source:"localStorage.setItem('boxer-chapters-v2',"+JSON.stringify(JSON.stringify(fixture))+")"});
  await page('Page.navigate',{url:target.href+'?qa&stage='+stage});
  await waitFor(evaluate,'location.search.endsWith("stage='+stage+'") && !!window.boxerQA && !document.getElementById("bootSplash")');
  await page('Page.removeScriptToEvaluateOnNewDocument',{identifier});
  await waitFor(evaluate,'boxerQA.mobs().length>7');
  await evaluate('boxerQA.simulate(0)');
  await snap('district-'+stage);
  const label=n=>Math.ceil(n/5)+'-'+((n-1)%5+1);
  assert.equal(await evaluate('document.getElementById("stage").textContent'),label(stage));
  assert.equal(await evaluate('document.querySelectorAll("#stageSteps .done").length'),(stage-1)%5);
  if(stage===1||stage===6||stage===100){
   const map=await evaluate(`(()=>{
    const id=key=>document.getElementById(key),rows=()=>document.querySelectorAll('.campaignRoad li');
    const before=boxerQA.save(),position=[before.stage,before.wave,before.rpg.clearedStage];
    id('campaignEntry').click();
    const picker=id('districtPicker'),current=document.querySelector('.campaignRoad .now>b').textContent;
    const count=picker.options.length;
    picker.value=before.stage===100?'1':'20';
    picker.dispatchEvent(new Event('change'));
    const after=boxerQA.save();
    const result={current,count,rows:rows().length,last:rows()[4].querySelector('b').textContent,
     kept:JSON.stringify(position)===JSON.stringify([after.stage,after.wave,after.rpg.clearedStage]),
     fits:id('panelText').scrollWidth<=id('panelText').clientWidth+1};
    id('closePanel').click();
    return result;
   })()`);
   assert.deepEqual(map,{current:label(stage),count:20,rows:5,last:stage===100?'1-5':'20-5',kept:true,fits:true});
   await evaluate("document.getElementById('campaignEntry').click()");
   await snap('map-'+stage);
   assert.equal(await evaluate(`[...document.querySelectorAll('#panelActions button')].every(button=>{
    const r=button.getBoundingClientRect();
    return r.bottom<=document.getElementById('panel').getBoundingClientRect().bottom&&r.height>=44;
   })`),true,'the map should show both actions at '+width+'px');
   await evaluate("document.getElementById('closePanel').click()");
  }
  assert.equal(await evaluate('boxerQA.save().owned.length'),0);
  assert.equal(await evaluate('new Set(boxerQA.mobs().filter(m=>!m.bonus).map(m=>m.districtSprite)).size>=2'),true);
  await evaluate(`(()=>{
    const s=boxerQA.save();
    Object.assign(s,{wave:20,bossWall:true,level:450});
    boxerQA.challenge();boxerQA.simulate(3);
  })()`);
  await waitFor(evaluate,'!document.getElementById("chapterClear").hidden');
  assert.equal(await evaluate('document.getElementById("clearHunt").innerText'),'확인');
  await evaluate('Promise.all(document.getElementById("chapterClear").getAnimations().map(animation=>animation.finished)).then(()=>true)');
  const card=await evaluate(`(()=>{
   const id=n=>document.getElementById(n);
   const fits=['clearHunt','clearForge','pause','openForge'].every(key=>{
    const b=id(key),r=b.getBoundingClientRect();
    return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   });
   const node=id('chapterClear');
   const visible=key=>!!id(key).offsetHeight;
   const separate=node.getBoundingClientRect().bottom<=id('fieldGuide').getBoundingClientRect().top;
   return {fits:fits&&separate,stage:boxerQA.save().stage,skill:visible('clearSkillRow'),metal:visible('clearMetalRow'),
    gold:visible('clearGoldRow')?id('clearGold').textContent:null,daily:visible('clearDailyRow'),
    wrap:node.scrollWidth<=node.clientWidth,amount:boxerQA.rpg().forgeStones,rubies:boxerQA.rpg().rubies,
    items:boxerQA.save().owned.length,title:id('clearTitle').textContent,complete:boxerQA.save().campaignComplete};
  })()`);
  await snap('clear-'+stage);
  const end=stage===100,chapterBoss=stage%5===0,amount=stage===1||chapterBoss?20:5;
  const location=await evaluate('document.getElementById("routeHint").textContent');
  assert.deepEqual(card,{fits:true,stage:end?100:stage+1,skill:!end&&(stage%10===0||stage%25===0),
   metal:chapterBoss&&!end,gold:end?null:stage===1?'+25%':'+16%',daily:stage<5,wrap:true,amount,
   rubies:chapterBoss?315:300,items:0,title:end?'챔피언의 길 완주':label(stage+1)+' · '+location,complete:end});
  await evaluate('document.getElementById("clearForge").click()');
  assert.equal(await evaluate('document.getElementById("forge").open'),true);
  await evaluate('document.getElementById("forgeRaid").click()');
  assert.match(await evaluate('document.getElementById("raidEntry").closest("article").querySelector(".items").innerText'),/제련석\s*5\b/);
  await evaluate('document.getElementById("contentDismiss").click();document.querySelector(".combatWallet").click();document.querySelector("#panelActions button").click()');
  assert.match(await evaluate('document.getElementById("panelText").innerText'),/다음 일일 정산/);
  await snap('rewards-'+stage);
 }
 assert.deepEqual(errors,[]);
},90000);
console.log('District sprites, stage and chapter transitions, 20-5 completion, rewards and daily preview passed');
