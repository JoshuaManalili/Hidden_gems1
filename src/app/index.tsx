import React, { useEffect } from 'react';
import { View, StyleSheet, SafeAreaView, Platform } from 'react-native';
import { useAppStore } from '../services/store';

// Screen Imports
import SplashScreen from '../screens/SplashScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import LoginScreen from '../screens/LoginScreen';
import SignUpScreen from '../screens/SignUpScreen';
import HomeScreen from '../screens/HomeScreen';
import ProductDetailsScreen from '../screens/ProductDetailsScreen';
import CartScreen from '../screens/CartScreen';
import PaymentScreen from '../screens/PaymentScreen';
import ProfileScreen from '../screens/ProfileScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import ImagePlacementScreen from '../screens/ImagePlacementScreen';
import AdminDashboardScreen from '../screens/AdminDashboardScreen';

export default function ApplicationController() {
  const currentScreen = useAppStore((state) => state.currentScreen);
  const initialize = useAppStore((state) => state.initialize);

  useEffect(() => {
    initialize();
  }, []);

  // Render active screen dynamically
  const renderScreen = () => {
    switch (currentScreen) {
      case 'splash':
        return <SplashScreen />;
      case 'onboarding':
        return <OnboardingScreen />;
      case 'login':
        return <LoginScreen />;
      case 'signup':
        return <SignUpScreen />;
      case 'home':
        return <HomeScreen />;
      case 'product-details':
        return <ProductDetailsScreen />;
      case 'cart':
        return <CartScreen />;
      case 'payment':
        return <PaymentScreen />;
      case 'profile':
        return <ProfileScreen />;
      case 'edit-profile':
        return <EditProfileScreen />;
      case 'image-placement':
        return <ImagePlacementScreen />;
      case 'admin-dashboard':
        return <AdminDashboardScreen />;
      default:
        return <SplashScreen />;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>{renderScreen()}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F5F4', // Match theme background
    paddingTop: Platform.OS === 'android' ? 30 : 0,
  },
  container: {
    flex: 1,
  },
});
