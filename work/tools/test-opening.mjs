import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {withBrowser,waitFor} from './browser-test.mjs';

const url=new URL('../../outputs/boxer-rush.html',import.meta.url).href;
const key='boxer-chapters-v2';
const ready='document.querySelector("#stage") && !document.querySelector("#opening,#bootSplash")';
await withBrowser(async({page,evaluate,errors})=>{
 const size=(width,height)=>page('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
 await size(390,844);
 await page('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 const snap=async name=>{
  if(!process.env.BLU_CAPTURE_DIR)return;
  const {data}=await page('Page.captureScreenshot',{format:'png'});
  await writeFile(join(process.env.BLU_CAPTURE_DIR,name+'.png'),Buffer.from(data,'base64'));
 };
 async function touch(selector){
  const point=await evaluate(`(()=>{
   const el=document.querySelector('${selector}');
   const rect=el.getBoundingClientRect(), x=rect.left+rect.width/2, y=rect.top+rect.height/2;
   return el.contains(document.elementFromPoint(x,y))?{x,y}:null;
  })()`);
  assert.ok(point,selector+' must be touchable');
  await page('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
  await page('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 async function swipe(from,to){
  await page('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:from,y:270}]});
  await page('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:to,y:270}]});
  await page('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 async function checkScene(index){
  await waitFor(evaluate,`document.readyState==='complete' && document.querySelector('#opening:not([hidden])')?.dataset.step==='${index}'
   && typeof document.querySelector('#nextPage')?.onclick==='function' && document.querySelector('#opening .page:not([hidden]) img')?.naturalWidth>0`);
  await delay(310);
  const final=index===4;
  const scene=await evaluate(`(()=>{
   const active=document.querySelector('#opening .page:not([hidden])');
   const visible=id=>!!document.getElementById(id).offsetHeight;
   const rect=active.querySelector('p').getBoundingClientRect();
   const action=document.querySelector('#startRound[hidden]')?'#nextPage span':'#startRound';
   return {title:!!active.querySelector('h1'),start:visible('startRound'),next:visible('nextPage'),skip:visible('skipPages'),
    fits:rect.right<=innerWidth && rect.left>=0 && rect.bottom<document.querySelector(action).getBoundingClientRect().top,
    idle:document.querySelector('main').inert && localStorage.length===0 && !document.querySelector('.tutorialTarget')};
  })()`);
  assert.deepEqual(scene,{title:final,start:final,next:!final,skip:!final,fits:true,idle:true});
 }
 await page('Page.navigate',{url});
 for(const [w,h] of [[320,568],[390,844],[430,932]]){
  await size(w,h);
  for(let i=1;i<=4;i++){
   if(i>1)await touch('#nextPage');
   await checkScene(i);
   await snap('intro-'+w+'-'+i);
  }
  await touch('#lastPage');
  await checkScene(3);
  await page('Page.reload');
 }
 await size(390,844);
 // The uninitialized markup already says step 1. Wait for the actual story and its touch handlers.
 await checkScene(1);
 await swipe(310,60);await checkScene(2);
 await swipe(60,310);await checkScene(1);
 await touch('#skipPages');
 await checkScene(4);
 await touch('#lastPage');await checkScene(3);
 await touch('#nextPage');await touch('#startRound');
 await checkScene(4); // the double-tap is ignored
 await touch('#startRound');
 await waitFor(evaluate,ready);
 assert.equal(await evaluate('document.querySelector("#stage").textContent'),'1-1');
 assert.equal(await evaluate('typeof window.boxerQA'),'undefined');
 await snap('street-first');
 await waitFor(evaluate,'!!document.querySelector("#guideTarget.tutorialTarget")');
 assert.ok(await evaluate('Number(document.querySelector("#gold").textContent)>=11'));
 await snap('street-training');
 await touch('#guideTarget');
 await waitFor(evaluate,'!!document.querySelector("#trainingWindow[open] .tutorialTarget")');
 await touch('#trainingWindow .tutorialTarget');
 await waitFor(evaluate,`JSON.parse(localStorage.getItem('${key}')).level===2`);
 await page('Page.reload');
 await waitFor(evaluate,ready);
 assert.equal(await evaluate(`JSON.parse(localStorage.getItem('${key}')).level`),2);
 await waitFor(evaluate,'!!document.querySelector(".tutorialTarget")');

 // Restore a valid progress record even when the primary slot is missing or corrupt.
 for(const slot of [key+'-backup','boxer-neon-v1']){
  await page('Page.enable');
  const {identifier}=await page('Page.addScriptToEvaluateOnNewDocument',{source:`
   localStorage.clear();
   localStorage.setItem('${key}','{');
   localStorage.setItem('${slot}',JSON.stringify({level:9,stage:2,wave:1,gold:123}));
  `});
  await page('Page.reload');
  await waitFor(evaluate,`(${ready}) && document.querySelector('#stage').textContent==='1-2'`);
  await page('Page.removeScriptToEvaluateOnNewDocument',{identifier});
  assert.equal(await evaluate(`JSON.parse(localStorage.getItem('${key}')).level`),9);
  assert.equal(await evaluate('!!document.querySelector(".tutorialTarget")'),false);
 }
 assert.deepEqual(errors,[]);
},45000);
console.log('Opening, swipe, skip, double tap, first training, resume and backup/legacy saves passed');
