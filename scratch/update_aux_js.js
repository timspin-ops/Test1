const fs = require('fs');

let hb = fs.readFileSync('js/hearth-button.js', 'utf8');
hb = hb.replace(/Sonora Sound Relief/g, 'AcuTone Sound Relief');
hb = hb.replace(/Tinie Sound Relief/g, 'AcuTone Sound Relief');
fs.writeFileSync('js/hearth-button.js', hb, 'utf8');
console.log('Updated js/hearth-button.js');

let g40 = fs.readFileSync('js/gamma-40.js', 'utf8');
g40 = g40.replace(/sonora_gamma40_/g, 'acutone_gamma40_');
fs.writeFileSync('js/gamma-40.js', g40, 'utf8');
console.log('Updated js/gamma-40.js');
