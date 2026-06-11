import React from 'react';
import TestRenderer from 'react-test-renderer';
import { StyleSheet, Text } from 'react-native';
import { BigButton } from '@/components/big-button';

// Pressable recibe el estilo como función ({ pressed }) => estilos;
// para inspeccionarlo hay que evaluarla en estado "no presionado".
const aplanarEstilo = (style: unknown) =>
  StyleSheet.flatten(
    typeof style === 'function' ? style({ pressed: false }) : style
  );

describe('BigButton', () => {
  test('renderiza el texto del título', () => {
    let instance: any;
    TestRenderer.act(() => {
      instance = TestRenderer.create(<BigButton title="Presionar" onPress={jest.fn()} />);
    });

    const textElement = instance!.root.findByType(Text);
    expect(textElement.props.children).toContain('Presionar');
  });

  test('al presionarlo llama onPress una vez', () => {
    const mockOnPress = jest.fn();
    let instance: any;
    TestRenderer.act(() => {
      instance = TestRenderer.create(<BigButton title="Presionar" onPress={mockOnPress} />);
    });

    const pressable = instance!.root.findByProps({ testID: 'big-button' });
    TestRenderer.act(() => {
      pressable.props.onPress();
    });

    expect(mockOnPress).toHaveBeenCalledTimes(1);
  });

  test('con disabled=true NO llama onPress y expone accessibilityState.disabled = true', () => {
    const mockOnPress = jest.fn();
    let instance: any;
    TestRenderer.act(() => {
      instance = TestRenderer.create(
        <BigButton title="Deshabilitado" onPress={mockOnPress} disabled={true} />
      );
    });

    const pressable = instance!.root.findByProps({ testID: 'big-button' });
    TestRenderer.act(() => {
      pressable.props.onPress();
    });

    expect(mockOnPress).not.toHaveBeenCalled();
    expect(pressable.props.accessibilityState.disabled).toBe(true);
  });

  test('su estilo aplanado incluye minHeight: 64', () => {
    let instance: any;
    TestRenderer.act(() => {
      instance = TestRenderer.create(<BigButton title="Alto" onPress={jest.fn()} />);
    });

    const pressable = instance!.root.findByProps({ testID: 'big-button' });
    const flattenedStyle = aplanarEstilo(pressable.props.style);

    expect(flattenedStyle.minHeight).toBe(64);
  });

  test('las variantes success y danger aplican backgroundColor distintos', () => {
    const mockOnPress = jest.fn();
    let instance1: any;
    TestRenderer.act(() => {
      instance1 = TestRenderer.create(
        <BigButton title="Success" onPress={mockOnPress} variant="success" />
      );
    });

    const successButton = instance1!.root.findByProps({ testID: 'big-button' });
    const successStyle = aplanarEstilo(successButton.props.style);
    const successBg = successStyle.backgroundColor;

    let instance2: any;
    TestRenderer.act(() => {
      instance2 = TestRenderer.create(
        <BigButton title="Danger" onPress={mockOnPress} variant="danger" />
      );
    });

    const dangerButton = instance2!.root.findByProps({ testID: 'big-button' });
    const dangerStyle = aplanarEstilo(dangerButton.props.style);
    const dangerBg = dangerStyle.backgroundColor;

    expect(successBg).not.toBe(dangerBg);
  });

  test('tiene accessibilityRole button', () => {
    let instance: any;
    TestRenderer.act(() => {
      instance = TestRenderer.create(<BigButton title="Accesible" onPress={jest.fn()} />);
    });

    const pressable = instance!.root.findByProps({ testID: 'big-button' });
    expect(pressable.props.accessibilityRole).toBe('button');
  });
});
