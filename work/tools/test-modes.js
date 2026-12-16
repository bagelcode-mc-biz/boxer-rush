const assert = require('node:assert/strict');
const fs = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const core = fs.readFileSync(join(__dirname, '../topview.js'), 'utf8');
const rpgSource = fs.readFileSync(join(__dirname, '../rpg.js'), 'utf8');
const questSource = fs.readFileSync(join(__dirname, '../quests.js'), 'utf8');
const source = core.slice(0, core.indexOf("$('msg').textContent='전투 준비 중…';")) + '\n' + rpgSource + '\n' + questSource;
const hour = 3600000;
const now = Date.UTC(2026, 11, 1, 3);

function domNode() {
 const node = {
  append() {}, before() {}, after() {}, replaceWith() {}, replaceChildren() {}, remove() {},
  setAttribute() {}, querySelector: () => domNode(), querySelectorAll: () => [], closest: () => domNode(),
  getContext: () => ({}), classList: { add() {}, remove() {}, toggle() {} },
  add() {}, addEventListener() {}, style: { setProperty() {} }, dataset: {}, children: [],
  close() { this.open = false; }, showModal() { this.open = true; }
 };
 for (const edge of ['firstChild', 'lastChild']) Object.defineProperty(node, edge, { get: domNode });
 return node;
}

function boot(raw = {}, stored = new Map()) {
 const key = 'boxer-chapters-v2', ids = new Map();
 let clock = now;
 class FixedDate extends Date {
  constructor(...args) { super(...(args.length ? args : [clock])); }
  static now() { return clock; }
 }
 if (!stored.has(key)) stored.set(key, JSON.stringify({ stage: 1, wave: 1, level: 1, gold: 0, rpg: raw }));
 const math = Object.create(Math);
 math.random = () => .99;
 const context = vm.createContext({
  Date: FixedDate, Math: math, assets: {}, window: {}, history: { pushState() {} },
  location: { search: '' }, Option: class {}, performance: { now: () => 0 },
  localStorage: { getItem: name => stored.get(name), setItem: (name, value) => stored.set(name, value) },
  requestAnimationFrame() {}, setTimeout() {}, clearTimeout() {}, addEventListener() {},
  document: {
   querySelector: () => domNode(), querySelectorAll: () => [], createElement: domNode, addEventListener() {},
   getElementById(id) { if (!ids.has(id)) ids.set(id, domNode()); return ids.get(id); }
  }
 });
 vm.runInContext(source, context);
 return { run: code => vm.runInContext(code, context), stored, advanceClock: ms => { clock += ms; } };
}

function questData(game,expression) {
 return JSON.parse(game.run('JSON.stringify('+expression+')'));
}

test('the guide keeps pending training in late waves and quotes only the missing levels', () => {
 const {run}=boot();
 run(`Object.assign(s,{wave:19,level:6,gold:771});
   Object.assign(s.quests.guide.progress,{link:1,gear:1,dungeon:1,forge:1,slot:1})`);
 assert.match(run('fieldGoal().detail'),/가이드 07/);
 const quote=run(`const training=guideTraining(currentGuide());
  const amount=training.target-s.level;
  rankQuote(training.stat,amount)`);
 assert.equal(quote.count,19);
 assert.equal(quote.price,772);
 assert.equal(run("buyStat('level',amount)"),false);
 assert.equal(run("s.gold++;buyStat('level',amount)"),true);
 assert.ok(run("s.gold===0&&s.level===25&&currentGuide().id==='boss'"));
 assert.equal(run('fieldGoal().target'),'스킬 편성');
});

test('guide 12 addresses knockdowns, then wave clearing, then armor before the first attempt', () => {
 const {run}=boot();
 run(`s.stage=2;s.wave=13;s.level=25;
  for(const q of questDefs.guide.slice(0,-1))s.quests.guide.progress[q.id]=q.goal;
  s.skillSets[s.skillSet]=templateDeck('boss');huntDowns=2`);
 assert.equal(run('currentGuide().id'),'boss2');
 assert.equal(run('guideTraining(currentGuide()).stat.key'),'health');
 assert.match(run('fieldGoal().title'),/체력/);
 assert.equal(run('s.health=25;guideTraining(currentGuide()).stat.key'),'defense');
 assert.match(run('huntDowns=0;fieldGoal().title'),/사냥 조합/);
 assert.equal(run('s.wave=18;fieldGoal().target'),'스킬 편성');
 assert.equal(run('bossRecommendation().preset'),'bossArmor');
 const keys=run('templateDeck(bossRecommendation().preset).map(id=>skillData[id]?.key)');
 assert.ok(keys.includes('bodyBlow')&&keys.includes('uppercut'));
 assert.equal(run('recommendedBossPower()'),542);
});

