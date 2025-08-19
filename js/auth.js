// Authentication System JavaScript
// Handles sign-in and sign-up functionality with validation and error handling

document.addEventListener('DOMContentLoaded', () => {
    initializeAuth();
});

function initializeAuth() {
    const currentPage = window.location.pathname.split('/').pop();
    
    if (currentPage === 'signup.html') {
        initializeSignUp();
    } else if (currentPage === 'signin.html') {
        initializeSignIn();
    }
    
    // Initialize theme functionality for auth pages
    initializeAuthTheme();
}

// Sign-up functionality
function initializeSignUp() {
    const form = document.getElementById('signup-form');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirm-password');
    const submitBtn = document.getElementById('submit-btn');
    
    // Real-time validation
    emailInput.addEventListener('input', () => validateEmail(emailInput));
    emailInput.addEventListener('blur', () => validateEmail(emailInput));
    
    passwordInput.addEventListener('input', () => {
        validatePassword(passwordInput);
        checkPasswordStrength(passwordInput.value);
        if (confirmPasswordInput.value) {
            validatePasswordMatch(passwordInput, confirmPasswordInput);
        }
    });
    
    confirmPasswordInput.addEventListener('input', () => {
        validatePasswordMatch(passwordInput, confirmPasswordInput);
    });
    
    // Form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        handleSignUp(form);
    });
}

// Sign-in functionality
function initializeSignIn() {
    const form = document.getElementById('signin-form');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    
    // Real-time validation
    emailInput.addEventListener('input', () => validateEmail(emailInput));
    emailInput.addEventListener('blur', () => validateEmail(emailInput));
    
    passwordInput.addEventListener('input', () => validatePassword(passwordInput));
    
    // Form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        handleSignIn(form);
    });
}

// Email validation
function validateEmail(emailInput) {
    const email = emailInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const errorElement = document.getElementById('email-error');
    
    if (!email) {
        showFieldError(emailInput, errorElement, 'Email is required');
        return false;
    }
    
    if (!emailRegex.test(email)) {
        showFieldError(emailInput, errorElement, 'Please enter a valid email address');
        return false;
    }
    
    showFieldSuccess(emailInput, errorElement);
    return true;
}

// Password validation
function validatePassword(passwordInput) {
    const password = passwordInput.value;
    const errorElement = document.getElementById('password-error');
    
    if (!password) {
        showFieldError(passwordInput, errorElement, 'Password is required');
        return false;
    }
    
    if (password.length < 8) {
        showFieldError(passwordInput, errorElement, 'Password must be at least 8 characters long');
        return false;
    }
    
    showFieldSuccess(passwordInput, errorElement);
    return true;
}

// Password confirmation validation
function validatePasswordMatch(passwordInput, confirmPasswordInput) {
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;
    const errorElement = document.getElementById('confirm-password-error');
    
    if (!confirmPassword) {
        showFieldError(confirmPasswordInput, errorElement, 'Please confirm your password');
        return false;
    }
    
    if (password !== confirmPassword) {
        showFieldError(confirmPasswordInput, errorElement, 'Passwords do not match');
        return false;
    }
    
    showFieldSuccess(confirmPasswordInput, errorElement);
    return true;
}

// Password strength checker
function checkPasswordStrength(password) {
    const strengthContainer = document.getElementById('password-strength');
    const strengthFill = document.getElementById('strength-fill');
    const strengthText = document.getElementById('strength-text');
    
    if (!password) {
        strengthContainer.classList.remove('show');
        return;
    }
    
    strengthContainer.classList.add('show');
    
    let score = 0;
    let feedback = [];
    
    // Length check
    if (password.length >= 8) score += 1;
    else feedback.push('at least 8 characters');
    
    // Lowercase check
    if (/[a-z]/.test(password)) score += 1;
    else feedback.push('lowercase letter');
    
    // Uppercase check
    if (/[A-Z]/.test(password)) score += 1;
    else feedback.push('uppercase letter');
    
    // Number check
    if (/\d/.test(password)) score += 1;
    else feedback.push('number');
    
    // Special character check
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score += 1;
    else feedback.push('special character');
    
    // Update strength indicator
    strengthFill.className = 'strength-fill';
    
    if (score <= 2) {
        strengthFill.classList.add('weak');
        strengthText.textContent = 'Weak password';
        if (feedback.length > 0) {
            strengthText.textContent += ` - Add: ${feedback.slice(0, 2).join(', ')}`;
        }
    } else if (score === 3) {
        strengthFill.classList.add('fair');
        strengthText.textContent = 'Fair password';
        if (feedback.length > 0) {
            strengthText.textContent += ` - Add: ${feedback[0]}`;
        }
    } else if (score === 4) {
        strengthFill.classList.add('good');
        strengthText.textContent = 'Good password';
        if (feedback.length > 0) {
            strengthText.textContent += ` - Add: ${feedback[0]}`;
        }
    } else {
        strengthFill.classList.add('strong');
        strengthText.textContent = 'Strong password';
    }
}

// Show field error
function showFieldError(input, errorElement, message) {
    input.classList.remove('success');
    input.classList.add('error');
    errorElement.textContent = message;
    errorElement.classList.add('show');
}

