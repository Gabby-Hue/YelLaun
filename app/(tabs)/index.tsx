import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Image, Dimensions, Platform, StatusBar, Modal, TextInput, Alert } from 'react-native';
import { Colors, Layout } from '@/constants/Theme';
import { Typography } from '@/components/ui/Typography';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const MENU_ITEMS = [
  { id: '1', title: 'Cuci Kering', icon: 'tshirt-crew', color: '#3b82f6', route: '/service/kering' },
  { id: '2', title: 'Cuci Basah', icon: 'water', color: '#0ea5e9', route: '/service/basah' },
  { id: '3', title: 'Setrika', icon: 'iron', color: '#f59e0b', route: '/service/setrika' },
  { id: '4', title: 'Satuan', icon: 'hanger', color: '#8b5cf6', route: '/service/satuan' },
  { id: '5', title: 'Karpet', icon: 'rug', color: '#ec4899', route: '/service/karpet' },
  { id: '6', title: 'Sepatu', icon: 'shoe-sneaker', color: '#10b981', route: '/service/sepatu' },
  { id: '7', title: 'Ekspres', icon: 'rocket-launch', color: '#ef4444', route: '/service/ekspres' },
  { id: '8', title: 'Lainnya', icon: 'dots-horizontal', color: '#64748b', route: '/service/lainnya' },
];

