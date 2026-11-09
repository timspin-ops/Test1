const fs = require('fs');

let src = fs.readFileSync('js/app.js', 'utf8');

// Target renderConsumerFavorites
const startMarker = 'function renderConsumerFavorites() {';
const endMarker = 'if (typeof window !== \'undefined\') {\n    window.playAtmosphereWithNotch = playAtmosphereWithNotch;';

const startIdx = src.indexOf(startMarker);
const endIdx = src.indexOf(endMarker);

if (startIdx === -1 || endIdx === -1) {
    throw new Error('Could not find renderConsumerFavorites boundaries');
}

const replFunction = `function renderConsumerFavorites() {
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
            savedList.innerHTML = '<div style="font-size: 11px; color: var(--text-muted); padding: 4px;">No saved mixes yet. Customize layers in Sound Therapy Suite and tap "Save Your Mix".</div>';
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
                    title = favId.replace(/[-_]/g, ' ').replace(/\\b\\w/g, function(l){ return l.toUpperCase(); });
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

`;

src = src.substring(0, startIdx) + replFunction + src.substring(endIdx);

// Also update updateQuickFavPillHighlight to highlight both pills and drawer cards
const targetPillHighlight = `function updateQuickFavPillHighlight(activeId) {
    var pills = document.querySelectorAll('.quick-fav-pill-btn');
    pills.forEach(function(p) {
        var id = p.getAttribute('data-pill-id');
        if (id && id === activeId) {
            p.classList.add('active');
        } else {
            p.classList.remove('active');
        }
    });
}`;

const replPillHighlight = `function updateQuickFavPillHighlight(activeId) {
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
}`;

if (!src.includes(targetPillHighlight)) {
    throw new Error('targetPillHighlight not found');
}
src = src.replace(targetPillHighlight, replPillHighlight);

fs.writeFileSync('js/app.js', src, 'utf8');
console.log('Successfully updated js/app.js with collapsible Quick Favorites drawer logic!');
