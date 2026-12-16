import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {withBrowser,waitFor,startNewGame} from './browser-test.mjs';

// Production build, empty Chrome profile, normal game clock and unmodified random rolls.
// Only touch input drives the character. DOM and saved progress are read for assertions.
const url=new URL('../../outputs/boxer-rush.html',import.meta.url).href;
const continueToMarket=process.env.BLU_CONTINUE_TO_MARKET==='1';
const stageName=stage=>Math.ceil(stage/5)+'-'+((stage-1)%5+1);
await withBrowser(async({page,evaluate,errors})=>{
 const size={width:390,height:844,deviceScaleFactor:1,mobile:true};
 await page('Emulation.setDeviceMetricsOverride',size);
 await startNewGame(page,evaluate,url);
 await waitFor(evaluate,'document.querySelector("#questOpen") && !document.querySelector("#bootSplash")');
 const start=performance.now();
 const save=()=>evaluate('JSON.parse(localStorage.getItem("boxer-chapters-v2"))');
 const read=selector=>evaluate('document.querySelector('+JSON.stringify(selector)+')?.innerText');
 const log=async label=>{
  const {stage,wave,level,health,gold,rpg,quests}=await save();
  console.log(((performance.now()-start)/1000).toFixed(1)+'s',label,
   `· ${stageName(stage)} ${wave===21?'보스':wave+'웨이브'} · 공격 ${level} · 체력 ${health} · 골드 ${Math.floor(gold)} · 제련석 ${rpg.forgeStones} · 제작 ${rpg.forgeCrafts} · 수령 ${quests.guide.claimed.length}`);
 };
 async function snap(name){
  if(!process.env.BLU_CAPTURE_DIR)return;
  const {data}=await page('Page.captureScreenshot',{format:'png'});
  await writeFile(join(process.env.BLU_CAPTURE_DIR,name+'.png'),Buffer.from(data,'base64'));
 }
 async function touch(point){
  await page('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
  await page('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await delay(340);
 }
 async function tap(selector,budget=10000){
  const until=performance.now()+budget;
  while(performance.now()<until){
   const point=await evaluate(`(()=>{
    const el=document.querySelector(${JSON.stringify(selector)});
    if(!el?.offsetHeight||el.disabled||el.closest('[inert]'))return null;
    const box=el.getBoundingClientRect(),x=box.x+box.width/2,y=box.y+box.height/2;
    return el.contains(document.elementFromPoint(x,y))?{x,y}:'scroll';
   })()`);
   if(point==='scroll'){
    const {root}=await page('DOM.getDocument');
    const {nodeId}=await page('DOM.querySelector',{nodeId:root.nodeId,selector});
    if(nodeId)await page('DOM.scrollIntoViewIfNeeded',{nodeId});
   }else if(point)return touch(point);
   await delay(200);
  }
  throw Error('No available touch target '+selector);
 }
 async function guide(goal,claim=false){
  await tap('#questOpen');
  await tap('#questGuide');
  if(claim)await tap('#questClaimAll');
  if(!goal)return;
  assert.equal(await evaluate('document.querySelector("#questGo")?.dataset.quest'),goal);
  await tap('#questGo');
 }
 async function clearStage(stage){
  // Check the quest tracker between groups. At the second boss, use the suggested armor breaker.
  let nextCheck=performance.now()+30000,prepared=false;
  for(;;){
   const s=await save();
   if(s.stage>stage){
    assert.equal(s.lastBossReport?.result,'격파');
    assert.equal(s.rpg.clearedStage,stage);
    assert.equal(s.rpg.dungeonForgeClaims,stage===5?0:1);
    await log(stageName(stage)+' 격파 · '+s.lastBossReport.seconds+'초');
    assert.equal(await read('#clearTitle'),stageName(stage+1)+' · '+(stage===5?'시장 거리':'복싱 체육관 거리'));
    assert.equal(await read('#clearGold'),stage===1?'+25%':'+16%');
    assert.equal(await evaluate('!!document.querySelector("#clearMetalRow").offsetHeight'),stage===5);
    assert.equal(await evaluate('!!document.querySelector("#clearDailyRow").offsetHeight'),stage<5);
    if(stage===5){
     assert.equal(await read('#clearMetal'),'150 → 180');
     assert.match(await read('#clearLoot'),/제련석 \+20\s+루비 \+15/);
    }else assert.equal(await read('#clearDaily'),['5 → 6','6 → 7','7 → 8','8 → 10'][stage-1]);
    assert.equal(await evaluate('!!document.querySelector("#clearSkillRow").offsetHeight'),false);
    await snap('stage-'+stageName(stage));
    await tap('#clearHunt');
    return;
   }
   assert.ok(!s.bossWall,'Boss failed '+JSON.stringify(s.lastBossReport));
   if(stage===2&&s.wave===21&&!prepared){
    await guide('boss2');
    assert.match(await read('#bookBossApply'),/갑옷 파괴/);
    await tap('#bookBossApply');
    await tap('#bookClose');
    prepared=true;
   }else if(stage>2&&s.wave>=18&&!prepared){
    await tap('.fieldNav [data-action=skill]');
    await tap('#bookBoss');
    await tap('#bookClose');
    prepared=true;
    await log('보스 조합 적용');
   }else if(s.wave<=19&&performance.now()>nextCheck){
    await tap('#questOpen');
    await tap('#questClose');
    await log('사냥 경과');
    nextCheck=performance.now()+30000;
   }
   await delay(500);
  }
 }
 try{
  assert.equal((await save()).owned.length,0);
  const path=[];
  let deadline=performance.now()+20000;
  while(await evaluate('!!document.querySelector("#tutorialFocus")')){
   assert.ok(performance.now()<deadline&&path.length<38,'Tutorial stopped after '+path.join(' → '));
   const tip=await evaluate(`(()=>{
    const hand=document.querySelector('#tutorialHand'),target=document.querySelector('.tutorialTarget');
    if(!target||!hand||document.querySelector('#tutorialFocus').hidden)return null;
    const {x,y}=hand.getBoundingClientRect(),button=target.closest('button');
    return button&&!button.disabled&&button.contains(document.elementFromPoint(x,y))
     ?{x,y,id:target.id||button.id||button.innerText.split('\\n')[0]}:null;
   })()`);
   if(!tip){await delay(150);continue}
   const {x,y,id}=tip;
   path.push(id);
   if(id==='resultNext'){
    const s=await save();
    assert.equal(s.rpg.forgeStones,10);
    assert.equal(s.owned.length,0);
    await snap('first-dungeon');
   }
   if(id==='forgeFinish')await snap('first-forge');
   await touch({x,y});
   await log(id);
   deadline=performance.now()+20000;
  }
  const intro=await save();
  assert.deepEqual(intro.quests.guide.claimed,['attack','link','dungeon','forge','gear']);
  assert.equal(intro.rpg.forgeCrafts,1);
  assert.equal(intro.rpg.forgeStones,5);
  assert.equal(intro.owned.length,1);
  assert.ok(intro.worn.includes(intro.owned[0]));
  await tap('#slotEnhance button');
  await tap('#closeBag');
  await guide('power',true);
  await tap('#trainToGoal',90000);
  assert.equal((await save()).level,25);
  await log('공격 Lv.25');
  await tap('#trainAmounts button[value="10"]');
  for(let i=0;i<2;i++)await tap('[data-stat=health] button',45000);
  await tap('#trainAmounts button[value="1"]');
  for(let i=0;i<5;i++)await tap('[data-stat=health] button',45000);
  await tap('#trainExit');
  assert.equal((await save()).health,25);
  await log('체력 Lv.25');
  await clearStage(1);
  assert.equal((await save()).owned.length,1);
  await guide('job',true);
  await tap('.advance');
  await tap('#trainExit');
  await guide('rare');
  for(let count=2;count<=4;count++){
   await tap('#forgeOne');
   await tap('#forgeFinish');
   await waitFor(evaluate,'document.getElementById("forgeFx").hidden');
   const {rpg}=await save();
   assert.equal(rpg.forgeCrafts,count);
   assert.equal(rpg.forgeRareRewardClaimed,count===4);
   assert.equal(rpg.forgeStones,30-count*5);
   await log('제작 '+count+'회');
  }
  assert.match(await read('#forgeRareStatus'),/2%/);
  const bonus='#forgeResultList [data-bonus=true]';
  assert.match(await read(bonus),/첫 레어 보상/);
  await snap('first-rare');
  await tap(bonus+' button');
  await tap('#closeForge');
  await guide('upgrade');
  await tap('#bookUpgrade');
  await tap('#bookClose');
  await guide(null,true);
  await tap('#questClose');
  await log('가이드 11개 수령');
  await tap('.fieldNav [data-action=train]');
  await tap('#trainAmounts button[value="10"]');
  await tap('[data-stat=level] button',30000);
  await tap('#trainExit');
  await clearStage(2);
  await guide(null,true);
  const final=await save();
  assert.equal(final.stage,3);
  assert.equal(final.quests.guide.claimed.length,12);
  assert.equal(final.rpg.forgeCrafts,4);
  assert.equal(final.rpg.forgeStones,15);
  await log('가이드 12개 수령 완료');
  await snap('claimed');
  if(continueToMarket){
   await tap('#questClose');
   await tap('.fieldNav [data-action=train]');
   await tap('#trainAutoUpgrade');
   await tap('#trainExit');
   assert.equal((await save()).rpg.autoUpgrade,true);
   for(const stage of [3,4,5]){
    await tap('.fieldNav [data-action=skill]');
    await tap('#bookHunt');
    await tap('#bookClose');
    await clearStage(stage);
   }
   await waitFor(evaluate,'document.querySelector("#stage").textContent==="2-1"');
   assert.equal(await read('#routeHint'),'시장 거리');
   const market=await save();
   assert.equal(market.rpg.forgeStones,45);
   // Optional invaders can also pay rubies while fighting in the street.
   assert.ok(market.rpg.rubies>=final.rpg.rubies+15);
   await snap('market');
  }
  assert.deepEqual(errors,[]);
 }catch(error){
  await snap('failure');
  await log('중단');
  console.error(await read('dialog[open]')||await read('#fieldGuide'),errors);
  throw error;
 }
},continueToMarket?1200000:540000);
