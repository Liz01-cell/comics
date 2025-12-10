// Проверка прав администратора
const checkAdminAuth = () => {
    const currentUser = JSON.parse(localStorage.getItem('comicshub_currentUser'));
    
    if (!currentUser || !currentUser.isAdmin) {
        window.location.href = 'index.html';
        return false;
    }
    
    return true;
};

// Навигация в админ-панели
const setupAdminNavigation = () => {
    const links = document.querySelectorAll('.sidebar-nav a');
    const sections = document.querySelectorAll('.admin-section');
    
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            const targetId = link.getAttribute('href').substring(1);
            
            // Обновление активной ссылки
            links.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Показ выбранного раздела
            sections.forEach(section => {
                section.style.display = 'none';
            });
            
            document.getElementById(targetId).style.display = 'block';
            
            // Загрузка данных для раздела
            switch(targetId) {
                case 'products':
                    loadProductsAdmin();
                    break;
                case 'categories':
                    loadCategoriesAdmin();
                    break;
                case 'orders':
                    loadOrdersAdmin();
                    break;
                case 'dashboard':
                    loadDashboard();
                    break;
            }
        });
    });
    
    // Кнопка выхода
    const logoutBtn = document.getElementById('logout-admin');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('comicshub_currentUser');
            window.location.href = 'index.html';
        });
    }
};

// Загрузка дашборда
const loadDashboard = () => {
    const products = JSON.parse(localStorage.getItem('comicshub_products') || '[]');
    const orders = JSON.parse(localStorage.getItem('comicshub_orders') || '[]');
    
    document.getElementById('total-products').textContent = products.length;
    document.getElementById('total-orders').textContent = orders.length;
    
    const newOrders = orders.filter(order => order.status === 'Новый').length;
    document.getElementById('new-orders').textContent = newOrders;
    
    const totalIncome = orders.reduce((sum, order) => sum + order.total, 0);
    document.getElementById('total-income').textContent = `${totalIncome} ₽`;
};

// Загрузка товаров в админке
const loadProductsAdmin = () => {
    const grid = document.getElementById('admin-products-grid');
    if (!grid) return;
    
    const products = JSON.parse(localStorage.getItem('comicshub_products') || '[]');
    
    grid.innerHTML = products.map(product => `
        <div class="product-card-admin" data-id="${product.id}">
            <img src="${product.image}" alt="${product.title}">
            <h3>${product.title}</h3>
            <p>Категория: ${product.category}</p>
            <p>Цена: ${product.price} ₽</p>
            <p>На складе: ${product.stock}</p>
            <div class="product-actions">
                <button class="btn-edit" data-id="${product.id}">Редактировать</button>
                <button class="btn-delete" data-id="${product.id}">Удалить</button>
            </div>
        </div>
    `).join('');
    
    // Обработчики кнопок
    setupProductActions();
};

// Действия с товарами
const setupProductActions = () => {
    // Кнопка добавления товара
    const addBtn = document.getElementById('add-product-btn');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            openProductModal();
        });
    }
    
    // Кнопки редактирования
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = parseInt(e.target.dataset.id);
            openProductModal(productId);
        });
    });
    
    // Кнопки удаления
    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = parseInt(e.target.dataset.id);
            if (confirm('Удалить этот товар?')) {
                deleteProduct(productId);
            }
        });
    });
};

// Удаление товара
const deleteProduct = (productId) => {
    let products = JSON.parse(localStorage.getItem('comicshub_products') || '[]');
    products = products.filter(p => p.id !== productId);
    localStorage.setItem('comicshub_products', JSON.stringify(products));
    loadProductsAdmin();
};

