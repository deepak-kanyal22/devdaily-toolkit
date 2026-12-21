import test from 'node:test';
import assert from 'node:assert/strict';
import { formatSql } from '../src/expansion/sql.js';
import { nextCronOccurrences, validateCron } from '../src/expansion/cron.js';
import { validateJsonSchema } from '../src/expansion/schema.js';
import {
  chmodFromOctal,
  chmodFromSymbolic,
  fileToDataUri,
  generateMockJson,
  httpStatuses,
  makeMarkdownTable,
  parseWebhookPayload,
  searchHttpStatuses,
} from '../src/expansion/developer.js';

test('SQL formatter preserves quoted text and comments in format and minify modes', () => {
  const sql = "select note, 'a  b' as label from users -- keep this\nwhere (id=3)";
  const formatted = formatSql(sql);
  const compact = formatSql(sql, true);
  assert.match(formatted, /SELECT/);
  assert.match(formatted, /'a  b'/);
  assert.match(formatted, /-- keep this/);
  assert.match(compact, /'a  b' AS label/);
  assert.match(compact, /-- keep this\nWHERE/);
});
test('SQL formatter reports unmatched quotes, comments, and parentheses', () => {
  assert.throws(() => formatSql('select (id from users'), /unmatched/i);
  assert.throws(() => formatSql("select 'unfinished"), /unterminated/i);
  assert.throws(() => formatSql('select 1 /* unfinished'), /unterminated block comment/i);
});
test('cron syntax validates standard five fields and computes real UTC occurrences', () => {
  assert.deepEqual(validateCron('*/5 * * * *'), ['*/5', '*', '*', '*', '*']);
  assert.throws(() => validateCron('60 * * * *'), /minute must be between/i);
  assert.throws(() => validateCron('* * * *'), /exactly five fields/i);
  const dates = nextCronOccurrences('*/5 * * * *', 2, new Date('2025-01-01T00:01:00Z'));
  assert.deepEqual(
    dates.map((date) => date.toISOString()),
    ['2025-01-01T00:05:00.000Z', '2025-01-01T00:10:00.000Z'],
  );
});
test('HTTP explorer searches official phrases, examples, and categories', () => {
  assert.ok(
    httpStatuses.some((status) => status.code === 422 && status.phrase === 'Unprocessable Content'),
  );
  assert.deepEqual(
    searchHttpStatuses('not found').map((status) => status.code),
    [404],
  );
  assert.deepEqual(
    searchHttpStatuses('', '5xx').map((status) => status.code),
    [500, 501, 502, 503, 504],
  );
});
test('Markdown table escapes pipes, newlines, and empty cells', () => {
  assert.equal(
    makeMarkdownTable(
      ['Name', 'Notes'],
      [
        ['A|B', 'line 1\nline 2'],
        ['', ''],
      ],
      ['left', 'center'],
    ),
    '| Name | Notes |\n| :--- | :---: |\n| A\\|B | line 1<br>line 2 |\n|  |  |',
  );
  assert.throws(() => makeMarkdownTable([], []), /at least one/i);
});
test('chmod converts octal and symbolic permissions without special bits', () => {
  assert.equal(chmodFromOctal('755').symbolic, 'rwxr-xr-x');
  assert.equal(chmodFromOctal('644').symbolic, 'rw-r--r--');
  assert.equal(chmodFromOctal('700').command, 'chmod 700 <file>');
  assert.equal(chmodFromOctal('777').symbolic, 'rwxrwxrwx');
  assert.equal(chmodFromSymbolic('rw-r--r--').octal, '644');
  assert.throws(() => chmodFromOctal('4755'), /three octal digits/i);
  assert.throws(() => chmodFromSymbolic('rwxr-x'), /nine characters/i);
});
test('mock JSON presets support nested values and explicit deterministic seeds', () => {
  const shape = {
    name: 'name',
    email: 'email',
    active: 'boolean',
    profile: { city: 'address' },
    tags: ['string'],
  };
  const first = generateMockJson(shape, 2, '321');
  assert.deepEqual(first, generateMockJson(shape, 2, '321'));
  assert.equal(first.length, 2);
  assert.match(first[0].email, /@example\.test$/);
  assert.equal(typeof first[0].profile.city, 'string');
  assert.throws(() => generateMockJson(shape, 101), /1 to 100/);
});
test('Data URI conversion is local and reports exact MIME and sizes', async () => {
  const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x01]);
  const file = { type: 'image/png', size: bytes.length, arrayBuffer: async () => bytes.buffer };
  const result = await fileToDataUri(file);
  assert.equal(result.uri, 'data:image/png;base64,iVBORw0KGgoB');
  assert.equal(result.bytes, 9);
  assert.equal(result.uriBytes, new TextEncoder().encode(result.uri).length);
  await assert.rejects(
    () =>
      fileToDataUri({ type: 'text/plain', size: 0, arrayBuffer: async () => new ArrayBuffer(0) }),
    /PNG, JPEG/,
  );
});
test('webhook inspector handles valid JSON, plain text, malformed JSON, and limits', () => {
  const payload = parseWebhookPayload('{"event":"ready","data":{"count":3}}');
  assert.equal(payload.isJson, true);
  assert.equal(payload.entries[1].type, 'object');
  assert.equal(parseWebhookPayload('plain webhook note').isJson, false);
  assert.throws(() => parseWebhookPayload('{"bad":'), /Malformed JSON/);
  assert.throws(() => parseWebhookPayload('x'.repeat(2 * 1024 * 1024 + 1)), /2 MB/);
});
test('JSON Schema Draft 7 validation reports readable instance paths', () => {
  const schema = JSON.stringify({
    type: 'object',
    additionalProperties: false,
    properties: {
      email: { type: 'string', pattern: '^[^@]+@[^@]+$' },
      age: { type: 'integer', minimum: 0 },
    },
    required: ['email'],
  });
  assert.equal(validateJsonSchema('{"email":"a@example.test","age":20}', schema).valid, true);
  const result = validateJsonSchema('{"email":"bad","age":-1,"extra":true}', schema);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.path === '/email'));
  assert.ok(result.errors.some((error) => error.path === '/extra'));
  assert.equal(validateJsonSchema('{', schema).errors[0].path, '$');
  assert.equal(validateJsonSchema('{}', '{').errors[0].path, '$schema');
});
