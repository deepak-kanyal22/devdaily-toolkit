import {
  chmodFromOctal,
  chmodFromSymbolic,
  fileToDataUri,
  generateMockJson,
  makeMarkdownTable,
  optimizeSvg,
  parseWebhookPayload,
  searchHttpStatuses,
} from './developer.js';

const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char],
  );
const downloadText = (filename, content, type = 'text/plain;charset=utf-8') => {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
const notify = (message) => {
  const toast = $('#toast');
  if (toast) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 1800);
  }
};
const report = (id, action) => {
  try {
    action();
    $(`#${id}-error`).textContent = '';
  } catch (error) {
    $(`#${id}-error`).textContent = error.message;
  }
};

function bindLazyUtility(loader, initialize) {
  const workspace = $('.expansion-workspace');
  workspace?.setAttribute('aria-busy', 'true');
  workspace?.querySelectorAll('button,input,textarea,select').forEach((control) => {
    control.disabled = true;
  });
  loader
    .then((module) => initialize(module))
    .catch((error) => notify(error.message))
    .finally(() => {
      workspace?.removeAttribute('aria-busy');
      workspace?.querySelectorAll('button,input,textarea,select').forEach((control) => {
        control.disabled = false;
      });
    });
}

export function bindExpansion(id) {
  if (id === 'sql') bindLazyUtility(import('./sql.js'), ({ formatSql }) => bindSql(formatSql));
  if (id === 'cron')
    bindLazyUtility(import('./cron.js'), ({ nextCronOccurrences, validateCron }) =>
      bindCron(nextCronOccurrences, validateCron),
    );
  if (id === 'http') bindHttp();
  if (id === 'table') bindTable();
  if (id === 'svg') bindSvg();
  if (id === 'chmod') bindChmod();
  if (id === 'mockjson') bindMockJson();
  if (id === 'datauri') bindDataUri();
  if (id === 'webhook') bindWebhook();
  if (id === 'schema')
    bindLazyUtility(import('./schema.js'), ({ validateJsonSchema }) =>
      bindSchema(validateJsonSchema),
    );
}

function bindSql(formatSql) {
  const run = (compact) =>
    report('sql', () => {
      $('#sql-output').textContent = formatSql($('#sql-input').value, compact);
    });
  $('#sql-format').onclick = () => run(false);
  $('#sql-minify').onclick = () => run(true);
  $('#sql-clear').onclick = () => {
    $('#sql-input').value = '';
    $('#sql-output').textContent = '';
    $('#sql-error').textContent = '';
  };
}

function bindCron(nextCronOccurrences, validateCron) {
  const ids = ['minute', 'hour', 'dom', 'month', 'dow'];
  const expressionFromFields = () => ids.map((id) => $(`#cron-${id}`).value.trim()).join(' ');
  const setExpression = (expression) => {
    const values = expression.split(/\s+/);
    if (values.length !== 5) return false;
    ids.forEach((id, index) => {
      $(`#cron-${id}`).value = values[index];
    });
    $('#cron-expression').value = values.join(' ');
    return true;
  };
  ids.forEach(
    (id) =>
      ($(`#cron-${id}`).oninput = () => {
        $('#cron-preset').value = 'custom';
        $('#cron-expression').value = expressionFromFields();
      }),
  );
  $('#cron-preset').onchange = () => {
    if ($('#cron-preset').value !== 'custom') $('#cron-apply').click();
  };
  $('#cron-apply').onclick = () => {
    let expression = $('#cron-preset').value;
    if (expression === 'daily-time') {
      const [hour, minute] = $('#cron-time').value.split(':');
      expression = `${Number(minute)} ${Number(hour)} * * *`;
    }
    if (expression !== 'custom') setExpression(expression);
  };
  $('#cron-expression').oninput = () => {
    const expression = $('#cron-expression').value.trim();
    if (expression.split(/\s+/).length === 5)
      ids.forEach((id, index) => {
        $(`#cron-${id}`).value = expression.split(/\s+/)[index];
      });
    $('#cron-preset').value = 'custom';
  };
  $('#cron-check').onclick = () => {
    try {
      const expression = $('#cron-expression').value.trim();
      validateCron(expression);
      const occurrences = nextCronOccurrences(expression, 5);
      $('#cron-error').textContent = '';
      $('#cron-result').innerHTML =
        `<div class="cron-success">Valid five-field expression. Times shown in UTC.</div>${occurrences.map((date, index) => `<div class="conversion-row"><span>${index + 1}</span><code>${date.toISOString().replace('T', ' ').replace('.000Z', ' UTC')}</code></div>`).join('')}`;
    } catch (error) {
      $('#cron-error').textContent = error.message;
      $('#cron-result').innerHTML = '';
    }
  };
  $('#cron-reset').onclick = () => {
    setExpression('* * * * *');
    $('#cron-preset').value = 'custom';
    $('#cron-error').textContent = '';
    $('#cron-check').click();
  };
  $('#cron-check').click();
}

