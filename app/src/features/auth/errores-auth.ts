/**
 * Traduce los errores de Supabase Auth a mensajes claros en español (HU-01).
 * Función pura y sin dependencias: se puede testear de forma aislada.
 */
export function traducirErrorAuth(mensaje: string): string {
  const m = mensaje.toLowerCase();
  if (m.includes('invalid login credentials')) {
    return 'Correo o contraseña incorrectos.';
  }
  if (m.includes('email not confirmed')) {
    return 'Tu correo aún no está confirmado. Avisa al administrador.';
  }
  if (
    m.includes('network') ||
    m.includes('fetch') ||
    m.includes('connection') ||
    m.includes('timeout')
  ) {
    return 'Sin conexión. Revisa tu internet e intenta de nuevo.';
  }
  return 'No se pudo iniciar sesión. Intenta de nuevo.';
}
