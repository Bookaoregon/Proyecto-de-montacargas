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

  it('traduce "Email not confirmed" a español', () => {
    const resultado = traducirErrorAuth('Email not confirmed');
    expect(resultado).toBe('Tu correo aún no está confirmado. Avisa al administrador.');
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
