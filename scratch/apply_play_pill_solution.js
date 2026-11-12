const fs = require('fs');

// 1. Update index.html
let html = fs.readFileSync('index.html', 'utf8');

const oldPillHTML = `<div class="hearth-play-pill" id="hearthPlayPill">
                    <span class="hearth-action-icon" id="hearthActionIcon" aria-hidden="true">
                        <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" style="margin-left: 3px;"><polygon points="7,4 20,12 7,20"/></svg>
                    </span>
                    <span class="hearth-label" id="hearthLabel">Play</span>
                </div>`;

const newPillHTML = `<div class="hearth-play-pill" id="hearthPlayPill">
                    <span class="hearth-action-icon" id="hearthActionIcon" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style="margin-left: 2px;"><polygon points="6,3 20,12 6,21"/></svg>
                    </span>
                    <span class="hearth-label" id="hearthLabel">Start Therapy</span>
                </div>`;

if (!html.includes(oldPillHTML)) {
    console.error('Could not find oldPillHTML in index.html');
    process.exit(1);
}
html = html.replace(oldPillHTML, newPillHTML);
fs.writeFileSync('index.html', html, 'utf8');
console.log('index.html updated with Start Therapy pill.');

// 2. Update style.css
let css = fs.readFileSync('style.css', 'utf8');

const oldCssStart = '/* Play/Pause centered circular glass button inside the lens */\n.hearth-play-pill {';
const oldCssEnd = '.hearth-play-pill .hearth-label {\n    display: none !important;\n}';

const startIdx = css.indexOf(oldCssStart);
const endIdx = css.indexOf(oldCssEnd);

if (startIdx === -1 || endIdx === -1) {
    console.error('Could not find CSS block in style.css');
    process.exit(1);
}

const newPillCSS = `/* Glassmorphic Play/Pause Pill: Visible when stopped; Auto-fades out during playback to never block the animation */
.hearth-play-pill {
    position: absolute !important;
    top: 50% !important;
    left: 50% !important;
    transform: translate(-50%, -50%) !important;
    z-index: 10;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 9px !important;
    padding: 10px 22px !important;
    border-radius: 999px !important;
    background: rgba(6, 16, 28, 0.72) !important;
    border: 1.5px solid rgba(52, 211, 153, 0.48) !important;
    backdrop-filter: blur(14px) !important;
    -webkit-backdrop-filter: blur(14px) !important;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.55), 0 0 22px rgba(52, 211, 153, 0.28) !important;
    pointer-events: none;
    transition: opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1), transform 0.4s cubic-bezier(0.16, 1, 0.3, 1) !important;
    opacity: 1 !important;
}

/* WHEN PLAYING: COMPLETELY FADE OUT so it NEVER blocks the animation! */
.hearth-circle-btn.playing .hearth-play-pill {
    opacity: 0 !important;
    transform: translate(-50%, -50%) scale(0.9) !important;
    pointer-events: none !important;
}

/* Hovering or touching playing lens smoothly reveals Pause control */
.hearth-circle-btn.playing:hover .hearth-play-pill,
.hearth-circle-btn.playing:focus-visible .hearth-play-pill,
.hearth-circle-btn.playing:active .hearth-play-pill {
    opacity: 0.95 !important;
    transform: translate(-50%, -50%) scale(1) !important;
    background: rgba(6, 16, 28, 0.85) !important;
    border-color: rgba(52, 211, 153, 0.6) !important;
}

.hearth-play-pill .hearth-action-icon {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    color: #34d399 !important;
    filter: drop-shadow(0 0 8px rgba(52, 211, 153, 0.6));
    flex-shrink: 0;
}

.hearth-play-pill .hearth-label,
.compact-hearth-container .hearth-label {
    display: inline-block !important;
    font-size: 13.5px !important;
    font-weight: 700 !important;
    letter-spacing: 0.5px !important;
    color: #ffffff !important;
    text-transform: none !important;
    white-space: nowrap !important;
    line-height: 1 !important;
    margin: 0 !important;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
}`;

css = css.substring(0, startIdx) + newPillCSS + css.substring(endIdx + oldCssEnd.length);
fs.writeFileSync('style.css', css, 'utf8');
console.log('style.css updated with auto-fade play pill.');

// 3. Update js/app.js
let app = fs.readFileSync('js/app.js', 'utf8');

const oldAppSvgs = `var playSvg = '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" style="margin-left: 3px;"><polygon points="7,4 20,12 7,20"/></svg>';
    var pauseSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1.5"/><rect x="14" y="4" width="4" height="16" rx="1.5"/></svg>';`;

const newAppSvgs = `var playSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style="margin-left: 2px;"><polygon points="6,3 20,12 6,21"/></svg>';
    var pauseSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1.5"/><rect x="14" y="4" width="4" height="16" rx="1.5"/></svg>';`;

if (!app.includes(oldAppSvgs)) {
    console.error('Could not find oldAppSvgs in js/app.js');
    process.exit(1);
}
app = app.replace(oldAppSvgs, newAppSvgs);

// Update 'Play' -> 'Start Therapy' in updateHearthButtonUI
const oldLabelPlay = "if (label) label.textContent = 'Play';";
const newLabelPlay = "if (label) label.textContent = 'Start Therapy';";
app = app.replace(oldLabelPlay, newLabelPlay);

fs.writeFileSync('js/app.js', app, 'utf8');
console.log('js/app.js updated with Start Therapy text.');
