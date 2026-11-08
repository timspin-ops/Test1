const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');
const lines = js.split('\n');

lines.forEach((l, i) => {
  if (l.includes('btnTabSleepBetter') || l.includes('btnTabReliefNow') || l.includes('btnTabFindSound')) {
    console.log(i + 1, l.trim());
  }
});
