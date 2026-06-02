import React from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Layout } from '@/constants/Theme';
import { Typography } from '@/components/ui/Typography';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, profile, signOut } = useAuthStore();
  const insets = useSafeAreaInsets();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace('/(auth)/login');
    } catch (error: any) {
      Alert.alert('Error', 'Gagal keluar: ' + error.message);
    }
  };

  const initial = profile?.full_name ? profile.full_name.charAt(0).toUpperCase() : (user?.email ? user.email.charAt(0).toUpperCase() : 'U');

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 20) }]}>
        <Typography variant="headingMedium">Profil</Typography>
      </View>
      <View style={styles.content}>
        <View style={styles.userInfo}>
          <View style={styles.avatarPlaceholder}>
            <Typography variant="heading" color={Colors.neutral.white}>{initial}</Typography>
          </View>
          <View style={styles.userDetails}>
            <Typography variant="headingMedium">{profile?.full_name || 'Pengguna'}</Typography>
            <Typography variant="body" color={Colors.neutral.text}>{user?.email || 'Belum ada email'}</Typography>
          </View>
        </View>
        
        <View style={styles.actions}>
          <Button title="Edit Profil" variant="outline" style={styles.actionButton} />
          <Button title="Bantuan" variant="outline" style={styles.actionButton} />
          <Button title="Keluar" variant="secondary" onPress={handleSignOut} />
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
  header: {
    padding: Layout.spacing.lg,
    paddingBottom: Layout.spacing.lg,
    backgroundColor: Colors.neutral.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral.border,
  },
  content: {
    padding: Layout.spacing.lg,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Layout.spacing.xxl,
  },
  avatarPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary[400],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Layout.spacing.md,
  },
  userDetails: {
    flex: 1,
  },
  actions: {
    gap: Layout.spacing.md,
  },
  actionButton: {
    marginBottom: Layout.spacing.md,
  },
});
