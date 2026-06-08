const express = require('express');
const User = require('../models/User');
const Post = require('../models/Post');
const Like = require('../models/Like');
const auth = require('../middleware/auth');

const router = express.Router();

// 更新用户资料（具体路径放前面，避免被 /:id 截获）
router.put('/profile', auth, async (req, res) => {
  try {
    const { nickname, avatarUrl } = req.body;
    const updates = {};
    if (nickname !== undefined) updates.nickname = nickname;
    if (avatarUrl !== undefined) updates.avatarUrl = avatarUrl;

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { $set: updates },
      { new: true }
    ).select('-password');

    res.json({
      code: 0,
      data: {
        _id: user._id,
        username: user.username,
        nickname: user.nickname,
        avatarUrl: user.avatarUrl
      }
    });
  } catch (err) {
    console.error('更新资料失败:', err);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
});

// 获取用户信息（参数路由放后面，避免截获具体路径）
router.get('/:id', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ code: 400, message: '无效的用户 ID' });
    }

    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ code: 404, message: '用户不存在' });
    }

    // 统计数据
    const totalPosts = await Post.countDocuments({ userId: user._id });
    const publicPosts = await Post.countDocuments({ userId: user._id, isPublic: true });

    const recordDaysResult = await Post.aggregate([
      { $match: { userId: user._id } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } } } },
      { $count: 'count' }
    ]);
    const recordDays = recordDaysResult.length > 0 ? recordDaysResult[0].count : 0;

    const likeResult = await Post.aggregate([
      { $match: { userId: user._id } },
      { $group: { _id: null, totalLikes: { $sum: '$likeCount' } } }
    ]);
    const totalLikes = likeResult.length > 0 ? likeResult[0].totalLikes : 0;

    res.json({
      code: 0,
      data: {
        _id: user._id,
        username: user.username,
        nickname: user.nickname,
        avatarUrl: user.avatarUrl,
        stats: { totalPosts, publicPosts, recordDays, totalLikes }
      }
    });
  } catch (err) {
    console.error('获取用户信息失败:', err);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
});

// 获取我的所有动态
router.get('/:id/posts', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || 20;

    const posts = await Post.find({ userId: req.params.id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize);

    const total = await Post.countDocuments({ userId: req.params.id });

    // 检查当前用户是否点赞了每条动态
    const postIds = posts.map(p => p._id);
    const likes = await Like.find({ userId: req.user.userId, postId: { $in: postIds } });
    const likedSet = new Set(likes.map(l => l.postId.toString()));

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
    console.error('获取我的动态失败:', err);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
});

module.exports = router;
