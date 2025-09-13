const mongoose = require('mongoose');
const Drill = require('../models/Drill');
require('dotenv').config();

const sampleDrills = [
  {
    title: "JavaScript Fundamentals",
    difficulty: "beginner",
    tags: ["javascript", "programming", "basics"],
    description: "Test your knowledge of JavaScript basics including variables, functions, and data types.",
    timeLimit: 15,
    questions: [
      {
        id: "js-1",
        prompt: "What is the difference between let, const, and var in JavaScript?",
        keywords: ["scope", "hoisting", "block", "function", "reassignment", "immutable"]
      },
      {
        id: "js-2", 
        prompt: "Explain the concept of closures in JavaScript with an example.",
        keywords: ["closure", "lexical", "scope", "function", "outer", "inner", "access"]
      },
      {
        id: "js-3",
        prompt: "What are the different ways to create objects in JavaScript?",
        keywords: ["object", "literal", "constructor", "class", "factory", "prototype"]
      },
      {
        id: "js-4",
        prompt: "Explain the difference between == and === operators.",
        keywords: ["equality", "strict", "type", "coercion", "comparison", "loose"]
      },
      {
        id: "js-5",
        prompt: "What is the event loop in JavaScript and how does it work?",
        keywords: ["event", "loop", "call", "stack", "queue", "asynchronous", "non-blocking"]
      }
    ]
  },
  {
    title: "React Component Lifecycle",
    difficulty: "intermediate", 
    tags: ["react", "components", "lifecycle", "hooks"],
    description: "Test your understanding of React component lifecycle methods and hooks.",
    timeLimit: 20,
    questions: [
      {
        id: "react-1",
        prompt: "What are the main lifecycle methods in React class components?",
        keywords: ["componentDidMount", "componentDidUpdate", "componentWillUnmount", "render", "constructor"]
      },
      {
        id: "react-2",
        prompt: "Explain the useEffect hook and its dependency array.",
        keywords: ["useEffect", "dependency", "array", "cleanup", "side", "effects"]
      },
      {
        id: "react-3", 
        prompt: "What is the difference between controlled and uncontrolled components?",
        keywords: ["controlled", "uncontrolled", "state", "props", "form", "input"]
      },
      {
        id: "react-4",
        prompt: "How do you optimize React performance?",
        keywords: ["memo", "useMemo", "useCallback", "virtual", "dom", "reconciliation"]
      },
      {
        id: "react-5",
        prompt: "What is the purpose of keys in React lists?",
        keywords: ["key", "list", "reconciliation", "unique", "identity", "performance"]
      }
    ]
  },
  {
    title: "System Design Basics",
    difficulty: "advanced",
    tags: ["system-design", "architecture", "scalability", "distributed"],
    description: "Test your knowledge of system design principles and distributed systems.",
    timeLimit: 30,
    questions: [
      {
        id: "sys-1",
        prompt: "Explain the CAP theorem and its implications for distributed systems.",
        keywords: ["consistency", "availability", "partition", "tolerance", "trade-offs"]
      },
      {
        id: "sys-2",
        prompt: "What are the different types of load balancing algorithms?",
        keywords: ["round", "robin", "least", "connections", "weighted", "hash"]
      },
      {
        id: "sys-3",
        prompt: "How would you design a URL shortener like bit.ly?",
        keywords: ["hash", "base62", "database", "cache", "scalability", "unique"]
      },
      {
        id: "sys-4", 
        prompt: "What is database sharding and when would you use it?",
        keywords: ["sharding", "horizontal", "partitioning", "scalability", "distribution"]
      },
      {
        id: "sys-5",
        prompt: "Explain microservices architecture and its benefits/challenges.",
        keywords: ["microservices", "monolith", "decomposition", "communication", "deployment"]
      }
    ]
  },
  {
    title: "Data Structures & Algorithms",
    difficulty: "intermediate",
    tags: ["algorithms", "data-structures", "complexity", "programming"],
    description: "Test your knowledge of common data structures and algorithmic complexity.",
    timeLimit: 25,
    questions: [
      {
        id: "ds-1",
        prompt: "What is the time complexity of binary search and why?",
        keywords: ["logarithmic", "O(log", "n)", "divide", "conquer", "sorted"]
      },
      {
        id: "ds-2",
        prompt: "Explain the difference between a stack and a queue with use cases.",
        keywords: ["LIFO", "FIFO", "push", "pop", "enqueue", "dequeue"]
      },
      {
        id: "ds-3",
        prompt: "What is a hash table and how does it achieve O(1) average lookup?",
        keywords: ["hash", "function", "collision", "bucket", "array", "index"]
      },
      {
        id: "ds-4",
        prompt: "Compare and contrast merge sort vs quick sort.",
        keywords: ["stable", "in-place", "pivot", "divide", "conquer", "worst-case"]
      },
      {
        id: "ds-5",
        prompt: "What is a binary tree and what are its common operations?",
        keywords: ["node", "left", "right", "traversal", "insert", "delete", "search"]
      }
    ]
  },
  {
    title: "Database Design & SQL",
    difficulty: "intermediate", 
    tags: ["database", "sql", "normalization", "indexing"],
    description: "Test your knowledge of database design principles and SQL optimization.",
    timeLimit: 20,
    questions: [
      {
        id: "db-1",
        prompt: "Explain database normalization and its different forms.",
        keywords: ["1NF", "2NF", "3NF", "BCNF", "redundancy", "anomalies"]
      },
      {
        id: "db-2",
        prompt: "What are database indexes and when should you use them?",
        keywords: ["index", "B-tree", "performance", "lookup", "storage", "overhead"]
      },
      {
        id: "db-3",
        prompt: "Explain the difference between INNER JOIN, LEFT JOIN, and RIGHT JOIN.",
        keywords: ["inner", "left", "right", "outer", "matching", "null"]
      },
      {
        id: "db-4",
        prompt: "What is ACID in database transactions?",
        keywords: ["atomicity", "consistency", "isolation", "durability", "transaction"]
      },
      {
        id: "db-5",
        prompt: "How would you optimize a slow SQL query?",
        keywords: ["EXPLAIN", "index", "WHERE", "JOIN", "subquery", "profiling"]
      }
    ]
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/upivot');
    console.log('✅ Connected to MongoDB');

    // Clear existing drills
    await Drill.deleteMany({});
    console.log('🗑️  Cleared existing drills');

    // Insert sample drills
    const drills = await Drill.insertMany(sampleDrills);
    console.log(`🌱 Seeded ${drills.length} drills`);

    // Display seeded drills
    console.log('\n📋 Seeded Drills:');
    drills.forEach(drill => {
      console.log(`  - ${drill.title} (${drill.difficulty}) - ${drill.questions.length} questions`);
    });

    console.log('\n✅ Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, sampleDrills };
