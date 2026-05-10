const API = 'http://localhost:3000/api';
const USER_ID = 'user_' + Math.random().toString(36).substr(2, 9);

let currentType = null;
let currentSeries = null;
let currentSeason = null;
let currentEpisode = null;

// ═══════════════════════════════════════════════════════
// INITIALIZATION
// ═══════════════════════════════════════════════════════

window.addEventListener('load', async () => {
    await loadPopular();
    await loadSeries();
    await loadMovies();
});

// Navbar scroll effect
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// ═══════════════════════════════════════════════════════
// LOAD CONTENT
// ═══════════════════════════════════════════════════════

async function loadPopular() {
    try {
        const res = await fetch(API + '/series?page=1&limit=6');
        const data = await res.json();
        
        const grid = document.getElementById('popular-grid');
        grid.innerHTML = '';

        data.series.slice(0, 6).forEach(s => {
            grid.innerHTML += createCard(s);
        });

        // Set hero content
        if (data.series.length > 0) {
            const hero = data.series[0];
            document.getElementById('hero-title').textContent = hero.title;
            document.getElementById('hero-desc').textContent = hero.description || 'Discover this amazing series';
            document.getElementById('hero').style.backgroundImage = `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url('${hero.poster || 'https://via.placeholder.com/1920x1080'}')`;
        }
    } catch (err) {
        console.error('Error loading popular:', err);
    }
}

async function loadSeries() {
    try {
        const res = await fetch(API + '/series?page=1&limit=12');
        const data = await res.json();
        
        const grid = document.getElementById('series-grid');
        grid.innerHTML = '';

        data.series.filter(s => s.type === 'series').forEach(s => {
            grid.innerHTML += createCard(s);
        });
    } catch (err) {
        console.error('Error loading series:', err);
    }
}

async function loadMovies() {
    try {
        const res = await fetch(API + '/series?page=1&limit=12');
        const data = await res.json();
        
        const grid = document.getElementById('movies-grid');
        grid.innerHTML = '';

        data.series.filter(s => s.type === 'movie').forEach(s => {
            grid.innerHTML += createCard(s);
        });
    } catch (err) {
        console.error('Error loading movies:', err);
    }
}

function createCard(series) {
    return `
        <div class="card" onclick="viewSeriesDetail('${series._id}')">
            <div class="card-image">
                <img src="${series.poster || 'https://via.placeholder.com/200x300'}" alt="${series.title}">
                <div class="card-overlay">
                    <button class="btn-play">▶</button>
                </div>
            </div>
            <div class="card-info">
                <h3>${series.title}</h3>
                <p class="card-meta">
                    ${series.type === 'series' ? '📺 Series' : '🎬 Movie'} • ${series.categories?.[0] || 'Entertainment'}
                </p>
                <p class="card-rating">⭐ ${series.rating}/10</p>
            </div>
        </div>
    `;
}

// ═══════════════════════════════════════════════════════
// SERIES DETAIL
// ═══════════════════════════════════════════════════════

async function viewSeriesDetail(seriesId) {
    try {
        const res = await fetch(API + '/series/' + seriesId);
        const series = await res.json();

        currentSeries = series;
        currentSeason = null;
        currentEpisode = null;

        // Update modal
        document.getElementById('modal-title').textContent = series.title;
        document.getElementById('modal-desc').textContent = series.description || 'No description available';
        document.getElementById('modal-poster').src = series.poster || 'https://via.placeholder.com/300x400';
        document.getElementById('modal-meta').innerHTML = `
            <strong>${series.type === 'series' ? '📺 Series' : '🎬 Movie'}</strong> • 
            <strong>Categories:</strong> ${series.categories?.join(', ') || 'N/A'} • 
            <strong>Rating:</strong> ⭐ ${series.rating}/10 • 
            <strong>Year:</strong> ${series.releaseYear || 'N/A'}
        `;

        // Show seasons if it's a series
        if (series.type === 'series') {
            showSeasonsList(series.seasons);
        } else {
            // If it's a movie, show play button directly
            showMovieView(series);
        }

        // Open modal
        document.getElementById('series-modal').style.display = 'flex';
    } catch (err) {
        console.error('Error loading series detail:', err);
    }
}

