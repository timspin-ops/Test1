const fs = require('fs');
const app = fs.readFileSync('js/app.js', 'utf8');
const gamma = fs.readFileSync('js/gamma-40.js', 'utf8');

function findId(id, code, name) {
  code.split('\n').forEach((l, i) => {
    if (l.includes(id)) console.log(`${name}:${i+1}: ${l.trim()}`);
  });
}

console.log('--- btnCardStopGamma40 ---');
findId('btnCardStopGamma40', app, 'app.js');
findId('btnCardStopGamma40', gamma, 'gamma-40.js');

console.log('--- btnBannerStopGamma40 ---');
findId('btnBannerStopGamma40', app, 'app.js');
findId('btnBannerStopGamma40', gamma, 'gamma-40.js');
