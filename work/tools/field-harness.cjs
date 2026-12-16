// Sandbox the actual combat loop, isolated from player storage and the game clock.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const work = path.join(__dirname, '..');
const topview = fs.readFileSync(path.join(work, 'topview.js'), 'utf8');
const rpg = fs.readFileSync(path.join(work, 'rpg.js'), 'utf8');
const quests = fs.readFileSync(path.join(work, 'quests.js'), 'utf8');
const boot = topview.indexOf("$('msg').textContent='전투 준비 중…';");

function freshGame(save = {}, randomSeed = 89) {
  const elements = new Map();
  const action = () => {};
  function element() {
    return {
      style: {}, classList: {add: action, remove: action, toggle: action},
      querySelector: element, querySelectorAll: () => [], closest: element, getContext: () => ({}),
      add: action, append: action, before: action, after: action, insertBefore: action, replaceWith: action,
      addEventListener: action, setAttribute: action, removeAttribute: action,
      replaceChildren: action, remove: action, showModal: action, close: action,
    };
  }
  const document = {
    getElementById: id => {
      if (!elements.has(id)) elements.set(id, element());
      return elements.get(id);
    },
    querySelector: element,
    querySelectorAll: () => [],
    createElement: element,
    addEventListener: action,
  };
  const saves = new Map([['boxer-chapters-v2', JSON.stringify({
    stage: 1, wave: 1, gold: 0, level: 1, ...save,
  })]]);
  const context = vm.createContext({
    console, document, Option: class {}, assets: {}, window: {}, location: {search: ''},
    localStorage: {getItem: key => saves.get(key) ?? null, setItem: (key, value) => saves.set(key, value)},
    history: {pushState: action}, requestAnimationFrame: action, addEventListener: action,
    clearTimeout: action, setTimeout: action, performance: {now: () => 1},
  });
  vm.runInContext(`let seed = ${randomSeed}; Math.random = () => ((seed = 48271 * seed % 2147483647) - 1) / 2147483646;`, context);
  vm.runInContext(topview.slice(0, boot) + rpg + '\n' + quests, context);
  return code => vm.runInContext(code, context);
}

module.exports={freshGame,work};
