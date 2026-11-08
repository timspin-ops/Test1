const fs = require('fs');

const indexHtmlPath = 'index.html';
let content = fs.readFileSync(indexHtmlPath, 'utf8');

// 1. Update viewNoise
const noiseStartMarker = '<div class="view-card-panel" id="noisePanel">';
const noiseEndMarker = '        </div>\n    </div>\n\n    <!-- =========================================================================\n         VIEW 6: ACOUSTIC CR NEUROMODULATION';

const newNoiseBody = `<div class="view-card-panel" id="noisePanel">
                <!-- 1. Source Sound & Atmosphere (Collapsible Box, default collapsed) -->
                <details class="clinical-advanced-drawer" style="margin-top: 0; margin-bottom: 10px;">
                    <summary>
                        <div class="drawer-summary-wrap">
                            <span class="drawer-summary-left">
                                <span class="drawer-header-icon">🌊</span>
                                <span>Source Sound &amp; Atmosphere</span>
                            </span>
                            <button type="button" class="setting-info-btn" data-setting-info="noiseType" title="What is this? Tap for details" aria-label="Info on Source Sound">ⓘ</button>
                        </div>
                    </summary>
                    <div class="advanced-drawer-body">
                        <div class="source-material-sub" style="margin-bottom: 8px;">Primary soothing audio source for masking &amp; notch carving</div>
                        <div class="source-select-container">
                            <select id="noiseType" class="attribute-select source-material-select">
                                <optgroup label="Natural Field Recordings (Real Sound)">
                                    <option value="media-kailash-path">🏔️ The Kailash Path (Mountain Ambient) — by Chris Rose (BinaryAudio)</option>
                                    <option value="media-ocean-swell" selected>🌊 Ocean Swell (Relaxing Waves)</option>
                                    <option value="media-ocean-waves">🌊 Crashing Waves (Shoreline)</option>
                                    <option value="media-ocean-shoreline">🌊 Coastline Wash (Gentle Tide)</option>
                                    <option value="media-forest-rain">🌧️ Forest Rain (Soft Canopy)</option>
                                    <option value="media-rain-roof">🌧️ Rain on Roof (Deep Masking)</option>
                                    <option value="media-rain-thunder">🌧️ Rain &amp; Thunder (Storm) [PRO]</option>
                                    <option value="media-waterfall">💧 Mountain Waterfall (Cascade)</option>
                                    <option value="media-babbling-brook">💧 Babbling Brook (Stream)</option>
                                    <option value="media-forest-breeze">🌲 Forest Breeze (Wind &amp; Birds)</option>
                                    <option value="media-forest-wind">🌲 Pine Conifers (Windy Forest)</option>
                                    <option value="media-wind-birds">🍃 Open Windfield (Morning Air)</option>
                                    <option value="media-howling-wind">💨 Howling Wind (Storm Ambience)</option>
                                    <option value="media-forest-night">🌙 Forest Night (Night Crickets)</option>
                                </optgroup>
                                <optgroup label="Calibrated Colored Noises">
                                    <option value="pink">🌸 Pink Noise (Calibrated 1/f)</option>
                                    <option value="brown">🪵 Brown Noise (Deep Warm Rumble)</option>
                                    <option value="green">🍃 Green Noise (Mid-Spectrum Calm)</option>
                                    <option value="blue">🔷 Blue Noise (High-Pitch Mask)</option>
                                    <option value="violet">💜 Violet Noise (Ultra-High Hiss)</option>
                                    <option value="white">⚪ White Noise (Full Broadband)</option>
                                </optgroup>
                                <optgroup label="Neuromodulated Acoustic Soundscapes">
                                    <option value="gamma-40">⚡ 40 Hz Gamma (Neuromodulation)</option>
                                </optgroup>
                                <optgroup label="Custom Audio File">
                                    <option value="custom-file">📁 Custom Audio File [PRO]</option>
                                </optgroup>
                            </select>
                            <div class="source-select-arrow" aria-hidden="true">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 9l6 6 6-6"/></svg>
                            </div>
                        </div>

                        <!-- Custom Audio File Upload Box -->
                        <div id="customAudioContainer" class="custom-audio-dropzone" hidden style="margin-top: 10px;">
                            <span>Click or tap to choose an audio file from your device</span>
                            <input type="file" id="customAudioInput" accept="audio/*" style="display: none;">
                            <div id="customAudioName" class="custom-file-badge">No file chosen yet</div>
                        </div>

                        <div class="drawer-bottom-actions">
                            <button type="button" class="drawer-close-btn" onclick="this.closest('details').open = false;">
                                <span>▲ Done / Close</span>
                            </button>
                        </div>
                    </div>
                </details>

                <!-- 2. Acoustic Tone & Ambience (Collapsible Box, default collapsed) -->
                <details class="clinical-advanced-drawer" style="margin-bottom: 10px;">
                    <summary>
                        <div class="drawer-summary-wrap">
                            <span class="drawer-summary-left">
                                <span class="drawer-header-icon">🎛️</span>
                                <span>Acoustic Tone &amp; Ambience</span>
                            </span>
                            <button type="button" class="setting-info-btn" data-setting-info="acousticTone" title="What is this? Tap for details" aria-label="Info on Acoustic Tone">ⓘ</button>
                        </div>
                    </summary>
                    <div class="advanced-drawer-body">
                        <!-- Tone Color / Brightness Slider -->
                        <div class="noise-slider-item">
                            <div class="attribute-label-row">
                                <label for="noiseToneSlider">Tone Brightness</label>
                                <span id="noiseToneLabel" class="vol-readout-pill">Balanced (50%)</span>
                            </div>
                            <input type="range" id="noiseToneSlider" min="0" max="1" step="0.01" value="0.5">
                            <div class="slider-subtext-row">
                                <span>Warm &amp; Dark</span>
                                <span>Natural</span>
                                <span>Crisp &amp; Bright</span>
                            </div>
                        </div>
                        <!-- Acoustic Space & Room Diffusion Slider -->
                        <div class="noise-slider-item" style="margin-top: 12px;">
                            <div class="attribute-label-row">
                                <label for="noiseReverbSlider">Reverb &amp; Diffusion</label>
                                <span id="noiseReverbLabel" class="vol-readout-pill">Dry (0%)</span>
                            </div>
                            <input type="range" id="noiseReverbSlider" min="0" max="1" step="0.01" value="0">
                            <div class="slider-subtext-row">
                                <span>Dry (In-Ear)</span>
                                <span>Cozy Room</span>
                                <span>Open Space</span>
                            </div>
                        </div>

                        <div class="drawer-bottom-actions">
                            <button type="button" class="drawer-close-btn" onclick="this.closest('details').open = false;">
                                <span>▲ Done / Close</span>
                            </button>
                        </div>
                    </div>
                </details>

                <!-- 3. Tailored Notch Filter (Default Active) (Collapsible Box, default collapsed) -->
                <details class="clinical-advanced-drawer" style="margin-bottom: 10px;">
                    <summary>
                        <div class="drawer-summary-wrap">
                            <span class="drawer-summary-left">
                                <span class="drawer-header-icon">🎯</span>
                                <span>Tailored Notch Filter (Default Active)</span>
                            </span>
                            <button type="button" class="setting-info-btn" data-setting-info="notchWidth" title="What is notch size? Tap for details" aria-label="Info on Notch Size">ⓘ</button>
                        </div>
                    </summary>
                    <div class="advanced-drawer-body">
                        <div class="simple-notch-status simple-only" style="margin-bottom: 8px;">
                            <span id="simpleNotchStatusText">🎯 <strong>Tailored Tinnitus Notch:</strong> Not matched yet (Calibrate pitch to enable notch)</span>
                        </div>
                        <label class="pro-only" style="display: flex; align-items: center; gap: 8px; font-weight: 600; cursor: pointer; margin-bottom: 8px;">
                            <input type="checkbox" id="notchEnabled" checked>
                            <span>Enable Tailored Notch Filter (Default Active)</span>
                        </label>

                        <!-- Prominent Notch Bandwidth Selector: 1/16, 1/8, 1/6, 1/4, 1/2 Octave -->
                        <div class="notch-size-control-group" id="notchSizeControlGroup" style="padding-top: 8px; border-top: 1px solid rgba(255, 255, 255, 0.08);">
                            <div class="attribute-label-row" style="margin-bottom: 6px;">
                                <label class="attribute-label" for="notchWidth">Notch Bandwidth (Octaves)</label>
                                <span class="vol-readout-pill" id="notchSizeReadout">1/6 Oct · Standard</span>
                            </div>
                            <div class="notch-chip-segmented" role="radiogroup" aria-label="Notch Bandwidth">
                                <button type="button" class="btn-notch-chip" data-notch="0.0625" title="Pinpoint narrow notch (1/16 Octave)">1/16 Oct</button>
                                <button type="button" class="btn-notch-chip" data-notch="0.125" title="Narrow notch (1/8 Octave)">1/8 Oct</button>
                                <button type="button" class="btn-notch-chip active" data-notch="0.1667" title="Clinical standard lateral inhibition notch (1/6 Octave)">1/6 Oct</button>
                                <button type="button" class="btn-notch-chip" data-notch="0.25" title="Wide notch (1/4 Octave)">1/4 Oct</button>
                                <button type="button" class="btn-notch-chip" data-notch="0.5" title="Extra-wide relief band (1/2 Octave)">1/2 Oct</button>
                            </div>
                            <select id="notchWidth" class="attribute-select" style="display: none;" aria-hidden="true">
                                <option value="0.0625">Narrow (1/16 octave)</option>
                                <option value="0.125">Narrow (1/8 octave)</option>
                                <option value="0.0833">Narrow (1/12 octave)</option>
                                <option value="0.1667" selected>Medium (1/6 octave · Clinical Standard)</option>
                                <option value="0.25">Wide (1/4 octave)</option>
                                <option value="0.5">Extra-Wide (1/2 octave)</option>
                            </select>
                        </div>

                        <div class="drawer-bottom-actions">
                            <button type="button" class="drawer-close-btn" onclick="this.closest('details').open = false;">
                                <span>▲ Done / Close</span>
                            </button>
                        </div>
                    </div>
                </details>

                <!-- 4. Sound Enhancers (Collapsible Box, default collapsed) -->
                <details class="clinical-advanced-drawer pro-only" id="soundscapeAdvancedDrawer" style="margin-bottom: 10px;">
                    <summary>
                        <div class="drawer-summary-wrap">
                            <span class="drawer-summary-left">
                                <span class="drawer-header-icon">✨</span>
                                <span>Soundscape Enhancers</span>
                            </span>
                            <button type="button" class="setting-info-btn" data-setting-info="soundscapeEnhancers" title="What are Soundscape Enhancers? Tap for details" aria-label="Info on Soundscape Enhancers">ⓘ</button>
                        </div>
                    </summary>
                    <div class="advanced-drawer-body">
                        <!-- Compact Left-Justified Enhancer Toggle Buttons -->
                        <div class="enhancer-buttons-list">
                            <!-- 8D Spatial Orbit -->
                            <div class="enhancer-toggle-row">
                                <button type="button" class="enhancer-toggle-btn" id="btnToggleSpatialOrbit" role="switch" aria-checked="false">
                                    <span class="enhancer-btn-indicator"></span>
                                    <div class="enhancer-btn-content">
                                        <strong class="enhancer-btn-title">8D Spatial Orbit</strong>
                                        <span class="enhancer-btn-desc">Gentle 360° stereo panning to reduce auditory fatigue</span>
                                    </div>
                                    <span class="enhancer-btn-state" id="stateSpatialOrbit">OFF</span>
                                </button>
                                <button type="button" class="setting-info-btn" data-setting-info="spatialOrbit" title="What is 8D Audio? Tap for details" aria-label="Info on 8D Spatial Audio">ⓘ</button>
                                <input type="checkbox" id="effectSpatialOrbit" class="sr-only" aria-hidden="true">
                            </div>

                            <!-- Ocean Swell Pacer -->
                            <div class="enhancer-toggle-row">
                                <button type="button" class="enhancer-toggle-btn" id="btnToggleBreathSwell" role="switch" aria-checked="false">
                                    <span class="enhancer-btn-indicator"></span>
                                    <div class="enhancer-btn-content">
                                        <strong class="enhancer-btn-title">Ocean Swell Pacer</strong>
                                        <span class="enhancer-btn-desc">6 breaths/min calming parasympathetic amplitude waves</span>
                                    </div>
                                    <span class="enhancer-btn-state" id="stateBreathSwell">OFF</span>
                                </button>
                                <button type="button" class="setting-info-btn" data-setting-info="breathSwell" title="What is Ocean Swell? Tap for details" aria-label="Info on Ocean Swell">ⓘ</button>
                                <input type="checkbox" id="effectBreathSwell" class="sr-only" aria-hidden="true">
                            </div>

                            <!-- Dusk Warmth Filter -->
                            <div class="enhancer-toggle-row">
                                <button type="button" class="enhancer-toggle-btn" id="btnToggleDuskWarmth" role="switch" aria-checked="false">
                                    <span class="enhancer-btn-indicator"></span>
                                    <div class="enhancer-btn-content">
                                        <strong class="enhancer-btn-title">Dusk Warmth Filter</strong>
                                        <span class="enhancer-btn-desc">Softens sharp high frequencies for hyperacusis comfort</span>
                                    </div>
                                    <span class="enhancer-btn-state" id="stateDuskWarmth">OFF</span>
                                </button>
                                <button type="button" class="setting-info-btn" data-setting-info="duskWarmth" title="What is Dusk Warmth? Tap for details" aria-label="Info on Dusk Warmth">ⓘ</button>
                                <input type="checkbox" id="effectDuskWarmth" class="sr-only" aria-hidden="true">
                            </div>

                            <!-- Dynamic Breath Rate Sweep (PRO) -->
                            <div class="enhancer-toggle-row pro-only">
                                <button type="button" class="enhancer-toggle-btn" id="btnToggleBreathSweep" role="switch" aria-checked="false">
                                    <span class="enhancer-btn-indicator"></span>
                                    <div class="enhancer-btn-content">
                                        <strong class="enhancer-btn-title">Dynamic Breath Sweep <span class="pro-tag-mini" style="font-size: 8px; padding: 1px 4px; background: rgba(245, 158, 11, 0.2); color: #f59e0b; border-radius: 4px; border: 1px solid rgba(245, 158, 11, 0.4);">PRO</span></strong>
                                        <span class="enhancer-btn-desc">Gradual heart-rate variability down-regulation</span>
                                    </div>
                                    <span class="enhancer-btn-state" id="stateBreathSweep">OFF</span>
                                </button>
                                <button type="button" class="setting-info-btn" data-setting-info="breathSweep" title="What is Dynamic Breath Sweep? Tap for details" aria-label="Info on Dynamic Breath Sweep">ⓘ</button>
                                <input type="checkbox" id="effectBreathSweep" class="sr-only" aria-hidden="true">
                            </div>

                            <!-- Breath Sweep Inputs -->
                            <div class="breath-sweep-inputs" style="margin-top: 6px; padding: 8px 10px; background: rgba(0,0,0,0.25); border-radius: 8px;">
                                <div class="breath-sweep-control-cell">
                                    <span>From:</span>
                                    <select id="breathSweepStart" class="attribute-select breath-sweep-select">
                                        <option value="12">12 breaths/min</option>
                                        <option value="10" selected>10 breaths/min</option>
                                        <option value="8">8 breaths/min</option>
                                    </select>
                                </div>
                                <div class="breath-sweep-control-cell">
                                    <span>Down to:</span>
                                    <select id="breathSweepEnd" class="attribute-select breath-sweep-select">
                                        <option value="6" selected>6 breaths/min</option>
                                        <option value="5">5 breaths/min</option>
                                        <option value="4">4 breaths/min</option>
                                    </select>
                                </div>
                                <div class="breath-sweep-control-cell">
                                    <span>Over:</span>
                                    <select id="breathSweepDuration" class="attribute-select breath-sweep-select">
                                        <option value="5">5 min</option>
                                        <option value="10" selected>10 min</option>
                                        <option value="15">15 min</option>
                                        <option value="20">20 min</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <!-- 40 Hz Gamma Neuromodulation Options (Active when 40 Hz Gamma Soundscape is selected) -->
                        <div id="gammaOptionsBlock" class="gamma-options-block" style="display: none; margin-top: 10px; padding: 10px; background: rgba(168, 85, 247, 0.08); border: 1px solid rgba(168, 85, 247, 0.25); border-radius: 8px;">
                            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
                                <strong style="color: #c084fc; font-size: 12px;">⚡ 40 Hz Gamma Neuromodulation</strong>
                                <span class="effects-badge" style="background: rgba(168, 85, 247, 0.2); color: #e9d5ff; border-color: rgba(168, 85, 247, 0.4); font-size: 9px; padding: 1px 6px;">40 Hz AM</span>
                            </div>
                            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 6px;">
                                <label for="gammaDepthSelect" style="font-size: 11px; color: #fff; font-weight: 600;">Modulation Depth:</label>
                                <select id="gammaDepthSelect" class="attribute-select" style="width: auto; padding: 3px 8px; font-size: 11px;">
                                    <option value="0.5">Gentle (50%)</option>
                                    <option value="0.85" selected>Standard (85%)</option>
                                    <option value="1.0">Deep (100%)</option>
                                </select>
                            </div>
                        </div>

                        <div class="drawer-bottom-actions">
                            <button type="button" class="drawer-close-btn" onclick="this.closest('details').open = false;">
                                <span>▲ Done / Close</span>
                            </button>
                        </div>
                    </div>
                </details>`;

