import assert from 'node:assert/strict';
import {withBrowser,waitFor,startNewGame} from './browser-test.mjs';

const build=new URL('../../outputs/boxer-rush-dev.html',import.meta.url).href;
await withBrowser(async ({page,evaluate,errors})=>{
 const size=(width,height)=>page('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
 const visit=async (url,{fresh=false}={})=>{
  if(fresh)await startNewGame(page,evaluate,url);
  else await page('Page.navigate',{url});
  await waitFor(evaluate,'location.href==='+JSON.stringify(url)+'&&!!document.getElementById("shopWindow")&&!document.getElementById("bootSplash")');
  await evaluate(`
   window.qa=window.boxerQA;
   window.id=name=>document.getElementById(name);
   window.tab=n=>id('shopTabs').children[n].click();
   window.openShop=()=>document.querySelector('.fieldNav [data-action=shop]').click();
   window.order=()=>{id('shopBuy').click();id('confirmShopOrder').click()};
   if(qa){qa.simulate(0);window.r=qa.rpg();window.player=qa.save();window.store=player.store}
   openShop();
  `);
 };
 await size(320,568);
 await visit(build,{fresh:true});
 assert.equal(await evaluate(`[0,1,2,3].every(n=>{
  tab(n);id('shopBuy').click();
  return id('shopBuy').disabled&&!id('confirmShopOrder')&&!/소환권|소환|골드|테스트/.test(id('shopWindow').textContent)
 })`),true,'without QA, all paid products are preview-only');
 await visit(build+'?qa');
 assert.equal(await evaluate("tab(1); id('shopBuy').disabled&&!id('shopGrade')"),true);
 assert.equal(await evaluate(`
  tab(0);
  const initial=r.forgeStones;
  id('shopBuy').click();
  const cancelled=id('confirmShopOrder');
  id('cancelShopOrder').click();cancelled.click();
  r.forgeStones===initial
 `),true,'cancelled prompts cannot grant items');
 assert.equal(await evaluate(`
  id('shopBuy').click();
  const confirm=id('confirmShopOrder');
  confirm.click();confirm.click();
  r.forgeStones===initial+10
 `),true,'a double tap grants the displayed bundle once');
 assert.equal(await evaluate(`
  id('shopOdds').click();
  const odds=id('panelText').textContent;
  id('closePanel').click();
  !/소환|사냥 장비|장비 조각|레이드 보상 장비/.test(odds)&&odds.includes('대장간 제작')
 `),true);
 assert.equal(await evaluate(`
  tab(2);const rubies=r.rubies;
  order();
  Math.abs((r.passUntil-Date.now())/86400000-30)<.001&&r.rubies===rubies&&id('shopBuy').disabled&&r.forgeStones===initial+10
 `),true,'the pass does not take rubies or issue daily stones early');
 assert.equal(await evaluate(`
  r.maxStage=3;tab(3);order();
  const claim=id('claimShopPass');claim.click();claim.click();
  store.growthClaimed===3&&store.gearChoices===0&&r.forgeStones===initial+25
 `),true,'prior chapter entitlements are retroactive and idempotent');
 assert.equal(await evaluate(`
  r.maxStage=9;tab(3);id('claimShopPass').click();
  store.growthClaimed===5&&store.gearChoices===1&&r.forgeStones===initial+35
 `),true,'reaching the final tier awards a single choice ticket');
 await visit(build+'?qa&resume');
 assert.equal(await evaluate(`
  tab(3);
  store.growthClaimed===5&&id('claimShopPass').disabled&&store.gearChoices===1&&r.passUntil>Date.now()
 `),true,'entitlements and claims persist across reload');
 assert.equal(await evaluate(`
  id('shopUseChoice').click();
  const locked=!id('shopGrade')&&!id('shopRedeem');
  r.forgeCrafts=4;tab(1);
  const choices=[...id('shopGrade').options].map(x=>x.textContent);
  locked&&choices.join(',')==='일반,매직,레어'&&id('shopSlot').options.length===7
 `),true,'choice ticket follows the forge level');
 assert.equal(await evaluate(`
  const item=+id('shopItem').value;
  const redeem=id('shopRedeem');
  redeem.click();redeem.click();
  const fits=id('wares').scrollWidth<=id('wares').clientWidth;
  const guided=player.owned.includes(item)&&player.worn[0]===null&&r.forgeCrafts===4&&store.gearChoices===0;
  document.querySelector('#wares .gearSelection button').click();
  id('shopReturn').click();
  fits&&guided&&player.worn[0]===item
 `),true,'redeeming keeps the current equipment until the user equips the selection');
 assert.equal(await evaluate(`
  order();
  id('shopItem').value=String(item);id('shopItem').onchange();
  id('shopRedeem').click();
  store.gearChoices===1&&id('shopRedeem').disabled
 `),true,'owned gear cannot consume a second ticket');
 for(const [w,h] of [[320,568],[390,844]]){
  await size(w,h);
  const layout=await evaluate(`
   r.forgeCrafts=144;
   [0,1,2,3].map(n=>{
    tab(n);
    if(n===1){
     id('shopSlot').value='6';id('shopSlot').onchange();
     if(id('shopGrade').options.length!==9||id('shopItem').options.length!==4)return 'tier';
    }
    return [id('shopWindow'),id('wares'),...document.querySelectorAll('#shopTabs button,#wares button')].filter(el=>
     el.scrollWidth>el.clientWidth+1||(el.tagName==='BUTTON'&&el.offsetHeight<44)
    ).map(el=>el.id||el.textContent);
   })
  `);
  assert.deepEqual(layout,[[],[],[],[]],'shop fits '+w+'px');
 }
 assert.deepEqual(errors,[]);
 console.log('Shop tests passed at 320 and 390 px');
});

// The platform is replaced in the isolated page. No store, payment, or server is contacted.
await withBrowser(async ({page,evaluate,errors})=>{
 const resume=async (query,{fresh=false}={})=>{
  if(fresh)await startNewGame(page,evaluate,build+query);
  else await page('Page.navigate',{url:build+query});
  await waitFor(evaluate,'location.search==='+JSON.stringify(query)+'&&!document.getElementById("bootSplash")&&!!document.getElementById("shopTabs")');
  await evaluate(`
   window.id=name=>document.getElementById(name);
   window.openShop=()=>document.querySelector('.fieldNav [data-action=shop]').click();
   window.shopTabAt=n=>id('shopTabs').children[n].click();
   window.state=()=>JSON.parse(localStorage.getItem('boxer-chapters-v2'));
   window.calls=0;
   window.lookups=0;
   window.BoxerSDK={iap:{
    getProduct:async productId=>{lookups++;return {productId,localizedPrice:'스토어 가격'}},
    buy:productId=>{calls++;window.requested=productId;return new Promise((resolve,reject)=>{
     window.reply=data=>resolve({status:'approved',productId,verified:true,orderId:'order-1',...data});
     window.fail=()=>reject(new Error('test failure'));
    })}
   }};
   openShop();
  `);
 };
 await resume('?provider=mock',{fresh:true});
 await waitFor(evaluate,'!id("shopBuy").disabled');
 const initial=await evaluate("state().rpg.forgeStones");
 assert.equal(await evaluate("id('shopBuy').textContent"),'스토어 가격 · 구매');
 const attempt=async(response,tab=0)=>{
  await evaluate('shopTabAt('+tab+')');
  await waitFor(evaluate,'!id("shopBuy").disabled');
  assert.equal(await evaluate(`(()=>{
   const buy=id('shopBuy'),before=calls;
   buy.click();buy.click();shopTabAt(3);
   const blocked=id('shopBuy').disabled&&calls===before+1;
   ${response};
   return blocked;
  })()`),true,'only one order in flight across tabs');
  await waitFor(evaluate,'id("receipt").textContent.length>0');
 };
 for(const response of [
   'reply({status:"cancelled"})','reply({status:"pending"})','reply({verified:false})',
   'reply({orderId:"  "})','reply({productId:"wrong-product"})','reply({expiresAt:Date.now()-1})','fail()'
 ]){
  await attempt(response);
  assert.deepEqual(await evaluate('[state().rpg.forgeStones,state().store.paidOrders.length]'),[initial,0]);
 }
 await attempt('reply({})');
 assert.deepEqual(await evaluate('[requested,state().rpg.forgeStones,state().store.paidOrders]'),['blu.stones.10',initial+10,['order-1']]);
 await resume('?provider=mock&resume');
 await attempt('reply({})');
 assert.deepEqual(await evaluate('[state().rpg.forgeStones,state().store.paidOrders]'),[initial+10,['order-1']]);
 await attempt('reply({orderId:"month"})',2);
 assert.equal(await evaluate('state().rpg.passUntil'),0);
 await attempt('reply({orderId:"month",expiresAt:Date.now()+30*86400000})',2);
 assert.equal(await evaluate('state().rpg.passUntil>Date.now()'),true);
 await attempt('reply({orderId:"pass"})',3);
 assert.equal(await evaluate('state().store.growthPass'),true);
 await evaluate(`BoxerSDK.iap.getProduct=async()=>({productId:'invalid',localizedPrice:'wrong'});shopTabAt(0)`);
 await waitFor(evaluate,'id("shopBuy").textContent==="가격 확인 불가"');
 assert.equal(await evaluate("id('shopBuy').disabled"),true);
 await resume('?qa&provider=mock');
 await evaluate(`id('shopBuy').click();id('confirmShopOrder').click()`);
 assert.deepEqual(await evaluate('[lookups,calls,state().store.paidOrders]'),[0,0,['order-1','month','pass']]);
 assert.deepEqual(errors,[]);
 console.log('Mock SDK validated price lookup, cancellation, pending orders, verification, expiry, concurrency, replay and QA isolation');
});
