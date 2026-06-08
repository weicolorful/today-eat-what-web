const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userNickName: { type: String, default: '' },
  userAvatar: { type: String, default: '' },
  images: { type: [String], default: [] },
  mealType: { type: String, enum: ['breakfast', 'lunch', 'dinner', 'snack'], required: true },
  content: { type: String, default: '', maxlength: 200 },
  isPublic: { type: Boolean, default: false },
  isCommunity: { type: Boolean, default: false },
  likeCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

// 复合索引：社区动态按时间倒序
postSchema.index({ isCommunity: 1, createdAt: -1 });
// 用户动态索引
postSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Post', postSchema);
