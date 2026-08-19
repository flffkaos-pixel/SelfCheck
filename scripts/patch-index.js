#!/usr/bin/env node
// index.html에서 제휴 광고 코드(Products)와 렌더 호출을 제거하는 1회성 패치
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const file = path.join(ROOT, 'index.html');
let html = fs.readFileSync(file, 'utf8');
const origLen = html.length;

// 1) Products 객체(광고 DB + 렌더) 제거: 시작 주석 ~ '}' 직전
  const pStart = html.search(/\/\* =+\r?\n\s*- 네이버 쇼핑 커넥트/);
  const appMarker = html.indexOf('App - 자가진단 애플리케이션');
if (pStart < 0 || appMarker < 0) throw new Error('Products/App markers not found');
const pEnd = html.lastIndexOf('};', appMarker);
html = html.slice(0, pStart) + html.slice(pEnd + 2);

// 2) 렌더 호출 제거
html = html.replace(/^\s*Products\.render\(Products\.match\(filtered\)\);\r?\n/gm, '');

fs.writeFileSync(file, html, 'utf8');
console.log(`Products 제거 완료 (${origLen - html.length} 바이트 감소). 남은 'Products' 참조:`, (html.match(/Products/g) || []).length);