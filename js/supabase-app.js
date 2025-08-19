// Supabase-integrated Application JavaScript
// Handles main application functionality with Supabase backend

// Sample products for demo mode when Supabase is not configured
function getSampleProducts() {
    return [
        {
            id: 1,
            title: "Sample Laptop",
            price: 999.99,
            description: "High-performance laptop for work and gaming",
            image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='200' viewBox='0 0 300 200'%3E%3Crect width='300' height='200' fill='%23f0f0f0'/%3E%3Ctext x='150' y='100' text-anchor='middle' dy='0.3em' font-family='Arial' font-size='16' fill='%23666'%3ELaptop%3C/text%3E%3C/svg%3E",
            category: "electronics",
            rating: { rate: 4.5, count: 120 },
            stock: 10
        },
        {
            id: 2,
            title: "Sample Smartphone",
            price: 699.99,
            description: "Latest smartphone with advanced features",
            image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='200' viewBox='0 0 300 200'%3E%3Crect width='300' height='200' fill='%23f0f0f0'/%3E%3Ctext x='150' y='100' text-anchor='middle' dy='0.3em' font-family='Arial' font-size='16' fill='%23666'%3EPhone%3C/text%3E%3C/svg%3E",
            category: "electronics",
            rating: { rate: 4.3, count: 89 },
            stock: 15
        },
        {
            id: 3,
            title: "Sample T-Shirt",
            price: 29.99,
            description: "Comfortable cotton t-shirt",
            image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='200' viewBox='0 0 300 200'%3E%3Crect width='300' height='200' fill='%23f0f0f0'/%3E%3Ctext x='150' y='100' text-anchor='middle' dy='0.3em' font-family='Arial' font-size='16' fill='%23666'%3ET-Shirt%3C/text%3E%3C/svg%3E",
            category: "clothing",
            rating: { rate: 4.1, count: 45 },
            stock: 25
        }
    ];
}

document.addEventListener('DOMContentLoaded', async () => {
    await initializeSupabaseApp();
});

async function initializeSupabaseApp() {
    try {
        // Initialize authentication state
        await initializeSupabaseAuthState();
        
        // Initialize product grid with Supabase data
        await initializeSupabaseProductGrid();
        
        // Initialize cart functionality
        await initializeSupabaseCart();
        
        // Initialize favorites
        initializeFavorites();
        
        // Initialize theme
        initializeTheme();
        
        // Initialize animations
        initializeAnimations();
        
        // Setup real-time subscriptions
        setupRealtimeSubscriptions();
        
        console.log('Supabase app initialized successfully');
    } catch (error) {
        console.error('Error initializing Supabase app:', error);
        showNotification('Error loading application. Please refresh the page.', 'error');
    }
}

// Initialize authentication state with Supabase
async function initializeSupabaseAuthState() {
    try {
        // Check if Supabase is configured
        if (!supabaseHelpers.isConfigured()) {
            console.warn('Supabase not configured. Authentication features disabled.');
            updateAuthUI(null); // Show signed-out state
            return;
        }
        
        const user = await supabaseHelpers.getCurrentUser();
        updateAuthUI(user);
        
        // Listen for auth state changes
        supabaseClient.auth.onAuthStateChange((event, session) => {
            console.log('Auth state changed:', event, session?.user?.email);
            updateAuthUI(session?.user);
            
            if (event === 'SIGNED_IN') {
                // Reload cart when user signs in
                loadUserCart();
                showNotification(`Welcome back, ${session.user.email}!`, 'success');
            } else if (event === 'SIGNED_OUT') {
                // Clear cart when user signs out
                clearCartUI();
                showNotification('You have been signed out', 'info');
            }
        });
    } catch (error) {
        console.error('Error initializing auth state:', error);
    }
}

