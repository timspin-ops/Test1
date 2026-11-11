const fs = require('fs');

const filePath = 'js/app.js';
let content = fs.readFileSync(filePath, 'utf8');

// 1. In updateHearthButtonUI, add call to updateHomeHeroStatus(isPlaying)
const hearthTarget = `        if (label) label.textContent = 'Play';
        if (sublabel) sublabel.textContent = (track.name ? (track.name + ' • Ready') : (track.sub || 'Deep Ocean Waves • Ready'));
    }`;

const hearthReplacement = `        if (label) label.textContent = 'Play';
        if (sublabel) sublabel.textContent = (track.name ? (track.name + ' • Ready') : (track.sub || 'Deep Ocean Waves • Ready'));
    }
    if (typeof updateHomeHeroStatus === 'function') {
        updateHomeHeroStatus(isPlaying);
    }`;

if (!content.includes(hearthTarget)) {
    console.error('Could not find hearthTarget in app.js');
    process.exit(1);
}
content = content.replace(hearthTarget, hearthReplacement);
console.log('1. updateHearthButtonUI patched successfully.');

// 2. In initHomeSleepTimer, updateButtonUI calls updateHomeHeroStatus and expose setHomeSleepOption
const sleepTarget = `    // Expose helper on window for external sync
    window.syncHomeSleepTimerUI = function(val) {
        updateButtonUI(val);
    };`;

const sleepReplacement = `    // Expose helpers on window for external sync
    window.syncHomeSleepTimerUI = function(val) {
        updateButtonUI(val);
    };
    window.setHomeSleepOption = setSleepOption;`;

if (!content.includes(sleepTarget)) {
    console.error('Could not find sleepTarget in app.js');
    process.exit(1);
}
content = content.replace(sleepTarget, sleepReplacement);

const sleepBtnUITarget = `            } else {
                btnText.textContent = '🌙 ' + val + 'm';
                btn.classList.add('sleep-active');
            }
        }
    }`;

const sleepBtnUIReplacement = `            } else {
                btnText.textContent = '🌙 ' + val + 'm';
                btn.classList.add('sleep-active');
            }
        }
        if (typeof updateHomeHeroStatus === 'function') {
            updateHomeHeroStatus();
        }
    }`;

if (!content.includes(sleepBtnUITarget)) {
    console.error('Could not find sleepBtnUITarget in app.js');
    process.exit(1);
}
content = content.replace(sleepBtnUITarget, sleepBtnUIReplacement);
console.log('2. initHomeSleepTimer patched successfully.');

// 3. In syncNotchSwitchUI, call updateHomeHeroStatus
const notchTarget = `window.syncNotchSwitchUI = syncNotchSwitchUI;`;
const notchReplacement = `    if (typeof updateHomeHeroStatus === 'function') {
        updateHomeHeroStatus();
    }
}
window.syncNotchSwitchUI = syncNotchSwitchUI;`;

// Only replace the end of function syncNotchSwitchUI
const notchFuncIdx = content.indexOf('function syncNotchSwitchUI()');
if (notchFuncIdx === -1) {
    console.error('Could not find function syncNotchSwitchUI in app.js');
    process.exit(1);
}
const nextSyncNotch = content.indexOf('window.syncNotchSwitchUI = syncNotchSwitchUI;', notchFuncIdx);
if (nextSyncNotch === -1) {
    console.error('Could not find window.syncNotchSwitchUI assignment');
    process.exit(1);
}
// Find the closing brace just before window.syncNotchSwitchUI
const closeBraceIdx = content.lastIndexOf('}', nextSyncNotch);
content = content.substring(0, closeBraceIdx) + `    if (typeof updateHomeHeroStatus === 'function') {\n        updateHomeHeroStatus();\n    }\n}` + content.substring(closeBraceIdx + 1);
console.log('3. syncNotchSwitchUI patched successfully.');

// 4. In updateVisualizerVisibility, sync btnExpandVisualizer
const visTarget = `        var btnHeaderToggle = document.getElementById('btnHeaderToggleVisualizer');
    if (btnHeaderToggle) {
        btnHeaderToggle.classList.toggle('active', shouldShow);
        btnHeaderToggle.setAttribute('aria-pressed', shouldShow ? 'true' : 'false');
        btnHeaderToggle.title = shouldShow ? 'Hide Visualizer' : 'Show Visualizer';
    }`;

const visReplacement = `        var btnHeaderToggle = document.getElementById('btnHeaderToggleVisualizer');
    if (btnHeaderToggle) {
        btnHeaderToggle.classList.toggle('active', shouldShow);
        btnHeaderToggle.setAttribute('aria-pressed', shouldShow ? 'true' : 'false');
        btnHeaderToggle.title = shouldShow ? 'Hide Visualizer' : 'Show Visualizer';
    }
    var btnExpandLens = document.getElementById('btnExpandVisualizer');
    if (btnExpandLens) {
        btnExpandLens.classList.toggle('active', shouldShow);
        btnExpandLens.setAttribute('aria-pressed', shouldShow ? 'true' : 'false');
        btnExpandLens.style.color = shouldShow ? 'var(--primary-cyan, #34d399)' : 'rgba(255, 255, 255, 0.7)';
        btnExpandLens.style.borderColor = shouldShow ? 'rgba(52, 211, 153, 0.5)' : 'rgba(255, 255, 255, 0.15)';
    }`;

