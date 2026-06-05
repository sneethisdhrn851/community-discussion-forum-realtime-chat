// controllers/discussionController.js
// CRUD operations for forum discussions

const Discussion = require('../models/Discussion');
const Comment = require('../models/Comment');

// @route   GET /api/discussions
// @access  Public
const getDiscussions = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 10 } = req.query;

    let query = {};

    // Filter by category if provided
    if (category && category !== 'All') {
      query.category = category;
    }

    // Search by title or body
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { body: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;

    const discussions = await Discussion.find(query)
      .populate('author', 'username email') // Populate author details
      .sort({ createdAt: -1 }) // Newest first
      .skip(skip)
      .limit(Number(limit));

    const total = await Discussion.countDocuments(query);

    res.json({
      discussions,
      totalPages: Math.ceil(total / limit),
      currentPage: Number(page),
      total,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching discussions' });
  }
};

// @route   GET /api/discussions/:id
// @access  Public
const getDiscussionById = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id)
      .populate('author', 'username email');

    if (!discussion) {
      return res.status(404).json({ message: 'Discussion not found' });
    }

    // Increment view count
    discussion.views += 1;
    await discussion.save();

    res.json(discussion);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching discussion' });
  }
};

// @route   POST /api/discussions
// @access  Private
const createDiscussion = async (req, res) => {
  try {
    const { title, body, category, tags } = req.body;

    if (!title || !body) {
      return res.status(400).json({ message: 'Title and body are required' });
    }

    const discussion = await Discussion.create({
      title,
      body,
      category: category || 'General',
      tags: tags || [],
      author: req.user._id, // From JWT middleware
    });

    // Populate author before sending back
    await discussion.populate('author', 'username email');

    res.status(201).json(discussion);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error creating discussion' });
  }
};

// @route   PUT /api/discussions/:id
// @access  Private (only author)
const updateDiscussion = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) return res.status(404).json({ message: 'Discussion not found' });

    // Only allow the author to update
    if (discussion.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this discussion' });
    }

    const { title, body, category, tags } = req.body;

    discussion.title    = title    || discussion.title;
    discussion.body     = body     || discussion.body;
    discussion.category = category || discussion.category;
    discussion.tags     = tags     || discussion.tags;

    const updated = await discussion.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating discussion' });
  }
};

// @route   DELETE /api/discussions/:id
// @access  Private (only author)
const deleteDiscussion = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) return res.status(404).json({ message: 'Discussion not found' });

    if (discussion.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this discussion' });
    }

    // Also delete all comments for this discussion
    await Comment.deleteMany({ discussion: req.params.id });
    await discussion.deleteOne();

    res.json({ message: 'Discussion and its comments deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting discussion' });
  }
};

// @route   POST /api/discussions/:id/like
// @access  Private
const toggleLike = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);
    if (!discussion) return res.status(404).json({ message: 'Not found' });

    const userId = req.user._id;
    const isLiked = discussion.likes.includes(userId);

    if (isLiked) {
      // Unlike
      discussion.likes = discussion.likes.filter(id => id.toString() !== userId.toString());
    } else {
      // Like
      discussion.likes.push(userId);
    }

    await discussion.save();
    res.json({ likes: discussion.likes.length, isLiked: !isLiked });
  } catch (error) {
    res.status(500).json({ message: 'Error toggling like' });
  }
};

module.exports = {
  getDiscussions,
  getDiscussionById,
  createDiscussion,
  updateDiscussion,
  deleteDiscussion,
  toggleLike,
};
