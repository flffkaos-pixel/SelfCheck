// scripts/add-more-diseases.js
// index.html DB에 26개 중요 질환 추가

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

// ===== 1. 새 증상 28개 추가 (s141~s168) =====
const newSymptoms = [
  { id: 's141', name: 'LDL콜레스테롤 상승', category: 'endocrine', kw: ['high LDL','고지혈증','이상지질혈증'] },
  { id: 's142', name: '체질량지수(BMI) 25 이상', category: 'endocrine', kw: ['obesity','비만','과체중','BMI'] },
  { id: 's143', name: '혈중 비타민D 낮음', category: 'endocrine', kw: ['vitamin D deficiency','비타민D결핍'] },
  { id: 's144', name: '상복부 불쾌감/명치통증', category: 'digestive', kw: ['epigastric','명치','상복부'] },
  { id: 's145', name: '내시경에서 용종 발견', category: 'digestive', kw: ['polyp','용종','선종','폴립'] },
  { id: 's146', name: '왼쪽 아랫배 통증/발열', category: 'digestive', kw: ['diverticulitis','게실염','왼쪽복통'] },
  { id: 's147', name: '소변 급박감/빈뇨/절박뇨', category: 'urinary', kw: ['overactive bladder','과민성방광','절박뇨','빈뇨'] },
  { id: 's148', name: '자궁경부 세포진 이상', category: 'urinary', kw: ['CIN','자궁경부이형성증','세포진이상'] },
  { id: 's149', name: '유방 멍울/혹(양성)', category: 'cancer', kw: ['fibroadenoma','유방섬유선종','유방낭종','유방양성'] },
  { id: 's150', name: '목 앞쪽 혹/결절(갑상선)', category: 'cancer', kw: ['thyroid nodule','갑상선결절','목혹'] },
  { id: 's151', name: '등/허리 급성 통증(골절)', category: 'musculoskeletal', kw: ['vertebral fracture','압박골절','골다공증골절'] },
  { id: 's152', name: '청소년기 척추 휘어짐', category: 'musculoskeletal', kw: ['scoliosis','척추측만증','청소년척추'] },
  { id: 's153', name: '무릎 돌림/걸림/붓기', category: 'musculoskeletal', kw: ['meniscus tear','반월상연골파열','무릎돌림'] },
  { id: 's154', name: '운동 중 무릎 무너짐/불안정', category: 'musculoskeletal', kw: ['ACL tear','전방십자인대파열','무릎불안정'] },
  { id: 's155', name: '손목 엄지 쪽 통증/부기', category: 'musculoskeletal', kw: ['de Quervain','드퀘르뱅','엄지손목통증'] },
  { id: 's156', name: '손가락 걸림/딱딱 소리', category: 'musculoskeletal', kw: ['trigger finger','방아쇠수지','손가락걸림'] },
  { id: 's157', name: '뒤꿈치/종아리 통증(아침)', category: 'musculoskeletal', kw: ['achilles tendinitis','아킬레스건염','아침통증'] },
  { id: 's158', name: '발바닥 아치 무너짐/통증', category: 'musculoskeletal', kw: ['flat foot','평발','요족','발아치'] },
  { id: 's159', name: '일시적 마비/언어장애/시야장애', category: 'neurological', kw: ['TIA','일과성허혈발작','일시적마비'] },
  { id: 's160', name: '목 혈관 잡음/뇌졸중 위험', category: 'cardiovascular', kw: ['carotid stenosis','경동맥협착','목잡음'] },
  { id: 's161', name: '가슴 찢어지는 통증/등 통증', category: 'cardiovascular', kw: ['aortic dissection','대동맥박리','대동맥류','찢어지는통증'] },
  { id: 's162', name: '불규칙한 맥박/두근거림', category: 'cardiovascular', kw: ['atrial fibrillation','심방세동','불규칙맥박'] },
  { id: 's163', name: '숨참/가슴 답답/심잡음', category: 'cardiovascular', kw: ['valvular heart disease','심장판막질환','심잡음','판막'] },
  { id: 's164', name: '참을 수 없는 졸림/수면발작', category: 'neurological', kw: ['narcolepsy','기면증','수면발작','주간졸림'] },
  { id: 's165', name: '다리 불편감/밤에 움직임 욕구', category: 'neurological', kw: ['RLS','하지불안증후군','다리불편','밤증상'] },
  { id: 's166', name: '팔다리 마비/시야장애/복시 재발', category: 'neurological', kw: ['multiple sclerosis','다발성경화증','탈수초','시신경염'] },
  { id: 's167', name: '운동 시 숨참/마른기침/피로', category: 'respiratory', kw: ['IPF','특발성폐섬유증','간질성폐질환','폐섬유화'] },
  { id: 's168', name: '운동 시 숨참/실신/오른쪽 심부전', category: 'cardiovascular', kw: ['pulmonary hypertension','폐고혈압','우심부전'] },
];

