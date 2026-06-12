import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { BigButton } from '@/components/big-button';

// Pressable recibe el estilo como función ({ pressed }) => estilos;
// para inspeccionarlo hay que evaluarla en estado "no presionado".
const aplanarEstilo = (style: unknown) =>
  StyleSheet.flatten(
    typeof style === 'function' ? style({ pressed: false }) : style
  );

describe('BigButton', () => {

  test('renderiza el texto del título', async () => {
    await render(<BigButton title="Presionar" onPress={jest.fn()} />);

    expect(screen.getByText('Presionar')).toBeTruthy();
  });

  test('al presionarlo llama onPress una vez', async () => {
    const mockOnPress = jest.fn();
    await render(<BigButton title="Presionar" onPress={mockOnPress} />);

    const button = screen.getByTestId('big-button');
    fireEvent.press(button);

    expect(mockOnPress).toHaveBeenCalledTimes(1);
  });

  test('con disabled=true NO llama onPress y expone accessibilityState.disabled = true', async () => {
    const mockOnPress = jest.fn();
    await render(<BigButton title="Deshabilitado" onPress={mockOnPress} disabled={true} />);

    const button = screen.getByTestId('big-button');
    fireEvent.press(button);

    expect(mockOnPress).not.toHaveBeenCalled();
    expect(button.props.accessibilityState.disabled).toBe(true);
  });

  test('su estilo aplanado incluye minHeight: 64', async () => {
    await render(<BigButton title="Alto" onPress={jest.fn()} />);

    const button = screen.getByTestId('big-button');
    const flattenedStyle = aplanarEstilo(button.props.style);

    expect(flattenedStyle.minHeight).toBe(64);
  });

  test('las variantes success y danger aplican backgroundColor distintos', async () => {
    const mockOnPress = jest.fn();
    const successResult = await render(
      <BigButton title="Success" onPress={mockOnPress} variant="success" />
    );

    const successButton = successResult.getByTestId('big-button');
    const successStyle = aplanarEstilo(successButton.props.style);
    const successBg = successStyle.backgroundColor;

    successResult.unmount();

    await new Promise(resolve => setTimeout(resolve, 0));

    const dangerResult = await render(
      <BigButton title="Danger" onPress={mockOnPress} variant="danger" />
    );

    const dangerButton = dangerResult.getByTestId('big-button');
    const dangerStyle = aplanarEstilo(dangerButton.props.style);
    const dangerBg = dangerStyle.backgroundColor;

    expect(successBg).not.toBe(dangerBg);
  });

  test('tiene accessibilityRole button', async () => {
    await new Promise(resolve => setTimeout(resolve, 0));

    await render(<BigButton title="Accesible" onPress={jest.fn()} />);

    const button = screen.getByTestId('big-button');
    expect(button.props.accessibilityRole).toBe('button');
  });
});
