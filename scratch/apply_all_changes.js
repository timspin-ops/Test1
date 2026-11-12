const fs = require('fs');

console.log('--- Step 1: Update package.json & capacitor.config.json ---');

// package.json
let pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
pkg.name = 'auralite';
fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n', 'utf8');
console.log('package.json updated: name = auralite');

// capacitor.config.json
let cap = JSON.parse(fs.readFileSync('capacitor.config.json', 'utf8'));
cap.appName = 'Auralite';
fs.writeFileSync('capacitor.config.json', JSON.stringify(cap, null, 2) + '\n', 'utf8');
console.log('capacitor.config.json updated: appName = Auralite');

console.log('--- Step 2: Update index.html ---');
let html = fs.readFileSync('index.html', 'utf8');

// 2a. Remove top-right sleep dropdown
const oldHeaderActions = `        <div class="consumer-header-actions">
            <div class="consumer-header-dropdown-wrap" id="headerSleepDropdownWrap">
                <button type="button" class="consumer-header-pill-btn" id="btnHeaderSleepTimer" aria-label="Sleep Timer" aria-expanded="false" title="Set Sleep Timer">
                    <span id="headerSleepBtnText">🌙 Sleep</span>
                    <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="margin-left: 5px; opacity: 0.7;">
                        <path d="M1 1l4 4 4-4"/>
                    </svg>
                </button>
                <div class="consumer-header-dropdown-menu" id="headerSleepDropdownMenu" hidden>
                    <button type="button" class="header-sleep-option active" data-sleep-val="off">
                        <span>Off (Continuous)</span>
                    </button>
                    <button type="button" class="header-sleep-option" data-sleep-val="15">
                        <span>15 min</span>
                    </button>
                    <button type="button" class="header-sleep-option" data-sleep-val="30">
                        <span>30 min</span>
                    </button>
                    <button type="button" class="header-sleep-option" data-sleep-val="45">
                        <span>45 min</span>
                    </button>
                    <button type="button" class="header-sleep-option" data-sleep-val="60">
                        <span>1 hr</span>
                    </button>
                </div>
            </div>
            <button type="button" class="consumer-icon-btn" id="btnConsumerSettings" aria-label="Settings" title="Settings">`;

const newHeaderActions = `        <div class="consumer-header-actions">
            <button type="button" class="consumer-icon-btn" id="btnConsumerSettings" aria-label="Settings" title="Settings">`;

if (!html.includes(oldHeaderActions)) {
    console.error('Could not find oldHeaderActions in index.html');
    process.exit(1);
}
html = html.replace(oldHeaderActions, newHeaderActions);
console.log('Removed top-right sleep dropdown.');

