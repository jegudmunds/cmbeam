const { scrypt, createDecipheriv } = require('node:crypto');
const { promisify } = require('node:util');
const { gunzipSync } = require('node:zlib');
const pages = require('./pages.json');
const deriveKey = promisify(scrypt);
const headers = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'private, no-store',
  'Netlify-CDN-Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Referrer-Policy': 'no-referrer'
};
exports.handler = async (event) => {
  const reply = (statusCode, body) => ({statusCode, headers, body});
  if (event.httpMethod !== 'POST') return reply(405, 'Opnaðu verkefnið af síðu kafla 4.');
  if (!event.body || event.body.length > 2048) return reply(400, 'Ógild beiðni.');
  const fields = new URLSearchParams(event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString() : event.body);
  const section = fields.get('section');
  const password = fields.get('password');
  if (!['exercise', 'solution'].includes(section) || !password || password.length > 128) return reply(400, 'Ógild beiðni.');
  const record = pages[section];
  const key = await deriveKey(password, Buffer.from(record.salt, 'base64'), 32);
  const payload = Buffer.from(record.data, 'base64');
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(record.iv, 'base64'));
  decipher.setAAD(Buffer.from(section));
  decipher.setAuthTag(payload.subarray(-16));
  let compressed;
  try {
    compressed = Buffer.concat([decipher.update(payload.subarray(0, -16)), decipher.final()]);
  } catch {
    const path = '/teaching/stae211/chapter-4/timaverkefni/' + (section === 'solution' ? 'lausn/' : '');
    return reply(403, '<!doctype html><html lang="is"><meta charset="utf-8"><title>Rangt lykilorð</title><p>Rangt lykilorð.</p><a href="'+path+'">Reyna aftur</a></html>');
  }
  return reply(200, gunzipSync(compressed).toString('utf8'));
};
