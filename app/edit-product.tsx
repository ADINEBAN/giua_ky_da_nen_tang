import { CATEGORIES, getImageUrl, updateProduct } from '@/services/api';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function EditProductScreen() {
  const params = useLocalSearchParams<{
    idsanpham: string;
    tensp: string;
    loaisp: string;
    gia: string;
    hinhanh: string;
  }>();

  const [tensp, setTensp] = useState(params.tensp || '');
  const [loaisp, setLoaisp] = useState(params.loaisp || '');
  const [gia, setGia] = useState(params.gia || '');
  const [imageUri, setImageUri] = useState<string>(params.hinhanh || '');
  const [loading, setLoading] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isCompact = width <= 360;
  const horizontalPadding = isCompact ? 16 : 24;
  const formBottomPadding = 48 + insets.bottom;
  const imageHeight = Math.min(Math.max(width * 0.34, 108), 136);
  const pickerHeight = Math.min(Math.max(width * 0.28, 92), 116);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Thông báo', 'Cần cấp quyền truy cập thư viện ảnh!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: false,
      quality: 0.8,
      legacy: Platform.OS === 'android',
    });

    if (!result.canceled && result.assets && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Thông báo', 'Cần cấp quyền sử dụng camera!');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const removeImage = () => {
    setImageUri('');
  };

  const handleSubmit = async () => {
    if (!tensp.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên sản phẩm');
      return;
    }
    if (!loaisp) {
      Alert.alert('Thiếu thông tin', 'Vui lòng chọn loại sản phẩm');
      return;
    }
    if (!gia.trim() || isNaN(Number(gia)) || Number(gia) < 0) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập giá hợp lệ');
      return;
    }

    setLoading(true);
    try {
      await updateProduct(params.idsanpham!, {
        tensp: tensp.trim(),
        loaisp,
        gia: Number(gia),
        imageUri: imageUri || undefined,
      });

      Alert.alert('Thành công', 'Đã cập nhật sản phẩm!', [
        {
          text: 'OK',
          onPress: () => router.push('/(tabs)'),
        },
      ]);
    } catch (err: any) {
      Alert.alert('Lỗi', 'Không thể cập nhật sản phẩm.\n' + (err.message || ''));
    } finally {
      setLoading(false);
    }
  };

  const renderDropdown = (
    label: string,
    value: string,
    placeholder: string,
    onPress: () => void
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={[styles.dropdown, value ? styles.dropdownSelected : null]}
        onPress={onPress}>
        <Text style={[styles.dropdownText, !value && styles.dropdownPlaceholder]}>
          {value || placeholder}
        </Text>
        <Text style={styles.dropdownArrow}>▾</Text>
      </TouchableOpacity>
    </View>
  );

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
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LinearGradient colors={['#E0EAFC', '#CFDEF3']} style={styles.container}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: formBottomPadding }}
          showsVerticalScrollIndicator={false}>
          <View
            style={[
              styles.formContainer,
              {
                paddingHorizontal: horizontalPadding,
                paddingTop: insets.top + 18,
                paddingBottom: 0,
              },
            ]}>
            <View style={styles.header}>
              <Text style={[styles.headerTitle, { fontSize: isCompact ? 24 : 28 }]}>Sửa Sản Phẩm</Text>
              <View style={styles.idBadge}>
                <Text style={styles.idText}>{params.idsanpham}</Text>
              </View>
            </View>

            <View style={[styles.section, { borderRadius: isCompact ? 20 : 24, padding: isCompact ? 16 : 20 }]}>
              {imageUri ? (
                <View style={[styles.imageWrapper, { height: imageHeight, borderRadius: isCompact ? 14 : 16 }]}>
                  <Image
                    source={{ uri: imageUri.startsWith('http') || imageUri.startsWith('file:') ? imageUri : getImageUrl(imageUri) }}
                    style={styles.thumbnail}
                  />
                  <TouchableOpacity style={styles.removeIcon} onPress={removeImage}>
                    <Text style={styles.removeIconText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={[styles.imagePicker, { height: pickerHeight, borderRadius: isCompact ? 14 : 16 }]}
                  onPress={pickImage}>
                  <View style={styles.imagePlaceholder}>
                    <View
                      style={[
                        styles.imagePlaceholderIcon,
                        {
                          width: isCompact ? 50 : 56,
                          height: isCompact ? 50 : 56,
                          borderRadius: isCompact ? 25 : 28,
                        },
                      ]}>
                      <Ionicons name="image-outline" size={isCompact ? 26 : 30} color="#8E8E93" />
                    </View>
                    <Text style={styles.imagePlaceholderText}>Nhấn để chọn ảnh mới</Text>
                  </View>
                </TouchableOpacity>
              )}

              {!imageUri && (
                <View style={[styles.imageButtons, { gap: isCompact ? 10 : 12 }]}>
                  <TouchableOpacity
                    style={[styles.imageBtn, { borderRadius: isCompact ? 10 : 12, paddingVertical: isCompact ? 11 : 12 }]}
                    onPress={takePhoto}>
                    <Ionicons name="camera-outline" size={isCompact ? 16 : 18} color="#1C1C1E" />
                    <Text style={styles.imageBtnText}>Chụp ảnh</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.imageBtn, { borderRadius: isCompact ? 10 : 12, paddingVertical: isCompact ? 11 : 12 }]}
                    onPress={pickImage}>
                    <Ionicons name="images-outline" size={isCompact ? 16 : 18} color="#1C1C1E" />
                    <Text style={styles.imageBtnText}>Thư viện</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            <View style={[styles.section, { borderRadius: isCompact ? 20 : 24, padding: isCompact ? 16 : 20 }]}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Tên sản phẩm *</Text>
                <TextInput
                  style={[styles.input, focusedField === 'tensp' && styles.inputFocused]}
                  placeholder="Ví dụ: Laptop Dell XPS 13"
                  placeholderTextColor="#888"
                  value={tensp}
                  onChangeText={setTensp}
                  onFocus={() => setFocusedField('tensp')}
                  onBlur={() => setFocusedField(null)}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Giá bán (VNĐ) *</Text>
                <TextInput
                  style={[styles.input, focusedField === 'gia' && styles.inputFocused]}
                  placeholder="Ví dụ: 15000000"
                  placeholderTextColor="#888"
                  keyboardType="numeric"
                  value={gia}
                  onChangeText={setGia}
                  onFocus={() => setFocusedField('gia')}
                  onBlur={() => setFocusedField(null)}
                />
              </View>

              {renderDropdown('Loại sản phẩm *', loaisp, 'Chọn loại sản phẩm', () => setShowCategoryModal(true))}
            </View>

            <TouchableOpacity
              activeOpacity={0.9}
              style={[styles.submitBtnWrapper, { marginTop: isCompact ? 4 : 10 }]}
              onPressIn={onPressIn}
              onPressOut={onPressOut}
              disabled={loading}
              onPress={handleSubmit}>
              <Animated.View
                style={[
                  styles.submitBtn,
                  loading && styles.submitBtnDisabled,
                  {
                    transform: [{ scale }],
                    borderRadius: isCompact ? 18 : 20,
                    paddingVertical: isCompact ? 16 : 18,
                  },
                ]}>
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitBtnText}>Lưu Thay Đổi</Text>
                )}
              </Animated.View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()} disabled={loading}>
              <Text style={styles.cancelBtnText}>Hủy bỏ</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </LinearGradient>

      <Modal visible={showCategoryModal} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowCategoryModal(false)}>
          <View
            style={[
              styles.modalContent,
              {
                width: Math.min(width - horizontalPadding * 2, 420),
                borderRadius: isCompact ? 20 : 24,
                padding: horizontalPadding,
              },
            ]}>
            <Text style={styles.modalTitle}>Chọn loại sản phẩm</Text>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.key}
                style={[styles.modalOption, loaisp === cat.key && styles.modalOptionActive]}
                onPress={() => {
                  setLoaisp(cat.key);
                  setShowCategoryModal(false);
                }}>
                <Text style={[styles.modalOptionText, loaisp === cat.key && styles.modalOptionTextActive]}>
                  {cat.label}
                </Text>
                {loaisp === cat.key && <Text style={styles.modalCheck}>✔</Text>}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  formContainer: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontWeight: '800',
    color: '#1C1C1E',
    textShadowColor: 'rgba(255,255,255,0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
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
  section: {
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.72)',
    shadowColor: '#7EA6D9',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 5,
  },
  imageWrapper: {
    width: '100%',
    height: 136,
    borderRadius: 16,
    position: 'relative',
    borderWidth: 1,
    borderColor: '#D8E5F6',
    backgroundColor: '#F8FBFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
    resizeMode: 'cover',
  },
  removeIcon: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  removeIconText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  imagePicker: {
    width: '100%',
    height: 116,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#DBE7F7',
    borderStyle: 'dashed',
    marginBottom: 12,
    backgroundColor: '#F7FAFF',
  },
  imagePlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  imagePlaceholderText: {
    fontSize: 13,
    color: '#7A869A',
    fontWeight: '600',
  },
  imageButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  imageBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#EEF3FB',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DCE6F4',
  },
  imageBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#7D8797',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: '#F6F9FF',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 15,
    color: '#1C1C1E',
    borderWidth: 1,
    borderColor: '#DDE8F6',
  },
  inputFocused: {
    borderColor: '#7AB2FF',
    backgroundColor: '#FFFFFF',
  },
  dropdown: {
    backgroundColor: '#F6F9FF',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: '#DDE8F6',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownSelected: {
    borderColor: '#7AB2FF',
    backgroundColor: '#FFFFFF',
  },
  dropdownText: {
    fontSize: 15,
    color: '#1C1C1E',
  },
  dropdownPlaceholder: {
    color: '#888',
  },
  dropdownArrow: {
    color: '#888',
    fontSize: 14,
  },
  submitBtnWrapper: {
    marginTop: 10,
    marginBottom: 12,
  },
  submitBtn: {
    backgroundColor: '#007AFF',
    paddingVertical: 18,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 6,
  },
  submitBtnDisabled: {
    opacity: 0.5,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  cancelBtn: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  cancelBtnText: {
    color: '#6E7D91',
    fontSize: 15,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(25, 40, 67, 0.28)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#F8FBFF',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#DCE9F9',
    shadowColor: '#7EA6D9',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1C1C1E',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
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
    fontSize: 15,
    color: '#8E8E93',
    fontWeight: '600',
  },
  modalOptionTextActive: {
    color: '#007AFF',
    fontWeight: '800',
  },
  modalCheck: {
    color: '#007AFF',
    fontSize: 12,
  },
});
