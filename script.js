// ============================================
// SHOPHUB - E-COMMERCE STORE JAVASCRIPT
// Advanced Web Technology Assignment
// CRUD Operations with Fetch API
// ============================================

// Global Configuration
const API_BASE_URL = 'https://fakestoreapi.com';
let allProducts = [];
let cart = [];
let editingProductId = null;

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    setupEventListeners();
    loadProducts();
    loadAdvertisedProducts();
    setupMobileMenu();
}

// ============================================
// EVENT LISTENERS SETUP
// ============================================

function setupEventListeners() {
    // Modal controls
    document.getElementById('addProductBtn').addEventListener('click', openAddModal);
    document.getElementById('closeModalBtn').addEventListener('click', closeModal);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);
    document.getElementById('productForm').addEventListener('submit', handleProductSubmit);

    // Search functionality
    document.getElementById('searchBox').addEventListener('input', handleSearch);

    // Mobile menu
    document.getElementById('menuToggle').addEventListener('click', toggleMobileMenu);

    // Close modal when clicking outside
    window.addEventListener('click', (event) => {
        const modal = document.getElementById('productModal');
        if (event.target === modal) {
            closeModal();
        }
    });

    // Close mobile menu when clicking a link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            document.getElementById('navMenu')?.classList.remove('active');
        });
    });
}

function setupMobileMenu() {
    const navMenu = document.createElement('div');
    navMenu.id = 'navMenu';
    navMenu.className = 'nav-menu';
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        navMenu.appendChild(link.cloneNode(true));
    });
    document.querySelector('.nav-container').appendChild(navMenu);
}

function toggleMobileMenu() {
    const navMenu = document.getElementById('navMenu');
    navMenu.classList.toggle('active');
}

// ============================================
// API OPERATIONS - GET (FETCH PRODUCTS)
// ============================================

