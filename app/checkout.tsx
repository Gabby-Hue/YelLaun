import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Layout } from '@/constants/Theme';
import { Typography } from '@/components/ui/Typography';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export default function CheckoutScreen() {
  const router = useRouter();

  const handleCheckout = () => {
    // Navigate back to orders or tracking after success
    router.replace('/(tabs)/tracking');
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll}>
        <View style={styles.section}>
          <Typography variant="headingMedium" style={styles.sectionTitle}>Alamat Penjemputan</Typography>
          <Card style={styles.card}>
            <Typography variant="bodyMedium">Sari</Typography>
            <Typography variant="body" color={Colors.neutral.text}>081234567890</Typography>
            <Typography variant="body" color={Colors.neutral.text} style={{ marginTop: Layout.spacing.sm }}>
              Jl. Ketintang Baru II No. 15, Surabaya, Jawa Timur
            </Typography>
          </Card>
        </View>

        <View style={styles.section}>
          <Typography variant="headingMedium" style={styles.sectionTitle}>Rincian Pembayaran</Typography>
          <Card style={styles.card}>
            <View style={styles.row}>
              <Typography variant="body" color={Colors.neutral.text}>Laundry Kering (Estimasi 2Kg)</Typography>
              <Typography variant="bodyMedium">Rp 20.000</Typography>
            </View>
            <View style={styles.row}>
              <Typography variant="body" color={Colors.neutral.text}>Biaya Antar-Jemput</Typography>
              <Typography variant="bodyMedium">Gratis</Typography>
            </View>
            <View style={[styles.row, styles.totalRow]}>
              <Typography variant="headingMedium">Total Estimasi</Typography>
              <Typography variant="headingMedium" color={Colors.primary[600]}>Rp 20.000</Typography>
            </View>
          </Card>
        </View>
        
        <View style={styles.section}>
          <Typography variant="body" color={Colors.neutral.text} align="center">
            Pembayaran dilakukan secara tunai (COD) setelah cucian selesai diantar.
          </Typography>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button 
          title="Konfirmasi Pesanan" 
          onPress={handleCheckout}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral.background,
  },
  scroll: {
    flex: 1,
  },
  section: {
    padding: Layout.spacing.lg,
  },
  sectionTitle: {
    marginBottom: Layout.spacing.md,
  },
  card: {
    marginBottom: Layout.spacing.xs,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Layout.spacing.sm,
  },
  totalRow: {
    marginTop: Layout.spacing.md,
    paddingTop: Layout.spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.neutral.border,
    marginBottom: 0,
  },
  footer: {
    padding: Layout.spacing.lg,
    backgroundColor: Colors.neutral.white,
    borderTopWidth: 1,
    borderTopColor: Colors.neutral.border,
  },
});
