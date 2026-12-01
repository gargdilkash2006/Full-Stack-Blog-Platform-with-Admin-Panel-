const { body } = require('express-validator');

const createPostValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Article title is required')
    .isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
  body('content')
    .notEmpty().withMessage('Article markdown content cannot be empty'),
  body('excerpt')
    .trim()
    .notEmpty().withMessage('A brief article excerpt or summary is required')
    .isLength({ max: 400 }).withMessage('Excerpt cannot exceed 400 characters'),
  body('status')
    .optional()
    .isIn(['draft', 'scheduled', 'published']).withMessage('Status must be draft, scheduled, or published'),
  body('categories')
    .optional()
    .custom(val => {
      if (typeof val === 'string' && val.trim().length === 0) {
        throw new Error('Categories cannot be empty');
      }
      return true;
    })
];

const updatePostValidator = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
  body('content')
    .optional()
    .notEmpty().withMessage('Content cannot be empty'),
  body('excerpt')
    .optional()
    .trim()
    .isLength({ max: 400 }).withMessage('Excerpt cannot exceed 400 characters'),
  body('status')
    .optional()
    .isIn(['draft', 'scheduled', 'published']).withMessage('Status must be draft, scheduled, or published')
];

module.exports = {
  createPostValidator,
  updatePostValidator
};
