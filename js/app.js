// Main application functionality
document.addEventListener('DOMContentLoaded', () => {
    // Initialize authentication state
    initializeAuthState();
    
    // Initialize the product grid
    initializeProductGrid();
    
    // Initialize cart functionality
    initializeCart();
    
    // Initialize favorites functionality
    initializeFavorites();
    
    // Initialize theme functionality
    initializeTheme();
    
    // Initialize page transitions
    addPageTransition();
});

// Initialize product grid
function initializeProductGrid() {
    const productGrid = document.getElementById('product-grid');
    
    // Create product cards for each product
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.classList.add('product-card');
        
        // Check if product is in wishlist
        let isInWishlist = false;
        if (window.wishlist) {
            isInWishlist = window.wishlist.isInWishlist(product.id);
        }
        const wishlistIconClass = isInWishlist ? 'fas fa-heart wishlist-active' : 'far fa-heart';
        
        productCard.innerHTML = `
            <div class="product-image-container">
                <img src="${product.image}" alt="${product.title}" class="product-image">
                <button class="quick-view-btn" data-id="${product.id}">Quick View</button>
                <button class="wishlist-btn" data-id="${product.id}">
                    <i class="${wishlistIconClass}"></i>
                </button>
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.title}</h3>
                <p class="product-price">$${product.price.toFixed(2)}</p>
                <p class="product-description">${product.description}</p>
                <div class="product-actions">
                    <button class="add-to-cart" data-id="${product.id}">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                    <button class="view-details-btn" data-id="${product.id}">
                        <i class="fas fa-eye"></i> <span>View Details</span>
                    </button>
                </div>
            </div>
        `;
        
        productGrid.appendChild(productCard);
    });
    
    // Add event listeners to Add to Cart buttons
    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    addToCartButtons.forEach(button => {
        button.addEventListener('click', () => {
            const productId = parseInt(button.getAttribute('data-id'));
            const product = products.find(p => p.id === productId);
            
            if (product) {
                // Add product to cart
                cart.addItem(product);
                
                // Show cart
                showCart();
                
                // Show notification
                showNotification(`${product.title} added to cart!`);
                
                // Add pulse animation
                button.classList.add('pulse-animation');
                
                // Remove animation class after it completes
                setTimeout(() => {
                    button.classList.remove('pulse-animation');
                }, 800);
            }
        });
    });
    
    // Add event listeners to View Details buttons
    const viewDetailsButtons = document.querySelectorAll('.view-details-btn');
    viewDetailsButtons.forEach(button => {
        button.addEventListener('click', () => {
            const productId = parseInt(button.getAttribute('data-id'));
            // Navigate to product details page with product ID
            window.location.href = `product-details.html?id=${productId}`;
        });
    });
    
    // Add event listeners to product cards for navigation
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        // Add click event to product image and title for navigation
        const productImage = card.querySelector('.product-image');
        const productTitle = card.querySelector('.product-title');
        
        [productImage, productTitle].forEach(element => {
            element.addEventListener('click', () => {
                const viewDetailsBtn = card.querySelector('.view-details-btn');
                const productId = parseInt(viewDetailsBtn.getAttribute('data-id'));
                // Navigate to product details page with product ID
                window.location.href = `product-details.html?id=${productId}`;
            });
        });
    });
    
    // Add event listeners to Quick View buttons
    const quickViewButtons = document.querySelectorAll('.quick-view-btn');
    quickViewButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent event bubbling
            
            const productId = parseInt(button.getAttribute('data-id'));
            const product = products.find(p => p.id === productId);
            
            if (product) {
                // Show product details modal
                showProductDetails(product);
            }
        });
    });
    
    // Add event listeners to Wishlist buttons
    const wishlistButtons = document.querySelectorAll('.wishlist-btn');
    wishlistButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent event bubbling
            
            const productId = parseInt(button.getAttribute('data-id'));
            const product = products.find(p => p.id === productId);
            
            if (product && window.wishlist) {
                const added = window.wishlist.toggleItem(product);
                
                // Update button icon
                const wishlistIcon = button.querySelector('i');
                if (added) {
                    wishlistIcon.classList.remove('far');
                    wishlistIcon.classList.add('fas', 'wishlist-active');
                    showNotification(`${product.title} added to wishlist!`);
                } else {
                    wishlistIcon.classList.remove('fas', 'wishlist-active');
                    wishlistIcon.classList.add('far');
                    showNotification(`${product.title} removed from wishlist!`);
                }
            }
        });
    });
}

