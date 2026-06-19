import 'react-native-url-polyfill/auto';

import { createClient, processLock } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import { AlmacenSesionSegura } from './almacen-sesion';

// Valores de respaldo: si falta el .env la app arranca (y avisa) en lugar de
// reventar, porque createClient lanza un error con URL vacía.
const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://sin-configurar.supabase.co';
const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? 'clave-sin-configurar';

if (!process.env.EXPO_PUBLIC_SUPABASE_URL || !process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY) {
  // Fuera de desarrollo, abortar: con los valores de respaldo la app mandaría el
  // correo y la contraseña del login al dominio placeholder. Es preferible que una
  // build mal configurada falle al arrancar a que filtre credenciales en silencio.
  if (!__DEV__) {
    throw new Error('Supabase sin configurar: falta app/.env. Build inválida.');
  }
  console.warn(
    'Supabase sin configurar: crea el archivo app/.env a partir de app/.env.example.'
  );
}

const esWeb = Platform.OS === 'web';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // En el teléfono la sesión va cifrada: clave AES-256 en el Keychain/Keystore
    // (expo-secure-store) y el blob cifrado en AsyncStorage — patrón oficial de
    // Supabase que esquiva el límite de 2048 bytes de SecureStore en Android.
    // En web, supabase-js usa su almacenamiento por defecto del navegador.
    storage: esWeb ? undefined : new AlmacenSesionSegura(),
    autoRefreshToken: true,
    // En web NO se persiste la sesión: supabase-js la guardaría en localStorage en
    // texto plano, accesible a cualquier XSS. La web es solo herramienta de
    // desarrollo; en el teléfono la sesión sí persiste, cifrada (AlmacenSesionSegura).
    persistSession: !esWeb,
    detectSessionInUrl: false,
    // Evita condiciones de carrera al refrescar tokens fuera del navegador.
    lock: processLock,
  },
});

// Refresca los tokens solo mientras la app está en primer plano (patrón oficial
// de Supabase). Debe registrarse UNA sola vez; por eso vive aquí, junto al cliente.
if (!esWeb) {
  AppState.addEventListener('change', (estado) => {
    if (estado === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
