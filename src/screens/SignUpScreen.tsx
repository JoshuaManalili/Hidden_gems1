import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useAppStore } from '../services/store';

export default function SignUpScreen() {
  // Fields
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Toggles
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const signupStore = useAppStore((state) => state.signup);
  const navigate = useAppStore((state) => state.navigate);

  const validateEmail = (mail: string) => {
    return mail.includes('@') && mail.includes('.');
  };

  const handleSignUp = async () => {
    setErrorMessage(null);

    // Validation checks
    if (!fullName.trim()) {
      setErrorMessage('Full Name is required.');
      return;
    }
    if (!username.trim()) {
      setErrorMessage('Username is required.');
      return;
    }
    if (!validateEmail(email)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!phone.trim()) {
      setErrorMessage('Mobile Number is required for User Account setup.');
      return;
    }
    if (!address.trim()) {
      setErrorMessage('Delivery Address is required for User Account setup.');
      return;
    }
    if (!password) {
      setErrorMessage('Password is required.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('Strong Password Constraint: Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const result = await signupStore({
        email: email.trim(),
        username: username.trim(),
        full_name: fullName.trim(),
        phone_number: phone.trim(),
        address: address.trim(),
        password: password,
      });
      if (result.success) {
        // Zustand store automatically navigates to home
      } else {
        setErrorMessage(result.error ?? 'Registration failed. Please check inputs.');
      }
    } catch (err: any) {
      setErrorMessage('An unexpected error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Header Logo */}
        <View style={styles.logoSection}>
          <View style={styles.diamond}>
            <View style={styles.innerDiamond} />
          </View>
          <Text style={styles.brandTitle}>HIDDEN GEMS</Text>
          <Text style={styles.brandSubtitle}>TIMELESS FURNITURE</Text>
        </View>

        <Text style={styles.portalIndicator}>CREATE CUSTOMER CONCIERGE ACCOUNT</Text>

        <View style={styles.formContainer}>
          {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

          {/* Full Name */}
          <Text style={styles.inputLabel}>Full Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. John Doe"
            placeholderTextColor="#A8A29E"
            value={fullName}
            onChangeText={(txt) => {
              setFullName(txt);
              setErrorMessage(null);
            }}
          />

          {/* Username */}
          <Text style={styles.inputLabel}>Username</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. johndoe"
            placeholderTextColor="#A8A29E"
            autoCapitalize="none"
            value={username}
            onChangeText={(txt) => {
              setUsername(txt);
              setErrorMessage(null);
            }}
          />

          {/* Email */}
          <Text style={styles.inputLabel}>Email Address</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. john@example.com"
            placeholderTextColor="#A8A29E"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={(txt) => {
              setEmail(txt);
              setErrorMessage(null);
            }}
          />

          {/* Phone */}
          <Text style={styles.inputLabel}>Mobile Number</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. +1 (555) 019-2834"
            placeholderTextColor="#A8A29E"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={(txt) => {
              setPhone(txt);
              setErrorMessage(null);
            }}
          />

          {/* Address */}
          <Text style={styles.inputLabel}>Delivery Address</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 124 Aesthetic Blvd, Design District, NY"
            placeholderTextColor="#A8A29E"
            multiline
            numberOfLines={2}
            value={address}
            onChangeText={(txt) => {
              setAddress(txt);
              setErrorMessage(null);
            }}
          />

          {/* Password */}
          <View style={styles.labelRow}>
            <Text style={styles.inputLabel}>Password</Text>
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Text style={styles.showHideText}>{showPassword ? 'Hide' : 'Show'}</Text>
            </TouchableOpacity>
          </View>
          <TextInput
            style={styles.input}
            placeholder="Min. 8 characters"
            placeholderTextColor="#A8A29E"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            value={password}
            onChangeText={(txt) => {
              setPassword(txt);
              setErrorMessage(null);
            }}
          />

          {/* Confirm Password */}
          <Text style={styles.inputLabel}>Confirm Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Re-enter password"
            placeholderTextColor="#A8A29E"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            value={confirmPassword}
            onChangeText={(txt) => {
              setConfirmPassword(txt);
              setErrorMessage(null);
            }}
          />

          {/* Submit */}
          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleSignUp}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.submitBtnText}>CREATE ACCOUNT</Text>
            )}
          </TouchableOpacity>

          {/* Login Link */}
          <TouchableOpacity
            style={styles.loginLink}
            onPress={() => navigate('login')}
          >
            <Text style={styles.loginText}>
              Already have an account? <Text style={styles.loginHighlight}>Login</Text>
            </Text>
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
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 50,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 20,
    gap: 8,
  },
  diamond: {
    width: 48,
    height: 48,
    borderWidth: 2,
    borderColor: '#C5A880',
    transform: [{ rotate: '45deg' }],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  innerDiamond: {
    width: 24,
    height: 24,
    backgroundColor: '#C5A880',
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '300',
    letterSpacing: 4,
    color: '#1C1917',
    fontFamily: 'serif',
  },
  brandSubtitle: {
    fontSize: 9,
    fontWeight: '400',
    letterSpacing: 3,
    color: '#78716C',
  },
  portalIndicator: {
    fontSize: 9,
    color: '#C5A880',
    textAlign: 'center',
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 24,
  },
  formContainer: {
    gap: 12,
  },
  errorText: {
    color: '#B45309',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
    backgroundColor: '#FEF3C7',
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#78716C',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  showHideText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#C5A880',
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#E7E5E4',
    backgroundColor: '#E7E5E4',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 14,
    color: '#1C1917',
    marginBottom: 16,
  },
  submitBtn: {
    height: 50,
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
  submitBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    letterSpacing: 2,
    fontSize: 13,
  },
  loginLink: {
    alignItems: 'center',
    marginTop: 16,
  },
  loginText: {
    fontSize: 13,
    color: '#78716C',
  },
  loginHighlight: {
    color: '#C5A880',
    fontWeight: '700',
  },
});
