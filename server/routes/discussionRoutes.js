// routes/discussionRoutes.js

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getDiscussions,
  getDiscussionById,
  createDiscussion,
  updateDiscussion,
  deleteDiscussion,
  toggleLike,
} = require('../controllers/discussionController');

router.get('/',         getDiscussions);           // GET  /api/discussions
router.get('/:id',      getDiscussionById);        // GET  /api/discussions/:id
router.post('/',        protect, createDiscussion); // POST /api/discussions
router.put('/:id',      protect, updateDiscussion); // PUT  /api/discussions/:id
router.delete('/:id',   protect, deleteDiscussion); // DELETE /api/discussions/:id
router.post('/:id/like',protect, toggleLike);       // POST /api/discussions/:id/like

module.exports = router;
