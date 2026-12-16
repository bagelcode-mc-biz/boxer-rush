const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const {freshGame, work} = require('./field-harness.cjs');

const showFirstPack = 'startHuntWave();hero.x=currentHuntPack().anchor.x-100;hero.y=currentHuntPack().anchor.y;tickHuntSpawns(.05);';

test('conditional synergy feedback only shows when the corresponding effect is applied', () => {
  const game = freshGame();
  game(`const hook = skillData.findIndex(skill => skill.key === 'shockHook');
    const rush = skillData.findIndex(skill => skill.key === 'goldRush');
    s.skillSets[s.skillSet] = [hook, rush, null, null, null, null];
    const target = {type:'hood', x:hero.x+20, y:hero.y, hp:999, max:999};
    mobs = [target]; strike(target, 1, {id:hook});`);
  assert.equal(game('skillSynergyNotices.has(hook)'), false, 'a hit alone does not award the gold bonus');
  game('const boss = {...target, type:"boss", hp:1}; mobs=[boss]; strike(boss, 1, {id:hook});');
  assert.equal(game('skillSynergyNotices.has(hook)'), false, 'a boss kill does not award the gold bonus');
  game('target.hp=1; mobs=[target]; strike(target, 1, {id:hook});');
  assert.equal(game('skillSynergyNotices.get(hook).label'), '골드 +50%');
  assert.ok(game('skillSynergyNotices.get(hook).until > time'));
});

test('first mastery feedback follows either connected attack on a real hit after the preview', () => {
 for(const slot of [2,4]){
  const game=freshGame();
  game(`const original=starterHuntDeck();
   s.skillSets[s.skillSet]=placeSkill(original,practiceId,1);
   rememberPracticeLink(original);
   const target={type:'hood',x:hero.x+20,y:hero.y,hp:10000,max:10000};
   const hit=i=>strike(target,1,{id:equipped()[i]});
   mobs=[target];hit(0);`);
  assert.equal(game('rpg.firstLink'),false,'different family');
  game('skillBook.open=true; hit('+slot+'); skillBook.open=false');
  assert.equal(game('rpg.firstLink'),false,'keep the announcement for the field');
  game('hit('+slot+')');
  assert.equal(game('rpg.firstLink'),true);
  const name=slot===2?'폭렬 파동':'쇼크 훅';
  assert.equal(game("$('encounterNotice').textContent"),'시너지 발동 · 광역 숙련 → '+name+'\n피해 +35% · 공명 ×2');
  game('hit(2);hit(4)');
  assert.equal(game("rpg.log.filter(line=>line.startsWith('시너지 발동')).length"),1);
 }
});

test('the first lead group is already in front when ordinary combat opens', () => {
  const game = freshGame();
  game('const startingX = hero.x;step(.20)');
  assert.equal(game('mobs.length'), 0);
  game('step(.06)');
  assert.ok(game('hero.x > startingX && mobs.every(m => m.x > hero.x)'));
  assert.equal(game('mobs.length'), game('currentHuntPack().leadCount'));
  assert.equal(game("fx.some(e => e.art === 'fxSpawn')"), false);
});

test('the boxer closes on living targets in either direction and stops in range', () => {
  const game = freshGame();
  game('const start = hero.x; mobs.push({x:hero.x-70,y:hero.y,hp:1});travel(.1)');
  assert.ok(game('hero.x < start && hero.face === -1'));
  game('mobs[0].x = hero.x; mobs[0].y = hero.y+65;const before = hero.y;travel(.1)');
  assert.ok(game('hero.y > before'), 'pursuit works vertically as well');
  game('mobs[0].x = hero.x+20;mobs[0].y=hero.y;const contact = hero.x;travel(.1)');
  assert.equal(game('hero.x === contact && hero.vx === 0 && hero.vy === 0'), true);
});

