// scripts/add-cancer-support.js
// index.html DB에 암 증상 추가 + 암 질환들을 종양/암으로 재분류 + 암 증상 부여

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const HTML = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

// ===== 1. 새로운 암 증상 정의 (s127~s140) =====
const newCancerSymptoms = [
  { id: 's127', name: '원인 없는 체중 감소', category: 'cancer', kw: ['unintentional weight loss','체중감소'] },
  { id: 's128', name: '지속적 식욕 부진', category: 'cancer', kw: ['anorexia','식욕부진'] },
  { id: 's129', name: '만성 피로/전신 쇠약', category: 'cancer', kw: ['chronic fatigue','만성피로','전신쇠약'] },
  { id: 's130', name: '2주 이상 지속되는 기침', category: 'cancer', kw: ['persistent cough','기침','혈담'] },
  { id: 's131', name: '혈담/피 섞인 가래', category: 'cancer', kw: ['hemoptysis','혈담','피가래'] },
  { id: 's132', name: '흑변/혈변', category: 'cancer', kw: ['melena','hematochezia','흑변','혈변'] },
  { id: 's133', name: '혈뇨', category: 'cancer', kw: ['hematuria','혈뇨','소변에피'] },
  { id: 's134', name: '잘 낫지 않는 피부 상처/궤양', category: 'cancer', kw: ['non-healing ulcer','피부궤양','상처가안낫'] },
  { id: 's135', name: '점/사마귀 크기·색깔 변화', category: 'cancer', kw: ['mole change','점변화','사마귀'] },
  { id: 's136', name: '뼈 통증(밤에 심함)', category: 'cancer', kw: ['bone pain','뼈통증','야간통증'] },
  { id: 's137', name: '두통 + 구역·구토', category: 'cancer', kw: ['headache nausea','두통','구역','구토','뇌'] },
  { id: 's138', name: '유방/겨드랑이 덩어리', category: 'cancer', kw: ['breast lump','유방덩어리','겨드랑이멍울'] },
  { id: 's139', name: '황달(눈·피부 노래짐)', category: 'cancer', kw: ['jaundice','황달','눈노래짐'] },
  { id: 's140', name: '야간 발한/열', category: 'cancer', kw: ['night sweats','야간발한','림프종'] },
];

// 증상 문자열 생성
const newSymptomLines = newCancerSymptoms.map(s => 
  `    { id:'${s.id}', name:'${s.name}', category:'${s.category}', kw:${JSON.stringify(s.kw)} }`
).join(',\n');

// ===== 2. 암 질환별 추가할 증상 매핑 =====
const cancerSymptomAdditions = {
  'd7':  ['s127','s128','s129','s130','s131','s139'],  // 폐암
  'd11': ['s127','s128','s129','s132','s115'],        // 위암
  'd12': ['s127','s128','s129','s132','s71','s73'],   // 대장암
  'd15': ['s127','s128','s129','s139','s15'],         // 간암
  'd16': ['s127','s128','s129','s139','s115'],        // 췌장암
  'd26': ['s127','s129','s137','s25'],                // 뇌종양
  'd38': ['s134','s135','s40','s43'],                 // 피부암(기저세포암)
  'd39': ['s134','s135','s127'],                      // 악성흑색종
  'd41': ['s127','s129','s133','s16'],                // 신장암
  'd42': ['s127','s129','s133','s47'],                // 방광암
  'd44': ['s127','s129','s133','s48'],                // 전립선암
  'd48': ['s127','s129','s69','s72'],                 // 갑상선암
  'd51': ['s127','s129','s130','s75','s72'],          // 후두암
  'd58': ['s127','s129','s69','s138'],                // 유방암
  'd59': ['s127','s129','s70','s50'],                 // 자궁경부암
  'd60': ['s127','s129','s16','s83','s73'],           // 난소암
  'd61': ['s127','s129','s130','s72','s75'],          // 식도암
  'd62': ['s127','s129','s74','s69','s72','s75'],     // 구강암
  'd70': ['s127','s129','s68','s140','s65','s67'],   // 림프종
  'd157': ['s127','s129','s71','s65','s67','s140'],  // 백혈병
  'd158': ['s127','s129','s136','s54','s65','s67'],  // 다발성골수종
};

