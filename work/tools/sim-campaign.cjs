// Run with: node work/tools/sim-campaign.cjs [random seed]. A full playthrough of step(dt)
// without a renderer, dialogue, hit stops, input time, shops, offline rewards or bonus currency.
const assert=require('node:assert/strict');
const {freshGame}=require('./field-harness.cjs');

function playThrough(){
 const results=[];
 for(let stage=1;stage<=lastStage;stage++){
  const name=stageLabel(),preset=bossTactic().preset;
  s.skillSets[s.skillSet]=templateDeck('hunt');
  if(autoUpgradeOpen())rpg.autoUpgrade=true;
  if(s.job<jobs.length&&jobReady(s.job))s.job++;
  // Use only stones from the previous fights and no refinement.
  while(rpg.forgeStones>=forgeStoneCost){
   if(!startForgeCraft(1))throw Error('No craft at '+name);
   finishForgeCraft();
  }
  s.worn=recommendedGear();
  let previousWave=0,waves=0,frames=0,ringFrames=0,losses=0;
  while(s.stage===stage&&!s.campaignComplete&&frames<7200){
   if(!rpg.autoUpgrade&&frames%10===0){
    if(s.level<25)buyStat('level',1,true);
    else if(s.health<25)buyStat('health',1,true);
    else if(stage===2&&s.level<35)buyStat('level',1,true);
   }
   if(s.wave!==previousWave){
    if(s.wave===bossWave)s.skillSets[s.skillSet]=templateDeck(preset);
    else if(!s.bossWall)waves++;
    previousWave=s.wave;
   }
   if(s.wave===bossWave)ringFrames++;
   step(.05);
   runAutoUpgrade(.05);
   if(s.bossWall&&previousWave===bossWave)losses++;
   frames++;
  }
  results.push({name,waves,seconds:frames/20,ring:ringFrames/20,attack:s.level,health:s.health,losses});
  if(rpg.clearedStage!==stage)break;
 }
 return {results,complete:s.campaignComplete,cleared:rpg.clearedStage,
  stones:rpg.forgeStones+rpg.forgeCrafts*forgeStoneCost,forged:rpg.forgeCrafts};
}
const seed=Number(process.argv[2]||42);
assert.ok(Number.isSafeInteger(seed)&&seed>0&&seed<2147483647);
const game=freshGame({rpg:{sound:false}},seed);
const {results,complete,cleared,stones,forged}=game('('+playThrough.toString()+')()');
const sum=key=>results.reduce((total,row)=>total+row[key],0);
console.table(results.filter((row,i)=>(i+1)%5===0||row.losses||row.seconds>=360));
console.log(JSON.stringify({seed,complete,cleared,waves:sum('waves'),seconds:sum('seconds').toFixed(1),
  finalFight:results.at(-1)?.ring,losses:sum('losses'),stones,forged}));
assert.equal(complete,true,'Player did not finish this route in the per-stage time budget');
assert.equal(cleared,100);
assert.ok(results.every(row=>row.waves===20));
assert.equal(stones,815);