test('guide credits later objectives early but pays only the completed prefix, once', () => {
 const game=boot();
 assert.equal(game.run('currentLinks().pairs.length'),3);
 assert.equal(game.run("questRows('guide')[1].progress"),0);
 game.run("s.level=6;questEvent('gear');questEvent('dungeon')");
 const rows=questData(game,"questRows('guide')");
 assert.deepEqual(rows.map(row=>row.id),['attack','link','dungeon','forge','gear','slot','power','boss','job','rare','upgrade','boss2']);
 assert.ok(rows[0].ready&&!rows[1].locked&&rows[2].locked&&!rows[2].ready);
 assert.equal(rows[2].progress,1);
 assert.equal(game.run("claimQuests('guide').gold"),50);
 assert.equal(game.run("claimQuests('guide')"),null);
 game.run("questEvent('link')");
 assert.deepEqual(questData(game,"claimQuests('guide')"),{gold:50,material:10,rubies:0});
 assert.equal(game.run('currentGuide().id'),'forge');
 game.run("questEvent('forge')");
 assert.deepEqual(questData(game,"claimQuests('guide')"),{gold:50,material:20,rubies:0});
 const next=boot({},game.stored);
 assert.equal(next.run("claimQuests('guide')"),null);
 assert.equal(next.run('s.gold'),150);
 assert.equal(next.run("questRows('guide').filter(row=>row.claimed).length"),5);
 assert.equal(next.run('rpg.forgeStones'),0);
});

test('the first craft teaches equipping without auto-equipping the result',()=>{
 const game=boot({firstLink:true});
 game.run("s.level=6;s.handTutorial={gear:null};startEncounter('dungeon');finishEncounter(true);startForgeCraft(1);finishForgeCraft()");
 assert.equal(game.run('currentGuide().id'),'gear');
 assert.equal(game.run("questRows('guide')[4].progress"),0);
 const reloaded=boot({},game.stored);
 assert.ok(reloaded.run('valid(s.handTutorial.gear)&&s.owned.includes(s.handTutorial.gear)'));
 reloaded.run("equipOwnedGear(s.handTutorial.gear)");
 assert.equal(reloaded.run("questRows('guide')[4].progress"),1);
 assert.equal(reloaded.run('currentGuide().id'),'slot');
});

test('saves from the original guide keep previously claimed gear when objectives move',()=>{
 const original=boot();
 original.run("s.quests.guide.claimed=['attack','link','gear'];save()");
 const game=boot({},original.stored);
 assert.equal(game.run('currentGuide().id'),'dungeon');
 assert.equal(game.run("claimQuests('guide')"),null);
 game.run("questEvent('dungeon');questEvent('forge')");
 assert.deepEqual(questData(game,"claimQuests('guide')"),{gold:0,material:30,rubies:0});
 assert.equal(game.run('currentGuide().id'),'slot');
});

test('existing saves use lifetime records without inventing daily or weekly completions', () => {
 const game=boot({maxStage:3,forgeCrafts:4,slotLevels:[1],skillLevels:[2],dungeonForgeClaims:1});
 const guide=questData(game,"questRows('guide')");
 assert.ok(guide.slice(0,5).every(row=>row.ready));
 for(const id of ['dungeon','forge','slot','rare','upgrade','boss','boss2']){
  const row=guide.find(item=>item.id===id);
  assert.equal(row.progress,row.goal,id);
 }
 assert.equal(game.run("questRows('daily').concat(questRows('weekly')).some(row=>row.progress>0)"),false);
 assert.equal(game.run("claimQuests('guide').gold>=150"),true);
 assert.equal(boot({},game.stored).run("claimQuests('guide')"),null);
});

test('first five objectives pay 150 gold and 30 metal and survive a run reset', () => {
 const game=boot({firstLink:true,dungeonForgeClaims:1,forgeCrafts:1});
 game.run('s.level=25;s.owned=[0];s.worn[0]=0');
 assert.deepEqual(questData(game,"claimQuests('guide')"),{gold:150,material:30,rubies:0});
 game.run('s.level=25;s.stage=20;rpg.runMax=20;prestigeConfirm=Date.now();doPrestige()');
 assert.equal(game.run('s.level'),1);
 assert.equal(game.run('rpg.prestigeCount'),1);
 const again=boot({},game.stored);
 assert.equal(again.run("questRows('guide').find(row=>row.id==='power').progress"),25);
 assert.equal(again.run("claimQuests('guide')"),null);
});

