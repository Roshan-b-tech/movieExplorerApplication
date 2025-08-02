# Movie Explorer Backend API

A comprehensive backend application that integrates with The Movie Database (TMDB) API to provide movie information with advanced filtering, search, and pagination capabilities.

## Features

- **TMDB API Integration**: Fetches movie data, details, and cast information
- **Fallback Data System**: Graceful handling when API calls fail - uses provided fallback data
- **Advanced Filtering**: Filter by year, genres, exclude genres
- **Flexible Sorting**: Sort by popularity, rating, vote count, release date, revenue, or title
- **Search Functionality**: Search by movie title or cast member names
- **Pagination**: Efficient pagination for large datasets
- **JWT Authentication**: Secure authentication system
- **PostgreSQL Database**: Production-grade relational database with proper indexing
- **RESTful API**: Clean, well-documented API endpoints

## Quick Start

### Installation

```bash
npm install
```

### Environment Setup

Create a `.env` file in the root directory:

```env
TMDB_API_KEY=eec8ca18da6c9523e3f50a8c6f69c633
TMDB_ACCESS_TOKEN=eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJlZWM4Y2ExOGRhNmM5NTIzZTNmNTBhOGM2ZjY5YzYzMyIsIm5iZiI6MTcyNTUzNDE4OC40MzYsInN1YiI6IjY2ZDk4ZmVjYTllZmM3Zjc2ZTkyODJiMiIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.D1Fp74OtEjAV6He4Beqp5CYiz9RIKg6aa3HHsFpDJGU
TMDB_BASE_URL=https://api.themoviedb.org/3
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=24h
PORT=3000
NODE_ENV=development

# PostgreSQL Database Configuration
DB_USER=postgres
DB_HOST=localhost
DB_NAME=movie_explorer
DB_PASSWORD=password
DB_PORT=5432
```

### Database Setup

#### PostgreSQL Installation & Setup

