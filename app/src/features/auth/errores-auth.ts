/**
 * Traduce los errores de Supabase Auth a mensajes claros en español (HU-01).
 * Función pura y sin dependencias: se puede testear de forma aislada.
 */
export function traducirErrorAuth(mensaje: string): string {
  const m = mensaje.toLowerCase();
  // "email not confirmed" se trata IGUAL que credenciales inválidas a propósito:
  // un mensaje distinto delataría que esa cuenta sí existe (enumeración). En esta
  // app interna el administrador confirma las cuentas desde el panel de Supabase.
  if (m.includes('invalid login credentials') || m.includes('email not confirmed')) {
    return 'Correo o contraseña incorrectos.';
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