function bindHttp() {
  const render = () => {
    const results = searchHttpStatuses($('#http-query').value, $('#http-category').value);
    $('#http-count').textContent = `${results.length} STATUS CODES`;
    $('#http-results').innerHTML =
      results
        .map(
          (status) =>
            `<article class="http-status-card"><div class="http-card-head"><strong>${status.code}</strong><span class="http-category">${status.category}</span><button class="copy-btn" data-http-copy="${status.code}" aria-label="Copy ${status.code}">Copy code</button></div><h3>${escapeHtml(status.phrase)}</h3><p>${escapeHtml(status.description)}</p><small>WHEN TO USE</small><p>${escapeHtml(status.example)}</p></article>`,
        )
        .join('') || '<div class="empty-results">No status codes match that search.</div>';
    $('#http-results')
      .querySelectorAll('[data-http-copy]')
      .forEach((button) => {
        button.onclick = () =>
          navigator.clipboard
            .writeText(button.dataset.httpCopy)
            .then(() => notify('Status code copied'))
            .catch(() => notify('Clipboard unavailable'));
      });
  };
  $('#http-query').oninput = render;
  $('#http-category').onchange = render;
  $('#http-clear').onclick = () => {
    $('#http-query').value = '';
    $('#http-category').value = 'All';
    render();
  };
  render();
}

