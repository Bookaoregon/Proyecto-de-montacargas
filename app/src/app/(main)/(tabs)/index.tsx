import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { BigButton } from '@/components/big-button';
import { Colors, Spacing } from '@/constants/theme';

export default function HomeScreen() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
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
      </ScrollView>
    </SafeAreaView>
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
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 32,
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
