#!/usr/bin/env node
// site-data.json + content-data.js → 정적 페이지 생성
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA = require('./site-data.json');
const { CATEGORY_INFO, DISEASE_EXTRA, SEVERITY, COMMON_RED_FLAGS } = require('./content-data.js');

const SITE = 'https://symptomcheck.pages.dev';
const TODAY = '2026-08-19';
const BRAND = 'HealSense';

const out = (rel) => path.join(ROOT, rel);
fs.mkdirSync(out('health'), { recursive: true });
fs.mkdirSync(out('diseases'), { recursive: true });

function esc(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Cloudflare Pages가 *.html → 확장자 없는 URL로 308 리다이렉트하므로,
// 사이트 URL에서 .html을 제거해 canonical/내부 링크를 정규화한다.
function finalize(s) {
  return String(s).replace(/(https:\/\/symptomcheck\.pages\.dev\/[^"'\s<>]+?)\.html/g, '$1');
}

// ---- 카테고리 표준화 ----
const CAT_MAP = {
  '호흡기': '호흡기', '소화기': '소화기', '심혈관': '심혈관',
  '신경계': '신경계', '신경': '신경계',
  '근골격계': '근골격계', '근골격': '근골격계',
  '피부': '피부', '비뇨/생식': '비뇨/생식', '여성/생식': '비뇨/생식',
  '내분비/대사': '내분비/대사', '내분비': '내분비/대사', '면역': '내분비/대사',
  '이비인후과': '이비인후과', '이비인후': '이비인후과', '안과': '안과',
  '감염성': '감염성', '감염': '감염성', '종양/암': '종양/암', '암': '종양/암',
  '정신건강': '정신건강', '정신': '정신건강', '전신': '전신'
};

// ---- 슬러그 ----
function slugFrom(name, id) {
  let s = String(name)
    .replace(/[()\[\]]/g, '-')
    .replace(/[\/\\]/g, '-')
    .replace(/[^가-힣a-zA-Z0-9\-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
  return s || id;
}
const slugSet = new Set();
function uniqueSlug(name, id) {
  let s = slugFrom(name, id);
  if (slugSet.has(s)) { s = `${s}-${id}`; }
  slugSet.add(s);
  return s;
}

// ---- 백과 매칭 (DB 질환 → 백과 항목) ----
function norm(s) { return String(s || '').replace(/[^가-힣a-zA-Z0-9]/g, ''); }
const encByKey = new Map();
DATA.encyclopedia.forEach(e => {
  const k = norm(e.name);
  if (!encByKey.has(k)) encByKey.set(k, e);
});
function findEnc(d) {
  const key = norm(d.name);
  if (encByKey.has(key)) return encByKey.get(key);
  for (const [k, e] of encByKey) {
    if (k.includes(key) || key.includes(k)) return e;
  }
  return null;
}

// ---- 질환별 메타 ----
function diseaseMeta(d) {
  const enc = findEnc(d);
  const extra = DISEASE_EXTRA[d.id];
  return {
    risk: (extra && extra.risk) || (enc && enc.risk) || null,
    prevention: (extra && extra.prevention) || (enc && enc.prevention) || null,
    treatment: (extra && extra.treatment) || (enc && enc.treatment) || null
  };
}

function symptomNames(symptoms) {
  return symptoms
    .map(id => DATA.symptoms.find(s => s.id === id))
    .filter(Boolean)
    .map(s => s.name);
}

// ---- 스타일 & Tailwind ----
const CSS = `
:root{--primary:#00408b;--primary-light:#e0eeff;--ink:#17173d;--muted:#5b6070;--line:#e2e4ee;--bg:#f7f8fc;--card:#ffffff;--red:#c62828;--orange:#ef6c00}
*{margin:0;padding:0;box-sizing:border-box}
body{color:var(--ink);background:var(--bg);line-height:1.7}
a{color:var(--primary);text-decoration:none}
a:hover{text-decoration:underline}
.container{max-width:980px;margin:0 auto;padding:0 20px}
header.site{background:var(--card);border-bottom:1px solid var(--line);position:sticky;top:0;z-index:10}
.header-inner{max-width:980px;margin:0 auto;padding:12px 20px;display:flex;align-items:center;gap:24px}
.brand{font-weight:800;font-size:20px;color:var(--primary)}
nav.main{display:flex;gap:16px;flex-wrap:wrap}
nav.main a{color:var(--ink);font-size:15px;font-weight:600}
nav.main a:hover{color:var(--primary);text-decoration:none}
.breadcrumb{font-size:13px;color:var(--muted);margin:24px 0 8px}

/* index.html과 동일한 로고/헤드라인 스타일 강제 적용 */
.text-headline-md{font-size:1.5rem}
.font-headline-md{font-weight:600;line-height:2rem}
.text-body-md{font-size:1rem}
.font-body-md{font-weight:500}
.text-label-sm{font-size:0.875rem}
.font-label-sm{font-weight:500}
.text-label-md{font-size:1rem}
.font-label-md{font-weight:600}
.breadcrumb a{color:var(--muted)}
.breadcrumb a:hover{color:var(--primary)}
h1{font-size:30px;line-height:1.35;margin:8px 0 12px}
h2{font-size:21px;margin:28px 0 10px;padding-bottom:6px;border-bottom:2px solid var(--primary-light)}
h3{font-size:17px;margin:18px 0 8px}
p{margin-bottom:12px}
ul,ol{margin:0 0 12px 22px}
li{margin-bottom:4px}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px 22px;margin-bottom:16px}
.meta{font-size:13px;color:var(--muted);margin-bottom:16px}
.badge{display:inline-block;padding:3px 12px;border-radius:999px;font-size:12px;font-weight:700;color:#fff}
.tag{display:inline-block;padding:2px 10px;border-radius:999px;font-size:12px;background:var(--primary-light);color:var(--primary);margin:0 4px 6px 0}
.alert{border:1px solid #f3c6c6;background:#fdf0f0;border-left:5px solid var(--red);border-radius:10px;padding:14px 18px;margin:18px 0}
.alert h3{color:var(--red);margin:0 0 8px}
.alert ul{margin-bottom:0}
.warn{border:1px solid #f5d9a8;background:#fdf6e8;border-left:5px solid var(--orange);border-radius:10px;padding:14px 18px;margin:18px 0}
.cta{display:block;background:var(--primary);color:#fff;text-align:center;padding:14px 20px;border-radius:12px;font-weight:700;font-size:16px;margin:20px 0}
.cta:hover{background:#002f66;text-decoration:none}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}
.tile{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px 18px}
.tile h3{font-size:16px;margin:0 0 6px}
.tile p{font-size:14px;color:var(--muted);margin:0}
.tile .cnt{font-size:12px;color:var(--muted);margin-top:8px}
.related{display:flex;flex-wrap:wrap;gap:8px}
.related a{background:var(--card);border:1px solid var(--line);border-radius:999px;padding:6px 14px;font-size:14px}
.source{font-size:13px;color:var(--muted)}
footer.site{background:var(--card);border-top:1px solid var(--line);margin-top:48px;padding:32px 0 24px}
.footer-grid{max-width:980px;margin:0 auto;padding:0 20px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:24px}
.footer-grid h4{font-size:14px;margin-bottom:10px}
.footer-grid ul{list-style:none;margin:0;padding:0}
.footer-grid li{margin-bottom:6px;font-size:14px}
.footer-grid a{color:var(--muted)}
footer.site{background:var(--card);border-top:1px solid var(--line);margin-top:48px;padding:32px 0 24px}
.footer-grid{max-width:980px;margin:0 auto;padding:0 20px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:24px}
.footer-grid h4{font-size:14px;margin-bottom:10px}
.footer-grid ul{list-style:none;margin:0;padding:0}
.footer-grid li{margin-bottom:6px;font-size:14px}
.footer-grid a{color:var(--muted)}
.copyright{max-width:980px;margin:16px auto 0;padding:0 20px;font-size:13px;color:var(--muted)}
.footnote{max-width:980px;margin:8px auto 0;padding:0 20px;font-size:12px;color:var(--muted);line-height:1.6}
@media(max-width:640px){h1{font-size:24px}.header-inner{flex-direction:column;align-items:flex-start;gap:8px;padding-bottom:16px}}
`;

// Tailwind config (index.html과 동일)
const TAILWIND_CONFIG = `
<script>
  tailwind.config = {
    darkMode: "class",
    theme: {
      extend: {
        colors: {
          "primary": "#00408b",
          "surface": "#fcf8ff",
          "surface-container": "#efecff",
          "surface-container-low": "#f5f2ff",
          "surface-container-high": "#e8e6ff",
          "surface-container-highest": "#d8d6ff",
          "surface-dim": "#d8d6ff",
          "surface-tint": "#00408b",
          "surface-variant": "#e1dfff",
          "surface-container-lowest": "#fff",
          "on-surface": "#17173d",
          "on-surface-variant": "#424752",
          "on-primary": "#ffffff",
          "on-primary-container": "#bfd2ff",
          "on-primary-fixed": "#001a41",
          "on-primary-fixed-variant": "#004493",
          "primary-container": "#adc7ff",
          "primary-fixed": "#dee0ff",
          "primary-fixed-dim": "#adc7ff",
          "primary": "#00408b",
          "primary-fixed": "#dee0ff",
          "outline": "#727784",
          "outline-variant": "#c2c7d1",
          "text-primary": "#00408b",
          "text-on-surface": "#17173d",
          "text-on-surface-variant": "#424752",
          "text-on-primary": "#ffffff",
          "text-primary-fixed": "#001a41",
          "text-on-primary-fixed": "#ffffff",
        },
        fontFamily: {
          sans: ['Manrope', 'sans-serif'],
          'material-symbols': ['Material Symbols Outlined', 'sans-serif']
        }
      }
    }
  }
</script>
`;

const TAILWIND_CDN = `<script src="https://cdn.tailwindcss.com"></script>`;
const GOOGLE_FONTS = `<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet"/><link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet"/>`;

// head()에 Tailwind/Fonts 포함
function head(title, desc, canonical, schema) {
  const json = schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : '';
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}"/>
<meta name="robots" content="index,follow,max-image-preview:large"/>
<link rel="canonical" href="${canonical}"/>
<meta property="og:type" content="website"/>
<meta property="og:site_name" content="${BRAND}"/>
<meta property="og:title" content="${esc(title)}"/>
<meta property="og:description" content="${esc(desc)}"/>
<meta property="og:url" content="${canonical}"/>
<meta property="og:locale" content="ko_KR"/>
<meta property="og:image" content="${SITE}/og-image.png"/>
<meta name="twitter:card" content="summary_large_image"/>
${TAILWIND_CDN}
${GOOGLE_FONTS}
${TAILWIND_CONFIG}
<style>${CSS}</style>
${json}
</head>
<body>`;
}
function head(title, desc, canonical, schema) {
  const json = schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : '';
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}"/>
<meta name="robots" content="index,follow,max-image-preview:large"/>
<link rel="canonical" href="${canonical}"/>
<meta property="og:type" content="website"/>
<meta property="og:site_name" content="${BRAND}"/>
<meta property="og:title" content="${esc(title)}"/>
<meta property="og:description" content="${esc(desc)}"/>
<meta property="og:url" content="${canonical}"/>
<meta property="og:locale" content="ko_KR"/>
<meta property="og:image" content="${SITE}/og-image.png"/>
<meta name="twitter:card" content="summary_large_image"/>
${TAILWIND_CDN}
${GOOGLE_FONTS}
${TAILWIND_CONFIG}
<style>${CSS}</style>
${json}
</head>
<body>`;
}

// scripts/generate-site.js (headerNav 함수만 교체용)
// index.html 헤더와 공백/들여쓰기/줄바꿈 100% 일치
// activePage: 'home' | 'health' | 'chronic' | 'faq'

function headerNav(activePage = 'home') {
  const isHome = activePage === 'home';
  const isHealth = activePage === 'health';
  const isChronic = activePage === 'chronic';
  const isFaq = activePage === 'faq';

  // index.html 헤더와 공백/들여쓰기/줄바꿈 100% 일치 (CRLF 제외)
  // 차이점만: logo onclick(App.goToStep→window.location.href), health href 상대경로(/health/),
  // lang onclick(App.toggleLang→window.location.href), activePage 분기
  return `<header class="w-full top-0 sticky z-50 bg-surface border-b border-outline-variant" role="banner">
<div class="flex justify-between items-center max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop px-12 h-20">
<div class="flex items-center gap-8">
<span class="text-headline-md font-headline-md text-primary cursor-pointer" onclick="window.location.href='${SITE}/'">${BRAND}</span>
<nav class="hidden md:flex gap-6">
<a class="font-body-md text-body-md ${isHome ? 'text-primary font-bold border-b-2 border-primary' : 'text-on-surface-variant hover:text-primary'} pb-1 cursor-pointer ${isHome ? 'transition-all' : 'transition-colors'} duration-200" href="${SITE}/">자가진단</a>
    <a class="font-body-md text-body-md ${isHealth ? 'text-primary font-bold border-b-2 border-primary' : 'text-on-surface-variant hover:text-primary'} pb-1 cursor-pointer ${isHealth ? 'transition-all' : 'transition-colors'} duration-200" href="/health/">건강 백과</a>
<a class="font-body-md text-body-md ${isChronic ? 'text-primary font-bold border-b-2 border-primary' : 'text-on-surface-variant hover:text-primary'} pb-1 cursor-pointer ${isChronic ? 'transition-all' : 'transition-colors'} duration-200" href="${SITE}/#chronic">만성질환 관리</a>
<a class="font-body-md text-body-md ${isFaq ? 'text-primary font-bold border-b-2 border-primary' : 'text-on-surface-variant hover:text-primary'} pb-1 cursor-pointer ${isFaq ? 'transition-all' : 'transition-colors'} duration-200" href="${SITE}/#faq">FAQ</a>
</nav>
</div>
<div class="flex items-center gap-4">
<button id="langToggle" onclick="window.location.href=window.location.href.split('?')[0]+'?lang=en'" class="text-label-sm font-label-sm px-3 py-1.5 border border-outline-variant rounded-full text-on-surface-variant hover:border-primary hover:text-primary transition-all" aria-label="영어">English</button>
<button id="mobileMenuBtn" class="md:hidden material-symbols-outlined text-on-surface" aria-label="메뉴">menu</button>
</div>
</div>
<div id="mobileMenu" class="hidden md:hidden border-t border-outline-variant bg-surface">
<nav class="flex flex-col px-margin-mobile py-4 gap-3">
<a class="font-body-md text-body-md ${isHome ? 'text-primary font-bold' : 'text-on-surface-variant'} cursor-pointer" href="${SITE}/">자가진단</a>
    <a class="font-body-md text-body-md ${isHealth ? 'text-primary font-bold' : 'text-on-surface-variant'} cursor-pointer" href="/health/">건강 백과</a>
<a class="font-body-md text-body-md ${isChronic ? 'text-primary font-bold' : 'text-on-surface-variant'} cursor-pointer" href="${SITE}/#chronic">만성질환 관리</a>
<a class="font-body-md text-body-md ${isFaq ? 'text-primary font-bold' : 'text-on-surface-variant'} cursor-pointer" href="${SITE}/#faq">FAQ</a>
</nav>
</div>
</header>
<script>
(function(){
  var btn=document.getElementById('mobileMenuBtn');
  var menu=document.getElementById('mobileMenu');
  if(btn&&menu){
    btn.addEventListener('click',function(){
      var open=menu.classList.toggle('hidden');
      btn.setAttribute('aria-expanded',!open);
    });
    menu.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click',function(){
        menu.classList.add('hidden');
      });
    });
    document.addEventListener('click',function(e){
      if(!menu.contains(e.target)&&!btn.contains(e.target)){
        menu.classList.add('hidden');
      }
    });
  }
})();
</script>`;
}

function footerSite() {
  return `<footer class="site">
  <div class="footer-grid">
    <div>
      <h4>${BRAND}</h4>
      <ul>
        <li><a href="${SITE}/">증상 자가진단</a></li>
        <li><a href="${SITE}/health/">건강백과</a></li>
        <li><a href="${SITE}/about.html">서비스 소개</a></li>
      </ul>
    </div>
    <div>
      <h4>법적 고지</h4>
      <ul>
        <li><a href="${SITE}/privacy.html">개인정보처리방침</a></li>
        <li><a href="${SITE}/terms.html">이용약관</a></li>
        <li><a href="${SITE}/disclaimer.html">의료 면책</a></li>
      </ul>
    </div>
    <div>
      <h4>응급 연락처</h4>
      <ul>
        <li><a href="tel:119">응급의료 119</a></li>
        <li><a href="tel:1393">자살예방 1393</a></li>
        <li><a href="tel:1577-0199">정신건강 1577-0199</a></li>
      </ul>
    </div>
  </div>
  <div class="copyright">© 2026 ${BRAND}. 본 사이트는 의학적 진단을 제공하지 않으며, 모든 정보는 교육·참고용입니다.</div>
  <div class="footnote">응급 상황(심한 가슴 통증, 호흡곤란, 편측 마비, 의식 저하, 심한 출혈 등)에서는 이 사이트를 보지 말고 즉시 119에 연락하세요.</div>
</footer>`;
}

function breadcrumb(items) {
  return `<nav class="breadcrumb">${items.map((it, i) => {
    const sep = i > 0 ? ' › ' : '';
    return sep + (it.href ? `<a href="${it.href}">${esc(it.label)}</a>` : `<span>${esc(it.label)}</span>`);
  }).join('')}</nav>`;
}

// ---- 데이터 가공 ----
const canonicalCatName = (raw) => CAT_MAP[raw] || raw;
const diseasesByCat = {};
for (const d of DATA.diseases) {
  const c = canonicalCatName(d.category);
  (diseasesByCat[c] = diseasesByCat[c] || []).push(d);
}
// 카테고리 정렬 순서는 CATEGORY_INFO 정의 순서 유지
const catOrder = Object.keys(CATEGORY_INFO);
const diseaseSlugs = {};
for (const d of DATA.diseases) diseaseSlugs[d.id] = uniqueSlug(d.name, d.id);

const catDir = {
  '호흡기': 'respiratory', '소화기': 'digestive', '심혈관': 'cardiovascular',
  '신경계': 'neurological', '근골격계': 'musculoskeletal', '피부': 'skin',
  '비뇨/생식': 'urinary', '내분비/대사': 'endocrine', '이비인후과': 'ent',
  '안과': 'ophthalmic', '감염성': 'infectious', '종양/암': 'cancer',
  '정신건강': 'mental', '전신': 'general'
};

// ================= 질환 상세 페이지 =================
function diseasePage(d) {
  const cat = canonicalCatName(d.category);
  const meta = diseaseMeta(d);
  const sev = SEVERITY[d.severity] || SEVERITY.low;
  const symptoms = symptomNames(d.symptoms);
  const catInfo = CATEGORY_INFO[cat];
  const risk = meta.risk || (catInfo && catInfo.risk) || '위험 요인은 개인에 따라 다릅니다. 정확한 평가는 의료진과 상담하세요.';
  const prevention = meta.prevention || (catInfo && catInfo.prevention) || '규칙적인 생활 습관과 정기 건강검진이 중요합니다.';
  const treatment = meta.treatment || d.action || '증상에 맞는 적절한 치료가 필요합니다. 반드시 의료진과 상담하세요.';
  const related = (diseasesByCat[cat] || []).filter(x => x.id !== d.id).slice(0, 8);
  const url = `${SITE}/diseases/${diseaseSlugs[d.id]}.html`;
  const desc = `${d.name}의 주요 증상, 위험 요인, 예방과 치료 방법을 정리한 건강백과 정보입니다. ${d.desc}`;

  const redFlags = sev.redFlags.length ? sev.redFlags : COMMON_RED_FLAGS;

  const body = `
${headerNav('health')}
<main class="container">
${breadcrumb([
  { label: '홈', href: `${SITE}/` },
  { label: '건강백과', href: `${SITE}/health/` },
  { label: catInfo ? catInfo.title : cat, href: `${SITE}/health/${catDir[cat]}.html` },
  { label: d.name }
])}
<h1>${esc(d.name)}</h1>
<p class="meta">최종 수정일: ${TODAY} · ${esc(catInfo ? catInfo.title : cat)} · <span class="badge" style="background:${sev.color}">심각도 ${sev.label}</span></p>

<section class="card">
  <h2>정의</h2>
  <p>${esc(d.desc)}</p>
</section>

<section class="card">
  <h2>주요 증상</h2>
  <p>${symptoms.map(s => `<span class="tag">${esc(s)}</span>`).join('') || '증상 정보가 없습니다.'}</p>
</section>

<section class="card">
  <h2>위험 요인</h2>
  <p>${esc(risk)}</p>
</section>

<section class="card">
  <h2>예방</h2>
  <p>${esc(prevention)}</p>
</section>

<section class="card">
  <h2>치료 및 관리</h2>
  <p>${esc(treatment)}</p>
</section>

<section class="card">
  <h2>지금 바로 할 수 있는 대처</h2>
  <p>${esc(d.action || '증상이 지속되면 의료기관을 방문하세요.')}</p>
  ${d.home ? `<p>${esc(d.home)}</p>` : ''}
</section>

<section class="warn">
  <h3>🏥 병원에 가야 할 때</h3>
  <p>${esc(sev.seeDoctor)}</p>
</section>

<section class="alert">
  <h3>🚨 응급 신호 - 즉시 119</h3>
  <ul>${redFlags.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
  <p style="margin:10px 0 0">응급의료 119 · 자살예방 1393 · 정신건강 1577-0199</p>
</section>

<a class="cta" href="${SITE}/">이 질환 증상 자가진단 하기</a>

${related.length ? `<section class="card">
  <h2>함께 보면 좋은 ${esc(catInfo ? catInfo.title : cat)} 질환</h2>
  <div class="related">${related.map(r => `<a href="${SITE}/diseases/${diseaseSlugs[r.id]}.html">${esc(r.name)}</a>`).join('')}</div>
</section>` : ''}

<section class="source">
  <h2>면책 및 출처 안내</h2>
  <p>본 정보는 교육·참고 목적으로 작성된 것이며 의학적 진단, 처방, 치료를 대체하지 않습니다. 정확한 진단과 치료는 반드시 의료 전문가와 상담하세요. 참고 자료: 질병관리청(www.kdca.go.kr), 건강보험심사평가원(www.hira.or.kr).</p>
  <p><a href="${SITE}/disclaimer.html">의료 면책 전문 보기</a></p>
</section>
</main>
${footerSite()}
</body>
</html>`;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalCondition',
        name: d.name,
        description: d.desc,
        possibleTreatment: { '@type': 'MedicalTherapy', name: treatment },
        riskFactor: { '@type': 'MedicalRiskFactor', name: risk }
      },
      {
        '@type': 'Article',
        headline: `${d.name} - 건강백과`,
        description: desc,
        author: { '@type': 'Organization', name: BRAND, url: `${SITE}/about.html` },
        publisher: { '@type': 'Organization', name: BRAND, url: SITE },
        datePublished: '2026-08-19',
        dateModified: TODAY,
        mainEntityOfPage: url
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '홈', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: '건강백과', item: `${SITE}/health/` },
          { '@type': 'ListItem', position: 3, name: catInfo ? catInfo.title : cat, item: `${SITE}/health/${catDir[cat]}.html` },
          { '@type': 'ListItem', position: 4, name: d.name }
        ]
      }
    ]
  };

  fs.writeFileSync(out(`diseases/${diseaseSlugs[d.id]}.html`),
    finalize(head(`${d.name} - 증상, 위험 요인, 예방과 치료 | ${BRAND}`, desc, url, schema) + body), 'utf8');
}

