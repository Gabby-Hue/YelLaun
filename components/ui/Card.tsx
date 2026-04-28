import React from 'react';
import { View, ViewProps, StyleSheet } from 'react-native';
import { Colors, Layout } from '@/constants/Theme';

interface CardProps extends ViewProps {
  elevated?: boolean;
}

export function Card({ children, style, elevated = true, ...props }: CardProps) {
  return (
    <View
      style={[
        styles.card,
        elevated && styles.elevated,
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.neutral.white,
    borderRadius: Layout.borderRadius.lg,
    padding: Layout.spacing.lg,
    borderWidth: 1,
    borderColor: Colors.neutral.border,
  },
  elevated: {
    shadowColor: Colors.neutral.text,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3.84,
    elevation: 2,
  },
});
