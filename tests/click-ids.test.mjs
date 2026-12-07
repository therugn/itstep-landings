// Идентификаторы клика в заявке и клике мессенджера: node --test tests/ (из корня репозитория, Node 20+).
// 07.12.2026: трафик пойдёт в основном из Meta и TikTok, utm-меток бывает нет. Площадка сама дописывает к ссылке
// идентификатор клика (fbclid - Meta, ttclid - TikTok, gclid - Google, yclid - Яндекс); приёмщик по нему пишет
// в комментарии CRM «Откуда: …». Каждый lead.js, whatsapp.js и telegram.js передаёт все четыре.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync, statSync} from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';

const SITES = fileURLToPath(new URL('../sites/', import.meta.url));
const IDS = {gclid: 'G1', yclid: 'Y1', fbclid: 'F1', ttclid: 'T1'};

function files(name, dir = SITES, out = []) {
 for (const item of readdirSync(dir)) {
  const path = `${dir}${item}`;
  if (statSync(path).isDirectory()) files(name, `${path}/`, out);
  else if (item === name) out.push(path);
 }
 return out;
}

const search = '?' + new URLSearchParams({utm_source: 'tiktok', ...IDS, foo: 'bar'});
const LOC = {href: 'https://x.it-step.kz/mka/' + search, search, origin: 'https://x.it-step.kz', pathname: '/mka/'};

test('lead.js: в заявку уходят gclid, yclid, fbclid, ttclid, чужие параметры - нет', async () => {
 const list = files('lead.js');
 assert.ok(list.length >= 40, `lead.js: ${list.length}`);
 for (const file of list) {
  const {buildPayload} = await import(pathToFileURL(file));
  const p = buildPayload({name: 'Тест', phone: '+77001112233'}, LOC, {cookie: '', documentElement: {dataset: {}}});
  const where = file.slice(SITES.length);
  for (const [k, v] of Object.entries(IDS)) assert.equal(p[k], v, `${where}: ${k}`);
  assert.equal('foo' in p, false, where);
 }
});

test('whatsapp.js и telegram.js: в запись клика уходят gclid, yclid, fbclid, ttclid', async () => {
 const list = [...files('whatsapp.js'), ...files('telegram.js')];
 assert.ok(list.length >= 30, `мессенджеры: ${list.length}`);
 for (const file of list) {
  const {clickPayload} = await import(pathToFileURL(file));
  const p = clickPayload(LOC, 'k7f3');
  for (const [k, v] of Object.entries(IDS)) assert.equal(p[k], v, `${file.slice(SITES.length)}: ${k}`);
 }
});
