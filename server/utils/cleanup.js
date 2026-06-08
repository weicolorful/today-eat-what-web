const Post = require('../models/Post');

/**
 * 每日清理：将前一天的社区公开动态设为私密（次日清零）
 * 保留动态数据，仅将 isCommunity 和 isPublic 设为 false
 */
async function cleanupDaily() {
  try {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(23, 59, 59, 999);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const result = await Post.updateMany(
      {
        isCommunity: true,
        isPublic: true,
        createdAt: { $lt: today }
      },
      {
        $set: { isCommunity: false, isPublic: false }
      }
    );

    console.log(`[清理完成] ${new Date().toLocaleString()} - 已将 ${result.modifiedCount} 条昨日社区动态设为私密`);
  } catch (err) {
    console.error('[清理失败]', err);
  }
}

module.exports = cleanupDaily;
