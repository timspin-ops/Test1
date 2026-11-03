const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const lines = css.split('\n');
lines.forEach((line, i) => {
  if (line.includes('#analyzer') || line.includes('#spectrumLine') || line.includes('--waterfallH') || line.includes('--spectrumH')) {
    console.log(`${i+1}: ${line}`);
  }
});
