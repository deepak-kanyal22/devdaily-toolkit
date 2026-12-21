const HTTP_STATUSES = [
  [
    100,
    'Continue',
    'The request headers were received and the client may send its body.',
    'Used when a client sends a large request in two stages.',
  ],
  [
    101,
    'Switching Protocols',
    'The server is switching protocols as requested.',
    'Used to upgrade an HTTP connection to a WebSocket.',
  ],
  [200, 'OK', 'The request succeeded.', 'A successful read or update response with a body.'],
  [
    201,
    'Created',
    'The request succeeded and created a resource.',
    'Returned after creating a user, order, or document.',
  ],
  [
    202,
    'Accepted',
    'The request was accepted for processing, but is not complete.',
    'Returned when a background job has been queued.',
  ],
  [
    204,
    'No Content',
    'The request succeeded and the response has no body.',
    'Common after a successful delete.',
  ],
  [
    301,
    'Moved Permanently',
    'The resource has a permanent new URI.',
    'Used for a durable canonical URL change.',
  ],
  [
    302,
    'Found',
    'The resource is temporarily available at another URI.',
    'Used for a temporary redirect.',
  ],
  [
    304,
    'Not Modified',
    'The cached representation remains valid.',
    'Returned after a conditional request when content is unchanged.',
  ],
  [
    307,
    'Temporary Redirect',
    'The request should be repeated at another URI without changing its method.',
    'Used for a temporary redirect that must preserve POST or another method.',
  ],
  [
    308,
    'Permanent Redirect',
    'The resource has a permanent new URI and the method must be preserved.',
    'Used when a permanent redirect must preserve the request method.',
  ],
  [
    400,
    'Bad Request',
    'The server cannot process the request due to a client error.',
    'Returned for malformed JSON or invalid request syntax.',
  ],
  [
    401,
    'Unauthorized',
    'The request lacks valid authentication credentials.',
    'Returned when a user must sign in or refresh credentials.',
  ],
  [
    403,
    'Forbidden',
    'The server understood the request but refuses it.',
    'Returned when an authenticated user lacks permission.',
  ],
  [
    404,
    'Not Found',
    'The server cannot find the requested resource.',
    'Returned for an unknown endpoint or resource identifier.',
  ],
  [
    405,
    'Method Not Allowed',
    'The method is known but not supported by this resource.',
    'Returned when a route does not accept the submitted HTTP method.',
  ],
  [
    409,
    'Conflict',
    'The request conflicts with the current state of the resource.',
    'Returned for duplicate creation or a version conflict.',
  ],
  [
    410,
    'Gone',
    'The resource is no longer available and this is likely permanent.',
    'Returned for a deliberately retired endpoint or resource.',
  ],
  [
    415,
    'Unsupported Media Type',
    'The request format is not supported by the target resource.',
    'Returned when an endpoint does not accept the submitted content type.',
  ],
  [
    422,
    'Unprocessable Content',
    'The content type and syntax are understood, but the instructions cannot be processed.',
    'Returned when request fields fail domain validation.',
  ],
  [
    429,
    'Too Many Requests',
    'The client sent too many requests in a given period.',
    'Returned by rate limiting, often with a Retry-After header.',
  ],
  [
    500,
    'Internal Server Error',
    'The server encountered an unexpected condition.',
    'A general server failure when no more specific status applies.',
  ],
  [
    501,
    'Not Implemented',
    'The server does not support the functionality required to fulfill the request.',
    'Returned when an endpoint capability is not implemented.',
  ],
  [
    502,
    'Bad Gateway',
    'A gateway received an invalid response from an upstream server.',
    'Returned by a proxy when its upstream service fails.',
  ],
  [
    503,
    'Service Unavailable',
    'The server is temporarily unable to handle the request.',
    'Returned during maintenance or temporary overload.',
  ],
  [
    504,
    'Gateway Timeout',
    'A gateway did not receive a timely upstream response.',
    'Returned by a proxy when an upstream service times out.',
  ],
];
const categoryFor = (code) => `${Math.floor(code / 100)}xx`;
export const httpStatuses = HTTP_STATUSES.map(([code, phrase, description, example]) => ({
  code,
  phrase,
  description,
  example,
  category: categoryFor(code),
}));
export function searchHttpStatuses(query = '', category = 'All') {
  const needle = query.trim().toLowerCase();
  return httpStatuses.filter(
    (status) =>
      (category === 'All' || status.category === category) &&
      (!needle ||
        `${status.code} ${status.phrase} ${status.description} ${status.example}`
          .toLowerCase()
          .includes(needle)),
  );
}

