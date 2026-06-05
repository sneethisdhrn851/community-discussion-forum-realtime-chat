// controllers/commentController.js
// Add, get, and delete comments on discussions

const Comment = require('../models/Comment');
const Discussion = require('../models/Discussion');

// @route   GET /api/comments/:discussionId
// @access  Public
const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ discussion: req.params.discussionId })
      .populate('author', 'username')
      .sort({ createdAt: 1 }); // Oldest first for threaded display

    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching comments' });
  }
};

// @route   POST /api/comments/:discussionId
// @access  Private
const addComment = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) return res.status(400).json({ message: 'Comment text is required' });

    const discussion = await Discussion.findById(req.params.discussionId);
    if (!discussion) return res.status(404).json({ message: 'Discussion not found' });

    const comment = await Comment.create({
      text,
      author: req.user._id,
      discussion: req.params.discussionId,
    });

    await comment.populate('author', 'username');

    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ message: 'Error adding comment' });
  }
};

// @route   DELETE /api/comments/:commentId
// @access  Private (only comment author)
const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await comment.deleteOne();
    res.json({ message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting comment' });
  }
};

module.exports = { getComments, addComment, deleteComment };