// Открытие модального окна товара
const openProductModal = (productId = null) => {
    const modal = document.getElementById('product-modal');
    const form = document.getElementById('product-form');
    const title = document.getElementById('modal-title');
    const categoriesSelect = document.getElementById('product-category');
    
    // Загрузка категорий в select
    const categories = JSON.parse(localStorage.getItem('comicshub_categories') || '[]');
    categoriesSelect.innerHTML = categories.map(cat => 
        `<option value="${cat}">${cat}</option>`
    ).join('');
    
    if (productId) {
        // Редактирование существующего товара
        title.textContent = 'Редактировать товар';
        const products = JSON.parse(localStorage.getItem('comicshub_products') || '[]');
        const product = products.find(p => p.id === productId);
        
        if (product) {
            document.getElementById('product-id').value = product.id;
            document.getElementById('product-title').value = product.title;
            document.getElementById('product-price').value = product.price;
            document.getElementById('product-category').value = product.category;
            document.getElementById('product-stock').value = product.stock;
            document.getElementById('product-publisher').value = product.publisher || '';
            document.getElementById('product-year').value = product.year || '';
            document.getElementById('product-language').value = product.language || '';
            document.getElementById('product-image').value = product.image || '';
        }
    } else {
        // Добавление нового товара
        title.textContent = 'Добавить товар';
        form.reset();
    }
    
    modal.style.display = 'block';
    
    // Обработчик отправки формы
    form.onsubmit = (e) => {
        e.preventDefault();
        saveProduct(productId);
    };
};

// Сохранение товара
const saveProduct = (productId) => {
    const products = JSON.parse(localStorage.getItem('comicshub_products') || '[]');
    
    const productData = {
        id: productId || Date.now(),
        title: document.getElementById('product-title').value,
        price: parseFloat(document.getElementById('product-price').value),
        category: document.getElementById('product-category').value,
        stock: parseInt(document.getElementById('product-stock').value),
        publisher: document.getElementById('product-publisher').value,
        year: document.getElementById('product-year').value,
        language: document.getElementById('product-language').value,
        image: document.getElementById('product-image').value || 'images/comics/default.jpg'
    };
    
    if (productId) {
        // Обновление существующего товара
        const index = products.findIndex(p => p.id === productId);
        if (index !== -1) {
            products[index] = productData;
        }
    } else {
        // Добавление нового товара
        products.push(productData);
    }
    
    localStorage.setItem('comicshub_products', JSON.stringify(products));
    closeModal('product-modal');
    loadProductsAdmin();
    loadDashboard();
};

// Загрузка категорий в админке
const loadCategoriesAdmin = () => {
    const list = document.getElementById('categories-list');
    if (!list) return;
    
    const categories = JSON.parse(localStorage.getItem('comicshub_categories') || '[]');
    
    list.innerHTML = categories.map(category => `
        <div class="category-item">
            <span>${category}</span>
            <button class="btn-delete" data-category="${category}">×</button>
        </div>
    `).join('');
    
    // Обработчики кнопок
    setupCategoryActions();
};

// Действия с категориями
const setupCategoryActions = () => {
    // Кнопка добавления категории
    const addBtn = document.getElementById('add-category-btn');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            openCategoryModal();
        });
    }
    
    // Кнопки удаления категорий
    document.querySelectorAll('.category-item .btn-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const category = e.target.dataset.category;
            if (confirm(`Удалить категорию "${category}"?`)) {
                deleteCategory(category);
            }
        });
    });
};

// Удаление категории
const deleteCategory = (categoryName) => {
    let categories = JSON.parse(localStorage.getItem('comicshub_categories') || '[]');
    categories = categories.filter(cat => cat !== categoryName);
    localStorage.setItem('comicshub_categories', JSON.stringify(categories));
    loadCategoriesAdmin();
};

// Открытие модального окна категории
const openCategoryModal = () => {
    const modal = document.getElementById('category-modal');
    modal.style.display = 'block';
    
    const form = document.getElementById('category-form');
    form.onsubmit = (e) => {
        e.preventDefault();
        saveCategory();
    };
};

// Сохранение категории
const saveCategory = () => {
    const name = document.getElementById('category-name').value.trim();
    
    if (!name) return;
    
    let categories = JSON.parse(localStorage.getItem('comicshub_categories') || '[]');
    
    if (!categories.includes(name)) {
        categories.push(name);
        localStorage.setItem('comicshub_categories', JSON.stringify(categories));
    }
    
    closeModal('category-modal');
    document.getElementById('category-form').reset();
    loadCategoriesAdmin();
};