test('street floor and buildings persist across all five stages and change at chapter boundaries', () => {
  const game = freshGame();
  const themes = ['Gym','Market','Oldtown','Workshop'];
  const assets = JSON.parse(fs.readFileSync(path.join(work,'assets/art/catalog.json'),'utf8')).assets;
  const rows = JSON.parse(game(`(() => {
    const paint=[];
    for(const key of ${JSON.stringify(Object.keys(assets))})images[key]=key;
    Object.assign(ctx,{
      createPattern:image=>image, globalAlpha:1,
      save(){this.savedAlpha=this.globalAlpha}, restore(){this.globalAlpha=this.savedAlpha},
      fillRect(x,y,w,h){paint.push({key:this.fillStyle,span:[x,y,w,h],alpha:this.globalAlpha})},
      drawImage(key){paint.push({key})}
    });
    const rows=[];
    for(let stage=1;stage<=100;stage++){
      s.stage=stage;
      const {floor,front,name}=chapterStreet();
      for(const [wave,left] of [[1,-205],[5,820],[11,1780],[20,4100]]){
        s.wave=wave;paint.length=0;drawStreet(left,-160);
        rows.push({stage,left,floor,front,name,paint:paint.slice()});
      }
    }
    return JSON.stringify(rows);
  })()`));
  const districts=new Map();
  for(const {stage,left,paint,floor,front,name} of rows){
    const chapter=Math.ceil(stage/5);
    if(!districts.has(chapter))districts.set(chapter,{floor,front,name});
    assert.deepEqual({floor,front,name},districts.get(chapter));
    assert.ok(assets[floor] && assets[front+'0'] && assets[front+'1'],'a missing background would leave '+name+' blank');
    assert.deepEqual(paint.filter(p=>p.span),[{key:floor,span:[left,-160,480,686],alpha:1}]);
    assert.ok(paint.some(p=>p.key.startsWith(front)),'stage '+stage+' must paint its district buildings');
    assert.ok(paint.filter(p=>p.key.includes('Front')).every(p=>p.key.startsWith(front)));
    if(chapter<=themes.length){
      const prefix='street'+themes[chapter-1];
      assert.equal(floor,prefix+'Floor');
      assert.equal(front,prefix+'Front');
    }
  }
  for(const prop of ['name','floor','front'])assert.equal(new Set([...districts.values()].map(d=>d[prop])).size,20,prop);
});

test('defeating the first boss opens stage 1-2 without resetting the district dungeon allowance', () => {
  const game = freshGame({stage:1,wave:20,level:60,health:12,defense:10,rpg:{dungeonForgeClaims:2}});
  const progress=JSON.parse(game(`(() => {
    const events=[],spawnRound=spawn,recordKill=onKill;
    let ordinaryKills=0;
    onKill=m=>{
      if(!m.bonus && m.type!=='boss' && s.wave===ordinaryWaves)ordinaryKills++;
      recordKill(m);
    };
    spawn=()=>{
      spawnRound();
      if(mobs.some(m=>m.type==='boss'))events.push({stage:stageLabel(),wave:s.wave,ordinaryKills});
    };
    for(let i=0;i<600&&s.stage===1;i++)step(.05);
    return JSON.stringify({events,stage:stageLabel(),wave:s.wave,result:s.lastBossReport?.result,forgeStones:rpg.forgeStones});
  })()`));
  assert.deepEqual(progress,{events:[{stage:'1-1',wave:21,ordinaryKills:148}],stage:'1-2',wave:1,result:'격파',forgeStones:20});
  game("startEncounter('dungeon');finishEncounter(true)");
  assert.equal(game('rpg.forgeStones'),20);
});

test('quick progress and manual challenge cannot bypass the final ordinary wave before a first boss attempt', () => {
  const game = freshGame({wave:19,level:100});
  game('defeated=waveSize();step(.05)');
  assert.equal(game('s.wave'),20);
  assert.ok(game('!mobs.some(m=>m.type===\'boss\') && defeated===0'));
  game('challengeBoss()');
  assert.equal(game('s.wave'),20);
  assert.equal(game('bossAttempt'),null);
  game('defeated=waveSize();step(.05)');
  assert.equal(game('s.wave'),21);
});

