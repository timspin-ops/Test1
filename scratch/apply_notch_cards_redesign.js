const fs = require('fs');

// =========================================================================
// 1. UPDATE index.html - Tailored Notch & Auto Infill Cards Redesign
// =========================================================================
let html = fs.readFileSync('index.html', 'utf8');

const oldDrawerHTML = `                        <!-- Full-width toggle switch row -->
                        <div class="notch-toggle-switch-row" style="display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 8px; margin-bottom: 12px;">
                            <div>
                                <strong style="display: block; font-size: 13px; color: #fff;">Tailored Notch Filter</strong>
                                <span id="notchToggleStateText" style="font-size: 11px; color: var(--text-muted, #94a3b8); font-weight: 600;">Not Active</span>
                            </div>
                            <label class="switch-control" for="notchEnabled" style="margin: 0;">
                                <input type="checkbox" id="notchEnabled" class="sr-only" aria-label="Enable Tailored Notch Filter">
                                <span class="switch-slider" aria-hidden="true"></span>
                            </label>
                        </div>

                        <!-- Prominent Notch Bandwidth Selector: 1/16, 1/8, 1/6, 1/4, 1/2 Octave -->
                        <div class="notch-size-control-group" id="notchSizeControlGroup" style="padding-top: 8px; border-top: 1px solid rgba(255, 255, 255, 0.08);">
                            <div class="attribute-label-row" style="margin-bottom: 6px;">
                                <label class="attribute-label" for="notchWidth">Notch Bandwidth (Octaves)</label>
                                <span class="vol-readout-pill" id="notchSizeReadout">1/6 Oct · Standard</span>
                            </div>
                            <div class="notch-chip-segmented" role="radiogroup" aria-label="Notch Bandwidth">
                                <button type="button" class="btn-notch-chip" data-notch="0.0625" title="Pinpoint narrow notch (1/16 Octave)">1/16 Oct</button>
                                <button type="button" class="btn-notch-chip" data-notch="0.125" title="Narrow notch (1/8 Octave)">1/8 Oct</button>
                                <button type="button" class="btn-notch-chip active" data-notch="0.1667" title="Clinical standard lateral inhibition notch (1/6 Octave)">1/6 Oct</button>
                                <button type="button" class="btn-notch-chip" data-notch="0.25" title="Wide notch (1/4 Octave)">1/4 Oct</button>
                                <button type="button" class="btn-notch-chip" data-notch="0.5" title="Extra-wide relief band (1/2 Octave)">1/2 Oct</button>
                            </div>
                            <select id="notchWidth" class="attribute-select" style="display: none;" aria-hidden="true">
                                <option value="0.0625">Narrow (1/16 octave)</option>
                                <option value="0.125">Narrow (1/8 octave)</option>
                                <option value="0.0833">Narrow (1/12 octave)</option>
                                <option value="0.1667" selected>Medium (1/6 octave · Clinical Standard)</option>
                                <option value="0.25">Wide (1/4 octave)</option>
                                <option value="0.5">Extra-Wide (1/2 octave)</option>
                            </select>
                        </div>

                        <!-- Intelligent Spectral Notch Infill Option (Default ON) -->
                        <div class="infill-toggle-control-group" style="padding-top: 10px; margin-top: 10px; border-top: 1px solid rgba(255, 255, 255, 0.08);">
                            <div class="notch-toggle-switch-row" style="display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 8px;">
                                <div style="flex: 1; padding-right: 12px;">
                                    <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 2px;">
                                        <strong style="font-size: 13px; color: #fff;">Intelligent Auto Infill</strong>
                                        <span class="settings-group-badge" style="color: var(--accent-cyan, #34d399); background: rgba(52, 211, 153, 0.12); border-color: rgba(52, 211, 153, 0.25); font-size: 8.5px; padding: 2px 6px;">CLINICAL</span>
                                        <button type="button" class="setting-info-btn" data-setting-info="intelligentInfill" title="What is intelligent infill? Tap for details" aria-label="Info on Intelligent Notch Infill" style="margin-left: 2px;">ⓘ</button>
                                    </div>
                                    <span style="font-size: 11px; color: var(--text-muted, #94a3b8); display: block; line-height: 1.4;">Energizes notch flanks so lateral inhibition actively calms ringing during soft nature sounds.</span>
                                </div>
                                <label class="switch-control" for="toggleIntelligentInfillSetting" style="margin: 0;">
                                    <input type="checkbox" id="toggleIntelligentInfillSetting" class="sr-only" aria-label="Toggle Intelligent Notch Infill">
                                    <span class="switch-slider" aria-hidden="true"></span>
                                </label>
                            </div>`;

