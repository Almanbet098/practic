const API_URL = 'https://fakestoreapi.com/products';

let products = [];
let filteredProducts = [];
let sortDirection = null; 

const loadBtn = document.getElementById('loadBtn');
const searchInput = document.getElementById('searchInput');
const sortBtn = document.getElementById('sortBtn');
const loadingMessage = document.getElementById('loadingMessage');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');
const productsContainer = document.getElementById('productsContainer');

function showLoading() {
    loadingMessage.classList.remove('hidden');
    errorMessage.classList.add('hidden');
    productsContainer.innerHTML = '';
}

function hideLoading() {
    loadingMessage.classList.add('hidden');
}
function showError(message) {
    hideLoading();
    errorText.textContent = message;
    errorMessage.classList.remove('hidden');
    productsContainer.innerHTML = '';
}

function hideError() {
    errorMessage.classList.add('hidden');
}

function generateStars(rating) {
    const fullStars = Math.round(rating);
    const emptyStars = 5 - fullStars;
    return '★'.repeat(fullStars) + '☆'.repeat(emptyStars);
}

function createProductCard(product) {
    return `
        <div class="product-card">
            <img src="${product.image}" alt="${product.title}" class="product-image">
            <div class="product-info">
                <p class="product-category">${product.category}</p>
                <h3 class="product-title" title="${product.title}">${product.title}</h3>
                <p class="product-price">$${product.price.toFixed(2)}</p>
                <div class="product-rating">
                    ${generateStars(product.rating.rate)}
                    <span class="rating-count">(${product.rating.count})</span>
                </div>
            </div>
        </div>
    `;
}

function renderProducts(productsToRender) {
    hideLoading();
    hideError();

    if (productsToRender.length === 0) {
        productsContainer.innerHTML = '<div class="no-results">Товары не найдены</div>';
        return;
    }

    productsContainer.innerHTML = productsToRender.map(createProductCard).join('');
}

async function loadProducts() {
    showLoading();
    loadBtn.disabled = true;
    loadBtn.textContent = 'Загрузка...';

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`Ошибка HTTP: ${response.status}`);
        }

        products = await response.json();
        filteredProducts = [...products];

        searchInput.disabled = false;
        sortBtn.disabled = false;

        renderProducts(filteredProducts);
        loadBtn.textContent = 'Обновить товары';
    } catch (error) {
        showError(`Ошибка загрузки: ${error.message}`);
        loadBtn.textContent = 'Попробовать снова';
    } finally {
        loadBtn.disabled = false;
    }
}

function filterProducts() {
    const searchTerm = searchInput.value.toLowerCase().trim();

    filteredProducts = products.filter(product =>
        product.title.toLowerCase().includes(searchTerm)
    );

    if (sortDirection) {
        sortProducts(false);
    } else {
        renderProducts(filteredProducts);
    }
}

function sortProducts(toggle = true) {
    if (toggle) {
        if (sortDirection === null) {
            sortDirection = 'asc';
        } else if (sortDirection === 'asc') {
            sortDirection = 'desc';
        } else {
            sortDirection = null;
        }
    }

    sortBtn.classList.remove('asc', 'desc');

    if (sortDirection === null) {
        filterProducts();
        return;
    }

    sortBtn.classList.add(sortDirection);

    filteredProducts.sort((a, b) => {
        return sortDirection === 'asc'
            ? a.price - b.price
            : b.price - a.price;
    });

    renderProducts(filteredProducts);
}

loadBtn.addEventListener('click', loadProducts);
searchInput.addEventListener('input', filterProducts);
sortBtn.addEventListener('click', () => sortProducts(true));
