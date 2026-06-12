import type { Session } from '@supabase/supabase-js';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import { traducirErrorAuth } from '@/features/auth/errores-auth';
import { supabase } from '@/lib/supabase';
import type { Perfil } from '@/types/database';

interface EstadoAuth {
  /** Sesión de Supabase (tokens). null = no autenticado. */
  sesion: Session | null;
  /** Fila de la tabla perfiles (incluye el rol). Llega un instante después de la sesión. */
  perfil: Perfil | null;
  /** true mientras se restaura la sesión guardada al abrir la app. */
  cargando: boolean;
  esAdmin: boolean;
  iniciarSesion: (correo: string, contrasena: string) => Promise<{ error: string | null }>;
  cerrarSesion: () => Promise<void>;
}

const ContextoAuth = createContext<EstadoAuth | undefined>(undefined);

export function ProveedorAuth({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Session | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [cargando, setCargando] = useState(true);

  // Restaura la sesión guardada al abrir la app y escucha cambios
  // (login, logout, refresh automático de tokens).
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSesion(data.session);
      setCargando(false);
    });
    const { data: suscripcion } = supabase.auth.onAuthStateChange((_evento, nuevaSesion) => {
      setSesion(nuevaSesion);
    });
    return () => suscripcion.subscription.unsubscribe();
  }, []);

  // Con sesión activa, carga el perfil (nombre y rol) desde la base de datos.
  const idUsuario = sesion?.user.id ?? null;
  useEffect(() => {
    if (!idUsuario) {
      setPerfil(null);
      return;
    }
    let cancelado = false;
    supabase
      .from('perfiles')
      .select('*')
      .eq('id', idUsuario)
      .single()
      .then(({ data, error }) => {
        if (!cancelado) {
          setPerfil(error ? null : (data as Perfil));
        }
      });
    return () => {
      cancelado = true;
    };
  }, [idUsuario]);

  const iniciarSesion = useCallback(
    async (correo: string, contrasena: string): Promise<{ error: string | null }> => {
      try {
        const { error } = await supabase.auth.signInWithPassword({
          email: correo.trim().toLowerCase(),
          password: contrasena,
        });
        if (error) {
          return { error: traducirErrorAuth(error.message) };
        }
        return { error: null };
      } catch (e) {
        return { error: traducirErrorAuth(e instanceof Error ? e.message : '') };
      }
    },
    []
  );

  const cerrarSesion = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  return (
    <ContextoAuth.Provider
      value={{
        sesion,
        perfil,
        cargando,
        esAdmin: perfil?.rol === 'admin',
        iniciarSesion,
        cerrarSesion,
      }}
    >
      {children}
    </ContextoAuth.Provider>
  );
}

export function useAuth(): EstadoAuth {
  const contexto = useContext(ContextoAuth);
  if (!contexto) {
    throw new Error('useAuth debe usarse dentro de <ProveedorAuth>.');
  }
  return contexto;
}
