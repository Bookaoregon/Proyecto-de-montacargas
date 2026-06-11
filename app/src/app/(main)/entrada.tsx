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

const steps = [
  {
    number: 1,
    title: 'Número de serie',
  },
  {
    number: 2,
    title: 'Fotos (mínimo 8) — estéticas y mecánicas',
  },
  {
    number: 3,
    title:
      'Diagnóstico — fallas mecánicas, detalles estéticos y qué funciona',
  },
  {
    number: 4,
    title: 'Confirmación',
  },
];

export default function EntradaScreen() {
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
          Alta de montacargas
        </Text>

        {/* Lista de pasos */}
        <View style={styles.stepsContainer}>
          {steps.map((step) => (
            <View
              key={step.number}
              style={[
                styles.stepCard,
                { backgroundColor: colors.backgroundElement },
              ]}
            >
              <View
                style={[
                  styles.stepNumber,
                  { backgroundColor: colors.primary },
                ]}
              >
                <Text
                  style={[
                    styles.stepNumberText,
                    {
                      color: scheme === 'dark' ? '#0D2C54' : '#FFFFFF',
                    },
                  ]}
                >
                  {step.number}
                </Text>
              </View>
              <Text style={[styles.stepTitle, { color: colors.text }]}>
                {step.title}
              </Text>
            </View>
          ))}
        </View>

        {/* Botón (deshabilitado) */}
        <View style={styles.buttonContainer}>
          <BigButton
            title="Comenzar registro"
            variant="success"
            disabled={true}
            onPress={() => {}}
          />
        </View>

        {/* Nota */}
        <Text style={[styles.note, { color: colors.textSecondary }]}>
          El registro con fotos se habilita en la Sesión 3.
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
    marginBottom: 24,
  },
  stepsContainer: {
    gap: 12,
    marginBottom: 32,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 16,
    padding: Spacing.four,
    gap: 16,
  },
  stepNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberText: {
    fontSize: 16,
    fontWeight: '700',
  },
  stepTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
    paddingTop: 4,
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
