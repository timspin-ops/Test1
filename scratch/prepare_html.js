const fs = require('fs');

const tabBarHTML = `
<!-- iOS Bottom Tab Bar (Approved 4-Tab Navigation) -->
<nav class="ios-tab-bar" id="iosTabBar" role="tablist" aria-label="Main Navigation">
    <button type="button" class="tab-bar-item active" id="btnTabToday" role="tab" aria-selected="true" data-tab-target="viewDashboard">
        <span class="tab-bar-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="9"/>
                <path d="M12 7v5l3 3"/>
            </svg>
        </span>
        <span class="tab-bar-label">Today</span>
    </button>
    <button type="button" class="tab-bar-item" id="btnTabSoundLab" role="tab" aria-selected="false" data-tab-target="viewTherapySuite">
        <span class="tab-bar-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 18V5l12-2v13"/>
                <circle cx="6" cy="18" r="3"/>
                <circle cx="18" cy="16" r="3"/>
            </svg>
        </span>
        <span class="tab-bar-label">Sound Lab</span>
    </button>
    <button type="button" class="tab-bar-item" id="btnTabMySound" role="tab" aria-selected="false" data-tab-target="viewPitchMatch">
        <span class="tab-bar-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M2 12h3l3-7 4 14 3-7h3"/>
                <circle cx="18" cy="12" r="3"/>
            </svg>
        </span>
        <span class="tab-bar-label">My Sound</span>
    </button>
    <button type="button" class="tab-bar-item" id="btnTabJournal" role="tab" aria-selected="false" data-tab-target="viewAssessment">
        <span class="tab-bar-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
                <polyline points="10 9 9 9 8 9"/>
            </svg>
        </span>
        <span class="tab-bar-label">Journal</span>
    </button>
</nav>
`;

