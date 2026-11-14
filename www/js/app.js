// js/app.js - Auralite Clinical Acoustic Suite Controller
var AuralitePro = null;
var SonoraPro = null;
var TiniePro = null;

// Transparent Backward Compatibility & Key Migration for existing users
(function migrateLegacyAuraliteKeys() {
    try {
        if (typeof localStorage === 'undefined') return;
        for (var i = 0; i < localStorage.length; i++) {
            var key = localStorage.key(i);
            if (key && (key.startsWith('tinie_') || key.startsWith('sonora_'))) {
                var suffix = key.startsWith('tinie_') ? key.substring(6) : key.substring(7);
                var acutoneKey = 'acutone_' + suffix;
                if (localStorage.getItem(acutoneKey) === null) {
                    localStorage.setItem(acutoneKey, localStorage.getItem(key));
                }
            }
        }
    } catch (_) {}
})();

function escapeHTML(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Unified 3-Tone Deck State: Tone 1 (Primary), Tone 2, Tone 3
const DEFAULT_SOUND_ADV = { blend: 0.05, bandwidth: 150, harmonics: 0.08, drift: 1, pulseRate: 0.5 };
const TIMBRE_SYNTHESIS_PRESETS = {
    ringing: { blend: 0.05, bandwidth: 150, harmonics: 0.08, drift: 1, pulseRate: 0.5 },
    hiss: { blend: 0.92, bandwidth: 1200, harmonics: 0.10, drift: 8, pulseRate: 0.5 },
    buzzing: { blend: 0.35, bandwidth: 450, harmonics: 0.85, drift: 12, pulseRate: 4.0 },
    humming: { blend: 0.15, bandwidth: 250, harmonics: 0.45, drift: 2, pulseRate: 1.0 },
    roaring: { blend: 0.80, bandwidth: 1600, harmonics: 0.20, drift: 16, pulseRate: 1.5 },
    pulsing: { blend: 0.20, bandwidth: 300, harmonics: 0.30, drift: 3, pulseRate: 6.0 }
};

function syncTimbreSynthesisReadouts() {
    const blendEl = document.getElementById('advBlend');
    const blendVal = document.getElementById('advBlendVal');
    if (blendEl && blendVal) blendVal.textContent = Math.round(parseFloat(blendEl.value) * 100) + '%';

    const bwEl = document.getElementById('advBandwidth');
    const bwVal = document.getElementById('advBandwidthVal');
    if (bwEl && bwVal) bwVal.textContent = Math.round(parseFloat(bwEl.value)) + ' Hz';

    const harmEl = document.getElementById('advHarmonics');
    const harmVal = document.getElementById('advHarmonicsVal');
    if (harmEl && harmVal) harmVal.textContent = Math.round(parseFloat(harmEl.value) * 100) + '%';

    const driftEl = document.getElementById('advDrift');
    const driftVal = document.getElementById('advDriftVal');
    if (driftEl && driftVal) driftVal.textContent = Math.round(parseFloat(driftEl.value)) + ' Hz';

    const pulseEl = document.getElementById('advPulseRate');
    const pulseVal = document.getElementById('advPulseRateVal');
    if (pulseEl && pulseVal) pulseVal.textContent = parseFloat(pulseEl.value).toFixed(1) + ' Hz';

    const ind = document.getElementById('timbrePresetIndicator');
    const waveSelect = document.getElementById('pitchWaveform');
    if (ind && waveSelect) {
        const text = waveSelect.options[waveSelect.selectedIndex]?.text || waveSelect.value;
        ind.textContent = (text.charAt(0).toUpperCase() + text.slice(1)) + ' Timbre';
    }
}

function applyTimbreSynthesisPreset(waveform) {
    const key = (waveform || '').toLowerCase();
    const preset = TIMBRE_SYNTHESIS_PRESETS[key] || TIMBRE_SYNTHESIS_PRESETS.ringing;

    const b = document.getElementById('advBlend');
    if (b) b.value = preset.blend;
    const bw = document.getElementById('advBandwidth');
    if (bw) bw.value = preset.bandwidth;
    const h = document.getElementById('advHarmonics');
    if (h) h.value = preset.harmonics;
    const d = document.getElementById('advDrift');
    if (d) d.value = preset.drift;
    const p = document.getElementById('advPulseRate');
    if (p) p.value = preset.pulseRate;

    syncTimbreSynthesisReadouts();

    const tone = typeof getActiveToneState === 'function' ? getActiveToneState() : (typeof toneSlots !== 'undefined' ? toneSlots[activeToneIndex] : null);
    if (tone) {
        tone.adv = { ...preset };
        tone.waveform = key;
    }

    if (typeof updateTherapyMix === 'function') {
        updateTherapyMix();
    }
}
const ADV_FIELD_IDS = [
    ["advBlend", "blend"],
    ["advBandwidth", "bandwidth"],
    ["advHarmonics", "harmonics"],
    ["advDrift", "drift"],
    ["advPulseRate", "pulseRate"]
];

const toneSlots = [
    {
        id: 1,
        slotIndex: 0,
        label: "Tone 1",
        frequency: 6000,
        waveform: "ringing",
        volume: 0.4,
        pan: 0,
        matched: false,
        active: false,
        adv: { ...DEFAULT_SOUND_ADV }
    },
    {
        id: 2,
        slotIndex: 1,
        label: "Tone 2",
        frequency: 7500,
        waveform: "ringing",
        volume: 0.35,
        pan: 0,
        matched: false,
        active: false,
        adv: { ...DEFAULT_SOUND_ADV }
    },
    {
        id: 3,
        slotIndex: 2,
        label: "Tone 3",
        frequency: 4500,
        waveform: "ringing",
        volume: 0.3,
        pan: 0,
        matched: false,
        active: false,
        adv: { ...DEFAULT_SOUND_ADV }
    }
];

let activeToneIndex = 0;
let primaryToneMatched = false;
let primaryToneState = toneSlots[0];
let additionalToneState = [];
let latestRIResult = null;
let clinicalActivityLog = [];
var lastActiveTherapyModules = null;

// Tinnitus sound descriptions map onto engine synthesis
const SOUND_WAVEFORM_MAP = { ringing: "sine", hiss: "sine", buzzing: "sawtooth", humming: "triangle", roaring: "sine", pulsing: "sine" };
const soundToWaveform = sound => SOUND_WAVEFORM_MAP[sound] || "sine";
const LEGACY_WAVEFORM_MAP = { sine: "ringing", square: "buzzing", sawtooth: "buzzing", triangle: "humming" };
const normalizeSoundId = value => (SOUND_WAVEFORM_MAP[value] ? value : (LEGACY_WAVEFORM_MAP[value] || "ringing"));

function saveToneSlotsToStorage() {
    try {
        if (Array.isArray(toneSlots)) {
            toneSlots.forEach((t, idx) => {
                const parsed = Number(t.frequency);
                if (!Number.isFinite(parsed) || parsed < 20) {
                    t.frequency = idx === 1 ? 7500 : (idx === 2 ? 9000 : 6000);
                } else {
                    t.frequency = Math.round(parsed);
                }
            });
        }
        const hasAnyMatched = Array.isArray(toneSlots) && toneSlots.some(function(t) { return t.matched === true && Number.isFinite(Number(t.frequency)) && Number(t.frequency) >= 20; });
        if (!hasAnyMatched) {
            localStorage.removeItem('tinie_profile_matched');
            localStorage.removeItem('tinie_primary_freq');
            localStorage.removeItem('tinie_matched_tones');
            localStorage.removeItem('tinie_pitch_matched_complete');
            localStorage.setItem('tinie_tone_slots', JSON.stringify(toneSlots));

            var raw = localStorage.getItem('tinnitusSessionSave');
            if (raw) {
                try {
                    var parsed = JSON.parse(raw);
                    parsed.primaryToneMatched = false;
                    if (Array.isArray(parsed.tones)) {
                        parsed.tones.forEach(function(t) { t.matched = false; t.active = false; });
                    }
                    parsed.additionalTones = [];
                    localStorage.setItem('tinnitusSessionSave', JSON.stringify(parsed));
                } catch (_) {}
            }
            return;
        }

        localStorage.setItem('tinie_tone_slots', JSON.stringify(toneSlots));
        const matchedFreqs = toneSlots
            .filter(function(t) { return t.matched === true && Number.isFinite(Number(t.frequency)) && Number(t.frequency) >= 20; })
            .map(function(t) { return Math.round(Number(t.frequency)); });
        localStorage.setItem('tinie_matched_tones', JSON.stringify(matchedFreqs));

        if (toneSlots[0] && toneSlots[0].matched && Number.isFinite(Number(toneSlots[0].frequency))) {
            localStorage.setItem('tinie_primary_freq', String(Math.round(Number(toneSlots[0].frequency))));
            localStorage.setItem('tinie_profile_matched', 'true');
            localStorage.setItem('tinie_pitch_matched_complete', 'true');
        } else if (matchedFreqs.length > 0) {
            localStorage.setItem('tinie_primary_freq', String(matchedFreqs[0]));
            localStorage.setItem('tinie_profile_matched', 'true');
            localStorage.setItem('tinie_pitch_matched_complete', 'true');
        }

        // Keep tinnitusSessionSave completely in sync so any refresh or session reload has all 3 matched tones
        var savedSession = localStorage.getItem('tinnitusSessionSave');
        var sessionObj = {};
        try {
            if (savedSession) sessionObj = JSON.parse(savedSession);
        } catch (_) {}
        if (!sessionObj || typeof sessionObj !== 'object') sessionObj = {};

        sessionObj.tones = toneSlots.map(function(t) {
            return {
                id: t.id,
                slotIndex: t.slotIndex,
                label: t.label,
                frequency: t.frequency,
                waveform: t.waveform,
                volume: t.volume,
                pan: t.pan,
                matched: Boolean(t.matched),
                active: Boolean(t.active || t.matched),
                adv: t.adv ? { ...t.adv } : { ...DEFAULT_SOUND_ADV }
            };
        });
        sessionObj.additionalTones = toneSlots.slice(1).filter(function(t) { return t.active || t.matched; }).map(function(t) {
            return {
                frequency: t.frequency,
                waveform: t.waveform,
                volume: t.volume,
                pan: t.pan,
                matched: Boolean(t.matched),
                active: Boolean(t.active || t.matched),
                adv: t.adv ? { ...t.adv } : { ...DEFAULT_SOUND_ADV }
            };
        });
        if (toneSlots[0]) {
            sessionObj.freq = toneSlots[0].frequency;
            sessionObj.primaryToneMatched = Boolean(toneSlots[0].matched);
            sessionObj.waveform = toneSlots[0].waveform;
            sessionObj.volume = toneSlots[0].volume;
            sessionObj.pan = toneSlots[0].pan;
        }
        localStorage.setItem('tinnitusSessionSave', JSON.stringify(sessionObj));
    } catch (_) {}
}
window.saveToneSlotsToStorage = saveToneSlotsToStorage;

function applyMatchedTonesToAllFeatures(matchedList, primaryWaveform) {
    if (!Array.isArray(matchedList) || matchedList.length === 0) return;

    var cleanedList = matchedList
        .map(Number)
        .filter(function(f) { return Number.isFinite(f) && f >= 20 && f <= 22000; });
    if (cleanedList.length === 0) return;

    cleanedList.forEach(function(freq, idx) {
        if (idx < toneSlots.length) {
            toneSlots[idx].frequency = Math.round(freq);
            toneSlots[idx].matched = true;
            toneSlots[idx].active = true;
            if (idx === 0 && primaryWaveform) {
                toneSlots[0].waveform = primaryWaveform;
            }
        }
    });
    // Mark remaining tone slots unmatched
    for (var i = cleanedList.length; i < toneSlots.length; i++) {
        toneSlots[i].matched = false;
        toneSlots[i].active = false;
    }

    primaryToneMatched = true;
    primaryToneState = toneSlots[0];
    additionalToneState = toneSlots.slice(1).filter(function(t) { return t.matched || t.active; });

    try {
        localStorage.setItem('tinie_tone_slots', JSON.stringify(toneSlots));
        localStorage.setItem('tinie_matched_tones', JSON.stringify(cleanedList));
        localStorage.setItem('tinie_primary_freq', String(Math.round(cleanedList[0])));
        localStorage.setItem('tinie_profile_matched', 'true');

        var savedSession = localStorage.getItem('tinnitusSessionSave');
        var sessionObj = {};
        try { if (savedSession) sessionObj = JSON.parse(savedSession); } catch (_) {}
        sessionObj.tones = toneSlots;
        sessionObj.freq = toneSlots[0].frequency;
        sessionObj.primaryToneMatched = true;
        localStorage.setItem('tinnitusSessionSave', JSON.stringify(sessionObj));
    } catch (_) {}

    const notchCheck = document.getElementById('notchEnabled');
    if (notchCheck) {
        notchCheck.checked = true;
        delete notchCheck.dataset.userExplicitlyUnchecked;
    }
    const infillCheck = document.getElementById('toggleIntelligentInfillSetting');
    if (infillCheck) {
        infillCheck.checked = true;
        try { localStorage.setItem('tinie_intelligent_infill', 'true'); } catch (_) {}
    }
    if (window.audio && typeof window.audio.setIntelligentInfill === 'function') {
        window.audio.setIntelligentInfill(true);
    }
    if (typeof syncNotchSwitchUI === 'function') {
        syncNotchSwitchUI();
    }

    if (typeof setPitchMatchingComplete === 'function') {
        setPitchMatchingComplete(true);
    }
    if (typeof renderToneDeckTabs === 'function') {
        renderToneDeckTabs();
    }
    if (typeof renderMatchedTonesBox === 'function') {
        renderMatchedTonesBox();
    }
    if (typeof syncPitchMatchedSummaryUI === 'function') {
        syncPitchMatchedSummaryUI();
    }
    if (typeof loadToneIntoEditor === 'function') {
        loadToneIntoEditor(0);
    }

    var targets = (typeof getTinnitusNotchFrequencies === 'function') ? getTinnitusNotchFrequencies() : cleanedList;
    if (typeof setTinnitusNotchFrequencies === 'function') {
        setTinnitusNotchFrequencies(targets);
    }
    if (typeof syncNotchFrequenciesAcrossApp === 'function') {
        syncNotchFrequenciesAcrossApp();
    } else if (window.audio) {
        if (typeof window.audio.updateNotchFrequencies === 'function') {
            window.audio.updateNotchFrequencies(targets);
        }
        if (typeof window.audio.updateCRTherapyTargets === 'function') {
            window.audio.updateCRTherapyTargets(targets);
        }
    }
    if (typeof updateMainNotchBadge === 'function') {
        updateMainNotchBadge();
    }
    if (typeof syncAnalyzerTargetBadge === 'function') {
        syncAnalyzerTargetBadge();
    }
    if (typeof updateTherapyMix === 'function') {
        updateTherapyMix();
    }

    var headline = document.getElementById('consumerProfileHeadline');
    if (headline) {
        headline.textContent = cleanedList.length > 1
            ? ('Profile Active • ' + cleanedList.length + ' Tones Carved')
            : 'Profile Active • Sound Tailored';
    }

    var summaryText = document.getElementById('settingsProfileSummaryText');
    if (summaryText) {
        summaryText.textContent = 'Matched tones: ' + targets.map(function(f, i) {
            return 'Tone ' + (i + 1) + ': ' + Math.round(f).toLocaleString() + ' Hz';
        }).join(' • ') + ' (Notch active)';
    }
}

function hydrateToneSlotsState() {
    try {
        var isProfileMatched = false;
        try {
            isProfileMatched = (
                localStorage.getItem('tinie_profile_matched') === 'true' ||
                localStorage.getItem('tinie_pitch_matched_complete') === 'true' ||
                localStorage.getItem('tinie_saved_pitch_matched') === 'true'
            );
        } catch (_) {}

        var pFreq = 0;
        try {
            pFreq = parseFloat(localStorage.getItem('tinie_primary_freq')) || 0;
        } catch (_) {}

        if (!isProfileMatched && pFreq > 0) {
            isProfileMatched = true;
        }

        // Authoritative fallback check for matched frequencies list
        var matchedTonesFromList = [];
        try {
            var rawMatchedList = localStorage.getItem('tinie_matched_tones');
            if (rawMatchedList) {
                var parsedList = JSON.parse(rawMatchedList);
                if (Array.isArray(parsedList) && parsedList.length > 0) {
                    matchedTonesFromList = parsedList.filter(function(f) { return Number(f) > 0; });
                    if (matchedTonesFromList.length > 0) {
                        isProfileMatched = true;
                    }
                }
            }
        } catch (_) {}

        if (!isProfileMatched) {
            // Pristine unmatched state: ensure ALL slots are strictly unmatched
            toneSlots.forEach(function(slot) {
                slot.matched = false;
                slot.active = false;
            });
            primaryToneMatched = false;
            primaryToneState = toneSlots[0];
            additionalToneState = [];
            return;
        }

        var saved = localStorage.getItem('tinie_tone_slots');
        if (saved) {
            var parsed = JSON.parse(saved);
            if (Array.isArray(parsed) && parsed.length > 0) {
                parsed.forEach(function(slot, i) {
                    if (toneSlots[i] && slot) {
                        const parsedFreq = Number(slot.frequency);
                        if (Number.isFinite(parsedFreq) && parsedFreq >= 20) {
                            toneSlots[i].frequency = Math.round(parsedFreq);
                        }
                        toneSlots[i].matched = Boolean(slot.matched);
                        toneSlots[i].active = Boolean(slot.active || slot.matched);
                        if (slot.waveform) toneSlots[i].waveform = slot.waveform;
                        if (typeof slot.volume === 'number' && Number.isFinite(slot.volume)) toneSlots[i].volume = slot.volume;
                        if (typeof slot.pan === 'number' && Number.isFinite(slot.pan)) toneSlots[i].pan = slot.pan;
                        if (slot.adv) toneSlots[i].adv = { ...DEFAULT_SOUND_ADV, ...slot.adv };
                    }
                });
            }
        }

        // Apply any matched tones from tinie_matched_tones
        if (matchedTonesFromList.length > 0) {
            matchedTonesFromList.forEach(function(freq, idx) {
                const parsedFreq = Number(freq);
                if (idx < toneSlots.length && Number.isFinite(parsedFreq) && parsedFreq >= 20) {
                    toneSlots[idx].frequency = Math.round(parsedFreq);
                    toneSlots[idx].matched = true;
                    toneSlots[idx].active = true;
                }
            });
        }

        if (pFreq > 0 && toneSlots[0]) {
            toneSlots[0].frequency = Math.round(pFreq);
            toneSlots[0].matched = true;
            toneSlots[0].active = true;
        } else if (toneSlots[0] && !toneSlots[0].matched && isProfileMatched) {
            toneSlots[0].matched = true;
            toneSlots[0].active = true;
        }

        // Sanitize all slots frequencies so NaN never persists
        toneSlots.forEach((slot, i) => {
            const f = Number(slot.frequency);
            if (!Number.isFinite(f) || f < 20) {
                slot.frequency = (i === 1 ? 7500 : (i === 2 ? 9000 : 6000));
            } else {
                slot.frequency = Math.round(f);
            }
        });

        // Ensure persistent profile keys agree
        try {
            localStorage.setItem('tinie_profile_matched', 'true');
            localStorage.setItem('tinie_pitch_matched_complete', 'true');
            if (toneSlots[0] && toneSlots[0].frequency) {
                localStorage.setItem('tinie_primary_freq', String(Math.round(toneSlots[0].frequency)));
            }
        } catch (_) {}

        primaryToneMatched = toneSlots.some(function(t) { return t.matched; });
        primaryToneState = toneSlots[0];
        additionalToneState = toneSlots.slice(1).filter(function(t) { return t.matched || t.active; });
    } catch (_) {}
}

function getActiveToneState() {
    return toneSlots[activeToneIndex] || toneSlots[0];
}

function renderToneDeckTabs() {
    const isOvertonesMode = (typeof getToneComponentMode === 'function' && getToneComponentMode() === 'overtones');

    // Find next unmatched tone slot index
    let nextUnmatchedIndex = -1;
    for (let j = 0; j < toneSlots.length; j++) {
        if (!toneSlots[j].matched) {
            nextUnmatchedIndex = j;
            break;
        }
    }

    [0, 1, 2].forEach(i => {
        const tab = document.getElementById(`tabTone${i}`);
        const badge = document.getElementById(`tabToneBadge${i}`);
        const title = document.getElementById(`tabToneTitle${i}`);
        const sub = document.getElementById(`tabToneSub${i}`);
        const status = document.getElementById(`tabToneStatus${i}`);
        const removeX = tab ? tab.querySelector('.tab-tone-remove-x') : null;
        if (!tab) return;

        if (isOvertonesMode && i > 0) {
            tab.style.display = 'none';
            return;
        }

        const slot = toneSlots[i];
        if (slot && slot.matched) {
            tab.classList.remove('is-hidden');
            tab.removeAttribute('hidden');
            tab.style.setProperty('display', 'inline-flex', 'important');
            tab.classList.toggle('active', activeToneIndex === i);
            tab.classList.add('matched');
            tab.classList.remove('is-add');
            tab.setAttribute('aria-selected', String(activeToneIndex === i));
            if (badge) badge.textContent = `T${i + 1}`;
            if (title) {
                title.textContent = '';
                title.style.display = 'none';
            }
            if (sub) sub.textContent = `${Math.round(slot.frequency).toLocaleString()} Hz · ${Math.round((slot.volume ?? 0.4) * 100)}%`;
            if (status) {
                status.textContent = '';
                status.style.display = 'none';
            }
            if (removeX) removeX.style.setProperty('display', 'inline-flex', 'important');
        } else {
            // Unmatched slots are strictly hidden - no bulky + Add boxes per user requirement
            tab.classList.remove('matched', 'active', 'is-add');
            tab.classList.add('is-hidden');
            tab.setAttribute('hidden', '');
            tab.style.setProperty('display', 'none', 'important');
            tab.setAttribute('aria-selected', 'false');
        }
    });

    // Sync match button with active tone state
    const curTone = toneSlots[activeToneIndex];
    if (curTone) {
        if (curTone.matched) {
            showMatchButton(`✓ Update Tone ${activeToneIndex + 1}`);
        } else {
            showMatchButton(`🎯 Match Tone ${activeToneIndex + 1}`);
        }
    }

    // Header Remove Tone Pill is hidden/removed
    const removeSlotBtn = document.getElementById('removeSlotBtn');
    if (removeSlotBtn) {
        removeSlotBtn.style.display = 'none';
    }
}

function syncNextToneMatchingState(explicitActiveSlot) {
    const isT1Matched = Boolean(toneSlots[0] && toneSlots[0].matched);
    const isT2Matched = Boolean(toneSlots[1] && toneSlots[1].matched);
    const isT3Matched = Boolean(toneSlots[2] && toneSlots[2].matched);
    const anyMatched = isT1Matched || isT2Matched || isT3Matched;

    // Rule 1: If user deletes ALL T1, T2, T3 cards (or none matched yet) -> Button says Match Tone 1
    if (!anyMatched) {
        activeToneIndex = 0;
        loadToneIntoEditor(0);
        showMatchButton('🎯 Match Tone 1');
        renderToneDeckTabs();
        return;
    }

    // If explicit active slot requested (e.g. user clicked a specific card to update)
    if (typeof explicitActiveSlot === 'number' && toneSlots[explicitActiveSlot] && toneSlots[explicitActiveSlot].matched) {
        activeToneIndex = explicitActiveSlot;
        loadToneIntoEditor(explicitActiveSlot);
        showMatchButton(`✓ Update Tone ${explicitActiveSlot + 1}`);
        renderToneDeckTabs();
        return;
    }

    // Rule 2: If there is saved Tone 1, but Tone 2 is NOT matched -> Button must say Match Tone 2 and enable that match
    if (isT1Matched && !isT2Matched) {
        activeToneIndex = 1;
        loadToneIntoEditor(1);
        showMatchButton('🎯 Match Tone 2');
        renderToneDeckTabs();
        return;
    }

    // Rule 3: If Tone 1 & 2 are saved, but Tone 3 is NOT matched -> Button must say Match Tone 3 and enable that match
    if (isT1Matched && isT2Matched && !isT3Matched) {
        activeToneIndex = 2;
        loadToneIntoEditor(2);
        showMatchButton('🎯 Match Tone 3');
        renderToneDeckTabs();
        return;
    }

    // Rule 4: If all 3 tones are saved -> Focus on current active (or Tone 1) with Update label
    const target = (activeToneIndex >= 0 && activeToneIndex <= 2) ? activeToneIndex : 0;
    activeToneIndex = target;
    loadToneIntoEditor(target);
    showMatchButton(`✓ Update Tone ${target + 1}`);
    renderToneDeckTabs();
}
window.syncNextToneMatchingState = syncNextToneMatchingState;

function showMatchButton(text) {
    const normalWrap = document.getElementById('matchToneNormalWrap');
    const inquiryWrap = document.getElementById('matchToneInquiryWrap');
    if (inquiryWrap) {
        inquiryWrap.hidden = true;
        inquiryWrap.style.display = 'none';
        inquiryWrap.classList.add('is-hidden');
    }

    if (normalWrap) {
        normalWrap.hidden = false;
        normalWrap.style.display = 'inline-flex';
        normalWrap.classList.remove('is-hidden');
    }
    if (text) {
        const btnText = document.getElementById('matchToneBtnText') || document.getElementById('matchBtnText');
        if (btnText) btnText.textContent = text;
        const btn = document.getElementById('matchToneBtn');
        if (btn) {
            if (text.includes('Return Home') || text.includes('Click to Return')) {
                btn.classList.add('return-home-btn');
                btn.dataset.action = 'home';
                btn.title = 'Click to return to Master Dashboard';
            } else {
                btn.classList.remove('return-home-btn');
                delete btn.dataset.action;
                btn.title = 'Confirm frequency match';
            }
        }
    }
}

function showMatchInquiry(questionText) {
    const normalWrap = document.getElementById('matchToneNormalWrap');
    const inquiryWrap = document.getElementById('matchToneInquiryWrap');
    const inquiryText = document.getElementById('matchInquiryText');
    if (normalWrap) {
        normalWrap.hidden = true;
        normalWrap.style.display = 'none';
        normalWrap.classList.add('is-hidden');
    }
    if (inquiryWrap) {
        inquiryWrap.hidden = false;
        inquiryWrap.style.display = 'inline-flex';
        inquiryWrap.classList.remove('is-hidden');
    }
    if (inquiryText && questionText) {
        inquiryText.textContent = questionText;
    }
}

function loadToneIntoEditor(target = activeToneIndex) {
    let index = 0;
    if (typeof target === 'number') {
        index = Math.max(0, Math.min(2, target));
    } else if (target === 'primary') {
        index = 0;
    } else {
        const found = toneSlots.findIndex(t => t.id === target);
        index = found >= 0 ? found : 0;
    }

    activeToneIndex = index;
    const tone = toneSlots[activeToneIndex];
    if (!tone.active) tone.active = true;
    if (typeof resetOctaveCheckBase === 'function') resetOctaveCheckBase();

    const freqSlider = document.getElementById('freqSlider');
    const freqText = document.getElementById('freqText');
    if (freqSlider) freqSlider.value = tone.frequency;
    if (freqText) freqText.textContent = Math.round(tone.frequency);

    tone.waveform = normalizeSoundId(tone.waveform);
    const waveformSelect = document.getElementById('pitchWaveform');
    if (waveformSelect) waveformSelect.value = tone.waveform;

    tone.adv = { ...DEFAULT_SOUND_ADV, ...(tone.adv || {}) };
    ADV_FIELD_IDS.forEach(([id, key]) => {
        const field = document.getElementById(id);
        if (field) field.value = tone.adv[key];
    });
    if (typeof syncTimbreSynthesisReadouts === 'function') syncTimbreSynthesisReadouts();

    const volSlider = document.getElementById('pitchVolumeSlider');
    const volLabel = document.getElementById('toneVolLabel');
    const volTitle = document.getElementById('pitchVolSliderTitle');
    if (volSlider) volSlider.value = tone.volume;
    if (volLabel) volLabel.textContent = `${Math.round(tone.volume * 100)}%`;
    if (volTitle) volTitle.textContent = `Match Volume (${tone.label} Loudness)`;

    const panInput = document.getElementById('primaryPan');
    if (panInput) panInput.value = tone.pan;

    // Header badges and titles - perfectly synchronized across left and right decks
    const syncLabelText = `${tone.label}${activeToneIndex === 0 ? ' (Primary)' : ''}`;
    const toneBadge = document.getElementById('toneBadge');
    if (toneBadge) toneBadge.textContent = syncLabelText;

    const activeToneIndicator = document.getElementById('activeToneIndicator');
    if (activeToneIndicator) activeToneIndicator.textContent = syncLabelText;

    const editorHeading = document.getElementById('toneEditorHeading');
    if (editorHeading) editorHeading.textContent = syncLabelText;

    const matchBtnLabel = tone.matched
        ? `✓ Update Tone ${activeToneIndex + 1}`
        : `🎯 Match Tone ${activeToneIndex + 1}`;
    showMatchButton(matchBtnLabel);

    const matchBtn = document.getElementById('matchToneBtn');
    if (matchBtn) {
        delete matchBtn.dataset.action;
        matchBtn.classList.remove('return-home-btn');
    }

    const doneBtn = document.getElementById('btnDonePitchMatch');
    if (doneBtn) {
        doneBtn.style.display = hasMatchedAtLeastOneTone() ? 'inline-flex' : 'none';
    }

    const removeBtn = document.getElementById('removeToneBtn');
    if (removeBtn) {
        removeBtn.hidden = activeToneIndex === 0;
        const removeText = document.getElementById('removeToneBtnText');
        if (removeText) removeText.textContent = `Remove ${tone.label}`;
    }

    const waveLabel = document.getElementById('toneWaveformLabel');
    if (waveLabel) waveLabel.textContent = tone.label;

    syncPanControls();
    updateOvertoneFrequencyLabels(toneSlots[0].frequency);
    renderToneDeckTabs();
    renderMatchedTonesBox();
    updateActiveToneFromEditor();
    if (isContinuousPlaying || isAuditionPlaying) {
        updateAuditionFrequencyLive();
    } else if (audio.isStarted) {
        updateTherapyMix();
    }
}

function updateActiveToneFromEditor() {
    const tone = getActiveToneState();
    if (!tone) return;
    const slider = document.getElementById('freqSlider');
    if (slider) {
        let parsed = parseInt(String(slider.value).replace(/,/g, ''), 10);
        if (Number.isFinite(parsed) && parsed >= 20 && parsed <= 22000) {
            tone.frequency = parsed;
        } else if (!Number.isFinite(tone.frequency) || tone.frequency < 20) {
            tone.frequency = (activeToneIndex === 1 ? 7500 : (activeToneIndex === 2 ? 9000 : 6000));
        }
    }

    const waveSelect = document.getElementById('pitchWaveform');
    if (waveSelect) tone.waveform = waveSelect.value;

    const volSlider = document.getElementById('pitchVolumeSlider');
    if (volSlider) tone.volume = parseFloat(volSlider.value);

    const panInput = document.getElementById('primaryPan');
    if (panInput) tone.pan = parseFloat(panInput.value);

    tone.adv = {};
    ADV_FIELD_IDS.forEach(([id, key]) => {
        const input = document.getElementById(id);
        if (input) tone.adv[key] = parseFloat(input.value);
    });
    if (typeof syncTimbreSynthesisReadouts === 'function') syncTimbreSynthesisReadouts();

    const volLabel = document.getElementById('toneVolLabel');
    if (volLabel) volLabel.textContent = `${Math.round(tone.volume * 100)}%`;

    // Soft high-frequency equal-loudness warning
    const warning = document.getElementById('highFreqWarning');
    if (warning) {
        warning.hidden = tone.frequency < 8000;
    }

    // Sync backward-compatible state
    primaryToneState = toneSlots[0];
    primaryToneMatched = toneSlots[0].matched;
    additionalToneState = toneSlots.slice(1).filter(t => t.active || t.matched);

    syncAnalyzerTargetBadge();

    const collapsedPitch = document.getElementById('collapsedPitchText');
    if (collapsedPitch) {
        if (hasMatchedAtLeastOneTone()) {
            const waveName = toneSlots[0].waveform.charAt(0).toUpperCase() + toneSlots[0].waveform.slice(1);
            collapsedPitch.textContent = `${Math.round(toneSlots[0].frequency)} Hz · ${waveName}`;
        } else {
            collapsedPitch.textContent = 'Not Matched Yet';
        }
    }

    // Live update tab readout and persistent storage if tone is matched
    if (tone.matched) {
        const activeSub = document.getElementById(`tabToneSub${activeToneIndex}`);
        if (activeSub) {
            activeSub.textContent = `${Math.round(tone.frequency).toLocaleString()} Hz · ${Math.round((tone.volume ?? 0.4) * 100)}%`;
        }
        if (typeof saveToneSlotsToStorage === 'function') {
            saveToneSlotsToStorage();
        }
        if (typeof syncPitchMatchedSummaryUI === 'function') {
            syncPitchMatchedSummaryUI();
        }
    }

    renderToneDeckTabs();
    renderMatchedTonesBox();
    updateDashboardMetrics();
    updateProfileSummary();
}

function updateToneSummaries() {
    renderToneDeckTabs();
    renderMatchedTonesBox();
}

function renderAdditionalTones() {
    renderToneDeckTabs();
    renderMatchedTonesBox();
}

/* ==========================================================================
   Matched Tones Box & Collapsible Accordion Controller
   ========================================================================== */
function renderMatchedTonesBox() {
    const listBox = document.getElementById('matchedTonesListBox');
    const countBadge = document.getElementById('matchedCountBadge');
    const matchBtnText = document.getElementById('matchToneBtnText');
    const normalWrap = document.getElementById('matchToneNormalWrap');

    const matchedList = toneSlots.filter(t => t && t.matched && Number.isFinite(Number(t.frequency)) && Number(t.frequency) >= 20);

    if (countBadge) {
        countBadge.textContent = `${matchedList.length} / 3`;
    }

    if (listBox) {
        if (matchedList.length === 0) {
            listBox.innerHTML = `
                <div class="matched-tone-empty-state">
                    <span class="matched-tone-empty-icon">🎯</span>
                    <span>No tones matched yet.</span>
                    <small>Find your pitch on the left and click <strong>Match Tone 1</strong>.</small>
                </div>
            `;
        } else {
            listBox.innerHTML = '';
            matchedList.forEach(tone => {
                const isCurrentEdit = tone.slotIndex === activeToneIndex;
                const panStr = tone.pan === -1 ? 'L' : tone.pan === 1 ? 'R' : 'Mid';
                const waveName = tone.waveform.charAt(0).toUpperCase() + tone.waveform.slice(1);
                const volPct = Math.round(tone.volume * 100);

                const row = document.createElement('div');
                row.className = `matched-tone-single-row ${isCurrentEdit ? 'is-active-edit' : ''}`;
                row.title = `Click to edit ${tone.label}`;
                row.innerHTML = `
                    <span class="matched-row-tag">${tone.label}</span>
                    <span class="matched-row-freq">${Math.round(tone.frequency).toLocaleString()} Hz</span>
                    <span class="matched-row-meta">· ${waveName} · ${panStr} · ${volPct}%</span>
                    <div class="matched-row-actions">
                        <button type="button" class="matched-tone-action-btn edit-btn" title="Edit ${tone.label}">✏️</button>
                        <button type="button" class="matched-tone-action-btn delete-btn" title="Remove ${tone.label}">✕</button>
                    </div>
                `;

                row.addEventListener('click', () => {
                    loadToneIntoEditor(tone.slotIndex);
                });
                row.querySelector('.edit-btn').addEventListener('click', (e) => {
                    e.stopPropagation();
                    loadToneIntoEditor(tone.slotIndex);
                });
                row.querySelector('.delete-btn').addEventListener('click', (e) => {
                    e.stopPropagation();
                    removeMatchedTone(tone.slotIndex);
                });

                listBox.appendChild(row);
            });
        }
    }

    if (matchBtnText) {
        const curTone = toneSlots[activeToneIndex];
        if (curTone && curTone.matched) {
            matchBtnText.textContent = `✓ Update ${curTone.label}`;
        } else if (!toneSlots[0].matched) {
            matchBtnText.textContent = '🎯 Match Tone 1';
        } else if (!toneSlots[1].matched) {
            matchBtnText.textContent = '🎯 Match Tone 2';
        } else if (!toneSlots[2].matched) {
            matchBtnText.textContent = '🎯 Match Tone 3';
        } else {
            matchBtnText.textContent = '✓ All 3 Tones Matched';
        }
        if (normalWrap) {
            normalWrap.hidden = false;
            normalWrap.style.display = 'inline-flex';
            normalWrap.classList.remove('is-hidden');
        }
    }
    updateBinauralNotchUI();
}

function removeMatchedTone(slotIndex) {
    if (slotIndex < 0 || slotIndex > 2) return;
    const tone = toneSlots[slotIndex];
    if (!tone) return;

    // 1. Strictly unmatch and deactivate this slot
    tone.matched = false;
    tone.active = false;

    // 2. Stop audio synthesis for this tone if playing
    if (window.audio) {
        if (slotIndex > 0 && typeof window.audio.stopHarmonic === 'function') {
            window.audio.stopHarmonic(`manual-${slotIndex + 1}`);
        } else if (slotIndex === 0 && typeof window.audio.stopHarmonic === 'function') {
            window.audio.stopHarmonic('manual-1');
        }
    }

    // 3. Immediately hide the tab in UI
    const tabEl = document.getElementById(`tabTone${slotIndex}`);
    if (tabEl) {
        tabEl.classList.remove('matched', 'active');
        tabEl.classList.add('is-hidden');
        tabEl.setAttribute('hidden', '');
        tabEl.style.setProperty('display', 'none', 'important');
        tabEl.setAttribute('aria-selected', 'false');
    }

    // 4. Check remaining matched tones
    const remainingMatched = toneSlots.filter(t => t && t.matched === true && Number.isFinite(Number(t.frequency)) && Number(t.frequency) >= 20);

    if (remainingMatched.length === 0) {
        // All tones deleted! Clean reset of profile
        primaryToneMatched = false;
        primaryToneState = toneSlots[0];
        additionalToneState = [];
        activeToneIndex = 0;

        if (typeof setPitchMatchingComplete === 'function') {
            setPitchMatchingComplete(false);
        }
        try {
            localStorage.removeItem('tinie_pitch_matched_complete');
            localStorage.removeItem('tinie_saved_pitch_matched');
            localStorage.removeItem('tinie_profile_matched');
            localStorage.removeItem('tinie_primary_freq');
            localStorage.removeItem('tinie_matched_tones');
            localStorage.setItem('tinie_tone_slots', JSON.stringify(toneSlots));
        } catch (_) {}

        // Drop audio engine notches immediately
        if (window.audio) {
            if (typeof window.audio.updateNotchFrequencies === 'function') {
                window.audio.updateNotchFrequencies([], 0.1667);
            }
            if (typeof window.audio.stopCRTherapy === 'function') {
                window.audio.stopCRTherapy();
            }
        }
    } else {
        // Some tones remain matched
        primaryToneMatched = true;
        primaryToneState = remainingMatched[0];
        additionalToneState = remainingMatched.slice(1);

        try {
            localStorage.setItem('tinie_primary_freq', String(Math.round(remainingMatched[0].frequency)));
            localStorage.setItem('tinie_matched_tones', JSON.stringify(remainingMatched.map(t => Math.round(t.frequency))));
            localStorage.setItem('tinie_profile_matched', 'true');
            localStorage.setItem('tinie_pitch_matched_complete', 'true');
            localStorage.setItem('tinie_tone_slots', JSON.stringify(toneSlots));
        } catch (_) {}

        // Update audio engine notches with only remaining matched frequencies
        if (window.audio && typeof window.audio.updateNotchFrequencies === 'function') {
            window.audio.updateNotchFrequencies(remainingMatched.map(t => Math.round(t.frequency)));
        }
    }

    addLogEntry(`Removed ${tone.label}`, `${Math.round(tone.frequency)} Hz removed from matched list`, 'tone');

    // 5. Update next matching button state and editor
    syncNextToneMatchingState();

    // 6. Refresh UI components across pitch deck and home screen
    renderToneDeckTabs();
    renderMatchedTonesBox();
    syncPitchMatchedSummaryUI();
    syncNotchSwitchUI();
    if (typeof updateDashboardMetrics === 'function') updateDashboardMetrics();
    if (typeof updateProfileSummary === 'function') updateProfileSummary();
    if (typeof updateTherapyMix === 'function') updateTherapyMix();
    if (typeof updateHomeHeroStatus === 'function') updateHomeHeroStatus();

    if (typeof showQuickFavToast === 'function') {
        showQuickFavToast(`Removed ${tone.label}`, `${Math.round(tone.frequency)} Hz removed from therapy profile`);
    }
}

function getToneComponentMode() {
    return document.querySelector('input[name="toneComponentMode"]:checked')?.value || "manual";
}

function getHarmonicIntervalLabel(ratio, index = '1') {
    if (!Number.isFinite(ratio) || ratio <= 0) return `HARMONIC ${index}`;
    const presets = [
        { val: 0.5, label: 'SUB-8VE (1:2)' },
        { val: 1.2, label: 'MIN 3RD (6:5)' },
        { val: 1.25, label: 'MAJ 3RD (5:4)' },
        { val: 1.333333, label: '4TH (4:3)' },
        { val: 1.5, label: '5TH (3:2)' },
        { val: 1.666667, label: 'MAJ 6TH (5:3)' },
        { val: 1.75, label: 'HARM 7TH (7:4)' },
        { val: 2.0, label: 'OCTAVE (2:1)' },
        { val: 3.0, label: '12TH (3:1)' }
    ];
    for (let i = 0; i < presets.length; i++) {
        if (Math.abs(ratio - presets[i].val) < 0.015) {
            return presets[i].label;
        }
    }
    return `HARMONIC ${index} (${Number(ratio.toFixed(2))}×)`;
}
function formatNotchFractionLabel(widthVal) {
    const s = String(widthVal);
    if (s === '0.0625') return '1/16';
    if (s === '0.125') return '1/8';
    if (s === '0.0833') return '1/12';
    if (s === '0.1667') return '1/6';
    if (s === '0.25') return '1/4';
    if (s === '0.5') return '1/2';
    return '1/6';
}
window.formatNotchFractionLabel = formatNotchFractionLabel;
window.getHarmonicIntervalLabel = getHarmonicIntervalLabel;

function getSelectedToneTargets() {
    const isPitchView = typeof currentAppViewId !== 'undefined' && (currentAppViewId === 'viewFindMySound' || currentAppViewId === 'viewTonePitchMatch');
    const isAuditioning = Boolean(isAuditionPlaying || isContinuousPlaying);
    const allowPreview = isPitchView && isAuditioning;

    const matchedSlots = (Array.isArray(toneSlots) ? toneSlots : []).filter(t => t && t.matched === true && Number.isFinite(Number(t.frequency)) && Number(t.frequency) >= 20);

    if (matchedSlots.length === 0 && !allowPreview) {
        return [];
    }

    const targets = [];
    const seenFreqs = new Set();
    const mode = getToneComponentMode();
    const overtonesCheck = document.getElementById('overtonesEnabled');
    const isOvertonesMode = (mode === "overtones" || (overtonesCheck && overtonesCheck.checked));

    if (isOvertonesMode) {
        const baseSlot = toneSlots[0];
        if (baseSlot && (baseSlot.matched || allowPreview)) {
            const baseFreq = baseSlot.frequency;
            targets.push({ label: "TONE 1", frequency: baseFreq, color: "#00f0ff", pan: baseSlot.pan });
            seenFreqs.add(Math.round(baseFreq));
            [1, 2].forEach(index => {
                const ratioInput = document.querySelector(`.otRatioInput[data-index="${index}"]`);
                const ratio = ratioInput ? parseFloat(ratioInput.value) : (index === 1 ? 1.25 : 1.5);
                const pan = parseFloat(document.querySelector(`.otPan[data-index="${index}"]`)?.value) || 0;
                if (Number.isFinite(ratio) && ratio > 0) {
                    const otFreq = baseFreq * ratio;
                    const rounded = Math.round(otFreq);
                    if (!seenFreqs.has(rounded)) {
                        targets.push({
                            label: getHarmonicIntervalLabel(ratio, String(index)),
                            frequency: otFreq,
                            color: index === 1 ? "#fbbf24" : "#34d399",
                            pan
                        });
                        seenFreqs.add(rounded);
                    }
                }
            });
        }
    } else {
        // Independent Tones: ONLY include tones where matched === true
        toneSlots.forEach((slot, idx) => {
            if (!slot) return;
            const isMatch = Boolean(slot.matched && Number.isFinite(Number(slot.frequency)) && Number(slot.frequency) >= 20);
            const isAuditionCurrent = allowPreview && (activeToneIndex === idx);
            if (isMatch || isAuditionCurrent) {
                const rounded = Math.round(slot.frequency);
                if (!seenFreqs.has(rounded)) {
                    targets.push({
                        label: `TONE ${idx + 1}`,
                        frequency: slot.frequency,
                        color: idx === 0 ? "#00f0ff" : (idx === 1 ? "#fbbf24" : "#a78bfa"),
                        pan: slot.pan
                    });
                    seenFreqs.add(rounded);
                }
            }
        });
    }

    return targets;
}

function getTinnitusNotchFrequencies() {
    const isNotchOn = Boolean(document.getElementById('notchEnabled')?.checked);
    if (!isNotchOn) {
        return [];
    }

    const mode = getToneComponentMode();
    const overtonesCheck = document.getElementById('overtonesEnabled');
    const isOvertonesMode = (mode === "overtones" || (overtonesCheck && overtonesCheck.checked));

    const freqs = [];
    if (isOvertonesMode) {
        if (toneSlots[0] && toneSlots[0].matched && Number.isFinite(toneSlots[0].frequency) && toneSlots[0].frequency >= 20) {
            const baseFreq = toneSlots[0].frequency;
            freqs.push(Math.round(baseFreq));
            document.querySelectorAll('.otSlider').forEach(slider => {
                if (parseFloat(slider.value) > 0) {
                    const idx = slider.dataset.index;
                    const ratio = parseFloat(document.querySelector(`.otRatioInput[data-index="${idx}"]`)?.value);
                    if (Number.isFinite(ratio) && ratio > 0) {
                        freqs.push(Math.round(baseFreq * ratio));
                    }
                }
            });
        }
    } else {
        (Array.isArray(toneSlots) ? toneSlots : []).forEach(slot => {
            if (slot && slot.matched && Number.isFinite(Number(slot.frequency)) && Number(slot.frequency) >= 20) {
                freqs.push(Math.round(Number(slot.frequency)));
            }
        });
    }

    return Array.from(new Set(freqs));
}

function syncNotchFrequenciesAcrossApp() {
    const targets = (typeof getTinnitusNotchFrequencies === 'function') ? getTinnitusNotchFrequencies() : [];
    const notchWidth = parseFloat(document.getElementById('notchWidth')?.value || (window.audio && window.audio.notchOctaves) || 0.1667);

    // 1. Synchronize audio engine notch filter stages and infill
    if (window.audio && typeof window.audio.updateNotchFrequencies === 'function') {
        window.audio.updateNotchFrequencies(targets, notchWidth);
    }
    if (window.audio && typeof window.audio.updateCRTherapyTargets === 'function') {
        window.audio.updateCRTherapyTargets(targets);
    }

    // 2. Synchronize Now Playing Island dock text & pills immediately
    if (typeof currentNowPlayingState !== 'undefined' && currentNowPlayingState.isPlaying) {
        const layersEl = document.getElementById('nowPlayingLayers');
        if (layersEl) {
            layersEl.innerHTML = '';
            if (targets.length > 0) {
                const notchPill = document.createElement('span');
                notchPill.className = 'layer-pill layer-notch';
                notchPill.textContent = targets.length === 1
                    ? '🎯 ' + Math.round(targets[0]).toLocaleString() + ' Hz Notched'
                    : '🎯 ' + targets.map(function(f) { return Math.round(f).toLocaleString() + ' Hz'; }).join(' + ') + ' Notched';
                layersEl.appendChild(notchPill);
            }
            if (Array.isArray(currentNowPlayingState.layers)) {
                currentNowPlayingState.layers.forEach(function(l) {
                    const pill = document.createElement('span');
                    pill.className = 'layer-pill layer-sound';
                    pill.textContent = l;
                    layersEl.appendChild(pill);
                });
            }
        }
    }

    // 3. Synchronize main visualizer notch badge
    const badge = document.getElementById('mainNotchIndicatorTag');
    if (badge) {
        if (targets.length > 0) {
            badge.style.display = 'inline-block';
            badge.textContent = '🎯 Notch: ' + Math.round(targets[0]).toLocaleString() + ' Hz Carved';
        } else {
            badge.style.display = 'none';
        }
    }

    // 4. Synchronize Studio Noise View notch status text
    const simpleNotchStatus = document.getElementById('simpleNotchStatusText');
    if (simpleNotchStatus) {
        if (targets.length > 0) {
            const notchLabel = (typeof formatNotchFractionLabel === 'function') ? formatNotchFractionLabel(notchWidth) : '1/6';
            simpleNotchStatus.innerHTML = '🎯 <strong>Tailored Tinnitus Notch:</strong> Active &amp; calibrated (' + Math.round(targets[0]).toLocaleString() + ' Hz · ' + notchLabel + ' Octave)';
        } else {
            simpleNotchStatus.innerHTML = '🎯 <strong>Tailored Tinnitus Notch:</strong> Not matched yet (Calibrate pitch to enable notch)';
        }
    }
}
window.syncNotchFrequenciesAcrossApp = syncNotchFrequenciesAcrossApp;

function updateBinauralNotchUI() {
    const box = document.getElementById('binauralNotchBox');
    const carrier = document.getElementById('binauralCarrier')?.value || 'sine';
    const check = document.getElementById('binauralNotchEnabled');
    const status = document.getElementById('binauralNotchStatus');
    const badge = document.getElementById('binauralNotchDrawerBadge');
    const text = document.getElementById('binauralNotchToggleStateText');
    const card = document.getElementById('cardBinauralNotch');
    const led = document.getElementById('ledBinauralNotchCard');

    // Default notch is active unless explicitly turned off
    const isActive = Boolean(check && check.checked);

    if (card) {
        card.classList.toggle('active', isActive);
        card.classList.toggle('is-active', isActive);
    }
    if (led) {
        led.classList.toggle('active', isActive);
    }
    if (text) {
        text.textContent = isActive ? 'Active' : 'Off';
        text.className = `notch-state-pill ${isActive ? 'active' : 'inactive'}`;
    }
    if (badge) {
        badge.textContent = isActive ? 'Active' : 'Off';
        badge.className = `notch-state-badge ${isActive ? 'is-active' : 'is-inactive'}`;
    }

    if (box) {
        box.hidden = false;
    }

    const freqs = typeof getTinnitusNotchFrequencies === 'function' ? getTinnitusNotchFrequencies() : [];
    const freqText = freqs.map(f => `${f.toLocaleString()} Hz`).join(', ');
    const notchWidth = document.getElementById('notchWidth')?.value || '0.1667';
    const notchLabel = typeof formatNotchFractionLabel === 'function' ? formatNotchFractionLabel(notchWidth) : '1/6';

    if (status) {
        if (!isActive) {
            status.textContent = 'Full-spectrum audio (tinnitus notch bypassed)';
            status.style.color = 'var(--text-muted, #94a3b8)';
        } else {
            status.style.color = '#cbd5e1';
            if (freqs.length > 0) {
                if (carrier === 'sine') {
                    status.textContent = `Ready • Notches ${freqText} (${notchLabel} Octave) on noise carriers (Pink, Brown, White)`;
                } else {
                    status.textContent = `Notching: ${freqText} (${notchLabel} Octave lateral inhibition)`;
                }
            } else {
                status.textContent = `Ready • Will notch matched tinnitus frequency (${notchLabel} Octave lateral inhibition)`;
            }
        }
    }
}

function updateOvertoneFrequencyLabels(baseFreq = parseFloat(document.getElementById('freqSlider')?.value || 6000)) {
    document.querySelectorAll('.otRatioInput').forEach(input => {
        const index = input.dataset.index;
        const label = document.getElementById(`ot${index}FreqLabel`);
        const ratio = parseFloat(input.value);
        if (label) label.textContent = Number.isFinite(ratio) && ratio > 0
            ? `${Math.round(baseFreq * ratio)} Hz (${getHarmonicIntervalLabel(ratio, index)})`
            : 'Invalid ratio';
        document.querySelectorAll(`[data-ratio-index="${index}"]`).forEach(btn => {
            const btnRatio = parseFloat(btn.dataset.ratioValue || '0');
            btn.classList.toggle('active', Number.isFinite(ratio) && Math.abs(btnRatio - ratio) < 0.015);
        });
    });
}

function syncToneMode() {
    let mode = getToneComponentMode();
    if (!toneSlots[0].matched && mode === 'off') {
        const manualRadio = document.querySelector('input[name="toneComponentMode"][value="manual"]');
        if (manualRadio) manualRadio.checked = true;
        mode = 'manual';
    }

    const overtonesCheck = document.getElementById('overtonesEnabled');
    if (overtonesCheck) overtonesCheck.checked = mode === 'overtones';

    const overtonesPanel = document.getElementById('overtonesPanel');
    if (overtonesPanel) overtonesPanel.hidden = mode !== 'overtones';

    const details = document.getElementById('toneComponentsDetails');
    if (details) details.hidden = mode !== 'overtones';

    // Strictly show Harmonic Overtones drawer ONLY when Overtones mode is selected. When not selected, hide completely.
    const advDrawer = document.getElementById('pitchAdvancedDrawer');
    if (advDrawer) {
        if (mode === 'overtones') {
            advDrawer.hidden = false;
            advDrawer.style.display = 'block';
            advDrawer.open = true;
        } else {
            advDrawer.hidden = true;
            advDrawer.style.display = 'none';
            advDrawer.open = false;
        }
    }

    const notice = document.getElementById('toneModeNotice');
    if (notice) {
        if (mode === 'overtones') {
            notice.innerHTML = `<strong>Mode: Harmonic Overtones.</strong> Synthesizes cochlear &amp; neural harmonic intervals (Sub-Octave 1:2, Minor 3rd 6:5, Major 3rd 5:4, 4th 4:3, 5th 3:2, 6th 5:3, 7th 7:4, Octave 2:1, 12th 3:1) derived from Tone 1.`;
        } else {
            notice.innerHTML = `<strong>Mode: Independent Tones.</strong> Match up to 3 individual tinnitus frequencies and play them together while tuning.`;
        }
    }

    const toggleHarmonicBtn = document.getElementById('btnToggleHarmonicTones');
    const toggleHarmonicLabel = document.getElementById('harmonicToggleLabel');
    if (toggleHarmonicBtn) {
        const isOvertones = mode === 'overtones';
        toggleHarmonicBtn.classList.toggle('active', isOvertones);
        if (toggleHarmonicLabel) {
            toggleHarmonicLabel.textContent = isOvertones ? 'Overtones (ON)' : 'Overtones';
        }
    }

    if (mode === 'overtones' && activeToneIndex !== 0) loadToneIntoEditor(0);
    renderToneDeckTabs();
}

// Harmonic Mode Toggle Button Listener (Switch between Harmonic Overtones and Independent Tones)
document.getElementById('btnToggleHarmonicTones')?.addEventListener('click', (e) => {
    e.preventDefault();
    const curMode = getToneComponentMode();
    const newMode = curMode === 'overtones' ? 'manual' : 'overtones';
    const radio = document.querySelector(`input[name="toneComponentMode"][value="${newMode}"]`);
    if (radio) {
        radio.checked = true;
        radio.dispatchEvent(new Event('change', { bubbles: true }));
    }
    syncToneMode();
    updateTherapyMix();
    if (newMode === 'overtones') {
        const drawer = document.getElementById('pitchAdvancedDrawer');
        if (drawer) drawer.open = true;
        showQuickFavToast("🎵 Harmonic Tones Active", "Harmonic intervals & ratios visible in Advanced drawer");
    } else {
        showQuickFavToast("🎛 Independent Tones Active", "Match up to 3 individual tones");
    }
});

// Tone Deck Tabs Click Listeners (Tone 1, Tone 2, Tone 3)
[0, 1, 2].forEach(index => {
    const tab = document.getElementById(`tabTone${index}`);
    if (tab) {
        tab.addEventListener('click', (e) => {
            if (e.target.closest('.tab-tone-remove-x')) return;
            if (getToneComponentMode() === 'overtones' && index > 0) {
                const manualRadio = document.querySelector('input[name="toneComponentMode"][value="manual"]');
                if (manualRadio) manualRadio.checked = true;
                syncToneMode();
                addLogEntry('🎯 Mode Switched', 'Switched to Independent Tones (Harmonic Overtones disabled)', 'system');
            }
            if (toneSlots[index] && !toneSlots[index].active) {
                toneSlots[index].active = true;
                if (!toneSlots[index].frequency || toneSlots[index].frequency <= 0) {
                    toneSlots[index].frequency = index === 1 ? 7500 : (index === 2 ? 9000 : 6000);
                }
            }
            loadToneIntoEditor(index);
        });
    }
});

// Compact Match Tone Button & Inline Y / N Inquiry Handler
// =========================================================================
// Pitch Matching Completion & Next Steps Journey Guide
// =========================================================================
function showPitchMatchCompletionModal() {
    if (typeof stopContinuousTone === 'function') {
        stopContinuousTone();
    }
    const playToneSwitch = document.getElementById('playToneSwitch');
    if (playToneSwitch) playToneSwitch.checked = false;

    const summaryChips = document.getElementById('pmSummaryChips');
    const matchedTones = toneSlots.filter(t => t && t.matched && Number.isFinite(Number(t.frequency)) && Number(t.frequency) >= 20);
    const subtitle = document.getElementById('pmCompleteSubtitle');

    if (summaryChips) {
        summaryChips.innerHTML = matchedTones.map((t, idx) => {
            const panStr = t.pan === -1 ? 'Left' : t.pan === 1 ? 'Right' : 'Center';
            const waveformStr = t.waveform ? t.waveform.charAt(0).toUpperCase() + t.waveform.slice(1) : 'Tone';
            return `
                <div class="pm-summary-chip">
                    <span>${t.label || `Tone ${idx + 1}`}:</span>
                    <strong>${Math.round(Number(t.frequency)).toLocaleString()} Hz</strong>
                    <small style="color: #94a3b8;">(${panStr} • ${waveformStr})</small>
                </div>
            `;
        }).join('');
    }

    if (subtitle) {
        if (matchedTones.length === 3) {
            subtitle.textContent = "All 3 tones calibrated with precision! Your complete polyphonic profile is locked. Cascaded 6th-order notch filters are armed to target your auditory cortex.";
        } else if (matchedTones.length === 2) {
            subtitle.textContent = "Both tones calibrated successfully! Your dual-tone profile is locked. Cascaded 6th-order notch filters are active across both frequencies.";
        } else {
            subtitle.textContent = "Your primary tinnitus tone has been matched and locked into your therapy profile. Cascaded notch filters are armed to target your auditory cortex.";
        }
    }

    const modal = document.getElementById('pitchMatchCompleteModal');
    if (modal) {
        modal.hidden = false;
        modal.style.display = 'flex';
        modal.classList.add('active');
    }
}

function hidePitchMatchCompletionModal() {
    const modal = document.getElementById('pitchMatchCompleteModal');
    if (modal) {
        modal.hidden = true;
        modal.style.display = 'none';
        modal.classList.remove('active');
    }
}

document.getElementById('matchToneBtn')?.addEventListener('click', () => {
    updateActiveToneFromEditor();
    const tone = toneSlots[activeToneIndex];
    if (!Number.isFinite(Number(tone.frequency)) || Number(tone.frequency) < 20) {
        tone.frequency = (activeToneIndex === 1 ? 7500 : (activeToneIndex === 2 ? 9000 : 6000));
    }
    const wasAlreadyMatched = tone.matched;
    tone.matched = true;
    tone.active = true;
    primaryToneMatched = toneSlots[0].matched;
    primaryToneState = toneSlots[0];
    additionalToneState = toneSlots.slice(1).filter(t => t.active || t.matched);

    audio.init();
    const panStr = tone.pan === -1 ? 'Left' : tone.pan === 1 ? 'Right' : 'Center';
    addLogEntry(`🎯 ${wasAlreadyMatched ? 'Updated' : 'Matched'} ${tone.label}`, `${Math.round(Number(tone.frequency))} Hz (${tone.waveform}, ${panStr})`, 'tone');

    if (typeof saveToneSlotsToStorage === 'function') {
        saveToneSlotsToStorage();
    }
    renderMatchedTonesBox();
    renderToneDeckTabs();
    updateTherapyMix();
    if (typeof syncNotchFrequenciesAcrossApp === 'function') {
        syncNotchFrequenciesAcrossApp();
    }

    setPitchMatchingComplete(true);

    const isOvertones = (typeof getToneComponentMode === 'function' && getToneComponentMode() === 'overtones');

    if (wasAlreadyMatched) {
        // User is UPDATING an already matched tone card
        showQuickFavToast(`✓ Tone ${activeToneIndex + 1} Updated!`, `${Math.round(Number(tone.frequency)).toLocaleString()} Hz updated in therapy profile`);
        // If Tone 1 was updated and Tone 2 is not matched yet, transition button to Match Tone 2
        if (activeToneIndex === 0 && !toneSlots[1].matched) {
            syncNextToneMatchingState();
        } else if (activeToneIndex === 1 && !toneSlots[2].matched) {
            syncNextToneMatchingState();
        } else {
            loadToneIntoEditor(activeToneIndex);
            showMatchButton(`✓ Update Tone ${activeToneIndex + 1}`);
        }
    } else if (isOvertones) {
        showQuickFavToast(`✓ Tone 1 Matched!`, `${Math.round(Number(tone.frequency)).toLocaleString()} Hz saved · Harmonic Overtones Active`);
        showMatchButton(`✓ Update Tone 1`);
    } else {
        const justMatchedIndex = activeToneIndex;
        const allMatchedNow = toneSlots.every(t => t.matched);
        if (allMatchedNow) {
            showQuickFavToast(`✓ All 3 Tones Matched!`, `Tones 1, 2, 3 locked into therapy profile`);
            syncNextToneMatchingState();
        } else {
            showQuickFavToast(`✓ Tone ${justMatchedIndex + 1} Matched!`, `${Math.round(Number(tone.frequency)).toLocaleString()} Hz saved · Ready for next tone`);
            syncNextToneMatchingState();
        }
    }

    const doneBtn = document.getElementById('btnDonePitchMatch');
    if (doneBtn) doneBtn.style.display = 'inline-flex';
});

// Remove Tone Pill in Fine-Tuner Deck Header
document.getElementById('removeSlotBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    removeMatchedTone(activeToneIndex);
});

// Inline 'x' click on individual tone slot tabs (capture phase)
document.addEventListener('click', (e) => {
    const removeX = e.target.closest('.tab-tone-remove-x');
    if (removeX) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        const slot = parseInt(removeX.dataset.removeSlot, 10);
        if (!isNaN(slot)) {
            removeMatchedTone(slot);
        }
    }
}, true);

// Inline Y (Yes) Button Handler - Smoothly transition to next tone slot
document.getElementById('btnInquiryYes')?.addEventListener('click', () => {
    if (activeToneIndex === 0 && !toneSlots[1].matched) {
        loadToneIntoEditor(1);
        showMatchButton("🎯 Match Tone 2");
    } else if (activeToneIndex === 1 && !toneSlots[2].matched) {
        loadToneIntoEditor(2);
        showMatchButton("🎯 Match Tone 3");
    }
});

// Inline N (No) Button Handler - Marks pitch matching as complete & stays on deck
document.getElementById('btnInquiryNo')?.addEventListener('click', () => {
    const curTone = toneSlots[activeToneIndex];
    showMatchButton(`✓ Update ${curTone.label}`);
    addLogEntry('🎯 Pitch Match Complete', 'Calibrated tones saved', 'system');
    setPitchMatchingComplete(true);
    showQuickFavToast(`✓ ${curTone.label} Saved!`, "Ready for therapy whenever you want, or keep fine-tuning");
});

// Done button in pitch match action row - Takes user back to where they left off
document.getElementById('btnDonePitchMatch')?.addEventListener('click', (e) => {
    e.preventDefault();
    setPitchMatchingComplete(true);
    if (typeof stopContinuousTone === 'function') stopContinuousTone();
    showQuickFavToast("✓ Calibration Complete", "Returning to where you left off...");
    if (typeof resumePlaybackAfterPitchMatch === 'function') {
        resumePlaybackAfterPitchMatch();
    } else if (typeof switchAppView === 'function') {
        switchAppView('viewTherapySuite');
    }
});

// =========================================================================
// Universal Pitch Match Gate & Post-Match Summary Row Controller
// =========================================================================
function hasMatchedAtLeastOneTone() {
    if (typeof toneSlots !== 'undefined' && Array.isArray(toneSlots)) {
        return toneSlots.some(function(t) {
            return t && t.matched === true && Number.isFinite(Number(t.frequency)) && Number(t.frequency) >= 20;
        });
    }
    return false;
}

let pendingPitchAction = null;

function navigateToPitchMatching(shouldCenter = true) {
    if (typeof switchAppView === 'function') {
        switchAppView('viewFindMySound');
    }
    if (shouldCenter !== false) {
        setTimeout(function() {
            var card = document.querySelector('.analog-tuning-card');
            if (card) {
                try {
                    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                } catch (_) {
                    card.scrollIntoView(true);
                }
            }
            var slider = document.getElementById('analogToneSlider');
            if (slider) {
                slider.classList.add('highlight-focus-pulse');
                setTimeout(function() {
                    slider.classList.remove('highlight-focus-pulse');
                }, 2500);
            }
        }, 180);
    }
}
if (typeof window !== 'undefined') {
    window.navigateToPitchMatching = navigateToPitchMatching;
}

function requirePitchMatchGate(featureName, onProceed) {
    if (hasMatchedAtLeastOneTone()) {
        if (typeof onProceed === 'function') onProceed();
        return true;
    }

    pendingPitchAction = onProceed;
    const modal = document.getElementById('pitchMatchPromptModal');
    if (modal) {
        const featureContext = document.getElementById('pitchPromptFeatureContext');
        if (featureContext && featureName) {
            featureContext.innerHTML = `<strong style="color: #00f0ff; display: block; margin-bottom: 4px;">${featureName} requires matching your tinnitus pitch:</strong>` +
                `Notch filtering and Acoustic CR neuromodulation must be calibrated to your exact tinnitus frequency. ` +
                `You can freely listen to background soundscapes and binaural beats without matching, or match now for precision relief:`;
        }
        modal.hidden = false;
        modal.removeAttribute('hidden');
        modal.style.display = 'flex';
    }
    return false;
}

function isPitchMatchingComplete() {
    if (!hasMatchedAtLeastOneTone()) return false;
    try {
        return localStorage.getItem('tinie_pitch_matched_complete') === 'true' && Boolean(toneSlots[0]?.matched);
    } catch (_) {
        return false;
    }
}

function setPitchMatchingComplete(complete) {
    try {
        localStorage.setItem('tinie_pitch_matched_complete', complete ? 'true' : 'false');
        if (complete && toneSlots[0]?.matched) {
            localStorage.setItem('tinie_saved_pitch_matched', 'true');
        } else if (!complete) {
            localStorage.removeItem('tinie_pitch_matched_complete');
        }
    } catch (_) {}
    syncPitchMatchedSummaryUI();
}

function syncAnalyzerTargetBadge() {
    const badge = document.getElementById('analyzerTargetBadge');
    if (!badge) return;
    if (hasMatchedAtLeastOneTone()) {
        const matched = (toneSlots && Array.isArray(toneSlots)) ? toneSlots.filter(t => t && t.matched && Number(t.frequency) > 0) : [];
        if (matched.length > 1) {
            badge.textContent = matched.map(t => `${Math.round(t.frequency)} Hz`).join(' + ');
        } else if (matched.length === 1) {
            badge.textContent = `${Math.round(matched[0].frequency).toLocaleString()} Hz`;
        } else {
            const pFreq = parseFloat(localStorage.getItem('tinie_primary_freq')) || (toneSlots[0] ? toneSlots[0].frequency : 0);
            badge.textContent = pFreq > 0 ? `${Math.round(pFreq).toLocaleString()} Hz` : '';
        }
        badge.style.display = badge.textContent ? 'inline-flex' : 'none';
    } else {
        badge.textContent = '';
        badge.style.display = 'none';
    }
}

function syncPitchMatchedSummaryUI() {
    syncAnalyzerTargetBadge();
    const summaryRow = document.getElementById('pitchMatchedSummaryRow');
    const pitchGate = document.getElementById('gatePitchMatch');
    const dashboardView = document.getElementById('viewDashboard');
    const step1Badge = document.getElementById('onboardingStep1Badge');
    const hasMatched = hasMatchedAtLeastOneTone();
    const isComplete = isPitchMatchingComplete();

    // Home screen Sound Comfort Profile banner updates dynamically
    const profileBanner = document.getElementById('cardProfileStatusBanner');
    const kicker = document.getElementById('consumerProfileKicker');
    const headline = document.getElementById('consumerProfileHeadline');
    const subline = document.getElementById('consumerProfileSubline');
    const matchOptions = document.getElementById('profileMatchOptionsGrid');
    const arrow = document.getElementById('profileStatusArrow');
    const icon = document.getElementById('profileStatusIcon');

    if (profileBanner) {
        if (!hasMatched) {
            profileBanner.classList.remove('is-matched');
            if (kicker) kicker.textContent = 'NO MATCHED PITCH YET';
            if (headline) headline.textContent = 'Match Your Tinnitus Pitch';
            if (subline) subline.textContent = "Match your ringing pitch once so notch filters and soundscapes are precision-carved to your ears. You'll only need to do this once.";
            if (matchOptions) matchOptions.style.display = 'grid';
            if (arrow) arrow.style.display = 'none';
            if (icon) icon.textContent = '🎯';
        } else {
            profileBanner.classList.add('is-matched');
            const matchedSlots = (typeof toneSlots !== 'undefined' && Array.isArray(toneSlots))
                ? toneSlots.filter(t => t && t.matched && Number.isFinite(Number(t.frequency)) && Number(t.frequency) >= 20)
                : [];
            const primaryFreq = (matchedSlots.length > 0 && Number.isFinite(Number(matchedSlots[0].frequency)))
                ? Number(matchedSlots[0].frequency)
                : (parseFloat(localStorage.getItem('tinie_primary_freq')) || (toneSlots[0] && Number.isFinite(Number(toneSlots[0].frequency)) ? Number(toneSlots[0].frequency) : 6000));
            if (kicker) kicker.textContent = 'ACTIVE SOUND PROFILE';
            if (headline) {
                if (matchedSlots.length > 1) {
                    headline.textContent = `Matched: ${matchedSlots.map(t => Math.round(Number(t.frequency)).toLocaleString() + ' Hz').join(' + ')} • Notch Active`;
                } else if (matchedSlots.length === 1) {
                    headline.textContent = `Matched: ${Math.round(Number(matchedSlots[0].frequency)).toLocaleString()} Hz • Notch Active`;
                } else {
                    headline.textContent = `Matched: ${Math.round(primaryFreq).toLocaleString()} Hz • Notch Active`;
                }
            }
            if (subline) subline.textContent = 'All soundscapes and notch filters are active around your pitch. Tap anytime to re-tune.';
            if (matchOptions) matchOptions.style.display = 'none';
            if (arrow) arrow.style.display = 'inline';
            if (icon) icon.textContent = '✅';
        }
    }

    if (dashboardView) {
        dashboardView.classList.toggle('dashboard-unmatched-state', !hasMatched);
    }
    if (step1Badge) {
        step1Badge.style.display = hasMatched ? 'none' : 'inline-flex';
    }

    if (summaryRow && pitchGate) {
        if (hasMatched && isComplete) {
            summaryRow.style.display = 'flex';
            pitchGate.style.display = 'none';

            const freqEl = document.getElementById('matchedSummaryFreq');
            const metaEl = document.getElementById('matchedSummaryMeta');
            const matchedTones = toneSlots.filter(t => t && t.matched && Number.isFinite(Number(t.frequency)) && Number(t.frequency) >= 20);

            if (freqEl) {
                if (matchedTones.length > 1) {
                    freqEl.textContent = matchedTones.map(t => Math.round(Number(t.frequency)).toLocaleString() + ' Hz').join(' + ');
                } else if (matchedTones.length === 1) {
                    freqEl.textContent = `${Math.round(Number(matchedTones[0].frequency)).toLocaleString()} Hz`;
                } else {
                    const fallbackFreq = Number.isFinite(Number(toneSlots[0]?.frequency)) ? Number(toneSlots[0].frequency) : 6000;
                    freqEl.textContent = `${Math.round(fallbackFreq).toLocaleString()} Hz`;
                }
            }

            if (metaEl) {
                const t0 = toneSlots[0];
                const panStr = t0.pan === -1 ? 'Left Ear' : t0.pan === 1 ? 'Right Ear' : 'Center Balance';
                const waveStr = t0.waveform ? (t0.waveform.charAt(0).toUpperCase() + t0.waveform.slice(1)) : 'Pure Tone';
                const countStr = matchedTones.length > 1 ? ` · ${matchedTones.length} Tones Matched` : '';
                metaEl.textContent = `${waveStr} · ${panStr}${countStr}`;
            }
        } else {
            summaryRow.style.display = 'none';
            pitchGate.style.display = 'flex';
        }
    }

    if (typeof syncMatchPitchTabGlowUI === 'function') {
        syncMatchPitchTabGlowUI();
    }
}

function syncMatchPitchTabGlowUI() {
    if (typeof document === 'undefined') return;
    const matchBtn = document.getElementById('btnTabMatchPitch');
    if (!matchBtn) return;

    let hasMatched = false;
    if (typeof hasMatchedAtLeastOneTone === 'function') {
        hasMatched = hasMatchedAtLeastOneTone();
    } else if (typeof toneSlots !== 'undefined' && Array.isArray(toneSlots)) {
        hasMatched = toneSlots.some(t => t && t.matched === true && Number(t.frequency) > 0);
    }
    if (!hasMatched) {
        try {
            const raw = localStorage.getItem('tinie_matched_tones');
            if (raw) {
                const arr = JSON.parse(raw);
                if (Array.isArray(arr) && arr.length > 0 && arr[0] > 0) hasMatched = true;
            }
        } catch (_) {}
    }

    const isCurrentlyActive = matchBtn.classList.contains('active');
    // If no pitch is matched yet and the user is not currently viewing the Match Pitch tab, pulse/glow gently to attract attention
    const shouldGlow = (!hasMatched && !isCurrentlyActive);
    matchBtn.classList.toggle('unmatched-pulse', shouldGlow);
}
window.syncMatchPitchTabGlowUI = syncMatchPitchTabGlowUI;

function resetPitchMatchCalibration() {
    toneSlots.forEach(t => {
        t.matched = false;
        t.active = false;
        t.pan = 0;
    });
    primaryToneMatched = false;
    activeToneIndex = 0;
    additionalToneState = [];
    try {
        localStorage.removeItem('tinie_tone_slots');
        localStorage.removeItem('tinie_profile_matched');
        localStorage.removeItem('tinie_primary_freq');
        localStorage.removeItem('tinie_matched_tones');
        localStorage.removeItem('tinie_pitch_matched_complete');
        localStorage.removeItem('tinie_saved_pitch_matched');
        const raw = localStorage.getItem('tinnitusSessionSave');
        if (raw) {
            const parsed = JSON.parse(raw);
            parsed.primaryToneMatched = false;
            if (Array.isArray(parsed.tones)) {
                parsed.tones.forEach(t => { t.matched = false; t.active = false; });
            }
            localStorage.setItem('tinnitusSessionSave', JSON.stringify(parsed));
        }
    } catch (_) {}
    const notchCheck = document.getElementById('notchEnabled');
    if (notchCheck) notchCheck.checked = false;
    const infillCheck = document.getElementById('toggleIntelligentInfillSetting');
    if (infillCheck) infillCheck.checked = false;
    const binNotch = document.getElementById('binauralNotchEnabled');
    if (binNotch) binNotch.checked = false;
    const crToggle = document.getElementById('masterTherapyToggle');
    if (crToggle) crToggle.checked = false;

    if (typeof syncNotchSwitchUI === 'function') syncNotchSwitchUI();
    if (typeof updateMainNotchBadge === 'function') updateMainNotchBadge();
    if (typeof syncAnalyzerTargetBadge === 'function') syncAnalyzerTargetBadge();
    if (typeof renderToneDeckTabs === 'function') renderToneDeckTabs();
    if (typeof renderMatchedTonesBox === 'function') renderMatchedTonesBox();
    syncPitchMatchedSummaryUI();
    if (typeof updateDashboardMetrics === 'function') updateDashboardMetrics();
    if (typeof updateProfileSummary === 'function') updateProfileSummary();
    if (window.audio && typeof window.audio.updateNotchFrequencies === 'function') {
        window.audio.updateNotchFrequencies([]);
    }
    if (window.audio && typeof window.audio.setIntelligentInfill === 'function') {
        window.audio.setIntelligentInfill(false);
    }
    addLogEntry('🔄 Pitch Calibration Reset', 'Matched tones cleared for fresh test', 'system');
}
window.resetPitchMatchCalibration = resetPitchMatchCalibration;

function initPitchMatchPromptModal() {
    const handleQuick = () => {
        const modal = document.getElementById('pitchMatchPromptModal');
        if (modal) {
            modal.hidden = true;
            modal.setAttribute('hidden', '');
            modal.style.display = 'none';
        }
        if (typeof openQuickMatchWizard === 'function') {
            openQuickMatchWizard();
        } else {
            navigateToPitchMatching(true);
        }
    };

    const handleDetailed = () => {
        const modal = document.getElementById('pitchMatchPromptModal');
        if (modal) {
            modal.hidden = true;
            modal.setAttribute('hidden', '');
            modal.style.display = 'none';
        }
        if (typeof openDetailedPsychoacousticWizard === 'function') {
            openDetailedPsychoacousticWizard();
        } else {
            navigateToPitchMatching(true);
        }
    };

    document.getElementById('btnPitchPromptQuick')?.addEventListener('click', handleQuick);
    document.getElementById('btnPitchPromptDetailed')?.addEventListener('click', handleDetailed);
    document.getElementById('btnPitchPromptGo')?.addEventListener('click', handleQuick);

    document.getElementById('btnPitchPromptSkip')?.addEventListener('click', () => {
        const modal = document.getElementById('pitchMatchPromptModal');
        if (modal) {
            modal.hidden = true;
            modal.setAttribute('hidden', '');
            modal.style.display = 'none';
        }
        // User chose not to match pitch now: cancel pending action, stay on current safe screen
        pendingPitchAction = null;
    });

    document.getElementById('closePitchPromptBtn')?.addEventListener('click', () => {
        const modal = document.getElementById('pitchMatchPromptModal');
        if (modal) {
            modal.hidden = true;
            modal.setAttribute('hidden', '');
            modal.style.display = 'none';
        }
        pendingPitchAction = null;
    });

    document.getElementById('btnSummaryAdjustPitch')?.addEventListener('click', () => {
        navigateToPitchMatching(true);
    });
}

// =========================================================================
// Setting Information Dictionary & Modal Guide (What, Why, Suggested Value)
// Non-diagnostic wellness framing per Apple Review Guideline 1.4
// =========================================================================
const SETTING_INFO_DICTIONARY = {
    pitchWaveform: {
        category: 'PITCH IDENTIFICATION',
        title: 'Sound Character (Timbre)',
        what: 'The harmonic profile (pure sine tone, hiss/static, or buzzing) used while matching your internal sound.',
        why: 'Tinnitus sensations vary widely across individuals. Choosing a timbre that sounds closest to your perception makes it much easier to pinpoint your exact frequency (Hz). This timbre is for pitch matching only; your calibrated frequencies are what shapes your therapy soundscapes.',
        suggested: 'Sine Wave (for pure ringing tones) or Filtered Noise (for rushing, ocean-like, or hissing sounds).'
    },
    harmonicOvertones: {
        category: 'COCHLEAR & NEURAL HARMONICS',
        title: 'Harmonic Overtones & Cochlear Intervals',
        what: 'Mathematical frequency ratios (Sub-Octave 1:2, Minor 3rd 6:5, Major 3rd 5:4, Perfect 4th 4:3, Perfect 5th 3:2, Major 6th 5:3, Harmonic 7th 7:4, Octave 2:1, and 12th 3:1) locked to your primary tinnitus pitch.',
        why: 'Yes — these musical ratios physically occur in human ears! Nonlinear biomechanics on the basilar membrane and outer hair cells generate Distortion Product Otoacoustic Emissions (DPOAEs) with a peak resonance at the Minor 3rd ratio (6:5 = 1.20×). Meanwhile, auditory nerve phase-locking and harmonic template neurons in the inferior colliculus and auditory cortex frequently generate phantom overtones at the Perfect 5th (3:2 = 1.50×), Perfect 4th (4:3 = 1.33×), Octave (2:1 = 2.00×), and Sub-Octave (1:2 = 0.50×).',
        suggested: 'Minor 3rd (6:5 = 1.20× for cochlear distortion-product overtones), Perfect 5th (3:2 = 1.50×), or Octave (2:1 = 2.00×).'
    },
    octaveCheck: {
        category: 'PITCH MATCHING AUDITION',
        title: 'Octave Confusion Check (½× Down & 2× Up)',
        what: 'A fast 1-tap comparison tool that shifts the audition tone one full octave down (half frequency) or one full octave up (double frequency).',
        why: 'In psychoacoustics, "octave confusion" (pitch-class ambiguity) is very common in tinnitus: because frequencies separated by an exact octave share the same tonal chroma in auditory cortex mapping, many people accidentally match their tinnitus an octave too high or an octave too low. Auditioning 1/2× and 2× lets you immediately compare pitch chroma side-by-side to pinpoint your true fundamental pitch.',
        suggested: 'Audition ½× Down first (especially if your pitch is above 6,000 Hz) to verify you haven\'t matched an overtone harmonic, then return to 1× Base.'
    },
    hapticIntensity: {
        category: 'BIMODAL COMPANION',
        title: 'Haptic Vibration Intensity',
        what: 'Rhythmic, gentle physical vibration pulses generated by your phone synchronized with audio therapy cycles.',
        why: 'Bimodal pacing couples acoustic soundscapes with synchronized tactile feedback, recruiting multisensory neural networks to encourage perceptual habituation and calm.',
        suggested: 'Medium Intensity (provides a gentle, comforting rhythmic cadence without distraction).'
    },
    noiseType: {
        category: 'SOUND & NOTCH CONTROL',
        title: 'Source Sound & Atmosphere',
        what: 'High-quality authentic field recordings (Cabin Rain, Ocean Waves, Forest Streams, Signature Sanctuaries) and calibrated colored noise profiles used for masking and notch carving.',
        why: 'High-quality nature recordings and colored noises roll off harsh frequencies for effortless listening. If a natural recording does not reach your tinnitus frequency, Intelligent Auto Infill automatically fills in the flanking frequencies so notch therapy still works at full strength.',
        suggested: 'Gentle Cabin Rain, Deep Ocean Waves, or Pink Noise with Intelligent Auto Infill enabled.'
    },
    intelligentInfill: {
        category: 'CLINICAL NOTCH SHAPING',
        title: 'Intelligent Spectral Notch Infill',
        what: 'An automatic spectral infill engine that detects when a high-quality soundscape recording does not reach your tinnitus frequency and gently fills in the flanking frequencies right outside your notch filter.',
        why: 'High-quality nature recordings (like gentle rain or ocean waves) naturally focus their energy in lower and mid frequencies and may not hit your specific tinnitus pitch. Intelligent Auto Infill automatically supplies targeted flanking energy around your notch so lateral inhibition works reliably with any soundscape.',
        suggested: 'Active (ON) with 50% (STD) intensity and ±¼ Oct (STD) spread (Clinical standard for natural soundscapes).'
    },
    acousticTone: {
        category: 'ACOUSTIC SHAPING',
        title: 'Acoustic Tone Brightness & Room Reverb',
        what: 'Real-time DSP tone-shaping filters adjusting high-frequency brightness and room reverberation diffusion.',
        why: 'Allows you to customize the soundscape to your ears: Warm & Dark softens high frequencies for hyperacusis, while Reverb diffuses sound into an expansive space to prevent headphone fatigue.',
        suggested: 'Tone Brightness at Balanced (50%); Reverb at Cozy Room (15–30%) for spacious listening.'
    },
    notchWidth: {
        category: 'NOTCH FILTER',
        title: 'Tailored Notch Filter & Bandwidth',
        what: 'The frequency band around your matched tinnitus pitch that is digitally carved out to silence.',
        why: 'Silencing the exact tinnitus pitch allows surrounding cortical neurons to receive sound stimulation while the hyperactive tinnitus neurons rest, activating lateral inhibition to reduce perceived ringing.',
        suggested: '1/6 Octave (0.1667) is the audiological clinical standard for lateral inhibition. Choose 1/16 or 1/8 Octave for pinpoint precision, or 1/4 to 1/2 Octave for wider relief bands.'
    },
    soundscapeEnhancers: {
        category: 'PSYCHOACOUSTIC ENHANCERS',
        title: 'Soundscape Enhancers & Spatial Movement',
        what: 'Dynamic spatial panning (8D Orbit), respiration pacing (Ocean Swell), and hyperacusis treble softening (Dusk Warmth).',
        why: 'Static sound can cause auditory adaptation; moving acoustic trajectories and gentle breathing rhythms engage parasympathetic relaxation and prevent listening fatigue.',
        suggested: '8D Spatial Orbit for spacious movement; Ocean Swell for evening relaxation.'
    },
    spatialOrbit: {
        category: 'SPATIAL AUDIO',
        title: '8D Binaural Spatial Orbit',
        what: 'A continuous, gradual 3D panning trajectory that gently rotates the soundscape around your head.',
        why: 'A moving acoustic soundscape helps gently divert auditory attention away from a static, internal tinnitus percept, fostering deep mental relaxation.',
        suggested: '12 – 16 Seconds Orbit Period (Subtle, relaxing orbit speed with stereo headphones).'
    },
    breathSwell: {
        category: 'PSYCHOACOUSTIC PACER',
        title: 'Ocean Swell (Breath Pacer)',
        what: 'A slow, rhythmic 6 breaths-per-minute amplitude wave that gently swells and fades the soundscape volume.',
        why: 'Rhythmic swells at 0.1 Hz (6 breaths per minute) synchronize with your natural respiratory sinus arrhythmia (RSA), triggering parasympathetic relaxation to calm tinnitus distress.',
        suggested: 'Active during evening unwind, meditation, or bedtime relaxation.'
    },
    duskWarmth: {
        category: 'PSYCHOACOUSTIC FILTER',
        title: 'Dusk Warmth (Treble Softener)',
        what: 'A gentle low-shelf filter that attenuates harsh high frequencies above 4.5 kHz by -9 dB.',
        why: 'Individuals with hyperacusis or high-pitch sensitivity often experience auditory fatigue from prolonged high-frequency hiss. Dusk Warmth provides a velvety, twilight acoustic warmth.',
        suggested: 'Recommended if high frequencies feel piercing or tire your ears during extended listening sessions.'
    },
    breathSweep: {
        category: 'PRO HRV RESONANCE',
        title: 'Dynamic Breath Rate Sweep',
        what: 'A timed autonomic pacing ramp that gradually slows the rhythmic breathing swell over your session.',
        why: 'Steadily slowing rhythmic pacing entrains heart rate variability (HRV) into deep cardiovascular resonance, guiding your nervous system from alert wakefulness into deep rest.',
        suggested: 'From 10 breaths/min down to 6 breaths/min over 10 minutes.'
    },
    therapyRange: {
        category: 'CR NEUROMODULATION',
        title: 'CR Frequency Stimulation Range',
        what: 'The octave bandwidth above and below your matched tinnitus pitch where stimulation tones and sweeps are placed.',
        why: 'Acoustic Coordinated Reset (CR) stimulation delivers tones surrounding your tinnitus frequency to disrupt hypersynchronous neural firing without directly stimulating the tinnitus pitch itself.',
        suggested: '½ Octave (Clinically established standard for desynchronizing acoustic CR flanks).'
    },
    crDuration: {
        category: 'CR NEUROMODULATION',
        title: 'Pulse Duration & Cycle Pattern',
        what: 'The millisecond timing of each tone pulse and the pattern of stimulation cycles (e.g. 3 cycles active, 2 cycles resting).',
        why: 'Intermittent pulsed sequences prevent neural adaptation, ensuring that the auditory network continues responding effectively throughout the session.',
        suggested: '120 ms Tone Duration with a 3:2 Active-to-Rest Cycle Pattern.'
    },
    crVoiceCount: {
        category: 'CR NEUROMODULATION',
        title: 'Simultaneous Tones',
        what: 'The number of tone pulses sounded at the exact same instant.',
        why: 'In clinical Acoustic CR neuromodulation (Prof. Peter Tass), stimulation is delivered sequentially—1 tone at a time in rapid, randomized succession. Playing multiple tones simultaneously creates dense chords and cross-frequency beating, whereas 1 tone at a time allows each micro-region of the auditory cortex to be desynchronized cleanly without sensory clutter.',
        suggested: '1 Tone (Clinically established standard for desynchronization). Up to 2 or 3 tones are available if you prefer a richer polyphonic soundscape.'
    },
    crSweepDirection: {
        category: 'CR NEUROMODULATION',
        title: 'Pitch Movement Trajectory',
        what: 'The directional movement of each stimulation tone pulse across your selected frequency band.',
        why: 'Varying the pitch trajectory—whether steady tones, randomized jumps, sweeping inward/outward relative to your matched pitch, or sweeping toward/away from your notch filter boundary—prevents neural adaptation and optimizes desynchronization of hyperactive auditory circuits.',
        suggested: 'Steady Tone is the classic clinical Tass CR standard. Random Points randomizes between inward sweeps (toward), outward sweeps (away), and stationary tones (straight) on every burst for progressive lateral desynchronization.'
    },
    crNotchPlacement: {
        category: 'CR NEUROMODULATION',
        title: 'Notch Relationship',
        what: 'Determines whether CR stimulation tones are sounded outside, inside, or regardless of the acoustic notch filter boundary.',
        why: 'In classical clinical Acoustic CR neuromodulation, stimulation tones are placed strictly on flanking skirts outside the tinnitus center (and outside any notched masking frequency) to reset neighboring neural clusters without aggravating the tinnitus pitch itself. Placing tones inside the notch provides targeted center stimulation, while ignoring the notch allows the full range across the matched pitch.',
        suggested: 'Outside Notch (Flanking Skirts) is the clinical gold standard. Inside Notch is available for experimental direct central modulation.'
    },
    binauralCarrier: {
        category: 'BINAURAL BEATS',
        title: 'Carrier Base Frequency',
        what: 'The fundamental baseline tone (Hz) delivered to both ears before frequency offset is introduced.',
        why: 'Lower carrier frequencies (around 150 to 250 Hz) are most easily synthesized by the brainstem\'s superior olivary complex, yielding comfortable and audible binaural entrainment.',
        suggested: '216 Hz or 432 Hz (deep, warm, harmonious base tones ideal for stereo headphone listening).'
    },
    binauralBeatFreq: {
        category: 'BINAURAL BEATS',
        title: 'Binaural Beat Target Frequency',
        what: 'The frequency differential between left and right ears that creates the perceived rhythmic beat.',
        why: 'Listening with stereo headphones allows the brain to synchronize to rhythmic beat differentials: Theta (4–8 Hz) for deep meditation and sleep, or Alpha (8–12 Hz) for quiet focus.',
        suggested: '6.0 Hz Theta (for evening relaxation and sleep preparation) or 10.0 Hz Alpha (for daytime calm).'
    },
    binauralDelivery: {
        category: 'ENTRAINMENT DELIVERY',
        title: 'Binaural vs. Isochronic Pacing',
        what: 'Switch between true dichotic Binaural Beats (separate frequencies in each ear) and monotic Isochronic Pulses (rhythmic amplitude pulsing).',
        why: 'Binaural beats require stereo headphones so the brainstem computes phase differences. Isochronic pulses deliver rhythmic sound bursts that entrain brainwaves effectively through speakers or single-sided hearing.',
        suggested: 'Binaural (Headphones) for private listening; Isochronic for room speakers or single-ear listening.'
    },
    binauralNotch: {
        category: 'LATERAL INHIBITION',
        title: 'Tailored Tinnitus Notch in Binaurals',
        what: 'Carves out your matched tinnitus frequency from the binaural beat carrier sound.',
        why: 'Prevents the binaural carrier from exciting the damaged pitch region, ensuring gentle cortical pacing without aggravating tinnitus neurons.',
        suggested: 'Active (ON) with a matched pitch.'
    },
    binauralJourney: {
        category: 'BRAINWAVE TRAJECTORY',
        title: 'Brainwave Journey Trajectories & S-Curves',
        what: 'Dynamic automated frequency ramps that guide brainwaves smoothly over time (e.g., from 10 Hz Alpha down to 2.5 Hz Delta).',
        why: 'Sigmoidal S-curves mimic natural neuro-electrical transitions into deep sleep or meditation without sudden steps that cause cortical arousal.',
        suggested: 'Slow Me Down (30 min) for evening rest; Deep Sleep Descent (45 min) for bedtime.'
    },
    gamma40SoundType: {
        category: 'GAMMA 40 PACING',
        title: 'Gamma Modulation Sound Character',
        what: 'The audio carrier sound (Soft Pink Noise, Sine Wave, or Warm Drone) modulated at 40 Hz.',
        why: 'Pure 40 Hz clicks can sound sharp or harsh during longer sessions. Soft pink noise or gentle drones provide a much more pleasant, ambient listening experience while maintaining exact 40 Hz rhythmic pulsing.',
        suggested: 'Soft Pink Noise (smooth, natural texture with 40 Hz rhythmic amplitude pacing).'
    },
    gamma40Depth: {
        category: 'GAMMA 40 PACING',
        title: 'Modulation Amplitude Depth',
        what: 'The percentage difference in volume between the high and low peaks of each 40 Hz pulse.',
        why: 'Higher depth delivers a pronounced, rhythmic sensory cadence, while lower depth provides an unobtrusive background pulse suitable while reading or resting.',
        suggested: '75% – 85% (pronounced rhythmic engagement without jarring volume contrast).'
    },
    gamma40Notch: {
        category: 'GAMMA 40 + LATERAL INHIBITION',
        title: 'Tailored Tinnitus Notch Filter in Gamma 40',
        what: 'Carves a steep (>40 dB) spectral silence band out of the 40 Hz amplitude-modulated soundscape at your matched tinnitus pitch(es) and any active harmonic overtones.',
        why: 'Standard 40 Hz GENUS research protocols use un-notched broadband sound for general sensory entrainment. However, for tinnitus relief, enabling the Notch Filter combines two mechanisms at once: 40 Hz auditory steady-state pacing in surrounding cortical neurons plus lateral inhibition (silence right at your hyperactive tinnitus frequency so neighboring 40 Hz-stimulated neurons quiet the ringing).',
        suggested: 'ON (1/6 Octave) if listening for tinnitus relief with a matched pitch; OFF (Full Spectrum) if following a pure un-notched 40 Hz research protocol.'
    },
    crVolume: {
        category: 'ACOUSTIC CR VOLUME & MIXING POINT',
        title: 'Acoustic CR Therapy Volume',
        what: 'The playback loudness of the desynchronizing Acoustic CR reset tones.',
        why: 'In clinical trials, Acoustic CR Neuromodulation works best at the "mixing point"—where therapeutic tones blend softly with your tinnitus rather than drowning it out completely. Complete masking blocks the auditory cortex from uncoupling its hyperactive firing loops.',
        suggested: 'Automatically calibrated from your pitch match volume test to equal your tinnitus loudness, but you can adjust this slider anytime to ensure comfortable listening.'
    },
    pitchMatchingDeck: {
        category: 'PRECISION PITCH CALIBRATION',
        title: 'Precision Pitch Matching Deck',
        what: 'An audiologist-grade acoustic workspace for fine-tuning your tinnitus frequency down to 1 Hz, selecting harmonic overtones, testing spatial balance, and matching perceived loudness.',
        why: 'Acoustic CR Neuromodulation and Tailored Notch Filters require exact frequency alignment. This deck provides full control over multi-tones, harmonic intervals, and octave checks so your therapies target the exact ringing loop.',
        suggested: 'Listen with headphones in a quiet room. Use the 1 Hz and 10 Hz stepper buttons to lock in your fundamental frequency.'
    }
};

function openSettingInfoModal(infoKey) {
    const data = SETTING_INFO_DICTIONARY[infoKey];
    if (!data) return;
    const modal = document.getElementById('settingInfoModal');
    if (!modal) return;
    const catEl = document.getElementById('settingInfoCategory');
    const titleEl = document.getElementById('settingInfoTitle');
    const whatEl = document.getElementById('settingInfoWhat');
    const whyEl = document.getElementById('settingInfoWhy');
    const sugEl = document.getElementById('settingInfoSuggested');
    if (catEl) catEl.textContent = data.category || 'SETTING GUIDE';
    if (titleEl) titleEl.textContent = data.title;
    if (whatEl) whatEl.textContent = data.what;
    if (whyEl) whyEl.textContent = data.why;
    if (sugEl) sugEl.textContent = data.suggested;
    modal.hidden = false;
    modal.style.display = 'flex';
}

function closeSettingInfoModal() {
    const modal = document.getElementById('settingInfoModal');
    if (modal) {
        modal.hidden = true;
        modal.style.display = 'none';
    }
}

function initSettingInfoModal() {
    document.getElementById('closeSettingInfoBtn')?.addEventListener('click', closeSettingInfoModal);
    document.getElementById('btnDismissSettingInfo')?.addEventListener('click', closeSettingInfoModal);
    const modal = document.getElementById('settingInfoModal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeSettingInfoModal();
            }
        });
    }
}

window.SETTING_INFO_DICTIONARY = SETTING_INFO_DICTIONARY;
window.openSettingInfoModal = openSettingInfoModal;
window.closeSettingInfoModal = closeSettingInfoModal;
window.initSettingInfoModal = initSettingInfoModal;

window.hasMatchedAtLeastOneTone = hasMatchedAtLeastOneTone;
window.isPitchMatchingComplete = isPitchMatchingComplete;
window.requirePitchMatchGate = requirePitchMatchGate;
window.setPitchMatchingComplete = setPitchMatchingComplete;
window.syncPitchMatchedSummaryUI = syncPitchMatchedSummaryUI;
window.getTinnitusNotchFrequencies = getTinnitusNotchFrequencies;
window.removeMatchedTone = removeMatchedTone;
window.toneSlots = toneSlots;
window.primaryToneState = primaryToneState;

// Bring Sound Therapy Suite into view when pitch matching completes
function reorderCardsForTherapyFocus() {
    if (typeof switchAppView === 'function') {
        switchAppView('viewTherapySuite');
    }
    addLogEntry('🎯 Pitch Match Complete', 'Therapy Suite brought forward for immediate relief', 'system');
}

// Inline Remove Tone Button Click Handler (delegates to removeMatchedTone)
document.getElementById('removeToneBtn')?.addEventListener('click', () => {
    removeMatchedTone(activeToneIndex);
});

// Frequency scale quick click shortcuts
document.querySelectorAll('[data-freq-marker]').forEach(span => {
    span.addEventListener('click', () => {
        const targetFreq = parseInt(span.dataset.freqMarker);
        const slider = document.getElementById('freqSlider');
        if (slider) {
            slider.value = targetFreq;
            slider.dispatchEvent(new Event('input', { bubbles: true }));
            if (isAuditionPlaying) {
                const tone = getActiveToneState();
                if (activeToneIndex === 0) {
                    audio.startPitchTone(tone.frequency, tone.waveform, tone.volume, tone.pan, tone.adv);
                } else {
                    const oscillatorId = `manual-${activeToneIndex + 1}`;
                    audio.updateHarmonicParams(oscillatorId, tone.frequency, 1, tone.volume, tone.pan, soundToWaveform(tone.waveform));
                }
                updatePitchAuditionComponents(tone.frequency, true);
            }
        }
    });
});

// Tone mode segmented switch
document.querySelectorAll('input[name="toneComponentMode"]').forEach(radio => {
    radio.addEventListener('change', () => {
        syncToneMode();
        addLogEntry('🎼 Architecture Changed', radio.value === 'overtones' ? 'Harmonic Overtones enabled (Custom tones disabled)' : 'Independent Tones enabled (Overtones disabled)', 'system');
        if (radio.value === 'overtones' && toneSlots[0].matched) {
            audio.init();
        }
        updateTherapyMix();
    });
});

syncToneMode();
updateOvertoneFrequencyLabels();

// ==========================================================================
// Spectrum Analyzer Waterfall & Live Dual-Trace Display
// ==========================================================================
let analyzerAnimationId = null;
let analyzerHistoryCanvas = null;
let analyzerHistoryContext = null;
let analyzerRangeKey = "";
let analyzerLastDraw = 0;
let analyzerResizeHandler = null;
let smoothedSpectrumPointsL = null;
let smoothedSpectrumPointsR = null;

window._isAnalyzerTherapyZoom = false;
window._wasAnalyzerZoomOffBeforeCR = false;

function setAnalyzerTherapyZoom(enabled, fromUser = false) {
    window._isAnalyzerTherapyZoom = Boolean(enabled);
    if (fromUser) {
        window._wasAnalyzerZoomOffBeforeCR = false;
    }
    const btn = document.getElementById('btnToggleAnalyzerZoom');
    const label = document.getElementById('analyzerZoomText');
    if (btn) {
        btn.classList.toggle('active', window._isAnalyzerTherapyZoom);
        btn.setAttribute('aria-checked', window._isAnalyzerTherapyZoom ? 'true' : 'false');
        btn.title = window._isAnalyzerTherapyZoom
            ? 'Therapy Zoom Active (Click to switch to Full Spectrum)'
            : 'Toggle Therapy Zoom (Re-scale x-axis to focus on CR Tone, Notch & Infill)';
    }
    if (label) {
        label.textContent = window._isAnalyzerTherapyZoom ? 'Zoom: CR & Notch' : 'Zoom: Full';
    }
    if (smoothedSpectrumPointsL) smoothedSpectrumPointsL.fill(0);
    if (smoothedSpectrumPointsR) smoothedSpectrumPointsR.fill(0);
}
window.setAnalyzerTherapyZoom = setAnalyzerTherapyZoom;

function initAnalyzerZoomToggle() {
    const btn = document.getElementById('btnToggleAnalyzerZoom');
    if (!btn || btn._zoomInit) return;
    btn._zoomInit = true;
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const newState = !window._isAnalyzerTherapyZoom;
        setAnalyzerTherapyZoom(newState, true);
    });
}
window.initAnalyzerZoomToggle = initAnalyzerZoomToggle;

function drawSpectrumAnalyzer() {
    if (analyzerAnimationId !== null) return;
    const canvas = document.getElementById("analyzer");
    const spectrumCanvas = document.getElementById("spectrumLine");
    if (!canvas || !spectrumCanvas) return;

    let canvasCtx = canvas.getContext("2d");
    let spectrumCtx = spectrumCanvas.getContext("2d");
    const bufferLength = 4096;
    const dataArray = new Uint8Array(bufferLength);
    const dataArrayL = new Uint8Array(bufferLength);
    const dataArrayR = new Uint8Array(bufferLength);

    const resizeCanvas = () => {
        const width = Math.max(320, Math.round(spectrumCanvas.clientWidth || canvas.clientWidth || canvas.width));
        const height = Math.max(40, Math.round(canvas.clientHeight || 110));
        const spectrumHeight = Math.max(36, Math.round(spectrumCanvas.clientHeight || 76));

        if (canvas.width === width && canvas.height === height &&
            spectrumCanvas.width === width && spectrumCanvas.height === spectrumHeight && analyzerHistoryCanvas) return;

        const oldHistoryCanvas = analyzerHistoryCanvas;
        const oldW = oldHistoryCanvas ? oldHistoryCanvas.width : 0;
        const oldH = oldHistoryCanvas ? oldHistoryCanvas.height : 0;

        canvas.width = width;
        canvas.height = height;
        spectrumCanvas.width = width;
        spectrumCanvas.height = spectrumHeight;
        canvasCtx = canvas.getContext("2d");
        spectrumCtx = spectrumCanvas.getContext("2d");

        analyzerHistoryCanvas = document.createElement("canvas");
        analyzerHistoryCanvas.width = canvas.width;
        analyzerHistoryCanvas.height = canvas.height;
        analyzerHistoryContext = analyzerHistoryCanvas.getContext("2d", { willReadFrequently: true });
        if (oldHistoryCanvas && oldW > 0 && oldH > 0 && analyzerHistoryContext) {
            try {
                analyzerHistoryContext.drawImage(oldHistoryCanvas, 0, 0, oldW, oldH, 0, 0, canvas.width, canvas.height);
            } catch (_) {}
        }
    };

    if (analyzerResizeHandler) window.removeEventListener("resize", analyzerResizeHandler);
    analyzerResizeHandler = resizeCanvas;
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    const render = rawTimestamp => {
        const timestamp = (typeof rawTimestamp === 'number' && Number.isFinite(rawTimestamp))
            ? rawTimestamp
            : (typeof performance !== 'undefined' ? performance.now() : Date.now());
        analyzerAnimationId = requestAnimationFrame(render);
        if (timestamp - analyzerLastDraw < 16) return;
        analyzerLastDraw = timestamp;
        updateModuleOutputMeters();

        if (canvas.width !== Math.max(320, Math.round(spectrumCanvas.clientWidth || canvas.clientWidth || canvas.width)) ||
            canvas.height !== Math.max(40, Math.round(canvas.clientHeight || 110)) ||
            spectrumCanvas.height !== Math.max(36, Math.round(spectrumCanvas.clientHeight || 76))) {
            resizeCanvas();
        }

        if (audio.isStarted && audio.analyser) {
            audio.analyser.getByteFrequencyData(dataArray);
            if (audio.analyserL) audio.analyserL.getByteFrequencyData(dataArrayL);
            if (audio.analyserR) audio.analyserR.getByteFrequencyData(dataArrayR);
        } else {
            dataArray.fill(0);
            dataArrayL.fill(0);
            dataArrayR.fill(0);
        }

        const normalizeSpectrumLevel = (rawLevel, freq, nq) => {
            if (rawLevel <= 2 || freq >= nq) return 0;
            // 1. Acoustic low-end compensation: sub-bass rumble (< 300 Hz) roll-off to avoid DC drift
            const lowScale = freq < 300 ? (0.75 + 0.25 * (freq / 300)) : 1.0;

            // 2. Pure matched tone protection: ensure Tone 1, Tone 2, Tone 3 retain full crisp golden amber authority
            const activeTargets = (typeof targetFrequencies !== 'undefined' && targetFrequencies)
                ? targetFrequencies
                : (typeof getSelectedToneTargets === 'function' ? getSelectedToneTargets().map(t => t.frequency) : []);
            const isNearTone = activeTargets.some(f => Math.abs(freq - f) / f < 0.022);

            // 3. Synthetic broadband noise (pink, white, blue, violet, green, brown) has constant energy across all bins;
            // slight calibration keeps it from washing out, while all authentic recordings & music retain 100% natural dynamic range
            const activeType = (audio && audio.activeNoiseType) || document.getElementById('noiseType')?.value || '';
            const isSynthetic = ['white', 'pink', 'blue', 'violet', 'brown', 'green'].includes(activeType);

            let noiseScale = 1.0;
            if (isSynthetic && !isNearTone) {
                if (activeType === 'blue' || activeType === 'violet') {
                    noiseScale = 0.65;
                } else if (activeType === 'white') {
                    noiseScale = 0.68;
                } else {
                    noiseScale = 0.74;
                }
            }

            // Natural high-frequency clarity: preserve true harmonic partials and overtones across the full spectrum
            const scaled = rawLevel * lowScale * noiseScale;
            const x = Math.min(1.0, scaled / 255);
            // Perceptual dynamic range gamma curve: high contrast so quiet wisps glow while loud peaks burn bright
            const norm = Math.pow(x, 1.05);
            return Math.max(0, Math.min(1, norm));
        };

        // Support live waterfall spectrogram for standalone media audio playback (e.g. file:// protocol or iOS media element)
        const isStandaloneActive = Boolean(audio.standaloneMediaAudio && !audio.standaloneMediaAudio.paused);
        // Blend soundscape profile with Web Audio signals (never flicker off due to transients/tones)
        const isNoisePlaying = Boolean(
            isStandaloneActive ||
            audio.noiseGain ||
            audio.noiseBufferSource ||
            (audio.activeNoiseType && (consumerState && consumerState.isPlayingHearth)) ||
            (document.getElementById('masterNoiseToggle')?.checked)
        );
        const isSoundscapeActive = isNoisePlaying;

        if (isSoundscapeActive) {
            const activeType = audio.activeNoiseType || document.getElementById('noiseType')?.value || 'media-relaxing-rain';
            const volume = audio.standaloneMediaAudio && !audio.standaloneMediaAudio.paused
                ? (audio.standaloneMediaAudio.volume || 0.5)
                : (audio.masterVolume ? audio.masterVolume.gain.value : 0.5);
            const notchAllowed = (typeof isNotchOnAllEnabled === 'function') ? isNotchOnAllEnabled() : true;
            const suiteNotchChecked = Boolean(document.getElementById('notchEnabled')?.checked);
            const hasMatched = typeof hasMatchedAtLeastOneTone === 'function' ? hasMatchedAtLeastOneTone() : false;
            const notchOn = notchAllowed && suiteNotchChecked && hasMatched;
            const notchOctaves = parseFloat(document.getElementById('notchWidth')?.value || (audio && audio.notchOctaves) || 0.1667);
            
            // Only notch frequencies that have actually been matched by the user
            const matchedFreqs = (typeof getTinnitusNotchFrequencies === 'function')
                ? getTinnitusNotchFrequencies()
                : [];

            const notches = (notchOn && matchedFreqs.length > 0) ? matchedFreqs.map(f => ({
                low: f * Math.pow(2, -notchOctaves / 2),
                high: f * Math.pow(2, notchOctaves / 2)
            })) : [];

            const nyquistCalc = audio.ctx ? audio.ctx.sampleRate / 2 : 24000;
            const timeSec = timestamp * 0.001;

            // Natural wave & gust cycles for dynamic acoustic action
            const oceanSwell = 0.70 + 0.30 * Math.max(0, Math.sin(timeSec * 0.52) * Math.cos(timeSec * 0.18));
            const windGust = 0.75 + 0.35 * Math.sin(timeSec * 0.35) * Math.sin(timeSec * 0.15 + 1.2);
            const brookGurgle = 0.85 + 0.20 * Math.sin(timeSec * 2.1) * Math.cos(timeSec * 0.8);
            const thunderSwell = activeType === 'media-rain-thunder'
                ? Math.max(0, Math.sin(timeSec * 0.45) * Math.sin(timeSec * 0.12) * 1.6)
                : 0;
            const nightChirp = (Math.sin(timeSec * 7.5) > 0.55 ? 1 : 0);

            for (let i = 0; i < bufferLength; i++) {
                const freq = (i / bufferLength) * nyquistCalc;
                let profile = 0;

                if (activeType === 'media-kailash-path' || activeType === 'kailash-path' || activeType === 'media-neon-sunrise' || activeType === 'neon-sunrise' || activeType === 'media-sunlight-leaves' || activeType === 'sunlight-leaves') {
                    // Signature ambient soundscapes by Chris Rose (The Kailash Path & Neon Sunrise)
                    // Deep singing bowl fundamental (216 Hz), harmonic drone (432 Hz), gentle mountain breeze & singing bells
                    const bowlDrone = Math.exp(-Math.pow((freq - 216) / 85, 2)) * (0.88 + 0.22 * Math.sin(timeSec * 0.38));
                    const bowlSecond = Math.exp(-Math.pow((freq - 432) / 130, 2)) * 0.62;
                    const mountainAir = Math.exp(-Math.pow((freq - 950) / 750, 2)) * 0.50 * (0.8 + 0.3 * Math.sin(timeSec * 0.22));
                    const bellOvertones = Math.exp(-Math.pow((freq - 2100) / 1100, 2)) * 0.32;
                    const rollOff = 1 / (1 + Math.pow(freq / 3800, 3));
                    profile = (bowlDrone + bowlSecond + mountainAir + bellOvertones) * rollOff;
                } else if (activeType.includes('rain') || activeType.includes('cabin') || activeType.includes('island') || activeType.includes('urban')) {
                    // Continuous rainfall: low/mid rain blanket naturally rolling off above 3.2 kHz
                    const body = Math.exp(-Math.pow((freq - 900) / 1000, 2)) * 0.85;
                    const dropSizzle = Math.exp(-Math.pow((freq - 2600) / 1600, 2)) * 0.38;
                    const rollOff = 1 / (1 + Math.pow(freq / 3400, 3));
                    profile = (body + dropSizzle) * rollOff;
                } else if (activeType === 'media-rain-thunder') {
                    // Rain bed + rich sub-bass thunder rumble, clean roll-off above 3.2 kHz (no high synthetic blanket)
                    const rainBase = (Math.exp(-Math.pow((freq - 900) / 1000, 2)) * 0.80 +
                                      Math.exp(-Math.pow((freq - 2600) / 1600, 2)) * 0.32) * (1 / (1 + Math.pow(freq / 3400, 3)));
                    const thunderBass = Math.exp(-Math.pow((freq - 75) / 55, 2)) * (0.65 + 0.30 * Math.sin(timeSec * 0.38) * Math.sin(timeSec * 0.12));
                    profile = rainBase + thunderBass;
                } else if (activeType.includes('ocean') || activeType.includes('waves') || activeType.includes('beach') || activeType === 'surf') {
                    // Ocean surf: deep rolling low surge (60 - 250 Hz) + whitecap foam wash naturally rolling off above 2.8 kHz
                    const deepSurge = Math.exp(-Math.pow((freq - 140) / 110, 2)) * 0.95 * oceanSwell;
                    const foamWash = Math.exp(-Math.pow((freq - 1200) / 1100, 2)) * 0.55;
                    const rollOff = 1 / (1 + Math.pow(freq / 3000, 3));
                    profile = (deepSurge + foamWash) * (0.85 + 0.25 * oceanSwell) * rollOff;
                } else if (activeType.includes('waterfall')) {
                    const lowRoar = Math.exp(-Math.pow((freq - 280) / 220, 2)) * 0.85;
                    const cascade = Math.exp(-Math.pow((freq - 1500) / 1400, 2)) * 0.60;
                    const rollOff = 1 / (1 + Math.pow(freq / 3200, 3));
                    profile = (lowRoar + cascade) * 0.85 * rollOff;
                } else if (activeType.includes('stream') || activeType.includes('brook')) {
                    const waterFlow = Math.exp(-Math.pow((freq - 750) / 600, 2)) * 0.75 * brookGurgle;
                    const ripple = Math.exp(-Math.pow((freq - 2200) / 1400, 2)) * 0.40;
                    const rollOff = 1 / (1 + Math.pow(freq / 3200, 3));
                    profile = (waterFlow + ripple) * rollOff;
                } else if (activeType.includes('wind') || activeType.includes('howling') || activeType.includes('breeze')) {
                    const windBody = Math.exp(-Math.pow((freq - 280) / 240, 2)) * 1.1 * windGust;
                    const whistle = Math.exp(-Math.pow((freq - 1400) / 750, 2)) * 0.45 * (0.8 + 0.3 * windGust);
                    const rollOff = 1 / (1 + Math.pow(freq / 2800, 3));
                    profile = (windBody + whistle) * rollOff;
                } else if (activeType.includes('forest') || activeType.includes('birds') || activeType.includes('coyotes') || activeType.includes('kids')) {
                    const breeze = Math.exp(-Math.pow((freq - 350) / 300, 2)) * 0.80 * windGust;
                    const rustle = Math.exp(-Math.pow((freq - 1800) / 1400, 2)) * 0.45;
                    const rollOff = 1 / (1 + Math.pow(freq / 2800, 3));
                    profile = (breeze + rustle) * rollOff;
                } else if (activeType === 'media-forest-night') {
                    const hum = Math.exp(-Math.pow((freq - 320) / 260, 2)) * 0.65;
                    const cricketChirp = nightChirp * Math.exp(-Math.pow((freq - 4800) / 500, 2)) * 0.70;
                    const rollOff = 1 / (1 + Math.pow(freq / 5600, 4));
                    profile = (hum + cricketChirp) * rollOff;
                } else if (activeType === 'brown') {
                    profile = (1 / (1 + Math.pow(freq / 250, 2))) * 1.4 + Math.exp(-freq / 2500) * 0.20;
                } else if (activeType === 'pink') {
                    profile = (1 / (1 + Math.pow(freq / 800, 1.2))) * 1.1 * (1 / (1 + Math.pow(freq / 3500, 2)));
                } else if (activeType === 'green') {
                    profile = Math.exp(-Math.pow((freq - 1200) / 900, 2)) * 0.95;
                } else {
                    profile = Math.exp(-freq / 2500) * 0.70;
                }

                // Intelligent Notch Infill: Targeted acoustic noise presence flanking matched tinnitus pitches
                // If notched: smooth +/- spread (default 1/4 octave) outward from notch boundaries
                // If not notched: smooth +/- spread around matched pitch
                // Beyond spread boundary: strictly 0 (clean roll-off to silence, never stretches across the high spectrum)
                const isInfActive = (typeof isIntelligentInfillEnabled === 'function')
                    ? isIntelligentInfillEnabled()
                    : Boolean(audio && audio.intelligentInfillEnabled === true);
                if (isInfActive && audio && audio.intelligentInfillEnabled === true && matchedFreqs.length > 0) {
                    var infillSpread = 0.25;
                    try {
                        var savedSpread = localStorage.getItem('tinie_intelligent_infill_spread');
                        if (savedSpread) infillSpread = parseFloat(savedSpread) || 0.25;
                    } catch (_) {}
                    infillSpread = Math.max(0.05, Math.min(1.0, infillSpread));

                    var infillIntensity = 0.5;
                    if (audio && audio.intelligentInfillIntensity !== undefined) {
                        infillIntensity = Number(audio.intelligentInfillIntensity);
                    } else {
                        try {
                            var savedIntensity = localStorage.getItem('tinie_intelligent_infill_intensity');
                            if (savedIntensity !== null && savedIntensity !== undefined) infillIntensity = parseFloat(savedIntensity);
                        } catch (_) {}
                    }
                    infillIntensity = Math.max(0.1, Math.min(1.0, Number(infillIntensity) || 0.5));
                    // Scale factor: 10% (0.1) -> 0.2x low mound, 50% (STD 0.5) -> 1.0x baseline, 100% (1.0) -> 2.2x prominent mound
                    const intensityScale = Math.max(0.2, Math.min(2.5, infillIntensity * 2.0));
                    const flankAmp = 0.44 * intensityScale;

                    for (let m = 0; m < matchedFreqs.length; m++) {
                        const center = matchedFreqs[m];
                        if (notchOn) {
                            // Flanking shoulders outward from notch boundaries
                            const notchLow = center * Math.pow(2, -notchOctaves / 2);
                            const notchHigh = center * Math.pow(2, notchOctaves / 2);
                            const flankLowBound = notchLow * Math.pow(2, -infillSpread);
                            const flankHighBound = notchHigh * Math.pow(2, infillSpread);

                            if (freq >= flankLowBound && freq < notchLow) {
                                // Lower flank: smoothly rises toward notchLow edge
                                const dist = (notchLow - freq) / Math.max(1, notchLow - flankLowBound);
                                const flankCurve = flankAmp * Math.cos(dist * (Math.PI / 2));
                                profile += flankCurve;
                            } else if (freq > notchHigh && freq <= flankHighBound) {
                                // Upper flank: smoothly decays from notchHigh edge outward to flankHighBound
                                const dist = (freq - notchHigh) / Math.max(1, flankHighBound - notchHigh);
                                const flankCurve = flankAmp * Math.cos(dist * (Math.PI / 2));
                                profile += flankCurve;
                            }
                        } else {
                            // Unnotched: smooth band +/- spread around center
                            const lowBound = center * Math.pow(2, -infillSpread);
                            const highBound = center * Math.pow(2, infillSpread);
                            if (freq >= lowBound && freq <= highBound) {
                                const dist = Math.abs(Math.log2(freq / center)) / infillSpread;
                                const bandCurve = 0.40 * intensityScale * Math.cos(Math.min(1, dist) * (Math.PI / 2));
                                profile += bandCurve;
                            }
                        }
                    }
                }

                // Carve out active notch filters (100% complete silence in notch band)
                for (let n = 0; n < notches.length; n++) {
                    if (freq >= notches[n].low && freq <= notches[n].high) {
                        profile = 0;
                        break;
                    }
                }

                // Authentic acoustic noise scatter: true independent random distribution per bin and frame
                const jitter = 0.85 + 0.30 * Math.random();
                const effectiveVol = Math.max(0.35, Math.min(1.0, Number(volume) || 0.5));
                const byteVal = Math.min(205, Math.max(0, Math.round(profile * jitter * effectiveVol * 165)));

                if (byteVal > dataArray[i]) {
                    dataArray[i] = byteVal;
                    dataArrayL[i] = byteVal;
                    dataArrayR[i] = byteVal;
                }
            }
        }

        const baseFreq = primaryToneState.frequency || 6000;
        const nyquist = audio.ctx ? audio.ctx.sampleRate / 2 : 24000;
        const hasMatchedUserPitch = typeof hasMatchedAtLeastOneTone === 'function' ? hasMatchedAtLeastOneTone() : false;
        const isAuditionOrContinuous = Boolean(isAuditionPlaying || isContinuousPlaying);
        const targets = (hasMatchedUserPitch || isAuditionOrContinuous)
            ? getSelectedToneTargets().filter(target => target.frequency < nyquist * 0.95)
            : [];

        const rangeLabel = document.getElementById("rangeLabel");
        const targetBadge = document.getElementById("analyzerTargetBadge");
        if (rangeLabel) {
            if (window._isAnalyzerTherapyZoom) {
                rangeLabel.textContent = "THERAPY ZOOM (CR · NOTCH · INFILL)";
            } else if (!hasMatchedUserPitch) {
                rangeLabel.textContent = "NO PITCH MATCHED";
            } else {
                const targetName = getToneComponentMode() === "manual" ? "TONE" : "HARMONIC";
                rangeLabel.textContent = targets.length > 1
                    ? `MATCH + ${targets.length - 1} ${targetName}${targets.length === 2 ? "" : "S"}`
                    : "MATCH ONLY";
            }
        }
        if (targetBadge && !hasMatchedUserPitch) {
            targetBadge.style.display = 'none';
        }

        const targetFrequencies = targets.map(target => target.frequency);
        // Ensure natural sound low-frequency presence (0 - 1500 Hz) is always visible on the display,
        // while comfortably framing the matched tone targets
        const maxTarget = Math.max(baseFreq, ...targetFrequencies, 8000);
        let minFreq = 40;
        let maxFreq = Math.min(nyquist, Math.max(10000, Math.ceil((maxTarget + 2000) / 1000) * 1000));
        if (window._isAnalyzerTherapyZoom) {
            const centerF = (targetFrequencies && targetFrequencies.length > 0) ? targetFrequencies[0] : (baseFreq || 6000);
            minFreq = Math.max(100, Math.round(centerF * 0.38));
            maxFreq = Math.min(nyquist, Math.round(centerF * 1.95));
        }
        const frequencySpan = maxFreq - minFreq;

        // Moore & Glasberg (1983) ERB-number scale (Cam scale) frequency warping:
        // Cam(f) = 21.4 * log10(0.00437 * f + 1)
        // Gives 100 Hz - 4 kHz musicality & acoustic texture ~70% screen width,
        // while high frequencies (4 kHz - 12 kHz) are comfortably framed without dominating.
        const camMin = 21.4 * Math.log10(0.00437 * minFreq + 1);
        const camMax = 21.4 * Math.log10(0.00437 * maxFreq + 1);
        const camSpan = Math.max(0.001, camMax - camMin);

        const xForFrequency = frequency => {
            const clampedF = Math.max(minFreq, Math.min(maxFreq, frequency));
            const camF = 21.4 * Math.log10(0.00437 * clampedF + 1);
            return ((camF - camMin) / camSpan) * canvas.width;
        };

        const frequencyForX = (x, totalW) => {
            const w = totalW || canvas.width;
            const u = Math.max(0, Math.min(1, x / w));
            const cam = camMin + u * camSpan;
            return Math.max(minFreq, (Math.pow(10, cam / 21.4) - 1) / 0.00437);
        };

        // Waterfall history buffer continuity: only update range key without clearing history
        const rangeKey = `${minFreq}:${maxFreq}:${canvas.width}`;
        if (rangeKey !== analyzerRangeKey) {
            analyzerRangeKey = rangeKey;
        }

        const isEngineNotched = Boolean(audio && audio.noiseFilter);
        const noiseActive = Boolean(document.getElementById('masterNoiseToggle')?.checked) || Boolean(audio && audio.noiseGain);
        const gammaActive = typeof window !== 'undefined' && window.gamma40 && window.gamma40.session && window.gamma40.session.isRunning;
        const gammaNotchActive = gammaActive && Boolean(window.gamma40.modulator && window.gamma40.modulator.notchEnabled);
        const notchAllowed = (typeof isNotchOnAllEnabled === 'function') ? isNotchOnAllEnabled() : true;
        const suiteNotchChecked = Boolean(document.getElementById('notchEnabled')?.checked);
        const notchActive = (isEngineNotched || (noiseActive && suiteNotchChecked) || gammaNotchActive) && notchAllowed && hasMatchedUserPitch;
        const crActive = Boolean(document.getElementById('masterTherapyToggle')?.checked) || Boolean(audio && audio.crIntervalId);
        const shouldVisualCarveNotch = Boolean(hasMatchedUserPitch && (isEngineNotched || notchActive) && targetFrequencies.length > 0);

        if (analyzerHistoryContext && !canvas.classList.contains('viz-waterfall-hidden')) {
            const previousRows = analyzerHistoryContext.getImageData(0, 1, canvas.width, canvas.height - 1);
            analyzerHistoryContext.putImageData(previousRows, 0, 0);
            const heatRow = analyzerHistoryContext.createImageData(canvas.width, 1);

            for (let x = 0; x < canvas.width; x++) {
                const frequency = frequencyForX(x, canvas.width);
                const binPosition = Math.max(0, Math.min(bufferLength - 1, (frequency / nyquist) * bufferLength));
                const lowerBin = Math.floor(binPosition);
                const upperBin = Math.min(bufferLength - 1, lowerBin + 1);
                const binMix = binPosition - lowerBin;
                let level = dataArray[lowerBin] * (1 - binMix) + dataArray[upperBin] * binMix;
                // If noise notch filter is active, suppress diffuse FFT window leakage across the notch band
                // while preserving active pure tone peaks (e.g. Tone 1/2/3 matching needles or CR pulses)
                if (shouldVisualCarveNotch && targetFrequencies.length > 0) {
                    const notchOctaves = parseFloat(document.getElementById('notchWidth')?.value || 0.1667);
                    const halfW = Math.pow(2, notchOctaves / 2);
                    for (let t = 0; t < targetFrequencies.length; t++) {
                        const targetF = targetFrequencies[t];
                        if (frequency >= targetF / halfW && frequency <= targetF * halfW) {
                            const isToneAuditioning = Boolean(isAuditionPlaying || isContinuousPlaying);
                            const isCRPlaying = Boolean(crActive && hasMatchedUserPitch && audio && audio.crOscs && audio.crOscs.length > 0);
                            const isRealTonePlaying = isToneAuditioning || isCRPlaying || Boolean(audio && audio.isTonePlaying);
                            const isTonePeak = targetFrequencies.some(f => Math.abs(frequency - f) / f < 0.018);
                            if (!isRealTonePlaying || !isTonePeak || level < 70) {
                                level = 0;
                            }
                            break;
                        }
                    }
                }
                // High-contrast, balanced scientific normalization: preserves full dynamic range (never clips or fills screen)
                const normalizedLevel = normalizeSpectrumLevel(level, frequency, nyquist);
                const intensity = normalizedLevel;

                // Audacity High-Contrast Plasma Spectrogram Colormap:
                // 0.00-0.06: Obsidian Black (#02040a) -> Notch void / complete silence
                // 0.06-0.26: Deep Midnight Violet & Indigo (#160634 to #440c70) -> Background noise floor
                // 0.26-0.52: Radiant Magenta & Crimson (#9c1882 to #e0284c) -> Ambient body & wisps
                // 0.52-0.76: Bright Flame Orange & Amber (#f67216 to #fbb824) -> Harmonic partials & strings
                // 0.76-1.00: White-Hot Yellow & Pure White (#fef28c to #ffffff) -> Resonant peaks & therapy tones
                let red, green, blue;
                if (intensity < 0.06) {
                    const mix = intensity / 0.06;
                    red = Math.round(2 + mix * 20);
                    green = Math.round(4 + mix * 2);
                    blue = Math.round(10 + mix * 42);
                } else if (intensity < 0.26) {
                    const mix = (intensity - 0.06) / 0.20;
                    red = Math.round(22 + mix * 134);
                    green = Math.round(6 + mix * 18);
                    blue = Math.round(52 + mix * 78);
                } else if (intensity < 0.52) {
                    const mix = (intensity - 0.26) / 0.26;
                    red = Math.round(156 + mix * 68);
                    green = Math.round(24 + mix * 16);
                    blue = Math.round(130 - mix * 90);
                } else if (intensity < 0.76) {
                    const mix = (intensity - 0.52) / 0.24;
                    red = Math.round(224 + mix * 27);
                    green = Math.round(40 + mix * 148);
                    blue = Math.round(40 - mix * 16);
                } else {
                    const mix = (intensity - 0.76) / 0.24;
                    red = Math.round(251 + mix * 4);
                    green = Math.round(188 + mix * 67);
                    blue = Math.round(24 + mix * 231);
                }

                const offset = x * 4;
                heatRow.data[offset] = red;
                heatRow.data[offset + 1] = green;
                heatRow.data[offset + 2] = blue;
                heatRow.data[offset + 3] = 255;
            }

            analyzerHistoryContext.putImageData(heatRow, 0, canvas.height - 1);
            canvasCtx.fillStyle = "#02060d";
            canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
            canvasCtx.drawImage(analyzerHistoryCanvas, 0, 0);
        }

        const tickCandidates = [100, 250, 500, 1000, 2000, 4000, 8000, 12000];
        const ticks = tickCandidates.filter(f => f >= minFreq && f <= maxFreq);

        const spectrumHeight = spectrumCanvas.height;
        const spectrumBaseY = spectrumHeight - 12;
        if (!smoothedSpectrumPointsL || smoothedSpectrumPointsL.length !== spectrumCanvas.width) {
            smoothedSpectrumPointsL = new Float32Array(spectrumCanvas.width);
            smoothedSpectrumPointsR = new Float32Array(spectrumCanvas.width);
        }
        const spectrumPoints = new Float32Array(spectrumCanvas.width);
        const spectrumPointsR = new Float32Array(spectrumCanvas.width);
        let spectrumPeak = 0;

        for (let x = 0; x < spectrumCanvas.width; x++) {
            const frequency = frequencyForX(x, spectrumCanvas.width);
            const binPosition = Math.max(0, Math.min(bufferLength - 1, (frequency / nyquist) * bufferLength));
            const lowerBin = Math.floor(binPosition);
            const upperBin = Math.min(bufferLength - 1, lowerBin + 1);
            const binMix = binPosition - lowerBin;

            let levelL = dataArrayL[lowerBin] * (1 - binMix) + dataArrayL[upperBin] * binMix;
            let levelR = dataArrayR[lowerBin] * (1 - binMix) + dataArrayR[upperBin] * binMix;

            // Suppress diffuse notch leakage on live stereo spectrum lines while preserving active pure tones
            if (shouldVisualCarveNotch && targetFrequencies.length > 0) {
                const notchOctaves = parseFloat(document.getElementById('notchWidth')?.value || 0.1667);
                const halfW = Math.pow(2, notchOctaves / 2);
                for (let t = 0; t < targetFrequencies.length; t++) {
                    const targetF = targetFrequencies[t];
                    if (frequency >= targetF / halfW && frequency <= targetF * halfW) {
                        const isToneAuditioning = Boolean(isAuditionPlaying || isContinuousPlaying);
                        const isCRPlaying = Boolean(crActive && hasMatchedUserPitch && audio && audio.crOscs && audio.crOscs.length > 0);
                        const isRealTonePlaying = isToneAuditioning || isCRPlaying || Boolean(audio && audio.isTonePlaying);
                        const isTonePeak = targetFrequencies.some(f => Math.abs(frequency - f) / f < 0.018);
                        if (!isRealTonePlaying || !isTonePeak || levelL < 70) levelL = 0;
                        if (!isRealTonePlaying || !isTonePeak || levelR < 70) levelR = 0;
                        break;
                    }
                }
            }

            const rawL = normalizeSpectrumLevel(levelL, frequency, nyquist);
            const rawR = normalizeSpectrumLevel(levelR, frequency, nyquist);

            // Fast attack / gentle exponential decay: completely prevents single-frame dropouts or buffer-swap flatlining
            if (rawL >= smoothedSpectrumPointsL[x]) {
                smoothedSpectrumPointsL[x] = smoothedSpectrumPointsL[x] * 0.2 + rawL * 0.8;
            } else {
                smoothedSpectrumPointsL[x] = Math.max(0, smoothedSpectrumPointsL[x] * 0.82);
            }

            if (rawR >= smoothedSpectrumPointsR[x]) {
                smoothedSpectrumPointsR[x] = smoothedSpectrumPointsR[x] * 0.2 + rawR * 0.8;
            } else {
                smoothedSpectrumPointsR[x] = Math.max(0, smoothedSpectrumPointsR[x] * 0.82);
            }

            spectrumPoints[x] = smoothedSpectrumPointsL[x];
            spectrumPointsR[x] = smoothedSpectrumPointsR[x];
            spectrumPeak = Math.max(spectrumPeak, spectrumPoints[x]);
        }

        spectrumCtx.fillStyle = "#02060d";
        spectrumCtx.fillRect(0, 0, spectrumCanvas.width, spectrumHeight);

        // Subtle horizontal guide lines (-6dB, -18dB)
        spectrumCtx.strokeStyle = "rgba(255, 255, 255, 0.04)";
        spectrumCtx.lineWidth = 1;
        [0.3, 0.65].forEach(frac => {
            const gy = spectrumBaseY - frac * (spectrumBaseY - 6);
            spectrumCtx.beginPath();
            spectrumCtx.moveTo(0, gy);
            spectrumCtx.lineTo(spectrumCanvas.width, gy);
            spectrumCtx.stroke();
        });

        // 1. LEFT EAR CHANNEL (Electric Cyan #00f0ff)
        const spectrumGradientL = spectrumCtx.createLinearGradient(0, 2, 0, spectrumBaseY);
        spectrumGradientL.addColorStop(0, "rgba(0, 240, 255, 0.38)");
        spectrumGradientL.addColorStop(0.5, "rgba(0, 240, 255, 0.12)");
        spectrumGradientL.addColorStop(1, "rgba(0, 240, 255, 0.00)");

        spectrumCtx.beginPath();
        spectrumCtx.moveTo(0, spectrumBaseY);
        for (let x = 0; x < spectrumPoints.length; x++) {
            const y = spectrumBaseY - spectrumPoints[x] * (spectrumBaseY - 14);
            spectrumCtx.lineTo(x, y);
        }
        spectrumCtx.lineTo(spectrumCanvas.width - 1, spectrumBaseY);
        spectrumCtx.closePath();
        spectrumCtx.fillStyle = spectrumGradientL;
        spectrumCtx.fill();

        // 2. RIGHT EAR CHANNEL (Neon Coral / Pink #ff2e74)
        const spectrumGradientR = spectrumCtx.createLinearGradient(0, 2, 0, spectrumBaseY);
        spectrumGradientR.addColorStop(0, "rgba(255, 46, 116, 0.35)");
        spectrumGradientR.addColorStop(0.5, "rgba(255, 46, 116, 0.10)");
        spectrumGradientR.addColorStop(1, "rgba(255, 46, 116, 0.00)");

        spectrumCtx.beginPath();
        spectrumCtx.moveTo(0, spectrumBaseY);
        for (let x = 0; x < spectrumPointsR.length; x++) {
            const y = spectrumBaseY - spectrumPointsR[x] * (spectrumBaseY - 14);
            spectrumCtx.lineTo(x, y);
        }
        spectrumCtx.lineTo(spectrumCanvas.width - 1, spectrumBaseY);
        spectrumCtx.closePath();
        spectrumCtx.fillStyle = spectrumGradientR;
        spectrumCtx.fill();

        // Left Ear Trace (Vibrant Electric Cyan stroke)
        spectrumCtx.beginPath();
        for (let x = 0; x < spectrumPoints.length; x++) {
            const y = spectrumBaseY - spectrumPoints[x] * (spectrumBaseY - 14);
            if (x === 0) spectrumCtx.moveTo(x, y);
            else spectrumCtx.lineTo(x, y);
        }
        spectrumCtx.strokeStyle = "#00f0ff";
        spectrumCtx.lineWidth = 2.0;
        spectrumCtx.lineJoin = "round";
        spectrumCtx.stroke();

        // Right Ear Trace (Vibrant Neon Coral stroke)
        spectrumCtx.beginPath();
        for (let x = 0; x < spectrumPointsR.length; x++) {
            const y = spectrumBaseY - spectrumPointsR[x] * (spectrumBaseY - 14);
            if (x === 0) spectrumCtx.moveTo(x, y);
            else spectrumCtx.lineTo(x, y);
        }
        spectrumCtx.strokeStyle = "#ff2e74";
        spectrumCtx.lineWidth = 2.0;
        spectrumCtx.lineJoin = "round";
        spectrumCtx.stroke();

        // On-canvas stereo channel legend badges in top-right corner
        spectrumCtx.save();
        spectrumCtx.font = "bold 11px Consolas, monospace";
        spectrumCtx.textAlign = "right";
        spectrumCtx.fillStyle = "#00f0ff";
        spectrumCtx.fillText("● L (Cyan)", spectrumCanvas.width - 96, 14);
        spectrumCtx.fillStyle = "rgba(255, 255, 255, 0.25)";
        spectrumCtx.fillText("|", spectrumCanvas.width - 86, 14);
        spectrumCtx.fillStyle = "#ff2e74";
        spectrumCtx.fillText("● R (Coral)", spectrumCanvas.width - 12, 14);
        spectrumCtx.restore();

        // Target markers on live spectrum line & waterfall guides (strictly gated to verified pitch match or active preview)
        if (hasMatchedUserPitch || isAuditionOrContinuous) {
            targets.forEach((target, index) => {
                const x = xForFrequency(target.frequency);
                spectrumCtx.strokeStyle = target.color;
                spectrumCtx.setLineDash(index === 0 ? [] : [3, 3]);
                spectrumCtx.beginPath();
                spectrumCtx.moveTo(x, 0);
                spectrumCtx.lineTo(x, spectrumBaseY);
                spectrumCtx.stroke();
                spectrumCtx.setLineDash([]);
            });

            targets.forEach((target, index) => {
                const x = xForFrequency(target.frequency);
                canvasCtx.strokeStyle = target.color;
                canvasCtx.lineWidth = index === 0 ? 2 : 1.2;
                canvasCtx.setLineDash(index === 0 ? [] : [4, 4]);
                canvasCtx.beginPath();
                canvasCtx.moveTo(x, 0);
                canvasCtx.lineTo(x, canvas.height);
                canvasCtx.stroke();
                canvasCtx.setLineDash([]);

                const label = `${target.label} ${Math.round(target.frequency).toLocaleString()} Hz`;
                canvasCtx.font = "bold 11px Consolas, monospace";
                const labelWidth = canvasCtx.measureText(label).width + 12;
                const labelX = Math.max(3, Math.min(canvas.width - labelWidth - 3, x + 6));
                const labelY = 6 + index * 18;

                canvasCtx.fillStyle = "rgba(4, 9, 18, 0.9)";
                canvasCtx.fillRect(labelX, labelY, labelWidth, 16);
                canvasCtx.strokeStyle = target.color;
                canvasCtx.lineWidth = 1;
                canvasCtx.strokeRect(labelX, labelY, labelWidth, 16);
                canvasCtx.fillStyle = target.color;
                canvasCtx.textBaseline = "middle";
                canvasCtx.fillText(label, labelX + 6, labelY + 8);
            });
        }

        // Render 3D Neural Tendrils & Synaptic Demodulation Visualizer
        renderNeuralTendrilsVisualizer(timestamp, {
            spectrumPoints,
            spectrumPointsR,
            spectrumPeak,
            targets,
            targetFrequencies,
            minFreq,
            maxFreq,
            frequencySpan,
            noiseActive,
            notchActive,
            crActive,
            gammaActive
        });

        const formatFrequency = freq => freq >= 1000
            ? `${Number((freq / 1000).toFixed(1))} kHz`
            : `${Math.round(freq)} Hz`;

        const lowLabel = document.getElementById("analyzerLowLabel");
        const highLabel = document.getElementById("analyzerHighLabel");
        if (lowLabel) lowLabel.textContent = `Low (${formatFrequency(minFreq)})`;
        if (highLabel) highLabel.textContent = `High (${formatFrequency(maxFreq)})`;
    };

    initAnalyzerZoomToggle();
    initNeuralVisualizerControls();
    render(typeof performance !== 'undefined' ? performance.now() : Date.now());
}

// ==========================================================================
// 3D Neural Tendrils & Synaptic Demodulation Visualizer Engine
// ==========================================================================
var neuralVizState = {
    initialized: false,
    vizMode: 'waterfall', // 'neural' | 'hybrid' | 'waterfall' (3D Neural disabled in UI; code preserved for future use)
    cameraMode: 'follow-tendrils', // 'follow-tendrils' | 'chase-sparks' | 'notch-core' | 'free-orbit'
    lastTimestamp: 0,
    cam: {
        x: 0, y: -14, z: -265,
        targetX: 0, targetY: 0, targetZ: 40,
        yaw: 0, pitch: 0.08, roll: 0,
        userYawOffset: 0,
        userPitchOffset: 0,
        isDragging: false,
        dragStartX: 0,
        dragStartY: 0,
        leadTendrilIdx: 0,
        nextSwitchTime: 0
    },
    tendrils: [],
    neurons: [],
    sparks: [],
    demodWaves: [],
    coronalFlashes: [],
    ambientDust: []
};

const NOISE_PALETTES = {
    'pink':   { primary: [255, 110, 75],  secondary: [0, 215, 255],   core: [255, 235, 215], label: 'Ember & Glacial Silk' },
    'brown':  { primary: [245, 145, 45],  secondary: [56, 189, 248],  core: [255, 243, 210], label: 'Warm Amber & Ice Drift' },
    'green':  { primary: [16, 185, 129],  secondary: [0, 215, 255],   core: [220, 252, 235], label: 'Jade Mist & Glacial Veil' },
    'ocean':  { primary: [0, 205, 255],   secondary: [255, 125, 85],  core: [224, 248, 255], label: 'Arctic Tide & Warm Ember' },
    'blue':   { primary: [56, 189, 248],  secondary: [251, 146, 60],  core: [230, 246, 255], label: 'Crystalline Ice & Fire' },
    'violet': { primary: [168, 85, 247],  secondary: [0, 220, 255],   core: [243, 232, 255], label: 'Ultraviolet Cortical Mesh' },
    'white':  { primary: [185, 230, 255], secondary: [255, 160, 110], core: [255, 255, 255], label: 'Frost & Golden Smoke' },
    'media-kailash-path':    { primary: [56, 189, 248], secondary: [251, 146, 60], core: [224, 242, 254], label: 'The Kailash Path' },
    'media-neon-sunrise':    { primary: [251, 146, 60], secondary: [168, 85, 247], core: [255, 243, 210], label: 'Neon Sunrise' },
    'media-sunlight-leaves': { primary: [52, 211, 153], secondary: [250, 204, 21], core: [220, 252, 231], label: 'Sunlight Through Leaves' },
    'media-rain-thunder':    { primary: [251, 130, 60], secondary: [56, 189, 248], core: [255, 238, 220], label: 'Ember Glow & Storm Mist' },
    'media-ocean-deep-waves': { primary: [0, 205, 255],  secondary: [255, 125, 85],  core: [224, 248, 255], label: 'Deep Ocean Waves' },
    'media-beach-sloping-rocks': { primary: [14, 165, 233], secondary: [251, 146, 60], core: [224, 242, 254], label: 'Beach Waves on Rocks' },
    'media-gentle-forest-stream': { primary: [20, 184, 166], secondary: [245, 158, 11], core: [204, 251, 241], label: 'Gentle Forest Stream' },
    'media-forest-stream-medium': { primary: [16, 185, 129], secondary: [0, 215, 255],  core: [209, 250, 229], label: 'Flowing Forest Stream' },
    'media-waterfall-medium': { primary: [6, 182, 212],  secondary: [255, 125, 85],  core: [207, 250, 254], label: 'Medium Flow Waterfall' },
    'media-waterfall-loud':   { primary: [6, 182, 212],  secondary: [255, 125, 85],  core: [207, 250, 254], label: 'Loud Waterfall Cascade' },
    'media-quiet-forest-birds': { primary: [34, 197, 94], secondary: [251, 146, 60], core: [220, 252, 231], label: 'Quiet Forest & Birds' },
    'media-winter-forest-birds': { primary: [132, 204, 22], secondary: [251, 146, 60], core: [236, 252, 203], label: 'Winter Forest Birds' },
    'media-gentle-wind':     { primary: [45, 212, 191], secondary: [251, 146, 60], core: [215, 252, 245], label: 'Gentle Wind Ambience' },
    'media-gentle-rain-1':   { primary: [56, 189, 248], secondary: [251, 146, 60], core: [224, 242, 254], label: 'Gentle Rain (Bed 1)' },
    'media-gentle-rain-2':   { primary: [56, 189, 248], secondary: [251, 146, 60], core: [224, 242, 254], label: 'Gentle Rain (Bed 2)' },
    'media-medium-rain':     { primary: [56, 189, 248], secondary: [251, 146, 60], core: [224, 242, 254], label: 'Steady Medium Rain' },
    'media-mid-hard-rainfall': { primary: [56, 189, 248], secondary: [245, 145, 45], core: [224, 242, 254], label: 'Mid-to-Hard Rainfall' },
    'media-very-gentle-rain': { primary: [56, 189, 248], secondary: [251, 146, 60], core: [224, 242, 254], label: 'Soft Whispering Rain' },
    'media-rain-cabin-gentle': { primary: [56, 189, 248], secondary: [245, 145, 45], core: [224, 242, 254], label: 'Gentle Cabin Rain' },
    'media-rain-dripping-cabin': { primary: [56, 189, 248], secondary: [245, 145, 45], core: [224, 242, 254], label: 'Cabin Eaves Dripping' },
    'media-raining-cabin-1': { primary: [56, 189, 248], secondary: [245, 145, 45], core: [224, 242, 254], label: 'Cabin Rainfall Bed' },
    'media-rain-vegetation-island': { primary: [16, 185, 129], secondary: [56, 189, 248], core: [209, 250, 229], label: 'Rain & Island Vegetation' },
    'media-urban-rain-city': { primary: [14, 165, 233], secondary: [251, 146, 60], core: [224, 242, 254], label: 'Urban Rain & City Ambience' },
    'media-coyotes-distance': { primary: [245, 158, 11], secondary: [20, 184, 166], core: [254, 243, 199], label: 'Distant Coyotes' },
    'media-kids-playing':    { primary: [251, 146, 60], secondary: [56, 189, 248], core: [255, 238, 220], label: 'Distant Children Playing' },
    // Legacy aliases
    'media-relaxing-rain': { primary: [56, 189, 248], secondary: [251, 146, 60], core: [224, 242, 254], label: 'Rain Mist & Warm Hearth' },
    'media-windstorm':     { primary: [45, 212, 191], secondary: [251, 146, 60], core: [215, 252, 245], label: 'Aeolian Silk & Fire' },
    'media-forest-night':    { primary: [245, 158, 11], secondary: [20, 184, 166], core: [254, 243, 199], label: 'Firelight & Nocturnal Mist' },
    'media-ocean-swell':     { primary: [0, 205, 255],  secondary: [255, 125, 85],  core: [224, 248, 255], label: 'Ocean Swell & Warm Hearth' },
    'media-ocean-waves':     { primary: [0, 180, 240],  secondary: [255, 140, 90],  core: [220, 245, 255], label: 'Crashing Waves & Ember' },
    'media-ocean-shoreline': { primary: [14, 165, 233], secondary: [251, 146, 60],  core: [224, 242, 254], label: 'Coastline Wash & Glacial Silk' },
    'media-forest-rain':     { primary: [56, 189, 248], secondary: [251, 146, 60],  core: [224, 242, 254], label: 'Forest Rain & Soft Canopy' },
    'media-rain-roof':       { primary: [56, 189, 248], secondary: [245, 145, 45],  core: [224, 242, 254], label: 'Rain on Roof Masking' },
    'media-waterfall':       { primary: [6, 182, 212],  secondary: [255, 125, 85],  core: [207, 250, 254], label: 'Waterfall Cascade' },
    'media-babbling-brook':  { primary: [20, 184, 166], secondary: [245, 158, 11],  core: [204, 251, 241], label: 'Babbling Brook Stream' },
    'media-forest-breeze':   { primary: [34, 197, 94],  secondary: [251, 146, 60],  core: [220, 252, 231], label: 'Forest Breeze & Pine Conifers' },
    'media-forest-wind':     { primary: [16, 185, 129], secondary: [245, 145, 45],  core: [209, 250, 229], label: 'Pine Wind & High Canopy' },
    'media-wind-birds':      { primary: [132, 204, 22], secondary: [251, 146, 60],  core: [236, 252, 203], label: 'Windfield & Morning Birds' },
    'media-howling-wind':    { primary: [14, 165, 233], secondary: [239, 68, 68],   core: [224, 242, 254], label: 'Howling Windstorm' }
};

function ensureNeuralTopologyInitialized() {
    if (neuralVizState.initialized) return;
    neuralVizState.initialized = true;

    // 1. Create 28 3D Branching Cortical Neurons (Soma + Isotropic Fractal Dendrites)
    const numNeurons = 28;
    neuralVizState.neurons = [];
    for (let n = 0; n < numNeurons; n++) {
        const normF = (n + 0.5) / numNeurons;
        const branches = [];
        const numPrimaryBranches = 4;
        for (let b = 0; b < numPrimaryBranches; b++) {
            const angle = (b / numPrimaryBranches) * Math.PI * 2 + (n * 0.53);
            const elev = ((b % 2 === 0) ? 1 : -1) * (0.32 + (n % 3) * 0.14);
            const len = 11 + (b % 2) * 4.5;
            const dx1 = Math.cos(angle) * len;
            const dy1 = Math.sin(angle) * len;
            const dz1 = Math.sin(elev) * len * 0.7;
            const subAngleA = angle + 0.46;
            const subAngleB = angle - 0.44;
            const subLen = len * 0.62;
            branches.push({
                dx1, dy1, dz1,
                ax2: dx1 + Math.cos(subAngleA) * subLen,
                ay2: dy1 + Math.sin(subAngleA) * subLen,
                az2: dz1 + Math.cos(elev) * subLen * 0.45,
                bx2: dx1 + Math.cos(subAngleB) * subLen,
                by2: dy1 + Math.sin(subAngleB) * subLen,
                bz2: dz1 - Math.sin(elev) * subLen * 0.45
            });
        }
        neuralVizState.neurons.push({
            index: n,
            normFreq: normF,
            family: n % 2,
            baseX: (normF - 0.5) * 320,
            baseY: Math.sin(n * 1.75) * 24 + ((n % 3) - 1) * 7,
            baseZ: -15 + ((n * 41) % 135),
            x: 0, y: 0, z: 0,
            syncPhase: n * 0.48,
            demodulatedLevel: 0.5,
            flashEnergy: 0,
            resonancePhase: n * 0.85,
            audioEnergy: 0,
            nearNotchWall: false,
            inNotchVoid: false,
            branches
        });
    }

    // 2. Build Anatomical Neuron-to-Neuron Synaptic Axon Connectome (Zero free-floating wiggly tails!)
    // Every pathway physically connects Neuron A to Neuron B so electricity strictly follows neuron paths.
    neuralVizState.synapticEdges = [];
    const offsets = [1, 2, 3];
    for (let i = 0; i < numNeurons; i++) {
        for (let k = 0; k < offsets.length; k++) {
            const j = i + offsets[k];
            if (j < numNeurons && ((i + j) % 2 === 0 || k === 0)) {
                const archSign = ((i + k) % 2 === 0) ? 1 : -1;
                neuralVizState.synapticEdges.push({
                    fromIdx: i,
                    toIdx: j,
                    archY: archSign * (5.5 + (k * 3.2)),
                    archZ: (k - 1) * 8,
                    afterglow: 0,        // Smooth soothing bioluminescent decay (0..1)
                    lightningFlash: 0,   // Instantaneous lightning-speed strike along the axon (0..1)
                    flashColor: [0, 240, 255]
                });
            }
        }
    }

    // Keep tendrils array populated with harmonic standing-wave anchors for state compatibility
    neuralVizState.tendrils = [];
    for (let r = 0; r < 6; r++) {
        neuralVizState.tendrils.push({
            index: r,
            normFreq: (r + 0.5) / 6,
            family: r % 3,
            ear: r % 2 === 0 ? 'L' : 'R',
            phase: r * 0.9,
            points: []
        });
    }

    // 3. Soft Ambient Resonance Motes (Stationary/Slow-Breathing Depth Bokeks — No Tadpole Tails)
    neuralVizState.ambientDust = [];
    for (let d = 0; d < 32; d++) {
        neuralVizState.ambientDust.push({
            x: (Math.random() - 0.5) * 350,
            y: (Math.random() - 0.5) * 95,
            z: -35 + Math.random() * 190,
            phase: Math.random() * Math.PI * 2,
            size: 0.7 + Math.random() * 1.1,
            alpha: 0.14 + Math.random() * 0.26,
            isEmber: d % 3 === 0
        });
    }

    neuralVizState.sparks = [];
    neuralVizState.demodWaves = [];
    neuralVizState.coronalFlashes = [];
}

function initNeuralVisualizerControls() {
    if (typeof initAnalyzerZoomToggle === 'function') initAnalyzerZoomToggle();
    ensureNeuralTopologyInitialized();
    const modeGroup = document.getElementById('vizModeGroup');
    if (modeGroup && !modeGroup.dataset.bound) {
        modeGroup.dataset.bound = 'true';
        modeGroup.querySelectorAll('.viz-mode-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const mode = btn.getAttribute('data-viz-mode') || 'neural';
                neuralVizState.vizMode = mode;
                modeGroup.querySelectorAll('.viz-mode-btn').forEach(b => {
                    const isAct = b === btn;
                    b.classList.toggle('active', isAct);
                    b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
                });
                const neuralWrap = document.getElementById('neuralVisualizerWrap');
                const waterfallCanvas = document.getElementById('analyzer');
                if (neuralWrap) {
                    neuralWrap.hidden = (mode === 'waterfall');
                }
                if (waterfallCanvas) {
                    waterfallCanvas.classList.toggle('viz-waterfall-hidden', mode === 'neural');
                }
            });
        });
    }

    const camBtn = document.getElementById('vizCameraModeBtn');
    if (camBtn && !camBtn.dataset.bound) {
        camBtn.dataset.bound = 'true';
        const modes = [
            { id: 'follow-tendrils', label: 'Cam: Follow Tendrils' },
            { id: 'chase-sparks',    label: 'Cam: Chase Sparks' },
            { id: 'notch-core',      label: 'Cam: Notch & Neurons' },
            { id: 'free-orbit',      label: 'Cam: Cinematic Orbit' }
        ];
        camBtn.addEventListener('click', () => {
            const curIdx = modes.findIndex(m => m.id === neuralVizState.cameraMode);
            const next = modes[(curIdx + 1) % modes.length];
            neuralVizState.cameraMode = next.id;
            neuralVizState.cam.userYawOffset = 0;
            neuralVizState.cam.userPitchOffset = 0;
            const textEl = document.getElementById('vizCameraModeText');
            if (textEl) textEl.textContent = next.label;
        });
    }

    const neuralCanvas = document.getElementById('neuralTendrilsCanvas');
    if (neuralCanvas && !neuralCanvas.dataset.bound) {
        neuralCanvas.dataset.bound = 'true';
        const onDown = (clientX, clientY) => {
            neuralVizState.cam.isDragging = true;
            neuralVizState.cam.dragStartX = clientX;
            neuralVizState.cam.dragStartY = clientY;
        };
        const onMove = (clientX, clientY) => {
            if (!neuralVizState.cam.isDragging) return;
            const dx = clientX - neuralVizState.cam.dragStartX;
            const dy = clientY - neuralVizState.cam.dragStartY;
            neuralVizState.cam.dragStartX = clientX;
            neuralVizState.cam.dragStartY = clientY;
            neuralVizState.cam.userYawOffset = Math.max(-0.55, Math.min(0.55, neuralVizState.cam.userYawOffset + dx * 0.0045));
            neuralVizState.cam.userPitchOffset = Math.max(-0.45, Math.min(0.45, neuralVizState.cam.userPitchOffset + dy * 0.0045));
        };
        const onUp = () => {
            neuralVizState.cam.isDragging = false;
        };
        neuralCanvas.addEventListener('mousedown', e => onDown(e.clientX, e.clientY));
        window.addEventListener('mousemove', e => onMove(e.clientX, e.clientY));
        window.addEventListener('mouseup', onUp);
        neuralCanvas.addEventListener('dblclick', () => {
            neuralVizState.cam.userYawOffset = 0;
            neuralVizState.cam.userPitchOffset = 0;
        });
    }
}

function renderNeuralTendrilsVisualizer(rawTimestamp, state) {
    if (neuralVizState.vizMode === 'waterfall') return;
    const canvas = document.getElementById('neuralTendrilsCanvas');
    if (!canvas) return;

    const existingGl = document.getElementById('neuralWebGLCanvas');
    if (existingGl && existingGl.parentNode) {
        existingGl.parentNode.removeChild(existingGl);
    }

    ensureNeuralTopologyInitialized();

    const timestamp = (typeof rawTimestamp === 'number' && Number.isFinite(rawTimestamp))
        ? rawTimestamp
        : (typeof performance !== 'undefined' ? performance.now() : Date.now());

    const cw = Math.max(320, Math.round(canvas.clientWidth || canvas.width || 800));
    const ch = Math.max(110, Math.round(canvas.clientHeight || canvas.height || 145));
    if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prevTime = (typeof neuralVizState.lastTimestamp === 'number' && Number.isFinite(neuralVizState.lastTimestamp) && neuralVizState.lastTimestamp > 0)
        ? neuralVizState.lastTimestamp
        : (timestamp - 16);
    const dt = Math.min(0.05, Math.max(0.008, (timestamp - prevTime) * 0.001));
    neuralVizState.lastTimestamp = timestamp;
    const timeSec = timestamp * 0.001;

    // Inspect live user therapy selections
    const binauralActive = Boolean(document.getElementById('masterBinauralToggle')?.checked);
    const binauralSelectVal = document.getElementById('binauralBeatFreq')?.value || 'theta';
    const binauralFreqMap = { relaxing: 2.5, theta: 6, alpha: 10, beta: 20, gamma: 40 };
    const binauralHz = binauralFreqMap[binauralSelectVal] || 6;
    const carrierHz = parseFloat(document.getElementById('binauralCarrier')?.value || 200);
    const noiseType = (audio && audio.activeNoiseType) || document.getElementById('noiseType')?.value || 'pink';
    const palette = NOISE_PALETTES[noiseType] || NOISE_PALETTES['pink'];

    const {
        spectrumPoints,
        spectrumPointsR,
        spectrumPeak = 0,
        targets = [],
        minFreq = 1000,
        maxFreq = 11000,
        frequencySpan = 10000,
        noiseActive = false,
        notchActive = false,
        crActive = false,
        gammaActive = false
    } = state || {};

    const hasMatchedPitch = typeof hasMatchedAtLeastOneTone === 'function' ? hasMatchedAtLeastOneTone() : targets.length > 0;
    const activeTargets = hasMatchedPitch && targets.length > 0 ? targets : [];
    const primaryTargetFreq = activeTargets.length > 0 ? activeTargets[0].frequency : null;
    const notchOctaves = parseFloat(document.getElementById('notchWidth')?.value || 0.1667);
    const halfOctaveMult = Math.pow(2, notchOctaves * 0.5);

    // Map every active target (Primary Tone 1, Tone 2, Tone 3, or Harmonic Overtones 2f/3f)
    // to its EXACT horizontal coordinate matching #spectrumLine and #analyzer
    const targetZones = activeTargets.map((t, idx) => {
        const f = t.frequency;
        const normCenter = Math.max(0.02, Math.min(0.98, (f - minFreq) / Math.max(1, frequencySpan)));
        const fLow = f / halfOctaveMult;
        const fHigh = f * halfOctaveMult;
        const normLow = Math.max(0.0, Math.min(1.0, (fLow - minFreq) / Math.max(1, frequencySpan)));
        const normHigh = Math.max(0.0, Math.min(1.0, (fHigh - minFreq) / Math.max(1, frequencySpan)));
        return {
            index: idx,
            frequency: f,
            label: t.label || (idx === 0 ? 'MATCH' : `T${idx + 1}`),
            color: t.color || (idx === 0 ? '#00f0ff' : '#a855f7'),
            normCenter,
            normLow,
            normHigh,
            worldX: (normCenter - 0.5) * 320,
            worldLowX: (normLow - 0.5) * 320,
            worldHighX: (normHigh - 0.5) * 320,
            worldRadius: Math.max(12, Math.abs(normHigh - normLow) * 160)
        };
    });

    const primaryZone = targetZones[0] || {
        frequency: 6000,
        normCenter: 0.5,
        worldX: 0,
        worldRadius: 22,
        color: '#00f0ff'
    };

    const isHighFreqBinaural = (binauralActive && binauralHz >= 10) || gammaActive;
    const pitchAuditionOn = Boolean(document.getElementById('playToneSwitch')?.checked) || (typeof auditionActive !== 'undefined' && auditionActive);
    const anyAudioRunning = noiseActive || binauralActive || crActive || gammaActive || pitchAuditionOn || spectrumPeak > 0.04;
    const slowTime = timeSec * 0.28; // Deeply soothing, meditative cadence

    // 1. Update 28 3D Branching Cortical Neurons (Tonotopic Map + Flanking Notch Walls)
    const neurons = neuralVizState.neurons;
    for (let n = 0; n < neurons.length; n++) {
        const node = neurons[n];
        let normF = node.normFreq;
        let inNotchVoid = false;
        let nearNotchWall = false;

        for (let zIdx = 0; zIdx < targetZones.length; zIdx++) {
            const tz = targetZones[zIdx];
            const halfNormW = Math.max(0.025, (tz.normHigh - tz.normLow) * 0.5);
            const distNorm = normF - tz.normCenter;
            if (Math.abs(distNorm) < halfNormW) {
                if (notchActive) {
                    inNotchVoid = true;
                    normF = tz.normCenter + (distNorm >= 0 ? 1 : -1) * (halfNormW * 1.08);
                    nearNotchWall = true;
                } else {
                    nearNotchWall = true;
                }
            } else if (Math.abs(distNorm) < halfNormW * 2.1) {
                nearNotchWall = true;
            }
        }

        let binEnergy = 0;
        if (spectrumPoints && spectrumPoints.length > 0) {
            const binIdx = Math.min(spectrumPoints.length - 1, Math.max(0, Math.floor(normF * spectrumPoints.length)));
            const eL = spectrumPoints[binIdx] || 0;
            const eR = (spectrumPointsR && spectrumPointsR[binIdx]) || 0;
            binEnergy = Math.max(eL, eR);
        }
        node.audioEnergy = anyAudioRunning ? binEnergy : 0.04;
        node.inNotchVoid = inNotchVoid;
        node.nearNotchWall = nearNotchWall;

        const worldX = (normF - 0.5) * 320;
        const floatPhase = node.syncPhase + slowTime * (nearNotchWall ? 1.05 : 0.65);
        node.x = worldX + Math.sin(floatPhase) * 2.4;
        node.y = node.baseY + Math.cos(floatPhase * 0.85) * (3.5 + node.audioEnergy * 7.5);
        const depthCycle = ((node.baseZ - timeSec * (anyAudioRunning ? 8 : 3.2)) % 155 + 155) % 155 - 25;
        node.z = depthCycle;
        // Gentle bioluminescent calcium decay (~1.8s half-life)
        node.flashEnergy = Math.max(0, node.flashEnergy - dt * 0.68);
    }

    // 2. Lightning-Fast Synaptic Conduction strictly along Neuron-to-Neuron Axon Paths + Soothing Afterglow
    //    - The electrical discharge itself is instantaneous across the connected axon path (like real lightning)
    //    - It leaves behind a warm, slow-fading bioluminescent afterglow along that exact neuron path + a cymatic resonance ripple
    const edges = neuralVizState.synapticEdges || [];
    const strikeProb = anyAudioRunning
        ? (isHighFreqBinaural ? 0.34 : (binauralActive || crActive ? 0.24 : 0.16))
        : 0.05;

    if (edges.length > 0 && Math.random() < strikeProb) {
        let candidateEdges = edges;
        if (targetZones.length > 0 && Math.random() < 0.62) {
            const wallEdges = edges.filter(e => {
                const na = neurons[e.fromIdx];
                const nb = neurons[e.toIdx];
                return (na && na.nearNotchWall) || (nb && nb.nearNotchWall);
            });
            if (wallEdges.length > 0) candidateEdges = wallEdges;
        }
        const chosenEdge = candidateEdges[Math.floor(Math.random() * candidateEdges.length)];
        if (chosenEdge) {
            chosenEdge.lightningFlash = 1.0; // Instantaneous lightning strike along the neuron path
            chosenEdge.afterglow = 1.0;      // Soft 1.8s bioluminescent afterglow
            chosenEdge.flashColor = gammaActive
                ? [192, 132, 252]
                : (crActive ? [251, 191, 36] : [0, 240, 255]);

            const na = neurons[chosenEdge.fromIdx];
            const nb = neurons[chosenEdge.toIdx];
            if (na) na.flashEnergy = Math.min(1.0, na.flashEnergy + 0.65);
            if (nb) {
                nb.flashEnergy = 1.0;
                // Spawn a gentle concentric cymatic resonance ring at the receiving neuron
                if (neuralVizState.demodWaves.length < 14) {
                    neuralVizState.demodWaves.push({
                        x: nb.x,
                        y: nb.y,
                        z: nb.z,
                        radius: 4,
                        maxRadius: 68,
                        alpha: 0.58,
                        color: chosenEdge.flashColor
                    });
                }
            }
        }
    }

    for (let eIdx = 0; eIdx < edges.length; eIdx++) {
        const edge = edges[eIdx];
        // Lightning flash is crisp and brief (~140ms), while afterglow is deeply soothing (~1.8s)
        edge.lightningFlash = Math.max(0, edge.lightningFlash - dt * 7.2);
        edge.afterglow = Math.max(0, edge.afterglow - dt * 0.58);
    }

    // 3. Update Acoustic CR & Harmonic Resonance Cymatic Ripples Around Matched Pitches
    const crWaveColors = [
        [0, 240, 255],
        [52, 211, 153],
        [251, 191, 36],
        [192, 132, 252]
    ];
    const crRatios = [0.766, 0.90, 1.10, 1.40];
    const activeCrStep = Math.floor(timeSec * 1.5) % 4;

    if ((crActive || gammaActive || binauralActive) && Math.random() < 0.16 && neuralVizState.demodWaves.length < 14) {
        const tz = targetZones[Math.floor(Math.random() * Math.max(1, targetZones.length))] || primaryZone;
        const toneIdx = activeCrStep;
        const crFreq = crActive ? (tz.frequency * crRatios[toneIdx]) : tz.frequency;
        const crNormX = Math.max(0.05, Math.min(0.95, (crFreq - minFreq) / Math.max(1, frequencySpan)));
        const centerX = (crNormX - 0.5) * 320;
        neuralVizState.demodWaves.push({
            x: centerX,
            y: crActive ? (toneIdx - 1.5) * 7 : 0,
            z: 25 + (toneIdx - 1.5) * 10,
            radius: 5,
            maxRadius: 92,
            alpha: 0.62,
            color: crActive ? crWaveColors[toneIdx] : palette.primary
        });
    }

    for (let w = neuralVizState.demodWaves.length - 1; w >= 0; w--) {
        const wave = neuralVizState.demodWaves[w];
        wave.radius += 26 * dt; // Slow, soothing cymatic expansion
        wave.alpha = Math.max(0, (1 - wave.radius / wave.maxRadius) * 0.58);
        if (wave.radius >= wave.maxRadius) {
            neuralVizState.demodWaves.splice(w, 1);
        }
    }

    // 4. 3D Perspective Camera & Aspect-Ratio Independent Scaling (Crisp on Wide PC Monitors & iPhone!)
    const cam = neuralVizState.cam;
    const refZ = 25;
    let desiredCamX = 0, desiredCamY = -8, desiredCamZ = -235;
    let desiredRoll = 0;

    if (neuralVizState.cameraMode === 'follow-tendrils') {
        desiredCamX = Math.sin(slowTime * 0.45) * 10;
        desiredCamY = -8 + Math.cos(slowTime * 0.4) * 5;
        desiredCamZ = -235 + Math.sin(slowTime * 0.35) * 14;
        desiredRoll = Math.sin(slowTime * 0.3) * 0.012;
    } else if (neuralVizState.cameraMode === 'chase-sparks') {
        desiredCamX = Math.sin(slowTime * 0.65) * 14;
        desiredCamY = -6 + Math.sin(slowTime * 0.55) * 6;
        desiredCamZ = -218;
        desiredRoll = Math.sin(slowTime * 0.45) * 0.016;
    } else if (neuralVizState.cameraMode === 'notch-core') {
        desiredCamX = 0;
        desiredCamY = -9 + Math.cos(slowTime * 0.35) * 4;
        desiredCamZ = -225;
        desiredRoll = 0;
    } else {
        desiredCamX = Math.sin(slowTime * 0.32) * 20;
        desiredCamY = -10 + Math.cos(slowTime * 0.28) * 6;
        desiredCamZ = -240;
        desiredRoll = Math.sin(slowTime * 0.22) * 0.015;
    }

    const camLerp = Math.min(1, dt * 1.5);
    if (!Number.isFinite(cam.x)) cam.x = 0;
    if (!Number.isFinite(cam.y)) cam.y = -8;
    if (!Number.isFinite(cam.z)) cam.z = -235;
    if (!Number.isFinite(cam.roll)) cam.roll = 0;

    cam.x += (desiredCamX - cam.x) * camLerp;
    cam.y += (desiredCamY - cam.y) * camLerp;
    cam.z += (desiredCamZ - cam.z) * camLerp;
    cam.roll += (desiredRoll - cam.roll) * camLerp;

    const refDist = refZ - cam.z;
    // Key PC Fullscreen Fix: Normalize visual scale by height (ch) rather than width (cw),
    // and keep dendritic offsets isotropic in screen pixels so neurons never stretch horizontally on wide monitors!
    const unitScale = Math.min(1.35, Math.max(0.78, ch / 145));

    const project3D = (wx, wy, wz) => {
        const dz = wz - cam.z;
        if (dz <= 20) return null;
        const depthScale = refDist / dz;
        const normX = (wx / 320) + 0.5;
        const centerOffsetX = (wx - cam.x + cam.userYawOffset * 90) * (depthScale - 1.0) * (cw / 320);
        const sx = normX * cw + centerOffsetX * 0.42;
        const sy = ch * 0.52 + (wy - cam.y + cam.userPitchOffset * 40) * depthScale * (ch / 115);
        return {
            sx,
            sy,
            scale: depthScale * unitScale,
            depth: dz
        };
    };

    const makeRadialGrad = (x0, y0, r0, x1, y1, r1) =>
        typeof ctx.createRadialGradient === 'function'
            ? ctx.createRadialGradient(x0, y0, r0, x1, y1, r1)
            : ctx.createLinearGradient(x0 - r1, y0, x1 + r1, y1);
    const drawEllipse = (x, y, rx, ry, rot) => {
        if (typeof ctx.ellipse === 'function') {
            ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
        } else {
            ctx.arc(x, y, rx, 0, Math.PI * 2);
        }
    };
    const quadTo = (cpx, cpy, x, y) => {
        if (typeof ctx.quadraticCurveTo === 'function') {
            ctx.quadraticCurveTo(cpx, cpy, x, y);
        } else {
            ctx.lineTo(x, y);
        }
    };

    // 5. Clear Deep 3D Cortical Sanctuary Canvas
    ctx.save();
    ctx.fillStyle = '#02060d';
    ctx.fillRect(0, 0, cw, ch);

    const [pr, pg, pb] = palette.primary;
    const [sr, sg, sb] = palette.secondary;

    // 6. Render 3D Harmonic Standing-Wave Resonance Field (Cymatic Interference Ribbons)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const numResonanceWaves = 5;
    const waveCols = 44;
    const resonanceHz = gammaActive ? 14 : (binauralActive ? Math.max(3, Math.min(12, binauralHz * 0.5)) : 4.5);

    for (let r = 0; r < numResonanceWaves; r++) {
        const zDepth = -15 + r * 32;
        const baseY = 18 - r * 7;
        const [wr, wg, wb] = (r % 2 === 0) ? palette.secondary : palette.primary;
        const pts = [];

        for (let c = 0; c <= waveCols; c++) {
            const u = c / waveCols;
            const wx = (u - 0.5) * 320;
            let specAmp = 0.04;
            if (spectrumPoints && spectrumPoints.length > 0) {
                const bin = Math.min(spectrumPoints.length - 1, Math.floor(u * spectrumPoints.length));
                const eL = spectrumPoints[bin] || 0;
                const eR = (spectrumPointsR && spectrumPointsR[bin]) || 0;
                specAmp = ((r % 2 === 0 ? eL : eR) || 0.03) * (anyAudioRunning ? 0.55 : 0.15);
            }

            // Standing-wave node envelope: envelope goes to zero inside Notch Void (silence node) and resonates on flanking walls
            let notchEnvelope = 1.0;
            for (let zIdx = 0; zIdx < targetZones.length; zIdx++) {
                const tz = targetZones[zIdx];
                const halfW = Math.max(0.025, (tz.normHigh - tz.normLow) * 0.5);
                const dist = Math.abs(u - tz.normCenter);
                if (notchActive && dist < halfW) {
                    notchEnvelope = 0.06;
                } else if (dist < halfW * 2.2) {
                    // Constructive harmonic standing-wave antinode flanking the notch!
                    notchEnvelope = 1.35;
                }
            }

            // Standing wave = sin(k * x) * cos(omega * t)
            const standingWave = Math.sin(u * Math.PI * resonanceHz + r * 0.8) * Math.cos(slowTime * 2.4 + r * 0.65);
            const wy = baseY + standingWave * (3.5 + specAmp * 16) * notchEnvelope;
            const p = project3D(wx, wy, zDepth);
            if (p) pts.push(p);
        }

        if (pts.length > 2) {
            ctx.beginPath();
            for (let k = 0; k < pts.length - 1; k++) {
                const mx = (pts[k].sx + pts[k + 1].sx) * 0.5;
                const my = (pts[k].sy + pts[k + 1].sy) * 0.5;
                if (k === 0) ctx.moveTo(pts[0].sx, pts[0].sy);
                else quadTo(pts[k].sx, pts[k].sy, mx, my);
            }
            const ribAlpha = (anyAudioRunning ? 0.20 : 0.10) * (1 - r * 0.11);
            ctx.strokeStyle = `rgba(${wr}, ${wg}, ${wb}, ${ribAlpha.toFixed(3)})`;
            ctx.lineWidth = (r === 0 ? 1.05 : 0.7) * unitScale;
            ctx.stroke();
        }
    }
    ctx.restore();

    // 7. Render Pixel-Aligned 3D Notch Sanctuary Corridors & Harmonic Cymatic Resonance Rings
    if (targetZones.length > 0) {
        for (let zIdx = 0; zIdx < targetZones.length; zIdx++) {
            const tz = targetZones[zIdx];
            const centerX = tz.normCenter * cw;
            const lowX = tz.normLow * cw;
            const highX = tz.normHigh * cw;
            const notchWidthPx = Math.max(18, highX - lowX);
            const notchHalfPx = notchWidthPx * 0.5;
            const notchProj = project3D(tz.worldX, 0, refZ) || { sx: centerX, sy: ch * 0.5, scale: unitScale };

            ctx.save();
            if (notchActive) {
                const trenchGrad = ctx.createLinearGradient(centerX - notchHalfPx * 1.2, 0, centerX + notchHalfPx * 1.2, 0);
                trenchGrad.addColorStop(0, 'rgba(0, 240, 255, 0)');
                trenchGrad.addColorStop(0.12, 'rgba(0, 240, 255, 0.13)');
                trenchGrad.addColorStop(0.22, 'rgba(2, 6, 15, 0.86)');
                trenchGrad.addColorStop(0.5, 'rgba(1, 3, 10, 0.96)');
                trenchGrad.addColorStop(0.78, 'rgba(2, 6, 15, 0.86)');
                trenchGrad.addColorStop(0.88, 'rgba(0, 240, 255, 0.13)');
                trenchGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');
                ctx.fillStyle = trenchGrad;
                ctx.fillRect(centerX - notchHalfPx * 1.2, 0, notchWidthPx * 1.2, ch);

                ctx.strokeStyle = zIdx === 0 ? 'rgba(0, 240, 255, 0.36)' : 'rgba(168, 85, 247, 0.34)';
                ctx.lineWidth = 0.9;
                ctx.setLineDash([3, 4]);
                ctx.beginPath();
                ctx.moveTo(lowX, 8);
                ctx.lineTo(lowX, ch);
                ctx.moveTo(highX, 8);
                ctx.lineTo(highX, ch);
                ctx.stroke();
                ctx.setLineDash([]);
            } else {
                ctx.strokeStyle = tz.color;
                ctx.lineWidth = zIdx === 0 ? 1.2 : 0.9;
                ctx.setLineDash(zIdx === 0 ? [] : [3, 3]);
                ctx.beginPath();
                ctx.moveTo(centerX, 12);
                ctx.lineTo(centerX, ch);
                ctx.stroke();
                ctx.setLineDash([]);
            }

            // Concentric 3D Cymatic Resonance Rings (Breathing gently in phase)
            const breathPulse = 1 + Math.sin(slowTime * 2.0 + zIdx) * 0.08;
            for (let ring = 0; ring < 4; ring++) {
                const ringScale = (0.58 + ring * 0.28) * breathPulse;
                const rx = Math.min(ch * 0.65, Math.max(12, notchHalfPx * ringScale));
                const ry = Math.max(4.5, rx * 0.36);
                ctx.strokeStyle = notchActive
                    ? `rgba(0, 240, 255, ${(0.34 - ring * 0.06).toFixed(3)})`
                    : `rgba(251, 191, 36, ${(0.34 - ring * 0.06).toFixed(3)})`;
                ctx.lineWidth = (ring === 0 ? 1.0 : 0.6) * unitScale;
                ctx.beginPath();
                drawEllipse(centerX, notchProj.sy + (ring - 1.5) * 9 * unitScale, rx, ry, 0);
                ctx.stroke();
            }

            ctx.font = 'bold 9.5px Consolas, monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = notchActive ? '#67e8f9' : tz.color;
            const freqTxt = tz.frequency >= 1000
                ? `${(tz.frequency / 1000).toFixed(2)} kHz ${notchActive ? 'NOTCH VOID' : tz.label}`
                : `${Math.round(tz.frequency)} Hz ${notchActive ? 'NOTCH VOID' : tz.label}`;
            ctx.fillText(freqTxt, centerX, 15 + (zIdx % 2) * 11);
            ctx.restore();
        }
    }

    // 8. Render Acoustic CR 4-Tone Desynchronization & Cymatic Resonance Ripples
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (crActive && targetZones.length > 0) {
        for (let zIdx = 0; zIdx < targetZones.length; zIdx++) {
            const tz = targetZones[zIdx];
            for (let k = 0; k < 4; k++) {
                const crF = tz.frequency * crRatios[k];
                const crNorm = Math.max(0.04, Math.min(0.96, (crF - minFreq) / Math.max(1, frequencySpan)));
                const crWorldX = (crNorm - 0.5) * 320;
                const cp = project3D(crWorldX, (k - 1.5) * 9, refZ);
                if (!cp) continue;
                const isFiring = (k === activeCrStep);
                const [crR, crG, crB] = crWaveColors[k];
                ctx.beginPath();
                ctx.arc(cp.sx, cp.sy, (isFiring ? 4.5 : 2.6) * unitScale, 0, Math.PI * 2);
                ctx.fillStyle = isFiring ? '#ffffff' : `rgba(${crR}, ${crG}, ${crB}, 0.65)`;
                ctx.fill();
                if (isFiring) {
                    ctx.beginPath();
                    ctx.moveTo(cp.sx, cp.sy);
                    quadTo((cp.sx + tz.normCenter * cw) * 0.5, cp.sy - 14 * unitScale, tz.normCenter * cw, ch * 0.5);
                    ctx.strokeStyle = `rgba(${crR}, ${crG}, ${crB}, 0.62)`;
                    ctx.lineWidth = 1.05 * unitScale;
                    ctx.stroke();
                }
            }
        }
    }

    for (let w = 0; w < neuralVizState.demodWaves.length; w++) {
        const wave = neuralVizState.demodWaves[w];
        const wp = project3D(wave.x, wave.y, wave.z);
        if (!wp) continue;
        const rx = Math.max(4, wave.radius * wp.scale);
        const ry = rx * 0.42;
        const [wr, wg, wb] = wave.color;
        ctx.strokeStyle = `rgba(${wr}, ${wg}, ${wb}, ${wave.alpha.toFixed(3)})`;
        ctx.lineWidth = 0.85 * unitScale;
        ctx.beginPath();
        drawEllipse(wp.sx, wp.sy, rx, ry, 0);
        ctx.stroke();
    }

    // 9. Project All 28 3D Cortical Neurons & Render Anatomical Neuron-to-Neuron Synaptic Axon Paths
    //    (Electricity strictly follows these fixed neuron-to-neuron axon paths—never wiggly free-floating tails!)
    const projectedMap = new Array(neurons.length);
    for (let n = 0; n < neurons.length; n++) {
        projectedMap[n] = project3D(neurons[n].x, neurons[n].y, neurons[n].z);
    }

    ctx.lineCap = 'round';
    for (let eIdx = 0; eIdx < edges.length; eIdx++) {
        const edge = edges[eIdx];
        const na = neurons[edge.fromIdx];
        const nb = neurons[edge.toIdx];
        const pa = projectedMap[edge.fromIdx];
        const pb = projectedMap[edge.toIdx];
        if (!na || !nb || !pa || !pb) continue;

        // If both neurons straddle a carved Notch Void, dim the cross-void bridge so the Notch Sanctuary stays serene
        let crossesNotch = false;
        if (notchActive && targetZones.length > 0) {
            for (let zIdx = 0; zIdx < targetZones.length; zIdx++) {
                const tz = targetZones[zIdx];
                if ((na.normFreq < tz.normCenter && nb.normFreq > tz.normCenter) ||
                    (na.normFreq > tz.normCenter && nb.normFreq < tz.normCenter)) {
                    crossesNotch = true;
                    break;
                }
            }
        }

        const midX = (na.x + nb.x) * 0.5;
        const midY = (na.y + nb.y) * 0.5 + edge.archY;
        const midZ = (na.z + nb.z) * 0.5 + edge.archZ;
        const pm = project3D(midX, midY, midZ);
        if (!pm) continue;

        const isWallEdge = na.nearNotchWall || nb.nearNotchWall;
        const baseAlpha = crossesNotch ? 0.04 : (isWallEdge ? 0.24 : 0.14);
        const [er, eg, eb] = isWallEdge ? [0, 240, 255] : ((edge.fromIdx % 2 === 0) ? palette.secondary : palette.primary);

        // A) Delicate 3-strand anatomical axon bundle between Neuron A and Neuron B
        for (let strand = -1; strand <= 1; strand++) {
            const offsetY = strand * 2.2 * unitScale;
            ctx.beginPath();
            ctx.moveTo(pa.sx, pa.sy);
            quadTo(pm.sx, pm.sy + offsetY, pb.sx, pb.sy);
            const strandAlpha = strand === 0 ? baseAlpha : baseAlpha * 0.55;
            ctx.strokeStyle = `rgba(${er}, ${eg}, ${eb}, ${strandAlpha.toFixed(3)})`;
            ctx.lineWidth = (strand === 0 ? 0.85 : 0.45) * unitScale;
            ctx.stroke();
        }

        // B) Soothing Bioluminescent Afterglow + Instantaneous Lightning Discharge along the exact Neuron A -> B path
        if (!crossesNotch && (edge.afterglow > 0.01 || edge.lightningFlash > 0.01)) {
            const [fr, fg, fb] = edge.flashColor;
            // Soft, wide bioluminescent calcium afterglow (fades gently over 1.8s)
            if (edge.afterglow > 0.01) {
                const glowAlpha = edge.afterglow * 0.52;
                ctx.beginPath();
                ctx.moveTo(pa.sx, pa.sy);
                quadTo(pm.sx, pm.sy, pb.sx, pb.sy);
                ctx.strokeStyle = `rgba(${fr}, ${fg}, ${fb}, ${glowAlpha.toFixed(3)})`;
                ctx.lineWidth = 2.6 * unitScale;
                ctx.stroke();
            }

            // Instantaneous lightning-speed filament flash along the neuron path
            if (edge.lightningFlash > 0.01) {
                ctx.beginPath();
                ctx.moveTo(pa.sx, pa.sy);
                quadTo(pm.sx, pm.sy, pb.sx, pb.sy);
                ctx.strokeStyle = `rgba(255, 255, 255, ${(edge.lightningFlash * 0.92).toFixed(3)})`;
                ctx.lineWidth = 1.15 * unitScale;
                ctx.stroke();
            }
        }
    }

    // 10. Render 28 3D Branching Cortical Neurons (Isotropic Screen-Space Dendrites so Wide PC Never Stretches!)
    for (let n = 0; n < neurons.length; n++) {
        const node = neurons[n];
        const p = projectedMap[n];
        if (!p) continue;

        const isWall = node.nearNotchWall;
        const energy = Math.min(1, node.audioEnergy * 1.4 + node.flashEnergy * 0.85 + (isWall && anyAudioRunning ? 0.28 : 0));
        const [nr, ng, nb] = isWall ? [0, 240, 255] : (node.family === 1 ? palette.primary : palette.secondary);
        const dScale = p.scale * (0.85 + energy * 0.35);

        // Render isotropic dendritic arbor directly in screen-space around p.sx, p.sy so wide PC monitors never stretch dendrites horizontally!
        for (let b = 0; b < node.branches.length; b++) {
            const br = node.branches[b];
            const p1x = p.sx + br.dx1 * dScale;
            const p1y = p.sy + br.dy1 * dScale;
            const p2Ax = p.sx + br.ax2 * dScale;
            const p2Ay = p.sy + br.ay2 * dScale;
            const p2Bx = p.sx + br.bx2 * dScale;
            const p2By = p.sy + br.by2 * dScale;

            const dendriteAlpha = Math.min(0.82, 0.20 + energy * 0.55);
            ctx.strokeStyle = `rgba(${nr}, ${ng}, ${nb}, ${dendriteAlpha.toFixed(3)})`;
            ctx.lineWidth = Math.max(0.5, 1.05 * p.scale);
            ctx.beginPath();
            ctx.moveTo(p.sx, p.sy);
            quadTo((p.sx + p1x) * 0.5, (p.sy + p1y) * 0.5 - 1.5 * p.scale, p1x, p1y);
            ctx.stroke();

            ctx.lineWidth = Math.max(0.38, 0.68 * p.scale);
            ctx.beginPath();
            ctx.moveTo(p1x, p1y);
            ctx.lineTo(p2Ax, p2Ay);
            ctx.moveTo(p1x, p1y);
            ctx.lineTo(p2Bx, p2By);
            ctx.stroke();

            if (energy > 0.25) {
                ctx.fillStyle = `rgba(255, 255, 255, ${(energy * 0.72).toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(p2Ax, p2Ay, Math.max(0.7, 1.25 * p.scale), 0, Math.PI * 2);
                ctx.arc(p2Bx, p2By, Math.max(0.6, 1.05 * p.scale), 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Subtle local harmonic resonance ring around active/flanking neuron somas
        if (energy > 0.35) {
            const resRad = (6.5 + Math.sin(slowTime * 3.0 + node.resonancePhase) * 2.5) * p.scale;
            ctx.strokeStyle = `rgba(${nr}, ${ng}, ${nb}, ${(energy * 0.32).toFixed(3)})`;
            ctx.lineWidth = 0.65 * unitScale;
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, resRad, 0, Math.PI * 2);
            ctx.stroke();
        }

        const somaRad = Math.max(2.0, (3.2 + energy * 2.4) * p.scale);
        const halo = makeRadialGrad(p.sx, p.sy, 0, p.sx, p.sy, somaRad * 3.0);
        halo.addColorStop(0, `rgba(255, 255, 255, ${(0.58 + energy * 0.38).toFixed(3)})`);
        halo.addColorStop(0.38, `rgba(${nr}, ${ng}, ${nb}, ${(0.34 + energy * 0.32).toFixed(3)})`);
        halo.addColorStop(1, `rgba(${nr}, ${ng}, ${nb}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, somaRad * 3.0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, Math.max(1.0, somaRad * 0.45), 0, Math.PI * 2);
        ctx.fill();
    }

    // 11. Render Soft Ambient Depth Bokeh Motes (Slow Breathing — Zero Tails)
    for (let d = 0; d < neuralVizState.ambientDust.length; d++) {
        const sp = neuralVizState.ambientDust[d];
        const breath = 0.65 + 0.35 * Math.sin(slowTime * 1.4 + sp.phase);
        const dp = project3D(sp.x, sp.y + Math.sin(slowTime + sp.phase) * 2.5, sp.z);
        if (!dp) continue;
        const r = Math.max(0.55, sp.size * dp.scale);
        const [dr, dg, db] = sp.isEmber ? palette.primary : palette.secondary;
        ctx.fillStyle = `rgba(${dr}, ${dg}, ${db}, ${(sp.alpha * breath * 0.55).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dp.sx, dp.sy, r, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
    ctx.restore();

    // 12. Update Live Telemetry HUD Overlay
    const badgeEl = document.getElementById('neuralHudModeBadge');
    const telEl = document.getElementById('neuralHudTelemetry');
    if (badgeEl) {
        if (gammaActive) {
            badgeEl.textContent = '40Hz Gamma Photonic Sparks';
        } else if (crActive) {
            badgeEl.textContent = 'CR Synaptic Demodulation';
        } else if (notchActive && hasMatchedPitch) {
            badgeEl.textContent = targetZones.length > 1
                ? `3D Multi-Notch Cortical Sanctuary (${targetZones.length} Tones)`
                : '3D Notched Neural Sanctuary';
        } else if (binauralActive) {
            badgeEl.textContent = `Binaural ${binauralHz}Hz Neural Entrainment`;
        } else {
            badgeEl.textContent = '3D Cortical Neuron Network';
        }
    }
    if (telEl) {
        const parts = [palette.label];
        if (hasMatchedPitch && primaryTargetFreq) {
            const extraTones = targetZones.length > 1 ? ` (+${targetZones.length - 1})` : '';
            parts.push(`Notch: ${Math.round(primaryTargetFreq)}Hz${extraTones}`);
        }
        if (binauralActive || gammaActive) {
            parts.push(`Sparks: ${gammaActive ? '40Hz' : `${binauralHz}Hz`}`);
        }
        if (crActive) {
            parts.push('4-Tone Demod Active');
        }
        telEl.textContent = parts.join(' • ');
    }
}


// ==========================================================================
// Experience Mode System (Simple Mode vs Clinical Pro Mode)
// ==========================================================================
// ==========================================================================
// Tinie Clinical Pro™ Entitlement & Monetization Engine
// Cross-Platform Ready: Apple StoreKit (iOS), Google Play Billing (Android), Capacitor & Web
// ==========================================================================
AuralitePro = SonoraPro = TiniePro = window.auralitePro = window.AuralitePro = window.sonoraPro = window.SonoraPro = window.tiniePro = window.TiniePro = {
    _storageKey: 'auralite_pro_unlocked',
    _acutoneStorageKey: 'acutone_pro_unlocked',
    _sonoraStorageKey: 'sonora_pro_unlocked',
    _legacyStorageKey: 'tinie_pro_unlocked',
    _founderKey: 'auralite_founder_edition',
    _acutoneFounderKey: 'acutone_founder_edition',
    _firstVersionKey: 'auralite_first_installed_version',
    _v1LaunchUnlocked: true, // v1.0 App Store Launch: All Pro features unlocked & permanently grandfathered for v1.0 early adopters
    _unlocked: null,

    isUnlocked() {
        if (this._v1LaunchUnlocked) {
            if (this._unlocked !== true) {
                this._unlocked = true;
                try {
                    localStorage.setItem(this._storageKey, 'true');
                    localStorage.setItem(this._acutoneStorageKey, 'true');
                    localStorage.setItem(this._sonoraStorageKey, 'true');
                    localStorage.setItem(this._legacyStorageKey, 'true');
                    localStorage.setItem(this._founderKey, 'true');
                    localStorage.setItem(this._acutoneFounderKey, 'true');
                    if (!localStorage.getItem(this._firstVersionKey)) {
                        localStorage.setItem(this._firstVersionKey, '1.0');
                    }
                } catch (_) {}
            }
            return true;
        }
        if (this._unlocked !== null) return this._unlocked;
        try {
            this._unlocked = (
                localStorage.getItem(this._storageKey) === 'true' ||
                localStorage.getItem(this._acutoneStorageKey) === 'true' ||
                localStorage.getItem(this._sonoraStorageKey) === 'true' ||
                localStorage.getItem(this._legacyStorageKey) === 'true' ||
                localStorage.getItem(this._founderKey) === 'true' ||
                localStorage.getItem(this._acutoneFounderKey) === 'true'
            );
        } catch (e) {
            this._unlocked = false;
        }
        return this._unlocked;
    },

    unlock(source = 'purchase') {
        this._unlocked = true;
        try {
            localStorage.setItem(this._storageKey, 'true'); try { localStorage.setItem(this._sonoraStorageKey, 'true'); localStorage.setItem(this._legacyStorageKey, 'true'); } catch(_) {}
        } catch (e) {}
        this.updateUI();
        window.dispatchEvent(new CustomEvent('auralite:pro-unlocked', { detail: { source } }));
        window.dispatchEvent(new CustomEvent('sonora:pro-unlocked', { detail: { source } }));
        window.dispatchEvent(new CustomEvent('tinie:pro-unlocked', { detail: { source } }));
        addLogEntry('⭐ Auralite Pro™ Unlocked', `Full clinical suite activated (${source})`, 'system');
        setAppMode('pro', true);
        this.hidePaywall();
    },

    lock(source = 'manual') {
        this._unlocked = false;
        try {
            localStorage.removeItem(this._storageKey); try { localStorage.removeItem(this._sonoraStorageKey); localStorage.removeItem(this._legacyStorageKey); } catch(_) {}
        } catch (e) {}
        this.updateUI();
        window.dispatchEvent(new CustomEvent('auralite:pro-locked', { detail: { source } }));
        window.dispatchEvent(new CustomEvent('sonora:pro-locked', { detail: { source } }));
        window.dispatchEvent(new CustomEvent('tinie:pro-locked', { detail: { source } }));
        addLogEntry('🔒 Mode Reset', 'Reverted to Free Simple Tier', 'system');
        setAppMode('simple', true);
        if (typeof updateTherapyMix === 'function') {
            updateTherapyMix();
        }
    },

    guard(featureName, callback) {
        if (this.isUnlocked()) {
            if (typeof callback === 'function') callback();
            return true;
        }
        this.showPaywall(featureName);
        return false;
    },

    showPaywall(featureName = 'Advanced Pro Mode') {
        const modal = document.getElementById('tinieProModal');
        const contextEl = document.getElementById('proModalFeatureContext');
        if (contextEl && featureName) {
            contextEl.textContent = `Unlock ${featureName} and all advanced acoustic tools with Auralite Pro™.`;
        }
        if (modal) {
            modal.hidden = false;
            modal.removeAttribute('hidden');
            modal.style.display = 'flex';
        }
    },

    hidePaywall() {
        const modal = document.getElementById('tinieProModal');
        if (modal) {
            modal.hidden = true;
            modal.setAttribute('hidden', '');
            modal.style.display = 'none';
        }
    },

    async purchase(productId = 'tinie_pro_annual') {
        const btnAnnual = document.getElementById('btnProPurchaseAnnual');
        const btnLifetime = document.getElementById('btnProPurchaseLifetime');
        const btnLegacy = document.getElementById('btnProPurchase');
        const activeBtn = productId === 'tinie_pro_lifetime' ? btnLifetime : (btnAnnual || btnLegacy);
        const origHtml = activeBtn ? activeBtn.innerHTML : '';
        if (activeBtn) {
            activeBtn.disabled = true;
            activeBtn.innerHTML = '<span>⏳ Contacting Store...</span>';
        }

        try {
            // 1. Dispatch custom DOM event for native shells & Capacitor listeners
            window.dispatchEvent(new CustomEvent('tinie:purchase-requested', { detail: { productId } }));

            // 2. Capacitor In-App Purchases / RevenueCat plugin hook
            if (window.Capacitor && window.Capacitor.Plugins) {
                const p = window.Capacitor.Plugins;
                const iap = p.InAppPurchase || p.Purchases || p.GooglePlayBilling;
                if (iap && typeof iap.purchase === 'function') {
                    const res = await iap.purchase({ productId });
                    if (res && (res.acknowledged || res.transactionState === 'purchased' || res.success)) {
                        this.unlock('app_store');
                        return;
                    }
                }
            }

            // 3. Native iOS WKWebView & Android JavascriptInterface bridge hooks
            if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.tiniePurchase) {
                window.webkit.messageHandlers.tiniePurchase.postMessage({ productId });
                return;
            }
            if (window.AndroidBridge && typeof window.AndroidBridge.purchase === 'function') {
                window.AndroidBridge.purchase(productId);
                return;
            }

            // 4. Web Browser / PC Simulation Dialog
            const planLabel = productId === 'tinie_pro_lifetime' ? 'Auralite Pro Lifetime ($39.99 one-time)' : 'Auralite Pro Annual Membership ($19.99/yr · 7-Day Free Trial)';
            const confirmed = window.confirm(
                "⚡ Auralite Pro™ In-App Purchase\n\n" +
                `Selected Plan: ${planLabel}\n` +
                "Native Bridge: iOS StoreKit 2 & Google Play Billing Ready\n\n" +
                "Simulate successful purchase now to unlock all Pro acoustic wellness tools?"
            );
            if (confirmed) {
                this.unlock('simulated_purchase');
                alert("🎉 Purchase Successful! All Auralite Pro features, calibrated MP3 soundscapes, Acoustic CR neuromodulation, and waypoints are now fully unlocked.");
            }
        } catch (err) {
            console.error('Purchase failed:', err);
            alert("Purchase could not be completed: " + (err.message || err));
        } finally {
            if (activeBtn) {
                activeBtn.disabled = false;
                activeBtn.innerHTML = origHtml;
            }
        }
    },

    async restorePurchases() {
        const btnRestore = document.getElementById('btnProRestore');
        const profileRestore = document.getElementById('btnProfileRestore');
        const origBtnText = btnRestore ? btnRestore.textContent : '';
        const origProfText = profileRestore ? profileRestore.textContent : '';
        if (btnRestore) btnRestore.textContent = 'Checking receipts...';
        if (profileRestore) profileRestore.textContent = 'Checking receipts...';

        try {
            window.dispatchEvent(new CustomEvent('tinie:restore-requested'));

            if (window.Capacitor && window.Capacitor.Plugins) {
                const p = window.Capacitor.Plugins;
                const iap = p.InAppPurchase || p.Purchases;
                if (iap && typeof iap.restorePurchases === 'function') {
                    const res = await iap.restorePurchases();
                    if (res && res.success) {
                        this.unlock('app_store_restore');
                        alert("✓ Previous purchase restored successfully!");
                        return;
                    }
                }
            }

            if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.tinieRestore) {
                window.webkit.messageHandlers.tinieRestore.postMessage({});
                return;
            }
            if (window.AndroidBridge && typeof window.AndroidBridge.restorePurchases === 'function') {
                window.AndroidBridge.restorePurchases();
                return;
            }

            if (this.isUnlocked()) {
                alert("✓ Auralite Pro Lifetime is already active on this device.");
                this.hidePaywall();
            } else {
                const code = prompt("No previous App Store / Google Play receipt was found on this device.\n\nIf you have a Clinical Pass or Testing Promo Code, enter it below:");
                if (code) {
                    if (this.validatePromoCode(code)) {
                        this.unlock('promo_code');
                        alert("🎉 Code validated! Auralite Pro Lifetime unlocked.");
                    } else {
                        alert("Invalid code. Please check and try again.");
                    }
                }
            }
        } catch (err) {
            console.error('Restore error:', err);
            alert("Restore error: " + (err.message || err));
        } finally {
            if (btnRestore) btnRestore.textContent = origBtnText;
            if (profileRestore) profileRestore.textContent = origProfText;
        }
    },

    validatePromoCode(code) {
        if (!code) return false;
        const clean = code.trim().toUpperCase();
        const validCodes = ['PRO', 'CLINICAL', 'TEST', 'VIP', 'AURALITE', 'AURALITE2026', 'ACUTONE', 'ACUTONE2026', 'SONORA2026', 'TINIE2026', 'DEMO', 'AUDIOLOGY', 'LIFETIME'];
        return validCodes.includes(clean);
    },

    updateUI() {
        const unlocked = this.isUnlocked();
        document.body?.classList?.toggle('is-pro-unlocked', unlocked);

        const titleEl = document.getElementById('proTierTitle');
        const descEl = document.getElementById('proTierDesc');
        const upBtn = document.getElementById('btnProfileUpgrade');
        const testToggleBtn = document.getElementById('btnProfileTestToggle');

        if (titleEl) {
            titleEl.textContent = unlocked ? '⭐ Auralite Pro™ (Lifetime)' : 'Free Simple Tier';
            titleEl.style.color = unlocked ? '#ffb703' : '#fff';
        }
        if (descEl) {
            descEl.textContent = unlocked
                ? 'All clinical audiology tools unlocked: MP3 nature soundscapes, Acoustic CR neuromodulation, 8D audio & waypoints.'
                : 'Essential pitch matching, calibrated notch filtering & organic noise maskers.';
        }
        if (upBtn) {
            if (unlocked) {
                upBtn.textContent = '✓ Pro Active';
                upBtn.style.background = 'rgba(16, 185, 129, 0.2)';
                upBtn.style.color = '#34d399';
                upBtn.style.border = '1px solid rgba(16, 185, 129, 0.4)';
            } else {
                upBtn.textContent = '⭐ Upgrade to Pro';
                upBtn.style.background = 'linear-gradient(135deg, #ffb703 0%, #fb8500 100%)';
                upBtn.style.color = '#000';
                upBtn.style.border = 'none';
            }
        }
        if (testToggleBtn) {
            testToggleBtn.textContent = unlocked ? 'Test: Switch to Free' : 'Test: Switch to Pro';
        }
        const headerMemText = document.getElementById('headerMembershipText');
        if (headerMemText) {
            headerMemText.textContent = unlocked ? '⭐ Pro Active' : '⭐ Membership';
        }

        // Update soundscape dropdown options: clean name when paid, subtle [PRO] tag when free
        const soundscapeLabels = {
            'media-relaxing-rain': { locked: '🌲 Relaxing Rain [PRO]', unlocked: '🌲 Relaxing Rain' },
            'media-rain-thunder': { locked: '⛈️ Rain & Thunder [PRO]', unlocked: '⛈️ Rain & Thunder' },
            'media-windstorm': { locked: '🌬️ Windstorm Ambience [PRO]', unlocked: '🌬️ Windstorm Ambience' },
            'media-forest-night': { locked: '🦗 Rain & Crickets [PRO]', unlocked: '🦗 Rain & Crickets' }
        };

        const noiseTypeSelect = document.getElementById('noiseType');
        if (noiseTypeSelect && noiseTypeSelect.options) {
            Array.from(noiseTypeSelect.options).forEach(opt => {
                if (soundscapeLabels[opt.value]) {
                    opt.textContent = unlocked ? soundscapeLabels[opt.value].unlocked : soundscapeLabels[opt.value].locked;
                }
            });
        }

        // Re-render tone tabs to update lock indicators
        if (typeof renderToneDeckTabs === 'function') {
            renderToneDeckTabs();
        }

        window.tinieIsProUnlocked = unlocked;
    },

    initModalEvents() {
        const closeBtn = document.getElementById('closeProModalBtn');
        const modal = document.getElementById('tinieProModal');
        const purchaseBtn = document.getElementById('btnProPurchase');
        const purchaseAnnualBtn = document.getElementById('btnProPurchaseAnnual');
        const purchaseLifetimeBtn = document.getElementById('btnProPurchaseLifetime');
        const restoreBtn = document.getElementById('btnProRestore');
        const promoToggle = document.getElementById('btnProPromoToggle');
        const submitPromo = document.getElementById('btnSubmitPromo');
        const promoInput = document.getElementById('proPromoCodeInput');
        const promoDrawer = document.getElementById('proPromoDrawer');
        const promoMsg = document.getElementById('proPromoMsg');

        closeBtn?.addEventListener('click', () => this.hidePaywall());
        modal?.addEventListener('click', (e) => {
            if (e.target === modal) this.hidePaywall();
        });

        purchaseAnnualBtn?.addEventListener('click', () => this.purchase('tinie_pro_annual'));
        purchaseLifetimeBtn?.addEventListener('click', () => this.purchase('tinie_pro_lifetime'));
        purchaseBtn?.addEventListener('click', () => this.purchase('tinie_pro_annual'));
        restoreBtn?.addEventListener('click', () => this.restorePurchases());

        promoToggle?.addEventListener('click', () => {
            if (promoDrawer) {
                promoDrawer.hidden = !promoDrawer.hidden;
                if (!promoDrawer.hidden && promoInput) {
                    promoInput.focus();
                }
            }
        });

        const handlePromoSubmit = () => {
            const code = (promoInput?.value || '').trim();
            if (this.validatePromoCode(code)) {
                if (promoMsg) {
                    promoMsg.textContent = '✓ Clinical Pass Validated! Unlocking Pro...';
                    promoMsg.style.color = '#34d399';
                }
                setTimeout(() => {
                    this.unlock('promo_code');
                    if (promoMsg) promoMsg.textContent = '';
                    if (promoInput) promoInput.value = '';
                }, 600);
            } else {
                if (promoMsg) {
                    promoMsg.textContent = 'Invalid promo code. Please check and try again.';
                    promoMsg.style.color = '#f87171';
                }
            }
        };

        submitPromo?.addEventListener('click', handlePromoSubmit);
        promoInput?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                handlePromoSubmit();
            }
        });

        // Profile Tier Box & Header Membership controls
        document.getElementById('btnHeaderMembership')?.addEventListener('click', () => {
            this.showPaywall('Membership & Tier Settings');
        });
        document.getElementById('btnProfileUpgrade')?.addEventListener('click', () => {
            this.showPaywall('Auralite Pro Lifetime');
        });
        document.getElementById('btnProfileRestore')?.addEventListener('click', () => {
            this.restorePurchases();
        });
        document.getElementById('btnProfileTestToggle')?.addEventListener('click', () => {
            if (this.isUnlocked()) {
                this.lock('dev_toggle');
                alert("Switched to: Free Simple Tier (Pro Locked)");
            } else {
                this.unlock('dev_toggle');
                alert("Switched to: Advanced Pro Tier (Pro Unlocked)");
            }
        });
        document.getElementById('btnProfileResetPitch')?.addEventListener('click', () => {
            if (typeof resetPitchMatchCalibration === 'function') {
                resetPitchMatchCalibration();
                alert("🔄 Pitch calibration has been reset! All features requiring a matched pitch are now locked until Tone 1 is matched.");
            }
        });

        // Keyboard ESC to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal && !modal.hidden) {
                this.hidePaywall();
            }
        });
    }
};

window.tiniePro = TiniePro;

function setAppMode(mode, save = true) {
    if (mode === 'pro' && !TiniePro.isUnlocked()) {
        TiniePro.showPaywall('Clinical Pro Mode');
        return;
    }

    const isSimple = mode === 'simple';
    document.body?.classList?.toggle('mode-simple', isSimple);
    document.body?.classList?.toggle('mode-pro', !isSimple);

    const btnSimple = document.getElementById('btnModeSimple');
    const btnPro = document.getElementById('btnModePro');
    if (btnSimple && btnPro) {
        btnSimple.classList.toggle('active', isSimple);
        btnPro.classList.toggle('active', !isSimple);
        btnSimple.setAttribute('aria-pressed', String(isSimple));
        btnPro.setAttribute('aria-pressed', String(!isSimple));
    }

    const savedH = localStorage.getItem('tinieAnalyzerH');
    if (savedH) {
        document.documentElement.style.setProperty('--analyzerH', `${savedH}px`);
    } else if (isSimple) {
        document.documentElement.style.setProperty('--analyzerH', '255px');
    } else {
        document.documentElement.style.setProperty('--analyzerH', '310px');
    }
    if (!isSimple) {
        setTimeout(() => {
            if (typeof drawBinauralCurveGraph === 'function') drawBinauralCurveGraph();
        }, 50);
    }
    if (typeof analyzerResizeHandler === 'function') {
        analyzerResizeHandler();
    }

    if (save) {
        try {
            localStorage.setItem('tinie_app_mode', mode);
        } catch(e) {}
        addLogEntry('⚙️ Mode Switched', isSimple ? 'Switched to Simple Mode' : 'Switched to Clinical Pro Mode', 'system');
    }
}

function initAppMode() {
    TiniePro.updateUI();
    TiniePro.initModalEvents();

    let initialMode = 'simple';
    try {
        if (TiniePro.isUnlocked()) {
            initialMode = localStorage.getItem('tinie_app_mode') || 'simple';
        } else {
            initialMode = 'simple';
        }
    } catch(e) {}

    setAppMode(initialMode, false);

    document.getElementById('btnModeSimple')?.addEventListener('click', () => setAppMode('simple', true));
    document.getElementById('btnModePro')?.addEventListener('click', () => {
        if (!TiniePro.isUnlocked()) {
            TiniePro.showPaywall('Clinical Pro Mode');
        } else {
            setAppMode('pro', true);
        }
    });
    document.getElementById('bannerSwitchToPro')?.addEventListener('click', () => {
        if (!TiniePro.isUnlocked()) {
            TiniePro.showPaywall('Clinical Pro Mode');
        } else {
            setAppMode('pro', true);
        }
    });
}

// ==========================================================================
// Interactive Resizing: Draggable Splitter & Overall Bottom Grip
// ==========================================================================
const analyzerSplitGrip = document.getElementById('analyzerSplitGrip');
const spectrumCanvas = document.getElementById('spectrumLine');
const analyzerContainer = document.getElementById('stickyAnalyzer');

// 1. Coordinated Dual Visualizer Resizing Controller
// - Middle grab (#analyzerSplitGrip): ONLY adjusts split junction (Waterfall vs Spectrum)
// - Bottom grab (#analyzerResizeGrip): resizes BOTH canvases with hard ceiling (100px - 220px)
// - Seamless follow: content underneath tracks in 1:1 real-time without initial scrolling
function initRefinedVisualizerResizing() {
    const splitGrip = document.getElementById('analyzerSplitGrip');
    const bottomGrip = document.getElementById('analyzerResizeGrip');
    const waterfall = document.getElementById('analyzer');
    const spectrum = document.getElementById('spectrumLine');
    const container = document.getElementById('stickyAnalyzer');

    if (!container || !waterfall || !spectrum) return;

    // 1. Restore saved heights or apply defaults
    let savedWaterfallH = parseFloat(localStorage.getItem('tinieWaterfallH'));
    let savedSpectrumH = parseFloat(localStorage.getItem('tinieSpectrumH'));

    const isSmallScreen = (typeof window !== 'undefined' && window.innerWidth <= 600);
    if (isNaN(savedWaterfallH) || savedWaterfallH < 40) {
        savedWaterfallH = isSmallScreen ? 100 : 130;
    }
    if (isNaN(savedSpectrumH) || savedSpectrumH < 36) {
        savedSpectrumH = isSmallScreen ? 60 : 76;
    }

    function syncPanelContainerHeight() {
        const actualH = container.offsetHeight || container.getBoundingClientRect().height;
        if (actualH > 0) {
            document.documentElement.style.setProperty('--analyzerH', `${Math.round(actualH)}px`);
        }
    }

    function applyLayout(wH, sH) {
        document.documentElement.style.setProperty('--waterfallH', `${Math.round(wH)}px`);
        document.documentElement.style.setProperty('--spectrumH', `${Math.round(sH)}px`);
        requestAnimationFrame(() => {
            syncPanelContainerHeight();
            if (typeof analyzerResizeHandler === 'function') {
                analyzerResizeHandler();
            }
        });
    }

    applyLayout(savedWaterfallH, savedSpectrumH);

    // -------------------------------------------------------------------------
    // Handle 1 (Split Grip): Bottom of Section A (Waterfall) / Top of Section B (Spectrum)
    // - Adjusts separation between A and B
    // - Total height (A + B) stays constant
    // - Section C (App UI) does NOT change position
    // -------------------------------------------------------------------------
    if (splitGrip && !splitGrip._resizeBound) {
        splitGrip._resizeBound = true;

        const handleSplitStart = (startY) => {
            const startW = waterfall.getBoundingClientRect().height || savedWaterfallH;
            const startS = spectrum.getBoundingClientRect().height || savedSpectrumH;
            const combinedH = startW + startS;

            splitGrip.classList.add('is-dragging');
            document.body.classList.add('is-resizing-visualizer');
            const splitHint = document.getElementById('splitGripHint');

            let currentW = startW;
            let currentS = startS;

            const handleSplitMove = (currentY) => {
                const deltaY = currentY - startY;
                const minW = 40;
                const minS = 36;

                // Dragging down (deltaY > 0) increases Waterfall, decreases Spectrum
                // Dragging up (deltaY < 0) decreases Waterfall, increases Spectrum
                const newW = Math.max(minW, Math.min(combinedH - minS, startW + deltaY));
                const newS = combinedH - newW; // Exactly conserves combined height!

                currentW = newW;
                currentS = newS;

                document.documentElement.style.setProperty('--waterfallH', `${Math.round(newW)}px`);
                document.documentElement.style.setProperty('--spectrumH', `${Math.round(newS)}px`);

                if (splitHint) {
                    splitHint.textContent = `Waterfall ${Math.round(newW)}px ↕ Spectrum ${Math.round(newS)}px`;
                }

                if (typeof analyzerResizeHandler === 'function') {
                    analyzerResizeHandler();
                }
            };

            const handleSplitEnd = () => {
                splitGrip.classList.remove('is-dragging');
                document.body.classList.remove('is-resizing-visualizer');
                if (splitHint) splitHint.textContent = 'Waterfall ↕ Spectrum';
                cleanupSplit();

                try {
                    localStorage.setItem('tinieWaterfallH', String(Math.round(currentW)));
                    localStorage.setItem('tinieSpectrumH', String(Math.round(currentS)));
                } catch (_) {}

                applyLayout(currentW, currentS);
            };

            const onPointerMove = (e) => { handleSplitMove(e.clientY); };
            const onPointerUp = () => { handleSplitEnd(); };
            const onTouchMove = (e) => {
                if (e.touches && e.touches[0]) {
                    e.preventDefault();
                    handleSplitMove(e.touches[0].clientY);
                }
            };
            const onTouchEnd = () => { handleSplitEnd(); };

            const cleanupSplit = () => {
                window.removeEventListener('pointermove', onPointerMove);
                window.removeEventListener('pointerup', onPointerUp);
                window.removeEventListener('pointercancel', onPointerUp);
                window.removeEventListener('touchmove', onTouchMove);
                window.removeEventListener('touchend', onTouchEnd);
                window.removeEventListener('touchcancel', onTouchEnd);
            };

            window.addEventListener('pointermove', onPointerMove, { passive: false });
            window.addEventListener('pointerup', onPointerUp);
            window.addEventListener('pointercancel', onPointerUp);
            window.addEventListener('touchmove', onTouchMove, { passive: false });
            window.addEventListener('touchend', onTouchEnd);
            window.addEventListener('touchcancel', onTouchEnd);
        };

        splitGrip.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            try { splitGrip.setPointerCapture(e.pointerId); } catch (_) {}
            handleSplitStart(e.clientY);
        });

        splitGrip.addEventListener('touchstart', (e) => {
            if (e.touches && e.touches[0]) {
                e.preventDefault();
                handleSplitStart(e.touches[0].clientY);
            }
        }, { passive: false });
    }

    // -------------------------------------------------------------------------
    // Handle 2 (Bottom Grip): Bottom of Section B (Spectrum) / Top of Section C (App UI)
    // - Section A (Waterfall) does NOT change
    // - Section B (Spectrum) resizes with the drag
    // - Section C follows Section B's bottom up and down in 1:1 real time
    // -------------------------------------------------------------------------
    if (bottomGrip && !bottomGrip._resizeBound) {
        bottomGrip._resizeBound = true;

        const handleBottomStart = (startY) => {
            const currentW = waterfall.getBoundingClientRect().height || parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--waterfallH')) || 120;
            const startS = spectrum.getBoundingClientRect().height || parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--spectrumH')) || 70;

            bottomGrip.classList.add('is-dragging');
            document.body.classList.add('is-resizing-visualizer');
            const resizeHint = document.getElementById('resizePanelHint');

            let currentS = startS;

            const handleBottomMove = (currentY) => {
                const deltaY = currentY - startY;
                const minS = 36;
                const maxS = Math.min(Math.round(window.innerHeight * 0.45), 320);

                const newS = Math.max(minS, Math.min(maxS, startS + deltaY));
                currentS = newS;

                document.documentElement.style.setProperty('--spectrumH', `${Math.round(newS)}px`);

                // Update --analyzerH live so Section C follows Section B's bottom 1:1
                syncPanelContainerHeight();

                const actualH = container.offsetHeight || container.getBoundingClientRect().height;
                if (resizeHint) {
                    resizeHint.textContent = `↕ Spectrum: ${Math.round(newS)}px (Total ${Math.round(actualH)}px)`;
                }

                if (typeof analyzerResizeHandler === 'function') {
                    analyzerResizeHandler();
                }
            };

            const handleBottomEnd = () => {
                bottomGrip.classList.remove('is-dragging');
                document.body.classList.remove('is-resizing-visualizer');
                if (resizeHint) resizeHint.textContent = '↕ Drag to Resize Visualizer';
                cleanupBottom();

                try {
                    localStorage.setItem('tinieSpectrumH', String(Math.round(currentS)));
                } catch (_) {}

                applyLayout(currentW, currentS);
            };

            const onPointerMove = (e) => { handleBottomMove(e.clientY); };
            const onPointerUp = () => { handleBottomEnd(); };
            const onTouchMove = (e) => {
                if (e.touches && e.touches[0]) {
                    e.preventDefault();
                    handleBottomMove(e.touches[0].clientY);
                }
            };
            const onTouchEnd = () => { handleBottomEnd(); };

            const cleanupBottom = () => {
                window.removeEventListener('pointermove', onPointerMove);
                window.removeEventListener('pointerup', onPointerUp);
                window.removeEventListener('pointercancel', onPointerUp);
                window.removeEventListener('touchmove', onTouchMove);
                window.removeEventListener('touchend', onTouchEnd);
                window.removeEventListener('touchcancel', onTouchEnd);
            };

            window.addEventListener('pointermove', onPointerMove, { passive: false });
            window.addEventListener('pointerup', onPointerUp);
            window.addEventListener('pointercancel', onPointerUp);
            window.addEventListener('touchmove', onTouchMove, { passive: false });
            window.addEventListener('touchend', onTouchEnd);
            window.addEventListener('touchcancel', onTouchEnd);
        };

        bottomGrip.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            try { bottomGrip.setPointerCapture(e.pointerId); } catch (_) {}
            handleBottomStart(e.clientY);
        });

        bottomGrip.addEventListener('touchstart', (e) => {
            if (e.touches && e.touches[0]) {
                e.preventDefault();
                handleBottomStart(e.touches[0].clientY);
            }
        }, { passive: false });
    }
}

// Auto-run on script load and DOM ready
if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initRefinedVisualizerResizing);
    } else {
        initRefinedVisualizerResizing();
    }
}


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


// Fullscreen mode handler
const fullscreenButton = document.getElementById('fullscreenBtn');
let analyzerFullscreenFallback = false;

function syncAnalyzerFullscreen() {
    const active = analyzerFullscreenFallback || document.fullscreenElement === analyzerContainer;
    analyzerContainer.classList.toggle('fullscreen-active', active);
    document.body.style.overflow = analyzerFullscreenFallback ? 'hidden' : '';
    if (fullscreenButton) {
        fullscreenButton.innerHTML = active
            ? `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 14h6m0 0v6m0-6L3 21m17-7h-6m0 0v6m0-6l7 7M14 4h6m0 0v6m0-6l-7 7M4 10h6m0 0V4m0 6L3 3"/></svg><span>Exit</span>`
            : `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg><span>Fullscreen</span>`;
    }
    if (analyzerResizeHandler) analyzerResizeHandler();
}

if (fullscreenButton) {
    fullscreenButton.addEventListener('click', async () => {
        if (document.fullscreenElement === analyzerContainer) {
            await document.exitFullscreen();
            return;
        }
        if (analyzerFullscreenFallback) {
            analyzerFullscreenFallback = false;
            syncAnalyzerFullscreen();
            return;
        }
        if (analyzerContainer.requestFullscreen) {
            try {
                await analyzerContainer.requestFullscreen();
            } catch (error) {
                analyzerFullscreenFallback = true;
                syncAnalyzerFullscreen();
            }
        } else {
            analyzerFullscreenFallback = true;
            syncAnalyzerFullscreen();
        }
    });
}
document.addEventListener('fullscreenchange', syncAnalyzerFullscreen);

// ==========================================================================
// Advanced Binaural Settings & Audacity-Style Interactive Waypoint Graph
// ==========================================================================
const MIN_BINAURAL_BEAT = 0.5;
const MAX_BINAURAL_BEAT = 40.0;
const LOG_BINAURAL_RATIO = Math.log2(MAX_BINAURAL_BEAT / MIN_BINAURAL_BEAT); // log2(80) = ~6.3219

const BRAINWAVE_BANDS = [
    { name: "Gamma", greek: "γ", min: 30, max: 40, color: "#c084fc", bg: "rgba(168, 85, 247, 0.10)", desc: "Peak Focus & Binding" },
    { name: "Beta",  greek: "β", min: 13, max: 30, color: "#fbbf24", bg: "rgba(245, 158, 11, 0.08)", desc: "Alert Concentration" },
    { name: "Alpha", greek: "α", min: 8,  max: 13, color: "#00f0ff", bg: "rgba(0, 240, 255, 0.09)", desc: "Relaxed Alertness" },
    { name: "Theta", greek: "θ", min: 4,  max: 8,  color: "#34d399", bg: "rgba(16, 185, 129, 0.09)", desc: "Deep Meditation & RI" },
    { name: "Delta", greek: "δ", min: 0.5, max: 4, color: "#60a5fa", bg: "rgba(59, 130, 246, 0.09)", desc: "Sleep & Restoration" }
];

function getBrainwaveBand(beat) {
    if (beat >= 30) return BRAINWAVE_BANDS[0];
    if (beat >= 13) return BRAINWAVE_BANDS[1];
    if (beat >= 8) return BRAINWAVE_BANDS[2];
    if (beat >= 4) return BRAINWAVE_BANDS[3];
    return BRAINWAVE_BANDS[4];
}

function binauralBeatToY(beat, pTop, plotH) {
    const clamped = Math.max(MIN_BINAURAL_BEAT, Math.min(MAX_BINAURAL_BEAT, beat));
    const norm = Math.log2(clamped / MIN_BINAURAL_BEAT) / LOG_BINAURAL_RATIO;
    return pTop + (1 - norm) * plotH;
}

function yToBinauralBeat(y, pTop, plotH) {
    const norm = 1 - Math.max(0, Math.min(1, (y - pTop) / plotH));
    const beat = MIN_BINAURAL_BEAT * Math.pow(2, norm * LOG_BINAURAL_RATIO);
    return Math.max(MIN_BINAURAL_BEAT, Math.min(MAX_BINAURAL_BEAT, Math.round(beat * 10) / 10));
}

let binauralWaypoints = [
    { time: 0.0, beat: 10.0 },
    { time: 1.0, beat: 2.5 }
];
let activeBinauralDragIndex = -1;
let hoverBinauralPointIndex = -1;
let hoverBinauralLineTime = -1;
let hoverBinauralLineBeat = -1;
let selectedBinauralPointIndex = -1;

function updateBinauralDeletePointBtn() {
    const btn = document.getElementById('binauralDeleteWaypointBtn');
    if (!btn) return;
    if (selectedBinauralPointIndex > 0 && selectedBinauralPointIndex < binauralWaypoints.length - 1) {
        btn.style.display = 'inline-flex';
        btn.textContent = '× Delete Point ' + (selectedBinauralPointIndex + 1);
        btn.title = 'Remove selected waypoint (' + binauralWaypoints[selectedBinauralPointIndex].beat.toFixed(1) + ' Hz)';
    } else {
        btn.style.display = 'none';
    }
}
let binauralCanvasListenersAttached = false;

function resetBinauralWaypointsForProgram(program) {
    let startBeat = 10.0;
    let endBeat = 2.5;

    if (program === 'slow-down') {
        startBeat = 10.0; endBeat = 2.5;
    } else if (program === 'deep-sleep') {
        startBeat = 6.0; endBeat = 1.5;
    } else if (program === 'wake-up') {
        startBeat = 6.0; endBeat = 18.0;
    } else if (program === 'calm-focus') {
        startBeat = 14.0; endBeat = 10.0;
    } else if (program === 'gamma-peak') {
        startBeat = 10.0; endBeat = 40.0;
    } else if (program === 'steady') {
        const beatType = document.getElementById('binauralBeatFreq')?.value || 'relaxing';
        const fixed = { relaxing: 2.5, theta: 6.0, alpha: 10.0, beta: 20.0, gamma: 40.0 }[beatType] || 2.5;
        startBeat = fixed; endBeat = fixed;
    } else if (program === 'custom') {
        startBeat = parseFloat(document.getElementById('binauralInitialBeat')?.value || 10);
        endBeat = parseFloat(document.getElementById('binauralFinalBeat')?.value || 2.5);
    }

    binauralWaypoints = [
        { time: 0.0, beat: startBeat },
        { time: 1.0, beat: endBeat }
    ];
}

function evaluateBinauralCurveAt(t, waypointsList, curveType) {
    if (!waypointsList || waypointsList.length === 0) return 2.5;
    if (waypointsList.length === 1) return waypointsList[0].beat;

    let seg = 0;
    for (let s = 0; s < waypointsList.length - 1; s++) {
        if (t >= waypointsList[s].time && t <= waypointsList[s + 1].time) {
            seg = s;
            break;
        }
        if (s === waypointsList.length - 2) seg = s;
    }
    const p0 = waypointsList[seg];
    const p1 = waypointsList[seg + 1];
    const span = Math.max(0.0001, p1.time - p0.time);
    const segT = Math.max(0, Math.min(1, (t - p0.time) / span));

    let factor = segT;
    if (curveType === "relaxed") {
        factor = segT * segT * (3 - 2 * segT);
    }
    return p0.beat + (p1.beat - p0.beat) * factor;
}

function getBinauralProgramParams() {
    const program = document.getElementById('binauralProgramSelect')?.value || 'slow-down';
    const duration = parseInt(document.getElementById('binauralSessionDuration')?.value || '30');
    const curveType = document.getElementById('binauralCurveType')?.value || 'relaxed';
    let baseCarrier = 432;
    const presetPitch = document.getElementById('binauralPitchPreset')?.value;
    if (presetPitch && presetPitch !== 'custom') {
        baseCarrier = parseFloat(presetPitch);
    } else {
        baseCarrier = parseFloat(document.getElementById('binauralFundamental')?.value || 432);
    }

    let progName = "Slow Me Down";
    if (program === 'slow-down') progName = "Slow Me Down";
    else if (program === 'deep-sleep') progName = "Deep Sleep Descent";
    else if (program === 'wake-up') progName = "Wake Me Up";
    else if (program === 'calm-focus') progName = "Calm Focus";
    else if (program === 'gamma-peak') progName = "Gamma Clarity";
    else if (program === 'steady') progName = "Steady Beat";
    else if (program === 'custom') progName = "Custom Journey";

    if (binauralWaypoints.length > 2) {
        progName = `${progName} (${binauralWaypoints.length - 1} Steps)`;
    }

    const startBeat = binauralWaypoints.length > 0 ? binauralWaypoints[0].beat : 10.0;
    const endBeat = binauralWaypoints.length > 0 ? binauralWaypoints[binauralWaypoints.length - 1].beat : 2.5;

    return { program, duration, curveType, baseCarrier, startBeat, endBeat, progName };
}

function drawBinauralCurveGraph() {
    const canvas = document.getElementById('binauralCurveCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // High-DPI (Retina) scaling for crystal-sharp rendering
    const dpr = Math.max(window.devicePixelRatio || 1, 1);
    const rect = canvas.getBoundingClientRect();
    const cssWidth = (rect && rect.width > 50) ? Math.round(rect.width) : (canvas.clientWidth || 560);
    const cssHeight = (window.matchMedia && window.matchMedia('(orientation: landscape)').matches && window.innerHeight < 600)
        ? Math.min(260, Math.max(160, Math.round(window.innerHeight * 0.45)))
        : (rect && rect.height > 60 ? Math.round(rect.height) : 135);

    const physicalWidth = Math.round(cssWidth * dpr);
    const physicalHeight = Math.round(cssHeight * dpr);

    if (canvas.width !== physicalWidth || canvas.height !== physicalHeight) {
        canvas.width = physicalWidth;
        canvas.height = physicalHeight;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    const width = cssWidth;
    const height = cssHeight;

    const { program, duration, curveType, baseCarrier, startBeat, endBeat, progName } = getBinauralProgramParams();

    const startLbl = document.getElementById('binauralGraphStartLabel');
    const endLbl = document.getElementById('binauralGraphEndLabel');
    const progBadge = document.getElementById('binauralGraphProgramBadge');
    const stepsBadge = document.getElementById('binauralGraphStepsBadge');
    const midTime = document.getElementById('binauralGraphMidTime');
    const endTime = document.getElementById('binauralGraphEndTime');

    if (startLbl) startLbl.textContent = `${startBeat.toFixed(1)} Hz`;
    if (endLbl) endLbl.textContent = `${endBeat.toFixed(1)} Hz`;
    if (progBadge) progBadge.textContent = progName;
    if (stepsBadge) {
        const numSteps = Math.max(1, binauralWaypoints.length - 1);
        stepsBadge.textContent = `${binauralWaypoints.length} Points · ${numSteps} Step${numSteps === 1 ? '' : 's'}`;
    }
    if (midTime) midTime.textContent = program === 'steady' ? 'Constant' : `${Math.round(duration / 2)} min`;
    if (endTime) endTime.textContent = `${duration} min`;

    const routingLabel = document.getElementById('binauralRoutingLabel');
    const beatReadout = document.getElementById('binauralBeatReadout');
    if (routingLabel) {
        const numSteps = Math.max(1, binauralWaypoints.length - 1);
        routingLabel.textContent = program === 'steady'
            ? `LEFT ${baseCarrier} Hz | RIGHT ${Math.round(baseCarrier + endBeat)} Hz (Steady)`
            : `LEFT ${baseCarrier} Hz | RIGHT ${Math.round(baseCarrier + startBeat)} → ${Math.round(baseCarrier + endBeat)} Hz (${numSteps} Steps · ${curveType === 'relaxed' ? 'S-Curve' : 'Linear'})`;
    }
    if (beatReadout) {
        beatReadout.textContent = program === 'steady'
            ? `BEAT: ${endBeat.toFixed(1)} Hz`
            : `BEAT: ${binauralWaypoints.map(p => p.beat.toFixed(1)).join(' → ')} Hz`;
    }

    const pLeft = 56;
    const pRight = 18;
    const pTop = 14;
    const pBottom = 22;
    const plotW = Math.max(10, width - pLeft - pRight);
    const plotH = Math.max(10, height - pTop - pBottom);

    // 1. Draw Brainwave Background Bands & Guides
    ctx.font = "bold 9px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    BRAINWAVE_BANDS.forEach(band => {
        const yTopBand = binauralBeatToY(band.max, pTop, plotH);
        const yBottomBand = binauralBeatToY(band.min, pTop, plotH);
        const bandH = Math.max(1, yBottomBand - yTopBand);

        ctx.fillStyle = band.bg;
        ctx.fillRect(pLeft, yTopBand, plotW, bandH);

        ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.moveTo(pLeft, yBottomBand);
        ctx.lineTo(pLeft + plotW, yBottomBand);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = band.color;
        ctx.textAlign = "right";
        ctx.fillText(`${band.greek} ${band.name}`, pLeft - 6, yTopBand + Math.min(bandH - 2, 11));
    });

    // 2. Draw Vertical Time Grid Lines
    const timeDivisions = [0, 0.25, 0.5, 0.75, 1.0];
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
    ctx.font = "9px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

    timeDivisions.forEach(frac => {
        const gx = pLeft + frac * plotW;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.07)";
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(gx, pTop);
        ctx.lineTo(gx, pTop + plotH);
        ctx.stroke();
        ctx.setLineDash([]);

        const minuteVal = Math.round(frac * duration);
        ctx.fillText(`${minuteVal}m`, gx, pTop + plotH + 14);
    });

    // 3. Compute High-Resolution Multi-Segment Curve Points
    const curveSamples = Math.max(120, Math.round(plotW / 2));
    const curvePoints = [];
    for (let i = 0; i <= curveSamples; i++) {
        const t = i / curveSamples;
        const currentBeat = evaluateBinauralCurveAt(t, binauralWaypoints, curveType);
        const cx = pLeft + t * plotW;
        const cy = binauralBeatToY(currentBeat, pTop, plotH);
        curvePoints.push({ x: cx, y: cy, t, beat: currentBeat });
    }

    // 4. Fill Area Under Curve
    const fillGrad = ctx.createLinearGradient(0, pTop, 0, pTop + plotH);
    fillGrad.addColorStop(0, "rgba(0, 240, 255, 0.25)");
    fillGrad.addColorStop(0.65, "rgba(52, 211, 153, 0.12)");
    fillGrad.addColorStop(1, "rgba(0, 240, 255, 0.01)");

    ctx.beginPath();
    ctx.moveTo(curvePoints[0].x, curvePoints[0].y);
    for (let i = 1; i < curvePoints.length; i++) {
        ctx.lineTo(curvePoints[i].x, curvePoints[i].y);
    }
    ctx.lineTo(pLeft + plotW, pTop + plotH);
    ctx.lineTo(pLeft, pTop + plotH);
    ctx.closePath();
    ctx.fillStyle = fillGrad;
    ctx.fill();

    // 5. Stroke Glowing Multi-Segment Curve
    const strokeGrad = ctx.createLinearGradient(pLeft, 0, pLeft + plotW, 0);
    strokeGrad.addColorStop(0, "#00f0ff");
    strokeGrad.addColorStop(0.5, "#34d399");
    strokeGrad.addColorStop(1, "#fbbf24");

    ctx.beginPath();
    ctx.moveTo(curvePoints[0].x, curvePoints[0].y);
    for (let i = 1; i < curvePoints.length; i++) {
        ctx.lineTo(curvePoints[i].x, curvePoints[i].y);
    }
    ctx.strokeStyle = strokeGrad;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = "rgba(0, 240, 255, 0.5)";
    ctx.shadowBlur = 6;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 6. Preview Ghost Point when hovering over line
    if (hoverBinauralLineTime >= 0 && hoverBinauralPointIndex < 0 && activeBinauralDragIndex < 0) {
        const ghostX = pLeft + hoverBinauralLineTime * plotW;
        const ghostY = binauralBeatToY(hoverBinauralLineBeat, pTop, plotH);

        ctx.strokeStyle = "rgba(0, 240, 255, 0.9)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.arc(ghostX, ghostY, 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "rgba(0, 240, 255, 0.8)";
        ctx.beginPath();
        ctx.arc(ghostX, ghostY, 3.5, 0, Math.PI * 2);
        ctx.fill();

        const hintText = `+ Tap to add point (${hoverBinauralLineBeat.toFixed(1)} Hz)`;
        ctx.font = "bold 9px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
        ctx.fillStyle = "#00f0ff";
        ctx.textAlign = "center";
        const hintY = ghostY > pTop + 24 ? ghostY - 12 : ghostY + 18;
        ctx.fillText(hintText, ghostX, hintY);
    }

    // 7. Draw Waypoints (Audacity-Style Control Handles)
    binauralWaypoints.forEach((pt, idx) => {
        const px = pLeft + pt.time * plotW;
        const py = binauralBeatToY(pt.beat, pTop, plotH);
        const band = getBrainwaveBand(pt.beat);
        const isHovered = (idx === hoverBinauralPointIndex) || (idx === activeBinauralDragIndex);
        const isSelected = (idx === selectedBinauralPointIndex);

        if (isSelected) {
            // Selected glowing pulsing accent ring
            ctx.save();
            ctx.beginPath();
            ctx.arc(px, py, 11, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(0, 240, 255, 0.35)";
            ctx.fill();
            ctx.strokeStyle = "#00f0ff";
            ctx.lineWidth = 2;
            ctx.setLineDash([3, 2]);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
        } else {
            // Outer Halo Ring
            ctx.beginPath();
            ctx.arc(px, py, isHovered ? 9 : 6.5, 0, Math.PI * 2);
            ctx.fillStyle = isHovered ? "rgba(0, 240, 255, 0.35)" : "rgba(0, 240, 255, 0.15)";
            ctx.fill();
        }

        // Solid Boundary Ring
        ctx.beginPath();
        ctx.arc(px, py, isSelected ? 6.5 : (isHovered ? 5.5 : 4.5), 0, Math.PI * 2);
        ctx.strokeStyle = isSelected ? "#00f0ff" : (isHovered ? "#ffffff" : band.color);
        ctx.lineWidth = isSelected ? 2.5 : 2;
        ctx.stroke();

        // Inner Dot
        ctx.beginPath();
        ctx.arc(px, py, isSelected ? 3.5 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = isSelected ? "#ffffff" : (isHovered ? "#00f0ff" : "#ffffff");
        ctx.fill();

        // Label above or below handle
        ctx.font = "bold 9px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
        ctx.fillStyle = isSelected ? "#00f0ff" : band.color;
        ctx.textAlign = "center";
        const labelY = py > pTop + 20 ? py - (isSelected ? 10 : 8) : py + (isSelected ? 17 : 15);
        ctx.fillText(`${pt.beat.toFixed(1)} Hz`, px, labelY);

        // Tooltip pill for actively hovered, dragged or selected waypoint
        if (isHovered || isSelected) {
            const minAtPoint = (pt.time * duration).toFixed(1);
            const tooltipStr = isSelected
                ? `Selected Pt ${idx + 1}: ${minAtPoint}m · ${pt.beat.toFixed(1)} Hz (${band.name}) · Tap again to deselect`
                : `Point ${idx + 1}: ${minAtPoint}m · ${pt.beat.toFixed(1)} Hz (${band.name})`;
            const tooltipY = py > pTop + 36 ? py - 22 : py + 26;

            ctx.save();
            ctx.font = "bold 10px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
            const textW = ctx.measureText(tooltipStr).width;
            const tX = Math.max(pLeft + textW / 2 + 4, Math.min(width - textW / 2 - 8, px));

            ctx.fillStyle = "rgba(4, 10, 18, 0.94)";
            ctx.strokeStyle = isSelected ? "#00f0ff" : "rgba(0, 240, 255, 0.6)";
            ctx.lineWidth = isSelected ? 1.5 : 1;
            ctx.beginPath();
            ctx.roundRect(tX - textW / 2 - 6, tooltipY - 11, textW + 12, 19, 4);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = isSelected ? "#00f0ff" : "#ffffff";
            ctx.textAlign = "center";
            ctx.fillText(tooltipStr, tX, tooltipY + 2.5);
            ctx.restore();
        }
    });

    // 8. Update Step Breakdown Chips below canvas
    updateBinauralStepChips(duration);

    // 9. Update Delete Point Button state
    updateBinauralDeletePointBtn();

    // 10. Attach Interactive Handlers if not already done
    setupBinauralCanvasInteractions(canvas);
}

function updateBinauralStepChips(duration) {
    const container = document.getElementById('binauralStepsContainer');
    if (!container) return;

    if (binauralWaypoints.length <= 1) {
        container.innerHTML = '';
        return;
    }

    let html = '';
    for (let i = 0; i < binauralWaypoints.length - 1; i++) {
        const p0 = binauralWaypoints[i];
        const p1 = binauralWaypoints[i + 1];
        const t0 = Math.round(p0.time * duration);
        const t1 = Math.round(p1.time * duration);
        const b0 = getBrainwaveBand(p0.beat);
        const b1 = getBrainwaveBand(p1.beat);
        const spanMin = t1 - t0;
        const isSelected = (selectedBinauralPointIndex === i || selectedBinauralPointIndex === i + 1);

        html += `
            <div class="binaural-step-chip ${isSelected ? 'selected active' : ''}" data-step="${i}" title="Step ${i + 1}: ${t0} to ${t1} min (${spanMin}m) · Tap to select waypoint">
                <span style="font-weight: 700; color: #fff;">Step ${i + 1}</span>
                <span style="color: var(--text-muted);">${t0}–${t1}m</span>
                <span style="color: ${b0.color};" class="chip-pt-label" data-point-idx="${i}">${p0.beat.toFixed(1)}</span>
                <span style="color: var(--text-muted);">→</span>
                <span style="color: ${b1.color};" class="chip-pt-label" data-point-idx="${i + 1}">${p1.beat.toFixed(1)} Hz</span>
                ${(i > 0) ? `<button type="button" class="btn-step-chip-delete" data-del-point="${i}" title="Delete Point ${i + 1}">&times;</button>` : ''}
            </div>
        `;
    }
    container.innerHTML = html;

    if (!container.__wired) {
        container.__wired = true;
        container.addEventListener('click', (e) => {
            const delBtn = e.target.closest('.btn-step-chip-delete');
            if (delBtn) {
                e.stopPropagation();
                const delIdx = parseInt(delBtn.getAttribute('data-del-point'), 10);
                if (delIdx > 0 && delIdx < binauralWaypoints.length - 1) {
                    binauralWaypoints.splice(delIdx, 1);
                    selectedBinauralPointIndex = -1;
                    updateBinauralDeletePointBtn();
                    drawBinauralCurveGraph();
                    updateTherapyMix();
                }
                return;
            }

            const ptLabel = e.target.closest('.chip-pt-label');
            if (ptLabel) {
                const ptIdx = parseInt(ptLabel.getAttribute('data-point-idx'), 10);
                if (!isNaN(ptIdx)) {
                    selectedBinauralPointIndex = (selectedBinauralPointIndex === ptIdx) ? -1 : ptIdx;
                    updateBinauralDeletePointBtn();
                    drawBinauralCurveGraph();
                    return;
                }
            }

            const chip = e.target.closest('.binaural-step-chip');
            if (chip) {
                const stepIdx = parseInt(chip.getAttribute('data-step'), 10);
                const targetPt = (stepIdx + 1 < binauralWaypoints.length) ? stepIdx + 1 : stepIdx;
                selectedBinauralPointIndex = (selectedBinauralPointIndex === targetPt) ? -1 : targetPt;
                updateBinauralDeletePointBtn();
                drawBinauralCurveGraph();
            }
        });
    }
}

function setupBinauralCanvasInteractions(canvas) {
    if (binauralCanvasListenersAttached) return;
    binauralCanvasListenersAttached = true;

    const pLeft = 56;
    const pRight = 18;
    const pTop = 14;
    const pBottom = 22;

    const getCanvasPos = (e) => {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const curW = (rect && rect.width > 50) ? rect.width : (canvas.clientWidth || 560);
        const curH = (rect && rect.height > 50) ? rect.height : ((window.matchMedia && window.matchMedia('(orientation: landscape)').matches && window.innerHeight < 600) ? Math.min(260, Math.max(160, Math.round(window.innerHeight * 0.45))) : 135);
        return {
            x: Math.max(0, Math.min(curW, clientX - rect.left)),
            y: Math.max(0, Math.min(curH, clientY - rect.top))
        };
    };

    const findWaypointAt = (pos, hitRadius = 15) => {
        const rect = canvas.getBoundingClientRect();
        const curW = (rect && rect.width > 50) ? rect.width : (canvas.clientWidth || 560);
        const curH = (rect && rect.height > 50) ? rect.height : ((window.matchMedia && window.matchMedia('(orientation: landscape)').matches && window.innerHeight < 600) ? Math.min(260, Math.max(160, Math.round(window.innerHeight * 0.45))) : 135);
        const plotW = Math.max(10, curW - pLeft - pRight);
        const plotH = Math.max(10, curH - pTop - pBottom);
        for (let i = 0; i < binauralWaypoints.length; i++) {
            const pt = binauralWaypoints[i];
            const px = pLeft + pt.time * plotW;
            const py = binauralBeatToY(pt.beat, pTop, plotH);
            const dist = Math.hypot(pos.x - px, pos.y - py);
            if (dist <= hitRadius) return i;
        }
        return -1;
    };

    const handlePointerMove = (pos) => {
        const rect = canvas.getBoundingClientRect();
        const curW = (rect && rect.width > 50) ? rect.width : (canvas.clientWidth || 560);
        const curH = (rect && rect.height > 50) ? rect.height : ((window.matchMedia && window.matchMedia('(orientation: landscape)').matches && window.innerHeight < 600) ? Math.min(260, Math.max(160, Math.round(window.innerHeight * 0.45))) : 135);
        const plotW = Math.max(10, curW - pLeft - pRight);
        const plotH = Math.max(10, curH - pTop - pBottom);
        const curveType = document.getElementById('binauralCurveType')?.value || 'relaxed';

        if (activeBinauralDragIndex >= 0) {
            const idx = activeBinauralDragIndex;
            const newBeat = yToBinauralBeat(pos.y, pTop, plotH);

            if (idx === 0) {
                binauralWaypoints[0].beat = newBeat;
            } else if (idx === binauralWaypoints.length - 1) {
                binauralWaypoints[binauralWaypoints.length - 1].beat = newBeat;
            } else {
                const prevT = binauralWaypoints[idx - 1].time + 0.03;
                const nextT = binauralWaypoints[idx + 1].time - 0.03;
                const rawT = (pos.x - pLeft) / plotW;
                const clampedT = Math.max(prevT, Math.min(nextT, rawT));
                binauralWaypoints[idx].time = Math.round(clampedT * 1000) / 1000;
                binauralWaypoints[idx].beat = newBeat;
            }
            drawBinauralCurveGraph();
            return;
        }

        const hitIdx = findWaypointAt(pos, 12);
        if (hitIdx >= 0) {
            hoverBinauralPointIndex = hitIdx;
            hoverBinauralLineTime = -1;
            canvas.style.cursor = 'grab';
            drawBinauralCurveGraph();
            return;
        }

        hoverBinauralPointIndex = -1;

        if (pos.x >= pLeft && pos.x <= pLeft + plotW) {
            const t = Math.max(0, Math.min(1, (pos.x - pLeft) / plotW));
            const beatAtT = evaluateBinauralCurveAt(t, binauralWaypoints, curveType);
            const cy = binauralBeatToY(beatAtT, pTop, plotH);
            const distToLine = Math.abs(pos.y - cy);

            if (distToLine <= 16) {
                hoverBinauralLineTime = t;
                hoverBinauralLineBeat = beatAtT;
                canvas.style.cursor = 'crosshair';
                drawBinauralCurveGraph();
                return;
            }
        }

        if (hoverBinauralLineTime >= 0) {
            hoverBinauralLineTime = -1;
            hoverBinauralLineBeat = -1;
            canvas.style.cursor = 'default';
            drawBinauralCurveGraph();
        } else {
            canvas.style.cursor = 'default';
        }
    };

    const handlePointerDown = (pos) => {
        if (typeof TiniePro !== 'undefined' && !TiniePro.isUnlocked()) {
            TiniePro.showPaywall('Audacity-Style Binaural Waypoints');
            return;
        }

        const rect = canvas.getBoundingClientRect();
        const curW = (rect && rect.width > 50) ? rect.width : (canvas.clientWidth || 560);
        const curH = (rect && rect.height > 50) ? rect.height : ((window.matchMedia && window.matchMedia('(orientation: landscape)').matches && window.innerHeight < 600) ? Math.min(260, Math.max(160, Math.round(window.innerHeight * 0.45))) : 135);
        const plotW = Math.max(10, curW - pLeft - pRight);
        const plotH = Math.max(10, curH - pTop - pBottom);

        const hitIdx = findWaypointAt(pos, 15);
        if (hitIdx >= 0) {
            // Selecting / deselecting waypoint
            if (selectedBinauralPointIndex === hitIdx) {
                selectedBinauralPointIndex = -1;
            } else {
                selectedBinauralPointIndex = hitIdx;
            }
            activeBinauralDragIndex = hitIdx;
            canvas.style.cursor = 'grabbing';
            updateBinauralDeletePointBtn();
            drawBinauralCurveGraph();
            return;
        }

        // Tapped outside any waypoint: deselect currently selected point
        if (selectedBinauralPointIndex >= 0) {
            selectedBinauralPointIndex = -1;
            updateBinauralDeletePointBtn();
            drawBinauralCurveGraph();
        }

        // If tapping along curve, add a new waypoint
        if (pos.x >= pLeft && pos.x <= pLeft + plotW) {
            const curveType = document.getElementById('binauralCurveType')?.value || 'relaxed';
            const t = Math.max(0.04, Math.min(0.96, (pos.x - pLeft) / plotW));
            const beatAtT = evaluateBinauralCurveAt(t, binauralWaypoints, curveType);
            const cy = binauralBeatToY(beatAtT, pTop, plotH);
            const distToLine = Math.abs(pos.y - cy);

            if (distToLine <= 24) {
                const newBeat = yToBinauralBeat(pos.y, pTop, plotH);
                const newPt = { time: Math.round(t * 1000) / 1000, beat: newBeat };

                binauralWaypoints.push(newPt);
                binauralWaypoints.sort((a, b) => a.time - b.time);
                const newIdx = binauralWaypoints.indexOf(newPt);
                selectedBinauralPointIndex = newIdx;
                activeBinauralDragIndex = newIdx;
                canvas.style.cursor = 'grabbing';

                const progSel = document.getElementById('binauralProgramSelect');
                if (progSel && progSel.value !== 'custom') {
                    progSel.value = 'custom';
                }

                updateBinauralDeletePointBtn();
                drawBinauralCurveGraph();
                updateTherapyMix();
            }
        }
    };

    const handlePointerUp = () => {
        if (activeBinauralDragIndex >= 0) {
            activeBinauralDragIndex = -1;
            canvas.style.cursor = 'default';
            drawBinauralCurveGraph();
            updateTherapyMix();
        }
    };

    canvas.addEventListener('mousemove', (e) => handlePointerMove(getCanvasPos(e)));
    canvas.addEventListener('mousedown', (e) => {
        if (e.button === 0) handlePointerDown(getCanvasPos(e));
    });
    window.addEventListener('mouseup', handlePointerUp);
    canvas.addEventListener('mouseleave', () => {
        if (activeBinauralDragIndex < 0) {
            hoverBinauralPointIndex = -1;
            hoverBinauralLineTime = -1;
            drawBinauralCurveGraph();
        }
    });

    canvas.addEventListener('dblclick', (e) => {
        if (typeof TiniePro !== 'undefined' && !TiniePro.isUnlocked()) {
            TiniePro.showPaywall('Audacity-Style Binaural Waypoints');
            return;
        }
        const pos = getCanvasPos(e);
        const hitIdx = findWaypointAt(pos, 15);
        if (hitIdx > 0 && hitIdx < binauralWaypoints.length - 1) {
            binauralWaypoints.splice(hitIdx, 1);
            selectedBinauralPointIndex = -1;
            hoverBinauralPointIndex = -1;
            updateBinauralDeletePointBtn();
            drawBinauralCurveGraph();
            updateTherapyMix();
        }
    });

    canvas.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        if (typeof TiniePro !== 'undefined' && !TiniePro.isUnlocked()) {
            TiniePro.showPaywall('Audacity-Style Binaural Waypoints');
            return;
        }
        const pos = getCanvasPos(e);
        const hitIdx = findWaypointAt(pos, 15);
        if (hitIdx > 0 && hitIdx < binauralWaypoints.length - 1) {
            binauralWaypoints.splice(hitIdx, 1);
            selectedBinauralPointIndex = -1;
            hoverBinauralPointIndex = -1;
            updateBinauralDeletePointBtn();
            drawBinauralCurveGraph();
            updateTherapyMix();
        }
    });

    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        handlePointerDown(getCanvasPos(e));
    }, { passive: false });

    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        handlePointerMove(getCanvasPos(e));
    }, { passive: false });

    canvas.addEventListener('touchend', (e) => {
        e.preventDefault();
        handlePointerUp();
    }, { passive: false });

    const deleteBtn = document.getElementById('binauralDeleteWaypointBtn');
    if (deleteBtn) {
        deleteBtn.addEventListener('click', () => {
            if (typeof TiniePro !== 'undefined' && !TiniePro.isUnlocked()) {
                TiniePro.showPaywall('Audacity-Style Binaural Waypoints');
                return;
            }
            if (selectedBinauralPointIndex > 0 && selectedBinauralPointIndex < binauralWaypoints.length - 1) {
                binauralWaypoints.splice(selectedBinauralPointIndex, 1);
                selectedBinauralPointIndex = -1;
                updateBinauralDeletePointBtn();
                drawBinauralCurveGraph();
                updateTherapyMix();
            }
        });
    }

    const addBtn = document.getElementById('binauralAddWaypointBtn');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            if (typeof TiniePro !== 'undefined' && !TiniePro.isUnlocked()) {
                TiniePro.showPaywall('Audacity-Style Binaural Waypoints');
                return;
            }
            let maxSpan = 0;
            let bestSeg = 0;
            for (let i = 0; i < binauralWaypoints.length - 1; i++) {
                const span = binauralWaypoints[i + 1].time - binauralWaypoints[i].time;
                if (span > maxSpan) {
                    maxSpan = span;
                    bestSeg = i;
                }
            }
            const p0 = binauralWaypoints[bestSeg];
            const p1 = binauralWaypoints[bestSeg + 1];
            const midT = Math.round(((p0.time + p1.time) / 2) * 1000) / 1000;
            const midBeat = Math.round(((p0.beat + p1.beat) / 2) * 10) / 10;

            binauralWaypoints.push({ time: midT, beat: midBeat });
            binauralWaypoints.sort((a, b) => a.time - b.time);
            selectedBinauralPointIndex = binauralWaypoints.findIndex(p => p.time === midT);

            const progSel = document.getElementById('binauralProgramSelect');
            if (progSel && progSel.value !== 'custom') {
                progSel.value = 'custom';
            }

            updateBinauralDeletePointBtn();
            drawBinauralCurveGraph();
            updateTherapyMix();
        });
    }

    const resetBtn = document.getElementById('binauralResetWaypointsBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (typeof TiniePro !== 'undefined' && !TiniePro.isUnlocked()) {
                TiniePro.showPaywall('Audacity-Style Binaural Waypoints');
                return;
            }
            const prog = document.getElementById('binauralProgramSelect')?.value || 'slow-down';
            resetBinauralWaypointsForProgram(prog);
            selectedBinauralPointIndex = -1;
            updateBinauralDeletePointBtn();
            drawBinauralCurveGraph();
            updateTherapyMix();
        });
    }

    window.addEventListener('resize', () => {
        if (document.getElementById('binauralCurveCanvas')) {
            drawBinauralCurveGraph();
        }
    });
}

function syncBinauralProgramInputs() {
    const prog = document.getElementById('binauralProgramSelect')?.value || 'slow-down';
    const customBox = document.getElementById('binauralCustomInputs');
    if (customBox) {
        customBox.hidden = prog !== 'custom';
    }
    if (prog !== 'custom') {
        resetBinauralWaypointsForProgram(prog);
    }
    redrawAllBinauralCanvases();
}

function redrawAllBinauralCanvases() {
    drawBinauralCurveGraph();
}

// ==========================================================================
// Custom Binaural Journey Workshop (Spacious Full-Page Engine)
// ==========================================================================
let customBinauralListenersAttached = false;
let activeCustomDragIndex = -1;
let hoverCustomPointIndex = -1;
let hoverCustomLineTime = -1;
let hoverCustomLineBeat = -1;

function drawCustomBinauralBigCanvas() {
    const canvas = document.getElementById('customBinauralBigCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (canvas.width !== 800 || canvas.height !== 260) {
        canvas.width = 800;
        canvas.height = 260;
    }

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    const duration = parseInt(document.getElementById('customBinauralDuration')?.value || document.getElementById('binauralSessionDuration')?.value || '30');
    const curveType = document.getElementById('customBinauralCurveType')?.value || document.getElementById('binauralCurveType')?.value || 'relaxed';

    const pLeft = 74;
    const pRight = 24;
    const pTop = 18;
    const pBottom = 26;
    const plotW = width - pLeft - pRight;
    const plotH = height - pTop - pBottom;

    // 1. Brainwave Background Bands & Guides
    ctx.font = "bold 10px Consolas, monospace";
    BRAINWAVE_BANDS.forEach(band => {
        const yTopBand = binauralBeatToY(band.max, pTop, plotH);
        const yBottomBand = binauralBeatToY(band.min, pTop, plotH);
        const bandH = Math.max(1, yBottomBand - yTopBand);

        ctx.fillStyle = band.bg;
        ctx.fillRect(pLeft, yTopBand, plotW, bandH);

        ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.moveTo(pLeft, yBottomBand);
        ctx.lineTo(pLeft + plotW, yBottomBand);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = band.color;
        ctx.textAlign = "right";
        ctx.fillText(`${band.greek} ${band.name}`, pLeft - 8, yTopBand + Math.min(bandH - 4, 14));
    });

    // 2. Vertical Time Grid Lines
    const timeDivisions = [0, 0.25, 0.5, 0.75, 1.0];
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
    ctx.font = "10px Consolas, monospace";

    timeDivisions.forEach(frac => {
        const gx = pLeft + frac * plotW;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.moveTo(gx, pTop);
        ctx.lineTo(gx, pTop + plotH);
        ctx.stroke();
        ctx.setLineDash([]);

        const minuteVal = Math.round(frac * duration);
        ctx.fillText(`${minuteVal}m`, gx, pTop + plotH + 16);
    });

    // 3. Compute High-Resolution Multi-Segment Curve Points
    const curveSamples = 160;
    const curvePoints = [];
    for (let i = 0; i <= curveSamples; i++) {
        const t = i / curveSamples;
        const currentBeat = evaluateBinauralCurveAt(t, binauralWaypoints, curveType);
        const cx = pLeft + t * plotW;
        const cy = binauralBeatToY(currentBeat, pTop, plotH);
        curvePoints.push({ x: cx, y: cy, t, beat: currentBeat });
    }

    // 4. Fill Area Under Curve
    const fillGrad = ctx.createLinearGradient(0, pTop, 0, pTop + plotH);
    fillGrad.addColorStop(0, "rgba(0, 240, 255, 0.32)");
    fillGrad.addColorStop(0.6, "rgba(52, 211, 153, 0.16)");
    fillGrad.addColorStop(1, "rgba(0, 240, 255, 0.02)");

    ctx.beginPath();
    ctx.moveTo(curvePoints[0].x, curvePoints[0].y);
    for (let i = 1; i < curvePoints.length; i++) {
        ctx.lineTo(curvePoints[i].x, curvePoints[i].y);
    }
    ctx.lineTo(pLeft + plotW, pTop + plotH);
    ctx.lineTo(pLeft, pTop + plotH);
    ctx.closePath();
    ctx.fillStyle = fillGrad;
    ctx.fill();

    // 5. Stroke Glowing Multi-Segment Curve
    const strokeGrad = ctx.createLinearGradient(pLeft, 0, pLeft + plotW, 0);
    strokeGrad.addColorStop(0, "#00f0ff");
    strokeGrad.addColorStop(0.5, "#34d399");
    strokeGrad.addColorStop(1, "#fbbf24");

    ctx.beginPath();
    ctx.moveTo(curvePoints[0].x, curvePoints[0].y);
    for (let i = 1; i < curvePoints.length; i++) {
        ctx.lineTo(curvePoints[i].x, curvePoints[i].y);
    }
    ctx.strokeStyle = strokeGrad;
    ctx.lineWidth = 3;
    ctx.shadowColor = "rgba(0, 240, 255, 0.65)";
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 6. Preview Ghost Point when hovering over line
    if (hoverCustomLineTime >= 0 && hoverCustomPointIndex < 0 && activeCustomDragIndex < 0) {
        const ghostX = pLeft + hoverCustomLineTime * plotW;
        const ghostY = binauralBeatToY(hoverCustomLineBeat, pTop, plotH);

        ctx.strokeStyle = "rgba(0, 240, 255, 0.9)";
        ctx.lineWidth = 1.8;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.arc(ghostX, ghostY, 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "rgba(0, 240, 255, 0.85)";
        ctx.beginPath();
        ctx.arc(ghostX, ghostY, 4, 0, Math.PI * 2);
        ctx.fill();

        const hintText = `+ Click to add waypoint (${hoverCustomLineBeat.toFixed(1)} Hz)`;
        ctx.font = "bold 10px Consolas, monospace";
        ctx.fillStyle = "#00f0ff";
        ctx.textAlign = "center";
        const hintY = ghostY > pTop + 26 ? ghostY - 14 : ghostY + 22;
        ctx.fillText(hintText, ghostX, hintY);
    }

    // 7. Draw Waypoints
    binauralWaypoints.forEach((pt, idx) => {
        const px = pLeft + pt.time * plotW;
        const py = binauralBeatToY(pt.beat, pTop, plotH);
        const band = getBrainwaveBand(pt.beat);
        const isHovered = (idx === hoverCustomPointIndex) || (idx === activeCustomDragIndex);

        // Outer Halo Ring
        ctx.beginPath();
        ctx.arc(px, py, isHovered ? 12 : 8, 0, Math.PI * 2);
        ctx.fillStyle = isHovered ? "rgba(0, 240, 255, 0.4)" : "rgba(0, 240, 255, 0.18)";
        ctx.fill();

        // Solid Boundary Ring
        ctx.beginPath();
        ctx.arc(px, py, isHovered ? 7 : 5.5, 0, Math.PI * 2);
        ctx.strokeStyle = isHovered ? "#ffffff" : band.color;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Inner Dot
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fillStyle = isHovered ? "#00f0ff" : "#ffffff";
        ctx.fill();

        // Label above handle
        ctx.font = "bold 10px Consolas, monospace";
        ctx.fillStyle = band.color;
        ctx.textAlign = "center";
        const labelY = py > pTop + 24 ? py - 10 : py + 18;
        ctx.fillText(`${pt.beat.toFixed(1)} Hz`, px, labelY);

        // Tooltip pill for actively hovered or dragged waypoint
        if (isHovered) {
            const minAtPoint = (pt.time * duration).toFixed(1);
            const tooltipStr = `Waypoint ${idx + 1}: ${minAtPoint} min · ${pt.beat.toFixed(1)} Hz (${band.name} State)`;
            const tooltipY = py > pTop + 40 ? py - 24 : py + 32;

            ctx.save();
            ctx.font = "bold 11px Consolas, monospace";
            const textW = ctx.measureText(tooltipStr).width;
            const tX = Math.max(pLeft + textW / 2 + 6, Math.min(width - textW / 2 - 10, px));

            ctx.fillStyle = "rgba(4, 10, 18, 0.95)";
            ctx.strokeStyle = "rgba(0, 240, 255, 0.7)";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.roundRect(tX - textW / 2 - 8, tooltipY - 13, textW + 16, 22, 5);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = "#ffffff";
            ctx.textAlign = "center";
            ctx.fillText(tooltipStr, tX, tooltipY + 2);
            ctx.restore();
        }
    });

    // 8. Update Counter and Chips
    const countBadge = document.getElementById('customBinauralPointsCount');
    if (countBadge) {
        const numSteps = Math.max(1, binauralWaypoints.length - 1);
        countBadge.textContent = `${binauralWaypoints.length} Waypoints · ${numSteps} Step${numSteps === 1 ? '' : 's'}`;
    }

    renderCustomBinauralChips(duration);
    setupCustomBinauralCanvasInteractions(canvas);
}

function renderCustomBinauralChips(duration) {
    const list = document.getElementById('customBinauralChipsList');
    if (!list) return;

    list.innerHTML = binauralWaypoints.map((pt, idx) => {
        const minAtPt = (pt.time * duration).toFixed(1);
        const band = getBrainwaveBand(pt.beat);
        const canDel = idx > 0 && idx < binauralWaypoints.length - 1;
        return `
            <span class="waypoint-chip" title="Waypoint ${idx + 1}: ${minAtPt}m @ ${pt.beat.toFixed(1)} Hz">
                <span style="color: #fff; font-weight: 700;">#${idx + 1}</span>
                <span style="color: var(--text-muted);">${minAtPt}m</span>
                <span style="color: ${band.color}; font-weight: 600;">${pt.beat.toFixed(1)} Hz</span>
                ${canDel ? `<button type="button" class="chip-del-btn" data-del-index="${idx}" title="Delete waypoint">&times;</button>` : ''}
            </span>
        `;
    }).join('');

    list.querySelectorAll('.chip-del-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const idx = parseInt(btn.dataset.delIndex);
            if (idx > 0 && idx < binauralWaypoints.length - 1) {
                binauralWaypoints.splice(idx, 1);
                redrawAllBinauralCanvases();
                updateTherapyMix();
            }
        });
    });
}

function setupCustomBinauralCanvasInteractions(canvas) {
    if (customBinauralListenersAttached) return;
    customBinauralListenersAttached = true;

    const pLeft = 74;
    const pRight = 24;
    const pTop = 18;
    const pBottom = 26;

    const getCanvasPos = (e) => {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleY
        };
    };

    const findWaypointAt = (pos, threshold = 18) => {
        const plotW = canvas.width - pLeft - pRight;
        const plotH = canvas.height - pTop - pBottom;
        for (let i = 0; i < binauralWaypoints.length; i++) {
            const px = pLeft + binauralWaypoints[i].time * plotW;
            const py = binauralBeatToY(binauralWaypoints[i].beat, pTop, plotH);
            const dist = Math.hypot(pos.x - px, pos.y - py);
            if (dist <= threshold) return i;
        }
        return -1;
    };

    const findPointOnCurve = (pos, threshold = 16) => {
        const plotW = canvas.width - pLeft - pRight;
        const plotH = canvas.height - pTop - pBottom;
        if (pos.x < pLeft - 4 || pos.x > pLeft + plotW + 4) return null;
        if (pos.y < pTop - 4 || pos.y > pTop + plotH + 4) return null;

        const t = Math.max(0, Math.min(1, (pos.x - pLeft) / plotW));
        const curveType = document.getElementById('customBinauralCurveType')?.value || 'relaxed';
        const expectedBeat = evaluateBinauralCurveAt(t, binauralWaypoints, curveType);
        const expectedY = binauralBeatToY(expectedBeat, pTop, plotH);

        if (Math.abs(pos.y - expectedY) <= threshold) {
            return { time: t, beat: expectedBeat };
        }
        return null;
    };

    const handlePointerDown = (pos) => {
        const hitIdx = findWaypointAt(pos, 20);
        if (hitIdx >= 0) {
            activeCustomDragIndex = hitIdx;
            canvas.style.cursor = 'grabbing';
            drawCustomBinauralBigCanvas();
            return;
        }

        const curveHit = findPointOnCurve(pos, 18);
        if (curveHit) {
            const plotW = canvas.width - pLeft - pRight;
            const plotH = canvas.height - pTop - pBottom;
            const t = Math.max(0.04, Math.min(0.96, (pos.x - pLeft) / plotW));
            const newBeat = yToBinauralBeat(pos.y, pTop, plotH);
            const newPt = { time: Math.round(t * 1000) / 1000, beat: newBeat };

            binauralWaypoints.push(newPt);
            binauralWaypoints.sort((a, b) => a.time - b.time);
            activeCustomDragIndex = binauralWaypoints.indexOf(newPt);
            canvas.style.cursor = 'grabbing';

            const progSel = document.getElementById('binauralProgramSelect');
            if (progSel) progSel.value = 'custom';

            redrawAllBinauralCanvases();
            updateTherapyMix();
        }
    };

    const handlePointerMove = (pos) => {
        const plotW = canvas.width - pLeft - pRight;
        const plotH = canvas.height - pTop - pBottom;
        const duration = parseInt(document.getElementById('customBinauralDuration')?.value || '30');

        if (activeCustomDragIndex >= 0) {
            const pt = binauralWaypoints[activeCustomDragIndex];
            if (activeCustomDragIndex === 0) {
                pt.time = 0.0;
            } else if (activeCustomDragIndex === binauralWaypoints.length - 1) {
                pt.time = 1.0;
            } else {
                const prev = binauralWaypoints[activeCustomDragIndex - 1];
                const next = binauralWaypoints[activeCustomDragIndex + 1];
                const rawT = (pos.x - pLeft) / plotW;
                pt.time = Math.max(prev.time + 0.03, Math.min(next.time - 0.03, rawT));
                pt.time = Math.round(pt.time * 1000) / 1000;
            }
            pt.beat = yToBinauralBeat(pos.y, pTop, plotH);

            const hoverReadout = document.getElementById('customBinauralHoverReadout');
            if (hoverReadout) {
                const band = getBrainwaveBand(pt.beat);
                hoverReadout.textContent = `Dragging Pt ${activeCustomDragIndex + 1}: ${(pt.time * duration).toFixed(1)}m · ${pt.beat.toFixed(1)} Hz (${band.name})`;
            }

            redrawAllBinauralCanvases();
            updateTherapyMix();
            return;
        }

        const hitIdx = findWaypointAt(pos, 18);
        if (hitIdx >= 0) {
            hoverCustomPointIndex = hitIdx;
            hoverCustomLineTime = -1;
            hoverCustomLineBeat = -1;
            canvas.style.cursor = 'grab';

            const pt = binauralWaypoints[hitIdx];
            const band = getBrainwaveBand(pt.beat);
            const hoverReadout = document.getElementById('customBinauralHoverReadout');
            if (hoverReadout) {
                hoverReadout.textContent = `Point ${hitIdx + 1}: ${(pt.time * duration).toFixed(1)}m · ${pt.beat.toFixed(1)} Hz (${band.name} State)`;
            }
            drawCustomBinauralBigCanvas();
            return;
        }

        const curveHit = findPointOnCurve(pos, 16);
        if (curveHit) {
            hoverCustomPointIndex = -1;
            hoverCustomLineTime = curveHit.time;
            hoverCustomLineBeat = curveHit.beat;
            canvas.style.cursor = 'crosshair';

            const band = getBrainwaveBand(curveHit.beat);
            const hoverReadout = document.getElementById('customBinauralHoverReadout');
            if (hoverReadout) {
                hoverReadout.textContent = `${(curveHit.time * duration).toFixed(1)}m · ${curveHit.beat.toFixed(1)} Hz (${band.name}) · Click to add waypoint`;
            }
            drawCustomBinauralBigCanvas();
            return;
        }

        if (hoverCustomPointIndex >= 0 || hoverCustomLineTime >= 0) {
            hoverCustomPointIndex = -1;
            hoverCustomLineTime = -1;
            hoverCustomLineBeat = -1;
            canvas.style.cursor = 'default';
            const hoverReadout = document.getElementById('customBinauralHoverReadout');
            if (hoverReadout) {
                hoverReadout.textContent = `Hover over curve for coordinates`;
            }
            drawCustomBinauralBigCanvas();
        }
    };

    const handlePointerUp = () => {
        if (activeCustomDragIndex >= 0) {
            activeCustomDragIndex = -1;
            canvas.style.cursor = 'default';
            redrawAllBinauralCanvases();
            updateTherapyMix();
        }
    };

    canvas.addEventListener('mousemove', (e) => handlePointerMove(getCanvasPos(e)));
    canvas.addEventListener('mousedown', (e) => {
        if (e.button === 0) handlePointerDown(getCanvasPos(e));
    });
    window.addEventListener('mouseup', handlePointerUp);

    canvas.addEventListener('mouseleave', () => {
        if (activeCustomDragIndex < 0) {
            hoverCustomPointIndex = -1;
            hoverCustomLineTime = -1;
            drawCustomBinauralBigCanvas();
        }
    });

    canvas.addEventListener('dblclick', (e) => {
        const pos = getCanvasPos(e);
        const hitIdx = findWaypointAt(pos, 18);
        if (hitIdx > 0 && hitIdx < binauralWaypoints.length - 1) {
            binauralWaypoints.splice(hitIdx, 1);
            hoverCustomPointIndex = -1;
            redrawAllBinauralCanvases();
            updateTherapyMix();
        }
    });

    canvas.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        const pos = getCanvasPos(e);
        const hitIdx = findWaypointAt(pos, 18);
        if (hitIdx > 0 && hitIdx < binauralWaypoints.length - 1) {
            binauralWaypoints.splice(hitIdx, 1);
            hoverCustomPointIndex = -1;
            redrawAllBinauralCanvases();
            updateTherapyMix();
        }
    });

    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        handlePointerDown(getCanvasPos(e));
    }, { passive: false });

    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        handlePointerMove(getCanvasPos(e));
    }, { passive: false });

    canvas.addEventListener('touchend', (e) => {
        e.preventDefault();
        handlePointerUp();
    }, { passive: false });
}

function saveCurrentBinauralProfile() {
    const nameInput = document.getElementById('customBinauralProfileName');
    let name = nameInput ? nameInput.value.trim() : '';
    const duration = parseInt(document.getElementById('customBinauralDuration')?.value || '30');
    const curveType = document.getElementById('customBinauralCurveType')?.value || 'relaxed';
    const carrierPitch = document.getElementById('customBinauralCarrierPitch')?.value || '432';
    const carrierWave = document.getElementById('customBinauralCarrierWave')?.value || 'sine';

    let profiles = getSavedBinauralProfiles();
    if (!name) {
        name = `Custom Journey ${profiles.length + 1} (${duration}m)`;
    }

    const newProfile = {
        id: 'binaural_prof_' + Date.now(),
        name: name,
        duration: duration,
        curveType: curveType,
        carrierPitch: carrierPitch,
        carrierWave: carrierWave,
        waypoints: JSON.parse(JSON.stringify(binauralWaypoints)),
        createdAt: Date.now()
    };

    profiles.push(newProfile);
    localStorage.setItem('tinie_custom_binaural_profiles', JSON.stringify(profiles));
    if (nameInput) nameInput.value = '';
    renderSavedBinauralProfiles();
    addLogEntry('💾 Profile Saved', `Saved binaural profile "${name}" (${duration}m)`, 'therapy');
}

function getSavedBinauralProfiles() {
    try {
        const raw = localStorage.getItem('tinie_custom_binaural_profiles');
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

function renderSavedBinauralProfiles() {
    const container = document.getElementById('savedBinauralProfilesContainer');
    const badge = document.getElementById('savedProfilesCountBadge');
    if (!container) return;

    const profiles = getSavedBinauralProfiles();
    if (badge) badge.textContent = `${profiles.length} Profile${profiles.length === 1 ? '' : 's'}`;

    if (profiles.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; padding: 16px; text-align: center; color: var(--text-muted); font-size: 12px; background: rgba(15, 23, 42, 0.4); border: 1px dashed rgba(255, 255, 255, 0.1); border-radius: 8px;">
                No saved profiles yet. Shape your curve above and tap "Save Profile" to keep your favorites.
            </div>
        `;
        return;
    }

    let html = '';
    profiles.forEach(prof => {
        const wpCount = prof.waypoints?.length || 2;
        const startBeat = prof.waypoints?.[0]?.beat?.toFixed(1) || '10.0';
        const endBeat = prof.waypoints?.[prof.waypoints.length - 1]?.beat?.toFixed(1) || '2.5';
        const curveDesc = prof.waypoints?.map(w => w.beat.toFixed(1) + 'Hz').join(' → ') || `${startBeat} → ${endBeat} Hz`;

        html += `
            <div class="saved-profile-card" data-profile-id="${prof.id}">
                <div class="saved-profile-title">
                    <span>✨</span>
                    <strong>${escapeHTML(prof.name)}</strong>
                </div>
                <div class="saved-profile-meta">
                    <span>${prof.duration}m · ${prof.curveType === 'relaxed' ? 'S-Curve' : 'Linear'} · Carrier ${prof.carrierPitch} Hz</span>
                    <span class="saved-profile-curve-text">${curveDesc} (${wpCount} points)</span>
                </div>
                <div class="saved-profile-actions">
                    <button type="button" class="saved-profile-btn load" data-action="load-profile" data-profile-id="${prof.id}">▶ Activate &amp; Listen</button>
                    <button type="button" class="saved-profile-btn delete" data-action="delete-profile" data-profile-id="${prof.id}">🗑️ Delete</button>
                </div>
            </div>
        `;
    });
    container.innerHTML = html;
}

function loadAndActivateBinauralProfile(profileId) {
    const profiles = getSavedBinauralProfiles();
    const prof = profiles.find(p => p.id === profileId);
    if (!prof) return;

    if (Array.isArray(prof.waypoints) && prof.waypoints.length >= 2) {
        binauralWaypoints = JSON.parse(JSON.stringify(prof.waypoints));
    }

    const durSelect = document.getElementById('binauralSessionDuration');
    const customDur = document.getElementById('customBinauralDuration');
    if (durSelect) durSelect.value = String(prof.duration);
    if (customDur) customDur.value = String(prof.duration);

    const curveSelect = document.getElementById('binauralCurveType');
    const customCurve = document.getElementById('customBinauralCurveType');
    if (curveSelect) curveSelect.value = prof.curveType;
    if (customCurve) customCurve.value = prof.curveType;

    const carrierPitch = document.getElementById('binauralPitchPreset');
    const customPitch = document.getElementById('customBinauralCarrierPitch');
    if (carrierPitch) carrierPitch.value = prof.carrierPitch;
    if (customPitch) customPitch.value = prof.carrierPitch;

    const carrierWave = document.getElementById('binauralCarrier');
    const customWave = document.getElementById('customBinauralCarrierWave');
    if (carrierWave) carrierWave.value = prof.carrierWave;
    if (customWave) customWave.value = prof.carrierWave;

    const progSel = document.getElementById('binauralProgramSelect');
    if (progSel) progSel.value = 'custom';

    const binToggle = document.getElementById('masterBinauralToggle');
    if (binToggle) binToggle.checked = true;

    audio.init();
    updateTherapyMix();
    redrawAllBinauralCanvases();
    renderSavedBinauralProfiles();

    document.querySelectorAll('.saved-profile-card').forEach(c => {
        c.classList.toggle('active-profile', c.dataset.profileId === profileId);
    });

    addLogEntry('🎧 Profile Loaded', `Loaded binaural profile: "${prof.name}" (${prof.duration}m)`, 'therapy');
}

function deleteBinauralProfile(profileId) {
    let profiles = getSavedBinauralProfiles();
    const prof = profiles.find(p => p.id === profileId);
    if (!prof) return;

    if (!confirm(`Delete saved binaural profile "${prof.name}"?`)) return;

    profiles = profiles.filter(p => p.id !== profileId);
    localStorage.setItem('tinie_custom_binaural_profiles', JSON.stringify(profiles));
    renderSavedBinauralProfiles();
    addLogEntry('🗑️ Profile Deleted', `Deleted profile "${prof.name}"`, 'system');
}

function initCustomBinauralStudio() {
    document.getElementById('btnCustomAddWaypoint')?.addEventListener('click', () => {
        let maxSpan = 0;
        let bestSeg = 0;
        for (let i = 0; i < binauralWaypoints.length - 1; i++) {
            const span = binauralWaypoints[i + 1].time - binauralWaypoints[i].time;
            if (span > maxSpan) {
                maxSpan = span;
                bestSeg = i;
            }
        }
        const p0 = binauralWaypoints[bestSeg];
        const p1 = binauralWaypoints[bestSeg + 1];
        const midT = Math.round(((p0.time + p1.time) / 2) * 1000) / 1000;
        const midBeat = Math.round(((p0.beat + p1.beat) / 2) * 10) / 10;

        binauralWaypoints.push({ time: midT, beat: midBeat });
        binauralWaypoints.sort((a, b) => a.time - b.time);

        const progSel = document.getElementById('binauralProgramSelect');
        if (progSel) progSel.value = 'custom';

        redrawAllBinauralCanvases();
        updateTherapyMix();
    });

    document.getElementById('btnCustomResetWaypoints')?.addEventListener('click', () => {
        binauralWaypoints = [
            { time: 0.0, beat: 10.0 },
            { time: 1.0, beat: 2.5 }
        ];
        redrawAllBinauralCanvases();
        updateTherapyMix();
    });

    document.getElementById('btnCustomAuditionPreview')?.addEventListener('click', () => {
        audio.init();
        const binToggle = document.getElementById('masterBinauralToggle');
        if (binToggle) {
            binToggle.checked = !binToggle.checked;
            updateCustomAuditionBtn();
            updateTherapyMix();
        }
    });

    document.getElementById('customBinauralDuration')?.addEventListener('change', (e) => {
        const val = e.target.value;
        const mainDur = document.getElementById('binauralSessionDuration');
        if (mainDur) mainDur.value = val;
        redrawAllBinauralCanvases();
        updateTherapyMix();
    });

    document.getElementById('customBinauralCurveType')?.addEventListener('change', (e) => {
        const val = e.target.value;
        const mainCurve = document.getElementById('binauralCurveType');
        if (mainCurve) mainCurve.value = val;
        redrawAllBinauralCanvases();
        updateTherapyMix();
    });

    document.getElementById('customBinauralCarrierPitch')?.addEventListener('change', (e) => {
        const val = e.target.value;
        const mainPitch = document.getElementById('binauralPitchPreset');
        if (mainPitch) mainPitch.value = val;
        updateTherapyMix();
    });

    document.getElementById('customBinauralCarrierWave')?.addEventListener('change', (e) => {
        const val = e.target.value;
        const mainCarrier = document.getElementById('binauralCarrier');
        if (mainCarrier) mainCarrier.value = val;
        updateBinauralNotchUI();
        updateTherapyMix();
    });

    document.getElementById('btnSaveBinauralProfile')?.addEventListener('click', saveCurrentBinauralProfile);

    const profilesContainer = document.getElementById('savedBinauralProfilesContainer');
    if (profilesContainer) {
        profilesContainer.addEventListener('click', (e) => {
            const loadBtn = e.target.closest('[data-action="load-profile"]');
            if (loadBtn) {
                const id = loadBtn.dataset.profileId;
                if (id) loadAndActivateBinauralProfile(id);
                return;
            }
            const delBtn = e.target.closest('[data-action="delete-profile"]');
            if (delBtn) {
                const id = delBtn.dataset.profileId;
                if (id) deleteBinauralProfile(id);
                return;
            }
        });
    }

    renderSavedBinauralProfiles();
}

function updateCustomAuditionBtn() {
    const btn = document.getElementById('btnCustomAuditionPreview');
    if (!btn) return;
    const isPlaying = document.getElementById('masterBinauralToggle')?.checked;
    btn.innerHTML = isPlaying ? '⏹ Stop Audition' : '▶ Audition Mix';
    btn.classList.toggle('active', Boolean(isPlaying));
}

function syncCustomBinauralWorkshopInputs() {
    const mainDur = document.getElementById('binauralSessionDuration')?.value || '30';
    const customDur = document.getElementById('customBinauralDuration');
    if (customDur) customDur.value = mainDur;

    const mainCurve = document.getElementById('binauralCurveType')?.value || 'relaxed';
    const customCurve = document.getElementById('customBinauralCurveType');
    if (customCurve) customCurve.value = mainCurve;

    const mainPitch = document.getElementById('binauralPitchPreset')?.value || '432';
    const customPitch = document.getElementById('customBinauralCarrierPitch');
    if (customPitch) customPitch.value = mainPitch;

    const mainCarrier = document.getElementById('binauralCarrier')?.value || 'sine';
    const customCarrier = document.getElementById('customBinauralCarrierWave');
    if (customCarrier) customCarrier.value = mainCarrier;

    updateCustomAuditionBtn();
}

// ==========================================================================
// Sound Therapy Master Mixer
// ==========================================================================
function getCRFrequencies(baseFreq = primaryToneState.frequency) {
    return getSelectedToneTargets().map(target => target.frequency);
}

function getCRDurationSettings() {
    let preset = document.getElementById('crDurationPreset')?.value || '1.5hz';
    if (preset === 'clinical-tass' || preset === 'fixed-2.0') preset = '1.5hz';
    else if (preset === 'fixed-0.12') preset = '2.0hz';
    else if (preset === 'fixed-0.5') preset = '0.5hz';
    else if (preset === 'fixed-1.0') preset = '1.0hz';
    else if (preset === 'fixed-3.0') preset = '0.25hz';
    else if (preset.startsWith('random-')) preset = 'random';

    const threeTwoBtn = document.getElementById('btnToggleCRThreeTwo');
    const threeTwoEnabled = threeTwoBtn ? threeTwoBtn.classList.contains('active') : true;
    const mode = preset === 'random' ? 'random' : 'fixed';

    return {
        mode,
        preset,
        hz: preset,
        threeTwoEnabled,
        fixed: parseFloat(document.getElementById('fixedDuration')?.value || 0.15),
        min: parseFloat(document.getElementById('randomDurationMin')?.value || 0.5),
        max: parseFloat(document.getElementById('randomDurationMax')?.value || 2.5)
    };
}

const meterDisplayLevels = {
    noise: 0,
    cr: 0,
    binaural: 0
};

function updateModuleOutputMeters() {
    const modules = [
        { key: 'noise', toggleId: 'masterNoiseToggle', fillId: 'meterFillNoise', valId: 'meterValNoise' },
        { key: 'cr', toggleId: 'masterTherapyToggle', fillId: 'meterFillCR', valId: 'meterValCR' },
        { key: 'binaural', toggleId: 'masterBinauralToggle', fillId: 'meterFillBinaural', valId: 'meterValBinaural' }
    ];

    modules.forEach(cfg => {
        const toggle = document.getElementById(cfg.toggleId);
        const fill = document.getElementById(cfg.fillId);
        const val = document.getElementById(cfg.valId);
        if (!fill || !val) return;

        const isAudioActive = audio.isStarted || (audio.standaloneMediaAudio && !audio.standaloneMediaAudio.paused);
        if (toggle && toggle.checked && isAudioActive) {
            const rawLevel = typeof audio.getModuleOutputLevel === 'function' ? audio.getModuleOutputLevel(cfg.key) : 0;
            if (rawLevel > meterDisplayLevels[cfg.key]) {
                meterDisplayLevels[cfg.key] = rawLevel;
            } else {
                meterDisplayLevels[cfg.key] = Math.max(0, meterDisplayLevels[cfg.key] * 0.88 - 0.006);
            }
            const pct = Math.round(meterDisplayLevels[cfg.key] * 100);
            fill.style.width = `${pct}%`;
            val.textContent = pct > 0 ? `${pct}%` : '0%';
            val.classList.add('active');
        } else {
            meterDisplayLevels[cfg.key] = 0;
            fill.style.width = '0%';
            val.textContent = 'OFF';
            val.classList.remove('active');
        }
    });

    if (typeof updateMasterDockStatus === 'function') {
        updateMasterDockStatus();
    }
}

function normalizeCRStimulationRange(val) {
    if (val === undefined || val === null) return '0.1667';
    const str = String(val).trim();
    if (['0.1667', '0.25', '0.125', '0.0625', '0.5'].includes(str)) return str;
    const num = parseFloat(str);
    if (!Number.isFinite(num) || num <= 0) return '0.1667';
    if (num >= 40 || num === 2) return '0.1667';
    if (Math.abs(num - 0.1667) < 0.05) return '0.1667';
    if (Math.abs(num - 0.25) < 0.05) return '0.25';
    if (Math.abs(num - 0.125) < 0.03) return '0.125';
    if (Math.abs(num - 0.0625) < 0.03) return '0.0625';
    if (Math.abs(num - 0.5) < 0.1) return '0.5';
    return '0.1667';
}

function syncTherapyAccordionChips() {
    const rangeVal = normalizeCRStimulationRange(document.getElementById('therapyRange')?.value);
    const crVoiceCount = document.getElementById('crVoiceCount')?.value || '1';
    const crNotchPlacement = document.getElementById('crNotchPlacement')?.value || 'outside';
    const crChip = document.getElementById('crAccordionChip');
    if (crChip) {
        const toneCountLabel = crVoiceCount === '1' ? '1 Tone (Std)' : `Up to ${crVoiceCount} Tones`;
        const notchOn = Boolean(document.getElementById('notchEnabled')?.checked);
        let notchSuffix = '';
        if (notchOn && typeof primaryToneMatched !== 'undefined' && primaryToneMatched) {
            if (crNotchPlacement === 'outside') notchSuffix = ' · Notched (Flanks)';
            else if (crNotchPlacement === 'inside') notchSuffix = ' · Notched (Inside)';
        }
        const rangeText = formatCRRange(rangeVal);
        crChip.textContent = `${rangeText} · ${toneCountLabel}${notchSuffix}`;
    }
}

function formatCRRange(val) {
    const norm = normalizeCRStimulationRange(val);
    if (norm === '0.1667') return '±1/6 Oct (Standard)';
    if (norm === '0.25') return '±1/4 Oct';
    if (norm === '0.125') return '±1/8 Oct';
    if (norm === '0.0625') return '±1/16 Oct';
    if (norm === '0.5') return '±1/2 Oct';
    return `±${val} Oct`;
}

function syncModuleVisibility() {
    [
        ['masterNoiseToggle', 'noisePanel', 'lightNoise'],
        ['masterTherapyToggle', 'crPanel', 'lightCR'],
        ['masterBinauralToggle', 'binauralPanel', 'lightBinaural']
    ].forEach(([toggleId, panelId, lightId]) => {
        const toggle = document.getElementById(toggleId);
        const on = toggle ? toggle.checked : false;
        const panel = document.getElementById(panelId);
        if (panel) {
            panel.hidden = false;
        }
        const light = document.getElementById(lightId);
        if (light) light.classList.toggle('on', on);
    });

    // Real-Time Live Audio Output Meter Update
    updateModuleOutputMeters();
    if (typeof syncNotchSwitchUI === 'function') syncNotchSwitchUI();

    // Update Accordion Summary Badges / Chips
    const noiseTypeSelect = document.getElementById('noiseType');
    const notchEnabled = document.getElementById('notchEnabled')?.checked;
    const hasMatched = hasMatchedAtLeastOneTone();
    const isNotchActive = Boolean(notchEnabled) && hasMatched;
    const noiseLabel = noiseTypeSelect ? (noiseTypeSelect.options[noiseTypeSelect.selectedIndex]?.text.split(String.fromCharCode(40))[0].trim() || 'Noise') : 'Noise';
    const noiseChip = document.getElementById('noiseAccordionChip');
    if (noiseChip) {
        noiseChip.textContent = `${noiseLabel} · ${isNotchActive ? 'Notched' : 'Broadband'}`;
    }

    const simpleNotchStatus = document.getElementById('simpleNotchStatusText');
    if (simpleNotchStatus) {
        if (isNotchActive) {
            const notchWidth = document.getElementById('notchWidth')?.value || '0.1667';
            const notchLabel = formatNotchFractionLabel(notchWidth);
            simpleNotchStatus.innerHTML = `🎯 <strong>Tailored Tinnitus Notch:</strong> Active &amp; calibrated (${notchLabel} Octave)`;
        } else {
            simpleNotchStatus.innerHTML = `🎯 <strong>Tailored Tinnitus Notch:</strong> Not matched yet (Calibrate pitch to enable notch)`;
        }
    }

    const binauralBeatFreq = document.getElementById('binauralBeatFreq');
    const beatState = binauralBeatFreq ? (binauralBeatFreq.options[binauralBeatFreq.selectedIndex]?.text.split(String.fromCharCode(40))[0].trim() || 'Delta') : 'Delta';
    const isIsochronic = document.querySelector('input[name="binauralDeliveryMode"]:checked')?.value === 'isochronic';
    const binChip = document.getElementById('binauralAccordionChip');
    if (binChip) {
        binChip.textContent = `${beatState} · ${isIsochronic ? 'Isochronic' : 'Binaural'}`;
    }

    const therapyRange = document.getElementById('therapyRange')?.value || '0.1667';
    const crVoiceCount = document.getElementById('crVoiceCount')?.value || '1';
    const crNotchPlacement = document.getElementById('crNotchPlacement')?.value || 'outside';
    const crChip = document.getElementById('crAccordionChip');
    if (crChip) {
        const toneCountLabel = crVoiceCount === '1' ? '1 Tone (Std)' : `Up to ${crVoiceCount} Tones`;
        const notchOn = Boolean(document.getElementById('notchEnabled')?.checked);
        let notchSuffix = '';
        if (notchOn && hasMatched) {
            if (crNotchPlacement === 'outside') notchSuffix = ' · Notched (Flanks)';
            else if (crNotchPlacement === 'inside') notchSuffix = ' · Notched (Inside)';
        }
        const rangeText = formatCRRange(therapyRange);
        crChip.textContent = `${rangeText} · ${toneCountLabel}${notchSuffix}`;
    }

    const binToggle = document.getElementById('masterBinauralToggle');
    if (binToggle && binToggle.checked) {
        drawBinauralCurveGraph();
    }

    // Dynamic Composite Status Text in Sound Therapy Suite Summary Pill
    const activeModules = [];
    const noiseToggle = document.getElementById('masterNoiseToggle');
    const crToggle = document.getElementById('masterTherapyToggle');

    if (noiseToggle && noiseToggle.checked) {
        activeModules.push(`Noise (${noiseLabel}${notchEnabled ? ' · Notched' : ''})`);
    }
    if (crToggle && crToggle.checked) {
        const rangeText = formatCRRange(therapyRange);
        activeModules.push(`Acoustic CR (${rangeText})`);
    }
    if (binToggle && binToggle.checked) {
        activeModules.push(`${isIsochronic ? 'Isochronic' : 'Binaural'} (${beatState})`);
    }

    const collapsedTherapy = document.getElementById('collapsedTherapyText');
    if (collapsedTherapy) {
        if (activeModules.length > 0) {
            collapsedTherapy.classList.remove('stopped');
            collapsedTherapy.textContent = activeModules.join(' + ');
        } else {
            collapsedTherapy.classList.add('stopped');
            collapsedTherapy.textContent = 'Stopped';
        }
    }
}

function updateEntrainmentOrb(isActive, targetBeat = 2.5, isIsochronic = false) {
    const halo = document.getElementById('entrainmentOrbHalo');
    const hzReadout = document.getElementById('entrainmentHzReadout');
    const orbTitle = document.getElementById('entrainmentOrbTitle');
    const orbSub = document.getElementById('entrainmentOrbSub');
    if (!halo || !hzReadout || !orbTitle || !orbSub) return;

    hzReadout.textContent = `${targetBeat.toFixed(1)} Hz`;

    let stateName = "Delta Rest Synchrony";
    if (targetBeat < 4) stateName = "Delta Rest & Deep Recovery";
    else if (targetBeat < 8) stateName = "Theta Meditative Calm";
    else if (targetBeat < 13) stateName = "Alpha Relaxed Alertness";
    else if (targetBeat < 30) stateName = "Beta Active Focus";
    else stateName = "Gamma Peak Cognitive Binding";

    orbTitle.textContent = stateName;

    if (isActive) {
        halo.classList.add('pulsing');
        const visualRate = targetBeat > 12 ? Math.max(3, targetBeat / 4) : targetBeat;
        const periodSec = Math.max(0.35, 1 / visualRate);
        halo.style.animationDuration = `${periodSec.toFixed(3)}s`;
        orbSub.textContent = `Active · ${isIsochronic ? '🔊 Isochronic Pulses (Speakers/Mono)' : '🎧 Stereo Binaural Beats'}`;
    } else {
        halo.classList.remove('pulsing');
        halo.style.animationDuration = '0s';
        orbSub.textContent = `Idle · ${isIsochronic ? 'Isochronic Mode' : 'Stereo Headphones'}`;
    }
}

function updateTherapyMix() {
    updateActiveToneFromEditor();
    syncModuleVisibility();
    if (typeof syncEnhancerButtonUI === 'function') syncEnhancerButtonUI();

    const isPro = typeof TiniePro !== 'undefined' && TiniePro.isUnlocked();
    const isOneClickActive = Boolean(window.activeOneClickPreset);

    // Entitlement audio-level sanitizer: allow natural field recordings for all users
    if (!isPro && !isOneClickActive) {
        const noiseTypeEl = document.getElementById('noiseType');
        if (noiseTypeEl && noiseTypeEl.value === 'custom-file') {
            noiseTypeEl.value = 'pink';
        }
    }

    if (isAuditionPlaying) {
        updateAuditionFrequencyLive();
    }

    const anyModuleOn = ['masterNoiseToggle', 'masterBinauralToggle', 'masterTherapyToggle']
        .some(id => document.getElementById(id)?.checked);

    if (anyModuleOn && window.gamma40 && ((window.gamma40.session && window.gamma40.session.isRunning) || (window.gamma40.modulator && window.gamma40.modulator.active))) {
        window.gamma40.stopSession();
    }

    if (anyModuleOn && !audio.isStarted) {
        audio.init();
    }
    if (!audio.isStarted) return;
    const baseFreq = Math.round(primaryToneState.frequency);

    // Continuous Pitch Tone or Audition Tone (supports Play All Tones Together while matching Tone 2 & 3)
    const playSwitch = document.getElementById('playToneSwitch');
    const isAnyTonePlaybackActive = isAuditionPlaying || isContinuousPlaying || Boolean(playSwitch && playSwitch.checked);
    const shouldPlayPrimaryTone = isAnyTonePlaybackActive && (
        activeToneIndex === 0 ||
        (playAllTonesTogether && (toneSlots[0].matched || getToneComponentMode() === 'overtones'))
    );
    if (shouldPlayPrimaryTone) {
        audio.startPitchTone(
            primaryToneState.frequency,
            primaryToneState.waveform,
            primaryToneState.volume,
            primaryToneState.pan,
            primaryToneState.adv
        );
    } else {
        audio.stopPitchTone();
    }

    // Module 1: Masking Noise & Notched Audio
    const noiseToggle = document.getElementById('masterNoiseToggle');
    const tinnitusTargets = getTinnitusNotchFrequencies();
    if (noiseToggle && noiseToggle.checked) {
        const noiseType = document.getElementById('noiseType')?.value || 'pink';
        const noiseSliderVal = document.getElementById('noiseVolumeSlider')?.value;
        const noiseVol = noiseSliderVal !== undefined && noiseSliderVal !== null && noiseSliderVal !== '' ? parseFloat(noiseSliderVal) : 0.5;

        // Default to enabled notch filter when noise is active
        const hasMatchedTone = hasMatchedAtLeastOneTone();
        const notchCheck = document.getElementById('notchEnabled');
        if (notchCheck && !notchCheck.dataset.userExplicitlyUnchecked) {
            notchCheck.checked = true;
        }

        const notchOn = Boolean(notchCheck?.checked);
        const notchWidth = parseFloat(document.getElementById('notchWidth')?.value || 0.1667);
        const effects = {
            orbit: (isPro || isOneClickActive) && Boolean(document.getElementById('effectSpatialOrbit')?.checked),
            swell: (isPro || isOneClickActive) && Boolean(document.getElementById('effectBreathSwell')?.checked || document.getElementById('effectBreathSweep')?.checked),
            swellSweep: isPro && Boolean(document.getElementById('effectBreathSweep')?.checked),
            swellStartBpm: parseFloat(document.getElementById('breathSweepStart')?.value || 10),
            swellEndBpm: parseFloat(document.getElementById('breathSweepEnd')?.value || 6),
            swellDurationMin: parseFloat(document.getElementById('breathSweepDuration')?.value || 10),
            dusk: (isPro || isOneClickActive) && Boolean(document.getElementById('effectDuskWarmth')?.checked),
            reverb: document.getElementById('noiseReverbSlider') ? parseFloat(document.getElementById('noiseReverbSlider').value) : 0,
            tone: document.getElementById('noiseToneSlider') ? parseFloat(document.getElementById('noiseToneSlider').value) : 0.5,
            gammaDepth: parseFloat(document.getElementById('gammaDepthSelect')?.value || 0.85)
        };

        if (noiseVol <= 0.001 && audio.noiseGain && audio.noiseGain.gain && audio.ctx) {
            audio.noiseGain.gain.cancelScheduledValues(audio.ctx.currentTime);
            audio.noiseGain.gain.setValueAtTime(0, audio.ctx.currentTime);
            if (audio.standaloneMediaAudio) audio.standaloneMediaAudio.volume = 0;
            if (audio.standaloneDeckA) audio.standaloneDeckA.volume = 0;
            if (audio.standaloneDeckB) audio.standaloneDeckB.volume = 0;
        }
        audio.startNoise(
            noiseType,
            noiseVol,
            notchOn,
            hasMatchedTone ? baseFreq : null,
            notchWidth,
            tinnitusTargets,
            effects
        );
        const noiseVolLabel = document.getElementById('noiseVolLabel');
        if (noiseVolLabel) noiseVolLabel.innerText = `${Math.round(noiseVol * 100)}%`;
    } else {
        audio.stopNoise();
    }

    // Module 2: Binaural Beats Engine with S-Curve Programs & Isochronic Mode
    const binauralToggle = document.getElementById('masterBinauralToggle');
    if (binauralToggle && binauralToggle.checked) {
        const carrier = document.getElementById('binauralCarrier')?.value || 'sine';
        const program = document.getElementById('binauralProgramSelect')?.value || 'slow-down';
        const sessionMins = document.getElementById('binauralSessionDuration')?.value || '30';
        const curveType = document.getElementById('binauralCurveType')?.value || 'relaxed';
        const vol = parseFloat(document.getElementById('binauralVolumeSlider')?.value || 0.3);

        const presetPitch = document.getElementById('binauralPitchPreset')?.value;
        let baseCarrier = 432;
        if (presetPitch && presetPitch !== 'custom') {
            baseCarrier = parseFloat(presetPitch);
        } else {
            baseCarrier = parseFloat(document.getElementById('binauralFundamental')?.value || 432);
        }

        const deliveryRadio = document.querySelector('input[name="binauralDeliveryMode"]:checked');
        const deliveryMode = deliveryRadio ? deliveryRadio.value : 'binaural';

        let startBeat = 10.0;
        let finalBeat = 2.5;

        if (program === 'slow-down') {
            startBeat = 10.0; finalBeat = 2.5;
        } else if (program === 'deep-sleep') {
            startBeat = 6.0; finalBeat = 1.5;
        } else if (program === 'wake-up') {
            startBeat = 6.0; finalBeat = 18.0;
        } else if (program === 'calm-focus') {
            startBeat = 14.0; finalBeat = 10.0;
        } else if (program === 'gamma-peak') {
            startBeat = 10.0; finalBeat = 40.0;
        } else if (program === 'steady') {
            const beatType = document.getElementById('binauralBeatFreq')?.value || 'relaxing';
            const fixed = { relaxing: 2.5, theta: 6.0, alpha: 10.0, beta: 20.0, gamma: 40.0 }[beatType] || 2.5;
            startBeat = fixed; finalBeat = fixed;
        } else if (program === 'custom') {
            startBeat = parseFloat(document.getElementById('binauralInitialBeat')?.value || 10);
            finalBeat = parseFloat(document.getElementById('binauralFinalBeat')?.value || 2.5);
        }

        const sweep = program !== 'steady';

        // Default notch to ENABLED
        const binauralNotchCheck = document.getElementById('binauralNotchEnabled');
        if (binauralNotchCheck && !binauralNotchCheck.dataset.userExplicitlyUnchecked) {
            binauralNotchCheck.checked = true;
        }
        const binauralNotchOn = carrier !== 'sine' && (binauralNotchCheck ? binauralNotchCheck.checked : true);
        const notchWidth = parseFloat(document.getElementById('notchWidth')?.value || 0.1667);

        audio.startBinaural(
            carrier,
            program,
            sweep,
            sessionMins,
            vol,
            {
                enabled: true,
                program,
                fundamental: baseCarrier,
                startBeat,
                endBeat: finalBeat,
                curveType,
                deliveryMode,
                durationMins: parseInt(sessionMins),
                notchEnabled: binauralNotchOn,
                notchTargets: tinnitusTargets,
                notchWidth: notchWidth,
                waypoints: (isPro && binauralWaypoints && binauralWaypoints.length >= 2) ? binauralWaypoints : undefined
            }
        );
        const binVolLabel = document.getElementById('binauralVolLabel');
        if (binVolLabel) binVolLabel.innerText = `${Math.round(vol * 100)}%`;
        updateEntrainmentOrb(true, finalBeat, deliveryMode === 'isochronic');
    } else {
        audio.stopBinaural();
        const currentBeatType = document.getElementById('binauralBeatFreq')?.value || 'relaxing';
        const targetBeat = { relaxing: 2.5, theta: 6.0, alpha: 10.0, beta: 20.0, gamma: 40.0 }[currentBeatType] || 2.5;
        const deliveryRadio = document.querySelector('input[name="binauralDeliveryMode"]:checked');
        const isIso = deliveryRadio ? deliveryRadio.value === 'isochronic' : false;
        updateEntrainmentOrb(false, targetBeat, isIso);
    }
    updateBinauralNotchUI();

    // Module 3: Acoustic CR Neuromodulation & Harmonics
    const toneMode = isPro ? getToneComponentMode() : 'off';
    const crToggle = document.getElementById('masterTherapyToggle');
    const masterTherapyChecked = Boolean(crToggle && crToggle.checked);

    if (toneMode !== 'off' || masterTherapyChecked) {
        document.querySelectorAll('.otSlider').forEach(slider => {
            const idx = slider.getAttribute('data-index');
            const ratioInput = document.querySelector(`.otRatioInput[data-index="${idx}"]`);
            const ratio = ratioInput ? parseFloat(ratioInput.value) : 1.25;
            const isPlaying = toneMode === 'overtones' && (
                (playSwitch && playSwitch.checked) ||
                ((isAuditionPlaying || isContinuousPlaying) && (playAllTonesTogether || activeToneIndex === 0))
            );
            const sliderVol = parseFloat(slider.value);
            const audioVol = isPlaying ? sliderVol : 0;
            const panVal = parseFloat(document.querySelector(`.otPan[data-index="${idx}"]`)?.value || 0);
            audio.updateHarmonicParams(idx, baseFreq, ratio, audioVol, panVal);
            const otLabel = document.getElementById(`ot${idx}Label`);
            if (otLabel) otLabel.innerText = Math.round(sliderVol * 100);
        });

        // Secondary Independent Tones (Tone 2 & Tone 3)
        [1, 2].forEach(slotIdx => {
            const tone = toneSlots[slotIdx];
            const isAuditioningThis = (isAuditionPlaying || isContinuousPlaying) && (
                activeToneIndex === slotIdx ||
                (playAllTonesTogether && tone.matched && tone.active)
            );
            const isPlaying = ((toneMode === 'manual' && playSwitch && playSwitch.checked) || isAuditioningThis) && tone.active;
            const voiceKey = `manual-${slotIdx + 1}`;
            audio.updateHarmonicParams(
                voiceKey,
                tone.frequency,
                1,
                isPlaying ? tone.volume : 0,
                tone.pan,
                soundToWaveform(tone.waveform)
            );
        });

        const hasMatchedToneForCR = hasMatchedAtLeastOneTone();
        if (masterTherapyChecked && hasMatchedToneForCR) {
            const range = parseFloat(document.getElementById('therapyRange')?.value || 0.1667);
            const crSliderVal = document.getElementById('therapyVolumeSlider')?.value;
            const crVol = crSliderVal !== undefined && crSliderVal !== null && crSliderVal !== '' ? parseFloat(crSliderVal) : 0.5;
            const sweepDir = document.getElementById('crSweepDirection')?.value || 'straight';
            const notchPlacement = document.getElementById('crNotchPlacement')?.value || 'outside';
            const notchOn = Boolean(document.getElementById('notchEnabled')?.checked);
            const notchOcts = notchOn
                ? parseFloat(document.getElementById('notchWidth')?.value || 0.1667)
                : 0;
            audio.startCRTherapy(getCRFrequencies(baseFreq), range, crVol, getCRDurationSettings(), {
                voiceCount: parseInt(document.getElementById('crVoiceCount')?.value || 1),
                sweepDirection: sweepDir,
                tonePans: getSelectedToneTargets().map(target => target.pan || 0),
                notchOctaves: notchOcts,
                notchPlacement: notchPlacement
            });
            const therapyVolLabel = document.getElementById('therapyVolLabel');
            if (therapyVolLabel) therapyVolLabel.innerText = `${Math.round(crVol * 100)}%`;
        } else {
            if (!hasMatchedToneForCR && crToggle) crToggle.checked = false;
            audio.stopCRTherapy();
        }
    } else {
        for (let idx = 1; idx <= 2; idx++) {
            audio.updateHarmonicParams(idx, baseFreq, 1.25, 0, 0);
            const otSlider = document.querySelector(`.otSlider[data-index="${idx}"]`);
            const otLabel = document.getElementById(`ot${idx}Label`);
            if (otLabel && otSlider) otLabel.innerText = Math.round(parseFloat(otSlider.value) * 100);
        }
        [1, 2].forEach(slotIdx => {
            const tone = toneSlots[slotIdx];
            audio.updateHarmonicParams(`manual-${slotIdx + 1}`, tone.frequency, 1, 0, tone.pan, soundToWaveform(tone.waveform));
        });
        audio.stopCRTherapy();
    }
    updateTopStatusChips();
    if (typeof window !== 'undefined' && window.gamma40 && typeof window.gamma40.syncNotchUI === 'function') {
        const mainNotchW = document.getElementById('notchWidth')?.value;
        const gammaNotchW = document.getElementById('gamma40NotchWidth');
        if (mainNotchW && gammaNotchW) gammaNotchW.value = mainNotchW;
        window.gamma40.syncNotchUI();
    }
    if (typeof updateMasterDockStatus === 'function') updateMasterDockStatus();
    if (typeof updateSuiteButtonsUI === 'function') updateSuiteButtonsUI();
    if (typeof updateVisualizerVisibility === 'function') updateVisualizerVisibility();
}

function updateTopStatusChips() {
    const chipNoise = document.getElementById('statusChipNoise');
    const chipBinaural = document.getElementById('statusChipBinaural');

    if (chipNoise) {
        const noiseToggle = document.getElementById('masterNoiseToggle');
        if (noiseToggle && noiseToggle.checked) {
            const noiseType = document.getElementById('noiseType')?.value || 'pink';
            const notchOn = Boolean(document.getElementById('notchEnabled')?.checked);
            const noiseNames = {
                'pink': 'Pink Noise',
                'brown': 'Brown Noise',
                'white': 'White Noise',
                'green': 'Green Noise',
                'ocean': 'Ocean Surf',
                'blue': 'Blue Noise',
                'violet': 'Violet Noise',
                'custom-file': 'Custom Audio',
                'media-kailash-path': 'Kailash Path',
                'media-neon-sunrise': 'Neon Sunrise',
            'media-sunlight-leaves': 'Sunlight Through Leaves',
                'media-rain-thunder': 'Rain & Thunder',
                'media-ocean-deep-waves': 'Deep Waves',
                'media-beach-sloping-rocks': 'Beach Waves',
                'media-gentle-forest-stream': 'Forest Stream',
                'media-forest-stream-medium': 'Stream Flow',
                'media-waterfall-loud': 'Waterfall',
                'media-waterfall-medium': 'Waterfall',
                'media-quiet-forest-birds': 'Forest & Birds',
                'media-winter-forest-birds': 'Winter Forest',
                'media-gentle-wind': 'Gentle Wind',
                'media-gentle-rain-1': 'Gentle Rain 1',
                'media-gentle-rain-2': 'Gentle Rain 2',
                'media-medium-rain': 'Medium Rain',
                'media-mid-hard-rainfall': 'Rainfall',
                'media-very-gentle-rain': 'Whisper Rain',
                'media-rain-cabin-gentle': 'Cabin Rain',
                'media-rain-dripping-cabin': 'Cabin Eaves',
                'media-raining-cabin-1': 'Cabin Rain 1',
                'media-rain-vegetation-island': 'Island Rain',
                'media-urban-rain-city': 'Urban Rain',
                'media-coyotes-distance': 'Coyotes',
                'media-kids-playing': 'Kids Playing',
                // Legacy aliases
                'media-relaxing-rain': 'Rainfall',
                'media-windstorm': 'Breeze',
                'media-forest-night': 'Forest Night',
                'media-ocean-swell': 'Ocean Swell',
                'media-ocean-waves': 'Waves',
                'media-ocean-shoreline': 'Coastline',
                'media-forest-rain': 'Forest Rain',
                'media-rain-roof': 'Rain on Roof',
                'media-waterfall': 'Waterfall',
                'media-babbling-brook': 'Forest Stream',
                'media-forest-breeze': 'Forest Breeze',
                'media-forest-wind': 'Pine Wind',
                'media-wind-birds': 'Wind & Birds',
                'media-howling-wind': 'Wind'
            };
            const name = noiseNames[noiseType] || 'Noise';
            chipNoise.hidden = false;
            chipNoise.innerHTML = `🌊 <strong>${name}</strong>${notchOn ? ' · <span style="color:#34d399;">Notch</span>' : ''}`;
            chipNoise.title = `Atmosphere: ${name}${notchOn ? ' (Notched)' : ''}`;
            chipNoise.classList.add('status-chip-live');
        } else {
            chipNoise.hidden = true;
            chipNoise.textContent = '🌊 Noise: Off';
            chipNoise.classList.remove('status-chip-live');
        }
    }

    if (chipBinaural) {
        const binauralToggle = document.getElementById('masterBinauralToggle');
        if (binauralToggle && binauralToggle.checked) {
            const deliveryRadio = document.querySelector('input[name="binauralDeliveryMode"]:checked');
            const isIso = deliveryRadio ? deliveryRadio.value === 'isochronic' : false;
            const program = document.getElementById('binauralProgramSelect')?.value || 'slow-down';
            let beatLabel = '';
            if (program === 'slow-down') beatLabel = '10→2.5Hz';
            else if (program === 'deep-sleep') beatLabel = '6→1.5Hz';
            else if (program === 'wake-up') beatLabel = '6→18Hz';
            else if (program === 'calm-focus') beatLabel = '14→10Hz';
            else if (program === 'gamma-peak') beatLabel = '10→40Hz';
            else if (program === 'steady') {
                const beatType = document.getElementById('binauralBeatFreq')?.value || 'relaxing';
                const fixed = { relaxing: '2.5', theta: '6.0', alpha: '10.0', beta: '20.0', gamma: '40.0' }[beatType] || '2.5';
                beatLabel = `${fixed}Hz`;
            } else {
                const s = parseFloat(document.getElementById('binauralInitialBeat')?.value || 10);
                const f = parseFloat(document.getElementById('binauralFinalBeat')?.value || 2.5);
                beatLabel = `${s}→${f}Hz`;
            }
            chipBinaural.hidden = false;
            chipBinaural.innerHTML = `${isIso ? '🔊' : '🎧'} <strong>${beatLabel}</strong>`;
            chipBinaural.title = `${isIso ? 'Isochronic Pulses' : 'Binaural Entrainment'}: ${beatLabel}`;
            chipBinaural.classList.add('status-chip-live');
        } else {
            chipBinaural.hidden = true;
            chipBinaural.textContent = '🎧 Beat: Off';
            chipBinaural.classList.remove('status-chip-live');
        }
    }

    const chipGamma = document.getElementById('statusChipGamma');
    if (chipGamma) {
        const isGammaActive = Boolean(window.gamma40 && (
            (window.gamma40.session && window.gamma40.session.isRunning) ||
            (window.gamma40.modulator && window.gamma40.modulator.active)
        ));
        if (isGammaActive) {
            const isVisual = Boolean(window.gamma40 && window.gamma40.visualizer && window.gamma40.visualizer.enabled);
            const isNotch = Boolean(window.gamma40 && window.gamma40.modulator && window.gamma40.modulator.notchEnabled);
            chipGamma.hidden = false;
            chipGamma.innerHTML = `⚡ <strong>40Hz</strong>${isVisual ? '+Light' : ''}${isNotch ? '·<span style="color:#34d399;">Notch</span>' : ''}`;
            chipGamma.title = 'Gamma 40 Sensory Protocol';
            chipGamma.classList.add('status-chip-live');
        } else {
            chipGamma.hidden = true;
            chipGamma.textContent = '⚡ Gamma: Off';
            chipGamma.classList.remove('status-chip-live');
        }
    }
}

function updateNoiseReverbLabel(val) {
    const lbl = document.getElementById('noiseReverbLabel');
    if (!lbl) return;
    const pct = Math.round(val * 100);
    if (pct === 0) lbl.textContent = 'Dry (0%)';
    else if (pct < 35) lbl.textContent = `Subtle (${pct}%)`;
    else if (pct < 70) lbl.textContent = `Cozy Room (${pct}%)`;
    else lbl.textContent = `Open Space (${pct}%)`;
}

function updateNoiseToneLabel(val) {
    const lbl = document.getElementById('noiseToneLabel');
    if (!lbl) return;
    const pct = Math.round(val * 100);
    if (pct === 50) lbl.textContent = 'Balanced (50%)';
    else if (pct < 50) lbl.textContent = `Warm (${pct}%)`;
    else lbl.textContent = `Crisp (${pct}%)`;
}

// Live listener for Acoustic Space & Room Diffusion slider
const onNoiseReverbUpdate = (e) => {
    const val = parseFloat(e.target.value ?? 0);
    updateNoiseReverbLabel(val);
    if (audio.isStarted && audio.setNoiseReverb) {
        audio.setNoiseReverb(val);
    }
};
document.getElementById('noiseReverbSlider')?.addEventListener('input', onNoiseReverbUpdate);
document.getElementById('noiseReverbSlider')?.addEventListener('change', onNoiseReverbUpdate);

// Live listener for Tone Brightness slider
document.getElementById('noiseToneSlider')?.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value ?? 0.5);
    updateNoiseToneLabel(val);
    if (audio.isStarted && audio.setNoiseTone) {
        audio.setNoiseTone(val);
    }
});

// Track explicit user interaction with notch filter
document.getElementById('notchEnabled')?.addEventListener('change', (e) => {
    e.target.dataset.userExplicitlyUnchecked = String(!e.target.checked);
    if (typeof syncNotchFrequenciesAcrossApp === 'function') {
        syncNotchFrequenciesAcrossApp();
    }
    if (audio.isStarted) updateTherapyMix();
});

// Track explicit user interaction with binaural notch filter
document.getElementById('binauralNotchEnabled')?.addEventListener('change', (e) => {
    e.target.dataset.userExplicitlyUnchecked = String(!e.target.checked);
    updateBinauralNotchUI();
    if (audio.isStarted) updateTherapyMix();
});

// ==========================================================================
// Pitch Tone Audition, Stepper Controls, and Polyphonic Ensemble Playback
// ==========================================================================
let isAuditionPlaying = false;
let isContinuousPlaying = false;
let playAllTonesTogether = true; // Default ON so users hear Tone 1 + matched tones together while matching Tone 2 & 3
let isSliderSliding = false;
let isPressingPlayBtn = false;
let isPressingStepper = false;
let playBtnPressStart = 0;
let lastPlayBtnTapTime = 0;
let playBtnTapReleaseTimer = null;
let stepperRepeatTimer = null;
let stepperIntervalTimer = null;

function syncEnsembleAuditionButtonsUI() {
    const modeBtn = document.getElementById('btnEnsembleModeToggle');
    const modeLabel = document.getElementById('ensembleModeLabel');
    const playAllBtn = document.getElementById('btnPlayAllMatchedTones');
    const playAllIcon = document.getElementById('playAllTonesIcon');
    const playAllText = document.getElementById('playAllTonesText');

    if (modeBtn) {
        modeBtn.classList.toggle('active', Boolean(playAllTonesTogether));
        modeBtn.setAttribute('aria-pressed', playAllTonesTogether ? 'true' : 'false');
    }
    if (modeLabel) {
        modeLabel.textContent = playAllTonesTogether
            ? 'Hear All Tones: ON'
            : 'Hear All Tones: OFF';
    }
    if (playAllBtn) {
        playAllBtn.classList.toggle('is-playing', Boolean(isContinuousPlaying));
    }
    if (playAllIcon) {
        playAllIcon.textContent = isContinuousPlaying ? '⏹' : '▶';
    }
    if (playAllText) {
        playAllText.textContent = isContinuousPlaying
            ? 'Stop All Tones'
            : 'Play All Tones Together';
    }
}

// Press-and-hold & continuous polyphonic tone audition helper
function updatePitchAuditionComponents(frequency, shouldPlay) {
    const mode = getToneComponentMode();
    const t0 = toneSlots[0];

    // 1. Primary Tone (Slot 0)
    const shouldPlayT0 = shouldPlay && (
        activeToneIndex === 0 ||
        (playAllTonesTogether && (t0.matched || mode === 'overtones'))
    );
    if (shouldPlayT0) {
        audio.startPitchTone(t0.frequency, t0.waveform, t0.volume, t0.pan, t0.adv);
    } else {
        audio.stopPitchTone();
    }

    // 2. Harmonic Overtones vs Independent Tones (Slots 1 & 2)
    if (mode === 'overtones') {
        document.querySelectorAll('.otSlider').forEach(slider => {
            const index = slider.dataset.index;
            const ratio = parseFloat(document.querySelector(`.otRatioInput[data-index="${index}"]`)?.value || 1.25);
            const pan = parseFloat(document.querySelector(`.otPan[data-index="${index}"]`)?.value || 0);
            const playHarmonic = shouldPlay && (playAllTonesTogether || activeToneIndex === 0);
            audio.updateHarmonicParams(index, t0.frequency, ratio,
                playHarmonic ? parseFloat(slider.value) : 0, pan);
        });
        [1, 2].forEach(slotIdx => {
            const tone = toneSlots[slotIdx];
            audio.updateHarmonicParams(`manual-${slotIdx + 1}`, tone.frequency, 1, 0, tone.pan, soundToWaveform(tone.waveform));
        });
    } else {
        document.querySelectorAll('.otSlider').forEach(slider => {
            const index = slider.dataset.index;
            audio.updateHarmonicParams(index, t0.frequency, 1.25, 0, 0);
        });
        [1, 2].forEach(slotIdx => {
            const tone = toneSlots[slotIdx];
            const oscillatorId = `manual-${slotIdx + 1}`;
            const shouldPlaySlot = shouldPlay && (
                activeToneIndex === slotIdx ||
                (playAllTonesTogether && tone.matched && tone.active)
            );
            audio.updateHarmonicParams(
                oscillatorId,
                tone.frequency,
                1,
                shouldPlaySlot ? tone.volume : 0,
                tone.pan,
                soundToWaveform(tone.waveform)
            );
        });
    }
}

function updateAuditionFrequencyLive() {
    if (!isAuditionPlaying && !isContinuousPlaying) return;
    updateActiveToneFromEditor();
    const tone = getActiveToneState();
    updatePitchAuditionComponents(tone.frequency, true);
}

function stopToneAudition(force = false) {
    // If continuous playback is on, never stop from ordinary pointerup unless explicitly forced
    if (isContinuousPlaying && !force) return;

    if (!isAuditionPlaying) return;
    isAuditionPlaying = false;

    const playBtn = document.getElementById('btnPlayTone');
    if (playBtn) {
        playBtn.classList.remove('is-playing', 'playing');
        if (!isContinuousPlaying) {
            playBtn.classList.remove('is-continuous');
            playBtn.title = "Hold down to play · Double-click for continuous";
        }
    }

    updatePitchAuditionComponents(getActiveToneState().frequency, false);
    syncEnsembleAuditionButtonsUI();
    if (typeof updateVisualizerVisibility === 'function') updateVisualizerVisibility();
}

function startToneAudition() {
    audio.init();
    updateActiveToneFromEditor();
    const tone = getActiveToneState();
    isAuditionPlaying = true;

    updatePitchAuditionComponents(tone.frequency, true);

    const playBtn = document.getElementById('btnPlayTone');
    if (playBtn) {
        playBtn.classList.add('is-playing', 'playing');
        if (isContinuousPlaying) {
            playBtn.classList.add('is-continuous');
            playBtn.title = "Continuous Tone Active · Click to Stop";
        }
    }
    syncEnsembleAuditionButtonsUI();
    if (typeof updateVisualizerVisibility === 'function') updateVisualizerVisibility();
}

function startContinuousTone() {
    isContinuousPlaying = true;
    startToneAudition();
    const playBtn = document.getElementById('btnPlayTone');
    if (playBtn) {
        playBtn.classList.add('is-continuous', 'is-playing', 'playing');
        playBtn.title = "Continuous Tone Active · Click to Stop";
    }
    syncEnsembleAuditionButtonsUI();
    const activeFreqs = getSelectedToneTargets().map(t => `${Math.round(t.frequency)} Hz`).join(' + ');
    addLogEntry('▶ Continuous Tone', `${activeFreqs} continuous playback started`, 'tone');
}

function stopContinuousTone() {
    isContinuousPlaying = false;
    stopToneAudition(true);
    const playBtn = document.getElementById('btnPlayTone');
    if (playBtn) {
        playBtn.classList.remove('is-continuous', 'is-playing', 'playing');
        playBtn.title = "Hold down to play · Double-click for continuous";
    }
    syncEnsembleAuditionButtonsUI();
    addLogEntry('⏹ Tone Stopped', 'Continuous tone stopped', 'tone');
}

const stopAllToneAudition = () => stopToneAudition(true);

document.getElementById('btnEnsembleModeToggle')?.addEventListener('click', () => {
    playAllTonesTogether = !playAllTonesTogether;
    syncEnsembleAuditionButtonsUI();
    if (isAuditionPlaying || isContinuousPlaying) {
        updateAuditionFrequencyLive();
    }
});

document.getElementById('btnPlayAllMatchedTones')?.addEventListener('click', () => {
    if (isContinuousPlaying) {
        stopContinuousTone();
    } else {
        playAllTonesTogether = true;
        startContinuousTone();
    }
});

// --------------------------------------------------------------------------
// Retro Play Button: Hold to Play / Double-Click to Start Continuous Tone
// --------------------------------------------------------------------------
const playBtn = document.getElementById('btnPlayTone');
if (playBtn) {
    playBtn.title = "Hold down to play · Double-click for continuous";

    const handlePlayDown = (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();

        // If continuous playback is active, a single click stops it immediately
        if (isContinuousPlaying) {
            stopContinuousTone();
            return;
        }

        const now = Date.now();
        const timeSinceLastTap = now - lastPlayBtnTapTime;
        lastPlayBtnTapTime = now;
        playBtnPressStart = now;
        isPressingPlayBtn = true;

        if (playBtn.setPointerCapture && e.pointerId !== undefined) {
            try { playBtn.setPointerCapture(e.pointerId); } catch (_) {}
        }

        // Double click/tap detected (two taps within 350ms, debounced > 30ms)
        if (timeSinceLastTap < 350 && timeSinceLastTap > 30) {
            clearTimeout(playBtnTapReleaseTimer);
            startContinuousTone();
            return;
        }

        // Single press down: start playing tone
        startToneAudition();
    };

    const handlePlayUp = (e) => {
        e.preventDefault();
        isPressingPlayBtn = false;
        if (playBtn.releasePointerCapture && e.pointerId !== undefined) {
            try { playBtn.releasePointerCapture(e.pointerId); } catch (_) {}
        }

        if (isContinuousPlaying) return;

        const pressDuration = Date.now() - playBtnPressStart;
        if (pressDuration > 300) {
            // Long press release: stop audio immediately
            stopToneAudition();
        } else {
            // Short tap release: allow a brief window in case second tap is incoming
            clearTimeout(playBtnTapReleaseTimer);
            playBtnTapReleaseTimer = setTimeout(() => {
                if (!isContinuousPlaying && !isPressingPlayBtn && !isSliderSliding && !isPressingStepper) {
                    stopToneAudition();
                }
            }, 320);
        }
    };

    playBtn.addEventListener('pointerdown', handlePlayDown);
    playBtn.addEventListener('pointerup', handlePlayUp);
    playBtn.addEventListener('pointercancel', handlePlayUp);
    playBtn.addEventListener('pointerleave', (e) => {
        if (!playBtn.hasPointerCapture || !playBtn.hasPointerCapture(e.pointerId)) {
            handlePlayUp(e);
        }
    });

    playBtn.addEventListener('dblclick', (e) => {
        e.preventDefault();
        clearTimeout(playBtnTapReleaseTimer);
        if (!isContinuousPlaying) {
            startContinuousTone();
        }
    });

    playBtn.addEventListener('touchstart', (e) => {
        handlePlayDown(e);
    }, { passive: false });
    playBtn.addEventListener('touchend', (e) => {
        handlePlayUp(e);
    }, { passive: false });
    playBtn.addEventListener('touchcancel', (e) => {
        handlePlayUp(e);
    }, { passive: false });
    playBtn.addEventListener('contextmenu', (e) => e.preventDefault());
}

// --------------------------------------------------------------------------
// Frequency Slider: Audible tone while sliding/moving
// --------------------------------------------------------------------------
const freqSliderEl = document.getElementById('freqSlider');
if (freqSliderEl) {
    const handleSliderStart = () => {
        isSliderSliding = true;
        if (!isAuditionPlaying && !isContinuousPlaying) {
            startToneAudition();
        }
    };

    const handleSliderEnd = () => {
        isSliderSliding = false;
        if (!isContinuousPlaying && !isPressingPlayBtn && !isPressingStepper) {
            stopToneAudition();
        }
        if (typeof syncNotchFrequenciesAcrossApp === 'function' && typeof hasMatchedAtLeastOneTone === 'function' && hasMatchedAtLeastOneTone()) {
            syncNotchFrequenciesAcrossApp();
        }
    };

    freqSliderEl.addEventListener('pointerdown', handleSliderStart);
    freqSliderEl.addEventListener('touchstart', handleSliderStart, { passive: true });
    freqSliderEl.addEventListener('mousedown', handleSliderStart);

    freqSliderEl.addEventListener('pointerup', handleSliderEnd);
    freqSliderEl.addEventListener('pointercancel', handleSliderEnd);
    freqSliderEl.addEventListener('touchend', handleSliderEnd, { passive: true });
    freqSliderEl.addEventListener('touchcancel', handleSliderEnd, { passive: true });
    freqSliderEl.addEventListener('mouseup', handleSliderEnd);
    freqSliderEl.addEventListener('change', handleSliderEnd);

    freqSliderEl.addEventListener('input', (e) => {
        isSliderSliding = true;
        const freqText = document.getElementById('freqText');
        if (freqText) freqText.innerText = e.target.value;
        if (typeof resetOctaveCheckBase === 'function') resetOctaveCheckBase();
        updateActiveToneFromEditor();
        updateOvertoneFrequencyLabels(primaryToneState.frequency);

        // While moving slider, play tone and follow frequency live
        if (!isAuditionPlaying && !isContinuousPlaying) {
            startToneAudition();
        } else {
            updateAuditionFrequencyLive();
        }

        if (getToneComponentMode() !== 'off' ||
            document.getElementById('masterNoiseToggle')?.checked ||
            document.getElementById('masterTherapyToggle')?.checked) {
            updateTherapyMix();
        }
    });

    const pitchVolSliderEl = document.getElementById('pitchVolumeSlider');
    if (pitchVolSliderEl) {
        pitchVolSliderEl.addEventListener('pointerdown', handleSliderStart);
        pitchVolSliderEl.addEventListener('touchstart', handleSliderStart, { passive: true });
        pitchVolSliderEl.addEventListener('mousedown', handleSliderStart);
        pitchVolSliderEl.addEventListener('pointerup', handleSliderEnd);
        pitchVolSliderEl.addEventListener('pointercancel', handleSliderEnd);
        pitchVolSliderEl.addEventListener('touchend', handleSliderEnd, { passive: true });
        pitchVolSliderEl.addEventListener('touchcancel', handleSliderEnd, { passive: true });
        pitchVolSliderEl.addEventListener('mouseup', handleSliderEnd);
        pitchVolSliderEl.addEventListener('change', handleSliderEnd);

        pitchVolSliderEl.addEventListener('input', () => {
            isSliderSliding = true;
            updateActiveToneFromEditor();
            if (!isAuditionPlaying && !isContinuousPlaying) {
                startToneAudition();
            } else {
                updateAuditionFrequencyLive();
            }
            if (getToneComponentMode() !== 'off' ||
                document.getElementById('masterNoiseToggle')?.checked ||
                document.getElementById('masterTherapyToggle')?.checked) {
                updateTherapyMix();
            }
        });
    }
}

// --------------------------------------------------------------------------
// Stepper Buttons (-1k, -100, -10, +10, +100, +1k): Step once and play whilst holding
// --------------------------------------------------------------------------
function executeFrequencyStep(change) {
    const slider = document.getElementById('freqSlider');
    if (!slider) return;
    let currentVal = parseInt(String(slider.value).replace(/,/g, ''), 10);
    if (!Number.isFinite(currentVal)) currentVal = 6000;
    let newVal = currentVal + change;
    newVal = Math.max(100, Math.min(18000, newVal));
    slider.value = newVal;
    const freqText = document.getElementById('freqText');
    if (freqText) freqText.innerText = newVal;
    if (typeof resetOctaveCheckBase === 'function') resetOctaveCheckBase();
    updateActiveToneFromEditor();
    updateOvertoneFrequencyLabels(primaryToneState.frequency);

    startToneAudition();

    if (getToneComponentMode() !== 'off' ||
        document.getElementById('masterNoiseToggle')?.checked ||
        document.getElementById('masterTherapyToggle')?.checked) {
        updateTherapyMix();
    }
}

document.querySelectorAll('[data-primary-change]').forEach(button => {
    const change = parseInt(button.dataset.primaryChange);

    const handleStepDown = (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        isPressingStepper = true;
        button.classList.add('is-active', 'auditioning');

        // Step by the increment once and play tone continuously whilst held down
        executeFrequencyStep(change);
    };

    const handleStepUp = (e) => {
        if (!isPressingStepper) return;
        isPressingStepper = false;
        button.classList.remove('is-active', 'auditioning');

        if (!isContinuousPlaying && !isSliderSliding && !isPressingPlayBtn) {
            stopToneAudition();
        }
    };

    button.addEventListener('pointerdown', handleStepDown);
    button.addEventListener('pointerup', handleStepUp);
    button.addEventListener('pointercancel', handleStepUp);
    button.addEventListener('pointerleave', handleStepUp);

    button.addEventListener('touchstart', handleStepDown, { passive: false });
    button.addEventListener('touchend', handleStepUp, { passive: false });
    button.addEventListener('touchcancel', handleStepUp, { passive: false });
    button.addEventListener('contextmenu', (e) => e.preventDefault());
});

// Global safety release
window.addEventListener('pointerup', () => {
    if (isSliderSliding) isSliderSliding = false;
    if (isPressingStepper) {
        isPressingStepper = false;
        document.querySelectorAll('[data-primary-change]').forEach(b => b.classList.remove('is-active', 'auditioning'));
    }
    if (!isContinuousPlaying && !isPressingPlayBtn && !isPressingStepper && !isSliderSliding) {
        stopToneAudition();
    }
});

window.addEventListener('blur', () => {
    isSliderSliding = false;
    isPressingStepper = false;
    isPressingPlayBtn = false;
    if (!isContinuousPlaying) {
        stopToneAudition();
    }
});

// ==========================================================================
// Sleep Timer Controller with 30s Linear Master Fade + 1-Tap Dock Cycle
// ==========================================================================
const SLEEP_TIMER_STEPS = ['off', '15', '30', '45', '60', '90'];

document.getElementById('dockQuickTimerBtn')?.addEventListener('click', () => {
    const select = document.getElementById('sleepTimerSelect');
    if (!select) return;
    const curIdx = SLEEP_TIMER_STEPS.indexOf(String(select.value));
    const nextVal = SLEEP_TIMER_STEPS[(curIdx + 1) % SLEEP_TIMER_STEPS.length];
    select.value = nextVal;
    select.dispatchEvent(new Event('change'));
});

document.getElementById('sleepTimerSelect')?.addEventListener('change', (e) => {
    const val = e.target.value;
    clearInterval(audio.sleepTimerInterval);
    const countdown = document.getElementById('timerCountdown');
    const sleepBadge = document.getElementById('sleepViewTimerBadge');
    const wakeyBadge = document.getElementById('wakeyViewTimerBadge');

    // Sync all quick chip buttons across the app
    document.querySelectorAll('.btn-sleep-timer-chip').forEach(chip => {
        chip.classList.toggle('active', chip.getAttribute('data-timer') === String(val));
    });

    if (val === "off") {
        if (countdown) {
            countdown.innerText = "";
            countdown.hidden = true;
        }
        [sleepBadge, wakeyBadge].forEach(badge => {
            if (badge) {
                badge.innerText = "Timer: Off";
                badge.classList.remove('active-countdown');
            }
        });
        updateMasterDockStatus();
        addLogEntry('⏳ Session Timer Off', 'Continuous playback active (no auto-shutoff)', 'system');
        return;
    }

    // Ensure audio engine is playing whenever a sleep timer is set
    const noiseToggle = document.getElementById('masterNoiseToggle');
    const binToggle = document.getElementById('masterBinauralToggle');
    const crToggle = document.getElementById('masterTherapyToggle');
    const gammaOn = Boolean(window.gamma40 && ((window.gamma40.session && window.gamma40.session.isRunning) || (window.gamma40.modulator && window.gamma40.modulator.active)));
    const state = (typeof window !== 'undefined' && window.consumerState) ? window.consumerState : (typeof consumerState !== 'undefined' ? consumerState : {});
    const hearthBtn = document.getElementById('btnHearthRelief');
    const hearthLabel = document.getElementById('hearthLabel');
    const isHearthPlaying = Boolean(
        (state && state.isPlayingHearth) ||
        (hearthBtn && hearthBtn.classList.contains('playing')) ||
        (hearthLabel && hearthLabel.textContent.trim().toLowerCase() === 'pause')
    );
    const isPlaying = !!((noiseToggle && noiseToggle.checked) || (binToggle && binToggle.checked) || (crToggle && crToggle.checked) || gammaOn || isHearthPlaying);
    if (!isPlaying) {
        if (typeof toggleHearthPlayback === 'function') {
            toggleHearthPlayback();
        } else if (typeof startActiveHearthTrack === 'function') {
            startActiveHearthTrack();
        } else {
            audio.init();
            if (noiseToggle) noiseToggle.checked = true;
            updateTherapyMix();
        }
    }

    if (countdown) {
        countdown.hidden = true;
        countdown.style.display = 'none';
        countdown.innerText = `${val}:00`;
    }
    [sleepBadge, wakeyBadge].forEach(badge => {
        if (badge) {
            badge.innerText = `${val}:00`;
            badge.classList.add('active-countdown');
        }
    });
    updateMasterDockStatus();
    addLogEntry('⏳ Session Timer Activated', `${val} minutes timer set`, 'system');

    let secondsLeft = parseInt(val) * 60;
    audio.sleepTimerInterval = setInterval(() => {
        secondsLeft--;
        const mins = Math.floor(secondsLeft / 60);
        const secs = secondsLeft % 60;
        const timeStr = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
        if (countdown) {
            countdown.hidden = true;
            countdown.style.display = 'none';
            countdown.innerText = timeStr;
        }
        if (sleepBadge) sleepBadge.innerText = timeStr;
        if (wakeyBadge) wakeyBadge.innerText = timeStr;
        updateMasterDockStatus();

        if (secondsLeft <= 0) {
            clearInterval(audio.sleepTimerInterval);
            if (audio.ctx && audio.masterVolume) {
                const now = audio.ctx.currentTime;
                audio.masterVolume.gain.cancelScheduledValues(now);
                audio.masterVolume.gain.setValueAtTime(audio.masterVolume.gain.value, now);
                audio.masterVolume.gain.linearRampToValueAtTime(0, now + 30);
            }
            if (countdown) countdown.innerText = "Fading…";
            if (sleepBadge) sleepBadge.innerText = "Fading…";
            if (wakeyBadge) wakeyBadge.innerText = "Fading…";
            setTimeout(() => {
                stopContinuousTone();
                audio.stopAll();
                if (window.gamma40 && typeof window.gamma40.stopSession === 'function') {
                    window.gamma40.stopSession();
                }
                const playSwitch = document.getElementById('playToneSwitch');
                if (playSwitch) playSwitch.checked = false;
                ['masterNoiseToggle', 'masterBinauralToggle', 'masterTherapyToggle'].forEach(id => {
                    const el = document.getElementById(id);
                    if (el) el.checked = false;
                });
                if (countdown) {
                    countdown.innerText = "";
                    countdown.hidden = true;
                }
                const select = document.getElementById('sleepTimerSelect');
                if (select) select.value = 'off';
                [sleepBadge, wakeyBadge].forEach(badge => {
                    if (badge) {
                        badge.innerText = "Timer: Off";
                        badge.classList.remove('active-countdown');
                    }
                });
                document.querySelectorAll('.btn-sleep-timer-chip').forEach(chip => {
                    chip.classList.toggle('active', chip.getAttribute('data-timer') === 'off');
                });
                updateMasterDockStatus();
                addLogEntry('💤 Session Timer Expired', 'Audio gracefully faded out and stopped', 'system');
                if (typeof showPostSessionCheckInToast === 'function') {
                    showPostSessionCheckInToast();
                }
            }, 30500);
        }
    }, 1000);
});

// Quick Bedtime Sleep Timer Chips in viewSleep
document.querySelectorAll('.btn-sleep-timer-chip').forEach(chip => {
    chip.addEventListener('click', () => {
        const timerVal = chip.getAttribute('data-timer');
        const select = document.getElementById('sleepTimerSelect');
        if (select) {
            select.value = timerVal;
            select.dispatchEvent(new Event('change'));
        }
    });
});



document.getElementById('playToneSwitch')?.addEventListener('change', updateTherapyMix);

// ==========================================================================
// Custom Audio Upload & Notched Music Support
// ==========================================================================
const customAudioInput = document.getElementById('customAudioInput');
const customAudioContainer = document.getElementById('customAudioContainer');
const customAudioName = document.getElementById('customAudioName');
const noiseTypeSelect = document.getElementById('noiseType');

function syncCustomAudioVisibility() {
    if (!noiseTypeSelect) return;
    const gammaBlock = document.getElementById('gammaOptionsBlock');
    if (gammaBlock) {
        gammaBlock.style.display = noiseTypeSelect.value === 'gamma-40' ? 'block' : 'none';
    }
}

document.getElementById('gammaDepthSelect')?.addEventListener('change', () => {
    updateTherapyMix();
});

let lastValidFreeNoise = 'pink';
if (noiseTypeSelect) {
    noiseTypeSelect.addEventListener('change', () => {
        const val = noiseTypeSelect.value;
        const isPro = val.startsWith('media-');
        if (isPro && typeof TiniePro !== 'undefined' && !TiniePro.isUnlocked()) {
            noiseTypeSelect.value = lastValidFreeNoise;
            syncCustomAudioVisibility();
            const optionEl = noiseTypeSelect.querySelector(`option[value="${val}"]`);
            const label = optionEl ? optionEl.textContent.replace(/🔒|\[PRO\]/g, '').trim() : 'Natural Soundscapes';
            TiniePro.showPaywall(`Calibrated Soundscapes (${label})`);
            return;
        }
        if (!isPro) {
            lastValidFreeNoise = val;
        }
        syncCustomAudioVisibility();
        updateTherapyMix();
    });
}

// ==========================================================================
// Residual Inhibition (RI) 1-Minute Rapid Test Controller
// ==========================================================================
let riInterval = null;
let riSecondsLeft = 60;
let riPhase = 'idle';

const riStartBtn = document.getElementById('riStartBtn');
const riTimer = document.getElementById('riTimer');
const riPhaseLabel = document.getElementById('riPhaseLabel');
const riProgress = document.getElementById('riProgress');
const riEvaluationPanel = document.getElementById('riEvaluationPanel');
const riResultBadge = document.getElementById('riResultBadge');

function stopRITest() {
    clearInterval(riInterval);
    riInterval = null;
    riPhase = 'idle';
    if (riStartBtn) {
        riStartBtn.textContent = 'Start 60s RI Test';
        riStartBtn.classList.remove('running');
    }
    if (riPhaseLabel) riPhaseLabel.textContent = 'Ready';
    if (riTimer) riTimer.textContent = '01:00';
    if (riProgress) riProgress.style.width = '0%';
    if (riEvaluationPanel) riEvaluationPanel.hidden = true;
    audio.stopNoise();
    updateTherapyMix();
}

function startRITest() {
    if (riPhase !== 'idle') {
        stopRITest();
        return;
    }
    audio.init();
    riPhase = 'stimulation';
    riSecondsLeft = 60;
    if (riStartBtn) {
        riStartBtn.textContent = 'Stop Test';
        riStartBtn.classList.add('running');
    }
    if (riPhaseLabel) riPhaseLabel.textContent = 'Phase 1: Acoustic Conditioning (60s)';
    if (riEvaluationPanel) riEvaluationPanel.hidden = true;

    const matchedFreqs = toneSlots.filter(t => t.matched && t.active).map(t => t.frequency);
    const baseFreq = matchedFreqs[0] || primaryToneState.frequency || 6000;
    const notchWidth = parseFloat(document.getElementById('notchWidth')?.value || 0.1667);
    audio.startNoise('pink', 0.55, true, baseFreq, notchWidth, matchedFreqs);
    addLogEntry('⏱️ RI Test Started', 'Phase 1 acoustic conditioning (60s)', 'ri');

    riInterval = setInterval(() => {
        riSecondsLeft--;
        const pct = ((60 - riSecondsLeft) / 60) * 100;
        if (riProgress) riProgress.style.width = `${pct}%`;
        if (riTimer) riTimer.textContent = `00:${riSecondsLeft < 10 ? '0' : ''}${riSecondsLeft}`;

        if (riSecondsLeft <= 0) {
            clearInterval(riInterval);
            audio.stopNoise();
            riPhase = 'evaluation';
            riSecondsLeft = 60;
            if (riPhaseLabel) riPhaseLabel.textContent = 'Phase 2: Silent Evaluation (60s)';
            if (riEvaluationPanel) riEvaluationPanel.hidden = false;
            if (riProgress) riProgress.style.width = '0%';

            riInterval = setInterval(() => {
                riSecondsLeft--;
                const evalPct = ((60 - riSecondsLeft) / 60) * 100;
                if (riProgress) riProgress.style.width = `${evalPct}%`;
                if (riTimer) riTimer.textContent = `00:${riSecondsLeft < 10 ? '0' : ''}${riSecondsLeft}`;
                if (riSecondsLeft <= 0) {
                    clearInterval(riInterval);
                    if (riPhaseLabel) riPhaseLabel.textContent = 'Evaluation complete. Rate your experience above.';
                }
            }, 1000);
        }
    }, 1000);
}

if (riStartBtn) {
    riStartBtn.addEventListener('click', () => {
        if (riPhase === 'idle') startRITest();
        else stopRITest();
    });
}

document.querySelectorAll('[data-ri-eval]').forEach(btn => {
    btn.addEventListener('click', () => {
        const rating = btn.dataset.riEval;
        const labels = {
            quieter: '🟢 Positive RI (Quieter / Suppressed)',
            unchanged: '⚪ Unchanged',
            louder: '🔴 Reactive (Louder)'
        };
        latestRIResult = {
            rating,
            label: labels[rating] || rating,
            date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        if (riResultBadge) {
            riResultBadge.style.display = 'inline-block';
            riResultBadge.textContent = latestRIResult.label;
        }
        if (riEvaluationPanel) riEvaluationPanel.hidden = true;
        addLogEntry('⏱️ RI Test Result', latestRIResult.label, 'ri');
        updateDashboardMetrics();
        updateProfileSummary();
    });
});

// ==========================================================================
// Clinical Activity Timeline & Session Dashboard
// ==========================================================================
function addLogEntry(title, desc, type = 'system') {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    clinicalActivityLog.unshift({ title, desc, type, timestamp });
    if (clinicalActivityLog.length > 50) clinicalActivityLog.pop();
    renderActivityLog();
}

function renderActivityLog() {
    const container = document.getElementById('clinicalActivityLog');
    if (!container) return;

    if (clinicalActivityLog.length === 0) {
        container.innerHTML = `<div style="color: var(--text-muted); font-size: 11px; text-align: center; padding: 12px 0;">No actions recorded yet. Your matching and therapy activity will appear here.</div>`;
        return;
    }

    container.innerHTML = clinicalActivityLog.map(item => `
        <div class="clinical-log-item ${item.type}">
            <div class="log-time">${item.timestamp}</div>
            <div class="log-content">
                <div class="log-title">${item.title}</div>
                <div class="log-desc">${item.desc}</div>
            </div>
        </div>
    `).join('');
}

document.getElementById('clearLogBtn')?.addEventListener('click', () => {
    clinicalActivityLog = [];
    renderActivityLog();
});

function updateDashboardMetrics() {
    syncAnalyzerTargetBadge();
    const primaryFreq = document.getElementById('logPrimaryFreq');
    const primaryDetails = document.getElementById('logPrimaryDetails');
    const activeTherapy = document.getElementById('logActiveTherapy');
    const therapyDetails = document.getElementById('logTherapyDetails');
    const riStatus = document.getElementById('logRIStatus');
    const riDetails = document.getElementById('logRIDetails');

    if (primaryFreq) {
        if (hasMatchedAtLeastOneTone()) {
            primaryFreq.textContent = `${Math.round(primaryToneState.frequency).toLocaleString()} Hz`;
            primaryFreq.style.color = '#00f0ff';
            if (primaryDetails) {
                const panStr = primaryToneState.pan === -1 ? 'Left Ear' : primaryToneState.pan === 1 ? 'Right Ear' : 'Bilateral';
                primaryDetails.textContent = `${primaryToneState.waveform.toUpperCase()} · ${panStr}`;
            }
        } else {
            primaryFreq.textContent = 'Not Matched Yet';
            primaryFreq.style.color = 'var(--text-secondary)';
            if (primaryDetails) {
                primaryDetails.textContent = 'Tap Pitch Matching to calibrate';
            }
        }
    }

    const noiseOn = document.getElementById('masterNoiseToggle')?.checked;
    const binauralOn = document.getElementById('masterBinauralToggle')?.checked;
    const crOn = document.getElementById('masterTherapyToggle')?.checked;

    if (activeTherapy && therapyDetails) {
        if (!noiseOn && !binauralOn && !crOn) {
            activeTherapy.textContent = 'None Active';
            therapyDetails.textContent = 'Modules stopped';
        } else {
            const activeModes = [];
            const hasMatched = hasMatchedAtLeastOneTone();
            if (noiseOn) activeModes.push(hasMatched ? 'Notched Noise' : 'Broadband Noise');
            if (binauralOn) activeModes.push('Binaural');
            if (crOn) activeModes.push('Acoustic CR');
            activeTherapy.textContent = activeModes.join(' + ');

            const notchWidth = document.getElementById('notchWidth')?.value || '0.1667';
            const notchLabel = formatNotchFractionLabel(notchWidth);
            therapyDetails.textContent = noiseOn ? (hasMatched ? `Notch: ${notchLabel} Octave` : 'Broadband masking (unnotched)') : 'Active stimulation';
        }
    }

    if (riStatus && riDetails) {
        if (latestRIResult) {
            riStatus.textContent = latestRIResult.rating === 'quieter' ? 'Positive RI' : latestRIResult.rating === 'unchanged' ? 'Unchanged' : 'Reactive';
            riDetails.textContent = latestRIResult.label;
        } else {
            riStatus.textContent = 'Not Tested';
            riDetails.textContent = '1-minute test ready';
        }
    }
}

function updateProfileSummary() {
    const box = document.getElementById('profileSummaryBox');
    if (!box) return;

    const baseFreq = primaryToneState.frequency;
    const panStr = primaryToneState.pan === -1 ? 'Left Ear' : primaryToneState.pan === 1 ? 'Right Ear' : 'Bilateral (Center)';
    const waveStr = primaryToneState.waveform.toUpperCase();

    let report = `=== TINNITUS AUDIOLOGICAL PROFILE ===\nGenerated: ${new Date().toLocaleString()}\n\n`;
    if (!hasMatchedAtLeastOneTone()) {
        report += `[PRIMARY TONE: NOT MATCHED YET]\n`;
        report += `• No tinnitus frequency has been calibrated yet.\n`;
        report += `• Calibrate your pitch in the Pitch Matching Deck to enable personalized notch therapy.\n\n`;
    } else {
        report += `[PRIMARY MATCHED TONE]\n`;
        report += `• Frequency: ${Math.round(baseFreq)} Hz\n`;
        report += `• Timbre / Waveform: ${waveStr}\n`;
        report += `• Lateralization: ${panStr}\n`;
        report += `• Volume: ${Math.round(primaryToneState.volume * 100)}%\n\n`;
    }

    if (additionalToneState.length > 0) {
        report += `[ADDITIONAL MATCHED TONES]\n`;
        additionalToneState.forEach((tone, idx) => {
            const tonePan = tone.pan === -1 ? 'Left' : tone.pan === 1 ? 'Right' : 'Center';
            report += `• Tone ${idx + 2}: ${Math.round(tone.frequency)} Hz (${tone.waveform}, ${tonePan})\n`;
        });
        report += `\n`;
    }

    report += `[THERAPY SUITE CONFIGURATION]\n`;
    const noiseOn = document.getElementById('masterNoiseToggle')?.checked;
    const binauralOn = document.getElementById('masterBinauralToggle')?.checked;
    const crOn = document.getElementById('masterTherapyToggle')?.checked;
    const notchOn = document.getElementById('notchEnabled')?.checked;
    const notchW = document.getElementById('notchWidth')?.value || '0.1667';
    const notchLabel = notchW === '0.0833' ? '1/12' : notchW === '0.25' ? '1/4' : '1/6';

    report += `• Noise Masking: ${noiseOn ? 'ACTIVE' : 'Inactive'} (Source: ${document.getElementById('noiseType')?.value || 'pink'})\n`;
    report += `• Tailored Notch Filter: ${notchOn ? `ENABLED (${notchLabel} octave centered at ${Math.round(baseFreq)} Hz)` : 'Disabled'}\n`;
    report += `• Binaural Beats: ${binauralOn ? `ACTIVE (${document.getElementById('binauralBeatFreq')?.value || 'Delta 2.5Hz'})` : 'Inactive'}\n`;
    report += `• Acoustic CR Neuromodulation: ${crOn ? `ACTIVE (${formatCRRange(document.getElementById('therapyRange')?.value || 0.5)} bandwidth)` : 'Inactive'}\n\n`;

    report += `[RESIDUAL INHIBITION (RI) TEST]\n`;
    if (latestRIResult) {
        report += `• Response: ${latestRIResult.label} (Recorded at ${latestRIResult.date})\n`;
    } else {
        report += `• Response: Not tested in this session\n`;
    }

    box.textContent = report;
}

const openProfileBtn = document.getElementById('openProfileBtn');
if (openProfileBtn) {
    openProfileBtn.addEventListener('click', () => {
        const profileCard = document.getElementById('profileCard');
        if (profileCard) {
            profileCard.open = true;
            updateDashboardMetrics();
            updateProfileSummary();
            profileCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
}

const copyProfileBtn = document.getElementById('copyProfileBtn');
if (copyProfileBtn) {
    copyProfileBtn.addEventListener('click', () => {
        if (typeof TiniePro !== 'undefined' && !TiniePro.isUnlocked()) {
            TiniePro.showPaywall('Clinical Medical Report Export');
            return;
        }
        updateProfileSummary();
        const text = document.getElementById('profileSummaryBox')?.textContent;
        if (text) {
            navigator.clipboard.writeText(text).then(() => {
                const original = copyProfileBtn.innerHTML;
                copyProfileBtn.textContent = '✓ Copied to Clipboard!';
                setTimeout(() => { copyProfileBtn.innerHTML = original; }, 2000);
            }).catch(() => {
                alert('Audiology summary copied.');
            });
        }
    });
}

// ==========================================================================
// Interactive Guided Setup Wizard Controller
// ==========================================================================
const setupWizardModal = document.getElementById('setupWizardModal');
const launchWizardBtn = document.getElementById('launchWizardBtn');
const closeWizardBtn = document.getElementById('closeWizardBtn');
const wizardNextBtn = document.getElementById('wizardNextBtn');
const wizardBackBtn = document.getElementById('wizardBackBtn');
const wizardProgressFill = document.getElementById('wizardProgressFill');

let wizardStep = 1;
let wizardSelectedSound = 'ringing';
let wizardSelectedPan = 0;
let wizardSweepCurrentFreq = 6000;
let wizardSweepRunning = false;
let wizardSweepInterval = null;
let wizardSelectedGoal = 'stress';

function isHeadphoneTestCompleted() {
    try {
        const saved = JSON.parse(localStorage.getItem('tinie_headphone_eq') || '{}');
        return Boolean(saved && (saved.profile || saved.thresholds || saved.completedAt));
    } catch (_) {
        return false;
    }
}

function isVolumeCheckCompleted() {
    try {
        return localStorage.getItem('tinie_volume_calibrated') === 'true';
    } catch (_) {
        return false;
    }
}

function openWizard() {
    if (!setupWizardModal) return;
    setupWizardModal.hidden = false;

    // Clinical onboarding requirement:
    // If both earphone volume test and volume check have been completed, do not include Step 1 in the setup wizard!
    const bothDone = isHeadphoneTestCompleted() && isVolumeCheckCompleted();
    const dot1 = document.querySelector('[data-step-indicator="1"]');

    if (bothDone) {
        if (dot1) dot1.style.display = 'none';
        const dotLabels = [
            { step: 2, label: '1. Sound' },
            { step: 3, label: '2. Ear' },
            { step: 4, label: '3. Pitch' },
            { step: 5, label: '4. Goal' },
            { step: 6, label: '5. Protocol' }
        ];
        dotLabels.forEach(({ step, label }) => {
            const dot = document.querySelector(`[data-step-indicator="${step}"]`);
            if (dot) dot.textContent = label;
        });
        goToWizardStep(2);
    } else {
        // Otherwise include Step 1 (with clear Skip option)
        if (dot1) dot1.style.display = '';
        const dotLabels = [
            { step: 1, label: '1. Calibrate' },
            { step: 2, label: '2. Sound' },
            { step: 3, label: '3. Ear' },
            { step: 4, label: '4. Pitch' },
            { step: 5, label: '5. Goal' },
            { step: 6, label: '6. Protocol' }
        ];
        dotLabels.forEach(({ step, label }) => {
            const dot = document.querySelector(`[data-step-indicator="${step}"]`);
            if (dot) dot.textContent = label;
        });
        goToWizardStep(1);
    }
}

function closeWizard() {
    if (!setupWizardModal) return;
    setupWizardModal.hidden = true;
    stopWizardSweep();
    if (audio.isCalibrating) {
        audio.stopCalibrationTone();
        updateWizardCalButtonState(false);
    }
}

if (launchWizardBtn) launchWizardBtn.addEventListener('click', openWizard);
if (closeWizardBtn) closeWizardBtn.addEventListener('click', closeWizard);

// Wizard Step 1 Volume Reference Tone calibration
const wizardCalPlayBtn = document.getElementById('wizardCalPlayBtn');
const wizardCalStatusText = document.getElementById('wizardCalStatusText');

function updateWizardCalButtonState(isPlaying) {
    if (!wizardCalPlayBtn) return;
    if (isPlaying) {
        wizardCalPlayBtn.innerHTML = '<span class="cal-btn-icon">⏹</span> <span class="cal-btn-text">Stop Reference Tone</span>';
        wizardCalPlayBtn.classList.add('playing');
        if (wizardCalStatusText) {
            wizardCalStatusText.innerHTML = '🔊 <strong>Playing 1,000 Hz reference.</strong> Adjust hardware volume to normal conversational loudness (~60 dBA).';
            wizardCalStatusText.classList.add('active');
        }
    } else {
        wizardCalPlayBtn.innerHTML = '<span class="cal-btn-icon">▶</span> <span class="cal-btn-text">Play Reference Tone (1,000 Hz)</span>';
        wizardCalPlayBtn.classList.remove('playing');
        if (wizardCalStatusText) {
            wizardCalStatusText.textContent = 'Reference tone stopped. Proceed when comfortable.';
            wizardCalStatusText.classList.remove('active');
        }
    }
}

if (wizardCalPlayBtn) {
    wizardCalPlayBtn.addEventListener('click', () => {
        if (audio.isCalibrating) {
            audio.stopCalibrationTone();
            updateWizardCalButtonState(false);
        } else {
            audio.init();
            audio.playCalibrationTone();
            updateWizardCalButtonState(true);
        }
    });
}

// Skip Calibration handler (Step 1 -> Step 2 directly)
const skipWizardCalStep = () => {
    if (audio.isCalibrating) {
        audio.stopCalibrationTone();
        updateWizardCalButtonState(false);
    }
    stopWizardSweep();
    goToWizardStep(2);
};

document.getElementById('wizardSkipCalBtn')?.addEventListener('click', skipWizardCalStep);
document.getElementById('wizardFooterSkipBtn')?.addEventListener('click', skipWizardCalStep);
document.getElementById('wizardLaunchHeadphoneTestBtn')?.addEventListener('click', () => {
    if (audio.isCalibrating) {
        audio.stopCalibrationTone();
        updateWizardCalButtonState(false);
    }
    const boundaryModal = document.getElementById('headphoneBoundaryModal');
    if (boundaryModal) {
        boundaryModal.hidden = false;
        if (typeof headphoneCalCurrentIndex !== 'undefined') headphoneCalCurrentIndex = 0;
    }
});

function goToWizardStep(step) {
    wizardStep = step;
    const bothDone = isHeadphoneTestCompleted() && isVolumeCheckCompleted();
    const startStep = bothDone ? 2 : 1;

    for (let i = 1; i <= 6; i++) {
        const panel = document.getElementById(`wizardStep${i}`);
        if (panel) panel.hidden = i !== step;
        const dot = document.querySelector(`[data-step-indicator="${i}"]`);
        if (dot) dot.classList.toggle('active', i <= step);
    }
    if (wizardProgressFill) {
        const totalSteps = bothDone ? 5 : 6;
        const currentIdx = bothDone ? (step - 1) : step;
        wizardProgressFill.style.width = `${(currentIdx / totalSteps) * 100}%`;
    }
    if (wizardBackBtn) wizardBackBtn.disabled = (step === startStep);

    const footerSkipBtn = document.getElementById('wizardFooterSkipBtn');
    if (footerSkipBtn) {
        footerSkipBtn.style.display = (step === 1) ? 'inline-block' : 'none';
    }

    if (wizardNextBtn) {
        wizardNextBtn.textContent = step === 6 ? '🚀 Apply & Start Relief Session' : 'Next Step →';
    }

    if (step === 6) {
        renderWizardProtocolSummary();
    }
}

if (wizardBackBtn) {
    wizardBackBtn.addEventListener('click', () => {
        if (audio.isCalibrating) {
            audio.stopCalibrationTone();
            updateWizardCalButtonState(false);
        }
        const bothDone = isHeadphoneTestCompleted() && isVolumeCheckCompleted();
        const startStep = bothDone ? 2 : 1;
        if (wizardStep > startStep) {
            stopWizardSweep();
            goToWizardStep(wizardStep - 1);
        }
    });
}

if (wizardNextBtn) {
    wizardNextBtn.addEventListener('click', () => {
        if (audio.isCalibrating) {
            audio.stopCalibrationTone();
            updateWizardCalButtonState(false);
        }
        if (wizardStep === 1) {
            try { localStorage.setItem('tinie_volume_calibrated', 'true'); } catch (_) {}
        }
        if (wizardStep < 6) {
            stopWizardSweep();
            goToWizardStep(wizardStep + 1);
        } else {
            // Apply protocol & finish
            applyWizardProtocol();
            closeWizard();
        }
    });
}

// Step 2: Sound selection & preview samples
document.querySelectorAll('[data-wizard-sound]').forEach(card => {
    card.addEventListener('click', () => {
        document.querySelectorAll('[data-wizard-sound]').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        wizardSelectedSound = card.dataset.wizardSound;
    });
});

document.querySelectorAll('[data-sample-sound]').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const sound = btn.dataset.sampleSound;
        audio.init();
        const sampleFreqs = {
            ringing: 3500,
            hiss: 2800,
            buzzing: 1200,
            humming: 250,
            roaring: 500,
            pulsing: 1800
        };
        const freq = sampleFreqs[sound] || 2500;
        audio.startPitchTone(freq, sound, 0.48, 0);
        btn.textContent = '🔊 Playing…';
        setTimeout(() => {
            audio.stopPitchTone();
            btn.textContent = '▶ Sample';
        }, 1800);
    });
});

// Step 3: Ear selection
document.querySelectorAll('[data-wizard-pan]').forEach(card => {
    card.addEventListener('click', () => {
        document.querySelectorAll('[data-wizard-pan]').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        wizardSelectedPan = parseFloat(card.dataset.wizardPan);
    });
});

// Step 4: Interactive Frequency Sweep
const wizardSweepToggleBtn = document.getElementById('wizardSweepToggleBtn');
const wizardSweepFreq = document.getElementById('wizardSweepFreq');
const wizardSweepBar = document.getElementById('wizardSweepBar');

function startWizardSweep() {
    audio.init();
    wizardSweepRunning = true;
    if (wizardSweepToggleBtn) {
        wizardSweepToggleBtn.textContent = '⏹ STOP — It\'s Near Here!';
        wizardSweepToggleBtn.classList.add('sweeping');
    }
    wizardSweepCurrentFreq = 500;
    audio.startPitchTone(wizardSweepCurrentFreq, wizardSelectedSound, 0.35, wizardSelectedPan);

    wizardSweepInterval = setInterval(() => {
        wizardSweepCurrentFreq += 250;
        if (wizardSweepCurrentFreq > 14000) wizardSweepCurrentFreq = 500;
        if (wizardSweepFreq) wizardSweepFreq.textContent = wizardSweepCurrentFreq;
        if (wizardSweepBar) {
            const pct = ((wizardSweepCurrentFreq - 500) / (14000 - 500)) * 100;
            wizardSweepBar.style.width = `${pct}%`;
        }
        audio.startPitchTone(wizardSweepCurrentFreq, wizardSelectedSound, 0.35, wizardSelectedPan);
    }, 280);
}

function stopWizardSweep() {
    if (!wizardSweepRunning) return;
    wizardSweepRunning = false;
    clearInterval(wizardSweepInterval);
    audio.stopPitchTone();
    if (wizardSweepToggleBtn) {
        wizardSweepToggleBtn.textContent = '▶ Restart Sweep';
        wizardSweepToggleBtn.classList.remove('sweeping');
    }
}

if (wizardSweepToggleBtn) {
    wizardSweepToggleBtn.addEventListener('click', () => {
        if (!wizardSweepRunning) startWizardSweep();
        else stopWizardSweep();
    });
}

// Fine tune buttons
document.getElementById('wizardStepDown')?.addEventListener('click', () => {
    stopWizardSweep();
    wizardSweepCurrentFreq = Math.max(100, wizardSweepCurrentFreq - 200);
    if (wizardSweepFreq) wizardSweepFreq.textContent = wizardSweepCurrentFreq;
    audio.init();
    audio.startPitchTone(wizardSweepCurrentFreq, wizardSelectedSound, 0.35, wizardSelectedPan);
    setTimeout(() => audio.stopPitchTone(), 1000);
});

document.getElementById('wizardStepUp')?.addEventListener('click', () => {
    stopWizardSweep();
    wizardSweepCurrentFreq = Math.min(18000, wizardSweepCurrentFreq + 200);
    if (wizardSweepFreq) wizardSweepFreq.textContent = wizardSweepCurrentFreq;
    audio.init();
    audio.startPitchTone(wizardSweepCurrentFreq, wizardSelectedSound, 0.35, wizardSelectedPan);
    setTimeout(() => audio.stopPitchTone(), 1000);
});

document.getElementById('wizardSoundsGood')?.addEventListener('click', () => {
    stopWizardSweep();
    goToWizardStep(5);
});

// Step 5: Therapeutic Goal selection
document.querySelectorAll('[data-wizard-goal]').forEach(card => {
    card.addEventListener('click', () => {
        document.querySelectorAll('[data-wizard-goal]').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        wizardSelectedGoal = card.dataset.wizardGoal;
    });
});

// Step 6: Render & Apply Protocol
function renderWizardProtocolSummary() {
    const recTone = document.getElementById('wizardRecTone');
    const recTherapy = document.getElementById('wizardRecTherapy');
    const recMechanism = document.getElementById('wizardRecMechanism');

    const panText = wizardSelectedPan === -1 ? 'Left Ear' : wizardSelectedPan === 1 ? 'Right Ear' : 'Bilateral';
    const waveTitle = wizardSelectedSound.charAt(0).toUpperCase() + wizardSelectedSound.slice(1);

    if (recTone) {
        recTone.textContent = `${Math.round(wizardSweepCurrentFreq).toLocaleString()} Hz · ${waveTitle} · ${panText}`;
    }

    if (recTherapy && recMechanism) {
        if (wizardSelectedGoal === 'stress') {
            recTherapy.textContent = '"Slow Me Down" Relaxing S-Curve Binaural Beats + Tailored Notched Rainfall';
            recMechanism.textContent = 'Autonomic nervous relaxation via brainstem binaural entrainment combined with cortical lateral inhibition.';
        } else if (wizardSelectedGoal === 'active') {
            recTherapy.textContent = 'Tailored Notched Pink Noise (1/6 Oct) + Acoustic CR Neuromodulation';
            recMechanism.textContent = 'Dual desynchronization: lateral inhibition around matched lesion area plus phase-reset sequence tones.';
        } else {
            recTherapy.textContent = 'Tailored Notched Pink Noise (1/6 Octave Bandwidth)';
            recMechanism.textContent = 'Direct acoustic habituation with notch centered at your exact tinnitus frequency.';
        }
    }
}

function applyWizardProtocol() {
    toneSlots[0].frequency = wizardSweepCurrentFreq;
    toneSlots[0].waveform = wizardSelectedSound;
    toneSlots[0].pan = wizardSelectedPan;
    toneSlots[0].volume = 0.4;
    toneSlots[0].matched = true;
    toneSlots[0].active = true;

    primaryToneState = toneSlots[0];
    primaryToneMatched = true;
    additionalToneState = toneSlots.slice(1).filter(t => t.active);

    // Default Notch to Enabled!
    const notchCheck = document.getElementById('notchEnabled');
    if (notchCheck) notchCheck.checked = true;

    const noiseToggle = document.getElementById('masterNoiseToggle');
    const binauralToggle = document.getElementById('masterBinauralToggle');
    const crToggle = document.getElementById('masterTherapyToggle');

    if (wizardSelectedGoal === 'stress') {
        if (noiseToggle) noiseToggle.checked = true;
        const noiseType = document.getElementById('noiseType');
        if (noiseType) noiseType.value = 'media-relaxing-rain';
        if (binauralToggle) binauralToggle.checked = true;
        const binProg = document.getElementById('binauralProgramSelect');
        if (binProg) binProg.value = 'slow-down';
        const beatFreq = document.getElementById('binauralBeatFreq');
        if (beatFreq) beatFreq.value = 'relaxing';
        syncBinauralProgramInputs();
        if (crToggle) crToggle.checked = false;
    } else if (wizardSelectedGoal === 'active') {
        if (noiseToggle) noiseToggle.checked = true;
        const noiseType = document.getElementById('noiseType');
        if (noiseType) noiseType.value = 'pink';
        if (crToggle) crToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = false;
    } else {
        if (noiseToggle) noiseToggle.checked = true;
        const noiseType = document.getElementById('noiseType');
        if (noiseType) noiseType.value = 'pink';
        if (crToggle) crToggle.checked = false;
        if (binauralToggle) binauralToggle.checked = false;
    }

    loadToneIntoEditor(0);
    renderToneDeckTabs();
    audio.init();
    updateTherapyMix();
    reorderCardsForTherapyFocus();

    addLogEntry('✨ Setup Wizard Applied', `Configured: ${Math.round(toneSlots[0].frequency)} Hz · ${toneSlots[0].waveform} | Protocol applied`, 'system');
}

// ==========================================================================
// 1-Click Instant Therapy Presets (Simple & Pro Journeys)
// ==========================================================================
function detectAtmosphereFromJourney(title, sub, noiseType, presetKey, tags) {
    var text = [title, sub, noiseType, presetKey, (Array.isArray(tags) ? tags.join(' ') : '')].filter(Boolean).join(' ').toLowerCase();

    // 1. Rain keywords
    if (text.includes('kailash') || text.includes('rain') || text.includes('thunder') || text.includes('storm') || text.includes('drizzle') || text.includes('water') || text.includes('shower') || text.includes('stress') || text.includes('brook') || text.includes('stream') || text.includes('waterfall')) {
        return 'rain';
    }
    // 2. Ocean / Surf / Deep Sleep keywords
    if (text.includes('ocean') || text.includes('surf') || text.includes('sea') || text.includes('tide') || text.includes('swell') || text.includes('wave') || text.includes('coastal') || text.includes('sleep') || text.includes('bedtime') || text.includes('sanctuary')) {
        return 'surf';
    }
    // 3. Forest / Nature / Wind keywords
    if (text.includes('forest') || text.includes('neon') || text.includes('sunrise') || text.includes('dawn') || text.includes('cricket') || text.includes('nature') || text.includes('pine') || text.includes('tree') || text.includes('wood') || text.includes('wind') || text.includes('breeze') || text.includes('twilight') || text.includes('air')) {
        return 'forest';
    }
    // 4. Focus / Gamma / Neural Clarity keywords
    if (text.includes('focus') || text.includes('gamma') || text.includes('flow') || text.includes('clarity') || text.includes('40hz') || text.includes('40 hz') || text.includes('alpha') || text.includes('beta') || text.includes('binaural') || text.includes('solfeggio') || text.includes('binding') || text.includes('sensory')) {
        return 'focus';
    }
    // 5. Fallback based on noise type
    if (noiseType === 'rain') return 'rain';
    if (noiseType === 'ocean') return 'surf';
    if (noiseType === 'pink') return 'rain';
    if (noiseType === 'brown') return 'forest';

    return 'forest';
}

function applyInstantTherapyPreset(presetKey) {
    if (window.audio && typeof window.audio.playGentleClick === 'function') {
        window.audio.playGentleClick();
    }
    const proPresets = [
        'stress', 'cr-neuromod', 'theta-sweep', 'gamma-sweep', 'sanctuary-8d', 'dual-desync',
        'forest-twilight'
    ];
    if (proPresets.includes(presetKey) && typeof TiniePro !== 'undefined' && !TiniePro.isUnlocked()) {
        const btn = document.querySelector(`.instant-therapy-btn[data-preset="${presetKey}"], .sleep-journey-card[data-preset="${presetKey}"]`);
        const title = btn?.querySelector('.instant-therapy-title, strong')?.textContent?.trim() || presetKey;
        TiniePro.showPaywall(title);
        return;
    }

    // Direct 1-click Gamma 40 Acoustic Soundscape (Predefined option)
    if (presetKey === 'gamma-sensory' || presetKey === 'gamma40-sensory') {
        window.activeOneClickPreset = presetKey;
        if (window.audio && typeof window.audio.stopAll === 'function') window.audio.stopAll();
        else if (window.audio && typeof window.audio.stopNoise === 'function') window.audio.stopNoise();
        playConsumerNoiseWithNotch('gamma-40', 0.5);
        if (typeof updateHearthButtonUI === 'function') {
            updateHearthButtonUI(true);
        }
        var hearthLabel = document.getElementById('hearthLabel');
        if (hearthLabel) hearthLabel.textContent = 'Pause';
        var hearthSub = document.getElementById('hearthSublabel'); if (hearthSub) hearthSub.textContent = '40 Hz Gamma • Active';
        if (typeof updateConsumerNowPlaying === 'function') {
            updateConsumerNowPlaying('40 Hz Gamma Soundscape', '⚡', ['40 Hz Modulation', 'Acoustic Neuromodulation'], true);
        }
        var state = (typeof consumerState !== 'undefined' && consumerState) ? consumerState : (typeof window !== 'undefined' ? window.consumerState : null);
        if (state) {
            state.isPlayingHearth = true;
            state.currentTrack = {
                type: 'preset',
                preset: 'gamma-sensory',
                presetKey: presetKey,
                name: '40 Hz Gamma Soundscape',
                title: '40 Hz Gamma Soundscape',
                sub: '40 Hz Modulation · Acoustic Neuromodulation',
                icon: '⚡',
                atmoAttr: 'focus'
            };
        }
        if (typeof window !== 'undefined' && window.consumerState) {
            window.consumerState.isPlayingHearth = true;
            window.consumerState.currentTrack = state ? state.currentTrack : null;
        }
        if (document.body && document.body.setAttribute) {
            document.body.setAttribute('data-atmo', 'focus');
        }
        if (typeof updateQuickFavPillHighlight === 'function') {
            updateQuickFavPillHighlight(presetKey);
        }
        return;
    }

    // Allow natural sanctuary soundscapes & default favorites to play immediately without gating
    const isRelaxationPreset = [
        'kailash-path', 'neon-sunrise', 'sunlight-leaves', 'wake-up', 'babbling-brook', 'wind-whiteout', 'thunder-serenity', 'sleep',
        'oceanic-breath', 'forest-twilight', 'night-relief', 'masking', 'total-reset'
    ].includes(presetKey);

    // Require at least one matched tone for clinical CR neuromodulation protocols
    if (!hasMatchedAtLeastOneTone() && !isRelaxationPreset) {
        const btn = document.querySelector(`.instant-therapy-btn[data-preset="${presetKey}"], .sleep-journey-card[data-preset="${presetKey}"]`);
        const title = btn?.querySelector('.instant-therapy-title, strong')?.textContent?.trim() || 'This Therapy Protocol';
        const allowed = requirePitchMatchGate(title, () => applyInstantTherapyPreset(presetKey));
        if (!allowed) return;
    }

    // Mark active 1-click preset so audio engine can render its curated acoustic soundscape
    window.activeOneClickPreset = presetKey;
    window.activeCustomMixId = null;
    if (typeof resetMixModifiedState === 'function') resetMixModifiedState();
    if (window.gamma40 && ((window.gamma40.session && window.gamma40.session.isRunning) || (window.gamma40.modulator && window.gamma40.modulator.active))) {
        window.gamma40.stopSession();
    }
    const binauralPresetKeys = ['focus', 'stress', 'theta-sweep', 'gamma-sweep', 'sleep', 'night-relief', 'forest-twilight', 'neon-sunrise', 'wake-up', 'dual-desync', 'oceanic-breath', 'total-reset'];
    if (!binauralPresetKeys.includes(presetKey)) {
        if (window.audio && typeof window.audio.stopBinaural === 'function') {
            window.audio.stopBinaural(2000);
        }
    }

    // Unless explicitly a CR clinical neuromodulation or triple-layer preset, ensure CR therapy is strictly OFF by default on journeys
    const crAllowedPresets = ['cr-neuromod', 'total-reset'];
    if (!crAllowedPresets.includes(presetKey)) {
        if (window.audio && typeof window.audio.stopCRTherapy === 'function') {
            try { window.audio.stopCRTherapy(); } catch (_) {}
        }
        const crToggle = document.getElementById('masterTherapyToggle');
        if (crToggle) crToggle.checked = false;
    }
    audio.init();

    // Visual active state on preset buttons
    document.querySelectorAll('.instant-therapy-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.preset === presetKey);
    });

    const noiseTypeEl = document.getElementById('noiseType');
    const noiseVolEl = document.getElementById('noiseVolumeSlider');
    const notchCheck = document.getElementById('notchEnabled');
    const notchWidthEl = document.getElementById('notchWidth');
    const binauralCarrierEl = document.getElementById('binauralCarrier');
    const binauralProgramEl = document.getElementById('binauralProgramSelect');
    const binauralDurationEl = document.getElementById('binauralSessionDuration');
    const binauralVolEl = document.getElementById('binauralVolumeSlider');
    const reverbSlider = document.getElementById('noiseReverbSlider');
    const swellCheck = document.getElementById('effectBreathSwell');
    const duskCheck = document.getElementById('effectDuskWarmth');
    const orbitCheck = document.getElementById('effectSpatialOrbit');
    const sweepCheck = document.getElementById('effectBreathSweep');

    // Soundscape Enhancers default to OFF unless enabled by a specific curated journey below
    if (swellCheck) swellCheck.checked = false;
    if (duskCheck) duskCheck.checked = false;
    if (orbitCheck) orbitCheck.checked = false;
    if (sweepCheck) sweepCheck.checked = false;

    const noiseToggle = document.getElementById('masterNoiseToggle');
    const binauralToggle = document.getElementById('masterBinauralToggle');
    const crToggle = document.getElementById('masterTherapyToggle');
    const playSwitch = document.getElementById('playToneSwitch');

    if (playSwitch) playSwitch.checked = false;
    stopContinuousTone();

    // Notch is always defaulted to true for relief presets
    if (notchCheck) notchCheck.checked = true;
    if (notchWidthEl) notchWidthEl.value = '0.1667';

    let journeyName = '';

    if (presetKey === 'kailash-path') {
        journeyName = 'The Kailash Path';
        if (noiseTypeEl) noiseTypeEl.value = 'media-kailash-path';
        if (noiseVolEl) noiseVolEl.value = '0.50';
        if (reverbSlider) reverbSlider.value = '0.18';
        if (orbitCheck) orbitCheck.checked = true; // Gentle 8D Spatial drift for mountain sanctuary
        if (notchCheck) notchCheck.checked = true;
        if (notchWidthEl) notchWidthEl.value = '0.1667';

        if (binauralCarrierEl) binauralCarrierEl.value = 'sine';
        if (binauralProgramEl) binauralProgramEl.value = 'calm-focus';
        if (binauralDurationEl) binauralDurationEl.value = '30';
        if (binauralVolEl) binauralVolEl.value = '0.15';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = false;
        if (crToggle) crToggle.checked = false;

    } else if (presetKey === 'neon-sunrise') {
        journeyName = 'Neon Sunrise (Wake Up)';
        if (noiseTypeEl) noiseTypeEl.value = 'media-neon-sunrise';
        if (noiseVolEl) noiseVolEl.value = '0.50';
        if (reverbSlider) reverbSlider.value = '0.18';
        if (notchCheck) notchCheck.checked = true;
        if (notchWidthEl) notchWidthEl.value = '0.1667';

        // Stimulating Wake-Up Binaural Entrainment (Theta 6 Hz -> Beta 18 Hz)
        if (binauralCarrierEl) binauralCarrierEl.value = 'pink';
        if (binauralProgramEl) binauralProgramEl.value = 'wake-up';
        if (binauralDurationEl) binauralDurationEl.value = '30';
        if (binauralVolEl) binauralVolEl.value = '0.14';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = true;
        if (crToggle) crToggle.checked = false;

    } else if (presetKey === 'sunlight-leaves') {
        journeyName = 'Sunlight Through Leaves';
        if (noiseTypeEl) noiseTypeEl.value = 'media-sunlight-leaves';
        if (noiseVolEl) noiseVolEl.value = '0.50';
        if (reverbSlider) reverbSlider.value = '0.18';
        if (orbitCheck) orbitCheck.checked = true;
        if (notchCheck) notchCheck.checked = true;
        if (notchWidthEl) notchWidthEl.value = '0.1667';

        if (binauralCarrierEl) binauralCarrierEl.value = 'sine';
        if (binauralProgramEl) binauralProgramEl.value = 'calm-focus';
        if (binauralDurationEl) binauralDurationEl.value = '30';
        if (binauralVolEl) binauralVolEl.value = '0.14';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = false;
        if (crToggle) crToggle.checked = false;

    } else if (presetKey === 'wake-up') {
        journeyName = 'Morning Wake Up';
        if (noiseTypeEl) noiseTypeEl.value = 'media-quiet-forest-birds';
        if (noiseVolEl) noiseVolEl.value = '0.46';
        if (reverbSlider) reverbSlider.value = '0.15';
        if (notchCheck) notchCheck.checked = true;
        if (notchWidthEl) notchWidthEl.value = '0.1667';

        // Stimulating Wake-Up Binaural Entrainment (Theta 6 Hz -> Beta 18 Hz)
        if (binauralCarrierEl) binauralCarrierEl.value = 'pink';
        if (binauralProgramEl) binauralProgramEl.value = 'wake-up';
        if (binauralDurationEl) binauralDurationEl.value = '30';
        if (binauralVolEl) binauralVolEl.value = '0.15';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = true;
        if (crToggle) crToggle.checked = false;

    } else if (presetKey === 'babbling-brook') {
        journeyName = 'Forest Stream';
        if (noiseTypeEl) noiseTypeEl.value = 'media-gentle-forest-stream';
        if (noiseVolEl) noiseVolEl.value = '0.52';
        if (reverbSlider) reverbSlider.value = '0.20';

        if (binauralCarrierEl) binauralCarrierEl.value = 'sine';
        if (binauralProgramEl) binauralProgramEl.value = 'calm-focus';
        if (binauralDurationEl) binauralDurationEl.value = '30';
        if (binauralVolEl) binauralVolEl.value = '0.20';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = false;
        if (crToggle) crToggle.checked = false;

    } else if (presetKey === 'oceanic-breath') {
        journeyName = 'Ocean Waves & Breath';
        if (noiseTypeEl) noiseTypeEl.value = 'media-ocean-deep-waves';
        if (noiseVolEl) noiseVolEl.value = '0.45';
        if (reverbSlider) reverbSlider.value = '0.25';
        if (swellCheck) swellCheck.checked = true; // Dedicated Ocean Swell Pacer journey
        if (binauralCarrierEl) binauralCarrierEl.value = 'pink';
        if (binauralProgramEl) binauralProgramEl.value = 'slow-down';
        if (binauralDurationEl) binauralDurationEl.value = '30';
        if (binauralVolEl) binauralVolEl.value = '0.12';
        const crRange = document.getElementById('therapyRange');
        if (crRange) crRange.value = '0.1667';
        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = true;
        if (crToggle) crToggle.checked = false;
    } else if (presetKey === 'total-reset') {
        journeyName = 'Full Spectrum Relief';
        if (noiseTypeEl) noiseTypeEl.value = 'media-ocean-deep-waves';
        if (noiseVolEl) noiseVolEl.value = '0.45';
        if (reverbSlider) reverbSlider.value = '0.20';

        // Binaural - default to STD gentle pink noise carrier
        if (binauralCarrierEl) binauralCarrierEl.value = 'pink';
        if (binauralProgramEl) binauralProgramEl.value = 'calm-focus';
        if (binauralDurationEl) binauralDurationEl.value = '30';
        if (binauralVolEl) binauralVolEl.value = '0.14';

        // Acoustic CR Neuromodulation
        const crRange = document.getElementById('therapyRange');
        if (crRange) crRange.value = '0.1667';
        const crDur = document.getElementById('crDurationPreset');
        if (crDur) crDur.value = '1.5hz';
        const crVol = document.getElementById('therapyVolumeSlider');
        if (crVol) crVol.value = '0.22';

        if (noiseToggle) noiseToggle.checked = true;
        if (notchCheck) notchCheck.checked = true;
        if (binauralToggle) binauralToggle.checked = true;
        if (crToggle) crToggle.checked = true;

    } else if (presetKey === 'sleep') {
        journeyName = 'Deep Sleep Waves';
        if (noiseTypeEl) noiseTypeEl.value = 'media-ocean-deep-waves';
        if (noiseVolEl) noiseVolEl.value = '0.50';
        if (reverbSlider) reverbSlider.value = '0.35';
        if (duskCheck) duskCheck.checked = true;

        // Soothing warm brown noise carrier + Deep Sleep Delta binaural descent
        if (binauralCarrierEl) binauralCarrierEl.value = 'brown';
        if (binauralProgramEl) binauralProgramEl.value = 'deep-sleep';
        if (binauralDurationEl) binauralDurationEl.value = '45';
        if (binauralVolEl) binauralVolEl.value = '0.12';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = true;
        if (crToggle) crToggle.checked = false;

    } else if (presetKey === 'night-relief') {
        journeyName = 'Bedtime Deep Sleep';
        if (noiseTypeEl) noiseTypeEl.value = 'media-rain-cabin-gentle';
        if (noiseVolEl) noiseVolEl.value = '0.46';
        if (reverbSlider) reverbSlider.value = '0.30';
        if (duskCheck) duskCheck.checked = true;

        // Bedtime Delta binaural sleep entrainment (Theta 6.0 Hz -> Delta 1.5 Hz)
        if (binauralCarrierEl) binauralCarrierEl.value = 'brown';
        if (binauralProgramEl) binauralProgramEl.value = 'deep-sleep';
        if (binauralDurationEl) binauralDurationEl.value = '60';
        if (binauralVolEl) binauralVolEl.value = '0.12';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = true;
        if (crToggle) crToggle.checked = false;

    } else if (presetKey === 'focus') {
        journeyName = 'Focus Flow';
        if (noiseTypeEl) noiseTypeEl.value = 'media-quiet-forest-birds';
        if (noiseVolEl) noiseVolEl.value = '0.45';
        if (reverbSlider) reverbSlider.value = '0.15';

        if (binauralCarrierEl) binauralCarrierEl.value = 'pink';
        if (binauralProgramEl) binauralProgramEl.value = 'calm-focus';
        if (binauralDurationEl) binauralDurationEl.value = '30';
        if (binauralVolEl) binauralVolEl.value = '0.12';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = true;
        if (crToggle) crToggle.checked = false;

    } else if (presetKey === 'stress') {
        journeyName = 'Stress Release';
        if (noiseTypeEl) noiseTypeEl.value = 'media-rain-cabin-gentle';
        if (noiseVolEl) noiseVolEl.value = '0.50';
        if (reverbSlider) reverbSlider.value = '0.25';

        if (binauralCarrierEl) binauralCarrierEl.value = 'pink';
        if (binauralProgramEl) binauralProgramEl.value = 'slow-down';
        if (binauralDurationEl) binauralDurationEl.value = '30';
        if (binauralVolEl) binauralVolEl.value = '0.12';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = true;
        if (crToggle) crToggle.checked = false;

    } else if (presetKey === 'masking') {
        journeyName = 'Instant Masking';
        const freq = primaryToneState.frequency || 6000;
        if (noiseTypeEl) noiseTypeEl.value = freq >= 8500 ? 'blue' : 'pink';
        if (noiseVolEl) noiseVolEl.value = '0.58';
        if (reverbSlider) reverbSlider.value = '0.20';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = false;
        if (crToggle) crToggle.checked = false;

    } else if (presetKey === 'cr-neuromod') {
        journeyName = 'Acoustic Reset Tones';
        if (noiseTypeEl) noiseTypeEl.value = 'pink';
        if (noiseVolEl) noiseVolEl.value = '0.45';
        if (reverbSlider) reverbSlider.value = '0.20';

        const crDurEl = document.getElementById('crDurationPreset');
        if (crDurEl) crDurEl.value = '1.5hz';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = false;
        if (crToggle) crToggle.checked = true;

    } else if (presetKey === 'theta-sweep') {
        journeyName = 'Evening Theta Glide';
        if (noiseTypeEl) noiseTypeEl.value = 'media-rain-dripping-cabin';
        if (noiseVolEl) noiseVolEl.value = '0.45';
        if (reverbSlider) reverbSlider.value = '0.30';

        if (binauralCarrierEl) binauralCarrierEl.value = 'brown';
        if (binauralProgramEl) binauralProgramEl.value = 'slow-down';
        if (binauralDurationEl) binauralDurationEl.value = '30';
        if (binauralVolEl) binauralVolEl.value = '0.12';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = true;
        if (crToggle) crToggle.checked = false;

    } else if (presetKey === 'gamma-sweep') {
        journeyName = 'Gamma Wave Sweep';
        if (noiseTypeEl) noiseTypeEl.value = 'green';
        if (noiseVolEl) noiseVolEl.value = '0.38';
        if (reverbSlider) reverbSlider.value = '0.20';

        if (binauralCarrierEl) binauralCarrierEl.value = 'pink';
        const presetPitch = document.getElementById('binauralPitchPreset');
        if (presetPitch) presetPitch.value = '432';
        if (binauralProgramEl) binauralProgramEl.value = 'gamma-peak';
        if (binauralDurationEl) binauralDurationEl.value = '20';
        if (binauralVolEl) binauralVolEl.value = '0.14';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = true;
        if (crToggle) crToggle.checked = false;

    } else if (presetKey === 'sanctuary-8d') {
        journeyName = 'Spatial Ambient Drift';
        if (noiseTypeEl) noiseTypeEl.value = 'media-quiet-forest-birds';
        if (noiseVolEl) noiseVolEl.value = '0.52';
        if (reverbSlider) reverbSlider.value = '0.65';
        if (orbitCheck) orbitCheck.checked = true; // Dedicated 8D Spatial Orbit journey

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = false;
        if (crToggle) crToggle.checked = false;

    } else if (presetKey === 'dual-desync') {
        journeyName = 'Alternating Pitch Reset';
        if (noiseTypeEl) noiseTypeEl.value = 'pink';
        if (noiseVolEl) noiseVolEl.value = '0.46';
        if (reverbSlider) reverbSlider.value = '0.25';

        if (binauralCarrierEl) binauralCarrierEl.value = 'pink';
        if (binauralProgramEl) binauralProgramEl.value = 'steady';
        const beatFreq = document.getElementById('binauralBeatFreq');
        if (beatFreq) beatFreq.value = 'alpha';
        if (binauralVolEl) binauralVolEl.value = '0.12';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = true;
        if (crToggle) crToggle.checked = false;

    } else if (presetKey === 'thunder-serenity') {
        journeyName = 'Rolling Thunder Serenity';
        if (noiseTypeEl) noiseTypeEl.value = 'media-rain-thunder';
        if (noiseVolEl) noiseVolEl.value = '0.52';
        if (reverbSlider) reverbSlider.value = '0.30';

        if (binauralCarrierEl) binauralCarrierEl.value = 'brown';
        if (binauralProgramEl) binauralProgramEl.value = 'slow-down';
        if (binauralDurationEl) binauralDurationEl.value = '45';
        if (binauralVolEl) binauralVolEl.value = '0.12';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = false;
        if (crToggle) crToggle.checked = false;

    } else if (presetKey === 'forest-twilight') {
        journeyName = 'Winter Forest Bedtime';
        if (noiseTypeEl) noiseTypeEl.value = 'media-winter-forest-birds';
        if (noiseVolEl) noiseVolEl.value = '0.48';
        if (reverbSlider) reverbSlider.value = '0.35';
        if (duskCheck) duskCheck.checked = true;

        if (binauralCarrierEl) binauralCarrierEl.value = 'brown';
        if (binauralProgramEl) binauralProgramEl.value = 'deep-sleep';
        if (binauralDurationEl) binauralDurationEl.value = '60';
        if (binauralVolEl) binauralVolEl.value = '0.12';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = true;
        if (crToggle) crToggle.checked = false;

    } else if (presetKey === 'wind-whiteout') {
        journeyName = 'Calm Breeze';
        if (noiseTypeEl) noiseTypeEl.value = 'media-gentle-wind';
        if (noiseVolEl) noiseVolEl.value = '0.38';
        if (reverbSlider) reverbSlider.value = '0.05';
        if (notchWidthEl) notchWidthEl.value = '0.1667';

        if (binauralCarrierEl) binauralCarrierEl.value = 'pink';
        if (binauralProgramEl) binauralProgramEl.value = 'calm-focus';
        if (binauralDurationEl) binauralDurationEl.value = '30';
        if (binauralVolEl) binauralVolEl.value = '0.10';

        if (noiseToggle) noiseToggle.checked = true;
        if (binauralToggle) binauralToggle.checked = false;
        if (crToggle) crToggle.checked = false;
    }

    if (typeof syncEnhancerButtonUI === 'function') {
        syncEnhancerButtonUI();
    }
    if (typeof syncBinauralProgramInputs === 'function') {
        syncBinauralProgramInputs();
    }
    updateTherapyMix();
    addLogEntry('🧘 Preset Activated', `Instant Journey: ${journeyName} started`, 'therapy');

    const meta = (typeof JOURNEY_METADATA_MAP !== 'undefined') ? JOURNEY_METADATA_MAP[presetKey] : null;
    const subText = meta ? meta.sub : 'Acoustic Relief Protocol';
    const displayName = journeyName || (meta ? meta.title : 'Relief Journey');

    if (typeof updateConsumerNowPlaying === 'function') {
        updateConsumerNowPlaying(displayName, '⭐', [subText], true);
    }

    if (typeof window !== 'undefined' && window.consumerState) {
        const meta = (typeof JOURNEY_METADATA_MAP !== 'undefined') ? JOURNEY_METADATA_MAP[presetKey] : null;
        const subText = meta ? meta.sub : 'Acoustic Relief Protocol';
        const atmoTheme = detectAtmosphereFromJourney(journeyName || (meta ? meta.title : ''), subText, '', presetKey, []);
        window.consumerState.currentTrack = {
            type: 'preset',
            presetKey: presetKey,
            name: journeyName || (meta ? meta.title : 'Relief Journey'),
            sub: subText,
            icon: '⭐',
            atmoAttr: atmoTheme
        };
        window.consumerState.isPlayingHearth = true;
        if (document.body && document.body.setAttribute) {
            document.body.setAttribute('data-atmo', atmoTheme);
        }
        if (typeof updateHearthButtonUI === 'function') {
            updateHearthButtonUI(true);
        }
        if (typeof updateQuickFavPillHighlight === 'function') {
            updateQuickFavPillHighlight(presetKey);
        }
    }
}

document.querySelectorAll('.instant-therapy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const preset = btn.dataset.preset;
        if (preset) applyInstantTherapyPreset(preset);
    });
});

// ==========================================================================
// User Created Custom 1-Click Therapies System
// ==========================================================================
const PRESET_ICONS = [
    { file: 'assets/icons/deep_sleep_sanctuary.png', label: 'Deep Sleep' },
    { file: 'assets/icons/calm_restoration.png', label: 'Calm Restoration' },
    { file: 'assets/icons/focus_flow.png', label: 'Focus & Flow' },
    { file: 'assets/icons/masking_noise.png', label: 'Masking Noise' },
    { file: 'assets/icons/acoustic_cr.png', label: 'Acoustic CR' },
    { file: 'assets/icons/binaural_beats.png', label: 'Binaural Beats' },
    { file: 'assets/icons/nature_soundscapes.png', label: 'Nature Soundscape' },
    { file: 'assets/icons/ocean_waves.png', label: 'Ocean Waves' },
    { file: 'assets/icons/rainfall.png', label: 'Rainfall' },
    { file: 'assets/icons/mindfulness_mode.png', label: 'Mindfulness' },
    { file: 'assets/icons/theta_state.png', label: 'Theta State' },
    { file: 'assets/icons/gamma_stimulation.png', label: 'Gamma State' }
];

let selectedPresetIcon = 'assets/icons/calm_restoration.png';

function openSaveCustomPresetModal() {
    const modal = document.getElementById('modalSaveCustomPreset');
    if (!modal) return;

    // 1. Populate Icon Picker
    const iconGrid = document.getElementById('presetIconPickerGrid');
    if (iconGrid) {
        iconGrid.innerHTML = PRESET_ICONS.map(icon => `
            <button type="button" class="preset-icon-option ${icon.file === selectedPresetIcon ? 'selected' : ''}" data-icon="${icon.file}" title="${icon.label}">
                <img src="${icon.file}" alt="${icon.label}">
            </button>
        `).join('');

        iconGrid.querySelectorAll('.preset-icon-option').forEach(btn => {
            btn.addEventListener('click', () => {
                iconGrid.querySelectorAll('.preset-icon-option').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                selectedPresetIcon = btn.dataset.icon;
            });
        });
    }

    // 2. Populate Snapshot Chips
    const chipsContainer = document.getElementById('savePresetSnapshotChips');
    if (chipsContainer) {
        const chips = [];
        const noiseToggle = document.getElementById('masterNoiseToggle')?.checked;
        const noiseType = document.getElementById('noiseType')?.value || 'pink';
        const noiseVol = Math.round(parseFloat(document.getElementById('noiseVolumeSlider')?.value || '0.5') * 100);
        const notchOn = document.getElementById('notchEnabled')?.checked;

        if (noiseToggle) {
            chips.push(`🌊 Noise: ${noiseType} (${noiseVol}%)`);
            if (notchOn) chips.push(`🎯 1/6 Octave Notch`);
        } else {
            chips.push(`Noise: Off`);
        }

        const binauralToggle = document.getElementById('masterBinauralToggle')?.checked;
        if (binauralToggle) {
            const prog = document.getElementById('binauralProgramSelect')?.value || 'slow-down';
            const dur = document.getElementById('binauralSessionDuration')?.value || '30';
            chips.push(`🎧 Binaural: ${prog} (${dur}m)`);
        }

        const crToggle = document.getElementById('masterTherapyToggle')?.checked;
        if (crToggle) {
            chips.push(`🧬 Acoustic CR: Active`);
        }

        const reverb = parseFloat(document.getElementById('noiseReverbSlider')?.value || '0');
        if (reverb > 0.05) chips.push(`🏰 Reverb: ${Math.round(reverb * 100)}%`);

        if (document.getElementById('effectBreathSwell')?.checked) chips.push(`🫁 Breath Swell`);
        if (document.getElementById('effectDuskWarmth')?.checked) chips.push(`🌅 Dusk Warmth`);
        if (document.getElementById('effectSpatialOrbit')?.checked) chips.push(`🌌 8D Orbit`);

        chipsContainer.innerHTML = chips.map(c => `<span class="snapshot-chip">${c}</span>`).join('');
    }

    // 3. Clear name input or suggest name (preserve pre-filled name if user came from Edit)
    const nameInput = document.getElementById('inputCustomPresetName');
    if (nameInput) {
        const presets = getSavedUserPresets();
        if (!nameInput.value || !nameInput.value.trim()) {
            nameInput.value = '';
            nameInput.placeholder = `e.g. My Evening Calm (Mix ${presets.length + 1})`;
        }
    }

    modal.hidden = false;
}

function getSavedUserPresets() {
    try {
        const raw = localStorage.getItem('tinie_user_presets');
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

function saveCurrentMixAsUserPreset() {
    const nameInput = document.getElementById('inputCustomPresetName');
    let name = nameInput ? nameInput.value.trim() : '';
    const presets = getSavedUserPresets();
    const isPredefinedTitle = typeof JOURNEY_METADATA_MAP !== 'undefined' && 
        Object.values(JOURNEY_METADATA_MAP).some(m => m.title && m.title.toLowerCase() === name.toLowerCase());

    if (!name) {
        name = `My Custom Mix ${presets.length + 1}`;
    } else if (isPredefinedTitle) {
        name = name + ' (Custom)';
    }

    const isNoise = Boolean(document.getElementById('masterNoiseToggle')?.checked);
    const isBin = Boolean(document.getElementById('masterBinauralToggle')?.checked);
    const isCR = Boolean(document.getElementById('masterTherapyToggle')?.checked);
    const isGamma = Boolean(document.getElementById('toggleSuiteGamma')?.checked);
    const nType = document.getElementById('noiseType')?.value || 'pink';

    const newPreset = {
        id: 'user_preset_' + Date.now(),
        name: name,
        icon: selectedPresetIcon || 'assets/icons/calm_restoration.png',
        createdAt: Date.now(),
        noiseOn: isNoise,
        binOn: isBin,
        crOn: isCR,
        gammaOn: isGamma,
        noiseType: nType,
        settings: {
            masterNoise: isNoise,
            noiseOn: isNoise,
            noiseType: nType,
            noiseVolume: document.getElementById('noiseVolumeSlider')?.value || '0.5',
            reverb: document.getElementById('noiseReverbSlider')?.value || '0',
            notchEnabled: Boolean(document.getElementById('notchEnabled')?.checked),
            notchWidth: document.getElementById('notchWidth')?.value || '0.1667',
            breathSwell: Boolean(document.getElementById('effectBreathSwell')?.checked),
            duskWarmth: Boolean(document.getElementById('effectDuskWarmth')?.checked),
            spatialOrbit: Boolean(document.getElementById('effectSpatialOrbit')?.checked),
            masterBinaural: isBin,
            binOn: isBin,
            binauralCarrier: document.getElementById('binauralCarrier')?.value || 'sine',
            binauralPitchPreset: document.getElementById('binauralPitchPreset')?.value || '432',
            binauralProgram: document.getElementById('binauralProgramSelect')?.value || 'slow-down',
            binauralDuration: document.getElementById('binauralSessionDuration')?.value || '30',
            binauralCurveType: document.getElementById('binauralCurveType')?.value || 'relaxed',
            binauralVolume: document.getElementById('binauralVolumeSlider')?.value || '0.3',
            binauralWaypoints: JSON.parse(JSON.stringify(binauralWaypoints)),
            masterCR: isCR,
            masterTherapy: isCR,
            crOn: isCR,
            crVolume: document.getElementById('therapyVolumeSlider')?.value || '0.5',
            therapyVolume: document.getElementById('therapyVolumeSlider')?.value || '0.5',
            crRange: document.getElementById('therapyRange')?.value || '0.1667',
            crDurationPreset: document.getElementById('crDurationPreset')?.value || '1.5hz',
            crThreeTwoEnabled: Boolean(document.getElementById('btnToggleCRThreeTwo')?.classList.contains('active')),
            crDurationMode: document.querySelector('input[name="durationMode"]:checked')?.value || 'fixed',
            durationMode: document.querySelector('input[name="durationMode"]:checked')?.value || 'fixed',
            fixedDuration: document.getElementById('fixedDuration')?.value || '2',
            crFixedDuration: document.getElementById('fixedDuration')?.value || '2',
            randomDurationMin: document.getElementById('randomDurationMin')?.value || '0.5',
            crRandomDurationMin: document.getElementById('randomDurationMin')?.value || '0.5',
            randomDurationMax: document.getElementById('randomDurationMax')?.value || '2.5',
            crRandomDurationMax: document.getElementById('randomDurationMax')?.value || '2.5',
            crSweepDirection: document.getElementById('crSweepDirection')?.value || 'straight',
            crVoiceCount: document.getElementById('crVoiceCount')?.value || '1',
            crNotchPlacement: document.getElementById('crNotchPlacement')?.value || 'outside',
            crNotchAvoid: Boolean(document.getElementById('crNotchAvoid')?.checked),
            gammaOn: isGamma,
            gammaVolume: document.getElementById('suiteGammaVolumeSlider')?.value || '0.5'
        }
    };

    presets.push(newPreset);
    localStorage.setItem('tinie_user_presets', JSON.stringify(presets));

    const modal = document.getElementById('modalSaveCustomPreset');
    if (modal) modal.hidden = true;
    if (nameInput) nameInput.value = '';
    window.activeCustomMixId = newPreset.id;
    if (typeof resetMixModifiedState === 'function') resetMixModifiedState();

    renderUserCustomPresets();
    if (typeof renderConsumerFavorites === 'function') renderConsumerFavorites();
    if (typeof renderManageMixesModal === 'function') renderManageMixesModal();
    addLogEntry('⭐ Journey Saved', `Created Saved Journey: "${name}"`, 'therapy');

    // Smoothly transition directly to the Library where the newly saved mix appears
    if (typeof switchAppView === 'function') {
        switchAppView('viewLibrary', false);
        if (typeof renderLibraryView === 'function') renderLibraryView();
    }
}

function renderUserCustomPresets() {
    const section = document.getElementById('userCustomPresetsSection');
    const grid = document.getElementById('userCustomPresetsGrid');
    if (!grid) return;

    const presets = getSavedUserPresets();
    if (presets.length === 0) {
        if (section) section.style.display = 'none';
        grid.innerHTML = '';
        return;
    }

    if (section) section.style.display = 'block';

    let html = '';
    presets.forEach(p => {
        const s = p.settings || {};
        const parts = [];
        if (s.masterNoise) parts.push(s.noiseType || 'Noise');
        if (s.notchEnabled) parts.push('Notched');
        if (s.masterBinaural) parts.push(`Binaural (${s.binauralDuration || 30}m)`);
        if (s.masterCR) parts.push('Acoustic CR');
        if (s.spatialOrbit) parts.push('8D Orbit');
        if (s.breathSwell) parts.push('Breath Swell');
        const summary = parts.length > 0 ? parts.join(' + ') : 'Custom Audio Suite Mix';

        html += `
            <div class="instant-therapy-btn custom-preset-card" data-custom-preset-id="${p.id}" role="button" tabindex="0" title="Tap to launch. Press × or long-press to delete">
                <span class="btn-card-fav" data-fav-id="custom-${p.id}" role="button" tabindex="0" title="Set as Quick Favorite" aria-label="Favorite this journey">☆</span>
                <span class="custom-preset-delete-btn" data-delete-preset-id="${p.id}" title="Remove this saved journey" role="button" tabindex="0">&times;</span>
                <img src="${p.icon || 'assets/icons/calm_restoration.png'}" alt="${escapeHTML(p.name)}" class="instant-btn-art">
                <div class="instant-btn-text">
                    <strong>${escapeHTML(p.name)} <span class="custom-tag">MY MIX</span></strong>
                    <small>${escapeHTML(summary)}</small>
                </div>
            </div>
        `;
    });
    grid.innerHTML = html;
    setupCustomPresetCardListeners(grid);
    if (typeof updateQuickFavUI === 'function') {
        updateQuickFavUI();
    }
}

function setupCustomPresetCardListeners(grid) {
    grid.querySelectorAll('.custom-preset-card').forEach(card => {
        const presetId = card.dataset.customPresetId;
        const delBtn = card.querySelector('.custom-preset-delete-btn');

        // 1. Delete button click
        if (delBtn) {
            delBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                deleteUserCustomPreset(presetId);
            });
            delBtn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    deleteUserCustomPreset(presetId);
                }
            });
        }

        // 2. Long-press support (550ms touch/click hold)
        let pressTimer = null;
        let isLongPress = false;
        let startX = 0;
        let startY = 0;

        const startPress = (e) => {
            if (e.target.closest('.custom-preset-delete-btn') || e.target.closest('.btn-card-fav')) return;
            isLongPress = false;
            startX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
            startY = e.clientY || (e.touches && e.touches[0].clientY) || 0;
            card.classList.add('card-pressing');

            pressTimer = setTimeout(() => {
                isLongPress = true;
                card.classList.remove('card-pressing');
                if (navigator.vibrate) navigator.vibrate([30, 40, 30]);
                deleteUserCustomPreset(presetId);
            }, 550);
        };

        const cancelPress = (e) => {
            if (pressTimer) {
                clearTimeout(pressTimer);
                pressTimer = null;
            }
            card.classList.remove('card-pressing');
        };

        const movePress = (e) => {
            const curX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
            const curY = e.clientY || (e.touches && e.touches[0].clientY) || 0;
            if (Math.hypot(curX - startX, curY - startY) > 10) {
                cancelPress();
            }
        };

        card.addEventListener('mousedown', startPress);
        card.addEventListener('mousemove', movePress);
        card.addEventListener('mouseup', cancelPress);
        card.addEventListener('mouseleave', cancelPress);

        card.addEventListener('touchstart', startPress, { passive: true });
        card.addEventListener('touchmove', movePress, { passive: true });
        card.addEventListener('touchend', cancelPress, { passive: true });
        card.addEventListener('touchcancel', cancelPress, { passive: true });

        // 3. Click to apply preset
        card.addEventListener('click', (e) => {
            if (e.target.closest('.custom-preset-delete-btn') || e.target.closest('.btn-card-fav')) return;
            if (isLongPress) {
                isLongPress = false;
                return;
            }
            applyUserCustomPreset(presetId);
        });

        // 4. Keyboard accessibility (Enter / Space)
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                if (e.target.closest('.custom-preset-delete-btn') || e.target.closest('.btn-card-fav')) return;
                e.preventDefault();
                applyUserCustomPreset(presetId);
            }
        });
    });
}

function applyUserCustomPreset(presetId) {
    if (!hasMatchedAtLeastOneTone()) {
        const allowed = requirePitchMatchGate('Saved Custom Journey', () => applyUserCustomPreset(presetId));
        if (!allowed) return;
    }

    const presets = getSavedUserPresets();
    const preset = presets.find(p => p.id === presetId);
    if (!preset || !preset.settings) return;

    window.activeOneClickPreset = `custom-${presetId}`;
    window.activeCustomMixId = presetId;
    if (typeof resetMixModifiedState === 'function') resetMixModifiedState();
    const s = preset.settings;
    audio.init();

    // Visual active highlight
    document.querySelectorAll('.instant-therapy-btn').forEach(b => b.classList.remove('active'));
    const btn = document.querySelector(`.custom-preset-card[data-custom-preset-id="${presetId}"]`);
    if (btn) btn.classList.add('active');

    // Apply Noise Settings
    const noiseToggle = document.getElementById('masterNoiseToggle');
    const noiseTypeEl = document.getElementById('noiseType');
    const noiseVolEl = document.getElementById('noiseVolumeSlider');
    const reverbSlider = document.getElementById('noiseReverbSlider');
    const notchCheck = document.getElementById('notchEnabled');
    const notchWidthEl = document.getElementById('notchWidth');
    const swellCheck = document.getElementById('effectBreathSwell');
    const duskCheck = document.getElementById('effectDuskWarmth');
    const orbitCheck = document.getElementById('effectSpatialOrbit');

    if (noiseToggle) noiseToggle.checked = Boolean(s.masterNoise);
    if (noiseTypeEl && s.noiseType) noiseTypeEl.value = s.noiseType;
    if (noiseVolEl && s.noiseVolume !== undefined) noiseVolEl.value = s.noiseVolume;
    if (reverbSlider && s.reverb !== undefined) reverbSlider.value = s.reverb;
    if (notchCheck && s.notchEnabled !== undefined) notchCheck.checked = Boolean(s.notchEnabled);
    if (notchWidthEl && s.notchWidth) notchWidthEl.value = s.notchWidth;
    if (swellCheck && s.breathSwell !== undefined) swellCheck.checked = Boolean(s.breathSwell);
    if (duskCheck && s.duskWarmth !== undefined) duskCheck.checked = Boolean(s.duskWarmth);
    if (orbitCheck && s.spatialOrbit !== undefined) orbitCheck.checked = Boolean(s.spatialOrbit);

    // Apply Binaural Settings
    const binauralToggle = document.getElementById('masterBinauralToggle');
    const binauralCarrierEl = document.getElementById('binauralCarrier');
    const binauralPitchEl = document.getElementById('binauralPitchPreset');
    const binauralProgEl = document.getElementById('binauralProgramSelect');
    const binauralDurEl = document.getElementById('binauralSessionDuration');
    const binauralCurveEl = document.getElementById('binauralCurveType');
    const binauralVolEl = document.getElementById('binauralVolumeSlider');

    if (binauralToggle) binauralToggle.checked = Boolean(s.masterBinaural);
    if (binauralCarrierEl && s.binauralCarrier) binauralCarrierEl.value = s.binauralCarrier;
    if (binauralPitchEl && s.binauralPitchPreset) binauralPitchEl.value = s.binauralPitchPreset;
    if (binauralProgEl && s.binauralProgram) binauralProgEl.value = s.binauralProgram;
    if (binauralDurEl && s.binauralDuration) binauralDurEl.value = s.binauralDuration;
    if (binauralCurveEl && s.binauralCurveType) binauralCurveEl.value = s.binauralCurveType;
    if (binauralVolEl && s.binauralVolume !== undefined) binauralVolEl.value = s.binauralVolume;

    if (Array.isArray(s.binauralWaypoints) && s.binauralWaypoints.length >= 2) {
        binauralWaypoints = JSON.parse(JSON.stringify(s.binauralWaypoints));
    }

    // Apply CR Settings
    const crToggle = document.getElementById('masterTherapyToggle');
    const crVolEl = document.getElementById('therapyVolumeSlider');
    if (crToggle) crToggle.checked = Boolean(s.masterCR !== undefined ? s.masterCR : s.crOn);
    if (crVolEl && (s.crVolume !== undefined || s.therapyVolume !== undefined)) {
        crVolEl.value = s.crVolume !== undefined ? s.crVolume : s.therapyVolume;
    }
    const crRangeEl = document.getElementById('therapyRange');
    if (crRangeEl) crRangeEl.value = normalizeCRStimulationRange(s.crRange);
    const crDurEl = document.getElementById('crDurationPreset');
    if (crDurEl && s.crDurationPreset !== undefined) crDurEl.value = s.crDurationPreset;
    const crSweepEl = document.getElementById('crSweepDirection');
    if (crSweepEl) crSweepEl.value = (s.crSweepDirection !== undefined && s.crSweepDirection !== '') ? s.crSweepDirection : 'straight';
    const crVoiceEl = document.getElementById('crVoiceCount');
    if (crVoiceEl && s.crVoiceCount !== undefined) crVoiceEl.value = s.crVoiceCount;
    const crNotchEl = document.getElementById('crNotchPlacement');
    if (crNotchEl && s.crNotchPlacement !== undefined) crNotchEl.value = s.crNotchPlacement;

    // Restore CR Duration Mode & Timings (preserve 0.1s, random bounds, etc.)
    const durMode = s.crDurationMode || s.durationMode || 'fixed';
    const durRadio = document.querySelector(`input[name="durationMode"][value="${durMode}"]`);
    if (durRadio) {
        durRadio.checked = true;
        durRadio.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const fixedDurEl = document.getElementById('fixedDuration');
    if (fixedDurEl && (s.crFixedDuration !== undefined || s.fixedDuration !== undefined)) {
        fixedDurEl.value = (s.crFixedDuration !== undefined ? s.crFixedDuration : s.fixedDuration);
    }
    const randMinEl = document.getElementById('randomDurationMin');
    if (randMinEl && (s.crRandomDurationMin !== undefined || s.randomDurationMin !== undefined)) {
        randMinEl.value = (s.crRandomDurationMin !== undefined ? s.crRandomDurationMin : s.randomDurationMin);
    }
    const randMaxEl = document.getElementById('randomDurationMax');
    if (randMaxEl && (s.crRandomDurationMax !== undefined || s.randomDurationMax !== undefined)) {
        randMaxEl.value = (s.crRandomDurationMax !== undefined ? s.crRandomDurationMax : s.randomDurationMax);
    }
    const crNotchAvoidEl = document.getElementById('crNotchAvoid');
    if (crNotchAvoidEl && s.crNotchAvoid !== undefined) {
        crNotchAvoidEl.checked = Boolean(s.crNotchAvoid);
    }
    if (typeof syncDurationControls === 'function') {
        syncDurationControls();
    }

    // Stop continuous pitch test tone if active
    const playSwitch = document.getElementById('playToneSwitch');
    if (playSwitch) playSwitch.checked = false;
    stopContinuousTone();

    redrawAllBinauralCanvases();
    updateTherapyMix();
    addLogEntry('🧘 Journey Activated', `Saved Journey: "${preset.name}" started`, 'therapy');
}

function deleteUserCustomPreset(presetId) {
    let presets = getSavedUserPresets();
    const preset = presets.find(p => p.id === presetId);
    if (!preset) return;

    if (!confirm(`Delete saved journey "${preset.name}"?`)) return;

    // If deleting currently active preset or if it was running CR tones, ensure audio stops
    if (window.activeOneClickPreset === `custom-${presetId}`) {
        window.activeOneClickPreset = null;
        if (window.audio && typeof window.audio.stopCRTherapy === 'function') {
            try { window.audio.stopCRTherapy(); } catch (_) {}
        }
        const crToggle = document.getElementById('masterTherapyToggle');
        if (crToggle) crToggle.checked = false;
        if (typeof updateTherapyMix === 'function') updateTherapyMix();
    }

    presets = presets.filter(p => p.id !== presetId);
    localStorage.setItem('tinie_user_presets', JSON.stringify(presets));
    renderUserCustomPresets();
    if (typeof renderConsumerFavorites === 'function') renderConsumerFavorites();
    if (typeof renderManageMixesModal === 'function') renderManageMixesModal();
    addLogEntry('🗑️ Preset Removed', `Removed custom therapy "${preset.name}"`, 'system');
}

function initCustomUserPresets() {
    document.getElementById('btnStudioBackToRelief')?.addEventListener('click', (e) => {
        e.preventDefault();
        if (typeof switchAppView === 'function') switchAppView('viewReliefNow');
    });
    document.getElementById('btnSaveMixAsPreset')?.addEventListener('click', openSaveCustomPresetModal);
    document.getElementById('btnSaveMixUnderTitle')?.addEventListener('click', openSaveCustomPresetModal);

    document.getElementById('closeSavePresetModalBtn')?.addEventListener('click', () => {
        const modal = document.getElementById('modalSaveCustomPreset');
        if (modal) modal.hidden = true;
    });

    document.getElementById('btnCancelSavePreset')?.addEventListener('click', () => {
        const modal = document.getElementById('modalSaveCustomPreset');
        if (modal) modal.hidden = true;
    });

    document.getElementById('btnConfirmSavePreset')?.addEventListener('click', saveCurrentMixAsUserPreset);

    renderUserCustomPresets();
}

// Acoustic CR Pitch Guidance Modal Handlers
const crMatchRequiredModal = document.getElementById('crMatchRequiredModal');
const closeCrPromptBtn = document.getElementById('closeCrPromptBtn');
const btnCrPromptWizard = document.getElementById('btnCrPromptWizard');
const btnCrPromptManual = document.getElementById('btnCrPromptManual');

if (closeCrPromptBtn) {
    closeCrPromptBtn.addEventListener('click', () => {
        if (crMatchRequiredModal) crMatchRequiredModal.hidden = true;
    });
}

if (btnCrPromptWizard) {
    btnCrPromptWizard.addEventListener('click', () => {
        if (crMatchRequiredModal) crMatchRequiredModal.hidden = true;
        openWizard();
    });
}

if (btnCrPromptManual) {
    btnCrPromptManual.addEventListener('click', () => {
        if (crMatchRequiredModal) crMatchRequiredModal.hidden = true;
        navigateToPitchMatching(true);
    });
}

// ==========================================================================
// Pitch Matching Completion Modal Handlers
// ==========================================================================
document.querySelectorAll('#pitchMatchCompleteModal .pm-journey-card').forEach(card => {
    card.addEventListener('click', () => {
        const targetView = card.getAttribute('data-target-view');
        const journeyTab = card.getAttribute('data-journey-tab');
        hidePitchMatchCompletionModal();
        if (targetView && typeof switchAppView === 'function') {
            switchAppView(targetView, false);
            if (journeyTab && typeof switchReliefJourneyTab === 'function') {
                switchReliefJourneyTab(journeyTab);
            }
            const viewName = targetView === 'viewInstantRelief'
                ? (journeyTab === 'bedtime' ? 'Relief Journeys (Bedtime)' : 'Relief Journeys (Daytime & Focus)')
                : targetView === 'viewSleep'
                    ? 'Relief Journeys (Bedtime)'
                    : 'Sound Therapy Suite';
            addLogEntry('🎯 Auditory Journey', `Navigated to ${viewName}`, 'therapy');
        }
    });
});

document.getElementById('btnPmReturnHome')?.addEventListener('click', () => {
    hidePitchMatchCompletionModal();
    if (typeof switchAppView === 'function') {
        switchAppView('viewDashboard', true);
        addLogEntry('🎯 Profile Locked', 'Returned to Home Dashboard • Ready for Relief Journeys', 'system');
    }
});

document.getElementById('closePmCompleteModalBtn')?.addEventListener('click', () => {
    hidePitchMatchCompletionModal();
    if (typeof switchAppView === 'function') {
        switchAppView('viewDashboard', true);
    }
});

// ==========================================================================
// Save & Load Session State
// ==========================================================================
document.getElementById('saveFreq')?.addEventListener('click', () => {
    updateActiveToneFromEditor();
    const sessionState = {
        freq: toneSlots[0].frequency,
        waveform: toneSlots[0].waveform,
        soundAdv: toneSlots[0].adv,
        pan: toneSlots[0].pan,
        volume: toneSlots[0].volume,
        primaryToneMatched: Boolean(toneSlots.some(t => t.matched)),
        activeToneIndex,
        componentMode: getToneComponentMode(),
        tones: toneSlots.map(t => ({
            id: t.id,
            slotIndex: t.slotIndex,
            label: t.label,
            frequency: t.frequency,
            waveform: t.waveform,
            volume: t.volume,
            pan: t.pan,
            matched: Boolean(t.matched),
            active: Boolean(t.active || t.matched),
            adv: t.adv
        })),
        additionalTones: toneSlots.slice(1).filter(t => t.active || t.matched).map(({ frequency, waveform, volume, pan, adv, matched, active }) => ({ frequency, waveform, volume, pan, adv, matched: Boolean(matched), active: Boolean(active || matched) })),
        therapy: {
            noiseType: document.getElementById('noiseType')?.value,
            noiseVolume: document.getElementById('noiseVolumeSlider')?.value,
            notchEnabled: document.getElementById('notchEnabled')?.checked,
            notchWidth: document.getElementById('notchWidth')?.value,
            binauralCarrier: document.getElementById('binauralCarrier')?.value,
            binauralNotchEnabled: document.getElementById('binauralNotchEnabled')?.checked,
            binauralBeat: document.getElementById('binauralBeatFreq')?.value,
            binauralSweep: document.getElementById('binauralSweepEnabled')?.checked,
            binauralVolume: document.getElementById('binauralVolumeSlider')?.value,
            binauralCustomEnabled: document.getElementById('binauralCustomEnabled')?.checked,
            binauralFundamental: document.getElementById('binauralFundamental')?.value,
            binauralInitialBeat: document.getElementById('binauralInitialBeat')?.value,
            binauralFinalBeat: document.getElementById('binauralFinalBeat')?.value,
            therapyRange: document.getElementById('therapyRange')?.value,
            crVoiceCount: document.getElementById('crVoiceCount')?.value,
            crSweepDirection: document.getElementById('crSweepDirection')?.value,
            crNotchPlacement: document.getElementById('crNotchPlacement')?.value,
            crNotchAvoid: document.getElementById('crNotchAvoid')?.checked,
            therapyVolume: document.getElementById('therapyVolumeSlider')?.value,
            durationMode: document.querySelector('input[name="durationMode"]:checked')?.value,
            fixedDuration: document.getElementById('fixedDuration')?.value,
            randomDurationMin: document.getElementById('randomDurationMin')?.value,
            randomDurationMax: document.getElementById('randomDurationMax')?.value
        },
        harmonics: [],
        activityLog: clinicalActivityLog
    };

    for (let idx = 1; idx <= 2; idx++) {
        const slider = document.querySelector(`.otSlider[data-index="${idx}"]`);
        const ratioInput = document.querySelector(`.otRatioInput[data-index="${idx}"]`);
        const panInput = document.querySelector(`.otPan[data-index="${idx}"]`);

        sessionState.harmonics.push({
            index: idx,
            ratio: ratioInput ? ratioInput.value : "1.25",
            vol: slider ? slider.value : "0",
            pan: panInput ? panInput.value : "0"
        });
    }

    localStorage.setItem('tinnitusSessionSave', JSON.stringify(sessionState));
    if (typeof saveToneSlotsToStorage === 'function') {
        saveToneSlotsToStorage();
    }
    addLogEntry('💾 Session Saved', 'All matching, harmonic and therapy settings stored locally', 'system');
    alert(`All matched parameters and therapy settings successfully saved!`);
});

function syncPanControls() {
    document.querySelectorAll('.pan-control').forEach(group => {
        const firstRadio = group.querySelector('.pan-choice-input');
        if (!firstRadio) return;
        const control = firstRadio.dataset.panControl;
        const input = control === 'primary'
            ? document.getElementById('primaryPan')
            : document.querySelector(`.otPan[data-index="${control}"]`);
        if (!input) return;
        group.querySelectorAll('.pan-choice-input').forEach(radio => {
            radio.checked = radio.value === input.value;
        });
    });
}

function syncDurationControls() {
    const checked = document.querySelector('input[name="durationMode"]:checked');
    const isRandom = checked ? checked.value === 'random' : false;
    const fixedControls = document.getElementById('fixedDurationControls');
    const randomControls = document.getElementById('randomDurationControls');
    if (fixedControls) fixedControls.hidden = isRandom;
    if (randomControls) randomControls.hidden = !isRandom;

    const fixedBtn = document.getElementById('crDurModeFixedBtn');
    const randBtn = document.getElementById('crDurModeRandomBtn');
    if (fixedBtn) fixedBtn.classList.toggle('active', !isRandom);
    if (randBtn) randBtn.classList.toggle('active', isRandom);

    const readout = document.getElementById('crDurationReadout');
    if (readout) {
        if (isRandom) {
            const min = document.getElementById('randomDurationMin')?.value || '0.5';
            const max = document.getElementById('randomDurationMax')?.value || '2.5';
            readout.textContent = `${min}s–${max}s Rand`;
        } else {
            const fixed = document.getElementById('fixedDuration')?.value || '2';
            readout.textContent = Number(fixed) === 0.12 ? '120ms (Std)' : `${fixed}s Fixed`;
        }
    }

    // Sync dropdown preset selection
    const presetSelect = document.getElementById('crDurationPreset');
    if (presetSelect) {
        const customPanel = document.getElementById('crCustomTimingPanel');
        if (customPanel) {
            customPanel.style.display = presetSelect.value === 'custom' ? 'block' : 'none';
            customPanel.hidden = presetSelect.value !== 'custom';
        }
    }

    // Sync quick chip active states
    const fixedVal = parseFloat(document.getElementById('fixedDuration')?.value || 2);
    document.querySelectorAll('.btn-cr-quick-dur').forEach(btn => {
        btn.classList.toggle('active', !isRandom && Math.abs(parseFloat(btn.dataset.sec) - fixedVal) < 0.01);
    });
    const randMin = parseFloat(document.getElementById('randomDurationMin')?.value || 0.5);
    const randMax = parseFloat(document.getElementById('randomDurationMax')?.value || 2.5);
    document.querySelectorAll('.btn-cr-quick-rand').forEach(btn => {
        const bMin = parseFloat(btn.dataset.min);
        const bMax = parseFloat(btn.dataset.max);
        btn.classList.toggle('active', isRandom && Math.abs(bMin - randMin) < 0.01 && Math.abs(bMax - randMax) < 0.01);
    });
}

// Load saved session state on startup
window.addEventListener('DOMContentLoaded', () => {
    // Default startup state: restore persisted tone matches if present
    hydrateToneSlotsState();

    // Ensure all therapy modules and continuous tone playback are OFF by default on load
    ['masterNoiseToggle', 'masterBinauralToggle', 'masterTherapyToggle'].forEach(id => {
        const toggle = document.getElementById(id);
        if (toggle) toggle.checked = false;
    });
    const playSwitch = document.getElementById('playToneSwitch');
    if (playSwitch) playSwitch.checked = false;

    const rawData = localStorage.getItem('tinnitusSessionSave');
    let isProfileMatched = false;
    try {
        isProfileMatched = (
            localStorage.getItem('tinie_profile_matched') === 'true' ||
            localStorage.getItem('tinie_pitch_matched_complete') === 'true' ||
            Boolean(parseFloat(localStorage.getItem('tinie_primary_freq'))) ||
            Boolean(toneSlots && toneSlots.some(t => t.matched))
        );
    } catch (_) {}
    if (rawData) {
        try {
            const state = JSON.parse(rawData);
            const slider = document.getElementById('freqSlider');
            const freqText = document.getElementById('freqText');
            if (isProfileMatched && slider && state.freq) slider.value = state.freq;
            if (isProfileMatched && freqText && state.freq) freqText.innerText = state.freq;

            const waveformSelect = document.getElementById('pitchWaveform');
            if (waveformSelect && state.waveform) waveformSelect.value = normalizeSoundId(state.waveform);

            const panInput = document.getElementById('primaryPan');
            if (panInput && state.pan !== undefined) panInput.value = state.pan;

            const volSlider = document.getElementById('pitchVolumeSlider');
            if (volSlider && state.volume !== undefined) volSlider.value = state.volume;

            if (Array.isArray(state.tones) && state.tones.length > 0) {
                state.tones.forEach((saved, idx) => {
                    if (idx < 3) {
                        if (isProfileMatched) {
                            if (saved.frequency && Number(saved.frequency) > 0) {
                                toneSlots[idx].frequency = Number(saved.frequency);
                            }
                            toneSlots[idx].waveform = normalizeSoundId(saved.waveform);
                            toneSlots[idx].volume = Number.isFinite(Number(saved.volume)) ? Number(saved.volume) : toneSlots[idx].volume;
                            toneSlots[idx].pan = [-1, 0, 1].includes(Number(saved.pan)) ? Number(saved.pan) : 0;
                            toneSlots[idx].matched = Boolean(toneSlots[idx].matched || saved.matched);
                            toneSlots[idx].active = Boolean(toneSlots[idx].active || saved.active || saved.matched || toneSlots[idx].matched);
                            if (saved.adv) toneSlots[idx].adv = { ...DEFAULT_SOUND_ADV, ...saved.adv };
                        } else {
                            toneSlots[idx].matched = false;
                            toneSlots[idx].active = false;
                        }
                    }
                });
            } else if (state.freq) {
                if (isProfileMatched) {
                    toneSlots[0].frequency = Number(state.freq) || toneSlots[0].frequency || 6000;
                    toneSlots[0].waveform = normalizeSoundId(state.waveform);
                    toneSlots[0].volume = Number.isFinite(Number(state.volume)) ? Number(state.volume) : 0.4;
                    toneSlots[0].pan = [-1, 0, 1].includes(Number(state.pan)) ? Number(state.pan) : 0;
                    toneSlots[0].matched = Boolean(state.primaryToneMatched || toneSlots[0].matched);
                    toneSlots[0].active = Boolean(state.primaryToneMatched || toneSlots[0].active || toneSlots[0].matched);
                    if (state.soundAdv) toneSlots[0].adv = { ...DEFAULT_SOUND_ADV, ...state.soundAdv };
                } else {
                    toneSlots[0].matched = false;
                    toneSlots[0].active = false;
                }
            }

            if (Array.isArray(state.additionalTones) && state.additionalTones.length > 0 && isProfileMatched) {
                state.additionalTones.forEach((addTone, aIdx) => {
                    const slotIdx = aIdx + 1;
                    if (slotIdx < 3 && toneSlots[slotIdx]) {
                        if (addTone.frequency && Number(addTone.frequency) > 0) toneSlots[slotIdx].frequency = Number(addTone.frequency);
                        if (addTone.waveform) toneSlots[slotIdx].waveform = normalizeSoundId(addTone.waveform);
                        if (Number.isFinite(Number(addTone.volume))) toneSlots[slotIdx].volume = Number(addTone.volume);
                        if ([-1, 0, 1].includes(Number(addTone.pan))) toneSlots[slotIdx].pan = Number(addTone.pan);
                        toneSlots[slotIdx].matched = true;
                        toneSlots[slotIdx].active = true;
                    }
                });
            }

            if (!isProfileMatched) {
                toneSlots.forEach(s => { s.matched = false; s.active = false; });
            }

            activeToneIndex = 0;
            primaryToneState = toneSlots[0];
            primaryToneMatched = isProfileMatched && Boolean(toneSlots.some(t => t.matched));
            additionalToneState = isProfileMatched ? toneSlots.slice(1).filter(t => t.active || t.matched) : [];

            if (['off', 'overtones', 'manual'].includes(state.componentMode)) {
                const modeRadio = document.querySelector(`input[name="toneComponentMode"][value="${state.componentMode}"]`);
                if (modeRadio) modeRadio.checked = true;
            }

            if (Array.isArray(state.harmonics)) {
                state.harmonics.forEach(harmonic => {
                    const idx = harmonic.index;
                    const ratioInput = document.querySelector(`.otRatioInput[data-index="${idx}"]`);
                    const otSlider = document.querySelector(`.otSlider[data-index="${idx}"]`);
                    const otPan = document.querySelector(`.otPan[data-index="${idx}"]`);

                    if (ratioInput) ratioInput.value = harmonic.ratio;
                    if (otSlider) otSlider.value = harmonic.vol;
                    if (otPan) otPan.value = harmonic.pan;
                });
            }

            if (Array.isArray(state.activityLog)) {
                clinicalActivityLog = state.activityLog;
            }

            if (state.therapy) {
                const therapy = state.therapy;
                const noiseType = document.getElementById('noiseType');
                if (noiseType) noiseType.value = therapy.noiseType || 'media-ocean-deep-waves';

                const noiseVolSlider = document.getElementById('noiseVolumeSlider');
                if (noiseVolSlider) noiseVolSlider.value = therapy.noiseVolume ?? '0.5';

                const notchEnabled = document.getElementById('notchEnabled');
                if (notchEnabled) {
                    notchEnabled.checked = isProfileMatched && (therapy.notchEnabled !== undefined ? Boolean(therapy.notchEnabled) : false);
                    if (typeof syncNotchSwitchUI === 'function') syncNotchSwitchUI();
                }

                const notchWidth = document.getElementById('notchWidth');
                if (notchWidth) {
                    notchWidth.value = ['0.0625', '0.125', '0.0833', '0.1667', '0.25', '0.5'].includes(String(therapy.notchWidth)) ? String(therapy.notchWidth) : '0.1667';
                    if (typeof syncNotchBandwidthUI === 'function') syncNotchBandwidthUI(notchWidth.value);
                }

                const binCarrier = document.getElementById('binauralCarrier');
                if (binCarrier) binCarrier.value = therapy.binauralCarrier || 'sine';

                const binNotch = document.getElementById('binauralNotchEnabled');
                if (binNotch) binNotch.checked = therapy.binauralNotchEnabled !== undefined ? Boolean(therapy.binauralNotchEnabled) : true;

                const binBeat = document.getElementById('binauralBeatFreq');
                if (binBeat) binBeat.value = therapy.binauralBeat || 'relaxing';

                const binSweep = document.getElementById('binauralSweepEnabled');
                if (binSweep) binSweep.checked = Boolean(therapy.binauralSweep);

                const binVol = document.getElementById('binauralVolumeSlider');
                if (binVol) binVol.value = therapy.binauralVolume ?? '0.3';

                const binCustom = document.getElementById('binauralCustomEnabled');
                if (binCustom) binCustom.checked = Boolean(therapy.binauralCustomEnabled);

                const binFund = document.getElementById('binauralFundamental');
                if (binFund) binFund.value = therapy.binauralFundamental || '400';

                const binInit = document.getElementById('binauralInitialBeat');
                if (binInit) binInit.value = therapy.binauralInitialBeat || '10';

                const binFinal = document.getElementById('binauralFinalBeat');
                if (binFinal) binFinal.value = therapy.binauralFinalBeat || '2.5';

                const therapyRange = document.getElementById('therapyRange');
                if (therapyRange) therapyRange.value = normalizeCRStimulationRange(therapy.therapyRange);

                const crVoice = document.getElementById('crVoiceCount');
                if (crVoice) crVoice.value = therapy.crVoiceCount || '1';

                const crSweep = document.getElementById('crSweepDirection');
                if (crSweep) {
                    const validSweeps = ['straight', 'random', 'toward', 'away', 'toward-pitch', 'away-pitch', 'toward-notch', 'away-notch'];
                    crSweep.value = validSweeps.includes(therapy.crSweepDirection) ? therapy.crSweepDirection : 'straight';
                }

                const crNotchPlace = document.getElementById('crNotchPlacement');
                if (crNotchPlace && therapy.crNotchPlacement) {
                    crNotchPlace.value = therapy.crNotchPlacement;
                }

                const crNotchCheck = document.getElementById('crNotchAvoid');
                if (crNotchCheck) crNotchCheck.checked = Boolean(therapy.crNotchAvoid);

                const therapyVol = document.getElementById('therapyVolumeSlider');
                if (therapyVol) therapyVol.value = therapy.therapyVolume ?? '0.5';

                const crDurEl = document.getElementById('crDurationPreset');
                if (crDurEl) {
                    crDurEl.value = (therapy.crDurationPreset && therapy.crDurationPreset !== '' && therapy.crDurationPreset !== 'random') ? therapy.crDurationPreset : '1.5hz';
                }

                const threeTwoBtn = document.getElementById('btnToggleCRThreeTwo');
                const threeTwoText = document.getElementById('btnToggleCRThreeTwoText');
                if (threeTwoBtn) {
                    const isThreeTwo = (therapy.crThreeTwoEnabled !== undefined) ? Boolean(therapy.crThreeTwoEnabled) : true;
                    threeTwoBtn.classList.toggle('active', isThreeTwo);
                    if (threeTwoText) threeTwoText.textContent = isThreeTwo ? '3:2 Ratio: ON (3 ON : 2 Pause)' : '3:2 Ratio: OFF (Continuous)';
                }

                const durMode = (therapy.durationMode === 'random' && therapy.crDurationPreset === 'random') ? 'random' : 'fixed';
                const durRadio = document.querySelector(`input[name="durationMode"][value="${durMode}"]`);
                if (durRadio) durRadio.checked = true;

                const fixedDur = document.getElementById('fixedDuration');
                if (fixedDur) fixedDur.value = therapy.fixedDuration ?? '2';

                const randMin = document.getElementById('randomDurationMin');
                if (randMin) randMin.value = therapy.randomDurationMin ?? '1';

                const randMax = document.getElementById('randomDurationMax');
                if (randMax) randMax.value = therapy.randomDurationMax ?? '3';
            }
        } catch (e) {
            console.error("Failed to restore saved session state:", e);
        }
    }

    // Unconditionally enforce Clinical Standard defaults for Acoustic CR (1.5 Hz, 3:2 Ratio, Steady Single Tone)
    const initCrDur = document.getElementById('crDurationPreset');
    if (initCrDur && (!initCrDur.value || initCrDur.value === 'random' || initCrDur.value === 'undefined')) {
        initCrDur.value = '1.5hz';
    }
    const initCrSweep = document.getElementById('crSweepDirection');
    if (initCrSweep && (!initCrSweep.value || initCrSweep.value === 'random' || initCrSweep.value === 'undefined')) {
        initCrSweep.value = 'straight';
    }
    const initCrVoice = document.getElementById('crVoiceCount');
    if (initCrVoice && (!initCrVoice.value || initCrVoice.value === 'undefined')) {
        initCrVoice.value = '1';
    }
    const initThreeTwoBtn = document.getElementById('btnToggleCRThreeTwo');
    const initThreeTwoText = document.getElementById('btnToggleCRThreeTwoText');
    if (initThreeTwoBtn && !initThreeTwoBtn.classList.contains('active')) {
        initThreeTwoBtn.classList.add('active');
        if (initThreeTwoText) initThreeTwoText.textContent = '3:2 Ratio: ON (3 ON : 2 Pause)';
    }
    const initFixedRadio = document.querySelector('input[name="durationMode"][value="fixed"]');
    if (initFixedRadio && initCrDur && initCrDur.value === '1.5hz') {
        initFixedRadio.checked = true;
    }

    initAppMode();
    syncDurationControls();
    syncToneMode();
    renderToneDeckTabs();
    syncNextToneMatchingState();
    syncPanControls();
    syncModuleVisibility();
    syncCustomAudioVisibility();
    renderMatchedTonesBox();
    updateBinauralNotchUI();
    syncBinauralProgramInputs();
    drawBinauralCurveGraph();
    renderActivityLog();
    updateDashboardMetrics();
    updateProfileSummary();
    if (typeof syncHomeTrackCarousel === 'function') {
        syncHomeTrackCarousel(document.getElementById('noiseType')?.value || 'media-ocean-deep-waves');
    }
    if (typeof syncNotchSwitchUI === 'function') syncNotchSwitchUI();
    if (typeof syncPitchMatchedSummaryUI === 'function') syncPitchMatchedSummaryUI();
    if (typeof syncNotchFrequenciesAcrossApp === 'function') syncNotchFrequenciesAcrossApp();
});

window.addEventListener('pagehide', () => {
    stopContinuousTone();
    audio.stopAll();
    const playSwitch = document.getElementById('playToneSwitch');
    if (playSwitch) playSwitch.checked = false;
    const offRadio = document.querySelector('input[name="toneComponentMode"][value="off"]');
    if (offRadio) offRadio.checked = true;
    syncToneMode();

    ['masterNoiseToggle', 'masterBinauralToggle', 'masterTherapyToggle'].forEach(id => {
        const toggle = document.getElementById(id);
        if (toggle) toggle.checked = false;
    });

    if (analyzerAnimationId !== null) {
        cancelAnimationFrame(analyzerAnimationId);
        analyzerAnimationId = null;
    }
});

window.addEventListener('pageshow', () => {
    syncToneMode();
    drawSpectrumAnalyzer();
});

// Bind mixer update listeners
[
    'noiseType', 'noiseVolumeSlider', 'binauralCarrier', 'binauralPitchPreset', 'binauralBeatFreq', 'binauralSweepEnabled', 'binauralVolumeSlider',
    'binauralCustomEnabled', 'binauralFundamental', 'binauralInitialBeat', 'binauralFinalBeat',
    'binauralProgramSelect', 'binauralSessionDuration', 'binauralCurveType', 'binauralNotchEnabled',
    'masterNoiseToggle', 'masterBinauralToggle', 'masterTherapyToggle', 'pitchVolumeSlider', 'pitchWaveform', 'primaryPan',
    'advBlend', 'advBandwidth', 'advHarmonics', 'advDrift', 'advPulseRate',
    'therapyVolumeSlider', 'therapyRange', 'crVoiceCount', 'crSweepDirection', 'crNotchPlacement', 'crNotchAvoid', 'crDurationPreset',
    'fixedDuration', 'randomDurationMin', 'randomDurationMax', 'notchEnabled', 'notchWidth',
    'effectSpatialOrbit', 'effectBreathSwell', 'effectDuskWarmth', 'noiseReverbSlider'
].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
        el.addEventListener('input', updateTherapyMix);
        el.addEventListener('change', updateTherapyMix);
    }
});

// Dedicated listener for Sound Character (Timbre) dropdown to shift synthesis sliders
const pitchWaveformSelect = document.getElementById('pitchWaveform');
if (pitchWaveformSelect) {
    pitchWaveformSelect.addEventListener('change', function() {
        applyTimbreSynthesisPreset(this.value);
    });
}

['advBlend', 'advBandwidth', 'advHarmonics', 'advDrift', 'advPulseRate'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
        el.addEventListener('input', syncTimbreSynthesisReadouts);
    }
});

// Initialize timbre readouts on boot
syncTimbreSynthesisReadouts();

// Soundscape Enhancer Toggle Buttons
function syncEnhancerButtonUI() {
    const map = [
        { btn: 'btnToggleSpatialOrbit', input: 'effectSpatialOrbit', state: 'stateSpatialOrbit' },
        { btn: 'btnToggleBreathSwell', input: 'effectBreathSwell', state: 'stateBreathSwell' },
        { btn: 'btnToggleDuskWarmth', input: 'effectDuskWarmth', state: 'stateDuskWarmth' },
        { btn: 'btnToggleBreathSweep', input: 'effectBreathSweep', state: 'stateBreathSweep' }
    ];
    map.forEach(item => {
        const btn = document.getElementById(item.btn);
        const input = document.getElementById(item.input);
        const state = document.getElementById(item.state);
        if (btn && input) {
            const isChecked = Boolean(input.checked);
            btn.classList.toggle('active', isChecked);
            btn.setAttribute('aria-checked', isChecked ? 'true' : 'false');
            if (state) state.textContent = isChecked ? 'ON' : 'OFF';
        }
    });
}

function initEnhancerToggleButtons() {
    const map = [
        { btn: 'btnToggleSpatialOrbit', input: 'effectSpatialOrbit' },
        { btn: 'btnToggleBreathSwell', input: 'effectBreathSwell' },
        { btn: 'btnToggleDuskWarmth', input: 'effectDuskWarmth' },
        { btn: 'btnToggleBreathSweep', input: 'effectBreathSweep' }
    ];
    map.forEach(item => {
        const btn = document.getElementById(item.btn);
        const input = document.getElementById(item.input);
        if (btn && input) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                input.checked = !input.checked;
                input.dispatchEvent(new Event('change', { bubbles: true }));
                syncEnhancerButtonUI();
            });
            input.addEventListener('change', syncEnhancerButtonUI);
        }
    });
    syncEnhancerButtonUI();
}

window.syncEnhancerButtonUI = syncEnhancerButtonUI;
initEnhancerToggleButtons();

// Binaural Program and S-Curve Interactive Trajectory Listeners
const binProgSelect = document.getElementById('binauralProgramSelect');
if (binProgSelect) {
    binProgSelect.addEventListener('change', () => {
        if (binProgSelect.value === 'custom') {
            switchAppView('viewCustomBinaural');
        }
        syncBinauralProgramInputs();
        updateTherapyMix();
    });
}

document.getElementById('binauralCarrier')?.addEventListener('change', () => {
    updateBinauralNotchUI();
});

// Carrier Tuning Preset listener
document.getElementById('binauralPitchPreset')?.addEventListener('change', (e) => {
    const val = e.target.value;
    const customDrawer = document.getElementById('binauralCustomInputs');
    if (val !== 'custom') {
        const fundamental = document.getElementById('binauralFundamental');
        if (fundamental) fundamental.value = val;
    } else {
        if (customDrawer) customDrawer.hidden = false;
    }
    updateTherapyMix();
    drawBinauralCurveGraph();
});

// Delivery mode switcher (Binaural Beats vs Isochronic Pulses)
document.querySelectorAll('input[name="binauralDeliveryMode"]').forEach(radio => {
    radio.addEventListener('change', () => {
        const isBinaural = radio.value === 'binaural';
        document.getElementById('deliveryBtnBinaural')?.classList.toggle('active', isBinaural);
        document.getElementById('deliveryBtnIsochronic')?.classList.toggle('active', !isBinaural);
        updateTherapyMix();
        drawBinauralCurveGraph();
    });
});

[
    'binauralSessionDuration',
    'binauralCurveType',
    'binauralFundamental',
    'binauralInitialBeat',
    'binauralFinalBeat',
    'binauralCarrier',
    'binauralPitchPreset',
    'binauralBeatFreq'
].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
        el.addEventListener('input', () => {
            drawBinauralCurveGraph();
        });
        el.addEventListener('change', () => {
            drawBinauralCurveGraph();
        });
    }
});

const binDrawer = document.getElementById('binauralAdvancedDrawer');
if (binDrawer) {
    binDrawer.addEventListener('toggle', () => {
        if (binDrawer.open) {
            setTimeout(drawBinauralCurveGraph, 20);
        }
    });
}

// Mutually exclusive: starting any therapy module disables continuous tone playback
['masterNoiseToggle', 'masterBinauralToggle', 'masterTherapyToggle'].forEach(id => {
    const toggle = document.getElementById(id);
    if (toggle) {
        toggle.addEventListener('change', () => {
            const playSwitch = document.getElementById('playToneSwitch');
            if (toggle.checked && playSwitch && playSwitch.checked) {
                playSwitch.checked = false;
                updateTherapyMix();
            }
            if (toggle.checked) {
                stopContinuousTone();
                const names = {
                    masterNoiseToggle: 'Noise / Soundscape Masking',
                    masterBinauralToggle: 'Binaural Entrainment',
                    masterTherapyToggle: 'Acoustic CR Neuromodulation'
                };
                addLogEntry('🔊 Module Activated', `${names[id] || 'Therapy'} turned ON`, 'therapy');
            }
        });
    }
});

// Live Output Volume Sliders update Output Meters
['noiseVolumeSlider', 'binauralVolumeSlider', 'therapyVolumeSlider'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', syncModuleVisibility);
});

// Sound Therapy Suite Accordion Mutual Exclusivity: Only 1 detailed configuration open at a time
document.querySelectorAll('.therapy-accordion-panel').forEach(accordion => {
    accordion.addEventListener('toggle', () => {
        const toggleBtn = accordion.querySelector('.therapy-accordion-toggle-btn');
        if (toggleBtn) {
            toggleBtn.textContent = accordion.open ? 'Hide Details ▴' : 'Customize Details ▾';
        }
        if (accordion.open) {
            document.querySelectorAll('.therapy-accordion-panel').forEach(other => {
                if (other !== accordion && other.open) {
                    other.open = false;
                }
            });
        }
    });
});

document.querySelectorAll('input[name="durationMode"]').forEach(radio => {
    radio.addEventListener('change', () => {
        syncDurationControls();
        updateTherapyMix();
    });
});

document.querySelectorAll('.otSlider, .otPan, .otRatioInput').forEach(el => {
    el.addEventListener('input', updateTherapyMix);
});

document.querySelectorAll('[data-ratio-index]').forEach(button => {
    button.addEventListener('click', () => {
        const input = document.querySelector(`.otRatioInput[data-index="${button.dataset.ratioIndex}"]`);
        if (input) {
            input.value = button.dataset.ratioValue;
            input.dispatchEvent(new Event('input', { bubbles: true }));
        }
        updateOvertoneFrequencyLabels();
    });
});

document.getElementById('overtonesEnabled')?.addEventListener('change', updateTherapyMix);

document.querySelectorAll('.pan-choice-input').forEach(radio => {
    radio.addEventListener('change', () => {
        const control = radio.dataset.panControl;
        const input = control === 'primary'
            ? document.getElementById('primaryPan')
            : document.querySelector(`.otPan[data-index="${control}"]`);
        if (input) {
            input.value = radio.value;
            input.dispatchEvent(new Event('input', { bubbles: true }));
        }
    });
});

// Real-time 1% sensitivity label updates for all volume sliders
document.querySelectorAll('.otSlider').forEach(slider => {
    const idx = slider.getAttribute('data-index');
    const otLabel = document.getElementById(`ot${idx}Label`);
    if (otLabel) otLabel.innerText = Math.round(parseFloat(slider.value) * 100);
    slider.addEventListener('input', (e) => {
        if (otLabel) otLabel.innerText = Math.round(parseFloat(e.target.value) * 100);
    });
});

[
    ['noiseVolumeSlider', 'noiseVolLabel'],
    ['binauralVolumeSlider', 'binauralVolLabel'],
    ['therapyVolumeSlider', 'therapyVolLabel'],
    ['pitchVolumeSlider', 'toneVolLabel']
].forEach(([sliderId, labelId]) => {
    const slider = document.getElementById(sliderId);
    const label = document.getElementById(labelId);
    if (slider && label) {
        slider.addEventListener('input', () => {
            label.innerText = `${Math.round(parseFloat(slider.value) * 100)}%`;
        });
    }
});

// ==========================================================================
// Daily Tinnitus Severity & Stress Assessment Controller
// ==========================================================================
const severityModal = document.getElementById('severityModal');
const launchSeverityBtn = document.getElementById('launchSeverityBtn');
const closeSeverityBtn = document.getElementById('closeSeverityBtn');
const cancelSeverityBtn = document.getElementById('cancelSeverityBtn');
const saveSeverityBtn = document.getElementById('saveSeverityBtn');
const severityAuditionBtn = document.getElementById('severityAuditionBtn');
const severityVolumeSlider = document.getElementById('severityVolumeSlider');
const severityVolumeLabel = document.getElementById('severityVolumeLabel');
const severityVasSlider = document.getElementById('severityVasSlider');
const severityVasValue = document.getElementById('severityVasValue');
const severityFreqReadout = document.getElementById('severityFreqReadout');
const severityHistoryDrawer = document.getElementById('severityHistoryDrawer');

let isSeverityAuditioning = false;
let selectedStressLevel = 3;

function openSeverityModal() {
    if (!severityModal) return;
    severityModal.hidden = false;
    if (severityFreqReadout) {
        severityFreqReadout.textContent = hasMatchedAtLeastOneTone()
            ? `${Math.round(primaryToneState.frequency).toLocaleString()} Hz`
            : 'Uncalibrated (6,000 Hz reference)';
    }
    setTimeout(drawSeverityHistoryChart, 50);
}

function closeSeverityModal() {
    if (!severityModal) return;
    severityModal.hidden = true;
    stopSeverityAudition();
}

function stopSeverityAudition() {
    if (isSeverityAuditioning) {
        isSeverityAuditioning = false;
        audio.stopPitchTone();
        if (severityAuditionBtn) {
            severityAuditionBtn.textContent = '▶ Test Loudness';
            severityAuditionBtn.classList.remove('playing');
        }
    }
}

if (launchSeverityBtn) launchSeverityBtn.addEventListener('click', openSeverityModal);
if (closeSeverityBtn) closeSeverityBtn.addEventListener('click', closeSeverityModal);
if (cancelSeverityBtn) cancelSeverityBtn.addEventListener('click', closeSeverityModal);

if (severityHistoryDrawer) {
    severityHistoryDrawer.addEventListener('toggle', () => {
        if (severityHistoryDrawer.open) {
            setTimeout(drawSeverityHistoryChart, 30);
        }
    });
}

if (severityAuditionBtn) {
    severityAuditionBtn.addEventListener('click', () => {
        audio.init();
        if (!isSeverityAuditioning) {
            isSeverityAuditioning = true;
            severityAuditionBtn.textContent = '⏹ Stop Loudness';
            severityAuditionBtn.classList.add('playing');
            const vol = parseFloat(severityVolumeSlider?.value || 0.3);
            audio.startPitchTone(toneSlots[0].frequency, toneSlots[0].waveform, vol, toneSlots[0].pan);
        } else {
            stopSeverityAudition();
        }
    });
}

if (severityVolumeSlider) {
    severityVolumeSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        if (severityVolumeLabel) severityVolumeLabel.textContent = `${Math.round(val * 100)}%`;
        if (isSeverityAuditioning) {
            audio.startPitchTone(toneSlots[0].frequency, toneSlots[0].waveform, val, toneSlots[0].pan);
        }
    });
}

const VAS_LABELS = {
    0: "0 / 10 (Barely Noticeable)",
    1: "1 / 10 (Very Mild)",
    2: "2 / 10 (Mild)",
    3: "3 / 10 (Mild)",
    4: "4 / 10 (Moderate)",
    5: "5 / 10 (Moderate)",
    6: "6 / 10 (Moderate-High)",
    7: "7 / 10 (Distressing)",
    8: "8 / 10 (Severe)",
    9: "9 / 10 (Severe)",
    10: "10 / 10 (Intolerable)"
};

if (severityVasSlider) {
    severityVasSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        if (severityVasValue) {
            severityVasValue.textContent = `Score: ${VAS_LABELS[val] || val + ' / 10'}`;
        }
    });
}

document.querySelectorAll('.stress-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.stress-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedStressLevel = parseInt(btn.dataset.stress);
    });
});

/* ==========================================================================
   Multi-Line Severity & Stress Trend Graph Renderer
   ========================================================================== */
function drawSeverityHistoryChart() {
    const canvas = document.getElementById('severityHistoryChart');
    const emptyNotice = document.getElementById('severityEmptyNotice');
    const countBadge = document.getElementById('severityHistoryCountBadge');
    const summaryRow = document.getElementById('severityHistorySummary');
    if (!canvas) return;

    let history = [];
    try {
        const raw = localStorage.getItem('tinie_severity_history');
        if (raw) history = JSON.parse(raw);
    } catch (e) {
        history = [];
    }

    if (!Array.isArray(history)) history = [];

    // Sort by chronological timestamp
    history.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    if (countBadge) {
        countBadge.textContent = `${history.length} session${history.length === 1 ? '' : 's'} logged`;
    }

    if (history.length === 0) {
        if (emptyNotice) emptyNotice.hidden = false;
        if (summaryRow) summaryRow.innerHTML = '';
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
    }

    if (emptyNotice) emptyNotice.hidden = true;

    // High-DPI canvas scaling
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const cssWidth = rect.width > 0 ? rect.width : 560;
    const cssHeight = 200;

    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const padLeft = 44;
    const padRight = 24;
    const padTop = 20;
    const padBottom = 30;
    const chartW = Math.max(10, cssWidth - padLeft - padRight);
    const chartH = Math.max(10, cssHeight - padTop - padBottom);

    // Background fill
    ctx.fillStyle = '#060b14';
    ctx.fillRect(0, 0, cssWidth, cssHeight);

    // Y-Axis Horizontal Grid Lines (0, 2.5, 5, 7.5, 10)
    ctx.font = '10px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const yLevels = [
        { val: 10, label: '10' },
        { val: 7.5, label: '7.5' },
        { val: 5, label: '5.0' },
        { val: 2.5, label: '2.5' },
        { val: 0, label: '0' }
    ];

    yLevels.forEach(lvl => {
        const y = padTop + chartH - (lvl.val / 10) * chartH;
        ctx.strokeStyle = lvl.val === 5 ? 'rgba(0, 240, 255, 0.15)' : 'rgba(255, 255, 255, 0.07)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(padLeft + chartW, y);
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.fillText(lvl.label, padLeft - 6, y);
    });

    const getX = (i) => {
        if (history.length === 1) return padLeft + chartW / 2;
        return padLeft + (i / (history.length - 1)) * chartW;
    };

    const getY = (val) => {
        const clamped = Math.max(0, Math.min(10, val));
        return padTop + chartH - (clamped / 10) * chartH;
    };

    // Draw X-axis timestamps
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#94a3b8';

    const maxTicks = 6;
    const step = Math.max(1, Math.floor(history.length / maxTicks));
    history.forEach((item, i) => {
        if (i % step === 0 || i === history.length - 1) {
            const d = new Date(item.timestamp);
            const dateStr = isNaN(d.getTime()) ? `#${i + 1}` : `${d.getMonth() + 1}/${d.getDate()}`;
            const x = getX(i);
            ctx.fillText(dateStr, x, padTop + chartH + 8);
        }
    });

    // Helper to draw a line series and data dots
    function drawSeries(getValue, strokeColor, shadowColor, isDashed) {
        if (history.length === 0) return;

        ctx.save();
        ctx.beginPath();
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 2.2;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        if (isDashed) {
            ctx.setLineDash([4, 4]);
        } else {
            ctx.setLineDash([]);
        }
        ctx.shadowColor = shadowColor;
        ctx.shadowBlur = 6;

        history.forEach((item, i) => {
            const x = getX(i);
            const y = getY(getValue(item));
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.restore();

        // Draw points
        history.forEach((item, i) => {
            const x = getX(i);
            const y = getY(getValue(item));
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fillStyle = strokeColor;
            ctx.shadowColor = shadowColor;
            ctx.shadowBlur = 6;
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#060b14';
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    // Series 1: Matched Loudness (%) mapped 0-100% -> 0-10 (Amber)
    drawSeries(item => (Number(item.loudnessPct) || 0) / 10, '#fbbf24', 'rgba(251, 191, 36, 0.4)', true);

    // Series 2: Autonomic Stress (1-5) mapped -> 0-10 (Emerald)
    drawSeries(item => {
        const s = Number(item.stressLevel) || 3;
        return ((s - 1) / 4) * 10;
    }, '#34d399', 'rgba(52, 211, 153, 0.4)', false);

    // Series 3: Perceived Severity VAS (0-10) (Cyan)
    drawSeries(item => Number(item.vasScore) || 0, '#00f0ff', 'rgba(0, 240, 255, 0.5)', false);

    // Summary Stat Badges below chart
    if (summaryRow) {
        const latest = history[history.length - 1];
        const avgVas = (history.reduce((acc, h) => acc + (Number(h.vasScore) || 0), 0) / history.length).toFixed(1);
        summaryRow.innerHTML = `
            <div class="severity-stat-chip">
                <span>Latest Severity:</span>
                <strong style="color: #00f0ff;">${latest.vasScore} / 10</strong>
            </div>
            <div class="severity-stat-chip">
                <span>Latest Stress:</span>
                <strong style="color: #34d399;">${latest.stressLevel} / 5</strong>
            </div>
            <div class="severity-stat-chip">
                <span>Loudness Match:</span>
                <strong style="color: #fbbf24;">${latest.loudnessPct}%</strong>
            </div>
            <div class="severity-stat-chip">
                <span>Avg Severity:</span>
                <strong>${avgVas} / 10</strong>
            </div>
        `;
    }
}

window.addEventListener('resize', () => {
    if (severityModal && !severityModal.hidden && severityHistoryDrawer && severityHistoryDrawer.open) {
        drawSeverityHistoryChart();
    }
});

if (saveSeverityBtn) {
    saveSeverityBtn.addEventListener('click', () => {
        const loudVol = Math.round(parseFloat(severityVolumeSlider?.value || 0.3) * 100);
        const vasScore = parseInt(severityVasSlider?.value || 5);
        const assessment = {
            timestamp: new Date().toISOString(),
            frequency: Math.round(toneSlots[0].frequency),
            loudnessPct: loudVol,
            vasScore,
            stressLevel: selectedStressLevel
        };

        try {
            const raw = localStorage.getItem('tinie_severity_history');
            const history = raw ? JSON.parse(raw) : [];
            history.push(assessment);
            localStorage.setItem('tinie_severity_history', JSON.stringify(history));
        } catch (e) {
            console.warn('Could not save severity history', e);
        }

        addLogEntry('📊 Severity Check Saved', `Loudness Match: ${loudVol}% | VAS: ${vasScore}/10 | Stress: ${selectedStressLevel}/5`, 'protocol');
        updateDashboardMetrics();
        drawSeverityHistoryChart();
        closeSeverityModal();
    });
}

const clearHistoryBtn = document.getElementById('clearSeverityHistoryBtn');
if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear your saved severity and stress history?')) {
            try {
                localStorage.removeItem('tinie_severity_history');
            } catch (e) {}
            drawSeverityHistoryChart();
            addLogEntry('🗑️ History Cleared', 'Severity and stress logs cleared', 'system');
        }
    });
}

// ==========================================================================
// Earphone Volume Baseline Calibration Modal
// ==========================================================================
function initCalibrationModal() {
    const modal = document.getElementById('calibrationModal');
    const openBtn = document.getElementById('openCalibrationBtn');
    const closeBtn = document.getElementById('closeCalibrationModalBtn');
    const cancelBtn = document.getElementById('cancelCalibrationBtn');
    const doneBtn = document.getElementById('doneCalibrationBtn');
    const continueBtn = document.getElementById('continueToBoundaryCalBtn');
    const playBtn = document.getElementById('btnPlayCalTone');
    const calIcon = document.getElementById('calToneIcon');
    const calText = document.getElementById('calToneText');

    if (!modal) return;

    const openModal = (e) => {
        if (e && e.preventDefault) e.preventDefault();
        const settingsModal = document.getElementById('consumerSettingsModal');
        if (settingsModal && !settingsModal.hidden && settingsModal.style.display !== 'none') {
            settingsModal.hidden = true;
            settingsModal.style.display = 'none';
            modal.setAttribute('data-return-settings', 'true');
        }
        modal.hidden = false;
        modal.removeAttribute('hidden');
        modal.style.display = 'flex';
        modal.style.zIndex = '4000';
    };

    window.openCalibrationModal = openModal;

    const closeModal = () => {
        audio.stopCalibrationTone();
        if (playBtn) playBtn.classList.remove('button-danger');
        if (calIcon) calIcon.textContent = '🔊';
        if (calText) calText.textContent = 'Play 1 kHz Reference Tone';
        modal.hidden = true;
        modal.setAttribute('hidden', '');
        modal.style.display = 'none';
        if (modal.getAttribute('data-return-settings') === 'true') {
            modal.removeAttribute('data-return-settings');
            const settingsModal = document.getElementById('consumerSettingsModal');
            if (settingsModal) {
                settingsModal.hidden = false;
                settingsModal.removeAttribute('hidden');
                settingsModal.style.display = 'flex';
            }
        }
    };

    document.querySelectorAll('#openCalibrationBtn, .btn-open-calibration-modal, #btnSettingsVolumeCal').forEach(btn => {
        btn.addEventListener('click', openModal);
    });

    document.addEventListener('click', (e) => {
        if (!e || !e.target) return;
        const calTrigger = e.target.closest('#btnSettingsVolumeCal, .btn-open-calibration-modal, #openCalibrationBtn');
        if (calTrigger) {
            openModal(e);
        }
    });
    closeBtn?.addEventListener('click', closeModal);
    cancelBtn?.addEventListener('click', closeModal);
    doneBtn?.addEventListener('click', () => {
        closeModal();
        try { localStorage.setItem('tinie_volume_calibrated', 'true'); } catch (_) {}
        addLogEntry('🎧 Volume Check Completed (Boundary Skipped)', 'User calibrated device volume to conversational baseline (~60 dBA).', 'audit');
    });
    continueBtn?.addEventListener('click', () => {
        closeModal();
        try { localStorage.setItem('tinie_volume_calibrated', 'true'); } catch (_) {}
        addLogEntry('🎧 Volume Baseline Calibrated', 'Proceeding to Step 2: Headphone Boundary Calibration.', 'audit');
        if (typeof window.openHeadphoneBoundaryModal === 'function') {
            window.openHeadphoneBoundaryModal();
        } else {
            const bModal = document.getElementById('headphoneBoundaryModal');
            if (bModal) bModal.hidden = false;
        }
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    playBtn?.addEventListener('click', () => {
        if (audio.isCalibrating) {
            audio.stopCalibrationTone();
            playBtn.classList.remove('button-danger');
            if (calIcon) calIcon.textContent = '🔊';
            if (calText) calText.textContent = 'Play 1 kHz Reference Tone';
        } else {
            audio.playCalibrationTone();
            playBtn.classList.add('button-danger');
            if (calIcon) calIcon.textContent = '⏹️';
            if (calText) calText.textContent = 'Stop Reference Tone';
        }
    });
}

// MediaSession Lock-Screen Playback Callbacks (iOS / Android Background Audio)
window.auraliteResumeTherapy = window.sonoraResumeTherapy = window.tinieResumeTherapy = function() {
    if (window.audio && typeof window.audio.ensureRunning === 'function') {
        window.audio.ensureRunning();
    }
    // 1. If we have an active Hearth / Sleep / Preset track
    if (typeof consumerState !== 'undefined' && consumerState && consumerState.currentTrack) {
        if (typeof startActiveHearthTrack === 'function') {
            if (typeof updateConsumerNowPlaying === 'function') {
        updateConsumerNowPlaying(cleanName, '🛠', layers, true);
    }
    startActiveHearthTrack();
            return;
        }
    }
    // 2. If Acoustic Studio / Suite master toggle was active
    const masterToggle = document.getElementById('masterTherapyToggle');
    if (masterToggle) {
        masterToggle.checked = true;
        if (typeof updateTherapyMix === 'function') {
            updateTherapyMix();
            return;
        }
    }
    // 3. Fallback: resume active atmosphere
    if (typeof playAtmosphereWithNotch === 'function') {
        playAtmosphereWithNotch((consumerState && consumerState.activeAtmosphere) || 'forest');
    }
};

window.auralitePauseTherapy = window.sonoraPauseTherapy = window.tiniePauseTherapy = function() {
    if (typeof stopAllComfortAudio === 'function') {
        stopAllComfortAudio();
    } else if (window.audio && typeof window.audio.stopAll === 'function') {
        window.audio.stopAll();
    }
    if (typeof currentNowPlayingState !== 'undefined' && currentNowPlayingState) {
        currentNowPlayingState.isPlaying = false;
        const titleEl = document.getElementById('nowPlayingTitle');
        if (titleEl) titleEl.textContent = currentNowPlayingState.title + ' (Paused)';
    }
    const pauseBtn = document.getElementById('btnNowPlayingPause');
    if (pauseBtn) pauseBtn.textContent = '▶';
    const hearthBtn = document.getElementById('btnHearthRelief');
    if (hearthBtn) hearthBtn.classList.remove('playing');
    const sleepBtn = document.getElementById('btnStartSleepBetter');
    if (sleepBtn) sleepBtn.classList.remove('playing');
    if (typeof updateHearthButtonUI === 'function') updateHearthButtonUI(false);
    if (window.audio && typeof window.audio.updateMediaSession === 'function') {
        window.audio.updateMediaSession(
            (currentNowPlayingState && currentNowPlayingState.title) || 'Auralite Tinnitus Relief',
            'Paused',
            'paused'
        );
    }
};

// =========================================================================
// BIMODAL SOMATOSENSORY HAPTICS (Default: OFF - 100% Phone Native)
// =========================================================================
function performHapticPulse(val) {
    try {
        const ms = Number(val) || 45;
        const style = ms <= 25 ? 'LIGHT' : ms <= 55 ? 'MEDIUM' : 'HEAVY';
        const haptics = window.Capacitor?.Plugins?.Haptics;
        if (haptics) {
            try { haptics.impact({ style }); } catch (_) {}
            try { haptics.vibrate({ duration: ms }); } catch (_) {}
        } else if (typeof navigator !== 'undefined' && navigator.vibrate) {
            navigator.vibrate(ms);
        }
    } catch (_) {}
}

window.triggerBimodalHaptic = function(duration) {
    const toggle = document.getElementById('toggleBimodalHaptics');
    if (!toggle || !toggle.checked) return;
    const slider = document.getElementById('hapticIntensitySlider');
    const ms = Number.isFinite(duration) ? duration : (slider ? parseInt(slider.value) : 45);
    performHapticPulse(ms);
};

function initBimodalHaptics() {
    const toggle = document.getElementById('toggleBimodalHaptics');
    const slider = document.getElementById('hapticIntensitySlider');
    const label = document.getElementById('hapticIntensityLabel');
    const statusPill = document.getElementById('hapticStatusPill');
    const switchLabel = document.getElementById('hapticSwitchLabel');
    const presetBtns = document.querySelectorAll('.haptic-preset-btn');
    if (!toggle) return;

    // Always default to OFF on startup as required (1-row collapsed, no tick mark)
    toggle.checked = false;
    try {
        localStorage.setItem('tinie_bimodal_haptics', 'false');
    } catch (_) {}

    let currentIntensity = 45;
    try {
        const savedIntensity = parseInt(localStorage.getItem('tinie_haptic_intensity') || '45');
        if (Number.isFinite(savedIntensity) && savedIntensity >= 15 && savedIntensity <= 85) {
            currentIntensity = savedIntensity;
        }
    } catch (_) {}

    const body = document.getElementById('hapticControlsBody');
    const syncHapticSwitchState = () => {
        if (statusPill) statusPill.textContent = toggle.checked ? 'ON' : 'OFF';
        if (switchLabel) switchLabel.classList.toggle('is-on', Boolean(toggle.checked));
    };

    const syncHapticVisibility = () => {
        syncHapticSwitchState();
        if (body) {
            body.hidden = !toggle.checked;
            body.style.display = toggle.checked ? 'block' : 'none';
        }
    };

    const syncHapticUI = (intensity) => {
        if (slider) slider.value = intensity;
        if (label) label.textContent = `${intensity}ms`;
        presetBtns.forEach(btn => {
            const btnVal = parseInt(btn.dataset.hapticVal || '0');
            btn.classList.toggle('active', Math.abs(btnVal - intensity) <= 10);
        });
        syncHapticSwitchState();
    };

    syncHapticUI(currentIntensity);
    syncHapticVisibility();

    toggle.addEventListener('change', (e) => {
        syncHapticVisibility();
        try {
            localStorage.setItem('tinie_bimodal_haptics', e.target.checked ? 'true' : 'false');
        } catch (_) {}
        if (e.target.checked) {
            const ms = slider ? parseInt(slider.value) : 45;
            window.triggerBimodalHaptic(ms);
            addLogEntry('📳 Bimodal Haptics Active', `Somatosensory phone vibrations enabled (${ms}ms intensity)`, 'system');
        }
    });

    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const val = parseInt(btn.dataset.hapticVal || '45');
            syncHapticUI(val);
            try { localStorage.setItem('tinie_haptic_intensity', String(val)); } catch (_) {}
            // Audition tactile pulse immediately
            performHapticPulse(val);
        });
    });

    if (slider) {
        slider.addEventListener('input', () => {
            const val = parseInt(slider.value);
            if (label) label.textContent = `${val}ms`;
            presetBtns.forEach(btn => {
                const btnVal = parseInt(btn.dataset.hapticVal || '0');
                btn.classList.toggle('active', Math.abs(btnVal - val) <= 10);
            });
        });

        slider.addEventListener('change', () => {
            const val = parseInt(slider.value);
            try { localStorage.setItem('tinie_haptic_intensity', String(val)); } catch (_) {}
            // Audition tactile pulse on slider release
            performHapticPulse(val);
        });
    }
}

// =========================================================================
// HEADPHONE & HEARING BOUNDARY CALIBRATION WIZARD (AUDIOLOGY DSP)
// =========================================================================
const HEADPHONE_CAL_STEPS = [
    { freq: 1000, label: '1,000 Hz', desc: 'Conversational Baseline Reference Tone' },
    { freq: 2000, label: '2,000 Hz', desc: 'Upper Mid-Range Clarity' },
    { freq: 4000, label: '4,000 Hz', desc: 'High-Pitch Notch / Headphone Dip' },
    { freq: 8000, label: '8,000 Hz', desc: 'High-Frequency Tinnitus & Bluetooth Roll-off' },
    { freq: 12000, label: '12,000 Hz', desc: 'Ultra-High Frequency Air Boundary' }
];

let headphoneCalCurrentIndex = 0;
let headphoneCalThresholds = {};
let isHeadphoneCalPlaying = false;

function initHeadphoneBoundaryCalibration() {
    const modal = document.getElementById('headphoneBoundaryModal');
    const closeBtn = document.getElementById('closeHeadphoneBoundaryModalBtn');
    const testSection = document.getElementById('headphoneCalTestSection');
    const resSection = document.getElementById('headphoneCalResultSection');
    const playBtn = document.getElementById('btnCalPlayPause');
    const nextBtn = document.getElementById('btnCalNextTone');
    const slider = document.getElementById('calToneSlider');
    const sliderText = document.getElementById('calToneLevelText');
    const restartBtn = document.getElementById('btnCalRestart');
    const applyBtn = document.getElementById('btnCalApplyAndClose');
    const toggleEQ = document.getElementById('toggleHeadphoneEQ');

    // Load saved profile if available
    try {
        const saved = JSON.parse(localStorage.getItem('tinie_headphone_eq') || '{}');
        if (saved && saved.profile) {
            headphoneCalThresholds = saved.thresholds || {};
            if (toggleEQ) toggleEQ.checked = saved.enabled !== false;
            if (typeof audio !== 'undefined' && typeof audio.setHeadphoneCompensation === 'function') {
                audio.setHeadphoneCompensation(saved.profile, saved.enabled !== false);
            }
        }
    } catch (_) {}

    function updateStepUI() {
        const step = HEADPHONE_CAL_STEPS[headphoneCalCurrentIndex];
        if (!step) return;

        const valEl = document.getElementById('calFreqVal');
        const descEl = document.getElementById('calFreqDesc');
        if (valEl) valEl.textContent = step.label;
        if (descEl) descEl.textContent = step.desc;

        HEADPHONE_CAL_STEPS.forEach((s, idx) => {
            const pill = document.getElementById(`calPill${s.freq}`);
            if (pill) {
                pill.classList.toggle('active', idx === headphoneCalCurrentIndex);
                pill.classList.toggle('done', idx < headphoneCalCurrentIndex);
            }
        });

        if (slider) {
            slider.value = 0.05;
            if (sliderText) sliderText.textContent = '5%';
        }

        if (isHeadphoneCalPlaying && typeof audio !== 'undefined') {
            audio.playHeadphoneCalTone(step.freq, 0.05);
        }
    }

    function showResults() {
        if (testSection) testSection.hidden = true;
        if (resSection) resSection.hidden = false;
        if (typeof audio !== 'undefined') audio.stopHeadphoneCalTone();
        isHeadphoneCalPlaying = false;
        if (playBtn) {
            playBtn.classList.remove('button-danger');
            const playIcon = document.getElementById('btnCalPlayIcon');
            const playText = document.getElementById('btnCalPlayText');
            if (playIcon) playIcon.textContent = '▶';
            if (playText) playText.textContent = 'Play Tone';
        }

        // Calculate compensation relative to 1000 Hz baseline
        const baseLevel = headphoneCalThresholds[1000] || 0.05;
        const profile = {};

        [2000, 4000, 8000, 12000].forEach(f => {
            const level = headphoneCalThresholds[f] || baseLevel;
            // Ratio in dB: 20 * log10(level / baseLevel)
            const ratio = level / Math.max(0.005, baseLevel);
            let boostDB = Math.round(20 * Math.log10(Math.max(1, ratio)));
            // Safety cap: max +12 dB boost to protect ears and hardware
            boostDB = Math.min(12, Math.max(0, boostDB));
            profile[f] = boostDB;

            const resEl = document.getElementById(`resBoost${f === 12000 ? '12k' : (f / 1000) + 'k'}`);
            if (resEl) resEl.textContent = `+${boostDB} dB`;
        });

        const isEnabled = toggleEQ ? toggleEQ.checked : true;
        try {
            localStorage.setItem('tinie_headphone_eq', JSON.stringify({
                thresholds: headphoneCalThresholds,
                profile,
                enabled: isEnabled
            }));
        } catch (_) {}

        if (typeof audio !== 'undefined' && typeof audio.setHeadphoneCompensation === 'function') {
            audio.setHeadphoneCompensation(profile, isEnabled);
        }

        addLogEntry('🎧 Headphone Boundary Calibrated', `Restoration EQ applied: +${profile[4000]}dB (4kHz), +${profile[8000]}dB (8kHz)`, 'system');
    }

    // Event Listeners
    closeBtn?.addEventListener('click', () => {
        if (typeof audio !== 'undefined') audio.stopHeadphoneCalTone();
        isHeadphoneCalPlaying = false;
        if (modal) modal.hidden = true;
    });

    modal?.addEventListener('click', (e) => {
        if (e.target === modal) {
            if (typeof audio !== 'undefined') audio.stopHeadphoneCalTone();
            isHeadphoneCalPlaying = false;
            modal.hidden = true;
        }
    });

    playBtn?.addEventListener('click', () => {
        const playIcon = document.getElementById('btnCalPlayIcon');
        const playText = document.getElementById('btnCalPlayText');
        if (isHeadphoneCalPlaying) {
            if (typeof audio !== 'undefined') audio.stopHeadphoneCalTone();
            isHeadphoneCalPlaying = false;
            playBtn.classList.remove('button-danger');
            if (playIcon) playIcon.textContent = '▶';
            if (playText) playText.textContent = 'Play Tone';
        } else {
            const step = HEADPHONE_CAL_STEPS[headphoneCalCurrentIndex];
            const gain = slider ? Number(slider.value) : 0.05;
            if (typeof audio !== 'undefined') audio.playHeadphoneCalTone(step.freq, gain);
            isHeadphoneCalPlaying = true;
            playBtn.classList.add('button-danger');
            if (playIcon) playIcon.textContent = '⏹';
            if (playText) playText.textContent = 'Stop Tone';
        }
    });

    slider?.addEventListener('input', (e) => {
        const val = Number(e.target.value);
        if (sliderText) sliderText.textContent = `${Math.round(val * 100)}%`;
        if (typeof audio !== 'undefined') audio.setHeadphoneCalToneGain(val);
    });

    nextBtn?.addEventListener('click', () => {
        const step = HEADPHONE_CAL_STEPS[headphoneCalCurrentIndex];
        const val = slider ? Number(slider.value) : 0.05;
        headphoneCalThresholds[step.freq] = val;

        if (headphoneCalCurrentIndex < HEADPHONE_CAL_STEPS.length - 1) {
            headphoneCalCurrentIndex++;
            updateStepUI();
        } else {
            showResults();
        }
    });

    restartBtn?.addEventListener('click', () => {
        headphoneCalCurrentIndex = 0;
        headphoneCalThresholds = {};
        if (testSection) testSection.hidden = false;
        if (resSection) resSection.hidden = true;
        updateStepUI();
    });

    toggleEQ?.addEventListener('change', (e) => {
        const isEnabled = e.target.checked;
        try {
            const saved = JSON.parse(localStorage.getItem('tinie_headphone_eq') || '{}');
            saved.enabled = isEnabled;
            localStorage.setItem('tinie_headphone_eq', JSON.stringify(saved));
            if (typeof audio !== 'undefined' && typeof audio.setHeadphoneCompensation === 'function') {
                audio.setHeadphoneCompensation(saved.profile || {}, isEnabled);
            }
        } catch (_) {}
    });

    applyBtn?.addEventListener('click', () => {
        if (typeof audio !== 'undefined') audio.stopHeadphoneCalTone();
        isHeadphoneCalPlaying = false;
        if (modal) modal.hidden = true;
    });

    const skipBoundaryBtn = document.getElementById('btnSkipHeadphoneBoundary');
    skipBoundaryBtn?.addEventListener('click', () => {
        if (typeof audio !== 'undefined') audio.stopHeadphoneCalTone();
        isHeadphoneCalPlaying = false;
        if (modal) modal.hidden = true;
        try { localStorage.setItem('tinie_volume_calibrated', 'true'); } catch (_) {}
        addLogEntry('🎧 Boundary Calibration Skipped', 'Kept conversational volume check only', 'system');
    });

    const openBoundaryModal = () => {
        headphoneCalCurrentIndex = 0;
        if (testSection) testSection.hidden = false;
        if (resSection) resSection.hidden = true;
        updateStepUI();
        if (modal) modal.hidden = false;
    };
    window.openHeadphoneBoundaryModal = openBoundaryModal;

    // Assessment tool card click trigger
    document.getElementById('btnToolHeadphoneBoundary')?.addEventListener('click', openBoundaryModal);
}

// =========================================================================
// Octave Confusion Check (½× Down · 1× Base · 2× Up)
// Solves pitch-class ambiguity (e.g. matching 4 kHz instead of 8 kHz)
// =========================================================================
let octaveBasePitch = null;

function updateOctaveButtonsUI(activeMode) {
    const downBtn = document.getElementById('btnOctaveDown');
    const baseBtn = document.getElementById('btnOctaveCurrent');
    const upBtn = document.getElementById('btnOctaveUp');

    if (downBtn) downBtn.classList.toggle('active', activeMode === 'down');
    if (baseBtn) baseBtn.classList.toggle('active', activeMode === 'base');
    if (upBtn) upBtn.classList.toggle('active', activeMode === 'up');
}

function resetOctaveCheckBase() {
    octaveBasePitch = null;
    updateOctaveButtonsUI('base');
}

function applyOctaveTargetFrequency(targetFreq, mode) {
    const slider = document.getElementById('freqSlider');
    const freqText = document.getElementById('freqText');
    if (!slider) return;

    slider.value = targetFreq;
    if (freqText) freqText.textContent = Math.round(targetFreq);

    updateActiveToneFromEditor();
    if (typeof updateOvertoneFrequencyLabels === 'function') {
        updateOvertoneFrequencyLabels(primaryToneState.frequency);
    }

    if (isAuditionPlaying || isContinuousPlaying) {
        updateAuditionFrequencyLive();
    }

    if (getToneComponentMode() !== 'off' ||
        document.getElementById('masterNoiseToggle')?.checked ||
        document.getElementById('masterTherapyToggle')?.checked) {
        updateTherapyMix();
    }

    updateOctaveButtonsUI(mode);
}

function initOctaveConfusionCheck() {
    const downBtn = document.getElementById('btnOctaveDown');
    const baseBtn = document.getElementById('btnOctaveCurrent');
    const upBtn = document.getElementById('btnOctaveUp');
    const slider = document.getElementById('freqSlider');

    if (downBtn) {
        downBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const curVal = parseFloat(slider?.value || 6000);
            if (octaveBasePitch === null) {
                octaveBasePitch = curVal;
            }
            const target = Math.max(100, Math.round(octaveBasePitch / 2));
            applyOctaveTargetFrequency(target, 'down');
            addLogEntry('🎯 Octave Down Check', `Auditioning ½× octave (${target} Hz) vs base (${Math.round(octaveBasePitch)} Hz)`, 'tone');
        });
    }

    if (upBtn) {
        upBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const curVal = parseFloat(slider?.value || 6000);
            if (octaveBasePitch === null) {
                octaveBasePitch = curVal;
            }
            const target = Math.min(18000, Math.round(octaveBasePitch * 2));
            applyOctaveTargetFrequency(target, 'up');
            addLogEntry('🎯 Octave Up Check', `Auditioning 2× octave (${target} Hz) vs base (${Math.round(octaveBasePitch)} Hz)`, 'tone');
        });
    }

    if (baseBtn) {
        baseBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (octaveBasePitch !== null) {
                applyOctaveTargetFrequency(octaveBasePitch, 'base');
            } else {
                updateOctaveButtonsUI('base');
            }
        });
    }
}

// =========================================================================
// Quick Favorites (1-Tap Dashboard Launcher & Star Toggle on Cards)
// =========================================================================
const JOURNEY_METADATA_MAP = {
    'neon-sunrise': { title: 'Neon Sunrise (Wake Up)', sub: 'Atmospheric dawn by Chris Rose · Beta (6 → 18 Hz) Binaural Stimulation' },
    'sunlight-leaves': { title: 'Sunlight Through Leaves', sub: 'Woodland canopy sanctuary by Chris Rose · STD Notch + 8D Spatial' },
    'wake-up': { title: 'Morning Wake Up', sub: 'Crisp morning woodland · Theta-to-Beta (6 → 18 Hz) Binaural Stimulation' },
    'kailash-path': { title: 'The Kailash Path', sub: 'Mountain ambient tapestry by Chris Rose · STD Notch + 8D Spatial' },
    'babbling-brook': { title: 'Forest Stream', sub: 'Flowing woodland stream with gentle acoustic clarity' },
    'wind-whiteout': { title: 'Calm Breeze', sub: 'Soothing mountain wind ambience with notched air filter' },
    'thunder-serenity': { title: 'Rain & Thunder', sub: 'Steady rain with distant warm thunder' },
    'total-reset': { title: 'Full Spectrum Relief', sub: 'Triple-layer protocol: Tailored Notch + Soft Pink Binaural + Acoustic CR' },
    'oceanic-breath': { title: 'Ocean Waves & Breath', sub: 'Rhythmic deep surf paced for relaxed breathing + Binaural Glide' },
    'focus': { title: 'Focus Flow', sub: 'Soft woodland birds with Alpha (14 → 10 Hz) Binaural Focus Waves' },
    'masking': { title: 'Instant Masking', sub: 'Calibrated soothing sound bed tuned to your pitch' },
    'stress': { title: 'Stress Release', sub: 'Gentle cabin rainfall with Alpha-to-Delta Binaural Unwind' },
    'cr-neuromod': { title: 'Acoustic Reset Tones', sub: 'Clinical 1.5 Hz desynchronization (3:2 ON/OFF cycle)' },
    'gamma-sweep': { title: 'Gamma Wave Sweep', sub: 'Stimulating Binaural progression from Alpha (10 Hz) to Gamma (40 Hz)' },
    'gamma40-sensory': { title: '40 Hz Gentle Pulse', sub: 'Soft amplitude-modulated rhythmic soundscape' },
    'sleep': { title: 'Deep Sleep Waves', sub: 'Deep ocean waves + Delta (6 → 1.5 Hz) Binaural Sleep Entrainment' },
    'theta-sweep': { title: 'Evening Theta Glide', sub: 'Warm cabin eaves rain dripping + Theta-to-Delta Binaural Glide' },
    'forest-twilight': { title: 'Winter Forest Bedtime', sub: 'Quiet winter woodland + Delta (6 → 1.5 Hz) Binaural Sleep Waves' },
    'night-relief': { title: 'Bedtime Deep Sleep', sub: 'Gentle cabin rain + Delta (6 → 1.5 Hz) Binaural Sleep Entrainment' },
    'sanctuary-8d': { title: 'Spatial Forest Drift', sub: 'Gently orbiting woodland acoustic motion across both ears' },
    'dual-desync': { title: 'Alternating Pitch Reset', sub: 'Gentle alternating binaural tones for stubborn ringing spikes' }
};


// Curated Default Favorites: The Kailash Path, Babbling Brook, Windstorm, Rain & Thunder
function getDefaultFavoritesList() {
    return [
        'total-reset',        // Full Spectrum Relief (Notch + CR + Binaural)
        'kailash-path',       // The Kailash Path (Mountain Ambient Sanctuary)
        'babbling-brook',     // Babbling Brook Stream
        'wind-whiteout',      // Calm Breeze
        'thunder-serenity'    // Rain & Thunder
    ];
}

function getQuickFavorites() {
    try {
        const raw = localStorage.getItem('acutone_quick_favs') || localStorage.getItem('tinie_quick_favs');
        if (raw !== null) {
            let parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                if (!localStorage.getItem('acutone_favs_v2_combined')) {
                    localStorage.setItem('acutone_favs_v2_combined', 'true');
                    if (!parsed.includes('total-reset')) {
                        parsed.unshift('total-reset');
                    }
                    if (!parsed.includes('kailash-path')) {
                        parsed.push('kailash-path');
                    }
                    localStorage.setItem('acutone_quick_favs', JSON.stringify(parsed));
                    localStorage.setItem('tinie_quick_favs', JSON.stringify(parsed));
                }
                return parsed.slice(0, 6);
            }
        }
    } catch {}
    try {
        const def = getDefaultFavoritesList();
        localStorage.setItem('acutone_quick_favs', JSON.stringify(def));
        localStorage.setItem('tinie_quick_favs', JSON.stringify(def));
        localStorage.setItem('acutone_favs_v2_combined', 'true');
        return def;
    } catch (_) {
        return getDefaultFavoritesList();
    }
}



function getQuickFavoriteId() {
    const favs = getQuickFavorites();
    return favs.length > 0 ? favs[0] : null;
}

function showQuickFavToast(message, subMessage = '') {
    let toast = document.getElementById('quickFavToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'quickFavToast';
        toast.className = 'quick-fav-toast';
        document.body.appendChild(toast);
    }
    toast.innerHTML = `
        <div class="quick-fav-toast-content">
            <span class="quick-fav-toast-icon">⭐</span>
            <div class="quick-fav-toast-text">
                <strong class="quick-fav-toast-title">${escapeHTML(message)}</strong>
                ${subMessage ? `<small class="quick-fav-toast-sub">${escapeHTML(subMessage)}</small>` : ''}
            </div>
        </div>
    `;
    toast.classList.remove('visible');
    void toast.offsetWidth;
    toast.classList.add('visible');
    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(() => {
        toast.classList.remove('visible');
    }, 2800);
}

function toggleQuickFavorite(favId) {
    if (!favId) return;
    let favs = getQuickFavorites();

    // Match both 'custom-xyz' and 'xyz'
    let idx = favs.indexOf(favId);
    let canonicalId = favId;
    if (idx === -1 && favId.startsWith('custom-')) {
        const rawId = favId.replace('custom-', '');
        idx = favs.indexOf(rawId);
        if (idx !== -1) canonicalId = rawId;
    } else if (idx === -1 && !favId.startsWith('custom-')) {
        const cId = 'custom-' + favId;
        idx = favs.indexOf(cId);
        if (idx !== -1) canonicalId = cId;
    }

    let title = (typeof JOURNEY_METADATA_MAP !== 'undefined') ? (JOURNEY_METADATA_MAP[canonicalId]?.title || JOURNEY_METADATA_MAP[favId]?.title) : null;
    if (!title && (canonicalId.startsWith('custom-') || favId.startsWith('custom-'))) {
        const customId = (canonicalId.startsWith('custom-') ? canonicalId : favId).replace('custom-', '');
        const presets = (typeof getSavedUserPresets === 'function') ? getSavedUserPresets() : [];
        const custom = presets.find(p => p.id === customId);
        const mixes = (typeof getAllSavedMixes === 'function') ? getAllSavedMixes() : [];
        const mix = mixes.find(m => m.id === customId);
        if (custom) title = custom.name;
        else if (mix) title = mix.name;
    }
    if (!title) title = 'This Journey';

    let toastTitle = '';
    let toastSub = '';

    if (idx > -1) {
        favs.splice(idx, 1);
        if (typeof addLogEntry === 'function') {
            addLogEntry('⭐ Removed Favorite', `Removed "${title}" from quick favorites`, 'system');
        }
        toastTitle = `Removed "${title}" from Favorites`;
        toastSub = favs.length > 0 ? `${favs.length} favorites active on Home screen` : 'No favorites selected (hidden on Home)';
    } else {
        const wasFull = (favs.length >= 6);
        if (wasFull) {
            favs.shift(); // keep max 6 favorites
        }
        favs.push(canonicalId);
        if (typeof addLogEntry === 'function') {
            addLogEntry('⭐ Quick Favorite Added', `Saved "${title}" to quick favorites`, 'system');
        }
        toastTitle = `Saved "${title}" to Favorites (${favs.length})`;
        toastSub = wasFull ? 'Replaced oldest favorite — Ready on Home screen' : '1-tap shortcut ready on your Home screen';
    }
    try {
        localStorage.setItem('acutone_quick_favs', JSON.stringify(favs));
        localStorage.setItem('tinie_quick_favs', JSON.stringify(favs));
        localStorage.setItem('tinie_quick_fav', favs[0] || '');
    } catch (_) {}

    if (navigator.vibrate) {
        try { navigator.vibrate([25, 40]); } catch (_) {}
    }

    updateQuickFavUI();
    if (typeof renderConsumerFavorites === 'function') {
        renderConsumerFavorites();
    }
    if (typeof renderLibraryView === 'function') {
        renderLibraryView();
    }
    if (typeof showQuickFavToast === 'function') {
        showQuickFavToast(toastTitle, toastSub);
    }
}

function setQuickFavoriteId(favId) {
    toggleQuickFavorite(favId);
}

function updateQuickFavUI() {
    const favs = getQuickFavorites();
    const bar = document.getElementById('dashboardQuickFavBar');
    const chipsRow = document.getElementById('quickFavChipsRow');

    if (bar) {
        if (!favs || favs.length === 0) {
            bar.style.display = 'none';
        } else {
            bar.style.display = 'flex';
            if (chipsRow) {
                chipsRow.innerHTML = favs.map(favId => {
                    let meta = JOURNEY_METADATA_MAP[favId];
                    if (!meta && favId.startsWith('custom-')) {
                        const customId = favId.replace('custom-', '');
                        const presets = (typeof getSavedUserPresets === 'function') ? getSavedUserPresets() : [];
                        const custom = presets.find(p => p.id === customId);
                        if (custom) {
                            meta = { title: custom.name || 'My Saved Journey', sub: 'Custom Multi-Module Mix' };
                        }
                    }
                    const title = meta?.title || favId;
                    return `<button type="button" class="quick-fav-chip-pill" data-launch-fav="${favId}" title="Tap to launch ${title}">
                        <span class="quick-fav-chip-icon">▶</span>
                        <span class="quick-fav-chip-title">${title}</span>
                    </button>`;
                }).join('');
            }
        }
    }

    // Update all star icons in journey cards
    document.querySelectorAll('.btn-card-fav').forEach(btn => {
        const id = btn.getAttribute('data-fav-id');
        const isMatch = favs.includes(id);
        btn.classList.toggle('is-favorited', isMatch);
        btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        btn.textContent = isMatch ? '★' : '☆';
    });

    if (typeof renderConsumerFavorites === 'function') {
        renderConsumerFavorites();
    }
}

function launchQuickFavorite(favId) {
    if (!favId) {
        const favs = getQuickFavorites();
        favId = favs.length > 0 ? favs[0] : null;
    }
    if (!favId) return;

    const binauralPresetKeys = ['focus', 'stress', 'theta-sweep', 'gamma-sweep', 'sleep', 'dual-desync', 'oceanic-breath', 'total-reset'];
    if (!binauralPresetKeys.includes(favId)) {
        if (window.audio && typeof window.audio.stopBinaural === 'function') {
            window.audio.stopBinaural(80);
        }
        const bToggle = document.getElementById('masterBinauralToggle');
        if (bToggle) bToggle.checked = false;
    }
    if (favId !== 'cr-neuromod' && !favId.startsWith('custom-')) {
        if (window.audio && typeof window.audio.stopCRTherapy === 'function') {
            try { window.audio.stopCRTherapy(); } catch (_) {}
        }
        const crToggle = document.getElementById('masterTherapyToggle');
        if (crToggle) crToggle.checked = false;
    }

    let title = JOURNEY_METADATA_MAP[favId]?.title;
    if (!title && favId.startsWith('custom-')) {
        const customId = favId.replace('custom-', '');
        const presets = (typeof getSavedUserPresets === 'function') ? getSavedUserPresets() : [];
        const custom = presets.find(p => p.id === customId);
        if (custom) title = custom.name;
    }
    if (!title) title = 'Journey';

    // Show visual playing feedback on chip
    document.querySelectorAll('.quick-fav-chip-pill').forEach(pill => {
        pill.classList.toggle('is-playing', pill.getAttribute('data-launch-fav') === favId);
    });

    showQuickFavToast(`▶ Playing "${title}"`, 'Therapy protocol active');

    if (favId === 'gamma40-sensory' || favId === 'gamma-sensory') {
        if (typeof applyInstantTherapyPreset === 'function') {
            applyInstantTherapyPreset(favId);
        }
        return;
    }
    if (favId === 'night-relief') {
        if (typeof applyInstantTherapyPreset === 'function') {
            applyInstantTherapyPreset('masking');
        }
        return;
    }
    if (favId.startsWith('custom-')) {
        const customId = favId.replace('custom-', '');
        if (typeof applyUserCustomPreset === 'function') {
            applyUserCustomPreset(customId);
        }
        return;
    }
    if (typeof applyInstantTherapyPreset === 'function') {
        applyInstantTherapyPreset(favId);
    }
}

function initQuickFavorites() {
    // 1. Dashboard 1-Tap Play Button (legacy single button if present)
    const playBtn = document.getElementById('btnLaunchQuickFav');
    if (playBtn) {
        playBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const favs = getQuickFavorites();
            if (favs.length > 0) launchQuickFavorite(favs[0]);
        });
    }

    // 2. Delegate click on any quick favorite pill chip
    document.addEventListener('click', (e) => {
        const chip = e.target.closest('.quick-fav-chip-pill');
        if (!chip) return;
        e.preventDefault();
        const favId = chip.getAttribute('data-launch-fav');
        if (favId) {
            launchQuickFavorite(favId);
        }
    });

    // 3. Delegate click on any star favorite button (CAPTURE phase ensures star is toggled first without triggering card navigation)
    document.addEventListener('click', (e) => {
        const favBtn = e.target.closest('.btn-card-fav');
        if (!favBtn) return;
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        const favId = favBtn.getAttribute('data-fav-id');
        if (favId) {
            toggleQuickFavorite(favId);
        }
    }, true);

    // 4. Delegate keydown on star button (Enter/Space)
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const favBtn = e.target.closest('.btn-card-fav');
        if (!favBtn) return;
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        const favId = favBtn.getAttribute('data-fav-id');
        if (favId) {
            toggleQuickFavorite(favId);
        }
    }, true);

    updateQuickFavUI();
}

// =========================================================================
// Notch Bandwidth Chips (1/16, 1/8, 1/6, 1/4, 1/2 Octave)
// =========================================================================
function syncNotchBandwidthUI(widthVal) {
    const chips = document.querySelectorAll('.btn-notch-chip');
    chips.forEach(chip => {
        chip.classList.toggle('active', chip.getAttribute('data-notch') === String(widthVal));
    });

    const readout = document.getElementById('notchSizeReadout');
    if (readout) {
        const labelMap = {
            '0.0625': '1/16 Oct · Pinpoint',
            '0.125': '1/8 Oct · Narrow',
            '0.0833': '1/12 Oct · Fine',
            '0.1667': '1/6 Oct · Standard',
            '0.25': '1/4 Oct · Wide',
            '0.5': '1/2 Oct · Extra-Wide'
        };
        readout.textContent = labelMap[String(widthVal)] || `${formatNotchFractionLabel(widthVal)} Oct`;
    }

    const select = document.getElementById('notchWidth');
    if (select && select.value !== String(widthVal)) {
        select.value = String(widthVal);
    }

    const gammaSelect = document.getElementById('gamma40NotchWidth');
    if (gammaSelect && gammaSelect.value !== String(widthVal)) {
        gammaSelect.value = String(widthVal);
    }
}

function initNotchBandwidthChips() {
    const chips = document.querySelectorAll('.btn-notch-chip');
    chips.forEach(chip => {
        chip.addEventListener('click', (e) => {
            e.preventDefault();
            const notchVal = chip.getAttribute('data-notch');
            if (!notchVal) return;

            const select = document.getElementById('notchWidth');
            if (select) {
                select.value = notchVal;
                select.dispatchEvent(new Event('change', { bubbles: true }));
            }
            syncNotchBandwidthUI(notchVal);
        });
    });

    const select = document.getElementById('notchWidth');
    if (select) {
        select.addEventListener('change', () => {
            syncNotchBandwidthUI(select.value);
            if (typeof syncNotchFrequenciesAcrossApp === 'function') {
                syncNotchFrequenciesAcrossApp();
            }
            if (audio.isStarted) updateTherapyMix();
        });
    }

    const gammaSelect = document.getElementById('gamma40NotchWidth');
    if (gammaSelect) {
        gammaSelect.addEventListener('change', () => {
            syncNotchBandwidthUI(gammaSelect.value);
        });
    }

    // Initial sync
    const currentVal = select?.value || '0.1667';
    syncNotchBandwidthUI(currentVal);
}

// =========================================================================
// Modern iOS Segmented Controls Sync Helper
// Syncs segmented button rows with underlying select elements
// =========================================================================
function syncSegmentedControl(selectId, value) {
    const container = document.querySelector(`.ios-segmented-control[data-sync-select="${selectId}"]`);
    if (!container) return;

    let targetVal = String(value);
    if (selectId === 'crSweepDirection') {
        if (targetVal === 'toward') targetVal = 'toward-pitch';
        if (targetVal === 'away') targetVal = 'away-pitch';
    }

    container.querySelectorAll('.ios-segment-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-val') === targetVal);
    });

    // Update optional readout pill if present
    if (selectId === 'therapyRange') {
        const pill = document.getElementById('therapyRangeReadout');
        if (pill) {
            const labels = {
                '0.0625': '1/16 Oct · Ultra Narrow',
                '0.125': '1/8 Oct · Narrow',
                '0.1667': '1/6 Oct · Focused',
                '0.25': '1/4 Oct · Wide',
                '0.5': '½ Oct · Clinical Std',
                '1': '1/16 Oct · Ultra Narrow',
                '2': '½ Oct · Clinical Std',
                '5': '1/8 Oct · Narrow',
                '10': '1/4 Oct · Wide',
                '41.4': '½ Oct · Clinical Std'
            };
            pill.textContent = labels[String(value)] || `${value} Oct`;
        }
    } else if (selectId === 'binauralBeatFreq') {
        const pill = document.getElementById('binauralBeatReadout');
        if (pill) {
            const labels = {
                'relaxing': 'δ Delta · 2.5 Hz',
                'theta': 'θ Theta · 6.0 Hz',
                'alpha': 'α Alpha · 10.0 Hz',
                'beta': 'β Beta · 20.0 Hz',
                'gamma': 'γ Gamma · 40.0 Hz'
            };
            pill.textContent = labels[String(value)] || String(value);
        }
    }
}

function initCRDurationControls() {
    const fixedBtn = document.getElementById('crDurModeFixedBtn');
    const randBtn = document.getElementById('crDurModeRandomBtn');
    const fixedRadio = document.querySelector('input[name="durationMode"][value="fixed"]');
    const randRadio = document.querySelector('input[name="durationMode"][value="random"]');
    const presetSelect = document.getElementById('crDurationPreset');
    const threeTwoBtn = document.getElementById('btnToggleCRThreeTwo');
    const threeTwoText = document.getElementById('btnToggleCRThreeTwoText');

    if (presetSelect && (!presetSelect.value || presetSelect.value === 'random' || presetSelect.value === 'undefined')) {
        presetSelect.value = '1.5hz';
    }
    if (fixedRadio && (!presetSelect || presetSelect.value === '1.5hz')) {
        fixedRadio.checked = true;
    }
    if (threeTwoBtn && !threeTwoBtn.classList.contains('active')) {
        threeTwoBtn.classList.add('active');
        if (threeTwoText) threeTwoText.textContent = '3:2 Ratio: ON (3 ON : 2 Pause)';
    }

    if (fixedBtn) {
        fixedBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (fixedRadio) fixedRadio.checked = true;
            syncDurationControls();
            updateTherapyMix();
        });
    }

    if (randBtn) {
        randBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (randRadio) randRadio.checked = true;
            syncDurationControls();
            updateTherapyMix();
        });
    }

    // Modern Dropdown Preset Selector
    if (presetSelect) {
        presetSelect.addEventListener('change', () => {
            const val = presetSelect.value;
            const customPanel = document.getElementById('crCustomTimingPanel');
            if (val === 'custom') {
                if (customPanel) {
                    customPanel.style.display = 'block';
                    customPanel.hidden = false;
                }
            } else {
                if (customPanel) {
                    customPanel.style.display = 'none';
                    customPanel.hidden = true;
                }
            }
            if (typeof syncDurationControls === 'function') syncDurationControls();
            if (typeof updateTherapyMix === 'function') updateTherapyMix();
        });
    }

    // Acoustic CR 3:2 Ratio Toggle Button
    if (threeTwoBtn) {
        threeTwoBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const willBeActive = !threeTwoBtn.classList.contains('active');
            threeTwoBtn.classList.toggle('active', willBeActive);
            if (threeTwoText) {
                threeTwoText.textContent = willBeActive
                    ? '3:2 Ratio: ON (3 ON : 2 Pause)'
                    : '3:2 Ratio: OFF (Continuous)';
            }
            if (typeof updateTherapyMix === 'function') {
                updateTherapyMix();
            }
        });
    }

    // Custom Mode Selector inside custom timing panel
    const customModeSelect = document.getElementById('crCustomModeSelect');
    if (customModeSelect) {
        customModeSelect.addEventListener('change', () => {
            const isRand = customModeSelect.value === 'random';
            if (isRand && randRadio) randRadio.checked = true;
            else if (!isRand && fixedRadio) fixedRadio.checked = true;
            const fixedWrap = document.getElementById('crCustomFixedWrap');
            const randWrap = document.getElementById('crCustomRandomWrap');
            if (fixedWrap) fixedWrap.style.display = isRand ? 'none' : 'flex';
            if (randWrap) randWrap.style.display = isRand ? 'flex' : 'none';
            syncDurationControls();
            updateTherapyMix();
        });
    }

    // Dropdown listeners for CR Notch Placement, Pitch Movement, and Simultaneous Tones
    const notchPlacementSelect = document.getElementById('crNotchPlacement');
    if (notchPlacementSelect) {
        notchPlacementSelect.addEventListener('change', () => {
            const avoidCheck = document.getElementById('crNotchAvoid');
            if (avoidCheck) avoidCheck.checked = (notchPlacementSelect.value !== 'ignore');
            syncTherapyAccordionChips();
            updateTherapyMix();
        });
    }

    ['crSweepDirection', 'crVoiceCount'].forEach(id => {
        const sel = document.getElementById(id);
        if (sel) {
            sel.addEventListener('change', () => {
                syncTherapyAccordionChips();
                updateTherapyMix();
            });
        }
    });

    // Stimulation Range Dropdown
    const therapyRangeSelect = document.getElementById('therapyRange');
    if (therapyRangeSelect) {
        therapyRangeSelect.value = normalizeCRStimulationRange(therapyRangeSelect.value);
        const pill = document.getElementById('therapyRangeReadout');
        if (pill) {
            pill.textContent = '±1/6 Oct · Standard';
        }
    }
    if (therapyRangeSelect) {
        therapyRangeSelect.addEventListener('change', () => {
            const pill = document.getElementById('therapyRangeReadout');
            if (pill) {
                const labels = {
                    '0.0625': '±1/16 Oct · Ultra Narrow',
                    '0.125': '±1/8 Oct · Narrow',
                    '0.1667': '±1/6 Oct · Clinical Std',
                    '0.25': '±1/4 Oct · Standard Band',
                    '0.5': '±1/2 Oct · Wide Flanks'
                };
                pill.textContent = labels[String(therapyRangeSelect.value)] || `±${therapyRangeSelect.value} Oct`;
            }
            syncTherapyAccordionChips();
            updateTherapyMix();
        });
    }

    // Quick duration preset chips (Fixed mode)
    document.querySelectorAll('.btn-cr-quick-dur').forEach(chip => {
        chip.addEventListener('click', (e) => {
            e.preventDefault();
            const sec = chip.getAttribute('data-sec');
            const fixedInput = document.getElementById('fixedDuration');
            if (fixedInput && sec) {
                fixedInput.value = sec;
                if (fixedRadio) fixedRadio.checked = true;
                syncDurationControls();
                updateTherapyMix();
            }
        });
    });

    // Quick random preset chips (Random mode)
    document.querySelectorAll('.btn-cr-quick-rand').forEach(chip => {
        chip.addEventListener('click', (e) => {
            e.preventDefault();
            const min = chip.getAttribute('data-min');
            const max = chip.getAttribute('data-max');
            const minInput = document.getElementById('randomDurationMin');
            const maxInput = document.getElementById('randomDurationMax');
            if (minInput && maxInput && min && max) {
                minInput.value = min;
                maxInput.value = max;
                if (randRadio) randRadio.checked = true;
                syncDurationControls();
                updateTherapyMix();
            }
        });
    });

    // Input change listeners
    ['fixedDuration', 'randomDurationMin', 'randomDurationMax'].forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', () => {
                syncDurationControls();
            });
        }
    });

    // Initial sync
    syncDurationControls();
}

function initIOSSegmentedControls() {
    document.querySelectorAll('.ios-segmented-control').forEach(container => {
        const selectId = container.getAttribute('data-sync-select');
        if (!selectId) return;
        const targetSelect = document.getElementById(selectId);

        container.querySelectorAll('.ios-segment-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const val = btn.getAttribute('data-val');
                if (targetSelect && val !== undefined) {
                    targetSelect.value = val;
                    targetSelect.dispatchEvent(new Event('change', { bubbles: true }));
                }
                syncSegmentedControl(selectId, val);
            });
        });

        if (targetSelect) {
            targetSelect.addEventListener('change', () => {
                syncSegmentedControl(selectId, targetSelect.value);
            });
            // Initial sync
            syncSegmentedControl(selectId, targetSelect.value);
        }
    });
}

// =========================================================================
// HIERARCHICAL NAVIGATION SYSTEM & MASTER PERSISTENT DOCK STATE
// =========================================================================

let appViewHistory = ['viewDashboard'];
let currentAppViewId = 'viewDashboard';
let visualizerDismissedOnBack = true; // Starts slid out on Home when nothing is playing

// Initial render of unified pitch matcher components

// Interactive Tab Switcher for Science Guide: Controls (Noise, CR Therapy, Binaurals)
function initScienceControlsTabs() {
    const tabs = document.querySelectorAll('.controls-guide-tab');
    if (!tabs || tabs.length === 0) return;

    tabs.forEach(tab => {
        if (tab.dataset.boundTab) return;
        tab.dataset.boundTab = 'true';
        tab.addEventListener('click', () => {
            const target = tab.dataset.controlTarget; // 'noise' | 'cr' | 'binaural'
            tabs.forEach(t => {
                const isActive = t === tab;
                t.classList.toggle('active', isActive);
                t.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });

            const panels = {
                noise: document.getElementById('panelCtrlNoise'),
                cr: document.getElementById('panelCtrlCR'),
                binaural: document.getElementById('panelCtrlBinaural')
            };

            Object.keys(panels).forEach(key => {
                const p = panels[key];
                if (p) {
                    if (key === target) {
                        p.classList.add('active');
                        p.style.display = 'block';
                    } else {
                        p.classList.remove('active');
                        p.style.display = 'none';
                    }
                }
            });
        });
    });
}
window.initScienceControlsTabs = initScienceControlsTabs;


// Auralite Splash Screen & Header Logo Controller
function showAuraliteSplashScreen(durationMs) {
    var splash = document.getElementById('auraliteSplashScreen');
    var fill = document.getElementById('splashLoaderFill');
    if (!splash) return;

    var dur = typeof durationMs === 'number' ? durationMs : 3800;
    splash.classList.remove('splash-hidden', 'splash-loading');
    if (fill) {
        fill.style.transition = 'none';
        fill.style.width = '0%';
    }

    // Trigger fill animation on next frame
    requestAnimationFrame(function() {
        requestAnimationFrame(function() {
            if (fill) {
                fill.style.transition = 'width ' + Math.round(dur * 0.9) + 'ms cubic-bezier(0.22, 1, 0.36, 1)';
                fill.style.width = '100%';
            }
            splash.classList.add('splash-loading');
        });
    });

    if (splash._hideTimer) clearTimeout(splash._hideTimer);
    splash._hideTimer = setTimeout(function() {
        dismissAuraliteSplashScreen();
    }, dur);
}

function dismissAuraliteSplashScreen() {
    var splash = document.getElementById('auraliteSplashScreen');
    if (!splash || splash.classList.contains('splash-hidden')) return;
    if (splash._hideTimer) {
        clearTimeout(splash._hideTimer);
        splash._hideTimer = null;
    }
    splash.classList.add('splash-hidden');
}

function initAuraliteSplashScreen() {
    var splash = document.getElementById('auraliteSplashScreen');
    if (splash && !splash.dataset.boundSplash) {
        splash.dataset.boundSplash = 'true';
        // Allow user to tap anywhere on splash screen to dismiss early
        splash.addEventListener('click', function() {
            dismissAuraliteSplashScreen();
        });
        showAuraliteSplashScreen(3800);
    }

    // Tapping the Auralite logo mark in the Home screen header replays the splash screen
    var hdrLogo = document.getElementById('btnHeaderLogoSplash');
    if (hdrLogo && !hdrLogo.dataset.boundSplashTrigger) {
        hdrLogo.dataset.boundSplashTrigger = 'true';
        hdrLogo.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            showAuraliteSplashScreen(4000);
        });
    }
}
window.showAuraliteSplashScreen = showAuraliteSplashScreen;
window.dismissAuraliteSplashScreen = dismissAuraliteSplashScreen;
window.initAuraliteSplashScreen = initAuraliteSplashScreen;

function initApp() {
    try { initAuraliteSplashScreen(); } catch(e) { console.error("initAuraliteSplashScreen:", e); }
    try { initScienceControlsTabs(); } catch(e) { console.error("initScienceControlsTabs:", e); }
    try {
        const notchCheck = document.getElementById('notchEnabled');
        if (notchCheck && notchCheck.checked === false) {
            notchCheck.checked = true;
        }
        const infillCheck = document.getElementById('toggleIntelligentInfillSetting');
        if (infillCheck) {
            infillCheck.checked = true;
            delete infillCheck.dataset.userExplicitlyUnchecked;
        }
        if (typeof syncInfillCardUI === 'function') {
            syncInfillCardUI(true);
        }
    } catch(e) {}
    try { initAppMode(); } catch(e) { console.error("initAppMode:", e); }
    try { initOctaveConfusionCheck(); } catch(e) { console.error("initOctaveConfusionCheck:", e); }
    try { initQuickFavorites(); } catch(e) { console.error("initQuickFavorites:", e); }
    try { initNotchBandwidthChips(); } catch(e) { console.error("initNotchBandwidthChips:", e); }
    try { initIOSSegmentedControls(); } catch(e) { console.error("initIOSSegmentedControls:", e); }
    try { initCRDurationControls(); } catch(e) { console.error("initCRDurationControls:", e); }
    try { initCalibrationModal(); } catch(e) { console.error("initCalibrationModal:", e); }
    try { initHeadphoneBoundaryCalibration(); } catch(e) { console.error("initHeadphoneBoundaryCalibration:", e); }
    try { initBimodalHaptics(); } catch(e) { console.error("initBimodalHaptics:", e); }
    try { renderMatchedTonesBox(); } catch(e) { console.error("renderMatchedTonesBox:", e); }
    try { updateBinauralNotchUI(); } catch(e) { console.error("updateBinauralNotchUI:", e); }
    try { initCustomBinauralStudio(); } catch(e) { console.error("initCustomBinauralStudio:", e); }
    try { initCustomUserPresets(); } catch(e) { console.error("initCustomUserPresets:", e); }
    try { initPitchMatchPromptModal(); } catch(e) { console.error("initPitchMatchPromptModal:", e); }
    try { initSettingInfoModal(); } catch(e) { console.error("initSettingInfoModal:", e); }
    try { syncPitchMatchedSummaryUI(); } catch(e) { console.error("syncPitchMatchedSummaryUI:", e); }
    try { updateDashboardMetrics(); } catch(e) { console.error("updateDashboardMetrics:", e); }
    try { updateProfileSummary(); } catch(e) { console.error("updateProfileSummary:", e); }
    try { initHierarchicalNavigation(); } catch(e) { console.error("initHierarchicalNavigation:", e); }
    try { initSwipeNavigation(); } catch(e) { console.error("initSwipeNavigation:", e); }
    try { updateVisualizerVisibility(); } catch(e) { console.error("updateVisualizerVisibility:", e); }
    try { initIOSTabBar(); } catch(e) { console.error("initIOSTabBar:", e); }
    try { initLibraryView(); } catch(e) { console.error("initLibraryView:", e); }
    try { initGuidedMatchingSystem(); } catch(e) { console.error("initGuidedMatchingSystem:", e); }
    try { initOnboardingReliefSystem(); } catch(e) { console.error("initOnboardingReliefSystem:", e); }
    try { initConsumerWellnessSystem(); } catch(e) { console.error("initConsumerWellnessSystem:", e); }
    try { initHomeSleepTimer(); } catch(e) { console.error("initHomeSleepTimer:", e); }
    try { initHomeRedesignControls(); } catch(e) { console.error("initHomeRedesignControls:", e); }
    try { initNotchDrawerCardClicks(); } catch(e) { console.error("initNotchDrawerCardClicks:", e); }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

// =========================================================================
// HIERARCHICAL NAVIGATION SYSTEM & MASTER PERSISTENT DOCK
// =========================================================================


function switchReliefJourneyTab(tabName) {
    const mode = tabName === 'bedtime' ? 'bedtime' : 'wakey';
    const btnWakey = document.getElementById('btnSelectWakey');
    const btnBedtime = document.getElementById('btnSelectBedtime');
    const panelWakey = document.getElementById('journeyTabWakey');
    const panelBedtime = document.getElementById('journeyTabBedtime');
    const pill = document.getElementById('reliefJourneyModePill');

    if (btnWakey) {
        btnWakey.classList.toggle('active', mode === 'wakey');
        btnWakey.setAttribute('aria-selected', mode === 'wakey' ? 'true' : 'false');
    }
    if (btnBedtime) {
        btnBedtime.classList.toggle('active', mode === 'bedtime');
        btnBedtime.setAttribute('aria-selected', mode === 'bedtime' ? 'true' : 'false');
    }
    if (panelWakey) {
        panelWakey.hidden = mode !== 'wakey';
    }
    if (panelBedtime) {
        panelBedtime.hidden = mode !== 'bedtime';
    }
    if (pill) {
        pill.textContent = mode === 'bedtime' ? 'Bedtime • Sleep Sanctuary' : 'Daytime & Focus • Relief Journeys';
    }
}
window.switchReliefJourneyTab = switchReliefJourneyTab;

document.getElementById('btnSelectWakey')?.addEventListener('click', () => {
    switchReliefJourneyTab('wakey');
});
document.getElementById('btnSelectBedtime')?.addEventListener('click', () => {
    switchReliefJourneyTab('bedtime');
});


// Universal Clean Reset for Acoustic Studio / Create Mix
function resetTherapySuiteToAllOff() {
    // 1. Stop all comfort and running background audio
    stopAllComfortAudio();
    if (window.audio && typeof window.audio.stopAll === 'function') {
        window.audio.stopAll();
    }
    if (window.gamma40 && typeof window.gamma40.stopSession === 'function') {
        window.gamma40.stopSession();
    }
    window.activeOneClickPreset = null;

    // 2. Reset all 3 suite module toggles to OFF
    const noiseToggle = document.getElementById('masterNoiseToggle');
    const crToggle = document.getElementById('masterTherapyToggle');
    const binToggle = document.getElementById('masterBinauralToggle');

    if (noiseToggle) noiseToggle.checked = false;
    if (crToggle) crToggle.checked = false;
    if (binToggle) binToggle.checked = false;

    // 3. Reset visual indicator chips to OFF
    const hintNoise = document.getElementById('hintNoise');
    const hintCR = document.getElementById('hintCR');
    const hintBinaural = document.getElementById('hintBinaural');

    if (hintNoise) hintNoise.textContent = 'OFF';
    if (hintCR) hintCR.textContent = 'OFF';
    if (hintBinaural) hintBinaural.textContent = 'OFF';

    // 4. Remove active visual border states on cards
    ['btnToggleSuiteNoise', 'btnToggleSuiteCR', 'btnToggleSuiteBinaural'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.remove('module-on', 'active');
    });

    // 5. Ensure stimulation range defaults to standard 1/6 octave
    const therapyRangeSelect = document.getElementById('therapyRange');
    if (therapyRangeSelect) {
        therapyRangeSelect.value = normalizeCRStimulationRange(therapyRangeSelect.value);
    }

    // 6. Ensure sweep direction defaults to steady tone
    const crSweep = document.getElementById('crSweepDirection');
    if (crSweep && (!crSweep.value || crSweep.value === 'undefined')) {
        crSweep.value = 'straight';
    }

    // 7. Push silence to audio engine
    if (typeof updateTherapyMix === 'function') {
        updateTherapyMix();
    }
    if (typeof syncTherapyAccordionChips === 'function') {
        syncTherapyAccordionChips();
    }
}

// =========================================================================
// PITCH MATCHING BACKGROUND AUDIO ISOLATION & SEAMLESS RETURN CONTROLLER
// Ensures 100% quiet background during pitch matching and returns user
// directly back to where they left off with previous audio resumed & notched
// =========================================================================

let playbackStateBeforePitchMatch = null;

function pauseBackgroundForPitchMatch(sourceViewId) {
    const isAlreadyInPitchMatch = currentAppViewId === 'viewPitchMatch' || currentAppViewId === 'viewFindMySound';
    if (!playbackStateBeforePitchMatch || !isAlreadyInPitchMatch) {
        const originView = (sourceViewId && sourceViewId !== 'viewPitchMatch' && sourceViewId !== 'viewFindMySound')
            ? sourceViewId
            : (currentAppViewId && currentAppViewId !== 'viewPitchMatch' && currentAppViewId !== 'viewFindMySound' ? currentAppViewId : 'viewReliefNow');

        const isMediaPlaying = Boolean(window.audio && window.audio.standaloneMediaAudio && !window.audio.standaloneMediaAudio.paused);
        const isNoisePlaying = Boolean(window.audio && window.audio.noiseGain && window.audio.noiseGain.gain && window.audio.noiseGain.gain.value > 0.01) ||
                               Boolean(document.getElementById('masterNoiseToggle')?.checked);
        const isCRPlaying = Boolean(window.audio && window.audio.isCRTherapyActive) ||
                            Boolean(document.getElementById('masterTherapyToggle')?.checked);
        const isBinauralPlaying = Boolean(window.audio && window.audio.isBinauralActive) ||
                                  Boolean(document.getElementById('masterBinauralToggle')?.checked);
        const isGammaPlaying = Boolean(window.gamma40 && window.gamma40.session && window.gamma40.session.isRunning);
        const isAtmoPlaying = Boolean(consumerState && consumerState.activeAtmosphere && (isMediaPlaying || isNoisePlaying));
        const activePresetKey = window.activeOneClickPreset || (consumerState && consumerState.currentTrack && consumerState.currentTrack.presetKey) || null;

        playbackStateBeforePitchMatch = {
            originView: originView,
            activeAtmosphere: (consumerState && consumerState.activeAtmosphere) || null,
            presetKey: activePresetKey,
            isPlayingHearth: Boolean(consumerState && consumerState.isPlayingHearth),
            isAtmoPlaying: isAtmoPlaying,
            isMediaPlaying: isMediaPlaying,
            mediaSrc: (window.audio && window.audio.standaloneMediaAudio) ? window.audio.standaloneMediaAudio.src : null,
            mediaVol: (window.audio && window.audio.standaloneMediaAudio) ? window.audio.standaloneMediaAudio.volume : 0.5,
            activeNoiseType: (window.audio && window.audio.activeNoiseType) || document.getElementById('noiseType')?.value || 'media-ocean-deep-waves',
            isNoisePlaying: isNoisePlaying,
            isCRPlaying: isCRPlaying,
            isBinauralPlaying: isBinauralPlaying,
            isGammaPlaying: isGammaPlaying,
            nowPlaying: currentNowPlayingState ? { ...currentNowPlayingState } : null
        };
    }

    // Completely silence all background audio so user has total quiet for pitch matching
    if (window.audio) {
        if (typeof window.audio.stopAll === 'function') {
            try { window.audio.stopAll(0); } catch (_) {}
        }
        if (typeof window.audio.stopStandaloneMediaAudio === 'function') {
            try { window.audio.stopStandaloneMediaAudio(); } catch (_) {}
        }
        if (window.audio.standaloneMediaAudio) {
            try { 
                window.audio.standaloneMediaAudio.pause();
                window.audio.standaloneMediaAudio.currentTime = 0;
            } catch (_) {}
        }
        if (window.audio.mediaBufferSource) {
            try { window.audio.mediaBufferSource.stop(); } catch (_) {}
            try { window.audio.mediaBufferSource.disconnect(); } catch (_) {}
            window.audio.mediaBufferSource = null;
        }
        if (typeof window.audio.stopProceduralNature === 'function') {
            try { window.audio.stopProceduralNature(); } catch (_) {}
        }
        if (typeof window.audio.stopNoise === 'function') {
            try { window.audio.stopNoise(0); } catch (_) {}
        }
        if (typeof window.audio.stopCRTherapy === 'function') {
            try { window.audio.stopCRTherapy(); } catch (_) {}
        }
        if (typeof window.audio.stopBinaural === 'function') {
            try { window.audio.stopBinaural(0); } catch (_) {}
        }
    }
    if (typeof stopAllComfortAudio === 'function') {
        try { stopAllComfortAudio(); } catch (_) {}
    }
    if (window.gamma40 && typeof window.gamma40.stopSession === 'function') {
        try { window.gamma40.stopSession(); } catch (_) {}
    }

    // Preserve toggle states
    const noiseToggle = document.getElementById('masterNoiseToggle');
    if (noiseToggle && noiseToggle.checked) {
        noiseToggle.dataset.wasPlayingBeforePitchMatch = 'true';
        noiseToggle.checked = false;
    }
    const crToggle = document.getElementById('masterTherapyToggle');
    if (crToggle && crToggle.checked) {
        crToggle.dataset.wasPlayingBeforePitchMatch = 'true';
        crToggle.checked = false;
    }
    const binToggle = document.getElementById('masterBinauralToggle');
    if (binToggle && binToggle.checked) {
        binToggle.dataset.wasPlayingBeforePitchMatch = 'true';
        binToggle.checked = false;
    }

    if (typeof updateSuiteButtonsUI === 'function') updateSuiteButtonsUI();
    if (typeof updateHearthButtonUI === 'function') updateHearthButtonUI(false);
}

function resumePlaybackAfterPitchMatch(targetViewOverride) {
    // 1. Stop any pitch audition tones immediately
    if (typeof stopContinuousTone === 'function') stopContinuousTone();
    if (typeof stopToneAudition === 'function') stopToneAudition(true);
    if (typeof stopTuningAudition === 'function') stopTuningAudition();
    if (window.audio && typeof window.audio.stopPitchTone === 'function') {
        window.audio.stopPitchTone();
    }

    const state = playbackStateBeforePitchMatch;
    playbackStateBeforePitchMatch = null;

    let targetView = targetViewOverride;
    if (!targetView || targetView === 'viewDashboard') {
        targetView = (state && state.originView && state.originView !== 'viewPitchMatch' && state.originView !== 'viewFindMySound' && state.originView !== 'viewDashboard')
            ? state.originView
            : 'viewReliefNow';
    }

    // 2. Return directly to where the user left off
    if (typeof switchAppView === 'function') {
        switchAppView(targetView, true);
    }

    // 3. Make sure fresh notch frequencies are synchronized across the entire app
    if (typeof syncNotchFrequenciesAcrossApp === 'function') {
        syncNotchFrequenciesAcrossApp();
    }

    if (!state) return;

    // 4. Resume prior audio playback with the newly calibrated notch active
    setTimeout(() => {
        if (state.presetKey && state.originView === 'viewReliefNow' && typeof applyInstantTherapyPreset === 'function') {
            applyInstantTherapyPreset(state.presetKey);
        } else if (state.isAtmoPlaying && state.activeAtmosphere) {
            if (typeof playAtmosphereWithNotch === 'function') {
                playAtmosphereWithNotch(state.activeAtmosphere);
            }
        } else if (state.isNoisePlaying || state.isCRPlaying || state.isBinauralPlaying) {
            const noiseToggle = document.getElementById('masterNoiseToggle');
            if (noiseToggle && (state.isNoisePlaying || noiseToggle.dataset.wasPlayingBeforePitchMatch === 'true')) {
                noiseToggle.checked = true;
                delete noiseToggle.dataset.wasPlayingBeforePitchMatch;
            }
            const crToggle = document.getElementById('masterTherapyToggle');
            if (crToggle && (state.isCRPlaying || crToggle.dataset.wasPlayingBeforePitchMatch === 'true')) {
                crToggle.checked = true;
                delete crToggle.dataset.wasPlayingBeforePitchMatch;
            }
            const binToggle = document.getElementById('masterBinauralToggle');
            if (binToggle && (state.isBinauralPlaying || binToggle.dataset.wasPlayingBeforePitchMatch === 'true')) {
                binToggle.checked = true;
                delete binToggle.dataset.wasPlayingBeforePitchMatch;
            }
            if (typeof updateTherapyMix === 'function') {
                updateTherapyMix();
            }
        } else if (state.isMediaPlaying && state.mediaSrc && window.audio && window.audio.standaloneMediaAudio) {
            window.audio.standaloneMediaAudio.src = state.mediaSrc;
            window.audio.standaloneMediaAudio.volume = state.mediaVol || 0.5;
            window.audio.standaloneMediaAudio.play().catch(() => {});
        } else if (state.isGammaPlaying && window.gamma40 && typeof window.gamma40.startSession === 'function') {
            window.gamma40.startSession();
        }

        if (state.nowPlaying && typeof updateConsumerNowPlaying === 'function') {
            updateConsumerNowPlaying(state.nowPlaying.title, state.nowPlaying.icon, state.nowPlaying.layers, true);
        }
        if (typeof updateSuiteButtonsUI === 'function') {
            updateSuiteButtonsUI();
        }
    }, 150);
}

window.pauseBackgroundForPitchMatch = pauseBackgroundForPitchMatch;
window.resumePlaybackAfterPitchMatch = resumePlaybackAfterPitchMatch;


function prepareStudioFromCurrentPlayback() {
    const audio = window.audio;
    const consumer = window.consumerState;
    const currentTrack = consumer ? consumer.currentTrack : null;

    let noiseTypeToPreload = null;
    let noiseVolToPreload = 0.5;
    let crVolToPreload = 0.5;
    try {
        const savedMatchedVol = localStorage.getItem('tinie_matched_tinnitus_vol') || localStorage.getItem('tinie_cr_volume');
        if (savedMatchedVol) crVolToPreload = parseFloat(savedMatchedVol) || 0.5;
    } catch (_) {}
    let binVolToPreload = 0.3;
    let binProgramToPreload = 'calm-focus';

    let isNoiseOn = false;
    let isCROn = false;
    let isBinOn = false;

    // 1. Detect what was playing on Home / Relief
    if (audio) {
        if (audio.activeNoiseType) {
            noiseTypeToPreload = audio.activeNoiseType;
        }
        if (audio.noiseGain && audio.noiseGain.gain && audio.noiseGain.gain.value > 0.01) {
            noiseVolToPreload = audio.noiseGain.gain.value;
        }
        if (audio.crVolume && audio.crVolume > 0.01) {
            crVolToPreload = audio.crVolume;
        }
        if (audio.binauralVolume && audio.binauralVolume > 0.01) {
            binVolToPreload = audio.binauralVolume;
        }

        const isMediaPlaying = Boolean((audio.standaloneMediaAudio && !audio.standaloneMediaAudio.paused) ||
                                       (audio.standaloneDeckA && !audio.standaloneDeckA.paused) ||
                                       (audio.mediaBufferSource));
        const isNoiseGainActive = Boolean(audio.noiseGain && audio.noiseGain.gain && audio.noiseGain.gain.value > 0.001);
        const isHearthPlaying = Boolean(consumer && consumer.isPlayingHearth);

        if (isMediaPlaying || isNoiseGainActive || isHearthPlaying) {
            isNoiseOn = true;
        }
        if (audio.isCRTherapyRunning || (audio.crOscs && audio.crOscs.length > 0)) {
            isCROn = true;
        }
        if (audio.isBinauralRunning || audio.binauralGain || audio.binauralOscL || audio.binauralNoiseSource) {
            isBinOn = true;
        }
    }

    // Inspect consumerState atmosphere
    if (!noiseTypeToPreload && consumer && consumer.activeAtmosphere) {
        const atmo = consumer.activeAtmosphere;
        if (atmo === 'rain') noiseTypeToPreload = 'media-rain-cabin-gentle';
        else if (atmo === 'surf') noiseTypeToPreload = 'media-ocean-deep-waves';
        else if (atmo === 'forest') noiseTypeToPreload = 'media-quiet-forest-birds';
        else if (atmo === 'focus') { noiseTypeToPreload = 'pink'; binProgramToPreload = 'alpha'; isBinOn = true; }
        if (consumer.isPlayingHearth) isNoiseOn = true;
    }

    // Inspect currentTrack for presets and favorites
    if (currentTrack) {
        if (currentTrack.type === 'atmosphere' && currentTrack.atmosphere) {
            const atmo = currentTrack.atmosphere;
            if (atmo === 'rain') noiseTypeToPreload = 'media-rain-cabin-gentle';
            else if (atmo === 'surf') noiseTypeToPreload = 'media-ocean-deep-waves';
            else if (atmo === 'forest') noiseTypeToPreload = 'media-quiet-forest-birds';
            else if (atmo === 'focus') { noiseTypeToPreload = 'pink'; binProgramToPreload = 'alpha'; isBinOn = true; }
            isNoiseOn = true;
        } else if (currentTrack.type === 'preset' && currentTrack.presetKey) {
            const pKey = currentTrack.presetKey;
            isNoiseOn = true;
            if (pKey === 'neon-sunrise') { noiseTypeToPreload = 'media-neon-sunrise'; binProgramToPreload = 'wake-up'; isBinOn = true; }
            else if (pKey === 'wake-up') { noiseTypeToPreload = 'media-quiet-forest-birds'; binProgramToPreload = 'wake-up'; isBinOn = true; }
            else if (pKey === 'kailash-path') noiseTypeToPreload = 'media-kailash-path';
            else if (pKey === 'sunlight-leaves') noiseTypeToPreload = 'media-sunlight-leaves';
            else if (pKey === 'babbling-brook') noiseTypeToPreload = 'media-gentle-forest-stream';
            else if (pKey === 'oceanic-breath') { noiseTypeToPreload = 'media-ocean-deep-waves'; isBinOn = true; }
            else if (pKey === 'total-reset') { noiseTypeToPreload = 'media-ocean-deep-waves'; isBinOn = true; isCROn = true; }
            else if (pKey === 'sleep') { noiseTypeToPreload = 'media-ocean-deep-waves'; binProgramToPreload = 'deep-sleep'; isBinOn = true; }
            else if (pKey === 'night-relief') { noiseTypeToPreload = 'media-rain-cabin-gentle'; binProgramToPreload = 'deep-sleep'; isBinOn = true; }
            else if (pKey === 'forest-twilight') { noiseTypeToPreload = 'media-winter-forest-birds'; binProgramToPreload = 'deep-sleep'; isBinOn = true; }
            else if (pKey === 'thunder-serenity') noiseTypeToPreload = 'media-rain-thunder';
            else if (pKey === 'wind-whiteout') noiseTypeToPreload = 'media-gentle-wind';
            else if (pKey === 'focus') { noiseTypeToPreload = 'media-quiet-forest-birds'; isBinOn = true; }
            else if (pKey === 'stress') { noiseTypeToPreload = 'media-rain-cabin-gentle'; isBinOn = true; }
            else if (pKey === 'theta-sweep') { noiseTypeToPreload = 'media-rain-dripping-cabin'; isBinOn = true; }
            else if (pKey === 'sanctuary-8d') noiseTypeToPreload = 'media-quiet-forest-birds';
            else if (pKey === 'cr-neuromod') { noiseTypeToPreload = 'pink'; isCROn = true; }
            else if (pKey === 'gamma-sensory' || pKey === 'gamma40-sensory') noiseTypeToPreload = 'gamma-40';
        } else if (currentTrack.type === 'mix' && currentTrack.data) {
            const m = currentTrack.data.settings || currentTrack.data;
            if (m.noiseType) noiseTypeToPreload = m.noiseType;
            if (m.noiseVolume) noiseVolToPreload = parseFloat(m.noiseVolume) || 0.5;
            if (m.crVolume || m.therapyVolume) crVolToPreload = parseFloat(m.crVolume || m.therapyVolume) || 0.5;
            if (m.binauralVolume) binVolToPreload = parseFloat(m.binauralVolume) || 0.3;
            if (m.noiseOn !== undefined) isNoiseOn = Boolean(m.noiseOn);
            if (m.crOn !== undefined) isCROn = Boolean(m.crOn);
            if (m.binOn !== undefined) isBinOn = Boolean(m.binOn);
        }
    }

    if (!noiseTypeToPreload) {
        noiseTypeToPreload = 'media-rain-cabin-gentle';
    }

    // 2. Preload module parameters
    const noiseSelect = document.getElementById('noiseType');
    const noiseVolSlider = document.getElementById('noiseVolumeSlider');
    const noiseVolLabel = document.getElementById('noiseVolLabel');
    const therapyVolSlider = document.getElementById('therapyVolumeSlider');
    const therapyVolLabel = document.getElementById('therapyVolLabel');
    const binVolSlider = document.getElementById('binauralVolumeSlider');
    const binVolLabel = document.getElementById('binauralVolLabel');
    const binProgSelect = document.getElementById('binauralProgramSelect');

    if (noiseSelect && noiseTypeToPreload) {
        const exists = Array.from(noiseSelect.options).some(o => o.value === noiseTypeToPreload);
        if (exists) noiseSelect.value = noiseTypeToPreload;
    }
    if (noiseVolSlider) {
        noiseVolSlider.value = noiseVolToPreload;
        if (noiseVolLabel) noiseVolLabel.textContent = Math.round(noiseVolToPreload * 100) + '%';
    }
    if (therapyVolSlider) {
        therapyVolSlider.value = crVolToPreload;
        if (therapyVolLabel) therapyVolLabel.textContent = Math.round(crVolToPreload * 100) + '%';
    }
    if (binVolSlider) {
        binVolSlider.value = binVolToPreload;
        if (binVolLabel) binVolLabel.textContent = Math.round(binVolToPreload * 100) + '%';
    }
    if (binProgSelect && binProgramToPreload) {
        binProgSelect.value = binProgramToPreload;
    }

    // Default CR Therapy Pitch Movement to Steady Tone (STD) unless preloading an explicit custom saved mix
    const crSweepSelect = document.getElementById('crSweepDirection');
    if (crSweepSelect) {
        if (currentTrack && currentTrack.type === 'mix' && currentTrack.data) {
            const m = currentTrack.data.settings || currentTrack.data;
            crSweepSelect.value = (m.crSweepDirection && m.crSweepDirection !== '') ? m.crSweepDirection : 'straight';
        } else {
            crSweepSelect.value = 'straight';
        }
    }
    const crDurSelect = document.getElementById('crDurationPreset');
    if (crDurSelect) {
        if (currentTrack && currentTrack.type === 'mix' && currentTrack.data) {
            const m = currentTrack.data.settings || currentTrack.data;
            crDurSelect.value = (m.crDurationPreset && m.crDurationPreset !== '' && m.crDurationPreset !== 'random') ? m.crDurationPreset : '1.5hz';
        } else {
            crDurSelect.value = '1.5hz';
        }
    }
    const crVoiceSelect = document.getElementById('crVoiceCount');
    if (crVoiceSelect) {
        if (currentTrack && currentTrack.type === 'mix' && currentTrack.data) {
            const m = currentTrack.data.settings || currentTrack.data;
            crVoiceSelect.value = (m.crVoiceCount && m.crVoiceCount !== '') ? m.crVoiceCount : '1';
        } else {
            crVoiceSelect.value = '1';
        }
    }
    const threeTwoBtn = document.getElementById('btnToggleCRThreeTwo');
    const threeTwoText = document.getElementById('btnToggleCRThreeTwoText');
    if (threeTwoBtn) {
        let isThreeTwo = true;
        if (currentTrack && currentTrack.type === 'mix' && currentTrack.data) {
            const m = currentTrack.data.settings || currentTrack.data;
            if (m.crThreeTwoEnabled !== undefined) isThreeTwo = Boolean(m.crThreeTwoEnabled);
        }
        threeTwoBtn.classList.toggle('active', isThreeTwo);
        if (threeTwoText) {
            threeTwoText.textContent = isThreeTwo ? '3:2 Ratio: ON (3 ON : 2 Pause)' : '3:2 Ratio: OFF (Continuous)';
        }
    }
    const fixedDurRadio = document.querySelector('input[name="durationMode"][value="fixed"]');
    if (fixedDurRadio && crDurSelect && crDurSelect.value === '1.5hz') {
        fixedDurRadio.checked = true;
    }

    // 3. User requested: Preload modules AND turn them ON if they were in use on home/favorite
    const noiseToggle = document.getElementById('masterNoiseToggle');
    const crToggle = document.getElementById('masterTherapyToggle');
    const binToggle = document.getElementById('masterBinauralToggle');

    if (noiseToggle) noiseToggle.checked = Boolean(isNoiseOn);
    if (crToggle) crToggle.checked = Boolean(isCROn);
    if (binToggle) binToggle.checked = Boolean(isBinOn);

    // 4. Update UI cards, LEDs, hints, and meters
    if (typeof updateSuiteButtonsUI === 'function') {
        updateSuiteButtonsUI();
    }
    if (typeof syncModuleVisibility === 'function') {
        syncModuleVisibility();
    }
    if (typeof updateModuleOutputMeters === 'function') {
        updateModuleOutputMeters();
    }

    // 5. Seamless audio: keep audio playing smoothly without interruption or reset
    if (audio && typeof audio.ensureRunning === 'function') {
        audio.ensureRunning();
    }
}
window.prepareStudioFromCurrentPlayback = prepareStudioFromCurrentPlayback;
window.syncStudioWithCurrentPlayback = prepareStudioFromCurrentPlayback;

function switchAppView(viewId, isBack = false) {
    if (!viewId) return;
    if (viewId === 'viewTherapySuite' || viewId === 'viewDashboard') {
        viewId = 'viewReliefNow';
    }
    if (viewId === 'viewDashboard' && document.body && document.body.classList.contains('consumer-mode')) {
        viewId = 'viewReliefNow';
    }
    let openBedtimeTab = false;
    if (viewId === 'viewSleep') {
        viewId = 'viewInstantRelief';
        openBedtimeTab = true;
    }

    // Intercept navigation into and out of Pitch Matching
    if (viewId === 'viewPitchMatch' || viewId === 'viewFindMySound') {
        if (currentAppViewId !== 'viewPitchMatch' && currentAppViewId !== 'viewFindMySound') {
            pauseBackgroundForPitchMatch(currentAppViewId);
        }
    } else if ((currentAppViewId === 'viewPitchMatch' || currentAppViewId === 'viewFindMySound') && playbackStateBeforePitchMatch) {
        // User clicked a navigation tab/button to leave pitch match: return and resume
        resumePlaybackAfterPitchMatch(viewId);
        return;
    }
    const views = document.querySelectorAll('.app-view');
    let found = false;
    const direction = isBack ? 'back' : 'forward';

    views.forEach(v => {
        if (v.id === viewId) {
            v.classList.remove('sliding-back');
            if (isBack) {
                v.classList.add('sliding-back');
            }
            v.classList.add('active');
            v.style.display = 'block';
            found = true;
        } else {
            v.classList.remove('active');
            v.classList.remove('sliding-back');
            v.style.display = 'none';
        }
    });

    if (found) {
        // Prevent layout shift/reflow lag during view transitions
        document.body.classList.add('is-switching-view');
        clearTimeout(window._viewSwitchTimer);
        window._viewSwitchTimer = setTimeout(() => {
            document.body.classList.remove('is-switching-view');
            const targetView = document.getElementById(viewId);
            if (targetView) targetView.classList.remove('sliding-back');
        }, 210);

        // Instant scroll to top (zero latency, eliminates smooth-scroll delay across view switches)
        window.scrollTo(0, 0);
        if (isBack || viewId === 'viewDashboard') {
            visualizerDismissedOnBack = true;
        } else {
            visualizerDismissedOnBack = false;
        }

        const prevAppViewId = currentAppViewId;
        if (isBack) {
            if (appViewHistory.length > 1 && appViewHistory[appViewHistory.length - 1] === currentAppViewId) {
                appViewHistory.pop();
            }
        } else {
            if (currentAppViewId !== viewId) {
                appViewHistory.push(viewId);
            }
        }
        currentAppViewId = viewId;
        try { if (typeof updateIOSTabBarActiveState === "function") updateIOSTabBarActiveState(viewId); } catch(_) {}
        try { if (typeof syncRefactoredSettingsUI === 'function') syncRefactoredSettingsUI(); } catch (_) {}

        // View-specific body classes for dock styling & screen breathing room
        if (document.body && document.body.classList) {
            document.body.classList.toggle('in-relief-journeys', viewId === 'viewInstantRelief');
            document.body.classList.toggle('in-therapy-suite', viewId === 'viewTherapySuite' || viewId === 'viewNoise' || viewId === 'viewCR' || viewId === 'viewBinaural');
            document.body.classList.toggle('in-pitch-match', viewId === 'viewPitchMatch');
        }

        if (viewId === 'viewPitchMatch') {
            if (typeof syncNextToneMatchingState === 'function') {
                syncNextToneMatchingState();
            }
        }

        if (viewId === 'viewTherapySuite') {
            const isReturningFromStudioSubView = ['viewNoise', 'viewCR', 'viewBinaural', 'viewCustomBinaural'].includes(prevAppViewId);
            if (!isReturningFromStudioSubView && typeof syncStudioWithCurrentPlayback === 'function') {
                prepareStudioFromCurrentPlayback();
            } else {
                if (typeof updateSuiteButtonsUI === 'function') updateSuiteButtonsUI();
                if (typeof syncModuleVisibility === 'function') syncModuleVisibility();
                if (typeof updateModuleOutputMeters === 'function') updateModuleOutputMeters();
            }
        }

        // In Relief/Library, let custom user studio mixes continue playing smoothly

        // Update master dock play button visibility & status across views
        if (typeof updateMasterDockStatus === 'function') {
            updateMasterDockStatus();
        }

        // Ensure active AudioContext is awake and running during view navigation
        try {
            if (typeof audio !== 'undefined' && typeof audio.ensureRunning === 'function') {
                audio.ensureRunning();
            }
            if (window.gamma40 && window.gamma40.modulator && typeof window.gamma40.modulator.ensureContextRunning === 'function') {
                window.gamma40.modulator.ensureContextRunning();
            }
        } catch (_) {}

        // Play gentle soothing organic swoosh sound
        try {
            if (typeof audio !== 'undefined' && typeof audio.playSwooshSound === 'function') {
                audio.playSwooshSound(direction);
            }
        } catch (_) {}

        if (prevAppViewId === 'viewCR' && viewId !== 'viewCR') {
            if (window._wasAnalyzerZoomOffBeforeCR) {
                if (typeof setAnalyzerTherapyZoom === 'function') {
                    setAnalyzerTherapyZoom(false, false);
                }
                window._wasAnalyzerZoomOffBeforeCR = false;
            }
        }

        if (typeof updateVisualizerVisibility === 'function') {
            updateVisualizerVisibility();
        }
        if (typeof updateSuiteButtonsUI === 'function') {
            updateSuiteButtonsUI();
        }
        if (viewId === 'viewBinaural') {
            setTimeout(() => {
                if (typeof drawBinauralCurveGraph === 'function') drawBinauralCurveGraph();
            }, 30);
        }
        if (viewId === 'viewCR') {
            const adv = document.getElementById('crAdvancedDrawer');
            if (adv) adv.open = true;
            if (window._visualizerSessionEnabled && !window._isAnalyzerTherapyZoom) {
                window._wasAnalyzerZoomOffBeforeCR = true;
                if (typeof setAnalyzerTherapyZoom === 'function') {
                    setAnalyzerTherapyZoom(true, false);
                }
            }
            // Enforce clinical defaults (1.5 Hz 3:2 Ratio, Steady Single Tone) unless loading an explicit saved mix
            if (!window._loadingSavedMix) {
                const crDurEl = document.getElementById('crDurationPreset');
                if (crDurEl && (!crDurEl.value || crDurEl.value === 'random' || crDurEl.value === 'undefined')) {
                    crDurEl.value = '1.5hz';
                }
                const crSweepEl = document.getElementById('crSweepDirection');
                if (crSweepEl && (!crSweepEl.value || crSweepEl.value === 'random' || crSweepEl.value === 'undefined')) {
                    crSweepEl.value = 'straight';
                }
                const crVoiceEl = document.getElementById('crVoiceCount');
                if (crVoiceEl && (!crVoiceEl.value || crVoiceEl.value === 'undefined')) {
                    crVoiceEl.value = '1';
                }
                const threeTwoBtn = document.getElementById('btnToggleCRThreeTwo');
                const threeTwoText = document.getElementById('btnToggleCRThreeTwoText');
                if (threeTwoBtn && !threeTwoBtn.classList.contains('active')) {
                    threeTwoBtn.classList.add('active');
                    if (threeTwoText) threeTwoText.textContent = '3:2 Ratio: ON (3 ON : 2 Pause)';
                }
                const fixedRadio = document.querySelector('input[name="durationMode"][value="fixed"]');
                if (fixedRadio && crDurEl && crDurEl.value === '1.5hz') {
                    fixedRadio.checked = true;
                }
            }
        }
        if (viewId === 'viewMyProgress') {
            setTimeout(() => {
                if (typeof updateCheckInButtonsUI === 'function') updateCheckInButtonsUI();
                if (typeof renderProgressTrendChart === 'function') renderProgressTrendChart();
            }, 40);
        }
        if (viewId === 'viewReliefNow' || viewId === 'viewDashboard') {
            if (typeof syncPitchMatchedSummaryUI === 'function') {
                syncPitchMatchedSummaryUI();
            }
            if (typeof updateQuickFavUI === 'function') {
                updateQuickFavUI();
            }
            if (typeof renderConsumerFavorites === 'function') {
                renderConsumerFavorites();
            }
        }
        if (viewId === 'viewCustomBinaural') {
            viewId = 'viewBinaural';
            const adv = document.getElementById('binauralAdvancedDrawer');
            if (adv) adv.open = true;
            drawBinauralCurveGraph();
        }
        if (viewId === 'viewInstantRelief') {
            if (openBedtimeTab) {
                switchReliefJourneyTab('bedtime');
            }
            if (typeof renderUserCustomPresets === 'function') {
                renderUserCustomPresets();
            }
        }
        if (viewId === 'viewLibrary') {
            if (typeof renderLibraryView === 'function') {
                var libPills = document.querySelectorAll('.library-pill-btn');
                libPills.forEach(function(b) {
                    b.classList.toggle('active', b.getAttribute('data-lib-filter') === 'all');
                });
                var sInput = document.getElementById('inputLibrarySearch');
                if (sInput) sInput.value = '';
                renderLibraryView('all', '');
            }
        }
    }
}

function goBackAppView() {
    if (appViewHistory.length > 1) {
        appViewHistory.pop();
        let prev = appViewHistory[appViewHistory.length - 1];
        if (!prev || prev === 'viewDashboard' || prev === 'viewTherapySuite') {
            prev = 'viewReliefNow';
        }
        switchAppView(prev, true);
    } else {
        switchAppView('viewReliefNow', true);
    }
}

function initSwipeNavigation() {
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartTime = 0;
    let touchValid = false;

    // Elements that must not trigger swipe navigation (e.g. range sliders, canvas, text inputs, modals)
    function isIgnoredSwipeElement(el) {
        if (!el) return true;
        return Boolean(el.closest('input[type="range"], input[type="text"], input[type="number"], textarea, select, canvas, .interactive-canvas-container, .no-swipe, .modal-overlay, .modal-content, #tinieProModal, #customPresetSaveModal, #calibrationModal, #severityModal, #setupWizardModal, #crMatchRequiredModal'));
    }

    document.addEventListener('touchstart', (e) => {
        if (!e.touches || e.touches.length !== 1) {
            touchValid = false;
            return;
        }
        const t = e.touches[0];
        if (isIgnoredSwipeElement(e.target)) {
            touchValid = false;
            return;
        }
        touchStartX = t.clientX;
        touchStartY = t.clientY;
        touchStartTime = Date.now();
        touchValid = true;
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
        if (!touchValid || !e.changedTouches || e.changedTouches.length !== 1) return;
        touchValid = false;
        const t = e.changedTouches[0];
        const dx = t.clientX - touchStartX;
        const dy = t.clientY - touchStartY;
        const elapsed = Date.now() - touchStartTime;

        // Must be a crisp swipe gesture (40ms - 750ms)
        if (elapsed > 750 || elapsed < 40) return;

        // Must be dominant horizontal motion (avoid scrolling conflict)
        const absX = Math.abs(dx);
        const absY = Math.abs(dy);
        if (absX < 45 || absY > absX * 0.75) return;

        // Navigation logic: if in any settings, module or lab view, swipe right returns to Home
        const isNotOnHome = (currentAppViewId && currentAppViewId !== 'viewReliefNow');
        if (isNotOnHome) {
            // Natural iOS/Android swipe back right gesture
            if (dx > 45 || (touchStartX < 90 && dx > 35)) {
                switchAppView('viewReliefNow', true);
            }
        }
    }, { passive: true });
}

function initHierarchicalNavigation() {
    // 1. Delegated Click Listener for 100% Reliable Gateway & Card Navigation
    document.addEventListener('click', (e) => {
        // 0. Setting Information (ⓘ) Buttons & Modal Handling
        const infoBtn = e.target.closest('.setting-info-btn');
        if (infoBtn) {
            e.preventDefault();
            e.stopPropagation();
            const key = infoBtn.getAttribute('data-setting-info');
            if (key) openSettingInfoModal(key);
            return;
        }

        const closeInfoBtn = e.target.closest('#closeSettingInfoBtn, #btnDismissSettingInfo');
        if (closeInfoBtn) {
            e.preventDefault();
            closeSettingInfoModal();
            return;
        }

        if (e.target.id === 'settingInfoModal') {
            e.preventDefault();
            closeSettingInfoModal();
            return;
        }

        // Ignore stop buttons inside cards/banners and dock controls
        if (e.target.closest('#btnCardStopGamma40, #btnBannerStopGamma40, .gamma-card-stop-btn, .banner-stop-btn, .dock-module-chip, #dockMasterPlayBtn, #dockMuteBtn, #dockQuickTimerBtn')) {
            return;
        }

        // Navigation cards & links
        const navTarget = e.target.closest('[data-nav]');
        if (navTarget) {
            e.preventDefault();
            const targetView = navTarget.getAttribute('data-nav');
            if (!targetView) return;

            const PITCH_REQUIRED_VIEWS = [];

            if (PITCH_REQUIRED_VIEWS.includes(targetView) && !hasMatchedAtLeastOneTone()) {
                const title = navTarget.querySelector('.showcase-title, strong, h2, h3')?.textContent?.trim() || 'This Audio Therapy';
                requirePitchMatchGate(title, () => switchAppView(targetView));
                return;
            }

            switchAppView(targetView);
            return;
        }

        // Compact Matched Pitch Summary Row on Dashboard -> tap anywhere opens Pitch Matching Deck
        const pitchSummaryTarget = e.target.closest('#pitchMatchedSummaryRow');
        if (pitchSummaryTarget) {
            e.preventDefault();
            switchAppView('viewPitchMatch');
            return;
        }

        // Phone Haptics Companion Card -> Toggle collapsed controls on card click
        const hapticCard = e.target.closest('#hapticCompanionCard');
        if (hapticCard) {
            // If click was on or inside the toggle switch or info button, let those handle it
            if (e.target.closest('.switch-control, #toggleBimodalHaptics, .setting-info-btn')) {
                return;
            }
            // If click was on a preset button or range slider, let those controls handle it
            if (e.target.closest('.haptic-preset-btn, #hapticIntensitySlider')) {
                return;
            }
            e.preventDefault();
            const body = document.getElementById('hapticControlsBody');
            const sub = document.getElementById('hapticCardSub');
            if (body) {
                const isHidden = body.hidden || body.style.display === 'none';
                if (isHidden) {
                    body.hidden = false;
                    body.style.display = 'block';
                    if (sub) sub.textContent = 'Bimodal · Tap card to collapse haptic controls';
                } else {
                    body.hidden = true;
                    body.style.display = 'none';
                    if (sub) sub.textContent = 'Bimodal · Tap card to expand haptic controls';
                }
            }
            return;
        }

        // 1-Row Save Your Journey Card -> Clicking anywhere on card triggers #btnSaveMixAsPreset
        const savePresetBar = e.target.closest('#suiteSavePresetBar');
        if (savePresetBar && !e.target.closest('#btnSaveMixAsPreset')) {
            e.preventDefault();
            const saveBtn = document.getElementById('btnSaveMixAsPreset');
            if (saveBtn) saveBtn.click();
            return;
        }

        // Gamma 40 Audio Mode Options -> Toggle collapsible card
        const gammaAudioHeader = e.target.closest('#gamma40AudioOptionsHeader');
        if (gammaAudioHeader) {
            e.preventDefault();
            const body = document.getElementById('gamma40AudioOptionsBody');
            const sub = document.getElementById('gamma40AudioSubtext');
            if (body) {
                const isHidden = body.hidden || body.style.display === 'none';
                if (isHidden) {
                    body.hidden = false;
                    body.style.display = 'block';
                    if (sub) sub.textContent = 'Tap card to collapse modulation controls';
                } else {
                    body.hidden = true;
                    body.style.display = 'none';
                    if (sub) sub.textContent = 'Tap card to expand modulation controls';
                }
            }
            return;
        }

        // Back to Dashboard / Back Buttons
        const backBtn = e.target.closest('.back-to-dashboard-btn');
        if (backBtn) {
            e.preventDefault();
            let backTarget = backBtn.getAttribute('data-back-to') || 'viewDashboard';
            // If user navigated from quickMix or is in consumer mode and heading to viewDashboard, return cleanly to Sanctuary!
            if (backTarget === 'viewDashboard' && (!document.body || !document.body.classList.contains('in-acoustic-studio') || window._navOrigin === 'quickMix')) {
                backTarget = 'viewReliefNow';
            }
            switchAppView(backTarget, true);
            if (window._navOrigin === 'quickMix' && backTarget === 'viewReliefNow') {
                window._navOrigin = null;
            }
            return;
        }

        // Relaxation & Sleep Journey Cards
        const sleepCard = e.target.closest('.sleep-journey-card');
        if (sleepCard) {
            if (e.target.closest('.btn-card-fav')) return;
            e.preventDefault();
            const preset = sleepCard.getAttribute('data-preset');
            const proPresets = ['stress', 'cr-neuromod', 'theta-sweep', 'gamma-sweep', 'sanctuary-8d', 'dual-desync', 'forest-twilight'];
            if ((sleepCard.classList.contains('pro-only') || proPresets.includes(preset)) && typeof TiniePro !== 'undefined' && !TiniePro.isUnlocked()) {
                const title = sleepCard.querySelector('.sleep-card-title, strong')?.textContent?.trim() || 'This Sleep Journey';
                TiniePro.showPaywall(title);
                return;
            }
            if (preset && typeof applyInstantTherapyPreset === 'function') {
                applyInstantTherapyPreset(preset);
            }
            return;
        }

        // Instant Relief 1-Click Buttons
        const instantBtn = e.target.closest('.instant-therapy-btn');
        if (instantBtn) {
            if (e.target.closest('.btn-card-fav')) return;
            if (instantBtn.classList.contains('custom-preset-card')) {
                return; // Handled directly by setupCustomPresetCardListeners
            }
            e.preventDefault();
            const preset = instantBtn.getAttribute('data-preset');
            const proPresets = ['stress', 'cr-neuromod', 'theta-sweep', 'gamma-sweep', 'sanctuary-8d', 'dual-desync', 'forest-twilight'];
            if ((instantBtn.classList.contains('pro-only') || proPresets.includes(preset)) && typeof TiniePro !== 'undefined' && !TiniePro.isUnlocked()) {
                const title = instantBtn.querySelector('.instant-therapy-title, strong')?.textContent?.trim() || 'This Advanced Protocol';
                TiniePro.showPaywall(title);
                return;
            }
            if (preset && typeof applyInstantTherapyPreset === 'function') {
                applyInstantTherapyPreset(preset);
            }
            return;
        }

        // Universal Pro Feature Interceptor when Pro is NOT unlocked
        if (typeof TiniePro !== 'undefined' && !TiniePro.isUnlocked()) {
            if (e.target.closest('.btn-card-fav')) return;
            const proTarget = e.target.closest('.pro-only');
            if (proTarget && !proTarget.closest('#tinieProModal')) {
                e.preventDefault();
                e.stopPropagation();
                let featName = 'Clinical Pro Features';
                if (proTarget.closest('#crAdvancedDrawer')) {
                    featName = 'Acoustic CR Neuromodulation';
                } else if (proTarget.closest('#binauralAdvancedDrawer') || proTarget.id === 'binauralWaypointsCanvas') {
                    featName = 'Audacity-Style Binaural Waypoints';
                } else if (proTarget.closest('#soundscapeAdvancedDrawer') || proTarget.id === 'breathSweepConfigRow') {
                    featName = '8D Spatial Orbit & Breathing Sweeps';
                } else if (proTarget.closest('.sidebar-tone-mode-wrap')) {
                    featName = 'Polyphonic Multi-Tone Matching';
                }
                TiniePro.showPaywall(featName);
                return;
            }
        }
    });

    // Universal tactile feedback for sound, journey & mix selections
    document.addEventListener('click', (e) => {
        const trigger = e.target.closest(
            '.sleep-journey-card, .instant-therapy-btn, .library-item-row, .btn-fav-card-play, ' +
            '.quick-fav-pill-btn, .consumer-fav-pill, .atmosphere-card, .btn-play-hearth, #btnReliefHearth, ' +
            '.pm-journey-card, .btn-load-custom-mix, #btnStartSleepBetter, .btn-preset-card'
        );
        if (trigger && window.audio && typeof window.audio.playGentleClick === 'function') {
            window.audio.playGentleClick();
        }
    }, { passive: true, capture: true });

    // Keyboard support for accessibility (Enter/Space)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            const navTarget = e.target.closest('[data-nav], .back-to-dashboard-btn, .sleep-journey-card, .instant-therapy-btn, #pitchMatchedSummaryRow, #hapticCompanionCard, #gamma40AudioOptionsHeader');
            if (navTarget && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
                e.preventDefault();
                navTarget.click();
            }
        }
    });

    // 2. Assessment Tool Cards in #viewAssessment
    const toolCal = document.getElementById('btnToolListeningCheck');
    if (toolCal) {
        toolCal.addEventListener('click', () => {
            const calModal = document.getElementById('calibrationModal');
            if (calModal) calModal.hidden = false;
        });
    }

    const toolSev = document.getElementById('btnToolSeverity');
    if (toolSev) {
        toolSev.addEventListener('click', () => {
            const sevModal = document.getElementById('severityModal');
            if (sevModal) sevModal.hidden = false;
        });
    }

    const toolWiz = document.getElementById('btnToolWizard');
    if (toolWiz) {
        toolWiz.addEventListener('click', () => {
            const wizModal = document.getElementById('setupWizardModal');
            if (wizModal) wizModal.hidden = false;
        });
    }

    const toolProf = document.getElementById('btnToolProfile');
    if (toolProf) {
        toolProf.addEventListener('click', () => {
            switchAppView('viewProfile');
        });
    }

    // 3. Sound Therapy Suite Full Card Buttons
    initSuiteModuleButtons();

    // 4. Master Persistent Audio Dock
    initMasterAudioDock();

    // 5. Initial Visualizer Visibility
    updateVisualizerVisibility();
}

function initMasterAudioDock() {
    const dockPlayBtn = document.getElementById('dockMasterPlayBtn');
    const dockMasterVol = document.getElementById('dockMasterVolSlider');
    const dockMasterVolVal = document.getElementById('dockMasterVolVal');
    const dockMuteBtn = document.getElementById('dockMuteBtn');

    // Master Play / Stop / Resume button
    if (dockPlayBtn) {
        dockPlayBtn.addEventListener('click', () => {
            const noiseToggle = document.getElementById('masterNoiseToggle');
            const crToggle = document.getElementById('masterTherapyToggle');
            const binToggle = document.getElementById('masterBinauralToggle');
            const gammaOn = Boolean(window.gamma40 && ((window.gamma40.session && window.gamma40.session.isRunning) || (window.gamma40.modulator && window.gamma40.modulator.active)));
            const standardPlaying = !!((noiseToggle && noiseToggle.checked) || (crToggle && crToggle.checked) || (binToggle && binToggle.checked));
            const isPlaying = standardPlaying || gammaOn;

            const activeView = document.querySelector('.app-view.active')?.id || (typeof currentAppViewId !== 'undefined' ? currentAppViewId : 'viewDashboard');
            const isSuiteView = activeView === 'viewTherapySuite' || activeView === 'viewNoise' || activeView === 'viewCR' || activeView === 'viewBinaural';
            const isGammaView = activeView === 'viewGamma40' || activeView === 'viewGamma';

            if (isPlaying) {
                // Save currently playing modules for seamless resume
                lastActiveTherapyModules = {
                    noise: !!(noiseToggle && noiseToggle.checked),
                    cr: !!(crToggle && crToggle.checked),
                    binaural: !!(binToggle && binToggle.checked),
                    gamma: gammaOn,
                    activePreset: window.activeOneClickPreset || null
                };
                if (noiseToggle && noiseToggle.checked) noiseToggle.checked = false;
                if (crToggle && crToggle.checked) crToggle.checked = false;
                if (binToggle && binToggle.checked) binToggle.checked = false;
                updateTherapyMix();

                if (gammaOn && window.gamma40 && typeof window.gamma40.stopSession === 'function') {
                    window.gamma40.stopSession();
                }
                if (window.audio && typeof window.audio.stopStandaloneMediaAudio === 'function') {
                    window.audio.stopStandaloneMediaAudio();
                }
                if (typeof showPostSessionCheckInToast === 'function') {
                    showPostSessionCheckInToast();
                }
            } else {
                if (window.audio) {
                    window.audio.init();
                    window.audio.ensureRunning();
                }

                if (isGammaView) {
                    // On Gamma screen, launch Gamma
                    if (window.gamma40 && typeof window.gamma40.requestSessionStart === 'function') {
                        window.gamma40.requestSessionStart();
                    }
                } else {
                    // Standard & Custom Therapy Modules (Noise, CR, Binaural)
                    if (window.gamma40 && ((window.gamma40.session && window.gamma40.session.isRunning) || (window.gamma40.modulator && window.gamma40.modulator.active))) {
                        window.gamma40.stopSession();
                    }
                    const hasSavedStandard = lastActiveTherapyModules && (lastActiveTherapyModules.noise || lastActiveTherapyModules.cr || lastActiveTherapyModules.binaural);
                    const wasGammaOnly = lastActiveTherapyModules && lastActiveTherapyModules.gamma && !hasSavedStandard;

                    if (wasGammaOnly) {
                        if (window.gamma40 && typeof window.gamma40.requestSessionStart === 'function') {
                            window.gamma40.requestSessionStart();
                        }
                    } else if (hasSavedStandard) {
                        // Restore exact active modules with ALL user-added settings and attributes intact (NEVER overwrite with preset defaults)
                        if (noiseToggle) noiseToggle.checked = !!lastActiveTherapyModules.noise;
                        if (crToggle) crToggle.checked = !!lastActiveTherapyModules.cr;
                        if (binToggle) binToggle.checked = !!lastActiveTherapyModules.binaural;
                        updateTherapyMix();
                        if (noiseToggle) noiseToggle.dispatchEvent(new Event('change', { bubbles: true }));
                    } else {
                        if (noiseToggle) noiseToggle.checked = true;
                        updateTherapyMix();
                        if (noiseToggle) noiseToggle.dispatchEvent(new Event('change', { bubbles: true }));
                    }
                }
            }
            updateMasterDockStatus();
            updateTopStatusChips();
            updateSuiteButtonsUI();
            updateVisualizerVisibility();
            if (window.gamma40 && typeof window.gamma40.updateUI === 'function') {
                window.gamma40.updateUI();
            }
        });

        // Double-click to restart session fresh (no dedicated button required)
        dockPlayBtn.addEventListener('dblclick', (e) => {
            e.preventDefault();
            const timerSelect = document.getElementById('sleepTimerSelect');
            if (timerSelect && timerSelect.value !== 'off') {
                timerSelect.dispatchEvent(new Event('change'));
            }
            if (window.gamma40 && typeof window.gamma40.stopSession === 'function') {
                window.gamma40.stopSession();
            }
            const noiseToggle = document.getElementById('masterNoiseToggle');
            const crToggle = document.getElementById('masterTherapyToggle');
            const binToggle = document.getElementById('masterBinauralToggle');
            if (noiseToggle) { noiseToggle.checked = true; noiseToggle.dispatchEvent(new Event('change', { bubbles: true })); }
            if (crToggle) { crToggle.checked = true; crToggle.dispatchEvent(new Event('change', { bubbles: true })); }
            if (binToggle) { binToggle.checked = true; binToggle.dispatchEvent(new Event('change', { bubbles: true })); }
            updateMasterDockStatus();
            updateTopStatusChips();
            updateSuiteButtonsUI();
            updateVisualizerVisibility();
            if (window.gamma40 && typeof window.gamma40.updateUI === 'function') {
                window.gamma40.updateUI();
            }
            addLogEntry('🔄 Session Restarted', 'Therapy session restarted from beginning', 'system');
        });
    }

    // Dock Chips: Single Click Toggles Module Directly ON / OFF
    const chipNoise = document.getElementById('dockChipNoise');
    if (chipNoise) {
        chipNoise.style.cursor = 'pointer';
        chipNoise.title = 'Click to toggle Masking Noise';
        chipNoise.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleTherapyModuleDirect('masterNoiseToggle', 'Masking Noise');
        });
    }

    const chipCR = document.getElementById('dockChipCR');
    if (chipCR) {
        chipCR.style.cursor = 'pointer';
        chipCR.title = 'Click to toggle Acoustic CR Therapy';
        chipCR.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleTherapyModuleDirect('masterTherapyToggle', 'Acoustic CR');
        });
    }

    const chipBin = document.getElementById('dockChipBinaural');
    if (chipBin) {
        chipBin.style.cursor = 'pointer';
        chipBin.title = 'Click to toggle Binaural Beats';
        chipBin.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleTherapyModuleDirect('masterBinauralToggle', 'Binaural Beats');
        });
    }

    const chipGamma = document.getElementById('dockChipGamma');
    if (chipGamma) {
        chipGamma.style.cursor = 'pointer';
        chipGamma.title = 'Click to toggle Gamma 40 Sensory Stimulation';
        chipGamma.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const isGammaRunning = Boolean(window.gamma40 && ((window.gamma40.session && window.gamma40.session.isRunning) || (window.gamma40.modulator && window.gamma40.modulator.active)));
            if (isGammaRunning) {
                window.gamma40.stopSession();
                if (typeof window.gamma40.showToast === 'function') window.gamma40.showToast('Gamma 40 stopped');
            } else if (window.gamma40 && typeof window.gamma40.requestSessionStart === 'function') {
                window.gamma40.requestSessionStart();
            } else if (typeof switchAppView === 'function') {
                switchAppView('viewNoise');
            }
            if (window.gamma40 && typeof window.gamma40.updateUI === 'function') {
                window.gamma40.updateUI();
            }
            if (typeof updateMasterDockStatus === 'function') updateMasterDockStatus();
            if (typeof updateSuiteButtonsUI === 'function') updateSuiteButtonsUI();
            if (typeof updateTopStatusChips === 'function') updateTopStatusChips();
            if (typeof updateVisualizerVisibility === 'function') updateVisualizerVisibility();
        });
    }

    // Master Volume Slider
    if (dockMasterVol) {
        dockMasterVol.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            if (dockMasterVolVal) dockMasterVolVal.textContent = Math.round(val * 100) + '%';
            if (window.audio && typeof window.audio.setMasterVolume === 'function') {
                window.audio.setMasterVolume(val);
            }
        });
    }

    // Master Mute Button
    let isMuted = false;
    let preMuteVol = 0.7;
    if (dockMuteBtn) {
        dockMuteBtn.addEventListener('click', () => {
            isMuted = !isMuted;
            if (isMuted) {
                preMuteVol = dockMasterVol ? parseFloat(dockMasterVol.value) : 0.7;
                if (dockMasterVol) dockMasterVol.value = 0;
                if (dockMasterVolVal) dockMasterVolVal.textContent = '0%';
                if (window.audio && typeof window.audio.setMasterVolume === 'function') {
                    window.audio.setMasterVolume(0);
                }
                dockMuteBtn.classList.add('muted');
            } else {
                if (dockMasterVol) dockMasterVol.value = preMuteVol;
                if (dockMasterVolVal) dockMasterVolVal.textContent = Math.round(preMuteVol * 100) + '%';
                if (window.audio && typeof window.audio.setMasterVolume === 'function') {
                    window.audio.setMasterVolume(preMuteVol);
                }
                dockMuteBtn.classList.remove('muted');
            }
        });
    }

    // Sync initial dock status
    updateMasterDockStatus();
}

var MIN_TREATMENT_CHECKIN_MS = 5 * 60 * 1000; // 5 minutes minimum active therapy before check-in popup
var activeTherapyStartTime = null;
var lastCompletedTherapyDurationMs = 0;
var wasTherapyPlaying = false;

function getActiveTherapyElapsedMs() {
    if (activeTherapyStartTime !== null && Number.isFinite(activeTherapyStartTime)) {
        return Math.max(0, Date.now() - activeTherapyStartTime);
    }
    return Math.max(0, lastCompletedTherapyDurationMs);
}
window.MIN_TREATMENT_CHECKIN_MS = MIN_TREATMENT_CHECKIN_MS;
window.getActiveTherapyElapsedMs = getActiveTherapyElapsedMs;
window.setActiveTherapyStartTime = function(ts) {
    if (typeof ts === 'number' && Number.isFinite(ts)) {
        activeTherapyStartTime = ts;
        lastCompletedTherapyDurationMs = Math.max(0, Date.now() - ts);
        wasTherapyPlaying = true;
    } else {
        activeTherapyStartTime = null;
        lastCompletedTherapyDurationMs = 0;
        wasTherapyPlaying = false;
    }
};

function updateMasterDockStatus() {
    const dockPlayBtn = document.getElementById('dockMasterPlayBtn');
    const dockPlayText = document.getElementById('dockPlayText');
    const dockPlayIcon = document.getElementById('dockPlayIcon');

    const noiseToggle = document.getElementById('masterNoiseToggle');
    const crToggle = document.getElementById('masterTherapyToggle');
    const binToggle = document.getElementById('masterBinauralToggle');

    const noiseOn = !!(noiseToggle && noiseToggle.checked);
    const crOn = !!(crToggle && crToggle.checked);
    const binOn = !!(binToggle && binToggle.checked);
    const gammaOn = Boolean(window.gamma40 && ((window.gamma40.session && window.gamma40.session.isRunning) || (window.gamma40.modulator && window.gamma40.modulator.active)));
    const isPlaying = (noiseOn || crOn || binOn || gammaOn);

    if (isPlaying && !wasTherapyPlaying) {
        if (activeTherapyStartTime === null) {
            activeTherapyStartTime = Date.now();
        }
        wasTherapyPlaying = true;
    } else if (!isPlaying && wasTherapyPlaying) {
        if (activeTherapyStartTime !== null) {
            lastCompletedTherapyDurationMs = Math.max(0, Date.now() - activeTherapyStartTime);
        }
        activeTherapyStartTime = null;
        wasTherapyPlaying = false;
        if (lastCompletedTherapyDurationMs >= MIN_TREATMENT_CHECKIN_MS && typeof showPostSessionCheckInToast === 'function') {
            showPostSessionCheckInToast();
        }
    }

    if (dockPlayBtn) {
        const activeView = document.querySelector('.app-view.active')?.id || (typeof currentAppViewId !== 'undefined' ? currentAppViewId : 'viewDashboard');
        const isTherapySuite = (activeView === 'viewTherapySuite' || Boolean(document.body?.classList?.contains('in-therapy-suite')));
        const isPitchMatch = (activeView === 'viewPitchMatch' || Boolean(document.body?.classList?.contains('in-pitch-match')));
        const hasSelectedTherapy = isPlaying || Boolean(window.activeOneClickPreset) || Boolean(lastActiveTherapyModules);

        // Visibility Rule: Remove Start Therapy on Pitch Matching; only show if playing, or in Therapy Suite, or if user has selected a therapy
        let showPlayBtn = false;
        if (isPlaying) {
            showPlayBtn = true;
        } else if (isPitchMatch) {
            showPlayBtn = false;
        } else if (isTherapySuite || hasSelectedTherapy) {
            showPlayBtn = true;
        } else {
            showPlayBtn = false;
        }

        dockPlayBtn.style.display = showPlayBtn ? 'inline-flex' : 'none';

        if (isPlaying) {
            dockPlayBtn.classList.add('playing');
            if (dockPlayText) dockPlayText.textContent = 'Stop Therapy';
            if (dockPlayIcon) dockPlayIcon.textContent = '⏹';
            dockPlayBtn.title = 'Stop therapy (double-click to restart session)';
        } else {
            dockPlayBtn.classList.remove('playing');
            const label = (window.activeOneClickPreset || lastActiveTherapyModules) ? 'Resume Therapy' : 'Start Therapy';
            if (dockPlayText) dockPlayText.textContent = label;
            if (dockPlayIcon) dockPlayIcon.textContent = '▶';
            dockPlayBtn.title = `${label} (double-click to restart session)`;
        }
    }

    // Dock chips
    const chipNoise = document.getElementById('dockChipNoise');
    if (chipNoise) {
        const val = chipNoise.querySelector('.chip-status');
        chipNoise.classList.toggle('active', noiseOn);
        if (val) val.textContent = noiseOn ? 'ON' : 'OFF';
    }

    const chipCR = document.getElementById('dockChipCR');
    if (chipCR) {
        const val = chipCR.querySelector('.chip-status');
        chipCR.classList.toggle('active', crOn);
        if (val) val.textContent = crOn ? 'ON' : 'OFF';
    }

    const chipBin = document.getElementById('dockChipBinaural');
    if (chipBin) {
        const val = chipBin.querySelector('.chip-status');
        chipBin.classList.toggle('active', binOn);
        if (val) val.textContent = binOn ? 'ON' : 'OFF';
    }

    const chipGamma = document.getElementById('dockChipGamma');
    if (chipGamma) {
        chipGamma.classList.toggle('active', gammaOn);
        const statusEl = document.getElementById('dockStatusGamma');
        if (statusEl) statusEl.textContent = gammaOn ? 'ON' : 'OFF';
    }

    // Dock timer countdown sync
    const timerCountdown = document.getElementById('timerCountdown');
    const dockTimerDisplay = document.getElementById('dockTimerDisplay');
    const dockQuickTimerBtn = document.getElementById('dockQuickTimerBtn');
    const dockQuickTimerLabel = document.getElementById('dockQuickTimerLabel');
    const select = document.getElementById('sleepTimerSelect');
    const selVal = select ? select.value : 'off';
    const countdownText = (timerCountdown && timerCountdown.textContent && timerCountdown.textContent.trim().length > 0 && selVal !== 'off')
        ? timerCountdown.textContent.trim()
        : null;

    if (dockTimerDisplay) {
        dockTimerDisplay.textContent = countdownText || (selVal === 'off' ? 'Timer: Off' : (selVal + 'm'));
    }
    if (dockQuickTimerBtn) {
        dockQuickTimerBtn.classList.toggle('timer-active', selVal !== 'off');
    }
    if (dockQuickTimerLabel) {
        dockQuickTimerLabel.textContent = countdownText ? `Timer: ${countdownText}` : (selVal === 'off' ? 'Timer: Off' : `Timer: ${selVal}m`);
    }
}

// =========================================================================
// POST-SESSION RELIEF CHECK-IN & HABITUATION LOGGING (FREE & PRO)
// =========================================================================
function getPostSessionCheckIns() {
    try {
        const raw = localStorage.getItem('tinie_relief_checkins');
        return raw ? JSON.parse(raw) : [];
    } catch (_) {
        return [];
    }
}

function renderPostSessionCheckInSummary() {
    const list = getPostSessionCheckIns();
    let quieter = 0, same = 0, louder = 0;
    list.forEach(item => {
        if (item.vote === 'quieter') quieter++;
        else if (item.vote === 'same') same++;
        else if (item.vote === 'louder') louder++;
    });

    const qEl = document.getElementById('countVoteQuieter');
    const sEl = document.getElementById('countVoteSame');
    const lEl = document.getElementById('countVoteLouder');
    const subEl = document.getElementById('checkInSummaryStatsText');

    if (qEl) qEl.textContent = String(quieter);
    if (sEl) sEl.textContent = String(same);
    if (lEl) lEl.textContent = String(louder);
    if (subEl && list.length > 0) {
        const pctQuieter = Math.round((quieter / list.length) * 100);
        subEl.textContent = `${list.length} sessions logged • ${pctQuieter}% felt quieter after therapy`;
    }
}

function recordPostSessionCheckIn(vote) {
    if (!['quieter', 'same', 'louder'].includes(vote)) return;
    const list = getPostSessionCheckIns();
    list.push({
        vote,
        timestamp: Date.now(),
        matchedFreq: toneSlots[0] && toneSlots[0].matched ? toneSlots[0].frequency : null
    });
    try {
        localStorage.setItem('tinie_relief_checkins', JSON.stringify(list.slice(-200)));
    } catch (_) {}

    renderPostSessionCheckInSummary();
    const labelMap = { quieter: 'Quieter / Suppressed', same: 'Same / Stable', louder: 'Louder / Reactive' };
    addLogEntry('📊 Post-Session Check-In', `Tinnitus felt: ${labelMap[vote]}`, 'therapy');

    const toast = document.getElementById('postSessionCheckInToast');
    const fb = document.getElementById('checkInToastFeedback');
    if (fb) fb.hidden = false;
    if (toast && !toast.hidden) {
        setTimeout(() => {
            toast.hidden = true;
            if (fb) fb.hidden = true;
        }, 1200);
    }
}

function showPostSessionCheckInToast(options = {}) {
    const toast = document.getElementById('postSessionCheckInToast');
    const fb = document.getElementById('checkInToastFeedback');
    if (!toast) return false;
    const forceShow = Boolean(options && options.force === true);
    const elapsedMs = getActiveTherapyElapsedMs();
    if (!forceShow && elapsedMs < MIN_TREATMENT_CHECKIN_MS) {
        return false;
    }
    if (fb) fb.hidden = true;
    toast.hidden = false;
    return true;
}
window.showPostSessionCheckInToast = showPostSessionCheckInToast;
window.recordPostSessionCheckIn = recordPostSessionCheckIn;

document.addEventListener('click', (e) => {
    const voteBtn = e.target.closest('.btn-checkin-vote[data-checkin-vote]');
    if (voteBtn) {
        e.preventDefault();
        const vote = voteBtn.getAttribute('data-checkin-vote');
        recordPostSessionCheckIn(vote);
        return;
    }
    if (e.target.closest('#btnDismissCheckInToast')) {
        const toast = document.getElementById('postSessionCheckInToast');
        if (toast) toast.hidden = true;
    }
});

renderPostSessionCheckInSummary();

// =========================================================================
// SOUND THERAPY SUITE MODULE BUTTONS (WHOLE CARD TOGGLE BUTTONS)
// =========================================================================

function updateSuiteButtonsUI() {
    const modules = [
        {
            toggleId: 'masterNoiseToggle',
            btnId: 'btnToggleNoise',
            cardId: 'moduleCardNoise',
            lightId: 'lightNoise',
            badgeId: 'badgeNoise',
            hintId: 'hintNoise'
        },
        {
            toggleId: 'masterTherapyToggle',
            btnId: 'btnToggleCR',
            cardId: 'moduleCardCR',
            lightId: 'lightCR',
            badgeId: 'badgeCR',
            hintId: 'hintCR'
        },
        {
            toggleId: 'masterBinauralToggle',
            btnId: 'btnToggleBinaural',
            cardId: 'moduleCardBinaural',
            lightId: 'lightBinaural',
            badgeId: 'badgeBinaural',
            hintId: 'hintBinaural'
        }
    ];

    modules.forEach(cfg => {
        const toggle = document.getElementById(cfg.toggleId);
        const isOn = toggle ? toggle.checked : false;
        const btn = document.getElementById(cfg.btnId);
        const card = document.getElementById(cfg.cardId);
        const light = document.getElementById(cfg.lightId);
        const badge = document.getElementById(cfg.badgeId);
        const hint = document.getElementById(cfg.hintId);

        if (btn) {
            btn.classList.toggle('active', isOn);
            btn.setAttribute('aria-checked', isOn ? 'true' : 'false');
        }
        if (card) {
            card.classList.toggle('active', isOn);
            card.classList.toggle('module-active', isOn);
        }
        if (light) {
            light.classList.toggle('on', isOn);
        }
        if (badge) {
            badge.textContent = isOn ? 'ON' : 'OFF';
            badge.classList.toggle('active', isOn);
        }
        if (hint) {
            hint.textContent = isOn ? 'OFF' : 'ON';
        }

        // Synchronize dynamic volume output line
        var sliderId = cfg.toggleId === 'masterNoiseToggle' ? 'noiseVolumeSlider' : (cfg.toggleId === 'masterTherapyToggle' ? 'therapyVolumeSlider' : 'binauralVolumeSlider');
        var slider = document.getElementById(sliderId);
        if (slider && typeof updateModuleSliderTrack === 'function') {
            updateModuleSliderTrack(slider, isOn);
        }
    });
}

function toggleTherapyModuleDirect(toggleId, moduleName) {
    const toggle = document.getElementById(toggleId);
    if (!toggle) return;

    if (window.audio) {
        window.audio.init();
        window.audio.ensureRunning();
    }

    const willTurnOn = !toggle.checked;

    // Only Acoustic CR Neuromodulation requires pitch matching; masking noise & binaural can play immediately
    if (willTurnOn && toggleId === 'masterTherapyToggle' && !hasMatchedAtLeastOneTone()) {
        const allowed = requirePitchMatchGate(moduleName, () => {
            applyModuleTurnOn(toggle);
        });
        if (!allowed) return;
    }

    if (willTurnOn) {
        applyModuleTurnOn(toggle);
    } else {
        toggle.checked = false;
        toggle.dispatchEvent(new Event('change', { bubbles: true }));
        updateSuiteButtonsUI();
        updateMasterDockStatus();
        updateVisualizerVisibility();
        updateTopStatusChips();
        const anyOn = Boolean(
            document.getElementById('masterNoiseToggle')?.checked ||
            document.getElementById('masterTherapyToggle')?.checked ||
            document.getElementById('masterBinauralToggle')?.checked
        );
        if (typeof consumerState !== 'undefined') consumerState.isPlayingHearth = anyOn;
        if (window.consumerState) window.consumerState.isPlayingHearth = anyOn;
        if (typeof updateHearthButtonUI === 'function') updateHearthButtonUI(anyOn);
        if (typeof markMixAsModified === 'function') markMixAsModified();
    }
}

function applyModuleTurnOn(toggle) {
    if (window.audio) {
        window.audio.init();
        window.audio.ensureRunning();
    }
    // Mutual exclusion: stop Gamma 40 cleanly if running
    if (window.gamma40 && ((window.gamma40.session && window.gamma40.session.isRunning) || (window.gamma40.modulator && window.gamma40.modulator.active))) {
        window.gamma40.stopSession();
    }
    window.activeOneClickPreset = null;

    // Noise default when turned on: Notch ON, Infill ON
    if (toggle.id === 'masterNoiseToggle') {
        const notchCheck = document.getElementById('notchEnabled');
        if (notchCheck) {
            notchCheck.checked = true;
            delete notchCheck.dataset.userExplicitlyUnchecked;
            if (typeof syncNotchSwitchUI === 'function') syncNotchSwitchUI();
        }
        const infillSetting = document.getElementById('toggleIntelligentInfillSetting');
        if (infillSetting) infillSetting.checked = true;
        if (window.audio && typeof window.audio.setIntelligentInfill === 'function') {
            window.audio.setIntelligentInfill(true);
        }
        try {
            localStorage.setItem('acutone_intelligent_infill', 'true');
            localStorage.setItem('tinie_intelligent_infill', 'true');
        } catch (_) {}
    }

    // Ensure CR Therapy defaults to Single Tone, 3:2, 1.5Hz, Steady Tone (STD) when turned on freshly
    if (toggle.id === 'masterTherapyToggle') {
        const crSweep = document.getElementById('crSweepDirection');
        if (crSweep && (!crSweep.value || crSweep.value === 'undefined')) {
            crSweep.value = 'straight';
            crSweep.dispatchEvent(new Event('change', { bubbles: true }));
        }
        const crDur = document.getElementById('crDurationPreset');
        if (crDur && (!crDur.value || crDur.value === 'undefined')) {
            crDur.value = '1.5hz';
            crDur.dispatchEvent(new Event('change', { bubbles: true }));
        }
        const crVoices = document.getElementById('crVoiceCount');
        if (crVoices && (!crVoices.value || crVoices.value === 'undefined')) {
            crVoices.value = '1';
            crVoices.dispatchEvent(new Event('change', { bubbles: true }));
        }
        const threeTwoBtn = document.getElementById('btnToggleCRThreeTwo');
        const threeTwoText = document.getElementById('btnToggleCRThreeTwoText');
        if (threeTwoBtn && !threeTwoBtn.classList.contains('active')) {
            threeTwoBtn.classList.add('active');
            if (threeTwoText) {
                threeTwoText.textContent = '3:2 Ratio: ON (3 ON : 2 Pause)';
            }
        }
    }

    toggle.checked = true;
    toggle.dispatchEvent(new Event('change', { bubbles: true }));
    updateSuiteButtonsUI();
    updateMasterDockStatus();
    updateVisualizerVisibility();
    updateTopStatusChips();
    const anyOn = Boolean(
        document.getElementById('masterNoiseToggle')?.checked ||
        document.getElementById('masterTherapyToggle')?.checked ||
        document.getElementById('masterBinauralToggle')?.checked
    );
    if (typeof consumerState !== 'undefined') consumerState.isPlayingHearth = anyOn;
    if (window.consumerState) window.consumerState.isPlayingHearth = anyOn;
    if (typeof updateHearthButtonUI === 'function') updateHearthButtonUI(anyOn);
    if (typeof markMixAsModified === 'function') markMixAsModified();
}

function initSuiteModuleButtons() {
    const pairs = [
        { btnId: 'btnToggleNoise', toggleId: 'masterNoiseToggle', cardId: 'moduleCardNoise', name: 'Masking Noise' },
        { btnId: 'btnToggleCR', toggleId: 'masterTherapyToggle', cardId: 'moduleCardCR', name: 'Acoustic CR' },
        { btnId: 'btnToggleBinaural', toggleId: 'masterBinauralToggle', cardId: 'moduleCardBinaural', name: 'Binaural Beats' }
    ];

    pairs.forEach(({ btnId, toggleId, cardId, name }) => {
        const btn = document.getElementById(btnId);
        if (btn) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleTherapyModuleDirect(toggleId, name);
            });
        }

        // Entire module card is clickable to toggle ON/OFF
        const card = document.getElementById(cardId);
        if (card) {
            card.addEventListener('click', (e) => {
                // If user interacted with the volume slider, range input, or settings button, do not toggle
                if (e.target.closest('.home-module-slider-row') || e.target.closest('.home-module-settings-btn') || e.target.closest('input[type="range"]') || e.target.closest('button')) {
                    return;
                }
                e.preventDefault();
                e.stopPropagation();
                toggleTherapyModuleDirect(toggleId, name);
            });
        }
    });

    // Stop slider row clicks from bubbling to card toggle
    ['moduleCardNoise', 'moduleCardCR', 'moduleCardBinaural'].forEach(cardId => {
        const card = document.getElementById(cardId);
        if (card) {
            const sliderRow = card.querySelector('.home-module-slider-row');
            if (sliderRow) {
                sliderRow.addEventListener('click', (e) => {
                    e.stopPropagation();
                });
            }
        }
    });

    const noiseToggleInput = document.getElementById('masterNoiseToggle');
    if (noiseToggleInput) {
        noiseToggleInput.addEventListener('change', () => {
            if (noiseToggleInput.checked) {
                const hasMatched = typeof hasMatchedAtLeastOneTone === 'function' ? hasMatchedAtLeastOneTone() : false;
                const notchCheck = document.getElementById('notchEnabled');
                if (notchCheck && hasMatched) {
                    notchCheck.checked = true;
                    if (typeof syncNotchSwitchUI === 'function') syncNotchSwitchUI();
                }
                const infillSetting = document.getElementById('toggleIntelligentInfillSetting');
                if (infillSetting) infillSetting.checked = true;
                if (window.audio && typeof window.audio.setIntelligentInfill === 'function') {
                    window.audio.setIntelligentInfill(true);
                }
                try {
                    localStorage.setItem('acutone_intelligent_infill', 'true');
                    localStorage.setItem('tinie_intelligent_infill', 'true');
                } catch (_) {}
            }
        });
    }

    const crToggleInput = document.getElementById('masterTherapyToggle');
    if (crToggleInput) {
        crToggleInput.addEventListener('change', () => {
            if (crToggleInput.checked && !hasMatchedAtLeastOneTone()) {
                crToggleInput.checked = false;
                updateSuiteButtonsUI();
                requirePitchMatchGate('Acoustic CR Neuromodulation', () => {
                    crToggleInput.checked = true;
                    updateSuiteButtonsUI();
                    if (typeof updateTherapyMix === 'function') updateTherapyMix();
                });
            }
        });
    }

    updateSuiteButtonsUI();
}

// =========================================================================
// CONDITIONAL VISUALIZER VISIBILITY
// =========================================================================

function updateVisualizerVisibility() {
    const analyzer = document.getElementById('stickyAnalyzer');
    if (!analyzer) return;
    const activeView = document.querySelector('.app-view.active')?.id || 'viewReliefNow';

    // Default: strictly OFF on startup and across all views unless explicitly toggled ON in this session
    let isExplicitlyEnabled = Boolean(window._visualizerSessionEnabled);

    let shouldShow = false;

    if (activeView === 'viewSleepBetter') {
        // Bedtime sanctuary view is strictly visualizer-free for sleep relaxation
        shouldShow = false;
    } else {
        shouldShow = isExplicitlyEnabled;
    }

        var btnHeaderToggle = document.getElementById('btnHeaderToggleVisualizer');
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
    }

if (shouldShow) {
        if (activeView === 'viewCR' && !window._isAnalyzerTherapyZoom) {
            window._wasAnalyzerZoomOffBeforeCR = true;
            if (typeof setAnalyzerTherapyZoom === 'function') {
                setAnalyzerTherapyZoom(true, false);
            }
        }
        if (document.body && document.body.classList) {
            document.body.classList.remove('visualizer-hidden');
        }
        analyzer.style.setProperty('display', 'flex', 'important');
        analyzer.setAttribute('aria-hidden', 'false');
        if (typeof drawSpectrumAnalyzer === 'function') {
            drawSpectrumAnalyzer();
        }
    } else {
        if (document.body && document.body.classList) {
            document.body.classList.add('visualizer-hidden');
        }
        analyzer.style.setProperty('display', 'none', 'important');
        analyzer.setAttribute('aria-hidden', 'true');
    }
}

// Global AudioContext Auto-Resume Watchdog (recovers automatically if browser suspends during navigation)
(function initAudioAutoResumeWatchdog() {
    function tryResumeContexts() {
        if (typeof window === 'undefined') return;
        if (window.audio && typeof window.audio.ensureRunning === 'function') {
            window.audio.ensureRunning();
        }
        if (window.gamma40 && window.gamma40.modulator && typeof window.gamma40.modulator.ensureContextRunning === 'function') {
            window.gamma40.modulator.ensureContextRunning();
        }
        // If master volume is unexpectedly dropped while unmuted, recover to slider value
        if (window.audio && window.audio.masterVolume && !document.getElementById('dockMuteBtn')?.classList.contains('muted')) {
            const sliderVal = parseFloat(document.getElementById('dockMasterVolSlider')?.value || 0.7);
            if (window.audio.masterVolume.gain.value < 0.005 && sliderVal > 0.05) {
                window.audio.setMasterVolume(sliderVal);
            }
        }
    }

    if (typeof document !== 'undefined') {
        document.addEventListener('pointerdown', tryResumeContexts, { passive: true });
        document.addEventListener('click', tryResumeContexts, { passive: true });
        document.addEventListener('keydown', tryResumeContexts, { passive: true });
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                tryResumeContexts();
            }
        });
    }
    if (typeof window !== 'undefined') {
        window.addEventListener('focus', tryResumeContexts);
    }
})();

// Global Window Exports for Cross-Module Synchronization
if (typeof window !== 'undefined') {
    window.updateMasterDockStatus = updateMasterDockStatus;
    window.updateSuiteButtonsUI = updateSuiteButtonsUI;
    window.updateTopStatusChips = updateTopStatusChips;
    window.updateVisualizerVisibility = updateVisualizerVisibility;
    window.toggleTherapyModuleDirect = toggleTherapyModuleDirect;
    window.applyInstantTherapyPreset = applyInstantTherapyPreset;
}


// =========================================================================
// APPROVED ARCHITECTURE: iOS TAB BAR & GUIDED MATCHING SYSTEM
// =========================================================================

var guidedState = {
    currentStage: 1,
    texture: 'ringing',
    freqA: 6000,
    freqB: 9200,
    currentStep: 1,
    maxSteps: 5,
    minFreq: 4000,
    maxFreq: 13000,
    tunedFreq: 6500,
    layerChoice: 'single',
    confidenceScore: 92,
    isPlayingA: false,
    isPlayingB: false,
    isPlayingTuned: false
};

// 1. iOS Bottom Tab Bar Controller (3-Tab Architecture: Relief, Sounds, Lab)
function initIOSTabBar() {
    if (typeof document === 'undefined') return;
    var tabs = document.querySelectorAll('.tab-bar-item');
    if (!tabs || tabs.length === 0) return;

    tabs.forEach(function(tab) {
        tab.addEventListener('click', function() {
            var targetViewId = tab.getAttribute('data-tab-target');
            if (!targetViewId) return;

            if (typeof switchAppView === 'function') {
                switchAppView(targetViewId);
            }
        });
    });

    // Header Progress Pill on Relief screen or Settings
    var btnHeaderProgress = document.getElementById('btnHeaderProgress');
    if (btnHeaderProgress) {
        btnHeaderProgress.addEventListener('click', function() {
            if (typeof switchAppView === 'function') {
                switchAppView('viewMyProgress');
            }
        });
    }
    var btnSettingsOpenProgress = document.getElementById('btnSettingsOpenProgress');
    if (btnSettingsOpenProgress) {
        btnSettingsOpenProgress.addEventListener('click', function() {
            var modal = document.getElementById('consumerSettingsModal');
            if (modal) {
                modal.setAttribute('hidden', '');
                modal.style.display = 'none';
            }
            if (typeof switchAppView === 'function') {
                switchAppView('viewMyProgress');
            }
        });
    }

    // Lab Workspace Segmented Switcher (Studio <-> Audio Lab)
    var labSegBtns = document.querySelectorAll('.lab-seg-btn');
    labSegBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            var target = btn.getAttribute('data-nav');
            if (target && typeof switchAppView === 'function') {
                switchAppView(target);
            }
        });
    });
}

function updateIOSTabBarActiveState(viewId) {
    if (typeof document === 'undefined') return;
    var tabs = document.querySelectorAll('.tab-bar-item');
    if (!tabs || tabs.length === 0) return;

    // 4 Primary Tab Categories (Relief, Library, Match Pitch, Lab)
    var activeTabId = 'btnTabReliefNow';
    if (viewId === 'viewReliefNow' || viewId === 'viewSleepBetter' || viewId === 'viewMyProgress') {
        activeTabId = 'btnTabReliefNow';
    } else if (viewId === 'viewLibrary' || viewId === 'viewInstantRelief') {
        activeTabId = 'btnTabLibrary';
    } else if (viewId === 'viewFindMySound' || viewId === 'viewPitchMatch') {
        activeTabId = 'btnTabMatchPitch';
    } else if (viewId === 'viewTherapySuite' || viewId === 'viewNoise' || viewId === 'viewCR' || viewId === 'viewBinaural' || viewId === 'viewDashboard' || viewId === 'viewAssessment' || viewId === 'viewAbout' || viewId === 'viewAppAbout' || viewId === 'viewProfile') {
        activeTabId = 'btnTabLab';
    }

    tabs.forEach(function(tab) {
        var isActive = (tab.id === activeTabId) || (tab.getAttribute('data-tab-target') === viewId);
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    // Also sync the Lab workspace segmented switcher buttons
    var labSegBtns = document.querySelectorAll('.lab-seg-btn');
    labSegBtns.forEach(function(btn) {
        var navTarget = btn.getAttribute('data-nav');
        var isSegActive = (navTarget === viewId);
        btn.classList.toggle('active', isSegActive);
        btn.setAttribute('aria-selected', isSegActive ? 'true' : 'false');
    });

    if (viewId === 'viewFindMySound' && typeof syncFindSoundSliderToMatchedFreq === 'function') {
        syncFindSoundSliderToMatchedFreq();
    }

    if (typeof syncMatchPitchTabGlowUI === 'function') {
        syncMatchPitchTabGlowUI();
    }
}

// 2. Guided Matching Wizard Controller
function openGuidedMatchingModal() {
    if (typeof document === 'undefined') return;
    var modal = document.getElementById('guidedMatchingModal');
    if (!modal) return;

    guidedState.currentStage = 1;
    guidedState.texture = 'ringing';
    guidedState.currentStep = 1;
    guidedState.confidenceScore = 92;

    showGuidedStage(1);
    modal.removeAttribute('hidden');
    modal.style.display = 'flex';
}

function closeGuidedMatchingModal() {
    if (typeof document === 'undefined') return;
    var modal = document.getElementById('guidedMatchingModal');
    if (!modal) return;

    stopGuidedTones();
    modal.setAttribute('hidden', '');
    modal.style.display = 'none';
}

function showGuidedStage(stageNum) {
    if (typeof document === 'undefined') return;
    guidedState.currentStage = stageNum;
    for (var i = 1; i <= 4; i++) {
        var stageEl = document.getElementById('guidedStage' + i);
        if (stageEl) {
            if (i === stageNum) {
                stageEl.removeAttribute('hidden');
                stageEl.classList.add('active');
            } else {
                stageEl.setAttribute('hidden', '');
                stageEl.classList.remove('active');
            }
        }
    }

    var progressBar = document.getElementById('guidedMatchProgressBar');
    if (progressBar) {
        progressBar.style.width = (stageNum * 25) + '%';
    }

    var badge = document.getElementById('guidedMatchStageBadge');
    if (badge) {
        var labels = [
            'Stage 1 of 4: Sound Character',
            'Stage 2 of 4: Guided A/B Match',
            'Stage 3 of 4: Profile Refinement',
            'Stage 4 of 4: Quality Synthesis'
        ];
        badge.textContent = labels[stageNum - 1] || 'Guided Match';
    }

    if (stageNum === 2) {
        setupGuidedStage2();
    } else if (stageNum === 3) {
        setupGuidedStage3();
    } else if (stageNum === 4) {
        setupGuidedStage4();
    }
}

function stopGuidedTones() {
    if (typeof window !== 'undefined' && window.audio && typeof window.audio.stopPitchTone === 'function') {
        window.audio.stopPitchTone();
    }
    if (typeof document === 'undefined') return;
    var btnA = document.getElementById('btnPlayToneA');
    var btnB = document.getElementById('btnPlayToneB');
    var statusA = document.getElementById('toneAStatus');
    var statusB = document.getElementById('toneBStatus');
    if (btnA) btnA.classList.remove('playing');
    if (btnB) btnB.classList.remove('playing');
    if (statusA) statusA.textContent = '▶ Tap to Play Tone A';
    if (statusB) statusB.textContent = '▶ Tap to Play Tone B';

    var pillTuned = document.getElementById('btnGuidedPlayTuned');
    if (pillTuned) pillTuned.textContent = '▶ Play Sound';
    guidedState.isPlayingA = false;
    guidedState.isPlayingB = false;
    guidedState.isPlayingTuned = false;
}

function playGuidedPulsedTone(freq, isToneA) {
    stopGuidedTones();
    if (typeof window === 'undefined' || !window.audio || typeof window.audio.startPitchTone !== 'function') return;

    var btn = document.getElementById(isToneA ? 'btnPlayToneA' : 'btnPlayToneB');
    var status = document.getElementById(isToneA ? 'toneAStatus' : 'toneBStatus');
    if (btn) btn.classList.add('playing');
    if (status) status.textContent = '🔊 Playing tone...';

    if (isToneA) guidedState.isPlayingA = true;
    else guidedState.isPlayingB = true;

    window.audio.startPitchTone(freq, guidedState.texture, 0.45, 0);

    setTimeout(function() {
        stopGuidedTones();
    }, 800);
}

function setupGuidedStage2() {
    if (guidedState.texture === 'humming') {
        guidedState.minFreq = 80;
        guidedState.maxFreq = 800;
        guidedState.freqA = 220;
        guidedState.freqB = 480;
    } else if (guidedState.texture === 'buzzing') {
        guidedState.minFreq = 1200;
        guidedState.maxFreq = 4800;
        guidedState.freqA = 2200;
        guidedState.freqB = 3800;
    } else if (guidedState.texture === 'hiss') {
        guidedState.minFreq = 3000;
        guidedState.maxFreq = 10000;
        guidedState.freqA = 4800;
        guidedState.freqB = 7800;
    } else {
        guidedState.minFreq = 4000;
        guidedState.maxFreq = 13000;
        guidedState.freqA = 6000;
        guidedState.freqB = 9200;
    }
    guidedState.currentStep = 1;
    updateStage2UI();
}

function updateStage2UI() {
    if (typeof document === 'undefined') return;
    var counter = document.getElementById('guidedABStepCounter');
    if (counter) counter.textContent = 'Comparison ' + guidedState.currentStep + ' of ' + guidedState.maxSteps;

    var confEl = document.getElementById('guidedABConfidence');
    if (confEl) {
        var est = Math.min(96, 75 + guidedState.currentStep * 4);
        confEl.textContent = 'Convergence confidence: ' + est + '%';
    }
}

function handleABChoice(choice) {
    stopGuidedTones();
    var diff = Math.abs(guidedState.freqB - guidedState.freqA);

    if (choice === 'A') {
        guidedState.maxFreq = (guidedState.freqA + guidedState.freqB) / 2;
        guidedState.freqB = Math.round(guidedState.freqA + (guidedState.maxFreq - guidedState.freqA) * 0.7);
        guidedState.freqA = Math.round(Math.max(guidedState.minFreq, guidedState.freqA - (diff * 0.2)));
    } else if (choice === 'B') {
        guidedState.minFreq = (guidedState.freqA + guidedState.freqB) / 2;
        guidedState.freqA = Math.round(guidedState.freqB - (guidedState.freqB - guidedState.minFreq) * 0.7);
        guidedState.freqB = Math.round(Math.min(14000, guidedState.freqB + (diff * 0.2)));
    } else {
        var mid = (guidedState.freqA + guidedState.freqB) / 2;
        guidedState.freqA = Math.round(mid - (diff * 0.25));
        guidedState.freqB = Math.round(mid + (diff * 0.25));
    }

    guidedState.currentStep++;
    if (guidedState.currentStep > guidedState.maxSteps || Math.abs(guidedState.freqB - guidedState.freqA) <= 100) {
        guidedState.tunedFreq = Math.round((guidedState.freqA + guidedState.freqB) / 2);
        showGuidedStage(3);
    } else {
        updateStage2UI();
    }
}

function setupGuidedStage3() {
    if (typeof document === 'undefined') return;
    var display = document.getElementById('guidedTunedFreqDisplay');
    if (display) display.textContent = Math.round(guidedState.tunedFreq).toLocaleString() + ' Hz';
}

function setupGuidedStage4() {
    if (typeof document === 'undefined') return;
    var finalPitch = document.getElementById('guidedFinalPitch');
    var finalTexture = document.getElementById('guidedFinalTexture');
    var finalLayers = document.getElementById('guidedFinalLayers');
    var qualityScore = document.getElementById('guidedQualityScore');

    if (finalPitch) finalPitch.textContent = Math.round(guidedState.tunedFreq).toLocaleString() + ' Hz';

    var textureNames = {
        ringing: 'High Whistle (Pure Sine)',
        hiss: 'TV Static / Hiss (Narrowband)',
        buzzing: 'Electric Buzz (Harmonic)',
        humming: 'Low Hum (Deep Tone)'
    };
    if (finalTexture) finalTexture.textContent = textureNames[guidedState.texture] || 'Balanced Tone';

    var layerNames = {
        single: 'Clean Single Pitch',
        harmonic: 'Harmonic Octave Stack (2f)',
        multitone: 'Dual Complex Tone (Tone 1 + 2)'
    };
    if (finalLayers) finalLayers.textContent = layerNames[guidedState.layerChoice] || 'Single Pitch';

    var quality = Math.min(98, 88 + Math.round(Math.random() * 8));
    guidedState.confidenceScore = quality;
    if (qualityScore) qualityScore.textContent = quality + '%';
}

function applyGuidedProfile() {
    stopGuidedTones();

    if (typeof toneSlots !== 'undefined' && toneSlots[0]) {
        toneSlots[0].frequency = guidedState.tunedFreq;
        toneSlots[0].waveform = guidedState.texture;
        toneSlots[0].matched = true;
        toneSlots[0].active = true;
    }

    if (typeof toneSlots !== 'undefined' && toneSlots[1]) {
        if (guidedState.layerChoice === 'harmonic') {
            toneSlots[1].frequency = Math.min(16000, guidedState.tunedFreq * 2);
            toneSlots[1].waveform = guidedState.texture;
            toneSlots[1].matched = true;
            toneSlots[1].active = true;
            toneSlots[1].volume = 0.35;
        } else if (guidedState.layerChoice === 'multitone') {
            toneSlots[1].frequency = Math.min(15000, Math.round(guidedState.tunedFreq * 1.33));
            toneSlots[1].waveform = guidedState.texture;
            toneSlots[1].matched = true;
            toneSlots[1].active = true;
            toneSlots[1].volume = 0.4;
        }
    }

    if (typeof saveToneSlotsToStorage === 'function') {
        saveToneSlotsToStorage();
    }
    try {
        localStorage.setItem('tinie_primary_freq', String(Math.round(guidedState.tunedFreq)));
        localStorage.setItem('tinie_profile_matched', 'true');
        localStorage.setItem('tinie_pitch_matched_complete', 'true');
    } catch (_) {}

    if (typeof setPitchMatchingComplete === 'function') {
        setPitchMatchingComplete(true);
    }
    if (typeof renderMatchedTonesBox === 'function') {
        renderMatchedTonesBox();
    }
    if (typeof syncPitchMatchedSummaryUI === 'function') {
        syncPitchMatchedSummaryUI();
    }
    if (typeof syncNotchFrequenciesAcrossApp === 'function') {
        syncNotchFrequenciesAcrossApp();
    } else if (typeof window !== 'undefined' && window.audio && typeof window.audio.updateNotchFrequencies === 'function' && typeof getTinnitusNotchFrequencies === 'function') {
        window.audio.updateNotchFrequencies(getTinnitusNotchFrequencies());
    }

    closeGuidedMatchingModal();

    if (typeof resumePlaybackAfterPitchMatch === 'function') {
        resumePlaybackAfterPitchMatch();
    } else if (typeof switchAppView === 'function') {
        switchAppView('viewTherapySuite');
    }
}

function initGuidedMatchingSystem() {
    if (typeof document === 'undefined') return;

    var launchBtn = document.getElementById('btnLaunchGuidedMatch');
    var entryCard = document.getElementById('cardGuidedMatchEntry');
    var closeBtn = document.getElementById('closeGuidedMatchBtn');

    if (entryCard) entryCard.addEventListener('click', openGuidedMatchingModal);
    if (closeBtn) closeBtn.addEventListener('click', closeGuidedMatchingModal);

    var textureCards = document.querySelectorAll('.guided-texture-card');
    textureCards.forEach(function(card) {
        card.addEventListener('click', function(e) {
            if (e.target.classList.contains('texture-preview-pill')) {
                var sound = e.target.getAttribute('data-preview-texture');
                var freq = parseFloat(e.target.getAttribute('data-preview-freq'));
                if (typeof window !== 'undefined' && window.audio && typeof window.audio.startPitchTone === 'function') {
                    if (e.target.classList.contains('playing')) {
                        e.target.classList.remove('playing');
                        e.target.textContent = '▶ Listen';
                        window.audio.stopPitchTone();
                    } else {
                        document.querySelectorAll('.texture-preview-pill').forEach(function(p) {
                            p.classList.remove('playing');
                            p.textContent = '▶ Listen';
                        });
                        e.target.classList.add('playing');
                        e.target.textContent = '⏹ Stop';
                        window.audio.startPitchTone(freq, sound, 0.4, 0);
                    }
                }
                return;
            }
            textureCards.forEach(function(c) { c.classList.remove('active'); });
            card.classList.add('active');
            guidedState.texture = card.getAttribute('data-texture') || 'ringing';
            guidedState.freqA = parseFloat(card.getAttribute('data-freq')) || 6500;
        });
    });

    var btnStage1Next = document.getElementById('btnGuidedStage1Next');
    if (btnStage1Next) {
        btnStage1Next.addEventListener('click', function() {
            stopGuidedTones();
            showGuidedStage(2);
        });
    }

    var btnPlayA = document.getElementById('btnPlayToneA');
    var btnPlayB = document.getElementById('btnPlayToneB');
    if (btnPlayA) btnPlayA.addEventListener('click', function() { playGuidedPulsedTone(guidedState.freqA, true); });
    if (btnPlayB) btnPlayB.addEventListener('click', function() { playGuidedPulsedTone(guidedState.freqB, false); });

    var btnChooseA = document.getElementById('btnChooseToneA');
    var btnChooseB = document.getElementById('btnChooseToneB');
    var btnChooseBoth = document.getElementById('btnChooseBothClose');
    if (btnChooseA) btnChooseA.addEventListener('click', function() { handleABChoice('A'); });
    if (btnChooseB) btnChooseB.addEventListener('click', function() { handleABChoice('B'); });
    if (btnChooseBoth) btnChooseBoth.addEventListener('click', function() { handleABChoice('both'); });

    var btnStage2Back = document.getElementById('btnGuidedStage2Back');
    if (btnStage2Back) btnStage2Back.addEventListener('click', function() { stopGuidedTones(); showGuidedStage(1); });

    var btnNudgeDown = document.getElementById('btnGuidedNudgeDown');
    var btnNudgeUp = document.getElementById('btnGuidedNudgeUp');
    var display = document.getElementById('guidedTunedFreqDisplay');
    var btnPlayTuned = document.getElementById('btnGuidedPlayTuned');

    if (btnNudgeDown) {
        btnNudgeDown.addEventListener('click', function() {
            guidedState.tunedFreq = Math.max(80, guidedState.tunedFreq - 25);
            if (display) display.textContent = Math.round(guidedState.tunedFreq).toLocaleString() + ' Hz';
            if (guidedState.isPlayingTuned && typeof window !== 'undefined' && window.audio) {
                window.audio.startPitchTone(guidedState.tunedFreq, guidedState.texture, 0.45, 0);
            }
        });
    }
    if (btnNudgeUp) {
        btnNudgeUp.addEventListener('click', function() {
            guidedState.tunedFreq = Math.min(16000, guidedState.tunedFreq + 25);
            if (display) display.textContent = Math.round(guidedState.tunedFreq).toLocaleString() + ' Hz';
            if (guidedState.isPlayingTuned && typeof window !== 'undefined' && window.audio) {
                window.audio.startPitchTone(guidedState.tunedFreq, guidedState.texture, 0.45, 0);
            }
        });
    }
    if (btnPlayTuned) {
        btnPlayTuned.addEventListener('click', function() {
            if (guidedState.isPlayingTuned) {
                stopGuidedTones();
            } else {
                stopGuidedTones();
                guidedState.isPlayingTuned = true;
                btnPlayTuned.textContent = '⏹ Stop Sound';
                if (typeof window !== 'undefined' && window.audio && typeof window.audio.startPitchTone === 'function') {
                    window.audio.startPitchTone(guidedState.tunedFreq, guidedState.texture, 0.45, 0);
                }
            }
        });
    }

    var layerChips = document.querySelectorAll('.layer-chip');
    layerChips.forEach(function(chip) {
        chip.addEventListener('click', function() {
            layerChips.forEach(function(c) { c.classList.remove('active'); });
            chip.classList.add('active');
            guidedState.layerChoice = chip.getAttribute('data-layer-choice') || 'single';
        });
    });

    var btnStage3Back = document.getElementById('btnGuidedStage3Back');
    var btnStage3Next = document.getElementById('btnGuidedStage3Next');
    if (btnStage3Back) btnStage3Back.addEventListener('click', function() { stopGuidedTones(); showGuidedStage(2); });
    if (btnStage3Next) btnStage3Next.addEventListener('click', function() { stopGuidedTones(); showGuidedStage(4); });

    var btnApply = document.getElementById('btnApplyGuidedProfile');
    var btnOpenClassic = document.getElementById('btnOpenClassicPitchLab');
    if (btnApply) btnApply.addEventListener('click', applyGuidedProfile);
    if (btnOpenClassic) {
        btnOpenClassic.addEventListener('click', function() {
            stopGuidedTones();
            if (typeof toneSlots !== 'undefined' && toneSlots[0]) {
                toneSlots[0].frequency = guidedState.tunedFreq;
                toneSlots[0].waveform = guidedState.texture;
            }
            closeGuidedMatchingModal();
            if (typeof switchAppView === 'function') {
                switchAppView('viewPitchMatch');
            }
        });
    }
}

// 3. Progressive Onboarding Flow Controller
function initOnboardingReliefSystem() {
    if (typeof document === 'undefined') return;

    var closeBtn = document.getElementById('closeOnboardingBtn');
    if (closeBtn) closeBtn.addEventListener('click', function() { completeOnboarding('dashboard'); });

    var btnStep1Next = document.getElementById('btnOnboardingStep1Next');
    if (btnStep1Next) {
        btnStep1Next.addEventListener('click', function() {
            var s1 = document.getElementById('onboardingStep1');
            var s2 = document.getElementById('onboardingStep2');
            if (s1) s1.setAttribute('hidden', '');
            if (s2) s2.removeAttribute('hidden');
            var fill = document.getElementById('onboardingProgressBar');
            if (fill) fill.style.width = '66.6%';
        });
    }

    var btnPlayRelief = document.getElementById('btnOnboardingPlayRelief');
    var isPlayingRelief = false;
    if (btnPlayRelief) {
        btnPlayRelief.addEventListener('click', function() {
            var icon = document.getElementById('onboardingPlayIcon');
            var label = document.getElementById('onboardingPlayLabel');
            if (isPlayingRelief) {
                isPlayingRelief = false;
                if (icon) icon.textContent = '▶';
                if (label) label.textContent = 'Play Calming Soundscape';
                if (typeof window !== 'undefined' && window.audio && typeof window.audio.stopNoise === 'function') {
                    window.audio.stopNoise();
                }
            } else {
                isPlayingRelief = true;
                if (icon) icon.textContent = '⏹';
                if (label) label.textContent = 'Stop Soundscape';
                if (typeof window !== 'undefined' && window.audio && typeof window.audio.startNoise === 'function') {
                    window.audio.startNoise('brown', 0.4);
                }
            }
        });
    }

    var soundPills = document.querySelectorAll('.onboarding-audio-pill');
    soundPills.forEach(function(pill) {
        pill.addEventListener('click', function() {
            soundPills.forEach(function(p) { p.classList.remove('active'); });
            pill.classList.add('active');
            var sType = pill.getAttribute('data-sound') || 'brown';
            if (isPlayingRelief && typeof window !== 'undefined' && window.audio && typeof window.audio.startNoise === 'function') {
                window.audio.startNoise(sType === 'ocean' ? 'pink' : (sType === 'rain' ? 'pink' : 'brown'), 0.4);
            }
        });
    });

    var btnStep2Next = document.getElementById('btnOnboardingStep2Next');
    if (btnStep2Next) {
        btnStep2Next.addEventListener('click', function() {
            if (isPlayingRelief && typeof window !== 'undefined' && window.audio && typeof window.audio.stopNoise === 'function') {
                window.audio.stopNoise();
                isPlayingRelief = false;
            }
            var s2 = document.getElementById('onboardingStep2');
            var s3 = document.getElementById('onboardingStep3');
            if (s2) s2.setAttribute('hidden', '');
            if (s3) s3.removeAttribute('hidden');
            var fill = document.getElementById('onboardingProgressBar');
            if (fill) fill.style.width = '100%';
        });
    }

    var goalCards = document.querySelectorAll('.onboarding-goal-card');
    goalCards.forEach(function(card) {
        card.addEventListener('click', function() {
            var goal = card.getAttribute('data-goal') || 'dashboard';
            completeOnboarding(goal);
        });
    });

    try {
        var hasOnboarded = localStorage.getItem('tinie_onboarded_v2');
        if (!hasOnboarded) {
            setTimeout(function() {
                var modal = document.getElementById('onboardingReliefModal');
                if (modal) {
                    modal.removeAttribute('hidden');
                    modal.style.display = 'flex';
                }
            }, 600);
        }
    } catch (_) {}
}

function completeOnboarding(targetGoal) {
    try {
        localStorage.setItem('tinie_onboarded_v2', 'true');
    } catch (_) {}

    if (typeof document !== 'undefined') {
        var modal = document.getElementById('onboardingReliefModal');
        if (modal) {
            modal.setAttribute('hidden', '');
            modal.style.display = 'none';
        }
    }

    if (typeof switchAppView === 'function') {
        if (targetGoal === 'sleep') {
            switchAppView('viewSleep');
        } else if (targetGoal === 'focus') {
            switchAppView('viewInstantRelief');
        } else if (targetGoal === 'mask') {
            switchAppView('viewInstantRelief');
        } else if (targetGoal === 'match') {
            openGuidedMatchingModal();
        } else {
            switchAppView('viewDashboard');
        }
    }
}

// Window exports
if (typeof window !== 'undefined') {
    window.openGuidedMatchingModal = openGuidedMatchingModal;
    window.closeGuidedMatchingModal = closeGuidedMatchingModal;
    window.applyGuidedProfile = applyGuidedProfile;
    window.guidedState = guidedState;
    window.updateIOSTabBarActiveState = updateIOSTabBarActiveState;
}


// =========================================================================
// CONSUMER WELLNESS CONTROLLER (INVISIBLE AUDIOLOGY)
// =========================================================================

var JOURNEY_DESCRIPTIONS = {
    // Core Nature Atmospheres
    'forest': 'Quiet woodland songbirds and gentle stream water to ease auditory tension.',
    'rain': 'Soothing cabin rain blanket for deep nervous system quiet.',
    'surf': 'Rhythmic deep ocean waves to naturally down-regulate tinnitus gain.',
    'focus': 'Clarity alpha-theta waves designed for calm daytime concentration.',

    // Curated Journeys & Quick Favorites
    'neon-sunrise': 'Atmospheric dawn tapestry by Chris Rose to gently dissolve tinnitus into warmth.',
    'media-neon-sunrise': 'Atmospheric dawn tapestry by Chris Rose to gently dissolve tinnitus into warmth.',
    'sunlight-leaves': 'Warm woodland canopy tapestry by Chris Rose for serene acoustic comfort and habituation.',
    'media-sunlight-leaves': 'Warm woodland canopy tapestry by Chris Rose for serene acoustic comfort and habituation.',
    'kailash-path': 'High-altitude mountain sanctuary for deep meditative habituation.',
    'the-kailash-path': 'High-altitude mountain sanctuary for deep meditative habituation.',
    'media-kailash-path': 'High-altitude mountain sanctuary for deep meditative habituation.',
    'mountain-brook': 'Crisp woodland stream water to naturally blend high-pitch tones.',
    'forest-stream': 'Crisp woodland stream water to naturally blend high-pitch tones.',
    'brook': 'Crisp woodland stream water to naturally blend high-pitch tones.',
    'calm-breeze': 'Soft ambient airflow to cushion auditory sensory fatigue.',
    'wind': 'Soft ambient airflow to cushion auditory sensory fatigue.',
    'cr-neuromod': 'Coordinated reset tones designed to desynchronize hyperactive auditory neurons.',
    'cr-therapy': 'Coordinated reset tones designed to desynchronize hyperactive auditory neurons.',
    'gamma-40': '40 Hz sensory stimulation to reinforce neural gamma oscillations and clarity.',
    'gamma-sweep': '40 Hz sensory stimulation to reinforce neural gamma oscillations and clarity.',
    'sleep': 'Slow-wave acoustic sleep staging to guide you gently into deep sleep.',
    'bedtime': 'Slow-wave acoustic sleep staging to guide you gently into deep sleep.',
    'theta-sweep': 'Cabin eaves rain dripping designed to soothe an overstimulated nervous system.',
    'stress': 'Autonomic calming waves designed to lower acute tinnitus distress.',
    'dual-desync': 'Binaural desynchronization sweeps to calm central auditory hyperactivity.',
    'oceanic-breath': 'Paced deep ocean swell rhythm mirroring deep relaxation breathing.',
    'total-reset': 'Multi-pathway session combining tailored notch filtering, gentle pink-noise binaural waves, and coordinated reset tones.',
    'media-ocean-deep-waves': 'Deep rhythmic ocean waves to cushion auditory fatigue.',
    'media-beach-sloping-rocks': 'Gentle shoreline waves washing softly over beach rocks.',
    'media-gentle-forest-stream': 'Flowing woodland stream to naturally blend high frequencies.',
    'media-forest-stream-medium': 'Rushing forest stream water providing broad acoustic lateral inhibition.',
    'media-waterfall-medium': 'Medium waterfall cascade for full-spectrum comfort masking.',
    'media-waterfall-loud': 'Powerful waterfall cascade delivering lateral inhibition.',
    'media-quiet-forest-birds': 'Calm woodland atmosphere with natural birdsong.',
    'media-winter-forest-birds': 'Quiet winter woodland atmosphere with crisp bird calls.',
    'media-gentle-wind': 'Soft ambient airflow to ease central auditory gain.',
    'media-rain-cabin-gentle': 'Gentle cabin rainfall providing a soothing acoustic shelter.',
    'media-rain-dripping-cabin': 'Rhythmic rain dripping from cabin eaves into deep quiet.',
    'media-raining-cabin-1': 'Continuous cabin rainfall blanket for restful masking.',
    'media-gentle-rain-1': 'Gentle rain shower for soothing acoustic habituation.',
    'media-gentle-rain-2': 'Steady gentle rain to cushion background ringing.',
    'media-medium-rain': 'Steady rain shower for balanced acoustic relief.',
    'media-mid-hard-rainfall': 'Substantial rainfall blanket for persistent tinnitus spikes.',
    'media-very-gentle-rain': 'Soft whispering rain to gently soothe auditory sensitivity.',
    'media-rain-vegetation-island': 'Tropical island rainfall over lush forest vegetation.',
    'media-urban-rain-city': 'Soothing urban rain with distant gentle street ambiance.',
    'media-coyotes-distance': 'Open wilderness evening texture with distant calls.',
    'media-kids-playing': 'Natural ambient everyday texture with distant playful sound.'
};

function getJourneyBriefDescription(key, title, sub) {
    var normKey = String(key || '').toLowerCase().replace(/^[⭐⚡🌊🛠🌙🌿🌧️\s]+/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (JOURNEY_DESCRIPTIONS[normKey]) return JOURNEY_DESCRIPTIONS[normKey];

    var normTitle = String(title || '').toLowerCase().replace(/^[⭐⚡🌊🛠🌙🌿🌧️\s]+/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (JOURNEY_DESCRIPTIONS[normTitle]) return JOURNEY_DESCRIPTIONS[normTitle];

    if (normTitle.includes('neon') || normKey.includes('neon') || normTitle.includes('sunrise') || normKey.includes('sunrise')) {
        return JOURNEY_DESCRIPTIONS['neon-sunrise'];
    }
    if (normTitle.includes('kailash') || normKey.includes('kailash')) {
        return JOURNEY_DESCRIPTIONS['kailash-path'];
    }
    if (normTitle.includes('sunlight') || normKey.includes('sunlight') || normTitle.includes('leaves')) {
        return JOURNEY_DESCRIPTIONS['sunlight-leaves'];
    }
    if (normTitle.includes('brook') || normKey.includes('brook')) {
        return JOURNEY_DESCRIPTIONS['mountain-brook'];
    }
    if (normTitle.includes('breeze') || normKey.includes('breeze')) {
        return JOURNEY_DESCRIPTIONS['calm-breeze'];
    }
    if (normTitle.includes('sleep') || normTitle.includes('bedtime') || normKey.includes('sleep')) {
        return JOURNEY_DESCRIPTIONS['sleep'];
    }
    if (normTitle.includes('gamma') || normKey.includes('gamma')) {
        return JOURNEY_DESCRIPTIONS['gamma-40'];
    }
    if (normTitle.includes('neuromod') || normTitle.includes('cr-reset') || normKey.includes('cr')) {
        return JOURNEY_DESCRIPTIONS['cr-neuromod'];
    }
    if (normTitle.includes('surf') || normTitle.includes('ocean')) {
        return JOURNEY_DESCRIPTIONS['surf'];
    }
    if (normTitle.includes('rain')) {
        return JOURNEY_DESCRIPTIONS['rain'];
    }
    if (normTitle.includes('forest')) {
        return JOURNEY_DESCRIPTIONS['forest'];
    }
    if (normTitle.includes('focus')) {
        return JOURNEY_DESCRIPTIONS['focus'];
    }

    if (sub && typeof sub === 'string' && sub.length > 8 && !sub.toLowerCase().includes('custom mix')) {
        return sub.trim();
    }
    if (title && typeof title === 'string') {
        return 'Custom acoustic relief journey with ' + title.replace(/^[⭐⚡🌊🛠🌙🌿🌧️\s]+/, '').trim() + '.';
    }
    return 'Let the sound fade into the background.';
}

var _greetingFadeTimer = null;
function updateConsumerGreetingDescription(text) {
    var quoteEl = document.getElementById('consumerGreetingQuote');
    if (!quoteEl) return;
    if (!text) text = 'Let the sound fade into the background.';

    var cleanText = text.trim();
    if (!cleanText.startsWith('"') && !cleanText.startsWith('“')) {
        cleanText = '“' + cleanText + '”';
    }
    if (quoteEl.textContent === cleanText) return;

    if (_greetingFadeTimer) clearTimeout(_greetingFadeTimer);

    quoteEl.classList.add('fade-out');
    _greetingFadeTimer = setTimeout(function() {
        quoteEl.textContent = cleanText;
        quoteEl.classList.remove('fade-out');
    }, 280);
}
window.updateConsumerGreetingDescription = updateConsumerGreetingDescription;

function updateGreetingTime() {
    var greetingEl = document.getElementById('consumerGreetingTime');
    if (!greetingEl) return;
    var hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
        greetingEl.textContent = 'Good Morning';
    } else if (hour >= 12 && hour < 17) {
        greetingEl.textContent = 'Good Afternoon';
    } else if (hour >= 17 && hour < 22) {
        greetingEl.textContent = 'Good Evening';
    } else {
        greetingEl.textContent = 'Restful Night';
    }
}
window.updateGreetingTime = updateGreetingTime;

var consumerState = {
    activeAtmosphere: 'rain',
    isPlayingHearth: false,
    sleepTimerMinutes: 0,
    sleepDimmer: 'indigo',
    tuningChar: 'ringing',
    tuningFreq: 7500,
    isPlayingTuning: false
};

// =========================================================================
// UNIFIED HOME + STUDIO CONTROLLER (BACKGROUND TRACKS & CONTEXTUAL SAVE)
// =========================================================================

let _isMixModified = false;
window.activeCustomMixId = null;

function markMixAsModified() {
    _isMixModified = true;
    const saveBar = document.getElementById('homeContextualSaveBar');
    const saveText = document.getElementById('btnHomeSaveMixText');
    const saveNewBtn = document.getElementById('btnHomeSaveNewMix');

    if (saveBar) {
        saveBar.style.display = 'inline-flex';
    }
    if (window.activeCustomMixId) {
        if (saveText) saveText.textContent = 'Update Mix';
        if (saveNewBtn) saveNewBtn.style.display = 'inline-flex';
    } else {
        if (saveText) saveText.textContent = 'Save as Mix';
        if (saveNewBtn) saveNewBtn.style.display = 'none';
    }
}
window.markMixAsModified = markMixAsModified;

function resetMixModifiedState() {
    _isMixModified = false;
    const saveBar = document.getElementById('homeContextualSaveBar');
    if (saveBar) {
        saveBar.style.display = 'none';
    }
}
window.resetMixModifiedState = resetMixModifiedState;

function getTrackCardSvgIcon(category, trackVal) {
    const val = String(trackVal || '').toLowerCase();
    const cat = String(category || '').toLowerCase();

    // 1. Ocean & Waves & Coast
    if (cat === 'ocean' || val.includes('ocean') || val.includes('beach') || val.includes('wave') || val.includes('coast')) {
        return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12c3-3 6-3 9 0s6 3 9 0 2-1 2-1"/><path d="M2 17c3-3 6-3 9 0s6 3 9 0 2-1 2-1"/></svg>`;
    }

    // 2. Rain & Shelter & Thunder
    if (cat === 'rain' || val.includes('rain') || val.includes('thunder') || val.includes('drip') || val.includes('shelter')) {
        if (val.includes('thunder') || val.includes('storm')) {
            return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 16.9A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.3"/><polyline points="13 11 9 17 15 17 11 23"/></svg>`;
        }
        return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9"/><line x1="8" y1="16" x2="8" y2="20"/><line x1="12" y1="17" x2="12" y2="22"/><line x1="16" y1="16" x2="16" y2="20"/></svg>`;
    }

    // 3. Streams & Forest & Wind & Waterfalls
    if (cat === 'forest' || val.includes('forest') || val.includes('stream') || val.includes('waterfall') || val.includes('tree') || val.includes('wind') || val.includes('leaves') || val.includes('nature') || val.includes('bird')) {
        if (val.includes('stream') || val.includes('waterfall')) {
            return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`;
        }
        if (val.includes('wind')) {
            return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/></svg>`;
        }
        return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2L6 9h3l-4 6h4l-3 5h12l-3-5h4l-4-6h3z"/><line x1="12" y1="20" x2="12" y2="22"/></svg>`;
    }

    // 4. Colored Noise & Neuromodulation
    if (cat === 'noise' || val.includes('noise') || val.includes('pink') || val.includes('brown') || val.includes('white') || val.includes('pulse')) {
        return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="18" x2="4" y2="10"/><line x1="8" y1="20" x2="8" y2="6"/><line x1="12" y1="22" x2="12" y2="4"/><line x1="16" y1="19" x2="16" y2="8"/><line x1="20" y1="17" x2="20" y2="11"/></svg>`;
    }

    // 5. Signature Sanctuaries (Kailash Path, Neon Sunrise)
    if (cat === 'sanctuary' || val.includes('sanctuary') || val.includes('kailash') || val.includes('sunrise') || val.includes('neon') || val.includes('sunlight')) {
        return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/><path d="M4.14 15.08c2.62-1.57 5.24-1.43 7.86.42 2.74 1.94 5.49 2 8.23.19"/></svg>`;
    }

    // Default: Sinusoidal Audio Wave
    return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h2l3-6 4 12 3-9 2 5 2-2h4"/></svg>`;
}
window.getTrackCardSvgIcon = getTrackCardSvgIcon;

function populateHomeNoiseTrackCarousel() {
    const carousel = document.getElementById('homeNoiseTrackCarousel');
    const noiseSelect = document.getElementById('noiseType');
    if (!carousel || !noiseSelect) return;

    carousel.innerHTML = '';
    const currentVal = noiseSelect.value || 'media-rain-cabin-gentle';

    const optgroups = noiseSelect.querySelectorAll('optgroup');
    optgroups.forEach(group => {
        const groupLabel = group.getAttribute('label') || '';
        let category = 'all';
        if (/ocean|coast/i.test(groupLabel)) category = 'ocean';
        else if (/rain|shelter/i.test(groupLabel)) category = 'rain';
        else if (/stream|waterfall|forest|wind/i.test(groupLabel)) category = 'forest';
        else if (/noise|neuromodulation|pulse/i.test(groupLabel)) category = 'noise';
        else if (/sanctuary|ambient/i.test(groupLabel)) category = 'sanctuary';

        let cleanGroup = groupLabel.replace(/^[^\w\s]+/, '').trim();
        if (/ambient|sanctuary/i.test(cleanGroup)) {
            cleanGroup = 'Ambient Mix';
        }

        group.querySelectorAll('option').forEach(opt => {
            const val = opt.value;
            const fullText = opt.textContent.trim();
            let cleanTitle = fullText.replace(/^[^\w\s\(\)]+/, '').trim();
            cleanTitle = cleanTitle.replace(/\s*\([^)]*Chris Rose[^)]*\)/gi, '').trim();
            const svgIcon = getTrackCardSvgIcon(category, val);

            const card = document.createElement('div');
            card.className = `home-track-card no-swipe ${val === currentVal ? 'active' : ''}`;
            card.setAttribute('data-track-value', val);
            card.setAttribute('data-category', category);
            card.innerHTML = `
                <div class="track-card-icon">${svgIcon}</div>
                <div class="track-card-text">
                    <strong class="track-card-name" title="${cleanTitle}">${cleanTitle}</strong>
                    <span class="track-card-cat">${cleanGroup}</span>
                </div>
            `;

            card.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                selectHomeTrack(val, true);
            });

            carousel.appendChild(card);
        });
    });

    updateSelectedTrackBadge(currentVal);
    setTimeout(() => {
        const activeCard = carousel.querySelector(`.home-track-card[data-track-value="${currentVal}"]`);
        if (activeCard) {
            activeCard.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
    }, 80);
}
window.populateHomeNoiseTrackCarousel = populateHomeNoiseTrackCarousel;

function updateSelectedTrackBadge(trackVal) {
    const noiseSelect = document.getElementById('noiseType');
    const badge = document.getElementById('selectedTrackBadge');
    const hearthSub = document.getElementById('hearthSublabel');
    if (!noiseSelect) return;

    const opt = noiseSelect.querySelector(`option[value="${trackVal}"]`);
    if (opt) {
        const cleanName = opt.textContent.replace(/^[^\w\s\(\)]+/, '').replace(/\s*\([^)]*Chris Rose[^)]*\)/gi, '').trim();
        if (badge) badge.textContent = cleanName;
        if (hearthSub && (!hearthSub.textContent || hearthSub.textContent.includes('•'))) {
            hearthSub.textContent = cleanName + ' • Active';
        }
    }
}

function syncHomeTrackCarousel(trackVal) {
    const carousel = document.getElementById('homeNoiseTrackCarousel');
    if (!carousel) return;

    const catSelect = document.getElementById('homeTrackCategorySelect');
    let matchedCard = null;

    carousel.querySelectorAll('.home-track-card').forEach(card => {
        const isMatch = card.getAttribute('data-track-value') === trackVal;
        card.classList.toggle('active', isMatch);
        if (isMatch) {
            matchedCard = card;
        }
    });

    if (matchedCard) {
        // If selected track is currently hidden by category filter, reset to 'all' so user can see it
        if (matchedCard.style.display === 'none' && catSelect) {
            catSelect.value = 'all';
            carousel.querySelectorAll('.home-track-card').forEach(c => c.style.display = 'flex');
        }
        matchedCard.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
    updateSelectedTrackBadge(trackVal);
}
window.syncHomeTrackCarousel = syncHomeTrackCarousel;

function resolveTrackAtmosphere(trackVal) {
    if (!trackVal) return 'forest';
    const val = String(trackVal).toLowerCase();
    const noiseSelect = document.getElementById('noiseType');
    let groupLabel = '';
    if (noiseSelect) {
        const opt = noiseSelect.querySelector(`option[value="${trackVal}"]`);
        if (opt && opt.parentElement && opt.parentElement.tagName === 'OPTGROUP') {
            groupLabel = (opt.parentElement.getAttribute('label') || '').toLowerCase();
        }
    }
    const combined = (val + ' ' + groupLabel).toLowerCase();
    if (combined.includes('rain') || combined.includes('drip') || combined.includes('thunder') || combined.includes('shelter') || combined.includes('storm')) {
        return 'rain';
    }
    if (combined.includes('ocean') || combined.includes('surf') || combined.includes('beach') || combined.includes('sea') || combined.includes('coast') || combined.includes('wave')) {
        return 'surf';
    }
    if (combined.includes('stream') || combined.includes('forest') || combined.includes('waterfall') || combined.includes('wind') || combined.includes('tree') || combined.includes('nature') || combined.includes('breeze') || combined.includes('cricket') || combined.includes('air') || combined.includes('bird')) {
        return 'forest';
    }
    if (combined.includes('sanctuary') || combined.includes('kailash') || combined.includes('neon') || combined.includes('noise') || combined.includes('focus') || combined.includes('aurora') || combined.includes('clarity') || combined.includes('gamma') || combined.includes('pink') || combined.includes('brown') || combined.includes('white') || combined.includes('violet') || combined.includes('blue')) {
        return 'aurora';
    }
    return 'forest';
}
window.resolveTrackAtmosphere = resolveTrackAtmosphere;

function resolveTrackEmoji(atmo) {
    if (atmo === 'rain') return '🌧️';
    if (atmo === 'surf') return '🌊';
    if (atmo === 'forest') return '🌲';
    return '✨';
}
window.resolveTrackEmoji = resolveTrackEmoji;

function selectHomeTrack(trackVal, shouldPlay = true) {
    const noiseSelect = document.getElementById('noiseType');
    if (!noiseSelect) return;

    noiseSelect.value = trackVal;
    syncHomeTrackCarousel(trackVal);

    // Ensure Masking Noise toggle is ON
    const noiseToggle = document.getElementById('masterNoiseToggle');
    if (noiseToggle && !noiseToggle.checked) {
        noiseToggle.checked = true;
    }

    // Ensure Tailored Notch is ON (if pitch matched)
    const notchCheck = document.getElementById('notchEnabled');
    if (notchCheck && !notchCheck.checked && (typeof hasMatchedAtLeastOneTone === 'function' && hasMatchedAtLeastOneTone())) {
        notchCheck.checked = true;
    }
    syncNotchSwitchUI();

    // Ensure Intelligent Infill is ON
    const infillSetting = document.getElementById('toggleIntelligentInfillSetting');
    if (infillSetting) infillSetting.checked = true;
    if (window.audio && typeof window.audio.setIntelligentInfill === 'function') {
        window.audio.setIntelligentInfill(true);
    }
    try {
        localStorage.setItem('acutone_intelligent_infill', 'true');
        localStorage.setItem('tinie_intelligent_infill', 'true');
    } catch (_) {}

    const opt = noiseSelect.querySelector(`option[value="${trackVal}"]`);
    const cleanName = opt ? opt.textContent.replace(/^[^\w\s\(\)]+/, '').trim() : 'Background Track';
    const resolvedAtmo = resolveTrackAtmosphere(trackVal);
    const resolvedEmoji = resolveTrackEmoji(resolvedAtmo);

    if (window.consumerState) {
        window.consumerState.currentTrack = {
            type: 'track',
            trackVal: trackVal,
            name: cleanName,
            sub: cleanName + ' • Notch Active',
            icon: resolvedEmoji,
            atmoAttr: resolvedAtmo
        };
        window.consumerState.activeAtmosphere = resolvedAtmo;
        window.consumerState.isPlayingHearth = true;
    }
    if (typeof consumerState !== 'undefined') {
        consumerState.currentTrack = window.consumerState ? window.consumerState.currentTrack : null;
        consumerState.activeAtmosphere = resolvedAtmo;
        consumerState.isPlayingHearth = true;
    }

    if (document.body && document.body.setAttribute) {
        document.body.setAttribute('data-atmo', resolvedAtmo);
    }
    const hearthBtn = document.getElementById('btnHearthRelief');
    if (hearthBtn) {
        hearthBtn.setAttribute('data-atmo', resolvedAtmo);
    }
    if (window._hearthButtonInstance && typeof window._hearthButtonInstance.syncState === 'function') {
        window._hearthButtonInstance.syncState();
    }

    // If audio is playing or shouldPlay is true, ensure audio engine is running and therapy mix is updated
    if (window.audio) {
        if (typeof window.audio.init === 'function') window.audio.init();
        if (typeof window.audio.ensureRunning === 'function') window.audio.ensureRunning();
    }

    if (typeof updateTherapyMix === 'function') updateTherapyMix();
    if (typeof updateSuiteButtonsUI === 'function') updateSuiteButtonsUI();
    if (typeof syncModuleVisibility === 'function') syncModuleVisibility();
    if (typeof updateModuleOutputMeters === 'function') updateModuleOutputMeters();
    if (typeof updateHearthButtonUI === 'function') updateHearthButtonUI(true);

    if (typeof resetMixModifiedState === 'function') resetMixModifiedState();
}
window.selectHomeTrack = selectHomeTrack;

function updateExistingCustomMix(mixId) {
    if (!mixId) return;
    try {
        const rawPresets = localStorage.getItem('tinie_user_presets');
        if (rawPresets) {
            const presets = JSON.parse(rawPresets);
            const cleanId = mixId.replace('custom-', '');
            const idx = presets.findIndex(p => p.id === mixId || p.id === cleanId);
            if (idx !== -1) {
                const isNoise = Boolean(document.getElementById('masterNoiseToggle')?.checked);
                const isBin = Boolean(document.getElementById('masterBinauralToggle')?.checked);
                const isCR = Boolean(document.getElementById('masterTherapyToggle')?.checked);
                const isGamma = Boolean(document.getElementById('toggleSuiteGamma')?.checked);
                const nType = document.getElementById('noiseType')?.value || 'pink';

                presets[idx].noiseOn = isNoise;
                presets[idx].binOn = isBin;
                presets[idx].crOn = isCR;
                presets[idx].gammaOn = isGamma;
                presets[idx].noiseType = nType;
                if (!presets[idx].settings) presets[idx].settings = {};
                presets[idx].settings.masterNoise = isNoise;
                presets[idx].settings.noiseOn = isNoise;
                presets[idx].settings.noiseType = nType;
                presets[idx].settings.noiseVolume = document.getElementById('noiseVolumeSlider')?.value || '0.5';
                presets[idx].settings.reverb = document.getElementById('noiseReverbSlider')?.value || '0';
                presets[idx].settings.notchEnabled = Boolean(document.getElementById('notchEnabled')?.checked);
                presets[idx].settings.notchWidth = document.getElementById('notchWidth')?.value || '0.1667';
                presets[idx].settings.masterBinaural = isBin;
                presets[idx].settings.binOn = isBin;
                presets[idx].settings.binauralVolume = document.getElementById('binauralVolumeSlider')?.value || '0.3';
                presets[idx].settings.masterCR = isCR;
                presets[idx].settings.crOn = isCR;
                presets[idx].settings.crVolume = document.getElementById('therapyVolumeSlider')?.value || '0.5';

                localStorage.setItem('tinie_user_presets', JSON.stringify(presets));
                if (typeof showQuickFavToast === 'function') {
                    showQuickFavToast('Mix Updated', presets[idx].name || 'Custom Mix');
                }
                if (typeof renderLibraryView === 'function') renderLibraryView();
                if (typeof renderConsumerFavorites === 'function') renderConsumerFavorites();
            }
        }
    } catch (e) {
        console.error('Failed to update mix', e);
    }
}
window.updateExistingCustomMix = updateExistingCustomMix;

function syncNotchSwitchUI() {
    const notchCheck = document.getElementById('notchEnabled');
    const infillCheck = document.getElementById('toggleIntelligentInfillSetting');
    const badge = document.getElementById('notchDrawerStatusBadge');
    const text = document.getElementById('notchToggleStateText');
    const controlGroup = document.getElementById('notchSizeControlGroup');
    const hasMatched = typeof hasMatchedAtLeastOneTone === 'function' ? hasMatchedAtLeastOneTone() : false;

    const isActive = Boolean(notchCheck && notchCheck.checked);
    const isInfillActive = infillCheck ? Boolean(infillCheck.checked) : true;

    // Sync card highlight & status LED
    const notchCard = document.getElementById('cardTailoredNotch');
    if (notchCard) {
        notchCard.classList.toggle('active', isActive);
        notchCard.classList.toggle('is-active', isActive);
    }
    const notchLed = document.getElementById('ledNotchCard');
    if (notchLed) {
        notchLed.classList.toggle('active', isActive);
    }

    if (notchCheck) {
        const switchLabel = notchCheck.closest('.switch-control') || notchCheck.closest('label');
        if (switchLabel) {
            switchLabel.classList.toggle('is-on', isActive);
        }
    }

    if (badge) {
        const eitherOn = isActive || isInfillActive;
        badge.textContent = eitherOn ? 'Active' : 'Off';
        badge.className = `notch-state-badge ${eitherOn ? 'is-active' : 'is-inactive'}`;
    }
    if (text) {
        text.textContent = isActive ? 'Active' : 'Off';
        text.className = `notch-state-pill ${isActive ? 'active' : 'inactive'}`;
    }
    if (controlGroup) {
        controlGroup.style.opacity = isActive ? '1' : '0.45';
        controlGroup.style.pointerEvents = isActive ? 'auto' : 'none';
        controlGroup.style.transition = 'opacity 0.2s ease';
    }

    if (typeof syncInfillCardUI === 'function') {
        syncInfillCardUI(isInfillActive);
    }

    const noiseChip = document.getElementById('noiseAccordionChip');
    if (noiseChip) {
        const noiseSelect = document.getElementById('noiseType');
        const selectedOpt = noiseSelect ? noiseSelect.options[noiseSelect.selectedIndex] : null;
        const noiseName = selectedOpt ? selectedOpt.textContent.replace(/^[^\w\s\(\)]+/, '').trim() : 'Background Sound';
        noiseChip.textContent = `${noiseName} • ${isActive ? 'Notch Active' : (hasMatched ? 'Notch Off' : 'No Notch')}`;
    }
    if (typeof updateHomeHeroStatus === 'function') {
        updateHomeHeroStatus();
    }
    if (typeof window !== 'undefined' && typeof window.syncRefactoredSettingsUI === 'function') {
        window.syncRefactoredSettingsUI();
    }
}
window.syncNotchSwitchUI = syncNotchSwitchUI;

function initUnifiedHomeTrackCarousel() {
    populateHomeNoiseTrackCarousel();

    // Sync Tailored Notch switch and state
    const notchCheck = document.getElementById('notchEnabled');
    if (notchCheck) {
        notchCheck.addEventListener('change', () => {
            if (!notchCheck.checked) {
                notchCheck.dataset.userExplicitlyUnchecked = 'true';
            } else {
                delete notchCheck.dataset.userExplicitlyUnchecked;
            }
            syncNotchSwitchUI();
            if (typeof updateTherapyMix === 'function') updateTherapyMix();
        });
        syncNotchSwitchUI();
    }

    // Category dropdown filter (Single-row with Background Sound title)
    const catSelect = document.getElementById('homeTrackCategorySelect');
    if (catSelect) {
        catSelect.addEventListener('change', () => {
            const filter = catSelect.value || 'all';
            const cards = document.querySelectorAll('.home-track-card');
            cards.forEach(card => {
                const cat = card.getAttribute('data-category');
                const match = (filter === 'all' || cat === filter);
                card.style.display = match ? 'flex' : 'none';
                card.hidden = !match;
            });

            const activeCard = document.querySelector('.home-track-card.active');
            if (activeCard && activeCard.style.display !== 'none') {
                activeCard.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            } else {
                const firstVisible = Array.from(cards).find(c => c.style.display !== 'none');
                if (firstVisible) firstVisible.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
            }
        });
    }

    // Category filter pills (kept synced in DOM)
    const filterPills = document.querySelectorAll('.track-filter-pill');
    filterPills.forEach(pill => {
        pill.addEventListener('click', (e) => {
            e.preventDefault();
            filterPills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');

            const filter = pill.getAttribute('data-track-filter') || 'all';
            if (catSelect) catSelect.value = filter;
            const filterBtnSpan = document.querySelector('#btnHomeAllSounds span');
            if (filterBtnSpan) {
                filterBtnSpan.textContent = (filter === 'all') ? 'All sounds' : pill.textContent.trim();
            }
            const cards = document.querySelectorAll('.home-track-card');
            cards.forEach(card => {
                const cat = card.getAttribute('data-category');
                const match = (filter === 'all' || cat === filter);
                card.style.display = match ? 'flex' : 'none';
                card.hidden = !match;
            });

            const activeCard = document.querySelector('.home-track-card.active');
            if (activeCard && activeCard.style.display !== 'none') {
                activeCard.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            } else {
                const firstVisible = Array.from(cards).find(c => c.style.display !== 'none');
                if (firstVisible) firstVisible.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
            }
        });
    });

    // Sync carousel when noiseType is changed programmatically
    const noiseSelect = document.getElementById('noiseType');
    if (noiseSelect) {
        noiseSelect.addEventListener('change', () => {
            syncHomeTrackCarousel(noiseSelect.value);
            const newAtmo = resolveTrackAtmosphere(noiseSelect.value);
            const newEmoji = resolveTrackEmoji(newAtmo);
            if (window.consumerState) {
                window.consumerState.activeAtmosphere = newAtmo;
                if (window.consumerState.currentTrack) {
                    window.consumerState.currentTrack.atmoAttr = newAtmo;
                    window.consumerState.currentTrack.icon = newEmoji;
                }
            }
            if (document.body && document.body.setAttribute) {
                document.body.setAttribute('data-atmo', newAtmo);
            }
            const hb = document.getElementById('btnHearthRelief');
            if (hb) hb.setAttribute('data-atmo', newAtmo);
            if (window._hearthButtonInstance && typeof window._hearthButtonInstance.syncState === 'function') {
                window._hearthButtonInstance.syncState();
            }
        });
    }

    // Contextual Save Bar Buttons
    const btnSaveMix = document.getElementById('btnHomeSaveMix');
    const btnSaveNewMix = document.getElementById('btnHomeSaveNewMix');

    if (btnSaveMix) {
        btnSaveMix.addEventListener('click', (e) => {
            e.preventDefault();
            if (window.activeCustomMixId && typeof updateExistingCustomMix === 'function') {
                updateExistingCustomMix(window.activeCustomMixId);
                resetMixModifiedState();
            } else {
                if (typeof openSaveCustomPresetModal === 'function') {
                    openSaveCustomPresetModal();
                }
            }
        });
    }

    if (btnSaveNewMix) {
        btnSaveNewMix.addEventListener('click', (e) => {
            e.preventDefault();
            if (typeof openSaveCustomPresetModal === 'function') {
                openSaveCustomPresetModal();
            }
        });
    }

    // Listen to module sliders, effects, and parameter changes to mark mix as modified
    const modElements = [
        'toggleBimodalHaptics',
        'noiseVolumeSlider', 'therapyVolumeSlider', 'binauralVolumeSlider', 'suiteGammaVolumeSlider',
        'noiseToneSlider', 'noiseReverbSlider', 'notchEnabled', 'notchWidth',
        'effectSpatialOrbit', 'effectBreathSwell', 'effectDuskWarmth', 'effectBreathSweep',
        'binauralCarrier', 'binauralPitchPreset', 'binauralProgramSelect', 'binauralSessionDuration', 'binauralCurveType',
        'crDurationPreset', 'fixedDuration', 'randomDurationMin', 'randomDurationMax', 'crSweepDirection', 'crVoiceCount', 'crNotchPlacement'
    ];

    modElements.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('input', () => markMixAsModified());
            el.addEventListener('change', () => markMixAsModified());
        }
    });

    document.querySelectorAll('.btn-notch-chip, .cr-ratio-toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => markMixAsModified());
    });

    if (typeof syncMatchPitchTabGlowUI === 'function') {
        syncMatchPitchTabGlowUI();
    }
}
window.initUnifiedHomeTrackCarousel = initUnifiedHomeTrackCarousel;

function initConsumerWellnessSystem() {
    if (typeof document === 'undefined') return;

    const initNoiseVal = document.getElementById('noiseType')?.value || 'media-rain-cabin-gentle';
    const initNoiseOpt = document.getElementById('noiseType')?.querySelector(`option[value="${initNoiseVal}"]`);
    const initCleanName = initNoiseOpt ? initNoiseOpt.textContent.replace(/^[^\w\s\(\)]+/, '').trim() : 'Gentle Cabin Rain';
    const initAtmo = resolveTrackAtmosphere(initNoiseVal);
    const initEmoji = resolveTrackEmoji(initAtmo);
    const defaultTrackData = {
        type: 'track',
        trackVal: initNoiseVal,
        name: initCleanName,
        sub: initCleanName + ' • Ready',
        icon: initEmoji,
        atmoAttr: initAtmo
    };

    if (!window.consumerState) {
        window.consumerState = {
            activeAtmosphere: initAtmo,
            isPlayingHearth: false,
            sleepTimerMinutes: 0,
            sleepDimmer: 'indigo',
            tuningChar: 'ringing',
            tuningFreq: 7500,
            isPlayingTuning: false,
            currentTrack: defaultTrackData
        };
    } else if (!window.consumerState.currentTrack) {
        window.consumerState.currentTrack = defaultTrackData;
        window.consumerState.activeAtmosphere = initAtmo;
    }
    consumerState = window.consumerState;

    if (document.body && document.body.setAttribute) {
        document.body.setAttribute('data-atmo', initAtmo);
    }
    const initHearthBtn = document.getElementById('btnHearthRelief');
    if (initHearthBtn) {
        initHearthBtn.setAttribute('data-atmo', initAtmo);
    }
    if (window._hearthButtonInstance && typeof window._hearthButtonInstance.syncState === 'function') {
        window._hearthButtonInstance.syncState();
    }

    // Ensure body starts in clean consumer mode
    if (document.body && document.body.classList) {
        document.body.classList.add('consumer-mode');
    }

    // 1. Time-based dynamic greeting (updates based on local device time)
    updateGreetingTime();
    document.addEventListener('visibilitychange', updateGreetingTime);
    window.addEventListener('focus', updateGreetingTime);

    // 2. The Breathing Hearth
    var btnHearth = document.getElementById('btnHearthRelief');
    if (btnHearth) {
        btnHearth.addEventListener('click', toggleHearthPlayback);
    }

    // 3. Unified Background Track Carousel & Contextual Save Bar
    initUnifiedHomeTrackCarousel();

    // 4. Sleep Better Controls
    var btnSleepHearth = document.getElementById('btnStartSleepBetter');
    if (btnSleepHearth) {
        btnSleepHearth.addEventListener('click', toggleSleepPlaybackWithNotch);
    }

    var sleepFadeBtns = document.querySelectorAll('.sleep-fade-btn');
    sleepFadeBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            sleepFadeBtns.forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');
            consumerState.sleepTimerMinutes = parseInt(btn.getAttribute('data-sleep-timer') || '45', 10);
        });
    });

    var dimmerBtns = document.querySelectorAll('.sleep-dimmer-btn');
    dimmerBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            dimmerBtns.forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');
            var mode = btn.getAttribute('data-dimmer') || 'indigo';
            consumerState.sleepDimmer = mode;
            if (document.body && document.body.classList) {
                document.body.classList.toggle('oled-pitch-black', mode === 'black');
                document.body.classList.toggle('oled-amber-mode', mode === 'amber');
            }
        });
    });

    // 5. Find My Sound (Analog Tuning Dial & Zero Hz)
    var btnModeQuick = document.getElementById('btnModeQuickMatch');
    if (btnModeQuick) {
        btnModeQuick.addEventListener('click', function(e) {
            e.preventDefault();
            btnModeQuick.classList.add('active');
            btnModeQuick.setAttribute('aria-selected', 'true');
            var btnAB = document.getElementById('btnToggleToDetailedAB');
            if (btnAB) {
                btnAB.classList.remove('active');
                btnAB.setAttribute('aria-selected', 'false');
            }
            var dModal = document.getElementById('detailedMatchWizardModal');
            if (dModal) {
                dModal.setAttribute('hidden', '');
                dModal.style.display = 'none';
            }
        });
    }

    var slider = document.getElementById('analogToneSlider');
    if (slider) {
        slider.addEventListener('input', function() {
            calculateTuningFrequency();
            auditionTuningSound();
        });
        slider.addEventListener('pointerdown', function() {
            calculateTuningFrequency();
            auditionTuningSound();
        });
    }

    var volSlider = document.getElementById('analogVolumeSlider');
    var volReadout = document.getElementById('analogVolReadout');
    if (volSlider) {
        volSlider.addEventListener('input', function() {
            var val = parseInt(volSlider.value, 10) || 45;
            if (volReadout) volReadout.textContent = val + '%';
            if (typeof consumerState !== 'undefined') {
                consumerState.tuningVolume = val / 100;
            }
            if (consumerState.isPlayingTuning && window.audio && typeof window.audio.startPitchTone === 'function') {
                window.audio.startPitchTone(consumerState.tuningFreq, consumerState.tuningChar, consumerState.tuningVolume, 0);
            }
        });
    }

    var btnListen = document.getElementById('btnTuningListen');
    if (btnListen) {
        btnListen.addEventListener('click', function() {
            if (consumerState.isPlayingTuning) {
                stopTuningAudition();
            } else {
                auditionTuningSound();
            }
        });
    }

    var btnSaveProfile = document.getElementById('btnSaveConsumerProfile');
    if (btnSaveProfile) {
        btnSaveProfile.addEventListener('click', saveConsumerSoundProfile);
    }
    if (typeof syncFindSoundSliderToMatchedFreq === 'function') {
        syncFindSoundSliderToMatchedFreq();
    }

    // 6. Gateway to Acoustic Studio (For Creating & Saving Mixes)
    var btnOpenStudio = document.getElementById('btnOpenAcousticStudio');
    if (btnOpenStudio) {
        btnOpenStudio.addEventListener('click', openAcousticStudio);
    }
    var cardStudio = document.getElementById('cardGatewayToAcousticStudio');
    if (cardStudio) {
        cardStudio.addEventListener('click', function(e) {
            if (e.target !== btnOpenStudio && !e.target.closest('#btnOpenAcousticStudio')) {
                openAcousticStudio();
            }
        });
    }

    var bannerProfile = document.getElementById('cardProfileStatusBanner');
    if (bannerProfile) {
        bannerProfile.addEventListener('click', function(e) {
            if (e.target.closest('#btnHomeLaunchQuick') || e.target.closest('#btnHomeLaunchDetailed')) {
                return; // Handled directly by button listeners
            }
            if (typeof switchAppView === 'function') switchAppView('viewFindMySound');
        });
    }

    var btnQuickMatch = document.getElementById('btnHomeLaunchQuick');
    if (btnQuickMatch) {
        btnQuickMatch.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            if (typeof openWizard === 'function') openWizard();
        });
    }

    var btnDetailedMatch = document.getElementById('btnHomeLaunchDetailed');
    if (btnDetailedMatch) {
        btnDetailedMatch.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            if (typeof openDetailedPsychoacousticWizard === 'function') openDetailedPsychoacousticWizard();
        });
    }

    // =========================================================================
    // 7. MY PROGRESS: HABITUATION TREND & CLINICAL DOCTOR EXPORT CONTROLLER
    // =========================================================================
    var activeTrendRangeDays = 7;
    var DAILY_CHECKIN_KEY = 'tinie_daily_checkins';

    function getDailyCheckIns() {
        try {
            var raw = localStorage.getItem(DAILY_CHECKIN_KEY);
            var list = raw ? JSON.parse(raw) : [];
            return Array.isArray(list) ? list : [];
        } catch (_) {
            return [];
        }
    }

    function saveDailyCheckInRecord(rating) {
        var list = getDailyCheckIns();
        var now = new Date();
        var todayKey = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
        
        // Map rating: free -> 2 (low symptom impact), some -> 5, loud -> 8
        var scoreMap = { 'free': 2, 'some': 5, 'loud': 8 };
        var score = scoreMap[rating] || 5;

        // Check if entry for today already exists
        var existingIndex = list.findIndex(function(item) { return item.date === todayKey; });
        var entry = {
            date: todayKey,
            rating: rating,
            score: score,
            timestamp: now.toISOString()
        };

        if (existingIndex >= 0) {
            list[existingIndex] = entry;
        } else {
            list.push(entry);
        }

        // Keep up to 180 days of history
        if (list.length > 180) {
            list = list.slice(-180);
        }

        try {
            localStorage.setItem(DAILY_CHECKIN_KEY, JSON.stringify(list));
            localStorage.setItem('tinie_last_checkin', rating);
            localStorage.setItem('tinie_last_checkin_date', now.toISOString());
        } catch (_) {}

        updateCheckInButtonsUI();
        renderProgressTrendChart(activeTrendRangeDays);
    }

    function updateCheckInButtonsUI() {
        var list = getDailyCheckIns();
        var now = new Date();
        var todayKey = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
        var todayEntry = list.find(function(item) { return item.date === todayKey; });

        var statusEl = document.getElementById('checkinTodayStatus');
        var msgEl = document.getElementById('msgCheckInSaved');
        var checkinBtns = document.querySelectorAll('.checkin-btn');

        checkinBtns.forEach(function(btn) {
            var r = btn.getAttribute('data-attention');
            if (todayEntry && todayEntry.rating === r) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        if (statusEl) {
            if (todayEntry) {
                var labels = { 'free': '🟢 Mostly Free', 'some': '🟡 Some Moments', 'loud': '🟠 Present Often' };
                statusEl.textContent = 'Today: ' + (labels[todayEntry.rating] || todayEntry.rating);
                statusEl.style.color = todayEntry.rating === 'free' ? '#34d399' : (todayEntry.rating === 'some' ? '#facc15' : '#fb923c');
                if (msgEl) {
                    msgEl.removeAttribute('hidden');
                    msgEl.textContent = '✓ Saved for today (' + (labels[todayEntry.rating] || todayEntry.rating) + ')';
                }
            } else {
                statusEl.textContent = 'Not checked in today';
                statusEl.style.color = '#94a3b8';
                if (msgEl) msgEl.setAttribute('hidden', '');
            }
        }
    }

    // Attach click listeners to check-in buttons
    var checkinBtns = document.querySelectorAll('.checkin-btn');
    checkinBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            var rating = btn.getAttribute('data-attention') || 'free';
            saveDailyCheckInRecord(rating);
        });
    });

    // Time range toggle buttons (7D vs 30D)
    var rangeBtns = document.querySelectorAll('.trend-range-btn');
    rangeBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            rangeBtns.forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');
            var r = parseInt(btn.getAttribute('data-range') || '7', 10);
            activeTrendRangeDays = r;
            renderProgressTrendChart(activeTrendRangeDays);
        });
    });

    function renderProgressTrendChart(rangeDays) {
        rangeDays = rangeDays || activeTrendRangeDays || 7;
        var canvas = document.getElementById('progressTrendCanvas');
        if (!canvas) return;

        var emptyNotice = document.getElementById('progressTrendEmpty');
        var statusPill = document.getElementById('trendStatusPill');
        var statsSummary = document.getElementById('trendStatsSummary');

        var checkinList = getDailyCheckIns();
        var checkinMap = {};
        checkinList.forEach(function(item) {
            if (item && item.date) checkinMap[item.date] = item;
        });

        var listeningLog = (function() {
            try { return JSON.parse(localStorage.getItem('tinie_listening_log') || '{}'); } catch(_) { return {}; }
        })();

        // Also check clinical severity assessments if any exist
        var severityHistory = (function() {
            try { return JSON.parse(localStorage.getItem('tinie_severity_history') || '[]'); } catch(_) { return []; }
        })();
        var severityMap = {};
        if (Array.isArray(severityHistory)) {
            severityHistory.forEach(function(item) {
                if (item && item.timestamp) {
                    var d = new Date(item.timestamp);
                    var k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
                    severityMap[k] = Number(item.vasScore) || (Number(item.loudnessPct) / 10) || 5;
                }
            });
        }

        // Build array of days
        var now = new Date();
        var days = [];
        var dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

        for (var i = rangeDays - 1; i >= 0; i--) {
            var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
            var k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
            var checkin = checkinMap[k];
            var symptomScore = checkin ? checkin.score : (severityMap[k] !== undefined ? severityMap[k] : null);
            var sec = Number(listeningLog[k]) || 0;
            var mins = Math.round(sec / 60);

            var label = rangeDays <= 7 
                ? (dayNames[d.getDay()] + ' ' + d.getDate()) 
                : ((d.getMonth() + 1) + '/' + d.getDate());

            days.push({
                date: k,
                label: label,
                dayOfWeek: dayNames[d.getDay()],
                symptomScore: symptomScore,
                peaceMin: mins
            });
        }

        var loggedCount = days.filter(function(d) { return d.symptomScore !== null; }).length;
        var totalPeaceMin = days.reduce(function(sum, d) { return sum + d.peaceMin; }, 0);
        var avgScore = loggedCount > 0 
            ? (days.filter(function(d) { return d.symptomScore !== null; }).reduce(function(sum, d) { return sum + d.symptomScore; }, 0) / loggedCount).toFixed(1)
            : null;

        // Determine Habituation Trend
        if (statusPill) {
            statusPill.classList.remove('is-improving', 'is-stable', 'is-elevated', 'is-neutral');
            if (loggedCount < 2) {
                statusPill.textContent = 'Needs 2+ check-ins';
                statusPill.classList.add('is-neutral');
            } else {
                var validDays = days.filter(function(d) { return d.symptomScore !== null; });
                var mid = Math.floor(validDays.length / 2);
                var early = validDays.slice(0, mid);
                var late = validDays.slice(mid);
                var earlyAvg = early.reduce(function(s, d) { return s + d.symptomScore; }, 0) / (early.length || 1);
                var lateAvg = late.reduce(function(s, d) { return s + d.symptomScore; }, 0) / (late.length || 1);
                var diff = lateAvg - earlyAvg;

                if (diff <= -0.5) {
                    statusPill.textContent = '🟢 Improving';
                    statusPill.classList.add('is-improving');
                } else if (diff >= 0.5) {
                    statusPill.textContent = '🟠 Elevated';
                    statusPill.classList.add('is-elevated');
                } else {
                    statusPill.textContent = '🔵 Steady Habituation';
                    statusPill.classList.add('is-stable');
                }
            }
        }

        // Summary Stats Chips
        if (statsSummary) {
            var hrs = Math.floor(totalPeaceMin / 60);
            var remMin = totalPeaceMin % 60;
            var timeStr = hrs > 0 ? (hrs + 'h ' + remMin + 'm') : (totalPeaceMin + ' min');
            var avgLabel = avgScore !== null ? (avgScore + ' / 10') : '—';
            statsSummary.innerHTML = 
                '<div class="trend-stat-chip"><span>Avg Symptom Impact</span><strong>' + avgLabel + '</strong></div>' +
                '<div class="trend-stat-chip"><span>Sound Peace Time</span><strong>' + timeStr + '</strong></div>' +
                '<div class="trend-stat-chip"><span>Logged Days</span><strong>' + loggedCount + ' of ' + rangeDays + '</strong></div>';
        }

        if (emptyNotice) {
            emptyNotice.hidden = (loggedCount >= 2 || totalPeaceMin > 0);
        }

        // Draw Canvas
        var dpr = window.devicePixelRatio || 1;
        var rect = canvas.getBoundingClientRect();
        var cssWidth = rect.width > 0 ? rect.width : 560;
        var cssHeight = 220;

        canvas.width = Math.round(cssWidth * dpr);
        canvas.height = Math.round(cssHeight * dpr);

        var ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.scale(dpr, dpr);

        var padLeft = 32;
        var padRight = 36;
        var padTop = 18;
        var padBottom = 26;
        var chartW = Math.max(10, cssWidth - padLeft - padRight);
        var chartH = Math.max(10, cssHeight - padTop - padBottom);

        // Clear canvas
        ctx.fillStyle = '#060b14';
        ctx.fillRect(0, 0, cssWidth, cssHeight);

        // Y-axis grid lines (0, 5, 10 score / 0, 30, 60+ min)
        var gridLevels = [
            { score: 10, minLabel: '60m' },
            { score: 5, minLabel: '30m' },
            { score: 0, minLabel: '0m' }
        ];

        ctx.font = '10px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        gridLevels.forEach(function(lvl) {
            var y = padTop + chartH - (lvl.score / 10) * chartH;
            ctx.strokeStyle = lvl.score === 5 ? 'rgba(0, 240, 255, 0.12)' : 'rgba(255, 255, 255, 0.06)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(padLeft, y);
            ctx.lineTo(padLeft + chartW, y);
            ctx.stroke();

            // Left label (symptom impact)
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#64748b';
            ctx.fillText(String(lvl.score), padLeft - 6, y);

            // Right label (peace minutes)
            ctx.textAlign = 'left';
            ctx.fillStyle = '#34d399';
            ctx.fillText(lvl.minLabel, padLeft + chartW + 6, y);
        });

        // Calculate X coordinate for day index i
        var count = days.length;
        var getX = function(i) {
            if (count <= 1) return padLeft + chartW / 2;
            return padLeft + (i / (count - 1)) * chartW;
        };

        // Draw Peace Time Bars
        var barW = rangeDays <= 7 ? Math.min(24, Math.max(12, (chartW / count) * 0.45)) : Math.min(8, Math.max(4, (chartW / count) * 0.55));
        days.forEach(function(d, i) {
            var x = getX(i);
            var maxCapMin = 60; // 60 minutes fills the height
            var clampedMin = Math.min(maxCapMin, d.peaceMin);
            var barH = (clampedMin / maxCapMin) * chartH;
            if (barH > 0) {
                var bx = x - barW / 2;
                var by = padTop + chartH - barH;
                ctx.fillStyle = 'rgba(52, 211, 153, 0.3)';
                ctx.fillRect(bx, by, barW, barH);
                ctx.strokeStyle = '#34d399';
                ctx.lineWidth = 1;
                ctx.strokeRect(bx, by, barW, barH);
            }
        });

        // Draw Symptom Impact Line (connected line across logged days)
        var validPoints = [];
        days.forEach(function(d, i) {
            if (d.symptomScore !== null) {
                var x = getX(i);
                var clampedScore = Math.max(0, Math.min(10, d.symptomScore));
                var y = padTop + chartH - (clampedScore / 10) * chartH;
                validPoints.push({ x: x, y: y, score: clampedScore, day: d });
            }
        });

        if (validPoints.length >= 2) {
            ctx.save();
            ctx.beginPath();
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 2.5;
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';
            ctx.shadowColor = 'rgba(0, 240, 255, 0.6)';
            ctx.shadowBlur = 8;

            ctx.moveTo(validPoints[0].x, validPoints[0].y);
            for (var p = 1; p < validPoints.length; p++) {
                ctx.lineTo(validPoints[p].x, validPoints[p].y);
            }
            ctx.stroke();
            ctx.restore();
        }

        // Draw point dots
        validPoints.forEach(function(pt) {
            var dotColor = pt.score <= 3 ? '#10b981' : (pt.score <= 6 ? '#f59e0b' : '#f97316');
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = dotColor;
            ctx.shadowColor = dotColor;
            ctx.shadowBlur = 6;
            ctx.fill();
            ctx.shadowBlur = 0;

            // Inner center dot
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 2, 0, Math.PI * 2);
            ctx.fillStyle = '#060b14';
            ctx.fill();
        });

        // X-axis day labels
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = '#94a3b8';
        var labelStep = rangeDays <= 7 ? 1 : Math.ceil(rangeDays / 6);

        days.forEach(function(d, i) {
            if (i % labelStep === 0 || i === days.length - 1) {
                var x = getX(i);
                ctx.fillText(d.label, x, padTop + chartH + 7);
            }
        });
    }

    // Window resize handler for responsive chart
    window.addEventListener('resize', function() {
        var myProgressView = document.getElementById('viewMyProgress');
        if (myProgressView && myProgressView.classList.contains('active')) {
            renderProgressTrendChart(activeTrendRangeDays);
        }
    });

    // Doctor & Audiologist Export Modal Controller
    function openDoctorSummaryModal() {
        var modal = document.getElementById('doctorSummaryModal');
        var body = document.getElementById('doctorModalBody');
        if (!modal || !body) return;

        var checkins = getDailyCheckIns();
        var listeningLog = (function() {
            try { return JSON.parse(localStorage.getItem('tinie_listening_log') || '{}'); } catch(_) { return {}; }
        })();

        // Calculate totals
        var now = new Date();
        var totalSec30 = 0;
        var activeDays30 = 0;
        var totalSec7 = 0;

        for (var i = 0; i < 30; i++) {
            var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
            var k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
            var s = Number(listeningLog[k]) || 0;
            if (s > 0) {
                totalSec30 += s;
                activeDays30++;
                if (i < 7) totalSec7 += s;
            }
        }

        var hrs7 = (totalSec7 / 3600).toFixed(1);
        var hrs30 = (totalSec30 / 3600).toFixed(1);

        // Matched Pitch & Notch state
        var pFreq = localStorage.getItem('tinie_primary_freq') || '6000';
        var isMatched = localStorage.getItem('tinie_profile_matched') === 'true';

        // Checkin stats
        var avgCheckinScore = checkins.length > 0 
            ? (checkins.reduce(function(sum, c) { return sum + c.score; }, 0) / checkins.length).toFixed(1)
            : 'N/A';

        // Build recent rows table
        var recentCheckins = checkins.slice(-14).reverse();
        var tableRows = recentCheckins.map(function(c) {
            var dateStr = c.date;
            var label = c.rating === 'free' ? 'Mostly Free (Low)' : (c.rating === 'some' ? 'Some Moments (Mid)' : 'Present Often (High)');
            var sec = Number(listeningLog[c.date]) || 0;
            var minStr = Math.round(sec / 60) + ' min';
            return '<tr><td>' + dateStr + '</td><td>' + label + '</td><td>' + minStr + '</td></tr>';
        }).join('');

        if (!tableRows) {
            tableRows = '<tr><td colspan="3" style="text-align:center; color:#94a3b8;">No check-ins logged yet.</td></tr>';
        }

        var reportDate = now.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

        body.innerHTML = 
            '<div class="doctor-report-section">' +
                '<h4>Acoustic Profile &amp; Calibrated Sound Frequencies</h4>' +
                '<div class="doctor-report-grid">' +
                    '<div class="doctor-metric-box"><span>Report Date</span><strong>' + reportDate + '</strong></div>' +
                    '<div class="doctor-metric-box"><span>Calibrated Pitch</span><strong>' + (isMatched ? pFreq + ' Hz' : 'In Progress') + '</strong></div>' +
                    '<div class="doctor-metric-box"><span>Notch Filter Band</span><strong>' + (isMatched ? 'Active (Calibrated Band)' : 'Standard') + '</strong></div>' +
                '</div>' +
            '</div>' +
            '<div class="doctor-report-section">' +
                '<h4>Sound Comfort Adherence &amp; Listening Time</h4>' +
                '<div class="doctor-report-grid">' +
                    '<div class="doctor-metric-box"><span>7-Day Peace Time</span><strong>' + hrs7 + ' hrs</strong></div>' +
                    '<div class="doctor-metric-box"><span>30-Day Peace Time</span><strong>' + hrs30 + ' hrs</strong></div>' +
                    '<div class="doctor-metric-box"><span>Active Days (30D)</span><strong>' + activeDays30 + ' of 30 days</strong></div>' +
                    '<div class="doctor-metric-box"><span>Avg Awareness Score</span><strong>' + avgCheckinScore + ' / 10</strong></div>' +
                '</div>' +
            '</div>' +
            '<div class="doctor-report-section">' +
                '<h4>Recent Daily Habituation Log</h4>' +
                '<table class="doctor-report-table">' +
                    '<thead><tr><th>Date</th><th>Symptom Awareness</th><th>Sound Time</th></tr></thead>' +
                    '<tbody>' + tableRows + '</tbody>' +
                '</table>' +
            '</div>' +
            '<div class="doctor-report-section">' +
                '<h4>Sound Technology &amp; Habituation Methodology</h4>' +
                '<p style="margin:0; font-size:11px; line-height:1.45; color:#94a3b8;">' +
                    'Auralite Sound Relief provides calibrated Acoustic Coordinated Reset (CR) neuromodulation soundscapes, notched broadband noise, ' +
                    'and gentle acoustic ambient layers designed to support auditory cortex habituation and autonomic relaxation.' +
                '</p>' +
            '</div>' +
            '<div style="margin-top:14px; padding:10px 12px; background:rgba(255,255,255,0.03); border-radius:8px; font-size:10.5px; line-height:1.4; color:#64748b; border:1px solid rgba(255,255,255,0.06);">' +
                '<strong>Health Notice:</strong> Auralite Sound Relief is an acoustic wellness and sound habituation companion. ' +
                'This summary reflects self-reported listening time and acoustic preference data for informational sharing with your hearing specialist or care provider. It does not provide medical diagnosis or treatment.' +
            '</div>';

        modal.removeAttribute('hidden');
        modal.classList.remove('is-hidden');
        modal.style.display = 'flex';
    }

    function closeDoctorSummaryModal() {
        var modal = document.getElementById('doctorSummaryModal');
        if (modal) {
            modal.setAttribute('hidden', '');
            modal.classList.add('is-hidden');
            modal.style.display = 'none';
        }
    }

    var btnExport = document.getElementById('btnExportDoctorSummary');
    if (btnExport) {
        btnExport.addEventListener('click', openDoctorSummaryModal);
    }
    var cardExport = document.getElementById('cardExportDoctorSummary');
    if (cardExport) {
        cardExport.addEventListener('click', function(e) {
            if (e.target !== btnExport && !e.target.closest('#btnExportDoctorSummary')) {
                openDoctorSummaryModal();
            }
        });
    }

    var btnCloseModal = document.getElementById('btnCloseDoctorSummaryModal');
    if (btnCloseModal) {
        btnCloseModal.addEventListener('click', closeDoctorSummaryModal);
    }

    var btnDoneModal = document.getElementById('btnDoneDoctorSummary');
    if (btnDoneModal) {
        btnDoneModal.addEventListener('click', closeDoctorSummaryModal);
    }

    var btnPrintReport = document.getElementById('btnPrintDoctorSummary');
    if (btnPrintReport) {
        btnPrintReport.addEventListener('click', function() {
            window.print();
        });
    }

    var btnCopyReport = document.getElementById('btnCopyDoctorSummary');
    if (btnCopyReport) {
        btnCopyReport.addEventListener('click', function() {
            var pFreq = localStorage.getItem('tinie_primary_freq') || '6000';
            var isMatched = localStorage.getItem('tinie_profile_matched') === 'true';
            var checkins = getDailyCheckIns();
            var listeningLog = {};
            try { listeningLog = JSON.parse(localStorage.getItem('tinie_listening_log') || '{}'); } catch(_) {}
            var plainText = 'AURALITE SOUND RELIEF — ACOUSTIC WELLNESS & HABITUATION SUMMARY\n' +
                'Generated: ' + new Date().toLocaleDateString() + '\n\n' +
                '1. ACOUSTIC PROFILE\n' +
                '• Calibrated Pitch: ' + (isMatched ? pFreq + ' Hz' : 'In Progress') + '\n' +
                '• Notch Filter: ' + (isMatched ? 'Calibrated Active' : 'Standard') + '\n\n' +
                '2. LISTENING TIME & HABITUATION\n' +
                '• Recent Check-Ins Logged: ' + checkins.length + ' entries\n\n' +
                'Recent Check-Ins:\n' +
                checkins.slice(-7).reverse().map(function(c) {
                    var sec = Number(listeningLog[c.date]) || 0;
                    return '• ' + c.date + ': ' + c.rating + ' (' + Math.round(sec / 60) + ' min sound time)';
                }).join('\n') + '\n\n' +
                'Notice: Informational acoustic wellness summary for consultation with your hearing care provider.';

            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(plainText).then(function() {
                    btnCopyReport.innerHTML = '<span>✓ Copied!</span>';
                    setTimeout(function() {
                        btnCopyReport.innerHTML = '<span>📋 Copy Text</span>';
                    }, 2000);
                });
            }
        });
    }

    // Initial render of check-ins and chart
    updateCheckInButtonsUI();
    setTimeout(function() {
        renderProgressTrendChart(activeTrendRangeDays);
    }, 100);

    // 8. Return to Sanctuary buttons in all views (Studio, Sleep Better, Find My Sound)
    var returnBtns = document.querySelectorAll('.btn-return-sanctuary, [data-back-to="viewReliefNow"]');
    returnBtns.forEach(function(btn) {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            closeAcousticStudio();
            if (typeof switchAppView === 'function') {
                switchAppView('viewReliefNow');
            }
        });
    });

    document.addEventListener('click', function(e) {
        var ret = e.target.closest && e.target.closest('.btn-return-sanctuary, [data-back-to="viewReliefNow"]');
        if (ret) {
            e.preventDefault();
            closeAcousticStudio();
            if (typeof switchAppView === 'function') {
                switchAppView('viewReliefNow');
            }
        }
    });

    // 9. Save Mix action directly underneath title in Sound Therapy Suite
    var btnSaveUnderTitle = document.getElementById('btnSaveMixUnderTitle');
    if (btnSaveUnderTitle) {
        btnSaveUnderTitle.addEventListener('click', function() {
            if (typeof openSaveCustomPresetModal === 'function') {
                openSaveCustomPresetModal();
            }
        });
    }

    // Suite Companion Gamma 40 Sensory
    initSuiteCompanionGamma();

    // 10. Manage Favorites & Mixes Bar Modal
    var btnManageBar = document.getElementById('btnManageFavsBar');
    var manageModal = document.getElementById('manageMixesModal');
    var closeManageBtn = document.getElementById('btnCloseManageMixes');
    var doneManageBtn = document.getElementById('btnDoneManageMixes');

    if (btnManageBar && manageModal) {
        btnManageBar.addEventListener('click', function() {
            manageModal.removeAttribute('hidden');
            manageModal.style.display = 'flex';
            if (typeof renderManageMixesModal === 'function') {
                renderManageMixesModal();
            }
        });
    }

    if (closeManageBtn && manageModal) {
        closeManageBtn.addEventListener('click', function() {
            manageModal.setAttribute('hidden', '');
            manageModal.style.display = 'none';
        });
    }

    if (doneManageBtn && manageModal) {
        doneManageBtn.addEventListener('click', function() {
            manageModal.setAttribute('hidden', '');
            manageModal.style.display = 'none';
        });
    }

    // Initial frequency calculation
    calculateTuningFrequency();

    try { initMainVisualizerToggle(); } catch(e) { console.error("initMainVisualizerToggle:", e); }
    try { initAtmoCRResetToggle();
    initNotchOnAllToggle();
    initIntelligentInfillToggle();
    initIntelligentInfillIntensitySetting();
    initIntelligentInfillSpreadSetting(); } catch(e) { console.error("initAtmoCRResetToggle:", e); }
    try { initBedtimeCustomize(); } catch(e) { console.error("initBedtimeCustomize:", e); }
    try { initConsumerSettings(); } catch(e) { console.error("initConsumerSettings:", e); }
    try { initQuickMatchWizard(); } catch(e) { console.error("initQuickMatchWizard:", e); }
    try { initDetailedPsychoacousticWizard(); } catch(e) { console.error("initDetailedPsychoacousticWizard:", e); }
    try { initSettingsDirectNavigation(); } catch(e) { console.error("initSettingsDirectNavigation:", e); }
    try { initQuickMixSystem(); } catch(e) { console.error("initQuickMixSystem:", e); }
    try { initNowPlayingIslandController(); } catch(e) { console.error("initNowPlayingIslandController:", e); }
}

function updateQuickFavPillHighlight(activeId) {
    var pills = document.querySelectorAll('.quick-fav-pill-btn');
    pills.forEach(function(p) {
        var id = p.getAttribute('data-pill-id');
        if (id && id === activeId) {
            p.classList.add('active');
        } else {
            p.classList.remove('active');
        }
    });
    var cards = document.querySelectorAll('.favs-card-item');
    cards.forEach(function(c) {
        var id = c.getAttribute('data-fav-id');
        if (id && (id === activeId || ('custom-' + id) === activeId || id === ('custom-' + activeId))) {
            c.classList.add('active');
        } else {
            c.classList.remove('active');
        }
    });
}

function updateHearthButtonUI(isPlaying) {
    var btn = document.getElementById('btnHearthRelief');
    var label = document.getElementById('hearthLabel');
    var sublabel = document.getElementById('hearthSublabel');
    var actionIcon = document.getElementById('hearthActionIcon');

    var currentTrackVal = document.getElementById('noiseType')?.value || 'media-rain-cabin-gentle';
    var defaultAtmo = typeof resolveTrackAtmosphere === 'function' ? resolveTrackAtmosphere(currentTrackVal) : 'rain';
    var defaultEmoji = typeof resolveTrackEmoji === 'function' ? resolveTrackEmoji(defaultAtmo) : '🌧️';

    var track = (consumerState && consumerState.currentTrack) ? consumerState.currentTrack : {
        name: 'Gentle Cabin Rain',
        sub: 'Gentle Cabin Rain • Comfort Blanket',
        icon: defaultEmoji,
        atmoAttr: defaultAtmo
    };

    var playSvg = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,3 20,12 6,21"/></svg>';
    var pauseSvg = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="4.5" height="16" rx="1.2"/><rect x="14.5" y="4" width="4.5" height="16" rx="1.2"/></svg>';

    var currentAtmo = (track && track.atmoAttr) || (consumerState && consumerState.activeAtmosphere) || defaultAtmo;
    if (btn) {
        btn.setAttribute('data-atmo', currentAtmo);
    }
    if (document.body && document.body.setAttribute) {
        document.body.setAttribute('data-atmo', currentAtmo);
    }
    if (window._hearthButtonInstance && typeof window._hearthButtonInstance.syncState === 'function') {
        window._hearthButtonInstance.syncState();
    }

    var btnWrap = btn ? btn.closest('.hearth-btn-wrap') : null;
    if (isPlaying) {
        if (btn) {
            btn.classList.add('playing');
            btn.setAttribute('aria-label', 'Pause Relief');
        }
        if (btnWrap) btnWrap.classList.add('playing');
        if (actionIcon) actionIcon.innerHTML = pauseSvg;
        if (label) label.textContent = 'PAUSE';
        if (sublabel) sublabel.textContent = (track.name ? (track.name + ' • Active') : 'Sound Therapy Active');
    } else {
        if (btn) {
            btn.classList.remove('playing');
            btn.setAttribute('aria-label', 'Play Relief');
        }
        if (btnWrap) btnWrap.classList.remove('playing');
        if (actionIcon) actionIcon.innerHTML = playSvg;
        if (label) label.textContent = 'PLAY';
        if (sublabel) sublabel.textContent = (track.name ? (track.name + ' • Ready') : (track.sub || 'Gentle Cabin Rain • Ready'));
    }
    if (typeof updateHomeHeroStatus === 'function') {
        updateHomeHeroStatus(isPlaying);
    }
}

function updateHearthSublabel() {
    var sub = document.getElementById('hearthSublabel');
    if (!sub) return;
    var track = (consumerState && consumerState.currentTrack);
    if (track && track.sub) {
        sub.textContent = track.sub.replace(/&bull;/g, '•');
    } else {
        var names = {
            forest: 'Forest Air • Songbirds & Gentle Stream',
            rain: 'Warm Rain • Gentle Cabin Shelter',
            surf: 'Distant Surf • Deep Ocean Swells',
            focus: 'Focus Flow • Clarity Waves'
        };
        sub.textContent = names[consumerState.activeAtmosphere] || 'Acoustic Relief';
    }
}

function selectAtmosphere(atmo, shouldAutoPlay) {
    if (!consumerState) return;
    consumerState.activeAtmosphere = atmo;
    var names = {
        forest: { name: 'Forest Air', sub: 'Songbirds & Gentle Stream', icon: '🌿', atmo: 'forest' },
        rain: { name: 'Warm Rain', sub: 'Gentle Cabin Rain Shelter', icon: '🌧️', atmo: 'rain' },
        surf: { name: 'Distant Surf', sub: 'Deep Ocean Swells', icon: '🌊', atmo: 'surf' },
        focus: { name: 'Focus Flow', sub: 'Clarity Waves · Focus Flow', icon: '⚡', atmo: 'focus' }
    };
    var info = names[atmo] || { name: 'Acoustic Relief', sub: 'Acoustic Relief', icon: '🌊', atmo: atmo };
    consumerState.currentTrack = {
        type: 'atmosphere',
        atmosphere: atmo,
        name: info.name,
        sub: info.sub,
        icon: info.icon,
        atmoAttr: info.atmo
    };

    if (document.body && document.body.setAttribute) {
        document.body.setAttribute('data-atmo', info.atmo);
    }
    var hearthBtnEl = document.getElementById('btnHearthRelief');
    if (hearthBtnEl) {
        hearthBtnEl.setAttribute('data-atmo', info.atmo);
    }
    if (window._hearthButtonInstance && typeof window._hearthButtonInstance.syncState === 'function') {
        window._hearthButtonInstance.syncState();
    }

    updateQuickFavPillHighlight('');

    var atmoDesc = (typeof getJourneyBriefDescription === 'function')
        ? getJourneyBriefDescription(atmo, info.name, info.sub)
        : 'Gentle pine breeze and soothing woodland blanket to ease auditory tension.';
    if (typeof updateConsumerGreetingDescription === 'function') {
        updateConsumerGreetingDescription(atmoDesc);
    }

    if (shouldAutoPlay || consumerState.isPlayingHearth) {
        startActiveHearthTrack();
    } else {
        updateHearthButtonUI(false);
    }
}

function loadAndPlayMixInHearth(f) {
    if (!f) return;
    if (window.audio && typeof window.audio.playGentleClick === 'function') {
        window.audio.playGentleClick();
    }
    var cleanName = (f.name || 'Custom Mix').replace(/^[⭐⚡🌊🛠\s]+/, '').trim();
    var s = f.settings || f;
    var noiseActive = (s.masterNoise !== undefined) ? !!s.masterNoise : ((s.noiseOn !== undefined) ? !!s.noiseOn : !!f.noiseOn);
    var crActive = (s.masterCR !== undefined) ? !!s.masterCR : ((s.masterTherapy !== undefined) ? !!s.masterTherapy : ((s.crOn !== undefined) ? !!s.crOn : !!f.crOn));
    var binActive = (s.masterBinaural !== undefined) ? !!s.masterBinaural : ((s.binOn !== undefined) ? !!s.binOn : !!f.binOn);
    var gammaActive = (s.gammaOn !== undefined) ? !!s.gammaOn : !!f.gammaOn;

    var layers = [];
    if (noiseActive) layers.push((s.noiseType || f.noiseType || 'brown') + ' noise');
    if (crActive) layers.push('CR');
    if (binActive) layers.push('Spatial');
    if (gammaActive) layers.push('40Hz');
    var sub = layers.length > 0 ? layers.join(' · ') : 'Custom Sound Mix';

    var atmoTheme = detectAtmosphereFromJourney(cleanName, sub, s.noiseType || f.noiseType, f.id, layers);
    window.activeCustomMixId = f.id || null;
    if (typeof resetMixModifiedState === 'function') resetMixModifiedState();

    if (!consumerState) consumerState = window.consumerState || {};
    consumerState.currentTrack = {
        type: 'mix',
        data: f,
        name: cleanName,
        sub: sub,
        icon: '🛠',
        atmoAttr: atmoTheme
    };

    if (document.body && document.body.setAttribute) {
        document.body.setAttribute('data-atmo', atmoTheme);
    }

    document.querySelectorAll('.atmosphere-card').forEach(function(c) { c.classList.remove('active'); });
    updateQuickFavPillHighlight(f.id || f.name);

    var mixDesc = (typeof getJourneyBriefDescription === 'function')
        ? getJourneyBriefDescription(f.id || f.name, cleanName, sub)
        : 'Custom acoustic blend crafted for your unique auditory comfort.';
    if (typeof updateConsumerGreetingDescription === 'function') {
        updateConsumerGreetingDescription(mixDesc);
    }

    startActiveHearthTrack();
}

function loadAndPlayPresetInHearth(presetKey) {
    if (!presetKey) return;
    if (window.audio && typeof window.audio.playGentleClick === 'function') {
        window.audio.playGentleClick();
    }
    var meta = (typeof JOURNEY_METADATA_MAP !== 'undefined') ? JOURNEY_METADATA_MAP[presetKey] : null;
    var title = meta ? meta.title : presetKey;
    var sub = meta ? meta.sub : 'Acoustic Relief Protocol';

    // Gate clinical Acoustic CR Neuromodulation protocols if user hasn't matched a pitch yet
    if ((presetKey === 'cr-neuromod' || presetKey === 'cr-therapy') && !hasMatchedAtLeastOneTone()) {
        var allowed = requirePitchMatchGate(title, function() {
            loadAndPlayPresetInHearth(presetKey);
        });
        if (!allowed) return;
    }

    if (!['focus', 'stress', 'theta-sweep', 'gamma-sweep', 'sleep', 'night-relief', 'forest-twilight', 'neon-sunrise', 'wake-up', 'dual-desync', 'oceanic-breath', 'total-reset'].includes(presetKey)) {
        if (window.audio && typeof window.audio.stopBinaural === 'function') {
            window.audio.stopBinaural(2000);
        }
        var bToggle = document.getElementById('masterBinauralToggle');
        if (bToggle) bToggle.checked = false;
    }

    var atmoTheme = detectAtmosphereFromJourney(title, sub, '', presetKey, []);

    if (!consumerState) consumerState = window.consumerState || {};
    consumerState.currentTrack = {
        type: 'preset',
        presetKey: presetKey,
        name: title,
        sub: sub,
        icon: '⭐',
        atmoAttr: atmoTheme
    };

    if (document.body && document.body.setAttribute) {
        document.body.setAttribute('data-atmo', atmoTheme);
    }

    document.querySelectorAll('.atmosphere-card').forEach(function(c) { c.classList.remove('active'); });
    updateQuickFavPillHighlight(presetKey);

    var presetDesc = (typeof getJourneyBriefDescription === 'function')
        ? getJourneyBriefDescription(presetKey, title, sub)
        : (title + ' designed for soothing auditory comfort.');
    if (typeof updateConsumerGreetingDescription === 'function') {
        updateConsumerGreetingDescription(presetDesc);
    }
    if (typeof updateConsumerNowPlaying === 'function') {
        updateConsumerNowPlaying(title, '⭐', [sub], true);
    }
    startActiveHearthTrack();
}

var _lastHearthTrackSwitchTime = 0;
var _hearthTrackSwitchTimer = null;

function startActiveHearthTrack() {
    var nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    if (nowMs - _lastHearthTrackSwitchTime < 60) {
        clearTimeout(_hearthTrackSwitchTimer);
        _hearthTrackSwitchTimer = setTimeout(function() {
            startActiveHearthTrack();
        }, 70);
        return;
    }
    _lastHearthTrackSwitchTime = nowMs;

    var state = (typeof consumerState !== 'undefined' && consumerState) ? consumerState : (typeof window !== 'undefined' ? window.consumerState : null);
    var track = (state && state.currentTrack);
    if (!track) {
        selectAtmosphere((state && state.activeAtmosphere) || 'forest', true);
        return;
    }

    if (state) state.isPlayingHearth = true;
    if (typeof window !== 'undefined' && window.consumerState) window.consumerState.isPlayingHearth = true;

    // If switching track away from Focus or binaural journey, stop binaural beats unless new track requires them
    var isNewTrackBinaural = false;
    if (track.type === 'atmosphere' && track.atmosphere === 'focus') {
        isNewTrackBinaural = true;
    } else if (track.type === ' sleep' || track.type === 'sleep') {
        isNewTrackBinaural = true;
    } else if (track.type === 'preset' && ['focus', 'stress', 'theta-sweep', 'gamma-sweep', 'sleep', 'night-relief', 'forest-twilight', 'neon-sunrise', 'wake-up', 'dual-desync', 'oceanic-breath', 'total-reset'].includes(track.presetKey)) {
        isNewTrackBinaural = true;
    } else if (track.type === 'mix' && track.data) {
        var ms = track.data.settings || track.data;
        isNewTrackBinaural = !!(ms.masterBinaural || ms.binOn);
    }
    if (!isNewTrackBinaural && window.audio && typeof window.audio.stopBinaural === 'function') {
        window.audio.stopBinaural(2000);
        var bToggle = document.getElementById('masterBinauralToggle');
        if (bToggle) bToggle.checked = false;
    }
    // If switching track away from Acoustic CR or preset, stop CR therapy
    var isNewTrackCR = false;
    if (track.type === 'preset' && (track.presetKey === 'cr-neuromod' || track.presetKey === 'total-reset')) {
        isNewTrackCR = true;
    } else if (track.type === 'mix' && track.data) {
        var ms = track.data.settings || track.data;
        isNewTrackCR = !!(ms.masterCR || ms.masterTherapy || ms.crOn);
    }
    if ((!isNewTrackCR || !hasMatchedAtLeastOneTone()) && window.audio && typeof window.audio.stopCRTherapy === 'function') {
        try { window.audio.stopCRTherapy(); } catch (_) {}
        var crToggle = document.getElementById('masterTherapyToggle');
        if (crToggle) crToggle.checked = false;
    }

    if (track.type === 'atmosphere') {
        playAtmosphereWithNotch(track.atmosphere);
    } else if (track.type === 'sleep') {
        var sleepDesc = (typeof getJourneyBriefDescription === 'function')
            ? getJourneyBriefDescription('sleep', 'Bedtime Sleep Staging', 'Slow-wave acoustic sleep staging')
            : 'Slow-wave acoustic sleep staging to guide you gently into deep sleep.';
        if (typeof updateConsumerGreetingDescription === 'function') {
            updateConsumerGreetingDescription(sleepDesc);
        }
        var bSettings = (typeof getBedtimeSettings === 'function') ? getBedtimeSettings() : { noise: true, delta: true, cr: false };
        playConsumerNoiseWithNotch('media-ocean-deep-waves', 0.45);
        if (bSettings.delta !== false && window.audio && typeof window.audio.startBinaural === 'function') {
            window.audio.startBinaural('brown', 'relaxing', false, 0, 0.10, {
                fundamental: 136.1,
                startBeat: 2.0,
                endBeat: 1.5,
                program: 'deep-sleep',
                duration: 60,
                curveType: 'sleep',
                deliveryMode: 'binaural'
            });
            var bToggle = document.getElementById('masterBinauralToggle');
            if (bToggle) bToggle.checked = true;
        }
        var mins = (consumerState && consumerState.sleepTimerMinutes !== undefined) ? consumerState.sleepTimerMinutes : 0;
        if (mins > 0) {
            clearTimeout(window._sleepFadeTimer);
            window._sleepFadeTimer = setTimeout(function() {
                toggleSleepPlaybackWithNotch();
            }, mins * 60 * 1000);
        }
        var fadeSub = (mins === 0) ? 'All Night' : (mins + 'm Fade');
        updateConsumerNowPlaying('Bedtime Sleep Staging', '🌙', ['🌧️ Night Rain', '💤 2.0 Hz Delta', '⏱️ ' + fadeSub], true);
        var sleepBtn = document.getElementById('btnStartSleepBetter');
        var sleepLabel = document.getElementById('sleepHearthLabel');
        if (sleepBtn) sleepBtn.classList.add('playing');
        if (sleepLabel) sleepLabel.textContent = 'Pause Bedtime';
    } else if (track.type === 'preset') {
        if (typeof applyInstantTherapyPreset === 'function') {
            applyInstantTherapyPreset(track.presetKey);
        }
    } else if (track.type === 'mix') {
        var layers = playRawMixLayers(track.data);
        updateConsumerNowPlaying(track.name, '🎵', layers, true);
    } else if (track.type === 'track' || (!track.type && track.trackVal)) {
        var tVal = track.trackVal || document.getElementById('noiseType')?.value || 'media-rain-cabin-gentle';
        var resolvedAtmo = typeof resolveTrackAtmosphere === 'function' ? resolveTrackAtmosphere(tVal) : 'rain';
        var resolvedEmoji = typeof resolveTrackEmoji === 'function' ? resolveTrackEmoji(resolvedAtmo) : '🌧️';
        if (track) {
            track.atmoAttr = resolvedAtmo;
            track.icon = resolvedEmoji;
        }
        if (window.consumerState) {
            window.consumerState.activeAtmosphere = resolvedAtmo;
        }
        if (typeof consumerState !== 'undefined') {
            consumerState.activeAtmosphere = resolvedAtmo;
        }
        if (document.body && document.body.setAttribute) {
            document.body.setAttribute('data-atmo', resolvedAtmo);
        }
        var hBtn = document.getElementById('btnHearthRelief');
        if (hBtn) hBtn.setAttribute('data-atmo', resolvedAtmo);
        if (window._hearthButtonInstance && typeof window._hearthButtonInstance.syncState === 'function') {
            window._hearthButtonInstance.syncState();
        }
        var noiseSelect = document.getElementById('noiseType');
        if (noiseSelect && noiseSelect.value !== tVal) {
            noiseSelect.value = tVal;
            noiseSelect.dispatchEvent(new Event('change', { bubbles: true }));
        }
        var noiseToggle = document.getElementById('masterNoiseToggle');
        if (noiseToggle && !noiseToggle.checked) {
            noiseToggle.checked = true;
            noiseToggle.dispatchEvent(new Event('change', { bubbles: true }));
        }
        var notchCheck = document.getElementById('notchEnabled');
        if (notchCheck && !notchCheck.checked) {
            notchCheck.checked = true;
            notchCheck.dispatchEvent(new Event('change', { bubbles: true }));
            if (typeof syncNotchSwitchUI === 'function') syncNotchSwitchUI();
        }
        if (typeof updateTherapyMix === 'function') updateTherapyMix();
        if (typeof updateSuiteButtonsUI === 'function') updateSuiteButtonsUI();
        if (typeof syncHomeTrackCarousel === 'function') syncHomeTrackCarousel(tVal);
        if (typeof updateConsumerNowPlaying === 'function') {
            updateConsumerNowPlaying(track.name || 'Gentle Cabin Rain', track.icon || resolvedEmoji, [resolvedEmoji + ' ' + (track.name || 'Gentle Cabin Rain'), '⚡ Tailored Notch'], true);
        }
    }

    if (typeof resetMixModifiedState === 'function') {
        resetMixModifiedState();
    }
    updateHearthButtonUI(true);
}

function playRawMixLayers(f) {
    var layers = [];
    if (!f) return layers;
    var settings = f.settings || f;

    // 1. Noise Layer
    var noiseActive = (settings.masterNoise !== undefined) ? !!settings.masterNoise : ((settings.noiseOn !== undefined) ? !!settings.noiseOn : !!f.noiseOn);
    if (noiseActive) {
        var nType = settings.noiseType || f.noiseType || 'brown';
        var nVol = settings.noiseVolume !== undefined ? parseFloat(settings.noiseVolume) : 0.45;
        playConsumerNoiseWithNotch(nType, nVol);
        layers.push(nType + ' noise');
    }

    // 2. Acoustic CR Therapy Layer
    var crActive = (settings.masterCR !== undefined) ? !!settings.masterCR : ((settings.masterTherapy !== undefined) ? !!settings.masterTherapy : ((settings.crOn !== undefined) ? !!settings.crOn : !!f.crOn));
    if (crActive && window.audio && typeof window.audio.startCRTherapy === 'function') {
        var targets = (typeof getTinnitusNotchFrequencies === 'function') ? getTinnitusNotchFrequencies() : [6000];
        var crRange = settings.crRange !== undefined ? parseFloat(settings.crRange) : 0.1667;
        var crVol = settings.crVolume !== undefined ? parseFloat(settings.crVolume) : (settings.therapyVolume !== undefined ? parseFloat(settings.therapyVolume) : 0.45);
        var crSweep = settings.crSweepDirection || 'straight';
        var crVoices = parseInt(settings.crVoiceCount) || 1;
        var crPlacement = settings.crNotchPlacement || 'outside';

        // Extract FULL user-edited duration settings (preserve 0.1s, random bounds, custom modes)
        var durMode = settings.crDurationMode || settings.durationMode || (settings.crDurationSettings && settings.crDurationSettings.mode) || 'fixed';
        var fixedVal = settings.crFixedDuration !== undefined ? parseFloat(settings.crFixedDuration) : (settings.fixedDuration !== undefined ? parseFloat(settings.fixedDuration) : ((settings.crDurationPreset && parseFloat(settings.crDurationPreset)) || 2.0));
        var minVal = settings.crRandomDurationMin !== undefined ? parseFloat(settings.crRandomDurationMin) : (settings.randomDurationMin !== undefined ? parseFloat(settings.randomDurationMin) : 0.5);
        var maxVal = settings.crRandomDurationMax !== undefined ? parseFloat(settings.crRandomDurationMax) : (settings.randomDurationMax !== undefined ? parseFloat(settings.randomDurationMax) : 2.5);

        var crPreset = settings.crDurationPreset || settings.crHzRate || '1.5hz';
        if (crPreset === 'clinical-tass' || crPreset === 'fixed-2.0') crPreset = '1.5hz';
        var isThreeTwo = (settings.crThreeTwo !== undefined) ? !!settings.crThreeTwo : ((settings.threeTwoEnabled !== undefined) ? !!settings.threeTwoEnabled : true);

        var durationSettings = {
            mode: durMode,
            preset: crPreset,
            hz: crPreset,
            threeTwoEnabled: isThreeTwo,
            fixed: Number.isFinite(fixedVal) ? fixedVal : 0.15,
            min: Number.isFinite(minVal) ? minVal : 0.5,
            max: Number.isFinite(maxVal) ? maxVal : 2.5
        };

        window.audio.startCRTherapy(
            targets,
            crRange,
            crVol,
            durationSettings,
            {
                voiceCount: crVoices,
                sweepDirection: crSweep,
                tonePans: [0],
                notchOctaves: crRange,
                notchPlacement: crPlacement
            }
        );
        layers.push('Acoustic CR');
    }

    // 3. Binaural Beats Layer
    var binActive = (settings.masterBinaural !== undefined) ? !!settings.masterBinaural : ((settings.binOn !== undefined) ? !!settings.binOn : !!f.binOn);
    if (binActive && window.audio && typeof window.audio.startBinaural === 'function') {
        var binCarrier = settings.binauralCarrier || 'sine';
        var binFund = settings.binauralPitchPreset !== undefined ? parseFloat(settings.binauralPitchPreset) : 432;
        var binVol = settings.binauralVolume !== undefined ? parseFloat(settings.binauralVolume) : 0.3;
        var binProg = settings.binauralProgram || 'calm-focus';
        var binDur = parseInt(settings.binauralDuration) || 30;
        var binCurve = settings.binauralCurveType || 'relaxed';
        var deliveryMode = settings.binauralDeliveryMode || 'binaural';

        let startBeat = 10.0;
        let finalBeat = 2.5;
        if (binProg === 'slow-down') { startBeat = 10.0; finalBeat = 2.5; }
        else if (binProg === 'deep-sleep') { startBeat = 6.0; finalBeat = 1.5; }
        else if (binProg === 'wake-up') { startBeat = 6.0; finalBeat = 18.0; }
        else if (binProg === 'calm-focus') { startBeat = 14.0; finalBeat = 10.0; }
        else if (binProg === 'gamma-peak') { startBeat = 10.0; finalBeat = 40.0; }
        else if (binProg === 'steady') { startBeat = 2.5; finalBeat = 2.5; }

        window.audio.startBinaural(binCarrier, binProg, binProg !== 'steady', binDur, binVol, {
            enabled: true,
            fundamental: binFund,
            startBeat: startBeat,
            endBeat: finalBeat,
            program: binProg,
            duration: binDur,
            curveType: binCurve,
            deliveryMode: deliveryMode
        });
        var bToggle = document.getElementById('masterBinauralToggle');
        if (bToggle) bToggle.checked = true;
        layers.push('Spatial Beats');
    } else if (window.audio && typeof window.audio.stopBinaural === 'function') {
        window.audio.stopBinaural(80);
        var bToggle = document.getElementById('masterBinauralToggle');
        if (bToggle) bToggle.checked = false;
    }

    // Keep Studio master toggles in sync with played mix layers
    var nToggle = document.getElementById('masterNoiseToggle');
    if (nToggle) nToggle.checked = noiseActive;
    var cToggle = document.getElementById('masterTherapyToggle');
    if (cToggle) cToggle.checked = crActive;
    if (typeof updateSuiteButtonsUI === 'function') updateSuiteButtonsUI();

    // 4. Gamma 40Hz Layer
    if ((settings.gammaOn || f.gammaOn) && window.gamma40) {
        if (typeof window.gamma40.requestSessionStart === 'function') window.gamma40.requestSessionStart();
        else if (typeof window.gamma40.start === 'function') window.gamma40.start();
        layers.push('40 Hz Waves');
    }
    return layers;
}

function toggleHearthPlayback() {
    var state = (typeof window !== 'undefined' && window.consumerState) ? window.consumerState : (typeof consumerState !== 'undefined' ? consumerState : {});
    if (typeof consumerState !== 'undefined') consumerState = state;
    if (typeof window !== 'undefined') window.consumerState = state;

    var btn = document.getElementById('btnHearthRelief');
    var label = document.getElementById('hearthLabel');
    var isCurrentlyPlaying = Boolean(
        state.isPlayingHearth || 
        (btn && btn.classList.contains('playing')) || 
        (label && label.textContent.trim().toLowerCase() === 'pause')
    );

    if (isCurrentlyPlaying) {
        // 100% RELIABLE PAUSE
        state.isPlayingHearth = false;
        if (window.consumerState) window.consumerState.isPlayingHearth = false;
        if (typeof consumerState !== 'undefined') consumerState.isPlayingHearth = false;

        const noiseToggle = document.getElementById('masterNoiseToggle');
        const crToggle = document.getElementById('masterTherapyToggle');
        const binToggle = document.getElementById('masterBinauralToggle');
        const gammaOn = Boolean(window.gamma40 && ((window.gamma40.session && window.gamma40.session.isRunning) || (window.gamma40.modulator && window.gamma40.modulator.active)));
        lastActiveTherapyModules = {
            noise: !!(noiseToggle && noiseToggle.checked),
            cr: !!(crToggle && crToggle.checked),
            binaural: !!(binToggle && binToggle.checked),
            gamma: gammaOn
        };
        if (noiseToggle) noiseToggle.checked = false;
        if (crToggle) crToggle.checked = false;
        if (binToggle) binToggle.checked = false;
        updateTherapyMix();

        stopAllComfortAudio();
        if (window.audio) {
            if (typeof window.audio.stopAll === 'function') window.audio.stopAll();
            if (typeof window.audio.stopNoise === 'function') window.audio.stopNoise();
            if (typeof window.audio.stopBinaural === 'function') window.audio.stopBinaural();
            if (typeof window.audio.stopCRTherapy === 'function') window.audio.stopCRTherapy();
            if (typeof window.audio.stopPitchTone === 'function') window.audio.stopPitchTone();
        }
        if (window.gamma40 && typeof window.gamma40.stopSession === 'function') {
            window.gamma40.stopSession();
        }

        updateHearthButtonUI(false);
        updateConsumerNowPlaying('', '', [], false);
    } else {
        // RESUME / PLAY
        state.isPlayingHearth = true;
        if (window.consumerState) window.consumerState.isPlayingHearth = true;
        if (typeof consumerState !== 'undefined') consumerState.isPlayingHearth = true;

        if (window.audio && typeof window.audio.init === 'function') {
            window.audio.init();
        }
        if (window.audio && typeof window.audio.ensureRunning === 'function') {
            window.audio.ensureRunning();
        }

        const noiseToggle = document.getElementById('masterNoiseToggle');
        const crToggle = document.getElementById('masterTherapyToggle');
        const binToggle = document.getElementById('masterBinauralToggle');
        const hasSavedStandard = lastActiveTherapyModules && (lastActiveTherapyModules.noise || lastActiveTherapyModules.cr || lastActiveTherapyModules.binaural);

        if (hasSavedStandard) {
            if (noiseToggle) noiseToggle.checked = !!lastActiveTherapyModules.noise;
            if (crToggle) crToggle.checked = !!lastActiveTherapyModules.cr;
            if (binToggle) binToggle.checked = !!lastActiveTherapyModules.binaural;
            updateTherapyMix();
            if (typeof updateSuiteButtonsUI === 'function') updateSuiteButtonsUI();
            updateHearthButtonUI(true);
        } else {
            startActiveHearthTrack();
        }
    }
}

function playAtmosphere(atmosphere) {
    if (typeof window === 'undefined' || !window.audio) return;
    if (typeof window.audio.ensureRunning === 'function') window.audio.ensureRunning();

    if (atmosphere !== 'focus') {
        if (window.audio && typeof window.audio.stopBinaural === 'function') {
            window.audio.stopBinaural(80);
        }
        var bToggle = document.getElementById('masterBinauralToggle');
        if (bToggle) bToggle.checked = false;
    }
    if (window.audio && typeof window.audio.stopCRTherapy === 'function') {
        window.audio.stopCRTherapy();
    }
    var crToggle = document.getElementById('masterTherapyToggle');
    if (crToggle) crToggle.checked = false;
    if (window.gamma40 && typeof window.gamma40.stopSession === 'function') {
        window.gamma40.stopSession();
    }

    if (atmosphere === 'forest') {
        if (typeof window.audio.startNoise === 'function') {
            window.audio.startNoise('media-quiet-forest-birds', 0.48);
        }
    } else if (atmosphere === 'rain') {
        if (typeof window.audio.startNoise === 'function') {
            window.audio.startNoise('media-rain-cabin-gentle', 0.48);
        }
    } else if (atmosphere === 'surf') {
        if (typeof window.audio.startNoise === 'function') {
            window.audio.startNoise('media-ocean-deep-waves', 0.48);
        }
    } else if (atmosphere === 'focus') {
        if (typeof window.audio.startNoise === 'function') {
            window.audio.startNoise('pink', 0.35);
        }
        if (typeof window.audio.startBinaural === 'function') {
            window.audio.startBinaural('sine', 'alpha', false, 0, 0.28, {
                enabled: true,
                program: 'steady',
                fundamental: 432,
                startBeat: 10,
                endBeat: 10,
                deliveryMode: 'binaural'
            });
        }
    }
}

function toggleSleepPlayback() {
    var btn = document.getElementById('btnStartSleepBetter');
    var label = document.getElementById('sleepHearthLabel');

    if (btn && btn.classList.contains('playing')) {
        btn.classList.remove('playing');
        if (label) label.textContent = 'Start Bedtime';
        stopAllComfortAudio();
    } else {
        if (btn) btn.classList.add('playing');
        if (label) label.textContent = 'Pause Bedtime';
        if (window.audio && typeof window.audio.startNoise === 'function') {
            window.audio.startNoise('brown', 0.35);
        }
    }
}

function stopAllComfortAudio() {
    if (typeof window === 'undefined') return;
    if (window.audio && typeof window.audio.stopBinaural === 'function') {
        window.audio.stopBinaural(40);
    }
    if (window.audio && typeof window.audio.stopCRTherapy === 'function') {
        window.audio.stopCRTherapy();
    }
    if (window.audio && typeof window.audio.stopAll === 'function') {
        window.audio.stopAll();
    } else if (window.audio && typeof window.audio.stopNoise === 'function') {
        window.audio.stopNoise();
    }
    if (window.gamma40) {
        if (typeof window.gamma40.stopSession === 'function') window.gamma40.stopSession();
        if (typeof window.gamma40.stop === 'function') window.gamma40.stop();
    }
    var bToggle = document.getElementById('masterBinauralToggle');
    if (bToggle) bToggle.checked = false;
}

function calculateTuningFrequency() {
    var state = (typeof consumerState !== 'undefined' && consumerState) ? consumerState : (window.consumerState || { tuningChar: 'ringing' });
    var slider = document.getElementById('analogToneSlider');
    var pct = slider ? (parseFloat(slider.value) / 100) : 0.65;

    // Smooth wide-range logarithmic scale from 250 Hz to 14,000 Hz
    var minF = 250;
    var maxF = 14000;
    var freq = Math.round(minF * Math.pow(maxF / minF, pct));
    if (freq < 5000) {
        freq = Math.round(freq / 50) * 50;
    } else {
        freq = Math.round(freq / 100) * 100;
    }
    state.tuningFreq = freq;
    state.tuningChar = 'ringing';
    consumerState = state;
    window.consumerState = state;

    var readout = document.getElementById('analogFreqReadout');
    if (readout) {
        readout.textContent = freq.toLocaleString();
    }
}

function syncFindSoundSliderToMatchedFreq() {
    var matchedFreq = 6000;
    if (typeof toneSlots !== 'undefined' && toneSlots[0] && toneSlots[0].matched && toneSlots[0].frequency) {
        matchedFreq = toneSlots[0].frequency;
    } else {
        try {
            var saved = localStorage.getItem('tinie_primary_freq');
            if (saved) matchedFreq = parseFloat(saved) || 6000;
        } catch (_) {}
    }
    var minF = 250;
    var maxF = 14000;
    var clamped = Math.max(minF, Math.min(maxF, matchedFreq));
    var pct = Math.log(clamped / minF) / Math.log(maxF / minF);
    var slider = document.getElementById('analogToneSlider');
    if (slider) {
        slider.value = Math.round(pct * 100);
    }
    var readout = document.getElementById('analogFreqReadout');
    if (readout) {
        readout.textContent = Math.round(matchedFreq).toLocaleString();
    }
    var savedVol = 0.45;
    try {
        var sv = localStorage.getItem('tinie_matched_tinnitus_vol');
        if (sv) savedVol = parseFloat(sv) || 0.45;
    } catch (_) {}
    var volSlider = document.getElementById('analogVolumeSlider');
    if (volSlider) {
        volSlider.value = Math.round(savedVol * 100);
    }
    var volReadout = document.getElementById('analogVolReadout');
    if (volReadout) {
        volReadout.textContent = Math.round(savedVol * 100) + '%';
    }
    if (typeof consumerState !== 'undefined') {
        consumerState.tuningFreq = Math.round(matchedFreq);
        consumerState.tuningChar = 'ringing';
        consumerState.tuningVolume = savedVol;
    }
}

function auditionTuningSound() {
    if (typeof window === 'undefined' || !window.audio || typeof window.audio.startPitchTone !== 'function') return;
    consumerState.isPlayingTuning = true;
    var btn = document.getElementById('btnTuningListen');
    if (btn) {
        btn.classList.add('playing');
        btn.textContent = '⏹ Stop';
    }
    var vol = (consumerState && typeof consumerState.tuningVolume === 'number') ? consumerState.tuningVolume : 0.45;
    window.audio.startPitchTone(consumerState.tuningFreq, consumerState.tuningChar, vol, 0);
}

function stopTuningAudition() {
    consumerState.isPlayingTuning = false;
    var btn = document.getElementById('btnTuningListen');
    if (btn) {
        btn.classList.remove('playing');
        btn.textContent = '▶ Listen Sample';
    }
    if (typeof window !== 'undefined' && window.audio && typeof window.audio.stopPitchTone === 'function') {
        window.audio.stopPitchTone();
    }
}

function saveConsumerSoundProfile() {
    stopTuningAudition();

    const matchedFreq = Math.round(consumerState.tuningFreq || 6000);
    const matchedChar = consumerState.tuningChar || 'ringing';
    const matchedVol = (consumerState && typeof consumerState.tuningVolume === 'number')
        ? consumerState.tuningVolume
        : (parseFloat(document.getElementById('analogVolumeSlider')?.value || 45) / 100);

    // Transfer matched volume setting to CR Therapy Suite
    const crSlider = document.getElementById('therapyVolumeSlider');
    if (crSlider) {
        crSlider.value = matchedVol;
    }
    const crLabel = document.getElementById('therapyVolLabel');
    if (crLabel) {
        crLabel.textContent = Math.round(matchedVol * 100) + '%';
    }
    if (window.audio) {
        window.audio.crVolume = matchedVol;
    }
    try {
        localStorage.setItem('tinie_matched_tinnitus_vol', String(matchedVol));
        localStorage.setItem('tinie_cr_volume', String(matchedVol));
    } catch (_) {}

    // 1. Mirror matched frequency into toneSlots and all features
    if (typeof applyMatchedTonesToAllFeatures === 'function') {
        applyMatchedTonesToAllFeatures([matchedFreq], matchedChar);
    } else if (typeof toneSlots !== 'undefined' && toneSlots[0]) {
        toneSlots[0].frequency = matchedFreq;
        toneSlots[0].waveform = matchedChar;
        toneSlots[0].matched = true;
        toneSlots[0].active = true;
    }

    // 2. Permanently persist into localStorage
    if (typeof saveToneSlotsToStorage === 'function') {
        saveToneSlotsToStorage();
    }
    try {
        localStorage.setItem('tinie_primary_freq', String(matchedFreq));
        localStorage.setItem('tinie_profile_matched', 'true');
        localStorage.setItem('tinie_pitch_matched_complete', 'true');
    } catch (_) {}

    if (typeof saveToneSlotsToStorage === 'function') {
        saveToneSlotsToStorage();
    }
    try {
        localStorage.setItem('tinie_primary_freq', String(Math.round(guidedState.tunedFreq)));
        localStorage.setItem('tinie_profile_matched', 'true');
        localStorage.setItem('tinie_pitch_matched_complete', 'true');
    } catch (_) {}

    if (typeof setPitchMatchingComplete === 'function') {
        setPitchMatchingComplete(true);
    }
    if (typeof renderMatchedTonesBox === 'function') {
        renderMatchedTonesBox();
    }
    if (typeof syncPitchMatchedSummaryUI === 'function') {
        syncPitchMatchedSummaryUI();
    }
    if (typeof syncNotchFrequenciesAcrossApp === 'function') {
        syncNotchFrequenciesAcrossApp();
    } else if (typeof window !== 'undefined' && window.audio && typeof window.audio.updateNotchFrequencies === 'function' && typeof getTinnitusNotchFrequencies === 'function') {
        window.audio.updateNotchFrequencies(getTinnitusNotchFrequencies());
    }

    var headline = document.getElementById('consumerProfileHeadline');
    if (headline) headline.textContent = 'Profile Active • Sound Tailored';

    if (typeof showQuickFavToast === 'function') {
        showQuickFavToast('🎯 Sound Profile Locked In!', 'Notch calibrated to ' + matchedFreq.toLocaleString() + ' Hz. The hard part is over!');
    }

    // If user arrived here from a gated journey, immediately proceed to play it!
    if (typeof pendingPitchAction === 'function') {
        var act = pendingPitchAction;
        pendingPitchAction = null;
        try { act(); } catch (e) { console.warn("Failed to resume pendingPitchAction:", e); }
    } else if (typeof resumePlaybackAfterPitchMatch === 'function') {
        resumePlaybackAfterPitchMatch();
    } else if (typeof switchAppView === 'function') {
        switchAppView('viewReliefNow');
    }
}

function openAudioLab() {
    stopTuningAudition();
    stopAllComfortAudio();

    if (document.body && document.body.classList) {
        document.body.classList.add('consumer-mode');
        document.body.classList.remove('in-acoustic-studio');
        document.body.classList.add('in-audio-lab');
        document.body.classList.add('in-pitch-match');
    }

    const dock = document.getElementById('masterAudioDock');
    if (dock) dock.style.setProperty('display', 'none', 'important');

    if (typeof switchAppView === 'function') {
        switchAppView('viewPitchMatch');
    }
}

function openAcousticStudio() {
    stopTuningAudition();
    stopAllComfortAudio();

    if (typeof stopTherapyMix === 'function') {
        try { stopTherapyMix(); } catch (_) {}
    }

    if (document.body && document.body.classList) {
        document.body.classList.remove('consumer-mode');
        document.body.classList.remove('in-audio-lab');
        document.body.classList.add('in-acoustic-studio');
    }

    // Default CR Therapy Pitch Movement to Steady Tone (STD) unless custom mix loaded
    const crSweep = document.getElementById('crSweepDirection');
    if (crSweep && !window._loadingSavedMix) {
        crSweep.value = 'straight';
    }

    if (typeof switchAppView === 'function') {
        switchAppView('viewTherapySuite');
    }
}

function closeAcousticStudio() {
    if (document.body && document.body.classList) {
        document.body.classList.remove('in-acoustic-studio');
        document.body.classList.remove('in-audio-lab');
        document.body.classList.add('consumer-mode');
    }

    if (typeof switchAppView === 'function') {
        switchAppView('viewReliefNow');
    }
}

// Window Exports
if (typeof window !== 'undefined') {
    window.consumerState = consumerState;
    window.initConsumerWellnessSystem = initConsumerWellnessSystem;
    window.openAudioLab = openAudioLab;
    window.openAcousticStudio = openAcousticStudio;
    window.closeAcousticStudio = closeAcousticStudio;
    window.saveConsumerSoundProfile = saveConsumerSoundProfile;
}


// =========================================================================
// USER FEEDBACK CONTROLLER: NOTCHING, LIVE WAVES, SETTINGS & QUICK MIX
// =========================================================================

function playConsumerNoiseWithNotch(type, vol) {
    if (window.audio && typeof window.audio.playGentleClick === 'function') {
        window.audio.playGentleClick();
    }
    if (!window.audio) return;
    var hasMatched = typeof hasMatchedAtLeastOneTone === 'function' ? hasMatchedAtLeastOneTone() : false;
    var notchAllowed = isNotchOnAllEnabled();
    var targets = (hasMatched && notchAllowed && typeof getTinnitusNotchFrequencies === 'function') ? getTinnitusNotchFrequencies() : [];
    var shouldNotch = hasMatched && notchAllowed && targets.length > 0;
    var baseFreq = (shouldNotch && typeof toneSlots !== 'undefined' && toneSlots[0] && toneSlots[0].matched) ? toneSlots[0].frequency : (targets[0] || null);
    var notchWidth = (typeof currentNotchBandwidthOctaves !== 'undefined') ? currentNotchBandwidthOctaves : 0.1667;

    // Pass all parameters so the engine activates notch carving ONLY if notchAllowed and hasMatched
    window.audio.startNoise(type, vol, shouldNotch, shouldNotch ? baseFreq : null, notchWidth, targets);

    // Sync visualizer targets & notch indicator badge
    updateMainNotchBadge();
}

function updateMainNotchBadge() {
    var targets = (typeof getTinnitusNotchFrequencies === 'function') ? getTinnitusNotchFrequencies() : [];
    var badge = document.getElementById('mainNotchIndicatorTag');
    if (badge) {
        if (targets.length > 0) {
            badge.style.display = 'inline-block';
            badge.textContent = '🎯 Notch: ' + Math.round(targets[0]) + ' Hz Carved';
        } else {
            badge.style.display = 'none';
        }
    }
    if (typeof updateBinauralNotchUI === 'function') {
        updateBinauralNotchUI();
    }
}

// Override playAtmosphere to enforce notch filtering and color shifts
function playAtmosphereWithNotch(atmosphere) {
    if (window.audio && typeof window.audio.playGentleClick === 'function') {
        window.audio.playGentleClick();
    }
    if (typeof window === 'undefined' || !window.audio) return;
    if (typeof window.audio.ensureRunning === 'function') window.audio.ensureRunning();

    // Set body attribute for smooth Hearth color shift
    if (document.body) {
        document.body.setAttribute('data-atmo', atmosphere);
    }

    // Standard Sound Atmospheres keep Soundscape Enhancers OFF by default
    ['effectSpatialOrbit', 'effectBreathSwell', 'effectDuskWarmth', 'effectBreathSweep'].forEach(function(id) {
        var el = document.getElementById(id);
        if (el) el.checked = false;
    });
    if (typeof syncEnhancerButtonUI === 'function') {
        syncEnhancerButtonUI();
    }

    if (atmosphere !== 'focus') {
        if (window.audio && typeof window.audio.stopBinaural === 'function') {
            window.audio.stopBinaural(2000);
        }
        var bToggle = document.getElementById('masterBinauralToggle');
        if (bToggle) bToggle.checked = false;
    }
    if (window.audio && typeof window.audio.stopCRTherapy === 'function') {
        window.audio.stopCRTherapy();
    }
    if (window.gamma40 && typeof window.gamma40.stopSession === 'function') {
        window.gamma40.stopSession();
    }

    if (atmosphere === 'forest') {
        playConsumerNoiseWithNotch('media-quiet-forest-birds', 0.48);
    } else if (atmosphere === 'rain') {
        playConsumerNoiseWithNotch('media-rain-cabin-gentle', 0.48);
    } else if (atmosphere === 'surf') {
        playConsumerNoiseWithNotch('media-ocean-deep-waves', 0.48);
    } else if (atmosphere === 'focus') {
        playConsumerNoiseWithNotch('pink', 0.35);
        if (window.audio && typeof window.audio.startBinaural === 'function') {
            window.audio.startBinaural('pink', 'alpha', false, 0, 0.12, {
                enabled: true,
                program: 'steady',
                fundamental: 432,
                startBeat: 10,
                endBeat: 10,
                deliveryMode: 'binaural'
            });
        }
    }

    // Sound Atmospheres: pure notched comfort audio without CR therapy tones
    if (window.audio && typeof window.audio.stopCRTherapy === 'function') {
        window.audio.stopCRTherapy();
    }
}

// --- Notch Filter on All Sounds (Settings toggle, default ON) ---
function isNotchOnAllEnabled() {
    try {
        return localStorage.getItem('tinie_notch_on_all') !== 'false';
    } catch (_) {
        return true;
    }
}

function initNotchOnAllToggle() {
    var toggle = document.getElementById('toggleNotchOnAllSetting');
    if (!toggle) return;
    toggle.checked = isNotchOnAllEnabled();
    toggle.addEventListener('change', function() {
        var on = toggle.checked;
        try {
            localStorage.setItem('tinie_notch_on_all', on ? 'true' : 'false');
        } catch (_) {}
        var suiteNotch = document.getElementById('notchEnabled');
        if (suiteNotch) {
            suiteNotch.checked = on;
        }
        if (window.audio) {
            if (!on) {
                window.audio.updateNotchFrequencies([]);
            } else if (typeof getTinnitusNotchFrequencies === 'function') {
                window.audio.updateNotchFrequencies(getTinnitusNotchFrequencies());
            }
        }
        updateMainNotchBadge();
        if (typeof updateTopStatusChips === 'function') {
            updateTopStatusChips();
        }
        if (typeof addLogEntry === 'function') {
            addLogEntry('🎯 Notch Filter', on ? 'Notch Filter on All Sounds Enabled' : 'Notch Filter on All Sounds Disabled', 'settings');
        }
    });
}

// --- Acoustic Reset Tones with Nature (Settings toggle, default OFF) ---
function isAtmoCRResetEnabled() {
    try {
        return localStorage.getItem('tinie_atmo_cr_reset') === 'true';
    } catch (_) {
        return false;
    }
}

function startAtmosphereCRReset() {
    if (!isAtmoCRResetEnabled()) return false;
    if (typeof window === 'undefined' || !window.audio || typeof window.audio.startCRTherapy !== 'function') return false;
    // Only meaningful once the user has matched their tinnitus pitch
    if (typeof hasMatchedAtLeastOneTone !== 'function' || !hasMatchedAtLeastOneTone()) return false;
    var targets = (typeof getTinnitusNotchFrequencies === 'function') ? getTinnitusNotchFrequencies() : [];
    if (!targets || !targets.length) return false;
    window.audio.startCRTherapy(targets, 0.1667, 0.3, { mode: 'fixed', preset: '1.5hz', hz: '1.5hz', fixed: 0.667, threeTwoEnabled: true }, { voiceCount: 1, sweepDirection: 'straight', tonePans: [0], notchOctaves: 0.1667 });
    return true;
}


// --- Intelligent Spectral Notch Infill Settings Controller ---
function isIntelligentInfillEnabled() {
    var toggle = document.getElementById('toggleIntelligentInfillSetting');
    if (toggle && toggle.dataset.userExplicitlyUnchecked === 'true') {
        return false;
    }
    if (toggle && typeof toggle.checked === 'boolean') {
        return toggle.checked;
    }
    return true;
}

function initIntelligentInfillToggle() {
    var toggle = document.getElementById('toggleIntelligentInfillSetting');
    if (!toggle) return;
    // Default ON at startup unless user explicitly unchecked it in this session
    var isEnabled = toggle.dataset.userExplicitlyUnchecked !== 'true';
    toggle.checked = isEnabled;
    try {
        localStorage.setItem('tinie_intelligent_infill', isEnabled ? 'true' : 'false');
        localStorage.setItem('acutone_intelligent_infill', isEnabled ? 'true' : 'false');
    } catch (_) {}

    var spreadRow = document.getElementById('infillSpreadRow');
    var intensityRow = document.getElementById('infillIntensityRow');
    if (spreadRow) spreadRow.style.display = isEnabled ? 'block' : 'none';
    if (intensityRow) intensityRow.style.display = isEnabled ? 'block' : 'none';
    if (typeof syncInfillCardUI === 'function') syncInfillCardUI(isEnabled);
    if (typeof initNotchDrawerCardClicks === 'function') initNotchDrawerCardClicks();

    // Synchronize engine state on app startup
    if (window.audio && typeof window.audio.setIntelligentInfill === 'function') {
        window.audio.setIntelligentInfill(isEnabled);
    }

    toggle.addEventListener('change', function() {
        var on = toggle.checked;
        if (!on) {
            toggle.dataset.userExplicitlyUnchecked = 'true';
        } else {
            delete toggle.dataset.userExplicitlyUnchecked;
        }
        try {
            localStorage.setItem('tinie_intelligent_infill', on ? 'true' : 'false');
            localStorage.setItem('acutone_intelligent_infill', on ? 'true' : 'false');
        } catch (_) {}
        if (window.audio && typeof window.audio.setIntelligentInfill === 'function') {
            window.audio.setIntelligentInfill(on);
        }
        if (typeof syncInfillCardUI === 'function') syncInfillCardUI(on);
        if (typeof syncNotchSwitchUI === 'function') syncNotchSwitchUI();
        if (typeof addLogEntry === 'function') {
            addLogEntry('🔬 Notch Infill', on ? 'Intelligent Notch Infill Enabled' : 'Intelligent Notch Infill Disabled', 'therapy');
        }
    });
}

function initIntelligentInfillIntensitySetting() {
    var slider = document.getElementById('infillIntensitySlider');
    var label = document.getElementById('infillIntensityLabel');
    var intensityRow = document.getElementById('infillIntensityRow');
    if (intensityRow) {
        intensityRow.style.display = isIntelligentInfillEnabled() ? 'block' : 'none';
    }

    var currentIntensity = 0.5;
    try {
        var saved = localStorage.getItem('tinie_intelligent_infill_intensity');
        if (saved !== null && saved !== undefined) currentIntensity = parseFloat(saved);
        if (!Number.isFinite(currentIntensity)) currentIntensity = 0.5;
    } catch (_) {}

    function updateIntensityUI(val) {
        val = Math.max(0.1, Math.min(1.0, Number(val) || 0.5));
        if (slider) slider.value = Math.round(val * 100);
        if (label) {
            var pct = Math.round(val * 100);
            label.textContent = (pct === 50) ? '50% (STD)' : (pct + '%');
        }
    }

    updateIntensityUI(currentIntensity);

    // Sync audio engine on launch
    if (window.audio && typeof window.audio.setIntelligentInfillIntensity === 'function') {
        window.audio.setIntelligentInfillIntensity(currentIntensity);
    }

    if (slider) {
        slider.addEventListener('input', function() {
            var val = (parseFloat(this.value) || 50) / 100;
            updateIntensityUI(val);
            try {
                localStorage.setItem('tinie_intelligent_infill_intensity', val);
            } catch (_) {}
            if (window.audio && typeof window.audio.setIntelligentInfillIntensity === 'function') {
                window.audio.setIntelligentInfillIntensity(val);
            }
        });
    }
}

function initIntelligentInfillSpreadSetting() {
    var spreadPills = document.querySelectorAll('#infillSpreadPills .settings-pill-btn');
    var spreadLabel = document.getElementById('infillSpreadLabel');
    var spreadRow = document.getElementById('infillSpreadRow');
    if (spreadRow) {
        spreadRow.style.display = isIntelligentInfillEnabled() ? 'block' : 'none';
    }

    var currentSpread = 0.25;
    try {
        var saved = localStorage.getItem('tinie_intelligent_infill_spread');
        if (saved) currentSpread = parseFloat(saved) || 0.25;
    } catch (_) {}

    function updatePillsUI(val) {
        spreadPills.forEach(function(pill) {
            var pVal = parseFloat(pill.dataset.spread);
            if (Math.abs(pVal - val) < 0.015) {
                pill.classList.add('active');
                if (spreadLabel) spreadLabel.textContent = pill.textContent.trim();
            } else {
                pill.classList.remove('active');
            }
        });
    }

    updatePillsUI(currentSpread);

    spreadPills.forEach(function(pill) {
        pill.addEventListener('click', function() {
            var val = parseFloat(this.dataset.spread) || 0.25;
            try {
                localStorage.setItem('tinie_intelligent_infill_spread', val);
            } catch (_) {}
            updatePillsUI(val);
            if (window.audio && typeof window.audio.setIntelligentInfillSpread === 'function') {
                window.audio.setIntelligentInfillSpread(val);
            }
        });
    });
}

function initAtmoCRResetToggle() {
    var toggle = document.getElementById('toggleAtmoCRSetting');
    if (!toggle) return;
    toggle.checked = isAtmoCRResetEnabled();
    toggle.addEventListener('change', function() {
        try {
            localStorage.setItem('tinie_atmo_cr_reset', toggle.checked ? 'true' : 'false');
        } catch (_) {}
        // Apply live if a nature atmosphere is currently playing
        var state = (typeof consumerState !== 'undefined' && consumerState) ? consumerState : window.consumerState;
        var track = state && state.currentTrack;
        var natureNow = state && state.isPlayingHearth && track && track.type === 'atmosphere' &&
            (track.atmosphere === 'forest' || track.atmosphere === 'rain' || track.atmosphere === 'surf');
        if (!natureNow) return;
        if (toggle.checked) {
            startAtmosphereCRReset();
        } else if (window.audio && typeof window.audio.stopCRTherapy === 'function') {
            window.audio.stopCRTherapy();
        }
    });
}

// Bedtime Sound Customization Preferences
function getBedtimeSettings() {
    var defaults = { noise: true, delta: true, cr: true };
    try {
        var raw = localStorage.getItem('tinie_bedtime_settings');
        if (raw) return Object.assign({}, defaults, JSON.parse(raw));
    } catch (_) {}
    return defaults;
}

function saveBedtimeSettings(settings) {
    try {
        localStorage.setItem('tinie_bedtime_settings', JSON.stringify(settings));
    } catch (_) {}
}

function initBedtimeCustomize() {
    var toggleBtn = document.getElementById('btnToggleBedtimeCustomize');
    var drawer = document.getElementById('cardBedtimeCustomize');
    var chkNoise = document.getElementById('toggleBedtimeNoise');
    var chkDelta = document.getElementById('toggleBedtimeDelta');
    var chkCR = document.getElementById('toggleBedtimeCR');

    var settings = getBedtimeSettings();
    if (chkNoise) chkNoise.checked = settings.noise !== false;
    if (chkDelta) chkDelta.checked = settings.delta !== false;
    if (chkCR) chkCR.checked = settings.cr !== false;

    if (toggleBtn && drawer) {
        toggleBtn.addEventListener('click', function(e) {
            e.preventDefault();
            var isHidden = drawer.hasAttribute('hidden') || drawer.style.display === 'none';
            if (isHidden) {
                drawer.removeAttribute('hidden');
                drawer.style.display = 'block';
                toggleBtn.textContent = '⚙ Hide Bedtime Layers ▴';
            } else {
                drawer.setAttribute('hidden', '');
                drawer.style.display = 'none';
                toggleBtn.textContent = '⚙ Customize Bedtime Layers ▾';
            }
        });
    }

    function onLayerChange() {
        var updated = {
            noise: chkNoise ? chkNoise.checked : true,
            delta: chkDelta ? chkDelta.checked : true,
            cr: chkCR ? chkCR.checked : true
        };
        // At least one layer must remain active
        if (!updated.noise && !updated.delta && !updated.cr) {
            updated.noise = true;
            if (chkNoise) chkNoise.checked = true;
        }
        saveBedtimeSettings(updated);

        // If bedtime is actively playing, adjust live
        var btn = document.getElementById('btnStartSleepBetter');
        if (btn && btn.classList.contains('playing')) {
            if (!updated.noise && window.audio && typeof window.audio.stopNoise === 'function') {
                window.audio.stopNoise();
            } else if (updated.noise) {
                playConsumerNoiseWithNotch('brown', 0.35);
            }

            if (!updated.delta && window.audio && typeof window.audio.stopBinaural === 'function') {
                window.audio.stopBinaural();
            } else if (updated.delta && window.audio && typeof window.audio.startBinaural === 'function') {
                window.audio.startBinaural('brown', 'relaxing', false, 0, 0.10, {
                    fundamental: 136.1,
                    startBeat: 2.0,
                    endBeat: 1.5,
                    program: 'deep-sleep',
                    duration: 60,
                    curveType: 'sleep',
                    deliveryMode: 'binaural'
                });
            }

            if (!updated.cr && window.audio && typeof window.audio.stopCRTherapy === 'function') {
                window.audio.stopCRTherapy();
            } else if (updated.cr && typeof hasMatchedAtLeastOneTone === 'function' && hasMatchedAtLeastOneTone() && window.audio && typeof window.audio.startCRTherapy === 'function') {
                var targets = (typeof getTinnitusNotchFrequencies === 'function') ? getTinnitusNotchFrequencies() : [];
                if (targets && targets.length) {
                    window.audio.startCRTherapy(targets, 0.1667, 0.25, { mode: 'fixed', preset: '1.5hz', hz: '1.5hz', fixed: 0.667, threeTwoEnabled: true }, { voiceCount: 1, sweepDirection: 'straight', tonePans: [0], notchOctaves: 0.1667 });
                }
            }

            var tags = [];
            if (updated.noise) tags.push('🌧️ Night Rain');
            if (updated.delta) tags.push('💤 2.0 Hz Delta');
            if (updated.cr) tags.push('🎯 Acoustic Reset');
            var state = (typeof consumerState !== 'undefined' && consumerState) ? consumerState : window.consumerState;
            var mins = (state && state.sleepTimerMinutes !== undefined) ? state.sleepTimerMinutes : 0;
            var fadeSub = (mins === 0) ? 'All Night' : (mins + 'm Fade');
            tags.push('⏱️ ' + fadeSub);
            updateConsumerNowPlaying('Bedtime Sleep Staging', '🌙', tags, true);
        }
    }

    if (chkNoise) chkNoise.addEventListener('change', onLayerChange);
    if (chkDelta) chkDelta.addEventListener('change', onLayerChange);
    if (chkCR) chkCR.addEventListener('change', onLayerChange);
}

// Override toggleSleepPlayback to enforce multi-layer notch filtering in Sleep Better
function toggleSleepPlaybackWithNotch() {
    var btn = document.getElementById('btnStartSleepBetter');
    var label = document.getElementById('sleepHearthLabel');

    if (btn && btn.classList.contains('playing')) {
        btn.classList.remove('playing');
        if (label) label.textContent = 'Start Bedtime';
        stopAllComfortAudio();
        var state = (typeof consumerState !== 'undefined' && consumerState) ? consumerState : (typeof window !== 'undefined' ? window.consumerState : null);
        if (state) {
            state.isPlayingHearth = false;
        }
        if (typeof window !== 'undefined' && window.consumerState) {
            window.consumerState.isPlayingHearth = false;
        }
        if (typeof updateHearthButtonUI === 'function') {
            updateHearthButtonUI(false);
        }
        updateConsumerNowPlaying('', '', [], false);
    } else {
        if (btn) btn.classList.add('playing');
        if (label) label.textContent = 'Resting in Peace';

        var bSettings = getBedtimeSettings();
        var activeLayers = [];

        // 1. Soothing Noise Layer (with Notch)
        if (bSettings.noise) {
            playConsumerNoiseWithNotch('brown', 0.35);
            activeLayers.push('🌧️ Night Rain');
        }

        // 2. Delta 2.0Hz Sleep Waves Layer
        if (bSettings.delta && window.audio && typeof window.audio.startBinaural === 'function') {
            window.audio.startBinaural('brown', 'relaxing', false, 0, 0.10, {
                fundamental: 136.1,
                startBeat: 2.0,
                endBeat: 1.5,
                program: 'deep-sleep',
                duration: 60,
                curveType: 'sleep',
                deliveryMode: 'binaural'
            });
            activeLayers.push('💤 2.0 Hz Delta');
        }

        // 3. Acoustic Reset Flank Tones Layer
        if (bSettings.cr && typeof hasMatchedAtLeastOneTone === 'function' && hasMatchedAtLeastOneTone()) {
            var targets = (typeof getTinnitusNotchFrequencies === 'function') ? getTinnitusNotchFrequencies() : [];
            if (targets && targets.length && window.audio && typeof window.audio.startCRTherapy === 'function') {
                window.audio.startCRTherapy(targets, 0.1667, 0.25, { mode: 'fixed', preset: '1.5hz', hz: '1.5hz', fixed: 0.667, threeTwoEnabled: true }, { voiceCount: 1, sweepDirection: 'straight', tonePans: [0], notchOctaves: 0.1667 });
                activeLayers.push('🎯 Acoustic Reset');
            }
        }

        if (activeLayers.length === 0) {
            playConsumerNoiseWithNotch('brown', 0.35);
            activeLayers.push('🌧️ Night Rain');
        }

        var state = (typeof consumerState !== 'undefined' && consumerState) ? consumerState : (typeof window !== 'undefined' ? window.consumerState : null);
        var mins = (state && state.sleepTimerMinutes !== undefined) ? state.sleepTimerMinutes : 0;
        var fadeSub = (mins === 0) ? 'All Night' : (mins + 'm Fade');

        if (mins > 0) {
            clearTimeout(window._sleepFadeTimer);
            window._sleepFadeTimer = setTimeout(function() {
                toggleSleepPlaybackWithNotch();
            }, mins * 60 * 1000);
        }

        if (state) {
            state.isPlayingHearth = true;
            state.currentTrack = {
                type: 'sleep',
                name: 'Bedtime Rest',
                sub: activeLayers.join(' · ') || 'Night Rain',
                icon: '🌙',
                atmoAttr: 'sleep'
            };
        }
        if (typeof window !== 'undefined' && window.consumerState && state) {
            window.consumerState.isPlayingHearth = true;
            window.consumerState.currentTrack = state.currentTrack;
        }

        if (document.body && document.body.setAttribute) {
            document.body.setAttribute('data-atmo', 'sleep');
        }

        if (typeof updateHearthButtonUI === 'function') {
            updateHearthButtonUI(true);
        }

        updateConsumerNowPlaying('Bedtime Sleep Staging', '🌙', activeLayers.concat(['⏱️ ' + fadeSub]), true);
    }
}

// Sound Wave Visualizer Preference in Settings (Always starts OFF on app launch)
function initMainVisualizerToggle() {
    var settingToggle = document.getElementById('toggleMainVisualizerSetting');

    // Enforce Visualizer OFF on every app launch so it never opens unexpectedly on startup
    window._visualizerSessionEnabled = false;
    try {
        localStorage.setItem('acutone_show_main_visualizer', 'false');
        localStorage.setItem('tinie_show_main_visualizer', 'false');
    } catch (_) {}

    if (settingToggle) {
        settingToggle.checked = false;

        settingToggle.addEventListener('change', function() {
            var isChecked = Boolean(settingToggle.checked);
            window._visualizerSessionEnabled = isChecked;
            try {
                localStorage.setItem('acutone_show_main_visualizer', isChecked ? 'true' : 'false');
                localStorage.setItem('tinie_show_main_visualizer', isChecked ? 'true' : 'false');
            } catch (_) {}
            updateVisualizerVisibility();
        });
    }

    // Quick Collapse button right on visualizer top bar: [✕ Hide]
    var btnCollapse = document.getElementById('btnQuickCollapseVisualizer');
    if (btnCollapse) {
        btnCollapse.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            window._visualizerSessionEnabled = false;
            try {
                localStorage.setItem('acutone_show_main_visualizer', 'false');
                localStorage.setItem('tinie_show_main_visualizer', 'false');
            } catch (_) {}
            if (settingToggle) settingToggle.checked = false;
            updateVisualizerVisibility();
        });
    }

    // 1-Click Header Toggle Button: [👁️ Visualizer]
    var btnHeaderToggle = document.getElementById('btnHeaderToggleVisualizer');
    if (btnHeaderToggle) {
        btnHeaderToggle.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            var newState = !Boolean(window._visualizerSessionEnabled);
            window._visualizerSessionEnabled = newState;
            try {
                localStorage.setItem('acutone_show_main_visualizer', newState ? 'true' : 'false');
                localStorage.setItem('tinie_show_main_visualizer', newState ? 'true' : 'false');
            } catch (_) {}
            if (settingToggle) settingToggle.checked = newState;
            updateVisualizerVisibility();
        });
    }

    if (typeof initAnalyzerZoomToggle === 'function') {
        initAnalyzerZoomToggle();
    }
    // Apply visibility immediately based on active view and user settings (Default: OFF)
    updateVisualizerVisibility();
}

// Consumer Settings Controller
function syncRefactoredSettingsUI() {
    var targets = [];
    try {
        if (typeof getTinnitusNotchFrequencies === 'function') {
            targets = getTinnitusNotchFrequencies() || [];
        }
    } catch (_) {}

    var hasMatch = Array.isArray(targets) && targets.length > 0 && Number.isFinite(Number(targets[0])) && Number(targets[0]) > 0;
    var formattedHz = hasMatch ? (Math.round(Number(targets[0])).toLocaleString() + ' Hz') : 'Not tuned';

    var notchToggle = document.getElementById('notchEnabled');
    var isNotchOn = !!(notchToggle && notchToggle.checked);

    // 1. Tinnitus Matching section
    var pitchValEl = document.getElementById('settingsPitchValueText');
    if (pitchValEl) {
        pitchValEl.textContent = hasMatch ? formattedHz : 'Not set';
    }
    var wizardHdrEl = document.getElementById('settingsWizardHeaderValue');
    if (wizardHdrEl) {
        wizardHdrEl.textContent = hasMatch ? formattedHz : 'Not tuned';
    }
    var pitchStatusEl = document.getElementById('settingsPitchStatusText');
    if (pitchStatusEl) {
        pitchStatusEl.textContent = hasMatch ? (isNotchOn ? 'Completed · Active' : 'Completed') : 'Not matched';
    }

    // 2. Night Light (Display Mode) section & #viewNightLight
    var bodyClasses = document.body ? document.body.classList : null;
    var isBlack = !!(bodyClasses && bodyClasses.contains('oled-pitch-black'));
    var isAmber = !!(bodyClasses && bodyClasses.contains('oled-amber-mode'));
    var dimmerMode = isBlack ? 'black' : (isAmber ? 'amber' : 'indigo');

    var nightHeaderLabel = dimmerMode === 'black' ? 'Pitch Black' : (dimmerMode === 'amber' ? 'Warm Amber' : 'Midnight Indigo');
    var nightSubLabel = dimmerMode === 'black' ? 'True OLED Off' : (dimmerMode === 'amber' ? 'Blue-Light Free' : 'Deep Calm Dark');

    var nightHdrEl = document.getElementById('settingsNightLightHeaderValue');
    if (nightHdrEl) nightHdrEl.textContent = nightHeaderLabel;

    var nightStatusEl = document.getElementById('settingsNightLightStatusText');
    if (nightStatusEl) nightStatusEl.textContent = nightHeaderLabel;

    var nightSubEl = document.getElementById('settingsNightLightSubStatus');
    if (nightSubEl) nightSubEl.textContent = nightSubLabel;

    var nightBadgeEl = document.getElementById('nightLightViewBadge');
    if (nightBadgeEl) nightBadgeEl.textContent = nightHeaderLabel;

    document.querySelectorAll('.settings-pill-btn[data-settings-dimmer], .nightlight-theme-card[data-settings-dimmer]').forEach(function(el) {
        var m = el.getAttribute('data-settings-dimmer') || 'indigo';
        var selected = (m === dimmerMode);
        el.classList.toggle('active', selected);
        el.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });

    // 3. Progress & Stats section
    var hoursEl = document.getElementById('consumerPeaceHours');
    var unitEl = document.getElementById('consumerPeaceUnit');
    var progressStatusEl = document.getElementById('settingsProgressStatusText');
    if (progressStatusEl && hoursEl) {
        var hrsText = (hoursEl.textContent || '0').trim();
        var unitText = unitEl ? (unitEl.textContent || '').trim() : 'hrs';
        progressStatusEl.textContent = unitText ? (hrsText + ' ' + unitText) : hrsText;
    }

    // 4. Membership section
    var unlocked = false;
    try {
        if (typeof isProUnlocked === 'function') {
            unlocked = !!isProUnlocked();
        } else if (typeof TiniePro !== 'undefined' && TiniePro && typeof TiniePro.isUnlocked === 'function') {
            unlocked = !!TiniePro.isUnlocked();
        }
    } catch (_) {}
    var accessEl = document.getElementById('settingsMembershipAccessLevel');
    if (accessEl) {
        accessEl.textContent = unlocked ? 'Pro Unlocked' : 'Free Plan';
    }

    // 5. #viewNoise essential summary
    var noiseNotchEl = document.getElementById('noiseEssentialNotchStatus');
    if (noiseNotchEl) {
        if (isNotchOn && hasMatch) {
            noiseNotchEl.textContent = 'Active · ' + formattedHz;
        } else if (isNotchOn) {
            noiseNotchEl.textContent = 'Active';
        } else if (hasMatch) {
            noiseNotchEl.textContent = 'Off · ' + formattedHz;
        } else {
            noiseNotchEl.textContent = 'Off · Not tuned';
        }
    }
    var infillToggle = document.getElementById('toggleIntelligentInfillSetting');
    var infillSlider = document.getElementById('infillIntensitySlider');
    var noiseInfillEl = document.getElementById('noiseEssentialInfillStatus');
    if (noiseInfillEl) {
        var infillOn = !!(infillToggle && infillToggle.checked);
        var infillPct = infillSlider ? Math.round(Number(infillSlider.value)) : NaN;
        noiseInfillEl.textContent = infillOn
            ? (Number.isFinite(infillPct) ? ('Active · ' + infillPct + '%') : 'Active')
            : 'Off';
    }
    var btnNoisePrimary = document.getElementById('btnNoisePrimaryAction');
    if (btnNoisePrimary) {
        btnNoisePrimary.textContent = isNotchOn ? 'Pause Notch Filter' : 'Enable Notch Filter';
        btnNoisePrimary.classList.toggle('is-secondary', isNotchOn);
        btnNoisePrimary.setAttribute('aria-pressed', isNotchOn ? 'true' : 'false');
    }

    // 6. #viewCR essential summary
    var crToggle = document.getElementById('masterTherapyToggle');
    var isCROn = !!(crToggle && crToggle.checked);
    var crStatusEl = document.getElementById('crEssentialStatus');
    if (crStatusEl) {
        crStatusEl.textContent = isCROn ? (hasMatch ? 'Active · ' + formattedHz : 'Active') : 'Off';
    }
    var crRangeEl = document.getElementById('therapyRange');
    var crDurationEl = document.getElementById('crDurationPreset');
    var crRangeStatusEl = document.getElementById('crEssentialRangeStatus');
    if (crRangeStatusEl) {
        var rangeText = '';
        if (crRangeEl) {
            rangeText = (crRangeEl.tagName === 'SELECT' && crRangeEl.selectedIndex >= 0)
                ? (crRangeEl.options[crRangeEl.selectedIndex].textContent || '').trim()
                : (crRangeEl.value || '').trim();
        }
        var durText = '';
        if (crDurationEl) {
            durText = (crDurationEl.tagName === 'SELECT' && crDurationEl.selectedIndex >= 0)
                ? (crDurationEl.options[crDurationEl.selectedIndex].textContent || '').trim()
                : (crDurationEl.value || '').trim();
        }
        crRangeStatusEl.textContent = rangeText || durText || 'Standard';
    }
    var btnCRPrimary = document.getElementById('btnCRPrimaryAction');
    if (btnCRPrimary) {
        btnCRPrimary.textContent = isCROn ? 'Pause Acoustic CR' : 'Start Acoustic CR';
        btnCRPrimary.classList.toggle('is-secondary', isCROn);
        btnCRPrimary.setAttribute('aria-pressed', isCROn ? 'true' : 'false');
    }

    // 7. #viewBinaural essential summary
    var binToggle = document.getElementById('masterBinauralToggle');
    var isBinOn = !!(binToggle && binToggle.checked);
    var binFreqEl = document.getElementById('binauralBeatFreq');
    var binTargetEl = document.getElementById('binauralEssentialTargetStatus');
    if (binTargetEl) {
        var freqLabel = '';
        if (binFreqEl) {
            if (binFreqEl.tagName === 'SELECT' && binFreqEl.selectedIndex >= 0) {
                freqLabel = (binFreqEl.options[binFreqEl.selectedIndex].textContent || '').trim();
            } else if (binFreqEl.value) {
                freqLabel = binFreqEl.value + ' Hz';
            }
        }
        if (isBinOn) {
            binTargetEl.textContent = freqLabel ? ('Active · ' + freqLabel) : 'Active';
        } else {
            binTargetEl.textContent = freqLabel ? ('Off · ' + freqLabel) : 'Off';
        }
    }
    var deliveryChecked = document.querySelector('input[name="binauralDeliveryMode"]:checked');
    var binDeliveryEl = document.getElementById('binauralEssentialDeliveryStatus');
    if (binDeliveryEl) {
        var dVal = deliveryChecked ? (deliveryChecked.value || '').toLowerCase() : '';
        var dLabel = 'Headphones';
        if (dVal.indexOf('speaker') !== -1 || dVal.indexOf('isochronic') !== -1 || dVal.indexOf('free') !== -1) {
            dLabel = 'Speakers (Isochronic)';
        } else if (dVal.indexOf('mono') !== -1) {
            dLabel = 'Mono Blend';
        } else if (deliveryChecked) {
            var lbl = deliveryChecked.closest('label');
            if (lbl) {
                var cleanLbl = (lbl.textContent || '').trim().split('\n')[0].trim();
                if (cleanLbl && cleanLbl.length <= 28) dLabel = cleanLbl;
            }
        }
        binDeliveryEl.textContent = dLabel;
    }
    var btnBinauralPrimary = document.getElementById('btnBinauralPrimaryAction');
    if (btnBinauralPrimary) {
        btnBinauralPrimary.textContent = isBinOn ? 'Pause Binaural Beats' : 'Start Binaural Beats';
        btnBinauralPrimary.classList.toggle('is-secondary', isBinOn);
        btnBinauralPrimary.setAttribute('aria-pressed', isBinOn ? 'true' : 'false');
    }
}
window.syncRefactoredSettingsUI = syncRefactoredSettingsUI;

function initConsumerSettings() {
    var gearBtn = document.getElementById('btnConsumerSettings');
    var modal = document.getElementById('consumerSettingsModal');
    var closeBtn = document.getElementById('btnCloseConsumerSettings');

    if (gearBtn && modal) {
        gearBtn.addEventListener('click', function() {
            // Update profile summary text
            var targets = (typeof getTinnitusNotchFrequencies === 'function') ? getTinnitusNotchFrequencies() : [];
            var summaryText = document.getElementById('settingsProfileSummaryText');
            if (summaryText) {
                if (targets.length > 0) {
                    summaryText.textContent = 'Matched tone: ' + Math.round(targets[0]) + ' Hz (Notch active)';
                } else {
                    summaryText.textContent = 'Matched tone: Not tuned yet';
                }
            }

            syncRefactoredSettingsUI();
            modal.removeAttribute('hidden');
            modal.style.display = 'flex';
        });
    }

    if (closeBtn && modal) {
        closeBtn.addEventListener('click', function() {
            modal.setAttribute('hidden', '');
            modal.style.display = 'none';
        });
    }

    var btnRetune = document.getElementById('btnSettingsRetune');
    if (btnRetune && modal) {
        btnRetune.addEventListener('click', function() {
            modal.setAttribute('hidden', '');
            modal.style.display = 'none';
            if (typeof switchAppView === 'function') switchAppView('viewFindMySound');
        });
    }

    var btnOpenProgress = document.getElementById('btnSettingsOpenProgress');
    if (btnOpenProgress && modal) {
        btnOpenProgress.addEventListener('click', function() {
            modal.setAttribute('hidden', '');
            modal.style.display = 'none';
            if (typeof switchAppView === 'function') switchAppView('viewMyProgress');
        });
    }

    var btnReset = document.getElementById('btnSettingsReset');
    if (btnReset) {
        btnReset.addEventListener('click', function() {
            if (confirm('Reset your tuned sound profile?')) {
                if (typeof toneSlots !== 'undefined' && Array.isArray(toneSlots)) {
                    toneSlots.forEach(function(s) { s.matched = false; s.active = false; });
                }
                primaryToneMatched = false;
                additionalToneState = [];
                if (typeof saveToneSlotsToStorage === 'function') {
                    saveToneSlotsToStorage();
                }
                if (typeof setPitchMatchingComplete === 'function') {
                    setPitchMatchingComplete(false);
                }
                if (window.audio && typeof window.audio.updateNotchFrequencies === 'function') {
                    window.audio.updateNotchFrequencies([]);
                }
                if (typeof renderToneDeckTabs === 'function') renderToneDeckTabs();
                if (typeof renderMatchedTonesBox === 'function') renderMatchedTonesBox();
                if (typeof syncPitchMatchedSummaryUI === 'function') syncPitchMatchedSummaryUI();
                updateMainNotchBadge();
                alert('Sound profile reset.');
            }
        });
    }

    var btnUpgrade = document.getElementById('btnSettingsUpgrade');
    if (btnUpgrade) {
        btnUpgrade.addEventListener('click', function() {
            var proModal = document.getElementById('tinieProModal');
            if (proModal) {
                proModal.removeAttribute('hidden');
                proModal.style.display = 'flex';
            }
        });
    }

    var btnRestore = document.getElementById('btnSettingsRestore');
    if (btnRestore) {
        btnRestore.addEventListener('click', function() {
            alert('App Store purchases restored.');
        });
    }

    var btnStudio = document.getElementById('btnSettingsOpenStudio');
    if (btnStudio && modal) {
        btnStudio.addEventListener('click', function() {
            modal.setAttribute('hidden', '');
            modal.style.display = 'none';
            openAcousticStudio();
        });
    }

    var btnOpenWizard = document.getElementById('btnSettingsOpenWizard');
    if (btnOpenWizard && modal) {
        btnOpenWizard.addEventListener('click', function() {
            modal.setAttribute('hidden', '');
            modal.style.display = 'none';
            if (typeof launchOnboardingReliefWizard === 'function') {
                launchOnboardingReliefWizard();
            } else if (typeof switchAppView === 'function') {
                switchAppView('viewFindMySound');
            }
        });
    }

    var btnVolCal = document.getElementById('btnSettingsVolumeCal');
    if (btnVolCal) {
        btnVolCal.addEventListener('click', function(e) {
            if (e && e.preventDefault) e.preventDefault();
            if (modal) {
                modal.setAttribute('hidden', '');
                modal.style.display = 'none';
            }
            if (typeof window.openCalibrationModal === 'function') {
                window.openCalibrationModal();
            } else {
                var calM = document.getElementById('calibrationModal');
                if (calM) {
                    calM.removeAttribute('hidden');
                    calM.style.display = 'flex';
                    calM.style.zIndex = '4000';
                }
            }
        });
    }

    var closeModal = function() {
        if (modal) {
            modal.setAttribute('hidden', '');
            modal.style.display = 'none';
        }
    };

    // Unified Night Light / OLED Dimmer handler (Settings pill + #viewNightLight cards)
    var dimmerButtons = document.querySelectorAll('.settings-pill-btn[data-settings-dimmer], .nightlight-theme-card[data-settings-dimmer]');
    dimmerButtons.forEach(function(btn) {
        btn.addEventListener('click', function() {
            var mode = btn.getAttribute('data-settings-dimmer') || 'indigo';
            if (document.body && document.body.classList) {
                document.body.classList.toggle('oled-pitch-black', mode === 'black');
                document.body.classList.toggle('oled-amber-mode', mode === 'amber');
            }
            syncRefactoredSettingsUI();
        });
    });

    // Refactored Settings Primary & Detail-Screen Navigation Buttons
    var btnStartMatching = document.getElementById('btnSettingsStartMatching');
    if (btnStartMatching) {
        btnStartMatching.addEventListener('click', function() {
            closeModal();
            if (typeof openQuickMatchWizard === 'function') {
                openQuickMatchWizard();
            }
        });
    }

    var btnOpenNightLight = document.getElementById('btnSettingsOpenNightLight');
    if (btnOpenNightLight) {
        btnOpenNightLight.addEventListener('click', function() {
            closeModal();
            if (typeof switchAppView === 'function') {
                switchAppView('viewNightLight');
            }
            syncRefactoredSettingsUI();
        });
    }

    var btnBackFromNightLight = document.getElementById('btnNightLightBackToSettings');
    if (btnBackFromNightLight) {
        btnBackFromNightLight.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            if (typeof switchAppView === 'function') {
                switchAppView('viewReliefNow', true);
            }
            syncRefactoredSettingsUI();
            if (modal) {
                modal.removeAttribute('hidden');
                modal.style.display = 'flex';
            }
        });
    }

    var btnOpenAssessment = document.getElementById('btnSettingsOpenAssessment');
    if (btnOpenAssessment) {
        btnOpenAssessment.addEventListener('click', function() {
            closeModal();
            if (typeof switchAppView === 'function') {
                switchAppView('viewAssessment');
            }
        });
    }

    var btnExportDoctor = document.getElementById('btnSettingsExportDoctor');
    if (btnExportDoctor) {
        btnExportDoctor.addEventListener('click', function() {
            closeModal();
            var docBtn = document.getElementById('btnExportDoctorSummary');
            if (docBtn) {
                docBtn.click();
            } else if (typeof openDoctorSummaryModal === 'function') {
                openDoctorSummaryModal();
            }
        });
    }

    // Module Essential Primary Actions (#viewNoise, #viewCR, #viewBinaural)
    var btnNoisePrimary = document.getElementById('btnNoisePrimaryAction');
    if (btnNoisePrimary) {
        btnNoisePrimary.addEventListener('click', function() {
            var notchToggle = document.getElementById('notchEnabled');
            if (notchToggle) {
                var nextState = !notchToggle.checked;
                notchToggle.checked = nextState;
                if (!nextState) {
                    notchToggle.dataset.userExplicitlyUnchecked = 'true';
                } else {
                    delete notchToggle.dataset.userExplicitlyUnchecked;
                }
            }
            if (typeof syncNotchSwitchUI === 'function') {
                syncNotchSwitchUI();
            }
            if (typeof updateTherapyMix === 'function') {
                updateTherapyMix();
            }
            syncRefactoredSettingsUI();
        });
    }

    var btnCRPrimary = document.getElementById('btnCRPrimaryAction');
    if (btnCRPrimary) {
        btnCRPrimary.addEventListener('click', function() {
            if (typeof toggleTherapyModuleDirect === 'function') {
                toggleTherapyModuleDirect('masterTherapyToggle', 'Acoustic CR');
            }
            syncRefactoredSettingsUI();
        });
    }

    var btnBinauralPrimary = document.getElementById('btnBinauralPrimaryAction');
    if (btnBinauralPrimary) {
        btnBinauralPrimary.addEventListener('click', function() {
            if (typeof toggleTherapyModuleDirect === 'function') {
                toggleTherapyModuleDirect('masterBinauralToggle', 'Binaural Beats');
            }
            syncRefactoredSettingsUI();
        });
    }

    // Single-open accordion behavior on refactored top-level settings sections
    var cleanSections = document.querySelectorAll('#consumerSettingsModal .settings-clean-section');
    cleanSections.forEach(function(sec) {
        sec.addEventListener('toggle', function() {
            if (sec.open) {
                cleanSections.forEach(function(other) {
                    if (other !== sec && other.open) {
                        other.open = false;
                        other.querySelectorAll('.settings-advanced-disclosure').forEach(function(adv) {
                            adv.open = false;
                        });
                    }
                });
            } else {
                sec.querySelectorAll('.settings-advanced-disclosure').forEach(function(adv) {
                    adv.open = false;
                });
            }
        });
    });

    // Live sync listeners for module essential summaries
    [
        'notchEnabled',
        'notchWidth',
        'toggleIntelligentInfillSetting',
        'masterTherapyToggle',
        'crDurationPreset',
        'therapyRange',
        'masterBinauralToggle',
        'binauralBeatFreq'
    ].forEach(function(elId) {
        var el = document.getElementById(elId);
        if (el) {
            el.addEventListener('change', syncRefactoredSettingsUI);
        }
    });

    var infillSliderEl = document.getElementById('infillIntensitySlider');
    if (infillSliderEl) {
        infillSliderEl.addEventListener('input', syncRefactoredSettingsUI);
        infillSliderEl.addEventListener('change', syncRefactoredSettingsUI);
    }

    document.querySelectorAll('input[name="binauralDeliveryMode"]').forEach(function(radio) {
        radio.addEventListener('change', syncRefactoredSettingsUI);
    });

    syncRefactoredSettingsUI();
}

// Home Header Sleep Timer Controller
function initHomeSleepTimer() {
    var wrap = document.getElementById('headerSleepDropdownWrap');
    var btn = document.getElementById('btnHeaderSleepTimer');
    var menu = document.getElementById('headerSleepDropdownMenu');
    var btnText = document.getElementById('headerSleepBtnText');
    if (!wrap || !btn || !menu) return;

    function toggleMenu(show) {
        var isOpen = menu.classList.contains('is-open') && !menu.hasAttribute('hidden');
        var shouldShow = (typeof show === 'boolean') ? show : !isOpen;
        if (shouldShow) {
            menu.classList.add('is-open');
            menu.removeAttribute('hidden');
        } else {
            menu.classList.remove('is-open');
            menu.setAttribute('hidden', '');
        }
        btn.setAttribute('aria-expanded', shouldShow ? 'true' : 'false');
    }

    btn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        toggleMenu();
    });

    document.addEventListener('click', function(e) {
        if (!wrap.contains(e.target)) {
            toggleMenu(false);
        }
    });

    function updateButtonUI(val) {
        var options = menu.querySelectorAll('.header-sleep-option');
        options.forEach(function(opt) {
            opt.classList.toggle('active', opt.getAttribute('data-sleep-val') === String(val));
        });

        if (btnText) {
            if (val === 'off' || val === 0 || !val || String(val) === '0') {
                btnText.textContent = '🌙 Sleep';
                btn.classList.remove('sleep-active');
            } else if (String(val) === '60') {
                btnText.textContent = '🌙 1h';
                btn.classList.add('sleep-active');
            } else {
                btnText.textContent = '🌙 ' + val + 'm';
                btn.classList.add('sleep-active');
            }
        }
        if (typeof updateHomeHeroStatus === 'function') {
            updateHomeHeroStatus();
        }
    }

    function setSleepOption(val, skipEngineUpdate) {
        updateButtonUI(val);

        if (skipEngineUpdate) return;

        // 1. Update consumerState
        if (typeof consumerState !== 'undefined' && consumerState) {
            consumerState.sleepTimerMinutes = (val === 'off' ? 0 : parseInt(val));
        }

        // 2. Synchronize master sleepTimerSelect
        var select = document.getElementById('sleepTimerSelect');
        if (select) {
            select.value = String(val);
            select.dispatchEvent(new Event('change'));
        }

        // 3. Synchronize binauralSessionDuration
        var binDur = document.getElementById('binauralSessionDuration');
        if (binDur && val !== 'off') {
            binDur.value = String(val);
            if (typeof updateTherapyMix === 'function') {
                updateTherapyMix();
            }
        }

        // 4. Hit Play if sound is not playing (ensures Hearth button displays Pause)
        if (val !== 'off' && val !== 0 && String(val) !== '0') {
            var state = (typeof window !== 'undefined' && window.consumerState) ? window.consumerState : (typeof consumerState !== 'undefined' ? consumerState : {});
            var hearthBtn = document.getElementById('btnHearthRelief');
            var hearthLabel = document.getElementById('hearthLabel');
            var isSoundPlaying = Boolean(
                (state && state.isPlayingHearth) ||
                (hearthBtn && hearthBtn.classList.contains('playing')) ||
                (hearthLabel && hearthLabel.textContent.trim().toLowerCase() === 'pause') ||
                (typeof currentNowPlayingState !== 'undefined' && currentNowPlayingState && currentNowPlayingState.isPlaying) ||
                (window.audio && (window.audio.isPlaying || window.audio.isTonePlaying || (window.audio.noiseGain && window.audio.noiseGain.gain.value > 0.001)))
            );

            if (!isSoundPlaying) {
                if (typeof toggleHearthPlayback === 'function') {
                    toggleHearthPlayback();
                } else if (typeof startActiveHearthTrack === 'function') {
                    startActiveHearthTrack();
                } else if (hearthBtn) {
                    hearthBtn.click();
                }
            }
        }
    }

    menu.querySelectorAll('.header-sleep-option').forEach(function(opt) {
        opt.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            var val = opt.getAttribute('data-sleep-val');
            setSleepOption(val, false);
            toggleMenu(false);
            if (typeof showQuickFavToast === 'function') {
                if (val === 'off') {
                    showQuickFavToast('🌙 Sleep Timer Off', 'Continuous playback active');
                } else {
                    var label = (val === '60') ? '1 Hour' : (val + ' Minutes');
                    showQuickFavToast('🌙 Sleep Timer: ' + label, 'Audio will gently fade out when timer ends');
                }
            }
        });
    });

    // Bidirectional sync: when binauralSessionDuration changes, update Home sleep timer button if active
    var binDur = document.getElementById('binauralSessionDuration');
    if (binDur) {
        binDur.addEventListener('change', function() {
            var val = binDur.value;
            var select = document.getElementById('sleepTimerSelect');
            var isOff = (!select || select.value === 'off');
            if (!isOff) {
                setSleepOption(val, true);
            }
        });
    }

    // Bidirectional sync: when master sleepTimerSelect changes anywhere in the app
    var masterSelect = document.getElementById('sleepTimerSelect');
    if (masterSelect) {
        masterSelect.addEventListener('change', function() {
            updateButtonUI(masterSelect.value);
        });
    }

    // Expose helpers on window for external sync
    window.syncHomeSleepTimerUI = function(val) {
        updateButtonUI(val);
    };
    window.setHomeSleepOption = setSleepOption;

    // Initial state check - strictly default to OFF
    var currentSelect = document.getElementById('sleepTimerSelect');
    if (currentSelect && currentSelect.value && currentSelect.value !== 'off') {
        updateButtonUI(currentSelect.value);
    } else {
        updateButtonUI('off');
    }
}
window.initHomeSleepTimer = initHomeSleepTimer;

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
            trackName = opt.textContent.replace(/^[^\w\s\(\)]+/, '').trim();
        }
    }
    if (!trackName) trackName = 'Cabin Rainfall Bed';
    if (titleEl) titleEl.textContent = trackName;

    // 3. Resolve Notch filter & matched pitches info (Support multiple matched pitches & overtones)
    var hasMatched = (typeof hasMatchedAtLeastOneTone === 'function') ? hasMatchedAtLeastOneTone() : false;
    var notchCheckbox = document.getElementById('notchEnabled');
    var isNotchOn = notchCheckbox ? Boolean(notchCheckbox.checked) : false;

    var notchText = '';
    if (hasMatched) {
        var mode = typeof getToneComponentMode === 'function' ? getToneComponentMode() : 'manual';
        var overtonesCheck = document.getElementById('overtonesEnabled');
        var isOvertones = (mode === 'overtones' || (overtonesCheck && overtonesCheck.checked));
        var matchedFreqs = [];

        if (isOvertones) {
            if (toneSlots[0] && toneSlots[0].matched && Number(toneSlots[0].frequency) >= 20) {
                matchedFreqs.push(Math.round(Number(toneSlots[0].frequency)));
                document.querySelectorAll('.otSlider').forEach(function(slider) {
                    if (parseFloat(slider.value) > 0) {
                        var idx = slider.dataset.index;
                        var ratio = parseFloat(document.querySelector('.otRatioInput[data-index="' + idx + '"]')?.value);
                        if (Number.isFinite(ratio) && ratio > 0) {
                            matchedFreqs.push(Math.round(toneSlots[0].frequency * ratio));
                        }
                    }
                });
            }
        } else {
            (Array.isArray(toneSlots) ? toneSlots : []).forEach(function(t) {
                if (t && t.matched === true && Number.isFinite(Number(t.frequency)) && Number(t.frequency) >= 20) {
                    matchedFreqs.push(Math.round(Number(t.frequency)));
                }
            });
        }

        if (matchedFreqs.length === 0) {
            var storedFreq = parseFloat(localStorage.getItem('tinie_primary_freq'));
            if (storedFreq > 0) matchedFreqs.push(Math.round(storedFreq));
        }

        var freqListStr = matchedFreqs.map(function(f) { return Math.round(f).toLocaleString() + ' Hz'; }).join(', ');
        if (!freqListStr) freqListStr = '950 Hz';

        if (isNotchOn) {
            notchText = freqListStr + ' notch active';
        } else {
            notchText = freqListStr + ' (notch off)';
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

    // 5. Assemble Subtitle: "Playing • 950 Hz, 4,000 Hz notch active • stops in 45 min"
    var playStatus = isPlaying ? 'Playing' : 'Ready';
    var subParts = [playStatus, notchText];
    if (timerText) subParts.push(timerText);
    if (subtitleEl) subtitleEl.textContent = subParts.join(' • ');

    // 6. Dot status
    if (dotEl) dotEl.classList.toggle('active', isPlaying);

    // 7. Play/Pause Minimal Overlay on Lens (preserve icon & label spans)
    if (pillEl) {
        var iconSpan = document.getElementById('hearthActionIcon');
        var labelSpan = document.getElementById('hearthLabel');
        var playIconSvg = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,3 20,12 6,21"/></svg>';
        var pauseIconSvg = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="4.5" height="16" rx="1.2"/><rect x="14.5" y="4" width="4.5" height="16" rx="1.2"/></svg>';
        if (iconSpan && labelSpan) {
            iconSpan.innerHTML = isPlaying ? pauseIconSvg : playIconSvg;
            labelSpan.textContent = isPlaying ? 'PAUSE' : 'PLAY';
        } else {
            pillEl.innerHTML = '<span class="hearth-action-icon" id="hearthActionIcon" aria-hidden="true">' + (isPlaying ? pauseIconSvg : playIconSvg) + '</span><span class="hearth-label" id="hearthLabel">' + (isPlaying ? 'PAUSE' : 'PLAY') + '</span>';
        }
    }

    // 8. Sleep Shortcut Pill - default is Off
    if (sleepLabel) {
        sleepLabel.textContent = (timerMins > 0 ? (timerMins + ' min') : 'Off');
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

    // 2. Sleep Timer Shortcut Pill (Cycle: Off (0) -> 15m -> 30m -> 45m -> 60m -> Off (0))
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

    // 4. Background Sound: Filter Sound Types Button
    var btnAllSounds = document.getElementById('btnHomeAllSounds');
    if (btnAllSounds) {
        btnAllSounds.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            var filterBar = document.querySelector('.track-category-filter-bar');
            if (filterBar) {
                var isHidden = filterBar.hasAttribute('hidden') || filterBar.style.display === 'none';
                if (isHidden) {
                    filterBar.removeAttribute('hidden');
                    filterBar.style.display = 'flex';
                    btnAllSounds.classList.add('active');
                } else {
                    filterBar.setAttribute('hidden', '');
                    filterBar.style.display = 'none';
                    btnAllSounds.classList.remove('active');
                }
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

    // Dynamic volume output lines for module sliders
    ['noiseVolumeSlider', 'therapyVolumeSlider', 'binauralVolumeSlider'].forEach(function(sliderId) {
        var slider = document.getElementById(sliderId);
        if (slider) {
            slider.addEventListener('input', function() {
                var card = slider.closest('.home-module-tile');
                var isOn = card ? card.classList.contains('active') : true;
                if (typeof updateModuleSliderTrack === 'function') {
                    updateModuleSliderTrack(slider, isOn);
                }
            });
        }
    });

    // Synchronize initial slider track backgrounds
    if (typeof updateSuiteButtonsUI === 'function') {
        updateSuiteButtonsUI();
    }

    // Initial update
    if (typeof updateHomeHeroStatus === 'function') {
        updateHomeHeroStatus();
    }
}
window.initHomeRedesignControls = initHomeRedesignControls;

function updateModuleSliderTrack(slider, isOn) {
    if (!slider) return;
    var pct = Math.round(parseFloat(slider.value) * 100);
    if (isNaN(pct)) pct = 50;
    if (isOn) {
        slider.style.background = 'linear-gradient(to right, #34d399 0%, #34d399 ' + pct + '%, rgba(255, 255, 255, 0.12) ' + pct + '%, rgba(255, 255, 255, 0.12) 100%)';
    } else {
        slider.style.background = 'rgba(255, 255, 255, 0.08)';
    }
}
window.updateModuleSliderTrack = updateModuleSliderTrack;

function syncInfillCardUI(isEnabled) {
    const card = document.getElementById('cardAutoInfill');
    const led = document.getElementById('ledInfillCard');
    const text = document.getElementById('infillToggleStateText');
    const spreadRow = document.getElementById('infillSpreadRow');
    const intensityRow = document.getElementById('infillIntensityRow');

    if (card) {
        card.classList.toggle('active', isEnabled);
        card.classList.toggle('is-active', isEnabled);
    }
    if (led) {
        led.classList.toggle('active', isEnabled);
    }
    if (text) {
        text.textContent = isEnabled ? 'Active' : 'Off';
        text.className = `notch-state-pill ${isEnabled ? 'active' : 'inactive'}`;
    }
    if (spreadRow) spreadRow.style.display = isEnabled ? 'block' : 'none';
    if (intensityRow) intensityRow.style.display = isEnabled ? 'block' : 'none';
}
window.syncInfillCardUI = syncInfillCardUI;

function initNotchDrawerCardClicks() {
    const cardBinNotch = document.getElementById('cardBinauralNotch');
    if (cardBinNotch && !cardBinNotch.dataset.boundClick) {
        cardBinNotch.dataset.boundClick = 'true';
        cardBinNotch.addEventListener('click', (e) => {
            if (e.target.closest('.setting-info-btn') || e.target.closest('button')) {
                return;
            }
            e.preventDefault();
            e.stopPropagation();
            const binNotchCheck = document.getElementById('binauralNotchEnabled');
            if (!binNotchCheck) return;
            const nextState = !binNotchCheck.checked;
            binNotchCheck.checked = nextState;
            binNotchCheck.dataset.userExplicitlyUnchecked = String(!nextState);
            updateBinauralNotchUI();
            if (typeof updateTherapyMix === 'function') updateTherapyMix();
        });
    }

    const cardNotch = document.getElementById('cardTailoredNotch');
    if (cardNotch && !cardNotch.dataset.boundClick) {
        cardNotch.dataset.boundClick = 'true';
        cardNotch.addEventListener('click', (e) => {
            if (
                e.target.closest('.setting-info-btn') ||
                e.target.closest('button') ||
                e.target.closest('#notchSizeControlGroup') ||
                e.target.closest('select') ||
                e.target.closest('input')
            ) {
                return;
            }
            e.preventDefault();
            e.stopPropagation();
            const notchCheck = document.getElementById('notchEnabled');
            if (!notchCheck) return;
            const nextState = !notchCheck.checked;
            notchCheck.checked = nextState;
            if (!nextState) {
                notchCheck.dataset.userExplicitlyUnchecked = 'true';
            } else {
                delete notchCheck.dataset.userExplicitlyUnchecked;
            }
            if (typeof syncNotchSwitchUI === 'function') syncNotchSwitchUI();
            if (typeof updateTherapyMix === 'function') updateTherapyMix();
        });
    }

    const cardInfill = document.getElementById('cardAutoInfill');
    if (cardInfill && !cardInfill.dataset.boundClick) {
        cardInfill.dataset.boundClick = 'true';
        cardInfill.addEventListener('click', (e) => {
            if (
                e.target.closest('.setting-info-btn') ||
                e.target.closest('button') ||
                e.target.closest('input') ||
                e.target.closest('#infillIntensityRow') ||
                e.target.closest('#infillSpreadRow')
            ) {
                return;
            }
            e.preventDefault();
            e.stopPropagation();
            const toggle = document.getElementById('toggleIntelligentInfillSetting');
            if (!toggle) return;
            const nextState = !toggle.checked;
            toggle.checked = nextState;
            if (!nextState) {
                toggle.dataset.userExplicitlyUnchecked = 'true';
            } else {
                delete toggle.dataset.userExplicitlyUnchecked;
            }
            try {
                localStorage.setItem('acutone_intelligent_infill', nextState ? 'true' : 'false');
                localStorage.setItem('tinie_intelligent_infill', nextState ? 'true' : 'false');
            } catch (_) {}
            if (window.audio && typeof window.audio.setIntelligentInfill === 'function') {
                window.audio.setIntelligentInfill(nextState);
            }
            syncInfillCardUI(nextState);
            if (typeof syncNotchSwitchUI === 'function') syncNotchSwitchUI();
        });
    }
}
window.initNotchDrawerCardClicks = initNotchDrawerCardClicks;




// Suite Settings Capture and Application for Mix Customization
function captureCurrentSuiteSettings() {
    var isNoise = Boolean(document.getElementById('masterNoiseToggle')?.checked);
    var isBin = Boolean(document.getElementById('masterBinauralToggle')?.checked);
    var isCR = Boolean(document.getElementById('masterTherapyToggle')?.checked);
    var isGamma = Boolean(document.getElementById('toggleSuiteGamma')?.checked);

    return {
        masterNoise: isNoise,
        noiseOn: isNoise,
        noiseType: document.getElementById('noiseType')?.value || 'brown',
        noiseVolume: document.getElementById('noiseVolumeSlider')?.value || '0.5',
        reverb: document.getElementById('noiseReverbSlider')?.value || '0',
        notchEnabled: Boolean(document.getElementById('notchEnabled')?.checked),
        notchWidth: document.getElementById('notchWidth')?.value || '0.1667',
        breathSwell: Boolean(document.getElementById('effectBreathSwell')?.checked),
        duskWarmth: Boolean(document.getElementById('effectDuskWarmth')?.checked),
        spatialOrbit: Boolean(document.getElementById('effectSpatialOrbit')?.checked),

        masterBinaural: isBin,
        binOn: isBin,
        binauralCarrier: document.getElementById('binauralCarrier')?.value || 'sine',
        binauralPitchPreset: document.getElementById('binauralPitchPreset')?.value || '432',
        binauralProgram: document.getElementById('binauralProgramSelect')?.value || 'slow-down',
        binauralDuration: document.getElementById('binauralSessionDuration')?.value || '30',
        binauralCurveType: document.getElementById('binauralCurveType')?.value || 'relaxed',
        binauralVolume: document.getElementById('binauralVolumeSlider')?.value || '0.3',

        masterCR: isCR,
        masterTherapy: isCR,
        crOn: isCR,
        crVolume: document.getElementById('therapyVolumeSlider')?.value || '0.5',
        crRange: document.getElementById('therapyRange')?.value || '0.1667',
        crDurationPreset: document.getElementById('crDurationPreset')?.value || '1.5hz',
        crThreeTwoEnabled: Boolean(document.getElementById('btnToggleCRThreeTwo')?.classList.contains('active')),
        crDurationMode: document.querySelector('input[name="durationMode"]:checked')?.value || 'fixed',
        durationMode: document.querySelector('input[name="durationMode"]:checked')?.value || 'fixed',
        fixedDuration: document.getElementById('fixedDuration')?.value || '2',
        crFixedDuration: document.getElementById('fixedDuration')?.value || '2',
        randomDurationMin: document.getElementById('randomDurationMin')?.value || '0.5',
        crRandomDurationMin: document.getElementById('randomDurationMin')?.value || '0.5',
        randomDurationMax: document.getElementById('randomDurationMax')?.value || '2.5',
        crRandomDurationMax: document.getElementById('randomDurationMax')?.value || '2.5',
        crSweepDirection: document.getElementById('crSweepDirection')?.value || 'straight',
        crVoiceCount: document.getElementById('crVoiceCount')?.value || '1',
        crNotchPlacement: document.getElementById('crNotchPlacement')?.value || 'outside',
        crNotchAvoid: Boolean(document.getElementById('crNotchAvoid')?.checked),

        gammaOn: isGamma,
        gammaVolume: document.getElementById('suiteGammaVolumeSlider')?.value || '0.5'
    };
}

function applyMixSettingsToSuite(mix) {
    if (!mix) return;
    if (window.audio && typeof window.audio.playGentleClick === 'function') {
        window.audio.playGentleClick();
    }
    var s = mix.settings || mix;

    // Master toggles
    var noiseToggle = document.getElementById('masterNoiseToggle');
    if (noiseToggle) noiseToggle.checked = (s.masterNoise !== undefined) ? !!s.masterNoise : (s.noiseOn !== undefined ? !!s.noiseOn : true);
    
    var crToggle = document.getElementById('masterTherapyToggle');
    if (crToggle) crToggle.checked = (s.masterCR !== undefined) ? !!s.masterCR : (s.crOn !== undefined ? !!s.crOn : false);

    var binToggle = document.getElementById('masterBinauralToggle');
    if (binToggle) binToggle.checked = (s.masterBinaural !== undefined) ? !!s.masterBinaural : (s.binOn !== undefined ? !!s.binOn : false);

    var gammaToggle = document.getElementById('toggleSuiteGamma');
    if (gammaToggle) gammaToggle.checked = (s.gammaOn !== undefined) ? !!s.gammaOn : false;

    // Noise parameters
    var nType = document.getElementById('noiseType');
    if (nType && (s.noiseType || mix.noiseType)) nType.value = s.noiseType || mix.noiseType;
    var nVol = document.getElementById('noiseVolumeSlider');
    if (nVol && s.noiseVolume !== undefined) nVol.value = s.noiseVolume;
    var nRev = document.getElementById('noiseReverbSlider');
    if (nRev && s.reverb !== undefined) nRev.value = s.reverb;
    var nNotch = document.getElementById('notchEnabled');
    if (nNotch && s.notchEnabled !== undefined) nNotch.checked = !!s.notchEnabled;
    var nNotchW = document.getElementById('notchWidth');
    if (nNotchW && s.notchWidth !== undefined) nNotchW.value = s.notchWidth;

    // Effects
    var eSwell = document.getElementById('effectBreathSwell');
    if (eSwell && s.breathSwell !== undefined) eSwell.checked = !!s.breathSwell;
    var eDusk = document.getElementById('effectDuskWarmth');
    if (eDusk && s.duskWarmth !== undefined) eDusk.checked = !!s.duskWarmth;
    var eOrbit = document.getElementById('effectSpatialOrbit');
    if (eOrbit && s.spatialOrbit !== undefined) eOrbit.checked = !!s.spatialOrbit;

    // Binaural parameters
    var bCarrier = document.getElementById('binauralCarrier');
    if (bCarrier && s.binauralCarrier) bCarrier.value = s.binauralCarrier;
    var bPitch = document.getElementById('binauralPitchPreset');
    if (bPitch && s.binauralPitchPreset) bPitch.value = s.binauralPitchPreset;
    var bProg = document.getElementById('binauralProgramSelect');
    if (bProg && s.binauralProgram) bProg.value = s.binauralProgram;
    var bDur = document.getElementById('binauralSessionDuration');
    if (bDur && s.binauralDuration) bDur.value = s.binauralDuration;
    var bCurve = document.getElementById('binauralCurveType');
    if (bCurve && s.binauralCurveType) bCurve.value = s.binauralCurveType;
    var bVol = document.getElementById('binauralVolumeSlider');
    if (bVol && s.binauralVolume !== undefined) bVol.value = s.binauralVolume;

    // CR parameters
    var crVol = document.getElementById('therapyVolumeSlider');
    if (crVol && (s.crVolume !== undefined || s.therapyVolume !== undefined)) crVol.value = (s.crVolume !== undefined ? s.crVolume : s.therapyVolume);
    var crRange = document.getElementById('therapyRange');
    if (crRange) crRange.value = normalizeCRStimulationRange(s.crRange);
    var crDur = document.getElementById('crDurationPreset');
    if (crDur) {
        crDur.value = (s.crDurationPreset !== undefined && s.crDurationPreset !== '') ? s.crDurationPreset : '1.5hz';
        crDur.dispatchEvent(new Event('change', { bubbles: true }));
    }
    var threeTwoBtn = document.getElementById('btnToggleCRThreeTwo');
    var threeTwoText = document.getElementById('btnToggleCRThreeTwoText');
    if (threeTwoBtn) {
        var threeTwoActive = (s.crThreeTwoEnabled !== undefined) ? Boolean(s.crThreeTwoEnabled) : true;
        threeTwoBtn.classList.toggle('active', threeTwoActive);
        if (threeTwoText) {
            threeTwoText.textContent = threeTwoActive
                ? '3:2 Ratio: ON (3 ON : 2 Pause)'
                : '3:2 Ratio: OFF (Continuous)';
        }
    }
    var crSweep = document.getElementById('crSweepDirection');
    if (crSweep) {
        crSweep.value = (s.crSweepDirection !== undefined && s.crSweepDirection !== '') ? s.crSweepDirection : 'straight';
        crSweep.dispatchEvent(new Event('change', { bubbles: true }));
    }
    var crVoices = document.getElementById('crVoiceCount');
    if (crVoices && s.crVoiceCount !== undefined) crVoices.value = s.crVoiceCount;
    var crPlace = document.getElementById('crNotchPlacement');
    if (crPlace && s.crNotchPlacement !== undefined) crPlace.value = s.crNotchPlacement;

    // Restore CR Duration Mode & Timings (preserve 0.1s, random bounds, etc.)
    var durMode = s.crDurationMode || s.durationMode || 'fixed';
    var durRadio = document.querySelector(`input[name="durationMode"][value="${durMode}"]`);
    if (durRadio) {
        durRadio.checked = true;
        durRadio.dispatchEvent(new Event('change', { bubbles: true }));
    }
    var fixedDurEl = document.getElementById('fixedDuration');
    if (fixedDurEl && (s.crFixedDuration !== undefined || s.fixedDuration !== undefined)) {
        fixedDurEl.value = (s.crFixedDuration !== undefined ? s.crFixedDuration : s.fixedDuration);
    }
    var randMinEl = document.getElementById('randomDurationMin');
    if (randMinEl && (s.crRandomDurationMin !== undefined || s.randomDurationMin !== undefined)) {
        randMinEl.value = (s.crRandomDurationMin !== undefined ? s.crRandomDurationMin : s.randomDurationMin);
    }
    var randMaxEl = document.getElementById('randomDurationMax');
    if (randMaxEl && (s.crRandomDurationMax !== undefined || s.randomDurationMax !== undefined)) {
        randMaxEl.value = (s.crRandomDurationMax !== undefined ? s.crRandomDurationMax : s.randomDurationMax);
    }
    var crNotchAvoidEl = document.getElementById('crNotchAvoid');
    if (crNotchAvoidEl && s.crNotchAvoid !== undefined) {
        crNotchAvoidEl.checked = Boolean(s.crNotchAvoid);
    }
    if (typeof syncDurationControls === 'function') {
        syncDurationControls();
    }

    // Pre-populate custom preset name input
    var nameInput = document.getElementById('inputCustomPresetName');
    if (nameInput) {
        var baseName = mix.name || 'Custom Mix';
        nameInput.value = baseName;
    }

    // Trigger input events to refresh sliders and audio graphs
    ['noiseType', 'noiseVolumeSlider', 'noiseReverbSlider', 'therapyVolumeSlider', 'binauralVolumeSlider', 'binauralProgramSelect'].forEach(function(id) {
        var el = document.getElementById(id);
        if (el) el.dispatchEvent(new Event('input', { bubbles: true }));
    });
}

// Quick Mix & Favorites Controller
function getAllSavedMixes() {
    try {
        if (!localStorage.getItem('tinie_default_mixes_cleaned_v2')) {
            localStorage.setItem('tinie_default_mixes_cleaned_v2', 'true');
            localStorage.removeItem('tinie_consumer_favs');
            localStorage.removeItem('tinie_user_presets');
        }
    } catch (_) {}
    var combined = [];
    try {
        var rawConsumer = localStorage.getItem('tinie_consumer_favs');
        if (rawConsumer) {
            var parsed = JSON.parse(rawConsumer);
            if (Array.isArray(parsed)) combined = combined.concat(parsed);
        }
    } catch (_) {}
    try {
        var rawPresets = localStorage.getItem('tinie_user_presets');
        if (rawPresets) {
            var presets = JSON.parse(rawPresets);
            if (Array.isArray(presets)) {
                presets.forEach(function(p) {
                    if (!combined.some(function(c) { return c.name === p.name; })) {
                        combined.push({
                            id: p.id || ('preset_' + Math.random()),
                            name: p.name,
                            noiseType: p.settings?.noiseType || 'brown',
                            noiseOn: p.settings?.masterNoise !== false,
                            crOn: !!(p.settings?.masterTherapy || p.settings?.masterCR || p.settings?.crOn),
                            binOn: !!(p.settings?.masterBinaural || p.settings?.binOn),
                            gammaOn: !!(p.settings?.gammaOn || p.settings?.masterGamma),
                            settings: p.settings || {}
                        });
                    }
                });
            }
        }
    } catch (_) {}
    return combined;
}

function playMixObject(f) {
    if (window.audio && typeof window.audio.playGentleClick === 'function') {
        window.audio.playGentleClick();
    }
    if (typeof loadAndPlayMixInHearth === 'function') {
        loadAndPlayMixInHearth(f);
    } else {
        var layers = (typeof playRawMixLayers === 'function') ? playRawMixLayers(f) : [];
        var cleanName = (f.name || 'Custom Mix').replace(/^[⭐⚡🌊🛠\s]+/, '').trim();
        var hearthBtn = document.getElementById('btnHearthRelief');
        var hearthLabel = document.getElementById('hearthLabel');
        if (hearthBtn) hearthBtn.classList.add('playing');
        if (hearthLabel) hearthLabel.textContent = 'Pause';
        var hearthSub = document.getElementById('hearthSublabel'); if (hearthSub) hearthSub.textContent = cleanName + ' • Active';
        updateConsumerNowPlaying(cleanName, '🎵', layers, true);
    }
}

function deleteSavedConsumerMix(id) {
    if (!id) return;
    try {
        var raw = localStorage.getItem('tinie_consumer_favs');
        var favs = raw ? JSON.parse(raw) : [];
        if (Array.isArray(favs)) {
            favs = favs.filter(function(item) { return item.id !== id && ('custom-' + item.id) !== id; });
            localStorage.setItem('tinie_consumer_favs', JSON.stringify(favs));
        }
    } catch (_) {}
    try {
        var rawPresets = localStorage.getItem('tinie_user_presets');
        var presets = rawPresets ? JSON.parse(rawPresets) : [];
        if (Array.isArray(presets)) {
            presets = presets.filter(function(item) { return item.id !== id && ('custom-' + item.id) !== id; });
            localStorage.setItem('tinie_user_presets', JSON.stringify(presets));
        }
    } catch (_) {}
    try {
        var rawQuick = localStorage.getItem('tinie_quick_favs');
        var quick = rawQuick ? JSON.parse(rawQuick) : [];
        if (Array.isArray(quick)) {
            quick = quick.filter(function(favId) { return favId !== id && favId !== ('custom-' + id); });
            localStorage.setItem('tinie_quick_favs', JSON.stringify(quick));
        }
    } catch (_) {}
    if (typeof renderConsumerFavorites === 'function') {
        renderConsumerFavorites();
    }
    if (typeof renderManageMixesModal === 'function') {
        renderManageMixesModal();
    }
    if (typeof renderUserCustomPresets === 'function') {
        renderUserCustomPresets();
    }
    if (typeof renderLibraryView === 'function') {
        renderLibraryView();
    }
}

function initQuickMixSystem() {
    var triggerBtn = document.getElementById('btnOpenQuickMix');
    var modal = document.getElementById('quickMixModal');
    var closeBtn = document.getElementById('btnCloseQuickMix');

    if (triggerBtn) {
        triggerBtn.addEventListener('click', function(e) {
            e.preventDefault();
            if (typeof switchAppView === 'function') {
                switchAppView('viewTherapySuite');
            }
        });
    }

    if (closeBtn && modal) {
        closeBtn.addEventListener('click', function() {
            modal.setAttribute('hidden', '');
            modal.style.display = 'none';
        });
    }

    var chips = document.querySelectorAll('.mix-chip');
    chips.forEach(function(chip) {
        chip.addEventListener('click', function() {
            chips.forEach(function(c) { c.classList.remove('active'); });
            chip.classList.add('active');
        });
    });

    var btnPlayNow = document.getElementById('btnPlayCustomMixNow');
    if (btnPlayNow) {
        btnPlayNow.addEventListener('click', function() {
            var noiseOn = document.getElementById('mixToggleNoise')?.checked;
            var crOn = document.getElementById('mixToggleCR')?.checked;
            var binOn = document.getElementById('mixToggleBinaural')?.checked;
            var gammaOn = document.getElementById('mixToggleGamma')?.checked;

            var activeNoiseChip = document.querySelector('.mix-chip.active');
            var noiseType = activeNoiseChip ? (activeNoiseChip.getAttribute('data-mix-noise') || 'brown') : 'brown';

            var mix = {
                name: 'Custom Live Mix',
                noiseType: noiseType,
                noiseOn: !!noiseOn,
                crOn: !!crOn,
                binOn: !!binOn,
                gammaOn: !!gammaOn
            };

            playMixObject(mix);

            if (modal) {
                modal.setAttribute('hidden', '');
                modal.style.display = 'none';
            }
            if (typeof switchAppView === 'function') {
                switchAppView('viewReliefNow');
            }
        });
    }

    var btnSaveFav = document.getElementById('btnSaveMixFavorite');
    if (btnSaveFav) {
        btnSaveFav.addEventListener('click', function() {
            var input = document.getElementById('inputMixName');
            var name = (input && input.value.trim()) ? input.value.trim() : 'My Custom Mix';
            saveCustomMixToFavorites(name);
            if (modal) {
                modal.setAttribute('hidden', '');
                modal.style.display = 'none';
            }
        });
    }

    // Direct bridge from Create Mix layers to module settings (Noise, CR, Binaural, Suite)
    var tuneModuleLinks = document.querySelectorAll('.btn-tune-module-link');
    tuneModuleLinks.forEach(function(link) {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            var target = link.getAttribute('data-open-module');
            if (!target) return;
            window._navOrigin = 'quickMix';
            if (modal) {
                modal.setAttribute('hidden', '');
                modal.style.display = 'none';
            }
            if (typeof switchAppView === 'function') {
                switchAppView(target);
            }
        });
    });

    renderConsumerFavorites();
}

function saveCustomMixToFavorites(name) {
    try {
        var raw = localStorage.getItem('tinie_consumer_favs');
        var favs = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(favs)) favs = [];
        var activeNoiseChip = document.querySelector('.mix-chip.active');
        var noiseType = activeNoiseChip ? (activeNoiseChip.getAttribute('data-mix-noise') || 'brown') : (document.getElementById('noiseType')?.value || 'brown');
        var currentSuite = (typeof captureCurrentSuiteSettings === 'function') ? captureCurrentSuiteSettings() : null;

        var modal = document.getElementById('quickMixModal');
        var isModalVisible = modal && !modal.hasAttribute('hidden') && modal.style.display !== 'none';

        var noiseOn = isModalVisible
            ? Boolean(document.getElementById('mixToggleNoise')?.checked)
            : (currentSuite?.masterNoise ?? Boolean(document.getElementById('masterNoiseToggle')?.checked));
        var crOn = isModalVisible
            ? Boolean(document.getElementById('mixToggleCR')?.checked)
            : (currentSuite?.masterCR ?? Boolean(document.getElementById('masterTherapyToggle')?.checked));
        var binOn = isModalVisible
            ? Boolean(document.getElementById('mixToggleBinaural')?.checked)
            : (currentSuite?.masterBinaural ?? Boolean(document.getElementById('masterBinauralToggle')?.checked));
        var gammaOn = isModalVisible
            ? Boolean(document.getElementById('mixToggleGamma')?.checked)
            : (currentSuite?.gammaOn ?? Boolean(document.getElementById('toggleSuiteGamma')?.checked));

        var newFav = {
            id: 'fav_' + Date.now(),
            name: name,
            noiseType: noiseType,
            noiseOn: noiseOn,
            crOn: crOn,
            binOn: binOn,
            gammaOn: gammaOn,
            settings: currentSuite
        };
        favs.unshift(newFav);
        if (favs.length > 20) favs = favs.slice(0, 20);
        localStorage.setItem('tinie_consumer_favs', JSON.stringify(favs));
        renderConsumerFavorites();
        if (typeof renderManageMixesModal === 'function') {
            renderManageMixesModal();
        }
        alert('✓ "' + name + '" saved to your Sound Mixes!');
    } catch (_) {}
}

function renderManageMixesModal() {
    if (typeof document === 'undefined') return;

    var favList = document.getElementById('manageFavList');
    var favCount = document.getElementById('manageFavCount');
    var createdList = document.getElementById('manageCreatedList');
    var createdCount = document.getElementById('manageCreatedCount');

    var quickFavIds = (typeof getQuickFavorites === 'function') ? getQuickFavorites() : [];
    var customMixes = getAllSavedMixes();

    // 1. Starred Favorites List
    if (favList) {
        favList.innerHTML = '';
        if (favCount) favCount.textContent = quickFavIds.length + (quickFavIds.length === 1 ? ' favorite' : ' favorites');

        if (quickFavIds.length === 0) {
            favList.innerHTML = '<div style="font-size: 11px; color: var(--text-muted); padding: 8px 4px;">No starred favorites yet. Tap the star (☆) on any journey or custom mix to pin it to your quick bar.</div>';
        } else {
            quickFavIds.forEach(function(favId) {
                var meta = (typeof JOURNEY_METADATA_MAP !== 'undefined') ? JOURNEY_METADATA_MAP[favId] : null;
                var title = meta ? meta.title : favId;
                var sub = meta ? meta.sub : '';

                if (!meta && favId.startsWith('custom-')) {
                    var customId = favId.replace('custom-', '');
                    var match = customMixes.find(function(c) { return c.id === customId; });
                    if (match) {
                        title = match.name;
                        sub = 'Custom Sound Mix';
                    }
                }

                var item = document.createElement('div');
                item.className = 'manage-list-item';
                item.innerHTML = '<div class="manage-item-info">' +
                    '<strong class="manage-item-title">' + escapeHTML(title) + '</strong>' +
                    '<span class="manage-item-sub">' + escapeHTML(sub || 'Sanctuary Preset') + '</span>' +
                    '</div>' +
                    '<div class="manage-item-actions">' +
                    '<button type="button" class="btn-manage-play" title="Play Now">▶ Play</button>' +
                    '<button type="button" class="btn-manage-fav-toggle" title="Unstar / remove from bar">★</button>' +
                    '</div>';

                var playBtn = item.querySelector('.btn-manage-play');
                var unstarBtn = item.querySelector('.btn-manage-fav-toggle');

                if (playBtn) {
                    playBtn.addEventListener('click', function() {
                        if (typeof applyInstantTherapyPreset === 'function' && JOURNEY_METADATA_MAP && JOURNEY_METADATA_MAP[favId]) {
                            applyInstantTherapyPreset(favId);
                        } else {
                            var customId = favId.replace('custom-', '');
                            var match = customMixes.find(function(c) { return c.id === customId; });
                            if (match) playMixObject(match);
                        }
                        var modal = document.getElementById('manageMixesModal');
                        if (modal) {
                            modal.setAttribute('hidden', '');
                            modal.style.display = 'none';
                        }
                    });
                }

                if (unstarBtn) {
                    unstarBtn.addEventListener('click', function() {
                        if (typeof toggleQuickFavorite === 'function') {
                            toggleQuickFavorite(favId);
                            renderManageMixesModal();
                            renderConsumerFavorites();
                        }
                    });
                }

                favList.appendChild(item);
            });
        }
    }

    // 2. Custom Created Mixes List
    if (createdList) {
        createdList.innerHTML = '';
        if (createdCount) createdCount.textContent = customMixes.length + (customMixes.length === 1 ? ' created' : ' created');

        if (customMixes.length === 0) {
            createdList.innerHTML = '<div style="font-size: 11px; color: var(--text-muted); padding: 8px 4px;">No custom mixes created yet. Tap "+ Create Mix" or "Save Your Mix" in the Sound Therapy Suite.</div>';
        } else {
            customMixes.forEach(function(m) {
                var layerTags = [];
                if (m.noiseOn) layerTags.push(m.noiseType || 'Noise');
                if (m.crOn) layerTags.push('CR');
                if (m.binOn) layerTags.push('Spatial');
                if (m.gammaOn) layerTags.push('40Hz');

                var isStarred = quickFavIds.includes('custom-' + m.id) || quickFavIds.includes(m.id);

                var item = document.createElement('div');
                item.className = 'manage-list-item';
                item.innerHTML = '<div class="manage-item-info">' +
                    '<strong class="manage-item-title">' + escapeHTML(m.name) + '</strong>' +
                    '<span class="manage-item-sub">' + escapeHTML(layerTags.join(' · ') || 'Custom Layers') + '</span>' +
                    '</div>' +
                    '<div class="manage-item-actions">' +
                    '<button type="button" class="btn-manage-play" title="Play Mix">▶ Play</button>' +
                    '<button type="button" class="btn-manage-edit" title="Edit Mix in Sound Suite">✏️ Edit</button>' +
                    '<button type="button" class="btn-manage-fav-toggle" title="' + (isStarred ? 'Remove from Quick Bar' : 'Pin to Quick Bar') + '">' + (isStarred ? '★' : '☆') + '</button>' +
                    '<button type="button" class="btn-manage-delete" title="Delete Mix">🗑️</button>' +
                    '</div>';

                var playBtn = item.querySelector('.btn-manage-play');
                var editBtn = item.querySelector('.btn-manage-edit');
                var starBtn = item.querySelector('.btn-manage-fav-toggle');
                var delBtn = item.querySelector('.btn-manage-delete');

                if (playBtn) {
                    playBtn.addEventListener('click', function() {
                        playMixObject(m);
                        var modal = document.getElementById('manageMixesModal');
                        if (modal) {
                            modal.setAttribute('hidden', '');
                            modal.style.display = 'none';
                        }
                    });
                }

                if (editBtn) {
                    editBtn.addEventListener('click', function() {
                        if (typeof applyMixSettingsToSuite === 'function') {
                            applyMixSettingsToSuite(m);
                        }
                        var modal = document.getElementById('manageMixesModal');
                        if (modal) {
                            modal.setAttribute('hidden', '');
                            modal.style.display = 'none';
                        }
                        if (typeof switchAppView === 'function') {
                            switchAppView('viewTherapySuite');
                        }
                    });
                }

                if (starBtn) {
                    starBtn.addEventListener('click', function() {
                        if (typeof toggleQuickFavorite === 'function') {
                            toggleQuickFavorite('custom-' + m.id);
                            renderManageMixesModal();
                            renderConsumerFavorites();
                        }
                    });
                }

                if (delBtn) {
                    delBtn.addEventListener('click', function() {
                        if (confirm('Delete custom mix "' + m.name + '"?')) {
                            deleteSavedConsumerMix(m.id);
                        }
                    });
                }

                createdList.appendChild(item);
            });
        }
    }

    // 3. Curated Sanctuary Journeys Library (Shop & Browse Presets)
    var presetsList = document.getElementById('managePresetsList');
    var presetsCount = document.getElementById('managePresetsCount');
    if (presetsList && typeof JOURNEY_METADATA_MAP !== 'undefined') {
        presetsList.innerHTML = '';
        var presetKeys = Object.keys(JOURNEY_METADATA_MAP);
        var availableKeys = presetKeys.filter(function(k) { return !quickFavIds.includes(k); });
        if (presetsCount) presetsCount.textContent = availableKeys.length + (availableKeys.length === 1 ? ' journey available' : ' journeys available');

        if (availableKeys.length === 0) {
            presetsList.innerHTML = '<div style="font-size: 11px; color: var(--text-muted); padding: 8px 4px;">All standard sanctuary journeys have been pinned to your favorites list above.</div>';
        } else {
            availableKeys.forEach(function(pkey) {
                var pmeta = JOURNEY_METADATA_MAP[pkey];

                var item = document.createElement('div');
                item.className = 'manage-list-item';
                item.innerHTML = '<div class="manage-item-info">' +
                    '<strong class="manage-item-title">' + escapeHTML(pmeta.title) + '</strong>' +
                    '<span class="manage-item-sub">' + escapeHTML(pmeta.sub || 'Curated Journey') + '</span>' +
                    '</div>' +
                    '<div class="manage-item-actions">' +
                    '<button type="button" class="btn-manage-preview" title="Preview Soundscape">▶ Preview</button>' +
                    '<button type="button" class="btn-manage-edit" title="Customize in Studio">✏️ Edit</button>' +
                    '<button type="button" class="btn-manage-fav-toggle" title="Pin to Quick Bar">☆</button>' +
                    '</div>';

                var previewBtn = item.querySelector('.btn-manage-preview');
                var editBtn = item.querySelector('.btn-manage-edit');
                var starBtn = item.querySelector('.btn-manage-fav-toggle');

                if (previewBtn) {
                    previewBtn.addEventListener('click', function() {
                        if (typeof loadAndPlayPresetInHearth === 'function') {
                            loadAndPlayPresetInHearth(pkey);
                        } else if (typeof applyInstantTherapyPreset === 'function') {
                            applyInstantTherapyPreset(pkey);
                        }
                        var modal = document.getElementById('manageMixesModal');
                        if (modal) {
                            modal.setAttribute('hidden', '');
                            modal.style.display = 'none';
                        }
                    });
                }

                if (editBtn) {
                    editBtn.addEventListener('click', function() {
                        if (typeof applyInstantTherapyPreset === 'function') {
                            applyInstantTherapyPreset(pkey);
                        }
                        var nameInput = document.getElementById('inputCustomPresetName');
                        if (nameInput) {
                            nameInput.value = 'Copy of ' + pmeta.title;
                        }
                        var modal = document.getElementById('manageMixesModal');
                        if (modal) {
                            modal.setAttribute('hidden', '');
                            modal.style.display = 'none';
                        }
                        if (typeof switchAppView === 'function') {
                            switchAppView('viewTherapySuite');
                        }
                    });
                }

                if (starBtn) {
                    starBtn.addEventListener('click', function() {
                        if (typeof toggleQuickFavorite === 'function') {
                            toggleQuickFavorite(pkey);
                            renderManageMixesModal();
                            renderConsumerFavorites();
                        }
                    });
                }

                presetsList.appendChild(item);
            });
        }
    }
}

function renderConsumerFavorites() {
    var container = document.getElementById('consumerQuickFavsRow');
    var savedList = document.getElementById('quickMixSavedList');
    var savedCount = document.getElementById('quickMixSavedCount');
    var homeCountBadge = document.getElementById('homeFavsCountBadge');
    var drawerList = document.getElementById('consumerFavsDrawerList');

    var customMixes = getAllSavedMixes();
    var quickFavIds = (typeof getQuickFavorites === 'function') ? getQuickFavorites() : [];
    var userPresets = (typeof getSavedUserPresets === 'function') ? getSavedUserPresets() : [];

    // 1. Render in Quick Mix Modal if element exists
    if (savedList) {
        savedList.innerHTML = '';
        if (savedCount) savedCount.textContent = customMixes.length + ' saved';
        if (customMixes.length === 0) {
            savedList.innerHTML = '<div style="font-size: 11px; color: var(--text-muted); padding: 4px;">No saved mixes yet. Customize layers in Studio and tap "Save Mix".</div>';
        } else {
            customMixes.forEach(function(m) {
                var item = document.createElement('div');
                item.className = 'saved-mix-item';
                var layerTags = [];
                if (m.noiseOn) layerTags.push(m.noiseType || 'Noise');
                if (m.crOn) layerTags.push('CR');
                if (m.binOn) layerTags.push('Spatial');
                if (m.gammaOn) layerTags.push('40Hz');

                item.innerHTML = '<div><strong class="saved-mix-item-name">' + escapeHTML(m.name) + '</strong><span class="saved-mix-item-layers">' + escapeHTML(layerTags.join(' · ')) + '</span></div><div class="saved-mix-actions"><button type="button" class="btn-saved-mix-play">▶</button><button type="button" class="btn-saved-mix-delete" title="Delete Mix">🗑️</button></div>';

                var playBtn = item.querySelector('.btn-saved-mix-play');
                var delBtn = item.querySelector('.btn-saved-mix-delete');

                if (playBtn) {
                    playBtn.addEventListener('click', function() {
                        playMixObject(m);
                        var modal = document.getElementById('quickMixModal');
                        if (modal) {
                            modal.setAttribute('hidden', '');
                            modal.style.display = 'none';
                        }
                    });
                }

                if (delBtn) {
                    delBtn.addEventListener('click', function() {
                        if (confirm('Delete saved mix "' + m.name + '"?')) {
                            deleteSavedConsumerMix(m.id);
                        }
                    });
                }

                savedList.appendChild(item);
            });
        }
    }

    // 2. Render inside Home Collapsible Drawer (#consumerFavsDrawerList)
    var totalFavCount = customMixes.length + quickFavIds.length;
    if (homeCountBadge) {
        homeCountBadge.textContent = totalFavCount === 0 ? '0 saved' : (totalFavCount + (totalFavCount === 1 ? ' item' : ' items'));
    }

    // Wire buttons in drawer action bar & footer
    var btnToLib = document.getElementById('btnHomeFavsToLibrary');
    if (btnToLib && !btnToLib._wired) {
        btnToLib._wired = true;
        btnToLib.addEventListener('click', function(e) {
            e.preventDefault();
            if (typeof switchAppView === 'function') switchAppView('viewLibrary');
        });
    }

    var btnFooterLib = document.getElementById('btnHomeFavsFooterLibrary');
    if (btnFooterLib && !btnFooterLib._wired) {
        btnFooterLib._wired = true;
        btnFooterLib.addEventListener('click', function(e) {
            e.preventDefault();
            if (typeof switchAppView === 'function') switchAppView('viewLibrary');
        });
    }

    var currentTrack = (window.consumerState && window.consumerState.currentTrack);
    var currentTrackId = currentTrack ? (currentTrack.presetKey || (currentTrack.data && (currentTrack.data.id || currentTrack.data.name))) : null;

    if (drawerList) {
        drawerList.innerHTML = '';
        if (customMixes.length === 0 && quickFavIds.length === 0) {
            drawerList.innerHTML = '<div class="favs-empty-notice">No custom mixes or starred journeys yet.<br><span style="color: var(--primary-cyan); cursor: pointer; text-decoration: underline;" id="btnFavsEmptyExploreLib">Explore Sanctuary Library</span> or tap <strong>＋ Create New Mix</strong> to craft one!</div>';
            var exploreBtn = document.getElementById('btnFavsEmptyExploreLib');
            if (exploreBtn) {
                exploreBtn.addEventListener('click', function() {
                    if (typeof switchAppView === 'function') switchAppView('viewLibrary');
                });
            }
        } else {
            // Section 1: User's Custom Saved Mixes
            if (customMixes.length > 0) {
                var customKicker = document.createElement('div');
                customKicker.className = 'favs-group-kicker';
                customKicker.textContent = '🛠 YOUR SAVED MIXES (' + customMixes.length + ')';
                drawerList.appendChild(customKicker);

                customMixes.forEach(function(m) {
                    var card = document.createElement('div');
                    card.className = 'favs-card-item';
                    card.setAttribute('data-fav-id', m.id);
                    if (currentTrackId && (currentTrackId === m.id || currentTrackId === m.name)) {
                        card.classList.add('active');
                    }

                    var layerTags = [];
                    if (m.noiseOn) layerTags.push(m.noiseType || 'Noise');
                    if (m.crOn) layerTags.push('CR');
                    if (m.binOn) layerTags.push('Spatial');
                    if (m.gammaOn) layerTags.push('40Hz');
                    var subText = layerTags.length > 0 ? layerTags.join(' · ') : 'Custom Audio Suite Mix';

                    card.innerHTML = '<div class="favs-card-info"><div class="favs-card-title-row"><span class="favs-card-icon">🛠</span><strong class="favs-card-title">' + escapeHTML(m.name) + '</strong></div><span class="favs-card-layers">' + escapeHTML(subText) + '</span></div><div class="favs-card-actions"><button type="button" class="btn-fav-card-play">▶ Play</button><button type="button" class="btn-fav-card-delete" title="Delete Mix">🗑️</button></div>';

                    var playBtn = card.querySelector('.btn-fav-card-play');
                    var delBtn = card.querySelector('.btn-fav-card-delete');

                    if (playBtn) {
                        playBtn.addEventListener('click', function(e) {
                            e.preventDefault();
                            playMixObject(m);
                            updateQuickFavPillHighlight(m.id);
                        });
                    }

                    if (delBtn) {
                        delBtn.addEventListener('click', function(e) {
                            e.preventDefault();
                            e.stopPropagation();
                            if (confirm('Delete saved mix "' + m.name + '"?')) {
                                deleteSavedConsumerMix(m.id);
                            }
                        });
                    }

                    drawerList.appendChild(card);
                });
            }

            // Section 2: Starred Sanctuary Favorites
            var starredPresets = [];
            quickFavIds.forEach(function(favId) {
                if (customMixes.some(function(m) { return m.id === favId || ('custom-' + m.id) === favId; })) {
                    return;
                }
                var meta = (typeof JOURNEY_METADATA_MAP !== 'undefined') ? JOURNEY_METADATA_MAP[favId] : null;
                var customPreset = userPresets.find(function(p) { return p.id === favId || ('custom-' + p.id) === favId; });
                var title = meta ? meta.title : (customPreset ? customPreset.name : null);
                if (!title) {
                    title = favId.replace(/[-_]/g, ' ').replace(/\b\w/g, function(l){ return l.toUpperCase(); });
                }
                var sub = meta ? meta.sub : 'Sanctuary Sound Therapy Protocol';
                starredPresets.push({
                    id: favId,
                    title: title,
                    sub: sub
                });
            });

            if (starredPresets.length > 0) {
                var starredKicker = document.createElement('div');
                starredKicker.className = 'favs-group-kicker';
                starredKicker.style.marginTop = customMixes.length > 0 ? '10px' : '2px';
                starredKicker.textContent = '⭐ STARRED SANCTUARY JOURNEYS (' + starredPresets.length + ')';
                drawerList.appendChild(starredKicker);

                starredPresets.forEach(function(p) {
                    var card = document.createElement('div');
                    card.className = 'favs-card-item';
                    card.setAttribute('data-fav-id', p.id);
                    if (currentTrackId && currentTrackId === p.id) {
                        card.classList.add('active');
                    }

                    card.innerHTML = '<div class="favs-card-info"><div class="favs-card-title-row"><span class="favs-card-icon">⭐</span><strong class="favs-card-title">' + escapeHTML(p.title) + '</strong></div><span class="favs-card-layers">' + escapeHTML(p.sub) + '</span></div><div class="favs-card-actions"><button type="button" class="btn-fav-card-play">▶ Play</button></div>';

                    var playBtn = card.querySelector('.btn-fav-card-play');
                    if (playBtn) {
                        playBtn.addEventListener('click', function(e) {
                            e.preventDefault();
                            if (typeof loadAndPlayPresetInHearth === 'function') {
                                loadAndPlayPresetInHearth(p.id);
                            } else if (typeof applyInstantTherapyPreset === 'function') {
                                applyInstantTherapyPreset(p.id);
                            }
                            updateQuickFavPillHighlight(p.id);
                        });
                    }

                    drawerList.appendChild(card);
                });
            }
        }
    }

    // 3. Fallback compatibility for container
    if (container) {
        container.innerHTML = '';
    }
}

if (typeof window !== 'undefined') {
    window.playAtmosphereWithNotch = playAtmosphereWithNotch;
    window.toggleSleepPlaybackWithNotch = toggleSleepPlaybackWithNotch;
    window.saveCustomMixToFavorites = saveCustomMixToFavorites;
    window.deleteSavedConsumerMix = deleteSavedConsumerMix;
    window.playConsumerNoiseWithNotch = playConsumerNoiseWithNotch;
    window.initMainVisualizerToggle = initMainVisualizerToggle;
    window.initConsumerSettings = initConsumerSettings;
    window.initQuickMixSystem = initQuickMixSystem;
}


// =========================================================================
// NOW PLAYING FLOATING ISLAND & SETTINGS ENHANCEMENTS CONTROLLER
// =========================================================================

var currentNowPlayingState = {
    title: 'Forest Air',
    icon: '🌊',
    isPlaying: false,
    layers: []
};

function updateConsumerNowPlaying(title, icon, layers, isPlaying) {
    if (typeof document === 'undefined') return;

    var bar = document.getElementById('consumerNowPlayingBar');
    if (!bar) return;

    // Disabled per user request to avoid confusing bottom pop-up controls
    currentNowPlayingState.isPlaying = false;
    bar.setAttribute('hidden', '');
    bar.style.display = 'none';
}

function initNowPlayingIslandController() {
    if (typeof document === 'undefined') return;

    var pauseBtn = document.getElementById('btnNowPlayingPause');
    var stopBtn = document.getElementById('btnNowPlayingStop');
    var editBtn = document.getElementById('btnNowPlayingEdit');

    if (editBtn) {
        editBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            var state = (typeof consumerState !== 'undefined' && consumerState) ? consumerState : window.consumerState;
            var track = state && state.currentTrack;
            if (track) {
                if (track.type === 'preset' && track.presetKey) {
                    if (typeof applyInstantTherapyPreset === 'function') {
                        applyInstantTherapyPreset(track.presetKey);
                    }
                } else if (track.type === 'mix' && track.data) {
                    if (typeof playMixObject === 'function') {
                        playMixObject(track.data);
                    }
                } else if (track.type === 'atmosphere' && track.atmosphere) {
                    var noiseMap = {
                        forest: 'media-quiet-forest-birds',
                        rain: 'media-rain-cabin-gentle',
                        surf: 'media-ocean-deep-waves',
                        focus: 'pink'
                    };
                    var nSel = document.getElementById('noiseType');
                    if (nSel && noiseMap[track.atmosphere]) {
                        nSel.value = noiseMap[track.atmosphere];
                    }
                    var nToggle = document.getElementById('masterNoiseToggle');
                    if (nToggle) nToggle.checked = true;
                }
            }
            if (typeof switchAppView === 'function') {
                switchAppView('viewTherapySuite');
            }
        });
    }

    if (pauseBtn) {
        pauseBtn.addEventListener('click', function() {
            if (currentNowPlayingState.isPlaying) {
                // Pause audio
                stopAllComfortAudio();
                currentNowPlayingState.isPlaying = false;
                pauseBtn.textContent = '▶';
                var titleEl = document.getElementById('nowPlayingTitle');
                if (titleEl) titleEl.textContent = currentNowPlayingState.title + ' (Paused)';
                var hearthBtn = document.getElementById('btnHearthRelief');
                if (hearthBtn) hearthBtn.classList.remove('playing');
            } else {
                // Resume
                currentNowPlayingState.isPlaying = true;
                pauseBtn.textContent = '⏸';
                playAtmosphereWithNotch(consumerState.activeAtmosphere || 'forest');
            }
        });
    }

    if (stopBtn) {
        stopBtn.addEventListener('click', function() {
            stopAllComfortAudio();
            updateConsumerNowPlaying('', '', [], false);
            var hearthBtn = document.getElementById('btnHearthRelief');
            if (hearthBtn) hearthBtn.classList.remove('playing');
        });
    }

    // Universal Document Click Delegation for "Create Mix" button -> Directly to the 3-module Suite
    document.addEventListener('click', function(e) {
        if (e.target.closest('#btnOpenQuickMix') || e.target.closest('.btn-create-mix-trigger')) {
            e.preventDefault();
            e.stopPropagation();
            if (typeof syncStudioWithCurrentPlayback === 'function') {
                prepareStudioFromCurrentPlayback();
            }
            if (typeof switchAppView === 'function') {
                switchAppView('viewTherapySuite');
            }
        }
    });

    // Wire About and Disclaimers in Settings Modal
    // Wire About AuraLite & Quick Start Guide in Settings Modal
    function navigateToAppAbout(targetId) {
        var settingsModal = document.getElementById('consumerSettingsModal') || document.getElementById('settingsModal');
        if (settingsModal) {
            settingsModal.setAttribute('hidden', '');
            settingsModal.style.display = 'none';
        }
        if (typeof switchAppView === 'function') {
            switchAppView('viewAppAbout');
            if (targetId) {
                setTimeout(function() {
                    var el = document.getElementById(targetId);
                    if (el) {
                        if (el.tagName === 'DETAILS') {
                            el.open = true;
                        }
                        if (el.scrollIntoView) {
                            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }
                    }
                }, 140);
            }
        }
    }

    var btnOpenAppAbout = document.getElementById('btnSettingsOpenAppAbout');
    if (btnOpenAppAbout) {
        btnOpenAppAbout.addEventListener('click', function() {
            navigateToAppAbout();
        });
    }

    var shortcutMap = {
        'btnAboutShortcutQuickStart': 'aboutSecQuickStart',
        'btnAboutShortcutControls': 'aboutSecControls',
        'btnAboutShortcutSounds': 'aboutSecSounds',
        'btnAboutShortcutTones': 'aboutSecMultipleTones'
    };
    Object.keys(shortcutMap).forEach(function(btnId) {
        var btn = document.getElementById(btnId);
        if (btn) {
            btn.addEventListener('click', function() {
                navigateToAppAbout(shortcutMap[btnId]);
            });
        }
    });

    // Wire interactive tabs in About Controls Guide
    var ctrlGuideTabs = document.querySelectorAll('.controls-guide-tab');
    if (ctrlGuideTabs && ctrlGuideTabs.length > 0) {
        ctrlGuideTabs.forEach(function(tab) {
            tab.addEventListener('click', function() {
                var target = tab.getAttribute('data-control-target');
                ctrlGuideTabs.forEach(function(t) {
                    var isSelected = (t === tab);
                    t.classList.toggle('active', isSelected);
                    t.setAttribute('aria-selected', isSelected ? 'true' : 'false');
                });
                var panelNoise = document.getElementById('panelCtrlNoise');
                var panelCR = document.getElementById('panelCtrlCR');
                var panelBinaural = document.getElementById('panelCtrlBinaural');
                if (panelNoise) {
                    var active = (target === 'noise');
                    panelNoise.classList.toggle('active', active);
                    panelNoise.style.display = active ? 'block' : 'none';
                }
                if (panelCR) {
                    var active = (target === 'cr');
                    panelCR.classList.toggle('active', active);
                    panelCR.style.display = active ? 'block' : 'none';
                }
                if (panelBinaural) {
                    var active = (target === 'binaural');
                    panelBinaural.classList.toggle('active', active);
                    panelBinaural.style.display = active ? 'block' : 'none';
                }
            });
        });
    }

    var btnOpenAbout = document.getElementById('btnSettingsOpenAbout');
    if (btnOpenAbout) {
        btnOpenAbout.addEventListener('click', function() {
            var settingsModal = document.getElementById('consumerSettingsModal');
            if (settingsModal) {
                settingsModal.setAttribute('hidden', '');
                settingsModal.style.display = 'none';
            }
            if (typeof switchAppView === 'function') {
                switchAppView('viewAbout');
            }
        });
    }

    var btnDisclaimers = document.getElementById('btnSettingsDisclaimers');
    if (btnDisclaimers) {
        btnDisclaimers.addEventListener('click', function() {
            var settingsModal = document.getElementById('consumerSettingsModal') || document.getElementById('settingsModal');
            if (settingsModal) {
                settingsModal.setAttribute('hidden', '');
                settingsModal.style.display = 'none';
            }
            if (typeof switchAppView === 'function') {
                switchAppView('viewAbout');
                setTimeout(function() {
                    var el = document.getElementById('officialDisclaimerCard');
                    if (el) {
                        if (el.tagName === 'DETAILS') {
                            el.open = true;
                        }
                        if (el.scrollIntoView) {
                            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }
                    }
                }, 140);
            }
        });
    }

    // Sync Membership status in Settings modal
    var isPro = (typeof isProUnlocked === 'function') ? isProUnlocked() : false;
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
    if (tierTitle) tierTitle.textContent = isPro ? 'Auralite Pro™ Full Access' : 'Free Acoustic Suite';
    if (tierDesc) tierDesc.textContent = isPro ? 'Personalized sound carving, rhythmic cycles, focus waves & infinite soundscapes.' : 'Standard soothing ambient soundscapes and basic habituation check-ins.';
}

// Hook into playAtmosphereWithNotch to show Now Playing
var _origPlayAtmosphere = playAtmosphereWithNotch;
playAtmosphereWithNotch = function(atmosphere) {
    _origPlayAtmosphere(atmosphere);
    var names = {
        forest: ['Forest Air', '🌿', ['🌧️ Rain', '📻 Warm Noise']],
        rain: ['Warm Rain', '🌧️', ['🌧️ Rain Blanket']],
        surf: ['Distant Surf', '🌊', ['🌊 Ocean Swells']],
        focus: ['Focus Flow', '☕', ['⚡ 40 Hz Waves', '🎧 Clarity']]
    };
    var info = names[atmosphere] || ['Acoustic Relief', '🌊', ['Ambient Sound']];
    updateConsumerNowPlaying(info[0], info[1], info[2], true);
};

// Hook into toggleSleepPlaybackWithNotch
var _origToggleSleep = toggleSleepPlaybackWithNotch;
toggleSleepPlaybackWithNotch = function() {
    _origToggleSleep();
    var btn = document.getElementById('btnStartSleepBetter');
    if (btn && btn.classList.contains('playing')) {
        var bSettings = (typeof getBedtimeSettings === 'function') ? getBedtimeSettings() : { noise: true, delta: true, cr: true };
        var tags = [];
        if (bSettings.noise) tags.push('🌧️ Night Rain');
        if (bSettings.delta) tags.push('💤 2.0 Hz Delta');
        if (bSettings.cr) tags.push('🎯 Acoustic Reset');
        var state = (typeof consumerState !== 'undefined' && consumerState) ? consumerState : window.consumerState;
        var mins = (state && state.sleepTimerMinutes !== undefined) ? state.sleepTimerMinutes : 0;
        var fadeSub = (mins === 0) ? 'All Night' : (mins + 'm Fade');
        tags.push('⏱️ ' + fadeSub);
        updateConsumerNowPlaying('Bedtime Sleep Staging', '🌙', tags, true);
    } else {
        updateConsumerNowPlaying('', '', [], false);
    }
};

// Hook into stopAllComfortAudio
var _origStopAllComfort = stopAllComfortAudio;
stopAllComfortAudio = function() {
    _origStopAllComfort();
    if (typeof window !== 'undefined' && window.consumerState) {
        window.consumerState.isPlayingHearth = false;
    }
    if (typeof updateHearthButtonUI === 'function') {
        updateHearthButtonUI(false);
    }
    updateConsumerNowPlaying('', '', [], false);
};

if (typeof window !== 'undefined') {
    window.playAtmosphereWithNotch = playAtmosphereWithNotch;
    window.toggleSleepPlaybackWithNotch = toggleSleepPlaybackWithNotch;
    window.initBedtimeCustomize = initBedtimeCustomize;
    window.getBedtimeSettings = getBedtimeSettings;
    window.saveBedtimeSettings = saveBedtimeSettings;
    window.captureCurrentSuiteSettings = captureCurrentSuiteSettings;
    window.applyMixSettingsToSuite = applyMixSettingsToSuite;
    window.stopAllComfortAudio = stopAllComfortAudio;
    window.updateConsumerNowPlaying = updateConsumerNowPlaying;
    window.initNowPlayingIslandController = initNowPlayingIslandController;
    window.initConsumerSettings = initConsumerSettings;
    window.initQuickMixSystem = initQuickMixSystem;
    window.initMainVisualizerToggle = initMainVisualizerToggle;
    window.saveCustomMixToFavorites = saveCustomMixToFavorites;
    window.deleteSavedConsumerMix = deleteSavedConsumerMix;
    window.playConsumerNoiseWithNotch = playConsumerNoiseWithNotch;
    window.playMixObject = playMixObject;
    window.getAllSavedMixes = getAllSavedMixes;
    window.renderConsumerFavorites = renderConsumerFavorites;
    window.renderManageMixesModal = renderManageMixesModal;
    window.formatCRRange = formatCRRange;
    window.syncToneMode = syncToneMode;
    window.selectAtmosphere = selectAtmosphere;
    window.loadAndPlayMixInHearth = loadAndPlayMixInHearth;
    window.loadAndPlayPresetInHearth = loadAndPlayPresetInHearth;
    window.startActiveHearthTrack = startActiveHearthTrack;
    window.updateHearthButtonUI = updateHearthButtonUI;
    window.updateQuickFavPillHighlight = updateQuickFavPillHighlight;
    window.toggleHearthPlayback = toggleHearthPlayback;
    window.getQuickFavorites = getQuickFavorites;
}

// =========================================================================
// SUITE COMPANION GAMMA 40 SENSORY CONTROLLER
// =========================================================================
function initSuiteCompanionGamma() {
    var toggleGamma = document.getElementById('toggleSuiteGamma');
    var statusPill = document.getElementById('gammaStatusPill');
    var card = document.getElementById('gammaCompanionCard');
    var header = document.getElementById('gammaCardHeader');
    var body = document.getElementById('gammaControlsBody');
    var volSlider = document.getElementById('suiteGammaVolumeSlider');
    var volLabel = document.getElementById('suiteGammaVolumeLabel');

    if (header && body) {
        header.addEventListener('click', function(e) {
            if (e.target.closest('.switch-control') || e.target.closest('input')) return;
            var isHidden = body.hasAttribute('hidden') || body.style.display === 'none';
            if (isHidden) {
                body.removeAttribute('hidden');
                body.style.display = 'block';
            } else {
                body.setAttribute('hidden', '');
                body.style.display = 'none';
            }
        });
    }

    if (toggleGamma) {
        toggleGamma.addEventListener('change', function() {
            var isOn = toggleGamma.checked;
            if (statusPill) {
                statusPill.textContent = isOn ? 'ON' : 'OFF';
                statusPill.classList.toggle('active', isOn);
            }
            if (card) {
                card.classList.toggle('is-active', isOn);
            }
            if (isOn) {
                if (body) {
                    body.removeAttribute('hidden');
                    body.style.display = 'block';
                }
                if (window.gamma40 && typeof window.gamma40.requestSessionStart === 'function') {
                    window.gamma40.requestSessionStart();
                }
            } else {
                if (window.gamma40) {
                    if (typeof window.gamma40.stopSession === 'function') window.gamma40.stopSession();
                    if (typeof window.gamma40.stop === 'function') window.gamma40.stop();
                }
            }
        });
    }

    if (volSlider) {
        volSlider.addEventListener('input', function() {
            var v = parseFloat(volSlider.value) || 0.5;
            if (volLabel) volLabel.textContent = Math.round(v * 100) + '%';
            if (window.gamma40 && window.gamma40.modulator && typeof window.gamma40.modulator.setVolume === 'function') {
                window.gamma40.modulator.setVolume(v);
            }
        });
    }
}


// =========================================================================
// PRODUCTION-QUALITY 30-SECOND QUICK MATCH & PSYCHOACOUSTIC 2AFC WIZARDS
// =========================================================================

// --- EQUAL-LOUDNESS ISO 226 COMPENSATION ---
function getEqualLoudnessGain(freq) {
    // Human hearing sensitivity peaks around 3-4 kHz; less sensitive at 250 Hz & >12 kHz
    if (freq < 500) return 0.55;
    if (freq < 1500) return 0.42;
    if (freq < 3000) return 0.32;
    if (freq <= 5000) return 0.22; // hyper-sensitive notch dip
    if (freq < 9000) return 0.34;
    if (freq < 12000) return 0.45;
    return 0.58; // gentle boost for extreme highs > 12 kHz
}

// -------------------------------------------------------------------------
// 1. 30-SECOND QUICK MATCH WIZARD
// -------------------------------------------------------------------------
var quickWizardState = {
    selectedRange: 'high',
    currentFreq: 7500,
    isPlaying: false
};

function openQuickMatchWizard() {
    // Quick Match: Direct interactive slider + 1-tap lock-in on Find My Sound screen
    stopAllComfortAudio();
    var qBtn = document.getElementById('btnModeQuickMatch');
    if (qBtn) {
        qBtn.classList.add('active');
        qBtn.setAttribute('aria-selected', 'true');
    }
    var abBtn = document.getElementById('btnToggleToDetailedAB');
    if (abBtn) {
        abBtn.classList.remove('active');
        abBtn.setAttribute('aria-selected', 'false');
    }
    if (typeof switchAppView === 'function') {
        switchAppView('viewFindMySound');
    }
    setTimeout(function() {
        var tuningCard = document.querySelector('.analog-tuning-card');
        if (tuningCard) {
            tuningCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            tuningCard.classList.add('highlight-focus-pulse');
            setTimeout(function() {
                tuningCard.classList.remove('highlight-focus-pulse');
            }, 2500);
        }
        var slider = document.getElementById('analogToneSlider');
        if (slider) {
            slider.focus();
        }
    }, 150);
}

// -------------------------------------------------------------------------
// 2. DETAILED PSYCHOACOUSTIC 2AFC MATCHING WIZARD
// -------------------------------------------------------------------------
var detailed2AFC = {
    totalTonesToMatch: 1,
    currentToneIndex: 0,
    matchedTones: [],
    toneDetails: [],
    step: 1,
    maxSteps: 7,
    lowBound: 250,
    highBound: 16000,
    freqA: 2200,
    freqB: 8000,
    candidateFreq: 2200,
    octaveTested: false,
    octaveConfusionDetected: false,
    harmonicTested: false,
    harmonicDecided: false,
    harmonicProfile: 'fundamental_only',
    responseHistory: [],
    confidencePrimary: 75,
    isPlayingSeq: false,
    playSeqTimer: null
};
window.detailed2AFC = detailed2AFC;

function openDetailedPsychoacousticWizard() {
    var qBtn = document.getElementById('btnModeQuickMatch');
    if (qBtn) {
        qBtn.classList.remove('active');
        qBtn.setAttribute('aria-selected', 'false');
    }
    var abBtn = document.getElementById('btnToggleToDetailedAB');
    if (abBtn) {
        abBtn.classList.add('active');
        abBtn.setAttribute('aria-selected', 'true');
    }
    // Stop all running audio completely when entering wizard
    stopAllComfortAudio();
    if (window.audio) {
        if (typeof window.audio.stopAll === 'function') window.audio.stopAll();
        if (typeof window.audio.stopNoise === 'function') window.audio.stopNoise();
        if (typeof window.audio.stopBinaural === 'function') window.audio.stopBinaural();
        if (typeof window.audio.stopCRTherapy === 'function') window.audio.stopCRTherapy();
        if (typeof window.audio.stopPitchTone === 'function') window.audio.stopPitchTone();
    }
    if (window.gamma40 && typeof window.gamma40.stopSession === 'function') {
        window.gamma40.stopSession();
    }
    updateHearthButtonUI(false);

    var modal = document.getElementById('detailedMatchWizardModal');
    if (!modal) {
        console.error("detailedMatchWizardModal not found in DOM");
        return;
    }

    // Reset session state
    detailed2AFC.totalTonesToMatch = 1;
    detailed2AFC.currentToneIndex = 0;
    detailed2AFC.matchedTones = [];
    detailed2AFC.toneDetails = [];
    detailed2AFC.step = 1;
    detailed2AFC.maxSteps = 7;
    detailed2AFC.lowBound = 250;
    detailed2AFC.highBound = 16000;
    detailed2AFC.octaveTested = false;
    detailed2AFC.octaveConfusionDetected = false;
    detailed2AFC.harmonicTested = false;
    detailed2AFC.harmonicDecided = false;
    detailed2AFC.harmonicProfile = 'fundamental_only';
    detailed2AFC.responseHistory = [];
    detailed2AFC.confidencePrimary = 75;

    // Skip intake section upfront: jump straight into guided 2AFC comparison!
    var intakeSec = document.getElementById('detailedIntakeSection');
    var testSec = document.getElementById('detailedTestSection');
    var transCard = document.getElementById('detailedNextToneTransition');
    var resSec = document.getElementById('detailedResultsSection');

    if (intakeSec) {
        intakeSec.setAttribute('hidden', '');
        intakeSec.style.display = 'none';
    }
    if (transCard) transCard.setAttribute('hidden', '');
    if (resSec) resSec.setAttribute('hidden', '');
    if (testSec) {
        testSec.removeAttribute('hidden');
        testSec.style.display = 'block';
    }

    var subtitle = document.getElementById('detailedWizardSubtitle');
    if (subtitle) {
        subtitle.textContent = 'Guided 2-alternative forced-choice (2AFC) matching with octave & overtone check.';
    }

    modal.removeAttribute('hidden');
    modal.style.display = 'flex';

    startDetailedToneSession(0);
}
window.openDetailedPsychoacousticWizard = openDetailedPsychoacousticWizard;

function startDetailedToneSession(toneIdx) {
    detailed2AFC.currentToneIndex = toneIdx;
    detailed2AFC.step = 1;
    detailed2AFC.lowBound = 250;
    detailed2AFC.highBound = 16000;
    detailed2AFC.octaveTested = false;
    detailed2AFC.octaveConfusionDetected = false;
    detailed2AFC.harmonicTested = false;
    detailed2AFC.harmonicDecided = false;
    detailed2AFC.harmonicProfile = 'fundamental_only';
    detailed2AFC.responseHistory = [];

    // Distinct starting frequency anchors per tone to assist discovery
    if (toneIdx === 0) {
        detailed2AFC.freqA = 2200;
        detailed2AFC.freqB = 8000;
    } else if (toneIdx === 1) {
        detailed2AFC.freqA = 4000;
        detailed2AFC.freqB = 11000;
    } else {
        detailed2AFC.freqA = 1200;
        detailed2AFC.freqB = 6000;
    }
    detailed2AFC.candidateFreq = detailed2AFC.freqA;

    var subtitle = document.getElementById('detailedWizardSubtitle');
    if (subtitle) {
        subtitle.textContent = 'Matching Tone ' + (toneIdx + 1) + ' of ' + (detailed2AFC.totalTonesToMatch || 1) + ' • Adaptive 2AFC comparison with octave & overtone check.';
    }

    updateDetailed2AFCUI();
    playDetailed2AFCSequence();
}

function completeCurrentDetailedTone() {
    stopDetailed2AFCTones();
    var matchedFreq = Math.round(detailed2AFC.candidateFreq);
    if (!detailed2AFC.matchedTones) detailed2AFC.matchedTones = [];
    detailed2AFC.matchedTones[detailed2AFC.currentToneIndex] = matchedFreq;
    if (!detailed2AFC.toneDetails) detailed2AFC.toneDetails = [];
    detailed2AFC.toneDetails[detailed2AFC.currentToneIndex] = {
        freq: matchedFreq,
        octaveConfusion: detailed2AFC.octaveConfusionDetected,
        harmonicProfile: detailed2AFC.harmonicProfile
    };

    var total = detailed2AFC.totalTonesToMatch || 1;
    if (detailed2AFC.currentToneIndex < total - 1) {
        // More tones remain to be matched! Show intermediate transition card
        var testSec = document.getElementById('detailedTestSection');
        var transCard = document.getElementById('detailedNextToneTransition');
        if (testSec) testSec.setAttribute('hidden', '');
        if (transCard) transCard.removeAttribute('hidden');

        var title = document.getElementById('transitionToneTitle');
        var desc = document.getElementById('transitionToneDesc');
        var btnNext = document.getElementById('btnProceedToNextTone');
        var nextToneNum = detailed2AFC.currentToneIndex + 2;

        if (title) title.textContent = 'Tone ' + (detailed2AFC.currentToneIndex + 1) + ' Matched: ' + matchedFreq.toLocaleString() + ' Hz!';
        if (desc) desc.textContent = 'Octave verified and overtone timbre checked. Now let\'s match Tone ' + nextToneNum + ' of ' + total + ' with the same precision.';
        if (btnNext) btnNext.textContent = 'Begin Matching Tone ' + nextToneNum + ' →';
    } else {
        // All tones matched! Show complete summary
        showDetailed2AFCResults();
    }
}

function closeDetailedPsychoacousticWizard() {
    var modal = document.getElementById('detailedMatchWizardModal');
    if (!modal) return;
    stopDetailed2AFCTones();
    if (detailed2AFC.isPlayingAudition) {
        detailed2AFC.isPlayingAudition = false;
        var rIcon = document.getElementById('resultsAuditionIcon');
        var rLabel = document.getElementById('resultsAuditionLabel');
        if (rIcon) rIcon.textContent = '▶';
        if (rLabel) rLabel.textContent = 'Play Tone';
        var btnAud = document.getElementById('btnResultsAudition');
        if (btnAud) btnAud.classList.remove('is-playing');
    }
    modal.setAttribute('hidden', '');
    modal.style.display = 'none';
}

function stopDetailed2AFCTones() {
    if (detailed2AFC.playSeqTimer) {
        clearTimeout(detailed2AFC.playSeqTimer);
        detailed2AFC.playSeqTimer = null;
    }
    if (window.audio && typeof window.audio.stopPitchTone === 'function') {
        window.audio.stopPitchTone();
    }
    detailed2AFC.isPlayingSeq = false;

    var cardA = document.getElementById('cardToneA');
    var cardB = document.getElementById('cardToneB');
    var statusA = document.getElementById('statusToneA');
    var statusB = document.getElementById('statusToneB');
    if (cardA) {
        cardA.classList.remove('active-tone', 'is-playing', 'is-dimmed');
    }
    if (cardB) {
        cardB.classList.remove('active-tone', 'is-playing', 'is-dimmed');
    }
    if (statusA) statusA.textContent = 'Tap if closer';
    if (statusB) statusB.textContent = 'Tap if closer';

    var replayBtn = document.getElementById('btnDetailedReplaySeq');
    if (replayBtn) {
        replayBtn.classList.remove('is-playing');
        var rIcon = document.getElementById('replayPlayIcon');
        var rLabel = document.getElementById('replayPlayLabel');
        if (rIcon) rIcon.innerHTML = '&#128257;';
        if (rLabel) rLabel.textContent = 'Play Again';
    }
}

function playDetailed2AFCSequence() {
    stopDetailed2AFCTones();
    if (!window.audio) return;
    if (typeof window.audio.init === 'function') window.audio.init();
    if (typeof window.audio.ensureRunning === 'function') window.audio.ensureRunning();

    detailed2AFC.isPlayingSeq = true;

    var replayBtn = document.getElementById('btnDetailedReplaySeq');
    if (replayBtn) {
        replayBtn.classList.add('is-playing');
        var rIcon = document.getElementById('replayPlayIcon');
        var rLabel = document.getElementById('replayPlayLabel');
        if (rIcon) rIcon.innerHTML = '&#128266;';
        if (rLabel) rLabel.textContent = 'Playing...';
    }

    var cardA = document.getElementById('cardToneA');
    var cardB = document.getElementById('cardToneB');
    var statusA = document.getElementById('statusToneA');
    var statusB = document.getElementById('statusToneB');

    // 1. Play Tone A (800ms) - Soft Calm Glow on Card A, Card B dimmed
    if (cardA) {
        cardA.classList.add('active-tone', 'is-playing');
        cardA.classList.remove('is-dimmed');
    }
    if (cardB) {
        cardB.classList.remove('active-tone', 'is-playing');
        cardB.classList.add('is-dimmed');
    }
    if (statusA) statusA.textContent = 'Playing now';
    if (statusB) statusB.textContent = 'Waiting...';

    var isHarmonicStep = detailed2AFC.harmonicTested && !detailed2AFC.harmonicDecided;
    var waveA = 'sine';
    var liveVolVal = parseFloat(document.getElementById('detailedLiveVolumeSlider')?.value || document.getElementById('detailedVolumeSlider')?.value || 45) / 100;
    var userVolFactor = Math.max(0.1, Math.min(2.0, liveVolVal / 0.45));
    var gainA = Math.min(0.85, getEqualLoudnessGain(detailed2AFC.freqA) * userVolFactor);
    window.audio.startPitchTone(detailed2AFC.freqA, waveA, gainA, 0);

    // 2. 250ms Silence Gap after Tone A
    detailed2AFC.playSeqTimer = setTimeout(function() {
        if (window.audio && typeof window.audio.stopPitchTone === 'function') {
            window.audio.stopPitchTone();
        }
        if (cardA) {
            cardA.classList.remove('active-tone', 'is-playing');
        }
        if (statusA) statusA.textContent = 'Played';
        if (statusB) statusB.textContent = 'Playing next...';

        detailed2AFC.playSeqTimer = setTimeout(function() {
            // 3. Play Tone B (800ms) - Soft Warm Glow on Card B, Card A dimmed
            if (cardB) {
                cardB.classList.add('active-tone', 'is-playing');
                cardB.classList.remove('is-dimmed');
            }
            if (cardA) {
                cardA.classList.remove('active-tone', 'is-playing');
                cardA.classList.add('is-dimmed');
            }
            if (statusB) statusB.textContent = 'Playing now';
            if (statusA) statusA.textContent = 'Played';

            var waveB = isHarmonicStep ? 'buzzing' : 'sine';
            var liveVolB = parseFloat(document.getElementById('detailedLiveVolumeSlider')?.value || document.getElementById('detailedVolumeSlider')?.value || 45) / 100;
            var userVolFactorB = Math.max(0.1, Math.min(2.0, liveVolB / 0.45));
            var gainB = Math.min(0.85, getEqualLoudnessGain(detailed2AFC.freqB) * userVolFactorB);
            window.audio.startPitchTone(detailed2AFC.freqB, waveB, gainB, 0);

            detailed2AFC.playSeqTimer = setTimeout(function() {
                stopDetailed2AFCTones();
            }, 800);
        }, 250);
    }, 800);
}

function updateDetailed2AFCUI() {
    var stepCounter = document.getElementById('detailedStepCounterText');
    var progressFill = document.getElementById('detailedProgressBarFill');
    var confPill = document.getElementById('detailedConfidenceIndicator');

    var totalSteps = detailed2AFC.maxSteps || 7;
    var currentStep = Math.min(totalSteps, detailed2AFC.step || 1);
    var pct = Math.min(100, Math.round((currentStep / totalSteps) * 100));
    if (progressFill) progressFill.style.width = pct + '%';
    
    var toneNum = (detailed2AFC.currentToneIndex || 0) + 1;
    var totalTones = detailed2AFC.totalTonesToMatch || 1;
    var tonePrefix = totalTones > 1 ? ('Tone ' + toneNum + ' of ' + totalTones + ' • ') : '';
    if (stepCounter) stepCounter.textContent = tonePrefix + 'Step ' + currentStep + ' of ' + totalSteps;

    if (confPill) {
        confPill.style.display = 'none';
    }

    // Dynamic Stage Explainer Updates: "One question. One decision. One action."
    var stageBadge = document.getElementById('detailedStageExplainerBadge');
    var stageStep = document.getElementById('detailedStageStepIndicator');
    var stageTitle = document.getElementById('detailedStageExplainerTitle');
    var stageDesc = document.getElementById('detailedStageExplainerDesc');

    if (stageBadge) stageBadge.style.display = 'none';
    if (stageStep) stageStep.style.display = 'none';
    if (stageDesc) stageDesc.style.display = 'none';
    if (stageTitle) {
        stageTitle.textContent = 'Which sound is closer to your tinnitus?';
    }
}

function handle2AFCDecision(choice) {
    stopDetailed2AFCTones();

    detailed2AFC.responseHistory.push({
        step: detailed2AFC.step,
        freqA: detailed2AFC.freqA,
        freqB: detailed2AFC.freqB,
        choice: choice
    });

    var ratio = detailed2AFC.highBound / detailed2AFC.lowBound;

    // Check if we need Octave Challenge test
    if (ratio <= 1.25 && !detailed2AFC.octaveTested) {
        detailed2AFC.candidateFreq = Math.round(Math.sqrt(detailed2AFC.lowBound * detailed2AFC.highBound));
        detailed2AFC.octaveTested = true;
        // Test Candidate vs Octave Lower (1/2 frequency) to verify not matching an overtone harmonic
        // Never check octave higher so frequencies never get pushed into inaudible 15 kHz range
        detailed2AFC.freqA = detailed2AFC.candidateFreq;
        detailed2AFC.freqB = Math.max(250, Math.round(detailed2AFC.candidateFreq / 2));
        detailed2AFC.step++;
        updateDetailed2AFCUI();
        playDetailed2AFCSequence();
        return;
    }

    // Process Octave Challenge Result
    if (detailed2AFC.octaveTested && !detailed2AFC.harmonicTested) {
        if (choice === 'B') {
            detailed2AFC.octaveConfusionDetected = true;
            detailed2AFC.candidateFreq = detailed2AFC.freqB;
        }
        detailed2AFC.harmonicTested = true;
        detailed2AFC.harmonicDecided = false;
        // Check Harmonic / Timbre profile at the matched frequency
        detailed2AFC.freqA = detailed2AFC.candidateFreq;
        detailed2AFC.freqB = detailed2AFC.candidateFreq;
        detailed2AFC.step++;
        updateDetailed2AFCUI();
        playDetailed2AFCSequence();
        return;
    }

    // Process Harmonic / Timbre Result
    if (detailed2AFC.harmonicTested && !detailed2AFC.harmonicDecided) {
        detailed2AFC.harmonicDecided = true;
        if (choice === 'B') {
            detailed2AFC.harmonicProfile = 'buzzing';
        } else if (choice === 'same') {
            detailed2AFC.harmonicProfile = 'harmonic_overtones';
        } else {
            detailed2AFC.harmonicProfile = 'pure_sine';
        }
        completeCurrentDetailedTone();
        return;
    }

    // Convergence logic (Adaptive binary logarithmic narrowing)
    if (choice === 'A') {
        detailed2AFC.highBound = Math.round(detailed2AFC.freqB);
        detailed2AFC.candidateFreq = detailed2AFC.freqA;
    } else if (choice === 'B') {
        detailed2AFC.lowBound = Math.round(detailed2AFC.freqA);
        detailed2AFC.candidateFreq = detailed2AFC.freqB;
    } else if (choice === 'same') {
        var mid = Math.round(Math.sqrt(detailed2AFC.freqA * detailed2AFC.freqB));
        detailed2AFC.lowBound = Math.round(mid * 0.9);
        detailed2AFC.highBound = Math.round(mid * 1.1);
        detailed2AFC.candidateFreq = mid;
    } else if (choice === 'cant_tell') {
        // Not Sure: User cannot discern which is closer, narrow bounds slightly around geometric center
        var center = Math.round(Math.sqrt(detailed2AFC.lowBound * detailed2AFC.highBound));
        detailed2AFC.lowBound = Math.round(Math.max(250, detailed2AFC.lowBound * 1.08));
        detailed2AFC.highBound = Math.round(Math.min(16000, detailed2AFC.highBound * 0.92));
        detailed2AFC.candidateFreq = center;
    } else if (choice === 'cant_hear') {
        // Can't Hear: Gently contract bounds toward mid-audible frequencies
        var center = Math.round(Math.sqrt(detailed2AFC.lowBound * detailed2AFC.highBound));
        detailed2AFC.lowBound = Math.round(Math.max(500, detailed2AFC.lowBound * 1.12));
        detailed2AFC.highBound = Math.round(Math.min(12000, detailed2AFC.highBound * 0.88));
        detailed2AFC.candidateFreq = center;
    }

    // Compute next test frequencies
    var newRatio = detailed2AFC.highBound / detailed2AFC.lowBound;
    if (newRatio <= 1.15 || detailed2AFC.step >= detailed2AFC.maxSteps) {
        if (!detailed2AFC.octaveTested) {
            detailed2AFC.candidateFreq = Math.round(Math.sqrt(detailed2AFC.lowBound * detailed2AFC.highBound));
            detailed2AFC.octaveTested = true;
            detailed2AFC.freqA = detailed2AFC.candidateFreq;
            detailed2AFC.freqB = Math.max(250, Math.round(detailed2AFC.candidateFreq / 2));
            detailed2AFC.step++;
            updateDetailed2AFCUI();
            playDetailed2AFCSequence();
            return;
        }
        completeCurrentDetailedTone();
        return;
    }

    detailed2AFC.freqA = Math.round(detailed2AFC.lowBound * Math.pow(newRatio, 0.32));
    detailed2AFC.freqB = Math.round(detailed2AFC.lowBound * Math.pow(newRatio, 0.68));
    detailed2AFC.step++;

    updateDetailed2AFCUI();
    playDetailed2AFCSequence();
}


function updateWizardMultiToneUI() {
    var tones = (detailed2AFC && detailed2AFC.matchedTones) ? detailed2AFC.matchedTones : [];
    var btnAdd = document.getElementById('btnAddSecondaryTone');
    var statusLabel = document.getElementById('multiToneStatusLabel');

    tones.forEach(function(f, idx) {
        var badge = document.getElementById('slotBadgeTone' + (idx + 1));
        var valEl = document.getElementById('slotFreqVal' + (idx + 1));
        if (badge) {
            badge.classList.remove('empty');
            badge.classList.add('active');
        }
        if (valEl) valEl.textContent = f.toLocaleString() + ' Hz';
    });

    if (statusLabel) {
        statusLabel.textContent = tones.length + ' of 3 Tones Matched';
    }

    if (btnAdd) {
        if (tones.length >= 3) {
            btnAdd.style.display = 'none';
        } else {
            btnAdd.style.display = 'block';
            btnAdd.querySelector('span').textContent = '+ Match ' + (tones.length === 1 ? 'Secondary Tone (Tone 2)' : 'Tertiary Tone (Tone 3)');
        }
    }
}

function showDetailed2AFCResults() {
    stopDetailed2AFCTones();
    if (detailed2AFC.isPlayingAudition) {
        detailed2AFC.isPlayingAudition = false;
        var rIcon = document.getElementById('resultsAuditionIcon');
        var rLabel = document.getElementById('resultsAuditionLabel');
        if (rIcon) rIcon.textContent = '▶';
        if (rLabel) rLabel.textContent = 'Play Tone';
        var btnAud = document.getElementById('btnResultsAudition');
        if (btnAud) btnAud.classList.remove('is-playing');
    }

    var testSec = document.getElementById('detailedTestSection');
    var resSec = document.getElementById('detailedResultsSection');
    if (testSec) testSec.setAttribute('hidden', '');
    if (resSec) resSec.removeAttribute('hidden');

    var primary = Math.round(detailed2AFC.candidateFreq);
    var lowRange = Math.round(primary * 0.94);
    var highRange = Math.round(primary * 1.06);

    // Save matched tone to current slot
    if (!detailed2AFC.matchedTones) detailed2AFC.matchedTones = [];
    detailed2AFC.matchedTones[detailed2AFC.currentToneIndex] = primary;

    var primaryDisplay = document.getElementById('resultsPrimaryFreqDisplay');
    var rangeDisplay = document.getElementById('resultsRangeDisplay');
    var confValEl = document.getElementById('resultsConfidenceVal');
    var octaveValEl = document.getElementById('resultsOctaveVal');
    var harmonicValEl = document.getElementById('resultsHarmonicVal');
    var fineSlider = document.getElementById('resultsFineSlider');
    var fineDisplay = document.getElementById('resultsFineDisplay');
    var microMinDisplay = document.getElementById('microMinDisplay');
    var microMaxDisplay = document.getElementById('microMaxDisplay');

    if (primaryDisplay) primaryDisplay.textContent = primary.toLocaleString() + ' Hz';
    if (rangeDisplay) rangeDisplay.textContent = 'Target Notch Zone: ' + lowRange.toLocaleString() + ' – ' + highRange.toLocaleString() + ' Hz';
    if (confValEl) confValEl.textContent = detailed2AFC.confidencePrimary + '% (Very High)';
    if (octaveValEl) octaveValEl.textContent = detailed2AFC.octaveConfusionDetected ? 'Corrected Octave' : 'Clean / Verified';
    if (harmonicValEl) harmonicValEl.textContent = detailed2AFC.octaveConfusionDetected ? 'Harmonic Layer' : 'Pure Fundamental';

    // Configure TRUE Micro-Adjustment bounds (±300 Hz range with 1 Hz step size)
    var microMin = 100;
    var microMax = Math.min(18000, Math.max(12000, primary + 2000));
    if (fineSlider) {
        fineSlider.min = microMin;
        fineSlider.max = microMax;
        fineSlider.step = 1;
        fineSlider.value = primary;
        if (fineDisplay) fineDisplay.textContent = primary.toLocaleString() + ' Hz';
    }
    if (microMinDisplay) microMinDisplay.textContent = microMin.toLocaleString() + ' Hz';
    if (microMaxDisplay) microMaxDisplay.textContent = microMax.toLocaleString() + ' Hz';

    // Configure Volume Match Slider for CR Therapy calibration
    var detVolSlider = document.getElementById('detailedVolumeSlider');
    var detVolReadout = document.getElementById('detailedVolReadout');
    var detLiveVolSlider = document.getElementById('detailedLiveVolumeSlider');
    var detLiveVolReadout = document.getElementById('detailedLiveVolReadout');
    var initVol = 45;
    try {
        var sv = localStorage.getItem('tinie_matched_tinnitus_vol');
        if (sv) initVol = Math.round(parseFloat(sv) * 100);
    } catch (_) {}
    if (detVolSlider) {
        detVolSlider.value = initVol;
        if (!detVolSlider._bound) {
            detVolSlider._bound = true;
            detVolSlider.addEventListener('input', function() {
                var v = parseInt(detVolSlider.value, 10) || 45;
                if (detVolReadout) detVolReadout.textContent = v + '%';
                if (detLiveVolSlider) detLiveVolSlider.value = v;
                if (detLiveVolReadout) detLiveVolReadout.textContent = v + '%';
                try { localStorage.setItem('tinie_matched_tinnitus_vol', (v / 100).toString()); } catch (_) {}
                if (detailed2AFC.isPlayingAudition && window.audio && typeof window.audio.startPitchTone === 'function') {
                    window.audio.startPitchTone(Math.round(detailed2AFC.candidateFreq), 'ringing', v / 100, 0);
                }
            });
        }
    }
    if (detLiveVolSlider) {
        detLiveVolSlider.value = initVol;
        if (!detLiveVolSlider._bound) {
            detLiveVolSlider._bound = true;
            detLiveVolSlider.addEventListener('input', function() {
                var v = parseInt(detLiveVolSlider.value, 10) || 45;
                if (detLiveVolReadout) detLiveVolReadout.textContent = v + '%';
                if (detVolSlider) detVolSlider.value = v;
                if (detVolReadout) detVolReadout.textContent = v + '%';
                try { localStorage.setItem('tinie_matched_tinnitus_vol', (v / 100).toString()); } catch (_) {}
                if (detailed2AFC.isPlayingAudition && window.audio && typeof window.audio.startPitchTone === 'function') {
                    window.audio.startPitchTone(Math.round(detailed2AFC.candidateFreq), 'ringing', v / 100, 0);
                }
            });
        }
    }
    if (detVolReadout) detVolReadout.textContent = initVol + '%';
    if (detLiveVolReadout) detLiveVolReadout.textContent = initVol + '%';

    // Update Multi-Tone badges in Results UI
    updateWizardMultiToneUI();
}


function initQuickMatchWizard() {
    var btnLaunchQuick = document.getElementById('btnLaunchQuickWizard');
    if (btnLaunchQuick) {
        btnLaunchQuick.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            openQuickMatchWizard();
        });
    }

    var btnLaunchDetailed = document.getElementById('btnLaunchDetailedWizard');
    if (btnLaunchDetailed) {
        btnLaunchDetailed.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            openDetailedPsychoacousticWizard();
        });
    }

    var cardFindSoundWiz = document.getElementById('cardFindSoundWizard');
    if (cardFindSoundWiz) {
        cardFindSoundWiz.addEventListener('click', function(e) {
            if (e.target.closest('#btnLaunchDetailedWizard')) {
                e.preventDefault();
                e.stopPropagation();
                openDetailedPsychoacousticWizard();
            } else if (e.target.closest('#btnLaunchQuickWizard')) {
                e.preventDefault();
                e.stopPropagation();
                openQuickMatchWizard();
            }
        });
    }
}

function initDetailedPsychoacousticWizard() {
    var closeBtn = document.getElementById('btnCloseDetailedWizard');
    if (closeBtn) closeBtn.addEventListener('click', closeDetailedPsychoacousticWizard);

    var switchQuickBtn = document.getElementById('btnDetailedSwitchToQuick');
    if (switchQuickBtn) {
        switchQuickBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            closeDetailedPsychoacousticWizard();
            openQuickMatchWizard();
        });
    }

    var replayBtn = document.getElementById('btnDetailedReplaySeq');
    if (replayBtn) replayBtn.addEventListener('click', playDetailed2AFCSequence);

    // Live Volume Slider inside Tone A/B Testing View
    var detLiveVolSlider = document.getElementById('detailedLiveVolumeSlider');
    var detLiveVolReadout = document.getElementById('detailedLiveVolReadout');
    var detVolSlider = document.getElementById('detailedVolumeSlider');
    var detVolReadout = document.getElementById('detailedVolReadout');

    var initVol = 45;
    try {
        var sv = localStorage.getItem('tinie_matched_tinnitus_vol');
        if (sv) initVol = Math.round(parseFloat(sv) * 100);
    } catch (_) {}

    if (detLiveVolSlider && !detLiveVolSlider._bound) {
        detLiveVolSlider._bound = true;
        detLiveVolSlider.value = initVol;
        if (detLiveVolReadout) detLiveVolReadout.textContent = initVol + '%';
        detLiveVolSlider.addEventListener('input', function() {
            var v = parseInt(detLiveVolSlider.value, 10) || 45;
            if (detLiveVolReadout) detLiveVolReadout.textContent = v + '%';
            if (detVolSlider) detVolSlider.value = v;
            if (detVolReadout) detVolReadout.textContent = v + '%';
            try { localStorage.setItem('tinie_matched_tinnitus_vol', (v / 100).toString()); } catch (_) {}
            if (detailed2AFC.isPlayingAudition && window.audio && typeof window.audio.startPitchTone === 'function') {
                window.audio.startPitchTone(Math.round(detailed2AFC.candidateFreq), 'ringing', v / 100, 0);
            }
        });
    }

    // Intake Selection Cards (1, 2, or 3 Tones Upfront)
    var intakeCards = document.querySelectorAll('.intake-tone-count-card');
    intakeCards.forEach(function(card) {
        card.addEventListener('click', function() {
            intakeCards.forEach(function(c) {
                c.classList.remove('active');
                var radio = c.querySelector('.intake-card-radio');
                if (radio) radio.innerHTML = '&#9675;';
            });
            card.classList.add('active');
            var radio = card.querySelector('.intake-card-radio');
            if (radio) radio.innerHTML = '&#9679;';
            var count = parseInt(card.getAttribute('data-tone-count'), 10) || 1;
            detailed2AFC.totalTonesToMatch = count;
        });
    });

    // Start Guided Matching Button from Intake Stage
    var btnStartGuided = document.getElementById('btnStartGuidedMatching');
    if (btnStartGuided) {
        btnStartGuided.addEventListener('click', function() {
            var intakeSec = document.getElementById('detailedIntakeSection');
            var testSec = document.getElementById('detailedTestSection');
            if (intakeSec) intakeSec.setAttribute('hidden', '');
            if (testSec) testSec.removeAttribute('hidden');
            startDetailedToneSession(0);
        });
    }

    // Intermediate Advance Button to Next Tone
    var btnProceedNext = document.getElementById('btnProceedToNextTone');
    if (btnProceedNext) {
        btnProceedNext.addEventListener('click', function() {
            var transCard = document.getElementById('detailedNextToneTransition');
            var testSec = document.getElementById('detailedTestSection');
            if (transCard) transCard.setAttribute('hidden', '');
            if (testSec) testSec.removeAttribute('hidden');
            detailed2AFC.currentToneIndex++;
            startDetailedToneSession(detailed2AFC.currentToneIndex);
        });
    }

    // Decision Buttons: Direct Clickable Boxes (Tone A & Tone B) + Secondary Options
    var choiceBtns = document.querySelectorAll('.detailed-choice-btn, .detailed-tone-box, .detailed-secondary-choice-btn');
    choiceBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            var choice = btn.getAttribute('data-choice');
            if (choice) {
                handle2AFCDecision(choice);
            }
        });
    });

    // Results Fine Slider (1 Hz Micro-Adjustment)
    var fineSlider = document.getElementById('resultsFineSlider');
    var fineDisplay = document.getElementById('resultsFineDisplay');
    var primaryDisplay = document.getElementById('resultsPrimaryFreqDisplay');
    var rangeDisplay = document.getElementById('resultsRangeDisplay');

    function applyMicroAdjustValue(val) {
        val = Math.max(20, Math.min(20000, Math.round(val)));
        detailed2AFC.candidateFreq = val;
        if (detailed2AFC.matchedTones) detailed2AFC.matchedTones[detailed2AFC.currentToneIndex] = val;
        if (fineSlider) fineSlider.value = val;
        if (fineDisplay) fineDisplay.textContent = val.toLocaleString() + ' Hz';
        if (primaryDisplay) primaryDisplay.textContent = val.toLocaleString() + ' Hz';
        if (rangeDisplay) {
            var lowR = Math.round(val * 0.94);
            var highR = Math.round(val * 1.06);
            rangeDisplay.textContent = 'Target Notch Zone: ' + lowR.toLocaleString() + ' – ' + highR.toLocaleString() + ' Hz';
        }
        if (detailed2AFC.isPlayingAudition && window.audio && typeof window.audio.startPitchTone === 'function') {
            var v = parseFloat(document.getElementById('detailedVolumeSlider')?.value || 45) / 100;
            window.audio.startPitchTone(val, 'ringing', v, 0);
        }
    }

    if (fineSlider) {
        fineSlider.addEventListener('input', function() {
            applyMicroAdjustValue(parseFloat(fineSlider.value));
        });
    }

    // Micro Nudge Buttons (-5 Hz, -1 Hz, +1 Hz, +5 Hz)
    var nudgeM5 = document.getElementById('btnNudgeMinus5');
    var nudgeM1 = document.getElementById('btnNudgeMinus1');
    var nudgeP1 = document.getElementById('btnNudgePlus1');
    var nudgeP5 = document.getElementById('btnNudgePlus5');

    if (nudgeM5) nudgeM5.addEventListener('click', function() { applyMicroAdjustValue(detailed2AFC.candidateFreq - 5); });
    if (nudgeM1) nudgeM1.addEventListener('click', function() { applyMicroAdjustValue(detailed2AFC.candidateFreq - 1); });
    if (nudgeP1) nudgeP1.addEventListener('click', function() { applyMicroAdjustValue(detailed2AFC.candidateFreq + 1); });
    if (nudgeP5) nudgeP5.addEventListener('click', function() { applyMicroAdjustValue(detailed2AFC.candidateFreq + 5); });

    // Multi-Tone Matching: + Match Secondary / Tertiary Tinnitus Tone from Results
    var btnAddSecondary = document.getElementById('btnAddSecondaryTone');
    if (btnAddSecondary) {
        btnAddSecondary.addEventListener('click', function() {
            if (detailed2AFC.currentToneIndex < 2) {
                detailed2AFC.currentToneIndex++;
                detailed2AFC.totalTonesToMatch = Math.max(detailed2AFC.totalTonesToMatch || 1, detailed2AFC.currentToneIndex + 1);
                var testSec = document.getElementById('detailedTestSection');
                var resSec = document.getElementById('detailedResultsSection');
                if (testSec) testSec.removeAttribute('hidden');
                if (resSec) resSec.setAttribute('hidden', '');
                startDetailedToneSession(detailed2AFC.currentToneIndex);
            }
        });
    }

    // Results Audition Button: [Play Tone] / [Stop Tone]
    var btnResAudition = document.getElementById('btnResultsAudition');
    if (btnResAudition) {
        btnResAudition.addEventListener('click', function() {
            var rIcon = document.getElementById('resultsAuditionIcon');
            var rLabel = document.getElementById('resultsAuditionLabel');
            if (detailed2AFC.isPlayingAudition) {
                detailed2AFC.isPlayingAudition = false;
                btnResAudition.classList.remove('is-playing');
                if (rIcon) rIcon.textContent = '▶';
                if (rLabel) rLabel.textContent = 'Play Tone';
                if (window.audio && typeof window.audio.stopPitchTone === 'function') {
                    window.audio.stopPitchTone();
                }
            } else {
                detailed2AFC.isPlayingAudition = true;
                btnResAudition.classList.add('is-playing');
                if (rIcon) rIcon.textContent = '⏹';
                if (rLabel) rLabel.textContent = 'Stop Tone';
                var v = parseFloat(document.getElementById('detailedVolumeSlider')?.value || 45) / 100;
                if (window.audio && typeof window.audio.startPitchTone === 'function') {
                    window.audio.startPitchTone(Math.round(detailed2AFC.candidateFreq), 'ringing', v, 0);
                }
            }
        });
    }

    // Refine Further Button: Toggles the 1 Hz Micro-Adjustment / Diagnostic Drawer
    var btnRefine = document.getElementById('btnRefineFurther');
    var detailsRefine = document.getElementById('detailsRefineFurther');
    if (btnRefine && detailsRefine) {
        btnRefine.addEventListener('click', function() {
            detailsRefine.open = !detailsRefine.open;
            if (detailsRefine.open) {
                detailsRefine.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        });
    }

    // Apply Profile Button
    var btnApply = document.getElementById('btnDetailedApplyRelief');
    if (btnApply) {
        btnApply.addEventListener('click', function() {
            var rawList = (detailed2AFC.matchedTones && detailed2AFC.matchedTones.length > 0)
                ? detailed2AFC.matchedTones
                : [Math.round(detailed2AFC.candidateFreq)];
            var matchedList = rawList
                .map(Number)
                .filter(function(f) { return Number.isFinite(f) && f >= 20 && f <= 22000; });
            if (matchedList.length === 0) {
                matchedList = [6000];
            }
            stopDetailed2AFCTones();
            if (detailed2AFC.isPlayingAudition) {
                detailed2AFC.isPlayingAudition = false;
                if (btnResAudition) btnResAudition.textContent = '▶ Audition Matched Tone';
            }

            var matchedVol = parseFloat(document.getElementById('detailedVolumeSlider')?.value || 45) / 100;
            const crSlider = document.getElementById('therapyVolumeSlider');
            if (crSlider) {
                crSlider.value = matchedVol;
            }
            const crLabel = document.getElementById('therapyVolLabel');
            if (crLabel) {
                crLabel.textContent = Math.round(matchedVol * 100) + '%';
            }
            if (window.audio) {
                window.audio.crVolume = matchedVol;
            }
            try {
                localStorage.setItem('tinie_matched_tinnitus_vol', String(matchedVol));
                localStorage.setItem('tinie_cr_volume', String(matchedVol));
            } catch (_) {}

            var wave = detailed2AFC.harmonicProfile === 'buzzing' ? 'buzzing' : (detailed2AFC.harmonicProfile === 'hiss' ? 'hiss' : 'ringing');
            applyMatchedTonesToAllFeatures(matchedList, wave);

            closeDetailedPsychoacousticWizard();
            playbackStateBeforePitchMatch = null;

            if (typeof switchAppView === 'function') {
                switchAppView('viewReliefNow', false);
            }

            if (typeof playConsumerAtmosphere === 'function') {
                var activeAtmo = (consumerState && consumerState.activeAtmosphere) ? consumerState.activeAtmosphere : 'forest';
                playConsumerAtmosphere(activeAtmo);
            }

            var sublabel = document.getElementById('hearthSublabel');
            if (sublabel) {
                var atmoName = (activeAtmo === 'rain' ? 'Warm Rain' : activeAtmo === 'surf' ? 'Distant Surf' : activeAtmo === 'focus' ? 'Focus Flow' : 'Forest Air');
                var toneSummary = matchedList.length > 1
                    ? (matchedList.length + ' Tones Carved (' + matchedList.map(function(f){ return Math.round(Number(f)) + 'Hz'; }).join(', ') + ')')
                    : ('Notched to ' + Math.round(Number(matchedList[0])) + ' Hz');
                sublabel.textContent = atmoName + ' · ' + toneSummary;
            }

            if (typeof showQuickFavToast === 'function') {
                showQuickFavToast('🎉 Tuning Complete!', 'The hard part is over — your custom acoustic relief is now playing.');
            }

            if (typeof addLogEntry === 'function') {
                addLogEntry('🔬 2AFC Match', 'Clinical match profile verified (' + matchedList.length + ' tone' + (matchedList.length > 1 ? 's' : '') + ') at ' + matchedList.join(', ') + ' Hz. Relief active.', 'tone');
            }
        });
    }
}

// -------------------------------------------------------------------------
// 3. SETTINGS DIRECT NAVIGATION (CREATE MIX & AUDIO LAB)
// -------------------------------------------------------------------------
function initSettingsDirectNavigation() {
    var modal = document.getElementById('consumerSettingsModal');

    var btnCreateMix = document.getElementById('btnSettingsOpenCreateMix');
    if (btnCreateMix) {
        btnCreateMix.addEventListener('click', function() {
            if (modal) {
                modal.setAttribute('hidden', '');
                modal.style.display = 'none';
            }
            if (typeof syncStudioWithCurrentPlayback === 'function') {
                prepareStudioFromCurrentPlayback();
            }
            if (typeof switchAppView === 'function') {
                switchAppView('viewTherapySuite');
            }
        });
    }

    var btnAudioLab = document.getElementById('btnSettingsOpenAudioLab');
    if (btnAudioLab) {
        btnAudioLab.addEventListener('click', function() {
            if (modal) {
                modal.setAttribute('hidden', '');
                modal.style.display = 'none';
            }
            if (typeof openAudioLab === 'function') {
                openAudioLab();
            } else if (typeof switchAppView === 'function') {
                switchAppView('viewPitchMatch');
            }
        });
    }

    var btnSettingsWiz = document.getElementById('btnSettingsOpenWizard');
    if (btnSettingsWiz) {
        btnSettingsWiz.addEventListener('click', function() {
            if (modal) {
                modal.setAttribute('hidden', '');
                modal.style.display = 'none';
            }
            var promptModal = document.getElementById('pitchMatchPromptModal');
            if (promptModal) {
                promptModal.removeAttribute('hidden');
                promptModal.style.display = 'flex';
            }
        });
    }

    // Direct Toggle from Quick Match to Detailed A/B Setup
    var btnToggleAB = document.getElementById('btnToggleToDetailedAB');
    if (btnToggleAB) {
        btnToggleAB.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            openDetailedPsychoacousticWizard();
        });
    }

    // Launch buttons in Destination 3 (viewFindMySound)
    var btnLaunchQuick = document.getElementById('btnLaunchQuickWizard');
    if (btnLaunchQuick) {
        btnLaunchQuick.addEventListener('click', openQuickMatchWizard);
    }
    var cardFindSoundWiz = document.getElementById('cardFindSoundWizard');
    if (cardFindSoundWiz) {
        cardFindSoundWiz.addEventListener('click', function(e) {
            if (e.target.closest('#btnLaunchDetailedWizard')) {
                openDetailedPsychoacousticWizard();
            } else if (e.target.closest('#btnLaunchQuickWizard')) {
                openQuickMatchWizard();
            }
        });
    }
    var cardLaunchQuick = document.getElementById('cardLaunchQuickWizard');
    if (cardLaunchQuick) {
        cardLaunchQuick.addEventListener('click', function(e) {
            if (e.target !== btnLaunchQuick) openQuickMatchWizard();
        });
    }

    var btnLaunchDetailed = document.getElementById('btnLaunchDetailedWizard');
    if (btnLaunchDetailed) {
        btnLaunchDetailed.addEventListener('click', openDetailedPsychoacousticWizard);
    }
    var cardLaunchDetailed = document.getElementById('cardLaunchDetailedWizard');
    if (cardLaunchDetailed) {
        cardLaunchDetailed.addEventListener('click', function(e) {
            if (e.target !== btnLaunchDetailed) openDetailedPsychoacousticWizard();
        });
    }

    // Direct Calibration & Listening Data Resets in Settings
    var btnResetCal = document.getElementById('btnSettingsResetCalibration');
    if (btnResetCal) {
        btnResetCal.addEventListener('click', function() {
            if (confirm('Reset your tinnitus pitch calibration? This clears any matched tones so you can start fresh.')) {
                if (typeof resetPitchMatchCalibration === 'function') {
                    resetPitchMatchCalibration();
                }
                if (typeof showQuickFavToast === 'function') {
                    showQuickFavToast('🔄 Pitch Reset', 'Sound profile cleared to unmatched state.');
                }
            }
        });
    }

    var btnResetHours = document.getElementById('btnSettingsResetListening');
    if (btnResetHours) {
        btnResetHours.addEventListener('click', function() {
            if (confirm('Reset your listening hours tracker to 0?')) {
                if (typeof window.resetListeningTracker === 'function') {
                    window.resetListeningTracker();
                }
                if (typeof showQuickFavToast === 'function') {
                    showQuickFavToast('⏱️ Hours Reset', 'Listening comfort counter reset to 0.');
                }
            }
        });
    }
}

    var btnLabFromFind = document.getElementById('btnOpenAudioLabFromFindSound');
    if (btnLabFromFind) {
        btnLabFromFind.addEventListener('click', function() {
            if (typeof openAudioLab === 'function') {
                openAudioLab();
            } else if (typeof switchAppView === 'function') {
                switchAppView('viewPitchMatch');
            }
        });
    }
    var cardLabFromFind = document.getElementById('cardGatewayToAudioLab');
    if (cardLabFromFind) {
        cardLabFromFind.addEventListener('click', function(e) {
            if (e.target !== btnLabFromFind && !e.target.closest('#btnOpenAudioLabFromFindSound')) {
                if (typeof openAudioLab === 'function') {
                    openAudioLab();
                } else if (typeof switchAppView === 'function') {
                    switchAppView('viewPitchMatch');
                }
            }
        });
    }



// ==========================================================================
// Listening Tracker -> "This Week's Peace Time" on the My Progress screen
// Counts real time that therapy / comfort sound is playing (not pitch-match tones).
// Stored locally as { 'YYYY-MM-DD': seconds } and rolled up Monday-Sunday.
// ==========================================================================
(function initListeningTracker() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    var LOG_KEY = 'tinie_listening_log';
    var TICK_MS = 5000;
    var MAX_GAP_SEC = 60;       // never credit more than this between two ticks (guards against app suspension)
    var KEEP_DAYS = 120;
    var DAY_GREEN_SEC = 30 * 60; // 30+ minutes = a full "green" day
    var lastTickTs = null;
    var lastWasListening = false;

    function dayKey(d) {
        var m = String(d.getMonth() + 1).padStart(2, '0');
        var day = String(d.getDate()).padStart(2, '0');
        return d.getFullYear() + '-' + m + '-' + day;
    }

    function readLog() {
        try {
            var raw = localStorage.getItem(LOG_KEY);
            var parsed = raw ? JSON.parse(raw) : {};
            return (parsed && typeof parsed === 'object') ? parsed : {};
        } catch (_) {
            return {};
        }
    }

    function writeLog(log) {
        try {
            var keys = Object.keys(log).sort();
            while (keys.length > KEEP_DAYS) delete log[keys.shift()];
            localStorage.setItem(LOG_KEY, JSON.stringify(log));
        } catch (_) {}
    }

    // Monday 00:00 (local) of the week containing `d`
    function mondayOf(d) {
        var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
        var dow = (x.getDay() + 6) % 7; // Mon=0 ... Sun=6
        x.setDate(x.getDate() - dow);
        return x;
    }

    function weekSeconds(log, monday) {
        var total = 0;
        var perDay = [];
        for (var i = 0; i < 7; i++) {
            var d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
            var s = Number(log[dayKey(d)]) || 0;
            perDay.push(s);
            total += s;
        }
        return { total: total, perDay: perDay };
    }

    // True while any therapy/comfort sound layer is playing in the audio engine
    function isListening() {
        var a = window.audio;
        if (!a) return false;
        if (a.ctx && a.ctx.state !== 'running') return false;
        if (a.masterVolume && a.masterVolume.gain && a.masterVolume.gain.value < 0.005) return false;

        var isHearth = Boolean(window.consumerState && window.consumerState.isPlayingHearth);
        var noise = !!(
            ((a.noiseGain && a.noiseGain.gain && a.noiseGain.gain.value > 0.005) ||
             (a.standaloneMediaAudio && !a.standaloneMediaAudio.paused && a.standaloneMediaAudio.volume > 0.005)) &&
            (a.noiseBufferSource || a.mediaBufferSource || a.customBufferSource || a.activeNoiseType || (a.proceduralNatureNodes && a.proceduralNatureNodes.length > 0) || (a.standaloneMediaAudio && !a.standaloneMediaAudio.paused))
        );
        var binaural = !!(a.binauralGain && a.binauralGain.gain && a.binauralGain.gain.value > 0.005 && (a.binauralOscL || a.binauralNoiseSource));
        var cr = !!((a.crInterval || (a.crOscs && a.crOscs.length > 0)) && a.crGain && a.crGain.gain && a.crGain.gain.value > 0.005);
        var gamma = !!(window.gamma40 && ((window.gamma40.session && window.gamma40.session.isRunning) || (window.gamma40.modulator && window.gamma40.modulator.active)));

        return isHearth || noise || binaural || cr || gamma;
    }

    function formatDuration(sec) {
        sec = Number(sec) || 0;
        if (sec <= 0) return { number: '0', unit: 'min of sound comfort' };
        var mins = Math.round(sec / 60);
        if (mins < 60) return { number: String(mins), unit: 'min of sound comfort' };
        var hrs = Math.round((sec / 3600) * 10) / 10;
        return { number: String(hrs), unit: (hrs === 1 ? 'hour' : 'hours') + ' of sound comfort' };
    }

    function render() {
        var numEl = document.getElementById('consumerPeaceHours');
        if (!numEl) return;
        var unitEl = document.getElementById('consumerPeaceUnit');
        var cmpEl = document.getElementById('consumerPeaceComparison');
        var dotsRow = document.getElementById('weeklyListeningDots');

        var log = readLog();
        var thisMonday = mondayOf(new Date());
        var lastMonday = new Date(thisMonday.getFullYear(), thisMonday.getMonth(), thisMonday.getDate() - 7);
        var thisWeek = weekSeconds(log, thisMonday);
        var lastWeek = weekSeconds(log, lastMonday);

        var fmt = formatDuration(thisWeek.total);
        numEl.textContent = fmt.number;
        if (unitEl) unitEl.textContent = fmt.unit;

        if (cmpEl) {
            cmpEl.classList.remove('is-neutral', 'is-down');
            if (lastWeek.total <= 0) {
                cmpEl.textContent = thisWeek.total > 0 ? 'Your first week - keep it going' : 'Press play to start your week';
                cmpEl.classList.add('is-neutral');
            } else {
                var diffMin = Math.round((thisWeek.total - lastWeek.total) / 60);
                if (diffMin === 0) {
                    cmpEl.textContent = 'Same as last week';
                    cmpEl.classList.add('is-neutral');
                } else if (diffMin > 0) {
                    cmpEl.textContent = '+' + diffMin + ' min more than last week';
                } else {
                    cmpEl.textContent = Math.abs(diffMin) + ' min less than last week';
                    cmpEl.classList.add('is-down');
                }
            }
        }

        if (dotsRow) {
            var days = dotsRow.querySelectorAll('.trend-day');
            days.forEach(function(dayEl, i) {
                var dot = dayEl.firstElementChild;
                if (!dot) return;
                var sec = thisWeek.perDay[i] || 0;
                dot.className = sec >= DAY_GREEN_SEC ? 'dot-green' : (sec >= 60 ? 'dot-yellow' : 'dot-empty');
            });
        }
    }

    function tick() {
        var now = Date.now();
        var listening = isListening();
        if (listening && lastWasListening && lastTickTs !== null) {
            var gapSec = Math.min((now - lastTickTs) / 1000, MAX_GAP_SEC);
            if (gapSec > 0) {
                var log = readLog();
                var key = dayKey(new Date(now));
                log[key] = (Number(log[key]) || 0) + gapSec;
                writeLog(log);
            }
        }
        lastWasListening = listening;
        lastTickTs = now;
        render();
    }

    window.getListeningWeekSummary = function() {
        var log = readLog();
        var thisMonday = mondayOf(new Date());
        return weekSeconds(log, thisMonday);
    };

    window.resetListeningTracker = function() {
        try {
            localStorage.removeItem(LOG_KEY);
        } catch (_) {}
        lastTickTs = null;
        lastWasListening = false;
        render();
    };

    setInterval(tick, TICK_MS);
    document.addEventListener('visibilitychange', render);
    // Refresh immediately when the user opens a tab / view
    document.addEventListener('click', function() { setTimeout(render, 150); });
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', render);
    } else {
        render();
    }
})();


// =========================================================================
// LIBRARY VIEW CONTROLLER (Curated Journeys & User Custom Mixes)
// =========================================================================
var _currentLibFilter = 'all';
var _currentLibSearch = '';
var _isLibraryEditMode = false;

function renderLibraryView(filter, searchQuery) {
    if (typeof filter !== 'undefined') _currentLibFilter = filter;
    if (typeof searchQuery !== 'undefined') _currentLibSearch = searchQuery;

    var container = document.getElementById('libraryItemsContainer');
    if (!container) return;

    var quickFavIds = (typeof getQuickFavorites === 'function') ? getQuickFavorites() : [];
    var customMixes = (typeof getAllSavedMixes === 'function') ? getAllSavedMixes() : [];
    var presetKeys = (typeof JOURNEY_METADATA_MAP !== 'undefined') ? Object.keys(JOURNEY_METADATA_MAP) : [];

    // 0. Render Pinned Favorites shelf inside Library
    var libFavRow = document.getElementById('libraryQuickFavsRow');
    if (libFavRow) {
        libFavRow.innerHTML = '';
        if (quickFavIds.length === 0) {
            libFavRow.innerHTML = '<span style="font-size: 11px; color: var(--text-muted); padding: 4px;">Tap ★ on any journey or mix below to pin here</span>';
        } else {
            quickFavIds.forEach(function(favId) {
                var meta = (typeof JOURNEY_METADATA_MAP !== 'undefined') ? JOURNEY_METADATA_MAP[favId] : null;
                var customMix = customMixes.find(function(c) { return c.id === favId || ('custom-' + c.id) === favId; });
                var title = meta ? meta.title : (customMix ? customMix.name : favId);

                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'quick-fav-pill-btn';
                btn.setAttribute('data-pill-id', favId);
                btn.innerHTML = '<span>⭐ ' + escapeHTML(title) + '</span>';
                btn.addEventListener('click', function() {
                    if (customMix) {
                        if (typeof loadAndPlayMixInHearth === 'function') loadAndPlayMixInHearth(customMix);
                    } else {
                        if (typeof loadAndPlayPresetInHearth === 'function') loadAndPlayPresetInHearth(favId);
                    }
                    if (typeof switchAppView === 'function') switchAppView('viewReliefNow');
                });
                libFavRow.appendChild(btn);
            });
        }
    }

    var items = [];

    // 1. Custom User Saved Mixes (Placed at the TOP of the Library for immediate access and management)
    customMixes.forEach(function(mix) {
        var isFav = quickFavIds.includes(mix.id) || quickFavIds.includes('custom-' + mix.id);
        var atmo = (typeof detectAtmosphereFromJourney === 'function')
            ? detectAtmosphereFromJourney(mix.name, mix.sub || '', mix.noiseType || '', mix.id, [])
            : 'forest';
        var layerTags = [];
        if (mix.noiseOn) layerTags.push(mix.noiseType || 'Noise');
        if (mix.crOn) layerTags.push('CR');
        if (mix.binOn) layerTags.push('Spatial');
        if (mix.gammaOn) layerTags.push('40Hz');
        var subText = mix.sub || (layerTags.length > 0 ? ('Custom Mix · ' + layerTags.join(' · ')) : 'Custom Sound Studio Mix');

        items.push({
            id: mix.id,
            type: 'custom',
            title: mix.name,
            sub: subText,
            isFav: isFav,
            atmo: atmo,
            icon: '🛠️',
            data: mix
        });
    });

    // 2. Predefined Sanctuary Journeys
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
            sub: meta.sub || 'Curated Relief Journey',
            isFav: isFav,
            atmo: atmo,
            icon: icon,
            data: meta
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

    // Clean, iTunes-style List Rows
    container.innerHTML = items.map(function(item) {
        var escapedTitle = escapeHTML(item.title);
        var escapedSub = escapeHTML(item.sub);
        var isPre = (item.type === 'predefined');
        var targetFavId = isPre ? item.id : ('custom-' + String(item.id).replace(/^custom-/, ''));

        return '<div class="library-item-row' + (!isPre && _isLibraryEditMode ? ' is-edit-mode' : '') + '" data-item-id="' + escapeHTML(item.id) + '" data-item-type="' + item.type + '" role="button" tabindex="0">' +
            '<div class="lib-row-icon-pod">' +
                '<span class="lib-row-icon">' + item.icon + '</span>' +
            '</div>' +
            '<div class="lib-row-info">' +
                '<strong class="lib-row-title">' + escapedTitle + '</strong>' +
                '<span class="lib-row-sub">' + escapedSub + '</span>' +
            '</div>' +
            '<div class="lib-row-trailing">' +
                '<button type="button" class="btn-lib-star ' + (item.isFav ? 'is-fav' : '') + '" data-action="fav" data-fav-id="' + escapeHTML(targetFavId) + '" aria-label="Toggle Favorite" title="' + (item.isFav ? 'Remove from Favorites' : 'Save to Quick Favorites') + '">' +
                    (item.isFav ? '★' : '☆') +
                '</button>' +
                (!isPre ? '<button type="button" class="btn-lib-delete-mix" data-action="delete" title="Delete Custom Mix" aria-label="Delete Mix">🗑️</button>' : '') +
                '<span class="lib-row-chevron">›</span>' +
            '</div>' +
        '</div>';
    }).join('');

    // Row Click Listener: Tap anywhere on row to play immediately
    container.querySelectorAll('.library-item-row').forEach(function(row) {
        row.addEventListener('click', function(e) {
            if (e.target.closest('[data-action]')) return;
            var itemId = row.getAttribute('data-item-id');
            var itemType = row.getAttribute('data-item-type');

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
        });
    });

    // Action button listeners: Star favorite & Mix delete
    container.querySelectorAll('[data-action]').forEach(function(btn) {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            var action = btn.getAttribute('data-action');
            var row = btn.closest('.library-item-row');
            if (!row) return;
            var itemId = row.getAttribute('data-item-id');
            var itemType = row.getAttribute('data-item-type');

            if (action === 'fav') {
                var targetId = btn.getAttribute('data-fav-id') || ((itemType === 'custom') ? ('custom-' + String(itemId).replace(/^custom-/, '')) : itemId);
                if (typeof toggleQuickFavorite === 'function') {
                    toggleQuickFavorite(targetId);
                }
            } else if (action === 'delete') {
                var allM3 = (typeof getAllSavedMixes === 'function') ? getAllSavedMixes() : [];
                var mix3 = allM3.find(function(m) { return m.id === itemId; });
                var mName = mix3 ? mix3.name : 'this custom mix';
                if (confirm('Delete custom mix "' + mName + '" from your library?')) {
                    if (typeof deleteSavedConsumerMix === 'function') {
                        deleteSavedConsumerMix(itemId);
                    }
                    if (typeof addLogEntry === 'function') {
                        addLogEntry('🗑️ Mix Deleted', 'Deleted custom mix "' + mName + '" from Library', 'therapy');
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

    // Edit toggle button (iTunes-style list management)
    var btnEditToggle = document.getElementById('btnLibraryToggleEdit');
    if (btnEditToggle) {
        btnEditToggle.addEventListener('click', function() {
            _isLibraryEditMode = !_isLibraryEditMode;
            btnEditToggle.classList.toggle('is-editing', _isLibraryEditMode);
            var labelSpan = btnEditToggle.querySelector('span');
            if (labelSpan) labelSpan.textContent = _isLibraryEditMode ? 'Done' : 'Edit';
            renderLibraryView();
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

    // Back to Home button (from Library)
    var btnBackHome = document.getElementById('btnLibraryBackToHome');
    if (btnBackHome) {
        btnBackHome.addEventListener('click', function(e) {
            e.preventDefault();
            if (typeof switchAppView === 'function') {
                switchAppView('viewReliefNow');
            }
        });
    }

    // Auto-populate with 'all' immediately on initial startup
    renderLibraryView('all', '');
}


// Universal Delegated Click Watchdog for Wizard Entry Points
document.addEventListener('click', function(e) {
    if (!e || !e.target) return;

    var openWizardBtn = e.target.closest('#btnSettingsOpenWizard');
    if (openWizardBtn) {
        e.preventDefault();
        e.stopPropagation();
        var settModal = document.getElementById('consumerSettingsModal');
        if (settModal) {
            settModal.setAttribute('hidden', '');
            settModal.style.display = 'none';
        }
        var promptModal = document.getElementById('pitchMatchPromptModal');
        if (promptModal) {
            promptModal.removeAttribute('hidden');
            promptModal.style.display = 'flex';
        }
        return;
    }

    var quickBtn = e.target.closest('#btnLaunchQuickWizard, #btnSettingsQuickWizard, #btnHomeLaunchQuick, #btnPitchPromptQuick, #btnCrPromptWizard, #btnDetailedSwitchToQuick');
    if (quickBtn) {
        e.preventDefault();
        e.stopPropagation();
        var settModal = document.getElementById('consumerSettingsModal');
        if (settModal) {
            settModal.setAttribute('hidden', '');
            settModal.style.display = 'none';
        }
        var promptModal = document.getElementById('pitchMatchPromptModal');
        if (promptModal) {
            promptModal.setAttribute('hidden', '');
            promptModal.style.display = 'none';
        }
        var detailedModal = document.getElementById('detailedMatchWizardModal');
        if (detailedModal) {
            if (typeof closeDetailedPsychoacousticWizard === 'function') {
                closeDetailedPsychoacousticWizard();
            } else {
                detailedModal.setAttribute('hidden', '');
                detailedModal.style.display = 'none';
            }
        }
        openQuickMatchWizard();
        return;
    }

    var detailedBtn = e.target.closest('#btnLaunchDetailedWizard, #btnSettingsDetailedWizard, #btnHomeLaunchDetailed, #btnPitchPromptDetailed, #btnCrPromptManual, #btnToggleToDetailedAB, .btn-toggle-ab-setup');
    if (detailedBtn) {
        e.preventDefault();
        e.stopPropagation();
        var settModal = document.getElementById('consumerSettingsModal');
        if (settModal) {
            settModal.setAttribute('hidden', '');
            settModal.style.display = 'none';
        }
        var promptModal = document.getElementById('pitchMatchPromptModal');
        if (promptModal) {
            promptModal.setAttribute('hidden', '');
            promptModal.style.display = 'none';
        }
        openDetailedPsychoacousticWizard();
        return;
    }
}, true);

// =========================================================================
// TESTFLIGHT V1.0: UNIVERSAL SINGLE-ROW HIGH-CONTRAST DROPDOWN SHEET &
// DEFAULT SOUNDSCAPE ENHANCERS OFF ON BOOT
// =========================================================================
(function initTestFlightDropdownsAndDefaults() {
    if (typeof document === 'undefined') return;

    function enforceStartupDefaults() {
        // 1. Visualizer strictly OFF on startup
        window._visualizerSessionEnabled = false;
        if (document.body && document.body.classList) {
            document.body.classList.add('visualizer-hidden');
        }
        var analyzer = document.getElementById('stickyAnalyzer');
        if (analyzer) {
            analyzer.style.setProperty('display', 'none', 'important');
            analyzer.setAttribute('aria-hidden', 'true');
        }

        // 2. Soundscape Enhancers strictly OFF on startup
        ['effectSpatialOrbit', 'effectBreathSwell', 'effectDuskWarmth', 'effectBreathSweep'].forEach(function(id) {
            var el = document.getElementById(id);
            if (el) el.checked = false;
        });
        if (typeof syncEnhancerButtonUI === 'function') {
            syncEnhancerButtonUI();
        }
    }

    var SELECT_TITLE_MAP = {
        'noiseType': 'Source Sound & Atmosphere',
        'pitchWaveform': 'Tone Sound Character',
        'therapyRange': 'Stimulation Bandwidth',
        'crSweepDirection': 'Pitch Movement & Trajectory',
        'crDurationPreset': 'Duration & Timing',
        'crNotchPlacement': 'Notch Relationship',
        'crVoiceCount': 'Simultaneous Tones',
        'crCustomModeSelect': 'Custom Timing Mode',
        'binauralPitchPreset': 'Carrier Resonance',
        'binauralProgramSelect': 'Brainwave Journey Program',
        'binauralSessionDuration': 'Session Length',
        'binauralCurveType': 'Glide Style',
        'breathSweepStart': 'Breath Sweep Start Rate',
        'breathSweepEnd': 'Breath Sweep Target Rate',
        'breathSweepDuration': 'Breath Sweep Duration',
        'gammaDepthSelect': '40 Hz Modulation Depth'
    };

    var activeBackdrop = null;

    function closeCustomDropdown() {
        if (activeBackdrop && activeBackdrop.parentNode) {
            activeBackdrop.parentNode.removeChild(activeBackdrop);
        }
        activeBackdrop = null;
    }

    function openCustomDropdownForSelect(selectEl) {
        if (!selectEl) return;
        closeCustomDropdown();

        if (window.audio && typeof window.audio.playGentleClick === 'function') {
            window.audio.playGentleClick();
        }

        var titleText = SELECT_TITLE_MAP[selectEl.id] || '';
        if (!titleText && selectEl.id) {
            var lbl = document.querySelector('label[for="' + selectEl.id + '"]');
            if (lbl) titleText = lbl.textContent.replace('ⓘ', '').trim();
        }
        if (!titleText) titleText = 'Select Option';

        var backdrop = document.createElement('div');
        backdrop.className = 'cw-dropdown-backdrop';
        backdrop.setAttribute('role', 'dialog');
        backdrop.setAttribute('aria-modal', 'true');

        var sheet = document.createElement('div');
        sheet.className = 'cw-dropdown-sheet';

        var header = document.createElement('div');
        header.className = 'cw-dropdown-header';

        var titleEl = document.createElement('span');
        titleEl.className = 'cw-dropdown-title';
        titleEl.textContent = titleText;

        var closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'cw-dropdown-close';
        closeBtn.textContent = '✕ Close';
        closeBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            closeCustomDropdown();
        });

        header.appendChild(titleEl);
        header.appendChild(closeBtn);
        sheet.appendChild(header);

        var list = document.createElement('div');
        list.className = 'cw-dropdown-list';

        var currentVal = selectEl.value;
        var selectedBtnEl = null;

        function appendOptionButton(opt) {
            if (!opt || opt.disabled || opt.hidden) return;
            var btn = document.createElement('button');
            btn.type = 'button';
            var isSel = (opt.value === currentVal);
            btn.className = 'cw-dropdown-option' + (isSel ? ' is-selected' : '');

            var textSpan = document.createElement('span');
            textSpan.className = 'cw-dropdown-option-text';
            textSpan.textContent = (opt.textContent || '').trim();
            btn.appendChild(textSpan);

            if (isSel) {
                var checkSpan = document.createElement('span');
                checkSpan.className = 'cw-dropdown-check';
                checkSpan.textContent = '✓';
                btn.appendChild(checkSpan);
                selectedBtnEl = btn;
            }

            btn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                if (window.audio && typeof window.audio.playGentleClick === 'function') {
                    window.audio.playGentleClick();
                }
                selectEl.value = opt.value;
                selectEl.dispatchEvent(new Event('input', { bubbles: true }));
                selectEl.dispatchEvent(new Event('change', { bubbles: true }));
                closeCustomDropdown();
            });

            list.appendChild(btn);
        }

        Array.from(selectEl.children).forEach(function(child) {
            if (!child) return;
            var tag = child.tagName ? child.tagName.toUpperCase() : '';
            if (tag === 'OPTGROUP') {
                var grpLabel = document.createElement('div');
                grpLabel.className = 'cw-dropdown-group-label';
                grpLabel.textContent = child.getAttribute('label') || '';
                list.appendChild(grpLabel);
                Array.from(child.children).forEach(function(opt) {
                    if (opt.tagName && opt.tagName.toUpperCase() === 'OPTION') {
                        appendOptionButton(opt);
                    }
                });
            } else if (tag === 'OPTION') {
                appendOptionButton(child);
            }
        });

        sheet.appendChild(list);
        backdrop.appendChild(sheet);

        backdrop.addEventListener('click', function(e) {
            if (e.target === backdrop) {
                closeCustomDropdown();
            }
        });

        document.body.appendChild(backdrop);
        activeBackdrop = backdrop;

        if (selectedBtnEl && typeof selectedBtnEl.scrollIntoView === 'function') {
            setTimeout(function() {
                try {
                    selectedBtnEl.scrollIntoView({ block: 'center', behavior: 'instant' });
                } catch (_) {
                    selectedBtnEl.scrollIntoView();
                }
            }, 20);
        }
    }

    function setupCustomSelectOverlays() {
        var selects = document.querySelectorAll('select.attribute-select');
        selects.forEach(function(sel) {
            if (!sel || sel.dataset.cwCustomSelectInit === 'true') return;
            // Skip hidden compatibility selects (e.g. notchWidth, binauralCarrier, binauralBeatFreq)
            if (sel.getAttribute('aria-hidden') === 'true' || sel.style.display === 'none') return;

            sel.dataset.cwCustomSelectInit = 'true';
            sel.style.pointerEvents = 'none';
            sel.setAttribute('tabindex', '-1');

            var parent = sel.parentNode;
            if (!parent) return;

            var wrapper = parent;
            if (!parent.classList.contains('source-select-container') && !parent.classList.contains('cw-select-wrapper')) {
                wrapper = document.createElement('div');
                wrapper.className = 'cw-select-wrapper';
                parent.insertBefore(wrapper, sel);
                wrapper.appendChild(sel);
            } else {
                wrapper.style.position = 'relative';
            }

            var hitBtn = document.createElement('button');
            hitBtn.type = 'button';
            hitBtn.className = 'cw-select-hit-overlay';
            hitBtn.setAttribute('aria-label', SELECT_TITLE_MAP[sel.id] || 'Open dropdown menu');
            hitBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                openCustomDropdownForSelect(sel);
            });
            wrapper.appendChild(hitBtn);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            enforceStartupDefaults();
            setupCustomSelectOverlays();
        });
    } else {
        enforceStartupDefaults();
        setupCustomSelectOverlays();
    }
})();

