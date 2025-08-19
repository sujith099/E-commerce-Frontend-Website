// Profile page functionality
document.addEventListener('DOMContentLoaded', () => {
    // Initialize profile page functionality
    initializeProfileTabs();
    initializeProfileSettings();
    loadFavorites();
    
    // Initialize form submission
    initializeFormSubmission();
    
    // Initialize avatar change
    initializeAvatarChange();
    
    // Check and apply saved theme
    initializeTheme();
});

// Initialize profile tabs functionality
function initializeProfileTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons and contents
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to clicked button
            button.classList.add('active');
            
            // Show corresponding tab content
            const tabId = button.getAttribute('data-tab');
            document.getElementById(tabId).classList.add('active');
        });
    });
}

// Initialize profile settings
function initializeProfileSettings() {
    // Dark mode toggle in settings
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    if (darkModeToggle) {
        // Check if dark mode is enabled
        const isDarkMode = localStorage.getItem('theme') === 'dark';
        darkModeToggle.checked = isDarkMode;
        
        // Update dark mode when toggle is clicked
        darkModeToggle.addEventListener('change', () => {
            if (darkModeToggle.checked) {
                enableDarkMode();
            } else {
                disableDarkMode();
            }
        });
    }
    
    // Change password button
    const changePasswordBtn = document.getElementById('change-password-btn');
    if (changePasswordBtn) {
        changePasswordBtn.addEventListener('click', () => {
            // Show change password modal (simplified for demo)
            alert('Change password functionality would be implemented here.');
        });
    }
    
    // Delete account button
    const deleteAccountBtn = document.getElementById('delete-account-btn');
    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener('click', () => {
            // Show confirmation dialog
            if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
                // Delete account functionality would be implemented here
                alert('Account deletion functionality would be implemented here.');
            }
        });
    }
}

// Initialize form submission
function initializeFormSubmission() {
    const personalInfoForm = document.getElementById('personal-info-form');
    if (personalInfoForm) {
        personalInfoForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Get form values
            const fullName = document.getElementById('full-name').value;
            const email = document.getElementById('email').value;
            const phone = document.getElementById('phone').value;
            const address = document.getElementById('address').value;
            
            // Update profile info
            document.getElementById('profile-name').textContent = fullName;
            document.getElementById('profile-email').textContent = email;
            
            // Save to localStorage (simplified for demo)
            const userData = {
                fullName,
                email,
                phone,
                address
            };
            localStorage.setItem('userData', JSON.stringify(userData));
            
            // Show success notification
            showNotification('Profile updated successfully!');
        });
    }
}

// Initialize avatar change
function initializeAvatarChange() {
    const avatarOverlay = document.querySelector('.avatar-overlay');
    if (avatarOverlay) {
        avatarOverlay.addEventListener('click', () => {
            // Create a file input element
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = 'image/*';
            
            // Trigger click on file input
            fileInput.click();
            
            // Handle file selection
            fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        // Update avatar image
                        document.getElementById('profile-avatar').src = event.target.result;
                        
                        // Save to localStorage (simplified for demo)
                        localStorage.setItem('userAvatar', event.target.result);
                    };
                    reader.readAsDataURL(file);
                }
            });
        });
    }
}

// Load user data from localStorage
function loadUserData() {
    const userData = localStorage.getItem('userData');
    if (userData) {
        const { fullName, email, phone, address } = JSON.parse(userData);
        
        // Update profile info
        document.getElementById('profile-name').textContent = fullName;
        document.getElementById('profile-email').textContent = email;
        
        // Update form values
        document.getElementById('full-name').value = fullName;
        document.getElementById('email').value = email;
        document.getElementById('phone').value = phone;
        document.getElementById('address').value = address;
    }
    
    // Load avatar
    const userAvatar = localStorage.getItem('userAvatar');
    if (userAvatar) {
        document.getElementById('profile-avatar').src = userAvatar;
    }
}

