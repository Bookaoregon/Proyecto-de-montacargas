import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { Colors, Spacing } from '@/constants/theme';
import { ResumenInventario } from '@/types/database';

// Demo data: todos los valores en 0 hasta conectar con Supabase (Sesión 6)
const resumenDemo: ResumenInventario = {
  en_stock: 0,
  en_restauracion: 0,
  vendidos: 0,
  valor_total_stock: 0,
};

export default function ReportesScreen() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];

  // Formatea valor como moneda MXN
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
    }).format(value);
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Título */}
        <Text style={[styles.title, { color: colors.text }]}>Reportes</Text>

        {/* Grid de tarjetas */}
        <View style={styles.grid}>
          {/* Tarjeta 1: Valor del inventario */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.backgroundElement },
            ]}
          >
            <Text style={[styles.cardLabel, { color: colors.textSecondary }]}>
              Valor del inventario
            </Text>
            <Text style={[styles.cardValue, { color: colors.text }]}>
              {formatCurrency(resumenDemo.valor_total_stock)}
            </Text>
          </View>

          {/* Tarjeta 2: En stock */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.backgroundElement },
            ]}
          >
            <Text style={[styles.cardLabel, { color: colors.textSecondary }]}>
              En stock
            </Text>
            <Text style={[styles.cardValue, { color: colors.text }]}>
              {resumenDemo.en_stock}
            </Text>
          </View>

          {/* Tarjeta 3: En restauración */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.backgroundElement },
            ]}
          >
            <Text style={[styles.cardLabel, { color: colors.textSecondary }]}>
              En restauración
            </Text>
            <Text style={[styles.cardValue, { color: colors.text }]}>
              {resumenDemo.en_restauracion}
            </Text>
          </View>

          {/* Tarjeta 4: Vendidos */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.backgroundElement },
            ]}
          >
            <Text style={[styles.cardLabel, { color: colors.textSecondary }]}>
              Vendidos
            </Text>
            <Text style={[styles.cardValue, { color: colors.text }]}>
              {resumenDemo.vendidos}
            </Text>
          </View>
        </View>

        {/* Nota */}
        <Text style={[styles.note, { color: colors.textSecondary }]}>
          Datos reales conectados a Supabase en la Sesión 6.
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 32,
  },
  card: {
    flex: 1,
    minWidth: '48%',
    borderRadius: 16,
    padding: Spacing.four,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardLabel: {
    fontSize: 12,
    marginBottom: 12,
    textAlign: 'center',
  },
  cardValue: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  note: {
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
