import test from 'node:test';
import assert from 'node:assert/strict';
import { books, lessons, lessonMap, resources, bookUrl } from '../data/catalog.js';

const nonempty = (value, label) => {
  assert.equal(typeof value, 'string', label + ' must be a string');
  assert.ok(value.trim().length > 0, label + ' must not be blank');
  assert.ok(!/\bTODO\b|\bTBD\b|Lorem ipsum/i.test(value), label + ' contains a placeholder');
};

test('全6冊61課を収録し、課番号・ID・検索用マップが一致する', () => {
  assert.equal(books.length, 6);
  assert.equal(lessons.length, 61);
  assert.equal(new Set(lessons.map(l => l.id)).size, 61);
  assert.equal(lessonMap.size, 61);
  for (const book of books) {
    const list = lessons.filter(l => l.book === book.id);
    const expected = book.id === 6 ? 11 : 10;
    assert.equal(list.length, expected, 'Book ' + book.id);
    assert.equal(book.count, expected);
    assert.deepEqual(list.map(l => l.number), Array.from({ length: expected }, (_, i) => i + 1));
    for (const lesson of list) {
      assert.equal(lesson.id, `b${book.id}-l${lesson.number}`);
      assert.equal(lessonMap.get(lesson.id), lesson);
    }
  }
});

test('各課に原教材へのページ案内・目標・日本語の文法説明がある', () => {
  for (const lesson of lessons) {
    for (const key of ['title', 'titleJa', 'goal']) nonempty(lesson[key], `${lesson.id}.${key}`);
    assert.ok(Number.isInteger(lesson.page) && lesson.page > 0, lesson.id + ' printed page');
    nonempty(lesson.grammar.point, lesson.id + '.grammar.point');
    nonempty(lesson.grammar.explanation, lesson.id + '.grammar.explanation');
  }
  // Fixture transcribed from the six supplied textbook tables of contents.
  const printedPages = {
    1: [1, 13, 25, 41, 57, 73, 89, 105, 121, 139],
    2: [1, 17, 35, 53, 67, 81, 99, 113, 127, 141],
    3: [1, 17, 33, 51, 69, 85, 105, 121, 137, 155],
    4: [1, 15, 33, 55, 73, 93, 115, 133, 151, 167],
    5: [2, 18, 34, 50, 68, 84, 102, 118, 136, 152],
    6: [2, 18, 36, 54, 72, 88, 106, 122, 138, 154, 174]
  };
  for (const book of books) {
    const pages = lessons.filter(l => l.book === book.id).map(l => l.page);
    assert.deepEqual(pages, printedPages[book.id], 'Book ' + book.id + ' textbook page references');
  }
});

test('例文122件・語彙カード183件すべてに繁体字・注音・拼音・声調付きカナ・訳がある', () => {
  let sentenceCount = 0, cardCount = 0;
  for (const lesson of lessons) {
    assert.equal(lesson.sentences.length, 2, lesson.id + ' sentences');
    assert.equal(lesson.vocabulary.length, 3, lesson.id + ' vocabulary');
    sentenceCount += lesson.sentences.length;
    cardCount += lesson.vocabulary.length;
    for (const [index, phrase] of [...lesson.sentences, ...lesson.vocabulary].entries()) {
      const label = `${lesson.id} phrase ${index}`;
      for (const key of ['zh', 'zhuyin', 'pinyin', 'kana', 'ja']) nonempty(phrase[key], `${label}.${key}`);
      assert.match(phrase.zh, /\p{Script=Han}/u, label + ' Chinese');
      assert.match(phrase.zhuyin, /[ㄅ-ㄩ]/u, label + ' Zhuyin');
      assert.match(phrase.pinyin, /[A-Za-zÀ-ž]/u, label + ' Pinyin');
      assert.match(phrase.kana, /[ァ-ヿ][0-4]/u, label + ' kana tones');
      const hanCount = [...phrase.zh].filter(c => /\p{Script=Han}/u.test(c)).length;
      const kanaTones = (phrase.kana.match(/[0-4]/g) || []).length;
      assert.equal(kanaTones, hanCount, label + ' one tone number per Chinese syllable');
    }
  }
  assert.equal(sentenceCount, 122);
  assert.equal(cardCount, 183);
});

