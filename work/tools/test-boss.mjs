import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {withBrowser, waitFor, startNewGame} from './browser-test.mjs';

await withBrowser(async ({page, evaluate, errors}) => {
  await startNewGame(page, evaluate, new URL('../../outputs/boxer-rush-dev.html?qa', import.meta.url).href);
  await waitFor(evaluate, '!!window.boxerQA && !document.getElementById("bootSplash")');

  assert.equal(await evaluate('boxerQA.equipped()[1]'), null, 'fresh hunting deck leaves a connected practice slot');
  await evaluate(`(() => {
    const qa = boxerQA;
    qa.simulate(0);
    qa.save().wave = 3;
    document.querySelector('nav [data-action=skill]').click();
    qa.simulate(1);
  })()`);
  assert.equal(await evaluate('boxerQA.rpg().tips.includes("skills")'), false, 'opening the menu does not complete practice');
  assert.match(await evaluate('document.getElementById("bookName").textContent'), /광역 숙련/);
  await evaluate(`(() => {
    document.getElementById('bookAction').click();
    document.getElementById('bookClose').click();
    boxerQA.simulate(8);
  })()`);
  assert.equal(await evaluate('boxerQA.rpg().tips.includes("skills")'), true, 'a player-created link completes after a hit');

  const completedAfterClosingTip = await evaluate(`(() => {
    const qa = boxerQA, s = qa.save();
    s.rpg.firstLink = false;
    delete s.practiceLink;
    const deck = [...qa.equipped()];
    deck[deck.indexOf(qa.idOf('sweepMastery'))] = null;
    qa.setDeck(deck);
    document.querySelector('nav [data-action=skill]').click();
    document.getElementById('bookTabs').children[1].click();
    [...document.getElementById('bookGrid').children].find(card => card.querySelector('span').textContent === '광역 숙련').click();
    document.getElementById('bookAction').click();
    document.getElementById('bookClose').click();
    qa.simulate(10);
    return s.rpg.firstLink;
  })()`);
  assert.equal(completedAfterClosingTip, true, 'a first link still reports after its hint was dismissed');

  const diagnostic = await evaluate(`(() => {
    const qa = boxerQA, s = qa.save();
    s.wave = 20;
    s.bossWall = true;
    // Fix the knockout case to the unarmed baseline.
    s.worn.fill(null);
    qa.setDeck([qa.idOf('jab')]);
    qa.challenge();
    qa.simulate(31);
    return {
      opened: document.getElementById('resultWindow').open,
      report: document.getElementById('resultText').textContent,
      wall: s.bossWall
    };
  })()`);
  assert.ok(diagnostic.wall, 'low-stat 1-1 attempt must reach the retry path');
  assert.ok(diagnostic.opened, 'a foreground boss failure opens its result');
  assert.match(diagnostic.report, /1-1 · 골든 챔피언/);
  assert.match(diagnostic.report, /다운/);
  assert.match(diagnostic.report, /돌진 대응 필요/);
  const preview = await evaluate(`(() => {
    const before = boxerQA.save().skillSets.map(deck => [...deck]);
    document.getElementById('resultNext').click();
    return {visible: document.getElementById('skillBook').open,
      skill: document.getElementById('bookName').textContent.split(' Lv.')[0],
      kept: JSON.stringify(before) === JSON.stringify(boxerQA.save().skillSets),
      retry: !document.getElementById('bookBossRetry').hidden};
  })()`);
  assert.deepEqual(preview, {visible: true, skill: '하이 가드', kept: true, retry: true}, 'advice preserves presets and opens the relevant skill');
  const firstRetry = await evaluate(`(() => {
    const qa=boxerQA;
    const apply=document.getElementById('bookBossApply');
    apply.click();
    const applied=apply.disabled&&qa.equipped().includes(qa.idOf('highGuard'));
    document.getElementById('bookBossRetry').click();
    qa.simulate(.35);
    return {applied, stage:qa.save().stage, wave:qa.save().wave, boss:qa.mobs().find(m=>m.type==='boss')?.ai};
  })()`);
  assert.deepEqual(firstRetry, {applied:true, stage:1, wave:21, boss:'champion'});

  const armorRetry = await evaluate(`(() => {
    const qa=boxerQA, s=qa.save(), id=name=>document.getElementById(name);
    Object.assign(s,{stage:2,wave:20,level:0,health:90,defense:90,evade:0,bossWall:true,lastBossReport:null});
    qa.setDeck([qa.idOf('shockHook')]);
    qa.challenge();
    qa.simulate(31);
    const armorReport=id('resultText').textContent;
    id('resultClose').click();
    id('bossDebrief').click();
    const reopened=id('resultWindow').open;
    id('resultNext').click();
    const skill=id('bookName').textContent.split(' Lv.')[0];
    id('bookBossApply').click();
    const applied=['bodyBlow','uppercut'].every(key=>qa.equipped().includes(qa.idOf(key)));
    id('bookBossRetry').click();
    qa.simulate(.35);
    return {armorReport, reopened, skill, applied, stage:s.stage, wave:s.wave, boss:qa.mobs().find(m=>m.type==='boss')?.ai};
  })()`);
  assert.match(armorRetry.armorReport,/1-2 · 스크랩 콜로서스/);
  assert.match(armorRetry.armorReport,/갑옷 파괴 기회를 놓침/);
  assert.ok(armorRetry.reopened && armorRetry.applied);
  assert.equal(armorRetry.skill,'바디 블로');
  assert.deepEqual([armorRetry.stage,armorRetry.wave,armorRetry.boss],[2,21,'colossus']);

  const [unprotected, guarded, evaded, sweep, breaker] = await evaluate(`(() => {
    const qa = boxerQA, s = qa.save();
    const matchups = [
      [1, ['jab']], [1, ['jab','highGuard']], [1, ['jab','slipStraight']],
      [2, ['shockHook']], [2, ['bodyBlow','uppercut']]
    ];
    return matchups.map(([stage, deck]) => {
      let seed = 145;
      Math.random = () => ((seed = 48271 * seed % 2147483647) - 1) / 2147483646;
      Object.assign(s, {stage, wave:20, level:14, health:10, defense:5, evade:0,
        critRate:0, owned:[], worn:Array(7).fill(null), bossWall:true, lastBossReport:null});
      qa.setDeck(deck.map(qa.idOf));
      qa.challenge();
      qa.simulate(31);
      document.getElementById('resultWindow').close();
      return s.lastBossReport;
    });
  })()`);
  assert.ok(guarded.guarded > 0 && guarded.hit < unprotected.hit, 'guard mitigates the 1-1 charge');
  assert.ok(evaded.dodged > 0 && evaded.hit < unprotected.hit, 'slip offers a second effective charge response');
  assert.ok(breaker.armorBreaks > sweep.armorBreaks && breaker.finishers > 0 && breaker.remaining < sweep.remaining,
    'an opening-and-finisher deck beats sweeping against the 1-2 armor');

  // Leave the last street wave intact so the normal transition (not a retry) opens the ring.
  await page('Page.enable');
  for (const [stage,name,line] of [
    [1,'골든 챔피언',/링 위에선 너와 나, 단둘이다/],
    [2,'스크랩 콜로서스',/내 갑옷/],
    [3,'스텝 잭',/따라올/],
    [4,'해머 조',/한 방/],
    [5,'철벽 관장',/주먹/],
    [10,'시장 번개',/빠른 발/],
    [100,'무패의 챔피언',/내 벨트를/]
  ]) {
    const width=stage===1||stage===5?320:390;
    await page('Emulation.setDeviceMetricsOverride',{width,height:width===320?568:844,deviceScaleFactor:1,mobile:true});
    const save={stage,wave:20,level:stage===100?260:48,health:stage===100?240:60,gold:0,rpg:{sound:false}};
    const {identifier}=await page('Page.addScriptToEvaluateOnNewDocument',{
      source:"localStorage.setItem('boxer-chapters-v2',"+JSON.stringify(JSON.stringify(save))+")"
    });
    await page('Page.navigate',{url:new URL('../../outputs/boxer-rush-dev.html?qa&street='+stage,import.meta.url).href});
    await waitFor(evaluate,'location.search.endsWith("street='+stage+'") && !!window.boxerQA && !document.getElementById("bootSplash")');
    await page('Page.removeScriptToEvaluateOnNewDocument',{identifier});
    const ring=await evaluate(`(()=>{
      const qa=boxerQA,id=key=>document.getElementById(key);
      for(let i=0;i<1200&&qa.save().wave===20;i++)qa.simulate(.05);
      const hp=qa.states().hp;
      qa.simulate(${stage===1||stage%5===0?3:.9});
      return {speaker:id('bossSpeaker').innerText,line:id('bossLine').innerText,visible:!!id('bossEntrance').offsetHeight,
        held:qa.save().wave===21 && !qa.mobs().length && qa.states().hp===hp};
    })()`);
    assert.ok(ring.visible && ring.held,'read the boss line before the fight begins');
    assert.equal(ring.speaker,name);
    assert.match(ring.line,line);
    await waitFor(evaluate,'document.getElementById("wave").textContent==="30초"');
    if(process.env.BLU_CAPTURE_DIR){
      const {data}=await page('Page.captureScreenshot',{format:'png'});
      await writeFile(process.env.BLU_CAPTURE_DIR+'/ring-'+stage+'.png',Buffer.from(data,'base64'));
    }
    assert.equal(await evaluate(`(()=>{
      const card=document.getElementById('bossEntrance'),rect=card.getBoundingClientRect();
      return card.scrollWidth<=card.clientWidth && card.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2));
    })()`),true);
    if(stage===1||stage===4)await evaluate('document.getElementById("bossEntrance").click()');
    else if(stage===3)await evaluate('document.querySelector("nav [data-action=skill]").click(); boxerQA.simulate(.05)');
    else await evaluate('boxerQA.simulate(.55)');
    assert.equal(await evaluate('document.getElementById("bossEntrance").hidden'),true);
    assert.equal(await evaluate('boxerQA.simulate(.35); boxerQA.mobs().some(m=>m.type==="boss")'),true);
    if(stage%5===0){
      assert.equal(await evaluate('boxerQA.mobs().find(m=>m.type==="boss").districtSprite'),'bossDistrict'+stage/5);
      if(process.env.BLU_CAPTURE_DIR){
        const {data}=await page('Page.captureScreenshot',{format:'png'});
        await writeFile(process.env.BLU_CAPTURE_DIR+'/fight-'+stage+'.png',Buffer.from(data,'base64'));
      }
    }
  }
  assert.deepEqual(errors, [], 'the normal game script never threw');
},60000);
console.log('Boss and first-link browser checks passed');