async function loadProducts() {
    try {
        showLoadingState();
        const response = await fetch(`${API_BASE_URL}/products`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        allProducts = await response.json();
        console.log('Products loaded successfully:', allProducts.length);
        renderProducts(allProducts);
        hideLoadingState();
    } catch (error) {
        console.error('Error loading products:', error);
        showToast('Error loading products. Please try again.', 'error');
        hideLoadingState();
    }
}

async function loadAdvertisedProducts() {
    try {
        // Load first 3 products as featured
        const response = await fetch(`${API_BASE_URL}/products?limit=3`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const featuredProducts = await response.json();
        renderAdvertisedProducts(featuredProducts);
    } catch (error) {
        console.error('Error loading advertised products:', error);
    }
}

// ============================================
// RENDER FUNCTIONS
// ============================================

function renderProducts(products) {
    const container = document.getElementById('productsContainer');
    container.innerHTML = '';

    if (products.length === 0) {
        container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 2rem;">No products found. Try adjusting your search or add a new product.</p>';
        return;
    }

    products.forEach(product => {
        const productCard = createProductCard(product);
        container.appendChild(productCard);
    });
}

function renderAdvertisedProducts(products) {
    const container = document.getElementById('advertisedProducts');
    container.innerHTML = '';

    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${product.image}" alt="${product.title}" class="product-image">
            <div class="product-info">
                <span class="product-category">${product.category || 'Featured'}</span>
                <h3 class="product-title">${product.title}</h3>
                <p class="product-price">$${product.price.toFixed(2)}</p>
                <button class="product-btn add-to-cart-btn" onclick="addToCart(${product.id})">
                    <i class="fas fa-shopping-cart"></i> Add to Cart
                </button>
            </div>
        `;
        container.appendChild(card);
    });
}

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
        <img src="${product.image}" alt="${product.title}" class="product-image">
        <div class="product-info">
            <span class="product-category">${product.category || 'General'}</span>
            <h3 class="product-title">${product.title}</h3>
            <p class="product-description">${product.description.substring(0, 100)}...</p>
            <p class="product-price">$${product.price.toFixed(2)}</p>
            <div class="product-actions">
                <button class="product-btn add-to-cart-btn" onclick="addToCart(${product.id})">
                    <i class="fas fa-shopping-cart"></i> Cart
                </button>
                <button class="product-btn edit-btn" onclick="openEditModal(${product.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="product-btn delete-btn" onclick="deleteProduct(${product.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `;
    return card;
}

// ============================================
// API OPERATIONS - POST (ADD PRODUCT)
// ============================================

async function addProduct(productData) {
    try {
        const response = await fetch(`${API_BASE_URL}/products`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(productData)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const newProduct = await response.json();
        console.log('Product added successfully:', newProduct);

        // Add to local array for display
        allProducts.unshift(newProduct);
        renderProducts(allProducts);
        showToast('Product added successfully!', 'success');
        return newProduct;
    } catch (error) {
        console.error('Error adding product:', error);
        showToast('Error adding product. Please try again.', 'error');
        throw error;
    }
}

// ============================================
// API OPERATIONS - PUT (UPDATE PRODUCT)
// ============================================

async function updateProduct(productId, productData) {
    try {
        const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(productData)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const updatedProduct = await response.json();
        console.log('Product updated successfully:', updatedProduct);

        // Update in local array
        const index = allProducts.findIndex(p => p.id === productId);
        if (index !== -1) {
            allProducts[index] = { ...allProducts[index], ...updatedProduct };
        }

        renderProducts(allProducts);
        showToast('Product updated successfully!', 'success');
        return updatedProduct;
    } catch (error) {
        console.error('Error updating product:', error);
        showToast('Error updating product. Please try again.', 'error');
        throw error;
    }
}

// ============================================
// API OPERATIONS - DELETE (REMOVE PRODUCT)
// ============================================

async function deleteProduct(productId) {
    // Confirmation dialog
    if (!confirm('Are you sure you want to delete this product?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        console.log('Product deleted successfully:', productId);

        // Remove from local array
        allProducts = allProducts.filter(p => p.id !== productId);
        renderProducts(allProducts);
        showToast('Product deleted successfully!', 'success');
    } catch (error) {
        console.error('Error deleting product:', error);
        showToast('Error deleting product. Please try again.', 'error');
    }
}

// ============================================
// MODAL OPERATIONS
// ============================================

function openAddModal() {
    editingProductId = null;
    document.getElementById('modalTitle').textContent = 'Add New Product';
    document.getElementById('productForm').reset();
    document.getElementById('productModal').classList.add('show');
}

function openEditModal(productId) {
    const product = allProducts.find(p => p.id === productId);
    
    if (!product) {
        showToast('Product not found.', 'error');
        return;
    }

    editingProductId = productId;
    document.getElementById('modalTitle').textContent = 'Edit Product';
    document.getElementById('productTitle').value = product.title;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productDescription').value = product.description;
    document.getElementById('productCategory').value = product.category || '';
    document.getElementById('productImage').value = product.image;
    document.getElementById('productModal').classList.add('show');
}

function closeModal() {
    document.getElementById('productModal').classList.remove('show');
    editingProductId = null;
    document.getElementById('productForm').reset();
}

async function handleProductSubmit(e) {
    e.preventDefault();

    const productData = {
        title: document.getElementById('productTitle').value,
        price: parseFloat(document.getElementById('productPrice').value),
        description: document.getElementById('productDescription').value,
        category: document.getElementById('productCategory').value,
        image: document.getElementById('productImage').value
    };

    try {
        if (editingProductId) {
            await updateProduct(editingProductId, productData);
        } else {
            await addProduct(productData);
        }
        closeModal();
    } catch (error) {
        console.error('Form submission error:', error);
    }
}

// ============================================
// SEARCH FUNCTIONALITY
// ============================================

function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase();

    if (searchTerm === '') {
        renderProducts(allProducts);
        return;
    }

    const filteredProducts = allProducts.filter(product => {
        const title = product.title.toLowerCase();
        const description = product.description.toLowerCase();
        const category = (product.category || '').toLowerCase();

        return title.includes(searchTerm) || 
               description.includes(searchTerm) || 
               category.includes(searchTerm);
    });

    renderProducts(filteredProducts);
    console.log(`Search results: ${filteredProducts.length} products found for "${searchTerm}"`);
}

// ============================================
// SHOPPING CART FUNCTIONALITY
// ============================================

function addToCart(productId) {
    const product = allProducts.find(p => p.id === productId);

    if (!product) {
        showToast('Product not found.', 'error');
        return;
    }

    const cartItem = cart.find(item => item.id === productId);

    if (cartItem) {
        cartItem.quantity++;
    } else {
        cart.push({
            id: productId,
            title: product.title,
            price: product.price,
            quantity: 1
        });
    }

    updateCartCount();
    showToast(`${product.title} added to cart!`, 'success');
    console.log('Cart updated:', cart);
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = totalItems;
}

// ============================================
// FAQ ACCORDION FUNCTIONALITY
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');

        question.addEventListener('click', () => {
            // Close other items
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('active');
                }
            });

            // Toggle current item
            item.classList.toggle('active');
        });
    });
});

