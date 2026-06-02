import React, { useState } from 'react';
import { View, StyleSheet, TextInput, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Layout } from '@/constants/Theme';
import { Typography } from '@/components/ui/Typography';
import { Button } from '@/components/ui/Button';
import { supabase } from '@/lib/supabase';

export default function RegisterScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!email || !password || !name) {
      Alert.alert('Error', 'Silakan lengkapi semua kolom');
      return;
    }
    
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Kata sandi tidak cocok');
      return;
    }

    setLoading(true);
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        }
      }
    });

    if (error) {
      Alert.alert('Pendaftaran Gagal', error.message);
      setLoading(false);
    } else {
      setLoading(false);
      Alert.alert('Sukses', 'Akun berhasil dibuat. Anda dapat langsung masuk.', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Typography variant="heading">Daftar YeLaun</Typography>
        <Typography variant="body" color={Colors.neutral.text} style={{ marginTop: Layout.spacing.sm, textAlign: 'center' }}>
          Buat akun baru untuk mulai menggunakan layanan kami.
        </Typography>
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Typography variant="label" style={styles.label}>Nama Lengkap</Typography>
          <TextInput
            style={styles.input}
            placeholder="Masukkan nama lengkap"
            value={name}
            onChangeText={setName}
          />
        </View>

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

        <View style={styles.inputGroup}>
          <Typography variant="label" style={styles.label}>Konfirmasi Kata Sandi</Typography>
          <TextInput
            style={styles.input}
            placeholder="Ketik ulang kata sandi"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
        </View>

        <Button 
          title={loading ? "Mendaftar..." : "Daftar"} 
          onPress={handleRegister}
          style={styles.registerButton}
          disabled={loading}
        />

        <Button 
          title="Sudah punya akun? Masuk" 
          variant="ghost" 
          onPress={() => router.back()}
          disabled={loading}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: Colors.neutral.background,
    padding: Layout.spacing.lg,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: Layout.spacing.xl,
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
  registerButton: {
    marginTop: Layout.spacing.md,
    marginBottom: Layout.spacing.sm,
  },
});
