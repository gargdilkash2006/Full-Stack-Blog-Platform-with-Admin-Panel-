require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const { usersData, postsData } = require('./seedData');

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/inkspire';
    console.log(`[Seed] Connecting to MongoDB: ${mongoUri}`);
    await mongoose.connect(mongoUri);

    console.log('[Seed] Clearing existing collections...');
    await Promise.all([
      User.deleteMany({}),
      Post.deleteMany({}),
      Comment.deleteMany({})
    ]);

    console.log('[Seed] Seeding users with hashed passwords...');
    const createdUsers = [];

    for (const userData of usersData) {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(userData.password, salt);

      const user = await User.create({
        name: userData.name,
        email: userData.email.toLowerCase(),
        passwordHash,
        role: userData.role,
        bio: userData.bio,
        avatarUrl: userData.avatarUrl
      });
      createdUsers.push(user);
      console.log(`  + Created user: ${user.name} (${user.role}) - ${user.email}`);
    }

    const authorUser = createdUsers.find(u => u.role === 'author');
    const adminUser = createdUsers.find(u => u.role === 'admin');
    const readerUser = createdUsers.find(u => u.role === 'reader');

    console.log('[Seed] Seeding editorial articles...');
    const createdPosts = [];

    for (const postItem of postsData) {
      const post = await Post.create({
        ...postItem,
        authorId: authorUser._id,
        likes: postItem.status === 'published' ? [adminUser._id, readerUser._id] : []
      });
      createdPosts.push(post);
      console.log(`  + [${post.status.toUpperCase()}] "${post.title.substring(0, 45)}..." (slug: ${post.slug})`);
    }

    // Add some sample comments on the first published post
    const firstPublished = createdPosts.find(p => p.status === 'published');
    if (firstPublished) {
      console.log('[Seed] Seeding initial article comments...');
      const comment1 = await Comment.create({
        postId: firstPublished._id,
        userId: readerUser._id,
        body: 'Superb breakdown on distributed consensus! The section on partition resilience and idempotency keys is directly applicable to our team’s event streaming setup.',
        isApproved: true
      });

      await Comment.create({
        postId: firstPublished._id,
        userId: authorUser._id,
        parentId: comment1._id,
        body: 'Glad you found it useful, Maya! In our upcoming article we will also cover dead-letter queues and backpressure strategies.',
        isApproved: true
      });
      console.log('  + Added sample comments.');
    }

    console.log('\n==============================================');
    console.log('  Inkspire Database Seed Completed Successfully!');
    console.log('==============================================');
    console.log('Demo Credentials for Testing:');
    console.log('  1. Author:  author@inkspire.com / Author123!   (Role: author)');
    console.log('  2. Admin:   admin@inkspire.com  / Admin123!    (Role: admin)');
    console.log('  3. Reader:  reader@inkspire.com / Reader123!   (Role: reader)');
    console.log('==============================================\n');

    process.exit(0);
  } catch (error) {
    console.error('[Seed Error] Failed to seed database:', error);
    process.exit(1);
  }
};

seedDatabase();
