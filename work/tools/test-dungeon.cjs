const assert = require('node:assert/strict');
const test = require('node:test');
const {freshGame} = require('./field-harness.cjs');

const read = (game, expression) => JSON.parse(game(`JSON.stringify(${expression})`));
const reload = game => freshGame(JSON.parse(game('localStorage.getItem(key)')));
const wallet = game => read(game, '[rpg.forgeStones, rpg.rubies, s.material, rpg.shards.reduce((a,b)=>a+b,0)]');

// Resolve just the guaranteed payout, excluding random loot from combat.
function settle(game, kind, tier, {seconds=12, paid=false, practice=false, won=true} = {}) {
  const before = wallet(game);
  game(`startEncounter('${kind}', ${paid}, ${tier}, ${practice})`);
  assert.equal(game('field?.tier'), tier, `${kind} tier ${tier} should open`);
  game(`encounterRemaining -= ${seconds}; finishEncounter(${won}); finishEncounter(true)`);
  assert.equal(game('field'), null, 'another challenge must not start automatically');
  return wallet(game).map((amount,i) => amount - before[i]);
}

function player(level = 6, wave = 1, seed) {
  const game = freshGame({level, wave, handTutorial:{skill:true, gear:null}}, seed);
  game('equipped()[1] = practiceId');
  return game;
}

// Sample the active arena only. The last tick restores the street position.
function play(game, kind, tier = 1, practice = false) {
  game(`startEncounter('${kind}', false, ${tier}, ${practice})`);
  assert.equal(game('field?.tier'), tier, `${kind} tier ${tier} should open`);
  assert.equal(game('field.practice'), practice);
  const result = read(game, `(() => {
    const packs = new Set(), initialKills = sessionKills, run = field, boss = mobs[0];
    let x = hero.x, y = hero.y, distance = 0, ticks = 0;
    while (field && ticks < 1802) {
      packs.add(field.pack);
      step(.05);
      ticks++;
      if (!field) break;
      distance += Math.hypot(hero.x-x, hero.y-y);
      x = hero.x; y = hero.y;
    }
    return {packs:[...packs], distance, seconds:ticks*.05, kills:sessionKills-initialKills,
      multi:run.multi, bossDown:boss.hp<=0, finisher:run.finisherDamage};
  })()`);
  assert.equal(game('mode'), 'field');
  if (practice) {
    assert.ok(result.bossDown, 'practice must finish as a victory');
    assert.equal(result.kills, 0, 'practice does not count towards session kills');
  } else {
    assert.equal(result.kills, kind === 'raid' ? 1 : 32);
    const best = game(`rpg.dungeonBests.${kind}[${tier-1}]`);
    assert.ok(best > 0 && Math.abs(best-result.seconds) < .11, 'new record should match elapsed seconds');
  }
  return result;
}