// 2b. Insert "Controls" section in viewAbout right after Box 2
const controlsSectionHTML = `
            <!-- Box 3: Controls Guide • Noise, CR Therapy & Binaurals (Interactive Explainer) -->
            <details class="clinical-advanced-drawer" id="drawerScienceControls" open style="margin-bottom: 12px; border-left: 3px solid #34d399;">
                <summary>
                    <span style="display: flex; align-items: center; gap: 8px;">
                        <span>🎛️</span>
                        <span>Controls • Noise, CR Therapy &amp; Binaural Beats</span>
                    </span>
                </summary>
                <div class="advanced-drawer-body">
                    <p style="font-size: 13px; line-height: 1.5; color: #cbd5e1; margin-bottom: 12px;">
                        Select a therapy module below to see how it relieves tinnitus, what each setting controls, and what the <strong>clinical standard (STD)</strong> is:
                    </p>

                    <!-- Interactive Selector: 3 Options -->
                    <div class="controls-guide-tabs" role="tablist" aria-label="Therapy Controls Guide">
                        <button type="button" class="controls-guide-tab active" data-control-target="noise" role="tab" aria-selected="true" id="tabCtrlNoise">
                            <span>🌊 Noise (Sound &amp; Notch)</span>
                        </button>
                        <button type="button" class="controls-guide-tab" data-control-target="cr" role="tab" aria-selected="false" id="tabCtrlCR">
                            <span>⚡ Acoustic CR Therapy</span>
                        </button>
                        <button type="button" class="controls-guide-tab" data-control-target="binaural" role="tab" aria-selected="false" id="tabCtrlBinaural">
                            <span>🎧 Binaural Beats</span>
                        </button>
                    </div>

                    <!-- Option 1: Noise (Sound & Notch) -->
                    <div class="controls-guide-panel active" id="panelCtrlNoise" role="tabpanel" aria-labelledby="tabCtrlNoise">
                        <!-- How It Helps -->
                        <div class="controls-mechanism-box">
                            <strong class="controls-mech-title" style="color: #34d399;">✓ How It Helps (Lateral Inhibition):</strong>
                            <p class="controls-mech-desc">
                                Subjective tinnitus is driven by hyperactive auditory neurons firing relentlessly in the frequency zone where your hearing has missing inputs. Tailored Notch Therapy carves your exact tinnitus pitch out of natural broadband soundscapes. When you listen, healthy frequencies directly flanking your pitch stimulate adjacent auditory neurons. These neighboring neurons activate natural inhibitory interneurons (lateral inhibition), forcing the hyperactive tinnitus neurons to quiet down and stop straining.
                            </p>
                        </div>

                        <!-- Settings & STD List -->
                        <div class="controls-settings-list">
                            <div class="controls-setting-item">
                                <div class="controls-setting-header">
                                    <strong class="controls-setting-name">Tailored Notch Filter</strong>
                                    <span class="controls-std-pill">STD: Active (ON)</span>
                                </div>
                                <p class="controls-setting-desc">
                                    <strong>What it does:</strong> Carves out a precision frequency notch centered exactly at your matched tinnitus pitch from the soundscape audio.<br>
                                    <strong>Standard (STD):</strong> <em>Active (ON).</em> Turning the notch on is the prerequisite for lateral inhibition. Bypassing it turns the audio into general sound masking.
                                </p>
                            </div>

                            <div class="controls-setting-item">
                                <div class="controls-setting-header">
                                    <strong class="controls-setting-name">Notch Bandwidth (Octaves)</strong>
                                    <span class="controls-std-pill">STD: 1/6 Octave · Clinical Standard</span>
                                </div>
                                <p class="controls-setting-desc">
                                    <strong>What it does:</strong> Adjusts the frequency width of the notch (1/16, 1/8, 1/6, 1/4, or 1/2 octave).<br>
                                    <strong>Standard (STD):</strong> <em>1/6 Octave.</em> Validated in major clinical trials (Okamoto et al., Pantev et al.). 1/6 octave provides the optimal ratio of flanking acoustic energy to induce deep lateral inhibition without hollowing out the pleasant body of nature sounds. (Pinpoint tones may use 1/12 or 1/16; broad or fluctuating ringing benefits from 1/4 or 1/2 octave).
                                </p>
                            </div>

                            <div class="controls-setting-item">
                                <div class="controls-setting-header">
                                    <strong class="controls-setting-name">Intelligent Auto Infill</strong>
                                    <span class="controls-std-pill">STD: Active (ON)</span>
                                </div>
                                <p class="controls-setting-desc">
                                    <strong>What it does:</strong> Nature recordings naturally fluctuate between quiet and louder passages. When natural sound dips, lateral inhibition can weaken. Auto Infill dynamically monitors acoustic energy and gently energizes the notch flanks with soft comfort noise.<br>
                                    <strong>Standard (STD):</strong> <em>Active (ON).</em> Keeps inhibitory neuro-acoustic pressure steady without altering the character of your chosen sound.
                                </p>
                            </div>

                            <div class="controls-setting-item">
                                <div class="controls-setting-header">
                                    <strong class="controls-setting-name">Notch Depth</strong>
                                    <span class="controls-std-pill">STD: 100% (Complete Notch / Full Cut)</span>
                                </div>
                                <p class="controls-setting-desc">
                                    <strong>What it does:</strong> Sets how deeply the matched tinnitus frequency is attenuated from the sound (up to -48 dB).<br>
                                    <strong>Standard (STD):</strong> <em>100% / Maximum Cut.</em> Maximizes acoustic silence at your exact phantom pitch so fatigued neurons receive deep, restorative quiet.
                                </p>
                            </div>

                            <div class="controls-setting-item">
                                <div class="controls-setting-header">
                                    <strong class="controls-setting-name">Soundscape Volume</strong>
                                    <span class="controls-std-pill">STD: Mixing Point (~50–65%)</span>
                                </div>
                                <p class="controls-setting-desc">
                                    <strong>What it does:</strong> Controls the playback loudness of the ambient soundscape.<br>
                                    <strong>Standard (STD):</strong> <em>Mixing Point (Partial Masking).</em> Set volume just loud enough so the ambient sound gently mingles with your tinnitus, rather than obliterating it. This allows your auditory cortex to habituate and gradually de-link emotional distress from the ringing.
                                </p>
                            </div>
                        </div>
                    </div>

                    <!-- Option 2: Acoustic CR Therapy -->
                    <div class="controls-guide-panel" id="panelCtrlCR" role="tabpanel" aria-labelledby="tabCtrlCR" style="display: none;">
                        <!-- How It Helps -->
                        <div class="controls-mechanism-box">
                            <strong class="controls-mech-title" style="color: #38bdf8;">✓ How It Helps (Neural Desynchronization):</strong>
                            <p class="controls-mech-desc">
                                Developed by neuroscientist Prof. Dr. Peter Tass, Acoustic Coordinated Reset (CR) Neuromodulation targets the root cause of chronic tinnitus: pathological neural hypersynchrony. Tinnitus occurs when thousands of neurons lock into synchronized, rhythmic firing. CR Therapy delivers soft, timed tone pulses targeted just above and below your tinnitus frequency in a pseudo-random sequence. This disrupts the neural feedback loop, breaks up synchronized clusters, and retrains auditory networks to fire independently, creating lasting relief that persists even after audio stops.
                            </p>
                        </div>

                        <!-- Settings & STD List -->
                        <div class="controls-settings-list">
                            <div class="controls-setting-item">
                                <div class="controls-setting-header">
                                    <strong class="controls-setting-name">Tone Level / Volume</strong>
                                    <span class="controls-std-pill">STD: Just-Audible (~35–45%)</span>
                                </div>
                                <p class="controls-setting-desc">
                                    <strong>What it does:</strong> Controls the loudness of the gentle therapeutic tone pulses.<br>
                                    <strong>Standard (STD):</strong> <em>Just-audible threshold.</em> Pulses should be soft and gentle, heard comfortably alongside background sound. Loud tones provoke acoustic fatigue and work against desynchronization.
                                </p>
                            </div>

                            <div class="controls-setting-item">
                                <div class="controls-setting-header">
                                    <strong class="controls-setting-name">Voice Count (Tone Count)</strong>
                                    <span class="controls-std-pill">STD: 4 Tones · Clinical Protocol</span>
                                </div>
                                <p class="controls-setting-desc">
                                    <strong>What it does:</strong> Configures how many individual frequency channels are generated around your matched pitch.<br>
                                    <strong>Standard (STD):</strong> <em>4 Tones.</em> The clinical Tass protocol specifies 4 tones: two mathematically spaced below your tinnitus pitch (f1, f2) and two spaced above (f3, f4) to bracket the synchronized neuronal population from both sides.
                                </p>
                            </div>

                            <div class="controls-setting-item">
                                <div class="controls-setting-header">
                                    <strong class="controls-setting-name">Therapy Range / Flank Spacing</strong>
                                    <span class="controls-std-pill">STD: 1/6 Octave · Standard</span>
                                </div>
                                <p class="controls-setting-desc">
                                    <strong>What it does:</strong> Sets the frequency interval between the therapy tones and your tinnitus pitch.<br>
                                    <strong>Standard (STD):</strong> <em>1/6 Octave (~±10% to ±15%).</em> Matches the tonotopic bandwidth of cortical receptive fields so tones land accurately on the adjacent neuronal columns without stimulating the central tinnitus core.
                                </p>
                            </div>

                            <div class="controls-setting-item">
                                <div class="controls-setting-header">
                                    <strong class="controls-setting-name">Notch Placement (Flanks vs Inside)</strong>
                                    <span class="controls-std-pill">STD: Outside Notch (Flanks)</span>
                                </div>
                                <p class="controls-setting-desc">
                                    <strong>What it does:</strong> Selects whether CR tones play on the outside flanks of the notched sound or directly inside the notch band.<br>
                                    <strong>Standard (STD):</strong> <em>Outside Notch (Flanks).</em> Ensures that the acoustic tones stimulate healthy peripheral neurons to reinforce lateral inhibition, while preserving total acoustic silence at your exact pitch.
                                </p>
                            </div>

                            <div class="controls-setting-item">
                                <div class="controls-setting-header">
                                    <strong class="controls-setting-name">Periodic Rest Cycle (3:2 Pattern)</strong>
                                    <span class="controls-std-pill">STD: 3 Cycles ON / 2 Cycles OFF</span>
                                </div>
                                <p class="controls-setting-desc">
                                    <strong>What it does:</strong> Alternates between 3 stimulation cycles and 2 silent rest cycles.<br>
                                    <strong>Standard (STD):</strong> <em>3:2 Cycle.</em> Critical clinical rule: continuous uninterrupted tones cause the auditory cortex to habituate and ignore the signal. The 2-cycle pause allows the brain to process desynchronization without sensory adaptation.
                                </p>
                            </div>
                        </div>
                    </div>

                    <!-- Option 3: Binaural Beats -->
                    <div class="controls-guide-panel" id="panelCtrlBinaural" role="tabpanel" aria-labelledby="tabCtrlBinaural" style="display: none;">
                        <!-- How It Helps -->
                        <div class="controls-mechanism-box">
                            <strong class="controls-mech-title" style="color: #a78bfa;">✓ How It Helps (Autonomic Down-Regulation & Entrainment):</strong>
                            <p class="controls-mech-desc">
                                Tinnitus distress is deeply linked to hyper-arousal of the autonomic nervous system and the limbic fear network. When two subtly offset frequencies are played into each ear through stereo headphones (e.g. 216 Hz left, 218.5 Hz right), the brainstem's superior olivary complex calculates the difference, perceiving an internal soothing beat (2.5 Hz). Through the Frequency Following Response (FFR), brainwaves synchronize with this pulse, down-regulating stress, lowering heart rate, and shifting the brain from high-alert panic into restorative relaxation and sleep.
                            </p>
                        </div>

                        <!-- Settings & STD List -->
                        <div class="controls-settings-list">
                            <div class="controls-setting-item">
                                <div class="controls-setting-header">
                                    <strong class="controls-setting-name">Target Brainwave State</strong>
                                    <span class="controls-std-pill">STD: Delta (2.5 Hz) for Sleep · Alpha (10 Hz) for Calm</span>
                                </div>
                                <p class="controls-setting-desc">
                                    <strong>What it does:</strong> Selects the brainwave entrainment target: δ Delta (2.5Hz), θ Theta (6Hz), α Alpha (10Hz), β Beta (20Hz), or γ Gamma (40Hz).<br>
                                    <strong>Standard (STD):</strong> <em>δ Delta (2.5 Hz)</em> for evening, bedtime, and insomnia relief; <em>α Alpha (10.0 Hz)</em> for daytime calm, mindfulness, and reduction of tinnitus anxiety.
                                </p>
                            </div>

                            <div class="controls-setting-item">
                                <div class="controls-setting-header">
                                    <strong class="controls-setting-name">Carrier Waveform</strong>
                                    <span class="controls-std-pill">STD: Pure Sine (Tone) or Pink Noise</span>
                                </div>
                                <p class="controls-setting-desc">
                                    <strong>What it does:</strong> The base acoustic signal carrying the binaural offset (Pure Sine, Pink Noise, Brown Noise, White Noise).<br>
                                    <strong>Standard (STD):</strong> <em>Pure Sine Wave</em> provides the cleanest phase-locking for central entrainment. <em>Pink Noise</em> is standard when simultaneous sound masking and notch filtering are desired.
                                </p>
                            </div>

                            <div class="controls-setting-item">
                                <div class="controls-setting-header">
                                    <strong class="controls-setting-name">Carrier Resonance</strong>
                                    <span class="controls-std-pill">STD: 216 Hz · Deep Comfort (Standard)</span>
                                </div>
                                <p class="controls-setting-desc">
                                    <strong>What it does:</strong> Sets the fundamental pitch of the carrier wave (216 Hz, 432 Hz, 528 Hz, 174 Hz, 400 Hz).<br>
                                    <strong>Standard (STD):</strong> <em>216 Hz.</em> Human binaural perception operates best below 1000 Hz, with maximum phase sensitivity between 200–400 Hz. 216 Hz is an exact harmonic sub-octave of 432 Hz, engineered for gentle comfort and deep auditory relaxation.
                                </p>
                            </div>

                            <div class="controls-setting-item">
                                <div class="controls-setting-header">
                                    <strong class="controls-setting-name">Tailored Tinnitus Notch</strong>
                                    <span class="controls-std-pill">STD: Active (ON)</span>
                                </div>
                                <p class="controls-setting-desc">
                                    <strong>What it does:</strong> Carves your matched tinnitus frequency out of noise-based binaural carriers (Pink, Brown, White noise).<br>
                                    <strong>Standard (STD):</strong> <em>Active (ON).</em> Prevents noise carriers from aggravating tinnitus frequencies while you enjoy brainwave entrainment.
                                </p>
                            </div>

                            <div class="controls-setting-item">
                                <div class="controls-setting-header">
                                    <strong class="controls-setting-name">Delivery Mode</strong>
                                    <span class="controls-std-pill">STD: Binaural (Stereo Headphones)</span>
                                </div>
                                <p class="controls-setting-desc">
                                    <strong>What it does:</strong> Selects between Binaural Beats (stereo frequency offset) and Isochronic Pulses (rhythmic gain pulses).<br>
                                    <strong>Standard (STD):</strong> <em>Binaural (Headphones).</em> Central brainstem entrainment requires independent stereo ear feeds. (Use Isochronic when listening over room speakers or for single-sided hearing).
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </details>
`;