**Option 1: Install PostgreSQL Locally**
1. **Download and install PostgreSQL** from [postgresql.org](https://www.postgresql.org/download/)
2. **During installation**, set a password for the `postgres` user
3. **Create a database** named `movie_explorer`:
   ```sql
   CREATE DATABASE movie_explorer;
   ```
4. **Update the .env file** with your PostgreSQL credentials

**Option 2: Use Docker (Recommended)**
```bash
# Pull and run PostgreSQL container
docker run --name movie-explorer-db -e POSTGRES_PASSWORD=password -e POSTGRES_DB=movie_explorer -p 5432:5432 -d postgres:15

# The .env file is already configured for this setup
```



The database will be automatically initialized when you start the server. To seed the database with movie data:

```bash
# Option 1: Use the seeding script (tries TMDB API first, falls back to provided data)
npm run seed

# Option 2: Use the API endpoint (requires authentication)
# First register/login, then call POST /api/movies/seed
```

### Start the Server

```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

## API Endpoints

### Authentication

#### Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "username": "moviefan",
  "email": "user@example.com",
  "password": "securepassword"
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword"
}
```

#### Get Profile (Protected)
```
GET /api/auth/profile
Authorization: Bearer <your-jwt-token>
```

### Movies

#### Get Movies (with filtering and pagination)
```
GET /api/movies?page=1&limit=20&year=2020&genres=28,12&sort_by=popularity&sort_order=desc&search=action
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20, max: 100)
- `year` (optional): Filter by release year
- `genres` (optional): Comma-separated genre IDs to include
- `without_genres` (optional): Comma-separated genre IDs to exclude
- `sort_by` (optional): Sort field - popularity, vote_average, vote_count, release_date, revenue, title
- `sort_order` (optional): asc or desc (default: desc)
- `search` (optional): Search in movie titles and cast names

#### Get Movie Details
```
GET /api/movies/:id
```

#### Get Movie Cast
```
GET /api/movies/:id/cast
```

#### Get All Genres
```
GET /api/movies/genres/list
```

#### Seed Movie Data (Protected)
```
POST /api/movies/seed
Authorization: Bearer <your-jwt-token>
```

### Health Check
```
GET /api/health
```

## Testing the APIs

### 1. Health Check
```
GET http://localhost:3000/api/health
```

### 2. Basic Movies Query
```
GET http://localhost:3000/api/movies
```

### 3. Movies with Pagination
```
GET http://localhost:3000/api/movies?page=1&limit=10
```

### 4. Get All Genres
```
GET http://localhost:3000/api/movies/genres/list
```

### 5. Test Different Years
```
GET http://localhost:3000/api/movies?year=2020
GET http://localhost:3000/api/movies?year=2019
GET http://localhost:3000/api/movies?year=2018
```

### 6. Test with Genre Filter
```
GET http://localhost:3000/api/movies?genres=28
GET http://localhost:3000/api/movies?genres=12
```

### 7. Complex Filter Example
```
GET http://localhost:3000/api/movies?page=1&limit=20&year=2020&genres=28,12&without_genres=27&sort_by=popularity&sort_order=desc&search=action
```

## Example API Responses

### Movies List Response
```json
{
  "data": [
    {
      "id": 100000,
      "title": "The Matrix",
      "overview": "This is a fallback movie description for The Matrix...",
      "release_date": "2020-01-01",
      "popularity": 824.7134,
      "vote_average": 6.1,
      "vote_count": 482,
      "genres": ["Action", "Science Fiction"],
      "cast_names": ["Tom Hanks", "Meryl Streep"]
    }
  ],
  "pagination": {
    "current_page": 1,
    "per_page": 20,
    "total": 500,
    "total_pages": 25,
    "has_next": true,
    "has_prev": false
  },
  "filters_applied": {
    "year": "2020",
    "genres": "28,12",
    "sort_by": "popularity",
    "sort_order": "desc"
  }
}
```

### Movie Details Response
```json
{
  "id": 100000,
  "title": "The Matrix",
  "original_title": "The Matrix",
  "overview": "This is a fallback movie description for The Matrix...",
  "release_date": "2020-01-01",
  "runtime": 101,
  "budget": 150000000,
  "revenue": 552664857,
  "genres": ["Action", "Science Fiction"],
  "cast": [
    {
      "id": 1,
      "name": "Tom Hanks",
      "character_name": "Protagonist",
      "cast_order": 0,
      "profile_path": "/profile_1.jpg"
    }
  ]
}
```

## Database Schema

### Movies Table
- id, title, original_title, overview, release_date
- popularity, vote_average, vote_count, adult
- backdrop_path, poster_path, original_language
- budget, revenue, runtime, status, tagline, homepage, imdb_id

### Genres Table
- id, name

### Cast Table
- id, name, original_name, profile_path, gender
- known_for_department, popularity, adult

### Junction Tables
- movie_genres: Links movies to genres
- movie_cast: Links movies to cast members with character info

## Technical Features

- **Error Handling**: Comprehensive error handling with proper HTTP status codes
- **Validation**: Input validation using express-validator
- **Security**: Helmet for security headers, CORS support, rate limiting
- **Authentication**: JWT-based authentication with bcrypt password hashing
- **Database**: PostgreSQL with proper indexing and foreign key constraints
- **Fallback System**: Automatic fallback to provided data when TMDB API fails
- **Modular Architecture**: Clean separation of concerns with controllers, services, and middleware

## Fallback Data System

The application includes a robust fallback system:

1. **First**: Attempts to fetch data from TMDB API
2. **If API fails**: Uses provided fallback data from requirements
3. **Generates additional data**: To reach 500 movies as required
4. **Graceful degradation**: Application continues to work even when API is unavailable

## Troubleshooting

### Port Already in Use
If you get `EADDRINUSE: address already in use :::3000`:
```bash
# Kill existing Node.js processes
taskkill /f /im node.exe

# Or change the port in .env file
PORT=3001
```

### Database Issues
If the database gets corrupted:
```bash
# Re-seed the database
npm run seed
```

### API Not Working
1. Make sure the server is running: `npm run dev`
2. Check if database is seeded: `GET /api/movies`
3. Try the health check: `GET /api/health`

## Development

The application follows clean architecture principles:

- **Controllers**: Handle HTTP requests and responses
- **Services**: Business logic and external API integration
- **Database**: Data access layer with PostgreSQL
- **Middleware**: Authentication, validation, and error handling
- **Routes**: API endpoint definitions

## Error Handling

The API provides detailed error responses:

```json
{
  "error": "Validation failed",
  "details": [
    {
      "field": "year",
      "message": "Year must be between 1900 and 2030"
    }
  ]
}
```

## Performance Considerations

- Database indexes on frequently queried columns
- Pagination to handle large datasets
- Rate limiting to prevent abuse
- Efficient SQL queries with proper joins
- Connection pooling and query optimization