// Show field success
function showFieldSuccess(input, errorElement) {
    input.classList.remove('error');
    input.classList.add('success');
    errorElement.classList.remove('show');
}

// Handle sign-up form submission
function handleSignUp(form) {
    const formData = new FormData(form);
    const email = formData.get('email').trim();
    const password = formData.get('password');
    const confirmPassword = formData.get('confirm-password');
    
    // Validate all fields
    const emailValid = validateEmail(document.getElementById('email'));
    const passwordValid = validatePassword(document.getElementById('password'));
    const passwordMatchValid = validatePasswordMatch(
        document.getElementById('password'),
        document.getElementById('confirm-password')
    );
    
    if (!emailValid || !passwordValid || !passwordMatchValid) {
        showNotification('Please fix the errors above', 'error');
        return;
    }
    
    // Check if email already exists (simulate)
    const existingUsers = JSON.parse(localStorage.getItem('shopease_users') || '[]');
    const emailExists = existingUsers.some(user => user.email === email);
    
    if (emailExists) {
        showFieldError(
            document.getElementById('email'),
            document.getElementById('email-error'),
            'An account with this email already exists'
        );
        showNotification('Email already registered', 'error');
        return;
    }
    
    // Disable submit button during processing
    const submitBtn = document.getElementById('submit-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating Account...';
    
    // Simulate API call
    setTimeout(() => {
        try {
            // Create new user
            const newUser = {
                id: Date.now().toString(),
                email: email,
                password: hashPassword(password), // In real app, hash on server
                createdAt: new Date().toISOString(),
                isActive: true
            };
            
            // Save to localStorage (simulate database)
            existingUsers.push(newUser);
            localStorage.setItem('shopease_users', JSON.stringify(existingUsers));
            
            // Set current user session
            const userSession = {
                id: newUser.id,
                email: newUser.email,
                loginTime: new Date().toISOString()
            };
            localStorage.setItem('shopease_current_user', JSON.stringify(userSession));
            
            showNotification('Account created successfully! Redirecting...', 'success');
            
            // Redirect to home page
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
            
        } catch (error) {
            console.error('Sign-up error:', error);
            showNotification('An error occurred. Please try again.', 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Create Account';
        }
    }, 1500);
}

// Handle sign-in form submission
function handleSignIn(form) {
    const formData = new FormData(form);
    const email = formData.get('email').trim();
    const password = formData.get('password');
    const rememberMe = formData.get('remember-me');
    
    // Validate fields
    const emailValid = validateEmail(document.getElementById('email'));
    const passwordValid = validatePassword(document.getElementById('password'));
    
    if (!emailValid || !passwordValid) {
        showNotification('Please fix the errors above', 'error');
        return;
    }
    
    // Disable submit button during processing
    const submitBtn = document.getElementById('submit-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Signing In...';
    
    // Simulate API call
    setTimeout(() => {
        try {
            // Check credentials
            const existingUsers = JSON.parse(localStorage.getItem('shopease_users') || '[]');
            const user = existingUsers.find(u => u.email === email);
            
            if (!user) {
                showFieldError(
                    document.getElementById('email'),
                    document.getElementById('email-error'),
                    'No account found with this email'
                );
                showNotification('Invalid email or password', 'error');
                return;
            }
            
            if (!verifyPassword(password, user.password)) {
                showFieldError(
                    document.getElementById('password'),
                    document.getElementById('password-error'),
                    'Incorrect password'
                );
                showNotification('Invalid email or password', 'error');
                return;
            }
            
            // Set current user session
            const userSession = {
                id: user.id,
                email: user.email,
                loginTime: new Date().toISOString(),
                rememberMe: !!rememberMe
            };
            
            if (rememberMe) {
                localStorage.setItem('shopease_current_user', JSON.stringify(userSession));
            } else {
                sessionStorage.setItem('shopease_current_user', JSON.stringify(userSession));
            }
            
            showNotification('Sign in successful! Redirecting...', 'success');
            
            // Redirect to home page
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
            
        } catch (error) {
            console.error('Sign-in error:', error);
            showNotification('An error occurred. Please try again.', 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Sign In';
        }
    }, 1500);
}

// Simple password hashing (for demo purposes - use proper hashing in production)
function hashPassword(password) {
    // This is a simple hash for demo purposes
    // In production, use proper server-side hashing like bcrypt
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString();
}

// Verify password against hash
function verifyPassword(password, hash) {
    return hashPassword(password) === hash;
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 4000);
}

// Initialize theme for auth pages
function initializeAuthTheme() {
    // Check for saved theme preference
    const savedTheme = localStorage.getItem('shopease_theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }
}

// Utility function to get current user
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

// Utility function to logout user
function logoutUser() {
    sessionStorage.removeItem('shopease_current_user');
    localStorage.removeItem('shopease_current_user');
    window.location.href = 'signin.html';
}

// Export functions for use in other scripts
if (typeof window !== 'undefined') {
    window.authUtils = {
        getCurrentUser,
        logoutUser,
        showNotification
    };
}