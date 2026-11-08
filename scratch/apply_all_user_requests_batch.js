const fs = require('fs');

console.log('=== Applying Comprehensive Fixes for User Requests ===');

// =========================================================================
// 1. UPDATE index.html
// =========================================================================
let html = fs.readFileSync('index.html', 'utf8');

// A. Restore <div class="suite-modules-interactive-grid"> in viewTherapySuite
if (html.includes('<div class="view-card-panel" id="therapyCard">\n            <!-- Column 1 (Left): Masking Noise & Music -->')) {
    html = html.replace(
        '<div class="view-card-panel" id="therapyCard">\n            <!-- Column 1 (Left): Masking Noise & Music -->',
        '<div class="view-card-panel" id="therapyCard">\n            <div class="suite-modules-interactive-grid">\n                <!-- Column 1 (Left): Masking Noise & Music -->'
    );
    console.log('✓ Added suite-modules-interactive-grid wrapper around 3 module columns');
} else if (html.includes('<div class="view-card-panel" id="therapyCard">\r\n            <!-- Column 1 (Left): Masking Noise & Music -->')) {
    html = html.replace(
        '<div class="view-card-panel" id="therapyCard">\r\n            <!-- Column 1 (Left): Masking Noise & Music -->',
        '<div class="view-card-panel" id="therapyCard">\r\n            <div class="suite-modules-interactive-grid">\r\n                <!-- Column 1 (Left): Masking Noise & Music -->'
    );
    console.log('✓ Added suite-modules-interactive-grid wrapper around 3 module columns (CRLF)');
}

// B. Update viewTherapySuite header tag to "ACOUSTIC STUDIO • 3 LIVE MODULES"
if (html.includes('<span class="suite-compact-tag">3 LIVE MODULES</span>')) {
    html = html.replace(
        '<span class="suite-compact-tag">3 LIVE MODULES</span>',
        '<span class="suite-compact-tag">&#127929; ACOUSTIC STUDIO &bull; 3 MODULES</span>'
    );
    console.log('✓ Updated suite compact tag to reference Acoustic Studio');
}

// C. In viewFindMySound: Remove the dual wizard cards, keep simple, add prominent Audio Lab link
const wizardSelectorGridRegex = /<!-- Dual Wizard Selector \(30-Second Quick Match vs Detailed 60s Psychoacoustic A\/B\) -->\s*<div class="wizard-selector-grid">.*?<\/div>\s*<\/div>\s*<p class="tuning-intro-text"[^>]*>.*?<\/p>/s;

const prominentAudioLabCard = `<!-- Prominent Gateway to Audio Lab (For Advanced Pitch Matching) -->
    <div class="audio-lab-prominent-card" id="cardGatewayToAudioLab">
        <div class="audio-lab-icon-pod">&#128300;</div>
        <div class="audio-lab-text-group">
            <span class="audio-lab-mini-badge">AUDIO LAB</span>
            <strong class="audio-lab-title">Looking for Precision Pitch Matching?</strong>
            <p class="audio-lab-sub">Access multi-tone matching decks, precise frequency sliders, and guided clinical wizards in the Audio Lab.</p>
        </div>
        <button type="button" id="btnOpenAudioLabFromFindSound" class="audio-lab-cta-btn">
            <span>Open Audio Lab &rarr;</span>
        </button>
    </div>

    <p class="tuning-intro-text" style="margin-top: 16px;">Select the sound texture that feels closest to your ears, then turn the dial until it blends.</p>`;

if (wizardSelectorGridRegex.test(html)) {
    html = html.replace(wizardSelectorGridRegex, prominentAudioLabCard);
    console.log('✓ Cleaned viewFindMySound: moved wizards out, added prominent Audio Lab gateway card');
}

// D. In consumerSettingsModal: ensure both wizards and both destinations are cleanly presented
const settingsNavCardRegex = /<!-- Direct Navigation: Sound Therapy Suite \(Create Mix\) & Audio Lab -->\s*<div class="settings-group-card settings-nav-card">.*?<\/div>\s*<\/div>/s;

