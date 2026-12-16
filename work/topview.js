const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d'), $=id=>document.getElementById(id);
const equipmentMetadata=/* equipment-metadata */{};
const W=480,H=686;
const ordinaryWaves=20,bossWave=ordinaryWaves+1;
// Store the one-based position on the route. Only chapter boundaries change districts.
const chapterCount=20,stagesPerChapter=5,lastStage=chapterCount*stagesPerChapter;
function chapterNo(stage=s.stage){return Math.floor((stage-1)/stagesPerChapter)+1}
function stageNo(stage=s.stage){return (stage-1)%stagesPerChapter+1}
function stageLabel(stage=s.stage){return chapterNo(stage)+'-'+stageNo(stage)}
function isChapterBoss(stage=s.stage){return stageNo(stage)===stagesPerChapter}
const ticketCapacity=8,ticketInterval=3600000;
// Economy curves, tuned with work/tools/economy-sim.js. Power multiplies per level; costs grow a little faster.
const curve={enemyHp:1.15,reward:1.16,enemyHit:1.08,mile:1.6,bossHp:300,bossTime:30,quickAt:1.5,quickMax:5};
function growth(n,rate=1.05){return rate**n*curve.mile**Math.floor(n/25)}
// Preserve the first two tutorial fights. Apply the longer campaign's growth from 1-3.
function stageScale(stage,second,rate){return stage<=1?1:second*rate**(stage-2)}
function enemyScale(stage=s.stage){return stageScale(stage,1.38,curve.enemyHp)}
function rewardScale(stage=s.stage){return stageScale(stage,1.25,curve.reward)}
function goldIncrease(stage){return Math.round(100*(rewardScale(stage+1)/rewardScale(stage)-1))}
// Keep exact records even when the action labels use compact Korean units.
function dmgFmt(n){return Number.isFinite(n)?Math.round(n).toLocaleString('en-US'):'∞'}
function combatDmgFmt(n){return Math.abs(n)>=1e4?fmt(n):dmgFmt(n)}
const bigUnits=['','만','억','조','경','해','자','양','구','간','정','재','극'];
// Korean large-number units: 12,345 -> 1.23만, 3.2e8 -> 3.2억.
function fmt(n){
 if(!Number.isFinite(n))return '∞';
 const sign=n<0?'-':'';n=Math.abs(n);
 if(n<1e4)return sign+Math.floor(n).toLocaleString();
 const k=Math.min(bigUnits.length-1,Math.floor(Math.log10(n)/4)),v=n/10**(4*k);
 if(v>=1e4)return sign+n.toExponential(2);
 return sign+(v>=100?Math.floor(v).toString():(v>=10?v.toFixed(1):v.toFixed(2)).replace(/\.?0+$/,''))+bigUnits[k];
}
let defeated=0;
const initialPlayer={stage:1,wave:1,gold:0,level:1};
const key='boxer-chapters-v2';
// Main save first, then the periodic backup, then the oldest save format.
function readPlayer(){
 for(const slot of [key,key+'-backup','boxer-neon-v1'])try{
  const p=JSON.parse(localStorage.getItem(slot));
  if(p&&Number.isFinite(p.gold)&&p.gold>=0&&p.wave<=bossWave&&
    ['stage','wave','level'].every(k=>Number.isSafeInteger(p[k])&&p[k]>=1))return p;
 }catch{}
 return initialPlayer;
}
let s=readPlayer();
/* player-ready */
// Only saves created by this version opt in. A previously saved level-one player is returning.
if(s===initialPlayer)s.handTutorial={gear:null};
const stats=[
 {key:'level',name:'공격',value:n=>10*growth(n),unit:'',cost:[10,1.09],big:true},
 {key:'defense',name:'방어',value:n=>100*n/(n+18),unit:'%',cap:99,cost:[20,1.13]},
 {key:'health',name:'체력',value:n=>100*growth(n),unit:'',cost:[10,1.09],big:true},
 {key:'evade',name:'회피',value:n=>2*n,unit:'%',cap:25,cost:[30,1.15]},
 {key:'critPower',name:'크리티컬 피해',value:n=>150+10*n,unit:'%',cost:[25,1.1]},
 {key:'critRate',name:'크리티컬 확률',value:n=>5+2*n,unit:'%',cap:45,cost:[30,1.15]}
];
for(const stat of stats.slice(1)){
 if(!Number.isSafeInteger(s[stat.key])||s[stat.key]<0)s[stat.key]=0;
 if(stat.cap)s[stat.key]=Math.min(stat.cap,s[stat.key]);
}
const grades=['일반','매직','레어','에픽','에픽+','전설','전설+','신화','신화+'];
const hues=['#f1f0e9','#64ed8d','#55b4ff','#b78bff','#e08fff','#ffbd3c','#ff9647','#ff567e','#ffb6e3'];
const slots=['무기','머리','상의','하의','장갑','장신구 · 벨트','장신구 · 부적'];
const bases=['너클','헤드기어','링 로브','트렁크','글러브','벨트','부적'];
const prefixes=['연습생의','체육관의','가죽','스파링','동메달','도전자의','질풍','철벽','서리','뇌전','맹호','혜성','월광','폭풍','불사조','태양','챔피언의','패왕의','천상의','무패의'];
const tiers=[0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,8,8];
const forgeStoneCost=5, dungeonForgeStones=10, dungeonForgeClaimLimit=2, bossForgeStones=20, minorBossStones=5;
const raidForgeStones=5,bossRubies=15,monthlyStones=5;
function chapterRewards(stage=s.stage){
 const district=chapterNo(stage)-1,tier=Math.floor(district/5);
 return {metal:150+30*(district+tier),shards:3+Math.floor(district/2)+tier,daily:stage>=5?10:4+stage};
}
function bossLoot(stage=s.stage){
 if(stage<=rpg.clearedStage)return {stones:0,rubies:0};
 return {stones:stage===1||isChapterBoss(stage)?bossForgeStones:minorBossStones,rubies:isChapterBoss(stage)?bossRubies:0};
}
function bossLootText(stage=s.stage){
 const {stones,rubies}=bossLoot(stage);
 return stones?'제련석 '+stones+'개'+(rubies?' · 루비 '+rubies+'개':''):'최초 보상 수령 완료';
}
const forgeRefineCost=2,forgeRefineChance=.5;
// Cumulative crafts and rarity chances in basis points (100 = 1%).
const forgeLevels=[
 {crafts:0, odds:[9200,800]},
 {crafts:4, odds:[8300,1500,200]},
 {crafts:10,odds:[7550,1900,500,50]},
 {crafts:20,odds:[6850,2200,750,175,25]},
 {crafts:36,odds:[6200,2400,1000,300,85,15]},
 {crafts:60,odds:[5500,2700,1200,400,150,45,5]},
 {crafts:96,odds:[4900,2900,1400,520,200,65,12,3]},
 {crafts:144,odds:[4400,2940,1580,695,255,90,28,8,4]},
 {crafts:210,odds:[4088,3000,1675,780,310,100,30,10,7]},
 {crafts:300,odds:[3770,3000,1750,900,380,120,50,20,10]}
];
const rareForgeGrade=grades.indexOf('레어');
const firstRareForgeLevel=forgeLevels.find(level=>level.odds[rareForgeGrade]>0);
const catalog=slots.flatMap((_,slot)=>prefixes.map((prefix,n)=>({
 id:slot*20+n,slot,grade:tiers[n],name:equipmentMetadata[slot*20+n]?.name||prefix+' '+bases[slot],value:Math.round((n+1)*(1+tiers[n]*.3))
})));
const valid=id=>Number.isInteger(id)&&id>=0&&id<catalog.length;
if(!s.store||typeof s.store!=='object'||Array.isArray(s.store))s.store={};
// Fixed encounters let players compare the same fight across chapters. The two middle
// packs close the gap on higher tiers so sweep attacks can reach the reinforcements.
const dungeonPackSize=8,dungeonBlockSize=5;
function isBreakthrough(tier){return Number.isInteger(tier)&&tier>0&&tier%dungeonBlockSize===0}
function dungeonMedalTime(kind){return kind==='raid'?10:5}
const dungeonLayouts=[
 [[105,-50],[-62,-102],[-105,78],[84,74]],
 [[105,-50],[-52,-86],[-88,68],[84,74]],
 [[105,-50],[-35,-106],[-85,45],[84,74]]
];
// Tier, material fighter HP, raid boss HP, material damage scale, raid damage scale.
// Append a new endpoint to extend both modes without changing any existing fights.
const dungeonAnchors=[
 [1,20,1600,1,1],[2,140,5600,1.5,1.5],[3,520,24000,2.4,2.4],
 [5,10000,410000,23,16],
 [10,80000,4900000,310,235],
 [15,2950000,95000000,4900,3400],
 [20,28500000,880000000,53000,29000],
 [25,510000000,15600000000,1070000,600000],
 [30,8000000000,207000000000,9300000,4700000],
 [35,480000000000,4350000000000,83000000,34000000],
 [40,31500000000000,68000000000000,705000000,245000000]
];
function buildDungeonTiers(anchors){
 const dungeon=[],raid=[];
 for(const [i,end] of anchors.entries()){
  const start=anchors[i-1];
  for(let tier=dungeon.length+1;tier<=end[0];tier++){
   const value=column=>{
    if(tier===end[0])return end[column];
    const fraction=(tier-start[0])/(end[0]-start[0]),base=start[column];
    return Number((base*(end[column]/base)**fraction).toPrecision(3));
   };
   const packs=dungeonLayouts[Math.min(tier,dungeonLayouts.length)-1];
   dungeon.push({life:value(1),hit:value(3),packs});
   raid.push({life:value(2),hit:value(4)});
  }
 }
 return {dungeon,raid};
}
const dungeonTiers=buildDungeonTiers(dungeonAnchors);
const rpg=initializeRpg();
s.material=Number.isSafeInteger(s.material)&&s.material>=0?s.material:0;
s.owned=[...new Set((Array.isArray(s.owned)?s.owned:[]).filter(valid))];
s.worn=slots.map((_,i)=>{const id=s.worn?.[i];return s.owned.includes(id)&&catalog[id].slot===i?id:null});
if(s.handTutorial){
 const {gear,skill,equipped}=s.handTutorial;
 s.handTutorial={gear:s.owned.includes(gear)?gear:null,skill:!!skill,equipped:!!equipped};
}
const power=(i,worn=s.worn)=>catalog[worn[i]]?.value||0;
function dismantleYield(item){return 2+item.grade*3}
function obtain(id,{autoEquip=true}={}){
 const item=catalog[id],duplicate=s.owned.includes(id);
 const autoEquipped=autoEquip&&!duplicate&&s.worn[item.slot]===null;
 if(duplicate)s.material+=dismantleYield(item);
 else{s.owned.push(id);if(autoEquipped)s.worn[item.slot]=id}
 return {id,duplicate,autoEquipped};
}
function forgeLevel(crafts=rpg.forgeCrafts){return forgeLevels.findLastIndex(level=>level.crafts<=crafts)+1}
function forgeOdds(level=forgeLevel()){
 const {odds}=forgeLevels[level-1];
 return grades.map((_,i)=>odds[i]??0);
}
const forgePercentFormat=new Intl.NumberFormat('ko-KR',{style:'percent',maximumFractionDigits:2});
function forgePercent(weight){return forgePercentFormat.format(weight/10000)}
function restoreForgeRefinement(value){
 return value==='success'||value==='failed'?value:null;
}
function restoreForgeDraft(raw){
 const items=raw?.items;
 if(!Array.isArray(items)||(items.length!==1&&items.length!==10))return null;
 if(!items.every(item=>valid(item?.id)&&Number.isInteger(item.maxGrade)&&
  item.maxGrade>=catalog[item.id].grade&&item.maxGrade<grades.length))return null;
 return {items:items.map(({id,maxGrade,refinement})=>({id,maxGrade,refinement:restoreForgeRefinement(refinement)}))};
}
function restoreForgeResults(raw){
 if(!Array.isArray(raw))return [];
 return raw.slice(0,11).filter(item=>valid(item?.id)).map(({id,duplicate,bonus,refinement})=>({
  id,duplicate:duplicate===true,bonus:bonus===true,refinement:restoreForgeRefinement(refinement)
 }));
}
function startForgeCraft(count){
 const cost=forgeStoneCost*count;
 if(rpg.forgeDraft||(count!==1&&count!==10)||rpg.forgeStones<cost)return null;
 const items=Array.from({length:count},(_,index)=>{
  const {odds}=forgeLevels[forgeLevel(rpg.forgeCrafts+index)-1];
  let roll=Math.floor(Math.random()*10000);
  const grade=odds.findIndex(weight=>(roll-=weight)<0);
  return {id:gearAtGrade(grade).id,maxGrade:odds.length-1,refinement:null};
 });
 rpg.forgeStones-=cost;
 rpg.forgeDraft={items};
 save();
 return rpg.forgeDraft;
}
function canRefineForgeItem(index){
 const candidate=rpg.forgeDraft?.items[index];
 return !!candidate&&candidate.refinement===null&&rpg.forgeStones>=forgeRefineCost&&catalog[candidate.id].grade<candidate.maxGrade;
}
function refineForgeItem(index){
 if(!canRefineForgeItem(index))return null;
 const candidate=rpg.forgeDraft.items[index],item=catalog[candidate.id];
 const success=Math.random()<forgeRefineChance;
 if(success)candidate.id=gearAtGrade(item.grade+1,item.slot).id;
 candidate.refinement=success?'success':'failed';
 rpg.forgeStones-=forgeRefineCost;
 save();
 return candidate.refinement;
}
function finishForgeCraft(){
 const draft=rpg.forgeDraft;
 if(!draft)return [];
 const before=forgeLevel(),count=draft.items.length;
 const collectForgeItem=(item,refinement,bonus=false)=>{
  const {duplicate}=obtain(item.id,{autoEquip:false});
  return {item,duplicate,bonus,refinement};
 };
 const results=draft.items.map(({id,refinement})=>collectForgeItem(catalog[id],refinement));
 if(s.handTutorial&&!s.handTutorial.equipped&&s.handTutorial.gear==null){
  s.handTutorial.gear=results.find(result=>!result.duplicate)?.item.id??null;
 }
 rpg.forgeCrafts+=count;
 questEvent('forge',count);
 if(!rpg.forgeRareRewardClaimed&&rpg.forgeCrafts>=firstRareForgeLevel.crafts){
  const unownedRare=catalog.filter(item=>item.grade===rareForgeGrade&&!s.owned.includes(item.id));
  const reward=unownedRare.length?unownedRare[Math.floor(Math.random()*unownedRare.length)]:gearAtGrade(rareForgeGrade);
  results.push(collectForgeItem(reward,null,true));
  rpg.forgeRareRewardClaimed=true;
 }
 rpg.forgeDraft=null;
 rpg.forgeLastResults=results.map(({item,duplicate,bonus,refinement})=>({id:item.id,duplicate,bonus,refinement}));
 save();
 trackEvent('forge_craft',{count,fromLevel:before,level:forgeLevel(),grades:results.slice(0,count).map(({item})=>item.grade)});
 return results;
}
// Settle already earned items and old currencies before the first save on this version.
function settleLegacyGear(){
 const pending=Array.isArray(s.pending)?s.pending.filter(valid):[];
 for(const id of pending)obtain(id,{autoEquip:false});
 delete s.pending;
 if(s.handTutorial&&!s.handTutorial.equipped&&s.handTutorial.gear==null){
  s.handTutorial.gear=s.owned.find(id=>!s.worn.includes(id))??null;
 }
 const tickets=Number.isSafeInteger(s.store.tickets)?Math.max(0,s.store.tickets):0;
 const parts=rpg.gearShards;
 const stones=tickets*forgeStoneCost+Math.ceil(parts*forgeStoneCost/20);
 rpg.forgeStones+=stones;
 delete rpg.gearShards;
 delete s.store.tickets;
 delete s.store.pulls;
 if(pending.length)recordMessage('기존 미수령 장비 '+pending.length+'개 정산 · 중복은 금속 조각으로 분해');
 if(stones)recordMessage('기존 소환권 '+tickets+'장 · 장비 조각 '+parts+'개 → 제련석 +'+stones);
 return {stones,count:pending.length};
}
const gearSettlement=settleLegacyGear();

