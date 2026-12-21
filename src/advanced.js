const encodeBase64Url = (value) => {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  bytes.forEach((byte) => (binary += String.fromCharCode(byte)));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

export function formatMarkup(source, compact = false) {
  const tokens =
    source.match(/<!--[\s\S]*?-->|<![^>]*>|<\/?[\w:-]+(?:\s[^<>]*?)?\/?>|[^<]+/g) || [];
  const voidTags = new Set([
    'area',
    'base',
    'br',
    'col',
    'embed',
    'hr',
    'img',
    'input',
    'link',
    'meta',
    'param',
    'source',
    'track',
    'wbr',
  ]);
  let depth = 0;
  const lines = [];
  for (const raw of tokens) {
    const token = compact
      ? /^\s+$/.test(raw)
        ? ' '
        : raw.replace(/\s+/g, ' ').trim()
      : raw.trim();
    if (!token) continue;
    const closing = /^<\//.test(token);
    const tagName = token.match(/^<\/?([\w:-]+)/)?.[1]?.toLowerCase();
    if (closing) depth = Math.max(0, depth - 1);
    lines.push(`${compact ? '' : '  '.repeat(depth)}${token}`);
    if (tagName && !closing && !/\/\s*>$/.test(token) && !voidTags.has(tagName)) depth += 1;
  }
  return lines.join(compact ? '' : '\n');
}

export function formatStylesheet(source, compact = false) {
  let result = '';
  let quote = '';
  let comment = false;
  let depth = 0;
  let pendingSpace = false;
  const newline = () => {
    if (!compact && result && !result.endsWith('\n')) result += '\n';
  };
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    const next = source[i + 1];
    if (comment) {
      if (char === '*' && next === '/') {
        comment = false;
        i += 1;
      }
      continue;
    }
    if (quote) {
      result += char;
      if (char === '\\') {
        result += source[++i] || '';
        continue;
      }
      if (char === quote) quote = '';
      continue;
    }
    if (char === '/' && next === '*') {
      comment = true;
      i += 1;
      continue;
    }
    if (char === '"' || char === "'") {
      if (pendingSpace && /[\w#.)%]/.test(result.at(-1) || '')) result += ' ';
      pendingSpace = false;
      quote = char;
      result += char;
      continue;
    }
    if (/\s/.test(char)) {
      pendingSpace = true;
      continue;
    }
    if (char === '{') {
      result = result.trimEnd();
      result += compact ? '{' : ' {';
      depth += 1;
      newline();
      if (!compact) result += '  '.repeat(depth);
      pendingSpace = false;
      continue;
    }
    if (char === '}') {
      depth = Math.max(0, depth - 1);
      result = result.trimEnd();
      newline();
      if (!compact) result += '  '.repeat(depth);
      result += '}';
      newline();
      if (!compact && depth) result += '  '.repeat(depth);
      pendingSpace = false;
      continue;
    }
    if (char === ';') {
      result = result.trimEnd() + ';';
      if (compact) {
        pendingSpace = false;
      } else {
        newline();
        result += '  '.repeat(depth);
      }
      continue;
    }
    if (char === ':') {
      result = result.trimEnd() + ':';
      if (!compact) result += ' ';
      pendingSpace = false;
      continue;
    }
    if (pendingSpace && /[\w#.)%]/.test(result.at(-1) || '') && /[\w#.(%-]/.test(char))
      result += ' ';
    pendingSpace = false;
    result += char;
  }
  return compact ? result.trim().replace(/;}/g, '}') : result.trim();
}

function canStartRegex(output) {
  const trimmed = output.trimEnd();
  const last = trimmed.at(-1) || '';
  if (!last || '([{,:;=!?&|+*%^~<>-'.includes(last)) return true;
  const word = trimmed.match(/[\w$]+$/)?.[0];
  return [
    'return',
    'throw',
    'case',
    'delete',
    'void',
    'typeof',
    'instanceof',
    'in',
    'of',
    'yield',
    'await',
  ].includes(word);
}

export function minifyJavaScript(source) {
  let output = '';
  let quote = '';
  let template = false;
  let pendingSpace = false;
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    const next = source[i + 1];
    if (quote || template) {
      output += char;
      if (char === '\\') {
        output += source[++i] || '';
        continue;
      }
      if (char === quote) quote = '';
      else if (char === '`' && template) template = false;
      continue;
    }
    if (char === '"' || char === "'") {
      if (pendingSpace && /[\w$]/.test(output.at(-1) || '')) output += ' ';
      pendingSpace = false;
      quote = char;
      output += char;
      continue;
    }
    if (char === '`') {
      if (pendingSpace && /[\w$]/.test(output.at(-1) || '')) output += ' ';
      pendingSpace = false;
      template = true;
      output += char;
      continue;
    }
    if (char === '/' && next === '/') {
      while (i < source.length && source[i] !== '\n') i += 1;
      pendingSpace = true;
      continue;
    }
    if (char === '/' && next === '*') {
      i += 2;
      while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) i += 1;
      i += 1;
      pendingSpace = true;
      continue;
    }
    if (char === '/' && canStartRegex(output)) {
      let end = i + 1;
      let inClass = false;
      let closed = false;
      for (; end < source.length; end += 1) {
        if (source[end] === '\\') {
          end += 1;
          continue;
        }
        if (source[end] === '[') inClass = true;
        else if (source[end] === ']') inClass = false;
        else if (source[end] === '/' && !inClass) {
          closed = true;
          break;
        } else if (source[end] === '\n') break;
      }
      if (!closed) throw new Error('Input contains an unterminated regular expression literal.');
      if (pendingSpace && /[\w$]/.test(output.at(-1) || '')) output += ' ';
      pendingSpace = false;
      while (/[a-z]/i.test(source[end + 1] || '')) end += 1;
      output += source.slice(i, end + 1);
      i = end;
      continue;
    }
    if (/\s/.test(char)) {
      pendingSpace = true;
      continue;
    }
    const previous = output.at(-1) || '';
    const wordChar = /[\w$]/.test(char) && /[\w$]/.test(previous);
    const operatorPair = /[+\-]/.test(char) && char === previous;
    if (pendingSpace && (wordChar || operatorPair)) output += ' ';
    pendingSpace = false;
    output += char;
  }
  if (quote || template)
    throw new Error('Input contains an unterminated string or template literal.');
  return output.trim();
}

export function testRegex(pattern, flags, input) {
  let regex;
  try {
    regex = new RegExp(pattern, flags);
  } catch (error) {
    return { matches: [], error: error.message };
  }
  if (regex.global || regex.sticky) {
    const matches = [...input.matchAll(regex)].map((match) => ({
      value: match[0],
      index: match.index,
      groups: match.slice(1),
    }));
    return { matches, error: '' };
  }
  const match = regex.exec(input);
  return {
    matches: match ? [{ value: match[0], index: match.index, groups: match.slice(1) }] : [],
    error: '',
  };
}

export function diffLines(left, right) {
  const a = left.split('\n');
  const b = right.split('\n');
  if ((a.length + 1) * (b.length + 1) > 1_000_000)
    throw new Error('Inputs are too large to compare safely (maximum about 1,000 lines each).');
  const matrix = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i -= 1)
    for (let j = b.length - 1; j >= 0; j -= 1)
      matrix[i][j] =
        a[i] === b[j] ? matrix[i + 1][j + 1] + 1 : Math.max(matrix[i + 1][j], matrix[i][j + 1]);
  const result = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j])
      (result.push({ type: 'same', text: a[i++] }), (j += 1));
    else if (i < a.length && (j === b.length || matrix[i + 1][j] >= matrix[i][j + 1]))
      result.push({ type: 'removed', text: a[i++] });
    else result.push({ type: 'added', text: b[j++] });
  }
  return result;
}

