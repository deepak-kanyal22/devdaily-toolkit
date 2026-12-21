import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatMarkup,
  formatStylesheet,
  minifyJavaScript,
  testRegex,
  diffLines,
  decodeJwt,
  encodeBase64UrlJson,
  convertBase,
} from '../src/advanced.js';

test('HTML formatter indents nested markup and minifies', () => {
  assert.match(formatMarkup('<main><p>Hi</p></main>'), /\n  <p>\n/);
  assert.equal(formatMarkup('<p> Hi </p>', true), '<p>Hi</p>');
  assert.equal(
    formatMarkup('<span>a</span> <span>b</span>', true),
    '<span>a</span> <span>b</span>',
  );
});
test('CSS formatter respects strings and compacts declarations', () => {
  assert.equal(formatStylesheet('.a { color: red; }', true), '.a{color:red}');
  assert.match(formatStylesheet('.a{content:"a; b"}'), /content: "a; b"/);
});
test('JavaScript minifier retains strings and removes comments', () => {
  assert.equal(
    minifyJavaScript('const label = "a  b"; // note\nconst n = 1 + 2;'),
    'const label="a  b";const n=1+2;',
  );
  assert.throws(() => minifyJavaScript("const a = 'unterminated"));
  assert.equal(
    minifyJavaScript('const pattern = /https?:\\/\\/[^ ]+/gi;'),
    'const pattern=/https?:\\/\\/[^ ]+/gi;',
  );
});
test('regex tester reports matches and invalid patterns', () => {
  assert.deepEqual(
    testRegex('\\d+', 'g', 'a12 b3').matches.map((match) => match.value),
    ['12', '3'],
  );
  assert.match(testRegex('(', '', 'x').error, /unterminated/i);
});
test('line diff marks added, removed and shared content', () => {
  assert.deepEqual(
    diffLines('a\nb', 'a\nc').map((line) => line.type),
    ['same', 'removed', 'added'],
  );
});
test('JWT decoding is explicit about unverified signatures', () => {
  const token = `${encodeBase64UrlJson({ alg: 'none' })}.${encodeBase64UrlJson({ sub: 'user-1' })}.sig`;
  const decoded = decodeJwt(token);
  assert.equal(decoded.payload.sub, 'user-1');
  assert.match(decoded.warning, /not been verified/);
  assert.throws(() => decodeJwt('bad.token'));
});
test('base converter handles large integers and validates input', () => {
  assert.equal(convertBase('FF', 16, 10), '255');
  assert.equal(convertBase('11111111111111111111111111111111', 2, 16), 'FFFFFFFF');
  assert.throws(() => convertBase('102', 2, 10));
  assert.equal(convertBase('-FF', 16, 10), '-255');
});
