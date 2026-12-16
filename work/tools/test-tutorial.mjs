import assert from 'node:assert/strict';
import {withBrowser,waitFor,startNewGame} from './browser-test.mjs';

const url=new URL('../../outputs/boxer-rush-dev.html?qa',import.meta.url).href;
const ready='!!window.boxerQA && !document.getElementById("bootSplash")';

// Follow only the hand, with real touch events, combat, crafting and income.
await withBrowser(async ({page,evaluate,errors})=>{
 const size=(width,height)=>page('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
 await size(320,568);
 await startNewGame(page,evaluate,url);
 await waitFor(evaluate,ready);
 const reload=async()=>{await page('Page.reload');await waitFor(evaluate,ready)};
 async function tap(selector,reason){
  await waitFor(evaluate,`(()=>{
   const target=document.querySelector('${selector}.tutorialTarget');
   if(!target||document.getElementById('tutorialFocus').hidden)return false;
   const {x,y}=document.getElementById('tutorialHand').getBoundingClientRect();
   return target.contains(document.elementFromPoint(x,y));
  })()`);
  const hit=await evaluate(`(()=>{
   const {x,y}=document.getElementById('tutorialHand').getBoundingClientRect();
   const target=document.querySelector('.tutorialTarget'),button=target.closest('button');
   const focus=document.getElementById('tutorialFocus'),tip=document.getElementById('tutorialTip');
   const rect=target.getBoundingClientRect(),cutout=focus.getBoundingClientRect(),box=tip.getBoundingClientRect();
   const aligned=['top','bottom','left','right'].every(side=>Math.abs(cutout[side]-rect[side])<=3);
   const clear=box.bottom<rect.top||box.top>rect.bottom||box.right<rect.left||box.left>rect.right;
   const inView=box.width>0&&box.left>=0&&box.top>=0&&box.right<=innerWidth&&box.bottom<=innerHeight;
   const glove=focus.querySelector('svg').getBoundingClientRect();
   let visibleText=true;
   if(['forgeFinish','forgeOne'].includes(target.id)){
    const label=document.createRange();
    label.selectNodeContents(button.firstChild);
    const word=label.getBoundingClientRect();
    visibleText=word.right<glove.left||word.left>glove.right;
   }
   const separate=box.bottom<glove.top||box.top>glove.bottom||box.right<glove.left||box.left>glove.right;
   const covered=[box.left+4,box.left+box.width/2,box.right-4].some(px=>
    document.elementFromPoint(px,box.top+box.height/2)?.closest('button'));
   return {x,y,live:!button.disabled&&button.contains(document.elementFromPoint(x,y)),
    visibleText,aligned,shaded:getComputedStyle(focus).boxShadow!=='none',clear,inView,separate,covered,text:tip.innerText};
  })()`);
  assert.ok(hit.live,selector+' must receive the touch at the fingertip');
  assert.ok(hit.visibleText,selector+' label must be visible beside the glove');
  assert.ok(hit.aligned&&hit.shaded,selector+' must stay bright inside the shade');
  assert.ok(hit.clear&&hit.inView&&!hit.covered,selector+' message must fit without covering buttons '+JSON.stringify(hit));
  assert.ok(hit.separate,selector+' message overlaps the hand');
  assert.match(hit.text,reason);
  await page('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:hit.x,y:hit.y}]});
  await page('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 // Let the first street pack and its gold unlock the lesson before pausing.
 await waitFor(evaluate,'!!document.querySelector("#guideTarget.tutorialTarget") && !document.getElementById("tutorialFocus").hidden');
 await evaluate('document.getElementById("pause").click()');
 await tap('#pause',/자동 사냥.*골드/);
 await tap('#guideTarget',/공격력/);
 await evaluate('document.querySelector("#trainAmounts button:nth-child(2)").click()');
 await evaluate('document.querySelector("#trainNav button:nth-child(2)").click()');
 await tap('#trainNav button',/성장 탭/);
 await tap('#trainAmounts button',/한 번씩/);
 for(let i=1;i<6;i++){
  await tap('[data-stat=level] button',new RegExp((6-i)+'회 남음'));
  assert.equal(await evaluate('boxerQA.save().level'),i+1);
 }
 await tap('#trainingNext',/조합/);
 assert.equal(await evaluate('boxerQA.equipped()[1]'),null);
 async function checkLesson(phase){
  const result=await evaluate(`(()=>{
   const q=selector=>document.querySelector(selector);
   const top=q('#skillBook header').getBoundingClientRect().bottom;
   const bottom=q('#skillBook').getBoundingClientRect().bottom;
   const card=q('#bookSynergyCard');
   return {
    phase:q('#skillBook').dataset.lesson,
    heading:q('#bookSynergyTitle').innerText,
    targets:[...card.querySelectorAll('li')].map(el=>el.textContent),
    slots:[...q('#bookSlots').querySelectorAll('.synergyPartner')].map(el=>el.querySelector('small').innerText),
    effect:card.innerText,
    fits:[q('#bookSlots'),q('#bookPlacementHint'),card,...card.querySelectorAll('li'),q('.tutorialTarget')].every(el=>{
     const r=el.getBoundingClientRect();
     return r.height>0&&r.top>=top&&r.bottom<=bottom&&el.scrollWidth<=el.clientWidth+1;
    })
   }
  })()`);
  assert.equal(result.phase,phase);
  assert.equal(result.heading,phase==='equipped'?'시너지 적용 완료 2개':'시너지 적용 대상 2개');
  assert.deepEqual(result.targets,['3번폭렬 파동','5번쇼크 훅']);
  assert.deepEqual(result.slots,['폭렬 파동','쇼크 훅']);
  assert.match(result.effect,/휩쓸기 피해 \+35%/);
  assert.match(result.effect,/공명.*2배/);
  assert.ok(result.fits,phase+' should show both targets and the action together');
 }
 await checkLesson('place');
 await tap('#bookSlots .practiceChoice',/시너지 대상/);
 await checkLesson('preview');
 assert.ok(await evaluate('boxerQA.equipped()[1]===null&&!boxerQA.save().quests.guide.progress.link'));
 await evaluate('document.getElementById("bookClose").click()');
 await tap('#guideTarget',/조합/);
 await checkLesson('place');
 await evaluate('document.querySelector("#bookSlots button").click()');
 await tap('#bookSlots button',/시너지/);
 await checkLesson('preview');
 await tap('#bookAction',/휩쓸기 피해 \+35%/);
 assert.ok(await evaluate('boxerQA.equipped()[1]===boxerQA.idOf("sweepMastery")'));
 await checkLesson('equipped');
 await tap('#bookPracticeDone',/전투/);
 assert.deepEqual(await evaluate('boxerQA.save().owned'),[]);
 await tap('#guideTarget',/제련석/);
 await tap('#materialDungeonEntry',/제련석/);
 await tap('#resultNext',/제련석/);
 assert.equal(await evaluate('boxerQA.save().rpg.forgeStones'),10);
 assert.deepEqual(await evaluate('boxerQA.save().owned'),[]);
 await tap('#forgeOne',/제련석 5개/);
 assert.equal(await evaluate('boxerQA.save().rpg.forgeStones'),5);
 await reload();
 await tap('#guideTarget',/제작 중/);
 await tap('#forgeFinish',/완성/);
 const item=await evaluate('boxerQA.save().handTutorial.gear');
 assert.ok(Number.isInteger(item));
 assert.equal(await evaluate('boxerQA.save().worn.includes('+item+')'),false);
 const impact=await evaluate('document.querySelector("#forgeResultList .gearImpact").innerText');
 await tap('#forgeResultList button',impact.includes('피해 감소')?/받는 피해/:impact.includes('최대 체력')?/최대 체력/:/공격력/);
 assert.ok(await evaluate('boxerQA.save().worn.includes('+item+')'));
 assert.match(await evaluate('document.getElementById("forgeEquipFeedback").innerText'),/장착 완료/);
 await tap('#closeForge',/퀘스트/);
 await size(390,844);
 await tap('#questOpen',/보상/);
 assert.equal(await evaluate('document.querySelectorAll("#questList .questReady").length'),5);
 await tap('#questClaimAll',/보상/);
 assert.match(await evaluate('document.getElementById("questPayout").textContent'),/골드 \+150.*금속 조각 \+30/);
 assert.deepEqual(await evaluate('boxerQA.save().quests.guide.claimed'),['attack','link','dungeon','forge','gear']);
 await tap('#questGo',/바로가기.*강화/);
 assert.ok(await evaluate('document.querySelector("#slotEnhance button")===document.activeElement'));
 assert.equal(await evaluate('!!document.getElementById("tutorialFocus")'),false);
 await reload();
 assert.equal(await evaluate('!!boxerQA.save().handTutorial || !!document.querySelector(".tutorialTarget")'),false);
 assert.deepEqual(errors,[]);
});

// An edited deck can have just one valid target, with a different level and no resonance.
await withBrowser(async ({page,evaluate,errors})=>{
 await page('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await startNewGame(page,evaluate,url);
 await waitFor(evaluate,ready);
 await evaluate(`
  const qa=boxerQA, pick=key=>document.getElementById(key);
  qa.save().level=6;
  qa.rpg().skillLevels[qa.idOf('sweepMastery')]=2;
  qa.setDeck([qa.idOf('meteorRush'),null,qa.idOf('blastWave'),qa.idOf('shockHook'),null,null]);
 `);
 await waitFor(evaluate,'pick("guideTarget").innerText==="스킬 편성"');
 await evaluate('pick("guideAction").click()');
 await waitFor(evaluate,'!!document.querySelector("#bookSlots .practiceChoice.tutorialTarget")');
 assert.equal(await evaluate('pick("bookSynergyTitle").innerText'),'시너지 적용 대상 1개');
 const card=await evaluate('pick("bookSynergyCard").innerText');
 assert.match(card,/폭렬 파동/);
 assert.match(card,/피해 \+37\.8%/);
 assert.doesNotMatch(card,/쇼크 훅|메테오 러시|공명/);
 await evaluate('pick("tutorialSkip").click()');
 assert.ok(await evaluate('!pick("skillBook").dataset.lesson&&!pick("bookAction").disabled&&!!pick("bookUpgrade").offsetHeight'));
 assert.ok(await evaluate('qa.equipped()[1]===null&&!qa.save().quests.guide.progress.link'));
 assert.deepEqual(errors,[]);
});

// Reopening after a craft must route to the bag. Opting out leaves the choice to the player.
await withBrowser(async ({page,evaluate,errors})=>{
 await startNewGame(page,evaluate,url);
 await waitFor(evaluate,ready);
 await evaluate(`
  const s=boxerQA.save();
  s.level=6; s.rpg.firstLink=true;
  document.getElementById('questOpen').click();
  document.getElementById('questGo').click();
  document.getElementById('materialDungeonEntry').click();
  boxerQA.finish(true);
  ['resultNext','forgeOne','forgeFxSkip','forgeFinish','forgeFxSkip'].forEach(key=>document.getElementById(key).click());
 `);
 const item=await evaluate('boxerQA.save().handTutorial.gear');
 assert.ok(Number.isInteger(item));
 await page('Page.reload');await waitFor(evaluate,ready);
 await waitFor(evaluate,'document.getElementById("guideTarget").innerText==="가방"');
 await evaluate('document.getElementById("guideAction").click()');
 await waitFor(evaluate,'!!document.querySelector("#bagEquip.tutorialTarget")');
 await evaluate('document.getElementById("tutorialSkip").click()');
 assert.equal(await evaluate('!!document.querySelector(".tutorialTarget, #tutorialFocus")'),false);
 await page('Page.reload');
 await waitFor(evaluate,ready);
 assert.equal(await evaluate('!!boxerQA.save().handTutorial || !!document.querySelector(".tutorialTarget")'),false);
 assert.ok(await evaluate('boxerQA.save().owned.includes('+item+')&&!boxerQA.save().worn.includes('+item+')'));
 assert.equal(await evaluate('boxerQA.save().quests.guide.progress.gear'),0);
 assert.deepEqual(errors,[]);
});
console.log('Spotlight and tip placement, touch path, detours, reload, completion and skip passed');
