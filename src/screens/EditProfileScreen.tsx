import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from 'react-native';
import { useAppStore } from '../services/store';

export default function EditProfileScreen() {
  const currentUser = useAppStore((state) => state.currentUser);
  const updateProfile = useAppStore((state) => state.updateProfile);
  const goBack = useAppStore((state) => state.goBack);

  if (!currentUser) return null;

  const isAdmin = currentUser.role === 'admin';

  // Fields
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatar_url);
  const [fullName, setFullName] = useState(currentUser.full_name);
  const [username, setUsername] = useState(currentUser.username);
  const [phone, setPhone] = useState(currentUser.phone_number);
  const [address, setAddress] = useState(currentUser.address);

  // Errors
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSave = async () => {
    setErrorMessage(null);

    if (!fullName.trim()) {
      setErrorMessage('Full name is required.');
      return;
    }

    if (!isAdmin && !username.trim()) {
      setErrorMessage('Username is required.');
      return;
    }

    if (!isAdmin && !phone.trim()) {
      setErrorMessage('Mobile phone is required.');
      return;
    }

    if (!isAdmin && !address.trim()) {
      setErrorMessage('Delivery address is required.');
      return;
    }

    // Call store update
    const result = await updateProfile({
      avatar_url: avatarUrl.trim(),
      full_name: fullName.trim(),
      username: isAdmin ? currentUser.username : username.trim(), // Force preserve admin username
      phone_number: isAdmin ? '' : phone.trim(),
      address: isAdmin ? '' : address.trim(),
    });

    if (result.success) {
      goBack();
    } else {
      setErrorMessage(result.error ?? 'Failed to update profile.');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backIcon} onPress={goBack}>
          <Text style={styles.backIconText}>◀</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>EDIT PROFILE</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

        {/* Profile Picture Edit */}
        <View style={styles.avatarSection}>
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />
          
          {/* Quick Avatar Presets for demonstration */}
          <Text style={styles.presetTitle}>Select Profile Portrait Preset</Text>
          <View style={styles.presetsRow}>
            {[
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
              'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
              'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200',
              'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
            ].map((preset, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setAvatarUrl(preset)}
                style={[
                  styles.presetBtn,
                  avatarUrl === preset && styles.activePresetBtn,
                ]}
              >
                <Image source={{ uri: preset }} style={styles.presetImage} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Forms */}
        <View style={styles.formContainer}>
          {/* Full Name */}
          <Text style={styles.inputLabel}>Full Name</Text>
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={(txt) => {
              setFullName(txt);
              setErrorMessage(null);
            }}
            placeholder="e.g. John Doe"
          />

          {/* Username (Disabled for Admin, Enabled for User) */}
          <Text style={styles.inputLabel}>Username</Text>
          {isAdmin ? (
            <View style={styles.disabledInput}>
              <Text style={styles.disabledInputText}>@{currentUser.username}</Text>
              <Text style={styles.disabledHint}>Admin username cannot be edited</Text>
            </View>
          ) : (
            <TextInput
              style={styles.input}
              value={username}
              onChangeText={(txt) => {
                setUsername(txt);
                setErrorMessage(null);
              }}
              autoCapitalize="none"
              placeholder="e.g. johndoe"
            />
          )}

          {/* Mobile Phone (User Only) */}
          {!isAdmin && (
            <>
              <Text style={styles.inputLabel}>Mobile Phone</Text>
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={(txt) => {
                  setPhone(txt);
                  setErrorMessage(null);
                }}
                keyboardType="phone-pad"
                placeholder="e.g. +1 (555) 019-2834"
              />
            </>
          )}

          {/* Address (User Only) */}
          {!isAdmin && (
            <>
              <Text style={styles.inputLabel}>Delivery Address</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={address}
                onChangeText={(txt) => {
                  setAddress(txt);
                  setErrorMessage(null);
                }}
                multiline
                numberOfLines={3}
                placeholder="e.g. 124 Aesthetic Blvd, NY"
              />
            </>
          )}

          {/* Save Button */}
          <TouchableOpacity style={styles.saveBtn} activeOpacity={0.8} onPress={handleSave}>
            <Text style={styles.saveBtnText}>SAVE PROFILE UPDATES</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  backIcon: {
    width: 40,
    justifyContent: 'center',
  },
  backIconText: {
    fontSize: 16,
    color: '#78716C',
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 2,
    color: '#1C1917',
  },
  headerSpacer: {
    width: 40,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  errorText: {
    color: '#B45309',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
    backgroundColor: '#FEF3C7',
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: '#C5A880',
    backgroundColor: '#E7E5E4',
    marginBottom: 16,
  },
  presetTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: '#78716C',
    letterSpacing: 1,
    marginBottom: 8,
  },
  presetsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  presetBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  activePresetBtn: {
    borderColor: '#C5A880',
  },
  presetImage: {
    width: '100%',
    height: '100%',
  },
  formContainer: {
    gap: 14,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#78716C',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: -4,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: '#E7E5E4',
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#1C1917',
  },
  textArea: {
    height: 70,
    paddingTop: 8,
    textAlignVertical: 'top',
  },
  disabledInput: {
    height: 44,
    backgroundColor: '#E7E5E4',
    borderRadius: 6,
    paddingHorizontal: 12,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D6D3D1',
  },
  disabledInputText: {
    fontSize: 14,
    color: '#78716C',
    fontWeight: '600',
  },
  disabledHint: {
    fontSize: 9,
    color: '#78716C',
    fontStyle: 'italic',
    position: 'absolute',
    right: 12,
  },
  saveBtn: {
    height: 48,
    backgroundColor: '#C5A880',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#C5A880',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
    marginTop: 10,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    letterSpacing: 2,
    fontSize: 12,
  },
});
