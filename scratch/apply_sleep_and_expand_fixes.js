const fs = require('fs');

// =========================================================================
// 1. UPDATE index.html - Move btnExpandVisualizer outside hearth-btn-wrap
// =========================================================================
let html = fs.readFileSync('index.html', 'utf8');

const oldHeroHTML = `    <div class="hearth-container compact-hearth-container">
        <div class="hearth-btn-wrap" id="hearthBtnWrap">
            <!-- Fullscreen visualizer expand button on top right of the lens -->
            <button type="button" class="lens-expand-btn" id="btnExpandVisualizer" aria-label="Expand Visualizer" title="Full-screen Visualizer">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="15 3 21 3 21 9"/>
                    <polyline points="9 21 3 21 3 15"/>
                    <line x1="21" y1="3" x2="14" y2="10"/>
                    <line x1="3" y1="21" x2="10" y2="14"/>
                </svg>
            </button>
            <div class="hearth-ring-pulse"></div>
            <button type="button" class="hearth-circle-btn" id="btnHearthRelief" aria-label="Play Relief" data-atmo="surf">`;

const newHeroHTML = `    <div class="hearth-container compact-hearth-container">
        <!-- Fullscreen visualizer expand button moved outside and away from the central play button -->
        <button type="button" class="lens-expand-btn" id="btnExpandVisualizer" aria-label="Expand Visualizer" title="Full-screen Visualizer">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="15 3 21 3 21 9"/>
                <polyline points="9 21 3 21 3 15"/>
                <line x1="21" y1="3" x2="14" y2="10"/>
                <line x1="3" y1="21" x2="10" y2="14"/>
            </svg>
        </button>

        <div class="hearth-btn-wrap" id="hearthBtnWrap">
            <div class="hearth-ring-pulse"></div>
            <button type="button" class="hearth-circle-btn" id="btnHearthRelief" aria-label="Play Relief" data-atmo="surf">`;

if (!html.includes(oldHeroHTML)) {
    console.error('Could not find oldHeroHTML in index.html');
    process.exit(1);
}
html = html.replace(oldHeroHTML, newHeroHTML);
fs.writeFileSync('index.html', html, 'utf8');
console.log('1. index.html updated successfully.');

// =========================================================================
// 2. UPDATE style.css - Position .lens-expand-btn cleanly in hero upper right
// =========================================================================
let css = fs.readFileSync('style.css', 'utf8');

const expandCSS = `
/* Positioning .lens-expand-btn safely away from the central lens and play button */
.compact-hearth-container .lens-expand-btn,
.lens-expand-btn {
    position: absolute !important;
    top: 4px !important;
    right: 18px !important;
    z-index: 30 !important;
    width: 34px !important;
    height: 34px !important;
    border-radius: 50% !important;
    background: rgba(13, 22, 40, 0.85) !important;
    border: 1px solid rgba(255, 255, 255, 0.16) !important;
    color: #cbd5e1 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    cursor: pointer !important;
    backdrop-filter: blur(8px) !important;
    -webkit-backdrop-filter: blur(8px) !important;
    transition: all 0.2s ease !important;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4) !important;
}

.compact-hearth-container .lens-expand-btn:hover,
.lens-expand-btn:hover {
    background: rgba(52, 211, 153, 0.22) !important;
    border-color: rgba(52, 211, 153, 0.55) !important;
    color: #34d399 !important;
    transform: scale(1.08) !important;
}
`;

css += '\n' + expandCSS;
fs.writeFileSync('style.css', css, 'utf8');
console.log('2. style.css updated successfully.');

// =========================================================================
// 3. UPDATE js/app.js - Sleep timer defaults to Off and cycles through Off
// =========================================================================
let app = fs.readFileSync('js/app.js', 'utf8');

// Change sleepTimerMinutes: 45 to sleepTimerMinutes: 0 in consumerState definitions
app = app.replace('sleepTimerMinutes: 45,', 'sleepTimerMinutes: 0,');
app = app.replace('sleepTimerMinutes: 45,', 'sleepTimerMinutes: 0,');

// Change fallbacks to 0 instead of 45
app = app.replace('consumerState.sleepTimerMinutes !== undefined) ? consumerState.sleepTimerMinutes : 45;', 'consumerState.sleepTimerMinutes !== undefined) ? consumerState.sleepTimerMinutes : 0;');
app = app.replace('state.sleepTimerMinutes !== undefined) ? state.sleepTimerMinutes : 45;', 'state.sleepTimerMinutes !== undefined) ? state.sleepTimerMinutes : 0;');
app = app.replace('state.sleepTimerMinutes !== undefined) ? state.sleepTimerMinutes : 45;', 'state.sleepTimerMinutes !== undefined) ? state.sleepTimerMinutes : 0;');
app = app.replace('state.sleepTimerMinutes !== undefined) ? state.sleepTimerMinutes : 45;', 'state.sleepTimerMinutes !== undefined) ? state.sleepTimerMinutes : 0;');

// Update initHomeSleepTimer initial state check to default to 'off'
const initSleepCheckOld = `    // Initial state check
    var currentSelect = document.getElementById('sleepTimerSelect');
    if (currentSelect && currentSelect.value && currentSelect.value !== 'off') {
        updateButtonUI(currentSelect.value);
    } else {
        // If binauralSessionDuration is set and active, align with it
        var currentBin = document.getElementById('binauralSessionDuration');
        if (currentSelect && currentSelect.value !== 'off' && currentBin && currentBin.value) {
            updateButtonUI(currentBin.value);
        }
    }`;

