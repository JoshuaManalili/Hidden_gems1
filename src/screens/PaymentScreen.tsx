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
  ActivityIndicator,
} from 'react-native';
import { useAppStore } from '../services/store';

export default function PaymentScreen() {
  const currentUser = useAppStore((state) => state.currentUser);
  const cart = useAppStore((state) => state.cart);
  const clearSelectedFromCart = useAppStore((state) => state.clearSelectedFromCart);
  const navigate = useAppStore((state) => state.navigate);
  const goBack = useAppStore((state) => state.goBack);

  // Form Fields (Autofilled from Profile)
  const [fullName, setFullName] = useState(currentUser?.full_name ?? '');
  const [address, setAddress] = useState(currentUser?.address ?? '');
  const [phone, setPhone] = useState(currentUser?.phone_number ?? '');

  // Payment Method State
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod'>('card');

  // Card Info
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');

  // States
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Calculations (Calculated on selected items only)
  const checkoutItems = cart.filter((item) => item.selected !== false);
  const subtotal = checkoutItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = checkoutItems.length === 0 ? 0 : (subtotal > 500 ? 0 : 49.00);
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const handlePurchase = () => {
    setErrorMessage(null);

    if (!fullName.trim() || !address.trim() || !phone.trim()) {
      setErrorMessage('Please complete all shipping address fields.');
      return;
    }

    if (paymentMethod === 'card') {
      if (!cardNumber || !cardExpiry || !cardCVV) {
        setErrorMessage('Please complete all payment card details.');
        return;
      }

      if (cardNumber.length < 16) {
        setErrorMessage('Security constraint: Card number must be 16 digits.');
        return;
      }
    }

    setLoading(true);

    // Simulate Payment Gateway processing (Supabase Stripe edge function mock)
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      clearSelectedFromCart();
    }, 2000);
  };

  if (success) {
    return (
      <View style={styles.successContainer}>
        <View style={styles.successIconContainer}>
          <Text style={styles.successIcon}>✓</Text>
        </View>
        <Text style={styles.successTitle}>ORDER CONFIRMED</Text>
        <Text style={styles.successSubtitle}>Thank you for shopping with Hidden Gems.</Text>
        <Text style={styles.successDesc}>
          Your premium furniture order has been securely processed. You will receive an SMS and email notification shortly.
        </Text>
        <TouchableOpacity style={styles.homeBtn} onPress={() => navigate('home')}>
          <Text style={styles.homeBtnText}>RETURN TO HOME</Text>
        </TouchableOpacity>
      </View>
    );
  }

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
        <Text style={styles.headerTitle}>SECURE CHECKOUT</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

        {/* Shipping Form */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>SHIPPING ADDRESS</Text>
          
          <Text style={styles.inputLabel}>Recipient Name</Text>
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={(txt) => {
              setFullName(txt);
              setErrorMessage(null);
            }}
            placeholder="e.g. John Doe"
          />

          <Text style={styles.inputLabel}>Delivery Address</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={address}
            onChangeText={(txt) => {
              setAddress(txt);
              setErrorMessage(null);
            }}
            multiline
            numberOfLines={2}
            placeholder="e.g. 124 Aesthetic Blvd, Design District, NY"
          />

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
        </View>

        {/* Payment Form */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>PAYMENT METHOD</Text>

          {/* Styled Tabs Selector */}
          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tabBtn, paymentMethod === 'card' && styles.activeTabBtn]}
              onPress={() => {
                setPaymentMethod('card');
                setErrorMessage(null);
              }}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabBtnText, paymentMethod === 'card' && styles.activeTabBtnText]}>
                💳 Card
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabBtn, paymentMethod === 'cod' && styles.activeTabBtn]}
              onPress={() => {
                setPaymentMethod('cod');
                setErrorMessage(null);
              }}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabBtnText, paymentMethod === 'cod' && styles.activeTabBtnText]}>
                💵 COD
              </Text>
            </TouchableOpacity>
          </View>

          {paymentMethod === 'card' ? (
            <View>
              <Text style={styles.inputLabel}>Credit Card Number</Text>
              <TextInput
                style={styles.input}
                value={cardNumber}
                onChangeText={(txt) => {
                  setCardNumber(txt.replace(/[^0-9]/g, ''));
                  setErrorMessage(null);
                }}
                keyboardType="numeric"
                maxLength={16}
                placeholder="e.g. 4111 2222 3333 4444"
              />

              <View style={styles.cardRow}>
                <View style={styles.cardCol}>
                  <Text style={styles.inputLabel}>Expiry Date</Text>
                  <TextInput
                    style={styles.input}
                    value={cardExpiry}
                    onChangeText={(txt) => {
                      setCardExpiry(txt);
                      setErrorMessage(null);
                    }}
                    maxLength={5}
                    placeholder="MM/YY"
                  />
                </View>

                <View style={styles.cardCol}>
                  <Text style={styles.inputLabel}>CVV Code</Text>
                  <TextInput
                    style={styles.input}
                    value={cardCVV}
                    onChangeText={(txt) => {
                      setCardCVV(txt.replace(/[^0-9]/g, ''));
                      setErrorMessage(null);
                    }}
                    keyboardType="numeric"
                    secureTextEntry
                    maxLength={4}
                    placeholder="•••"
                  />
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.codContainer}>
              <View style={styles.codIconContainer}>
                <Text style={styles.codIcon}>💵</Text>
              </View>
              <Text style={styles.codTitle}>Cash on Delivery Selected</Text>
              <Text style={styles.codDesc}>
                Pay with cash upon delivery of your premium furniture. A representative will contact you to verify details.
              </Text>
            </View>
          )}
        </View>

        {/* Totals Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>ORDER SUMMARY</Text>
          
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Items Subtotal</Text>
            <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
          </View>
          
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Shipping & Handling</Text>
            <Text style={styles.summaryValue}>
              {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Sales Tax (8%)</Text>
            <Text style={styles.summaryValue}>${tax.toFixed(2)}</Text>
          </View>

          <View style={[styles.summaryRow, styles.summaryTotalRow]}>
            <Text style={styles.summaryTotalLabel}>GRAND TOTAL</Text>
            <Text style={styles.summaryTotalValue}>${total.toFixed(2)}</Text>
          </View>
        </View>

        {/* Purchase Trigger */}
        <TouchableOpacity
          style={styles.payBtn}
          onPress={handlePurchase}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.payBtnText}>
              {paymentMethod === 'card' ? 'AUTHORIZE PAYMENT' : 'PLACE ORDER (COD)'}
            </Text>
          )}
        </TouchableOpacity>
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
    padding: 20,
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
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#C5A880',
    letterSpacing: 1.5,
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#78716C',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: '#E7E5E4',
    backgroundColor: '#F5F5F4',
    borderRadius: 6,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#1C1917',
    marginBottom: 14,
  },
  textArea: {
    height: 60,
    paddingTop: 8,
    textAlignVertical: 'top',
  },
  cardRow: {
    flexDirection: 'row',
    gap: 12,
  },
  cardCol: {
    flex: 1,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E7E5E4',
    marginBottom: 20,
  },
  summaryTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1C1917',
    letterSpacing: 1.5,
    marginBottom: 16,
    textAlign: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#78716C',
  },
  summaryValue: {
    fontSize: 13,
    color: '#1C1917',
    fontWeight: '600',
  },
  summaryTotalRow: {
    borderTopWidth: 1,
    borderTopColor: '#E7E5E4',
    paddingTop: 12,
    marginTop: 8,
  },
  summaryTotalLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1C1917',
  },
  summaryTotalValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#C5A880',
  },
  payBtn: {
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
  },
  payBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    letterSpacing: 2,
    fontSize: 13,
  },
  successContainer: {
    flex: 1,
    backgroundColor: '#F5F5F4',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 16,
  },
  successIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#C5A880',
    marginBottom: 8,
  },
  successIcon: {
    fontSize: 32,
    color: '#C5A880',
    fontWeight: 'bold',
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '300',
    color: '#1C1917',
    fontFamily: 'serif',
    letterSpacing: 2,
  },
  successSubtitle: {
    fontSize: 14,
    color: '#C5A880',
    fontWeight: '600',
    marginTop: -8,
  },
  successDesc: {
    fontSize: 13,
    color: '#78716C',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  homeBtn: {
    height: 48,
    width: '100%',
    backgroundColor: '#C5A880',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  homeBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    letterSpacing: 2,
    fontSize: 12,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: '#F5F5F4',
    borderRadius: 8,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
  },
  activeTabBtn: {
    backgroundColor: '#C5A880',
  },
  tabBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#78716C',
  },
  activeTabBtnText: {
    color: '#FFFFFF',
  },
  codContainer: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#FAF9F6',
    borderWidth: 1,
    borderColor: '#FEF3C7',
    alignItems: 'center',
    gap: 8,
  },
  codIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  codIcon: {
    fontSize: 20,
  },
  codTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1C1917',
    letterSpacing: 0.5,
  },
  codDesc: {
    fontSize: 12,
    color: '#78716C',
    textAlign: 'center',
    lineHeight: 18,
  },
});
