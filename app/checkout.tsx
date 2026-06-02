import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Dimensions, TouchableOpacity, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors, Layout } from '@/constants/Theme';
import { Typography } from '@/components/ui/Typography';
import { Button } from '@/components/ui/Button';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import MapView, { Marker } from 'react-native-maps';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

export default function CheckoutScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user, profile, yelaunPay, points, coupons, updateBalanceAndPoints, removeCoupon } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const insets = useSafeAreaInsets();

  const basePrice = params.price ? Number(params.price) : 20000;
  const serviceName = (params.serviceName as string) || 'Laundry Kering (Estimasi)';
  const serviceFee = 2000;
  
  const subtotal = basePrice + serviceFee;
  const discountAmount = appliedCoupon ? Math.round((subtotal * appliedCoupon.discountPercent) / 100) : 0;
  const totalPrice = subtotal - discountAmount;

  // Default coordinate (Jakarta, can be adjusted)
  const [region, setRegion] = useState({
    latitude: -6.200000,
    longitude: 106.816666,
    latitudeDelta: 0.005,
    longitudeDelta: 0.005,
  });

  const handleCheckout = async () => {
    if (!user) {
      Alert.alert('Error', 'Silakan masuk terlebih dahulu');
      return;
    }

    if (yelaunPay < totalPrice) {
      Alert.alert(
        'Saldo Tidak Cukup', 
        `Saldo YeLaun Pay Anda (Rp ${yelaunPay.toLocaleString('id-ID')}) tidak mencukupi untuk melakukan pesanan sebesar Rp ${totalPrice.toLocaleString('id-ID')}. Silakan lakukan top up terlebih dahulu di Beranda.`,
        [{ text: 'OK' }]
      );
      return;
    }

    setLoading(true);

    try {
      // 1. Calculate earned points (10k spent = 100 points)
      const earnedPoints = Math.floor(totalPrice / 10000) * 100;
      const newBalance = yelaunPay - totalPrice;
      const newPoints = points + earnedPoints;

      // Update store state and Supabase profiles
      await updateBalanceAndPoints(newBalance, newPoints);

      // If a coupon was applied, remove it
      if (appliedCoupon) {
        await removeCoupon(appliedCoupon.id);
      }

      // 2. Insert order into Supabase
      const orderId = Math.random().toString(36).substring(2, 11);
      const orderData = {
        user_id: user.id,
        status: 'Dalam Antrean',
        total_price: totalPrice,
        service_name: serviceName,
      };

      try {
        const { error } = await supabase
          .from('orders')
          .insert([orderData])
          .select();
        
        if (error) {
          console.log('Error inserting order to Supabase:', error.message);
        }
      } catch (e) {
        console.log('Error inserting order to Supabase:', e);
      }

      // 3. Fallback/Complementary local cache update in AsyncStorage
      try {
        const localData = await AsyncStorage.getItem(`orders_${user.id}`);
        const localOrders = localData ? JSON.parse(localData) : [];
        const newOrder = {
          id: orderId,
          created_at: new Date().toISOString(),
          ...orderData
        };
        localOrders.unshift(newOrder);
        await AsyncStorage.setItem(`orders_${user.id}`, JSON.stringify(localOrders));
      } catch (e) {
        console.error('AsyncStorage orders update error:', e);
      }

      Alert.alert(
        'Sukses', 
        `Pesanan Anda senilai Rp ${totalPrice.toLocaleString('id-ID')} telah dikonfirmasi!\n\nAnda mendapatkan +${earnedPoints} Poin.`,
        [
          { 
            text: 'OK', 
            onPress: () => {
              router.replace('/(tabs)/orders');
            } 
          }
        ]
      );
    } catch (err: any) {
      Alert.alert('Gagal', 'Terjadi kesalahan saat memproses pesanan: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCoupon = (coupon: any) => {
    if (appliedCoupon?.id === coupon.id) {
      setAppliedCoupon(null);
    } else {
      setAppliedCoupon(coupon);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.mapContainer}>
        <MapView 
          style={styles.map} 
          initialRegion={region}
          onRegionChangeComplete={setRegion}
        >
          <Marker coordinate={region} />
        </MapView>
        <View style={styles.mapOverlay}>
          <View style={styles.pinIndicator}>
            <Feather name="map-pin" size={16} color={Colors.primary[900]} />
            <Typography variant="label" style={styles.pinText} color={Colors.primary[900]}>Geser peta untuk ubah titik</Typography>
          </View>
        </View>
      </View>

      <View style={styles.bottomSheet}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.dragIndicator} />
          
          <View style={styles.section}>
            <Typography variant="headingMedium" style={styles.sectionTitle}>Detail Pelanggan</Typography>
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Feather name="user" size={20} color={Colors.primary[600]} />
                <Typography variant="button" style={{ marginLeft: 8 }}>{profile?.full_name || 'Pengguna'}</Typography>
              </View>
              <View style={styles.contactInfo}>
                <Feather name="phone" size={16} color={Colors.neutral.text} />
                <Typography variant="body" color={Colors.neutral.text} style={{ marginLeft: 8 }}>
                  {profile?.phone_number || 'Belum ada nomor telepon'}
                </Typography>
              </View>
              <View style={styles.addressBox}>
                <Feather name="map" size={16} color={Colors.neutral.text} style={{ marginTop: 2 }} />
                <Typography variant="body" color={Colors.neutral.text} style={{ marginLeft: 8, flex: 1 }}>
                  Koordinat: {region.latitude.toFixed(4)}, {region.longitude.toFixed(4)}
                </Typography>
              </View>
            </View>
          </View>

          {/* Voucher Section */}
          <View style={styles.section}>
            <Typography variant="headingMedium" style={styles.sectionTitle}>Voucher & Diskon</Typography>
            {coupons.length === 0 ? (
              <View style={styles.card}>
                <Typography variant="body" color={Colors.neutral.text} align="center" style={{ fontSize: 13 }}>
                  Anda belum memiliki voucher. Tukarkan poin Anda di Beranda!
                </Typography>
              </View>
            ) : (
              <View style={styles.card}>
                <Typography variant="label" color={Colors.neutral.text} style={{ marginBottom: Layout.spacing.sm, fontSize: 13 }}>
                  Pilih voucher untuk digunakan:
                </Typography>
                {coupons.map((coupon) => {
                  const isSelected = appliedCoupon?.id === coupon.id;
                  return (
                    <TouchableOpacity
                      key={coupon.id}
                      style={[
                        styles.couponSelectRow,
                        isSelected && styles.couponSelectRowActive
                      ]}
                      onPress={() => handleSelectCoupon(coupon)}
                      activeOpacity={0.8}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                        <MaterialCommunityIcons name="ticket-percent" size={22} color={Colors.primary[600]} />
                        <View style={{ marginLeft: 10, flex: 1 }}>
                          <Typography variant="button" style={{ fontSize: 13 }}>Voucher Diskon {coupon.discountPercent}%</Typography>
                          <Typography variant="label" color={Colors.neutral.text} style={{ fontSize: 11 }}>{coupon.code}</Typography>
                        </View>
                      </View>
                      <View style={[
                        styles.radioCircle,
                        isSelected && styles.radioCircleActive
                      ]}>
                        {isSelected && <View style={styles.radioInnerCircle} />}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>

          <View style={styles.section}>
            <Typography variant="headingMedium" style={styles.sectionTitle}>Ringkasan Pesanan</Typography>
            <View style={styles.card}>
              <View style={styles.row}>
                <Typography variant="body" color={Colors.neutral.text}>{serviceName}</Typography>
                <Typography variant="button">Rp {basePrice.toLocaleString('id-ID')}</Typography>
              </View>
              <View style={styles.row}>
                <Typography variant="body" color={Colors.neutral.text}>Biaya Layanan</Typography>
                <Typography variant="button">Rp {serviceFee.toLocaleString('id-ID')}</Typography>
              </View>
              <View style={styles.row}>
                <Typography variant="body" color={Colors.neutral.text}>Antar-Jemput</Typography>
                <Typography variant="button" color={Colors.status.success}>Gratis</Typography>
              </View>
              {appliedCoupon && (
                <View style={styles.row}>
                  <Typography variant="body" color={Colors.primary[600]}>Potongan Voucher ({appliedCoupon.discountPercent}%)</Typography>
                  <Typography variant="button" color={Colors.primary[600]}>-Rp {discountAmount.toLocaleString('id-ID')}</Typography>
                </View>
              )}
              <View style={styles.divider} />
              <View style={styles.row}>
                <Typography variant="headingMedium">Total Bayar</Typography>
                <Typography variant="headingMedium" color={Colors.primary[600]}>Rp {totalPrice.toLocaleString('id-ID')}</Typography>
              </View>
            </View>
          </View>

          <View style={styles.paymentMethod}>
            <Feather name="credit-card" size={20} color={Colors.primary[600]} />
            <Typography variant="button" style={{ marginLeft: 8, flex: 1 }}>Metode Pembayaran</Typography>
            <View style={{ alignItems: 'flex-end' }}>
              <Typography variant="bodyMedium" color={Colors.neutral.text}>YeLaun Pay</Typography>
              <Typography variant="label" color={Colors.primary[600]}>Saldo: Rp {yelaunPay.toLocaleString('id-ID')}</Typography>
            </View>
          </View>
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, Layout.spacing.lg) }]}>
          <Button 
            title={loading ? "Memproses..." : "Konfirmasi & Pesan"} 
            onPress={handleCheckout}
            disabled={loading}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral.background,
  },
  mapContainer: {
    height: height * 0.4,
    width: '100%',
    position: 'relative',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  mapOverlay: {
    position: 'absolute',
    top: 16,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  pinIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary[100],
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    borderWidth: 1,
    borderColor: Colors.primary[400],
  },
  pinText: {
    marginLeft: 6,
  },
  bottomSheet: {
    flex: 1,
    backgroundColor: Colors.neutral.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -24,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  dragIndicator: {
    width: 40,
    height: 4,
    backgroundColor: Colors.neutral.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  section: {
    paddingHorizontal: Layout.spacing.lg,
    paddingTop: Layout.spacing.md,
  },
  sectionTitle: {
    marginBottom: Layout.spacing.sm,
  },
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: Layout.borderRadius.md,
    padding: Layout.spacing.md,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Layout.spacing.sm,
  },
  contactInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Layout.spacing.sm,
    paddingLeft: 28,
  },
  addressBox: {
    flexDirection: 'row',
    backgroundColor: Colors.neutral.background,
    padding: Layout.spacing.sm,
    borderRadius: Layout.borderRadius.sm,
    marginTop: Layout.spacing.xs,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Layout.spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.neutral.border,
    marginVertical: Layout.spacing.sm,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.neutral.white,
    marginHorizontal: Layout.spacing.lg,
    marginTop: Layout.spacing.md,
    padding: Layout.spacing.md,
    borderRadius: Layout.borderRadius.md,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
  },
  footer: {
    padding: Layout.spacing.lg,
    backgroundColor: Colors.neutral.white,
    borderTopWidth: 1,
    borderTopColor: Colors.neutral.border,
  },
  couponSelectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Layout.spacing.sm,
    paddingHorizontal: Layout.spacing.sm,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    borderRadius: Layout.borderRadius.sm,
    marginBottom: Layout.spacing.xs,
    backgroundColor: Colors.neutral.background,
  },
  couponSelectRowActive: {
    borderColor: Colors.primary[400],
    backgroundColor: Colors.primary[100] + '40',
  },
  radioCircle: {
    height: 18,
    width: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: Colors.neutral.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleActive: {
    borderColor: Colors.primary[600],
  },
  radioInnerCircle: {
    height: 10,
    width: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary[600],
  },
});
