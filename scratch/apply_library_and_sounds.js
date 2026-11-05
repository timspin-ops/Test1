const fs = require('fs');
const path = require('path');

const ROOT = 'c:/Users/timsp/OneDrive/Desktop/Test1';

// ==========================================================================
// 1. UPDATE js/audio-engine.js (Register all 14 soundscapes & auto-map)
// ==========================================================================
const audioEnginePath = path.join(ROOT, 'js/audio-engine.js');
let engineJs = fs.readFileSync(audioEnginePath, 'utf8');

const oldFilesBlock = `                const files = {
                    "media-rain-thunder": "calystheranylen-rain-with-thunderstorm-370981.mp3",
                    "media-relaxing-rain": "dragon-studio-relaxing-rain-444802.mp3",
                    "media-windstorm": "dragon-studio-windstorm-ambience-372486.mp3",
                    "media-forest-night": "enternalrainsounds-light-rain-ambience-with-cricket-sound-in-forest-night-420326.mp3"
                };`;

const newFilesBlock = `                const files = {
                    "media-rain-thunder": "calystheranylen-rain-with-thunderstorm-370981.mp3",
                    "media-relaxing-rain": "dragon-studio-relaxing-rain-444802.mp3",
                    "media-windstorm": "dragon-studio-windstorm-ambience-372486.mp3",
                    "media-forest-night": "enternalrainsounds-light-rain-ambience-with-cricket-sound-in-forest-night-420326.mp3",
                    "media-ocean-swell": "ocean-swell.mp3",
                    "media-ocean-waves": "ocean-waves.mp3",
                    "media-ocean-shoreline": "ocean-shoreline.mp3",
                    "media-forest-rain": "forest-rain.mp3",
                    "media-rain-roof": "rain-roof.mp3",
                    "media-forest-breeze": "forest-breeze.mp3",
                    "media-forest-wind": "forest-wind.mp3",
                    "media-wind-birds": "wind-birds.mp3",
                    "media-howling-wind": "howling-wind.mp3",
                    "media-pretty-windy": "pretty-windy.mp3",
                    "media-wind-field": "wind-field.mp3",
                    "media-waterfall": "waterfall.mp3",
                    "media-babbling-brook": "babbling-brook.mp3",
                    "media-waterfall-brook": "waterfall-brook.mp3"
                };`;

if (engineJs.includes(oldFilesBlock)) {
    engineJs = engineJs.replace(oldFilesBlock, newFilesBlock);
    console.log('Registered soundscapes in audio-engine.js');
}

// In startNoise: map organic names to real recordings for highest acoustic fidelity
const startNoiseTarget = `    startNoise(type = "pink", volume = 0.5, notchEnabled = false, notchFreq = 6000, notchQ = 8, notchTargets = []) {
        if (!this.ctx || !this.noiseGain) return;
        this.ctx.resume();`;

const startNoiseReplacement = `    startNoise(type = "pink", volume = 0.5, notchEnabled = false, notchFreq = 6000, notchQ = 8, notchTargets = []) {
        if (!this.ctx || !this.noiseGain) return;
        this.ctx.resume();

        // High-fidelity natural sound mapping: route nature sounds to authentic field recordings
        if (type === 'ocean' || type === 'surf') type = 'media-ocean-swell';
        else if (type === 'rain') type = 'media-forest-rain';
        else if (type === 'forest' || type === 'wind') type = 'media-forest-breeze';`;

if (engineJs.includes(startNoiseTarget)) {
    engineJs = engineJs.replace(startNoiseTarget, startNoiseReplacement);
    console.log('Enhanced startNoise in audio-engine.js with high-fidelity mapping');
}

fs.writeFileSync(audioEnginePath, engineJs, 'utf8');

// ==========================================================================
// 2. UPDATE index.html (Bottom Tab Bar, #noiseType options, and viewLibrary)
// ==========================================================================
const indexPath = path.join(ROOT, 'index.html');
let indexHtml = fs.readFileSync(indexPath, 'utf8');