// ================= 카테고리 랜딩 페이지 =================
function categoryPage(cat) {
  const info = CATEGORY_INFO[cat];
  if (!info) return;
  const list = diseasesByCat[cat] || [];
  const url = `${SITE}/health/${info.id}.html`;
  const desc = `${info.title}의 증상, 원인, 위험 요인, 예방과 치료 정보를 확인하세요. ${list.length}개 질환의 건강백과를 제공합니다.`;

  const body = `
${headerNav('health')}
<main class="container">
${breadcrumb([
  { label: '홈', href: `${SITE}/` },
  { label: '건강백과', href: `${SITE}/health/` },
  { label: info.title }
])}
<h1>${esc(info.title)}</h1>
<p class="meta">총 ${list.length}개 질환 · 최종 수정일: ${TODAY}</p>

<section class="card">
  <h2>${esc(info.title)}란?</h2>
  <p>${esc(info.intro)}</p>
</section>

<section class="card">
  <h2>주요 위험 요인</h2>
  <p>${esc(info.risk)}</p>
</section>

<section class="card">
  <h2>예방 방법</h2>
  <p>${esc(info.prevention)}</p>
</section>

<section class="warn">
  <h3>진료가 필요할 때</h3>
  <p>${esc(info.seeDoctor)}</p>
</section>

<section class="card">
  <h2>${esc(info.title)} 질환 목록</h2>
  <div class="grid">
    ${list.map(d => `<a class="tile" href="${SITE}/diseases/${diseaseSlugs[d.id]}.html">
      <h3>${esc(d.name)}</h3>
      <p>${esc(d.desc)}</p>
      <p class="cnt">심각도: ${SEVERITY[d.severity] ? SEVERITY[d.severity].label : '정보 없음'}</p>
    </a>`).join('')}
  </div>
</section>

<section class="alert">
  <h3>🚨 응급 상황이면 즉시 119</h3>
  <p>심한 가슴 통증, 호흡곤란, 편측 마비, 언어장애, 의식 저하, 심한 출혈이 있으면 이 사이트를 보지 말고 즉시 119에 연락하세요.</p>
</section>

<a class="cta" href="${SITE}/">증상 자가진단 시작하기</a>

<section class="source">
  <p>본 정보는 교육·참고용이며 의학적 진단을 대체하지 않습니다. 정확한 진단은 의료 전문가와 상담하세요. <a href="${SITE}/disclaimer.html">의료 면책 보기</a></p>
</section>
</main>
${footerSite()}
</body>
</html>`;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    name: info.title,
    description: desc,
    url,
    publisher: { '@type': 'Organization', name: BRAND },
    dateModified: TODAY
  };

  fs.writeFileSync(out(`health/${info.id}.html`),
    finalize(head(`${info.title} - 증상, 원인, 예방 정보 | ${BRAND} 건강백과`, desc, url, schema) + body), 'utf8');
}

