import test from 'node:test';
import assert from 'node:assert/strict';
import { Recorder, availableVoices, chooseVoice, speak, stopSpeech } from '../media.js';

function replaceGlobal(t, name, value) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, name);
  Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  t.after(() => descriptor ? Object.defineProperty(globalThis, name, descriptor) : delete globalThis[name]);
}
function deferred() {
  let resolve, reject;
  const promise = new Promise((ok, fail) => { resolve = ok; reject = fail; });
  return { promise, resolve, reject };
}
function makeStream() {
  const tracks = [{ stopped: false, stop() { this.stopped = true; } }];
  return { tracks, getTracks: () => tracks };
}
function fakeRecorder(t, getUserMedia = async () => makeStream()) {
  const instances = [];
  class NativeRecorder {
    static isTypeSupported() { return true; }
    constructor(stream, options) {
      this.stream = stream;
      this.state = 'inactive';
      this.mimeType = options?.mimeType || 'audio/webm';
      instances.push(this);
    }
    start() { this.state = 'recording'; }
    stop() { this.state = 'inactive'; }
    data(text = 'recording') { this.ondataavailable?.({ data: new Blob([text], { type: this.mimeType }) }); }
    finish() { this.state = 'inactive'; this.onstop?.(); }
    fail() { this.onerror?.({ error: new Error('device lost') }); }
  }
  replaceGlobal(t, 'isSecureContext', true);
  replaceGlobal(t, 'navigator', { mediaDevices: { getUserMedia } });
  replaceGlobal(t, 'MediaRecorder', NativeRecorder);
  return instances;
}

test('Taiwan voice selection supports script subtags and excludes Cantonese fallbacks', t => {
  const voices = [
    { name: 'Hong Kong', lang: 'zh-HK' },
    { name: 'Cantonese', lang: 'yue-HK' },
    { name: 'Mainland Mandarin', lang: 'zh-CN' },
    { name: 'Taiwan Mandarin', lang: 'zh-Hant-TW' },
    { name: 'English', lang: 'en-US' }
  ];
  replaceGlobal(t, 'speechSynthesis', { getVoices: () => voices });
  assert.equal(chooseVoice().name, 'Taiwan Mandarin');
  assert.equal(chooseVoice('Mainland Mandarin').name, 'Mainland Mandarin');
  assert.deepEqual(availableVoices().map(v => v.name), ['Mainland Mandarin', 'Taiwan Mandarin']);
  voices.splice(0, voices.length, { name: 'Hong Kong', lang: 'zh-HK' });
  assert.equal(chooseVoice(), undefined);
  voices.push({ name: 'Explicit Mandarin', lang: 'cmn-Hant-TW' });
  assert.equal(chooseVoice().name, 'Explicit Mandarin');
});

test('speech handles voices appearing later and ignores stale start/end/error events', t => {
  let voices = [];
  const utterances = [], statuses = [];
  replaceGlobal(t, 'speechSynthesis', { getVoices: () => voices, cancel() {}, speak(u) { utterances.push(u); } });
  replaceGlobal(t, 'SpeechSynthesisUtterance', class { constructor(text) { this.text = text; } });
  t.after(stopSpeech);
  assert.equal(speak('你好', { onStatus: x => statuses.push(x) }), false);
  voices = [{ name: 'Taiwan Mandarin', lang: 'zh-TW' }];
  assert.equal(speak('你好', { repeat: 3, onStatus: x => statuses.push(x) }), true);
  const old = utterances[0];
  stopSpeech();
  const count = statuses.length;
  old.onstart(); old.onend(); old.onerror({ error: 'network' });
  assert.equal(statuses.length, count);
  assert.equal(utterances.length, 1);
});

test('normal stop closes tracks immediately, waits for final data, and saves once', async t => {
  const native = fakeRecorder(t);
  const recorder = new Recorder();
  t.after(() => recorder.cancel());
  const saved = [];
  assert.equal(await recorder.start({ onStop: value => saved.push(value) }), true);
  const first = native[0];
  first.data('first');
  recorder.stop();
  assert.ok(first.stream.tracks.every(track => track.stopped));
  assert.equal(await recorder.start({}), false, 'start must wait for final stop event');
  first.data(' final'); first.finish(); first.finish();
  assert.equal(saved.length, 1);
  assert.equal(await saved[0].blob.text(), 'first final');
  assert.equal(recorder.recorder, null);
  assert.equal(recorder.pending, false);
  assert.equal(await recorder.start({}), true);
});