// 2A. Update #noiseType options
const oldNoiseType = `<select id="noiseType" class="attribute-select">
                    <optgroup label="Organic Masking & Soundscapes">
                        <option value="pink" selected>Pink Noise (Soft Ambient · 1/f Balanced)</option>
                        <option value="brown">Brown Noise (Deep Warm Rumbling)</option>
                        <option value="green">Green Noise (Nature Mid-Spectrum · Calming)</option>
                        <option value="ocean">Ocean Surf (Rolling Waves · Breath Paced)</option>
                        <option value="blue">Blue Noise (High-Pitch Ringing Masker)</option>
                        <option value="violet">Violet Noise (Ultra-High Hiss Masker)</option>
                        <option value="white">White Noise (Full Broadband Spectrum)</option>
                    </optgroup>
                    <optgroup label="Studio Soundscapes (MP3)">
                        <option value="media-relaxing-rain">Relaxing Rain [PRO]</option>
                        <option value="media-rain-thunder">Rain with Thunderstorm [PRO]</option>
                        <option value="media-windstorm">Windstorm Ambience [PRO]</option>
                        <option value="media-forest-night">Light Rain &amp; Forest Crickets [PRO]</option>
                    </optgroup>
                    <optgroup label="Custom Audio File">
                        <option value="custom-file">Custom Audio File (Your Music)... [PRO]</option>
                    </optgroup>
                </select>`;

const newNoiseType = `<select id="noiseType" class="attribute-select">
                    <optgroup label="Natural Field Recordings (Real Sound)">
                        <option value="media-ocean-swell" selected>🌊 Real Ocean Swell (Relaxing Waves)</option>
                        <option value="media-ocean-waves">🌊 Real Crashing Waves (Shoreline)</option>
                        <option value="media-ocean-shoreline">🌊 Real Gentle Coastline Wash</option>
                        <option value="media-forest-rain">🌧️ Real Forest Rain (Soft Canopy)</option>
                        <option value="media-rain-roof">🌧️ Real Rain on Roof (Deep Masking)</option>
                        <option value="media-rain-thunder">🌧️ Rain with Rolling Thunder [PRO]</option>
                        <option value="media-waterfall">💧 Mountain Waterfall Cascade</option>
                        <option value="media-babbling-brook">💧 Babbling Brook Stream</option>
                        <option value="media-forest-breeze">🌲 Forest Breeze &amp; Distant Birds</option>
                        <option value="media-forest-wind">🌲 Wind Through Pine Conifers</option>
                        <option value="media-wind-birds">🍃 Open Windfield &amp; Morning Birds</option>
                        <option value="media-howling-wind">💨 Howling Windstorm</option>
                        <option value="media-forest-night">🌙 Forest Night Ambience &amp; Crickets</option>
                    </optgroup>
                    <optgroup label="Calibrated Colored Noises">
                        <option value="pink">Pink Noise (Soft Ambient · 1/f Balanced)</option>
                        <option value="brown">Brown Noise (Deep Warm Rumbling)</option>
                        <option value="green">Green Noise (Nature Mid-Spectrum · Calming)</option>
                        <option value="blue">Blue Noise (High-Pitch Ringing Masker)</option>
                        <option value="violet">Violet Noise (Ultra-High Hiss Masker)</option>
                        <option value="white">White Noise (Full Broadband Spectrum)</option>
                    </optgroup>
                    <optgroup label="Custom Audio File">
                        <option value="custom-file">Custom Audio File (Your Music)... [PRO]</option>
                    </optgroup>
                </select>`;

if (indexHtml.includes(oldNoiseType)) {
    indexHtml = indexHtml.replace(oldNoiseType, newNoiseType);
    console.log('Updated #noiseType select in index.html');
}

