import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Colors, Layout } from '@/constants/Theme';
import { Typography } from '@/components/ui/Typography';
import { Card } from '@/components/ui/Card';
import { Feather } from '@expo/vector-icons';

export default function TrackingScreen() {
  const steps = [
    { title: 'Pesanan Dibuat', completed: true },
    { title: 'Kurir Menjemput', completed: true },
    { title: 'Sedang Dicuci', completed: false },
    { title: 'Selesai & Diantar', completed: false },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Typography variant="headingMedium">Lacak Pesanan</Typography>
      </View>
      <View style={styles.content}>
        <Card>
          <Typography variant="headingMedium" style={styles.orderId}>Order #3</Typography>
          <Typography variant="body" color={Colors.neutral.text} style={styles.estimate}>
            Estimasi selesai: Hari ini, 15:00
          </Typography>
          
          <View style={styles.stepperContainer}>
            {steps.map((step, index) => (
              <View key={index} style={styles.stepItem}>
                <View style={[styles.stepCircle, step.completed && styles.stepCircleCompleted]}>
                  {step.completed && <Feather name="check" size={16} color={Colors.neutral.white} />}
                </View>
                <Typography 
                  variant="bodyMedium" 
                  color={step.completed ? Colors.primary[900] : Colors.neutral.text}
                >
                  {step.title}
                </Typography>
                {index < steps.length - 1 && (
                  <View style={[styles.stepLine, step.completed && styles.stepLineCompleted]} />
                )}
              </View>
            ))}
          </View>
        </Card>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral.background,
  },
  header: {
    padding: Layout.spacing.lg,
    paddingTop: Layout.spacing.xxl,
    backgroundColor: Colors.neutral.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral.border,
  },
  content: {
    padding: Layout.spacing.lg,
  },
  orderId: {
    marginBottom: Layout.spacing.xs,
  },
  estimate: {
    marginBottom: Layout.spacing.lg,
  },
  stepperContainer: {
    paddingLeft: Layout.spacing.sm,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Layout.spacing.xl,
    position: 'relative',
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.neutral.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Layout.spacing.md,
    zIndex: 2,
  },
  stepCircleCompleted: {
    backgroundColor: Colors.primary[400],
  },
  stepLine: {
    position: 'absolute',
    left: 11,
    top: 24,
    width: 2,
    height: 32,
    backgroundColor: Colors.neutral.border,
    zIndex: 1,
  },
  stepLineCompleted: {
    backgroundColor: Colors.primary[400],
  },
});
