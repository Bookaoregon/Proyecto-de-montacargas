import { traducirErrorAuth } from '@/features/auth/errores-auth';

describe('traducirErrorAuth', () => {
  it('traduce "Invalid login credentials" a español', () => {
    const resultado = traducirErrorAuth('Invalid login credentials');
    expect(resultado).toBe('Correo o contraseña incorrectos.');
  });

  it('traduce "Network request failed" a español', () => {
    const resultado = traducirErrorAuth('Network request failed');
    expect(resultado).toBe('Sin conexión. Revisa tu internet e intenta de nuevo.');
  });

  // Anti-enumeración (auditoría S2, hallazgo BAJO #5): un mensaje propio para
  // "Email not confirmed" revelaría que esa cuenta SÍ existe. Debe ser
  // indistinguible del mensaje de credenciales inválidas.
  it('no revela cuentas: "Email not confirmed" da el mismo mensaje que credenciales inválidas', () => {
    const resultado = traducirErrorAuth('Email not confirmed');
    expect(resultado).toBe('Correo o contraseña incorrectos.');
  });

  it('traduce un error desconocido con mensaje genérico', () => {
    const resultado = traducirErrorAuth('Error raro que nadie conoce');
    expect(resultado).toBe('No se pudo iniciar sesión. Intenta de nuevo.');
  });

  it('es insensible a mayúsculas', () => {
    const resultado = traducirErrorAuth('INVALID LOGIN CREDENTIALS');
    expect(resultado).toBe('Correo o contraseña incorrectos.');
  });
});
