// Main application functionality
document.addEventListener('DOMContentLoaded', () => {
    // Initialize cart
    window.cart = new Cart();
    
    // Initialize the product grid
    initializeProductGrid();
    
    // Initialize cart functionality
    initializeCart();
    
    // Initialize search functionality
    initializeSearch();
    
    // Initialize wishlist functionality
    window.wishlist = new Wishlist();
    
    // Initialize theme toggle
    initializeThemeToggle();
});

// Initialize product grid
function initializeProductGrid() {
    const productGrid = document.getElementById('product-grid');
    
    // Create product cards for each product
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.classList.add('product-card');
        
        // Check if product is in wishlist using the Wishlist class if available
        let isInWishlist = false;
        if (window.wishlist) {
            isInWishlist = window.wishlist.isInWishlist(product.id);
        } else {
            // Fallback to direct localStorage check
            const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
            isInWishlist = wishlist.some(item => item.id === product.id);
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
                window.cart.addToCart(product);
                
                // Show cart
                showCart();
                
                // Show notification
                showNotification(`${product.title} added to cart!`);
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
            
            if (product) {
                // Use the Wishlist class if available
                if (window.wishlist) {
                    const added = window.wishlist.toggleWishlist(product);
                    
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
                } else {
                    // Fallback to direct localStorage manipulation
                    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
                    const isInWishlist = wishlist.some(item => item.id === productId);
                    
                    if (isInWishlist) {
                        // Remove from wishlist
                        const updatedWishlist = wishlist.filter(item => item.id !== productId);
                        localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
                    
                        // Update button icon
                        const wishlistIcon = button.querySelector('i');
                        wishlistIcon.className = 'far fa-heart';
                        
                        // Show notification
                        showNotification(`${product.title} removed from wishlist!`);
                    } else {
                        // Add to wishlist
                        wishlist.push(product);
                        localStorage.setItem('wishlist', JSON.stringify(wishlist));
                        
                        // Update button icon
                        const wishlistIcon = button.querySelector('i');
                        wishlistIcon.className = 'fas fa-heart wishlist-active';
                        
                        // Show notification
                        showNotification(`${product.title} added to wishlist!`);
                    }
                    
                    // Update wishlist count - this is handled by the Wishlist class if available
                    if (!window.wishlist) {
                        updateWishlistCount();
                    }
                }
            }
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
}

// Initialize cart functionality
function initializeCart() {
    const cartIcon = document.querySelector('.cart-icon');
    const closeCartButton = document.getElementById('close-cart');
    const overlay = document.getElementById('overlay');
    const cartItemsContainer = document.getElementById('cart-items');
    
    // Show cart when cart icon is clicked
    cartIcon.addEventListener('click', () => {
        showCart();
        
        // Hide product details modal if open
        hideProductDetails();
    });
    
    // Hide cart when close button is clicked
    closeCartButton.addEventListener('click', () => {
        hideCart();
    });
    
    // Hide cart when overlay is clicked
    overlay.addEventListener('click', () => {
        hideCart();
        hideProductDetails();
    });
    
    // Event delegation for cart item interactions
    cartItemsContainer.addEventListener('click', (e) => {
        const target = e.target;
        const button = target.closest('button');
        
        if (!button) return;
        
        const productId = parseInt(button.getAttribute('data-id'));
        
        if (button.classList.contains('quantity-increase')) {
            const cartItem = window.cart.getCartItems().find(item => item.id === productId);
            if (cartItem) {
                window.cart.updateQuantity(productId, cartItem.quantity + 1);
            }
        } else if (button.classList.contains('quantity-decrease')) {
            const cartItem = window.cart.getCartItems().find(item => item.id === productId);
            if (cartItem && cartItem.quantity > 1) {
                window.cart.updateQuantity(productId, cartItem.quantity - 1);
            }
        } else if (button.classList.contains('remove-from-cart')) {
            window.cart.removeFromCart(productId);
            const product = products.find(p => p.id === productId);
            if (product) {
                showNotification(`${product.title} removed from cart`);
            }
        }
    });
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

// Initialize search functionality
function initializeSearch() {
    const searchInput = document.getElementById('search-input');
    const searchButton = document.getElementById('search-button') || document.getElementById('search-btn');
    const searchResults = document.getElementById('search-results');
    
    // Return early if search elements don't exist on this page
    if (!searchInput || !searchButton) {
        return;
    }
    
    // Function to filter products based on search query
    function filterProducts(query) {
        if (!query.trim()) {
            searchResults.innerHTML = '';
            searchResults.classList.remove('active');
            return;
        }
        
        // Convert query to lowercase for case-insensitive search
        const lowerCaseQuery = query.toLowerCase();
        
        // Filter products that match the query
        const filteredProducts = products.filter(product => {
            return (
                product.title.toLowerCase().includes(lowerCaseQuery) ||
                product.description.toLowerCase().includes(lowerCaseQuery)
            );
        });
        
        // Display search results
        displaySearchResults(filteredProducts);
    }
    
    // Function to display search results
    function displaySearchResults(filteredProducts) {
        // Clear previous results
        searchResults.innerHTML = '';
        
        if (filteredProducts.length === 0) {
            searchResults.innerHTML = '<div class="search-no-results">No products found</div>';
            searchResults.classList.add('active');
            return;
        }
        
        // Create result items for each filtered product
        filteredProducts.slice(0, 5).forEach(product => {
            const resultItem = document.createElement('div');
            resultItem.classList.add('search-result-item');
            
            resultItem.innerHTML = `
                <img src="${product.image}" alt="${product.title}">
                <div class="search-result-info">
                    <h4>${product.title}</h4>
                    <p>$${product.price.toFixed(2)}</p>
                </div>
            `;
            
            // Add click event to navigate to product
            resultItem.addEventListener('click', () => {
                // For now, just add to cart and show notification
                window.cart.addToCart(product);
                showCart();
                showNotification(`${product.title} added to cart!`);
                
                // Clear search results
                searchResults.innerHTML = '';
                searchResults.classList.remove('active');
                searchInput.value = '';
            });
            
            searchResults.appendChild(resultItem);
        });
        
        // Show search results
        searchResults.classList.add('active');
    }
    
    // Event listener for search input
    searchInput.addEventListener('input', () => {
        filterProducts(searchInput.value);
    });
    
    // Event listener for search button
    searchButton.addEventListener('click', () => {
        filterProducts(searchInput.value);
    });
    
    // Event listener for clicking outside search results
    document.addEventListener('click', (event) => {
        if (!searchInput.contains(event.target) && !searchResults.contains(event.target)) {
            searchResults.classList.remove('active');
        }
    });
    
    // Event listener for Enter key in search input
    searchInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            filterProducts(searchInput.value);
        }
    });
}

