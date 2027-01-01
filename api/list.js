import {del, get, list} from '@vercel/blob';

const PREFIX = 'bainakom/';
const PAGE_LIMIT = 500;
const MAX_PAGES = 6;

function samePassword(given, expected) {
  if (typeof given !== 'string' || typeof expected !== 'string') {
    return false;
  }
  const length = Math.max(given.length, expected.length);
  let diff = given.length === expected.length ? 0 : 1;
  for (let i = 0; i < length; i += 1) {
    diff |= (given.charCodeAt(i) || 0) ^ (expected.charCodeAt(i) || 0);
  }
  return diff === 0;
}

function givenPassword(req) {
  const header = req.headers['x-admin-password'];
  if (typeof header === 'string' && header) {
    return header;
  }
  if (Array.isArray(header) && typeof header[0] === 'string') {
    return header[0];
  }
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    return url.searchParams.get('password') || '';
  } catch {
    return '';
  }
}

function accessFor(url) {
  return String(url).includes('.public.blob.') ? 'public' : 'private';
}

async function readEntry(blob, token) {
  const result = await get(blob.pathname, {
    access: accessFor(blob.url),
    token,
    useCache: false,
  });
  if (!result || result.statusCode !== 200 || !result.stream) {
    return null;
  }
  const parsed = JSON.parse(await new Response(result.stream).text());
  return {
    id: typeof parsed.id === 'string' ? parsed.id : blob.pathname,
    first: String(parsed.first || ''),
    second: String(parsed.second || ''),
    at: typeof parsed.at === 'string' ? parsed.at : blob.uploadedAt || '',
    url: blob.url,
  };
}

async function readAll(token) {
  const blobs = [];
  let cursor;
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const result = await list({
      prefix: PREFIX,
      limit: PAGE_LIMIT,
      cursor,
      token,
    });
    blobs.push(...result.blobs);
    if (!result.hasMore || !result.cursor) {
      break;
    }
    cursor = result.cursor;
  }

  const settled = await Promise.all(
    blobs.map((blob) => readEntry(blob, token).catch(() => null)),
  );

  return settled
    .filter((entry) => entry !== null)
    .sort((a, b) => String(b.at).localeCompare(String(a.at)));
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    res.status(500).json({ok: false, error: 'admin_password_missing'});
    return;
  }
  if (!samePassword(givenPassword(req), expected)) {
    res.status(401).json({ok: false, error: 'unauthorized'});
    return;
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    res.status(500).json({ok: false, error: 'storage_not_configured'});
    return;
  }

  if (req.method === 'DELETE') {
    let target = '';
    try {
      const url = new URL(req.url || '/', 'http://localhost');
      target = url.searchParams.get('url') || '';
    } catch {
      target = '';
    }
    if (!target.startsWith('https://') || !target.includes('blob.vercel-storage.com')) {
      res.status(400).json({ok: false, error: 'bad_url'});
      return;
    }
    try {
      await del(target, {token});
      res.status(200).json({ok: true, deleted: target});
    } catch (error) {
      console.error('delete failed:', error && error.message ? error.message : error);
      res.status(500).json({ok: false, error: 'delete_failed'});
    }
    return;
  }

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, DELETE');
    res.status(405).json({ok: false, error: 'method_not_allowed'});
    return;
  }

  try {
    const entries = await readAll(token);
    res.status(200).json({ok: true, count: entries.length, entries});
  } catch (error) {
    console.error('list failed:', error && error.message ? error.message : error);
    res.status(500).json({ok: false, error: 'list_failed'});
  }
}
