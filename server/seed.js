// server/seed.js
// Run this once to populate your database with sample data
// Command: node seed.js

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Discussion = require('./models/Discussion');
const Comment = require('./models/Comment');
const Message = require('./models/Message');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Discussion.deleteMany({}),
      Comment.deleteMany({}),
      Message.deleteMany({}),
    ]);
    console.log('🗑  Cleared existing data');

    // Create sample users
    const users = await User.insertMany([
      { username: 'alice', email: 'alice@test.com', password: await bcrypt.hash('123456', 10) },
      { username: 'bob', email: 'bob@test.com', password: await bcrypt.hash('123456', 10) },
      { username: 'charlie', email: 'charlie@test.com', password: await bcrypt.hash('123456', 10) },
      { username: 'demo', email: 'test@test.com', password: await bcrypt.hash('123456', 10) },
    ]);
    console.log('👤 Created users');

    // Create sample discussions
    const discussions = await Discussion.insertMany([
      {
        title: 'Getting Started with React.js — Tips for Beginners',
        body: 'I started learning React last month and wanted to share some tips. First, make sure you understand JavaScript fundamentals before diving in. Then focus on components, props, and state. The React docs are excellent!',
        category: 'Technology',
        author: users[0]._id,
        tags: ['react', 'javascript', 'beginner'],
        views: 42,
      },
      {
        title: 'Best Resources for Learning Node.js in 2024',
        body: 'After trying many courses, here are my top picks: 1) The official Node.js documentation 2) Traversy Media on YouTube 3) NodeSchool.io for interactive learning.',
        category: 'Technology',
        author: users[1]._id,
        tags: ['nodejs', 'backend', 'learning'],
        views: 28,
      },
      {
        title: 'How do you stay motivated while learning to code?',
        body: 'I have been learning to code for 3 months and sometimes feel overwhelmed. Any tips on staying motivated? What works for you?',
        category: 'General',
        author: users[2]._id,
        tags: ['motivation', 'coding'],
        views: 87,
      },
      {
        title: 'MongoDB vs PostgreSQL — When to use which?',
        body: 'I keep going back and forth on this decision. MongoDB gives flexibility but PostgreSQL gives strong consistency. How do you decide which to use for a project?',
        category: 'Technology',
        author: users[3]._id,
        tags: ['mongodb', 'sql', 'database'],
        views: 55,
      },
      {
        title: 'Explain Socket.IO like I am five',
        body: 'I understand HTTP request-response but cannot wrap my head around WebSockets and Socket.IO. Can someone give a simple, clear explanation?',
        category: 'Technology',
        author: users[0]._id,
        tags: ['socketio', 'websockets', 'realtime'],
        views: 120,
      },
    ]);
    console.log('💬 Created discussions');

    // Create sample comments
    await Comment.insertMany([
      {
        text: 'Great tips! I would also add: build something real as soon as possible, even if it is small.',
        author: users[1]._id,
        discussion: discussions[0]._id,
      },
      {
        text: 'Totally agree about the docs. I wish I had read them from the start instead of random tutorials.',
        author: users[2]._id,
        discussion: discussions[0]._id,
      },
      {
        text: 'For Node.js, I highly recommend the "Node.js design patterns" book once you get past basics.',
        author: users[0]._id,
        discussion: discussions[1]._id,
      },
      {
        text: 'Building small projects daily really helps with motivation. Even 30 minutes counts!',
        author: users[3]._id,
        discussion: discussions[2]._id,
      },
      {
        text: 'Think of Socket.IO like a phone call — both sides can speak at any time, unlike HTTP which is like sending letters.',
        author: users[1]._id,
        discussion: discussions[4]._id,
      },
    ]);
    console.log('💭 Created comments');

    // Create sample chat messages
    await Message.insertMany([
      { text: 'Hey everyone! 👋', sender: users[0]._id, room: discussions[0]._id.toString() },
      { text: 'Great discussion topic!', sender: users[1]._id, room: discussions[0]._id.toString() },
      { text: 'I have a question about hooks', sender: users[2]._id, room: discussions[0]._id.toString() },
      { text: 'Ask away!', sender: users[0]._id, room: discussions[0]._id.toString() },
    ]);
    console.log('📨 Created chat messages');

    console.log('\n✅ Seed complete!');
    console.log('Demo login: test@test.com / 123456');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
};

seed();
