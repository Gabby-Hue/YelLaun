import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Colors, Layout } from '@/constants/Theme';
import { Typography } from '@/components/ui/Typography';
import { Button } from '@/components/ui/Button';

export default function ProfileScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Typography variant="headingMedium">Profil</Typography>
      </View>
      <View style={styles.content}>
        <View style={styles.userInfo}>
          <View style={styles.avatarPlaceholder}>
            <Typography variant="heading" color={Colors.neutral.white}>S</Typography>
          </View>
          <View style={styles.userDetails}>
            <Typography variant="headingMedium">Sari</Typography>
            <Typography variant="body" color={Colors.neutral.text}>081234567890</Typography>
          </View>
        </View>
        
        <View style={styles.actions}>
          <Button title="Edit Profil" variant="outline" style={styles.actionButton} />
          <Button title="Bantuan" variant="outline" style={styles.actionButton} />
          <Button title="Keluar" variant="secondary" />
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
    paddingTop: Layout.spacing.xxl,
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
