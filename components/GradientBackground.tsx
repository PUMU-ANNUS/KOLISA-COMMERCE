/**
 * Fond avec dégradé pour écrans d'accueil
 */
import { LinearGradient } from 'expo-linear-gradient';
import { View, type ViewProps } from 'react-native';
import { Colors } from '@/constants/theme';

const c = Colors.light;

interface GradientBackgroundProps extends ViewProps {
  children: React.ReactNode;
}

export function GradientBackground({ children, style, ...props }: GradientBackgroundProps) {
  return (
    <LinearGradient
      colors={[c.whiteLilac, '#EEF0F8', c.darkBlue]}
      locations={[0, 0.5, 1]}
      style={[{ flex: 1 }, style]}
      {...props}
    >
      {children}
    </LinearGradient>
  );
}
