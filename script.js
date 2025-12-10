// Main App Controller
class AppController {
    constructor() {
        this.currentUser = null;
        this.userData = null;
        this.currentPage = 'home';
        this.currentProduct = null;
        this.currentRating = 0;
        this.selectedPhoto = null;
        this.selectedCategory = 'all';
        this.pageHistory = [];
        this.slideInterval = null;
        this.searchTimeout = null;
        this.isLoginMode = true; // Default to login mode
        this.init();
    }

    init() {
        this.checkAuth();
        if (this.currentUser) {
            this.showApp();
        } else {
            this.showAuth();
        }
        this.bindEvents();
    }

    checkAuth() {
        const users = JSON.parse(localStorage.getItem('xTryUsers')) || {};
        const loggedInUser = localStorage.getItem('xTryLoggedInUser');

        if (loggedInUser && users[loggedInUser]) {
            this.currentUser = loggedInUser;
            this.userData = users[loggedInUser];

            // Initialize missing fields with default values
            this.initializeUserData();
        }
    }

    initializeUserData() {
        if (!this.userData) return;

        // Set default values for missing fields
        const defaultUserData = {
            name: '',
            email: '',
            phone: '',
            password: '',
            dob: '',
            gender: '',
            avatar: this.userData.name ?
                this.userData.name.split(' ').map(n => n[0]).join('').toUpperCase() :
                'U',
            profilePhoto: null,
            recentTryOns: []
        };

        // Merge user data with defaults
        this.userData = { ...defaultUserData, ...this.userData };

        // Update stored data
        this.saveData();
    }

    showAuth() {
        document.getElementById('authContainer').style.display = 'block';
        document.getElementById('app').style.display = 'none';
        this.renderAuthPage();
    }

    showApp() {
        document.getElementById('authContainer').style.display = 'none';
        document.getElementById('app').style.display = 'flex';
        this.switchPage('home');
        this.updateBackButton();
    }

    renderAuthPage() {
        const authContainer = document.getElementById('authContainer');
        authContainer.innerHTML = `
            <div class="auth-header">
                <h1 class="auth-title">XTry</h1>
                <p class="auth-subtitle">Get Started now</p>
                <p class="auth-subtitle">Create an account or log in to explore about our app</p>
            </div>
            
            <div class="auth-tabs">
                <button class="auth-tab ${this.isLoginMode ? 'active' : ''}" id="loginTab">
                    Log In
                </button>
                <button class="auth-tab ${!this.isLoginMode ? 'active' : ''}" id="signupTab">
                    Sign Up
                </button>
            </div>
            
            <form id="authForm" class="auth-form">
                ${!this.isLoginMode ? `
                    <div class="auth-input-group">
                        <label class="auth-label">Full name</label>
                        <input type="text" class="auth-input" id="fullName" placeholder="Enter your full name" required>
                        <div class="auth-error" id="fullNameError">Please enter your full name</div>
                    </div>
                    
                    <div class="auth-input-group">
                        <label class="auth-label">Phone no.</label>
                        <input type="tel" class="auth-input" id="phone" placeholder="Enter your phone number" required>
                        <div class="auth-error" id="phoneError">Please enter a valid phone number</div>
                    </div>
                ` : ''}
                
                <div class="auth-input-group">
                    <label class="auth-label">Email</label>
                    <input type="email" class="auth-input" id="email" placeholder="Enter your email" required>
                    <div class="auth-error" id="emailError">Please enter a valid email address</div>
                </div>
                
                <div class="auth-input-group">
                    <label class="auth-label">Password</label>
                    <div class="password-container">
                        <input type="password" class="auth-input" id="password" placeholder="Enter your password" required>
                        <button type="button" class="password-toggle" id="passwordToggle">
                            <i class="fas fa-eye"></i>
                        </button>
                    </div>
                    <div class="auth-error" id="passwordError">${this.isLoginMode ? 'Invalid password' : 'Password must be at least 6 characters'}</div>
                    ${!this.isLoginMode ? `
                        <div class="password-strength" id="passwordStrength"></div>
                    ` : ''}
                </div>
                
                ${this.isLoginMode ? `
                    <div class="remember-forgot">
                        <label class="remember-me">
                            <input type="checkbox" id="rememberMe">
                            <span>Remember me</span>
                        </label>
                        <a href="#" class="forgot-password" id="forgotPassword">Forgot Password ?</a>
                    </div>
                ` : `
                    <div class="remember-me">
                        <input type="checkbox" id="agreeTerms" required>
                        <span>I agree with Terms of Service and Privacy Policy</span>
                    </div>
                    <div class="auth-error" id="termsError">You must agree to the terms</div>
                `}
                
                <button type="submit" class="btn-primary" id="authSubmit">
                    ${this.isLoginMode ? 'Log In' : 'Register'}
                </button>
            </form>
            
            ${this.isLoginMode ? `
                <div class="auth-divider">
                    <span>Or</span>
                </div>
                
                <div class="social-auth">
                    <button type="button" class="social-btn google">
                        <i class="fab fa-google"></i>
                        Continue with Google
                    </button>
                    <button type="button" class="social-btn facebook">
                        <i class="fab fa-facebook"></i>
                        Continue with Facebook
                    </button>
                </div>
            ` : ''}
            
            <div class="auth-footer">
                ${this.isLoginMode ?
                "Don't have an account? " :
                "Already have an account? "
            }
                <a href="#" id="switchAuthMode">
                    ${this.isLoginMode ? 'Sign Up' : 'Log In'}
                </a>
            </div>
        `;

        this.bindAuthEvents();
    }

    bindAuthEvents() {
        // Tabs
        document.getElementById('loginTab').addEventListener('click', () => {
            this.isLoginMode = true;
            this.renderAuthPage();
        });

        document.getElementById('signupTab').addEventListener('click', () => {
            this.isLoginMode = false;
            this.renderAuthPage();
        });

        // Switch mode link
        document.getElementById('switchAuthMode').addEventListener('click', (e) => {
            e.preventDefault();
            this.isLoginMode = !this.isLoginMode;
            this.renderAuthPage();
        });

        // Password toggle
        const passwordToggle = document.getElementById('passwordToggle');
        if (passwordToggle) {
            passwordToggle.addEventListener('click', () => {
                const passwordInput = document.getElementById('password');
                const icon = passwordToggle.querySelector('i');
                if (passwordInput.type === 'password') {
                    passwordInput.type = 'text';
                    icon.classList.remove('fa-eye');
                    icon.classList.add('fa-eye-slash');
                } else {
                    passwordInput.type = 'password';
                    icon.classList.remove('fa-eye-slash');
                    icon.classList.add('fa-eye');
                }
            });
        }

        // Password strength check for signup
        const passwordInput = document.getElementById('password');
        if (passwordInput && !this.isLoginMode) {
            passwordInput.addEventListener('input', (e) => {
                this.checkPasswordStrength(e.target.value);
            });
        }

        // Form submission
        document.getElementById('authForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAuthSubmit();
        });