test('a failed stage boss remains manually retryable from the final wave', () => {
  const game = freshGame({stage:2,wave:21});
  game("startBossRound();spawn();bossFailed('다운')");
  assert.ok(game('s.stage===2 && s.wave===20 && s.bossWall'));
  assert.equal(game('rpg.forgeStones'),0);
  game('challengeBoss()');
  assert.ok(game('s.stage===2 && s.wave===21 && bossAttempt.chapter===2'));
});

test('pursuit, counters and armor breaking change the corresponding boss encounter', () => {
  function fight(stage,preset) {
    const game=freshGame({level:7,health:400,defense:20,stage,wave:21},12345);
    game(`s.skillSets[s.skillSet]=templateDeck('${preset}');for(let i=0;i<620&&s.wave===21;i++)step(.05)`);
    const report=game('s.lastBossReport');
    assert.equal(report.result,'시간 초과');
    assert.equal(game('s.stage'),stage);
    assert.equal(game('s.wave'),20);
    assert.equal(game('rpg.forgeStones'),0);
    return {report,advice:game('bossRecommendation().preset')};
  }
  const missed=fight(3,'guard'),chased=fight(3,'pursuit');
  assert.equal(missed.advice,'pursuit');
  assert.ok(missed.report.pursuits<chased.report.pursuits && chased.report.pursuits===chased.report.retreats);
  const hit=fight(4,'pursuit'),guarded=fight(4,'counterBoss');
  assert.equal(hit.advice,'counterBoss');
  assert.ok(guarded.report.heavyStops>0 && guarded.report.heavyHits<hit.report.heavyHits);
  const champion=fight(5,'bossArmor');
  assert.ok(champion.report.armorBreaks>0 && champion.report.heavyHits>0);
});

test('idle sleep starts after a minute in the foreground fight and resets after activity', () => {
  const game = freshGame();
  game("document.querySelector=()=>null;$('wakeGame').focus=()=>{};lastSleepInput=1000");
  game('checkIdleSleep(60999)');
  assert.equal(game('sleeping'),false);
  game('noteSleepActivity(60999);checkIdleSleep(61000)');
  assert.equal(game('sleeping'),false);
  game('checkIdleSleep(120999)');
  assert.equal(game('sleeping'),true);
});

test('a hidden tab, an open menu, or an explicitly paused fight does not count towards idle sleep', () => {
  for(const [during,after] of [
    ['document.hidden=true','document.hidden=false'],
    ['document.querySelector=()=>({open:true})','document.querySelector=()=>null'],
    ['paused=true','paused=false'],
  ]){
    const game = freshGame();
    game("document.querySelector=()=>null;$('wakeGame').focus=()=>{};lastSleepInput=1000;");
    game(during+';checkIdleSleep(70000)');
    assert.equal(game('sleeping'),false);
    game(after+';checkIdleSleep(70001)');
    assert.equal(game('sleeping'),false);
    game('checkIdleSleep(130000)');
    assert.equal(game('sleeping'),true);
  }
});

test('sleep rewards include gold earned before an automatic upgrade spends it', () => {
  const game = freshGame({gold: 100});
  game("$('wakeGame').focus=()=>{};enterSleep(1000);s.gold+=20;buyStat('level',1,true);updateSleep(2000)");
  assert.ok(game('s.gold<120'));
  assert.equal(game("$('sleepGold').textContent"),'20');
});

test('the next lead group is visible without joining the active fight', () => {
  const game = freshGame();
  game(`step(.26);
    const next = waveHunt.packs[1], scout = next.enemies[0];
    for (let i=0;i<10;i++) step(.05);
    const seen = visibleHuntLeads(camera.x,camera.y);`);
  assert.ok(game('seen.length > 0 && seen.every(m => next.enemies.includes(m) && m.x > hero.x)'));
  assert.equal(game('alive(scout) || nearestTo(scout.x,scout.y,0) === scout'),false);
  assert.equal(game('strike(scout,1,{fixed:999})'),0);
  assert.equal(game('scout.hp'),game('scout.max'));
});

