// Загрузка корзины
const loadCart = () => {
    const cartEmpty = document.getElementById('cart-empty');
    const cartContent = document.getElementById('cart-content');
    const cartItems = document.getElementById('cart-items');
    
    const cart = JSON.parse(localStorage.getItem('comicshub_cart') || '[]');
    const products = JSON.parse(localStorage.getItem('comicshub_products') || '[]');
    const currentUser = JSON.parse(localStorage.getItem('comicshub_currentUser'));
    
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    if (cart.length === 0) {
        cartEmpty.style.display = 'block';
        cartContent.style.display = 'none';
        return;
    }
    
    cartEmpty.style.display = 'none';
    cartContent.style.display = 'block';
    
    // Отображение товаров в корзине
    let subtotal = 0;
    
    cartItems.innerHTML = cart.map(item => {
        const product = products.find(p => p.id === item.productId);
        if (!product) return '';
        
        const itemTotal = product.price * item.quantity;
        subtotal += itemTotal;
        
        return `
            <div class="cart-item" data-id="${product.id}">
                <div class="cart-item-image">
                    <img src="${product.image}" alt="${product.title}">
                </div>
                <div class="cart-item-info">
                    <h3>${product.title}</h3>
                    <p class="cart-item-category">${product.category}</p>
                    <p class="cart-item-price">${product.price} ₽</p>
                </div>
                <div class="cart-item-controls">
                    <button class="btn-quantity minus" ${item.quantity <= 1 ? 'disabled' : ''}>-</button>
                    <span class="quantity">${item.quantity}</span>
                    <button class="btn-quantity plus" ${item.quantity >= product.stock ? 'disabled' : ''}>+</button>
                    <button class="btn-remove">Удалить</button>
                </div>
                <div class="cart-item-total">
                    ${itemTotal} ₽
                </div>
            </div>
        `;
    }).join('');
    
    // Обновление итогов
    document.getElementById('subtotal').textContent = `${subtotal} ₽`;
    document.getElementById('total').textContent = `${subtotal} ₽`;
    
    // Добавление обработчиков
    setupCartControls();
};

// Настройка обработчиков корзины
const setupCartControls = () => {
    // Кнопки изменения количества
    document.querySelectorAll('.btn-quantity.minus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = parseInt(e.target.closest('.cart-item').dataset.id);
            updateQuantity(productId, -1);
        });
    });
    
    document.querySelectorAll('.btn-quantity.plus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = parseInt(e.target.closest('.cart-item').dataset.id);
            updateQuantity(productId, 1);
        });
    });
    
    // Кнопки удаления
    document.querySelectorAll('.btn-remove').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = parseInt(e.target.closest('.cart-item').dataset.id);
            removeFromCart(productId);
        });
    });
    
    // Кнопка оформления заказа
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', openCheckoutModal);
    }
};

// Обновление количества товара
const updateQuantity = (productId, delta) => {
    let cart = JSON.parse(localStorage.getItem('comicshub_cart') || '[]');
    const products = JSON.parse(localStorage.getItem('comicshub_products') || '[]');
    const product = products.find(p => p.id === productId);
    
    const itemIndex = cart.findIndex(item => item.productId === productId);
    if (itemIndex === -1) return;
    
    const newQuantity = cart[itemIndex].quantity + delta;
    
    // Проверка доступного количества
    if (newQuantity < 1) {
        removeFromCart(productId);
        return;
    }
    
    if (newQuantity > product.stock) {
        alert('Нельзя добавить больше товара, чем есть в наличии');
        return;
    }
    
    cart[itemIndex].quantity = newQuantity;
    localStorage.setItem('comicshub_cart', JSON.stringify(cart));
    loadCart();
    updateCartCounter();
};

// Удаление из корзины
const removeFromCart = (productId) => {
    let cart = JSON.parse(localStorage.getItem('comicshub_cart') || '[]');
    cart = cart.filter(item => item.productId !== productId);
    localStorage.setItem('comicshub_cart', JSON.stringify(cart));
    loadCart();
    updateCartCounter();
};

// Оформление заказа
const openCheckoutModal = () => {
    const modal = document.getElementById('checkout-modal');
    modal.style.display = 'block';
};

// Закрытие модального окна
const closeCheckoutModal = () => {
    const modal = document.getElementById('checkout-modal');
    modal.style.display = 'none';
};

// Обработка формы оформления заказа
const setupCheckoutForm = () => {
    const form = document.getElementById('checkout-form');
    const modal = document.getElementById('checkout-modal');
    const closeBtn = document.querySelector('.close-modal');
    
    if (closeBtn) {
        closeBtn.addEventListener('click', closeCheckoutModal);
    }
    
    if (modal) {
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeCheckoutModal();
            }
        });
    }
    
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const password = document.getElementById('checkout-password').value;
            const currentUser = JSON.parse(localStorage.getItem('comicshub_currentUser'));
            
            document.getElementById('password-checkout-error').textContent = '';
            
            if (password !== currentUser.password) {
                document.getElementById('password-checkout-error').textContent = 'Неверный пароль';
                return;
            }
            
            createOrder();
        });
    }
};

// Создание заказа
const createOrder = () => {
    const cart = JSON.parse(localStorage.getItem('comicshub_cart') || '[]');
    const products = JSON.parse(localStorage.getItem('comicshub_products') || '[]');
    const currentUser = JSON.parse(localStorage.getItem('comicshub_currentUser'));
    
    if (cart.length === 0) {
        alert('Корзина пуста');
        return;
    }
    
    // Расчет общей суммы
    let total = 0;
    const orderItems = cart.map(item => {
        const product = products.find(p => p.id === item.productId);
        const itemTotal = product.price * item.quantity;
        total += itemTotal;
        
        return {
            productId: product.id,
            title: product.title,
            price: product.price,
            quantity: item.quantity,
            total: itemTotal
        };
    });
    
    // Создание заказа
    const newOrder = {
        id: Date.now(),
        userId: currentUser.id,
        items: orderItems,
        total: total,
        status: 'Новый',
        createdAt: new Date().toISOString(),
        userName: `${currentUser.lastname} ${currentUser.firstname}`
    };
    
    // Сохранение заказа
    const orders = JSON.parse(localStorage.getItem('comicshub_orders') || '[]');
    orders.push(newOrder);
    localStorage.setItem('comicshub_orders', JSON.stringify(orders));
    
    // Обновление количества товаров на складе
    cart.forEach(item => {
        const productIndex = products.findIndex(p => p.id === item.productId);
        if (productIndex !== -1) {
            products[productIndex].stock -= item.quantity;
        }
    });
    localStorage.setItem('comicshub_products', JSON.stringify(products));
    
    // Очистка корзины
    localStorage.removeItem('comicshub_cart');
    
    // Закрытие модального окна
    closeCheckoutModal();
    
    // Перенаправление на страницу заказов
    alert('Заказ успешно создан!');
    window.location.href = 'orders.html';
};

// Инициализация корзины
if (document.getElementById('cart-items')) {
    loadCart();
    setupCheckoutForm();
    checkAuth();
    updateCartCounter();
}