// Update authentication UI
function updateAuthUI(user) {
    const authSection = document.querySelector('.auth-section');
    const userProfile = document.querySelector('.user-profile');
    
    if (user) {
        // User is authenticated
        authSection.style.display = 'none';
        userProfile.style.display = 'block';
        
        // Update user profile info
        const userEmail = document.querySelector('.user-email');
        if (userEmail) {
            userEmail.textContent = user.email;
        }
    } else {
        // User is not authenticated
        authSection.style.display = 'flex';
        userProfile.style.display = 'none';
    }
}

// Initialize product grid with Supabase data
async function initializeSupabaseProductGrid() {
    try {
        // Check if Supabase is configured
        if (!supabaseHelpers.isConfigured()) {
            console.warn('Supabase not configured. Using demo mode with sample products.');
            showNotification('Demo mode: Configure Supabase to enable full functionality', 'info');
            // Show sample products for demo
            displayProducts(getSampleProducts());
            return;
        }
        
        const { data: products, error } = await supabaseHelpers.getProducts();
        
        if (error) {
            console.error('Error loading products:', error);
            if (error.message && error.message.includes('not configured')) {
                showNotification('Demo mode: Configure Supabase to enable full functionality', 'info');
                displayProducts(getSampleProducts());
            } else {
                showNotification('Error loading products', 'error');
            }
            return;
        }
        
        if (products && products.length > 0) {
            displayProducts(products);
        } else {
            // Fallback to sample products if no products in database
            console.log('No products found in database, using sample data');
            displayProducts(getSampleProducts());
        }
    } catch (error) {
        console.error('Error initializing product grid:', error);
        // Fallback to sample products
        displayProducts(getSampleProducts());
    }
}

// Display products in the grid
function displayProducts(products) {
    const productGrid = document.getElementById('product-grid');
    if (!productGrid) return;
    
    productGrid.innerHTML = '';
    
    products.forEach(product => {
        const productCard = createProductCard(product);
        productGrid.appendChild(productCard);
    });
}

// Create product card element
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
        <img src="${product.image_url || product.image}" alt="${product.name}" loading="lazy">
        <h3>${product.name}</h3>
        <p class="price">$${parseFloat(product.price).toFixed(2)}</p>
        <p class="description">${product.description || ''}</p>
        <div class="product-actions">
            <button class="add-to-cart" data-product-id="${product.id}">
                Add to Cart
            </button>
            <button class="add-to-favorites" data-product-id="${product.id}">
                ♡
            </button>
        </div>
    `;
    
    // Add event listeners
    const addToCartBtn = card.querySelector('.add-to-cart');
    const addToFavBtn = card.querySelector('.add-to-favorites');
    
    addToCartBtn.addEventListener('click', () => handleAddToCart(product));
    addToFavBtn.addEventListener('click', () => handleAddToFavorites(product));
    
    return card;
}

// Initialize Supabase cart functionality
async function initializeSupabaseCart() {
    const cartIcon = document.getElementById('cart-icon');
    const closeCartBtn = document.getElementById('close-cart');
    const overlay = document.getElementById('overlay');
    const checkoutBtn = document.querySelector('.checkout-btn');
    
    // Event listeners
    cartIcon?.addEventListener('click', toggleCart);
    closeCartBtn?.addEventListener('click', closeCart);
    overlay?.addEventListener('click', closeCart);
    checkoutBtn?.addEventListener('click', handleCheckout);
    
    // Load user cart if authenticated
    await loadUserCart();
}

// Load user cart from Supabase
async function loadUserCart() {
    try {
        const user = await supabaseHelpers.getCurrentUser();
        if (!user) {
            clearCartUI();
            return;
        }
        
        const { data: cartItems, error } = await supabaseHelpers.getUserCart(user.id);
        
        if (error) {
            console.error('Error loading cart:', error);
            return;
        }
        
        displayCartItems(cartItems || []);
        updateCartCount(cartItems || []);
    } catch (error) {
        console.error('Error loading user cart:', error);
    }
}

// Handle add to cart with Supabase
async function handleAddToCart(product) {
    try {
        const user = await supabaseHelpers.getCurrentUser();
        
        if (!user) {
            showNotification('Please sign in to add items to cart', 'error');
            return;
        }
        
        const { data, error } = await supabaseHelpers.addToCart(user.id, product.id, 1);
        
        if (error) {
            console.error('Error adding to cart:', error);
            showNotification('Error adding item to cart', 'error');
            return;
        }
        
        showNotification(`${product.name} added to cart!`, 'success');
        await loadUserCart(); // Refresh cart
    } catch (error) {
        console.error('Error handling add to cart:', error);
        showNotification('Error adding item to cart', 'error');
    }
}

// Display cart items
function displayCartItems(cartItems) {
    const cartItemsContainer = document.getElementById('cart-items');
    if (!cartItemsContainer) return;
    
    cartItemsContainer.innerHTML = '';
    
    if (cartItems.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        updateCartTotal(0);
        return;
    }
    
    let total = 0;
    
    cartItems.forEach(item => {
        const product = item.products; // From join query
        const itemTotal = parseFloat(product.price) * item.quantity;
        total += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="${product.image_url || product.image}" alt="${product.name}">
            <div class="item-details">
                <h4>${product.name}</h4>
                <p class="item-price">$${parseFloat(product.price).toFixed(2)}</p>
            </div>
            <div class="quantity-controls">
                <button class="quantity-btn" data-action="decrease" data-cart-id="${item.id}">-</button>
                <span class="quantity">${item.quantity}</span>
                <button class="quantity-btn" data-action="increase" data-cart-id="${item.id}">+</button>
            </div>
            <button class="remove-item" data-cart-id="${item.id}">×</button>
        `;
        
        cartItemsContainer.appendChild(cartItem);
    });
    
    // Add event listeners for quantity controls
    cartItemsContainer.addEventListener('click', handleCartItemAction);
    
    updateCartTotal(total);
}

