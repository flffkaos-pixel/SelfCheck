const fs = require('fs');
const path = 'scripts/generate-site.js';

let content = fs.readFileSync(path, 'utf8');

// Fix the esc function - replace HTML entities correctly
content = content.replace(
  /function esc\(s\) \{\s*return String\(s \|\| ''\)\.replace\(\/&\/g, '&'\)\.replace\(\/<\//g, '<'\)\.replace\(\/>\/g, '>'\)\.replace\(\/"\/g, '"'\);\s*\}/,
  `function esc(s) {
  return String(s || '').replace(/&/g, '&').replace(/</g, '<').replace(/>/g, '>').replace(/"/g, '"');
}`
);

fs.writeFileSync('scripts/generate-site.js', content, 'utf8');
console.log('Fixed esc function');