const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  qid: {
    type: String,
    required: true
  },
  text: {
    type: String,
    required: true,
    trim: true
  }
});

const attemptSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  drillId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Drill',
    required: true
  },
  answers: [answerSchema],
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  timeSpent: {
    type: Number, // in seconds
    default: 0
  },
  completedAt: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
attemptSchema.index({ userId: 1, createdAt: -1 });
attemptSchema.index({ drillId: 1, createdAt: -1 });
attemptSchema.index({ score: -1 });
attemptSchema.index({ completedAt: -1 });

// Virtual for drill details (populated)
attemptSchema.virtual('drill', {
  ref: 'Drill',
  localField: 'drillId',
  foreignField: '_id',
  justOne: true
});

// Ensure virtual fields are serialized
attemptSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Attempt', attemptSchema);
