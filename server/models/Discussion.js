// models/Discussion.js
// Each discussion is a forum post/thread

const mongoose = require('mongoose');

const DiscussionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    body: {
      type: String,
      required: [true, 'Body is required'],
      minlength: [10, 'Body must be at least 10 characters'],
    },
    category: {
      type: String,
      enum: ['General', 'Technology', 'Science', 'Sports', 'Entertainment', 'Other'],
      default: 'General',
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // Reference to User collection
      required: true,
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    views: {
      type: Number,
      default: 0,
    },
    tags: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Discussion', DiscussionSchema);