test('読解の選択肢・正解番号・解説がすべて成立している', () => {
  for (const lesson of lessons) {
    const quiz = lesson.reading;
    nonempty(quiz.question, lesson.id + '.question');
    nonempty(quiz.explanation, lesson.id + '.explanation');
    assert.equal(quiz.options.length, 3, lesson.id + ' option count');
    quiz.options.forEach((x, i) => nonempty(x, `${lesson.id}.option${i}`));
    assert.equal(new Set(quiz.options).size, 3, lesson.id + ' distinct options');
    assert.ok(Number.isInteger(quiz.answer) && quiz.answer >= 0 && quiz.answer < quiz.options.length, lesson.id + ' answer index');
  }
});

test('並べ替えは句読点を含めて第1例文を正確に復元する', () => {
  for (const lesson of lessons) {
    assert.ok(Array.isArray(lesson.writing.order) && lesson.writing.order.length > 1, lesson.id + ' tokens');
    lesson.writing.order.forEach((x, i) => nonempty(x, `${lesson.id}.token${i}`));
    assert.equal(lesson.writing.order.join(''), lesson.sentences[0].zh, lesson.id + ' reconstruction');
  }
});

test('作文と発話の課題が具体的で、文字数・指定語・秒数・自己チェックが設定されている', () => {
  for (const lesson of lessons) {
    const { writing, speaking } = lesson;
    nonempty(writing.prompt, lesson.id + '.writing.prompt');
    assert.ok(Number.isInteger(writing.minChars) && writing.minChars >= 8 && writing.minChars <= 300, lesson.id + ' minimum characters');
    assert.equal(writing.keywords.length, 2, lesson.id + ' keywords');
    writing.keywords.forEach((x, i) => nonempty(x, `${lesson.id}.keyword${i}`));
    nonempty(speaking.prompt, lesson.id + '.speaking.prompt');
    assert.ok(Number.isInteger(speaking.seconds) && speaking.seconds >= 20 && speaking.seconds <= 180, lesson.id + ' speaking duration');
    assert.equal(speaking.checklist.length, 3, lesson.id + ' checklist');
    speaking.checklist.forEach((x, i) => nonempty(x, `${lesson.id}.check${i}`));
  }
});

test('公式補助リソース8件と全冊の教材リンクがHTTPSで構成されている', () => {
  assert.equal(resources.length, 8);
  assert.equal(new Set(resources.map(x => x.id)).size, 8);
  const hosts = new Set(['lmit.edu.tw', 'dict.concised.moe.edu.tw', 'stroke-order.learningweb.moe.edu.tw', 'tocfl.edu.tw', 'bcoct.naer.edu.tw', 'www.huayuworld.org']);
  for (const resource of resources) {
    assert.equal(new URL(resource.url).protocol, 'https:');
    assert.ok(hosts.has(new URL(resource.url).hostname), resource.id + ' official host');
    for (const key of ['name', 'owner', 'description', 'level']) nonempty(resource[key], `${resource.id}.${key}`);
    assert.ok(resource.skills.length >= 1);
    assert.ok(resource.skills.every(x => ['reading', 'listening', 'writing', 'speaking'].includes(x)));
  }
  for (const book of books) {
    for (const japanese of [false, true]) {
      const url = new URL(bookUrl(book, japanese));
      assert.equal(url.protocol, 'https:');
      assert.equal(url.hostname, 'www.huayuworld.org');
      assert.match(url.searchParams.get('EID'), /^\d+$/);
    }
  }
});
