import assert from 'node:assert/strict';
import {withBrowser,waitFor,startNewGame} from './browser-test.mjs';

const url=new URL('../../outputs/boxer-rush-dev.html?qa',import.meta.url).href;
await withBrowser(async({page,evaluate,errors})=>{
 const size=(width,height)=>page('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
 await size(320,568);
 await startNewGame(page,evaluate,url);
 const ready='!!window.boxerQA && !document.getElementById("bootSplash")';
 await waitFor(evaluate,ready);
 await waitFor(evaluate,'!!document.getElementById("tutorialSkip").offsetHeight');
 await evaluate(`
  const qa=boxerQA,s=qa.save(),q=id=>document.getElementById(id),click=id=>q(id).click();
  qa.simulate(0);
  click('tutorialSkip');
  click('questOpen');
  const tab=name=>document.querySelector('[data-quest-tab="'+name+'"]').click();
  const current=()=>q('questGo')?.dataset.quest;
  const list=()=>q('questList').innerText;
 `);
 assert.equal(await evaluate('current()'),'attack');
 await evaluate('click("questGo")');
 assert.ok(await evaluate('q("trainingWindow").open'));
 // A shortcut only opens the destination. Credit the real dungeon and forging actions
 // before the starter guide, then check they remain pending without a second run.
 await evaluate('click("trainExit");click("questOpen");tab("daily");document.querySelector("[data-quest=dungeon]").click()');
 assert.equal(await evaluate('document.activeElement.id'),'materialDungeonEntry');
 assert.equal(await evaluate('!!s.rpg.activeEncounter'),false);
 await evaluate('click("materialDungeonEntry");qa.simulate(0);qa.finish(true)');
 await waitFor(evaluate,'q("resultWindow").open');
 await evaluate('click("resultNext");click("forgeOne");click("forgeFxSkip")');
 assert.equal(await evaluate('s.quests.weekly.progress.forge'),0);
 await evaluate('click("forgeFinish");click("forgeFxSkip");click("closeForge");click("questOpen");tab("guide")');
 assert.equal(await evaluate('current()'),'attack');
 assert.match(await evaluate('list()'),/미리 달성/);
 assert.ok(await evaluate('q("questClaimAll").hidden'));
 await evaluate('tab("daily")');
 const rubies=await evaluate('s.rpg.rubies');
 await evaluate('click("questClaimAll");click("questClaimAll")');
 assert.equal(await evaluate('s.rpg.rubies'),rubies+10);
 assert.match(await evaluate('q("questPayout").innerText'),/루비 \+10/);
 await evaluate('tab("weekly")');
 assert.match(await evaluate('list()'),/1 \/ 10/);
 for(const [width,height] of [[320,568],[390,844],[650,920]]){
  await size(width,height);
  for(const kind of ['guide','daily','weekly','repeat']){
   const clipped=await evaluate(`(()=>{
    tab('${kind}');
    const menu=q('questWindow');
    const box=menu.getBoundingClientRect();
    return [...menu.querySelectorAll('button,.questCopy,.questRow,#questList,#questSummary,#questPayout')].filter(n=>
     n.clientWidth&&n.scrollWidth>n.clientWidth+1).map(n=>n.className||n.id)
     .concat(box.top<0||box.bottom>innerHeight+1?['menu']:[]);
   })()`);
   assert.deepEqual(clipped,[],kind+' at '+width);
  }
 }
 await evaluate('tab("guide");click("questClose");s.gold=200;click("guideAction");for(let i=0;i<5;i++)document.querySelector("[data-stat=level] button").click();click("trainingNext");click("bookAction");click("bookClose");click("questOpen");tab("guide")');
 assert.ok(await evaluate('s.quests.guide.progress.link===1'));
 if(await evaluate('current()==="gear"')){
  await evaluate('click("questGo");click("bagEquip");click("closeBag");click("questOpen");tab("guide")');
 }
 assert.equal(await evaluate('current()'),'slot');
 assert.equal(await evaluate('document.querySelectorAll(".questReady").length'),5);
 await evaluate('click("questClaimAll");click("questGo")');
 assert.ok(await evaluate('q("bagWindow").open'));
 await evaluate('document.querySelector("#slotEnhance button").click();click("closeBag");click("questOpen");tab("guide")');
 assert.equal(await evaluate('current()'),'power');
 await evaluate('click("questClaimAll")');
 assert.equal(await evaluate('s.quests.guide.claimed.length'),6);
 await page('Page.reload');await waitFor(evaluate,ready);
 assert.equal(await evaluate('boxerQA.save().quests.guide.claimed.length'),6);
 assert.equal(await evaluate('boxerQA.save().quests.daily.claimed.length'),2);
 assert.deepEqual(errors,[]);
});
console.log('Quest tabs, shortcuts, early completion, batch claims and save restoration passed');

// Only speed up the battle clock. Earn the items, training gold and stones in play.
await withBrowser(async({page,evaluate,errors})=>{
 await startNewGame(page,evaluate,url);
 await waitFor(evaluate,'!!window.boxerQA && !document.getElementById("bootSplash")');
 const campaign=await evaluate(`(()=>{
  let seed=6513;
  Math.random=()=>((seed=48271*seed%2147483647)-1)/2147483646;
  const qa=boxerQA,s=qa.save(),id=name=>document.getElementById(name);
  const click=name=>id(name).click(),press=selector=>document.querySelector(selector).click();
  const guide=()=>{click('questOpen');click('questGuide')};
  const visit=goal=>{
   guide();
   if(id('questGo')?.dataset.quest!==goal)throw Error('Expected '+goal+' at '+id('questList').innerText);
   click('questGo');
  };
  const claim=()=>{guide();click('questClaimAll');click('questClose')};
  const forge=()=>{click('forgeOne');click('forgeFxSkip');click('forgeFinish');click('forgeFxSkip')};
  const train=n=>{for(let i=0;i<n;i++)press('[data-stat=level] button')};
  const finishStage=stage=>{
   for(let i=0;i<250&&s.stage===stage&&!s.bossWall;i++)qa.simulate(1);
   if(s.stage!==stage+1)throw Error('Stopped at stage '+stage+', wave '+s.wave+' '+JSON.stringify(s.lastBossReport));
  };
  qa.simulate(8);
  click('guideAction');train(5);click('trainingNext');
  press('#bookSlots .practiceChoice');
  click('bookAction');click('bookPracticeDone');
  if(s.owned.length)throw Error('Unexpected gear before crafting');
  visit('dungeon');click('materialDungeonEntry');
  for(let i=0;i<120&&s.rpg.activeEncounter;i++)qa.simulate(.5);
  if(s.owned.length||s.rpg.forgeStones!==10)throw Error('Unexpected material dungeon rewards');
  click('resultNext');forge();press('#forgeResultList button');click('closeForge');claim();
  visit('slot');press('#slotEnhance button');click('closeBag');claim();
  qa.simulate(35);
  visit('power');train(19);
  for(let i=0;i<25;i++)press('[data-stat=health] button');
  if(s.level!==25||s.health!==25)throw Error('Not enough training gold '+JSON.stringify([s.level,s.health,s.gold]));
  click('trainExit');finishStage(1);
  if(s.owned.length!==1||s.rpg.forgeStones!==25)throw Error('Unexpected 1-1 rewards');
  visit('job');press('.advance');click('trainExit');
  visit('rare');for(let i=0;i<3;i++)forge();
  press('#forgeResultList [data-bonus=true] button');click('closeForge');
  visit('upgrade');click('bookUpgrade');click('bookClose');claim();
  for(let i=0;i<250&&s.wave<21;i++)qa.simulate(1);
  visit('boss2');click('bookBossApply');click('bookClose');
  finishStage(2);claim();
  const guideCount=s.quests.guide.claimed.length;
  const {kill,boss}=s.quests.repeat.progress,ore=s.material;
  click('questOpen');document.querySelector('[data-quest-tab=repeat]').click();
  click('questClaimAll');click('questClaimAll');
  return {guideCount,stage:s.stage,crafts:s.rpg.forgeCrafts,stones:s.rpg.forgeStones,claims:s.rpg.dungeonForgeClaims,
   boss,kill,extra:s.material-ore,left:s.quests.repeat.progress.kill};
 })()`);
 assert.equal(campaign.guideCount,12);
 assert.equal(campaign.stage,3);
 assert.equal(campaign.crafts,4);
 assert.equal(campaign.stones,15);
 assert.equal(campaign.claims,1);
 assert.equal(campaign.boss,2);
 assert.ok(campaign.kill>3000);
 assert.equal(campaign.extra,Math.floor(campaign.kill/500)*2);
 assert.equal(campaign.left,campaign.kill%500);
 assert.deepEqual(errors,[]);
});
console.log('All 12 guide rewards, victories in 1-1 and 1-2 and repeat overflow passed');
