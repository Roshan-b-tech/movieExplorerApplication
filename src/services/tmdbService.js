const axios = require('axios');
const fallbackData = require('../data/fallbackData');

class TMDBService {
  constructor() {
    this.baseURL = process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3';
    this.apiKey = process.env.TMDB_API_KEY;
    this.accessToken = process.env.TMDB_ACCESS_TOKEN;

    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 10000,
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    // Request interceptor for API key
    this.client.interceptors.request.use(
      (config) => {
        config.params = { ...config.params, api_key: this.apiKey };
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('TMDB API Error:', error.message);
        return Promise.reject(error);
      }
    );
  }

  async discoverMovies(page = 1) {
    try {
      const response = await this.client.get('/discover/movie', {
        params: {
          page,
          sort_by: 'popularity.desc',
          'vote_count.gte': 100
        }
      });
      return response.data;
    } catch (error) {
      console.warn('Using fallback data for discover movies due to API error');
      return fallbackData.discover;
    }
  }

  async getMovieDetails(movieId) {
    try {
      const response = await this.client.get(`/movie/${movieId}`);
      return response.data;
    } catch (error) {
      console.warn(`Using fallback data for movie ${movieId} details due to API error`);
      const fallbackMovie = fallbackData.movieDetails.find(movie => movie.id === movieId);
      if (fallbackMovie) {
        return fallbackMovie;
      }

      // Generate fallback movie details if not found in static data
      const genreNames = {
        28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy",
        80: "Crime", 99: "Documentary", 18: "Drama", 10751: "Family",
        14: "Fantasy", 36: "History", 27: "Horror", 10402: "Music",
        9648: "Mystery", 10749: "Romance", 878: "Science Fiction",
        10770: "TV Movie", 53: "Thriller", 10752: "War", 37: "Western"
      };

      return {
        id: movieId,
        title: `Fallback Movie ${movieId}`,
        original_title: `Fallback Movie ${movieId}`,
        overview: `This is a fallback movie description for movie ID ${movieId}.`,
        release_date: "2024-01-01",
        popularity: Math.random() * 1000 + 100,
        vote_average: Math.random() * 4 + 4,
        vote_count: Math.floor(Math.random() * 10000) + 100,
        budget: Math.floor(Math.random() * 200000000) + 10000000,
        revenue: Math.floor(Math.random() * 1000000000) + 50000000,
        runtime: Math.floor(Math.random() * 120) + 90,
        status: "Released",
        tagline: `A compelling story about movie ${movieId}`,
        homepage: `https://www.fallbackmovie${movieId}.com`,
        imdb_id: `tt${Math.floor(Math.random() * 9999999) + 1000000}`,
        genres: [{ id: 28, name: "Action" }],
        adult: false,
        backdrop_path: `/backdrop_${movieId}.jpg`,
        poster_path: `/poster_${movieId}.jpg`,
        original_language: "en",
        video: false
      };
    }
  }

  async getMovieCredits(movieId) {
    try {
      const response = await this.client.get(`/movie/${movieId}/credits`);
      return response.data;
    } catch (error) {
      console.warn(`Using fallback data for movie ${movieId} credits due to API error`);
      const fallbackCredits = fallbackData.credits.find(credit => credit.id === movieId);
      if (fallbackCredits) {
        return fallbackCredits;
      }

      // Generate fallback credits if not found in static data
      return fallbackData.generateFallbackCredits(movieId);
    }
  }

    async getAllMoviesData(maxMovies = 500) {
    try {
      console.log('Attempting to fetch movies from TMDB API...');
      
      // Try to get the first page from TMDB API
      const discoverResponse = await this.discoverMovies(1);
      
      // Check if we got real data from API (not fallback data)
      if (discoverResponse && discoverResponse.results && discoverResponse.results.length > 0 && 
          discoverResponse.results[0].id !== 950387) { // 950387 is from fallback data
        console.log('TMDB API is working, fetching movies...');
        
        // TMDB API is working, fetch movies normally
        const allMovies = [];
        const moviesPerPage = 20;
        const maxPages = Math.ceil(maxMovies / moviesPerPage);

        // Get movies from discover endpoint
        for (let page = 1; page <= maxPages; page++) {
          const pageResponse = await this.discoverMovies(page);
          if (pageResponse && pageResponse.results) {
            allMovies.push(...pageResponse.results);
          }
          await new Promise(resolve => setTimeout(resolve, 100));
        }

        // Limit to requested number of movies
        const limitedMovies = allMovies.slice(0, maxMovies);

        // Get detailed information for each movie
        const detailedMovies = [];
        for (const movie of limitedMovies) {
          try {
            const [details, credits] = await Promise.all([
              this.getMovieDetails(movie.id),
              this.getMovieCredits(movie.id)
            ]);

            if (details) {
              detailedMovies.push({
                ...details,
                credits
              });
            }

            await new Promise(resolve => setTimeout(resolve, 100));
          } catch (error) {
            console.error(`Error fetching details for movie ${movie.id}:`, error.message);
          }
        }

        if (detailedMovies.length > 0) {
          console.log(`Successfully fetched ${detailedMovies.length} movies from TMDB API`);
          return detailedMovies;
        }
      }
      
      throw new Error('TMDB API not available or no movies fetched');
      
    } catch (error) {
      console.error('TMDB API failed, using provided fallback data:', error.message);
      
      // Use the provided fallback data from the requirements
      const fallbackMovies = [];
      
      // Add the provided fallback movies from discover
      if (fallbackData.discover && fallbackData.discover.results) {
        fallbackMovies.push(...fallbackData.discover.results);
      }
      
      // Add the provided movie details
      if (fallbackData.movieDetails) {
        for (const movieDetail of fallbackData.movieDetails) {
          const credits = fallbackData.credits.find(credit => credit.id === movieDetail.id);
          fallbackMovies.push({
            ...movieDetail,
            credits: credits || { id: movieDetail.id, cast: [] }
          });
        }
      }
      
      // Generate additional movies to reach 500 if needed
      if (fallbackMovies.length < maxMovies) {
        const additionalMovies = fallbackData.generateFallbackMovies(maxMovies - fallbackMovies.length);
        for (const movie of additionalMovies) {
          const details = {
            ...movie,
            budget: Math.floor(Math.random() * 200000000) + 10000000,
            revenue: Math.floor(Math.random() * 1000000000) + 50000000,
            runtime: Math.floor(Math.random() * 120) + 90,
            status: "Released",
            tagline: `A compelling story about ${movie.title}`,
            homepage: `https://www.${movie.title.toLowerCase().replace(/\s+/g, '')}.com`,
            imdb_id: `tt${Math.floor(Math.random() * 9999999) + 1000000}`,
            genres: movie.genre_ids.map(id => {
              const genreNames = {
                28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy",
                80: "Crime", 99: "Documentary", 18: "Drama", 10751: "Family",
                14: "Fantasy", 36: "History", 27: "Horror", 10402: "Music",
                9648: "Mystery", 10749: "Romance", 878: "Science Fiction",
                10770: "TV Movie", 53: "Thriller", 10752: "War", 37: "Western"
              };
              return { id, name: genreNames[id] || "Unknown" };
            }),
            credits: fallbackData.generateFallbackCredits(movie.id)
          };
          fallbackMovies.push(details);
        }
      }
      
      console.log(`Using ${fallbackMovies.length} fallback movies`);
      return fallbackMovies.slice(0, maxMovies);
    }
  }
}

module.exports = new TMDBService();