const box2EndMarker = '<!-- Box 3: Plain-English Soundscape & Noise Decoder -->';
if (!html.includes(box2EndMarker)) {
    console.error('Could not find box2EndMarker in index.html');
    process.exit(1);
}
html = html.replace(box2EndMarker, controlsSectionHTML + '\n            ' + box2EndMarker);
console.log('Inserted Controls section into viewAbout.');

// 2c. Replace all occurrences of CortexWave with Auralite in index.html
html = html.replace(/CortexWave/g, 'Auralite');
fs.writeFileSync('index.html', html, 'utf8');
console.log('Updated index.html: CortexWave -> Auralite across all lines.');

console.log('--- Step 3: Update style.css ---');
let css = fs.readFileSync('style.css', 'utf8');
css = css.replace(/CortexWave/g, 'Auralite');

const controlsGuideCSS = `
/* =========================================================================
   CONTROLS GUIDE (NOISE, CR THERAPY, BINAURALS) IN SCIENCE & HOW IT WORKS
   ========================================================================= */

.controls-guide-tabs {
    display: flex;
    gap: 6px;
    margin-bottom: 14px;
    background: rgba(0, 0, 0, 0.4);
    padding: 4px;
    border-radius: 10px;
    border: 1px solid rgba(255, 255, 255, 0.08);
}

.controls-guide-tab {
    flex: 1;
    padding: 8px 10px;
    border-radius: 7px;
    border: none;
    background: transparent;
    color: #94a3b8;
    font-weight: 600;
    font-size: 12.5px;
    cursor: pointer;
    transition: all 0.2s ease;
    text-align: center;
}

.controls-guide-tab:hover {
    color: #f1f5f9;
    background: rgba(255, 255, 255, 0.05);
}

.controls-guide-tab.active {
    background: rgba(52, 211, 153, 0.18);
    color: #34d399;
    font-weight: 700;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.controls-guide-tab[data-control-target="cr"].active {
    background: rgba(56, 189, 248, 0.18);
    color: #38bdf8;
}

.controls-guide-tab[data-control-target="binaural"].active {
    background: rgba(167, 139, 250, 0.18);
    color: #a78bfa;
}

.controls-guide-panel {
    display: none;
    animation: fadeInControls 0.25s ease forwards;
}

.controls-guide-panel.active {
    display: block;
}

@keyframes fadeInControls {
    from { opacity: 0; transform: translateY(3px); }
    to { opacity: 1; transform: translateY(0); }
}

.controls-mechanism-box {
    padding: 11px 14px;
    background: rgba(0, 0, 0, 0.35);
    border-radius: 9px;
    border: 1px solid rgba(255, 255, 255, 0.08);
    margin-bottom: 12px;
}

.controls-mech-title {
    display: block;
    font-size: 13.5px;
    margin-bottom: 6px;
}

.controls-mech-desc {
    font-size: 12.5px;
    line-height: 1.55;
    color: #cbd5e1;
    margin: 0;
}

.controls-settings-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.controls-setting-item {
    padding: 10px 13px;
    background: rgba(0, 0, 0, 0.28);
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.06);
}

.controls-setting-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 5px;
    flex-wrap: wrap;
}

.controls-setting-name {
    font-size: 13px;
    color: #ffffff;
    font-weight: 700;
}

.controls-std-pill {
    font-size: 11px;
    font-weight: 700;
    color: #34d399;
    background: rgba(52, 211, 153, 0.14);
    border: 1px solid rgba(52, 211, 153, 0.35);
    padding: 2px 8px;
    border-radius: 999px;
    letter-spacing: 0.2px;
}

.controls-setting-desc {
    font-size: 12px;
    line-height: 1.55;
    color: #cbd5e1;
    margin: 0;
}

.controls-setting-desc strong {
    color: #f1f5f9;
}

.controls-setting-desc em {
    color: #38bdf8;
    font-style: normal;
    font-weight: 600;
}
`;

