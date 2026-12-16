import assert from 'node:assert/strict';
import {withBrowser,waitFor,startNewGame} from './browser-test.mjs';

// Paused UI fixtures. These exercise menu states, not the campaign playtime.
await withBrowser(async ({page,evaluate,errors})=>{
 const url=new URL('../../outputs/boxer-rush-dev.html?qa',import.meta.url).href;
 const resize=(width,height)=>page('Emulation.setDeviceMetricsOverride',{width,height,mobile:true,deviceScaleFactor:1});
 await resize(320,568);
 await startNewGame(page,evaluate,url);
 await waitFor(evaluate,'!!window.boxerQA&&!document.getElementById("bootSplash")');
 await waitFor(evaluate,'!!document.getElementById("tutorialSkip").offsetHeight');
 await evaluate(`
  const qa=boxerQA,s=qa.save(),id=name=>document.getElementById(name),click=name=>id(name).click();
  const visit=()=>{click('questOpen');click('questGuide');click('questGo')};
  const fits=name=>{
   const el=id(name),r=el.getBoundingClientRect();
   return r.width>0&&r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&el.scrollWidth<=el.clientWidth+1;
  };
  click('pause');click('tutorialSkip');
  Object.assign(s,{level:6,gold:771,wave:19});
  Object.assign(s.quests.guide.progress,{link:1,gear:1,dungeon:1,forge:1,slot:1});
  visit();
 `);
 assert.ok(await evaluate('id("trainToGoal").disabled&&fits("trainToGoal")'));
 assert.match(await evaluate('id("trainingChange").textContent'),/1 골드 부족/);
 await evaluate('s.gold++;document.querySelector("#trainAmounts button:nth-child(2)").click()');
 assert.match(await evaluate('id("trainToGoal").textContent'),/Lv.25.*19.*772/);
 await evaluate('click("trainToGoal");click("trainToGoal")');
 assert.ok(await evaluate('s.gold===0&&s.level===25&&fits("trainingNext")'));
 await evaluate('click("trainingNext")');
 assert.ok(await evaluate('fits("bookBossApply")&&id("bookBossRetry").hidden'));
 await evaluate(`
  click('bookClose');
  Object.assign(s,{stage:2,wave:10,job:1});
  s.rpg.forgeCrafts=4;
  qa.setDeck([qa.idOf('jab')]);
  s.rpg.shards.fill(0);
  s.rpg.shards[qa.idOf('blastWave')]=6;
  visit();
 `);
 assert.match(await evaluate('id("bookName").textContent'),/폭렬 파동/);
 await evaluate('click("bookUpgrade");click("bookClose");visit()');
 assert.ok(await evaluate('id("bookBossApply").textContent.includes("사냥 조합")&&fits("bookBossApply")'));
 await evaluate('click("bookBossApply");click("bookClose");s.wave=18;visit()');
 assert.ok(await evaluate('id("bookBossApply").textContent.includes("갑옷 파괴")&&fits("bookBossApply")'));
 await resize(390,844);
 await evaluate('click("bookBossApply")');
 assert.ok(await evaluate(`['bodyBlow','uppercut'].every(k=>qa.equipped().includes(qa.idOf(k)))&&id("bookBossRetry").hidden`));
 assert.deepEqual(errors,[]);
});
console.log('Guide quotes, shortfall, unequipped upgrade and pre-boss coaching passed');
