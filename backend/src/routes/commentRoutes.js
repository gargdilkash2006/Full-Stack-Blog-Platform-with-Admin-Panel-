const express = require('express');
const router = express.Router();

const {
  getCommentsByPost,
  addComment,
  deleteComment
} = require('../controllers/commentController');

const { requireAuth } = require('../middleware/auth');

// Get comments for a post
router.get('/posts/:id/comments', getCommentsByPost);

// Add a comment (authenticated user)
router.post('/comments', requireAuth, addComment);

// Delete a comment (author of comment or admin)
router.delete('/comments/:id', requireAuth, deleteComment);

module.exports = router;
