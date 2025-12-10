// Загрузка информации о товаре
const loadProduct = () => {
    const params = new URLSearchParams(window.location.search);
    const productId = parseInt(params.get('id'));
    
    const productNotFound = document.getElementById('product-not-found');
    const productContent = document.getElementById('product-content');
    
    if (!productId) {
        productNotFound.style.display = 'block';
        productContent.style.display = 'none';
        return;
    }
    
    const products = JSON.parse(localStorage.getItem('comicshub_products') || '[]');
    const product = products.find(p => p.id === productId);
    
    if (!product) {
        productNotFound.style.display = 'block';
        productContent.style.display = 'none';
        return;
    }
    
    productNotFound.style.display = 'none';
    productContent.style.display = 'block';
    
    // Заполнение информации о товаре
    document.getElementById('product-title').textContent = product.title;
    document.getElementById('product-price').textContent = `${product.price} ₽`;
    document.getElementById('product-image').src = product.image;
    document.getElementById('product-image').alt = product.title;
    document.getElementById('product-publisher').textContent = product.publisher || 'Не указано';
    document.getElementById('product-year').textContent = product.year || 'Не указан';
    document.getElementById('product-language').textContent = product.language || 'Не указан';
    document.getElementById('product-category').textContent = product.category;
    
    // Отображение наличия
    const stockElement = document.getElementById('product-stock');
    if (product.stock > 0) {
        stockElement.textContent = `В наличии: ${product.stock} шт.`;
        stockElement.className = 'product-stock in-stock';
    } else {
        stockElement.textContent = 'Нет в наличии';
        stockElement.className = 'product-stock out-of-stock';
        document.getElementById('add-to-cart-btn').disabled = true;
        document.getElementById('add-to-cart-btn').textContent = 'Нет в наличии';
    }
    
    // Кнопка добавления в корзину
    setupAddToCartButton(product.id, product.stock);
};

// Настройка кнопки добавления в корзину
const setupAddToCartButton = (productId, stock) => {
    const button = document.getElementById('add-to-cart-btn');
    
    if (!button) return;
    
    button.addEventListener('click', () => {
        const currentUser = JSON.parse(localStorage.getItem('comicshub_currentUser'));
        
        if (!currentUser) {
            window.location.href = 'login.html';
            return;
        }
        
        if (stock === 0) {
            alert('Товар отсутствует в наличии');
            return;
        }
        
        // Проверка, есть ли уже товар в корзине
        let cart = JSON.parse(localStorage.getItem('comicshub_cart') || '[]');
        const existingItem = cart.find(item => item.productId === productId);
        
        if (existingItem) {
            if (existingItem.quantity >= stock) {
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
        
        alert('Товар добавлен в корзину!');
    });
};

// Инициализация страницы товара
if (document.getElementById('product-content')) {
    loadProduct();
    checkAuth();
    updateCartCounter();
}