const PROMOS = [
  { id: '1', title: 'Diskon 50%', subtitle: 'Cuci Bed Cover', image: 'https://images.unsplash.com/photo-1545173168-9f1947eebb7f?q=80&w=600&auto=format&fit=crop' },
  { id: '2', title: 'Gratis Jemput', subtitle: 'Pengguna Baru', image: 'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?q=80&w=600&auto=format&fit=crop' },
  { id: '3', title: 'Paket Hemat', subtitle: 'Setrika 10kg', image: 'https://images.unsplash.com/photo-1626444343755-933758a0e8d7?q=80&w=600&auto=format&fit=crop' },
  { id: '4', title: 'Poin Ganda', subtitle: 'Khusus Akhir Pekan', image: 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?q=80&w=600&auto=format&fit=crop' },
  { id: '5', title: 'Diskon Sepatu', subtitle: 'Cuci Bersih Wangi 20%', image: 'https://images.unsplash.com/photo-1489274495757-95c7c837b101?q=80&w=600&auto=format&fit=crop' },
];

export default function HomeScreen() {
  const { profile, yelaunPay, points, coupons, topUpYelaunPay, exchangePointsForCoupon } = useAuthStore();
  const insets = useSafeAreaInsets();

  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showPointsModal, setShowPointsModal] = useState(false);

  const promoRef = useRef<ScrollView>(null);
  const scrollPositionRef = useRef(0);

  useEffect(() => {
    if (PROMOS.length <= 1) return;
    const interval = setInterval(() => {
      const slideSize = width * 0.8 + 16;
      const maxOffset = (PROMOS.length - 1) * slideSize;
      let nextOffset = scrollPositionRef.current + slideSize;
      if (nextOffset > maxOffset) {
        nextOffset = 0;
      }
      scrollPositionRef.current = nextOffset;
      promoRef.current?.scrollTo({ x: nextOffset, animated: true });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handlePromoScroll = (event: any) => {
    scrollPositionRef.current = event.nativeEvent.contentOffset.x;
  };

  const handleExchangePoints = async (pointsRequired: number, discountPercent: number) => {
    if (points < pointsRequired) {
      Alert.alert('Poin Tidak Cukup', 'Kumpulkan poin lebih banyak dengan melakukan transaksi.');
      return;
    }

    Alert.alert(
      'Tukar Poin',
      `Apakah Anda yakin ingin menukarkan ${pointsRequired.toLocaleString('id-ID')} Poin dengan Voucher Diskon ${discountPercent}%?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Tukar',
          onPress: async () => {
            try {
              await exchangePointsForCoupon(pointsRequired, discountPercent);
              Alert.alert('Sukses', `Berhasil menukarkan Voucher Diskon ${discountPercent}%! Voucher telah ditambahkan ke akun Anda.`);
            } catch (err: any) {
              Alert.alert('Gagal', err.message || 'Terjadi kesalahan saat menukarkan poin.');
            }
          }
        }
      ]
    );
  };

  const presets = [15000, 30000, 50000, 100000];

  const handleTopUp = async () => {
    const finalAmount = topUpAmount !== null ? topUpAmount : parseInt(customAmount);
    if (!finalAmount || isNaN(finalAmount) || finalAmount <= 0) {
      Alert.alert('Nominal Tidak Valid', 'Silakan pilih nominal atau masukkan nominal yang valid.');
      return;
    }

    setIsSubmitting(true);
    try {
      await topUpYelaunPay(finalAmount);
      Alert.alert('Sukses', `Top up YeLaun Pay sebesar Rp ${finalAmount.toLocaleString('id-ID')} berhasil!`);
      setShowTopUpModal(false);
      setTopUpAmount(null);
      setCustomAmount('');
    } catch (e) {
      Alert.alert('Gagal', 'Terjadi kesalahan saat melakukan top up.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectPreset = (amount: number) => {
    setTopUpAmount(amount);
    setCustomAmount('');
  };

  const handleCustomAmountChange = (text: string) => {
    const cleanText = text.replace(/[^0-9]/g, '');
    setCustomAmount(cleanText);
    setTopUpAmount(null);
  };

  return (
    <View style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.primary[400]} />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View style={[styles.headerBackground, { paddingTop: Math.max(insets.top, 20) }]}>
          <View style={styles.headerTop}>
            <View>
              <Typography variant="body" color={Colors.primary[900]} style={styles.greeting}>Selamat Datang,</Typography>
              <Typography variant="headingMedium" color={Colors.primary[900]}>{profile?.full_name || 'Pengguna'}</Typography>
            </View>
            <View style={styles.headerIcons}>
              <TouchableOpacity style={styles.iconButton}>
                <Feather name="bell" size={20} color={Colors.primary[900]} />
                <View style={styles.badge} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Balance/Points Card */}
        <View style={styles.walletCardWrapper}>
          <View style={styles.walletCard}>
            <TouchableOpacity 
              style={styles.walletItem} 
              activeOpacity={0.7}
              onPress={() => setShowTopUpModal(true)}
            >
              <Feather name="credit-card" size={24} color={Colors.primary[600]} />
              <View style={styles.walletText}>
                <Typography variant="label" color={Colors.neutral.text}>YeLaun Pay</Typography>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Typography 
                    variant="button" 
                    color={Colors.neutral.text}
                    numberOfLines={1}
                    adjustsFontSizeToFit={true}
                    style={{ flexShrink: 1, fontSize: 13 }}
                  >
                    Rp {yelaunPay.toLocaleString('id-ID')}
                  </Typography>
                  <Feather name="plus-circle" size={14} color={Colors.primary[600]} style={{ marginLeft: 4 }} />
                </View>
              </View>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity 
              style={styles.walletItem} 
              activeOpacity={0.7}
              onPress={() => setShowPointsModal(true)}
            >
              <MaterialCommunityIcons name="star-circle" size={26} color="#f59e0b" />
              <View style={styles.walletText}>
                <Typography variant="label" color={Colors.neutral.text}>Poin</Typography>
                <Typography 
                  variant="button" 
                  color={Colors.neutral.text}
                  numberOfLines={1}
                  adjustsFontSizeToFit={true}
                  style={{ flexShrink: 1, fontSize: 13 }}
                >
                  {points.toLocaleString('id-ID')}
                </Typography>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Main Menu Grid */}
        <View style={styles.menuContainer}>
          {MENU_ITEMS.map((item) => (
            <Link href={item.route as any} asChild key={item.id}>
              <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
                <View style={[styles.menuIcon, { backgroundColor: item.color + '1A' }]}>
                  <MaterialCommunityIcons name={item.icon as any} size={28} color={item.color} />
                </View>
                <Typography variant="label" style={styles.menuText} numberOfLines={1}>
                  {item.title}
                </Typography>
              </TouchableOpacity>
            </Link>
          ))}
        </View>

        {/* Promo Scroller */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Typography variant="headingMedium">Promo Spesial</Typography>
            <TouchableOpacity>
              <Typography variant="label" color={Colors.primary[600]}>Lihat Semua</Typography>
            </TouchableOpacity>
          </View>
          
          <ScrollView 
            ref={promoRef}
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.promoScrollContent}
            snapToInterval={width * 0.8 + 16}
            decelerationRate="fast"
            onScroll={handlePromoScroll}
            scrollEventThrottle={16}
          >
            {PROMOS.map((promo) => (
              <TouchableOpacity key={promo.id} style={styles.promoCard} activeOpacity={0.9}>
                <Image source={{ uri: promo.image }} style={styles.promoImage} />
                <View style={styles.promoOverlay}>
                  <Typography variant="headingMedium" color={Colors.neutral.white}>{promo.title}</Typography>
                  <Typography variant="body" color={Colors.neutral.white}>{promo.subtitle}</Typography>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Info/Tips Section */}
        <View style={[styles.sectionContainer, { marginBottom: 30 }]}>
          <Typography variant="headingMedium" style={styles.sectionTitle}>Layanan Terlaris</Typography>
          <TouchableOpacity style={styles.popularCard} activeOpacity={0.8}>
            <View style={styles.popularImageContainer}>
              <Image source={{ uri: 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?q=80&w=600&auto=format&fit=crop' }} style={styles.popularImage} />
            </View>
            <View style={styles.popularContent}>
              <View style={styles.badgeContainer}>
                <Typography variant="label" color="#10b981" style={styles.badgeText}>Bestseller</Typography>
              </View>
              <Typography variant="button" style={{ marginTop: 8 }}>Cuci Komplit (Cuci + Setrika)</Typography>
              <Typography variant="label" color={Colors.neutral.text} style={{ marginTop: 4 }}>Selesai dalam 2 hari, pakaian rapi dan wangi.</Typography>
              <View style={styles.priceContainer}>
                <Typography variant="button" color={Colors.primary[600]}>Rp 8.000 / kg</Typography>
                <TouchableOpacity style={styles.addButton}>
                  <Feather name="plus" size={16} color={Colors.neutral.white} />
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Top Up Modal Gimmick */}
      <Modal
        visible={showTopUpModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowTopUpModal(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setShowTopUpModal(false)}
        >
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHeader}>
              <Typography variant="headingMedium">Top Up YeLaun Pay</Typography>
              <TouchableOpacity onPress={() => setShowTopUpModal(false)}>
                <Feather name="x" size={24} color={Colors.neutral.text} />
              </TouchableOpacity>
            </View>

            <Typography variant="body" color={Colors.neutral.text} style={{ marginBottom: Layout.spacing.md }}>
              Pilih nominal isi ulang cepat:
            </Typography>

            <View style={styles.presetsGrid}>
              {presets.map((amount) => {
                const isActive = topUpAmount === amount;
                return (
                  <TouchableOpacity
                    key={amount}
                    style={[
                      styles.presetChip,
                      isActive && styles.presetChipActive
                    ]}
                    onPress={() => selectPreset(amount)}
                  >
                    <Typography 
                      variant="button" 
                      color={isActive ? Colors.primary[900] : Colors.neutral.text}
                      style={{ fontSize: 13 }}
                    >
                      Rp {amount.toLocaleString('id-ID')}
                    </Typography>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Typography variant="body" color={Colors.neutral.text} style={{ marginTop: Layout.spacing.sm, marginBottom: Layout.spacing.sm }}>
              Atau masukkan nominal kustom:
            </Typography>

            <View style={styles.customInputContainer}>
              <Typography variant="headingMedium" color={Colors.neutral.text} style={{ marginRight: 8, fontSize: 16 }}>Rp</Typography>
              <TextInput
                style={styles.customInput}
                placeholder="Contoh: 2500"
                keyboardType="numeric"
                value={customAmount}
                onChangeText={handleCustomAmountChange}
              />
            </View>

            <TouchableOpacity 
              style={[
                styles.submitButton,
                isSubmitting && styles.submitButtonDisabled
              ]}
              disabled={isSubmitting}
              onPress={handleTopUp}
            >
              <Typography variant="button" color={Colors.primary[900]}>
                {isSubmitting ? 'Memproses...' : 'Top Up Sekarang'}
              </Typography>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Point Exchange Modal */}
      <Modal
        visible={showPointsModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowPointsModal(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setShowPointsModal(false)}
        >
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHeader}>
              <Typography variant="headingMedium">Tukar Poin YeLaun</Typography>
              <TouchableOpacity onPress={() => setShowPointsModal(false)}>
                <Feather name="x" size={24} color={Colors.neutral.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.pointsBalanceContainer}>
              <MaterialCommunityIcons name="star-circle" size={32} color="#f59e0b" />
              <View style={{ marginLeft: 12 }}>
                <Typography variant="label" color={Colors.neutral.text}>Total Poin Anda</Typography>
                <Typography variant="headingMedium" color={Colors.neutral.text} style={{ fontSize: 22 }}>
                  {points.toLocaleString('id-ID')} Poin
                </Typography>
              </View>
            </View>

            <Typography variant="body" color={Colors.neutral.text} style={{ marginBottom: Layout.spacing.md }}>
              Pilih voucher yang ingin ditukarkan:
            </Typography>

            {/* Voucher Option 1 */}
            <TouchableOpacity 
              style={[
                styles.voucherExchangeCard,
                points < 1000 && styles.voucherExchangeCardDisabled
              ]}
              onPress={() => handleExchangePoints(1000, 10)}
            >
              <View style={styles.voucherInfoLeft}>
                <View style={styles.voucherIconBg}>
                  <MaterialCommunityIcons name="ticket-percent" size={24} color={Colors.primary[600]} />
                </View>
                <View style={{ marginLeft: 12 }}>
                  <Typography variant="button">Voucher Diskon 10%</Typography>
                  <Typography variant="label" color={Colors.neutral.text}>Min. transaksi tanpa batas</Typography>
                </View>
              </View>
              <View style={styles.voucherPriceTag}>
                <Typography variant="button" color={Colors.primary[900]} style={{ fontSize: 11 }}>1.000 Poin</Typography>
              </View>
            </TouchableOpacity>

            {/* Voucher Option 2 */}
            <TouchableOpacity 
              style={[
                styles.voucherExchangeCard,
                points < 2500 && styles.voucherExchangeCardDisabled
              ]}
              onPress={() => handleExchangePoints(2500, 30)}
            >
              <View style={styles.voucherInfoLeft}>
                <View style={styles.voucherIconBg}>
                  <MaterialCommunityIcons name="ticket-percent" size={24} color={Colors.primary[600]} />
                </View>
                <View style={{ marginLeft: 12 }}>
                  <Typography variant="button">Voucher Diskon 30%</Typography>
                  <Typography variant="label" color={Colors.neutral.text}>Min. transaksi tanpa batas</Typography>
                </View>
              </View>
              <View style={styles.voucherPriceTag}>
                <Typography variant="button" color={Colors.primary[900]} style={{ fontSize: 11 }}>2.500 Poin</Typography>
              </View>
            </TouchableOpacity>

            {/* Owned Coupons Info */}
            <View style={styles.ownedCouponsContainer}>
              <Typography variant="label" color={Colors.neutral.text}>
                Kupon Saya: <Typography variant="button" color={Colors.primary[600]}>{coupons.length} Kupon Aktif</Typography>
              </Typography>
            </View>

            <TouchableOpacity 
              style={styles.closeModalButton}
              onPress={() => setShowPointsModal(false)}
            >
              <Typography variant="button" color={Colors.neutral.text}>Kembali</Typography>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.primary[400],
  },
  container: {
    flex: 1,
    backgroundColor: Colors.neutral.background,
  },
  headerBackground: {
    backgroundColor: Colors.primary[400],
    paddingHorizontal: Layout.spacing.lg,
    paddingBottom: 50,
    borderBottomLeftRadius: Layout.borderRadius.xl,
    borderBottomRightRadius: Layout.borderRadius.xl,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 14,
    opacity: 0.9,
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.status.error,
    borderWidth: 1.5,
    borderColor: Colors.primary[400],
  },
  walletCardWrapper: {
    paddingHorizontal: Layout.spacing.lg,
    marginTop: -30,
    marginBottom: Layout.spacing.md,
    zIndex: 10,
  },
  walletCard: {
    backgroundColor: Colors.neutral.white,
    borderRadius: Layout.borderRadius.md,
    flexDirection: 'row',
    padding: Layout.spacing.md,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  walletItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletText: {
    marginLeft: 12,
    flex: 1,
  },
  divider: {
    width: 1,
    backgroundColor: Colors.neutral.border,
    marginHorizontal: Layout.spacing.sm,
  },
  menuContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Layout.spacing.md,
    paddingTop: Layout.spacing.sm,
    paddingBottom: Layout.spacing.lg,
    backgroundColor: Colors.neutral.white,
    marginBottom: Layout.spacing.sm,
  },
  menuItem: {
    width: '25%',
    alignItems: 'center',
    marginBottom: Layout.spacing.lg,
  },
  menuIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  menuText: {
    textAlign: 'center',
    fontSize: 11,
  },
  sectionContainer: {
    paddingVertical: Layout.spacing.md,
    backgroundColor: Colors.neutral.white,
    marginBottom: Layout.spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Layout.spacing.lg,
    marginBottom: Layout.spacing.md,
  },
  sectionTitle: {
    paddingHorizontal: Layout.spacing.lg,
    marginBottom: Layout.spacing.md,
  },
  promoScrollContent: {
    paddingHorizontal: Layout.spacing.lg,
  },
  promoCard: {
    width: width * 0.8,
    height: 150,
    borderRadius: Layout.borderRadius.md,
    overflow: 'hidden',
    marginRight: Layout.spacing.md,
    backgroundColor: Colors.neutral.border,
  },
  promoImage: {
    width: '100%',
    height: '100%',
  },
  promoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Layout.spacing.md,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  popularCard: {
    marginHorizontal: Layout.spacing.lg,
    backgroundColor: Colors.neutral.white,
    borderRadius: Layout.borderRadius.md,
    flexDirection: 'row',
    padding: Layout.spacing.md,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
  },
  popularImageContainer: {
    width: 80,
    height: 80,
    borderRadius: Layout.borderRadius.sm,
    overflow: 'hidden',
    marginRight: Layout.spacing.md,
  },
  popularImage: {
    width: '100%',
    height: '100%',
  },
  popularContent: {
    flex: 1,
  },
  badgeContainer: {
    alignSelf: 'flex-start',
    backgroundColor: '#d1fae5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 10,
    fontFamily: 'DMSans_500Medium',
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  addButton: {
    backgroundColor: Colors.primary[600],
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.neutral.white,
    borderTopLeftRadius: Layout.borderRadius.xl,
    borderTopRightRadius: Layout.borderRadius.xl,
    padding: Layout.spacing.lg,
    paddingBottom: Platform.OS === 'ios' ? 40 : Layout.spacing.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Layout.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral.border,
    paddingBottom: Layout.spacing.sm,
  },
  presetsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
    marginBottom: Layout.spacing.sm,
  },
  presetChip: {
    width: '48%',
    paddingVertical: Layout.spacing.md,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    borderRadius: Layout.borderRadius.md,
    alignItems: 'center',
    backgroundColor: Colors.neutral.background,
  },
  presetChipActive: {
    borderColor: Colors.primary[400],
    backgroundColor: Colors.primary[100],
  },
  customInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    borderRadius: Layout.borderRadius.md,
    paddingHorizontal: Layout.spacing.md,
    height: 50,
    backgroundColor: Colors.neutral.background,
    marginBottom: Layout.spacing.lg,
  },
  customInput: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    fontFamily: 'DMSans_500Medium',
  },
  submitButton: {
    backgroundColor: Colors.primary[400],
    height: 50,
    borderRadius: Layout.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  pointsBalanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.neutral.background,
    padding: Layout.spacing.md,
    borderRadius: Layout.borderRadius.md,
    marginBottom: Layout.spacing.lg,
  },
  voucherExchangeCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    borderRadius: Layout.borderRadius.md,
    padding: Layout.spacing.md,
    marginBottom: Layout.spacing.md,
    backgroundColor: Colors.neutral.white,
  },
  voucherExchangeCardDisabled: {
    opacity: 0.5,
    backgroundColor: Colors.neutral.background,
  },
  voucherInfoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  voucherIconBg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  voucherPriceTag: {
    backgroundColor: Colors.primary[400],
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  ownedCouponsContainer: {
    marginTop: Layout.spacing.md,
    paddingVertical: Layout.spacing.sm,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.neutral.border,
  },
  closeModalButton: {
    backgroundColor: Colors.neutral.background,
    height: 50,
    borderRadius: Layout.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Layout.spacing.md,
  },
});
