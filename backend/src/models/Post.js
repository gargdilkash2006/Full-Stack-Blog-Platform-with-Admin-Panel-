const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Post author is required'],
      index: true
    },
    title: {
      type: String,
      required: [true, 'Post title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters']
    },
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    content: {
      type: String,
      required: [true, 'Post content is required']
    },
    excerpt: {
      type: String,
      required: [true, 'Post excerpt is required'],
      trim: true,
      maxlength: [400, 'Excerpt cannot exceed 400 characters']
    },
    coverUrl: {
      type: String,
      default: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80'
    },
    categories: {
      type: [String],
      default: ['Technology'],
      index: true
    },
    tags: {
      type: [String],
      default: [],
      index: true
    },
    status: {
      type: String,
      enum: {
        values: ['draft', 'scheduled', 'published'],
        message: 'Status must be draft, scheduled, or published'
      },
      default: 'draft',
      index: true
    },
    scheduledFor: {
      type: Date,
      default: null,
      index: true
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true
    },
    publishedAt: {
      type: Date,
      default: null
    },
    views: {
      type: Number,
      default: 0
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ]
  },
  {
    timestamps: true
  }
);

// Virtual for estimated reading time based on 200 words/minute
postSchema.virtual('readingMinutes').get(function () {
  if (!this.content) return 1;
  const wordCount = this.content.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(wordCount / 200));
});

// Configure toJSON to include virtuals
postSchema.set('toJSON', { virtuals: true });
postSchema.set('toObject', { virtuals: true });

const Post = mongoose.model('Post', postSchema);
module.exports = Post;
