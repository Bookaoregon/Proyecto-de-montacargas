import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Colors, Spacing } from '@/constants/theme';

export default function MontacargasDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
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
          Montacargas
        </Text>

        {/* ID */}
        <Text style={[styles.id, { color: colors.textSecondary }]}>
          ID: {id}
        </Text>

        {/* Descripción */}
        <Text style={[styles.description, { color: colors.text }]}>
          Ficha completa con fotos, diagnóstico e historial — Sesión 3+.
        </Text>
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
    marginBottom: 8,
  },
  id: {
    fontSize: 14,
    marginBottom: 24,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
});
