import { Stack } from 'expo-router';

export default function MainLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="entrada"
        options={{
          title: 'Nueva Entrada',
          headerBackVisible: true,
        }}
      />
      <Stack.Screen
        name="salida"
        options={{
          title: 'Registrar Salida',
          headerBackVisible: true,
        }}
      />
      <Stack.Screen
        name="montacargas/[id]"
        options={{
          title: 'Detalle del montacargas',
          headerBackVisible: true,
        }}
      />
    </Stack>
  );
}
