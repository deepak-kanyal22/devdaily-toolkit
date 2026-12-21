import { format as formatSqlText } from 'sql-formatter';

export function inspectSql(source) {
  let quote = '';
  let blockComment = false;
  let lineComment = false;
  let depth = 0;
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    const next = source[index + 1];
    if (lineComment) {
      if (char === '\n') lineComment = false;
      continue;
    }
    if (blockComment) {
      if (char === '*' && next === '/') {
        blockComment = false;
        index += 1;
      }
      continue;
    }
    if (quote) {
      if (char === quote) {
        if (next === quote) index += 1;
        else quote = '';
      } else if (char === '\\' && quote !== ']') index += 1;
      continue;
    }
    if (char === '-' && next === '-') {
      lineComment = true;
      index += 1;
    } else if (char === '/' && next === '*') {
      blockComment = true;
      index += 1;
    } else if (char === "'" || char === '"' || char === '`') quote = char;
    else if (char === '[') quote = ']';
    else if (char === '(') depth += 1;
    else if (char === ')') {
      depth -= 1;
      if (depth < 0) throw new Error(`Unexpected closing parenthesis at character ${index + 1}.`);
    }
  }
  if (quote) throw new Error('Input contains an unterminated quoted value or identifier.');
  if (blockComment) throw new Error('Input contains an unterminated block comment.');
  if (depth)
    throw new Error(`${depth} opening parenthesis${depth === 1 ? '' : 'es'} remain unmatched.`);
  if (!source.trim()) throw new Error('Enter a SQL statement to format.');
}

function compactSql(source) {
  let result = '';
  let quote = '';
  let blockComment = false;
  let lineComment = false;
  let pendingSpace = false;
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    const next = source[index + 1];
    if (lineComment) {
      result += char;
      if (char === '\n') lineComment = false;
      continue;
    }
    if (blockComment) {
      result += char;
      if (char === '*' && next === '/') {
        result += next;
        index += 1;
        blockComment = false;
      }
      continue;
    }
    if (quote) {
      result += char;
      if (char === quote) {
        if (next === quote) result += source[++index];
        else quote = '';
      } else if (char === '\\') result += source[++index] || '';
      continue;
    }
    if (char === '-' && next === '-') {
      if (pendingSpace && result && !result.endsWith(' ')) result += ' ';
      result += '--';
      index += 1;
      lineComment = true;
      pendingSpace = false;
      continue;
    }
    if (char === '/' && next === '*') {
      if (pendingSpace && result && !result.endsWith(' ')) result += ' ';
      result += '/*';
      index += 1;
      blockComment = true;
      pendingSpace = false;
      continue;
    }
    if (char === "'" || char === '"' || char === '`' || char === '[') {
      if (pendingSpace && result && !result.endsWith(' ')) result += ' ';
      pendingSpace = false;
      quote = char === '[' ? ']' : char;
      result += char;
      continue;
    }
    if (/\s/.test(char)) {
      pendingSpace = true;
      continue;
    }
    if (pendingSpace && result && !result.endsWith(' ')) result += ' ';
    pendingSpace = false;
    result += char;
  }
  return result.trim();
}

export function formatSql(source, compact = false) {
  inspectSql(source);
  try {
    const formatted = formatSqlLibrary(source, compact);
    return compact ? compactSql(formatted) : formatted;
  } catch (error) {
    throw new Error(`Unable to format SQL: ${error.message}`);
  }
}

function formatSqlLibrary(source, compact) {
  return formatSqlText(source, {
    language: 'sql',
    keywordCase: 'upper',
    tabWidth: compact ? 0 : 2,
    linesBetweenQueries: compact ? 0 : 1,
  });
}