test('reinforcements arrive twice and the boxer runs directly into the staged next pack', () => {
  const game = freshGame();
  game('step(.26);const next = waveHunt.packs[1], lead = next.enemies[0]');
  assert.equal(game('waveHunt.index'),0);
  const first = game('mobs.length');
  assert.ok(first > 0 && first < game('currentHuntPack().count'));
  game('defeated += mobs.length;mobs=[];tickHuntSpawns(.05)');
  assert.equal(game('mobs.length'),0,'clearing the first arrival does not cancel scheduled reinforcements');
  assert.equal(game('waveHunt.index'),0);
  game('tickHuntSpawns(waveHunt.band.reinforcement)');
  assert.ok(game('mobs.length > 0 && mobs.length + defeated < currentHuntPack().count'));
  game('tickHuntSpawns(waveHunt.band.reinforcement)');
  assert.equal(game('mobs.length + defeated'),game('currentHuntPack().count'));
  game('tickHuntSpawns(4)');
  assert.equal(game('waveHunt.index'),0,'a crowd keeps the next pack locked');
  game('const from = distance(next.anchor);defeated += mobs.length;mobs=[];step(.05)');
  assert.equal(game('waveHunt.index'),1);
  assert.ok(game('distance(next.anchor) < from && hero.vy !== 0 && mobs.length === 0'));
  assert.match(game("$('msg').textContent"), /무리 2 \/ 3로 이동/);
  game('hero.x=next.anchor.x-100;hero.y=next.anchor.y;tickHuntSpawns(.01)');
  assert.ok(game('mobs.includes(lead) && waveHunt.index === 1 && s.wave === 1'), 'the on-screen lead joins combat without another delay');
});

test('the next pack leads join at the end of the fight while the last two enemies stay live', () => {
  const game = freshGame();
  game(`startHuntWave();
    const first=currentHuntPack(),next=waveHunt.packs[1];
    Object.assign(hero,first.anchor);
    tickHuntSpawns(1);tickHuntSpawns(1);tickHuntSpawns(1);
    for(const m of mobs.slice(3))m.hp=0;
    mobs=mobs.slice(0,3);defeated=first.count-3;
    hero.x=next.anchor.x-158;hero.y=next.anchor.y;
    tickHuntSpawns(.05);`);
  assert.equal(game('waveHunt.index'),0,'the handoff must wait until the crowd is down');
  game('const dropped=mobs.pop();dropped.hp=0;defeated++;const remaining=mobs.slice();tickHuntSpawns(.05)');
  assert.equal(game('waveHunt.index'),1);
  assert.equal(game('mobs.length'),game('next.leadCount+2'));
  assert.ok(game('remaining.every(m=>alive(m)) && next.enemies.slice(0,next.leadCount).every(m=>alive(m))'));
  assert.equal(game('defeated'),game('first.count-2'));
  game('remaining[0].x=hero.x-25;remaining[0].y=hero.y;const from=hero.x;travel(.05)');
  assert.ok(game('hero.x>from'),'the boxer moves into the new leads while old enemies remain targetable');
});

test('an empty pack releases its remaining reinforcements without waiting for the full interval', () => {
  const game = freshGame();
  game(showFirstPack+'defeated=mobs.length;for(const m of mobs)m.hp=0;mobs=[];tickHuntSpawns(.05)');
  assert.equal(game('mobs.length'),0);
  game('tickHuntSpawns(.05)');
  assert.ok(game('mobs.length>0 && waveHunt.index===0 && waveHunt.spawned===currentHuntPack().secondCount'));
});

