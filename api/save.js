import {put} from '@vercel/blob';

const MIN_DIGITS = 7;
const MAX_DIGITS = 15;

function cleanNumber(value) {
  if (typeof value !== 'string' && typeof value !== 'number') {
    return null;
  }
  const digits = String(value).replace(/[^0-9]/g, '');
  if (digits.length < MIN_DIGITS || digits.length > MAX_DIGITS) {
    return null;
  }
  return digits;
}

function readPayload(body) {
  if (typeof body === 'string') {
    try {
      return JSON.parse(body);
    } catch {
      return null;
    }
  }
  return body;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ok: false, error: 'method_not_allowed'});
    return;
  }

  const payload = readPayload(req.body);
  if (!payload || typeof payload !== 'object') {
    res.status(400).json({ok: false, error: 'bad_body'});
    return;
  }

  const first = cleanNumber(payload.first ?? payload.target);
  const second = cleanNumber(payload.second ?? payload.mine);

  if (!first || !second) {
    res.status(400).json({ok: false, error: 'invalid_numbers'});
    return;
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    res.status(500).json({ok: false, error: 'storage_not_configured'});
    return;
  }

  const at = new Date().toISOString();
  const id = `${at.replace(/[-:.TZ]/g, '')}-${Math.random().toString(36).slice(2, 8)}`;
  const entry = {id, first, second, at};
  const pathname = `bainakom/${id}.json`;
  const body = JSON.stringify(entry);

  try {
    let stored;
    try {
      stored = await put(pathname, body, {
        access: 'public',
        contentType: 'application/json',
        addRandomSuffix: true,
        token,
      });
    } catch {
      // A private store refuses public writes; store it privately instead.
      stored = await put(pathname, body, {
        access: 'private',
        contentType: 'application/json',
        addRandomSuffix: true,
        token,
      });
    }

    res.status(200).json({ok: true, id: entry.id, at: entry.at, url: stored.url});
  } catch (error) {
    console.error('save failed:', error && error.message ? error.message : error);
    res.status(500).json({ok: false, error: 'storage_failed'});
  }
}
