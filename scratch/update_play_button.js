const fs = require('fs');

// 1. Update index.html
let html = fs.readFileSync('index.html', 'utf8');

const oldInitialIcon = `<span class="hearth-action-icon" id="hearthActionIcon" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="7,4 20,12 7,20"/></svg>
                    </span>`;

const newInitialIcon = `<span class="hearth-action-icon" id="hearthActionIcon" aria-hidden="true">
                        <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" style="margin-left: 3px;"><polygon points="7,4 20,12 7,20"/></svg>
                    </span>`;

if (html.includes(oldInitialIcon)) {
    html = html.replace(oldInitialIcon, newInitialIcon);
    fs.writeFileSync('index.html', html, 'utf8');
    console.log('index.html updated with centered play icon.');
}

// 2. Update style.css
let css = fs.readFileSync('style.css', 'utf8');

const oldPillCSS = `/* Play/Pause overlay pill inside the lens */
.hearth-play-pill {
    position: absolute;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 10;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 16px;
    border-radius: 999px;
    background: rgba(7, 15, 26, 0.82);
    border: 1px solid rgba(255, 255, 255, 0.18);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
    pointer-events: none;
    transition: all 0.25s ease;
}

.hearth-circle-btn.playing .hearth-play-pill {
    background: rgba(7, 15, 26, 0.88);
    border-color: rgba(52, 211, 153, 0.35);
}

.hearth-play-pill .hearth-action-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #34d399;
}

.hearth-play-pill .hearth-label {
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    color: #f8fafc;
}`;

const newPillCSS = `/* Play/Pause centered circular glass button inside the lens */
.hearth-play-pill {
    position: absolute !important;
    top: 50% !important;
    left: 50% !important;
    bottom: auto !important;
    transform: translate(-50%, -50%) !important;
    z-index: 10;
    width: 58px !important;
    height: 58px !important;
    padding: 0 !important;
    border-radius: 50% !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    background: rgba(6, 16, 28, 0.42) !important;
    border: 1.5px solid rgba(255, 255, 255, 0.26) !important;
    backdrop-filter: blur(10px) !important;
    -webkit-backdrop-filter: blur(10px) !important;
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.5), 0 0 20px rgba(52, 211, 153, 0.25) !important;
    pointer-events: none;
    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1) !important;
}

.hearth-circle-btn:hover .hearth-play-pill {
    transform: translate(-50%, -50%) scale(1.08) !important;
    background: rgba(6, 16, 28, 0.55) !important;
    border-color: rgba(52, 211, 153, 0.6) !important;
    box-shadow: 0 6px 28px rgba(0, 0, 0, 0.6), 0 0 26px rgba(52, 211, 153, 0.45) !important;
}

.hearth-circle-btn.playing .hearth-play-pill {
    background: rgba(6, 16, 28, 0.25) !important;
    border-color: rgba(52, 211, 153, 0.32) !important;
    box-shadow: 0 2px 14px rgba(0, 0, 0, 0.35) !important;
    opacity: 0.65;
}

.hearth-circle-btn.playing:hover .hearth-play-pill {
    opacity: 1 !important;
    background: rgba(6, 16, 28, 0.5) !important;
}

.hearth-play-pill .hearth-action-icon {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    color: #ffffff !important;
    filter: drop-shadow(0 2px 8px rgba(0, 0, 0, 0.6));
    transition: transform 0.2s ease, color 0.2s ease;
}

.hearth-circle-btn.playing .hearth-play-pill .hearth-action-icon {
    color: #34d399 !important;
}

.hearth-play-pill .hearth-label {
    display: none !important;
}`;

if (!css.includes(oldPillCSS)) {
    console.error('Could not find oldPillCSS in style.css');
    process.exit(1);
}

css = css.replace(oldPillCSS, newPillCSS);
fs.writeFileSync('style.css', css, 'utf8');
console.log('style.css updated with centered circular play/pause button.');

// 3. Update js/app.js
let app = fs.readFileSync('js/app.js', 'utf8');

const oldPlaySvg = `var playSvg = '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><polygon points="7,4 20,12 7,20"/></svg>';
    var pauseSvg = '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4.5" height="16" rx="2"/><rect x="13.5" y="4" width="4.5" height="16" rx="2"/></svg>';`;

const newPlaySvg = `var playSvg = '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" style="margin-left: 3px;"><polygon points="7,4 20,12 7,20"/></svg>';
    var pauseSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1.5"/><rect x="14" y="4" width="4" height="16" rx="1.5"/></svg>';`;

if (!app.includes(oldPlaySvg)) {
    console.error('Could not find oldPlaySvg in js/app.js');
    process.exit(1);
}

app = app.replace(oldPlaySvg, newPlaySvg);
fs.writeFileSync('js/app.js', app, 'utf8');
console.log('js/app.js updated with centered playSvg/pauseSvg.');