for (const kind of ['dungeon', 'raid']) {
  test(`${kind} follows targets, restores street combat and keeps the best time`, () => {
    const game = player();
    game('step(.3); step(.05); const streetMobs = mobs, streetWave = waveHunt');
    const street = '[s.stage,s.wave,s.routeX,hero.x,hero.y,camera.x,camera.y,hp,cd,defeated]';
    const before = read(game, street);
    const first = play(game, kind);
    assert.ok(first.distance > 32, 'boxer should pursue targets');
    assert.deepEqual(read(game, street), before);
    assert.ok(game('streetMobs === mobs && streetWave === waveHunt'));
    if (kind === 'dungeon') {
      assert.deepEqual(first.packs, [1, 2, 3, 4]);
      assert.ok(first.multi >= 2);
      assert.equal(game('currentGuide().id'), 'forge');
      assert.equal(game('rpg.forgeStones'), 10);
    }
    const best = game(`rpg.dungeonBests.${kind}[0]`);
    game(`startEncounter('${kind}'); encounterRemaining=1; finishEncounter(true)`);
    assert.equal(reload(game)(`rpg.dungeonBests.${kind}[0]`), best, 'a slower clear cannot overwrite a personal best');
  });

  test(`${kind} median clear time improves from attack Lv.6 to Lv.25`, () => {
    // Pair the same spawn and critical-hit seeds. A single pack can die in one hit at both levels.
    const [first, trained] = [6,25].map(level => {
      const times = Array.from({length:11}, (_,i) => play(player(level, 1, i+1), kind).seconds);
      return times.sort((a,b) => a-b)[5];
    });
    assert.ok(trained < first, `${trained}s vs ${first}s`);
  });

  test(`${kind} tier one is independent of the street wave`, () => {
    const stats = [1, 20].map(wave => {
      const game = player(6, wave);
      game(`startEncounter('${kind}')`);
      game('const initialHp=hp; Math.random=()=>.99; takeHit(10)');
      return read(game, '[mobs[0].max, initialHp-hp]');
    });
    assert.ok(stats[0].every(value => value > 0));
    assert.deepEqual(stats[0], stats[1]);
  });

  test(`${kind} requires three introductory wins before its first shortcut`, () => {
    let game = player(100);
    const other = kind === 'raid' ? 'dungeon' : 'raid';
    const records = `rpg.dungeonBests.${kind}`;
    for (const tier of [1, 2, 3]) {
      if (tier < 3) {
        game(`startEncounter('${kind}', false, ${tier + 1})`);
        assert.equal(game('field'), null);
      }
      play(game, kind, tier);
      const times = read(game, records);
      assert.deepEqual(times.slice(tier), Array(40-tier).fill(null));
      game = reload(game);
      assert.deepEqual(read(game, records), times);
      assert.equal(game(`rpg.dungeonLast.${kind}`), tier);
      assert.equal(game(`breakthroughTarget('${kind}')`), tier === 3 ? 5 : 0);
    }
    assert.equal(game(`unlockedTier('${kind}')`), 4);
    assert.deepEqual(read(game, `[4,5,6,10].map(n=>canEnterTier('${kind}',n))`), [true,true,false,false]);
    game(`startEncounter('${other}', false, 2)`);
    assert.equal(game('field'), null);
    assert.equal(game('freeRaids()'), kind === 'raid' ? 0 : 3);
    assert.equal(game('rpg.dungeonForgeClaims'), kind === 'raid' ? 0 : 2);
  });
}

test('the boss deck lands a heavy finisher during a teammate opening', () => {
  const game = player();
  game("s.skillSets[s.skillSet] = templateDeck('boss')");
  assert.ok(play(game, 'raid').finisher > 0);
});

test('each reinforcement cuts rush and sweep cooldowns once at two remaining enemies', () => {
  const game = player();
  game("startEncounter('dungeon'); cd.fill(5); const rush=skillData.findIndex(x=>x.key==='meteorRush'), sweep=skillData.findIndex(x=>x.key==='blastWave')");
  for (let pack=1; pack<=4; pack++) {
    game(`defeated=${8*pack-3}; tickDungeonPacks()`);
    assert.equal(game('field.pack'),pack);
    game('defeated++; tickDungeonPacks(); tickDungeonPacks()');
    assert.equal(game('field.pack'),Math.min(4,pack+1));
    const expected=5-.8*Math.min(3,pack);
    for(const key of ['rush','sweep']) assert.ok(Math.abs(game(`cd[${key}]`)-expected)<1e-6);
  }
  assert.equal(game('mobs.length'),32);
});

test('chapter bonuses scale the completion bundle once without changing tier stats', () => {
  const game = freshGame({stage:6,wave:20,rpg:{dungeonBests:{dungeon:[8,10,null]}}});
  const before = wallet(game);
  game("startEncounter('dungeon',false,3)");
  assert.deepEqual(read(game,'[mobs[0].max,encounterTier().hit]'),[520,2.4]);
  game('encounterRemaining=51; finishEncounter(true)');
  assert.deepEqual(wallet(game).map((n,i)=>n-before[i]),[10,0,252,5]);
  assert.equal(game('rpg.dungeonClaims[1]'),1);
});

test('interrupted free and paid raids refund once without granting a record', () => {
  for(const paid of [true,false]){
    const game = player();
    game(`startEncounter('raid',${paid});startEncounter('raid',${paid})`);
    assert.deepEqual(read(game,'[rpg.raidUsed,rpg.raidExtra,rpg.rubies]'),paid?[0,1,200]:[1,0,300]);
    const restored = reload(reload(game));
    assert.deepEqual(read(restored,'[rpg.raidUsed,rpg.raidExtra,rpg.rubies,rpg.dungeonBests.raid[0]]'),[0,0,300,null]);
  }
});