const maxHp=(worn=s.worn)=>stats[2].value(s.health)*(1+(power(2,worn)+power(3,worn))*.02)*gearHpScale()*(1+rpg.machines[2]*.08)*prestigeMultiplier();
const heroAttack=(worn=s.worn)=>stats[0].value(s.level)*(1+(power(0,worn)+power(4,worn)+power(6,worn))*.02)*gearAttackScale()*(1+rpg.machines[1]*.08)*prestigeMultiplier();
const damageReduction=(worn=s.worn)=>stats[1].value(s.defense+power(1,worn)+power(5,worn)+gearDefense());
function takeHit(raw){
 if(evadeTime>0||Math.random()*100<stats[3].value(s.evade)){
  fx.push({type:3,x:hero.x,y:hero.y-35,t:0,life:.48,label:'회피',art:'fxEvade'});
  // 반사신경: the first real dodge of an evade window refunds the skill and sharpens every hit.
  if(evadeTime>0&&evadeBy!=null){
   confirmPracticeLink(evadeBy);
   const heal=link(evadeBy,'dodgeHeal');
   if(heal>0&&time>=dodgeHealAt){
    dodgeHealAt=time+3;
    if(hp<maxHp())showSkillSynergy(evadeBy,'회피 후 회복');
    hp=Math.min(maxHp(),hp+maxHp()*heal);
   }
   const next=link(evadeBy,'slipCounter');if(next>0)for(const a of partners(evadeBy,'slipCounter','반격'))jabBoost[a]=Math.max(jabBoost[a]||0,next);
   const bonus=link(evadeBy,'reflex');
   if(bonus>0){
    cd[evadeBy]=Math.max(0,cd[evadeBy]-skillData[evadeBy].period*.5);focusTime=2;focusBonus=bonus;
    showSkillSynergy(evadeBy,'전체 피해 +'+synergyPercent(bonus),1);
   }
   evadeBy=null;
  }
  return 'dodged';
 }
 if(parryTime>0){
  parryTime=0;fx.push({type:11,x:hero.x,y:hero.y-70,t:0,life:.8,label:'패리!',size:20,color:'#9be2ff',art:'fxGuard'});sfx('crit');kick(4);
  for(const m of mobs)if(m.hp>0&&distance(m)<=80)openUp(m,2.5);
  for(const a of equipped())if(a!=null&&a!==parryBy&&isActive(a)&&isFam(skillData[a],'반격'))cd[a]=0;
 }
 if(shieldTime>0&&shieldBy!=null){
  confirmPracticeLink(shieldBy);
  if(link(shieldBy,'rage')>0)rage=Math.min(5,rage+1);
  if(link(shieldBy,'guardWave')>0)waveCharge=Math.min(5,waveCharge+1);
  if(skillData[shieldBy].action==='shoulder')rollCharge=Math.min(6,rollCharge+1);
  const feed=shieldFeeds<3?link(shieldBy,'guardCounter'):0;
  if(feed>0){shieldFeeds++;for(const a of partners(shieldBy,'guardCounter','반격'))cd[a]=Math.max(0,cd[a]-feed)}
 }
 let cut=shieldTime>0?shieldCut:0;
 if(cut&&chinCut){cut=1-(1-cut)*(1-chinCut);chinCut=0}
 // The trial target can trigger reactive skills without ending the timed measurement.
 hero.hurtUntil=time+.15;
 if(mode!=='trial'){
  const scale=movingArena()?encounterTier().hit:stageScale(s.stage,1.12,curve.enemyHit);
  hp-=raw*scale*(1-damageReduction()/100)*(1-cut);
 }
 // The combo counts kills without taking a clean hit; guarding keeps it alive.
 if(!cut&&combo>=10){fx.push({type:11,x:hero.x,y:hero.y-58,t:0,life:.6,label:'콤보 끊김',size:13,color:'#ff8a95'});combo=0}
 return cut?'guarded':'hit';
}
let saveCount=0;
function save(){try{if(s.rpg)s.rpg.lastSeen=Date.now();const text=JSON.stringify(s);localStorage.setItem(key,text);if(++saveCount%6===1)localStorage.setItem(key+'-backup',text)}catch{}}
const fieldCenterY=x=>210+42*Math.sin(x/430)+23*Math.sin(x/179);
const startX=Number.isSafeInteger(s.routeX)&&s.routeX>=240?s.routeX:240;
let hero={x:startX,y:fieldCenterY(startX),face:1},mobs=[],fx=[],hp=maxHp(),cd=[],wait=.25,time=0,paused=false,last=0,pose=0,poseTime=0,artPose=0;
const distance=m=>Math.hypot(m.x-hero.x,m.y-hero.y),clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const camera={x:startX-W*.48,y:hero.y-H*.56};
let dash=null;
// An encounter borrows the street boxer's starting position, never its route or pack state.
const movingArena=()=>isDungeonMode(mode);
const arenaLimit=165;
function keepInArena(actor){
 const origin=field.hero;
 actor.x=clamp(actor.x,origin.x-arenaLimit,origin.x+arenaLimit);
 actor.y=clamp(actor.y,origin.y-arenaLimit,origin.y+arenaLimit);
}
function fixArenaCamera(){
 camera.x=field.hero.x-W*.48;camera.y=field.hero.y-H*.56;
}
// Fit the fighters between the notice and the skill deck. World distances and attack ranges stay fixed.
const arenaHud=document.querySelector('.lower');
function frameArenaFighters(){
 const pixels=H/(canvas.clientHeight||H);
 const top=($('encounterNotice').offsetTop+36)*pixels,bottom=H-(arenaHud.offsetHeight+6)*pixels;
 const zoom=clamp((bottom-top)/(arenaLimit*2+80),.78,1);
 const dy=(hero.y-field.hero.y)*zoom;
 const center=clamp((top+bottom+60*zoom)/2,top+70*zoom-dy,bottom-10*zoom-dy);
 ctx.translate(field.hero.x,field.hero.y+center-H*.56);
 ctx.scale(zoom,zoom);ctx.translate(-field.hero.x,-field.hero.y);
}
function approachPoint(x,y,speed,stop,dt){
 const dx=x-hero.x,dy=y-hero.y,range=Math.hypot(dx,dy);
 const move=Math.min(speed*dt,Math.max(0,range-stop));
 if(move>0){
  hero.vx=dx/range*move/dt;hero.vy=dy/range*move/dt;
  hero.x+=hero.vx*dt;hero.y+=hero.vy*dt;
 }
 if(poseTime<=0&&Math.abs(dx)>1)hero.face=dx<0?-1:1;
}
function pursueRaidBoss(dt){
 const boss=mobs[0];
 if(!boss||boss.hp<=0||boss.charge)return;
 if(!field.chargePassed&&!boss.raidRetreated&&encounterSeconds.raid-encounterRemaining<2.5){
  // Step back to leave space for the guard after landing the first rush.
  const gap=distance(boss);
  if(gap>0&&gap<62)approachPoint(boss.x+(hero.x-boss.x)*62/gap,boss.y+(hero.y-boss.y)*62/gap,240,0,dt);
  else approachPoint(boss.x,boss.y,200,100,dt);
 }else{
  // Flank after the interception, then switch sides to cut off the retreat.
  const chase=boss.raidRetreated;
  const x=boss.x+(chase?25:-6),y=boss.y+(chase?-10:-31);
  approachPoint(x,y,chase?294:200,0,dt);
 }
 if(poseTime<=0&&Math.abs(boss.x-hero.x)>1)hero.face=boss.x<hero.x?-1:1;
}
function travel(dt){
 hero.vx=0;hero.vy=0;
 const arena=movingArena();
 if(isOrdinaryHunt()||arena){
  if(dash){
   const slice=Math.min(dt,dash.remaining);
   hero.vx=dash.dx;hero.vy=dash.dy;
   hero.x+=hero.vx*slice;hero.y+=hero.vy*slice;dash.remaining-=slice;
   if(arena)keepInArena(hero);
   if(Math.abs(hero.vx)>1)hero.face=hero.vx<0?-1:1;
   if(dash.rush){
    const rush=dash.rush,reached=rush.length*(1-dash.remaining/rushTravelTime);
    rush.impacts=rush.impacts.filter(({enemy,hit})=>{
     if(!alive(enemy))return false;
     if(dash.remaining>0&&rush.forward(enemy)>reached)return true;
     hit();return false;
    });
    mobs=mobs.filter(m=>m.hp>0);
   }
   fx.push({type:9,x:hero.x,y:hero.y,a:hero.vx<0?-1:1,t:0,life:.14});
   if(dash.remaining<=0)dash=null;
  }else if(mode==='raid'){
   pursueRaidBoss(dt);
   keepInArena(hero);
  }else if(mode==='dungeon'){
   const enemy=nearestHuntEnemy();
   if(enemy)approachPoint(enemy.x,enemy.y,216,32,dt);
  }else{
   const enemy=focusedInvader()||(waveHunt&&nearestHuntEnemy(waveHunt.index))||nearestHuntEnemy();
   const destination=enemy||(waveHunt?.spawned===0?currentHuntPack().anchor:null);
   if(destination){
    const joining=waveHunt?.index>0&&waveHunt.spawned===currentHuntPack().leadCount&&enemy?.huntGroup===waveHunt.index;
    approachPoint(destination.x,destination.y,enemy&&!joining?132:176,enemy?32:0,dt);
   }
  }
  if(arena)return;
  s.routeX=Math.max(240,Math.floor(hero.x));
 }
 const follow=1-Math.exp(-9*dt);
 camera.x+=(hero.x-W*.48-camera.x)*follow;
 camera.y+=(hero.y-H*.56-camera.y)*follow;
}
let field=null,waveHunt=null;
const isOrdinaryHunt=()=>!field&&s.wave!==bossWave;
function waveSize(){if(field)return mode==='dungeon'?encounterTier().packs.length*dungeonPackSize:1;return s.wave===bossWave?1:72+4*(s.wave-1)}
const formations=['교차 돌파','외곽 선회','파상 돌진','측면 우회','기동전'];
const waveBands=[
 {hint:'밀집 대형 · 휩쓸기',lanes:[0,-53,46],gap:148,width:82,height:64,reinforcement:.23,styles:[0,2],speed:1,windup:.18},
 {hint:'측면 기동 · 돌진',lanes:[-58,64,-36],gap:168,width:113,height:120,reinforcement:.30,styles:[1,3,4],speed:1.03,windup:.18},
 {hint:'파상 돌격 · 가드',lanes:[0,58,-51,24],gap:144,width:96,height:84,reinforcement:.20,styles:[0,2],speed:1.09,windup:.15},
 {hint:'둘러싸기 · 반격',lanes:[-61,73,-39,53],gap:162,width:94,height:108,reinforcement:.26,styles:[0,1,3,4],speed:1,windup:.3}
];
const huntEngageRange=148,huntHandoffRange=230,huntCarryLimit=2;
function currentWaveBand(){
 const section=Math.floor((s.wave-1)/5),base=waveBands[section];
 const chapter=chapterNo(),stage=stageNo();
 // Keep the same three or four packs and total quota. Change the approach to each pack.
 // The title fight revisits earlier formations in a different order in each district.
 const tactic=stage===stagesPerChapter?1+(chapter+section)%4:stage;
 const flank=tactic===3||chapter>=6&&chapter<=10&&section%2===1||chapter>=16&&section===1;
 const line=tactic===2||chapter>=11&&section===2;
 const counter=tactic===4||chapter>=16&&section===3;
 if(!flank&&!line&&!counter)return base;
 const band={...base,line};
 if(line)Object.assign(band,{hint:'앞줄 돌파 · 강타',width:85,height:94,styles:[0,2,0]});
 if(flank)Object.assign(band,{hint:'측면 추격 · 돌진',styles:[1,3,4],speed:1.1,
  lanes:base.lanes.map((_,i)=>(i%2?-1:1)*(54+((s.wave+i+chapter)%4)*6))});
 if(counter)Object.assign(band,{hint:'공격 예고 · 반격',speed:1.12,windup:.34,reinforcement:.21});
 return band;
}
let formation=0,waveAge=0;
// The four challengers each teach one response. Regional finals combine these moves.
function ringOpponent(name,line,moves,hue=0,tempo=1){
 const charge=moves.includes('charge'),armor=moves.includes('armor');
 const retreat=moves.includes('retreat'),heavy=moves.includes('heavy');
 const skin=armor||heavy&&!retreat?'colossus':'boss';
 return {name,line,moves,charge,armor,retreat,heavy,skin,tempo,
  filter:hue?'hue-rotate('+hue+'deg) saturate(1.35)':'none'};
}
const ringChallengers=[
 ringOpponent('골든 챔피언','내 부하들을 전부 쓰러뜨렸다고?\n좋아. 링 위에선 너와 나, 단둘이다.',['charge']),
 ringOpponent('스크랩 콜로서스','내 갑옷을 뚫어 봐!',['armor']),
 ringOpponent('스텝 잭','따라올 수 있겠어?',['retreat'],155),
 ringOpponent('해머 조','이 한 방을 버텨 봐!',['heavy'],285)
];
const districtChampions=[
 ringOpponent('철벽 관장','내 갑옷을 깨고도\n이 주먹을 버틸 수 있을까?',['armor','heavy'],28),
 ringOpponent('시장 번개','시장에서 제일 빠른 발이지.\n눈 깜짝할 새에 파고들어 주마!',['retreat','charge'],91),
 ringOpponent('황혼의 백작','한 번 물러설 때마다\n내 수비가 더 단단해진다.',['retreat','armor'],252),
 ringOpponent('강철 주먹','공방에서 단련한 주먹이다.\n돌진에 이어 강타까지 받아라!',['charge','heavy'],184),
 ringOpponent('특급 기관장','출발 신호가 울렸다.\n내 돌진을 막아 보시지!',['armor','charge'],306),
 ringOpponent('네온 팬서','네 팔이 닿지 않는 곳에서\n빈틈을 기다리고 있었지.',['retreat','heavy'],226,1.05),
 ringOpponent('차고지 들소','뒷걸음질은 여기까지다.\n이제 내가 달려갈 차례지!',['retreat','charge'],18,1.1),
 ringOpponent('골목의 여우','한 걸음 물러나서\n한 방에 끝내 주마.',['heavy','retreat'],327,1.14),
 ringOpponent('철교지기','주먹이 저 철교만큼 무겁지.\n한번 막아 봐!',['heavy','armor'],112,1.12),
 ringOpponent('부두의 파도','파도는 물러났다가\n더 세게 돌아오는 법!',['charge','retreat','heavy'],164,1.02),
 ringOpponent('창고의 거인','단단히 버텨라.\n내가 먼저 부딪칠 테니까!',['charge','armor'],69,1.18),
 ringOpponent('선체공 브루노','강철판처럼 단단한 가드다.\n반격할 틈이 있을까?',['armor','heavy'],202,1.2),
 ringOpponent('적재왕','내가 한 발 물러나도\n돌진은 멈추지 않아!',['charge','retreat'],301,1.22),
 ringOpponent('블루 크레인','내가 거리를 벌리는 순간\n수비가 굳어지지.',['armor','retreat'],151,1.21),
 ringOpponent('폭풍의 캡틴','파도에 맞서 단련했다.\n내 돌진과 강타를 막아 봐!',['charge','heavy'],344,1.22),
 ringOpponent('광장의 사자','막고, 물러나고, 파고들고.\n내 박자를 읽을 수 있겠어?',['charge','armor','retreat'],14,1.13),
 ringOpponent('쇼타임 킴','카메라가 돌고 있군.\n내 피니시를 보여 줄 차례야!',['charge','heavy','retreat'],124,1.2),
 ringOpponent('불패의 도전자','날 따라잡아도\n내 강타를 조심해야 할걸!',['armor','retreat','heavy'],256,1.17),
 ringOpponent('전설의 코치','수비 다음엔 돌진이다.\n그래도 허점은 있지.',['armor','charge','heavy'],100,1.16),
 ringOpponent('무패의 챔피언','거리에서 여기까지 왔군.\n이제 내 벨트를 걸겠다!',['charge','armor','retreat','heavy'],41,1.2)
];
// Later challengers foreshadow one of the local champion's moves.
const districtRings=districtChampions.map((champion,index)=>{
 const opponents=ringChallengers.map((fighter,slot)=>{
  if(index===0)return fighter;
  const moves=fighter.moves.slice();
  if(index>=15||index>=5&&slot===index%ringChallengers.length){
   moves.push(champion.moves.find(move=>!moves.includes(move)));
  }
  const line=slot===0?'내 돌진을 막을 수 있나?':fighter.line;
  return ringOpponent(fighter.name,line,moves,(index*37+slot*83)%360,1+Math.floor(index/5)*.05);
 });
 const sprite='bossDistrict'+(index+1),portrait='portraitDistrict'+(index+1);
 const finale=assets[sprite]&&assets[portrait]?{...champion,sprite,portrait,filter:'none'}:champion;
 return [...opponents,finale];
});
const ringBoss=(stage=s.stage)=>districtRings[chapterNo(stage)-1][stageNo(stage)-1];
const bossName=()=>ringBoss().name;
function huntLife(){
 if(s.stage>2){
  // Interpolate between adjacent wave-20 targets, including the first step after a boss.
  const before=enemyScale(s.stage-1),fraction=Math.min(s.wave,ordinaryWaves)/ordinaryWaves;
  return 20*1.57*(before+(enemyScale()-before)*fraction);
 }
 const progress=(Math.min(s.wave,ordinaryWaves)-1)/(ordinaryWaves-1);
 const start=s.stage===1?1:1.2;
 return 20*enemyScale()*(start+(1.57-start)*progress);
}
// Challenge modes keep their own curve, independent of the current district bonus.
const fieldEnemyLife=()=>movingArena()?encounterTier().life:field?20*enemyScale()*(1+.03*(Math.min(s.wave,ordinaryWaves)-1)):huntLife();
const currentHuntPack=()=>waveHunt?.packs[waveHunt.index];
function nearestHuntEnemy(group=null){
 let nearest=null,range=Infinity;
 for(const enemy of mobs){
  if(enemy.bonus||enemy.hp<=0||group!==null&&enemy.huntGroup!==group)continue;
  const next=distance(enemy);
  if(next<range){range=next;nearest=enemy}
 }
 return nearest;
}
function makeEnemy(x,y,life,type,style,band){
 return {x,y,type,hp:life,max:life,hit:0,phase:Math.random()*6.28,style,hand:Math.random()<.5?-1:1,band,
  slamCooldown:.35,warning:null,state:'approach',timer:0,heading:0};
}
function startHuntWave(){
 const band=currentWaveBand(),count=waveSize(),groups=band.lanes.length,start=hero.x+116,life=fieldEnemyLife();
 defeated=0;waveAge=0;
 formation=(s.wave-1+2*(s.stage-1))%formations.length;
 const side=(s.stage+s.wave)%2?1:-1;
 const street=chapterStreet();
 const packs=band.lanes.map((lane,index)=>{
  const x=start+band.gap*index,anchor={x,y:fieldCenterY(x)+lane*side};
  const countInPack=Math.floor((index+1)*count/groups)-Math.floor(index*count/groups);
  const rows=Math.ceil(Math.sqrt(countInPack*band.height/band.width)),cols=Math.ceil(countInPack/rows);
  const enemies=Array.from({length:countInPack},(_,i)=>{
   const col=Math.floor(i/rows),row=i%rows;
   const x=anchor.x+((col+.3+Math.random()*.4)/cols-.5)*band.width;
   const y=anchor.y+((row+.3+Math.random()*.4)/rows-.5)*band.height;
   const style=band.styles[(i+index+formation)%band.styles.length];
   const front=band.line&&col===0;
   const enemy=makeEnemy(x,y,life,front||(i+index)%3===0?'school':'hood',style,band);
   enemy.state='idle';enemy.huntGroup=index;
   const elite=i===0&&index===groups-1&&s.wave%5===0;
   enemy.districtSprite=street.fighters[elite||enemy.type==='school'?1:0];
   if(front&&!elite)enemy.max=enemy.hp=life*1.4;
   if(elite){
    enemy.elite=true;enemy.hp*=3;enemy.max*=3;
    enemy.label=street.elite;
   }
   return enemy;
  });
  return {anchor,count:countInPack,enemies,leadCount:Math.ceil(countInPack*.40),secondCount:Math.ceil(countInPack*.72)};
 });
 waveHunt={band,packs,index:0,spawned:0,spawnIn:0};
 $('msg').textContent=band.hint;
}
function visibleHuntLeads(left,top){
 if(!isOrdinaryHunt()||!waveHunt)return [];
 const visible=[];
 const first=waveHunt.index+(waveHunt.spawned>0?1:0);
 for(let index=first;index<=waveHunt.index+1&&index<waveHunt.packs.length;index++){
  const {enemies,leadCount}=waveHunt.packs[index];
  for(let i=0;i<leadCount;i++){
   const m=enemies[i];
   if(m.x>=left-25&&m.x<=left+W+25&&m.y>=top&&m.y<=top+H+45)visible.push(m);
  }
 }
 return visible;
}
function tickHuntSpawns(dt){
 if(!waveHunt){
  wait-=dt;
  if(wait>0)return;
  startHuntWave();
 }
 let pack=currentHuntPack();
 if(waveHunt.spawned===pack.count){
  const next=waveHunt.packs[waveHunt.index+1];
  if(!next)return;
  const remaining=mobs.filter(m=>m.hp>0&&!m.bonus).length;
  if(remaining>huntCarryLimit||remaining>0&&distance(next.anchor)>huntHandoffRange)return;
  waveHunt.index++;
  waveHunt.spawned=0;
  $('msg').textContent='무리 '+(waveHunt.index+1)+' / '+waveHunt.packs.length+'로 이동';
  pack=currentHuntPack();
 }
 const first=waveHunt.spawned===0;
 if(first){
  if(distance(pack.anchor)>(waveHunt.index===0?huntEngageRange:huntHandoffRange))return;
  $('msg').textContent='무리 '+(waveHunt.index+1)+' / '+waveHunt.packs.length+' · '+waveHunt.band.hint;
 }else{
  if(!mobs.some(m=>m.hp>0&&!m.bonus))waveHunt.spawnIn=Math.min(waveHunt.spawnIn,.10);
  waveHunt.spawnIn-=dt;
  if(waveHunt.spawnIn>0)return;
 }
 const limit=first?pack.leadCount:waveHunt.spawned<pack.secondCount?pack.secondCount:pack.count;
 // Staged leads are drawn in world space but join targeting and AI only on contact.
 for(let i=waveHunt.spawned;i<limit;i++){
  const enemy=pack.enemies[i];
  enemy.state='approach';mobs.push(enemy);
 }
 waveHunt.spawned=limit;
 waveHunt.spawnIn=waveHunt.band.reinforcement;
}
function tickDungeonPacks(){
 // Count all surviving fighters, including stragglers from the previous pack.
 const dungeonPacks=encounterTier().packs;
 if(field.pack>=dungeonPacks.length||field.pack*dungeonPackSize-defeated>2)return;
 const [dx,dy]=dungeonPacks[field.pack++],life=fieldEnemyLife();
 const elitePack=field.pack===dungeonPacks.length&&isBreakthrough(field.tier);
 for(let i=0;i<dungeonPackSize;i++){
  const x=field.hero.x+dx+(i%4-1.5)*19+(Math.random()-.5)*7;
  const y=field.hero.y+dy+(Math.floor(i/4)-.5)*20+(Math.random()-.5)*7;
  // Split eight fighters' HP as 1.7 + 7 × 0.9. Street elites have separate loot.
  const hp=elitePack?life/10*(i===0?17:9):life;
  const enemy=makeEnemy(x,y,hp,i%3?'hood':'school',i%5);
  if(elitePack&&i===0){enemy.dungeonElite=true;enemy.label='돌파 정예'}
  mobs.push(enemy);
  if(i<4)fx.push({type:13,x,y:y-18,t:0,life:.46,art:'fxSpawn',size:43});
 }
 if(field.pack===1)return;
 for(const id of equipped()){
  if(id==null||!isActive(id))continue;
  const skill=skillData[id];
  if(isFam(skill,'돌진')||isFam(skill,'휩쓸기'))cd[id]=Math.max(0,cd[id]-.8);
 }
}
function spawn(){
 defeated=0;waveAge=0;
 if(!field)clearInvasion();
 if(movingArena())fixArenaCamera();
 if(mode==='dungeon'){tickDungeonPacks();return}
 formation=mode==='raid'?0:(s.wave-1+2*(s.stage-1))%formations.length;
 const x=hero.x+(mode==='raid'?arenaLimit:170),y=hero.y-64;
 const life=!field?ringHealth():fieldEnemyLife()*(mode==='raid'?1:mode==='trial'?60:curve.bossHp);
 const enemy=makeEnemy(x,y,life,'boss',formation%5),opponent=field?null:ringBoss();
 const colossus=opponent?opponent.skin==='colossus':s.stage%2===0&&mode!=='raid';
 enemy.skin=colossus?'colossus':null;
 enemy.ai=colossus?'colossus':'champion';
 if(opponent){enemy.ring=opponent;enemy.districtSprite=opponent.sprite}
 mobs.push(enemy);
 fx.push({type:13,x,y:y-18,t:0,life:.46,art:'fxSpawn',size:87});
}
function advance(m,dt){
 const dx=hero.x-m.x,dy=hero.y-m.y,d=Math.hypot(dx,dy),aim=Math.atan2(dy,dx);
 const boss=m.type==='boss',reach=boss?39:28;
 m.hit-=dt;m.timer-=dt;
 if(m.skin==='colossus'&&(!m.ring||!m.ring.heavy&&!m.ring.charge&&!m.ring.retreat)){
  m.slamCooldown-=dt;
  if(m.warning){
   m.warning.left-=dt;
   if(m.warning.left<=0){
    const {x,y}=m.warning;
    fx.push({type:10,x,y,t:0,life:.34});
    if(Math.hypot(hero.x-x,hero.y-y)<=52)takeHit(16);
    m.warning=null;m.slamCooldown=3.2;
   }
   return;
  }
  if(m.slamCooldown<=0&&d<155&&m.state==='approach'){
   m.warning={x:hero.x+hero.vx*.42,y:hero.y+hero.vy*.42,left:.7};return;
  }
 }
 if(m.ai&&specialAi(m,dt,d,dx,dy))return;
 let heading=aim,speed=0,pace=m.enraged?1.3:1;
 if(m.state==='approach'){
  if(d<=reach){
   m.state='windup';m.timer=boss?.42:m.band?.windup??.18;m.heading=aim;
  }else{
   // The lateral component fades at melee range; every route closes on the boxer.
   const beat=waveAge*2+m.phase;
   const bend=[0,.56,.38*Math.sin(beat),.72,.47*Math.cos(beat)][m.style];
   // Aim ahead of the boxer, but never as far as the enemy's own distance: an enemy standing on its
   // lead point would hover in front of the boxer forever and stall the wave for short-range decks.
   const lead=boss?0:Math.min([0,.8,.2,1.25,.45][m.style]*clamp((d-reach)/65,0,1),d*.6/(Math.hypot(hero.vx,hero.vy)||1));
   heading=Math.atan2(dy+hero.vy*lead,dx+hero.vx*lead)+m.hand*bend*clamp((d-reach)/85,0,1);
   speed=boss?100:(108+7*m.style+18*Math.sin(beat))*(m.band?.speed??1);
  }
 }else if(m.state==='windup'){
  if(m.timer<=0){
   m.state='strike';m.timer=.14;
   const forward=dx*Math.cos(m.heading)+dy*Math.sin(m.heading);
   if(d<=reach+5&&forward>=-2){
    if(m.heavySwing){
     recordBossMove(m,takeHit(bossHit(m)*3.2)==='hit'?'heavyHits':'heavyBlocked');
     kick(6);sfx('boom');
    }else takeHit(bossHit(m));
   }
   m.heavySwing=false;
  }
 }else if(m.state==='strike'){
  heading=m.heading;speed=24;
  if(m.timer<=0){m.state='recover';m.timer=.32+.12*(1+Math.sin(m.phase))}
 }else{
  heading=aim+Math.PI;speed=23;
  if(m.timer<=0)m.state='approach';
 }
 m.x+=Math.cos(heading)*speed*pace*dt;
 m.y+=Math.sin(heading)*speed*pace*dt;
}
function separate(){
 const gap=23,buckets=new Map();
 for(const m of mobs){
  const col=Math.floor(m.x/gap),row=Math.floor(m.y/gap);
  for(let y=row-1;y<=row+1;y++)for(let x=col-1;x<=col+1;x++){
   const group=buckets.get(x+','+y);if(!group)continue;
   for(const other of group){
    const dx=m.x-other.x,dy=m.y-other.y,sq=dx*dx+dy*dy;
    if(sq>=gap*gap)continue;
    const d=Math.sqrt(sq)||.01,push=(gap-d)*.47/d;
    m.x+=dx*push;m.y+=dy*push;other.x-=dx*push;other.y-=dy*push;
   }
  }
  const key=Math.floor(m.x/gap)+','+Math.floor(m.y/gap);
  if(!buckets.has(key))buckets.set(key,[]);
  buckets.get(key).push(m);
 }

}
const sweepRadius=112,rushLength=210,rushWidth=43,rushTravelTime=.18;
function inLane(x,y,dx,dy){
 const forward=x*dx+y*dy;
 return forward>=-12&&forward<=rushLength&&Math.abs(x*dy-y*dx)<=rushWidth;
}
function direction(target){return Math.atan2(target.y-hero.y,target.x-hero.x)}
function rushAngle(near){
 if(near===focusedInvader())return direction(near);
 let best=direction(near),score=0;
 for(const candidate of mobs){
  if(candidate.hp<=0)continue;
  const angle=direction(candidate),dx=Math.cos(angle),dy=Math.sin(angle);
  let hits=0;
  for(const m of mobs)if(m.hp>0&&inLane(m.x-hero.x,m.y-hero.y,dx,dy))hits++;
  if(hits>score){best=angle;score=hits}
 }
 return best;
}
// Data-driven skill combat. Every hit goes through strike() so links, states and rewards stay consistent.
const nearestTo=(x,y,range,skip=null)=>{let best=null,d=range;for(const m of mobs){if(m.hp<=0||m===skip)continue;const r=Math.hypot(m.x-x,m.y-y);if(r<=d){best=m;d=r}}return best};
const alive=m=>m&&m.hp>0&&mobs.includes(m);
function schedule(delay,run){if(delay<=0)run();else hitQueue.push({t:delay,run})}
function openUp(m,seconds){
 if(!m||m.hp<=0||!(seconds>0))return;
 if(seconds>=(m.open||0)){
  m.open=seconds;
  if(m.raidOpening)m.raidOpening=false;
 }
 if(m.armor>0)breakArmor(m);
}
function interrupt(m){
 if(m.state!=='windup')return false;
 if(m.heavySwing){m.heavySwing=false;recordBossMove(m,'heavyStops')}
 m.state='recover';m.timer=.6;return true;
}
function strike(m,mult,o={}){
 if(!alive(m))return 0;
 const id=o.id??null,skill=id!=null?skillData[id]:null,c=o.cast,fixed=o.fixed!=null;
 let damage=fixed?o.fixed:heroAttack()*mult,finisher=false,critical=false;
 let directBonus=0,bossBonus=0,criticalBonus=0,resonant=1;
 if(!fixed){
  if(skill&&!o.basic){
   damage*=skillLevelScale(id);
   directBonus=link(id,'damage');damage*=1+directBonus;
   if(c)damage*=c.boost;
   if(m.type==='boss'){bossBonus=link(id,'boss');damage*=1+bossBonus}
   if(o.first)damage*=1+link(id,'firstHit');
   if(o.last&&c&&c.misses===0)damage*=1+link(id,'lastHit');
   if(m.bruise>0&&isFam(skill,'연타'))damage*=1+link(id,'bruise');
   if(m.weak>0&&isFam(skill,'강타'))damage*=1+link(id,'weakSpot');
   const execute=link(id,'execute');if(execute>0)damage*=1+execute*(1-Math.max(0,m.hp)/m.max);
   const press=o.extra?0:link(id,'stackHit');
   if(press>0){const stacks=m.pressT>0?m.press||0:0;damage*=1+stacks*press;m.press=Math.min(10,stacks+1);m.pressT=5}
   if(momentum>0)damage*=1+momentum*link(id,'tempo');
   if(awaken>0)damage*=1+link(id,'awakenDmg');
  }
  if(m.retreatLeft>0&&skill&&!o.basic&&isFam(skill,'돌진')){
   m.retreatLeft=0;openUp(m,2);recordBossMove(m,'pursuits');
   fx.push({type:11,x:m.x,y:m.y-66,t:0,life:.8,label:'추격 성공!',size:16,color:'#87ffe1'});
  }
  // State layer: an opening adds 25%, or a 강타 hit cashes it in as a finisher (x3, more with 급소 집중).
  if(m.open>0){if(skill&&!o.extra&&!o.basic&&isFam(skill,'강타')){finisher=true;damage*=3+link(id,'finisherPlus');m.open=0}else damage*=1.25}
  if(skill&&!o.basic){resonant=resonance(id);damage*=resonant}
  if(m.armor>0&&!finisher)damage*=.3;
  if(m.ai==='invader'&&o.area)damage*=.4;
  if(momentum>0)damage*=1+momentum*momentumPer;
  if(focusTime>0)damage*=1+focusBonus;
  const chance=stats[5].value(s.critRate)+(o.timing?link(id,'timingCrit')*100:0);
  critical=Math.random()*100<chance;
  if(critical){
   criticalBonus=skill?link(id,'critPower'):0;
   damage*=stats[4].value(s.critPower)/100+criticalBonus;
  }
 }
 const dmg=Math.round(damage),dealt=Math.min(Math.max(0,m.hp),dmg);
 if(c){c.total+=dmg;c.hits++}
 if(finisher){
  recordBossMove(m,'finishers');
  if(mode==='raid'&&m.raidOpening)creditRaidFinisher(m,dealt);
  freeze(.08);kick(7);sfx('crit');gainMomentum(.05);fx.push({type:11,x:m.x,y:m.y-46,t:0,life:.8,label:'FINISH '+combatDmgFmt(mode==='raid'?dealt:dmg),size:20,color:'#ff9a3d'});
 }
 else if(critical&&(m.type==='boss'||(skill&&skill.power>=3))){freeze(.05);kick(5);sfx('crit')}else if(!fixed)sfx(critical?'crit':'hit');
 const meterKey=o.basic||!skill?'basic':id;meter[meterKey]=(meter[meterKey]||0)+dmg;if(mode==='dummy')dummyMeter[meterKey]=(dummyMeter[meterKey]||0)+dmg;
 if(!field?.practice){
  if(dmg>(rpg.bestHit||0))rpg.bestHit=dmg;
  sessionDamage+=dealt;
 }
 m.hp-=dmg;m.hit=.18;
 if(skill&&!o.basic&&dealt>0){
  if(resonant>1)showSkillSynergy(id,'공명 ×'+resonant,2);
  else if(bossBonus>0)showSkillSynergy(id,'보스 피해 +'+synergyPercent(bossBonus),1);
  else if(criticalBonus>0)showSkillSynergy(id,'치명타 강화',1);
  else if(c?.synergyBoost>0)showSkillSynergy(id,'연계 피해 +'+synergyPercent(c.synergyBoost),1);
  else if(directBonus>0)showSkillSynergy(id,'피해 +'+synergyPercent(directBonus));
  confirmPracticeLink(id);
 }
 if(mode==='trial'||mode==='dummy')trialDamage+=dmg;
 if(skill&&!o.extra&&!o.basic&&c){
  const refund=link(id,'refund');
  if(refund>0&&c.refund<skill.period*refund*2){
   const r=Math.min(skill.period*refund*.4,skill.period*refund*2-c.refund);
   if(cd[id]>0)showSkillSynergy(id,'쿨타임 감소',1);
   c.refund+=r;cd[id]=Math.max(0,cd[id]-r);
  }
  const leech=link(id,'leech');
  // Heal from health actually removed, limited by a per-second budget.
  if(leech>0&&leechBudget>0){
   const heal=Math.min(dealt*leech,leechBudget);
   if(heal>0&&hp<maxHp())showSkillSynergy(id,'체력 흡수');
   leechBudget-=heal;hp=Math.min(maxHp(),hp+heal);
  }
  // 표식: 돌진 hits leave a mark, 휩쓸기 hits pop it and splash the neighbours. Capped per cast.
  if(isFam(skill,'돌진')&&!(m.mark>0&&isFam(skill,'휩쓸기')))m.mark=4+link(id,'markTime');
  else if(m.mark>0&&isFam(skill,'휩쓸기')&&c.pops<12){
   const blastBonus=link(id,'markBoom');
   m.mark=0;c.pops++;detonate(m,dmg*(.6+blastBonus),id,c,blastBonus);
   if(c.pops===5)for(const a of partners(id,'markBoom','돌진')){cd[a]=0;fx.push({type:11,x:hero.x,y:hero.y-92,t:0,life:.8,label:skillData[a].name+' 재장전',size:14,color:'#ffb43d'})}
  }
  // Bridge feeds between the two actives a 가교 passive joins.
  if(isFam(skill,'연타')){
   const feed=link(id,'feed');
   if(feed>0&&c.feed<.9){const r=Math.min(feed,.9-c.feed);c.feed+=r;for(const a of partners(id,'feed','휩쓸기'))cd[a]=Math.max(0,cd[a]-r)}
   const open=o.last?link(id,'jabOpen'):0;
   if(open>0&&!(m.openCd>0)&&m.hp>0){openUp(m,open);m.openCd=5}
  }
  if(isFam(skill,'휩쓸기')&&link(id,'bruise')>0)m.bruise=4;
  if(isFam(skill,'리듬')&&link(id,'weakSpot')>0)m.weak=4;
  if(o.first&&isFam(skill,'반격')&&time>=counterGuardAt){const seconds=link(id,'counterGuard');if(seconds>0){counterGuardAt=time+4;guardUp(partners(id,'counterGuard','가드')[0]??null,seconds,.35)}}
  if(finisher){
   const boost=link(id,'finishFeed');if(boost>0)for(const a of partners(id,'finishFeed','연타')){cd[a]=0;jabBoost[a]=boost}
   const cut=link(id,'counterFinish');if(cut>0)for(const a of partners(id,'counterFinish','반격'))cd[a]*=1-cut;
   for(const a of partners(id,'weakSpot','리듬'))if(!skillData[a].steady)cd[a]=0;
  }
  if((finisher||m.hp<=0)&&isFam(skill,'강타')&&time>=strikeGuardAt){
   const seconds=link(id,'strikeGuard');
   if(seconds>0){strikeGuardAt=time+3;guardUp(partners(id,'strikeGuard','가드')[0]??null,seconds,.35)}
  }
  if(m.hp<=0){const back=link(id,'killRefund');if(back>0&&c.killRefund<skill.period*.5){const r=Math.min(back,skill.period*.5-c.killRefund);c.killRefund+=r;cd[id]=Math.max(0,cd[id]-r)}}
 }
 const x=m.x-hero.x,y=m.y-hero.y,r=Math.hypot(x,y)||1,knock=o.knock??skill?.knock??4;
 // A planted heavy attack can be interrupted, but ordinary jab knockback must not silently cancel it.
 if(!m.heavySwing){m.x+=x/r*knock;m.y+=y/r*knock}
 if(movingArena())keepInArena(m);
 if(!c||c.labels++<3)fx.push({type:3,x:m.x,y:m.y-25,t:0,life:.42,label:combatDmgFmt(dmg)+(critical?'!':''),crit:critical});
 if(m.hp<=0){
  rewardKill(m,id);onKill(m);
  fx.push({type:4,x:m.x,y:m.y-10,a:Math.atan2(y,x),t:0,life:.38,skin:m.skin||m.type,sprite:mobSprite(m)});
  if(c){
   c.kills++;
   if(mode==='dungeon'){
    field.multi=Math.max(field.multi,c.kills);
    if(c.kills>=2)showEncounterNotice(skill.name+' · '+c.kills+'명 처치');
   }else if(c.kills>=3){
    if(!c.ko){
     c.ko={type:5,x:W/2,y:H*.245,life:.84};fx.push(c.ko);
    }
    c.ko.t=0;c.ko.label=c.kills+' K.O.';
   }
  }
 }
 return dmg;
}
// A popped mark deals a fixed share of the popping hit to everything close to the marked enemy.
function detonate(center,amount,id,c,bonus){
 fx.push({type:12,x:center.x,y:center.y-12,t:0,life:.35});
 for(const m of [...mobs]){
  if(m!==center&&m.hp>0&&Math.hypot(m.x-center.x,m.y-center.y)<=55){
   if(strike(m,0,{id,cast:c,extra:true,fixed:amount,knock:3})>0&&bonus>0)showSkillSynergy(id,'표식 폭발 강화',1);
  }
 }
}
// Multi-hit chains move to the nearest enemy when the target falls, and count misses for 원투 리듬.
function chain(id,c,target,mults,gap,range,extra={}){
 let current=target;
 mults.forEach((mult,i)=>schedule(i*gap,()=>{
  if(!alive(current))current=nearestTo(hero.x,hero.y,range+20);
  if(!current){c.misses++;return}
  fx.push({type:i%2?7:0,x:hero.x,y:hero.y-12,a:direction(current),t:0,life:.22});
  strike(current,mult,{id,cast:c,first:i===0,last:i===mults.length-1,...(i===mults.length-1?extra.lastOptions:{})});
  if(i===mults.length-1&&extra.after)extra.after(current);
 }));
 return (mults.length-1)*gap;
}
function area(id,c,test,mult,options={},deferHit){
 const hit=mobs.filter(m=>m.hp>0&&test(m)),crowd=options.extra?0:link(id,'crowd');
 const bonus=1+Math.min(1,hit.length*crowd);
 const apply=m=>{strike(m,mult*bonus,{id,cast:c,area:true,...options});if(options.openAfter)openUp(m,options.openAfter)};
 for(const m of hit){if(deferHit)deferHit(m,()=>apply(m));else apply(m)}
 // 템포 업: a big sweep feeds 기세, at most once every 2 seconds.
 if(!options.extra&&hit.length>=5&&link(id,'tempo')>0&&time>=tempoAt){tempoAt=time+2;gainMomentum(.05)}
 if(!options.extra&&hit.length>=5&&time>=waveGuardAt){const seconds=link(id,'waveGuard');if(seconds>0){waveGuardAt=time+4;guardUp(partners(id,'waveGuard','가드')[0]??null,seconds,.35)}}
 return hit.length;
}
function guardUp(id,seconds,cut){
 const total=Math.min(.8,cut+link(id,'guardPlus'));
 shieldCut=shieldTime>0?Math.max(shieldCut,total):total;shieldTime=Math.max(shieldTime,seconds);if(id!=null){shieldBy=id;shieldFeeds=0}
 const chin=link(id,'chin');if(chin>0)chinCut=Math.max(chinCut,chin);
 fx.push({type:10,x:hero.x,y:hero.y-18,t:0,life:.4});
}
const counterActions=new Set(['counter','slip','checkHook','weave','backstep','parry','sidestep','fullCounter','intercept']);
const threatActions=new Set(['guard','stomp','slip','weave','backstep','parry','sidestep','fullCounter','shoulder']);
function pickTarget(id){
 if(dash?.rush)return null;
 const skill=skillData[id],range=skill.range*(1+(skill.radius?link(id,'range'):0))*(1+(isFam(skill,'연타')?link(id,'reach'):0));
 if(mode==='raid'){
  const boss=mobs[0];
  if(boss?.charge&&isFam(skill,'돌진'))return null;
  if(isFam(skill,'강타')&&encounterSeconds.raid-encounterRemaining<2.5){
   if(!companions[1].openings||field.chargePassed&&time-field.chargePassedAt<.15)return null;
  }
 }
 const opponent=!field&&s.wave===bossWave?ringBoss():null;
 const waitForThreat=opponent?.charge||opponent?.heavy;
 if(waitForThreat&&skill.action==='slip')return threatNow()||null;
 if(opponent?.retreat&&skill.action==='rush'&&!mobs.some(m=>m.retreatLeft>0&&distance(m)>70))return null;
 if(opponent?.heavy&&skill.action==='counter'&&!mobs.some(m=>m.heavySwing))return null;
 const focus=focusedInvader(range);
 if(skill.action==='champion')return champTime>0?null:nearestTo(hero.x,hero.y,range);
 if(counterActions.has(skill.action)){
  // Counters wait for an enemy wind-up, then fall back to a plain strike so they never stall.
  if(focus?.state==='windup')return focus;
  let best=null,d=range;
  for(const m of mobs)if(m.hp>0&&m.state==='windup'){const r=distance(m)-(skill.action==='intercept'&&(m.type==='boss'||m.bonus||m.elite)?1e4:0);if(r<=d){best=m;d=r}}
  if(best)return best;
  if(readyTime[id]<1.5)return threatActions.has(skill.action)&&threatNow()?nearestTo(hero.x,hero.y,range)||threatNow():null;
 }
 if((skill.action==='guard'||skill.action==='shoulder')&&shieldTime>0)return null;
 const threat=threatActions.has(skill.action)&&threatNow();
 if(threat)return skill.action==='slip'||skill.action==='fullCounter'?threat:nearestTo(hero.x,hero.y,range)||threat;
 if(waitForThreat&&skill.action==='guard')return null;
 if(focus)return focus;
 if(skill.action==='overhand'||skill.action==='stepIn'){
  // Finishers look for an opening first, then the toughest enemy in reach.
  let best=null,score=-1;
  for(const m of mobs){if(m.hp<=0||distance(m)>range)continue;const value=(m.open>0&&skill.action==='overhand'?1e300:0)+m.hp;if(value>score){best=m;score=value}}
  return best;
 }
 return nearestTo(hero.x,hero.y,range);
}
function cast(id,target){
 const skill=skillData[id],c={id,kills:0,misses:0,refund:0,labels:0,ko:null,total:0,hits:0,pops:0,feed:0,killRefund:0,boost:1};
 // One-cast boosts handed over by another skill or a bridge.
 if(isFam(skill,'돌진')&&dashBoostTime>0){c.boost*=1.6;dashBoostTime=0}
 if(isFam(skill,'회피')&&evadeBoost>0){c.boost*=1+evadeBoost;evadeBoost=0}
 if(jabBoost[id]){
  c.synergyBoost=jabBoost[id];
  c.boost*=1+jabBoost[id];
  delete jabBoost[id];
 }
 if(isFam(skill,'강타')&&rage>0){const per=link(id,'rage');if(per>0){c.boost*=1+rage*per;rage=0}}
 if(isFam(skill,'연타')&&rollCharge>0&&skill.power>0){c.boost*=1+rollCharge*.25;rollCharge=0}
 if(isFam(skill,'휩쓸기')&&waveCharge>0){const per=link(id,'guardWave');if(per>0){c.boost*=1+waveCharge*per;waveCharge=0}}
 if(roundFresh&&isFam(skill,'리듬')){const first=link(id,'roundStart');if(first>0){c.boost*=1+first;roundFresh=false}}
 if(isFam(skill,'리듬')){const next=link(id,'comboSet');if(next>0)for(const a of partners(id,'comboSet','연타'))jabBoost[a]=Math.max(jabBoost[a]||0,next)}
 if(isFam(skill,'회피')){const cut=link(id,'evadeFeed');if(cut>0)for(const a of partners(id,'evadeFeed','돌진'))cd[a]*=1-cut}
 if(isFam(skill,'돌진')){const next=link(id,'dashGuard');if(next>0){evadeTime=Math.max(evadeTime,.6);evadeBoost=next}}
 if(isFam(skill,'리듬')){const cut=link(id,'tempoFeed');if(cut>0)for(const a of partners(id,'tempoFeed','휩쓸기'))cd[a]*=1-cut}
 kick({blast:7,stomp:6,rush:5,overhand:6,stepIn:5,corkscrew:6,fullCounter:6,pivot:5,intercept:4,sidestep:4,uppercut:4,bodyBlow:4,sweep:3,shovel:3,weave:3,doubleHook:3,counter:3}[skill.action]||0);sfx('swing');
 cd[id]=skillCooldown(id);readyTime[id]=0;
 const a=skill.action==='rush'?rushAngle(target):direction(target),dx=Math.cos(a),dy=Math.sin(a),ox=hero.x,oy=hero.y;
 pose=skill.pose;artPose=skillArtPose[skill.action]??familyArtPose[skill.family]??4;poseTime=.22;hero.face=dx<0?-1:1;
 // 기세: alternate a linked rhythm skill with any other active.
 const pace=link(id,'pace'),previous=lastCast;
 if(previous!=null&&previous!==id){
  const previousPace=link(previous,'pace');
  if((pace>0)!==(previousPace>0))gainMomentum(Math.max(pace,previousPace));
 }
 lastCast=id;
 // Resonant casts build 기세 at most once every 2.5 seconds so 각성 stays an event, not a state.
 if(resonance(id)>1&&time-(cast.resonanceAt??-9)>=2.5){cast.resonanceAt=time;gainMomentum(.05)}
 const radius=(skill.radius||0)*(1+link(id,'range')),openTime=(skill.open||0)+link(id,'openTime');
 const windup=target.state==='windup';
 let end=0;const fxStart=fx.length;
 switch(skill.action){
  case 'jab':end=chain(id,c,target,Array(skill.hits).fill(skill.power),.07,skill.range);break;
  case 'flurry':end=chain(id,c,target,Array(skill.hits).fill(skill.power),.08,skill.range);break;
  case 'doubleJab':{
   const second=nearestTo(hero.x,hero.y,skill.range+16,target)||target;
   fx.push({type:0,x:ox,y:oy-12,a,t:0,life:.24});
   strike(target,skill.power,{id,cast:c,first:true});
   schedule(.1,()=>{if(alive(second)){fx.push({type:0,x:hero.x,y:hero.y-12,a:direction(second),t:0,life:.24});strike(second,skill.power,{id,cast:c,last:true})}else c.misses++});
   end=.1;break;
  }
  case 'oneTwo':end=chain(id,c,target,[skill.power,skill.second],.12,skill.range,{after:m=>openUp(m,openTime)});break;
  case 'feint':
   openUp(target,openTime);fx.push({type:9,x:ox,y:oy,a:hero.face,t:0,life:.3});
   end=.15+chain(id,c,target,[skill.power,skill.second],.12,skill.range);break;
  case 'bodyBlow':
   fx.push({type:6,x:target.x,y:target.y-12,a,t:0,life:.4});
   strike(target,skill.power,{id,cast:c,first:true,last:true});openUp(target,openTime);break;
  case 'sweep':
   fx.push({type:1,x:ox,y:oy-12,a,t:0,life:.48,r:radius});
   area(id,c,m=>Math.hypot(m.x-ox,m.y-oy)<=radius,skill.power);break;
  case 'blast':
   fx.push({type:8,x:ox,y:oy-12,a,t:0,life:.62});
   area(id,c,m=>Math.hypot(m.x-ox,m.y-oy)<=radius,skill.power);break;
  case 'doubleHook':
   fx.push({type:1,x:ox,y:oy-12,a,t:0,life:.4,r:radius});
   for(const [side,delay] of [[1,0],[-1,.15]])schedule(delay,()=>{
    if(delay)fx.push({type:1,x:hero.x,y:hero.y-12,a,t:0,life:.4,r:radius});
    area(id,c,m=>{const x=m.x-hero.x,y=m.y-hero.y;return Math.hypot(x,y)<=radius&&side*(dx*y-dy*x)>=0},skill.power,{last:delay>0});
   });
   end=.15;break;
  case 'uppercut':
   fx.push({type:6,x:target.x,y:target.y-12,a,t:0,life:.45});
   strike(target,skill.power,{id,cast:c,first:true});
   area(id,c,m=>m!==target&&Math.hypot(m.x-target.x,m.y-target.y)<=radius,skill.power*.7);break;
  case 'rush':{
   const inPath=m=>inLane(m.x-ox,m.y-oy,dx,dy);
   if(isOrdinaryHunt()||movingArena()){
    const forward=m=>(m.x-ox)*dx+(m.y-oy)*dy;
    let farthest=0;
    for(const m of mobs)if(m.hp>0&&inPath(m))farthest=Math.max(farthest,forward(m));
    // The advancing boss closes the last 18 units during the initial 0.18 s rush.
    const firstRaidRush=mode==='raid'&&!field.chargePassed&&farthest>56;
    const length=firstRaidRush?farthest-56:clamp(farthest+12,100,rushLength),impacts=[];
    dash={dx:dx*length/rushTravelTime,dy:dy*length/rushTravelTime,remaining:rushTravelTime,rush:{length,forward,impacts}};
    fx.push({type:2,x:ox,y:oy-12,a,t:0,life:.38,travel:rushTravelTime,length});
    area(id,c,inPath,skill.power,{},(enemy,hit)=>impacts.push({enemy,hit}));
    end=rushTravelTime;
   }else{
    fx.push({type:2,x:ox,y:oy-12,a,t:0,life:.52});
    area(id,c,inPath,skill.power);
   }
   if(link(id,'trail')>0)schedule(.35,()=>{
    fx.push({type:2,x:ox,y:oy-12,a,t:0,life:.4});
    area(id,c,inPath,skill.power*link(id,'trail'),{extra:true,knock:2});
   });
   if(link(id,'flurry')>0){flurryHits=3;flurryBonus=link(id,'flurry')}
   break;
  }
  case 'stomp':
   fx.push({type:8,x:ox,y:oy-12,a,t:0,life:.62});
   area(id,c,m=>Math.hypot(m.x-ox,m.y-oy)<=radius,skill.power);guardUp(id,skill.guard,skill.cut);break;
  case 'guard':guardUp(id,skill.guard,skill.cut);break;
  case 'counter':{
   fx.push({type:7,x:ox,y:oy-12,a,t:0,life:.38});
   const broke=windup&&interrupt(target);
   area(id,c,m=>{const x=m.x-ox,y=m.y-oy,r=Math.hypot(x,y);return r<=152&&x*dx+y*dy>=r*.65&&m!==target},skill.power);
   strike(target,skill.power*(broke?1.5:1),{id,cast:c,first:true,timing:broke});
   if(broke){onBroke(id,c);openUp(target,1.5+link(id,'openTime'));if(link(id,'counterReady')>0)counterBonus=link(id,'counterReady')}
   break;
  }
  case 'checkHook':{
   fx.push({type:1,x:ox,y:oy-12,a,t:0,life:.38,r:radius});
   fx.push({type:9,x:ox,y:oy,a:hero.face,t:0,life:.25});
   let broke=false;
   for(const m of [...mobs]){
    const x=m.x-ox,y=m.y-oy,r=Math.hypot(x,y);
    if(m.hp<=0||r>radius||x*dx+y*dy<r*.35)continue;
    const stopped=m.state==='windup'&&interrupt(m);broke||=stopped;
    strike(m,skill.power*(stopped?1.5:1),{id,cast:c,timing:stopped});
   }
   if(broke)onBroke(id,c);
   if(broke&&link(id,'counterReady')>0)counterBonus=link(id,'counterReady');
   break;
  }
  case 'overhand':{
   fx.push({type:6,x:target.x,y:target.y-12,a,t:0,life:.5});
   strike(target,skill.power,{id,cast:c,first:true,last:true});
   if(target.hp<=0){const tx=target.x,ty=target.y;fx.push({type:8,x:tx,y:ty-12,a,t:0,life:.5});area(id,c,m=>Math.hypot(m.x-tx,m.y-ty)<=radius,skill.power*.5,{extra:true})}
   break;
  }
  case 'shovel':
   fx.push({type:1,x:ox,y:oy-12,a,t:0,life:.44,r:radius});
   area(id,c,m=>{const x=m.x-ox,y=m.y-oy,r=Math.hypot(x,y);return r<=radius&&x*dx+y*dy>=r*.2},skill.power,{openAfter:openTime});break;
  case 'stepIn':{
   const reach=distance(target);
   fx.push({type:2,x:ox,y:oy-12,a,t:0,life:.4});
   area(id,c,m=>{if(m===target)return false;const x=m.x-ox,y=m.y-oy,f=x*dx+y*dy;return f>=0&&f<=reach&&Math.abs(x*dy-y*dx)<=26},skill.power*.4);
   strike(target,skill.power,{id,cast:c,first:true,last:true});
   if(isOrdinaryHunt()||movingArena())dash={dx:dx*600,dy:dy*350,remaining:.1};
   break;
  }
  case 'dashJab':{
   const picked=[target];
   for(let n=0;n<2;n++){let best=null,d=skill.range+10;for(const m of mobs){if(m.hp<=0||picked.includes(m))continue;const r=distance(m);if(r<d){best=m;d=r}}if(best)picked.push(best)}
   for(let i=0;i<skill.hits;i++)schedule(i*.09,()=>{
    const wanted=picked[i%picked.length],m=alive(wanted)?wanted:nearestTo(hero.x,hero.y,skill.range+10);
    if(!m){c.misses++;return}
    fx.push({type:9,x:m.x-20*hero.face,y:m.y,a:hero.face,t:0,life:.25});fx.push({type:0,x:m.x-20*hero.face,y:m.y-12,a:0,t:0,life:.22});
    strike(m,skill.power,{id,cast:c,first:i===0,last:i===skill.hits-1});
   });
   end=(skill.hits-1)*.09;break;
  }
  case 'weave':{
   const dodge=windup||!!threatNow();
   if(dodge){evadeTime=Math.max(evadeTime,skill.evade+link(id,'evadeTime'));evadeBy=id;fx.push({type:9,x:ox,y:oy,a:hero.face,t:0,life:.35})}
   fx.push({type:1,x:ox,y:oy-12,a,t:0,life:.42,r:radius});
   area(id,c,m=>Math.hypot(m.x-ox,m.y-oy)<=radius,skill.power*(dodge?2:1));
   if(link(id,'lightFeet')>0){punchHasteTime=3;punchHaste=link(id,'lightFeet')}
   break;
  }
  case 'backstep':{
   if(windup||threatNow()){evadeTime=Math.max(evadeTime,skill.evade+link(id,'evadeTime'));evadeBy=id;fx.push({type:9,x:ox,y:oy,a:hero.face,t:0,life:.35})}
   end=chain(id,c,target,Array(skill.hits).fill(skill.power),.08,skill.range);
   dashBoostTime=4;
   if(link(id,'lightFeet')>0){punchHasteTime=3;punchHaste=link(id,'lightFeet')}
   break;
  }
  case 'parry':guardUp(id,skill.guard,skill.cut);parryTime=skill.guard;parryBy=id;break;
  case 'rushFinish':{
   const hits=awaken>0?14:skill.hits+2*momentum;
   if(awaken<=0){momentum=0;momentumTime=0}
   end=chain(id,c,target,Array(hits).fill(skill.power),.05,skill.range);break;
  }
  case 'slip':{
   const dodge=windup||!!threatNow();
   if(dodge){evadeBy=id;evadeTime=skill.evade+link(id,'evadeTime');fx.push({type:9,x:ox,y:oy,a:hero.face,t:0,life:.35})}
   const broke=dodge&&interrupt(target);
   fx.push({type:7,x:ox,y:oy-12,a,t:0,life:.3});
   strike(target,skill.power*(broke?1.5:1),{id,cast:c,first:true,last:true,timing:broke});
   if(broke)onBroke(id,c);
   if(broke&&link(id,'counterReady')>0)counterBonus=link(id,'counterReady');
   if(link(id,'lightFeet')>0){punchHasteTime=3;punchHaste=link(id,'lightFeet')}
   break;
  }
  case 'corkscrew':{
   fx.push({type:2,x:ox,y:oy-12,a,t:0,life:.36});fx.push({type:6,x:target.x,y:target.y-12,a,t:0,life:.4});
   const armored=target.armor>0;if(armored)breakArmor(target);
   area(id,c,m=>{if(m===target)return false;const x=m.x-target.x,y=m.y-target.y,f=x*dx+y*dy;return f>=0&&f<=90&&Math.abs(x*dy-y*dx)<=22},skill.power*.5,{extra:true});
   strike(target,skill.power*(armored?2.5:1),{id,cast:c,first:true,last:true});
   break;
  }
  case 'pivot':
   fx.push({type:9,x:ox,y:oy,a:hero.face,t:0,life:.3});fx.push({type:2,x:ox,y:oy-12,a,t:0,life:.5});
   area(id,c,m=>inLane(m.x-ox,m.y-oy,dx,dy),skill.power);
   if(isOrdinaryHunt()||movingArena())dash={dx:dx*700,dy:dy*420,remaining:.1};
   break;
  case 'sidestep':{
   const dodge=windup||!!threatNow();
   if(dodge){evadeBy=id;evadeTime=Math.max(evadeTime,skill.evade+link(id,'evadeTime'));fx.push({type:9,x:ox,y:oy,a:hero.face,t:0,life:.35});openUp(target,2+link(id,'openTime'))}
   const broke=dodge&&windup&&interrupt(target);if(broke)onBroke(id,c);
   fx.push({type:1,x:ox,y:oy-12,a,t:0,life:.36,r:60});
   strike(target,skill.power,{id,cast:c,first:true,last:true,timing:broke});
   if(link(id,'lightFeet')>0){punchHasteTime=3;punchHaste=link(id,'lightFeet')}
   break;
  }
  case 'shoulder':guardUp(id,skill.guard,skill.cut);break;
  case 'fullCounter':{
   const dodge=windup||!!threatNow();
   if(dodge){evadeBy=id;evadeTime=Math.max(evadeTime,skill.evade+link(id,'evadeTime'));fx.push({type:9,x:ox,y:oy,a:hero.face,t:0,life:.35})}
   const broke=windup&&interrupt(target);if(broke)onBroke(id,c);
   fx.push({type:7,x:ox,y:oy-12,a,t:0,life:.4});fx.push({type:6,x:target.x,y:target.y-12,a,t:0,life:.4});
   strike(target,skill.power*(broke?1.5:1),{id,cast:c,first:true,last:true,timing:broke});
   if(broke){openUp(target,1.5+link(id,'openTime'));if(link(id,'counterReady')>0)counterBonus=link(id,'counterReady')}
   break;
  }
  case 'intercept':{
   const broke=windup&&interrupt(target);if(broke)onBroke(id,c);
   fx.push({type:2,x:ox,y:oy-12,a,t:0,life:.34});
   strike(target,skill.power*(broke?1.5:1),{id,cast:c,first:true,last:true,timing:broke});
   if(broke){openUp(target,1.5+link(id,'openTime'));if(link(id,'counterReady')>0)counterBonus=link(id,'counterReady')}
   if((isOrdinaryHunt()||movingArena())&&distance(target)>70)dash={dx:dx*600,dy:dy*350,remaining:.1};
   break;
  }
  case 'infight':{
   // Jab, body hook that opens the guard, then an uppercut that lands as a finisher.
   let current=target;
   [[skill.power,0,0],[skill.second,6,.12],[skill.third,6,.26]].forEach(([mult,type,delay],i)=>schedule(delay,()=>{
    if(!alive(current))current=nearestTo(hero.x,hero.y,skill.range+20);
    if(!current){c.misses++;return}
    fx.push({type,x:type?current.x:hero.x,y:(type?current.y:hero.y)-12,a:direction(current),t:0,life:.3});
    strike(current,mult,{id,cast:c,first:i===0,last:i===2});
    if(i===1)openUp(current,openTime);
   }));
   end=.26;break;
  }
  case 'champion':
   champTime=8;gainMomentum(.05);gainMomentum(.05);fx.push({type:10,x:ox,y:oy-18,t:0,life:.5});sfx('fever');announce('챔피언 라운드 · 8초간 쿨타임 가속과 3연타 펀치');
   break;
 }
 // 재반격: a counter that fired without breaking a wind-up gets part of its cooldown back.
 if(counterActions.has(skill.action)&&skill.power>0&&!c.broke){const back=link(id,'counterRetry');if(back>0)cd[id]=Math.max(0,cd[id]-skill.period*back)}
 // Effects grow with skill level (Lv.10/20/30) and glow in the family colour when resonant.
 const tier=skillTier(id),res=resonance(id)>1?familyColors[skill.family]:null;
 for(let i=fxStart;i<fx.length;i++)if(fx[i].type!==3&&fx[i].type!==11){fx[i].tier=tier;fx[i].res=res}
 schedule(end+.14,()=>{castTotal(c,skill);if(c.hits>=4&&isFam(skill,'연타')&&time>=comboSetAt&&link(id,'comboSet')>0){comboSetAt=time+2;gainMomentum(.05)}});
 const regen=link(id,'regen');
 if(regen>0){regenRate=regenTime>0?Math.max(regenRate,regen):regen;regenTime=3;showSkillSynergy(id,'회복 효과')}
 const focus=link(id,'focus');
 if(focus>0)schedule(end+.05,()=>{const m=nearestTo(hero.x,hero.y,radius||skill.range);if(m){fx.push({type:0,x:hero.x,y:hero.y-12,a:direction(m),t:0,life:.24});strike(m,skill.power*focus,{id,cast:c,extra:true})}});
 const follow=link(id,'followJab');
 if(follow>0)schedule(end+.12,()=>{const m=alive(target)?target:nearestTo(hero.x,hero.y,skill.range+20);if(m){fx.push({type:0,x:hero.x,y:hero.y-12,a:direction(m),t:0,life:.2});strike(m,follow,{id,cast:c,extra:true})}});
}
function basicPunch(near){
 pose=1;artPose=4;poseTime=.18;hero.face=near.x<hero.x?-1:1;
 const bonus=1+counterBonus;counterBonus=0;
 if(flurryHits>0||champTime>0){
  const each=.8*(1+(flurryHits>0?flurryBonus:0))*bonus;flurryHits=0;
  for(let i=0;i<3;i++)schedule(i*.07,()=>{const m=alive(near)?near:nearestTo(hero.x,hero.y,60);if(m){fx.push({type:0,x:hero.x,y:hero.y-12,a:direction(m),t:0,life:.2});strike(m,each,{basic:true})}});
  return;
 }
 fx.push({type:0,x:hero.x,y:hero.y-12,a:direction(near),t:0,life:.24});
 strike(near,.8*bonus,{basic:true});
}
// Chapter boss wall: 30 seconds to win, otherwise farm wave 20 until combat power catches up.
let bossClock=0,quickCredit=0,bossAttempt=null,huntDowns=0;
function ringHealth(stage=s.stage){
 // The two tutorial bosses keep their old targets. Regional finals have time to combine moves.
 const factor=stage<=2?1:stage===lastStage?3.6:isChapterBoss(stage)?2.65:1.55;
 return 20*1.57*enemyScale(stage)*curve.bossHp*factor;
}
function bossPower(){return ringHealth()/(curve.bossTime*.8)}
// Combat power is an integer. Keep the unrounded ratio for automatic wave skips.
function recommendedBossPower(){return Math.ceil(bossPower())}
function startBossRound(){
 bossClock=0;s.bossWall=false;
 waveHunt=null;
 mobs=mobs.filter(m=>!m.bonus);
 bossAttempt={chapter:s.stage,hit:0,guarded:0,dodged:0,armorRaised:0,armorBreaks:0,finishers:0,
  retreats:0,pursuits:0,heavyHits:0,heavyStops:0,heavyBlocked:0};
 hp=maxHp();cd=skillData.map(()=>0);basicCooldown=0;hitQueue=[];dash=null;
 resetCombatStates();
 updateBossDebrief();
}
function recordBossMove(m,move){
 if(bossAttempt&&bossAttempt.chapter===s.stage&&!field&&s.wave===bossWave&&m.type==='boss'&&Object.hasOwn(bossAttempt,move))bossAttempt[move]++;
}
function finishBossRound(result){
 if(!bossAttempt)return;
 const boss=mobs.find(m=>m.type==='boss');
 s.lastBossReport={...bossAttempt,result,seconds:Math.round(bossClock),
  remaining:result==='격파'?0:Math.round(100*Math.max(0,boss?.hp??1)/(boss?.max??1))};
 bossAttempt=null;
}
// Auto retry needs the power target, and after a knock-out also 15% more power or health than at the loss.
function bossReady(){
 if(skillBook.open||panel.open||combatPower()<recommendedBossPower())return false;
 if(s.lastBossReport?.chapter===s.stage&&s.lastBossReport.result==='시간 초과')return combatPower()>=(s.bossFailPower||0)*1.1;
 return !s.bossFailHp||combatPower()>=(s.bossFailPower||0)*1.15||maxHp()>=s.bossFailHp*1.15;
}
function bossFailed(reason){
 s.bossFailPower=combatPower();s.bossFailHp=reason==='다운'?maxHp():0;
 finishBossRound(reason);
 mobs=[];defeated=0;wait=.8;hp=maxHp();hitQueue=[];s.wave=ordinaryWaves;s.bossWall=true;bossClock=0;save();
 $('msg').textContent='보스 도전 실패('+reason+') · 보스 공략에서 대응을 확인하세요';
 updateBossDebrief();
 if(prestigeReady())announce('승급 가능 · 콘텐츠에서 벨트 +'+prestigeGain()+'개를 받고 더 강하게 다시 시작할 수 있습니다');
 rpgEvent('bossFail');trackEvent('boss_fail',{reason,power:combatPower(),need:recommendedBossPower()});
 showBossFailure();
}
const canRetryBoss=()=>!field&&!s.campaignComplete&&s.wave===ordinaryWaves&&s.bossWall;
function challengeBoss(){
 if(!canRetryBoss())return;
 mobs=[];defeated=0;s.wave=bossWave;startBossRound();wait=.3;camera.x=hero.x-W*.48;camera.y=hero.y-H*.56;$('msg').textContent='보스 재도전';save();
}
function clearStageBoss(){
 finishBossRound('격파');
 const cleared=s.stage,previousBest=rpg.maxStage,loot=bossLoot();
 huntDowns=quickCredit=0;
 hitQueue=[];s.bossWall=false;s.bossFailPower=s.bossFailHp=0;
 rpg.forgeStones+=loot.stones;rpg.rubies+=loot.rubies;
 rpg.clearedStage=Math.max(cleared,rpg.clearedStage);
 s.campaignComplete=cleared===lastStage;
 if(s.campaignComplete)s.wave=ordinaryWaves;
 else{s.stage++;s.wave=1}
 rpg.maxStage=Math.max(s.stage,previousBest);rpg.runMax=Math.max(s.stage,rpg.runMax);
 questEvent('boss');
 rpgEvent('bossKill');
 trackEvent(isChapterBoss(cleared)?'chapter_clear':'stage_clear',{
  chapter:chapterNo(cleared),stage:cleared,seconds:Math.round(bossClock),first:loot.stones>0
 });
 updateBossDebrief();
 return showChapterClear(cleared,previousBest,loot);
}
function step(dt){
 if(bossEntranceLeft>0&&holdBossEntrance(dt))return;
 const previousField=field;
 updateRpg(dt);
 if(previousField&&!field)return;
 if(!field&&s.wave===bossWave&&bossAttempt?.chapter!==s.stage)startBossRound();
 time+=dt;poseTime-=dt;fx.forEach(e=>e.t+=dt);fx=fx.filter(e=>e.t<e.life);cd=cd.map(v=>Math.max(0,v-dt*(fever>0?1.5:1)*(awaken>0?2:1)*(champTime>0?1.3:1)));
 if(isOrdinaryHunt())tickHuntSpawns(dt);
 if(mode==='dungeon')tickDungeonPacks();
 travel(dt);
 // A rush can empty the current pack during travel. Never restart an arena here.
 if(!isOrdinaryHunt()&&!movingArena()&&!mobs.some(m=>!m.bonus)){
  wait-=dt;if(wait<=0)spawn();
  if(!mobs.length)return;
 }
 waveAge+=dt;
 for(const m of mobs){
  const charging=m.charge;
  advance(m,dt);
  if(mode==='raid'&&charging&&!m.charge){field.chargePassed=true;field.chargePassedAt=time}
  if(m.open>0)m.open-=dt;if(m.mark>0)m.mark-=dt;if(m.bruise>0)m.bruise-=dt;
  if(m.pressT>0)m.pressT-=dt;if(m.openCd>0)m.openCd-=dt;if(m.weak>0)m.weak-=dt;
 }
 if(mobs.length>1)separate();
 if(movingArena())for(const m of mobs)keepInArena(m);
 for(const q of hitQueue)q.t-=dt;
 if(hitQueue.some(q=>q.t<=0)){const due=hitQueue.filter(q=>q.t<=0);hitQueue=hitQueue.filter(q=>q.t>0);due.forEach(q=>q.run())}
 // A queued punch can finish the objective on the same tick as a lethal enemy hit.
 // Let the normal victory path settle it once. Street waves still restart on a down.
 const knockoutWin=hp<=0&&(movingArena()||!field&&s.wave===bossWave)&&defeated>=waveSize();
 if(knockoutWin)hp=0;
 else if(hp<=0){
  hero.downUntil=time+.28;fx.push({type:13,x:hero.x,y:hero.y-22,t:0,life:.55,art:'fxDown',size:78});
  if(field){finishEncounter(false);return}
  if(s.wave===bossWave){bossFailed('다운');return}
  if(!s.bossWall)huntDowns++;
  hp=maxHp();defeated=0;mobs=[];waveHunt=null;dash=null;hitQueue=[];wait=.8;
  $('msg').textContent='다운 · 현재 웨이브 재도전';return;
 }
 if(s.wave===bossWave&&!field){bossClock+=dt;if(!knockoutWin&&bossClock>=curve.bossTime){bossFailed('시간 초과');return}}
 basicCooldown-=dt;
 if(basicCooldown<=0&&!dash?.rush){
  const near=focusedInvader(40)||nearestTo(hero.x,hero.y,40);
  if(near){basicPunch(near);basicCooldown=.6/(1+rpg.machines[0]*.05)/(punchHasteTime>0?1+punchHaste:1)/(fever>0?1.6:1)}
 }
 for(const id of equipped()){
  if(id==null||!isActive(id)||!skillOpen(id)||cd[id]>0)continue;
  const target=pickTarget(id);if(target)cast(id,target);
 }
 mobs=mobs.filter(m=>m.hp>0);
 // Settle the last arena impact before a remaining dash trail can run out the clock.
 if(defeated>=waveSize()&&(!dash?.rush||movingArena())){
  if(field){finishEncounter(true);return}
  waveHunt=null;dash=null;
  mobs=mobs.filter(m=>m.bonus&&m.hp>0);
  let message='웨이브 전멸 · 다음 웨이브 진입';
  if(s.wave===bossWave){
   message=clearStageBoss();
  }else if(s.campaignComplete){
   message='챔피언의 길 완주 · 마지막 거리 반복 사냥';
  }else if(s.wave===ordinaryWaves&&s.bossWall&&!bossReady()){
   message='보스 권장 전투력 '+fmt(recommendedBossPower())+' · 20웨이브 반복 사냥';
  }else{
   // Only shorten a replay. New stages always require all twenty waves.
   const pace=s.stage<=rpg.clearedStage?clamp(combatPower()/bossPower()/curve.quickAt,1,curve.quickMax):1;
   quickCredit+=pace-1;const skipped=Math.min(Math.floor(quickCredit),Math.max(0,ordinaryWaves-s.wave-1));quickCredit-=Math.floor(quickCredit);
   s.wave+=1+skipped;onWaveCleared();
   if(skipped){message='쾌속 진행 · '+skipped+'웨이브 건너뜀';fx.push({type:11,x:hero.x,y:hero.y-70,t:0,life:.9,label:'쾌속 +'+skipped,size:17,color:'#7dffb0'})}
   if(s.wave===bossWave){
    if(!s.bossWall)showBossEntrance();
    startBossRound();
    message='거리 '+ordinaryWaves+'웨이브 돌파 · '+bossName()+'의 링';
    camera.x=hero.x-W*.48;camera.y=hero.y-H*.56;
   }
  }
  defeated=0;hp=Math.min(maxHp(),hp+maxHp()*.1);wait=.28;save();$('msg').textContent=message;
 }
}
const images={},frames={hero:[71,73],hood:[71,73],school:[112,96],boss:[130,89],colossus:[313,247]};
const heroSprites=['hero','heroBlue','heroCrimson','heroGold'];
const heroPortraits=['portraitHero','portraitBlue','portraitCrimson','portraitGold'];
const skinHues=[0,155,280,32];
const specialSprites={gold:'goblinGold',skill:'goblinGear',forge:'goblinForge',event:'eventMob',invader:'invader'};
const skillArtPose={doubleJab:4,dashJab:4,blast:7,uppercut:7,checkHook:5,parry:10,shoulder:10,stomp:10,champion:10};
const familyArtPose={'연타':4,'휩쓸기':5,'돌진':6,'강타':7,'반격':8,'회피':9,'가드':10,'리듬':4};
const atlasCell=96,atlasColumns=4,atlasRows=3;
const heroSprite=()=>heroSprites[rpg.skin]||'hero';
function mobSprite(m){
 return specialSprites[m.bonus]||(mode==='dummy'&&images.dummy?'dummy':m.districtSprite||m.skin||m.type);
}
function drawTexture(target,id,x,y,width,height){
 const image=images[id];
 if(!image)return false;
 target.drawImage(image,x,y,width,height);return true;
}
function hasAtlas(id){
 const image=images[id];
 return image?.naturalWidth===atlasCell*atlasColumns&&image.naturalHeight===atlasCell*atlasRows;
}
function drawAtlas(id,frame,x,y,height){
 if(!hasAtlas(id))return false;
 const image=images[id];
 ctx.drawImage(image,frame%atlasColumns*atlasCell,Math.floor(frame/atlasColumns)*atlasCell,atlasCell,atlasCell,x-height/2,y-height,height,height);
 return true;
}
function playPose(m,player){
 const walk=1+Math.floor((time*10+(m.phase||0))%3);
 if(player){
  if(hero.downUntil>time)return 11;
  if(dash?.rush)return 6;
  if(hero.hurtUntil>time)return 11;
  if(poseTime>0)return artPose||({1:4,3:5,5:6}[pose]||0);
  if(evadeTime>0)return 9;
  if(shieldTime>0)return 10;
  return hero.vx||hero.vy?walk:0;
 }
 if(m.warning||m.charge?.phase==='aim'||m.shot)return 10;
 if(m.retreatLeft>0)return 9;
 if(m.charge?.phase==='dash'||m.blinkCd>3.98&&m.bonus==='invader')return 6;
 if(m.hit>0)return 11;
 if(m.state==='windup')return 10;
 if(m.state==='strike')return m.type==='boss'?5:4;
 return m.state==='approach'?walk:0;
}
function drawHeroGhost(id,x,y,height){
 if(drawAtlas(id,9,x,y,height)||drawAtlas('hero',9,x,y,height))return;
 if(images.hero)ctx.drawImage(images.hero,3*71,5*73,71,73,x-height/2,y-height,height,height);
}
function actor(m){
 const player=m===hero,id=player?'hero':m.skin||m.type,sprite=player?heroSprite():mobSprite(m);
 const big=m.type==='boss',height=m.ring?.sprite?84:id==='colossus'?80:big?63:player?54:m.elite||m.dungeonElite?56:43;
 const facing=player?hero.face:(m.charge?.dx??(m.state==='strike'||m.state==='windup'?Math.cos(m.heading):hero.x-m.x))<0?-1:1;
 ctx.save();ctx.translate(Math.round(m.x),Math.round(m.y));ctx.fillStyle='#442e304a';ctx.beginPath();ctx.ellipse(0,0,big?17:10,4,0,0,7);ctx.fill();
 if(m.dungeonElite){
  ctx.strokeStyle='#ffcd68';ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(0,0,18,6,0,0,Math.PI*2);ctx.stroke();
 }
 ctx.scale(facing,1);
 if(m.ring)ctx.filter=m.ring.filter;
 const frame=playPose(m,player);
 if(!drawAtlas(sprite,frame,0,0,height)&&images[id]){
  if(player&&rpg.skin)ctx.filter='hue-rotate('+skinHues[rpg.skin]+'deg) saturate(1.6)';
  if(m.bonus)ctx.filter='hue-rotate('+(m.bonus==='invader'?270:95)+'deg) saturate(1.8)';
  if(!drawAtlas(id,frame,0,0,height)){
   const [w,h]=frames[id],row=player?(poseTime>0?pose:0):m.state==='strike'||m.state==='windup'?1:m.hit>0?2:0;
   const col=m.state==='windup'?1:m.state==='strike'?Math.min(5,2+Math.floor((.14-m.timer)*22)):Math.floor((time*10+(m.phase||0))%6);
   ctx.drawImage(images[id],col*w,row*h,w,h,-height*w/h/2,-height,height*w/h,height);
  }
 }
 ctx.restore();
 if(player&&s.job>0)drawJobAura(m);
 if(player&&shieldTime>0){
  ctx.save();ctx.globalAlpha=.55+.25*Math.sin(time*12);
  drawTexture(ctx,'fxGuard',m.x-28,m.y-58,56,62);
  ctx.strokeStyle='#9be2ff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(m.x,m.y-20,19,25,0,0,7);ctx.stroke();ctx.restore();
 }
 if(player&&evadeTime>0){
  ctx.save();ctx.globalAlpha=.35;ctx.translate(m.x-hero.face*10,m.y);ctx.scale(hero.face,1);drawHeroGhost(sprite,0,0,43);ctx.restore();
 }
 if(!player&&m.mark>0){
  ctx.save();ctx.strokeStyle='#ffb43d';ctx.globalAlpha=.55+.35*Math.sin(time*9);ctx.lineWidth=2.5;
  drawTexture(ctx,'fxMark',m.x-16,m.y-15,32,18);
  ctx.beginPath();ctx.ellipse(m.x,m.y-2,13,6,0,0,7);ctx.stroke();ctx.restore();
 }
 if(!player&&m.open>0){
  ctx.save();ctx.fillStyle='#ffe25f';ctx.strokeStyle='#5a2a14';ctx.lineWidth=2;const y=m.y-height-(m.dungeonElite?36:m.bonus||m.elite?18:9);
  drawTexture(ctx,'fxOpening',m.x-10,y-10,20,20);
  ctx.beginPath();ctx.moveTo(m.x,y-5);ctx.lineTo(m.x+5,y);ctx.lineTo(m.x,y+5);ctx.lineTo(m.x-5,y);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore();
 }
 if(m.bonus||m.elite){ctx.font='bold 9px system-ui';ctx.textAlign='center';ctx.fillStyle=m.bonus==='invader'?'#ff79bd':'#ffe28b';ctx.fillText(m.label||'정예',m.x,m.y-height-7)}
 if(player||big){let width=big?42:28;ctx.fillStyle='#322936';ctx.fillRect(m.x-width/2,m.y-height-2,width,3);ctx.fillStyle=player?'#37dfba':'#ff684b';ctx.fillRect(m.x-width/2,m.y-height-2,width*(player?hp/maxHp():m.hp/m.max),3)}
}
function drawDungeonElite(m){
 const x=m.x,y=m.y-62;
 ctx.save();
 ctx.font='900 13px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.lineJoin='round';
 ctx.strokeStyle='#142137';ctx.strokeText(m.label,x,y-6);
 ctx.fillStyle='#ffdb80';ctx.fillText(m.label,x,y-6);
 ctx.fillStyle='#142137';ctx.fillRect(x-23,y-3,46,6);
 ctx.fillStyle='#ffbd54';ctx.fillRect(x-22,y-2,44*m.hp/m.max,4);
 ctx.restore();
}
const chapterStreets=[
 {name:'복싱 체육관 거리',fighters:['hood','school'],elite:'골목 행동대장',floor:'streetGymFloor',front:'streetGymFront',color:'#495460',props:[0,1,2]},
 {name:'시장 거리',fighters:['districtCourier','districtPorter'],elite:'시장 짐꾼',floor:'streetMarketFloor',front:'streetMarketFront',color:'#8b5f47',props:[3,4,5]},
 {name:'구시가지 광장',fighters:['districtMask','districtCloak'],elite:'망토 추격자',floor:'streetOldtownFloor',front:'streetOldtownFront',color:'#5a6660',props:[6,8],groundProp:7},
 {name:'공방 거리',fighters:['districtTin','districtSteam'],elite:'증기 골렘',floor:'streetWorkshopFloor',front:'streetWorkshopFront',color:'#62514c',props:[9,10,11]},
 ...[
  ['역전 광장','Runner','Punk','역전 돌격대장',[1,2,6],'#505562'],
  ['야시장','Punk','Porter','야시장 터줏대감',[3,4,5],'#473450'],
  ['버스 차고지','Runner','Tin','차고지 철권',[9,11,2],'#55433b'],
  ['상가 뒷골목','Courier','Punk','골목 해결사',[4,0,6],'#33405a'],
  ['철교 아래','Cloak','Steam','철교 파수꾼',[9,10,11],'#3e484f'],
  ['부둣가','Docker','Porter','부두 짐꾼',[3,9,5],'#574537'],
  ['창고 지대','Porter','Hauler','창고 문지기',[5,2,9],'#593c37'],
  ['조선소','Tin','Docker','조선소 망치손',[9,10,11],'#344e4e'],
  ['화물 터미널','Runner','Hauler','터미널 철벽',[1,11,9],'#48494c'],
  ['컨테이너 부두','Docker','Hauler','부두 주먹왕',[9,5,11],'#59433c'],
  ['방파제','Mask','Docker','방파제 수문장',[6,8,3],'#364861'],
  ['도심 광장','Rival','Cloak','광장 추격자',[6,8,2],'#464b52'],
  ['방송국 앞','Punk','Rival','방송가 스타',[0,1,6],'#353653'],
  ['경기장 거리','Rival','Finalist','경기장 강타자',[0,1,2],'#59403d'],
  ['챔피언 거리','Cloak','Finalist','왕좌의 도전자',[0,6,8],'#483d56'],
  ['결승 경기장 앞','Hauler','Finalist','결승전 수문장',[0,1,8],'#33323d']
 ].map(([name,lead,heavy,elite,props,color],i)=>({
  name,elite,props,color,fighters:['district'+lead,'district'+heavy],
  floor:'streetDistrict'+(i+5)+'Floor',front:'streetDistrict'+(i+5)+'Front'
 }))
];
const frontSpacing=230;
const chapterStreet=(stage=s.stage)=>chapterStreets[chapterNo(stage)-1];
function sceneryVariation(index){
 const sample=Math.sin(index*127.1+311.7)*43758.5453;
 return sample-Math.floor(sample);
}
const streetPatterns=new Map();
function drawStreet(left,top){
 const {floor,front,props,groundProp,color}=chapterStreet();
 if(!streetPatterns.has(floor)&&images[floor])streetPatterns.set(floor,ctx.createPattern(images[floor],'repeat'));
 ctx.fillStyle=streetPatterns.get(floor)||color;
 ctx.fillRect(left,top,W,H);
 // Street fronts and tall props stay outside the fight area. Flat covers can sit on the paving.
 for(let block=Math.floor((left-110)/frontSpacing);block*frontSpacing<left+W+110;block++){
  const x=block*frontSpacing+75+Math.round(sceneryVariation(block)*27);
  const size=174+Math.round(sceneryVariation(block+30)*22);
  const prop=Math.floor(sceneryVariation(block+56)*props.length);
  drawTexture(ctx,front+Math.abs(block%2),x-size/2,-size*.72,size,size);
  drawTexture(ctx,'streetProp'+props[prop],x+66,10,62,62);
  drawTexture(ctx,'streetProp'+props[(prop+1)%props.length],x-37,448+Math.round(sceneryVariation(block+91)*24),60,60);
  if(groundProp!==undefined&&block%2===0)drawTexture(ctx,'streetProp'+groundProp,x+24,161+Math.round(sceneryVariation(block+123)*120),35,35);
 }
}
// Stage the face-off above the dialogue without spawning a target or running its AI.
function drawRingFaceOff(){
 const y=Math.round(H*.39);
 ctx.save();
 ctx.fillStyle='#09081766';
 for(const x of [W*.34,W*.66]){
  ctx.beginPath();ctx.ellipse(x,y-4,24,6,0,0,Math.PI*2);ctx.fill();
 }
 drawAtlas(heroSprite(),0,W*.34,y,74);
 ctx.translate(W,0);ctx.scale(-1,1);
 const opponent=ringBoss();
 ctx.filter=opponent.filter;
 drawAtlas(opponent.sprite||opponent.skin,0,W*.34,y,88);
 ctx.restore();
}
function draw(){
 ctx.imageSmoothingEnabled=false;
 const quake=shake>.3?shake:0,left=Math.round(camera.x+(Math.random()-.5)*quake),top=Math.round(camera.y+(Math.random()-.5)*quake);
 ctx.save();ctx.translate(-left,-top);
 if(!drawArenaArt()){
  drawStreet(left,top);
  drawArena();
 }
 if(movingArena())frameArenaFighters();
 for(const m of mobs)if(m.warning){
  const {x,y,left}=m.warning;
  ctx.fillStyle='#ff57294d';ctx.strokeStyle='#a12b16';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(x,y,52,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.strokeStyle='#ffe293';ctx.beginPath();ctx.arc(x,y,52*(1-left/.7),0,Math.PI*2);ctx.stroke();
 }
 if(!bossEntranceLeft){
  drawThreats();drawHeroRing();
  [...visibleHuntLeads(left,top),...mobs,hero].sort((a,b)=>a.y-b.y).forEach(actor);
  if(mode==='dungeon')for(const m of mobs)if(m.dungeonElite)drawDungeonElite(m);
  drawHeroMarker();
  drawCompanions();
 }
 for(let e of fx){ctx.save();ctx.translate(e.x+(e.type===5?left:0),e.y+(e.type===5?top:0));let t=e.t/e.life;
 const tierScale=1+.15*(e.tier||0);
 if(e.tier||e.res)drawSkillGlow(e,t);if(e.tier&&!e.travel)ctx.scale(tierScale,tierScale);
 if(e.type===13){
  ctx.globalAlpha=Math.min(1,(1-t)*3);
  const size=e.size*(.7+.5*t);drawTexture(ctx,e.art,-size/2,-size/2,size,size);
 }else if(e.type===10){
  ctx.globalAlpha=1-t;ctx.strokeStyle='#ffde83';ctx.lineWidth=9*(1-t)+1;
  const size=36+84*Math.sqrt(t);drawTexture(ctx,e.art||'fxWave',-size/2,-size/2,size,size);
  ctx.beginPath();ctx.arc(0,0,52*Math.sqrt(t),0,Math.PI*2);ctx.stroke();
 }else if(e.type===9){
  ctx.globalAlpha=.52*(1-t);ctx.scale(e.a,1);
  drawTexture(ctx,'fxEvade',-27,-47,54,54);drawHeroGhost(e.sprite||heroSprite(),0,0,43);
 }else if(e.type===3||e.type===5||e.type===11){
  const accent=e.art||(e.crit?'fxCrit':e.type===5?'fxDown':null);
  if(accent){
   const size=e.type===5?114:32+28*t;
   ctx.globalAlpha=(1-t)*.8;
   drawTexture(ctx,accent,-size/2,22-size/2,size,size);
  }
  if(e.label==='💰'&&images.uiGold){
   ctx.globalAlpha=1-t;drawTexture(ctx,'uiGold',-10,-10-12*t,20,20);ctx.restore();continue;
  }
  // Damage numbers: crits and cast totals pop in larger, then float up.
  const total=e.type===11,loud=total||e.crit,pop=1+Math.max(0,.3-t)*(loud?2.4:.6);ctx.scale(pop,pop);
  ctx.font=e.type===5?'italic 900 26px system-ui':total?'italic 900 '+(e.size||20)+'px system-ui':e.crit?'900 17px system-ui':'bold 12px monospace';
  ctx.textAlign='center';ctx.globalAlpha=Math.min(1,(1-t)*4);ctx.lineWidth=total?5:3;ctx.strokeStyle=total?'#4a1300':e.crit?'#4a0d12':'#412335';
  ctx.fillStyle=e.type===5?'#ffe25f':total?(e.color||'#ffd34d'):e.crit?'#ff8a3d':'#fff3ae';ctx.strokeText(e.label,0,-t*(total?22:12));ctx.fillText(e.label,0,-t*(total?22:12))
 }else if(e.type===12){
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-t;
  const size=38+102*t;drawTexture(ctx,'fxMark',-size/2,-size/2,size,size);
  ctx.fillStyle='#ffb43d';ctx.beginPath();ctx.arc(0,0,10+45*t,0,7);ctx.fill();
  ctx.strokeStyle='#fff1c2';ctx.lineWidth=3*(1-t)+1;ctx.beginPath();ctx.arc(0,0,14+44*t,0,7);ctx.stroke();
 }else if(e.type>=6){
  const n=Math.min(7,Math.floor(t*8)),id=e.type===6?'upper':e.type===7?'cross':'wave';
  if(e.type===7)ctx.rotate(e.a);
  const size=e.type===6?85:e.type===7?145:40+255*t;
  ctx.globalAlpha=Math.min(1,(1-t)*4);
  const offset=e.type===7?0:-size/2;
  if(!drawTexture(ctx,['fxUpper','fxCross','fxWave'][e.type-6],offset,-size/2,size,size)&&images[id]){
   ctx.drawImage(images[id],n%4*160,Math.floor(n/4)*160,160,160,offset,-size/2,size,size);
  }
 }else if(e.type===4){
  ctx.globalAlpha=1-t;ctx.translate(Math.cos(e.a)*t*22,Math.sin(e.a)*t*22-10*Math.sin(t*Math.PI));ctx.rotate(Math.cos(e.a)*t*.9);
  drawTexture(ctx,'fxDown',-22,-28,44,36);
  ctx.scale(Math.cos(e.a)<0?-1:1,1);
  if(!drawAtlas(e.sprite,11,0,8,32)&&!drawAtlas(e.skin,11,0,8,32)&&images[e.skin]){
   const [w,h]=frames[e.skin];ctx.drawImage(images[e.skin],Math.floor(t*5)*w,2*h,w,h,-16,-24,32,32);
  }
  ctx.fillStyle='#fff0a0';for(let j=0;j<4;j++)ctx.fillRect(Math.cos(j*1.57)*t*22,Math.sin(j*1.57)*t*22,3,2);
 }else{
  ctx.rotate(e.a);
  if(e.type===1){
   const r=8+(1-(1-t)**3)*(e.r||sweepRadius);
   ctx.globalAlpha=1-t;ctx.strokeStyle='#176e86';ctx.lineWidth=8*(1-t)+1;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
   ctx.strokeStyle='#c7ffff';ctx.lineWidth=3;ctx.stroke();ctx.rotate(t*4);
  }
  if(e.type===2){
   const head=e.travel?Math.min(1,e.t/e.travel)*e.length:Math.min(1,t*2.4)*rushLength;
   ctx.globalAlpha=1-t;
   for(let j=-2;j<=2;j++){
    ctx.fillStyle=j%2?'#ff6d28':'#ffd269';ctx.beginPath();ctx.moveTo(0,j*4);ctx.lineTo(head*.76,j*8-4);ctx.lineTo(head,j*7);ctx.lineTo(head*.45,j*6+2);ctx.fill()
   }
   ctx.translate(head,0);
   if(e.travel&&e.tier)ctx.scale(tierScale,tierScale);
  }
  const size=[42+18*t,140+50*t,102+18*t][e.type],n=Math.min(7,Math.floor(t*8)),img=images[['hit','hook','rush'][e.type]];
  const offset=e.type===0?6:-size/2;
  ctx.globalAlpha=Math.min(1,(1-t)*4);
  if(!drawTexture(ctx,['fxHit','fxHook','fxRush'][e.type],offset,-size/2,size,size)&&img){
   ctx.drawImage(img,n%4*160,Math.floor(n/4)*160,160,160,offset,-size/2,size,size);
  }
 }
 ctx.restore()}
 ctx.restore();
 if(bossEntranceLeft)drawRingFaceOff();
 else drawCombatOverlay();
 updateBossPortrait();updateBossDebrief();
 updateCombatHud();
}
function setBoxerArt(el,skin,portrait=true){
 const face=portrait&&assets[heroPortraits[skin]],sprite=heroSprites[skin];
 const atlas=!face&&hasAtlas(sprite);
 const source=face||(atlas?assets[sprite]:assets.hero);
 if(source)el.style.backgroundImage='url('+source+')';
 el.classList.toggle('artPortrait',!!face);
 el.classList.toggle('artAtlas',atlas);
 el.style.filter=!face&&!atlas&&skin?'hue-rotate('+skinHues[skin]+'deg) saturate(1.6)':'';
}
function decorateIcon(el,key){
 if(!el||!assets[key])return;
 el.classList.add('artLabel');
 el.style.setProperty('--label-icon','url('+assets[key]+')');
}
const currencyLabels={uiGold:['골드','🪙'],uiMetal:['금속 조각','🔩'],uiRuby:['루비','루비'],uiTicket:['티켓','🎟']};
function currencyMarkup(key,value,{decorative=false}={}){
 const icon=assets[key],[label,fallback]=currencyLabels[key];
 return icon?'<img class="currencyIcon" src="'+icon+'" alt="'+(decorative?'':label)+'"> '+value:decorative?value:fallback+' '+value;
}
const statArt={level:'uiAttack',defense:'uiDefense',health:'uiHealth',evade:'uiEvade',critPower:'uiCritPower',critRate:'uiCritRate'};
function updatePortraits(){
 setBoxerArt($('portrait'),rpg.skin);
 setBoxerArt($('trainHero'),rpg.skin,false);
}
const skillIcons=['double-jab','hook','one-two-hook','uppercut','parry-counter','russian-hook','double-jab','parry-counter'];
const skillSlots=Array.from({length:6},(_,index)=>{
 const slot=Object.assign(document.createElement('button'),{type:'button',className:'combatSkillSlot'});
 slot.innerHTML='<img alt="" hidden><b></b><span class="combatSkillStatus" id="combatSkillStatus'+index+'"></span><em aria-hidden="true"></em>';
 slot.setAttribute('aria-haspopup','dialog');
 slot.setAttribute('aria-controls','skillBook');
 slot.setAttribute('aria-describedby','combatSkillStatus'+index);
 slot.onclick=()=>openSkillBook({slot:index});
 $('skills').append(slot);return slot;
});
const trainingWindow=$('trainingWindow');
const trainAutoUpgrade=Object.assign(document.createElement('button'),{id:'trainAutoUpgrade',type:'button',hidden:true});
trainAutoUpgrade.innerHTML='<b>자동 강화</b><small></small>';
$('trainRows').before(trainAutoUpgrade);
let trainCount=1,trainTab=0,trainRankReadouts=[];
const jobs=[
 {name:'인파이터',chapter:2,rank:10,slot:0,passives:['강철 잽','연타 본능'],skin:'청뢰 복서'},
 {name:'슬러거',chapter:3,rank:25,slot:1,passives:['강타 훅','압박 리듬'],skin:'자홍의 도전자'},
 {name:'링 마스터',chapter:5,rank:50,slot:2,passives:['유성 러시','폭주 스텝'],skin:'황금 챔피언'}
];
s.job=Number.isInteger(s.job)?Math.min(jobs.length,Math.max(0,s.job)):0;
let previewJob=Math.min(s.job,jobs.length-1);
function jobReady(index){
 const j=jobs[index];
 return index===s.job&&((s.stage>=j.chapter&&s.level>=j.rank)||s.stage>=j.chapter+1);
}
function renderJob(){
 const j=jobs[previewJob],tier=previewJob+1,owned=s.job>=tier,area=$('trainRows');
 area.innerHTML='<div class="jobPicker"></div><div class="jobPreview"><i></i><b></b></div><div class="jobGoals"></div><button class="advance"></button><h3>해금 스킬</h3><div class="jobSkills"></div><h3>스킨 보상</h3><div class="jobReward"><i></i><b></b></div>';
 jobs.forEach((job,i)=>{const b=document.createElement('button');b.textContent=job.name;b.setAttribute('aria-pressed',i===previewJob);b.onclick=()=>{previewJob=i;renderTraining()};area.querySelector('.jobPicker').append(b)});
 for(const el of area.querySelectorAll('.jobPreview i,.jobReward i'))setBoxerArt(el,tier);
 area.querySelector('.jobPreview b').textContent=tier+'차 · '+j.name;
 area.querySelector('.jobReward b').textContent=j.skin;
 j.passives.forEach((name,i)=>{const card=document.createElement('div');card.innerHTML='<img alt=""><b></b><small></small>';card.querySelector('img').src=(n=>n>=0?bookIcon(n):assets['icon-'+skillIcons[j.slot+i*3]])(skillData.findIndex(skill=>skill.name===name));card.querySelector('b').textContent=name;card.querySelector('small').textContent=(skillData.findIndex(skill=>skill.name===name)>=0?skillText(skillData.findIndex(skill=>skill.name===name)):'전직 후 개방');area.querySelector('.jobSkills').append(card)});
 const goal=(chapter,rank)=>'<div><span class="jobCondition">'+stageLabel(chapter)+' 진입 '+(s.stage>=chapter?'✓':'(현재 '+stageLabel()+')')+'</span>'+(rank?'<span class="jobCondition">공격 Lv.'+rank+' 달성 '+(s.level>=rank?'✓':'('+s.level+'/'+rank+')')+'</span>':'')+'</div>';
 area.querySelector('.jobGoals').innerHTML=goal(j.chapter,j.rank)+'<span class="jobEither">또는</span>'+goal(j.chapter+1,0);
 const b=area.querySelector('.advance');b.disabled=!jobReady(previewJob);b.textContent=owned?'전직 완료':previewJob>s.job?'이전 전직 필요':b.disabled?'조건 달성 후 전직':'전직하기';
 b.onclick=()=>{if(!jobReady(previewJob))return;s.job++;if(!rpg.skins.includes(tier))rpg.skins.push(tier);rpg.skin=tier;save();renderTraining()};
}

const trainingPages=[
 {name:'성장',render:()=>renderRanks(stats.filter(stat=>['level','defense','health'].includes(stat.key)))},
 {name:'기구',render:renderMachines},
 {name:'전투 특성',render:()=>renderRanks(stats.filter(x=>['critRate','critPower','evade'].includes(x.key)))},
 {name:'전직',render:renderJob},
 {name:'스킨',render:renderSkins},
 {name:'전적',render:()=>{
  for(const [name,value] of [['현재 스테이지',stageLabel()],['현재 웨이브',s.wave===bossWave?'보스':s.wave+' / 20'],['전투력',fmt(combatPower())],['이번 진행 최고',stageLabel(rpg.runMax)],['최초 돌파',rpg.clearedStage+' / '+lastStage],...(rpg.legacyBest?[['개편 전 최고 기록',rpg.legacyBest+'장']]:[]),['승급 횟수',(rpg.prestigeCount||0)+'회 · 벨트 '+(rpg.prestigePoints||0)+'개'],['최고 한 방',dmgFmt(rpg.bestHit||0)],['최고 콤보',(rpg.bestCombo||0).toLocaleString()],['허수아비 최고 초당 피해',dmgFmt(rpg.dummyBest||0)],['한계 돌파 최고 기록',rpg.trialStandardBest===null?'기록 없음':dmgFmt(rpg.trialStandardBest)],['장비 수집',s.owned.length+' / '+catalog.length]]){
   const row=document.createElement('div');row.className='trainRecord';
   row.append(Object.assign(document.createElement('span'),{textContent:name}),Object.assign(document.createElement('strong'),{textContent:value}));
   $('trainRows').append(row);
  }
 }},
];
function rankQuote(stat,amount=trainCount){
 const rank=s[stat.key],count=Math.min(amount,(stat.cap??Infinity)-rank);
 const [base,grow]=stat.cost;
 return {rank,count,price:Math.ceil(base*grow**rank*(grow**count-1)/(grow-1))};
}
function renderRanks(list){
 const icons={level:16,defense:37,health:55,evade:73,critPower:96,critRate:118};
 const feedback=Object.assign(document.createElement('p'),{id:'trainingChange'});
 feedback.setAttribute('role','status');
 feedback.textContent=trainTab===0?'공격과 체력은 25레벨마다 1.6배로 성장합니다.':'회피와 치명타 능력을 강화합니다.';
 $('trainRows').append(feedback);
 const firstTraining=trainTab===0&&s.stage===1&&s.level<firstAttackTarget&&!rpg.tips.includes('upgrade');
 feedback.classList.toggle('firstTraining',firstTraining);
 const remaining=()=>Math.max(0,firstAttackTarget-s.level);
 if(firstTraining){
  feedback.textContent='공격 Lv.'+firstAttackTarget+'까지 '+remaining()+(trainCount===1?'회 강화하세요.':'레벨 남았습니다.')+' 골드는 자동 사냥으로 모입니다.';
 }
 function showNextGoal(){
  const button=Object.assign(document.createElement('button'),{id:'trainingNext',type:'button'});
  const refresh=()=>{
   const next=fieldGoal();
   button.textContent='다음 · '+next.title+' ›';
   button.onclick=()=>{trainingWindow.close();next.open()};
  };
  refresh();
  trainRankReadouts.push(refresh);
  feedback.after(button);
 }
 // A separate exact quote keeps ×1, ×10 and ×100 unchanged for all other purchases.
 const guide=trainTab===0&&!firstTraining?currentGuide():null;
 const training=guideTraining(guide);
 if(bossGuide(guide)&&!training){
  const power=combatPower(),need=recommendedBossPower();
  feedback.textContent='내 전투력 '+fmt(power)+' · 보스 권장 '+fmt(need)+(power<need?' · 공격을 강화하세요.':' · 권장치 달성');
 }
 if(training){
  const {stat,target}=training;
  const survival=stat.key!=='level';
  const goal=Object.assign(document.createElement('button'),{id:'trainToGoal',type:'button'});
  feedback.after(goal);
  const refresh=()=>{
   if(goal.hidden)return;
   const remaining=target-s[stat.key];
   if(remaining<=0){
    goal.hidden=true;
    if(survival)huntDowns=0;
    showNextGoal();
    return;
   }
   const {price}=rankQuote(stat,remaining),missing=Math.max(0,Math.ceil(price-s.gold));
   goal.disabled=missing>0;
   const text=stat.name+' Lv.'+target+'까지 +'+remaining+' · '+fmt(price)+' 골드';
   if(goal.textContent!==text)goal.textContent=text;
   if(missing){
    feedback.classList.remove('applied');
    feedback.textContent=fmt(missing)+' 골드 부족 · 자동 사냥으로 모을 수 있어요.';
   }else if(!feedback.classList.contains('applied')){
    feedback.textContent=survival?'사냥 중 여러 번 쓰러졌어요. '+stat.name+' 강화로 더 오래 버텨 보세요.':
     '가이드 07 · 공격 Lv.'+target+'에서 공격력이 '+curve.mile+'배로 올라요.';
   }
  };
  trainRankReadouts.push(refresh);
  goal.onclick=()=>{
   const before=s[stat.key];
   if(goal.hidden||before>=target||!buyStat(stat.key,target-before))return;
   feedback.classList.add('applied');
   feedback.textContent=stat.name+' Lv.'+before+' → '+target+' 달성 · '+(survival?'생존력 상승':'전투력 '+fmt(combatPower()));
   save();updateTrainingReadout();
  };
 }
 for(const stat of list){
  const row=document.createElement('div');
  const format=n=>stat.big&&stat.value(n)>=1000?fmt(stat.value(n)):Number(stat.value(n).toFixed(1))+stat.unit;
  row.className='trainRank';
  row.dataset.stat=stat.key;
  row.innerHTML='<div class="trainIcon"><img alt=""><small></small></div><div class="trainSummary"><strong></strong><div class="trainValue"></div></div><button><b></b><small class="trainPrice"></small><small class="trainShortfall"></small></button>';
  row.querySelector('img').src=assets[statArt[stat.key]]||assets['equipment'+icons[stat.key]];
  row.querySelector('strong').textContent=stat.name;
  const button=row.querySelector('button'),level=row.querySelector('.trainIcon small'),value=row.querySelector('.trainValue');
  const cost=button.querySelector('.trainPrice'),shortfall=button.querySelector('.trainShortfall');
  let shownRank=null,shownMissing=null;
  trainRankReadouts.push(()=>{
   const {rank,count,price}=rankQuote(stat);
   const missing=count?Math.max(0,Math.ceil(price-s.gold)):0;
   button.disabled=!count||missing>0;
   if(missing!==shownMissing){
    shownMissing=missing;
    shortfall.textContent=missing?fmt(missing)+' 골드 부족':'';
   }
   if(rank===shownRank)return;
   shownRank=rank;
   level.textContent='Lv.'+rank;
   value.innerHTML=format(rank)+(count?' <em>→ '+format(rank+count)+'</em>':'');
   button.firstChild.textContent=count?'강화 +'+count:'최대 레벨';
   cost.innerHTML=count?currencyMarkup('uiGold',fmt(price)):'';
  });
  button.onclick=()=>{
   const before=s[stat.key];
   if(!buyStat(stat.key,trainCount))return;
   save();
   updateTrainingReadout();
   feedback.classList.add('applied');
   feedback.textContent=stat.name+' Lv.'+s[stat.key]+' 달성 · '+format(before)+' → '+format(s[stat.key]);
   if(firstTraining){
    if(remaining())feedback.textContent+=' · 공격 강화 '+remaining()+'회 남음';
    else if(stat.key==='level'&&before<firstAttackTarget){
     feedback.textContent='첫 훈련 완료 · '+feedback.textContent;
     showNextGoal();
    }
   }
  };
  $('trainRows').append(row);
 }
}
function updateTrainingReadout(){
 $('trainGold').innerHTML=currencyMarkup('uiGold',fmt(s.gold));
 for(const refresh of trainRankReadouts)refresh();
 if(trainAutoUpgrade.hidden)return;
 trainAutoUpgrade.disabled=!autoUpgradeOpen();
 trainAutoUpgrade.setAttribute('aria-pressed',rpg.autoUpgrade);
 trainAutoUpgrade.querySelector('small').textContent=trainAutoUpgrade.disabled?'1-3 개방':rpg.autoUpgrade?'켜짐':'꺼짐';
}
trainAutoUpgrade.onclick=()=>{
 if(!autoUpgradeOpen())return;
 rpg.autoUpgrade=!rpg.autoUpgrade;
 if(!rpg.tips.includes('auto'))rpg.tips.push('auto');
 save();updateTrainingReadout();
};
function openTrainingGoal(goal){
 trainTab=goal==='job'?trainingPages.findIndex(page=>page.name==='전직'):0;
 if(goal==='job')previewJob=Math.min(s.job,jobs.length-1);
 if(goal==='attack')trainCount=1;
 renderTraining();
 trainingWindow.showModal();
 const target=goal==='auto'?trainAutoUpgrade:$('trainRows').querySelector(goal==='job'?'.advance':'#trainToGoal, [data-stat=level] button');
 target?.scrollIntoView({block:'nearest'});
 target?.focus({preventScroll:true});
}
function renderTraining(){
 updatePortraits();
 $('trainRows').replaceChildren();trainRankReadouts=[];
 const page=trainingPages[trainTab];trainingWindow.classList.toggle('jobs',page.name==='전직');trainingWindow.classList.toggle('compact',page.name==='기구'||page.name==='스킨');page.render();
 trainAutoUpgrade.hidden=page.name!=='성장';updateTrainingReadout();
 $('trainAmounts').hidden=page.name!=='성장'&&page.name!=='전투 특성';
 for(const b of $('trainAmounts').children)b.setAttribute('aria-pressed',Number(b.value)===trainCount);
 for(const [i,b] of [...$('trainNav').children].entries())b.setAttribute('aria-pressed',i===trainTab);
}
for(const n of [1,10,100]){
 const b=document.createElement('button');b.value=n;b.textContent='×'+n;b.onclick=()=>{trainCount=n;renderTraining()};$('trainAmounts').append(b);
}
trainingPages.forEach((page,i)=>{
 const b=document.createElement('button');b.textContent=page.locked?'🔒 '+page.name:page.name;b.disabled=!!page.locked;b.onclick=()=>{trainTab=i;$('trainRows').scrollTop=0;renderTraining()};$('trainNav').append(b);
});
$('trainExit').onclick=()=>trainingWindow.close();
$('pause').onclick=()=>{
 paused=!paused;
 if(paused&&mode==='dungeon')field.farmKey=null;
 $('pause').textContent=paused?'전투 재개':'일시정지';
};
addEventListener('pagehide',save);
const forge=$('forge');
const forgeBody=forge.querySelector('.forgeBody'),forgeFx=$('forgeFx');
const forgeButtons=[[1,$('forgeOne')],[10,$('forgeTen')]];
let forgeComparedGear='';
let forgePlayback=null;
const forgeEffects={
 start:{title:'제작 시작',time:380,impact:175,sound:'forgeStrike'},
 success:{title:'제련 성공',time:520,impact:239,sound:'forgeSuccess'},
 hold:{title:'등급 유지',time:420,impact:193,sound:'forgeHold'},
 finish:{title:'장비 완성',time:440,impact:205,sound:'forgeFinish'},
 rare:{title:'첫 레어 보상',time:800,impact:400,sound:'forgeRare'}
};
function stopForgePlayback(reveal=true){
 if(!forgePlayback)return;
 const {impact,finish,onReveal}=forgePlayback;
 clearTimeout(impact);clearTimeout(finish);
 forgePlayback=null;
 forgeFx.hidden=true;
 forgeBody.inert=false;
 if(reveal&&forge.open)onReveal();
}
function playForgeEffect(kind,item,detail,onReveal,companion=null){
 if(!forge.open||document.hidden||window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches){
  onReveal();
  return;
 }
 const {title,time,impact,sound}=forgeEffects[kind];
 forgeFx.dataset.kind=kind;
 forgeFx.style.setProperty('--forge-fx-color',hues[item.grade]);
 forgeFx.style.setProperty('--forge-fx-duration',time+'ms');
 $('forgeFxTitle').textContent=title;
 $('forgeFxDetail').textContent=detail;
 $('forgeFxItem').src=assets['equipment'+item.id]||'';
 $('forgeFxBonus').hidden=!companion;
 if(companion){
  $('forgeFxBonusItem').src=assets['equipment'+companion.item.id]||'';
  $('forgeFxBonusLabel').textContent=companion.label;
  $('forgeFxBonusName').textContent=companion.name;
 }
 forgeFx.hidden=false;
 forgeBody.inert=true;
 $('forgeFxSkip').focus({preventScroll:true});
 forgePlayback={impact:setTimeout(()=>sfx(sound),impact),finish:setTimeout(stopForgePlayback,time),onReveal};
}
$('forgeFxSkip').onclick=()=>stopForgePlayback();
forge.addEventListener('close',()=>{if(!forge.open)stopForgePlayback(false)});
forge.addEventListener('cancel',()=>stopForgePlayback(false));
function updateForgeBalance(){
 const balance=rpg.forgeStones;
 $('forgeBalance').textContent=fmt(balance)+'개';
 $('forgeDungeonQuota').textContent=dungeonForgeQuotaText();
 const loot=bossLoot();
 $('forgeBossLabel').textContent=stageLabel()+(isChapterBoss()?' 챕터 보스':' 중간 보스');
 $('forgeBossReward').textContent=loot.stones?'+'+loot.stones+'개':'수령 완료';
 $('forgeRaidQuota').textContent='오늘 무료 입장 '+freeRaids()+'회 남음';
 $('forgeDailyReward').textContent='+'+nextDailyStones()+'개';
 $('forgeDailyQuota').textContent=dailyStoneText();
 const work=rpg.forgeDraft;
 for(const [count,button] of forgeButtons)button.disabled=!!work||balance<forgeStoneCost*count;
 $('forgeShortfall').textContent=!work&&balance<forgeStoneCost?'1회 제작까지 제련석 '+(forgeStoneCost-balance)+'개 필요':'';
 if(work){
  for(const button of $('forgeWorkList').querySelectorAll('button[data-refine]')){
   button.disabled=!canRefineForgeItem(Number(button.dataset.refine));
   button.textContent=button.disabled?'제련석 부족':'한 번 더 제련';
  }
 }else if(rpg.forgeLastResults.length&&forgeComparedGear!==s.worn.join(','))renderForgeResults();
}
function renderForge(){
 const level=forgeLevel(),current=forgeLevels[level-1],next=forgeLevels[level],progress=$('forgeProgress');
 const best=grades[current.odds.length-1];
 $('forgeLevel').textContent='Lv. '+level;
 progress.max=next?next.crafts-current.crafts:1;
 progress.value=next?rpg.forgeCrafts-current.crafts:1;
 $('forgeProgressText').textContent=next?'다음 레벨까지 '+(next.crafts-rpg.forgeCrafts)+'회 · 누적 '+fmt(rpg.forgeCrafts)+'회':'최대 레벨 · 누적 '+fmt(rpg.forgeCrafts)+'회';
 const nextGrade=next?.odds.length>current.odds.length?grades[next.odds.length-1]:null;
 const nextUnlock=nextGrade?' · Lv. '+(level+1)+' '+nextGrade+' 개방':next?' · 다음 레벨에서 상위 등급 확률 상승':'';
 $('forgeUnlock').textContent='제작 가능 최고 등급 · '+best+(next===firstRareForgeLevel?'':nextUnlock);
 const odds=forgeOdds();
 $('forgeRareStatus').textContent=odds[rareForgeGrade]?'다음 제작 '+forgePercent(odds[rareForgeGrade]):
  '해금까지 '+(firstRareForgeLevel.crafts-rpg.forgeCrafts)+'회';
 $('forgeRareReward').textContent=rpg.forgeRareRewardClaimed?'첫 레어 해금 보상 지급 완료':'첫 해금 보상 · 레어 장비 1개 확정';
 $('forgeOddsList').replaceChildren(...grades.map((name,grade)=>{
  const row=document.createElement('div');
  row.className=odds[grade]?'':'forgeLocked';
  row.style.setProperty('--rarity',hues[grade]);
  const label=Object.assign(document.createElement('dt'),{textContent:name});
  const chance=Object.assign(document.createElement('dd'),{textContent:odds[grade]?forgePercent(odds[grade]):
   'Lv. '+(1+forgeLevels.findIndex(entry=>entry.odds.length>grade))+' 개방'});
  row.append(label,chance);return row;
 }));
 renderForgeDraft();
 renderForgeResults();
 updateForgeBalance();
}
function forgeItemInfo(item){
 const detail=Object.assign(document.createElement('div'),{className:'forgeItemInfo'});
 detail.append(
  Object.assign(document.createElement('strong'),{textContent:item.name}),
  Object.assign(document.createElement('span'),{textContent:grades[item.grade]+' · '+slots[item.slot]})
 );
 return detail;
}
function renderForgeDraft(){
 const draft=rpg.forgeDraft;
 $('forgeStartActions').hidden=!!draft;
 $('forgeWork').hidden=!draft;
 if(!draft){$('forgeWorkList').replaceChildren();return}
 $('forgeWorkCount').textContent='장비 '+draft.items.length+'개';
 $('forgeFinish').textContent=draft.items.some(item=>item.refinement)?'완성하기':'바로 완성';
 $('forgeWorkList').replaceChildren(...draft.items.map(({id,maxGrade,refinement},index)=>{
  const item=catalog[id],row=document.createElement('li');
  row.tabIndex=-1;
  row.style.setProperty('--rarity',hues[item.grade]);
  row.append(Object.assign(document.createElement('img'),{src:assets['equipment'+item.id],alt:''}),forgeItemInfo(item));
  if(refinement||item.grade===maxGrade){
   const state=refinement==='success'?'제련 성공':refinement==='failed'?'등급 유지':'현재 등급 상한';
   row.append(Object.assign(document.createElement('span'),{className:'forgeRefineState',textContent:state}));
  }else{
   const refine=Object.assign(document.createElement('button'),{type:'button'});
   refine.dataset.refine=index;
   refine.setAttribute('aria-label',item.name+' 한 번 더 제련');
   refine.onclick=()=>{
    if(forgePlayback)return;
    const outcome=refineForgeItem(index);
    if(!outcome)return;
    const {items}=rpg.forgeDraft,result=catalog[items[index].id];
    renderForge();
    const detail=outcome==='success'?grades[item.grade]+' → '+grades[result.grade]+' · '+result.name:result.name+' · '+grades[result.grade]+' 유지';
    $('forgeWorkFeedback').dataset.result=outcome;
    $('forgeWorkFeedback').textContent=outcome==='success'?'제련 성공 · '+detail:'등급 유지 · '+result.name;
    const focus=()=>$('forgeWorkList').children[index]?.focus({preventScroll:true});
    if(items.length===1)playForgeEffect(outcome==='success'?'success':'hold',result,detail,focus);
    else focus();
   };
   row.append(refine);
  }
  return row;
 }));
}
function renderForgeResults(){
 const results=rpg.forgeLastResults;
 const section=$('forgeResults');
 section.hidden=!!rpg.forgeDraft||!results.length;
 if(section.hidden)return;
 forgeComparedGear=s.worn.join(',');
 const grouped=[...results.filter(result=>result.bonus),...results.filter(result=>!result.bonus)];
 const rows=grouped.map(result=>equipmentResultRow(result,'완성 장비',(message,trend)=>{
  renderForgeResults();
  const feedback=$('forgeEquipFeedback');
  feedback.dataset.change=trend;
  feedback.textContent=message;
  feedback.focus({preventScroll:true});
 }));
 $('forgeResultList').replaceChildren(...rows);
 const duplicates=results.filter(result=>result.duplicate).length;
 const bonus=results.some(result=>result.bonus);
 const teachSlot=!s.handTutorial&&currentGuide()?.id==='slot';
 $('forgeBag').textContent=teachSlot?'다음 · 부위 강화':'가방 이동';
 $('forgeBag').classList.toggle('guideSlot',teachSlot);
 $('forgeResultStatus').textContent='장비 '+(results.length-Number(bonus))+'개 완성 · 새 장비 '+(results.length-duplicates)+'개 · 중복 '+duplicates+'개'+
  (bonus?' · 첫 레어 해금 보상 지급':'')+(teachSlot?'\n장착하지 않아도 가방에서 부위를 강화할 수 있어요.':'');
}
function equipmentResultRow({id,duplicate,bonus=false,autoEquipped},label,onEquip){
  const item=catalog[id],{current,delta,trend}=gearChange(item);
  const equippedAlready=current?.id===id;
  const autoWorn=autoEquipped&&equippedAlready;
  const row=document.createElement('li');row.className='forgeResultItem';
  row.dataset.itemId=item.id;
  row.dataset.bonus=String(bonus);
  row.style.setProperty('--rarity',hues[item.grade]);
  const heading=Object.assign(document.createElement('div'),{className:'forgeItemHeading'});
  const icon=Object.assign(document.createElement('img'),{src:assets['equipment'+item.id],alt:''});
  heading.append(icon,forgeItemInfo(item));
  let badge=bonus?'첫 레어 보상':'';
  if(duplicate)badge='중복 분해 · 금속 조각 +'+dismantleYield(item);
  if(autoWorn)badge='빈 부위에 자동 장착';
  if(badge)heading.append(Object.assign(document.createElement('b'),{className:'forgeItemAward',textContent:badge}));
  const comparison=Object.assign(document.createElement('dl'),{className:'forgeComparison'});
  const now=document.createElement('div'),after=document.createElement('div');
  const dd=textContent=>Object.assign(document.createElement('dd'),{textContent});
  now.append(Object.assign(document.createElement('dt'),{textContent:autoWorn?'장착 전':'현재 장착'}),dd(autoWorn?'미장착':current?.name||'미장착'));
  if(current&&!autoWorn)now.append(dd(gearEffect(current)));
  const difference=dd(autoWorn||!current?gearEffect(item):equippedAlready?'적용 중':delta);
  difference.dataset.change=autoWorn?'up':trend;
  after.append(Object.assign(document.createElement('dt'),{textContent:autoWorn?'장착 효과':label}));
  if(current&&!autoWorn)after.append(dd(gearEffect(item)));
  after.append(difference);
  comparison.append(now,after);
  const impact=Object.assign(document.createElement('p'),{className:'gearImpact'});
  impact.dataset.itemId=id;
  showGearImpact(impact,item);
  const action=equippedAlready?'장착 중':trend==='down'?'교체 장착 · 능력치 하락':duplicate?'보유 장비 장착':'바로 장착';
  const wear=Object.assign(document.createElement('button'),{type:'button',textContent:action,disabled:equippedAlready||!s.owned.includes(item.id)});
  wear.dataset.change=trend;
  wear.setAttribute('aria-label',item.name+' '+action);
  wear.onclick=()=>{
   const change=gearImpact(item);
   if(!equipOwnedGear(item.id))return;
   onEquip(item.name+' 장착 완료 · '+change.text,change.trend);
  };
  row.append(heading,comparison,impact,wear);
  return row;
}
function openForge(){
 if(!forge.open)stopForgePlayback(false);
 renderForge();
 if(!forge.open){
  forge.showModal();forgeBody.scrollTop=0;
  if(rpg.forgeDraft)$('forgeWorkTitle').focus();
 }
}
for(const [count,button] of forgeButtons){
 button.replaceChildren(count+'개 제작 시작',Object.assign(document.createElement('small'),{textContent:'제련석 '+forgeStoneCost*count+'개'}));
 button.onclick=()=>{
  if(forgePlayback)return;
  const draft=startForgeCraft(count);
  if(!draft)return;
  $('forgeWorkFeedback').textContent='';
  renderForge();
  const focus=()=>$('forgeWorkTitle').focus();
  if(count===1){
   const item=catalog[draft.items[0].id];
   playForgeEffect('start',item,item.name+' · '+grades[item.grade],focus);
  }else focus();
 };
}
$('forgeFinish').onclick=()=>{
 if(forgePlayback)return;
 const results=finishForgeCraft();
 if(!results.length)return;
 const crafted=results.filter(result=>!result.bonus),reward=results.find(result=>result.bonus);
 const best=crafted.reduce((picked,result)=>result.item.grade>picked.item.grade?result:picked);
 const name=best.item.name+' · '+grades[best.item.grade]+(best.duplicate?' · 중복 분해':'');
 const count=crafted.length===1?'':crafted.length+'개 일괄 완성 · ';
 const detail=reward?count+reward.item.name+' · 레어'+(reward.duplicate?' · 중복 분해':''):count+(count?'최고 등급 ':'')+name;
 const companion=reward?{item:best.item,label:count?'최고 등급 완성품':'완성 장비',name}:null;
 $('forgeEquipFeedback').textContent='';
 renderForge();
 playForgeEffect(reward?'rare':'finish',reward?.item??best.item,detail,()=>{
  $('forgeResults').scrollIntoView({block:'start'});
  $('forgeResultStatus').focus({preventScroll:true});
 },companion);
};
$('forgeRefineRule').textContent='장비당 1회 · 제련석 '+forgeRefineCost+'개 · 등급 상승 확률 '+forgePercent(forgeRefineChance*10000)+' · 실패 시 등급 유지';
if(assets.uiForge)$('forgeIcon').src=assets.uiForge;
$('forgeRareUnlock').textContent='누적 '+firstRareForgeLevel.crafts+'회 제작 시 레어 해금';
$('forgeRareOdds').textContent=(firstRareForgeLevel.crafts+1)+'번째 제작부터 레어 '+forgePercent(firstRareForgeLevel.odds[rareForgeGrade])+'로 시작';
$('forgeDungeonReward').textContent='+'+dungeonForgeStones+'개';
$('forgeDungeonLimit').textContent='챕터당 첫 '+dungeonForgeClaimLimit+'회 클리어';
$('forgeBossRules').textContent='최초 격파 보상 · 중간 보스 '+minorBossStones+'개, 1-1과 챕터 보스 '+bossForgeStones+'개';
$('forgeRaidReward').textContent='+'+raidForgeStones+'개';
$('forgeRaid').onclick=()=>{forge.close();openContentEntry('dungeon','raidEntry')};
$('openForge').onclick=openForge;
$('closeForge').onclick=()=>{stopForgePlayback(false);forge.close()};
$('forgeDungeon').onclick=()=>{forge.close();openMaterials()};
$('forgeBag').onclick=()=>{
 const results=rpg.forgeLastResults;
 const latest=results.find(result=>result.bonus&&!result.duplicate)??results.find(result=>!result.duplicate)??results[0];
 if(!latest)return;
 forge.close();
 if(currentGuide()?.id==='slot'){
  const slot=catalog[latest.id].slot;
  openGearBag(s.worn[slot]??latest.id);
  $('slotEnhance').querySelector('button').focus();
 }else openGearBag(latest.id);
};

save();
const panel=$('panel');
updatePortraits();
$('closePanel').onclick=()=>panel.close();
const bag=$('bagWindow'),bagGrid=$('bagGrid');
const bagActions=Object.assign(document.createElement('div'),{className:'bagSelectionActions'});
const bagDelta=Object.assign(document.createElement('span'),{id:'bagDelta'});
const bagImpact=Object.assign(document.createElement('p'),{id:'bagImpact',className:'gearImpact'});
const bagAutoImpact=Object.assign(document.createElement('p'),{id:'bagAutoImpact',className:'gearImpact'});
for(const summary of [bagImpact,bagAutoImpact])summary.setAttribute('role','status');
bagActions.append($('bagEquip'),$('bagForge'));
$('bagDetails').append(bagImpact,bagActions);
bag.querySelector('.bagTools').after(bagAutoImpact);
const groups=[[0],[1,2,3,4],[5,6]];
let bagGroup=0,bagMode='owned',selectedId;
const collectionTab=bag.querySelector('[data-mode=all]');
collectionTab.textContent='장비 도감';
bag.querySelector('.bagFoot').append(collectionTab);
function openGearBag(id){
 selectedId=id;
 if(valid(id))bagGroup=groups.findIndex(group=>group.includes(catalog[id].slot));
 bagMode='owned';
 updateBag();
 bag.showModal();
 bagGrid.scrollTop=0;
 bagGrid.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',container:'nearest'});
 bag.scrollTop=0;
}
function visibleGear(){
 if(bagMode==='owned')return s.owned.map(id=>catalog[id]).filter(item=>groups[bagGroup].includes(item.slot)).reverse();
 return catalog.filter(item=>groups[bagGroup].includes(item.slot)
  &&(bagMode==='all'||s.worn.includes(item.id)));
}
const gearStats=['공격','방어 단계','최대 체력','최대 체력','공격','방어 단계','공격'];
function gearStatScale(slot){return slot===1||slot===5?1:2}
function gearEffect(item){
 const scale=gearStatScale(item.slot);
 return gearStats[item.slot]+' +'+(item.value*scale)+(scale===1?'':'%');
}
function gearChange(item){
 const current=catalog[s.worn[item.slot]],scale=gearStatScale(item.slot);
 const change=(item.value-(current?.value||0))*scale;
 const amount=(change>0?'+':'')+change+(scale===1?'':'%p');
 return {current,change,amount,trend:change>0?'up':change<0?'down':'same',
  delta:change?gearStats[item.slot]+' '+amount:'수치 변화 없음'};
}
// Compare alternative loadouts without equipping them, including all other slot bonuses.
function gearOutcomes(before,after){
 const changed=slots.map((_,i)=>i).filter(i=>before[i]!==after[i]);
 const outcomes=[];
 function compare(group,label,read,percent=false){
  if(!changed.some(i=>group.includes(i)))return;
  const a=read(before),b=read(after);
  const format=value=>percent?Number(value.toFixed(1))+'%':fmt(Math.round(value));
  const tiny=a!==b&&format(a)===format(b);
  const diff=tiny?(b>a?' 소폭 상승':' 소폭 하락'):'';
  outcomes.push(label+' '+format(a)+' → '+format(b)+diff);
 }
 compare([0,4,6],'전투력',worn=>estimatedDps(equipped(),true,worn));
 compare([2,3],'최대 체력',maxHp);
 compare([1,5],'피해 감소',damageReduction,true);
 return outcomes.join(' · ');
}
function gearImpact(item){
 const worn=s.worn[item.slot]===item.id;
 const alternate=s.worn.slice();
 alternate[item.slot]=worn?null:item.id;
 return {worn,trend:worn?'up':gearChange(item).trend,
  text:worn?gearOutcomes(alternate,s.worn):gearOutcomes(s.worn,alternate)};
}
function showGearImpact(node,item,receipt=null){
 const {worn,text,trend}=receipt||gearImpact(item);
 const label=receipt?'장착 완료':worn?'미장착 대비':'선택 장비 장착 시';
 node.dataset.change=trend;
 node.dataset.receipt=String(!!receipt);
 const message=label+' · '+text;
 if(node.textContent!==message)node.textContent=message;
}
function recommendedGear(ids=s.owned){
 const next=s.worn.slice();
 for(const id of ids){
  const item=catalog[id];
  if(item.value>power(item.slot,next))next[item.slot]=id;
 }
 return next;
}
function gearUpgrade(){
 const id=recommendedGear().find((id,i)=>id!==s.worn[i]);
 return catalog[id];
}
function showRecommendedGear(before,after,applied=false){
 const count=after.filter((id,i)=>before[i]!==id).length;
 const sameSelection=!applied&&count===1&&after.some((id,i)=>id===selectedId&&before[i]!==id);
 $('bagAuto').classList.toggle('sameSelection',sameSelection);
 const message=count&&!sameSelection?(applied?count+'부위 장착 완료':'추천 장착 시 '+count+'부위')+' · '+gearOutcomes(before,after):'';
 if(bagAutoImpact.textContent!==message)bagAutoImpact.textContent=message;
 bagAutoImpact.dataset.change='up';
 bagAutoImpact.dataset.receipt=String(applied);
}
function refreshGearReadouts(){
 if(bag.open){
  if(valid(selectedId)&&bagImpact.dataset.receipt!=='true')showGearImpact(bagImpact,catalog[selectedId]);
  if(bagAutoImpact.dataset.receipt!=='true')showRecommendedGear(s.worn,recommendedGear());
  const balance='금속 조각 '+fmt(s.material);
  if($('bagMaterials').textContent!==balance){
   $('bagMaterials').textContent=balance;
   updateSlotEnhance(catalog[selectedId]);
  }
 }
 for(const node of document.querySelectorAll('dialog[open] .gearImpact[data-item-id]')){
  showGearImpact(node,catalog[node.dataset.itemId]);
 }
}
function renderGearRewards(target,items){
 const panel=document.createElement('section');
 panel.className='gearRewards';
 const list=Object.assign(document.createElement('ul'),{className:'gearSelection'});
 const feedback=Object.assign(document.createElement('p'),{className:'gearFeedback',tabIndex:-1});
 feedback.setAttribute('role','status');
 const choices=Object.assign(document.createElement('div'),{className:'gearChoices'});
 function preview(index){
  list.replaceChildren(equipmentResultRow(items[index],'획득 장비',(message,trend)=>{
   preview(index);
   feedback.dataset.change=trend;
   feedback.textContent=message;
   feedback.focus({preventScroll:true});
  }));
  items.forEach(({id,duplicate},i)=>{
   const choice=choices.children[i];
   if(!choice)return;
   const item=catalog[id],{current,trend,amount}=gearChange(item);
   const status=duplicate?'중복':current?.id===id?'장착 중':amount;
   choice.setAttribute('aria-pressed',String(index===i));
   choice.setAttribute('aria-label',grades[item.grade]+' '+item.name+' '+status);
   choice.dataset.change=duplicate?'same':trend;
   choice.lastChild.textContent=status;
  });
 }
 if(items.length>1){
  const duplicates=items.filter(item=>item.duplicate);
  const material=duplicates.reduce((sum,{id})=>sum+dismantleYield(catalog[id]),0);
  const summary=Object.assign(document.createElement('p'),{className:'gearSummary'});
  summary.textContent='새 장비 '+(items.length-duplicates.length)+'개 · 중복 '+duplicates.length+'개'+(material?' · 금속 조각 +'+fmt(material):'');
  items.forEach(({id},i)=>{
   const choice=document.createElement('button');
   choice.type='button';
   choice.style.setProperty('--rarity',hues[catalog[id].grade]);
   choice.append(Object.assign(document.createElement('img'),{src:assets['equipment'+id],alt:''}),document.createElement('span'));
   choice.onclick=()=>{feedback.textContent='';preview(i)};
   choices.append(choice);
  });
  panel.append(summary,choices);
 }
 // Show the best new item for the first upgradable slot. Different stats aren't interchangeable.
 const recommended=recommendedGear(items.filter(item=>!item.duplicate).map(item=>item.id));
 const better=items.findIndex(({id,duplicate})=>!duplicate&&recommended[catalog[id].slot]===id&&!s.worn.includes(id));
 const firstNew=items.findIndex(item=>!item.duplicate);
 preview(better>=0?better:Math.max(0,firstNew));
 panel.append(list,feedback);
 target.replaceChildren(panel);
}
function updateBag(){
 const items=visibleGear();
 if(!items.some(item=>item.id===selectedId))selectedId=items[0]?.id;
 const selected=catalog[selectedId];
 bag.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.group===bagGroup)));
 bag.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===bagMode)));
 $('bagMaterials').textContent='금속 조각 '+fmt(s.material);
 updateSlotEnhance(selected);
 $('bagCount').textContent='장비 수집 '+s.owned.length+' / '+catalog.length+'　·　장착 '+s.worn.filter(valid).length+' / 7';
 $('bagDetails').hidden=!selected;
 $('bagEquip').disabled=!selected||!s.owned.includes(selectedId)||s.worn.includes(selectedId);
 const recommended=recommendedGear();
 $('bagAuto').disabled=recommended.every((id,i)=>id===s.worn[i]);
 showRecommendedGear(s.worn,recommended);
 if(selected){
  const {current:equipped,change,trend,amount}=gearChange(selected);
  $('bagPreview').src=assets['equipment'+selected.id];
  $('bagPreviewCard').style.setProperty('--rarity',hues[selected.grade]);
  $('bagGrade').textContent=grades[selected.grade];$('bagItemName').textContent=selected.name;
  const worn=equipped?.id===selected.id;
  bagDelta.textContent=worn?'적용 중':change?'('+amount+')':'(동일)';
  bagDelta.setAttribute('data-change',trend);
  $('bagEquip').dataset.change=trend;
  $('bagEffect').replaceChildren(gearEffect(selected),bagDelta);
  const current=$('bagCompare');
  current.previousElementSibling.hidden=current.hidden=worn;
  current.textContent=equipped?equipped.name+' · '+gearEffect(equipped):'빈 장비 슬롯';
  showGearImpact(bagImpact,selected);
  const owned=s.owned.includes(selectedId);
  $('bagSlot').textContent=slots[selected.slot];
  $('bagOwnership').textContent=owned?'보유 중':'미획득';
  $('bagEquip').textContent=s.worn.includes(selectedId)?'장착 중':owned?'장착':'미획득';
 }
 bagGrid.replaceChildren();
 for(const item of items){
  const card=document.createElement('button');card.className='gearCard';card.style.setProperty('--rarity',hues[item.grade]);
  card.setAttribute('aria-pressed',String(item.id===selectedId));
  const owned=s.owned.includes(item.id);
  card.innerHTML='<small></small><img alt=""><b></b><span></span>';
  card.querySelector('small').textContent=grades[item.grade];card.querySelector('img').src=assets['equipment'+item.id];
  const better=owned&&item.value>power(item.slot);
  const status=better?'향상':s.worn.includes(item.id)?'장착':owned?'보유':'잠김';
  card.querySelector('b').textContent=item.name;
  card.querySelector('span').textContent=status;
  card.setAttribute('aria-label',grades[item.grade]+' '+item.name+' '+status);
  card.classList.toggle('upgrade',better);
  card.classList.toggle('locked',!owned);card.onclick=()=>{selectedId=item.id;updateBag();bagGrid.children[items.indexOf(item)].focus({preventScroll:true})};
  bagGrid.append(card);
 }
 if(!items.length){
  const empty=Object.assign(document.createElement('div'),{className:'bagEmpty'});
  empty.append(Object.assign(document.createElement('p'),{textContent:bagMode==='worn'?'이 부위에 장착한 장비가 없습니다.':'이 분류에 보유한 장비가 없습니다.'}));
  actionButton(empty,'대장간 열기',()=>{bag.close();openForge()});
  bagGrid.append(empty);
 }
}
bag.querySelectorAll('[data-group],[data-mode]').forEach(b=>b.onclick=()=>{
 if(b.dataset.group!==undefined)bagGroup=+b.dataset.group;else bagMode=b.dataset.mode;
 bagGrid.scrollTop=0;updateBag();
});
function equipOwnedGear(id){
 const item=catalog[id];
 if(!item||!s.owned.includes(id)||s.worn[item.slot]===id)return false;
 s.worn[item.slot]=id;hp=Math.min(hp,maxHp());
 questEvent('gear');
 if(s.handTutorial)s.handTutorial.equipped=true;
 save();return true;
}
$('bagEquip').onclick=()=>{
 if(!valid(selectedId))return;
 const receipt=gearImpact(catalog[selectedId]);
 if(!equipOwnedGear(selectedId))return;
 updateBag();
 showGearImpact(bagImpact,catalog[selectedId],receipt);
};
$('bagAuto').onclick=()=>{
 const before=s.worn.slice();
 s.worn=recommendedGear();
 if(s.worn.some((id,i)=>before[i]!==id)){
  questEvent('gear');
  if(s.handTutorial)s.handTutorial.equipped=true;
 }
 save();updateBag();
 showRecommendedGear(before,s.worn,true);
};
$('bagForge').onclick=()=>{bag.close();openForge()};
$('closeBag').onclick=()=>bag.close();

