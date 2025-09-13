const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true
  },
  prompt: {
    type: String,
    required: true,
    trim: true
  },
  keywords: [{
    type: String,
    required: true,
    trim: true,
    lowercase: true
  }]
});

const drillSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    required: true,
    default: 'beginner'
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  questions: [questionSchema],
  description: {
    type: String,
    trim: true,
    default: ''
  },
  timeLimit: {
    type: Number, // in minutes
    default: 30
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
drillSchema.index({ tags: 1 });
drillSchema.index({ difficulty: 1 });
drillSchema.index({ isActive: 1 });
drillSchema.index({ createdAt: -1 });

// Instance method to calculate score
drillSchema.methods.calculateScore = function(answers) {
  if (!answers || answers.length === 0) return 0;
  
  let totalKeywords = 0;
  let matchedKeywords = 0;
  
  this.questions.forEach(question => {
    const answer = answers.find(a => a.qid === question.id);
    if (!answer || !answer.text) return;
    
    const answerText = answer.text.toLowerCase();
    totalKeywords += question.keywords.length;
    
    question.keywords.forEach(keyword => {
      if (answerText.includes(keyword.toLowerCase())) {
        matchedKeywords++;
      }
    });
  });
  
  return totalKeywords > 0 ? Math.round((matchedKeywords / totalKeywords) * 100) : 0;
};

module.exports = mongoose.model('Drill', drillSchema);