test('cancelled old onstop cannot stop or overwrite a newly started recording', async t => {
  const native = fakeRecorder(t);
  const recorder = new Recorder();
  t.after(() => recorder.cancel());
  const saved = [];
  await recorder.start({ onStop: value => saved.push(value) });
  const old = native[0]; old.data('discard this');
  recorder.cancel();
  assert.ok(old.stream.tracks[0].stopped);
  await recorder.start({ onStop: value => saved.push(value) });
  const current = native[1];
  old.finish();
  assert.equal(current.stream.tracks[0].stopped, false);
  assert.equal(recorder.recorder, current);
  assert.equal(saved.length, 0);
  current.data('keep this'); recorder.stop(); current.finish();
  assert.equal(saved.length, 1);
  assert.equal(await saved[0].blob.text(), 'keep this');
});

test('stop while permission is pending discards late grant and closes its tracks', async t => {
  const permission = deferred();
  const native = fakeRecorder(t, () => permission.promise);
  const recorder = new Recorder();
  const started = recorder.start({});
  assert.equal(recorder.pending, true);
  recorder.stop();
  const stream = makeStream(); permission.resolve(stream);
  assert.equal(await started, false);
  assert.equal(stream.tracks[0].stopped, true);
  assert.equal(native.length, 0);
  assert.equal(recorder.pending, false);
  assert.equal(recorder.recorder, null);
});

test('an obsolete permission request cannot reset the current pending state', async t => {
  const first = deferred(), second = deferred();
  let calls = 0;
  const native = fakeRecorder(t, () => (++calls === 1 ? first.promise : second.promise));
  const recorder = new Recorder();
  t.after(() => recorder.cancel());
  const startFirst = recorder.start({}); recorder.cancel();
  const startSecond = recorder.start({});
  const oldStream = makeStream(); first.resolve(oldStream);
  assert.equal(await startFirst, false);
  assert.equal(oldStream.tracks[0].stopped, true);
  assert.equal(recorder.pending, true);
  const newStream = makeStream(); second.resolve(newStream);
  assert.equal(await startSecond, true);
  assert.equal(recorder.recorder, native[0]);
  assert.equal(newStream.tracks[0].stopped, false);
});

test('a denied request after cancellation does not raise a stale error', async t => {
  const permission = deferred();
  fakeRecorder(t, () => permission.promise);
  const recorder = new Recorder();
  const started = recorder.start({}); recorder.cancel();
  permission.reject(Object.assign(new Error('denied'), { name: 'NotAllowedError' }));
  assert.equal(await started, false);
});

test('recording error closes tracks, reports once, and suppresses subsequent save', async t => {
  const native = fakeRecorder(t);
  const recorder = new Recorder();
  t.after(() => recorder.cancel());
  let errors = 0, saved = 0;
  await recorder.start({ onStop() { saved++; }, onError() { errors++; } });
  const old = native[0]; old.data('partial'); old.fail();
  assert.ok(old.stream.tracks[0].stopped);
  assert.equal(errors, 1);
  assert.equal(recorder.recorder, null);
  await recorder.start({});
  old.fail(); old.finish();
  assert.equal(errors, 1);
  assert.equal(saved, 0);
  assert.equal(native[1].stream.tracks[0].stopped, false);
});

test('active permission failure rejects with an actionable message and resets state', async t => {
  fakeRecorder(t, async () => { throw Object.assign(new Error('denied'), { name: 'NotAllowedError' }); });
  const recorder = new Recorder();
  await assert.rejects(recorder.start({}), /許可されませんでした/);
  assert.equal(recorder.pending, false);
  assert.equal(recorder.recorder, null);
  globalThis.isSecureContext = false;
  assert.equal(recorder.supported, false);
  await assert.rejects(recorder.start({}), /HTTPS/);
});

