const fs = require('fs');

const indexHtmlPath = 'index.html';
let content = fs.readFileSync(indexHtmlPath, 'utf8');

// 1. Replace viewAbout content
const aboutStartMarker = '<div class="clinical-guide-body">';
const aboutEndMarker = '        </div>\n    \n        </div>\n    </div>\n\n    <!-- =========================================================================\n         VIEW 11: WELLBEING DASHBOARD';

const newAboutBody = `<div class="clinical-guide-body">
            <!-- Box 1: How It Works • The Science of Sound Relief (Open by default) -->
            <details class="clinical-advanced-drawer" open style="margin-top: 0; margin-bottom: 12px; border-left: 3px solid #00f0ff;">
                <summary>
                    <span style="display: flex; align-items: center; gap: 8px;">
                        <span>🔬</span>
                        <span>How It Works • The Science of Sound Relief</span>
                    </span>
                </summary>
                <div class="advanced-drawer-body">
                    <p style="font-size: 13.5px; line-height: 1.6; color: #f1f5f9; margin-bottom: 10px;">
                        You do not need an audiology degree to understand what is happening inside your ears:
                    </p>
                    <div style="display: flex; flex-direction: column; gap: 8px; font-size: 13px; line-height: 1.6; color: #cbd5e1;">
                        <div style="padding: 8px 12px; background: rgba(0, 0, 0, 0.25); border-radius: 6px;">
                            <strong style="color: #38bdf8;">1. Sound hits your ears:</strong> Normal sound vibrates thousands of microscopic hair cells inside your inner ear (the cochlea), transmitting pitches to your brain.
                        </div>
                        <div style="padding: 8px 12px; background: rgba(0, 0, 0, 0.25); border-radius: 6px;">
                            <strong style="color: #38bdf8;">2. Frequencies go missing:</strong> When your ear experiences strain, loud noise, or natural aging, certain hair cells stop sending signals to the auditory cortex.
                        </div>
                        <div style="padding: 8px 12px; background: rgba(0, 0, 0, 0.25); border-radius: 6px;">
                            <strong style="color: #38bdf8;">3. Your brain fills in the blanks:</strong> Your brain turns up its internal sensitivity (central auditory gain) searching for missing pitches. That phantom signal is the ringing, hissing, or buzzing you hear.
                        </div>
                        <div style="padding: 8px 12px; background: rgba(52, 211, 153, 0.1); border: 1px solid rgba(52, 211, 153, 0.3); border-radius: 6px; color: #34d399;">
                            <strong>✓ How AcuTone Helps:</strong> By accurately matching your missing frequencies and gently carving them out of soothing nature soundscapes (or flanking them with desynchronizing acoustic rhythms), AcuTone triggers natural lateral inhibition so hyperactive neurons calm down and stop straining.
                        </div>
                    </div>
                </div>
            </details>

            <!-- Box 2: Quick Start • 3 Steps to Relief (Clean, concise rewrite) -->
            <details class="clinical-advanced-drawer" style="margin-bottom: 12px; border-left: 3px solid #38bdf8;">
                <summary>
                    <span style="display: flex; align-items: center; gap: 8px;">
                        <span>📘</span>
                        <span>Quick Start • 3 Simple Steps to Relief</span>
                    </span>
                </summary>
                <div class="advanced-drawer-body">
                    <div style="display: flex; flex-direction: column; gap: 10px; font-size: 13px; line-height: 1.6; color: #cbd5e1;">
                        <div style="padding: 10px 14px; background: rgba(0, 0, 0, 0.3); border-radius: 8px;">
                            <strong style="color: #38bdf8;">Step 1: Match Your Pitch</strong>
                            <p style="margin: 4px 0 0; color: #94a3b8;">Use the pitch slider or tap the Pitch Matching Wizard. Adjust until the tone matches your tinnitus, then tap <strong>Match Tone</strong>. Once saved, your profile is remembered permanently.</p>
                        </div>
                        <div style="padding: 10px 14px; background: rgba(0, 0, 0, 0.3); border-radius: 8px;">
                            <strong style="color: #38bdf8;">Step 2: Choose Your Atmosphere</strong>
                            <p style="margin: 4px 0 0; color: #94a3b8;">Pick an organic soundscape like <em>Forest Air</em>, <em>Warm Rain</em>, or <em>Distant Surf</em>. AcuTone automatically notches out your tinnitus frequency so the damaged neurons get restful quiet.</p>
                        </div>
                        <div style="padding: 10px 14px; background: rgba(0, 0, 0, 0.3); border-radius: 8px;">
                            <strong style="color: #38bdf8;">Step 3: Listen at the "Mixing Point"</strong>
                            <p style="margin: 4px 0 0; color: #94a3b8;">Keep device volume gentle (~60 dBA)—just loud enough so the sound softly blends with your tinnitus, rather than blasting over it. This allows your brain to habituate naturally.</p>
                        </div>
                    </div>
                </div>
            </details>

            <!-- Box 3: Plain-English Soundscape & Noise Decoder -->
            <details class="clinical-advanced-drawer" style="margin-bottom: 12px; border-left: 3px solid #f472b6;">
                <summary>
                    <span style="display: flex; align-items: center; gap: 8px;">
                        <span>🎧</span>
                        <span>Soundscapes &amp; Noise Colors Explained</span>
                    </span>
                </summary>
                <div class="advanced-drawer-body">
                    <p style="font-size: 13px; color: #cbd5e1; margin-bottom: 12px;">Here is what each acoustic texture does and when to use it:</p>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 10px; font-size: 12.5px; line-height: 1.55;">
                        <div style="padding: 10px 12px; background: rgba(0, 0, 0, 0.25); border-radius: 8px;">
                            <strong style="color: #f472b6;">🌸 Pink Noise (Balanced 1/f)</strong>
                            <p style="margin: 3px 0 0; color: #94a3b8;">Equal acoustic energy per octave. Balanced rainfall texture; clinical gold standard for tinnitus masking and lateral inhibition.</p>
                        </div>
                        <div style="padding: 10px 12px; background: rgba(0, 0, 0, 0.25); border-radius: 8px;">
                            <strong style="color: #d97706;">🐻 Brown Noise (Deep &amp; Warm)</strong>
                            <p style="margin: 3px 0 0; color: #94a3b8;">Deep waterfall rumble with rich low bass. Deeply calming for sleep and low-frequency humming tinnitus.</p>
                        </div>
                        <div style="padding: 10px 12px; background: rgba(0, 0, 0, 0.25); border-radius: 8px;">
                            <strong style="color: #10b981;">🌿 Green Noise (Natural Center)</strong>
                            <p style="margin: 3px 0 0; color: #94a3b8;">Concentrated near 500 Hz like forest breezes. Calms racing thoughts, anxiety, and enhances focus.</p>
                        </div>
                        <div style="padding: 10px 12px; background: rgba(0, 0, 0, 0.25); border-radius: 8px;">
                            <strong style="color: #38bdf8;">🌊 Ocean Surf (Breathing Waves)</strong>
                            <p style="margin: 3px 0 0; color: #94a3b8;">Gentle rhythmic swells rolling at 6 breaths per minute. Promotes vagus nerve parasympathetic relaxation.</p>
                        </div>
                        <div style="padding: 10px 12px; background: rgba(0, 0, 0, 0.25); border-radius: 8px;">
                            <strong style="color: #60a5fa;">🔷 Blue &amp; Violet Noise (High Treble)</strong>
                            <p style="margin: 3px 0 0; color: #94a3b8;">Crisp high-treble energy targeting ultra-high piercing rings (10 kHz–16 kHz) without loud overall volume.</p>
                        </div>
                    </div>
                </div>
            </details>

            <!-- Box 4: Why Do Some People Experience Multiple Tones & Overtones? -->
            <details class="clinical-advanced-drawer" style="margin-bottom: 12px; border-left: 3px solid #a855f7;">
                <summary>
                    <span style="display: flex; align-items: center; gap: 8px;">
                        <span>🎹</span>
                        <span>Multiple Tones &amp; Overtones Explained</span>
                    </span>
                </summary>
                <div class="advanced-drawer-body">
                    <p style="font-size: 13px; color: #cbd5e1; margin-bottom: 10px;">
                        Hearing multiple pitches or whistling chords is completely normal and happens for two physical reasons:
                    </p>
                    <div style="display: flex; flex-direction: column; gap: 10px; font-size: 12.5px; line-height: 1.55; color: #cbd5e1;">
                        <div style="padding: 10px 12px; background: rgba(0, 0, 0, 0.25); border-radius: 8px;">
                            <strong style="color: #c084fc;">🎹 The Cochlear Piano Keyboard:</strong>
                            Inside your cochlea, hair cells are arranged like piano keys from bass to treble. If two or three distinct spots experience strain, your brain turns up the volume on each spot at once, producing multiple distinct pitches (e.g. a low hum paired with a high whistle).
                        </div>
                        <div style="padding: 10px 12px; background: rgba(0, 0, 0, 0.25); border-radius: 8px;">
                            <strong style="color: #c084fc;">🎼 Acoustic Harmonics:</strong>
                            Just like a vibrating guitar string produces natural overtones (octaves and fifths), your ear membranes naturally ripple at harmonic multiples of your core pitch. AcuTone lets you match multiple independent tones or add harmonic overtone layers.
                        </div>
                    </div>
                </div>
            </details>

            <!-- Box 5: The Stress & Tinnitus Connection (Moved lower down as requested) -->
            <details class="clinical-advanced-drawer" style="margin-bottom: 12px; border-left: 3px solid #10b981;">
                <summary>
                    <span style="display: flex; align-items: center; gap: 8px;">
                        <span>🌿</span>
                        <span>The Stress &amp; Tinnitus Connection: Why Deep Relaxation Helps</span>
                    </span>
                </summary>
                <div class="advanced-drawer-body">
                    <p style="font-size: 13px; line-height: 1.6; color: #f1f5f9; margin-bottom: 10px;">
                        Many people notice tinnitus is louder on stressful days or after poor sleep. This is not imagination—it is grounded in neuro-auditory science:
                    </p>
                    <div style="display: flex; flex-direction: column; gap: 8px; font-size: 12.5px; line-height: 1.55; color: #cbd5e1;">
                        <div style="padding: 8px 12px; background: rgba(0, 0, 0, 0.25); border-radius: 6px;">
                            <strong style="color: #34d399;">1. Limbic &amp; Autonomic Bridge:</strong> Your auditory cortex is directly linked to emotional and threat-detection circuits in the limbic system. Stress triggers sympathetic fight-or-flight arousal.
                        </div>
                        <div style="padding: 8px 12px; background: rgba(0, 0, 0, 0.25); border-radius: 6px;">
                            <strong style="color: #34d399;">2. Central Gain Elevation:</strong> Under stress, the brain turns up its sensory volume knob (central auditory gain). This makes internal tinnitus signals ring louder and sharper.
                        </div>
                        <div style="padding: 8px 12px; background: rgba(0, 0, 0, 0.25); border-radius: 6px;">
                            <strong style="color: #34d399;">3. Breaking the Tension Loop:</strong> Calming natural acoustics and gentle brainwave entrainment down-regulate autonomic arousal into parasympathetic rest-and-digest, easing hyper-vigilance so tinnitus recedes into the background.
                        </div>
                    </div>
                </div>
            </details>

            <!-- Box 6: Why AcuTone Was Built (Founder's Story) -->
            <details class="clinical-advanced-drawer" style="margin-bottom: 12px; border-left: 3px solid #ffb703;">
                <summary>
                    <span style="display: flex; align-items: center; gap: 8px;">
                        <span>💬</span>
                        <span>Why AcuTone Was Built: A Personal Journey</span>
                    </span>
                </summary>
                <div class="advanced-drawer-body">
                    <p style="font-size: 13px; line-height: 1.6; color: #e2e8f0; margin-bottom: 10px;">
                        "I built AcuTone out of personal necessity. I have lived with severe, very loud tinnitus in both ears for over 20 years. Over two decades, I searched for effective tools, but nothing available combined all the scientifically grounded techniques—exact multi-tone pitch matching, Acoustic CR neuromodulation, dynamic notched nature soundscapes, and brainwave pacing—into a single, easy-to-use application without exploitative subscriptions or gimmicks. Nothing existed that would do what I needed, so I built it myself. My hope is that it brings you the same quiet, relief, and peace of mind that it gives me every single day."
                    </p>
                    <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px; font-size: 11px; color: var(--text-muted); border-top: 1px solid rgba(255, 255, 255, 0.08); padding-top: 8px;">
                        <span>— Creator &amp; Fellow Tinnitus Sufferer</span>
                        <span style="color: #34d399; font-weight: 700;">✓ 100% Independent • Zero Subscriptions</span>
                    </div>
                </div>
            </details>

            <!-- Box 7: Total Privacy Guarantee -->
            <details class="clinical-advanced-drawer" style="margin-bottom: 12px; border-left: 3px solid #34d399;">
                <summary>
                    <span style="display: flex; align-items: center; gap: 8px;">
                        <span>🔒</span>
                        <span>Total Privacy Guarantee: 100% On-Device &amp; Offline</span>
                    </span>
                </summary>
                <div class="advanced-drawer-body">
                    <p style="font-size: 13px; line-height: 1.6; color: #e2e8f0; margin-bottom: 8px;">
                        We believe hearing perception and wellness symptom logs are strictly personal. AcuTone is engineered to be <strong>100% offline, local, and private</strong>:
                    </p>
                    <ul style="font-size: 12px; line-height: 1.6; color: #cbd5e1; margin: 0 0 8px 18px; padding: 0;">
                        <li><strong>Zero Data Collection:</strong> We do not collect, track, store, or sell any user data.</li>
                        <li><strong>100% On-Device Storage:</strong> All pitch matches, daily distress scores, and therapy profiles remain strictly inside your device's local memory sandbox.</li>
                        <li><strong>No Cloud Servers or Tracking SDKs:</strong> Functions completely without internet access. No analytics, no advertising trackers.</li>
                        <li><strong>You Are in Full Control:</strong> When you copy a profile report, it copies directly to your device clipboard—nowhere else.</li>
                    </ul>
                </div>
            </details>

            <!-- Box 8: Clinical Science & Peer-Reviewed Literature -->
            <details class="clinical-advanced-drawer" style="margin-bottom: 12px; border-left: 3px solid #00f0ff;">
                <summary>
                    <span style="display: flex; align-items: center; gap: 8px;">
                        <span>📑</span>
                        <span>Clinical Science &amp; Peer-Reviewed Literature</span>
                    </span>
                </summary>
                <div class="advanced-drawer-body">
                    <p style="font-size: 12.5px; color: #cbd5e1; margin-bottom: 10px;">
                        Subjective tinnitus is commonly associated with hyperactive, pathologically synchronized firing in tonotopically mapped auditory cortex neurons following peripheral deafferentation. AcuTone incorporates five established clinical acoustic mechanisms:
                    </p>
                    <div style="display: flex; flex-direction: column; gap: 12px; font-size: 12px; line-height: 1.55; color: #cbd5e1;">
                        <div>
                            <strong style="color: #38bdf8; font-size: 13px;">1. Tailored Notched Sound Therapy (TMNMT)</strong>
                            <p style="margin: 2px 0;">Filtering out a notch centered at the matched tinnitus pitch allows surrounding neurons to be stimulated while tinnitus neurons rest, activating cortical <em>lateral inhibition</em> (Okamoto et al., 2010, PNAS; Pantev et al., 2012).</p>
                        </div>
                        <div>
                            <strong style="color: #38bdf8; font-size: 13px;">2. Acoustic CR (Coordinated Reset) Neuromodulation</strong>
                            <p style="margin: 2px 0;">Developed by Prof. Peter A. Tass at Jülich Research Centre. Delivers clustered pure tones outside the notch in pseudo-random sequences to desynchronize pathologically synchronized neural clusters (Tass et al., 2012; Adamchic et al., 2014).</p>
                        </div>
                        <div>
                            <strong style="color: #38bdf8; font-size: 13px;">3. Residual Inhibition (RI) Rapid Testing</strong>
                            <p style="margin: 2px 0;">Brief narrowband stimulation (+10 to +15 dB SL for 60s) temporarily suppresses tinnitus in responsive listeners, confirming central auditory origin (Vernon &amp; Meikle, 1981; Roberts, 2007).</p>
                        </div>
                        <div>
                            <strong style="color: #38bdf8; font-size: 13px;">4. Binaural &amp; Isochronic Brainwave Entrainment</strong>
                            <p style="margin: 2px 0;">Dichotic detuning creates phantom beats in the superior olivary complex, guiding brainwave trajectories smoothly down to Delta (2.5 Hz) and Theta (6 Hz), or up to 40 Hz Gamma (Oster, 1973; Chaieb et al., 2015).</p>
                        </div>
                        <div>
                            <strong style="color: #38bdf8; font-size: 13px;">5. Conversational Reference Anchor Calibration (~60 dBA)</strong>
                            <p style="margin: 2px 0 6px;">1,000 Hz reference warble tone calibrates device hardware volume against conversational speech, ensuring reproducible sensation levels (dB SL).</p>
                            <button type="button" class="btn-open-calibration-modal" style="background: rgba(0, 240, 255, 0.08); border: 1px solid rgba(0, 240, 255, 0.3); border-radius: 8px; color: var(--primary-cyan, #00f0ff); padding: 5px 12px; font-size: 11.5px; font-weight: 600; cursor: pointer;">
                                🎧 Launch Volume Baseline Calibration (~60 dBA)
                            </button>
                        </div>
                        <div>
                            <strong style="color: #38bdf8; font-size: 13px;">6. 40 Hz Gamma Sensory Stimulation Research</strong>
                            <p style="margin: 2px 0;">Laboratory investigations (MIT Tsai lab) exploring rhythmic 40 Hz auditory/visual rhythms for cognitive and sensory oscillation support (Iaccarino et al., 2016; Martorell et al., 2019).</p>
                        </div>
                    </div>
                </div>
            </details>

            <!-- Box 9: Official Medical & Audiological Safety Disclaimer (Prominent at bottom) -->
            <details class="clinical-advanced-drawer" id="officialDisclaimerCard" style="margin-bottom: 12px; border-left: 4px solid #f87171;" open>
                <summary>
                    <span style="display: flex; align-items: center; gap: 8px; color: #fca5a5;">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                        <span>Official Medical &amp; Audiological Safety Notice</span>
                    </span>
                </summary>
                <div class="advanced-drawer-body">
                    <div style="display: flex; flex-direction: column; gap: 8px; font-size: 12px; line-height: 1.55; color: #cbd5e1;">
                        <div style="background: rgba(0, 0, 0, 0.25); padding: 8px 12px; border-radius: 6px;">
                            <strong style="color: #fca5a5; display: block; margin-bottom: 2px;">1. Non-Medical Wellness Aid:</strong>
                            AcuTone is an acoustic comfort, sound relaxation, and habituation aid designed solely for personal wellness. It is <strong>not</strong> an FDA-cleared, CE-marked medical device or diagnostic instrument, and does not diagnose, treat, mitigate, or cure tinnitus or any underlying medical condition.
                        </div>
                        <div style="background: rgba(0, 0, 0, 0.25); padding: 8px 12px; border-radius: 6px;">
                            <strong style="color: #fca5a5; display: block; margin-bottom: 2px;">2. Medical &amp; Audiological Consultation:</strong>
                            Tinnitus can sometimes indicate a treatable medical condition. If you experience <strong>sudden-onset ringing</strong>, <strong>unilateral (one-sided) tinnitus</strong>, <strong>pulsatile tinnitus (rhythmic heartbeat whooshing)</strong>, <strong>dizziness / vertigo</strong>, <strong>ear pain / discharge</strong>, or <strong>sudden hearing loss</strong>, discontinue use immediately and seek professional evaluation from an Otolaryngologist (ENT physician) or Audiologist.
                        </div>
                        <div style="background: rgba(0, 0, 0, 0.25); padding: 8px 12px; border-radius: 6px;">
                            <strong style="color: #fca5a5; display: block; margin-bottom: 2px;">3. Safe Listening Practices:</strong>
                            Always listen at low to moderate conversational volumes (~60 dBA). Never play tones or soundscapes at uncomfortably loud volumes. Sound therapy should blend softly with your tinnitus at the "mixing point", not drown it out completely. Take regular listening breaks if you experience auditory fatigue.
                        </div>
                    </div>
                </div>
            </details>
        </div>`;

