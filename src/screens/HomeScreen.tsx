import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  Dimensions,
  ScrollView,
  Platform,
} from 'react-native';
import { useAppStore, Product } from '../services/store';

const { width } = Dimensions.get('window');
const columnWidth = (width - 48) / 2;

export default function HomeScreen() {
  const products = useAppStore((state) => state.products);
  const categories = useAppStore((state) => state.categories);
  const navigate = useAppStore((state) => state.navigate);
  const cart = useAppStore((state) => state.cart);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Filter visible products (not hidden/deleted)
  const visibleProducts = products.filter(
    (product) =>
      !product.is_hidden &&
      (selectedCategory === 'All' || product.category === selectedCategory) &&
      (product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
       product.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const renderProductItem = ({ item }: { item: Product }) => {
    return (
      <TouchableOpacity
        style={styles.productCard}
        activeOpacity={0.9}
        onPress={() => navigate('product-details', { productId: item.id })}
      >
        <Image source={{ uri: item.image_url }} style={styles.productImage} />
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.productCategory}>{item.category}</Text>
          <Text style={styles.productPrice}>${item.price.toFixed(2)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Premium Header */}
      <View style={styles.header}>
        <View style={styles.headerSpacer} />
        <Text style={styles.headerTitle}>HIDDEN GEMS</Text>
        <TouchableOpacity style={styles.cartIconContainer} onPress={() => navigate('cart')}>
          <View style={styles.cartIcon}>
            <Text style={styles.cartIconText}>👜</Text>
            {cartCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{cartCount}</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Aesthetic Welcome Banner */}
        <View style={styles.bannerContainer}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&q=80&w=800' }}
            style={styles.bannerImage}
          />
          <View style={styles.bannerOverlay} />
          <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>Timeless Comfort,</Text>
            <Text style={styles.bannerSubtitle}>Curated For You.</Text>
            <Text style={styles.bannerDesc}>
              Discover beautiful designs matching your premium lifestyle.
            </Text>
          </View>
        </View>

        {/* Search Input Section */}
        <View style={styles.searchSection}>
          <View style={styles.searchBar}>
            <Text style={styles.searchEmoji}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search collections..."
              placeholderTextColor="#A8A29E"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Categories Bar */}
        <View style={styles.categorySection}>
          <Text style={styles.sectionTitle}>Curated Selection</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryBtn,
                  selectedCategory === cat && styles.activeCategoryBtn,
                ]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text
                  style={[
                    styles.categoryBtnText,
                    selectedCategory === cat && styles.activeCategoryBtnText,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Product Grid */}
        <View style={styles.gridSection}>
          {visibleProducts.length > 0 ? (
            <FlatList
              data={visibleProducts}
              renderItem={renderProductItem}
              keyExtractor={(item) => item.id}
              numColumns={2}
              scrollEnabled={false}
              columnWrapperStyle={styles.gridRow}
            />
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No furniture items match your criteria.</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Elegant Bottom Navigation Bar */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigate('home')}>
          <Text style={[styles.navIcon, styles.activeNavIcon]}>🏠</Text>
          <Text style={[styles.navLabel, styles.activeNavLabel]}>Home</Text>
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
          <Text style={styles.navIcon}>👤</Text>
          <Text style={styles.navLabel}>Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F4', // Warm cream background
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
    fontSize: 16,
    fontWeight: '300',
    letterSpacing: 4,
    color: '#1C1917',
    fontFamily: 'serif',
  },
  cartIconContainer: {
    width: 40,
    alignItems: 'flex-end',
  },
  cartIcon: {
    position: 'relative',
    padding: 4,
  },
  cartIconText: {
    fontSize: 20,
  },
  badge: {
    position: 'absolute',
    right: -4,
    top: -2,
    backgroundColor: '#B45309',
    borderRadius: 8,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  scrollContent: {
    paddingBottom: 100, // Avoid bottom nav overlap
  },
  bannerContainer: {
    height: 190,
    position: 'relative',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  bannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(28, 25, 23, 0.45)', // Premium dimming layer
  },
  bannerContent: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    right: 24,
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '300',
    fontFamily: 'serif',
  },
  bannerSubtitle: {
    color: '#C5A880',
    fontSize: 22,
    fontWeight: '400',
    fontFamily: 'serif',
    marginTop: 2,
  },
  bannerDesc: {
    color: '#E7E5E4',
    fontSize: 11,
    marginTop: 8,
    opacity: 0.9,
  },
  searchSection: {
    paddingHorizontal: 16,
    marginTop: 20,
  },
  searchBar: {
    flexDirection: 'row',
    backgroundColor: '#E7E5E4',
    borderRadius: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
    height: 44,
  },
  searchEmoji: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#1C1917',
  },
  categorySection: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '300',
    color: '#1C1917',
    fontFamily: 'serif',
    letterSpacing: 1.5,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  categoryScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#E7E5E4',
    marginRight: 8,
  },
  activeCategoryBtn: {
    backgroundColor: '#C5A880',
  },
  categoryBtnText: {
    fontSize: 13,
    color: '#78716C',
    fontWeight: '600',
  },
  activeCategoryBtnText: {
    color: '#FFFFFF',
  },
  gridSection: {
    paddingHorizontal: 16,
    marginTop: 16,
  },
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  productCard: {
    width: columnWidth,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  productImage: {
    width: '100%',
    height: columnWidth * 1.1,
    backgroundColor: '#E7E5E4',
  },
  productInfo: {
    padding: 12,
    gap: 2,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1917',
  },
  productCategory: {
    fontSize: 11,
    color: '#78716C',
  },
  productPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#C5A880',
    marginTop: 4,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    color: '#78716C',
    fontSize: 14,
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
