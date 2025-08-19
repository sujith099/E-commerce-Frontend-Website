// Supabase Configuration
// Replace these with your actual Supabase project URL and anon key
const SUPABASE_URL = 'https://vgnatruaywqtejgoyxaq.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZnbmF0cnVheXdxdGVqZ295eGFxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUzNDcwMTYsImV4cCI6MjA3MDkyMzAxNn0.q-lJjsnWk6dDBYnGcmIVbMuQn7VDYJKOvwbRBcSij30';

// Check if Supabase is properly configured
const isSupabaseConfigured = SUPABASE_URL !== 'YOUR_SUPABASE_PROJECT_URL' && SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY';

// Initialize Supabase client
let supabaseClient = null;

if (isSupabaseConfigured) {
    try {
        const { createClient } = supabase;
        supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        console.log('Supabase client initialized successfully');
    } catch (error) {
        console.error('Error initializing Supabase client:', error);
    }
} else {
    console.warn('Supabase not configured. Please update SUPABASE_URL and SUPABASE_ANON_KEY in supabase-config.js');
    console.warn('See SUPABASE_SETUP.md for setup instructions');
}

// Export for use in other modules
window.supabaseClient = supabaseClient;

// Database table names
const TABLES = {
    PRODUCTS: 'products',
    USERS: 'users',
    CART_ITEMS: 'cart_items',
    ORDERS: 'orders',
    ORDER_ITEMS: 'order_items'
};

window.SUPABASE_TABLES = TABLES;

// Helper functions for common operations
window.supabaseHelpers = {
    // Check if Supabase is configured
    isConfigured() {
        return isSupabaseConfigured && supabaseClient !== null;
    },

    // Authentication helpers
    async signUp(email, password, userData = {}) {
        if (!this.isConfigured()) {
            return { data: null, error: { message: 'Supabase not configured. Please see SUPABASE_SETUP.md' } };
        }
        const { data, error } = await supabaseClient.auth.signUp({
            email,
            password,
            options: {
                data: userData
            }
        });
        return { data, error };
    },

    async signIn(email, password) {
        if (!this.isConfigured()) {
            return { data: null, error: { message: 'Supabase not configured. Please see SUPABASE_SETUP.md' } };
        }
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email,
            password
        });
        return { data, error };
    },

    async signOut() {
        if (!this.isConfigured()) {
            return { error: { message: 'Supabase not configured. Please see SUPABASE_SETUP.md' } };
        }
        const { error } = await supabaseClient.auth.signOut();
        return { error };
    },

    async getCurrentUser() {
        if (!this.isConfigured()) {
            return null;
        }
        const { data: { user } } = await supabaseClient.auth.getUser();
        return user;
    },

    // Database helpers
    async getProducts() {
        if (!this.isConfigured()) {
            return { data: [], error: { message: 'Supabase not configured. Please see SUPABASE_SETUP.md' } };
        }
        const { data, error } = await supabaseClient
            .from(TABLES.PRODUCTS)
            .select('*')
            .order('created_at', { ascending: false });
        return { data, error };
    },

    async getProduct(id) {
        if (!this.isConfigured()) {
            return { data: null, error: { message: 'Supabase not configured. Please see SUPABASE_SETUP.md' } };
        }
        const { data, error } = await supabaseClient
            .from(TABLES.PRODUCTS)
            .select('*')
            .eq('id', id)
            .single();
        return { data, error };
    },

    async getUserCart(userId) {
        if (!this.isConfigured()) {
            return { data: [], error: { message: 'Supabase not configured. Please see SUPABASE_SETUP.md' } };
        }
        const { data, error } = await supabaseClient
            .from(TABLES.CART_ITEMS)
            .select(`
                *,
                products (*)
            `)
            .eq('user_id', userId);
        return { data, error };
    },

    async addToCart(userId, productId, quantity = 1) {
        if (!this.isConfigured()) {
            return { data: null, error: { message: 'Supabase not configured. Please see SUPABASE_SETUP.md' } };
        }
        // Check if item already exists in cart
        const { data: existingItem } = await supabaseClient
            .from(TABLES.CART_ITEMS)
            .select('*')
            .eq('user_id', userId)
            .eq('product_id', productId)
            .single();

        if (existingItem) {
            // Update quantity
            const { data, error } = await supabaseClient
                .from(TABLES.CART_ITEMS)
                .update({ quantity: existingItem.quantity + quantity })
                .eq('id', existingItem.id)
                .select();
            return { data, error };
        } else {
            // Add new item
            const { data, error } = await supabaseClient
                .from(TABLES.CART_ITEMS)
                .insert({
                    user_id: userId,
                    product_id: productId,
                    quantity
                })
                .select();
            return { data, error };
        }
    },

    async updateCartItem(cartItemId, quantity) {
        if (!this.isConfigured()) {
            return { data: null, error: { message: 'Supabase not configured. Please see SUPABASE_SETUP.md' } };
        }
        if (quantity <= 0) {
            return this.removeFromCart(cartItemId);
        }
        
        const { data, error } = await supabaseClient
            .from(TABLES.CART_ITEMS)
            .update({ quantity })
            .eq('id', cartItemId)
            .select();
        return { data, error };
    },

    async removeFromCart(cartItemId) {
        if (!this.isConfigured()) {
            return { data: null, error: { message: 'Supabase not configured. Please see SUPABASE_SETUP.md' } };
        }
        const { data, error } = await supabaseClient
            .from(TABLES.CART_ITEMS)
            .delete()
            .eq('id', cartItemId);
        return { data, error };
    },

    async clearCart(userId) {
        if (!this.isConfigured()) {
            return { data: null, error: { message: 'Supabase not configured. Please see SUPABASE_SETUP.md' } };
        }
        const { data, error } = await supabaseClient
            .from(TABLES.CART_ITEMS)
            .delete()
            .eq('user_id', userId);
        return { data, error };
    },

    // Real-time subscriptions
    subscribeToProducts(callback) {
        if (!this.isConfigured()) {
            console.warn('Supabase not configured. Real-time subscriptions disabled.');
            return null;
        }
        return supabaseClient
            .channel('products')
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: TABLES.PRODUCTS
            }, callback)
            .subscribe();
    },

    subscribeToCart(userId, callback) {
        if (!this.isConfigured()) {
            console.warn('Supabase not configured. Real-time subscriptions disabled.');
            return null;
        }
        return supabaseClient
            .channel('cart')
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: TABLES.CART_ITEMS,
                filter: `user_id=eq.${userId}`
            }, callback)
            .subscribe();
    }
};

console.log('Supabase configuration loaded');