// ============================================
// UTILITY FUNCTIONS
// ============================================

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function showLoadingState() {
    const container = document.getElementById('productsContainer');
    container.innerHTML = '<div class="loading" style="grid-column: 1/-1; justify-self: center;"></div>';
}

function hideLoadingState() {
    // State is hidden when products are rendered
}

// ============================================
// ERROR HANDLING
// ============================================

window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    showToast('An unexpected error occurred. Please refresh the page.', 'error');
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    showToast('An error occurred. Please try again.', 'error');
});

// ============================================
// PERFORMANCE OPTIMIZATION
// ============================================

// Debounce search input for better performance
let searchTimeout;
const originalSearch = document.getElementById('searchBox')?.addEventListener('input', function(e) {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        handleSearch(e);
    }, 300);
});

// ============================================
// DATA VALIDATION
// ============================================

function validateProductData(data) {
    if (!data.title || data.title.trim() === '') {
        throw new Error('Product title is required.');
    }

    if (!data.price || data.price <= 0) {
        throw new Error('Product price must be greater than 0.');
    }

    if (!data.description || data.description.trim() === '') {
        throw new Error('Product description is required.');
    }

    if (!data.category || data.category.trim() === '') {
        throw new Error('Product category is required.');
    }

    if (!data.image || data.image.trim() === '') {
        throw new Error('Product image URL is required.');
    }

    return true;
}

// Enhanced form submission with validation
const originalHandleSubmit = window.handleProductSubmit;
window.handleProductSubmit = function(e) {
    e.preventDefault();

    const productData = {
        title: document.getElementById('productTitle').value,
        price: parseFloat(document.getElementById('productPrice').value),
        description: document.getElementById('productDescription').value,
        category: document.getElementById('productCategory').value,
        image: document.getElementById('productImage').value
    };

    try {
        validateProductData(productData);
        
        if (editingProductId) {
            updateProduct(editingProductId, productData);
        } else {
            addProduct(productData);
        }
        closeModal();
    } catch (error) {
        showToast(error.message, 'error');
    }
};

// ============================================
// ADDITIONAL FEATURES
// ============================================

// Auto-load products on page refresh
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadProducts);
} else {
    loadProducts();
}

// Log application status
console.log('%c=== ShopHub E-Commerce Store ===', 'font-size: 16px; font-weight: bold; color: #0066cc;');
console.log('%cDeveloped for: Advanced Web Technology Course', 'font-size: 12px; color: #666;');
console.log('%cInstructor: Mustansar Ali Khan', 'font-size: 12px; color: #666;');
console.log('%cUniversity: University of Management and Technology', 'font-size: 12px; color: #666;');
console.log('%cAPI Base URL:', 'font-weight: bold; color: #666;', API_BASE_URL);
console.log('%cTotal Products Loaded:', 'font-weight: bold; color: #666;', allProducts.length);

// ============================================
// END OF JAVASCRIPT
// ============================================