// ================= 건강백과 홈 =================
function healthIndex() {
  const url = `${SITE}/health/`;
  const total = DATA.diseases.length;
  const desc = `${BRAND} 건강백과 - ${total}여 가지 질환의 증상, 원인, 위험 요인, 예방과 치료 정보를 카테고리별로 제공합니다.`;

  // 카테고리별 아이콘/색상 매핑
  const categoryIcons = {
    respiratory: { icon: 'air', bg: 'bg-status-success/10', color: 'text-status-success', name: 'air' },
    digestive: { icon: 'restaurant', bg: 'bg-primary/10', color: 'text-primary', name: 'restaurant' },
    cardiovascular: { icon: 'favorite', bg: 'bg-status-error/10', color: 'text-status-error', name: 'favorite' },
    neurological: { icon: 'psychology', bg: 'bg-tertiary/10', color: 'text-tertiary', name: 'psychology' },
    musculoskeletal: { icon: 'accessibility_new', bg: 'bg-primary/10', color: 'text-primary', name: 'accessibility_new' },
    skin: { icon: 'spa', bg: 'bg-tertiary/10', color: 'text-tertiary', name: 'spa' },
    urinary: { icon: 'water_drop', bg: 'bg-status-info/10', color: 'text-status-info', name: 'water_drop' },
    endocrine: { icon: 'biotech', bg: 'bg-primary/10', color: 'text-primary', name: 'biotech' },
    ent: { icon: 'hearing', bg: 'bg-status-info/10', color: 'text-status-info', name: 'hearing' },
    ophthalmic: { icon: 'visibility', bg: 'bg-status-info/10', color: 'text-status-info', name: 'visibility' },
    infectious: { icon: 'bug_report', bg: 'bg-status-error/10', color: 'text-status-error', name: 'bug_report' },
    cancer: { icon: 'science', bg: 'bg-status-error/10', color: 'text-status-error', name: 'science' },
    mental: { icon: 'sentiment_very_satisfied', bg: 'bg-tertiary/10', color: 'text-tertiary', name: 'sentiment_very_satisfied' },
    general: { icon: 'health_and_safety', bg: 'bg-primary/10', color: 'text-primary', name: 'health_and_safety' }
  };

  const catOrder = ['respiratory', 'digestive', 'cardiovascular', 'neurological', 'musculoskeletal', 'skin', 'urinary', 'endocrine', 'ent', 'ophthalmic', 'infectious', 'cancer', 'mental', 'general'];

  const cards = catOrder
    .filter(c => CATEGORY_INFO[c])
    .map(c => {
      const info = CATEGORY_INFO[c];
      const n = (diseasesByCat[c] || []).length;
      const icon = categoryIcons[c] || categoryIcons.general;
      return `<div class="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant hover:shadow-md transition-shadow">
    <div class="${icon.bg} w-12 h-12 rounded-full flex items-center justify-center mb-4">
      <span class="material-symbols-outlined ${icon.color}">${icon.name}</span>
    </div>
    <h3 class="font-label-md text-label-md text-on-surface mb-2">${esc(info.title)}</h3>
    <p class="text-on-surface-variant text-body-md font-body-md mb-3">${esc(info.subtitle)}</p>
    <a href="${SITE}/health/${info.id}.html" class="text-primary font-label-sm font-label-sm flex items-center gap-1 hover:underline">상세 보기 <span class="material-symbols-outlined text-[16px]">arrow_forward</span></a>
  </div>`;
    }).join('');

  const body = `
${headerNav('health')}
<section class="bg-surface-container py-12 md:py-20">
  <div class="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
    <div class="mb-12 text-center">
      <span class="text-label-md font-label-md text-primary uppercase tracking-wider">Health Library</span>
      <h2 class="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface mt-2">건강백과</h2>
      <p class="text-body-md font-body-md text-on-surface-variant mt-3 max-w-2xl mx-auto">${BRAND} 건강백과는 각 질환의 정의, 주요 증상, 위험 요인, 예방과 치료 방법을 카테고리별로 정리한 교육·참고 자료입니다. 원하는 계통을 선택해 질환 정보를 확인하세요.</p>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      ${cards}
    </div>
  </section>

  <section class="py-12 md:py-20">
    <div class="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
      <div class="mb-12 text-center">
        <span class="text-label-md font-label-md text-primary uppercase tracking-wider">Guide</span>
        <h2 class="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface mt-2">백과 활용법</h2>
        <p class="text-body-md font-body-md text-on-surface-variant mt-3 max-w-2xl mx-auto">증상 확인부터 질환 이해까지, 건강백과를 100% 활용하는 방법을 안내합니다.
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant">
          <h3 class="font-label-md text-label-md text-on-surface mb-2">1. 증상 확인하기</h3>
          <p class="text-on-surface-variant text-body-md font-body-md mb-3">메인 페이지에서 증상을 선택해 가능한 질환을 빠르게 확인하세요.
        </div>
        <div class="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant">
          <h3 class="font-label-md text-label-md text-on-surface mb-2">2. 질환 상세 정보</h3>
          <p class="text-on-surface-variant text-body-md font-body-md mb-3">각 질환의 정의, 증상, 원인, 예방, 치료 정보를 확인하세요.
        </div>
        <div class="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant">
          <h3 class="font-label-md text-label-md text-on-surface mb-2">3. 전문가와 상담</h3>
          <p class="text-on-surface-variant text-body-md font-body-md mb-3">건강백과는 참고용입니다. 정확한 진단은 의료 전문가에게 받으세요.
        </div>
      </div>
    </div>
  </section>

  <section class="alert py-12">
    <div class="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
      <h3 class="font-label-md text-label-md text-on-surface mb-3">🚨 응급 상황이면 즉시 119</h3>
      <p class="text-body-md font-body-md text-on-surface-variant">심한 가슴 통증, 호흡곤란, 편측 마비, 언어장애, 의식 저하, 심한 출혈, 자살 충동이 있으면 즉시 119(자살예방 1393, 정신건강 1577-0199)에 연락하세요.
    </div>
  </section>

  <section class="py-12 md:py-20">
    <div class="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop text-center">
      <a class="cta" href="${SITE}/">증상 자가진단 시작하기</a>
      <p class="mt-6 text-body-md font-body-md text-on-surface-variant">본 건강백과는 교육적 참고 자료입니다. 정확한 진단을 위해 의료 전문가와 상담하세요. 참고 자료: 질병관리청(www.kdca.go.kr), 건강보험심사평가원(www.hira.or.kr).</p>
      <p class="mt-4 text-body-md font-body-md text-on-surface-variant"><a href="${SITE}/about.html">운영자 정보</a> · <a href="${SITE}/disclaimer.html">의료 면책</a> · <a href="${SITE}/privacy.html">개인정보처리방침</a></p>
    </div>
  </section>
`;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${BRAND} 건강백과`,
    description: desc,
    url,
    publisher: { '@type': 'Organization', name: BRAND },
    dateModified: TODAY
  };

  fs.writeFileSync(out('health/index.html'),
    finalize(head(`${BRAND} 건강백과 - ${total}여 가지 질환 정보`, desc, url, schema) + body), 'utf8');
}

// ================= 정적 정보 페이지 =================
const LEGAL_STYLE = `
<main class="container" style="max-width:780px">
<section class="card" style="margin-top:24px">
<h1 style="font-size:26px">`;

function staticPage(file, title, desc, date, sections) {
  const url = `${SITE}/${file}`;
  const content = sections.map(s => `
<h2>${esc(s.h)}</h2>
${s.p.map(p => `<p>${esc(p)}</p>`).join('')}
${s.list ? `<ul>${s.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
`).join('');

  const body = `
${headerNav('home')}
<main class="container" style="max-width:780px">
<section class="card" style="margin-top:24px">
<h1 style="font-size:26px">${esc(title)}</h1>
<p class="meta">시행일 · 최종 업데이트: ${date}</p>
${content}
</section>
</main>
${footerSite()}
</body>
</html>`;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description: desc,
    url,
    publisher: { '@type': 'Organization', name: BRAND },
    dateModified: date
  };

  fs.writeFileSync(out(file), finalize(head(`${title} | ${BRAND}`, desc, url, schema) + body), 'utf8');
}

