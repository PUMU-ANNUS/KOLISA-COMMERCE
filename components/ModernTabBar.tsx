/**
 * Barre d'onglets visible et moderne : flottante, fond marqué, bordure claire, ombre prononcée
 */
import { BottomTabBar, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import * as React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useThemeColors } from '@/constants/theme';

export function ModernTabBar(props: BottomTabBarProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();

  const bottomInset = Math.max(insets.bottom, 10);
  const horizontalMargin = 8;

  // Couleurs pour que la barre se détache toujours du fond
  const isDark = colors.background === '#0F111A' || colors.background.startsWith('#1');
  const barBorder = isDark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.08)';
  const topHighlight = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.6)';

  const background = (
    <View style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={[colors.surfaceElevated, colors.surface]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Ligne de lumière en haut (effet glass) */}
      <View
        style={[
          styles.topHighlight,
          {
            backgroundColor: topHighlight,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
          },
        ]}
        pointerEvents="none"
      />
      {/* Bordure visible */}
      <View
        style={[
          StyleSheet.absoluteFill,
          styles.borderOverlay,
          { borderColor: barBorder },
        ]}
        pointerEvents="none"
      />
    </View>
  );

  return (
    <View
      style={[
        styles.wrapper,
        {
          marginHorizontal: horizontalMargin,
          marginBottom: bottomInset,
        },
      ]}
      pointerEvents="box-none">
      <View style={[styles.container, Platform.OS === 'android' && styles.containerAndroid]}>
        {background}
        <View style={styles.inner}>
          <BottomTabBar
            {...props}
            style={[
              styles.tabBar,
              {
                backgroundColor: 'transparent',
                borderTopWidth: 0,
                elevation: 0,
                shadowOpacity: 0,
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  container: {
    borderRadius: 28,
    minHeight: 68,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 32,
    elevation: 24,
  },
  containerAndroid: {
    shadowColor: '#000',
    elevation: 28,
  },
  topHighlight: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 1,
  },
  borderOverlay: {
    borderRadius: 28,
    borderWidth: 1,
  },
  inner: {
    borderRadius: 28,
    overflow: 'hidden',
  },
  tabBar: {
    height: 68,
  },
});
