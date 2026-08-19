const fs = require('fs');
const idx = fs.readFileSync('index.html', 'utf8').replace(/\r\n/g, '\n');
const gen = fs.readFileSync('health/index.html', 'utf8');

const idxLogo = idx.match(/<span class="text-headline-md font-headline-md text-primary cursor-pointer"[^>]*>HealSense<\/span>/);
const genLogo = gen.match(/<span class="text-headline-md font-headline-md text-primary cursor-pointer"[^>]*>HealSense<\/span>/);

console.log('Index logo:', idxLogo ? idxLogo[0] : 'NOT FOUND');
console.log('Gen logo:', genLogo ? genLogo[0] : 'NOT FOUND');
console.log('Classes match:', idxLogo && genLogo && idxLogo[0].includes('text-headline-md font-headline-md') && genLogo[0].includes('text-headline-md font-headline-md') ? 'YES' : 'NO');