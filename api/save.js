const { put } = require('@vercel/blob');

function normalize(v) {
  const raw = String(v == null ? '' : v).trim();
  const plus = raw.startsWith('+');
  const digits = raw.replace(/[^0-9]/g, '');
  return (plus ? '+' : '') + digits;
}

function ok(v) {
  return /^\+?[0-9]{7,15}$/.test(v);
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
  const a = normalize(body.a);
  const b = normalize(body.b);
  if (!ok(a) || !ok(b)) {
    res.status(400).json({ ok: false });
    return;
  }
  const entry = { a: a, b: b, t: new Date().toISOString() };
  const name = 'entries/' + Date.now().toString(36) + '-' +
    Math.random().toString(36).slice(2, 8) + '.json';
  try {
    await put(name, JSON.stringify(entry), {
      access: 'private',
      addRandomSuffix: false,
      contentType: 'application/json'
    });
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ ok: false });
  }
};
