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
  ImageBackground,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAppStore, Product } from '../services/store';
import { supabase } from '../services/supabase';

const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let base64 = '';
  let i = 0;
  while (i < len) {
    const byte1 = bytes[i++];
    const byte2 = i < len ? bytes[i++] : NaN;
    const byte3 = i < len ? bytes[i++] : NaN;
    
    const enc1 = byte1 >> 2;
    const enc2 = ((byte1 & 3) << 4) | (isNaN(byte2) ? 0 : byte2 >> 4);
    const enc3 = isNaN(byte2) ? 64 : ((byte2 & 15) << 2) | (isNaN(byte3) ? 0 : byte3 >> 6);
    const enc4 = isNaN(byte3) ? 64 : byte3 & 63;
    
    base64 += chars.charAt(enc1) + chars.charAt(enc2) +
              (enc3 === 64 ? '=' : chars.charAt(enc3)) +
              (enc4 === 64 ? '=' : chars.charAt(enc4));
  }
  return base64;
};

const { width } = Dimensions.get('window');
const canvasHeight = 350;

const roomBackdrops = [
  { id: 'room-1', name: 'Minimalist Salon', uri: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=800' },
  { id: 'room-2', name: 'Sunlight Corner', uri: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&q=80&w=800' },
  { id: 'room-3', name: 'Warm Living Room', uri: 'https://images.unsplash.com/photo-1600121848594-d8644e57abab?auto=format&fit=crop&q=80&w=800' },
];

export default function ImagePlacementScreen() {
  const products = useAppStore((state) => state.products).filter((p) => !p.is_hidden);
  const navigate = useAppStore((state) => state.navigate);

  // States
  const [selectedBackdrop, setSelectedBackdrop] = useState(roomBackdrops[0]);
  const [selectedFurniture, setSelectedFurniture] = useState<Product | null>(products[0] || null);

  // AI Background Remover States
  const [removedBgImages, setRemovedBgImages] = useState<Record<string, string>>({}); // id -> base64 uri
  const [removingBg, setRemovingBg] = useState(false);

  // Overlay Manipulation States
  const [posX, setPosX] = useState(0);
  const [posY, setPosY] = useState(0);
  const [scale, setScale] = useState(1.0);
  const [rotation, setRotation] = useState(0); // degrees

  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissionResult.granted) {
      alert("Permission to access camera is required!");
      return;
    }
    
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 1,
    });
    
    if (!result.canceled && result.assets && result.assets.length > 0) {
      const customBackdrop = {
        id: `custom-backdrop-${Date.now()}`,
        name: 'Custom Photo',
        uri: result.assets[0].uri
      };
      setSelectedBackdrop(customBackdrop);
    }
  };

  const selectFromGallery = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      alert("Permission to access gallery is required!");
      return;
    }
    
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      quality: 1,
    });
    
    if (!result.canceled && result.assets && result.assets.length > 0) {
      const customBackdrop = {
        id: `custom-backdrop-${Date.now()}`,
        name: 'Custom Photo',
        uri: result.assets[0].uri
      };
      setSelectedBackdrop(customBackdrop);
    }
  };

  const removeBackground = async () => {
    if (!selectedFurniture) return;
    setRemovingBg(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      const response = await fetch('https://wsrkqnyhgoyofrapstfv.supabase.co/functions/v1/remove-bg', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          image_url: selectedFurniture.image_url,
        }),
      });
      
      if (!response.ok) {
        const errText = await response.text();
        console.error("Edge function error details:", errText);
        alert(`AI background removal failed: ${response.statusText}`);
        setRemovingBg(false);
        return;
      }
      
      const arrayBuffer = await response.arrayBuffer();
      const base64 = arrayBufferToBase64(arrayBuffer);
      const base64Uri = `data:image/png;base64,${base64}`;
      
      setRemovedBgImages((prev) => ({
        ...prev,
        [selectedFurniture.id]: base64Uri,
      }));
    } catch (error: any) {
      console.error("Fetch background removal error:", error);
      alert(`Error calling background remover Edge Function: ${error.message || error}`);
    } finally {
      setRemovingBg(false);
    }
  };

  const resetOverlay = () => {
    setPosX(0);
    setPosY(0);
    setScale(1.0);
    setRotation(0);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerSpacer} />
        <Text style={styles.headerTitle}>ROOM VISUALIZER</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* visualizer Canvas */}
        <View style={styles.canvasContainer}>
          <ImageBackground source={{ uri: selectedBackdrop.uri }} style={styles.backdropImage}>
            {selectedFurniture && (
              <View
                style={[
                  styles.furnitureOverlayWrapper,
                  {
                    transform: [
                      { translateX: posX },
                      { translateY: posY },
                      { scale: scale },
                      { rotate: `${rotation}deg` },
                    ],
                  },
                ]}
              >
                <Image
                  source={{ uri: removedBgImages[selectedFurniture.id] || selectedFurniture.image_url }}
                  style={styles.overlayFurnitureImage}
                  resizeMode="contain"
                />
              </View>
            )}
            
            {/* Watermark badge */}
            <View style={styles.canvasBadge}>
              <Text style={styles.canvasBadgeText}>AESTHETIC PLACEMENT ENGINE</Text>
            </View>
          </ImageBackground>
        </View>

        {/* AI Background Remover Button Panel */}
        {selectedFurniture && (
          <View style={styles.aiPanel}>
            <TouchableOpacity
              style={[
                styles.aiBtn,
                removingBg && styles.aiBtnDisabled,
                removedBgImages[selectedFurniture.id] && styles.aiBtnSuccess
              ]}
              onPress={removeBackground}
              disabled={removingBg}
              activeOpacity={0.8}
            >
              <Text style={[styles.aiBtnText, removedBgImages[selectedFurniture.id] && styles.aiBtnTextSuccess]}>
                {removingBg
                  ? '⚡ REMOVING BACKGROUND WITH AI...'
                  : removedBgImages[selectedFurniture.id]
                  ? '✓ AI BACKGROUND REMOVED'
                  : '✨ REMOVE FURNITURE BACKGROUND (AI)'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* manipulation Pad */}
        <View style={styles.controlPad}>
          <Text style={styles.padTitle}>PLACEMENT CONTROLS</Text>
          
          <View style={styles.controlRow}>
            {/* Position Controls */}
            <View style={styles.controlGroup}>
              <Text style={styles.controlLabel}>Translate</Text>
              <View style={styles.numpad}>
                <TouchableOpacity style={styles.numBtn} onPress={() => setPosY((y) => y - 10)}>
                  <Text style={styles.numText}>▲</Text>
                </TouchableOpacity>
                <View style={styles.numpadRow}>
                  <TouchableOpacity style={styles.numBtn} onPress={() => setPosX((x) => x - 10)}>
                    <Text style={styles.numText}>◀</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.numBtn, styles.numResetBtn]} onPress={resetOverlay}>
                    <Text style={styles.numText}>🔄</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.numBtn} onPress={() => setPosX((x) => x + 10)}>
                    <Text style={styles.numText}>▶</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity style={styles.numBtn} onPress={() => setPosY((y) => y + 10)}>
                  <Text style={styles.numText}>▼</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Scaling & Rotation Controls */}
            <View style={styles.controlGroup}>
              <Text style={styles.controlLabel}>Scale & Rotate</Text>
              <View style={styles.scaleRow}>
                <TouchableOpacity style={styles.padBtn} onPress={() => setScale((s) => Math.max(0.4, s - 0.1))}>
                  <Text style={styles.padBtnText}>Zoom -</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.padBtn} onPress={() => setScale((s) => Math.min(2.5, s + 0.1))}>
                  <Text style={styles.padBtnText}>Zoom +</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.scaleRow}>
                <TouchableOpacity style={styles.padBtn} onPress={() => setRotation((r) => r - 15)}>
                  <Text style={styles.padBtnText}>↺ Rot</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.padBtn} onPress={() => setRotation((r) => r + 15)}>
                  <Text style={styles.padBtnText}>Rot ↻</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Room Presets */}
        <View style={styles.selectorSection}>
          <Text style={styles.sectionTitle}>1. Select Room Backdrop</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presetsScroll}>
            {/* Custom Backdrop Actions */}
            <TouchableOpacity style={styles.uploadBtn} onPress={takePhoto} activeOpacity={0.8}>
              <Text style={styles.uploadIcon}>📸</Text>
              <Text style={styles.uploadLabel}>Camera</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.uploadBtn} onPress={selectFromGallery} activeOpacity={0.8}>
              <Text style={styles.uploadIcon}>🖼️</Text>
              <Text style={styles.uploadLabel}>Gallery</Text>
            </TouchableOpacity>

            {roomBackdrops.map((backdrop) => (
              <TouchableOpacity
                key={backdrop.id}
                style={[
                  styles.presetCard,
                  selectedBackdrop.id === backdrop.id && styles.activePresetCard,
                ]}
                onPress={() => setSelectedBackdrop(backdrop)}
              >
                <Image source={{ uri: backdrop.uri }} style={styles.presetThumb} />
                <Text style={[styles.presetLabel, selectedBackdrop.id === backdrop.id && styles.activePresetLabel]}>
                  {backdrop.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Furniture Selector */}
        <View style={styles.selectorSection}>
          <Text style={styles.sectionTitle}>2. Select Furniture Piece</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presetsScroll}>
            {products.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.furnitureCard,
                  selectedFurniture?.id === item.id && styles.activeFurnitureCard,
                ]}
                onPress={() => {
                  setSelectedFurniture(item);
                  resetOverlay();
                }}
              >
                <Image source={{ uri: item.image_url }} style={styles.furnitureThumb} />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.furnitureLabel,
                    selectedFurniture?.id === item.id && styles.activeFurnitureLabel,
                  ]}
                >
                  {item.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </ScrollView>

      {/* Reusable Bottom Nav for User Portal */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigate('home')}>
          <Text style={styles.navIcon}>🏠</Text>
          <Text style={styles.navLabel}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => navigate('image-placement')}>
          <Text style={[styles.navIcon, styles.activeNavIcon]}>📷</Text>
          <Text style={[styles.navLabel, styles.activeNavLabel]}>Visualize</Text>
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
    paddingBottom: 110,
  },
  canvasContainer: {
    height: canvasHeight,
    backgroundColor: '#E7E5E4',
    overflow: 'hidden',
    borderBottomWidth: 1,
    borderBottomColor: '#D6D3D1',
  },
  backdropImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  furnitureOverlayWrapper: {
    width: 180,
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayFurnitureImage: {
    width: '100%',
    height: '100%',
    backgroundColor: 'transparent',
    // Apply soft alpha shadows to blend images nicely
    shadowColor: '#1C1917',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  canvasBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(28, 25, 23, 0.65)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
  },
  canvasBadgeText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  controlPad: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E7E5E4',
  },
  padTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#78716C',
    letterSpacing: 1.5,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  controlRow: {
    flexDirection: 'row',
    gap: 16,
  },
  controlGroup: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  controlLabel: {
    fontSize: 10,
    color: '#78716C',
    fontWeight: '600',
  },
  numpad: {
    alignItems: 'center',
    gap: 4,
  },
  numpadRow: {
    flexDirection: 'row',
    gap: 4,
  },
  numBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5F5F4',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  numResetBtn: {
    backgroundColor: '#FEF3C7',
    borderColor: '#C5A880',
  },
  numText: {
    fontSize: 13,
    color: '#1C1917',
  },
  scaleRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
  },
  padBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#F5F5F4',
    borderWidth: 1,
    borderColor: '#E7E5E4',
    width: 72,
    alignItems: 'center',
  },
  padBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1C1917',
  },
  selectorSection: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1C1917',
    marginHorizontal: 16,
    marginBottom: 10,
  },
  presetsScroll: {
    paddingHorizontal: 16,
    gap: 12,
  },
  presetCard: {
    width: 100,
    marginRight: 4,
    gap: 6,
  },
  activePresetCard: {
    opacity: 1,
  },
  presetThumb: {
    width: 100,
    height: 70,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  presetLabel: {
    fontSize: 11,
    color: '#78716C',
    textAlign: 'center',
  },
  activePresetLabel: {
    color: '#C5A880',
    fontWeight: '700',
  },
  furnitureCard: {
    width: 80,
    marginRight: 4,
    gap: 6,
    alignItems: 'center',
  },
  activeFurnitureCard: {
    opacity: 1,
  },
  furnitureThumb: {
    width: 80,
    height: 80,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E7E5E4',
    backgroundColor: '#FFFFFF',
  },
  furnitureLabel: {
    fontSize: 10,
    color: '#78716C',
    textAlign: 'center',
    width: '100%',
  },
  activeFurnitureLabel: {
    color: '#C5A880',
    fontWeight: '700',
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
  aiPanel: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  aiBtn: {
    height: 44,
    backgroundColor: '#1C1917',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C5A880',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#1C1917',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  aiBtnDisabled: {
    opacity: 0.6,
    backgroundColor: '#78716C',
    borderColor: '#78716C',
  },
  aiBtnSuccess: {
    backgroundColor: '#FEF3C7',
    borderColor: '#C5A880',
  },
  aiBtnText: {
    color: '#C5A880',
    fontWeight: '700',
    letterSpacing: 1.5,
    fontSize: 11,
  },
  aiBtnTextSuccess: {
    color: '#B45309',
  },
  uploadBtn: {
    width: 80,
    height: 70,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C5A880',
    backgroundColor: '#FAF9F6',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 4,
    gap: 4,
  },
  uploadIcon: {
    fontSize: 18,
  },
  uploadLabel: {
    fontSize: 10,
    color: '#C5A880',
    fontWeight: '700',
  },
});
