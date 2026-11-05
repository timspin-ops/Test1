const fs = require('fs');
const path = require('path');

const ROOT = 'c:/Users/timsp/OneDrive/Desktop/Test1';

// 1. Update js/app.js to ensure btn.setAttribute('data-atmo', ...) is set in updateHearthButtonUI and selectAtmosphere
let appJs = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8');

// In updateHearthButtonUI
const targetUI = `    if (isPlaying) {
        if (btn) {
            btn.classList.add('playing');
            btn.setAttribute('aria-label', 'Pause Relief');
        }`;

const replacementUI = `    var currentAtmo = (track && track.atmoAttr) || (consumerState && consumerState.activeAtmosphere) || 'forest';
    if (btn) {
        btn.setAttribute('data-atmo', currentAtmo);
    }
    if (isPlaying) {
        if (btn) {
            btn.classList.add('playing');
            btn.setAttribute('aria-label', 'Pause Relief');
        }`;

if (appJs.includes(targetUI)) {
    appJs = appJs.replace(targetUI, replacementUI);
    console.log('Updated updateHearthButtonUI in js/app.js');
}

// In selectAtmosphere
const targetSelect = `    if (document.body && document.body.setAttribute) {
        document.body.setAttribute('data-atmo', info.atmo);
    }`;

const replacementSelect = `    if (document.body && document.body.setAttribute) {
        document.body.setAttribute('data-atmo', info.atmo);
    }
    var hearthBtnEl = document.getElementById('btnHearthRelief');
    if (hearthBtnEl) {
        hearthBtnEl.setAttribute('data-atmo', info.atmo);
    }
    if (window._hearthButtonInstance && typeof window._hearthButtonInstance.syncState === 'function') {
        window._hearthButtonInstance.syncState();
    }`;

if (appJs.includes(targetSelect)) {
    appJs = appJs.replace(targetSelect, replacementSelect);
    console.log('Updated selectAtmosphere in js/app.js');
}

fs.writeFileSync(path.join(ROOT, 'js/app.js'), appJs, 'utf8');

// 2. Also enhance js/hearth-button.js with document-level atmosphere-card click listener
let hearthJs = fs.readFileSync(path.join(ROOT, 'js/hearth-button.js'), 'utf8');

if (!hearthJs.includes('window._hearthButtonInstance = this;')) {
    hearthJs = hearthJs.replace(
        'this.btn.classList.add(\'hearth\');',
        'this.btn.classList.add(\'hearth\');\n            window._hearthButtonInstance = this;'
    );
}

if (!hearthJs.includes('closest(\'.atmosphere-card')) {
    const bindTarget = `            this.btn.addEventListener('pointerdown', handleTrigger, { passive: true });
        }`;

    const bindReplacement = `            this.btn.addEventListener('pointerdown', handleTrigger, { passive: true });

            // Immediate sync when any atmosphere card or tab is tapped
            document.addEventListener('click', (e) => {
                const card = e.target.closest('.atmosphere-card, [data-atmosphere]');
                if (card) {
                    const atmo = card.getAttribute('data-atmosphere');
                    if (atmo) {
                        setTimeout(() => this.syncState(), 10);
                        setTimeout(() => this.syncState(), 100);
                    }
                }
            }, { passive: true });
        }`;

    hearthJs = hearthJs.replace(bindTarget, bindReplacement);
    console.log('Added atmosphere click listener to js/hearth-button.js');
}

fs.writeFileSync(path.join(ROOT, 'js/hearth-button.js'), hearthJs, 'utf8');

// 3. Sync all modified files to www/ and ios/App/App/public/
const targets = ['style.css', 'js/hearth-button.js', 'js/app.js'];

targets.forEach(rel => {
    const src = path.join(ROOT, rel);
    const wDest = path.join(ROOT, 'www', rel);
    const iDest = path.join(ROOT, 'ios/App/App/public', rel);
    
    fs.mkdirSync(path.dirname(wDest), { recursive: true });
    fs.mkdirSync(path.dirname(iDest), { recursive: true });
    
    fs.copyFileSync(src, wDest);
    fs.copyFileSync(src, iDest);
    console.log('Synced:', rel);
});