function showSeasonsList(seasons) {
    const container = document.querySelector('.seasons-container');
    const episodesContainer = document.querySelector('.episodes-container');
    const seasonsList = document.getElementById('seasons-list');
    const episodesList = document.getElementById('episodes-list');

    container.style.display = 'block';
    episodesContainer.style.display = 'none';
    seasonsList.innerHTML = '';

    seasons.forEach(season => {
        seasonsList.innerHTML += `
            <div class="season-card" onclick="viewSeason('${season._id}', ${season.seasonNumber})">
                <h4>Season ${season.seasonNumber}</h4>
                <p>${season.episodes?.length || 0} episodes</p>
                <p class="season-desc">${season.title || ''}</p>
            </div>
        `;
    });
}

function viewSeason(seasonId, seasonNumber) {
    const season = currentSeries.seasons.find(s => s._id === seasonId);
    currentSeason = season;

    const container = document.querySelector('.seasons-container');
    const episodesContainer = document.querySelector('.episodes-container');
    const episodesList = document.getElementById('episodes-list');

    container.style.display = 'none';
    episodesContainer.style.display = 'block';
    episodesList.innerHTML = '';

    season.episodes.forEach(ep => {
        episodesList.innerHTML += `
            <div class="episode-card" onclick="playEpisode('${ep._id}')">
                <div class="episode-number">E${ep.episodeNumber}</div>
                <div class="episode-details">
                    <h4>${ep.title}</h4>
                    <p>${ep.description || 'No description'}</p>
                    <p class="episode-meta">${ep.duration ? formatDuration(ep.duration) : 'Duration unknown'}</p>
                </div>
            </div>
        `;
    });
}

function showMovieView(movie) {
    const container = document.querySelector('.seasons-container');
    const episodesContainer = document.querySelector('.episodes-container');
    const episodesList = document.getElementById('episodes-list');

    container.style.display = 'none';
    episodesContainer.style.display = 'block';
    episodesList.innerHTML = '';

    // Create a fake episode entry for movie
    episodesList.innerHTML = `
        <div class="episode-card" onclick="playEpisode('${movie._id}', true)">
            <div class="episode-number">🎬</div>
            <div class="episode-details">
                <h4>Watch Full Movie</h4>
                <p>${movie.description || 'No description'}</p>
                <p class="episode-meta">Click to play</p>
            </div>
        </div>
    `;
}

// ═══════════════════════════════════════════════════════
// VIDEO PLAYER
// ═══════════════════════════════════════════════════════