// 2B. Update #iosTabBar (4 tabs: Relief, Library, Match Pitch, Lab)
const oldTabBar = `<nav class="ios-tab-bar" id="iosTabBar" role="tablist" aria-label="Main Navigation">
    <button type="button" class="tab-bar-item active" id="btnTabReliefNow" role="tab" aria-selected="true" data-tab-target="viewReliefNow">
        <span class="tab-bar-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
            </svg>
        </span>
        <span class="tab-bar-label">Relief</span>
    </button>
    <button type="button" class="tab-bar-item" id="btnTabSounds" role="tab" aria-selected="false" data-tab-target="viewFindMySound">
        <span class="tab-bar-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>
            </svg>
        </span>
        <span class="tab-bar-label">Sounds</span>
    </button>
    <button type="button" class="tab-bar-item" id="btnTabLab" role="tab" aria-selected="false" data-tab-target="viewTherapySuite">
        <span class="tab-bar-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="4" y1="21" x2="4" y2="14"/>
                <line x1="4" y1="10" x2="4" y2="3"/>
                <line x1="12" y1="21" x2="12" y2="12"/>
                <line x1="12" y1="8" x2="12" y2="3"/>
                <line x1="20" y1="21" x2="20" y2="16"/>
                <line x1="20" y1="12" x2="20" y2="3"/>
                <line x1="1" y1="14" x2="7" y2="14"/>
                <line x1="9" y1="8" x2="15" y2="8"/>
                <line x1="17" y1="16" x2="23" y2="16"/>
            </svg>
        </span>
        <span class="tab-bar-label">Lab</span>
    </button>
</nav>`;

const newTabBar = `<nav class="ios-tab-bar" id="iosTabBar" role="tablist" aria-label="Main Navigation">
    <button type="button" class="tab-bar-item active" id="btnTabReliefNow" role="tab" aria-selected="true" data-tab-target="viewReliefNow">
        <span class="tab-bar-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
            </svg>
        </span>
        <span class="tab-bar-label">Relief</span>
    </button>
    <button type="button" class="tab-bar-item" id="btnTabLibrary" role="tab" aria-selected="false" data-tab-target="viewLibrary">
        <span class="tab-bar-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
            </svg>
        </span>
        <span class="tab-bar-label">Library</span>
    </button>
    <button type="button" class="tab-bar-item" id="btnTabMatchPitch" role="tab" aria-selected="false" data-tab-target="viewFindMySound">
        <span class="tab-bar-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <circle cx="12" cy="12" r="3"/>
                <line x1="12" y1="2" x2="12" y2="5"/>
                <line x1="12" y1="19" x2="12" y2="22"/>
                <line x1="2" y1="12" x2="5" y2="12"/>
                <line x1="19" y1="12" x2="22" y2="12"/>
            </svg>
        </span>
        <span class="tab-bar-label">Match Pitch</span>
    </button>
    <button type="button" class="tab-bar-item" id="btnTabLab" role="tab" aria-selected="false" data-tab-target="viewTherapySuite">
        <span class="tab-bar-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="4" y1="21" x2="4" y2="14"/>
                <line x1="4" y1="10" x2="4" y2="3"/>
                <line x1="12" y1="21" x2="12" y2="12"/>
                <line x1="12" y1="8" x2="12" y2="3"/>
                <line x1="20" y1="21" x2="20" y2="16"/>
                <line x1="20" y1="12" x2="20" y2="3"/>
                <line x1="1" y1="14" x2="7" y2="14"/>
                <line x1="9" y1="8" x2="15" y2="8"/>
                <line x1="17" y1="16" x2="23" y2="16"/>
            </svg>
        </span>
        <span class="tab-bar-label">Lab</span>
    </button>
</nav>`;

if (indexHtml.includes(oldTabBar)) {
    indexHtml = indexHtml.replace(oldTabBar, newTabBar);
    console.log('Updated #iosTabBar in index.html to 4 tabs');
}

// 2C. Add viewLibrary markup right before viewFindMySound
const libraryViewMarkup = `
<!-- =========================================================================
     LIBRARY VIEW (Predefined Sanctuary Journeys & Custom Saved Mixes)
     ========================================================================= -->
<div class="app-view" id="viewLibrary" style="display: none;">
    <div class="library-header-bar">
        <div class="library-header-left">
            <h1 class="library-title">Library</h1>
            <span class="library-subtitle">Curated Journeys &amp; Custom Mixes</span>
        </div>
        <button type="button" class="btn-library-new-mix" id="btnLibraryCreateNewMix" title="Open Studio to Create New Mix">
            <span>+ New Mix</span>
        </button>
    </div>

    <!-- Segmented Filter Bar -->
    <div class="library-filter-strip">
        <button type="button" class="library-pill-btn active" data-lib-filter="all">All</button>
        <button type="button" class="library-pill-btn" data-lib-filter="starred">★ Starred</button>
        <button type="button" class="library-pill-btn" data-lib-filter="predefined">Journeys</button>
        <button type="button" class="library-pill-btn" data-lib-filter="custom">My Mixes</button>
    </div>

    <!-- Quick Search Wrap -->
    <div class="library-search-wrap">
        <input type="text" id="inputLibrarySearch" class="library-search-input" placeholder="Search journeys, nature sounds, mixes...">
    </div>

    <!-- Dynamic Library Items Grid -->
    <div class="library-items-container" id="libraryItemsContainer">
        <!-- Rendered dynamically by renderLibraryView() -->
    </div>
</div>
`;

