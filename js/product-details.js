// Product Details Page Functionality
document.addEventListener('DOMContentLoaded', () => {
    // Initialize cart functionality
    initializeCart();
    
    // Initialize favorites functionality
    initializeFavorites();
    
    // Initialize theme functionality
    initializeTheme();
    
    // Get product ID from URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));
    
    // If product ID exists, display product details
    if (productId) {
        displayProductDetails(productId);
    } else {
        // Redirect to home page if no product ID is provided
        window.location.href = 'index.html';
    }
});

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

// Hide cart
function hideCart() {
    const cartContainer = document.getElementById('cart-container');
    const overlay = document.getElementById('overlay');
    
    cartContainer.style.right = '-400px';
    overlay.style.display = 'none';
}

// Display product details
function displayProductDetails(productId) {
    // Find product by ID
    const product = products.find(p => p.id === productId);
    
    if (product) {
        // Update page title
        document.title = `${product.title} - ShopEase`;
        
        // Get product details container
        const productDetailsContainer = document.getElementById('product-details-container');
        
        // Check if product is in favorites
        const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
        const isInWishlist = favorites.includes(product.id.toString());
        
        // Create product details HTML
        productDetailsContainer.innerHTML = `
            <div class="product-details-image">
                <img src="${product.image}" alt="${product.title}">
            </div>
            <div class="product-details-info">
                <h1 class="product-details-title">${product.title}</h1>
                <p class="product-details-price">$${product.price.toFixed(2)}</p>
                <div class="product-details-description">
                    <h3>Description</h3>
                    <p>${product.description}</p>
                </div>
                <div class="product-details-meta">
                    <p><span>Category:</span> ${product.category}</p>
                    <p><span>Rating:</span> ${product.rating} ★</p>
                    <p><span>Availability:</span> ${product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}</p>
                </div>
                <div class="product-details-actions">
                    <div class="quantity-selector">
                        <button class="quantity-decrease">-</button>
                        <input type="number" class="quantity-input" value="1" min="1" max="${product.stock}">
                        <button class="quantity-increase">+</button>
                    </div>
                    <button class="add-to-cart-details" data-id="${product.id}">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                    <button class="add-to-wishlist-details" data-id="${product.id}">
                        <i class="${isInWishlist ? 'fas fa-heart wishlist-active' : 'far fa-heart'}"></i> 
                        ${isInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
                    </button>
                </div>
            </div>
        `;
        
        // Display related products
        displayRelatedProducts(product.id);
        
        // Add event listeners to quantity selector
        const quantityDecrease = document.querySelector('.quantity-decrease');
        const quantityIncrease = document.querySelector('.quantity-increase');
        const quantityInput = document.querySelector('.quantity-input');
        
        quantityDecrease.addEventListener('click', () => {
            const currentValue = parseInt(quantityInput.value);
            if (currentValue > 1) {
                quantityInput.value = currentValue - 1;
            }
        });
        
        quantityIncrease.addEventListener('click', () => {
            const currentValue = parseInt(quantityInput.value);
            if (currentValue < product.stock) {
                quantityInput.value = currentValue + 1;
            }
        });
        
        // Add event listener to Add to Cart button
        const addToCartButton = document.querySelector('.add-to-cart-details');
        addToCartButton.addEventListener('click', () => {
            const quantity = parseInt(quantityInput.value);
            
            // Add product to cart
            cart.addItem(product, quantity);
            
            // Show cart
            showCart();
            
            // Show notification
            showNotification(`${product.title} added to cart!`);
            
            // Animate the add to cart button
            addToCartButton.classList.add('pulse-animation');
            setTimeout(() => {
                addToCartButton.classList.remove('pulse-animation');
            }, 500);
        });
        
        // Add event listener to Add to Wishlist button
        const addToWishlistButton = document.querySelector('.add-to-wishlist-details');
        addToWishlistButton.addEventListener('click', () => {
            // Get current favorites
            let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
            const productId = product.id.toString();
            
            // Check if product is already in favorites
            const index = favorites.indexOf(productId);
            
            // Update button icon and text
            const wishlistIcon = addToWishlistButton.querySelector('i');
            
            if (index === -1) {
                // Add to favorites
                favorites.push(productId);
                wishlistIcon.classList.remove('far');
                wishlistIcon.classList.add('fas', 'wishlist-active');
                addToWishlistButton.innerHTML = `<i class="fas fa-heart wishlist-active"></i> Remove from Wishlist`;
                showNotification(`${product.title} added to favorites!`);
            } else {
                // Remove from favorites
                favorites.splice(index, 1);
                wishlistIcon.classList.remove('fas', 'wishlist-active');
                wishlistIcon.classList.add('far');
                addToWishlistButton.innerHTML = `<i class="far fa-heart"></i> Add to Wishlist`;
                showNotification(`${product.title} removed from favorites!`);
            }
            
            // Save updated favorites
            localStorage.setItem('favorites', JSON.stringify(favorites));
            
            // Update favorites count
            updateFavoritesCount();
        });
    } else {
        // Redirect to home page if product not found
        window.location.href = 'index.html';
    }
}

// Display related products
function displayRelatedProducts(productId) {
    // Get 4 random products that are not the current product
    const relatedProducts = products
        .filter(product => product.id !== productId)
        .sort(() => 0.5 - Math.random())
        .slice(0, 4);
    
    // Get related products grid
    const relatedProductsGrid = document.getElementById('related-products-grid');
    
    // Create HTML for related products
    relatedProductsGrid.innerHTML = relatedProducts.map(product => `
        <div class="related-product-card" data-id="${product.id}">
            <img src="${product.image}" alt="${product.title}">
            <h4>${product.title}</h4>
            <p>$${product.price.toFixed(2)}</p>
        </div>
    `).join('');
    
    // Add event listeners to related product cards
    const relatedProductCards = document.querySelectorAll('.related-product-card');
    relatedProductCards.forEach(card => {
        card.addEventListener('click', () => {
            const productId = parseInt(card.getAttribute('data-id'));
            window.location.href = `product-details.html?id=${productId}`;
        });
    });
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
    
    // Add event listener to favorites icon in header
    const favoritesIcon = document.querySelector('.favorites-icon');
    if (favoritesIcon) {
        favoritesIcon.addEventListener('click', function() {
            window.location.href = 'profile.html#favorites';
        });
    }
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