css += '\n' + controlsGuideCSS;
fs.writeFileSync('style.css', css, 'utf8');
console.log('Updated style.css with Controls Guide styles and CortexWave -> Auralite.');

console.log('--- Step 4: Update js/app.js ---');
let app = fs.readFileSync('js/app.js', 'utf8');

// Add tab switcher handler for Controls Guide
const controlsTabJS = `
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
`;

// Insert into app.js
const appInitMarker = 'function initApp() {';
if (!app.includes(appInitMarker)) {
    console.error('Could not find initApp in js/app.js');
    process.exit(1);
}
app = app.replace(appInitMarker, controlsTabJS + '\n' + appInitMarker);

// Call initScienceControlsTabs in initApp()
const appInitCall = 'try { initScienceControlsTabs(); } catch(e) { console.error("initScienceControlsTabs:", e); }';
app = app.replace(appInitMarker, appInitMarker + '\n    ' + appInitCall);

// Rename CortexWave -> Auralite in user-facing strings and comments in js/app.js
// Keep backwards compatible aliases
app = app.replace(/CortexWave/g, 'Auralite');
app = app.replace(/cortexwave/g, 'auralite');

fs.writeFileSync('js/app.js', app, 'utf8');
console.log('Updated js/app.js with initScienceControlsTabs and CortexWave -> Auralite.');