test('Meteor Rush hits in the order it reaches enemies in the field', () => {
  const game = freshGame();
  game(`wait=1000;basicCooldown=1000;s.skillSets[s.skillSet]=[];advance=()=>{};
    const id=skillData.findIndex(skill=>skill.key==='meteorRush'),from=hero.x;
    const near=makeEnemy(from+34,hero.y,1,'hood',0),far=makeEnemy(from+140,hero.y,1,'hood',0);
    mobs=[near,far];cast(id,near);`);
  assert.ok(game('near.hp>0 && far.hp>0 && hero.x===from'),'casting starts the dash before damage');
  game('step(.05)');
  assert.ok(game('near.hp<=0 && far.hp>0 && hero.x>=from+34'),'close hits arrive first');
  assert.equal(game('pickTarget(skillData.findIndex(skill=>skill.key===\'blastWave\'))'),null,'sweeps wait for the active dash');
  game('for(let i=0;i<4;i++)step(.04)');
  assert.ok(game('far.hp<=0 && hero.x>=from+140 && defeated===2 && sessionKills===2'));
  assert.equal(game('dash'),null);
});

test('an enemy defeated during a rush cannot attack later in the same frame', () => {
  const game = freshGame();
  game(`wait=1000;basicCooldown=1000;s.skillSets[s.skillSet]=[];hp=1;
    const id=skillData.findIndex(skill=>skill.key==='meteorRush');
    const near=makeEnemy(hero.x+34,hero.y,1,'hood',0),far=makeEnemy(hero.x+140,hero.y,1,'hood',0);
    Object.assign(near,{state:'windup',timer:.01,heading:0});
    mobs=[near,far];cast(id,near);step(.05);`);
  assert.ok(game('near.hp<=0 && far.hp>0 && hp===1 && defeated===1'));
});

test('returning from a side mode resumes rush impact, visual effect and linked trail', () => {
  const game = freshGame();
  game(`wait=1000;basicCooldown=1000;s.job=3;
    const id=skillData.findIndex(skill=>skill.key==='meteorRush'),trail=skillData.findIndex(skill=>skill.key==='meteorTrail');
    s.skillSets[s.skillSet]=[id,trail];cd[id]=100;
    const target=makeEnemy(hero.x+140,hero.y,500,'hood',0);mobs=[target];cast(id,target);step(.05);
    const currentDash=dash,effect=fx.find(e=>e.travel),pending=hitQueue.slice(),before=target.hp;
    startEncounter('dummy');step(.1);finishEncounter(false);`);
  assert.ok(game('dash===currentDash && fx.includes(effect) && pending.length===2 && pending.every(q=>hitQueue.includes(q))'));
  game('for(let i=0;i<4;i++)step(.05);const afterImpact=target.hp');
  assert.ok(game('afterImpact<before && dash===null'));
  game('for(let i=0;i<3;i++)step(.05)');
  assert.ok(game('target.hp<afterImpact'),'the linked wave still lands after the dash');
});

test('Meteor Rush in the boss room attacks without moving the boxer', () => {
  const game = freshGame({wave:21});
  game(`const id=skillData.findIndex(skill=>skill.key==='meteorRush'),from=hero.x;
    const boss=makeEnemy(from+100,hero.y,1000,'boss',0);mobs=[boss];cast(id,boss);`);
  assert.ok(game('boss.hp<boss.max && hero.x===from && dash===null'));
});

test('the early cooldown reduction applies only to the opening hunting skills in the ordinary field', () => {
  const game = freshGame();
  game(`const id=skillData.findIndex(skill=>skill.key==='meteorRush'),normal=skillData[id].period;
    const guard=skillData.findIndex(skill=>skill.key==='highGuard');`);
  assert.ok(game('skillCooldown(id)<normal && skillCooldown(guard)===skillData[guard].period'));
  game('s.wave=5');
  assert.ok(game('skillCooldown(id)<normal'));
  game('s.wave=6');
  assert.equal(game('skillCooldown(id)'),game('normal'));
  game('s.wave=1;field={};mode=\'trial\'');
  assert.equal(game('skillCooldown(id)'),game('normal'));
  game('field=null;s.stage=2');
  assert.equal(game('skillCooldown(id)'),game('normal'));
});

