import {spawn} from 'node:child_process';
import {mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

export async function withBrowser(check, timeoutMs = 30000) {
  const profile = await mkdtemp(join(tmpdir(), 'boxer-browser-'));
  const binary = process.env.BOXER_BROWSER || (process.platform === 'darwin'
    ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'chromium');
  const browser = spawn(binary, [
    '--headless', '--disable-gpu', '--disable-background-networking', '--no-first-run',
    '--remote-debugging-pipe', '--user-data-dir=' + profile, 'about:blank',
    ...(process.env.BOXER_BROWSER_SINGLE_PROCESS === '1' ? ['--no-sandbox', '--single-process', '--in-process-gpu'] : [])
  ], {stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe']});
  let stderr = '';
  browser.stderr.setEncoding('utf8').on('data', data => {stderr = (stderr + data).slice(-4000)});
  const pending = new Map(), errors = [];
  let nextId = 0, incoming = '', closed;
  const fail = error => {
    closed = error;
    for (const {reject} of pending.values()) reject(error);
    pending.clear();
  };
  browser.on('error', fail);
  browser.stdio[3].on('error', fail);
  const exited = new Promise(resolve => browser.once('close', (code, signal) => {
    fail(new Error('Browser exited (' + (signal || code) + ')\n' + stderr));
    resolve();
  }));
  browser.stdio[4].setEncoding('utf8').on('data', data => {
    incoming += data;
    const messages = incoming.split('\0');
    incoming = messages.pop();
    for (const message of messages) {
      const response = JSON.parse(message);
      if (response.method === 'Runtime.exceptionThrown') errors.push(response.params.exceptionDetails);
      const request = pending.get(response.id);
      if (!request) continue;
      pending.delete(response.id);
      if (response.error) request.reject(new Error(response.error.message));
      else request.resolve(response.result);
    }
  });
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    if (closed) return reject(closed);
    const id = ++nextId;
    pending.set(id, {resolve, reject});
    browser.stdio[3].write(JSON.stringify({id, method, params, sessionId}) + '\0');
  });
  const timeout = setTimeout(() => fail(new Error('Browser test timed out\n' + stderr)), timeoutMs);
  try {
    const {targetId} = await send('Target.createTarget', {url: 'about:blank'});
    const {sessionId} = await send('Target.attachToTarget', {targetId, flatten: true});
    const page = (method, params) => send(method, params, sessionId);
    await page('Runtime.enable');
    const evaluate = async expression => {
      const res = await page('Runtime.evaluate', {expression, returnByValue: true, awaitPromise: true});
      if (res.exceptionDetails) throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
      return res.result.value;
    };
    await check({page, evaluate, errors});
  } finally {
    clearTimeout(timeout);
    browser.kill();
    await exited;
    await rm(profile, {recursive: true, force: true});
  }
}

export async function waitFor(evaluate, expression) {
  for (let i = 0; i < 80; i++) {
    const value = await evaluate(expression);
    if (value) return value;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error('Page did not reach: ' + expression);
}

// Only for empty profiles. Reloads and seeded saves must enter the field unaided.
export async function startNewGame(page, evaluate, url) {
  await page('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 1});
  await page('Page.navigate', {url});
  for (const id of ['skipPages', 'startRound']) {
    const point = await waitFor(evaluate, `(() => {
      const button = document.querySelector('#opening #${id}');
      if (document.readyState === 'loading' || !button?.offsetHeight || button.disabled) return null;
      const rect = button.getBoundingClientRect();
      const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
      return button.contains(document.elementFromPoint(x, y)) ? {x, y} : null;
    })()`);
    await page('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [point]});
    await page('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
  }
}
