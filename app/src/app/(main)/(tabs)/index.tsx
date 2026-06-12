import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  useColorScheme,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { BigButton } from '@/components/big-button';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/use-auth';

export default function HomeScreen() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];
  const { perfil, cerrarSesion } = useAuth();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Saludo con el nombre del perfil */}
        <Text style={[styles.saludo, { color: colors.textSecondary }]}>
          {perfil ? `Hola, ${perfil.nombre}` : 'Hola'}
        </Text>

        {/* Título */}
        <Text style={[styles.title, { color: colors.text }]}>
          ¿Qué quieres hacer?
        </Text>

        {/* Botones principales */}
        <View style={styles.buttonsContainer}>
          <BigButton
            title="Nueva Entrada"
            variant="success"
            onPress={() => router.push('/entrada')}
          />

          <BigButton
            title="Registrar Salida"
            variant="danger"
            onPress={() => router.push('/salida')}
            testID="btn-salida"
          />

          <BigButton
            title="Buscar montacargas"
            variant="primary"
            onPress={() => router.push('/buscador')}
            testID="btn-buscar"
          />
        </View>

        {/* Tarjeta de bitácora */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.backgroundElement },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Bitácora del día
          </Text>
          <Text style={[styles.cardText, { color: colors.textSecondary }]}>
            Disponible en la pestaña Bitácora.
          </Text>
        </View>

        {/* Cerrar sesión: Stack.Protected regresa solo al login al perder la sesión */}
        <Pressable
          accessibilityRole="button"
          testID="btn-cerrar-sesion"
          onPress={() => cerrarSesion()}
          style={styles.cerrarSesion}
        >
          <Text style={[styles.cerrarSesionTexto, { color: colors.danger }]}>
            Cerrar sesión
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.four,
  },
  saludo: {
    fontSize: 16,
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 32,
  },
  cerrarSesion: {
    marginTop: 32,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cerrarSesionTexto: {
    fontSize: 16,
    fontWeight: '600',
  },
  buttonsContainer: {
    gap: 16,
    marginBottom: 32,
  },
  card: {
    borderRadius: 16,
    padding: Spacing.four,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  cardText: {
    fontSize: 14,
    lineHeight: 20,
  },
});