// Initialize cart functionality
function initializeCart() {
    const cartIcon = document.querySelector('.cart-icon');
    const closeCartButton = document.getElementById('close-cart');
    const overlay = document.getElementById('overlay');
    
    // Show cart when cart icon is clicked
    cartIcon.addEventListener('click', () => {
        showCart();
    });
    
    // Hide cart when close button is clicked
    closeCartButton.addEventListener('click', () => {
        hideCart();
    });
    
    // Hide cart when overlay is clicked
    overlay.addEventListener('click', () => {
        hideCart();
    });
    
    // Update cart UI
    cart.updateCartUI();
}

// Show cart
function showCart() {
    const cartContainer = document.getElementById('cart-container');
    const overlay = document.getElementById('overlay');
    
    cartContainer.style.right = '0';
    overlay.style.display = 'block';
}

// Add to cart functionality
function addToCart(product, quantity = 1) {
    cart.addItem(product, quantity);
    updateCartUI();
    showNotification(`${product.title} added to cart!`);
    
    // Find the button that was clicked
    const buttons = document.querySelectorAll('.add-to-cart');
    let clickedButton;
    
    buttons.forEach(button => {
        if (button.getAttribute('data-id') == product.id) {
            clickedButton = button;
        }
    });
    
    // Animate the add to cart action if button was found
    if (clickedButton) {
        animateAddToCart(clickedButton);
    }
}

// Hide cart
function hideCart() {
    const cartContainer = document.getElementById('cart-container');
    const overlay = document.getElementById('overlay');
    
    cartContainer.style.right = '-400px';
    overlay.style.display = 'none';
}

