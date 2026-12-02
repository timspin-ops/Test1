/**
 * Auralite Unified Sound & Journey Catalog (Single Source of Truth for New Tracks)
 * -------------------------------------------------------------------------------
 * To add a new sound + optional journey:
 * 1. Drop the audio file into js/media/ (run scripts/sync.ps1 afterwards to mirror 3-way).
 * 2. Append 1 object to AURALITE_TRACKS_CATALOG.tracks (and optionally 1 to .journeys).
 *
 * Track template:
 * {
 *   id: 'media-example-sound',          // unique select#noiseType value
 *   file: 'example-sound.m4a',          // filename inside js/media/
 *   label: 'Example Sound',             // display name in dropdown & Sound carousel
 *   emoji: '🌊',                        // option prefix emoji
 *   shortLabel: 'Example',              // compact badge/chip label
 *   optgroup: 'ambient',                // ambient | ocean | rain | streams | forest | textures | noise
 *   atmosphere: 'aurora',               // aurora | surf | rain | forest
 *   gain: 1.08,                         // perceptual loudness factor (default 1.08)
 *   seamlessLoop: true,                 // true for pre-looped WAV/M4A; false for MP3 (8s crossfade)
 *   sanctuary: true,                    // true for melodic/ambient visualizer spectrum
 *   thumb: 'assets/cards/aurora-borealis-lake.jpg',
 *   palette: { primary: [56, 189, 248], secondary: [168, 85, 247], core: [224, 242, 254], label: 'Example' },
 *   desc: 'Short wellness description shown in tooltips/info.'
 * }
 *
 * Journey template:
 * {
 *   key: 'example-journey',             // unique preset key
 *   title: 'Example Journey',
 *   sub: 'Calm sanctuary · Tailored Notch + 8D Spatial',
 *   shortSub: 'Calm sanctuary + 8D Spatial',
 *   homeDesc: 'Calm drift • 8D Spatial',
 *   desc: 'Description shown in cards & audio guide.',
 *   noise: 'media-example-sound',
 *   thumb: 'assets/cards/aurora-borealis-lake.jpg',
 *   cardTheme: 'journey-kailash',       // journey-sleep | journey-focus | journey-relief | journey-kailash | journey-ocean | journey-sunlight | journey-reset | journey-evening
 *   iconColor: '#38bdf8',
 *   homeCard: true,                     // auto-insert into Home Journeys carousel
 *   suiteCard: true,                    // auto-insert into Therapy Suite grid
 *   reverb: '0.20',
 *   orbit: true,
 *   dusk: false,
 *   swell: false,
 *   notch: true,
 *   notchWidth: '0.1667',
 *   noiseOn: true,
 *   binaural: false,
 *   binauralCarrier: 'sine',
 *   binauralProgram: 'calm-focus',
 *   binauralDuration: '30',
 *   crOn: false,
 *   relaxation: true                    // true = playable immediately without matched-pitch warning
 * }
 */