let tableRows = 3;
let tableColumns = 3;
let tableAlignments = [];
let tableData = [];
function bindTable() {
  tableRows = 3;
  tableColumns = 3;
  tableAlignments = Array(tableColumns).fill('left');
  tableData = [
    Array.from({ length: tableColumns }, (_, index) => `Column ${index + 1}`),
    ...Array.from({ length: tableRows }, () => Array(tableColumns).fill('')),
  ];
  const renderEditor = () => {
    const editor = $('#table-editor');
    editor.innerHTML = `<thead><tr>${Array.from({ length: tableColumns }, (_, column) => `<th><input aria-label="Column ${column + 1} heading" data-table-row="0" data-table-column="${column}" value="${escapeHtml(tableData[0]?.[column] ?? `Column ${column + 1}`)}"></th>`).join('')}</tr></thead><tbody>${Array.from({ length: tableRows }, (_, row) => `<tr>${Array.from({ length: tableColumns }, (_, column) => `<td><input aria-label="Row ${row + 1} column ${column + 1}" data-table-row="${row + 1}" data-table-column="${column}" value="${escapeHtml(tableData[row + 1]?.[column] ?? '')}"></td>`).join('')}</tr>`).join('')}</tbody>`;
    $('#table-alignments').innerHTML = tableAlignments
      .map(
        (alignment, index) =>
          `<label>Column ${index + 1}<select data-table-alignment="${index}" aria-label="Column ${index + 1} alignment"><option value="left" ${alignment === 'left' ? 'selected' : ''}>Left</option><option value="center" ${alignment === 'center' ? 'selected' : ''}>Center</option><option value="right" ${alignment === 'right' ? 'selected' : ''}>Right</option></select></label>`,
      )
      .join('');
    editor.querySelectorAll('input').forEach((input) => input.addEventListener('input', update));
    $('#table-alignments')
      .querySelectorAll('select')
      .forEach(
        (select) =>
          (select.onchange = () => {
            tableAlignments[Number(select.dataset.tableAlignment)] = select.value;
            update();
          }),
      );
    update();
  };
  const update = () => {
    const cells = Array.from({ length: tableRows + 1 }, (_, row) =>
      Array.from(
        { length: tableColumns },
        (_, column) =>
          $('#table-editor').querySelector(
            `[data-table-row="${row}"][data-table-column="${column}"]`,
          )?.value ?? '',
      ),
    );
    tableData = cells;
    const markdown = makeMarkdownTable(cells[0], cells.slice(1), tableAlignments);
    $('#table-output').textContent = markdown;
    const alignmentStyle = (alignment) =>
      alignment === 'center'
        ? 'text-align:center'
        : alignment === 'right'
          ? 'text-align:right'
          : 'text-align:left';
    $('#table-preview').innerHTML =
      `<table><thead><tr>${cells[0].map((cell, index) => `<th style="${alignmentStyle(tableAlignments[index])}">${escapeHtml(cell)}</th>`).join('')}</tr></thead><tbody>${cells
        .slice(1)
        .map(
          (row) =>
            `<tr>${row.map((cell, index) => `<td style="${alignmentStyle(tableAlignments[index])}">${escapeHtml(cell)}</td>`).join('')}</tr>`,
        )
        .join('')}</tbody></table>`;
  };
  $('#table-add-row').onclick = () => {
    update();
    if (tableRows < 100) {
      tableRows += 1;
      tableData.push(Array(tableColumns).fill(''));
    }
    renderEditor();
  };
  $('#table-remove-row').onclick = () => {
    update();
    if (tableRows > 1) {
      tableRows -= 1;
      tableData.pop();
    }
    renderEditor();
  };
  $('#table-add-column').onclick = () => {
    update();
    if (tableColumns < 12) {
      tableColumns += 1;
      tableData.forEach((row, index) => row.push(index === 0 ? `Column ${tableColumns}` : ''));
      tableAlignments.push('left');
    }
    renderEditor();
  };
  $('#table-remove-column').onclick = () => {
    update();
    if (tableColumns > 1) {
      tableColumns -= 1;
      tableData.forEach((row) => row.pop());
      tableAlignments.pop();
    }
    renderEditor();
  };
  $('#table-clear').onclick = () => {
    tableRows = 3;
    tableColumns = 3;
    tableAlignments = Array(3).fill('left');
    tableData = [
      ['Column 1', 'Column 2', 'Column 3'],
      ...Array.from({ length: 3 }, () => Array(3).fill('')),
    ];
    renderEditor();
  };
  renderEditor();
}

let lastOptimizedSvg = '';
let svgPreviewUrl = '';
function bindSvg() {
  const optimize = () =>
    report('svg', () => {
      const original = $('#svg-input').value;
      const result = optimizeSvg(original);
      lastOptimizedSvg = result.svg;
      $('#svg-output').textContent = result.svg;
      $('#svg-metrics').innerHTML =
        `<div class="usage-stat"><strong>${result.originalBytes.toLocaleString()}</strong> original bytes</div><div class="usage-stat"><strong>${result.optimizedBytes.toLocaleString()}</strong> optimized bytes</div><div class="usage-stat"><strong>${Math.abs(result.reduction).toFixed(1)}%</strong> ${result.reduction >= 0 ? 'smaller' : 'larger after sanitizing'}</div>`;
      if (svgPreviewUrl) URL.revokeObjectURL(svgPreviewUrl);
      svgPreviewUrl = URL.createObjectURL(new Blob([result.svg], { type: 'image/svg+xml' }));
      $('#svg-preview').src = svgPreviewUrl;
      $('#svg-preview').hidden = false;
    });
  $('#svg-optimize').onclick = optimize;
  $('#svg-file').onchange = async (event) => {
    try {
      const file = event.target.files[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) throw new Error('SVG files must be 5 MB or smaller.');
      $('#svg-input').value = await file.text();
      optimize();
    } catch (error) {
      $('#svg-error').textContent = error.message;
    }
  };
  $('#svg-download').onclick = () => {
    if (lastOptimizedSvg) downloadText('optimized.svg', lastOptimizedSvg, 'image/svg+xml');
    else notify('Optimize an SVG first');
  };
  $('#svg-clear').onclick = () => {
    $('#svg-input').value = '';
    $('#svg-output').textContent = '';
    $('#svg-error').textContent = '';
    $('#svg-metrics').innerHTML = '';
    $('#svg-preview').hidden = true;
    if (svgPreviewUrl) URL.revokeObjectURL(svgPreviewUrl);
    lastOptimizedSvg = '';
  };
}

