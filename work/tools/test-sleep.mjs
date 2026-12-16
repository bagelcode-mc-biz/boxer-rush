import assert from 'node:assert/strict';
import {withBrowser, waitFor, startNewGame} from './browser-test.mjs';

await withBrowser(async ({page, evaluate, errors}) => {
  await page('Emulation.setDeviceMetricsOverride', {width:390,height:844,deviceScaleFactor:1,mobile:false});
  await startNewGame(page, evaluate, new URL('../../outputs/boxer-rush-dev.html?qa', import.meta.url).href);
  await waitFor(evaluate, '!!window.boxerQA && !document.getElementById("bootSplash")');
  const asleep = () => evaluate('document.getElementById("sleepScreen").open');
  const mouse = (type,x,y,pressed) => page('Input.dispatchMouseEvent', {
    type,x,y,button:type==='mouseMoved'?'none':'left',buttons:pressed?1:0,clickCount:1,
  });
  const touch = (type,x,y) => page('Input.dispatchTouchEvent', {
    type,touchPoints:type==='touchEnd'||type==='touchCancel'?[]:[{x,y,id:1}],
  });
  await evaluate('document.getElementById("sleepButton").click()');
  assert.equal(await asleep(),true,'the shortcut opens a modal sleep screen');
  const thumb = await evaluate(`(() => {
    const thumb=document.getElementById('wakeGame').getBoundingClientRect();
    const track=document.getElementById('sleepSlider').getBoundingClientRect();
    return {x:thumb.x+thumb.width/2,y:thumb.y+thumb.height/2,end:track.right-thumb.width/2-6};
  })()`);
  const {x,y,end} = thumb;
  await mouse('mousePressed',x,y,true);
  await mouse('mouseReleased',x,y,false);
  assert.equal(await asleep(),true,'clicking the handle leaves the screen locked');
  await touch('touchStart',x,y);
  await touch('touchEnd');
  assert.equal(await asleep(),true,'tapping the handle leaves the screen locked');
  await touch('touchStart',x,y);
  await touch('touchMove',x+60,y);
  assert.match(await evaluate('document.getElementById("sleepSlider").style.getPropertyValue("--wake-distance")'), /[1-9]\d*px/);
  await touch('touchEnd');
  assert.equal(await asleep(),true,'a partial swipe leaves the screen locked');
  await touch('touchStart',x,y);
  await touch('touchMove',end,y);
  await touch('touchCancel');
  assert.equal(await asleep(),true,'a cancelled swipe leaves the screen locked');
  await page('Input.dispatchKeyEvent', {type:'rawKeyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
  await page('Input.dispatchKeyEvent', {type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
  assert.equal(await asleep(),true,'Escape does not bypass the handle');
  const startKills=await evaluate('boxerQA.totals().kills');
  await waitFor(evaluate, `boxerQA.totals().kills>${startKills} && Number(document.getElementById('sleepKills').textContent.replaceAll(',',''))>0`);
  assert.match(await evaluate('document.getElementById("sleepClock").textContent'), /^\d\d:\d\d$/);
  assert.match(await evaluate('document.getElementById("sleepElapsed").textContent'), /^\d\d:\d\d:\d\d$/);
  await touch('touchStart',x,y);
  await touch('touchMove',x+80,y);
  await touch('touchMove',end,y);
  await touch('touchEnd');
  assert.equal(await asleep(),false,'a completed swipe unlocks');
  await waitFor(evaluate, 'document.getElementById("resultWindow").open && document.getElementById("resultTitle").textContent.includes("절전모드 복귀")');
  assert.equal(await evaluate('document.getElementById("resultClose").innerText'),'확인');
  await evaluate(`document.getElementById('resultClose').click();document.querySelector('[data-action=menu]').click()`);
  await evaluate(`[...document.getElementById('panelActions').querySelectorAll('button')].find(b=>b.textContent==='절전모드 켜기').click()`);
  assert.equal(await asleep(),true,'the main menu still enters sleep');
  assert.equal(await evaluate('document.activeElement?.id'),'wakeGame');
  await page('Input.dispatchKeyEvent', {type:'rawKeyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  await page('Input.dispatchKeyEvent', {type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  assert.equal(await asleep(),false,'a focused keyboard control remains usable');
  assert.deepEqual(errors,[]);
});
console.log('Sleep entry, progress, unlock gestures and keyboard activation passed');
