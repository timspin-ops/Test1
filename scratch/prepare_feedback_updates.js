const fs = require('fs');

// Settings Modal HTML
const settingsModalHTML = `
<!-- Consumer Settings Sheet Modal -->
<div id="consumerSettingsModal" class="wizard-modal-overlay" hidden>
    <div class="wizard-modal-card consumer-settings-card" role="dialog" aria-modal="true" aria-labelledby="settingsModalTitle">
        <div class="wizard-header">
            <div class="wizard-title-group">
                <span class="wizard-badge">Preferences &bull; Acoustic Comfort</span>
                <h2 id="settingsModalTitle" class="wizard-title">Tinie Settings</h2>
            </div>
            <button type="button" class="wizard-close-btn" id="btnCloseConsumerSettings" aria-label="Close Settings">&times;</button>
        </div>

        <div class="consumer-settings-body">
            <!-- 1. Live Sound Waves & Spectrogram Option -->
            <div class="settings-group-card">
                <div class="settings-row-toggle">
                    <div>
                        <strong class="settings-item-title">Show Live Sound Waves</strong>
                        <p class="settings-item-sub">Displays real-time waterfall &amp; spectrum visualizer showing the exact notch carved for your ears.</p>
                    </div>
                    <label class="ios-switch">
                        <input type="checkbox" id="toggleMainVisualizerSetting">
                        <span class="ios-slider"></span>
                    </label>
                </div>
            </div>

            <!-- 2. Sound Profile Status -->
            <div class="settings-group-card">
                <strong class="settings-item-title">My Sound Profile</strong>
                <p class="settings-item-sub" id="settingsProfileSummaryText">Matched tone: Not tuned yet</p>
                <div class="settings-actions-row">
                    <button type="button" id="btnSettingsRetune" class="settings-secondary-btn">🎯 Retune Sound</button>
                    <button type="button" id="btnSettingsReset" class="settings-secondary-btn text-danger">Reset Profile</button>
                </div>
            </div>

            <!-- 3. Night Light Atmosphere -->
            <div class="settings-group-card">
                <strong class="settings-item-title">Night Light Atmosphere</strong>
                <p class="settings-item-sub">Choose screen luminance when resting in bed.</p>
                <div class="settings-pill-options">
                    <button type="button" class="settings-pill-btn active" data-settings-dimmer="indigo">🌙 Deep Indigo</button>
                    <button type="button" class="settings-pill-btn" data-settings-dimmer="amber">🕯️ Warm Amber</button>
                    <button type="button" class="settings-pill-btn" data-settings-dimmer="black">🌑 Pitch Dark (OLED)</button>
                </div>
            </div>

            <!-- 4. Membership & Purchases -->
            <div class="settings-group-card">
                <strong class="settings-item-title">Membership &amp; License</strong>
                <p class="settings-item-sub" id="settingsMembershipTierText">Free Acoustic Suite</p>
                <div class="settings-actions-row">
                    <button type="button" id="btnSettingsUpgrade" class="settings-primary-btn">⭐ Upgrade to Pro</button>
                    <button type="button" id="btnSettingsRestore" class="settings-secondary-btn">Restore Purchases</button>
                </div>
            </div>

            <!-- 5. Advanced Acoustic Studio Gateway -->
            <div class="settings-group-card settings-studio-card">
                <div>
                    <strong class="settings-item-title">Acoustic Studio (Advanced)</strong>
                    <p class="settings-item-sub">For audiologists and power users: raw frequencies, 3-tone decks, and modulation timing.</p>
                </div>
                <button type="button" id="btnSettingsOpenStudio" class="settings-secondary-btn">🎛 Open Studio</button>
            </div>
        </div>
    </div>
</div>
`;

// Quick Mix & Layer Drawer HTML
const quickMixModalHTML = `
<!-- Quick Mix & Layer Sound Modal -->
<div id="quickMixModal" class="wizard-modal-overlay" hidden>
    <div class="wizard-modal-card quick-mix-card" role="dialog" aria-modal="true" aria-labelledby="quickMixTitle">
        <div class="wizard-header">
            <div class="wizard-title-group">
                <span class="wizard-badge">Acoustic Mixing</span>
                <h2 id="quickMixTitle" class="wizard-title">Create Sound Mix</h2>
                <p class="wizard-subtitle">Layer comfort noise, rhythm cycles, and spatial beats.</p>
            </div>
            <button type="button" class="wizard-close-btn" id="btnCloseQuickMix" aria-label="Close Mix Drawer">&times;</button>
        </div>

        <div class="quick-mix-body">
            <!-- Layer 1: Ambient Masking Noise -->
            <div class="mix-layer-card">
                <div class="mix-layer-header">
                    <span class="mix-layer-icon">🌧️</span>
                    <div>
                        <strong>Comfort Soundscape</strong>
                        <span class="mix-layer-sub" id="mixNotchStatusLabel">Carved to your pitch</span>
                    </div>
                    <label class="ios-switch">
                        <input type="checkbox" id="mixToggleNoise" checked>
                        <span class="ios-slider"></span>
                    </label>
                </div>
                <div class="mix-options-row">
                    <button type="button" class="mix-chip active" data-mix-noise="brown">Brown Noise</button>
                    <button type="button" class="mix-chip" data-mix-noise="pink">Pink Rain</button>
                    <button type="button" class="mix-chip" data-mix-noise="white">White Noise</button>
                </div>
            </div>

            <!-- Layer 2: Rhythmic Reset (Acoustic CR) -->
            <div class="mix-layer-card">
                <div class="mix-layer-header">
                    <span class="mix-layer-icon">🌊</span>
                    <div>
                        <strong>Rhythmic Reset (Acoustic CR)</strong>
                        <span class="mix-layer-sub">Gentle patterned tone cycles</span>
                    </div>
                    <label class="ios-switch">
                        <input type="checkbox" id="mixToggleCR">
                        <span class="ios-slider"></span>
                    </label>
                </div>
            </div>

            <!-- Layer 3: Spatial Immersion (Binaural Beats) -->
            <div class="mix-layer-card">
                <div class="mix-layer-header">
                    <span class="mix-layer-icon">🎧</span>
                    <div>
                        <strong>Spatial Beats (Binaural)</strong>
                        <span class="mix-layer-sub">Stereo headphone relaxation</span>
                    </div>
                    <label class="ios-switch">
                        <input type="checkbox" id="mixToggleBinaural">
                        <span class="ios-slider"></span>
                    </label>
                </div>
            </div>

            <!-- Save Favorite Mix Section -->
            <div class="mix-save-section">
                <input type="text" id="inputMixName" placeholder="Name your mix (e.g. Bedtime Rain)" class="attribute-select" style="margin-bottom: 12px;">
                <div class="mix-action-buttons">
                    <button type="button" id="btnPlayCustomMixNow" class="consumer-cta-btn" style="flex: 1;">
                        <span>▶ Play Mix Now</span>
                    </button>
                    <button type="button" id="btnSaveMixFavorite" class="wizard-btn wizard-btn-secondary" style="flex: 1;">
                        <span>⭐ Save to Favorites</span>
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>
`;

console.log('settingsModalHTML length:', settingsModalHTML.length);
console.log('quickMixModalHTML length:', quickMixModalHTML.length);
module.exports = { settingsModalHTML, quickMixModalHTML };
