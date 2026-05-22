import React from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity, Platform, ScrollView } from 'react-native';
import { useAppStore } from '../services/store';

export default function ProfileScreen() {
  const currentUser = useAppStore((state) => state.currentUser);
  const logout = useAppStore((state) => state.logout);
  const navigate = useAppStore((state) => state.navigate);

  if (!currentUser) return null;

  const isUser = currentUser.role === 'user';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerSpacer} />
        <Text style={styles.headerTitle}>MY PROFILE</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* User Card */}
        <View style={styles.profileCard}>
          <Image source={{ uri: currentUser.avatar_url }} style={styles.avatar} />
          <Text style={styles.fullName}>{currentUser.full_name}</Text>
          <Text style={styles.roleTag}>
            {currentUser.role === 'admin' ? '⚜ ADMINISTRATOR' : '💎 CONCIERGE MEMBER'}
          </Text>
        </View>

        {/* Info Rows */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>ACCOUNT DETAILS</Text>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Username</Text>
            <Text style={styles.infoValue}>@{currentUser.username}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{currentUser.email}</Text>
          </View>

          {isUser && (
            <>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Mobile Number</Text>
                <Text style={styles.infoValue}>{currentUser.phone_number || 'Not added'}</Text>
              </View>

              <View style={[styles.infoRow, styles.lastInfoRow]}>
                <Text style={styles.infoLabel}>Delivery Address</Text>
                <Text style={styles.infoValue}>{currentUser.address || 'Not added'}</Text>
              </View>
            </>
          )}
        </View>

        {/* Buttons */}
        <View style={styles.actionSection}>
          <TouchableOpacity
            style={styles.editBtn}
            activeOpacity={0.8}
            onPress={() => navigate('edit-profile')}
          >
            <Text style={styles.editBtnText}>EDIT PROFILE DETAILS</Text>
          </TouchableOpacity>

          {currentUser.role === 'admin' && (
            <TouchableOpacity
              style={styles.adminDashboardBtn}
              activeOpacity={0.8}
              onPress={() => navigate('admin-dashboard')}
            >
              <Text style={styles.adminDashboardBtnText}>GOTO ADMIN PANEL</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.logoutBtn} activeOpacity={0.8} onPress={logout}>
            <Text style={styles.logoutBtnText}>LOGOUT</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Reusable Bottom Nav for User Portal */}
      {isUser && (
        <View style={styles.bottomNav}>
          <TouchableOpacity style={styles.navItem} onPress={() => navigate('home')}>
            <Text style={styles.navIcon}>🏠</Text>
            <Text style={styles.navLabel}>Home</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.navItem} onPress={() => navigate('image-placement')}>
            <Text style={styles.navIcon}>📷</Text>
            <Text style={styles.navLabel}>Visualize</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.navItem} onPress={() => navigate('cart')}>
            <Text style={styles.navIcon}>🛒</Text>
            <Text style={styles.navLabel}>Cart</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.navItem} onPress={() => navigate('profile')}>
            <Text style={[styles.navIcon, styles.activeNavIcon]}>👤</Text>
            <Text style={[styles.navLabel, styles.activeNavLabel]}>Profile</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F4',
  },
  header: {
    height: 60,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E7E5E4',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 10 : 0,
  },
  headerSpacer: {
    width: 40,
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 2,
    color: '#1C1917',
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 110,
  },
  profileCard: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 24,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E7E5E4',
    shadowColor: '#1C1917',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 24,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#E7E5E4',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#C5A880',
  },
  fullName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1917',
  },
  roleTag: {
    fontSize: 10,
    fontWeight: '700',
    color: '#C5A880',
    letterSpacing: 1.5,
    marginTop: 4,
  },
  infoSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E7E5E4',
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#78716C',
    letterSpacing: 1.5,
    marginBottom: 16,
    textTransform: 'uppercase',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F4',
  },
  lastInfoRow: {
    borderBottomWidth: 0,
  },
  infoLabel: {
    fontSize: 13,
    color: '#78716C',
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1C1917',
    maxWidth: '60%',
    textAlign: 'right',
  },
  actionSection: {
    gap: 12,
  },
  editBtn: {
    height: 48,
    backgroundColor: '#C5A880',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    letterSpacing: 1.5,
    fontSize: 12,
  },
  adminDashboardBtn: {
    height: 48,
    backgroundColor: '#1C1917',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  adminDashboardBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    letterSpacing: 1.5,
    fontSize: 12,
  },
  logoutBtn: {
    height: 48,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#B45309',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutBtnText: {
    color: '#B45309',
    fontWeight: '700',
    letterSpacing: 1.5,
    fontSize: 12,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: 70,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E7E5E4',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 12 : 0,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 60,
  },
  navIcon: {
    fontSize: 20,
    opacity: 0.4,
  },
  activeNavIcon: {
    opacity: 1,
  },
  navLabel: {
    fontSize: 10,
    color: '#78716C',
    marginTop: 2,
  },
  activeNavLabel: {
    color: '#C5A880',
    fontWeight: '700',
  },
});