const newDrawerHTML = `                        <!-- Card 1: Tailored Notch Filter (Compact Interactive Card - Click to toggle ON/OFF) -->
                        <div class="notch-feature-card active" id="cardTailoredNotch" role="button" tabindex="0" title="Click card to toggle Tailored Notch Filter">
                            <div class="notch-card-top-row">
                                <div class="notch-card-title-group">
                                    <span class="notch-card-led" id="ledNotchCard" aria-hidden="true"></span>
                                    <strong class="notch-card-title">Tailored Notch Filter</strong>
                                    <button type="button" class="setting-info-btn notch-card-info-btn" data-setting-info="notchWidth" title="What is tailored notch filter? Tap for details" aria-label="Info on Tailored Notch Filter">ⓘ</button>
                                </div>
                                <span id="notchToggleStateText" class="notch-state-pill active">Active</span>
                            </div>
                            <span class="notch-card-desc">Carves matched frequencies out of audio to suppress tinnitus hyperactivity.</span>
                            <input type="checkbox" id="notchEnabled" style="display:none;" hidden checked aria-label="Enable Tailored Notch Filter">
                        </div>

                        <!-- Prominent Notch Bandwidth Selector: 1/16, 1/8, 1/6, 1/4, 1/2 Octave -->
                        <div class="notch-size-control-group" id="notchSizeControlGroup" style="padding-top: 6px; padding-bottom: 6px; border-top: 1px solid rgba(255, 255, 255, 0.08); margin-bottom: 8px;">
                            <div class="attribute-label-row" style="margin-bottom: 6px;">
                                <label class="attribute-label" for="notchWidth">Notch Bandwidth (Octaves)</label>
                                <span class="vol-readout-pill" id="notchSizeReadout">1/6 Oct · Standard</span>
                            </div>
                            <div class="notch-chip-segmented" role="radiogroup" aria-label="Notch Bandwidth">
                                <button type="button" class="btn-notch-chip" data-notch="0.0625" title="Pinpoint narrow notch (1/16 Octave)">1/16 Oct</button>
                                <button type="button" class="btn-notch-chip" data-notch="0.125" title="Narrow notch (1/8 Octave)">1/8 Oct</button>
                                <button type="button" class="btn-notch-chip active" data-notch="0.1667" title="Clinical standard lateral inhibition notch (1/6 Octave)">1/6 Oct</button>
                                <button type="button" class="btn-notch-chip" data-notch="0.25" title="Wide notch (1/4 Octave)">1/4 Oct</button>
                                <button type="button" class="btn-notch-chip" data-notch="0.5" title="Extra-wide relief band (1/2 Octave)">1/2 Oct</button>
                            </div>
                            <select id="notchWidth" class="attribute-select" style="display: none;" aria-hidden="true">
                                <option value="0.0625">Narrow (1/16 octave)</option>
                                <option value="0.125">Narrow (1/8 octave)</option>
                                <option value="0.0833">Narrow (1/12 octave)</option>
                                <option value="0.1667" selected>Medium (1/6 octave · Clinical Standard)</option>
                                <option value="0.25">Wide (1/4 octave)</option>
                                <option value="0.5">Extra-Wide (1/2 octave)</option>
                            </select>
                        </div>

                        <!-- Card 2: Intelligent Spectral Notch Infill (Compact Interactive Card - Click to toggle ON/OFF) -->
                        <div class="infill-toggle-control-group" style="padding-top: 4px; border-top: 1px solid rgba(255, 255, 255, 0.08);">
                            <div class="notch-feature-card active" id="cardAutoInfill" role="button" tabindex="0" title="Click card to toggle Intelligent Auto Infill">
                                <div class="notch-card-top-row">
                                    <div class="notch-card-title-group">
                                        <span class="notch-card-led" id="ledInfillCard" aria-hidden="true"></span>
                                        <strong class="notch-card-title">Intelligent Auto Infill</strong>
                                        <button type="button" class="setting-info-btn notch-card-info-btn" data-setting-info="intelligentInfill" title="What is intelligent infill? Tap for details" aria-label="Info on Intelligent Notch Infill">ⓘ</button>
                                    </div>
                                    <span id="infillToggleStateText" class="notch-state-pill active">Active</span>
                                </div>
                                <span class="notch-card-desc">Energizes notch flanks so lateral inhibition actively calms ringing during soft nature sounds.</span>
                                <input type="checkbox" id="toggleIntelligentInfillSetting" style="display:none;" hidden checked aria-label="Toggle Intelligent Notch Infill">
                            </div>`;