test('KST midnight resets daily counts and Monday resets weekly counts before claims', () => {
 const game=boot();
 game.run("questEvent('train',10);questEvent('dungeon');questEvent('raid')");
 assert.equal(game.run("questRows('daily').filter(row=>row.ready).length"),2);
 game.run("claimQuests('daily')");
 game.advanceClock(12*hour-1); // Tuesday 23:59:59.999 in Seoul
 assert.equal(game.run("questRows('daily').filter(row=>row.claimed).length"),2);
 game.run("questEvent('kill',300)");
 assert.equal(game.run("questRows('daily')[0].ready"),true);
 game.advanceClock(1);
 assert.equal(game.run("claimQuests('daily')"),null);
 assert.equal(game.run("questRows('weekly')[0].progress"),300);
 game.run("questEvent('dungeon')");
 assert.equal(game.run("questRows('daily').filter(row=>row.ready).length"),1);
 assert.equal(game.run("questRows('weekly').find(row=>row.id==='dungeon').progress"),2);
 game.advanceClock(5*24*hour-1); // Sunday 23:59:59.999
 assert.ok(game.run("questRows('weekly').find(row=>row.id==='raid').ready"));
 game.advanceClock(1);
 assert.equal(game.run("claimQuests('weekly')"),null);
 assert.equal(game.run("questRows('weekly').some(row=>row.progress!==0)"),false);
});

test('quests count successful actions only, including bulk training and completed forge batches', () => {
 const game=boot({forgeStones:50});
 game.run("buyStat('level',10);startForgeCraft(10);startEncounter('dungeon');finishEncounter(false)");
 assert.deepEqual(questData(game,"questRows('daily').map(row=>row.progress)"),[0,0,0,0]);
 game.run("s.gold=1000;buyStat('level',10);startEncounter('dungeon');finishEncounter(true);finishEncounter(true)");
 assert.equal(game.run("finishForgeCraft().length"),11,'ten crafts plus the first rare bonus');
 assert.deepEqual(questData(game,"questRows('daily').map(row=>row.progress)"),[0,10,1,1]);
 assert.deepEqual(questData(game,"questRows('weekly').map(row=>row.progress)"),[0,1,0,10]);
 assert.equal(game.run('s.quests.weekly.progress.forge'),10,'the free rare bonus is not a craft');
 assert.equal(game.run("questRows('guide').find(row=>row.id==='rare').progress"),4);
 assert.equal(game.run("questRows('guide').find(row=>row.id==='link').progress"),0);
 game.run("const starter=equipped();s.skillSets[s.skillSet]=templateDeck('hunt');rememberPracticeLink(starter)");
 assert.ok(game.run("questRows('guide')[1].ready"));
});

test('ten finished crafts update both periods, and repeat claims preserve their remainder', () => {
 const game=boot();
 game.run("questEvent('forge',10);questEvent('kill',1250);questEvent('boss',7)");
 assert.equal(game.run("questRows('daily').find(row=>row.id==='forge').units"),1);
 assert.equal(game.run("questRows('weekly').find(row=>row.id==='forge').progress"),10);
 assert.equal(game.run("questRows('weekly').find(row=>row.id==='kill').progress"),1250);
 const rows=questData(game,"questRows('repeat')");
 assert.deepEqual(rows.map(row=>row.units),[2,2]);
 const balance={gold:game.run('s.gold'),material:game.run('s.material'),rubies:game.run('rpg.rubies')};
 const paid=questData(game,"claimQuests('repeat')");
 for(const currency of Object.keys(balance)){
  assert.equal(paid[currency],rows.reduce((sum,row)=>sum+(row.reward[currency]||0)*row.units,0));
  assert.equal(game.run((currency==='rubies'?'rpg':'s')+'.'+currency),balance[currency]+paid[currency]);
 }
 const again=boot({},game.stored);
 assert.equal(again.run("claimQuests('repeat')"),null);
 assert.deepEqual(questData(again,"questRows('repeat').map(row=>row.progress)"),[250,1]);
 again.advanceClock(7*24*hour);
 again.run("questEvent('kill',250)");
 assert.equal(again.run("questRows('repeat')[0].units"),1);
});

test('the material dungeon grants forge stones only for a clear and persists them once', () => {
 const game = boot();
 assert.equal(game.run('rpg.forgeStones'), 0);
 game.run("startEncounter('dungeon');finishEncounter(false)");
 assert.equal(game.run('rpg.forgeStones'), 0);
 game.run("startEncounter('dungeon');finishEncounter(true);finishEncounter(true)");
 assert.equal(game.run('rpg.forgeStones'), 10);
 assert.equal(game.run('s.material'), 150);
 assert.match(game.run("$('resultText').textContent"), /제련석 \+10/);
 assert.equal(boot({}, game.stored).run('rpg.forgeStones'), 10);
});

test('the third material dungeon clear still pays materials after the chapter forge quota is used', () => {
 const game = boot();
 game.run("startEncounter('dungeon');finishEncounter(false);startEncounter('dungeon');finishEncounter(true);startEncounter('dungeon');finishEncounter(true)");
 const reloaded = boot({}, game.stored);
 reloaded.run("startEncounter('dungeon');finishEncounter(true)");
 assert.equal(reloaded.run('rpg.forgeStones'), 20);
 assert.equal(reloaded.run('s.material'), 450);
 assert.match(reloaded.run("$('resultText').textContent"), /다음 챕터/);
});