const newSettingsNavAndWizards = `<!-- Direct Destinations: Acoustic Studio & Audio Lab -->
            <div class="settings-group-card settings-nav-card">
                <span class="settings-group-badge">DIRECT DESTINATIONS</span>
                <strong class="settings-item-title" style="display: block; margin-top: 4px;">Acoustic Studio &amp; Audio Lab</strong>
                <p class="settings-item-sub">Access your multi-module sound mixer or precision frequency matching tools.</p>
                <div class="settings-nav-btn-stack">
                    <button type="button" id="btnSettingsOpenCreateMix" class="settings-nav-tile">
                        <div class="nav-tile-icon">&#127929;</div>
                        <div class="nav-tile-text">
                            <strong>Acoustic Studio (Create Mix)</strong>
                            <span>Layer noise textures, acoustic CR neuromodulation, and binaural beats</span>
                        </div>
                        <span class="nav-tile-arrow">&rarr;</span>
                    </button>
                    <button type="button" id="btnSettingsOpenAudioLab" class="settings-nav-tile">
                        <div class="nav-tile-icon">&#128300;</div>
                        <div class="nav-tile-text">
                            <strong>Audio Lab (Pitch Matching)</strong>
                            <span>Multi-tone decks, precise frequency sliders, and audiometry tools</span>
                        </div>
                        <span class="nav-tile-arrow">&rarr;</span>
                    </button>
                </div>
            </div>

            <!-- Guided Pitch Matching Wizards (Relocated to Settings) -->
            <div class="settings-group-card settings-wizards-card">
                <span class="settings-group-badge" style="color: #f59e0b; background: rgba(245, 158, 11, 0.12); border-color: rgba(245, 158, 11, 0.25);">&#9889; GUIDED MATCHING WIZARDS</span>
                <strong class="settings-item-title" style="display: block; margin-top: 4px;">Tinnitus Frequency Wizards</strong>
                <p class="settings-item-sub">Choose a rapid 30-second match for quick relief or clinical forced-choice testing.</p>
                <div class="settings-actions-row" style="margin-top: 10px;">
                    <button type="button" id="btnSettingsQuickWizard" class="settings-secondary-btn" style="flex: 1; border-color: rgba(245, 158, 11, 0.35); color: #f59e0b;">&#9889; 30s Quick Match</button>
                    <button type="button" id="btnSettingsDetailedWizard" class="settings-secondary-btn" style="flex: 1; border-color: rgba(0, 240, 255, 0.35); color: var(--primary-cyan);">&#128300; Detailed 2AFC Wizard</button>
                </div>
            </div>`;

