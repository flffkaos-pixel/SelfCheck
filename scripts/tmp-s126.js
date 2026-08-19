const fs = require('fs');
const c = fs.readFileSync('index.html', 'utf8');
const idx = c.indexOf('s126');
console.log('idx:', idx);
// Show with visible whitespace
const slice = c.slice(idx, idx + 200);
console.log('Raw slice:');
console.log(JSON.stringify(slice));