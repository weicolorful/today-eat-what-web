// seed.js - 清理乱码数据并插入正确的中文测试数据
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Post = require('./models/Post');
const Like = require('./models/Like');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('已连接 MongoDB');

  // 清理旧数据
  await Post.deleteMany({});
  await Like.deleteMany({});
  console.log('已清理旧的动态和点赞数据');

  // 查找已有用户（或创建新的）
  let user = await User.findOne({ username: 'test' });
  if (!user) {
    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    user = await User.create({
      username: 'test',
      password: await bcrypt.hash('123456', salt),
      nickname: '美食探索家'
    });
    console.log('已创建测试用户: test / 123456');
  } else {
    // 更新昵称为正确中文
    user.nickname = '美食探索家';
    await user.save();
    console.log('已更新用户昵称');
  }

  // 创建测试动态
  const now = new Date();

  const posts = await Post.create([
    {
      userId: user._id,
      userNickName: user.nickname,
      userAvatar: '',
      images: [],
      mealType: 'lunch',
      content: '今天中午吃了红烧排骨配米饭，排骨外焦里嫩，酱汁浓郁，太满足了！',
      isPublic: true,
      isCommunity: true,
      likeCount: 3,
      createdAt: new Date(now - 52 * 60 * 1000) // 52分钟前
    },
    {
      userId: user._id,
      userNickName: user.nickname,
      userAvatar: '',
      images: [],
      mealType: 'breakfast',
      content: '早起给自己做了一份牛油果吐司，加上一杯手冲咖啡，完美的早晨。',
      isPublic: true,
      isCommunity: true,
      likeCount: 5,
      createdAt: new Date(now - 3 * 60 * 60 * 1000) // 3小时前
    },
    {
      userId: user._id,
      userNickName: user.nickname,
      userAvatar: '',
      images: [],
      mealType: 'snack',
      content: '下午茶时间，来一块抹茶千层蛋糕。',
      isPublic: false,
      isCommunity: false,
      likeCount: 0,
      createdAt: new Date(now - 1.5 * 60 * 60 * 1000) // 1.5小时前
    }
  ]);

  console.log(`已创建 ${posts.length} 条测试动态`);
  console.log('---');
  console.log('测试账号: test');
  console.log('测试密码: 123456');
  console.log('---');
  console.log('完成！');

  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('种子脚本失败:', err);
  process.exit(1);
});
