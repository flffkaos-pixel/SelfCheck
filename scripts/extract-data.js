#!/usr/bin/env node
// index.html에서 DB(카테고리/증상/질환)와 건강백과 데이터를 추출해 scripts/site-data.json으로 저장
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

function extractDB() {
  const start = html.indexOf('const DB = {');
  const end = html.indexOf('const Lang = {');
  if (start < 0 || end < 0) throw new Error('DB block not found');
  let body = html.slice(start, end);
  body = body.replace(/^const\s+DB\s*=\s*/, '');
  const close = body.lastIndexOf('};');
  body = body.slice(0, close + 1);
  return new Function('return (' + body + ')')();
}

function extractEncyclopedia() {
  const start = html.indexOf('id="encyclopediaContent"');
  const end = html.indexOf('<!-- FAQ Section -->');
  if (start < 0 || end < 0) throw new Error('Encyclopedia block not found');
  const sec = html.slice(start, end);
  const entries = [];
  const cardRe = /<h4[^>]*>([^<]+)<\/h4>\s*<p[^>]*>([^<]+)<\/p>\s*<p[^>]*><strong>(?:위험\s*요인|위험요인):<\/strong>\s*([^<]+)<\/p>\s*<p[^>]*><strong>(?:예방):<\/strong>\s*([^<]+)<\/p>(?:\s*<p[^>]*><strong>(?:치료|치료법):<\/strong>\s*([^<]+)<\/p>)?/g;
  let m;
  while ((m = cardRe.exec(sec)) !== null) {
    entries.push({
      name: m[1].trim(),
      desc: m[2].trim(),
      risk: m[3].trim(),
      prevention: m[4].trim(),
      treatment: (m[5] || '').trim()
    });
  }
  return entries;
}

const DB = extractDB();
const enc = extractEncyclopedia();

function norm(s) {
  return (s || '').replace(/[^가-힣a-zA-Z0-9]/g, '');
}

const normEnc = enc.map(e => ({ ...e, key: norm(e.name) }));

const matched = [];
const unmatched = [];
for (const d of DB.diseases) {
  const key = norm(d.name);
  const found = normEnc.find(e => e.key === key || e.key.includes(key) || key.includes(e.key));
  if (found) matched.push({ id: d.id, dbName: d.name, encName: found.name });
  else unmatched.push({ id: d.id, name: d.name });
}

const data = {
  generatedAt: new Date().toISOString(),
  categories: DB.categories,
  symptoms: DB.symptoms,
  diseases: DB.diseases,
  encyclopedia: enc
};

fs.writeFileSync(path.join(__dirname, 'site-data.json'), JSON.stringify(data, null, 2), 'utf8');

console.log(`DB: ${DB.diseases.length} 질환, ${DB.symptoms.length} 증상, ${DB.categories.length} 카테고리`);
console.log(`백과: ${enc.length} 항목`);
console.log(`질환-백과 매칭: ${matched.length}개, 미매칭: ${unmatched.length}개`);
console.log('\n[미매칭 질환 목록]');
for (const u of unmatched) console.log(`  ${u.id}: ${u.name}`);
console.log('\n[매칭 목록]');
for (const m2 of matched) console.log(`  ${m2.id}: DB[${m2.dbName}] <=> 백과[${m2.encName}]`);