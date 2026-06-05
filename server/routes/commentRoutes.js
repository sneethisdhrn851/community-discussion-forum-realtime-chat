// routes/commentRoutes.js

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getComments, addComment, deleteComment } = require('../controllers/commentController');

router.get('/:discussionId',    getComments);              // GET    /api/comments/:discussionId
router.post('/:discussionId',   protect, addComment);      // POST   /api/comments/:discussionId
router.delete('/:commentId',    protect, deleteComment);   // DELETE /api/comments/:commentId

module.exports = router;
