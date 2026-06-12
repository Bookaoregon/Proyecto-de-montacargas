import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView } from 'react-native';
import { useAuth } from '@/features/auth/use-auth';
import { BigButton } from '@/components/big-button';
import { Spacing } from '@/constants/theme';

export default function LoginScreen() {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const { iniciarSesion } = useAuth();

  const handleLogin = async () => {
    // Validar que los campos no estén vacíos
    if (!correo.trim() || !contrasena.trim()) {
      setError('Escribe tu correo y contraseña.');
      return;
    }

    // Limpiar error anterior
    setError(null);
    setCargando(true);

    try {
      const { error: errorAuth } = await iniciarSesion(correo, contrasena);
      if (errorAuth) {
        setError(errorAuth);
      }
      // Si no hay error, el router automático redirige gracias a Stack.Protected
    } finally {
      setCargando(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: '#0D2C54' }]}>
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
            value={correo}
            onChangeText={setCorreo}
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
            value={contrasena}
            onChangeText={setContrasena}
            secureTextEntry
            autoCapitalize="none"
          />
        </View>

        {/* Login Button */}
        <BigButton
          title="Iniciar sesión"
          onPress={handleLogin}
          variant="primary"
          disabled={cargando}
        />

        {/* Error message */}
        {error && (
          <Text style={styles.errorText}>{error}</Text>
        )}
      </ScrollView>
    </View>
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
  errorText: {
    color: '#FF8A80',
    fontSize: 14,
    textAlign: 'center',
    marginTop: Spacing.three,
  },
});
