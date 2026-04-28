import React from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { Colors, Layout } from '@/constants/Theme';
import { Typography } from '@/components/ui/Typography';
import { Card } from '@/components/ui/Card';

export default function OrdersScreen() {
  const dummyOrders = [
    { id: '1', status: 'Selesai', date: '25 April 2026', total: 'Rp 30.000' },
    { id: '2', status: 'Selesai', date: '20 April 2026', total: 'Rp 25.000' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Typography variant="headingMedium">Riwayat Pesanan</Typography>
      </View>
      <FlatList
        data={dummyOrders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <View style={styles.cardHeader}>
              <Typography variant="headingMedium">Order #{item.id}</Typography>
              <Typography variant="bodyMedium" color={Colors.status.success}>{item.status}</Typography>
            </View>
            <Typography variant="body" color={Colors.neutral.text}>{item.date}</Typography>
            <Typography variant="bodyMedium" style={{ marginTop: Layout.spacing.sm }}>{item.total}</Typography>
          </Card>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Typography variant="body" color={Colors.neutral.text}>Belum ada riwayat pesanan.</Typography>
          </View>
        }
      />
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
    paddingTop: Layout.spacing.xxl,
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
