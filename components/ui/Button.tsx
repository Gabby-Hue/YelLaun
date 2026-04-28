import React from 'react';
import {
  TouchableOpacity,
  TouchableOpacityProps,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
} from 'react-native';
import { Colors, Layout } from '@/constants/Theme';
import { Typography } from './Typography';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  isLoading?: boolean;
}

export function Button({
  title,
  variant = 'primary',
  isLoading = false,
  style,
  disabled,
  ...props
}: ButtonProps) {
  const getVariantStyles = (): ViewStyle => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: Colors.primary[400],
          borderColor: Colors.primary[400],
          borderWidth: 1,
        };
      case 'secondary':
        return {
          backgroundColor: Colors.neutral.background,
          borderColor: Colors.neutral.border,
          borderWidth: 1,
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          borderColor: Colors.primary[400],
          borderWidth: 1,
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          borderWidth: 0,
        };
      default:
        return {};
    }
  };

  const getTextColor = () => {
    if (disabled) return Colors.neutral.border;
    switch (variant) {
      case 'primary':
        return Colors.primary[900]; // High contrast on yellow
      case 'secondary':
        return Colors.neutral.text;
      case 'outline':
      case 'ghost':
        return Colors.primary[600];
      default:
        return Colors.neutral.text;
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        getVariantStyles(),
        disabled && styles.disabled,
        style,
      ]}
      disabled={disabled || isLoading}
      activeOpacity={0.8}
      {...props}
    >
      {isLoading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <Typography
          variant="button"
          color={getTextColor()}
          align="center"
        >
          {title}
        </Typography>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: Layout.tapTargetMin,
    paddingHorizontal: Layout.spacing.lg,
    paddingVertical: Layout.spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: Layout.borderRadius.md,
    flexDirection: 'row',
  },
  disabled: {
    opacity: 0.6,
  },
});
