const fs = require('fs');
const c = fs.readFileSync('index.html', 'utf8');
// Find d7 entry
const idx = c.indexOf("id:'d7'");
console.log('idx d7:', idx);
console.log(c.slice(idx, idx + 400));