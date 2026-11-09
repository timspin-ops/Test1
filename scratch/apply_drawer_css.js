const fs = require('fs');

let css = fs.readFileSync('style.css', 'utf8');

const drawerStyles = `

/* =========================================================================
   CONSUMER QUICK FAVORITES & SAVED MIXES COLLAPSIBLE DRAWER
   ========================================================================= */
.consumer-favs-drawer {
    background: rgba(15, 23, 42, 0.75);
    border: 1px solid rgba(255, 183, 3, 0.28);
    border-radius: 16px;
    margin-top: 10px;
    margin-bottom: 22px;
    overflow: hidden;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.35);
    transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.consumer-favs-drawer:hover {
    border-color: rgba(255, 183, 3, 0.5);
    box-shadow: 0 6px 24px rgba(255, 183, 3, 0.12);
}

.consumer-favs-summary {
    list-style: none;
    cursor: pointer;
    padding: 12px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    user-select: none;
    background: rgba(255, 255, 255, 0.02);
    border-bottom: 1px solid transparent;
    transition: background 0.15s ease, border-color 0.15s ease;
}

.consumer-favs-drawer[open] .consumer-favs-summary {
    background: rgba(255, 183, 3, 0.08);
    border-bottom: 1px solid rgba(255, 183, 3, 0.2);
}

.consumer-favs-summary::-webkit-details-marker {
    display: none;
}

.favs-summary-left {
    display: flex;
    align-items: center;
    gap: 10px;
}

.favs-summary-icon {
    font-size: 16px;
    color: #ffb703;
    filter: drop-shadow(0 0 6px rgba(255, 183, 3, 0.5));
}

.favs-summary-title {
    font-size: 13.5px;
    font-weight: 700;
    color: #ffffff;
    letter-spacing: -0.2px;
}

.favs-count-badge {
    font-size: 10.5px;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 12px;
    background: rgba(255, 183, 3, 0.15);
    border: 1px solid rgba(255, 183, 3, 0.35);
    color: #ffb703;
}

.favs-summary-right {
    display: flex;
    align-items: center;
}

.favs-expand-chevron {
    font-size: 15px;
    color: rgba(255, 255, 255, 0.6);
    transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), color 0.15s ease;
}

.consumer-favs-drawer[open] .favs-expand-chevron {
    transform: rotate(180deg);
    color: #ffb703;
}

.consumer-favs-drawer-body {
    padding: 14px 14px 12px 14px;
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.favs-drawer-actions-bar {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
}

.btn-favs-create-mix {
    flex: 1.2;
    background: rgba(0, 240, 255, 0.1);
    border: 1px solid rgba(0, 240, 255, 0.35);
    border-radius: 12px;
    padding: 9px 12px;
    color: var(--primary-cyan, #00f0ff);
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    transition: all 0.2s ease;
}

.btn-favs-create-mix:hover {
    background: rgba(0, 240, 255, 0.2);
    box-shadow: 0 0 14px rgba(0, 240, 255, 0.25);
    transform: translateY(-1px);
}

.btn-favs-library-link {
    flex: 1;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 12px;
    padding: 9px 12px;
    color: #e2e8f0;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    transition: all 0.2s ease;
}

.btn-favs-library-link:hover {
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.3);
    color: #ffffff;
}

.favs-drawer-list-wrap {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-height: 380px;
    overflow-y: auto;
    padding-right: 2px;
}

.favs-group-kicker {
    font-size: 10px;
    font-weight: 800;
    color: var(--text-muted, #94a3b8);
    text-transform: uppercase;
    letter-spacing: 0.8px;
    margin-top: 4px;
    margin-bottom: 2px;
    padding-left: 2px;
}

.favs-card-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.07);
    border-radius: 12px;
    padding: 8px 12px;
    gap: 10px;
    transition: all 0.18s ease;
}

.favs-card-item:hover {
    background: rgba(255, 255, 255, 0.06);
    border-color: rgba(255, 183, 3, 0.3);
}

.favs-card-item.active {
    background: rgba(255, 183, 3, 0.14);
    border-color: rgba(255, 183, 3, 0.5);
    box-shadow: 0 0 12px rgba(255, 183, 3, 0.2);
}

.favs-card-info {
    display: flex;
    flex-direction: column;
    min-width: 0;
    flex: 1;
}

.favs-card-title-row {
    display: flex;
    align-items: center;
    gap: 6px;
}

.favs-card-icon {
    font-size: 13px;
    flex-shrink: 0;
}

.favs-card-title {
    font-size: 13px;
    font-weight: 700;
    color: #ffffff;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.favs-card-layers {
    font-size: 11px;
    color: var(--text-muted, #94a3b8);
    margin-top: 2px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.favs-card-actions {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
}

.btn-fav-card-play {
    background: rgba(0, 240, 255, 0.15);
    border: 1px solid rgba(0, 240, 255, 0.4);
    border-radius: 18px;
    padding: 6px 14px;
    font-size: 11.5px;
    font-weight: 700;
    color: #ffffff;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    transition: all 0.15s ease;
}

.btn-fav-card-play:hover {
    background: var(--primary-cyan, #00f0ff);
    color: #02060d;
    box-shadow: 0 0 12px rgba(0, 240, 255, 0.4);
}

.favs-card-item.active .btn-fav-card-play {
    background: #ffb703;
    border-color: #ffb703;
    color: #02060d;
}

.btn-fav-card-delete {
    background: transparent;
    border: none;
    font-size: 14px;
    padding: 6px;
    cursor: pointer;
    color: var(--text-muted, #94a3b8);
    border-radius: 6px;
    transition: color 0.15s ease, background 0.15s ease;
}

.btn-fav-card-delete:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.12);
}

.favs-drawer-footer {
    padding-top: 6px;
    border-top: 1px solid rgba(255, 255, 255, 0.06);
    display: flex;
    justify-content: center;
}

.btn-favs-view-all-library {
    background: transparent;
    border: none;
    color: var(--text-muted, #94a3b8);
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    padding: 6px 10px;
    border-radius: 8px;
    transition: color 0.15s, background 0.15s;
    text-align: center;
    width: 100%;
}

.btn-favs-view-all-library:hover {
    color: var(--primary-cyan, #00f0ff);
    background: rgba(0, 240, 255, 0.06);
}

.favs-empty-notice {
    padding: 16px 10px;
    text-align: center;
    font-size: 12px;
    color: var(--text-muted, #94a3b8);
    line-height: 1.5;
}
`;

css += drawerStyles;
fs.writeFileSync('style.css', css, 'utf8');
console.log('Appended consumer-favs-drawer styles to style.css successfully.');
