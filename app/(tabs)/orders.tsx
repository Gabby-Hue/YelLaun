import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { Colors, Layout } from '@/constants/Theme';
import { Typography } from '@/components/ui/Typography';
import { Card } from '@/components/ui/Card';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/lib/supabase';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Order {
  id: string;
  status: string;
  created_at: string;
  total_price: number;
}

export default function OrdersScreen() {
  const { user } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const insets = useSafeAreaInsets();

  const fetchOrders = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      if (data) {
        setOrders(data);
        await AsyncStorage.setItem(`orders_${user.id}`, JSON.stringify(data));
      }
    } catch (err) {
      console.log('Error fetching orders, loading from cache:', err);
      try {
        const localData = await AsyncStorage.getItem(`orders_${user.id}`);
        if (localData) {
          setOrders(JSON.parse(localData));
        }
      } catch (e) {
        console.log('Failed to fetch orders cache:', e);
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      fetchOrders();
    }, [fetchOrders])
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price || 0);
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 20) }]}>
        <Typography variant="headingMedium">Riwayat Pesanan</Typography>
      </View>
      {loading ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={Colors.primary[400]} />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <Card style={styles.card}>
              <View style={styles.cardHeader}>
                <Typography variant="headingMedium">Order #{item.id.toString().substring(0, 8)}</Typography>
                <Typography variant="bodyMedium" color={Colors.status.success}>{item.status}</Typography>
              </View>
              <Typography variant="body" color={Colors.neutral.text}>{formatDate(item.created_at)}</Typography>
              <Typography variant="bodyMedium" style={{ marginTop: Layout.spacing.sm }}>{formatPrice(item.total_price)}</Typography>
            </Card>
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Typography variant="body" color={Colors.neutral.text}>Belum ada riwayat pesanan.</Typography>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral.background,
  },
  header: {
    padding: Layout.spacing.lg,
    paddingBottom: Layout.spacing.lg,
    backgroundColor: Colors.neutral.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral.border,
  },
  listContent: {
    padding: Layout.spacing.lg,
  },
  card: {
    marginBottom: Layout.spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Layout.spacing.xs,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: Layout.spacing.xxl,
  },
});