// Handle cart item actions (increase, decrease, remove)
async function handleCartItemAction(event) {
    const target = event.target;
    const cartId = target.dataset.cartId;
    
    if (!cartId) return;
    
    try {
        if (target.classList.contains('quantity-btn')) {
            const action = target.dataset.action;
            const quantitySpan = target.parentElement.querySelector('.quantity');
            const currentQuantity = parseInt(quantitySpan.textContent);
            
            let newQuantity = currentQuantity;
            if (action === 'increase') {
                newQuantity = currentQuantity + 1;
            } else if (action === 'decrease') {
                newQuantity = Math.max(0, currentQuantity - 1);
            }
            
            const { error } = await supabaseHelpers.updateCartItem(cartId, newQuantity);
            if (error) {
                console.error('Error updating cart item:', error);
                showNotification('Error updating cart', 'error');
                return;
            }
            
        } else if (target.classList.contains('remove-item')) {
            const { error } = await supabaseHelpers.removeFromCart(cartId);
            if (error) {
                console.error('Error removing cart item:', error);
                showNotification('Error removing item', 'error');
                return;
            }
        }
        
        // Refresh cart after action
        await loadUserCart();
    } catch (error) {
        console.error('Error handling cart action:', error);
        showNotification('Error updating cart', 'error');
    }
}

// Update cart count in header
function updateCartCount(cartItems) {
    const cartCount = document.querySelector('.cart-count');
    if (!cartCount) return;
    
    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    cartCount.style.display = totalItems > 0 ? 'block' : 'none';
}

// Update cart total
function updateCartTotal(total) {
    const cartTotalElement = document.getElementById('cart-total-price');
    if (cartTotalElement) {
        cartTotalElement.textContent = `$${total.toFixed(2)}`;
    }
}

// Clear cart UI
function clearCartUI() {
    const cartItemsContainer = document.getElementById('cart-items');
    if (cartItemsContainer) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
    }
    updateCartCount([]);
    updateCartTotal(0);
}

// Toggle cart visibility
function toggleCart() {
    const cartContainer = document.querySelector('.cart-container');
    const overlay = document.getElementById('overlay');
    
    cartContainer.classList.toggle('active');
    overlay.classList.toggle('active');
    document.body.classList.toggle('cart-open');
}

