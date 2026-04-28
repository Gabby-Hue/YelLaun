import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Image, Dimensions, Platform, SafeAreaView, StatusBar } from 'react-native';
import { Colors, Layout } from '@/constants/Theme';
import { Typography } from '@/components/ui/Typography';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { Link } from 'expo-router';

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
];

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.primary[400]} />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View style={styles.headerBackground}>
          <View style={styles.headerTop}>
            <View>
              <Typography variant="body" color={Colors.primary[900]} style={styles.greeting}>Selamat Datang,</Typography>
              <Typography variant="headingMedium" color={Colors.primary[900]}>Budi Santoso</Typography>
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
            <View style={styles.walletItem}>
              <Feather name="credit-card" size={24} color={Colors.primary[600]} />
              <View style={styles.walletText}>
                <Typography variant="label" color={Colors.neutral.text}>YeLaun Pay</Typography>
                <Typography variant="button" color={Colors.neutral.text}>Rp 150.000</Typography>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.walletItem}>
              <MaterialCommunityIcons name="star-circle" size={26} color="#f59e0b" />
              <View style={styles.walletText}>
                <Typography variant="label" color={Colors.neutral.text}>Poin</Typography>
                <Typography variant="button" color={Colors.neutral.text}>2.450</Typography>
              </View>
            </View>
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
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.promoScrollContent}
            snapToInterval={width * 0.8 + 16}
            decelerationRate="fast"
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
    </SafeAreaView>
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
    paddingTop: Platform.OS === 'android' ? 20 : 0,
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
    opacity: 0.8,
  },
  headerIcons: {
    flexDirection: 'row',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.3)',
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
    backgroundColor: '#ef4444',
    borderWidth: 1,
    borderColor: Colors.primary[400],
  },
  walletCardWrapper: {
    paddingHorizontal: Layout.spacing.lg,
    marginTop: -30, // Pulls the card up to overlap the header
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
});
