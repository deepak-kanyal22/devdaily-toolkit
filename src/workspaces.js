import { tools, makePassword } from './logic.js';

const input = (label, id, placeholder = '', value = '') =>
  `<label class="field-label">${label}<textarea id="${id}" placeholder="${placeholder}">${value}</textarea></label>`;

export function workspace(id, favorites, icon) {
  const t = tools.find((x) => x[0] === id);
  if (!t) return '';
  let body = '';
  switch (id) {
    case 'html':
      body = `<div class="work-card">${input('HTML INPUT', 'html-input', 'Paste HTML markup…')}<div class="actions"><button class="primary-btn" id="html-format">Format HTML</button><button class="secondary-btn" id="html-minify">Minify</button><button class="secondary-btn" id="html-clear">Clear</button></div><div id="html-error" class="error-msg"></div><div class="result-label">OUTPUT <button class="copy-btn" data-copy="html-output">Copy</button></div><pre id="html-output" class="code-output">Formatted markup appears here.</pre></div>`;
      break;
    case 'css':
      body = `<div class="work-card">${input('CSS INPUT', 'css-input', 'Paste CSS styles…')}<div class="actions"><button class="primary-btn" id="css-format">Format CSS</button><button class="secondary-btn" id="css-minify">Minify</button><button class="secondary-btn" id="css-clear">Clear</button></div><div id="css-error" class="error-msg"></div><div class="result-label">OUTPUT <button class="copy-btn" data-copy="css-output">Copy</button></div><pre id="css-output" class="code-output">Formatted CSS appears here.</pre></div>`;
      break;
    case 'jsmin':
      body = `<div class="work-card">${input('JAVASCRIPT INPUT', 'jsmin-input', 'Paste JavaScript…')}<div class="actions"><button class="primary-btn" id="jsmin-run">Minify JavaScript</button><button class="secondary-btn" id="jsmin-clear">Clear</button></div><p class="tool-note">Removes comments and redundant whitespace. This conservative local minifier does not rename variables or optimize code.</p><div id="jsmin-error" class="error-msg"></div><div class="result-label">OUTPUT <button class="copy-btn" data-copy="jsmin-output">Copy</button></div><pre id="jsmin-output" class="code-output">Minified JavaScript appears here.</pre></div>`;
      break;
    case 'regex':
      body = `<div class="work-card"><div class="regex-controls"><label class="field-label">PATTERN<input id="regex-pattern" placeholder="e.g. \\b\\w+\\b"></label><label class="field-label">FLAGS<input id="regex-flags" value="g" maxlength="6" aria-label="Regular expression flags"></label></div>${input('TEST TEXT', 'regex-text', 'Enter text to match against…')}<div class="actions"><button class="secondary-btn" id="regex-clear">Clear</button></div><div id="regex-error" class="error-msg" role="status"></div><div class="result-label">MATCHES <span id="regex-count">0</span></div><div id="regex-results" class="conversion-list"></div></div>`;
      break;
    case 'diff':
      body = `<div class="work-card"><div class="diff-columns">${input('ORIGINAL', 'diff-left', 'Original text…')}${input('UPDATED', 'diff-right', 'Updated text…')}</div><div class="actions"><button class="secondary-btn" id="diff-clear">Clear</button><button class="copy-btn" data-copy="diff-output">Copy diff</button></div><div id="diff-error" class="error-msg"></div><div id="diff-output" class="diff-output" aria-live="polite"></div></div>`;
      break;
    case 'jwt':
      body = `<div class="work-card">${input('JWT TOKEN', 'jwt-input', 'Paste a three-part JWT…')}<div class="actions"><button class="primary-btn" id="jwt-decode">Decode token</button><button class="secondary-btn" id="jwt-clear">Clear</button></div><div id="jwt-error" class="error-msg" role="status"></div><div id="jwt-warning" class="security-note"></div><div id="jwt-results" class="jwt-grid"></div></div>`;
      break;
    case 'entities':
      body = `<div class="work-card">${input('INPUT TEXT', 'entity-input', 'Text or HTML entities…')}<div class="actions"><button class="primary-btn" id="entity-encode">Encode entities</button><button class="secondary-btn" id="entity-decode">Decode entities</button><button class="secondary-btn" id="entity-clear">Clear</button></div><div id="entity-error" class="error-msg"></div><div class="result-label">RESULT <button class="copy-btn" data-copy="entity-output">Copy</button></div><pre id="entity-output" class="code-output">Converted text appears here.</pre></div>`;
      break;
    case 'number':
      body = `<div class="work-card"><label class="field-label">VALUE<input id="number-input" placeholder="e.g. 255"></label><div class="base-selects"><label class="field-label">FROM<select id="number-from"><option value="10">Decimal (10)</option><option value="2">Binary (2)</option><option value="8">Octal (8)</option><option value="16">Hexadecimal (16)</option></select></label><label class="field-label">TO<select id="number-to"><option value="2">Binary (2)</option><option value="10">Decimal (10)</option><option value="8">Octal (8)</option><option value="16">Hexadecimal (16)</option></select></label></div><div class="actions"><button class="primary-btn" id="number-convert">Convert</button><button class="secondary-btn" id="number-clear">Clear</button></div><div id="number-error" class="error-msg" role="status"></div><div class="result-label">RESULT <button class="copy-btn" data-copy="number-output">Copy</button></div><pre id="number-output" class="code-output">Converted value appears here.</pre></div>`;
      break;
    case 'text':
      body = `<div class="work-card">${input('YOUR TEXT', 'text-input', 'Paste or write something here…')}<div class="stats-grid" id="text-stats"></div></div>`;
      break;
    case 'json':
      body = `<div class="work-card">${input('INPUT JSON', 'json-input', 'Paste JSON here…')}<div class="actions"><button class="primary-btn" id="json-format">Format JSON</button><button class="secondary-btn" id="json-minify">Minify</button><button class="secondary-btn" id="json-validate">Validate</button><button class="secondary-btn" id="json-clear">Clear</button></div><div class="result-label">OUTPUT <button class="copy-btn" data-copy="json-output">Copy</button></div><pre id="json-output" class="code-output">Your formatted JSON will appear here.</pre><div id="json-error" class="error-msg"></div></div>`;
      break;
    case 'password':
      body = `<div class="work-card"><div class="password-result"><code id="password-result">${makePassword()}</code><button class="copy-btn" data-copy="password-result">Copy</button></div><div class="control-row"><label>Length <strong id="length-value">20</strong><input id="password-length" type="range" min="4" max="64" value="20"></label></div><div class="checks">${[
        ['upper', 'Uppercase letters'],
        ['lower', 'Lowercase letters'],
        ['numbers', 'Numbers'],
        ['symbols', 'Symbols'],
      ]
        .map(
          ([k, n]) =>
            `<label class="check"><input type="checkbox" id="pw-${k}" checked><span>${n}</span></label>`,
        )
        .join(
          '',
        )}</div><button class="primary-btn" id="generate-password">Generate password <span>↻</span></button><div class="strength-row"><span>STRENGTH</span><div class="strength-bars" id="strength-bars"></div><strong id="strength-label"></strong></div></div>`;
      break;
    case 'base64':
      body = `<div class="work-card">${input('INPUT', 'base-input', 'Text to encode or Base64 to decode…')}<div class="actions"><button class="primary-btn" id="base-encode">Encode</button><button class="secondary-btn" id="base-decode">Decode</button><button class="secondary-btn" id="base-clear">Clear</button></div><div id="base-error" class="error-msg"></div><div class="result-label">RESULT <button class="copy-btn" data-copy="base-output">Copy</button></div><pre id="base-output" class="code-output">Your result will appear here.</pre></div>`;
      break;
    case 'url':
      body = `<div class="work-card">${input('INPUT', 'url-input', 'Enter text or a URL…')}<div class="actions"><button class="primary-btn" id="url-component">Encode component</button><button class="secondary-btn" id="url-full">Encode URL</button><button class="secondary-btn" id="url-decode">Decode</button></div><div id="url-error" class="error-msg"></div><div class="result-label">RESULT <button class="copy-btn" data-copy="url-output">Copy</button></div><pre id="url-output" class="code-output">Your result will appear here.</pre></div>`;
      break;
    case 'uuid':
      body = `<div class="work-card"><div class="control-row"><label>Number to generate<select id="uuid-count">${[1, 2, 5, 10, 25].map((n) => `<option>${n}</option>`).join('')}</select></label><label>Format<select id="uuid-format"><option value="lower">Lowercase</option><option value="upper">Uppercase</option></select></label></div><button class="primary-btn" id="uuid-generate">Generate UUIDs <span>↻</span></button><div class="result-label">GENERATED IDS <button class="copy-btn" data-copy="uuid-output">Copy all</button></div><div id="uuid-output" class="uuid-output"></div></div>`;
      break;
    case 'color':
      body = `<div class="work-card"><div class="color-input-row"><label class="field-label">HEX COLOR<input id="hex-input" value="#7C75F2" maxlength="7"></label><div id="color-swatch" class="color-swatch"></div></div><div id="color-error" class="error-msg"></div><div class="conversion-list" id="color-results"></div><div class="section-kicker color-hint">Edit the HEX value to update all conversions live.</div></div>`;
      break;
    case 'timestamp':
      body = `<div class="work-card"><div class="timestamp-now">CURRENT TIME <strong id="now-time"></strong><button class="secondary-btn" id="use-now">Use now</button></div><div class="timestamp-columns"><label class="field-label">UNIX TIMESTAMP<input id="timestamp-input" placeholder="e.g. 1735689600"></label><label class="field-label">UNIT<select id="timestamp-unit"><option value="s">Seconds</option><option value="ms">Milliseconds</option></select></label></div><div class="actions"><button class="primary-btn" id="ts-to-date">Convert to date</button></div><label class="field-label">DATE AND TIME<input id="date-input" type="datetime-local"></label><div class="actions"><button class="secondary-btn" id="date-to-ts">Convert to timestamp</button></div><div id="timestamp-result" class="conversion-list"></div><div id="timestamp-error" class="error-msg"></div></div>`;
      break;
    case 'markdown':
      body = `<div class="work-card markdown-work"><div class="md-pane">${input('MARKDOWN', 'md-input', '# A little note\n\nWrite **Markdown** here.\n\n- Keep it simple\n- Make it useful')}<button class="copy-btn" data-copy="md-input">Copy source</button><button class="secondary-btn" id="md-clear">Clear</button></div><div class="md-pane"><div class="result-label">LIVE PREVIEW</div><div id="md-preview" class="md-preview"></div></div></div>`;
      break;
    case 'case':
      body = `<div class="work-card">${input('YOUR TEXT', 'case-input', 'Type or paste text…')}<div class="case-grid">${[
        ['upper', 'UPPERCASE'],
        ['lower', 'lowercase'],
        ['title', 'Title Case'],
        ['sentence', 'Sentence case'],
        ['camel', 'camelCase'],
        ['pascal', 'PascalCase'],
        ['snake', 'snake_case'],
        ['kebab', 'kebab-case'],
      ]
        .map(
          ([k, n]) =>
            `<div class="case-result"><span>${n}</span><code id="case-${k}">—</code><button class="copy-btn" data-copy="case-${k}">Copy</button></div>`,
        )
        .join('')}</div></div>`;
      break;
  }
  return `<div class="workspace-heading"><button class="back-link" data-page="all">← All tools</button><div class="workspace-title">${icon(t)}<div><div class="section-kicker">${t[4]} UTILITY</div><h1>${t[1]}<span class="period">.</span></h1><p>${t[2]}</p></div><button class="favorite-large ${favorites.includes(id) ? 'is-fav' : ''}" data-favorite="${id}">${favorites.includes(id) ? '★' : '☆'}</button></div></div><div class="workspace-content">${body}</div>`;
}
