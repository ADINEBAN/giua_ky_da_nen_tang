import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Platform,
  Modal,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  getProducts,
  searchProducts,
  getImageUrl,
  SanPham,
  CATEGORIES,
  SORT_OPTIONS,
  CATEGORY_COLORS,
  deleteProduct,
} from '@/services/api';

export default function ProductListScreen() {
  const [products, setProducts] = useState<SanPham[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedSort, setSelectedSort] = useState<string>('newest');
  const [showSortModal, setShowSortModal] = useState(false);
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isCompact = width <= 360;
  const horizontalPadding = isCompact ? 16 : 24;
  const controlSize = isCompact ? 48 : 52;
  const headerTop = insets.top + (isCompact ? 14 : 20);
  const cardImageSize = isCompact ? 88 : 104;
  const actionButtonSize = isCompact ? 36 : 40;
  const bottomListPadding = (Platform.OS === 'ios' ? 96 : 88) + insets.bottom;

  const fetchProducts = useCallback(async () => {
    try {
      const data = await getProducts(selectedSort);
      setProducts(data);
    } catch {
      Alert.alert('Lỗi', 'Không thể tải danh sách sản phẩm.\nKiểm tra kết nối server.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedSort]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchProducts();
    }, [fetchProducts])
  );

  const handleSearch = async (nextSearchText = searchText) => {
    try {
      setLoading(true);
      const data = await searchProducts(nextSearchText, selectedCategory, selectedSort);
      setProducts(data);
    } catch {
      Alert.alert('Lỗi', 'Không thể tìm kiếm');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryFilter = async (cat: string) => {
    const newCat = selectedCategory === cat ? '' : cat;
    setSelectedCategory(newCat);
    try {
      setLoading(true);
      const data = await searchProducts(searchText, newCat, selectedSort);
      setProducts(data);
    } catch {
      Alert.alert('Lỗi', 'Không thể lọc');
    } finally {
      setLoading(false);
    }
  };

  const handleSortChange = async (sortKey: string) => {
    setSelectedSort(sortKey);
    setShowSortModal(false);
    try {
      setLoading(true);
      const data = await searchProducts(searchText, selectedCategory, sortKey);
      setProducts(data);
    } catch {
      Alert.alert('Lỗi', 'Không thể sắp xếp');
    } finally {
      setLoading(false);
    }
  };

  const handleDetail = (product: SanPham) => {
    router.push({
      pathname: '/product-detail',
      params: {
        idsanpham: product.idsanpham,
        tensp: product.tensp,
        loaisp: product.loaisp,
        gia: String(product.gia),
        hinhanh: product.hinhanh || '',
      },
    });
  };

  const handleEdit = (product: SanPham) => {
    router.push({
      pathname: '/edit-product',
      params: {
        idsanpham: product.idsanpham,
        tensp: product.tensp,
        loaisp: product.loaisp,
        gia: String(product.gia),
        hinhanh: product.hinhanh || '',
      },
    });
  };

  const handleDelete = (product: SanPham) => {
    Alert.alert(
      'Xác nhận xóa',
      `Bạn có chắc muốn xóa sản phẩm "${product.tensp}"?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteProduct(product.idsanpham);
              setProducts((prev) => prev.filter((item) => item.idsanpham !== product.idsanpham));
            } catch {
              Alert.alert('Lỗi', 'Không thể xóa sản phẩm');
            }
          },
        },
      ]
    );
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('vi-VN') + ' đ';
  };

  const onRefresh = () => {
    setRefreshing(true);
    setSearchText('');
    setSelectedCategory('');
    fetchProducts();
  };

  const getCategoryColor = (loaisp: string) => {
    return CATEGORY_COLORS[loaisp] || '#8E8E93';
  };

  // Component Card có Animation
  const AnimatedCard = ({ item }: { item: SanPham }) => {
    const scale = React.useRef(new Animated.Value(1)).current;

    const onPressIn = () => {
      Animated.spring(scale, {
        toValue: 0.95,
        useNativeDriver: true,
      }).start();
    };

    const onPressOut = () => {
      Animated.spring(scale, {
        toValue: 1,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }).start();
    };

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => handleDetail(item)}
        onPressIn={onPressIn}
        onPressOut={onPressOut}>
        <Animated.View style={{ transform: [{ scale }] }}>
          <BlurView
            intensity={70}
            tint="light"
            style={[
              styles.card,
              { padding: isCompact ? 12 : 16, borderRadius: isCompact ? 20 : 24 },
            ]}>
            <View
              style={[
                styles.cardImageContainer,
                { width: cardImageSize, height: cardImageSize, borderRadius: isCompact ? 14 : 16 },
              ]}>
              {item.hinhanh ? (
                <Image source={{ uri: getImageUrl(item.hinhanh) }} style={styles.cardImage} resizeMode="cover" />
              ) : (
                <View style={styles.noImage}>
                  <Ionicons name="image-outline" size={isCompact ? 28 : 32} color="#A0A0A0" />
                </View>
              )}
            </View>

            <View style={[styles.cardInfo, { paddingHorizontal: isCompact ? 10 : 14 }]}>
              <Text style={[styles.productName, { fontSize: isCompact ? 16 : 18 }]} numberOfLines={2}>{item.tensp}</Text>
              <View style={[styles.cardBadges, { marginBottom: isCompact ? 10 : 12 }]}>
                <View style={[styles.badgeSolid, { backgroundColor: getCategoryColor(item.loaisp) + '20' }]}>
                  <Text style={[styles.badgeTextSolid, { color: getCategoryColor(item.loaisp) }]}>{item.loaisp}</Text>
                </View>
              </View>
              <Text style={[styles.productPrice, { fontSize: isCompact ? 16 : 18 }]}>{formatPrice(item.gia)}</Text>
            </View>

            <View style={[styles.cardActions, { gap: isCompact ? 8 : 10 }]}>
              <TouchableOpacity
                style={[
                  styles.cardActionBtn,
                  styles.cardActionEdit,
                  {
                    width: actionButtonSize,
                    height: actionButtonSize,
                    borderRadius: isCompact ? 12 : 14,
                  },
                ]}
                onPress={() => handleEdit(item)}
                activeOpacity={0.85}>
                <Ionicons name="create-outline" size={isCompact ? 16 : 18} color="#34C759" />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.cardActionBtn,
                  styles.cardActionDelete,
                  {
                    width: actionButtonSize,
                    height: actionButtonSize,
                    borderRadius: isCompact ? 12 : 14,
                  },
                ]}
                onPress={() => handleDelete(item)}
                activeOpacity={0.85}>
                <Ionicons name="trash-outline" size={isCompact ? 16 : 18} color="#FF3B30" />
              </TouchableOpacity>
            </View>
          </BlurView>
        </Animated.View>
      </TouchableOpacity>
    );
  };

  if (loading && products.length === 0) {
    return (
      <LinearGradient colors={['#E0EAFC', '#CFDEF3']} style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Đang tải sản phẩm...</Text>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#E0EAFC', '#CFDEF3']} style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: horizontalPadding, paddingTop: headerTop }]}>
      </View>

      {/* Search Bar */}
      <View
        style={[
          styles.searchContainer,
          { paddingHorizontal: horizontalPadding, marginVertical: isCompact ? 12 : 16, gap: isCompact ? 10 : 12 },
        ]}>
        <BlurView
          intensity={60}
          tint="light"
          style={[styles.searchInputWrapper, { height: controlSize, borderRadius: isCompact ? 14 : 16 }]}>
          <Ionicons name="search" size={isCompact ? 18 : 20} color="#888" style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { height: controlSize, fontSize: isCompact ? 14 : 15 }]}
            placeholder="Tìm kiếm sản phẩm..."
            placeholderTextColor="#888"
            value={searchText}
            onChangeText={(text) => {
              setSearchText(text);
              handleSearch(text);
            }}
          />
        </BlurView>
        <TouchableOpacity onPress={() => setShowSortModal(true)}>
          <BlurView
            intensity={60}
            tint="light"
            style={[styles.sortBtn, { width: controlSize, height: controlSize, borderRadius: isCompact ? 14 : 16 }]}>
            <Ionicons name="swap-vertical" size={isCompact ? 18 : 20} color="#1C1C1E" />
          </BlurView>
        </TouchableOpacity>
      </View>

      {/* Category Filter */}
      <View style={[styles.categoryWrap, { paddingLeft: horizontalPadding, marginBottom: isCompact ? 12 : 16 }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryContainer}>
          <TouchableOpacity onPress={() => handleCategoryFilter('')}>
            <BlurView
              intensity={selectedCategory === '' ? 100 : 40}
              tint={selectedCategory === '' ? 'dark' : 'light'}
              style={[
                styles.categoryChip,
                {
                  paddingHorizontal: isCompact ? 16 : 20,
                  paddingVertical: isCompact ? 9 : 10,
                  borderRadius: isCompact ? 18 : 20,
                  marginRight: isCompact ? 10 : 12,
                },
              ]}>
              <Text style={[styles.categoryChipText, selectedCategory === '' && styles.categoryChipTextActive]}>
                Tất cả
              </Text>
            </BlurView>
          </TouchableOpacity>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity key={cat.key} onPress={() => handleCategoryFilter(cat.key)}>
              <BlurView
                intensity={selectedCategory === cat.key ? 100 : 40}
                tint={selectedCategory === cat.key ? 'dark' : 'light'}
                style={[
                  styles.categoryChip,
                  {
                    paddingHorizontal: isCompact ? 16 : 20,
                    paddingVertical: isCompact ? 9 : 10,
                    borderRadius: isCompact ? 18 : 20,
                    marginRight: isCompact ? 10 : 12,
                  },
                ]}>
                <Text style={[styles.categoryChipText, selectedCategory === cat.key && styles.categoryChipTextActive]}>
                  {cat.label}
                </Text>
              </BlurView>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Product List */}
      {products.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="cube-outline" size={64} color="#A0A0A0" style={styles.emptyIcon} />
          <Text style={styles.emptyText}>Chưa có sản phẩm nào</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          renderItem={({ item }) => <AnimatedCard item={item} />}
          keyExtractor={(item) => item.idsanpham}
          contentContainerStyle={[
            styles.listContainer,
            { paddingHorizontal: horizontalPadding, paddingBottom: bottomListPadding },
          ]}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#007AFF']} tintColor="#007AFF" />}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Sort Modal */}
      <Modal visible={showSortModal} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowSortModal(false)}>
          <View style={[styles.modalContent, { padding: horizontalPadding }]}>
            <Text style={styles.modalTitle}>Sắp xếp theo</Text>
            {SORT_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.key}
                style={[
                  styles.modalOption,
                  selectedSort === opt.key && styles.modalOptionActive,
                ]}
                onPress={() => handleSortChange(opt.key)}>
                <Text style={[
                  styles.modalOptionText,
                  selectedSort === opt.key && styles.modalOptionTextActive,
                ]}>
                  {opt.label}
                </Text>
                {selectedSort === opt.key && (
                  <Ionicons name="checkmark-circle" size={20} color="#007AFF" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#8E8E93',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 10,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1C1C1E', // Chữ màu tối
    textShadowColor: 'rgba(255,255,255,0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  // Search
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginVertical: 16,
    gap: 12,
  },
  searchInputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 52,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    height: 52,
    fontSize: 15,
    color: '#1C1C1E',
  },
  sortBtn: {
    width: 52,
    height: 52,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  // Categories
  categoryWrap: {
    paddingLeft: 24,
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '700',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  categoryContainer: {
    maxHeight: 46,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  categoryChipText: {
    fontSize: 14,
    color: '#1C1C1E',
    fontWeight: '600',
  },
  categoryChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  // List
  listContainer: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  // Card
  card: {
    borderRadius: 24,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  cardInfo: {
    flex: 1,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  productName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 10,
  },
  cardBadges: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 8,
  },
  badgeSolid: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeTextSolid: {
    fontSize: 12,
    fontWeight: '700',
  },
  productPrice: {
    fontSize: 18,
    fontWeight: '800',
    color: '#007AFF', // Xanh Apple
  },
  cardImageContainer: {
    width: 104,
    height: 104,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  noImage: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardActions: {
    gap: 10,
  },
  cardActionBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  cardActionEdit: {
    backgroundColor: 'rgba(52, 199, 89, 0.12)',
    borderColor: 'rgba(52, 199, 89, 0.18)',
  },
  cardActionDelete: {
    backgroundColor: 'rgba(255, 59, 48, 0.12)',
    borderColor: 'rgba(255, 59, 48, 0.18)',
  },
  // Empty
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyIcon: {
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#8E8E93',
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(25, 40, 67, 0.32)',
    justifyContent: 'flex-end', // Trượt từ dưới lên
  },
  modalContent: {
    width: '100%',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    overflow: 'hidden',
    backgroundColor: '#F8FBFF',
    borderWidth: 1,
    borderColor: '#DCE9F9',
    shadowColor: '#7EA6D9',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.15,
    shadowRadius: 18,
    elevation: 14,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1C1C1E',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 16,
    marginBottom: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E4EDF8',
  },
  modalOptionActive: {
    backgroundColor: '#EAF3FF',
    borderWidth: 1,
    borderColor: '#98C2FF',
  },
  modalOptionText: {
    fontSize: 16,
    color: '#1C1C1E',
    fontWeight: '600',
  },
  modalOptionTextActive: {
    color: '#007AFF',
    fontWeight: '800',
  },
});