const aboutStartIdx = content.indexOf(aboutStartMarker);
const aboutEndIdx = content.indexOf(aboutEndMarker);
if (aboutStartIdx !== -1 && aboutEndIdx !== -1) {
    content = content.substring(0, aboutStartIdx) + newAboutBody + '\n    ' + content.substring(aboutEndIdx);
    console.log('Successfully replaced viewAbout!');
} else {
    console.error('Failed to locate viewAbout boundaries!', { aboutStartIdx, aboutEndIdx });
}

// 2. Replace consumerSettingsModal body
const settingsStartMarker = '<div class="consumer-settings-body">';
const settingsEndMarker = '        </div>\n    </div>\n</div>\n\n<!-- Manage Favorites & Custom Mixes Modal -->';

const newSettingsBody = `<div class="consumer-settings-body">
            <!-- Box 1: Guided Pitch Matching Wizard & Calibration (Open by default) -->
            <details class="clinical-advanced-drawer" open style="margin-top: 0; margin-bottom: 10px;">
                <summary>
                    <span style="display: flex; align-items: center; gap: 8px;">
                        <span>🧙</span>
                        <span>Tinnitus Matching Wizard &amp; Calibration</span>
                    </span>
                </summary>
                <div class="advanced-drawer-body">
                    <p class="settings-item-sub" style="margin-bottom: 10px;">Choose between rapid intuitive slider tuning or clinical forced-choice A/B testing.</p>
                    <button type="button" id="btnSettingsOpenWizard" class="settings-primary-btn" style="width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 11px 16px; font-size: 13px; font-weight: 700;">
                        <span>🧙</span>
                        <span>Start Tinnitus Matching Wizard</span>
                    </button>
                    <div style="margin-top: 8px;">
                        <button type="button" id="btnSettingsVolumeCal" class="settings-secondary-btn btn-open-calibration-modal" style="width: 100%; border-color: rgba(0, 240, 255, 0.25); color: #e2e8f0; display: flex; align-items: center; justify-content: center; gap: 8px;">
                            <span>🎧</span>
                            <span>Earphone Volume Baseline Check (~60 dBA)</span>
                        </button>
                    </div>
                    <div style="margin-top: 8px; display: flex; gap: 8px;">
                        <button type="button" id="btnSettingsResetCalibration" class="settings-secondary-btn" style="flex: 1; border-color: rgba(239, 68, 68, 0.35); color: #f87171; display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 11.5px; padding: 7px 10px;">
                            <span>🔄</span>
                            <span>Reset Pitch Match</span>
                        </button>
                        <button type="button" id="btnSettingsResetListening" class="settings-secondary-btn" style="flex: 1; border-color: rgba(148, 163, 184, 0.35); color: #94a3b8; display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 11.5px; padding: 7px 10px;">
                            <span>⏱️</span>
                            <span>Reset Sound Hours</span>
                        </button>
                    </div>
                </div>
            </details>

            <!-- Box 2: Audio & Acoustic Controls (Open by default) -->
            <details class="clinical-advanced-drawer" open style="margin-bottom: 10px;">
                <summary>
                    <span style="display: flex; align-items: center; gap: 8px;">
                        <span>🎛️</span>
                        <span>Audio &amp; Therapy Controls</span>
                    </span>
                </summary>
                <div class="advanced-drawer-body">
                    <!-- Notch on All Sounds Option (Default ON) -->
                    <div class="settings-row-toggle">
                        <div style="flex: 1; padding-right: 12px;">
                            <strong class="settings-item-title">Notch Filter on All Sounds</strong>
                            <p class="settings-item-sub">Automatically carve your matched tinnitus frequency out of all nature recordings and noise textures.</p>
                        </div>
                        <label class="ios-switch">
                            <input type="checkbox" id="toggleNotchOnAllSetting" checked>
                            <span class="ios-slider"></span>
                        </label>
                    </div>

                    <div class="settings-row-divider"></div>

                    <!-- Acoustic CR Reset Tones with Nature Atmospheres Option (Default OFF) -->
                    <div class="settings-row-toggle">
                        <div style="flex: 1; padding-right: 12px;">
                            <strong class="settings-item-title">CR Therapy Tones with Nature</strong>
                            <p class="settings-item-sub">Blend coordinated reset tones with Forest Air, Rain, and Surf when your sound profile is matched (Off by default for pure natural recordings).</p>
                        </div>
                        <label class="ios-switch">
                            <input type="checkbox" id="toggleAtmoCRSetting">
                            <span class="ios-slider"></span>
                        </label>
                    </div>

                    <div class="settings-row-divider"></div>

                    <!-- Intelligent Spectral Notch Infill Option -->
                    <div class="settings-row-toggle">
                        <div style="flex: 1; padding-right: 12px;">
                            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 3px;">
                                <strong class="settings-item-title">Intelligent Notch Infill</strong>
                                <span class="settings-group-badge" style="color: var(--accent-cyan, #00f0ff); background: rgba(0, 240, 255, 0.12); border-color: rgba(0, 240, 255, 0.25); font-size: 8.5px; padding: 2px 6px;">CLINICAL</span>
                            </div>
                            <p class="settings-item-sub">Energizes lateral inhibition flanks with a whisper-quiet acoustic bed when listening to real nature recordings (ocean, rain, wind). Ensures the tinnitus notch actively suppresses ringing even when nature sounds roll off at high frequencies.</p>
                        </div>
                        <label class="ios-switch">
                            <input type="checkbox" id="toggleIntelligentInfillSetting">
                            <span class="ios-slider"></span>
                        </label>
                    </div>

                    <!-- Infill Spread Bandwidth Sub-Option -->
                    <div id="infillSpreadRow" class="settings-sub-control-row" style="display: none; margin-top: 10px; padding: 10px 14px; background: rgba(0, 240, 255, 0.04); border: 1px solid rgba(0, 240, 255, 0.16); border-radius: 8px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                            <span style="font-size: 11.5px; font-weight: 600; color: var(--text-primary, #f1f5f9);">Infill Spread Bandwidth</span>
                            <span id="infillSpreadLabel" class="vol-num-pill" style="font-size: 10.5px; padding: 2px 8px; color: var(--accent-cyan); background: rgba(0,240,255,0.12); border: 1px solid rgba(0,240,255,0.25); border-radius: 999px;">±¼ Octave</span>
                        </div>
                        <div class="settings-pill-options" id="infillSpreadPills" style="display: flex; gap: 6px; flex-wrap: wrap;">
                            <button type="button" class="settings-pill-btn" data-spread="0.0833">1/12 Oct</button>
                            <button type="button" class="settings-pill-btn" data-spread="0.125">1/8 Oct</button>
                            <button type="button" class="settings-pill-btn" data-spread="0.1667">1/6 Oct</button>
                            <button type="button" class="settings-pill-btn active" data-spread="0.25">±¼ Octave</button>
                            <button type="button" class="settings-pill-btn" data-spread="0.5">±½ Octave</button>
                        </div>
                    </div>
                </div>
            </details>

            <!-- Box 3: Night Light Atmosphere (Collapsed by default) -->
            <details class="clinical-advanced-drawer" style="margin-bottom: 10px;">
                <summary>
                    <span style="display: flex; align-items: center; gap: 8px;">
                        <span>🌙</span>
                        <span>Night Light Atmosphere</span>
                    </span>
                </summary>
                <div class="advanced-drawer-body">
                    <p class="settings-item-sub" style="margin-bottom: 8px;">Choose screen luminance when resting in bed.</p>
                    <div class="settings-pill-options">
                        <button type="button" class="settings-pill-btn active" data-settings-dimmer="indigo">🌙 Deep Indigo</button>
                        <button type="button" class="settings-pill-btn" data-settings-dimmer="amber">🕯️ Warm Amber</button>
                        <button type="button" class="settings-pill-btn" data-settings-dimmer="black">🌑 Pitch Dark (OLED)</button>
                    </div>
                </div>
            </details>

            <!-- Box 4: Science, How It Works & Safety (Collapsed by default) -->
            <details class="clinical-advanced-drawer" style="margin-bottom: 10px;">
                <summary>
                    <span style="display: flex; align-items: center; gap: 8px;">
                        <span>📖</span>
                        <span>How It Works, Science &amp; Safety Guide</span>
                    </span>
                </summary>
                <div class="advanced-drawer-body">
                    <p class="settings-item-sub" style="margin-bottom: 10px;">AcuTone uses acoustic habituation, tailored notch filtering to give auditory neurons a rest, and rhythmic cycles to reduce ringing awareness.</p>
                    <div class="settings-actions-row">
                        <button type="button" id="btnSettingsOpenAbout" class="settings-secondary-btn">📖 Open Science Guide</button>
                        <button type="button" id="btnSettingsDisclaimers" class="settings-secondary-btn">🛡️ Safety &amp; Disclaimers</button>
                    </div>
                </div>
            </details>

            <!-- Box 5: Membership & Pro Status (Collapsed by default) -->
            <details class="clinical-advanced-drawer" style="margin-bottom: 10px;">
                <summary>
                    <span style="display: flex; align-items: center; gap: 8px;">
                        <span>⭐</span>
                        <span>Membership &amp; Pro Access</span>
                    </span>
                </summary>
                <div class="advanced-drawer-body">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                        <span class="pro-crown-badge">⭐ MEMBERSHIP STATUS</span>
                        <span class="settings-tier-badge" id="settingsTierStatusBadge">Pro Active</span>
                    </div>
                    <strong class="settings-item-title" id="settingsMembershipTierTitle">AcuTone Pro™ Full Access</strong>
                    <p class="settings-item-sub" id="settingsMembershipTierDesc">Personalized sound carving, rhythmic cycles, focus waves &amp; infinite soundscapes.</p>
                    <div class="settings-actions-row" style="margin-top: 10px;">
                        <button type="button" id="btnSettingsUpgrade" class="settings-primary-btn">⭐ Manage Membership / Upgrade</button>
                        <button type="button" id="btnSettingsRestore" class="settings-secondary-btn">Restore Purchases</button>
                    </div>
                </div>
            </details>
        </div>`;

const setStartIdx = content.indexOf(settingsStartMarker);
const setEndIdx = content.indexOf(settingsEndMarker);
if (setStartIdx !== -1 && setEndIdx !== -1) {
    content = content.substring(0, setStartIdx) + newSettingsBody + '\n' + content.substring(setEndIdx);
    console.log('Successfully replaced consumerSettingsModal!');
} else {
    console.error('Failed to locate consumerSettingsModal boundaries!', { setStartIdx, setEndIdx });
}

fs.writeFileSync(indexHtmlPath, content, 'utf8');
console.log('Successfully written index.html!');