export function decodeJwt(token) {
  const parts = token.trim().split('.');
  if (parts.length !== 3 || !parts[0] || !parts[1])
    throw new Error('A JWT must contain a header, payload, and signature segment.');
  const decodePart = (part, label) => {
    try {
      const normalized = part.replace(/-/g, '+').replace(/_/g, '/');
      const bytes = Uint8Array.from(
        atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')),
        (char) => char.charCodeAt(0),
      );
      return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    } catch {
      throw new Error(`JWT ${label} is not valid Base64URL-encoded JSON.`);
    }
  };
  return {
    header: decodePart(parts[0], 'header'),
    payload: decodePart(parts[1], 'payload'),
    signaturePresent: parts[2].length > 0,
    warning: 'Decoded locally only. Signature and claims have not been verified.',
  };
}

export function encodeHtmlEntities(text) {
  return [...text]
    .map(
      (char) =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ||
        (char.codePointAt(0) > 127 ? `&#${char.codePointAt(0)};` : char),
    )
    .join('');
}
export function decodeHtmlEntities(text) {
  const element = document.createElement('textarea');
  element.innerHTML = text;
  return element.value;
}

export function convertBase(value, from, to) {
  const sourceBase = Number(from);
  const targetBase = Number(to);
  let input = value.trim();
  const negative = input.startsWith('-');
  if (negative) input = input.slice(1);
  input = input.replace(/^0(?=[box])/i, '');
  if (!input) throw new Error('Enter a number to convert.');
  const valid = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^\d+$/, 16: /^[\da-f]+$/i };
  if (!valid[sourceBase]?.test(input))
    throw new Error(`That is not a valid base ${sourceBase} number.`);
  let number = 0n;
  for (const digit of input.toLowerCase()) {
    const code = digit >= 'a' ? digit.charCodeAt(0) - 87 : Number(digit);
    number = number * BigInt(sourceBase) + BigInt(code);
  }
  return `${negative ? '-' : ''}${number.toString(targetBase).toUpperCase()}`;
}

export function encodeBase64UrlJson(value) {
  return encodeBase64Url(JSON.stringify(value));
}
