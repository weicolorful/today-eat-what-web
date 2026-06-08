const express = require('express');
const Post = require('../models/Post');
const Like = require('../models/Like');
const auth = require('../middleware/auth');

const router = express.Router();

// 获取社区当日动态
router.get('/', async (req, res) => {
  try {
    const sort = req.query.sort || 'latest'; // latest | hot
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || 20;

    // 只查询今天的社区动态
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const query = {
      isCommunity: true,
      isPublic: true,
      createdAt: { $gte: todayStart }
    };

    let sortOption;
    if (sort === 'hot') {
      sortOption = { likeCount: -1, createdAt: -1 };
    } else {
      sortOption = { createdAt: -1 };
    }

    const posts = await Post.find(query)
      .sort(sortOption)
      .skip((page - 1) * pageSize)
      .limit(pageSize);

    const total = await Post.countDocuments(query);

    // 检查当前用户是否点赞
    let likedSet = new Set();
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
        const postIds = posts.map(p => p._id);
        const likes = await Like.find({ userId: decoded.userId, postId: { $in: postIds } });
        likedSet = new Set(likes.map(l => l.postId.toString()));
      } catch (e) { /* 忽略 */ }
    }

    const formattedPosts = posts.map(post => ({
      ...post.toObject(),
      isLiked: likedSet.has(post._id.toString())
    }));

    res.json({
      code: 0,
      data: {
        posts: formattedPosts,
        total,
        page,
        pageSize
      }
    });
  } catch (err) {
    console.error('获取社区动态失败:', err);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
});

module.exports = router;