test('native construction failure closes an already acquired microphone stream', async t => {
  const stream = makeStream();
  fakeRecorder(t, async () => stream);
  globalThis.MediaRecorder = class { constructor() { throw new Error('unsupported format'); } };
  const recorder = new Recorder();
  await assert.rejects(recorder.start({}), /録音を開始できませんでした/);
  assert.equal(stream.tracks[0].stopped, true);
  assert.equal(recorder.pending, false);
});

test('empty recordings and native stop failures report errors without leaving a live microphone', async t => {
  const native = fakeRecorder(t);
  const recorder = new Recorder();
  t.after(() => recorder.cancel());
  const errors = [];
  let saved = 0;
  await recorder.start({ onError: value => errors.push(value), onStop() { saved++; } });
  recorder.stop(); native[0].finish();
  assert.equal(saved, 0);
  assert.match(errors[0], /録音データ/);
  await recorder.start({ onError: value => errors.push(value) });
  native[1].stop = () => { throw new Error('device disconnected'); };
  recorder.stop();
  assert.equal(native[1].stream.tracks[0].stopped, true);
  assert.equal(recorder.recorder, null);
  assert.match(errors[1], /終了できませんでした/);
});

async function freshStorage() {
  return import('../media.js?storage-test=' + Math.random());
}
function fakeDb() {
  const transactions = [];
  const db = {
    closed: false,
    close() { this.closed = true; },
    objectStoreNames: { contains: () => true },
    transaction() {
      const tx = { error: null, objectStore: () => ({ put() {}, clear() {}, get() { tx.request = {}; return tx.request; } }) };
      transactions.push(tx);
      return tx;
    }
  };
  return { db, transactions };
}
async function turn() { await new Promise(resolve => setImmediate(resolve)); }

test('IndexedDB write errors and null-error delete aborts reject instead of hanging', async t => {
  const { db, transactions } = fakeDb();
  replaceGlobal(t, 'indexedDB', { open() { const r = { result: db }; queueMicrotask(() => r.onsuccess()); return r; } });
  const { saveRecording, clearRecordings } = await freshStorage();
  const save = saveRecording('b3-l1', { blob: new Blob(['voice']) });
  const rejectedSave = assert.rejects(save, /quota/);
  await turn();
  transactions[0].error = new Error('quota exceeded'); transactions[0].onerror();
  await rejectedSave;
  const clear = clearRecordings();
  const rejectedClear = assert.rejects(clear, /中断/);
  await turn(); transactions[1].onabort(); await rejectedClear;
});

test('a blocked IndexedDB open closes a late connection and can be retried', async t => {
  const requests = [];
  replaceGlobal(t, 'indexedDB', { open() { const r = {}; requests.push(r); return r; } });
  const { getRecording } = await freshStorage();
  const first = getRecording('b3-l1');
  const blocked = assert.rejects(first, /別のタブ/);
  requests[0].onblocked(); await blocked;
  const obsolete = fakeDb(); requests[0].result = obsolete.db; requests[0].onsuccess();
  assert.ok(obsolete.db.closed);
  const second = getRecording('b3-l1');
  assert.equal(requests.length, 2);
  const current = fakeDb(); requests[1].result = current.db; requests[1].onsuccess();
  await turn();
  current.transactions[0].request.result = { duration: 12 };
  current.transactions[0].request.onsuccess(); current.transactions[0].oncomplete();
  assert.deepEqual(await second, { duration: 12 });
});

test('IndexedDB version changes close old connection and open a fresh one', async t => {
  const opened = [];
  replaceGlobal(t, 'indexedDB', { open() { const data = fakeDb(); opened.push(data); const r = { result: data.db }; queueMicrotask(() => r.onsuccess()); return r; } });
  const { clearRecordings } = await freshStorage();
  const first = clearRecordings(); await turn(); opened[0].transactions[0].oncomplete(); await first;
  opened[0].db.onversionchange();
  assert.ok(opened[0].db.closed);
  const second = clearRecordings(); await turn();
  assert.equal(opened.length, 2);
  opened[1].transactions[0].oncomplete(); await second;
});
