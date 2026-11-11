const fs = require('fs');

// =========================================================================
// 1. UPDATE index.html - Remove toggle buttons, keep title/desc on same row
// =========================================================================
let html = fs.readFileSync('index.html', 'utf8');

const oldModulesSection = `    <div class="home-therapy-modules-list" id="therapyCard">
        <!-- Module 1: Sound & Notch -->
        <div class="home-module-tile" id="moduleCardNoise">
            <div class="home-module-top-row">
                <div class="home-module-info">
                    <strong class="home-module-title">Sound &amp; Notch</strong>
                    <span class="home-module-desc">· Notch filter, tone &amp; effects</span>
                </div>
                <div class="home-module-actions">
                    <button type="button" class="home-module-settings-btn" data-nav="viewNoise" aria-label="Sound &amp; Notch Settings" title="Sound &amp; Notch Settings">
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/>
                            <line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/>
                            <line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/>
                            <line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>
                        </svg>
                    </button>
                    <label class="home-ios-switch" for="masterNoiseToggle" title="Toggle Sound &amp; Notch">
                        <input type="checkbox" id="masterNoiseToggle" class="home-switch-input" aria-label="Toggle Sound &amp; Notch">
                        <span class="home-switch-track" id="btnToggleNoise"></span>
                    </label>
                </div>
            </div>
            <div class="home-module-slider-row">
                <span class="home-module-slider-label">Volume</span>
                <input type="range" id="noiseVolumeSlider" min="0" max="1" step="0.01" value="0.5" aria-label="Noise Volume" class="home-module-range">
                <span id="noiseVolLabel" class="home-module-vol-pill">50%</span>
            </div>
        </div>

        <!-- Module 2: Acoustic CR Therapy -->
        <div class="home-module-tile" id="moduleCardCR">
            <div class="home-module-top-row">
                <div class="home-module-info">
                    <strong class="home-module-title">Acoustic CR Therapy</strong>
                    <span class="home-module-desc">· Targeted neural reset tones</span>
                </div>
                <div class="home-module-actions">
                    <button type="button" class="home-module-settings-btn" data-nav="viewCR" aria-label="Acoustic CR Settings" title="Acoustic CR Settings">
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/>
                            <line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/>
                            <line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/>
                            <line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>
                        </svg>
                    </button>
                    <label class="home-ios-switch" for="masterTherapyToggle" title="Toggle Acoustic CR">
                        <input type="checkbox" id="masterTherapyToggle" class="home-switch-input" aria-label="Toggle Acoustic CR">
                        <span class="home-switch-track" id="btnToggleCR"></span>
                    </label>
                </div>
            </div>
            <div class="home-module-slider-row">
                <span class="home-module-slider-label">Volume</span>
                <input type="range" id="therapyVolumeSlider" min="0" max="1" step="0.01" value="0.5" aria-label="CR Volume" class="home-module-range">
                <span id="therapyVolLabel" class="home-module-vol-pill">50%</span>
            </div>
        </div>

        <!-- Module 3: Binaural Beats -->
        <div class="home-module-tile" id="moduleCardBinaural">
            <div class="home-module-top-row">
                <div class="home-module-info">
                    <strong class="home-module-title">Binaural Beats</strong>
                    <span class="home-module-desc">· Calming wave entrainment</span>
                </div>
                <div class="home-module-actions">
                    <button type="button" class="home-module-settings-btn" data-nav="viewBinaural" aria-label="Binaural Beats Settings" title="Binaural Beats Settings">
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/>
                            <line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/>
                            <line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/>
                            <line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>
                        </svg>
                    </button>
                    <label class="home-ios-switch" for="masterBinauralToggle" title="Toggle Binaural Beats">
                        <input type="checkbox" id="masterBinauralToggle" class="home-switch-input" aria-label="Toggle Binaural Beats">
                        <span class="home-switch-track" id="btnToggleBinaural"></span>
                    </label>
                </div>
            </div>
            <div class="home-module-slider-row">
                <span class="home-module-slider-label">Volume</span>
                <input type="range" id="binauralVolumeSlider" min="0" max="1" step="0.01" value="0.3" aria-label="Binaural Volume" class="home-module-range">
                <span id="binauralVolLabel" class="home-module-vol-pill">30%</span>
            </div>
        </div>
    </div>`;

