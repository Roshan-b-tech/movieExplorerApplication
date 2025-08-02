const { Pool } = require('pg');

class PostgreSQLDatabase {
    constructor() {
        this.pool = null;
    }

    async init() {
        try {
            // Create connection pool
            this.pool = new Pool({
                user: process.env.DB_USER || 'postgres',
                host: process.env.DB_HOST || 'localhost',
                database: process.env.DB_NAME || 'movie_explorer',
                password: process.env.DB_PASSWORD || 'password',
                port: process.env.DB_PORT || 5432,
                max: 20, // Maximum number of clients in the pool
                idleTimeoutMillis: 30000,
                connectionTimeoutMillis: 2000,
            });

            // Test connection
            await this.pool.query('SELECT NOW()');

            // Create tables
            await this.createTables();

            console.log('PostgreSQL database connection established');
        } catch (error) {
            console.error('PostgreSQL database initialization error:', error);
            throw error;
        }
    }

    async createTables() {
        const tables = [
            // Users table for authentication
            `CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(30) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

            // Genres table
            `CREATE TABLE IF NOT EXISTS genres (
        id INTEGER PRIMARY KEY,
        name VARCHAR(100) UNIQUE NOT NULL
      )`,

            // Movies table
            `CREATE TABLE IF NOT EXISTS movies (
        id INTEGER PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        original_title VARCHAR(255),
        overview TEXT,
        release_date DATE,
        popularity DECIMAL(10,4),
        vote_average DECIMAL(3,2),
        vote_count INTEGER,
        adult BOOLEAN DEFAULT FALSE,
        backdrop_path VARCHAR(500),
        poster_path VARCHAR(500),
        original_language VARCHAR(10),
        budget BIGINT,
        revenue BIGINT,
        runtime INTEGER,
        status VARCHAR(50),
        tagline TEXT,
        homepage VARCHAR(500),
        imdb_id VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,

            // Cast members table
            `CREATE TABLE IF NOT EXISTS cast_members (
         id INTEGER PRIMARY KEY,
         name VARCHAR(255) NOT NULL,
         original_name VARCHAR(255),
         profile_path VARCHAR(500),
         gender INTEGER,
         known_for_department VARCHAR(100),
         popularity DECIMAL(10,4),
         adult BOOLEAN DEFAULT FALSE
       )`,

            // Movie-Genre junction table
            `CREATE TABLE IF NOT EXISTS movie_genres (
        movie_id INTEGER NOT NULL,
        genre_id INTEGER NOT NULL,
        PRIMARY KEY (movie_id, genre_id),
        FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
        FOREIGN KEY (genre_id) REFERENCES genres(id) ON DELETE CASCADE
      )`,

            // Movie-Cast junction table
            `CREATE TABLE IF NOT EXISTS movie_cast (
         movie_id INTEGER NOT NULL,
         cast_id INTEGER NOT NULL,
         character_name VARCHAR(255),
         cast_order INTEGER,
         credit_id VARCHAR(100),
         PRIMARY KEY (movie_id, cast_id),
         FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
         FOREIGN KEY (cast_id) REFERENCES cast_members(id) ON DELETE CASCADE
       )`
        ];

        for (const table of tables) {
            await this.pool.query(table);
        }

        // Create indexes for better performance
        const indexes = [
            'CREATE INDEX IF NOT EXISTS idx_movies_title ON movies(title)',
            'CREATE INDEX IF NOT EXISTS idx_movies_release_date ON movies(release_date)',
            'CREATE INDEX IF NOT EXISTS idx_movies_popularity ON movies(popularity)',
            'CREATE INDEX IF NOT EXISTS idx_movies_vote_average ON movies(vote_average)',
            'CREATE INDEX IF NOT EXISTS idx_cast_members_name ON cast_members(name)',
            'CREATE INDEX IF NOT EXISTS idx_movie_genres_movie_id ON movie_genres(movie_id)',
            'CREATE INDEX IF NOT EXISTS idx_movie_cast_movie_id ON movie_cast(movie_id)'
        ];

        for (const index of indexes) {
            try {
                await this.pool.query(index);
            } catch (error) {
                // Index might already exist
                console.log('Index creation skipped (might already exist):', error.message);
            }
        }
    }

    async run(sql, params = []) {
        try {
            const result = await this.pool.query(sql, params);
            return {
                id: result.rows[0]?.id || result.insertId,
                changes: result.rowCount
            };
        } catch (error) {
            throw error;
        }
    }

    async get(sql, params = []) {
        try {
            const result = await this.pool.query(sql, params);
            return result.rows[0] || null;
        } catch (error) {
            throw error;
        }
    }

    async all(sql, params = []) {
        try {
            const result = await this.pool.query(sql, params);
            return result.rows;
        } catch (error) {
            throw error;
        }
    }

    async close() {
        if (this.pool) {
            await this.pool.end();
        }
    }
}

module.exports = new PostgreSQLDatabase(); 