if (!indexHtml.includes('id="viewLibrary"')) {
    indexHtml = indexHtml.replace('<div class="app-view" id="viewFindMySound">', libraryViewMarkup + '\n<div class="app-view" id="viewFindMySound">');
    console.log('Inserted viewLibrary in index.html');
}

fs.writeFileSync(indexPath, indexHtml, 'utf8');

// ==========================================================================
// 3. UPDATE js/app.js (TabBar Active States, Library Controller, Save Protection)
// ==========================================================================
let appJs = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8');

// 3A. Update updateIOSTabBarActiveState
const oldTabState = `    // 3 Primary Tab Categories
    var activeTabId = 'btnTabReliefNow';
    if (viewId === 'viewReliefNow' || viewId === 'viewSleepBetter' || viewId === 'viewMyProgress') {
        activeTabId = 'btnTabReliefNow';
    } else if (viewId === 'viewFindMySound' || viewId === 'viewInstantRelief') {
        activeTabId = 'btnTabSounds';
    } else if (viewId === 'viewTherapySuite' || viewId === 'viewPitchMatch' || viewId === 'viewNoise' || viewId === 'viewCR' || viewId === 'viewBinaural' || viewId === 'viewDashboard' || viewId === 'viewAssessment' || viewId === 'viewAbout' || viewId === 'viewProfile' || viewId === 'viewGamma40') {
        activeTabId = 'btnTabLab';
    }`;

const newTabState = `    // 4 Primary Tab Categories (Relief, Library, Match Pitch, Lab)
    var activeTabId = 'btnTabReliefNow';
    if (viewId === 'viewReliefNow' || viewId === 'viewSleepBetter' || viewId === 'viewMyProgress') {
        activeTabId = 'btnTabReliefNow';
    } else if (viewId === 'viewLibrary' || viewId === 'viewInstantRelief') {
        activeTabId = 'btnTabLibrary';
    } else if (viewId === 'viewFindMySound' || viewId === 'viewPitchMatch') {
        activeTabId = 'btnTabMatchPitch';
    } else if (viewId === 'viewTherapySuite' || viewId === 'viewNoise' || viewId === 'viewCR' || viewId === 'viewBinaural' || viewId === 'viewDashboard' || viewId === 'viewAssessment' || viewId === 'viewAbout' || viewId === 'viewProfile' || viewId === 'viewGamma40') {
        activeTabId = 'btnTabLab';
    }`;

if (appJs.includes(oldTabState)) {
    appJs = appJs.replace(oldTabState, newTabState);
    console.log('Updated updateIOSTabBarActiveState in js/app.js');
}

// 3B. In switchAppView: auto-render Library when opened
const oldSwitchHook = `        if (viewId === 'viewInstantRelief') {
            if (openBedtimeTab) {
                switchReliefJourneyTab('bedtime');
            }
        }`;

const newSwitchHook = `        if (viewId === 'viewInstantRelief') {
            if (openBedtimeTab) {
                switchReliefJourneyTab('bedtime');
            }
        } else if (viewId === 'viewLibrary') {
            if (typeof renderLibraryView === 'function') {
                renderLibraryView();
            }
        }`;

if (appJs.includes(oldSwitchHook)) {
    appJs = appJs.replace(oldSwitchHook, newSwitchHook);
    console.log('Added viewLibrary hook in switchAppView in js/app.js');
}

// 3C. In saveCurrentMixAsUserPreset: protect predefined names and enforce different name
const oldSaveNameCheck = `    const presets = getSavedUserPresets();
    if (!name) {
        name = \`My Custom Mix \${presets.length + 1}\`;
    }`;