const newModulesSection = `    <div class="home-therapy-modules-list" id="therapyCard">
        <!-- Module 1: Sound & Notch (Entire card is clickable to toggle ON/OFF) -->
        <div class="home-module-tile" id="moduleCardNoise" role="button" tabindex="0" title="Click card to toggle Sound &amp; Notch">
            <div class="home-module-top-row">
                <div class="home-module-info">
                    <strong class="home-module-title">Sound &amp; Notch</strong>
                    <span class="home-module-desc">· Notch filter, tone &amp; effects</span>
                </div>
                <div class="home-module-actions">
                    <button type="button" class="home-module-settings-btn" data-nav="viewNoise" aria-label="Sound &amp; Notch Settings" title="Sound &amp; Notch Settings">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/>
                            <line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/>
                            <line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/>
                            <line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="home-module-slider-row">
                <span class="home-module-slider-label">Volume</span>
                <input type="range" id="noiseVolumeSlider" min="0" max="1" step="0.01" value="0.5" aria-label="Noise Volume" class="home-module-range">
                <span id="noiseVolLabel" class="home-module-vol-pill">50%</span>
            </div>
        </div>

        <!-- Module 2: Acoustic CR Therapy (Entire card is clickable to toggle ON/OFF) -->
        <div class="home-module-tile" id="moduleCardCR" role="button" tabindex="0" title="Click card to toggle Acoustic CR">
            <div class="home-module-top-row">
                <div class="home-module-info">
                    <strong class="home-module-title">Acoustic CR Therapy</strong>
                    <span class="home-module-desc">· Targeted neural reset tones</span>
                </div>
                <div class="home-module-actions">
                    <button type="button" class="home-module-settings-btn" data-nav="viewCR" aria-label="Acoustic CR Settings" title="Acoustic CR Settings">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/>
                            <line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/>
                            <line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/>
                            <line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="home-module-slider-row">
                <span class="home-module-slider-label">Volume</span>
                <input type="range" id="therapyVolumeSlider" min="0" max="1" step="0.01" value="0.5" aria-label="CR Volume" class="home-module-range">
                <span id="therapyVolLabel" class="home-module-vol-pill">50%</span>
            </div>
        </div>

        <!-- Module 3: Binaural Beats (Entire card is clickable to toggle ON/OFF) -->
        <div class="home-module-tile" id="moduleCardBinaural" role="button" tabindex="0" title="Click card to toggle Binaural Beats">
            <div class="home-module-top-row">
                <div class="home-module-info">
                    <strong class="home-module-title">Binaural Beats</strong>
                    <span class="home-module-desc">· Calming wave entrainment</span>
                </div>
                <div class="home-module-actions">
                    <button type="button" class="home-module-settings-btn" data-nav="viewBinaural" aria-label="Binaural Beats Settings" title="Binaural Beats Settings">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/>
                            <line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/>
                            <line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/>
                            <line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="home-module-slider-row">
                <span class="home-module-slider-label">Volume</span>
                <input type="range" id="binauralVolumeSlider" min="0" max="1" step="0.01" value="0.3" aria-label="Binaural Volume" class="home-module-range">
                <span id="binauralVolLabel" class="home-module-vol-pill">30%</span>
            </div>
        </div>
    </div>`;

if (!html.includes(oldModulesSection)) {
    console.error('Could not find oldModulesSection in index.html');
    process.exit(1);
}
html = html.replace(oldModulesSection, newModulesSection);

// Update hidden compatibility elements to include hidden inputs
const oldHiddenBlock = `    <!-- Hidden compatibility elements strictly outside the visual hierarchy -->
    <div style="display:none !important;" hidden aria-hidden="true">
        <span id="hearthSublabel"></span>
        <span id="badgeNoise"></span>
        <span id="lightNoise"></span>
        <div id="meterFillNoise"></div>
        <span id="meterValNoise"></span>
        <span id="badgeCR"></span>
        <span id="lightCR"></span>
        <div id="meterFillCR"></div>
        <span id="meterValCR"></span>
        <span id="badgeBinaural"></span>
        <span id="lightBinaural"></span>
        <div id="meterFillBinaural"></div>
        <span id="meterValBinaural"></span>
    </div>`;

