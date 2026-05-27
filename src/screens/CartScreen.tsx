import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useAppStore, CartItem } from '../services/store';

export default function CartScreen() {
  const cart = useAppStore((state) => state.cart);
  const updateQuantity = useAppStore((state) => state.updateCartQuantity);
  const removeFromCart = useAppStore((state) => state.removeFromCart);
  const navigate = useAppStore((state) => state.navigate);
  const goBack = useAppStore((state) => state.goBack);
  const toggleCartItemSelection = useAppStore((state) => state.toggleCartItemSelection);

  // Subtotal (Calculated on selected items only)
  const selectedItems = cart.filter((item) => item.selected !== false);
  const subtotal = selectedItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = selectedItems.length === 0 ? 0 : (subtotal > 500 ? 0 : 49.00); // Free shipping above $500
  const tax = subtotal * 0.08; // 8% sales tax
  const total = subtotal + shipping + tax;
  const isCheckoutDisabled = selectedItems.length === 0;

  const renderCartItem = ({ item }: { item: CartItem }) => {
    return (
      <View style={styles.cartCard}>
        {/* Custom Selection Checkbox */}
        <TouchableOpacity
          style={[styles.checkbox, item.selected !== false && styles.checkboxActive]}
          onPress={() => toggleCartItemSelection(item.product.id, item.selectedColor)}
          activeOpacity={0.7}
        >
          {item.selected !== false && <Text style={styles.checkmark}>✓</Text>}
        </TouchableOpacity>

        <Image source={{ uri: item.product.image_url }} style={styles.itemImage} />
        <View style={styles.itemInfo}>
          <View style={styles.itemHeader}>
            <Text style={styles.itemName} numberOfLines={1}>
              {item.product.name}
            </Text>
            <TouchableOpacity
              onPress={() => removeFromCart(item.product.id, item.selectedColor)}
              style={styles.deleteBtn}
            >
              <Text style={styles.deleteBtnText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <Text style={styles.itemCategory}>{item.product.category}</Text>
          
          {item.selectedColor && (
            <View style={styles.colorRow}>
              <Text style={styles.colorLabel}>Color: </Text>
              <View style={[styles.colorIndicator, { backgroundColor: item.selectedColor }]} />
            </View>
          )}

          <View style={styles.actionRow}>
            <Text style={styles.itemPrice}>${item.product.price.toFixed(2)}</Text>
            
            <View style={styles.quantityRow}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => updateQuantity(item.product.id, item.quantity - 1, item.selectedColor)}
              >
                <Text style={styles.qtyBtnText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.qtyText}>{item.quantity}</Text>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => updateQuantity(item.product.id, item.quantity + 1, item.selectedColor)}
              >
                <Text style={styles.qtyBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backIcon} onPress={goBack}>
          <Text style={styles.backIconText}>◀</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>YOUR SELECTION</Text>
        <View style={styles.headerSpacer} />
      </View>

      {cart.length > 0 ? (
        <View style={styles.flexContainer}>
          <FlatList
            data={cart}
            renderItem={renderCartItem}
            keyExtractor={(item, index) => `${item.product.id}-${item.selectedColor ?? ''}-${index}`}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />

          {/* Pricing Panel */}
          <View style={styles.pricingPanel}>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Subtotal</Text>
              <Text style={styles.priceValue}>${subtotal.toFixed(2)}</Text>
            </View>

            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Shipping Courier</Text>
              <Text style={styles.priceValue}>
                {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
              </Text>
            </View>

            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Estimated Tax (8%)</Text>
              <Text style={styles.priceValue}>${tax.toFixed(2)}</Text>
            </View>

            <View style={[styles.priceRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>TOTAL</Text>
              <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
            </View>

            <TouchableOpacity
              style={[styles.checkoutBtn, isCheckoutDisabled && styles.checkoutBtnDisabled]}
              activeOpacity={0.8}
              onPress={() => !isCheckoutDisabled && navigate('payment')}
              disabled={isCheckoutDisabled}
            >
              <Text style={styles.checkoutBtnText}>COMPLETE PURCHASE</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Your cart is empty.</Text>
          <TouchableOpacity style={styles.browseBtn} onPress={() => navigate('home')}>
            <Text style={styles.browseBtnText}>BROWSE FURNITURE</Text>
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
  flexContainer: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 20,
  },
  cartCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#E7E5E4',
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1917',
    maxWidth: '85%',
  },
  deleteBtn: {
    paddingHorizontal: 4,
  },
  deleteBtnText: {
    fontSize: 14,
    color: '#78716C',
  },
  itemCategory: {
    fontSize: 11,
    color: '#78716C',
    marginTop: 2,
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  colorLabel: {
    fontSize: 11,
    color: '#78716C',
  },
  colorIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#C5A880',
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F4',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  qtyBtn: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1917',
  },
  qtyText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1C1917',
    paddingHorizontal: 6,
  },
  pricingPanel: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E7E5E4',
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 24 : 16,
    gap: 8,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 12,
    color: '#78716C',
  },
  priceValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1C1917',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#E7E5E4',
    paddingTop: 12,
    marginTop: 4,
    marginBottom: 8,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1C1917',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#C5A880',
  },
  checkoutBtn: {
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
  },
  checkoutBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    letterSpacing: 2,
    fontSize: 12,
  },
  checkoutBtnDisabled: {
    backgroundColor: '#A8A29E',
    opacity: 0.5,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#C5A880',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    alignSelf: 'center',
  },
  checkboxActive: {
    backgroundColor: '#C5A880',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    lineHeight: 14,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 16,
  },
  emptyText: {
    fontSize: 15,
    color: '#78716C',
  },
  browseBtn: {
    height: 44,
    paddingHorizontal: 24,
    backgroundColor: '#C5A880',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  browseBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    letterSpacing: 1.5,
    fontSize: 11,
  },
});