// Initialize wishlist functionality
function initializeWishlist() {
    // This function is kept for backward compatibility
    // The Wishlist class is now initialized in the DOMContentLoaded event
}

// Add event listener to wishlist icon
const wishlistIcon = document.getElementById('wishlist-icon');
if (wishlistIcon) {
    // Remove existing listeners to prevent duplicates
    const newWishlistIcon = wishlistIcon.cloneNode(true);
    wishlistIcon.parentNode.replaceChild(newWishlistIcon, wishlistIcon);
    
    newWishlistIcon.addEventListener('click', function() {
        if (window.wishlist) {
            window.wishlist.showWishlist();
        } else {
            showNotification('Wishlist feature coming soon!');
        }
    });
}

// Function to add product to wishlist
function addToWishlist(product) {
    // Get current wishlist
    const wishlist = JSON.parse(localStorage.getItem('wishlist'));
    
    // Check if product is already in wishlist
    const existingProduct = wishlist.find(item => item.id === product.id);
    
    if (!existingProduct) {
        // Add product to wishlist
        wishlist.push(product);
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
        
        // Update wishlist count
        updateWishlistCount();
        
        // Show notification
        showNotification(`${product.title} added to wishlist!`);
    } else {
        // Show notification that product is already in wishlist
        showNotification(`${product.title} is already in your wishlist!`);
    }
}

