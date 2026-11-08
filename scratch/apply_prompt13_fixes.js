const fs = require('fs');

console.log('=== Applying Prompt 13 Fixes ===');

// =========================================================================
// 1. UPDATE index.html
// =========================================================================
let indexHtml = fs.readFileSync('index.html', 'utf8');

// 1A. Add btnAnalyzerSettings to analyzer-top-actions
if (!indexHtml.includes('id="btnAnalyzerSettings"')) {
    const target = '<button id="fullscreenBtn"';
    const replacement = `<button id="btnAnalyzerSettings" type="button" class="analyzer-action-btn analyzer-settings-btn" aria-label="Open Settings" title="Settings (Always accessible above visualizer)">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="3"/>
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
                </svg>
                <span>Settings</span>
            </button>
            <button id="fullscreenBtn"`;
    indexHtml = indexHtml.replace(target, replacement);
    console.log('✓ Added btnAnalyzerSettings to analyzer-top-actions in index.html');
}

// 1B. Update btnHearthRelief inside Hearth
const hearthBtnRegex = /<button type="button" class="hearth-circle-btn" id="btnHearthRelief"[\s\S]*?<\/button>/;
const newHearthBtn = `<button type="button" class="hearth-circle-btn" id="btnHearthRelief" aria-label="Play Relief">
            <div class="hearth-ring-pulse"></div>
            <span class="hearth-action-icon" id="hearthActionIcon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><polygon points="7,4 20,12 7,20"/></svg>
            </span>
            <span class="hearth-label" id="hearthLabel">Play</span>
            <span class="hearth-sublabel" id="hearthSublabel">Forest Air &bull; Comfort Blanket</span>
        </button>`;
indexHtml = indexHtml.replace(hearthBtnRegex, newHearthBtn);
console.log('✓ Updated btnHearthRelief with centered hearth-action-icon & Play label');

// 1C. Move Guided Matching Wizards card right after settings-pro-card in Settings modal
// Extract the wizards card
const wizardsCardRegex = /<!-- Guided Pitch Matching Wizards \(Relocated to Settings\) -->\s*<div class="settings-group-card settings-wizards-card">[\s\S]*?<\/div>\s*<\/div>/;
const wizardsMatch = indexHtml.match(wizardsCardRegex);
if (wizardsMatch) {
    const wizardsCardHtml = wizardsMatch[0];
    // Remove wizards card from old location
    indexHtml = indexHtml.replace(wizardsCardHtml, '');
    
    // Insert immediately after settings-pro-card
    const proCardEndTarget = '</div>\n            </div>\n\n            <!-- 2. Sound Wave Visualizer Option -->';
    const proCardEndReplacement = `</div>\n            </div>\n\n            ${wizardsCardHtml}\n\n            <!-- 2. Sound Wave Visualizer Option -->`;
    if (indexHtml.includes(proCardEndTarget)) {
        indexHtml = indexHtml.replace(proCardEndTarget, proCardEndReplacement);
    } else {
        // Fallback replacement after settings-pro-card
        const proCardMarker = '<!-- 1. Membership / Pro Status (Replaced floating Pro button) -->';
        const proCardIdx = indexHtml.indexOf(proCardMarker);
        const cardCloseIdx = indexHtml.indexOf('</div>\n            </div>', proCardIdx);
        if (cardCloseIdx > -1) {
            indexHtml = indexHtml.slice(0, cardCloseIdx + 19) + '\n\n            ' + wizardsCardHtml + indexHtml.slice(cardCloseIdx + 19);
        }
    }
    console.log('✓ Reordered Settings: Guided Pitch Matching Wizard is now immediately after Upgrade card (first when upgraded)');
}

fs.writeFileSync('index.html', indexHtml, 'utf8');
console.log('=== Saved index.html ===');

// =========================================================================
// 2. UPDATE style.css
// =========================================================================
let styleCss = fs.readFileSync('style.css', 'utf8');

