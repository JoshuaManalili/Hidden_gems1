import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAppStore, Product } from '../services/store';

const imagePresets = [
  { name: 'Cream Boucle Chair', url: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&q=80&w=400' },
  { name: 'Vintage Oak Desk', url: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&q=80&w=400' },
  { name: 'Leather Lounge Bench', url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&q=80&w=400' },
  { name: 'Art Deco Cabinet', url: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&q=80&w=400' },
];

export default function AdminDashboardScreen() {
  const products = useAppStore((state) => state.products);
  const categories = useAppStore((state) => state.categories).filter((c) => c !== 'All');
  const activityLogs = useAppStore((state) => state.activityLogs);
  
  // Store actions
  const addProduct = useAppStore((state) => state.addProduct);
  const editProduct = useAppStore((state) => state.editProduct);
  const deleteProduct = useAppStore((state) => state.deleteProduct);
  const bulkDeleteProducts = useAppStore((state) => state.bulkDeleteProducts);
  const bulkHideProducts = useAppStore((state) => state.bulkHideProducts);
  const logout = useAppStore((state) => state.logout);
  const currentUser = useAppStore((state) => state.currentUser);
  const updateProfile = useAppStore((state) => state.updateProfile);

  // Active Screen Section Tab: 'catalog' | 'logs' | 'form'
  const [activeTab, setActiveTab] = useState<'catalog' | 'logs' | 'form'>('catalog');

  // Catalog Filter: 'active' | 'archived'
  const [catalogFilter, setCatalogFilter] = useState<'active' | 'archived'>('active');

  const handleSetCatalogFilter = (filter: 'active' | 'archived') => {
    setCatalogFilter(filter);
    setSelectedProductIds([]);
  };

  // Checkbox State for Bulk Actions
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);

  // Add/Edit Form State
  const [editMode, setEditMode] = useState<boolean>(false);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formCategory, setFormCategory] = useState(categories[0] || 'Chairs');
  const [formImageUrl, setFormImageUrl] = useState(imagePresets[0].url);
  const [formDescription, setFormDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Custom Category State ("Others")
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryName, setCustomCategoryName] = useState('');

  // Local picked URI state for preview
  const [pickedLocalUri, setPickedLocalUri] = useState<string | null>(null);
  
  // Upload statuses
  const [profileUploading, setProfileUploading] = useState(false);
  const [productImageUploading, setProductImageUploading] = useState(false);

  // Filter products
  const visibleProducts = products.filter((p) => !p.is_hidden);
  const hiddenProducts = products.filter((p) => p.is_hidden);
  const productsToDisplay = catalogFilter === 'active' ? visibleProducts : hiddenProducts;

  // Dynamic uploader to Supabase with Base64 fallback
  const uploadImageToSupabase = async (uri: string, isAvatar: boolean = false): Promise<string> => {
    try {
      const { supabase } = require('../services/supabase');
      if (!supabase) return uri;

      const bucketName = isAvatar ? 'avatars' : 'products';
      const fileExt = 'jpg';
      const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
      const filePath = fileName;

      let fileBody: any;
      if (uri.startsWith('data:')) {
        const base64Data = uri.split(',')[1];
        const binary = atob(base64Data);
        const array = [];
        for (let i = 0; i < binary.length; i++) {
          array.push(binary.charCodeAt(i));
        }
        fileBody = new Uint8Array(array);
      } else {
        const response = await fetch(uri);
        fileBody = await response.blob();
      }

      const { error } = await supabase.storage
        .from(bucketName)
        .upload(filePath, fileBody, {
          contentType: 'image/jpeg',
          upsert: true
        });

      if (error) {
        console.warn("Storage upload failed, using local/base64 directly:", error.message);
        return uri;
      }

      const { data: publicUrlData } = supabase.storage
        .from(bucketName)
        .getPublicUrl(filePath);

      return publicUrlData.publicUrl || uri;
    } catch (e) {
      console.warn("Upload exception, falling back to original URI:", e);
      return uri;
    }
  };

  // Launch device photo picker
  const pickPhoto = async (isForProfile: boolean = false) => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        const msg = 'Camera library permissions are required to choose photos.';
        if (Platform.OS === 'web') {
          window.alert(msg);
        } else {
          Alert.alert('Permission Required', msg);
        }
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const pickedAsset = result.assets[0];
        let imageUri = pickedAsset.uri;
        
        if (pickedAsset.base64) {
          imageUri = `data:image/jpeg;base64,${pickedAsset.base64}`;
        }

        if (isForProfile) {
          setProfileUploading(true);
          try {
            const uploadedUrl = await uploadImageToSupabase(imageUri, true);
            const res = await updateProfile({ avatar_url: uploadedUrl });
            if (res.success) {
              const msg = 'Profile photo updated successfully!';
              if (Platform.OS === 'web') window.alert(msg);
              else Alert.alert('Success', msg);
            } else {
              throw new Error(res.error);
            }
          } catch (err: any) {
            const errorMsg = err?.message || 'Failed to update profile photo.';
            if (Platform.OS === 'web') window.alert(errorMsg);
            else Alert.alert('Error', errorMsg);
          } finally {
            setProfileUploading(false);
          }
        } else {
          setProductImageUploading(true);
          try {
            const uploadedUrl = await uploadImageToSupabase(imageUri, false);
            setFormImageUrl(uploadedUrl);
            setPickedLocalUri(pickedAsset.uri);
          } catch (e) {
            setFormImageUrl(imageUri);
            setPickedLocalUri(pickedAsset.uri);
          } finally {
            setProductImageUploading(false);
          }
        }
      }
    } catch (error) {
      console.error('Image picking exception:', error);
    }
  };

  // Sign out confirmation flow
  const handleLogout = () => {
    const logoutMsg = 'Are you sure you want to sign out of the Administrator Portal?';
    if (Platform.OS === 'web') {
      if (window.confirm(logoutMsg)) {
        logout();
      }
    } else {
      Alert.alert(
        'Confirm Logout',
        logoutMsg,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Logout', style: 'destructive', onPress: logout },
        ]
      );
    }
  };

  // Form setups
  const triggerAddForm = () => {
    setEditMode(false);
    setTargetId(null);
    setFormName('');
    setFormPrice('');
    setFormCategory(categories[0] || 'Chairs');
    setFormImageUrl(imagePresets[0].url);
    setFormDescription('');
    setIsCustomCategory(false);
    setCustomCategoryName('');
    setPickedLocalUri(null);
    setFormError(null);
    setActiveTab('form');
  };

  const triggerEditForm = (item: Product) => {
    setEditMode(true);
    setTargetId(item.id);
    setFormName(item.name);
    setFormPrice(item.price.toString());
    setFormImageUrl(item.image_url);
    setFormDescription(item.description);
    setPickedLocalUri(item.image_url);
    setFormError(null);
    
    // Determine if product uses a standard category or custom one
    if (categories.includes(item.category)) {
      setFormCategory(item.category);
      setIsCustomCategory(false);
      setCustomCategoryName('');
    } else {
      setFormCategory('Others');
      setIsCustomCategory(true);
      setCustomCategoryName(item.category);
    }
    
    setActiveTab('form');
  };

  // Save product (Add or Edit)
  const handleSaveProduct = async () => {
    setFormError(null);

    if (!formName.trim()) {
      setFormError('Furniture Name is required.');
      return;
    }

    const priceNum = parseFloat(formPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      setFormError('Please enter a valid price greater than $0.');
      return;
    }

    const finalCategory = isCustomCategory ? customCategoryName.trim() : formCategory;
    if (!finalCategory) {
      setFormError('Please select or specify a category.');
      return;
    }

    if (!formDescription.trim()) {
      setFormError('Furniture Description is required.');
      return;
    }

    try {
      if (editMode && targetId) {
        await editProduct(targetId, {
          name: formName.trim(),
          price: priceNum,
          category: finalCategory,
          image_url: formImageUrl,
          description: formDescription.trim(),
        });
      } else {
        await addProduct({
          name: formName.trim(),
          price: priceNum,
          category: finalCategory,
          image_url: formImageUrl,
          description: formDescription.trim(),
        });
      }
      setSelectedProductIds([]); // Clear selection
      setActiveTab('catalog');
    } catch (e: any) {
      setFormError(e?.message || 'Failed to save product.');
    }
  };

  // Single Delete Product Confirmation
  const handleDeleteProduct = (id: string, name: string) => {
    const deleteMsg = `Are you sure you want to hide/archive "${name}"? It will disappear from customer display immediately.`;
    if (Platform.OS === 'web') {
      if (window.confirm(deleteMsg)) {
        deleteProduct(id);
      }
    } else {
      Alert.alert(
        'Confirm Hide/Delete',
        deleteMsg,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Hide/Archive', style: 'destructive', onPress: () => deleteProduct(id) },
        ]
      );
    }
  };

  // Single Restore / Unhide Product
  const handleRestoreProduct = async (id: string, name: string) => {
    try {
      await editProduct(id, { is_hidden: false });
      const msg = `"${name}" restored and made visible to customers successfully.`;
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Success', msg);
    } catch (e: any) {
      if (Platform.OS === 'web') window.alert(e?.message || 'Failed to restore product.');
      else Alert.alert('Error', e?.message || 'Failed to restore product.');
    }
  };

  // Toggle selection checkbox for one product
  const toggleSelectProduct = (id: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Select all / Deselect all products based on filter
  const handleToggleSelectAll = () => {
    if (selectedProductIds.length === productsToDisplay.length) {
      setSelectedProductIds([]);
    } else {
      setSelectedProductIds(productsToDisplay.map((p) => p.id));
    }
  };

  // Bulk hide operations
  const handleBulkHide = async () => {
    const count = selectedProductIds.length;
    if (count === 0) return;

    const hideMsg = `Are you sure you want to hide/archive these ${count} selected products?`;
    
    const executeBulkHide = async () => {
      await bulkHideProducts(selectedProductIds, true);
      setSelectedProductIds([]);
      const msg = `Bulk hid ${count} products successfully.`;
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Success', msg);
    };

    if (Platform.OS === 'web') {
      if (window.confirm(hideMsg)) await executeBulkHide();
    } else {
      Alert.alert('Bulk Hide', hideMsg, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Hide All', style: 'destructive', onPress: executeBulkHide }
      ]);
    }
  };

  // Bulk unhide/restore operations
  const handleBulkUnhide = async () => {
    const count = selectedProductIds.length;
    if (count === 0) return;

    const unhideMsg = `Are you sure you want to unhide/restore these ${count} selected products?`;
    
    const executeBulkUnhide = async () => {
      await bulkHideProducts(selectedProductIds, false);
      setSelectedProductIds([]);
      const msg = `Bulk restored ${count} products successfully.`;
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Success', msg);
    };

    if (Platform.OS === 'web') {
      if (window.confirm(unhideMsg)) await executeBulkUnhide();
    } else {
      Alert.alert('Bulk Unhide', unhideMsg, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Unhide All', style: 'destructive', onPress: executeBulkUnhide }
      ]);
    }
  };

  // Bulk delete operations (soft-delete)
  const handleBulkDelete = async () => {
    const count = selectedProductIds.length;
    if (count === 0) return;

    const deleteMsg = `Are you sure you want to permanently soft-delete these ${count} selected products? This removes them from customer viewing.`;
    
    const executeBulkDelete = async () => {
      await bulkDeleteProducts(selectedProductIds);
      setSelectedProductIds([]);
      const msg = `Bulk deleted ${count} products successfully.`;
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Success', msg);
    };

    if (Platform.OS === 'web') {
      if (window.confirm(deleteMsg)) await executeBulkDelete();
    } else {
      Alert.alert('Bulk Delete', deleteMsg, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete All', style: 'destructive', onPress: executeBulkDelete }
      ]);
    }
  };

  return (
    <View style={styles.container}>
      {/* Premium Header */}
      <View style={styles.header}>
        <View style={styles.headerBrand}>
          <View style={styles.headerDiamond}>
            <View style={styles.headerInnerDiamond} />
          </View>
          <Text style={styles.headerTitle}>HIDDEN GEMS</Text>
          <Text style={styles.headerSubtitle}>ADMIN PORTAL</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
          <Text style={styles.logoutBtnIcon}>🚪</Text>
          <Text style={styles.logoutBtnText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      {/* Admin Quick Bio Profile update */}
      <View style={styles.adminBioCard}>
        <TouchableOpacity 
          style={styles.avatarContainer} 
          onPress={() => pickPhoto(true)} 
          activeOpacity={0.8}
          disabled={profileUploading}
        >
          {currentUser?.avatar_url ? (
            <Image source={{ uri: currentUser.avatar_url }} style={styles.adminAvatar} />
          ) : (
            <View style={[styles.adminAvatar, styles.avatarPlaceholder]}>
              <Text style={styles.avatarPlaceholderText}>
                {currentUser?.full_name?.charAt(0) || 'A'}
              </Text>
            </View>
          )}
          {profileUploading ? (
            <View style={styles.avatarLoader}>
              <ActivityIndicator size="small" color="#C5A880" />
            </View>
          ) : (
            <View style={styles.avatarEditBadge}>
              <Text style={styles.avatarEditIcon}>✏️</Text>
            </View>
          )}
        </TouchableOpacity>
        
        <View style={styles.adminInfo}>
          <Text style={styles.adminWelcome}>Welcome back,</Text>
          <Text style={styles.adminName}>{currentUser?.full_name || 'System Admin'}</Text>
          <Text style={styles.adminRole}>
            {currentUser?.username ? `@${currentUser.username}` : '@admin'} • Executive Director
          </Text>
        </View>
      </View>

      {/* Dashboard Sub-Tabs Row */}
      <View style={styles.tabsRow}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'catalog' && styles.activeTabBtn]}
          onPress={() => setActiveTab('catalog')}
        >
          <Text style={[styles.tabText, activeTab === 'catalog' && styles.activeTabText]}>
            🛍️ Catalog ({visibleProducts.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'logs' && styles.activeTabBtn]}
          onPress={() => setActiveTab('logs')}
        >
          <Text style={[styles.tabText, activeTab === 'logs' && styles.activeTabText]}>
            📜 Audit Logs
          </Text>
        </TouchableOpacity>
      </View>

      {/* Main View Container */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* TAB 1: FURNITURE CATALOG */}
        {activeTab === 'catalog' && (
          <View style={styles.tabContent}>
            
            {/* Quick Stats Panel */}
            <View style={styles.statsCard}>
              <TouchableOpacity 
                style={[
                  styles.statColButton, 
                  catalogFilter === 'active' && styles.activeStatCol
                ]}
                onPress={() => handleSetCatalogFilter('active')}
                activeOpacity={0.8}
              >
                <Text style={[
                  styles.statVal,
                  catalogFilter === 'active' && styles.activeStatVal
                ]}>{visibleProducts.length}</Text>
                <Text style={styles.statLbl}>Active display</Text>
              </TouchableOpacity>
              
              <View style={styles.statDivider} />
              
              <TouchableOpacity 
                style={[
                  styles.statColButton, 
                  catalogFilter === 'archived' && styles.activeStatCol
                ]}
                onPress={() => handleSetCatalogFilter('archived')}
                activeOpacity={0.8}
              >
                <Text style={[
                  styles.statVal,
                  catalogFilter === 'archived' && styles.activeStatVal
                ]}>{hiddenProducts.length}</Text>
                <Text style={styles.statLbl}>Archived/Hidden</Text>
              </TouchableOpacity>
            </View>

            {/* Catalog Controller Header (Select All & Add new) */}
            <View style={styles.catalogControlHeader}>
              {productsToDisplay.length > 0 && (
                <TouchableOpacity 
                  style={styles.selectAllBtn} 
                  onPress={handleToggleSelectAll}
                  activeOpacity={0.8}
                >
                  <View style={[
                    styles.checkbox,
                    selectedProductIds.length === productsToDisplay.length && styles.checkedBox
                  ]}>
                    {selectedProductIds.length === productsToDisplay.length && (
                      <Text style={styles.checkboxTick}>✓</Text>
                    )}
                  </View>
                  <Text style={styles.selectAllBtnText}>
                    {selectedProductIds.length === productsToDisplay.length ? 'Deselect All' : 'Select All'}
                  </Text>
                </TouchableOpacity>
              )}
              
              <TouchableOpacity style={styles.addItemBtn} activeOpacity={0.8} onPress={triggerAddForm}>
                <Text style={styles.addItemBtnText}>+ ADD NEW PIECE</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionHeading}>
              {catalogFilter === 'active' ? 'Current Premium Collection' : 'Archived / Hidden Specimen'}
            </Text>
            
            {productsToDisplay.length > 0 ? (
              productsToDisplay.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.itemCard,
                    selectedProductIds.includes(item.id) && styles.selectedItemCard
                  ]}
                  onPress={() => toggleSelectProduct(item.id)}
                  activeOpacity={0.9}
                >
                  {/* Select Checkbox */}
                  <View style={styles.checkboxContainer}>
                    <View style={[
                      styles.checkbox,
                      selectedProductIds.includes(item.id) && styles.checkedBox
                    ]}>
                      {selectedProductIds.includes(item.id) && (
                        <Text style={styles.checkboxTick}>✓</Text>
                      )}
                    </View>
                  </View>

                  {/* Thumbnail */}
                  <Image source={{ uri: item.image_url }} style={styles.itemThumb} />
                  
                  {/* Metadata */}
                  <View style={styles.itemMeta}>
                    <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                    <View style={styles.itemTags}>
                      <Text style={styles.itemCatBadge}>{item.category}</Text>
                      <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
                    </View>
                    
                    {/* Action buttons */}
                    <View style={styles.actionsRow}>
                      <TouchableOpacity
                        style={styles.actionBtnEdit}
                        onPress={(e) => {
                          e.stopPropagation();
                          triggerEditForm(item);
                        }}
                      >
                        <Text style={styles.actionBtnText}>✏️ Edit Info</Text>
                      </TouchableOpacity>

                      {catalogFilter === 'active' ? (
                        <TouchableOpacity
                          style={styles.actionBtnDelete}
                          onPress={(e) => {
                            e.stopPropagation();
                            handleDeleteProduct(item.id, item.name);
                          }}
                        >
                          <Text style={styles.actionBtnDeleteText}>👁️ Hide Piece</Text>
                        </TouchableOpacity>
                      ) : (
                        <TouchableOpacity
                          style={styles.actionBtnRestore}
                          onPress={(e) => {
                            e.stopPropagation();
                            handleRestoreProduct(item.id, item.name);
                          }}
                        >
                          <Text style={styles.actionBtnRestoreText}>🔄 Unhide / Restore</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyContainerIcon}>🛋️</Text>
                <Text style={styles.emptyContainerText}>
                  {catalogFilter === 'active' ? 'No active items in the collection.' : 'No hidden or archived items.'}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* TAB 2: ACTIVITY LOGS */}
        {activeTab === 'logs' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionHeading}>System Audit Registry</Text>
            {activityLogs.length > 0 ? (
              activityLogs.map((log) => {
                let badgeStyle = styles.logBadgeEdit;
                let actionEmoji = '✏️';
                if (log.action === 'add') {
                  badgeStyle = styles.logBadgeAdd;
                  actionEmoji = '➕';
                } else if (log.action === 'delete') {
                  badgeStyle = styles.logBadgeDelete;
                  actionEmoji = '🗑️';
                } else if (log.action === 'restore') {
                  badgeStyle = styles.logBadgeRestore;
                  actionEmoji = '🔄';
                }

                return (
                  <View key={log.id} style={styles.logCard}>
                    <View style={styles.logHeader}>
                      <View style={[styles.logBadge, badgeStyle]}>
                        <Text style={styles.logBadgeText}>
                          {actionEmoji} {log.action.toUpperCase()}
                        </Text>
                      </View>
                      <Text style={styles.logTime}>
                        {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </Text>
                    </View>
                    <Text style={styles.logDetails}>{log.details}</Text>
                    <View style={styles.logFooter}>
                      <Text style={styles.logAuthor}>Overseer: {log.admin_name}</Text>
                      <Text style={styles.logDate}>
                        {new Date(log.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                      </Text>
                    </View>
                  </View>
                );
              })
            ) : (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyContainerIcon}>📜</Text>
                <Text style={styles.emptyContainerText}>No system audit logs found.</Text>
              </View>
            )}
          </View>
        )}

        {/* TAB 3: ADD/EDIT FORM VIEW */}
        {activeTab === 'form' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionHeading}>
              {editMode ? '⚙️ REFINE LUXURY PIECE' : '✨ INTRODUCE LUXURY PIECE'}
            </Text>

            {formError && <Text style={styles.errorText}>{formError}</Text>}

            {/* Form Fields */}
            <View style={styles.formCard}>
              
              {/* Photo Selector Uploader from Device */}
              <Text style={styles.inputLabel}>Product Portrait Photo</Text>
              <TouchableOpacity 
                style={styles.imagePickerBox} 
                onPress={() => pickPhoto(false)}
                activeOpacity={0.8}
                disabled={productImageUploading}
              >
                {productImageUploading ? (
                  <View style={styles.imagePickerLoading}>
                    <ActivityIndicator size="large" color="#C5A880" />
                    <Text style={styles.imagePickerUploadText}>Uploading to Database...</Text>
                  </View>
                ) : formImageUrl ? (
                  <View style={styles.imagePreviewContainer}>
                    <Image source={{ uri: pickedLocalUri || formImageUrl }} style={styles.imagePreview} />
                    <View style={styles.changePhotoOverlay}>
                      <Text style={styles.changePhotoText}>📸 Tap to Change Photo</Text>
                    </View>
                  </View>
                ) : (
                  <View style={styles.imagePickerPlaceholder}>
                    <Text style={styles.imagePickerPlaceholderIcon}>📸</Text>
                    <Text style={styles.imagePickerPlaceholderText}>CHOOSE IMAGE FROM DEVICE</Text>
                    <Text style={styles.imagePickerPlaceholderSub}>Supports JPG, PNG with high resolution</Text>
                  </View>
                )}
              </TouchableOpacity>

              {/* Unsplash Preset Image Scroll */}
              <Text style={styles.inputLabel}>Or Choose Preset Luxury Specimen</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presetScroll}>
                {imagePresets.map((preset, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.presetCard,
                      formImageUrl === preset.url && styles.activePresetCard
                    ]}
                    onPress={() => {
                      setFormImageUrl(preset.url);
                      setPickedLocalUri(preset.url);
                    }}
                    activeOpacity={0.8}
                  >
                    <Image source={{ uri: preset.url }} style={styles.presetThumb} />
                    <Text style={styles.presetName} numberOfLines={1}>{preset.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.inputLabel}>Furniture Name</Text>
              <TextInput
                style={styles.input}
                value={formName}
                onChangeText={setFormName}
                placeholder="e.g. French Flax Linen Sectional"
                placeholderTextColor="#A8A29E"
              />

              <Text style={styles.inputLabel}>Collection Value (Price in USD $)</Text>
              <TextInput
                style={styles.input}
                value={formPrice}
                onChangeText={setFormPrice}
                keyboardType="numeric"
                placeholder="e.g. 1499.00"
                placeholderTextColor="#A8A29E"
              />

              {/* Dynamic Category Selector */}
              <Text style={styles.inputLabel}>Curated Category</Text>
              <View style={styles.pickerGrid}>
                {[...categories, 'Others'].map((cat) => {
                  const isActive = (cat === 'Others' && isCustomCategory) || (cat === formCategory && !isCustomCategory);
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.pickerItem,
                        isActive && styles.activePickerItem
                      ]}
                      onPress={() => {
                        if (cat === 'Others') {
                          setIsCustomCategory(true);
                          setFormCategory('Others');
                        } else {
                          setIsCustomCategory(false);
                          setFormCategory(cat);
                        }
                      }}
                      activeOpacity={0.8}
                    >
                      <Text style={[
                        styles.pickerItemText,
                        isActive && styles.activePickerItemText
                      ]}>
                        {cat === 'Others' ? '🏷️ Others' : cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Dynamic "Others" input fields */}
              {isCustomCategory && (
                <View style={styles.customCategoryContainer}>
                  <Text style={styles.inputLabel}>Specify New Category Name</Text>
                  <TextInput
                    style={styles.input}
                    value={customCategoryName}
                    onChangeText={setCustomCategoryName}
                    placeholder="e.g. Mirrors, Credenzas"
                    placeholderTextColor="#A8A29E"
                    autoFocus
                  />
                </View>
              )}

              <Text style={styles.inputLabel}>Aesthetic Narrative Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formDescription}
                onChangeText={setFormDescription}
                multiline
                numberOfLines={5}
                placeholder="Upholstery details, solid wood specifications, luxury comfort dimensions..."
                placeholderTextColor="#A8A29E"
              />

              {/* Action Buttons */}
              <View style={styles.formActions}>
                <TouchableOpacity
                  style={[styles.formBtn, styles.formBtnCancel]}
                  onPress={() => setActiveTab('catalog')}
                  activeOpacity={0.8}
                >
                  <Text style={styles.formBtnCancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.formBtn, styles.formBtnSave]}
                  onPress={handleSaveProduct}
                  activeOpacity={0.8}
                >
                  <Text style={styles.formBtnSaveText}>
                    {editMode ? 'Update Inventory' : 'Add to Collection'}
                  </Text>
                </TouchableOpacity>
              </View>

            </View>
          </View>
        )}
      </ScrollView>

      {/* Dynamic Sliding Floating Bulk Action Bar */}
      {selectedProductIds.length > 0 && activeTab === 'catalog' && (
        <View style={styles.bulkActionBar}>
          <View style={styles.bulkActionInfo}>
            <Text style={styles.bulkActionCount}>{selectedProductIds.length}</Text>
            <Text style={styles.bulkActionText}>items selected</Text>
          </View>
          <View style={styles.bulkActionControls}>
            {catalogFilter === 'active' ? (
              <TouchableOpacity 
                style={[styles.bulkBtn, styles.bulkBtnHide]} 
                onPress={handleBulkHide}
                activeOpacity={0.8}
              >
                <Text style={styles.bulkBtnText}>👁️ Hide</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity 
                style={[styles.bulkBtn, styles.bulkBtnHide]} 
                onPress={handleBulkUnhide}
                activeOpacity={0.8}
              >
                <Text style={styles.bulkBtnText}>🔄 Unhide</Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity 
              style={[styles.bulkBtn, styles.bulkBtnDelete]} 
              onPress={handleBulkDelete}
              activeOpacity={0.8}
            >
              <Text style={styles.bulkBtnText}>🗑️ Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6', // Luxury warm soft cream
  },
  header: {
    height: 70,
    backgroundColor: '#1C1917', // Elegant premium deep stone/charcoal
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 15 : 0,
    borderBottomWidth: 1.5,
    borderBottomColor: '#C5A880', // Gold border highlight
  },
  headerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerDiamond: {
    width: 24,
    height: 24,
    borderWidth: 1.5,
    borderColor: '#C5A880',
    transform: [{ rotate: '45deg' }],
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerInnerDiamond: {
    width: 10,
    height: 10,
    backgroundColor: '#C5A880',
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '300',
    letterSpacing: 3,
    color: '#FAF9F6',
    fontFamily: 'serif',
  },
  headerSubtitle: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: '#C5A880',
    marginLeft: 4,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(197, 168, 128, 0.4)',
  },
  logoutBtnIcon: {
    fontSize: 12,
  },
  logoutBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#C5A880',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  adminBioCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E7E5E4',
    shadowColor: '#1C1917',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  avatarContainer: {
    position: 'relative',
    width: 60,
    height: 60,
  },
  adminAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#C5A880',
  },
  avatarPlaceholder: {
    backgroundColor: '#E7E5E4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarPlaceholderText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#78716C',
  },
  avatarLoader: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarEditBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#C5A880',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarEditIcon: {
    fontSize: 10,
    color: '#FFFFFF',
  },
  adminInfo: {
    marginLeft: 16,
    flex: 1,
  },
  adminWelcome: {
    fontSize: 10,
    fontWeight: '600',
    color: '#A8A29E',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  adminName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1917',
    fontFamily: 'serif',
    marginTop: 2,
  },
  adminRole: {
    fontSize: 11,
    color: '#C5A880',
    fontWeight: '600',
    marginTop: 2,
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1.5,
    borderBottomColor: '#E7E5E4',
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  activeTabBtn: {
    borderBottomColor: '#C5A880',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#78716C',
    letterSpacing: 0.5,
  },
  activeTabText: {
    color: '#C5A880',
    fontWeight: '700',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100, // Cushion for floating action bar
  },
  tabContent: {
    gap: 20,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 18,
    borderWidth: 1,
    borderColor: '#E7E5E4',
    shadowColor: '#1C1917',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 3,
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
  },
  statColButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 12,
    marginHorizontal: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  activeStatCol: {
    backgroundColor: '#FAF9F6',
    borderColor: 'rgba(197, 168, 128, 0.3)',
    shadowColor: '#1C1917',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  statVal: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1C1917',
    fontFamily: 'serif',
  },
  activeStatVal: {
    color: '#C5A880',
  },
  statLbl: {
    fontSize: 11,
    color: '#78716C',
    fontWeight: '500',
    letterSpacing: 0.5,
    marginTop: 3,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#E7E5E4',
  },
  catalogControlHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  selectAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  selectAllBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#78716C',
  },
  addItemBtn: {
    paddingHorizontal: 16,
    height: 40,
    backgroundColor: '#1C1917',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C5A880',
  },
  addItemBtnText: {
    color: '#C5A880',
    fontWeight: '700',
    letterSpacing: 1.2,
    fontSize: 10,
  },
  sectionHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: '#78716C',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginTop: 8,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#E7E5E4',
    shadowColor: '#1C1917',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 3,
  },
  selectedItemCard: {
    borderColor: '#C5A880',
    backgroundColor: '#FAF9F6',
  },
  checkboxContainer: {
    paddingRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#C5A880',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkedBox: {
    backgroundColor: '#C5A880',
  },
  checkboxTick: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  itemThumb: {
    width: 76,
    height: 76,
    borderRadius: 10,
    backgroundColor: '#F5F5F4',
  },
  itemMeta: {
    flex: 1,
    marginLeft: 14,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1C1917',
    fontFamily: 'serif',
  },
  itemTags: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  itemCatBadge: {
    fontSize: 10,
    color: '#78716C',
    backgroundColor: '#E7E5E4',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    fontWeight: '600',
  },
  itemPrice: {
    fontSize: 13,
    fontWeight: '700',
    color: '#C5A880',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  actionBtnEdit: {
    backgroundColor: '#F5F5F4',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  actionBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#78716C',
  },
  actionBtnDelete: {
    backgroundColor: 'rgba(197, 168, 128, 0.08)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(197, 168, 128, 0.4)',
  },
  actionBtnDeleteText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#C5A880',
  },
  actionBtnRestore: {
    backgroundColor: 'rgba(197, 168, 128, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C5A880',
  },
  actionBtnRestoreText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#C5A880',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  emptyContainerIcon: {
    fontSize: 36,
  },
  emptyContainerText: {
    fontSize: 13,
    color: '#78716C',
    fontWeight: '500',
  },
  logCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E7E5E4',
    shadowColor: '#1C1917',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 2,
    gap: 10,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  logBadgeAdd: {
    backgroundColor: '#ECFDF5',
  },
  logBadgeEdit: {
    backgroundColor: '#FFFBEB',
  },
  logBadgeDelete: {
    backgroundColor: '#FEF2F2',
  },
  logBadgeRestore: {
    backgroundColor: '#EFF6FF',
  },
  logBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
    color: '#1C1917',
  },
  logTime: {
    fontSize: 10,
    color: '#A8A29E',
    fontWeight: '600',
  },
  logDetails: {
    fontSize: 13,
    color: '#292524',
    lineHeight: 18,
    fontWeight: '500',
  },
  logFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F5F5F4',
    paddingTop: 8,
    marginTop: 2,
  },
  logAuthor: {
    fontSize: 10,
    fontWeight: '700',
    color: '#78716C',
  },
  logDate: {
    fontSize: 10,
    color: '#A8A29E',
    fontWeight: '600',
  },
  errorText: {
    color: '#7F1D1D',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    backgroundColor: '#FEF2F2',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#FCA5A5',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1.5,
    borderColor: '#E7E5E4',
    gap: 16,
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#78716C',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: -4,
  },
  imagePickerBox: {
    height: 180,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#C5A880',
    borderStyle: 'dashed',
    backgroundColor: '#FAF9F6',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  imagePickerLoading: {
    alignItems: 'center',
    gap: 10,
  },
  imagePickerUploadText: {
    fontSize: 12,
    color: '#C5A880',
    fontWeight: '700',
  },
  imagePreviewContainer: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  changePhotoOverlay: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: 'rgba(28, 25, 23, 0.6)',
    paddingVertical: 8,
    alignItems: 'center',
  },
  changePhotoText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  imagePickerPlaceholder: {
    alignItems: 'center',
    padding: 20,
  },
  imagePickerPlaceholderIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  imagePickerPlaceholderText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#C5A880',
    letterSpacing: 1,
  },
  imagePickerPlaceholderSub: {
    fontSize: 9,
    color: '#A8A29E',
    marginTop: 4,
    fontWeight: '600',
  },
  presetScroll: {
    gap: 12,
    paddingVertical: 6,
  },
  presetCard: {
    width: 90,
    alignItems: 'center',
    gap: 6,
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: 10,
    overflow: 'hidden',
    paddingBottom: 6,
    backgroundColor: '#F5F5F4',
  },
  activePresetCard: {
    borderColor: '#C5A880',
    backgroundColor: '#FAF9F6',
  },
  presetThumb: {
    width: 90,
    height: 65,
    resizeMode: 'cover',
  },
  presetName: {
    fontSize: 9,
    color: '#78716C',
    width: '90%',
    textAlign: 'center',
    fontWeight: '600',
  },
  input: {
    height: 46,
    borderWidth: 1.5,
    borderColor: '#E7E5E4',
    backgroundColor: '#FAF9F6',
    borderRadius: 8,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#1C1917',
    fontWeight: '500',
  },
  textArea: {
    height: 100,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  pickerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pickerItem: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F4',
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  activePickerItem: {
    backgroundColor: '#C5A880',
    borderColor: '#C5A880',
  },
  pickerItemText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#78716C',
  },
  activePickerItemText: {
    color: '#FFFFFF',
  },
  customCategoryContainer: {
    gap: 8,
    marginTop: 4,
  },
  formActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  formBtn: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  formBtnCancel: {
    backgroundColor: '#F5F5F4',
    borderWidth: 1.5,
    borderColor: '#E7E5E4',
  },
  formBtnCancelText: {
    color: '#78716C',
    fontWeight: '700',
    letterSpacing: 1,
    fontSize: 12,
    textTransform: 'uppercase',
  },
  formBtnSave: {
    backgroundColor: '#1C1917',
    borderWidth: 1,
    borderColor: '#C5A880',
  },
  formBtnSaveText: {
    color: '#C5A880',
    fontWeight: '700',
    letterSpacing: 1,
    fontSize: 12,
    textTransform: 'uppercase',
  },
  bulkActionBar: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    height: 60,
    backgroundColor: '#1C1917',
    borderRadius: 30,
    borderWidth: 1.5,
    borderColor: '#C5A880',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    shadowColor: '#1C1917',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 8,
  },
  bulkActionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bulkActionCount: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FAF9F6',
    backgroundColor: '#C5A880',
    width: 28,
    height: 28,
    borderRadius: 14,
    textAlign: 'center',
    lineHeight: 26,
  },
  bulkActionText: {
    fontSize: 12,
    color: '#FAF9F6',
    fontWeight: '600',
  },
  bulkActionControls: {
    flexDirection: 'row',
    gap: 8,
  },
  bulkBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bulkBtnHide: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(197, 168, 128, 0.5)',
  },
  bulkBtnDelete: {
    backgroundColor: '#C5A880',
  },
  bulkBtnText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