function bindChmod() {
  const apply = (result) => {
    $('#chmod-octal').value = result.octal;
    $('#chmod-symbolic').value = result.symbolic;
    $('#chmod-result').innerHTML =
      `<div class="chmod-value"><span>OCTAL</span><strong>${result.octal}</strong><span>SYMBOLIC</span><strong>${result.symbolic}</strong></div><code>${result.command}</code>`;
    ['owner', 'group', 'other'].forEach((group, index) =>
      ['r', 'w', 'x'].forEach((bit, bitIndex) => {
        $(`[data-chmod-group="${group}"][data-chmod-bit="${bit}"]`).checked = Boolean(
          result.groups[index].includes(['read', 'write', 'execute'][bitIndex]),
        );
      }),
    );
    $('#chmod-error').textContent = '';
  };
  const fromControls = () => {
    const digits = ['owner', 'group', 'other']
      .map((group) =>
        ['r', 'w', 'x'].reduce(
          (value, bit, index) =>
            value +
            ($(`[data-chmod-group="${group}"][data-chmod-bit="${bit}"]`).checked
              ? [4, 2, 1][index]
              : 0),
          0,
        ),
      )
      .join('');
    apply(chmodFromOctal(digits));
  };
  $('#chmod-groups')
    .querySelectorAll('input')
    .forEach((checkbox) => (checkbox.onchange = fromControls));
  $('#chmod-octal').onchange = () => {
    try {
      apply(chmodFromOctal($('#chmod-octal').value));
    } catch (error) {
      $('#chmod-error').textContent = error.message;
    }
  };
  $('#chmod-symbolic').onchange = () => {
    try {
      apply(chmodFromSymbolic($('#chmod-symbolic').value));
    } catch (error) {
      $('#chmod-error').textContent = error.message;
    }
  };
  $('#chmod-copy').onclick = () =>
    navigator.clipboard
      .writeText($('#chmod-result code').textContent)
      .then(() => notify('chmod command copied'))
      .catch(() => notify('Clipboard unavailable'));
  $('#chmod-reset').onclick = () => apply(chmodFromOctal('644'));
  apply(chmodFromOctal('644'));
}

const MOCK_PRESETS = {
  users: {
    id: 'uuid',
    name: 'name',
    email: 'email',
    active: 'boolean',
    joined: 'date',
    address: 'address',
  },
  products: { id: 'number', name: 'string', price: 'number', available: 'boolean', url: 'url' },
  orders: {
    id: 'uuid',
    customer: { name: 'name', email: 'email' },
    total: 'number',
    paid: 'boolean',
    createdAt: 'date',
    items: [{ sku: 'string', quantity: 'number' }],
  },
  employees: {
    id: 'uuid',
    name: 'name',
    email: 'email',
    phone: 'phone',
    department: 'string',
    office: { city: 'address' },
  },
};
function bindMockJson() {
  $('#mock-preset').onchange = () => {
    const shape = MOCK_PRESETS[$('#mock-preset').value];
    if (shape) $('#mock-shape').value = JSON.stringify(shape, null, 2);
  };
  $('#mock-generate').onclick = () => {
    try {
      const shape = JSON.parse($('#mock-shape').value);
      $('#mock-output').textContent = JSON.stringify(
        generateMockJson(shape, Number($('#mock-count').value), $('#mock-seed').value),
        null,
        2,
      );
      $('#mock-error').textContent = '';
    } catch (error) {
      $('#mock-error').textContent = error.message;
      $('#mock-output').textContent = '';
    }
  };
  $('#mock-download').onclick = () => {
    const content = $('#mock-output').textContent;
    if (!content || content.startsWith('Generated sample')) return notify('Generate JSON first');
    downloadText('mock-data.json', content, 'application/json');
  };
  $('#mock-clear').onclick = () => {
    $('#mock-shape').value = '';
    $('#mock-output').textContent = '';
    $('#mock-error').textContent = '';
    $('#mock-preset').value = 'custom';
  };
  $('#mock-preset').value = 'users';
  $('#mock-preset').dispatchEvent(new Event('change'));
  $('#mock-generate').click();
}