if (settingsNavCardRegex.test(html)) {
    html = html.replace(settingsNavCardRegex, newSettingsNavAndWizards);
    console.log('✓ Updated Settings modal with Acoustic Studio & Audio Lab destinations + Guided Matching Wizards');
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('=== Saved index.html ===');

// =========================================================================
// 2. UPDATE style.css
// =========================================================================
let css = fs.readFileSync('style.css', 'utf8');

// A. Make sure visualizer is displayed in in-therapy-suite, in-acoustic-studio, and in-pitch-match
const consumerStickyRegex = /body\.consumer-mode #stickyAnalyzer\s*\{[^}]*\}/;
if (consumerStickyRegex.test(css)) {
    css = css.replace(consumerStickyRegex, `body.consumer-mode:not(.in-therapy-suite):not(.in-acoustic-studio):not(.in-pitch-match) #stickyAnalyzer {
    display: none !important;
}

body.in-therapy-suite #stickyAnalyzer,
body.in-acoustic-studio #stickyAnalyzer,
body.in-pitch-match #stickyAnalyzer {
    display: block !important;
}`);
    console.log('✓ Fixed style.css rule to ensure stickyAnalyzer displays in in-therapy-suite');
}

// B. Visualizer height & seamless follow
const additionalStyles = `
/* =========================================================================
   PROMINENT AUDIO LAB CARD IN FIND MY SOUND
   ========================================================================= */
.audio-lab-prominent-card {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 16px;
    background: linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(6, 18, 38, 0.95) 100%);
    border: 1px solid rgba(0, 240, 255, 0.25);
    border-radius: 14px;
    margin: 12px 0 16px 0;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
    cursor: pointer;
    transition: transform 0.2s, border-color 0.2s;
}

.audio-lab-prominent-card:hover {
    border-color: var(--primary-cyan);
    transform: translateY(-1px);
}

.audio-lab-icon-pod {
    font-size: 26px;
    flex: none;
    line-height: 1;
}

.audio-lab-text-group {
    flex: 1;
    min-width: 0;
}

.audio-lab-mini-badge {
    display: inline-block;
    font-size: 9px;
    font-weight: 800;
    color: var(--primary-cyan);
    letter-spacing: 0.6px;
    text-transform: uppercase;
    margin-bottom: 2px;
}

.audio-lab-title {
    display: block;
    font-size: 14px;
    font-weight: 800;
    color: #ffffff;
    margin-bottom: 3px;
}

.audio-lab-sub {
    font-size: 11.5px;
    color: var(--text-muted);
    line-height: 1.35;
    margin: 0;
}

.audio-lab-cta-btn {
    flex: none;
    padding: 8px 14px;
    background: rgba(0, 240, 255, 0.15);
    border: 1px solid rgba(0, 240, 255, 0.35);
    border-radius: 10px;
    color: var(--primary-cyan);
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s;
}

.audio-lab-cta-btn:hover {
    background: var(--primary-cyan);
    color: #02060d;
}

/* =========================================================================
   STRICT MAXIMUM & MINIMUM VISUALIZER SIZES & SEAMLESS CONTENT GLUE
   ========================================================================= */
#stickyAnalyzer {
    height: var(--analyzerH, 150px) !important;
    min-height: 100px !important;
    max-height: 220px !important;
    overflow: hidden !important;
}

.container {
    padding-top: calc(var(--analyzerH, 150px) + 6px) !important;
    transition: none !important;
}

body.in-therapy-suite .container,
body.in-acoustic-studio .container,
body.in-pitch-match .container {
    padding-top: calc(var(--analyzerH, 150px) + 4px) !important;
}

/* Ensure 3 module columns are strictly horizontal side-by-side */
.suite-modules-interactive-grid {
    display: grid !important;
    grid-template-columns: repeat(3, 1fr) !important;
    gap: 10px !important;
    align-items: stretch !important;
}

@media (max-width: 580px) {
    .suite-modules-interactive-grid {
        grid-template-columns: repeat(3, 1fr) !important;
        gap: 6px !important;
    }
}
`;

css += '\n' + additionalStyles;
fs.writeFileSync('style.css', css, 'utf8');
console.log('=== Saved style.css ===');

// =========================================================================
// 3. UPDATE js/app.js
// =========================================================================
let appJs = fs.readFileSync('js/app.js', 'utf8');

// A. Update default favorites list and refill logic
const newFavoritesCode = `
// Standard default favorites list (Total Reset with all 3, Oceanic Breath with all 3 + Swell, Calm Focus, Gamma 40 as last)
function getDefaultFavoritesList() {
    return [
        'total-reset',        // All 3 modules (Notch + CR Neuromodulation + Binaurals)
        'oceanic-breath',     // All 3 modules + Breathing Swell
        'focus',              // Multi-modal calm focus
        'gamma40-sensory'     // Gamma 40 as LAST favorite!
    ];
}

function getQuickFavorites() {
    try {
        const raw = localStorage.getItem('tinie_quick_favs');
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) return parsed.slice(0, 4);
        }
    } catch {}
    return getDefaultFavoritesList();
}
`;

if (appJs.includes('function getQuickFavorites() {')) {
    appJs = appJs.replace(/function getQuickFavorites\(\)\s*\{[^}]*\}/s, newFavoritesCode);
    console.log('✓ Updated getQuickFavorites with default selection (All 3 mods, Breathing swell, Gamma 40 last)');
}