if (!html.includes(oldDrawerHTML)) {
    console.error('Could not find oldDrawerHTML in index.html');
    process.exit(1);
}
html = html.replace(oldDrawerHTML, newDrawerHTML);
fs.writeFileSync('index.html', html, 'utf8');
console.log('1. index.html updated successfully.');

// =========================================================================
// 2. UPDATE style.css - Add CSS for .notch-feature-card
// =========================================================================
let css = fs.readFileSync('style.css', 'utf8');

const notchCardCSS = `
/* =========================================================================
   TAILORED NOTCH & AUTO INFILL COMPACT INTERACTIVE CARDS
   ========================================================================= */

.notch-feature-card {
    background: rgba(10, 16, 28, 0.45) !important;
    border: 1px solid rgba(255, 255, 255, 0.08) !important;
    border-radius: 11px !important;
    padding: 8px 12px 9px 12px !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 4px !important;
    cursor: pointer !important;
    user-select: none !important;
    -webkit-user-select: none !important;
    transition: all 0.22s ease !important;
    margin-bottom: 10px !important;
    opacity: 0.62 !important;
    box-sizing: border-box !important;
}

.notch-feature-card:not(.active) {
    opacity: 0.62 !important;
    background: rgba(10, 16, 28, 0.45) !important;
    border-color: rgba(255, 255, 255, 0.07) !important;
    box-shadow: none !important;
}

.notch-feature-card.active,
.notch-feature-card.is-active {
    opacity: 1 !important;
    background: rgba(13, 22, 40, 0.95) !important;
    border: 1.5px solid rgba(52, 211, 153, 0.55) !important;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4), 0 0 12px rgba(52, 211, 153, 0.14) !important;
}

.notch-card-top-row {
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    gap: 8px !important;
    width: 100% !important;
}

.notch-card-title-group {
    display: flex !important;
    flex-direction: row !important;
    align-items: center !important;
    flex-wrap: nowrap !important;
    gap: 7px !important;
    flex: 1 !important;
    min-width: 0 !important;
    white-space: nowrap !important;
}

.notch-card-led {
    width: 8px !important;
    height: 8px !important;
    border-radius: 50% !important;
    background: rgba(255, 255, 255, 0.25) !important;
    display: inline-block !important;
    flex-shrink: 0 !important;
    margin: 0 !important;
    transition: background 0.2s ease, box-shadow 0.2s ease !important;
}

.notch-feature-card.active .notch-card-led,
.notch-feature-card.is-active .notch-card-led {
    background: #34d399 !important;
    box-shadow: 0 0 8px rgba(52, 211, 153, 0.95), 0 0 2px #34d399 !important;
}

.notch-card-title {
    font-size: 13.5px !important;
    font-weight: 700 !important;
    color: #ffffff !important;
    letter-spacing: -0.2px !important;
    white-space: nowrap !important;
    flex-shrink: 0 !important;
    margin: 0 !important;
}

.notch-card-info-btn {
    width: 22px !important;
    height: 22px !important;
    border-radius: 50% !important;
    background: rgba(255, 255, 255, 0.06) !important;
    border: 1px solid rgba(255, 255, 255, 0.12) !important;
    color: #cbd5e1 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    font-size: 11.5px !important;
    cursor: pointer !important;
    padding: 0 !important;
    margin-left: 2px !important;
    flex-shrink: 0 !important;
    transition: background 0.2s ease, color 0.2s ease, transform 0.15s ease !important;
}

.notch-card-info-btn:hover {
    background: rgba(52, 211, 153, 0.2) !important;
    border-color: rgba(52, 211, 153, 0.5) !important;
    color: #34d399 !important;
    transform: scale(1.1) !important;
}

.notch-card-desc {
    font-size: 12px !important;
    line-height: 1.45 !important;
    color: #cbd5e1 !important;
    display: block !important;
    margin-top: 1px !important;
    opacity: 0.92 !important;
}

.notch-state-pill {
    font-size: 10.5px !important;
    font-weight: 700 !important;
    letter-spacing: 0.4px !important;
    padding: 2.5px 9px !important;
    border-radius: 999px !important;
    text-transform: uppercase !important;
    flex-shrink: 0 !important;
    transition: all 0.2s ease !important;
}

.notch-state-pill.active {
    background: rgba(52, 211, 153, 0.18) !important;
    color: #34d399 !important;
    border: 1px solid rgba(52, 211, 153, 0.4) !important;
    box-shadow: 0 0 8px rgba(52, 211, 153, 0.2) !important;
}

.notch-state-pill.inactive {
    background: rgba(255, 255, 255, 0.06) !important;
    color: var(--text-muted, #94a3b8) !important;
    border: 1px solid rgba(255, 255, 255, 0.08) !important;
    box-shadow: none !important;
}
`;

