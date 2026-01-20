/**
 * Products Module
 * Handles product display and interactions
 */

/**
 * Create product card HTML
 */
function createProductCard(product) {
    const discount = product.originalPrice && product.originalPrice > product.price
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
        : 0;

    const rating = product.ratings || 0;
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    let starsHTML = '';
    for (let i = 0; i < 5; i++) {
        if (i < fullStars) {
            starsHTML += '<i class="fas fa-star"></i>';
        } else if (i === fullStars && hasHalfStar) {
            starsHTML += '<i class="fas fa-star-half-alt"></i>';
        } else {
            starsHTML += '<i class="far fa-star"></i>';
        }
    }

    const imageUrl = product.images && product.images[0] && product.images[0] !== 'default-product.png'
        ? product.images[0]
        : 'https://via.placeholder.com/300x200?text=' + encodeURIComponent(product.name);

    return `
        <div class="product-card" data-product-id="${product._id}">
            <div class="product-image">
                <a href="/pages/product-detail.html?id=${product._id}">
                    <img src="${imageUrl}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/300x200?text=Product'">
                </a>
                ${discount > 0 ? `<span class="product-badge">${discount}% OFF</span>` : ''}
                <button class="product-wishlist" title="Add to wishlist">
                    <i class="far fa-heart"></i>
                </button>
            </div>
            <div class="product-info">
                <span class="product-category">${product.category}</span>
                <h3 class="product-title">
                    <a href="/pages/product-detail.html?id=${product._id}">${product.name}</a>
                </h3>
                <div class="product-rating">
                    <span class="stars">${starsHTML}</span>
                    <span class="rating-count">(${product.numReviews || 0})</span>
                </div>
                <div class="product-price">
                    <span class="current-price">${formatPrice(product.price)}</span>
                    ${product.originalPrice && product.originalPrice > product.price
            ? `<span class="original-price">${formatPrice(product.originalPrice)}</span>`
            : ''}
                </div>
                <button class="btn btn-primary btn-block add-to-cart-btn" 
                        data-product-id="${product._id}"
                        ${product.stock <= 0 ? 'disabled' : ''}>
                    ${product.stock > 0
            ? '<i class="fas fa-cart-plus"></i> Add to Cart'
            : '<i class="fas fa-times"></i> Out of Stock'}
                </button>
            </div>
        </div>
    `;
}

/**
 * Add to cart functionality
 */
async function addToCart(productId, quantity = 1) {
    if (!api.isLoggedIn()) {
        showToast('Please login to add items to cart', 'error');
        setTimeout(() => {
            window.location.href = '/pages/login.html?redirect=' + encodeURIComponent(window.location.pathname);
        }, 1500);
        return;
    }

    try {
        await api.post('/cart', { productId, quantity });
        showToast('Added to cart!', 'success');
        updateCartCount();
    } catch (error) {
        showToast(error.message || 'Failed to add to cart', 'error');
    }
}

/**
 * Setup add to cart buttons
 */
function setupAddToCartButtons() {
    document.addEventListener('click', async (e) => {
        if (e.target.closest('.add-to-cart-btn')) {
            const btn = e.target.closest('.add-to-cart-btn');
            const productId = btn.dataset.productId;

            if (btn.disabled) return;

            const originalHTML = btn.innerHTML;
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';

            await addToCart(productId);

            btn.disabled = false;
            btn.innerHTML = originalHTML;
        }
    });
}

/**
 * Load products with filters
 */
async function loadProducts(container, options = {}) {
    const queryParams = new URLSearchParams();

    if (options.category) queryParams.set('category', options.category);
    if (options.search) queryParams.set('search', options.search);
    if (options.sort) queryParams.set('sort', options.sort);
    if (options.minPrice) queryParams.set('minPrice', options.minPrice);
    if (options.maxPrice) queryParams.set('maxPrice', options.maxPrice);
    if (options.page) queryParams.set('page', options.page);
    if (options.limit) queryParams.set('limit', options.limit);

    const endpoint = `/products?${queryParams.toString()}`;

    try {
        container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
        const data = await api.get(endpoint);

        if (data.products && data.products.length > 0) {
            container.innerHTML = data.products.map(p => createProductCard(p)).join('');
            return data;
        } else {
            container.innerHTML = `
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <div class="empty-state-icon">🔍</div>
                    <h3>No Products Found</h3>
                    <p>Try adjusting your search or filter criteria</p>
                    <a href="/pages/products.html" class="btn btn-primary">View All Products</a>
                </div>
            `;
            return data;
        }
    } catch (error) {
        container.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <div class="empty-state-icon">❌</div>
                <h3>Error Loading Products</h3>
                <p>Please try again later</p>
            </div>
        `;
        return null;
    }
}

/**
 * Create pagination HTML
 */
function createPagination(currentPage, totalPages, onPageChange) {
    if (totalPages <= 1) return '';

    let html = '<div class="pagination">';

    // Previous button
    html += `<button ${currentPage === 1 ? 'disabled' : ''} data-page="${currentPage - 1}">
        <i class="fas fa-chevron-left"></i>
    </button>`;

    // Page numbers
    const maxVisible = 5;
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start < maxVisible - 1) {
        start = Math.max(1, end - maxVisible + 1);
    }

    if (start > 1) {
        html += '<button data-page="1">1</button>';
        if (start > 2) html += '<span>...</span>';
    }

    for (let i = start; i <= end; i++) {
        html += `<button ${i === currentPage ? 'class="active"' : ''} data-page="${i}">${i}</button>`;
    }

    if (end < totalPages) {
        if (end < totalPages - 1) html += '<span>...</span>';
        html += `<button data-page="${totalPages}">${totalPages}</button>`;
    }

    // Next button
    html += `<button ${currentPage === totalPages ? 'disabled' : ''} data-page="${currentPage + 1}">
        <i class="fas fa-chevron-right"></i>
    </button>`;

    html += '</div>';

    return html;
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupAddToCartButtons();
});
