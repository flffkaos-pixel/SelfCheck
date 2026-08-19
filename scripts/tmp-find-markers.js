const fs = require('fs');
const c = fs.readFileSync('index.html', 'utf8');
const idx140 = c.indexOf("id:'s140'");
console.log('s140 idx:', idx140);
console.log(c.slice(idx140, idx140 + 300));
const idx205 = c.indexOf("id:'d205'");
console.log('d205 idx:', idx205);
console.log(c.slice(idx205, idx205 + 500));