let dataUriValue = '';
let dataUriPreview = '';
function bindDataUri() {
  $('#datauri-file').onchange = async (event) => {
    try {
      const file = event.target.files[0];
      if (!file) return;
      const result = await fileToDataUri(file);
      dataUriValue = result.uri;
      $('#datauri-output').value = result.uri;
      $('#datauri-meta').innerHTML =
        `<div class="usage-stat"><strong>${escapeHtml(result.mime)}</strong> MIME type</div><div class="usage-stat"><strong>${result.bytes.toLocaleString()}</strong> file bytes</div><div class="usage-stat"><strong>${result.uriBytes.toLocaleString()}</strong> URI bytes</div>`;
      if (dataUriPreview) URL.revokeObjectURL(dataUriPreview);
      let previewBlob;
      if (result.mime === 'image/svg+xml')
        previewBlob = new Blob([optimizeSvg(await file.text()).svg], { type: 'image/svg+xml' });
      else previewBlob = file;
      dataUriPreview = URL.createObjectURL(previewBlob);
      $('#datauri-preview').src = dataUriPreview;
      $('#datauri-preview').hidden = false;
      $('#datauri-error').textContent = '';
    } catch (error) {
      $('#datauri-error').textContent = error.message;
      $('#datauri-output').value = '';
      $('#datauri-meta').innerHTML = '';
      $('#datauri-preview').hidden = true;
    }
  };
  $('#datauri-download').onclick = () => {
    if (dataUriValue) downloadText('image-data-uri.txt', dataUriValue);
    else notify('Choose an image first');
  };
  $('#datauri-clear').onclick = () => {
    dataUriValue = '';
    $('#datauri-file').value = '';
    $('#datauri-output').value = '';
    $('#datauri-meta').innerHTML = '';
    $('#datauri-preview').hidden = true;
    $('#datauri-error').textContent = '';
    if (dataUriPreview) URL.revokeObjectURL(dataUriPreview);
  };
}

