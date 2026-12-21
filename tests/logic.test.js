import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeText, formatJSON, base64, convertCase, hexToRgb, rgbToHsl } from '../src/logic.js';
test('text metrics handle empty and populated text', () => {
  assert.equal(analyzeText('').words, 0);
  assert.deepEqual(analyzeText('One two.\n\nThree!'), {
    characters: 16,
    withoutSpaces: 13,
    words: 3,
    sentences: 2,
    paragraphs: 2,
    lines: 3,
    minutes: 1,
  });
});
test('JSON format and compact output', () => {
  assert.equal(formatJSON('{"a":1}'), '{\n  "a": 1\n}');
  assert.equal(formatJSON('{"a":1}', true), '{"a":1}');
  assert.throws(() => formatJSON('{'));
});
test('Unicode Base64 round trip', () => {
  assert.equal(base64(base64('héllo 🌱'), true), 'héllo 🌱');
  assert.throws(() => base64('@@', true));
});
test('case converters normalize separators', () => {
  assert.equal(convertCase('hello_world', 'camel'), 'helloWorld');
  assert.equal(convertCase('helloWorld', 'kebab'), 'hello-world');
  assert.equal(convertCase('hello world', 'pascal'), 'HelloWorld');
});
test('color conversion accepts short HEX and computes white HSL', () => {
  assert.deepEqual(hexToRgb('#abc'), [170, 187, 204]);
  assert.deepEqual(rgbToHsl([255, 255, 255]), [0, 0, 100]);
  assert.throws(() => hexToRgb('#xyzzzz'));
});
