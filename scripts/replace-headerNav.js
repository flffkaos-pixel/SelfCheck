const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const genPath = path.join(ROOT, 'scripts', 'generate-site.js');
const templatePath = path.join(ROOT, 'scripts', 'headerNav-template.js');

const gen = fs.readFileSync(genPath, 'utf8');
const template = fs.readFileSync(templatePath, 'utf8');

// headerNav 함수 전체를 교체 (function headerNav(activePage = 'home') { ... } 까지)
const startMarker = 'function headerNav(activePage = \'home\') {';
const startIdx = gen.indexOf(startMarker);
if (startIdx === -1) {
  console.error('headerNav 함수 시작 못 찾음');
  process.exit(1);
}

// 함수 끝 찾기 (중괄호 매칭)
let braceCount = 0;
let endIdx = -1;
for (let i = startIdx; i < gen.length; i++) {
  if (gen[i] === '{') braceCount++;
  else if (gen[i] === '}') {
    braceCount--;
    if (braceCount === 0) {
      endIdx = i + 1;
      break;
    }
  }
}
if (endIdx === -1) {
  console.error('headerNav 함수 끝 못 찾음');
  process.exit(1);
}

const newGen = gen.slice(0, startIdx) + template + gen.slice(endIdx);
fs.writeFileSync(genPath, newGen, 'utf8');
console.log('headerNav 함수 교체 완료');