// 2A. Remove crude pseudo-element pause icons
styleCss = styleCss.replace(/\.hearth-circle-btn\.playing \.hearth-label::before\s*\{[\s\S]*?\}/g, '/* Removed misaligned pseudo-element pause icon */');
styleCss = styleCss.replace(/\.sleep-circle-btn\.playing #sleepHearthLabel::before\s*\{[\s\S]*?\}/g, '/* Removed misaligned pseudo-element pause icon */');

// 2B. Add sleek styling for hearth-action-icon, analyzer-settings-btn, and consumer-settings-modal z-index
const newStyles = `
/* ==========================================================================
   Prompt 13: Hearth Button Icon Alignment & Top Analyzer Settings Styling
   ========================================================================== */
.hearth-circle-btn {
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    justify-content: center !important;
    text-align: center !important;
    gap: 3px !important;
}

.hearth-action-icon {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    width: 32px !important;
    height: 32px !important;
    margin-bottom: 2px !important;
    color: #ffffff !important;
    transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s ease !important;
}

.hearth-action-icon svg {
    display: block !important;
    width: 26px !important;
    height: 26px !important;
}

.hearth-circle-btn.playing .hearth-action-icon {
    color: #10b981 !important;
    transform: scale(1.05) !important;
}

.hearth-label {
    font-size: 21px !important;
    font-weight: 800 !important;
    letter-spacing: -0.3px !important;
    line-height: 1.1 !important;
    margin: 0 !important;
    color: #ffffff !important;
}

.hearth-sublabel {
    font-size: 11.5px !important;
    color: var(--text-muted) !important;
    line-height: 1.2 !important;
    margin-top: 2px !important;
    max-width: 175px !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
}

/* Settings button pinned directly in analyzer top bar */
.analyzer-settings-btn {
    display: inline-flex !important;
    align-items: center !important;
    gap: 5px !important;
    background: rgba(0, 240, 255, 0.12) !important;
    border: 1px solid rgba(0, 240, 255, 0.35) !important;
    color: #38bdf8 !important;
    font-size: 11px !important;
    font-weight: 700 !important;
    padding: 3px 9px !important;
    border-radius: 6px !important;
    cursor: pointer !important;
    transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease !important;
}

.analyzer-settings-btn:hover {
    background: rgba(0, 240, 255, 0.25) !important;
    color: #ffffff !important;
    border-color: rgba(0, 240, 255, 0.7) !important;
}

.analyzer-settings-btn svg {
    display: block !important;
    flex-shrink: 0 !important;
}

/* Ensure settings modal always sits comfortably above the sticky analyzer (z-index: 1000) */
#consumerSettingsModal,
.consumer-settings-modal {
    z-index: 3000 !important;
}
`;

styleCss += '\n' + newStyles;
fs.writeFileSync('style.css', styleCss, 'utf8');
console.log('=== Saved style.css ===');

// =========================================================================
// 3. UPDATE js/app.js
// =========================================================================
let appJs = fs.readFileSync('js/app.js', 'utf8');

// 3A. Fix getQuickFavorites() so empty array [] doesn't trigger fallback to defaults
const getQuickFavsTarget = `function getQuickFavorites() {
    try {
        const raw = localStorage.getItem('tinie_quick_favs');
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) return parsed.slice(0, 4);
        }
    } catch {}
    return getDefaultFavoritesList();
}`;

const getQuickFavsReplacement = `function getQuickFavorites() {
    try {
        const raw = localStorage.getItem('tinie_quick_favs');
        if (raw !== null) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed.slice(0, 4);
        }
    } catch {}
    return getDefaultFavoritesList();
}`;

appJs = appJs.replace(getQuickFavsTarget, getQuickFavsReplacement);
console.log('✓ Fixed getQuickFavorites: explicitly unstarred [] stays empty and does not refill defaults');

// 3B. Update updateHearthButtonUI to handle crisp play/pause SVG & clean label reverting
const updateHearthUITarget = `function updateHearthButtonUI(isPlaying) {
    var btn = document.getElementById('btnHearthRelief');
    var label = document.getElementById('hearthLabel');
    var sublabel = document.getElementById('hearthSublabel');
    var emoji = document.getElementById('hearthEmoji');

    var track = (consumerState && consumerState.currentTrack) ? consumerState.currentTrack : {
        name: 'Forest Air',
        sub: 'Forest Air • Comfort Blanket',
        icon: '🌿'
    };

    if (isPlaying) {
        if (btn) {
            btn.classList.add('playing');
            btn.setAttribute('aria-label', 'Pause Relief');
        }
        if (label) label.textContent = 'Pause';
        if (sublabel) sublabel.textContent = (track.name ? (track.name + ' • Active') : 'Sound Therapy Active');
        if (emoji) emoji.textContent = '⏸';
    } else {
        if (btn) {
            btn.classList.remove('playing');
            btn.setAttribute('aria-label', 'Tap for Relief');
        }
        if (label) label.textContent = (track.name && track.name !== 'Forest Air') ? ('Play ' + track.name) : 'Tap for Relief';
        if (sublabel) sublabel.textContent = track.sub || 'Forest Air • Comfort Blanket';
        if (emoji) emoji.textContent = track.icon || '🌿';
    }
}`;

const updateHearthUIReplacement = `function updateHearthButtonUI(isPlaying) {
    var btn = document.getElementById('btnHearthRelief');
    var label = document.getElementById('hearthLabel');
    var sublabel = document.getElementById('hearthSublabel');
    var actionIcon = document.getElementById('hearthActionIcon');

    var track = (consumerState && consumerState.currentTrack) ? consumerState.currentTrack : {
        name: 'Forest Air',
        sub: 'Forest Air • Comfort Blanket',
        icon: '🌿'
    };

    var playSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><polygon points="7,4 20,12 7,20"/></svg>';
    var pauseSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4.5" height="16" rx="2"/><rect x="13.5" y="4" width="4.5" height="16" rx="2"/></svg>';

    if (isPlaying) {
        if (btn) {
            btn.classList.add('playing');
            btn.setAttribute('aria-label', 'Pause Relief');
        }
        if (actionIcon) actionIcon.innerHTML = pauseSvg;
        if (label) label.textContent = 'Pause';
        if (sublabel) sublabel.textContent = (track.name ? (track.name + ' • Active') : 'Sound Therapy Active');
    } else {
        if (btn) {
            btn.classList.remove('playing');
            btn.setAttribute('aria-label', 'Play Relief');
        }
        if (actionIcon) actionIcon.innerHTML = playSvg;
        if (label) label.textContent = 'Play';
        if (sublabel) sublabel.textContent = (track.name ? (track.name + ' • Ready') : (track.sub || 'Forest Air • Comfort Blanket'));
    }
}`;

appJs = appJs.replace(updateHearthUITarget, updateHearthUIReplacement);
console.log('✓ Updated updateHearthButtonUI with aligned SVG play/pause icons & clean revert to Play');

// 3C. Remove basePills from renderConsumerFavorites so no phantom mixes appear that are missing from Manage
const renderConsumerFavsTarget = `        var basePills = [
            { id: 'def_1', name: '⭐ Bedtime Rain', noiseType: 'brown', noiseOn: true, crOn: false, binOn: false, gammaOn: false },
            { id: 'def_2', name: '⭐ Focus Ocean', noiseType: 'pink', noiseOn: true, crOn: false, binOn: true, gammaOn: false },
            { id: 'def_3', name: '⚡ 40 Hz Clarity', noiseType: 'pink', noiseOn: true, crOn: false, binOn: false, gammaOn: true },
            { id: 'def_4', name: '🌊 Deep Reset', noiseType: 'brown', noiseOn: true, crOn: true, binOn: false, gammaOn: false }
        ];

        var displayItems = [];

        // Priority 1: User's custom created mixes
        customMixes.forEach(function(m) {
            displayItems.push({
                id: m.id,
                name: '🛠 ' + m.name,
                isCustom: true,
                mixObj: m
            });
        });

        // Priority 2: Starred favorites
        quickFavIds.forEach(function(favId) {
            if (displayItems.length >= 4) return;
            var meta = (typeof JOURNEY_METADATA_MAP !== 'undefined') ? JOURNEY_METADATA_MAP[favId] : null;
            if (meta && !displayItems.some(function(d) { return d.id === favId; })) {
                displayItems.push({
                    id: favId,
                    name: '⭐ ' + meta.title,
                    isPreset: true,
                    presetKey: favId
                });
            }
        });

        // Priority 3: Fallback base pills if under 4
        basePills.forEach(function(bp) {
            if (displayItems.length < 4 && !displayItems.some(function(d) { return d.name === bp.name; })) {
                displayItems.push({
                    id: bp.id,
                    name: bp.name,
                    isBase: true,
                    mixObj: bp
                });
            }
        });`;

const renderConsumerFavsReplacement = `        var displayItems = [];

        // Priority 1: User's custom created mixes
        customMixes.forEach(function(m) {
            displayItems.push({
                id: m.id,
                name: '🛠 ' + m.name,
                isCustom: true,
                mixObj: m
            });
        });

        // Priority 2: Starred favorites (all mapped cleanly from JOURNEY_METADATA_MAP)
        quickFavIds.forEach(function(favId) {
            if (displayItems.length >= 4) return;
            var meta = (typeof JOURNEY_METADATA_MAP !== 'undefined') ? JOURNEY_METADATA_MAP[favId] : null;
            if (meta && !displayItems.some(function(d) { return d.id === favId; })) {
                displayItems.push({
                    id: favId,
                    name: '⭐ ' + meta.title,
                    isPreset: true,
                    presetKey: favId
                });
            }
        });`;

appJs = appJs.replace(renderConsumerFavsTarget, renderConsumerFavsReplacement);
console.log('✓ Removed phantom basePills: every favorite on Home Screen is strictly manageable in Manage Favorites');

// 3D. Add empty state button to container if displayItems is empty
const containerRenderCheck = `    container.innerHTML = '';
    displayItems.forEach(function(item) {`;

const containerRenderReplacement = `    container.innerHTML = '';
    if (displayItems.length === 0) {
        var emptyPill = document.createElement('button');
        emptyPill.type = 'button';
        emptyPill.className = 'consumer-quick-fav-pill';
        emptyPill.style.border = '1px dashed rgba(0, 240, 255, 0.45)';
        emptyPill.style.background = 'rgba(0, 240, 255, 0.06)';
        emptyPill.style.color = 'var(--primary-cyan)';
        emptyPill.style.cursor = 'pointer';
        emptyPill.innerHTML = '<span>⭐ + Browse & Add Favorites</span>';
        emptyPill.addEventListener('click', function() {
            var modal = document.getElementById('manageMixesModal');
            if (modal) {
                modal.removeAttribute('hidden');
                modal.style.display = 'flex';
                if (typeof renderManageMixesModal === 'function') renderManageMixesModal();
            }
        });
        container.appendChild(emptyPill);
    }
    displayItems.forEach(function(item) {`;

appJs = appJs.replace(containerRenderCheck, containerRenderReplacement);
console.log('✓ Added browse pill when all favorites are unstarred');

// 3E. Wire btnAnalyzerSettings to open Settings modal
if (!appJs.includes('btnAnalyzerSettings')) {
    const wireAnalyzerSettings = `
// Pinned Settings Button in Visualizer Top Bar
const btnAnalyzerSettings = document.getElementById('btnAnalyzerSettings');
if (btnAnalyzerSettings) {
    btnAnalyzerSettings.addEventListener('click', function() {
        var modal = document.getElementById('consumerSettingsModal');
        if (modal) {
            modal.removeAttribute('hidden');
            modal.style.display = 'flex';
            if (typeof updateSettingsMembershipUI === 'function') updateSettingsMembershipUI();
        }
    });
}
`;
    // Attach right after initRefinedVisualizerResizing();
    appJs = appJs.replace('initRefinedVisualizerResizing();', 'initRefinedVisualizerResizing();\n' + wireAnalyzerSettings);
    console.log('✓ Wired btnAnalyzerSettings in app.js');
}

// 3F. Auto-hide Upgrade / Membership card in Settings if upgraded
const membershipUITarget = `    var tierBadge = document.getElementById('settingsTierStatusBadge');
    var tierTitle = document.getElementById('settingsMembershipTierTitle');
    var tierDesc = document.getElementById('settingsMembershipTierDesc');
    var isPro = (typeof isProUnlocked === 'function') ? isProUnlocked() : false;
    if (tierBadge) tierBadge.textContent = isPro ? '⭐ Pro Active' : 'Free Tier';
    if (tierTitle) tierTitle.textContent = isPro ? 'Tinie Pro™ Full Access' : 'Free Acoustic Suite';
    if (tierDesc) tierDesc.textContent = isPro ? 'Personalized sound carving, rhythmic cycles, focus waves & infinite soundscapes.' : 'Standard soothing ambient soundscapes and basic habituation check-ins.';`;

const membershipUIReplacement = `    var isPro = (typeof isProUnlocked === 'function') ? isProUnlocked() : false;
    if (typeof TiniePro !== 'undefined' && typeof TiniePro.isUnlocked === 'function') {
        isPro = isPro || TiniePro.isUnlocked();
    }
    
    // Auto-hide upgrade card if user has upgraded!
    var proCard = document.querySelector('.settings-pro-card');
    if (proCard) {
        proCard.style.display = isPro ? 'none' : 'block';
    }

    var tierBadge = document.getElementById('settingsTierStatusBadge');
    var tierTitle = document.getElementById('settingsMembershipTierTitle');
    var tierDesc = document.getElementById('settingsMembershipTierDesc');
    if (tierBadge) tierBadge.textContent = isPro ? '⭐ Pro Active' : 'Free Tier';
    if (tierTitle) tierTitle.textContent = isPro ? 'Tinie Pro™ Full Access' : 'Free Acoustic Suite';
    if (tierDesc) tierDesc.textContent = isPro ? 'Personalized sound carving, rhythmic cycles, focus waves & infinite soundscapes.' : 'Standard soothing ambient soundscapes and basic habituation check-ins.';`;

appJs = appJs.replace(membershipUITarget, membershipUIReplacement);
console.log('✓ Auto-hide Upgrade Card implemented when user has upgraded');

// Save appJs
fs.writeFileSync('js/app.js', appJs, 'utf8');
console.log('=== Saved js/app.js ===');
