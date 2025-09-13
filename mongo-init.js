// MongoDB initialization script
db = db.getSiblingDB('upivot');

// Create collections
db.createCollection('users');
db.createCollection('drills');
db.createCollection('attempts');

// Create indexes
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "providers.provider": 1, "providers.providerId": 1 });

db.attempts.createIndex({ "userId": 1, "createdAt": -1 });
db.attempts.createIndex({ "drillId": 1, "createdAt": -1 });
db.attempts.createIndex({ "score": -1 });
db.attempts.createIndex({ "completedAt": -1 });

db.drills.createIndex({ "tags": 1 });
db.drills.createIndex({ "difficulty": 1 });
db.drills.createIndex({ "isActive": 1 });
db.drills.createIndex({ "createdAt": -1 });

print('Database initialized successfully!');
