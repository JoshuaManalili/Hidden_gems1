import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  Platform,
  Dimensions,
} from 'react-native';
import { useAppStore } from '../services/store';

const { width } = Dimensions.get('window');

export default function ProductDetailsScreen() {
  const selectedProductId = useAppStore((state) => state.selectedProductId);
  const products = useAppStore((state) => state.products);
  const addToCart = useAppStore((state) => state.addToCart);
  const navigate = useAppStore((state) => state.navigate);
  const goBack = useAppStore((state) => state.goBack);

  const product = products.find((p) => p.id === selectedProductId);

  // States
  const [selectedColor, setSelectedColor] = useState<string | null>(
    product?.colors && product.colors.length > 0 ? product.colors[0] : null
  );
  const [quantity, setQuantity] = useState(1);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  if (!product) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Product not found.</Text>
        <TouchableOpacity style={styles.backBtn} onPress={goBack}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleAddToCart = () => {
    addToCart(product, quantity, selectedColor ?? undefined);
    setToastMessage(`Added ${quantity}x ${product.name} to Selection`);
    setShowToast(true);
    const timer = setTimeout(() => {
      setShowToast(false);
    }, 2000);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity, selectedColor ?? undefined);
    navigate('payment');
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backIcon} onPress={goBack}>
          <Text style={styles.backIconText}>◀</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>PRODUCT DETAIL</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Product Image */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: product.image_url }} style={styles.image} resizeMode="cover" />
        </View>

        {/* Info Block */}
        <View style={styles.infoContainer}>
          <View style={styles.metaRow}>
            <Text style={styles.categoryName}>{product.category}</Text>
            <View style={styles.ratingBadge}>
              <Text style={styles.ratingText}>⭐ 4.9</Text>
            </View>
          </View>

          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.productPrice}>${product.price.toFixed(2)}</Text>

          {/* Color Selector */}
          {product.colors && product.colors.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>COLOR VARIATION</Text>
              <View style={styles.colorRow}>
                {product.colors.map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.colorCircle,
                      { backgroundColor: color },
                      selectedColor === color && styles.activeColorCircle,
                    ]}
                    onPress={() => setSelectedColor(color)}
                  >
                    {selectedColor === color && (
                      <View style={styles.colorDot} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Quantity Selector */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>QUANTITY</Text>
            <View style={styles.quantityRow}>
              <TouchableOpacity
                style={styles.quantityBtn}
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Text style={styles.quantityBtnText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.quantityText}>{quantity}</Text>
              <TouchableOpacity
                style={styles.quantityBtn}
                onPress={() => setQuantity(quantity + 1)}
              >
                <Text style={styles.quantityBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>ABOUT THIS PIECE</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Buy & Cart Buttons Panel */}
      <View style={styles.buttonPanel}>
        <TouchableOpacity
          style={[styles.actionButton, styles.cartButton]}
          activeOpacity={0.8}
          onPress={handleAddToCart}
        >
          <Text style={styles.cartButtonText}>ADD TO CART</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.buyButton]}
          activeOpacity={0.8}
          onPress={handleBuyNow}
        >
          <Text style={styles.buyButtonText}>BUY NOW</Text>
        </TouchableOpacity>
      </View>
      
      {/* Toast Notification */}
      {showToast && (
        <View style={styles.toastContainer}>
          <Text style={styles.toastText}>✓  {toastMessage}</Text>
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F4',
    gap: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#78716C',
  },
  backBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#C5A880',
    borderRadius: 8,
  },
  backBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  scrollContent: {
    paddingBottom: 110,
  },
  imageContainer: {
    width: width,
    height: width,
    backgroundColor: '#E7E5E4',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  infoContainer: {
    padding: 24,
    backgroundColor: '#F5F5F4',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#C5A880',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  ratingBadge: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1C1917',
  },
  productName: {
    fontSize: 24,
    fontWeight: '300',
    color: '#1C1917',
    fontFamily: 'serif',
    marginTop: 8,
  },
  productPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: '#C5A880',
    marginTop: 6,
  },
  section: {
    marginTop: 24,
    borderTopWidth: 1,
    borderTopColor: '#E7E5E4',
    paddingTop: 20,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#78716C',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 12,
  },
  colorCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeColorCircle: {
    borderWidth: 2,
    borderColor: '#1C1917',
  },
  colorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  quantityBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#E7E5E4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityBtnText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1917',
  },
  quantityText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1C1917',
  },
  description: {
    fontSize: 14,
    color: '#78716C',
    lineHeight: 22,
  },
  buttonPanel: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: 90,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E7E5E4',
    flexDirection: 'row',
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 12,
    paddingBottom: Platform.OS === 'ios' ? 12 : 0,
  },
  actionButton: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartButton: {
    backgroundColor: '#E7E5E4',
    borderWidth: 1,
    borderColor: '#C5A880',
  },
  cartButtonText: {
    color: '#C5A880',
    fontWeight: '700',
    letterSpacing: 1.5,
    fontSize: 12,
  },
  buyButton: {
    backgroundColor: '#C5A880',
  },
  buyButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    letterSpacing: 1.5,
    fontSize: 12,
  },
  toastContainer: {
    position: 'absolute',
    bottom: 110,
    alignSelf: 'center',
    backgroundColor: '#1C1917',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#C5A880',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
    zIndex: 999,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
});