// B. Update toggleQuickFavorite to refill when empty
const oldToggleFavCheck = `    if (idx > -1) {
        favs.splice(idx, 1);
        addLogEntry('-? Removed Favorite', \`Removed "\${title}" from quick favorites\`, 'system');
        toastTitle = \`Removed "\${title}" from Favorites\`;
        toastSub = favs.length > 0 ? \`\${favs.length} of 3 favorites active on Home screen\` : 'No favorites selected (hidden on Home)';
    }`;

const newToggleFavCheck = `    if (idx > -1) {
        favs.splice(idx, 1);
        // User requirement: If user removes all favorites, refill with default selection
        if (favs.length === 0) {
            favs = getDefaultFavoritesList();
            toastTitle = 'Default Favorites Restored';
            toastSub = 'Refilled with standard 3-module arrangements & Gamma 40';
        } else {
            toastTitle = \`Removed "\${title}" from Favorites\`;
            toastSub = \`\${favs.length} favorites active on Home screen\`;
        }
        addLogEntry('⭐ Favorites Updated', toastTitle, 'system');
    }`;

if (appJs.includes(oldToggleFavCheck)) {
    appJs = appJs.replace(oldToggleFavCheck, newToggleFavCheck);
    console.log('✓ Updated toggleQuickFavorite to refill with defaults when user removes all');
}

// C. Update JOURNEY_METADATA_MAP to include 'oceanic-breath'
if (!appJs.includes("'oceanic-breath':")) {
    appJs = appJs.replace(
        "'total-reset': { title: 'Total Multi-Modal Reset', sub: 'Tailored Notch + Acoustic CR + Theta Beats' },",
        `'total-reset': { title: 'Total Multi-Modal Reset', sub: 'All 3 Modules (Notch + CR Neuromodulation + Theta)' },\n    'oceanic-breath': { title: 'Oceanic Breathing Reset', sub: 'All 3 Modules (Notch + CR + Theta) + Breathing Swell' },`
    );
    console.log('✓ Added oceanic-breath preset to JOURNEY_METADATA_MAP');
}

// D. Add handling for 'oceanic-breath' in applyInstantTherapyPreset
const presetSwellLogic = `    if (presetKey === 'oceanic-breath') {
        journeyName = 'Oceanic Breathing Reset';
        if (noiseTypeEl) noiseTypeEl.value = 'ocean';
        if (noiseVolEl) noiseVolEl.value = '0.45';
        if (reverbSlider) reverbSlider.value = '0.25';
        if (swellCheck) swellCheck.checked = true;
        if (duskCheck) duskCheck.checked = true;
        if (binauralCarrierEl) binauralCarrierEl.value = 'pink';
        if (binauralProgramEl) binauralProgramEl.value = 'calm-focus';
        if (binauralDurationEl) binauralDurationEl.value = '30';
        if (binauralVolEl) binauralVolEl.value = '0.35';
        const crRange = document.getElementById('therapyRange');
        if (crRange) crRange.value = '0.1667';
        activePresetModules = { noise: true, therapy: true, binaural: true };
    } else if (presetKey === 'total-reset') {`;

if (appJs.includes("if (presetKey === 'total-reset') {")) {
    appJs = appJs.replace("if (presetKey === 'total-reset') {", presetSwellLogic);
    console.log('✓ Added oceanic-breath preset handling with all 3 modules + breathing swell');
}

// E. Update basePills in renderConsumerFavorites
const oldBasePills = `        var basePills = [
            { id: 'def_1', name: '-? Bedtime Rain', noiseType: 'brown', noiseOn: true, crOn: false, binOn: false, gammaOn: false },
            { id: 'def_2', name: '-? Focus Ocean', noiseType: 'pink', noiseOn: true, crOn: false, binOn: true, gammaOn: false },
            { id: 'def_3', name: 's 40 Hz Clarity', noiseType: 'pink', noiseOn: true, crOn: false, binOn: false, gammaOn: true },
            { id: 'def_4', name: 'dYOS Deep Reset', noiseType: 'brown', noiseOn: true, crOn: true, binOn: false, gammaOn: false }
        ];`;

