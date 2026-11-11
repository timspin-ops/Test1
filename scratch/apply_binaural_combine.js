const fs = require('fs');

// 1. UPDATE index.html
let html = fs.readFileSync('index.html', 'utf8');

// Find the section containing Box 2, Box 3, Box 4 in viewBinaural
const targetSectionStart = '<!-- Box 2: Carrier Waveform & Resonance (Default collapsed) -->';
const targetSectionEnd = '<!-- Box 5: Brainwave Journey & Sweeps (Default collapsed) -->';

const startIdx = html.indexOf(targetSectionStart);
const endIdx = html.indexOf(targetSectionEnd);

if (startIdx === -1 || endIdx === -1) {
    console.error('Could not find binaural drawer section markers in index.html');
    process.exit(1);
}

const replacementHTML = `<!-- Box 2: Target Brainwave State & Carrier Resonance (Combined) -->
                <details class="clinical-advanced-drawer" style="margin-bottom: 10px;">
                    <summary>
                        <div class="drawer-summary-wrap">
                            <span class="drawer-summary-left">
                                <span class="drawer-header-icon">🧠</span>
                                <span>Target Brainwave State &amp; Carrier Resonance</span>
                            </span>
                            <button type="button" class="setting-info-btn" data-setting-info="binauralBeatFreq" title="What is target brainwave state? Tap for details" aria-label="Info on Target Brainwave State">ⓘ</button>
                        </div>
                    </summary>
                    <div class="advanced-drawer-body">
                        <!-- Frequency Target -->
                        <div class="attribute-label-row" style="margin-bottom: 6px;">
                            <label for="binauralBeatFreq" class="attribute-label">Frequency Target</label>
                            <span class="vol-readout-pill" id="binauralBeatReadout">δ Delta · 2.5 Hz</span>
                        </div>
                        <div class="ios-segmented-control ios-segmented-5" data-sync-select="binauralBeatFreq" role="radiogroup" aria-label="Target Brainwave State">
                            <button type="button" class="ios-segment-btn active" data-val="relaxing">δ Delta (2.5Hz)</button>
                            <button type="button" class="ios-segment-btn" data-val="theta">θ Theta (6Hz)</button>
                            <button type="button" class="ios-segment-btn" data-val="alpha">α Alpha (10Hz)</button>
                            <button type="button" class="ios-segment-btn" data-val="beta">β Beta (20Hz)</button>
                            <button type="button" class="ios-segment-btn" data-val="gamma">γ Gamma (40Hz)</button>
                        </div>
                        <select id="binauralBeatFreq" class="attribute-select" style="display: none;" aria-hidden="true">
                            <option value="relaxing" selected>Delta (2.5 Hz · Deep Rest / Sleep)</option>
                            <option value="theta">Theta (6.0 Hz · Meditative &amp; Calm)</option>
                            <option value="alpha">Alpha (10.0 Hz · Relaxed Alertness)</option>
                            <option value="beta">Beta (20.0 Hz · Focus &amp; Cognitive Active)</option>
                            <option value="gamma">Gamma (40.0 Hz · Peak Focus &amp; Sensory Binding)</option>
                        </select>

                        <!-- Synchronized Visual Entrainment Pulse Orb -->
                        <div class="entrainment-orb-card" id="entrainmentOrbCard" title="Synchronized Visual Entrainment: Pulses at your exact brainwave beat frequency" style="margin-top: 10px; margin-bottom: 12px;">
                            <div class="entrainment-orb-halo" id="entrainmentOrbHalo">
                                <div class="entrainment-orb-core">
                                    <span id="entrainmentHzReadout">2.5 Hz</span>
                                </div>
                            </div>
                            <div class="entrainment-orb-info">
                                <div class="entrainment-orb-title" id="entrainmentOrbTitle">Delta Rest Synchrony</div>
                                <div class="entrainment-orb-sub" id="entrainmentOrbSub">Stereo Beats · Idle (Enable Binaural Beats above)</div>
                            </div>
                        </div>

                        <!-- Embedded Carrier Waveform & Resonance Controls -->
                        <div style="padding-top: 10px; border-top: 1px solid rgba(255, 255, 255, 0.08);">
                            <div class="attribute-label-row" style="margin-bottom: 6px;">
                                <label for="binauralCarrier" class="attribute-label">Carrier Waveform</label>
                                <button type="button" class="setting-info-btn" data-setting-info="binauralCarrier" title="What is carrier waveform? Tap for details" aria-label="Info on Binaural Carrier" style="margin-left: 4px;">ⓘ</button>
                            </div>
                            <div class="ios-segmented-control" data-sync-select="binauralCarrier" role="radiogroup" aria-label="Carrier Waveform">
                                <button type="button" class="ios-segment-btn active" data-val="sine">Pure Sine</button>
                                <button type="button" class="ios-segment-btn" data-val="pink">Pink Noise</button>
                                <button type="button" class="ios-segment-btn" data-val="brown">Brown Noise</button>
                                <button type="button" class="ios-segment-btn" data-val="white">White Noise</button>
                            </div>
                            <select id="binauralCarrier" class="attribute-select" style="display: none;" aria-hidden="true">
                                <option value="sine" selected>Pure Sine Wave</option>
                                <option value="pink">Pink Noise Bandpass</option>
                                <option value="brown">Brown Noise Bandpass</option>
                                <option value="white">White Noise Bandpass</option>
                            </select>

                            <div style="margin-top: 10px;">
                                <label for="binauralPitchPreset" class="attribute-label" style="margin-bottom: 4px;">Carrier Resonance</label>
                                <select id="binauralPitchPreset" class="attribute-select">
                                    <option value="216" selected>216 Hz · Deep Comfort (Standard)</option>
                                    <option value="432">432 Hz · Natural Harmony</option>
                                    <option value="528">528 Hz · Solfeggio Clarity</option>
                                    <option value="174">174 Hz · Deep Grounding</option>
                                    <option value="400">400 Hz · Clinical Standard</option>
                                    <option value="custom">Custom Fundamental</option>
                                </select>
                            </div>
                        </div>

                        <div class="drawer-bottom-actions">
                            <button type="button" class="drawer-close-btn" onclick="this.closest('details').open = false;">
                                <span>▲ Done / Close</span>
                            </button>
                        </div>
                    </div>
                </details>

                <!-- Box 3: Tailored Tinnitus Notch (Default Active) -->
                <details class="clinical-advanced-drawer" id="binauralNotchBox" style="margin-bottom: 10px;">
                    <summary>
                        <div class="drawer-summary-wrap">
                            <span class="drawer-summary-left">
                                <span class="drawer-header-icon">🎯</span>
                                <span>Tailored Tinnitus Notch</span>
                                <span id="binauralNotchDrawerBadge" class="notch-state-badge is-active">Active</span>
                            </span>
                            <button type="button" class="setting-info-btn" data-setting-info="binauralNotch" title="What is tailored tinnitus notch? Tap for details" aria-label="Info on Binaural Notch">ⓘ</button>
                        </div>
                    </summary>
                    <div class="advanced-drawer-body">
                        <!-- Compact Interactive Feature Card (Click to toggle ON/OFF) -->
                        <div class="notch-feature-card active" id="cardBinauralNotch" role="button" tabindex="0" title="Click card to toggle Binaural Notch Filter">
                            <div class="notch-card-top-row">
                                <div class="notch-card-title-group">
                                    <span class="notch-card-led" id="ledBinauralNotchCard" aria-hidden="true"></span>
                                    <strong class="notch-card-title">Tailored Tinnitus Notch</strong>
                                    <button type="button" class="setting-info-btn notch-card-info-btn" data-setting-info="binauralNotch" title="What is tailored tinnitus notch? Tap for details" aria-label="Info on Binaural Notch">ⓘ</button>
                                </div>
                                <span id="binauralNotchToggleStateText" class="notch-state-pill active">Active</span>
                            </div>
                            <span class="notch-card-desc" id="binauralNotchStatus">Notching matched tinnitus frequency (1/6 Octave lateral inhibition).</span>
                            <input type="checkbox" id="binauralNotchEnabled" style="display:none;" hidden checked aria-label="Enable Tailored Tinnitus Notch">
                        </div>

                        <div class="drawer-bottom-actions">
                            <button type="button" class="drawer-close-btn" onclick="this.closest('details').open = false;">
                                <span>▲ Done / Close</span>
                            </button>
                        </div>
                    </div>
                </details>

                `;