export function makeMarkdownTable(headers, rows, alignments = []) {
  if (!headers.length) throw new Error('Add at least one table column.');
  const safeCell = (value) =>
    String(value ?? '')
      .replace(/\\/g, '\\\\')
      .replace(/\|/g, '\\|')
      .replace(/[\r\n]+/g, '<br>');
  const header = `| ${headers.map(safeCell).join(' | ')} |`;
  const divider = `| ${headers
    .map((_, index) => {
      const alignment = alignments[index] || 'left';
      return alignment === 'center' ? ':---:' : alignment === 'right' ? '---:' : ':---';
    })
    .join(' | ')} |`;
  const body = rows.map(
    (row) => `| ${headers.map((_, index) => safeCell(row[index])).join(' | ')} |`,
  );
  return [header, divider, ...body].join('\n');
}

const PERMISSIONS = ['read', 'write', 'execute'];
export function chmodFromOctal(value) {
  const digits = String(value).trim();
  if (!/^[0-7]{3}$/.test(digits))
    throw new Error(
      'Enter exactly three octal digits from 0 to 7. Special permission bits are not supported.',
    );
  const symbolic = [...digits]
    .map((digit) => Number(digit).toString(2).padStart(3, '0'))
    .map((bits) => [...bits].map((bit, index) => (bit === '1' ? PERMISSIONS[index] : '')).join(''));
  const letters = [...digits]
    .map((digit) => {
      const bits = Number(digit);
      return `${bits & 4 ? 'r' : '-'}${bits & 2 ? 'w' : '-'}${bits & 1 ? 'x' : '-'}`;
    })
    .join('');
  return { octal: digits, symbolic: letters, command: `chmod ${digits} <file>`, groups: symbolic };
}
export function chmodFromSymbolic(value) {
  const symbolic = value.trim();
  if (!/^[r-][w-][x-][r-][w-][x-][r-][w-][x-]$/.test(symbolic))
    throw new Error(
      'Use nine characters such as rwxr-xr--. Special permission bits are not supported.',
    );
  const digits = [0, 3, 6]
    .map(
      (offset) =>
        (symbolic[offset] === 'r' ? 4 : 0) +
        (symbolic[offset + 1] === 'w' ? 2 : 0) +
        (symbolic[offset + 2] === 'x' ? 1 : 0),
    )
    .join('');
  return chmodFromOctal(digits);
}

const NAMES = [
  'Avery North',
  'Morgan Vale',
  'Riley Stone',
  'Casey Park',
  'Jordan Lake',
  'Quinn Reed',
];
const CITIES = ['Juniper Bay', 'Northstar', 'Cedar Point', 'Maple Crossing', 'Westhaven'];
function randomFrom(random, values) {
  return values[Math.floor(random() * values.length)];
}
function randomSource(seed) {
  if (seed === '') return Math.random;
  let state = Number(seed) >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}
export function generateMockJson(definition, count = 1, seed = '') {
  if (!definition || typeof definition !== 'object' || Array.isArray(definition))
    throw new Error('Provide a JSON object shape.');
  if (!Number.isInteger(count) || count < 1 || count > 100)
    throw new Error('Record count must be an integer from 1 to 100.');
  const random = randomSource(seed);
  let serial = 0;
  const make = (shape, depth = 0) => {
    if (depth > 8) throw new Error('Nested mock shapes can be at most eight levels deep.');
    if (Array.isArray(shape))
      return Array.from({ length: Math.max(1, Math.min(10, shape.length)) }, (_, index) =>
        make(shape[index % shape.length], depth + 1),
      );
    if (shape && typeof shape === 'object')
      return Object.fromEntries(
        Object.entries(shape).map(([key, value]) => [key, make(value, depth + 1)]),
      );
    if (typeof shape !== 'string') return shape;
    switch (shape.toLowerCase()) {
      case 'string':
        return `Sample ${Math.floor(random() * 10000)}`;
      case 'number':
        return Math.floor(random() * 10000);
      case 'boolean':
        return random() >= 0.5;
      case 'email':
        return `user${Math.floor(random() * 10000)}@example.test`;
      case 'name':
        return randomFrom(random, NAMES);
      case 'uuid': {
        serial += 1;
        const hex = (serial + Math.floor(random() * 0xffff)).toString(16).padStart(8, '0');
        return `${hex}-0000-4000-8000-${Math.floor(random() * 1e12)
          .toString(16)
          .padStart(12, '0')}`;
      }
      case 'date':
        return new Date(Date.UTC(2024, 0, 1) + Math.floor(random() * 730) * 86400000)
          .toISOString()
          .slice(0, 10);
      case 'url':
        return `https://example.test/items/${Math.floor(random() * 10000)}`;
      case 'phone':
        return `+1-202-555-${String(Math.floor(random() * 10000)).padStart(4, '0')}`;
      case 'address':
        return `${Math.floor(random() * 9000) + 100} Sample Street, ${randomFrom(random, CITIES)}`;
      default:
        return shape;
    }
  };
  const output = Array.from({ length: count }, () => make(definition));
  return count === 1 ? output[0] : output;
}

