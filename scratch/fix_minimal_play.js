const fs = require('fs');

// 1. Update index.html
let html = fs.readFileSync('index.html', 'utf8');

const oldPillHTML = `<div class="hearth-play-pill" id="hearthPlayPill">
                    <span class="hearth-action-icon" id="hearthActionIcon" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style="margin-left: 2px;"><polygon points="6,3 20,12 6,21"/></svg>
                    </span>
                    <span class="hearth-label" id="hearthLabel">Start Therapy</span>
                </div>`;

const newPillHTML = `<div class="hearth-play-pill" id="hearthPlayPill">
                    <span class="hearth-action-icon" id="hearthActionIcon" aria-hidden="true">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,3 20,12 6,21"/></svg>
                    </span>
                    <span class="hearth-label" id="hearthLabel">PLAY</span>
                </div>`;

if (html.includes(oldPillHTML)) {
    html = html.replace(oldPillHTML, newPillHTML);
    fs.writeFileSync('index.html', html, 'utf8');
    console.log('1. index.html updated.');
}

// 2. Update style.css
let css = fs.readFileSync('style.css', 'utf8');

const startMarker = '/* Glassmorphic Play/Pause Pill: Visible when stopped; Auto-fades out during playback to never block the animation */';
const endMarker = 'font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;\n}';

const sIdx = css.indexOf(startMarker);
const eIdx = css.indexOf(endMarker);

if (sIdx === -1 || eIdx === -1) {
    console.error('Could not find CSS markers in style.css');
    process.exit(1);
}

const minimalOverlayCSS = `/* Minimal Borderless Play/Pause Overlay: Neatly docked at bottom of lens, no box, no border, never blocks center animation */
.hearth-play-pill {
    position: absolute !important;
    top: auto !important;
    bottom: 16px !important;
    left: 50% !important;
    transform: translateX(-50%) !important;
    z-index: 10;
    width: auto !important;
    height: auto !important;
    display: inline-flex !important;
    flex-direction: row !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 6px !important;
    padding: 2px 6px !important;
    border-radius: 0 !important;
    background: transparent !important;
    border: none !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    box-shadow: none !important;
    pointer-events: none;
    transition: opacity 0.3s ease, transform 0.3s ease !important;
    opacity: 0.9 !important;
}

.hearth-circle-btn:hover .hearth-play-pill {
    opacity: 1 !important;
    transform: translateX(-50%) scale(1.04) !important;
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
}

.hearth-circle-btn.playing .hearth-play-pill {
    opacity: 0.5 !important;
    transform: translateX(-50%) !important;
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
}

.hearth-circle-btn.playing:hover .hearth-play-pill {
    opacity: 0.95 !important;
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
}

.hearth-play-pill .hearth-action-icon {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    color: #34d399 !important;
    filter: drop-shadow(0 1px 4px rgba(0, 0, 0, 0.85));
    flex-shrink: 0;
    margin: 0 !important;
}

.hearth-play-pill .hearth-label,
.compact-hearth-container .hearth-label {
    display: inline-block !important;
    font-size: 11.5px !important;
    font-weight: 700 !important;
    letter-spacing: 1.6px !important;
    color: rgba(248, 250, 252, 0.92) !important;
    text-transform: uppercase !important;
    white-space: nowrap !important;
    line-height: 1 !important;
    margin: 0 !important;
    text-shadow: 0 1px 6px rgba(0, 0, 0, 0.9), 0 0 12px rgba(0, 0, 0, 0.7) !important;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif !important;
}`;

css = css.substring(0, sIdx) + minimalOverlayCSS + css.substring(eIdx + endMarker.length);
fs.writeFileSync('style.css', css, 'utf8');
console.log('2. style.css updated with minimal borderless overlay.');

// 3. Update js/app.js - Fix line 17822 where pillEl.textContent was wiping out the icon & spans!
let app = fs.readFileSync('js/app.js', 'utf8');

const badPillOverwrite = `    // 7. Play/Pause Pill on Lens
    if (pillEl) {
        pillEl.textContent = isPlaying ? '⏸ PAUSE' : '▶ PLAY';
    }`;

const fixedPillSync = `    // 7. Play/Pause Minimal Overlay on Lens (preserve icon & label spans)
    if (pillEl) {
        var iconSpan = document.getElementById('hearthActionIcon');
        var labelSpan = document.getElementById('hearthLabel');
        var playIconSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,3 20,12 6,21"/></svg>';
        var pauseIconSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="4.5" height="16" rx="1.2"/><rect x="14.5" y="4" width="4.5" height="16" rx="1.2"/></svg>';
        if (iconSpan && labelSpan) {
            iconSpan.innerHTML = isPlaying ? pauseIconSvg : playIconSvg;
            labelSpan.textContent = isPlaying ? 'PAUSE' : 'PLAY';
        } else {
            pillEl.innerHTML = '<span class="hearth-action-icon" id="hearthActionIcon" aria-hidden="true">' + (isPlaying ? pauseIconSvg : playIconSvg) + '</span><span class="hearth-label" id="hearthLabel">' + (isPlaying ? 'PAUSE' : 'PLAY') + '</span>';
        }
    }`;

if (!app.includes(badPillOverwrite)) {
    console.error('Could not find badPillOverwrite in js/app.js');
    process.exit(1);
}
app = app.replace(badPillOverwrite, fixedPillSync);

// Also update updateHearthButtonUI SVGs & labels to match 13px crisp inline icon
const oldAppSvgs = `var playSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style="margin-left: 2px;"><polygon points="6,3 20,12 6,21"/></svg>';
    var pauseSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1.5"/><rect x="14" y="4" width="4" height="16" rx="1.5"/></svg>';`;

const newAppSvgs = `var playSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,3 20,12 6,21"/></svg>';
    var pauseSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="4.5" height="16" rx="1.2"/><rect x="14.5" y="4" width="4.5" height="16" rx="1.2"/></svg>';`;

if (app.includes(oldAppSvgs)) {
    app = app.replace(oldAppSvgs, newAppSvgs);
}

app = app.replace("if (label) label.textContent = 'Start Therapy';", "if (label) label.textContent = 'PLAY';");
app = app.replace("if (label) label.textContent = 'Pause';", "if (label) label.textContent = 'PAUSE';");

fs.writeFileSync('js/app.js', app, 'utf8');
console.log('3. js/app.js updated.');
