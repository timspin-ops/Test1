const fs = require('fs');

const feedbackCSS = `
/* =========================================================================
   USER FEEDBACK REFINEMENTS: HEARTH PULSE, LIVE WAVES & DOCK MOBILE FIXES
   ========================================================================= */

/* 1. Hearth Gentle Color Shifts & Enhanced Pulse */
.hearth-circle-btn {
    transition: background 0.8s cubic-bezier(0.16, 1, 0.3, 1),
                border-color 0.8s cubic-bezier(0.16, 1, 0.3, 1),
                box-shadow 0.8s cubic-bezier(0.16, 1, 0.3, 1),
                transform 0.2s ease !important;
}

/* Atmospheric Hearth Palettes */
body[data-atmo="forest"] .hearth-circle-btn {
    background: radial-gradient(circle at 40% 30%, rgba(16, 185, 129, 0.28) 0%, rgba(15, 23, 42, 0.95) 75%);
    border-color: rgba(16, 185, 129, 0.45);
    box-shadow: 0 0 35px rgba(16, 185, 129, 0.25);
}
body[data-atmo="forest"] .hearth-ring-pulse {
    border-color: rgba(16, 185, 129, 0.35);
}
body[data-atmo="forest"] .hearth-circle-btn.playing {
    border-color: #10b981;
    box-shadow: 0 0 50px rgba(16, 185, 129, 0.45);
}

body[data-atmo="rain"] .hearth-circle-btn {
    background: radial-gradient(circle at 40% 30%, rgba(6, 182, 212, 0.28) 0%, rgba(15, 23, 42, 0.95) 75%);
    border-color: rgba(6, 182, 212, 0.45);
    box-shadow: 0 0 35px rgba(6, 182, 212, 0.25);
}
body[data-atmo="rain"] .hearth-ring-pulse {
    border-color: rgba(6, 182, 212, 0.35);
}
body[data-atmo="rain"] .hearth-circle-btn.playing {
    border-color: #06b6d4;
    box-shadow: 0 0 50px rgba(6, 182, 212, 0.45);
}

body[data-atmo="surf"] .hearth-circle-btn {
    background: radial-gradient(circle at 40% 30%, rgba(59, 130, 246, 0.28) 0%, rgba(15, 23, 42, 0.95) 75%);
    border-color: rgba(59, 130, 246, 0.45);
    box-shadow: 0 0 35px rgba(59, 130, 246, 0.25);
}
body[data-atmo="surf"] .hearth-ring-pulse {
    border-color: rgba(59, 130, 246, 0.35);
}
body[data-atmo="surf"] .hearth-circle-btn.playing {
    border-color: #3b82f6;
    box-shadow: 0 0 50px rgba(59, 130, 246, 0.45);
}

body[data-atmo="focus"] .hearth-circle-btn {
    background: radial-gradient(circle at 40% 30%, rgba(168, 85, 247, 0.28) 0%, rgba(15, 23, 42, 0.95) 75%);
    border-color: rgba(168, 85, 247, 0.45);
    box-shadow: 0 0 35px rgba(168, 85, 247, 0.25);
}
body[data-atmo="focus"] .hearth-ring-pulse {
    border-color: rgba(168, 85, 247, 0.35);
}
body[data-atmo="focus"] .hearth-circle-btn.playing {
    border-color: #a855f7;
    box-shadow: 0 0 50px rgba(168, 85, 247, 0.45);
}

/* Enhanced breathing pulse */
@keyframes hearthPulseAnim {
    0% { transform: scale(0.95); opacity: 0.85; }
    50% { transform: scale(1.10); opacity: 0.15; }
    100% { transform: scale(0.95); opacity: 0.85; }
}

/* 2. Live Sound Waves Toggle Bar on Main Screen */
.live-waves-toggle-bar {
    display: flex;
    justify-content: center;
    align-items: center;
    margin: 14px 0 22px 0;
}

.btn-toggle-main-visualizer {
    background: rgba(15, 23, 42, 0.7);
    border: 1px solid rgba(0, 240, 255, 0.25);
    border-radius: 20px;
    padding: 7px 16px;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: var(--text-secondary, #cbd5e1);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
}

.btn-toggle-main-visualizer:hover {
    border-color: var(--accent-cyan, #00f0ff);
    color: #fff;
}

.btn-toggle-main-visualizer.active {
    background: rgba(0, 240, 255, 0.12);
    border-color: var(--accent-cyan, #00f0ff);
    color: #fff;
    box-shadow: 0 0 16px rgba(0, 240, 255, 0.25);
}

.notch-indicator-tag {
    background: rgba(16, 185, 129, 0.15);
    border: 1px solid rgba(16, 185, 129, 0.35);
    color: #10b981;
    font-size: 10px;
    font-weight: 700;
    padding: 2px 7px;
    border-radius: 8px;
}

/* Main Live Visualizer Container */
.main-live-visualizer-card {
    background: rgba(6, 12, 22, 0.95);
    border: 1px solid rgba(0, 240, 255, 0.25);
    border-radius: 14px;
    padding: 12px;
    margin-bottom: 20px;
    overflow: hidden;
}

.main-live-visualizer-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
}

.main-viz-title {
    font-size: 11px;
    font-weight: 700;
    color: var(--accent-cyan, #00f0ff);
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

/* 3. Quick Favorites Row in Relief Now */
.consumer-quick-favs-section {
    margin-bottom: 22px;
}

.quick-favs-row {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    scrollbar-width: none;
    padding: 2px 0 6px 0;
}

.quick-favs-row::-webkit-scrollbar {
    display: none;
}

.quick-fav-pill-btn {
    background: rgba(15, 23, 42, 0.7);
    border: 1px solid rgba(255, 183, 3, 0.25);
    border-radius: 16px;
    padding: 7px 14px;
    color: #fff;
    font-size: 12px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.2s ease;
    flex-shrink: 0;
}

.quick-fav-pill-btn:hover {
    border-color: #ffb703;
    background: rgba(255, 183, 3, 0.1);
    box-shadow: 0 0 14px rgba(255, 183, 3, 0.25);
}

.btn-create-mix-trigger {
    background: rgba(255, 255, 255, 0.05);
    border: 1px dashed rgba(255, 255, 255, 0.18);
    border-radius: 16px;
    padding: 7px 14px;
    color: var(--accent-cyan, #00f0ff);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
}

.btn-create-mix-trigger:hover {
    background: rgba(0, 240, 255, 0.1);
    border-color: var(--accent-cyan, #00f0ff);
}

/* 4. Dock Mobile Crowding Fixes (Never Hide Gamma / Avoid Overwriting) */
.dock-module-chip.gamma-chip {
    flex-shrink: 0 !important;
}

@media (max-width: 480px) {
    .dock-container {
        gap: 4px !important;
        padding: 0 4px !important;
    }
    .dock-modules-indicator {
        gap: 4px !important;
        flex-shrink: 1 !important;
    }
    .dock-module-chip {
        padding: 4px 6px !important;
        font-size: 10px !important;
        height: 28px !important;
    }
    .dock-module-chip span:not(.chip-dot) {
        max-width: 44px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    .dock-volume-wrap {
        padding: 2px 6px !important;
        height: 28px !important;
        gap: 4px !important;
    }
    .dock-volume-wrap input[type="range"] {
        width: 44px !important;
    }
    .dock-vol-label {
        display: none !important;
    }
    .dock-timer-wrap .dock-sleep-select {
        display: none !important;
    }
}

/* 5. Consumer Settings Sheet Styles */
.consumer-settings-card {
    max-width: 520px;
    width: 95%;
}

.consumer-settings-body {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 6px 0;
}

.settings-group-card {
    background: rgba(15, 23, 42, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    padding: 14px;
}

.settings-row-toggle {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 14px;
}

.settings-item-title {
    display: block;
    font-size: 13.5px;
    color: #fff;
    margin-bottom: 2px;
}

.settings-item-sub {
    font-size: 11px;
    color: var(--text-muted, #94a3b8);
    margin: 0;
    line-height: 1.35;
}

.settings-actions-row {
    display: flex;
    gap: 8px;
    margin-top: 10px;
}

.settings-primary-btn {
    background: linear-gradient(135deg, #ffb703 0%, #fb8500 100%);
    color: #000;
    font-weight: 700;
    border: none;
    border-radius: 8px;
    padding: 7px 14px;
    font-size: 12px;
    cursor: pointer;
}

.settings-secondary-btn {
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.15);
    color: #fff;
    border-radius: 8px;
    padding: 7px 12px;
    font-size: 12px;
    cursor: pointer;
}

.settings-pill-options {
    display: flex;
    gap: 8px;
    margin-top: 10px;
}

.settings-pill-btn {
    flex: 1;
    background: rgba(30, 41, 59, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: var(--text-secondary, #cbd5e1);
    padding: 8px 4px;
    border-radius: 8px;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    text-align: center;
}

.settings-pill-btn.active {
    background: rgba(99, 102, 241, 0.25);
    border-color: #818cf8;
    color: #fff;
}

.settings-studio-card {
    background: rgba(255, 255, 255, 0.02);
    border-style: dashed;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
}

/* 6. Quick Mix Modal Styles */
.quick-mix-card {
    max-width: 520px;
    width: 95%;
}

.quick-mix-body {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 6px 0;
}

.mix-layer-card {
    background: rgba(15, 23, 42, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    padding: 14px;
}

.mix-layer-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
}

.mix-layer-icon {
    font-size: 22px;
    flex-shrink: 0;
}

.mix-layer-header > div {
    flex: 1;
}

.mix-layer-header strong {
    display: block;
    font-size: 13.5px;
    color: #fff;
}

.mix-layer-sub {
    font-size: 11px;
    color: var(--text-muted, #94a3b8);
}

.mix-options-row {
    display: flex;
    gap: 8px;
    margin-top: 10px;
}

.mix-chip {
    flex: 1;
    background: rgba(30, 41, 59, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: var(--text-secondary, #cbd5e1);
    border-radius: 8px;
    padding: 6px 8px;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    text-align: center;
}

.mix-chip.active {
    background: rgba(0, 240, 255, 0.15);
    border-color: var(--accent-cyan, #00f0ff);
    color: #fff;
}

.mix-save-section {
    margin-top: 8px;
}

.mix-action-buttons {
    display: flex;
    gap: 10px;
}

/* iOS Toggle Switch */
.ios-switch {
    position: relative;
    display: inline-block;
    width: 44px;
    height: 24px;
    flex-shrink: 0;
}

.ios-switch input {
    opacity: 0;
    width: 0;
    height: 0;
}

.ios-slider {
    position: absolute;
    cursor: pointer;
    inset: 0;
    background-color: rgba(255, 255, 255, 0.2);
    transition: 0.3s;
    border-radius: 24px;
}

.ios-slider:before {
    position: absolute;
    content: "";
    height: 18px;
    width: 18px;
    left: 3px;
    bottom: 3px;
    background-color: white;
    transition: 0.3s;
    border-radius: 50%;
}

.ios-switch input:checked + .ios-slider {
    background-color: #10b981;
}

.ios-switch input:checked + .ios-slider:before {
    transform: translateX(20px);
}
`;

console.log('feedbackCSS defined, length:', feedbackCSS.length);
module.exports = { feedbackCSS };