// ---- About ----
function aboutPage() {
  const url = `${SITE}/about.html`;
  const total = DATA.diseases.length;
  const body = `
${headerNav()}
<main class="container" style="max-width:780px">
<section class="card" style="margin-top:24px">
<h1 style="font-size:26px">서비스 소개</h1>
<p class="meta">최종 업데이트: ${TODAY}</p>
<h2>${BRAND}은 어떤 서비스인가요?</h2>
<p>${BRAND}은 증상을 선택하면 관련 질환 가능성을 확인할 수 있는 무료 건강 자가진단 도구와, ${total}여 가지 질환의 정보를 제공하는 건강백과를 운영합니다. 모든 서비스는 회원가입 없이 무료로 이용할 수 있으며, 입력한 증상 정보는 브라우저에서만 처리되어 서버로 전송되지 않습니다.</p>
<h2>콘텐츠 작성 및 검토 과정</h2>
<p>건강백과의 모든 정보는 공신력 있는 기관(질병관리청, 건강보험심사평가원 등)의 공개 자료와 의학 교과서, 의학 저널을 바탕으로 작성된 교육·참고용 콘텐츠입니다. 정보의 정확성을 위해 지속적으로 검토하고 수정하며, 각 페이지에 최종 수정일을 표기합니다. 그럼에도 본 정보는 의학적 진단, 처방, 치료를 대체하지 않습니다.</p>
<h2>운영 원칙</h2>
<ul>
<li>의료 정보의 신뢰성과 정확성을 최우선으로 합니다.</li>
<li>사용자의 개인정보를 수집하거나 저장하지 않습니다.</li>
<li>응급 상황에서는 반드시 119 등 전문 기관의 안내를 따르도록 안내합니다.</li>
<li>사이트 내 정보로 인한 오해를 막기 위해 의료 면책을 명확히 고지합니다.</li>
</ul>
<h2>운영자 정보</h2>
<p>${BRAND}은 건강 정보 접근성을 높이기 위해 운영되는 개인 프로젝트입니다. 운영 및 콘텐츠 관련 문의는 아래 경로로 남겨주세요.</p>
<ul>
<li>문의: <a href="${SITE}/">symptomcheck.pages.dev</a> 홈페이지 방문</li>
<li>버그·개선 제안: GitHub 저장소의 Issues</li>
</ul>
<h2>응급 연락처</h2>
<ul>
<li>응급의료: 119</li>
<li>자살예방 상담전화: 1393</li>
<li>정신건강위기상담전화: 1577-0199</li>
</ul>
<p><a href="${SITE}/disclaimer.html">의료 면책 보기</a> · <a href="${SITE}/privacy.html">개인정보처리방침</a></p>
</section>
</main>
${footerSite()}
</body>
</html>`;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: '서비스 소개',
    url,
    publisher: { '@type': 'Organization', name: BRAND, url: SITE }
  };
  fs.writeFileSync(out('about.html'),
    finalize(head(`서비스 소개 - ${BRAND}`, `${BRAND} 건강 자가진단 도구와 건강백과를 소개합니다. 개인정보 보호 원칙과 콘텐츠 작성 기준을 안내합니다.`, url, schema) + body), 'utf8');
}