const newSaveNameCheck = `    const presets = getSavedUserPresets();
    const isPredefinedTitle = typeof JOURNEY_METADATA_MAP !== 'undefined' && 
        Object.values(JOURNEY_METADATA_MAP).some(m => m.title && m.title.toLowerCase() === name.toLowerCase());

    if (!name) {
        name = \`My Custom Mix \${presets.length + 1}\`;
    } else if (isPredefinedTitle) {
        name = name + ' (Custom)';
    }`;

if (appJs.includes(oldSaveNameCheck)) {
    appJs = appJs.replace(oldSaveNameCheck, newSaveNameCheck);
    console.log('Enforced unique naming for edited predefined journeys in js/app.js');
}

// 3D. Add renderLibraryView and initLibraryView implementation
if (!appJs.includes('function renderLibraryView(')) {
    const libraryJsCode = `
// =========================================================================
// LIBRARY VIEW CONTROLLER (Curated Journeys & User Custom Mixes)
// =========================================================================
var _currentLibFilter = 'all';
var _currentLibSearch = '';

function renderLibraryView(filter, searchQuery) {
    if (typeof filter !== 'undefined') _currentLibFilter = filter;
    if (typeof searchQuery !== 'undefined') _currentLibSearch = searchQuery;

    var container = document.getElementById('libraryItemsContainer');
    if (!container) return;

    var quickFavIds = (typeof getQuickFavorites === 'function') ? getQuickFavorites() : [];
    var customMixes = (typeof getAllSavedMixes === 'function') ? getAllSavedMixes() : [];
    var presetKeys = (typeof JOURNEY_METADATA_MAP !== 'undefined') ? Object.keys(JOURNEY_METADATA_MAP) : [];

    var items = [];

    // 1. Predefined Sanctuary Journeys
    presetKeys.forEach(function(pkey) {
        var meta = JOURNEY_METADATA_MAP[pkey];
        var isFav = quickFavIds.includes(pkey);
        var atmo = (typeof detectAtmosphereFromJourney === 'function')
            ? detectAtmosphereFromJourney(meta.title, meta.sub || '', '', pkey, [])
            : 'forest';
        var icon = (atmo === 'rain' ? '🌧️' : (atmo === 'surf' ? '🌊' : (atmo === 'forest' ? '🌲' : '⚡')));

        items.push({
            id: pkey,
            type: 'predefined',
            title: meta.title,
            sub: meta.sub || 'Curated Sanctuary Journey',
            isFav: isFav,
            atmo: atmo,
            icon: icon,
            data: meta
        });
    });

    // 2. Custom User Saved Mixes
    customMixes.forEach(function(mix) {
        var isFav = quickFavIds.includes(mix.id) || quickFavIds.includes('custom-' + mix.id);
        var atmo = (typeof detectAtmosphereFromJourney === 'function')
            ? detectAtmosphereFromJourney(mix.name, mix.sub || '', mix.noiseType || '', mix.id, [])
            : 'forest';

        items.push({
            id: mix.id,
            type: 'custom',
            title: mix.name,
            sub: mix.sub || 'Custom Sound Studio Mix',
            isFav: isFav,
            atmo: atmo,
            icon: '🛠️',
            data: mix
        });
    });

    // Apply Active Filter
    if (_currentLibFilter === 'starred') {
        items = items.filter(function(it) { return it.isFav; });
    } else if (_currentLibFilter === 'predefined') {
        items = items.filter(function(it) { return it.type === 'predefined'; });
    } else if (_currentLibFilter === 'custom') {
        items = items.filter(function(it) { return it.type === 'custom'; });
    }

    // Apply Search Query
    if (_currentLibSearch) {
        var q = _currentLibSearch.toLowerCase();
        items = items.filter(function(it) {
            return it.title.toLowerCase().includes(q) || it.sub.toLowerCase().includes(q) || it.atmo.toLowerCase().includes(q);
        });
    }

    if (items.length === 0) {
        container.innerHTML = '<div class="library-empty-state">' +
            '<span class="library-empty-icon">📂</span>' +
            '<p style="color: var(--text-muted); font-size: 13px; margin-top: 8px;">No soundscapes or mixes found.</p>' +
            '</div>';
        return;
    }

    container.innerHTML = items.map(function(item) {
        var escapedTitle = escapeHTML(item.title);
        var escapedSub = escapeHTML(item.sub);
        var isPre = (item.type === 'predefined');

        return '<div class="library-card" data-item-id="' + escapeHTML(item.id) + '" data-item-type="' + item.type + '">' +
            '<div class="library-card-icon-frame">' +
                '<span class="library-card-icon">' + item.icon + '</span>' +
            '</div>' +
            '<div class="library-card-info">' +
                '<div class="library-card-badges">' +
                    '<span class="lib-badge ' + (isPre ? 'lib-badge-predefined' : 'lib-badge-custom') + '">' +
                        (isPre ? 'PREDEFINED' : 'MY MIX') +
                    '</span>' +
                    '<span class="lib-badge lib-badge-atmo">' + item.atmo.toUpperCase() + '</span>' +
                '</div>' +
                '<strong class="library-card-title">' + escapedTitle + '</strong>' +
                '<p class="library-card-sub">' + escapedSub + '</p>' +
            '</div>' +
            '<div class="library-card-actions">' +
                '<button type="button" class="btn-lib-action btn-lib-play" data-action="play" title="Play in Hearth">▶ Play</button>' +
                '<button type="button" class="btn-lib-action btn-lib-fav ' + (item.isFav ? 'is-fav' : '') + '" data-action="fav" title="' + (item.isFav ? 'Remove from Home Quick Bar' : 'Pin to Home Quick Bar') + '">' +
                    (item.isFav ? '★' : '☆') +
                '</button>' +
                '<button type="button" class="btn-lib-action btn-lib-edit" data-action="edit" title="Customize in Sound Studio">✏️ Edit</button>' +
                (!isPre ? '<button type="button" class="btn-lib-action btn-lib-del" data-action="delete" title="Delete Mix">🗑️</button>' : '') +
            '</div>' +
        '</div>';
    }).join('');

    // Attach Action Listeners
    container.querySelectorAll('.btn-lib-action').forEach(function(btn) {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            var action = btn.getAttribute('data-action');
            var card = btn.closest('.library-card');
            if (!card) return;
            var itemId = card.getAttribute('data-item-id');
            var itemType = card.getAttribute('data-item-type');

            if (action === 'play') {
                if (itemType === 'predefined') {
                    if (typeof loadAndPlayPresetInHearth === 'function') {
                        loadAndPlayPresetInHearth(itemId);
                    }
                } else {
                    var allM = (typeof getAllSavedMixes === 'function') ? getAllSavedMixes() : [];
                    var mix = allM.find(function(m) { return m.id === itemId; });
                    if (mix && typeof loadAndPlayMixInHearth === 'function') {
                        loadAndPlayMixInHearth(mix);
                    }
                }
                if (typeof switchAppView === 'function') {
                    switchAppView('viewReliefNow');
                }
            } else if (action === 'fav') {
                if (typeof toggleQuickFavorite === 'function') {
                    toggleQuickFavorite(itemId);
                    renderLibraryView();
                }
            } else if (action === 'edit') {
                if (itemType === 'predefined') {
                    var pmeta = JOURNEY_METADATA_MAP[itemId];
                    if (typeof applyInstantTherapyPreset === 'function') {
                        applyInstantTherapyPreset(itemId);
                    }
                    var nameInput = document.getElementById('inputCustomPresetName');
                    if (nameInput && pmeta) {
                        nameInput.value = 'Custom ' + pmeta.title;
                    }
                } else {
                    var allM2 = (typeof getAllSavedMixes === 'function') ? getAllSavedMixes() : [];
                    var mix2 = allM2.find(function(m) { return m.id === itemId; });
                    if (mix2) {
                        if (typeof playMixObject === 'function') playMixObject(mix2);
                        var nameInput2 = document.getElementById('inputCustomPresetName');
                        if (nameInput2) nameInput2.value = mix2.name;
                    }
                }
                if (typeof switchAppView === 'function') {
                    switchAppView('viewTherapySuite');
                }
            } else if (action === 'delete') {
                var allM3 = (typeof getAllSavedMixes === 'function') ? getAllSavedMixes() : [];
                var mix3 = allM3.find(function(m) { return m.id === itemId; });
                var mName = mix3 ? mix3.name : 'this mix';
                if (confirm('Delete custom mix "' + mName + '"?')) {
                    if (typeof deleteSavedConsumerMix === 'function') {
                        deleteSavedConsumerMix(itemId);
                        renderLibraryView();
                    }
                }
            }
        });
    });
}

function initLibraryView() {
    if (typeof document === 'undefined') return;

    // Filter pill buttons
    var filterBtns = document.querySelectorAll('.library-pill-btn');
    filterBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            filterBtns.forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');
            var f = btn.getAttribute('data-lib-filter') || 'all';
            renderLibraryView(f);
        });
    });

    // Search input
    var searchInput = document.getElementById('inputLibrarySearch');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            renderLibraryView(undefined, searchInput.value.trim());
        });
    }

    // New Mix button
    var btnNew = document.getElementById('btnLibraryCreateNewMix');
    if (btnNew) {
        btnNew.addEventListener('click', function() {
            if (typeof switchAppView === 'function') {
                switchAppView('viewTherapySuite');
            }
        });
    }
}
`;
    appJs += '\n' + libraryJsCode;
    console.log('Appended library controller to js/app.js');
}

