const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Tạo thư mục uploads nếu chưa có
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Phục vụ file ảnh tĩnh
app.use('/uploads', express.static(uploadsDir));

// Routes
const sanphamRoutes = require('./routes/sanpham');
app.use('/api/sanpham', sanphamRoutes);

// Route mặc định
app.get('/', (req, res) => {
  res.json({ message: 'API Quản Lý Sản Phẩm - Server đang chạy!' });
});

// Kết nối MongoDB và khởi động server
const MONGO_URI = 'mongodb://localhost:27017/quanlysanpham';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('✅ Kết nối MongoDB thành công!');
    console.log(`📦 Database: quanlysanpham`);

    app.listen(PORT, () => {
      console.log(`🚀 Server đang chạy tại: http://localhost:${PORT}`);
      console.log(`📡 API endpoint: http://localhost:${PORT}/api/sanpham`);
    });
  })
  .catch((err) => {
    console.error('❌ Lỗi kết nối MongoDB:', err.message);
    console.log('💡 Hãy chắc chắn MongoDB đã được cài và đang chạy!');
    process.exit(1);
  });
