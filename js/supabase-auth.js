// Supabase Authentication System
// Integrates with Supabase Auth for secure authentication

document.addEventListener('DOMContentLoaded', () => {
    initializeSupabaseAuth();
});

function initializeSupabaseAuth() {
    const currentPage = window.location.pathname.split('/').pop();
    
    if (currentPage === 'signup.html') {
        initializeSignUp();
    } else if (currentPage === 'signin.html') {
        initializeSignIn();
    }
    
    // Initialize theme functionality for auth pages
    initializeAuthTheme();
    
    // Check authentication state
    checkAuthState();
}

// Check current authentication state
async function checkAuthState() {
    try {
        const user = await supabaseHelpers.getCurrentUser();
        if (user) {
            // User is authenticated, update UI accordingly
            console.log('User is authenticated:', user.email);
        }
    } catch (error) {
        console.error('Error checking auth state:', error);
    }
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
        handleSupabaseSignUp(form);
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
        handleSupabaseSignIn(form);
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

// Handle Supabase sign-up
async function handleSupabaseSignUp(form) {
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
    
    // Disable submit button during processing
    const submitBtn = document.getElementById('submit-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating Account...';
    
    try {
        // Sign up with Supabase
        const { data, error } = await supabaseHelpers.signUp(email, password, {
            full_name: email.split('@')[0] // Use email prefix as default name
        });
        
        if (error) {
            console.error('Supabase sign-up error:', error);
            
            // Handle specific Supabase errors
            if (error.message.includes('already registered')) {
                showFieldError(
                    document.getElementById('email'),
                    document.getElementById('email-error'),
                    'An account with this email already exists'
                );
                showNotification('Email already registered', 'error');
            } else if (error.message.includes('Password')) {
                showFieldError(
                    document.getElementById('password'),
                    document.getElementById('password-error'),
                    error.message
                );
                showNotification('Password requirements not met', 'error');
            } else {
                showNotification(error.message || 'Sign-up failed. Please try again.', 'error');
            }
            return;
        }
        
        if (data.user) {
            showNotification('Account created successfully! Please check your email to confirm your account.', 'success');
            
            // Redirect to sign-in page after successful registration
            setTimeout(() => {
                window.location.href = 'signin.html';
            }, 3000);
        }
        
    } catch (error) {
        console.error('Unexpected sign-up error:', error);
        showNotification('An unexpected error occurred. Please try again.', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Account';
    }
}

// Handle Supabase sign-in
async function handleSupabaseSignIn(form) {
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
    
    try {
        // Sign in with Supabase
        const { data, error } = await supabaseHelpers.signIn(email, password);
        
        if (error) {
            console.error('Supabase sign-in error:', error);
            
            // Handle specific Supabase errors
            if (error.message.includes('Invalid login credentials')) {
                showFieldError(
                    document.getElementById('email'),
                    document.getElementById('email-error'),
                    'Invalid email or password'
                );
                showNotification('Invalid email or password', 'error');
            } else if (error.message.includes('Email not confirmed')) {
                showNotification('Please check your email and confirm your account before signing in.', 'error');
            } else {
                showNotification(error.message || 'Sign-in failed. Please try again.', 'error');
            }
            return;
        }
        
        if (data.user) {
            // Store remember me preference
            if (rememberMe) {
                localStorage.setItem('shopease_remember_me', 'true');
            } else {
                localStorage.removeItem('shopease_remember_me');
            }
            
            showNotification('Sign in successful! Redirecting...', 'success');
            
            // Redirect to home page
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
        }
        
    } catch (error) {
        console.error('Unexpected sign-in error:', error);
        showNotification('An unexpected error occurred. Please try again.', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Sign In';
    }
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 5000);
}

// Initialize theme for auth pages
function initializeAuthTheme() {
    // Check for saved theme preference
    const savedTheme = localStorage.getItem('shopease_theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }
}

// Utility function to get current user (Supabase version)
async function getCurrentUser() {
    try {
        return await supabaseHelpers.getCurrentUser();
    } catch (error) {
        console.error('Error getting current user:', error);
        return null;
    }
}

// Utility function to logout user (Supabase version)
async function logoutUser() {
    try {
        const { error } = await supabaseHelpers.signOut();
        if (error) {
            console.error('Logout error:', error);
            showNotification('Error signing out', 'error');
        } else {
            localStorage.removeItem('shopease_remember_me');
            window.location.href = 'signin.html';
        }
    } catch (error) {
        console.error('Unexpected logout error:', error);
        showNotification('Error signing out', 'error');
    }
}

// Export functions for use in other scripts
if (typeof window !== 'undefined') {
    window.supabaseAuthUtils = {
        getCurrentUser,
        logoutUser,
        showNotification,
        checkAuthState
    };
}