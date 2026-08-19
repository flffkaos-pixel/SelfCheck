const fs = require('fs');
const c = fs.readFileSync('index.html', 'utf8');

// 카테고리 정의 찾기
const catMatch = c.match(/categories\s*:\s*\[([\s\S]*?)\]\s*,?\s*(?:symptoms|diseases|Lang|const)/);
if (catMatch) {
  console.log('=== categories 배열 ===');
  console.log(catMatch[1].slice(0, 2000));
} else {
  console.log('categories 패턴 불일치, 우회 탐색');
}

// 암 관련 질환 목록
const dm = c.match(/const\s+db\s*=\s*\[([\s\S]*?)\n\];/);
console.log('db 패턴:', !!dm);