// Load favorites
function loadFavorites() {
    const favoritesGrid = document.getElementById('favorites-grid');
    if (favoritesGrid) {
        // Get favorites from localStorage
        const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
        
        // Update favorites count
        const favoritesCount = document.querySelector('.favorites-count');
        if (favoritesCount) {
            favoritesCount.textContent = favorites.length;
        }
        
        // Clear favorites grid
        favoritesGrid.innerHTML = '';
        
        if (favorites.length === 0) {
            // Show empty message
            favoritesGrid.innerHTML = '<div class="empty-favorites">You haven\'t added any favorites yet.</div>';
            return;
        }
        
        // Add favorites to grid
        favorites.forEach(productId => {
            const product = products.find(p => p.id === productId);
            if (product) {
                const favoriteCard = document.createElement('div');
                favoriteCard.classList.add('favorite-card');
                
                favoriteCard.innerHTML = `
                    <div class="favorite-image">
                        <img src="${product.image}" alt="${product.title}">
                    </div>
                    <div class="favorite-info">
                        <h4>${product.title}</h4>
                        <p class="favorite-price">$${product.price.toFixed(2)}</p>
                        <div class="favorite-actions">
                            <button class="add-to-cart-favorite" data-id="${product.id}">
                                <i class="fas fa-shopping-cart"></i> Add to Cart
                            </button>
                            <button class="remove-favorite" data-id="${product.id}">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `;
                
                favoritesGrid.appendChild(favoriteCard);
            }
        });
        
        // Add event listeners to favorite actions
        const addToCartButtons = favoritesGrid.querySelectorAll('.add-to-cart-favorite');
        addToCartButtons.forEach(button => {
            button.addEventListener('click', () => {
                const productId = parseInt(button.getAttribute('data-id'));
                const product = products.find(p => p.id === productId);
                
                if (product) {
                    // Add product to cart
                    cart.addItem(product);
                    
                    // Show notification
                    showNotification(`${product.title} added to cart!`);
                }
            });
        });
        
        const removeFavoriteButtons = favoritesGrid.querySelectorAll('.remove-favorite');
        removeFavoriteButtons.forEach(button => {
            button.addEventListener('click', () => {
                const productId = parseInt(button.getAttribute('data-id'));
                
                // Remove from favorites
                removeFavorite(productId);
                
                // Reload favorites
                loadFavorites();
            });
        });
    }
}

// Enable dark mode
function enableDarkMode() {
    document.body.classList.add('dark-mode');
    localStorage.setItem('theme', 'dark');
    
    // Update theme toggle icon
    const themeToggleIcon = document.querySelector('#theme-toggle i');
    if (themeToggleIcon) {
        themeToggleIcon.classList.remove('fa-sun');
        themeToggleIcon.classList.add('fa-moon');
    }
}

// Disable dark mode
function disableDarkMode() {
    document.body.classList.remove('dark-mode');
    localStorage.setItem('theme', 'light');
    
    // Update theme toggle icon
    const themeToggleIcon = document.querySelector('#theme-toggle i');
    if (themeToggleIcon) {
        themeToggleIcon.classList.remove('fa-moon');
        themeToggleIcon.classList.add('fa-sun');
    }
}

// Remove favorite
function removeFavorite(productId) {
    // Get favorites from localStorage
    let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    
    // Remove product from favorites
    favorites = favorites.filter(id => id !== productId);
    
    // Save to localStorage
    localStorage.setItem('favorites', JSON.stringify(favorites));
    
    // Update favorites count
    const favoritesCount = document.querySelector('.favorites-count');
    if (favoritesCount) {
        favoritesCount.textContent = favorites.length;
    }
    
    // Show notification
    const product = products.find(p => p.id === productId);
    if (product) {
        showNotification(`${product.title} removed from favorites!`);
    }
}

// Initialize theme
function initializeTheme() {
    // Check if theme is saved in localStorage
    const savedTheme = localStorage.getItem('theme');
    
    // Apply saved theme or default to light
    if (savedTheme === 'dark') {
        enableDarkMode();
    } else {
        disableDarkMode();
    }
}