if (!content.includes(visTarget)) {
    console.error('Could not find visTarget in app.js');
    process.exit(1);
}
content = content.replace(visTarget, visReplacement);
console.log('4. updateVisualizerVisibility patched successfully.');

// 5. Add updateHomeHeroStatus and initHomeRedesignControls
const newFunctions = `
// =========================================================================
// HOME SCREEN REDESIGN CONTROLLER (LENS, STATUS LINE, CONTROLS & MODULES)
// =========================================================================

function updateHomeHeroStatus(isPlayingExplicit) {
    var titleEl = document.getElementById('homeActiveTrackTitle');
    var subtitleEl = document.getElementById('homeActiveTrackSubtitle');
    var dotEl = document.getElementById('homeStatusDot');
    var pillEl = document.getElementById('hearthPlayPill');
    var sleepLabel = document.getElementById('homeSleepTimerLabel');
    var sleepPill = document.getElementById('homeSleepTimerPill');
    var favCountEl = document.getElementById('homeFavsCount');

    // 1. Resolve playback state
    var isPlaying = (typeof isPlayingExplicit === 'boolean') ? isPlayingExplicit : Boolean(
        (typeof consumerState !== 'undefined' && consumerState && consumerState.isPlayingHearth) ||
        (document.getElementById('btnHearthRelief')?.classList.contains('playing')) ||
        (window.audio && (window.audio.isPlaying || window.audio.isTonePlaying || (window.audio.noiseGain && window.audio.noiseGain.gain.value > 0.001)))
    );

    // 2. Resolve Active Track Title
    var trackName = '';
    if (typeof consumerState !== 'undefined' && consumerState && consumerState.currentTrack && consumerState.currentTrack.name) {
        trackName = consumerState.currentTrack.name;
    } else {
        var noiseSelect = document.getElementById('noiseType');
        var opt = noiseSelect ? noiseSelect.options[noiseSelect.selectedIndex] : null;
        if (opt) {
            trackName = opt.textContent.replace(/^[^\\w\\s\\(\\)]+/, '').trim();
        }
    }
    if (!trackName) trackName = 'Cabin Rainfall Bed';
    if (titleEl) titleEl.textContent = trackName;

    // 3. Resolve Notch filter info
    var hasMatched = (typeof hasMatchedAtLeastOneTone === 'function') ? hasMatchedAtLeastOneTone() : false;
    var notchCheckbox = document.getElementById('notchEnabled');
    var isNotchOn = notchCheckbox ? Boolean(notchCheckbox.checked) : false;

    var notchText = '';
    if (hasMatched) {
        if (isNotchOn) {
            var primaryFreq = 0;
            if (typeof toneSlots !== 'undefined' && Array.isArray(toneSlots)) {
                var m = toneSlots.find(function(t) { return t && t.matched && t.frequency > 0; });
                if (m) primaryFreq = m.frequency;
            }
            if (!primaryFreq) {
                var stored = parseFloat(localStorage.getItem('tinie_primary_freq'));
                if (stored > 0) primaryFreq = stored;
            }
            if (!primaryFreq && typeof primaryToneState !== 'undefined' && primaryToneState && primaryToneState.frequency) {
                primaryFreq = primaryToneState.frequency;
            }
            if (!primaryFreq) primaryFreq = 950;
            notchText = Math.round(primaryFreq).toLocaleString() + ' Hz notch active';
        } else {
            notchText = 'Notch inactive';
        }
    } else {
        notchText = 'Match pitch to activate notch';
    }

    // 4. Resolve Sleep timer info
    var timerMins = (typeof consumerState !== 'undefined' && consumerState && consumerState.sleepTimerMinutes) ? consumerState.sleepTimerMinutes : 0;
    if (!timerMins) {
        var sleepSelect = document.getElementById('sleepTimerSelect');
        if (sleepSelect && sleepSelect.value && sleepSelect.value !== 'off') {
            timerMins = parseInt(sleepSelect.value, 10) || 0;
        }
    }

    var timerText = '';
    if (timerMins > 0) {
        timerText = 'stops in ' + timerMins + ' min';
    }

    // 5. Assemble Subtitle: "Playing • 950 Hz notch active • stops in 45 min"
    var playStatus = isPlaying ? 'Playing' : 'Ready';
    var subParts = [playStatus, notchText];
    if (timerText) subParts.push(timerText);
    if (subtitleEl) subtitleEl.textContent = subParts.join(' • ');

    // 6. Dot status
    if (dotEl) dotEl.classList.toggle('active', isPlaying);

    // 7. Play/Pause Pill on Lens
    if (pillEl) {
        pillEl.textContent = isPlaying ? '⏸ PAUSE' : '▶ PLAY';
    }

    // 8. Sleep Shortcut Pill
    if (sleepLabel) {
        sleepLabel.textContent = (timerMins > 0 ? (timerMins + ' min') : '45 min');
    }
    if (sleepPill) {
        sleepPill.classList.toggle('timer-active', timerMins > 0);
    }

    // 9. Favs count
    if (favCountEl && typeof getAllSavedMixes === 'function') {
        var count = getAllSavedMixes().length;
        favCountEl.textContent = count + ' saved ▾';
    }
}
window.updateHomeHeroStatus = updateHomeHeroStatus;

function initHomeRedesignControls() {
    // 1. Master Volume Slider
    var homeVol = document.getElementById('homeMasterVolSlider');
    if (homeVol) {
        var savedVol = parseFloat(localStorage.getItem('tinie_master_volume'));
        var currVol = (window.audio && window.audio.masterVolume && typeof window.audio.masterVolume.gain.value === 'number') 
            ? window.audio.masterVolume.gain.value 
            : (!isNaN(savedVol) ? savedVol : 0.7);
        homeVol.value = currVol;

        homeVol.addEventListener('input', function(e) {
            var val = parseFloat(e.target.value);
            if (window.audio && typeof window.audio.setMasterVolume === 'function') {
                window.audio.setMasterVolume(val);
            }
            try { localStorage.setItem('tinie_master_volume', String(val)); } catch(_) {}
            var dockVol = document.getElementById('dockMasterVolSlider');
            if (dockVol) dockVol.value = val;
        });

        var dockVol = document.getElementById('dockMasterVolSlider');
        if (dockVol) {
            dockVol.addEventListener('input', function(e) {
                if (homeVol) homeVol.value = e.target.value;
            });
        }
    }

    // 2. Sleep Timer Shortcut Pill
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
    }

    // 3. Expand Visualizer Button on Lens Orb
    var btnExpand = document.getElementById('btnExpandVisualizer');
    if (btnExpand) {
        btnExpand.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            var newState = !Boolean(window._visualizerSessionEnabled);
            window._visualizerSessionEnabled = newState;
            try {
                localStorage.setItem('acutone_show_main_visualizer', newState ? 'true' : 'false');
                localStorage.setItem('tinie_show_main_visualizer', newState ? 'true' : 'false');
            } catch (_) {}
            var settingToggle = document.getElementById('toggleMainVisualizerSetting');
            if (settingToggle) settingToggle.checked = newState;
            if (typeof updateVisualizerVisibility === 'function') {
                updateVisualizerVisibility();
            }
        });
    }

    // 4. Background Sound: "All sounds" Button
    var btnAllSounds = document.getElementById('btnHomeAllSounds');
    if (btnAllSounds) {
        btnAllSounds.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            if (typeof switchAppView === 'function') {
                switchAppView('viewFindMySound');
            }
        });
    }

    // 5. Favorites & Mixes Pill Drawer
    var btnFavsDrawer = document.getElementById('btnHomeFavsDrawer');
    if (btnFavsDrawer) {
        btnFavsDrawer.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            var manageModal = document.getElementById('manageMixesModal');
            if (manageModal) {
                manageModal.removeAttribute('hidden');
                manageModal.style.display = 'flex';
                if (typeof renderManageMixesModal === 'function') {
                    renderManageMixesModal();
                }
            } else if (typeof switchAppView === 'function') {
                switchAppView('viewFindMySound');
            }
        });
    }

    // Initial update
    if (typeof updateHomeHeroStatus === 'function') {
        updateHomeHeroStatus();
    }
}
window.initHomeRedesignControls = initHomeRedesignControls;
`;

const insertAfter = 'window.initHomeSleepTimer = initHomeSleepTimer;';
if (!content.includes(insertAfter)) {
    console.error('Could not find window.initHomeSleepTimer assignment in app.js');
    process.exit(1);
}
content = content.replace(insertAfter, insertAfter + '\n' + newFunctions);
console.log('5. updateHomeHeroStatus & initHomeRedesignControls inserted successfully.');

// 6. In initApp(), call initHomeRedesignControls()
const initAppTarget = 'try { initHomeSleepTimer(); } catch(e) { console.error("initHomeSleepTimer:", e); }';
if (!content.includes(initAppTarget)) {
    console.error('Could not find initHomeSleepTimer in initApp()');
    process.exit(1);
}
content = content.replace(initAppTarget, initAppTarget + '\n    try { initHomeRedesignControls(); } catch(e) { console.error("initHomeRedesignControls:", e); }');
console.log('6. initApp patched successfully.');

fs.writeFileSync(filePath, content, 'utf8');
console.log('All changes written to ' + filePath);