// Загрузка заказов в админке
const loadOrdersAdmin = () => {
    const list = document.getElementById('admin-orders-list');
    const filter = document.getElementById('order-filter');
    
    if (!list) return;
    
    let orders = JSON.parse(localStorage.getItem('comicshub_orders') || '[]');
    
    // Фильтрация по статусу
    if (filter && filter.value !== 'all') {
        orders = orders.filter(order => order.status === filter.value);
    }
    
    // Сортировка по дате (новые сначала)
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    list.innerHTML = orders.map(order => {
        const date = new Date(order.createdAt).toLocaleDateString('ru-RU');
        
        return `
            <div class="order-card-admin" data-id="${order.id}">
                <div class="order-header-admin">
                    <div>
                        <h3>Заказ #${order.id}</h3>
                        <p>${order.userName}</p>
                        <p>${date}</p>
                    </div>
                    <div class="order-status status-${order.status.toLowerCase()}">
                        ${order.status}
                    </div>
                </div>
                <p>Товаров: ${order.items.length}</p>
                <p>Сумма: ${order.total} ₽</p>
                <div class="product-actions">
                    <button class="btn-edit" data-id="${order.id}">Подробнее</button>
                </div>
            </div>
        `;
    }).join('');
    
    // Обработчики кнопок
    setupOrderActions();
    
    // Обработчик фильтра
    if (filter) {
        filter.addEventListener('change', loadOrdersAdmin);
    }
};

// Действия с заказами
const setupOrderActions = () => {
    document.querySelectorAll('.order-card-admin .btn-edit').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const orderId = parseInt(e.target.dataset.id);
            openOrderModal(orderId);
        });
    });
};

// Открытие модального окна заказа
const openOrderModal = (orderId) => {
    const modal = document.getElementById('order-modal');
    const details = document.getElementById('order-details');
    const actions = document.getElementById('order-actions');
    
    const orders = JSON.parse(localStorage.getItem('comicshub_orders') || '[]');
    const order = orders.find(o => o.id === orderId);
    
    if (!order) return;
    
    const date = new Date(order.createdAt).toLocaleDateString('ru-RU');
    
    details.innerHTML = `
        <p><strong>Номер заказа:</strong> #${order.id}</p>
        <p><strong>Клиент:</strong> ${order.userName}</p>
        <p><strong>Дата:</strong> ${date}</p>
        <p><strong>Статус:</strong> ${order.status}</p>
        
        <h3>Товары:</h3>
        <div class="order-items-modal">
            ${order.items.map(item => `
                <div class="order-item-modal">
                    <p>${item.title} × ${item.quantity} = ${item.total} ₽</p>
                </div>
            `).join('')}
        </div>
        
        <div class="order-total-modal">
            <p><strong>Итого:</strong> ${order.total} ₽</p>
        </div>
    `;
    
    // Кнопки управления заказом
    actions.innerHTML = '';
    
    if (order.status === 'Новый') {
        actions.innerHTML = `
            <button class="btn-primary" onclick="updateOrderStatus(${orderId}, 'Подтвержден')">
                Подтвердить заказ
            </button>
            <button class="btn-secondary" onclick="cancelOrder(${orderId})">
                Отменить заказ
            </button>
        `;
    }
    
    modal.style.display = 'block';
};

// Обновление статуса заказа
window.updateOrderStatus = (orderId, status) => {
    let orders = JSON.parse(localStorage.getItem('comicshub_orders') || '[]');
    const orderIndex = orders.findIndex(o => o.id === orderId);
    
    if (orderIndex !== -1) {
        orders[orderIndex].status = status;
        localStorage.setItem('comicshub_orders', JSON.stringify(orders));
        closeModal('order-modal');
        loadOrdersAdmin();
        loadDashboard();
    }
};

// Отмена заказа
window.cancelOrder = (orderId) => {
    const reason = prompt('Укажите причину отмены:');
    if (reason) {
        updateOrderStatus(orderId, 'Отменен');
        // Здесь можно добавить отправку уведомления пользователю
        alert('Заказ отменен. Причина: ' + reason);
    }
};

// Закрытие модальных окон
const closeModal = (modalId) => {
    const modal = document.getElementById(modalId);
    modal.style.display = 'none';
};

// Настройка закрытия модальных окон
const setupModalClose = () => {
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            modal.style.display = 'none';
        });
    });
    
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
};

// Инициализация админ-панели
if (document.querySelector('.admin-container')) {
    if (checkAdminAuth()) {
        setupAdminNavigation();
        setupModalClose();
        loadDashboard();
    }
}