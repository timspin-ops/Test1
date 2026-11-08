const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

function getFunc(name) {
  const idx = src.indexOf('function ' + name);
  if (idx !== -1) {
    console.log('=== ' + name + ' ===');
    console.log(src.slice(idx, idx + 1200));
  } else {
    console.log('Not found:', name);
  }
}

getFunc('closeDetailedPsychoacousticWizard');
getFunc('applyMatchedTonesToAllFeatures');
