import {
  tools,
  analyzeText,
  formatJSON,
  makePassword,
  base64,
  convertCase,
  hexToRgb,
  rgbToHsl,
} from './logic.js';
import {
  formatMarkup,
  formatStylesheet,
  minifyJavaScript,
  testRegex,
  diffLines,
  decodeJwt,
  encodeHtmlEntities,
  decodeHtmlEntities,
  convertBase,
} from './advanced.js';
import './style.css';
const $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
const readStore = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
let active = 'home',
  query = '',
  category = 'All',
  dark = localStorage.theme !== 'light',
  favorites = readStore('localStorage.favorites', readStore('favorites', [])),
  recent = readStore('recent', []),
  history = readStore('history', []),
  snippets = readStore('snippets', []),
  usage = readStore('usage', {}),
  dashboardSections = readStore('dashboardSections', ['favorites', 'recent', 'usage']);
recent = recent.map((item) => (typeof item === 'string' ? { id: item, at: 0 } : item));
const icon = (t) => `<span class="tool-icon icon-${t.id}">${t[3]}</span>`;
function nav() {
  const items = [
    ['home', '⌂', 'Overview'],
    ['all', '▦', 'All tools'],
    ['favorites', '☆', 'Favorites'],
    ['snippets', '✎', 'Snippets'],
    ['history', '◷', 'History'],
  ];
  return `<aside class="sidebar"><a class="brand" href="#home"><span class="brand-mark">d<span>.</span></span><span>devdaily<span class="brand-sub">TOOLKIT</span></span></a><div class="workspace"><span class="workspace-dot"></span>Personal workspace<span class="chev">⌄</span></div><div class="nav-label">WORKSPACE</div><nav>${items.map(([id, ico, n]) => `<button class="nav-item ${active === id ? 'selected' : ''}" data-page="${id}"><span class="nav-ico">${ico}</span>${n}${id === 'favorites' ? `<span class="nav-count">${favorites.length}</span>` : ''}</button>`).join('')}</nav><div class="nav-label tools-label">YOUR TOOLS <button class="tiny-add" data-page="all">+</button></div><nav>${tools
    .slice(0, 5)
    .map(
      (t) =>
        `<button class="nav-item ${active === t[0] ? 'selected' : ''}" data-page="${t[0]}">${icon(t)}${t[1]}</button>`,
    )
    .join(
      '',
    )}</nav><div class="sidebar-bottom"><div class="sidebar-tip"><span class="tip-spark">✳</span><p>A little better<br>every day.</p><span class="tip-caption">YOUR DAILY TOOLKIT</span></div><button class="profile"><span class="avatar">D</span><span class="profile-copy">Deepak Kanyal<small>Free workspace</small></span><span class="more">···</span></button></div></aside>`;
}
function card(t) {
  return `<article class="tool-card" data-tool="${t[0]}"><button class="card-fav ${favorites.includes(t[0]) ? 'is-fav' : ''}" data-favorite="${t[0]}" aria-label="Toggle favorite">${favorites.includes(t[0]) ? '★' : '☆'}</button><button class="card-open" data-page="${t[0]}">${icon(t)}<span class="card-category">${t[4]}</span><h3>${t[1]}</h3><p>${t[2]}</p><span class="card-arrow">↗</span></button></article>`;
}
function home() {
  const picks = tools.filter((t) => ['json', 'password', 'text', 'uuid'].includes(t[0]));
  return `<div class="welcome"><div><div class="eyebrow"><span class="live-dot"></span> YOUR WORKSPACE, IN FLOW</div><h1>Make room for<br><span>the good work.</span></h1><p class="welcome-copy">The small tools that keep your day moving.<br>Everything you need, right where you need it.</p><button class="primary-btn" data-page="all">Explore your toolkit <span>↗</span></button></div><div class="hero-art"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="art-center"><span>{ }</span><small>DEVDAILY</small></div><div class="float-chip chip-a">✳ <span>Focus</span></div><div class="float-chip chip-b">⌘ <span>Build</span></div><div class="float-chip chip-c">◈ <span>Repeat</span></div><div class="art-caption">A calmer way to get things done <span>·</span> EST. 2024</div></div></div><div class="section-head"><div><div class="section-kicker">YOUR DAILY STARTING POINT</div><h2>Right at your fingertips<span class="period">.</span></h2></div><button class="text-link" data-page="all">View all tools <span>→</span></button></div><div class="dashboard-tools"><div class="filter-row">${['All', ...new Set(tools.map((t) => t[4]))].map((name) => `<button class="filter-chip" data-home-category="${name}" aria-pressed="${name === category}">${name}</button>`).join('')}</div><div class="tool-grid">${(category === 'All' ? picks : tools.filter((t) => t[4] === category).slice(0, 4)).map(card).join('')}</div></div><div class="usage-strip">${dashboardSections.includes('usage') ? `<div class="usage-stat"><strong>${Object.values(usage).reduce((sum, value) => sum + value, 0)}</strong> tool visits</div><div class="usage-stat"><strong>${Object.keys(usage).length}</strong> tools explored</div>` : ''}<button class="filter-chip" data-page="settings">Customize dashboard</button></div><div class="lower-grid"><section class="recent-panel"><div class="panel-head"><div><div class="section-kicker">PICK UP WHERE YOU LEFT OFF</div><h2>Recently used</h2></div><span class="panel-glyph">◷</span></div>${
    recent.length
      ? `<div class="recent-list">${recent
          .slice(0, 4)
          .map((item) => {
            const t = tools.find((x) => x[0] === (item.id || item));
            return t
              ? `<button class="recent-item" data-page="${t[0]}">${icon(t)}<span>${t[1]}<small>${item.at ? new Date(item.at).toLocaleString() : 'Recently used'}</small></span><span class="recent-arrow">↗</span></button>`
              : '';
          })
          .join('')}</div>`
      : `<div class="empty-recent"><span class="empty-icon">◷</span><span>Your recent tools will show up here.</span><button data-page="all">Find a tool →</button></div>`
  }</section><section class="note-panel"><div class="note-orb">✳</div><div class="section-kicker">A NOTE TO SELF</div><h2>Small things,<br>done thoughtfully.</h2><p>Good tools get out of your way and let you get back to what matters.</p><span class="note-sign">— the DevDaily principle</span></section></div>`;
}
function directory() {
  let arr = tools.filter(
    (t) =>
      (t[1] + ' ' + t[2] + ' ' + t[4]).toLowerCase().includes(query.toLowerCase()) &&
      (category === 'All' || category === 'Pinned'
        ? category === 'Pinned'
          ? favorites.includes(t[0])
          : true
        : t[4] === category),
  );
  return `<div class="page-intro"><div><div class="section-kicker">THE WHOLE TOOLBOX</div><h1>All tools<span class="period">.</span></h1><p>Small, considered utilities for the everyday work of building.</p></div><div class="tool-count">${arr.length.toString().padStart(2, '0')} <span>TOOLS</span></div></div><div class="directory-search">⌕ <input id="directory-query" placeholder="Filter tools by name or category…" value="${esc(query)}"><kbd>⌘ K</kbd></div><div class="filter-row">${['All', ...new Set(tools.map((t) => t[4]))].map((name) => `<button class="filter-chip" data-category="${name}" aria-pressed="${name === category}">${name}</button>`).join('')}<button class="filter-chip" data-category="Pinned" aria-pressed="${category === 'Pinned'}">☆ Pinned (${favorites.length})</button></div><div class="tool-grid directory-grid">${arr.length ? arr.map(card).join('') : '<div class="empty-results">No tools match that search. Try another term.</div>'}</div>`;
}
function favoritesPage() {
  const arr = tools.filter((t) => favorites.includes(t[0]));
  return `<div class="page-intro"><div><div class="section-kicker">YOUR PERSONAL SHORTLIST</div><h1>Favorites<span class="period">.</span></h1><p>The tools you reach for most, all in one place.</p></div><div class="tool-count">${arr.length.toString().padStart(2, '0')} <span>SAVED</span></div></div>${arr.length ? `<div class="tool-grid directory-grid">${arr.map(card).join('')}</div>` : `<div class="favorites-empty"><span>☆</span><h2>Your toolkit, your way.</h2><p>Save the tools you use most and they’ll be waiting right here.</p><button class="primary-btn" data-page="all">Browse all tools <span>↗</span></button></div>`}`;
}
function historyPage() {
  return `<div class="page-intro"><div><div class="section-kicker">YOUR LOCAL ACTIVITY</div><h1>Tool history<span class="period">.</span></h1><p>Recent tools opened in this browser, newest first.</p></div><button class="secondary-btn" id="history-clear">Clear history</button></div>${
    history.length
      ? `<div class="history-list">${history
          .map((entry) => {
            const t = tools.find((tool) => tool[0] === entry.id);
            return t
              ? `<button class="history-item" data-page="${t[0]}">${icon(t)}<span class="history-item-copy"><strong>${t[1]}</strong><small>${new Date(entry.at).toLocaleString()}</small></span><span>↗</span></button>`
              : '';
          })
          .join('')}</div>`
      : '<div class="favorites-empty"><span>◷</span><h2>Your activity starts here.</h2><p>Tools you open will appear in this local history.</p></div>'
  }`;
}
function snippetsPage() {
  return `<div class="page-intro"><div><div class="section-kicker">YOUR PERSONAL LIBRARY</div><h1>Snippets<span class="period">.</span></h1><p>Keep small pieces of code and text close at hand. Stored in this browser.</p></div><span class="tool-count">${snippets.length.toString().padStart(2, '0')} <span>SAVED</span></span></div><div class="work-card"><div class="snippet-editor"><label class="field-label">SNIPPET TITLE<input id="snippet-title" placeholder="e.g. Fetch JSON"></label><label class="field-label">CONTENT<textarea id="snippet-content" placeholder="Paste code or text…"></textarea></label><button class="primary-btn" id="snippet-save">Save snippet</button></div><div class="snippet-list">${snippets.map((item) => `<article class="snippet-item"><div class="snippet-copy"><strong>${esc(item.title)}</strong><small>${new Date(item.at).toLocaleString()}</small><pre class="code-output">${esc(item.content)}</pre></div><button class="copy-btn" data-snippet-copy="${esc(item.id)}">Copy</button><button class="secondary-btn" data-snippet-delete="${esc(item.id)}">Delete</button></article>`).join('') || '<p class="tool-note">No snippets saved yet. Add a useful command, pattern, or note above.</p>'}</div></div>`;
}
function settingsPage() {
  return `<div class="page-intro"><div><div class="section-kicker">MAKE THIS SPACE YOURS</div><h1>Preferences<span class="period">.</span></h1><p>Choose what appears on your dashboard and manage local data.</p></div></div><div class="work-card"><h2>Dashboard sections</h2><div class="section-toggles">${[
    ['usage', 'Usage statistics'],
    ['recent', 'Recent tools'],
    ['favorites', 'Pinned tools'],
  ]
    .map(
      ([id, label]) =>
        `<label><input type="checkbox" data-section="${id}" ${dashboardSections.includes(id) ? 'checked' : ''}> ${label}</label>`,
    )
    .join(
      '',
    )}</div><div class="actions"><button class="primary-btn" id="settings-save">Save dashboard</button><button class="secondary-btn" id="prefs-export">Export preferences</button><label class="secondary-btn import-label">Import preferences<input type="file" id="prefs-import" accept="application/json" hidden></label></div><p class="tool-note">Preferences and activity remain in this browser. Import replaces the saved preferences on this device.</p></div>`;
}
function input(label, id, placeholder = '', value = '') {
  return `<label class="field-label">${label}<textarea id="${id}" placeholder="${placeholder}">${value}</textarea></label>`;
}
function workspace(id) {
  const t = tools.find((x) => x[0] === id);
  if (!t) return home();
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
      body = `<div class="work-card"><div class="regex-controls"><label class="field-label">PATTERN<input id="regex-pattern" placeholder="e.g. \b\w+\b"></label><label class="field-label">FLAGS<input id="regex-flags" value="g" maxlength="6" aria-label="Regular expression flags"></label></div>${input('TEST TEXT', 'regex-text', 'Enter text to match against…')}<div class="actions"><button class="secondary-btn" id="regex-clear">Clear</button></div><div id="regex-error" class="error-msg" role="status"></div><div class="result-label">MATCHES <span id="regex-count">0</span></div><div id="regex-results" class="conversion-list"></div></div>`;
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
function render() {
  document.body.classList.toggle('light', !dark);
  let page =
    active === 'home'
      ? home()
      : active === 'all'
        ? directory()
        : active === 'favorites'
          ? favoritesPage()
          : active === 'history'
            ? historyPage()
            : active === 'snippets'
              ? snippetsPage()
              : active === 'settings'
                ? settingsPage()
                : workspace(active);
  if (active === 'home') {
    if (!dashboardSections.includes('recent'))
      page = page.replace(/<section class="recent-panel">[\s\S]*?<\/section>/, '');
    if (dashboardSections.includes('favorites')) {
      const pinned = tools.filter((tool) => favorites.includes(tool[0]));
      if (pinned.length)
        page = page.replace(
          '<div class="lower-grid">',
          `<section class="dashboard-tools"><div class="section-head"><div><div class="section-kicker">YOUR PINNED UTILITIES</div><h2>Favorites<span class="period">.</span></h2></div><button class="text-link" data-page="favorites">Manage <span>→</span></button></div><div class="tool-grid">${pinned.slice(0, 4).map(card).join('')}</div></section><div class="lower-grid">`,
        );
    }
  }
  $('#app').innerHTML =
    `${nav()}<main class="main"><header class="topbar"><div class="breadcrumb"><span>WORKSPACE</span><b>/</b> ${active === 'home' ? 'Overview' : active === 'all' ? 'All tools' : active === 'favorites' ? 'Favorites' : active === 'history' ? 'History' : active === 'snippets' ? 'Snippets' : active === 'settings' ? 'Preferences' : tools.find((x) => x[0] === active)?.[1]}</div><div class="top-actions"><button class="icon-button search-trigger" id="search-trigger"><span>⌕</span> Search tools <kbd>⌘ K</kbd></button><button class="icon-button theme-toggle" id="theme-toggle" aria-label="Toggle theme">${dark ? '☼' : '☾'}</button><span class="top-avatar">D</span></div></header><section class="content">${page}<footer class="footer"><span>© 2024 DEVDaily TOOLKIT</span><span>MADE FOR THE EVERYDAY <b>✳</b></span><span>LOCAL BY DESIGN · PRIVATE BY DEFAULT</span></footer></section></main><div id="toast" class="toast"></div><div class="search-modal" id="search-modal"><div class="search-box"><span>⌕</span><input id="global-search" placeholder="Find a tool…"><kbd>ESC</kbd><div id="search-results"></div></div></div>`;
  bind();
  if (active === 'text') updateText();
  if (active === 'password') updateStrength();
  if (active === 'color') updateColor();
  if (active === 'markdown') updateMarkdown();
  if (active === 'case') updateCase();
  if (active === 'timestamp') $('#now-time').textContent = new Date().toLocaleString();
}
function toast(s) {
  const el = $('#toast');
  el.textContent = s;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 1800);
}
async function copy(id) {
  const v = document.getElementById(id)?.value ?? document.getElementById(id)?.textContent;
  if (!v) return toast('Nothing to copy');
  try {
    await navigator.clipboard.writeText(v);
    toast('Copied to clipboard');
  } catch {
    toast('Clipboard unavailable');
  }
}
function updateText() {
  const s = $('#text-input')?.value || '',
    x = analyzeText(s);
  $('#text-stats').innerHTML = [
    ['Characters', x.characters],
    ['Words', x.words],
    ['Sentences', x.sentences],
    ['Paragraphs', x.paragraphs],
    ['Reading time', `${x.minutes} min`],
    ['Lines', x.lines],
  ]
    .map(([a, b]) => `<div class="stat-tile"><span>${a}</span><strong>${b}</strong></div>`)
    .join('');
}
function updateStrength() {
  const n = +($('#password-length')?.value || 20),
    types = ['upper', 'lower', 'numbers', 'symbols'].filter((k) => $('#pw-' + k)?.checked).length,
    score = Math.min(4, Math.floor((n * types) / 28) + 1),
    labels = ['', 'Fair', 'Good', 'Strong', 'Excellent'];
  $('#strength-bars').innerHTML = [1, 2, 3, 4]
    .map((i) => `<i class="${i <= score ? 'lit' : ''}"></i>`)
    .join('');
  $('#strength-label').textContent = labels[score];
}
function updateColor() {
  try {
    const rgb = hexToRgb($('#hex-input').value),
      hex =
        '#' +
        rgb
          .map((v) => v.toString(16).padStart(2, '0'))
          .join('')
          .toUpperCase(),
      hsl = rgbToHsl(rgb);
    $('#color-swatch').style.background = hex;
    $('#color-error').textContent = '';
    $('#color-results').innerHTML = [
      ['HEX', hex],
      ['RGB', `rgb(${rgb.join(', ')})`],
      ['HSL', `hsl(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%)`],
    ]
      .map(
        ([n, v]) =>
          `<div class="conversion-row"><span>${n}</span><code>${v}</code><button class="copy-btn" data-value="${v}">Copy</button></div>`,
      )
      .join('');
    $('#color-results')
      .querySelectorAll('[data-value]')
      .forEach(
        (b) =>
          (b.onclick = () =>
            navigator.clipboard
              .writeText(b.dataset.value)
              .then(() => toast('Copied to clipboard'))),
      );
  } catch (e) {
    $('#color-error').textContent = e.message;
  }
}
function updateMarkdown() {
  const s = $('#md-input')?.value || '';
  let html = esc(s)
    .replace(/^### (.*)$/gm, '<h3>$1</h3>')
    .replace(/^## (.*)$/gm, '<h2>$1</h2>')
    .replace(/^# (.*)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/^- (.*)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>\n?)+/gs, (m) => `<ul>${m}</ul>`)
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>');
  $('#md-preview').innerHTML =
    `<p>${html || '<span class="muted">Your preview will appear here…</span>'}</p>`;
}
function updateCase() {
  const s = $('#case-input')?.value || '';
  for (const k of ['upper', 'lower', 'title', 'sentence', 'camel', 'pascal', 'snake', 'kebab'])
    $('#case-' + k).textContent = s ? convertCase(s, k) : '—';
}
function recordVisit(id) {
  const entry = { id, at: Date.now() };
  recent = [entry, ...recent.filter((item) => (item.id || item) !== id)].slice(0, 8);
  history = [entry, ...history].slice(0, 200);
  usage[id] = (usage[id] || 0) + 1;
  localStorage.setItem('recent', JSON.stringify(recent));
  localStorage.setItem('history', JSON.stringify(history));
  localStorage.setItem('usage', JSON.stringify(usage));
}
function bind() {
  document.querySelectorAll('[data-category]').forEach(
    (button) =>
      (button.onclick = () => {
        category = button.dataset.category;
        render();
      }),
  );
  document.querySelectorAll('[data-home-category]').forEach(
    (button) =>
      (button.onclick = () => {
        category = button.dataset.homeCategory;
        render();
      }),
  );
  document.querySelectorAll('[data-page]').forEach(
    (b) =>
      (b.onclick = () => {
        active = b.dataset.page;
        query = '';
        if (tools.some((t) => t[0] === active)) {
          recordVisit(active);
        }
        render();
      }),
  );
  document.querySelectorAll('[data-favorite]').forEach(
    (b) =>
      (b.onclick = (e) => {
        e.stopPropagation();
        const id = b.dataset.favorite;
        favorites = favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id];
        localStorage.favorites = JSON.stringify(favorites);
        render();
      }),
  );
  document.querySelectorAll('[data-copy]').forEach((b) => (b.onclick = () => copy(b.dataset.copy)));
  $('#theme-toggle').onclick = () => {
    dark = !dark;
    localStorage.theme = dark ? 'dark' : 'light';
    render();
  };
  $('#search-trigger').onclick = openSearch;
  $('#global-search').oninput = (e) => searchResults(e.target.value);
  $('#search-modal').onclick = (e) => {
    if (e.target.id === 'search-modal') $('#search-modal').classList.remove('open');
  };
  const dir = $('#directory-query');
  if (dir)
    dir.oninput = (e) => {
      query = e.target.value;
      const pos = e.target.selectionStart;
      render();
      $('#directory-query').focus();
      $('#directory-query').setSelectionRange(pos, pos);
    };
  const ti = $('#text-input');
  if (ti) ti.oninput = updateText;
  const ji = $('#json-input');
  if (ji) {
    const run = (mode) => {
      try {
        $('#json-output').textContent = formatJSON(ji.value, mode === 'min');
        $('#json-error').textContent = mode === 'validate' ? 'Valid JSON ✓' : '';
      } catch (e) {
        $('#json-error').textContent = e.message;
        $('#json-output').textContent = '';
      }
    };
    $('#json-format').onclick = () => run('pretty');
    $('#json-minify').onclick = () => run('min');
    $('#json-validate').onclick = () => run('validate');
    $('#json-clear').onclick = () => {
      ji.value = '';
      $('#json-output').textContent = 'Your formatted JSON will appear here.';
      $('#json-error').textContent = '';
    };
  }
  if ($('#password-length')) {
    const generate = () => {
      try {
        $('#password-result').textContent = makePassword(
          +$('#password-length').value,
          Object.fromEntries(
            ['upper', 'lower', 'numbers', 'symbols'].map((k) => [k, $('#pw-' + k).checked]),
          ),
        );
        updateStrength();
      } catch (e) {
        toast(e.message);
      }
    };
    $('#generate-password').onclick = generate;
    $('#password-length').oninput = (e) => {
      $('#length-value').textContent = e.target.value;
      updateStrength();
    };
    ['upper', 'lower', 'numbers', 'symbols'].forEach(
      (k) => ($('#pw-' + k).onchange = updateStrength),
    );
  }
  if ($('#base-input')) {
    const run = (dec) => {
      try {
        $('#base-output').textContent = base64($('#base-input').value, dec);
        $('#base-error').textContent = '';
      } catch (e) {
        $('#base-output').textContent = '';
        $('#base-error').textContent = 'Invalid input: ' + e.message;
      }
    };
    $('#base-encode').onclick = () => run(false);
    $('#base-decode').onclick = () => run(true);
    $('#base-clear').onclick = () => {
      $('#base-input').value = '';
      $('#base-output').textContent = 'Your result will appear here.';
      $('#base-error').textContent = '';
    };
  }
  if ($('#url-input')) {
    const run = (fn) => {
      try {
        $('#url-output').textContent = fn($('#url-input').value);
        $('#url-error').textContent = '';
      } catch (e) {
        $('#url-error').textContent = 'Invalid input: ' + e.message;
      }
    };
    $('#url-component').onclick = () => run(encodeURIComponent);
    $('#url-full').onclick = () => run(encodeURI);
    $('#url-decode').onclick = () => run(decodeURIComponent);
  }
  if ($('#uuid-count')) {
    const generate = () => {
      const count = +$('#uuid-count').value,
        up = $('#uuid-format').value === 'upper';
      $('#uuid-output').innerHTML = Array.from(
        { length: count },
        () =>
          `<div class="uuid-row"><code>${up ? crypto.randomUUID().toUpperCase() : crypto.randomUUID()}</code><button class="copy-btn" data-uuid="">Copy</button></div>`,
      ).join('');
      $('#uuid-output')
        .querySelectorAll('.uuid-row')
        .forEach((row) => {
          const b = row.querySelector('button');
          b.onclick = () =>
            navigator.clipboard
              .writeText(row.querySelector('code').textContent)
              .then(() => toast('UUID copied'));
        });
    };
    $('#uuid-generate').onclick = generate;
    generate();
  }
  if ($('#hex-input')) $('#hex-input').oninput = updateColor;
  if ($('#timestamp-input')) {
    $('#use-now').onclick = () => {
      $('#timestamp-input').value = Math.floor(
        Date.now() / ($('#timestamp-unit').value === 's' ? 1000 : 1),
      );
      $('#ts-to-date').click();
    };
    $('#ts-to-date').onclick = () => {
      const n = Number($('#timestamp-input').value);
      if (!Number.isFinite(n))
        return ($('#timestamp-error').textContent = 'Enter a valid numeric timestamp.');
      const d = new Date(n * ($('#timestamp-unit').value === 's' ? 1000 : 1));
      if (isNaN(d))
        return ($('#timestamp-error').textContent =
          'Timestamp is outside the supported date range.');
      $('#timestamp-error').textContent = '';
      $('#timestamp-result').innerHTML =
        `<div class="conversion-row"><span>LOCAL</span><code>${d.toLocaleString()}</code></div><div class="conversion-row"><span>UTC</span><code>${d.toUTCString()}</code></div><div class="conversion-row"><span>ISO 8601</span><code>${d.toISOString()}</code></div>`;
    };
    $('#date-to-ts').onclick = () => {
      const d = new Date($('#date-input').value);
      if (isNaN(d)) return ($('#timestamp-error').textContent = 'Choose a valid date and time.');
      const n = $('#timestamp-unit').value === 's' ? Math.floor(d.getTime() / 1000) : d.getTime();
      $('#timestamp-input').value = n;
      $('#timestamp-error').textContent = '';
      $('#timestamp-result').innerHTML =
        `<div class="conversion-row"><span>UNIX (${$('#timestamp-unit').value})</span><code>${n}</code></div><div class="conversion-row"><span>UTC</span><code>${d.toUTCString()}</code></div>`;
    };
  }
  const wireFormatter = (prefix, format) => {
    const source = $(`#${prefix}-input`);
    if (!source) return;
    const run = (compact) => {
      try {
        $(`#${prefix}-output`).textContent = format(source.value, compact);
        $(`#${prefix}-error`).textContent = '';
      } catch (error) {
        $(`#${prefix}-error`).textContent = error.message;
      }
    };
    $(`#${prefix}-format`).onclick = () => run(false);
    $(`#${prefix}-minify`).onclick = () => run(true);
    $(`#${prefix}-clear`).onclick = () => {
      source.value = '';
      $(`#${prefix}-output`).textContent = '';
      $(`#${prefix}-error`).textContent = '';
    };
  };
  wireFormatter('html', formatMarkup);
  wireFormatter('css', formatStylesheet);
  if ($('#jsmin-input')) {
    $('#jsmin-run').onclick = () => {
      try {
        $('#jsmin-output').textContent = minifyJavaScript($('#jsmin-input').value);
        $('#jsmin-error').textContent = '';
      } catch (error) {
        $('#jsmin-error').textContent = error.message;
      }
    };
    $('#jsmin-clear').onclick = () => {
      $('#jsmin-input').value = '';
      $('#jsmin-output').textContent = '';
      $('#jsmin-error').textContent = '';
    };
  }
  if ($('#regex-pattern')) {
    const run = () => {
      const result = testRegex(
        $('#regex-pattern').value,
        $('#regex-flags').value,
        $('#regex-text').value,
      );
      $('#regex-error').textContent = result.error;
      $('#regex-count').textContent = result.matches.length;
      $('#regex-results').innerHTML =
        result.matches
          .map(
            (m, i) =>
              `<div class="conversion-row"><span>${i + 1} · ${m.index}</span><code>${esc(m.value || '(empty match)')}</code></div>`,
          )
          .join('') || '<div class="tool-note">No matches yet.</div>';
    };
    ['regex-pattern', 'regex-flags', 'regex-text'].forEach((id) => ($('#' + id).oninput = run));
    $('#regex-clear').onclick = () => {
      ['regex-pattern', 'regex-text'].forEach((id) => ($('#' + id).value = ''));
      $('#regex-flags').value = 'g';
      run();
    };
    run();
  }
  if ($('#diff-left')) {
    const run = () => {
      try {
        $('#diff-error').textContent = '';
        $('#diff-output').innerHTML = diffLines($('#diff-left').value, $('#diff-right').value)
          .map(
            (line) =>
              `<div class="diff-line ${line.type}"><span>${line.type === 'added' ? '+' : line.type === 'removed' ? '−' : ' '}</span><code>${esc(line.text) || ' '}</code></div>`,
          )
          .join('');
      } catch (error) {
        $('#diff-error').textContent = error.message;
      }
    };
    $('#diff-left').oninput = run;
    $('#diff-right').oninput = run;
    $('#diff-clear').onclick = () => {
      $('#diff-left').value = '';
      $('#diff-right').value = '';
      run();
    };
    run();
  }
  if ($('#jwt-input')) {
    $('#jwt-decode').onclick = () => {
      try {
        const decoded = decodeJwt($('#jwt-input').value);
        $('#jwt-error').textContent = '';
        $('#jwt-warning').textContent = decoded.warning;
        $('#jwt-results').innerHTML = [
          ['HEADER', decoded.header],
          ['PAYLOAD', decoded.payload],
        ]
          .map(
            ([label, data]) =>
              `<section class="jwt-panel"><div class="result-label">${label}<button class="copy-btn" data-jwt-copy="${label.toLowerCase()}">Copy JSON</button></div><pre class="code-output">${esc(JSON.stringify(data, null, 2))}</pre></section>`,
          )
          .join('');
        $('#jwt-results')
          .querySelectorAll('[data-jwt-copy]')
          .forEach(
            (button) =>
              (button.onclick = () => {
                const data = button.dataset.jwtCopy === 'header' ? decoded.header : decoded.payload;
                navigator.clipboard
                  .writeText(JSON.stringify(data, null, 2))
                  .then(() => toast('Copied to clipboard'))
                  .catch(() => toast('Clipboard unavailable'));
              }),
          );
      } catch (error) {
        $('#jwt-error').textContent = error.message;
        $('#jwt-warning').textContent = '';
        $('#jwt-results').innerHTML = '';
      }
    };
    $('#jwt-clear').onclick = () => {
      $('#jwt-input').value = '';
      $('#jwt-error').textContent = '';
      $('#jwt-warning').textContent = '';
      $('#jwt-results').innerHTML = '';
    };
  }
  if ($('#entity-input')) {
    const run = (decode) => {
      try {
        $('#entity-output').textContent = decode
          ? decodeHtmlEntities($('#entity-input').value)
          : encodeHtmlEntities($('#entity-input').value);
        $('#entity-error').textContent = '';
      } catch (error) {
        $('#entity-error').textContent = error.message;
      }
    };
    $('#entity-encode').onclick = () => run(false);
    $('#entity-decode').onclick = () => run(true);
    $('#entity-clear').onclick = () => {
      $('#entity-input').value = '';
      $('#entity-output').textContent = '';
      $('#entity-error').textContent = '';
    };
  }
  if ($('#number-input')) {
    const run = () => {
      try {
        $('#number-output').textContent = convertBase(
          $('#number-input').value,
          $('#number-from').value,
          $('#number-to').value,
        );
        $('#number-error').textContent = '';
      } catch (error) {
        $('#number-output').textContent = '';
        $('#number-error').textContent = error.message;
      }
    };
    $('#number-convert').onclick = run;
    $('#number-clear').onclick = () => {
      $('#number-input').value = '';
      $('#number-output').textContent = '';
      $('#number-error').textContent = '';
    };
  }
  if ($('#history-clear'))
    $('#history-clear').onclick = () => {
      history = [];
      recent = [];
      localStorage.setItem('history', '[]');
      localStorage.setItem('recent', '[]');
      toast('History cleared');
      render();
    };
  if ($('#snippet-save'))
    $('#snippet-save').onclick = () => {
      const title = $('#snippet-title').value.trim(),
        content = $('#snippet-content').value;
      if (!title || !content) return toast('Add a title and snippet content');
      snippets = [{ id: crypto.randomUUID(), title, content, at: Date.now() }, ...snippets];
      localStorage.setItem('snippets', JSON.stringify(snippets));
      render();
      toast('Snippet saved');
    };
  document.querySelectorAll('[data-snippet-copy]').forEach(
    (button) =>
      (button.onclick = () => {
        const item = snippets.find((snippet) => snippet.id === button.dataset.snippetCopy);
        if (item)
          navigator.clipboard
            .writeText(item.content)
            .then(() => toast('Copied to clipboard'))
            .catch(() => toast('Clipboard unavailable'));
      }),
  );
  document.querySelectorAll('[data-snippet-delete]').forEach(
    (button) =>
      (button.onclick = () => {
        snippets = snippets.filter((item) => item.id !== button.dataset.snippetDelete);
        localStorage.setItem('snippets', JSON.stringify(snippets));
        render();
      }),
  );
  if ($('#settings-save'))
    $('#settings-save').onclick = () => {
      dashboardSections = [...document.querySelectorAll('[data-section]:checked')].map(
        (input) => input.dataset.section,
      );
      localStorage.setItem('dashboardSections', JSON.stringify(dashboardSections));
      render();
      toast('Dashboard updated');
    };
  if ($('#prefs-export'))
    $('#prefs-export').onclick = () => {
      const blob = new Blob(
          [
            JSON.stringify(
              {
                version: 1,
                favorites,
                recent,
                history,
                snippets,
                usage,
                dashboardSections,
                theme: dark ? 'dark' : 'light',
              },
              null,
              2,
            ),
          ],
          { type: 'application/json' },
        ),
        url = URL.createObjectURL(blob),
        link = document.createElement('a');
      link.href = url;
      link.download = 'devdaily-preferences.json';
      link.click();
      URL.revokeObjectURL(url);
      toast('Preferences exported');
    };
  if ($('#prefs-import'))
    $('#prefs-import').onchange = async (event) => {
      try {
        const data = JSON.parse(await event.target.files[0].text());
        if (
          !data ||
          data.version !== 1 ||
          !Array.isArray(data.favorites) ||
          !Array.isArray(data.snippets)
        )
          throw new Error('Unsupported preferences file');
        for (const key of [
          'favorites',
          'recent',
          'history',
          'snippets',
          'usage',
          'dashboardSections',
        ])
          if (data[key] !== undefined) localStorage.setItem(key, JSON.stringify(data[key]));
        if (data.theme) localStorage.setItem('theme', data.theme);
        location.reload();
      } catch (error) {
        toast(error.message);
      }
    };
  if ($('#md-input')) {
    $('#md-input').oninput = updateMarkdown;
    $('#md-clear').onclick = () => {
      $('#md-input').value = '';
      updateMarkdown();
    };
  }
  if ($('#case-input')) $('#case-input').oninput = updateCase;
}
function openSearch() {
  $('#search-modal').classList.add('open');
  $('#global-search').value = '';
  searchResults('');
  setTimeout(() => $('#global-search').focus(), 20);
}
function searchResults(s) {
  const actions = [
    ['home', 'Overview', 'Go to workspace home'],
    ['all', 'All tools', 'Browse the full directory'],
    ['favorites', 'Favorites', 'Open pinned utilities'],
    ['snippets', 'Snippets', 'Open saved snippets'],
    ['history', 'History', 'View recent tool activity'],
    ['settings', 'Preferences', 'Customize and export preferences'],
  ].filter(
    (item) =>
      item[1].toLowerCase().includes(s.toLowerCase()) ||
      item[2].toLowerCase().includes(s.toLowerCase()),
  );
  const a = tools.filter((t) =>
    (t[1] + ' ' + t[2] + ' ' + t[4]).toLowerCase().includes(s.toLowerCase()),
  );
  $('#search-results').innerHTML =
    [
      ...actions.map(
        (item) =>
          `<button class="search-result" data-search-page="${item[0]}"><span class="tool-icon">⌘</span><span>${item[1]}<small>${item[2]}</small></span><kbd>↵</kbd></button>`,
      ),
      ...a.map(
        (t) =>
          `<button class="search-result" data-search-page="${t[0]}">${icon(t)}<span>${t[1]}<small>${t[2]}</small></span><kbd>↵</kbd></button>`,
      ),
    ].join('') || '<div class="no-search">No tools found</div>';
  $('#search-results')
    .querySelectorAll('[data-search-page]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          active = b.dataset.searchPage;
          recordVisit(active);
          render();
        }),
    );
}
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openSearch();
  }
  if (e.key === 'Escape') $('#search-modal')?.classList.remove('open');
});
render();