let html = HTML;

// ===== 3. 증상 배열에 새 증상들 삽입 (이미 있으면 스킵) =====
if (!html.includes("id:'s127'")) {
  const newSymptomLines = newCancerSymptoms.map(s => 
    `    { id:'${s.id}', name:'${s.name}', category:'${s.category}', kw:${JSON.stringify(s.kw)} }`
  ).join(',\n');
  const symptomInsertMark = `    { id:'s126', name:'피부자극', category:'skin', kw:['irritation','피부자극','살짓가려움'] }\r\n  ],\r\n\r\n  diseases: [`;
  const symptomInsertReplacement = `    { id:'s126', name:'피부자극', category:'skin', kw:['irritation','피부자극','살짓가려움'] },\r\n${newSymptomLines}\r\n  ],\r\n\r\n  diseases: [`;
  if (html.includes(symptomInsertMark)) {
    html = html.replace(symptomInsertMark, symptomInsertReplacement);
    console.log('✅ 새 암 증상 14개 삽입 완료');
  } else {
    console.log('⚠️ 증상 삽입 마커 못 찾음 (이미 삽입됐을 수 있음)');
  }
} else {
  console.log('✅ 암 증상 이미 존재함 (삽입 스킵)');
}

// ===== 4. 각 암 질환: category 변경 + 증상 추가 =====
const lines = html.split(/\r?\n/);
let currentDid = null;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  
  // disease 시작 감지: { id:'dX', ...
  const didMatch = line.match(/\{ id:'(d\d+)'/);
  if (didMatch) {
    currentDid = didMatch[1];
  }
  
  // category 줄 감지: category:'XXX',
  if (currentDid && cancerSymptomAdditions[currentDid]) {
    const catIdx = line.indexOf("category:'");
    if (catIdx !== -1) {
      const before = line.slice(0, catIdx + "category:'".length);
      const after = line.slice(catIdx + "category:'".length);
      const endQuote = after.indexOf("'");
      const oldCat = after.slice(0, endQuote);
      const rest = after.slice(endQuote);
      lines[i] = before + '종양/암' + rest;
      console.log(`✅ ${currentDid} category: ${oldCat} → 종양/암`);
    }
    
    // symptoms 줄 감지 (다음 줄이나 같은 줄일 수 있음)
    let sympLineIdx = i;
    while (sympLineIdx < lines.length && !lines[sympLineIdx].includes("symptoms:[")) sympLineIdx++;
    if (sympLineIdx < lines.length) {
      const sympLine = lines[sympLineIdx];
      const sympStart = sympLine.indexOf("symptoms:[");
      if (sympStart !== -1) {
        const beforeSymp = sympLine.slice(0, sympStart + "symptoms:[".length);
        const afterSymp = sympLine.slice(sympStart + "symptoms:[".length);
        const endBracket = afterSymp.indexOf("]");
        const oldSymps = afterSymp.slice(0, endBracket);
        const restSymp = afterSymp.slice(endBracket);
        
        const existing = oldSymps.split(/['",\s]+/).filter(s => s.startsWith('s'));
        const addSymps = cancerSymptomAdditions[currentDid] || [];
        const merged = [...new Set([...existing, ...addSymps])];
        const newSympsStr = merged.map(s => `'${s}'`).join(',');
        
        lines[sympLineIdx] = beforeSymp + newSympsStr + restSymp;
        console.log(`✅ ${currentDid} 증상 추가: ${merged.join(',')}`);
      }
    }
    currentDid = null;
  }
}

html = lines.join('\r\n');

// ===== 5. 저장 =====
fs.writeFileSync(path.join(ROOT, 'index.html'), html, 'utf8');
console.log('\n✅ index.html 수정 완료');

// 검증
const verify = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
let cancerCount = 0;
for (let i = verify.indexOf("category:'종양/암'"); i !== -1; i = verify.indexOf("category:'종양/암'", i + 1)) cancerCount++;
console.log(`\n검증: '종양/암' 카테고리 질환 수: ${cancerCount}`);
console.log(`새 증상 s127 존재: ${verify.includes("id:'s127'")}`);
console.log(`새 증상 s140 존재: ${verify.includes("id:'s140'")}`);