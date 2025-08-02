const Database = require('../database/postgresql');
const TMDBService = require('../services/tmdbService');

class MovieController {
  async getMovies(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        year,
        genres,
        without_genres,
        sort_by = 'popularity',
        sort_order = 'desc',
        search
      } = req.query;

      const offset = (page - 1) * limit;
      let whereClause = '1=1';
      let params = [];
      let joins = [];

      // Year filter
      if (year) {
        whereClause += ' AND EXTRACT(YEAR FROM m.release_date) = $' + (params.length + 1);
        params.push(parseInt(year));
      }

      // Genre filters
      if (genres) {
        const genreIds = genres.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
        if (genreIds.length > 0) {
          joins.push('INNER JOIN movie_genres mg_filter ON m.id = mg_filter.movie_id');
          const placeholders = genreIds.map((_, index) => `$${params.length + index + 1}`).join(',');
          whereClause += ` AND mg_filter.genre_id IN (${placeholders})`;
          params.push(...genreIds);
        }
      }

      // Exclude genres filter
      if (without_genres) {
        const excludeGenreIds = without_genres.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
        if (excludeGenreIds.length > 0) {
          const placeholders = excludeGenreIds.map((_, index) => `$${params.length + index + 1}`).join(',');
          whereClause += ` AND m.id NOT IN (
            SELECT movie_id FROM movie_genres 
            WHERE genre_id IN (${placeholders})
          )`;
          params.push(...excludeGenreIds);
        }
      }

      // Search filter
      if (search) {
        whereClause += ` AND (
          m.title LIKE $${params.length + 1} OR 
          m.original_title LIKE $${params.length + 2} OR
          m.id IN (
            SELECT DISTINCT mc.movie_id FROM movie_cast mc
            INNER JOIN cast_members c ON mc.cast_id = c.id
            WHERE c.name LIKE $${params.length + 3}
          )
        )`;
        const searchTerm = `%${search}%`;
        params.push(searchTerm, searchTerm, searchTerm);
      }

      // Sort validation and mapping
      const sortMapping = {
        'popularity': 'm.popularity',
        'vote_average': 'm.vote_average',
        'vote_count': 'm.vote_count',
        'release_date': 'm.release_date',
        'revenue': 'm.revenue',
        'title': 'm.title'
      };

      const sortColumn = sortMapping[sort_by] || 'm.popularity';
      const sortDirection = sort_order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

      // Build the main query
      const joinClause = [...new Set(joins)].join(' ');

      const countQuery = `
        SELECT COUNT(DISTINCT m.id) as total
        FROM movies m ${joinClause}
        WHERE ${whereClause}
      `;

      const moviesQuery = `
        SELECT DISTINCT m.*, 
               STRING_AGG(DISTINCT g.name, ', ') as genres,
               STRING_AGG(DISTINCT c.name, ', ') as cast_names
        FROM movies m
        LEFT JOIN movie_genres mg ON m.id = mg.movie_id
        LEFT JOIN genres g ON mg.genre_id = g.id
        LEFT JOIN movie_cast mc ON m.id = mc.movie_id
        LEFT JOIN cast_members c ON mc.cast_id = c.id
        ${joinClause}
        WHERE ${whereClause}
        GROUP BY m.id
        ORDER BY ${sortColumn} ${sortDirection}
        LIMIT $${params.length + 1} OFFSET $${params.length + 2}
      `;

      // Get total count
      const countResult = await Database.get(countQuery, params);
      const total = countResult.total;

      // Get movies
      const movies = await Database.all(moviesQuery, [...params, parseInt(limit), offset]);

      // Calculate pagination info
      const totalPages = Math.ceil(total / limit);
      const hasNext = page < totalPages;
      const hasPrev = page > 1;

