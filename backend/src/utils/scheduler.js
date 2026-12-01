const Post = require('../models/Post');

/**
 * Checks for any scheduled posts whose scheduledFor date has arrived
 * and transitions them to 'published'.
 */
const checkScheduledPosts = async () => {
  try {
    const now = new Date();
    const scheduledPosts = await Post.find({
      status: 'scheduled',
      scheduledFor: { $lte: now }
    });

    if (scheduledPosts.length > 0) {
      for (const post of scheduledPosts) {
        post.status = 'published';
        post.publishedAt = now;
        await post.save();
        console.log(`[Scheduler] Auto-published article: "${post.title}" (${post.slug})`);
      }
    }
  } catch (error) {
    console.error('[Scheduler Error] Failed checking scheduled posts:', error.message);
  }
};

/**
 * Initializes the background scheduler (runs check every 30 seconds)
 */
const initScheduler = () => {
  // Run on startup
  checkScheduledPosts();
  // Check every 30 seconds
  const interval = setInterval(checkScheduledPosts, 30 * 1000);
  return interval;
};

module.exports = {
  checkScheduledPosts,
  initScheduler
};
