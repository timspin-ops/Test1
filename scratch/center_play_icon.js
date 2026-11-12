const fs = require('fs');

// 1. Update index.html
let html = fs.readFileSync('index.html', 'utf8');
html = html.replace(
    '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,3 20,12 6,21"/></svg>',
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,3 20,12 6,21"/></svg>'
);
fs.writeFileSync('index.html', html, 'utf8');

// 2. Update style.css
let css = fs.readFileSync('style.css', 'utf8');

const oldBlock = `/* Minimal Borderless Play/Pause Overlay: Neatly docked at bottom of lens, no box, no border, never blocks center animation */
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
}`;

const newBlock = `/* Minimal Borderless Play/Pause Overlay: Centered in middle of lens, no box, no border */
.hearth-play-pill {
    position: absolute !important;
    top: 50% !important;
    bottom: auto !important;
    left: 50% !important;
    transform: translate(-50%, -50%) !important;
    z-index: 10;
    width: auto !important;
    height: auto !important;
    display: inline-flex !important;
    flex-direction: column !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 5px !important;
    padding: 0 !important;
    border-radius: 0 !important;
    background: transparent !important;
    border: none !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    box-shadow: none !important;
    pointer-events: none;
    transition: opacity 0.3s ease, transform 0.3s ease !important;
    opacity: 0.92 !important;
}

.hearth-circle-btn:hover .hearth-play-pill {
    opacity: 1 !important;
    transform: translate(-50%, -50%) scale(1.06) !important;
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
}

.hearth-circle-btn.playing .hearth-play-pill {
    opacity: 0.45 !important;
    transform: translate(-50%, -50%) !important;
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
}`;

if (!css.includes(oldBlock)) {
    console.error('Could not find oldBlock in style.css');
    process.exit(1);
}
css = css.replace(oldBlock, newBlock);
fs.writeFileSync('style.css', css, 'utf8');

// 3. Update js/app.js SVGs to 22px
let app = fs.readFileSync('js/app.js', 'utf8');
app = app.replace(/width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,3 20,12 6,21"/g, 'width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,3 20,12 6,21"');
app = app.replace(/width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4"/g, 'width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4"');
fs.writeFileSync('js/app.js', app, 'utf8');

// 4. Sync to www/
['index.html', 'style.css', 'js/app.js'].forEach(file => {
    fs.copyFileSync(file, 'www/' + file);
});
console.log('Centered icon in middle of button and synced to www/.');