test('each victory grants its tier bundle once and counts as one quest clear', () => {
  const game = player();
  const bundles = {
    dungeon: [[10,0,150,3], [10,0,180,4], [0,0,210,5]],
    raid: [[5,20,0,6], [5,20,0,8], [5,20,0,10]],
  };
  for (const [kind, rewards] of Object.entries(bundles)) {
    for (const tier of [1, 2, 3]) {
      assert.deepEqual(settle(game, kind, tier), rewards[tier-1], `${kind} tier ${tier}`);
      assert.equal(game(`s.quests.weekly.progress.${kind}`), tier);
    }
  }
  assert.equal(game('s.owned.length'), 0);
});

test('legacy chapter claims survive migration and invalid records cannot skip a tier', () => {
  const game = freshGame({stage:6, wave:7, rpg:{dungeonForgeClaims:2, forgeStones:13}});
  assert.ok(game('Object.values(rpg.dungeonBests).flat().every(t=>t===null)'));
  game('rpg.dungeonBests = {dungeon:[5,null,1],raid:[91,5,4]}; save()');
  const restored = reload(game);
  assert.deepEqual(read(restored, '[s.stage,s.wave,rpg.dungeonForgeClaims,rpg.forgeStones]'), [6,7,2,13]);
  assert.deepEqual(read(restored, 'rpg.dungeonBests'), {dungeon:[5,...Array(39).fill(null)],raid:Array(40).fill(null)});
});

test('both ladders have 40 fixed encounters and independent medal goals', () => {
  const game = freshGame();
  assert.deepEqual(read(game, "[dungeonBlockSize,dungeonMedalTime('dungeon'),dungeonMedalTime('raid')]"), [5,5,10]);
  for (const kind of ['dungeon','raid']) {
    const tiers = read(game, `dungeonTiers.${kind}.map(({life,hit})=>[life,hit])`);
    assert.equal(tiers.length, 40);
    assert.ok(tiers.every(([life,hit],i) => !i || life > tiers[i-1][0] && hit > tiers[i-1][1]));
    assert.equal(game(`rpg.dungeonLast.${kind}`), 0);
  }
  // Encounter checkpoints from the 40-tier design, independent of interpolation.
  const anchors = [
    [4,2280,99200,7.43,6.2], [5,10000,410000,23,16], [10,80000,4900000,310,235],
    [15,2950000,95000000,4900,3400], [20,28500000,880000000,53000,29000],
    [25,510000000,15600000000,1070000,600000], [30,8000000000,207000000000,9300000,4700000],
    [35,480000000000,4350000000000,83000000,34000000],
    [40,31500000000000,68000000000000,705000000,245000000],
  ];
  for (const [tier,...expected] of anchors) {
    const data = read(game, `(() => {
      const d = dungeonTiers.dungeon[${tier-1}], r = dungeonTiers.raid[${tier-1}];
      return [d.life,r.life,d.hit,r.hit];
    })()`);
    assert.deepEqual(data, expected, 'tier '+tier);
  }
});

test('all 40 material payouts apply the first breakthrough boost once, before rounding', () => {
  const game = freshGame();
  const metal = [
    150,180,210,218,233,263,293,323,353,390,398,405,413,420,435,443,450,458,465,480,
    488,495,503,510,525,533,540,548,555,570,578,585,593,600,615,623,630,638,645,660,
  ];
  for (const [index,amount] of metal.entries()) {
    const tier = index+1, milestone = tier%5 === 0;
    assert.equal(game(`isBreakthrough(${tier})`), milestone);
    assert.equal(game(`dungeonRewards('dungeon',${tier}).metalGain>0`), milestone);
    const shards = 3 + Math.min(index,2) + Math.floor(tier/5);
    assert.deepEqual(settle(game,'dungeon',tier), [tier<=2?10:0,0,amount,shards], 'tier '+tier);
    assert.equal(game(`dungeonRewards('dungeon',${tier}).metalGain`), 0);
  }
  const restored = reload(game);
  assert.equal(restored("dungeonRewards('dungeon',1).boost"), 40);
  assert.deepEqual(settle(restored,'dungeon',1), [0,0,210,3]);
  assert.deepEqual(read(restored,"[dungeonHighest('dungeon'),rpg.dungeonLast.dungeon,rpg.forgeStones]"), [40,1,20]);
  restored('s.stage=96');
  assert.deepEqual(settle(restored,'dungeon',40), [10,0,3564,25], 'chapter 20 has its own stone quota');
});