const initSleepCheckNew = `    // Initial state check - strictly default to OFF
    var currentSelect = document.getElementById('sleepTimerSelect');
    if (currentSelect && currentSelect.value && currentSelect.value !== 'off') {
        updateButtonUI(currentSelect.value);
    } else {
        updateButtonUI('off');
    }`;

if (app.includes(initSleepCheckOld)) {
    app = app.replace(initSleepCheckOld, initSleepCheckNew);
    console.log('3a. initHomeSleepTimer default state check updated to off.');
}

// In updateHomeHeroStatus, ensure label shows 'Off' when timerMins === 0
const heroSleepPillOld = `    // 8. Sleep Shortcut Pill
    if (sleepLabel) {
        sleepLabel.textContent = (timerMins > 0 ? (timerMins + ' min') : '45 min');
    }
    if (sleepPill) {
        sleepPill.classList.toggle('timer-active', timerMins > 0);
    }`;

const heroSleepPillNew = `    // 8. Sleep Shortcut Pill - default is Off
    if (sleepLabel) {
        sleepLabel.textContent = (timerMins > 0 ? (timerMins + ' min') : 'Off');
    }
    if (sleepPill) {
        sleepPill.classList.toggle('timer-active', timerMins > 0);
    }`;

if (app.includes(heroSleepPillOld)) {
    app = app.replace(heroSleepPillOld, heroSleepPillNew);
    console.log('3b. updateHomeHeroStatus sleep label updated to Off.');
}

// In initHomeRedesignControls, ensure cycling smoothly goes through Off with feedback toast
const redesignSleepPillOld = `    // 2. Sleep Timer Shortcut Pill
    var sleepPill = document.getElementById('homeSleepTimerPill');
    if (sleepPill) {
        sleepPill.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            var currentMins = (typeof consumerState !== 'undefined' && consumerState && consumerState.sleepTimerMinutes) ? consumerState.sleepTimerMinutes : 0;
            if (!currentMins) {
                var select = document.getElementById('sleepTimerSelect');
                if (select && select.value && select.value !== 'off') {
                    currentMins = parseInt(select.value, 10) || 0;
                }
            }
            var cycle = [0, 15, 30, 45, 60];
            var curIdx = cycle.indexOf(parseInt(currentMins, 10));
            if (curIdx === -1) curIdx = 0;
            var nextMins = cycle[(curIdx + 1) % cycle.length];
            if (typeof window.setHomeSleepOption === 'function') {
                window.setHomeSleepOption(nextMins === 0 ? 'off' : nextMins, false);
            } else {
                var sel = document.getElementById('sleepTimerSelect');
                if (sel) {
                    sel.value = nextMins === 0 ? 'off' : String(nextMins);
                    sel.dispatchEvent(new Event('change'));
                }
            }
            if (typeof updateHomeHeroStatus === 'function') {
                updateHomeHeroStatus();
            }
        });
    }`;

const redesignSleepPillNew = `    // 2. Sleep Timer Shortcut Pill (Cycle: Off (0) -> 15m -> 30m -> 45m -> 60m -> Off (0))
    var sleepPill = document.getElementById('homeSleepTimerPill');
    if (sleepPill) {
        sleepPill.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            var currentMins = (typeof consumerState !== 'undefined' && consumerState && consumerState.sleepTimerMinutes) ? consumerState.sleepTimerMinutes : 0;
            if (!currentMins) {
                var select = document.getElementById('sleepTimerSelect');
                if (select && select.value && select.value !== 'off') {
                    currentMins = parseInt(select.value, 10) || 0;
                }
            }
            var cycle = [0, 15, 30, 45, 60];
            var curIdx = cycle.indexOf(parseInt(currentMins, 10));
            if (curIdx === -1) curIdx = 0;
            var nextMins = cycle[(curIdx + 1) % cycle.length];
            var optionVal = (nextMins === 0) ? 'off' : nextMins;

            if (typeof window.setHomeSleepOption === 'function') {
                window.setHomeSleepOption(optionVal, false);
            } else {
                var sel = document.getElementById('sleepTimerSelect');
                if (sel) {
                    sel.value = String(optionVal);
                    sel.dispatchEvent(new Event('change'));
                }
            }

            if (typeof showQuickFavToast === 'function') {
                if (nextMins === 0) {
                    showQuickFavToast('🌙 Sleep Timer Off', 'Continuous playback active');
                } else {
                    var label = (nextMins === 60) ? '1 Hour' : (nextMins + ' Minutes');
                    showQuickFavToast('🌙 Sleep Timer: ' + label, 'Audio will gently fade out when timer ends');
                }
            }

            if (typeof updateHomeHeroStatus === 'function') {
                updateHomeHeroStatus();
            }
        });
    }`;

if (app.includes(redesignSleepPillOld)) {
    app = app.replace(redesignSleepPillOld, redesignSleepPillNew);
    console.log('3c. initHomeRedesignControls sleep cycling updated.');
}

fs.writeFileSync('js/app.js', app, 'utf8');
console.log('js/app.js updated successfully.');
