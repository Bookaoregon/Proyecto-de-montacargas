import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  useColorScheme,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { Colors, Spacing } from '@/constants/theme';

export default function SearchScreen() {
  const [search, setSearch] = useState('');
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
        {/* TextInput de búsqueda */}
        <TextInput
          style={[
            styles.searchInput,
            {
              backgroundColor: colors.backgroundElement,
              color: colors.text,
              borderColor: colors.backgroundSelected,
            },
          ]}
          placeholder="Número de serie…"
          placeholderTextColor={colors.textSecondary}
          value={search}
          onChangeText={setSearch}
          autoCapitalize="characters"
        />

        {/* Estado vacío */}
        {search.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              Escribe un número de serie para buscar.
            </Text>
            <Text
              style={[styles.emptySubtitle, { color: colors.textSecondary }]}
            >
              Los resultados aparecerán en menos de 2 segundos.
            </Text>
          </View>
        )}

        {/* Nota sobre la búsqueda real */}
        <Text style={[styles.note, { color: colors.textSecondary }]}>
          La búsqueda real (Supabase ilike + índice) se conecta en la Sesión 6.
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
  searchInput: {
    height: 56,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
    borderWidth: 1,
    marginBottom: 32,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 80,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  note: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 24,
    fontStyle: 'italic',
  },
});
