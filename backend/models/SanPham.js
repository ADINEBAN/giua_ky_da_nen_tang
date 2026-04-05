const mongoose = require('mongoose');

const sanPhamSchema = new mongoose.Schema({
  idsanpham: {
    type: String,
    unique: true,
    required: true,
  },
  tensp: {
    type: String,
    required: [true, 'Tên sản phẩm là bắt buộc'],
  },
  loaisp: {
    type: String,
    required: [true, 'Loại sản phẩm là bắt buộc'],
  },
  gia: {
    type: Number,
    required: [true, 'Giá sản phẩm là bắt buộc'],
    min: [0, 'Giá không được âm'],
  },
  hinhanh: {
    type: String,
    required: false,
  },
}, {
  strict: true,
  versionKey: false,
  timestamps: true,
});

module.exports = mongoose.model('SanPham', sanPhamSchema);
