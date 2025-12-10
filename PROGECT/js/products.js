// Загрузка каталога товаров
const loadCatalog = () => {
    const catalogGrid = document.getElementById('catalog-grid');
    if (!catalogGrid) return;

    let products = JSON.parse(localStorage.getItem('comicshub_products') || '[]');
    
    // Применение сортировки
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
        const sortValue = sortSelect.value;
        switch(sortValue) {
            case 'newest':
                products.sort((a, b) => b.id - a.id);
                break;
            case 'year':
                products.sort((a, b) => b.year - a.year);
                break;
            case 'name':
                products.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case 'price':
                products.sort((a, b) => a.price - b.price);
                break;
        }
    }

    // Применение фильтрации
    const activeFilter = document.querySelector('.filter-btn.active');
    if (activeFilter && activeFilter.dataset.category !== 'all') {
        products = products.filter(p => p.category === activeFilter.dataset.category);
    }

    // Отображение товаров
    catalogGrid.innerHTML = products.map(product => `
        <div class="product-card" data-id="${product.id}">
            <img src="${product.image}" alt="${product.title}" class="product-image">
            <div class="product-info">
                <h3 class="product-title">${product.title}</h3>
                <p class="product-category">${product.category}</p>
                <p class="product-year">Год: ${product.year}</p>
                <p class="product-price">${product.price} ₽</p>
                <div class="product-actions">
                    <a href="product.html?id=${product.id}" class="btn-details">Подробнее</a>
                    <button class="btn-add-to-cart" ${product.stock === 0 ? 'disabled' : ''}>
                        ${product.stock === 0 ? 'Нет в наличии' : 'В корзину'}
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    // Добавление обработчиков для кнопок "В корзину"
    document.querySelectorAll('.btn-add-to-cart').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = parseInt(e.target.closest('.product-card').dataset.id);
            addToCart(productId);
        });
    });
};

// Добавление в корзину
const addToCart = (productId) => {
    const currentUser = JSON.parse(localStorage.getItem('comicshub_currentUser'));
    if (!currentUser) {
        alert('Для добавления в корзину необходимо войти в систему');
        window.location.href = 'login.html';
        return;
    }

    const products = JSON.parse(localStorage.getItem('comicshub_products') || '[]');
    const product = products.find(p => p.id === productId);
    
    if (!product || product.stock === 0) {
        alert('Товар отсутствует в наличии');
        return;
    }

    let cart = JSON.parse(localStorage.getItem('comicshub_cart') || '[]');
    const existingItem = cart.find(item => item.productId === productId);
    
    if (existingItem) {
        if (existingItem.quantity >= product.stock) {
            alert('Нельзя добавить больше товара, чем есть в наличии');
            return;
        }
        existingItem.quantity += 1;
    } else {
        cart.push({
            productId,
            quantity: 1
        });
    }
    
    localStorage.setItem('comicshub_cart', JSON.stringify(cart));
    updateCartCounter();
    
    // Обновление кнопки
    const button = document.querySelector(`[data-id="${productId}"] .btn-add-to-cart`);
    if (button) {
        const cartItem = cart.find(item => item.productId === productId);
        if (cartItem && cartItem.quantity >= product.stock) {
            button.disabled = true;
            button.textContent = 'Нет в наличии';
        }
    }
};

// Инициализация каталога
if (document.getElementById('catalog-grid')) {
    loadCatalog();
    
    // Обработчики для фильтров
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            loadCatalog();
        });
    });
    
    // Обработчик сортировки
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
        sortSelect.addEventListener('change', loadCatalog);
    }
}