// ================= 실행 =================
console.log('질환 상세 페이지 생성 중...');
for (const d of DATA.diseases) diseasePage(d);

console.log('카테고리 페이지 생성 중...');
catOrder.filter(c => CATEGORY_INFO[c]).forEach(categoryPage);

console.log('건강백과 홈 생성 중...');
healthIndex();

console.log('정보 페이지 생성 중...');
aboutPage();
staticPage('privacy.html', '개인정보처리방침',
  `${BRAND} 개인정보처리방침. 사용자 데이터를 수집하지 않으며 브라우저에서만 처리되는 방침을 안내합니다.`,
  '2026년 8월 19일', [
    { h: '1. 수집하는 개인정보 항목', p: [`${BRAND}(이하 "서비스")는 회원가입 없이 서비스를 제공합니다. 사용자가 입력하는 증상 정보는 서버로 전송되지 않으며, 모든 처리는 사용자의 브라우저(로컬)에서만 이루어집니다. 따라서 별도의 개인정보를 수집·저장하지 않습니다.`] },
    { h: '2. 개인정보의 수집 및 이용 목적', p: ['본 서비스는 개인정보를 수집하지 않으므로 이용 목적이 없습니다. 모든 증상 데이터는 사용자의 기기 내에서만 처리되며, 외부 서버로 전송되거나 저장되지 않습니다.'] },
    { h: '3. 쿠키(cookie) 사용', p: ['본 서비스는 쿠키를 사용하지 않습니다. 다만, 외부 CDN 및 분석 도구(Google Fonts, Google Analytics 등) 사용 시 해당 업체의 쿠키 정책이 적용될 수 있습니다.'] },
    { h: '4. 개인정보의 제3자 제공', p: ['수집하는 개인정보가 없으므로 제3자에게 제공하는 정보가 없습니다.'] },
    { h: '5. 개인정보의 보유 및 파기', p: ['수집하는 개인정보가 없으므로 보유 또는 파기할 정보가 없습니다. 사용자는 언제든지 브라우저 캐시를 삭제하여 로컬 데이터를 파기할 수 있습니다.'] },
    { h: '6. 사용자의 권리', p: ['사용자는 언제든지 브라우저의 캐시를 삭제하여 로컬에 저장된 데이터를 파기할 수 있습니다.'] },
    { h: '7. 문의사항', p: ['개인정보 관련 문의사항은 about 페이지의 문의 경로를 통해 연락 주시기 바랍니다.'] },
    { h: '8. 방침 변경', p: ['본 방침은 법률 변경이나 서비스 변경 시 사전 공지 후 변경될 수 있습니다.'] }
  ]);