const guidedMatchingHTML = `
<!-- Guided Tinnitus Matching Wizard Modal (Approved 4-Stage Architecture) -->
<div id="guidedMatchingModal" class="wizard-modal-overlay" hidden>
    <div class="wizard-modal-card guided-matching-card" role="dialog" aria-modal="true" aria-labelledby="guidedMatchTitle">
        <!-- Wizard Header -->
        <div class="wizard-header">
            <div class="wizard-title-group">
                <span class="wizard-badge" id="guidedMatchStageBadge">Stage 1 of 4: Sound Character</span>
                <h2 id="guidedMatchTitle" class="wizard-title">Find Your Sound Profile</h2>
                <p class="wizard-subtitle" id="guidedMatchSubtitle">Zero technical terms. Simply listen and tap what feels closest.</p>
            </div>
            <button type="button" class="wizard-close-btn" id="closeGuidedMatchBtn" aria-label="Close Guided Match">&times;</button>
        </div>

        <!-- Wizard Progress Bar -->
        <div class="wizard-progress-bar">
            <div id="guidedMatchProgressBar" class="wizard-progress-fill" style="width: 25%;"></div>
        </div>

        <div class="guided-matching-body">
            <!-- STAGE 1: Quick Match (Texture & Broad Anchor) -->
            <div class="guided-stage active" id="guidedStage1" data-stage="1">
                <p class="guided-instruction">Which sound texture feels closest to your internal sound?</p>
                <div class="guided-texture-grid">
                    <button type="button" class="guided-texture-card active" data-texture="ringing" data-freq="7500">
                        <span class="texture-emoji">🔔</span>
                        <div class="texture-info">
                            <strong>High Whistle</strong>
                            <span>Pure, clean ringing or tea kettle</span>
                        </div>
                        <span class="texture-preview-pill" data-preview-texture="ringing" data-preview-freq="7500">▶ Listen</span>
                    </button>
                    <button type="button" class="guided-texture-card" data-texture="hiss" data-freq="5500">
                        <span class="texture-emoji">📻</span>
                        <div class="texture-info">
                            <strong>TV Static / Hiss</strong>
                            <span>Gentle steam or rushing air</span>
                        </div>
                        <span class="texture-preview-pill" data-preview-texture="hiss" data-preview-freq="5500">▶ Listen</span>
                    </button>
                    <button type="button" class="guided-texture-card" data-texture="buzzing" data-freq="3200">
                        <span class="texture-emoji">⚡</span>
                        <div class="texture-info">
                            <strong>Electric Buzz</strong>
                            <span>Fluorescent light or wire buzz</span>
                        </div>
                        <span class="texture-preview-pill" data-preview-texture="buzzing" data-preview-freq="3200">▶ Listen</span>
                    </button>
                    <button type="button" class="guided-texture-card" data-texture="humming" data-freq="350">
                        <span class="texture-emoji">🌊</span>
                        <div class="texture-info">
                            <strong>Low Hum</strong>
                            <span>Deep refrigerator drone or motor</span>
                        </div>
                        <span class="texture-preview-pill" data-preview-texture="humming" data-preview-freq="350">▶ Listen</span>
                    </button>
                </div>
                <div class="guided-stage-actions">
                    <button type="button" id="btnGuidedStage1Next" class="wizard-btn wizard-btn-primary full-width">
                        <span>Continue to Guided Match →</span>
                    </button>
                </div>
            </div>

            <!-- STAGE 2: Guided Match (A/B Binary Tree Comparison) -->
            <div class="guided-stage" id="guidedStage2" data-stage="2" hidden>
                <div class="guided-ab-header">
                    <span class="guided-step-counter" id="guidedABStepCounter">Comparison 1 of 5</span>
                    <span class="guided-safe-vol-tag">🎧 Safe Listening Level</span>
                </div>
                <p class="guided-instruction">Listen to both tones. Which one is closer to your pitch?</p>

                <div class="guided-ab-cards">
                    <button type="button" class="guided-ab-card" id="btnPlayToneA">
                        <span class="ab-letter">A</span>
                        <span class="ab-play-status" id="toneAStatus">▶ Tap to Play Tone A</span>
                    </button>
                    <div class="ab-divider">vs</div>
                    <button type="button" class="guided-ab-card" id="btnPlayToneB">
                        <span class="ab-letter">B</span>
                        <span class="ab-play-status" id="toneBStatus">▶ Tap to Play Tone B</span>
                    </button>
                </div>

                <div class="guided-ab-choices">
                    <button type="button" class="ab-choice-btn" id="btnChooseToneA">
                        <span>Tone A is Closer</span>
                    </button>
                    <button type="button" class="ab-choice-btn" id="btnChooseToneB">
                        <span>Tone B is Closer</span>
                    </button>
                    <button type="button" class="ab-choice-btn ab-choice-close" id="btnChooseBothClose">
                        <span>Both Sound Very Close</span>
                    </button>
                </div>

                <div class="guided-stage-nav-row">
                    <button type="button" class="wizard-btn wizard-btn-secondary" id="btnGuidedStage2Back">
                        <span>← Back</span>
                    </button>
                    <span class="guided-confidence-text" id="guidedABConfidence">Estimating confidence...</span>
                </div>
            </div>

            <!-- STAGE 3: Advanced Profile Refinement (Harmonics & Micro-Steppers) -->
            <div class="guided-stage" id="guidedStage3" data-stage="3" hidden>
                <p class="guided-instruction">Fine-tune your primary sound and check for additional layers.</p>

                <!-- Currently Tuned Tone Preview -->
                <div class="guided-tuned-box">
                    <div class="tuned-box-header">
                        <span class="tuned-box-title">Matched Tone</span>
                        <button type="button" id="btnGuidedPlayTuned" class="tuned-play-pill">▶ Play Sound</button>
                    </div>
                    <div class="tuned-nudge-controls">
                        <button type="button" id="btnGuidedNudgeDown" class="nudge-btn" aria-label="Nudge down 25 Hz">- 25 Hz</button>
                        <span class="tuned-freq-display" id="guidedTunedFreqDisplay">6,500 Hz</span>
                        <button type="button" id="btnGuidedNudgeUp" class="nudge-btn" aria-label="Nudge up 25 Hz">+ 25 Hz</button>
                    </div>
                </div>

                <!-- Harmonic & Layer Detective -->
                <div class="guided-layer-section">
                    <div class="layer-section-title">Do you hear an extra layer or harmonic echo?</div>
                    <div class="layer-choice-chips">
                        <button type="button" class="layer-chip active" data-layer-choice="single">
                            <span>Just One Tone</span>
                        </button>
                        <button type="button" class="layer-chip" data-layer-choice="harmonic">
                            <span>Higher Octave Echo</span>
                        </button>
                        <button type="button" class="layer-chip" data-layer-choice="multitone">
                            <span>Distinct Second Sound</span>
                        </button>
                    </div>
                </div>

                <div class="guided-stage-nav-row">
                    <button type="button" class="wizard-btn wizard-btn-secondary" id="btnGuidedStage3Back">
                        <span>← Back</span>
                    </button>
                    <button type="button" class="wizard-btn wizard-btn-primary" id="btnGuidedStage3Next">
                        <span>View Profile Synthesis →</span>
                    </button>
                </div>
            </div>

            <!-- STAGE 4: Expert Analysis & Quality Synthesis -->
            <div class="guided-stage" id="guidedStage4" data-stage="4" hidden>
                <div class="guided-synthesis-card">
                    <div class="synthesis-badge">✓ ACOUSTIC PROFILE SYNTHESIZED</div>
                    <div class="synthesis-score-circle">
                        <span class="synthesis-score-num" id="guidedQualityScore">94%</span>
                        <span class="synthesis-score-label">Profile Quality</span>
                    </div>

                    <div class="synthesis-details-list">
                        <div class="synthesis-detail-row">
                            <span class="synthesis-lbl">Primary Pitch</span>
                            <strong class="synthesis-val" id="guidedFinalPitch">6,500 Hz</strong>
                        </div>
                        <div class="synthesis-detail-row">
                            <span class="synthesis-lbl">Sound Texture</span>
                            <strong class="synthesis-val" id="guidedFinalTexture">High Whistle</strong>
                        </div>
                        <div class="synthesis-detail-row">
                            <span class="synthesis-lbl">Harmonic Layers</span>
                            <strong class="synthesis-val" id="guidedFinalLayers">Clean Single Pitch</strong>
                        </div>
                        <div class="synthesis-detail-row">
                            <span class="synthesis-lbl">Notched Filter Protection</span>
                            <strong class="synthesis-val text-success">Ready to Carve</strong>
                        </div>
                    </div>
                </div>

                <div class="guided-synthesis-actions">
                    <button type="button" id="btnApplyGuidedProfile" class="wizard-btn wizard-btn-primary full-width cta-glow">
                        <span>✓ Apply Profile &amp; Start Sound Therapy</span>
                    </button>
                    <button type="button" id="btnOpenClassicPitchLab" class="wizard-btn wizard-btn-secondary full-width">
                        <span>🎛 Open Classic Pitch Lab (Advanced Sliders &amp; Q-Factor)</span>
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>
`;

