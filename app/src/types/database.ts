// Tipos TypeScript que reflejan el esquema de supabase/schema.sql.
// Si el esquema cambia, este archivo debe actualizarse a la par.

export type RolUsuario = 'admin' | 'mecanico';
export type EstadoMontacargas = 'en_stock' | 'en_restauracion' | 'vendido';
export type TipoMovimiento = 'entrada' | 'salida';
export type TipoImagen = 'estetico' | 'mecanico' | 'trabajo';

export interface Perfil {
  id: string;
  nombre: string;
  rol: RolUsuario;
  creado_en: string;
}

export interface Montacargas {
  id: string;
  numero_serie: string;
  marca: string;
  modelo: string;
  estado: EstadoMontacargas;
  valor: number;
  fallas_mecanicas: string;
  detalles_esteticos: string;
  funciona_correctamente: string;
  creado_por: string | null;
  creado_en: string;
  actualizado_en: string;
}

export interface Movimiento {
  id: string;
  montacargas_id: string;
  tipo: TipoMovimiento;
  usuario_id: string;
  notas: string;
  creado_en: string;
}

export interface BitacoraDiaria {
  id: string;
  montacargas_id: string;
  usuario_id: string;
  descripcion: string;
  creado_en: string;
}

export interface Imagen {
  id: string;
  montacargas_id: string;
  bitacora_id: string | null;
  url_storage: string;
  tipo: TipoImagen;
  subido_por: string | null;
  creado_en: string;
}

export interface Configuracion {
  id: number;
  umbral_stock_minimo: number;
  actualizado_en: string;
}

export interface Alerta {
  id: string;
  tipo: 'stock_bajo';
  mensaje: string;
  stock_actual: number;
  atendida: boolean;
  creado_en: string;
}

/** Fila de la vista vista_resumen_inventario (dashboard). */
export interface ResumenInventario {
  en_stock: number;
  en_restauracion: number;
  vendidos: number;
  valor_total_stock: number;
}
