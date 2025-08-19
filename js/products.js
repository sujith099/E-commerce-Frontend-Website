// Product data for the e-commerce website
const products = [
    {
        id: 1,
        title: "Wireless Bluetooth Headphones",
        price: 79.99,
        description: "High-quality wireless headphones with noise cancellation and 30-hour battery life. Perfect for music lovers and professionals.",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80",
        category: "Electronics"
    },
    {
        id: 2,
        title: "Smart Fitness Watch",
        price: 199.99,
        description: "Track your fitness goals with this advanced smartwatch featuring heart rate monitoring, GPS, and 7-day battery life.",
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80",
        category: "Electronics"
    },
    {
        id: 3,
        title: "Premium Coffee Maker",
        price: 149.99,
        description: "Brew the perfect cup of coffee every morning with this programmable coffee maker featuring a built-in grinder.",
        image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80",
        category: "Home"
    },
    {
        id: 4,
        title: "Organic Cotton T-Shirt",
        price: 29.99,
        description: "Stay comfortable and eco-friendly with our 100% organic cotton t-shirt. Available in multiple colors and sizes.",
        image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80",
        category: "Clothing"
    },
    {
        id: 5,
        title: "Professional DSLR Camera",
        price: 899.99,
        description: "Capture stunning photos with our professional DSLR camera. Includes 24.1MP sensor and 4K video recording.",
        image: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80",
        category: "Electronics"
    },
    {
        id: 6,
        title: "Stainless Steel Water Bottle",
        price: 24.99,
        description: "Stay hydrated with our insulated stainless steel water bottle. Keeps drinks cold for 24 hours or hot for 12 hours.",
        image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80",
        category: "Accessories"
    },
    {
        id: 7,
        title: "Handcrafted Ceramic Mug",
        price: 19.99,
        description: "Enjoy your morning coffee in our beautiful handcrafted ceramic mug. Each piece is unique and made by local artisans.",
        image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80",
        category: "Home"
    },
    {
        id: 8,
        title: "Yoga Mat Pro",
        price: 59.99,
        description: "Non-slip yoga mat made from eco-friendly materials. Perfect for yoga, pilates, and other floor exercises.",
        image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80",
        category: "Sports"
    }
];

// Wishlist functionality
class Wishlist {
    constructor() {
        this.items = JSON.parse(localStorage.getItem('wishlist') || '[]');
        this.updateWishlistCount();
    }

    isInWishlist(productId) {
        return this.items.some(item => item.id === productId);
    }

    addToWishlist(product) {
        if (!this.isInWishlist(product.id)) {
            this.items.push(product);
            this.saveToStorage();
            this.updateWishlistCount();
            return true;
        }
        return false;
    }

    removeFromWishlist(productId) {
        const initialLength = this.items.length;
        this.items = this.items.filter(item => item.id !== productId);
        if (this.items.length < initialLength) {
            this.saveToStorage();
            this.updateWishlistCount();
            return true;
        }
        return false;
    }

    toggleWishlist(product) {
        if (this.isInWishlist(product.id)) {
            return this.removeFromWishlist(product.id);
        } else {
            return this.addToWishlist(product);
        }
    }

    getWishlistItems() {
        return this.items;
    }

    saveToStorage() {
        localStorage.setItem('wishlist', JSON.stringify(this.items));
    }

    updateWishlistCount() {
        const countElement = document.querySelector('.favorites-count');
        if (countElement) {
            countElement.textContent = this.items.length;
        }
    }
}

// Cart functionality
class Cart {
    constructor() {
        this.items = JSON.parse(localStorage.getItem('cart') || '[]');
        this.updateCartDisplay();
    }

    addToCart(product, quantity = 1) {
        const existingItem = this.items.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({ ...product, quantity });
        }
        
        this.saveToStorage();
        this.updateCartDisplay();
    }

    removeFromCart(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveToStorage();
        this.updateCartDisplay();
    }

    updateQuantity(productId, quantity) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            if (quantity <= 0) {
                this.removeFromCart(productId);
            } else {
                item.quantity = quantity;
                this.saveToStorage();
                this.updateCartDisplay();
            }
        }
    }

    getCartItems() {
        return this.items;
    }

    getTotalPrice() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    getItemCount() {
        return this.items.reduce((count, item) => count + item.quantity, 0);
    }

    clearCart() {
        this.items = [];
        this.saveToStorage();
        this.updateCartDisplay();
    }

    saveToStorage() {
        localStorage.setItem('cart', JSON.stringify(this.items));
    }

    updateCartDisplay() {
        // Update cart count
        const cartCountElement = document.querySelector('.cart-count');
        if (cartCountElement) {
            cartCountElement.textContent = this.getItemCount();
        }

        // Update cart items display
        const cartItemsContainer = document.getElementById('cart-items');
        if (cartItemsContainer) {
            if (this.items.length === 0) {
                cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
            } else {
                cartItemsContainer.innerHTML = this.items.map(item => `
                    <div class="cart-item" data-id="${item.id}">
                        <img src="${item.image}" alt="${item.title}" class="cart-item-image">
                        <div class="cart-item-details">
                            <h4 class="cart-item-title">${item.title}</h4>
                            <p class="cart-item-price">$${item.price.toFixed(2)}</p>
                            <div class="cart-item-quantity">
                                <button class="quantity-decrease" data-id="${item.id}">-</button>
                                <span class="quantity">${item.quantity}</span>
                                <button class="quantity-increase" data-id="${item.id}">+</button>
                            </div>
                        </div>
                        <button class="remove-from-cart" data-id="${item.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                `).join('');
            }
        }

        // Update total price
        const totalPriceElement = document.getElementById('cart-total-price');
        if (totalPriceElement) {
            totalPriceElement.textContent = `$${this.getTotalPrice().toFixed(2)}`;
        }
    }
}