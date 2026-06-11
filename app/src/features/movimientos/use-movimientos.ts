import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Movimiento } from '@/types/database';

/**
 * Hook para obtener los movimientos (entradas/salidas) de un montacargas específico.
 * Ordena por fecha descendente (más recientes primero).
 */
export function useMovimientosDeMontacargas(montacargasId: string) {
  return useQuery({
    queryKey: ['movimientos', montacargasId],
    enabled: !!montacargasId,
    queryFn: async (): Promise<Movimiento[]> => {
      const { data, error } = await supabase
        .from('movimientos')
        .select('*')
        .eq('montacargas_id', montacargasId)
        .order('creado_en', { ascending: false });

      if (error) {
        throw error;
      }

      return (data ?? []) as Movimiento[];
    },
  });
}
