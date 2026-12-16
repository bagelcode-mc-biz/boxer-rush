// IDs are stable within each tab. Menu navigation and presentation belong to the HUD.
function questDef(id,title,icon,goal,reward,detail,action=id){
 return {id,title,icon,goal,reward,detail,action};
}
const questDefs={
 guide:[
  questDef('attack','공격 Lv.'+firstAttackTarget+' 달성','uiAttack',firstAttackTarget,{gold:50},'훈련의 성장 탭에서 공격을 강화하세요.'),
  questDef('link','새 시너지 만들기','uiSkills',1,{gold:50},'시너지 적용 대상을 확인하고 휩쓸기 스킬의 상하좌우에 광역 숙련을 장착하세요.'),
  questDef('dungeon','재료 던전 클리어','uiDungeon',1,{material:10},'60초 안에 적 32명을 처치하세요.'),
  questDef('forge','첫 장비 제작','uiForge',1,{material:20},'제련석 '+forgeStoneCost+'개로 대장간에서 장비를 완성하세요.'),
  questDef('gear','첫 장비 장착','uiBag',1,{gold:50},'제작 결과나 가방에서 효과를 비교하고 장비를 장착하세요.'),
  questDef('slot','장비 부위 강화','uiMetal',1,{gold:100},'가방에서 장비를 고르고 금속 조각으로 부위를 강화하세요.'),
  questDef('power','공격 Lv.25 달성','uiAttack',25,{rubies:5},'공격을 25레벨까지 강화하면 공격력이 크게 올라요.'),
  questDef('boss','1-1 보스 격파','portraitChampion',1,{rubies:5},ordinaryWaves+'웨이브를 돌파하고 첫 보스를 쓰러뜨리세요.'),
  questDef('job','인파이터 전직','portraitBlue',1,{material:20},'훈련의 전직 탭에서 인파이터로 전직하세요.'),
  questDef('rare','장비 누적 '+firstRareForgeLevel.crafts+'개 제작','uiForge',firstRareForgeLevel.crafts,{rubies:5},'대장간에서 장비를 완성해 레어 등급을 해금하세요.'),
  questDef('upgrade','스킬 강화','uiSkills',1,{gold:100},'스킬 메뉴에서 조각이 모인 스킬을 강화하세요.'),
  questDef('boss2','1-2 보스 격파','portraitColossus',1,{rubies:10},'바디 블로로 갑옷을 깨고 어퍼컷으로 마무리하세요.')
 ],
 daily:[
  questDef('kill','스테이지 적 300명 처치','uiAttack',300,{material:10},'스테이지에서 자동으로 사냥하세요.','hunt'),
  questDef('train','기본 능력치 총 10레벨 강화','uiTrain',10,{material:10},'묶음 강화와 자동 강화도 포함돼요.','attack'),
  questDef('dungeon','재료 던전 클리어','uiDungeon',1,{rubies:5},'재료 던전에서 적을 모두 처치하세요.'),
  questDef('forge','장비 1개 제작','uiForge',1,{rubies:5},'대장간에서 장비를 완성하세요.')
 ],
 weekly:[
  questDef('kill','스테이지 적 3,000명 처치','uiAttack',3000,{material:40},'스테이지에서 자동으로 사냥하세요.','hunt'),
  questDef('dungeon','재료 던전 5회 클리어','uiDungeon',5,{rubies:15},'제련석 보상 횟수를 모두 써도 클리어가 인정돼요.'),
  questDef('raid','레이드 승리','cardRaid',1,{rubies:10},'동료와 함께 레이드 보스를 쓰러뜨리세요.'),
  questDef('forge','장비 10개 제작','uiForge',10,{rubies:20},'한 번에 여러 개를 제작해도 모두 인정돼요.')
 ],
 repeat:[
  questDef('kill','스테이지 적 500명 처치','uiAttack',500,{material:2},'절전 중 처치도 포함돼요. 오프라인 보상은 제외돼요.','hunt'),
  questDef('boss','링 보스 3회 격파','portraitChampion',3,{rubies:5},'중간 보스와 챕터 보스를 합쳐 세 번 쓰러뜨릴 때마다 보상을 받아요.')
 ]
};