const noiseStartIdx = content.indexOf(noiseStartMarker);
const noiseEndIdx = content.indexOf(noiseEndMarker);
if (noiseStartIdx !== -1 && noiseEndIdx !== -1) {
    content = content.substring(0, noiseStartIdx) + newNoiseBody + '\n' + content.substring(noiseEndIdx);
    console.log('Successfully replaced viewNoise!');
} else {
    console.error('Failed to locate viewNoise boundaries!', { noiseStartIdx, noiseEndIdx });
}

// 2. Update viewBinaural
const binStartMarker = '<div class="view-card-panel" id="binauralPanel">';
const binEndMarker = '        </div>\n    </div>\n\n\n\n    <!-- =========================================================================\n         VIEW 9: HEARING CHECK';

const newBinauralBody = `<div class="view-card-panel" id="binauralPanel">
                <!-- Box 1: Carrier Waveform & Resonance (Default collapsed) -->
                <details class="clinical-advanced-drawer" style="margin-top: 0; margin-bottom: 10px;">
                    <summary>
                        <div class="drawer-summary-wrap">
                            <span class="drawer-summary-left">
                                <span class="drawer-header-icon">〰️</span>
                                <span>Carrier Waveform &amp; Resonance</span>
                            </span>
                            <button type="button" class="setting-info-btn" data-setting-info="binauralCarrier" title="What is this? Tap for details" aria-label="Info on Binaural Carrier">ⓘ</button>
                        </div>
                    </summary>
                    <div class="advanced-drawer-body">
                        <label for="binauralCarrier" class="attribute-label" style="margin-bottom: 6px;">Carrier Waveform</label>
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
                                <option value="216" selected>216 Hz · Optimal MSO Phase-Lock (Deep Comfort)</option>
                                <option value="432">432 Hz · Natural Harmony</option>
                                <option value="528">528 Hz · Solfeggio Clarity</option>
                                <option value="174">174 Hz · Deep Grounding</option>
                                <option value="400">400 Hz · Clinical Standard</option>
                                <option value="custom">Custom Fundamental</option>
                            </select>
                        </div>

                        <div class="drawer-bottom-actions">
                            <button type="button" class="drawer-close-btn" onclick="this.closest('details').open = false;">
                                <span>▲ Done / Close</span>
                            </button>
                        </div>
                    </div>
                </details>

                <!-- Box 2: Entrainment Delivery Mode (Default collapsed) -->
                <details class="clinical-advanced-drawer" style="margin-bottom: 10px;">
                    <summary>
                        <div class="drawer-summary-wrap">
                            <span class="drawer-summary-left">
                                <span class="drawer-header-icon">🎧</span>
                                <span>Entrainment Delivery Mode</span>
                            </span>
                            <button type="button" class="setting-info-btn" data-setting-info="binauralDelivery" title="What is this? Tap for details" aria-label="Info on Entrainment Delivery">ⓘ</button>
                        </div>
                    </summary>
                    <div class="advanced-drawer-body">
                        <label class="attribute-label" style="margin-bottom: 6px;">Pacing Delivery</label>
                        <div class="tone-mode-segmented compact" id="binauralDeliveryWrap" role="radiogroup" aria-label="Entrainment delivery mode">
                            <label class="tone-mode-btn active" id="deliveryBtnBinaural" title="Binaural Beats: Frequency offset between ears. Requires stereo headphones">
                                <input type="radio" name="binauralDeliveryMode" value="binaural" checked hidden>
                                <span>Binaural (Headphones)</span>
                            </label>
                            <label class="tone-mode-btn" id="deliveryBtnIsochronic" title="Isochronic Pulses: Rhythmic gain pulses. Effective on speakers or single-sided hearing">
                                <input type="radio" name="binauralDeliveryMode" value="isochronic" hidden>
                                <span>Isochronic (Speakers/Mono)</span>
                            </label>
                        </div>

                        <div id="binauralRoutingLabel" class="status-pill" style="font-size: 11px; text-align: center; margin-top: 10px; width: 100%; display: block; box-sizing: border-box;">
                            LEFT 432 Hz | RIGHT 434.5 Hz
                        </div>

                        <div class="drawer-bottom-actions">
                            <button type="button" class="drawer-close-btn" onclick="this.closest('details').open = false;">
                                <span>▲ Done / Close</span>
                            </button>
                        </div>
                    </div>
                </details>

                <!-- Box 3: Target Brainwave State (Default collapsed) -->
                <details class="clinical-advanced-drawer" style="margin-bottom: 10px;">
                    <summary>
                        <div class="drawer-summary-wrap">
                            <span class="drawer-summary-left">
                                <span class="drawer-header-icon">🧠</span>
                                <span>Target Brainwave State</span>
                            </span>
                            <button type="button" class="setting-info-btn" data-setting-info="binauralBeatFreq" title="What is this? Tap for details" aria-label="Info on Target Brainwave State">ⓘ</button>
                        </div>
                    </summary>
                    <div class="advanced-drawer-body">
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
                        <div class="entrainment-orb-card" id="entrainmentOrbCard" title="Synchronized Visual Entrainment: Pulses at your exact brainwave beat frequency" style="margin-top: 10px;">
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

                        <div class="drawer-bottom-actions">
                            <button type="button" class="drawer-close-btn" onclick="this.closest('details').open = false;">
                                <span>▲ Done / Close</span>
                            </button>
                        </div>
                    </div>
                </details>

                <!-- Box 4: Tailored Tinnitus Notch (Default collapsed) -->
                <details class="clinical-advanced-drawer" style="margin-bottom: 10px;">
                    <summary>
                        <div class="drawer-summary-wrap">
                            <span class="drawer-summary-left">
                                <span class="drawer-header-icon">🎯</span>
                                <span>Tailored Tinnitus Notch</span>
                            </span>
                            <button type="button" class="setting-info-btn" data-setting-info="binauralNotch" title="What is this? Tap for details" aria-label="Info on Binaural Notch">ⓘ</button>
                        </div>
                    </summary>
                    <div class="advanced-drawer-body">
                        <label style="display: flex; align-items: center; gap: 8px; font-weight: 600; cursor: pointer; font-size: 13px;">
                            <input type="checkbox" id="binauralNotchEnabled" checked>
                            <span>Tailored Tinnitus Notch (Default Active)</span>
                        </label>
                        <div id="binauralNotchStatus" style="font-size: 11.5px; color: var(--accent-emerald, #34d399); margin-top: 6px; line-height: 1.4;">
                            Notching matched tinnitus frequency (1/6 Octave)
                        </div>

                        <div class="drawer-bottom-actions">
                            <button type="button" class="drawer-close-btn" onclick="this.closest('details').open = false;">
                                <span>▲ Done / Close</span>
                            </button>
                        </div>
                    </div>
                </details>

                <!-- Box 5: Brainwave Journey & Sweeps (Default collapsed) -->
                <details class="clinical-advanced-drawer pro-only" id="binauralAdvancedDrawer" style="margin-bottom: 10px;">
                    <summary>
                        <div class="drawer-summary-wrap">
                            <span class="drawer-summary-left">
                                <span class="drawer-header-icon">🚀</span>
                                <span>Brainwave Journey &amp; Trajectories</span>
                            </span>
                            <button type="button" class="setting-info-btn" data-setting-info="binauralJourney" title="What is this? Tap for details" aria-label="Info on Brainwave Journey">ⓘ</button>
                        </div>
                    </summary>
                    <div class="advanced-drawer-body">
                        <p style="font-size: 11.5px; color: var(--text-secondary); margin-bottom: 8px; line-height: 1.4;">
                            <em>Stereo headphones required.</em> Gently steers brainwave activity over time using relaxed psychoacoustic entrainment.
                        </p>

                        <!-- Program Selection -->
                        <div class="deck-control-group" style="margin-bottom: 8px;">
                            <label for="binauralProgramSelect" class="attribute-label">Brainwave Journey Program</label>
                            <select id="binauralProgramSelect" class="attribute-select">
                                <option value="slow-down" selected>Slow Me Down (Alpha 10 Hz → Delta 2.5 Hz · Relax &amp; Unwind)</option>
                                <option value="deep-sleep">Deep Sleep Descent (Theta 6.0 Hz → Delta 1.5 Hz · Nighttime Sleep)</option>
                                <option value="wake-up">Wake Me Up (Theta 6.0 Hz → Beta 18.0 Hz · Alertness &amp; Energy)</option>
                                <option value="calm-focus">Calm Focus (Beta 14.0 Hz → Alpha 10.0 Hz · Work &amp; Concentration)</option>
                                <option value="gamma-peak">Gamma Clarity (Alpha 10 Hz → Gamma 40 Hz · Peak Focus &amp; Binding)</option>
                                <option value="steady">Steady Brainwave (Fixed frequency without sweeping)</option>
                                <option value="custom">Custom Trajectory (Interactive Envelope Graph)</option>
                            </select>
                        </div>

                        <!-- Session Duration & Transition Row -->
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px;">
                            <div class="deck-control-group" style="margin-bottom: 0;">
                                <label for="binauralSessionDuration" class="attribute-label">Session Length</label>
                                <select id="binauralSessionDuration" class="attribute-select">
                                    <option value="15">15 Minutes</option>
                                    <option value="30" selected>30 Minutes (Recommended)</option>
                                    <option value="45">45 Minutes</option>
                                    <option value="60">60 Minutes</option>
                                </select>
                            </div>
                            <div class="deck-control-group" style="margin-bottom: 0;">
                                <label for="binauralCurveType" class="attribute-label">Glide Style</label>
                                <select id="binauralCurveType" class="attribute-select">
                                    <option value="relaxed" selected>S-Shaped (Relaxed Drift)</option>
                                    <option value="linear">Linear (Constant Slope)</option>
                                </select>
                            </div>
                        </div>

                        <!-- Interactive Multi-Step Trajectory Graph (Audacity-Style Envelope Editor) -->
                        <div class="binaural-graph-card">
                            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 10px; color: var(--text-muted); margin-bottom: 6px; flex-wrap: wrap; gap: 4px;">
                                <span>Start: <strong id="binauralGraphStartLabel" style="color: var(--primary-cyan);">10.0 Hz</strong></span>
                                <div style="display: flex; align-items: center; gap: 6px;">
                                    <span id="binauralGraphProgramBadge" style="font-weight: 700; color: #fff;">Slow Me Down</span>
                                    <span id="binauralGraphStepsBadge" class="status-pill" style="font-size: 9px; padding: 1px 6px; background: rgba(0, 240, 255, 0.15); color: var(--primary-cyan); border: 1px solid rgba(0, 240, 255, 0.3);">2 Points · 1 Step</span>
                                </div>
                                <span>Finish: <strong id="binauralGraphEndLabel" style="color: #34d399;">2.5 Hz</strong></span>
                            </div>

                            <canvas id="binauralCurveCanvas" width="560" height="135" style="width: 100%; height: 135px; border-radius: 6px; cursor: crosshair; touch-action: none; background: #02060d;"></canvas>

                            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 9px; color: var(--text-muted); margin-top: 4px;">
                                <span>0 min</span>
                                <span id="binauralGraphMidTime">15 min (drifting)</span>
                                <span id="binauralGraphEndTime">30 min</span>
                            </div>

                            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px; padding-top: 6px; border-top: 1px solid rgba(255, 255, 255, 0.08); flex-wrap: wrap; gap: 6px;">
                                <div style="font-size: 10px; color: var(--text-muted); display: flex; align-items: center; gap: 4px;">
                                    <span><strong>Click line</strong> to add point • <strong>Tap point</strong> to select • <strong>Drag</strong> to adjust</span>
                                </div>
                                <div style="display: gap: 6px; align-items: center;">
                                    <button type="button" id="binauralDeleteWaypointBtn" class="analyzer-action-btn danger" title="Remove selected waypoint" style="padding: 2px 8px; font-size: 10px; display: none; color: #f87171; border-color: rgba(239, 68, 68, 0.4);">× Delete Point</button>
                                    <button type="button" id="binauralAddWaypointBtn" class="analyzer-action-btn" title="Add waypoint in longest step" style="padding: 2px 8px; font-size: 10px;">+ Add Step</button>
                                    <button type="button" id="binauralResetWaypointsBtn" class="analyzer-action-btn" title="Reset curve to program default" style="padding: 2px 8px; font-size: 10px;">Reset Steps</button>
                                </div>
                            </div>

                            <div id="binauralStepsContainer" class="binaural-steps-chips-row" style="margin-top: 6px; display: flex; flex-wrap: wrap; gap: 4px;"></div>
                        </div>

                        <div style="font-size: 10px; color: var(--text-muted); margin-top: 6px; margin-bottom: 8px; line-height: 1.35;">
                            <strong>Multi-Step Brainwave Journey:</strong> Click anywhere directly on the graph line to add waypoints, just like in Audacity. Drag points to adjust frequency and timing.
                        </div>

                        <input type="checkbox" id="binauralCustomEnabled" hidden>
                        <input type="checkbox" id="binauralSweepEnabled" checked hidden>

                        <div class="drawer-bottom-actions">
                            <button type="button" class="drawer-close-btn" onclick="this.closest('details').open = false;">
                                <span>▲ Done / Close</span>
                            </button>
                        </div>
                    </div>
                </details>`;

const binStartIdx = content.indexOf(binStartMarker);
const binEndIdx = content.indexOf(binEndMarker);
if (binStartIdx !== -1 && binEndIdx !== -1) {
    content = content.substring(0, binStartIdx) + newBinauralBody + '\n' + content.substring(binEndIdx);
    console.log('Successfully replaced viewBinaural!');
} else {
    console.error('Failed to locate viewBinaural boundaries!', { binStartIdx, binEndIdx });
}

fs.writeFileSync(indexHtmlPath, content, 'utf8');
console.log('Successfully wrote index.html!');