async function playEpisode(episodeId, isMovie = false) {
    try {
        const res = await fetch(API + '/episodes/' + episodeId);
        const episode = await res.json();

        currentEpisode = episode;

        const videoPlayer = document.getElementById('video-player');
        const videoSource = document.getElementById('video-source');
        const embedContainer = document.getElementById('embed-player');

        // Helper: is this a direct video file (mp4/webm/ogg)
        function isDirectVideo(url) {
            return /\.(mp4|webm|ogg|mov|mkv)(\?|$)/i.test(url);
        }

        // Helper: convert Google Drive share URL to preview embed
        function drivePreview(url) {
            try {
                const m = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
                if (m && m[1]) return `https://drive.google.com/file/d/${m[1]}/preview`;
            } catch (e) {}
            return url;
        }

        // Clear previous embed
        embedContainer.innerHTML = '';
        embedContainer.style.display = 'none';
        videoPlayer.style.display = 'block';

        const src = episode.videoUrl || '';

        // If the episode video field contains an <iframe> tag, inject it directly
        if (/^\s*</.test(src) && src.includes('iframe')) {
            videoPlayer.pause();
            videoPlayer.style.display = 'none';
            embedContainer.innerHTML = src;
            embedContainer.style.display = 'block';
        } else if (isDirectVideo(src)) {
            // Direct video file - use native player
            videoSource.src = src;
            videoPlayer.load();
        } else if (src.includes('drive.google.com')) {
            // Google Drive embed
            const iframeSrc = drivePreview(src);
            videoPlayer.pause();
            videoPlayer.style.display = 'none';
            const iframe = document.createElement('iframe');
            iframe.src = iframeSrc;
            iframe.allow = 'autoplay; fullscreen';
            iframe.loading = 'lazy';
            embedContainer.appendChild(iframe);
            embedContainer.style.display = 'block';
        } else if (src.includes('youtube.com') || src.includes('youtu.be')) {
            // YouTube embed: convert watch URL to embed
            let id = '';
            if (src.includes('youtube.com')) {
                const m = src.match(/[?&]v=([a-zA-Z0-9_-]+)/);
                if (m) id = m[1];
            }
            if (!id && src.includes('youtu.be')) {
                const m = src.match(/youtu\.be\/([a-zA-Z0-9_-]+)/);
                if (m) id = m[1];
            }
            const iframeSrc = id ? `https://www.youtube.com/embed/${id}` : src;
            videoPlayer.pause();
            videoPlayer.style.display = 'none';
            const iframe = document.createElement('iframe');
            iframe.src = iframeSrc + '?rel=0&showinfo=0';
            iframe.allow = 'autoplay; encrypted-media; fullscreen';
            iframe.loading = 'lazy';
            embedContainer.appendChild(iframe);
            embedContainer.style.display = 'block';
        } else if (src) {
            // Unknown URL - try to embed via iframe
            try {
                videoPlayer.pause();
                videoPlayer.style.display = 'none';
                const iframe = document.createElement('iframe');
                iframe.src = src;
                iframe.allow = 'autoplay; fullscreen';
                iframe.loading = 'lazy';
                embedContainer.appendChild(iframe);
                embedContainer.style.display = 'block';
            } catch (e) {
                // Fallback to native player with provided src
                videoSource.src = src;
                videoPlayer.load();
            }
        } else {
            console.warn('No video URL provided for episode', episodeId);
        }

        // Set episode info
        if (currentSeason) {
            document.getElementById('episode-info-text').textContent = 
                `S${String(currentSeason.seasonNumber).padStart(2, '0')}E${String(episode.episodeNumber).padStart(2, '0')}: ${episode.title}`;
        } else {
            document.getElementById('episode-info-text').textContent = `${episode.title}`;
        }


        // Load subtitles only if native video is used
        if (videoPlayer.style.display !== 'none') {
            loadSubtitles(episode.subtitles || []);

            // Load progress
            await loadProgress(episodeId);

            // Save progress on video time update
            videoPlayer.addEventListener('timeupdate', () => {
                saveProgress(episodeId);
            });
            document.getElementById('subtitle-select').style.display = '';
        } else {
            // Hide subtitle controls for iframe embeds
            document.getElementById('subtitle-select').innerHTML = '<option value="">Off</option>';
            document.getElementById('subtitle-select').style.display = 'none';
        }

        // Close series modal, open player modal
        document.getElementById('series-modal').style.display = 'none';
        document.getElementById('player-modal').style.display = 'flex';

    } catch (err) {
        console.error('Error playing episode:', err);
    }
}

function loadSubtitles(subtitles) {
    const select = document.getElementById('subtitle-select');
    select.innerHTML = '<option value="">Off</option>';

    subtitles.forEach(sub => {
        const option = document.createElement('option');
        option.value = sub.language;
        option.textContent = sub.language;
        select.appendChild(option);
    });
}

function changeSubtitle() {
    const language = document.getElementById('subtitle-select').value;
    const video = document.getElementById('video-player');
    const tracks = video.querySelectorAll('track');
    
    // Remove existing tracks
    tracks.forEach(track => track.remove());

    if (language && currentEpisode && currentEpisode.subtitles) {
        const subtitle = currentEpisode.subtitles.find(s => s.language === language);
        if (subtitle) {
            // Create blob from VTT content
            const blob = new Blob([subtitle.vttContent], { type: 'text/vtt' });
            const url = URL.createObjectURL(blob);
            
            const track = document.createElement('track');
            track.kind = 'subtitles';
            track.srclang = language.toLowerCase();
            track.label = language;
            track.src = url;
            track.default = true;
            video.appendChild(track);
        }
    }
}