const newBasePills = `        var basePills = [
            { id: 'def_1', name: '⭐ Total Reset (3 Mods)', noiseType: 'brown', noiseOn: true, crOn: true, binOn: true, gammaOn: false },
            { id: 'def_2', name: '🌊 Oceanic Breath (3 Mods)', noiseType: 'ocean', noiseOn: true, crOn: true, binOn: true, gammaOn: false, swell: true },
            { id: 'def_3', name: '🌿 Calm Focus', noiseType: 'pink', noiseOn: true, crOn: false, binOn: true, gammaOn: false },
            { id: 'def_4', name: '⚡ 40 Hz Clarity', noiseType: 'pink', noiseOn: true, crOn: false, binOn: false, gammaOn: true }
        ];`;

if (appJs.includes(oldBasePills)) {
    appJs = appJs.replace(oldBasePills, newBasePills);
    console.log('✓ Updated basePills with 3-module arrangements & Gamma 40 as last');
}

// F. Wire btnOpenAudioLabFromFindSound in initConsumerSettings / initSettingsDirectNavigation
if (!appJs.includes('btnOpenAudioLabFromFindSound')) {
    const audioLabWire = `    var btnLabFromFind = document.getElementById('btnOpenAudioLabFromFindSound');
    if (btnLabFromFind) {
        btnLabFromFind.addEventListener('click', function() {
            if (typeof openAcousticStudio === 'function') {
                openAcousticStudio();
            } else if (typeof switchAppView === 'function') {
                switchAppView('viewPitchMatch');
            }
        });
    }
    var cardLabFromFind = document.getElementById('cardGatewayToAudioLab');
    if (cardLabFromFind) {
        cardLabFromFind.addEventListener('click', function(e) {
            if (e.target !== btnLabFromFind) {
                if (typeof openAcousticStudio === 'function') {
                    openAcousticStudio();
                } else if (typeof switchAppView === 'function') {
                    switchAppView('viewPitchMatch');
                }
            }
        });
    }`;
    appJs += '\n' + audioLabWire;
    console.log('✓ Wired btnOpenAudioLabFromFindSound to launch Audio Lab');
}

