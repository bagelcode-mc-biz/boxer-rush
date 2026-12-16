const assert = require('node:assert/strict');
const test = require('node:test');
const {freshGame} = require('./field-harness.cjs');

const read = (game, expression) => JSON.parse(game('JSON.stringify('+expression+')'));

test('both combat curves preserve the tutorial and interpolate fixed tiers to three significant figures', () => {
  const game = freshGame();
  const rows = read(game, `dungeonTiers.dungeon.map(({life,hit},i)=>
    [life,dungeonTiers.raid[i].life,hit,dungeonTiers.raid[i].hit])`);
  assert.deepEqual(rows.slice(0,3), [
    [20,1600,1,1], [140,5600,1.5,1.5], [520,24000,2.4,2.4],
  ]);
  assert.deepEqual(rows[21], [90400000,2780000000,176000,97400]);
  assert.deepEqual(rows[37], [5910000000000,22600000000000,300000000,111000000]);
  assert.deepEqual(read(game, 'dungeonTiers.dungeon.slice(0,3).map(row=>row.packs[1])'),
    [[-62,-102],[-52,-86],[-35,-106]]);
  assert.deepEqual(read(game, 'dungeonTiers.dungeon.map((_,i)=>i+1).filter(isBreakthrough)'),
    [5,10,15,20,25,30,35,40]);
  assert.equal(game('isBreakthrough(0)'),false);
});

test('appending a combat anchor extends both ladders without rebalancing earlier fights', () => {
  const game = freshGame();
  game('const extended=buildDungeonTiers([...dungeonAnchors,[45,8e14,9e14,5e9,3e9]])');
  for(const kind of ['dungeon','raid']){
    assert.equal(game(`extended.${kind}.length`),45);
    assert.deepEqual(read(game,`extended.${kind}.slice(0,40)`),read(game,`dungeonTiers.${kind}`));
  }
  assert.deepEqual(read(game,'[extended.dungeon[44].life,extended.raid[44].hit]'),[8e14,3e9]);
});

test('each fifth dungeon has one final-pack elite without extra health or street elite loot', () => {
  const game = freshGame();
  game("startEncounter('dungeon')");
  for (let tier=1;tier<=40;tier++) {
    const packs = read(game, `(()=>{
      field.tier=${tier};field.pack=0;defeated=0;mobs=[];
      const life=encounterTier().life,result=[];
      for(let p=0;p<4;p++){
        tickDungeonPacks();
        const elite=mobs.find(m=>m.dungeonElite);
        result.push([mobs.length,mobs.reduce((n,m)=>n+m.max,0)/life,
          mobs.filter(m=>m.dungeonElite).length,elite?elite.hp/life:0,
          mobs.filter(m=>m.hp===life*.9).length]);
        defeated+=mobs.length;mobs=[];
      }
      return result;
    })()`);
    const pack = [8,8,0,0,0];
    assert.deepEqual(packs,[pack,pack,pack,tier%5===0?[8,8,1,1.7,7]:pack], 'tier '+tier);
  }
  game(`field.pack=3;defeated=24;tickDungeonPacks();Math.random=()=>.99;
    const elite=mobs.find(m=>m.dungeonElite),metal=s.material,shards=rpg.shards.reduce((a,b)=>a+b,0);
    strike(elite,0,{fixed:elite.hp})`);
  assert.deepEqual(read(game, '[defeated,s.material-metal,rpg.shards.reduce((a,b)=>a+b,0)-shards]'), [25,0,0]);
});

test('only a breakthrough raid immediately charges again after retreat, rearming both companions', () => {
  for(const tier of [4,5]){
    const game=freshGame({health:100,rpg:{dungeonBests:{raid:[5,5,5]}}});
    // Let the first block resolve normally. Remove skills so no counter changes the opening.
    game(`equipped().fill(null);startEncounter('raid',false,${tier});
      const boss=mobs[0],[guard,opener]=companions;
      for(let i=0;i<55&&guard.blocks===0;i++)step(.05);
      const originalCooldown=guard.readyAt;
      boss.hp=boss.max*.49;
      for(let i=0;i<85&&!boss.raidRetreated;i++)step(.05);
      for(let i=0;i<20&&boss.raidRetreatLeft>0;i++)step(.05)`);
    assert.ok(game('boss.raidRetreated && boss.raidRetreatLeft<=0'));
    assert.deepEqual(read(game,'[guard.blocks,opener.openings]'),[1,1]);
    game('step(.05)');
    assert.equal(game("boss.charge?.phase==='aim'"),tier===5);
    game('for(let i=0;i<32&&opener.openings<2;i++)step(.05)');
    assert.ok(game('time<originalCooldown'));
    assert.deepEqual(read(game,'[guard.blocks,opener.openings]'),tier===5?[2,2]:[1,1]);
    if(tier===5){
      assert.ok(game('boss.open>0 && boss.raidOpening'));
      game("strike(boss,3,{id:skillData.findIndex(skill=>skill.key==='uppercut')})");
      assert.ok(game('opener.finishers===1 && field.finisherDamage>0'));
    }
  }
});

// The enemy attacks during advance(), then the player's scheduled hit lands in the same step.
function tradeHits(game, lethal=true) {
  game(`{
    const target=mobs[0];
    target.x=hero.x+20;target.y=hero.y;target.heading=Math.PI;
    target.state='windup';target.timer=0;hp=1;Math.random=()=>.99;
    schedule(.01,()=>strike(target,0,{fixed:target.hp-${lethal?0:1}}));
    step(.05);
  }`);
}

for (const kind of ['dungeon','raid']) {
  test(kind+' settles a simultaneous last kill once, but losing with one enemy left pays no clear bonus', () => {
    for(const win of [true,false]){
      const game=freshGame();
      game(`startEncounter('${kind}');field.pack=4;defeated=waveSize()-1;mobs=mobs.slice(0,1)`);
      tradeHits(game,win);
      game('finishEncounter(true)');
      assert.equal(game('field'),null);
      assert.equal(game('rpg.forgeStones'),win?(kind==='raid'?5:10):0);
      assert.equal(game(`rpg.dungeonBests.${kind}[0]!=null`),win);
    }
  });
}

test('a simultaneous campaign boss kill clears the stage and leaves the boxer alive', () => {
  const game=freshGame();
  game('s.wave=bossWave;startBossRound();spawn()');
  tradeHits(game);
  assert.deepEqual(read(game,'[s.stage,s.wave,s.lastBossReport.result,hp>0,rpg.forgeStones]'),[2,1,'격파',true,20]);
  game('step(.05)');
  assert.equal(game('rpg.forgeStones'),20);
});

test('ordinary street knockouts still restart the same wave', () => {
  const game=freshGame();
  game("mobs=[makeEnemy(hero.x+20,hero.y,20,'hood',0)];defeated=waveSize()-1;wait=1");
  tradeHits(game);
  assert.deepEqual(read(game,'[s.stage,s.wave,hp===maxHp(),huntDowns]'),[1,1,true,1]);
});

test('combat numbers are compact while damage records keep every digit', () => {
  const game=freshGame();
  assert.deepEqual(read(game,'[9999,12300,456000000,68000000000000].map(combatDmgFmt)'),['9,999','1.23만','4.56억','68조']);
  assert.equal(game('dmgFmt(68000000000000)'), '68,000,000,000,000');
  game("startEncounter('raid');strike(mobs[0],0,{fixed:68000000000000})");
  assert.ok(game("fx.some(e=>e.label==='68조')"));
});
