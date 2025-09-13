const express = require('express');
const { z } = require('zod');
const Attempt = require('../models/Attempt');
const Drill = require('../models/Drill');

const router = express.Router();

// Validation schemas
const submitAttemptSchema = z.object({
  drillId: z.string().min(1, 'Drill ID is required'),
  answers: z.array(z.object({
    qid: z.string().min(1, 'Question ID is required'),
    text: z.string().min(1, 'Answer text is required')
  })).min(1, 'At least one answer is required'),
  timeSpent: z.number().min(0).optional()
});

const getAttemptsSchema = z.object({
  limit: z.string().transform(Number).pipe(z.number().min(1).max(50)).optional(),
  page: z.string().transform(Number).pipe(z.number().min(1)).optional(),
  drillId: z.string().optional()
});

// POST /api/attempts - Submit a drill attempt
router.post('/', async (req, res) => {
  try {
    // Validate request body
    const { drillId, answers, timeSpent = 0 } = submitAttemptSchema.parse(req.body);
    
    // Verify drill exists
    const drill = await Drill.findById(drillId);
    if (!drill) {
      return res.status(404).json({
        error: 'Drill not found',
        code: 'DRILL_NOT_FOUND'
      });
    }

    // Calculate score using drill's method
    const score = drill.calculateScore(answers);
    
    // Create attempt record
    const attempt = new Attempt({
      userId: req.user._id,
      drillId,
      answers,
      score,
      timeSpent
    });

    await attempt.save();

    // Populate drill details for response
    await attempt.populate('drill', 'title difficulty tags');

    res.status(201).json({
      attempt: {
        id: attempt._id,
        drill: {
          id: attempt.drill._id,
          title: attempt.drill.title,
          difficulty: attempt.drill.difficulty,
          tags: attempt.drill.tags
        },
        score,
        timeSpent,
        completedAt: attempt.completedAt,
        createdAt: attempt.createdAt
      }
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        error: 'Invalid request data',
        code: 'VALIDATION_ERROR',
        details: error.errors
      });
    }
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        error: 'Invalid drill ID format',
        code: 'INVALID_DRILL_ID'
      });
    }
    
    console.error('Submit attempt error:', error);
    res.status(500).json({
      error: 'Failed to submit attempt',
      code: 'SUBMIT_ATTEMPT_ERROR'
    });
  }
});

// GET /api/attempts - Get user's attempt history
router.get('/', async (req, res) => {
  try {
    // Validate query parameters
    const queryParams = getAttemptsSchema.parse(req.query);
    
    // Build filter
    const filter = { userId: req.user._id };
    if (queryParams.drillId) {
      filter.drillId = queryParams.drillId;
    }

    // Pagination
    const limit = queryParams.limit || 5;
    const page = queryParams.page || 1;
    const skip = (page - 1) * limit;

    // Execute query
    const [attempts, total] = await Promise.all([
      Attempt.find(filter)
        .populate('drill', 'title difficulty tags')
        .sort({ completedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Attempt.countDocuments(filter)
    ]);

    // Format response
    const formattedAttempts = attempts.map(attempt => ({
      id: attempt._id,
      drill: {
        id: attempt.drill._id,
        title: attempt.drill.title,
        difficulty: attempt.drill.difficulty,
        tags: attempt.drill.tags
      },
      score: attempt.score,
      timeSpent: attempt.timeSpent,
      completedAt: attempt.completedAt,
      createdAt: attempt.createdAt
    }));

    res.json({
      attempts: formattedAttempts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        error: 'Invalid query parameters',
        code: 'INVALID_QUERY',
        details: error.errors
      });
    }
    
    console.error('Get attempts error:', error);
    res.status(500).json({
      error: 'Failed to fetch attempts',
      code: 'GET_ATTEMPTS_ERROR'
    });
  }
});

// GET /api/attempts/:id - Get specific attempt details
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const attempt = await Attempt.findOne({
      _id: id,
      userId: req.user._id
    }).populate('drill', 'title difficulty tags questions').lean();
    
    if (!attempt) {
      return res.status(404).json({
        error: 'Attempt not found',
        code: 'ATTEMPT_NOT_FOUND'
      });
    }

    // Format response with detailed information
    const response = {
      id: attempt._id,
      drill: {
        id: attempt.drill._id,
        title: attempt.drill.title,
        difficulty: attempt.drill.difficulty,
        tags: attempt.drill.tags,
        questions: attempt.drill.questions.map(q => ({
          id: q.id,
          prompt: q.prompt
          // keywords omitted for security
        }))
      },
      answers: attempt.answers,
      score: attempt.score,
      timeSpent: attempt.timeSpent,
      completedAt: attempt.completedAt,
      createdAt: attempt.createdAt
    };

    res.json({ attempt: response });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        error: 'Invalid attempt ID format',
        code: 'INVALID_ATTEMPT_ID'
      });
    }
    
    console.error('Get attempt error:', error);
    res.status(500).json({
      error: 'Failed to fetch attempt',
      code: 'GET_ATTEMPT_ERROR'
    });
  }
});

// GET /api/attempts/stats/summary - Get user's attempt statistics
router.get('/stats/summary', async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get basic stats
    const [totalAttempts, avgScore, bestScore, recentAttempts] = await Promise.all([
      Attempt.countDocuments({ userId }),
      Attempt.aggregate([
        { $match: { userId } },
        { $group: { _id: null, avgScore: { $avg: '$score' } } }
      ]),
      Attempt.findOne({ userId }).sort({ score: -1 }).select('score drillId').populate('drill', 'title'),
      Attempt.find({ userId })
        .populate('drill', 'title difficulty')
        .sort({ completedAt: -1 })
        .limit(5)
        .select('score completedAt drillId')
        .lean()
    ]);

    const stats = {
      totalAttempts,
      averageScore: avgScore.length > 0 ? Math.round(avgScore[0].avgScore) : 0,
      bestScore: bestScore ? {
        score: bestScore.score,
        drill: {
          id: bestScore.drill._id,
          title: bestScore.drill.title
        }
      } : null,
      recentAttempts: recentAttempts.map(attempt => ({
        id: attempt._id,
        score: attempt.score,
        drill: {
          id: attempt.drill._id,
          title: attempt.drill.title,
          difficulty: attempt.drill.difficulty
        },
        completedAt: attempt.completedAt
      }))
    };

    res.json({ stats });
  } catch (error) {
    console.error('Get attempt stats error:', error);
    res.status(500).json({
      error: 'Failed to fetch attempt statistics',
      code: 'GET_ATTEMPT_STATS_ERROR'
    });
  }
});

module.exports = router;
