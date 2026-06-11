import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { BigButton } from '@/components/big-button';
import { Colors, Spacing } from '@/constants/theme';

export default function BitacoraScreen() {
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
          Bitácora diaria
        </Text>

        {/* Explicación */}
        <Text style={[styles.description, { color: colors.textSecondary }]}>
          Aquí registrarás el trabajo realizado a cada montacargas, con fotos.
        </Text>

        {/* Botón (deshabilitado) */}
        <View style={styles.buttonContainer}>
          <BigButton
            title="Nueva entrada de bitácora"
            variant="success"
            disabled={true}
            onPress={() => {}}
          />
        </View>

        {/* Nota */}
        <Text style={[styles.note, { color: colors.textSecondary }]}>
          Disponible en la Sesión 5.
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
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 32,
  },
  buttonContainer: {
    marginBottom: 24,
  },
  note: {
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