test('a first-win preview shows the rounded metal change, and after tier four the next action previews the gate', () => {
  const game=freshGame({rpg:{dungeonBests:{dungeon:[6,6,6]}}});
  assert.equal(game("dungeonUnlockText('dungeon',4)"),'3단계 승리 시 해금');
  assert.equal(game("gateChoice('dungeon',5)"),'4단계 생략 가능');
  settle(game,'dungeon',4);
  assert.equal(game("dungeonAction({kind:'dungeon',tier:4,won:true}).label"),'5단계 돌파전 보기');
  assert.equal(game("gateChoice('dungeon',5)"),'첫 돌파 도전');
  assert.match(game("nextRewardText('dungeon',4)"),/5단계.*첫 돌파.*금속 \+5%/);
  // 225 -> 233, then 383 -> 390. Round the totals, not the percentage difference.
  for(const [tier,previous,total] of [[5,225,233],[10,383,390],[15,428,435],[20,473,480],[25,518,525]]){
    const preview=read(game,"dungeonRewards('dungeon',"+tier+")");
    assert.equal(preview.metal-preview.metalGain,previous);
    assert.equal(settle(game,'dungeon',tier)[2],total);
    assert.equal(game("dungeonRewards('dungeon',"+tier+").metalGain"),0);
  }
});

test('raid tier four previews the first win once, without spending the next entry', () => {
  const game=freshGame({rpg:{dungeonBests:{raid:[3,3,3]}}});
  settle(game,'raid',4);
  assert.match(game("nextRewardText('raid',4)"),/5단계.*제련석 총 10개.*조각 2개 지정/);
  assert.equal(game("dungeonAction({kind:'raid',tier:4,won:true}).label"),'5단계 돌파전 보기');
  assert.equal(game('freeRaids()'),2);
  assert.deepEqual(settle(game,'raid',5),[10,20,0,12]);
  assert.doesNotMatch(game("nextRewardText('raid',4)"),/제련석 총 10개/);
});

test('a chapter-four player can skip to 5 and 10 without fabricating clears or spending extra claims', () => {
  const game = freshGame({stage:16,rpg:{dungeonBests:{dungeon:[6,7,8]}}});
  assert.deepEqual(settle(game,'dungeon',5), [10,0,372,7]);
  assert.deepEqual(read(game,"[6,7,9,10,11,15].map(n=>canEnterTier('dungeon',n))"), [true,false,false,true,false,false]);
  assert.equal(game("dungeonRewards('dungeon',8).metal"),516);
  assert.deepEqual(settle(game,'dungeon',10), [10,0,624,8]);
  assert.equal(game('s.quests.weekly.progress.dungeon'), 2);
  const restored = reload(game);
  assert.deepEqual(read(restored,'rpg.dungeonBests.dungeon.slice(0,10)'), [6,7,8,null,12,null,null,null,null,12]);
  assert.deepEqual(read(restored,"[unlockedTier('dungeon'),breakthroughTarget('dungeon'),dungeonHighest('raid')]"), [11,15,0]);
  assert.deepEqual(settle(restored,'dungeon',8), [0,0,528,7]);
  assert.deepEqual(read(restored,"[dungeonHighest('dungeon'),rpg.dungeonLast.dungeon]"), [10,8]);
});

test('raid practice and forfeits at a shortcut cannot claim the first win or unlock the next block', () => {
  const game = freshGame({rpg:{dungeonBests:{raid:[5,6,7]}}});
  game("startEncounter('raid',true,10)");
  assert.equal(game('field'), null);
  assert.deepEqual(settle(game,'raid',5,{practice:true}), [0,0,0,0]);
  assert.deepEqual(settle(game,'raid',5,{paid:true,won:false}), [0,-100,0,0]);
  const restored = reload(game);
  assert.deepEqual(read(restored,"[freeRaids(),rpg.raidExtra,rpg.rubies,dungeonHighest('raid'),breakthroughTarget('raid')]"), [3,1,200,3,5]);
  assert.equal(restored('s.quests.weekly.progress.raid'),0);
  assert.equal(restored("dungeonRewards('raid',5).firstStones"),5);
  assert.deepEqual(settle(restored,'raid',5), [10,20,0,12]);
  const next = reload(restored);
  assert.equal(next("dungeonRewards('raid',5).firstStones"),0);
  assert.deepEqual(settle(next,'raid',5,{seconds:8}), [5,20,0,12]);
  assert.equal(next('rpg.dungeonBests.raid[4]'),8);
  assert.deepEqual(settle(next,'raid',5,{seconds:2,practice:true}), [0,0,0,0]);
  assert.equal(next('rpg.dungeonBests.raid[4]'),8);
});