const onboardingHTML = `
<!-- Progressive Onboarding Flow Modal (Zero to Relief in 60 Seconds) -->
<div id="onboardingReliefModal" class="wizard-modal-overlay" hidden>
    <div class="wizard-modal-card onboarding-card" role="dialog" aria-modal="true" aria-labelledby="onboardingTitle">
        <!-- Onboarding Header -->
        <div class="wizard-header">
            <div class="wizard-title-group">
                <span class="wizard-badge">Acoustic Comfort &amp; Wellness</span>
                <h2 id="onboardingTitle" class="wizard-title">Welcome to Tinie</h2>
                <p class="wizard-subtitle">A calm, supportive space designed for acoustic comfort and peaceful living.</p>
            </div>
            <button type="button" class="wizard-close-btn" id="closeOnboardingBtn" aria-label="Dismiss Onboarding">&times;</button>
        </div>

        <div class="wizard-progress-bar">
            <div id="onboardingProgressBar" class="wizard-progress-fill" style="width: 33.3%;"></div>
        </div>

        <div class="onboarding-body">
            <!-- Step 1: Headphone & Safe Volume -->
            <div class="onboarding-step active" id="onboardingStep1">
                <div class="onboarding-icon-wrap">🎧</div>
                <h3 class="onboarding-step-heading">Headphone Comfort &amp; Safety</h3>
                <p class="onboarding-step-text">For the best acoustic experience, we recommend wearing comfortable headphones. Tinie automatically monitors volume levels to ensure safe, gentle listening.</p>
                <div class="onboarding-safety-box">
                    <span class="safety-icon">🛡️</span>
                    <span>Volume capped at a safe baseline. Never listen to sounds at loud or uncomfortable levels.</span>
                </div>
                <button type="button" id="btnOnboardingStep1Next" class="wizard-btn wizard-btn-primary full-width">
                    <span>Sounds Good &bull; Experience Calming Audio →</span>
                </button>
            </div>

            <!-- Step 2: Instant Comfort Soundscape -->
            <div class="onboarding-step" id="onboardingStep2" hidden>
                <div class="onboarding-icon-wrap wave-pulse">🌊</div>
                <h3 class="onboarding-step-heading">Take a Deep Breath</h3>
                <p class="onboarding-step-text">Listen to this soothing, balanced soundscape. Notice how it gently blends with the ringing to bring immediate acoustic ease.</p>
                <div class="onboarding-audio-controls">
                    <button type="button" id="btnOnboardingPlayRelief" class="wizard-btn wizard-btn-primary full-width">
                        <span id="onboardingPlayIcon">▶</span> <span id="onboardingPlayLabel">Play Calming Soundscape</span>
                    </button>
                    <div class="onboarding-audio-options">
                        <button type="button" class="onboarding-audio-pill active" data-sound="rain">🌧️ Warm Rain</button>
                        <button type="button" class="onboarding-audio-pill" data-sound="brown">📻 Brown Noise</button>
                        <button type="button" class="onboarding-audio-pill" data-sound="ocean">🌊 Soft Surf</button>
                    </div>
                </div>
                <button type="button" id="btnOnboardingStep2Next" class="wizard-btn wizard-btn-primary full-width" style="margin-top: 16px;">
                    <span>Continue to My Personal Goal →</span>
                </button>
            </div>

            <!-- Step 3: Intent Selection -->
            <div class="onboarding-step" id="onboardingStep3" hidden>
                <div class="onboarding-icon-wrap">🎯</div>
                <h3 class="onboarding-step-heading">What is your main focus today?</h3>
                <p class="onboarding-step-text">Choose what matters most right now. You can change this at any time.</p>
                <div class="onboarding-goals-grid">
                    <button type="button" class="onboarding-goal-card" data-goal="sleep">
                        <span class="goal-icon">🌙</span>
                        <div>
                            <strong>Fall Asleep Peacefully</strong>
                            <span>Calming bedtime audio and smart sleep fade timers</span>
                        </div>
                    </button>
                    <button type="button" class="onboarding-goal-card" data-goal="focus">
                        <span class="goal-icon">⚡</span>
                        <div>
                            <strong>Focus Through Work &amp; Study</strong>
                            <span>40 Hz Focus Waves &amp; cognitive sound shields</span>
                        </div>
                    </button>
                    <button type="button" class="onboarding-goal-card" data-goal="mask">
                        <span class="goal-icon">🛡️</span>
                        <div>
                            <strong>Quiet the Ringing</strong>
                            <span>Comforting background sound masking</span>
                        </div>
                    </button>
                    <button type="button" class="onboarding-goal-card" data-goal="match">
                        <span class="goal-icon">🎛️</span>
                        <div>
                            <strong>Tune My Sound Profile</strong>
                            <span>Guided A/B frequency matching</span>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>
`;

module.exports = {
    tabBarHTML,
    guidedMatchingHTML,
    onboardingHTML
};

console.log('HTML components defined successfully!');
