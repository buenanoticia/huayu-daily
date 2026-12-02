let speechGeneration = 0;
let speechTimer = null;
let activeUtterance = null;

function languageParts(voice) {
  return String(voice.lang || '').toLowerCase().replaceAll('_', '-').split('-');
}
function isMandarin(voice) {
  const parts = languageParts(voice);
  if (/cantonese|廣東|广东|粵語|粤语/i.test(voice.name || '')) return false;
  if (parts[0] === 'cmn') return true;
  // A generic Hong Kong/Macao Chinese voice can be Cantonese. Do not select it
  // as an automatic Mandarin substitute; explicit cmn locales remain valid.
  return parts[0] === 'zh' && !parts.some(p => ['hk', 'mo', 'yue', 'nan', 'hak'].includes(p));
}
export function availableVoices() {
  return (globalThis.speechSynthesis?.getVoices() || []).filter(isMandarin);
}
export function chooseVoice(name = '') {
  const voices = availableVoices();
  return voices.find(v => v.name === name)
    || voices.find(v => languageParts(v).includes('tw'))
    || voices.find(v => languageParts(v).includes('cn'))
    || voices.find(v => languageParts(v)[0] === 'cmn')
    || voices[0];
}
export function stopSpeech() {
  speechGeneration++;
  clearTimeout(speechTimer);
  speechTimer = null;
  activeUtterance = null;
  globalThis.speechSynthesis?.cancel();
}
export function speak(text, { voice = '', rate = 0.85, repeat = 1, onStatus = () => {} } = {}) {
  stopSpeech();
  const generation = speechGeneration;
  if (!globalThis.speechSynthesis || !globalThis.SpeechSynthesisUtterance) {
    onStatus('このブラウザでは読み上げを利用できません。教材の音声を開くか、音声ファイルを選んでください。');
    return false;
  }
  const selected = chooseVoice(voice);
  if (!selected) {
    onStatus('中国語の音声をまだ利用できません。少し待って再生するか、端末の台湾華語・中国語音声を追加してください。教材の音声も使えます。');
    return false;
  }
  let remaining = Math.max(1, Math.min(5, Math.floor(Number(repeat) || 1)));
  const playbackRate = Math.max(0.1, Math.min(10, Number(rate) || 0.85));
  const failed = () => onStatus('音声を再生できませんでした。音量・選択した声を確認するか、教材音声を利用してください。');
  const run = () => {
    if (generation !== speechGeneration) return false;
    try {
      const u = new globalThis.SpeechSynthesisUtterance(text);
      activeUtterance = u;
      u.lang = selected.lang;
      u.voice = selected;
      u.rate = playbackRate;
      u.onstart = () => {
        if (generation === speechGeneration) onStatus('再生中 · ' + selected.name + ' / ' + selected.lang);
      };
      u.onend = () => {
        if (generation !== speechGeneration) return;
        activeUtterance = null;
        if (--remaining > 0) speechTimer = setTimeout(run, 500);
        else onStatus('再生しました。もう一度聞くこともできます。');
      };
      u.onerror = e => {
        if (generation !== speechGeneration) return;
        activeUtterance = null;
        if (e.error !== 'canceled' && e.error !== 'interrupted') failed();
      };
      globalThis.speechSynthesis.speak(u);
      return true;
    } catch {
      activeUtterance = null;
      if (generation === speechGeneration) failed();
      return false;
    }
  };
  return run();
}

function stopTracks(stream) {
  for (const track of stream?.getTracks() || []) {
    try { track.stop(); } catch { /* Continue closing any remaining tracks. */ }
  }
}
function startError(error) {
  if (error?.name === 'NotAllowedError') return new Error('マイクの利用が許可されませんでした。ブラウザの設定を確認するか、録音なしで音読してください。');
  if (error?.name === 'NotFoundError') return new Error('マイクが見つかりません。マイクを接続するか、録音なしで音読してください。');
  return new Error('録音を開始できませんでした。ほかのアプリでマイクを使っていないか確認してください。');
}