html = html.substring(0, startIdx) + replacementHTML + html.substring(endIdx);
fs.writeFileSync('index.html', html, 'utf8');
console.log('1. index.html updated successfully.');

// 2. UPDATE js/app.js
let app = fs.readFileSync('js/app.js', 'utf8');

// Replace updateBinauralNotchUI function
const oldUpdateBinauralNotchUI = `function updateBinauralNotchUI() {
    const box = document.getElementById('binauralNotchBox');
    const carrier = document.getElementById('binauralCarrier')?.value || 'sine';
    const check = document.getElementById('binauralNotchEnabled');
    const status = document.getElementById('binauralNotchStatus');
    if (!box) return;

    if (carrier === 'sine') {
        box.hidden = true;
    } else {
        box.hidden = false;
        const freqs = getTinnitusNotchFrequencies();
        const freqText = freqs.map(f => \`\${f.toLocaleString()} Hz\`).join(', ');
        const notchWidth = document.getElementById('notchWidth')?.value || '0.1667';
        const notchLabel = formatNotchFractionLabel(notchWidth);

        if (check && !check.checked) {
            if (status) {
                status.textContent = \`Full-spectrum \${carrier} noise (tinnitus notch bypassed)\`;
                status.style.color = 'var(--text-muted)';
            }
        } else {
            if (status) {
                status.textContent = freqs.length > 0
                    ? \`Notching: \${freqText} (\${notchLabel} Octave lateral inhibition)\`
                    : \`Notching matched tinnitus frequency (\${notchLabel} Octave)\`;
                status.style.color = 'var(--accent-emerald)';
            }
        }
    }
}`;

