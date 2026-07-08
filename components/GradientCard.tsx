/**
 * Carte avec dégradé Stripe-like
 */
import { LinearGradient } from 'expo-linear-gradient';
import { View, type ViewProps } from 'react-native';
import { Colors } from '@/constants/theme';

const c = Colors.light;

interface GradientCardProps extends ViewProps {
  children: React.ReactNode;
  variant?: 'primary' | 'soft' | 'dark';
}

export function GradientCard({ children, variant = 'primary', style, ...props }: GradientCardProps) {
  if (variant === 'primary') {
    return (
      <LinearGradient
        colors={[c.gradientStart, c.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[{ borderRadius: 16, padding: 20, overflow: 'hidden' }, style]}
        {...props}
      >
        {children}
      </LinearGradient>
    );
  }
  if (variant === 'soft') {
    return (
      <LinearGradient
        colors={[c.whiteLilac, '#E8EAF6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[{ borderRadius: 16, padding: 20, overflow: 'hidden' }, style]}
        {...props}
      >
        {children}
      </LinearGradient>
    );
  }
  return (
    <View style={[{ backgroundColor: c.surface, borderRadius: 16, padding: 20 }, style]} {...props}>
      {children}
    </View>
  );
}
