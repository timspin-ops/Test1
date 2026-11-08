const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

const lines = css.split('\n');
lines.forEach((line, i) => {
  if (line.includes('#stickyAnalyzer') || line.includes('--analyzerH') || line.includes('#analyzerResizeGrip') || line.includes('#analyzerSplitGrip')) {
    console.log(`${i+1}: ${line}`);
  }
});
