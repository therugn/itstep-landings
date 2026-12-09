// Пиксель TikTok на лендингах: node --test tests/ (из корня репозитория, Node 20+).
// Только Казахстан (*.it-step.kz) — «It-step pixel kz» DCBTTI3C77UEKIUJ9OB0 (БЦ «IT STEP Казахстан», кабинеты Алматы и Астаны).
// Устроен как пиксель Meta (решение Ильи 09.12.2026): загрузчик в <head> страницы продукта и «Спасибо»,
// Lead — строкой ttq.track('Lead') в коде пикселя «Спасибо» сразу после ttq.page(), Contact — клик по мессенджеру.
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readdirSync, readFileSync, statSync} from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';

const SITES = fileURLToPath(new URL('../sites/', import.meta.url));
const PIXEL = 'DCBTTI3C77UEKIUJ9OB0';
const UZ_CITIES = new Set(['tashkent', 'samarkand']);   // как в meta-pixel.test.mjs: новый город Узбекистана — добавить сюда
const read = f => readFileSync(f, 'utf8').replace(/\r\n/g, '\n');   // CRLF после checkout на Windows
const headOf = html => html.slice(0, html.indexOf('</head>'));

/** Лендинги sites/<город>/<продукт> с index.html (корневые переадресации и sites/test не трогаем). */
function landings() {
 const out = [];
 for (const city of readdirSync(SITES)) {
  if (city === 'test' || !statSync(SITES + city).isDirectory()) continue;
  for (const product of readdirSync(SITES + city)) {
   const d = `${SITES}${city}/${product}`;
   if (statSync(d).isDirectory() && existsSync(`${d}/index.html`)) out.push({city, dir: d, kz: !UZ_CITIES.has(city)});
  }
 }
 return out;
}

test('Казахстан: на странице продукта и «Спасибо» пиксель TikTok ровно один, в <head>, после пикселя Meta', () => {
 const kz = landings().filter(x => x.kz);
 assert.ok(kz.length > 0);
 for (const {dir} of kz) {
  for (const page of [`${dir}/index.html`, `${dir}/spasibo/index.html`]) {
   const html = read(page), head = headOf(html);
   assert.equal((html.match(/ttq\.load\(/g) || []).length, 1, `${page}: ttq.load должен быть один раз`);
   assert.ok(head.includes(`ttq.load('${PIXEL}');\n  ttq.page();`), `${page}: нет пикселя ${PIXEL} с ttq.page() в <head>`);
   assert.equal((html.match(/ttq\.page\(\)/g) || []).length, 1, `${page}: ttq.page() ровно один`);
   assert.ok(head.indexOf('<!-- End Meta Pixel Code -->') < head.indexOf('<!-- TikTok Pixel Code Start -->'), `${page}: пиксель TikTok не после Meta`);
  }
 }
});

test('Казахстан, «Спасибо»: ttq.track(\'Lead\') в коде пикселя ровно один раз, на странице продукта Lead нет', () => {
 for (const {dir} of landings().filter(x => x.kz)) {
  const thanks = read(`${dir}/spasibo/index.html`);
  assert.ok(headOf(thanks).includes("ttq.page();\n  ttq.track('Lead');"), `${dir}/spasibo: нет ttq.track('Lead') после ttq.page()`);
  assert.equal((thanks.match(/ttq\.track\('Lead'\)/g) || []).length, 1, `${dir}/spasibo: Lead TikTok должен быть ровно один`);
  assert.ok(!read(`${dir}/index.html`).includes("ttq.track('Lead')"), `${dir}: Lead TikTok на странице продукта`);
 }
});

test('Узбекистан и корневые переадресации — без пикселя TikTok', () => {
 for (const {dir} of landings().filter(x => !x.kz)) {
  for (const page of [`${dir}/index.html`, `${dir}/spasibo/index.html`]) assert.ok(!read(page).includes('analytics.tiktok.com'), page);
 }
 for (const city of readdirSync(SITES)) {
  const f = `${SITES}${city}/index.html`;
  if (existsSync(f)) assert.ok(!read(f).includes('ttq'), f);
 }
});

const FILES = landings().map(x => `${x.dir}/conversion.js`).filter(existsSync);
const {CONVERSIONS, fireConversions, fireWhatsAppClick} = await import(pathToFileURL(FILES[0]));
const fakeWin = () => {
 const calls = [];
 return {calls, gtag: (...a) => calls.push(['gtag', ...a]), fbq: (...a) => calls.push(['fbq', ...a]), ttq: {track: (...a) => calls.push(['ttq', ...a])}};
};

test('копии conversion.js одинаковы на всех лендингах', () => {
 assert.equal(new Set(FILES.map(read)).size, 1, 'conversion.js разошёлся между лендингами');
});

test('клик по мессенджеру — Contact в TikTok; подтверждённая заявка в TikTok из скрипта не уходит', () => {
 const w = fakeWin();
 assert.deepEqual(fireWhatsAppClick(w), ['google-ads', 'meta', 'tiktok']);
 assert.deepEqual(w.calls.filter(c => c[0] === 'ttq'), [['ttq', 'Contact']]);
 const t = fakeWin();
 fireConversions(t);
 assert.deepEqual(t.calls.filter(c => c[0] === 'ttq'), []);
});

test('без пикселя TikTok (Узбекистан, блокировщик) ничего не падает', () => {
 assert.deepEqual(fireWhatsAppClick({ttq: {}}), []);
 assert.deepEqual(fireWhatsAppClick({}), []);
 assert.deepEqual(fireWhatsAppClick({ttq: {track() {}}}), ['tiktok']);
 assert.equal(CONVERSIONS.tiktokPixel, true);
});
