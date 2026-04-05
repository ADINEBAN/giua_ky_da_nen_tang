const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const SanPham = require('../models/SanPham');

// Cấu hình Multer lưu ảnh
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueName + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) {
      cb(null, true);
    } else {
      cb(new Error('Chỉ cho phép upload file ảnh!'));
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

// Tạo ID sản phẩm tự động
const generateId = async () => {
  const lastProduct = await SanPham.findOne().sort({ idsanpham: -1 });
  let newId = 'SP0001';
  if (lastProduct && lastProduct.idsanpham) {
    const lastIdMatch = lastProduct.idsanpham.match(/\d+/);
    if (lastIdMatch) {
      const lastIdNum = parseInt(lastIdMatch[0], 10);
      newId = `SP${(lastIdNum + 1).toString().padStart(4, '0')}`;
    }
  }
  return newId;
};

// ==================== API ROUTES ====================

// GET /api/sanpham/thongke - Thống kê sản phẩm
router.get('/thongke', async (req, res) => {
  try {
    const totalProducts = await SanPham.countDocuments();
    const allProducts = await SanPham.find();

    // Phân bố theo loại
    const phanBoLoai = await SanPham.aggregate([
      { $group: { _id: '$loaisp', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Sản phẩm đắt nhất
    const spDatNhat = await SanPham.findOne().sort({ gia: -1 });

    // Sản phẩm rẻ nhất
    const spReNhat = await SanPham.findOne().sort({ gia: 1 });

    res.json({
      totalProducts,
      phanBoLoai,
      spDatNhat,
      spReNhat,
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
});

// GET /api/sanpham/search?q=...&loaisp=...&minGia=...&maxGia=...&sort=... - Tìm kiếm nâng cao
router.get('/search', async (req, res) => {
  try {
    const { q, loaisp, minGia, maxGia, sort } = req.query;
    let filter = {};

    if (q) {
      filter.$or = [
        { tensp: { $regex: q, $options: 'i' } }
      ];
    }
    if (loaisp) {
      filter.loaisp = loaisp;
    }
    if (minGia || maxGia) {
      filter.gia = {};
      if (minGia) filter.gia.$gte = Number(minGia);
      if (maxGia) filter.gia.$lte = Number(maxGia);
    }

    // Sắp xếp
    let sortOption = { createdAt: -1 }; // Mặc định: mới nhất
    if (sort === 'gia_asc') sortOption = { gia: 1 };
    else if (sort === 'gia_desc') sortOption = { gia: -1 };
    else if (sort === 'ten_asc') sortOption = { tensp: 1 };
    else if (sort === 'newest') sortOption = { createdAt: -1 };

    const sanphams = await SanPham.find(filter).sort(sortOption);
    res.json(sanphams);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
});

// GET /api/sanpham/loaisp - Lấy danh sách loại sản phẩm (để lọc)
router.get('/loaisp', async (req, res) => {
  try {
    const loaisps = await SanPham.distinct('loaisp');
    res.json(loaisps);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
});

// GET /api/sanpham - Lấy tất cả sản phẩm
router.get('/', async (req, res) => {
  try {
    const { sort } = req.query;

    let sortOption = { createdAt: -1 };
    if (sort === 'gia_asc') sortOption = { gia: 1 };
    else if (sort === 'gia_desc') sortOption = { gia: -1 };
    else if (sort === 'ten_asc') sortOption = { tensp: 1 };
    else if (sort === 'newest') sortOption = { createdAt: -1 };

    const sanphams = await SanPham.find().sort(sortOption);
    res.json(sanphams);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
});

// GET /api/sanpham/:id - Lấy 1 sản phẩm
router.get('/:id', async (req, res) => {
  try {
    const sp = await SanPham.findOne({ idsanpham: req.params.id });
    if (!sp) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }
    res.json(sp);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server', error: err.message });
  }
});

// POST /api/sanpham - Thêm sản phẩm mới
router.post('/', upload.single('hinhanh'), async (req, res) => {
  try {
    const { tensp, loaisp, gia } = req.body;

    if (!tensp || !loaisp || gia === undefined) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ thông tin' });
    }

    const idsanpham = await generateId();
    let hinhanh = '';
    if (req.file) {
      hinhanh = `/uploads/${req.file.filename}`;
    }

    const sp = new SanPham({
      idsanpham,
      tensp,
      loaisp,
      gia: Number(gia),
      hinhanh,
    });

    await sp.save();
    res.status(201).json(sp);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi thêm sản phẩm', error: err.message });
  }
});

// PUT /api/sanpham/:id - Sửa sản phẩm
router.put('/:id', upload.single('hinhanh'), async (req, res) => {
  try {
    const sp = await SanPham.findOne({ idsanpham: req.params.id });
    if (!sp) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }

    const { tensp, loaisp, gia } = req.body;

    if (tensp) sp.tensp = tensp;
    if (loaisp) sp.loaisp = loaisp;
    if (gia !== undefined) sp.gia = Number(gia);

    if (req.file) {
      // Xóa ảnh cũ
      if (sp.hinhanh && typeof sp.hinhanh === 'string') {
        const oldPath = path.join(__dirname, '..', sp.hinhanh);
        if (fs.existsSync(oldPath)) {
          try { fs.unlinkSync(oldPath); } catch (e) {}
        }
      }
      sp.hinhanh = `/uploads/${req.file.filename}`;
    }

    await sp.save();
    res.json(sp);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi cập nhật sản phẩm', error: err.message });
  }
});

// DELETE /api/sanpham/:id - Xóa sản phẩm
router.delete('/:id', async (req, res) => {
  try {
    const sp = await SanPham.findOne({ idsanpham: req.params.id });
    if (!sp) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }

    // Xóa tất cả ảnh nếu có
    if (sp.hinhanh && Array.isArray(sp.hinhanh)) {
      sp.hinhanh.forEach(img => {
        const imgPath = path.join(__dirname, '..', img);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      });
    } else if (sp.hinhanh && typeof sp.hinhanh === 'string') {
      const imgPath = path.join(__dirname, '..', sp.hinhanh);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    await SanPham.deleteOne({ idsanpham: req.params.id });
    res.json({ message: 'Đã xóa sản phẩm thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi xóa sản phẩm', error: err.message });
  }
});

module.exports = router;