// Function to remove product from wishlist
function removeFromWishlist(productId) {
    // Get current wishlist
    const wishlist = JSON.parse(localStorage.getItem('wishlist'));
    
    // Remove product from wishlist
    const updatedWishlist = wishlist.filter(item => item.id !== productId);
    localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
    
    // Update wishlist count
    updateWishlistCount();
}

// Function to update wishlist count
function updateWishlistCount() {
    // This function is kept for backward compatibility
    // The Wishlist class now handles updating the wishlist count
    if (window.wishlist) {
        window.wishlist.updateWishlistCount();
    } else {
        const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
        const wishlistCount = document.querySelector('.wishlist-count');
        if (wishlistCount) {
            wishlistCount.textContent = wishlist.length;
            
            // Show/hide count based on items
            if (wishlist.length > 0) {
                wishlistCount.style.display = 'flex';
            } else {
                wishlistCount.style.display = 'none';
            }
        }
    }
}

// Initialize theme toggle
function initializeThemeToggle() {
    // Check if theme preference exists in localStorage
    const currentTheme = localStorage.getItem('theme') || 'light';
    
    // Apply theme
    if (currentTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }
    
    // Update theme toggle icon
    updateThemeToggleIcon(currentTheme);
    
    // Add event listener to theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            // Toggle theme
            const isDarkMode = document.body.classList.contains('dark-mode');
            const newTheme = isDarkMode ? 'light' : 'dark';
            
            // Toggle dark-mode class
            document.body.classList.toggle('dark-mode');
            
            // Save theme preference to localStorage
            localStorage.setItem('theme', newTheme);
            
            // Update theme toggle icon
            updateThemeToggleIcon(newTheme);
            
            // Show notification
            showNotification(`${newTheme.charAt(0).toUpperCase() + newTheme.slice(1)} mode activated!`);
        });
    }
}

