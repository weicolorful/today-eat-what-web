const express = require('express');
const multer = require('multer');
const path = require('path');
const sharp = require('sharp');
const fs = require('fs');
const auth = require('../middleware/auth');

const router = express.Router();

// 配置 multer 存储
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) {
      cb(null, true);
    } else {
      cb(new Error('仅支持图片文件 (jpg, png, gif, webp)'));
    }
  }
});

// 上传单张图片（压缩后返回路径）
router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ code: 400, message: '请选择图片' });
    }

    const inputPath = req.file.path;
    const outputFilename = `compressed-${req.file.filename}`;
    const outputPath = path.join(path.dirname(inputPath), outputFilename);

    // 使用 sharp 压缩图片
    await sharp(inputPath)
      .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toFile(outputPath);

    // 删除原图
    fs.unlinkSync(inputPath);

    const imageUrl = `/uploads/${outputFilename}`;
    res.json({ code: 0, data: { url: imageUrl } });
  } catch (err) {
    console.error('图片上传失败:', err);
    res.status(500).json({ code: 500, message: '上传失败' });
  }
});

// 批量上传（最多 9 张）
router.post('/batch', auth, upload.array('images', 9), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ code: 400, message: '请选择图片' });
    }

    const urls = [];
    for (const file of req.files) {
      const inputPath = file.path;
      const outputFilename = `compressed-${file.filename}`;
      const outputPath = path.join(path.dirname(inputPath), outputFilename);

      await sharp(inputPath)
        .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 80 })
        .toFile(outputPath);

      fs.unlinkSync(inputPath);
      urls.push(`/uploads/${outputFilename}`);
    }

    res.json({ code: 0, data: { urls } });
  } catch (err) {
    console.error('批量上传失败:', err);
    res.status(500).json({ code: 500, message: '上传失败' });
  }
});

module.exports = router;