const newSymptomLines = newSymptoms.map(s => 
  `    { id:'${s.id}', name:'${s.name}', category:'${s.category}', kw:${JSON.stringify(s.kw)} }`
).join(',\r\n');

// ===== 증상 배열에 삽입 (s140 다음) =====
if (!html.includes("id:'s141'")) {
  const symptomInsertMark = `    { id:'s140', name:'야간 발한/열', category:'cancer', kw:["night sweats","야간발한","림프종"] }\r\n  ],\r\n\r\n  diseases: [`;
  const symptomInsertReplacement = `    { id:'s140', name:'야간 발한/열', category:'cancer', kw:["night sweats","야간발한","림프종"] },\r\n${newSymptomLines}\r\n  ],\r\n\r\n  diseases: [`;
  
  if (html.includes(symptomInsertMark)) {
    html = html.replace(symptomInsertMark, symptomInsertReplacement);
    console.log('✅ 새 증상 28개 삽입 완료 (s141~s168)');
  } else {
    console.log('⚠️ 증상 삽입 마커 못 찾음 - 이미 삽입됐거나 형식 다름');
  }
} else {
  console.log('✅ 새 증상 이미 존재함 (삽입 스킵)');
}

// ===== 2. 새 질환 26개 추가 (d206~d231) =====
const newDiseases = [
  { id: 'd206', name: '이상지질혈증(고지혈증)', category: '내분비/대사', severity: 'high',
    symptoms: ['s141','s83','s84','s85','s15','s16'],
    desc: '혈중 콜레스테롤이나 중성지방이 높은 상태로 동맥경화·심혈관질환의 주요 위험인자입니다.',
    action: '저지방·저당 식이, 규칙적 운동, 필요시 스타틴 등 약물 치료. 정기적 지질 검사 필수.',
    actionType: 'warning', home: '기름진 음식 줄이고 식이섬유 충분히 섭취하세요. 주 3회 이상 유산소 운동을 권장합니다.' },
  
  { id: 'd207', name: '비만/과체중', category: '내분비/대사', severity: 'high',
    symptoms: ['s142','s83','s84','s15','s96','s173'],
    desc: '체질량지수(BMI) 25 이상으로 대사증후군, 당뇨, 고혈압, 심혈관질환 위험을 높입니다.',
    action: '식이조절(칼로리 제한, 단백질 위주), 주 150분 이상 유산소+근력운동. 필요시 비만클리닉 상담.',
    actionType: 'warning', home: '하루 500kcal 부족 식단, 주 5회 30분 이상 운동. 간식·야식·당음료 피하세요.' },
  
  { id: 'd208', name: '비타민D결핍', category: '내분비/대사', severity: 'medium',
    symptoms: ['s143','s83','s129','s35','s124','s200'],
    desc: '혈중 25-OH 비타민D 20ng/mL 미만. 골다공증, 근력저하, 면역저하, 우울감과 연관됩니다.',
    action: '비타민D 보충제(의사 처방), 일광욕(하루 15-20분), 등푸른생선·계란·버섯 섭취.',
    actionType: 'info', home: '실내 활동이 많으면 반드시 보충제 고려. 연 1회 혈중 농도 검사 권장.' },
  
  { id: 'd209', name: '헬리코박터파일로리감염', category: '소화기', severity: 'high',
    symptoms: ['s144','s115','s123','s9','s10','s16','s83'],
    desc: '위 점막에 기생하는 세균으로 위염, 위궤양, 위암의 주요 원인. 한국인 감염률 약 50%.',
    action: '요소호기검사/내시경 조직검사로 진단. 제균치료(항생제+제산제 1-2주) 필수. 재감염 주의.',
    actionType: 'warning', home: '공동 식사 시 개인 찬기 사용. 짠음식·탄음식 피하고 금연·금주하세요.' },
  
  { id: 'd210', name: '위·대장 선종(용종)', category: '소화기', severity: 'medium',
    symptoms: ['s145','s115','s9','s10','s16','s83','s73'],
    desc: '내시경에서 발견되는 양성 종양. 선종성 용종은 암으로 진행할 수 있어 제거 권장.',
    action: '내시경적 용종절제술(EMR/ESD) 후 조직검사. 크기·형태·조직형에 따라 추적 내시경 간격 결정.',
    actionType: 'info', home: '40세 이상 2-3년마다 대장내시경. 용종 제거 후 1-3년 내 재검 필수.' },
  
  { id: 'd211', name: '게실염', category: '소화기', severity: 'high',
    symptoms: ['s146','s9','s10','s65','s83','s65','s16'],
    desc: '대장 벽에 주머니(게실)가 생겨 염증이 생긴 상태. 좌하복부 통증·발열 특징.',
    action: '경구/정맥 항생제 치료. 농양/천공 시 배액술/수술 필요. 고섬유질 식이로 재발 예방.',
    actionType: 'danger', home: '발병기엔 저섬유질·유동식. 회복 후 하루 25-30g 섬유질·충분한 수분 섭취.' },
  
  { id: 'd212', name: '과민성방광', category: '비뇨/생식', severity: 'medium',
    symptoms: ['s147','s47','s48','s46','s83'],
    desc: '요로감염 없이 소변 급박감·빈뇨·야간뇨·절박요실금이 있는 상태. 삶의 질 크게 저하.',
    action: '방광훈련(배뇨간격 늘리기), 골반저근운동(케겔), 항콜린제/베타3작용제 약물. 카페인/알코올 제한.',
    actionType: 'info', home: '수분은 하루 1.5-2L 분할 섭취. 카페인·술·탄산·자극적 음식 줄이세요.' },
  
  { id: 'd213', name: '자궁경부이형성증(CIN)', category: '여성/생식', severity: 'medium',
    symptoms: ['s148','s70','s50','s9'],
    desc: '자궁경부 세포에 비정상 변화가 생긴 전암병변. CIN 1/2/3 단계. HPV 감염이 주원인.',
    action: 'CIN1은 경과관찰, CIN2/3은 원추절제술(LEEP/냉동/레이저). HPV 백신 접종으로 예방 가능.',
    actionType: 'warning', home: '만 20세 이상 2년마다 자궁경부세포검사. HPV 백신(9가) 접종 권장.' },
  
  { id: 'd214', name: '유방양성종양(섬유선종/낭종)', category: '여성/생식', severity: 'low',
    symptoms: ['s149','s69','s42','s40','s83'],
    desc: '젊은 여성에서 흔한 양성 혹. 섬유선종(고무공 같은 혹), 낭종(물혹). 암으로 진행 안 함.',
    action: '초음파/유방촬영 추적관찰. 크기 증가/통증 시 맘모톰/절제술 고려. 정기 자가검진·영상검사.',
    actionType: 'info', home: '월경 후 1주일 자가검진. 30세 이상 1-2년마다 유방초음파/촬영 병행.' },
  
  { id: 'd215', name: '갑상선결절', category: '내분비/대사', severity: 'low',
    symptoms: ['s150','s69','s75','s72','s16','s83'],
    desc: '갑상선에 생긴 혹. 초음파 검진 시 30-50%에서 발견. 5-10%만 암. 크기·형태·혈류로 판단.',
    action: '초음파 6-12개월 추적. 의심스러우면 세침흡인검사(FNA). 양성이면 1-2년마다 초음파.',
    actionType: 'info', home: '목 앞쪽 혹 만져지면 내분비내과/외과 방문. 요오드 과다섭취(미역/김 과량) 주의.' },
  
  { id: 'd216', name: '골다공증성 압박골절', category: '근골격계', severity: 'high',
    symptoms: ['s151','s35','s31','s33','s32','s16','s83'],
    desc: '골다공증으로 척추체가 압박되어 납작해지는 골절. 노인 여성 호발. 급성 요통·키 감소.',
    action: '안정·보조기·진통제·골다공증약(비스포스포네이트/데노수맙/테리파라타이드). 심하면 척추성형술.',
    actionType: 'danger', home: '칼슘 800-1000mg/일, 비타민D 800-1000IU/일. 낙상 예방(욕실 손잡이, 조명).' },
  
  { id: 'd217', name: '청소년특발성척추측만증', category: '근골격계', severity: 'medium',
    symptoms: ['s152','s31','s33','s35','s152','s83'],
    desc: '10세 이후 발생 원인 불명 척추 측만(Cobb angle 10° 이상). 여아 호발. 진행 시 호흡곤란·요통.',
    action: 'Cobb 20-40°: 보조기 치료. 40° 이상: 수술(척추유합술). 6개월마다 X-ray 추적.',
    actionType: 'warning', home: '가방 양쪽 어깨 매기. 바른 자세. 수영·코어운동. 학교 검진 놓치지 않기.' },
  
  { id: 'd218', name: '반월상연골파열', category: '근골격계', severity: 'medium',
    symptoms: ['s153','s33','s31','s35','s16','s83'],
    desc: '무릎 반월연골(충격흡수판) 파열. 회전 동작 시 통증·걸림·붓기·잠금 증상.',
    action: '보존치료(안정·물리치료·주사) 3개월 실패 시 관절경 부분절제/봉합술. 재활 필수.',
    actionType: 'info', home: '급성기엔 냉찜질·압박붕대·다리 올리기. 재활로 대퇴사두근 강화.' },
  
  { id: 'd219', name: '전방십자인대파열(ACL)', category: '근골격계', severity: 'high',
    symptoms: ['s154','s33','s31','s35','s16','s83'],
    desc: '무릎 안정성 유지하는 전방십자인대 파열. "뚝" 소리·급성 붓기·불안정감·무너짐.',
    action: '활동적 환자는 관절경 재건술(자가건/타가건) 권장. 수술 후 6-9개월 재활 후 복귀.',
    actionType: 'danger', home: '급성기 RICE(휴식·냉찜질·압박·거상). 수술 전 근력유지(등속성운동) 중요.' },
  
  { id: 'd220', name: '드퀘르뱅병/방아쇠수지', category: '근골격계', severity: 'medium',
    symptoms: ['s155','s156','s31','s35','s16','s83'],
    desc: '엄지 힘줄집 염증(드퀘르뱅) 또는 힘줄 결절로 손가락 걸림(방아쇠수지). 반복 사용이 원인.',
    action: '보조기·소염제·스테로이드주사. 실패 시 힘줄집 유리술(국소마취 10분). 재발 적음.',
    actionType: 'info', home: '엄지/손목 과사용 피하기. 온찜질·스트레칭. 스마트폰 장시간 사용 주의.' },
  
  { id: 'd221', name: '아킬레스건염', category: '근골격계', severity: 'medium',
    symptoms: ['s157','s35','s31','s16','s83'],
    desc: '종아리 근육-발뒤꿈치 연결 힘줄 염증. 아침 기상 시 통증·운동 후 악화·종창.',
    action: '안정·냉찜질·뒤꿈치패드·이심성강화운동(Alfredson). 6개월 실패 시 체외충격파/수술.',
    actionType: 'info', home: '종아리 스트레칭(벽밀기) 하루 3회. 쿠션 좋은 신발. 운동 전후 스트레칭 필수.' },
  
  { id: 'd222', name: '평발/요족', category: '근골격계', severity: 'low',
    symptoms: ['s158','s35','s31','s153','s16','s83'],
    desc: '발 아치가 낮아진 평발(과회내) 또는 높은 요족(과회외). 피로·통증·보행 이상 유발.',
    action: '평발: 아치서포트 깔창·코어/족부근육강화. 요족: 쿠션 깔창·넓은 신발. 소아는 성장 관찰.',
    actionType: 'info', home: '맨발 걷기·발가락 운동(수건집기). 하이힐·딱딱한 신발 피하기.' },
  
  { id: 'd223', name: '일과성허혈발작(TIA)', category: '신경계', severity: 'critical',
    symptoms: ['s159','s25','s19','s20','s22','s24','s83'],
    desc: '뇌혈관 일시 폐쇄로 24시간 내 완전 회복되는 신경증상. 뇌졸중 강력 경고 신호(90일 내 뇌졸중 10-20%).',
    action: '응급실 즉시 방문(뇌MRI/DWI, 경동맥초음파, 심장검사). 항혈소판제/스타틴/위험인자 조절.',
    actionType: 'danger', home: '증상 사라져도 절대 무시금지. 119 또는 응급실 직행. 금연·혈압·당뇨·지질 철저 관리.' },
  
  { id: 'd224', name: '경동맥협착증', category: '심혈관', severity: 'high',
    symptoms: ['s160','s19','s25','s20','s22','s24','s83'],
    desc: '뇌로 가는 경동맥 내막 비후로 내강 좁아짐. 무증상도 많음. 70% 이상 협착 시 뇌졸중 위험 높음.',
    action: '경동맥초음파/CTA/MRA로 진단. 70% 이상 무증상도 수술(경동맥내막절제술/스텐트) 고려.',
    actionType: 'warning', home: '금연 필수. 혈압·당뇨·지질 철저 조절. 목 마사지/강한 회전 피하기.' },
  
  { id: 'd225', name: '대동맥박리/대동맥류', category: '심혈관', severity: 'critical',
    symptoms: ['s161','s19','s114','s22','s10','s82','s83'],
    desc: '대동맥 내막 찢어짐(박리) 또는 혈관 팽창(류). "찢어지는" 흉부/등 통증. 즉각 수술 필요. 마판증후군/고혈압 위험.',
    action: '응급 CT/TOE. 스탠포드 A형: 응급 수술. B형: 약물(혈압조절) ± 스텐트. 생존율 시간과 비례.',
    actionType: 'danger', home: '고혈압 환자 정기 CT/초음파. 갑작스러운 찢어지는 흉통·등통 즉시 119.' },
  
  { id: 'd226', name: '심방세동', category: '심혈관', severity: 'high',
    symptoms: ['s162','s19','s3','s83','s25','s22'],
    desc: '심방이 불규칙하게 떨리며 혈전 생성→뇌졸중 위험 5배. 맥박 불규칙·두근거림·피로·숨참.',
    action: '심전도/홀터/심장초음파. 항응고제(CHA2DS2-VASc≥2) 필수. 빈도/율 조절 약물/절제술.',
    actionType: 'danger', home: '맥박 자가측정(손목/목). 불규칙하면 즉시 병원. 금주·카페인 제한·수면무호흡 치료.' },
  
  { id: 'd227', name: '심장판막질환(대동맥/승모판막)', category: '심혈관', severity: 'high',
    symptoms: ['s163','s19','s3','s22','s83','s25'],
    desc: '판막 협착/역류로 심장 부하 증가. 무증상→운동 시 숨참·가슴답답·실신·심잡음. 류마티스열/퇴행성/선천성 원인.',
    action: '심장초음파로 진단. 중증 무증상도 수술(판막치환/성형/TAVI) 고려. 정기 초음파 추적.',
    actionType: 'warning', home: '치과치료 전 예방적 항생제(심내막염 예방). 정기 심장초음파. 감염성심내막염 주의.' },
  
  { id: 'd228', name: '기면증/하지불안증후군', category: '신경계', severity: 'medium',
    symptoms: ['s164','s165','s78','s83','s76','s77'],
    desc: '기면증: 주간 과도한 졸림/수면발작/탈력발작/수면마비/입면환각. RLS: 저녁/누우면 다리 불편감·움직이고 싶음. 철분부족/도파민 연관.',
    action: '수면다원검사/MSLT. 기면증: 모다피닐/목시시딘/옥시베이트. RLS: 철분보충/도파민작용제/가바펜틴.',
    actionType: 'info', home: '규칙적 수면시간. 카페인/술 제한. 다리 마사지/온찜질. 철분제(페리틴<50 시).' },
  
  { id: 'd229', name: '다발성경화증', category: '신경계', severity: 'high',
    symptoms: ['s166','s25','s19','s20','s27','s31','s83'],
    desc: '중추신경 탈수초 질환. 시신경염/사지마비/감각이상/복시/배뇨장애/피로가 재발-완화 반복. 젊은 여성 호발.',
    action: '뇌/척수 MRI+조영제, 뇌척수액, 유발전위. 급성기 스테로이드 펄스. 재발방지제(인터페론/핑골리모드/오크렐리주맙 등).',
    actionType: 'danger', home: '열(목욕/사우나/운동) 피하기. 비타민D 보충. 금연. 정기 MRI 추적.' },
  
  { id: 'd230', name: '특발성폐섬유증(IPF)', category: '호흡기', severity: 'critical',
    symptoms: ['s167','s1','s2','s3','s19','s83','s129'],
    desc: '원인 모르는 폐 섬유화로 폐가 딱딱해져 숨참·마른기침·피로 악화. 60세 이상 남성 호발. 예후 불량(중앙생존 3-5년).',
    action: 'HRCT(벌집모양), 폐기능검사(제한성). 항섬유화제(피르페니돈/닌테다닙)로 진행 지연. 산소치료/폐이식 고려.',
    actionType: 'danger', home: '금연 필수. 감기/독감/폐렴구균 백신. 가습기 사용. 호흡재활. 감염 예방 철저.' },
  
  { id: 'd231', name: '폐고혈압', category: '심혈관', severity: 'critical',
    symptoms: ['s168','s19','s3','s22','s83','s129','s25'],
    desc: '폐동맥 압력 상승→우심부전. 숨참·피로·실신·오른쪽 상복부 통증·부종. 결합조직질환/선천심질환/약물/특발성 동반.',
    action: '심장초음파(TR velocity), 우심도자검사 확진. 혈관확장제(ERA/PDE5i/프로스타사이클린), 항응고제, 이뇨제, 산소.',
    actionType: 'danger', home: '고도/임신/수술 피하기. 감염 예방. 정기 심장초음파/6분걷기검사. 임신 금기.' },
];

