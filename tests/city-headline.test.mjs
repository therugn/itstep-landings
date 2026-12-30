// Город в заголовке первого экрана (решение Ильи 25.11.2026): node --test tests/*.test.mjs (из корня репозитория, Node 20+).
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const SITES = fileURLToPath(new URL('../sites/', import.meta.url));
const IN_CITY = {astana: 'в Астане', almaty: 'в Алматы', shymkent: 'в Шымкенте', karaganda: 'в Караганде', uralsk: 'в Уральске', temirtau: 'в Темиртау', tashkent: 'в Ташкенте', samarkand: 'в Самарканде'};
// Страницы, сделанные до правила. Новые сюда не добавлять; исправили страницу - убрать строку.
const OLD = new Set(['ai-course', 'vibe-coding', 'data-analytics']);

for (const city of Object.keys(IN_CITY)) {
 for (const {name: product} of readdirSync(SITES + city, {withFileTypes: true}).filter(d => d.isDirectory())) {
  const file = `${SITES}${city}/${product}/index.html`;
  if (OLD.has(product) || !existsSync(file)) continue;
  test(`${city}/${product}: город в H1`, () => {
   const h1 = readFileSync(file, 'utf8').match(/<h1[\s\S]*?<\/h1>/)?.[0].replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').toLowerCase() || '';
   assert.ok(h1.includes(IN_CITY[city].toLowerCase()), `в H1 нет «${IN_CITY[city]}»: ${h1}`);
  });
 }
}
