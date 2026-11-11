const fs = require('fs');

// =========================================================================
// 1. UPDATE index.html
// =========================================================================
let html = fs.readFileSync('index.html', 'utf8');

// Ensure clean structure: Status LED + Title + Description on 1 row
const oldNoise = `<div class="home-module-info">
                    <span class="home-module-led" id="ledNoise" aria-hidden="true"></span>
                    <strong class="home-module-title">Sound &amp; Notch</strong>
                    <span class="home-module-desc">· Notch filter, tone &amp; effects</span>
                </div>`;

const newNoise = `<div class="home-module-info">
                    <span class="home-module-led" id="ledNoise" aria-hidden="true"></span>
                    <strong class="home-module-title">Sound &amp; Notch</strong>
                    <span class="home-module-desc">— Notch filter, tone &amp; effects</span>
                </div>`;

const oldCR = `<div class="home-module-info">
                    <span class="home-module-led" id="ledCR" aria-hidden="true"></span>
                    <strong class="home-module-title">Acoustic CR Therapy</strong>
                    <span class="home-module-desc">· Targeted neural reset tones</span>
                </div>`;

const newCR = `<div class="home-module-info">
                    <span class="home-module-led" id="ledCR" aria-hidden="true"></span>
                    <strong class="home-module-title">Acoustic CR Therapy</strong>
                    <span class="home-module-desc">— Targeted neural reset tones</span>
                </div>`;

const oldBin = `<div class="home-module-info">
                    <span class="home-module-led" id="ledBinaural" aria-hidden="true"></span>
                    <strong class="home-module-title">Binaural Beats</strong>
                    <span class="home-module-desc">· Calming wave entrainment</span>
                </div>`;

const newBin = `<div class="home-module-info">
                    <span class="home-module-led" id="ledBinaural" aria-hidden="true"></span>
                    <strong class="home-module-title">Binaural Beats</strong>
                    <span class="home-module-desc">— Calming wave entrainment</span>
                </div>`;

html = html.replace(oldNoise, newNoise);
html = html.replace(oldCR, newCR);
html = html.replace(oldBin, newBin);

fs.writeFileSync('index.html', html, 'utf8');
console.log('1. index.html updated.');

// =========================================================================
// 2. UPDATE style.css
// =========================================================================
let css = fs.readFileSync('style.css', 'utf8');

// Replace the older conflicting block around 479900
const oldBlock = `.home-module-info {
    display: flex;
    flex-direction: column;
}

.home-module-title {
    font-size: 15px;
    font-weight: 700;
    color: #f8fafc;
    letter-spacing: -0.2px;
}

.home-module-desc {
    font-size: 12px;
    color: #94a3b8;
    font-weight: 400;
    margin-top: 1px;
}`;

const replacementBlock = `.home-module-info {
    display: flex;
    flex-direction: row;
    align-items: center;
    flex-wrap: nowrap;
    gap: 7px;
    flex: 1;
    min-width: 0;
    overflow: hidden;
}

.home-module-title {
    font-size: 13.5px;
    font-weight: 700;
    color: #ffffff;
    letter-spacing: -0.2px;
    white-space: nowrap;
    flex-shrink: 0;
}

.home-module-desc {
    font-size: 12.5px;
    color: #cbd5e1;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    flex-shrink: 1;
}`;

if (css.includes(oldBlock)) {
    css = css.replace(oldBlock, replacementBlock);
    console.log('2a. Replaced old conflicting block in style.css.');
}

// Append definitive high-priority CSS rules enforcing 1-row layout and enhanced legibility
const singleRowEnforcement = `
/* =========================================================================
   DEFINITIVE 1-ROW MODULE HEADER: STATUS + TITLE + DESCRIPTION + SETTINGS
   ========================================================================= */

.home-module-top-row {
    display: flex !important;
    flex-direction: row !important;
    align-items: center !important;
    justify-content: space-between !important;
    gap: 8px !important;
    width: 100% !important;
    margin-bottom: 0 !important;
}

.home-module-info {
    display: flex !important;
    flex-direction: row !important;
    align-items: center !important;
    flex-wrap: nowrap !important;
    gap: 7px !important;
    flex: 1 !important;
    min-width: 0 !important;
    overflow: hidden !important;
    white-space: nowrap !important;
}

.home-module-led {
    width: 8px !important;
    height: 8px !important;
    border-radius: 50% !important;
    background: rgba(255, 255, 255, 0.25) !important;
    display: inline-block !important;
    flex-shrink: 0 !important;
    margin: 0 !important;
    transition: background 0.2s ease, box-shadow 0.2s ease !important;
}

.home-module-tile.active .home-module-led,
.home-module-tile.module-active .home-module-led {
    background: #34d399 !important;
    box-shadow: 0 0 8px rgba(52, 211, 153, 0.95), 0 0 2px #34d399 !important;
}

.home-module-title {
    font-size: 13.5px !important;
    font-weight: 700 !important;
    color: #ffffff !important;
    letter-spacing: -0.2px !important;
    white-space: nowrap !important;
    flex-shrink: 0 !important;
    margin: 0 !important;
}

.home-module-desc {
    font-size: 12.5px !important;
    font-weight: 500 !important;
    color: #cbd5e1 !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
    flex-shrink: 1 !important;
    margin: 0 !important;
    opacity: 0.9 !important;
}

.home-module-actions {
    display: flex !important;
    align-items: center !important;
    gap: 4px !important;
    flex-shrink: 0 !important;
}

.home-module-settings-btn {
    width: 28px !important;
    height: 28px !important;
    border-radius: 7px !important;
    background: rgba(255, 255, 255, 0.06) !important;
    border: 1px solid rgba(255, 255, 255, 0.1) !important;
    color: #cbd5e1 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    cursor: pointer !important;
    flex-shrink: 0 !important;
}

.home-module-slider-row {
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
    margin-top: 2px !important;
}
`;

css += '\n' + singleRowEnforcement;
fs.writeFileSync('style.css', css, 'utf8');
console.log('2b. style.css updated with definitive 1-row header enforcement.');
