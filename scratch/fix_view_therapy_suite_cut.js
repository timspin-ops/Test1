const fs = require('fs');

const origHtml = fs.readFileSync('www/index.html', 'utf8');
let html = fs.readFileSync('index.html', 'utf8');

// The original viewTherapySuite header to replace:
const origPart = `    <!-- =========================================================================
         VIEW 4: SOUND THERAPY SUITE (CENTRAL HUB - 3 MODULES)
         ========================================================================= -->
    <div class="app-view" id="viewTherapySuite">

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
        </div>
        <div class="view-card-panel" id="therapyCard">`;

// Let's replace only lines 1153 to 1176 from www/index.html with the compact header + keeping therapyCard:
const targetStart = `<div class="app-view" id="viewTherapySuite">`;
const targetEnd = `<div class="suite-modules-interactive-grid">`;

// In www/index.html:
const idxStart = origHtml.indexOf(targetStart);
const idxEnd = origHtml.indexOf(targetEnd);
const originalHeaderSlice = origHtml.substring(idxStart, idxEnd);

const cleanReplacement = `<div class="app-view" id="viewTherapySuite">

        <!-- Compact Suite Header Strip: Directly Underneath Spectrum Analyzer -->
        <div class="suite-compact-header-strip">
            <button type="button" class="btn-return-sanctuary compact-return-btn" aria-label="Return to Sanctuary">&#8592; Sanctuary</button>
            <span class="suite-compact-tag">3 LIVE MODULES</span>
            <button type="button" class="btn-save-as-preset btn-save-suite-top compact-save-btn" id="btnSaveMixUnderTitle" title="Save current arrangement into Sanctuary Favorites">
                <span>&#11088; Save Mix</span>
            </button>
        </div>
        <div class="view-card-panel" id="therapyCard">
            `;

// Replace from targetStart up to moduleCardCR in current index.html
const curStart = html.indexOf(targetStart);
const curEnd = html.indexOf('<!-- Column 2 (Middle): Acoustic CR Neuromodulation -->');

// Extract the original column 1 from origHtml
const col1Start = origHtml.indexOf('<!-- Column 1 (Left): Masking Noise & Music -->');
const col1End = origHtml.indexOf('<!-- Column 2 (Middle): Acoustic CR Neuromodulation -->');
const originalCol1 = origHtml.substring(col1Start, col1End);

const reconstructed = cleanReplacement + originalCol1;

html = html.substring(0, curStart) + reconstructed + html.substring(curEnd);

fs.writeFileSync('index.html', html, 'utf8');
console.log('✓ Successfully reconstructed viewTherapySuite with compact header and fully intact module columns!');
