// Продлёнка — без логотипа Astana Hub (Антон, 02.11 и 11.12.2026): node --test tests/ (из корня репозитория, Node 20+).
// Продлёнка — не продукт Академии, поэтому на её страницах только логотип Академии ШАГ (в Узбекистане — IT STEP Academy).
// Проверяем все страницы sites/<город>/after-school/, включая «Спасибо», и папку assets.
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readdirSync, readFileSync, statSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const SITES = fileURLToPath(new URL('../sites/', import.meta.url));
const files = dir => readdirSync(dir).flatMap(n => {
 const p = join(dir, n);
 return statSync(p).isDirectory() ? files(p) : [p];
});
const AFTER_SCHOOL = readdirSync(SITES)
 .map(city => join(SITES, city, 'after-school'))
 .filter(dir => existsSync(dir));
const HUB = /astana[\s_-]?hub|астана[\s_-]?хаб/i;

test('на страницах продлёнки нет логотипа и упоминаний Astana Hub', () => {
 assert.ok(AFTER_SCHOOL.length >= 7, `папок продлёнки: ${AFTER_SCHOOL.length}`);
 for (const dir of AFTER_SCHOOL) {
  for (const p of files(dir).filter(f => /\.(html|css|js)$/.test(f))) {
   assert.ok(!HUB.test(readFileSync(p, 'utf8')), `${p}: упоминается Astana Hub`);
  }
 }
});

test('в assets продлёнки нет файлов логотипа Astana Hub', () => {
 for (const dir of AFTER_SCHOOL) {
  const hub = files(dir).filter(f => /astana[-_]?hub/i.test(f));
  assert.deepEqual(hub, [], `${dir}: лишние файлы логотипа`);
 }
});