      res.json({
        data: movies.map(movie => ({
          ...movie,
          genres: movie.genres ? movie.genres.split(',') : [],
          cast_names: movie.cast_names ? movie.cast_names.split(',') : []
        })),
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total,
          total_pages: totalPages,
          has_next: hasNext,
          has_prev: hasPrev
        },
        filters_applied: {
          year,
          genres,
          without_genres,
          sort_by,
          sort_order,
          search
        }
      });
    } catch (error) {
      console.error('Error fetching movies:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to fetch movies'
      });
    }
  }

  async getMovieById(req, res) {
    try {
      const { id } = req.params;

      const movie = await Database.get(`
        SELECT m.*,
               STRING_AGG(DISTINCT g.name, ', ') as genres,
               COUNT(DISTINCT mc.cast_id) as cast_count
        FROM movies m
        LEFT JOIN movie_genres mg ON m.id = mg.movie_id
        LEFT JOIN genres g ON mg.genre_id = g.id
        LEFT JOIN movie_cast mc ON m.id = mc.movie_id
        WHERE m.id = $1
        GROUP BY m.id
      `, [id]);

      if (!movie) {
        return res.status(404).json({
          error: 'Movie not found',
          message: `Movie with ID ${id} does not exist`
        });
      }

      // Get cast information
      const cast = await Database.all(`
        SELECT c.*, mc.character_name, mc.cast_order
        FROM cast_members c
        INNER JOIN movie_cast mc ON c.id = mc.cast_id
        WHERE mc.movie_id = $1
        ORDER BY mc.cast_order ASC
      `, [id]);

      res.json({
        ...movie,
        genres: movie.genres ? movie.genres.split(',') : [],
        cast
      });
    } catch (error) {
      console.error('Error fetching movie:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to fetch movie details'
      });
    }
  }

  async getMovieCast(req, res) {
    try {
      const { id } = req.params;

      // Check if movie exists
      const movie = await Database.get('SELECT id FROM movies WHERE id = $1', [id]);
      if (!movie) {
        return res.status(404).json({
          error: 'Movie not found',
          message: `Movie with ID ${id} does not exist`
        });
      }

      const cast = await Database.all(`
        SELECT c.*, mc.character_name, mc.cast_order, mc.credit_id
        FROM cast c
        INNER JOIN movie_cast mc ON c.id = mc.cast_id
        WHERE mc.movie_id = $1
        ORDER BY mc.cast_order ASC
      `, [id]);

      res.json({
        movie_id: parseInt(id),
        cast
      });
    } catch (error) {
      console.error('Error fetching movie cast:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to fetch movie cast'
      });
    }
  }

  async getGenres(req, res) {
    try {
      const genres = await Database.all('SELECT * FROM genres ORDER BY name ASC');
      res.json({ genres });
    } catch (error) {
      console.error('Error fetching genres:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to fetch genres'
      });
    }
  }

  async seedMovies(req, res) {
    try {
      console.log('Starting movie data seeding...');

      // Get movies data from TMDB
      const moviesData = await TMDBService.getAllMoviesData(500);

      if (!moviesData || moviesData.length === 0) {
        return res.status(400).json({
          error: 'No movie data available',
          message: 'Failed to fetch movie data from TMDB'
        });
      }

      let savedMovies = 0;
      let savedGenres = 0;
      let savedCast = 0;

      for (const movieData of moviesData) {
        try {
          // Insert or update movie
          await Database.run(`
            INSERT OR REPLACE INTO movies (
              id, title, original_title, overview, release_date, popularity,
              vote_average, vote_count, adult, backdrop_path, poster_path,
              original_language, budget, revenue, runtime, status, tagline,
              homepage, imdb_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `, [
            movieData.id, movieData.title, movieData.original_title,
            movieData.overview, movieData.release_date, movieData.popularity,
            movieData.vote_average, movieData.vote_count, movieData.adult ? 1 : 0,
            movieData.backdrop_path, movieData.poster_path, movieData.original_language,
            movieData.budget, movieData.revenue, movieData.runtime,
            movieData.status, movieData.tagline, movieData.homepage, movieData.imdb_id
          ]);
          savedMovies++;

          // Insert genres
          if (movieData.genres && Array.isArray(movieData.genres)) {
            for (const genre of movieData.genres) {
              await Database.run('INSERT OR IGNORE INTO genres (id, name) VALUES (?, ?)', [genre.id, genre.name]);
              await Database.run('INSERT OR IGNORE INTO movie_genres (movie_id, genre_id) VALUES (?, ?)', [movieData.id, genre.id]);
              savedGenres++;
            }
          }

          // Insert cast
          if (movieData.credits && movieData.credits.cast && Array.isArray(movieData.credits.cast)) {
            for (const castMember of movieData.credits.cast) {
              await Database.run(`
                INSERT OR REPLACE INTO cast (
                  id, name, original_name, profile_path, gender,
                  known_for_department, popularity, adult
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
              `, [
                castMember.id, castMember.name, castMember.original_name,
                castMember.profile_path, castMember.gender, castMember.known_for_department,
                castMember.popularity, castMember.adult ? 1 : 0
              ]);

              await Database.run(`
                INSERT OR IGNORE INTO movie_cast (
                  movie_id, cast_id, character_name, cast_order, credit_id
                ) VALUES (?, ?, ?, ?, ?)
              `, [
                movieData.id, castMember.id, castMember.character,
                castMember.order, castMember.credit_id
              ]);
              savedCast++;
            }
          }
        } catch (movieError) {
          console.error(`Error saving movie ${movieData.id}:`, movieError.message);
        }
      }

      console.log('Movie data seeding completed');
      res.json({
        message: 'Movie data seeded successfully',
        stats: {
          movies_saved: savedMovies,
          genres_processed: savedGenres,
          cast_members_processed: savedCast,
          total_movies_requested: 500,
          actual_movies_fetched: moviesData.length
        }
      });
    } catch (error) {
      console.error('Error seeding movies:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to seed movie data'
      });
    }
  }

  async deleteMovie(req, res) {
    try {
      const { id } = req.params;

      const result = await Database.run('DELETE FROM movies WHERE id = $1', [id]);

      if (result.changes === 0) {
        return res.status(404).json({
          error: 'Movie not found',
          message: `Movie with ID ${id} does not exist`
        });
      }

      res.json({
        message: 'Movie deleted successfully',
        movie_id: parseInt(id)
      });
    } catch (error) {
      console.error('Error deleting movie:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to delete movie'
      });
    }
  }
}

module.exports = new MovieController();