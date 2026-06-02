import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TextInput, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors, Layout } from '@/constants/Theme';
import { Typography } from '@/components/ui/Typography';
import { Button } from '@/components/ui/Button';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ServiceDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Kiloan state
  const [weight, setWeight] = useState(1);
  const [isExpress, setIsExpress] = useState(id === 'ekspres');

  // Carpet state
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');

  // Shoe state
  const [shoeVariant, setShoeVariant] = useState<'basic'|'premium'|'deep'>('basic');
  const [shoeQty, setShoeQty] = useState(1);

  // Satuan state
  const [satuanItems, setSatuanItems] = useState({
    sutra: 0,
    suit: 0,
    dress: 0,
    leather: 0
  });

  const updateSatuan = (key: keyof typeof satuanItems, increment: number) => {
    setSatuanItems(prev => ({
      ...prev,
      [key]: Math.max(0, prev[key] + increment)
    }));
  };

  useEffect(() => {
    if (id === 'ekspres') setIsExpress(true);
  }, [id]);

  const isKiloan = ['kering', 'basah', 'setrika', 'ekspres', 'lainnya'].includes(id as string);
  const isCarpet = id === 'karpet';
  const isShoe = id === 'sepatu';
  const isSatuan = id === 'satuan';

  const KILOAN_PRICE = 10000;
  const SETRIKA_PRICE = 5000;
  const CARPET_PRICE_PER_SQM = 30000;
  const SHOE_PRICES = {
    basic: 35000,
    premium: 60000,
    deep: 100000
  };
  const SATUAN_PRICES = {
    sutra: 40000,
    suit: 50000,
    dress: 70000,
    leather: 120000
  };

  const getServiceName = () => {
    switch(id) {
      case 'kering': return 'Laundry Kering';
      case 'basah': return 'Laundry Basah';
      case 'setrika': return 'Setrika Saja';
      case 'satuan': return 'Laundry Satuan';
      case 'karpet': return 'Cuci Karpet';
      case 'sepatu': return 'Cuci Sepatu';
      case 'ekspres': return 'Laundry Ekspres';
      default: return 'Layanan Laundry';
    }
  };

  const getPrice = () => {
    if (isCarpet) {
      const l = parseFloat(length) || 0;
      const w = parseFloat(width) || 0;
      return l * w * CARPET_PRICE_PER_SQM;
    }
    if (isShoe) {
      return SHOE_PRICES[shoeVariant] * shoeQty;
    }
    if (isSatuan) {
      return (
        (satuanItems.sutra * SATUAN_PRICES.sutra) +
        (satuanItems.suit * SATUAN_PRICES.suit) +
        (satuanItems.dress * SATUAN_PRICES.dress) +
        (satuanItems.leather * SATUAN_PRICES.leather)
      );
    }
    // Default to Kiloan
    const basePrice = id === 'setrika' ? SETRIKA_PRICE : KILOAN_PRICE;
    const multiplier = isExpress ? 1.5 : 1;
    return weight * basePrice * multiplier;
  };

  const renderKiloan = () => (
    <View style={styles.section}>
      <Typography variant="headingMedium" style={styles.sectionTitle}>Estimasi Berat (Kg)</Typography>
      <View style={styles.weightControl}>
        <Button 
          title="-" 
          variant="outline" 
          onPress={() => setWeight(w => Math.max(1, w - 1))} 
          style={styles.weightButton} 
        />
        <Typography variant="heading" style={styles.weightText}>{weight}</Typography>
        <Button 
          title="+" 
          variant="outline" 
          onPress={() => setWeight(w => w + 1)} 
          style={styles.weightButton} 
        />
      </View>
      {id !== 'setrika' && (
        <View style={styles.expressToggle}>
          <Typography variant="body">Layanan Ekspres (1.5x Harga)</Typography>
          <TouchableOpacity 
            style={[styles.checkbox, isExpress && styles.checkboxActive]} 
            onPress={() => setIsExpress(!isExpress)}
          >
            {isExpress && <View style={styles.checkboxInner} />}
          </TouchableOpacity>
        </View>
      )}
      <Typography variant="body" color={Colors.neutral.text} align="center" style={{marginTop: Layout.spacing.md}}>
        *Berat pasti akan ditimbang kembali oleh kurir kami.
      </Typography>
    </View>
  );

  const renderCarpet = () => (
    <View style={styles.section}>
      <Typography variant="headingMedium" style={styles.sectionTitle}>Ukuran Karpet</Typography>
      <View style={styles.inputRow}>
        <View style={styles.inputContainer}>
          <Typography variant="label">Panjang (m)</Typography>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={length}
            onChangeText={setLength}
            placeholder="0"
          />
        </View>
        <Typography variant="heading" style={styles.crossIcon}>×</Typography>
        <View style={styles.inputContainer}>
          <Typography variant="label">Lebar (m)</Typography>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={width}
            onChangeText={setWidth}
            placeholder="0"
          />
        </View>
      </View>
      <Typography variant="body" color={Colors.neutral.text} align="center" style={{marginTop: Layout.spacing.md}}>
        Rp {(CARPET_PRICE_PER_SQM).toLocaleString('id-ID')} / m²
      </Typography>
    </View>
  );

  const renderShoe = () => (
    <View style={styles.section}>
      <Typography variant="headingMedium" style={styles.sectionTitle}>Pilih Layanan Sepatu</Typography>
      
      <TouchableOpacity 
        style={[styles.variantCard, shoeVariant === 'basic' && styles.variantCardActive]}
        onPress={() => setShoeVariant('basic')}
      >
        <Typography variant="button" color={shoeVariant === 'basic' ? Colors.primary[900] : Colors.neutral.text}>Basic Clean</Typography>
        <Typography variant="body" color={shoeVariant === 'basic' ? Colors.primary[900] : Colors.neutral.text}>Rp {SHOE_PRICES.basic.toLocaleString('id-ID')}</Typography>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={[styles.variantCard, shoeVariant === 'premium' && styles.variantCardActive]}
        onPress={() => setShoeVariant('premium')}
      >
        <Typography variant="button" color={shoeVariant === 'premium' ? Colors.primary[900] : Colors.neutral.text}>Premium Clean</Typography>
        <Typography variant="body" color={shoeVariant === 'premium' ? Colors.primary[900] : Colors.neutral.text}>Rp {SHOE_PRICES.premium.toLocaleString('id-ID')}</Typography>
      </TouchableOpacity>

      <TouchableOpacity 
        style={[styles.variantCard, shoeVariant === 'deep' && styles.variantCardActive]}
        onPress={() => setShoeVariant('deep')}
      >
        <Typography variant="button" color={shoeVariant === 'deep' ? Colors.primary[900] : Colors.neutral.text}>Deep Clean</Typography>
        <Typography variant="body" color={shoeVariant === 'deep' ? Colors.primary[900] : Colors.neutral.text}>Rp {SHOE_PRICES.deep.toLocaleString('id-ID')}</Typography>
      </TouchableOpacity>

      <View style={[styles.weightControl, {marginTop: Layout.spacing.lg}]}>
        <Button 
          title="-" 
          variant="outline" 
          onPress={() => setShoeQty(w => Math.max(1, w - 1))} 
          style={styles.weightButton} 
        />
        <Typography variant="heading" style={styles.weightText}>{shoeQty} Pasang</Typography>
        <Button 
          title="+" 
          variant="outline" 
          onPress={() => setShoeQty(w => w + 1)} 
          style={styles.weightButton} 
        />
      </View>
    </View>
  );

  const renderSatuanItem = (label: string, price: number, key: keyof typeof satuanItems) => (
    <View style={styles.satuanRow}>
      <View>
        <Typography variant="button">{label}</Typography>
        <Typography variant="body" color={Colors.neutral.text}>Rp {price.toLocaleString('id-ID')}</Typography>
      </View>
      <View style={styles.satuanControl}>
        <TouchableOpacity style={styles.satuanBtn} onPress={() => updateSatuan(key, -1)}>
          <Typography variant="button">-</Typography>
        </TouchableOpacity>
        <Typography variant="button" style={styles.satuanQty}>{satuanItems[key]}</Typography>
        <TouchableOpacity style={styles.satuanBtn} onPress={() => updateSatuan(key, 1)}>
          <Typography variant="button">+</Typography>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderSatuan = () => (
    <View style={styles.section}>
      <Typography variant="headingMedium" style={styles.sectionTitle}>Pilih Item Pakaian</Typography>
      {renderSatuanItem('Sutra / Wool', SATUAN_PRICES.sutra, 'sutra')}
      {renderSatuanItem('Suit / Blazer', SATUAN_PRICES.suit, 'suit')}
      {renderSatuanItem('Dress', SATUAN_PRICES.dress, 'dress')}
      {renderSatuanItem('Leather Jacket', SATUAN_PRICES.leather, 'leather')}
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll}>
        <View style={styles.header}>
          <Typography variant="heading">{getServiceName()}</Typography>
          <Typography variant="body" color={Colors.neutral.text} style={{ marginTop: Layout.spacing.sm }}>
            Layanan {getServiceName().toLowerCase()} dengan harga terjangkau dan proses yang cepat.
          </Typography>
        </View>
        
        {isKiloan && renderKiloan()}
        {isCarpet && renderCarpet()}
        {isShoe && renderShoe()}
        {isSatuan && renderSatuan()}
        
        <View style={styles.summary}>
          <Typography variant="body">Estimasi Harga</Typography>
          <Typography variant="headingMedium">Rp {getPrice().toLocaleString('id-ID')}</Typography>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, Layout.spacing.lg) }]}>
        <Button 
          title="Lanjut ke Pemesanan" 
          onPress={() => {
            router.push({
              pathname: '/checkout',
              params: {
                serviceId: id,
                serviceName: getServiceName(),
                price: getPrice(),
              }
            });
          }}
          disabled={getPrice() === 0}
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
  header: {
    padding: Layout.spacing.lg,
    backgroundColor: Colors.neutral.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral.border,
  },
  section: {
    padding: Layout.spacing.lg,
    backgroundColor: Colors.neutral.white,
    marginTop: Layout.spacing.md,
  },
  sectionTitle: {
    marginBottom: Layout.spacing.md,
  },
  weightControl: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Layout.spacing.md,
  },
  weightButton: {
    minWidth: 64,
  },
  weightText: {
    width: 100,
    textAlign: 'center',
  },
  expressToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Layout.spacing.md,
    paddingTop: Layout.spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.neutral.border,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: Colors.neutral.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxActive: {
    borderColor: Colors.primary[400],
    backgroundColor: Colors.primary[400],
  },
  checkboxInner: {
    width: 12,
    height: 12,
    backgroundColor: Colors.primary[900],
    borderRadius: 2,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputContainer: {
    flex: 1,
    alignItems: 'center',
  },
  input: {
    width: '100%',
    height: 48,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    borderRadius: Layout.borderRadius.sm,
    marginTop: Layout.spacing.xs,
    paddingHorizontal: Layout.spacing.md,
    fontSize: 16,
    textAlign: 'center',
    backgroundColor: Colors.neutral.background,
  },
  crossIcon: {
    marginHorizontal: Layout.spacing.md,
    marginTop: 24,
  },
  variantCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Layout.spacing.md,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    borderRadius: Layout.borderRadius.sm,
    marginBottom: Layout.spacing.sm,
    backgroundColor: Colors.neutral.background,
  },
  variantCardActive: {
    borderColor: Colors.primary[400],
    backgroundColor: Colors.primary[100],
  },
  satuanRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Layout.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral.border,
  },
  satuanControl: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  satuanBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.neutral.background,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  satuanQty: {
    width: 40,
    textAlign: 'center',
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Layout.spacing.lg,
    backgroundColor: Colors.neutral.white,
    marginTop: Layout.spacing.md,
  },
  footer: {
    padding: Layout.spacing.lg,
    backgroundColor: Colors.neutral.white,
    borderTopWidth: 1,
    borderTopColor: Colors.neutral.border,
  },
});
