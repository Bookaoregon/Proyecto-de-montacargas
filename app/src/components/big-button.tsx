import React from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  useColorScheme,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { Colors, Spacing } from '@/constants/theme';

export type BigButtonVariant = 'primary' | 'success' | 'danger';

export interface BigButtonProps {
  title: string;
  onPress: () => void;
  variant?: BigButtonVariant;
  disabled?: boolean;
  testID?: string;
}

export function BigButton(props: BigButtonProps): React.ReactElement {
  const {
    title,
    onPress,
    variant = 'primary',
    disabled = false,
    testID = 'big-button',
  } = props;

  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const themeColors = Colors[scheme];

  const getBackgroundColor = (): string => {
    if (disabled) {
      return themeColors.gray;
    }
    switch (variant) {
      case 'success':
        return themeColors.success;
      case 'danger':
        return themeColors.danger;
      case 'primary':
      default:
        return themeColors.primary;
    }
  };

  const getTextColor = (): string => {
    if (disabled) {
      return themeColors.textSecondary;
    }
    // En modo oscuro, primary (amarillo) necesita texto oscuro para contraste
    if (variant === 'primary' && scheme === 'dark') {
      return '#0D2C54';
    }
    return themeColors.white;
  };

  const handlePress = (): void => {
    if (!disabled) {
      onPress();
    }
  };

  const styles = StyleSheet.create({
    button: {
      minHeight: 64,
      borderRadius: 16,
      paddingHorizontal: Spacing.four,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: getBackgroundColor(),
    } as ViewStyle,
    text: {
      fontSize: 20,
      fontWeight: '700',
      color: getTextColor(),
    } as TextStyle,
  });

  return (
    <Pressable
      testID={testID}
      onPress={handlePress}
      disabled={disabled}
      style={({ pressed }) => [styles.button, { opacity: pressed ? 0.85 : 1 }]}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
    >
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
}
