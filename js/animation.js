// Animation functionality for the e-commerce website
document.addEventListener('DOMContentLoaded', () => {
    // Add animation classes to product cards with delay
    animateProductCards();
    
    // Add hover animations to buttons
    addButtonAnimations();
    
    // Add scroll animations
    addScrollAnimations();
    
    // Initialize mobile menu toggle
    initMobileMenuToggle();
});

// Initialize mobile menu toggle functionality
function initMobileMenuToggle() {
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const mainNav = document.getElementById('main-nav');
    
    if (mobileMenuToggle && mainNav) {
        mobileMenuToggle.addEventListener('click', () => {
            mainNav.classList.toggle('active');
            
            // Change icon based on menu state
            const icon = mobileMenuToggle.querySelector('i');
            if (mainNav.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!mainNav.contains(e.target) && !mobileMenuToggle.contains(e.target) && mainNav.classList.contains('active')) {
                mainNav.classList.remove('active');
                const icon = mobileMenuToggle.querySelector('i');
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }
}

// Animate product cards with staggered delay
function animateProductCards() {
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach((card, index) => {
        // Add initial invisible class
        card.classList.add('animate-card');
        
        // Set delay based on index
        card.style.animationDelay = `${index * 0.1}s`;
    });
}

// Add hover animations to buttons
function addButtonAnimations() {
    const buttons = document.querySelectorAll('.btn, .add-to-cart, .view-details-btn');
    
    buttons.forEach(button => {
        button.addEventListener('mouseenter', () => {
            button.classList.add('pulse-animation');
        });
        
        button.addEventListener('mouseleave', () => {
            button.classList.remove('pulse-animation');
        });
    });
}

// Add scroll animations
function addScrollAnimations() {
    // Get elements to animate on scroll
    const elementsToAnimate = document.querySelectorAll('.products h2, .hero h2, .hero p, .hero .btn');
    
    // Create intersection observer
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1
    });
    
    // Observe each element
    elementsToAnimate.forEach(element => {
        observer.observe(element);
    });
}

// Add page transition effect
function addPageTransition() {
    // Create page transition overlay
    const transitionOverlay = document.createElement('div');
    transitionOverlay.classList.add('page-transition-overlay');
    document.body.appendChild(transitionOverlay);
    
    // Add event listeners to links for page transition
    // Exclude navigation menu links to ensure they remain responsive
    const links = document.querySelectorAll('.view-details-btn, a[href]:not(nav ul li a)');
    
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            // Only apply to internal links
            const href = link.getAttribute('href');
            if (href && !href.startsWith('http') && !href.startsWith('#')) {
                e.preventDefault();
                
                // Show transition overlay
                transitionOverlay.classList.add('active');
                
                // Navigate to new page after transition
                setTimeout(() => {
                    window.location.href = href;
                }, 500);
            }
        });
    });
    
    // Add specific click handlers for navigation menu items
    const navLinks = document.querySelectorAll('nav ul li a');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            // Allow default behavior for navigation links
            // This ensures they remain responsive
        });
    });
    
    // Add transition for view details buttons
    const viewDetailsButtons = document.querySelectorAll('.view-details-btn');
    viewDetailsButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Show transition overlay
            transitionOverlay.classList.add('active');
            
            // Get product ID
            const productId = button.getAttribute('data-id');
            
            // Navigate to product details page after transition
            setTimeout(() => {
                window.location.href = `product-details.html?id=${productId}`;
            }, 500);
        });
    });
}

// Add animation when product is added to cart
function animateAddToCart(button) {
    // Create a clone of the product image
    const productCard = button.closest('.product-card');
    const productImage = productCard.querySelector('.product-image');
    const cartIcon = document.querySelector('.cart-icon');
    
    // Get positions
    const imageRect = productImage.getBoundingClientRect();
    const cartRect = cartIcon.getBoundingClientRect();
    
    // Create flying image
    const flyingImage = document.createElement('img');
    flyingImage.src = productImage.src;
    flyingImage.classList.add('flying-image');
    flyingImage.style.position = 'fixed';
    flyingImage.style.top = `${imageRect.top}px`;
    flyingImage.style.left = `${imageRect.left}px`;
    flyingImage.style.width = `${imageRect.width}px`;
    flyingImage.style.height = `${imageRect.height}px`;
    flyingImage.style.objectFit = 'cover';
    flyingImage.style.zIndex = '1000';
    flyingImage.style.borderRadius = '5px';
    flyingImage.style.transition = 'all 0.8s ease-in-out';
    
    // Add to body
    document.body.appendChild(flyingImage);
    
    // Trigger animation
    setTimeout(() => {
        flyingImage.style.top = `${cartRect.top}px`;
        flyingImage.style.left = `${cartRect.left}px`;
        flyingImage.style.width = '30px';
        flyingImage.style.height = '30px';
        flyingImage.style.opacity = '0.5';
        
        // Remove flying image after animation
        setTimeout(() => {
            flyingImage.remove();
            
            // Animate cart icon
            cartIcon.classList.add('cart-bounce');
            setTimeout(() => {
                cartIcon.classList.remove('cart-bounce');
            }, 300);
        }, 800);
    }, 10);
}