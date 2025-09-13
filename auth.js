const express = require('express');
const passport = require('passport');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { createSession, destroySession } = require('../middleware/auth');

const router = express.Router();

// Google OAuth Strategy
const GoogleStrategy = require('passport-google-oauth20').Strategy;

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: process.env.GOOGLE_CALLBACK_URL || '/auth/google/callback'
}, async (accessToken, refreshToken, profile, done) => {
  try {
    const user = await User.findOrCreateFromOAuth(profile);
    return done(null, user);
  } catch (error) {
    return done(error, null);
  }
}));

// Serialize user for session
passport.serializeUser((user, done) => {
  done(null, user._id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// Google OAuth routes
router.get('/google', 
  passport.authenticate('google', { 
    scope: ['profile', 'email'] 
  })
);

router.get('/google/callback',
  passport.authenticate('google', { 
    failureRedirect: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/login?error=oauth_failed` 
  }),
  async (req, res) => {
    try {
      const user = req.user;
      
      // Create session
      const sessionId = createSession(user._id);
      
      // Create JWT token
      const token = jwt.sign(
        { 
          userId: user._id, 
          sessionId,
          email: user.email 
        },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      // Set httpOnly cookie
      res.cookie(process.env.SESSION_COOKIE_NAME || 'upivot_sid', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
      });

      // Redirect to frontend
      res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard`);
    } catch (error) {
      console.error('OAuth callback error:', error);
      res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/login?error=callback_failed`);
    }
  }
);

// Logout route
router.post('/logout', (req, res) => {
  try {
    // Get session ID from token
    const token = req.cookies[process.env.SESSION_COOKIE_NAME || 'upivot_sid'];
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      destroySession(decoded.sessionId);
    }

    // Clear cookie
    res.clearCookie(process.env.SESSION_COOKIE_NAME || 'upivot_sid');
    
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      error: 'Logout failed',
      code: 'LOGOUT_ERROR'
    });
  }
});

// Get current user info (for frontend to check auth status)
router.get('/me', async (req, res) => {
  try {
    const token = req.cookies[process.env.SESSION_COOKIE_NAME || 'upivot_sid'];
    
    if (!token) {
      return res.status(401).json({
        error: 'Not authenticated',
        code: 'NOT_AUTHENTICATED'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-__v');
    
    if (!user) {
      return res.status(401).json({
        error: 'User not found',
        code: 'USER_NOT_FOUND'
      });
    }

    res.json({
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        picture: user.picture,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Invalid or expired token',
        code: 'TOKEN_INVALID'
      });
    }
    
    console.error('Auth check error:', error);
    res.status(500).json({
      error: 'Authentication check failed',
      code: 'AUTH_CHECK_ERROR'
    });
  }
});

module.exports = router;
