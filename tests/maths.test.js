'use strict';
// Run with: node --test tests/maths.test.js   (built-in Node modules only)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// Test the exact logic shipped inside index.html, not a copy of it.
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
for (const id of ['maths-logic', 'texts']) {
  (0, eval)(html.match(new RegExp(`<script id="${id}">([\\s\\S]*?)</script>`))[1]);
}
const M = globalThis.Maths;
const languages = Object.entries(globalThis.Texts);

// Expected products come from counting, not from the * operator the app uses.
function countUp(n, t) {
  let total = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < t; j++) total++;
  return total;
}
const all = M.factsFor(M.NUMBERS);
const key = (f) => `${f.n}x${f.t}`;

test('all 169 facts from 0 × 0 to 12 × 12 are present and correct', () => {
  assert.equal(new Set(all.map(key)).size, 169);
  for (const f of all) assert.equal(M.product(f), countUp(f.n, f.t), key(f));
  assert.equal(M.product({ n: 12, t: 12 }), 144);
  assert.equal(M.product({ n: 0, t: 0 }), 0);
});

test('hints: running totals match repeated addition, in both languages', () => {
  for (const f of all) {
    const { totals, tip } = M.hintFor(f);
    assert.equal(totals.length, f.n);
    let run = 0;
    for (const total of totals) assert.equal(total, (run += f.t));
    assert.equal(run, M.product(f));
    for (const [, T] of languages) {
      const numbers = T.hintSum(f.n, f.t, '?').match(/\d+/g) || [];
      assert.deepEqual(numbers.map(Number), Array(f.n).fill(f.t));
      assert.ok(T.tip[tip](f.n, f.t).length > 0);
    }
  }
});

test('answers: accepts whole numbers, including spaces, zero and leading zeros', () => {
  for (const [text, value] of [['42', 42], [' 42 ', 42], ['0', 0], ['007', 7], ['４２', 42], ['9999', 9999]]) {
    assert.deepEqual(M.parseAnswer(text), { ok: true, value });
  }
});

test('answers: rejects blank, signs, decimals, letters and very long input', () => {
  for (const text of ['', '   ', '-4', '+4', '4.0', '4,2', '1e2', '0x10', 'six', '4 2', '12345', 'Infinity']) {
    const r = M.parseAnswer(text);
    assert.equal(r.ok, false, JSON.stringify(text));
    for (const [, T] of languages) assert.ok(T[r.reason]);
  }
});

test('retry messages are true and never state the answer, in both languages', () => {
  for (const f of all) {
    const answer = M.product(f);
    for (let v = 0; v <= 200; v++) {
      if (v === answer) continue;
      const miss = M.explainMiss(f, v);
      if (miss.kind === 'groups') assert.equal(v, countUp(miss.count, f.t));
      if (miss.kind === 'sum') assert.equal(v, f.n + f.t);
      const allowed = [f.n, f.t, v, miss.count];
      for (const [, T] of languages) {
        const msg = T.miss[miss.kind](miss);
        for (const num of msg.match(/\d+/g) || []) assert.ok(allowed.includes(+num), `${key(f)} ${v}: ${msg}`);
      }
    }
  }
});

test('wording: English and Hebrew have the same entries, and Hebrew is fully translated', () => {
  const shape = (v) => (v && typeof v === 'object' && !Array.isArray(v)
    ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape(v[k])]))
    : Array.isArray(v) ? v.length : typeof v);
  const { en, he } = globalThis.Texts;
  assert.deepEqual(shape(he), shape(en));
  const strings = (v) => (typeof v === 'string' ? [v] : typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
  for (const text of strings(he).filter((x) => x !== 'rtl' && x !== '')) {
    assert.match(text, /[\u05d0-\u05ea]/, text);
    assert.doesNotMatch(text.replace(/\b([ADWP]|Esc)\b/g, ''), /[A-Za-z]/, text);
  }
});

test('wording: Hebrew keeps sums in left-to-right order', () => {
  const { he } = globalThis.Texts;
  assert.equal(he.equation(3, 4), '\u20663 × 4 = 12\u2069');
  assert.match(he.right(3, 4), /\u20663 × 4 = 12\u2069/);
  assert.match(he.hintSum(3, 4, '?'), /^\u20664 \+ 4 \+ 4 = \?\u2069$/);
});

