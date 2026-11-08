const fs = require('fs');

const appJs = fs.readFileSync('js/app.js', 'utf8');

const regexes = [
  /function renderToneDeckTabs[\s\S]*?\n\}/,
  /function renderMatchedTonesBox[\s\S]*?\n\}/
];

regexes.forEach(r => {
  const m = appJs.match(r);
  if (m) console.log(m[0]);
  console.log('===');
});