        // Social buttons
        document.querySelectorAll('.social-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                alert('Social login will be implemented in a future update!');
            });
        });

        // Forgot password
        const forgotPassword = document.getElementById('forgotPassword');
        if (forgotPassword) {
            forgotPassword.addEventListener('click', (e) => {
                e.preventDefault();
                alert('Please contact support at support@xtry.com to reset your password.');
            });
        }
    }

    checkPasswordStrength(password) {
        const strengthElement = document.getElementById('passwordStrength');
        if (!strengthElement) return;

        let strength = '';
        let strengthClass = '';

        if (password.length === 0) {
            strength = '';
            strengthClass = '';
        } else if (password.length < 6) {
            strength = 'Weak - must be at least 6 characters';
            strengthClass = 'weak';
        } else if (password.length < 8) {
            strength = 'Fair';
            strengthClass = 'medium';
        } else if (password.length < 10) {
            strength = 'Good';
            strengthClass = 'medium';
        } else {
            strength = 'Strong';
            strengthClass = 'strong';
        }

        strengthElement.textContent = strength;
        strengthElement.className = `password-strength ${strengthClass}`;
    }

    handleAuthSubmit() {
        // Clear previous errors
        document.querySelectorAll('.auth-error').forEach(error => {
            error.classList.remove('show');
        });

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim();

        if (this.isLoginMode) {
            this.handleLogin(email, password);
        } else {
            const fullName = document.getElementById('fullName').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const agreeTerms = document.getElementById('agreeTerms').checked;
            this.handleSignup(email, password, fullName, phone, agreeTerms);
        }
    }

    handleLogin(email, password) {
        const users = JSON.parse(localStorage.getItem('xTryUsers')) || {};

        if (!users[email]) {
            document.getElementById('emailError').textContent = 'Account not found';
            document.getElementById('emailError').classList.add('show');
            return;
        }

        if (users[email].password !== password) {
            document.getElementById('passwordError').textContent = 'Incorrect password';
            document.getElementById('passwordError').classList.add('show');
            return;
        }

        // Set as logged in user
        this.currentUser = email;
        this.userData = users[email];
        localStorage.setItem('xTryLoggedInUser', email);

        // Initialize user data if needed
        this.initializeUserData();

        // Show success message
        this.showToast('Login successful!');

        // Show app
        this.showApp();
    }

    handleSignup(email, password, fullName, phone, agreeTerms) {
        // Validate inputs
        let hasError = false;

        if (!fullName) {
            document.getElementById('fullNameError').classList.add('show');
            hasError = true;
        }

        if (!phone) {
            document.getElementById('phoneError').classList.add('show');
            hasError = true;
        }

        if (!email || !email.includes('@')) {
            document.getElementById('emailError').classList.add('show');
            hasError = true;
        }

        if (!password || password.length < 6) {
            document.getElementById('passwordError').classList.add('show');
            hasError = true;
        }

        if (!agreeTerms) {
            document.getElementById('termsError').classList.add('show');
            hasError = true;
        }

        if (hasError) return;

        // Check if user already exists
        const users = JSON.parse(localStorage.getItem('xTryUsers')) || {};

        if (users[email]) {
            document.getElementById('emailError').textContent = 'Email already registered';
            document.getElementById('emailError').classList.add('show');
            return;
        }

        // Create user data with empty optional fields
        const userData = {
            name: fullName,
            email: email,
            phone: phone,
            password: password,
            dob: '', // Empty by default
            gender: '', // Empty by default
            avatar: fullName.split(' ').map(n => n[0]).join('').toUpperCase(),
            profilePhoto: null,
            recentTryOns: []
        };

        // Save user
        users[email] = userData;
        localStorage.setItem('xTryUsers', JSON.stringify(users));

        // Set as logged in user
        this.currentUser = email;
        this.userData = userData;
        localStorage.setItem('xTryLoggedInUser', email);

        // Show success message
        this.showToast('Account created successfully!');

        // Show app
        this.showApp();
    }

    logout() {
        localStorage.removeItem('xTryLoggedInUser');
        this.currentUser = null;
        this.userData = null;
        this.showToast('Logged out successfully');
        this.showAuth();
    }

    showToast(message) {
        // Remove existing toast
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
        }

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        document.body.appendChild(toast);

        // Remove toast after animation
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 3000);
    }

    // Rest of your existing methods...

    saveData() {
        if (!this.currentUser) return;

        const users = JSON.parse(localStorage.getItem('xTryUsers')) || {};
        users[this.currentUser] = this.userData;
        localStorage.setItem('xTryUsers', JSON.stringify(users));
    }

    loadData() {
        // Load default data structure
        // Updated data structure with all products - CORRECTED NAMES
        const products = [
            // Sunglasses (9 products)
            {
                id: 1,
                name: "Sunglass 1",
                category: "sunglass",
                rating: 4.9,
                reviews: 203,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Stylish sunglass with UV400 protection and lightweight frame for all-day comfort.",
                images: ['sunglass1_1.jpg', 'sunglass1_2.jpg', 'sunglass1_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/sunglass1",
                price: "$49.99"
            },
            {
                id: 2,
                name: "Sunglass 2",
                category: "sunglass",
                rating: 4.7,
                reviews: 189,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Premium polarized lenses with anti-reflective coating and durable frame.",
                images: ['sunglass2_1.jpg', 'sunglass2_2.jpg', 'sunglass2_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/sunglass2",
                price: "$59.99"
            },
            {
                id: 3,
                name: "Sunglass 3",
                category: "sunglass",
                rating: 4.8,
                reviews: 156,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Classic design with gradient lenses and metal frame for timeless elegance.",
                images: ['sunglass3_1.jpg', 'sunglass3_2.jpg', 'sunglass3_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/sunglass3",
                price: "$54.99"
            },
            {
                id: 4,
                name: "Sunglass 4",
                category: "sunglass",
                rating: 4.6,
                reviews: 134,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Sport sunglasses with shatterproof lenses and rubber nose pads.",
                images: ['sunglass4_1.jpg', 'sunglass4_2.jpg', 'sunglass4_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/sunglass4",
                price: "$69.99"
            },
            {
                id: 5,
                name: "Sunglass 5",
                category: "sunglass",
                rating: 4.9,
                reviews: 210,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Aviator style with blue light filtering and comfortable fit.",
                images: ['sunglass5_1.jpg', 'sunglass5_2.jpg', 'sunglass5_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/sunglass5",
                price: "$74.99"
            },
            {
                id: 6,
                name: "Sunglass 6",
                category: "sunglass",
                rating: 4.5,
                reviews: 98,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Modern rectangle design with thin metal frame and UV protection.",
                images: ['sunglass6_1.jpg', 'sunglass6_2.jpg', 'sunglass6_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/sunglass6",
                price: "$44.99"
            },
            {
                id: 7,
                name: "Sunglass 7",
                category: "sunglass",
                rating: 4.7,
                reviews: 145,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Wayfarer style with acetate frame and polarized lenses.",
                images: ['sunglass7_1.jpg', 'sunglass7_2.jpg', 'sunglass7_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/sunglass7",
                price: "$64.99"
            },
            {
                id: 8,
                name: "Sunglass 8",
                category: "sunglass",
                rating: 4.4,
                reviews: 112,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Round retro sunglasses with vintage-inspired design.",
                images: ['sunglass8_1.jpg', 'sunglass8_2.jpg', 'sunglass8_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/sunglass8",
                price: "$39.99"
            },
            {
                id: 9,
                name: "Sunglass 9",
                category: "sunglass",
                rating: 4.6,
                reviews: 178,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Cat eye sunglasses with crystal embellishments and stylish design.",
                images: ['sunglass9_1.jpg', 'sunglass9_2.jpg', 'sunglass9_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/sunglass9",
                price: "$79.99"
            },
            // Necklaces (6 products)
            {
                id: 10,
                name: "Necklace 1",
                category: "necklace",
                rating: 4.7,
                reviews: 89,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Elegant 14K gold chain necklace with fine craftsmanship and secure clasp.",
                images: ['necklace1_1.jpg', 'necklace1_2.jpg', 'necklace1_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/necklace1",
                price: "$79.99"
            },
            {
                id: 11,
                name: "Necklace 2",
                category: "necklace",
                rating: 4.6,
                reviews: 78,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Classic pearl necklace with gold clasp, perfect for formal occasions.",
                images: ['necklace2_1.jpg', 'necklace2_2.jpg', 'necklace2_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/necklace2",
                price: "$149.99"
            },
            {
                id: 12,
                name: "Necklace 3",
                category: "necklace",
                rating: 4.8,
                reviews: 112,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Stunning diamond pendant on sterling silver chain, ethically sourced.",
                images: ['necklace3_1.jpg', 'necklace3_2.jpg', 'necklace3_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/necklace3",
                price: "$199.99"
            },
            {
                id: 13,
                name: "Necklace 4",
                category: "necklace",
                rating: 4.4,
                reviews: 67,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Modern silver choker necklace with adjustable length and minimalist design.",
                images: ['necklace4_1.jpg', 'necklace4_2.jpg', 'necklace4_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/necklace4",
                price: "$59.99"
            },
            {
                id: 14,
                name: "Necklace 5",
                category: "necklace",
                rating: 4.5,
                reviews: 91,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Sparkling crystal necklace with Swarovski elements and rhodium plating.",
                images: ['necklace5_1.jpg', 'necklace5_2.jpg', 'necklace5_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/necklace5",
                price: "$89.99"
            },
            {
                id: 15,
                name: "Necklace 6",
                category: "necklace",
                rating: 4.7,
                reviews: 103,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Three-piece layered necklace set with different lengths for trendy look.",
                images: ['necklace6_1.jpg', 'necklace6_2.jpg', 'necklace6_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/necklace6",
                price: "$129.99"
            },
            // Earrings (5 products)
            {
                id: 16,
                name: "Earring 1",
                category: "earring",
                rating: 4.8,
                reviews: 145,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Beautiful diamond earrings with sterling silver setting and secure backs.",
                images: ['earring1_1.jpg', 'earring1_2.jpg', 'earring1_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/earring1",
                price: "$129.99"
            },
            {
                id: 17,
                name: "Earring 2",
                category: "earring",
                rating: 4.6,
                reviews: 87,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Classic gold hoop earrings in various sizes, hypoallergenic and lightweight.",
                images: ['earring2_1.jpg', 'earring2_2.jpg', 'earring2_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/earring2",
                price: "$69.99"
            },
            {
                id: 18,
                name: "Earring 3",
                category: "earring",
                rating: 4.7,
                reviews: 76,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Timeless pearl stud earrings with 14K gold posts, perfect for everyday wear.",
                images: ['earring3_1.jpg', 'earring3_2.jpg', 'earring3_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/earring3",
                price: "$89.99"
            },
            {
                id: 19,
                name: "Earring 4",
                category: "earring",
                rating: 4.5,
                reviews: 94,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Elegant crystal drop earrings that catch the light beautifully.",
                images: ['earring4_1.jpg', 'earring4_2.jpg', 'earring4_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/earring4",
                price: "$74.99"
            },
            {
                id: 20,
                name: "Earring 5",
                category: "earring",
                rating: 4.4,
                reviews: 58,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Bold silver statement earrings with geometric design, nickel-free.",
                images: ['earring5_1.jpg', 'earring5_2.jpg', 'earring5_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/earring5",
                price: "$54.99"
            },
            // Nose Rings (3 products)
            {
                id: 21,
                name: "Nose Ring 1",
                category: "nosering",
                rating: 4.6,
                reviews: 67,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Elegant gold nose ring with secure closure and comfortable fit.",
                images: ['nosering1_1.jpg', 'nosering1_2.jpg', 'nosering1_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/nosering1",
                price: "$39.99"
            },
            {
                id: 22,
                name: "Nose Ring 2",
                category: "nosering",
                rating: 4.8,
                reviews: 89,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Delicate diamond nose stud with screw-back for secure wearing.",
                images: ['nosering2_1.jpg', 'nosering2_2.jpg', 'nosering2_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/nosering2",
                price: "$59.99"
            },
            {
                id: 23,
                name: "Nose Ring 3",
                category: "nosering",
                rating: 4.5,
                reviews: 72,
                views: Math.floor(Math.random() * 6) + 10,
                description: "Simple silver nose hoop with easy open-close mechanism.",
                images: ['nosering3_1.jpg', 'nosering3_2.jpg', 'nosering3_3.jpg'],
                arLink: "https://projects.web-ar.studio/v2/nosering3",
                price: "$29.99"
            }
        ];

        return {
            recentSearches: ["Sunglass", "Necklace", "Earring", "Nose Ring"],
            recentSearchedProducts: [
                {
                    id: 1,
                    name: "Sunglass 1",
                    category: "sunglass",
                    rating: 4.9,
                    reviews: 203,
                    views: 15
                },
                {
                    id: 10,
                    name: "Necklace 1",
                    category: "necklace",
                    rating: 4.7,
                    reviews: 89,
                    views: 12
                }
            ],
            products: products,
            categories: [
                { id: 1, name: "All", icon: "📦" },
                { id: 2, name: "Sunglass", icon: "👓" },
                { id: 3, name: "Earring", icon: "💎" },
                { id: 4, name: "Necklace", icon: "📿" },
                { id: 5, name: "Nose Ring", icon: "✨" }
            ]
        };
    }

    bindEvents() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const page = e.currentTarget.dataset.page;
                this.switchPage(page);
            });
        });

        // Back button
        const backBtn = document.getElementById('backBtn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                this.goBack();
            });
        }

        // Search button (home page)
        document.addEventListener('click', (e) => {
            if (e.target.id === 'homeSearchBtn' || e.target.closest('#homeSearchBtn')) {
                this.openSearchModal();
            }
        });

        // Search input with debounce
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                // Clear previous timeout
                if (this.searchTimeout) {
                    clearTimeout(this.searchTimeout);
                }

                // Set new timeout for debounce
                this.searchTimeout = setTimeout(() => {
                    this.handleSearch(e.target.value);
                }, 300); // 300ms delay
            });
        }

        // Modal close
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', () => {
                this.closeAllModals();
            });
        });

        // Photo modal close
        document.querySelector('.close-photo-modal')?.addEventListener('click', () => {
            this.closePhotoUploadModal();
        });

        // Delete modal close
        document.querySelector('.close-delete-modal')?.addEventListener('click', () => {
            this.closeDeleteAccountModal();
        });

        // Modal overlay close
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    this.closeAllModals();
                }
            });
        });

        // Rating stars
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('fa-star')) {
                const rating = parseInt(e.target.dataset.rating);
                this.setRating(rating);
            }
        });

        // Submit rating
        document.querySelector('.submit-rating')?.addEventListener('click', () => {
            this.submitRating();
        });

        // Photo upload buttons
        document.getElementById('takePhotoBtn')?.addEventListener('click', () => {
            this.openCamera();
        });

        document.getElementById('choosePhotoBtn')?.addEventListener('click', () => {
            this.chooseFromGallery();
        });

        // Save photo
        document.getElementById('savePhotoBtn')?.addEventListener('click', () => {
            this.saveProfilePhoto();
        });

        // Photo input change
        document.getElementById('photoInput')?.addEventListener('change', (e) => {
            this.handlePhotoSelect(e);
        });

        // Delete account from modal
        document.getElementById('confirmDeleteModal')?.addEventListener('click', () => {
            this.deleteAccount();
        });
    }

    // All other methods remain the same...

    goBack() {
        if (this.pageHistory.length > 1) {
            this.pageHistory.pop();
            const previousPage = this.pageHistory[this.pageHistory.length - 1];
            this.pageHistory.pop();
            this.switchPage(previousPage);
        } else {
            this.switchPage('home');
        }
    }

    updateBackButton() {
        const backBtn = document.getElementById('backBtn');
        if (backBtn) {
            if (this.currentPage === 'home') {
                backBtn.style.display = 'none';
            } else {
                backBtn.style.display = 'flex';
            }
        }
    }

    switchPage(page) {
        if (this.slideInterval) {
            clearInterval(this.slideInterval);
            this.slideInterval = null;
        }

        if (this.pageHistory.length === 0 || this.pageHistory[this.pageHistory.length - 1] !== page) {
            this.pageHistory.push(page);
        }

        this.currentPage = page;

        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.page === page);
            const icon = btn.querySelector('i');
            if (btn.classList.contains('active')) {
                icon.style.color = '#FF6B35';
            } else {
                icon.style.color = '';
            }
        });

        this.updateBackButton();
        this.loadPage(page);
    }

    loadPage(page) {
        const mainContent = document.getElementById('mainContent');
        if (!mainContent) return;

        switch (page) {
            case 'home':
                mainContent.innerHTML = this.renderHomePage();
                this.bindHomePageEvents();
                break;
            case 'profile':
                mainContent.innerHTML = this.renderProfilePage();
                this.bindProfileLinks();
                this.bindPhotoUpload();
                break;
            default:
                this.openPage(page);
        }
    }

    renderHomePage() {
        const appData = this.loadData();
        let productsToShow;
        if (this.selectedCategory === 'all') {
            productsToShow = [...appData.products]
                .sort(() => 0.5 - Math.random())
                .slice(0, 8);
        } else {
            productsToShow = appData.products
                .filter(p => p.category === this.selectedCategory);
        }

        return `
            <div class="home-page">
                <div class="home-header">
                    <div class="home-header-content">
                        <button class="search-icon-btn" id="homeSearchBtn">
                            <i class="fas fa-search"></i>
                        </button>
                        <h1 class="hero-title">Try out your favorite accessories</h1>
                    </div>
                </div>
                
                <div class="categories-header">
                    <h2 class="categories-title">Find by Category</h2>
                </div>
                
                <div class="categories-scroll">
                    <div class="categories-container">
                        <button class="category-btn ${this.selectedCategory === 'all' ? 'active' : ''}" data-category="all">
                            <i class="fas fa-th-large"></i>
                            <span>All</span>
                        </button>
                        <button class="category-btn ${this.selectedCategory === 'sunglass' ? 'active' : ''}" data-category="sunglass">
                            <i class="fas fa-glasses"></i>
                            <span>Sunglass</span>
                        </button>
                        <button class="category-btn ${this.selectedCategory === 'earring' ? 'active' : ''}" data-category="earring">
                            <i class="fas fa-gem"></i>
                            <span>Earring</span>
                        </button>
                        <button class="category-btn ${this.selectedCategory === 'necklace' ? 'active' : ''}" data-category="necklace">
                            <i class="fas fa-gem"></i>
                            <span>Necklace</span>
                        </button>
                        <button class="category-btn ${this.selectedCategory === 'nosering' ? 'active' : ''}" data-category="nosering">
                            <i class="fas fa-star"></i>
                            <span>Nose Ring</span>
                        </button>
                    </div>
                </div>
                
                <h2 class="section-title">Featured Products</h2>
                
                <div class="featured-products">
                    <div class="products-grid">
                        ${productsToShow.map(product => `
                            <div class="product-card" data-product-id="${product.id}">
                                <div class="product-image">
                                    <img src="assets/${product.images[0]}" alt="${product.name}" 
                                         onerror="this.onerror=null; this.src='https://via.placeholder.com/300x200/FF6B35/ffffff?text=${encodeURIComponent(product.category.toUpperCase())}'">
                                </div>
                                <div class="product-name">${product.name}</div>
                                <div class="product-rating">
                                    <span>★ ${product.rating}</span>
                                    <span><i class="fas fa-eye"></i> ${product.views}</span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    bindHomePageEvents() {
        setTimeout(() => {
            document.querySelectorAll('.category-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const category = e.currentTarget.dataset.category;
                    this.selectedCategory = category;

                    document.querySelectorAll('.category-btn').forEach(b => {
                        b.classList.remove('active');
                    });
                    e.currentTarget.classList.add('active');

                    this.loadPage('home');
                });
            });

            this.bindProductCards();
        }, 100);
    }

    bindProductCards() {
        document.querySelectorAll('.product-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const productId = parseInt(e.currentTarget.dataset.productId);
                const appData = this.loadData();
                const product = appData.products.find(p => p.id === productId);
                if (product) {
                    this.openProductPage(product);
                    this.closeAllModals();
                }
            });
        });
    }

    openSearchModal() {
        const modal = document.getElementById('searchModal');
        modal.classList.add('active');
        document.getElementById('searchInput').focus();
        this.renderSearchModalContent();
    }

    renderSearchModalContent() {
        const container = document.getElementById('searchResults');
        const appData = this.loadData();
        const recentSearches = appData.recentSearches || [];
        const recentProducts = appData.recentSearchedProducts || [];

        container.innerHTML = `
            <div class="search-results-content">
                ${recentSearches.length > 0 ? `
                    <div class="search-section">
                        <h3>Recent searches</h3>
                        <div class="search-tags">
                            ${recentSearches.slice(0, 5).map(term => `
                                <button class="search-tag" data-term="${term}">${term}</button>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
                
                ${recentProducts.length > 0 ? `
                    <div class="search-section">
                        <h3>My recent search</h3>
                        <div class="search-results-grid">
                            ${recentProducts.slice(0, 2).map(product => `
                                <div class="product-card" data-product-id="${product.id}">
                                    <div class="product-image">
                                        <img src="assets/${product.images[0]}" alt="${product.name}" 
                                             onerror="this.onerror=null; this.src='https://via.placeholder.com/300x200/FF6B35/ffffff?text=${encodeURIComponent(product.category.toUpperCase())}'">
                                    </div>
                                    <div class="product-name">${product.name}</div>
                                    <div class="product-rating">
                                        <span>★ ${product.rating}</span>
                                        <span><i class="fas fa-eye"></i> ${product.views || 0}</span>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
                
                ${recentSearches.length === 0 && recentProducts.length === 0 ? `
                    <div class="search-section">
                        <p style="text-align: center; color: #888; padding: 20px;">No recent searches</p>
                    </div>
                ` : ''}
            </div>
        `;

        document.querySelectorAll('.search-tag').forEach(tag => {
            tag.addEventListener('click', (e) => {
                const term = e.currentTarget.dataset.term;
                document.getElementById('searchInput').value = term;
                this.handleSearch(term);
            });
        });

        this.bindProductCards();
    }

    handleSearch(query) {
        const container = document.getElementById('searchResults');
        const appData = this.loadData();

        if (!query || query.trim() === '') {
            this.renderSearchModalContent();
            return;
        }

        const searchTerm = query.trim();

        // Add to recent searches
        if (!appData.recentSearches.includes(searchTerm)) {
            appData.recentSearches.unshift(searchTerm);
            appData.recentSearches = appData.recentSearches.slice(0, 5);
        }

        if (searchTerm.length < 2) {
            container.innerHTML = `
                <div class="search-results-content">
                    <div class="search-section">
                        <p style="text-align: center; color: #888; padding: 20px;">Type at least 2 characters to search</p>
                    </div>
                </div>
            `;
            return;
        }

        const results = appData.products.filter(product =>
            product.name.toLowerCase().includes(searchTerm.toLowerCase())
        );

        if (results.length === 0) {
            container.innerHTML = `
                <div class="search-results-content">
                    <div class="not-found">
                        <div class="not-found-icon">🔍</div>
                        <h3>We couldn't find any result!</h3>
                        <p>Please check your search for any typos or spelling errors, or try a different search term.</p>
                    </div>
                </div>
            `;
        } else {
            // Add searched products to recent searched products
            results.forEach(product => {
                const exists = appData.recentSearchedProducts.some(p => p.id === product.id);
                if (!exists) {
                    appData.recentSearchedProducts.unshift({
                        id: product.id,
                        name: product.name,
                        category: product.category,
                        rating: product.rating,
                        reviews: product.reviews,
                        views: product.views,
                        images: product.images
                    });
                }
            });

            appData.recentSearchedProducts = appData.recentSearchedProducts.slice(0, 2);

            container.innerHTML = `
                <div class="search-results-content">
                    <div class="search-section">
                        <h3>Search Results for "${searchTerm}"</h3>
                        <div class="search-results-grid">
                            ${results.map(product => `
                                <div class="product-card" data-product-id="${product.id}">
                                    <div class="product-image">
                                        <img src="assets/${product.images[0]}" alt="${product.name}" 
                                             onerror="this.onerror=null; this.src='https://via.placeholder.com/300x200/FF6B35/ffffff?text=${encodeURIComponent(product.category.toUpperCase())}'">
                                    </div>
                                    <div class="product-name">${product.name}</div>
                                    <div class="product-rating">
                                        <span>★ ${product.rating}</span>
                                        <span><i class="fas fa-eye"></i> ${product.views}</span>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            `;

            this.bindProductCards();
        }
    }

    openProductPage(product) {
        this.currentProduct = product;
        const mainContent = document.getElementById('mainContent');
        mainContent.innerHTML = this.renderProductPage(product);
        this.startImageSlider();
    }

    renderProductPage(product) {
        return `
            <div class="product-page">
                <h1 class="page-title">${product.name}</h1>
                
                <div class="product-meta">
                    <div class="product-try-badge">
                        <i class="fas fa-ticket-alt"></i>
                        Free Try On
                    </div>
                    <div class="product-views">
                        <i class="fas fa-eye"></i>
                        ${product.views} views
                    </div>
                </div>
                
                <div class="product-image-slider">
                    ${product.images.map((image, index) => `
                        <div class="product-slide ${index === 0 ? 'active' : ''}">
                            <img src="assets/${image}" alt="${product.name} - View ${index + 1}" 
                                 onerror="this.onerror=null; this.src='https://via.placeholder.com/600x400/FF6B35/ffffff?text=${encodeURIComponent(product.category.toUpperCase())}+${index + 1}'">
                        </div>
                    `).join('')}
                </div>
                
                <div class="product-description">
                    <h3>Description</h3>
                    <p>${product.description}</p>
                </div>
                
                <div class="product-info">
                    <div class="product-info-item">
                        <span class="product-info-label">Price:</span>
                        <span class="product-info-value">${product.price}</span>
                    </div>
                    <div class="product-info-item">
                        <span class="product-info-label">Rating:</span>
                        <span class="product-info-value">★ ${product.rating} (${product.reviews} reviews)</span>
                    </div>
                    <div class="product-info-item">
                        <span class="product-info-label">Category:</span>
                        <span class="product-info-value">${this.getCategoryName(product.category)}</span>
                    </div>
                </div>
                
                <button class="btn-primary" id="tryOnBtn">Try On</button>
                <div class="button-spacing"></div>
                <button class="btn-secondary" onclick="app.goBack()">Back</button>
            </div>
        `;
    }

    getCategoryName(category) {
        const categoryMap = {
            'sunglass': 'Sunglass',
            'earring': 'Earring',
            'necklace': 'Necklace',
            'nosering': 'Nose Ring'
        };
        return categoryMap[category] || category;
    }

    startImageSlider() {
        const slides = document.querySelectorAll('.product-slide');
        if (slides.length === 0) return;

        let currentSlide = 0;

        if (this.slideInterval) {
            clearInterval(this.slideInterval);
        }

        this.slideInterval = setInterval(() => {
            slides[currentSlide].classList.remove('active');
            currentSlide = (currentSlide + 1) % slides.length;
            slides[currentSlide].classList.add('active');
        }, 3000);

        const tryOnBtn = document.getElementById('tryOnBtn');
        if (tryOnBtn) {
            tryOnBtn.addEventListener('click', () => {
                if (this.slideInterval) {
                    clearInterval(this.slideInterval);
                    this.slideInterval = null;
                }

                // Increase view count
                this.currentProduct.views += 1;

                // Add to recent try-ons
                const tryOn = {
                    id: this.currentProduct.id,
                    name: this.currentProduct.name,
                    type: this.getCategoryName(this.currentProduct.category),
                    rating: this.currentProduct.rating,
                    reviews: this.currentProduct.reviews,
                    views: this.currentProduct.views,
                    category: this.currentProduct.category
                };

                // Store in user data
                this.userData.recentTryOns = [tryOn];
                this.saveData();

                this.openTryOnPage(this.currentProduct);
            });
        }
    }

    openTryOnPage(product) {
        const mainContent = document.getElementById('mainContent');
        mainContent.innerHTML = `
            <div class="tryon-page">
                <h1 class="page-title">${product.name}</h1>
                
                <div class="ar-container">
                    <iframe src="${product.arLink}" class="ar-frame" allow="camera *; microphone *"></iframe>
                </div>
                
                <button class="btn-primary" id="openRatingModal">Rate the Try On</button>
                <div class="button-spacing"></div>
                <button class="btn-secondary" onclick="app.goBack()">Back</button>
            </div>
        `;

        const openRatingBtn = document.getElementById('openRatingModal');
        if (openRatingBtn) {
            openRatingBtn.addEventListener('click', () => {
                this.openRatingModal();
            });
        }
    }

    openRatingModal() {
        const modal = document.getElementById('ratingModal');
        modal.classList.add('active');
        this.currentRating = 0;

        document.querySelectorAll('.rating-stars i').forEach(star => {
            star.classList.remove('fas', 'active');
            star.classList.add('far');
        });
    }

    setRating(rating) {
        this.currentRating = rating;

        const stars = document.querySelectorAll('.rating-stars i');
        stars.forEach((star, index) => {
            if (index < rating) {
                star.classList.remove('far');
                star.classList.add('fas', 'active');
            } else {
                star.classList.remove('fas', 'active');
                star.classList.add('far');
            }
        });
    }

    submitRating() {
        if (this.currentRating > 0 && this.currentProduct) {
            // Update product rating
            const totalReviews = this.currentProduct.reviews + 1;
            const totalScore = (this.currentProduct.rating * this.currentProduct.reviews) + this.currentRating;
            this.currentProduct.rating = parseFloat((totalScore / totalReviews).toFixed(1));
            this.currentProduct.reviews = totalReviews;

            // Update recent try-on with new rating
            if (this.userData.recentTryOns.length > 0) {
                this.userData.recentTryOns[0].rating = this.currentRating;
            }

            this.saveData();
            this.closeAllModals();
            this.switchPage('home');
        }
    }

    renderProfilePage() {
        if (!this.userData) return '';

        const user = this.userData;
        const hasPhoto = user.profilePhoto !== null;
        const lastTryOn = user.recentTryOns && user.recentTryOns.length > 0 ? user.recentTryOns[0] : null;

        return `
            <div class="profile-page">
                <h1 class="page-title">Profile</h1>
                
                <div class="profile-header">
                    <div class="profile-avatar ${hasPhoto ? 'has-photo' : ''}" id="profileAvatar">
                        ${hasPhoto ?
                `<img src="${user.profilePhoto}" alt="Profile Photo">` :
                `<i class="fas fa-user"></i>`
            }
                    </div>
                    <h2 class="profile-name">${user.name}</h2>
                    <p class="profile-email">${user.email}</p>
                </div>
                
                <h3 class="section-title">My recent try-on</h3>
                <div class="recent-tryons">
                    ${lastTryOn ? `
                        <div class="recent-tryons-item">
                            <h4>${lastTryOn.name}</h4>
                            <p>${lastTryOn.type}</p>
                            <div class="recent-tryons-rating">
                                <span>★ ${lastTryOn.rating}</span>
                                <span><i class="fas fa-eye"></i> ${lastTryOn.views}</span>
                            </div>
                        </div>
                    ` : `
                        <div class="recent-tryons-item">
                            <p style="text-align: center; color: #888;">No recent try-ons yet</p>
                        </div>
                    `}
                </div>
                
                <div class="settings-section">
                    <a href="#" class="setting-item" data-page="personal-data">
                        <div class="setting-item-content">
                            <span class="setting-item-title">Personal Data</span>
                            <i class="fas fa-chevron-right"></i>
                        </div>
                    </a>
                    <a href="#" class="setting-item" data-page="settings">
                        <div class="setting-item-content">
                            <span class="setting-item-title">Settings</span>
                            <i class="fas fa-chevron-right"></i>
                        </div>
                    </a>
                </div>
                
                <div class="settings-section">
                    <a href="#" class="setting-item" data-page="help-center">
                        <div class="setting-item-content">
                            <span class="setting-item-title">Help Center</span>
                            <i class="fas fa-chevron-right"></i>
                        </div>
                    </a>
                    <a href="#" class="setting-item" data-page="contact-us">
                        <div class="setting-item-content">
                            <span class="setting-item-title">Contact Us</span>
                            <i class="fas fa-chevron-right"></i>
                        </div>
                    </a>
                </div>
                
                <div class="settings-section">
                    <a href="#" class="setting-item sign-out-item" data-page="sign-out">
                        <div class="setting-item-content">
                            <span class="setting-item-title">Sign Out</span>
                            <i class="fas fa-sign-out-alt"></i>
                        </div>
                    </a>
                </div>
            </div>
        `;
    }

    bindProfileLinks() {
        document.querySelectorAll('.setting-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.currentTarget.dataset.page;
                if (page === 'sign-out') {
                    this.logout();
                } else {
                    this.openPage(page);
                }
            });
        });
    }

    bindPhotoUpload() {
        const avatar = document.getElementById('profileAvatar');
        if (avatar) {
            avatar.addEventListener('click', () => {
                this.openPhotoUploadModal();
            });
        }
    }

    openPhotoUploadModal() {
        const modal = document.getElementById('photoUploadModal');
        modal.classList.add('active');

        const preview = document.getElementById('photoPreview');
        preview.classList.remove('has-photo');
        preview.innerHTML = '<i class="fas fa-user"></i>';

        this.selectedPhoto = null;
        document.getElementById('savePhotoBtn').disabled = true;
    }

    closePhotoUploadModal() {
        const modal = document.getElementById('photoUploadModal');
        modal.classList.remove('active');
        document.getElementById('photoInput').value = '';
    }

    openCamera() {
        const fileInput = document.getElementById('photoInput');
        fileInput.removeAttribute('capture');
        fileInput.setAttribute('capture', 'environment');
        fileInput.setAttribute('accept', 'image/*');
        fileInput.click();
    }

    chooseFromGallery() {
        const fileInput = document.getElementById('photoInput');
        fileInput.removeAttribute('capture');
        fileInput.setAttribute('accept', 'image/*');
        fileInput.click();
    }

    handlePhotoSelect(event) {
        const file = event.target.files[0];
        if (!file) return;

        if (!file.type.match('image.*')) {
            alert('Please select an image file');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert('Image size should be less than 5MB');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            this.selectedPhoto = e.target.result;

            const preview = document.getElementById('photoPreview');
            preview.classList.add('has-photo');
            preview.innerHTML = `<img src="${this.selectedPhoto}" alt="Photo Preview">`;

            document.getElementById('savePhotoBtn').disabled = false;
        };
        reader.readAsDataURL(file);
    }

    saveProfilePhoto() {
        if (!this.selectedPhoto) return;

        this.userData.profilePhoto = this.selectedPhoto;
        this.saveData();

        const avatar = document.getElementById('profileAvatar');
        if (avatar) {
            avatar.classList.add('has-photo');
            avatar.innerHTML = `<img src="${this.selectedPhoto}" alt="Profile Photo">`;
        }

        this.closePhotoUploadModal();
        alert('Profile photo updated successfully!');
    }

    openPage(page) {
        const mainContent = document.getElementById('mainContent');
        if (!mainContent) return;

        switch (page) {
            case 'personal-data':
                mainContent.innerHTML = this.renderPersonalDataPage();
                this.bindPersonalDataForm();
                break;
            case 'settings':
                mainContent.innerHTML = this.renderSettingsPage();
                this.bindSettingsLinks();
                break;
            case 'help-center':
                mainContent.innerHTML = this.renderHelpCenterPage();
                break;
            case 'contact-us':
                mainContent.innerHTML = this.renderContactUsPage();
                this.bindContactLinks();
                break;
            case 'privacy-policy':
                mainContent.innerHTML = this.renderPrivacyPolicyPage();
                break;
            case 'change-password':
                mainContent.innerHTML = this.renderChangePasswordPage();
                this.bindChangePasswordEvents();
                break;
            case 'language':
                mainContent.innerHTML = this.renderLanguagePage();
                break;
            case 'about':
                mainContent.innerHTML = this.renderAboutPage();
                break;
            case 'delete-account':
                this.openDeleteAccountModal();
                break;
        }
    }

    renderPersonalDataPage() {
        if (!this.userData) return '';

        const user = this.userData;

        // Format date for input (YYYY-MM-DD)
        let dobValue = '';
        if (user.dob) {
            // Convert DD/MM/YYYY to YYYY-MM-DD for date input
            const parts = user.dob.split('/');
            if (parts.length === 3) {
                dobValue = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
            }
        }

        return `
            <div class="personal-data-page">
                <h1 class="page-title">Personal Data</h1>
                
                <div class="editable-form">
                    <div class="form-group">
                        <label class="form-label">Full Name</label>
                        <input type="text" class="form-input" id="fullName" value="${user.name || ''}" placeholder="Enter your full name">
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Date of birth</label>
                        <input type="date" class="form-input" id="dob" value="${dobValue}">
                        <div class="form-hint">Click to select date from calendar</div>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Gender</label>
                        <select class="form-input" id="gender">
                            <option value="" ${!user.gender ? 'selected' : ''}>Select gender</option>
                            <option value="Male" ${user.gender === 'Male' ? 'selected' : ''}>Male</option>
                            <option value="Female" ${user.gender === 'Female' ? 'selected' : ''}>Female</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Phone</label>
                        <input type="tel" class="form-input" id="phone" value="${user.phone || ''}" placeholder="Enter your phone number">
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Email</label>
                        <input type="email" class="form-input" id="email" value="${user.email || ''}" placeholder="Enter your email">
                    </div>
                    
                    <button class="btn-primary" id="savePersonalData">Save Changes</button>
                </div>
                
                <div class="button-spacing"></div>
                <button class="btn-secondary" onclick="app.goBack()">Back</button>
            </div>
        `;
    }

    bindPersonalDataForm() {
        const saveBtn = document.getElementById('savePersonalData');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                this.savePersonalData();
            });
        }

        // Set max date to today for date picker
        const dobInput = document.getElementById('dob');
        if (dobInput) {
            const today = new Date().toISOString().split('T')[0];
            dobInput.max = today;

            // Set min date (e.g., 100 years ago)
            const minDate = new Date();
            minDate.setFullYear(minDate.getFullYear() - 100);
            dobInput.min = minDate.toISOString().split('T')[0];
        }
    }

    savePersonalData() {
        const fullName = document.getElementById('fullName').value.trim();
        const dobInput = document.getElementById('dob').value;
        const gender = document.getElementById('gender').value;
        const phone = document.getElementById('phone').value.trim();
        const email = document.getElementById('email').value.trim();

        // Validate inputs
        if (!fullName) {
            alert('Please enter your full name');
            return;
        }

        if (!email || !email.includes('@')) {
            alert('Please enter a valid email address');
            return;
        }

        // Format date from YYYY-MM-DD to DD/MM/YYYY
        let formattedDob = '';
        if (dobInput) {
            const date = new Date(dobInput);
            if (!isNaN(date.getTime())) {
                const day = String(date.getDate()).padStart(2, '0');
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const year = date.getFullYear();
                formattedDob = `${day}/${month}/${year}`;
            }
        }

        const updatedUser = {
            ...this.userData,
            name: fullName,
            dob: formattedDob,
            gender: gender,
            phone: phone,
            email: email
        };

        // Update avatar initials if name changed
        if (fullName !== this.userData.name) {
            updatedUser.avatar = fullName.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
        }

        this.userData = updatedUser;
        this.saveData();

        this.showToast('Personal data updated successfully!');
        this.switchPage('profile');
    }

    renderSettingsPage() {
        return `
            <div class="settings-page">
                <h1 class="page-title">Setting</h1>
                
                <div class="settings-section">
                    <h3 class="section-title">PROFILE</h3>
                    <a href="#" class="setting-item" data-page="language">
                        <div class="setting-item-content">
                            <span class="setting-item-title">Language</span>
                            <span style="color: #888;">English</span>
                        </div>
                    </a>
                    <a href="#" class="setting-item" data-page="delete-account">
                        <div class="setting-item-content">
                            <span class="setting-item-title">Delete Account</span>
                            <i class="fas fa-chevron-right"></i>
                        </div>
                    </a>
                    <a href="#" class="setting-item" data-page="change-password">
                        <div class="setting-item-content">
                            <span class="setting-item-title">Change Password</span>
                            <i class="fas fa-chevron-right"></i>
                        </div>
                    </a>
                </div>
                
                <div class="settings-section">
                    <h3 class="section-title">OTHER</h3>
                    <a href="#" class="setting-item" data-page="about">
                        <div class="setting-item-content">
                            <span class="setting-item-title">About xTry</span>
                            <i class="fas fa-chevron-right"></i>
                        </div>
                    </a>
                    <a href="#" class="setting-item" data-page="privacy-policy">
                        <div class="setting-item-content">
                            <span class="setting-item-title">Privacy Policy</span>
                            <i class="fas fa-chevron-right"></i>
                        </div>
                    </a>
                </div>
                
                <div class="button-spacing"></div>
                <button class="btn-secondary" onclick="app.goBack()">Back</button>
            </div>
        `;
    }

    bindSettingsLinks() {
        document.querySelectorAll('.setting-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.currentTarget.dataset.page;
                if (page) {
                    this.openPage(page);
                }
            });
        });
    }

    renderAboutPage() {
        return `
            <div class="about-page">
                <h1 class="page-title">About xTry</h1>
                
                <div class="about-content">
                    <h3>Revolutionizing Virtual Try-On Experience</h3>
                    <p>xTry is an innovative mobile application that allows users to virtually try on accessories using augmented reality technology.</p>
                    
                    <h3>Our Technology</h3>
                    <p>Using advanced AR algorithms and 3D rendering, xTry provides a realistic try-on experience.</p>
                    
                    <h3>Features</h3>
                    <div class="about-features">
                        <div class="feature-item">
                            <div class="feature-icon">
                                <i class="fas fa-camera"></i>
                            </div>
                            <div class="feature-title">Real-time AR</div>
                        </div>
                        <div class="feature-item">
                            <div class="feature-icon">
                                <i class="fas fa-star"></i>
                            </div>
                            <div class="feature-title">Product Ratings</div>
                        </div>
                    </div>
                </div>
                
                <div class="button-spacing"></div>
                <button class="btn-secondary" onclick="app.goBack()">Back</button>
            </div>
        `;
    }

    renderHelpCenterPage() {
        return `
            <div class="help-center-page">
                <h1 class="page-title">Help Center</h1>
                
                <div class="faq-item">
                    <div class="faq-question">How does the app work?</div>
                    <div class="faq-answer">The app uses your device's camera to superimpose a 3D model of the product onto your image.</div>
                </div>
                
                <div class="faq-item">
                    <div class="faq-question">What types of products can I try on with the app?</div>
                    <div class="faq-answer">You can try on various accessories including sunglasses, earrings, necklaces, nose rings, and more.</div>
                </div>
                
                <div class="faq-item">
                    <div class="faq-question">Do I need to upload my own photo?</div>
                    <div class="faq-answer">No, the app uses your device's camera in real-time. You don't need to upload photos separately.</div>
                </div>
                
                <div class="faq-item">
                    <div class="faq-question">Can I use the app without an internet connection?</div>
                    <div class="faq-answer">Basic try-on features work offline, but you need internet to browse products and save results.</div>
                </div>
                
                <div class="faq-item">
                    <div class="faq-question">Is the experience realistic?</div>
                    <div class="faq-answer">Yes, our AR technology provides a highly realistic try-on experience with accurate sizing and lighting.</div>
                </div>
                
                <div class="faq-item">
                    <div class="faq-question">Does this app work for all device types?</div>
                    <div class="faq-answer">The app works on most modern smartphones with AR capabilities. Check app store for specific requirements.</div>
                </div>
                
                <div class="faq-item">
                    <div class="faq-question">How accurate is the sizing?</div>
                    <div class="faq-answer">Sizing accuracy is about 95% based on user measurements. We recommend checking actual product dimensions.</div>
                </div>
                
                <div class="faq-item">
                    <div class="faq-question">Are there any privacy concerns when using the app?</div>
                    <div class="faq-answer">We prioritize your privacy. Camera access is only for try-on features, and we don't store your images.</div>
                </div>
                
                <div class="faq-item">
                    <div class="faq-question">Can I share my try-on experience on social media?</div>
                    <div class="faq-answer">Yes, you can save and share your try-on results directly to social media platforms.</div>
                </div>
                
                <div class="button-spacing"></div>
                <button class="btn-secondary" onclick="app.goBack()">Back</button>
            </div>
        `;
    }

    renderContactUsPage() {
        return `
            <div class="contact-us-page">
                <h1 class="page-title">Contact us</h1>
                
                <div class="contact-grid">
                    <a href="tel:+1234567890" class="contact-card">
                        <div class="contact-icon">
                            <i class="fas fa-headset"></i>
                        </div>
                        <div class="contact-name">Customer Service</div>
                    </a>
                    <a href="https://facebook.com" target="_blank" class="contact-card">
                        <div class="contact-icon">
                            <i class="fab fa-facebook"></i>
                        </div>
                        <div class="contact-name">Facebook</div>
                    </a>
                    <a href="https://wa.me" target="_blank" class="contact-card">
                        <div class="contact-icon">
                            <i class="fab fa-whatsapp"></i>
                        </div>
                        <div class="contact-name">Whatsapp</div>
                    </a>
                    <a href="https://instagram.com" target="_blank" class="contact-card">
                        <div class="contact-icon">
                            <i class="fab fa-instagram"></i>
                        </div>
                        <div class="contact-name">Instagram</div>
                    </a>
                    <a href="https://telegram.org" target="_blank" class="contact-card">
                        <div class="contact-icon">
                            <i class="fab fa-telegram"></i>
                        </div>
                        <div class="contact-name">Telegram</div>
                    </a>
                    <a href="https://discord.com" target="_blank" class="contact-card">
                        <div class="contact-icon">
                            <i class="fab fa-discord"></i>
                        </div>
                        <div class="contact-name">Discord</div>
                    </a>
                </div>
                
                <div class="button-spacing"></div>
                <button class="btn-secondary" onclick="app.goBack()">Back</button>
            </div>
        `;
    }

    bindContactLinks() {
        // Links work via href
    }

    renderPrivacyPolicyPage() {
        return `
            <div class="privacy-policy-page">
                <h1 class="page-title">Privacy Policy</h1>
                
                <div class="about-content">
                    <h3>Security Policy</h3>
                    <p>The security policy for xTry ensures the protection of user data through encryption, secure data storage, and strict access control measures.</p>
                    
                    <h3>Terms and Conditions</h3>
                    <p>By using the xTry app, you agree to comply with and be bound by these Terms and Conditions.</p>
                    
                    <h3>Data Collection</h3>
                    <p>We collect minimal data necessary for app functionality. Your images are processed locally and not stored on our servers.</p>
                    
                    <h3>Third-Party Services</h3>
                    <p>We use trusted third-party services for analytics and crash reporting. These services don't collect personal identification information.</p>
                </div>
                
                <div class="button-spacing"></div>
                <button class="btn-secondary" onclick="app.goBack()">Back</button>
            </div>
        `;
    }

    renderChangePasswordPage() {
        if (!this.userData) return '';

        return `
            <div class="change-password-page">
                <h1 class="page-title">Change password?</h1>
                <p style="margin-bottom: 25px; color: #666; line-height: 1.5;">
                    Your new password must be different from the previously used password
                </p>
                
                <div class="form-group">
                    <label class="form-label">Confirm Old Password</label>
                    <input type="password" class="form-input" id="oldPassword" placeholder="********">
                </div>
                
                <div class="form-group">
                    <label class="form-label">New Password</label>
                    <input type="password" class="form-input" id="newPassword" placeholder="********">
                    <div class="form-hint">Must be at least 8 character</div>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Confirm Password</label>
                    <input type="password" class="form-input" id="confirmPassword" placeholder="********">
                    <div class="form-hint">Both password must match</div>
                </div>
                
                <button class="btn-primary" id="changePasswordBtn">Change password</button>
                <div class="button-spacing"></div>
                <button class="btn-secondary" onclick="app.goBack()">Back</button>
            </div>
        `;
    }

    bindChangePasswordEvents() {
        document.getElementById('changePasswordBtn')?.addEventListener('click', () => {
            const oldPassword = document.getElementById('oldPassword').value;
            const newPassword = document.getElementById('newPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;

            if (!oldPassword || !newPassword || !confirmPassword) {
                alert('Please fill in all fields');
                return;
            }

            if (oldPassword !== this.userData.password) {
                alert('Old password is incorrect');
                return;
            }

            if (newPassword.length < 8) {
                alert('Password must be at least 8 characters');
                return;
            }

            if (newPassword !== confirmPassword) {
                alert('Passwords do not match');
                return;
            }

            this.userData.password = newPassword;
            this.saveData();
            alert('Password changed successfully!');
            this.openPage('settings');
        });
    }

    renderLanguagePage() {
        return `
            <div class="language-page">
                <h1 class="page-title">Select Language</h1>
                
                <div class="settings-section">
                    <div class="setting-item">
                        <div class="setting-item-content">
                            <span class="setting-item-title">English (US)</span>
                            <i class="fas fa-check" style="color: #FF6B35;"></i>
                        </div>
                    </div>
                </div>
                
                <div class="button-spacing"></div>
                <button class="btn-secondary" onclick="app.goBack()">Back</button>
            </div>
        `;
    }

    openDeleteAccountModal() {
        const modal = document.getElementById('deleteAccountModal');
        modal.classList.add('active');
    }

    closeDeleteAccountModal() {
        const modal = document.getElementById('deleteAccountModal');
        modal.classList.remove('active');
    }

    deleteAccount() {
        if (confirm('Are you absolutely sure? This will delete all your data permanently.')) {
            const users = JSON.parse(localStorage.getItem('xTryUsers')) || {};
            delete users[this.currentUser];
            localStorage.setItem('xTryUsers', JSON.stringify(users));
            localStorage.removeItem('xTryLoggedInUser');
            alert('Account deleted successfully');
            this.currentUser = null;
            this.userData = null;
            this.showAuth();
        }
    }

    closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.value = '';
        }

        if (this.searchTimeout) {
            clearTimeout(this.searchTimeout);
            this.searchTimeout = null;
        }
    }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    window.app = new AppController();
});