staticPage('terms.html', '이용약관',
  `${BRAND} 이용약관. 서비스 이용 조건과 면책 조항을 안내합니다.`,
  '2026년 8월 19일', [
    { h: '제1조 (목적)', p: ['본 약관은 HealSense(이하 "서비스")의 이용 조건 및 절차, 권리와 의무를 규정합니다.'] },
    { h: '제2조 (서비스의 성격)', p: [
      '① 본 서비스는 증상 기반 질환 자가진단 도구와 건강백과를 제공하는 교육·참고용 서비스로, 의학적 진단을 대체하지 않습니다.',
      '② 모든 결과와 정보는 참고용이며, 정확한 진단을 위해 반드시 의료 전문가와 상담하셔야 합니다.',
      '③ 응급 상황(심한 흉통, 호흡곤란, 의식 저하 등)이 의심되면 즉시 119에 연락하세요.'
    ] },
    { h: '제3조 (이용자의 의무)', p: [
      '① 사용자는 서비스를 의학적 진단의 유일한 근거로 삼지 않아야 합니다.',
      '② 사용자는 자신의 증상을 정확하게 입력할 책임이 있습니다.',
      '③ 서비스를 통해 얻은 정보를 불법적인 목적으로 사용해서는 안 됩니다.'
    ] },
    { h: '제4조 (면책 조항)', p: [
      '① 서비스는 제공하는 정보의 정확성에 대해 최선을 다하나, 이를 보장하지 않습니다.',
      '② 서비스 사용으로 인한 직간접적 손해에 대해 책임을 지지 않습니다.',
      '③ 사용자가 서비스 결과를 의학적 판단의 근거로 사용하여 발생한 문제에 대해 책임지지 않습니다.'
    ] },
    { h: '제5조 (서비스 변경 및 중단)', p: ['서비스는 운영상 필요에 따라 사전 공지 후 서비스를 변경하거나 중단할 수 있습니다.'] },
    { h: '제6조 (준거법 및 관할)', p: ['본 약관은 대한민국 법률에 따라 해석됩니다. 서비스 관련 분쟁은 서울중앙지방법원을 관할 법원으로 합니다.'] }
  ]);

