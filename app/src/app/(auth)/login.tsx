import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  useColorScheme,
  SafeAreaView,
  ScrollView,
  Pressable,
} from 'react-native';
import { router } from 'expo-router';
import { BigButton } from '@/components/big-button';
import { Colors, Spacing } from '@/constants/theme';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  const handleLogin = () => {
    // Por ahora, saltamos directamente al main sin validar
    // La autenticación real se conecta en la Sesión 2
    router.replace('/(main)');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#0D2C54' }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo placeholder */}
        <View style={styles.logoContainer}>
          <View style={[styles.logoCircle, { borderColor: '#FFD100' }]}>
            <Text style={styles.logoText}>LOGO</Text>
          </View>
        </View>

        {/* Título */}
        <Text style={styles.title}>MontaStock</Text>

        {/* Subtítulo */}
        <Text style={styles.subtitle}>Control de inventario de montacargas</Text>

        {/* Form inputs */}
        <View style={styles.formContainer}>
          <TextInput
            style={[styles.input, { backgroundColor: '#16273B', color: '#FFFFFF' }]}
            placeholder="Correo electrónico"
            placeholderTextColor="#9FB0C3"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <TextInput
            style={[
              styles.input,
              { backgroundColor: '#16273B', color: '#FFFFFF', marginTop: Spacing.three },
            ]}
            placeholder="Contraseña"
            placeholderTextColor="#9FB0C3"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
          />
        </View>

        {/* Login Button */}
        <BigButton title="Iniciar sesión" onPress={handleLogin} variant="primary" />

        {/* Auth disclaimer */}
        <Text style={styles.disclaimer}>
          La autenticación real se conecta en la Sesión 2.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D2C54',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.four,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    color: '#FFD100',
    fontSize: 18,
    fontWeight: '700',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    color: '#9FB0C3',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 40,
  },
  formContainer: {
    marginBottom: 24,
  },
  input: {
    height: 56,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
    color: '#FFFFFF',
  },
  disclaimer: {
    color: '#9FB0C3',
    fontSize: 12,
    textAlign: 'center',
    marginTop: Spacing.four,
    marginBottom: Spacing.three,
  },
});