test('forging spends only forge stones and sends crafted gear to the bag without equipping it', () => {
 const game = boot({forgeStones:4});
 assert.equal(game.run('startForgeCraft(1)'), null);
 assert.equal(game.run('rpg.forgeStones'), 4);
 game.run('rpg.forgeStones=5; s.material=900; Math.random=()=>0');
 game.run('startForgeCraft(1)');
 assert.equal(game.run('s.owned.includes(0)'), false);
 assert.equal(game.run('rpg.forgeCrafts'), 0);
 const craft = JSON.parse(game.run('JSON.stringify(finishForgeCraft())'));
 assert.equal(craft.length, 1);
 assert.equal(craft[0].item.id, 0);
 assert.equal(game.run('s.owned.includes(0) && s.worn[0]===null'), true);
 assert.equal(game.run('rpg.forgeStones'), 0);
 assert.equal(game.run('s.material'), 900);
 const saved = boot({}, game.stored);
 assert.equal(saved.run('s.owned.includes(0) && s.worn[0]===null && rpg.forgeCrafts===1'), true);
 assert.equal(saved.run('rpg.forgeLastResults[0].id'), 0);
 saved.run('rpg.forgeStones=5;Math.random=()=>0');
 assert.equal(saved.run('startForgeCraft(1);finishForgeCraft()[0].duplicate'), true);
 assert.equal(saved.run('s.material'), 902);
});

test('a pending candidate survives reload and one successful refinement preserves its equipment slot', () => {
 const game = boot({forgeStones:9});
 game.run('Math.random=()=>0;startForgeCraft(1)');
 assert.equal(game.run('rpg.forgeStones'), 4);
 assert.equal(game.run('startForgeCraft(1)'), null);
 const saved = boot({}, game.stored);
 assert.equal(saved.run('rpg.forgeDraft.items[0].id'), 0);
 assert.equal(saved.run("Math.random=()=>0;refineForgeItem(0)"), 'success');
 assert.equal(saved.run('rpg.forgeStones'), 2);
 assert.equal(saved.run('rpg.forgeDraft.items[0].id'), 2);
 const refined = boot({}, game.stored);
 assert.equal(refined.run('refineForgeItem(0)'), null);
 assert.equal(refined.run('rpg.forgeStones'), 2);
 assert.equal(refined.run('finishForgeCraft()[0].item.id'), 2);
 assert.equal(refined.run('finishForgeCraft().length'), 0);
 assert.equal(refined.run('rpg.forgeLastResults[0].refinement'), 'success');
});

test('failed refinement keeps the candidate and never charges more than once', () => {
 const game = boot({forgeStones:9});
 game.run('Math.random=()=>0;startForgeCraft(1)');
 assert.equal(game.run("Math.random=()=>.99;refineForgeItem(0)"), 'failed');
 assert.equal(game.run('rpg.forgeDraft.items[0].id'), 0);
 assert.equal(game.run('refineForgeItem(0)'), null);
 assert.equal(game.run('rpg.forgeStones'), 2);
 assert.equal(game.run('finishForgeCraft()[0].item.grade'), 0);
 const capped = boot({forgeStones:7});
 capped.run('Math.random=()=>.99;startForgeCraft(1)');
 assert.equal(capped.run('refineForgeItem(0)'), null);
 assert.equal(capped.run('rpg.forgeStones'), 2);
});

test('the first rare unlock awards an extra rare item exactly once, including older eligible saves', () => {
 for(const crafts of [3,4]){
  const game = boot({forgeStones:10,forgeCrafts:crafts});
  game.run('Math.random=()=>0;startForgeCraft(1)');
  assert.equal(game.run('rpg.forgeRareRewardClaimed'), false);
  assert.equal(game.run('finishForgeCraft().filter(result=>result.bonus&&result.item.grade===2).length'), 1);
  assert.equal(game.run('rpg.forgeCrafts'), crafts+1);
  assert.equal(game.run('finishForgeCraft().length'), 0);
  const saved = boot({}, game.stored);
  assert.equal(saved.run('rpg.forgeRareRewardClaimed'), true);
  assert.equal(saved.run('rpg.forgeLastResults.filter(result=>result.bonus).length'), 1);
  assert.equal(saved.run('Math.random=()=>0;startForgeCraft(1);finishForgeCraft().filter(result=>result.bonus).length'), 0);
 }
});

