const fs = require('fs');

let appJs = fs.readFileSync('js/app.js', 'utf8');

const oldBlock = `// Restore user-saved analyzer dimensions
const savedSpectrumH = localStorage.getItem('tinieSpectrumH');
if (savedSpectrumH) {
    document.documentElement.style.setProperty('--spectrumH', \`\${savedSpectrumH}px\`);
}
const savedAnalyzerH = localStorage.getItem('tinieAnalyzerH');
const currentMode = localStorage.getItem('tinie_app_mode') || 'simple';
if (savedAnalyzerH) {
    document.documentElement.style.setProperty('--analyzerH', \`\${savedAnalyzerH}px\`);
} else {
    document.documentElement.style.setProperty('--analyzerH', currentMode === 'pro' ? '310px' : '255px');
}

// 1. Strictly bounded Draggable separator between Waterfall and Spectrum
// Panel height is fixed at 220px to prevent blank space or UI overlap
document.documentElement.style.setProperty('--analyzerH', '220px');

const TOTAL_CANVAS_H = 148;
let savedWaterfallH = parseFloat(localStorage.getItem('tinieWaterfallH')) || 86;
savedWaterfallH = Math.max(40, Math.min(110, savedWaterfallH));
let savedSpectrumH = TOTAL_CANVAS_H - savedWaterfallH;`;

const newBlock = `// 1. Strictly bounded Draggable separator between Waterfall and Spectrum
// Panel height is fixed at 220px to prevent blank space or UI overlap
document.documentElement.style.setProperty('--analyzerH', '220px');

const TOTAL_CANVAS_H = 148;
let savedWaterfallH = parseFloat(localStorage.getItem('tinieWaterfallH')) || 86;
savedWaterfallH = Math.max(40, Math.min(110, savedWaterfallH));
let savedSpectrumH = TOTAL_CANVAS_H - savedWaterfallH;`;

if (appJs.includes(oldBlock)) {
    appJs = appJs.replace(oldBlock, newBlock);
    fs.writeFileSync('js/app.js', appJs, 'utf8');
    console.log('✓ Cleaned duplicate savedSpectrumH declaration');
} else {
    console.log('! Target block not found');
}
