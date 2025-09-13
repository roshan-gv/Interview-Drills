const express = require('express');
const { z } = require('zod');
const Drill = require('../models/Drill');

const router = express.Router();

// In-memory cache for drills (60 seconds TTL)
let drillsCache = {
  data: null,
  timestamp: null,
  ttl: 60 * 1000 // 60 seconds
};

// Cache middleware
const getCachedDrills = () => {
  const now = Date.now();
  if (drillsCache.data && drillsCache.timestamp && (now - drillsCache.timestamp) < drillsCache.ttl) {
    return drillsCache.data;
  }
  return null;
};

const setCachedDrills = (data) => {
  drillsCache.data = data;
  drillsCache.timestamp = Date.now();
};

// Validation schemas
const drillQuerySchema = z.object({
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  tags: z.string().optional(),
  limit: z.string().transform(Number).pipe(z.number().min(1).max(50)).optional(),
  page: z.string().transform(Number).pipe(z.number().min(1)).optional()
});

// GET /api/drills - List all drills with optional filtering
router.get('/', async (req, res) => {
  try {
    // Validate query parameters
    const queryParams = drillQuerySchema.parse(req.query);
    
    // Check cache first
    const cachedData = getCachedDrills();
    if (cachedData && !queryParams.difficulty && !queryParams.tags) {
      return res.json(cachedData);
    }

    // Build filter
    const filter = { isActive: true };
    if (queryParams.difficulty) {
      filter.difficulty = queryParams.difficulty;
    }
    if (queryParams.tags) {
      filter.tags = { $in: queryParams.tags.split(',').map(tag => tag.trim().toLowerCase()) };
    }

    // Pagination
    const limit = queryParams.limit || 20;
    const page = queryParams.page || 1;
    const skip = (page - 1) * limit;

    // Execute query
    const [drills, total] = await Promise.all([
      Drill.find(filter)
        .select('title difficulty tags description timeLimit createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Drill.countDocuments(filter)
    ]);

    const response = {
      drills,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };

    // Cache the response if no filters applied
    if (!queryParams.difficulty && !queryParams.tags) {
      setCachedDrills(response);
    }

    res.json(response);
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        error: 'Invalid query parameters',
        code: 'INVALID_QUERY',
        details: error.errors
      });
    }
    
    console.error('Get drills error:', error);
    res.status(500).json({
      error: 'Failed to fetch drills',
      code: 'GET_DRILLS_ERROR'
    });
  }
});

// GET /api/drills/:id - Get drill details
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const drill = await Drill.findOne({ 
      _id: id, 
      isActive: true 
    }).lean();
    
    if (!drill) {
      return res.status(404).json({
        error: 'Drill not found',
        code: 'DRILL_NOT_FOUND'
      });
    }

    // Remove keywords from response for security
    const sanitizedDrill = {
      ...drill,
      questions: drill.questions.map(q => ({
        id: q.id,
        prompt: q.prompt
        // keywords are intentionally omitted
      }))
    };

    res.json({ drill: sanitizedDrill });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        error: 'Invalid drill ID format',
        code: 'INVALID_DRILL_ID'
      });
    }
    
    console.error('Get drill error:', error);
    res.status(500).json({
      error: 'Failed to fetch drill',
      code: 'GET_DRILL_ERROR'
    });
  }
});

// GET /api/drills/:id/questions - Get drill questions (for scoring)
router.get('/:id/questions', async (req, res) => {
  try {
    const { id } = req.params;
    
    const drill = await Drill.findOne({ 
      _id: id, 
      isActive: true 
    }).select('questions').lean();
    
    if (!drill) {
      return res.status(404).json({
        error: 'Drill not found',
        code: 'DRILL_NOT_FOUND'
      });
    }

    res.json({ questions: drill.questions });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        error: 'Invalid drill ID format',
        code: 'INVALID_DRILL_ID'
      });
    }
    
    console.error('Get drill questions error:', error);
    res.status(500).json({
      error: 'Failed to fetch drill questions',
      code: 'GET_DRILL_QUESTIONS_ERROR'
    });
  }
});

// Clear cache endpoint (for development)
if (process.env.NODE_ENV === 'development') {
  router.post('/clear-cache', (req, res) => {
    drillsCache.data = null;
    drillsCache.timestamp = null;
    res.json({ message: 'Cache cleared successfully' });
  });
}

module.exports = router;
