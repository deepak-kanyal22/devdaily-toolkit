export const tools = [
  ['text', 'Text analyzer', 'Count, measure, and understand your writing.', 'Aa', 'Writing'],
  ['json', 'JSON formatter', 'Format, validate, and minify JSON.', '{}', 'Data'],
  ['password', 'Password generator', 'Create strong, secure passwords locally.', '⌘', 'Security'],
  ['base64', 'Base64 converter', 'Encode or decode text, including Unicode.', '64', 'Encoding'],
  ['url', 'URL encoder', 'Safely encode and decode URL strings.', '↗', 'Encoding'],
  ['uuid', 'UUID generator', 'Generate cryptographically random identifiers.', '◈', 'Identifiers'],
  ['color', 'Color converter', 'Convert HEX, RGB, and HSL values.', '◉', 'Design'],
  ['timestamp', 'Timestamp converter', 'Translate Unix time to human dates.', '◷', 'Time'],
  ['markdown', 'Markdown preview', 'Write in Markdown with a live preview.', 'M↓', 'Writing'],
  ['case', 'Case converter', 'Transform text between common naming styles.', 'Aa', 'Writing'],
  ['html', 'HTML formatter', 'Format and compact HTML markup.', '<>', 'Code'],
  ['css', 'CSS formatter', 'Format and compact CSS stylesheets.', '#', 'Code'],
  [
    'jsmin',
    'JavaScript minifier',
    'Remove comments and redundant whitespace locally.',
    'JS',
    'Code',
  ],
  ['regex', 'Regex tester', 'Test patterns against sample text with live matches.', '.*', 'Code'],
  ['diff', 'Text diff checker', 'Compare two text versions line by line.', '±', 'Code'],
  ['jwt', 'JWT decoder', 'Inspect token header and claims locally.', 'JWT', 'Security'],
  ['entities', 'HTML entity converter', 'Encode and decode HTML entities safely.', '&', 'Encoding'],
  ['number', 'Number base converter', 'Convert integer values between common bases.', '16', 'Data'],
  [
    'sql',
    'SQL formatter',
    'Format or compact SQL while preserving comments and quotes.',
    'SQL',
    'Code',
  ],
  [
    'cron',
    'Cron expression generator',
    'Build and validate five-field schedules in UTC.',
    '⏱',
    'Time',
  ],
  [
    'http',
    'HTTP status explorer',
    'Search common response codes and usage examples.',
    'HTTP',
    'Reference',
  ],
  [
    'table',
    'Markdown table generator',
    'Create aligned Markdown tables from editable cells.',
    '▤',
    'Writing',
  ],
  ['svg', 'SVG optimizer', 'Sanitize and trim SVG markup safely in your browser.', '◇', 'Design'],
  [
    'chmod',
    'Chmod calculator',
    'Convert standard Unix permissions between formats.',
    '755',
    'Code',
  ],
  [
    'mockjson',
    'Mock JSON generator',
    'Generate fictional sample records from a JSON shape.',
    '{}',
    'Data',
  ],
  [
    'datauri',
    'Data URI generator',
    'Convert image files locally into Base64 Data URIs.',
    '◉',
    'Encoding',
  ],
  [
    'webhook',
    'Webhook payload viewer',
    'Inspect pasted payloads locally; no live receiver.',
    '{}',
    'Data',
  ],
  [
    'schema',
    'JSON Schema validator',
    'Validate JSON against supported Draft 7 schemas.',
    '✓',
    'Data',
  ],
];
export function analyzeText(s) {
  return {
    characters: s.length,
    withoutSpaces: s.replace(/\s/g, '').length,
    words: (s.trim().match(/\S+/g) || []).length,
    sentences: (s.match(/[.!?]+(?=\s|$)/g) || []).length,
    paragraphs: s.trim() ? s.trim().split(/\n\s*\n/).length : 0,
    lines: s ? s.split('\n').length : 0,
    minutes: Math.ceil((s.trim().match(/\S+/g) || []).length / 200),
  };
}
export function formatJSON(s, compact = false) {
  const v = JSON.parse(s);
  return JSON.stringify(v, null, compact ? 0 : 2);
}
export function makePassword(
  length = 20,
  opts = { upper: true, lower: true, numbers: true, symbols: true },
) {
  const groups = {
      upper: 'ABCDEFGHJKLMNPQRSTUVWXYZ',
      lower: 'abcdefghijkmnopqrstuvwxyz',
      numbers: '23456789',
      symbols: '!@#$%^&*()-_=+[]{}?',
    },
    chars = Object.entries(groups)
      .filter(([k]) => opts[k])
      .map(([, v]) => v);
  if (!chars.length) throw Error('Choose at least one character type.');
  if (length < 4 || length > 128) throw Error('Length must be between 4 and 128.');
  const all = chars.join(''),
    out = chars.map((g) => g[crypto.getRandomValues(new Uint32Array(1))[0] % g.length]);
  const bytes = new Uint32Array(length - out.length);
  crypto.getRandomValues(bytes);
  for (const b of bytes) out.push(all[b % all.length]);
  for (let i = out.length - 1; i > 0; i--) {
    const b = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [out[i], out[b]] = [out[b], out[i]];
  }
  return out.join('');
}
export function base64(s, decode = false) {
  if (!decode) {
    const bytes = new TextEncoder().encode(s);
    let bin = '';
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin);
  }
  const bin = atob(s.trim()),
    bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}
export function convertCase(s, type) {
  const words = s.replace(/([a-z0-9])([A-Z])/g, '$1 $2').match(/[\p{L}\p{N}]+/gu) || [],
    low = words.map((w) => w.toLowerCase());
  switch (type) {
    case 'upper':
      return s.toUpperCase();
    case 'lower':
      return s.toLowerCase();
    case 'title':
      return words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' ');
    case 'sentence':
      return s.toLowerCase().replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu, (m) => m.toUpperCase());
    case 'camel':
      return low.map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w)).join('');
    case 'pascal':
      return low.map((w) => w[0].toUpperCase() + w.slice(1)).join('');
    case 'snake':
      return low.join('_');
    case 'kebab':
      return low.join('-');
  }
}
export function hexToRgb(hex) {
  let h = hex.replace(/^#/, '');
  if (h.length === 3) h = [...h].map((x) => x + x).join('');
  if (!/^[0-9a-f]{6}$/i.test(h)) throw Error('Enter a valid 3 or 6 digit HEX color.');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
export function rgbToHsl([r, g, b]) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    d = max - min;
  let h = 0,
    s = 0,
    l = (max + min) / 2;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case r:
        h = ((g - b) / d) % 6;
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
    }
    h *= 60;
    if (h < 0) h += 360;
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}
