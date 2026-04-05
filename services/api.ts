import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Chạy trên thiết bị thật: dùng IP máy tính của bạn
const normalizeBaseUrl = (url?: string) => url?.replace(/\/+$/, '');

const extractHostname = (value?: string | null) => {
  if (!value) {
    return null;
  }

  const [hostname] = value.replace(/^[a-z]+:\/\//i, '').split('/')[0].split(':');
  return hostname || null;
};

const getExpoHost = () => {
  return (
    extractHostname((Constants.expoConfig as { hostUri?: string } | null)?.hostUri) ??
    extractHostname(Constants.linkingUri) ??
    extractHostname(Constants.experienceUrl)
  );
};

const getBaseURL = () => {
  const envBaseUrl = normalizeBaseUrl(process.env.EXPO_PUBLIC_API_URL);
  if (envBaseUrl) {
    return envBaseUrl;
  }

  const expoHost = getExpoHost();
  if (expoHost) {
    return `http://${expoHost}:3000`;
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000';
  }

  return 'http://localhost:3000';
};

const API = axios.create({
  baseURL: getBaseURL(),
  timeout: 10000,
});

export interface SanPham {
  idsanpham: string;
  tensp: string;
  loaisp: string;
  gia: number;
  hinhanh?: string;
  createdAt?: string;
}

export interface ThongKe {
  totalProducts: number;
  phanBoLoai: { _id: string; count: number }[];
  spDatNhat: SanPham | null;
  spReNhat: SanPham | null;
}

// Danh mục sản phẩm
export const CATEGORIES = [
  { key: 'Laptop', label: 'Laptop', icon: '💻' },
  { key: 'Điện thoại', label: 'Điện thoại', icon: '📱' },
  { key: 'Màn hình', label: 'Màn hình', icon: '🖥' },
  { key: 'Tai nghe', label: 'Tai nghe', icon: '🎧' },
  { key: 'Phụ kiện', label: 'Phụ kiện', icon: '⌨' },
];

// Thương hiệu
export const BRANDS = [
  'Apple', 'Samsung', 'Dell', 'HP', 'Lenovo',
  'Sony', 'JBL', 'Asus', 'Acer', 'Xiaomi', 'Khác',
];

// Tùy chọn sắp xếp
export const SORT_OPTIONS = [
  { key: 'newest', label: 'Mới nhất' },
  { key: 'gia_asc', label: 'Giá tăng dần' },
  { key: 'gia_desc', label: 'Giá giảm dần' },
  { key: 'ten_asc', label: 'Tên A-Z' },
];

// Màu cho từng loại sản phẩm
export const CATEGORY_COLORS: Record<string, string> = {
  'Laptop': '#00D4FF',
  'Điện thoại': '#7B61FF',
  'Màn hình': '#FF6B6B',
  'Tai nghe': '#00E676',
  'Phụ kiện': '#FFB74D',
};

// Lấy URL đầy đủ cho ảnh
export const getImageUrl = (hinhanh: string | string[]) => {
  let firstImage = '';
  if (Array.isArray(hinhanh)) {
    firstImage = hinhanh[0] || '';
  } else {
    firstImage = hinhanh || '';
  }
  if (!firstImage) return '';
  if (firstImage.startsWith('http')) return firstImage;
  return `${getBaseURL()}${firstImage}`;
};

// Lấy tất cả sản phẩm
export const getProducts = async (sort?: string): Promise<SanPham[]> => {
  const params: any = {};
  if (sort) params.sort = sort;
  const res = await API.get('/api/sanpham', { params });
  return res.data;
};

// Lấy 1 sản phẩm
export const getProduct = async (id: string): Promise<SanPham> => {
  const res = await API.get(`/api/sanpham/${id}`);
  return res.data;
};

// Tìm kiếm sản phẩm nâng cao
export const searchProducts = async (
  q: string,
  loaisp?: string,
  sort?: string,
  minGia?: number,
  maxGia?: number
): Promise<SanPham[]> => {
  const params: any = {};
  if (q) params.q = q;
  if (loaisp) params.loaisp = loaisp;
  if (sort) params.sort = sort;
  if (minGia !== undefined) params.minGia = minGia;
  if (maxGia !== undefined) params.maxGia = maxGia;
  const res = await API.get('/api/sanpham/search', { params });
  return res.data;
};

// Lấy danh sách loại sản phẩm
export const getCategories = async (): Promise<string[]> => {
  const res = await API.get('/api/sanpham/loaisp');
  return res.data;
};

// Lấy thống kê
export const getStatistics = async (): Promise<ThongKe> => {
  const res = await API.get('/api/sanpham/thongke');
  return res.data;
};

// Thêm sản phẩm
export const addProduct = async (data: {
  tensp: string;
  loaisp: string;
  gia: number;
  imageUri?: string;
}): Promise<SanPham> => {
  const formData = new FormData();
  formData.append('tensp', data.tensp);
  formData.append('loaisp', data.loaisp);
  formData.append('gia', String(data.gia));

  if (data.imageUri) {
    const uri = data.imageUri;
    const filename = uri.split('/').pop() || 'photo.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';

    formData.append('hinhanh', {
      uri: uri,
      name: filename,
      type,
    } as any);
  }

  const res = await API.post('/api/sanpham', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};

// Sửa sản phẩm
export const updateProduct = async (
  id: string,
  data: {
    tensp: string;
    loaisp: string;
    gia: number;
    imageUri?: string;
  }
): Promise<SanPham> => {
  const formData = new FormData();
  formData.append('tensp', data.tensp);
  formData.append('loaisp', data.loaisp);
  formData.append('gia', String(data.gia));

  if (data.imageUri && !data.imageUri.startsWith('http')) {
    const uri = data.imageUri;
    const filename = uri.split('/').pop() || 'photo.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';

    formData.append('hinhanh', {
      uri: uri,
      name: filename,
      type,
    } as any);
  }

  const res = await API.put(`/api/sanpham/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};

// Xóa sản phẩm
export const deleteProduct = async (id: string): Promise<void> => {
  await API.delete(`/api/sanpham/${id}`);
};

export default API;
