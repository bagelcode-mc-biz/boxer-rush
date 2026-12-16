// Run with the Playwright browser tool (or call this function with a Playwright page
// and an absolute path to outputs/boxer-rush-dev.html after npm run build:dev).
async function testGrowth(page, buildPath) {
 const context=await page.context().browser().newContext({viewport:{width:390,height:844}});
 const view=await context.newPage(), failures=[], passed=[], pageErrors=[];
 view.on('pageerror',error=>pageErrors.push(error.message));
 try {
  await view.route('https://blu-growth.example/game*',route=>route.fulfill({path:buildPath,contentType:'text/html'}));
  await view.addInitScript(()=>{
   const key='boxer-chapters-v2';
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
    stage:1,wave:1,gold:0,level:1,rpg:{version:3,shards:[42],gearShards:19,sound:false}
   }));
  });
  await view.goto('https://blu-growth.example/game?qa');
  await view.waitForFunction(()=>window.boxerQA&&!document.getElementById('bootSplash'));
  const run=async(name,code)=>{
   try { await view.evaluate(code); passed.push(name); }
   catch(error) { failures.push(name+': '+error.message); }
   finally { await view.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close())); }
  };
  await run('legacy save, locked skill and single persisted focus',()=>{
   const check=(value,message)=>{if(!value)throw Error(message)};
   const qa=window.boxerQA, byId=id=>document.getElementById(id);
   check(!byId('opening')?.offsetHeight,'legacy level-one save should bypass the story');
   check(qa.rpg().shards[qa.idOf('jab')]===42,'legacy shard count was lost');
   check(!qa.save().handTutorial,'legacy level-one save was enrolled in the tutorial');
   document.querySelector('nav [data-action=skill]').click();
   byId('bookTabs').children[0].click(); // A new player may start on the recommended passive.
   const choose=name=>[...byId('bookGrid').children].find(card=>card.querySelector('span').textContent===name).click();
   choose('잔영 연타');
   const focus=byId('bookFocus');
   check(focus?.disabled,'locked skill allows focus');
   focus.click();
   check(qa.rpg().shardFocus===null,'legacy save should have no focus');
   choose('쇼크 훅');
   focus.click();
   check(qa.rpg().shardFocus==='shockHook','focus did not save a stable skill key');
   choose('연속 잽');
   focus.click();
   check(qa.rpg().shardFocus==='jab','the new choice did not replace the old choice');
   focus.click();
   check(qa.rpg().shardFocus===null,'focus did not clear');
   choose('쇼크 훅');focus.click();
   check(JSON.parse(localStorage.getItem('boxer-chapters-v2')).rpg.shardFocus==='shockHook','focus was not written to the save');
  });
  await view.reload();
  await view.waitForFunction(()=>window.boxerQA&&!document.getElementById('bootSplash'));
  await run('successful regular shard rolls redirect once and preserve the original rate',()=>{
   const check=(value,message)=>{if(!value)throw Error(message)};
   const qa=window.boxerQA, state=qa.rpg();
   check(state.shardFocus==='shockHook','focus did not survive reload');
   qa.setDeck([qa.idOf('jab'),null,null,null,null,null]);
   const target=qa.idOf('shockHook'), jab=qa.idOf('jab');
   const kill=(rolls,bonus=null)=>{
    const hero=qa.hero(),mobs=qa.mobs(),random=Math.random;
    mobs.splice(0,mobs.length,{type:'hood',x:hero.x+15,y:hero.y,hp:1,max:1,...(bonus?{bonus,label:'조우 적'}:{})});
    Math.random=()=>rolls.shift()??.9;
    try { check(qa.castNow(target),'test enemy could not be attacked'); }
    finally { Math.random=random; }
   };
   const total=()=>state.shards.reduce((sum,quantity)=>sum+quantity,0);
   const before=total(), focused=state.shards[target], oldJab=state.shards[jab];
   kill([.9,.9,.03,.1]);
   check(total()===before+1&&state.shards[target]===focused+1,'the redirected roll did not award exactly one shard to the focus');
   kill([.9,.9,.08,.1]);
   check(total()===before+1,'a failed drop roll awarded a shard');
   kill([.9,.9,.03,.9,.1,0]);
   check(total()===before+2&&state.shards[jab]===oldJab+1,'the unredirected roll changed the original allocation');
   kill([.9,.1,0],'gold');
   check(total()===before+4&&state.shards[jab]===oldJab+3,'an encounter reward was redirected');
   state.shardFocus='afterimage';
   kill([.9,.9,.03,.1,0]);
   check(total()===before+5&&state.shards[jab]===oldJab+4,'a locked focus changed the regular allocation');
   state.shardFocus=null;
   kill([.9,.9,.03,.1,0]);
   check(total()===before+6&&state.shards[jab]===oldJab+5,'no-focus allocation changed');
   qa.mobs().splice(0);
  });
  await run('old fragments become forge stones once and the old gear exchange is gone',()=>{
   const qa=window.boxerQA,state=qa.rpg();
   if(state.forgeStones!==5||'gearShards' in state)throw Error('legacy conversion did not survive reload');
   if(qa.save().owned.length!==0)throw Error('hunting awarded equipment');
   document.querySelector('nav [data-action=content]').click();
   if(document.getElementById('craftGear')||document.getElementById('contentBody').textContent.includes('장비 조각'))throw Error('gear exchange still visible');
  });
  await run('training begins on tap ten and the first boost states the actual stat change',()=>{
   const check=(value,message)=>{if(!value)throw Error(message)};
   const qa=window.boxerQA,state=qa.rpg(),byId=id=>document.getElementById(id);
   state.taps=0;state.training=0;state.auto=false;state.machines=[0,0,0];
   document.querySelector('nav [data-action=train]').click();
   [...byId('trainNav').children].find(button=>button.textContent==='기구').click();
   const bag=byId('punchBag');
   for(let i=0;i<9;i++)bag.click();
   check(!state.auto&&state.training===9,'auto training started before the tenth tap');
   bag.click();
   check(state.auto&&state.training===10,'auto training did not start on the tenth tap');
   check(byId('machineFeedback')?.textContent.includes('0.6'),'the unlock did not explain the rate');
   const barbell=byId('machineList').children[1];
   check(barbell.textContent.includes('+0% → +8%'),'barbell did not preview current and next stats');
   for(let i=0;i<5;i++)bag.click();
   barbell.querySelector('button').click();
   check(state.machines[1]===1&&state.training===0,'the first boost did not cost exactly 15 points');
   check(byId('machineFeedback').textContent.includes('+0% → +8%'),'the first boost did not report the gain');
  });
  await run('offline and sleep returns prioritize continuing the hunt',()=>{
   const check=(value,message)=>{if(!value)throw Error(message)};
   const qa=window.boxerQA,state=qa.rpg(),byId=id=>document.getElementById(id);
   state.training=25;state.auto=true;state.machines=[0,0,0];state.shards.fill(0);
   state.shards[qa.idOf('jab')]=6;
   qa.grant(125);
   const close=byId('resultClose');
   const primary=()=>{
    const style=getComputedStyle(close);
    return close.textContent==='확인'&&byId('resultNext').hidden&&document.activeElement===close&&
     style.backgroundColor==='rgb(255, 209, 102)'&&style.color==='rgb(39, 25, 3)'&&style.opacity==='1';
   };
   check(byId('resultWindow').open&&primary(),'offline report did not prioritize continuing the hunt');
   const points=state.training;close.click();
   check(!document.querySelector('dialog[open]')&&state.training===points,'continuing opened another menu or spent rewards');
   byId('sleepButton').click();state.training+=8;byId('wakeGame').click();
   check(byId('resultWindow').open&&byId('resultText').textContent.includes('훈련 포인트 +8'),'normal sleep did not summarize training gained');
   check(primary()&&state.training===points+8,'sleep return did not prioritize continuing the hunt');
  });
  await run('waking shows the pending raid and then the full sleep summary',async()=>{
   const check=(value,message)=>{if(!value)throw Error(message)};
   const qa=window.boxerQA,byId=id=>document.getElementById(id);
   qa.start('raid');byId('sleepButton').click();qa.finish(true);
   check(!byId('resultWindow').open,'raid result opened behind the sleeping overlay');
   byId('wakeGame').click();
   check(byId('resultWindow').open&&byId('resultTitle').textContent.includes('파티 레이드'),'waking lost the raid result');
   check(byId('resultNext').hidden,'waking appended a growth shortcut to the raid result');
   check(byId('resultClose').textContent==='다음 결과 보기','the pending summary must be announced');
   const advanced=new Promise(resolve=>byId('resultWindow').addEventListener('close',resolve,{once:true}));
   byId('resultClose').click();await advanced;
   check(byId('resultWindow').open&&byId('resultTitle').textContent==='절전모드 복귀','the sleep summary was lost after the raid');
   check(byId('resultClose').textContent==='확인','the last report must use the standard confirmation');
  });
  await run('the skill menu marks upgrades and removes the mark when the level can no longer be raised',()=>{
   const check=(value,message)=>{if(!value)throw Error(message)};
   const qa=window.boxerQA,state=qa.rpg(),save=qa.save(),byId=id=>document.getElementById(id);
   qa.simulate(0);save.stage=1;save.wave=4;state.maxStage=1;
   state.shards.fill(0);state.skillLevels.fill(1);
   state.shards[qa.idOf('meteorRush')]=6;
   state.shards[qa.idOf('afterimage')]=99;
   state.shards[qa.idOf('goldRush')]=6;
   state.shards[qa.idOf('sweepMastery')]=999;state.skillLevels[qa.idOf('sweepMastery')]=30;
   qa.setDeck([qa.idOf('meteorRush')]);
   document.querySelector('.fieldNav [data-action=skill]').click();
   byId('bookTabs').children[0].click();
   const card=name=>[...byId('bookGrid').children].find(button=>button.querySelector('span').textContent===name);
   const marked=button=>!!button.querySelector('.skillUpgradeBadge:not([hidden])');
   const slot=()=>byId('bookSlots').querySelector('button');
   check(marked(card('메테오 러시'))&&marked(slot()),'the upgrade-ready skill card or slot lacks a mark');
   check(slot().getAttribute('aria-label').includes('강화 가능'),'the slot did not announce upgrade availability');
   check(!marked(card('잔영 연타'))&&!marked(card('쇼크 훅')),'a locked or unaffordable skill has an upgrade mark');
   card('메테오 러시').click();byId('bookUpgrade').click();
   check(state.skillLevels[qa.idOf('meteorRush')]===2&&!marked(card('메테오 러시'))&&!marked(slot()),'the completed upgrade did not clear the marks');
   byId('bookTabs').children[1].click();
   check(marked(card('골드 러시'))&&!marked(card('광역 숙련')),'passive marks ignore affordability or the level cap');
  });
  await run('an offline report waits behind the raid result and its ad reward is claimable once',async()=>{
   const check=(value,message)=>{if(!value)throw Error(message)};
   const qa=window.boxerQA,byId=id=>document.getElementById(id),save=qa.save();
   let ads=0;
   window.BoxerSDK={ads:{ready:()=>true,showRewarded:async()=>{ads++;return true}}};
   qa.start('raid');byId('sleepButton').click();qa.finish(true);
   const expected=qa.offline(125);
   qa.grant(125);byId('wakeGame').click();
   check(byId('resultTitle').textContent.includes('파티 레이드'),'the offline report replaced the raid result');
   check(!byId('resultBonus')&&byId('resultNext').hidden,'the queued report added controls to the raid result');
   const advanced=new Promise(resolve=>byId('resultWindow').addEventListener('close',resolve,{once:true}));
   byId('resultClose').click();await advanced;
   check(byId('resultTitle').textContent.includes('자리 비운 동안'),'the queued offline report was lost');
   check(byId('resultNext').hidden,'the offline report showed a growth shortcut');
   const gold=save.gold,material=save.material,ad=byId('resultBonus');
   const close=byId('resultClose');
   check(close.nextElementSibling===ad&&document.activeElement===close,'the optional ad preceded the primary return action');
   ad.click();ad.click();
   await new Promise(resolve=>setTimeout(resolve,0));
   check(ads===1&&Math.abs(save.gold-gold-expected.gold)<1e-8&&save.material===material+expected.material,'ad reward was lost or granted twice');
   const summary=new Promise(resolve=>byId('resultWindow').addEventListener('close',resolve,{once:true}));
   close.click();await summary;
   check(byId('resultTitle').textContent==='절전모드 복귀'&&!byId('resultBonus'),'the sleep report was lost or repeated the ad');
   delete window.BoxerSDK;
  });
  await run('attack, health and automatic upgrade use the training growth tab',async()=>{
   const check=(value,message)=>{if(!value)throw Error(message)};
   const qa=window.boxerQA,save=qa.save(),state=qa.rpg(),byId=id=>document.getElementById(id);
   const openTraining=()=>document.querySelector('nav [data-action=train]').click();
   const rankButton=name=>[...byId('trainRows').querySelectorAll('.trainRank')]
    .find(row=>row.querySelector('strong').textContent===name).querySelector('button');
   qa.simulate(0);Object.assign(save,{stage:1,gold:0,level:1,health:0});state.autoUpgrade=false;
   check(!byId('quickBar'),'the field still contains a quick upgrade bar');
   openTraining();
   const toggle=byId('trainAutoUpgrade');
   check(byId('trainingWindow').contains(toggle)&&!toggle.hidden&&toggle.disabled,'auto upgrade is not locked in Growth before chapter 3');
   const attack=rankButton('공격');
   check(attack.disabled,'an attack upgrade is available without gold');
   await new Promise((resolve,reject)=>{
    const observer=new MutationObserver(()=>{if(!attack.disabled){clearTimeout(timeout);observer.disconnect();resolve()}});
    const timeout=setTimeout(()=>{observer.disconnect();reject(Error('training affordability did not refresh'))},3000);
    observer.observe(attack,{attributes:true,attributeFilter:['disabled']});
    save.gold=500;
   });
   rankButton('공격').click();rankButton('체력').click();
   check(save.level===2&&save.health===1&&save.gold===479,'manual attack or health upgrades did not use the existing price');
   byId('trainExit').click();save.stage=3;openTraining();
   check(!toggle.disabled&&toggle.getAttribute('aria-pressed')==='false','chapter 3 did not unlock automatic upgrade');
   toggle.click();
   check(state.autoUpgrade&&toggle.getAttribute('aria-pressed')==='true','automatic upgrade did not turn on');
   check(JSON.parse(localStorage.getItem('boxer-chapters-v2')).rpg.autoUpgrade,'the toggle did not persist');
   toggle.click();check(!state.autoUpgrade,'automatic upgrade did not turn off');
   [...byId('trainNav').children].find(button=>button.textContent==='기구').click();
   check(toggle.hidden,'the automatic upgrade switch appears outside Growth');
  });
  if(pageErrors.length)failures.push(...pageErrors.map(error=>'Page error: '+error));
  if(failures.length)throw Error(failures.join('\n')+'\nPassed: '+passed.join(', '));
  return passed;
 } finally {
  await context.close();
 }
}