test('a batch uses the unlocked odds for each craft when its forge level advances mid-batch', () => {
 const game = boot({forgeStones:50,forgeCrafts:3});
 const result = JSON.parse(game.run(`(() => {
  const rolls=[.9999,0,.9999,.9999];Math.random=()=>rolls.shift()??0;
  startForgeCraft(10);
  const items=finishForgeCraft();
  return JSON.stringify({items:items.filter(result=>!result.bonus).map(({item})=>[item.grade,item.slot]),bonus:items.filter(result=>result.bonus).length,
   level:forgeLevel(),balance:rpg.forgeStones,count:rpg.forgeCrafts});
 })()`));
 assert.equal(result.items.length, 10);
 assert.equal(result.bonus, 1);
 assert.deepEqual(result.items.slice(0,2), [[1,0],[2,6]]);
 assert.equal(result.level, 3);
 assert.equal(result.balance, 0);
 assert.equal(result.count, 13);
});

test('forge odds sum to 100% and high grades open and improve across levels', () => {
 const game = boot();
 const rows = JSON.parse(game.run('JSON.stringify(Array.from({length:10},(_,i)=>forgeOdds(i+1)))'));
 assert.deepEqual(rows.map(row=>row.filter(Boolean).length), [2,3,4,5,6,7,8,9,9,9]);
 for (const [index,row] of rows.entries()) {
  assert.equal(row.reduce((sum,weight)=>sum+weight,0), 10000);
  if(index) for(let grade=2;grade<row.length;grade++) assert.ok(row[grade]>=rows[index-1][grade]);
 }
 assert.ok(rows[9][8]>rows[8][8]);
});

test('a legacy ticket balance recharges hourly to eight and a full balance begins its next hour on spend', () => {
 const game = boot({ tickets: 0, ticketAt: now - 12 * hour });
 assert.equal(game.run('rpg.tickets'), 8);
 game.advanceClock(hour / 2);
 game.run("startEncounter('trial')");
 assert.equal(game.run('rpg.tickets'), 7);
 game.advanceClock(hour - 1);
 game.run('resetDaily()');
 assert.equal(game.run('rpg.tickets'), 7);
 game.advanceClock(1);
 game.run('resetDaily()');
 assert.equal(game.run('rpg.tickets'), 8);
});

test('a reload refunds a spent trial ticket once and keeps the fractional refill time', () => {
 const game = boot({ tickets: 4, ticketAt: now - hour / 2 });
 game.run("startEncounter('trial')");
 assert.equal(game.run('rpg.tickets'), 3);
 const reloaded = boot({}, game.stored);
 assert.equal(reloaded.run('rpg.tickets'), 4);
 const reloadedAgain = boot({}, game.stored);
 assert.equal(reloadedAgain.run('rpg.tickets'), 4);
 reloadedAgain.advanceClock(hour / 2);
 reloadedAgain.run('resetDaily()');
 assert.equal(reloadedAgain.run('rpg.tickets'), 5);
});

test('trial measures the same enemy for 30 seconds across chapters and clears carry-over buffs', () => {
 const trial = stage => {
  const game = boot();
  game.run(`s.stage=${stage};s.wave=20;fever=5;awaken=4;startEncounter('trial')`);
  assert.equal(game.run('encounterRemaining'), 30);
  assert.equal(game.run('fever+awaken'), 0);
  const profile = game.run('JSON.stringify([mobs[0].skin,mobs[0].ai,mobs[0].hp,mobs[0].phase,mobs[0].style,mobs[0].hand])');
  game.run('for(let i=0;i<580;i++)step(.05)');
  assert.equal(game.run('mode'), 'trial');
  const score = game.run('trialDamage');
  assert.ok(score > 0);
  game.run('for(let i=0;i<21;i++)step(.05)');
  assert.equal(game.run('mode'), 'field');
  return { profile, score, tokens: game.run('rpg.tokens') };
 };
 assert.deepEqual(trial(1), trial(2));
});

test('the standard benchmark preserves legacy records and reports previous best, change and next reward', () => {
 const game = boot({ trialBest: 50000 });
 game.run("startEncounter('trial');trialDamage=2000;updateRpg(30)");
 assert.equal(game.run('rpg.trialBest'), 50000);
 const first = game.run("$('resultText').textContent");
 assert.match(first, /2,000/);
 assert.match(first, /첫 기록/);
 assert.match(first, /2,500/);
 game.run("startEncounter('trial');trialDamage=2500;updateRpg(30)");
 const second = game.run("$('resultText').textContent");
 assert.match(second, /이전 최고 2,000/);
 assert.match(second, /\+25%/);
 assert.match(second, /5,000/);
 assert.equal(game.run('rpg.tokens'), 10);
 game.run("finishEncounter(true);$('resultClose').onclick()");
 assert.equal(game.run('rpg.tokens'), 10);
});

test('a forfeited trial reports partial damage and cannot award or replace a complete record', () => {
 const game = boot();
 game.run("startEncounter('trial');trialDamage=2000;updateRpg(30)");
 const tokens = game.run('rpg.tokens');
 game.run("startEncounter('trial');trialDamage=9000;finishEncounter(false)");
 assert.match(game.run("$('resultText').textContent"), /중단 피해 9,000/);
 assert.equal(game.run('rpg.tokens'), tokens);
 assert.equal(game.run('rpg.tickets'), 1);
 game.run("startEncounter('trial');trialDamage=2500;updateRpg(30)");
 assert.match(game.run("$('resultText').textContent"), /이전 최고 2,000/);
});