// Function to update theme toggle icon
function updateThemeToggleIcon(theme) {
    const themeToggleIcon = document.querySelector('#theme-toggle i');
    
    if (themeToggleIcon) {
        if (theme === 'dark') {
            themeToggleIcon.classList.remove('fa-moon');
            themeToggleIcon.classList.add('fa-sun');
        } else {
            themeToggleIcon.classList.remove('fa-sun');
            themeToggleIcon.classList.add('fa-moon');
        }
    }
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
    }
    
    // Check if product is in wishlist using the new wishlist class if available
    const isInWishlist = window.wishlist ? window.wishlist.isInWishlist(product.id) : isProductInWishlist(product.id);
    
    // Create modal content
    modalContainer.innerHTML = `
        <div class="product-modal">
            <button class="close-modal"><i class="fas fa-times"></i></button>
            <div class="product-modal-content">
                <div class="product-modal-image">
                    <img src="${product.image}" alt="${product.title}">
                </div>
                <div class="product-modal-info">
                    <h2>${product.title}</h2>
                    <p class="product-modal-price">$${product.price.toFixed(2)}</p>
                    <div class="product-modal-description">
                        <h3>Description</h3>
                        <p>${product.description}</p>
                    </div>
                    <div class="product-modal-actions">
                        <div class="quantity-selector">
                            <button class="quantity-decrease">-</button>
                            <input type="number" class="quantity-input" value="1" min="1" max="10">
                            <button class="quantity-increase">+</button>
                        </div>
                        <button class="add-to-cart-modal" data-id="${product.id}">
                            <i class="fas fa-shopping-cart"></i> Add to Cart
                        </button>
                        <button class="add-to-wishlist-modal" data-id="${product.id}">
                            <i class="${isInWishlist ? 'fas fa-heart wishlist-active' : 'far fa-heart'}"></i> 
                            ${isInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
                        </button>
                    </div>
                </div>
            </div>
            <div class="related-products">
                <h3>You may also like</h3>
                <div class="related-products-grid">
                    ${getRelatedProducts(product.id)}
                </div>
            </div>
        </div>
    `;
    
    // Show overlay
    const overlay = document.getElementById('overlay');
    overlay.style.display = 'block';
    
    // Show modal
    modalContainer.style.display = 'flex';
    
    // Add event listeners to modal elements
    const closeModalButton = modalContainer.querySelector('.close-modal');
    closeModalButton.addEventListener('click', () => {
        hideProductDetails();
    });
    
    // Add event listeners to quantity selector
    const quantityDecrease = modalContainer.querySelector('.quantity-decrease');
    const quantityIncrease = modalContainer.querySelector('.quantity-increase');
    const quantityInput = modalContainer.querySelector('.quantity-input');
    
    quantityDecrease.addEventListener('click', () => {
        const currentValue = parseInt(quantityInput.value);
        if (currentValue > 1) {
            quantityInput.value = currentValue - 1;
        }
    });
    
    quantityIncrease.addEventListener('click', () => {
        const currentValue = parseInt(quantityInput.value);
        if (currentValue < 10) {
            quantityInput.value = currentValue + 1;
        }
    });
    
    // Add event listener to Add to Cart button
    const addToCartButton = modalContainer.querySelector('.add-to-cart-modal');
    addToCartButton.addEventListener('click', () => {
        const quantity = parseInt(quantityInput.value);
        
        // Add product to cart multiple times based on quantity
        for (let i = 0; i < quantity; i++) {
            cart.addItem(product);
        }
        
        // Show cart
        showCart();
        
        // Hide modal
        hideProductDetails();
        
        // Show notification
        showNotification(`${quantity} ${quantity === 1 ? 'item' : 'items'} of ${product.title} added to cart!`);
    });
    
    // Add event listener to Add to Wishlist button
    const addToWishlistButton = modalContainer.querySelector('.add-to-wishlist-modal');
    addToWishlistButton.addEventListener('click', () => {
        // Use the new wishlist class if available
        if (window.wishlist) {
            const added = window.wishlist.toggleItem(product);
            if (added) {
                addToWishlistButton.innerHTML = `<i class="fas fa-heart wishlist-active"></i> Remove from Wishlist`;
                showNotification(`${product.title} added to wishlist!`);
            } else {
                addToWishlistButton.innerHTML = `<i class="far fa-heart"></i> Add to Wishlist`;
                showNotification(`${product.title} removed from wishlist!`);
            }
        } else {
            // Fallback to the old implementation
            const isInWishlist = isProductInWishlist(product.id);
            
            if (isInWishlist) {
                removeFromWishlist(product.id);
                addToWishlistButton.innerHTML = `<i class="far fa-heart"></i> Add to Wishlist`;
                showNotification(`${product.title} removed from wishlist!`);
            } else {
                addToWishlist(product);
                addToWishlistButton.innerHTML = `<i class="fas fa-heart wishlist-active"></i> Remove from Wishlist`;
                showNotification(`${product.title} added to wishlist!`);
            }
        }
    });
    
    // Add event listeners to related products
    const relatedProductButtons = modalContainer.querySelectorAll('.related-product-card');
    relatedProductButtons.forEach(button => {
        button.addEventListener('click', () => {
            const relatedProductId = parseInt(button.getAttribute('data-id'));
            const relatedProduct = products.find(p => p.id === relatedProductId);
            
            if (relatedProduct) {
                // Show related product details
                showProductDetails(relatedProduct);
            }
        });
    });
}

// Hide product details modal
function hideProductDetails() {
    const modalContainer = document.querySelector('.product-modal-container');
    
    if (modalContainer) {
        modalContainer.style.display = 'none';
    }
}

// Check if product is in wishlist
function isProductInWishlist(productId) {
    if (window.wishlist) {
        return window.wishlist.isInWishlist(productId);
    } else {
        const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
        return wishlist.some(item => item.id === productId);
    }
}

// Get related products HTML
function getRelatedProducts(productId) {
    // Get 4 random products that are not the current product
    const relatedProducts = products
        .filter(product => product.id !== productId)
        .sort(() => 0.5 - Math.random())
        .slice(0, 4);
    
    // Create HTML for related products
    return relatedProducts.map(product => `
        <div class="related-product-card" data-id="${product.id}">
            <img src="${product.image}" alt="${product.title}">
            <h4>${product.title}</h4>
            <p>$${product.price.toFixed(2)}</p>
        </div>
    `).join('');
}

// Show notification
function showNotification(message) {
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
    notification.textContent = message;
    
    // Add styles to notification
    notification.style.background = '#4b70e2';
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





