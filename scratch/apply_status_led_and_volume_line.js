const fs = require('fs');

// =========================================================================
// 1. UPDATE index.html - Add status LEDs to module titles
// =========================================================================
let html = fs.readFileSync('index.html', 'utf8');

const oldNoiseInfo = `<div class="home-module-info">
                    <strong class="home-module-title">Sound &amp; Notch</strong>
                    <span class="home-module-desc">· Notch filter, tone &amp; effects</span>
                </div>`;

const newNoiseInfo = `<div class="home-module-info">
                    <span class="home-module-led" id="ledNoise" aria-hidden="true"></span>
                    <strong class="home-module-title">Sound &amp; Notch</strong>
                    <span class="home-module-desc">· Notch filter, tone &amp; effects</span>
                </div>`;

const oldCRInfo = `<div class="home-module-info">
                    <strong class="home-module-title">Acoustic CR Therapy</strong>
                    <span class="home-module-desc">· Targeted neural reset tones</span>
                </div>`;

const newCRInfo = `<div class="home-module-info">
                    <span class="home-module-led" id="ledCR" aria-hidden="true"></span>
                    <strong class="home-module-title">Acoustic CR Therapy</strong>
                    <span class="home-module-desc">· Targeted neural reset tones</span>
                </div>`;

const oldBinInfo = `<div class="home-module-info">
                    <strong class="home-module-title">Binaural Beats</strong>
                    <span class="home-module-desc">· Calming wave entrainment</span>
                </div>`;

const newBinInfo = `<div class="home-module-info">
                    <span class="home-module-led" id="ledBinaural" aria-hidden="true"></span>
                    <strong class="home-module-title">Binaural Beats</strong>
                    <span class="home-module-desc">· Calming wave entrainment</span>
                </div>`;

if (!html.includes(oldNoiseInfo) || !html.includes(oldCRInfo) || !html.includes(oldBinInfo)) {
    console.error('Could not find module info blocks in index.html');
    process.exit(1);
}

html = html.replace(oldNoiseInfo, newNoiseInfo);
html = html.replace(oldCRInfo, newCRInfo);
html = html.replace(oldBinInfo, newBinInfo);

fs.writeFileSync('index.html', html, 'utf8');
console.log('1. index.html updated with status LEDs.');

// =========================================================================
// 2. UPDATE style.css - Add styles for status LED and glowing volume output line
// =========================================================================
let css = fs.readFileSync('style.css', 'utf8');

const statusStyles = `
/* =========================================================================
   STATUS LED & REAL-TIME OUTPUT LEVEL VOLUME LINE
   ========================================================================= */

.home-module-led {
    width: 7px !important;
    height: 7px !important;
    border-radius: 50% !important;
    background: rgba(255, 255, 255, 0.22) !important;
    display: inline-block !important;
    flex-shrink: 0 !important;
    margin-right: 3px !important;
    box-shadow: none !important;
    transition: background 0.22s ease, box-shadow 0.22s ease, transform 0.18s ease !important;
}

.home-module-tile.active .home-module-led,
.home-module-tile.module-active .home-module-led {
    background: #34d399 !important;
    box-shadow: 0 0 8px rgba(52, 211, 153, 0.95), 0 0 2px #34d399 !important;
    transform: scale(1.15) !important;
}

/* Active card outline with mint output indicator glow */
.home-module-tile.active,
.home-module-tile.module-active {
    opacity: 1 !important;
    background: rgba(13, 22, 40, 0.95) !important;
    border: 1.5px solid rgba(52, 211, 153, 0.55) !important;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.45), 0 0 14px rgba(52, 211, 153, 0.14) !important;
}

.home-module-tile:not(.active) {
    opacity: 0.58 !important;
    background: rgba(10, 16, 28, 0.45) !important;
    border: 1px solid rgba(255, 255, 255, 0.07) !important;
    box-shadow: none !important;
}

/* Volume line: vivid glowing active output level */
.home-module-range {
    flex: 1 !important;
    -webkit-appearance: none !important;
    appearance: none !important;
    height: 4px !important;
    border-radius: 999px !important;
    outline: none !important;
    cursor: pointer !important;
    transition: background 0.12s ease !important;
}

.home-module-tile.active .home-module-range::-webkit-slider-thumb {
    -webkit-appearance: none !important;
    appearance: none !important;
    width: 14px !important;
    height: 14px !important;
    border-radius: 50% !important;
    background: #34d399 !important;
    box-shadow: 0 0 8px rgba(52, 211, 153, 0.85), 0 1px 3px rgba(0, 0, 0, 0.5) !important;
    cursor: pointer !important;
    transition: transform 0.15s ease, background 0.2s ease, box-shadow 0.2s ease !important;
}

.home-module-tile:not(.active) .home-module-range::-webkit-slider-thumb {
    -webkit-appearance: none !important;
    appearance: none !important;
    width: 14px !important;
    height: 14px !important;
    border-radius: 50% !important;
    background: #475569 !important;
    box-shadow: none !important;
    cursor: pointer !important;
}

.home-module-tile.active .home-module-range::-moz-range-thumb {
    width: 14px !important;
    height: 14px !important;
    border-radius: 50% !important;
    background: #34d399 !important;
    box-shadow: 0 0 8px rgba(52, 211, 153, 0.85) !important;
    border: none !important;
}

.home-module-tile:not(.active) .home-module-range::-moz-range-thumb {
    width: 14px !important;
    height: 14px !important;
    border-radius: 50% !important;
    background: #475569 !important;
    border: none !important;
}
`;

