import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { Montacargas, ResumenInventario } from '@/types/database';

/**
 * Hook para obtener el resumen del inventario desde la vista de Supabase.
 * Retorna los conteos totales: en_stock, en_restauracion, vendidos, valor_total_stock.
 */
export function useResumenInventario() {
  return useQuery({
    queryKey: ['resumen-inventario'],
    queryFn: async (): Promise<ResumenInventario> => {
      const { data, error } = await supabase
        .from('vista_resumen_inventario')
        .select('*')
        .single();

      if (error) {
        throw error;
      }

      return data as ResumenInventario;
    },
  });
}

/**
 * Hook para buscar montacargas por número de serie.
 * Ejecuta un ilike en Supabase con límite de 20 resultados.
 * Solo realiza la búsqueda si la serie tiene al menos 2 caracteres.
 */
export function useBuscarMontacargas(serie: string) {
  return useQuery({
    queryKey: ['montacargas', 'buscar', serie],
    enabled: serie.length >= 2,
    queryFn: async (): Promise<Montacargas[]> => {
      const { data, error } = await supabase
        .from('montacargas')
        .select('*')
        .ilike('numero_serie', `${serie}%`)
        .limit(20);

      if (error) {
        throw error;
      }

      return (data ?? []) as Montacargas[];
    },
  });
}