function enterDungeon(){startEncounter('dungeon')}
function finishDungeon(won){finishEncounter(won)}
function panelButton(label,click,disabled=false){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.onclick=click;$('panelActions').append(b);
 return b;
}
function preparePanel(title,text='',icon=null){
 const heading=$('panelTitle');heading.textContent=title;heading.classList.remove('artLabel');
 if(icon)decorateIcon(heading,icon);
 $('panelText').textContent=text;
 $('panelActions').replaceChildren();
}
function renderPanelStats(rows){
 const list=document.createElement('dl');list.className='panelStats';
 for(const [label,value] of rows){
  const row=document.createElement('div');
  const name=document.createElement('dt');name.textContent=label;
  const amount=document.createElement('dd');amount.textContent=value;
  row.append(name,amount);list.append(row);
 }
 $('panelText').append(list);
}
const shop=$('shopWindow'),shopTabs=['제련석','장비 선택','월정액','성장 패스'];
const store=s.store;
// Paid products are previews until verified store receipts are supported.
// Free currencies cannot be spent here. A choice ticket is redeemed only after comparing the gear.
store.gearChoices=Number.isSafeInteger(store.gearChoices)&&store.gearChoices>0?store.gearChoices:0;
store.growthPass=store.growthPass===true;
const growthChapters=5,packStones=10;
store.growthClaimed=store.growthPass&&Number.isInteger(store.growthClaimed)?clamp(store.growthClaimed,0,growthChapters):0;
let shopTab=0,shopRefreshKey='',testOrder=null;
const shopUnlocked=()=>rpg.forgeCrafts>=firstRareForgeLevel.crafts;
const shopGrade=()=>forgeOdds().findLastIndex(n=>n>0);
const growthReached=()=>Math.min(growthChapters,rpg.maxStage);
function shopMessage(message){
 save();
 renderShop();
 $('receipt').textContent=message;
}
function shopCard(title,art,detail){
 const card=document.createElement('article');card.className='shopCard';
 card.innerHTML='<img alt=""><div><h3></h3><div class="shopDetail"></div></div><div class="shopBuy"></div>';
 card.querySelector('img').src=assets[art];
 card.querySelector('h3').textContent=title;
 card.querySelector('.shopDetail').textContent=detail;
 $('wares').append(card);
 return card.querySelector('.shopBuy');
}
function shopAction(parent,id,text,handler,disabled=false){
 const button=actionButton(parent,text,()=>{if(shop.open&&button.isConnected&&!button.disabled)handler()},disabled);
 button.id=id;
 return button;
}
const shopProductIds={stones:'blu.stones.10',choice:'blu.gear.choice',monthly:'blu.raid.30days',growth:'blu.growth.1to5'};
store.paidOrders=Array.isArray(store.paidOrders)?store.paidOrders.filter(id=>typeof id==='string'):[];
let shopPending=false;
function eligibleForPurchase(product){
 return product==='stones'||(product==='choice'&&shopUnlocked()&&!store.gearChoices)||
  (product==='growth'&&!store.growthPass)||(product==='monthly'&&!passActive());
}
function grantShopProduct(product,expiresAt){
 if(!eligibleForPurchase(product))return false;
 if(product==='stones')rpg.forgeStones+=packStones;
 else if(product==='monthly'){
  resetDaily();
  rpg.passUntil=expiresAt;
 }else if(product==='growth')store.growthPass=true;
 else if(product==='choice')store.gearChoices++;
 return true;
}
// The host owns checkout and server verification. Only its approved, matching, unexpired
// transactions have a local effect. The authoritative order ledger belongs on the server.
async function checkoutShop(button,bridge,product,description){
 if(shopPending||!eligibleForPurchase(product)||bridge!==window.BoxerSDK?.iap)return;
 shopPending=true;
 button.disabled=true;button.textContent='구매 확인 중';
 const productId=shopProductIds[product];
 let message='주문을 확인하지 못했습니다. 구매 내역을 확인해 주세요.';
 try{
  const order=await bridge.buy(productId);
  const id=typeof order?.orderId==='string'?order.orderId.trim():'';
  const expires=order?.expiresAt;
  const current=product!=='monthly'&&expires===undefined||
   Number.isSafeInteger(expires)&&expires>Date.now()&&expires<=8640000000000000;
  if(order?.status==='cancelled')message='구매를 취소했습니다.';
  else if(order?.status==='approved'&&order.verified===true&&order.productId===productId&&id&&current){
   if(store.paidOrders.includes(id))message='이미 지급된 주문입니다.';
   else if(grantShopProduct(product,expires)){
    store.paidOrders.push(id);
    save();
    trackEvent('shop_purchase',{item:productId});
    message='구매 완료 · '+description;
   }
  }
 }catch{/* No grant on connection failure. */}
 finally{
  shopPending=false;
  if(shop.open){renderShop();$('receipt').textContent=message}
  else announce(message);
 }
}
async function shopPurchase(actions,product,description,blocked=''){
 const bridge=window.BoxerSDK?.iap;
 const sdkReady=typeof bridge?.getProduct==='function'&&typeof bridge?.buy==='function';
 const label=blocked||(testOrder?'테스트 구매':shopPending?'구매 확인 중':sdkReady?'가격 확인 중':'결제 연동 전');
 const button=shopAction(actions,'shopBuy',label,()=>{
  if(testOrder)testOrder(actions,product,description);
  else checkoutShop(button,bridge,product,description);
 },!!blocked||!testOrder);
 if(blocked||testOrder||!sdkReady||shopPending)return;
 const productId=shopProductIds[product];
 try{
  const info=await bridge.getProduct(productId);
  if(!button.isConnected)return;
  if(info?.productId===productId&&typeof info.localizedPrice==='string'&&info.localizedPrice.trim()&&eligibleForPurchase(product)){
   button.textContent=info.localizedPrice.trim()+' · 구매';
   button.disabled=false;
   return;
  }
 }catch{/* Missing store data leaves checkout disabled. */}
 button.textContent='가격 확인 불가';
}
/* shop-qa-start */
if(/[?&]qa\b/.test(location.search)){
 testOrder=(actions,product,description)=>{
  if(!window.boxerQA)return;
  actions.replaceChildren();
  actions.append(Object.assign(document.createElement('p'),{className:'shopConfirm',textContent:description+' · 실제 결제 없이 지급합니다.'}));
  shopAction(actions,'cancelShopOrder','취소',renderShop);
  shopAction(actions,'confirmShopOrder','테스트 지급',()=>{
   if(!grantShopProduct(product,Date.now()+30*86400000))return renderShop();
   trackEvent('shop_test_grant',{product});
   shopMessage('테스트 지급 완료 · '+description);
  }).classList.add('shopPrimary');
  $('cancelShopOrder').focus();
 };
}
/* shop-qa-end */
function renderShopForgeLink(){
 const actions=shopCard('장비 제작','uiForge','제련석 '+forgeStoneCost+'개로 장비 1개를 만듭니다. 재료 던전과 보스, 레이드에서 모을 수 있어요.');
 shopAction(actions,'shopForge','대장간 열기',()=>{shop.close();openForge()}).classList.add('shopPrimary');
 shopAction(actions,'shopOdds','제작 확률',showOdds);
}
function renderShopChoice(selected){
 const locked=!shopUnlocked();
 const actions=shopCard('장비 선택권 1장','cardChampion',locked?
  '누적 '+firstRareForgeLevel.crafts+'회 제작으로 레어를 열면 원하는 장비를 선택할 수 있어요.':
  '보유 '+fmt(store.gearChoices)+'장 · '+grades[shopGrade()]+' 등급까지 선택할 수 있어요. 장비 선택은 제작 횟수에 포함되지 않아요.');
 if(!store.gearChoices)shopPurchase(actions,'choice','장비 선택권 1장',locked?'레어 해금 후 이용 가능':'');
 else actions.remove();
 if(locked){renderShopForgeLink();return}
 const form=Object.assign(document.createElement('section'),{className:'shopPicker'});
 function picker(id,label,values){
  const select=Object.assign(document.createElement('select'),{id});
  const caption=Object.assign(document.createElement('label'),{textContent:label,htmlFor:id});
  values.forEach((name,i)=>select.add(new Option(name,i)));
  caption.append(select);form.append(caption);
  return select;
 }
 const slot=picker('shopSlot','장비 부위',slots),grade=picker('shopGrade','등급',grades.slice(0,shopGrade()+1));
 slot.value=String(selected?.slot??0);
 grade.value=String(selected?.grade??shopGrade());
 const variants=picker('shopItem','선택할 장비',[]);
 const preview=Object.assign(document.createElement('ul'),{className:'gearSelection'});
 const redeem=Object.assign(document.createElement('div'),{className:'shopBuy'});
 form.append(preview,redeem);$('wares').append(form);
 function compare(){
  const item=catalog[variants.value];
  const row=equipmentResultRow({id:item.id},'선택할 장비');
  row.querySelector('button').remove();
  preview.replaceChildren(row);
  redeem.replaceChildren();
  if(!store.gearChoices)return;
  const owned=s.owned.includes(item.id);
  shopAction(redeem,'shopRedeem',owned?'이미 보유한 장비':'선택권 1장 사용 · 장비 받기',()=>{
   if(!shopUnlocked()||item.grade>shopGrade()||!store.gearChoices||s.owned.includes(item.id))return;
   store.gearChoices--;
   const received=obtain(item.id,{autoEquip:false});
   shopMessage('선택권 1장 사용 · '+item.name+' 획득');
   renderGearRewards($('wares'),[received]);
   shopAction($('wares'),'shopReturn','다른 장비 보기',renderShop);
  },owned).classList.add('shopPrimary');
 }
 function list(){
  const options=catalog.filter(item=>item.slot===+slot.value&&item.grade===+grade.value);
  variants.replaceChildren(...options.map(item=>new Option(item.name+(s.owned.includes(item.id)?' · 보유':''),item.id)));
  const available=options.find(item=>item===selected&&!s.owned.includes(item.id))??options.find(item=>!s.owned.includes(item.id));
  if(available)variants.value=String(available.id);
  compare();
 }
 slot.onchange=grade.onchange=list;variants.onchange=compare;list();
}
function renderGrowthPass(){
 const reached=growthReached(),claimed=store.growthClaimed;
 const actions=shopCard('챕터 성장 패스','cardTraining','1-1부터 '+stageLabel(growthChapters)+'까지 매 스테이지에 진입하면 제련석 '+forgeStoneCost+'개씩, 마지막에는 장비 선택권 1장도 받습니다. 지난 보상도 수령할 수 있어요.');
 if(!store.growthPass)shopPurchase(actions,'growth','챕터 성장 패스');
 else shopAction(actions,'claimShopPass',claimed<reached?'달성 보상 '+(reached-claimed)+'개 받기':'보상 수령 완료',()=>{
  if(!store.growthPass||store.growthClaimed>=reached)return;
  const amount=forgeStoneCost*(reached-store.growthClaimed);
  rpg.forgeStones+=amount;
  store.growthClaimed=reached;
  if(reached===growthChapters)store.gearChoices++;
  shopMessage('제련석 +'+amount+(reached===growthChapters?' · 장비 선택권 +1장':''));
 },claimed>=reached).classList.add('shopPrimary');
 const list=document.createElement('ol');list.className='shopSteps';
 for(let chapter=1;chapter<=growthChapters;chapter++){
  const row=document.createElement('li');
  const status=chapter<=claimed?'수령 완료':chapter>reached?'미도달':store.growthPass?'받기 가능':'달성';
  row.append(stageLabel(chapter),Object.assign(document.createElement('span'),{textContent:'제련석 '+forgeStoneCost+'개'+(chapter===growthChapters?' + 선택권 1장':'')}),
   Object.assign(document.createElement('strong'),{textContent:status}));
  row.classList.toggle('reached',chapter<=reached&&chapter>claimed);
  list.append(row);
 }
 $('wares').append(list);
 if(store.gearChoices)shopAction($('wares'),'shopUseChoice','장비 선택권 사용하기',()=>{shopTab=1;renderShop()});
}
function shopStateKey(){return shopTab===2?String(passActive()):shopTab===3?String(growthReached()):''}
function refreshShop(){
 const wallet=[['제련석',fmt(rpg.forgeStones)+'개'],['대장간','Lv.'+forgeLevel()],['최고 스테이지',stageLabel(rpg.maxStage)]];
 const values=wallet.map(row=>row[1]).join('/');
 if($('wallet').dataset.values!==values){
  $('wallet').dataset.values=values;
  $('wallet').innerHTML=wallet.map(([label,value])=>'<b><span>'+label+'</span><strong>'+value+'</strong></b>').join('');
 }
 // Never replace a comparison or result while the player is making a choice.
 if(shopRefreshKey!==shopStateKey())renderShop();
}
function renderShop(){
 const wares=$('wares'),tabs=$('shopTabs');
 const selected=catalog[$('shopItem')?.value];
 wares.replaceChildren();tabs.replaceChildren();$('receipt').textContent='';
 wares.scrollTop=0;
 shopTabs.forEach((name,i)=>{
  const tab=actionButton(tabs,name,()=>{shopTab=i;renderShop()});
  tab.setAttribute('aria-pressed',String(i===shopTab));
 });
 shopRefreshKey=shopStateKey();
 refreshShop();
 if(shopTab===0){
  const order=shopCard('제련석 '+packStones+'개','cardSupply','장비 '+(packStones/forgeStoneCost)+'개를 제작하거나 추가 제련에 쓸 수 있어요.');
  shopPurchase(order,'stones','제련석 '+packStones+'개');
  renderShopForgeLink();
 }else if(shopTab===1)renderShopChoice(selected);
 else if(shopTab===2){
  const until=passActive()?new Date(rpg.passUntil).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'short',timeStyle:'short'})+'까지 적용 중':'';
  const order=shopCard('레이드 월정액 · 30일','cardPass','매일 무료 레이드 +2회\n루비 추가 입장 한도 +3회\n다음 날부터 매일 제련석 +'+monthlyStones+'개\n한국 시간 자정에 정산합니다.');
  shopPurchase(order,'monthly','레이드 월정액 30일',until);
 }else renderGrowthPass();
}
function openPassShop(){
 shopTab=2;
 renderShop();
 if(!shop.open)shop.showModal();
}
$('exitShop').onclick=()=>shop.close();