const newHiddenBlock = `    <!-- Hidden compatibility elements strictly outside the visual hierarchy -->
    <div style="display:none !important;" hidden aria-hidden="true">
        <span id="hearthSublabel"></span>
        <input type="checkbox" id="masterNoiseToggle" class="home-switch-input" aria-label="Toggle Sound & Notch">
        <span id="btnToggleNoise"></span>
        <input type="checkbox" id="masterTherapyToggle" class="home-switch-input" aria-label="Toggle Acoustic CR">
        <span id="btnToggleCR"></span>
        <input type="checkbox" id="masterBinauralToggle" class="home-switch-input" aria-label="Toggle Binaural Beats">
        <span id="btnToggleBinaural"></span>
        <span id="badgeNoise"></span>
        <span id="lightNoise"></span>
        <div id="meterFillNoise"></div>
        <span id="meterValNoise"></span>
        <span id="badgeCR"></span>
        <span id="lightCR"></span>
        <div id="meterFillCR"></div>
        <span id="meterValCR"></span>
        <span id="badgeBinaural"></span>
        <span id="lightBinaural"></span>
        <div id="meterFillBinaural"></div>
        <span id="meterValBinaural"></span>
    </div>`;

if (html.includes(oldHiddenBlock)) {
    html = html.replace(oldHiddenBlock, newHiddenBlock);
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('1. index.html updated successfully.');

// =========================================================================
// 2. UPDATE style.css - Ultra compact cards, clickable tile, same-row info
// =========================================================================
let css = fs.readFileSync('style.css', 'utf8');

const compactTileCSS = `
/* =========================================================================
   ULTRA-COMPACT THERAPY MODULE TILES (CLICK CARD TO TOGGLE ON/OFF)
   ========================================================================= */

.home-therapy-modules-list {
    display: flex !important;
    flex-direction: column !important;
    gap: 7px !important;
    margin-bottom: 18px !important;
}

.home-module-tile {
    background: rgba(10, 16, 28, 0.45) !important;
    border: 1px solid rgba(255, 255, 255, 0.07) !important;
    border-radius: 11px !important;
    padding: 7px 11px 7px 11px !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 5px !important;
    margin-bottom: 0 !important;
    box-sizing: border-box !important;
    cursor: pointer !important;
    user-select: none !important;
    -webkit-user-select: none !important;
    opacity: 0.6 !important;
    transition: border-color 0.22s ease, background 0.22s ease, box-shadow 0.22s ease, opacity 0.22s ease, transform 0.15s ease !important;
}

.home-module-tile:active {
    transform: scale(0.99) !important;
}

.home-module-tile.active,
.home-module-tile.module-active {
    opacity: 1 !important;
    background: rgba(13, 22, 40, 0.92) !important;
    border-color: rgba(52, 211, 153, 0.42) !important;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.38), 0 0 12px rgba(52, 211, 153, 0.12) !important;
}

.home-module-top-row {
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    gap: 8px !important;
    width: 100% !important;
}

.home-module-info {
    display: flex !important;
    align-items: baseline !important;
    gap: 6px !important;
    flex: 1 !important;
    min-width: 0 !important;
    white-space: nowrap !important;
    overflow: hidden !important;
}

.home-module-title {
    font-size: 13px !important;
    font-weight: 700 !important;
    color: #f8fafc !important;
    letter-spacing: -0.2px !important;
    white-space: nowrap !important;
    flex-shrink: 0 !important;
}

.home-module-desc {
    font-size: 11px !important;
    color: var(--text-muted, #94a3b8) !important;
    font-weight: 400 !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
}

.home-module-actions {
    display: flex !important;
    align-items: center !important;
    gap: 4px !important;
    flex-shrink: 0 !important;
}

.home-module-settings-btn {
    width: 26px !important;
    height: 26px !important;
    border-radius: 6px !important;
    background: rgba(255, 255, 255, 0.05) !important;
    border: 1px solid rgba(255, 255, 255, 0.08) !important;
    color: #94a3b8 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    cursor: pointer !important;
    transition: background 0.2s ease, color 0.2s ease, transform 0.15s ease !important;
}

.home-module-settings-btn:hover {
    background: rgba(255, 255, 255, 0.12) !important;
    color: #f1f5f9 !important;
    transform: scale(1.06) !important;
}

.home-module-slider-row {
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
    cursor: default !important;
}

.home-module-slider-label {
    font-size: 10.5px !important;
    color: var(--text-muted, #94a3b8) !important;
    font-weight: 500 !important;
    min-width: 40px !important;
}

.home-module-range {
    height: 4px !important;
    cursor: pointer !important;
}

.home-module-vol-pill {
    font-size: 10px !important;
    font-weight: 600 !important;
    color: #cbd5e1 !important;
    min-width: 28px !important;
    text-align: right !important;
}
`;

css += '\n' + compactTileCSS;
fs.writeFileSync('style.css', css, 'utf8');
console.log('2. style.css updated successfully.');

// =========================================================================
// 3. UPDATE js/app.js - Bind click on entire module card to toggle ON/OFF
// =========================================================================
let app = fs.readFileSync('js/app.js', 'utf8');

const initSuiteButtonsOld = `function initSuiteModuleButtons() {
    const pairs = [
        { btnId: 'btnToggleNoise', toggleId: 'masterNoiseToggle', name: 'Masking Noise' },
        { btnId: 'btnToggleCR', toggleId: 'masterTherapyToggle', name: 'Acoustic CR' },
        { btnId: 'btnToggleBinaural', toggleId: 'masterBinauralToggle', name: 'Binaural Beats' }
    ];

    pairs.forEach(({ btnId, toggleId, name }) => {
        const btn = document.getElementById(btnId);
        if (btn) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleTherapyModuleDirect(toggleId, name);
            });
        }
    });`;

const initSuiteButtonsNew = `function initSuiteModuleButtons() {
    const pairs = [
        { btnId: 'btnToggleNoise', toggleId: 'masterNoiseToggle', cardId: 'moduleCardNoise', name: 'Masking Noise' },
        { btnId: 'btnToggleCR', toggleId: 'masterTherapyToggle', cardId: 'moduleCardCR', name: 'Acoustic CR' },
        { btnId: 'btnToggleBinaural', toggleId: 'masterBinauralToggle', cardId: 'moduleCardBinaural', name: 'Binaural Beats' }
    ];

    pairs.forEach(({ btnId, toggleId, cardId, name }) => {
        const btn = document.getElementById(btnId);
        if (btn) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleTherapyModuleDirect(toggleId, name);
            });
        }

        // Entire module card is clickable to toggle ON/OFF
        const card = document.getElementById(cardId);
        if (card) {
            card.addEventListener('click', (e) => {
                // If user interacted with the volume slider, range input, or settings button, do not toggle
                if (e.target.closest('.home-module-slider-row') || e.target.closest('.home-module-settings-btn') || e.target.closest('input[type=\"range\"]') || e.target.closest('button')) {
                    return;
                }
                e.preventDefault();
                e.stopPropagation();
                toggleTherapyModuleDirect(toggleId, name);
            });
        }
    });

    // Stop slider row clicks from bubbling to card toggle
    ['moduleCardNoise', 'moduleCardCR', 'moduleCardBinaural'].forEach(cardId => {
        const card = document.getElementById(cardId);
        if (card) {
            const sliderRow = card.querySelector('.home-module-slider-row');
            if (sliderRow) {
                sliderRow.addEventListener('click', (e) => {
                    e.stopPropagation();
                });
            }
        }
    });`;

if (!app.includes(initSuiteButtonsOld)) {
    console.error('Could not find initSuiteButtonsOld in app.js');
    process.exit(1);
}
app = app.replace(initSuiteButtonsOld, initSuiteButtonsNew);

fs.writeFileSync('js/app.js', app, 'utf8');
console.log('3. js/app.js updated successfully.');