(function (root) {
    'use strict';

    const catalog = {
        tracks: [],
        journeys: []
    };

    const OPTGROUP_PATTERNS = {
        ocean: /ocean|coast/i,
        ambient: /ambient\s*mix|sanctuary/i,
        rain: /rain|shelter/i,
        streams: /stream|waterfall/i,
        forest: /forest|wind/i,
        textures: /ambient\s*texture/i,
        noise: /colored\s*noise/i,
        neuromodulation: /neuromodulation/i
    };

    function getTrack(id) {
        return catalog.tracks.find(t => t && t.id === id) || null;
    }

    function getJourney(key) {
        return catalog.journeys.find(j => j && j.key === key) || null;
    }

    function isSanctuaryTrack(activeType) {
        if (!activeType) return false;
        const t = getTrack(activeType);
        if (t) return Boolean(t.sanctuary || t.optgroup === 'ambient');
        const j = getJourney(activeType);
        if (j) {
            if (typeof j.sanctuary === 'boolean') return j.sanctuary;
            const linked = j.noise ? getTrack(j.noise) : null;
            return linked ? Boolean(linked.sanctuary || linked.optgroup === 'ambient') : true;
        }
        return false;
    }

    function isRelaxationPreset(presetKey) {
        const j = getJourney(presetKey);
        return j ? (j.relaxation !== false) : false;
    }

    function usesBinaural(presetKey) {
        const j = getJourney(presetKey);
        return j ? Boolean(j.binaural) : false;
    }

    function getShortLabel(id) {
        const t = getTrack(id);
        return t ? (t.shortLabel || t.label || '') : '';
    }

    function getThumb(id) {
        const j = getJourney(id);
        if (j && j.thumb) return j.thumb;
        const t = getTrack(id);
        return (t && t.thumb) ? t.thumb : '';
    }

    function getShortSub(id) {
        const j = getJourney(id);
        return (j && (j.shortSub || j.sub)) ? (j.shortSub || j.sub) : '';
    }

    function getAtmosphere(id) {
        const t = getTrack(id);
        if (t && t.atmosphere) return t.atmosphere;
        const j = getJourney(id);
        return (j && j.atmosphere) ? j.atmosphere : '';
    }

    function getPreloadConfig(presetKey) {
        const j = getJourney(presetKey);
        if (!j) return null;
        return {
            noise: j.noise || 'pink',
            binProgram: j.binauralProgram || '',
            isBinOn: Boolean(j.binaural),
            isCROn: Boolean(j.crOn)
        };
    }

    function injectNoiseOptions() {
        if (typeof document === 'undefined' || !catalog.tracks.length) return;
        const noiseSelect = document.getElementById('noiseType');
        if (!noiseSelect) return;

        const groups = Array.from(noiseSelect.querySelectorAll('optgroup'));
        catalog.tracks.forEach(t => {
            if (!t || !t.id || !t.file) return;
            if (noiseSelect.querySelector(`option[value="${t.id}"]`)) return;

            const pat = OPTGROUP_PATTERNS[t.optgroup || 'ambient'] || OPTGROUP_PATTERNS.ambient;
            const targetGroup = groups.find(g => pat.test(g.getAttribute('label') || '')) || groups[0] || noiseSelect;
            const opt = document.createElement('option');
            opt.value = t.id;
            opt.textContent = `${t.emoji ? t.emoji + ' ' : ''}${t.label || t.id}`;
            if (targetGroup.firstChild) {
                targetGroup.insertBefore(opt, targetGroup.firstChild);
            } else {
                targetGroup.appendChild(opt);
            }
        });
    }

    function injectHomeJourneyCards() {
        if (typeof document === 'undefined' || !catalog.journeys.length) return;
        const grid = document.querySelector('.home-journeys-carousel');
        if (grid) {
            const anchor = grid.querySelector('.home-journey-card[data-preset="altitude-mix"]') ||
                grid.querySelector('.home-journey-card[data-preset="kailash-path"]');
            let insertAfter = anchor;

            catalog.journeys.forEach(j => {
                if (!j || !j.key || j.homeCard === false) return;
                if (grid.querySelector(`.home-journey-card[data-preset="${j.key}"]`)) return;
                const card = document.createElement('div');
                card.className = `home-journey-card ${j.cardTheme || 'journey-kailash'}`;
                card.setAttribute('data-preset', j.key);
                card.setAttribute('role', 'button');
                card.setAttribute('tabindex', '0');
                card.innerHTML =
                    `<div class="journey-card-icon-wrap mountain" style="color: ${j.iconColor || '#38bdf8'};">` +
                        '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
                            '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>' +
                        '</svg>' +
                    '</div>' +
                    '<div class="journey-card-content">' +
                        `<strong class="journey-card-title">${j.title || j.key}</strong>` +
                        `<span class="journey-card-desc">${j.homeDesc || j.shortSub || 'Tailored Notch &bull; Spatial'}</span>` +
                    '</div>' +
                    '<span class="journey-card-chevron">&gt;</span>';

                if (insertAfter && insertAfter.parentElement === grid) {
                    grid.insertBefore(card, insertAfter.nextSibling);
                    insertAfter = card;
                } else {
                    grid.appendChild(card);
                }
            });
        }

        const suiteAnchor = document.getElementById('btnPresetAltitudeMix') || document.getElementById('btnPresetKailashPath');
        const suiteContainer = suiteAnchor ? suiteAnchor.parentElement : null;
        if (suiteContainer) {
            let insertAfter = suiteAnchor;
            catalog.journeys.forEach(j => {
                if (!j || !j.key || j.suiteCard === false) return;
                if (suiteContainer.querySelector(`.sleep-journey-card[data-preset="${j.key}"]`)) return;
                const card = document.createElement('div');
                card.className = 'sleep-journey-card instant-therapy-btn';
                card.setAttribute('data-preset', j.key);
                card.id = 'btnPreset_' + String(j.key).replace(/[^a-zA-Z0-9_-]/g, '_');
                card.setAttribute('role', 'button');
                card.setAttribute('tabindex', '0');
                card.innerHTML =
                    `<span class="btn-card-fav" data-fav-id="${j.key}" role="button" tabindex="0" title="Toggle Quick Favorite" aria-label="Favorite ${j.title || j.key}">☆</span>` +
                    `<div class="sleep-card-icon"><img src="${j.thumb || 'assets/cards/aurora-borealis-lake.jpg'}" alt="${j.title || j.key}"></div>` +
                    '<div class="sleep-card-info">' +
                        `<strong>${j.title || j.key}</strong>` +
                        `<span>${j.sub || j.desc || 'Tailored Notch + Spatial Therapy'}</span>` +
                    '</div>' +
                    '<span class="sleep-card-badge">&#9654; Play Ambient Mix</span>';

                if (insertAfter && insertAfter.parentElement === suiteContainer) {
                    suiteContainer.insertBefore(card, insertAfter.nextSibling);
                    insertAfter = card;
                } else {
                    suiteContainer.appendChild(card);
                }
            });
        }
    }

    function mergeIntoRuntimeMaps(maps) {
        if (!maps) return;
        const { NOISE_PALETTES, JOURNEY_METADATA_MAP, JOURNEY_DESCRIPTIONS, LIB_PRESET_NOISE_MAP } = maps;
        catalog.tracks.forEach(t => {
            if (!t || !t.id) return;
            if (NOISE_PALETTES && t.palette && !NOISE_PALETTES[t.id]) {
                NOISE_PALETTES[t.id] = t.palette;
            }
            if (JOURNEY_DESCRIPTIONS && t.desc && !JOURNEY_DESCRIPTIONS[t.id]) {
                JOURNEY_DESCRIPTIONS[t.id] = t.desc;
            }
        });
        catalog.journeys.forEach(j => {
            if (!j || !j.key) return;
            if (JOURNEY_METADATA_MAP && !JOURNEY_METADATA_MAP[j.key]) {
                JOURNEY_METADATA_MAP[j.key] = {
                    title: j.title || j.key,
                    sub: j.sub || 'Curated Sound Sanctuary · Tailored Notch + 8D Spatial'
                };
            }
            if (JOURNEY_DESCRIPTIONS && j.desc && !JOURNEY_DESCRIPTIONS[j.key]) {
                JOURNEY_DESCRIPTIONS[j.key] = j.desc;
            }
            if (LIB_PRESET_NOISE_MAP && j.noise && !LIB_PRESET_NOISE_MAP[j.key]) {
                LIB_PRESET_NOISE_MAP[j.key] = j.noise;
            }
        });
    }

    root.AURALITE_TRACKS_CATALOG = catalog;
    root.AURALITE_CATALOG_API = {
        getTrack,
        getJourney,
        isSanctuaryTrack,
        isRelaxationPreset,
        usesBinaural,
        getShortLabel,
        getThumb,
        getShortSub,
        getAtmosphere,
        getPreloadConfig,
        injectNoiseOptions,
        injectHomeJourneyCards,
        mergeIntoRuntimeMaps
    };
})(typeof window !== 'undefined' ? window : globalThis);
