const d = require('./site-data.json');
const cats = [...new Set(d.diseases.map(x => x.category))].sort();
console.log('카테고리별 질환 수:');
for (const c of cats) {
  const items = d.diseases.filter(x => x.category === c);
  console.log(`  ${c}: ${items.length}개`);
  items.forEach(x => console.log(`    ${x.id} ${x.name} (심각도: ${x.severity})`));
}
console.log('\n총:', d.diseases.length, '개');