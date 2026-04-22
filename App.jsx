import React, { useState, useEffect } from 'react';
import { Search, Play, Star, Calendar, Clock } from 'lucide-react';

const API_URL = 'https://yts.mx/api/v2/list_movies.json';

function App() {
  const [movies, setMovies] = useState([]);
  const [heroMovie, setHeroMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('download_count');
  const [activeTab, setActiveTab] = useState('home');

  useEffect(() => {
    fetchMovies();
  }, [sortBy]);

  const fetchMovies = async (search = '') => {
    setLoading(true);
    setError(null);
    try {
      let url = `${API_URL}?sort_by=${sortBy}&limit=24`;
      if (search.trim()) {
        url += `&query_term=${encodeURIComponent(search)}`;
      }
      
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch from API.");
      const json = await res.json();
      
      if (json.status === 'ok' && json.data.movies) {
        setMovies(json.data.movies);
        if (!search && !heroMovie && json.data.movies.length > 0) {
          // Select a random movie from the popular ones to be featured
          setHeroMovie(json.data.movies[Math.floor(Math.random() * Math.min(5, json.data.movies.length))]);
        }
      } else {
        setMovies([]);
      }
    } catch (err) {
      setError("Unable to load movies. Please check your network connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchMovies(searchTerm);
  };

  const handleSort = (e) => {
    setSortBy(e.target.value);
  };

  const MovieCard = ({ movie, index }) => {
    return (
      <div className="movie-card fade-in" style={{ animationDelay: `${index * 0.05}s` }}>
        <div className="img-container">
          <img 
            src={movie.medium_cover_image} 
            alt={movie.title} 
            className="movie-poster" 
            loading="lazy" 
            onError={(e) => { e.target.src = 'https://via.placeholder.com/210x315/2a2a35/9ca3af?text=No+Poster'; }} 
          />
          <div className="hover-overlay">
            <button className="play-btn-small">
              <Play fill="white" size={24} />
            </button>
            {movie.genres && movie.genres.length > 0 && (
              <span className="genre-tag">{movie.genres[0]}</span>
            )}
          </div>
        </div>
        <div className="movie-info">
          <h3 className="movie-title">{movie.title}</h3>
          <div className="movie-meta">
            <span className="meta-item"><Calendar size={14}/> {movie.year || 'N/A'}</span>
            <div className="rating meta-item">
              <Star size={14} fill="#fbbf24" color="#fbbf24" />
              <span>{movie.rating ? `${movie.rating}/10` : 'N/A'}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <nav>
        <div className="logo">
          <Play size={24} color="#8a2be2" fill="#8a2be2" />
          CineStream
        </div>
        <div className="nav-links">
          <button className={activeTab === 'home' ? 'active' : ''} onClick={() => setActiveTab('home')}>Home</button>
          <button className={activeTab === 'movies' ? 'active' : ''} onClick={() => setActiveTab('movies')}>Movies</button>
          <button className={activeTab === 'trending' ? 'active' : ''} onClick={() => setActiveTab('trending')}>Trending</button>
        </div>
      </nav>

      <header className="hero" style={{
        backgroundImage: heroMovie ? `url(${heroMovie.background_image_original || heroMovie.background_image})` : undefined
      }}>
        <div className="hero-content">
          <div className="hero-tag">Featured Premiere</div>
          <h1 className="hero-title">{heroMovie ? heroMovie.title : 'Discover Extraordinary Movies'}</h1>
          <p className="hero-desc">
            {heroMovie ? (heroMovie.summary ? (heroMovie.summary.length > 200 ? heroMovie.summary.substring(0, 200) + '...' : heroMovie.summary) : 'Dive into the world of cinema with our premium collection.') : 'Explore an endless world of breathtaking cinema carefully curated for the ultimate movie enthusiast.'}
          </p>
          <div className="hero-meta">
            {heroMovie?.year && <span className="meta-pill"><Calendar size={16}/> {heroMovie.year}</span>}
            {heroMovie?.rating > 0 && <span className="meta-pill"><Star size={16} fill="#fbbf24" color="#fbbf24" /> {heroMovie.rating}/10</span>}
            {heroMovie?.runtime > 0 && <span className="meta-pill"><Clock size={16}/> {heroMovie.runtime} min</span>}
          </div>
          <button className="btn-primary">
            <Play fill="white" size={18} />
            Watch Trailer
          </button>
        </div>
      </header>

      <main>
        <section className="controls-container glass-panel">
          <form onSubmit={handleSearch} className="search-wrapper">
            <Search className="search-icon" size={20} />
            <input 
              type="text" 
              className="search-input" 
              placeholder="Search for any movie..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </form>
          
          <select value={sortBy} onChange={handleSort} className="sort-select">
            <option value="download_count">Sort by Trending</option>
            <option value="rating">Sort by Rating</option>
            <option value="year">Sort by Latest</option>
            <option value="title">Sort by Title</option>
          </select>
        </section>

        {error && <div id="error-message">{error}</div>}

        <section className="main-content">
          <div className="section-header">
            <h2 className="section-title" style={{ margin: 0 }}>
              {searchTerm ? `Results for "${searchTerm}"` : 'Popular Movies'}
            </h2>
            <span className="results-count">{movies.length} {movies.length === 1 ? 'movie' : 'movies'} found</span>
          </div>
          
          {loading ? (
            <div className="loader-container">
              <div className="loader"></div>
              <p className="loader-text">Fetching from API...</p>
            </div>
          ) : (
            <div className="movie-grid">
              {movies.length > 0 ? (
                movies.map((movie, index) => (
                   <MovieCard key={movie.id} movie={movie} index={index} />
                ))
              ) : (
                <div className="empty-state">
                  <Search size={48} color="var(--text-muted)" />
                  <h3>No movies found</h3>
                  <p>Try adjusting your search or filters to find what you're looking for.</p>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </>
  );
}

export default App;
