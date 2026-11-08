const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('toggleMainVisualizerSetting');
const blockStart = html.lastIndexOf('<div class="settings-row-toggle">', idx);
const dividerEnd = html.indexOf('</div>', idx);
const nextDivider = html.indexOf('<div class="settings-row-divider"></div>', dividerEnd);
const blockToRemove = html.substring(blockStart, nextDivider + '<div class="settings-row-divider"></div>'.length);

console.log('block to remove:\n', blockToRemove);
