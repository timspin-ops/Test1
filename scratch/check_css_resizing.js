const fs = require('fs');
const css = fs.readFileSync('style.css', 'utf8');

function findCssRules(needle) {
  let pos = 0;
  console.log('=== CSS Matches for:', needle);
  while ((pos = css.indexOf(needle, pos)) !== -1) {
    console.log(css.slice(Math.max(0, pos - 40), pos + 300).replace(/\n/g, ' '));
    pos += needle.length;
  }
}

findCssRules('#stickyAnalyzer');
findCssRules('--analyzerH');
findCssRules('--waterfallH');
findCssRules('--spectrumH');
findCssRules('analyzerResizeGrip');
findCssRules('analyzerSplitGrip');
findCssRules('analyzer-bottom-resize-grip');