function openHud(action,tab='dungeon'){
 if(action==='dungeon'){
  dungeonPage='main';
  pendingRaidTier=0;
  dungeonTab=tab;
  if(!canEnterTier(tab,dungeonSelection[tab]))dungeonSelection[tab]=rpg.dungeonLast[tab]||1;
 }
 if(action==='content'||action==='dungeon'){contentMode=action;renderContent();contentWindow.showModal();return}
 if(action==='menu'){renderSettings();return}
 if(action==='skill'){openSkillBook();return}
 if(action==='train'){trainTab=0;renderTraining();trainingWindow.showModal();return}
 if(action==='shop'){shopTab=0;$('receipt').textContent='';renderShop();shop.showModal();return}
 if(action==='bag'){openGearBag(gearUpgrade()?.id??s.owned.at(-1));return}
 if(action==='record'){
  preparePanel('전투 기록');
  renderPanelStats([['스테이지',stageLabel()+' · '+chapterStreet().name],['전체 돌파',rpg.clearedStage+' / '+lastStage],['진행',s.wave===bossWave?bossName():'웨이브 '+s.wave+' / '+ordinaryWaves],['이번 접속 처치',fmt(sessionKills)]]);
  panelButton('챕터 보상 · 일일 정산',()=>showChapterRewards());
  panelButton('챔피언의 길 · 진행 보기',()=>openCampaignMap());
  panelButton('최근 전투와 획득 기록',()=>showRecentLog('record'));
 }else if(action==='loot'){
  preparePanel('보유 재화와 장비');
  renderPanelStats([['골드',fmt(s.gold)],['금속 조각',fmt(s.material)],['제련석',fmt(rpg.forgeStones)],['루비',fmt(rpg.rubies)],['보유 장비',s.owned.length+' / '+catalog.length+'종']]);
  panelButton('챕터 보상 · 일일 정산',()=>showChapterRewards());
  panelButton('제련석 사용 · 대장간',()=>{panel.close();openForge()});
  panelButton('장비 보기 · 가방',()=>{panel.close();openHud('bag')});
 }else if(action==='boss'){
  if(s.campaignComplete){openCampaignMap();return}
  preparePanel(stageLabel()+(isChapterBoss()?' 챕터 보스':' 중간 보스'),bossPanelText(),bossPortrait());
  if(!field)panelButton('공략 조합 보기',()=>{panel.close();openSkillBook({coach:true})});
  if(canRetryBoss())panelButton('보스 재도전',()=>{panel.close();challengeBoss()}).classList.add('uiPrimary');
 }else return;
 if(!panel.open)panel.showModal();
}
const actionArt={shop:'uiShop',train:'uiTrain',bag:'uiBag',skill:'uiSkills',content:'uiContent',dungeon:'uiDungeon',forge:'uiForge'};
for(const [id,action] of Object.entries({trainTitle:'train',bookTitle:'skill',bagTitle:'bag',shopTitle:'shop',forgeTitle:'forge'})){
 decorateIcon($(id),actionArt[action]);
}
function bossPortrait(stage=s.stage){
 const opponent=ringBoss(stage);
 return opponent.portrait||(opponent.skin==='boss'?'portraitChampion':'portraitColossus');
}
const bossHudIcon=document.querySelector('[data-action=boss] img');
const defaultBossHudIcon=bossHudIcon?.getAttribute?.('src');
let lastBossHudIcon='';
function updateBossPortrait(){
 const art=assets[bossPortrait()]||defaultBossHudIcon;
 if(bossHudIcon&&art&&lastBossHudIcon!==art){bossHudIcon.src=art;lastBossHudIcon=art}
 if(bossHudIcon&&bossHudIcon.style.filter!==ringBoss().filter)bossHudIcon.style.filter=ringBoss().filter;
}
document.querySelectorAll('[data-action]').forEach(button=>{
 button.onclick=()=>openHud(button.dataset.action);
 const art=assets[actionArt[button.dataset.action]],icon=art&&button.querySelector('img');
 if(icon)icon.src=art;
});
if(assets.uiForge){
 const [anvil,hammer]=$('openForge').querySelectorAll('img');
 if(anvil)anvil.src=assets.uiForge;
 if(hammer)hammer.hidden=true;
}
if(assets.brandIcon){$('bootBrand').src=assets.brandIcon;$('bootBrand').hidden=false}
if(assets.splashArt)$('bootSplash').style.setProperty('--splash-art','url('+assets.splashArt+')');
function frame(now){
 const dt=Math.min(.25,(now-last)/1000);last=now;
 checkIdleSleep(now);
 tickEconomy(dt);
 if(s.handTutorial&&guideClock===0)updateTutorial();
 if(!paused&&!resultWindow.open){
  // Hit-stop freezes the simulation for a few frames on big hits; drawing continues.
  let remaining=hitStop>0&&!sleeping?0:dt;hitStop=Math.max(0,hitStop-dt);
  while(remaining>0&&!resultWindow.open){const slice=Math.min(.05,remaining);step(slice);remaining-=slice}
 }
 shake*=Math.pow(.0005,dt);hitStopCool-=dt;
 if(!sleeping)draw();
 else if(now-lastSleepPaint>=1000){updateSleep(now);lastSleepPaint=now}
 setTimeout(()=>requestAnimationFrame(frame),sleeping?100:0);
}
function loadImage([id,url]){
 return new Promise((resolve,reject)=>{
  const img=new Image();
  img.onload=()=>{images[id]=img;resolve()};
  img.onerror=()=>reject(new Error(id));
  img.src=url;
 });
}
$('msg').textContent='전투 준비 중…';
function completeBoot(){
 $('bootSplash')?.remove();
 const opening=$('opening');
 if(!opening)return;
 document.querySelector('main').inert=false;
 opening.classList.add('exiting');
 setTimeout(()=>opening.remove(),250);
}
const canvasArts=/^(hero|hood|school|district|boss|colossus|dummy|goblin|eventMob|invader|raidGuard|raidOpener|street|arena|fx|hit|hook|rush|upper|cross|wave|equipment|uiGold)/;
Promise.all(Object.entries(assets).filter(([id])=>canvasArts.test(id)).map(loadImage))
 .then(()=>{
  updatePortraits();last=performance.now();noteSleepActivity(last);
  requestAnimationFrame(now=>{frame(now);completeBoot()});
 })
 .catch(error=>{
  completeBoot();
  $('msg').textContent='이미지 로딩 실패 · '+error.message+' · 브라우저에서 파일을 다시 열어 주세요.';
 });
