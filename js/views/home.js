/**
 * View Controller: Home
 */
import { fetchAPI, STALE_CACHE_MARK } from '../api.js';
import { beginPixelCornerUpdate } from '../pixel-corner.mjs';
import { CONFIG, getDominantColor, updateAccentColor, escapeHTML } from '../utils.js';

let cachedLoLStatus = null;
let lolFetchAttempted = false;

export async function initHome(signal = null) {
    await updateHomeStatus(signal);
}

export async function updateHomeStatus(signal = null) {
    const liveSection = document.getElementById('live-status-section');
    const recentSection = document.getElementById('recent-status-section');
    const spEl = document.getElementById('home-spotify-status');
    const stEl = document.getElementById('home-steam-status');
    const lolEl = document.getElementById('home-lol-status');
    if (!liveSection || !recentSection || !spEl || !stEl || !lolEl) return;

    const updatePixelCorner = beginPixelCornerUpdate(liveSection.closest('#home'));
    let hasLiveActivity = false;
    let hasRecentActivity = false;
    
    // Spotify Status
    let spDataReceived = false;
    try {
        const spData = await fetchAPI(`${CONFIG.API.SPOTIFY}/now-playing`, true, signal);
        
        // Late response guard: navigation may have replaced the view DOM.
        if (signal?.aborted || !liveSection.isConnected || !recentSection.isConnected) return;

        spDataReceived = true;
        const activeTrack = spData?.is_playing && !spData[STALE_CACHE_MARK] ? spData.item : null;
        updatePixelCorner({
            trackKey: activeTrack?.id || (activeTrack?.name
                ? `${activeTrack.artists?.[0]?.name || ''}:${activeTrack.name}` : '')
        });

        // Clear containers only if we have data to show or no activity
        // (Better to clear right before render to avoid flicker)

        if (spData?.is_playing) {
            const track = spData.item;
            const color = await getDominantColor(track.album.images[0].url);
            
            if (signal?.aborted) return;
            
            updateAccentColor(color);
            document.title = `🎧 ${track.name}`;

            while (spEl.firstChild) spEl.removeChild(spEl.firstChild);

            const itemDiv = document.createElement('div');
            itemDiv.className = 'live-status-item';
            
            const p = document.createElement('p');
            p.textContent = 'Spotify';
            itemDiv.appendChild(p);

            const trackBox = document.createElement('div');
            trackBox.className = 'track-box';
            
            const link = document.createElement('a');
            link.href = track.external_urls?.spotify || '#';
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.style.display = 'flex';

            const img = document.createElement('img');
            img.src = track.album.images[0].url;
            img.alt = 'Cover';
            link.appendChild(img);

            const info = document.createElement('div');
            info.className = 'track-info';
            
            const strong = document.createElement('strong');
            strong.textContent = track.name;
            info.appendChild(strong);

            const span = document.createElement('span');
            span.textContent = track.artists.map(a => a.name).join(', ');
            info.appendChild(span);

            trackBox.appendChild(link);
            trackBox.appendChild(info);
            itemDiv.appendChild(trackBox);
            spEl.appendChild(itemDiv);
            
            hasLiveActivity = true;
        } else {
            if (document.title.startsWith('🎧')) document.title = 'Unfancy - Dashboard';
            while (spEl.firstChild) spEl.removeChild(spEl.firstChild);
        }
    } catch (e) {
        if (e.name !== 'AbortError') {
            if (!signal?.aborted && !spDataReceived) updatePixelCorner({ trackKey: '' });
            console.warn("Spotify Live Status error", e);
        }
    }

    // Steam Status
    try {
        const stData = await fetchAPI(`${CONFIG.API.STEAM}/currently-playing?steamid=${CONFIG.STEAM_ID}`, true, signal);
        
        if (signal?.aborted || !liveSection.isConnected) return;
        updatePixelCorner({ appId: stData?.game && !stData[STALE_CACHE_MARK] ? String(stData.appid ?? '') : '' });

        while (stEl.firstChild) stEl.removeChild(stEl.firstChild);

        if (stData?.game) {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'live-status-item';
            
            const p = document.createElement('p');
            p.textContent = 'Steam';
            itemDiv.appendChild(p);

            const link = document.createElement('a');
            link.href = `https://store.steampowered.com/app/${stData.appid || ''}`;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.className = 'live-steam-link';
            link.textContent = stData.game;
            
            itemDiv.appendChild(link);
            stEl.appendChild(itemDiv);
            
            hasLiveActivity = true;
        }
    } catch (e) {
        if (e.name !== 'AbortError') {
            if (!signal?.aborted) updatePixelCorner({ appId: '' });
            console.warn("Steam Live Status error", e);
        }
    }

    // LoL Status (Fetch once per page load)
    if (!lolFetchAttempted && lolEl) {
        lolFetchAttempted = true;
        try {
            const lolData = await fetchAPI(CONFIG.API.LOL, false, signal, 10000, 'no-store');
            if (signal?.aborted) return;
            
            if (lolData && lolData.recentMatches && lolData.recentMatches.length > 0) {
                const lastMatch = lolData.recentMatches[0];
                if (lastMatch.you) {
                    const res = (lastMatch.isArena && lastMatch.you.arenaPlacement) ? `${lastMatch.you.arenaPlacement}. Platz` : (lastMatch.you.win ? 'Sieg' : 'Niederlage');
                    const kda = `${lastMatch.you.kills}/${lastMatch.you.deaths}/${lastMatch.you.assists}`;
                    const champ = lastMatch.you.championName || lastMatch.you.championId;
                    
                    const itemDiv = document.createElement('div');
                    itemDiv.className = 'live-status-item';
                    itemDiv.style.marginTop = '10px';
                    
                    const p = document.createElement('p');
                    p.innerHTML = `LoL: <strong style="color:${res === 'Sieg' ? '#4ade80' : (res === 'Niederlage' ? '#f43f5e' : 'inherit')}">${escapeHTML(res)}</strong> als ${escapeHTML(champ)} (${escapeHTML(kda)})`;
                    itemDiv.appendChild(p);
                    
                    cachedLoLStatus = itemDiv;
                }
            }
        } catch (e) {
            if (e.name !== 'AbortError') console.warn("LoL Live Status error", e);
        }
    }

    if (lolEl && cachedLoLStatus) {
        while (lolEl.firstChild) lolEl.removeChild(lolEl.firstChild);
        lolEl.appendChild(cachedLoLStatus.cloneNode(true));
        hasRecentActivity = true;
    }

    liveSection.style.display = hasLiveActivity ? 'block' : 'none';
    recentSection.style.display = hasRecentActivity ? 'block' : 'none';
}