test('five-wave sections change positioning and attacks without changing wave size or elite rewards', () => {
  const game = freshGame();
  const result = Array.from(game(`[1, 5, 6, 10, 11, 15, 16, 20].map(wave => {
    s.wave=wave;mobs=[];startHuntWave();
    const section=waveHunt.band.hint,number=waveHunt.packs.length;
    let count=0,elites=0,spread=0,windup=0;
    for(let i=0;i<number;i++){
      Object.assign(hero,waveHunt.packs[i].anchor);tickHuntSpawns(1);tickHuntSpawns(1);tickHuntSpawns(1);
      count+=mobs.length;elites+=mobs.filter(m=>m.elite).length;
      if(i===0){
        const positions=mobs.map(m=>m.y);
        spread=Math.max(...positions)-Math.min(...positions);
        const enemy=mobs[1];enemy.x=hero.x+20;enemy.y=hero.y;advance(enemy,.01);windup=enemy.timer;
      }
      defeated+=mobs.length;mobs=[];
    }
    return [section,count,elites,spread,windup,number];
  })`), row => Array.from(row));
  assert.deepEqual(result.map(row => row[1]), [72, 88, 92, 108, 112, 128, 132, 148]);
  assert.deepEqual(result.map(row => row[2]), [0, 1, 0, 1, 0, 1, 0, 1]);
  for (let i = 0; i < result.length; i += 2) assert.equal(result[i][0], result[i + 1][0]);
  assert.equal(new Set(result.map(row => row[0])).size, 4);
  assert.deepEqual(result.map(row => row[5]),[3,3,3,3,4,4,4,4]);
  assert.ok(result[0][3] < result[2][3] * .7);
  assert.ok(result[4][4] < result[0][4]);
  assert.ok(result[6][4] > result[0][4]);
});

test('bonus encounters visit all four rewards per round and avoid repeats after loading a save', () => {
  const start = freshGame({rpg: {encounters: 4}});
  const spawnBonus = `rpg.surpriseIn = 0;updateRpg(.05);mobs.findLast(m => m.bonus)?.bonus`;
  start(showFirstPack);
  const firstRound = [start(spawnBonus), start(spawnBonus)];
  assert.notEqual(firstRound[0], 'event', 'respect the final reward of the old fixed cycle');

  const saved = JSON.parse(start('localStorage.getItem(key)'));
  const resumed = freshGame(saved, 113);
  resumed(showFirstPack);
  firstRound.push(resumed(spawnBonus), resumed(spawnBonus));
  const secondRound = Array.from({length: 4}, () => resumed(spawnBonus));
  assert.deepEqual([...new Set(firstRound)].sort(), ['event', 'forge', 'gold', 'skill']);
  assert.deepEqual([...new Set(secondRound)].sort(), ['event', 'forge', 'gold', 'skill']);
  assert.notEqual(secondRound[0], firstRound.at(-1));
  assert.notDeepEqual(secondRound, firstRound, 'shuffle each new round');
});

test('optional invasion warns, can be focused and released, and expires without resetting the wave', () => {
  const game = freshGame();
  game(showFirstPack+'defeated = 7;rpg.invasionIn = 0;updateRpg(.05)');
  assert.equal(game("$('invasionPrompt').hidden"), false);
  assert.equal(game("mobs.some(m => m.bonus === 'invader')"), false);
  game('updateRpg(5.01)');
  assert.equal(game("mobs.some(m => m.bonus === 'invader')"), false, 'automatic hunting ignores an unfocused invasion');
  game("$('invasionFocus').onclick();const attacker = mobs.find(m => m.bonus === 'invader');attacker.x = hero.x + 50;attacker.y = hero.y");
  assert.equal(game(`mobs.some(m => m.bonus === 'invader' && pickTarget(skillData.findIndex(s => s.key === 'overhand')) === m)`), true);
  game("$('invasionFocus').onclick()");
  assert.equal(game("mobs.some(m => m.bonus === 'invader')"), false);
  game("const previousMobs = mobs;updateRpg(45.01)");
  assert.equal(game("$('invasionPrompt').hidden"), true);
  assert.equal(game('defeated'), 7);
  assert.equal(game('s.wave'), 1);
  assert.equal(game('mobs === previousMobs'), true);
  assert.equal(game('paused'), false);
});