const newDiseaseLines = newDiseases.map(d => {
  return `    { id:'${d.id}', name:'${d.name}', category:'${d.category}', severity:'${d.severity}',\r\n      symptoms:[${d.symptoms.map(s => `'${s}'`).join(',')}],\r\n      desc:'${d.desc}',\r\n      action:'${d.action}',\r\n      actionType:'${d.actionType}',\r\n      home:'${d.home}' }`;
}).join(',\r\n');

// d205 다음에 삽입
if (!html.includes("id:'d206'")) {
  const diseasesEndMark = `    { id:'d205', name:'가벼운 피부자극(접촉성)', category:'피부', severity:'low',\r\n      symptoms:['s126','s41','s40'],\r\n      desc:'세제, 화장품, 땋는 옷 등으로 인한 피부 자극. 붉고 가려운 증상이 나타나며 자극물질을 피하면 가라앉습니다.',\r\n      action:'의심되는 자극 물질을 확인해 피하세요. 미온수로 씻고 보습을 충분히 하세요. 가려움이 심하면 항히스타민제를 복용하세요.',\r\n      actionType:'info',\r\n      home:'자극이 있는 세제·향수·염색제를 피하고 순한 보습제를 꾸준히 바르세요. 목욕 후 3분 안에 보습제를 발라줍니다.' }`;
  
  const diseasesEndReplacement = diseasesEndMark + ',\r\n' + newDiseaseLines;
  
  if (html.includes(diseasesEndMark)) {
    html = html.replace(diseasesEndMark, diseasesEndReplacement);
    console.log('✅ 새 질환 26개 추가 완료 (d206~d231)');
  } else {
    console.error('❌ diseases 배열 끝 마커 못 찾음');
    process.exit(1);
  }
} else {
  console.log('✅ 새 질환 이미 존재함 (추가 스킵)');
}

// ===== 3. 저장 =====
fs.writeFileSync(path.join(ROOT, 'index.html'), html, 'utf8');
console.log('\n✅ index.html 수정 완료');

// 검증
const verify = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const addedCount = (verify.match(/id:'d2\d\d'/g) || []).length;
console.log(`검증: 새로 추가된 질환 수 (d206~): ${addedCount}`);
console.log(`새 증상 s141 존재: ${verify.includes("id:'s141'")}`);
console.log(`새 증상 s168 존재: ${verify.includes("id:'s168'")}`);