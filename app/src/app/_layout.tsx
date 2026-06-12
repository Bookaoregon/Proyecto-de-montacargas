import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { ProveedorAuth, useAuth } from '@/features/auth/use-auth';

const queryClient = new QueryClient();

// Mantiene visible la pantalla de arranque hasta saber si hay sesión guardada;
// evita el parpadeo login→home al abrir la app ya autenticado.
SplashScreen.preventAutoHideAsync().catch(() => {});

function ControladorSplash() {
  const { cargando } = useAuth();
  useEffect(() => {
    if (!cargando) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [cargando]);
  return null;
}

function NavegacionRaiz() {
  const { sesion, cargando } = useAuth();

  if (cargando) {
    return null; // el splash sigue en pantalla mientras se restaura la sesión
  }

  // Stack.Protected: cuando el guard cambia, expo-router redirige solo y borra
  // del historial las rutas que dejaron de estar disponibles.
  return (
    <Stack>
      <Stack.Protected guard={!sesion}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={!!sesion}>
        <Stack.Screen name="(main)" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <QueryClientProvider client={queryClient}>
      <ProveedorAuth>
        <ControladorSplash />
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <NavegacionRaiz />
        </ThemeProvider>
      </ProveedorAuth>
    </QueryClientProvider>
  );
}