test('ignoring a focused invasion discards its pending attack and leaves ordinary enemies intact', () => {
  const game = freshGame();
  game(showFirstPack+"const ordinary = mobs.length;rpg.invasionIn = 0;updateRpg(.05);$('invasionFocus').onclick();updateRpg(5.01)");
  game("const attacker = mobs.find(m => m.bonus === 'invader');attacker.shot = {left: .01};const previousHp = hp");
  game("$('invasionIgnore').onclick();step(.05)");
  assert.equal(game("$('invasionPrompt').hidden"), true);
  assert.equal(game('mobs.length'), game('ordinary'));
  assert.equal(game('hp'), game('previousHp'));
  assert.equal(game('paused'), false);
});

test('invasion survives the next ordinary wave but cannot carry focus into a special challenge or boss', () => {
  const game = freshGame();
  game(showFirstPack+"rpg.invasionIn = 0;updateRpg(.05);updateRpg(5.01);$('invasionFocus').onclick()");
  assert.equal(game("mobs.some(m => m.bonus === 'invader')"), true);
  game('defeated = waveSize();step(.01);step(.3)');
  assert.equal(game('s.wave'), 2);
  assert.equal(game("mobs.some(m => m.bonus === 'invader')"), true);

  game("startEncounter('dungeon')");
  assert.equal(game("mobs.some(m => m.bonus === 'invader') || field.mobs.some(m => m.bonus === 'invader')"), false);
  assert.equal(game("$('invasionPrompt').hidden"), true);

  const nextGame = freshGame({wave: 20});
  nextGame(showFirstPack+"rpg.invasionIn = 0;updateRpg(.05);updateRpg(5.01);$('invasionFocus').onclick()");
  nextGame('defeated = waveSize();step(.01);step(.3)');
  assert.equal(nextGame('s.wave'), 21);
  assert.equal(nextGame("mobs.some(m => m.bonus === 'invader')"), false);
  assert.equal(nextGame("$('invasionPrompt').hidden"), true);
});

test('a field reward monster expires and never occupies an elite or chapter boss slot', () => {
  const game = freshGame({wave: 5});
  game("mobs.push(makeSpecial('event'));startHuntWave();waveHunt.index=waveHunt.packs.length-1;Object.assign(hero,currentHuntPack().anchor);tickHuntSpawns(.05)");
  assert.equal(game("mobs.filter(m => !m.bonus && m.elite).length"), 1);
  assert.equal(game("mobs.some(m => m.bonus === 'event' && m.elite)"), false);
  game("advance(mobs.find(m => m.bonus === 'event'), 41)");
  assert.equal(game("mobs.some(m => m.bonus === 'event' && m.hp > 0)"), false);

  const finalWave = freshGame({wave: 20});
  finalWave(showFirstPack+"mobs.push(makeSpecial('event'));defeated=waveSize();step(.05);step(.3)");
  assert.equal(finalWave('s.wave'), 21);
  assert.equal(finalWave("mobs.some(m => m.bonus)"), false);
  assert.equal(finalWave("mobs.some(m => m.type === 'boss')"), true);
});

test('a separate encounter pauses and restores the current pack and its reinforcement clock', () => {
  const game = freshGame();
  game(showFirstPack+"const current=waveHunt,previous=mobs.slice(),clock=waveHunt.spawnIn;startEncounter('dummy');step(.1)");
  assert.equal(game('mobs.length'),1);
  assert.equal(game('visibleHuntLeads(camera.x,camera.y).length'),0);
  assert.equal(game('waveHunt===current && waveHunt.spawnIn===clock'),true);
  game('finishEncounter(false)');
  assert.equal(game('mobs.length===previous.length && mobs.every((m,i)=>m===previous[i])'),true);
  game('tickHuntSpawns(1);tickHuntSpawns(1)');
  assert.equal(game('mobs.length'),game('currentHuntPack().count'));
});