export async function fileToDataUri(file) {
  if (!file) throw new Error('Choose a file first.');
  const supported = new Set([
    'image/png',
    'image/jpeg',
    'image/gif',
    'image/webp',
    'image/svg+xml',
  ]);
  const mime = file.type || 'application/octet-stream';
  if (!supported.has(mime)) throw new Error('Choose a PNG, JPEG, GIF, WebP, or SVG image.');
  if (file.size > 5 * 1024 * 1024) throw new Error('Files must be 5 MB or smaller.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!bytes.length) throw new Error('The selected image file is empty.');
  const startsWith = (...signature) => signature.every((byte, index) => bytes[index] === byte);
  const validImage =
    mime === 'image/png'
      ? startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)
      : mime === 'image/jpeg'
        ? startsWith(0xff, 0xd8, 0xff)
        : mime === 'image/gif'
          ? new TextDecoder().decode(bytes.subarray(0, 6)).match(/^GIF8[79]a$/)
          : mime === 'image/webp'
            ? new TextDecoder().decode(bytes.subarray(0, 4)) === 'RIFF' &&
              new TextDecoder().decode(bytes.subarray(8, 12)) === 'WEBP'
            : /^\uFEFF?\s*(?:<\?xml[^>]*>\s*)?(?:<!--[^]*?-->\s*)*<svg\b/i.test(
                new TextDecoder().decode(bytes.subarray(0, Math.min(bytes.length, 65536))),
              );
  if (!validImage)
    throw new Error(`The file contents do not match the selected ${mime} image type.`);
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 0x8000)
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  const uri = `data:${mime};base64,${btoa(binary)}`;
  return { uri, mime, bytes: file.size, uriBytes: new TextEncoder().encode(uri).length };
}

export function parseWebhookPayload(source) {
  if (!source.trim()) throw new Error('Paste a webhook payload or choose an example.');
  const bytes = new TextEncoder().encode(source).length;
  if (bytes > 2 * 1024 * 1024) throw new Error('Payload is larger than the 2 MB inspection limit.');
  try {
    const value = JSON.parse(source);
    const inspect = (item) =>
      item === null ? 'null' : Array.isArray(item) ? 'array' : typeof item;
    const entries =
      value && typeof value === 'object'
        ? Object.entries(value).map(([key, item]) => ({ key, type: inspect(item) }))
        : [];
    return { isJson: true, value, formatted: JSON.stringify(value, null, 2), bytes, entries };
  } catch (error) {
    if (error instanceof SyntaxError) {
      if (/^[\s]*[\[{]/.test(source)) throw new Error(`Malformed JSON payload: ${error.message}`);
      return { isJson: false, value: source, formatted: source, bytes, entries: [] };
    }
    throw error;
  }
}

export function optimizeSvg(source, parser = new DOMParser(), serializer = new XMLSerializer()) {
  if (!source.trim() || source.length > 5 * 1024 * 1024)
    throw new Error('Paste a non-empty SVG smaller than 5 MB.');
  const document = parser.parseFromString(source, 'image/svg+xml');
  if (document.querySelector('parsererror'))
    throw new Error('The SVG is not valid XML. Check the markup and try again.');
  const root = document.documentElement;
  if (root.localName !== 'svg') throw new Error('The document root must be an <svg> element.');
  const forbidden = new Set([
    'script',
    'foreignObject',
    'iframe',
    'object',
    'embed',
    'audio',
    'video',
    'animate',
    'animateMotion',
    'animateTransform',
    'set',
  ]);
  root.querySelectorAll('style').forEach((node) => node.remove());
  for (const node of [root, ...root.querySelectorAll('*')]) {
    if (forbidden.has(node.localName)) {
      node.remove();
      continue;
    }
    for (const attribute of [...node.attributes]) {
      const name = attribute.name.toLowerCase();
      const value = attribute.value.trim();
      if (name.startsWith('on') || name === 'xml:base') node.removeAttribute(attribute.name);
      else if ((name === 'href' || name.endsWith(':href')) && !value.startsWith('#'))
        node.removeAttribute(attribute.name);
      else if (/url\s*\(\s*(?!#)/i.test(value) || /@import|javascript:/i.test(value))
        node.removeAttribute(attribute.name);
    }
  }
  root.querySelectorAll('metadata, sodipodi\\:namedview').forEach((node) => node.remove());
  const stripNonRenderingNodes = (parent) => {
    for (const child of [...parent.childNodes]) {
      if (child.nodeType === 8) child.remove();
      else if (
        child.nodeType === 3 &&
        !child.nodeValue.trim() &&
        !['text', 'tspan', 'title', 'desc'].includes(parent.localName)
      )
        child.remove();
      else if (child.nodeType === 1) stripNonRenderingNodes(child);
    }
  };
  stripNonRenderingNodes(root);
  const originalBytes = new TextEncoder().encode(source).length;
  const optimized = serializer.serializeToString(root).trim();
  const optimizedBytes = new TextEncoder().encode(optimized).length;
  return {
    svg: optimized,
    originalBytes,
    optimizedBytes,
    reduction: originalBytes ? ((originalBytes - optimizedBytes) / originalBytes) * 100 : 0,
  };
}
