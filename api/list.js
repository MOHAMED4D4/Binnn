const { list } = require('@vercel/blob');
const crypto = require('crypto');

function same(a, b) {
  const x = Buffer.from(String(a), 'utf8');
  const y = Buffer.from(String(b), 'utf8');
  if (x.length !== y.length) return false;
  return crypto.timingSafeEqual(x, y);
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false });
    return;
  }
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  body = body || {};
  const expected = process.env.ADMIN_PASSWORD || '';
  if (!expected || !same(body.password || '', expected)) {
    res.status(401).json({ ok: false });
    return;
  }
  try {
    const { blobs } = await list({ prefix: 'entries/', limit: 200 });
    const rows = await Promise.all(blobs.map(async (blob) => {
      try {
        const r = await fetch(blob.url, {
          headers: { authorization: 'Bearer ' + process.env.BLOB_READ_WRITE_TOKEN }
        });
        if (!r.ok) return null;
        const e = await r.json();
        return { a: e.a, b: e.b, t: e.t };
      } catch (e) { return null; }
    }));
    const entries = rows.filter(Boolean).sort((x, y) => String(y.t).localeCompare(String(x.t)));
    res.status(200).json({ ok: true, entries: entries });
  } catch (e) {
    res.status(500).json({ ok: false });
  }
};