test('each district uses its own fighters, an elite on wave 20 and its own chapter boss', () => {
 const game=freshGame();
 const assets=JSON.parse(fs.readFileSync(path.join(work,'assets/art/catalog.json'),'utf8')).assets;
 const initialPairs=[
  ['hood','school'],['districtCourier','districtPorter'],['districtCloak','districtMask'],['districtSteam','districtTin']
 ];
 const bosses=new Set();
 for(let chapter=1;chapter<=20;chapter++){
  const stage=1+(chapter-1)*5;
  game('s.stage='+stage+';s.wave=1;startHuntWave()');
  const expected=JSON.parse(game('JSON.stringify([...chapterStreet().fighters].sort())'));
  const sprites=JSON.parse(game('JSON.stringify([...new Set(currentHuntPack().enemies.map(mobSprite))].sort())'));
  if(chapter<=initialPairs.length)assert.deepEqual(expected,initialPairs[chapter-1]);
  assert.ok(expected.length>=2 && expected.every(id=>sprites.includes(id)));
  assert.ok(sprites.every(id=>assets[id]),'all fighters need runtime art in chapter '+chapter);
  game('s.wave=20;startHuntWave()');
  assert.equal(game("waveHunt.packs.at(-1).enemies[0].label"),game('chapterStreet().elite'));
  bosses.add(game('s.stage+=4;bossName()'));
 }
 assert.equal(bosses.size,20);
});

test('ordinary HP increases through all 2,000 waves and stage growth switches after the first two bosses', () => {
 const game=freshGame();
 const stages=JSON.parse(game(`JSON.stringify(Array.from({length:100},(_,index)=>{
  s.stage=index+1;
  const hp=Array.from({length:20},(_,w)=>{s.wave=w+1;return huntLife()});
  s.wave=bossWave;
  return {hp,ring:fieldEnemyLife(),gold:rewardScale()};
 }))`));
 let previous=0,gold=1;
 for(const [i,row] of stages.entries()){
  assert.ok(row.hp.every((value,w)=>value>(w?row.hp[w-1]:previous)),'health reset at stage '+(i+1));
  if(i<2)assert.ok(Math.abs(row.hp[0]-(i===0?20:24*1.38))<1e-8);
  assert.ok(Math.abs(row.ring/(previous||31.4)-([1,1.38][i]??1.15))<1e-8);
  assert.ok(Math.abs(row.gold/gold-([1,1.25][i]??1.16))<1e-8);
  assert.ok(Math.abs(row.hp.at(-1)/row.ring-1)<1e-8);
  previous=row.hp.at(-1);gold=row.gold;
 }
});

test('all 100 rings spawn at the advertised target with a district finale every fifth stage', () => {
 const game=freshGame();
 const assets=JSON.parse(fs.readFileSync(path.join(work,'assets/art/catalog.json'),'utf8')).assets;
 for(let stage=1;stage<=100;stage++){
  game('s.stage='+stage+';s.wave=bossWave;mobs=[];spawn()');
  const factor=stage<=2?1:stage===100?3.6:stage%5===0?2.65:1.55;
  const expected=game('huntLife()')*300*factor;
  assert.ok(Math.abs(game('mobs[0].max')/expected-1)<1e-8,'boss HP at '+stage);
  assert.equal(game('recommendedBossPower()'),Math.ceil(game('mobs[0].max')/24));
  if(stage%5===0){
   assert.ok(assets['bossDistrict'+stage/5]&&assets['portraitDistrict'+stage/5]);
   assert.ok(game('ringBoss().moves.length>=2 && ringBoss().moves.every(Boolean)'));
  }
 }
});
