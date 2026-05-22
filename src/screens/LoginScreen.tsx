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

export default function LoginScreen() {
  const [authMethod, setAuthMethod] = useState<'email' | 'phone'>('email');
  const isAdmin = Platform.OS === 'web';
  
  // Inputs
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  
  // Toggles & Loading
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loginStore = useAppStore((state) => state.login);
  const navigate = useAppStore((state) => state.navigate);

  const validatePassword = (pass: string) => {
    // Strong password validation: 8+ chars
    return pass.length >= 8;
  };

  const handleLogin = async () => {
    setErrorMessage(null);

    const loginIdentifier = authMethod === 'email' ? email : phone;
    
    if (!loginIdentifier) {
      setErrorMessage(authMethod === 'email' ? 'Please enter your email.' : 'Please enter your mobile number.');
      return;
    }

    if (authMethod === 'email' && !loginIdentifier.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    if (!validatePassword(password)) {
      setErrorMessage('Security constraint: Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);
    try {
      const role = isAdmin ? 'admin' : 'user';
      const result = await loginStore(loginIdentifier, role, password);
      if (!result.success) {
        setErrorMessage(result.error ?? 'Authentication failed.');
      }
    } catch (err: any) {
      setErrorMessage('An unexpected error occurred during login.');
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
        {/* Diamond Header Logo */}
        <View style={styles.logoSection}>
          <View style={styles.diamond}>
            <View style={styles.innerDiamond} />
          </View>
          <Text style={styles.brandTitle}>HIDDEN GEMS</Text>
          <Text style={styles.brandSubtitle}>TIMELESS FURNITURE</Text>
        </View>

        {/* Portal Mode Flag */}
        <Text style={styles.portalIndicator}>
          {isAdmin ? 'ADMINISTRATOR SECURE PORTAL' : 'CUSTOMER CONCIERGE'}
        </Text>

        {/* Email vs Phone Toggle Buttons */}
        <View style={styles.toggleRow}>
          <TouchableOpacity
            style={[styles.toggleBtn, authMethod === 'email' && styles.activeToggleBtn]}
            onPress={() => {
              setAuthMethod('email');
              setErrorMessage(null);
            }}
          >
            <Text style={[styles.toggleText, authMethod === 'email' && styles.activeToggleText]}>
              Email
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.toggleBtn, authMethod === 'phone' && styles.activeToggleBtn]}
            onPress={() => {
              setAuthMethod('phone');
              setErrorMessage(null);
            }}
          >
            <Text style={[styles.toggleText, authMethod === 'phone' && styles.activeToggleText]}>
              Phone
            </Text>
          </TouchableOpacity>
        </View>

        {/* Form Container */}
        <View style={styles.formContainer}>
          {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

          {/* Email / Phone Field */}
          <Text style={styles.inputLabel}>{authMethod === 'email' ? 'Email Address' : 'Mobile Number'}</Text>
          {authMethod === 'email' ? (
            <TextInput
              style={styles.input}
              placeholder="e.g. admin@hiddengems.com"
              placeholderTextColor="#A8A29E"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={(txt) => {
                setEmail(txt);
                setErrorMessage(null);
              }}
            />
          ) : (
            <TextInput
              style={styles.input}
              placeholder="e.g. +1 (555) 000-0000"
              placeholderTextColor="#A8A29E"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={(txt) => {
                setPhone(txt);
                setErrorMessage(null);
              }}
            />
          )}

          {/* Password Field */}
          <View style={styles.labelRow}>
            <Text style={styles.inputLabel}>Password</Text>
            {/* Show/Hide password toggle */}
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Text style={styles.showHideText}>{showPassword ? 'Hide' : 'Show'}</Text>
            </TouchableOpacity>
          </View>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor="#A8A29E"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            value={password}
            onChangeText={(txt) => {
              setPassword(txt);
              setErrorMessage(null);
            }}
          />

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.submitBtnText}>LOGIN</Text>
            )}
          </TouchableOpacity>

          {/* Switch Portal or Sign Up */}
          {!isAdmin && (
            <TouchableOpacity
              style={styles.signupLink}
              onPress={() => navigate('signup')}
            >
              <Text style={styles.signupText}>
                Don't have an account? <Text style={styles.signupHighlight}>Sign up</Text>
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F4', // Warm cream background
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 40,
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
    fontSize: 10,
    color: '#C5A880',
    textAlign: 'center',
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 24,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: '#E7E5E4',
    borderRadius: 8,
    padding: 3,
    marginBottom: 24,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 6,
  },
  activeToggleBtn: {
    backgroundColor: '#C5A880',
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#78716C',
  },
  activeToggleText: {
    color: '#FFFFFF',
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
    fontSize: 12,
    fontWeight: '600',
    color: '#78716C',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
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
  signupLink: {
    alignItems: 'center',
    marginTop: 16,
  },
  signupText: {
    fontSize: 13,
    color: '#78716C',
  },
  signupHighlight: {
    color: '#C5A880',
    fontWeight: '700',
  },
  portalToggle: {
    alignItems: 'center',
    marginTop: 20,
    paddingVertical: 8,
  },
  portalToggleText: {
    fontSize: 11,
    color: '#78716C',
    letterSpacing: 1,
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
});