test('raid guard intercepts a charge with a cooldown; opener creates a player-consumable opening', () => {
 const game = boot();
 game.run("startEncounter('raid');for(let i=0;i<40;i++)step(.05)");
 assert.match(game.run("$('encounterNotice').textContent"), /돌진 차단/);
 assert.equal(game.run('companions[1].openings'),1,'the opening follows the initial block immediately');
 assert.ok(game.run('mobs[0].raidOpening && mobs[0].open > 0'));
 const charge = `
  const boss=mobs[0];
  boss.x=hero.x-1;boss.y=hero.y;
  boss.charge={phase:'dash',left:.25,x:boss.x,y:boss.y,dx:1,dy:0,length:100};
  specialAi(boss,.005,1,1,0)
 `;
 const hp = game.run('hp');
 game.run(`{${charge}}`);
 assert.ok(game.run('hp') < hp);
 game.run(`
  const boss=mobs[0];
  time+=12;boss.charge=null;boss.state='recover';boss.open=0;
  boss.x=hero.x+40;boss.y=hero.y;updateRpg(.01);
 `);
 assert.ok(game.run('mobs[0].open') > 0);
 const before = game.run('mobs[0].hp');
 game.run("strike(mobs[0],3,{id:skillData.findIndex(x=>x.key==='uppercut')})");
 assert.ok(before - game.run('mobs[0].hp') >= 90);
 game.run('finishEncounter(false)');
 const text = game.run("$('resultText').textContent");
 assert.match(text, /돌진 차단 1회/);
 assert.match(text, /빈틈 유도 2회\n내 피니시 1회/);
});

test('raid entry quotas and currencies retain the free and pass test values', () => {
 const game = boot({ rubies: 1500 });
 assert.equal(game.run('freeRaids()'), 3);
 assert.equal(game.run('extraRaidLimit()'), 5);
 game.run("startEncounter('raid');finishEncounter(false);startEncounter('raid',true);finishEncounter(false)");
 assert.equal(game.run('rpg.rubies'), 1400);
 assert.equal(game.run('freeRaids()'), 2);
 assert.equal(game.run('rpg.raidExtra'), 1);
 game.run('rpg.passUntil=Date.now()+86400000');
 assert.equal(game.run('freeRaids()'), 4);
 assert.equal(game.run('extraRaidLimit()'), 8);
});

test('a trial cannot complete early, and zero tickets still leave the free dummy available', () => {
 const game = boot({ tickets: 1 });
 game.run("startEncounter('trial');trialDamage=2000;finishEncounter(true)");
 assert.equal(game.run("$('resultTitle').textContent"), '한계 돌파 종료');
 assert.equal(game.run('rpg.tokens'), 0);
 game.run("startEncounter('trial')");
 assert.equal(game.run('mode'), 'field');
 game.run("startEncounter('dummy')");
 assert.equal(game.run('mode'), 'dummy');
 assert.equal(game.run('rpg.tickets'), 0);
});

test('the starting deck with its first installed link can win a raid and receive rewards once', () => {
 const game = boot();
 game.run("equipped()[1]=skillData.findIndex(skill=>skill.key==='sweepMastery')");
 game.run("startEncounter('raid');for(let i=0;i<1801&&mode==='raid';i++)step(.05)");
 assert.equal(game.run("$('resultTitle').textContent"), '파티 레이드 완료');
 assert.match(game.run("$('resultText').textContent"), /돌진 차단 1회/);
 assert.equal(game.run('rpg.rubies'), 320);
 assert.equal(game.run('freeRaids()'), 2);
 game.run('finishEncounter(true)');
 assert.equal(game.run('rpg.rubies'), 320);
});

test('legacy loot, summon tickets and gear parts settle once while selected gear and a draft survive reload', () => {
 const key='boxer-chapters-v2';
 const stored=new Map([[key,JSON.stringify({
  stage:3,wave:1,level:25,gold:555,store:{tickets:3,pulls:[9,7,6]},pending:[2,0,9999],
  owned:[0],worn:[0],material:6,rpg:{gearShards:21,forgeStones:7,slotLevels:[3],forgeCrafts:2,
   forgeDraft:{items:[{id:21,maxGrade:1,refinement:'failed'}]}}
 })]]);
 for(let i=0;i<2;i++){
  const {run}=boot({},stored);
  assert.deepEqual(JSON.parse(run('JSON.stringify(s.owned)')),[0,2]);
  assert.equal(run('s.worn[0]'),0);
  assert.equal(run('s.material'),8);
  assert.equal(run('rpg.forgeStones'),7+15+6);
  assert.equal(run('rpg.forgeDraft.items[0].id'),21);
  assert.equal(run('rpg.slotLevels[0]'),3);
  assert.ok(run("!('gearShards' in rpg)&&!('tickets' in s.store)&&!('pending' in s)"));
 }
});

