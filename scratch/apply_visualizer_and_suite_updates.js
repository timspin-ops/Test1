const fs = require('fs');

console.log('=== Applying Create Mix Header & Visualizer Stretching Updates ===');

// 1. UPDATE index.html
let html = fs.readFileSync('index.html', 'utf8');

// A. Restore #analyzerResizeGrip directly below #stickyAnalyzerLabels
const labelsEndAnchor = '</div>\n        <span id="analyzerHighLabel">High (20 kHz)</span>\n    </div>';
const resizeGripHtml = `
    <!-- Overall Sticky Panel Resize Grip (Stretch Both Canvases with Hard Limits 130px - 260px) -->
    <div id="analyzerResizeGrip" class="analyzer-bottom-resize-grip" title="Drag bottom edge up or down to stretch both visualizer canvases">
        <div class="resize-handle-bar"></div>
        <span class="resize-grip-hint" id="resizePanelHint">&#8661; DRAG BOTTOM TO STRETCH BOTH</span>
    </div>`;

if (!html.includes('id="analyzerResizeGrip"')) {
    if (html.includes(labelsEndAnchor)) {
        html = html.replace(labelsEndAnchor, `${labelsEndAnchor}${resizeGripHtml}`);
        console.log('✓ Restored analyzerResizeGrip underneath spectrum analyzer labels');
    } else {
        console.log('! Could not find labelsEndAnchor in index.html');
    }
}

// B. In viewTherapySuite: remove the row with Back to Home / Sound Therapy Suite / Stopped
// And replace the header stack with a single compact 36px bar so Audio Studio options are directly underneath
const oldSuiteHeaderRegex = /<!-- Acoustic Studio Return to Sanctuary Banner -->\s*<div class="acoustic-studio-top-strip">.*?<\/div>\s*<div class="view-header-bar">.*?<\/div>\s*<!-- Save Your Mix Action Strip: Directly Underneath Title -->\s*<div class="suite-save-mix-header-strip">.*?<\/div>/s;

const newCompactSuiteHeader = `<!-- Compact Suite Header Strip: Directly Underneath Spectrum Analyzer -->
        <div class="suite-compact-header-strip">
            <button type="button" class="btn-return-sanctuary compact-return-btn" aria-label="Return to Sanctuary">&#8592; Sanctuary</button>
            <div class="suite-compact-title-wrap">
                <span class="suite-compact-tag">3 LIVE MODULES</span>
            </div>
            <button type="button" class="btn-save-as-preset btn-save-suite-top compact-save-btn" id="btnSaveMixUnderTitle" title="Save current arrangement into Sanctuary Favorites">
                <span>&#11088; Save Mix</span>
            </button>
        </div>`;

if (oldSuiteHeaderRegex.test(html)) {
    html = html.replace(oldSuiteHeaderRegex, newCompactSuiteHeader);
    console.log('✓ Removed "Back to Home / Sound Therapy Suite / Stopped" row and consolidated into compact header strip');
} else {
    console.log('! Could not match oldSuiteHeaderRegex in index.html');
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('=== Saved index.html ===');