// In consumer initialization, call initLibraryView
const initTarget = 'try { initIOSTabBar(); } catch(e) { console.error("initIOSTabBar:", e); }';
const initReplacement = 'try { initIOSTabBar(); } catch(e) { console.error("initIOSTabBar:", e); }\n    try { initLibraryView(); } catch(e) { console.error("initLibraryView:", e); }';

if (appJs.includes(initTarget) && !appJs.includes('initLibraryView();')) {
    appJs = appJs.replace(initTarget, initReplacement);
    console.log('Hooked initLibraryView into app boot');
}

fs.writeFileSync(path.join(ROOT, 'js/app.js'), appJs, 'utf8');

// ==========================================================================
// 4. UPDATE style.css (Library View & Card Styling)
// ==========================================================================
const styleCssPath = path.join(ROOT, 'style.css');
let styleCss = fs.readFileSync(styleCssPath, 'utf8');

const LIBRARY_CSS = `
/* ==========================================================================
   LIBRARY VIEW STYLES
   Apple Design Award glassmorphic library for curated journeys & custom mixes
   ========================================================================== */

#viewLibrary {
    padding: 16px 16px 140px 16px;
    max-width: 720px;
    margin: 0 auto;
}

.library-header-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
    padding-top: 4px;
}

.library-title {
    font-size: 26px;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.5px;
    margin: 0;
    line-height: 1.1;
}

.library-subtitle {
    font-size: 12px;
    color: var(--text-muted, #94a3b8);
    display: block;
    margin-top: 3px;
}

.btn-library-new-mix {
    background: rgba(0, 240, 255, 0.12);
    border: 1px solid rgba(0, 240, 255, 0.35);
    color: var(--accent-cyan, #00f0ff);
    font-size: 12px;
    font-weight: 700;
    padding: 6px 14px;
    border-radius: 999px;
    cursor: pointer;
    transition: all 0.2s ease;
    display: inline-flex;
    align-items: center;
    gap: 4px;
}
.btn-library-new-mix:hover {
    background: rgba(0, 240, 255, 0.22);
    box-shadow: 0 0 12px rgba(0, 240, 255, 0.3);
}

.library-filter-strip {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 10px;
    -webkit-overflow-scrolling: touch;
}
.library-filter-strip::-webkit-scrollbar { display: none; }

.library-pill-btn {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.09);
    color: var(--text-muted, #94a3b8);
    font-size: 11px;
    font-weight: 700;
    padding: 5px 14px;
    border-radius: 999px;
    cursor: pointer;
    transition: all 0.2s ease;
    white-space: nowrap;
}
.library-pill-btn.active {
    background: rgba(0, 240, 255, 0.16);
    border-color: rgba(0, 240, 255, 0.45);
    color: var(--accent-cyan, #00f0ff);
    box-shadow: 0 0 10px rgba(0, 240, 255, 0.2);
}

.library-search-wrap {
    margin-bottom: 16px;
}

.library-search-input {
    width: 100%;
    background: rgba(15, 23, 42, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: #fff;
    font-size: 13px;
    padding: 10px 14px;
    border-radius: 12px;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
    box-sizing: border-box;
}
.library-search-input:focus {
    border-color: var(--accent-cyan, #00f0ff);
    box-shadow: 0 0 12px rgba(0, 240, 255, 0.2);
}

.library-items-container {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.library-card {
    background: rgba(15, 23, 42, 0.72);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 16px;
    padding: 12px 14px;
    display: flex;
    align-items: center;
    gap: 12px;
    transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}
.library-card:hover {
    border-color: rgba(0, 240, 255, 0.3);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
}

.library-card-icon-frame {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    flex-shrink: 0;
}

.library-card-info {
    flex: 1;
    min-width: 0;
}

.library-card-badges {
    display: flex;
    gap: 6px;
    margin-bottom: 2px;
}

.lib-badge {
    font-size: 8.5px;
    font-weight: 800;
    letter-spacing: 0.6px;
    text-transform: uppercase;
    padding: 2px 6px;
    border-radius: 4px;
    line-height: 1;
}
.lib-badge-predefined {
    background: rgba(0, 240, 255, 0.12);
    color: var(--accent-cyan, #00f0ff);
    border: 1px solid rgba(0, 240, 255, 0.25);
}
.lib-badge-custom {
    background: rgba(245, 158, 11, 0.15);
    color: #fbbf24;
    border: 1px solid rgba(245, 158, 11, 0.3);
}
.lib-badge-atmo {
    background: rgba(255, 255, 255, 0.06);
    color: #94a3b8;
}

.library-card-title {
    font-size: 14px;
    font-weight: 700;
    color: #fff;
    display: block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.library-card-sub {
    font-size: 11px;
    color: var(--text-muted, #94a3b8);
    margin: 2px 0 0 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.library-card-actions {
    display: flex;
    align-items: center;
    gap: 5px;
    flex-shrink: 0;
}

.btn-lib-action {
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: #cbd5e1;
    font-size: 11px;
    font-weight: 700;
    padding: 6px 10px;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.15s ease;
    white-space: nowrap;
    display: inline-flex;
    align-items: center;
    justify-content: center;
}
.btn-lib-action:hover {
    background: rgba(255, 255, 255, 0.12);
    color: #fff;
}
.btn-lib-play {
    background: rgba(16, 185, 129, 0.18);
    border-color: rgba(16, 185, 129, 0.4);
    color: #34d399;
}
.btn-lib-play:hover {
    background: rgba(16, 185, 129, 0.32);
    color: #fff;
    box-shadow: 0 0 10px rgba(16, 185, 129, 0.3);
}
.btn-lib-fav {
    padding: 6px 8px;
    color: #64748b;
    font-size: 13px;
}
.btn-lib-fav.is-fav {
    color: #fbbf24;
    border-color: rgba(251, 191, 36, 0.4);
    background: rgba(251, 191, 36, 0.15);
}
.btn-lib-del {
    padding: 6px 8px;
    color: #f87171;
    border-color: rgba(239, 68, 68, 0.2);
}
.btn-lib-del:hover {
    background: rgba(239, 68, 68, 0.2);
    color: #fff;
}

.library-empty-state {
    text-align: center;
    padding: 40px 20px;
    background: rgba(15, 23, 42, 0.4);
    border-radius: 16px;
    border: 1px dashed rgba(255, 255, 255, 0.1);
}
.library-empty-icon {
    font-size: 32px;
    display: block;
    opacity: 0.6;
}
`;

if (!styleCss.includes('LIBRARY VIEW STYLES')) {
    styleCss += '\n' + LIBRARY_CSS;
    console.log('Appended library styles to style.css');
}

fs.writeFileSync(styleCssPath, styleCss, 'utf8');

// ==========================================================================
// 5. SYNC TO www/ AND ios/App/App/public/
// ==========================================================================
const targets = [
    'index.html',
    'style.css',
    'js/app.js',
    'js/audio-engine.js'
];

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
