import { CATEGORY_COLORS, getStatistics, ThongKe } from '@/services/api';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function StatisticsScreen() {
  const [stats, setStats] = useState<ThongKe | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();

  const fetchStats = async () => {
    try {
      const data = await getStatistics();
      setStats(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchStats();
    }, [])
  );

  const getCategoryColor = (cat: string) => {
    return CATEGORY_COLORS[cat] || '#007AFF';
  };

  if (loading && !stats) {
    return (
      <LinearGradient colors={['#E0EAFC', '#CFDEF3']} style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Đang tải thống kê...</Text>
      </LinearGradient>
    );
  }

  if (!stats) {
    return (
      <LinearGradient colors={['#E0EAFC', '#CFDEF3']} style={styles.loadingContainer}>
        <Text style={styles.emptyIcon}>◇</Text>
        <Text style={styles.loadingText}>Không có dữ liệu</Text>
      </LinearGradient>
    );
  }

  const maxCount = Math.max(...(stats.phanBoLoai.map((p) => p.count) || [1]));

  return (
    <LinearGradient colors={['#E0EAFC', '#CFDEF3']} style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchStats();
            }}
            colors={['#007AFF']}
            tintColor="#007AFF"
          />
        }>
        <View style={[styles.header, { paddingTop: insets.top + 18 }]}>
          <Text style={styles.headerTitle}>Thống Kê</Text>
        </View>

        <View style={styles.content}>
          <View style={styles.overviewRow}>
            <View style={styles.overviewCard}>
              <Text style={styles.overviewValue}>{stats.totalProducts}</Text>
              <Text style={styles.overviewLabel}>Tổng Sản Phẩm</Text>
            </View>
            <View style={styles.overviewCard}>
              <Text style={[styles.overviewValue, { color: '#007AFF' }]}>{stats.phanBoLoai.length}</Text>
              <Text style={styles.overviewLabel}>Loại Sản Phẩm</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Phân Bố Theo Loại</Text>
            {stats.phanBoLoai.map((item) => {
              const pct = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
              const color = getCategoryColor(item._id);
              return (
                <View key={item._id} style={styles.barItem}>
                  <View style={styles.barHeader}>
                    <Text style={styles.barLabel}>{item._id || 'Khác'}</Text>
                    <Text style={[styles.barCount, { color }]}>{item.count} SP</Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
                  </View>
                </View>
              );
            })}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sản Phẩm Nổi Bật</Text>
            {stats.spDatNhat && (
              <View style={styles.priceCard}>
                <View style={styles.priceHeader}>
                  <Text style={styles.priceLabel}>Giá Cao Nhất</Text>
                  <Text style={[styles.priceArrow, { color: '#FF3B30' }]}>↑</Text>
                </View>
                <Text style={styles.priceName} numberOfLines={1}>
                  {stats.spDatNhat.tensp}
                </Text>
                <Text style={[styles.priceValue, { color: '#FF3B30' }]}>
                  {stats.spDatNhat.gia.toLocaleString('vi-VN')} đ
                </Text>
              </View>
            )}

            {stats.spReNhat && (
              <View style={styles.priceCard}>
                <View style={styles.priceHeader}>
                  <Text style={styles.priceLabel}>Giá Thấp Nhất</Text>
                  <Text style={[styles.priceArrow, { color: '#007AFF' }]}>↓</Text>
                </View>
                <Text style={styles.priceName} numberOfLines={1}>
                  {stats.spReNhat.tensp}
                </Text>
                <Text style={[styles.priceValue, { color: '#007AFF' }]}>
                  {stats.spReNhat.gia.toLocaleString('vi-VN')} đ
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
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
    color: '#7D8797',
  },
  emptyIcon: {
    fontSize: 48,
    color: '#D4DCE8',
    marginBottom: 16,
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 18,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1C1C1E',
    textShadowColor: 'rgba(255,255,255,0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  overviewRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  overviewCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderRadius: 24,
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.72)',
    shadowColor: '#7EA6D9',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 5,
  },
  overviewValue: {
    fontSize: 36,
    fontWeight: '800',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  overviewLabel: {
    fontSize: 13,
    color: '#7D8797',
    fontWeight: '700',
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  section: {
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.72)',
    shadowColor: '#7EA6D9',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1C1C1E',
    marginBottom: 20,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  barItem: {
    marginBottom: 16,
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  barLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  barCount: {
    fontSize: 14,
    fontWeight: '700',
  },
  barTrack: {
    height: 10,
    backgroundColor: '#EAF0F8',
    borderRadius: 999,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 999,
  },
  priceCard: {
    backgroundColor: '#F6F9FF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#DFE8F6',
  },
  priceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 13,
    color: '#7D8797',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  priceArrow: {
    fontSize: 16,
    fontWeight: '800',
  },
  priceName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  priceValue: {
    fontSize: 22,
    fontWeight: '800',
  },
});