// Show product details modal
function showProductDetails(product) {
    // Check if modal container exists
    let modalContainer = document.querySelector('.product-modal-container');
    
    // Create modal container if it doesn't exist
    if (!modalContainer) {
        modalContainer = document.createElement('div');
        modalContainer.classList.add('product-modal-container');
        document.body.appendChild(modalContainer);
        
        // Add styles to modal container
        modalContainer.style.position = 'fixed';
        modalContainer.style.top = '0';
        modalContainer.style.left = '0';
        modalContainer.style.width = '100%';
        modalContainer.style.height = '100%';
        modalContainer.style.display = 'flex';
        modalContainer.style.justifyContent = 'center';
        modalContainer.style.alignItems = 'center';
        modalContainer.style.zIndex = '1001';
        modalContainer.style.padding = '20px';
    }
    
    // Create modal content
    modalContainer.innerHTML = `
        <div class="product-modal" style="background-color: #fff; border-radius: 10px; max-width: 800px; width: 100%; max-height: 90vh; overflow-y: auto; position: relative; box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3); animation: fadeIn 0.3s ease;">
            <button class="close-modal" style="position: absolute; top: 15px; right: 15px; background: none; border: none; font-size: 1.5rem; cursor: pointer; color: #777; transition: color 0.3s ease;">
                <i class="fas fa-times"></i>
            </button>
            <div class="product-modal-content" style="display: flex; flex-direction: column; padding: 30px;">
                <div class="product-modal-image" style="margin-bottom: 20px;">
                    <img src="${product.image}" alt="${product.title}" style="width: 100%; height: 300px; object-fit: cover; border-radius: 5px;">
                </div>
                <div class="product-modal-info">
                    <h2 style="font-size: 1.8rem; margin-bottom: 10px; color: #333;">${product.title}</h2>
                    <p class="product-modal-price" style="font-size: 1.5rem; font-weight: 700; color: #4b70e2; margin-bottom: 15px;">$${product.price.toFixed(2)}</p>
                    <div class="product-modal-description" style="margin-bottom: 20px;">
                        <h3 style="font-size: 1.2rem; margin-bottom: 10px; color: #333;">Description</h3>
                        <p style="font-size: 1rem; color: #777; line-height: 1.6;">${product.description}</p>
                    </div>
                    <div class="product-modal-actions" style="display: flex; flex-direction: column; gap: 10px;">
                        <button class="add-to-cart-modal" data-id="${product.id}" style="background-color: #4b70e2; color: #fff; border: none; border-radius: 30px; padding: 12px; font-size: 1rem; font-weight: 600; cursor: pointer; transition: background-color 0.3s ease; display: flex; align-items: center; justify-content: center; gap: 10px;">
                            <i class="fas fa-shopping-cart"></i> Add to Cart
                        </button>
                        <button class="view-details-modal" data-id="${product.id}" style="background-color: transparent; color: #333; border: 1px solid #ddd; border-radius: 30px; padding: 12px; font-size: 1rem; font-weight: 600; cursor: pointer; transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease; display: flex; align-items: center; justify-content: center; gap: 10px;">
                            <i class="fas fa-eye"></i> View Full Details
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Show overlay
    const overlay = document.getElementById('overlay');
    overlay.style.display = 'block';
    
    // Add event listeners to modal elements
    const closeModalButton = modalContainer.querySelector('.close-modal');
    closeModalButton.addEventListener('click', () => {
        hideProductDetails();
    });
    
    // Add event listener to Add to Cart button
    const addToCartButton = modalContainer.querySelector('.add-to-cart-modal');
    addToCartButton.addEventListener('click', () => {
        // Add product to cart
        cart.addItem(product);
        
        // Hide product details modal
        hideProductDetails();
        
        // Show cart
        showCart();
        
        // Show notification
        showNotification(`${product.title} added to cart!`);
    });
    
    // Add event listener to View Full Details button
    const viewDetailsButton = modalContainer.querySelector('.view-details-modal');
    viewDetailsButton.addEventListener('click', () => {
        // Navigate to product details page
        window.location.href = `product-details.html?id=${product.id}`;
    });
}

// Hide product details modal
function hideProductDetails() {
    const modalContainer = document.querySelector('.product-modal-container');
    const overlay = document.getElementById('overlay');
    
    if (modalContainer) {
        modalContainer.style.display = 'none';
    }
    
    overlay.style.display = 'none';
}

// Show notification
function showNotification(message, type = 'success') {
    // Check if notification container exists
    let notificationContainer = document.querySelector('.notification-container');
    
    // Create notification container if it doesn't exist
    if (!notificationContainer) {
        notificationContainer = document.createElement('div');
        notificationContainer.classList.add('notification-container');
        document.body.appendChild(notificationContainer);
        
        // Add styles to notification container
        notificationContainer.style.position = 'fixed';
        notificationContainer.style.top = '20px';
        notificationContainer.style.right = '20px';
        notificationContainer.style.zIndex = '1000';
    }
    
    // Create notification
    const notification = document.createElement('div');
    notification.classList.add('notification');
    notification.classList.add(type);
    
    // Create h1 element for the message
    const h1 = document.createElement('h1');
    h1.textContent = message;
    h1.style.margin = '0';
    h1.style.fontSize = '16px';
    h1.style.fontWeight = 'bold';
    notification.appendChild(h1);
    
    // Add styles to notification
    notification.style.background = type === 'success' ? '#4b70e2' : '#f44336';
    notification.style.color = '#fff';
    notification.style.padding = '10px 20px';
    notification.style.borderRadius = '5px';
    notification.style.marginBottom = '10px';
    notification.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    notification.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    notification.style.opacity = '0';
    notification.style.transform = 'translateY(-20px)';
    
    // Add notification to container
    notificationContainer.appendChild(notification);
    
    // Show notification with animation
    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateY(0)';
    }, 10);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateY(-20px)';
        
        // Remove notification from DOM after animation
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Favorites functionality
function initializeFavorites() {
    // Load favorites from localStorage
    let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    
    // Update favorites count in the header
    updateFavoritesCount();
    
    // Add event listeners to all wishlist buttons
    document.querySelectorAll('.wishlist-btn').forEach(button => {
        const productId = button.getAttribute('data-id');
        
        // Check if this product is already in favorites
        if (favorites.includes(productId)) {
            button.classList.add('active');
        }
        
        // Update click handler to manage favorites
        button.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(productId, button);
        });
    });
    
    // Add event listener to favorites icon in header
    const favoritesIcon = document.querySelector('.favorites-icon');
    if (favoritesIcon) {
        favoritesIcon.addEventListener('click', function() {
            window.location.href = 'profile.html#favorites';
        });
    }
}

// Toggle favorite status for a product
function toggleFavorite(productId, button) {
    // Load current favorites
    let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    
    // Check if product is already in favorites
    const index = favorites.indexOf(productId);
    
    if (index === -1) {
        // Add to favorites
        favorites.push(productId);
        button.classList.add('active');
        showNotification('Added to favorites');
    } else {
        // Remove from favorites
        favorites.splice(index, 1);
        button.classList.remove('active');
        showNotification('Removed from favorites');
    }
    
    // Save updated favorites
    localStorage.setItem('favorites', JSON.stringify(favorites));
    
    // Update favorites count
    updateFavoritesCount();
}

// Update the favorites count in the header
function updateFavoritesCount() {
    const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    const favoritesCount = document.querySelector('.favorites-count');
    
    if (favoritesCount) {
        favoritesCount.textContent = favorites.length;
        
        // Show/hide count based on whether there are favorites
        if (favorites.length > 0) {
            favoritesCount.style.display = 'flex';
        } else {
            favoritesCount.style.display = 'none';
        }
    }
}

// Theme functionality
function initializeTheme() {
    // Check for saved theme preference
    const savedTheme = localStorage.getItem('theme');
    
    // Apply saved theme or default to light
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        updateThemeToggle(true);
    } else {
        document.body.classList.remove('dark-mode');
        updateThemeToggle(false);
    }
    
    // Add event listener to theme toggle button
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            toggleTheme();
        });
    }
}

// Toggle between light and dark themes
function toggleTheme() {
    const isDarkTheme = document.body.classList.contains('dark-mode');
    
    if (isDarkTheme) {
        // Switch to light theme
        document.body.classList.remove('dark-mode');
        localStorage.setItem('theme', 'light');
        updateThemeToggle(false);
        showNotification('Light theme activated');
    } else {
        // Switch to dark theme
        document.body.classList.add('dark-mode');
        localStorage.setItem('theme', 'dark');
        updateThemeToggle(true);
        showNotification('Dark theme activated');
    }
}

// Update theme toggle button appearance
function updateThemeToggle(isDarkTheme) {
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
        if (isDarkTheme) {
            themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
            themeToggle.setAttribute('title', 'Switch to Light Mode');
        } else {
            themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
            themeToggle.setAttribute('title', 'Switch to Dark Mode');
        }
    }
}

// Authentication state management
function initializeAuthState() {
    updateAuthUI();
    setupAuthEventListeners();
}

function updateAuthUI() {
    const authSection = document.getElementById('auth-section');
    const authLinks = authSection.querySelector('.auth-links');
    const userProfile = authSection.querySelector('.user-profile');
    
    const currentUser = getCurrentUser();
    
    if (currentUser) {
        // User is logged in
        authLinks.style.display = 'none';
        userProfile.style.display = 'block';
        
        // Update user email in profile
        const userEmailSpan = userProfile.querySelector('.user-email');
        userEmailSpan.textContent = currentUser.email;
    } else {
        // User is not logged in
        authLinks.style.display = 'flex';
        userProfile.style.display = 'none';
    }
}

function setupAuthEventListeners() {
    // Profile dropdown toggle
    const profileTrigger = document.querySelector('.profile-trigger');
    const profileDropdown = document.querySelector('.profile-dropdown');
    const logoutBtn = document.getElementById('logout-btn');
    
    if (profileTrigger) {
        profileTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            profileDropdown.classList.toggle('active');
        });
    }
    
    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (profileDropdown && !profileDropdown.contains(e.target)) {
            profileDropdown.classList.remove('active');
        }
    });
    
    // Logout functionality
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            handleLogout();
        });
    }
}

function handleLogout() {
    // Clear user session
    sessionStorage.removeItem('shopease_current_user');
    localStorage.removeItem('shopease_current_user');
    
    // Show notification
    if (typeof showNotification === 'function') {
        showNotification('Logged out successfully', 'success');
    }
    
    // Update UI
    updateAuthUI();
    
    // Redirect to home page after a short delay
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
}

// Utility function to get current user (duplicate from auth.js for main app)
function getCurrentUser() {
    const sessionUser = sessionStorage.getItem('shopease_current_user');
    const localUser = localStorage.getItem('shopease_current_user');
    
    if (sessionUser) {
        return JSON.parse(sessionUser);
    } else if (localUser) {
        return JSON.parse(localUser);
    }
    
    return null;
}

// Check if user is authenticated (for protected actions)
function isAuthenticated() {
    return getCurrentUser() !== null;
}

// Redirect to sign-in if not authenticated
function requireAuth(action) {
    if (!isAuthenticated()) {
        if (typeof showNotification === 'function') {
            showNotification('Please sign in to continue', 'error');
        }
        setTimeout(() => {
            window.location.href = 'signin.html';
        }, 2000);
        return false;
    }
    return true;
}