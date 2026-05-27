import { create } from 'zustand';
import { Platform } from 'react-native';
import { supabase } from './supabase';

// Types
export interface UserProfile {
  id: string;
  email: string;
  username: string;
  full_name: string;
  avatar_url: string;
  phone_number: string;
  address: string;
  role: 'user' | 'admin';
}

export interface Product {
  id: string;
  name: string;
  price: number;
  image_url: string;
  category: string;
  description: string;
  colors?: string[]; // Optional color variations
  is_hidden: boolean; // Soft delete / hide
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor?: string;
  selected?: boolean;
}

export interface ActivityLog {
  id: string;
  admin_id: string;
  admin_name: string;
  action: 'add' | 'edit' | 'delete' | 'restore';
  details: string;
  created_at: string;
}

export type AppScreen =
  | 'splash'
  | 'onboarding'
  | 'login'
  | 'signup'
  | 'home'
  | 'product-details'
  | 'cart'
  | 'payment'
  | 'profile'
  | 'edit-profile'
  | 'image-placement'
  | 'admin-dashboard';

interface AppState {
  // Auth State
  currentUser: UserProfile | null;
  isLoggedIn: boolean;
  onboardingCompleted: boolean;
  
  // Navigation State
  currentScreen: AppScreen;
  screenHistory: AppScreen[];
  selectedProductId: string | null;
  
  // Products State
  products: Product[];
  categories: string[];
  
  // Cart State
  cart: CartItem[];
  
  // Activity Logs
  activityLogs: ActivityLog[];
  
  // Image Placement State
  placementBgImage: string | null;
  placementFurnitureId: string | null;
  
  // Actions
  initialize: () => Promise<void>;
  navigate: (screen: AppScreen, params?: { productId?: string }) => void;
  goBack: () => void;
  
