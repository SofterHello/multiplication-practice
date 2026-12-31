'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const html = read('index.html');
const music = html.slice(html.indexOf('  const MELODY'), html.indexOf('  /* ---------- Practice'));
const texts = html.match(/<script id="texts">([\s\S]*?)<\/script>/)[1];
const flush = () => new Promise(resolve => setImmediate(resolve));

test('offline artifact is identical and all inline scripts parse', () => {
  assert.equal(read('static-host/index.html') === html, true);
  for (const [,script] of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) new vm.Script(script);
});

// Deterministic Web Audio and lifecycle simulation. No hardware or speakers involved.
function setup(mode = 'ok') {
  const target = () => ({ addEventListener(name, fn) { this[name] = fn; } });
  const nodes = {};
  const $ = key => nodes[key] ||= target();
  $('volume').value = '50';
  const document = { ...target(), hidden: false, querySelectorAll: () => [$('music'), $('pause-music')] };
  let now = 0, count = 0, audio, notes = 0;
  const timers = new Set();
  const param = () => ({
    setTargetAtTime(v) { this.value = v; }, cancelScheduledValues() {},
    setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}
  });
  class Audio {
    constructor() {
      if (mode === 'throw') throw Error();
      count++;
      audio = this;
      this.state = 'suspended';
      this.currentTime = 0;
    }
    createGain() { return { gain: param(), connect() {}, disconnect() {} }; }
    createOscillator() {
      if (mode === 'schedule') throw Error();
      return { frequency: {}, connect() {}, start() { notes++; }, stop() {} };
    }
    resume() {
      if (mode === 'deny') return Promise.reject(Error());
      if (mode === 'hang') return new Promise((resolve, reject) => { this.reject = reject; });
      this.state = 'running';
      return Promise.resolve();
    }
    suspend() {
      if (mode === 'muteError') return Promise.reject(Error());
      this.state = 'suspended';
    }
    close() { this.state = 'closed'; }
  }
  const window = { ...target(), webkitAudioContext: mode === 'missing' ? undefined : Audio };
  const env = vm.createContext({ window, document, $, performance: { now: () => now },
    setInterval(fn) { timers.add(fn); return fn; }, clearInterval(fn) { timers.delete(fn); } });
  vm.runInContext(texts + '\nlet T = globalThis.Texts.en;\n' + music + '\ndrawMusic()', env);
  return { $, document, window, timers, mode(m) { mode = m; },
    get audio() { return audio; }, get count() { return count; }, get notes() { return notes; },
    label() { return $('music').textContent; },
    async tick(ms = 200) {
      await flush();
      now += ms;
      if (audio?.state === 'running' && mode !== 'stall') audio.currentTime += ms / 1000;
      for (const fn of timers) fn();
    }
  };
}

test('only a tap starts audio, both controls stay in sync, zero volume is explained', async () => {
  const s = setup();
  s.window.pageshow();
  assert.equal(s.count, 0);
  s.$('music').click();
  assert.match(s.label(), /Cancel/);
  await s.tick();
  assert.ok(s.notes > 0);
  assert.match(s.label(), /Mute/);
  assert.equal(s.$('pause-music').textContent, s.label());
  s.$('volume').value = '0';
  s.$('volume').input();
  assert.match(s.$('music-status').textContent, /zero/);
  s.$('pause-music').click();
  s.window.pagehide();
  s.window.pageshow();
  assert.equal(s.audio.state, 'suspended');
  assert.equal(s.timers.size, 0);
});

test('background and page cache events resume once, only when requested', async () => {
  const s = setup();
  s.$('music').click();
  await s.tick();
  s.document.hidden = true;
  s.document.visibilitychange();
  s.window.pagehide();
  assert.equal(s.audio.state, 'suspended');
  s.window.pageshow();
  assert.equal(s.audio.state, 'suspended');
  s.document.hidden = false;
  s.document.visibilitychange();
  await s.tick();
  assert.match(s.label(), /Mute/);
  assert.equal(s.count, 1);
  assert.equal(s.timers.size, 1);
  s.window.pagehide();
  s.mode('deny');
  s.window.pageshow();
  await s.tick();
  assert.match(s.label(), /Retry/);
});

for (const mode of ['missing', 'throw', 'deny', 'hang', 'stall', 'schedule']) {
  test('startup failure: ' + mode, async () => {
    const s = setup(mode);
    s.$('music').click();
    await s.tick(4200);
    assert.match(s.label(), /Retry/);
    assert.ok(s.$('music-status').textContent);
    assert.equal(s.timers.size, 0);
    if (mode === 'missing') return;
    s.mode('ok');
    s.$('pause-music').click();
    await s.tick();
    assert.match(s.label(), /Mute/);
  });
}

test('interruption recovers or expires, closed output is retired', async () => {
  const s = setup();
  s.$('music').click();
  await s.tick();
  s.audio.state = 'interrupted';
  s.audio.onstatechange();
  assert.match(s.label(), /Cancel/);
  s.audio.state = 'running';
  await s.tick();
  assert.match(s.label(), /Mute/);
  s.audio.state = 'suspended';
  await s.tick(4100);
  assert.match(s.label(), /Retry/);
  s.$('music').click();
  await s.tick();
  s.audio.state = 'closed';
  s.audio.onstatechange();
  assert.match(s.label(), /Retry/);
});

test('late rejection cannot cancel a newer start, failed suspension closes output', async () => {
  const s = setup('hang');
  s.$('music').click();
  s.$('music').click();
  s.mode('ok');
  s.$('music').click();
  s.audio.reject(Error());
  await s.tick();
  assert.match(s.label(), /Mute/);
  s.mode('muteError');
  s.$('music').click();
  await s.tick();
  assert.equal(s.audio.state, 'closed');
  assert.equal(s.timers.size, 0);
});
