const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Database = require('../database/postgresql');

class AuthController {
  async register(req, res) {
    try {
      const { username, email, password } = req.body;

      // Check if user already exists
      const existingUser = await Database.get(
        'SELECT id FROM users WHERE email = ? OR username = ?',
        [email, username]
      );

      if (existingUser) {
        return res.status(409).json({
          error: 'User already exists',
          message: 'A user with this email or username already exists'
        });
      }

      // Hash password
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // Create user
      const result = await Database.run(
        'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
        [username, email, hashedPassword]
      );

      // Generate JWT token
      const token = jwt.sign(
        {
          userId: result.id,
          username,
          email
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      res.status(201).json({
        message: 'User registered successfully',
        user: {
          id: result.id,
          username,
          email
        },
        token
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to register user'
      });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;

      // Find user
      const user = await Database.get(
        'SELECT * FROM users WHERE email = ?',
        [email]
      );

      if (!user) {
        return res.status(401).json({
          error: 'Invalid credentials',
          message: 'Email or password is incorrect'
        });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({
          error: 'Invalid credentials',
          message: 'Email or password is incorrect'
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        {
          userId: user.id,
          username: user.username,
          email: user.email
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      res.json({
        message: 'Login successful',
        user: {
          id: user.id,
          username: user.username,
          email: user.email
        },
        token
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to login'
      });
    }
  }

  async getProfile(req, res) {
    try {
      const user = await Database.get(
        'SELECT id, username, email, created_at FROM users WHERE id = ?',
        [req.user.userId]
      );

      if (!user) {
        return res.status(404).json({
          error: 'User not found',
          message: 'User profile not found'
        });
      }

      res.json({ user });
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to get user profile'
      });
    }
  }

  async updateProfile(req, res) {
    try {
      const { username } = req.body;
      const userId = req.user.userId;

      if (username) {
        // Check if username is already taken by another user
        const existingUser = await Database.get(
          'SELECT id FROM users WHERE username = ? AND id != ?',
          [username, userId]
        );

        if (existingUser) {
          return res.status(409).json({
            error: 'Username taken',
            message: 'This username is already taken'
          });
        }

        await Database.run(
          'UPDATE users SET username = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
          [username, userId]
        );
      }

      const updatedUser = await Database.get(
        'SELECT id, username, email, created_at, updated_at FROM users WHERE id = ?',
        [userId]
      );

      res.json({
        message: 'Profile updated successfully',
        user: updatedUser
      });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to update profile'
      });
    }
  }
}

module.exports = new AuthController();