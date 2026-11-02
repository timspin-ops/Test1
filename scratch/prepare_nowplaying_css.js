const fs = require('fs');

const nowPlayingCSS = `
/* =========================================================================
   NOW PLAYING FLOATING ISLAND & SETTINGS ENHANCEMENTS
   ========================================================================= */

/* Floating Consumer Now Playing Island */
.consumer-now-playing-island {
    position: fixed;
    bottom: calc(58px + max(10px, env(safe-area-inset-bottom)));
    left: 12px;
    right: 12px;
    z-index: 994;
    background: rgba(15, 23, 42, 0.94);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    border: 1px solid rgba(0, 240, 255, 0.35);
    border-radius: 16px;
    padding: 10px 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.75), 0 0 16px rgba(0, 240, 255, 0.2);
    animation: slideUpIsland 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes slideUpIsland {
    from { transform: translateY(20px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
}

.now-playing-content {
    display: flex;
    align-items: center;
    gap: 12px;
    flex: 1;
    min-width: 0;
}

.now-playing-icon-pulse {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: rgba(0, 240, 255, 0.15);
    border: 1px solid rgba(0, 240, 255, 0.35);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    flex-shrink: 0;
    animation: iconPulseAnim 2.4s infinite ease-in-out;
}

@keyframes iconPulseAnim {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.08); filter: drop-shadow(0 0 8px rgba(0, 240, 255, 0.5)); }
}

.now-playing-info {
    flex: 1;
    min-width: 0;
}

.now-playing-title-row {
    display: flex;
    align-items: center;
    gap: 6px;
}

.now-playing-kicker {
    font-size: 9px;
    font-weight: 800;
    color: var(--accent-cyan, #00f0ff);
    letter-spacing: 0.6px;
}

.now-playing-title {
    font-size: 13.5px;
    font-weight: 700;
    color: #fff;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.now-playing-layers-row {
    display: flex;
    gap: 5px;
    margin-top: 3px;
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: none;
}

.now-playing-layers-row::-webkit-scrollbar {
    display: none;
}

.layer-pill {
    font-size: 10px;
    font-weight: 600;
    padding: 2px 7px;
    border-radius: 8px;
    white-space: nowrap;
}

.layer-notch {
    background: rgba(16, 185, 129, 0.18);
    color: #10b981;
    border: 1px solid rgba(16, 185, 129, 0.4);
}

.layer-sound {
    background: rgba(255, 255, 255, 0.08);
    color: #cbd5e1;
    border: 1px solid rgba(255, 255, 255, 0.12);
}

.now-playing-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
}

.btn-now-playing-pause, .btn-now-playing-stop {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.15);
    background: rgba(255, 255, 255, 0.08);
    color: #fff;
    font-size: 13px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s ease;
}

.btn-now-playing-pause:hover, .btn-now-playing-stop:hover {
    background: rgba(255, 255, 255, 0.2);
    border-color: #fff;
}

.btn-now-playing-stop {
    color: var(--text-muted, #94a3b8);
}

/* Settings Pro Card */
.settings-pro-card {
    background: linear-gradient(145deg, rgba(255, 183, 3, 0.08) 0%, rgba(15, 23, 42, 0.95) 100%) !important;
    border-color: rgba(255, 183, 3, 0.35) !important;
}

.settings-tier-badge {
    font-size: 10px;
    font-weight: 800;
    color: #ffb703;
    background: rgba(255, 183, 3, 0.15);
    padding: 3px 8px;
    border-radius: 8px;
    border: 1px solid rgba(255, 183, 3, 0.3);
}

/* Hide legacy About card from bottom cards on main views */
#gateAbout {
    display: none !important;
}
`;

console.log('nowPlayingCSS length:', nowPlayingCSS.length);
module.exports = { nowPlayingCSS };