function restoreQuestTab(tab,raw){
 const progress={},claimed=[];
 for(const {id,goal} of questDefs[tab]){
  const n=raw?.progress?.[id];
  const paid=tab!=='repeat'&&Array.isArray(raw?.claimed)&&raw.claimed.includes(id);
  const limit=tab==='repeat'?Number.MAX_SAFE_INTEGER:goal;
  progress[id]=paid?goal:Number.isSafeInteger(n)&&n>0?Math.min(n,limit):0;
  if(paid)claimed.push(id);
 }
 return {progress,claimed,period:Number.isSafeInteger(raw?.period)?raw.period:0};
}
function initializeQuests(){
 const raw=s.quests;
 const state=Object.fromEntries(Object.keys(questDefs).map(tab=>[tab,restoreQuestTab(tab,raw?.[tab])]));
 // Returning players past the first boss need not repeat the three beginner lessons.
 if(!raw&&rpg.maxStage>=2){
  for(const {id,goal} of questDefs.guide){
   if(['attack','link','gear'].includes(id))state.guide.progress[id]=goal;
  }
 }
 return state;
}
function syncQuestPeriods(){
 // KST is UTC+9. Day zero was a Thursday, three days after Monday.
 const day=Math.floor((Date.now()+9*3600000)/86400000),week=Math.floor((day+3)/7);
 for(const tab of ['daily','weekly']){
  const period=tab==='daily'?day:week;
  if(period<=s.quests[tab].period)continue;
  s.quests[tab]=restoreQuestTab(tab);
  s.quests[tab].period=period;
 }
}
function syncGuideProgress(){
 const best=Math.max(s.stage,rpg.maxStage);
 const values={
  attack:s.level,power:s.level,
  link:Number(!!(rpg.firstLink||s.handTutorial?.skill||currentLinks().ofPassive[practiceId]?.length)),
  gear:Number(s.worn.some(valid)),dungeon:rpg.dungeonForgeClaims,
  forge:rpg.forgeCrafts,rare:rpg.forgeCrafts,
  slot:Number(rpg.slotLevels.some(n=>n>0)),upgrade:Number(rpg.skillLevels.some(n=>n>1)),
  job:s.job,boss:Number(best>=2),boss2:Number(best>=3)
 };
 const progress=s.quests.guide.progress;
 for(const {id,goal} of questDefs.guide)progress[id]=Math.max(progress[id],Math.min(goal,values[id]));
}
function questEvent(kind,amount=1){
 if(!Number.isSafeInteger(amount)||amount<=0)return;
 syncQuestPeriods();
 for(const tab of ['daily','weekly','repeat']){
  const counts=s.quests[tab].progress;
  if(Object.hasOwn(counts,kind))counts[kind]=Math.min(Number.MAX_SAFE_INTEGER,counts[kind]+amount);
 }
 // Store actions when they happen even if a previous guide objective is still pending.
 const guide=s.quests.guide.progress;
 if(kind==='link'||kind==='gear'||kind==='dungeon'||kind==='boss'||kind==='forge')guide[kind]=1;
 if(kind==='boss'&&s.stage>=3)guide.boss2=1;
 if(kind==='forge')guide.rare=Math.min(firstRareForgeLevel.crafts,guide.rare+amount);
}
function questRows(tab){
 if(!Object.hasOwn(questDefs,tab))return [];
 syncQuestPeriods();
 if(tab==='guide')syncGuideProgress();
 const state=s.quests[tab];
 let locked=false;
 return questDefs[tab].map(def=>{
  const n=state.progress[def.id],progress=Math.min(n,def.goal);
  const claimed=state.claimed.includes(def.id);
  const units=tab==='repeat'?Math.floor(n/def.goal):Number(!locked&&!claimed&&progress===def.goal);
  const row={...def,progress,ready:units>0,claimed,units,locked};
  if(tab==='guide'&&progress<def.goal)locked=true;
  return row;
 });
}
function claimQuests(tab){
 const rows=questRows(tab).filter(row=>row.ready);
 if(!rows.length)return null;
 const state=s.quests[tab],total={gold:0,material:0,rubies:0};
 for(const {id,units,goal,reward} of rows){
  if(tab==='repeat')state.progress[id]-=goal*units;
  else state.claimed.push(id);
  for(const [key,value] of Object.entries(reward))total[key]+=value*units;
 }
 s.gold+=total.gold;s.material+=total.material;rpg.rubies+=total.rubies;
 save();
 return total;
}
s.quests=initializeQuests();
syncQuestPeriods();
syncGuideProgress();
save();