test('deck: each fact once per round, no back-to-back repeats, only chosen tables', () => {
  for (const tables of [[0], [7], [12], [2, 5, 10], M.NUMBERS]) {
    const deck = M.createDeck(tables);
    const size = tables.length * 13;
    let last = null;
    for (let round = 0; round < 20; round++) {
      const seen = new Set();
      for (let i = 0; i < size; i++) {
        const f = deck.next();
        assert.ok(tables.includes(f.t));
        assert.ok(!M.sameFact(f, last));
        seen.add(key(f));
        last = f;
      }
      assert.equal(seen.size, size);
    }
  }
  assert.equal(M.createDeck([]).next(), null);
});

test('deck: a tricky fact returns after exactly three others, even at the end of a round', () => {
  for (let drawn = 1; drawn <= 13; drawn++) {
    const deck = M.createDeck([7]);
    let f;
    for (let i = 0; i < drawn; i++) f = deck.next();
    deck.revisit(f);
    for (let i = 0; i < 3; i++) assert.ok(!M.sameFact(deck.next(), f));
    assert.ok(M.sameFact(deck.next(), f));
  }
});

test('progress: helped facts can be revisited and clear once solved unaided', () => {
  const f = { n: 6, t: 7 };
  let p = M.recordResult(M.emptyProgress(), f, 'helped');
  assert.deepEqual(p, { solved: 1, unaided: 0, revisit: [f] });
  p = M.recordResult(p, f, 'shown');
  assert.deepEqual(p, { solved: 1, unaided: 0, revisit: [f] });
  p = M.recordResult(p, f, 'unaided');
  assert.deepEqual(p, { solved: 2, unaided: 1, revisit: [] });
});

