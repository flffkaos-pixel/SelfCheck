const https = require('https');
const get = (u) => new Promise((res, rej) => https.get(u + '?v=' + Date.now(), { headers: { 'user-agent': 'Mozilla/5.0' } }, r => {
  let d = ''; r.on('data', c => d += c); r.on('end', () => res(d));
}).on('error', rej));
(async () => {
  const d = await get('https://symptomcheck.pages.dev/health/');
  const start = d.indexOf('<button id="langToggle"');
  const end = d.indexOf('</button>', start) + 9;
  console.log(d.slice(start, end));
})();