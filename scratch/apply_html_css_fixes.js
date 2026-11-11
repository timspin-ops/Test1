const fs = require('fs');

// =========================================================================
// 1. UPDATE index.html
// =========================================================================
let html = fs.readFileSync('index.html', 'utf8');

// A. Move #hearthSublabel out of .home-hero-status-wrap and hide it
const sublabelOriginal = `<span class="hearth-sublabel" id="hearthSublabel" style="display: none;" hidden>Deep Ocean Waves • Ready</span>`;
html = html.replace(sublabelOriginal, '');

// B. Update module cards in .home-therapy-modules-list to combine title & description and remove hidden obsolete pills
const oldModulesHTML = `    <div class="home-therapy-modules-list" id="therapyCard">
        <!-- Module 1: Sound & Notch -->
        <div class="home-module-tile" id="moduleCardNoise">
            <div class="home-module-top-row">
                <div class="home-module-info">
                    <strong class="home-module-title">Sound &amp; Notch</strong>
                    <span class="home-module-desc">Notch filter, tone &amp; effects</span>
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
            <!-- Hidden elements preserved for audio-engine parity -->
            <span class="suite-status-pill" id="badgeNoise" style="display:none;" hidden>OFF</span>
            <span class="suite-indicator-led" id="lightNoise" style="display:none;" hidden></span>
            <div class="suite-module-controls" style="display:none;" hidden>
                <div class="module-output-meter-row">
                    <div class="output-meter-track"><div class="output-meter-fill" id="meterFillNoise"></div></div>
                    <span id="meterValNoise">OFF</span>
                </div>
            </div>
        </div>

        <!-- Module 2: Acoustic CR Therapy -->
        <div class="home-module-tile" id="moduleCardCR">
            <div class="home-module-top-row">
                <div class="home-module-info">
                    <strong class="home-module-title">Acoustic CR Therapy</strong>
                    <span class="home-module-desc">Targeted neural reset tones</span>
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
            <!-- Hidden elements preserved for audio-engine parity -->
            <span class="suite-status-pill" id="badgeCR" style="display:none;" hidden>OFF</span>
            <span class="suite-indicator-led" id="lightCR" style="display:none;" hidden></span>
            <div class="suite-module-controls" style="display:none;" hidden>
                <div class="module-output-meter-row">
                    <div class="output-meter-track"><div class="output-meter-fill" id="meterFillCR"></div></div>
                    <span id="meterValCR">OFF</span>
                </div>
            </div>
        </div>

        <!-- Module 3: Binaural Beats -->
        <div class="home-module-tile" id="moduleCardBinaural">
            <div class="home-module-top-row">
                <div class="home-module-info">
                    <strong class="home-module-title">Binaural Beats</strong>
                    <span class="home-module-desc">Calming wave entrainment</span>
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
            <!-- Hidden elements preserved for audio-engine parity -->
            <span class="suite-status-pill" id="badgeBinaural" style="display:none;" hidden>OFF</span>
            <span class="suite-indicator-led" id="lightBinaural" style="display:none;" hidden></span>
            <div class="suite-module-controls" style="display:none;" hidden>
                <div class="module-output-meter-row">
                    <div class="output-meter-track"><div class="output-meter-fill" id="meterFillBinaural"></div></div>
                    <span id="meterValBinaural">OFF</span>
                </div>
            </div>
        </div>
    </div>`;

const newModulesHTML = `    <div class="home-therapy-modules-list" id="therapyCard">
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
    </div>

    <!-- Hidden compatibility elements strictly outside the visual hierarchy -->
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

if (!html.includes(oldModulesHTML)) {
    console.error('Could not find oldModulesHTML in index.html');
    process.exit(1);
}
html = html.replace(oldModulesHTML, newModulesHTML);
fs.writeFileSync('index.html', html, 'utf8');
console.log('index.html updated successfully.');

// =========================================================================
// 2. UPDATE style.css
// =========================================================================
let css = fs.readFileSync('style.css', 'utf8');

const additionalCSS = `
/* =========================================================================
   COMPACT THERAPY MODULE TILES & HERO STATUS REFINEMENTS
   ========================================================================= */

.home-module-tile {
    background: rgba(13, 22, 40, 0.72) !important;
    border: 1px solid rgba(255, 255, 255, 0.08) !important;
    border-radius: 13px !important;
    padding: 10px 14px 10px 14px !important;
    display: flex !important;
    flex-direction: column !important;
    gap: 8px !important;
    margin-bottom: 0 !important;
    box-sizing: border-box !important;
    transition: border-color 0.25s ease, background 0.25s ease, box-shadow 0.25s ease !important;
}

.home-module-tile.active {
    background: rgba(13, 22, 40, 0.9) !important;
    border-color: rgba(52, 211, 153, 0.35) !important;
    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.4), 0 0 14px rgba(52, 211, 153, 0.08) !important;
}

.home-module-top-row {
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    gap: 8px !important;
}

.home-module-info {
    display: flex !important;
    align-items: baseline !important;
    gap: 6px !important;
    flex-wrap: wrap !important;
    flex: 1 !important;
    min-width: 0 !important;
}

.home-module-title {
    font-size: 13.5px !important;
    font-weight: 700 !important;
    color: #f8fafc !important;
    letter-spacing: -0.2px !important;
    white-space: nowrap !important;
}

.home-module-desc {
    font-size: 11.5px !important;
    color: var(--text-muted, #94a3b8) !important;
    font-weight: 400 !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
}

.home-module-actions {
    display: flex !important;
    align-items: center !important;
    gap: 9px !important;
    flex-shrink: 0 !important;
}

.home-module-settings-btn {
    width: 32px !important;
    height: 32px !important;
    border-radius: 8px !important;
    background: rgba(255, 255, 255, 0.05) !important;
    border: 1px solid rgba(255, 255, 255, 0.09) !important;
    color: #94a3b8 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    cursor: pointer !important;
    transition: background 0.2s ease, color 0.2s ease !important;
}

.home-module-settings-btn:hover {
    background: rgba(255, 255, 255, 0.1) !important;
    color: #f1f5f9 !important;
}

.home-module-slider-row {
    display: flex !important;
    align-items: center !important;
    gap: 10px !important;
}

.home-module-slider-label {
    font-size: 11.5px !important;
    color: var(--text-muted, #94a3b8) !important;
    font-weight: 500 !important;
    min-width: 44px !important;
}

.home-module-vol-pill {
    font-size: 11px !important;
    font-weight: 600 !important;
    color: #cbd5e1 !important;
    min-width: 32px !important;
    text-align: right !important;
}

/* Strictly prevent any obsolete status badges or meter rows from ever rendering */
#hearthSublabel,
.hearth-sublabel,
.home-module-tile .suite-status-pill,
.home-module-tile .suite-indicator-led,
.home-module-tile .suite-module-controls,
.home-module-tile .module-output-meter-row {
    display: none !important;
    height: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    border: none !important;
    visibility: hidden !important;
    pointer-events: none !important;
}
`;

css += '\n' + additionalCSS;
fs.writeFileSync('style.css', css, 'utf8');
console.log('style.css updated successfully.');
