// =============================================
// CineMatch — script.js
// Fetches movie data from Flask /api/movies
// =============================================

// =====================
// CONSTANTS
// =====================
const GENRES = ["All", "Action", "Thriller", "Drama", "Sci-Fi", "Comedy", "Horror", "Romance"];

const MOODS = [
  { label: "Pumped",    icon: "🔥", bg: "#1a0f0a", borderColor: "#c06030", textColor: "#c06030", filter: "Pumped"    },
  { label: "Cheerful",  icon: "😄", bg: "#0a1020", borderColor: "#4060c0", textColor: "#4080d0", filter: "Cheerful"  },
  { label: "Mind-Trip", icon: "🌌", bg: "#150a20", borderColor: "#8050c0", textColor: "#a070d0", filter: "Mind-Trip" },
  { label: "Emotional", icon: "💚", bg: "#0a1a10", borderColor: "#309050", textColor: "#40a060", filter: "Emotional" },
  { label: "Tense",     icon: "😰", bg: "#1a0a0a", borderColor: "#c03030", textColor: "#d05050", filter: "Tense"     },
  { label: "Chill",     icon: "☁️", bg: "#0a1015", borderColor: "#308090", textColor: "#40a0b0", filter: "Chill"     },
  { label: "Romantic",  icon: "💖", bg: "#1a0a12", borderColor: "#b04060", textColor: "#d06080", filter: "Romantic"  },
  { label: "Laugh",     icon: "😂", bg: "#151508", borderColor: "#909030", textColor: "#b0b040", filter: "Cheerful"  },
];

// =====================
// STATE
// =====================
let activeGenre = "All";
let watchlist   = [];         // stores movie IDs
let allMovies   = [];         // cache from API

// =====================
// ON PAGE LOAD
// =====================
document.addEventListener('DOMContentLoaded', () => {
  renderGenres();
  renderMoods();
  fetchMovies();

  // Enter key on search
  document.getElementById('searchInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') handleSearch();
  });
});

// =====================
// FETCH MOVIES FROM API
// =====================
async function fetchMovies(params = {}) {
  const url = new URL('/api/movies', window.location.origin);

  if (params.genre)  url.searchParams.set('genre',  params.genre);
  if (params.mood)   url.searchParams.set('mood',   params.mood);
  if (params.search) url.searchParams.set('search', params.search);
  if (params.sort)   url.searchParams.set('sort',   params.sort);

  try {
    const res  = await fetch(url);
    const data = await res.json();
    allMovies  = data;
    renderMovies(data);
  } catch (err) {
    console.error('Failed to fetch movies:', err);
  }
}

// =====================
// RENDER: GENRE PILLS
// =====================
function renderGenres() {
  const bar = document.getElementById('genreBar');
  bar.innerHTML = GENRES.map(g => `
    <button class="genre-pill ${g === 'All' ? 'active' : ''}"
      onclick="filterGenre(this, '${g}')">${g}</button>
  `).join('');
}

// =====================
// RENDER: MOOD CARDS
// =====================
function renderMoods() {
  const grid = document.getElementById('moodGrid');
  grid.innerHTML = MOODS.map(m => `
    <div class="mood-card"
      style="background:${m.bg}; border-color:${m.borderColor}30;"
      onclick="filterMood('${m.filter}')">
      <div class="mood-icon">${m.icon}</div>
      <div class="mood-label" style="color:${m.textColor};">${m.label}</div>
    </div>
  `).join('');
}

// =====================
// RENDER: MOVIES GRID
// =====================
function renderMovies(list) {
  const grid  = document.getElementById('moviesGrid');
  const empty = document.getElementById('emptyState');

  if (!list || list.length === 0) {
    grid.innerHTML = '';
    empty.style.display = 'block';
    return;
  }

  empty.style.display = 'none';

  grid.innerHTML = list.map(m => `
    <div class="movie-card fade-in" onclick="openModal(${m.id})">
      <div class="movie-poster"
        style="background:${m.poster_bg}; color:${m.poster_color};">
        ${m.poster_text.replace(/\n/g, '<br/>')}
      </div>
      <div class="movie-info">
        <div class="movie-title">${m.title}</div>
        <div class="movie-meta">
          <span class="movie-year">${m.year}</span>
          <span class="movie-rating">★ ${m.rating}</span>
        </div>
        <span class="movie-genre-badge">${m.genre}</span>
      </div>
    </div>
  `).join('');
}

// =====================
// FILTER: BY GENRE
// =====================
function filterGenre(el, genre) {
  activeGenre = genre;
  document.querySelectorAll('.genre-pill').forEach(p => p.classList.remove('active'));
  el.classList.add('active');

  const sort = document.getElementById('sortSelect').value;
  fetchMovies({ genre: genre === 'All' ? '' : genre, sort });
}

