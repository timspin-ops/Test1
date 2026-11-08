const fs = require('fs');

console.log('=== Applying Clean Updates for Prompt 11 ===');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Add #analyzerResizeGrip inside #stickyAnalyzer
const labelsBlock = `    <!-- Spectrum Frequency Axis Ticks -->
    <div id="stickyAnalyzerLabels">
        <span id="analyzerLowLabel">Low (100 Hz)</span>
        <div class="spectrum-stereo-legend">
            <span class="stereo-legend-pill pill-left"><span class="legend-dot dot-cyan"></span> Left Ear (Cyan)</span>
            <span class="stereo-legend-pill pill-right"><span class="legend-dot dot-coral"></span> Right Ear (Coral)</span>
        </div>
        <span id="analyzerHighLabel">High (20 kHz)</span>
    </div>`;

const resizeGripHtml = `
    <!-- Overall Sticky Panel Resize Grip (Stretch Both Canvases with Hard Limits 130px - 260px) -->
    <div id="analyzerResizeGrip" class="analyzer-bottom-resize-grip" title="Drag bottom edge up or down to stretch both visualizer canvases">
        <div class="resize-handle-bar"></div>
        <span class="resize-grip-hint" id="resizePanelHint">&#8661; DRAG BOTTOM TO STRETCH BOTH</span>
    </div>`;

if (!html.includes('id="analyzerResizeGrip"')) {
    if (html.includes(labelsBlock)) {
        html = html.replace(labelsBlock, `${labelsBlock}${resizeGripHtml}`);
        console.log('✓ Added analyzerResizeGrip inside stickyAnalyzer');
    } else {
        console.log('! Could not find labelsBlock');
    }
}

// 2. Remove "Back to Home / Sound Therapy Suite / Stopped" row in viewTherapySuite
// and replace with compact 34px bar
const suiteTargetHeader = `<div class="app-view" id="viewTherapySuite">

        <!-- Acoustic Studio Return to Sanctuary Banner -->
        <div class="acoustic-studio-top-strip">
            <button type="button" class="btn-return-sanctuary">Return to Sanctuary</button>
            <span class="studio-badge">ACOUSTIC STUDIO (ADVANCED)</span>
        </div>

        <div class="view-header-bar">
            <button type="button" class="back-to-dashboard-btn" data-back-to="viewDashboard">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
                <span>Back to Home</span>
            </button>
            <div class="view-title-wrap">
                <span class="view-title-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 10v3"/><path d="M6 6v11"/><path d="M10 3v18"/><path d="M14 8v7"/><path d="M18 5v13"/><path d="M22 10v3"/></svg></span>
                <h2 class="view-title-text">Sound Therapy Suite</h2>
            </div>
            <span id="collapsedTherapyText" class="status-pill stopped">Stopped</span>
        </div>

        <!-- Save Your Mix Action Strip: Directly Underneath Title -->
        <div class="suite-save-mix-header-strip">
            <div class="suite-save-header-info">
                <span class="suite-save-pill-tag">3 LIVE MODULES</span>
                <span class="suite-save-desc">Combine Noise, Acoustic CR &amp; Binaural Beats</span>
            </div>
            <button type="button" class="btn-save-as-preset btn-save-suite-top" id="btnSaveMixUnderTitle" title="Save current arrangement into Sanctuary Favorites">
                <span>Save Your Mix</span>
            </button>
        </div>`;

// Use flexible regex targeting only viewTherapySuite's header
const therapySuiteRegex = /<div class="app-view" id="viewTherapySuite">\s*<!-- Acoustic Studio Return to Sanctuary Banner -->.*?<!-- Save Your Mix Action Strip: Directly Underneath Title -->\s*<div class="suite-save-mix-header-strip">.*?<\/div>\s*<\/div>/s;

const newSuiteHeader = `<div class="app-view" id="viewTherapySuite">

        <!-- Compact Suite Header Strip: Directly Underneath Spectrum Analyzer -->
        <div class="suite-compact-header-strip">
            <button type="button" class="btn-return-sanctuary compact-return-btn" aria-label="Return to Sanctuary">&#8592; Sanctuary</button>
            <span class="suite-compact-tag">3 LIVE MODULES</span>
            <button type="button" class="btn-save-as-preset btn-save-suite-top compact-save-btn" id="btnSaveMixUnderTitle" title="Save current arrangement into Sanctuary Favorites">
                <span>&#11088; Save Mix</span>
            </button>
        </div>`;

if (therapySuiteRegex.test(html)) {
    html = html.replace(therapySuiteRegex, newSuiteHeader);
    console.log('✓ Replaced viewTherapySuite header with compact strip (removed Back to Home / Sound Therapy Suite / Stopped)');
} else {
    console.log('! therapySuiteRegex did not match directly, checking substring');
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('=== Saved index.html ===');
