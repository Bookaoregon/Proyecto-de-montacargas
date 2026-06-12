import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';

// En @testing-library/react-native v14, render() y fireEvent() son ASÍNCRONOS
// (devuelven Promise) y las consultas viven en el objeto global `screen`.

// El factory de jest.mock se hoistea; las variables con prefijo "mock" están
// permitidas dentro del factory por babel-plugin-jest-hoist.
const mockIniciarSesion = jest.fn();
const mockCerrarSesion = jest.fn();

jest.mock('@/features/auth/use-auth', () => ({
  __esModule: true,
  useAuth: () => ({
    sesion: null,
    perfil: null,
    cargando: false,
    esAdmin: false,
    iniciarSesion: mockIniciarSesion,
    cerrarSesion: mockCerrarSesion,
  }),
}));

import Login from '@/app/(auth)/login';

describe('Pantalla de Login', () => {
  beforeEach(() => {
    mockIniciarSesion.mockReset();
    mockCerrarSesion.mockReset();
  });

  test('renderiza título, campos y botón', async () => {
    await render(<Login />);

    expect(screen.getByText('MontaStock')).toBeTruthy();
    expect(screen.getByPlaceholderText('Correo electrónico')).toBeTruthy();
    expect(screen.getByPlaceholderText('Contraseña')).toBeTruthy();
    expect(screen.getByText('Iniciar sesión')).toBeTruthy();
  });

  test('con campos vacíos no llama a iniciarSesion', async () => {
    await render(<Login />);

    await fireEvent.press(screen.getByText('Iniciar sesión'));

    expect(mockIniciarSesion).not.toHaveBeenCalled();
    expect(screen.getByText('Escribe tu correo y contraseña.')).toBeTruthy();
  });

  test('llama a iniciarSesion con lo tecleado', async () => {
    mockIniciarSesion.mockResolvedValue({ error: null });
    await render(<Login />);

    await fireEvent.changeText(
      screen.getByPlaceholderText('Correo electrónico'),
      'admin@taller.com'
    );
    await fireEvent.changeText(screen.getByPlaceholderText('Contraseña'), 'secreta123');
    await fireEvent.press(screen.getByText('Iniciar sesión'));

    await waitFor(() => {
      expect(mockIniciarSesion).toHaveBeenCalledWith('admin@taller.com', 'secreta123');
    });
  });

  test('muestra el error que devuelve iniciarSesion', async () => {
    mockIniciarSesion.mockResolvedValue({ error: 'Correo o contraseña incorrectos.' });
    await render(<Login />);

    await fireEvent.changeText(
      screen.getByPlaceholderText('Correo electrónico'),
      'admin@taller.com'
    );
    await fireEvent.changeText(screen.getByPlaceholderText('Contraseña'), 'incorrecta');
    await fireEvent.press(screen.getByText('Iniciar sesión'));

    expect(await screen.findByText('Correo o contraseña incorrectos.')).toBeTruthy();
  });

  test('deshabilita el botón mientras carga', async () => {
    // Promesa que nunca resuelve: simula una petición en curso.
    mockIniciarSesion.mockReturnValue(new Promise(() => {}));
    await render(<Login />);

    await fireEvent.changeText(
      screen.getByPlaceholderText('Correo electrónico'),
      'admin@taller.com'
    );
    await fireEvent.changeText(screen.getByPlaceholderText('Contraseña'), 'secreta123');
    await fireEvent.press(screen.getByText('Iniciar sesión'));

    await waitFor(() => {
      const boton = screen.getByTestId('big-button');
      expect(boton.props.accessibilityState.disabled).toBe(true);
    });
  });
});