export class Recorder {
  constructor() {
    this.recorder = null;
    this.stream = null;
    this.timeout = null;
    this.started = 0;
    this.cancelled = false;
    this.pending = false;
    this._session = null;
  }
  get supported() {
    return !!(globalThis.isSecureContext && globalThis.navigator?.mediaDevices?.getUserMedia && globalThis.MediaRecorder);
  }
  async start({ seconds = 90, onStop, onError } = {}) {
    // Keep a normally stopped session until its final data/onstop event arrives.
    if (this._session) return false;
    if (!this.supported) throw new Error('このブラウザでは録音を利用できません。HTTPSで開き、マイク対応のSafariやChromeをご利用ください。録音なしの音読でも練習を記録できます。');
    const session = {
      phase: 'pending', cancelled: false, failed: false, delivered: false,
      stream: null, recorder: null, timer: null, started: 0, stopped: 0, chunks: [], onError
    };
    this._session = session;
    this.pending = true;
    this.cancelled = false;
    try {
      const stream = await globalThis.navigator.mediaDevices.getUserMedia({ audio: true });
      session.stream = stream;
      if (session.cancelled || this._session !== session) {
        this.release(session);
        return false;
      }
      this.stream = stream;
      const mime = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus']
        .find(m => globalThis.MediaRecorder.isTypeSupported?.(m));
      const rec = new globalThis.MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      session.recorder = rec;
      this.recorder = rec;
      rec.ondataavailable = e => {
        if (!session.delivered && !session.cancelled && !session.failed && e.data?.size) session.chunks.push(e.data);
      };
      rec.onerror = () => {
        const notify = this._session === session && !session.cancelled && !session.failed;
        session.failed = true;
        this._discard(session);
        if (notify) onError?.('録音中にエラーが起きました。マイクの接続を確認してください。');
      };
      rec.onstop = () => {
        if (session.delivered) return;
        session.delivered = true;
        const type = rec.mimeType || session.chunks[0]?.type || 'audio/webm';
        const duration = Math.max(0, Math.round(((session.stopped || Date.now()) - session.started) / 1000));
        this._finish(session);
        if (!session.cancelled && !session.failed && session.chunks.length) {
          onStop?.({ blob: new Blob(session.chunks, { type }), duration, type, at: new Date().toISOString() });
        } else if (!session.cancelled && !session.failed) {
          session.failed = true;
          onError?.('録音データを取得できませんでした。もう一度、少し長めに録音してください。');
        }
        session.chunks.length = 0;
      };
      session.started = Date.now();
      this.started = session.started;
      session.phase = 'recording';
      rec.start();
      this.pending = false;
      const durationLimit = Math.max(1, Math.min(Number(seconds) || 90, 180));
      session.timer = setTimeout(() => {
        if (this._session === session) this.stop();
      }, durationLimit * 1000);
      this.timeout = session.timer;
      return true;
    } catch (error) {
      const wasCancelled = session.cancelled || this._session !== session;
      session.failed = true;
      this._finish(session);
      if (wasCancelled) return false;
      throw startError(error);
    } finally {
      if (this._session === session) this.pending = false;
    }
  }
  stop() {
    const session = this._session;
    if (!session) return;
    if (session.phase === 'pending') {
      this._discard(session);
      return;
    }
    if (session.phase === 'stopping') return;
    session.phase = 'stopping';
    session.stopped = Date.now();
    try {
      if (session.recorder && session.recorder.state !== 'inactive') session.recorder.stop();
      else this._finish(session);
    } catch {
      const notify = this._session === session && !session.cancelled && !session.failed;
      session.failed = true;
      this._finish(session);
      if (notify) session.onError?.('録音を終了できませんでした。もう一度録音してください。');
    } finally {
      // The final data event is queued by stop(); microphone tracks can close now.
      this.release(session);
    }
  }
  release(session = this._session) {
    if (!session) return;
    clearTimeout(session.timer);
    session.timer = null;
    stopTracks(session.stream);
    session.stream = null;
    if (this._session === session) {
      this.timeout = null;
      this.stream = null;
    }
  }
  _finish(session) {
    this.release(session);
    session.phase = 'done';
    if (this._session === session) {
      this._session = null;
      this.recorder = null;
      this.pending = false;
      this.cancelled = session.cancelled;
    }
  }
  _discard(session) {
    session.cancelled = true;
    session.stopped ||= Date.now();
    try {
      if (session.recorder && session.recorder.state !== 'inactive') session.recorder.stop();
    } catch { /* Tracks must still close if the recorder has already failed. */ }
    this._finish(session);
  }
  cancel() {
    this.cancelled = true;
    if (this._session) this._discard(this._session);
  }
}

let dbPromise;
function storageError(error, fallback = '録音を端末に保存できませんでした。') {
  return error || new Error(fallback);
}
function openDb() {
  if (!globalThis.indexedDB) return Promise.reject(new Error('録音の端末保存を利用できません。'));
  if (dbPromise) return dbPromise;
  let cached;
  const opening = new Promise((resolve, reject) => {
    let settled = false;
    const fail = error => {
      if (settled) return;
      settled = true;
      reject(storageError(error, '録音用の保存領域を開けませんでした。'));
    };
    let request;
    try { request = globalThis.indexedDB.open('huayu-daily-recordings', 1); }
    catch (error) { fail(error); return; }
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains('recordings')) request.result.createObjectStore('recordings');
    };
    request.onerror = () => fail(request.error);
    request.onblocked = () => fail(new Error('録音の保存領域が別のタブで使用されています。ほかのタブを閉じてから再試行してください。'));
    request.onsuccess = () => {
      const db = request.result;
      if (settled) { db.close(); return; }
      settled = true;
      const forget = () => { if (dbPromise === cached) dbPromise = null; };
      db.onversionchange = () => { db.close(); forget(); };
      db.onclose = forget;
      resolve(db);
    };
  });
  cached = opening.catch(error => {
    if (dbPromise === cached) dbPromise = null;
    throw error;
  });
  dbPromise = cached;
  return cached;
}
export async function saveRecording(id, value) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('recordings', 'readwrite');
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(storageError(transaction.error));
    transaction.onabort = () => reject(storageError(transaction.error, '録音の端末保存が中断されました。'));
    transaction.objectStore('recordings').put(value, id);
  });
}
export async function getRecording(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    let value;
    const transaction = db.transaction('recordings');
    transaction.oncomplete = () => resolve(value);
    transaction.onerror = () => reject(storageError(transaction.error, '録音を読み込めませんでした。'));
    transaction.onabort = () => reject(storageError(transaction.error, '録音の読み込みが中断されました。'));
    const request = transaction.objectStore('recordings').get(id);
    request.onsuccess = () => { value = request.result; };
    request.onerror = () => reject(storageError(request.error, '録音を読み込めませんでした。'));
  });
}
export async function clearRecordings() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('recordings', 'readwrite');
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(storageError(transaction.error, '録音を削除できませんでした。'));
    transaction.onabort = () => reject(storageError(transaction.error, '録音の削除が中断されました。'));
    transaction.objectStore('recordings').clear();
  });
}
export const audioExtension = type => /mp4/.test(type) ? 'm4a' : /ogg/.test(type) ? 'ogg' : 'webm';
