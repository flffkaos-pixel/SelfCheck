const d = require('./site-data.json');
const cancerNames = /암|leukemia|lymphoma|melanoma|myeloma|종양|tumor/i;
console.log('=== 암 관련 질환 목록 (현재 카테고리/증상) ===');
for (const x of d.diseases) {
  if (cancerNames.test(x.name)) {
    console.log(x.id, '|', x.name, '|', x.category, '|', JSON.stringify(x.symptoms));
  }
}
console.log('\n=== cancer 카테고리 증상 ===');
for (const s of d.symptoms) if (s.category === 'cancer') console.log(s.id, s.name);