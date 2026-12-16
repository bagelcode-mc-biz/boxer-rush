import assert from 'node:assert/strict';
import {withBrowser, waitFor, startNewGame} from './browser-test.mjs';

await withBrowser(async ({page, evaluate, errors}) => {
  await page('Emulation.setDeviceMetricsOverride', {width: 320, height: 680, deviceScaleFactor: 1, mobile: true});
  await startNewGame(page, evaluate, new URL('../../outputs/boxer-rush-dev.html?qa', import.meta.url).href);
  await waitFor(evaluate, '!!window.boxerQA && !document.getElementById("bootSplash")');
  await evaluate('boxerQA.simulate(0)');

  const navigation = await evaluate(`Array.from(document.querySelectorAll('.fieldNav button'), button => ({
    action: button.dataset.action,
    height: button.getBoundingClientRect().height
  }))`);
  assert.deepEqual(navigation.map(({action}) => action), ['train', 'skill', 'bag', 'content', 'dungeon', 'shop']);
  assert.ok(navigation.every(({height}) => height >= 44), 'every primary destination should have a 44px touch target');

  const destinations = [
    ['train', 'trainingWindow', 'trainExit'], ['skill', 'skillBook', 'bookClose'],
    ['bag', 'bagWindow', 'closeBag'], ['shop', 'shopWindow', 'exitShop'],
    ['content', 'contentWindow', 'contentDismiss'], ['dungeon', 'contentWindow', 'contentDismiss'],
    ['forge', 'forge', 'closeForge'], ['menu', 'panel', 'closePanel']
  ];
  for (const [width, height] of [[320, 568], [390, 844], [650, 920]]) {
    await page('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor: 1, mobile: true});
    const mismatches = await evaluate(`(() => {
      const groups = ['.rail button', '.fieldNav button', '#skills button', '#trainAmounts button',
        '#trainNav button', '#bookSlots button', '#bookGrid button', '.bagTools button', '.bagFoot button',
        '#shopTabs button', '.forgeActions button', '.bookRecommendations button', '#bookTabs button'];
      const uneven = new Set();
      function check() {
        for (const group of groups) {
          const items = [...document.querySelectorAll(group)].filter(b => b.offsetWidth);
          if (items.some(b => b.offsetHeight < 44 || b.offsetHeight !== items[0].offsetHeight ||
            Math.abs(b.offsetWidth - items[0].offsetWidth) > 1 || b.scrollWidth > b.clientWidth + 1)) uneven.add(group);
        }
      }
      check();
      let frame;
      for (const [action, id, closeId] of ${JSON.stringify(destinations)}) {
        document.querySelector(action === 'forge' ? '#openForge' : '[data-action=' + action + ']').click();
        const dialog = document.getElementById(id), close = document.getElementById(closeId);
        if (!close) { uneven.add(closeId + ' missing'); dialog.close(); continue; }
        const box = dialog.getBoundingClientRect(), button = close.getBoundingClientRect();
        const title = dialog.querySelector('h2').getBoundingClientRect();
        const bounds = [box.x, box.y, box.width, box.height, button.x, button.y].join();
        frame ??= bounds;
        if (!dialog.open || frame !== bounds || box.top < 0 || box.bottom > innerHeight || box.left < 0 || box.right > innerWidth ||
          dialog.scrollWidth > dialog.clientWidth) uneven.add(action + ' window');
        if (button.width !== 44 || button.height !== 44 || button.top < 0 ||
          button.bottom > innerHeight || Math.abs(button.y - title.y) >= 16) uneven.add(closeId);
        for (const control of dialog.querySelectorAll('button:disabled')) {
          if (!control.offsetWidth) continue;
          const style = getComputedStyle(control);
          if (style.opacity !== '1' || style.filter !== 'none') uneven.add(action + ' faded disabled control');
        }
        check();
        if (id === 'contentWindow') {
          const buttons = [...dialog.querySelectorAll('button')].filter(b => b.innerText === '확인');
          if (buttons.length !== 1 || buttons[0].id !== 'contentClose') uneven.add(action + ' confirmation');
        }
        if (id === 'skillBook') {
          const slotHeight = document.querySelector('#skills button').offsetHeight;
          for (const preset of dialog.querySelectorAll('#bookTabs button:nth-child(n+3)')) {
            preset.click();
            const slots = document.querySelectorAll('#skills button, #bookSlots button');
            if ([...slots].some(b => b.offsetHeight !== slotHeight))
              uneven.add(preset.textContent + ' slot height');
          }
          dialog.querySelector('#bookTabs button:nth-child(3)').click();
        }
        close.click();
        if (dialog.open) uneven.add(action + ' failed to close');
      }
      return [...uneven];
    })()`);
    assert.deepEqual(mismatches, [], `uniform windows, close controls and button groups at ${width}px`);
  }

  await page('Emulation.setDeviceMetricsOverride', {width: 320, height: 568, deviceScaleFactor: 1, mobile: true});
  await waitFor(evaluate, 'document.getElementById("guideTarget").textContent==="훈련"');
  const opening = await evaluate(`(() => {
    const id = name => document.getElementById(name);
    const save = boxerQA.save();
    const before = save.gold;
    id('guideAction').click();
    const training = id('trainingWindow').open && id('trainRows').querySelector('[data-stat=level]');
    const spent = before !== save.gold;
    // Exercise the regular wave-3 guide after opting out of the ordered first-run lessons.
    id('tutorialSkip').click();
    id('trainExit').click();
    save.wave = 3;
    return {training:!!training, spent};
  })()`);
  assert.deepEqual(opening, {training:true, spent:false});
  await waitFor(evaluate, 'document.getElementById("guideTitle").textContent.includes("시너지")');
  const practice = await evaluate(`(() => {
    const id = name => document.getElementById(name);
    id('guideAction').click();
    const action = id('bookAction');
    const bounds = action.getBoundingClientRect(), book = id('skillBook').getBoundingClientRect();
    const result = {
      preview:id('bookChanges').textContent.includes('휩쓸기 피해 +35%') &&
        id('bookDps').textContent.startsWith('전투력 ') && id('bookChangeStats').textContent.startsWith('전투력 '),
      empty:boxerQA.equipped()[1]===null,
      visible:bounds.top>=book.top && bounds.bottom<=book.bottom,
      label:action.textContent
    };
    id('bookClose').click();
    boxerQA.save().wave = 1;
    return result;
  })()`);
  assert.deepEqual(practice, {preview:true, empty:true, visible:true, label:'2번 장착'});
  const skillNavigation = await evaluate(`(() => {
    document.querySelector('.fieldNav [data-action=skill]').click();
    const book = document.getElementById('skillBook');
    const list = document.getElementById('bookGrid');
    const card = list.lastElementChild;
    const selected = card.querySelector('span').textContent;
    card.scrollIntoView({block:'end'});
    card.click();
    const name = document.getElementById('bookName');
    const header = book.querySelector('header').getBoundingClientRect();
    return {
      oneScrollArea: list.scrollHeight <= list.clientHeight,
      selected: name.textContent.startsWith(selected),
      focused: document.activeElement === name,
      titleAboveDetail: header.bottom <= name.getBoundingClientRect().top
    };
  })()`);
  assert.deepEqual(skillNavigation, {oneScrollArea: true, selected: true, focused: true, titleAboveDetail: true});
  await evaluate('document.getElementById("bookClose").click()');

  const synergy = await evaluate(`(() => {
    const qa = boxerQA, id = qa.idOf, oldDeck = [...qa.equipped()];
    const maxStage = qa.rpg().maxStage;
    qa.setDeck(['meteorRush', null, 'blastWave', 'dashInstinct', 'shockHook', 'goldRush'].map(key => key && id(key)));
    document.querySelector('.fieldNav [data-action=skill]').click();
    const slots = () => document.querySelectorAll('#bookSlots button');
    slots()[0].click();
    const effect = document.getElementById('bookLinks');
    const affected = effect.querySelector('.bookSynergyEntry');
    const direct = {
      name:affected.querySelector('.bookSynergySkill').textContent,
      effect:affected.querySelector('.bookSynergyValue').textContent,
      value:affected.querySelector('.bookSynergyValue strong').textContent
    };
    slots()[5].click();
    const partners = [...document.querySelectorAll('#bookSlots .synergyPartner small')].map(node => node.textContent);
    const gold = effect.querySelector('.bookSynergyValue').textContent;
    const goldCondition = effect.querySelector('.bookSynergyResult .bookSynergyNote').textContent;
    const goldTargets = [...effect.querySelectorAll('.bookSynergyTargetList li')].map(item => item.textContent);
    const visible = !effect.closest('details') && effect.getBoundingClientRect().height > 0;
    const wraps = effect.scrollWidth <= effect.clientWidth;
    const noLines = !document.querySelector('#skills > svg, #bookSlots > svg');
    qa.setDeck([null,id('shockHook'),id('sweepMastery'),null,id('goldRush'),null]);
    slots()[1].click();
    const combined = [...effect.querySelectorAll('.bookSynergyEntry .bookSynergySkill')].map(node => node.textContent);
    const resonance = effect.querySelector('.bookSynergyValue').textContent;
    qa.rpg().maxStage = 3;
    qa.setDeck([id('shockHook'), id('oneTwoHook'), null, null, null, null]);
    slots()[1].click();
    const partial = effect.querySelector('.bookSynergyValue').textContent;
    const bridgeCondition = effect.querySelector(':scope > .bookSynergyNote').textContent;
    const partialTargets = [...effect.querySelectorAll('.bookSynergyTargetList li')].map(item => item.textContent);
    const partialLabel = document.querySelectorAll('#bookSlots button em')[1].textContent;
    qa.rpg().maxStage = maxStage;
    qa.setDeck(oldDeck);
    document.getElementById('bookClose').click();
    return {direct, partners, gold, goldCondition, goldTargets, visible, wraps, noLines, combined, resonance, partial, bridgeCondition, partialTargets, partialLabel};
  })()`);
  assert.deepEqual(synergy.direct, {name:'질주 본능', effect:'직접 타격 피해 +40%', value:'+40%'});
  assert.deepEqual(synergy.partners, ['폭렬 파동', '쇼크 훅']);
  assert.equal(synergy.gold, '골드 +50%');
  assert.match(synergy.goldCondition, /일반 몬스터를 처치하면 적용/);
  assert.deepEqual(synergy.goldTargets.sort(), ['쇼크 훅', '폭렬 파동']);
  assert.ok(synergy.visible && synergy.wraps && synergy.noLines);
  assert.deepEqual(synergy.combined.sort(), ['골드 러시', '광역 숙련']);
  assert.equal(synergy.resonance, '공명 ×2');
  assert.equal(synergy.partial, '피해 +15%');
  assert.match(synergy.bridgeCondition, /연타.*휩쓸기.*가교 효과가 발동/);
  assert.deepEqual(synergy.partialTargets, ['쇼크 훅']);
  assert.equal(synergy.partialLabel, '일부 적용');

  const originalDeck = await evaluate(`(() => {
    const qa = boxerQA, before = [...qa.equipped()];
    qa.setDeck(['meteorRush', null, 'shockHook', 'dashInstinct', 'goldRush', null].map(key => key && qa.idOf(key)));
    return before;
  })()`);
  await waitFor(evaluate,'document.querySelector("#skills button").getAttribute("aria-label").includes("메테오 러시")');
  const hudSlot = await evaluate(`(() => {
    const button = document.querySelector('#skills button');
    const bounds = button.getBoundingClientRect();
    return {x:bounds.x+bounds.width/2, y:bounds.y+bounds.height/2, height:bounds.height};
  })()`);
  assert.ok(hudSlot.height >= 44);
  await page('Emulation.setTouchEmulationEnabled', {enabled:true, maxTouchPoints:1});
  await page('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[{x:hudSlot.x, y:hudSlot.y}]});
  await page('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]});
  await waitFor(evaluate,'document.getElementById("skillBook").open');
  const replacement = await evaluate(`(() => {
    const q = selector => document.querySelector(selector);
    const qa = boxerQA, effect = q('#bookEffect');
    const shown = q('#bookName').textContent;
    const effectVisible = !effect.hidden && effect.getBoundingClientRect().height > 0;
    q('#bookTabs').children[1].click();
    [...q('#bookGrid').children].find(card => card.querySelector('span').textContent === '광역 숙련').click();
    const action = q('#bookAction'), button = action.textContent;
    const unchangedBeforeConfirm = qa.equipped()[0] === qa.idOf('meteorRush');
    const loss = q('#bookChanges .loss')?.textContent;
    const projected = q('#bookChangeStats').textContent;
    action.click();
    const equipped = qa.equipped()[0] === qa.idOf('sweepMastery') && qa.equipped()[1] === null;
    const confirmed = q('#bookChangeLabel').textContent.includes('교체 완료') && q('#bookChangeStats').textContent === projected;
    q('#bookClose').click();
    return {shown, effectVisible, button, unchangedBeforeConfirm, equipped, loss, confirmed};
  })()`);
  assert.match(replacement.shown, /메테오 러시/);
  assert.equal(replacement.button, '1번 교체');
  assert.match(replacement.loss, /해제.*질주 본능.*메테오 러시.*직접 타격 피해 \+40%/);
  assert.ok(replacement.confirmed);
  assert.ok(replacement.effectVisible && replacement.unchangedBeforeConfirm && replacement.equipped);

  await evaluate('document.querySelector("#skills button:nth-child(2)").focus()');
  await page('Input.dispatchKeyEvent', {type:'keyDown', key:'Enter', code:'Enter', text:'\r', windowsVirtualKeyCode:13});
  await page('Input.dispatchKeyEvent', {type:'keyUp', key:'Enter', code:'Enter', windowsVirtualKeyCode:13});
  await waitFor(evaluate,'document.getElementById("skillBook").open');
  const installation = await evaluate(`(() => {
    const q = selector => document.querySelector(selector);
    const qa = boxerQA, hint = q('#bookPlacementHint').textContent;
    q('#bookTabs').firstElementChild.click();
    [...q('#bookGrid').children].find(card => card.querySelector('span').textContent === '폭렬 파동').click();
    const action = q('#bookAction'), button = action.textContent;
    const gains = q('#bookChanges').textContent;
    const visible = q('#bookComparison').open && q('#bookChanges').getBoundingClientRect().height > 0;
    action.click();
    const equipped = qa.equipped()[1] === qa.idOf('blastWave');
    const confirmed = q('#bookChanges').textContent === gains;
    q('#bookClose').click();
    return {hint, button, equipped, gains, visible, confirmed};
  })()`);
  assert.match(installation.hint, /^2번 빈칸/);
  assert.equal(installation.button, '2번 장착');
  assert.match(installation.gains, /광역 숙련.*폭렬 파동.*휩쓸기 피해 \+35%/);
  assert.match(installation.gains, /골드 러시.*골드 \+50%/);
  assert.match(installation.gains, /공명 피해 ×1 → ×2/);
  assert.ok(installation.equipped && installation.visible && installation.confirmed);

  const swap = await evaluate(`(() => {
    const q = selector => document.querySelector(selector);
    const qa = boxerQA;
    q('#skills button:nth-child(2)').click();
    [...q('#bookGrid').children].find(card => card.querySelector('span').textContent === '쇼크 훅').click();
    const action = q('#bookAction'), label = action.textContent;
    action.click();
    const swapped = qa.equipped()[1] === qa.idOf('shockHook') && qa.equipped()[2] === qa.idOf('blastWave');
    q('#bookClose').click();
    qa.setDeck(${JSON.stringify(originalDeck)});
    return {label, swapped};
  })()`);
  assert.deepEqual(swap, {label:'2번 교환', swapped:true});

  const details = await evaluate(`(() => {
    document.querySelector('.fieldNav [data-action=shop]').click();
    const currencies = [...document.querySelectorAll('#wallet b > span')].map(node => node.textContent);
    document.getElementById('exitShop').click();
    document.querySelector('[data-action=loot]').click();
    const balances = [...document.querySelectorAll('#panelText dt')].map(node => node.textContent);
    return {currencies, balances};
  })()`);
  assert.deepEqual(details.currencies, ['제련석', '대장간', '최고 스테이지']);
  assert.deepEqual(details.balances, ['골드', '금속 조각', '제련석', '루비', '보유 장비']);
  await evaluate('document.getElementById("closePanel").click()');

  const forge = await evaluate(`(() => {
    const id = name => document.getElementById(name);
    const fx = id('forgeFx'), skip = () => id('forgeFxSkip').click();
    id('openForge').click();
    const disabled = id('forgeOne').disabled && id('forgeTen').disabled;
    const firstRareGuide = id('forgeRareUnlock').textContent.includes('누적 4회 제작 시 레어 해금') &&
      id('forgeRareOdds').textContent.includes('5번째 제작부터 레어 2%') &&
      id('forgeRareReward').textContent.includes('레어 장비 1개 확정') &&
      id('forgeRareStatus').textContent === '해금까지 4회';
    const sources = id('forgeSourcesTitle').textContent === '제련석 얻는 곳' &&
      id('forgeDungeonLimit').textContent === '챕터당 첫 2회 클리어' &&
      id('forgeDungeonQuota').textContent.includes('2회 남음') &&
      id('forgeDungeonReward').textContent === '+10개' && id('forgeBossReward').textContent === '+20개';
    id('forgeDungeon').click();
    const targetsMaterialDungeon = document.activeElement === id('materialDungeonEntry');
    const qa = boxerQA, save = qa.save(), state = qa.rpg();
    save.level = 25;
    save.health = 8;
    id('materialDungeonEntry').click();
    for (let i=0;i<60&&!id('resultWindow').open;i++) qa.simulate(1);
    const clearReward = id('resultText').textContent.includes('제련석 +10');
    id('resultNext').click();
    const reopened = id('forge').open && id('forgeBalance').textContent === '10개';
    if (!save.owned.includes(0)) save.owned.push(0);
    save.worn[0] = 0;
    const worn = JSON.stringify(save.worn);
    const rolls = [.1,0,.1,0];
    const random = Math.random;
    let pending, guarded, reopenedWithoutReplay, refined, completedFx;
    Math.random = () => rolls.shift() ?? .8;
    try {
      id('forgeOne').click();
      pending = state.forgeCrafts === 0 && state.forgeStones === 5 && !id('forgeWork').hidden &&
        state.forgeDraft.items[0].id === 0 && id('forgeFinish').textContent === '바로 완성' &&
        !fx.hidden && fx.dataset.kind === 'start' && document.activeElement === id('forgeFxSkip');
      id('forgeFinish').click();
      guarded = state.forgeCrafts === 0 && state.forgeDraft.items[0].id === 0;
      id('closeForge').click();
      id('openForge').click();
      reopenedWithoutReplay = fx.hidden && !id('forge').querySelector('.forgeBody').inert && state.forgeDraft.items[0].id === 0;
      id('forgeWorkList').querySelector('button').click();
      refined = state.forgeDraft.items[0].id === 2 && state.forgeStones === 3 &&
        id('forgeWorkFeedback').textContent.includes('제련 성공') && !id('forgeWorkList').querySelector('button') &&
        !fx.hidden && fx.dataset.kind === 'success' && id('forgeFxDetail').textContent.includes('일반 → 매직');
      skip();
      id('forgeFinish').click();
      completedFx = state.forgeDraft === null && state.forgeLastResults[0].id === 2 &&
        !fx.hidden && fx.dataset.kind === 'finish' && id('forge').querySelector('.forgeBody').inert;
      skip();
    } finally { Math.random = random; }
    const itemInBag = save.owned.includes(2) && worn === JSON.stringify(save.worn);
    const resultName = id('forgeResultList').querySelector('strong').textContent;
    const onePaid = state.forgeStones === 3 && state.forgeCrafts === 1 && state.forgeDraft === null;
    const comparison = id('forgeResultList').querySelector('.forgeComparison').textContent;
    const comparesGear = comparison.includes('현재 장착') && comparison.includes('완성 장비') &&
      !!id('forgeResultList').querySelector('dd[data-change=up]');
    const equipButton = id('forgeResultList').querySelector('button');
    const forgeBody = id('forge').querySelector('.forgeBody').getBoundingClientRect();
    const equipBounds = equipButton.getBoundingClientRect();
    const equipVisibleAfterFinish = equipBounds.top >= forgeBody.top && equipBounds.bottom <= forgeBody.bottom;
    equipButton.click();
    const equipsGear = save.worn[0] === 2 && id('forgeEquipFeedback').textContent.includes('장착 완료') &&
      id('forgeResultList').querySelector('button').textContent === '장착 중';
    id('forgeBag').click();
    const bagShowsResult = id('bagWindow').open && id('bagItemName').textContent === resultName;
    id('closeBag').click();
    const dungeonAgain = () => {
      document.querySelector('.fieldNav [data-action=dungeon]').click();
      id('materialDungeonEntry').click();
      for (let i=0;i<60&&!id('resultWindow').open;i++) qa.simulate(1);
      const result = id('resultText').textContent;
      id('resultClose').click();
      return result;
    };
    const second = dungeonAgain();
    const third = dungeonAgain();
    const chapterQuota = second.includes('제련석 +10') && third.includes('금속 조각 +150') &&
      third.includes('다음 챕터') && !third.includes('제련석 +10') && state.forgeStones === 13;
    state.forgeStones = 50;
    id('openForge').click();
    const quotaShown = id('forgeDungeonQuota').textContent.includes('다음 챕터');
    id('forgeTen').click();
    const batchPending = state.forgeStones === 0 && state.forgeCrafts === 1 &&
      id('forgeWorkList').children.length === 10 && fx.hidden;
    id('forgeFinish').click();
    const batchFx = fx.dataset.kind === 'rare' && !fx.hidden && !id('forgeFxBonus').hidden &&
      id('forgeFxDetail').textContent.includes('10개 일괄 완성');
    skip();
    const batch = batchPending && state.forgeCrafts === 11 &&
      id('forgeResultList').querySelectorAll('[data-bonus=false]').length === 10 &&
      id('forgeResultList').querySelectorAll('[data-bonus=true]').length === 1 && fx.hidden;
    id('forgeOddsList').closest('details').open = true;
    const levelUp = id('forgeLevel').textContent.includes('3') && id('forgeOddsList').children[3].querySelector('dd').textContent === '0.5%';
    const laterRareOdds = id('forgeRareStatus').textContent === '다음 제작 5%';
    state.forgeCrafts = 3;
    state.forgeStones = 10;
    state.forgeRareRewardClaimed = false;
    id('closeForge').click();
    id('openForge').click();
    const fourthStartsLocked = id('forgeRareStatus').textContent === '해금까지 1회';
    const milestoneRolls = [.99,0,0,.99,0];
    let fourthUnlocks = false, fifthRollsRare = false;
    Math.random = () => milestoneRolls.shift() ?? .8;
    try {
      id('forgeOne').click();
      skip();
      id('forgeFinish').click();
      const results = id('forgeResultList');
      const rewardName = results.querySelector('[data-bonus=true] .forgeItemInfo strong').textContent;
      const rareFx = fx.dataset.kind === 'rare' && !fx.hidden && !id('forgeFxBonus').hidden &&
        id('forgeFxDetail').textContent.includes(rewardName) && id('forgeFxBonusLabel').textContent === '완성 장비';
      skip();
      fourthUnlocks = state.forgeCrafts === 4 && results.querySelector('[data-bonus=false] .forgeItemInfo span').textContent.startsWith('매직') &&
        results.querySelector('[data-bonus=true] .forgeItemInfo span').textContent.startsWith('레어') &&
        state.forgeRareRewardClaimed && save.owned.includes(state.forgeLastResults.find(result=>result.bonus).id) &&
        id('forgeRareStatus').textContent === '다음 제작 2%' && id('forgeResultStatus').textContent.includes('레어 해금') && rareFx;
      id('forgeOne').click();
      skip();
      id('forgeFinish').click();
      skip();
      fifthRollsRare = state.forgeCrafts === 5 && results.querySelector('.forgeItemInfo span').textContent.startsWith('레어') &&
        !results.querySelector('[data-bonus=true]');
    } finally { Math.random = random; }
    const body = id('forge').querySelector('.forgeBody');
    const noHorizontalOverflow = body.scrollWidth <= body.clientWidth;
    return {disabled,firstRareGuide,sources,targetsMaterialDungeon,clearReward,reopened,pending,guarded,reopenedWithoutReplay,refined,completedFx,itemInBag,onePaid,comparesGear,equipVisibleAfterFinish,equipsGear,bagShowsResult,chapterQuota,quotaShown,batchFx,batch,levelUp,laterRareOdds,fourthStartsLocked,fourthUnlocks,fifthRollsRare,noHorizontalOverflow};
  })()`);
  for (const [check, passed] of Object.entries(forge)) assert.equal(passed, true, check);
  const keptGrade = await evaluate(`(() => {
    const id = name => document.getElementById(name), state = boxerQA.rpg(), random = Math.random;
    state.forgeStones = 7;
    try {
      Math.random = () => .1;
      id('closeForge').click();
      id('openForge').click();
      id('forgeOne').click();
      id('forgeFxSkip').click();
      const original = state.forgeDraft.items[0].id;
      Math.random = () => .99;
      id('forgeWorkList').querySelector('button').click();
      return !id('forgeFx').hidden && id('forgeFx').dataset.kind === 'hold' &&
        id('forgeFxTitle').textContent === '등급 유지' && id('forgeWorkFeedback').textContent.startsWith('등급 유지') &&
        state.forgeStones === 0 &&
        state.forgeDraft.items[0].id === original;
    } finally { Math.random = random; }
  })()`);
  assert.ok(keptGrade, 'a refinement miss shows its own feedback and keeps the item');
  await waitFor(evaluate,'document.getElementById("forgeFx").hidden && !document.querySelector("#forge .forgeBody").inert');
  await page('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion', value:'reduce'}]});
  const immediate = await evaluate(`(() => {
    const id = name => document.getElementById(name), state = boxerQA.rpg();
    id('forgeFinish').click();
    return state.forgeDraft === null && id('forgeFx').hidden && !id('forgeResults').hidden &&
      !document.querySelector('#forge .forgeBody').inert;
  })()`);
  assert.ok(immediate, 'reduced motion reveals saved results immediately');
  const gear = await evaluate(`(() => {
    const id = name => document.getElementById(name), save = boxerQA.save();
    id('closeForge').click();
    save.stage = 1;
    save.gold = 500;
    save.material = 0;
    save.worn.fill(null);
    save.owned = [0];
    save.worn[0] = 0;
    const crafts = boxerQA.rpg().forgeCrafts;
    document.querySelector('.fieldNav [data-action=shop]').click();
    const noSummons = !/소환|골드/.test(id('shopWindow').textContent);
    id('shopTabs').children[1].click();
    const before = id('shopGrade').value === '2' && id('shopItem').value === '4' &&
      id('wares').querySelector('[data-change=up]').textContent.includes('+14%p');
    id('shopBuy').click();
    id('confirmShopOrder').click();
    id('shopRedeem').click();
    const manual = save.worn[0] === 0 && save.owned.includes(4) && save.store.gearChoices === 0 &&
      save.gold === 500 && boxerQA.rpg().forgeCrafts === crafts;
    id('wares').querySelector('.gearSelection button').click();
    const equipped = save.worn[0] === 4 && id('wares').querySelector('.gearFeedback').textContent.includes('장착 완료');
    const fits = id('wares').scrollWidth <= id('wares').clientWidth;
    id('shopReturn').click();
    const back = !!id('shopGrade') && !id('shopRedeem');
    id('exitShop').click();
    document.querySelector('.fieldNav [data-action=bag]').click();
    const owned = id('bagGrid').children.length === 2 && !id('bagGrid').querySelector('.locked') &&
      id('bagWindow').querySelector('[data-mode=owned]').getAttribute('aria-pressed') === 'true';
    const level = boxerQA.rpg().slotLevels[0];
    save.material = 1000;
    id('bagGrid').firstChild.click();
    id('slotEnhance').querySelector('button').click();
    const enhancedOnce = boxerQA.rpg().slotLevels[0] === level+1;
    id('closeBag').click();
    return {noSummons,before,manual,equipped,fits,back,owned,enhancedOnce};
  })()`);
  for (const [check, passed] of Object.entries(gear)) assert.equal(passed, true, check);
  await evaluate(`(() => {
    document.getElementById('closeBag').click();
    const state = boxerQA.rpg();
    // Recreate guide 10 after the first boss. Earlier scenarios crafted a full batch.
    Object.assign(boxerQA.save(), {stage:2, wave:2, level:25, job:1, bossWall:false});
    Object.assign(boxerQA.save().quests.guide.progress, {attack:6,link:1,gear:1,dungeon:1,forge:1,slot:1,rare:2});
    Object.assign(state, {firstLink:true, forgeCrafts:2, forgeStones:2, dungeonForgeClaims:0, forgeDraft:null});
  })()`);
  await waitFor(evaluate, 'document.getElementById("guideHint").textContent.includes("제련석 3개 부족")');
  const focus = await evaluate(`(() => {
    document.getElementById('guideAction').click();
    return document.activeElement.id;
  })()`);
  assert.equal(focus,'materialDungeonEntry');
  const deferred = await evaluate(`(() => {
    const id = name => document.getElementById(name);
    id('materialDungeonEntry').click();
    boxerQA.simulate(0);
    document.querySelector('.fieldNav [data-action=skill]').click();
    boxerQA.finish(true);
    const stillEditing = id('skillBook').open && !id('resultWindow').open;
    id('bookClose').click();
    return stillEditing;
  })()`);
  assert.ok(deferred,'an encounter result should wait for the player to finish editing');
  await waitFor(evaluate, 'document.getElementById("resultWindow").open');
  assert.match(await evaluate('document.getElementById("resultText").textContent'), /제련석 \+10/);
  assert.equal(await evaluate('document.getElementById("resultClose").innerText'), '확인');
  assert.equal(await evaluate('document.getElementById("resultNext").innerText'), '대장간 열기');
  await evaluate('document.getElementById("resultClose").click()');
  await waitFor(evaluate, 'document.getElementById("guideTarget").textContent==="대장간"');
  assert.equal(await evaluate('document.getElementById("guideAction").click();document.getElementById("forge").open && boxerQA.rpg().forgeStones===12'),true);
  assert.deepEqual(errors, [], 'there should be no uncaught exceptions while opening the UI');
});

console.log('Responsive menus, field navigation, skill slots and dungeon-to-forge flow passed');
