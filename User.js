const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  picture: {
    type: String,
    default: null
  },
  providers: [{
    provider: {
      type: String,
      enum: ['google', 'linkedin'],
      required: true
    },
    providerId: {
      type: String,
      required: true
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastLoginAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ 'providers.provider': 1, 'providers.providerId': 1 });

// Static method to find or create user from OAuth profile
userSchema.statics.findOrCreateFromOAuth = async function(profile) {
  const { provider, id, emails, displayName, photos } = profile;
  
  // Find existing user by provider
  let user = await this.findOne({
    'providers.provider': provider,
    'providers.providerId': id
  });

  if (user) {
    // Update last login
    user.lastLoginAt = new Date();
    await user.save();
    return user;
  }

  // Find by email if exists
  const email = emails && emails[0] ? emails[0].value : null;
  if (email) {
    user = await this.findOne({ email });
    if (user) {
      // Add new provider to existing user
      user.providers.push({ provider, providerId: id });
      user.lastLoginAt = new Date();
      await user.save();
      return user;
    }
  }

  // Create new user
  user = new this({
    email: email || `${id}@${provider}.oauth`,
    name: displayName || 'Anonymous User',
    picture: photos && photos[0] ? photos[0].value : null,
    providers: [{ provider, providerId: id }],
    lastLoginAt: new Date()
  });

  await user.save();
  return user;
};

module.exports = mongoose.model('User', userSchema);