test('file is self-contained: no external scripts, styles, images or network calls', () => {
  const urls = (html.match(/https?:\/\/[^\s"')]+/g) || []).filter((u) => u !== 'http://www.w3.org/2000/svg');
  assert.deepEqual(urls, []);
  assert.doesNotMatch(html, /<script[^>]+src=|rel="stylesheet"|@import|url\(/);
  assert.doesNotMatch(html, /\b(fetch|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|indexedDB)\b|document\.cookie/);
  assert.match(html, /default-src 'none'/);
});

/* ---------- Self-test ---------- */

test('self-test: asks the chosen number of different questions, only from chosen tables', () => {
  for (const tables of [[0], [7], [3, 8], M.NUMBERS]) for (const count of [5, 10]) {
    for (let i = 0; i < 50; i++) {
      const facts = M.buildTest(tables, count);
      assert.equal(new Set(facts.map(key)).size, count);
      assert.ok(facts.every((f) => tables.includes(f.t)));
    }
  }
});

test('self-test: every possible right/wrong/blank pattern is scored correctly', () => {
  const facts = [[6, 7], [0, 5], [12, 12], [1, 1], [4, 0]].map(([n, t]) => ({ n, t }));
  for (let pattern = 0; pattern < 3 ** 5; pattern++) {
    const kinds = facts.map((_, i) => Math.floor(pattern / 3 ** i) % 3); // 0 right, 1 wrong, 2 blank
    const answers = facts.map((f, i) => [String(countUp(f.n, f.t)), String(countUp(f.n, f.t) + 1), ''][kinds[i]]);
    const result = M.scoreTest(facts, answers);
    const right = kinds.filter((k) => k === 0).length;
    assert.equal(result.right, right);
    assert.equal(result.total, 5);
    assert.equal(result.verdict, right === 5 ? 'all' : right >= 3 ? 'most' : 'some');
    result.items.forEach((item, i) => {
      assert.equal(item.right, kinds[i] === 0);
      assert.equal(item.given === null, kinds[i] === 2);
    });
  }
  assert.equal(M.scoreTest([{ n: 0, t: 5 }], ['']).right, 0); // blank is not the same as 0
});

/* ---------- Mello's World Adventure ---------- */

test('game: every journey has its number of rivers, growing sums and one right bundle each', () => {
  assert.deepEqual(Object.entries(M.JOURNEYS).map(([k, j]) => [k, j.stops, j.most]), [['short', 6, 20], ['long', 9, 50], ['grand', 12, 144]]);
  for (const [kind, { stops: count, most }] of Object.entries(M.JOURNEYS)) {
    const seen = new Set();
    for (let i = 0; i < 2000; i++) {
      const stops = M.planTrip(kind);
      assert.equal(stops.length, count);
      let last = 0;
      for (const { fact, options } of stops) {
        const total = countUp(fact.n, fact.t);
        assert.ok(total > last && total <= most && fact.n >= 2 && fact.t >= 2 && fact.n <= 12 && fact.t <= 12);
        last = total;
        seen.add(key(fact));
        assert.equal(new Set(options).size, 3);
        assert.equal(options.filter((x) => x === total).length, 1);
        assert.ok(options.every((x) => x > 0));
      }
      if (kind === 'long') assert.ok(last >= 45, `ends on a big sum, not ${last}`);
      if (kind === 'grand') assert.ok(last >= 110, `ends on a big sum, not ${last}`);
    }
    if (kind === 'grand') for (const f of ['6x7', '7x8', '8x7', '9x6', '12x12']) assert.ok(seen.has(f), f);
  }
  assert.equal(M.planTrip().length, 6); // the short journey is the one you start with
});

test('game: bundle explanations are true, in both languages', () => {
  for (const kind of Object.keys(M.JOURNEYS)) for (let i = 0; i < 300; i++) {
    for (const { fact, options } of M.planTrip(kind)) for (const value of options) {
      const { n, t } = fact;
      if (value === n * t) continue;
      const miss = M.explainBundle(fact, value);
      if (miss.kind === 'groups') assert.equal(countUp(miss.count, t), value);
      if (miss.kind === 'size') assert.equal(countUp(n, miss.size), value);
      if (n * t > 20) assert.notEqual(miss.kind, 'again'); // every near miss on a big sum can be explained
      for (const [, T] of languages) {
        const text = T.miss[miss.kind](miss);
        assert.ok(!(text.match(/\d+/g) || []).includes(String(n * t)) || [n, t, miss.count, miss.size].includes(n * t), text);
      }
    }
  }
});

test('game: hints build up to the total without giving it away, in both languages', () => {
  for (const n of M.NUMBERS.filter((x) => x >= 2)) for (const t of M.NUMBERS.filter((x) => x >= 2)) {
    const hint = M.bridgeHint({ n, t });
    if (hint.kind === 'split') {
      assert.equal(hint.base + hint.rest, n);
      assert.ok(hint.base === 5 || hint.base === 10);
    }
    assert.equal(hint.kind, { 7: 'split', 8: 'split', 9: 'tenLess', 10: t === 10 ? 'oneMore' : 'swap', 12: 'split' }[n] || 'oneMore');
    for (const [, T] of languages) {
      const text = T.bridgeTip[hint.kind](hint);
      const numbers = text.match(/\d+/g).map(Number);
      if (![n, t, 10, 10 * t].includes(n * t)) assert.ok(!numbers.includes(n * t), text);
      // the parts really do make the whole
      if (hint.kind === 'split') assert.ok(numbers.includes(hint.base * t) && numbers.includes(hint.rest * t) && hint.base * t + hint.rest * t === countUp(n, t), text);
      if (hint.kind === 'tenLess') assert.ok(numbers.includes(10 * t) && 10 * t - t === countUp(n, t), text);
      if (hint.kind === 'oneMore') assert.ok(numbers.includes((n - 1) * t), text);
    }
  }
});

test('game, one player: a wrong bundle changes nothing, the right one lays the whole bridge', () => {
  const fact = { n: 3, t: 4 };
  const river = M.newRiver(fact);
  assert.equal(M.chooseBundle(river, fact, 11, false), river);
  assert.deepEqual(M.chooseBundle(river, fact, 12, false), { phase: 'cross', laid: [1, 2, 3] });
});

test('game, two players: the bridge needs both, and groups can go down in any order', () => {
  const fact = { n: 3, t: 4 };
  let river = M.newRiver(fact);
  assert.equal(M.layGroup(river, 0), river); // player 2 cannot build before player 1 finds the bundle
  river = M.chooseBundle(river, fact, 12, true);
  assert.deepEqual(river, { phase: 'build', laid: [0, 0, 0] }); // player 1 alone does not finish it
  river = M.layGroup(river, 2);
  assert.equal(M.layGroup(river, 2), river); // same place twice
  assert.equal(M.layGroup(river, -1), river);
  assert.equal(M.layGroup(river, 3), river);
  river = M.layGroup(river, 0);
  assert.deepEqual(river, { phase: 'build', laid: [2, 0, 1] });
  assert.deepEqual(M.layGroup(river, 1), { phase: 'cross', laid: [2, 3, 1] });
});