test('raid milestones gradually move shards from the random pool to the chosen skill', () => {
  const game=freshGame({rpg:{dungeonBests:{raid:[3,3,3,3,3,3,3]}}});
  assert.deepEqual(read(game,"[3,4,5,6,7,8,9,10,11,12,13,14,15,40].map(t=>dungeonRewards('raid',t).focusCount)"),
    [0,0,2,2,2,3,3,4,4,4,5,5,6,16]);
  assert.match(game("nextRewardText('raid',7)"),/지정 가능 \+1개/);
  game("setRaidFocus(skillData.findIndex(x=>x.key==='uppercut'))");
  for(const [tier,guarantee] of [[8,3],[9,3],[10,4]]){
    const before=game('rpg.shards[raidFocusId()]');
    assert.deepEqual(settle(game,'raid',tier),[tier===10?10:5,20,0,tier+7]);
    assert.ok(game('rpg.shards[raidFocusId()]')-before>=guarantee);
  }
});

test('eleven official raid wins reach 40 with eight first rewards and no credit for skipped tiers', () => {
  const game = freshGame({level:600,health:600,rpg:{rubies:1500,passUntil:Date.now()+86400000}});
  const route = [1,2,3,5,10,15,20,25,30,35,40];
  game('setRaidFocus(practiceId); rpg.skillLevels[practiceId]=passiveCap');
  assert.ok(game('!raidFocusOptions().includes(practiceId)'));
  game("setRaidFocus(skillData.findIndex(x=>x.key==='uppercut'))");
  const focus = game('raidFocusId()');
  assert.equal(game(`skillData[${focus}].key`),'uppercut');
  for (const [i,tier] of route.entries()) {
    const paid = i >= 5, focused = 2*Math.floor(tier/5);
    if (tier>=5) assert.equal(game("breakthroughTarget('raid')"),tier);
    const before = game(`rpg.shards[${focus}]`);
    assert.equal(game(`dungeonRewards('raid',${tier}).focusCount`), focused);
    const payout = settle(game,'raid',tier,{paid});
    assert.deepEqual(payout, [tier>=5?10:5,paid?-80:20,0,tier<=3?4+2*tier:7+tier]);
    assert.ok(game(`rpg.shards[${focus}]`)-before >= focused, 'the random remainder may also hit the chosen skill');
  }
  assert.equal(game('s.quests.weekly.progress.raid'),11);
  assert.deepEqual(read(game,'[rpg.forgeStones,rpg.raidUsed,rpg.raidExtra]'), [95,5,6]);
  const restored = reload(game);
  assert.equal(restored('raidFocusId()'),focus);
  assert.deepEqual(read(restored,'rpg.dungeonBests.raid.flatMap((t,i)=>t===null?[]:[i+1])'),route);
  assert.deepEqual(read(restored,"[dungeonHighest('raid'),unlockedTier('raid'),breakthroughTarget('raid'),canEnterTier('raid',41)]"), [40,40,0,false]);
  restored('setRaidFocus(null)');
  assert.equal(restored('raidFocusId()'),null);
  assert.deepEqual(settle(restored,'raid',39,{paid:true}), [5,-80,0,46]);
  assert.deepEqual(read(restored,"[dungeonHighest('raid'),rpg.dungeonLast.raid]"), [40,39]);
  assert.deepEqual(settle(restored,'raid',40,{paid:true}), [5,-80,0,47]);
  play(restored,'raid',40,true);
});

test('farm recommendations require three wins, account for losses and reset with loadout changes', () => {
  const game = freshGame();
  for(let i=0;i<2;i++)settle(game,'dungeon',1,{seconds:5});
  assert.equal(game('recommendedFarm()'),0);
  settle(game,'dungeon',1,{seconds:5});
  for(let i=0;i<3;i++)settle(game,'dungeon',2,{seconds:5});
  assert.equal(game('recommendedFarm()'),2);
  settle(game,'dungeon',2,{seconds:10,won:false});
  assert.equal(game('recommendedFarm()'),1);
  const restored=reload(game);
  assert.equal(restored('recommendedFarm()'),1);
  restored('equipped().reverse()');
  assert.equal(restored('recommendedFarm()'),0);
  restored('equipped().reverse();s.level++');
  assert.equal(restored('recommendedFarm()'),0);
});