test('hunting, chapter boss, dungeon and raid pay resources without giving any equipment', () => {
 const {run}=boot();
 run("Math.random=()=>0;for(let i=0;i<120;i++)rewardKill({type:'hood'});rewardKill({type:'boss'})");
 assert.equal(run('s.material'),242,'12% and 6.5% independent metal rolls must both be kept');
 run("rewardKill(makeSpecial('skill'));startEncounter('dungeon');rewardKill({type:'school'});finishEncounter(true)");
 assert.equal(run('rpg.forgeStones'),10);
 run("startEncounter('raid');finishEncounter(true);finishEncounter(true)");
 assert.equal(run('rpg.forgeStones'),15);
 assert.equal(run('rpg.rubies'),320);
 assert.equal(run('s.owned.length'),0);
 assert.equal(run('rpg.forgeCrafts'),0);
});

test('daily stones use highest stage, do not backfill missed days and survive prestige, reload and clock rollback', () => {
 const game=boot({maxStage:7,runMax:21,passUntil:now+13*hour});
 const {run}=game;
 assert.equal(run('rpg.forgeStones'),0);
 run('doPrestige();doPrestige()');
 assert.equal(run('s.stage'),1);
 assert.equal(run('rpg.maxStage'),21);
 assert.equal(run('nextDailyStones()'),15);
 game.advanceClock(12*hour-1);run('resetDaily()');
 assert.equal(run('rpg.forgeStones'),0);
 game.advanceClock(1);run('resetDaily();resetDaily()');
 assert.equal(run('rpg.forgeStones'),15);
 assert.equal(run('nextDailyStones()'),10);
 const reloaded=boot({},game.stored);
 reloaded.advanceClock(12*hour);reloaded.run('resetDaily()');
 assert.equal(reloaded.run('rpg.forgeStones'),15);
 reloaded.advanceClock(7*24*hour);reloaded.run('resetDaily()');
 assert.equal(reloaded.run('rpg.forgeStones'),25);
});

test('daily stones increase through 1-5 while dungeon bundles use the district at entry', () => {
 for(const [stage,metal,shards,daily] of [
  [1,150,3,5],[2,150,3,6],[3,150,3,7],[4,150,3,8],[5,150,3,10],
  [6,180,3,10],[10,180,3,10],[11,210,4,10],[16,240,4,10],[21,270,5,10],
  [26,330,6,10],[51,510,10,10],[76,690,13,10],[100,810,15,10]
 ]){
  const {run}=boot();
  run('s.stage='+stage+';rpg.maxStage=s.stage;s.material=0;rpg.shards.fill(0)');
  assert.equal(run('nextDailyStones()'),daily);
  run("startEncounter('dungeon');s.stage=s.stage===100?1:s.stage+1;finishEncounter(true)");
  assert.equal(run('s.material'),metal);
  assert.equal(run('rpg.shards.reduce((a,b)=>a+b,0)'),shards);
  assert.equal(run('rpg.forgeStones'),10);
 }
});

test('legacy progress preserves the wave, unlocks, earned items and current district claims on repeated loads', () => {
 const stored=new Map([['boxer-chapters-v2',JSON.stringify({
  stage:5,wave:8,level:52,health:42,job:2,gold:720,owned:[3],worn:[3],
  store:{growthPass:true,growthClaimed:3},rpg:{maxStage:17,runMax:5,forgeStones:29,
   forgeCrafts:4,forgeRareRewardClaimed:true,dungeonForgeClaims:1,prestigePoints:11}
 })]]);
 for(let i=0;i<2;i++){
  const game=boot({},stored);
  assert.deepEqual(questData(game,'[stageLabel(),s.wave,s.gold,s.level,s.health,s.job,s.worn[0]]'),
   ['1-5',8,720,52,42,2,3]);
  assert.deepEqual(questData(game,'[rpg.clearedStage,rpg.legacyBest,rpg.maxStage,rpg.runMax,rpg.prestigePoints]'),
   [16,17,17,5,11]);
  assert.deepEqual(questData(game,'[s.store.growthPass,s.store.growthClaimed,growthReached(),rpg.forgeStones,rpg.dungeonForgeClaims]'),
   [true,3,5,29,1]);
  assert.ok(game.run("rpg.forgeRareRewardClaimed&&skillOpen(skillData.findIndex(skill=>skill.key==='championRound'))"));
  assert.deepEqual(questData(game,'bossLoot()'),{stones:0,rubies:0});
 }
});