// Close cart
function closeCart() {
    const cartContainer = document.querySelector('.cart-container');
    const overlay = document.getElementById('overlay');
    
    cartContainer.classList.remove('active');
    overlay.classList.remove('active');
    document.body.classList.remove('cart-open');
}

// Handle checkout
async function handleCheckout() {
    try {
        const user = await supabaseHelpers.getCurrentUser();
        
        if (!user) {
            showNotification('Please sign in to checkout', 'error');
            return;
        }
        
        const { data: cartItems } = await supabaseHelpers.getUserCart(user.id);
        
        if (!cartItems || cartItems.length === 0) {
            showNotification('Your cart is empty', 'error');
            return;
        }
        
        // For now, just show a success message
        // In a real app, you would integrate with a payment processor
        showNotification('Checkout functionality coming soon!', 'info');
        
    } catch (error) {
        console.error('Error during checkout:', error);
        showNotification('Error during checkout', 'error');
    }
}

// Initialize favorites (keeping local storage for now)
function initializeFavorites() {
    // This can be migrated to Supabase later
    // For now, keeping the existing favorites functionality
}

// Handle add to favorites
function handleAddToFavorites(product) {
    // Placeholder for favorites functionality
    showNotification(`${product.name} added to favorites!`, 'success');
}

// Initialize theme
function initializeTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('shopease_theme');
    
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }
    
    themeToggle?.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        localStorage.setItem('shopease_theme', isDark ? 'dark' : 'light');
    });
}

// Initialize animations
function initializeAnimations() {
    // Existing animation code can be kept
    if (typeof initializeScrollAnimations === 'function') {
        initializeScrollAnimations();
    }
}

// Setup real-time subscriptions
function setupRealtimeSubscriptions() {
    // Subscribe to product changes
    supabaseHelpers.subscribeToProducts((payload) => {
        console.log('Product change detected:', payload);
        // Refresh product grid when products change
        initializeSupabaseProductGrid();
    });
    
    // Subscribe to cart changes for current user
    supabaseHelpers.getCurrentUser().then(user => {
        if (user) {
            supabaseHelpers.subscribeToCart(user.id, (payload) => {
                console.log('Cart change detected:', payload);
                // Refresh cart when cart changes
                loadUserCart();
            });
        }
    });
}

// Setup auth event listeners
function setupAuthEventListeners() {
    const profileTrigger = document.querySelector('.profile-trigger');
    const profileMenu = document.querySelector('.profile-menu');
    const logoutBtn = document.querySelector('.logout-btn');
    
    profileTrigger?.addEventListener('click', (e) => {
        e.stopPropagation();
        profileMenu.classList.toggle('show');
    });
    
    document.addEventListener('click', () => {
        profileMenu?.classList.remove('show');
    });
    
    logoutBtn?.addEventListener('click', handleLogout);
}

// Handle logout
async function handleLogout() {
    try {
        const { error } = await supabaseHelpers.signOut();
        if (error) {
            console.error('Logout error:', error);
            showNotification('Error signing out', 'error');
        }
        // Auth state change will handle UI updates
    } catch (error) {
        console.error('Unexpected logout error:', error);
        showNotification('Error signing out', 'error');
    }
}

// Utility functions
function getCurrentUser() {
    return supabaseHelpers.getCurrentUser();
}

function isAuthenticated() {
    return getCurrentUser().then(user => !!user);
}

function requireAuth(callback) {
    return async function(...args) {
        const user = await getCurrentUser();
        if (!user) {
            showNotification('Please sign in to continue', 'error');
            return;
        }
        return callback.apply(this, args);
    };
}

// Export functions for global use
if (typeof window !== 'undefined') {
    window.supabaseApp = {
        getCurrentUser,
        isAuthenticated,
        requireAuth,
        handleAddToCart,
        handleAddToFavorites,
        loadUserCart,
        toggleCart,
        closeCart
    };
}