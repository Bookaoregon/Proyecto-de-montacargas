import 'react-native-get-random-values';

declare global {
  interface Crypto {
    getRandomValues<T extends ArrayBufferView>(array: T): T;
  }
}

// Mockear SecureStore antes de importar AlmacenSesionSegura
let mockSecureStoreData: Map<string, string>;
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn((key: string) => {
    const value = mockSecureStoreData?.get(key) ?? null;
    return Promise.resolve(value);
  }),
  setItemAsync: jest.fn((key: string, value: string) => {
    if (!mockSecureStoreData) {
      mockSecureStoreData = new Map();
    }
    mockSecureStoreData.set(key, value);
    return Promise.resolve();
  }),
  deleteItemAsync: jest.fn((key: string) => {
    mockSecureStoreData?.delete(key);
    return Promise.resolve();
  }),
}));

// Mockear AsyncStorage antes de importar AlmacenSesionSegura
let mockAsyncStorageData: Map<string, string>;
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn((key: string) => {
    const value = mockAsyncStorageData?.get(key) ?? null;
    return Promise.resolve(value);
  }),
  setItem: jest.fn((key: string, value: string) => {
    if (!mockAsyncStorageData) {
      mockAsyncStorageData = new Map();
    }
    mockAsyncStorageData.set(key, value);
    return Promise.resolve();
  }),
  removeItem: jest.fn((key: string) => {
    mockAsyncStorageData?.delete(key);
    return Promise.resolve();
  }),
}));

// Simular crypto.getRandomValues para jest (que no tiene crypto nativo)
if (typeof globalThis.crypto === 'undefined') {
  (globalThis as any).crypto = {
    getRandomValues: (arr: Uint8Array) => {
      for (let i = 0; i < arr.length; i++) {
        arr[i] = Math.floor(Math.random() * 256);
      }
      return arr;
    },
  };
}

import { AlmacenSesionSegura } from '@/lib/almacen-sesion';

describe('AlmacenSesionSegura', () => {
  beforeEach(() => {
    mockSecureStoreData = new Map();
    mockAsyncStorageData = new Map();
    jest.clearAllMocks();
  });

  test('guarda y recupera un valor (ida y vuelta)', async () => {
    const almacen = new AlmacenSesionSegura();
    const valor = JSON.stringify({ a: 1, b: 'x'.repeat(3000) });

    await almacen.setItem('sb-session', valor);
    const recuperado = await almacen.getItem('sb-session');

    expect(recuperado).toEqual(valor);
  });

  test('lo guardado en AsyncStorage NO es el texto plano', async () => {
    const almacen = new AlmacenSesionSegura();
    const valor = JSON.stringify({ a: 1, b: 'x'.repeat(3000) });

    await almacen.setItem('sb-session', valor);
    const crudoAsyncStorage = mockAsyncStorageData.get('sb-session');

    expect(crudoAsyncStorage).toBeDefined();
    expect(crudoAsyncStorage).not.toContain('{"a":1');
    expect(crudoAsyncStorage).not.toContain('xxx');
  });

  test('getItem devuelve null si no hay nada guardado', async () => {
    const almacen = new AlmacenSesionSegura();

    const resultado = await almacen.getItem('sb-session');

    expect(resultado).toBeNull();
  });

  test('removeItem borra el blob de AsyncStorage Y la clave de SecureStore', async () => {
    const almacen = new AlmacenSesionSegura();
    const valor = JSON.stringify({ a: 1, b: 'test' });

    await almacen.setItem('sb-session', valor);
    expect(mockAsyncStorageData.has('sb-session')).toBe(true);
    expect(mockSecureStoreData.has('sb-session')).toBe(true);

    await almacen.removeItem('sb-session');

    expect(mockAsyncStorageData.has('sb-session')).toBe(false);
    expect(mockSecureStoreData.has('sb-session')).toBe(false);
    expect(await almacen.getItem('sb-session')).toBeNull();
  });

  test('cada setItem genera una clave nueva en SecureStore', async () => {
    const almacen = new AlmacenSesionSegura();
    const valor = JSON.stringify({ a: 1 });

    await almacen.setItem('sb-session', valor);
    const primeraClave = mockSecureStoreData.get('sb-session');

    await almacen.setItem('sb-session', valor);
    const segundaClave = mockSecureStoreData.get('sb-session');

    expect(primeraClave).toBeDefined();
    expect(segundaClave).toBeDefined();
    expect(primeraClave).not.toEqual(segundaClave);
  });

  // Auditoría S2, hallazgo BAJO #4: ante una escritura interrumpida la clave de
  // SecureStore y el blob de AsyncStorage pueden quedar desalineados. getItem debe
  // tratar eso como "no hay sesión" (null) en vez de lanzar y tumbar el arranque.
  test('getItem devuelve null (no lanza) si la clave y el blob quedan desalineados', async () => {
    const almacen = new AlmacenSesionSegura();
    await almacen.setItem('sb-session', JSON.stringify({ a: 1 }));

    // Sustituye la clave por una de tamaño inválido para AES: fuerza un fallo de
    // descifrado que el almacén debe absorber.
    mockSecureStoreData.set('sb-session', 'abcd'); // 2 bytes: tamaño de clave AES inválido

    const resultado = await almacen.getItem('sb-session');

    expect(resultado).toBeNull();
  });

  test('getItem devuelve null si el descifrado no produce un JSON válido', async () => {
    const almacen = new AlmacenSesionSegura();
    // Texto plano que NO es JSON; al descifrarlo correctamente, getItem debe
    // detectar que no es una sesión válida y devolver null (corrupción silenciosa).
    await almacen.setItem('sb-session', 'esto-no-es-json');

    const resultado = await almacen.getItem('sb-session');

    expect(resultado).toBeNull();
  });
});
