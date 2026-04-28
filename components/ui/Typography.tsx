import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { Typography as TypographyTokens, Colors } from '@/constants/Theme';

interface TypographyProps extends TextProps {
  variant?: keyof typeof TypographyTokens;
  color?: string;
  align?: 'left' | 'center' | 'right';
}

export function Typography({
  variant = 'body',
  color = Colors.neutral.text,
  align = 'left',
  style,
  ...props
}: TypographyProps) {
  const variantStyle = TypographyTokens[variant];
  return (
    <Text
      style={[
        variantStyle,
        { color, textAlign: align },
        style,
      ]}
      {...props}
    />
  );
}
