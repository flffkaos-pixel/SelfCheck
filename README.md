# SelfCheck - HealSense 건강 자가진단

증상을 선택하여 가능한 질환을 확인할 수 있는 무료 온라인 자가진단 도구 + 건강백과입니다. 감기부터 암까지 205여 가지 질환을 자가진단할 수 있으며, 질환별 상세 정보를 건강백과에서 제공합니다.

사이트: https://symptomcheck.pages.dev

## 주요 기능

- **14개 증상 카테고리**: 호흡기, 소화기, 심혈관, 신경계, 근골격계, 피부, 비뇨/생식, 내분비/대사, 이비인후과, 안과, 감염성, 종양/암, 정신건강, 전신
- **126개 증상**: 각 증상 검색 가능
- **205개 질환 DB**: 감기부터 폐암, 뇌졸중, 각종 암까지 포함
- **4단계 진단 프로세스**: 카테고리 선택 → 증상 선택 → 증상 기간·건강정보 → 결과 분석
- **매칭 알고리즘**: 증상 일치도, 위험도, 지속 기간을 종합 분석
- **개인정보 보호**: 모든 처리가 브라우저에서 이루어지며 서버로 데이터가 전송되지 않음
- **건강백과**: 질환별 개별 페이지(증상·원인·위험요인·예방·치료), 카테고리 랜딩 페이지

## 사이트 구조

```
/
├── index.html          # 자가진단 도구 (SPA)
├── health/             # 건강백과 홈 + 14개 카테고리 랜딩
├── diseases/           # 질환별 상세 페이지 (205개)
├── research/           # 건강 가이드 아티클
├── about.html          # 서비스 소개 / 운영 정보 (URL: /about)
├── privacy.html        # 개인정보처리방침 (URL: /privacy)
├── terms.html          # 이용약관 (URL: /terms)
├── disclaimer.html     # 의료 면책 (URL: /disclaimer)
├── sitemap.xml
├── robots.txt
└── rss.xml / feed.xml
```

## 콘텐츠 생성

`index.html`의 DB(질환/증상)와 건강백과 데이터를 추출해 정적 페이지를 생성합니다.

```bash
node scripts/extract-data.js      # index.html → scripts/site-data.json
node scripts/generate-site.js     # site-data.json + content-data.js → 전체 페이지 생성
node scripts/check-links.js       # 내부 링크 무결성 검사
```

- `scripts/content-data.js`: 카테고리 에디토리얼, 질환별 위험요인/예방/치료, 심각도 지침 (수동 관리)
- 콘텐츠 갱신 후 `generate-site.js`를 다시 실행하면 사이트 전체가 재생성됩니다.

## 로컬 실행

정적 호스팅이므로 파일을 바로 열거나 정적 서버로 띄우면 됩니다.

```bash
npx serve .   # 또는 python -m http.server
```

## ⚠️ 의료 면책 공지

이 자가진단과 건강백과는 **참고용**이며 의학적 진단을 대체하지 않습니다. 정확한 진단을 위해 반드시 의사와 상담하시기 바랍니다. 응급 상황(심한 흉통, 호흡곤란, 편측 마비, 의식 저하 등)이 의심되면 **즉시 119에 연락**하세요.

## 응급 연락처

- **응급의료**: 119
- **자살예방 상담전화**: 1393
- **정신건강위기상담전화**: 1577-0199
- **건강보험심사평가원**: [www.hira.or.kr](https://www.hira.or.kr)
- **질병관리청**: [www.kdca.go.kr](https://www.kdca.go.kr)

## 기술 스택

- HTML5 / CSS3 / Vanilla JavaScript (외부 라이브러리 없음)
- Cloudflare Pages 정적 배포

## 라이선스

MIT License