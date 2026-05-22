import React, { useEffect } from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import { Colors } from '../constants/theme';
import { useAppStore } from '../services/store';

export default function SplashScreen() {
  const navigate = useAppStore((state) => state.navigate);
  const onboardingCompleted = useAppStore((state) => state.onboardingCompleted);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (onboardingCompleted) {
        navigate('login');
      } else {
        navigate('onboarding');
      }
    }, 2500); // 2.5 seconds splash

    return () => clearTimeout(timer);
  }, [onboardingCompleted, navigate]);

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        {/* Aesthetic Diamond/Leaf representation */}
        <View style={styles.diamond}>
          <View style={styles.innerDiamond} />
        </View>
        <Text style={styles.brandTitle}>HIDDEN GEMS</Text>
        <Text style={styles.brandSubtitle}>TIMELESS FURNITURE</Text>
      </View>

      <ActivityIndicator size="small" color={Colors.light.gold} style={styles.loader} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F4', // Cream background
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    gap: 12,
  },
  diamond: {
    width: 60,
    height: 60,
    borderWidth: 2,
    borderColor: '#C5A880', // Gold
    transform: [{ rotate: '45deg' }],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  innerDiamond: {
    width: 30,
    height: 30,
    backgroundColor: '#C5A880',
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '300',
    letterSpacing: 6,
    color: '#1C1917',
    fontFamily: 'serif',
    textAlign: 'center',
  },
  brandSubtitle: {
    fontSize: 11,
    fontWeight: '400',
    letterSpacing: 4,
    color: '#78716C',
    textAlign: 'center',
  },
  loader: {
    position: 'absolute',
    bottom: 80,
  },
});
