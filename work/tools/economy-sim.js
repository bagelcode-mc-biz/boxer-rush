// Quick estimate for an attack-only player. Optional argument: JSON curve overrides.
// Read stage health, gold, wave size, boss targets and belt gains from the same build as the game.
// For a frame-by-frame run with skills and equipment see sim-campaign.cjs.
const {freshGame}=require('./field-harness.cjs');
const game=freshGame();
const options=JSON.parse(process.argv[2]||'{}');
const params={atkGrow:1.05,costGrow:1.09,killCap:14,targets:5,K:10,stopMinutes:12,loops:6,...options};
const model=game(`(()=>{
 const overrides=${JSON.stringify(options)};
 for(const key of Object.keys(curve)){
  if(Number.isFinite(overrides[key])&&overrides[key]>0)curve[key]=overrides[key];
 }
 const stages=Array.from({length:lastStage},(_,i)=>{
  s.stage=rpg.runMax=i+1;
  const waves=Array.from({length:ordinaryWaves},(_,j)=>{
   s.wave=j+1;
   return {count:waveSize(),life:huntLife()};
  });
  return {label:stageLabel(),waves,gold:rewardScale(),need:bossPower(),life:ringHealth(),
   entrance:isChapterBoss()||s.stage===1?3.5:1.2,belts:prestigeGain()};
 });
 return {stages,curve,prestigeOpenAt};
})()`);
const {curve,stages}=model;
const prestigeAt=params.prestigeAt??model.prestigeOpenAt;
const quickAt=params.quickA??curve.quickAt;
const quickMax=params.quickFloor>0?1/params.quickFloor:curve.quickMax;
const attack=level=>10*params.atkGrow**level*curve.mile**Math.floor(level/25);
let points=0,bestCleared=0;
console.log('회차 | 도달 위치 | 시간 | 배율 | 추가 벨트 | 첫 반복 사냥 | 10·30·60분 위치');
for(let loop=1;loop<=params.loops;loop++){
 const bonus=1+.05*points,marks={};
 let gold=0,level=1,time=0,firstWall='-',reached;
 const power=()=>attack(level)*bonus*params.K;
 function buy(amount){
  gold+=amount;
  while(gold>=Math.ceil(10*params.costGrow**level)){
   gold-=Math.ceil(10*params.costGrow**level);level++;
  }
 }
 for(const [i,stage] of stages.entries()){
  reached=stage;
  let duration=0,credit=0,farm=0;
  const hunt=wave=>{
   duration+=wave.count/Math.min(params.killCap,power()*params.targets/wave.life)+.6;
   buy(wave.count*2*stage.gold*bonus);
  };
  for(let w=0;w<stage.waves.length;w++){
   hunt(stage.waves[w]);
   if(i>=bestCleared||w===stage.waves.length-1)continue;
   credit+=Math.max(0,Math.min(quickMax,power()/stage.need/quickAt)-1);
   w+=Math.min(Math.floor(credit),stage.waves.length-w-2);
   credit-=Math.floor(credit);
  }
  while(power()<stage.need&&farm<7200){
   if(firstWall==='-')firstWall=stage.label;
   const before=duration;
   hunt(stage.waves.at(-1));
   farm+=duration-before;
  }
  if(power()>=stage.need){
   duration+=stage.life/power()+stage.entrance;
   buy(100*stage.gold*bonus);
   bestCleared=Math.max(bestCleared,i+1);
  }
  time+=duration;
  for(const m of [10,30,60])if(time>=m*60)marks[m]??=stage.label;
  if(farm>=7200||(duration>params.stopMinutes*60&&i+1>=prestigeAt))break;
 }
 points+=reached.belts;
 console.log([loop,reached.label,(time/3600).toFixed(2),'×'+bonus.toFixed(2),reached.belts,firstWall,[10,30,60].map(m=>marks[m]??'—').join(' / ')].join(' | '));
}