// (embed cleanup handled in closePlayer below)

async function saveProgress(episodeId) {
    const video = document.getElementById('video-player');
    const progress = Math.floor(video.currentTime);

    try {
        await fetch(API + '/progress', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: USER_ID,
                seriesId: currentSeries._id,
                episodeId: episodeId,
                progress: progress
            })
        });
    } catch (err) {
        console.error('Error saving progress:', err);
    }
}

async function loadProgress(episodeId) {
    try {
        const res = await fetch(API + '/progress/' + USER_ID + '/' + episodeId);
        const data = await res.json();

        if (data.progress > 0) {
            const video = document.getElementById('video-player');
            video.currentTime = data.progress;
        }
    } catch (err) {
        console.error('Error loading progress:', err);
    }
}

// ═══════════════════════════════════════════════════════
// SEARCH
// ═══════════════════════════════════════════════════════

async function searchContent() {
    const query = document.getElementById('search-input').value.trim();

    if (query.length === 0) {
        document.getElementById('search-results').style.display = 'none';
        document.getElementById('popular-section').style.display = 'block';
        document.getElementById('series-section').style.display = 'block';
        document.getElementById('movies-section').style.display = 'block';
        return;
    }

    try {
        const res = await fetch(API + '/series/search/' + encodeURIComponent(query));
        const results = await res.json();

        const grid = document.getElementById('search-grid');
        grid.innerHTML = '';

        results.forEach(s => {
            grid.innerHTML += createCard(s);
        });

        document.getElementById('search-results').style.display = 'block';
        document.getElementById('popular-section').style.display = 'none';
        document.getElementById('series-section').style.display = 'none';
        document.getElementById('movies-section').style.display = 'none';
    } catch (err) {
        console.error('Error searching:', err);
    }
}

function showCategory(type) {
    document.getElementById('popular-section').style.display = type === null ? 'block' : 'none';
    document.getElementById('series-section').style.display = type === 'series' ? 'block' : 'none';
    document.getElementById('movies-section').style.display = type === 'movie' ? 'block' : 'none';
    document.getElementById('search-results').style.display = 'none';
}

// ═══════════════════════════════════════════════════════
// MODAL CONTROLS
// ═══════════════════════════════════════════════════════

function closeModal() {
    document.getElementById('series-modal').style.display = 'none';
}

function closePlayer() {
    // Hide player modal
    document.getElementById('player-modal').style.display = 'none';

    // Clear and hide any iframe embed
    const embedContainer = document.getElementById('embed-player');
    if (embedContainer) {
        embedContainer.innerHTML = '';
        embedContainer.style.display = 'none';
    }

    // Pause and reset native video player
    const video = document.getElementById('video-player');
    if (video) {
        try { video.pause(); } catch(e){}
        const src = document.getElementById('video-source');
        if (src) { src.src = ''; }
        try { video.load(); } catch(e){}
    }

    // Restore subtitle control visibility
    const subtitleSelect = document.getElementById('subtitle-select');
    if (subtitleSelect) { subtitleSelect.style.display = ''; }
}

function backToSeasons() {
    const container = document.querySelector('.seasons-container');
    const episodesContainer = document.querySelector('.episodes-container');
    container.style.display = 'block';
    episodesContainer.style.display = 'none';
}

function playHero() {
    if (currentSeries) {
        viewSeriesDetail(currentSeries._id);
    }
}

// ═══════════════════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════════════════

function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    return mins + ' min';
}

// Close modals when clicking outside
window.onclick = function(event) {
    const seriesModal = document.getElementById('series-modal');
    const playerModal = document.getElementById('player-modal');

    if (event.target === seriesModal) {
        seriesModal.style.display = 'none';
    }
    if (event.target === playerModal) {
        playerModal.style.display = 'none';
    }
};