// =====================
// FILTER: BY MOOD
// =====================
function filterMood(mood) {
  // Reset genre pills
  document.querySelectorAll('.genre-pill').forEach(p => p.classList.remove('active'));
  document.querySelector('.genre-pill').classList.add('active');
  activeGenre = 'All';

  fetchMovies({ mood });

  document.getElementById('movies').scrollIntoView({ behavior: 'smooth' });
}

// =====================
// SEARCH
// =====================
function handleSearch() {
  const query = document.getElementById('searchInput').value.trim();
  fetchMovies({ search: query });
  document.getElementById('movies').scrollIntoView({ behavior: 'smooth' });
}

// =====================
// SORT
// =====================
function sortMovies() {
  const sort = document.getElementById('sortSelect').value;
  fetchMovies({
    genre: activeGenre === 'All' ? '' : activeGenre,
    sort
  });
}

// =====================
// MODAL: OPEN
// =====================
async function openModal(id) {
  try {
    const res = await fetch(`/api/movies/${id}`);
    const m   = await res.json();
    const inWL = watchlist.includes(id);

    document.getElementById('modalBody').innerHTML = `
      <div class="modal-poster"
        style="background:${m.poster_bg}; color:${m.poster_color};">
        ${m.poster_text.replace(/\n/g, '<br/>')}
      </div>
      <h3 class="modal-title">${m.title}</h3>
      <div class="featured-tags">
        <span class="tag">${m.genre}</span>
        <span class="tag">${m.year}</span>
        <span class="tag">${m.director}</span>
        <span class="tag gold">★ ${m.rating}</span>
      </div>
      <p class="modal-desc">${m.desc}</p>
      <p style="font-size:12px; color:var(--text-faint); margin-bottom:1rem;">
        Cast: ${m.cast}
      </p>
      <div class="modal-actions">
        <button class="btn-primary" onclick="addToWatchlist(${m.id})">
          ${inWL ? '✓ In Watchlist' : '+ Add to Watchlist'}
        </button>
        <button class="btn-outline" onclick="closeModalDirect()">Close</button>
      </div>
    `;

    document.getElementById('movieModal').classList.add('open');
  } catch (err) {
    console.error('Failed to load movie:', err);
  }
}

// =====================
// MODAL: CLOSE
// =====================
function closeModal(e) {
  if (e.target === document.getElementById('movieModal'))
    closeModalDirect();
}

function closeModalDirect() {
  document.getElementById('movieModal').classList.remove('open');
}

// =====================
// WATCHLIST
// =====================
function addToWatchlist(id) {
  if (!watchlist.includes(id)) {
    watchlist.push(id);
    updateWLCount();
  }
  closeModalDirect();
}

function removeFromWL(id) {
  watchlist = watchlist.filter(w => w !== id);
  updateWLCount();
  openWatchlist();
}

function updateWLCount() {
  document.getElementById('wlCount').textContent = watchlist.length;
}

function openWatchlist() {
  const body = document.getElementById('watchlistBody');

  if (watchlist.length === 0) {
    body.innerHTML = '<p style="color:var(--text-faint); font-size:14px;">No movies added yet. Browse and add some!</p>';
  } else {
    // Get movie objects from cache
    const wlMovies = allMovies.length > 0
      ? watchlist.map(id => allMovies.find(m => m.id === id)).filter(Boolean)
      : [];

    if (wlMovies.length === 0) {
      body.innerHTML = '<p style="color:var(--text-faint); font-size:14px;">Loading watchlist…</p>';
      // Fetch all and retry
      fetch('/api/movies').then(r => r.json()).then(data => {
        allMovies = data;
        openWatchlist();
      });
      document.getElementById('watchlistModal').classList.add('open');
      return;
    }

    body.innerHTML = wlMovies.map(m => `
      <div style="display:flex; align-items:center; gap:12px;
        padding:10px 0; border-bottom:1px solid var(--border);">
        <div style="width:40px; min-width:40px; aspect-ratio:2/3; border-radius:6px;
          background:${m.poster_bg}; color:${m.poster_color};
          font-family:var(--font-display); font-size:8px; text-align:center;
          display:flex; align-items:center; justify-content:center;
          line-height:1.3; padding:4px;">
          ${m.poster_text.replace(/\n/g, '<br/>')}
        </div>
        <div style="flex:1;">
          <div style="font-size:14px; font-weight:500;">${m.title}</div>
          <div style="font-size:12px; color:var(--text-faint);">${m.year} · ${m.genre}</div>
        </div>
        <button style="background:transparent; border:none;
          color:var(--accent-red); font-size:18px; cursor:pointer;"
          onclick="removeFromWL(${m.id})">✕</button>
      </div>
    `).join('');
  }

  document.getElementById('watchlistModal').classList.add('open');
}

function closeWLModal(e) {
  if (e.target === document.getElementById('watchlistModal'))
    document.getElementById('watchlistModal').classList.remove('open');
}
