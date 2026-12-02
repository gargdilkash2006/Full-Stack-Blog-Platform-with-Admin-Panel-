const express = require('express');
const router = express.Router();
const {
  getCommentsByPost,
  addComment,
  deleteComment
} = require('../controllers/commentController');
const { requireAuth } = require('../middleware/auth');
router.get('/posts/:id/comments', getCommentsByPost);
router.post('/comments', requireAuth, addComment);
router.delete('/comments/:id', requireAuth, deleteComment);
module.exports = router;
