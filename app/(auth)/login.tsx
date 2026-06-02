import React, { useState } from 'react';
import { View, StyleSheet, TextInput, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Layout } from '@/constants/Theme';
import { Typography } from '@/components/ui/Typography';
import { Button } from '@/components/ui/Button';
import { supabase } from '@/lib/supabase';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Silakan isi email dan kata sandi');
      return;
    }
    
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      Alert.alert('Login Gagal', error.message);
      setLoading(false);
    } else {
      setLoading(false);
      router.replace('/(tabs)');
    }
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
          <Typography variant="label" style={styles.label}>Email</Typography>
          <TextInput
            style={styles.input}
            placeholder="Masukkan email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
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
          title={loading ? "Memproses..." : "Masuk"} 
          onPress={handleLogin}
          style={styles.loginButton}
          disabled={loading}
        />

        <Button 
          title="Belum punya akun? Daftar" 
          variant="ghost" 
          onPress={() => router.push('/(auth)/register')}
          disabled={loading}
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