css += '\n' + statusStyles;
fs.writeFileSync('style.css', css, 'utf8');
console.log('2. style.css updated with LED and volume output line styles.');

// =========================================================================
// 3. UPDATE js/app.js - Dynamic volume output line fill & state sync
// =========================================================================
let app = fs.readFileSync('js/app.js', 'utf8');

// Insert updateModuleSliderTrack helper
const helperFunction = `
function updateModuleSliderTrack(slider, isOn) {
    if (!slider) return;
    var pct = Math.round(parseFloat(slider.value) * 100);
    if (isNaN(pct)) pct = 50;
    if (isOn) {
        slider.style.background = 'linear-gradient(to right, #34d399 0%, #34d399 ' + pct + '%, rgba(255, 255, 255, 0.12) ' + pct + '%, rgba(255, 255, 255, 0.12) 100%)';
    } else {
        slider.style.background = 'rgba(255, 255, 255, 0.08)';
    }
}
window.updateModuleSliderTrack = updateModuleSliderTrack;
`;

const insertAfterHook = 'window.initHomeRedesignControls = initHomeRedesignControls;';
if (!app.includes(insertAfterHook)) {
    console.error('Could not find insertAfterHook in app.js');
    process.exit(1);
}
app = app.replace(insertAfterHook, insertAfterHook + '\n' + helperFunction);

// Update updateSuiteButtonsUI to update slider track backgrounds
const suiteLoopOld = `        if (hint) {
            hint.textContent = isOn ? 'OFF' : 'ON';
        }
    });`;

const suiteLoopNew = `        if (hint) {
            hint.textContent = isOn ? 'OFF' : 'ON';
        }

        // Synchronize dynamic volume output line
        var sliderId = cfg.toggleId === 'masterNoiseToggle' ? 'noiseVolumeSlider' : (cfg.toggleId === 'masterTherapyToggle' ? 'therapyVolumeSlider' : 'binauralVolumeSlider');
        var slider = document.getElementById(sliderId);
        if (slider && typeof updateModuleSliderTrack === 'function') {
            updateModuleSliderTrack(slider, isOn);
        }
    });`;

if (!app.includes(suiteLoopOld)) {
    console.error('Could not find suiteLoopOld in app.js');
    process.exit(1);
}
app = app.replace(suiteLoopOld, suiteLoopNew);

// In initHomeRedesignControls, wire slider input events to update the output line
const redesignInitOld = `    // Initial update
    if (typeof updateHomeHeroStatus === 'function') {
        updateHomeHeroStatus();
    }
}`;

const redesignInitNew = `    // Dynamic volume output lines for module sliders
    ['noiseVolumeSlider', 'therapyVolumeSlider', 'binauralVolumeSlider'].forEach(function(sliderId) {
        var slider = document.getElementById(sliderId);
        if (slider) {
            slider.addEventListener('input', function() {
                var card = slider.closest('.home-module-tile');
                var isOn = card ? card.classList.contains('active') : true;
                if (typeof updateModuleSliderTrack === 'function') {
                    updateModuleSliderTrack(slider, isOn);
                }
            });
        }
    });

    // Synchronize initial slider track backgrounds
    if (typeof updateSuiteButtonsUI === 'function') {
        updateSuiteButtonsUI();
    }

    // Initial update
    if (typeof updateHomeHeroStatus === 'function') {
        updateHomeHeroStatus();
    }
}`;

if (!app.includes(redesignInitOld)) {
    console.error('Could not find redesignInitOld in app.js');
    process.exit(1);
}
app = app.replace(redesignInitOld, redesignInitNew);

fs.writeFileSync('js/app.js', app, 'utf8');
console.log('3. js/app.js updated successfully.');
