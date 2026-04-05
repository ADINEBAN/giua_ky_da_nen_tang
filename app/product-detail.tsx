import { CATEGORY_COLORS, deleteProduct, getImageUrl } from '@/services/api';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
  Alert,
  Animated,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ProductDetailScreen() {
  const params = useLocalSearchParams<{
    idsanpham: string;
    tensp: string;
    loaisp: string;
    gia: string;
    hinhanh: string;
  }>();

  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isCompact = width <= 360;
  const horizontalPadding = isCompact ? 16 : 24;
  const actionSize = isCompact ? 50 : 58;
  const heroHeight = Math.min(width * 0.84, 320);
  const catColor = CATEGORY_COLORS[params.loaisp || ''] || '#007AFF';

  const formatPrice = (price: string) => {
    return Number(price).toLocaleString('vi-VN') + ' đ';
  };

  const handleEdit = () => {
    router.push({
      pathname: '/edit-product',
      params: {
        idsanpham: params.idsanpham,
        tensp: params.tensp,
        loaisp: params.loaisp,
        gia: params.gia,
        hinhanh: params.hinhanh || '',
      },
    });
  };

  const handleDelete = () => {
    Alert.alert(
      'Xác nhận xóa',
      `Bạn có chắc muốn xóa sản phẩm "${params.tensp}"?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteProduct(params.idsanpham!);
              Alert.alert('Thành công', 'Đã xóa sản phẩm', [{ text: 'OK', onPress: () => router.back() }]);
            } catch {
              Alert.alert('Lỗi', 'Không thể xóa sản phẩm');
            }
          },
        },
      ]
    );
  };

  const scale = React.useRef(new Animated.Value(1)).current;

  const onPressIn = () => {
    Animated.spring(scale, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const onPressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  return (
    <LinearGradient colors={['#E0EAFC', '#CFDEF3']} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 36 }}>
        <View style={{ paddingTop: insets.top + 16, paddingHorizontal: horizontalPadding }}>
          <View style={[styles.heroCard, { height: heroHeight, borderRadius: isCompact ? 24 : 28 }]}>
            {params.hinhanh ? (
              <Image
                source={{ uri: getImageUrl(params.hinhanh) }}
                style={styles.heroImage}
                resizeMode="contain"
              />
            ) : (
              <View style={styles.heroPlaceholder}>
                <Ionicons name="image-outline" size={52} color="#9AA7BA" />
                <Text style={styles.heroPlaceholderText}>Không có hình ảnh</Text>
              </View>
            )}
          </View>

          <View style={[styles.infoCard, { borderRadius: isCompact ? 22 : 24 }]}>
            <View style={styles.infoTopRow}>
              <View style={[styles.categoryBadge, { backgroundColor: `${catColor}18` }]}>
                <Text style={[styles.categoryText, { color: catColor }]}>{params.loaisp}</Text>
              </View>
              <View style={styles.idBadge}>
                <Text style={styles.idText}>{params.idsanpham}</Text>
              </View>
            </View>

            <Text style={[styles.productName, { fontSize: isCompact ? 24 : 28 }]}>{params.tensp}</Text>
            <Text style={[styles.productPrice, { fontSize: isCompact ? 28 : 32 }]}>
              {formatPrice(params.gia || '0')}
            </Text>

            <View style={styles.metaGrid}>
              <View style={styles.metaCard}>
                <Text style={styles.metaLabel}>Loại</Text>
                <Text style={styles.metaValue}>{params.loaisp}</Text>
              </View>
              <View style={styles.metaCard}>
                <Text style={styles.metaLabel}>Mã sản phẩm</Text>
                <Text style={styles.metaValue}>{params.idsanpham}</Text>
              </View>
            </View>
          </View>

          <View style={[styles.actionRow, { gap: isCompact ? 10 : 12 }]}>
            <TouchableOpacity
              style={[styles.sideActionBtn, { width: actionSize, height: actionSize, borderRadius: isCompact ? 16 : 18 }]}
              onPress={handleEdit}
              activeOpacity={0.85}>
              <Ionicons name="create-outline" size={isCompact ? 18 : 20} color="#34C759" />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.92}
              style={styles.primaryActionWrap}
              onPressIn={onPressIn}
              onPressOut={onPressOut}>
              <Animated.View
                style={[
                  styles.primaryActionBtn,
                  { transform: [{ scale }], height: actionSize, borderRadius: isCompact ? 16 : 18 },
                ]}>
                <Text style={[styles.primaryActionText, { fontSize: isCompact ? 14 : 15 }]}>Bán / Xuất kho</Text>
              </Animated.View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.deleteBtn, { width: actionSize, height: actionSize, borderRadius: isCompact ? 16 : 18 }]}
              onPress={handleDelete}
              activeOpacity={0.85}>
              <Ionicons name="trash-outline" size={isCompact ? 18 : 20} color="#FF3B30" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={18} color="#6E7D91" />
            <Text style={styles.backBtnText}>Quay lại danh sách</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroCard: {
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: '#7EA6D9',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 5,
  },
  heroImage: {
    width: '84%',
    height: '84%',
  },
  heroPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroPlaceholderText: {
    marginTop: 10,
    fontSize: 15,
    color: '#7D8797',
    fontWeight: '600',
  },
  infoCard: {
    marginTop: 18,
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.72)',
    padding: 22,
    shadowColor: '#7EA6D9',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 5,
  },
  infoTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '700',
  },
  idBadge: {
    backgroundColor: '#EEF4FB',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE6F4',
  },
  idText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#758196',
  },
  productName: {
    fontWeight: '800',
    color: '#1C1C1E',
    lineHeight: 36,
    marginBottom: 10,
  },
  productPrice: {
    fontWeight: '800',
    color: '#007AFF',
    marginBottom: 18,
  },
  metaGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  metaCard: {
    flex: 1,
    backgroundColor: '#F6F9FF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#DDE8F6',
  },
  metaLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7D8797',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  metaValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
  },
  sideActionBtn: {
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderWidth: 1,
    borderColor: '#DCE6F4',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#7EA6D9',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 4,
  },
  primaryActionWrap: {
    flex: 1,
  },
  primaryActionBtn: {
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 6,
  },
  primaryActionText: {
    color: '#FFFFFF',
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  deleteBtn: {
    backgroundColor: '#FFECEC',
    borderWidth: 1,
    borderColor: '#FFD2CF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backBtn: {
    marginTop: 18,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  backBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6E7D91',
  },
});