css += '\n' + notchCardCSS;
fs.writeFileSync('style.css', css, 'utf8');
console.log('2. style.css updated successfully.');

// =========================================================================
// 3. UPDATE js/app.js - Bind click & update syncNotchSwitchUI and infill sync
// =========================================================================
let app = fs.readFileSync('js/app.js', 'utf8');

// Update syncNotchSwitchUI to sync cardTailoredNotch, ledNotchCard, and notchToggleStateText
const syncNotchFuncOld = `function syncNotchSwitchUI() {
    const notchCheck = document.getElementById('notchEnabled');
    const badge = document.getElementById('notchDrawerStatusBadge');
    const text = document.getElementById('notchToggleStateText');
    const controlGroup = document.getElementById('notchSizeControlGroup');
    const hasMatched = typeof hasMatchedAtLeastOneTone === 'function' ? hasMatchedAtLeastOneTone() : false;

    const isActive = Boolean(notchCheck && notchCheck.checked);`;

const syncNotchFuncNew = `function syncNotchSwitchUI() {
    const notchCheck = document.getElementById('notchEnabled');
    const badge = document.getElementById('notchDrawerStatusBadge');
    const text = document.getElementById('notchToggleStateText');
    const controlGroup = document.getElementById('notchSizeControlGroup');
    const hasMatched = typeof hasMatchedAtLeastOneTone === 'function' ? hasMatchedAtLeastOneTone() : false;

    const isActive = Boolean(notchCheck && notchCheck.checked);

    // Sync card highlight & status LED
    const notchCard = document.getElementById('cardTailoredNotch');
    if (notchCard) {
        notchCard.classList.toggle('active', isActive);
        notchCard.classList.toggle('is-active', isActive);
    }
    const notchLed = document.getElementById('ledNotchCard');
    if (notchLed) {
        notchLed.classList.toggle('active', isActive);
    }`;

if (!app.includes(syncNotchFuncOld)) {
    console.error('Could not find syncNotchFuncOld in app.js');
    process.exit(1);
}
app = app.replace(syncNotchFuncOld, syncNotchFuncNew);

// Update text in syncNotchSwitchUI to set Active / Off pill
const notchTextOld = `    if (text) {
        if (!hasMatched) {
            text.textContent = 'Requires Matched Pitch';
            text.style.color = 'var(--text-muted, #94a3b8)';
        } else {
            text.textContent = isActive ? 'Active' : 'Not Active';
            text.style.color = isActive ? 'var(--primary-cyan, #34d399)' : 'var(--text-muted, #94a3b8)';
        }
    }`;

const notchTextNew = `    if (text) {
        text.textContent = isActive ? 'Active' : 'Off';
        text.className = \`notch-state-pill \${isActive ? 'active' : 'inactive'}\`;
    }`;

if (!app.includes(notchTextOld)) {
    console.error('Could not find notchTextOld in app.js');
    process.exit(1);
}
app = app.replace(notchTextOld, notchTextNew);

