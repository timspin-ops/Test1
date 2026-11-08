const fs = require('fs');

// 1. Remove Visualizer toggle from index.html (Settings modal)
let html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('toggleMainVisualizerSetting');
if (idx !== -1) {
    const blockStart = html.lastIndexOf('<div class="settings-row-toggle">', idx);
    const dividerEnd = html.indexOf('</div>', idx);
    const nextDivider = html.indexOf('<div class="settings-row-divider"></div>', dividerEnd);
    if (blockStart !== -1 && nextDivider !== -1) {
        const fullBlock = html.substring(blockStart, nextDivider + '<div class="settings-row-divider"></div>'.length);
        html = html.replace(fullBlock, '');
        fs.writeFileSync('index.html', html, 'utf8');
        console.log('Removed Sound Wave Visualizer row from Settings in index.html');
    }
} else {
    console.log('toggleMainVisualizerSetting not found in index.html');
}

// 2. In js/app.js, update updateVisualizerVisibility to sync header button state
let app = fs.readFileSync('js/app.js', 'utf8');

const targetStr = 'if (typeof drawSpectrumAnalyzer === \'function\') {\n            drawSpectrumAnalyzer();\n        }\n    } else {';
const replStr = `if (typeof drawSpectrumAnalyzer === 'function') {
            drawSpectrumAnalyzer();
        }
    } else {`;

// Check where shouldShow is applied in updateVisualizerVisibility
const btnSyncStr = `    var btnHeaderToggle = document.getElementById('btnHeaderToggleVisualizer');
    if (btnHeaderToggle) {
        btnHeaderToggle.classList.toggle('active', shouldShow);
        btnHeaderToggle.setAttribute('aria-pressed', shouldShow ? 'true' : 'false');
        btnHeaderToggle.title = shouldShow ? 'Hide Visualizer' : 'Show Visualizer';
    }
`;

if (!app.includes('btnHeaderToggle.classList.toggle(\'active\', shouldShow)')) {
    const showIfIdx = app.indexOf('if (shouldShow) {');
    if (showIfIdx !== -1) {
        app = app.substring(0, showIfIdx) + btnSyncStr + '\n' + app.substring(showIfIdx);
        fs.writeFileSync('js/app.js', app, 'utf8');
        console.log('Added header button active state sync in updateVisualizerVisibility');
    }
}