staticPage('disclaimer.html', '의료 면책 공지',
  `${BRAND} 의료 면책 공지. 모든 정보는 교육·참고용이며 의학적 진단을 대체하지 않습니다.`,
  '2026년 8월 19일', [
    { h: '⚠️ 중요: 의료 면책 공지', p: ['본 HealSense 건강 자가진단 도구와 건강백과는 의학적 진단을 대체하지 않습니다. 아래 사항을 반드시 숙지하시기 바랍니다.'] },
    { h: '1. 참고용 정보', p: ['본 서비스에서 제공하는 모든 정보(질환 정보, 증상 매칭 결과, 권장 조치 등)는 교육적 목적의 참고 자료입니다. 의사의 진단, 조언, 치료를 대체할 수 없습니다.'] },
    { h: '2. 전문 의료진 상담 필수', p: ['건강 상태에 대한 정확한 평가와 진단은 반드시 면허를 가진 의료 전문가에게 받으셔야 합니다. 증상이 지속되거나 악화되는 경우 지체 없이 의료기관을 방문하세요.'] },
    { h: '3. 응급 상황', p: ['다음과 같은 응급 상황이 의심되면 본 서비스를 사용하지 말고 즉시 119에 전화하세요.'] },
    { h: '4. 서비스 책임 한계', p: ['본 서비스는 가능한 정확한 정보를 제공하기 위해 노력하나, 정보의 완전성, 정확성, 적시성을 보장하지 않습니다. 서비스 사용으로 인한 직간접적 손해에 대해 책임지지 않습니다.'] },
    { h: '5. 긴급 연락처', p: ['응급의료: 119 | 자살예방 상담전화: 1393 | 정신건강위기상담전화: 1577-0199'] }
  ]);