// G. Refined Resizing Controller: Middle grab only adjusts split; Bottom grab resizes both (100px - 220px)
const dualResizingSection = `
// ==========================================================================
// REFINED DUAL VISUALIZER RESIZING CONTROLLER
// Middle grab (#analyzerSplitGrip): ONLY adjusts split junction (Waterfall vs Spectrum)
// Bottom grab (#analyzerResizeGrip): resizes BOTH canvases with hard ceiling (100px - 220px)
// Seamless follow: UI beneath tracks in 1:1 real-time without initial scrolling
// ==========================================================================
(function initRefinedVisualizerResizing() {
    const splitGrip = document.getElementById('analyzerSplitGrip');
    const bottomGrip = document.getElementById('analyzerResizeGrip');
    const container = document.getElementById('stickyAnalyzer');
    if (!container) return;

    const FIXED_CHROME_H = 68; // top bar (26px) + split grip (14px) + labels (14px) + bottom grip (14px)
    let panelH = parseFloat(localStorage.getItem('tinieAnalyzerH')) || 150;
    panelH = Math.max(100, Math.min(220, panelH)); // strict 220px max ceiling
    document.documentElement.style.setProperty('--analyzerH', \`\${Math.round(panelH)}px\`);

    let splitRatio = parseFloat(localStorage.getItem('tinieSplitRatio')) || 0.55;
    splitRatio = Math.max(0.2, Math.min(0.8, splitRatio));

    function syncCanvases() {
        const availH = Math.max(30, panelH - FIXED_CHROME_H);
        const wH = Math.max(15, Math.round(availH * splitRatio));
        const sH = Math.max(15, availH - wH);
        document.documentElement.style.setProperty('--waterfallH', \`\${Math.round(wH)}px\`);
        document.documentElement.style.setProperty('--spectrumH', \`\${Math.round(sH)}px\`);
    }
    syncCanvases();

    // 1. Middle Grab (#analyzerSplitGrip): ONLY adjusts ratio, does NOT change panel height
    if (splitGrip) {
        splitGrip.addEventListener('pointerdown', e => {
            e.preventDefault();
            const startY = e.clientY;
            const startRatio = splitRatio;
            try { splitGrip.setPointerCapture(e.pointerId); } catch (_) {}
            splitGrip.classList.add('is-dragging');

            const hint = document.getElementById('splitGripHint');
            const onMove = me => {
                const deltaY = me.clientY - startY;
                const availH = Math.max(30, panelH - FIXED_CHROME_H);
                splitRatio = Math.max(0.2, Math.min(0.8, startRatio + (deltaY / availH)));
                syncCanvases();
                const curW = Math.round(availH * splitRatio);
                const curS = Math.round(availH - curW);
                if (hint) hint.textContent = \`Waterfall \${curW}px ↕ Spectrum \${curS}px\`;
                if (typeof analyzerResizeHandler === 'function') analyzerResizeHandler();
            };

            const onUp = () => {
                splitGrip.classList.remove('is-dragging');
                if (hint) hint.textContent = 'Waterfall ↕ Spectrum';
                splitGrip.removeEventListener('pointermove', onMove);
                splitGrip.removeEventListener('pointerup', onUp);
                splitGrip.removeEventListener('pointercancel', onUp);
                try { localStorage.setItem('tinieSplitRatio', String(splitRatio)); } catch (_) {}
                if (typeof analyzerResizeHandler === 'function') analyzerResizeHandler();
            };

            splitGrip.addEventListener('pointermove', onMove);
            splitGrip.addEventListener('pointerup', onUp);
            splitGrip.addEventListener('pointercancel', onUp);
        });
    }

    // 2. Bottom Grab (#analyzerResizeGrip): resizes BOTH canvases with seamless follow
    if (bottomGrip) {
        bottomGrip.addEventListener('pointerdown', e => {
            e.preventDefault();
            const startY = e.clientY;
            const startH = panelH;
            try { bottomGrip.setPointerCapture(e.pointerId); } catch (_) {}
            bottomGrip.classList.add('is-dragging');

            const hint = document.getElementById('resizePanelHint');
            const onMove = me => {
                const deltaY = me.clientY - startY;
                panelH = Math.max(100, Math.min(220, startH + deltaY));
                document.documentElement.style.setProperty('--analyzerH', \`\${Math.round(panelH)}px\`);
                syncCanvases();
                if (hint) hint.textContent = \`↕ Visualizer: \${Math.round(panelH)}px (Both Stretched)\`;
                if (typeof analyzerResizeHandler === 'function') analyzerResizeHandler();
            };

            const onUp = () => {
                bottomGrip.classList.remove('is-dragging');
                if (hint) hint.textContent = '↕ DRAG BOTTOM TO RESIZE BOTH';
                bottomGrip.removeEventListener('pointermove', onMove);
                bottomGrip.removeEventListener('pointerup', onUp);
                bottomGrip.removeEventListener('pointercancel', onUp);
                try { localStorage.setItem('tinieAnalyzerH', String(Math.round(panelH))); } catch (_) {}
                if (typeof analyzerResizeHandler === 'function') analyzerResizeHandler();
            };

            bottomGrip.addEventListener('pointermove', onMove);
            bottomGrip.addEventListener('pointerup', onUp);
            bottomGrip.addEventListener('pointercancel', onUp);
        });
    }
})();
`;

appJs += '\n' + dualResizingSection;
fs.writeFileSync('js/app.js', appJs, 'utf8');
console.log('=== Saved js/app.js ===');