const newUpdateBinauralNotchUI = `function updateBinauralNotchUI() {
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
        text.className = \`notch-state-pill \${isActive ? 'active' : 'inactive'}\`;
    }
    if (badge) {
        badge.textContent = isActive ? 'Active' : 'Off';
        badge.className = \`notch-state-badge \${isActive ? 'is-active' : 'is-inactive'}\`;
    }

    if (box) {
        box.hidden = false;
    }

    const freqs = typeof getTinnitusNotchFrequencies === 'function' ? getTinnitusNotchFrequencies() : [];
    const freqText = freqs.map(f => \`\${f.toLocaleString()} Hz\`).join(', ');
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
                    status.textContent = \`Ready • Notches \${freqText} (\${notchLabel} Octave) on noise carriers (Pink, Brown, White)\`;
                } else {
                    status.textContent = \`Notching: \${freqText} (\${notchLabel} Octave lateral inhibition)\`;
                }
            } else {
                status.textContent = \`Ready • Will notch matched tinnitus frequency (\${notchLabel} Octave lateral inhibition)\`;
            }
        }
    }
}`;

if (!app.includes(oldUpdateBinauralNotchUI)) {
    console.error('Could not find oldUpdateBinauralNotchUI in js/app.js');
    process.exit(1);
}
app = app.replace(oldUpdateBinauralNotchUI, newUpdateBinauralNotchUI);

// Update initNotchDrawerCardClicks to also bind #cardBinauralNotch
const cardNotchBindingOld = `function initNotchDrawerCardClicks() {
    const cardNotch = document.getElementById('cardTailoredNotch');`;

const cardNotchBindingNew = `function initNotchDrawerCardClicks() {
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

    const cardNotch = document.getElementById('cardTailoredNotch');`;

if (!app.includes(cardNotchBindingOld)) {
    console.error('Could not find cardNotchBindingOld in js/app.js');
    process.exit(1);
}
app = app.replace(cardNotchBindingOld, cardNotchBindingNew);

// Update preset loader fallback for binauralNotchEnabled so it defaults to true
const presetLoaderOld = `if (binNotch) binNotch.checked = isProfileMatched && (therapy.binauralNotchEnabled !== undefined ? Boolean(therapy.binauralNotchEnabled) : false);`;
const presetLoaderNew = `if (binNotch) binNotch.checked = therapy.binauralNotchEnabled !== undefined ? Boolean(therapy.binauralNotchEnabled) : true;`;

if (!app.includes(presetLoaderOld)) {
    console.error('Could not find presetLoaderOld in js/app.js');
    process.exit(1);
}
app = app.replace(presetLoaderOld, presetLoaderNew);

// In updateTherapyMix, ensure binauralNotchCheck defaults to true
const mixCheckOld = `        // Default notch to ENABLED for noise carrier (pink, brown, white)
        const binauralNotchCheck = document.getElementById('binauralNotchEnabled');
        if (binauralNotchCheck && carrier !== 'sine' && !binauralNotchCheck.dataset.userExplicitlyUnchecked) {
            binauralNotchCheck.checked = true;
        }`;

const mixCheckNew = `        // Default notch to ENABLED
        const binauralNotchCheck = document.getElementById('binauralNotchEnabled');
        if (binauralNotchCheck && !binauralNotchCheck.dataset.userExplicitlyUnchecked) {
            binauralNotchCheck.checked = true;
        }`;

if (!app.includes(mixCheckOld)) {
    console.error('Could not find mixCheckOld in js/app.js');
    process.exit(1);
}
app = app.replace(mixCheckOld, mixCheckNew);

fs.writeFileSync('js/app.js', app, 'utf8');
console.log('2. js/app.js updated successfully.');
