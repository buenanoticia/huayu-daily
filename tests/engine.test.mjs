import test from 'node:test';
import assert from 'node:assert/strict';
import {
  dayKey, addDays, newState, markComplete, completedCount, nextSkill,
  streak, scheduleCard, dueCards, normalizeText, compareText,
  charCount, writingFeedback, validateImport, safeDriveUrl, seededShuffle
} from '../engine.js';

const lessonIds = ['b1-l1', 'b1-l2', 'b3-l1'];
const cardIds = ['b1-l1-v0', 'b1-l1-v1', 'b1-l2-v0'];
const importState = raw => validateImport(raw, lessonIds, cardIds);

test('学習日はUTCではなく日本時間の午前0時で切り替わる', () => {
  assert.equal(dayKey(new Date('2026-12-02T14:59:59.999Z')), '2026-12-02');
  assert.equal(dayKey(new Date('2026-12-02T15:00:00.000Z')), '2026-12-03');
  assert.equal(dayKey(new Date('2026-12-31T15:00:00.000Z')), '2027-01-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(addDays('2028-02-29', 1), '2028-03-01');
  assert.equal(addDays('2027-01-01', -1), '2026-12-31');
});

test('連続日数は今日未学習でも昨日から数え、空いた日で止まる', () => {
  const events = ['2026-11-29', '2026-12-01', '2026-12-02', '2026-12-02']
    .map(date => ({ date }));
  assert.equal(streak(events, '2026-12-03'), 2);
  assert.equal(streak([...events, { date: '2026-12-03' }], '2026-12-03'), 3);
  assert.equal(streak([{ date: '2026-12-01' }], '2026-12-03'), 0);
  assert.equal(streak([], '2026-12-03'), 0);
  assert.equal(streak([{ date: '2026-12-31' }, { date: '2027-01-01' }], '2027-01-02'), 2);
});

test('同日・同じ課・同じ技能の完了は重複計上せず、別技能と翌日は記録する', () => {
  const state = newState();
  const beforeMidnight = new Date('2026-12-02T14:30:00Z');
  markComplete(state, 'b1-l1', 'reading', beforeMidnight);
  markComplete(state, 'b1-l1', 'reading', new Date('2026-12-02T14:40:00Z'));
  assert.equal(state.events.length, 1);
  assert.equal(completedCount(state, 'b1-l1'), 1);
  assert.equal(nextSkill(state, 'b1-l1'), 'listening');
  markComplete(state, 'b1-l1', 'listening', beforeMidnight);
  markComplete(state, 'b1-l2', 'reading', beforeMidnight);
  markComplete(state, 'b1-l1', 'reading', new Date('2026-12-02T15:01:00Z'));
  assert.equal(state.events.length, 4);
  assert.equal(completedCount(state, 'b1-l1'), 2);
  assert.equal(state.progress['b1-l1'].skills.reading.date, '2026-12-03');
  assert.equal(nextSkill(state, 'b1-l1'), 'writing');
  assert.throws(() => markComplete(state, 'b1-l1', 'unknown', beforeMidnight), /Unknown skill/);
});

test('語彙の再学習は翌日、習熟したカードは間隔が延び、当日には戻らない', () => {
  const today = '2026-12-03';
  const first = scheduleCard(undefined, 'good', today);
  assert.equal(first.due, '2026-12-04');
  assert.equal(first.reviews, 1);
  const again = scheduleCard({ step: 5, reviews: 8 }, 'again', today);
  assert.equal(again.due, '2026-12-04');
  assert.equal(again.step, 0);
  assert.equal(again.reviews, 9);
  const easy = scheduleCard({ step: 4, reviews: 8 }, 'easy', today);
  assert.equal(easy.due, '2027-01-02');
  assert.equal(easy.step, 5);
  const state = newState();
  state.cards = {
    'b1-l1-v0': { due: '2026-12-02' },
    'b1-l1-v1': { due: '2026-12-03' },
    'b1-l2-v0': first
  };
  const all = [...cardIds, 'unseen'].map(id => ({ id }));
  assert.deepEqual(dueCards(state, all, today).map(c => c.id), ['b1-l1-v0', 'b1-l1-v1']);
  assert.deepEqual(dueCards(state, all, '2026-12-04').map(c => c.id), cardIds);
});

test('書き取りは句読点・空白・台/臺・全角英数字の違いを許容する', () => {
  assert.equal(normalizeText(' 我在臺灣！\nＡ１。'), '我在台灣a1');
  assert.deepEqual(compareText('我在台灣', '我在臺灣。'), { exact: true, differences: 0 });
  assert.deepEqual(compareText('我在日本。', '我在臺灣。'), { exact: false, differences: 2 });
  assert.deepEqual(compareText('我喝茶', '我喝紅茶。'), { exact: false, differences: 1 });
  assert.deepEqual(compareText('', '茶'), { exact: false, differences: 1 });
});

test('作文の文字数は漢字だけを数え、文字数と指定語彙の両方を確認する', () => {
  const writing = { minChars: 10, keywords: ['臺灣', '練習'] };
  assert.equal(charCount('我今天在台灣練習華語。123 ABC!'), 10);
  const ready = writingFeedback('我今天在台灣練習華語。', writing);
  assert.equal(ready.count, 10);
  assert.equal(ready.enough, true);
  assert.equal(ready.ready, true);
  assert.ok(ready.found.every(x => x.found));
  const short = writingFeedback('臺灣練習！ ABC 1234567890', writing);
  assert.equal(short.count, 4);
  assert.equal(short.enough, false);
  assert.equal(short.ready, false);
  const missing = writingFeedback('我今天在臺灣和朋友喝茶。', writing);
  assert.equal(missing.enough, true);
  assert.equal(missing.ready, false);
  assert.equal(missing.found.find(x => x.word === '練習').found, false);
});

test('学習記録のJSONは対応する版と必須構造を持つ場合だけ読み込む', () => {
  for (const bad of [null, [], 'text', {}, { version: 2 }, { version: 1, settings: {}, progress: {}, events: {} }]) {
    assert.throws(() => importState(bad), /学習記録/);
  }
  const original = newState();
  original.currentLesson = 'b1-l2';
  original.settings.book = 1;
  original.drafts['b1-l2'] = '我有一個哥哥。';
  markComplete(original, 'b1-l2', 'writing', new Date('2026-12-03T03:00:00Z'));
  const restored = importState(JSON.parse(JSON.stringify(original)));
  assert.equal(restored.currentLesson, 'b1-l2');
  assert.equal(restored.settings.book, 1);
  assert.equal(restored.drafts['b1-l2'], '我有一個哥哥。');
  assert.equal(completedCount(restored, 'b1-l2'), 1);
  assert.deepEqual(restored.events, original.events);
});

test('取り込みでは未知の課・語彙・技能・重複履歴を除外する', () => {
  const raw = newState();
  raw.currentLesson = 'unknown';
  raw.progress = {
    'b1-l1': { skills: { reading: { date: '2026-12-03' }, admin: { date: '2026-12-03' } } },
    unknown: { skills: { reading: { date: '2026-12-03' } } }
  };
  raw.drafts = { 'b1-l1': '私の下書き', unknown: '別のアプリの値' };
  raw.cards = { 'b1-l1-v0': { due: '2026-12-04', step: 2, reviews: 2 }, unknown: { due: '2026-12-04' } };
  raw.events = [
    { date: '2026-12-03', lesson: 'b1-l1', skill: 'reading' },
    { date: '2026-12-03', lesson: 'b1-l1', skill: 'reading' },
    { date: '2026-12-03', lesson: 'unknown', skill: 'reading' },
    { date: '2026-12-03', lesson: 'b1-l1', skill: 'admin' }
  ];
  const clean = importState(raw);
  assert.equal(clean.currentLesson, 'b3-l1');
  assert.deepEqual(Object.keys(clean.progress), ['b1-l1']);
  assert.deepEqual(Object.keys(clean.progress['b1-l1'].skills), ['reading']);
  assert.deepEqual(Object.keys(clean.drafts), ['b1-l1']);
  assert.deepEqual(Object.keys(clean.cards), ['b1-l1-v0']);
  assert.equal(clean.events.length, 1);
});

test('取り込みでは不正な日付を除外し、設定・文字列・数値の範囲を制限する', () => {
  const raw = newState();
  raw.settings = { book: 99, goal: 999, rate: 5, kana: 'yes', voice: 'x'.repeat(300), driveUrl: 'javascript:alert(1)' };
  raw.events = [
    { date: '2026-02-31', lesson: 'b1-l1', skill: 'reading' },
    { date: '2026-13-01', lesson: 'b1-l1', skill: 'reading' },
    { date: 'not-a-date', lesson: 'b1-l1', skill: 'reading' }
  ];
  raw.progress = { 'b1-l1': { started: '2026-02-31', skills: { reading: { date: '2026-02-31' } } } };
  raw.drafts = { 'b1-l1': '字'.repeat(13000), 'b1-l2': { text: 'object' } };
  raw.seconds = { '2026-12-03': 999999, '2026-12-02': -5, '2026-02-31': 100, '2026-12-01': Infinity };
  raw.cards = { 'b1-l1-v0': { due: '2026-02-31' }, 'b1-l1-v1': { due: '2026-12-04', step: 999, reviews: -1 } };
  const clean = importState(raw);
  assert.equal(clean.settings.book, 3);
  assert.equal(clean.settings.goal, 15);
  assert.equal(clean.settings.rate, 0.85);
  assert.equal(clean.settings.kana, false);
  assert.equal(clean.settings.voice.length, 200);
  assert.equal(clean.settings.driveUrl, '');
  assert.equal(clean.events.length, 0);
  assert.deepEqual(clean.progress['b1-l1'].skills, {});
  assert.notEqual(clean.progress['b1-l1'].started, '2026-02-31');
  assert.equal(clean.drafts['b1-l1'].length, 12000);
  assert.equal(clean.drafts['b1-l2'], '');
  assert.deepEqual(clean.seconds, { '2026-12-03': 86400 });
  assert.equal(clean.cards['b1-l1-v0'], undefined);
  assert.equal(clean.cards['b1-l1-v1'].step, 5);
  assert.equal(clean.cards['b1-l1-v1'].reviews, 0);
});

test('JSONのプロトタイプ注入用キーを引き継がず、下書きは実行せず文字列として保持する', () => {
  const raw = JSON.parse(`{
    "version":1,
    "__proto__":{"polluted":true},
    "settings":{"__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}}},
    "progress":{"__proto__":{"skills":{}},"constructor":{"skills":{}},"b1-l1":{"skills":{"reading":{"date":"2026-12-03"},"__proto__":{"polluted":true}}}},
    "events":[],
    "drafts":{"__proto__":"bad","b1-l1":"<img src=x onerror=alert(1)>"},
    "cards":{"__proto__":{"due":"2026-12-03"}}
  }`);
  const clean = importState(raw);
  for (const object of [clean, clean.settings, clean.progress, clean.drafts, clean.cards, clean.progress['b1-l1'].skills]) {
    assert.equal(Object.hasOwn(object, '__proto__'), false);
    assert.equal(Object.hasOwn(object, 'constructor'), false);
    assert.equal(object.polluted, undefined);
  }
  assert.equal({}.polluted, undefined);
  assert.equal(clean.drafts['b1-l1'], '<img src=x onerror=alert(1)>');
  // Rendering still needs DOM textContent or escaping. Import does not execute or evaluate a draft.
});

test('任意教材リンクはHTTPSのDriveフォルダだけを受け付け、検索値を保存しない', () => {
  assert.equal(safeDriveUrl('https://drive.google.com/drive/u/0/folders/example_ID-123?usp=sharing#x'), 'https://drive.google.com/drive/u/0/folders/example_ID-123');
  assert.equal(safeDriveUrl('https://drive.google.com/drive/folders/example_123/'), 'https://drive.google.com/drive/folders/example_123/');
  for (const bad of ['http://drive.google.com/drive/folders/example', 'https://drive.google.com.evil.test/drive/folders/example', 'javascript:alert(1)', 'https://example.com/', 'https://drive.google.com/file/d/example/view']) {
    assert.equal(safeDriveUrl(bad), '');
  }
});

test('並べ替えは同じ種で再現でき、重複トークンを失わず元の配列を変えない', () => {
  const tokens = ['我', '喜歡', '看書', '，', '也', '喜歡', '音樂', '。'];
  const original = [...tokens];
  const shuffled = seededShuffle(tokens, 'b1-l6-2026-12-03');
  assert.deepEqual(shuffled, seededShuffle(tokens, 'b1-l6-2026-12-03'));
  assert.deepEqual([...shuffled].sort(), [...tokens].sort());
  assert.deepEqual(tokens, original);
  assert.notDeepEqual(shuffled, original);
});