test('legacy saves above the cap keep the high-water mark without reopening the final reward', () => {
 const stored=new Map([['boxer-chapters-v2',JSON.stringify({
  stage:104,wave:2,level:300,gold:7,rpg:{maxStage:112,forgeStones:18,rubies:5}
 })]]);
 for(let i=0;i<2;i++){
  const game=boot({},stored);
  assert.deepEqual(questData(game,'[stageLabel(),s.wave,s.campaignComplete,rpg.legacyBest,rpg.clearedStage]'),
   ['20-5',20,true,112,100]);
  game.run('challengeBoss();defeated=waveSize();step(.05)');
  assert.deepEqual(questData(game,'[s.stage,s.wave,rpg.forgeStones,rpg.rubies]'),[100,20,18,5]);
 }
});

// Fill only the kill counter for ordinary waves. The actual stage transitions, boss
// spawns, combat, quests, loot and persistence all run through the game loop.
const advanceToRing=`(()=>{
 const waves=[];
 while(s.wave<=ordinaryWaves&&waves.length<21){
  waves.push(s.wave);
  wait=1;defeated=waveSize();step(.05);
 }
 return waves;
})()`;
const beatBoss='for(let i=0;i<700&&s.wave===bossWave;i++)step(.05)';
const twentyWaves=Array.from({length:20},(_,i)=>i+1);

test('100 new stages require all 2,000 waves and pay exactly 815 boss stones plus 400 dungeon stones', () => {
 const game=boot();
 const {run}=game;
 run('s.health=s.level=450;hp=maxHp()');
 let stones=0,rubies=300;
 for(let i=1;i<=100;i++){
  const chapter=Math.ceil(i/5),number=(i-1)%5+1;
  assert.deepEqual(questData(game,'[s.stage,s.wave,stageLabel(),isChapterBoss(),rpg.clearedStage]'),
   [i,1,chapter+'-'+number,number===5,i-1]);
  if(number===1){
   assert.equal(run('rpg.dungeonForgeClaims'),0);
   run("for(let j=0;j<3;j++){startEncounter('dungeon');finishEncounter(true)}");
   stones+=20;
  }
  assert.equal(run('rpg.dungeonForgeClaims'),2);
  assert.deepEqual(questData(game,advanceToRing),twentyWaves,'first clear at stage '+i);
  assert.equal(run('s.wave'),21);
  const reward=i===1||number===5?20:5;
  assert.deepEqual(questData(game,'bossLoot()'),{stones:reward,rubies:number===5?15:0});
  run(beatBoss);
  stones+=reward;
  if(number===5)rubies+=15;
  assert.deepEqual(questData(game,'[rpg.clearedStage,rpg.forgeStones,rpg.rubies,s.campaignComplete,s.lastBossReport.result]'),
   [i,stones,rubies,i===100,'격파'],'victory at stage '+i);
 }
 const resumed=boot({},game.stored);
 resumed.run('challengeBoss();for(let i=0;i<4;i++){wait=1;defeated=waveSize();step(.05)}');
 assert.deepEqual(questData(resumed,'[stageLabel(),s.wave,s.campaignComplete,rpg.maxStage,rpg.runMax,rpg.clearedStage]'),
  ['20-5',20,true,100,100,100]);
 assert.deepEqual(questData(resumed,'[rpg.forgeStones,rpg.rubies,s.owned.length,s.quests.repeat.progress.boss]'),
  [1215,600,0,100]);
 assert.equal(resumed.run('canRetryBoss()'),false);
 resumed.run('doPrestige();doPrestige()');
 assert.deepEqual(questData(resumed,'[stageLabel(),s.wave,s.campaignComplete,rpg.maxStage,rpg.runMax,rpg.clearedStage]'),
  ['1-1',1,false,100,1,100]);
 assert.equal(resumed.run('rpg.dungeonForgeClaims'),2);
});

test('after a prestige only previously cleared stages allow skips, without repeating first-clear rewards', () => {
 const game=boot({maxStage:20,runMax:20,dungeonForgeClaims:2});
 const {run}=game;
 assert.equal(run('prestigeGain()'),11);
 run('doPrestige();doPrestige();s.level=s.health=250;hp=maxHp()');
 run("startEncounter('dungeon');finishEncounter(true)");
 for(let index=1;index<20;index++){
  assert.equal(run('s.stage'),index);
  assert.deepEqual(questData(game,advanceToRing),[1,6,11,16,20]);
  run(beatBoss);
  assert.deepEqual(questData(game,'[rpg.forgeStones,rpg.rubies,rpg.clearedStage]'),[0,300,19]);
 }
 assert.equal(run('stageLabel()'),'4-5');
 assert.deepEqual(questData(game,advanceToRing),twentyWaves);
 run(beatBoss);
 assert.deepEqual(questData(game,'[stageLabel(),rpg.forgeStones,rpg.rubies,rpg.clearedStage]'),['5-1',20,315,20]);
});