test('farm time includes short re-entry waits but excludes idle gaps and paused fights', () => {
  const game=freshGame();
  game('let clock=100;performance.now=()=>clock');
  for(const pause of [0,2500,31000]){
    game('clock+='+pause);
    settle(game,'dungeon',1,{seconds:3});
  }
  game("startEncounter('dungeon');$('pause').onclick();$('pause').onclick();finishEncounter(true)");
  assert.deepEqual(read(game,'rpg.dungeonFarm.samples[1]'),[3,5.5,3]);
});

test('raid designation follows the hunt focus until changed and reserves only the promised amount', () => {
  const game=freshGame({rpg:{shardFocus:'uppercut',dungeonBests:{raid:[2,2,2]}}});
  assert.equal(game('skillData[raidFocusId()].key'),'uppercut');
  game("startEncounter('raid',false,5);const focus=field.focus,initial=rpg.shards[focus];setRaidFocus(null);finishEncounter(true)");
  assert.ok(game('rpg.shards[focus]>=initial+2'));
  const restored=reload(game);
  assert.equal(restored('raidFocusId()'),null);
  assert.equal(restored('skillData[focusedSkill()].key'),'uppercut');
  assert.deepEqual(settle(restored,'raid',5),[5,20,0,12]);
});

test('simultaneous raid knockout credits the boss defeat exactly once', () => {
  const game = player();
  game(`startEncounter('raid');
    hitQueue.push({t:.01,run(){strike(mobs[0],0,{fixed:mobs[0].hp});hp=0}});
    step(.05); finishEncounter(false);`);
  assert.deepEqual(read(game,'[rpg.forgeStones,rpg.rubies,s.quests.weekly.progress.raid,freeRaids()]'), [5,320,1,2]);
  assert.equal(game("dungeonHighest('raid')"),1);
});

test('additional paid raid entries stop at the daily cap', () => {
  const game = freshGame({rpg:{rubies:1000}});
  game("for(let i=0;i<5;i++){startEncounter('raid',true);finishEncounter(false)};startEncounter('raid',true)");
  assert.equal(game('field'), null);
  assert.deepEqual(read(game, '[rpg.rubies,rpg.raidExtra,freeRaids()]'), [500,5,3]);
});

test('timeout preserves the dungeon bonus and consumes only the selected raid entry', () => {
  const game = player();
  for (const entry of ["'dungeon'", "'raid'", "'raid',true"]) {
    game(`startEncounter(${entry}); encounterRemaining = .01; step(.05)`);
    assert.equal(game('field'), null);
  }
  assert.deepEqual(read(game, '[rpg.dungeonForgeClaims,rpg.forgeStones,freeRaids(),rpg.raidExtra,rpg.rubies]'), [0,0,2,1,200]);
  assert.deepEqual(read(game, '[s.quests.weekly.progress.dungeon,s.quests.weekly.progress.raid]'), [0,0]);
  assert.ok(game('Object.values(rpg.dungeonBests).flat().every(t=>t===null)'));
});

test('raid practice respects tier locks and grants no loot, quest credit, record or entry refund', () => {
  const game = player(100);
  game("startEncounter('raid',false,2,true)");
  assert.equal(game('field'), null);
  play(game, 'raid');
  game("for(let i=0;i<2;i++){startEncounter('raid');finishEncounter(false)}");
  assert.equal(game('freeRaids()'), 0);
  game("startEncounter('raid',false,2)");
  assert.equal(game('field'), null);
  const snapshot = run => [wallet(run), read(run,
    '[s.gold,rpg.raidUsed,rpg.raidExtra,rpg.bestCombo,rpg.bestHit,rpg.dungeonBests,s.quests.weekly.progress.raid]')];
  const before = snapshot(game);
  play(game, 'raid', 2, true);
  assert.deepEqual(snapshot(game), before);
  game("startEncounter('raid',false,2,true)");
  assert.deepEqual(snapshot(reload(game)), before, 'reloading practice must not create a free raid ticket');
});