// ================= sitemap / rss / feed =================
function makeSitemap() {
  const urls = [];
  urls.push({ loc: `${SITE}/`, lastmod: TODAY, pri: '1.0' });
  urls.push({ loc: `${SITE}/health/`, lastmod: TODAY, pri: '0.9' });
  for (const c of catOrder.filter(c => CATEGORY_INFO[c])) {
    urls.push({ loc: `${SITE}/health/${CATEGORY_INFO[c].id}.html`, lastmod: TODAY, pri: '0.8' });
  }
  for (const d of DATA.diseases) {
    urls.push({ loc: `${SITE}/diseases/${diseaseSlugs[d.id]}.html`, lastmod: TODAY, pri: '0.7' });
  }
  urls.push({ loc: `${SITE}/about.html`, lastmod: TODAY, pri: '0.5' });
  urls.push({ loc: `${SITE}/privacy.html`, lastmod: TODAY, pri: '0.3' });
  urls.push({ loc: `${SITE}/terms.html`, lastmod: TODAY, pri: '0.3' });
  urls.push({ loc: `${SITE}/disclaimer.html`, lastmod: TODAY, pri: '0.3' });
  urls.push({ loc: `${SITE}/research/symptom-check-accuracy.html`, lastmod: TODAY, pri: '0.5' });
  urls.push({ loc: `${SITE}/research/seasonal-health-patterns.html`, lastmod: TODAY, pri: '0.5' });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${u.pri}</priority>
  </url>`).join('\n')}
</urlset>
`;
  fs.writeFileSync(out('sitemap.xml'), finalize(xml), 'utf8');
}

function makeFeeds() {
  const items = [];
  for (const c of catOrder.filter(c => CATEGORY_INFO[c])) {
    items.push({
      title: `${CATEGORY_INFO[c].title} 질환 정보`,
      link: `${SITE}/health/${CATEGORY_INFO[c].id}.html`,
      desc: `${CATEGORY_INFO[c].subtitle} - 증상, 원인, 위험 요인, 예방과 치료 정보`
    });
  }
  for (const d of DATA.diseases.slice(0, 30)) {
    items.push({
      title: `${d.name} - 증상, 위험 요인, 예방과 치료`,
      link: `${SITE}/diseases/${diseaseSlugs[d.id]}.html`,
      desc: d.desc
    });
  }

  const date = new Date().toUTCString();
  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${BRAND} 건강백과</title>
    <link>${SITE}/health/</link>
    <description>질환별 증상, 원인, 예방과 치료 정보를 제공하는 건강백과 업데이트</description>
    <language>ko</language>
    <lastBuildDate>${date}</lastBuildDate>
${items.map(i => `    <item>
      <title>${esc(i.title)}</title>
      <link>${i.link}</link>
      <description>${esc(i.desc)}</description>
      <guid>${i.link}</guid>
    </item>`).join('\n')}
  </channel>
</rss>
`;
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${BRAND} 건강백과</title>
    <link>${SITE}/health/</link>
    <description>질환별 증상, 원인, 예방과 치료 정보를 제공하는 건강백과 업데이트</description>
    <language>ko</language>
    <lastBuildDate>${date}</lastBuildDate>
    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>
${items.slice(0, 20).map(i => `    <item>
      <title>${esc(i.title)}</title>
      <link>${i.link}</link>
      <description>${esc(i.desc)}</description>
      <pubDate>${date}</pubDate>
    </item>`).join('\n')}
  </channel>
</rss>
`;
  fs.writeFileSync(out('rss.xml'), finalize(rss), 'utf8');
  fs.writeFileSync(out('feed.xml'), finalize(feed), 'utf8');
}

makeSitemap();
makeFeeds();

const fileCount = fs.readdirSync(out('diseases')).length;
console.log(`완료: 질환 ${fileCount}개, 카테고리 ${catOrder.filter(c => CATEGORY_INFO[c]).length}개, 정적 페이지 5개, sitemap/rss/feed 생성됨`);