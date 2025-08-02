const express = require('express');
const { body, query, validationResult } = require('express-validator');
const MovieController = require('../controllers/movieController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Input validation middleware
const validatePagination = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
];

const validateFilters = [
  query('year').optional().isInt({ min: 1900, max: 2030 }).withMessage('Year must be between 1900 and 2030'),
  query('genres').optional().isString().withMessage('Genres must be a comma-separated string'),
  query('without_genres').optional().isString().withMessage('Without genres must be a comma-separated string'),
  query('sort_by').optional().isIn(['popularity', 'vote_average', 'vote_count', 'release_date', 'revenue', 'title']).withMessage('Invalid sort field'),
  query('sort_order').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc'),
  query('search').optional().isString().isLength({ min: 1, max: 100 }).withMessage('Search term must be 1-100 characters'),
];

// Validation error handler
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

// Public routes
router.get('/', [...validatePagination, ...validateFilters, handleValidationErrors], MovieController.getMovies);
router.get('/:id', MovieController.getMovieById);
router.get('/:id/cast', MovieController.getMovieCast);
router.get('/genres/list', MovieController.getGenres);

// Protected routes (require authentication)
router.post('/seed', authMiddleware, MovieController.seedMovies);
router.delete('/:id', authMiddleware, MovieController.deleteMovie);

module.exports = router;