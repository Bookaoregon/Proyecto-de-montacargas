import 'react-native-get-random-values';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as aes from 'aes-js';
import * as SecureStore from 'expo-secure-store';

/**
 * AlmacenSesionSegura implementa el patrón oficial de Supabase "LargeSecureStore".
 *
 * Problema: el JSON de sesión de Supabase supera los 2048 bytes que expo-secure-store
 * garantiza en Android. Solución: guardar una clave AES aleatoria (pequeña, <32 bytes)
 * en SecureStore, y el valor cifrado (ilimitado) en AsyncStorage.
 *
 * Interfaz compatible con supabase-js Storage.
 */
export class AlmacenSesionSegura {
  /**
   * Cifra un valor con AES-256-CTR usando una clave generada aleatoriamente.
   * @param key - Clave identificadora en SecureStore (no se cifra)
   * @param value - Valor a cifrar
   * @returns Valor cifrado en hexadecimal, listo para AsyncStorage
   */
  private async _cifrar(key: string, value: string): Promise<string> {
    // Generar clave de 256 bits (32 bytes) aleatoriamente
    const claveBytes = new Uint8Array(32);
    crypto.getRandomValues(claveBytes);

    // Cifrar con AES-256 en modo CTR
    const cifrador = new aes.ModeOfOperation.ctr(claveBytes, new aes.Counter(1));
    const bytesValor = aes.utils.utf8.toBytes(value);
    const bytesCifrados = cifrador.encrypt(bytesValor);

    // Guardar la clave en hex en SecureStore (cabe siempre)
    const hexClave = aes.utils.hex.fromBytes(claveBytes);
    await SecureStore.setItemAsync(key, hexClave);

    // Devolver el cifrado en hex
    return aes.utils.hex.fromBytes(bytesCifrados);
  }

  /**
   * Descifra un valor usando la clave guardada en SecureStore.
   * @param key - Clave identificadora en SecureStore
   * @param hexCifrado - Valor cifrado en hexadecimal
   * @returns Valor descifrado en texto plano, o null si la clave no existe
   */
  private async _descifrar(key: string, hexCifrado: string): Promise<string | null> {
    // Recuperar la clave de SecureStore
    const hexClave = await SecureStore.getItemAsync(key);
    if (!hexClave) {
      return null;
    }

    // Descifrando
    const claveBytes = aes.utils.hex.toBytes(hexClave);
    const bytesCifrados = aes.utils.hex.toBytes(hexCifrado);
    const descifrador = new aes.ModeOfOperation.ctr(claveBytes, new aes.Counter(1));
    const bytesDescifrados = descifrador.decrypt(bytesCifrados);

    return aes.utils.utf8.fromBytes(bytesDescifrados);
  }

  /**
   * Obtiene un valor descifrado de AsyncStorage.
   * @param key - Clave
   * @returns Valor descifrado, o null si no existe
   */
  async getItem(key: string): Promise<string | null> {
    const hexCifrado = await AsyncStorage.getItem(key);
    if (!hexCifrado) {
      return null;
    }
    return this._descifrar(key, hexCifrado);
  }

  /**
   * Cifra y guarda un valor en AsyncStorage (y su clave en SecureStore).
   * @param key - Clave
   * @param value - Valor a guardar
   */
  async setItem(key: string, value: string): Promise<void> {
    const hexCifrado = await this._cifrar(key, value);
    await AsyncStorage.setItem(key, hexCifrado);
  }

  /**
   * Elimina un valor y su clave asociada.
   * @param key - Clave
   */
  async removeItem(key: string): Promise<void> {
    await AsyncStorage.removeItem(key);
    await SecureStore.deleteItemAsync(key);
  }
}