  // Auth & Profile
  login: (identifier: string, role: 'user' | 'admin', pass: string) => Promise<{ success: boolean; error?: string }>;
  signup: (userData: Omit<UserProfile, 'id' | 'role' | 'avatar_url'> & { password?: string }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  completeOnboarding: () => void;
  updateProfile: (updatedData: Partial<Omit<UserProfile, 'id' | 'role' | 'email'>>) => Promise<{ success: boolean; error?: string }>;
  
  // Cart Actions
  addToCart: (product: Product, quantity?: number, color?: string) => void;
  removeFromCart: (productId: string, color?: string) => void;
  updateCartQuantity: (productId: string, quantity: number, color?: string) => void;
  clearCart: () => void;
  toggleCartItemSelection: (productId: string, color?: string) => void;
  clearSelectedFromCart: () => void;
  
  // Admin Product Actions
  addProduct: (productData: Omit<Product, 'id' | 'is_hidden'>) => Promise<void>;
  editProduct: (productId: string, updatedData: Partial<Product>) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>; // Soft delete / hide
  bulkDeleteProducts: (productIds: string[]) => Promise<void>;
  bulkHideProducts: (productIds: string[], isHidden: boolean) => Promise<void>;
  
  // Image Placement Actions
  setPlacementBgImage: (uri: string | null) => void;
  setPlacementFurnitureId: (id: string | null) => void;
}

// Initial Mock Seed Data
const initialProducts: Product[] = [
  {
    id: 'prod-1',
    name: 'Velvet Accent Chair',
    price: 349.99,
    image_url: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&q=80&w=800',
    category: 'Chairs',
    description: 'Indulge in pure luxury with our Velvet Accent Chair. Features a deep cushioned seat and contoured backrest, upholstered in premium soft velvet. Designed for ultimate comfort and standard elegance in any living space.',
    colors: ['#C5A880', '#556B2F', '#4A607A'],
    is_hidden: false,
  },
  {
    id: 'prod-2',
    name: 'Oak Dining Table',
    price: 799.00,
    image_url: 'https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?auto=format&fit=crop&q=80&w=800',
    category: 'Tables',
    description: 'Handcrafted from 100% solid white oak, this dining table combines clean lines with a warm, natural aesthetic. It accommodates up to six guests comfortably and is built to last for generations.',
    colors: ['#D7C49E', '#8B5A2B'],
    is_hidden: false,
  },
  {
    id: 'prod-3',
    name: 'Linen Sectional Sofa',
    price: 1499.00,
    image_url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=800',
    category: 'Sofas',
    description: 'The ultimate minimalist centerpiece for your living room. Upholstered in highly durable French flax linen, featuring extra-deep feather-filled cushions for luxurious relaxation.',
    colors: ['#E6E2D8', '#B5AC9E'],
    is_hidden: false,
  },
  {
    id: 'prod-4',
    name: 'Velvet Platform Bed',
    price: 899.00,
    image_url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&q=80&w=800',
    category: 'Beds',
    description: 'Elevate your sanctuary with this stunning platform bed. The headboard is wrapped in sumptuous velvet tufting, supported by a heavy-duty hardwood foundation that requires no box spring.',
    colors: ['#3A3E45', '#C5A880'],
    is_hidden: false,
  },
  {
    id: 'prod-5',
    name: 'Boucle Lounge Chair',
    price: 429.00,
    image_url: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&q=80&w=800',
    category: 'Chairs',
    description: 'Chic and comfortable, this chair is upholstered in highly textured boucle fabric. Its organic curves and supportive embrace make it the perfect reading nook companion.',
    colors: ['#F9F6F0'],
    is_hidden: false,
  },
  {
    id: 'prod-6',
    name: 'Marble Coffee Table',
    price: 549.00,
    image_url: 'https://images.unsplash.com/photo-1581428982868-e410dd047a90?auto=format&fit=crop&q=80&w=800',
    category: 'Tables',
    description: 'Featuring a solid Carrara marble top with elegant grey veining, paired with a sleek matte black steel frame. A timeless addition to any modern interior styling.',
    colors: ['#FFFFFF', '#1A1A1A'],
    is_hidden: false,
  }
];

export const useAppStore = create<AppState>((set, get) => ({
  // Auth State
  currentUser: null,
  isLoggedIn: false,
  onboardingCompleted: false,

  // Navigation State
  currentScreen: Platform.OS === 'web' ? 'login' : 'splash',
  screenHistory: [Platform.OS === 'web' ? 'login' : 'splash'],
  selectedProductId: null,

  // Products State
  products: initialProducts,
  categories: ['All', 'Chairs', 'Tables', 'Sofas', 'Beds'],

  // Cart State
  cart: [],

  // Activity Logs
  activityLogs: [],

  // Image Placement State
  placementBgImage: null,
  placementFurnitureId: null,

  // Actions
  initialize: async () => {
    try {
      // 1. Fetch products from Supabase
      const { data: dbProducts, error: prodErr } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: true });

      if (dbProducts && dbProducts.length > 0) {
        set({ products: dbProducts });
      } else if (!prodErr) {
        // Seeding database with default luxury pieces if empty
        const seededProducts = initialProducts.map(p => ({
          name: p.name,
          price: p.price,
          image_url: p.image_url,
          category: p.category,
          description: p.description,
          colors: p.colors,
          is_hidden: p.is_hidden
        }));
        const { data: insertedProds } = await supabase
          .from('products')
          .insert(seededProducts)
          .select();
        if (insertedProds && insertedProds.length > 0) {
          set({ products: insertedProds });
        }
      }

      // 2. Fetch admin activity logs from Supabase
      const { data: dbLogs } = await supabase
        .from('activity_logs')
        .select('*')
        .order('created_at', { ascending: false });

      if (dbLogs) {
        set({ activityLogs: dbLogs });
      }

      // 3. Listen to Auth session change
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profile) {
          set({
            currentUser: {
              id: profile.id,
              email: profile.email || session.user.email || '',
              username: profile.username || '',
              full_name: profile.full_name || '',
              avatar_url: profile.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
              phone_number: profile.phone_number || '',
              address: profile.address || '',
              role: profile.role || 'user',
            },
            isLoggedIn: true,
            currentScreen: profile.role === 'admin' ? 'admin-dashboard' : 'home',
            screenHistory: profile.role === 'admin' ? ['admin-dashboard'] : ['home'],
          });
        }
      }
    } catch (e) {
      console.warn("Supabase initial syncing failed, falling back to mock persistence.", e);
    }
  },

  // Navigation
  navigate: (screen, params) => {
    set((state) => {
      const history = [...state.screenHistory];
      if (history[history.length - 1] !== screen) {
        history.push(screen);
      }
      return {
        currentScreen: screen,
        screenHistory: history,
        selectedProductId: params?.productId ?? state.selectedProductId,
      };
    });
  },

  goBack: () => {
    set((state) => {
      if (state.screenHistory.length <= 1) return {};
      const history = [...state.screenHistory];
      history.pop();
      const prevScreen = history[history.length - 1];
      return {
        currentScreen: prevScreen,
        screenHistory: history,
      };
    });
  },

  // Auth & Profile
  login: async (identifier, role, pass) => {
    try {
      let email = identifier.trim();

      // If phone number is input, lookup email from profiles first
      if (!identifier.includes('@')) {
        const { data: profData } = await supabase
          .from('profiles')
          .select('email')
          .eq('phone_number', identifier.trim())
          .single();
        if (profData?.email) {
          email = profData.email;
        } else {
          return { success: false, error: 'No profile found matching this mobile number.' };
        }
      }

      // Authenticate with Supabase Auth
      const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
        email,
        password: pass,
      });

      if (authErr || !authData.user) {
        return { success: false, error: authErr?.message || 'Authentication failed.' };
      }

      // Fetch user profile info
      let { data: profile, error: profErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (profErr || !profile) {
        // Automatically insert profile if it doesn't exist in DB to prevent lockout!
        const defaultProfile = {
          id: authData.user.id,
          email: email,
          username: email.split('@')[0],
          full_name: role === 'admin' ? 'Premium Admin' : 'Valued Customer',
          phone_number: role === 'admin' ? '' : '+1 (555) 019-2834',
          address: role === 'admin' ? '' : '124 Aesthetic Blvd, Design District, NY',
          role: role,
          avatar_url: role === 'admin'
            ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
            : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
        };

        const { error: insertErr } = await supabase
          .from('profiles')
          .insert(defaultProfile);
        
        const isDuplicateKey = insertErr?.code === '23505' || insertErr?.message?.toLowerCase().includes('duplicate key');
        
        if (!insertErr || isDuplicateKey) {
          if (isDuplicateKey) {
            // Self-healing: Fetch the existing profile, and if signing in as admin, auto-promote them!
            const { data: existingProf } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', authData.user.id)
              .single();
            
            if (existingProf) {
              profile = existingProf;
              if (role === 'admin' && existingProf.role !== 'admin') {
                await supabase.from('profiles').update({ role: 'admin' }).eq('id', authData.user.id);
                profile.role = 'admin';
              }
            } else {
              profile = defaultProfile as any;
            }
          } else {
            profile = defaultProfile as any;
          }
        } else {
          const isTableMissing = insertErr.message?.toLowerCase().includes('relation') || insertErr.message?.toLowerCase().includes('does not exist');
          return {
            success: false,
            error: isTableMissing
              ? 'Database tables do not exist in your Supabase project yet! Please go to your Supabase Dashboard, click SQL Editor, and run the SQL setup script from walkthrough.md to create your database tables.'
              : `Database Error: ${insertErr.message} (Code: ${insertErr.code || 'unknown'})`,
          };
        }
      }

      // Role check constraint
      if (profile.role !== role && profile.role !== 'admin') {
        await supabase.auth.signOut();
        return {
          success: false,
          error: `Access Denied: Account is not configured with ${role} privileges.`,
        };
      }

      const activeUser: UserProfile = {
        id: profile.id,
        email: profile.email || email,
        username: profile.username || '',
        full_name: profile.full_name || '',
        avatar_url: profile.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
        phone_number: profile.phone_number || '',
        address: profile.address || '',
        role: profile.role,
      };

      const actualRole = profile.role || 'user';
      set({
        currentUser: activeUser,
        isLoggedIn: true,
        currentScreen: actualRole === 'admin' ? 'admin-dashboard' : 'onboarding',
        screenHistory: actualRole === 'admin' ? ['admin-dashboard'] : ['home', 'onboarding'],
      });

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'An unexpected error occurred during login.' };
    }
  },

  signup: async (userData) => {
    try {
      // 1. Sign Up in Supabase Auth
      const { data: authData, error: authErr } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password || 'TemporaryPassword123',
      });

      if (authErr || !authData.user) {
        return { success: false, error: authErr?.message || 'Failed to sign up.' };
      }

      // 2. Insert profile details into profiles table
      const newProfile = {
        id: authData.user.id,
        email: userData.email,
        username: userData.username,
        full_name: userData.full_name,
        phone_number: userData.phone_number,
        address: userData.address,
        role: 'user',
        avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
      };

      const { error: insertErr } = await supabase
        .from('profiles')
        .insert(newProfile);

      if (insertErr) {
        const isTableMissing = insertErr.message?.toLowerCase().includes('relation') || insertErr.message?.toLowerCase().includes('does not exist');
        return {
          success: false,
          error: isTableMissing
            ? 'Database tables do not exist in your Supabase project yet! Please go to your Supabase Dashboard, click SQL Editor, and run the SQL setup script from walkthrough.md to create your database tables.'
            : `Database Error: ${insertErr.message} (Code: ${insertErr.code || 'unknown'})`,
        };
      }

      set({
        currentUser: newProfile as UserProfile,
        isLoggedIn: true,
        currentScreen: 'onboarding',
        screenHistory: ['home', 'onboarding'],
      });

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'An unexpected error occurred.' };
    }
  },

  logout: async () => {
    await supabase.auth.signOut();
    set({
      currentUser: null,
      isLoggedIn: false,
      cart: [],
      currentScreen: 'login',
      screenHistory: ['login'],
    });
  },

  completeOnboarding: () => {
    set({
      onboardingCompleted: true,
      currentScreen: 'home',
      screenHistory: ['home'],
    });
  },

  updateProfile: async (updatedData) => {
    const user = get().currentUser;
    if (!user) return { success: false, error: 'User is not logged in.' };

    const isAdmin = user.role === 'admin';
    const validatedUpdates = { ...updatedData };
    
    // Strict requirement: Admin cannot edit username
    if (isAdmin) {
      delete validatedUpdates.username;
    }

    try {
      // 1. Update profiles in Supabase
      const { error } = await supabase
        .from('profiles')
        .update(validatedUpdates)
        .eq('id', user.id);

      if (error) {
        return { success: false, error: error.message };
      }

      const newProfile = {
        ...user,
        ...validatedUpdates,
      };

      set({ currentUser: newProfile as UserProfile });

      // 2. Audit logs if administrator updated profile info
      if (isAdmin) {
        const details = `Updated admin details: ${Object.keys(validatedUpdates).join(', ')}`;
        const { data: insertedLog } = await supabase
          .from('activity_logs')
          .insert({
            admin_id: user.id,
            admin_name: user.full_name,
            action: 'edit',
            details,
          })
          .select()
          .single();

        if (insertedLog) {
          set((state) => ({ activityLogs: [insertedLog, ...state.activityLogs] }));
        }
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Failed to update profile.' };
    }
  },

  // Cart Actions
  addToCart: (product, quantity = 1, color) => {
    set((state) => {
      const selectedColor = color ?? (product.colors && product.colors[0]) ?? undefined;
      const existingItemIndex = state.cart.findIndex(
        (item) => item.product.id === product.id && item.selectedColor === selectedColor
      );

      let newCart = [...state.cart];

      if (existingItemIndex > -1) {
        newCart[existingItemIndex].quantity += quantity;
        newCart[existingItemIndex].selected = true;
      } else {
        newCart.push({ product, quantity, selectedColor, selected: true });
      }

      return { cart: newCart };
    });
  },

  removeFromCart: (productId, color) => {
    set((state) => {
      const newCart = state.cart.filter(
        (item) => !(item.product.id === productId && item.selectedColor === color)
      );
      return { cart: newCart };
    });
  },

  updateCartQuantity: (productId, quantity, color) => {
    set((state) => {
      if (quantity <= 0) {
        const newCart = state.cart.filter(
          (item) => !(item.product.id === productId && item.selectedColor === color)
        );
        return { cart: newCart };
      }

      const newCart = state.cart.map((item) => {
        if (item.product.id === productId && item.selectedColor === color) {
          return { ...item, quantity };
        }
        return item;
      });

      return { cart: newCart };
    });
  },

  clearCart: () => set({ cart: [] }),

  toggleCartItemSelection: (productId, color) => {
    set((state) => {
      const newCart = state.cart.map((item) => {
        if (item.product.id === productId && item.selectedColor === color) {
          return { ...item, selected: !(item.selected !== false) };
        }
        return item;
      });
      return { cart: newCart };
    });
  },

  clearSelectedFromCart: () => {
    set((state) => ({
      cart: state.cart.filter((item) => !item.selected),
    }));
  },

  // Admin Actions
  addProduct: async (productData) => {
    const user = get().currentUser;
    if (!user || user.role !== 'admin') return;

    try {
      // 1. Insert product into Supabase table
      const { data: newProduct, error: prodErr } = await supabase
        .from('products')
        .insert({
          name: productData.name,
          price: productData.price,
          image_url: productData.image_url,
          category: productData.category,
          description: productData.description,
          colors: productData.colors || [],
          is_hidden: false,
        })
        .select()
        .single();

      if (prodErr || !newProduct) {
        console.error('Failed to create product in DB', prodErr);
        return;
      }

      set((state) => {
        const updatedCategories = state.categories.includes(newProduct.category)
          ? state.categories
          : [...state.categories, newProduct.category];
        return {
          products: [...state.products, newProduct],
          categories: updatedCategories,
        };
      });

      // 2. Insert audit activity log in DB
      const details = `Added new furniture item: "${newProduct.name}" under category "${newProduct.category}" for $${newProduct.price}.`;
      const { data: newLog } = await supabase
        .from('activity_logs')
        .insert({
          admin_id: user.id,
          admin_name: user.full_name,
          action: 'add',
          details,
        })
        .select()
        .single();

      if (newLog) {
        set((state) => ({ activityLogs: [newLog, ...state.activityLogs] }));
      }
    } catch (err) {
      console.error('Add product exception', err);
    }
  },

  editProduct: async (productId, updatedData) => {
    const user = get().currentUser;
    if (!user || user.role !== 'admin') return;

    try {
      const prevProduct = get().products.find((p) => p.id === productId);

      // 1. Update product in DB
      const { error: updateErr } = await supabase
        .from('products')
        .update(updatedData)
        .eq('id', productId);

      if (updateErr) {
        console.error('Failed to update product in DB', updateErr);
        return;
      }

      set((state) => {
        const newProducts = state.products.map((p) => {
          if (p.id === productId) {
            return { ...p, ...updatedData };
          }
          return p;
        });
        const updatedCategories = (updatedData.category && !state.categories.includes(updatedData.category))
          ? [...state.categories, updatedData.category]
          : state.categories;
        return {
          products: newProducts,
          categories: updatedCategories,
        };
      });

      // 2. Build details and log
      const changeDetails: string[] = [];
      if (prevProduct) {
        if (updatedData.name && updatedData.name !== prevProduct.name) {
          changeDetails.push(`name to "${updatedData.name}"`);
        }
        if (updatedData.price && updatedData.price !== prevProduct.price) {
          changeDetails.push(`price to $${updatedData.price}`);
        }
        if (updatedData.category && updatedData.category !== prevProduct.category) {
          changeDetails.push(`category to "${updatedData.category}"`);
        }
        if (updatedData.image_url && updatedData.image_url !== prevProduct.image_url) {
          changeDetails.push(`image`);
        }
      }

      const details = `Edited product "${prevProduct?.name ?? productId}". Updated: ${changeDetails.join(', ') || 'general info'}.`;
      
      const { data: newLog } = await supabase
        .from('activity_logs')
        .insert({
          admin_id: user.id,
          admin_name: user.full_name,
          action: 'edit',
          details,
        })
        .select()
        .single();

      if (newLog) {
        set((state) => ({ activityLogs: [newLog, ...state.activityLogs] }));
      }
    } catch (err) {
      console.error('Edit product exception', err);
    }
  },

  deleteProduct: async (productId) => {
    const user = get().currentUser;
    if (!user || user.role !== 'admin') return;

    try {
      const targetProduct = get().products.find((p) => p.id === productId);

      // 1. Soft-delete in DB (update is_hidden to true)
      const { error: updateErr } = await supabase
        .from('products')
        .update({ is_hidden: true })
        .eq('id', productId);

      if (updateErr) {
        console.error('Failed to soft delete product in DB', updateErr);
        return;
      }

      set((state) => {
        const newProducts = state.products.map((p) => {
          if (p.id === productId) {
            return { ...p, is_hidden: true };
          }
          return p;
        });
        return { products: newProducts };
      });

      // 2. Insert audit log
      const details = `Soft deleted/hid product "${targetProduct?.name ?? productId}" from user display.`;
      
      const { data: newLog } = await supabase
        .from('activity_logs')
        .insert({
          admin_id: user.id,
          admin_name: user.full_name,
          action: 'delete',
          details,
        })
        .select()
        .single();

      if (newLog) {
        set((state) => ({ activityLogs: [newLog, ...state.activityLogs] }));
      }
    } catch (err) {
      console.error('Delete product exception', err);
    }
  },

  bulkDeleteProducts: async (productIds) => {
    const user = get().currentUser;
    if (!user || user.role !== 'admin') return;

    try {
      const targets = get().products.filter((p) => productIds.includes(p.id));
      if (targets.length === 0) return;

      // 1. Soft-delete in DB (update is_hidden to true)
      const { error: updateErr } = await supabase
        .from('products')
        .update({ is_hidden: true })
        .in('id', productIds);

      if (updateErr) {
        console.error('Failed to bulk soft delete products in DB', updateErr);
        return;
      }

      set((state) => {
        const newProducts = state.products.map((p) => {
          if (productIds.includes(p.id)) {
            return { ...p, is_hidden: true };
          }
          return p;
        });
        return { products: newProducts };
      });

      // 2. Insert audit log
      const targetNames = targets.map((t) => `"${t.name}"`).join(', ');
      const details = `Bulk soft deleted/hid ${targets.length} products: ${targetNames}.`;
      
      const { data: newLog } = await supabase
        .from('activity_logs')
        .insert({
          admin_id: user.id,
          admin_name: user.full_name,
          action: 'delete',
          details,
        })
        .select()
        .single();

      if (newLog) {
        set((state) => ({ activityLogs: [newLog, ...state.activityLogs] }));
      }
    } catch (err) {
      console.error('Bulk delete products exception', err);
    }
  },

  bulkHideProducts: async (productIds, isHidden) => {
    const user = get().currentUser;
    if (!user || user.role !== 'admin') return;

    try {
      const targets = get().products.filter((p) => productIds.includes(p.id));
      if (targets.length === 0) return;

      // 1. Update in DB
      const { error: updateErr } = await supabase
        .from('products')
        .update({ is_hidden: isHidden })
        .in('id', productIds);

      if (updateErr) {
        console.error('Failed to bulk hide/show products in DB', updateErr);
        return;
      }

      set((state) => {
        const newProducts = state.products.map((p) => {
          if (productIds.includes(p.id)) {
            return { ...p, is_hidden: isHidden };
          }
          return p;
        });
        return { products: newProducts };
      });

      // 2. Insert audit log
      const targetNames = targets.map((t) => `"${t.name}"`).join(', ');
      const actionWord = isHidden ? 'hid/archived' : 'restored/unarchived';
      const details = `Bulk ${actionWord} ${targets.length} products: ${targetNames}.`;
      
      const { data: newLog } = await supabase
        .from('activity_logs')
        .insert({
          admin_id: user.id,
          admin_name: user.full_name,
          action: isHidden ? 'delete' : 'restore',
          details,
        })
        .select()
        .single();

      if (newLog) {
        set((state) => ({ activityLogs: [newLog, ...state.activityLogs] }));
      }
    } catch (err) {
      console.error('Bulk hide products exception', err);
    }
  },

  // Image Placement
  setPlacementBgImage: (uri) => set({ placementBgImage: uri }),
  setPlacementFurnitureId: (id) => set({ placementFurnitureId: id }),
}));
