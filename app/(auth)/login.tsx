import React, { useState } from 'react';
import { View, StyleSheet, TextInput, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Layout } from '@/constants/Theme';
import { Typography } from '@/components/ui/Typography';
import { Button } from '@/components/ui/Button';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    // Navigate to tabs after "login"
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logoPlaceholder}>
          <Typography variant="heading" color={Colors.neutral.white}>YL</Typography>
        </View>
        <Typography variant="heading">Masuk YeLaun</Typography>
        <Typography variant="body" color={Colors.neutral.text} style={{ marginTop: Layout.spacing.sm }}>
          Silakan masuk untuk mulai memesan laundry.
        </Typography>
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Typography variant="label" style={styles.label}>Email / No. HP</Typography>
          <TextInput
            style={styles.input}
            placeholder="Masukkan email atau No. HP"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View style={styles.inputGroup}>
          <Typography variant="label" style={styles.label}>Kata Sandi</Typography>
          <TextInput
            style={styles.input}
            placeholder="Masukkan kata sandi"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
        </View>

        <Button 
          title="Masuk" 
          onPress={handleLogin}
          style={styles.loginButton}
        />

        <Button 
          title="Belum punya akun? Daftar" 
          variant="ghost" 
          onPress={() => {}}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral.background,
    padding: Layout.spacing.lg,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: Layout.spacing.xxl,
  },
  logoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary[400],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Layout.spacing.lg,
  },
  form: {
    backgroundColor: Colors.neutral.white,
    padding: Layout.spacing.lg,
    borderRadius: Layout.borderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
  },
  inputGroup: {
    marginBottom: Layout.spacing.md,
  },
  label: {
    marginBottom: Layout.spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.neutral.border,
    borderRadius: Layout.borderRadius.md,
    padding: Layout.spacing.md,
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
  },
  loginButton: {
    marginTop: Layout.spacing.md,
    marginBottom: Layout.spacing.sm,
  },
});