const WEBHOOK_PRESETS = {
  payment: {
    id: 'evt_demo_payment_01',
    type: 'payment.succeeded',
    created: '2025-01-15T12:00:00Z',
    data: { object: { id: 'pay_demo_123', amount: 4900, currency: 'USD', status: 'succeeded' } },
  },
  user: {
    id: 'evt_demo_user_01',
    type: 'user.created',
    created: '2025-02-03T09:30:00Z',
    data: {
      user: { id: 'usr_demo_42', name: 'Avery North', email: 'avery@example.test', verified: true },
    },
  },
  deploy: {
    id: 'evt_demo_deploy_01',
    type: 'deployment.ready',
    created: '2025-03-20T18:45:00Z',
    data: {
      project: 'sample-site',
      environment: 'preview',
      commit: 'a1b2c3d',
      url: 'https://sample.example.test',
    },
  },
};
const renderWebhookNode = (value, key = 'payload') => {
  if (value && typeof value === 'object') {
    const entries = Array.isArray(value)
      ? value.map((item, index) => [String(index), item])
      : Object.entries(value);
    return `<details open><summary>${escapeHtml(key)} <span>${Array.isArray(value) ? 'array' : 'object'} · ${entries.length}</span></summary><div class="webhook-children">${entries.map(([child, item]) => renderWebhookNode(item, child)).join('')}</div></details>`;
  }
  return `<div class="webhook-leaf"><span>${escapeHtml(key)}</span><code>${escapeHtml(JSON.stringify(value))}</code><small>${value === null ? 'null' : typeof value}</small></div>`;
};
function bindWebhook() {
  $('#webhook-preset').onchange = () => {
    const payload = WEBHOOK_PRESETS[$('#webhook-preset').value];
    if (payload) {
      $('#webhook-input').value = JSON.stringify(payload, null, 2);
      $('#webhook-inspect').click();
    }
  };
  $('#webhook-inspect').onclick = () => {
    try {
      const result = parseWebhookPayload($('#webhook-input').value);
      $('#webhook-error').textContent = '';
      $('#webhook-meta').textContent =
        `${result.bytes.toLocaleString()} bytes · ${result.isJson ? `${result.entries.length} top-level keys · valid JSON` : 'plain text'}`;
      $('#webhook-output').textContent = result.formatted;
      $('#webhook-output').hidden = false;
      $('#webhook-tree').innerHTML = result.isJson
        ? renderWebhookNode(result.value)
        : `<pre class="code-output">${escapeHtml(result.value)}</pre>`;
    } catch (error) {
      $('#webhook-error').textContent = error.message;
      $('#webhook-meta').textContent = '';
      $('#webhook-tree').innerHTML = '';
      $('#webhook-output').textContent = '';
    }
  };
  $('#webhook-clear').onclick = () => {
    $('#webhook-input').value = '';
    $('#webhook-preset').value = '';
    $('#webhook-meta').textContent = '';
    $('#webhook-tree').innerHTML = '';
    $('#webhook-output').textContent = '';
    $('#webhook-output').hidden = true;
    $('#webhook-error').textContent = '';
  };
}

const SCHEMA_PRESETS = {
  user: {
    data: { name: 'Avery North', email: 'avery@example.test', age: 31 },
    schema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        name: { type: 'string', minLength: 1 },
        email: { type: 'string', pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$' },
        age: { type: 'integer', minimum: 0 },
      },
      required: ['name', 'email'],
    },
  },
  inventory: {
    data: { sku: 'SKU-1001', quantity: 12, tags: ['office'] },
    schema: {
      type: 'object',
      properties: {
        sku: { type: 'string' },
        quantity: { type: 'integer', minimum: 0 },
        tags: { type: 'array', items: { type: 'string' }, maxItems: 8 },
      },
      required: ['sku', 'quantity'],
      additionalProperties: false,
    },
  },
};
function bindSchema(validateJsonSchema) {
  $('#schema-preset').onchange = () => {
    const preset = SCHEMA_PRESETS[$('#schema-preset').value];
    if (preset) {
      $('#schema-data').value = JSON.stringify(preset.data, null, 2);
      $('#schema-input').value = JSON.stringify(preset.schema, null, 2);
    }
  };
  $('#schema-validate').onclick = () => {
    const result = validateJsonSchema($('#schema-data').value, $('#schema-input').value);
    $('#schema-result').innerHTML = result.valid
      ? '<div class="schema-valid">✓ Valid — JSON matches the Draft 7 schema.</div>'
      : `<div class="schema-invalid">✕ Invalid — ${result.errors.length} issue${result.errors.length === 1 ? '' : 's'} found.</div>`;
    $('#schema-errors').textContent = result.errors
      .map((error) => `${error.path} [${error.keyword || 'parse'}]: ${error.message}`)
      .join('\n');
  };
  $('#schema-clear').onclick = () => {
    $('#schema-data').value = '';
    $('#schema-input').value = '';
    $('#schema-result').textContent = '';
    $('#schema-errors').textContent = '';
    $('#schema-preset').value = '';
  };
  $('#schema-preset').value = 'user';
  $('#schema-preset').dispatchEvent(new Event('change'));
  $('#schema-validate').click();
}
