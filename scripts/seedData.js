require('dotenv').config();
const Database = require('../src/database/postgresql');
const TMDBService = require('../src/services/tmdbService');

async function seedData() {
  try {
    console.log('Starting database seeding...');

    // Initialize database
    await Database.init();

    // Fetch movie data from TMDB (with fallback)
    console.log('Fetching movie data from TMDB API...');
    const moviesData = await TMDBService.getAllMoviesData(500);

    if (!moviesData || moviesData.length === 0) {
      console.error('No movie data available from TMDB API or fallback');
      return;
    }

    console.log(`Processing ${moviesData.length} movies...`);

    let savedMovies = 0;
    let savedGenres = 0;
    let savedCast = 0;

    for (const movieData of moviesData) {
      try {
        // Insert movie
        await Database.run(`
          INSERT INTO movies (
            id, title, original_title, overview, release_date, popularity,
            vote_average, vote_count, adult, backdrop_path, poster_path,
            original_language, budget, revenue, runtime, status, tagline,
            homepage, imdb_id
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
          ON CONFLICT (id) DO UPDATE SET
            title = EXCLUDED.title,
            original_title = EXCLUDED.original_title,
            overview = EXCLUDED.overview,
            release_date = EXCLUDED.release_date,
            popularity = EXCLUDED.popularity,
            vote_average = EXCLUDED.vote_average,
            vote_count = EXCLUDED.vote_count,
            adult = EXCLUDED.adult,
            backdrop_path = EXCLUDED.backdrop_path,
            poster_path = EXCLUDED.poster_path,
            original_language = EXCLUDED.original_language,
            budget = EXCLUDED.budget,
            revenue = EXCLUDED.revenue,
            runtime = EXCLUDED.runtime,
            status = EXCLUDED.status,
            tagline = EXCLUDED.tagline,
            homepage = EXCLUDED.homepage,
            imdb_id = EXCLUDED.imdb_id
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
            await Database.run('INSERT INTO genres (id, name) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING', [genre.id, genre.name]);
            await Database.run('INSERT INTO movie_genres (movie_id, genre_id) VALUES ($1, $2) ON CONFLICT (movie_id, genre_id) DO NOTHING', [movieData.id, genre.id]);
            savedGenres++;
          }
        }

        // Insert cast
        if (movieData.credits && movieData.credits.cast && Array.isArray(movieData.credits.cast)) {
          for (const castMember of movieData.credits.cast) {
            await Database.run(`
              INSERT INTO cast_members (
                id, name, original_name, profile_path, gender,
                known_for_department, popularity, adult
              ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
              ON CONFLICT (id) DO UPDATE SET
                name = EXCLUDED.name,
                original_name = EXCLUDED.original_name,
                profile_path = EXCLUDED.profile_path,
                gender = EXCLUDED.gender,
                known_for_department = EXCLUDED.known_for_department,
                popularity = EXCLUDED.popularity,
                adult = EXCLUDED.adult
            `, [
              castMember.id, castMember.name, castMember.original_name,
              castMember.profile_path, castMember.gender, castMember.known_for_department,
              castMember.popularity, castMember.adult ? 1 : 0
            ]);

            await Database.run(`
              INSERT INTO movie_cast (
                movie_id, cast_id, character_name, cast_order, credit_id
              ) VALUES ($1, $2, $3, $4, $5)
              ON CONFLICT (movie_id, cast_id) DO NOTHING
            `, [
              movieData.id, castMember.id, castMember.character,
              castMember.order, castMember.credit_id
            ]);
            savedCast++;
          }
        }

        if (savedMovies % 10 === 0) {
          console.log(`Processed ${savedMovies} movies...`);
        }
      } catch (movieError) {
        console.error(`Error saving movie ${movieData.id}:`, movieError.message);
      }
    }

    console.log('Database seeding completed successfully!');
    console.log(`Stats:
      - Movies saved: ${savedMovies}
      - Genres processed: ${savedGenres}
      - Cast members processed: ${savedCast}
    `);

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

// Run seeding if this script is executed directly
if (require.main === module) {
  seedData();
}

module.exports = seedData;