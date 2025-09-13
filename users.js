const express = require('express');
const User = require('../models/User');

const router = express.Router();

// GET /api/me - Get current user profile
router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-__v');
    
    res.json({
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        picture: user.picture,
        providers: user.providers,
        createdAt: user.createdAt,
        lastLoginAt: user.lastLoginAt
      }
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      error: 'Failed to get user profile',
      code: 'GET_PROFILE_ERROR'
    });
  }
});

// PUT /api/me - Update user profile
router.put('/', async (req, res) => {
  try {
    const { name, picture } = req.body;
    const updateData = {};
    
    if (name) updateData.name = name;
    if (picture) updateData.picture = picture;
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    ).select('-__v');
    
    res.json({
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        picture: user.picture,
        providers: user.providers,
        createdAt: user.createdAt,
        lastLoginAt: user.lastLoginAt
      }
    });
  } catch (error) {
    console.error('Update user profile error:', error);
    res.status(500).json({
      error: 'Failed to update user profile',
      code: 'UPDATE_PROFILE_ERROR'
    });
  }
});

module.exports = router;
