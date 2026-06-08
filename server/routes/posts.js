const express = require('express');
const Post = require('../models/Post');
const Like = require('../models/Like');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// 创建动态
router.post('/', auth, async (req, res) => {
  try {
    const { images, mealType, content, isPublic } = req.body;

    if (!mealType) {
      return res.status(400).json({ code: 400, message: '请选择餐次' });
    }

    const user = await User.findById(req.user.userId);

    const post = await Post.create({
      userId: req.user.userId,
      userNickName: user.nickname || user.username,
      userAvatar: user.avatarUrl || '',
      images: images || [],
      mealType,
      content: (content || '').slice(0, 200),
      isPublic: !!isPublic,
      isCommunity: !!isPublic,
      likeCount: 0
    });

    res.json({ code: 0, data: post });
  } catch (err) {
    console.error('创建动态失败:', err);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
});

// 获取动态详情
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ code: 404, message: '动态不存在' });
    }

    let isLiked = false;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
        const like = await Like.findOne({ userId: decoded.userId, postId: post._id });
        isLiked = !!like;
      } catch (e) { /* 未登录或 token 无效，忽略 */ }
    }

    res.json({
      code: 0,
      data: { ...post.toObject(), isLiked }
    });
  } catch (err) {
    console.error('获取动态详情失败:', err);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
});

// 删除动态
router.delete('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ code: 404, message: '动态不存在' });
    }

    if (post.userId.toString() !== req.user.userId) {
      return res.status(403).json({ code: 403, message: '无权删除' });
    }

    // 删除关联的点赞记录
    await Like.deleteMany({ postId: post._id });
    await Post.findByIdAndDelete(post._id);

    res.json({ code: 0, message: '删除成功' });
  } catch (err) {
    console.error('删除动态失败:', err);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
});

// 点赞 / 取消点赞
router.post('/:id/like', auth, async (req, res) => {
  try {
    const postId = req.params.id;
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ code: 404, message: '动态不存在' });
    }

    const existingLike = await Like.findOne({
      userId: req.user.userId,
      postId
    });

    if (existingLike) {
      // 取消点赞
      await Like.findByIdAndDelete(existingLike._id);
      await Post.findByIdAndUpdate(postId, { $inc: { likeCount: -1 } });
      res.json({ code: 0, data: { isLiked: false, likeCount: Math.max(0, post.likeCount - 1) } });
    } else {
      // 点赞
      await Like.create({ userId: req.user.userId, postId });
      await Post.findByIdAndUpdate(postId, { $inc: { likeCount: 1 } });
      res.json({ code: 0, data: { isLiked: true, likeCount: post.likeCount + 1 } } );
    }
  } catch (err) {
    console.error('点赞操作失败:', err);
    res.status(500).json({ code: 500, message: '服务器错误' });
  }
});

module.exports = router;
