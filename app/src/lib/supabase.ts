import 'react-native-url-polyfill/auto';

import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    'Supabase sin configurar: crea el archivo app/.env a partir de app/.env.example.'
  );
}

// La sesión (tokens JWT) se guarda cifrada en el almacén seguro del teléfono
// (Keychain en iOS, Keystore en Android). En web SecureStore no existe.
// Pendiente Sesión 2: la sesión de Supabase puede superar los 2048 bytes que
// SecureStore garantiza en Android; migrar al patrón clave-AES-en-SecureStore
// + blob cifrado en AsyncStorage.
const almacenSeguro = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: async (key: string, value: string) => {
    await SecureStore.setItemAsync(key, value);
  },
  removeItem: async (key: string) => {
    await SecureStore.deleteItemAsync(key);
  },
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: Platform.OS === 'web' ? undefined : almacenSeguro,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