// Add syncInfillCardUI and initNotchDrawerCardClicks
const notchDrawerHelpers = `
function syncInfillCardUI(isEnabled) {
    const card = document.getElementById('cardAutoInfill');
    const led = document.getElementById('ledInfillCard');
    const text = document.getElementById('infillToggleStateText');
    const spreadRow = document.getElementById('infillSpreadRow');
    const intensityRow = document.getElementById('infillIntensityRow');

    if (card) {
        card.classList.toggle('active', isEnabled);
        card.classList.toggle('is-active', isEnabled);
    }
    if (led) {
        led.classList.toggle('active', isEnabled);
    }
    if (text) {
        text.textContent = isEnabled ? 'Active' : 'Off';
        text.className = \`notch-state-pill \${isEnabled ? 'active' : 'inactive'}\`;
    }
    if (spreadRow) spreadRow.style.display = isEnabled ? 'block' : 'none';
    if (intensityRow) intensityRow.style.display = isEnabled ? 'block' : 'none';
}
window.syncInfillCardUI = syncInfillCardUI;

function initNotchDrawerCardClicks() {
    const cardNotch = document.getElementById('cardTailoredNotch');
    if (cardNotch && !cardNotch.dataset.boundClick) {
        cardNotch.dataset.boundClick = 'true';
        cardNotch.addEventListener('click', (e) => {
            if (e.target.closest('.setting-info-btn') || e.target.closest('button')) {
                return;
            }
            e.preventDefault();
            e.stopPropagation();
            const notchCheck = document.getElementById('notchEnabled');
            if (!notchCheck) return;
            const nextState = !notchCheck.checked;
            notchCheck.checked = nextState;
            if (!nextState) {
                notchCheck.dataset.userExplicitlyUnchecked = 'true';
            } else {
                delete notchCheck.dataset.userExplicitlyUnchecked;
            }
            if (typeof syncNotchSwitchUI === 'function') syncNotchSwitchUI();
            if (typeof updateTherapyMix === 'function') updateTherapyMix();
        });
    }

    const cardInfill = document.getElementById('cardAutoInfill');
    if (cardInfill && !cardInfill.dataset.boundClick) {
        cardInfill.dataset.boundClick = 'true';
        cardInfill.addEventListener('click', (e) => {
            if (e.target.closest('.setting-info-btn') || e.target.closest('button')) {
                return;
            }
            e.preventDefault();
            e.stopPropagation();
            const toggle = document.getElementById('toggleIntelligentInfillSetting');
            if (!toggle) return;
            const nextState = !toggle.checked;
            toggle.checked = nextState;
            try {
                localStorage.setItem('acutone_intelligent_infill', nextState ? 'true' : 'false');
                localStorage.setItem('tinie_intelligent_infill', nextState ? 'true' : 'false');
            } catch (_) {}
            if (window.audio && typeof window.audio.setIntelligentInfill === 'function') {
                window.audio.setIntelligentInfill(nextState);
            }
            syncInfillCardUI(nextState);
        });
    }
}
window.initNotchDrawerCardClicks = initNotchDrawerCardClicks;
`;

const insertMarker = 'window.updateModuleSliderTrack = updateModuleSliderTrack;';
if (!app.includes(insertMarker)) {
    console.error('Could not find insertMarker in app.js');
    process.exit(1);
}
app = app.replace(insertMarker, insertMarker + '\n' + notchDrawerHelpers);

// Call initNotchDrawerCardClicks inside initApp() and initUnifiedHomeTrackCarousel()
const initAppCallOld = 'try { initHomeRedesignControls(); } catch(e) { console.error("initHomeRedesignControls:", e); }';
const initAppCallNew = 'try { initHomeRedesignControls(); } catch(e) { console.error("initHomeRedesignControls:", e); }\n    try { initNotchDrawerCardClicks(); } catch(e) { console.error("initNotchDrawerCardClicks:", e); }';

if (app.includes(initAppCallOld)) {
    app = app.replace(initAppCallOld, initAppCallNew);
}

// In initIntelligentInfillToggle, update syncInfillCardUI call
const infillInitOld = `    var spreadRow = document.getElementById('infillSpreadRow');
    var intensityRow = document.getElementById('infillIntensityRow');
    if (spreadRow) spreadRow.style.display = isEnabled ? 'block' : 'none';
    if (intensityRow) intensityRow.style.display = isEnabled ? 'block' : 'none';
    var switchLabel = toggle.closest('.switch-control') || toggle.closest('label');
    if (switchLabel) switchLabel.classList.toggle('is-on', isEnabled);`;

const infillInitNew = `    var spreadRow = document.getElementById('infillSpreadRow');
    var intensityRow = document.getElementById('infillIntensityRow');
    if (spreadRow) spreadRow.style.display = isEnabled ? 'block' : 'none';
    if (intensityRow) intensityRow.style.display = isEnabled ? 'block' : 'none';
    if (typeof syncInfillCardUI === 'function') syncInfillCardUI(isEnabled);
    if (typeof initNotchDrawerCardClicks === 'function') initNotchDrawerCardClicks();`;

if (app.includes(infillInitOld)) {
    app = app.replace(infillInitOld, infillInitNew);
}

fs.writeFileSync('js/app.js', app, 'utf8');
console.log('3. js/app.js updated successfully.');
